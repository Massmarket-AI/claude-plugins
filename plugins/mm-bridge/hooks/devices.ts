// ⛔ (0.7.148) Every device on its own, under its person (brief-per-device 2026-12-18, Part BRIDGE BR-2). Rob, 2026-12-18:
// "Every device should be registered and tracked separately, but still underneath the worker who's using them." and "Otherwise,
// the system can't know when to show them a chip or when not." Until 0.7.148 the bridge's own start refused whenever OW saw the
// person on two computers (`computersSeen !== 1`), so a person with a second computer got cards and never a thread. Now it reads
// the person's devices from OW (`GET /api/ext/bridge-pins` → `devices`, one entry per device with a pin report of its own) and
// decides for this device. An OW from before (no `devices`), no answer, or no entry for this device: 0.7.141's rule, exactly.
// Kept apart from register.tsx, which is near the 1 MiB a module may be.

import type { EngineInterface } from 'claude-code'
import { machineIdOf } from './machine'

/**
 * §2: a device's role as its setup report says it (`device_role`): null until the hook sends one. (Resource feed v2: OW's typed
 * column says `workstation` where the per-device brief's report says `computer`; both are a person's computer.)
 */
export type DeviceRole = 'computer' | 'server' | null
export const roleOf = (v: unknown): DeviceRole => (v === 'server' ? 'server' : v === 'computer' || v === 'workstation' ? 'computer' : null)

/** ⛔ §2: a server is role server, or role null on linux (0.7.141's rule, kept for a hook that sends no role yet). */
export const isServer = (role: DeviceRole, platform: unknown): boolean => role === 'server' || (role === null && String(platform ?? '').toLowerCase() === 'linux')

/** (0.7.148) A row of `GET /setup-report`'s `machines` is a server's (`computersIn`): its report's `device_role`, else null. */
export function serverRow(m: Record<string, unknown>): boolean {
  const report = m.report && typeof m.report === 'object' && !Array.isArray(m.report) ? (m.report as Record<string, unknown>) : {}
  return isServer(roleOf(report.device_role), m.platform)
}

/** One of the person's devices, kept to what the start needs: the project ids its last report shows a thread for. */
export type PinDevice = {
  name: string
  id: string
  label: string
  server: boolean
  current: boolean
  reportedAt: number
  threads: string[]
  /** (0.7.155) When the person was last active there, as that computer said it (its last typed prompt). Absent: not known. */
  activeAt?: number
}

/**
 * ⛔ (0.7.159; Rob, 2026-12-22: "We don't want to be messing this up by bringing in their old machines ... Those are likely not on") How
 * long after its last report another computer of theirs still counts as on. An open app sends an unchanged report every
 * PIN_REPORT_EVERY_MS (30 minutes) and this list may be DEVICES_SHARED_MS old, so an hour of silence is a computer that is off,
 * asleep or has the app closed. Until 0.7.159 it was a day: a client whose thread was on a computer switched off that morning got a card.
 */
export const COMPUTER_ON_MS = 3_600_000
const ID_RE = /^[0-9a-f]{12}$/
const obj = (v: unknown): Record<string, unknown> | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null)

/**
 * (0.7.148, §3b) The person's devices from OW's answer: the entries named as this device's entry (`machine_id` = `myId`), each in
 * use or quiet. Null when the answer has no `devices` (an OW from before) or no entry for this device. An item "shows a thread"
 * when it says anything but `no_thread`. Pure.
 */
export function devicesOf(body: unknown, myId: string): PinDevice[] | null {
  const list = obj(body)?.devices
  if (!Array.isArray(list)) return null
  const all: PinDevice[] = []
  for (const raw of list) {
    const d = obj(raw)
    if (!d || typeof d.name !== 'string' || !d.name || typeof d.machine_id !== 'string' || !ID_RE.test(d.machine_id)) continue
    if (d.state !== 'in_use' && d.state !== 'quiet') continue
    const threads: string[] = []
    for (const i of Array.isArray(d.items) ? d.items : []) {
      const it = obj(i)
      if (it && typeof it.project_id === 'string' && it.why_not !== 'no_thread') threads.push(it.project_id.toLowerCase())
    }
    const server = isServer(roleOf(d.role), d.platform)
    // (0.7.174) a server's job lists the threads with nothing due as `extra`: they are there all the same (`onTheirServer`)
    for (const x of server && Array.isArray(d.extra) ? d.extra : []) {
      const pid = obj(x)?.project_id
      if (typeof pid === 'string') threads.push(pid.toLowerCase())
    }
    all.push({
      name: d.name,
      id: d.machine_id,
      label: typeof d.label === 'string' && d.label ? d.label : d.machine_id.slice(0, 6),
      server,
      current: d.current === true,
      reportedAt: Date.parse(String(d.reported_at ?? '')),
      threads,
      ...(Number.isFinite(Date.parse(String(d.last_active_at ?? ''))) ? { activeAt: Date.parse(String(d.last_active_at)) } : {}),
    })
  }
  const me = all.find(d => d.id === myId)
  return me ? all.filter(d => d.name === me.name) : null
}

/** (0.7.159) The person's computers that count now: this one, their servers, and every other that reported within COMPUTER_ON_MS. Pure. */
export function onNow(mine: readonly PinDevice[], myId: string, now: number): PinDevice[] {
  return mine.filter(x => x.id === myId || x.server || Math.abs(now - x.reportedAt) < COMPUTER_ON_MS)
}

/**
 * (0.7.174) Whether a server of theirs shows a thread for this client now. A thread that runs on the server with no app (the
 * control tower's skills/profile-switch, `server-clocks.mjs`) is reported by that job every half hour at the latest, as the
 * server's own pin report; a thread started there from this computer's app is in this app's list and is not. Silence for
 * COMPUTER_ON_MS is a job that stopped or a person with no such thread left, and then nothing is held back. Pure.
 */
export function onTheirServer(mine: readonly PinDevice[], myId: string, projectId: string, now: number): boolean {
  return mine.some(x => x.server && x.id !== myId && Math.abs(now - x.reportedAt) < COMPUTER_ON_MS && x.threads.includes(projectId.toLowerCase()))
}

/** (0.7.148) What this device does about a client with no thread: start it, or put up its card with one added line (or none). */
export type DeviceCall = { start: true } | { start: false; line: string | null }

/**
 * ⛔ (0.7.148, BR-2) D: the person's devices in use or quiet that are not servers. At most one: start (0.7.141 with one computer).
 * Two or more: start only when (a) no other device in D shows a thread for this client, and (b) this device is the `current` one.
 * Otherwise the card, with its line, placed verbatim. ⛔ (0.7.159) D holds only computers that are on now (`onNow`); with the
 * `current` one off, the one of the rest they were active on last starts it. ⛔ (0.7.174) Before all of that: a thread their own
 * server shows for this client (`onTheirServer`) is that client's thread, so no computer starts a second one. Pure.
 */
export function deviceCall(mine: readonly PinDevice[], myId: string, projectId: string, client: string, now: number, typed: number | null = null): DeviceCall {
  const pid = projectId.toLowerCase()
  if (onTheirServer(mine, myId, pid, now)) return { start: false, line: `The thread for ${client} is on your server.` }
  const d = onNow(mine, myId, now).filter(x => !x.server)
  if (d.length <= 1) return { start: true }
  const has = d.find(x => x.id !== myId && x.threads.includes(pid))
  if (has) return { start: false, line: `The thread for ${client} is on your ${has.label}.` }
  if (mine.find(x => x.id === myId)?.current) return { start: true }
  // (0.7.155) or they typed here since they were last active on the current one
  if (typed !== null && d.some(x => x.id !== myId && x.current && x.activeAt !== undefined) && !deviceInUse(d, myId, typed)) return { start: true }
  const cur = d.find(x => x.id !== myId && x.current)
  // (0.7.159) the current one is off: exactly one of those that are on starts it, the last they used (then the lowest id)
  if (!cur && mine.some(x => x.current && !x.server)) {
    const last = [...d].sort((a, b) => (b.activeAt ?? 0) - (a.activeAt ?? 0) || (a.id < b.id ? -1 : 1))[0]
    if (last?.id === myId) return { start: true }
  }
  return { start: false, line: cur ? `You're working on your ${cur.label} now, so the thread starts there.` : null }
}

/**
 * ⛔ (0.7.155; Rob, 2026-12-22: "nothing should be served to profiles or devices not currently in use") The computer the person is on
 * now, when it is not this one: another of theirs that is no server, that OW holds as the `current` one, and where they were active
 * after they last typed here (`typed`, null when they never did). Null: this one, or not known, and then this computer acts as before.
 * A prompt typed here makes this one theirs at once, whatever OW last said. Pure.
 */
export function deviceInUse(mine: readonly PinDevice[], myId: string, typed: number | null): PinDevice | null {
  if (mine.find(x => x.id === myId)?.current) return null
  const cur = mine.find(x => x.id !== myId && x.current && !x.server)
  if (!cur || cur.activeAt === undefined) return null
  return typed !== null && typed >= cur.activeAt ? null : cur
}

/** (0.7.148) The person's devices as last read (`mm.devices`): `{ at, member, id, mine }`, mine null when not known. */
const DEVICES_KEY = 'mm.devices'
/** As `computersSeen` caches today (COMPUTERS_READ_MS, COMPUTERS_RETRY_MS). */
const DEVICES_READ_MS = 30 * 60_000
const DEVICES_RETRY_MS = 5 * 60_000
/** (0.7.155) With two or more computers of theirs, how soon it is read again: which one they are on changes during a day. */
const DEVICES_SHARED_MS = 10 * 60_000

/**
 * (0.7.148) This device's id and the person's devices (`devicesOf`), read from OW at most every DEVICES_READ_MS, or null when either
 * is not known (no machine id, no member, no answer, an OW from before, no entry for this device). Never throws.
 */
export async function devicesSeenOf(
  $: EngineInterface,
  o: { ext: string; member: () => Promise<string | null>; headers: () => Promise<Record<string, string>>; now: number },
): Promise<{ id: string; mine: PinDevice[] } | null> {
  try {
    const id = await machineIdOf($)
    const member = id ? await o.member() : null
    if (!id || !member) return null
    const had = obj(await $.store.get(DEVICES_KEY))
    const age = o.now - Number(had?.at)
    const known = Array.isArray(had?.mine)
    const every = !known ? DEVICES_RETRY_MS : (had?.mine as PinDevice[]).filter(d => !d.server).length > 1 ? DEVICES_SHARED_MS : DEVICES_READ_MS
    if (had && had.member === member && had.id === id && age >= 0 && age < every) return known ? { id, mine: had.mine as PinDevice[] } : null
    let mine: PinDevice[] | null = null
    try {
      const r = await $.http.fetch(`${o.ext}/bridge-pins`, { headers: await o.headers(), timeoutMs: 15_000 })
      if (r.ok) mine = devicesOf(JSON.parse(r.text), id)
    } catch {
      mine = null
    }
    await $.store.set(DEVICES_KEY, { at: o.now, member, id, mine })
    return mine ? { id, mine } : null
  } catch {
    return null
  }
}

/** ⛔ (0.7.155) The computer the person is on now, when it is another than this one (`deviceInUse`), or null. Never throws. */
export async function inUseElsewhere(
  $: EngineInterface,
  o: { ext: string; member: () => Promise<string | null>; headers: () => Promise<Record<string, string>>; now: number },
  typed: number | null,
): Promise<PinDevice | null> {
  const seen = await devicesSeenOf($, o)
  return seen ? deviceInUse(onNow(seen.mine, seen.id, o.now), seen.id, typed) : null
}

/** (0.7.148) The line a client's card carries this tick, by project id, set where the device check put the card up (`deviceStartOf`). */
const cardLines = new Map<string, { at: number; line: string }>()

/**
 * ⛔ (0.7.148, BR-2) Whether this device starts a no-thread client's thread: true, false (the card, its line kept for `withCardLine`),
 * or null when the person's devices are not known, so the caller falls back to 0.7.141's rule (`computersSeen`). Never throws.
 */
export async function deviceStartOf(
  $: EngineInterface,
  o: { ext: string; member: () => Promise<string | null>; headers: () => Promise<Record<string, string>>; now: number },
  projectId: string,
  client: string,
  typed: number | null = null,
): Promise<boolean | null> {
  cardLines.delete(projectId)
  const seen = await devicesSeenOf($, o)
  if (!seen) return null
  const call = deviceCall(seen.mine, seen.id, projectId, client, o.now, typed)
  if (!call.start && call.line) cardLines.set(projectId, { at: o.now, line: call.line })
  return call.start
}

/** (0.7.148) A card with the line the device check gave it this tick: on its line under the title and at the end of its brief. */
export function withCardLine<C extends { it: { projectId: string }; tldr: string; prompt: string }>(c: C, now: number): C {
  const kept = cardLines.get(c.it.projectId)
  if (!kept || kept.at !== now) return c
  return { ...c, tldr: `${c.tldr}\n${kept.line}`, prompt: `${c.prompt}\n\n${kept.line}` }
}
