// (0.7.181) The person's own computer calls out a client that needs them and is pinned nowhere.
//
// Rob, 2026-12-27: "maybe we can make their pinned remote control thread on their local machine get their attention when something is not
// pinned since it has the side panel." The rule below is Claude's, from those words. A pin is how a client that needs the person is
// found, and since their threads may run on a server the pin may be missing where this computer cannot put it: no thread was ever
// started, the server's thread is off, or its job has not pinned it. The side panel draws on this computer alone, so this is where it is said:
//
//   which      the clients the pin rule says need the person now (`needsYouSet`, the sync's own marks `rowPins`), pinned neither here nor on
//              their server. ⛔ Never one of Massmarket's own or the founder's private projects, nor a private thread there: those pins
//              are the person's. ⛔ Never one the person unpinned here: that was their choice, not a miss.
//   when       after NOT_PINNED_MS in a row: the server pins every 10 minutes and starts a missing thread every 5.
//   what       a section at the top of the side panel; one notification with the bridge's sound, once a client an episode; and the
//              person's own Remote Control thread here (HUB_LEAD) says how many in its name and is pinned.
//
// ⛔ What could not be read is said, never drawn as nothing. ⛔ Nothing here sends anything to anybody, starts a thread or unpins one.

import type { EngineInterface } from 'claude-code'
import type { MmNotPinned, MmNotPinnedRow } from '../types'
import { ALERTS_DUE, ALERTS_SWITCH, alertsOn, cutAlert } from './alerts'
import type { AlertDue } from './alerts'
import { DEVICES_KEY } from './devices'
import { leadDueOf } from './queue'
import type { QueueItem } from './queue'
import { mayAlert, notifyOnce, patchStore, playArrival, satelliteHere } from './register-engine'
import type { Last } from './register-pure'
import { SYNC_MS } from './register-pure'
import { deliverAlerts } from './register-state'
import { SERVER_KNOWN_MS, SERVER_SEEN_MS, holdOf, markWords } from './server-home'
import type { ServerHome } from './server-home'
import type { AppThread, Recommendation, RowPin } from './threads'
import { localClock } from './track'
import { needsYouSet } from './you'

/** How long a client must have been unpinned, pass after pass, before anything is said. */
export const NOT_PINNED_MS = 20 * 60_000
/** Passes further apart than this are not in a row (a computer that slept): the wait starts again. */
export const NOT_PINNED_GAP_MS = 3 * SYNC_MS
/** The store's key: since when each client has been unpinned, and what was said. (`mm.unpinned` is another thing: the person's own unpins.) */
export const NOT_PINNED_KEY = 'mm.notPinned'
/** The section's heading. */
export const NOT_PINNED_HEADING = 'Needs you, not pinned'

// ---------------------------------------------------------------- which clients

/** What one pass knows of them. `skip`: a project whose pins are the person's own. `pinnedHere`: the client's thread on this computer is pinned. */
export type NotPinnedAsk = {
  items: readonly QueueItem[]
  rowPins: Readonly<Record<string, RowPin>>
  recs: Readonly<Record<string, Recommendation>>
  home: ServerHome | undefined
  skip: (projectId: string) => boolean
  pinnedHere: (projectId: string) => boolean
  now: number
}

/** Why it is pinned nowhere, in a few plain words; '' when it is nobody's miss. */
function whyOf(o: NotPinnedAsk, pid: string, pin: RowPin): string {
  const there = holdOf(o.home, pid, o.now)
  if (there?.private || pin.why === 'server_private' || pin.why === 'person_unpinned') return ''
  if (there?.how === 'here') return pin.why === 'server_unknown' ? "on your server, which hasn't said it is pinned" : 'on your server, not pinned there'
  if (there) return there.how === 'off' ? 'its thread on your server is turned off' : there.how === 'other' ? markWords(there).replace(/^also /, '') : "couldn't check its thread on your server"
  if (pin.why === 'no_thread') return o.recs[pid]?.away === true ? 'its thread is in another Claude profile' : o.home ? 'no thread here or on your server' : 'no thread yet'
  if (pin.why === 'unseen') return "its thread here can't be seen"
  return pin.why === 'refused' ? 'the app refused the pin' : 'its thread here is not pinned'
}

/** The clients that need the person now and are pinned nowhere, most urgent first. Pure. */
export function notPinnedNow(o: NotPinnedAsk): MmNotPinnedRow[] {
  const needs = needsYouSet(o.items, o.rowPins, o.now)
  return o.items
    .filter(it => needs.has(it.projectId) && it.internal !== true && !o.skip(it.projectId) && !o.pinnedHere(it.projectId))
    .map(it => ({ it, pin: o.rowPins[it.projectId] }))
    .filter((x): x is { it: QueueItem; pin: RowPin } => x.pin !== undefined && x.pin.pinned !== true)
    .sort((a, b) => leadDueOf(a.it, o.now) - leadDueOf(b.it, o.now) || 0)
    .map(({ it, pin }) => ({ projectId: it.projectId, client: it.client, why: whyOf(o, it.projectId, pin) }))
    .filter(r => r.why !== '')
}

// ---------------------------------------------------------------- since when

/** `since`: the first pass of the run that found it unpinned. `told`: its notification went, or was held by `/mm alerts off`. */
export type NotPinnedSeen = { since: number; told?: true }
/** `hub`: the Remote Control thread whose name carries the count, and whether it was pinned for this run already. */
export type NotPinnedKept = { at: number; clients: Record<string, NotPinnedSeen>; hub?: { sid: string; held?: true } }

const obj = (v: unknown): Record<string, unknown> | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null)

/** The record as stored, each part checked again. */
export function notPinnedKept(raw: unknown): NotPinnedKept {
  const o = obj(raw)
  const clients: Record<string, NotPinnedSeen> = {}
  for (const [pid, c] of Object.entries(obj(o?.clients) ?? {})) {
    const since = obj(c)?.since
    if (typeof since === 'number' && Number.isFinite(since)) clients[pid] = { since, ...(obj(c)?.told === true ? { told: true as const } : {}) }
  }
  const hub = obj(o?.hub)
  return {
    at: typeof o?.at === 'number' && Number.isFinite(o.at) ? o.at : 0,
    clients,
    ...(typeof hub?.sid === 'string' && hub.sid ? { hub: { sid: hub.sid, ...(hub.held === true ? { held: true as const } : {}) } } : {}),
  }
}

/**
 * One pass over the record: who has been unpinned long enough to say (`shown`), who of them the last pass did not say yet (`joined`), and
 * whose notification goes now (`tell`, `mayTell`). A client no longer unpinned is off the record, so its next time is a new run. Pure.
 */
export function notPinnedStep(was: NotPinnedKept, rows: readonly MmNotPinnedRow[], now: number, mayTell: boolean): { next: NotPinnedKept; shown: MmNotPinnedRow[]; joined: MmNotPinnedRow[]; tell: MmNotPinnedRow[] } {
  const gap = now - was.at
  const inARow = gap >= 0 && gap <= NOT_PINNED_GAP_MS
  const clients: Record<string, NotPinnedSeen> = {}
  const shown: MmNotPinnedRow[] = []
  const joined: MmNotPinnedRow[] = []
  const tell: MmNotPinnedRow[] = []
  for (const row of rows) {
    const had = was.clients[row.projectId]
    const c: NotPinnedSeen = had && had.since <= now && (inARow || had.told) ? { ...had } : { since: now }
    clients[row.projectId] = c
    if (now - c.since < NOT_PINNED_MS) continue
    shown.push(row)
    if (!had || was.at - had.since < NOT_PINNED_MS) joined.push(row)
    if (c.told || !mayTell) continue
    c.told = true
    tell.push(row)
  }
  return { next: { at: now, clients, ...(was.hub ? { hub: was.hub } : {}) }, shown, joined, tell }
}

// ---------------------------------------------------------------- the words

/** The one notification for the clients a pass says for the first time. */
export function notPinnedAlert(rows: readonly MmNotPinnedRow[]): string {
  const [first] = rows
  if (!first) return ''
  if (rows.length === 1) return cutAlert(`${first.client} needs you and is not pinned: ${first.why}.`)
  const names = rows.slice(0, 3).map(r => r.client).join(', ')
  return cutAlert(`${rows.length} clients need you and are not pinned: ${names}${rows.length > 3 ? ` and ${rows.length - 3} more` : ''}.`)
}

/** What the section says when the list, or the server's report, could not be read. */
export const listUnread = (at: number): string => `Not checked since ${localClock(at)}: Onboarding Wizard couldn't be read.`
export const serverUnread = (at: number): string => `Not checked on your server since ${localClock(at)}: its report couldn't be read.`

/** The person's own thread for Remote Control on this computer, by how its name starts. */
export const HUB_LEAD = 'Remote Control:'
const COUNT = /(?: · \d+ not pinned)+$/u
/** Its name with how many are not pinned, once, or as the person has it when there are none. Whatever else the name says is theirs. */
export function hubName(title: string, n: number): string {
  const own = title.replace(COUNT, '')
  return n > 0 ? `${own} · ${n} not pinned` : own
}
/** ⛔ Exactly one open thread of that name, or none: with two, neither is touched. */
export function hubOf(threads: Iterable<AppThread>): AppThread | undefined {
  const found = [...threads].filter(t => t.isArchived !== true && typeof t.title === 'string' && t.title.startsWith(HUB_LEAD))
  return found.length === 1 ? found[0] : undefined
}

// ---------------------------------------------------------------- the pass

/** What a pass found, for the sync record (`Last.notPinned`), and what is left to do once it is drawn. */
export type NotPinnedFound = { said: { rows: MmNotPinnedRow[]; server?: number }; joined: boolean; tell: MmNotPinnedRow[] }

/** Since when what a server of theirs says is not known: its last report is an hour old, or OW could not be asked. Undefined: read, or no server. */
async function serverUnreadAt($: EngineInterface, home: ServerHome | undefined, now: number): Promise<number | undefined> {
  const seen = Object.values(home?.threads ?? {}).map(t => t.seen).filter(at => now - at < SERVER_KNOWN_MS)
  if (!seen.length) return undefined
  const oldest = Math.min(...seen)
  if (now - oldest >= SERVER_SEEN_MS) return oldest
  return obj(await $.store.get(DEVICES_KEY))?.mine === null ? Math.max(...seen) : undefined
}

/** Run by a whole pass of the app on the person's own computer, before its record is stored. A person with everything pinned: two reads. */
export async function notPinnedPass($: EngineInterface, o: NotPinnedAsk): Promise<NotPinnedFound> {
  const rows = notPinnedNow(o)
  const server = await serverUnreadAt($, o.home, o.now)
  const mayTell = rows.length > 0 && (await mayAlert($))
  let step: ReturnType<typeof notPinnedStep> | undefined
  await patchStore<Record<string, unknown>>($, NOT_PINNED_KEY, {}, fresh => {
    const was = notPinnedKept(fresh)
    step = notPinnedStep(was, rows, o.now, mayTell)
    if (!rows.length && !Object.keys(was.clients).length) return false
    for (const k of Object.keys(fresh)) delete fresh[k]
    Object.assign(fresh, step.next)
  })
  return { said: { rows: step?.shown ?? [], ...(server !== undefined ? { server } : {}) }, joined: Boolean(step?.joined.length), tell: step?.tell ?? [] }
}

/**
 * Once the pass is stored and drawn: the Remote Control thread's name and pin, then the one notification. It is handed to that thread
 * (alerts.ts `ALERTS_DUE`), so a press on it opens the side panel's own thread; with no such thread, the one that synced raises it.
 * ⛔ That thread is never unpinned here, and one the person unpinned is pinned again only when another client joins.
 */
export async function notPinnedAfter($: EngineInterface, found: NotPinnedFound, o: {
  threads: readonly AppThread[]
  rename: (sid: string, title: string) => Promise<boolean>
  pin: (sid: string) => Promise<boolean>
  /** This pass plays its sound already. */
  sounded: boolean
  now: number
}): Promise<void> {
  const n = found.said.rows.length
  const hub = hubOf(o.threads)
  const was = notPinnedKept(await $.store.get(NOT_PINNED_KEY)).hub
  const named = async (t: AppThread, count: number): Promise<void> => {
    const want = hubName(t.title ?? '', count)
    if (want !== t.title && (await o.rename(t.sessionId, want))) t.title = want
  }
  // the thread that carried the count and is no longer the one (renamed by the person, or a second one of the name): our words come off it
  const old = was && was.sid !== hub?.sessionId ? o.threads.find(t => t.sessionId === was.sid && t.isArchived !== true) : undefined
  if (old) await named(old, 0)
  let held = n > 0 && was?.sid === hub?.sessionId && was?.held === true
  if (hub) {
    await named(hub, n)
    if (n > 0 && hub.pinned === true) held = true
    else if (n > 0 && (!held || found.joined)) {
      held = await o.pin(hub.sessionId)
      if (held) hub.pinned = true
    }
  }
  const next = hub && n > 0 ? { sid: hub.sessionId, ...(held ? { held: true as const } : {}) } : undefined
  if (JSON.stringify(next) !== JSON.stringify(was)) {
    await patchStore<Record<string, unknown>>($, NOT_PINNED_KEY, {}, fresh => {
      if (next) fresh.hub = next
      else delete fresh.hub
    })
  }
  if (!found.tell.length || !alertsOn(await $.store.get(ALERTS_SWITCH))) return
  const text = notPinnedAlert(found.tell)
  let handed = false
  if (hub) {
    await patchStore<Record<string, AlertDue>>($, ALERTS_DUE, {}, fresh => {
      // (one of that thread's own that still waits is not written over)
      if (fresh[hub.sessionId]) return false
      fresh[hub.sessionId] = { text, key: 'notpinned', at: o.now }
      handed = true
    })
  }
  if (handed) await deliverAlerts($)
  else await notifyOnce($, text, 'notpinned')
  if (!o.sounded) playArrival($)
}

// ---------------------------------------------------------------- the side panel

type Said = Partial<Pick<Last, 'at' | 'error' | 'notPinned'>>
/** The section as a thread's pane draws it from the sync on record: its rows, and one line for what could not be read. Null: nothing to draw. */
export function notPinnedSection(last: Said | null | undefined): MmNotPinned | null {
  const said = obj(last?.notPinned)
  const rows = (Array.isArray(said?.rows) ? said.rows : []).filter((r): r is MmNotPinnedRow => {
    const o = obj(r)
    return typeof o?.projectId === 'string' && typeof o.client === 'string' && typeof o.why === 'string'
  })
  const note = [
    last?.error && typeof last.at === 'number' && Number.isFinite(last.at) ? listUnread(last.at) : '',
    typeof said?.server === 'number' && Number.isFinite(said.server) ? serverUnread(said.server) : '',
  ].filter(Boolean).join(' ')
  return rows.length || note ? { rows, ...(note ? { note } : {}) } : null
}

/** This thread's copy of it, written only when it changed. ⛔ None on a server, nor while the bridge is paused: nothing is checked there. */
export async function drawNotPinned($: EngineInterface, last: Said | null): Promise<void> {
  try {
    const found = notPinnedSection(last)
    const next = (found && !(await satelliteHere($)) && !(await $.store.get('mm.paused')) ? found : null) ?? { rows: [] }
    const { value: was } = await $.state.get({ plugin: 'mm-bridge', key: 'notPinned' })
    if (JSON.stringify(was ?? { rows: [] }) === JSON.stringify(next)) return
    await $.state.set({ plugin: 'mm-bridge', key: 'notPinned' }, next)
  } catch {
    // the next tick draws it
  }
}
