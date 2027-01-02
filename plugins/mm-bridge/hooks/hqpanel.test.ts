// 0.7.169: the HQ dashboard in the pane (Rob, 2026-12-24), from OW's `GET /api/ext/hq`. Every client and number is made up.
import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import type { Drawing } from './register-world.test-helper'
import { LONG, NOW, PANE, buttons, feed, onlyReads, pane, tickOnce, tree, world } from './register-world.test-helper'
import { VERSION } from './register'
import { moneyCard } from './hqdraw'
import { HQ_OPEN_FIRST, hqAge, hqClock, hqFrom, hqOrdered, hqShown } from './hqpanel'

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
/** Each section's fold as drawn: `seats Show`. */
const folds = async (ui: Drawing) => (await buttons(ui)).filter(b => String(b[0]).startsWith('mm-hq-toggle:')).map(b => `${String(b[0]).slice('mm-hq-toggle:'.length)} ${b[1]}`)
const says = async (ui: Drawing, text: string) => (await tree(ui)).some(l => l.includes(text))
/** The pictures drawn: the money card, on a surface that can draw one. */
const cards = async (ui: Drawing) => (await ui.findAll({})).filter(e => String(e.type) === 'Svg').map(e => String(e.props.alt))
const drawnOn = ($: Parameters<typeof pane>[0], surface: 'terminal' | 'desktop' | 'mobile' | 'vscode') =>
  $.ui.mount({ plugin: 'mm-bridge', surface, component: 'Pane', requestId: 'mm-queue', props: PANE } as never) as unknown as Promise<Drawing>

describe('the answer', () => {
  test('one that is not one is refused; a part or a row that cannot be read is left out', () => {
    for (const v of [null, {}, { url: HOME }, { url: 'https://elsewhere.example/hq', parts: [] }, { url: `${HOME}evil`, parts: [] }]) expect(hqFrom(v)).toBeNull()
    const read = hqFrom({ url: HOME, parts: [{ key: 'a', title: 'A', rows: [{ label: 'x', tone: 'loud', level: 400 }, { value: 'no label' }] }, { key: 'a', title: 'twice', rows: [] }, { title: 'no key' }] })
    expect(read).toEqual({ url: HOME, parts: [{ key: 'a', title: 'A', rows: [{ label: 'x', level: 100 }] }] })
  })
  test('⛔ a link that is not the dashboard is never drawn', () => {
    expect(hqFrom({ url: HOME, parts: [{ key: 'a', title: 'A', url: 'https://elsewhere.example/hq/me', rows: [] }] })?.parts[0]).toEqual({ key: 'a', title: 'A', rows: [] })
  })
  test('what needs the person comes first, a part it does not know last; old numbers say how old they are', () => {
    const read = hqFrom(answer().body)!
    const part = (key: string) => ({ key, title: key, rows: [] })
    expect(hqOrdered(['money', 'mine', 'intake', 'seats', 'needs'].map(part)).map(p => p.key)).toEqual(['needs', 'seats', 'intake', 'mine', 'money'])
    expect([...HQ_OPEN_FIRST]).toEqual(['needs'])
    expect(hqClock({ read })).toMatch(/^\d{1,2}:\d\d [AP]M$/)
    expect(hqAge({ read }, NOW)).toBeNull()
    expect(hqAge({ read }, NOW + 4 * 60 * MIN)).toContain('Newer ones have not come in.')
    expect(hqShown({ read, missingUntil: NOW + 1 }, NOW)).toEqual({})
  })
})

describe('the money card', () => {
  const read = hqFrom(answer().body)!
  const money = read.parts[0]!
  test('it says the part in words for anyone who cannot see it, and draws only what the part holds', () => {
    const { svg, alt } = moneyCard(money, '9:40 AM')
    expect(alt).toBe('$1,200 in November. Repeat clients: $900. Invoices past due: $300.')
    for (const shown of ['in November', '$900', '$300', '9:40 AM', 'prefers-reduced-motion']) expect(svg).toContain(shown)
    // ⛔ the owner's own numbers are never in this answer, so never on the card
    expect(`${svg} ${alt}`).not.toMatch(/runway|savings|cash/i)
  })
  test('a name with a mark in it cannot break out of the picture; a title without an amount still draws', () => {
    const odd = moneyCard({ key: 'money', title: 'No payments yet', rows: [{ label: '<script>"&', value: '<b>', level: 10 }] }, '')
    expect(odd.svg).not.toContain('<script>')
    expect(odd.svg).not.toContain('<b>')
    expect(odd.alt).toContain('No payments yet')
    expect(odd.svg).not.toContain('NaN')
  })
})

describe('the pane', () => {
  test('the money card and the way to the dashboard are on top; a part opens on its rows with a press', LONG, async ($, on) => {
    const w = world(on, { feed: feed(), hq: () => answer() })
    await tickOnce($, w)
    const ui = await pane($)
    expect(await cards(ui)).toEqual(['$1,200 in November. Repeat clients: $900. Invoices past due: $300.'])
    expect((await ui.findAll({ type: 'Link' })).some(l => l.props.href === HOME && l.props.label === 'Open the dashboard')).toBe(true)
    // the card stands for its part: it is not drawn a second time
    expect(await folds(ui)).toEqual(['seats Show'])
    expect(await says(ui, 'LinkedIn seats, today: 5 of 20 sent')).toBe(true)
    expect(await says(ui, '$1,200 in November')).toBe(false)
    expect(await says(ui, 'Kim')).toBe(false)
    const before = asks(w)
    await ui.press({ key: 'mm-hq-toggle:seats' })
    expect(await folds(ui)).toEqual(['seats Hide'])
    for (const shown of ['Kim', '5 of 20', 'Stopped, 40 people left']) expect(await says(ui, shown)).toBe(true)
    // a press fetches nothing, and is kept for this computer's next thread; what needs the person stays open for when it comes
    expect(asks(w)).toBe(before)
    expect((w.stored['mm.panel'] as { hq?: string[] }).hq).toEqual(['needs', 'seats'])
    await ui.press({ key: 'mm-hq-toggle:seats' })
    expect((w.stored['mm.panel'] as { hq?: string[] }).hq).toEqual(['needs'])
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
    expect((await cards(ui))[0]).toContain('$1,200 in November')
    say = () => answer('$1,500 in November')
    for (let i = 0; i < 16; i++) await w.clock.advance(MIN)
    expect((await cards(ui))[0]).toContain('$1,500 in November')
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
    expect((await cards(ui))[0]).toContain('$1,500 in November')
    await ui.unmount()
  })

  test('what the dashboard says needs the person is open until they fold it, and stays folded', LONG, async ($, on) => {
    const needs = { key: 'needs', title: '2 things need you', tone: 'warn', url: HOME, rows: [{ label: 'Answer Kim', note: 'Waiting since Monday' }] }
    const w = world(on, { feed: feed(), hq: () => ({ status: 200, body: { ...answer().body, parts: [...answer().body.parts, needs] } }) })
    await tickOnce($, w)
    const ui = await pane($)
    expect(await folds(ui)).toEqual(['needs Hide', 'seats Show'])
    expect(await says(ui, 'Waiting since Monday')).toBe(true)
    await ui.press({ key: 'mm-hq-toggle:needs' })
    expect(await folds(ui)).toEqual(['needs Show', 'seats Show'])
    expect((w.stored['mm.panel'] as { hq?: string[] }).hq).toEqual([])
    await ui.unmount()
    const again = await pane($)
    expect(await folds(again)).toEqual(['needs Show', 'seats Show'])
    await again.unmount()
  })

  test('a terminal cannot draw the card: the money is a section there, with nothing lost', LONG, async ($, on) => {
    const w = world(on, { feed: feed(), hq: () => answer() })
    await tickOnce($, w)
    const ui = await drawnOn($, 'terminal')
    expect(await cards(ui)).toEqual([])
    expect(await folds(ui)).toEqual(['seats Show', 'money Show'])
    await ui.press({ key: 'mm-hq-toggle:money' })
    for (const shown of ['$1,200 in November', 'Repeat clients', '$900', 'Invoices past due']) expect(await says(ui, shown)).toBe(true)
    await ui.unmount()
  })

  test('an OW without the route: nothing is drawn for it, and it is not asked again for 6 hours', LONG, async ($, on) => {
    const w = world(on, { feed: feed() })
    await tickOnce($, w)
    const n = asks(w)
    for (let i = 0; i < 40; i++) await w.clock.advance(MIN)
    expect(asks(w)).toBe(n)
    const ui = await pane($)
    expect(await folds(ui)).toEqual([])
    expect(await cards(ui)).toEqual([])
    expect((await ui.findAll({ type: 'Link' })).some(l => String(l.props.label).includes('dashboard'))).toBe(false)
    await ui.unmount()
  })
})
