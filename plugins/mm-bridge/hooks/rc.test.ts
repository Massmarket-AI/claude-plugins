import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'

import {
  RC_AGREE, RC_APP_SHARE, RC_FROM_PHONE, RC_HOLD_MS, RC_NEEDED_MS, RC_PER_THREAD, RC_RESERVE_FLOOR, RC_SEEN_MS, RC_STALE_MS, appLiveCap, heldOf, memOfMac, memOfMeminfo, memOfWindows, rcAdopt, rcCeiling, rcLastSign, rcMemoryN, rcNeedOf, rcNumber, rcPlan, rcReserve, rcSettle, rcStale,
} from './rc'
import type { RcHeld, RcNeed, RcPass, RcRecord, RcView } from './rc'

// (0.7.91, Rob 2026-11-28: "it should hold as many as need the team member but only have remote control on for the most
// recently used up to i think a number based on availbable memory on the device")

const GIB = 2 ** 30
const NOW = Date.parse('2026-11-27T18:00:00Z')

describe('0.7.91 how many threads this computer can hold with Remote Control', () => {
  test('the reserve is the larger of 2 GB or 15% of the computer\'s memory', () => {
    expect(RC_RESERVE_FLOOR).toBe(2 * GIB)
    expect(rcReserve(8 * GIB)).toBe(2 * GIB)
    expect(rcReserve(48 * GIB)).toBe(Math.floor(48 * GIB * 0.15))
  })

  test('N = max(1, floor((available - reserve) / per_thread)), with per_thread the measured 520 MiB', () => {
    expect(RC_PER_THREAD).toBe(520 * 2 ** 20)
    const total = 48 * GIB
    const reserve = rcReserve(total)
    expect(rcNumber({ total, available: reserve + 10 * RC_PER_THREAD })).toEqual({ n: 10, available: reserve + 10 * RC_PER_THREAD, reserve, total })
    expect(rcNumber({ total, available: reserve + 10 * RC_PER_THREAD - 1 })?.n).toBe(9)
    expect(rcNumber({ total, available: 0 })?.n).toBe(1)
    expect(rcNumber({ total, available: reserve - 1 })?.n).toBe(1)
  })

  test('(0.7.111, Rob 2026-12-06: "Yes, add it") never more than 5 in 8 of the threads the app keeps loaded: 10 on 48 GB, 4 on 16 GB, 13 on 64 GB', () => {
    expect(RC_APP_SHARE).toBe(5 / 8)
    // the app's own count, max(6, total / 3 GB): 16 on a 48 GB Mac (measured, `[CliGovernor] at cap=16`)
    expect(appLiveCap(48 * GIB)).toBe(16)
    expect(appLiveCap(16 * GIB)).toBe(6)
    expect(appLiveCap(8 * GIB)).toBe(6)
    expect(appLiveCap(64 * GIB)).toBe(21)
    expect(rcCeiling(48 * GIB)).toBe(10)
    expect(rcCeiling(16 * GIB)).toBe(4)
    expect(rcCeiling(8 * GIB)).toBe(4)
    expect(rcCeiling(64 * GIB)).toBe(13)
    expect(rcCeiling(128 * GIB)).toBe(26)
    // Rob's Mac as hw.memsize reads it (11-28)
    expect(rcCeiling(51539607552)).toBe(10)
    // right after a restart on Rob's Mac memory alone allowed 26 (12-06): the ceiling holds it at 10
    const total = 48 * GIB
    const reserve = rcReserve(total)
    const roomy = reserve + 26 * RC_PER_THREAD + RC_PER_THREAD / 4
    expect(rcMemoryN(roomy, reserve)).toBe(26)
    expect(rcNumber({ total, available: roomy })).toEqual({ n: 10, available: roomy, reserve, total })
    // below the ceiling, memory decides as before
    expect(rcNumber({ total, available: reserve + 7 * RC_PER_THREAD })?.n).toBe(7)
    // a 16 GB computer with all its memory free still keeps at most 4
    expect(rcNumber({ total: 16 * GIB, available: 16 * GIB })?.n).toBe(4)
  })

  test('no reading, or a nonsense one, is no number', () => {
    expect(rcNumber({})).toBeNull()
    expect(rcNumber({ total: 16 * GIB })).toBeNull()
    expect(rcNumber({ available: 1 })).toBeNull()
    expect(rcNumber({ available: 1, total: 0 })).toBeNull()
    expect(rcNumber({ available: -1, total: 16 * GIB })).toBeNull()
    expect(rcNumber({ available: Number.NaN, total: 16 * GIB })).toBeNull()
  })

  /** A reading that gives exactly `k` threads on a 48 GB computer (0.7.111: its ceiling, 10, is above every `k` here). */
  const total = 48 * GIB
  const reading = (k: number) => ({ total, available: rcReserve(total) + k * RC_PER_THREAD + RC_PER_THREAD / 4 })

  test('the first reading is taken at once; a different N only when 2 passes in a row agree; any other reading starts the count again', () => {
    expect(RC_AGREE).toBe(2)
    let held: RcHeld | null = null
    const step = (k: number, t: number) => {
      const r = rcSettle(held, reading(k), NOW + t * 60_000)
      if (r.write) held = r.write
      return r.n
    }
    expect(step(5, 0)).toBe(5)
    expect(step(5, 1)).toBe(5)
    expect(step(3, 2)).toBe(5)
    expect(held).toMatchObject({ n: 5, cand: 3, agree: 1 })
    expect(step(4, 3)).toBe(5)
    expect(held).toMatchObject({ n: 5, cand: 4, agree: 1 })
    expect(step(3, 4)).toBe(5)
    expect(step(3, 5)).toBe(3)
    expect(held).toMatchObject({ n: 3 })
    expect((held as unknown as RcHeld).cand).toBeUndefined()
    // back to the held number clears a count that was running
    expect(step(7, 6)).toBe(3)
    expect(step(3, 7)).toBe(3)
    expect((held as unknown as RcHeld).cand).toBeUndefined()
  })

  test('memory that cannot be read keeps the N held, and gives 1 where none is held', () => {
    expect(rcSettle(null, {}, NOW)).toEqual({ n: 1, write: { n: 1, at: NOW, read: false } })
    const held = rcSettle(null, reading(6), NOW).write as RcHeld
    const unread = rcSettle(held, {}, NOW + 60_000)
    expect(unread.n).toBe(6)
    expect(unread.write).toMatchObject({ n: 6, read: false, available: held.available, total })
    expect(rcSettle(unread.write, {}, NOW + 120_000).write).toBeNull()
  })

  test('nothing is written while nothing /mm status says has changed (memory moving under a gigabyte)', () => {
    const held = rcSettle(null, reading(6), NOW).write as RcHeld
    expect(rcSettle(held, { total, available: (held.available as number) + 100_000 }, NOW + 60_000).write).toBeNull()
  })

  test('a held N from the store: anything but a record with a whole N and a time is none (an older version\'s cap record included)', () => {
    expect(heldOf(null)).toBeNull()
    expect(heldOf({ cap: 10, at: 1, full: 10, tier: 'normal' })).toBeNull()
    expect(heldOf({ n: '10', at: 1 })).toBeNull()
    expect(heldOf({ n: 0, at: 1 })).toBeNull()
    expect(heldOf({ n: 7, at: 1 })).toEqual({ n: 7, at: 1, read: true })
    expect(heldOf({ n: 7, at: 1, cand: 4, agree: 1, read: false, available: 5, reserve: 2, total: 16 })).toEqual({ n: 7, at: 1, read: false, cand: 4, agree: 1, available: 5, reserve: 2, total: 16 })
  })
})

describe('0.7.91 reading this computer\'s memory', () => {
  test('a Mac: (free + inactive + speculative pages) x the page size from vm_stat, and the total from hw.memsize (measured on a 48 GB Mac, 11-28)', () => {
    const vm = 'Mach Virtual Memory Statistics: (page size of 16384 bytes)\nPages free:                                     9616.\nPages active:                                  883207.\nPages inactive:                                870434.\nPages speculative:                              12186.\nPages throttled:                                    0.\n'
    expect(memOfMac(vm, '51539607552\n')).toEqual({ total: 51539607552, available: (9616 + 870434 + 12186) * 16384 })
    expect(memOfMac(vm, '')).toEqual({ available: (9616 + 870434 + 12186) * 16384 })
    expect(memOfMac('', '51539607552')).toEqual({ total: 51539607552 })
    expect(memOfMac('Pages free: 1.\n', 'nonsense')).toEqual({})
  })

  test('Linux, by /proc/meminfo: MemTotal and MemAvailable', () => {
    expect(memOfMeminfo('MemTotal:       16777216 kB\nMemFree:         1048576 kB\nMemAvailable:    4194304 kB\n')).toEqual({ total: 16 * GIB, available: 4 * GIB })
    expect(memOfMeminfo('MemTotal:       16777216 kB\n')).toEqual({ total: 16 * GIB })
    expect(memOfMeminfo('nothing here')).toEqual({})
  })

  test('Windows, by Win32_OperatingSystem: the size and what is free, in KB', () => {
    expect(memOfWindows('33554432 8388608\r\n')).toEqual({ total: 32 * GIB, available: 8 * GIB })
    expect(memOfWindows('')).toEqual({})
  })
})

describe('0.7.87 which threads keep Remote Control in a pass', () => {
  const view = (sid: string, hoursAgo: number, more: Partial<RcView> = {}): RcView => ({ sid, pinned: true, on: false, activity: new Date(NOW - hoursAgo * 3_600_000).toISOString(), running: false, ...more })
  const P: RcPass = { refused: new Set<string>(), by: 'this process' }

  test('the most recently used pinned threads up to the cap; the rest, not on record, are left alone', () => {
    const plan = rcPlan([view('a', 3), view('b', 1), view('c', 2)], {}, 2, NOW, P)
    expect(plan.on).toEqual(['b', 'c'])
    expect(plan.top).toEqual(['b', 'c'])
    expect(plan.off).toEqual([])
  })

  test('past the top, on record: switched off when on, taken off the record when off already', () => {
    const record: RcRecord = { a: { at: NOW - 1 }, b: { at: NOW - 1 }, d: { at: NOW - 1 } }
    const plan = rcPlan([view('a', 5, { on: true }), view('b', 1, { on: true }), view('d', 6)], record, 1, NOW, P)
    expect(plan.top).toEqual(['b'])
    expect(plan.seen).toEqual(['b'])
    expect(plan.off).toEqual(['a'])
    expect(plan.forget).toEqual(['d'])
  })

  test('⛔ Remote Control the bridge did not switch on is never switched off, and uses a place', () => {
    const plan = rcPlan([view('own', 9, { on: true }), view('free', 1, { pinned: false, on: true }), view('a', 1), view('b', 2)], {}, 3, NOW, P)
    expect(plan.held).toBe(2)
    expect(plan.on).toEqual(['a'])
    expect(plan.off).toEqual([])
  })

  test('off on record: the person\'s only when this same process saw it on within RC_SEEN_MS and it was in use; any other way it dropped, and is stamped so', () => {
    const act = new Date(NOW - 3_600_000).toISOString()
    const seenRecently = { at: NOW - 600_000, seen: NOW - 60_000, act, by: P.by }
    const record: RcRecord = {
      idle: seenRecently,
      running: seenRecently,
      used: seenRecently,
      stale: { at: NOW - 600_000, seen: NOW - RC_SEEN_MS - 1, act, by: P.by },
      restarted: { at: NOW - 600_000, seen: NOW - 90_000, act, by: 'the process before the restart' },
      connecting: { at: NOW - 60_000 },
      old: { at: NOW - 86_400_000 },
      kept: { at: NOW - 600_000, person: true },
    }
    const plan = rcPlan(
      [
        view('idle', 1), view('running', 1, { running: true }), view('used', 0), view('stale', 0, { running: true }), view('restarted', 0, { running: true }),
        view('connecting', 0.1, { running: true }), view('old', 2), view('kept', 0.5), view('next', 3),
      ],
      record, 6, NOW, P,
    )
    expect(plan.person.sort()).toEqual(['running', 'used'])
    expect(plan.on).toEqual(['stale', 'restarted', 'connecting', 'idle', 'old', 'next'])
    expect(plan.dropped.sort()).toEqual(['connecting', 'idle', 'old', 'restarted', 'stale'])
    expect(plan.forget).toEqual([])
  })

  test('a thread on record that comes back on with no switch-on of the bridge\'s since it was found off is the person\'s: off the record, a place used, never switched off', () => {
    const plan = rcPlan([view('back', 9, { on: true }), view('a', 1)], { back: { at: NOW - 86_400_000, dropped: NOW - 600_000 } }, 1, NOW, P)
    expect(plan.forget).toEqual(['back'])
    expect(plan.held).toBe(1)
    expect(plan.off).toEqual([])
    expect(plan.on).toEqual([])
  })

  test('a thread on record the person switched on again is theirs: off the record, and it uses a place', () => {
    const plan = rcPlan([view('mine', 1, { on: true })], { mine: { at: NOW - 1, person: true } }, 1, NOW, P)
    expect(plan.forget).toEqual(['mine'])
    expect(plan.held).toBe(1)
    expect(plan.off).toEqual([])
  })

  test('a thread the app refused and that is unused since gives its place to the next one; it takes a place only when one is left over', () => {
    const refused = { refused: new Set(['unloaded']), by: P.by }
    const plan = rcPlan([view('unloaded', 0), view('a', 1, { on: true }), view('b', 2, { on: true })], { a: { at: 1 }, b: { at: 1 } }, 2, NOW, refused)
    expect(plan.top).toEqual(['a', 'b'])
    expect(plan.on).toEqual([])
    expect(plan.off).toEqual([])
    const spare = rcPlan([view('unloaded', 0), view('a', 1, { on: true })], { a: { at: 1 } }, 2, NOW, refused)
    expect(spare.top).toEqual(['unloaded', 'a'])
    expect(spare.on).toEqual(['unloaded'])
  })

  test('an entry of the wrong shape is still on record: a dropped thread in the top is switched on, never a throw', () => {
    const plan = rcPlan([view('bad', 1), view('null', 2, { pinned: false, on: true })], { bad: 7, null: null } as unknown as RcRecord, 2, NOW, P)
    expect(plan.on).toEqual(['bad'])
    expect(plan.off).toEqual(['null'])
  })

  test('unpinned, on record: switched off when on, taken off when off', () => {
    const plan = rcPlan([view('a', 1, { pinned: false, on: true }), view('b', 1, { pinned: false })], { a: { at: 1 }, b: { at: 1, person: true } }, 10, NOW, P)
    expect(plan.off).toEqual(['a'])
    expect(plan.forget).toEqual(['b'])
  })
})

describe('0.7.91 switch-offs run least recently used first', () => {
  test('past the top, on record: the oldest is switched off first', () => {
    const view = (sid: string, hoursAgo: number): RcView => ({ sid, pinned: true, on: true, activity: new Date(NOW - hoursAgo * 3_600_000).toISOString(), running: false })
    const record: RcRecord = { a: { at: 1 }, b: { at: 1 }, c: { at: 1 }, d: { at: 1 } }
    const plan = rcPlan([view('a', 1), view('b', 2), view('c', 3), view('d', 4)], record, 1, NOW, { refused: new Set<string>(), by: 'p' })
    expect(plan.top).toEqual(['a'])
    expect(plan.off).toEqual(['d', 'c', 'b'])
  })
})

describe('0.7.104 (Rob 2026-12-04: "rule is Broken") the app\'s own Remote Control, and a record that only grew', () => {
  const DAY = 24 * 3_600_000
  const t = (sid: string, minutesAgo: number, o: Partial<RcView> = {}): RcView => ({ sid, pinned: false, on: true, running: false, activity: new Date(NOW - minutesAgo * 60_000).toISOString(), ...o })
  // ⛔ (0.7.132, Rob 2026-12-14: "The pinning rules basically control what shows up in remote control, but with a limit to keep the
  // machine from running too slow.") no idle wait: one used just now, or with no time, is the app's as soon as it is not running a turn
  test('while the app starts threads with it: on, not on record and not running a turn is the app\'s, however recently it was used', () => {
    const threads = [t('idle', 31), t('just-used', 5), t('running', 120, { running: true }), t('off', 120, { on: false }), t('mine', 120), t('pinned', 90, { pinned: true }), t('no-time', 0, { activity: '' })]
    expect(rcAdopt(threads, { mine: { at: 1 } })).toEqual(['idle', 'just-used', 'pinned', 'no-time'])
  })
  test('an entry comes off once the app answers its thread archived, or a week after the bridge last heard of it, never while the pass sees it', () => {
    expect(RC_STALE_MS).toBe(7 * DAY)
    const record: RcRecord = {
      seen: { at: NOW - 30 * DAY },
      old: { at: NOW - 30 * DAY },
      'seen-lately': { at: NOW - 30 * DAY, seen: NOW - 2 * DAY },
      'found-off-lately': { at: NOW - 30 * DAY, dropped: NOW - DAY },
      archived: { at: NOW - DAY },
      fresh: { at: NOW - DAY },
    }
    const damaged = { ...record, broken: 'not an entry' } as unknown as RcRecord
    expect(rcStale(damaged, new Set(['seen']), new Set(['archived']), NOW).sort()).toEqual(['archived', 'broken', 'old'])
    expect(rcLastSign({ at: 1, seen: 5, dropped: 3 })).toBe(5)
    expect(rcLastSign(null)).toBe(0)
  })
  test('an entry the app turned on is the bridge\'s in the plan: unpinned it is switched off, pinned it takes a place like the bridge\'s own', () => {
    const plan = rcPlan([t('loose', 60), t('p1', 10, { pinned: true }), t('p2', 20, { pinned: true })], { loose: { at: 1, app: true }, p1: { at: 1, app: true }, p2: { at: 1, app: true } }, 1, NOW, { refused: new Set<string>(), by: 'p' })
    expect(plan.held).toBe(0)
    expect(plan.top).toEqual(['p1'])
    expect(plan.off.sort()).toEqual(['loose', 'p2'])
  })
})

// ⛔ (0.7.119, 12-03 switch fix 8) Rob, 12-03 8:30 PM ET, asked why the Claude build kit thread looked archived on his phone. With 17
// pins the bridge kept Remote Control on the 11 most recently used, and switched the kit lane (local_3a344b67) off at 18:48:41 and
// on and off again every few minutes until 21:21 (app main.log). A pinned lane now outranks a client's thread with no clock (`low`);
// a thread whose Remote Control the person turned on himself is never switched off by the limit.
describe('0.7.119 a 17-pin tray keeps the Claude build kit lane on Remote Control', () => {
  const at = (minutesAgo: number) => new Date(NOW - minutesAgo * 60_000).toISOString()
  const pin = (sid: string, minutesAgo: number, more: Partial<RcView> = {}): RcView => ({ sid, pinned: true, on: false, activity: at(minutesAgo), running: false, ...more })
  const P: RcPass = { refused: new Set<string>(), by: 'this process' }
  const CAP = rcCeiling(48 * GIB)
  const LOW = ['mainsail', 'gaq', 'exemplar', 'retirement-cfo', 'pfa', 'norvex', 'prl']
  /** A 17-pin tray: 6 lanes, the kit lane used least recently of them, 3 client threads with a clock, and 7 client threads the bridge pinned with no clock (as the 12-03 tray's "task · no due date" pins), used minutes ago. */
  const tray = (kitMinutesAgo: number): RcView[] => [
    ...['handover', 'security', 'hl-native', 'auto-booking', 'ow-1039', 'routine'].map((s, i) => pin(s, 5 + i * 3)),
    pin('kit', kitMinutesAgo),
    ...['lt', 'cor-golf', 'india-brook'].map((s, i) => pin(s, 1 + i)),
    ...LOW.map((s, i) => pin(s, 1 + i, { low: true })),
  ]

  test('the 48 GB ceiling is 10; the kit lane, used 45 minutes ago, is in the top over the seven client threads with no clock used minutes ago', () => {
    expect(CAP).toBe(10)
    expect(tray(45)).toHaveLength(17)
    const plan = rcPlan(tray(45), {}, CAP, NOW, P)
    expect(plan.top).toContain('kit')
    expect(plan.top.filter(s => LOW.includes(s))).toEqual([])
    expect(plan.top).toHaveLength(10)
  })

  test('two passes: the kit lane, switched on in the first and on in the second, is seen on and never switched off; nothing flaps', () => {
    const first = rcPlan(tray(45), {}, CAP, NOW, P)
    expect(first.on).toContain('kit')
    const record: RcRecord = Object.fromEntries(first.on.map(s => [s, { at: NOW }]))
    // a minute on: what the first pass switched on is on; a client thread with no clock was used just now
    const second = rcPlan(tray(46).map(t => (first.on.includes(t.sid) ? { ...t, on: true } : t.sid === 'gaq' ? { ...t, activity: at(0) } : t)), record, CAP, NOW + 60_000, P)
    expect(second.off).toEqual([])
    expect(second.on).toEqual([])
    expect(second.seen).toContain('kit')
  })

  test('without the rule (every thread ranked by use alone) the kit lane would lose its place: what the bridge did on 12-03', () => {
    const plan = rcPlan(tray(45).map(t => ({ ...t, low: false })), {}, CAP, NOW, P)
    expect(plan.top).not.toContain('kit')
  })

  test('a thread whose Remote Control the person turned on himself keeps it past the cap, ranked low or not', () => {
    const plan = rcPlan([...tray(45), pin('robs-own', 300, { on: true, low: true })], {}, CAP, NOW, P)
    expect(plan.off).not.toContain('robs-own')
    expect(plan.held).toBe(1)
    expect(plan.top).toHaveLength(9)
  })
})

describe('0.7.156 (Rob 2026-12-22: "with just the things that need me most having remote control turned on")', () => {
  const at = (minutesAgo: number) => new Date(NOW - minutesAgo * 60_000).toISOString()
  const t = (sid: string, minutesAgo: number, more: Partial<RcView> = {}): RcView => ({ sid, pinned: true, on: false, activity: at(minutesAgo), running: false, ...more })
  const P: RcPass = { refused: new Set<string>(), by: 'this process', grace: true }
  const app = (sids: string[], more: object = {}): RcRecord => Object.fromEntries(sids.map(s => [s, { at: NOW, app: true as const, ...more }]))

  test('how much a thread needs the person: a client late or due today first; then the app, its own word, or its client on the list', () => {
    const by = { red: new Set(['p-late']), needs: new Set(['p-late', 'p-friday']), projects: new Map([['a', ['p-late']], ['b', ['p-friday']], ['c', ['p-other']], ['g', ['p-other', 'p-late']]]), waiting: new Set(['d']) }
    const of = (sid: string, asks = false): RcNeed | undefined => rcNeedOf({ sid, ...(asks ? { asks } : {}) }, by)
    expect([of('a'), of('b'), of('c'), of('d'), of('e', true), of('f'), of('g')]).toEqual([2, 1, undefined, 1, 1, undefined, 2])
  })

  test('the 12-22 tray: ten places, the department threads used minutes ago, a client 18 hours late and two questions; what needs him keeps it', () => {
    const lanes = Array.from({ length: 12 }, (_, i) => t(`lane${i}`, i + 1, { on: i < 10 }))
    const threads = [...lanes, t('late', 18 * 60, { need: 2 }), t('asks', 300, { pinned: false, on: true, need: 1 }), t('says', 400, { need: 1 })]
    const plan = rcPlan(threads, app([...lanes.slice(0, 10).map(l => l.sid), 'asks']), 10, NOW, P)
    expect(plan.top.slice(0, 3)).toEqual(['late', 'asks', 'says'])
    expect(plan.top).toHaveLength(10)
    expect(plan.on).toEqual(['late', 'says'])
    // the least recently used lanes give way, and no thread that needs him does
    expect(plan.off).toEqual(['lane9', 'lane8', 'lane7'])
  })

  test('fewer places than needs: the late ones first, then the most recently used; those that need him are switched off last', () => {
    const threads = [t('lane', 1, { on: true }), t('q-new', 5, { on: true, need: 1 }), t('q-old', 50, { on: true, need: 1 }), t('late', 900, { need: 2 })]
    const plan = rcPlan(threads, app(['lane', 'q-new', 'q-old']), 2, NOW, P)
    expect(plan.top).toEqual(['late', 'q-new'])
    expect(plan.off).toEqual(['lane', 'q-old'])
  })

  test('a question answered in a thread that is not pinned: it keeps its place half an hour, by its last use, then goes; never on a teammate\'s computer', () => {
    const one = [t('x', 1, { pinned: false, on: true })]
    expect(rcPlan(one, app(['x'], { needed: NOW - RC_NEEDED_MS }), 10, NOW, P).off).toEqual([])
    expect(rcPlan(one, app(['x'], { needed: NOW - RC_NEEDED_MS - 1 }), 10, NOW, P).off).toEqual(['x'])
    expect(rcPlan(one, app(['x'], { needed: NOW }), 10, NOW, { ...P, grace: false }).off).toEqual(['x'])
    // off already: it is not switched on again for it
    expect(rcPlan([t('x', 1, { pinned: false })], app(['x'], { needed: NOW }), 10, NOW, P)).toMatchObject({ on: [], forget: ['x'] })
  })

  test('started from the phone: it uses a place while it is on, pinned or not, and is asked nothing', () => {
    const threads = [t('phone', 600, { pinned: false, on: true }), t('a', 1), t('b', 2), t('c', 3)]
    const plan = rcPlan(threads, app(['phone'], { phone: true }), 3, NOW, P)
    expect(plan).toMatchObject({ held: 1, top: ['a', 'b'], on: ['a', 'b'], off: [] })
    expect(rcPlan([t('phone', 600, { pinned: false })], app(['phone'], { phone: true }), 3, NOW, P).forget).toEqual(['phone'])
    expect(RC_FROM_PHONE.test('Remote Control was started from your phone or claude.ai and stays on for this session.')).toBe(true)
    expect(RC_FROM_PHONE.test('Remote Control requires an active session. Send a message first.')).toBe(false)
  })

  test('nothing flaps: the second pass changes nothing', () => {
    const threads = [...Array.from({ length: 12 }, (_, i) => t(`lane${i}`, i + 1)), t('late', 900, { need: 2 }), t('asks', 300, { pinned: false, need: 1 })]
    const first = rcPlan(threads, {}, 10, NOW, P)
    const record: RcRecord = Object.fromEntries(first.on.map(s => [s, { at: NOW }]))
    const second = rcPlan(threads.map(x => (first.on.includes(x.sid) ? { ...x, on: true } : x)), record, 10, NOW + 60_000, P)
    expect({ on: second.on, off: second.off }).toEqual({ on: [], off: [] })
  })
})

describe('0.7.165 (2026-12-23: 136 links ended by 2:06 PM on Rob\'s Mac, 55 within 130 seconds): a thread in use keeps its place', () => {
  const at = (minutesAgo: number, now = NOW) => new Date(now - minutesAgo * 60_000).toISOString()
  const t = (sid: string, minutesAgo: number, more: Partial<RcView> = {}): RcView => ({ sid, pinned: true, on: false, activity: at(minutesAgo), running: false, ...more })
  const P: RcPass = { refused: new Set<string>(), by: 'this process', grace: true }
  const on = (sids: string[], minutesAgo: number, more: object = {}): RcRecord => Object.fromEntries(sids.map(s => [s, { at: NOW - minutesAgo * 60_000, ...more }]))

  test('a thread that just ran does not take the place of an equal one linked, or used, in the last 15 minutes', () => {
    const linked = [t('open', 40, { on: true }), t('ran', 0)]
    expect(rcPlan(linked, on(['open'], 1), 1, NOW, P)).toMatchObject({ on: [], off: [], top: ['open'] })
    expect(rcPlan([t('open', 3, { on: true }), t('ran', 0)], on(['open'], 300), 1, NOW, P)).toMatchObject({ on: [], off: [] })
    // neither linked nor used in that time: the newer one takes it, as before
    const past = RC_HOLD_MS / 60_000
    expect(rcPlan([t('open', past, { on: true }), t('ran', 0)], on(['open'], past), 1, NOW, P)).toMatchObject({ on: ['ran'], off: ['open'] })
  })

  test('one that needs the person more takes the place at once, and among equals the idle one gives way first', () => {
    const threads = [t('held', 1, { on: true }), t('idle', 90, { on: true }), t('late', 900, { need: 2 })]
    expect(rcPlan(threads, on(['held', 'idle'], 200), 2, NOW, P)).toMatchObject({ on: ['late'], off: ['idle'] })
    expect(rcPlan([t('held', 1, { on: true }), t('asks', 60, { need: 1 })], on(['held'], 1), 1, NOW, P)).toMatchObject({ on: ['asks'], off: ['held'] })
  })

  test('answering a thread does not cost it its place: it ranks after those that ask now, before the rest', () => {
    const lanes = Array.from({ length: 6 }, (_, i) => t(`lane${i}`, 0))
    const answered = t('answered', 5, { on: true, pinned: false, running: true })
    const record = on(['answered'], 200, { needed: NOW - 20 * 60_000 })
    expect(rcPlan([...lanes, answered], record, 1, NOW, P).top).toEqual(['answered'])
    expect(rcPlan([...lanes, answered, t('asks', 60, { need: 1 })], record, 1, NOW, P).top).toEqual(['asks'])
  })

  test('two busy hours, 16 equal threads taking turns for ten places: no link ends inside 15 minutes', () => {
    // a fixed sequence, so every run is the same
    let seed = 7
    const next = () => (seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31
    const used = new Map(Array.from({ length: 16 }, (_, i) => [`t${i}`, NOW - i * 60_000] as const))
    let record: RcRecord = {}
    const lasted: number[] = []
    let ons = 0
    for (let minute = 0; minute < 120; minute++) {
      const now = NOW + minute * 60_000
      for (const sid of used.keys()) if (next() < 0.08) used.set(sid, now)
      const threads = [...used].map(([sid, u]) => t(sid, 0, { on: sid in record, activity: new Date(u).toISOString() }))
      const plan = rcPlan(threads, record, 10, now, P)
      expect(plan.top).toHaveLength(10)
      for (const sid of plan.off) {
        lasted.push(now - record[sid].at)
        delete record[sid]
      }
      for (const sid of plan.on) record = { ...record, [sid]: { at: now } }
      ons += plan.on.length
    }
    expect(Math.min(...lasted)).toBeGreaterThanOrEqual(RC_HOLD_MS)
    // places still move to the threads in use
    expect(ons).toBeGreaterThan(10)
  })
})
