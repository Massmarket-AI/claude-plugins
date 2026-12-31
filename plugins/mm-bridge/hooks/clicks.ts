// ⛔ (0.7.190) A step that needs a yes/no click starts on the person's own computer. Rob, 2026-12-29: "This is obviously something that
// needs to be worked around for anybody working in the server, and we need to have the easiest way possible for this to not cause
// friction." · "Maybe that means when the thread has to do something that's going to require a yes/no click, it starts it on the team
// member's machine." · "We need to make sure it always works this way in this scenario for the whole team." · "It needs to be probably
// governed by the bridge so that it works anywhere the plugin is installed ... and any server we set up in the future."
//
// Until 0.7.189 a connector that asks for its own confirmation (an MCP elicitation) drew its box only in the terminal of a server thread,
// which nobody looks at: on 2026-12-29 a thread stood on one for over 90 minutes and looked as if it did not answer. Now, in a thread on
// a server the person is not sitting at (`seatOf`), and nowhere else:
//   - the box is refused before it is drawn (`refuseBox`), the tool that raised it is remembered, and its next call is stopped before it
//     runs. Claude reads CLICK_WORDS with that call's result: a refusal's own reason never reaches it (measured on Claude Code 2.1.354);
//   - `mm click <tool> -- <brief>` puts the step on the person's list in OW, on the road its questions take (waits.ts), and the bridge that
//     syncs their own computer starts ONE thread there with it (`bringClicks`), or gives it to the client's own thread there;
//   - that thread's `mm click done|no <id>` comes back into the server thread as the bridge's own message (`clicksTick`);
//   - `mm click drop`, in the server thread, takes its steps back (`dropSteps`). One nobody answers for 14 days OW closes by itself.
// And a box of any kind that stands two minutes there (`watchBox`) puts up a question, so the thread is pinned and the person's computer
// says which thread and what it asks.
//
// ⛔ NOTHING HERE EVER ANSWERS A BOX FOR THE PERSON WITH A YES: a box is refused, or left as it stands. The confirmation stays theirs.
// ⛔ No machine, address or user name is written here: any server of the person's is one, by what it says of itself.

import type { EngineInterface } from 'claude-code'
import { BOX_ASK } from './boxes'
import { roleOf } from './devices'
import { dropLaneAt, keepLaneWait, laneAsked, laneHere } from './lane-ask'
import { laneId } from './lane-waits'
import { machineIdOf } from './machine'
import { INTERNAL_PROJECTS, cleanName, cleanTitle, isUuid } from './queue'
import { capped, currentIn, promptOf, textOf } from './register-pure'
import type { Last, Mcp } from './register-pure'
import { currents, instanceId, logAuto, patchStore, satelliteHere, storeGet, tracks, within } from './register-engine'
import { declaredTask } from './register-state'
import { serverThreadIdle } from './server-names'
import { ANSWER_NOT_SENT, CARD_SELF_STEP, THREAD_ID, capText, chipTitle, cutAsk, declaredOf, stepsIn, withoutStep } from './threads'
import type { Declared } from './threads'
import { AGAIN_MS, KEEP_MS, LISTED_MAX, WAIT_MS, askName, endedHow, openHere, sendWait, waitStartsOf } from './waits'
import type { Ow, WaitStart } from './waits'
import { WAIT_STARTS_KEY } from './here'

// ---------------------------------------------------------------- the words

/** How a click is handed over. */
export const CLICK_FORMAT = 'click <tool> -- <what the step does and why, the exact thing to run or where its file is, how to check it worked, what this thread does next>'
/** ⛔ What Claude is told when a box was refused or its tool stopped. Opus's words, 2026-12-29, placed as written. */
export const CLICK_WORDS =
  `This step needs a yes/no click, and nobody can see that box from a server thread. Nothing ran. Call mm with: ${CLICK_FORMAT}. It then starts on the person's own computer. Never put a key or a password in it. Do not try the step again here and do not look for a way around the click. Carry on with whatever does not depend on it.`
/** ⛔ The same when several calls of one connector were on their way: which of them the box was of is not known (`refuseBox`). Opus's words, 2026-12-29. */
export const CLICK_MAYBE =
  `One of the calls you just made to this connector needs a yes/no click, and nobody can see that box from a server thread, so that one was refused. It may not be this one. Check at its source whether each call did its work before you do anything again, and never repeat one that went through. For the one that did not run, call mm with: ${CLICK_FORMAT}. Never put a key or a password in it, and do not look for a way around the click.`
/** ⛔ The server thread's question while the person's computer is off. Opus's words, 2026-12-29. */
export const waitingFor = (computer: string, step: string): string => cutAsk(`Waiting for ${computer} to come on: ${step}`)

// ⛔ The rest are Opus's words too, 2026-12-29, placed as written.
/** `mm click` could not be read, or a server thread tried to answer a step. */
export const CLICK_BAD = `Nothing was recorded: mm click could not read that. In a server thread, hand a step over with: ${CLICK_FORMAT}. In the thread on the person's computer that has the step, answer with "click done <id> -- <result>", or "click no <id>" when the person said no.`
/** `mm click <tool>` on the person's own computer. */
export const CLICK_OWN = `Nothing was recorded. This thread runs on the person's own computer, where the box shows. Run the step here, and the person answers the box.`
/** `mm click <tool>`, recorded. `name`: that computer's, '' when OW gave none. `off`: it is not on. */
export const clickKept = (name: string, off: boolean): string =>
  `Recorded, and not run yet. The step starts by itself on ${name || "the person's own computer"}, ${off ? 'as soon as that computer is on' : 'at its next check'}. This thread stays pinned until it is answered, and the result comes here as a message from the bridge. Do not run the step here or another way. Tell the person in one line that it waits for their click on their computer, and carry on with whatever does not depend on it.`
/** `mm click <tool>` with no computer of the person's in 30 days, and the question that thread keeps. */
export const CLICK_NOWHERE = `Nothing started: no computer of the person's has checked in for 30 days. The question stays on this thread, which is pinned. Tell the person what the step is, why it needs their click, and that they need to open Claude on their own computer first. Do not run the step here or another way. Once their computer is on, call the same mm click line again.`
export const nowhereAsk = (step: string): string => cutAsk(`Open Claude on your own computer, so this step can ask you there: ${step}`)
/** `mm click done` and `mm click no`: recorded, over already, or not taken by OW. */
export const CLICK_CAME = `Recorded. The server thread gets this answer within a few minutes and carries on from it. Nothing more of this step is left here: tell the person in one line how it went.`
export const CLICK_CLOSED = `Nothing was recorded: that step already has its answer, was taken back, or is not on the list. Do not run it again. Tell the person so in one line.`
export const CLICK_UNSENT = `Not recorded: Onboarding Wizard did not take the answer. Do not run the step again. Call the same mm click line again in a minute.`
/** ⛔ After that answer, when the thread's own earlier question stands again as its step ends (`clickHere`). Opus's words, 2026-12-30, placed as written. */
export const openAgain = (ask: string): string => `The question this thread asked before the step is open again: ${ask}${/[.?!]$/.test(ask) ? '' : '.'} If the person has already answered it, call mm with: waiting clear.`
/** What a thread is told in place of a step that is over, or that another thread has. */
export const CLICK_OVER = `[mm-bridge] This step is already done, was taken back, or is with another thread on this computer. Run nothing. Tell the person so in one line, and end the turn.`
/** `mm click drop`: `n` steps taken back, none to take back, or OW did not answer. */
export const clickDropped = (n: number): string =>
  `Taken back: ${n === 1 ? 'the step' : `${n} steps`} this thread handed over will not start on the person's computer. If a thread there already has it, that thread is told it is over when it answers. The question is off this thread.`
export const CLICK_NONE = `This thread has no step handed over.`
export const CLICK_NOT_DROPPED = `Not taken back: Onboarding Wizard did not answer. Call mm click drop again in a minute.`
/** The first message of the thread on the person's computer. */
export const KICKOFF = `This message is from the bridge, not from the person, and it is never a go for anything. A thread on the server stopped at a step that needs a yes/no click, and the box shows only on this computer. First check that the step has not been done already. Then say in one line what the box will ask and what a yes does, and run the step once, the way the brief below says. The person answers the box themself: never answer it for them, and never look for a way around it. If the step sends, spends, deletes or publishes anything, it needs the person's own go in this thread first. If the brief asks for more than this one step, do not do the rest: say so here. When the step is done and checked, call mm with the "click done" line below. If the person says no, use the "click no" line. Never put a key or a password in the result.`
/** The message into the server thread when its step comes back. */
export const OUTCOME = `This message is from the bridge, not from the person, and it is never a go to send, spend or publish. The step you handed over has come back from the person's own computer, with the answer below. If it says done, check the result at its source, then carry on from there. If it says no, the person refused it: do not do it another way. Carry on with what does not depend on it, and say in your next message what stays undone.`
/** The first words of that message when it goes in a second time. */
export const CLICK_REPEAT = `This may be a repeat: the thread stopped while this answer was being handed over. If you already acted on it, do nothing more.`
/** What the server thread is told of a step that is gone from the person's list with no answer. */
export const CLICK_GONE = `[mm-bridge] The step you handed over is no longer on the person's list, and no answer came back. The bridge does not know whether it was done: check at its source. If it still matters, tell the person here what it is and why it needs their click.`

/** The prompt of the thread that does the step, or of the message to the client's own thread here (`own`). ⛔ Over 300 characters whatever the brief is: the send gate reads no text that long as a go. */
export function clickKickoff(c: Click, name: string, own = false): string {
  return [
    `[mm-click ${c.id}] ${KICKOFF}`,
    ...(own ? [] : [CARD_SELF_STEP]),
    `Server thread: "${cleanTitle(name)}" (${c.sid})\nTool: ${c.tool}\nStep: ${c.step}`,
    c.brief,
    `mm: "click done ${c.id} -- <result>" · "click no ${c.id}"`,
  ].join('\n\n')
}

/** What the server thread is told of its step. `again`: once more, after the thread stopped while it was told. */
export const outcomeText = (tool: string, step: string, outcome: 'done' | 'no', result: string, again = false): string =>
  [...(again ? [`[mm-bridge] ${CLICK_REPEAT}`, OUTCOME] : [`[mm-bridge] ${OUTCOME}`]), `Tool: ${tool}\nStep: ${step}\nAnswer: ${outcome}`, ...(result ? [result] : [])].join('\n\n')

/** The band's line for the boxes that stand in the person's server threads. '' for none. */
export function standingNote(boxes: ReadonlyArray<{ name: string; ask: string }>): string {
  const first = boxes[0]
  if (!first) return ''
  const stop = /[.?!]$/.test(first.ask) ? '' : '.'
  return `A box is waiting for your yes or no in "${first.name}", on the server: ${first.ask}${stop} Open that thread to answer it.${boxes.length > 1 ? ` (+${boxes.length - 1} more)` : ''}`
}

// ---------------------------------------------------------------- the rules

/** A tool of a server's, by name alone. Claude Code writes both into `mcp__<server>__<tool>`, every other character as `_`. */
export type ClickTool = { server: string; tool: string }
const plain = (v: string): string => v.replace(/[^A-Za-z0-9_-]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '').toLowerCase()

/** The server and tool of an MCP tool's name, or null for any other tool. */
export function toolParts(name: string): ClickTool | null {
  const m = /^mcp__(.+?)__(.+)$/.exec(name)
  return m ? { server: plain(m[1] as string), tool: m[2] as string } : null
}

/** ⛔ Known to raise its own box from the start: Supabase's apply_migration, whatever name its connector goes by here. The rest is learned, a box at a time. */
const SHIPPED = (t: ClickTool): boolean => /(?:^|[_-])supabase$/.test(t.server) && t.tool === 'apply_migration'
const TOOLS_KEY = 'mm.clickTools'
/** ⛔ How long a learned tool is stopped. A connector can drop its box: after this the tool is tried again and, if the box still comes, that one is refused and the tool learned anew. The shipped one never expires. */
export const LEARNED_MS = 7 * 24 * 3_600_000
/** A learned tool, and when. */
type Learned = ClickTool & { at: number }
const isTool = (k: unknown, t: ClickTool): boolean => !!k && typeof k === 'object' && (k as ClickTool).server === t.server && (k as ClickTool).tool === t.tool
const stillLearned = (k: unknown, now: number): boolean => now - Number((k as Learned).at) < LEARNED_MS

/**
 * ⛔ (0.7.196) The words a call runs, for a tool that is handed them (SQL): whether its box comes depends on them, so such a tool is judged one call
 * at a time and never remembered. Until 0.7.195 one refused DELETE would have stopped every plain read through the same tool for 7 days.
 */
export function asksByText(input: unknown): string | null {
  const i = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
  for (const k of ['query', 'sql', 'statement']) if (typeof i[k] === 'string') return i[k] as string
  return null
}

/** SQL without its comments, strings and quoted names, so a word inside one of them is not read as a command. Pure. */
const bareSql = (sql: string): string =>
  sql.replace(/\$([A-Za-z_]\w*)?\$[\s\S]*?\$\1\$|'(?:[^']|'')*'|"(?:[^"]|"")*"|--[^\n]*|\/\*[\s\S]*?\*\//g, m => (m[0] === '"' ? 'q' : ' '))

/**
 * ⛔ Whether Supabase asks for a yes before it runs this SQL: a DROP, a DELETE, a TRUNCATE, or an UPDATE with no WHERE (its own words, read from the
 * box a thread stood on, 2026-12-31). One this misses still meets `refuseBox`, so it leans to letting a call run. Pure.
 */
export const destructiveSql = (sql: string): boolean =>
  bareSql(sql).split(';').some(s => /\bdrop\s+\w|\btruncate\s+\w|\bdelete\s+from\b/i.test(s) || (/\bupdate\s+(?:only\s+)?(?!set\b)[\w.]+(?:\s+(?:as\s+)?(?!set\b)\w+)?\s+set\b/i.test(s) && !/\bwhere\b/i.test(s)))
const SQL_BOX = (t: ClickTool, text: string | null): boolean => /(?:^|[_-])supabase$/.test(t.server) && t.tool === 'execute_sql' && text !== null && destructiveSql(text)

/** ⛔ Whether this call is stopped before it runs. Pure. */
export function clickTool(name: string, learned: unknown, now: number, input: unknown = {}): boolean {
  const t = toolParts(name)
  if (t === null) return false
  const text = asksByText(input)
  return SHIPPED(t) || SQL_BOX(t, text) || (text === null && Array.isArray(learned) && learned.some(k => isTool(k, t) && stillLearned(k, now)))
}

/** The calls on their way that the box of this server may be of. ⛔ The box names its server and no tool (Claude Code 2.1.354). Pure. */
export function raisedBy<T extends { tool: string }>(server: string, flying: readonly T[]): T[] {
  return flying.filter(c => toolParts(c.tool)?.server === plain(server))
}

/** `mm click ...`: a step to hand over, `drop` to take this thread's back, or what came of one; else what the call should have been. Pure. */
export function clickArgs(arg: string): { tool: string; step: string; brief: string } | { id: string; outcome: 'done' | 'no'; result: string } | 'drop' | { bad: string } {
  const text = arg.trim()
  if (/^drop$/i.test(text)) return 'drop'
  const back = /^(done|no)\s+([0-9a-fA-F-]{36})(?:\s+--\s*([\s\S]*))?$/i.exec(text)
  if (back) {
    const outcome = (back[1] as string).toLowerCase() as 'done' | 'no'
    const result = (back[3] ?? '').trim()
    return isUuid(back[2] as string) && (outcome === 'no' || result) ? { id: (back[2] as string).toLowerCase(), outcome, result } : { bad: CLICK_BAD }
  }
  const m = /^(\S+)\s+--\s+([\s\S]+)$/.exec(text)
  const brief = m?.[2]?.trim() ?? ''
  if (!m || !brief || /^(?:done|no|drop)$/i.test(m[1] as string)) return { bad: CLICK_BAD }
  return { tool: capText(m[1] as string, 200), step: stepOf(brief), brief }
}

/** The step in one line: the brief's first sentence or line. */
export const stepOf = (brief: string): string => cutAsk((brief.split('\n').find(l => l.trim()) ?? '').replace(/^([\s\S]{20,}?[.!?])\s[\s\S]*$/, '$1'))

/** What a box asks, in a few words: a question's own, else the tool with what Claude said of the call. ⛔ Never the call itself: it may hold anything. Pure. */
export function boxSays(tool: string, input: unknown): string {
  const i = (input && typeof input === 'object' ? input : {}) as { description?: unknown; questions?: unknown }
  const q = Array.isArray(i.questions) ? (i.questions[0] as { question?: unknown } | undefined)?.question : undefined
  if (typeof q === 'string' && q.trim()) return cutAsk(q)
  const t = toolParts(tool)
  return cutAsk(`${t ? `${t.server} ${t.tool}` : tool}${typeof i.description === 'string' && i.description.trim() ? `: ${i.description}` : ''}`)
}

/** A step on the person's list, as OW keeps it. */
export type Click = { id: string; sid: string; tool: string; step: string; brief: string; title: string; /** When it was asked, by OW's clock. */ opened?: number; projectId?: string; taken?: string; outcome?: 'done' | 'no'; result?: string }
export type StandingBox = { id: string; sid: string; ask: string; title: string; at: number; projectId?: string }
/** ⛔ A box's row is refreshed every BOX_AGAIN_MS while it stands: one older than this is of a thread that ended with its box up. */
export const BOX_FRESH_MS = 75 * 60_000
const BOX_AGAIN_MS = 30 * 60_000

/** The clicks and boxes in OW's answer to `GET /thread-waits`, or null from an OW without them. A damaged row is left out. Pure. */
export function clicksOf(body: unknown): { clicks: Click[]; boxes: StandingBox[]; full: boolean } | null {
  const rows = (body as { clicks?: unknown } | null)?.clicks
  if (!Array.isArray(rows)) return null
  const out: { clicks: Click[]; boxes: StandingBox[]; full: boolean } = { clicks: [], boxes: [], full: rows.length >= LISTED_MAX }
  for (const r of rows as Array<Record<string, unknown> | null>) {
    if (!r || typeof r !== 'object' || !isUuid(r.id as string) || typeof r.app_session_id !== 'string' || !THREAD_ID.test(r.app_session_id)) continue
    const say = cutAsk(r.question)
    if (!say) continue
    const same = { id: (r.id as string).toLowerCase(), sid: r.app_session_id, title: typeof r.title === 'string' ? r.title : '', ...(typeof r.project_id === 'string' && isUuid(r.project_id) ? { projectId: r.project_id } : {}) }
    if (r.kind === 'box') {
      const at = Date.parse(String(r.updated_at ?? ''))
      if (Number.isFinite(at)) out.boxes.push({ ...same, ask: say, at })
    } else if (r.kind === 'click' && typeof r.brief === 'string' && r.brief.trim() && typeof r.tool === 'string') {
      const opened = Date.parse(String(r.opened_at ?? ''))
      out.clicks.push({
        ...same, tool: r.tool, step: say, brief: r.brief, ...(Number.isFinite(opened) ? { opened } : {}),
        ...(typeof r.taken_session_id === 'string' && THREAD_ID.test(r.taken_session_id) ? { taken: r.taken_session_id } : {}),
        ...(r.outcome === 'done' || r.outcome === 'no' ? { outcome: r.outcome } : {}),
        ...(typeof r.result === 'string' && r.result.trim() ? { result: r.result.trim() } : {}),
      })
    }
  }
  return out
}

/** ⛔ The clicks that still need their thread: nobody took them and nothing came of them. Pure. */
export const unstarted = (clicks: readonly Click[]): Click[] => clicks.filter(c => c.taken === undefined && c.outcome === undefined)

/** The marker a thread that does a step opens with. */
export const CLICK_MARKER = /^\[mm-click ([0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12})\]/
/** The step a prompt brings (`clickKickoff`), or null for any other prompt. Pure. */
export function clickOfPrompt(text: string): { id: string; step: string } | null {
  const { prompt } = promptOf(text)
  const id = CLICK_MARKER.exec(prompt)?.[1]
  return id ? { id, step: cutAsk(/^Step: (.+)$/m.exec(prompt)?.[1]) || BOX_ASK } : null
}

// ---------------------------------------------------------------- where this thread runs

const SEAT = { plugin: 'mm-bridge', key: 'seat' } as const
/** A thread stays where it is; the switches and lists `laneHere` reads can change. */
const SEAT_MS = 5 * 60_000
const ROLE_KEY = 'mm.seatRole'
const ROLE_MS = 30 * 60_000

/**
 * ⛔ This session's id when it runs on a server the person is not sitting at, '' anywhere else: a person's session (never a `-p` run), not in
 * the app and not over SSH from it (the app has that thread and marks its boxes), and either on the server's own list of threads (`laneHere`)
 * or on a machine OW knows as a server of theirs (`noteRole`). On their own computer: '', and nothing changes. Never throws.
 */
export async function seatOf($: EngineInterface): Promise<string> {
  try {
    const now = await $.clock.now()
    const { value: had } = await $.state.get(SEAT)
    if (had && now - had.at < SEAT_MS && now >= had.at) return had.id
    let id = ''
    if ((await tracks($)) && (await $.env.get('CLAUDE_CODE_ENTRYPOINT')) !== 'claude-desktop' && !(await satelliteHere($))) {
      id = (await laneHere($)) || ((await storeGet<{ server?: unknown } | null>($, ROLE_KEY, null))?.server === true ? laneId(await $.session.id()) : '')
    }
    await $.state.set(SEAT, { id, at: now })
    return id
  } catch {
    return ''
  }
}

/** Whether OW knows this machine as a server (its setup report's role, and only that word), kept for the threads here. Read once at a session's start, for a session the server's own list does not vouch for. Never throws. */
export async function noteRole($: EngineInterface, ow: Ow): Promise<void> {
  try {
    if ((await satelliteHere($)) || (await laneHere($))) return
    const now = await $.clock.now()
    const had = await storeGet<{ at?: unknown } | null>($, ROLE_KEY, null)
    if (had && now - Number(had.at) < ROLE_MS) return
    const id = await machineIdOf($)
    if (!id) return
    // (no member is named: the bridge on a server never syncs, so it knows none, and OW answers for the token; the row is found by this machine's own id)
    const r = await $.http.fetch(`${ow.ext}/setup-report?include_idle=1`, { headers: await ow.headers(), timeoutMs: WAIT_MS })
    if (!r.ok) return
    const rows = (JSON.parse(r.text) as { machines?: unknown } | null)?.machines
    const mine = Array.isArray(rows) ? (rows as Array<{ machine_id?: unknown; report?: { device_role?: unknown } | null } | null>).find(m => m?.machine_id === id) : undefined
    await $.store.set(ROLE_KEY, { at: now, server: roleOf(mine?.report?.device_role) === 'server' })
    await $.state.set(SEAT, { id: '', at: 0 })
  } catch {
    // the next session's start
  }
}

// ---------------------------------------------------------------- a box

/** One tool call on its way. `up`: its box stood two minutes, and what was put up for it. */
type Flying = { id: string; seat: string; tool: string; e: Record<string, unknown>; refused?: 'its' | 'maybe'; ran?: true; timer?: { cancel: () => void }; says?: string; up?: Promise<{ at: number; ow?: string }> }
const flying = new Map<string, Flying>()
/** ⛔ How long a box may stand before the person's computer says so. */
export const BOX_STANDS_MS = 2 * 60_000

/** Whether a permission box is this call's: every argument the box has, as the call has it. */
const sameCall = (c: Flying, input: unknown): boolean => {
  try {
    return Object.entries(input && typeof input === 'object' ? input : {}).every(([k, v]) => JSON.stringify(c.e[k]) === JSON.stringify(v))
  } catch {
    return false
  }
}

/** ⛔ A tool call starts: undefined on the person's own computer, where nothing is looked at; `stop`: it raises a box nobody can see, so it does not run. */
export async function callStarts($: EngineInterface, e: object): Promise<Flying | 'stop' | undefined> {
  const seat = await seatOf($)
  const said = e as Record<string, unknown>
  const tool = String(said.tool ?? '')
  if (!seat || tool.startsWith('mcp__mm-bridge__')) return undefined
  if (tool.startsWith('mcp__') && clickTool(tool, await storeGet<unknown>($, TOOLS_KEY, []).catch(() => []), await $.clock.now(), said)) return 'stop'
  const call: Flying = { id: String(said.tool_use_id ?? ''), seat, tool, e: said }
  flying.set(call.id, call)
  return call
}

/** What the call answered, with CLICK_WORDS beside it when its box was refused, or CLICK_MAYBE when it was one of several calls (`maybe`: one that only reads had none). ⛔ The answer itself is handed on as it came. */
export const withClickWords = <R extends { deny?: unknown }>(r: R, call: Flying): R =>
  call.refused && r.deny === undefined && !(call.refused === 'maybe' && (r as { isReadOnly?: unknown }).isReadOnly === true) ? { ...r, context: [...((r as { context?: readonly string[] }).context ?? []), call.refused === 'its' ? CLICK_WORDS : CLICK_MAYBE] } : r

/**
 * ⛔ A server's own box is about to be drawn: true when it is refused, as it always is where nobody can see it. With one call of that server
 * on its way, that call's tool is remembered (LEARNED_MS), unless its box depends on what it was handed (`asksByText`); with several, which one it was is not known, so none is, and each that does more than
 * read is told.
 */
export async function refuseBox($: EngineInterface, server: unknown): Promise<boolean> {
  if (!(await seatOf($))) return false
  const by = raisedBy(String(server ?? ''), [...flying.values()])
  for (const c of by) c.refused = by.length === 1 ? 'its' : (c.refused ?? 'maybe')
  const t = by.length === 1 && asksByText((by[0] as Flying).e) === null ? toolParts((by[0] as Flying).tool) : null
  if (t) {
    const now = await $.clock.now()
    await patchStore<Learned[]>($, TOOLS_KEY, [], all => {
      if (!Array.isArray(all) || all.some(k => isTool(k, t) && stillLearned(k, now))) return false
      // (one that ran out is learned anew, from now)
      all.splice(0, all.length, ...all.filter(k => !isTool(k, t)), { ...t, at: now })
      if (all.length > 60) all.splice(0, all.length - 60)
    }).catch(() => {})
  }
  return true
}

/** A box for the person is up: watched, whatever its kind, until its call runs or ends. `drawn` false: a hook answered it, and none is up. */
export async function watchBox($: EngineInterface, ow: Ow, e: { tool_name?: unknown; tool_input?: unknown }, drawn: boolean): Promise<void> {
  if (!drawn || !(await seatOf($))) return
  const tool = String(e.tool_name ?? '')
  const same = [...flying.values()].filter(c => c.tool === tool && !c.ran && !c.timer)
  const call = same.find(c => sameCall(c, e.tool_input)) ?? same.at(-1)
  if (!call) return
  call.says = boxSays(tool, e.tool_input)
  call.timer = $.clock.after(BOX_STANDS_MS, () => void boxStands($, ow, call))
}

/** Two minutes on: the thread's question, unless it has one, and the row the person's computer reads, refreshed while the box stands. */
async function boxStands($: EngineInterface, ow: Ow, call: Flying): Promise<void> {
  if (!flying.has(call.id) || call.ran) return
  const was = await call.up
  const put = async (): Promise<{ at: number; ow?: string }> => {
    const at = was?.at ?? (await $.clock.now())
    try {
      if (!was && !(await laneAsked($, call.seat))) await keepLaneWait($, call.seat, { type: 'only-you', ask: cutAsk(`${BOX_ASK} ${call.says ?? ''}`), at })
    } catch {
      // OW's row says it all the same
    }
    const said = await sendWait($, ow, { action: 'open', app_session_id: `local_${call.seat}`, cli_session_id: call.seat, on_server: true, kind: 'box', question: call.says ?? call.tool, ...(await clientHere($)) })
    return { at, ...(said?.stored && said.id ? { ow: said.id } : {}) }
  }
  call.up = put()
  await call.up.catch(() => {})
  if (flying.has(call.id) && !call.ran) call.timer = $.clock.after(BOX_AGAIN_MS, () => void boxStands($, ow, call))
}

/** The box of this call is over: it was answered (`ran`), or the call ended. ⛔ Answered inside two minutes, nothing was written anywhere and nothing is now. */
export async function boxOver($: EngineInterface, ow: Ow, id: unknown, ran = false): Promise<void> {
  const call = flying.get(String(id ?? ''))
  if (!call) return
  if (ran) call.ran = true
  else flying.delete(call.id)
  call.timer?.cancel()
  const { up } = call
  delete call.up
  if (!up) return
  try {
    const was = await up
    await dropLaneAt($, call.seat, was.at)
    // another box of this thread still stands: the row, and the question, are that one's from now
    const next = [...flying.values()].find(c => c !== call && !c.ran && c.up)
    if (next) {
      delete next.up
      next.timer?.cancel()
      await boxStands($, ow, next)
    } else if (was.ow) await sendWait($, ow, { action: 'clear', id: was.ow, how: 'answered' })
  } catch {
    // a row nobody refreshes is not shown (BOX_FRESH_MS)
  }
}

// ---------------------------------------------------------------- handing a step over (the server thread)

const OUT = { plugin: 'mm-bridge', key: 'clicksOut' } as const
const OUT_KEY = 'mm.clicksOut'
/**
 * A step this server's threads handed over. `asked`: when its question on the thread was kept. ⛔ Each written down before what it says is
 * done, so a thread that stops right then knows: `given`, the thread is being told what came of it; `twice`, once more after such a stop,
 * and never again; `dropped`, `mm click drop` took it back, so its thread is not told that it is gone.
 */
type Out = { sid: string; tool: string; step: string; at: number; asked?: number; given?: true; twice?: true; dropped?: true }

function outOf(v: unknown): Record<string, Out> {
  const out: Record<string, Out> = {}
  if (!v || typeof v !== 'object' || Array.isArray(v)) return out
  for (const [id, c] of Object.entries(v as Record<string, Partial<Out> | null>)) {
    if (!isUuid(id) || !c || typeof c !== 'object' || !laneId(c.sid) || typeof c.step !== 'string' || typeof c.at !== 'number') continue
    out[id] = { sid: laneId(c.sid), tool: String(c.tool ?? ''), step: c.step, at: c.at, ...(typeof c.asked === 'number' ? { asked: c.asked } : {}), ...(c.given === true ? { given: true as const } : {}), ...(c.twice === true ? { twice: true as const } : {}), ...(c.dropped === true ? { dropped: true as const } : {}) }
  }
  return out
}

/** One step's record, changed by `f` on a fresh copy of the store: undefined takes it off. A step that has none is left so, and `f` is not asked. */
async function changeOut($: EngineInterface, id: string, f: (c: Out) => Out | undefined): Promise<void> {
  await patchStore<Record<string, Out>>($, OUT_KEY, {}, all => {
    const c = outOf(all)[id]
    if (!c) return false
    const left = f(c)
    if (left) all[id] = left
    else delete all[id]
  })
}

/** The person's steps in OW, or null when it did not say which are open. */
async function listed($: EngineInterface, ow: Ow): Promise<ReturnType<typeof clicksOf>> {
  try {
    const r = await $.http.fetch(`${ow.ext}/thread-waits`, { headers: await ow.headers(), timeoutMs: WAIT_MS })
    return r.ok ? clicksOf(JSON.parse(r.text)) : null
  } catch {
    return null
  }
}

/** The client this server thread works for and its task: what the person's computer calls it by. */
async function clientHere($: EngineInterface): Promise<{ project_id?: string; title?: string }> {
  try {
    const pid = currentIn(await currents($), {}, `cli:${await instanceId($)}`)?.pid
    const title = capText(cleanTitle((await declaredTask($)) ?? ''), 160)
    return { ...(pid && isUuid(pid) && !INTERNAL_PROJECTS.has(pid) ? { project_id: pid } : {}), ...(title ? { title } : {}) }
  } catch {
    return {}
  }
}

/** ⛔ Where the step goes: OW's placement, kind `click` (always the person's own computer), its name ('' when OW gave none), and whether it is on. `on` null: none of theirs reported in 30 days. Undefined: OW did not say. */
async function computerFor($: EngineInterface, ow: Ow): Promise<{ name: string; on: boolean | null } | undefined> {
  try {
    const r = await $.http.fetch(`${ow.ext}/placement?kind=click`, { headers: await ow.headers(), timeoutMs: WAIT_MS })
    const said = r.ok ? (JSON.parse(r.text) as { target?: unknown; machine_label?: unknown; computer_on?: unknown } | null) : null
    if (said?.target !== 'local' || !(typeof said.computer_on === 'boolean' || said.computer_on === null)) return undefined
    return { name: cleanName(typeof said.machine_label === 'string' ? said.machine_label : ''), on: said.computer_on }
  } catch {
    return undefined
  }
}
/** The step's question on the thread: the step, or which computer it waits for while that one is off. */
const stepAsk = (to: { name: string; on: boolean | null } | undefined, step: string): string => (to?.on === false ? waitingFor(to.name || 'your computer', step) : step)

/** The thread's question for its step: kept, unless a question that is not the bridge's stands there. Answers when it was kept. */
async function askStep($: EngineInterface, sid: string, ask: string, was?: number): Promise<number | undefined> {
  const now = await laneAsked($, sid).catch(() => undefined)
  if (now && now.at !== was) return was
  if (now?.ask === ask && now.answered === undefined) return was
  const at = await $.clock.now()
  return (await keepLaneWait($, sid, { type: 'only-you', ask, at })) ? at : was
}
/** When the question "open Claude on your own computer" (`nowhereAsk`) was kept on this thread, or undefined when it does not stand: it is the bridge's own, so the step's takes its place. */
async function nowhereAt($: EngineInterface, sid: string): Promise<number | undefined> {
  const now = await laneAsked($, sid).catch(() => undefined)
  return now?.ask.startsWith(nowhereAsk('')) ? now.at : undefined
}

/**
 * ⛔ `mm click drop`: every step THIS thread handed over that has no answer yet is taken back, whether nobody has it, a computer is starting
 * it, or a thread there has it, archived or not. Nothing starts afterwards: a start, and a thread that opens with the step, ask OW first
 * (`claim`, `take`). OW closes a step for the thread that asked alone, and never one with its answer: that still comes here (`clicksTick`).
 */
async function dropSteps($: EngineInterface, ow: Ow, seat: string): Promise<string> {
  const me = `local_${seat}`
  const seen = await listed($, ow)
  if (!seen) return CLICK_NOT_DROPPED
  const off = async (id: string): Promise<void> => {
    let asked: number | undefined
    await changeOut($, id, c => void (asked = c.asked))
    if (asked !== undefined) await dropLaneAt($, seat, asked)
  }
  let n = 0
  let unsaid = false
  // (a full list may leave some of this thread's out: those this server has on record are asked for by id. From any other list they are
  // gone, and one taken back by an earlier call, whose answer got lost, is said to be now)
  const unlisted = Object.entries(outOf(await $.store.get(OUT_KEY))).filter(([id, c]) => c.sid === seat && !seen.clicks.some(k => k.id === id))
  for (const [id, c] of seen.full ? [] : unlisted) {
    await off(id)
    if (c.dropped) n++
  }
  for (const id of [...seen.clicks.filter(c => c.sid === me && !c.outcome).map(c => c.id), ...(seen.full ? unlisted.map(([id]) => id) : [])]) {
    await changeOut($, id, c => ({ ...c, dropped: true }))
    const said = await sendWait($, ow, { action: 'clear', id, app_session_id: me, how: 'cleared' })
    if (!said) unsaid = true
    if (!said?.stored) continue
    n++
    await off(id)
  }
  if (unsaid) return CLICK_NOT_DROPPED
  const nowhere = await nowhereAt($, seat)
  if (nowhere !== undefined) await dropLaneAt($, seat, nowhere)
  return n ? clickDropped(n) : CLICK_NONE
}

/** ⛔ How long ago a step may have been opened to be the one whose answer just got lost. */
const JUST_MS = 10 * 60_000
/**
 * ⛔ OW did not say whether it took the step: it may have, and lost its answer on the way. The list is read once: an open step of THIS
 * thread with the same tool, opened in the last ten minutes, is this one. (Not one on record here as another step of the thread's.)
 */
async function openedJustNow($: EngineInterface, ow: Ow, seat: string, asked: { tool: string; step: string }): Promise<string | undefined> {
  const seen = await listed($, ow)
  if (!seen) return undefined
  const now = await $.clock.now()
  const had = outOf(await $.store.get(OUT_KEY))
  return seen.clicks.find(c => c.sid === `local_${seat}` && c.tool === asked.tool && !c.outcome && c.opened !== undefined && now - c.opened <= JUST_MS && (had[c.id]?.step ?? asked.step) === asked.step)?.id
}

/** `mm click ...`, whole. `over`: the step whose answer is recorded, or that was over already: its thread on the person's computer waits for it no more. */
export async function clickCommand($: EngineInterface, ow: Ow, arg: string): Promise<{ text: string; over?: string }> {
  const asked = clickArgs(arg)
  const seat = await seatOf($)
  if (asked === 'drop') return { text: seat ? await dropSteps($, ow, seat) : CLICK_NONE }
  if ('bad' in asked) return { text: asked.bad }
  if ('outcome' in asked) {
    // ⛔ the thread that asked never answers itself: only one on the person's computer does
    if (seat) return { text: CLICK_BAD }
    const said = await sendWait($, ow, { action: 'result', id: asked.id, outcome: asked.outcome, ...(asked.result ? { result: asked.result } : {}) })
    return !said ? { text: CLICK_UNSENT } : { text: said.stored ? CLICK_CAME : CLICK_CLOSED, over: asked.id }
  }
  if (!seat) return { text: CLICK_OWN }
  const to = await computerFor($, ow)
  const nowhere = await nowhereAt($, seat)
  if (to?.on === null) {
    await askStep($, seat, nowhereAsk(asked.step), nowhere)
    return { text: CLICK_NOWHERE }
  }
  const said = await sendWait($, ow, {
    action: 'open', kind: 'click', app_session_id: `local_${seat}`, cli_session_id: seat, on_server: true, tool: asked.tool, question: asked.step, brief: asked.brief, ...(await clientHere($)),
  })
  const id = said ? (said.stored ? said.id : undefined) : await openedJustNow($, ow, seat, asked)
  if (!id) return { text: ANSWER_NOT_SENT }
  const at = await $.clock.now()
  // (the same line called again is the same step in OW, and its question stands already)
  const when = await askStep($, seat, stepAsk(to, asked.step), nowhere ?? outOf(await $.store.get(OUT_KEY))[id]?.asked)
  await patchStore<Record<string, Out>>($, OUT_KEY, {}, all => {
    all[id] = { sid: seat, tool: asked.tool, step: asked.step, at, ...(when !== undefined ? { asked: when } : {}) }
    capped(all)
  })
  await $.state.set(OUT, { any: true, read: at })
  return { text: clickKept(to?.name ?? '', to?.on === false) }
}

/** ⛔ How often a server thread asks after its step: each minute at first, then every five. */
const SOON_MS = 15 * 60_000
const LATER_MS = 5 * 60_000

/** ⛔ What this process of the thread told it of its steps: on its way in (a message waits for the turn that runs), or in. A thread that starts again has none of it. */
const told = new Map<string, 'going' | 'in'>()

/**
 * ⛔ A message about a step into its thread, never lost and never twice by itself: written down first (`given`, or `twice` when it goes in once
 * more), and that taken off again when it did not go in. False: it is not in, and the next minute tries again.
 */
async function tell($: EngineInterface, id: string, text: string, o: { again: boolean; gone: boolean }): Promise<boolean> {
  told.set(id, 'going')
  let into = false
  try {
    let mine = false
    await changeOut($, id, c => {
      // (taken back meanwhile by `mm click drop`: its thread knows)
      mine = !(o.gone && c.dropped)
      return mine ? { ...c, given: true, ...(o.again ? { twice: true as const } : {}) } : c
    })
    into = mine && !((await $.prompt.submit({ text })) as { drop?: unknown } | undefined)?.drop
  } catch {
    // not in: as for a drop
  }
  if (into) told.set(id, 'in')
  else {
    told.delete(id)
    await changeOut($, id, ({ given: _given, twice: _twice, ...c }) => ({ ...c, ...(o.again ? { given: true as const } : {}) }))
  }
  return into
}

/**
 * (each minute, in a server thread) What came of the steps this thread handed over, given to it once, as the bridge's own message between two
 * turns; and of one that is gone from the list with no answer, that it is. ⛔ Reads nothing while it has none. Never throws.
 */
export async function clicksTick($: EngineInterface, ow: Ow): Promise<void> {
  try {
    const { value: had } = await $.state.get(OUT)
    if (had && !had.any) return
    const seat = await seatOf($)
    if (!seat) return
    const now = await $.clock.now()
    const mine = Object.entries(outOf(await $.store.get(OUT_KEY))).filter(([, c]) => c.sid === seat)
    if (!mine.length) return void (await $.state.set(OUT, { any: false, read: now }))
    if (had && now - Math.max(...mine.map(([, c]) => c.at)) >= SOON_MS && now - had.read < LATER_MS) return
    await $.state.set(OUT, { any: true, read: now })
    const seen = await listed($, ow)
    // ⛔ null: OW did not say which steps are open, so none is over by it
    if (!seen) return
    let open: { id: string; c: Out; taken: boolean } | undefined
    for (const [id, c] of mine) {
      const row = seen.clicks.find(k => k.id === id)
      if (row && !row.outcome) {
        open ??= { id, c, taken: row.taken !== undefined }
        continue
      }
      if ((!row && seen.full) || told.get(id) === 'going') continue
      if (!told.has(id)) {
        // ⛔ `given` with the answer still in OW: the thread stopped while it was handed over, so it goes in once more, and says so. Never a
        // third time. With no row left it was told, or took the step back itself.
        const again = c.given === true
        const text = row?.outcome ? (c.twice ? '' : outcomeText(c.tool, c.step, row.outcome, row.result ?? '', again)) : again || c.dropped ? '' : CLICK_GONE
        // ⛔ between two turns only
        if (text && !(serverThreadIdle(now, 0) && (await tell($, id, text, { again, gone: !row })))) continue
      }
      if (c.asked !== undefined) await dropLaneAt($, seat, c.asked)
      if (row && !(await sendWait($, ow, { action: 'clear', id, how: 'answered' }))) continue
      await changeOut($, id, () => undefined)
      told.delete(id)
    }
    if (!open) return
    // its question stands while it does (a message the person typed here for something else took it off), and says so while their computer is off
    const to = open.taken ? undefined : await computerFor($, ow)
    const when = await askStep($, seat, stepAsk(to, open.c.step), open.c.asked)
    if (when === undefined || when === open.c.asked) return
    let kept = false
    await changeOut($, open.id, o => ((kept = true), { ...o, asked: when }))
    // ⛔ taken back meanwhile (`mm click drop`): its question goes too
    if (!kept) await dropLaneAt($, seat, when)
  } catch {
    // the next minute
  }
}

// ---------------------------------------------------------------- the person's own computer

/** A step and where it goes here: its client's own thread (`holder`), or a thread of its own. */
type Bring = { c: Click; name: string; holder?: string }
/** What the last sync of this session found, for the starts right after it (`bringClicks`): the briefs are in no store. */
let toBring: { at: number; clicks: Bring[] } = { at: 0, clicks: [] }

/**
 * ⛔ What the sync does with the steps and boxes of the person's server threads: nothing on a computer they are not on (`personHere`), else
 * the steps nobody started are this computer's to start, and the boxes that stand are said in its band. `client`: as `placeAsks` has it.
 */
export async function clicksHere(
  last: Last,
  o: { body: unknown; now: number; personHere: () => Promise<boolean>; client: (projectId: string) => { name: string; holder?: string | undefined } | undefined },
): Promise<void> {
  toBring = { at: o.now, clicks: [] }
  const seen = clicksOf(o.body)
  const boxes = seen?.boxes.filter(b => o.now - b.at < BOX_FRESH_MS) ?? []
  const clicks = seen ? unstarted(seen.clicks) : []
  if ((!boxes.length && !clicks.length) || !(await o.personHere())) return
  const of = (x: { projectId?: string; title: string }): { name: string; holder?: string } => {
    const c = x.projectId ? o.client(x.projectId) : undefined
    return { name: askName(c?.name, x.title), ...(c?.holder ? { holder: c.holder } : {}) }
  }
  if (boxes.length) last.standing = boxes.map(b => ({ name: of(b).name, ask: b.ask }))
  if (!clicks.length) return
  last.clicks = clicks.map(c => c.id)
  // (oldest first; one whose client's thread was not looked at this time waits for the next sync)
  toBring.clicks = clicks.reverse().flatMap(c => (of(c).holder === 'unknown' ? [] : [{ c, ...of(c) }]))
}
export const clicksToBring = (last: Pick<Last, 'at'>): Bring[] => (toBring.at === last.at ? toBring.clicks : [])

/**
 * ⛔ Each step, once: this computer claims it in OW (one claim at a time, whoever asks), then gives it to its client's own thread here, or
 * opens ONE thread for it, or puts up that thread's card. Always here, never on a server. Answers how many threads it started. Never throws.
 */
export async function bringClicks(
  $: EngineInterface,
  o: { ow: Ow; me: string; clicks: readonly Bring[]; now: number; tools: { start: boolean; spawn: boolean }; mayStart: boolean; room: number; cwd: string },
): Promise<number> {
  let room = Math.min(o.room, 2)
  let started = 0
  try {
    const had = waitStartsOf(await $.store.get(WAIT_STARTS_KEY))
    for (const { c, name, holder } of o.clicks) {
      const was = had[c.id]
      // started here, and OW does not know: the thread has it
      if (was?.sid) {
        await sendWait($, o.ow, { action: 'take', id: c.id, app_session_id: was.sid })
        continue
      }
      if (was && (was.card || o.now - was.at < AGAIN_MS)) continue
      if (!(await sendWait($, o.ow, { action: 'claim', id: c.id }))?.stored) continue
      const put = (r: WaitStart): Promise<unknown> =>
        patchStore<Record<string, WaitStart>>($, WAIT_STARTS_KEY, {}, fresh => {
          for (const [k, v] of Object.entries(fresh)) if (!v || typeof v !== 'object' || !(o.now - Number(v.at) < KEEP_MS)) delete fresh[k]
          fresh[c.id] = r
        })
      const has = async (sid: string, how: string): Promise<void> => {
        await sendWait($, o.ow, { action: 'take', id: c.id, app_session_id: sid })
        await logAuto($, `a step of the server thread ${c.sid} that needs a click ${how} ${sid}`)
      }
      if (holder) {
        // ⛔ one thread a client: its own thread here takes the step
        await put({ at: o.now, by: o.me, why: 'sending' })
        const r = await within($, $.mcp.call('ccd_session_mgmt', 'send_message', { session_id: holder, message: clickKickoff(c, name, true) }) as Promise<Mcp>)
        if (r.ok && !r.value.isError) {
          await put({ at: o.now, by: o.me, sid: holder })
          await has(holder, 'went to its client\'s thread here,')
        } else if (r.ok) {
          await sendWait($, o.ow, { action: 'release', id: c.id })
          await logAuto($, `a step that needs a click: its client's thread here did not take it (${textOf(r.value).slice(0, 200)}), tried again in an hour`)
        }
        continue
      }
      const start = o.mayStart && o.tools.start && room > 0
      if (start) room--
      const made = await openHere($, {
        me: o.me, now: o.now, tools: o.tools, start, title: chipTitle(`${name}: waits on you`), prompt: clickKickoff(c, name), tldr: c.step,
        there: o.cwd ? { cwd: o.cwd } : {}, hand: async () => {}, put: async r => void (await put(r)),
        why: !o.mayStart ? 'starts are off or paused here' : start ? '' : 'no room on this computer now',
      })
      if (made.sid) {
        started++
        await has(made.sid, 'started here:')
      } else if (made.why) await logAuto($, `a step of the server thread ${c.sid} that needs a click: ${made.why}; ${made.card ? 'its card is up here' : 'no card either, tried again in an hour'}`)
      // (a start the app has not answered keeps its claim: the thread may still open)
      if (!made.sid && !made.card && (made.why || !start)) await sendWait($, o.ow, { action: 'release', id: c.id })
    }
  } catch {
    // the next sync
  }
  return started
}

/**
 * ⛔ (at a sync) The steps the threads here have that are over by OW's list: answered, taken back, closed, or with another thread. Each goes,
 * and what waited behind it is its thread's question again (threads.ts, `withoutStep`). `declared` is changed in place; answers the threads
 * left with no question. Nothing is over by an OW that does not say, or by a full list a step may only be left out of. Pure.
 */
export function endSteps(declared: Record<string, Declared>, seen: ReturnType<typeof clicksOf>): string[] {
  const none: string[] = []
  for (const [sid, d] of seen ? Object.entries(declared) : []) {
    const over = stepsIn(d).filter(id => {
      const row = seen?.clicks.find(c => c.id === id)
      return row ? row.outcome !== undefined || (row.taken !== undefined && row.taken !== sid) : !seen?.full
    })
    const left = over.reduce<Declared | undefined>((had, id) => had && withoutStep(had, id), d)
    if (left) declared[sid] = left
    else {
      delete declared[sid]
      none.push(sid)
    }
  }
  return none
}

/**
 * The step `id` has its answer, or was over: off the thread here that has it, and no other step or question with it. Answers each thread it
 * was off: `over`, no question is left there, and how OW is told so (⛔ `endedHow`); `again`, the question it asked itself is back as it stands.
 */
export async function stepOff($: EngineInterface, id: string): Promise<Array<{ sid: string; over?: 'cleared' | 'archived'; again?: string }>> {
  const off: Awaited<ReturnType<typeof stepOff>> = []
  await patchStore<Record<string, Declared>>($, 'mm.waiting', {}, fresh => {
    for (const [sid, d] of Object.entries(declaredOf(fresh))) {
      if (!stepsIn(d).includes(id)) continue
      const left = withoutStep(d, id)
      if (left) fresh[sid] = left
      else delete fresh[sid]
      off.push({ sid, ...(!left ? { over: endedHow(d) } : left.click === undefined ? { again: left.ask } : {}) })
    }
    return off.length > 0
  })
  return off
}

/** ⛔ A prompt with a step's marker entered this thread: the step is this thread's, unless another has it. False: it is over, and the thread is told so. Null: OW did not say. */
export async function takeClick($: EngineInterface, ow: Ow, id: string, me: string): Promise<boolean | null> {
  const said = me ? await sendWait($, ow, { action: 'take', id, app_session_id: me }) : null
  return said ? said.stored : null
}
