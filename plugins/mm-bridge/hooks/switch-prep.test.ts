// ⛔ (0.7.119, Rob 2026-12-06: "About 95% or so, each thread should be notified by the bridge, prepare their handoffs, and decide if
// they're done or not"; "It could get started by a chip"; "I don't want to slow down my team's system anymore by adding more hooks...
// This would probably just be for me for now") The "Prepare the switch" card: at SWITCH_PREP_AT weekly use, one card, from the usage
// read the "You" strip already makes, on the founder's own profile only, once per weekly window, in the thread he typed in last. It
// starts and sends nothing. The bridge against a pretend desktop app, feed and store (register-world.test-helper.ts).

import type { On } from 'claude-code'
import { describe, expect, test } from 'claude-code/testing'
import type { WorldOptions } from './register-world.test-helper'
import { NOW, LONG, SELF, feed, world, mm, pane, proposals, starts, sends } from './register-world.test-helper'
import { CARD_SELF_STEP, awayPromptLine, cardedClients, kickoffsAnswer } from './threads'
import {
  SWITCH_PREP_AT, SWITCH_PREP_BACKGROUND, SWITCH_PREP_CLAIM_MS, SWITCH_PREP_KEY, SWITCH_PREP_TITLE, SWITCH_PREP_TRIES, switchPrepDue, switchPrepPrompt, weeklyOf,
} from './switch-prep'

const DAY = 24 * 3_600_000
const RESET = new Date(NOW + 2 * DAY).toISOString()
const week = (pct: number, resetsAt: string | undefined = RESET) => [{ kind: 'five_hour', percentUsed: 10 }, { kind: 'seven_day', percentUsed: pct, ...(resetsAt ? { resetsAt } : {}) }]
const ACCT = 'acct-rob/org-rob'

describe('0.7.119: when the "Prepare the switch" card is due', () => {
  test('the threshold is 90% weekly (Claude\'s recommendation over 95, Rob\'s yes 12-07: the 12-06 sweep alone cost about 7 points)', () => {
    expect(SWITCH_PREP_AT).toBe(90)
  })

  test('weeklyOf: the highest seven_day read and its reset name the window; no weekly read is null', () => {
    expect(weeklyOf(week(91), NOW)).toEqual({ week: 91, resetsAt: Date.parse(RESET), window: `reset ${RESET}` })
    // a reset that drifts by seconds between reads is the same window
    expect(weeklyOf([{ kind: 'seven_day', percentUsed: 91, resetsAt: new Date(Date.parse(RESET) + 1_412).toISOString() }], NOW)?.window).toBe(`reset ${RESET}`)
    expect(weeklyOf([{ kind: 'five_hour', percentUsed: 99 }], NOW)).toBeNull()
    expect(weeklyOf(undefined, NOW)).toBeNull()
    // with no reset, the week counted from the epoch: one card per week all the same
    expect(weeklyOf([{ kind: 'seven_day', percentUsed: 95 }], NOW)?.window).toBe(`week ${Math.floor(NOW / (7 * DAY))}`)
  })

  test('only the founder, only at or past the threshold, once per window; a stale claim or a refusal is tried again, up to the limit', () => {
    const w = weeklyOf(week(92), NOW)
    expect(switchPrepDue({ founder: false, weekly: w, rec: undefined, now: NOW })).toBe(false)
    expect(switchPrepDue({ founder: true, weekly: weeklyOf(week(89.9), NOW), rec: undefined, now: NOW })).toBe(false)
    expect(switchPrepDue({ founder: true, weekly: weeklyOf(week(90), NOW), rec: undefined, now: NOW })).toBe(true)
    expect(switchPrepDue({ founder: true, weekly: null, rec: undefined, now: NOW })).toBe(false)
    const rec = (over: object) => ({ window: w?.window, state: 'up', at: NOW, by: SELF, tries: 0, ...over })
    expect(switchPrepDue({ founder: true, weekly: w, rec: rec({}), now: NOW })).toBe(false)
    expect(switchPrepDue({ founder: true, weekly: w, rec: rec({ state: 'claimed', at: NOW - 60_000 }), now: NOW })).toBe(false)
    expect(switchPrepDue({ founder: true, weekly: w, rec: rec({ state: 'claimed', at: NOW - SWITCH_PREP_CLAIM_MS }), now: NOW })).toBe(true)
    expect(switchPrepDue({ founder: true, weekly: w, rec: rec({ state: 'refused', tries: SWITCH_PREP_TRIES - 1 }), now: NOW })).toBe(true)
    expect(switchPrepDue({ founder: true, weekly: w, rec: rec({ state: 'refused', tries: SWITCH_PREP_TRIES }), now: NOW })).toBe(false)
    // the next week's window: due again
    expect(switchPrepDue({ founder: true, weekly: w, rec: rec({ window: 'reset 2020-01-01T00:00:00.000Z' }), now: NOW })).toBe(true)
  })

  test('the prompt runs the profile-switch skill\'s "Before the switch" section as the coordinator and sends nothing', () => {
    const p = switchPrepPrompt(91.4, 'Tue 6 PM')
    expect(p).toContain("this profile's weekly use is at 91% (it resets Tue 6 PM ET).")
    expect(p).toContain('Load the profile-switch skill and run its section "Before the switch: every thread writes its own hand-over" as the coordinator, now')
    expect(p).toContain('the [switch-prep] message')
    expect(p).toContain('which profile to switch to')
    expect(p).toContain('Send nothing to a client or to Discord.')
    expect(switchPrepPrompt(90, '')).not.toContain('resets')
    expect(SWITCH_PREP_BACKGROUND.length).toBeGreaterThanOrEqual(80)
  })
})

describe('0.7.119: the bridge puts the card up from the "You" strip\'s usage read', () => {
  /** This session's usage, as `$.session.usage()` answers it. */
  const usage = (on: On, pct: () => number) =>
    on('session.usage', () => ({ value: { startedAt: NOW - 3_600_000, context: { tokens: 10_000, window: 1_000_000 }, rateLimits: week(pct()) } }) as never)
  /** Rob's desktop thread in his own profile: the founder's feed, the account the app names, and this the thread he typed in last. */
  const robWorld = (on: On, over: { role?: string; seen?: Record<string, unknown>; env?: Record<string, string>; store?: Record<string, unknown> } = {}) =>
    world(on, {
      tools: 'start',
      feed: feed({ role: over.role ?? 'founder', drafts: [], mail: [], tickets: {} }),
      env: over.env ?? { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', HOME: '/home/someone', CLAUDE_CODE_ACCOUNT_UUID: 'acct-rob', CLAUDE_CODE_ORGANIZATION_UUID: 'org-rob' },
      store: { 'mm.seen': over.seen ?? { [SELF]: { tick: NOW, human: NOW - 60_000 } }, ...(over.store ?? {}) },
    } as WorldOptions)
  const prep = (w: { calls: Array<{ tool: string; args: Record<string, unknown> }> }) => proposals(w).filter(c => c.args.title === SWITCH_PREP_TITLE)
  const passes = async ($: Parameters<typeof mm>[0], w: { clock: { advance: (ms: number) => Promise<void> } }, n = 1) => {
    await mm($, '')
    const ui = await pane($)
    for (let i = 0; i < n; i++) await w.clock.advance(61_000)
    await ui.unmount()
  }

  test('at 92% weekly on the founder\'s profile: one card, its prompt and background as switch-prep.ts gives them; once a window, over three passes; nothing started or sent', LONG, async ($, on) => {
    const w = robWorld(on)
    usage(on, () => 92)
    await passes($, w, 3)
    const cards = prep(w)
    expect(cards).toHaveLength(1)
    expect(cards[0]?.args).toMatchObject({ initiation: 'own_initiative', context: 'fresh', background: SWITCH_PREP_BACKGROUND })
    expect(String(cards[0]?.args.prompt).startsWith("Prepare the switch of Claude profiles: this profile's weekly use is at 92% (it resets ")).toBe(true)
    expect(String(cards[0]?.args.prompt).endsWith(`\n\n${CARD_SELF_STEP}`)).toBe(true)
    expect((w as unknown as { stored: Record<string, unknown> }).stored[SWITCH_PREP_KEY]).toMatchObject({ [ACCT]: { state: 'up', window: `reset ${RESET}`, by: SELF } })
    expect(starts(w)).toEqual([])
    expect(sends(w)).toEqual([])
  })

  test('just under the threshold (89%): no card over two passes', LONG, async ($, on) => {
    const w = robWorld(on)
    usage(on, () => 89)
    await passes($, w, 2)
    expect(prep(w)).toHaveLength(0)
  })

  test('at exactly the threshold (90%): the card', LONG, async ($, on) => {
    const w = robWorld(on)
    usage(on, () => 90)
    await passes($, w, 1)
    expect(prep(w)).toHaveLength(1)
  })

  test('a teammate\'s feed (not the founder\'s): never a card, whatever the use', LONG, async ($, on) => {
    const w = robWorld(on, { role: 'builder' })
    usage(on, () => 99)
    await passes($, w, 2)
    expect(prep(w)).toHaveLength(0)
  })

  test('the person typed last in another running thread: this thread puts up none (that thread does, where he will see it)', LONG, async ($, on) => {
    const w = robWorld(on, { seen: { [SELF]: { tick: NOW, human: NOW - 3_600_000 }, local_busy: { tick: NOW, human: NOW - 60_000 } } })
    usage(on, () => 95)
    await passes($, w, 1)
    expect(prep(w)).toHaveLength(0)
  })

  test('this window\'s card already up (another thread, the same profile): none again; a record for another profile does not count', LONG, async ($, on) => {
    const w = robWorld(on, { store: { [SWITCH_PREP_KEY]: { [ACCT]: { window: `reset ${RESET}`, state: 'up', at: NOW - 3_600_000, by: 'local_other', tries: 0 }, 'acct-b/org-b': { window: 'x', state: 'up', at: 0, by: 'y', tries: 0 } } } })
    usage(on, () => 97)
    await passes($, w, 2)
    expect(prep(w)).toHaveLength(0)
  })
})

describe('0.7.119 (12-03 switch fix 5): what the away line and kickoffs read of the switch cards', () => {
  const P1 = '11111111-1111-4111-8111-111111111111'
  const P2 = '22222222-2222-4222-8222-222222222222'
  test('cardedClients: a client card put up since the switch and within the keep time; never a lane, a stale card or one from before the switch', () => {
    const rec = {
      a: { taskId: 't1', title: 'Acme', at: NOW - 60_000, by: SELF, pin: false, client: P1 },
      b: { taskId: 't2', title: 'Lane: OW', at: NOW - 60_000, by: SELF, pin: true },
      c: { taskId: 't3', title: 'Bolt', at: NOW - 13 * 3_600_000, by: SELF, pin: false, client: P2 },
      d: null,
    }
    expect([...cardedClients(rec, NOW, 12 * 3_600_000)]).toEqual([P1])
    expect([...cardedClients(rec, NOW, 12 * 3_600_000, NOW - 30_000)]).toEqual([])
    expect([...cardedClients(null, NOW, 1)]).toEqual([])
  })

  test('kickoffsAnswer names the carded clients; the routine\'s away line asks for a card and never says "start nothing"', () => {
    expect(kickoffsAnswer([], [], 0, { carded: ['Acme Roofing', 'Bolt Staffing'] })).toBe("The switch routine's card is already up for Acme Roofing, Bolt Staffing. Do not start or propose another thread for them: the person presses that card.")
    const away = [{ projectId: P1, client: 'Acme Roofing', sid: 'local_a1', listed: 'items' as const }]
    expect(awayPromptLine(away, NOW)).toContain('Do not start any thread on this turn.')
    const after = awayPromptLine(away, NOW, true)
    expect(after).not.toContain('Do not start any thread on this turn.')
    expect(after).toContain('Start none of them directly: if this thread ran the switch routine, call mm with "kickoffs <client>" for each, add each to its cards file')
    expect(after).toContain('Otherwise, at the end of your reply, offer the person one button that sends "Start the missing client threads"')
  })
})
