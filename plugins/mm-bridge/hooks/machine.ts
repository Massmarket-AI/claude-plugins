// ⛔ (0.7.144) The bridge half of the 4-day idle-machine cutoff (OW PR 1242, merged 2026-12-17). The audit (12-16) found that a
// Claude app left open on a computer nobody uses kept syncing pins, taking updates and drawing cards, and that OW keeps one pin
// report per person, so that computer's "no thread" rows replaced the report from the computer in use. OW now answers the pin
// report with `machine_idle: true` for a computer with no setup report in 96 hours, when the request names it (X-MM-Machine).
// Kept apart from register.tsx, which is near the 1 MiB a module may be.

import type { EngineInterface } from 'claude-code'

/**
 * This computer's id to OW, worked out exactly as the tracking hook works out the one its setup report carries (worklog-hook.js
 * `setupMachineId`: sha256 of the host name, a NUL and the home folder, its first 12 hex). node is on every computer the hook
 * runs on. One run, kept in the store a day; a run that fails is tried again after MACHINE_RETRY_MS, and until then OW is asked
 * without the header, as before 0.7.144. ⛔ A failed run is kept in memory only: a command that writes nothing still writes nothing,
 * and no OW request reads the store again for it.
 */
export const MACHINE_ID = ['node', '-e', 'const c=require("crypto"),o=require("os");process.stdout.write(c.createHash("sha256").update(o.hostname()+"\\u0000"+o.homedir()).digest("hex").slice(0,12))']
const MACHINE_KEY = 'mm.machine'
const MACHINE_KEEP_MS = 24 * 3_600_000
const MACHINE_RETRY_MS = 60 * 60_000
const MACHINE_ID_RE = /^[0-9a-f]{12}$/
/** The id as this load read it, and the one read in flight: every OW request of a sync shares one run. */
let machineNow: { id: string; at: number } | null = null
let machineAsking: Promise<string | null> | null = null
/** The last failed run: when, and the id the store kept from before (a day old or more), used meanwhile. */
let machineFailed: { at: number; id: string | null } | null = null

const objectOf = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {})
const idOf = (v: unknown): string | null => (typeof v === 'string' && MACHINE_ID_RE.test(v) ? v : null)

/** This computer's id to OW (`MACHINE_ID`), or null when it cannot be read. ⛔ Never throws. */
export async function machineIdOf($: EngineInterface): Promise<string | null> {
  try {
    const now = await $.clock.now()
    if (machineNow && now - machineNow.at < MACHINE_KEEP_MS) return machineNow.id
    if (machineFailed && now - machineFailed.at >= 0 && now - machineFailed.at < MACHINE_RETRY_MS) return machineFailed.id
    machineAsking ??= (async (): Promise<string | null> => {
      const kept = objectOf(await $.store.get(MACHINE_KEY))
      const had = idOf(kept.id)
      if (had && now - (Number(kept.at) || 0) < MACHINE_KEEP_MS) {
        machineNow = { id: had, at: Number(kept.at) }
        return had
      }
      try {
        const r = await $.process.run(MACHINE_ID, { timeoutMs: 10_000 })
        const id = idOf(String(r.stdout ?? '').trim())
        if (r.exitCode === 0 && id) {
          await $.store.set(MACHINE_KEY, { id, at: now })
          machineNow = { id, at: now }
          machineFailed = null
          return id
        }
      } catch {
        // no node here: OW is asked as before 0.7.144
      }
      machineFailed = { at: now, id: had }
      return had
    })().finally(() => {
      machineAsking = null
    })
    return await machineAsking
  } catch {
    return null
  }
}

/** The header that names this computer to OW, on every OW request, or none when its id cannot be read. */
export async function machineHeaderOf($: EngineInterface): Promise<Record<string, string>> {
  const id = await machineIdOf($)
  return id ? { 'X-MM-Machine': id } : {}
}

/**
 * ⛔ This computer is idle on OW: its pin report answered `machine_idle: true`. Until it reports again the bridge acts on nothing
 * here, as when paused (register's `pausedHere`): no sync, no pin report, no update, no card, no start of its own and no route to
 * the server. While idle, `idleCheckOf` asks OW every IDLE_CHECK_MS whether this computer reported again, read-only: a pin report
 * sent to learn it would be stored the moment the computer counts again, and one sent without a sync would say nothing is pinned.
 */
export type MachineIdle = { since: number; lastActive?: string | null; checked?: number }
export const IDLE_KEY = 'mm.machineIdle'
export const IDLE_CHECK_MS = 5 * 60_000
/**
 * ⛔ The idle mark as this thread last read it, for IDLE_MEMO_MS: `pausedHere` asks on every tick and chips pass, and an idle
 * thread's store reads have a ceiling (store-traffic.test.ts). Another thread's change is seen within 5 minutes, as often as
 * `idleCheckOf` asks OW: plenty for a mark OW sets after 96 hours.
 */
const IDLE_MEMO_MS = IDLE_CHECK_MS
let idleMemo: { value: MachineIdle | null; at: number } | null = null

export async function idleKeptOf($: EngineInterface): Promise<MachineIdle | null> {
  const now = await $.clock.now()
  if (idleMemo && now - idleMemo.at >= 0 && now - idleMemo.at < IDLE_MEMO_MS) return idleMemo.value
  const k = objectOf(await $.store.get(IDLE_KEY))
  const value = Number(k.since) > 0 ? (k as unknown as MachineIdle) : null
  idleMemo = { value, at: now }
  return value
}

async function setIdle($: EngineInterface, value: MachineIdle | null): Promise<void> {
  await $.store.set(IDLE_KEY, value)
  idleMemo = { value, at: await $.clock.now() }
}

export async function idleHereOf($: EngineInterface): Promise<boolean> {
  return (await idleKeptOf($)) !== null
}

async function leaveIdle($: EngineInterface, why: string, log: (line: string) => Promise<void>): Promise<void> {
  await setIdle($, null)
  await log(`this computer is in use again on OW (${why}): the bridge acts here again`).catch(() => {})
}

/** What OW's answer to a pin report said of this computer: true when it is idle (and the report was not stored). Every 2xx answer. */
export async function notePinAnswerOf($: EngineInterface, text: string, now: number, log: (line: string) => Promise<void>): Promise<boolean> {
  let said: Record<string, unknown> = {}
  try {
    said = objectOf(JSON.parse(text))
  } catch {
    // an answer that is not JSON says nothing of the computer
  }
  if (said.machine_idle === true) {
    if (!(await idleKeptOf($))) {
      const lastActive = typeof said.last_active_at === 'string' ? said.last_active_at : null
      await setIdle($, { since: now, lastActive, checked: now })
      await log(`this computer is idle on OW (no setup report since ${lastActive ?? 'it began'}): the bridge acts on nothing here until it reports again`).catch(() => {})
    }
    return true
  }
  if (await idleKeptOf($)) await leaveIdle($, 'its pin report was taken again', log)
  return false
}

/**
 * While this computer is idle on OW: at most every IDLE_CHECK_MS, OW's setup report for the person with the idle computers in it
 * (`?include_idle=1`), read-only. This computer's row marked `idle: false` ends the quiet, and the next tick syncs. A failed read,
 * or no such row, keeps it. Asks nothing on a satellite or while the person paused the bridge. ⛔ Never throws into the tick.
 */
export async function idleCheckOf(
  $: EngineInterface,
  d: { ext: string; quiet: () => Promise<boolean>; member: () => Promise<string>; headers: () => Promise<Record<string, string>>; log: (line: string) => Promise<void> },
): Promise<void> {
  try {
    const kept = await idleKeptOf($)
    if (!kept || (await d.quiet())) return
    const now = await $.clock.now()
    if (now - (Number(kept.checked) || 0) < IDLE_CHECK_MS) return
    await setIdle($, { ...kept, checked: now })
    const id = await machineIdOf($)
    const member = (await d.member()).toLowerCase()
    if (!id || !member) return
    const r = await $.http.fetch(`${d.ext}/setup-report?member=${encodeURIComponent(member)}&include_idle=1`, { headers: await d.headers(), timeoutMs: 15_000 })
    if (!r.ok) return
    const rows = objectOf(JSON.parse(r.text)).machines
    const mine = (Array.isArray(rows) ? rows : []).map(objectOf).filter(m => m.machine_id === id && String(m.member_email ?? '').toLowerCase() === member)
    if (mine.some(m => m.idle === false)) await leaveIdle($, 'it reported again', d.log)
  } catch {
    // the next check asks again
  }
}

/** The /mm status line of an idle computer; none otherwise. */
export async function idleLinesOf($: EngineInterface): Promise<string[]> {
  const k = await idleKeptOf($)
  return k
    ? [`idle on OW: yes, no setup report from this computer since ${k.lastActive ?? 'it began'} (4 days): the bridge acts on nothing here until it reports again (a new Claude Code session does), checked every 5 minutes`]
    : []
}
