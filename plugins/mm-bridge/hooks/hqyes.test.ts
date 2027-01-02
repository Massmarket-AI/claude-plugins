// The bridge against a pretend desktop app and a pretend OW (register-world.test-helper.ts): a "Yes, do it" on the HQ dashboard
// opens one pinned thread here, or its Start card, and never both (0.7.170).
//
// Rob, 2026-12-25: "When I hit "Yes, do it" on the dashboard, it should pin a thread here for the person that clicked "Yes, do it"
// in their app to pick up the work on the suggestions page."

import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import { HQ_YES_AGAIN_MS, YES_PIN_STEP, yesCount, yesDone, yesItem, yesPrompt } from './hqyes'
import { CARD_SELF_STEP } from './threads'
import { LONG, NOW, ago, feed, proposals, starts, tickOnce, world } from './register-world.test-helper'

const ID = '11111111-1111-4111-8111-111111111111'
const TWO = '22222222-2222-4222-8222-222222222222'
const claimNo = (n: number) => `cccccccc-cccc-4ccc-8ccc-${String(n).padStart(12, '0')}`
const promptOf = (id: string) => `Rob pressed "Yes, do it" on the Massmarket HQ dashboard. This thread does that one item: Fix the form\n\nLoad the agent-orchestration skill first.\n\n[mm-hq ${id}]`
type Opts = NonNullable<Parameters<typeof world>[1]>
type Said = { status: number; body?: unknown } | 'network'

/** OW's side, by its own rules: a claim holds for ten minutes, and what is settled is never handed out again. */
const ow = (ids: string[], clock: () => number, over: (body: Record<string, unknown>) => Said | undefined = () => undefined) => {
  const rows = ids.map(id => ({ id, claim: '', at: 0, thread: '', card: false, open: true }))
  let n = 0
  const waiting = () => rows.filter(r => r.open && !r.thread && !r.card)
  const hqYes = (body: Record<string, unknown>): Said => {
    const said = over(body)
    if (said) return said
    if (body.action === 'claim') {
      const r = waiting().find(x => !(body.skip as string[]).includes(x.id) && (!x.claim || clock() - x.at > 600_000))
      if (!r) return { status: 200, body: { ok: true, item: null } }
      Object.assign(r, { claim: claimNo(++n), at: clock() })
      return { status: 200, body: { ok: true, item: { id: r.id, claim: r.claim, title: 'HQ: Fix the form', tldr: 'Fix it.', prompt: promptOf(r.id) } } }
    }
    const r = rows.find(x => x.id === body.id && x.claim === body.claim)
    if (!r) return { status: 409, body: { error: 'over' } }
    if (body.action === 'release') r.claim = ''
    if (body.action === 'opened') r.thread = String(body.session_id)
    if (body.action === 'card') r.card = true
    return { status: 200, body: { ok: true } }
  }
  return { rows, hqYes, pulse: () => ({ status: 200, body: { ok: true, key: 'aaaaaaaaaaaaaaa1', ...(waiting().length ? { hq_yes: waiting().length } : {}) } }) }
}
const yesWorld = (on: Parameters<typeof world>[0], ids: string[], more: Opts = {}, over?: (body: Record<string, unknown>) => Said | undefined) => {
  let now = () => NOW
  const server = ow(ids, () => now(), over)
  const w = world(on, {
    tools: 'start', startMissing: true, feed: feed({ drafts: [], mail: [], tickets: {}, threads: [] }),
    draftsPulse: server.pulse, hqYes: server.hqYes, ...more, store: { 'mm.folder': { dir: '/work' }, ...(more.store ?? {}) },
  })
  now = () => w.clock.now()
  return { w, server }
}
type W = ReturnType<typeof yesWorld>['w']
const minutes = async (w: W, n: number) => {
  for (let i = 0; i < n; i++) await w.clock.advance(60_000)
}
const pins = (w: W) => w.calls.filter(c => c.tool === 'set_pinned' && String(c.args.session_id).startsWith('local_started')).map(c => [c.args.session_id, c.args.pinned])
const said = (w: W, action: string) => w.yesPosts.filter(b => b.action === action)
const done = (w: W) => yesDone(w.stored['mm.hqYes'])

describe('0.7.170: a yes on the HQ dashboard opens its thread here', () => {
  test('one thread within a minute, pinned, and OW is told; it never opens again', LONG, async ($, on) => {
    const { w, server } = yesWorld(on, [ID])
    await tickOnce($, w)
    await minutes(w, 1)
    expect(starts(w).length).toBe(1)
    expect(starts(w)[0]?.args).toMatchObject({ initiation: 'user_asked', title: 'HQ: Fix the form', prompt: yesPrompt({ id: ID, claim: '', title: '', tldr: '', prompt: promptOf(ID) }), context: 'fresh', use_worktree: false, wake_when_done: false, cwd: '/work' })
    expect(pins(w)).toEqual([['local_started_1', true]])
    expect(server.rows[0]?.thread).toBe('local_started_1')
    expect(done(w)[ID]).toMatchObject({ sid: 'local_started_1', told: true })
    await minutes(w, 15)
    expect(starts(w).length).toBe(1)
    expect(proposals(w)).toEqual([])
  })

  test('nothing waiting: OW hears nothing beyond the pulse', LONG, async ($, on) => {
    const { w } = yesWorld(on, [])
    await tickOnce($, w)
    await minutes(w, 5)
    expect(w.yesPosts).toEqual([])
  })

  test('two yeses: a thread each', LONG, async ($, on) => {
    const { w, server } = yesWorld(on, [ID, TWO])
    await tickOnce($, w)
    await minutes(w, 2)
    expect(starts(w).length).toBe(2)
    expect(server.rows.map(r => r.thread)).toEqual(['local_started_1', 'local_started_2'])
  })

  test('another of their computers holds the claim: nothing opens here', LONG, async ($, on) => {
    const { w, server } = yesWorld(on, [ID])
    Object.assign(server.rows[0] as object, { claim: claimNo(99), at: NOW })
    await tickOnce($, w)
    await minutes(w, 3)
    expect(said(w, 'claim').length).toBeGreaterThan(0)
    // it opened there
    ;(server.rows[0] as { thread: string }).thread = 'local_other'
    await minutes(w, 15)
    expect([starts(w), proposals(w)]).toEqual([[], []])
  })

  test('⛔ they are at another of their computers: this one does not even claim it', LONG, async ($, on) => {
    const dev = (machine_id: string, current: boolean) => ({ name: 'Builder A', machine_id, label: machine_id, role: null, platform: 'darwin', state: 'in_use', current, reported_at: ago(0.1), last_active_at: ago(0.1), bridge_version: '0.7.170', items: [] })
    const { w } = yesWorld(on, [ID], { machineId: 'aaaaaaaaaaa1', pinsRead: () => ({ status: 200, body: { ok: true, reports: [], devices: [dev('aaaaaaaaaaa1', false), dev('aaaaaaaaaaa2', true)] } }) })
    await tickOnce($, w)
    await minutes(w, 5)
    expect([w.yesPosts, starts(w), proposals(w)]).toEqual([[], [], []])
  })

  test('undone between the pulse and the claim: nothing opens', LONG, async ($, on) => {
    const { w } = yesWorld(on, [ID], {}, body => (body.action === 'claim' ? { status: 200, body: { ok: true, item: null } } : undefined))
    await tickOnce($, w)
    await minutes(w, 3)
    expect([starts(w), proposals(w), done(w)]).toEqual([[], [], {}])
  })

  test('OW does not hear that it opened: told again until it does, and no second thread', LONG, async ($, on) => {
    let deaf = true
    const { w, server } = yesWorld(on, [ID], {}, body => (deaf && body.action === 'opened' ? 'network' : undefined))
    await tickOnce($, w)
    await minutes(w, 14)
    expect(server.rows[0]?.thread).toBe('')
    deaf = false
    await minutes(w, 2)
    expect(server.rows[0]?.thread).toBe('local_started_1')
    expect(starts(w).length).toBe(1)
  })
})

describe('0.7.170: after a restart', () => {
  const before = { 'mm.hqYes': { [ID]: { at: NOW - 900_000, claim: claimNo(50) } } }

  test('the thread had opened: it is found by its mark, pinned and told, not opened again', LONG, async ($, on) => {
    const { w, server } = yesWorld(on, [ID], { store: before, transcripts: [{ sessionId: 'local_started_before', text: promptOf(ID) }] })
    await tickOnce($, w)
    await minutes(w, 2)
    expect(starts(w)).toEqual([])
    expect(pins(w)).toEqual([['local_started_before', true]])
    expect(server.rows[0]?.thread).toBe('local_started_before')
  })

  test('it had not: it opens now', LONG, async ($, on) => {
    const { w, server } = yesWorld(on, [ID], { store: before })
    await tickOnce($, w)
    await minutes(w, 2)
    expect(starts(w).length).toBe(1)
    expect(server.rows[0]?.thread).toBe('local_started_1')
  })

  test('the app cannot say: neither a thread nor a card', LONG, async ($, on) => {
    const { w } = yesWorld(on, [ID], { store: before, searchFails: 'internal error' })
    await tickOnce($, w)
    await minutes(w, 3)
    expect([starts(w), proposals(w)]).toEqual([[], []])
  })
})

describe('0.7.170: when no thread can open, its Start card', () => {
  test('the app refuses the start: one card, settled as a card, and no thread later', LONG, async ($, on) => {
    const { w, server } = yesWorld(on, [ID], { startFails: 'Too many sessions.' })
    await tickOnce($, w)
    await minutes(w, 15)
    expect(starts(w).length).toBe(1)
    expect(proposals(w).length).toBe(1)
    expect(proposals(w)[0]?.args).toMatchObject({ title: 'HQ: Fix the form', prompt: starts(w)[0]?.args.prompt })
    expect(server.rows[0]).toMatchObject({ thread: '', card: true })
  })

  test('autostart is off here: the card, with no start tried', LONG, async ($, on) => {
    const { w, server } = yesWorld(on, [ID], { startMissing: false })
    await tickOnce($, w)
    await minutes(w, 3)
    expect([starts(w).length, proposals(w).length, server.rows[0]?.card]).toEqual([0, 1, true])
  })

  test('the card is refused too: the claim is given back, and tried again in an hour', LONG, async ($, on) => {
    const { w, server } = yesWorld(on, [ID], { startFails: 'No.', cardRefuses: () => 'No.' })
    await tickOnce($, w)
    await minutes(w, 20)
    expect([starts(w).length, proposals(w).length, said(w, 'release').length]).toEqual([1, 1, 1])
    expect(server.rows[0]).toMatchObject({ claim: '', card: false })
    await minutes(w, HQ_YES_AGAIN_MS / 60_000)
    expect(starts(w).length).toBe(2)
  })

  test('⛔ the app is slow to answer: no card meanwhile, and its thread is taken when it comes', LONG, async ($, on) => {
    const { w, server } = yesWorld(on, [ID], { startTakesMs: 90_000 })
    await tickOnce($, w)
    await minutes(w, 1)
    expect([starts(w).length, proposals(w).length, server.rows[0]?.thread]).toEqual([1, 0, ''])
    await minutes(w, 14)
    expect([starts(w).length, proposals(w).length, server.rows[0]?.thread]).toEqual([1, 0, 'local_started_1'])
    expect(pins(w)).toEqual([['local_started_1', true]])
  })
})

describe('0.7.170: what is read from OW', () => {
  test('the count, the item and the prompt', () => {
    expect([yesCount({ hq_yes: 2 }), yesCount({ hq_yes: '2' }), yesCount({}), yesCount(null), yesCount({ hq_yes: -1 })]).toEqual([2, 0, 0, 0, 0])
    const good = { id: ID, claim: claimNo(1), title: 'HQ: x', tldr: '', prompt: promptOf(ID) }
    expect(yesItem(good)).toEqual(good)
    // without its mark it could not be found again after a restart
    expect(yesItem({ ...good, prompt: 'Do it.' })).toBe(null)
    expect(yesItem({ ...good, id: 'x' })).toBe(null)
    const p = yesPrompt(good).split('\n\n')
    expect(p[0]).toBe(promptOf(ID).split('\n\n')[0])
    expect(p.slice(1, 3)).toEqual([CARD_SELF_STEP, YES_PIN_STEP])
    expect(p.at(-1)).toBe(`[mm-hq ${ID}]`)
  })
})
