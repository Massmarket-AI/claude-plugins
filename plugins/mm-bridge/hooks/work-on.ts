// (0.7.184) Where the person's new client threads open: on their server, or on this computer first. Rob, 2026-12-27: "i wonder if work
// should start on team member machines first and then overflow when resources cant accomadate on their machine then start loading on
// server. for me while im traveling i need all on server but once im home my local machine should be prioritized when resources allow
// like teammmembers as well". The rule below is Claude's, from those words.
//
// OW keeps each person's own setting and the closeout feed carries it (`work_on`). 'computer', or no word at all, is the rule as it was
// (`startReady`, 0.7.155: here while this computer has room, else the server): nothing in this file changes anything then. 'server': the
// server's own job opens a missing client's thread there within 5 minutes, so the bridge here starts none and puts up no Start card.
//
//   never     for one of Massmarket's own or the founder's private projects: those threads are the person's, and open as before.
//   only      while the server is alive (a thread of it seen in the last hour) and the list was read in the last hour, without an error.
//   until     HELD_MS after a client was first held with still no thread: then the rule as it was applies to it.
//
// ⛔ Nothing here closes, moves, unpins or archives a thread, and a start the person asks for is never held. ⛔ The setting it writes is
// the caller's own (OW takes no name). Kept apart from register.tsx, which is near the 1 MiB a module may be.

import type { EngineInterface } from 'claude-code'
import { laneHere } from './lane-ask'
import { INTERNAL_PROJECTS, internalProjects, ownerPrivateProjects } from './queue'
import type { Feed, QueueItem } from './queue'
import { patchStore, satelliteHere, within } from './register-engine'
import { errorText, refusalText } from './register-pure'
import type { Last, Need } from './register-pure'
import { SERVER_KNOWN_MS, SERVER_SEEN_MS, readHome } from './server-home'

/** The two words OW's feed and its route know. Any other is no word. */
export type WorkOn = 'server' | 'computer'
export const workOnOf = (v: unknown): WorkOn | undefined => (v === 'server' || v === 'computer' ? v : undefined)

/** A list read longer ago than this says nothing about where threads open. */
const LIST_GOOD_MS = 60 * 60_000
/** How long a client waits for the server's thread before the rule as it was applies to it. */
export const HELD_MS = 30 * 60_000
/** The store's key: when each client was first left to the server. */
export const SERVER_HELD_KEY = 'mm.serverHeld'

// ---------------------------------------------------------------- the words (verbatim from the brief of 2026-12-27)

export const ON_SERVER = 'New client threads open on your server.'
export const ON_COMPUTER = 'New client threads open on this computer first.'
export const TO_COMPUTER = 'Open them on this computer'
export const TO_SERVER = 'Open them on your server'
/** What the answer to a start the person asked for adds. */
export const HERE_BECAUSE_ASKED = `${ON_SERVER} This one opens here because you asked.`
export const WORK_ON_SAVED = 'Saved.'

/** The pane's line and its one button. */
export const openOnLine = (on: WorkOn): { says: string; label: string; to: WorkOn } =>
  on === 'server' ? { says: ON_SERVER, label: TO_COMPUTER, to: 'computer' } : { says: ON_COMPUTER, label: TO_SERVER, to: 'server' }

// ---------------------------------------------------------------- on the sync record

type Kept = Pick<Last, 'workOn' | 'openHere'>

/**
 * What a pass keeps of the feed's word: nothing when it has none. With 'server', also the projects that open as before (`openHere`: the
 * ones the feed marks internal and the founder's private ones), since a tick has no feed to tell them by. Pure.
 */
export function workOnKept(feed: Feed): Kept {
  const workOn = workOnOf(feed.work_on)
  if (workOn !== 'server') return workOn ? { workOn } : {}
  const openHere = [...new Set([...internalProjects(feed), ...ownerPrivateProjects(feed).map(p => p.projectId)])].filter(pid => !INTERNAL_PROJECTS.has(pid))
  return { workOn, ...(openHere.length ? { openHere } : {}) }
}

/** Whether some thread of the person's server was seen in the last `ms`. Pure. */
const seenIn = (home: unknown, now: number, ms: number): boolean => Object.values(readHome(home)?.threads ?? {}).some(t => Math.abs(now - t.seen) < ms)

type Record_ = Kept & Partial<Pick<Last, 'at' | 'error' | 'server'>>

/** ⛔ THE rule: whether the person's new client threads open on their server now. Pure. */
export function opensOnServer(last: Record_ | null | undefined, now: number): boolean {
  if (last?.workOn !== 'server' || last.error || typeof last.at !== 'number') return false
  return now - last.at < LIST_GOOD_MS && seenIn(last.server, now, SERVER_SEEN_MS)
}

/** Whether this client's new thread is the server's to open now: `opensOnServer`, and never a project whose threads are the person's own. Pure. */
export const leftToServer = (last: Record_ | null | undefined, it: Pick<QueueItem, 'projectId' | 'internal'>, now: number): boolean =>
  opensOnServer(last, now) && it.internal !== true && !INTERNAL_PROJECTS.has(it.projectId) && !(Array.isArray(last?.openHere) && last.openHere.includes(it.projectId))

/** The needs of a tick, each new client thread the server is to open marked (`toServer`). The same list, untouched, for everyone else. Pure. */
export const withServerNeeds = (last: Record_ | null | undefined, needs: Need[], now: number): Need[] =>
  opensOnServer(last, now) ? needs.map(n => (n.kind === 'nothread' && n.need === 'start' && leftToServer(last, n.it, now) ? { ...n, toServer: true as const } : n)) : needs

// ---------------------------------------------------------------- who is held, since when

type Held = Record<string, number>
/** When it was first held, by the record: undefined for never, or for a time that cannot be. */
const heldAt = (held: unknown, pid: string, now: number): number | undefined => {
  const at = held && typeof held === 'object' && Object.hasOwn(held, pid) ? (held as Record<string, unknown>)[pid] : undefined
  return typeof at === 'number' && Number.isFinite(at) && at <= now ? at : undefined
}

/** Leaves this client to the server: true until HELD_MS after it was first held. One write, the first time. A store that fails: the rule as it was. */
export async function holdForServer($: EngineInterface, pid: string, now: number): Promise<boolean> {
  let held = true
  try {
    await patchStore<Held>($, SERVER_HELD_KEY, {}, fresh => {
      const at = heldAt(fresh, pid, now)
      if (at === undefined) {
        fresh[pid] = now
        return
      }
      held = now - at < HELD_MS
      return false
    })
  } catch {
    return false
  }
  return held
}

const NOBODY: ReadonlySet<string> = new Set()
/** The clients of these needs already held, for a tick to pass over before it claims a card for one. Reads the store only when one is the server's. */
export async function heldNow($: EngineInterface, needs: readonly Need[], now: number): Promise<ReadonlySet<string>> {
  const to = needs.filter(n => n.toServer === true).map(n => n.it.projectId)
  if (!to.length) return NOBODY
  const held = await $.store.get(SERVER_HELD_KEY).catch(() => null)
  return new Set(to.filter(pid => now - (heldAt(held, pid, now) ?? -Infinity) < HELD_MS))
}

/**
 * After a whole pass: a client that has a thread now, or left the list, is forgotten, so its next time starts a new 30 minutes; and all of
 * them once the setting is no longer 'server'. Reads and writes nothing for a person who never had it on. Never throws.
 */
export async function forgetHeld($: EngineInterface, was: unknown, is: WorkOn | undefined, missing: ReadonlySet<string>): Promise<void> {
  if (was !== 'server' && is !== 'server') return
  await patchStore<Held>($, SERVER_HELD_KEY, {}, fresh => {
    let changed = false
    for (const pid of Object.keys(fresh)) {
      if (is === 'server' && missing.has(pid)) continue
      delete fresh[pid]
      changed = true
    }
    return changed
  }).catch(() => {})
}

// ---------------------------------------------------------------- the pane, `mm open-on` and `mm status`

/** Whether this thread runs on the person's server, over SSH or on its own there: "this computer" is not theirs. */
export async function onTheServer($: EngineInterface): Promise<boolean> {
  return (await satelliteHere($)) || (await laneHere($)) !== ''
}

/** What the pane's line says: their setting, and 'computer' only to a person whose server was seen in the last day. ⛔ Nothing in a thread on the server. */
export async function openOnShown($: EngineInterface, last: Record_, now: number): Promise<WorkOn | undefined> {
  const on = workOnOf(last.workOn)
  if (!on || (on === 'computer' && !seenIn(last.server, now, SERVER_KNOWN_MS))) return undefined
  return (await onTheServer($)) ? undefined : on
}

/** The setting in words. `there`: said in a thread on the server, where "this computer" would be the wrong one. Pure. */
export function openOnWords(last: Record_ | null | undefined, now: number, there = false): string {
  const here = there ? 'your computer' : 'this computer'
  if (last?.workOn !== 'server') return `New client threads open on ${here} first.`
  return there || seenIn(last.server, now, SERVER_SEEN_MS) ? ON_SERVER : `New client threads are set to open on your server. It has not been seen in the last hour, so they open on ${here} for now.`
}
/** In a thread on the server, whose bridge keeps no list of its own, when OW did not answer. */
export const OPEN_ON_UNREAD = 'Where new client threads open could not be read just now.'

/** The person's own setting, sent to OW. `ok` only once OW answered 200 with that same word. Never throws. */
export async function saveWorkOn($: EngineInterface, o: { ext: string; headers: () => Promise<Record<string, string>> }, to: WorkOn): Promise<{ ok: boolean; said: string }> {
  const no = (why: string) => ({ ok: false, said: `Couldn't save: ${why}` })
  let headers: Record<string, string>
  try {
    headers = { ...(await o.headers()), 'Content-Type': 'application/json' }
  } catch (err) {
    return no(errorText(err))
  }
  try {
    const asked = await within($, $.http.fetch(`${o.ext}/placement`, { method: 'POST', headers, body: JSON.stringify({ work_on: to }) }))
    if (!asked.ok) return no(NO_ANSWER)
    const r = asked.value
    if (r.status >= 500) return no('Onboarding Wizard had a problem. Try again in a minute.')
    if (r.status === 401 || r.status === 403) return no("Onboarding Wizard didn't accept this computer's sign-in.")
    if (r.status === 404) return no("Onboarding Wizard doesn't have this setting yet.")
    if (r.status !== 200) return no(refusalText(r))
    if (savedAs(r.text) !== to) return no("Onboarding Wizard's answer couldn't be read. Try again.")
    return { ok: true, said: WORK_ON_SAVED }
  } catch {
    return no(NO_ANSWER)
  }
}
const NO_ANSWER = "Onboarding Wizard didn't answer. Try again in a minute."
const savedAs = (text: string): WorkOn | undefined => {
  try {
    return workOnOf((JSON.parse(text) as { work_on?: unknown } | null)?.work_on)
  } catch {
    return undefined
  }
}
