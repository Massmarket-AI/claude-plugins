// ⛔ (0.7.145, token fix 6; Rob approved fixes 2–7 of the 12-15 token audit on 12-15, confirmed 12-16) Internal items go straight
// to the department thread that owns them, by their own OW fields, and a department thread is woken by itself at most once an hour.
// Until 0.7.145 every internal item went into "Massmarket · Sales and outreach", which forwarded most of them: two wakes for one.
//
// Two files since 2027-01-01, for the kit's 600 s limit a file on our own runner: departments.test.ts and departments-2.test.ts.

import type { On } from 'claude-code'
import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import type { Feed, FeedAsk, FeedQueueTicket, FeedTicket } from './queue'
import { INTERNAL_OPS, SELF_FUNNEL, buildLists, queueMore, queuedOf, shownQueue } from './queue'
import { DEPT_BATCH_MS, askDepartment, departmentNamed, departmentThreads, laneOf, laneThreads, noteKickoffGiven, noteSalesGiven, routeSync, splitFeed, ticketDepartment, withoutOutreach } from './departments'
import type { DeptSent } from './departments'
import type { AppThread } from './threads'
import { NOW, HOUR, LONG, ME, SELF, ago, feed, world, sends, thread, tickOnce, mm } from './register-world.test-helper'

const NAME = 'Massmarket AI'
const SALES = 'local_s'
const TEAM = 'local_t'
const SALES_TITLE = 'Massmarket · Sales and outreach · Massmarket AI'
const TEAM_TITLE = 'Massmarket · Team, IT and security'
const askId = (n: number) => `a${n}000000-0000-4000-8000-00000000000${n}`
const ask = (n: number, over: Partial<FeedAsk> = {}): FeedAsk => ({
  ask_id: askId(n), project_id: INTERNAL_OPS, project_name: NAME, internal: true, asker_name: 'Shezan', asker_email: 'shezan@example.com', asked_email: ME,
  asked_at: ago(1), due_at: new Date(NOW + 20 * HOUR).toISOString(), snippet: `Ask number ${n}`, has_draft: false, draft_sha256: null, ...over,
})
const IT = { channel_name: 'mmai-it-support' }
const internalFeed = (asks: FeedAsk[]): Feed => feed({ drafts: [], mail: [], tickets: {}, threads: [], projects: [{ project_id: INTERNAL_OPS, name: NAME }], asks } as Partial<Feed>)
const deptWorld = (on: On, asks: FeedAsk[], threads = [thread(SALES, SALES_TITLE, 2), thread(TEAM, TEAM_TITLE, 3)]) =>
  world(on, { feed: internalFeed(asks), threads, store: { 'mm.links': { [INTERNAL_OPS]: SALES } } })
type W = ReturnType<typeof world>
const minutes = async (w: W, n: number) => {
  for (let i = 0; i < n; i++) await w.clock.advance(60_000)
}
const into = (w: W, sid: string) => sends(w).filter(c => c.args.session_id === sid)

const DIALER = 'local_d'
const DIALER_TITLE = "Dialer: Ryan's list, Don's pay, lead reload"
const ticketId = (n: number) => `b${n}000000-0000-4000-8000-00000000000${n}`
const queued = (n: number, over: Record<string, unknown> = {}) =>
  ({ ticket_id: ticketId(n), id: ticketId(n), project_id: INTERNAL_OPS, project_name: NAME, title: `Meeting item ${n}`, severity: 'low', assignee_email: ME, internal: true, queue_tier: 'now', queue_rank: n, queue_reason: 'said', ...over }) as unknown as FeedQueueTicket
const SALES_ROW = { department: 'Sales and outreach', lane: 'sales' }
const DIALER_ROW = { department: 'Sales and outreach', lane: 'dialer' }
const FUNNEL_ROW = { project_id: SELF_FUNNEL, project_name: 'Massmarket AI self-funnel', internal: false }
const queueFeed = (rows: FeedQueueTicket[], over: Record<string, unknown> = {}): Feed =>
  ({ ...internalFeed([]), role: 'founder', tickets: { internal_queue: rows }, summary: { internal_queue_total: rows.length }, ...over }) as Feed
const threadsNow = () => [thread(SALES, SALES_TITLE, 2), thread(TEAM, TEAM_TITLE, 3), thread(DIALER, DIALER_TITLE, 4)]
const queueWorld = (on: On, rows: FeedQueueTicket[], threads = threadsNow(), links: Record<string, string> = {}) =>
  world(on, { feed: queueFeed(rows), threads, store: { 'mm.links': { [INTERNAL_OPS]: SALES, ...links } } })
const app = (sessionId: string, title: string, over: Partial<AppThread> = {}): AppThread => ({ sessionId, title, ...over })
const said = (w: W, sid: string) => into(w, sid).map(c => String(c.args.message))

describe('0.7.160: Sales and outreach is woken for a queued ticket that names it, once per ticket', () => {
  test('a ticket that names it, and a self-funnel one, go in one send an hour on; one that names nobody wakes nothing', LONG, async ($, on) => {
    const w = queueWorld(on, [queued(3)])
    await tickOnce($, w)
    await minutes(w, 130)
    // (0.7.151) still: its queue alone, naming nobody, is no news
    expect(sends(w)).toEqual([])
    w.setFeed(queueFeed([queued(3), queued(1, SALES_ROW), queued(2, FUNNEL_ROW)]))
    await minutes(w, 75)
    expect(into(w, SALES)).toHaveLength(1)
    const text = said(w, SALES)[0] ?? ''
    expect(text.startsWith('[mm-bridge] New for Sales and outreach')).toBe(true)
    expect(text).toContain('Meeting item 1')
    expect(text).toContain('Meeting item 2')
    expect(text).not.toContain('Meeting item 3')
    expect(text).not.toContain('[mm-link')
  })

  test('⛔ never again for a new order, a new wording, or a ticket that left and came back; once more for a ticket it was never given', LONG, async ($, on) => {
    const a = queued(1, SALES_ROW)
    const b = queued(2, SALES_ROW)
    const w = queueWorld(on, [a, b])
    await tickOnce($, w)
    await minutes(w, 65)
    expect(into(w, SALES)).toHaveLength(1)
    w.setFeed(queueFeed([queued(2, { ...SALES_ROW, queue_rank: 1 }), queued(1, { ...SALES_ROW, queue_rank: 2, queue_reason: 'said again', title: 'Meeting item 1, reworded' })]))
    await minutes(w, 80)
    w.setFeed(queueFeed([b]))
    await minutes(w, 80)
    w.setFeed(queueFeed([a, b]))
    await minutes(w, 80)
    expect(into(w, SALES)).toHaveLength(1)
    w.setFeed(queueFeed([a, b, queued(4, SALES_ROW)]))
    await minutes(w, 80)
    expect(into(w, SALES)).toHaveLength(2)
    expect(said(w, SALES)[1]).toContain('Meeting item 4')
  })

  test('⛔ the same holds for a department\'s thread and a lane\'s', LONG, async ($, on) => {
    const it = (n: number, over: Record<string, unknown> = {}) => queued(n, { department: 'Team, IT and security', lane: 'team_it', ...over })
    const w = queueWorld(on, [it(1), it(2), queued(3, DIALER_ROW), queued(4, DIALER_ROW)])
    await tickOnce($, w)
    await minutes(w, 70)
    expect([into(w, TEAM).length, into(w, DIALER).length]).toEqual([1, 1])
    w.setFeed(queueFeed([it(2, { queue_rank: 1 }), it(1, { queue_rank: 2 }), queued(4, { ...DIALER_ROW, queue_rank: 3 }), queued(3, { ...DIALER_ROW, queue_rank: 4 })]))
    await minutes(w, 130)
    expect([into(w, TEAM).length, into(w, DIALER).length]).toEqual([1, 1])
  })

  test('⛔ a ticket an update of the thread already carried is not sent to it again by itself', LONG, async ($, on) => {
    const w = queueWorld(on, [queued(1, SALES_ROW), queued(5, DIALER_ROW)])
    await tickOnce($, w)
    await mm($, 'update Massmarket AI')
    // one message into Sales and outreach, the update pressed; the dialer's part went at once too
    expect(into(w, SALES)).toHaveLength(1)
    expect(said(w, SALES)[0]).toContain('Meeting item 1')
    expect(into(w, DIALER)).toHaveLength(1)
    await minutes(w, 130)
    expect(into(w, SALES)).toHaveLength(1)
    expect(into(w, DIALER)).toHaveLength(1)
  })

  test('a record an older bridge wrote is read by its whole signature: nothing new, nothing sent', LONG, async ($, on) => {
    const row = queued(1, { department: 'Team, IT and security' })
    const w = queueWorld(on, [row])
    await tickOnce($, w)
    await minutes(w, 70)
    expect(into(w, TEAM)).toHaveLength(1)
    const all = w.stored['mm.deptSent'] as Record<string, Record<string, unknown>>
    const { ids: _ids, core: _core, ...old } = all['Team, IT and security'] ?? {}
    expect(typeof old.sig).toBe('string')
    w.stored['mm.deptSent'] = { 'Team, IT and security': old }
    await minutes(w, 130)
    expect(into(w, TEAM)).toHaveLength(1)
  })
})
