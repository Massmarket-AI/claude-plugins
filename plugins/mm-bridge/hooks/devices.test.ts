// 0.7.148: every device on its own, under its person (brief-per-device 2026-12-18, Part BRIDGE BR-1 to BR-3).
//
// Rob, 2026-12-18: "Every device should be registered and tracked separately, but still underneath the worker who's using them."
// and "Otherwise, the system can't know when to show them a chip or when not."
//
// Every client, person and device below is made up.

import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import { deviceCall, deviceInUse, devicesOf, isServer, onNow, roleOf, serverHomeOf, withCardLine } from './devices'
import type { PinDevice } from './devices'
import { VERSION, computersIn } from './register'
import { teamFrom, teamText } from './team'
import { lastActiveOf, pinReport } from './threads'
import { CEDAR, CEDAR_KICKOFF, LONG, ME, NOW, ago, cedarAlone, person, proposals, starts, stepped, tickOnce, world } from './register-world.test-helper'

const HOUR = 3_600_000
const MINE = 'aaaaaaaaaaa1'
const WIN = '930fd0e20e88'
const MAC2 = '0dc9693568ea'
const HEL = 'bbbbbbbbbbb3'
type Dev = Record<string, unknown>
const dev = (over: Dev = {}): Dev => ({ name: 'Builder A', machine_id: MINE, label: `Mac ${MINE.slice(0, 6)}`, role: null, platform: 'darwin', state: 'in_use', current: true, reported_at: ago(0.1), last_active_at: ago(0.1), bridge_version: '0.7.148', items: [], extra: [], open_failure: null, ...over })
const win = (over: Dev = {}): Dev => dev({ machine_id: WIN, label: `Windows PC ${WIN.slice(0, 6)}`, platform: 'win32', current: false, ...over })
const cedarItem = (over: Dev = {}): Dev => ({ project_id: CEDAR, client: 'Cedar Dental', kind: 'task', tone: 'yellow', due_at: null, pinned: true, why_not: null, ...over })
const answer = (...devices: Dev[]) => ({ status: 200, body: { ok: true, reports: [], devices } })
const mac = (over: Record<string, unknown> = {}) => ({ member_email: ME, machine_id: 'mac000000001', platform: 'darwin', received_at: ago(1), ...over })
const computers = (...machines: Array<Record<string, unknown>>) => ({ status: 200, body: { ok: true, scope: ME, machines } })
const minutes = async (w: { clock: { advance: (ms: number) => Promise<void> } }, n: number) => {
  for (let i = 0; i < n; i++) await w.clock.advance(60_000)
}
const devWorld = (on: Parameters<typeof world>[0], more: Parameters<typeof world>[1] = {}) =>
  world(on, { tools: 'start', startMissing: true, feed: cedarAlone(), machineId: MINE, setupReport: () => computers(mac()), ...more, store: { 'mm.folder': { dir: '/work' }, ...(more.store ?? {}) } })
const LINE_THREAD = `The thread for Cedar Dental is on your Windows PC ${WIN.slice(0, 6)}.`
const LINE_CURRENT = `You're working on your Windows PC ${WIN.slice(0, 6)} now, so the thread starts there.`

describe('0.7.148 BR-1: the pin report says when this app was last used', () => {
  test('lastActiveOf: the newest lastActivityAt of the non-archived sessions; null when none has one', () => {
    expect(lastActiveOf([{ lastActivityAt: ago(3) }, { lastActivityAt: ago(1) }, { lastActivityAt: ago(0), isArchived: true }, {}])).toBe(ago(1))
    expect(lastActiveOf([{ lastActivityAt: 'not a time' }, {}])).toBe(null)
    expect(lastActiveOf([])).toBe(null)
  })

  test('pinReport carries last_active_at from the sessions it is given, and leaves it out with none', () => {
    const base = { now: NOW, listed: [], links: {}, thread: () => undefined, hidden: () => false, stayedOff: new Set<string>(), capped: new Set<string>(), byUs: () => false, client: () => undefined }
    expect(pinReport({ ...base, sessions: [{ lastActivityAt: ago(2) }, { lastActivityAt: ago(0.5) }] }).last_active_at).toBe(ago(0.5))
    expect('last_active_at' in pinReport({ ...base, sessions: [] })).toBe(false)
    expect('last_active_at' in pinReport(base)).toBe(false)
  })

  test('the sync posts it: the newest activity among the app\'s open threads', LONG, async ($, on) => {
    const w = world(on, { feed: cedarAlone(), bridgePins: () => ({ status: 200, body: { ok: true } }), self: { sessionId: 'local_self', title: 'New session', pinned: false, isArchived: false, lastActivityAt: new Date(NOW + 60_000).toISOString() } })
    await tickOnce($, w)
    const post = w.pinPosts.find(p => p.method === 'POST')
    // this thread's, the newest of the app's open threads
    expect(post?.body.last_active_at).toBe(new Date(NOW + 60_000).toISOString())
    // (resource feed v2) and this bridge's own version
    expect(post?.body.bridge_version).toBe(VERSION)
  })
})

describe('0.7.148 BR-2: the device rule, pure', () => {
  const pd = (over: Partial<PinDevice> = {}): PinDevice => ({ name: 'Builder A', id: MINE, label: 'Mac aaaaaa', server: false, current: true, reportedAt: NOW - HOUR / 4, threads: [], ...over })
  const other = (over: Partial<PinDevice> = {}): PinDevice => pd({ id: WIN, label: 'Windows PC 930fd0', current: false, ...over })

  test('§2: a server is role server, or no role on linux; a computer (or workstation) on linux says so', () => {
    expect(isServer(roleOf('server'), 'darwin')).toBe(true)
    expect(isServer(roleOf(null), 'linux')).toBe(true)
    expect(isServer(roleOf(undefined), 'Linux')).toBe(true)
    expect(isServer(roleOf('computer'), 'linux')).toBe(false)
    // resource feed v2: OW's typed column says workstation for a person's computer
    expect(roleOf('workstation')).toBe('computer')
    expect(isServer(roleOf('workstation'), 'linux')).toBe(false)
    expect(isServer(roleOf('something'), 'win32')).toBe(false)
  })

  test('D of one (or none): start', () => {
    expect(deviceCall([pd({ current: false })], MINE, CEDAR, 'Cedar Dental', NOW)).toEqual({ start: true })
    // a server with no thread for this client never counts as a second computer
    expect(deviceCall([pd(), other({ server: true })], MINE, CEDAR, 'Cedar Dental', NOW)).toEqual({ start: true })
  })

  test('(0.7.174) a thread their own server shows for the client: no computer starts a second one', () => {
    const server = (over: Partial<PinDevice> = {}) => other({ id: HEL, label: 'Server bbbbbb', server: true, threads: [CEDAR], ...over })
    const held = { start: false, line: 'The thread for Cedar Dental is on your server.' }
    expect(deviceCall([pd(), server()], MINE, CEDAR, 'Cedar Dental', NOW)).toEqual(held)
    // whichever computer asks, and before which of them is the current one
    expect(deviceCall([pd({ current: false }), other({ current: true }), server()], MINE, CEDAR, 'Cedar Dental', NOW)).toEqual(held)
    // ⛔ (0.7.177) silent for an hour: still no second thread by itself, and the card says why; after a day, or with no time, nothing
    const silent = { start: false, line: "I couldn't check your server. Cedar Dental had a thread there at the last look, so look there before you start a second one." }
    expect(deviceCall([pd(), server({ reportedAt: NOW - HOUR })], MINE, CEDAR, 'Cedar Dental', NOW)).toEqual(silent)
    expect(deviceCall([pd(), server({ reportedAt: NOW - 24 * HOUR })], MINE, CEDAR, 'Cedar Dental', NOW)).toEqual({ start: true })
    expect(deviceCall([pd(), server({ reportedAt: Number.NaN })], MINE, CEDAR, 'Cedar Dental', NOW)).toEqual({ start: true })
    // ⛔ (0.7.177) on another Claude account than the one signed in to here: the card names it
    const goso = server({ there: { [CEDAR]: { key: 'b'.repeat(16), account: 'goso' } } })
    expect(deviceCall([pd(), goso], MINE, CEDAR, 'Cedar Dental', NOW, null, 'a'.repeat(16))).toEqual({
      start: false,
      line: 'Cedar Dental also has a thread on your server, under the goso Claude account. Read it before you start a second one.',
    })
    expect(deviceCall([pd(), goso], MINE, CEDAR, 'Cedar Dental', NOW, null, 'b'.repeat(16))).toEqual(held)
    // another client's thread there holds nothing back
    expect(deviceCall([pd(), server({ threads: ['11111111-2222-4333-8444-555555555555'] })], MINE, CEDAR, 'Cedar Dental', NOW)).toEqual({ start: true })
    // a thread with nothing due counts too, from a server's report only: a computer's rows read as they did
    const rows = (role: string, id: string, platform: string) => ({ name: 'Builder A', machine_id: id, label: 'x', role, platform, state: 'in_use', reported_at: ago(0.1), items: [], extra: [{ project_id: CEDAR, client: 'Cedar Dental' }] })
    const read = devicesOf({ devices: [rows('computer', MINE, 'darwin'), rows('server', HEL, 'linux')] }, MINE)
    expect(read?.map(d => d.threads)).toEqual([[], [CEDAR]])
    // and the server's own report never holds the server itself back
    expect(deviceCall([server()], HEL, CEDAR, 'Cedar Dental', NOW)).toEqual({ start: true })
  })

  test('D of two: (a) another device that is on shows the thread: the card, its line', () => {
    expect(deviceCall([pd(), other({ threads: [CEDAR] })], MINE, CEDAR, 'Cedar Dental', NOW)).toEqual({ start: false, line: 'The thread for Cedar Dental is on your Windows PC 930fd0.' })
    // (0.7.159) one that has not reported for an hour is off, and holds nothing (a day until then)
    expect(deviceCall([pd(), other({ threads: [CEDAR], reportedAt: NOW - HOUR })], MINE, CEDAR, 'Cedar Dental', NOW)).toEqual({ start: true })
  })

  test("0.7.159 (Rob, 2026-12-22: their old machines, \"likely not on\"): a computer that is off never holds a start back", () => {
    const off = other({ current: true, activeAt: NOW - 2 * HOUR, reportedAt: NOW - 2 * HOUR })
    // still the current one in OW: this one starts it, with nothing typed here yet
    expect(deviceCall([pd({ current: false }), off], MINE, CEDAR, 'Cedar Dental', NOW)).toEqual({ start: true })
    // two that are on: exactly one starts it, the one they were active on last
    const third = pd({ id: 'cccccccccccc', label: 'Mac cccccc', current: false, activeAt: NOW - 4 * HOUR })
    const me = pd({ current: false, activeAt: NOW - 3 * HOUR })
    expect(deviceCall([me, off, third], MINE, CEDAR, 'Cedar Dental', NOW)).toEqual({ start: true })
    expect(deviceCall([me, off, third], third.id, CEDAR, 'Cedar Dental', NOW)).toEqual({ start: false, line: null })
    // and it is not where the person is
    expect(onNow([me, off, third], MINE, NOW).map(d => d.id)).toEqual([MINE, third.id])
    expect(deviceInUse(onNow([me, off], MINE, NOW), MINE, null)).toBeNull()
    // this computer's own last report never counts against it, nor does a server's
    expect(onNow([pd({ reportedAt: NOW - 9 * HOUR }), other({ server: true, reportedAt: Number.NaN })], MINE, NOW)).toHaveLength(2)
  })

  test('D of two: (b) this device is current: start; another is: the card, its line; none is: the card alone', () => {
    expect(deviceCall([pd(), other()], MINE, CEDAR, 'Cedar Dental', NOW)).toEqual({ start: true })
    expect(deviceCall([pd({ current: false }), other({ current: true })], MINE, CEDAR, 'Cedar Dental', NOW)).toEqual({ start: false, line: "You're working on your Windows PC 930fd0 now, so the thread starts there." })
    expect(deviceCall([pd({ current: false }), other()], MINE, CEDAR, 'Cedar Dental', NOW)).toEqual({ start: false, line: null })
  })

  test('devicesOf: the entries named as this device\'s, in use or quiet; null with no devices or no entry for this device', () => {
    const body = { devices: [dev({ items: [cedarItem()] }), win({ items: [cedarItem({ pinned: false, why_not: 'no_thread' })] }), win({ name: 'Builder B', machine_id: 'cccccccccccc' }), win({ machine_id: MAC2, state: 'idle' })] }
    const got = devicesOf(body, MINE)
    expect(got?.map(d => d.id)).toEqual([MINE, WIN])
    expect(got?.[0]?.threads).toEqual([CEDAR])
    expect(got?.[1]?.threads).toEqual([])
    expect(devicesOf({ reports: [] }, MINE)).toBe(null)
    expect(devicesOf(body, 'dddddddddddd')).toBe(null)
  })

  test('withCardLine: the line goes under the card\'s title and at the end of its brief, this tick only', () => {
    const card = { it: { projectId: CEDAR }, tldr: 'Cedar Dental needs you', prompt: CEDAR_KICKOFF }
    expect(withCardLine(card, NOW)).toBe(card)
  })
})

describe('0.7.155: the computer the person is on now (deviceInUse)', () => {
  const me = { name: 'A', id: MINE, label: 'Mac', server: false, current: false, reportedAt: NOW, threads: [] }
  const other = { ...me, id: WIN, label: 'Windows PC', current: true, activeAt: NOW - HOUR }
  test('the other one, only when OW holds it as current, says when they were active there, and they have not typed here since', () => {
    expect(deviceInUse([me, other], MINE, null)?.id).toBe(WIN)
    expect(deviceInUse([me, other], MINE, NOW - 2 * HOUR)?.id).toBe(WIN)
    expect(deviceInUse([me, other], MINE, NOW)).toBeNull()
    expect(deviceInUse([{ ...me, current: true }, other], MINE, null)).toBeNull()
    expect(deviceInUse([me, { ...other, activeAt: undefined }] as never, MINE, null)).toBeNull()
    // a server is never where they sit
    expect(deviceInUse([me, { ...other, server: true }], MINE, null)).toBeNull()
    expect(deviceInUse([me], MINE, null)).toBeNull()
  })
})

describe('0.7.148 BR-2: the bridge starts a missing thread per device', () => {
  test('the person on one device: the bridge starts the thread', LONG, async ($, on) => {
    const w = devWorld(on, { pinsRead: () => answer(dev()) })
    await tickOnce($, w)
    await minutes(w, 3)
    expect(starts(w).length).toBe(1)
    expect(proposals(w)).toEqual([])
  })

  test('two computers, this one current and no thread on the other: the bridge starts it (0.7.141 put up a card)', LONG, async ($, on) => {
    const w = devWorld(on, { pinsRead: () => answer(dev(), win()), setupReport: () => computers(mac(), mac({ machine_id: WIN, platform: 'win32' })) })
    await tickOnce($, w)
    await minutes(w, 3)
    expect(starts(w).length).toBe(1)
    expect(proposals(w)).toEqual([])
  })

  test('⛔ the other computer shows the client\'s thread: the card, with its line, and no start', LONG, async ($, on) => {
    const w = devWorld(on, { pinsRead: () => answer(dev(), win({ items: [cedarItem()] })) })
    await tickOnce($, w)
    await minutes(w, 3)
    expect(starts(w)).toEqual([])
    expect(proposals(w).length).toBe(1)
    expect(proposals(w)[0]?.args.prompt).toBe(stepped(`${CEDAR_KICKOFF}\n\n${LINE_THREAD}`))
  })

  // ⛔ (0.7.155, Rob 2026-12-22: "nothing should be served to profiles or devices not currently in use") Until 0.7.154 the card went up here.
  test('⛔ (0.7.155) the other computer is the one in use: no start and no card here, and OW is told why', LONG, async ($, on) => {
    const w = devWorld(on, { pinsRead: () => answer(dev({ current: false }), win({ current: true })), bridgePins: () => ({ status: 200, body: { ok: true } }) })
    await tickOnce($, w)
    await minutes(w, 12)
    expect(starts(w)).toEqual([])
    expect(proposals(w)).toEqual([])
    expect(w.pinPosts.at(-1)?.body.items.find(i => i.project_id === CEDAR)).toMatchObject({ why_not: 'no_thread', start_why: 'not_in_use' })
  })

  test('(0.7.155) and the person types here since: this computer is theirs again, and the thread starts', LONG, async ($, on) => {
    const w = devWorld(on, { pinsRead: () => answer(dev({ current: false }), win({ current: true })) })
    await tickOnce($, w)
    await minutes(w, 3)
    expect(starts(w)).toEqual([])
    await person($, 'Morning.')
    await minutes(w, 3)
    expect(starts(w).length).toBe(1)
  })

  test('⛔ the other computer is current, on an OW that does not say when they were active: the card, with its line, and no start', LONG, async ($, on) => {
    const w = devWorld(on, { pinsRead: () => answer(dev({ current: false }), win({ current: true, last_active_at: null })) })
    await tickOnce($, w)
    await minutes(w, 3)
    expect(starts(w)).toEqual([])
    expect(proposals(w)[0]?.args.prompt).toBe(stepped(`${CEDAR_KICKOFF}\n\n${LINE_CURRENT}`))
  })

  test('a server (role server, or no role on linux) is not in D: the bridge starts it', LONG, async ($, on) => {
    const w = devWorld(on, { pinsRead: () => answer(dev(), win({ machine_id: HEL, role: null, platform: 'linux', current: true, label: `Server ${HEL.slice(0, 6)}` })) })
    await tickOnce($, w)
    await minutes(w, 3)
    expect(starts(w).length).toBe(1)
  })

  test('the read stands for 30 minutes', LONG, async ($, on) => {
    const urls: string[] = []
    const w = devWorld(on, { pinsRead: url => (urls.push(url), answer(dev())) })
    await tickOnce($, w)
    await minutes(w, 20)
    expect(urls.length).toBe(1)
  })

  describe('fallbacks: 0.7.141\'s rule, exactly', () => {
    test('an OW from before (no devices): one computer in 4 days, the bridge starts it', LONG, async ($, on) => {
      const w = devWorld(on, { pinsRead: () => ({ status: 200, body: { ok: true, reports: [] } }) })
      await tickOnce($, w)
      await minutes(w, 3)
      expect(starts(w).length).toBe(1)
    })

    test('⛔ an OW from before and two computers: the card, with no added line', LONG, async ($, on) => {
      const w = devWorld(on, { pinsRead: () => ({ status: 200, body: { ok: true, reports: [] } }), setupReport: () => computers(mac(), mac({ machine_id: WIN, platform: 'win32' })) })
      await tickOnce($, w)
      await minutes(w, 3)
      expect(starts(w)).toEqual([])
      expect(proposals(w)[0]?.args.prompt).toBe(stepped(CEDAR_KICKOFF))
    })

    const two = () => computers(mac(), mac({ machine_id: WIN, platform: 'win32' }))
    const fallsBack = (pinsRead: () => { status: number; body?: unknown } | 'network') => async ($: Parameters<typeof tickOnce>[0], on: Parameters<typeof world>[0]) => {
      const w = devWorld(on, { pinsRead, setupReport: two })
      await tickOnce($, w)
      await minutes(w, 3)
      expect(starts(w)).toEqual([])
      expect(proposals(w).length).toBe(1)
    }
    test('⛔ no entry for this device: 0.7.141\'s rule (two computers: the card)', LONG, fallsBack(() => answer(win())))
    test('⛔ no answer from OW: 0.7.141\'s rule (two computers: the card)', LONG, fallsBack(() => 'network'))
    test('⛔ OW without the route: 0.7.141\'s rule (two computers: the card)', LONG, fallsBack(() => ({ status: 404, body: { error: 'not_found' } })))

    test('no machine id here: 0.7.141\'s rule, and OW\'s devices are not read', LONG, async ($, on) => {
      const urls: string[] = []
      const w = devWorld(on, { machineId: undefined, pinsRead: url => (urls.push(url), answer(dev())) })
      await tickOnce($, w)
      await minutes(w, 3)
      expect(urls).toEqual([])
      expect(starts(w).length).toBe(1)
    })
  })

  test('computersIn: a server by §2 (role server, or no role on linux); a linux computer that says so counts', () => {
    expect(computersIn({ machines: [mac(), mac({ machine_id: 'b', platform: 'linux' })] }, ME, NOW)).toBe(1)
    expect(computersIn({ machines: [mac(), mac({ machine_id: 'b', platform: 'linux', report: { device_role: 'computer' } })] }, ME, NOW)).toBe(2)
    expect(computersIn({ machines: [mac(), mac({ machine_id: 'b', platform: 'darwin', report: { device_role: 'server' } })] }, ME, NOW)).toBe(1)
  })
})

describe('0.7.148 BR-3 and BR-8: mm team shows each device under its person', () => {
  const read = (devices?: unknown[]) =>
    teamFrom({
      ok: true,
      at: new Date(NOW).toISOString(),
      partial: [],
      people: [{ name: 'Builder A', me: true, report: { reported_at: ago(0.5), items: [], extra: [] }, bridge_seen_at: ago(0.5), running: [], assigned: [], ...(devices ? { devices } : {}) }],
    })
  const tdev = (over: Dev = {}): Dev => ({ machine_id: WIN, label: 'Windows PC 930fd0', role: 'computer', platform: 'win32', state: 'in_use', current: true, last_seen_at: ago(26), last_active_at: ago(26), bridge_version: '0.7.140', bridge_reported_at: ago(26), hook_version: '0.14.2', autoupdate: false, plugin_scope: 'local', pins: { pinned: 3, should: 5, no_thread: 1 }, chips_open: 0, problems: [], room: null, ...over })

  test('no devices from OW: today\'s output, unchanged', () => {
    const before = teamText(read(), NOW)
    expect(before).not.toContain('bridge ')
    expect(before.split('\n')[1]).toBe('Builder A · Nothing to pin | as of 10:30 AM')
  })

  test('in use, then quiet, each under the person\'s line; the ⚠ line with problems; idle ones folded', () => {
    const t = read([
      tdev({ problems: [{ code: 'bridge_behind', text: 'Bridge 0.7.140; the team is on 0.7.148' }, { code: 'autoupdate_off', text: 'Plugin updates are off' }] }),
      tdev({ machine_id: MAC2, label: 'Mac 0dc969', state: 'quiet', current: false, bridge_version: null, hook_version: null, last_seen_at: ago(3), pins: null }),
      tdev({ machine_id: 'eeeeeeeeeee1', label: 'Mac eeeeee', state: 'idle', current: false }),
      tdev({ machine_id: 'eeeeeeeeeee2', label: 'Mac eeeee2', state: 'idle', current: false }),
    ])
    const lines = teamText(t, NOW).split('\n')
    expect(lines.slice(1, 6)).toEqual([
      'Builder A · Nothing to pin | as of 10:30 AM',
      '  Windows PC 930fd0 (current) · bridge 0.7.140 · tracker 0.14.2 · last used 1d ago · 3 of 5 pinned',
      '  ⚠ Bridge 0.7.140; the team is on 0.7.148; Plugin updates are off',
      '  Mac 0dc969 · bridge none · tracker none · last used 3h ago',
      '  2 retired device(s)',
    ])
  })

  test('BR-8: a device with a reading adds its load, free memory and disk', () => {
    const GIB = 2 ** 30
    const t = read([tdev({ room: { at: ago(0.05), load5: 31.04, cores: 16, mem_free_bytes: 6.4 * GIB, mem_total_bytes: 64 * GIB, disk_free_bytes: 12 * GIB, threads_working: 4 }, problems: [{ code: 'disk_low', text: 'Disk nearly full: 12 GB free' }] })])
    const lines = teamText(t, NOW).split('\n')
    expect(lines[2]).toBe('  Windows PC 930fd0 (current) · bridge 0.7.140 · tracker 0.14.2 · last used 1d ago · 3 of 5 pinned · load 31.0/16 · 6 GB free · disk 12 GB')
    expect(lines[3]).toBe('  ⚠ Disk nearly full: 12 GB free')
  })
})
