// (0.7.117, OW ticket 5ca6ac05) How long the bridge holds the hooks worker without yielding, on a store as big as the founder's.
//
// Claude Code runs every plugin's hooks in one worker and sends it a heartbeat. A worker that answers none within 5 s of its
// own CPU time (or 60 s of wall time) is ended, and the engine unloads the plugin it blames: the bridge was unloaded from running
// threads 24 times from 2026-10-24 on. The worker can answer only between two pieces of the bridge's own code: while the bridge
// waits on the engine (each awaited `$` call). So the time between one `$` call coming back and the next going out is a stretch
// in which the heartbeat waits.
//
// Each test here builds a store of the real one's shape and size (about 1,260 entries in `mm.threads`, about 1.4 MB on disk,
// every other key at the real store's count of entries), a founder's feed of the same size, and an app that lists 300 threads and
// holds 58 more past its list, then runs one entry point and times every `$` call the bridge makes (`meter`). Every name and id is made up ("Client 0001").
// Nothing reaches a network or a real thread: the pretend app, feed and store are register-world.test-helper.ts's.

import type { On } from 'claude-code'
import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import type { Engine } from 'claude-code/testing'
import { SMS_PAGE, SMS_TREE } from './card-fixture.test-helper'
import type { Feed, FeedMail, FeedDraft, FeedTicket, FeedQueueTicket } from './queue'
import { INTERNAL_OPS } from './queue'
import { ACME, HOUR, NOW, PANE, PKG, SELF, SELF_CLI, ago, mm, thread, tool, world } from './register-world.test-helper'
import type { Thread } from './register-world.test-helper'

/**
 * ⛔ The budget: the longest the bridge may run without yielding, in ms on this file's reference computer at rest (an M-series Mac
 * whose cores are not all busy; `REF_IDLE_MS`).
 *
 * Why 1,000 ms: the engine ends the worker after 5 s of its CPU time with no heartbeat answered. A stretch at rest is all CPU time,
 * so 1 s is a fifth of the engine's limit: room for a store that keeps growing, a slower Mac, memory pressure, and the other
 * plugins' hooks that share the worker. In 0.7.110 the longest stretch on this store was the sync's link pass, about 190 ms
 * (`reconcile`'s R1b: `newerThreadFor` for each link the bridge made by itself, each one scanning every listed thread, and for each
 * of those the links, the feed's sessions and the ~1,260 pairs). (0.7.118) It reads each thread's start and feed rows from
 * tables built once a pass (`threadIndex`) and takes about 5 ms; every stretch is now under about 40 ms at rest. A change that
 * makes the longest one many times longer fails here before it can unload the bridge.
 *
 * Why scaled: a stretch is measured in wall time, and on a loaded computer wall time is several times the CPU time (2026-12-06,
 * the same run with 24 busy processes beside it: the link pass took 590 ms, three times its time at rest). CI runs every test
 * file at once on three cores, and this Mac often runs at a load average over 100. So each measure times a fixed piece of work
 * like the bridge's own (`reference`) just before and just after it, and the budget grows by as much as that work slowed, up to
 * `STRETCH_CAP_MS`. At rest the budget is 1,000 ms.
 */
export const STRETCH_BUDGET_MS = 1_000
/** The most the scaled budget can be, however loaded the computer: still under the engine's 5 s. */
export const STRETCH_CAP_MS = 4_000
/**
 * How long `reference` takes on an M-series Mac (16 cores) with its cores not all busy: the median of 75 runs at a load average of
 * about 28, 2026-12-06 (the fastest 27 ms). A slower computer, or a busier one, takes longer, and the budget grows with it.
 */
export const REF_IDLE_MS = 40

/**
 * The test's own limit. Each test runs the bridge for a few simulated minutes on the big store: about 10 s on an idle Mac, and
 * several times that on a busy CI runner or a computer under heavy load (this file was written at a load average over 100).
 * It guards against a test that hangs; no test asserts it.
 */
const SLOW = { timeoutMs: 400_000 }

// ======================================================================== the measure

/** `$` calls that return at once, with no wait on the engine: they never let the heartbeat in. */
const SYNC_CALLS = new Set(['ui.resolve', 'ui.invalidate', 'ui.status', 'ui.toast', 'clock.after', 'clock.every'])
/**
 * Awaited calls the engine may answer inside the worker itself (the plugin's own state, its environment, its ids, the clock), and
 * so with no turn of the event loop. The strict measure counts them as no yield at all: the longest stretch it gives is the most
 * the heartbeat could wait if every one of them were answered there.
 */
const LOCAL_CALLS = new Set(['state.get', 'state.set', 'env.get', 'session.id', 'clock.now'])

type Stamp = { t: number; id: number; kind: 'in' | 'out' | 'edge'; ev: string }
export type Stretch = { ms: number; from: string; to: string; before: string[] }
export type Measured = { name: string; totalMs: number; calls: number; longest: Stretch; strict: Stretch; top: Stretch[]; refMs: number; budgetMs: number }

const clockNow = (): number => (globalThis as unknown as { performance: { now: () => number } }).performance.now()
const tail = (s: unknown): string => String(s ?? '').replace(/^https?:\/\/[^/]+/, '').replace(/^.*\/(?=[^/]+\/[^/]+$)/, '…/').slice(0, 60)
/** What a call was about, in a few words: the store key, the app tool, the route, the file. */
function detail(ev: string, e: unknown): string {
  const o = (e && typeof e === 'object' ? e : {}) as Record<string, unknown>
  const what = o.key ?? o.tool ?? (o.url ? tail(o.url) : undefined) ?? (o.path ? tail(o.path) : undefined) ?? o.component ?? o.ms
  return what === undefined ? ev : `${ev} ${String(what)}`
}

/** The stretches between consecutive stamps, less each call's own answer (an `in` followed at once by its own `out`). */
function stretches(stamps: Stamp[], skip: (s: Stamp) => boolean): Stretch[] {
  const kept = stamps.filter(s => s.kind === 'edge' || !skip(s))
  const out: Stretch[] = []
  for (let i = 1; i < kept.length; i++) {
    const p = kept[i - 1] as Stamp
    const q = kept[i] as Stamp
    if (p.kind === 'in' && q.kind === 'out' && p.id === q.id) continue
    out.push({
      ms: q.t - p.t,
      from: `${p.kind} ${p.ev}`,
      to: `${q.kind} ${q.ev}`,
      before: kept.slice(Math.max(0, i - 6), i - 1).filter(s => s.kind === 'in').map(s => s.ev),
    })
  }
  return out.sort((a, b) => b.ms - a.ms)
}

const NONE: Stretch = { ms: 0, from: '', to: '', before: [] }

/** How many rounds `reference` runs. */
const REF_ROUNDS = 1_200
/**
 * A fixed piece of work like the bridge's own longest stretch: scans of a 208-entry record and a 1,262-entry one (the links and the
 * pairs on record), each an `Object.entries` or `Object.values` copy, as `ownerOf` and `threadStart` do. Its time, in ms.
 */
export function reference(): number {
  const links = Object.fromEntries(range(208).map(i => [uid(0xb1, i), local(i)]))
  const pairs = Object.fromEntries(range(1262).map(i => [uid(0xf1, i), { app: local(i), at: i }]))
  const wanted = range(300).map(local)
  const t0 = clockNow()
  let hits = 0
  for (let n = 0; n < REF_ROUNDS; n++) {
    const want = wanted[n % 300]
    for (const [, sid] of Object.entries(links)) if (sid === want) hits++
    for (const p of Object.values(pairs)) if (p.app === want) hits++
  }
  const ms = clockNow() - t0
  // the count is read, so that no engine can drop the loop as unused
  if (hits < 0) throw new Error('unreachable')
  return ms
}

/**
 * Times every `$` call of the bridge's, from the moment it reaches the engine's side (`in`) to the moment the answer goes back
 * (`out`). Registered before the world's hooks, so it sits above them and sees each call before the world answers it.
 */
function meter(on: On) {
  const stamps: Stamp[] = []
  let seq = 0
  let open = false
  // the reference's first run is slower (its code is not compiled yet): one run now, not counted
  reference()
  on('*', async (_$, e, next) => {
    if (!open || next.origin.plugin !== 'mm-bridge' || SYNC_CALLS.has(next.event)) return next(e)
    const id = ++seq
    const ev = detail(next.event, e)
    stamps.push({ t: clockNow(), id, kind: 'in', ev })
    try {
      return await next(e)
    } finally {
      stamps.push({ t: clockNow(), id, kind: 'out', ev })
    }
  })
  return {
    /** Runs `body` (one entry point and the work it leaves running) and measures the bridge inside it. */
    async run(name: string, body: () => Promise<unknown>): Promise<Measured> {
      const refBefore = reference()
      stamps.length = 0
      open = true
      const t0 = clockNow()
      stamps.push({ t: t0, id: 0, kind: 'edge', ev: 'start' })
      try {
        await body()
      } finally {
        open = false
      }
      const t1 = clockNow()
      stamps.push({ t: t1, id: 0, kind: 'edge', ev: 'end' })
      const all = stretches(stamps, () => false)
      const strict = stretches(stamps, s => LOCAL_CALLS.has(s.ev.split(' ')[0] ?? ''))
      // the slower of the two: a computer whose load rose or fell during the run gets the budget of its busier moment
      const refMs = Math.max(refBefore, reference())
      const budgetMs = Math.min(STRETCH_CAP_MS, STRETCH_BUDGET_MS * Math.max(1, refMs / REF_IDLE_MS))
      const m = { name, totalMs: t1 - t0, calls: stamps.filter(s => s.kind === 'in').length, longest: all[0] ?? NONE, strict: strict[0] ?? NONE, top: all.slice(0, 3), refMs, budgetMs }
      report(m)
      return m
    },
  }
}

function report(m: Measured): void {
  const r = (n: number) => Math.round(n)
  const line = `BUDGET ${m.name}: total ${r(m.totalMs)} ms, ${m.calls} awaited calls, longest stretch ${r(m.longest.ms)} ms (${m.longest.from} -> ${m.longest.to}; after ${m.longest.before.join(', ')}), strict ${r(m.strict.ms)} ms (${m.strict.from} -> ${m.strict.to}); reference ${r(m.refMs)} ms, budget ${r(m.budgetMs)} ms`
  ;(globalThis as unknown as { console?: { log: (s: string) => void } }).console?.log(line)
}

// ======================================================================== the store, the feed and the app, at the founder's size

const MIN = 60_000
const hex = (n: number, w: number) => n.toString(16).padStart(w, '0').slice(-w)
/** A made-up uuid: `kind` tells the families apart. */
const uid = (kind: number, n: number) => `${hex(kind, 8)}-0000-4000-8000-${hex(n, 12)}`
const local = (n: number) => `local_${uid(0xa1, n)}`
const name = (n: number) => `Client ${String(n).padStart(4, '0')}`
const range = (n: number) => Array.from({ length: n }, (_, i) => i + 1)
const map = <V,>(n: number, key: (i: number) => string, value: (i: number) => V): Record<string, V> => Object.fromEntries(range(n).map(i => [key(i), value(i)]))
/** Made-up words of a given length. */
const words = (n: number, len: number) => `Made-up text ${n} `.padEnd(len, 'lorem ipsum dolor sit amet ').slice(0, len)

/** The feed's clients: Acme (this thread's, with the card's package) and 29 more. */
const CLIENTS = 30
const projectOf = (i: number) => (i === 1 ? ACME : uid(0xb1, i))
const projectName = (i: number) => (i === 1 ? 'Acme Roofing — Pat' : `${name(i)} — Owner ${i}`)
const ME_FOUNDER = 'owner@example.com'
const MATES = range(7).map(i => `mate-${i}@example.com`)

// The threads, as the real store has them (2026-12-06): the app lists about 300; 208 clients are linked, about 150 of them to a
// thread in the list and the rest to older threads the app holds past it; 95 of those links the bridge made by itself, about 60
// to a listed thread; nearly every one of the ~1,260 pairs on record names a thread of its own, most of them long gone from the
// app. That is what the sync's link pass walks (`reconcile`, R1b's `newerThreadFor` for each of its own links), so it is laid out
// the same way here.
/** The app's list: `local(1)` to `local(300)`. */
const LISTED = 300
/** The thread client `k` (2 to 208) is linked to: a listed one up to 150, else one the app holds past its list. */
const linkedSid = (k: number) => (k <= 150 ? local(k) : local(k + 400))
/** The clients linked by the bridge itself: 60 to listed threads, 35 to older ones. */
const AUTO = [...range(60).map(i => i + 1), ...range(35).map(i => i + 150)]

/** A founder's feed at the size of the real one: 30 clients, an internal queue of 242 tickets, 156 projects, 312 to route to, 8 new people. */
export function bigFeed(): Feed {
  const mail: FeedMail[] = []
  const drafts: FeedDraft[] = []
  const dueToday: FeedTicket[] = []
  const dueSoon: FeedTicket[] = []
  for (const i of range(CLIENTS)) {
    const pid = projectOf(i)
    const pname = projectName(i)
    // most clients are the founder's own, as on the real feed; every fifth a teammate's
    const owner = i % 5 === 0 ? (MATES[i % MATES.length] as string) : ME_FOUNDER
    if (i === 1) {
      drafts.push({ package_id: PKG, project_id: ACME, project_name: pname, status: 'prepared', covers_through: ago(3), drafts_ready: 2, project_owner_email: ME_FOUNDER })
      continue
    }
    if (i % 3 === 0) for (const n of [1, 2]) mail.push({ message_id_key: `m-${i}-${n}`, received_at: ago(n + (i % 7)), reply_due_at: new Date(NOW + (20 - (i % 9)) * HOUR).toISOString(), sender: `client${i}@example.com`, subject: words(i, 40), snippet: words(i, 120), project_id: pid, project_name: pname, reply_status: 'unanswered', project_owner_email: owner })
    if (i % 3 === 1) drafts.push({ package_id: uid(0xc1, i), project_id: pid, project_name: pname, status: i % 2 ? 'prepared' : 'picked_up', covers_through: ago(3), drafts_ready: 2, drafts_unsent: 2, picked_up_by: i % 2 ? null : owner, picked_up_at: i % 2 ? null : ago(1), project_owner_email: owner })
    const t = (n: number, at: number): FeedTicket => ({ ticket_id: uid(0xd1, i * 10 + n), project_id: pid, project_name: pname, title: words(i * 10 + n, 70), due_at: new Date(at).toISOString(), due_source: 'commitment', assignee_email: owner, created_at: ago(48) })
    if (i % 3 === 2) dueToday.push(t(1, NOW + (2 + (i % 5)) * HOUR))
    if (i % 5 === 0) dueSoon.push(t(2, NOW + (30 + i) * HOUR))
  }
  const queueTicket = (n: number, older: boolean): FeedQueueTicket => ({
    ticket_id: uid(0xe1, n), project_id: INTERNAL_OPS, project_name: 'Massmarket internal ops', title: words(n, 90), severity: n % 3 ? 'medium' : 'high', internal: true,
    assignee_email: ME_FOUNDER, queue_tier: (n % 4) + 1, queue_rank: n, queue_reason: words(n, 50), last_activity_at: ago(older ? 24 * 30 : 5), queue_group: older ? 'older' : 'recent', activity_kind: 'note',
  })
  return {
    member: ME_FOUNDER,
    role: 'founder',
    mail,
    drafts,
    tickets: { due_today: dueToday, due_soon: dueSoon, internal_queue: range(10).map(n => queueTicket(n, false)), internal_queue_older: range(232).map(n => queueTicket(100 + n, true)) },
    summary: { internal_queue_total: 242, internal_queue_active_total: 10, internal_queue_older_total: 232 },
    // the sessions OW saw declare a project in the last 14 days: 400, as on the real feed. A linked thread's sessions declare its own
    // client; listed threads 209 to 230 declare one of the feed's clients; listed threads 231 to 300 declare none
    threads: [
      { project_id: ACME, session_id: SELF_CLI, last_activity_at: ago(0.5) },
      ...[...range(230), ...range(170).map(n => n + 300)].map(n => ({ project_id: n <= 208 ? projectOf(n) : projectOf((n % CLIENTS) + 1), session_id: uid(0xf1, n), last_activity_at: ago(n % 48) })),
    ],
    projects: range(156).map(n => ({ project_id: n <= CLIENTS ? projectOf(n) : uid(0xb1, n), name: n <= CLIENTS ? projectName(n) : `${name(n)} — Owner ${n}` })),
    route_projects: range(312).map(n => ({ id: n <= CLIENTS ? projectOf(n) : uid(0xb1, n), name: `${name(n)} — Owner ${n} (project)`, client_name: `${name(n)} Holdings`, aliases: [`alias ${n}`, `other alias ${n}`, `third alias ${n}`] })),
    person_alerts: range(8).map(n => ({ id: uid(0x91, n), source: 'email', sender_name: `Person ${n}`, sender_email: `person${n}@example.com`, company: `Company ${n}`, subject: words(n, 50), received_at: ago(n), due_at: new Date(NOW + 20 * HOUR).toISOString(), mailboxes: ['support@example.com'], warnings: [], relationship_summary: words(n, 160), source_link: null, project_guess: null })),
    client_activity: range(CLIENTS).map(i => ({ project_id: projectOf(i), at: ago(i % 30) })),
    member_pins: MATES.map((m, k) => ({ member_email: m, reported_at: ago(0.2), items: range(6).map(n => ({ project_id: projectOf(((k * 6 + n) % CLIENTS) + 1), pinned: n % 2 === 0, kind: 'reply' })) })),
    pace: range(20).map(i => ({ project_id: projectOf(i), project_name: projectName(i), holder_email: MATES[i % MATES.length] ?? null, state: i % 4 ? 'on_track' : 'behind', need_per_day: 2, paid_per_day: 3, hours_logged_today: 1, hours_left: 20, hours_short: 0, date: '2026-10-30', date_kind: 'quote' })),
  } as Feed
}

/** The threads the app holds past its list: those older linked threads, found by id. */
const PAST_LIST = range(58).map(k => linkedSid(k + 150))

/** The app's threads besides this one (Acme's): the 300 it lists (100 pinned, 109 running with their bridge ticking), and the 58 past its list. */
export function bigThreads(): Thread[] {
  return [...range(LISTED), ...range(58).map(k => k + 550)].map(n =>
    thread(local(n), `🟡 ${n % 24}h left · ${name(n)} · reply ready`, n % 72, { pinned: n >= 2 && n <= 101, ...(n <= 109 ? { live: true, pid: 4000 + n } : {}) }),
  )
}

/** The skill map as OW answers it: 326 skills. */
const SKILLS = range(326).map(n => ({ skill_key: n === 1 ? 'acme-roofing-project' : `client-${String(n).padStart(4, '0')}-project`, project_id: n <= CLIENTS ? projectOf(n) : uid(0xb1, n), name: n === 1 ? 'Acme Roofing — Pat' : `${name(n)} — Owner ${n}`, kind: n === 2 ? 'internal_ops' : 'client' }))
const skillMap = () => ({ status: 200, body: { as_of: new Date(NOW).toISOString(), skills: SKILLS } })

/** OW's client-time answer for any projects asked. */
function timeProject(pid: string, n: number) {
  const people = [{ email: ME_FOUNDER, name: 'Owner', minutes: 60 + n }]
  const period = { client_minutes: 90 + n, by_source: { claude_code: 80, timer: 10, browser: 0, meeting: 0 }, thread_minutes: 120, parallel: 1.3, jarvis_minutes: 12, people, tasks: range(2).map(k => ({ task: words(n * 3 + k, 40), ticket_id: null, minutes: 20 + k, thread_count: 1, people: [ME_FOUNDER], last_activity_at: ago(k), active_now: k === 0 })) }
  return {
    project_id: pid, name: name(n), today: period, week: { ...period, client_minutes: 600 + n },
    threads: range(2).map(k => ({ session_id: k === 0 && pid === ACME ? SELF_CLI : uid(0xf1, n * 4 + k), title: words(k, 30), member_email: ME_FOUNDER, member_name: 'Owner', task: words(n, 40), ticket_id: null, minutes_today: 10 * k, last_activity_at: ago(k), active_now: k === 0 })),
    leverage: { ratio: 3.1, build_hours: 40, actual_hours: 12, window: 'last 20 business days', note: '' },
    lines: range(3).map(k => ({ line_key: `L-${hex(n * 4 + k, 8)}`, title: words(k, 40), line_type: 'deliverable', status: 'active', estimate_hours: 10, minutes: 30 * k })),
    proposals: [],
  }
}
const clientTime = (url: string) => {
  const ids = decodeURIComponent(/[?&]project_ids=([^&]*)/.exec(url)?.[1] ?? '').split(',').filter(Boolean)
  return { status: 200, body: { as_of: new Date(NOW).toISOString(), day: '2026-10-12', week_start: '2026-10-12', viewer: { email: ME_FOUNDER, can_see_leverage: true }, skipped: [], projects: ids.map((pid, n) => timeProject(pid, n + 1)) } }
}

/**
 * The store at the real one's shape (read off the founder's store on 2026-12-06, entry counts and value shapes only): every key
 * the bridge keeps, at its count of entries. What a sync writes from the feed (`mm.last` and the rest) is written by the first
 * sync, as on any computer.
 */
export function bigStore(): Record<string, unknown> {
  const t = (n: number) => NOW - (n % 600) * MIN
  return {
    // this thread is Acme's, as the bridge recorded it (the card's world)
    'mm.threads': { [SELF_CLI]: { app: SELF, at: NOW, since: NOW - HOUR }, ...map(1261, i => uid(0xf1, i), i => ({ app: local(i), at: t(i), since: t(i) - HOUR })) },
    'mm.links': { [ACME]: SELF, ...map(207, i => projectOf(i + 1), i => linkedSid(i + 1)) },
    'mm.current': { [SELF]: { pid: ACME, how: 'skill', at: NOW - MIN, task: 'Phase 1 nurture sequence', seen: NOW - MIN, act: NOW - MIN, chk: NOW - MIN, declared: [ACME] }, ...map(399, local, i => ({ pid: projectOf((i % 150) + 1), how: 'skill', at: t(i), task: words(i, 23), seen: t(i), act: t(i), chk: t(i), declared: [projectOf((i % 150) + 1)] })) },
    'mm.pins': map(100, i => local(i + 1), i => ({ projectId: projectOf(i + 1), client: name(i + 1).padEnd(14), byUs: true })),
    'mm.records': map(300, local, i => ({ m: t(i), cli: uid(0xf1, i) })),
    'mm.titles': map(299, local, i => `🟡 ${i % 24}h left · ${name(i)} · reply`.padEnd(41)),
    'mm.auto': Object.fromEntries(AUTO.map(k => [projectOf(k), { sid: linkedSid(k), miss: 0, made: t(k) }])),
    'mm.noted': map(293, local, i => `n${hex(i, 18)}`),
    'mm.ctx': map(65, local, i => ({ tokensUsed: 50_000 + i, contextWindow: 1_000_000, percentUsed: 5, at: t(i) })),
    'mm.cleared': map(174, local, t),
    'mm.claimedHere': map(7, i => projectOf(i + 1), i => ({ sid: local(i), at: t(i), newest: { mail: t(i), pkg: t(i), task: 0 } })),
    // the threads opened with a client's marker: older ones, past the app's list
    'mm.marked': map(300, i => local(i + 600), i => projectOf((i % 200) + 2)),
    'mm.markedAt': map(300, i => local(i + 600), t),
    'mm.sent': map(215, i => projectOf(i), i => ({ sid: local(i), sig: words(i, 409), at: t(i) })),
    'mm.seen': map(109, local, i => ({ tick: NOW - (i % 3) * 20_000, human: t(i) })),
    'mm.versions': map(109, local, i => ({ version: '0.7.117', at: t(i) })),
    'mm.firstSeen': map(30, i => projectOf(i), i => ({ sig: hex(i, 8), at: t(i), mail: t(i) })),
    'mm.rc': map(39, local, i => ({ at: t(i), title: words(i, 33), seen: t(i), act: '2026-10-12T14:00:00.000Z', by: words(i, 54) })),
    'mm.rcwait': map(14, local, i => ({ until: NOW + HOUR, activity: '2026-10-12T14:00:00.000Z', why: words(i, 64), title: words(i, 47) })),
    'mm.timeAsked': map(17, i => projectOf(i), t),
    'mm.time': map(40, i => projectOf(i), i => ({ at: t(i), asOf: new Date(t(i)).toISOString(), p: timeProject(projectOf(i), i) })),
    'mm.skills': { at: NOW - 10 * MIN, asOf: new Date(NOW - 10 * MIN).toISOString(), skills: SKILLS },
    'mm.activity': map(194, i => projectOf(i), t),
    'mm.profileLinks': map(4, i => `/home/someone/Library/Application Support/Claude/claude-code-sessions/acct-${i}/org-${i}`.padEnd(145, 'x'), k => map(65, i => uid(0xf1, k * 100 + i), i => local(i))),
    'mm.namedHere': map(194, local, i => ({ m: t(i), c: '' })),
    'mm.lookups': map(223, local, i => ({ at: t(i) })),
    'mm.told': map(200, local, i => uid(0xf1, i)),
    'mm.detachAsked': map(238, local, t),
    'mm.cardShown': map(143, i => uid(0xf1, i), i => ({ asked: { packageId: uid(0xc1, i), label: hex(i, 12), toolUseId: `toolu_${hex(i, 24)}`, at: t(i) }, told: [], line: words(i, 39) })),
    'mm.cost': map(300, i => uid(0xf1, i), i => ({ at: t(i), life: 'ok', tokens: 100_000 + i })),
    'mm.capExempt': map(79, i => words(i, 73), t),
    'mm.userPlaced': map(7, local, t),
    'mm.shared': map(8, local, t),
    'mm.scheduled': map(7, local, t),
    'mm.unpinned': map(2, local, i => ({ at: t(i), mail: t(i), pkg: 0, task: 0, seen: t(i) })),
    'mm.unlinked': map(3, local, t),
    'mm.panel': { needs: true, teamNow: false },
  }
}

/** The card's pickup read: the package's page and hash (the renderer draws the fixture's tree). */
const PICKUP = { markdown: SMS_PAGE, package_sha256: SMS_TREE.package_sha256 }

/** The world at the founder's size: this thread is Acme's, its card's package is waiting, and OW answers every read. */
export const bigWorld = (on: On) =>
  world(on, { feed: bigFeed(), threads: bigThreads(), unlisted: PAST_LIST, store: bigStore(), skillMap, clientTime, renderer: 'tree', pickup: PICKUP })

/** The store's size as the engine writes it to disk (indented two spaces, as the real file is). */
const storeBytes = (w: { stored: Record<string, unknown> }) => JSON.stringify(w.stored, null, 2).length
const threadCount = (w: { stored: Record<string, unknown> }) => Object.keys((w.stored['mm.threads'] ?? {}) as object).length

/** The session started, and its first tick made the first sync: the store then holds what any computer's does. */
async function started($: Engine, w: ReturnType<typeof world>) {
  await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
  await w.clock.advance(4_000)
}

/** The side pane, as the desktop app draws it. */
const mountPane = ($: Engine) => $.ui.mount({ plugin: 'mm-bridge', surface: 'desktop', component: 'Pane', requestId: 'mm-queue', props: PANE })
/** The row of one `mm card` call, as the desktop app draws it once the call has answered. */
const mountCardRow = ($: Engine, id: string, output: string) =>
  $.ui.mount({
    plugin: 'mm-bridge', surface: 'desktop', component: 'ToolUse', requestId: id,
    props: { tool_use_id: id, tool: 'mcp__mm-bridge__mm', input: { args: `card ${PKG}` }, isRunning: false, isErrored: false, isInterrupted: false, output } as never,
  })

const within = (m: Measured) => {
  expect(m.calls, `${m.name}: the bridge made no awaited call`).toBeGreaterThan(0)
  expect(Math.round(m.longest.ms), `${m.name}: longest stretch without yielding (${m.longest.from} -> ${m.longest.to}; reference ${Math.round(m.refMs)} ms)`).toBeLessThanOrEqual(Math.round(m.budgetMs))
}

describe('0.7.117: no entry point holds the hooks worker past the budget on a store as big as the founder\'s', () => {
  test('the store is the real one\'s size: about 1,260 threads on record, and 1.3 to 2 MB on disk', SLOW, async ($, on) => {
    const w = bigWorld(on)
    expect(threadCount(w)).toBe(1262)
    await started($, w)
    const bytes = storeBytes(w)
    ;(globalThis as unknown as { console?: { log: (s: string) => void } }).console?.log(`BUDGET store: ${bytes} bytes after the first sync, ${threadCount(w)} threads on record`)
    expect(bytes).toBeGreaterThan(1_300_000)
    expect(bytes).toBeLessThan(2_000_000)
  })

  test('tick: the session\'s start, the first tick (the first sync), a tick between syncs, and the tick that syncs again with every timer due', SLOW, async ($, on) => {
    const m = meter(on)
    const w = bigWorld(on)
    /** Simulated ms since the session started; `to` moves the clock on to a time, 30 s at most a step. */
    let at = 0
    const to = async (ms: number) => {
      while (at < ms) {
        const step = Math.min(30_000, ms - at)
        await w.clock.advance(step)
        at += step
      }
    }
    // measured and reported, not held to the budget: its first stretch is the test kit loading the bridge's module (about 200 ms at
    // rest, over 1 s under heavy load), which a session pays once, before the bridge runs anything
    await m.run('session.start', async () => {
      await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
      await to(3_000)
    })
    // the first tick, 4 s in
    within(await m.run('tick (first: takes the lease and syncs)', () => to(5_000)))
    await to(59_000)
    // the minute's tick and the You pass, 60 s in: the sync on record is a minute old, so no sync
    within(await m.run('tick (between syncs)', () => to(61_000)))
    await to(359_000)
    // 360 s in: the tick that syncs again (the last was 356 s ago), with the chips pass, the lease, the alerts and the You pass, all due at once
    within(await m.run('tick (syncs again, every timer due)', () => to(361_000)))
    expect(w.fetched.filter(u => u.includes('/closeout')).length).toBeGreaterThanOrEqual(2)
  })

  test('session.attach: a surface attaches, and the pane is drawn for this thread\'s client', SLOW, async ($, on) => {
    const m = meter(on)
    const w = bigWorld(on)
    await started($, w)
    await w.clock.advance(5_000)
    const opened = w.opened.length
    within(await m.run('session.attach', async () => {
      await $.session.attach({ surface: 'mobile', clientId: 'mobile:phone' })
      await w.clock.advance(100)
    }))
    expect(w.opened.length).toBe(opened + 1)
  })

  test('the pane\'s ui.render: the Needs-you list, this thread\'s client part and its card', SLOW, async ($, on) => {
    const m = meter(on)
    const w = bigWorld(on)
    await started($, w)
    await mm($, 'view')
    let ui: Awaited<ReturnType<typeof mountPane>> | undefined
    within(await m.run('ui.render Pane (first draw)', async () => {
      ui = await mountPane($)
    }))
    expect((await ui?.findAll({ type: 'Text' }))?.length ?? 0).toBeGreaterThan(10)
    await ui?.unmount()
    within(await m.run('ui.render Pane (drawn again)', async () => {
      ui = await mountPane($)
    }))
    await ui?.unmount()
    expect(w.renders.length).toBeGreaterThan(0)
  })

  test('the card\'s ui.render: the row of the thread\'s own `mm card` call draws the whole card', SLOW, async ($, on) => {
    const m = meter(on)
    let asked: { toolUseId: string } | undefined
    on('state.set', { plugin: 'mm-bridge' }, async (_$, e, next) => {
      if (e.key === 'cardAsked') asked = e.value as typeof asked
      return next(e)
    })
    const w = bigWorld(on)
    await started($, w)
    await mm($, '')
    const pane = await mountPane($)
    await mm($, 'view')
    const said = await tool($, `card ${PKG}`)
    expect(said).toContain('card ready:')
    const id = String(asked?.toolUseId)
    let row: Awaited<ReturnType<typeof mountCardRow>> | undefined
    within(await m.run('ui.render ToolUse (the card)', async () => {
      row = await mountCardRow($, id, said)
    }))
    expect((await row?.findAll({ type: 'Button' }))?.length ?? 0).toBeGreaterThan(0)
    await row?.unmount()
    await pane.unmount()
    expect(w.renders.length).toBeGreaterThan(0)
  })
})
