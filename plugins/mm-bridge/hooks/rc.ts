// (0.7.87, 0.7.91) Remote Control on the pinned threads: how many threads this computer can hold with it, and which ones.
// Pure, with no `$`: register.tsx (`rcFollowsPin`) reads the computer and the app, asks this file what to do, and does it.
//
// ⛔ (Rob, 2026-11-27: "we dont want all pins to have remote control since that slows the mac down too much" and "my main concern
// is computer memory, it would be best if it kept a monitor on memory and 10 was flexible based on the machine"; 2026-11-28: "it
// should hold as many as need the team member but only have remote control on for the most recently used up to i think a number
// based on availbable memory on the device") Pins have no limit. The desktop app never unloads a thread that has Remote Control
// on, so Remote Control follows the pin on the N most recently used pinned threads only, N worked out each pass from this
// computer's memory (`rcNumber`):
//   available   the memory the OS can give now. A Mac: (free + inactive + speculative pages) x the page size, from `vm_stat`
//               (Node's os.freemem() under-counts there). Elsewhere what os.freemem() reads: Linux MemAvailable, Windows
//               FreePhysicalMemory.
//   reserve     the larger of 2 GB or 15% of the computer's memory.
//   per_thread  the measured memory of one desktop thread kept live with Remote Control on (RC_PER_THREAD).
//   N = max(1, floor((available - reserve) / per_thread)); a new N takes effect only when 2 passes in a row agree (`rcSettle`).
// A computer whose memory cannot be read keeps the last N, and 1 where it has none yet.
//
// ⛔ (0.7.111, Rob 2026-12-06: "Yes, add it", to a ceiling of 10 on his 48 GB Mac) N is never more than `rcCeiling`: 5 in 8 of the
// threads the desktop app itself keeps loaded, max(6, total memory / 3 GB) (`appLiveCap`, 16 on a 48 GB Mac, measured
// `[CliGovernor] at cap=16`). The app can never unload a thread with Remote Control on, so with more on than it keeps loaded its
// memory governor can unload nothing; right after a restart the memory number alone allowed 26. Worked out from the total the
// reading already has: no new read, no hook and no process, and it can only switch Remote Control off.

import { isHub } from './hub-name'

/** A reading of this computer's memory in bytes: what the OS can give now, and the computer's total. Each is left out when it could not be read. */
export type MemRead = { available?: number; total?: number }
/** What N is and what it was worked out from (`mm.rccap`): `cand` and `agree`, a different N waiting for a second pass to agree; `read`, the last pass could read memory. */
export type RcHeld = { n: number; cand?: number; agree?: number; at: number; read: boolean; available?: number; reserve?: number; total?: number }

const MIB = 2 ** 20
const GIB = 2 ** 30

/**
 * (0.7.91) The measured memory of one desktop thread kept live with Remote Control on: 520 MiB. Measured 2026-11-28 on a 48 GB Mac
 * with `ps -axo rss`: the desktop app's session processes (`claude --output-format stream-json`), 28 of them, resident size min 446,
 * median 516, max 801 MiB; the 21 idle ones (under 1% CPU) min 458, median 515, max 615 MiB. Change it only by measuring again.
 */
export const RC_PER_THREAD = 520 * MIB
/** (0.7.91) The least memory kept for everything else, and the share of the computer's memory kept when that is more. */
export const RC_RESERVE_FLOOR = 2 * GIB
export const RC_RESERVE_SHARE = 0.15
/** (0.7.91) Passes in a row that must agree before a new N takes effect. */
export const RC_AGREE = 2

/**
 * (0.7.87) A thread on record that the bridge saw with Remote Control on no longer ago than this, and now sees off while
 * the thread is in use (running, or used since): the person switched it off. Seen off any other way, it dropped.
 */
export const RC_SEEN_MS = 3 * 60_000

/** (0.7.91) The memory kept for everything else. */
export const rcReserve = (total: number): number => Math.max(RC_RESERVE_FLOOR, Math.floor(total * RC_RESERVE_SHARE))

/** (0.7.111, first in 0.7.87) Of the threads the app keeps loaded (`appLiveCap`), at most this share keep Remote Control, so its governor can still unload the rest. */
export const RC_APP_SHARE = 5 / 8

/** (0.7.111, first in 0.7.87) The threads the desktop app keeps loaded, as its memory governor counts them: max(6, total / 3 GB). 16 on a 48 GB Mac. */
export const appLiveCap = (total: number): number => Math.max(6, Math.floor(total / (3 * GIB)))

/** (0.7.111) The most threads that keep Remote Control on a computer of this size: RC_APP_SHARE of `appLiveCap`, rounded. 10 on 48 GB, 4 on 16 GB, 13 on 64 GB. */
export const rcCeiling = (total: number): number => Math.max(1, Math.round(appLiveCap(total) * RC_APP_SHARE))

/** (0.7.91) The number memory alone allows: max(1, floor((available - reserve) / RC_PER_THREAD)). */
export const rcMemoryN = (available: number, reserve: number): number => Math.max(1, Math.floor((available - reserve) / RC_PER_THREAD))

/** (0.7.91, 0.7.111) N from one reading: the number memory allows (`rcMemoryN`), never more than `rcCeiling`; null with no usable reading. */
export function rcNumber(m: MemRead): { n: number; available: number; reserve: number; total: number } | null {
  const { available, total } = m
  if (typeof available !== 'number' || typeof total !== 'number' || !Number.isFinite(available) || !Number.isFinite(total) || available < 0 || !(total > 0)) return null
  const reserve = rcReserve(total)
  return { n: Math.min(rcMemoryN(available, reserve), rcCeiling(total)), available, reserve, total }
}

/**
 * (0.7.91) The N in force, given what the last pass held (`mm.rccap`) and this pass's reading. The first reading is taken at once;
 * after that a different N takes effect only when RC_AGREE passes in a row give it (any other reading in between starts the count
 * again). A pass that could not read memory keeps the N held (1 where none is). `write` is the record to store, or null when
 * nothing /mm status says has changed.
 */
export function rcSettle(held: RcHeld | null, m: MemRead, now: number): { n: number; write: RcHeld | null } {
  const got = rcNumber(m)
  const mem = got ? { available: got.available, reserve: got.reserve, total: got.total } : {}
  let next: RcHeld
  if (!got) next = { n: held ? held.n : 1, at: now, read: false, ...(held?.available !== undefined ? { available: held.available, reserve: held.reserve, total: held.total } : {}) }
  else if (!held || got.n === held.n) next = { n: held ? held.n : got.n, at: now, read: true, ...mem }
  else {
    const agree = held.cand === got.n ? (held.agree ?? 1) + 1 : 1
    next = agree >= RC_AGREE ? { n: got.n, at: now, read: true, ...mem } : { n: held.n, cand: got.n, agree, at: now, read: true, ...mem }
  }
  // the time and the memory move every pass; the record is written only when what /mm status says changed
  const same = held && held.n === next.n && held.cand === next.cand && held.read === next.read && Math.round((held.available ?? -1) / GIB) === Math.round((next.available ?? -1) / GIB) && held.total === next.total
  return { n: next.n, write: same ? null : next }
}

/** (0.7.91) A held N from the store, or null when it is not one (an older version's `cap` record is none). */
export function heldOf(v: unknown): RcHeld | null {
  const h = v as Partial<RcHeld> | null | undefined
  if (!h || typeof h !== 'object' || !Number.isInteger(h.n) || (h.n as number) < 1 || typeof h.at !== 'number') return null
  const num = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) ? x : undefined)
  return {
    n: h.n as number, at: h.at, read: h.read !== false,
    ...(Number.isInteger(h.cand) ? { cand: h.cand as number, agree: num(h.agree) ?? 1 } : {}),
    ...(num(h.available) !== undefined ? { available: num(h.available) as number } : {}),
    ...(num(h.reserve) !== undefined ? { reserve: num(h.reserve) as number } : {}),
    ...(num(h.total) !== undefined ? { total: num(h.total) as number } : {}),
  }
}

const KB = 1024

/**
 * (0.7.91) A Mac's memory from `vm_stat` and `sysctl -n hw.memsize` (their two outputs): what the OS can give now is (free +
 * inactive + speculative pages) x the page size on vm_stat's first line, and the total is hw.memsize.
 */
export function memOfMac(vmStat: string, memsize: string): MemRead {
  const out: MemRead = {}
  const total = Number(String(memsize).trim())
  if (Number.isFinite(total) && total > 0) out.total = total
  const text = String(vmStat)
  const size = /page size of (\d+) bytes/.exec(text)
  if (size) {
    const pages = ['free', 'inactive', 'speculative'].map(name => new RegExp(`^Pages ${name}:\\s+(\\d+)\\.?\\s*$`, 'm').exec(text))
    if (pages.every(m => m)) out.available = pages.reduce((a, m) => a + Number((m as RegExpExecArray)[1]), 0) * Number(size[1])
  }
  return out
}

/** (0.7.91) A Linux computer's memory from /proc/meminfo: MemTotal, and MemAvailable (what os.freemem() reads there). */
export function memOfMeminfo(text: string): MemRead {
  const kb = (name: string): number | undefined => {
    const m = new RegExp(`^${name}:\\s*(\\d+)\\s*kB`, 'm').exec(String(text))
    return m ? Number(m[1]) * KB : undefined
  }
  const total = kb('MemTotal')
  const available = kb('MemAvailable')
  return { ...(total && total > 0 ? { total } : {}), ...(available !== undefined ? { available } : {}) }
}

/** (0.7.91) A Windows computer's memory from Win32_OperatingSystem: `<TotalVisibleMemorySize> <FreePhysicalMemory>`, both in KB (what os.freemem() reads there). */
export function memOfWindows(stdout: string): MemRead {
  const m = /(\d+)\s+(\d+)/.exec(String(stdout))
  if (!m) return {}
  const total = Number(m[1]) * KB
  const available = Number(m[2]) * KB
  return total > 0 ? { total, available } : {}
}

/**
 * (0.5.19) The threads whose Remote Control the bridge switched on (`mm.rc`): when it did. (0.7.87) `seen`, the last pass that
 * saw it on, `act`, the thread's last activity then, and `by`, the bridge process that saw it (a restart of the app starts new
 * ones); `dropped`, when a pass first saw it off since the bridge switched it on; `person`, the bridge saw the person switch
 * it off. (0.7.92) `kept`, a switch-on the app did not carry out yet but keeps for the thread's next turn (an unloaded thread):
 * off meanwhile is not a drop, so when the app carries it out the thread is still the bridge's, never the person's.
 * (0.7.104) `app`, Remote Control the app's own default turned on ("Connect new sessions to Remote Control", read while it is
 * on): the bridge did not switch it on, but it is the bridge's to switch off like its own, since the person never chose it.
 * (0.7.156) `phone`, the app said its Remote Control was started from the person's phone and cannot be switched off: it keeps a place.
 * `needed`, the last pass that saw the thread need the person (`RcView.need`).
 */
export type RcEntry = { at: number; seen?: number; act?: string; by?: string; dropped?: number; person?: true; title?: string; kept?: true; app?: true; phone?: true; needed?: number }

/**
 * (0.7.156) A thread that is not pinned and needed the person keeps its place, by its last use, for this long after: they may be
 * answering it from their phone, and would lose it in the middle of its reply.
 */
export const RC_NEEDED_MS = 30 * 60_000

/**
 * ⛔ (0.7.165) A thread with Remote Control on keeps its place before others of the same rank for this long after it was switched on
 * and after its last use. Up to 0.7.164 equal threads ranked by newest use alone, so each thread that ran took the place of one that
 * had just finished: on Rob's Mac on 2026-12-23, 136 links ended by 2:06 PM, 55 of them within 130 seconds, one while he had that
 * thread open on his phone. Fifteen minutes is Claude's number. A thread that needs the person more still takes the place at once.
 */
export const RC_HOLD_MS = 15 * 60_000

/** (0.7.156) The app's refusal of a switch-off for Remote Control the person started on their phone or at claude.ai. */
export const RC_FROM_PHONE = /\bstarted from your phone\b/i

/**
 * (0.7.104) An entry not heard of for this long, for a thread the pass cannot see (not in the app's list, not found by id), comes
 * off the record: on 2026-12-04 Rob's record held 61 threads, 38 of them last seen 28 to 45 days before, and /mm status counted
 * them all. A week, not at once: the app says "not found" of a thread in the person's other Claude profile too.
 */
export const RC_STALE_MS = 7 * 24 * 3_600_000

/** (0.7.104) The last time the bridge knew of an entry's thread: when it switched it on, saw it on, or found it off. */
export function rcLastSign(e: unknown): number {
  const o = e && typeof e === 'object' ? (e as Partial<RcEntry>) : {}
  return Math.max(...[o.at, o.seen, o.dropped].map(v => (typeof v === 'number' && Number.isFinite(v) ? v : 0)))
}

/**
 * (0.7.104) The entries to take off the record: each one whose thread the pass cannot see and that the app answered archived
 * (`gone`), or that the bridge has not heard of for RC_STALE_MS.
 */
export function rcStale(record: Readonly<Record<string, unknown>>, seen: ReadonlySet<string>, gone: ReadonlySet<string>, now: number): string[] {
  return Object.keys(record).filter(sid => !seen.has(sid) && (gone.has(sid) || now - rcLastSign(record[sid]) > RC_STALE_MS))
}

/**
 * (0.7.104) While the app's default is on, the threads with Remote Control on that are not on the record and not running a turn:
 * they go on record as the app's (`app`), so the cap counts them as the bridge's to switch off.
 * ⛔ (0.7.132, Rob 2026-12-14: "The pinning rules basically control what shows up in remote control, but with a limit to keep the
 * machine from running too slow.") No idle wait any more (0.7.104 waited RC_ADOPT_IDLE_MS, 30 minutes, for one used just now): with
 * the app's default on (the setup now, so the app asks no box), every new thread starts with Remote Control, and the bridge only
 * holds the cap if it counts each of them as soon as its turn ends. A thread running a turn is still left alone until it ends.
 */
export function rcAdopt(threads: readonly RcView[], record: Readonly<Record<string, unknown>>): string[] {
  return threads.filter(t => t.on && !t.running && !Object.hasOwn(record, t.sid)).map(t => t.sid)
}
export type RcRecord = Record<string, RcEntry>
/**
 * A thread as the plan reads it: (0.7.87) `running`, the app says a turn is going in it. ⛔ (0.7.119, 12-03 switch fix 8) `low`: a
 * client's thread the bridge pinned whose client has no clock now (nothing on the Needs-you list): it ranks after every other
 * pinned thread, so a pinned lane of the person's own keeps Remote Control before it. ⛔ (0.7.156) `need`: how much it needs the
 * person now (`rcNeedOf`), which ranks before all of that; left out for a thread that does not. `asks`: the app shows it waiting for
 * their input.
 */
export type RcView = { sid: string; pinned: boolean; on: boolean; activity: string; running: boolean; low?: boolean; need?: RcNeed; asks?: boolean; title?: string }
/** (0.7.156) 2: its client is late or due today. 1: it waits on the person, by the app, by its own word, or by its client's place on the Needs-you list. */
export type RcNeed = 1 | 2

/**
 * ⛔ (0.7.156, Rob 2026-12-22, to the team, IT and security thread: "we're good to leave remote control on only in the number of threads
 * manageable (without slowing my computer down or the server), with just the things that need me most having remote control turned
 * on.") How much each thread needs the person. Up to 0.7.155 the pinned threads ranked by last use alone: that day the ten places went
 * mostly to department threads with nothing waiting, while a client 18 hours late and a thread with a question on screen lost theirs.
 * `red` and `needs`: the projects of the clients that are late or due today, and of all that need the person; `projects`: each thread's
 * projects (its pin's and its link's); `waiting`: the threads that said they wait on the person's answer (`mm waiting`).
 */
export function rcNeedOf(
  t: Pick<RcView, 'sid' | 'asks'>,
  by: { red: ReadonlySet<string>; needs: ReadonlySet<string>; projects: ReadonlyMap<string, readonly string[]>; waiting: ReadonlySet<string> },
): RcNeed | undefined {
  const mine = by.projects.get(t.sid) ?? []
  if (mine.some(p => by.red.has(p))) return 2
  return t.asks === true || by.waiting.has(t.sid) || mine.some(p => by.needs.has(p)) ? 1 : undefined
}
/**
 * (0.7.87) What one pass does. `off` and `on` are calls to make, in that order (switching off first frees memory first), `on`
 * most recently used first: the caller leaves out one switch-on from its end for each switch-off that did not happen, so a
 * refused switch-off never leaves more threads on than the cap. `forget` comes off the record; `person` is marked as the
 * person's own switch-off; `seen` is stamped as seen on now; `dropped` is stamped as found off; `top` is every thread Remote
 * Control should be on for, most recently used first (a `low` thread after every other); `held` counts the threads whose Remote Control the bridge did not
 * switch on, which use the cap all the same.
 */
export type RcPlan = { on: string[]; off: string[]; forget: string[]; person: string[]; seen: string[]; dropped: string[]; top: string[]; held: number }
/**
 * (0.7.87) What else the plan reads: `refused`, the threads the app refused or did not answer and that have not been used
 * since (`mm.rcwait`, its activity still theirs); `by`, this bridge process. (0.7.156) `grace`: a thread that is not pinned and
 * needed the person keeps its place for RC_NEEDED_MS after. Left out on a teammate's computer, where a thread loses it once answered.
 */
export type RcPass = { refused: ReadonlySet<string>; by: string; grace?: boolean }

/** Newest first; a thread with no time last. */
const newestFirst = (a: RcView, b: RcView): number => (b.activity || '').localeCompare(a.activity || '')

/** (0.7.165) Remote Control is on and was switched on, or the thread used, within RC_HOLD_MS. */
const rcHolds = (t: RcView, e: RcEntry | undefined, now: number): boolean =>
  t.on && (now - (e?.at ?? 0) < RC_HOLD_MS || now - Date.parse(t.activity) < RC_HOLD_MS)

/**
 * (0.7.87) The pass, decided. Every thread with Remote Control on that the bridge did not switch on (the person's own,
 * pinned or not, and one on record that came back on with no switch-on of the bridge's since it was found off) keeps it and
 * uses one of the `cap` places: it keeps its thread loaded all the same. ⛔ The bridge never switches those off. The rest go
 * to the pinned threads, most recently used first, skipping one the app refused and that has not been used since (most
 * likely unloaded: it would only be refused again) while another can take its place; it takes a place left over:
 *   - in the top: switched on when off, unless the person switched it off while using it (`person`, kept while it stays
 *     pinned): off no more than RC_SEEN_MS after this same bridge process saw it on, with the thread running or used since.
 *     Off any other way it dropped (it went idle, was unloaded, the app restarted, a switch-on still connecting) and is
 *     switched on again;
 *   - past the top, on record: switched off, or, already off, taken off the record (so it gets Remote Control again
 *     once it is back in the top). Not on record: nothing.
 * An unpinned thread on record is switched off, or taken off the record when already off. ⛔ (0.7.156) Unless it needs the person
 * (`need`), or did within RC_NEEDED_MS: then it ranks with the pinned ones. The threads that need the person rank before the rest,
 * late or due today first. Remote Control started from their phone (`phone`) uses a place while it is on: the app switches none off.
 * ⛔ (0.7.165) A thread that is on and needed the person within RC_NEEDED_MS (`lately`) ranks after those that need them now and before
 * the rest, pinned or not: answering a thread must not cost it its place in the middle of its reply. Between threads of the same rank,
 * one that is on keeps its place for RC_HOLD_MS (`rcHolds`), then the most recently used comes first, as before.
 */
export function rcPlan(threads: readonly RcView[], record: Readonly<RcRecord>, cap: number, now: number, pass: RcPass): RcPlan {
  const plan: RcPlan = { on: [], off: [], forget: [], person: [], seen: [], dropped: [], top: [], held: 0 }
  // an entry of the wrong shape (an older version's, a damaged file) is still on record, with nothing else known
  const entry = (sid: string): RcEntry | undefined => {
    if (!Object.hasOwn(record, sid)) return undefined
    const e = record[sid] as unknown
    return e && typeof e === 'object' ? (e as RcEntry) : { at: 0 }
  }
  const candidates: RcView[] = []
  /** (0.7.165) How much each candidate ranks for: `need`, or a half for one on that needed the person lately. */
  const rank = new Map<string, number>()
  for (const t of threads) {
    const e = entry(t.sid)
    // ⛔ (0.7.181, Rob 2026-12-27: "we wont see the side panel unless the mac remote control thread gets our attention") the thread the
    // person keeps on screen for the list is never switched off, whoever switched it on, pinned or not
    if (t.on && isHub(t.title)) {
      plan.held++
      if (e) plan.forget.push(t.sid)
      continue
    }
    if (t.on && (!e || e.person || typeof e.dropped === 'number')) {
      // the person's own Remote Control: it uses a place and is never touched
      plan.held++
      if (e) plan.forget.push(t.sid)
      continue
    }
    if (t.on && e?.phone === true) {
      plan.held++
      continue
    }
    const lately = pass.grace === true && typeof e?.needed === 'number' && now - e.needed <= RC_NEEDED_MS
    if (!t.pinned && !t.need && !(t.on && lately)) {
      if (e && t.on) plan.off.push(t.sid)
      else if (e) plan.forget.push(t.sid)
      continue
    }
    if (e && !t.on) {
      if (e.person) continue
      const watched = typeof e.seen === 'number' && e.by === pass.by && now - e.seen <= RC_SEEN_MS
      const used = t.running || (typeof e.act === 'string' && t.activity !== e.act)
      if (watched && used) {
        plan.person.push(t.sid)
        continue
      }
    }
    rank.set(t.sid, t.need ?? (t.on && lately ? 0.5 : 0))
    candidates.push(t)
  }
  // ⛔ (0.7.119, 12-03 switch fix 8: with 17 pins the Claude build kit lane lost Remote Control to client threads used more recently,
  // and on the phone it looked archived) a pinned lane, or a client's thread with a clock, before a client's thread with none; then
  // most recently used first, as before
  // ⛔ (0.7.156) and before all of it, the threads that need the person, the late ones and those due today first (`rcNeedOf`)
  // ⛔ (0.7.165) and between equals, one that is on and was linked or used in the last RC_HOLD_MS before one that would take its place
  const holds = new Set(candidates.filter(t => rcHolds(t, entry(t.sid), now)).map(t => t.sid))
  const ranked = [...candidates].sort((a, b) =>
    (rank.get(b.sid) ?? 0) - (rank.get(a.sid) ?? 0) || Number(a.low === true) - Number(b.low === true) || Number(holds.has(b.sid)) - Number(holds.has(a.sid)) || newestFirst(a, b))
  const waiting = (t: RcView) => !t.on && pass.refused.has(t.sid)
  const top = new Set<string>()
  let room = Math.max(0, cap - plan.held)
  for (const t of ranked) {
    if (room > 0 && !waiting(t)) {
      top.add(t.sid)
      room--
    }
  }
  for (const t of ranked) {
    if (room > 0 && !top.has(t.sid)) {
      top.add(t.sid)
      room--
    }
  }
  for (const t of ranked) {
    const e = entry(t.sid)
    if (top.has(t.sid)) {
      plan.top.push(t.sid)
      if (t.on) plan.seen.push(t.sid)
      else {
        plan.on.push(t.sid)
        // (0.7.92) a kept switch-on, still off, has not dropped: it never came on
        if (e && typeof e.dropped !== 'number' && !e.kept) plan.dropped.push(t.sid)
      }
    } else if (e && t.on) plan.off.push(t.sid)
    else if (e) plan.forget.push(t.sid)
  }
  // (0.7.91) Switch-offs run least recently used first: when N shrinks, those are the ones that lose Remote Control first (a call limit then cuts the most recent).
  // (0.7.156) A thread that needs the person after every one that does not
  const byId = new Map(threads.map(t => [t.sid, t]))
  plan.off.sort((a, b) => (byId.get(a)?.need ?? 0) - (byId.get(b)?.need ?? 0) || (byId.get(a)?.activity || '').localeCompare(byId.get(b)?.activity || ''))
  return plan
}

/**
 * ⛔ (0.7.136, Rob 2026-12-15 ~9:40 AM ET: "Remote control should only be turned on when something is needed from that team member on
 * that thread.") On a teammate's computer, the threads Remote Control is for: each thread pinned for a client of theirs that needs
 * them now (`needs`, the project ids of the sync's pin report: an ask, a reply package's go, a 📦 delivery, a 🚧 build stop, a 📐
 * scope to review, any clock of theirs), and each thread that declared it waits on their answer (`waiting`, `mm waiting`). A pin
 * with neither (a client thread with no clock, a lane the person pinned themselves) is not one. Once the client is answered it
 * drops out of `needs`, and the pass switches off the Remote Control the bridge or the app's default put on. Rob's own computer keeps
 * his 12-14 rule (every pin, within the cap) and never reads this.
 */
export function rcNeeded(pins: Readonly<Record<string, unknown>>, needs: ReadonlySet<string>, waiting: Iterable<string>): Set<string> {
  const out = new Set<string>(waiting)
  for (const [sid, p] of Object.entries(pins)) {
    const pid = p && typeof p === 'object' ? (p as { projectId?: unknown }).projectId : undefined
    if (typeof pid === 'string' && needs.has(pid)) out.add(sid)
  }
  return out
}

/**
 * ⛔ (0.7.136) The threads as the plan reads them on a teammate's computer: a pinned thread that does not need the member (`rcNeeded`)
 * is, for Remote Control alone, as one not pinned. ⛔ Its pin is never touched: nothing here or in `rcPlan` pins or unpins.
 */
export function rcForNeeded<T extends RcView>(threads: readonly T[], needed: ReadonlySet<string>): T[] {
  return threads.map(t => (t.pinned && !needed.has(t.sid) ? { ...t, pinned: false } : t))
}

// ---------------------------------------------------------------- the app's words and the bridge's own about Remote Control
// (0.7.147) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module (over it,
// the module is not read and the bridge does not load). Pure, like the rest of this file: register.tsx imports them.

/**
 * ⛔ (0.7.132, Rob 2026-12-14: "It seems like a thousand threads just asked me to turn on the remote control.") The app's answers
 * to a switch-on it put to the person as its box, "Turn on remote control for this session?" (Claude desktop 19.24975.0 shows the
 * box when the thread has no link and its "Connect new sessions to Remote Control" is off), that left Remote Control off: the
 * person said no (an answer, not an error: `Remote Control for session <label> stays off: the user said no when asked about Remote
 * Control.`, `for this session` for "self"), or the box could not be shown just now (an error: `... stays off: the app asks the
 * user first, and could not just now. ...`). Before 0.7.132 the first counted as done and the second waited RC_WAIT_MS: on
 * 2026-12-14 after a profile switch, 16 switch-ons in 11 minutes, each a box. Each is a refusal held while the thread stays pinned
 * (`box` in `mm.rcwait`).
 */
export const RC_BOX_NO = /\bstays off: the user said no when asked about Remote Control\b/i
export const RC_BOX_COULD_NOT = /\bstays off: the app asks the user first, and could not just now\b/i
/** (0.7.132) The why /mm status shows for each. */
export const RC_BOX_NO_WHY = 'the person said no to the app\'s box'
export const RC_BOX_COULD_NOT_WHY = 'the app could not show its box'
/**
 * ⛔ (0.7.132, Rob 2026-12-14) What /mm status says while Remote Control follows the pin and the app's default is not true: the
 * bridge then switches no thread on (`rcFollowsPin`), since the app would put each switch-on to the person as its box.
 */
export const RC_SETTING_OFF_SAID = 'Remote Control follows the pin only while the app\'s setting "Connect new sessions to Remote Control" is on (Settings → Code). It is off, so the bridge links no thread now.'
/** ⛔ (0.7.136) What /mm status says on a teammate's computer where the pass does not run. */
export const RC_TEAM_OFF_SAID = 'remote control: the bridge switches it on only for the threads that need you, and only while the app\'s setting "Connect new sessions to Remote Control" is on (Settings → Code). It is off on this computer, so the bridge links no thread, and Remote Control you switch on yourself stays yours.'
/** ⛔ (0.7.136) And where the person typed /mm rc off with that setting on. */
export const RC_TEAM_NO_ONS_SAID = 'you typed /mm rc off, so the bridge switches no thread on; it still switches Remote Control off on each thread that does not need you, since the app\'s setting starts every new thread with it'
/** ⛔ (0.7.136) What /mm rc on says on a teammate's computer. */
export const RC_TEAM_ON_SAID = 'Remote Control follows the threads that need you on this computer: a thread pinned for a client who needs you now, or one waiting on your answer, gets it, as many as this computer\'s memory and the app allow (/mm status shows the number), and loses it once you have answered, if the bridge or the app\'s default turned it on. It needs the app\'s setting "Connect new sessions to Remote Control" on (Settings → Code).'
/** (0.7.87) What /mm rc on says. */
export const RC_ON_SAID = 'Remote Control follows what needs you on this computer: first the clients that are late or due today, then every thread that waits on you, pinned or not, then your other pinned threads, most recently used first, as many as this computer\'s memory and the app allow (/mm status shows the number). A thread keeps its place for 15 minutes after it gets it or is used, unless one that needs you more takes it. A thread past that number loses it again, if the bridge or the app\'s default turned it on. One you started from your phone keeps it and uses a place.'
/**
 * (0.5.19) The threads the app refused or did not answer (`mm.rcwait`): skipped before `until` while their last activity is still `activity`.
 * (0.7.87) `why`, the app's own words (or that it did not answer), and `title`, the thread's name then: /mm status shows both.
 * ⛔ (0.7.132) `box`, a switch-on the app put to the person as its box and that did not come on (`rcBoxWhy`): the thread is not asked
 * to switch on again while it stays pinned, whatever `until` and `activity` say, and the day's cleanup leaves it. It comes off when a
 * pass sees the thread unpinned (a pin that comes off and goes back on asks again), when the app's default reads true after a pass
 * read it not true (`unset`, set by that pass), or when the pass has not seen the thread for RC_STALE_MS since. It never holds a
 * switch-off.
 */
export type RcWait = Record<string, { until: number; activity: string; why?: string; title?: string; box?: true; unset?: true }>

/**
 * ⛔ (0.7.132, Rob 2026-12-14: "This needs to be able to be controlled automatically so that things can be showing up on my phone,
 * especially in the server, without a manual approval.") From 0.7.104 to 0.7.131, while the app's default was on and Remote Control
 * followed the pin, the bridge asked the app once a day to turn the default off (`rcDefaultOff`, `mm.rcdefault`). Gone: with the
 * default off the app puts every switch-on to the person as its box, and with the bridge capping, the default on is the setup
 * intended. The red dot and its press below are only for a computer where /mm rc is off (`rcDot`), where nothing caps it.
 */

/** (0.7.104) What the press under a red Remote Control dot asks Claude, in the person's thread. */
export const RC_FIX_ASK = 'Turn off this app\'s setting "Connect new sessions to Remote Control" (ccd_settings set_setting, key connect_new_sessions_to_remote_control, value false). Then switch Remote Control off (ccd_session_mgmt set_remote_control, enabled false) on each open thread that is not pinned and not running a turn now. Leave the pinned threads as they are. Say in one line what changed.'

/** (0.7.104) The press's label, and the line beside it. */
export const RC_FIX_LABEL = 'Turn it off'
export const RC_FIX_SAYS = 'New threads start with Remote Control on, and the app never unloads them, so they fill this computer\'s memory.'

/**
 * ⛔ (0.7.136, Rob 2026-12-15 ~9:40 AM ET: "Remote control should only be turned on when something is needed from that team member on
 * that thread.") How Remote Control works on this computer:
 *   - the founder's (the last sync's feed says `founder`): as before, his 12-14 rule. The pass runs only where he typed /mm rc on,
 *     every pinned thread within the cap, switch-ons only while the app's default reads true;
 *   - a teammate's (any other, and one with no sync yet): only the threads that need them (`team`, `rcNeeded`). The pass runs where
 *     they typed /mm rc on, and also wherever the app's default "Connect new sessions to Remote Control" reads true, /mm rc or not:
 *     with it on, every new thread starts with Remote Control and the app never unloads it (Rob's Mac, 2026-12-04: 48 of 55 loaded
 *     threads, swap nearly full), so the bridge must switch it off on each thread that does not need them. Switch-ons only while
 *     that default reads true (the app asks no box then, 0.7.132), and never after /mm rc off, which leaves the switch-offs on.
 * The safest setup for a teammate's computer is therefore the default on and /mm rc left alone: a thread that needs them reaches
 * their phone, and every other loses Remote Control as soon as its turn ends. With the default off the bridge switches nothing
 * on (each would be the app's box) and Remote Control they switched on themselves stays theirs.
 */
export type RcMode = { runs: boolean; team: boolean; ons: boolean; appDefault: boolean | null }

/**
 * (0.5.19) The app answers the state afterwards (`remoteControlState`: on, off, connecting, unavailable); "unavailable"
 * is a refusal. A switch on is done when the state is on or connecting, a switch off when it is off; any other state is
 * a refusal. An answer that names no state counts as done.
 * ⛔ (0.7.92, measured 2026-11-28 on Rob's Mac) The app also answers in words, not as an error and with no state, for a thread
 * it has unloaded: `Remote Control for session <id> ("<title>") was not turned on: "Remote Control requires an active session.
 * Send a message first." The app keeps the request and tries to connect it when that session next runs a turn. It is off
 * now.` (its log: "Cannot toggle remote control for <id>: no active query"). Read as done, that put the thread on record, the
 * next pass found it off and asked again: six idle pinned threads were asked every minute from 9:09 PM, 748 calls in three
 * hours, and Rob saw Remote Control "turning on and off for a bunch of threads". Words that say "was not turned on" (or
 * off) are a refusal; words that say "It is <state> now" are that state; other words still count as done (`rcAsked` then
 * catches one that does not hold).
 * ⛔ (0.7.132) Words that say the switch-on was put to the person as the app's box and stays off (`rcBoxWhy`) are a refusal too:
 * before, "the user said no" counted as done, `rcAsked` found it off and it was asked again, with another box, 15 minutes later.
 */
export function rcDone(answer: unknown, enabled: boolean): boolean {
  if (typeof answer === 'string') {
    if (RC_NOT_TURNED.test(answer) || rcBoxWhy(answer) !== null) return false
    const said = RC_STATE_SAID.exec(answer)
    if (!said) return true
    const state = said[1].toLowerCase()
    return enabled ? state === 'on' || state === 'connecting' : state === 'off'
  }
  const state = answer && typeof answer === 'object' ? (answer as { remoteControlState?: unknown }).remoteControlState : undefined
  if (typeof state !== 'string') return true
  return enabled ? state === 'on' || state === 'connecting' : state === 'off'
}

/** (0.7.92) The app's words for a switch it did not make, and for the state afterwards (`rcDone`). */
export const RC_NOT_TURNED = /\bwas not turned (?:on|off)\b/i
export const RC_STATE_SAID = /\bIt is (on|off|connecting|unavailable) now\b/i
/** (0.7.92) The app's words when it keeps a refused switch-on for the thread's next turn: it may still come on, so it goes on record (`kept`). */
export const RC_KEPT = /\bkeeps the request\b/i

/** (0.7.132) The why of a switch-on the app put to the person as its box and that left Remote Control off, or null for any other words. */
export function rcBoxWhy(text: string): string | null {
  if (RC_BOX_NO.test(text)) return RC_BOX_NO_WHY
  if (RC_BOX_COULD_NOT.test(text)) return RC_BOX_COULD_NOT_WHY
  return null
}

/**
 * (0.7.104, Rob 2026-12-04: he expected the number to be much smaller) What the last pass counted (`mm.rcnow`): the threads it
 * could see with Remote Control on, whoever switched it on, the cap then, and the app's default then.
 */
export type RcNow = { on: number; cap: number; app: boolean | null; at: number }

export function rcNowOf(v: unknown): RcNow | null {
  const o = v as Partial<RcNow> | null | undefined
  if (!o || typeof o !== 'object' || !Number.isInteger(o.on) || !Number.isInteger(o.cap) || typeof o.at !== 'number') return null
  return { on: o.on as number, cap: o.cap as number, app: o.app === true ? true : o.app === false ? false : null, at: o.at }
}
