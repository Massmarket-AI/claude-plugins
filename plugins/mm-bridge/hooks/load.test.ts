import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'

import {
  CAP_AGREE, CAP_STEPS, CAP_UNREAD, LOAD_CRITICAL_PER_CORE, LOAD_EVERY_MS, LOAD_WARN_PER_CORE, baseCap, capAt, capHeldOf, capLine, capOf, capSettle, levelOf, loadLevel, loadOfLinux, loadOfMac, memoryLevel,
  NO_CAP, capFor, tierCap, wakeCap, wakeRoom,
} from './load'
import type { CapHeld, LoadRead } from './load'
import { rcReserve } from './rc'

// (0.7.136, Rob 2026-12-15 ~9:40 AM ET: "The resources available on the machine need to determine how much we're building at one
// time, and it should be controlled as well as possible ... We need to be very careful about how many threads we're running in
// parallel so their machines don't crash.") The numbers are Claude's, logged in ops.decision_log.

const GIB = 2 ** 30
const NOW = Date.parse('2026-12-15T15:00:00Z')
/** A computer with plenty free: no pressure, an idle load. */
const calm = (gb: number): LoadRead => ({ total: gb * GIB, available: gb * GIB * 0.6, load: 1, cores: 8 })

describe('0.7.136 the cap by installed memory', () => {
  test('under 16 GB: 2 · 16 GB: 3 · 32 GB: 5 · 48 GB or more: 8', () => {
    expect(CAP_STEPS.map(s => [s.words, s.cap])).toEqual([['48 GB or more', 8], ['32 GB', 5], ['16 GB', 3], ['under 16 GB', 2]])
    expect(baseCap(8 * GIB)).toBe(2)
    expect(baseCap(12 * GIB)).toBe(2)
    expect(baseCap(16 * GIB)).toBe(3)
    expect(baseCap(24 * GIB)).toBe(3)
    expect(baseCap(32 * GIB)).toBe(5)
    expect(baseCap(36 * GIB)).toBe(5)
    expect(baseCap(48 * GIB)).toBe(8)
    expect(baseCap(64 * GIB)).toBe(8)
    expect(baseCap(128 * GIB)).toBe(8)
  })

  test('a machine that reports a little under its size (Linux MemTotal, Windows visible memory) keeps its step', () => {
    expect(baseCap(15.5 * GIB)).toBe(3)
    expect(baseCap(31.2 * GIB)).toBe(5)
    expect(baseCap(46.9 * GIB)).toBe(8)
    // and one plainly smaller is the step below
    expect(baseCap(14 * GIB)).toBe(2)
  })

  test('a reading with no total gives no cap (the held one is kept)', () => {
    expect(capOf({ available: 4 * GIB })).toBeNull()
    expect(capOf({ total: 0 })).toBeNull()
    expect(capOf(calm(16))).toEqual({ cap: 3, base: 3, level: 'normal' })
  })
})

describe('0.7.136 memory pressure and load take one off, or drop it to 1', () => {
  test('a Mac: the kernel\'s own level (1 normal, 2 warning, 4 critical) decides memory, whatever the free pages say', () => {
    expect(memoryLevel({ kernel: 1, total: 16 * GIB, available: 0 })).toBe('normal')
    expect(memoryLevel({ kernel: 2, total: 16 * GIB, available: 12 * GIB })).toBe('warning')
    expect(memoryLevel({ kernel: 4, total: 16 * GIB, available: 12 * GIB })).toBe('critical')
  })

  test('elsewhere: available under the reserve is a warning, under half of it critical', () => {
    const total = 16 * GIB
    const reserve = rcReserve(total)
    expect(memoryLevel({ total, available: reserve })).toBe('normal')
    expect(memoryLevel({ total, available: reserve - 1 })).toBe('warning')
    expect(memoryLevel({ total, available: reserve / 2 - 1 })).toBe('critical')
    expect(memoryLevel({ total })).toBeNull()
  })

  test('the 5-minute load: 2 a core is a warning, 4 a core critical', () => {
    expect(LOAD_WARN_PER_CORE).toBe(2)
    expect(LOAD_CRITICAL_PER_CORE).toBe(4)
    expect(loadLevel({ load: 15.9, cores: 8 })).toBe('normal')
    expect(loadLevel({ load: 16, cores: 8 })).toBe('warning')
    expect(loadLevel({ load: 32, cores: 8 })).toBe('critical')
    // Rob's Mac on 2026-12-04: load 85 on 16 cores
    expect(loadLevel({ load: 85, cores: 16 })).toBe('critical')
    // and on 2026-12-15: 14 on 16
    expect(loadLevel({ load: 14, cores: 16 })).toBe('normal')
    expect(loadLevel({ load: 3 })).toBeNull()
  })

  test('the worse of the two counts; nothing read is normal', () => {
    expect(levelOf({ kernel: 1, load: 20, cores: 8 })).toBe('warning')
    expect(levelOf({ kernel: 4, load: 1, cores: 8 })).toBe('critical')
    expect(levelOf({})).toBe('normal')
  })

  test('warning: one fewer, never under 1; critical: 1', () => {
    expect(capAt(8, 'warning')).toBe(7)
    expect(capAt(3, 'warning')).toBe(2)
    expect(capAt(2, 'warning')).toBe(1)
    expect(capAt(1, 'warning')).toBe(1)
    expect(capAt(8, 'critical')).toBe(1)
    expect(capAt(8, 'normal')).toBe(8)
    expect(capOf({ ...calm(16), kernel: 2 })).toEqual({ cap: 2, base: 3, level: 'warning' })
    expect(capOf({ ...calm(48), kernel: 4 })).toEqual({ cap: 1, base: 8, level: 'critical' })
  })
})

describe('0.7.136 read again every few minutes: lower at once, higher only once readings agree', () => {
  test('every 3 minutes; 2 readings in a row for a higher cap', () => {
    expect(LOAD_EVERY_MS).toBe(3 * 60_000)
    expect(CAP_AGREE).toBe(2)
  })

  test('the first reading is taken at once', () => {
    const h = capSettle(null, calm(32), NOW)
    expect(h).toMatchObject({ cap: 5, base: 5, level: 'normal', at: NOW, read: true })
    expect(h.cand).toBeUndefined()
  })

  test('a drop takes effect at once', () => {
    const h = capSettle(capSettle(null, calm(32), NOW), { ...calm(32), kernel: 4 }, NOW + LOAD_EVERY_MS)
    expect(h).toMatchObject({ cap: 1, level: 'critical' })
  })

  test('a rise waits for a second reading that agrees; one that does not starts the count again', () => {
    let h = capSettle(null, { ...calm(32), kernel: 4 }, NOW)
    expect(h.cap).toBe(1)
    h = capSettle(h, calm(32), NOW + LOAD_EVERY_MS)
    expect(h).toMatchObject({ cap: 1, cand: 5, agree: 1, level: 'normal' })
    // a warning in between: 4, not 5, so the count starts again for 4
    h = capSettle(h, { ...calm(32), kernel: 2 }, NOW + 2 * LOAD_EVERY_MS)
    expect(h).toMatchObject({ cap: 1, cand: 4, agree: 1 })
    h = capSettle(h, calm(32), NOW + 3 * LOAD_EVERY_MS)
    expect(h).toMatchObject({ cap: 1, cand: 5, agree: 1 })
    h = capSettle(h, calm(32), NOW + 4 * LOAD_EVERY_MS)
    expect(h).toMatchObject({ cap: 5, level: 'normal' })
    expect(h.cand).toBeUndefined()
  })

  test('a reading that fails keeps the cap held; with none held, the smallest step\'s', () => {
    expect(capSettle(null, {}, NOW)).toMatchObject({ cap: CAP_UNREAD, read: false })
    expect(CAP_UNREAD).toBe(2)
    const h = capSettle(capSettle(null, calm(48), NOW), {}, NOW + LOAD_EVERY_MS)
    expect(h).toMatchObject({ cap: 8, read: false, at: NOW + LOAD_EVERY_MS })
  })

  test('what the store keeps is read back as it was, and anything else is none', () => {
    const h: CapHeld = { ...capSettle(null, { ...calm(16), kernel: 1 }, NOW), tier: 'conserve', five: 64, week: 40 }
    expect(capHeldOf(JSON.parse(JSON.stringify(h)))).toEqual(h)
    expect(capHeldOf(null)).toBeNull()
    expect(capHeldOf({ cap: 0, base: 3, at: NOW })).toBeNull()
    expect(capHeldOf({ n: 3, at: NOW })).toBeNull()
  })
})

describe('0.7.136 the plan\'s tier sizes it too (usage-tier.mjs: normal, conserve, save)', () => {
  test('normal: all of it · conserve: half, rounded up · save: 1', () => {
    expect(tierCap(8, 'normal')).toBe(8)
    expect(tierCap(8, undefined)).toBe(8)
    expect(tierCap(8, 'conserve')).toBe(4)
    expect(tierCap(5, 'conserve')).toBe(3)
    expect(tierCap(3, 'conserve')).toBe(2)
    expect(tierCap(1, 'conserve')).toBe(1)
    expect(tierCap(8, 'save')).toBe(1)
    expect(tierCap(2, 'save')).toBe(1)
  })

  test('the number in force is the machine\'s cap sized by the tier', () => {
    const h = capSettle(null, calm(48), NOW)
    expect(wakeCap(h)).toBe(8)
    expect(wakeCap({ ...h, tier: 'conserve' })).toBe(4)
    expect(wakeCap({ ...h, tier: 'save' })).toBe(1)
    expect(wakeCap({ ...capSettle(null, { ...calm(48), kernel: 2 }, NOW), tier: 'conserve' })).toBe(4)
  })
})

describe('0.7.136 room: the cap less what works now and what the bridge set going since', () => {
  test('a thread counted in both counts once; never below 0', () => {
    expect(wakeRoom(3, ['local_a'], [])).toBe(2)
    expect(wakeRoom(3, ['local_a'], ['local_a'])).toBe(2)
    expect(wakeRoom(3, ['local_a'], ['local_b', 'kick:acme'])).toBe(0)
    expect(wakeRoom(2, ['local_a', 'local_b', 'local_c'], [])).toBe(0)
    expect(wakeRoom(8, [], [])).toBe(8)
  })
})

describe('0.7.136 reading the computer', () => {
  test('a Mac: sysctl\'s named lines, the 5-minute load average, even when one name is unknown', () => {
    expect(loadOfMac('kern.memorystatus_vm_pressure_level: 1\nvm.loadavg: { 14.24 10.64 11.03 }\nhw.ncpu: 16\n')).toEqual({ kernel: 1, load: 10.64, cores: 16 })
    expect(loadOfMac('vm.loadavg: { 16.69 14.27 12.55 }\nhw.ncpu: 16\n')).toEqual({ load: 14.27, cores: 16 })
    expect(loadOfMac('')).toEqual({})
  })

  test('Linux: /proc/loadavg\'s second figure, and the processors /proc/cpuinfo lists', () => {
    expect(loadOfLinux('0.52 1.25 0.98 2/451 12345\n', 'processor\t: 0\nmodel name\t: x\n\nprocessor\t: 1\nmodel name\t: x\n')).toEqual({ load: 1.25, cores: 2 })
    expect(loadOfLinux('', '')).toEqual({})
  })
})

describe('0.7.136 /mm status says what the cap is and why', () => {
  test('the number, the memory step, memory and load now, the plan, and how many work', () => {
    const h: CapHeld = { ...capSettle(null, { total: 16 * GIB, kernel: 1, load: 4, cores: 8 }, NOW), tier: 'normal' }
    expect(capLine(h, 2)).toBe(
      'threads at once: 3 on this computer (16 GB of memory: 3 at once · memory normal · load 0.5 a core · plan normal) · 2 working now · over it the bridge starts and wakes nothing; what waits goes in pin order, soonest due first, and none of it is dropped',
    )
  })

  test('under pressure, on a conserve plan', () => {
    const h: CapHeld = { ...capSettle(null, { total: 48 * GIB, kernel: 2, load: 40, cores: 16 }, NOW), tier: 'conserve', five: 64, week: 41 }
    expect(capLine(h, 5)).toBe(
      'threads at once: 4 on this computer (48 GB of memory: 8 at once · memory under pressure: one fewer · load 2.5 a core: one fewer · plan conserve (5-hour 64%, weekly 41%): half) · 5 working now · over it the bridge starts and wakes nothing; what waits goes in pin order, soonest due first, and none of it is dropped',
    )
  })

  test('not read yet', () => {
    expect(capLine(null, null)).toBe('threads at once: not read yet on this computer')
  })
})

describe('0.7.137 the founder\'s number', () => {
  const GIB = 2 ** 30
  const held = (o: Partial<CapHeld>): CapHeld => ({ cap: 8, base: 8, level: 'normal', at: 0, read: true, total: 48 * GIB, ...o })
  test('no cap at normal or a warning, by memory or by load, whatever the plan\'s tier', () => {
    expect(capFor(held({}), true)).toBe(NO_CAP)
    expect(capFor(held({ kernel: 2, tier: 'save' }), true)).toBe(NO_CAP)
    expect(capFor(held({ load: 80, cores: 16 }), true)).toBe(NO_CAP)
  })
  test('one while memory is critical', () => {
    expect(capFor(held({ kernel: 4 }), true)).toBe(1)
  })
  test('a teammate\'s is 0.7.136\'s', () => {
    expect(capFor(held({ cap: 7, tier: 'conserve' }), false)).toBe(4)
    expect(wakeRoom(capFor(held({}), true), ['a', 'b', 'c'], ['d'])).toBe(NO_CAP)
  })
})
