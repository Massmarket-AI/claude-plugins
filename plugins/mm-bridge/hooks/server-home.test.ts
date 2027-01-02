// 0.7.177: a client whose thread runs on the person's own server (brief 2026-12-27).
//
// Rob, 2026-12-27: "the start missing threads should be accurate no matter if the client threads are open on my mac or the server,
// it needs to be based off the profile im in".
//
// Every client, person, account and device below is made up.

import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import type { PinDevice } from './devices'
import { SERVER_KNOWN_MS, SERVER_SEEN_MS, heldThere, holdOf, markLine, markWords, readHome, readMark, serverLink, serverRows, serverThreads } from './server-home'
import type { ServerHome, ServerThread } from './server-home'

const NOW = Date.parse('2026-12-28T15:00:00Z')
const CEDAR = '0c0c0c0c-1111-4222-8333-444444444444'
const BIRCH = '0d0d0d0d-1111-4222-8333-444444444444'
const MINE = 'aaaaaaaaaaa1'
const HEL = 'bbbbbbbbbbb3'
const KEY_A = 'a'.repeat(16)
const KEY_B = 'b'.repeat(16)
const LINK = 'https://claude.ai/code/session_01AbCdEfGhIjKlMn'
const home = (t: Partial<ServerThread> = {}, key = KEY_A): ServerHome => ({ key, threads: { [CEDAR]: { seen: NOW - 60_000, key: KEY_A, account: 'main', link: LINK, ...t } } })
const device = (over: Partial<PinDevice> = {}): PinDevice => ({ name: 'Builder A', id: HEL, label: 'Server bbbbbb', server: true, current: false, reportedAt: NOW - 60_000, threads: [], ...over })

describe('holdOf: the one rule', () => {
  test('the same profile, reported now: here', () => {
    expect(holdOf(home(), CEDAR, NOW)).toEqual({ how: 'here', account: 'main', link: LINK })
    expect(holdOf(home(), CEDAR.toUpperCase(), NOW)?.how).toBe('here')
    expect(heldThere(home(), CEDAR, NOW)).toBe(true)
  })

  test('a report that names no profile: here, as a report from before this version always was', () => {
    expect(holdOf(home({ key: undefined }), CEDAR, NOW)?.how).toBe('here')
    expect(holdOf(home({ key: undefined }, ''), CEDAR, NOW)?.how).toBe('here')
  })

  test("⛔ the report names a profile and this computer's own cannot be read: other, so the client is never hidden", () => {
    expect(holdOf(home({ account: 'goso' }, ''), CEDAR, NOW)).toEqual({ how: 'other', account: 'goso', link: LINK })
    expect(heldThere(home({}, ''), CEDAR, NOW)).toBe(false)
  })

  test('another profile: other, with its account, and not held', () => {
    expect(holdOf(home({ key: KEY_B, account: 'goso' }), CEDAR, NOW)).toEqual({ how: 'other', account: 'goso', link: LINK })
    expect(heldThere(home({ key: KEY_B }), CEDAR, NOW)).toBe(false)
  })

  test('⛔ turned off there: off, on whichever account, and not held; after an hour unchecked like any other', () => {
    expect(holdOf(home({ off: true, link: undefined }), CEDAR, NOW)).toEqual({ how: 'off', account: 'main' })
    expect(holdOf(home({ off: true, key: KEY_B, account: 'goso', link: undefined }), CEDAR, NOW)).toEqual({ how: 'off', account: 'goso' })
    expect(heldThere(home({ off: true }), CEDAR, NOW)).toBe(false)
    expect(holdOf(home({ off: true, seen: NOW - SERVER_SEEN_MS }), CEDAR, NOW)?.how).toBe('unchecked')
  })

  test('two workspaces of one account are two profiles: signed in to the second, the first one\'s thread is on another', () => {
    expect(holdOf(home({}, KEY_B), CEDAR, NOW)?.how).toBe('other')
    expect(holdOf(home({}, KEY_A), CEDAR, NOW)?.how).toBe('here')
  })

  test('the report an hour old: unchecked, whichever account; a day old: nothing', () => {
    for (const key of [KEY_A, KEY_B]) {
      expect(holdOf(home({ seen: NOW - SERVER_SEEN_MS + 1, key }), CEDAR, NOW)?.how).toBe(key === KEY_A ? 'here' : 'other')
      expect(holdOf(home({ seen: NOW - SERVER_SEEN_MS, key }), CEDAR, NOW)?.how).toBe('unchecked')
      expect(holdOf(home({ seen: NOW - SERVER_KNOWN_MS + 1, key }), CEDAR, NOW)?.how).toBe('unchecked')
      expect(holdOf(home({ seen: NOW - SERVER_KNOWN_MS, key }), CEDAR, NOW)).toBe(null)
    }
    // the server's clock ahead of this computer's by a little is no silence; by hours it is
    expect(holdOf(home({ seen: NOW + 60_000 }), CEDAR, NOW)?.how).toBe('here')
    expect(holdOf(home({ seen: NOW + 2 * SERVER_SEEN_MS }), CEDAR, NOW)?.how).toBe('unchecked')
  })

  test('no server, no home, another client: null', () => {
    expect(holdOf(undefined, CEDAR, NOW)).toBe(null)
    expect(holdOf(null, CEDAR, NOW)).toBe(null)
    expect(holdOf(home(), BIRCH, NOW)).toBe(null)
  })

  test('a private thread is held like any other and says nothing but that it is there, and whether it is pinned', () => {
    const rows = serverRows([], [{ project_id: CEDAR, client: null, by: 'bridge', private: true, profile_key: KEY_A, account: 'main', link: LINK, pinned: true, title: 'x' }])
    expect(rows).toEqual({ [CEDAR]: { key: KEY_A, account: 'main', private: true, pinned: true } })
    const said = (pinned: unknown) => serverRows([], [{ project_id: CEDAR, client: null, by: 'bridge', private: true, pinned, needs: true }])[CEDAR]
    expect([said(false), said(undefined), said('yes')]).toEqual([{ private: true, pinned: false }, { private: true }, { private: true }])
    // any other extra row still says nothing of a pin
    expect(serverRows([], [{ project_id: CEDAR, client: 'Cedar Dental', by: 'bridge', pinned: true }])[CEDAR]).toEqual({})
    expect(readHome({ key: KEY_A, threads: { [CEDAR]: { ...rows[CEDAR], seen: NOW } } })?.threads[CEDAR]).toEqual({ ...rows[CEDAR], seen: NOW } as never)
    expect(holdOf({ key: KEY_A, threads: { [CEDAR]: { ...rows[CEDAR], seen: NOW } } }, CEDAR, NOW)).toEqual({ how: 'here', account: 'main', private: true })
  })
})

describe('what a report says', () => {
  test('items with their pin, extra without one, no_thread is none; a value of another form is dropped', () => {
    const rows = serverRows(
      [
        { project_id: CEDAR.toUpperCase(), pinned: false, why_not: null, link: LINK, profile_key: KEY_A, account: 'main' },
        { project_id: BIRCH, pinned: false, why_not: 'no_thread' },
        { project_id: 'not-an-id', pinned: true },
        null,
      ],
      [{ project_id: CEDAR, link: 'https://claude.ai/code/session_other0000' }, { project_id: '0e0e0e0e-1111-4222-8333-444444444444', pinned: true, link: 'http://claude.ai/code/session_01AbCdEfGhIjKlMn', profile_key: 'nope', account: 'someone@example.com' }],
    )
    expect(rows).toEqual({ [CEDAR]: { key: KEY_A, account: 'main', link: LINK, pinned: false }, '0e0e0e0e-1111-4222-8333-444444444444': {} })
    expect(serverRows(undefined, 'x')).toEqual({})
    expect(serverRows([], [{ project_id: CEDAR, off: true }, { project_id: BIRCH, off: 'yes' }])).toEqual({ [CEDAR]: { off: true }, [BIRCH]: {} })
  })

  test('only the one form of link', () => {
    expect(serverLink(LINK)).toBe(LINK)
    for (const bad of [`${LINK}/x`, `${LINK}?a=b`, 'https://claude.ai.example.com/code/session_01AbCdEfGhIjKlMn', 'https://claude.ai/chat/1', 'claude://claude.ai/code/session_01AbCdEfGhIjKlMn', 7, undefined]) expect(serverLink(bad)).toBe(undefined)
  })

  test('servers other than this device; of two, the newer report; a list an older version kept has the ids alone', () => {
    expect(serverThreads([device({ there: { [CEDAR]: { key: KEY_A } } })], HEL)).toEqual({})
    expect(serverThreads([device({ server: false, threads: [CEDAR] })], MINE)).toEqual({})
    expect(serverThreads([device({ threads: [CEDAR] })], MINE)).toEqual({ [CEDAR]: { seen: NOW - 60_000 } })
    expect(serverThreads([device({ there: { [CEDAR]: { key: KEY_A } } }), device({ id: 'cccccccccccc', reportedAt: NOW - 5_000, there: { [CEDAR]: { key: KEY_B } } })], MINE)).toEqual({ [CEDAR]: { key: KEY_B, seen: NOW - 5_000 } })
    expect(serverThreads([device({ reportedAt: Number.NaN, threads: [CEDAR] })], MINE)).toEqual({})
    // the running one of two is the client's thread, whichever server reported last
    const on = device({ there: { [CEDAR]: { key: KEY_A } } })
    const off = device({ id: 'cccccccccccc', reportedAt: NOW - 5_000, there: { [CEDAR]: { off: true } } })
    for (const both of [[on, off], [off, on]]) expect(serverThreads(both, MINE)).toEqual({ [CEDAR]: { key: KEY_A, seen: NOW - 60_000 } })
  })
})

describe('what was stored is read back as data', () => {
  test('a home', () => {
    expect(readHome(home())).toEqual(home())
    expect(readHome(home({ off: true }))).toEqual(home({ off: true }))
    expect(readHome(home({ private: true, link: undefined }))).toEqual({ key: KEY_A, threads: { [CEDAR]: { seen: NOW - 60_000, key: KEY_A, account: 'main', private: true } } })
    for (const bad of [undefined, null, [], 'x', {}, { key: KEY_A, threads: {} }, { threads: { [CEDAR]: { seen: 'x' } } }, { threads: { nope: { seen: 1 } } }]) expect(readHome(bad)).toBe(undefined)
    expect(readHome({ key: 'nope', threads: { [CEDAR]: { seen: NOW, key: 'nope', link: 'https://example.com/' } } })).toEqual({ key: '', threads: { [CEDAR]: { seen: NOW } } })
  })

  test('a mark', () => {
    expect(readMark({ how: 'other', account: 'goso', link: LINK })).toEqual({ how: 'other', account: 'goso', link: LINK })
    expect(readMark({ how: 'here', private: true, link: LINK })).toEqual({ how: 'here', private: true })
    expect(readMark({ how: 'off', account: 'main' })).toEqual({ how: 'off', account: 'main' })
    expect(readMark({ how: 'gone' })).toBe(undefined)
    expect(readMark(null)).toBe(undefined)
  })
})

describe('the words', () => {
  test('each case, and a sign-in with no name worth saying', () => {
    expect(markWords({ how: 'here' })).toBe('on your server')
    expect(markWords({ how: 'other', account: 'goso' })).toBe('also on your server, under the goso Claude account')
    expect(markWords({ how: 'other', account: 'own' })).toBe('also on your server, under another Claude account')
    expect(markWords({ how: 'off', account: 'goso' })).toBe('turned off on your server')
    expect(markLine({ how: 'off' }, 'Cedar Dental')).toBe('The thread for Cedar Dental is on your server, turned off. Turn it back on there instead of starting a second one.')
    expect(markWords({ how: 'unchecked' })).toBe("couldn't check your server")
    expect(markLine({ how: 'here' }, 'Cedar Dental')).toBe('The thread for Cedar Dental is on your server.')
    expect(markLine({ how: 'other' }, 'Cedar Dental')).toContain('under another Claude account')
  })
})
