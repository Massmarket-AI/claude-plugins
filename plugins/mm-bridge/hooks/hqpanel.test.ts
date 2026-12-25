// 0.7.169: the HQ dashboard in the pane (Rob, 2026-12-24), from OW's `GET /api/ext/hq`. Every client and number is made up.
import { describe, expect, test } from 'claude-code/testing'
import type { Drawing } from './register-world.test-helper'
import { LONG, NOW, buttons, feed, onlyReads, pane, tickOnce, tree, world } from './register-world.test-helper'
import { VERSION } from './register'
import { hqAge, hqFrom, hqLine, hqShown } from './hqpanel'

const MIN = 60_000
const HOME = 'https://onboarding-wizard.massmarket.ai/hq'
const answer = (money = '$1,200 in November') => ({
  status: 200,
  body: {
    url: HOME,
    readAt: new Date(NOW - 20 * MIN).toISOString(),
    parts: [
      { key: 'money', title: money, url: `${HOME}/revenue`, rows: [{ label: 'Repeat clients', value: '$900', level: 75 }, { label: 'Invoices past due', value: '$300', tone: 'warn' }] },
      { key: 'seats', title: 'LinkedIn seats, today: 5 of 20 sent', tone: 'down', url: `${HOME}/outreach#seats`, rows: [{ label: 'Kim', value: '5 of 20', tone: 'down', level: 25, note: 'Stopped, 40 people left' }] },
    ],
  },
})
const asks = (w: { fetched: string[] }) => w.fetched.filter(u => u.endsWith('/api/ext/hq')).length
const labels = async (ui: Drawing) => (await buttons(ui)).filter(b => String(b[0]).startsWith('mm-hq-toggle')).map(b => b[1])

describe('the answer', () => {
  test('one that is not one is refused; a part or a row that cannot be read is left out', () => {
    for (const v of [null, {}, { url: HOME }, { url: 'https://elsewhere.example/hq', parts: [] }, { url: `${HOME}evil`, parts: [] }]) expect(hqFrom(v)).toBeNull()
    const read = hqFrom({ url: HOME, parts: [{ key: 'a', title: 'A', rows: [{ label: 'x', tone: 'loud', level: 400 }, { value: 'no label' }] }, { key: 'a', title: 'twice', rows: [] }, { title: 'no key' }] })
    expect(read).toEqual({ url: HOME, parts: [{ key: 'a', title: 'A', rows: [{ label: 'x', level: 100 }] }] })
  })
  test('⛔ a link that is not the dashboard is never drawn', () => {
    expect(hqFrom({ url: HOME, parts: [{ key: 'a', title: 'A', url: 'https://elsewhere.example/hq/me', rows: [] }] })?.parts[0]).toEqual({ key: 'a', title: 'A', rows: [] })
  })
  test('a line says when it needs a look; old numbers say how old they are', () => {
    const read = hqFrom(answer().body)!
    expect(read.parts.map(p => hqLine(p, false))).toEqual(['$1,200 in November  ▸', '✕ LinkedIn seats, today: 5 of 20 sent  ▸'])
    expect(hqAge({ read }, NOW)).toBeNull()
    expect(hqAge({ read }, NOW + 4 * 60 * MIN)).toContain('Newer ones have not come in.')
    expect(hqShown({ read, missingUntil: NOW + 1 }, NOW)).toEqual({})
  })
})

describe('the pane', () => {
  test('it is there without a press, each part closed on its number; pressed, it opens on its rows', LONG, async ($, on) => {
    const w = world(on, { feed: feed(), hq: () => answer() })
    await tickOnce($, w)
    const ui = await pane($)
    expect(await labels(ui)).toEqual(['$1,200 in November  ▸', '✕ LinkedIn seats, today: 5 of 20 sent  ▸'])
    expect((await tree(ui)).some(l => l.includes('Repeat clients'))).toBe(false)
    const before = asks(w)
    await ui.press({ key: 'mm-hq-toggle:seats' })
    expect(await labels(ui)).toEqual(['$1,200 in November  ▸', '✕ LinkedIn seats, today: 5 of 20 sent  ▾'])
    const lines = await tree(ui)
    expect(lines.some(l => l.includes('✕ Kim: 5 of 20'))).toBe(true)
    expect(lines.some(l => l.includes('Stopped, 40 people left'))).toBe(true)
    // a press fetches nothing, and is kept for this computer's next thread
    expect(asks(w)).toBe(before)
    expect((w.stored['mm.panel'] as { hq?: string[] }).hq).toEqual(['seats'])
    await ui.press({ key: 'mm-hq-toggle:seats' })
    expect((w.stored['mm.panel'] as { hq?: string[] }).hq).toEqual([])
    expect(onlyReads(w)).toBe(true)
    await ui.unmount()
  })

  test('asked for every 15 minutes; an answer that fails keeps the last one', LONG, async ($, on) => {
    let say: () => { status: number; body?: unknown } | 'network' = () => answer()
    const w = world(on, { feed: feed(), hq: () => say() })
    await tickOnce($, w)
    const n = asks(w)
    expect(n).toBeGreaterThan(0)
    for (let i = 0; i < 14; i++) await w.clock.advance(MIN)
    expect(asks(w)).toBe(n)
    say = () => 'network'
    await w.clock.advance(MIN)
    expect(asks(w)).toBe(n + 1)
    const ui = await pane($)
    expect((await labels(ui))[0]).toBe('$1,200 in November  ▸')
    say = () => answer('$1,500 in November')
    for (let i = 0; i < 16; i++) await w.clock.advance(MIN)
    expect((await labels(ui))[0]).toBe('$1,500 in November  ▸')
    await ui.unmount()
  })

  test('⛔ a thread that does not do the syncing never asks: it draws what is stored', LONG, async ($, on) => {
    const w = world(on, { feed: feed(), hq: () => answer() })
    await tickOnce($, w)
    w.stored['mm.lease'] = { owner: 'another-session', until: NOW + 24 * 60 * MIN, version: VERSION }
    await w.clock.advance(MIN)
    const n = asks(w)
    w.stored['mm.hq'] = { asked: NOW + 15 * MIN, read: hqFrom(answer('$1,500 in November').body)! }
    for (let i = 0; i < 32; i++) await w.clock.advance(MIN)
    expect(asks(w)).toBe(n)
    const ui = await pane($)
    expect((await labels(ui))[0]).toBe('$1,500 in November  ▸')
    await ui.unmount()
  })

  test('an OW without the route: nothing is drawn for it, and it is not asked again for 6 hours', LONG, async ($, on) => {
    const w = world(on, { feed: feed() })
    await tickOnce($, w)
    const n = asks(w)
    for (let i = 0; i < 40; i++) await w.clock.advance(MIN)
    expect(asks(w)).toBe(n)
    const ui = await pane($)
    expect(await labels(ui)).toEqual([])
    expect((await tree(ui)).some(l => l.includes('Dashboard'))).toBe(false)
    await ui.unmount()
  })
})
