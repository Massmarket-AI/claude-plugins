// ⛔ (0.7.148) This computer's room, to OW (brief-resource-feed 2026-12-18 BR-5; v2: `POST /api/ext/device-room`, one per-device
// record in `member_setup_reports`). Rob, 2026-12-18: "Resource management involves team availability, token availability, and
// computer resources. I think a live table that knows all of that and that's kept up to date with code across the system is
// something that'd be a benefit to not only us but our clients." Every LOAD_EVERY_MS, with the reading the bridge already takes
// (`loadNow`), plus the disk: its cores, 5-minute load, memory, disk, the app's working and loaded threads, the account and the
// plan. Never from a satellite (the tick of a paused or satellite bridge stops before it): the server's reading is CT-1's. A
// failed POST is tried again at the next reading, never sooner. Kept apart from register.tsx, which is near the 1 MiB a module may be.

import type { EngineInterface } from 'claude-code'
import type { CapHeld, LoadRead } from './load'
import { LOAD_EVERY_MS, memoryLevel } from './load'
import type { Platform } from './threads'
import { currentFor, home, instanceId, satelliteHere, sessOf, setSess } from './register-engine'
import { PERSON_ORIGINS } from './register-pure'
import { threadKey } from './register-state'

/** (0.7.148) A Mac's disk: the data volume, else the root. */
export const DISK_MAC = ['/bin/df', '-k', '/System/Volumes/Data']
export const DISK_MAC_ROOT = ['/bin/df', '-k', '/']
/** (0.7.148) Linux's disk. */
export const DISK_LINUX = ['df', '-k', '/']
/** (0.7.158) A Windows computer's disk: the size of its system drive and what is free on it, in bytes. Apart from the memory question, so a slow one never costs that reading. */
export const DISK_WINDOWS = ['powershell', '-NoProfile', '-NonInteractive', '-Command', '$d = Get-CimInstance Win32_LogicalDisk -Filter "DeviceID=\'$env:SystemDrive\'"; "$($d.Size) $($d.FreeSpace)"']
/** (0.7.158) It starts PowerShell, and a disk fills slowly: read this often, in this session. */
export const DISK_WINDOWS_EVERY_MS = 30 * 60_000
/** (0.7.158) The last one, by session. */
const windowsDisk = new Map<string, { at: number; read: Pick<LoadRead, 'diskTotal' | 'diskFree'> }>()

/** (0.7.158) `<size> <free>` as bytes, or null. */
export function diskOfWindows(text: string): Pick<LoadRead, 'diskTotal' | 'diskFree'> | null {
  const m = /^\s*(\d+)\s+(\d+)\s*$/.exec(String(text ?? ''))
  const total = Number(m?.[1])
  return m && total > 0 ? { diskTotal: total, diskFree: Number(m[2]) } : null
}

async function readWindowsDisk($: EngineInterface): Promise<Pick<LoadRead, 'diskTotal' | 'diskFree'>> {
  try {
    const id = await instanceId($)
    const now = await $.clock.now()
    const last = windowsDisk.get(id)
    if (last && now - last.at < DISK_WINDOWS_EVERY_MS) return last.read
    const r = await $.process.run(DISK_WINDOWS, { timeoutMs: 10_000 })
    const read = (r.exitCode === 0 ? diskOfWindows(String(r.stdout ?? '')) : null) ?? last?.read ?? {}
    windowsDisk.set(id, { at: now, read })
    return read
  } catch {
    return {}
  }
}

const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

/**
 * (0.7.148) `df -k`'s answer as bytes: the first line after the header with 1K-blocks, used, available and a percent (a long
 * filesystem name may push the numbers onto a line of their own). Null when it has none.
 */
export function diskOfDf(text: string): Pick<LoadRead, 'diskTotal' | 'diskFree'> | null {
  const body = ` ${String(text ?? '').split('\n').slice(1).join(' ')}`
  const m = /\s(\d+)\s+(\d+)\s+(\d+)\s+\d+%/.exec(body)
  if (!m) return null
  const total = Number(m[1]) * 1024
  const free = Number(m[3]) * 1024
  return total > 0 && free >= 0 ? { diskTotal: total, diskFree: free } : null
}

/** (0.7.148) This computer's disk, read with the rest of the reading: nothing when it cannot be read. Never throws. */
export async function readDisk($: EngineInterface, platform: Platform | undefined): Promise<Pick<LoadRead, 'diskTotal' | 'diskFree'>> {
  const df = async (which: 'data' | 'root' | 'linux') => {
    try {
      const o = { timeoutMs: 5_000 }
      const r = which === 'data' ? await $.process.run(DISK_MAC, o) : which === 'root' ? await $.process.run(DISK_MAC_ROOT, o) : await $.process.run(DISK_LINUX, o)
      return r.exitCode === 0 ? diskOfDf(String(r.stdout ?? '')) : null
    } catch {
      return null
    }
  }
  if (platform === 'mac') return (await df('data')) ?? (await df('root')) ?? {}
  if (platform === 'linux') return (await df('linux')) ?? {}
  if (platform === 'windows') return readWindowsDisk($)
  return {}
}

/** (0.7.148) The body of `POST /api/ext/device-room`: v2's room, account and plan columns. The machine is the header's, the person the auth's. */
export type DeviceRoom = {
  device_role: 'workstation'
  cores: number | null
  load5: number | null
  mem_total_bytes: number | null
  mem_free_bytes: number | null
  mem_level: 'normal' | 'warning' | 'critical' | null
  disk_total_bytes?: number
  disk_free_bytes?: number
  threads_working: number | null
  threads_live: number | null
  claude_account: string | null
  plan_tier: 'normal' | 'conserve' | 'save' | null
  plan_five_hour_pct: number | null
  plan_weekly_pct: number | null
}

/**
 * (0.7.148) The body from the reading held (`mm.load`), the app's thread counts and the account. A figure not read is null; the
 * disk fields are left out when the disk was not read. The plan: the tier and percentages the reading holds
 * (`$.session.usage()`), all null when it holds no percentage (the tier is then only the default, not a reading).
 */
export function roomBody(h: CapHeld, o: { working: number | null; live: number | null; account: string | null }): DeviceRoom {
  const n = (v: unknown, round = false): number | null => (finite(v) && v >= 0 ? (round ? Math.round(v) : v) : null)
  const plan = finite(h.five) || finite(h.week)
  return {
    device_role: 'workstation',
    cores: finite(h.cores) && h.cores >= 1 ? Math.round(h.cores) : null,
    load5: n(h.load),
    mem_total_bytes: n(h.total, true),
    mem_free_bytes: n(h.available, true),
    mem_level: memoryLevel(h),
    ...(finite(h.diskTotal) && finite(h.diskFree) ? { disk_total_bytes: Math.round(h.diskTotal), disk_free_bytes: Math.round(h.diskFree) } : {}),
    threads_working: n(o.working, true),
    threads_live: n(o.live, true),
    claude_account: o.account,
    plan_tier: plan && h.tier ? h.tier : null,
    plan_five_hour_pct: plan ? n(h.five) : null,
    plan_weekly_pct: plan ? n(h.week) : null,
  }
}

/**
 * (0.7.148) The Claude account this app is signed in to, as the bridge holds it: the usage alerter's label for it (`mm.usage`'s
 * plans strip, `hereOf`), on the founder's Mac only. The bridge holds no account email, and never a token: null elsewhere.
 */
export function accountOf(usage: unknown): string | null {
  const here = (usage as { plans?: { here?: unknown } } | null)?.plans?.here
  return typeof here === 'string' && here !== '' ? here : null
}

/**
 * (0.7.148) Each new reading of this computer (`loadNow`, every LOAD_EVERY_MS), once: marked sent on the reading (`sent`, in
 * `mm.load`) first, so a failed POST waits for the next reading and is never tried sooner; then posted, then `after` (the reaper,
 * reap.ts). The caller is the poller's tick, which a satellite or paused bridge never reaches. The app's working and loaded threads
 * are its last list's (`mm.working`), null when that list is older than the reading interval. (0.7.155) `fields`: what else goes with the
 * reading, the Claude profile in use on this computer (here.ts `profileFields`). Never throws.
 */
export async function roomPass($: EngineInterface, held: CapHeld, o: { now: number; ext: string; headers: () => Promise<Record<string, string>>; after: () => Promise<unknown>; fields?: () => Promise<Record<string, string>> }): Promise<void> {
  if (held.sent === held.at) return
  try {
    await $.store.set('mm.load', { ...held, sent: held.at })
    const w = (await $.store.get('mm.working')) as { at?: unknown; sids?: unknown; live?: unknown } | null
    const fresh = w && finite(w.at) && o.now - w.at >= 0 && o.now - w.at < LOAD_EVERY_MS
    const body = roomBody(held, { working: fresh && Array.isArray(w.sids) ? w.sids.length : null, live: fresh && finite(w.live) ? w.live : null, account: accountOf(await $.store.get('mm.usage')) })
    await $.http.fetch(`${o.ext}/device-room`, { method: 'POST', headers: { ...(await o.headers()), 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, ...(o.fields ? await o.fields() : {}) }), timeoutMs: 15_000 })
  } catch {
    // the next reading sends it
  }
  await o.after().catch(() => undefined)
}

/**
 * (0.7.143, moved here in 0.7.148) The SSH connection to mm-hel1 saved in the person's app (`sshConfigs` in ~/.claude/settings.json,
 * under `home`): its name, or null.
 */
export async function serverHostOf($: EngineInterface, home: string): Promise<{ name: string; label: string } | null> {
  if (!home) return null
  try {
    const s = JSON.parse(await $.fs.read(`${home}/.claude/settings.json`)) as { sshConfigs?: unknown }
    if (!Array.isArray(s.sshConfigs)) return null
    for (const c of s.sshConfigs as Array<{ id?: unknown; name?: unknown; sshHost?: unknown } | null>) {
      if (!c || typeof c.name !== 'string' || !c.name.trim()) continue
      const words = [c.id, c.name, c.sshHost].filter((x): x is string => typeof x === 'string').join(' ')
      if (/\bmm-hel1\b/i.test(words)) return { name: c.name, label: 'mm-hel1' }
    }
  } catch {
    // no settings file, or one that is not JSON: no server
  }
  return null
}

// ⛔ (0.7.148) A client thread that ran on the server keeps its place there. Rob, 2026-12-18: "It should always be in one Claude
// profile. Otherwise, you can't pin them here, even if it's on the server. The server should always be working on the same one
// I'm in." A thread this computer's thread started on the server (start_session `target: "ssh"`, register.tsx `linkStartedThere`)
// is kept on record here, in the store every Claude profile on this computer shares; after a profile switch, `mm kickoffs` hands
// that client out with `target: "ssh"` and the saved connection again, so the thread that carries it opens on the server.
// ⛔ What it cannot know: a server thread started before 0.7.148, or by another computer; those are placed by `routeFor` as before.
// (The app's own record of a thread names its `sshConfig`, but the bridge takes only the thread id and `cliSessionId` from those
// records, by its rule: readRecords in register.tsx.)

/** (0.7.148) Threads started on the server from this computer: thread id → when. */
export const ON_SERVER_KEY = 'mm.onServer'
/** (0.7.148) The newest this many are kept. */
export const ON_SERVER_MAX = 200

/** (0.7.148) Record a thread this computer started on the server. Never throws. */
export async function noteOnServer($: EngineInterface, sid: string, now: number): Promise<void> {
  try {
    const had = ((await $.store.get(ON_SERVER_KEY)) ?? {}) as Record<string, unknown>
    const next: Record<string, number> = {}
    for (const [k, v] of Object.entries(had)) if (typeof v === 'number' && k !== sid) next[k] = v
    next[sid] = now
    const keep = Object.entries(next).sort((a, b) => b[1] - a[1]).slice(0, ON_SERVER_MAX)
    await $.store.set(ON_SERVER_KEY, Object.fromEntries(keep))
  } catch {
    // the kickoff is placed by routeFor alone
  }
}

/** (0.7.148) Whether `sid` is a thread this computer started on the server. */
export async function ranOnServer($: EngineInterface, sid: string): Promise<boolean> {
  try {
    const had = (await $.store.get(ON_SERVER_KEY)) as Record<string, unknown> | null
    return Boolean(had && typeof had === 'object' && typeof had[sid] === 'number')
  } catch {
    return false
  }
}

// ---------------------------------------------------------------- (0.7.161) the server is for client work only

/**
 * ⛔ (0.7.161; Rob, 2026-12-22: "I do think it's important that they can only run threads for our clients on the bridge or on the
 * server", and "as long as we're following the rule of only client work, that should also eliminate some of that issue") The bridge
 * starts a server thread only for a client. A thread a teammate opens there by hand has nothing in front of it, and it takes memory
 * everyone's client threads and the company's automations share. So the second prompt they type in one with no client on record
 * carries this line, once a thread. ⛔ It costs nothing anywhere else: no timer, no request, and no read off a server.
 */
export const SERVER_CLIENT_ONLY =
  "[mm-bridge] This thread runs on Massmarket's server and has no client on record. A teammate's server account is for our clients' work only (Rob, 2026-12-22). If this is a client's work, load that client's <client>-project skill now and carry on. If it is not, do none of it here: tell the person in one line that it belongs in a thread on their own computer, and stop."

/** A teammate's home folder on the server. Rob's own account there is `/Users/robeason`, and his threads carry no line. */
const TEAM_HOME = /^\/home\/(?!robeason(?:\/|$))[a-z0-9_-]+\/?$/

/** Whether the tracker's record of a session (`declarations/<session id>.json`) names a client: the last project skill loaded there. Pure. */
export function namesClient(record: string): boolean {
  try {
    const skill = (JSON.parse(record) as { declared_skill?: unknown } | null)?.declared_skill
    return typeof skill === 'string' && /-project$/.test(skill)
  } catch {
    return false
  }
}

/** The line for this prompt, or nothing. Called once the prompt is counted. Without the tracker there, nobody can tell, so nothing is said. */
export async function serverClientNote($: EngineInterface, origin: string | undefined): Promise<string | undefined> {
  if (!origin || !PERSON_ORIGINS.has(origin) || !(await satelliteHere($))) return undefined
  const dir = String((await home($)) ?? '')
  if (!TEAM_HOME.test(dir)) return undefined
  const s = await sessOf($)
  if (s.serverTold || s.unattended || s.single || s.prompts < 2) return undefined
  const read = async (path: string): Promise<string | null> => $.fs.read(`${dir.replace(/\/$/, '')}/.claude/mm-hooks/${path}`).then(String, () => null)
  if ((await read('token')) === null) return undefined
  const sid = String(await $.session.id())
  if (namesClient((await read(`state/declarations/${sid}.json`)) ?? '')) return undefined
  if (await currentFor($, await threadKey($))) return undefined
  await setSess($, { serverTold: true })
  return SERVER_CLIENT_ONLY
}
