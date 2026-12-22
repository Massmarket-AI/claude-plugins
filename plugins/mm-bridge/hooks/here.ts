// ⛔ (0.7.155) The Claude profile and the computer the person is using now. Rob, 2026-12-22: "Everything should be routed only to the
// profile that I'm in right now" · "It may need to update as soon as I switch profiles to know everything needs to be in the new
// profile. The active profile should be known kept for every team member" · "nothing should be served to profiles or devices not
// currently in use" · "a profile switch should trigger the system to know that I've changed profiles".
//
// Until 0.7.154 a switch was noticed by a sync that met the other profile's threads, or by the first prompt typed there, and a thread of
// the profile left behind could go on holding the sync: its pins, starts and cards went to an app nobody was looking at. Now the profile
// in use is on record (`mm.here`) the moment a thread opens or the person types in one. A change takes the sync from the old profile at
// once, forgets the starts tried there, and goes to OW with this computer's next reading.
//
// ⛔ The profile is a hash of the app's two account uuids, never the uuids: the first 16 hex characters of their SHA-256.
// Kept apart from register.tsx, which is near the size a hooks module may be; imports the engine's helpers, never register-state.

import type { EngineInterface } from 'claude-code'
import { ALIVE_MS, AUTO_START_PAUSE_KEY, AUTO_STARTS_KEY, CLAIMS_KEY } from './register-pure'
import { accountKey, satelliteHere, storeGet } from './register-engine'

/** The profile in use on this computer: its key, since when, the one before it, and when a thread of it last ticked. */
export type Here = { key: string; since: number; from?: string; tick: number }
export const HERE_KEY = 'mm.here'
/** When the person last typed a prompt in a thread on this computer. */
export const TYPED_KEY = 'mm.typed'
export const PROFILE_KEY = /^[0-9a-f]{16}$/
/** What the bridge here did about each question whose thread is not in this app (waits.ts `WaitStart`). */
export const WAIT_STARTS_KEY = 'mm.waitStarts'

export function hereOfStore(v: unknown): Here | null {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null
  const h = v as Partial<Here>
  if (typeof h.key !== 'string' || !PROFILE_KEY.test(h.key) || typeof h.since !== 'number' || !Number.isFinite(h.since)) return null
  return { key: h.key, since: h.since, ...(typeof h.from === 'string' && PROFILE_KEY.test(h.from) ? { from: h.from } : {}), tick: typeof h.tick === 'number' && Number.isFinite(h.tick) ? h.tick : h.since }
}

/** The key of a profile from the app's `<account>/<org>`. */
export async function profileHash(account: string): Promise<string> {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(account)))
  return [...bytes.slice(0, 8)].map(b => b.toString(16).padStart(2, '0')).join('')
}

/** By `<account>/<org>`, so a thread's key is worked out once. */
const hashed = new Map<string, string>()

/** The profile this session runs in, or '' when the app gave no account. Never throws. */
export async function profileKeyOf($: EngineInterface): Promise<string> {
  try {
    const account = await accountKey($)
    if (!account) return ''
    const had = hashed.get(account)
    if (had) return had
    const key = await profileHash(account)
    hashed.set(account, key)
    return key
  } catch {
    return ''
  }
}

/**
 * This session's profile is the one in use: a thread of it opened just now, or the person typed in one. Answers whether that is a
 * change. On a change the sync's lease goes (a thread of this profile takes it at its next tick and syncs at once), and so do the starts
 * tried, their pause, the claims to cards, and the threads and cards that brought a question over: all were the other profile's, and
 * cannot be seen from this one.
 * ⛔ Never on a satellite: the profile is the person's app's, on their own computer. Never throws.
 */
export async function noteHere($: EngineInterface, now: number): Promise<boolean> {
  try {
    if (await satelliteHere($)) return false
    const key = await profileKeyOf($)
    if (!key) return false
    const had = hereOfStore(await $.store.get(HERE_KEY))
    if (had?.key === key) {
      if (now - had.tick >= ALIVE_MS / 2) await $.store.set(HERE_KEY, { ...had, tick: now } satisfies Here)
      return false
    }
    await $.store.set(HERE_KEY, { key, since: now, ...(had ? { from: had.key } : {}), tick: now } satisfies Here)
    // the first profile ever on record is no switch: whatever stands was this profile's as far as anyone knows
    if (!had) return false
    await $.store.set('mm.lease', { owner: '', until: 0 })
    await $.store.set(AUTO_STARTS_KEY, {})
    await $.store.set(AUTO_START_PAUSE_KEY, { until: 0 })
    await $.store.set(CLAIMS_KEY, {})
    await $.store.set(WAIT_STARTS_KEY, {})
    // this computer's reading goes to OW again at the next tick, with the new profile on it (`roomPass`), whatever its age
    const load = await $.store.get('mm.load')
    if (load && typeof load === 'object' && !Array.isArray(load)) await $.store.set('mm.load', { ...load, sent: 0 })
    return true
  } catch {
    return false
  }
}

/**
 * A thread of the profile in use ticks: the record says so (what `staleProfile` goes by), at most every couple of minutes. Answers
 * whether this thread's profile is one the person left, from the one read of the record a tick makes (store-traffic.test.ts). Never throws.
 */
export async function keepHere($: EngineInterface, now: number): Promise<boolean> {
  try {
    const key = await profileKeyOf($)
    const had = key ? hereOfStore(await $.store.get(HERE_KEY)) : null
    if (key && !had) await noteHere($, now)
    else if (had && had.key === key && now - had.tick >= ALIVE_MS / 2) await $.store.set(HERE_KEY, { ...had, tick: now } satisfies Here)
    return staleBy(had, key, now)
  } catch {
    return false // the next tick
  }
}

/**
 * Whether this session belongs to a profile the person has left: another one is on record, and a thread of that one ran in the last
 * ALIVE_MS. ⛔ With none running there for that long this session acts again as before, so a computer whose person went back to an old
 * thread without a word typed in it is never left with no bridge at all.
 */
export const staleBy = (here: Here | null, key: string, now: number): boolean => here !== null && key !== '' && here.key !== key && now - here.tick < ALIVE_MS

export async function staleProfile($: EngineInterface): Promise<boolean> {
  try {
    const here = hereOfStore(await $.store.get(HERE_KEY))
    if (!here) return false
    return staleBy(here, await profileKeyOf($), await $.clock.now())
  } catch {
    return false
  }
}

/** The person typed a prompt here: this computer is the one in use. Never throws. */
export async function noteTyped($: EngineInterface, now: number): Promise<void> {
  await $.store.set(TYPED_KEY, { at: now }).catch(() => {})
}

/**
 * When the person last typed on this computer, or null. ⛔ It goes to OW as this computer's `last_active_at` in place of the app's own
 * activity: threads that run by themselves move the app's, so a computer nobody sat at could read as the one in use. (A prompt typed in
 * a thread on the server runs there and is not counted here; the app's activity stands in until the first prompt typed here.)
 */
export async function typedAt($: EngineInterface): Promise<number | null> {
  const v = await storeGet<{ at?: unknown } | null>($, TYPED_KEY, null).catch(() => null)
  return typeof v?.at === 'number' && Number.isFinite(v.at) ? v.at : null
}

/** What goes with this computer's reading to OW (`/device-room`): the profile in use and since when, or nothing. Never throws. */
export async function profileFields($: EngineInterface): Promise<{ profile_key?: string; profile_since?: string }> {
  try {
    const here = hereOfStore(await $.store.get(HERE_KEY))
    return here ? { profile_key: here.key, profile_since: new Date(here.since).toISOString() } : {}
  } catch {
    return {}
  }
}
