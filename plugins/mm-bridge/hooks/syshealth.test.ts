// 0.7.158: the pane's System health (Rob, 2026-12-22): OW's `GET /api/ext/system-health`, and what does not answer.
import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import type { Drawing } from './register-world.test-helper'
import { LONG, NOW, buttons, feed, onlyReads, pane, tickOnce, tree, world } from './register-world.test-helper'
import { VERSION } from './register'
import { healthFrom, healthHeading, healthLines, healthShown } from './syshealth'

const MIN = 60_000
const item = (label: string, state: string, detail = 'fine') => ({ key: label, label, state, detail })
const good = () => ({ status: 200, body: { ok: true, at: new Date(NOW).toISOString(), state: 'ok', problems: 0, items: [item('Supabase', 'ok', 'answers in 84 ms'), item('Server', 'ok', '44 GB memory free')] } })
const bad = () => ({ status: 200, body: { ok: true, items: [item('Supabase', 'ok', 'answers in 84 ms'), item('Server', 'warn', 'memory low, 7 GB free'), item('Automations', 'down', '3 of 98 need a look')] } })
const asks = (w: { fetched: string[] }) => w.fetched.filter(u => u.endsWith('/api/ext/system-health')).length
const TOGGLE = 'mm-health-toggle'

describe('the words', () => {
  test('closed: all good, how many need a look, or what does not answer', () => {
    expect(healthHeading(null)).toBe('System health')
    expect(healthHeading({ read: healthFrom(good().body)! })).toBe('System health · all good')
    expect(healthHeading({ read: healthFrom(bad().body)! })).toBe('System health · 2 need a look')
    expect(healthHeading({ read: healthFrom(good().body)!, fail: 'database' })).toBe('System health · Supabase is down')
  })
  test('open: the worst first; the last good read never stands in for a system that does not answer', () => {
    expect(healthLines({ read: healthFrom(bad().body)! }).map(l => [l.text, l.color])).toEqual([
      [' ✕ Automations: 3 of 98 need a look', 'error'], [' ▲ Server: memory low, 7 GB free', 'warning'], [' ● Supabase: answers in 84 ms', undefined],
    ])
    expect(healthLines({ read: healthFrom(good().body)!, fail: 'database' }).map(l => l.text)).toEqual([' Supabase is not answering. OW and everything that reads it are stopped until it does.'])
  })
  test('an answer that is not one is refused; a line that cannot be read is left out', () => {
    for (const v of [null, {}, { items: 'x' }, { items: [] }, { items: [{ label: 'A', state: 'fine', detail: 'x' }] }]) expect(healthFrom(v)).toBeNull()
    expect(healthFrom({ items: [item('A', 'ok'), { label: 'B' }] })?.map(i => i.label)).toEqual(['A'])
    expect(healthShown({ missingUntil: NOW + 1, read: [] }, NOW)).toEqual({ missing: true })
  })
})

describe('the pane', () => {
  const label = async (ui: Drawing) => (await buttons(ui)).find(b => b[0] === TOGGLE)?.[1]

  test('closed it says all good; pressed, it opens on a line each, read again at once', LONG, async ($, on) => {
    let answer: () => { status: number; body?: unknown } = good
    const w = world(on, { feed: feed(), health: () => answer() })
    await tickOnce($, w)
    const ui = await pane($)
    expect(await label(ui)).toBe('System health · all good  ▸')
    answer = bad
    const before = asks(w)
    await ui.press({ key: TOGGLE })
    expect(asks(w)).toBe(before + 1)
    expect(await label(ui)).toBe('System health · 2 need a look  ▾')
    expect((await tree(ui)).some(l => l.includes('Server: memory low, 7 GB free'))).toBe(true)
    expect(onlyReads(w)).toBe(true)
    await ui.unmount()
  })

  test('read every 5 minutes; every minute for half an hour after it is opened, then every 5 again', LONG, async ($, on) => {
    const w = world(on, { feed: feed(), health: good })
    await tickOnce($, w)
    const n = asks(w)
    expect(n).toBeGreaterThan(0)
    for (let i = 0; i < 4; i++) await w.clock.advance(MIN)
    expect(asks(w)).toBe(n)
    await w.clock.advance(MIN)
    expect(asks(w)).toBe(n + 1)
    const ui = await pane($)
    await ui.press({ key: TOGGLE })
    expect(asks(w)).toBe(n + 2)
    for (let i = 0; i < 3; i++) await w.clock.advance(MIN)
    expect(asks(w)).toBe(n + 5)
    // left open all day it costs what a closed one does
    for (let i = 0; i < 30; i++) await w.clock.advance(MIN)
    const later = asks(w)
    for (let i = 0; i < 10; i++) await w.clock.advance(MIN)
    expect(asks(w)).toBe(later + 2)
    await ui.unmount()
  })

  test('⛔ closed, a thread that does not do the syncing never asks: it draws what is stored; opened there, it asks', LONG, async ($, on) => {
    const w = world(on, { feed: feed(), health: good })
    await tickOnce($, w)
    // from here on another thread does the syncing
    w.stored['mm.lease'] = { owner: 'another-session', until: NOW + 24 * 60 * MIN, version: VERSION }
    await w.clock.advance(MIN)
    const n = asks(w)
    for (let i = 0; i < 12; i++) await w.clock.advance(MIN)
    expect(asks(w)).toBe(n)
    const ui = await pane($)
    expect(await label(ui)).toBe('System health · all good  ▸')
    // that thread read a newer one: drawn here within two minutes, without asking
    w.stored['mm.health'] = { asked: NOW + 13 * MIN, got: NOW + 13 * MIN, read: healthFrom(bad().body)! }
    await w.clock.advance(MIN)
    await w.clock.advance(MIN)
    expect(await label(ui)).toBe('System health · 2 need a look  ▸')
    expect(asks(w)).toBe(n)
    await ui.press({ key: TOGGLE })
    expect(asks(w)).toBe(n + 1)
    await ui.unmount()
  })

  test('Supabase down is said at once; OW out of reach only after two misses; asked every minute until it is back', LONG, async ($, on) => {
    let answer: { status: number; body?: unknown } | 'network' = { status: 503, body: { code: 'database_down' } }
    const w = world(on, { feed: feed(), health: () => answer })
    await tickOnce($, w)
    const kept = () => w.stored['mm.health'] as { fail?: string; misses?: number }
    expect(kept().fail).toBe('database')
    answer = good()
    await w.clock.advance(MIN)
    expect([kept().fail, kept().misses]).toEqual([undefined, undefined])
    answer = 'network'
    for (let i = 0; i < 5; i++) await w.clock.advance(MIN)
    expect([kept().fail, kept().misses]).toEqual([undefined, 1])
    await w.clock.advance(MIN)
    expect(kept().fail).toBe('unreachable')
    answer = { status: 500 }
    await w.clock.advance(MIN)
    expect(kept().fail).toBe('ow')
  })

  test('an OW without the route is not asked again for 6 hours', LONG, async ($, on) => {
    const w = world(on, { feed: feed() })
    await tickOnce($, w)
    const n = asks(w)
    for (let i = 0; i < 12; i++) await w.clock.advance(MIN)
    expect(asks(w)).toBe(n)
  })
})
