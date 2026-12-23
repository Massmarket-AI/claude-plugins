// (0.7.136) How many threads may work at once on this computer, and how many more the bridge may start or wake now.
// Pure, with no `$`: register.tsx reads the computer, the app and the plan, asks this file, and does what it says.
//
// ⛔ Rob, 2026-12-15 ~9:40 AM ET: "One thing I just realized is some of the team members' machines can't run that many things at
// one time. The resources available on the machine need to determine how much we're building at one time, and it should be
// controlled as well as possible. Remote control should only be turned on when something is needed from that team member on that
// thread. We need to be very careful about how many threads we're running in parallel so their machines don't crash. That's
// something that is probably pretty important that I hadn't talked about. We need to keep their plan limits and, for Anthropic,
// their resources on the machine in mind as we plan out the day for their resources."
//
// ⛔ THE NUMBERS ARE CLAUDE'S (2026-12-15), not Rob's words, logged in ops.decision_log. Why each:
//   - The cap by installed memory (CAP_STEPS): under 16 GB 2, 16 GB 3, 32 GB 5, 48 GB or more 8. A thread mid-turn holds its
//     engine (520 MiB idle, measured 2026-11-28, RC_PER_THREAD) plus its tools: node, python, a browser tab or a build, often
//     1 to 2 GB more. macOS, the desktop app and a browser keep about 6 to 8 GB of a 16 GB machine. So 16 GB has room for 3
//     working threads, 8 GB for 2 (one the person types in, one the bridge wakes), and 48 GB for 8, half the 16 threads the
//     app itself keeps loaded there (`appLiveCap`). Each step is read a little under its size (15, 30 and 45 GiB), since Linux
//     and Windows report a 16 GB machine as 15.5 or so.
//   - Memory pressure takes one off (warning) or drops the cap to 1 (critical): on a Mac the kernel's own level
//     (`kern.memorystatus_vm_pressure_level`: 1 normal, 2 warning, 4 critical); elsewhere, available memory under the
//     reserve Remote Control keeps (`rcReserve`, the larger of 2 GB or 15%) is a warning, and under half of it critical.
//   - Load does the same: the 5-minute load average at 2 a core or more is a warning, 4 a core critical. Rob's Mac on
//     2026-12-04, the day it slowed to a crawl, read 85 on 16 cores (5.3 a core); on 2026-12-15 it read 14 (0.9 a core).
//   - The cap is read again every LOAD_EVERY_MS (3 minutes). A lower cap takes effect at once; a higher one only once
//     CAP_AGREE readings in a row agree, so a moment of free memory never lets a burst of threads in.
//   - The plan tier (health.ts `tierOf`, usage-tier.mjs's numbers) sizes it too: conserve halves it (rounded up), save makes it
//     1. A thread the bridge wakes re-reads its whole context, so at save one automatic turn at a time is all a plan can spare.
//   - What counts as working: every thread the app says is mid-turn (`isRunning`), the person's own included, since the
//     machine carries them all; and what the bridge has set going since that list was read (an update claimed or sent, a
//     kickoff handed out). The bridge never stops the person's own threads: the cap only holds back what it starts or wakes.
//   - Over the cap nothing new starts; what waits goes in pin order, due first, and is never dropped: an update held back is
//     not on record, so it is chosen again on the next tick.

import type { Tier } from './health'
import { rcReserve } from './rc'
import type { MemRead } from './rc'

const GIB = 2 ** 30

/** How hard this computer is working, from memory and load. */
export type LoadLevel = 'normal' | 'warning' | 'critical'

/**
 * One reading of this computer: its memory (`MemRead`), a Mac's own memory pressure level (`kernel`: 1 normal, 2 warning, 4
 * critical), the 5-minute load average (`load`) and how many cores share it (`cores`). Each is left out when it could not be read.
 */
export type LoadRead = MemRead & { kernel?: number; load?: number; cores?: number; diskTotal?: number; diskFree?: number }

/** (0.7.136) The cap by installed memory, largest first: the first step the computer's total reaches is its cap. */
export const CAP_STEPS: ReadonlyArray<{ from: number; cap: number; words: string }> = [
  { from: 45 * GIB, cap: 8, words: '48 GB or more' },
  { from: 30 * GIB, cap: 5, words: '32 GB' },
  { from: 15 * GIB, cap: 3, words: '16 GB' },
  { from: 0, cap: 2, words: 'under 16 GB' },
]

/** (0.7.136) The cap while no reading of the computer's total has worked yet: the smallest step's. */
export const CAP_UNREAD = 2
/** (0.7.136) How often the computer is read again. */
export const LOAD_EVERY_MS = 3 * 60_000
/** (0.7.136) Readings in a row that must agree before a higher cap takes effect (a lower one takes effect at once). */
export const CAP_AGREE = 2
/** (0.7.136) The 5-minute load average a core at which the computer counts as busy (a warning), and as overloaded (critical). */
export const LOAD_WARN_PER_CORE = 2
export const LOAD_CRITICAL_PER_CORE = 4

/** (0.7.136) The cap by installed memory alone. */
export function baseCap(total: number): number {
  for (const s of CAP_STEPS) if (total >= s.from) return s.cap
  return CAP_UNREAD
}

const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

/** (0.7.136) Memory's level: a Mac's kernel level where it was read, else available memory against the reserve. Null: neither read. */
export function memoryLevel(r: LoadRead): LoadLevel | null {
  if (r.kernel === 4) return 'critical'
  if (r.kernel === 2) return 'warning'
  if (r.kernel === 1) return 'normal'
  if (!finite(r.available) || !finite(r.total) || !(r.total > 0) || r.available < 0) return null
  const reserve = rcReserve(r.total)
  if (r.available < reserve / 2) return 'critical'
  if (r.available < reserve) return 'warning'
  return 'normal'
}

/** (0.7.136) The 5-minute load average a core, or null when either was not read. */
export const perCore = (r: LoadRead): number | null => (finite(r.load) && r.load >= 0 && finite(r.cores) && r.cores >= 1 ? r.load / r.cores : null)

/** (0.7.136) Load's level, or null when it was not read. */
export function loadLevel(r: LoadRead): LoadLevel | null {
  const p = perCore(r)
  if (p === null) return null
  return p >= LOAD_CRITICAL_PER_CORE ? 'critical' : p >= LOAD_WARN_PER_CORE ? 'warning' : 'normal'
}

const RANK: Readonly<Record<LoadLevel, number>> = { normal: 0, warning: 1, critical: 2 }

/** (0.7.136) The worse of memory's level and load's; normal when neither was read. */
export function levelOf(r: LoadRead): LoadLevel {
  const levels = [memoryLevel(r), loadLevel(r)].filter((l): l is LoadLevel => l !== null)
  return levels.reduce<LoadLevel>((a, b) => (RANK[b] > RANK[a] ? b : a), 'normal')
}

/** (0.7.136) The cap a level leaves of the base: one fewer at a warning (never under 1), 1 at critical. */
export const capAt = (base: number, level: LoadLevel): number => (level === 'critical' ? 1 : level === 'warning' ? Math.max(1, base - 1) : base)

/** (0.7.136) The cap from one reading, or null when the computer's total memory could not be read. */
export function capOf(r: LoadRead): { cap: number; base: number; level: LoadLevel } | null {
  if (!finite(r.total) || !(r.total > 0)) return null
  const base = baseCap(r.total)
  const level = levelOf(r)
  return { cap: capAt(base, level), base, level }
}

/**
 * (0.7.136) What the bridge keeps (`mm.load`): the cap in force (`cap`), what the last reading said (`base`, `level`, and the
 * reading itself), when it was read, and whether it worked (`read`). `cand` and `agree`: a higher cap waiting for CAP_AGREE readings
 * in a row. `tier` and its figures: the plan's, read at the same time.
 */
export type CapHeld = {
  cap: number
  base: number
  level: LoadLevel
  at: number
  read: boolean
  total?: number
  available?: number
  kernel?: number
  load?: number
  cores?: number
  /** (0.7.148) The disk's size and what is free on it (room.ts `readDisk`). */
  diskTotal?: number
  diskFree?: number
  /** (0.7.148) This reading's `at` once it went to OW and the reaper ran with it (room.ts `roomPass`): each reading once. */
  sent?: number
  cand?: number
  agree?: number
  tier?: Tier
  five?: number
  week?: number
}

/**
 * (0.7.136) The cap in force after this reading, given what the last held. A lower cap (or the same) takes effect at once; a higher
 * one only when CAP_AGREE readings in a row give it. A reading whose total could not be read keeps the cap held, CAP_UNREAD with none.
 */
export function capSettle(held: CapHeld | null, r: LoadRead, now: number): CapHeld {
  const got = capOf(r)
  const seen = {
    ...(finite(r.total) ? { total: r.total } : {}),
    ...(finite(r.available) ? { available: r.available } : {}),
    ...(finite(r.kernel) ? { kernel: r.kernel } : {}),
    ...(finite(r.load) ? { load: r.load } : {}),
    ...(finite(r.cores) ? { cores: r.cores } : {}),
    ...(finite(r.diskTotal) ? { diskTotal: r.diskTotal } : {}),
    ...(finite(r.diskFree) ? { diskFree: r.diskFree } : {}),
  }
  if (!got) return held ? { cap: held.cap, base: held.base, level: held.level, at: now, read: false, ...seen } : { cap: CAP_UNREAD, base: CAP_UNREAD, level: 'normal', at: now, read: false, ...seen }
  if (!held || got.cap <= held.cap) return { ...got, at: now, read: true, ...seen }
  const agree = held.cand === got.cap ? (held.agree ?? 1) + 1 : 1
  if (agree >= CAP_AGREE) return { ...got, at: now, read: true, ...seen }
  return { cap: held.cap, base: got.base, level: got.level, at: now, read: true, cand: got.cap, agree, ...seen }
}

/** (0.7.136) A held cap from the store, or null when it is not one. */
export function capHeldOf(v: unknown): CapHeld | null {
  const h = v as Partial<CapHeld> | null | undefined
  if (!h || typeof h !== 'object' || !Number.isInteger(h.cap) || (h.cap as number) < 1 || !Number.isInteger(h.base) || typeof h.at !== 'number') return null
  const level: LoadLevel = h.level === 'warning' || h.level === 'critical' ? h.level : 'normal'
  const tier: Tier | undefined = h.tier === 'normal' || h.tier === 'conserve' || h.tier === 'save' ? h.tier : undefined
  const pick = (k: 'total' | 'available' | 'kernel' | 'load' | 'cores' | 'diskTotal' | 'diskFree' | 'sent' | 'five' | 'week') => (finite(h[k]) ? { [k]: h[k] as number } : {})
  return {
    cap: h.cap as number,
    base: h.base as number,
    level,
    at: h.at,
    read: h.read !== false,
    ...pick('total'),
    ...pick('available'),
    ...pick('kernel'),
    ...pick('load'),
    ...pick('cores'),
    ...pick('diskTotal'),
    ...pick('diskFree'),
    ...pick('sent'),
    ...(Number.isInteger(h.cand) ? { cand: h.cand as number, agree: finite(h.agree) ? h.agree : 1 } : {}),
    ...(tier ? { tier } : {}),
    ...pick('five'),
    ...pick('week'),
  }
}

/** (0.7.136) The cap the plan's tier leaves: all of it at normal, half (rounded up) at conserve, 1 at save. */
export const tierCap = (cap: number, tier: Tier | undefined): number => (tier === 'save' ? 1 : tier === 'conserve' ? Math.max(1, Math.ceil(cap / 2)) : Math.max(1, cap))

/** (0.7.136) The number in force: the machine's cap, sized by the plan's tier. */
export const wakeCap = (h: CapHeld): number => tierCap(h.cap, h.tier)

// ⛔ (0.7.137, Rob 2026-12-15 ~11:30 AM ET, when 0.7.136's cap held his own Mac at 7 with 12 working: "For me, I've got the server,
// so chips should load to the machine that shows up in my Claude app here, or load to the server but show up in my Claude here when
// we're at a limit. I should still be seeing everything." ... "I don't need to be throttled" ... "clear the thing that's limiting me")
// The founder's computer (the sync's feed says `founder`) has no cap: its memory size, its load and the plan's tier hold nothing there
// (`founderCap`). One guard stays, Claude's and not his words: at macOS's critical memory level (kernel 4, where macOS starts closing
// apps) the bridge wakes one thread at a time until it eases. His Mac has 48 GB, not the 128 he counted on, and the 12-04 crawl began
// with one more thread at swap. Sending new threads to mm-hel1 while this computer is busy is the next step, not this one: a thread the
// desktop app runs over SSH shows in its sidebar, but no mod runs inside it, so that thread would have no mm tool, no package card and
// no pins of its own (code.claude.com/docs/en/plugins/mods/overview.md, "where mods run"). A teammate's computer keeps 0.7.136's cap.

/** (0.7.137) No cap: the founder's computer, below macOS's critical memory level. */
export const NO_CAP = Number.POSITIVE_INFINITY

/** (0.7.137) The founder's number: no cap, except one at a time while memory is critical. */
export const founderCap = (h: CapHeld): number => (memoryLevel(h) === 'critical' ? 1 : NO_CAP)

/** (0.7.137) The number in force on this computer: the founder's (`founderCap`) or a teammate's (`wakeCap`). */
export const capFor = (h: CapHeld, founder: boolean): number => (founder ? founderCap(h) : wakeCap(h))

/**
 * (0.7.136) How many more threads the bridge may start or wake now: the cap less every thread working (`working`, the app's
 * mid-turn threads) and every one it has set going since that list was read (`coming`: a thread's id, or a mark for a start whose
 * thread has no id yet). One thread counted in both counts once. Never below 0.
 */
export function wakeRoom(cap: number, working: Iterable<string>, coming: Iterable<string>): number {
  const all = new Set<string>([...working, ...coming])
  return Math.max(0, cap - all.size)
}

/** (0.7.136) A Mac's pressure level, 5-minute load and cores, from `sysctl kern.memorystatus_vm_pressure_level vm.loadavg hw.ncpu` (named lines). */
export function loadOfMac(text: string): Pick<LoadRead, 'kernel' | 'load' | 'cores'> {
  const out: Pick<LoadRead, 'kernel' | 'load' | 'cores'> = {}
  const s = String(text)
  const kernel = /^kern\.memorystatus_vm_pressure_level:\s*(\d+)\s*$/m.exec(s)
  if (kernel) out.kernel = Number(kernel[1])
  const load = /^vm\.loadavg:\s*\{\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\}\s*$/m.exec(s)
  if (load && Number.isFinite(Number(load[2]))) out.load = Number(load[2])
  const cores = /^hw\.ncpu:\s*(\d+)\s*$/m.exec(s)
  if (cores && Number(cores[1]) >= 1) out.cores = Number(cores[1])
  return out
}

/** (0.7.136) A Linux computer's 5-minute load and cores, from /proc/loadavg and /proc/cpuinfo. Either text may be ''. */
export function loadOfLinux(loadavg: string, cpuinfo: string): Pick<LoadRead, 'load' | 'cores'> {
  const out: Pick<LoadRead, 'load' | 'cores'> = {}
  const m = /^\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)/.exec(String(loadavg))
  if (m && Number.isFinite(Number(m[2]))) out.load = Number(m[2])
  const cores = (String(cpuinfo).match(/^processor\s*:/gm) ?? []).length
  if (cores >= 1) out.cores = cores
  return out
}

const LEVEL_WORDS: Readonly<Record<LoadLevel, string>> = { normal: 'normal', warning: 'under pressure', critical: 'critical' }

/** (0.7.136) Why the cap is what it is, in words: the computer's memory and its step, memory and load now, and the plan's tier. */
export function capWhy(h: CapHeld): string {
  const parts: string[] = []
  if (finite(h.total)) parts.push(`${Math.round(h.total / GIB)} GB of memory: ${h.base} at once`)
  else parts.push(`memory size not read: ${h.cap} at once until it is`)
  const mem = memoryLevel(h)
  if (mem !== null) parts.push(`memory ${LEVEL_WORDS[mem]}${mem === 'critical' ? ': 1' : mem === 'warning' ? ': one fewer' : ''}`)
  const p = perCore(h)
  if (p !== null) {
    const l = loadLevel(h) as LoadLevel
    parts.push(`load ${p.toFixed(1)} a core${l === 'critical' ? ': 1' : l === 'warning' ? ': one fewer' : ''}`)
  }
  if (h.cand !== undefined) parts.push(`${h.cand} once the next reading agrees`)
  if (h.tier && h.tier !== 'normal') parts.push(`plan ${h.tier}${finite(h.five) ? ` (5-hour ${Math.round(h.five)}%, weekly ${Math.round(h.week ?? 0)}%)` : ''}: ${h.tier === 'save' ? '1' : 'half'}`)
  else if (h.tier === 'normal') parts.push('plan normal')
  if (!h.read) parts.push('the last reading did not work, so the cap held is kept')
  return parts.join(' · ')
}

/** (0.7.137) Why the founder's computer has the number it has: its memory, memory and load now. No step and no plan tier. */
export function founderWhy(h: CapHeld): string {
  const parts: string[] = ["the founder's computer"]
  if (finite(h.total)) parts.push(`${Math.round(h.total / GIB)} GB of memory`)
  const mem = memoryLevel(h)
  if (mem !== null) parts.push(`memory ${LEVEL_WORDS[mem]}${mem === 'critical' ? ': 1 until it eases' : ''}`)
  const p = perCore(h)
  if (p !== null) parts.push(`load ${p.toFixed(1)} a core`)
  if (!h.read) parts.push('the last reading did not work')
  return parts.join(' · ')
}

/** (0.7.136) The /mm status line: the number in force, why, how many work now, and what happens over it. (0.7.137) `founder`: no cap. */
export function capLine(h: CapHeld | null, working: number | null, founder = false): string {
  if (!h) return 'threads at once: not read yet on this computer'
  const now = working === null ? 'working now not counted yet' : `${working} working now`
  if (founder) {
    const n = founderCap(h)
    return n === NO_CAP
      ? `threads at once: no cap on this computer (${founderWhy(h)}) · ${now} · only macOS's critical memory level holds what the bridge starts or wakes`
      : `threads at once: ${n} on this computer while memory is critical (${founderWhy(h)}) · ${now} · over it the bridge starts and wakes nothing; what waits goes in pin order, soonest due first, and none of it is dropped`
  }
  const n = wakeCap(h)
  return `threads at once: ${n} on this computer (${capWhy(h)}) · ${now} · over it the bridge starts and wakes nothing; what waits goes in pin order, soonest due first, and none of it is dropped`
}

// ---------------------------------------------------------------- (0.7.143) chip routing: the person's computer or mm-hel1

// ⛔ (0.7.143; Rob, 2026-12-15: "build the chip routing", the design's section 7: "the bridge should manage the load to start chips
// that'll open up in the right place to let people move as fast as they need to" · "I wonder if it's going to end up slowing down the
// server too much, having them all on it. They've got their machines too.") Where a new client thread opens:
//   1. The person's own computer, by default.
//   2. The server (mm-hel1) when the work is long-running (a build run) or the person's computer is short (memory at warning or
//      worse, or no room under its cap), AND the server has room.
//   3. ⛔ Never the server when it has under SERVER_MIN_FREE free, a 5-minute load over SERVER_MAX_LOAD, or the person's own account
//      there is over what OW allows it now (SERVER_MINE_MAX when it does not say), nor when its reading is older than SERVER_FRESH_MS or missing: then the
//      person's computer, saying "server full". These numbers are the design's (Claude's, approved by Rob's go to build it).
//   4. Only with an SSH connection to it saved in the person's app (`sshConfigs`), and never from a satellite.
// The reading reaches the bridge in the feed (`server_room`, written by a timer on mm-hel1 through OW): the bridge itself never
// logs in to the server (no ssh among the programs it runs: bridge-heavy-runs.test.mjs). Pure.

/** (0.7.143) The server's room, as the feed carries it: when read, free memory and the 5-minute load, and the person's own use. */
export type ServerRoom = { at: number; free: number; load: number; mine?: number; mineMax?: number; cores?: number }
export const SERVER_MIN_FREE = 8 * GIB
export const SERVER_MAX_LOAD = 16
/**
 * ⛔ (0.7.148) With the server's cores in the feed (`cores`, OW from 0.7.148's day): room while its 5-minute load is under this a
 * core, in place of SERVER_MAX_LOAD. mm-hel1 has 20 cores and runs CI in bursts: on 2026-12-18 its load was 24 to 54 with 45 GB
 * free, and the fixed 16 would never pick it. An OW that sends no `cores`: SERVER_MAX_LOAD, as before. Claude's number, not Rob's words.
 */
export const SERVER_MAX_PER_CORE = 2
/**
 * The most the person's own account there may use for one more thread. (0.7.158, Rob 2026-12-22: "I'm okay with, if one team man's demand
 * grows beyond their fair share, that other team member's accounts being flexible on giving up some of their space if they're not needing
 * it at the time") OW sends it with each reading (`mine_max_bytes`): more than this while the server has room to lend. This is the number
 * for an OW that sends none.
 */
export const SERVER_MINE_MAX = 6 * GIB
/** (0.7.143) A reading older than this says nothing about the server now. */
export const SERVER_FRESH_MS = 5 * 60_000

/** (0.7.143) The feed's `server_room` ({ at, free_bytes, load5, mine_bytes?, (0.7.148) cores?, (0.7.158) mine_max_bytes? }), or null when it is not one. */
export function serverRoomOf(v: unknown): ServerRoom | null {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null
  const r = v as { at?: unknown; free_bytes?: unknown; load5?: unknown; mine_bytes?: unknown; mine_max_bytes?: unknown; cores?: unknown }
  const at = typeof r.at === 'number' ? r.at : typeof r.at === 'string' ? Date.parse(r.at) : NaN
  if (!finite(at) || !finite(r.free_bytes) || r.free_bytes < 0 || !finite(r.load5) || r.load5 < 0) return null
  return { at, free: r.free_bytes, load: r.load5, ...(finite(r.mine_bytes) && r.mine_bytes >= 0 ? { mine: r.mine_bytes } : {}), ...(finite(r.mine_max_bytes) && r.mine_max_bytes > 0 ? { mineMax: r.mine_max_bytes } : {}), ...(Number.isInteger(r.cores) && (r.cores as number) >= 1 ? { cores: r.cores as number } : {}) }
}

/** (0.7.143) Whether the server has room for one more thread now, and why not in words. */
export function serverRoomNow(r: ServerRoom | null, now: number): { ok: boolean; why: string } {
  if (!r) return { ok: false, why: 'server full: no reading of the server' }
  if (!(now - r.at < SERVER_FRESH_MS) || r.at - now > SERVER_FRESH_MS) return { ok: false, why: 'server full: its last reading is too old' }
  if (r.free < SERVER_MIN_FREE) return { ok: false, why: `server full: ${Math.round(r.free / GIB)} GB free, under ${SERVER_MIN_FREE / GIB}` }
  if (r.cores !== undefined ? r.load / r.cores >= SERVER_MAX_PER_CORE : r.load > SERVER_MAX_LOAD) return { ok: false, why: r.cores !== undefined ? `server full: load ${r.load.toFixed(1)} on ${r.cores} cores, ${SERVER_MAX_PER_CORE} a core or more` : `server full: load ${r.load.toFixed(1)}, over ${SERVER_MAX_LOAD}` }
  const mineMax = r.mineMax ?? SERVER_MINE_MAX
  if (r.mine !== undefined && r.mine > mineMax) return { ok: false, why: `server full: your account uses ${(r.mine / GIB).toFixed(1)} GB there, over ${Math.round(mineMax / GIB)}` }
  return { ok: true, why: `server has room: ${Math.round(r.free / GIB)} GB free, load ${r.load.toFixed(1)}` }
}

/** (0.7.143) Where a new client thread opens: `here` (the person's computer) or `server`, and why. `host`: the saved connection's name, or null. */
export function routeFor(o: { long: boolean; short: boolean; server: ServerRoom | null; now: number; host: string | null }): { where: 'here' | 'server'; why: string } {
  if (!o.long && !o.short) return { where: 'here', why: 'your computer has room' }
  if (!o.host) return { where: 'here', why: 'no SSH connection to the server saved in your app' }
  const room = serverRoomNow(o.server, o.now)
  if (!room.ok) return { where: 'here', why: room.why }
  return { where: 'server', why: `${o.long ? 'long-running work' : 'your computer is short'}; ${room.why}` }
}

/** (0.7.148) A disk with less free than this is short. Claude's number (brief-resource-feed 2026-12-18), not Rob's words. */
export const DISK_LOW_BYTES = 20 * GIB

/**
 * (0.7.143) Whether this computer is short for one more thread. ⛔ (0.7.148, BR-6) From its reading: the load level at warning or
 * worse, memory at warning or worse, or the disk under DISK_LOW_BYTES; and no room under its cap (`room <= 0`), which on the
 * founder's computer (no cap, `NO_CAP`) comes only with critical memory, so his computer is short by its reading alone. Rob,
 * 2026-12-15: "load to the server but show up in my Claude here when we're at a limit". His cap stays NO_CAP: only where a new
 * thread opens changes (`routeFor`).
 */
export const computerShort = (h: CapHeld | null, room: number): boolean => {
  if (room <= 0) return true
  if (h === null) return false
  const bad = (l: LoadLevel | null): boolean => l === 'warning' || l === 'critical'
  return bad(loadLevel(h)) || bad(memoryLevel(h)) || (finite(h.diskFree) && h.diskFree < DISK_LOW_BYTES)
}
