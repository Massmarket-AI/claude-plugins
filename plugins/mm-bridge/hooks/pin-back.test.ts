// 0.7.195: an unpin is watched until it is seen to hold (pin-back.ts). Every time below is made up.
import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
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
  test('⛔ 2027-01-01: a Mac that wakes for seconds every six minutes is asleep, and the unpin is watched on', () => {
    // no more than BREAK_MS between two syncs, and every one of them in a wake of its own
    let now = NOW
    let r: unknown = { at: now, from: now, last: now }
    for (const gap of [6, 1, 6, 2, 6, 6].map(m => m * MIN + 5_000)) {
      now += gap
      const woke = gap > 3 * MIN ? now : now - 20_000
      r = tookOffNow(r, false, 0, now, woke)
      expect(r).toMatchObject({ at: NOW, slept: true })
    }
    // the app puts the pin back from claude.ai: ours, and off again
    expect(tookOffNow(r, true, 0, now + MIN, now)).toBe('back')
    // awake for good, the unpin holds after five minutes
    expect(tookOffNow(r, false, 0, now + HOLDS_MS, now)).toBe('over')
    // by the gap alone it was over at the first wake, and the pin the app put back read as theirs
    expect(tookOffNow({ at: NOW, from: NOW, last: NOW }, false, 0, NOW + 6 * MIN)).toBe('over')
    // a thread that only just began to tick, a minute after that sync, says nothing of a sleep
    expect(tookOffNow(rec(MIN), true, 0, NOW, NOW)).toBe('over')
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
