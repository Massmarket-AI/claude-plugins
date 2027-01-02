// (0.7.181) A question asked in one of the person's own server threads (Remote Control on, no desktop app) is kept, answered and dropped
// there. Until now every one was refused, since the app had no id for the thread.
import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import { LANE_RUNS, LANE_WAIT_CLEARED, LANE_WAIT_MS, LANE_WAIT_NOT_KEPT, LANE_WAITS, laneRunNoted, laneRunsOf, laneWaitNoted, laneWaitsOf } from './lane-waits'
import { ANSWER_NO_THREAD, ANSWER_REFUSED, RUN_WAIT_REFUSED, dueText } from './threads'
import { NOW, SELF_CLI, mm, person, tool, turnEnds, world } from './register-world.test-helper'

const HOME = '/home/someone'
const LANES = { [`${HOME}/.massmarket-server-lanes/lanes.json`]: { text: '[]', mtimeMs: NOW } }
/** A thread on the server: no app, the bridge paused there, and the server's own list of threads. */
const LANE = { env: { CLAUDE_CODE_ENTRYPOINT: 'cli', HOME }, terminal: true, files: LANES, store: { 'mm.paused': true } }
const ASK = 'Send the letter as shown?'
const MINUTE = 60_000

describe('a question in a server thread', () => {
  test('is kept under the session, in the shape the server job reads, and the answer says what happens', async ($, on) => {
    const w = world(on, LANE)
    const said = await tool($, `waiting send -- ${ASK}`)
    expect(said).toBe(laneWaitNoted('a go to send'))
    expect(said).toContain('pinned within about 15 minutes')
    expect(said).toContain('Write the question itself in your reply')
    expect(w.stored[LANE_WAITS]).toEqual({ [SELF_CLI]: { type: 'send', ask: ASK, at: NOW } })
    // nothing of the app's own record, nothing sent, nothing pinned from here
    expect(w.stored['mm.waiting']).toBe(undefined)
    expect(w.writes()).toEqual([])
    expect(w.fetched.filter(u => u.includes('wait'))).toEqual([])
  })

  test('a newer question replaces it, and waiting clear takes it off', async ($, on) => {
    const w = world(on, LANE)
    await tool($, `waiting send -- ${ASK}`)
    await w.clock.advance(MINUTE)
    await tool($, 'waiting money -- Knock 10% off?')
    expect(w.stored[LANE_WAITS]).toEqual({ [SELF_CLI]: { type: 'money', ask: 'Knock 10% off?', at: NOW + MINUTE } })
    expect(await tool($, 'waiting clear')).toBe(LANE_WAIT_CLEARED)
    expect(w.stored[LANE_WAITS]).toEqual({})
  })

  test('the person answers: noted at once, and off only when the turn that acts on it ends', async ($, on) => {
    const w = world(on, LANE)
    await tool($, `waiting only-you -- Which day?`)
    await turnEnds($)
    // the asking turn's own end takes nothing off
    expect(Object.keys(w.stored[LANE_WAITS] as object)).toEqual([SELF_CLI])
    await w.clock.advance(MINUTE)
    await person($, 'Tuesday')
    expect((w.stored[LANE_WAITS] as Record<string, unknown>)[SELF_CLI]).toEqual({ type: 'only-you', ask: 'Which day?', at: NOW, answered: NOW + MINUTE })
    await w.clock.advance(MINUTE)
    await turnEnds($, { durationMs: MINUTE })
    await w.clock.advance(1_000)
    expect(w.stored[LANE_WAITS]).toEqual({})
  })

  test('asked again in the turn that acts on the answer: the new question stands', async ($, on) => {
    const w = world(on, LANE)
    await tool($, `waiting send -- ${ASK}`)
    await w.clock.advance(MINUTE)
    await person($, 'shorter please')
    await w.clock.advance(MINUTE)
    await tool($, 'waiting send -- Send the shorter one?')
    await turnEnds($, { durationMs: MINUTE })
    await w.clock.advance(15_000)
    expect(w.stored[LANE_WAITS]).toEqual({ [SELF_CLI]: { type: 'send', ask: 'Send the shorter one?', at: NOW + 2 * MINUTE } })
  })

  test("another session's message is no answer, and a turn that failed keeps the question", async ($, on) => {
    const w = world(on, LANE)
    await tool($, `waiting send -- ${ASK}`)
    await w.clock.advance(MINUTE)
    await $.prompt.submit({ text: 'an update', wait: false, origin: { kind: 'peer' } } as never)
    expect((w.stored[LANE_WAITS] as Record<string, { answered?: number }>)[SELF_CLI]?.answered).toBe(undefined)
    await person($, 'yes')
    await turnEnds($, { reason: 'error', durationMs: MINUTE })
    await w.clock.advance(15_000)
    expect(Object.keys(w.stored[LANE_WAITS] as object)).toEqual([SELF_CLI])
  })

  test('what the server types there itself is no answer: a slash command, or its memory guard', async ($, on) => {
    const w = world(on, LANE)
    await tool($, `waiting send -- ${ASK}`)
    await w.clock.advance(MINUTE)
    const answered = () => (w.stored[LANE_WAITS] as Record<string, { answered?: number }>)[SELF_CLI]?.answered
    await $.prompt.submit({ text: '/reload-plugins', wait: false, origin: { kind: 'composer' }, command: { name: 'reload-plugins', args: '' } } as never)
    await person($, '[guard] turned off two idle threads')
    expect(answered()).toBe(undefined)
    await person($, 'yes')
    expect(answered()).toBe(NOW + MINUTE)
  })

  test('words it cannot read: refused as on a computer, and nothing kept', async ($, on) => {
    const w = world(on, LANE)
    expect(await tool($, 'waiting queued 4 PM ticket f779a7a0 -- the send')).toBe(RUN_WAIT_REFUSED)
    expect([w.stored[LANE_WAITS], w.stored[LANE_RUNS]]).toEqual([undefined, undefined])
    expect(await tool($, 'waiting whenever')).toBe(ANSWER_REFUSED)
  })

  test("a plain terminal on the person's own computer, paused or not: as before, nothing would pin it", async ($, on) => {
    const w = world(on, { ...LANE, files: {} })
    expect(await mm($, `waiting send -- ${ASK}`)).toBe(ANSWER_NO_THREAD)
    expect(w.stored[LANE_WAITS]).toBe(undefined)
  })

  test('at most 300 are kept, the oldest gone first', async ($, on) => {
    const id = (n: number) => `dddddddd-0000-4000-8000-${String(n).padStart(12, '0')}`
    const many = Object.fromEntries(Array.from({ length: 300 }, (_, n) => [id(n), { type: 'risk', ask: 'x', at: NOW - 1 }]))
    const w = world(on, { ...LANE, store: { 'mm.paused': true, [LANE_WAITS]: many } })
    await tool($, `waiting send -- ${ASK}`)
    const kept = w.stored[LANE_WAITS] as object
    expect(Object.keys(kept)).toHaveLength(300)
    expect(Object.hasOwn(kept, id(0))).toBe(false)
    expect(Object.hasOwn(kept, SELF_CLI)).toBe(true)
  })
})

describe('laneWaitsOf', () => {
  const id = 'dddddddd-0000-4000-8000-000000000001'
  const ok = { type: 'send', ask: ASK, at: NOW }
  test('the good ones, by lower-case id; anything damaged or older than 14 days is none', () => {
    expect(laneWaitsOf({ [id.toUpperCase()]: { ...ok, answered: NOW, extra: 1 } }, NOW)).toEqual({ [id]: { ...ok, answered: NOW } })
    for (const bad of [null, 'x', { ...ok, type: 'maybe' }, { ...ok, ask: ' ' }, { ...ok, at: '1' }, { ...ok, at: NOW - LANE_WAIT_MS - 1 }, { ...ok, at: NOW + 2 * 3_600_000 }]) {
      expect(laneWaitsOf({ [id]: bad }, NOW)).toEqual({})
    }
    expect(laneWaitsOf({ 'local_abc': ok }, NOW)).toEqual({})
    for (const none of [undefined, null, [], 'x', 3]) expect(laneWaitsOf(none, NOW)).toEqual({})
    expect(laneWaitsOf({ [id]: { ...ok, answered: 'soon' } }, NOW)).toEqual({ [id]: ok })
  })
})

// (0.7.182) Rob, 2026-12-27: "yeah when a send is scheduled its supposed to unpin". The same thread, waiting only on what is already armed.
describe('waiting queued in a server thread', () => {
  const TICKET = 'f779a7a0-0000-4000-8000-000000000001'
  const RUN = NOW + 2 * 3_600_000
  const QUEUED = `waiting queued ${new Date(RUN).toISOString()} ticket ${TICKET} note "sent (" fail "BOUNCED" -- the send at its time`
  const runs = (w: { stored: Record<string, unknown> }) => w.stored[LANE_RUNS]

  test('is kept under the session in the shape the server job reads, with no baseline, and the answer says what happens', async ($, on) => {
    const w = world(on, LANE)
    const said = await tool($, QUEUED)
    expect(runs(w)).toEqual({ [SELF_CLI]: { what: 'the send at its time', ticket: TICKET, at: NOW, runs: [{ at: RUN }], tag: 'sent (', fails: ['BOUNCED'] } })
    expect(said).toBe(laneRunNoted(laneRunsOf(runs(w), NOW)[SELF_CLI] as never))
    expect(said).toBe(`Recorded: this thread is Queued. It waits only on what is already armed: ${dueText(RUN)}, each noting ticket f779a7a0 with "sent (". Within about 15 minutes its pin comes off, and it comes back when something new reaches the client, when a run has not noted the ticket 2 hours after its time, or when a run's note says SHORT or BOUNCED. "waiting clear" takes it back.`)
    // nothing of a computer's own record, and nothing is sent or pinned from here
    expect(w.stored['mm.runwait']).toBe(undefined)
    expect(w.writes()).toEqual([])
  })

  test('it replaces a standing question, a question replaces it, and waiting clear takes both off', async ($, on) => {
    const w = world(on, LANE)
    await tool($, `waiting send -- ${ASK}`)
    await tool($, QUEUED)
    expect([w.stored[LANE_WAITS], Object.keys(runs(w) as object)]).toEqual([{}, [SELF_CLI]])
    await tool($, `waiting send -- ${ASK}`)
    expect([Object.keys(w.stored[LANE_WAITS] as object), runs(w)]).toEqual([[SELF_CLI], {}])
    await tool($, QUEUED)
    expect(await tool($, 'waiting clear')).toBe(LANE_WAIT_CLEARED)
    expect([w.stored[LANE_WAITS], runs(w)]).toEqual([{}, {}])
  })

  test('⛔ nothing typed in the thread ends it: not what the server types there, and not the person', async ($, on) => {
    const w = world(on, LANE)
    await tool($, QUEUED)
    await w.clock.advance(MINUTE)
    await $.prompt.submit({ text: '/reload-plugins', wait: false, origin: { kind: 'composer' }, command: { name: 'reload-plugins', args: '' } } as never)
    await person($, '[guard] turned off two idle threads')
    await person($, 'how is it going?')
    await turnEnds($, { durationMs: MINUTE })
    await w.clock.advance(15_000)
    expect(Object.keys(runs(w) as object)).toEqual([SELF_CLI])
  })

  test('⛔ a store that does not take it: said, and the question before it stands', async ($, on) => {
    const w = world(on, LANE)
    await tool($, `waiting send -- ${ASK}`)
    // (the write goes nowhere: what is read back has nothing of it)
    Object.defineProperty(w.stored, LANE_RUNS, { get: () => ({}), set: () => {} })
    expect(await tool($, QUEUED)).toBe(LANE_WAIT_NOT_KEPT)
    expect(Object.keys(w.stored[LANE_WAITS] as object)).toEqual([SELF_CLI])
  })

  test('laneRunsOf: by lower-case session id, checked as a wait of a computer is; one whose last run is over 14 days past is none', () => {
    const id = 'dddddddd-0000-4000-8000-000000000001'
    const ok = { what: 'x', ticket: TICKET, at: NOW, runs: [{ at: RUN }], tag: 'sent (' }
    expect(laneRunsOf({ [id.toUpperCase()]: { ...ok, extra: 1 } }, NOW)).toEqual({ [id]: ok })
    for (const bad of [null, 'x', { ...ok, what: '' }, { ...ok, ticket: 'f779a7a0' }, { ...ok, at: '1' }, { ...ok, runs: [] }, { ...ok, runs: [{ at: 'soon' }] }]) expect(laneRunsOf({ [id]: bad }, NOW)).toEqual({})
    expect(laneRunsOf({ local_abc: ok }, NOW)).toEqual({})
    const two = { ...ok, runs: [{ at: NOW - 20 * 86_400_000 }, { at: NOW - 13 * 86_400_000 }] }
    expect(Object.keys(laneRunsOf({ [id]: two }, NOW))).toEqual([id])
    expect(laneRunsOf({ [id]: two }, NOW + 2 * 86_400_000)).toEqual({})
    for (const none of [undefined, null, [], 'x', 3]) expect(laneRunsOf(none, NOW)).toEqual({})
  })
})
