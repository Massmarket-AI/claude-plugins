// (0.7.133) The dry demo for plan prep: the bridge against a pretend desktop app, feed and store, with a simulated plan run on
// Acme. The run is on mm-hel1 and reaches the bridge only through OW's feed (`tickets.build_runs`, `run_kind: 'plan'`), so it is
// simulated as the rows it would make OW send: planning (📐, not pinned), the scope ready (📐 pinned at once, with its clock and
// its due time), the reviewer's Proceed (unpinned, and the thread is told), then a stop (🚧 "plan stopped").
// Design: control tower handoffs/payment-starts-plan-prep-2026-12-15.md §5, §6, §8 (Rob 2026-12-15: "Approve all ten"). Every
// client and run below is made up.

import type { On } from 'claude-code'
import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import type { Engine } from 'claude-code/testing'
import type { Feed } from './queue'
import type { WorldOptions } from './register-world.test-helper'
import { ACME, LONG, ME, NOW, SELF, bandLines, feed, minutesOn, tickOnce, world } from './register-world.test-helper'

const MIN = 60_000
const iso = (t: number) => new Date(t).toISOString()
const TICKET = '7b000000-0000-4000-8000-000000000001'

/** OW's feed with nothing for Acme but the plan run's row. */
const runFeed = (runs: unknown[]): Feed => feed({ drafts: [], mail: [], tickets: { build_runs: runs }, projects: [{ project_id: ACME, name: 'Acme Roofing — Pat' }] } as Partial<Feed>)
/** The plan run's row, as OW sends it to the scope's reviewer: the client's owner on record (this member). */
const planRow = (p: Record<string, unknown>) => ({
  ticket_id: TICKET, project_id: ACME, project_name: 'Acme Roofing — Pat', title: 'Make the plan: Acme Roofing Phase 2', assignee_email: ME, project_owner_email: ME,
  run_kind: 'plan', plan_run: { v: 1, run_id: 'plan-demo', run_kind: 'plan', asks: [], ...p },
})
type W = ReturnType<typeof world>
const acmeWorld = (on: On, f: Feed, over: WorldOptions = {}) => world(on, { feed: f, bridgePins: () => ({ status: 200, body: { ok: true } }), ...over, store: { 'mm.links': { [ACME]: SELF }, ...(over.store ?? {}) } })
const pinnedHere = (w: W) => w.threads.get(SELF)?.pinned === true
const titleHere = (w: W) => w.threads.get(SELF)?.title
const noticesHere = (w: W) => w.notices.map(n => String((JSON.parse(n) as { content: Array<{ text: string }> }).content[0]?.text ?? ''))
const whyLine = async ($: Engine) => (await bandLines($)).lines.find(l => /^(?:Pinned|No pin needed|Not pinned)/.test(l))
const nextSync = async (w: W) => minutesOn(w, 6)

describe('0.7.133 dry demo: a plan run from planning to the scope review to Proceed', () => {
  test('planning names the thread 📐 unpinned; the scope ready pins it at once with its clock and due time; Proceed unpins it and says so', LONG, async ($, on) => {
    // 1. the run is preparing the scope: named, never pinned
    const w = acmeWorld(on, runFeed([planRow({ state: 'planning', updated_at: iso(NOW - 20 * MIN) })]))
    await tickOnce($, w)
    expect(pinnedHere(w)).toBe(false)
    expect(titleHere(w)).toBe('📐 Acme Roofing · planning')
    expect(await whyLine($)).toBe('Not pinned: the plan run for Acme Roofing is preparing the scope. It pins this thread when the scope is ready to review, or if it needs you.')

    // 2. the scope became ready 2 hours ago: pinned at once, 📐 with its wait clock, due 4 business hours after it was ready
    const ready = NOW - 2 * 60 * MIN
    w.setFeed(runFeed([planRow({ state: 'scope_ready', scope_ready_at: iso(ready), updated_at: iso(ready) })]))
    await nextSync(w)
    expect(pinnedHere(w)).toBe(true)
    expect(titleHere(w)).toBe('📐 2h waiting · Acme Roofing · scope ready to review')
    const why = await whyLine($)
    expect(why).toContain('Pinned for you: the scope for Acme Roofing is ready to review and has waited 2 hours.')
    expect(why).toContain('press Proceed to write the plan')
    expect(why).toContain('4 business hours after it was ready')
    // the pin report tells OW the thread waits on the person, on our own clock (never red)
    const item = (w.pinPosts.at(-1)?.body as { items: Array<Record<string, unknown>> }).items.find(i => i.project_id === ACME)
    expect(item).toMatchObject({ kind: 'waiting', tone: 'yellow', pinned: true, clock: 'internal' })

    // 3. the reviewer's Proceed is in: the run writes the plan. The pin comes off and the thread is told once
    w.setFeed(runFeed([planRow({ state: 'proceed', updated_at: iso(NOW + 7 * MIN) })]))
    await nextSync(w)
    expect(pinnedHere(w)).toBe(false)
    await minutesOn(w, 1)
    expect(titleHere(w)).toBe('📐 Acme Roofing · planning · writing the plan')
    const told = noticesHere(w).filter(t => t.startsWith('Unpinned'))
    expect(told.length).toBe(1)
    expect(told[0]?.startsWith('Unpinned: the scope for Acme Roofing is reviewed, and the plan run is writing the plan (')).toBe(true)
    await nextSync(w)
    expect(noticesHere(w).filter(t => t.startsWith('Unpinned')).length).toBe(1)
  })

  test('a plan run that stops pins 🚧 "plan stopped" with what failed', LONG, async ($, on) => {
    const at = NOW - 70 * MIN
    const w = acmeWorld(on, runFeed([planRow({ state: 'stopped', updated_at: iso(at), retry: { class: 'server_error', attempt: 1, first_at: iso(at - 30 * MIN), next_at: iso(at), failed: 'the contamination grep found another client\'s name', tried: ['rendered again'] } })]))
    await tickOnce($, w)
    expect(pinnedHere(w)).toBe(true)
    expect(titleHere(w)).toBe('🚧 1h waiting · Acme Roofing · plan stopped · server error, 2 tries')
    expect(await whyLine($)).toContain("What failed: the contamination grep found another client's name. Tried: (1) rendered again")
  })
})
