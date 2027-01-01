// ⛔ (0.7.177) A client whose thread runs on the person's own server (brief 2026-12-27). Rob, 2026-12-27: "the bridge should still
// be running and showing data properly in side panel no matter where work is running" and "the start missing threads should be
// accurate no matter if the client threads are open on my mac or the server, it needs to be based off the profile im in". The rule
// below is Claude's, from those words. Until 0.7.177 a server's thread only held back a START (devices.ts, 0.7.174): the count of
// missing threads, its button, `kickoffs`, the switch line and the pins all read this computer's own list, and called 12 clients
// missing whose threads were running.
//
// One function decides (`holdOf`), once a sync, and everything else reads the recommendation the sync stored. Where the server's
// thread cannot be vouched for (another Claude account, or no report for an hour) nothing is hidden: the client is shown and
// counted, with a word that says why. A person with no server has no `ServerHome` at all, and nothing changes for them.
// Kept apart from register.tsx, which is near the 1 MiB a module may be.

import type { PinDevice } from './devices'

/** What a server said about one client's thread, as its last pin report has it. A private thread says that it is there and (0.7.191) whether it is pinned, no more. */
export type ServerRow = { key?: string; account?: string; link?: string; pinned?: boolean; private?: true; off?: true; queued?: true }
/** The same, with the time of the report that said it. */
export type ServerThread = ServerRow & { seen: number }
/** The person's server threads by project id (lower case), and the profile they are signed in to here (`here.ts` `profileKeyOf`; '' = not known). */
/**
 * (0.7.195) `asked`: when their servers were last asked about with an answer, there only while the newest try had none. The reports are
 * then as old as that look, not as old as now.
 */
export type ServerHome = { key: string; threads: Record<string, ServerThread>; asked?: number }
/** `here`: it counts as this profile's thread. `other`: on another Claude account. `off`: there, turned off. `unchecked`: no report for an hour, up to a day. */
export type ServerHow = 'here' | 'other' | 'off' | 'unchecked'
/** What a recommendation and a row carry about it. */
export type ServerMark = { how: ServerHow; account?: string; link?: string; private?: true; queued?: true }

/** A server's job reports every half hour at the latest, so an hour of silence is a job that stopped (devices.ts COMPUTER_ON_MS). */
export const SERVER_SEEN_MS = 3_600_000
/** How long after the last report that showed it a thread is still worth a word. */
export const SERVER_KNOWN_MS = 24 * 3_600_000

const LINK = /^https:\/\/claude\.ai\/code\/session_[A-Za-z0-9]{8,64}$/
const KEY = /^[0-9a-f]{16}$/
const ACCOUNT = /^[A-Za-z0-9][A-Za-z0-9 ._-]{0,23}$/
const PID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/
const obj = (v: unknown): Record<string, unknown> | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null)

/** ⛔ The one form of link the pane opens for a server's thread; anything else is no link. */
export const serverLink = (v: unknown): string | undefined => (typeof v === 'string' && LINK.test(v) ? v : undefined)

const rowOf = (raw: Record<string, unknown>): ServerRow => {
  const link = serverLink(raw.link)
  const hidden = raw.private === true
  return {
    ...(typeof raw.profile_key === 'string' && KEY.test(raw.profile_key) ? { key: raw.profile_key } : {}),
    ...(typeof raw.account === 'string' && ACCOUNT.test(raw.account) ? { account: raw.account } : {}),
    ...(link && !hidden ? { link } : {}),
    ...(typeof raw.pinned === 'boolean' ? { pinned: raw.pinned } : {}),
    ...(hidden ? { private: true as const } : {}),
    ...(raw.off === true ? { off: true as const } : {}),
    // (0.7.182) the report's item says `kind: "queued"`; a stored row, `queued`
    ...((raw.kind === 'queued' || raw.queued === true) && raw.pinned !== true && !hidden ? { queued: true as const } : {}),
  }
}

/**
 * The threads one server's report shows, by project id: its `items` (each with its pin) and its `extra` (nothing due there). An
 * item that says `no_thread` is none. A client in both keeps its `items` row. Pure.
 */
export function serverRows(items: unknown, extra: unknown): Record<string, ServerRow> {
  const out: Record<string, ServerRow> = {}
  for (const raw of Array.isArray(items) ? items : []) {
    const it = obj(raw)
    const pid = typeof it?.project_id === 'string' ? it.project_id.toLowerCase() : ''
    if (it && PID.test(pid) && it.why_not !== 'no_thread') out[pid] = rowOf(it)
  }
  for (const raw of Array.isArray(extra) ? extra : []) {
    const it = obj(raw)
    const pid = typeof it?.project_id === 'string' ? it.project_id.toLowerCase() : ''
    // an `extra` row's `pinned` is no word about a pin for something due: it is left out, and a wait holds nothing off there
    if (it && PID.test(pid) && !out[pid]) {
      const { pinned, queued: _queued, ...row } = rowOf(it)
      // (0.7.191) a private row has no other place than here, so its pin is read here too
      out[pid] = row.private && pinned !== undefined ? { ...row, pinned } : row
    }
  }
  return out
}

/** Every thread the person's servers other than this device show, each with its report's time; of two servers the newer report. Pure. */
export function serverThreads(mine: readonly PinDevice[], myId: string): Record<string, ServerThread> {
  const out: Record<string, ServerThread> = {}
  for (const d of mine) {
    if (!d.server || d.id === myId || !Number.isFinite(d.reportedAt)) continue
    // a list kept by a version before 0.7.177 has the ids alone
    const rows: Record<string, ServerRow> = d.there ?? Object.fromEntries(d.threads.map(pid => [pid, {}]))
    for (const [pid, row] of Object.entries(rows)) {
      const had = out[pid]
      // of two servers' threads the running one is the client's, then the one reported last
      if (!had || (had.off === row.off ? had.seen < d.reportedAt : Boolean(had.off))) out[pid] = { ...row, seen: d.reportedAt }
    }
  }
  return out
}

/** A stored `ServerHome`, read back as data: a value of any other shape is left out, and nothing at all is undefined. Pure. */
export function readHome(v: unknown): ServerHome | undefined {
  const o = obj(v)
  const list = obj(o?.threads)
  if (!o || !list) return undefined
  const threads: Record<string, ServerThread> = {}
  for (const [pid, raw] of Object.entries(list)) {
    const t = obj(raw)
    if (!t || !PID.test(pid) || typeof t.seen !== 'number' || !Number.isFinite(t.seen)) continue
    threads[pid] = { ...rowOf({ ...t, profile_key: t.key }), seen: t.seen }
  }
  const asked = typeof o.asked === 'number' && Number.isFinite(o.asked) ? { asked: o.asked } : {}
  return Object.keys(threads).length ? { key: typeof o.key === 'string' && KEY.test(o.key) ? o.key : '', threads, ...asked } : undefined
}

/**
 * ⛔ THE rule. Whether a server of theirs holds this client's thread for the profile they are signed in to here, or what to say about
 * one that is there and does not count:
 * - `here`: reported less than an hour ago, on this same profile (or the report names no profile: one from an older job). The client
 *   has its thread. It is never missing and never started again.
 * - `other`: reported less than an hour ago on another Claude account, or on a named one while this computer's own cannot be read.
 *   The person may not see it here, so it counts as missing, never hidden, and whatever offers a start names the account.
 * - `off`: reported less than an hour ago as turned off, on whichever account (Rob, 2026-12-27: "Bridge probably needs to check all
 *   server too"). Nobody works in it, so the client counts as missing, and whatever offers a start says to turn that one on instead.
 * - `unchecked`: the last report that showed it is an hour to a day old. It counts as missing and says the server could not be checked.
 * Null: no server of theirs showed one in the last day.
 *
 * ⛔ (0.7.195) A look that got no answer says nothing of the server: until one does, for a day at most, what it said at the last look that
 * worked stands (`asked`). On 2026-12-31 at 06:01 a Mac woke for ten seconds with its lid shut, could not reach OW for this, took the
 * silence for the server's, and pinned the old copies of threads that ran there. An answered look that shows a silent server is as before. Pure.
 */
export function holdOf(home: ServerHome | null | undefined, projectId: string, now: number): ServerMark | null {
  const t = home?.threads[projectId.toLowerCase()]
  if (!home || !t) return null
  if (Math.abs(now - t.seen) >= SERVER_KNOWN_MS) return null
  const age = Math.abs((home.asked !== undefined && home.asked <= now ? home.asked : now) - t.seen)
  const how: ServerHow = age >= SERVER_SEEN_MS ? 'unchecked' : t.off ? 'off' : t.key && home.key !== t.key ? 'other' : 'here'
  return { how, ...(t.account ? { account: t.account } : {}), ...(t.link ? { link: t.link } : {}), ...(t.private ? { private: true as const } : {}), ...(t.queued && how === 'here' ? { queued: true as const } : {}) }
}

/** Whether the client's thread is the server's, for this profile: the one condition under which nothing is done about it here. Pure. */
export const heldThere = (home: ServerHome | null | undefined, projectId: string, now: number): boolean => holdOf(home, projectId, now)?.how === 'here'

/**
 * ⛔ (0.7.197) How long after the person last wrote in a thread here it is the one they work in, though a server holds that client too. Rob,
 * 2026-12-30: "we just only need one of each pinned at any given time". The server starts a client's thread while their computer sleeps; back at
 * the computer they go on in the thread they had. That one is then pinned and named as any other, and the server takes its own pin off
 * (`pinSide` in the server's server-owner.mjs). Nothing else changes: no update goes into it and none is started. The four hours are Claude's.
 */
export const IN_USE_MS = 4 * 3_600_000
/** Whether they wrote in it that lately. Pure. */
export const inUseHere = (wroteAt: unknown, now: number): boolean => typeof wroteAt === 'number' && now >= wroteAt && now - wroteAt < IN_USE_MS

/**
 * ⛔ (0.7.182, Rob 2026-12-27: "yeah when a send is scheduled its supposed to unpin") Whether that thread waits only on runs already armed,
 * by a report of the last hour: until the server's job ends the wait, its client does not need the person. It is on no list of who does,
 * pinned or not, and in no count, alert or report of this computer's; and it still has its thread. Pure.
 */
export const queuedThere = (home: ServerHome | null | undefined, projectId: string, now: number): boolean => holdOf(home, projectId, now)?.queued === true
/** What the pane's Coming up line says of one, in the sync record's `held` beside the waits of this computer's own threads. */
export const QUEUED_THERE = 'queued on your server'
/** That record with the server's word as it is now: what it said before is dropped, and each one queued there is put on. Undefined for none. Pure. */
export function heldWith(held: Readonly<Record<string, string>> | undefined, pids: readonly string[], home: ServerHome | null | undefined, now: number): Record<string, string> | undefined {
  const own = Object.entries(held ?? {}).filter(([, words]) => words !== QUEUED_THERE)
  const all = [...own, ...pids.filter(pid => queuedThere(home, pid, now)).map(pid => [pid, QUEUED_THERE] as const)]
  return all.length ? Object.fromEntries(all) : undefined
}

/** A stored mark, read back as data. Pure. */
export function readMark(v: unknown): ServerMark | undefined {
  const o = obj(v)
  if (!o || (o.how !== 'here' && o.how !== 'other' && o.how !== 'off' && o.how !== 'unchecked')) return undefined
  const { account, link, private: hidden, queued } = rowOf(o)
  return { how: o.how, ...(account ? { account } : {}), ...(link ? { link } : {}), ...(hidden ? { private: true as const } : {}), ...(queued && o.how === 'here' ? { queued: true as const } : {}) }
}

// ---------------------------------------------------------------- the words

/** `the goso Claude account`; a teammate's own sign-in on their server has no name worth saying (`own`), and neither has none. */
const accountWords = (m: ServerMark): string => (m.account && m.account !== 'own' ? `the ${m.account} Claude account` : 'another Claude account')

/** A `here` client's whole reason: what its row says instead of a time of update. */
export const ON_SERVER = 'on your server'

/** The few words a row carries about it. */
export const markWords = (m: ServerMark): string =>
  m.how === 'here'
    ? m.queued
      ? `${ON_SERVER}, queued`
      : ON_SERVER
    : m.how === 'other'
      ? `also on your server, under ${accountWords(m)}`
      : m.how === 'off'
        ? 'turned off on your server'
        : "couldn't check your server"

/** The whole sentence a card, a kickoff's prompt and an answer carry about it, naming the client. */
export const markLine = (m: ServerMark, client: string): string =>
  m.how === 'here'
    ? `The thread for ${client} is on your server.`
    : m.how === 'other'
      ? `${client} also has a thread on your server, under ${accountWords(m)}. Read it before you start a second one.`
      : m.how === 'off'
        ? `The thread for ${client} is on your server, turned off. Turn it back on there instead of starting a second one.`
        : `I couldn't check your server. ${client} had a thread there at the last look, so look there before you start a second one.`
