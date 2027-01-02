// (0.7.110) The owner's plans strip at the very top of the side pane (plans.ts): each of the owner's Claude accounts, how much of
// its week is left, when it resets, and Fable (live on the account this app is signed in to, as last seen on the others). Pure
// words first, then the bridge against a pretend desktop app, disk and OW (register-world.test-helper.ts). Read-only apart from
// the owner's own Fable record: nothing here sends, pins or sounds. The account names are the owner's real profile names.

import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import { LONG, NOW, feed, lines, onlyReads, pane, sends, tickOnce, world } from './register-world.test-helper'
import type { Drawing } from './register-world.test-helper'
import { LIVE_STALE_MS, agoWords, alerterAccounts, fableSeenFrom, fableSeenWith, hereOf, liveFrom, planLines, resetWords } from './plans'
import type { MmPlans } from './plans'

const MIN = 60_000
const HOUR = 60 * MIN
const DAY = 24 * HOUR
const NY = 'America/New_York'

// ---- the words, on Fri Dec 4 2026, 4:45 PM in New York -------------------------------------------------------------------

const FRI = Date.parse('2026-12-04T21:45:00Z')
const sec = (iso: string) => Date.parse(iso) / 1000
/** The alerter's record as it stood on Dec 4 (its own shape: resets in epoch seconds, percents as numbers). */
const record = (over: Record<string, unknown> = {}) => ({
  goso: { label: 'goso (GoSo profile)', alerted: { seven_day: { tier: 100 } }, last_reading: { five_hour_pct: null, five_hour_reset: null, seven_day_pct: 100.0, seven_day_reset: sec('2026-12-05T15:00:00Z'), checked_at: '2026-12-04T21:39:55Z' } },
  rob: { label: 'rob@ (interactive)', last_reading: { five_hour_pct: null, five_hour_reset: null, seven_day_pct: 63.0, seven_day_reset: sec('2026-12-07T23:00:00Z'), checked_at: '2026-12-04T21:39:35Z' } },
  easonrob: { label: 'easonrob', last_reading: { five_hour_pct: null, five_hour_reset: null, seven_day_pct: 95.0, seven_day_reset: sec('2026-12-05T04:00:00Z'), checked_at: '2026-12-04T21:40:04Z' } },
  dobby: { label: 'dobby (automation)', last_reading: { five_hour_pct: null, five_hour_reset: null, seven_day_pct: 25.0, seven_day_reset: sec('2026-12-11T01:00:00Z'), checked_at: '2026-12-04T21:39:48Z' } },
  ...over,
})
/** The app's usage card as get_usage answers it, signed in to rob@. */
const card = (over: Record<string, unknown> = {}) => ({
  plan: {
    status: 'ok',
    plan: 'Ultra',
    windows: [
      { label: 'Weekly · all models', percentUsed: 65, resetsAt: '2026-12-07T22:59:59.876Z', resetsIn: '3d 1h' },
      { label: 'Weekly · Fable', percentUsed: 12, resetsAt: '2026-12-07T23:00:00.000Z', resetsIn: '3d 1h' },
    ],
    extraUsage: { enabled: false, percentUsed: 0, spent: '0.00', monthlyLimit: '1000.00', currency: 'USD' },
    ...over,
  },
  context: { session: 'self', status: 'unavailable' },
})
const plans = (o: { rec?: unknown; live?: unknown; fable?: unknown } = {}): MmPlans => {
  const accounts = alerterAccounts(o.rec ?? record()) ?? []
  const live = liveFrom(o.live === undefined ? card() : o.live)
  return { accounts, here: hereOf(accounts, live), live, fable: fableSeenFrom(o.fable ?? {}) }
}
const texts = (p: MmPlans, now = FRI) => planLines(p, now, NY).map(l => l.text)

describe('0.7.110: the words (plans.ts)', () => {
  test('the four accounts in their order: this app live with its Fable, one low in warning, one used up in error, one quiet', () => {
    const p = plans({ fable: { easonrob: { pct: 41, resetsAt: Date.parse('2026-12-05T04:00:00Z'), at: FRI - 2 * HOUR } } })
    expect(p.here).toBe('rob')
    expect(planLines(p, FRI, NY)).toEqual([
      { text: 'rob@ (this app): 35% left · resets Mon 6 PM · Fable 12% used', tone: 'dim' },
      { text: 'easonrob: 5% left · resets today 11 PM · Fable 41% used, seen 2 h ago', tone: 'warning' },
      { text: 'goso: used up · resets tomorrow 10 AM', tone: 'error' },
      { text: 'dobby: 75% left · resets Thu 8 PM', tone: 'dim' },
    ])
  })

  test('no card (not read, or not ok): every line from the alerter, no "(this app)", no Fable', () => {
    for (const live of [null, { plan: { status: 'unavailable' } }, { plan: 'PLAN-DO-NOT-KEEP' }]) {
      const p = plans({ live })
      expect(p.here).toBeNull()
      expect(texts(p)).toEqual(['rob@: 37% left · resets Mon 6 PM', 'easonrob: 5% left · resets today 11 PM', 'goso: used up · resets tomorrow 10 AM', 'dobby: 75% left · resets Thu 8 PM'])
    }
  })

  test('(review) a pass older than LIVE_STALE_MS: the card\'s live figures and "(this app)" are left out, the lines are the alerter\'s', () => {
    const p = plans()
    expect(planLines(p, FRI, NY, FRI - LIVE_STALE_MS)[0]?.text).toBe('rob@ (this app): 35% left · resets Mon 6 PM · Fable 12% used')
    expect(planLines(p, FRI, NY, FRI - LIVE_STALE_MS - 1).map(l => l.text)).toEqual(['rob@: 37% left · resets Mon 6 PM', 'easonrob: 5% left · resets today 11 PM', 'goso: used up · resets tomorrow 10 AM', 'dobby: 75% left · resets Thu 8 PM'])
  })

  test("which account the card is: the one whose weekly reset is within 10 minutes of the card's; two or none, no account", () => {
    const accounts = alerterAccounts(record()) ?? []
    const at = (iso: string) => liveFrom(card({ windows: [{ label: 'Weekly · all models', percentUsed: 10, resetsAt: iso }] }))
    expect(hereOf(accounts, at('2026-12-11T01:09:00Z'))).toBe('dobby')
    expect(hereOf(accounts, at('2026-12-11T01:11:00Z'))).toBeNull()
    expect(hereOf(accounts, at('2026-12-09T01:00:00Z'))).toBeNull()
    const twins = alerterAccounts(record({ dobby: { last_reading: { seven_day_pct: 25, seven_day_reset: sec('2026-12-07T23:05:00Z'), checked_at: '2026-12-04T21:39:48Z' } } })) ?? []
    expect(hereOf(twins, liveFrom(card()))).toBeNull()
    expect(hereOf(accounts, null)).toBeNull()
  })

  test('Fable seen elsewhere: drawn with its age; gone once its window has reset or it is a week old; never a guess', () => {
    const seen = (pct: number, resetsAt: number | null, at: number) => texts(plans({ live: null, fable: { dobby: { pct, resetsAt, at } } }))[3]
    expect(seen(30, FRI + DAY, FRI - 20 * MIN)).toBe('dobby: 75% left · resets Thu 8 PM · Fable 30% used, seen 20 min ago')
    expect(seen(30, null, FRI - 3 * DAY)).toBe('dobby: 75% left · resets Thu 8 PM · Fable 30% used, seen 3 days ago')
    expect(seen(30, FRI - MIN, FRI - 20 * MIN)).toBe('dobby: 75% left · resets Thu 8 PM')
    expect(seen(30, null, FRI - 8 * DAY)).toBe('dobby: 75% left · resets Thu 8 PM')
    // a record of another shape, or a reading with no percent, is no reading
    expect(fableSeenFrom({ dobby: { pct: 'high', at: FRI }, goso: null, 'BAD KEY': { pct: 1, at: FRI } })).toEqual({})
  })

  test("an old reading carries its age; a day old, no figures; a week just reset says so until the next reading", () => {
    const stale = record({ dobby: { last_reading: { seven_day_pct: 25, seven_day_reset: sec('2026-12-11T01:00:00Z'), checked_at: '2026-12-04T19:40:00Z' } } })
    expect(texts(plans({ rec: stale }))[3]).toBe('dobby: 75% left · resets Thu 8 PM · read 2 h ago')
    const gone = record({ dobby: { last_reading: { seven_day_pct: 25, seven_day_reset: sec('2026-12-11T01:00:00Z'), checked_at: '2026-12-03T19:40:00Z' } } })
    expect(planLines(plans({ rec: gone }), FRI, NY)[3]).toEqual({ text: 'dobby: no reading in the last day', tone: 'dim' })
    const reset = record({ easonrob: { last_reading: { seven_day_pct: 95, seven_day_reset: sec('2026-12-04T21:30:00Z'), checked_at: '2026-12-04T21:25:00Z' } } })
    expect(texts(plans({ rec: reset }))[1]).toBe('easonrob: its week just reset · a new reading comes within 15 minutes')
  })

  test('an account that still has a 5-hour window shows it; one past its reset does not', () => {
    const five = (resetIso: string) =>
      texts(plans({ live: null, rec: record({ dobby: { last_reading: { five_hour_pct: 42.4, five_hour_reset: sec(resetIso), seven_day_pct: 25, seven_day_reset: sec('2026-12-11T01:00:00Z'), checked_at: '2026-12-04T21:39:48Z' } } }) }))[3]
    expect(five('2026-12-04T23:00:00Z')).toBe('dobby: 75% left · resets Thu 8 PM · 5-hour 42% used')
    expect(five('2026-12-04T21:00:00Z')).toBe('dobby: 75% left · resets Thu 8 PM')
  })

  test('times: today, tomorrow, else the weekday; minutes only when not on the hour; to the nearest minute', () => {
    expect(resetWords(Date.parse('2026-12-05T04:00:00Z'), FRI, NY)).toBe('today 11 PM')
    expect(resetWords(Date.parse('2026-12-05T15:00:00Z'), FRI, NY)).toBe('tomorrow 10 AM')
    expect(resetWords(Date.parse('2026-12-07T22:59:59.876Z'), FRI, NY)).toBe('Mon 6 PM')
    expect(resetWords(Date.parse('2026-12-11T01:30:00Z'), FRI, NY)).toBe('Thu 8:30 PM')
    // (review) a weekly reset a week on, on today's weekday: "next Fri", never a time that reads as today
    expect(resetWords(Date.parse('2026-12-11T21:00:00Z'), FRI, NY)).toBe('next Fri 4 PM')
    expect(resetWords(null, FRI, NY)).toBeNull()
    expect(agoWords(30_000)).toBe('1 min ago')
    expect(agoWords(47 * HOUR)).toBe('47 h ago')
    expect(agoWords(50 * HOUR)).toBe('2 days ago')
  })

  test("the alerter's record is checked: not an object is null; an entry with no reading or a bad name is left out; others go after the four", () => {
    expect(alerterAccounts(null)).toBeNull()
    expect(alerterAccounts([])).toBeNull()
    expect(alerterAccounts({})).toBeNull()
    const got = alerterAccounts({ zed: { last_reading: { seven_day_pct: 1, seven_day_reset: sec('2026-12-08T00:00:00Z') } }, dobby: { label: 'x' }, 'Bad Key': { last_reading: {} }, rob: { last_reading: { seven_day_pct: 'lots', checked_at: '2026-12-04T21:39:35Z' } } })
    expect(got?.map(a => a.key)).toEqual(['rob', 'zed'])
    expect(got?.[0]?.weekPct).toBeNull()
    // an account with no weekly figure draws no line; one never read says so
    expect(planLines({ accounts: got ?? [], here: null, live: null, fable: {} }, FRI, NY).map(l => l.text)).toEqual(['zed: no reading in the last day'])
    expect(planLines(null, FRI)).toEqual([])
  })

  test('the Fable record: written when this app’s reading changed or is half an hour old; never without an account or a Fable figure', () => {
    const live = liveFrom(card())
    const first = fableSeenWith({}, 'rob', live, FRI)
    expect(first).toEqual({ rob: { pct: 12, resetsAt: Date.parse('2026-12-07T23:00:00.000Z'), at: FRI } })
    expect(fableSeenWith(first ?? {}, 'rob', live, FRI + 10 * MIN)).toBeNull()
    expect(fableSeenWith(first ?? {}, 'rob', live, FRI + 31 * MIN)).toEqual({ rob: { pct: 12, resetsAt: Date.parse('2026-12-07T23:00:00.000Z'), at: FRI + 31 * MIN } })
    const moved = liveFrom(card({ windows: [{ label: 'Weekly · all models', percentUsed: 66, resetsAt: '2026-12-07T23:00:00Z' }, { label: 'Weekly · Fable', percentUsed: 14, resetsAt: '2026-12-07T23:00:00Z' }] }))
    expect(fableSeenWith({ ...first, dobby: { pct: 3, resetsAt: null, at: FRI - DAY } }, 'rob', moved, FRI + MIN)).toEqual({ rob: { pct: 14, resetsAt: Date.parse('2026-12-07T23:00:00Z'), at: FRI + MIN }, dobby: { pct: 3, resetsAt: null, at: FRI - DAY } })
    expect(fableSeenWith({}, null, live, FRI)).toBeNull()
    expect(fableSeenWith({}, 'rob', liveFrom(card({ windows: [{ label: 'Weekly · all models', percentUsed: 1, resetsAt: '2026-12-07T23:00:00Z' }] })), FRI)).toBeNull()
  })
})

// ---- the strip in the pane -------------------------------------------------------------------------------------------------

const HOME = '/home/someone'
const ALERTER = `${HOME}/.claude-usage-alerter/state.json`
const FABLE = `${HOME}/.claude/mm-hooks/state/plan-fable.json`
const s = (ms: number) => Math.round(ms / 1000)
const iso = (ms: number) => new Date(ms).toISOString()
/** The alerter's record around the test world's clock: rob@ resets in 3 days, dobby in 6. */
const nearNow = () => ({
  rob: { label: 'rob@', last_reading: { five_hour_pct: null, five_hour_reset: null, seven_day_pct: 63, seven_day_reset: s(NOW + 3 * DAY), checked_at: iso(NOW - 5 * MIN) } },
  dobby: { label: 'dobby', last_reading: { five_hour_pct: null, five_hour_reset: null, seven_day_pct: 25, seven_day_reset: s(NOW + 6 * DAY), checked_at: iso(NOW - 5 * MIN) } },
})
const nearCard = () => ({
  plan: { status: 'ok', plan: 'Ultra', windows: [{ label: 'Weekly · all models', percentUsed: 65, resetsAt: iso(NOW + 3 * DAY - 1000) }, { label: 'Weekly · Fable', percentUsed: 12, resetsAt: iso(NOW + 3 * DAY) }] },
  context: { session: 'self', status: 'unavailable' },
})
const file = (body: unknown) => ({ text: JSON.stringify(body), mtimeMs: NOW - MIN })
const ok = (body: unknown) => ({ status: 200, body })
const planOnly = () => ({ ok: true, member: 'founder@example.com', plan_only: true, members: 7, claude_credits: { lane: 'off', reason: 'plan_only' }, gpt: { lane: 'off', reason: 'plan_only' }, team: { claude_pool_usd: 800, claude_pool_used_usd: 45.1, gpt_plan_used_pct: 18 } })
const teammate = () => ({ ok: true, member: 'builder-a@example.com', plan_only: false, members: 7, claude_credits: null, gpt: null, team: null })
const PLAN_ONLY_LINE = 'Your account runs on its own plan: no GPT or API credits unless you ask.'

/** The top of the pane as drawn: each line of the `mm-usage` box, its text and how it is coloured. */
const top = async (ui: Drawing): Promise<Array<{ text: string; dimColor?: unknown; color?: unknown }>> => {
  const box = (await ui.findAll({ key: 'mm-usage' }))[0]
  if (!box) return []
  return box.children.map(c => {
    const t = c as { props?: Record<string, unknown>; children?: unknown[] }
    const props = t.props ?? {}
    return {
      text: (t.children ?? []).filter((x): x is string => typeof x === 'string').join(''),
      ...(props.dimColor !== undefined ? { dimColor: props.dimColor } : {}),
      ...(props.color !== undefined ? { color: props.color } : {}),
    }
  })
}
const usageCalls = (w: { calls: Array<{ tool: string }> }) => w.calls.filter(c => c.tool === 'get_usage').length

describe('0.7.110: the plans strip at the very top of the pane', () => {
  test("the owner's computer: one line per account above the plan-only band, this app's account live with its Fable, and its Fable kept on disk", LONG, async ($, on) => {
    const w = world(on, { feed: feed(), usage: nearCard, usagePortions: () => ok(planOnly()), files: { [ALERTER]: file(nearNow()) } })
    await tickOnce($, w)
    const ui = await pane($)
    const drawn = await top(ui)
    expect(drawn).toHaveLength(4)
    expect(drawn[0]?.text).toMatch(/^rob@ \(this app\): 35% left · resets \S+ \d{1,2}(:\d\d)? [AP]M · Fable 12% used$/)
    expect(drawn[1]?.text).toMatch(/^dobby: 75% left · resets \S+ \d{1,2}(:\d\d)? [AP]M$/)
    expect(drawn.slice(0, 2).every(l => l.dimColor === true)).toBe(true)
    expect(drawn[2]?.text).toBe(PLAN_ONLY_LINE)
    const all = await lines(ui)
    expect(all[0]).toBe(drawn[0]?.text)
    expect(all.indexOf('Needs you (3)')).toBeGreaterThan(3)
    await ui.unmount()
    // the Fable record: this app's account, as the card showed it
    const kept = w.written.filter(x => x.path === FABLE)
    expect(kept).toHaveLength(1)
    expect(JSON.parse(kept[0]?.text ?? '{}')).toEqual({ rob: { pct: 12, resetsAt: NOW + 3 * DAY, at: expect.any(Number) } })
    expect(usageCalls(w)).toBe(1)
    expect(onlyReads(w)).toBe(true)
    expect(sends(w)).toEqual([])
  })

  test('another account signed in here: its own line live, rob@ from the alerter with its Fable as last seen there', LONG, async ($, on) => {
    const dobbyCard = () => ({ plan: { status: 'ok', windows: [{ label: 'Weekly · all models', percentUsed: 30, resetsAt: iso(NOW + 6 * DAY) }, { label: 'Weekly · Fable', percentUsed: 0, resetsAt: iso(NOW + 6 * DAY) }] } })
    const seen = { rob: { pct: 44, resetsAt: NOW + 3 * DAY, at: NOW - 3 * HOUR } }
    const w = world(on, { feed: feed(), usage: dobbyCard, usagePortions: () => ok(planOnly()), files: { [ALERTER]: file(nearNow()), [FABLE]: file(seen) } })
    await tickOnce($, w)
    const ui = await pane($)
    const drawn = (await top(ui)).map(l => l.text)
    expect(drawn[0]).toMatch(/^rob@: 37% left · resets .+ · Fable 44% used, seen 3 h ago$/)
    expect(drawn[1]).toMatch(/^dobby \(this app\): 70% left · resets .+ · Fable 0% used$/)
    await ui.unmount()
    const kept = w.written.filter(x => x.path === FABLE)
    expect(JSON.parse(kept[0]?.text ?? '{}')).toEqual({ ...seen, dobby: { pct: 0, resetsAt: NOW + 6 * DAY, at: expect.any(Number) } })
  })

  test("a teammate's computer (OW says so): no strip, even with an alerter record there; the alerter's file not read, the card not asked", LONG, async ($, on) => {
    const w = world(on, { feed: feed(), usage: nearCard, usagePortions: () => ok(teammate()), files: { [ALERTER]: file(nearNow()) } })
    await tickOnce($, w)
    const ui = await pane($)
    expect((await top(ui)).map(l => l.text).filter(t => /left|used up/.test(t))).toEqual([])
    await ui.unmount()
    expect(w.reads).not.toContain(ALERTER)
    expect(usageCalls(w)).toBe(0)
    expect(w.written.filter(x => x.path === FABLE)).toEqual([])
  })

  test('no alerter record (every teammate): no strip, the card not asked, nothing written', LONG, async ($, on) => {
    const w = world(on, { feed: feed(), usage: nearCard, usagePortions: () => ok(planOnly()) })
    await tickOnce($, w)
    const ui = await pane($)
    expect((await top(ui)).map(l => l.text)).toEqual([PLAN_ONLY_LINE, 'Team: Claude credits $45.10 of $800.00 used this month · GPT plan 18% used this week'])
    await ui.unmount()
    expect(usageCalls(w)).toBe(0)
    expect(w.written.filter(x => x.path === FABLE)).toEqual([])
  })

  test('OW not answering: the strip is still drawn from the alerter; a card that fails leaves the lines without "(this app)" or Fable', LONG, async ($, on) => {
    const w = world(on, { feed: feed(), usage: () => ({ plan: { status: 'unavailable' } }), usagePortions: () => 'network', files: { [ALERTER]: file(nearNow()) } })
    await tickOnce($, w)
    const ui = await pane($)
    const drawn = (await top(ui)).map(l => l.text)
    expect(drawn).toHaveLength(2)
    expect(drawn[0]).toMatch(/^rob@: 37% left · resets [^·]+$/)
    expect(drawn[1]).toMatch(/^dobby: 75% left · resets [^·]+$/)
    await ui.unmount()
    expect(w.written.filter(x => x.path === FABLE)).toEqual([])
  })

  test('an alerter record that is not JSON: no strip, and the rest of the pane as it is', LONG, async ($, on) => {
    const w = world(on, { feed: feed(), usage: nearCard, usagePortions: () => ok(planOnly()), files: { [ALERTER]: { text: '{"rob": ', mtimeMs: NOW } } })
    await tickOnce($, w)
    const ui = await pane($)
    expect((await top(ui)).map(l => l.text)[0]).toBe(PLAN_ONLY_LINE)
    expect(await lines(ui)).toContain('Needs you (3)')
    await ui.unmount()
  })
})
