// (0.7.144) The bridge half of the 4-day idle-machine cutoff (OW PR 1242, merged 2026-12-17). Every OW request names this computer
// (X-MM-Machine, the tracking hook's own id); when OW answers the pin report with `machine_idle: true`, the bridge acts on nothing
// here until the computer reports again, and learns that from a read-only setup report every 5 minutes. Every client is made up.

import type { On } from 'claude-code'
import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import type { WorldOptions } from './register-world.test-helper'
import { ACME, LONG, ME, SELF, closeouts, feed, minutesOn, tickOnce, tool, world } from './register-world.test-helper'
import { MACHINE_ID, MACHINE_ID_BLOCK } from './machine'

const ID = 'a1b2c3d4e5f6'
const IDLE = { status: 200, body: { ok: true, stored: false, machine_idle: true, last_active_at: '2026-12-10T15:00:00.000Z' } }
const TAKEN = { status: 200, body: { ok: true, stored: true } }
const report = (idle: boolean, machine = ID) => ({ status: 200, body: { ok: true, scope: 'self', machines: [{ member_email: ME, machine_id: machine, platform: 'darwin', received_at: '2026-12-10T15:00:00.000Z', idle }], counts: { active: idle ? 0 : 1, idle: idle ? 1 : 0 }, idle_after_hours: 96 } })
const idleWorld = (on: On, over: WorldOptions = {}) => world(on, { feed: feed(), machineId: ID, bridgePins: () => TAKEN, store: { 'mm.links': { [ACME]: SELF } }, ...over })
const idleReads = (w: { fetched: string[] }) => w.fetched.filter(u => u.includes('/setup-report?') && u.includes('include_idle=1'))

describe('0.7.144 the idle-machine cutoff, the bridge half', () => {
  test('(0.7.152) the id is the hook\'s: its machine-id block run as written by node, the computer\'s own id and never the host name', () => {
    expect(MACHINE_ID[0]).toBe('node')
    expect(MACHINE_ID[1]).toBe('-e')
    expect(MACHINE_ID[2].startsWith(MACHINE_ID_BLOCK)).toBe(true)
    expect(MACHINE_ID[2].slice(MACHINE_ID_BLOCK.length)).toContain('mmMachineIds()')
    expect(MACHINE_ID_BLOCK.startsWith('// ===== BEGIN MACHINE ID (hook 0.17.3) =====')).toBe(true)
    expect(MACHINE_ID_BLOCK.endsWith('// ===== END MACHINE ID =====')).toBe(true)
    for (const source of ['IOPlatformUUID', 'MachineGuid', '/etc/machine-id', '/var/lib/dbus/machine-id', 'machine-id.json', 'createHash("sha256")']) {
      expect(MACHINE_ID_BLOCK).toContain(source)
    }
  })

  test('every OW request names this computer; the id is worked out once and kept', LONG, async ($, on) => {
    const w = idleWorld(on)
    await tickOnce($, w)
    expect(w.pinPosts.length).toBeGreaterThan(0)
    expect(w.pinPosts.at(-1)?.headers['X-MM-Machine']).toBe(ID)
    await minutesOn(w, 30)
    expect(w.pinPosts.every(p => p.headers['X-MM-Machine'] === ID)).toBe(true)
    expect(w.idRuns.length).toBe(1)
    expect(w.stored['mm.machine']).toMatchObject({ id: ID })
  })

  test('(0.7.152) the id before 0.7.152 goes as X-MM-Machine-Legacy, and is kept beside the id', LONG, async ($, on) => {
    const w = idleWorld(on, { machineLegacy: '08ff60cfaaec' })
    await tickOnce($, w)
    expect(w.pinPosts.length).toBeGreaterThan(0)
    expect(w.pinPosts.at(-1)?.headers['X-MM-Machine']).toBe(ID)
    expect(w.pinPosts.at(-1)?.headers['X-MM-Machine-Legacy']).toBe('08ff60cfaaec')
    expect(w.stored['mm.machine']).toMatchObject({ v: 2, id: ID, legacy: '08ff60cfaaec' })
    expect(w.idRuns.length).toBe(1)
  })

  test('(0.7.152) an id kept by 0.7.151 or older (the host-name id, no version) is never used: the id is worked out again', LONG, async ($, on) => {
    const w = idleWorld(on, { store: { 'mm.links': { [ACME]: SELF }, 'mm.machine': { id: '92757b45de30', at: Number.MAX_SAFE_INTEGER } } })
    await tickOnce($, w)
    expect(w.idRuns.length).toBe(1)
    expect(w.pinPosts.at(-1)?.headers['X-MM-Machine']).toBe(ID)
    expect(w.pinPosts.every(p => p.headers['X-MM-Machine'] !== '92757b45de30')).toBe(true)
    expect(w.pinPosts.at(-1)?.headers['X-MM-Machine-Legacy']).toBeUndefined()
    expect(w.stored['mm.machine']).toMatchObject({ v: 2, id: ID, legacy: null })
  })

  test('without node, OW is asked as before 0.7.144, and the id is tried again only after an hour', LONG, async ($, on) => {
    const w = idleWorld(on, { machineId: undefined })
    await tickOnce($, w)
    expect(w.pinPosts.length).toBeGreaterThan(0)
    expect(w.pinPosts.at(-1)?.headers['X-MM-Machine']).toBeUndefined()
    await minutesOn(w, 30)
    expect(w.idRuns.length).toBe(1)
    expect(w.ran).toEqual([])
  })

  test('an idle answer: no sync, no pin report, a read-only check every 5 minutes; back the moment the computer reports', LONG, async ($, on) => {
    let pins: typeof IDLE | typeof TAKEN = IDLE
    let seen = report(true)
    const w = idleWorld(on, { bridgePins: () => pins, setupReport: () => seen })
    await tickOnce($, w)
    expect(w.stored['mm.machineIdle']).toMatchObject({ lastActive: '2026-12-10T15:00:00.000Z' })
    // the idle computer's report was not stored, so its hash is not kept: the first sync once it is back sends it again
    expect(w.stored['mm.pinReport']).toBeUndefined()
    const syncs = closeouts(w)
    const posts = w.pinPosts.length
    await minutesOn(w, 16)
    expect(closeouts(w)).toBe(syncs)
    expect(w.pinPosts.length).toBe(posts)
    expect(idleReads(w).length).toBeGreaterThanOrEqual(2)
    expect(idleReads(w).length).toBeLessThanOrEqual(4)
    expect(idleReads(w).every(u => u.includes(`member=${encodeURIComponent(ME)}`))).toBe(true)
    expect(await tool($, 'status')).toContain('idle on OW: yes, no setup report from this computer since 2026-12-10T15:00:00.000Z')
    // the person opens Claude Code there: the hook reports, OW marks the computer active, and the bridge acts again
    seen = report(false)
    pins = TAKEN
    await minutesOn(w, 11)
    expect(w.stored['mm.machineIdle']).toBeNull()
    expect(closeouts(w)).toBeGreaterThan(syncs)
    expect(w.pinPosts.length).toBeGreaterThan(posts)
    expect(w.stored['mm.pinReport']).toMatchObject({ at: expect.any(Number) })
    expect(await tool($, 'status')).not.toContain('idle on OW')
  })

  test('a failed read, or another computer\'s row, keeps it quiet', LONG, async ($, on) => {
    let seen: ReturnType<typeof report> | { status: number } = { status: 500 }
    const w = idleWorld(on, { bridgePins: () => IDLE, setupReport: () => seen })
    await tickOnce($, w)
    const syncs = closeouts(w)
    await minutesOn(w, 11)
    seen = report(false, 'ffffffffffff')
    await minutesOn(w, 11)
    expect(w.stored['mm.machineIdle']).toMatchObject({ since: expect.any(Number) })
    expect(closeouts(w)).toBe(syncs)
  })
})
