// (0.7.103) The usage band at the very top of the side pane (usage.ts): the person's Claude credit and GPT portions, from OW's
// `GET /api/ext/usage-portions` (handoffs/usage-portions-contract-2026-12-04.md). Pure words first, then the bridge against a
// pretend desktop app and OW (register-world.test-helper.ts). OW's route may not be live yet: these answers are the contract's.
// Read-only: nothing here sends, pins or sounds. Every person is made up.

import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import { LONG, NOW, feed, lines, mm, onlyReads, pane, sends, tickOnce, world } from './register-world.test-helper'
import { VERSION } from './register'
import type { Drawing } from './register-world.test-helper'
import { PLAN_ONLY_LINE, dollarWords, monthDayWords, pctWords, portionsFrom, usageLines, weekDayWords } from './usage'

const MIN = 60_000
const NY = 'America/New_York'
const URL_PORTIONS = 'https://onboarding-wizard.massmarket.ai/api/ext/usage-portions'

type Body = Record<string, unknown>
const credits = (over: Body = {}): Body => ({ month: '2026-12', share_usd: 114.28, used_usd: 12.3, left_usd: 101.98, used_pct: 10.8, resets_on: '2027-01-01', lane: 'on', ...over })
const gpt = (over: Body = {}): Body => ({
  plan_used_pct: 18.0, plan_reading_at: '2026-12-04T15:02:11Z', week_resets_at: '2026-12-07T13:32:39Z', limit_reached: false,
  share_pct_of_plan: 14.29, used_pct_of_plan: 3.1, used_pct_of_share: 21.7, left_pct_of_share: 78.3, tokens_you: 120000, tokens_team: 690000, runs_you: 4, lane: 'on',
  ...over,
})
const team = (over: Body = {}): Body => ({ claude_pool_usd: 800, claude_pool_used_usd: 45.1, gpt_plan_used_pct: 18.0, gpt_week_resets_at: '2026-12-07T13:32:39Z', ...over })
/** The contract's example: a teammate with both lanes on. */
const teammate = (over: Body = {}): Body => ({ ok: true, member: 'builder-a@example.com', plan_only: false, members: 7, claude_credits: credits(), gpt: gpt(), team: team(), ...over })
/** A teammate whose credits run low and whose GPT is off: the team plan is at its weekly limit. */
const lowAndLimit = (): Body => teammate({ claude_credits: credits({ used_usd: 95.1, left_usd: 19.18, used_pct: 83.2, lane: 'low' }), gpt: gpt({ plan_used_pct: 100, limit_reached: true, used_pct_of_share: 100, left_pct_of_share: 0, lane: 'off' }) })
/** A plan-only member (Rob): the share excludes him, so no GPT and no credits; the team's totals. */
const planOnly = (over: Body = {}): Body => ({
  ok: true, member: 'founder@example.com', plan_only: true, members: 7,
  claude_credits: { month: '2026-12', used_usd: 0, lane: 'off', reason: 'plan_only' },
  gpt: { tokens_you: 0, runs_you: 0, lane: 'off', reason: 'plan_only', plan_used_pct: 18.0, week_resets_at: '2026-12-07T13:32:39Z', limit_reached: false },
  team: team(),
  ...over,
})
const ok = (body: unknown) => ({ status: 200, body })
const drawn = (body: Body, tz = NY) => usageLines(portionsFrom(body), tz)
const texts = (body: Body, tz = NY) => drawn(body, tz).map(l => l.text)

const BOTH_ON = ['Claude credits: $101.98 left of $114.28 this month · resets Jan 1', 'GPT: 78% of your weekly share left · resets Mon Dec 7']
const LOW_AND_LIMIT = ['Claude credits: $19.18 left of $114.28 this month · resets Jan 1 · running low', 'GPT: the team plan is at its weekly limit · resets Mon Dec 7']
const PLAN_ONLY = ['Your account runs on its own plan: no GPT or API credits unless you ask.', 'Team: Claude credits $45.10 of $800.00 used this month · GPT plan 18% used this week']

describe('0.7.103: the words (usage.ts)', () => {
  test('a teammate with both lanes on: one quiet line a piece', () => {
    expect(drawn(teammate())).toEqual([
      { text: BOTH_ON[0], tone: 'dim' },
      { text: BOTH_ON[1], tone: 'dim' },
    ])
  })

  test('a teammate whose credits run low and whose GPT is off at the team limit: low in warning, off in error', () => {
    expect(drawn(lowAndLimit())).toEqual([
      { text: LOW_AND_LIMIT[0], tone: 'warning' },
      { text: LOW_AND_LIMIT[1], tone: 'error' },
    ])
    // the team plan at 98% or more is its limit too, limit_reached or not
    expect(texts(teammate({ gpt: gpt({ plan_used_pct: 98, limit_reached: false, left_pct_of_share: 40, lane: 'off' }) }))[1]).toBe('GPT: the team plan is at its weekly limit · resets Mon Dec 7')
    // otherwise an off lane is the person's own share used up
    expect(drawn(teammate({ gpt: gpt({ plan_used_pct: 97.9, left_pct_of_share: 0, lane: 'off' }) }))[1]).toEqual({ text: 'GPT: your share is used up this week · resets Mon Dec 7', tone: 'error' })
    // GPT low; credits off
    expect(drawn(teammate({ gpt: gpt({ left_pct_of_share: 15.4, lane: 'low' }) }))[1]).toEqual({ text: 'GPT: 15% of your weekly share left · resets Mon Dec 7 · running low', tone: 'warning' })
    expect(drawn(teammate({ claude_credits: credits({ used_usd: 113.9, left_usd: 0.38, used_pct: 99.7, lane: 'off' }) }))[0]).toEqual({ text: 'Claude credits: used up for this month · resets Jan 1', tone: 'error' })
  })

  test('a plan-only member: the two lines, whatever OW says of their own lanes; no GPT plan reading ends the Team line before it', () => {
    expect(drawn(planOnly())).toEqual([
      { text: PLAN_ONLY[0], tone: 'dim' },
      { text: PLAN_ONLY[1], tone: 'dim' },
    ])
    expect(PLAN_ONLY_LINE).toBe(PLAN_ONLY[0])
    expect(texts(planOnly({ team: team({ gpt_plan_used_pct: null }) }))).toEqual([PLAN_ONLY[0], 'Team: Claude credits $45.10 of $800.00 used this month'])
    // no team pool figures: the first line alone
    expect(texts(planOnly({ team: null }))).toEqual([PLAN_ONLY[0]])
    expect(texts(planOnly({ team: team({ claude_pool_used_usd: null }) }))).toEqual([PLAN_ONLY[0]])
  })

  test('a null piece leaves its line out; nothing left to show draws no band', () => {
    expect(texts(teammate({ claude_credits: null }))).toEqual([BOTH_ON[1]])
    expect(texts(teammate({ gpt: null }))).toEqual([BOTH_ON[0]])
    expect(texts(teammate({ claude_credits: null, gpt: null }))).toEqual([])
    // a piece missing a value its line needs is left out the same way: no other words in its place
    expect(texts(teammate({ claude_credits: credits({ left_usd: null }) }))).toEqual([BOTH_ON[1]])
    expect(texts(teammate({ claude_credits: credits({ resets_on: null }) }))).toEqual([BOTH_ON[1]])
    expect(texts(teammate({ gpt: gpt({ lane: 'sideways' }) }))).toEqual([BOTH_ON[0]])
    expect(texts(teammate({ gpt: gpt({ left_pct_of_share: null }) }))).toEqual([BOTH_ON[0]])
  })

  test('no week_resets_at: the GPT line ends before " · resets"', () => {
    expect(texts(teammate({ gpt: gpt({ week_resets_at: null }) }))[1]).toBe('GPT: 78% of your weekly share left')
    expect(texts(teammate({ gpt: gpt({ week_resets_at: null, left_pct_of_share: 12, lane: 'low' }) }))[1]).toBe('GPT: 12% of your weekly share left · running low')
    expect(texts(teammate({ gpt: gpt({ week_resets_at: null, limit_reached: true, lane: 'off' }) }))[1]).toBe('GPT: the team plan is at its weekly limit')
    expect(texts(teammate({ gpt: gpt({ week_resets_at: null, left_pct_of_share: 0, lane: 'off' }) }))[1]).toBe('GPT: your share is used up this week')
  })

  test('dollars as toFixed(2) gives them; percents rounded to whole numbers', () => {
    expect([101.98, 800, 45.1, 114.28, 0, 1234.5].map(dollarWords)).toEqual(['$101.98', '$800.00', '$45.10', '$114.28', '$0.00', '$1234.50'])
    expect([78.3, 21.7, 18, 99.5, 0, -0.2].map(pctWords)).toEqual(['78', '22', '18', '100', '0', '0'])
  })

  test('dates: resets_on as "Jan 1", never shifted by a time zone; week_resets_at as "Mon Dec 7" on the person\'s own calendar', () => {
    expect(monthDayWords('2027-01-01')).toBe('Jan 1')
    expect(monthDayWords('2026-12-31')).toBe('Dec 31')
    expect(monthDayWords('2027-02-09')).toBe('Feb 9')
    for (const bad of ['2027-13-01', '2027-1-1', 'Jan 1', '', null, undefined]) expect(monthDayWords(bad)).toBeNull()
    // a calendar date is the same day in every zone: the line is the same in New York, Los Angeles, Tokyo and UTC
    for (const tz of [NY, 'America/Los_Angeles', 'Asia/Tokyo', 'UTC']) expect(texts(teammate(), tz)[0]).toBe(BOTH_ON[0])
    expect(weekDayWords('2026-12-07T13:32:39Z', NY)).toBe('Mon Dec 7')
    expect(weekDayWords('2026-12-07T13:32:39Z', 'UTC')).toBe('Mon Dec 7')
    // an instant falls on the person's own day: 3 AM UTC Monday is still Sunday evening in Los Angeles, 8 PM UTC Sunday already Monday in Tokyo
    expect(weekDayWords('2026-12-07T03:00:00Z', 'America/Los_Angeles')).toBe('Sun Dec 6')
    expect(weekDayWords('2026-12-06T20:00:00Z', 'Asia/Tokyo')).toBe('Mon Dec 7')
    expect(texts(teammate({ gpt: gpt({ week_resets_at: '2026-12-07T03:00:00Z' }) }), 'America/Los_Angeles')[1]).toBe('GPT: 78% of your weekly share left · resets Sun Dec 6')
    for (const bad of ['next week', '', null, undefined]) expect(weekDayWords(bad, NY)).toBeNull()
    // left out, the computer's own zone: a "Mon Dec 7" shape all the same
    expect(weekDayWords('2026-12-07T13:32:39Z')).toMatch(/^[A-Z][a-z]{2} [A-Z][a-z]{2} \d{1,2}$/)
  })

  test("OW's answer is checked: not ok, no plan_only, or not an object is null; a piece of another shape is null", () => {
    for (const bad of [null, undefined, 'ok', [], {}, { ok: false, error: 'boom' }, { ...teammate(), ok: false }, { ...teammate(), plan_only: undefined }, { ...teammate(), plan_only: 'no' }]) {
      expect(portionsFrom(bad)).toBeNull()
      expect(usageLines(portionsFrom(bad))).toEqual([])
    }
    const p = portionsFrom(teammate({ gpt: 'lots', team: [1, 2] }))
    expect(p?.gpt).toBeNull()
    expect(p?.team).toBeNull()
    expect(p?.credits).toEqual({ lane: 'on', shareUsd: 114.28, leftUsd: 101.98, resetsOn: '2027-01-01' })
    expect(usageLines(null)).toEqual([])
  })
})

/** The band as the pane draws it: each line of the `mm-usage` box, its text and how it is coloured. Empty: no band drawn. */
const band = async (ui: Drawing): Promise<Array<{ text: string; dimColor?: unknown; color?: unknown }>> => {
  const box = (await ui.findAll({ key: 'mm-usage' }))[0]
  if (!box) return []
  return box.children.map(c => {
    const t = c as { type?: string; props?: Record<string, unknown>; children?: unknown[] }
    expect(t.type).toBe('Text')
    const props = t.props ?? {}
    return {
      text: (t.children ?? []).filter((x): x is string => typeof x === 'string').join(''),
      ...(props.dimColor !== undefined ? { dimColor: props.dimColor } : {}),
      ...(props.color !== undefined ? { color: props.color } : {}),
    }
  })
}
const reads = (w: { portionAsks: unknown[] }) => w.portionAsks.length

describe('0.7.103: the band at the very top of the pane', () => {
  test('a teammate with both lanes on: the two lines first, in the muted text, and the rest of the pane as without the band', LONG, async ($, on) => {
    const w = world(on, { feed: feed(), usagePortions: () => ok(teammate()) })
    await tickOnce($, w)
    const ui = await pane($)
    expect(await band(ui)).toEqual([
      { text: BOTH_ON[0], dimColor: true },
      { text: BOTH_ON[1], dimColor: true },
    ])
    const all = await lines(ui)
    // at the very top: the band's lines come before everything else the pane draws
    expect(all.slice(0, 2)).toEqual(BOTH_ON)
    expect(all.indexOf('Needs you (3)')).toBeGreaterThan(1)
    expect((await ui.findAll({ key: 'mm-usage' }))[0]?.props.marginBottom).toBe(1)
    expect(reads(w)).toBe(1)
    expect(onlyReads(w)).toBe(true)
    expect(sends(w)).toEqual([])
    await ui.unmount()
  })

  test('credits low and GPT off by the team limit: the low line in the warning colour, the off line in the error colour', LONG, async ($, on) => {
    const w = world(on, { feed: feed(), usagePortions: () => ok(lowAndLimit()) })
    await tickOnce($, w)
    const ui = await pane($)
    expect(await band(ui)).toEqual([
      { text: LOW_AND_LIMIT[0], color: 'warning' },
      { text: LOW_AND_LIMIT[1], color: 'error' },
    ])
    expect((await lines(ui)).slice(0, 2)).toEqual(LOW_AND_LIMIT)
    await ui.unmount()
  })

  test('a plan-only member: the two quiet lines', LONG, async ($, on) => {
    const w = world(on, { feed: feed(), usagePortions: () => ok(planOnly()) })
    await tickOnce($, w)
    const ui = await pane($)
    expect(await band(ui)).toEqual([
      { text: PLAN_ONLY[0], dimColor: true },
      { text: PLAN_ONLY[1], dimColor: true },
    ])
    expect((await lines(ui)).slice(0, 2)).toEqual(PLAN_ONLY)
    await ui.unmount()
  })

  test('a null piece: its line is left out of the band, the other drawn', LONG, async ($, on) => {
    const w = world(on, { feed: feed(), usagePortions: () => ok(teammate({ claude_credits: null })) })
    await tickOnce($, w)
    const ui = await pane($)
    expect(await band(ui)).toEqual([{ text: BOTH_ON[1], dimColor: true }])
    await ui.unmount()
  })

  // The route failing: a 404 (an OW without the route yet), a 500, no answer at all, ok:false, an answer of another shape, no
  // answer within 5 seconds. No band, and every other line of the pane exactly as the same pane draws them under a good read.
  type Answer = { status: number; body?: unknown; takesMs?: number } | 'network'
  const failures: Array<[string, Answer]> = [
    ['404', { status: 404, body: { error: 'not_found' } }],
    ['500', { status: 500, body: { error: 'boom' } }],
    ['no answer at all', 'network'],
    ['ok:false', ok({ ok: false, error: 'not_ready' })],
    ['not JSON', { status: 200, body: '<html>oops</html>' }],
    ['no answer within 5 seconds', { ...ok(teammate()), takesMs: 6_000 }],
  ]
  for (const [name, failing] of failures) {
    test(`the route failing (${name}): no band, and the rest of the pane as it is`, LONG, async ($, on) => {
      let answer: Answer = failing
      const w = world(on, { feed: feed(), usagePortions: () => answer })
      await tickOnce($, w)
      // past the 5-second wait (and the slow answer's end)
      await w.clock.advance(10_000)
      expect(reads(w)).toBe(1)
      let ui = await pane($)
      expect(await band(ui)).toEqual([])
      expect(await ui.findAll({ key: 'mm-usage' })).toEqual([])
      const without = await lines(ui)
      expect(without[0]).toBe('Needs you (3)')
      await ui.unmount()
      // the next read works: the band's two lines on top, and nothing else moved (but the sync's own time, 10 minutes on)
      answer = ok(teammate())
      await w.clock.advance(10 * MIN)
      expect(reads(w)).toBe(2)
      ui = await pane($)
      const withBand = await lines(ui)
      expect(withBand.slice(0, -1)).toEqual([...BOTH_ON, ...without.slice(0, -1)])
      expect([without.at(-1), withBand.at(-1)].map(l => l?.startsWith('Updated '))).toEqual([true, true])
      await ui.unmount()
      expect(sends(w)).toEqual([])
    })
  }

  test('a good read, then a failing one: the band goes', LONG, async ($, on) => {
    let answer: Answer = ok(teammate())
    const w = world(on, { feed: feed(), usagePortions: () => answer })
    await tickOnce($, w)
    let ui = await pane($)
    expect((await band(ui)).map(l => l.text)).toEqual(BOTH_ON)
    await ui.unmount()
    answer = { status: 503, body: { error: 'down' } }
    await w.clock.advance(10 * MIN)
    expect(reads(w)).toBe(2)
    ui = await pane($)
    expect(await band(ui)).toEqual([])
    await ui.unmount()
  })

  test('read every 10 minutes while the pane is open, once for the computer; not while it is not', LONG, async ($, on) => {
    const w = world(on, { feed: feed(), usagePortions: () => ok(teammate()) })
    await tickOnce($, w)
    expect(reads(w)).toBe(1)
    for (let i = 0; i < 8; i++) await w.clock.advance(MIN)
    expect(reads(w)).toBe(1)
    await w.clock.advance(2 * MIN)
    expect(reads(w)).toBe(2)
    // the pane not open (nothing can place it here): no read
    w.setPlaced(false)
    for (let i = 0; i < 25; i++) await w.clock.advance(MIN)
    expect(reads(w)).toBe(2)
    w.setPlaced(true)
    await w.clock.advance(MIN)
    expect(reads(w)).toBe(3)
  })

  test('the pane opening asks for a read: the thread that syncs reads it on its next tick, never the press itself; not within a minute of the last', LONG, async ($, on) => {
    const w = world(on, { feed: feed(), usagePortions: () => ok(teammate()) })
    await tickOnce($, w)
    expect(reads(w)).toBe(1)
    // /mm opens the pane within a minute of the last read: nothing wanted, nothing read
    const opens = w.opened.length
    await mm($, '')
    await w.clock.advance(100)
    expect(w.opened.length).toBe(opens + 1)
    for (let i = 0; i < 3; i++) await w.clock.advance(MIN)
    expect(reads(w)).toBe(1)
    // three minutes on: the open wants a read; the press fetches nothing for it, the next tick reads it
    const before = w.fetched.length
    await mm($, '')
    await w.clock.advance(100)
    expect(w.opened.length).toBe(opens + 2)
    expect(w.fetched.slice(before).filter(u => u.includes('/usage-portions'))).toEqual([])
    expect(w.stored['mm.usage']).toMatchObject({ want: expect.any(Number) })
    await w.clock.advance(MIN)
    expect(reads(w)).toBe(2)
  })

  test('one request in flight at a time: a slow one hides the band after 5 seconds, and none goes until it ends', LONG, async ($, on) => {
    let answer: Answer = { ...ok(teammate()), takesMs: 4 * MIN }
    const w = world(on, { feed: feed(), usagePortions: () => answer })
    await tickOnce($, w)
    expect(reads(w)).toBe(1)
    await w.clock.advance(10_000)
    let ui = await pane($)
    expect(await band(ui)).toEqual([])
    await ui.unmount()
    // 90 seconds on, the pane opens again: a read is wanted, and none goes while the first is unanswered
    answer = ok(teammate())
    await w.clock.advance(80_000)
    await mm($, '')
    for (let i = 0; i < 2; i++) await w.clock.advance(MIN)
    expect(reads(w)).toBe(1)
    // the slow one ends (its good answer came too late: not drawn); the next tick reads what was wanted
    await w.clock.advance(MIN)
    ui = await pane($)
    expect(await band(ui)).toEqual([])
    await ui.unmount()
    await w.clock.advance(MIN)
    expect(reads(w)).toBe(2)
    ui = await pane($)
    expect((await band(ui)).map(l => l.text)).toEqual(BOTH_ON)
    await ui.unmount()
  })

  test('a thread that does not hold the sync never reads: it draws the band from the store, and wants a read when the last is 10 minutes old', LONG, async ($, on) => {
    const at = NOW - 2 * MIN
    const kept = { asked: at, at, portions: portionsFrom(teammate()) }
    const w = world(on, {
      feed: feed(),
      usagePortions: () => ok(teammate()),
      store: { 'mm.lease': { owner: 'another-session', until: NOW + 24 * 3_600_000, version: VERSION }, 'mm.usage': kept },
    })
    await tickOnce($, w)
    const ui = await pane($)
    expect((await band(ui)).map(l => l.text)).toEqual(BOTH_ON)
    // nothing synced in this thread yet: the band over the one line the pane draws then
    expect(await lines(ui)).toEqual([...BOTH_ON, 'Checking…'])
    await ui.unmount()
    for (let i = 0; i < 12; i++) await w.clock.advance(MIN)
    expect(reads(w)).toBe(0)
    expect(w.fetched.some(u => u.includes('/usage-portions'))).toBe(false)
    // its pane is open and the read on record is 10 minutes old: it asks the thread that syncs
    expect((w.stored['mm.usage'] as { want?: number }).want).toBeGreaterThanOrEqual(at + 10 * MIN - 10_000)
  })

  test("the read goes to the bridge's own OW route with the tracker token, and the token is kept nowhere", LONG, async ($, on) => {
    const w = world(on, { feed: feed(), usagePortions: () => ok(teammate()) })
    await tickOnce($, w)
    expect(w.portionAsks).toHaveLength(1)
    const asked = w.portionAsks[0]
    expect(asked?.url).toBe(URL_PORTIONS)
    expect(asked?.method).toBe('GET')
    expect(asked?.headers.Authorization).toBe('Bearer fixture-token-not-a-real-one')
    expect(w.fetched.every(u => u.startsWith('https://onboarding-wizard.massmarket.ai/api/ext/'))).toBe(true)
    expect(JSON.stringify(w.stored)).not.toContain('fixture-token-not-a-real-one')
    const ui = await pane($)
    expect((await lines(ui)).join('\n')).not.toContain('fixture-token-not-a-real-one')
    await ui.unmount()
    // what is kept: when it was asked and ended, and the portions as checked
    const kept = w.stored['mm.usage'] as { asked: number; at: number; portions: unknown; flight?: number }
    expect(kept.asked).toBeGreaterThanOrEqual(NOW)
    expect(kept.at).toBeGreaterThanOrEqual(kept.asked)
    expect(kept.flight).toBeUndefined()
    expect(kept.portions).toMatchObject({ planOnly: false, credits: { lane: 'on', leftUsd: 101.98 } })
  })

  test('no tracker token: no band, and the rest of the pane as it is', LONG, async ($, on) => {
    const w = world(on, { feed: feed(), noToken: true, usagePortions: () => ok(teammate()) })
    await tickOnce($, w)
    const ui = await pane($)
    expect(await band(ui)).toEqual([])
    await ui.unmount()
  })
})
