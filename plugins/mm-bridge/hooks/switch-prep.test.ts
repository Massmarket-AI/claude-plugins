// ⛔ (0.7.119, Rob 2026-12-06: "About 95% or so, each thread should be notified by the bridge, prepare their handoffs, and decide if
// they're done or not"; "It could get started by a chip"; "I don't want to slow down my team's system anymore by adding more hooks...
// This would probably just be for me for now") The "Prepare the switch" card: at SWITCH_PREP_AT weekly use, one card, from the usage
// read the "You" strip already makes, on the founder's own profile only, once per weekly window, in the thread he typed in last. It
// starts and sends nothing. The bridge against a pretend desktop app, feed and store (register-world.test-helper.ts).

import type { On } from 'claude-code'
import { describe, expect, test } from 'claude-code/testing'
import type { WorldOptions } from './register-world.test-helper'
import { NOW, LONG, SELF, feed, world, mm, pane, proposals, starts, sends, thread } from './register-world.test-helper'
import { CARD_SELF_STEP, awayBandText, awayPromptLine, cardedClients, kickoffsAnswer } from './threads'
import { resetShown } from './register'
import {
  BYPASS_MODE, SWITCH_PREP_AT, SWITCH_PREP_BACKGROUND, SWITCH_PREP_CARD_AFTER_MS, SWITCH_PREP_CLAIM_MS, SWITCH_PREP_HOME_TITLE, SWITCH_PREP_KEY, SWITCH_PREP_LEAD, SWITCH_PREP_PREFER_MS, SWITCH_PREP_TITLE,
  SWITCH_PREP_TRIES, switchPrepDue, switchPrepMove, switchPrepPrompt, switchPrepStartPrompt, weeklyOf,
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
    // (0.7.121) the sweep started in a thread with no press settles the window; the threshold only seen does not
    expect(switchPrepDue({ founder: true, weekly: w, rec: rec({ state: 'started' }), now: NOW })).toBe(false)
    expect(switchPrepDue({ founder: true, weekly: w, rec: rec({ state: 'seen', seenAt: NOW }), now: NOW })).toBe(true)
  })

  test('the prompt runs the profile-switch skill\'s "Before the switch" section as the coordinator and sends nothing', () => {
    const p = switchPrepPrompt(91.4, 'Tue 6 PM')
    expect(p).toContain("this profile's weekly use is at 91% (it resets Tue 6 PM ET).")
    // (0.7.121) the card's thread checks its mode first: one in Auto sends nothing (12-08)
    expect(p).toContain(`First read this thread's permissionMode (get_session "self"). If it is not ${BYPASS_MODE}, send nothing`)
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
  const robWorld = (on: On, over: { role?: string; seen?: Record<string, unknown>; env?: Record<string, string>; store?: Record<string, unknown>; self?: Record<string, unknown>; submit?: 'drop' } = {}) => {
    // (0.7.121) as a new process: the thread's own record, kept a few minutes for the sweep, is not carried from another test
    resetShown()
    return world(on, {
      tools: 'start',
      feed: feed({ role: over.role ?? 'founder', drafts: [], mail: [], tickets: {} }),
      env: over.env ?? { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', HOME: '/home/someone', CLAUDE_CODE_ACCOUNT_UUID: 'acct-rob', CLAUDE_CODE_ORGANIZATION_UUID: 'org-rob' },
      store: { 'mm.seen': over.seen ?? { [SELF]: { tick: NOW, human: NOW - 60_000 } }, ...(over.store ?? {}) },
      ...(over.self ? { self: { ...thread(SELF, 'Morning hub', 0), ...over.self } } : {}),
      ...(over.submit ? { submit: over.submit } : {}),
    } as WorldOptions)
  }
  /** (0.7.121) The threshold first seen this long ago in this window: past SWITCH_PREP_CARD_AFTER_MS, the card is what is left. */
  const seenAgo = (ms: number, over: Record<string, unknown> = {}) => ({ [SWITCH_PREP_KEY]: { [ACCT]: { window: `reset ${RESET}`, state: 'seen', at: NOW - ms, by: 'local_other', tries: 0, seenAt: NOW - ms, ...over } } })
  const LATE = seenAgo(SWITCH_PREP_CARD_AFTER_MS)
  const prep = (w: { calls: Array<{ tool: string; args: Record<string, unknown> }> }) => proposals(w).filter(c => c.args.title === SWITCH_PREP_TITLE)
  const passes = async ($: Parameters<typeof mm>[0], w: { clock: { advance: (ms: number) => Promise<void> } }, n = 1) => {
    await mm($, '')
    const ui = await pane($)
    for (let i = 0; i < n; i++) await w.clock.advance(61_000)
    await ui.unmount()
  }

  test('(0.7.121, the fallback) at 92% weekly on the founder\'s profile, no Bypass thread having started the sweep 15 minutes after the threshold: one card, its prompt and background as switch-prep.ts gives them; once a window, over three passes; nothing started or sent', LONG, async ($, on) => {
    const w = robWorld(on, { store: LATE })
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

  test('at exactly the threshold (90%), 15 minutes after it was first seen: the card', LONG, async ($, on) => {
    const w = robWorld(on, { store: LATE })
    usage(on, () => 90)
    await passes($, w, 1)
    expect(prep(w)).toHaveLength(1)
  })

  test('a teammate\'s feed (not the founder\'s): never a card, whatever the use', LONG, async ($, on) => {
    const w = robWorld(on, { role: 'builder', store: LATE, self: { permissionMode: BYPASS_MODE } })
    usage(on, () => 99)
    await passes($, w, 2)
    expect(prep(w)).toHaveLength(0)
  })

  test('the person typed last in another running thread: this thread puts up none (that thread does, where he will see it)', LONG, async ($, on) => {
    const w = robWorld(on, { seen: { [SELF]: { tick: NOW, human: NOW - 3_600_000 }, local_busy: { tick: NOW, human: NOW - 60_000 } }, store: LATE })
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

  // ---------------------------------------------------------------- (0.7.121) with no press
  /** The prompts the bridge entered in this thread to start the sweep. */
  const startedHere = (w: { prompts: Array<{ text: string }> }) => w.prompts.filter(p => p.text.startsWith(SWITCH_PREP_LEAD))
  const BYPASS = { permissionMode: BYPASS_MODE }
  const recOf = (w: unknown) => ((w as { stored: Record<string, Record<string, Record<string, unknown>>> }).stored[SWITCH_PREP_KEY] ?? {})[ACCT]

  test('(0.7.121, Rob 12-08: "I\'m not home to accept the chip") at 92% in the Bypass thread Rob typed in last, no client\'s: the sweep starts here with no press, once over three passes; no card, nothing started or sent', LONG, async ($, on) => {
    const w = robWorld(on, { self: BYPASS })
    usage(on, () => 92)
    await passes($, w, 3)
    const entered = startedHere(w)
    expect(entered).toHaveLength(1)
    expect(entered[0]?.text).toBe(switchPrepStartPrompt(92, String(entered[0]?.text.match(/\(it resets ([^)]*) ET\)/)?.[1] ?? '')))
    expect(prep(w)).toHaveLength(0)
    expect(starts(w)).toEqual([])
    expect(sends(w)).toEqual([])
    expect(recOf(w)).toMatchObject({ state: 'started', how: 'thread', by: SELF, window: `reset ${RESET}` })
  })

  test('⛔ (0.7.121, 12-08: an Auto coordinator had 83 of 84 messages refused) a thread in Auto is never made the coordinator: no start, and no card before 15 minutes', LONG, async ($, on) => {
    const w = robWorld(on, { self: { permissionMode: 'auto' } })
    usage(on, () => 95)
    await passes($, w, 3)
    expect(startedHere(w)).toHaveLength(0)
    expect(prep(w)).toHaveLength(0)
  })

  test('(0.7.121) the Auto thread typed in last, 15 minutes after the threshold: the card, never a start', LONG, async ($, on) => {
    const w = robWorld(on, { self: { permissionMode: 'acceptEdits' }, store: LATE })
    usage(on, () => 95)
    await passes($, w, 2)
    expect(startedHere(w)).toHaveLength(0)
    expect(prep(w)).toHaveLength(1)
    expect(recOf(w)).toMatchObject({ state: 'up', how: 'card' })
  })

  test('(0.7.121) a client\'s thread in Bypass is never the coordinator: linked to a client, or pinned for one', LONG, async ($, on) => {
    const P = '44444444-4444-4444-8444-444444444444'
    const w = robWorld(on, { self: BYPASS, store: { 'mm.links': { [P]: SELF } } })
    usage(on, () => 93)
    await passes($, w, 2)
    expect(startedHere(w)).toHaveLength(0)
  })

  test('(0.7.121) a thread linked only to our own internal project (Massmarket AI) may coordinate', LONG, async ($, on) => {
    const w = robWorld(on, { self: BYPASS, store: { 'mm.links': { 'e6deffc3-2713-4def-a11d-b75a1efba9c1': SELF } } })
    usage(on, () => 93)
    await passes($, w, 1)
    expect(startedHere(w)).toHaveLength(1)
  })

  test('(0.7.121) a Bypass thread in the middle of a turn waits: the prompt goes in where it is read now', LONG, async ($, on) => {
    const w = robWorld(on, { self: { ...BYPASS, isRunning: true } })
    usage(on, () => 93)
    await passes($, w, 2)
    expect(startedHere(w)).toHaveLength(0)
  })

  test('(0.7.121) another Bypass thread, not the preferred one: waits SWITCH_PREP_PREFER_MS after the threshold was first seen, then starts it', LONG, async ($, on) => {
    const seen = { [SELF]: { tick: NOW, human: NOW - 3_600_000 }, local_busy: { tick: NOW, human: NOW - 60_000 } }
    const early = robWorld(on, { self: BYPASS, seen, store: seenAgo(60_000) })
    usage(on, () => 93)
    await passes($, early, 1)
    expect(startedHere(early)).toHaveLength(0)
  })

  test('(0.7.121) another Bypass thread, the preferred one\'s time past: it starts the sweep', LONG, async ($, on) => {
    const seen = { [SELF]: { tick: NOW, human: NOW - 3_600_000 }, local_busy: { tick: NOW, human: NOW - 60_000 } }
    const w = robWorld(on, { self: BYPASS, seen, store: seenAgo(SWITCH_PREP_PREFER_MS) })
    usage(on, () => 93)
    await passes($, w, 1)
    expect(startedHere(w)).toHaveLength(1)
  })

  test(`(0.7.121) the department thread that owns the switch ("${SWITCH_PREP_HOME_TITLE}"), though Rob typed elsewhere last: it starts the sweep at once`, LONG, async ($, on) => {
    const seen = { [SELF]: { tick: NOW, human: NOW - 3_600_000 }, local_busy: { tick: NOW, human: NOW - 60_000 } }
    const w = robWorld(on, { self: { ...BYPASS, title: SWITCH_PREP_HOME_TITLE }, seen })
    usage(on, () => 93)
    await passes($, w, 1)
    expect(startedHere(w)).toHaveLength(1)
  })

  test('(0.7.121) a start the app drops is counted, never settled as started; tried again on the next pass', LONG, async ($, on) => {
    const w = robWorld(on, { self: BYPASS, submit: 'drop' })
    usage(on, () => 93)
    await passes($, w, 1)
    expect(recOf(w)).toMatchObject({ state: 'refused', how: 'thread', starts: 1, tries: 0 })
  })

  test('(0.7.121) every start dropped: the card is what is left, at once, in the thread Rob typed in last', LONG, async ($, on) => {
    const w = robWorld(on, { self: BYPASS, submit: 'drop', store: seenAgo(60_000, { state: 'refused', starts: SWITCH_PREP_TRIES, how: 'thread' }) })
    usage(on, () => 93)
    await passes($, w, 1)
    expect(prep(w)).toHaveLength(1)
  })

  test('(0.7.121) the bridge\'s own start prompt is not the person\'s: the thread is not noted as the one they typed in', LONG, async ($, on) => {
    const w = robWorld(on, { self: BYPASS, seen: { [SELF]: { tick: NOW, human: NOW - 3_600_000 } } })
    await $.prompt.submit({ text: `${SWITCH_PREP_LEAD} test`, wait: false, origin: { kind: 'bridge' } } as never)
    await w.clock.advance(5_000)
    expect(((w as unknown as { stored: Record<string, Record<string, { human?: number }>> }).stored['mm.seen'] ?? {})[SELF]?.human).toBe(NOW - 3_600_000)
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

describe('0.7.121: the sweep starts with no press, never in a thread in another mode', () => {
  const base = { bypass: true, client: false, idle: true, preferred: false, lastTyped: false, canCard: true, starts: 0, seenAt: NOW, now: NOW }
  test('switchPrepMove: the preferred Bypass thread at once; any other after SWITCH_PREP_PREFER_MS; never a thread in another mode, a client\'s, or one mid-turn', () => {
    expect(switchPrepMove({ ...base, preferred: true })).toBe('start')
    expect(switchPrepMove(base)).toBeNull()
    expect(switchPrepMove({ ...base, now: NOW + SWITCH_PREP_PREFER_MS })).toBe('start')
    expect(switchPrepMove({ ...base, preferred: true, bypass: false })).toBeNull()
    expect(switchPrepMove({ ...base, preferred: true, client: true })).toBeNull()
    expect(switchPrepMove({ ...base, preferred: true, idle: false })).toBeNull()
    expect(switchPrepMove({ ...base, preferred: true, starts: SWITCH_PREP_TRIES })).toBeNull()
  })
  test('switchPrepMove: the card only in the thread typed in last, once SWITCH_PREP_CARD_AFTER_MS passed or every start was refused, and only where a card can go up', () => {
    const auto = { ...base, bypass: false, preferred: true, lastTyped: true }
    expect(switchPrepMove(auto)).toBeNull()
    expect(switchPrepMove({ ...auto, now: NOW + SWITCH_PREP_CARD_AFTER_MS })).toBe('card')
    expect(switchPrepMove({ ...auto, now: NOW + SWITCH_PREP_CARD_AFTER_MS, canCard: false })).toBeNull()
    expect(switchPrepMove({ ...auto, now: NOW + SWITCH_PREP_CARD_AFTER_MS, lastTyped: false })).toBeNull()
    expect(switchPrepMove({ ...base, lastTyped: true, preferred: true, starts: SWITCH_PREP_TRIES })).toBe('card')
  })
  test('the start prompt: the bridge\'s lead, Rob\'s 12-08 words, the mode check, the pin, the sweep, the report to Rob, and nothing sent', () => {
    const p = switchPrepStartPrompt(91.4, 'Tue 6 PM')
    expect(p.startsWith(`${SWITCH_PREP_LEAD} this Claude profile's weekly use is at 91% (it resets Tue 6 PM ET), so the bridge started the pre-switch hand-over sweep here, with no press`)).toBe(true)
    expect(p).toContain('"I think the bridge should\'ve automatically started telling the threads to declare if they\'re finished and prepare a package and then report back to a central thread. I\'m not home to accept the chip."')
    expect(p).toContain(`If it is not ${BYPASS_MODE}, send nothing`)
    expect(p).toContain('Pin this thread (set_pinned "self" true)')
    expect(p).toContain('run its section "Before the switch: every thread writes its own hand-over" as the coordinator')
    expect(p).toContain('Then tell Rob how many hand-overs landed')
    expect(p).toContain('Send nothing to a client or to Discord.')
    expect(p).not.toContain(CARD_SELF_STEP)
  })
})

describe('0.7.121: the away line says when the switch was', () => {
  const away = [{ projectId: '55555555-5555-4555-8555-555555555555', client: 'Acme Roofing', sid: 'local_a1', listed: 'items' as const }]
  // Sun Oct 11 2026, 2:15 PM in New York: the day before the tests' NOW
  const SINCE = Date.parse('2026-10-11T18:15:00Z')
  test('with the switch on record: "You switched Claude profiles on <day date, time> ET."; with none, as before', () => {
    expect(awayBandText(away, NOW, SINCE).startsWith('You switched Claude profiles on Sun Oct 11, 2:15 PM ET. 1 client that needs you has its thread in the other one: Acme Roofing')).toBe(true)
    expect(awayBandText(away, NOW).startsWith('You switched Claude profiles. 1 client')).toBe(true)
    // a time after now is no switch time
    expect(awayBandText(away, NOW, NOW + DAY).startsWith('You switched Claude profiles. ')).toBe(true)
  })
  test('both prompt lines carry the date', () => {
    expect(awayPromptLine(away, NOW, false, SINCE)).toContain('[mm-bridge] You switched Claude profiles on Sun Oct 11, 2:15 PM ET.')
    expect(awayPromptLine(away, NOW, true, SINCE)).toContain('[mm-bridge] You switched Claude profiles on Sun Oct 11, 2:15 PM ET.')
  })
})
