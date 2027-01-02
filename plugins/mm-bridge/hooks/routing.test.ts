// Chip routing by load (0.7.143): a new client thread opens on the person's computer by default, and on mm-hel1 when the work is
// long-running or the computer is short and the server has room. Rob, 2026-12-15: "build the chip routing" (the design's section 7).
//
// Every client and thread below is made up.

import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import { SERVER_FRESH_MS, SERVER_MAX_LOAD, SERVER_MINE_MAX, SERVER_MIN_FREE, computerShort, routeFor, serverRoomNow, serverRoomOf } from './load'
import { serverRoomOfStored } from './register-pure'
import { CEDAR, LONG, NOW, feed, kickoffsOf, mm, world } from './register-world.test-helper'

const GIB = 2 ** 30
const room = (o: Partial<{ at: number; free: number; load: number; mine: number }> = {}) => ({ at: NOW, free: 30 * GIB, load: 6, ...o })
const HOST = 'mm-hel1 (server)'

describe('0.7.143: the rule (load.ts)', () => {
  test('the person\'s computer by default; the server only for long work or a short computer, with room there and a saved connection', () => {
    expect(routeFor({ long: false, short: false, server: room(), now: NOW, host: HOST }).where).toBe('here')
    expect(routeFor({ long: true, short: false, server: room(), now: NOW, host: HOST }).where).toBe('server')
    expect(routeFor({ long: false, short: true, server: room(), now: NOW, host: HOST }).where).toBe('server')
    expect(routeFor({ long: true, short: true, server: room(), now: NOW, host: null })).toEqual({ where: 'here', why: 'no SSH connection to the server saved in your app' })
  })

  test('⛔ never the server under 8 GB free, over load 16 (an OW that sends no cores; 0.7.148 room.test.ts has the load a core), over 6 GB of the person\'s own, or with an old or missing reading: "server full"', () => {
    const full = (r: ReturnType<typeof room> | null) => routeFor({ long: true, short: true, server: r, now: NOW, host: HOST })
    expect(full(room({ free: SERVER_MIN_FREE - 1 })).where).toBe('here')
    expect(full(room({ free: SERVER_MIN_FREE })).where).toBe('server')
    expect(full(room({ load: SERVER_MAX_LOAD + 0.1 })).where).toBe('here')
    expect(full(room({ load: SERVER_MAX_LOAD })).where).toBe('server')
    expect(full(room({ mine: SERVER_MINE_MAX + 1 })).where).toBe('here')
    expect(full(room({ mine: SERVER_MINE_MAX })).where).toBe('server')
    // (0.7.158) OW lends more while the server has room, and says less when it does not
    expect(full(room({ mine: 7 * GIB, mineMax: 10 * GIB })).where).toBe('server')
    expect(full(room({ mine: 10 * GIB + 1, mineMax: 10 * GIB })).where).toBe('here')
    expect(serverRoomNow(room({ mine: 7 * GIB, mineMax: 6 * GIB }), NOW).why).toBe('server full: your account uses 7.0 GB there, over 6')
    expect(full(room({ at: NOW - SERVER_FRESH_MS })).where).toBe('here')
    expect(full(null).where).toBe('here')
    for (const r of [room({ free: GIB }), room({ load: 40 }), room({ mine: 7 * GIB }), null]) expect(full(r).why).toMatch(/^server full/)
    expect(serverRoomNow(room(), NOW).ok).toBe(true)
  })

  test('the feed\'s reading is read strictly; a short computer is a warning or worse, or no room under its cap', () => {
    expect(serverRoomOf({ at: new Date(NOW).toISOString(), free_bytes: 10 * GIB, load5: 3, mine_bytes: GIB })).toEqual({ at: NOW, free: 10 * GIB, load: 3, mine: GIB })
    expect(serverRoomOf({ at: NOW, free_bytes: -1, load5: 3 })).toBeNull()
    expect(serverRoomOf({ at: 'soon', free_bytes: 1, load5: 1 })).toBeNull()
    expect(serverRoomOf(null)).toBeNull()
    // (0.7.158) what OW allows this account now, kept through the store; anything else is left out
    expect(serverRoomOf({ at: NOW, free_bytes: 40 * GIB, load5: 3, mine_bytes: 7 * GIB, mine_max_bytes: 10 * GIB })).toEqual({ at: NOW, free: 40 * GIB, load: 3, mine: 7 * GIB, mineMax: 10 * GIB })
    expect(serverRoomOfStored({ at: NOW, free: 40 * GIB, load: 3, mine: 7 * GIB, mineMax: 10 * GIB })).toEqual({ at: NOW, free: 40 * GIB, load: 3, mine: 7 * GIB, mineMax: 10 * GIB })
    for (const v of [0, -1, '10', null]) expect(serverRoomOf({ at: NOW, free_bytes: GIB, load5: 3, mine_max_bytes: v })).toEqual({ at: NOW, free: GIB, load: 3 })
    expect(computerShort(null, 0)).toBe(true)
    expect(computerShort(null, 2)).toBe(false)
    expect(computerShort({ cap: 3, base: 3, level: 'warning', at: NOW, read: true, kernel: 2 } as never, 2)).toBe(true)
  })
})

describe('0.7.143: kickoffs opens a routed thread on mm-hel1, and the Start button says so', () => {
  const settings = (configs: unknown) => ({ '/home/someone/.claude/settings.json': { text: JSON.stringify({ sshConfigs: configs }), mtimeMs: NOW } })
  const withServer = (r: unknown) => feed({ server_room: r } as never)
  const fresh = { at: new Date(NOW).toISOString(), free_bytes: 30 * GIB, load5: 6, mine_bytes: GIB }

  test('"kickoffs <client> on mm-hel1" with room there: start_session gets target ssh and the saved connection', LONG, async ($, on) => {
    world(on, { tools: 'start', feed: withServer(fresh), files: settings([{ id: 'mm-hel1-rob', name: HOST, sshHost: 'mm-hel1-rob' }]) })
    await mm($, '')
    const k = (await kickoffsOf($, 'cedar on mm-hel1'))[0]
    expect(k?.arguments).toMatchObject({ initiation: 'user_asked', target: 'ssh', host: HOST })
  })

  test('⛔ the server full, no reading, or no saved connection: it opens here, with no target', LONG, async ($, on) => {
    world(on, { tools: 'start', feed: withServer({ ...fresh, free_bytes: 2 * GIB }), files: settings([{ id: 'mm-hel1-rob', name: HOST, sshHost: 'mm-hel1-rob' }]) })
    await mm($, '')
    const k = (await kickoffsOf($, 'cedar on mm-hel1'))[0]
    expect(k?.arguments.target).toBeUndefined()
    expect(k?.arguments.host).toBeUndefined()
  })

  test('no saved connection to mm-hel1: here', LONG, async ($, on) => {
    world(on, { tools: 'start', feed: withServer(fresh), files: settings([{ id: 'devbox', name: 'devbox', sshHost: 'devbox' }]) })
    await mm($, '')
    expect((await kickoffsOf($, 'cedar on mm-hel1'))[0]?.arguments.target).toBeUndefined()
  })

  test('a client with nothing long and a computer with room: here, by default', LONG, async ($, on) => {
    world(on, { tools: 'start', feed: withServer(fresh), files: settings([{ id: 'mm-hel1-rob', name: HOST, sshHost: 'mm-hel1-rob' }]) })
    await mm($, '')
    const k = (await kickoffsOf($, 'cedar'))[0]
    expect(k?.client).toBe('Cedar Dental')
    expect(k?.arguments.target).toBeUndefined()
    expect(CEDAR).toBeTruthy()
  })
})
