// TESTS ONLY: imported by sessions.test.ts, never by the hooks module (hooks.json loads register.tsx alone).
// A pretend desktop app for tests of the bridge's own hooks, without the engine's `$`: one app, one store,
// one clock, and a `$` for each thread, as each desktop thread is a process of its own with its own copy of
// the bridge. The store keeps what the engine keeps: a get reads it as it is now, and a
// set writes one key whole; a set can be refused, as the engine refuses one it cannot lock in time. Nothing
// here reaches a real thread, the feed or the store on disk, and every client is made up.

import type { On } from 'claude-code'

import type { Feed } from './queue'
import { register } from './register'

/** Tuesday 2026-10-13, 9 AM in New York. */
export const NOW = Date.parse('2026-10-13T13:00:00Z')
export const HOUR = 3_600_000
export const ago = (hours: number) => new Date(NOW - hours * HOUR).toISOString()
export const ME = 'owner@example.com'
/** A made-up project id: `0000000n-0000-4000-8000-00000000000n`. */
export const pid = (n: number) => `${String(n).padStart(8, '0')}-0000-4000-8000-${String(n).padStart(12, '0')}`

/** (0.7.87) `isRunning`: a turn is going in it, as the app's list says (left out: not running). (0.7.141) `cwd`: its folder, as the app's list says (left out: none said). */
export type FakeThread = { sessionId: string; title: string; pinned: boolean; isArchived: boolean; lastActivityAt: string; remoteControlActive: boolean; isRunning?: boolean; cwd?: string }
type Hook = ($: unknown, e: Record<string, unknown>, next: (e: unknown) => unknown) => Promise<unknown>
type Mcp = { content: Array<{ type: 'text'; text: string }>; isError: boolean }

/** The bridge's hooks as the engine holds them: by event, and by command or tool where the hook names one. */
function hooksOf(): Record<string, Hook> {
  const found: Record<string, Hook> = {}
  const on = (event: string, a: unknown, b?: unknown) => {
    const matcher = typeof a === 'function' ? undefined : (a as Record<string, string>)
    const hook = (typeof a === 'function' ? a : b) as Hook
    found[matcher?.command ? `${event}:${matcher.command}` : matcher?.tool ? `${event}:${matcher.tool}` : matcher ? `${event}:${JSON.stringify(matcher)}` : event] = hook
    return { catch: () => undefined }
  }
  register(on as unknown as On, {} as never)
  return found
}

export const hooks = hooksOf()
export const next = (e: unknown) => e

/** (0.7.91) /proc/meminfo of a `gb` GB computer with room for `n` Remote Control threads: its 15% reserve, `n` x 520 MiB, and a quarter thread over. */
export const meminfoFor = (gb: number, n: number): string => {
  const total = gb * 2 ** 30
  const available = Math.floor(total * 0.15) + n * 520 * 2 ** 20 + 130 * 2 ** 20
  return `MemTotal:       ${Math.floor(total / 1024)} kB\nMemFree:        ${Math.floor(available / 2048)} kB\nMemAvailable:   ${Math.floor(available / 1024)} kB\n`
}

/**
 * The app and its store. `threads` are the app's open threads; `unlisted` ones are open but left out of its
 * list (asked for by id). Each thread's `$` has a session id of its own, `cli:<thread>`.
 * `every`: the clock's repeating timers run too (a session's minute tick and its 15-second chips pass); left
 * out, only its one-off timers do, as before.
 */
export function fakeApp(feed: Feed, threads: Array<Partial<FakeThread> & { sessionId: string }>, unlisted: readonly string[] = [], opts: { every?: boolean; tools?: 'spawn' | 'start' | 'both'; now?: number; rowsAsBefore?: boolean } = {}) {
  /**
   * ⛔ (0.7.77, Rob 2026-11-25: no Update, Open or Drafts in Needs you) `rowsAsBefore`: the list as an older version stored it, with no You
   * rows, so the clients' rows are drawn as the rows under the list are, buttons and all: how a test of a press itself presses it (the
   * same `drawRow` and `press` the rows under the list and the right-click menu use). See register-world.test-helper.ts `rowsAsBefore`.
   */
  /** (0.5.7) The session tools as the engine lists them; left out, the listing names neither, as before 0.5.7. */
  const toolNames = opts.tools
    ? [...(opts.tools !== 'start' ? ['mcp__ccd_session__spawn_task'] : []), ...(opts.tools !== 'spawn' ? ['mcp__ccd_session__start_session'] : []), 'mcp__ccd_session__dismiss_task']
    : []
  let started = 0
  const stored: Record<string, string> = {}
  /** Sets of `key` refused next: `skip` sets first go through, then `times` are refused. */
  const refusing = { key: '', times: 0, skip: 0 }
  /** `now`: the clock starts there (left out, NOW). */
  let time = opts.now ?? NOW
  const timers: Array<{ at: number; fn: () => void; done: boolean }> = []
  const app = new Map<string, FakeThread>()
  for (const t of threads) app.set(t.sessionId, { title: t.sessionId, pinned: false, isArchived: false, lastActivityAt: ago(1), remoteControlActive: false, ...t })
  const calls: Array<{ tool: string; args: Record<string, unknown> }> = []
  /** What the bridge added to each thread's transcript. */
  const appends: Array<{ thread: string; text: string }> = []
  /** (0.5.25) What a Start press put in each thread's prompt box. */
  const fills: Array<{ thread: string; text: string }> = []
  /** Every file the bridge wrote (its heartbeat: where its errors go). */
  const written: Array<{ path: string; text: string }> = []
  const fetched: string[] = []
  /** Every pane a thread's bridge opened, in order. */
  const opened: Array<{ thread: string; id: string }> = []
  /** (0.7.71) Every notification a thread's bridge raised, and every sound it played. */
  const notified: Array<{ thread: string; text: string; title?: string; key?: string }> = []
  const played: Array<{ thread: string; asset?: string; gain?: number }> = []
  /** OW answers the closeout feed this long after it is asked (0: at once): a slow feed, on the fake clock. */
  let feedDelayMs = 0
  /** The closeout feed's HTTP status (200: it answers). */
  let feedStatus = 200
  /** Threads the app refuses to pin. */
  const failPins = new Set<string>()
  /** (0.7.29) Threads the app refuses to pin, with the words it refuses in. */
  const refusePins = new Map<string, string>()
  /** (0.7.33) Threads the app refuses a new name for, with the words it refuses in. */
  const refuseTitles = new Map<string, string>()
  /**
   * (0.7.28) Threads that are a scheduled task's runs. The app refuses to pin one in its own words and its list does not say
   * (both measured 2026-11-06); `get_session` says so where the value is true, and a false is a run only the refusal gives away.
   */
  const runs = new Map<string, boolean>()
  /** (0.5.19) Threads the app refuses Remote Control for, with the words it refuses in. */
  const refuseRc = new Map<string, string>()
  /** (0.5.19) Threads whose Remote Control call the app never answers. */
  const silentRc = new Set<string>()
  /** (0.7.87) Threads whose next Remote Control call the app answers, and carries out, only this many ms later (once). */
  const lateRc = new Map<string, number>()
  /** (0.5.19) Threads the app answers this state for (on, off, connecting, unavailable), whatever was asked. */
  const rcStates = new Map<string, string>()
  /**
   * (0.7.92) Threads the app answers in these words, as plain text and not as an error, and leaves as they are (measured
   * 2026-11-28: an unloaded thread's "was not turned on ... It is off now.").
   */
  const wordsRc = new Map<string, string>()
  /**
   * (0.7.87) What this computer's /proc/meminfo reads (the fake is a Linux computer): set to undefined, it cannot be read. (0.7.91) By
   * default a 16 GB computer with room for exactly 10 threads (15% reserve, 520 MiB a thread, a little over), so a test of something
   * else sees the ten Remote Control threads Rob first asked for.
   */
  // (0.7.111) a 48 GB computer, so the app's ceiling (10) is not what stops it
  const memory: { meminfo?: string } = { meminfo: meminfoFor(48, 10) }
  /**
   * (0.7.104) The desktop app's claude_desktop_config.json (the fake is a Linux computer: ~/.config/Claude): `rcDefault` is its
   * `preferences.ccRemoteControlDefaultEnabled` (undefined: left out of the file); `none`, no such file. `refuse`, set_setting
   * answers with this error instead of changing it. (0.7.132) `raw`, the file reads as these words instead (one that is not JSON:
   * unreadable).
   */
  const appConfig: { rcDefault?: boolean | null; none?: boolean; refuse?: string; raw?: string } = {}
  /** (0.7.141) The time-tracking hook's consent file: the folders it tracks (`allowlist`), where a test gives them; left out, there is no file. */
  const tracked: { allowlist?: string[] } = {}
  /** (0.7.104) Every prompt a thread submitted, as the person's or not. */
  const submits: Array<{ thread: string; text: string; asUser?: boolean }> = []
  /** (0.7.87) When `touches` is set, the app counts a Remote Control switch as the thread's activity (not measured: a case the bridge guards against). */
  const rcActivity = { touches: false }
  /**
   * (0.7.6) How the app answers `unarchive_session` for a thread, when not as it does for one it may unarchive (it is
   * unarchived, and the app says so): `refuse`, the person said no to the app's question (an error answer); `error`, the
   * call itself fails; `silent`, the app never answers (the person has not answered its question).
   */
  const unarchiving = new Map<string, 'refuse' | 'error' | 'silent'>()
  const text = (value: unknown): Mcp => ({ content: [{ type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value) }], isError: false })
  const views = new Map<string, Map<string, unknown>>()

  const session = (self: string) => {
    const state = new Map<string, unknown>()
    views.set(self, state)
    return {
      store: {
        get: async (key: string) => (stored[key] === undefined ? undefined : JSON.parse(stored[key] as string)),
        set: async (key: string, value: unknown) => {
          if (refusing.key === key && refusing.skip > 0) refusing.skip--
          else if (refusing.key === key && refusing.times > 0) {
            refusing.times--
            throw new Error('mm-bridge: $.store.set failed: Lock file is already being held')
          }
          stored[key] = JSON.stringify(value)
        },
        delete: async (key: string) => void delete stored[key],
        keys: async () => Object.keys(stored),
      },
      mcp: {
        call: async (_server: string, tool: string, args: Record<string, unknown>): Promise<Mcp> => {
          calls.push({ tool, args })
          const id = args.session_id === 'self' ? self : String(args.session_id ?? '')
          const t = app.get(id)
          if (tool === 'get_session') return t ? text(runs.get(id) ? { ...t, scheduledTaskId: 'made-up-task' } : t) : { content: [{ type: 'text', text: `Session ${id} not found.` }], isError: true }
          // (0.7.6) `include_archived`: the archived threads too, as the app lists them then
          if (tool === 'list_sessions') return text([...app.values()].filter(x => x.sessionId !== self && (args.include_archived === true || !x.isArchived) && !unlisted.includes(x.sessionId)))
          // (0.7.6) as the app answers unarchive_session: the thread unarchived, or the person's no, an error, no answer
          if (tool === 'unarchive_session') {
            const how = unarchiving.get(id)
            if (how === 'silent') return new Promise<Mcp>(() => undefined)
            if (how === 'error') throw new Error('mm-bridge: $.mcp.call: ccd_session_mgmt.unarchive_session failed: internal error')
            if (how === 'refuse') return { content: [{ type: 'text', text: 'The user declined to unarchive this session.' }], isError: true }
            if (!t) return { content: [{ type: 'text', text: `Session ${id} not found.` }], isError: true }
            t.isArchived = false
            return text(`Session ${id} unarchived.`)
          }
          if (tool === 'set_session_title' && refuseTitles.has(id)) return { content: [{ type: 'text', text: String(refuseTitles.get(id)) }], isError: true }
          if (tool === 'set_session_title' && t) t.title = String(args.title)
          if (tool === 'set_pinned' && failPins.has(id)) return { content: [{ type: 'text', text: 'set_pinned failed' }], isError: true }
          if (tool === 'set_pinned' && refusePins.has(id)) return { content: [{ type: 'text', text: String(refusePins.get(id)) }], isError: true }
          if (tool === 'set_pinned' && runs.has(id)) return { content: [{ type: 'text', text: `Session "${id}" is a scheduled task run. These runs show under their task, not as their own sidebar rows, so they can't be grouped, pinned or marked.` }], isError: true }
          if (tool === 'set_pinned' && t) t.pinned = Boolean(args.pinned)
          // (0.5.19) as the app answers set_remote_control: the state afterwards (Claude.app, 10-20), or its refusal
          if (tool === 'set_remote_control') {
            if (silentRc.has(id)) return new Promise<Mcp>(() => undefined)
            const lateBy = lateRc.get(id)
            if (lateBy !== undefined) {
              lateRc.delete(id)
              return new Promise<Mcp>(resolve => {
                timers.push({ at: time + lateBy, done: false, fn: () => {
                  if (t) t.remoteControlActive = Boolean(args.enabled)
                  resolve(text({ sessionId: id, remoteControlState: args.enabled ? 'on' : 'off' }))
                } })
              })
            }
            const words = wordsRc.get(id)
            if (words !== undefined) return { content: [{ type: 'text', text: words }], isError: false }
            const refusal = refuseRc.get(id) ?? (t ? undefined : `Session ${id} not found.`)
            if (refusal !== undefined) return { content: [{ type: 'text', text: refusal }], isError: true }
            const state = rcStates.get(id) ?? (args.enabled ? 'on' : 'off')
            if (t && (state === 'on' || state === 'off')) t.remoteControlActive = state === 'on'
            if (t && rcActivity.touches) t.lastActivityAt = new Date(time).toISOString()
            return text({ sessionId: id, remoteControlState: state })
          }
          if (tool === 'get_usage') return text({ context: { status: 'unavailable' } })
          // (0.7.104) as the app answers set_setting for its Remote Control default: the change, or its refusal
          if (tool === 'set_setting') {
            if (appConfig.refuse) return { content: [{ type: 'text', text: appConfig.refuse }], isError: true }
            if (args.key === 'connect_new_sessions_to_remote_control') appConfig.rcDefault = Boolean(args.value)
            return text(`Connect new sessions to Remote Control is now ${args.value ? 'On' : 'Off'}.`)
          }
          // (0.5.7) a tool this session does not have, as the engine answers for one
          if ((opts.tools === 'start' && tool === 'spawn_task') || (opts.tools === 'spawn' && tool === 'start_session')) {
            throw new Error(`mm-bridge: $.mcp.call: no connected MCP tool "${tool}" on a server named "ccd_session"`)
          }
          if (tool === 'spawn_task') return text(`Noted (task_id: task_${String(calls.filter(c => c.tool === 'spawn_task').length).padStart(8, '0')}).`)
          // (0.5.7) as the app answers start_session (Claude.app, 10-14)
          if (tool === 'start_session' && args.initiation === 'own_initiative') return text(`Proposed "${String(args.title)}" (task_id: task_p${String(calls.length).padStart(7, '0')}). The user sees a card.`)
          if (tool === 'start_session') {
            const sid = `local_started_${++started}`
            app.set(sid, { sessionId: sid, title: String(args.title), pinned: false, isArchived: false, lastActivityAt: new Date(time).toISOString(), remoteControlActive: false })
            return text(`Started session "${String(args.title)}" (session_id: ${sid}, name: started-${started}). It runs on its own.`)
          }
          if (tool === 'send_message') return text(`Message delivered to session ${id}.`)
          return text('ok')
        },
      },
      env: { get: async (name: string) => ({ CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', HOME: '/home/someone' })[name] },
      fs: {
        read: async (path: string) => {
          if (path.endsWith('/.claude/mm-hooks/token')) return 'fixture-token-not-a-real-one'
          // (0.7.141) the folders the hook tracks, where a test gives them
          if (path === '/home/someone/.claude/mm-hooks/consent.json' && tracked.allowlist) return JSON.stringify({ v: 2, allowlist: tracked.allowlist })
          // (0.7.87) the computer's memory, where a test gives it
          if (path === '/proc/meminfo' && memory.meminfo !== undefined) return memory.meminfo
          // (0.7.104) the app's own settings file, with its Remote Control default where a test gives one
          if (path === '/home/someone/.config/Claude/claude_desktop_config.json' && !appConfig.none) {
            if (appConfig.raw !== undefined) return appConfig.raw
            return JSON.stringify({ mcpServers: {}, preferences: { sidebarMode: 'code', ...(appConfig.rcDefault !== undefined ? { ccRemoteControlDefaultEnabled: appConfig.rcDefault } : {}) } })
          }
          // (0.5.11, review of PR #15, F4) a time-tracking hook that counts the bridge's turns as automatic (0.11.7's rule)
          if (path.endsWith('/.claude/mm-hooks/worklog-hook.js')) return 'const HOOK_VERSION = "0.11.7";\nconst TURN_ORIGIN_MARKER_RE = /^\\[mm-link [0-9a-f-]{36}\\]/;\n'
          throw new Error(`ENOENT: no such file or directory, open '${path}'`)
        },
        list: async (path: string) => {
          throw new Error(`ENOENT: no such file or directory, scandir '${path}'`)
        },
        write: async (path: string, text: string) => void written.push({ path, text }),
      },
      http: {
        fetch: async (url: string) => {
          fetched.push(url)
          if (feedDelayMs > 0 && url.includes('/closeout')) await new Promise<void>(resolve => void timers.push({ at: time + feedDelayMs, fn: resolve, done: false }))
          if (feedStatus !== 200 && url.includes('/closeout')) return { status: feedStatus, ok: false, headers: {}, text: 'unavailable' }
          // (0.6.0) an OW without the time routes yet
          if (url.includes('/skill-map') || url.includes('/client-time')) return { status: 404, ok: false, headers: {}, text: '{"error":"not_found"}' }
          // (0.7.23) an OW without the pin report's route yet
          if (url.endsWith('/bridge-pins')) return { status: 404, ok: false, headers: {}, text: '{"error":"not_found"}' }
          return { status: 200, ok: true, headers: {}, text: JSON.stringify(url.includes('/reply-package') ? { markdown: '## A client\n\n1. What the client sent' } : feed) }
        },
      },
      clock: {
        now: async () => time,
        after: (ms: number, fn: () => void) => {
          const timer = { at: time + ms, fn, done: false }
          timers.push(timer)
          return { cancel: () => void (timer.done = true) }
        },
        every: (ms: number, fn: () => void) => {
          if (!opts.every) return { cancel: () => undefined }
          let cancelled = false
          const fire = () => {
            if (cancelled) return
            timers.push({ at: time + ms, fn: fire, done: false })
            fn()
          }
          timers.push({ at: time + ms, fn: fire, done: false })
          return { cancel: () => void (cancelled = true) }
        },
      },
      session: {
        id: async () => `cli:${self}`,
        append: async (row: { message: { content: Array<{ text: string }> } }) => {
          appends.push({ thread: self, text: row.message.content.map(c => c.text).join('') })
          return {}
        },
      },
      state: {
        get: async (ref: { key: string }) => ({ value: state.get(ref.key), version: 1 }),
        set: async (ref: { key: string }, value: unknown) => {
          if (opts.rowsAsBefore && ref.key === 'queue' && value && typeof value === 'object' && 'you' in value) {
            const { you: _you, ...rest } = value as Record<string, unknown>
            value = rest
          }
          state.set(ref.key, value)
          return { isSet: true, version: 2 }
        },
      },
      ui: {
        resolve: () => ({ Box: 'Box', Button: 'Button', Markdown: 'Markdown', Text: 'Text' }),
        status: () => undefined,
        toast: () => undefined,
        open: async (spec: { id: string }) => {
          opened.push({ thread: self, id: spec.id })
          return { isPlaced: true }
        },
        scroll: async () => undefined,
        // (0.7.71) the person's own notification channel, as a host raises it
        notify: async (text: string, options: { title?: string; key?: string } = {}) => {
          notified.push({ thread: self, text, ...(options.title !== undefined ? { title: options.title } : {}), ...(options.key !== undefined ? { key: options.key } : {}) })
          return { isSent: true, channel: 'client' }
        },
      },
      // (0.7.71) the plugin's own sound
      audio: {
        play: async (clip: { asset?: string }, options: { gain?: number } = {}) => void played.push({ thread: self, asset: clip.asset, gain: options.gain }),
      },
      process: { run: async () => ({ exitCode: 1, stdout: '', stderr: '' }) },
      command: { register: async () => ({ command: 'mm' }) },
      tool: { register: async () => ({ tool: 'mcp__mm-bridge__mm' }), list: async () => toolNames.map(name => ({ name, description: name, mcp: true })) },
      // (0.5.25) the person's prompt box, empty, as a Start press finds it; what it is given is kept
      prompt: {
        submit: async (input?: { text?: string; asUser?: boolean }) => {
          submits.push({ thread: self, text: String(input?.text ?? ''), ...(input?.asUser !== undefined ? { asUser: input.asUser } : {}) })
          return {}
        },
        read: async () => ({ text: '', cursor: 0 }),
        fill: async (input: { text: string }) => {
          fills.push({ thread: self, text: input.text })
          return { isFilled: true, text: input.text, cursor: input.text.length }
        },
      },
    }
  }

  return {
    app,
    calls,
    appends,
    fills,
    written,
    fetched,
    opened,
    notified,
    played,
    failPins,
    refusePins,
    refuseTitles,
    runs,
    refuseRc,
    silentRc,
    lateRc,
    rcStates,
    wordsRc,
    memory,
    appConfig,
    tracked,
    submits,
    rcActivity,
    unarchiving,
    session,
    /** The fake clock now. */
    now: () => time,
    /** From now on OW answers the closeout feed `ms` after it is asked (0: at once). */
    delayFeed: (ms: number) => void (feedDelayMs = ms),
    /** From now on the closeout feed answers with this HTTP status (200: as normal). */
    feedAnswers: (status: number) => void (feedStatus = status),
    /** What a thread's pane holds: its Needs-you rows, by the state key the bridge writes. */
    view: (self: string, key: string) => views.get(self)?.get(key),
    stored: (key: string) => (stored[key] === undefined ? undefined : JSON.parse(stored[key] as string)),
    put: (key: string, value: unknown) => void (stored[key] = JSON.stringify(value)),
    refuse: (key: string, times: number, skip = 0) => void Object.assign(refusing, { key, times, skip }),
    /** Every message sent into a thread. */
    sends: () => calls.filter(c => c.tool === 'send_message'),
    /** Moves the clock on and runs the timers that fall due, in the order they fall due, each moment's work to its end. */
    advance: async (ms: number) => {
      const until = time + ms
      for (;;) {
        const due = timers.filter(t => !t.done && t.at <= until)
        if (!due.length) break
        const at = Math.min(...due.map(t => t.at))
        const now = due.filter(t => t.at === at)
        for (const t of now) t.done = true
        time = Math.max(time, at)
        await Promise.all(now.map(t => Promise.resolve().then(t.fn)))
        for (let i = 0; i < 2_000; i++) await Promise.resolve()
      }
      time = until
    },
  }
}

/** /mm as the person types it (or, with another `kind`, as anything else sends it). */
export const mm = async ($: unknown, args: string, kind = 'composer'): Promise<string> =>
  String(((await hooks['command.run:mm']?.($, { command: 'mm', args, origin: { kind } }, next)) as { text?: unknown } | undefined)?.text ?? '')
/**
 * The buttons a thread's Needs-you pane draws, by key, each with its own handler: the pane is drawn through
 * the bridge's own render hook. (The engine's elements carry the handler beside `props`, a plain JSX
 * factory inside them: both are read.)
 */
export async function paneButtons($: unknown): Promise<Map<string, () => void>> {
  return buttonsIn(await hooks['ui.render:{"component":"Pane","requestId":"mm-queue"}']?.($, { props: {} }, next))
}

/** The buttons the band above the prompt draws in a thread, by key, each with its own handler. */
export async function bandButtons($: unknown): Promise<Map<string, () => void>> {
  return buttonsIn(await hooks['ui.render:{"component":"AbovePrompt"}']?.($, { props: { hasSurvey: false } }, next))
}

function buttonsIn(tree: unknown): Map<string, () => void> {
  const found = new Map<string, () => void>()
  const walk = (node: unknown, depth: number): void => {
    if (!node || typeof node !== 'object' || depth > 40) return
    if (Array.isArray(node)) {
      for (const n of node) walk(n, depth + 1)
      return
    }
    const o = node as { key?: unknown; props?: Record<string, unknown>; children?: unknown; onPress?: unknown }
    const key = o.props?.key ?? o.key
    const onPress = o.onPress ?? o.props?.onPress
    if (typeof key === 'string' && typeof onPress === 'function') found.set(key, onPress as () => void)
    walk(o.props?.children, depth + 1)
    walk(o.children, depth + 1)
  }
  walk(tree, 0)
  return found
}

/** Presses the pane's button with this key as the person does, then lets what it set going finish. False when the pane draws no such button. */
export async function press($: unknown, key: string): Promise<boolean> {
  const onPress = (await paneButtons($)).get(key)
  if (!onPress) return false
  onPress()
  for (let i = 0; i < 20_000; i++) await Promise.resolve()
  return true
}

/** The `mm` tool, as Claude calls it. */
export const tool = async ($: unknown, args: string): Promise<string> =>
  String(((await hooks['tool.call:mcp__mm-bridge__mm']?.($, { tool: 'mcp__mm-bridge__mm', args }, next)) as { result?: unknown } | undefined)?.result ?? '')
