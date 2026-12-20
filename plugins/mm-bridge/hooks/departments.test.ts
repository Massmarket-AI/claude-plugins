// ⛔ (0.7.145, token fix 6; Rob approved fixes 2–7 of the 12-15 token audit on 12-15, confirmed 12-16) Internal items go straight
// to the department thread that owns them, by their own OW fields, and a department thread is woken by itself at most once an hour.
// Until 0.7.145 every internal item went into "Massmarket · Sales and outreach", which forwarded most of them: two wakes for one.

import type { On } from 'claude-code'
import { describe, expect, test } from 'claude-code/testing'
import type { Feed, FeedAsk, FeedQueueTicket, FeedTicket } from './queue'
import { INTERNAL_OPS } from './queue'
import { DEPT_BATCH_MS, askDepartment, departmentNamed, departmentThreads, splitFeed, ticketDepartment } from './departments'
import type { AppThread } from './threads'
import { NOW, HOUR, LONG, ME, ago, feed, world, sends, thread, tickOnce, mm } from './register-world.test-helper'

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
