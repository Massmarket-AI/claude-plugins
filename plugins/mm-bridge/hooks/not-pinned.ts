// (0.7.181) The person's own computer calls out a client that needs them and is pinned nowhere.
//
// Rob, 2026-12-27: "maybe we can make their pinned remote control thread on their local machine get their attention when something is not
// pinned since it has the side panel." The rule below is Claude's, from those words. A pin is how a client that needs the person is
// found, and since their threads may run on a server the pin may be missing where this computer cannot put it: no thread was ever
// started, the server's thread is off, or its job has not pinned it. The side panel draws on this computer alone, so this is where it is said:
//
//   which      the clients the pin rule says need the person now (`needsYouSet`, the sync's own marks `rowPins`), pinned neither here nor on
//              their server. ⛔ Never one of Massmarket's own: those pins are the person's. (0.7.191, Rob 2026-12-30: "If they need
//              me, they should always be pinned, even if they're private.") Private projects and private threads there are called out like
//              any other. ⛔ Never one the person unpinned here: that was their choice, not a miss.
//   when       after NOT_PINNED_MS in a row: the server pins every 10 minutes and starts a missing thread every 5.
//   what       a section at the top of the side panel; one notification with the bridge's sound, once a client an episode; and the
//              person's own Remote Control thread here (hub-name.ts) says how many in its name and is pinned.
//
// ⛔ What could not be read is said, never drawn as nothing. ⛔ Nothing here sends anything to anybody, starts a thread or unpins one.

import type { EngineInterface } from 'claude-code'
import type { MmNotPinned, MmNotPinnedRow } from '../types'
import { ALERTS_DUE, ALERTS_SWITCH, alertsOn, cutAlert, dueKey } from './alerts'
import type { AlertDue } from './alerts'
import { DEVICES_KEY } from './devices'
import { HUB_NAME_MS, hubName, hubOf } from './hub-name'
import type { HubSays } from './hub-name'
import { leadDueOf, pinsFor } from './queue'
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

/** What one pass knows of them. `skip`: one of Massmarket's own projects, whose pins are the person's. `pinnedHere`: the client's thread on this computer is pinned. */
export type NotPinnedAsk = {
  items: readonly QueueItem[]
  rowPins: Readonly<Record<string, RowPin>>
  recs: Readonly<Record<string, Recommendation>>
  home: ServerHome | undefined
  skip: (projectId: string) => boolean
  pinnedHere: (projectId: string) => boolean
  /** (0.7.187) Whose thread waits only on a run already armed, here or on their server, in the words of its name (`Last.held`). */
  held?: Readonly<Record<string, string>>
  now: number
}
/** And of the pass: the sync record before it (null: none ever, so no record of ours either), and whether the person's Remote Control thread is here. */
export type NotPinnedPass = NotPinnedAsk & { before: Pick<Last, 'notPinned'> | null; hub: boolean }

/** Why it is pinned nowhere, in a few plain words; '' when it is nobody's miss. */
function whyOf(o: NotPinnedAsk, pid: string, pin: RowPin): string {
  if (pin === LOST) return LEFT_OFF
  const there = holdOf(o.home, pid, o.now)
  if (pin.why === 'server_private' || pin.why === 'person_unpinned') return ''
  if (there?.how === 'here') return pin.why === 'server_unknown' ? "on your server, which hasn't said it is pinned" : 'on your server, not pinned there'
  if (there) return there.how === 'off' ? 'its thread on your server is turned off' : there.how === 'other' ? markWords(there).replace(/^also /, '') : "couldn't check its thread on your server"
  if (pin.why === 'no_thread') return o.recs[pid]?.away === true ? 'its thread is in another Claude profile' : o.home ? 'no thread here or on your server' : 'no thread yet'
  if (pin.why === 'unseen') return "its thread here can't be seen"
  return pin.why === 'refused' ? 'the app refused the pin' : 'its thread here is not pinned'
}

/** (0.7.187) `why` of a client the pin rule pins (`pinsFor`) that the pin list has no row for and no wait holds off. */
export const LEFT_OFF = 'left off the pin list, no reason on record'
const LOST: RowPin = { pinned: false, why: 'left_off' }
const clientRow = (o: NotPinnedAsk, it: QueueItem): boolean => it.internal !== true && !o.skip(it.projectId) && !o.pinnedHere(it.projectId)

/**
 * The clients that need the person now and are pinned nowhere, most urgent first. ⛔ (0.7.187) Also one the pin rule pins that the pin
 * list left out for no reason on record: before, a client dropped there was on no list at all. Pure.
 */
export function notPinnedNow(o: NotPinnedAsk): MmNotPinnedRow[] {
  const needs = needsYouSet(o.items, o.rowPins, o.now)
  return o.items
    .filter(it => clientRow(o, it) && (needs.has(it.projectId) || (pinsFor(it, o.now) && !o.held?.[it.projectId])))
    .map(it => ({ it, pin: o.rowPins[it.projectId] ?? LOST }))
    .filter(x => x.pin.pinned !== true)
    .sort((a, b) => leadDueOf(a.it, o.now) - leadDueOf(b.it, o.now) || 0)
    .map(({ it, pin }) => ({ projectId: it.projectId, client: it.client, why: whyOf(o, it.projectId, pin) }))
    .filter(r => r.why !== '')
}

/** The bridge's own words for a wait (`runWaitSuffix`), one line, cut, with their clock's colon kept (as `comingUpText`). */
const heldWords = (v: unknown): string => (typeof v === 'string' ? [...v.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim()].slice(0, 60).join('') : '')

/**
 * ⛔ (0.7.187) The clients with something due that are pinned nowhere on purpose, each with the reason: the person unpinned it, or its
 * thread waits only on a run already armed. No alert and no count, `mm status` alone: their pin stays off as before. ⛔ Never a
 * project of Massmarket's own. Pure.
 */
export function notPinnedLeft(o: NotPinnedAsk): MmNotPinnedRow[] {
  return o.items.filter(it => clientRow(o, it)).flatMap(it => {
    const pin = o.rowPins[it.projectId]
    const why = pin ? (pin.why === 'person_unpinned' && pin.pinned !== true ? 'you unpinned it' : '') : pinsFor(it, o.now) ? heldWords(o.held?.[it.projectId]) : ''
    return why ? [{ projectId: it.projectId, client: it.client, why }] : []
  })
}

// ---------------------------------------------------------------- since when

/** `since`: the first pass of the run that found it unpinned. `told`: its notification went, or was held by `/mm alerts off`. */
export type NotPinnedSeen = { since: number; told?: true }
/** `hub`: the Remote Control thread whose name carries the state, whether it was pinned for this run already, and when it was named. */
export type NotPinnedKept = { at: number; clients: Record<string, NotPinnedSeen>; hub?: { sid: string; held?: true; at?: number } }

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
    ...(typeof hub?.sid === 'string' && hub.sid ? { hub: { sid: hub.sid, ...(hub.held === true ? { held: true as const } : {}), ...(typeof hub.at === 'number' ? { at: hub.at } : {}) } } : {}),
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

// ---------------------------------------------------------------- the pass

/** What a pass found, for the sync record (`Last.notPinned`), and what is left to do once it is drawn. */
export type NotPinnedFound = { said: NonNullable<Last['notPinned']>; joined: boolean; tell: MmNotPinnedRow[]; hub?: NotPinnedKept['hub'] }

/** Since when what a server of theirs says is not known: its last report is an hour old, or OW could not be asked. Undefined: read, or no server. */
async function serverUnreadAt($: EngineInterface, home: ServerHome | undefined, now: number): Promise<number | undefined> {
  const seen = Object.values(home?.threads ?? {}).map(t => t.seen).filter(at => now - at < SERVER_KNOWN_MS)
  if (!seen.length) return undefined
  const oldest = Math.min(...seen)
  if (now - oldest >= SERVER_SEEN_MS) return oldest
  return obj(await $.store.get(DEVICES_KEY))?.mine === null ? Math.max(...seen) : undefined
}

/** Run by a whole pass of the app on the person's own computer, before its record is stored. A person with everything pinned: two reads. */
export async function notPinnedPass($: EngineInterface, o: NotPinnedPass): Promise<NotPinnedFound> {
  const rows = notPinnedNow(o)
  const server = await serverUnreadAt($, o.home, o.now)
  const mayTell = rows.length > 0 && (await mayAlert($))
  let step: ReturnType<typeof notPinnedStep> | undefined
  const left = notPinnedLeft(o)
  const said = (shown: MmNotPinnedRow[], more: boolean): NotPinnedFound['said'] => {
    // (0.7.187) found, and not long enough ago for the section: `mm status` says it, never "none"
    const soon = rows.filter(r => !shown.some(s => s.projectId === r.projectId))
    return { rows: shown, ...(soon.length ? { soon } : {}), ...(left.length ? { left } : {}), ...(server !== undefined ? { server } : {}), ...(more ? { kept: true as const } : {}) }
  }
  // (an idle thread's store reads are kept few, store-traffic.test.ts: with nothing unpinned, none while the last pass left no record)
  if (!rows.length) {
    const none = !o.before || (o.before.notPinned !== undefined && !o.before.notPinned.kept)
    const kept = notPinnedKept(none ? null : await $.store.get(NOT_PINNED_KEY))
    if (!Object.keys(kept.clients).length) return { said: said([], o.hub || kept.hub !== undefined), joined: false, tell: [], hub: kept.hub }
  }
  await patchStore<Record<string, unknown>>($, NOT_PINNED_KEY, {}, fresh => {
    const was = notPinnedKept(fresh)
    step = notPinnedStep(was, rows, o.now, mayTell)
    for (const k of Object.keys(fresh)) delete fresh[k]
    Object.assign(fresh, step.next)
  })
  return { said: said(step?.shown ?? [], true), joined: Boolean(step?.joined.length), tell: step?.tell ?? [], hub: step?.next.hub }
}

/**
 * Once the pass is stored and drawn: the Remote Control thread's name and pin, then the one notification. It is handed to that thread
 * (alerts.ts `ALERTS_DUE`), so a press on it opens the side panel's own thread; with no such thread, the one that synced raises it.
 * ⛔ That thread is never unpinned here, and one the person unpinned is pinned again only when another client joins.
 */
export async function notPinnedAfter($: EngineInterface, found: NotPinnedFound, o: {
  threads: readonly AppThread[]
  /** What the name says beside how many are pinned nowhere: a person with a server alone (register.tsx). */
  says: Omit<HubSays, 'loose'>
  rename: (sid: string, title: string) => Promise<boolean>
  pin: (sid: string) => Promise<boolean>
  /** This pass plays its sound already. */
  sounded: boolean
  now: number
}): Promise<void> {
  const n = found.said.rows.length
  const hub = hubOf(o.threads)
  const was = found.hub
  let at = was?.sid === hub?.sessionId ? was?.at : undefined
  const named = async (t: AppThread, says: HubSays): Promise<void> => {
    const want = hubName(t.title ?? '', says)
    if (want === t.title || !(await o.rename(t.sessionId, want))) return
    t.title = want
    at = o.now
  }
  // the thread that carried the count and is no longer the one (renamed by the person, or a second one of the name): our words come off it
  const old = was && was.sid !== hub?.sessionId ? o.threads.find(t => t.sessionId === was.sid && t.isArchived !== true) : undefined
  if (old) await named(old, { loose: 0 })
  let held = n > 0 && was?.sid === hub?.sessionId && was?.held === true
  if (hub) {
    // (a sync the person asked for right after another: the next one names it)
    if (!(at !== undefined && o.now >= at && o.now - at < HUB_NAME_MS)) await named(hub, { ...o.says, loose: n })
    if (n > 0 && hub.pinned === true) held = true
    else if (n > 0 && (!held || found.joined)) {
      held = await o.pin(hub.sessionId)
      if (held) hub.pinned = true
    }
  }
  const next = hub && (at !== undefined || n > 0) ? { sid: hub.sessionId, ...(held ? { held: true as const } : {}), ...(at !== undefined ? { at } : {}) } : undefined
  if (JSON.stringify(next) !== JSON.stringify(was)) {
    await patchStore<Record<string, unknown>>($, NOT_PINNED_KEY, {}, fresh => {
      if (next) fresh.hub = next
      else delete fresh.hub
    })
  }
  if (!found.tell.length || !alertsOn(await $.store.get(ALERTS_SWITCH))) return
  const text = notPinnedAlert(found.tell)
  if (hub) {
    await patchStore<Record<string, AlertDue>>($, ALERTS_DUE, {}, fresh => {
      fresh[dueKey(hub.sessionId, 'notpinned')] = { text, key: 'notpinned', at: o.now }
    })
    await deliverAlerts($)
  } else await notifyOnce($, text, 'notpinned')
  if (!o.sounded) playArrival($)
}

// ---------------------------------------------------------------- the side panel

type Said = Partial<Pick<Last, 'at' | 'error' | 'notPinned'>>
const rowsIn = (v: unknown): MmNotPinnedRow[] =>
  (Array.isArray(v) ? v : []).filter((r): r is MmNotPinnedRow => {
    const o = obj(r)
    return typeof o?.projectId === 'string' && typeof o.client === 'string' && typeof o.why === 'string'
  })
/** The section as a thread's pane draws it from the sync on record: its rows, and one line for what could not be read. Null: nothing to draw. */
export function notPinnedSection(last: Said | null | undefined): MmNotPinned | null {
  const said = obj(last?.notPinned)
  const rows = rowsIn(said?.rows)
  const note = [
    last?.error && typeof last.at === 'number' && Number.isFinite(last.at) ? listUnread(last.at) : '',
    typeof said?.server === 'number' && Number.isFinite(said.server) ? serverUnread(said.server) : '',
  ].filter(Boolean).join(' ')
  return rows.length || note ? { rows, ...(note ? { note } : {}) } : null
}

/**
 * (0.7.184) The same section as a line of `mm status`, which never said it: each client and why, then what could not be read. ⛔ "none"
 * only when a sync checked and everything was read: a note with no rows is said alone, since then nobody knows. No line before a sync has
 * checked at all. (0.7.187) One found less than NOT_PINNED_MS ago is named too, and so is each one held off on purpose, with its reason. Pure.
 */
export function notPinnedStatus(last: Said | null | undefined): string[] {
  const found = notPinnedSection(last)
  const said = obj(last?.notPinned)
  const left = rowsIn(said?.left).map(r => `${r.client} (${r.why})`).join('; ')
  const rows = [
    ...(found?.rows ?? []).map(r => `${r.client} (${r.why})`),
    ...rowsIn(said?.soon).map(r => `${r.client} (${r.why}; found in the last ${NOT_PINNED_MS / 60_000} minutes)`),
  ].join('; ')
  if (!found && !said) return []
  return [`needs you, not pinned: ${[rows || (found?.note ? '' : 'none'), found?.note ?? '', left ? `held off: ${left}` : ''].filter(Boolean).join(' · ')}`]
}

/** This thread's copy of it, written only when it changed. ⛔ None on a server; while the bridge is paused the tick draws none, and a paused pass finds none. */
export async function drawNotPinned($: EngineInterface, last: Said | null): Promise<void> {
  try {
    const found = notPinnedSection(last)
    const next = (found && !(await satelliteHere($)) ? found : null) ?? { rows: [] }
    const { value: was } = await $.state.get({ plugin: 'mm-bridge', key: 'notPinned' })
    if (JSON.stringify(was ?? { rows: [] }) === JSON.stringify(next)) return
    await $.state.set({ plugin: 'mm-bridge', key: 'notPinned' }, next)
  } catch {
    // the next tick draws it
  }
}
