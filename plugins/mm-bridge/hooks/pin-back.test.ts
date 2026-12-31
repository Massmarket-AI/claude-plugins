// 0.7.195: an unpin is watched until it is seen to hold (pin-back.ts). Every time below is made up.
import { describe, expect, test } from 'claude-code/testing'
import { BREAK_MS, FORGET_MS, HOLDS_MS, tookOffNow } from './pin-back'
import { SERVER_KNOWN_MS, SERVER_SEEN_MS, holdOf, readHome } from './server-home'

const NOW = 1_800_000_000_000
const MIN = 60_000
const rec = (ago: number, last = ago) => ({ at: NOW - ago, from: NOW - ago, last: NOW - last })

describe('a pin that was taken off', () => {
  test('back after a break is the app\'s; with none, or once the person wrote there, it is theirs', () => {
    expect(tookOffNow(rec(BREAK_MS + 1), true, 0, NOW)).toBe('back')
    expect(tookOffNow(rec(BREAK_MS), true, 0, NOW)).toBe('over')
    expect(tookOffNow(rec(20 * MIN), true, NOW - MIN, NOW)).toBe('over')
    expect(tookOffNow({ ...rec(20 * MIN, MIN), slept: true }, true, 0, NOW)).toBe('back')
  })
  test('off, it is watched until it held with no break', () => {
    expect(tookOffNow(rec(HOLDS_MS), false, 0, NOW)).toBe('over')
    expect(tookOffNow(rec(MIN), false, 0, NOW)).toEqual({ ...rec(MIN), last: NOW })
    // a break starts the wait again, and is kept
    expect(tookOffNow(rec(20 * MIN), false, 0, NOW)).toEqual({ at: NOW - 20 * MIN, from: NOW, last: NOW, slept: true })
  })
  test('too old, from the future, or not a record: nothing', () => {
    for (const r of [rec(FORGET_MS), rec(-MIN), null, {}, { at: 'x' }]) expect(tookOffNow(r, true, 0, NOW)).toBe('over')
  })
})

test('⛔ a look at the server that got no answer leaves the last word standing for a day; an answered one is as before', () => {
  const ID = '11111111-1111-4111-8111-111111111111'
  const seen = NOW - 9 * SERVER_SEEN_MS
  const home = (over: object, at = seen) => readHome({ key: '', threads: { [ID]: { seen: at } }, ...over })
  expect(holdOf(home({}), ID, NOW)?.how).toBe('unchecked')
  expect(holdOf(home({ asked: seen + MIN }), ID, NOW)?.how).toBe('here')
  // it was silent already when it was last asked about
  expect(holdOf(home({ asked: seen + SERVER_SEEN_MS }), ID, NOW)?.how).toBe('unchecked')
  expect(holdOf(home({ asked: NOW - SERVER_KNOWN_MS }, NOW - SERVER_KNOWN_MS), ID, NOW)).toBe(null)
})
