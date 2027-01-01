// ⛔ (0.7.145, token fix 6; Rob approved fixes 2–7 of the 12-15 token audit on 12-15, confirmed 12-16) Internal items go straight
// to the department thread that owns them, by their own OW fields, and a department thread is woken by itself at most once an hour.
// Until 0.7.145 every internal item went into "Massmarket · Sales and outreach", which forwarded most of them: two wakes for one.

import type { On } from 'claude-code'
import { describe, expect, test } from 'claude-code/testing'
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

describe('0.7.145: who owns an internal item is read from its own fields, never its words', () => {
  const ticket = (over: Record<string, unknown> = {}) => ({ ticket_id: 't1', project_id: INTERNAL_OPS, project_name: NAME, title: 'Fix the bridge hooks on Team machines', ...over }) as unknown as FeedTicket
  test('a seat failure stays with Sales and outreach; a named department goes there; the held skill changes go to Team, IT and security; words settle nothing', () => {
    expect(ticketDepartment(ticket({ seat_failure: true, department: 'Team, IT and security' }))).toBe('Sales and outreach')
    expect(ticketDepartment(ticket({ department: 'client delivery systems' }))).toBe('Client delivery systems')
    expect(ticketDepartment(ticket({ subkind: 'skill_proposals_held' }))).toBe('Team, IT and security')
    // its title names the bridge and team machines: no field does, so it stays where it always went
    expect(ticketDepartment(ticket())).toBe('Sales and outreach')
    expect(ticketDepartment(ticket({ department: 'IT stuff' }))).toBe('Sales and outreach')
    // a client's ticket is never routed
    expect(ticketDepartment(ticket({ project_id: '11111111-1111-1111-1111-111111111111', department: 'Team, IT and security' }))).toBeNull()
    expect(askDepartment(ask(1, IT))).toBe('Team, IT and security')
    expect(askDepartment(ask(1, { channel_name: '#mmai-it-support' }))).toBe('Team, IT and security')
    expect(askDepartment(ask(1, { snippet: 'my laptop login and the safety gates are broken' }))).toBe('Sales and outreach')
    expect(departmentNamed('Team, IT & security')).toBe('Team, IT and security')
    // (0.7.150) and by the title its thread has had since 12-17
    expect(departmentNamed('Team, IT, security and server')).toBe('Team, IT and security')
  })

  test('⛔ (0.7.150) the thread renamed "Massmarket · Team, IT, security and server" on 12-17 is still Team, IT and security\'s; a near miss is not', () => {
    const t = (sessionId: string, title: string, over: Partial<AppThread> = {}): AppThread => ({ sessionId, title, ...over })
    expect(departmentThreads([t('a', 'Massmarket · Team, IT, security and server')])).toEqual({ 'Team, IT and security': 'a' })
    expect(departmentThreads([t('a', '📌 Massmarket · Team, IT, security and server · Massmarket AI · 2 asks')])).toEqual({ 'Team, IT and security': 'a' })
    // one under each title is two threads: none is picked
    expect(departmentThreads([t('a', 'Massmarket · Team, IT, security and server'), t('b', 'Massmarket · Team, IT and security')])).toEqual({})
    expect(departmentThreads([t('a', 'Massmarket · Team, IT, security and servers')])).toEqual({})
  })

  test('a department thread is the one top-level thread whose title begins "Massmarket · <department>"; none, or two, is no thread', () => {
    const t = (sessionId: string, title: string, over: Partial<AppThread> = {}): AppThread => ({ sessionId, title, ...over })
    expect(departmentThreads([t('a', '📌 Massmarket · Team, IT and security · Massmarket AI · 2 asks'), t('b', 'Massmarket · Client delivery systems')])).toEqual({ 'Team, IT and security': 'a', 'Client delivery systems': 'b' })
    expect(departmentThreads([t('a', 'Massmarket · Team, IT and security'), t('b', 'Massmarket · Team, IT and security')])).toEqual({})
    expect(departmentThreads([t('a', 'Massmarket · Team, IT and security', { parentSessionId: 'p' })])).toEqual({})
    expect(departmentThreads([t('a', 'Massmarket · Team, IT and security', { isArchived: true })])).toEqual({})
    expect(departmentThreads([t('a', 'Notes on Massmarket · Team, IT and security')])).toEqual({})
    // Sales and outreach is never looked for: its items go the way they always did
    expect(departmentThreads([t('a', SALES_TITLE)])).toEqual({})
  })

  test('the split moves only the routed internal rows, and the queue totals with them', () => {
    const q = (id: string, over: Record<string, unknown> = {}) => ({ ticket_id: id, id, project_id: INTERNAL_OPS, project_name: NAME, title: id, severity: 'low', assignee_email: ME, internal: true, ...over }) as unknown as FeedQueueTicket
    const f = { ...internalFeed([ask(1, IT), ask(2)]), tickets: { internal_queue: [q('q1', { department: 'Team, IT and security' }), q('q2')] }, summary: { internal_queue_total: 5 } } as Feed
    const split = splitFeed(f, { 'Team, IT and security': TEAM })
    expect(split?.sales.asks?.map(a => a.ask_id)).toEqual([askId(2)])
    expect(split?.sales.tickets?.internal_queue?.map(t => t.ticket_id)).toEqual(['q2'])
    expect(split?.sales.summary?.internal_queue_total).toBe(4)
    expect(split?.parts.map(p => [p.dept, p.sid, p.feed.asks?.map(a => a.ask_id), p.feed.tickets?.internal_queue?.map(t => t.ticket_id), p.feed.summary?.internal_queue_total])).toEqual([
      ['Team, IT and security', TEAM, [askId(1)], ['q1'], 1],
    ])
    // no department thread: nothing is split
    expect(splitFeed(f, {})).toBeNull()
  })
})

describe('0.7.145: internal items reach their department thread in one send', () => {
  test('an item for Team, IT and security reaches that thread in one send, an hour after it came due; Sales and outreach gets nothing', LONG, async ($, on) => {
    const w = deptWorld(on, [ask(1, IT)])
    await tickOnce($, w)
    await minutes(w, 59)
    expect(sends(w)).toEqual([])
    await minutes(w, 3)
    await w.clock.advance(3_000)
    expect(into(w, TEAM).length).toBe(1)
    expect(into(w, SALES)).toEqual([])
    const text = String(into(w, TEAM)[0]?.args.message)
    expect(text.startsWith('[mm-bridge] New for Team, IT and security')).toBe(true)
    expect(text).toContain(askId(1))
    // ⛔ no link marker: the department thread is never linked to the internal project, renamed or pinned by it
    expect(text).not.toContain('[mm-link')
    expect((w.stored['mm.links'] as Record<string, string>)[INTERNAL_OPS]).toBe(SALES)
    // never twice: two more hours of syncs
    await minutes(w, 120)
    expect(into(w, TEAM).length).toBe(1)
    expect(into(w, SALES)).toEqual([])
  })

  test('⛔ (0.7.150) the same, with the thread under the title it has had since 12-17', LONG, async ($, on) => {
    const w = deptWorld(on, [ask(1, IT)], [thread(SALES, SALES_TITLE, 2), thread(TEAM, 'Massmarket · Team, IT, security and server', 3)])
    await tickOnce($, w)
    await minutes(w, 70)
    expect(into(w, TEAM)).toHaveLength(1)
    expect(into(w, SALES)).toHaveLength(0)
  })

  test('(0.7.151) an undated ticket routed to a department is that thread\'s news by itself; a second one goes too, an hour on', LONG, async ($, on) => {
    const q = (n: number) => ({ ticket_id: `b${n}000000-0000-4000-8000-00000000000${n}`, project_id: INTERNAL_OPS, project_name: NAME, title: `Held skill change ${n}`, severity: 'low', assignee_email: ME, internal: true, subkind: 'skill_proposals_held', queue_tier: 'now', queue_rank: n, queue_reason: 'held' }) as unknown as FeedQueueTicket
    const f = (rows: FeedQueueTicket[]): Feed => ({ ...internalFeed([]), role: 'founder', tickets: { internal_queue: rows }, summary: { internal_queue_total: rows.length } }) as Feed
    const w = world(on, { feed: f([q(1)]), threads: [thread(SALES, SALES_TITLE, 2), thread(TEAM, TEAM_TITLE, 3)], store: { 'mm.links': { [INTERNAL_OPS]: SALES } } })
    await tickOnce($, w)
    await minutes(w, 70)
    expect(into(w, TEAM).length).toBe(1)
    expect(String(into(w, TEAM)[0]?.args.message)).toContain('Held skill change 1')
    w.setFeed(f([q(1), q(2)]))
    await minutes(w, 80)
    expect(into(w, TEAM).length).toBe(2)
    expect(String(into(w, TEAM)[1]?.args.message)).toContain('Held skill change 2')
    expect(into(w, SALES)).toEqual([])
  })

  test('an item whose fields settle no owner still goes to Sales and outreach, and Team, IT and security gets nothing', LONG, async ($, on) => {
    const w = deptWorld(on, [ask(2)])
    await tickOnce($, w)
    await minutes(w, 30)
    await w.clock.advance(3_000)
    expect(into(w, SALES).length).toBe(1)
    expect(String(into(w, SALES)[0]?.args.message)).toContain(askId(2))
    expect(into(w, TEAM)).toEqual([])
  })

  test('no department thread found: the item goes to Sales and outreach, as before 0.7.145', LONG, async ($, on) => {
    const w = deptWorld(on, [ask(1, IT)], [thread(SALES, SALES_TITLE, 2)])
    await tickOnce($, w)
    await minutes(w, 30)
    await w.clock.advance(3_000)
    expect(into(w, SALES).length).toBe(1)
    expect(String(into(w, SALES)[0]?.args.message)).toContain(askId(1))
  })

  test('two threads titled for the department: neither is used, and the item goes to Sales and outreach', LONG, async ($, on) => {
    const w = deptWorld(on, [ask(1, IT)], [thread(SALES, SALES_TITLE, 2), thread(TEAM, TEAM_TITLE, 3), thread('local_t2', TEAM_TITLE, 4)])
    await tickOnce($, w)
    await minutes(w, 30)
    await w.clock.advance(3_000)
    expect(sends(w).map(c => c.args.session_id)).toEqual([SALES])
  })
})

describe('0.7.145: one automatic update per department thread per hour; a pressed one goes at once', () => {
  test('three automatic updates for Team, IT and security within an hour become one send carrying all three', LONG, async ($, on) => {
    const w = deptWorld(on, [ask(1, IT)])
    await tickOnce($, w)
    await minutes(w, 20)
    w.setFeed(internalFeed([ask(1, IT), ask(2, IT)]))
    await minutes(w, 20)
    w.setFeed(internalFeed([ask(1, IT), ask(2, IT), ask(3, IT)]))
    await minutes(w, 18)
    expect(sends(w)).toEqual([])
    await minutes(w, 4)
    await w.clock.advance(3_000)
    expect(into(w, TEAM).length).toBe(1)
    const text = String(into(w, TEAM)[0]?.args.message)
    for (const n of [1, 2, 3]) expect(text).toContain(askId(n))
    expect(into(w, SALES)).toEqual([])
    expect(DEPT_BATCH_MS).toBe(HOUR)
  })

  test('a pressed (typed) update goes into the department thread at once, never held for the hour', LONG, async ($, on) => {
    // one item of Sales and outreach's, so the Massmarket AI row is there to update
    const w = deptWorld(on, [ask(1, IT), ask(2)])
    await tickOnce($, w)
    expect(into(w, TEAM)).toEqual([])
    await mm($, 'update Massmarket AI')
    expect(into(w, TEAM).length).toBe(1)
    expect(String(into(w, TEAM)[0]?.args.message)).toContain(askId(1))
    // Sales and outreach's own item went to its own thread, without the routed one
    expect(into(w, SALES).length).toBe(1)
    expect(String(into(w, SALES)[0]?.args.message)).not.toContain(askId(1))
    // and nothing more by itself for the hour after: the department thread has it
    await minutes(w, 90)
    expect(into(w, TEAM).length).toBe(1)
  })
})

// ⛔ (0.7.160; Rob, 2026-12-22, as the dialer thread relayed it: "everything said in the meeting needs to be added to the
// appropriate project table and routed to the right person in the right thread") A lane's ticket reaches the lane's own thread, the
// self-funnel's tickets reach Sales and outreach, and Sales and outreach is woken for a ticket that names it, once per ticket.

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

describe('0.7.160: a lane is read from its own field, and its thread by its title', () => {
  test('a lane with a thread of its own is read however it is written; a whole department, an unknown one and a seat failure are none', () => {
    expect(laneOf(queued(1, { lane: 'dialer' }))).toBe('dialer')
    expect(laneOf(queued(1, { lane: 'Cold email' }))).toBe('cold_email')
    expect(laneOf(queued(1, { lane: 'cold_email' }))).toBe('cold_email')
    for (const lane of ['sales', 'team_it', 'client_delivery', 'claude_build', 'dial', '', null, 7]) expect(laneOf(queued(1, { lane }))).toBeNull()
    expect(laneOf(queued(1, { lane: 'linkedin', seat_failure: true }))).toBeNull()
    expect(laneOf(undefined)).toBeNull()
  })

  test("a lane's thread is the one top-level thread whose title begins with the lane; none, two, an archived one or a side session is no thread", () => {
    expect(laneThreads([app('d', DIALER_TITLE), app('l', 'LinkedIn: our seats, replies, quote-form test'), app('o', 'Outbound channels: Upwork, Freelancer, Fiverr')])).toEqual({ 'lane:dialer': 'd', 'lane:linkedin': 'l', 'lane:marketplaces': 'o' })
    expect(laneThreads([app('d', '📌 Massmarket · Dialer · 2 asks')])).toEqual({ 'lane:dialer': 'd' })
    expect(laneThreads([app('d', 'Dialer', { parentSessionId: 'p', detached: true })])).toEqual({ 'lane:dialer': 'd' })
    expect(laneThreads([app('d', 'Dialer'), app('e', 'Dialer: another')])).toEqual({})
    expect(laneThreads([app('d', 'Dialer', { isArchived: true }), app('e', 'Dialer', { parentSessionId: 'p' })])).toEqual({})
    // begins with the word and goes on: not the lane's
    expect(laneThreads([app('d', 'Dialer campaign for Roofers'), app('e', 'Dialers'), app('f', 'Fix the dialer'), app('g', 'Ads for Acme')])).toEqual({})
  })

  test('⛔ a thread linked to a client is never a lane\'s, nor is the one linked to the internal project', () => {
    expect(laneThreads([app('d', 'Dialer: Acme Roofing')], { '11111111-1111-1111-1111-111111111111': 'd' })).toEqual({})
    expect(laneThreads([app('d', 'Dialer')], { [INTERNAL_OPS]: 'd' })).toEqual({})
    // and the client's own does not make the lane's thread one of two
    expect(laneThreads([app('d', 'Dialer: Acme Roofing'), app('e', 'Dialer')], { '11111111-1111-1111-1111-111111111111': 'd' })).toEqual({ 'lane:dialer': 'e' })
  })
})

describe('0.7.160: the self-funnel project\'s tickets are in the queue', () => {
  test('they are Sales and outreach\'s unless a field names another department', () => {
    expect(ticketDepartment(queued(1, FUNNEL_ROW))).toBe('Sales and outreach')
    expect(ticketDepartment(queued(1, { ...FUNNEL_ROW, department: 'Team, IT and security' }))).toBe('Team, IT and security')
  })

  test('a self-funnel ticket is on the internal project\'s item, and makes the self-funnel no internal project', () => {
    const l = buildLists(queueFeed([queued(1, FUNNEL_ROW), queued(2)]), NOW)
    const all = [...l.queue, ...l.teammate, ...l.checking]
    expect(all.map(i => i.projectId)).toEqual([INTERNAL_OPS])
    expect(all[0]?.queue?.tickets.map(t => t.id)).toEqual([ticketId(1), ticketId(2)])
  })

  test('⛔ a dated self-funnel ticket is never routed to a part: it stays on its own project\'s item', () => {
    const due = queued(3, { ...FUNNEL_ROW, department: 'Team, IT and security', due_at: new Date(NOW + 2 * HOUR).toISOString() })
    const f = queueFeed([queued(1, { department: 'Team, IT and security' })], { tickets: { due_today: [due], internal_queue: [queued(1, { department: 'Team, IT and security' })] } })
    const split = splitFeed(f, { 'Team, IT and security': TEAM })
    expect(split?.sales.tickets?.due_today?.map(t => t.ticket_id)).toEqual([ticketId(3)])
    expect(split?.parts.map(p => [p.feed.tickets?.due_today ?? [], p.feed.tickets?.internal_queue?.map(t => t.ticket_id)])).toEqual([[[], [ticketId(1)]]])
  })

  test('a client\'s ticket in the queue is still nobody\'s', () => {
    const l = buildLists(queueFeed([queued(1, { project_id: '11111111-1111-1111-1111-111111111111' })]), NOW)
    expect([...l.queue, ...l.teammate, ...l.checking]).toEqual([])
  })
})

describe('0.7.198: our own outreach\'s tickets are the outreach thread\'s while a server holds it', () => {
  const rows = [queued(1), queued(2, FUNNEL_ROW), queued(3, { ...FUNNEL_ROW, department: 'Sales and outreach' })]
  const older = [queued(4, FUNNEL_ROW), queued(5)]
  const all = () =>
    ({ ...queueFeed(rows), tickets: { internal_queue: rows, internal_queue_older: older }, summary: { internal_queue_total: 9, internal_queue_active_total: 6, internal_queue_older_total: 3 } }) as Feed
  const ids = (list: FeedQueueTicket[] | undefined) => list?.map(t => t.ticket_id)

  test('held there: off the internal project\'s row, and off its counts', () => {
    const f = withoutOutreach(all(), true)
    expect([ids(f.tickets?.internal_queue), ids(f.tickets?.internal_queue_older)]).toEqual([[ticketId(1)], [ticketId(5)]])
    expect(f.summary).toEqual({ internal_queue_total: 6, internal_queue_active_total: 4, internal_queue_older_total: 2 })
    expect(buildLists(f, NOW).queue[0]?.queue?.tickets.map(t => t.id)).toEqual([ticketId(1)])
  })

  test('⛔ not held: the feed itself, so no ticket is listed nowhere', () => {
    const f = all()
    expect(withoutOutreach(f, false)).toBe(f)
  })

  test('⛔ its dated tickets, an ask and a feed with none of its tickets are untouched', () => {
    const due = queued(6, { ...FUNNEL_ROW, due_at: new Date(NOW + 2 * HOUR).toISOString() })
    const f = { ...all(), tickets: { internal_queue: rows, due_today: [due] } } as Feed
    expect(withoutOutreach(f, true).tickets?.due_today).toEqual([due])
    const none = queueFeed([queued(1)])
    expect(withoutOutreach(none, true)).toBe(none)
    const bare = { ...none, tickets: undefined } as Feed
    expect(withoutOutreach(bare, true)).toBe(bare)
  })
})

describe('0.7.160: a lane\'s ticket goes to the lane\'s thread, else to its department', () => {
  const live = threadsNow().map(t => t as unknown as AppThread)
  test('the dialer\'s to the dialer thread, off Sales and outreach\'s row; with no such thread, with Sales and outreach', () => {
    const rows = [queued(1, DIALER_ROW), queued(2)]
    const has = routeSync(queueFeed(rows), NOW, live, { [INTERNAL_OPS]: SALES })
    expect(has.lanes.map(p => [p.dept, p.lane, p.sid, p.item.queue?.tickets.map(t => t.id)])).toEqual([['Sales and outreach', 'dialer', DIALER, [ticketId(1)]]])
    expect(has.depts).toEqual([])
    expect(has.lists.queue[0]?.queue?.tickets.map(t => t.id)).toEqual([ticketId(2)])
    const none = routeSync(queueFeed(rows), NOW, live.filter(t => t.sessionId !== DIALER), { [INTERNAL_OPS]: SALES })
    expect(none.lanes.map(p => [p.dept, p.lane, p.sid, p.item.queue?.tickets.map(t => t.id)])).toEqual([['Sales and outreach', undefined, SALES, [ticketId(1)]]])
    expect(none.lists.queue[0]?.queue?.tickets.map(t => t.id)).toEqual([ticketId(1), ticketId(2)])
  })

  test('a lane of another department with no thread goes to that department\'s; a seat failure stays with Sales and outreach', () => {
    const delivery = [...live, app('local_c', 'Massmarket · Client delivery systems')]
    const r = routeSync(queueFeed([queued(1, { department: 'Client delivery systems', lane: 'highlevel_builds' }), queued(2, { ...DIALER_ROW, seat_failure: true })]), NOW, delivery, { [INTERNAL_OPS]: SALES })
    expect(r.depts.map(p => [p.dept, p.lane, p.sid, p.item.queue?.tickets.map(t => t.id)])).toEqual([['Client delivery systems', undefined, 'local_c', [ticketId(1)]]])
    expect(r.lanes).toEqual([])
  })

  test('it reaches the dialer thread in one send, an hour on, under the self-funnel\'s skill; Sales and outreach gets nothing', LONG, async ($, on) => {
    const w = queueWorld(on, [queued(1, DIALER_ROW)])
    await tickOnce($, w)
    await minutes(w, 59)
    expect(sends(w)).toEqual([])
    await minutes(w, 5)
    expect(into(w, DIALER)).toHaveLength(1)
    const text = said(w, DIALER)[0] ?? ''
    expect(text.startsWith('[mm-bridge] New for Dialer, Sales and outreach')).toBe(true)
    expect(text).toContain('Meeting item 1')
    expect(text).toContain('Load massmarket-self-funnel first')
    expect(text).not.toContain('massmarket-internal-ops')
    expect(text).not.toContain('[mm-link')
    await minutes(w, 130)
    expect(into(w, DIALER)).toHaveLength(1)
    expect(into(w, SALES)).toEqual([])
    expect((w.stored['mm.links'] as Record<string, string>)[INTERNAL_OPS]).toBe(SALES)
  })
})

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

// ⛔ (0.7.160, its review) What each of these would have done: a ticket past the tenth reached nobody, a ticket still queued was
// forgotten and sent again, a new thread was sent what it opened with, and a client's "Ads: ..." thread got our tickets.
describe('0.7.160: a routed part loses no ticket and repeats none', () => {
  // ids whose first eight characters tell them apart: the text names a ticket by those
  const many = (n: number, over: Record<string, unknown>) => {
    const id = `c${String(n).padStart(7, '0')}-0000-4000-8000-000000000000`
    return queued(1, { ticket_id: id, id, title: `Item no. ${n}.`, queue_rank: n, ...over })
  }
  const upTo = (n: number, over: Record<string, unknown> = {}) => Array.from({ length: n }, (_, i) => many(i + 1, over))
  const route = (rows: FeedQueueTicket[], over: Record<string, unknown> = {}) => routeSync(queueFeed(rows, over), NOW, threadsNow(), { [INTERNAL_OPS]: SALES })
  const hub = (r: ReturnType<typeof route>) => r.lists.queue.find(i => i.projectId === INTERNAL_OPS)

  test("⛔ fourteen of a lane's tickets are all in its thread's part, by rank and by OW's groups; the hub's own list stays at ten", () => {
    for (const groups of [{}, { queue_group: 'active' }]) {
      const r = route(upTo(14, { ...DIALER_ROW, ...groups }))
      const part = r.lanes.find(p => p.lane === 'dialer')
      expect(part?.sid).toBe(DIALER)
      expect(shownQueue(part!.item)).toHaveLength(14)
      expect(queuedOf(part!.item)).toHaveLength(14)
      expect(queueMore(part!.item)).toBe('')
      const own = hub(route(upTo(14, groups)))
      expect(shownQueue(own!)).toHaveLength(10)
      expect(queueMore(own!)).toBe('4 more in the queue.')
    }
  })

  test('and all fourteen are in the one message it gets', LONG, async ($, on) => {
    const w = queueWorld(on, upTo(14, DIALER_ROW))
    await tickOnce($, w)
    await minutes(w, 70)
    expect(into(w, DIALER)).toHaveLength(1)
    for (let n = 1; n <= 14; n++) expect(said(w, DIALER)[0]).toContain(`Item no. ${n}.`)
  })

  const store = (all: Record<string, DeptSent> = {}) => ({ all, patch: async (f: (a: Record<string, DeptSent>) => unknown) => void f(all) })
  const itemOf = (rows: FeedQueueTicket[]) => hub(route(rows))!

  test('⛔ a ticket still in the queue is never forgotten, however many were given before it left the end of the record', async () => {
    const s = store()
    const first = many(1, {})
    await noteSalesGiven(itemOf([first]), SALES, s.patch as never)
    for (let n = 2; n <= 400; n++) await noteSalesGiven(itemOf([first, many(n, {})]), SALES, s.patch as never)
    const ids = s.all['Sales and outreach']?.ids ?? []
    expect(ids).toHaveLength(200)
    expect(ids).toContain(first.ticket_id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  test("⛔ a new thread's kickoff counts only the tickets it names, and only of the internal project", async () => {
    const s = store()
    const items = [itemOf([many(1, {}), many(2, {})])]
    await noteKickoffGiven(items, `[mm-link ${INTERNAL_OPS}] ... 1. Item no. 1. (ticket c0000001) · said`, 'local_new', s.patch as never)
    expect(s.all['Sales and outreach']).toEqual({ sid: 'local_new', ids: [many(1, {}).ticket_id] })
    const none = store()
    await noteKickoffGiven(items, 'nothing named', 'local_new', none.patch as never)
    await noteKickoffGiven(items.map(i => ({ ...i, projectId: SELF_FUNNEL })), '(ticket c0000001)', 'local_new', none.patch as never)
    expect(none.all).toEqual({})
  })

  test('the thread that opens with it has them on record at once', LONG, async ($, on) => {
    const w = world(on, { feed: queueFeed([queued(1, SALES_ROW), queued(2, SALES_ROW)]), threads: [thread(TEAM, TEAM_TITLE, 3)] })
    await tickOnce($, w)
    await $.prompt.submit({ text: `[mm-link ${INTERNAL_OPS}] ${NAME}: 1. Meeting item 1 (ticket ${ticketId(1).slice(0, 8)})`, wait: false, origin: { kind: 'composer' } } as never)
    expect((w.stored['mm.links'] as Record<string, string>)[INTERNAL_OPS]).toBe(SELF)
    expect((w.stored['mm.deptSent'] as Record<string, DeptSent>)['Sales and outreach']).toMatchObject({ sid: SELF, ids: [ticketId(1)] })
  })

  test("⛔ a thread marked for a client is never a lane's, though nothing is linked to it; one marked for us still is", () => {
    const acme = '11111111-1111-1111-1111-111111111111'
    expect(laneThreads([app('a', 'Ads: Acme spring campaign')], {}, { a: acme })).toEqual({})
    expect(laneThreads([app('a', 'Ads: Acme spring campaign'), app('b', 'Ads: our own')], {}, { a: acme })).toEqual({ 'lane:ads': 'b' })
    expect(laneThreads([app('d', DIALER_TITLE), app('l', 'LinkedIn')], {}, { d: SELF_FUNNEL, l: INTERNAL_OPS })).toEqual({ 'lane:dialer': 'd', 'lane:linkedin': 'l' })
  })

  test('⛔ and the sync reads those marks: its ticket stays with Sales and outreach', LONG, async ($, on) => {
    const w = world(on, {
      feed: queueFeed([queued(1, DIALER_ROW)]), threads: threadsNow(),
      store: { 'mm.links': { [INTERNAL_OPS]: SALES }, 'mm.marked': { [DIALER]: '11111111-1111-1111-1111-111111111111' } },
    })
    await tickOnce($, w)
    await minutes(w, 75)
    expect(into(w, DIALER)).toEqual([])
    expect(said(w, SALES)[0]).toContain('Meeting item 1')
  })

  test('⛔ a record an older bridge wrote learns its tickets with no send, so one leaving the queue later wakes nothing', LONG, async ($, on) => {
    const it = (n: number) => queued(n, { department: 'Team, IT and security' })
    const w = queueWorld(on, [it(1), it(2)])
    await tickOnce($, w)
    await minutes(w, 70)
    const key = 'Team, IT and security'
    const { ids: _ids, core: _core, ...old } = (w.stored['mm.deptSent'] as Record<string, DeptSent>)[key] ?? {}
    w.stored['mm.deptSent'] = { [key]: old }
    await minutes(w, 10)
    const now = (w.stored['mm.deptSent'] as Record<string, DeptSent>)[key]
    expect([...(now?.ids ?? [])].sort()).toEqual([ticketId(1), ticketId(2)])
    expect(typeof now?.core).toBe('string')
    w.setFeed(queueFeed([it(2)]))
    await minutes(w, 130)
    expect(into(w, TEAM)).toHaveLength(1)
  })

  test("⛔ an update pressed gives a new ticket that names Sales and outreach, though nothing else is new there; pressed again, nothing", LONG, async ($, on) => {
    const w = queueWorld(on, [queued(1, SALES_ROW)])
    await tickOnce($, w)
    await mm($, 'update Massmarket AI')
    expect(into(w, SALES)).toHaveLength(1)
    w.setFeed(queueFeed([queued(1, SALES_ROW), queued(2, SALES_ROW)]))
    await minutes(w, 10)
    expect(into(w, SALES)).toHaveLength(1)
    const answer = await mm($, 'update Massmarket AI')
    expect(answer).toContain('new tickets in its queue')
    expect(into(w, SALES)).toHaveLength(2)
    expect(said(w, SALES)[1]).toContain('Meeting item 2')
    expect(await mm($, 'update Massmarket AI')).toContain('already has this')
    await minutes(w, 130)
    expect(into(w, SALES)).toHaveLength(2)
  })
})
