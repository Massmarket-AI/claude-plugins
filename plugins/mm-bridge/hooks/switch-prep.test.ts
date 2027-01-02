// ⛔ (0.7.119, Rob 2026-12-06: "About 95% or so, each thread should be notified by the bridge, prepare their handoffs, and decide if
// they're done or not"; "It could get started by a chip"; "I don't want to slow down my team's system anymore by adding more hooks...
// This would probably just be for me for now") The "Prepare the switch" card: at SWITCH_PREP_AT weekly use, from the usage read the
// "You" strip already makes, on the founder's own profile only, once per weekly window. ⛔ (0.7.126, Rob 2026-12-11: "Can't we just open
// a chip?") The card goes up first, in the thread he typed in last; only with no press in 15 minutes does the bridge send the sweep to
// the "Massmarket · Team, IT, security and server" thread (0.7.150: "Massmarket · Team, IT and security" until 12-17), and never to any other. The bridge against a pretend desktop app, feed and store
// (register-world.test-helper.ts).

import type { On } from 'claude-code'
import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import type { WorldOptions } from './register-world.test-helper'
import { NOW, LONG, SELF, feed, world, mm, pane, proposals, starts, sends, thread } from './register-world.test-helper'
import { CARD_SELF_STEP, awayBandText, awayPromptLine, cardedClients, kickoffsAnswer } from './threads'
import { resetShown } from './register'
import {
  BYPASS_MODE, SWITCH_PREP_AT, SWITCH_PREP_BACKGROUND, SWITCH_PREP_CARD_LEAD, SWITCH_PREP_CLAIM_MS, SWITCH_PREP_HOME_TITLE, SWITCH_PREP_KEY, SWITCH_PREP_LEAD, SWITCH_PREP_PRESS_MS, SWITCH_PREP_REREAD_MS,
  SWITCH_PREP_HOME_TITLES, SWITCH_PREP_TITLE, SWITCH_PREP_TRIES, cardAtOf, homeModeOk, isHomeTitle, isPrepTitle, profileAccountOf, switchPrepDue, switchPrepHome, switchPrepMove, switchPrepPrompt, switchPrepReadingWhy,
  switchPrepStartPrompt, weeklyOf,
} from './switch-prep'

const DAY = 24 * 3_600_000
const RESET = new Date(NOW + 2 * DAY).toISOString()
const week = (pct: number, resetsAt: string | undefined = RESET) => [{ kind: 'five_hour', percentUsed: 10 }, { kind: 'seven_day', percentUsed: pct, ...(resetsAt ? { resetsAt } : {}) }]
const ACCT = 'acct-rob/org-rob'
const HOME = 'local_home'

describe('0.7.119: when the "Prepare the switch" sweep is due', () => {
  test('(0.7.125) the threshold is 95% weekly (Rob 12-12: at 90 the 12-10 hand-overs were 30 hours old by the switch)', () => {
    expect(SWITCH_PREP_AT).toBe(95)
  })

  test('(0.7.126) the card waits 15 minutes for a press', () => {
    expect(SWITCH_PREP_PRESS_MS).toBe(15 * 60_000)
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

  test('only the founder, only at or past the threshold, once per window; a stale claim is tried again; the card up still waits for its press or the send', () => {
    const w = weeklyOf(week(97), NOW)
    expect(switchPrepDue({ founder: false, weekly: w, rec: undefined, now: NOW })).toBe(false)
    expect(switchPrepDue({ founder: true, weekly: weeklyOf(week(94.9), NOW), rec: undefined, now: NOW })).toBe(false)
    expect(switchPrepDue({ founder: true, weekly: weeklyOf(week(95), NOW), rec: undefined, now: NOW })).toBe(true)
    expect(switchPrepDue({ founder: true, weekly: null, rec: undefined, now: NOW })).toBe(false)
    const rec = (over: object) => ({ window: w?.window, state: 'up', at: NOW, by: SELF, tries: 0, cardAt: NOW, ...over })
    // (0.7.126) the card up: still due, for the send if nobody presses it
    expect(switchPrepDue({ founder: true, weekly: w, rec: rec({}), now: NOW })).toBe(true)
    expect(switchPrepDue({ founder: true, weekly: w, rec: rec({ starts: SWITCH_PREP_TRIES }), now: NOW })).toBe(false)
    // pressed or sent: settled
    expect(switchPrepDue({ founder: true, weekly: w, rec: rec({ state: 'pressed' }), now: NOW })).toBe(false)
    expect(switchPrepDue({ founder: true, weekly: w, rec: rec({ state: 'started' }), now: NOW })).toBe(false)
    // a claim in the last SWITCH_PREP_CLAIM_MS is another thread's; an older one is given up
    expect(switchPrepDue({ founder: true, weekly: w, rec: rec({ state: 'claimed', at: NOW - 60_000 }), now: NOW })).toBe(false)
    expect(switchPrepDue({ founder: true, weekly: w, rec: rec({ state: 'claimed', at: NOW - SWITCH_PREP_CLAIM_MS }), now: NOW })).toBe(true)
    // refused: due while a card (none up yet) or a send has tries left
    const noCard = { cardAt: undefined }
    expect(switchPrepDue({ founder: true, weekly: w, rec: rec({ ...noCard, state: 'refused', tries: SWITCH_PREP_TRIES - 1 }), now: NOW })).toBe(true)
    expect(switchPrepDue({ founder: true, weekly: w, rec: rec({ ...noCard, state: 'refused', tries: SWITCH_PREP_TRIES, starts: SWITCH_PREP_TRIES }), now: NOW })).toBe(false)
    expect(switchPrepDue({ founder: true, weekly: w, rec: rec({ state: 'refused', starts: SWITCH_PREP_TRIES - 1 }), now: NOW })).toBe(true)
    expect(switchPrepDue({ founder: true, weekly: w, rec: rec({ state: 'refused', starts: SWITCH_PREP_TRIES }), now: NOW })).toBe(false)
    // the next week's window: due again; the threshold only seen: due
    expect(switchPrepDue({ founder: true, weekly: w, rec: rec({ window: 'reset 2020-01-01T00:00:00.000Z' }), now: NOW })).toBe(true)
    expect(switchPrepDue({ founder: true, weekly: w, rec: rec({ ...noCard, state: 'seen', seenAt: NOW }), now: NOW })).toBe(true)
  })

  test('cardAtOf: the card\'s time, a 0.7.121 card up by its own time, else NaN', () => {
    expect(cardAtOf({ state: 'refused', cardAt: NOW - 5 })).toBe(NOW - 5)
    expect(cardAtOf({ state: 'up', at: NOW - 7 })).toBe(NOW - 7)
    expect(Number.isNaN(cardAtOf({ state: 'seen', at: NOW }))).toBe(true)
    expect(Number.isNaN(cardAtOf(null))).toBe(true)
  })

  test('the card\'s prompt: its lead (the press), the mode check, the pin until the switch answer, the sweep, the report as its own message, nothing sent', () => {
    const p = switchPrepPrompt(91.4, 'Tue 6 PM')
    expect(p.startsWith(`${SWITCH_PREP_CARD_LEAD} this profile's weekly use is at 91% (it resets Tue 6 PM ET). This thread is the coordinator.`)).toBe(true)
    // (0.7.121) the card's thread checks its mode first: one in Auto sends nothing (12-08)
    expect(p).toContain(`First read this thread's permissionMode (get_session "self"). If it is not ${BYPASS_MODE}, send nothing`)
    expect(p).toContain('Pin this thread (set_pinned "self" true)')
    expect(p).toContain('Keep it pinned until Rob answers the switch part of the report')
    expect(p).toContain('a reply about anything else is not that answer')
    expect(p).toContain('Load the profile-switch skill and run its section "Before the switch: every thread writes its own hand-over" as the coordinator, now')
    expect(p).toContain('If the packet folder\'s handoffs/_expected.json was written in the last 2 hours, another thread is already the coordinator')
    expect(p).toContain('the [switch-prep] message')
    expect(p).toContain('report to Rob in a message of its own, with nothing else in it, headed "Profile switch prep"')
    expect(p).toContain('which profile to switch to')
    expect(p).toContain('End it with the switch question')
    expect(p).toContain('Send nothing to a client or to Discord.')
    expect(switchPrepPrompt(90, '')).not.toContain('resets')
    expect(SWITCH_PREP_BACKGROUND.length).toBeGreaterThanOrEqual(80)
    expect(SWITCH_PREP_BACKGROUND).toContain(`With no press in 15 minutes the bridge sends the sweep to the "${SWITCH_PREP_HOME_TITLE}" thread instead and withdraws this card.`)
  })
})

describe('0.7.126: the card first, the department thread only with no press', () => {
  const base = { cardUp: false, tries: 0, lastTyped: true, canCard: true, bypass: true, starts: 0, waitFrom: NOW, now: NOW }
  test('switchPrepMove: the card at once, in the thread typed in last, in any mode, where a card can go up', () => {
    expect(switchPrepMove(base)).toBe('card')
    expect(switchPrepMove({ ...base, bypass: false })).toBe('card')
    expect(switchPrepMove({ ...base, lastTyped: false })).toBeNull()
    expect(switchPrepMove({ ...base, canCard: false })).toBeNull()
    expect(switchPrepMove({ ...base, tries: SWITCH_PREP_TRIES })).toBeNull()
  })
  test('switchPrepMove: the send only SWITCH_PREP_PRESS_MS after the card (or the threshold), from a Bypass thread, with sends left, a refused one spaced', () => {
    const up = { ...base, cardUp: true, lastTyped: false }
    expect(switchPrepMove(up)).toBeNull()
    expect(switchPrepMove({ ...up, now: NOW + SWITCH_PREP_PRESS_MS - 1 })).toBeNull()
    expect(switchPrepMove({ ...up, now: NOW + SWITCH_PREP_PRESS_MS })).toBe('send')
    // the thread typed in last, card already up: the send too
    expect(switchPrepMove({ ...up, lastTyped: true, now: NOW + SWITCH_PREP_PRESS_MS })).toBe('send')
    expect(switchPrepMove({ ...up, bypass: false, now: NOW + SWITCH_PREP_PRESS_MS })).toBeNull()
    expect(switchPrepMove({ ...up, starts: SWITCH_PREP_TRIES, now: NOW + SWITCH_PREP_PRESS_MS })).toBeNull()
    expect(switchPrepMove({ ...up, now: NOW + SWITCH_PREP_PRESS_MS, lastSendAt: NOW + SWITCH_PREP_PRESS_MS - 60_000 })).toBeNull()
    expect(switchPrepMove({ ...up, now: NOW + SWITCH_PREP_PRESS_MS, lastSendAt: NOW + SWITCH_PREP_PRESS_MS - SWITCH_PREP_CLAIM_MS })).toBe('send')
    // no card could go up: counted from the threshold
    expect(switchPrepMove({ ...base, lastTyped: false, now: NOW + SWITCH_PREP_PRESS_MS })).toBe('send')
  })
  test('switchPrepHome: the department thread by its title, never a client\'s, an archived one or a scheduled run; the most recent of two; else none', () => {
    const a = { sessionId: 'local_a', title: '📌 Massmarket · Team, IT and security', lastActivityAt: new Date(NOW - 3_600_000).toISOString() }
    const b = { sessionId: 'local_b', title: 'massmarket team, it and security', lastActivityAt: new Date(NOW - 60_000).toISOString() }
    const work = { sessionId: 'local_w', title: "Homepage: what's behind it (moat numbers)", lastActivityAt: new Date(NOW).toISOString() }
    expect(switchPrepHome([work, a], () => false)?.sessionId).toBe('local_a')
    expect(switchPrepHome([work, a, b], () => false)?.sessionId).toBe('local_b')
    expect(switchPrepHome([work, a, b], sid => sid === 'local_b')?.sessionId).toBe('local_a')
    expect(switchPrepHome([work, { ...a, isArchived: true }], () => false)).toBeNull()
    expect(switchPrepHome([work, { ...a, scheduled: true }], () => false)).toBeNull()
    expect(switchPrepHome([work], () => false)).toBeNull()
    expect(isHomeTitle(SWITCH_PREP_HOME_TITLE)).toBe(true)
    expect(isHomeTitle('Massmarket · Sales and outreach')).toBe(false)
    expect(isPrepTitle(SWITCH_PREP_TITLE)).toBe(true)
    expect(isPrepTitle('mm-bridge: switch prep, card first')).toBe(false)
  })
  test('(0.7.150) isHomeTitle: the department thread under its old and new titles, and a rename that keeps its words; never a near miss or the card\'s thread', () => {
    // ⛔ Thu 12-17: the thread was renamed, and the old match (the whole old title inside the title) found no thread to send to
    expect(SWITCH_PREP_HOME_TITLE).toBe('Massmarket · Team, IT, security and server')
    expect(isHomeTitle('Massmarket · Team, IT, security and server')).toBe(true)
    expect(isHomeTitle('Massmarket · Team, IT and security')).toBe(true)
    expect(isHomeTitle('📌 Massmarket · Team, IT, security and server')).toBe(true)
    expect(isHomeTitle('MASSMARKET | Security, IT & Team')).toBe(true)
    for (const t of SWITCH_PREP_HOME_TITLES) expect(isHomeTitle(t)).toBe(true)
    // near misses: another department, a word missing, a word only inside another word, no Massmarket, the card's own thread
    expect(isHomeTitle('Massmarket · Client delivery systems')).toBe(false)
    expect(isHomeTitle('Massmarket · Team and security')).toBe(false)
    expect(isHomeTitle('Massmarket · Teams, IT and security')).toBe(false)
    expect(isHomeTitle('Massmarket · Team, edit security')).toBe(false)
    expect(isHomeTitle('Acme Roofing · Team, IT and security')).toBe(false)
    expect(isHomeTitle(`${SWITCH_PREP_TITLE}: Massmarket · Team, IT, security and server`)).toBe(false)
    expect(isHomeTitle('')).toBe(false)
    expect(isHomeTitle(undefined)).toBe(false)
  })
  test('(0.7.150) switchPrepHome: the renamed thread is found; a thread titled exactly as the department beats a more recent one that only carries its words', () => {
    const renamed = { sessionId: 'local_a8774655', title: 'Massmarket · Team, IT, security and server', lastActivityAt: new Date(NOW - 3_600_000).toISOString() }
    const side = { sessionId: 'local_side', title: 'Massmarket team, IT, security: CI runner notes', lastActivityAt: new Date(NOW - 60_000).toISOString() }
    const prep = { sessionId: 'local_prep', title: `${SWITCH_PREP_TITLE} · Massmarket · Team, IT, security and server`, lastActivityAt: new Date(NOW).toISOString() }
    const sales = { sessionId: 'local_sales', title: 'Massmarket · Sales and outreach', lastActivityAt: new Date(NOW).toISOString() }
    expect(switchPrepHome([sales, renamed], () => false)?.sessionId).toBe('local_a8774655')
    expect(switchPrepHome([side, sales, renamed, prep], () => false)?.sessionId).toBe('local_a8774655')
    expect(switchPrepHome([renamed, side], () => false)?.sessionId).toBe('local_a8774655')
    // with no exact title open, the thread that carries the words is still reached; a client's never is
    expect(switchPrepHome([sales, side, prep], () => false)?.sessionId).toBe('local_side')
    expect(switchPrepHome([sales, renamed], sid => sid === 'local_a8774655')).toBeNull()
    expect(switchPrepHome([sales, prep], () => false)).toBeNull()
  })
  test('homeModeOk: this thread by its own mode; another by what its bridge wrote down; nothing on record is a yes (the prompt checks)', () => {
    expect(homeModeOk({ homeSid: SELF, me: SELF, selfMode: BYPASS_MODE, rec: null })).toBe(true)
    expect(homeModeOk({ homeSid: SELF, me: SELF, selfMode: 'auto', rec: null })).toBe(false)
    expect(homeModeOk({ homeSid: HOME, me: SELF, selfMode: BYPASS_MODE, rec: { home: { sid: HOME, mode: 'auto', client: false, at: NOW } } })).toBe(false)
    expect(homeModeOk({ homeSid: HOME, me: SELF, selfMode: BYPASS_MODE, rec: { home: { sid: HOME, mode: BYPASS_MODE, client: false, at: NOW } } })).toBe(true)
    expect(homeModeOk({ homeSid: HOME, me: SELF, selfMode: BYPASS_MODE, rec: { home: { sid: 'local_older', mode: 'auto', client: false, at: NOW } } })).toBe(true)
    expect(homeModeOk({ homeSid: HOME, me: SELF, selfMode: BYPASS_MODE, rec: {} })).toBe(true)
  })
  test('the department thread\'s prompt: the bridge\'s lead, why it came here, Rob\'s words, the mode check, the pin, the sweep, the report on its own, nothing sent', () => {
    const p = switchPrepStartPrompt(96.4, 'Mon 6 PM')
    expect(p.startsWith(`${SWITCH_PREP_LEAD} this Claude profile's weekly use is at 96% (it resets Mon 6 PM ET). The bridge put up the "Prepare the switch" card in the thread Rob typed in last, and nobody pressed it within 15 minutes, so the bridge sent the pre-switch hand-over sweep here, to the department thread that owns the profile switch`)).toBe(true)
    expect(p).toContain('"Can\'t we just open a chip?"')
    expect(p).toContain('"I\'m not home to accept the chip."')
    expect(p).toContain('end the turn with the report, and leave this thread\'s own work for its next prompt')
    expect(p).toContain(`If it is not ${BYPASS_MODE}, send nothing`)
    expect(p).toContain('Keep it pinned until Rob answers the switch part of the report')
    expect(p).toContain('headed "Profile switch prep"')
    expect(p).toContain('Send nothing to a client or to Discord.')
    expect(p).not.toContain(CARD_SELF_STEP)
    expect(p).not.toContain(SWITCH_PREP_CARD_LEAD)
    expect(switchPrepStartPrompt(96, '', false)).toContain('No thread could show the "Prepare the switch" card within 15 minutes, so the bridge sent')
  })
})

describe('0.7.127: a reading counts only for the profile the person is in (Rob 12-12: "it was triggered by the wrong profile when I wasn\'t logged in")', () => {
  const R = Date.parse(RESET)
  const base = { acct: ACCT, typedAccount: ACCT, profileAccount: '', readingReset: R, appReset: R, appWeek: 96, appAt: NOW - 60_000, opening: true, now: NOW }
  test('switchPrepReadingWhy: the account the person types in and the profile the sync runs in, where known', () => {
    expect(switchPrepReadingWhy(base)).toBe('')
    expect(switchPrepReadingWhy({ ...base, typedAccount: undefined })).toBe('')
    expect(switchPrepReadingWhy({ ...base, typedAccount: 'ACCT-ROB/ORG-ROB' })).toBe('')
    expect(switchPrepReadingWhy({ ...base, typedAccount: 'acct-dobby/org-rob' })).toBe('this thread runs in another profile than the one the person types in')
    expect(switchPrepReadingWhy({ ...base, profileAccount: 'acct-dobby/org-rob' })).toBe('this thread runs in another profile than the one the app is in')
    expect(switchPrepReadingWhy({ ...base, profileAccount: ACCT })).toBe('')
  })
  test('switchPrepReadingWhy: the app card, read in the last 30 minutes, names the week; it must show the line to open a window', () => {
    expect(switchPrepReadingWhy({ ...base, appReset: R + 9 * 60_000 })).toBe('')
    expect(switchPrepReadingWhy({ ...base, appReset: R + 3 * 86_400_000 })).toBe("the reading's week is not the one the app's usage card shows")
    expect(switchPrepReadingWhy({ ...base, appWeek: 90 })).toBe(`the app's usage card shows 90%, under ${SWITCH_PREP_AT}%`)
    // a window already open goes on (the card may lag); a card 30 minutes old or unread says nothing; a reset unknown on either side is not compared
    expect(switchPrepReadingWhy({ ...base, appWeek: 90, opening: false })).toBe('')
    expect(switchPrepReadingWhy({ ...base, appWeek: 90, appReset: R + 3 * 86_400_000, appAt: NOW - 30 * 60_000 })).toBe('')
    expect(switchPrepReadingWhy({ ...base, appWeek: null, appAt: null, appReset: null })).toBe('')
    expect(switchPrepReadingWhy({ ...base, readingReset: null, appReset: R + 3 * 86_400_000 })).toBe('')
  })
  test('profileAccountOf: the account and organization a profile folder names, as accountKey writes them', () => {
    const a = '11111111-1111-1111-1111-111111111111'
    const o = '22222222-2222-2222-2222-222222222222'
    expect(profileAccountOf(`/Users/rob/Library/Application Support/Claude/claude-code-sessions/${a}/${o}`)).toBe(`${a}/${o}`)
    expect(profileAccountOf(`C:\\Users\\rob\\AppData\\Roaming\\Claude\\claude-code-sessions\\${a}\\${o}\\`)).toBe(`${a}/${o}`)
    expect(profileAccountOf('/tmp/elsewhere')).toBe('')
    expect(profileAccountOf(undefined)).toBe('')
  })
})

describe('0.7.126: the bridge, from the "You" strip\'s usage read', () => {
  /** This session's usage, as `$.session.usage()` answers it. */
  const usage = (on: On, pct: () => number) =>
    on('session.usage', () => ({ value: { startedAt: NOW - 3_600_000, context: { tokens: 10_000, window: 1_000_000 }, rateLimits: week(pct()) } }) as never)
  /** Rob's desktop thread in his own profile: the founder's feed, the account the app names, and this the thread he typed in last. */
  const robWorld = (on: On, over: { role?: string; seen?: Record<string, unknown>; env?: Record<string, string>; store?: Record<string, unknown>; self?: Record<string, unknown>; submit?: 'drop'; threads?: ReturnType<typeof thread>[]; sendFails?: string; usage?: () => unknown; files?: WorldOptions['files'] } = {}) => {
    // as a new process: the thread's own record, kept a few minutes for the sweep, is not carried from another test
    resetShown()
    return world(on, {
      tools: 'start',
      feed: feed({ role: over.role ?? 'founder', drafts: [], mail: [], tickets: {} }),
      env: over.env ?? { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', HOME: '/home/someone', CLAUDE_CODE_ACCOUNT_UUID: 'acct-rob', CLAUDE_CODE_ORGANIZATION_UUID: 'org-rob' },
      store: { 'mm.seen': over.seen ?? { [SELF]: { tick: NOW, human: NOW - 60_000 } }, ...(over.store ?? {}) },
      threads: over.threads ?? [thread('local_other', 'Unrelated notes', 100)],
      ...(over.self ? { self: { ...thread(SELF, 'Morning hub', 0), ...over.self } } : {}),
      ...(over.submit ? { submit: over.submit } : {}),
      ...(over.sendFails ? { sendFails: over.sendFails } : {}),
      ...(over.usage ? { usage: over.usage } : {}),
      ...(over.files ? { files: over.files } : {}),
    } as WorldOptions)
  }
  const rec = (over: Record<string, unknown>) => ({ [SWITCH_PREP_KEY]: { [ACCT]: { window: `reset ${RESET}`, state: 'seen', at: NOW, by: 'local_other', tries: 0, seenAt: NOW, ...over } } })
  /** The threshold first seen this long ago in this window, no card yet. */
  const seenAgo = (ms: number, over: Record<string, unknown> = {}) => rec({ at: NOW - ms, seenAt: NOW - ms, ...over })
  /** The card up this long ago, not pressed. */
  const cardAgo = (ms: number, over: Record<string, unknown> = {}) => rec({ state: 'up', at: NOW - ms, seenAt: NOW - ms, cardAt: NOW - ms, taskId: 'task_00000042', how: 'card', ...over })
  const UNPRESSED = cardAgo(SWITCH_PREP_PRESS_MS)
  const HOME_THREAD = thread(HOME, SWITCH_PREP_HOME_TITLE, 1)
  const WORK = thread('local_work', "Homepage: what's behind it (moat numbers)", 0)
  const prep = (w: { calls: Array<{ tool: string; args: Record<string, unknown> }> }) => proposals(w).filter(c => c.args.title === SWITCH_PREP_TITLE)
  const dismissed = (w: { calls: Array<{ tool: string; args: Record<string, unknown> }> }) => w.calls.filter(c => c.tool === 'dismiss_task').map(c => c.args.task_id)
  /** The prompts the bridge entered in this thread to start the sweep. */
  const enteredHere = (w: { prompts: Array<{ text: string }> }) => w.prompts.filter(p => p.text.startsWith(SWITCH_PREP_LEAD))
  const BYPASS = { permissionMode: BYPASS_MODE }
  const recOf = (w: unknown) => ((w as { stored: Record<string, Record<string, Record<string, unknown>>> }).stored[SWITCH_PREP_KEY] ?? {})[ACCT]
  const passes = async ($: Parameters<typeof mm>[0], w: { clock: { advance: (ms: number) => Promise<void> } }, n = 1) => {
    await mm($, '')
    const ui = await pane($)
    for (let i = 0; i < n; i++) await w.clock.advance(61_000)
    await ui.unmount()
  }

  for (const mode of [BYPASS_MODE, 'auto']) {
    test(`⛔ (0.7.126, Rob 12-11: "Can't we just open a chip?") at 97% weekly, the thread Rob typed in last puts up the card at once (this thread in ${mode}): one card over three passes, its prompt and background as switch-prep.ts gives them; nothing entered, started or sent`, LONG, async ($, on) => {
      const w = robWorld(on, { self: { permissionMode: mode }, threads: [HOME_THREAD, WORK] })
      usage(on, () => 97)
      await passes($, w, 3)
      const cards = prep(w)
      expect(cards).toHaveLength(1)
      expect(cards[0]?.args).toMatchObject({ initiation: 'own_initiative', context: 'fresh', background: SWITCH_PREP_BACKGROUND })
      expect(String(cards[0]?.args.prompt).startsWith(`${SWITCH_PREP_CARD_LEAD} this profile's weekly use is at 97% (it resets `)).toBe(true)
      expect(String(cards[0]?.args.prompt).endsWith(`\n\n${CARD_SELF_STEP}`)).toBe(true)
      expect(recOf(w)).toMatchObject({ state: 'up', how: 'card', window: `reset ${RESET}`, by: SELF })
      expect(typeof recOf(w)?.cardAt).toBe('number')
      expect(enteredHere(w)).toHaveLength(0)
      expect(starts(w)).toEqual([])
      expect(sends(w)).toEqual([])
    })
  }

  // ⛔ (0.7.127, Rob 12-12: "Really, it was triggered by the wrong profile when I wasn't logged in.")
  /** The app's own usage card at this weekly use, for the week resetting at `reset`: what the person sees. */
  const appCard = (pct: number, reset = RESET) => ({
    usage: () => ({ plan: { status: 'ok', windows: [{ label: 'Weekly · all models', percentUsed: pct, resetsAt: reset }] }, context: { session: 'self', status: 'unavailable' } }),
    store: { 'mm.usage': { at: NOW, asked: NOW, plans: { live: { weekPct: pct, weekResetsAt: Date.parse(reset), fivePct: null, fiveResetsAt: null, fablePct: null, fableResetsAt: null } } } },
  })
  for (const [name, store] of [
    ['the person last typed in a thread of another profile (mm.account)', { 'mm.account': { key: 'acct-dobby/org-rob', since: NOW - 3_600_000 } }],
    ['the sync runs in another profile (mm.profile)', { 'mm.profile': { dir: '/home/someone/Library/Application Support/Claude/claude-code-sessions/11111111-1111-1111-1111-111111111111/22222222-2222-2222-2222-222222222222', since: NOW - 3_600_000 } }],
  ] as const) {
    test(`(0.7.127) ${name}: this thread's 97% moves nothing, and nothing is put on record`, LONG, async ($, on) => {
      const w = robWorld(on, { self: BYPASS, threads: [HOME_THREAD], store })
      usage(on, () => 97)
      await passes($, w, 2)
      expect(prep(w)).toHaveLength(0)
      expect(recOf(w)).toBeUndefined()
      expect(sends(w)).toEqual([])
      expect(enteredHere(w)).toHaveLength(0)
    })
  }

  test('(0.7.127) the same profile on record (mm.account, mm.profile): the card goes up as before', LONG, async ($, on) => {
    const dir = '/home/someone/Library/Application Support/Claude/claude-code-sessions/acct-rob/org-rob'
    const w = robWorld(on, { self: BYPASS, threads: [HOME_THREAD], store: { 'mm.account': { key: ACCT, since: NOW - 3_600_000 }, 'mm.profile': { dir, since: NOW - 3_600_000 } } })
    usage(on, () => 97)
    await passes($, w, 2)
    expect(prep(w)).toHaveLength(1)
  })

  test('(0.7.127) the app\'s usage card, read now, shows 90% for the same week: no card and nothing on record until it shows the line', LONG, async ($, on) => {
    const w = robWorld(on, { self: BYPASS, threads: [HOME_THREAD], ...appCard(90) })
    usage(on, () => 97)
    await passes($, w, 2)
    expect(prep(w)).toHaveLength(0)
    expect(recOf(w)).toBeUndefined()
  })

  // ⛔ (0.7.150) 12-19: the week went from 94% to 98% in 15 minutes, and the app's card is read by itself only while a pane is open
  /** The app's card last read `ms` ago at `was`, and what it shows when it is read again. */
  const cardRead = (ms: number, was: number, nowShows: number) => {
    const kept = appCard(was).store['mm.usage']
    // (the usage alerter's record: only the owner's Mac has one, and only there is the app's card read)
    const alerter = { rob: { label: 'rob@', last_reading: { five_hour_pct: null, five_hour_reset: null, seven_day_pct: was, seven_day_reset: Math.round(Date.parse(RESET) / 1000), checked_at: new Date(NOW - ms).toISOString() } } }
    const files = { '/home/someone/.claude-usage-alerter/state.json': { text: JSON.stringify(alerter), mtimeMs: NOW - ms } }
    return { usage: appCard(nowShows).usage, files, store: { 'mm.usage': { ...kept, at: NOW - ms, asked: NOW - ms } } }
  }
  /** No pane is ever opened: the session runs, and its own ticks alone move it. */
  const noPane = async ($: Parameters<typeof mm>[0], w: { clock: { advance: (ms: number) => Promise<void> }; setPlaced: (can: boolean) => void }, minutes: number) => {
    w.setPlaced(false)
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: true })
    await w.clock.advance(4_000)
    for (let i = 0; i < minutes; i++) await w.clock.advance(61_000)
  }
  test('⛔ (0.7.150) the app\'s usage card, read 10 minutes ago at 93%, holds the card back: it is read again with no pane open, shows 96%, and the card goes up within minutes', LONG, async ($, on) => {
    const w = robWorld(on, { self: BYPASS, threads: [HOME_THREAD], ...cardRead(10 * 60_000, 93, 96) })
    usage(on, () => 97)
    await noPane($, w, 4)
    expect(w.usageAsked().length).toBeGreaterThanOrEqual(1)
    expect(prep(w)).toHaveLength(1)
  })
  test('(0.7.150) while the app\'s card stays under the line it is read again at most every SWITCH_PREP_REREAD_MS, and no card goes up', LONG, async ($, on) => {
    const w = robWorld(on, { self: BYPASS, threads: [HOME_THREAD], ...cardRead(10 * 60_000, 93, 94) })
    usage(on, () => 97)
    await noPane($, w, 10)
    expect(prep(w)).toHaveLength(0)
    expect(w.usageAsked().length).toBeGreaterThanOrEqual(2)
    expect(w.usageAsked().length).toBeLessThanOrEqual(Math.ceil((11 * 61_000) / SWITCH_PREP_REREAD_MS) + 1)
  })
  test('(0.7.150) under the line in this thread too (94%): no read of the app\'s card is asked for', LONG, async ($, on) => {
    const w = robWorld(on, { self: BYPASS, threads: [HOME_THREAD], ...cardRead(10 * 60_000, 93, 94) })
    usage(on, () => 94)
    await noPane($, w, 4)
    expect(w.usageAsked()).toEqual([])
    expect(prep(w)).toHaveLength(0)
  })

  test('(0.7.127) the app\'s usage card shows the line too (96%): the card goes up', LONG, async ($, on) => {
    const w = robWorld(on, { self: BYPASS, threads: [HOME_THREAD], ...appCard(96) })
    usage(on, () => 97)
    await passes($, w, 2)
    expect(prep(w)).toHaveLength(1)
  })

  test('(0.7.127) the reading\'s week resets at another time than the app card\'s (another account\'s week): nothing', LONG, async ($, on) => {
    const w = robWorld(on, { self: BYPASS, threads: [HOME_THREAD], ...appCard(97, new Date(NOW + 5 * DAY).toISOString()) })
    usage(on, () => 97)
    await passes($, w, 2)
    expect(prep(w)).toHaveLength(0)
    expect(recOf(w)).toBeUndefined()
  })

  test('just under the threshold (94%): nothing over two passes', LONG, async ($, on) => {
    const w = robWorld(on, { self: BYPASS, threads: [HOME_THREAD] })
    usage(on, () => 94)
    await passes($, w, 2)
    expect(prep(w)).toHaveLength(0)
    expect(sends(w)).toEqual([])
  })

  test('a teammate\'s feed (not the founder\'s): never a card or a send, whatever the use', LONG, async ($, on) => {
    const w = robWorld(on, { role: 'builder', self: BYPASS, threads: [HOME_THREAD], store: UNPRESSED })
    usage(on, () => 99)
    await passes($, w, 2)
    expect(prep(w)).toHaveLength(0)
    expect(sends(w)).toEqual([])
  })

  test('the person typed last in another running thread: this thread puts up no card (that thread does, where he will see it)', LONG, async ($, on) => {
    const w = robWorld(on, { seen: { [SELF]: { tick: NOW, human: NOW - 3_600_000 }, local_busy: { tick: NOW, human: NOW - 60_000 } }, self: BYPASS, threads: [HOME_THREAD] })
    usage(on, () => 95)
    await passes($, w, 1)
    expect(prep(w)).toHaveLength(0)
    expect(sends(w)).toEqual([])
  })

  test('this window\'s card already up (another thread, the same profile), under 15 minutes ago: no second card and no send; a record for another profile does not count', LONG, async ($, on) => {
    const w = robWorld(on, { self: BYPASS, threads: [HOME_THREAD], store: { [SWITCH_PREP_KEY]: { [ACCT]: { window: `reset ${RESET}`, state: 'up', at: NOW - 5 * 60_000, cardAt: NOW - 5 * 60_000, by: 'local_other', tries: 0 }, 'acct-b/org-b': { window: 'x', state: 'up', at: 0, by: 'y', tries: 0 } } } })
    usage(on, () => 97)
    await passes($, w, 2)
    expect(prep(w)).toHaveLength(0)
    expect(sends(w)).toEqual([])
  })

  test('⛔ (0.7.126, Rob 12-08: "I\'m not home to accept the chip") the card unpressed for 15 minutes: the sweep is sent to the department thread by send_message, once over three passes; the card is withdrawn; nothing entered here, in the work thread or anywhere else', LONG, async ($, on) => {
    const w = robWorld(on, { self: BYPASS, threads: [WORK, HOME_THREAD], store: UNPRESSED })
    usage(on, () => 97)
    await passes($, w, 3)
    const sent = sends(w)
    expect(sent).toHaveLength(1)
    expect(sent[0]?.args.session_id).toBe(HOME)
    const message = String(sent[0]?.args.message)
    expect(message).toBe(switchPrepStartPrompt(97, String(message.match(/\(it resets ([^)]*) ET\)/)?.[1] ?? '')))
    expect(message).toContain('nobody pressed it within 15 minutes')
    expect(dismissed(w)).toEqual(['task_00000042'])
    expect(recOf(w)).toMatchObject({ state: 'started', how: 'send', sentTo: HOME, by: SELF })
    expect(enteredHere(w)).toHaveLength(0)
    expect(prep(w)).toHaveLength(0)
    expect(starts(w)).toEqual([])
  })

  test('(0.7.126) 10 minutes after the card, over two passes: still waiting for the press, nothing sent', LONG, async ($, on) => {
    const w = robWorld(on, { self: BYPASS, threads: [HOME_THREAD], store: cardAgo(10 * 60_000) })
    usage(on, () => 97)
    await passes($, w, 2)
    expect(sends(w)).toEqual([])
    expect(recOf(w)).toMatchObject({ state: 'up' })
  })

  test('⛔ (0.7.126) the card pressed: the thread started from it carries the card\'s lead, so the window is settled as pressed and nothing is sent 15 minutes on', LONG, async ($, on) => {
    const w = robWorld(on, { self: BYPASS, threads: [HOME_THREAD], store: cardAgo(60_000) })
    usage(on, () => 97)
    await $.prompt.submit({ text: `Background (from the session that started this one):\n${SWITCH_PREP_BACKGROUND}\n\nTask:\n${switchPrepPrompt(97, 'Mon 6 PM')}`, wait: false, origin: { kind: 'human' } } as never)
    await w.clock.advance(5_000)
    expect(recOf(w)).toMatchObject({ state: 'pressed' })
    await passes($, w, 2)
    await w.clock.advance(SWITCH_PREP_PRESS_MS)
    expect(sends(w)).toEqual([])
    expect(dismissed(w)).toEqual([])
  })

  test('(0.7.126) a press the prompt hook missed: a thread titled as the card\'s, active since it went up, settles it as pressed; nothing sent', LONG, async ($, on) => {
    const w = robWorld(on, { self: BYPASS, threads: [HOME_THREAD, thread('local_coord', SWITCH_PREP_TITLE, 0)], store: UNPRESSED })
    usage(on, () => 97)
    await passes($, w, 2)
    expect(sends(w)).toEqual([])
    expect(recOf(w)).toMatchObject({ state: 'pressed' })
  })

  test('⛔ (0.7.126, 12-10: the start landed in the Homepage thread) no department thread open: nothing sent anywhere and nothing entered here; a refused try (switchPrepMove spaces the next and switchPrepDue stops at three); the card stays up', LONG, async ($, on) => {
    const w = robWorld(on, { self: BYPASS, threads: [WORK], store: UNPRESSED })
    usage(on, () => 97)
    await passes($, w, 2)
    expect(sends(w)).toEqual([])
    expect(enteredHere(w)).toHaveLength(0)
    expect(recOf(w)).toMatchObject({ state: 'refused', how: 'send', starts: 1, cardAt: NOW - SWITCH_PREP_PRESS_MS })
    expect(dismissed(w)).toEqual([])
    expect(prep(w)).toHaveLength(0)
  })

  test('(0.7.126) the department thread is a client\'s (linked to one): it is no department thread, nothing sent', LONG, async ($, on) => {
    const P = '44444444-4444-4444-8444-444444444444'
    const w = robWorld(on, { self: BYPASS, threads: [HOME_THREAD], store: { ...UNPRESSED, 'mm.links': { [P]: HOME } } })
    usage(on, () => 97)
    await passes($, w, 1)
    expect(sends(w)).toEqual([])
  })

  test('(0.7.126) the department thread wrote itself down in Auto: nothing sent (the app would take it, and the coordinator would have its messages refused)', LONG, async ($, on) => {
    const w = robWorld(on, { self: BYPASS, threads: [HOME_THREAD], store: cardAgo(SWITCH_PREP_PRESS_MS, { home: { sid: HOME, mode: 'auto', client: false, at: NOW } }) })
    usage(on, () => 97)
    await passes($, w, 1)
    expect(sends(w)).toEqual([])
    expect(recOf(w)).toMatchObject({ state: 'refused', starts: 1 })
  })

  test('(0.7.126) this thread in Auto sends nothing (the app refuses a message from a lower mode into a Bypass thread): a Bypass thread will', LONG, async ($, on) => {
    const w = robWorld(on, { self: { permissionMode: 'auto' }, threads: [HOME_THREAD], store: UNPRESSED })
    usage(on, () => 97)
    await passes($, w, 2)
    expect(sends(w)).toEqual([])
    expect(recOf(w)).toMatchObject({ state: 'up' })
  })

  test('(0.7.126) this thread is the department thread, in Bypass: the prompt is entered here as a message, no send_message, and the card withdrawn', LONG, async ($, on) => {
    const w = robWorld(on, { self: { ...BYPASS, title: SWITCH_PREP_HOME_TITLE }, threads: [WORK], store: UNPRESSED })
    usage(on, () => 97)
    await passes($, w, 2)
    expect(enteredHere(w)).toHaveLength(1)
    expect(sends(w)).toEqual([])
    expect(dismissed(w)).toEqual(['task_00000042'])
    expect(recOf(w)).toMatchObject({ state: 'started', sentTo: SELF })
  })

  test('(0.7.126) the department thread writes down its own mode and that it is no client\'s, while the sweep is due', LONG, async ($, on) => {
    const w = robWorld(on, { self: { permissionMode: 'auto', title: SWITCH_PREP_HOME_TITLE }, seen: { [SELF]: { tick: NOW, human: NOW - 3_600_000 }, local_busy: { tick: NOW, human: NOW - 60_000 } }, threads: [WORK], store: seenAgo(60_000) })
    usage(on, () => 97)
    await passes($, w, 1)
    expect(recOf(w)?.home).toMatchObject({ sid: SELF, mode: 'auto', client: false })
  })

  test('(0.7.126) no card could go up (Rob typed last in a thread whose bridge is not here) 15 minutes after the threshold: sent to the department thread, saying no thread could show the card', LONG, async ($, on) => {
    const w = robWorld(on, { self: BYPASS, seen: { [SELF]: { tick: NOW, human: NOW - 3_600_000 }, local_busy: { tick: NOW, human: NOW - 60_000 } }, threads: [HOME_THREAD], store: seenAgo(SWITCH_PREP_PRESS_MS) })
    usage(on, () => 97)
    await passes($, w, 1)
    const sent = sends(w)
    expect(sent).toHaveLength(1)
    expect(String(sent[0]?.args.message)).toContain('No thread could show the "Prepare the switch" card within 15 minutes')
    expect(dismissed(w)).toEqual([])
  })

  test('(0.7.126, review) the department thread mid-turn: nothing sent yet and no try spent', LONG, async ($, on) => {
    const busy = thread(HOME, SWITCH_PREP_HOME_TITLE, 0, { isRunning: true })
    const w = robWorld(on, { self: BYPASS, threads: [busy], store: UNPRESSED })
    usage(on, () => 97)
    await passes($, w, 1)
    expect(sends(w)).toEqual([])
    expect(recOf(w)).toMatchObject({ state: 'up', starts: 0 })
  })

  test('(0.7.126, review) the department thread still mid-turn 30 minutes after the card: sent anyway', LONG, async ($, on) => {
    const w = robWorld(on, { self: BYPASS, threads: [thread(HOME, SWITCH_PREP_HOME_TITLE, 0, { isRunning: true })], store: cardAgo(2 * SWITCH_PREP_PRESS_MS) })
    usage(on, () => 97)
    await passes($, w, 1)
    expect(sends(w)).toHaveLength(1)
  })

  test('(0.7.126) a send the app refuses is counted, never settled as started, and the card is kept (tried again five minutes on: switchPrepMove)', LONG, async ($, on) => {
    const w = robWorld(on, { self: BYPASS, threads: [HOME_THREAD], store: UNPRESSED, sendFails: 'CLI refused input' })
    usage(on, () => 97)
    await passes($, w, 2)
    expect(sends(w)).toHaveLength(1)
    expect(recOf(w)).toMatchObject({ state: 'refused', how: 'send', starts: 1 })
    expect(dismissed(w)).toEqual([])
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
