import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'

import { buildLists, ownActBy, ownPins, pinReason, pinsFor, prepOnly, titleFor } from './queue'
import type { Feed, FeedAsk, FeedDraft, FeedTicket, QueueItem } from './queue'

// A pre-call intake package (Rob, 2026-12-15: "When we're sending them the messages that are trying to get the rest of the
// information we need to book, I do want those to be pinned as 'Reply Pack' (just for me), so that I can make sure you're
// handling this the way I would."). The control tower stores the intake messages (A2 in the Directory, B by email after the
// booking, D in the Directory after B) as a reply package whose drafts all need Rob's OK (`needs_rob_ok`, no `rob_ok_at`), so
// OW's feed row says `flagged_for_rob`. Nothing in the bridge is new for it: these tests hold that such a package, on a client
// Rob owns or nobody owns, is Rob's alone (`reply ready · flagged`), pins his thread on the same clock as a package of kind
// `ok` (a package waiting on his OK that somebody else sends), with the usual alert, and is in no teammate's list.

const ROB = 'rob@example.com'
const TEAMMATE = 'builder-b@example.com'
const PM = 'pm-c@example.com'
const PID = '5f1c2d3e-4a5b-4c6d-8e7f-0a1b2c3d4e5f'
const NAME = 'Acme Legal — Pat Lee'
const PKG = 'a2b4c6d8-1111-4111-8111-111111111111'
const TICKET = 'b3c5d7e9-2222-4222-8222-222222222222'
const OWN_TICKET = 'c4d6e8f0-3333-4333-8333-333333333333'
/** Tue Dec 15, 2026, 2:00 PM ET: half an hour after the prospect booked and the package was stored. */
const NOW = Date.parse('2026-12-15T19:00:00Z')
/** Tue Dec 15, 1:30 PM ET: what the package covers (the booking). Its reply is due 24 business hours later, Wed 1:30 PM ET. */
const BOOKED = '2026-12-15T18:30:00Z'
const DUE = Date.parse('2026-12-16T18:30:00Z')
/** Thu Dec 17, 4:00 PM ET: the call. */
const CALL = '2026-12-17T21:00:00Z'

/** The intake package as OW's feed gives it: B (email) and D (Directory), both waiting on Rob's OK, nobody holding it. */
const pkg = (over: Partial<FeedDraft> = {}): FeedDraft => ({
  package_id: PKG, project_id: PID, project_name: NAME, status: 'prepared', covers_through: BOOKED, drafts_ready: 2, drafts_unsent: 2,
  flagged_for_rob: true, picked_up_by: null, picked_up_at: null, project_owner_email: ROB, ...over,
})

/** The booked call's ticket (booking_prep.py), Rob's. */
const booking = (over: Partial<FeedTicket> = {}): FeedTicket => ({
  ticket_id: TICKET, project_id: PID, project_name: NAME, title: 'Upcoming booking: first meeting with Pat Lee (HighLevel directory)',
  due_at: CALL, due_source: 'commitment', assignee_email: ROB, ...over,
})

const feedOf = (member: string, role: string, owner: string | null, over: Partial<Feed> = {}): Feed => ({
  member, role, drafts: [pkg({ project_owner_email: owner })], tickets: { due_soon: [booking()] }, ...over,
})

const only = (f: Feed, now = NOW): QueueItem => {
  const l = buildLists(f, now)
  expect(l.teammate).toEqual([])
  expect(l.checking).toEqual([])
  expect(l.queue.map(i => i.projectId)).toEqual([PID])
  return l.queue[0] as QueueItem
}

describe('a pre-call intake package flagged for Rob\'s OK: his alone, and pinned', () => {
  test('a client Rob owns, or nobody owns: his own reply, flagged, and it pins his thread now', () => {
    for (const owner of [ROB, null]) {
      const it = only(feedOf(ROB, 'founder', owner))
      expect(it, String(owner)).toMatchObject({ kind: 'ready', packageId: PKG, flagged: true, ok: null })
      expect(it.theirs).toBeUndefined()
      expect(it.okLate).toBeUndefined()
      expect(titleFor(it, NOW)).toBe('🟡 23h left · Acme Legal · reply ready · flagged')
      // its reply's due time is what needs him, and it is inside the next 24 business hours
      expect(ownActBy(it)).toBe(DUE)
      expect(ownPins(it, NOW)).toBe(true)
      expect(pinsFor(it, NOW)).toBe(true)
      expect(pinReason(it, NOW)).not.toMatch(/^No pin needed/)
      // ⛔ a pin with the usual alert: the quiet blue pin (0.7.123) is for booked calls alone, never beside a package
      expect(prepOnly(it)).toBe(false)
    }
  })

  test('A2, before any booking: one Directory draft on a lead nobody owns yet, the same', () => {
    const it = only({ member: ROB, role: 'founder', drafts: [pkg({ project_owner_email: null, drafts_ready: 1, drafts_unsent: 1 })] })
    expect(it).toMatchObject({ kind: 'ready', packageId: PKG, flagged: true })
    expect(titleFor(it, NOW)).toBe('🟡 23h left · Acme Legal · reply ready · flagged')
    expect(pinsFor(it, NOW)).toBe(true)
  })

  test('it pins on the same clock as a package of kind `ok`: not yet 25 business hours out, at once inside 24, and once late', () => {
    // kind `ok`: the same package on a teammate's client, which that teammate asked Rob about (so it is his, not theirs)
    const ask: FeedAsk = {
      ask_id: 'd5e7f9a1-4444-4444-8444-444444444444', project_id: PID, project_name: NAME, asker_name: 'Builder B', asker_email: TEAMMATE,
      asked_email: ROB, asked_at: '2026-12-15T18:45:00Z', due_at: '2026-12-18T19:00:00Z',
    }
    const ok = only(feedOf(ROB, 'founder', TEAMMATE, { asks: [ask] }))
    expect(ok).toMatchObject({ kind: 'ok', ok: { sends: 'Builder B' } })
    expect(ok.theirs).toBeUndefined()
    const ready = only(feedOf(ROB, 'founder', ROB))
    expect(ownActBy(ready)).toBe(ownActBy(ok))
    const before = Date.parse('2026-12-15T17:00:00Z') // Tue 12:00 PM ET: 25.5 business hours before it is due
    const late = Date.parse('2026-12-16T20:00:00Z') // Wed 3:00 PM ET: an hour and a half past it
    for (const now of [before, NOW, late]) expect(pinsFor(ready, now), new Date(now).toISOString()).toBe(pinsFor(ok, now))
    expect([pinsFor(ready, before), pinsFor(ready, NOW), pinsFor(ready, late)]).toEqual([false, true, true])
  })

  test('a teammate or the PM is given nothing for it, whoever the client\'s owner is (Rob or nobody)', () => {
    for (const [member, role] of [[TEAMMATE, 'builder'], [TEAMMATE, 'member'], [PM, 'pm']] as const) {
      for (const owner of [ROB, null]) {
        expect(buildLists(feedOf(member, role, owner), NOW), `${role} ${String(owner)}`).toEqual({ queue: [], teammate: [], checking: [] })
      }
    }
  })

  test('a teammate with a task of their own on the client: listed for the task alone, never for the package', () => {
    const mine = booking({ ticket_id: OWN_TICKET, title: 'Set up the intake form', due_at: '2026-12-16T21:00:00Z', assignee_email: TEAMMATE })
    for (const owner of [ROB, null]) {
      const it = only(feedOf(TEAMMATE, 'builder', owner, { tickets: { due_soon: [booking(), mine] } }))
      expect(it, String(owner)).toMatchObject({ kind: 'task', tasks: 1, packageId: null, flagged: false, ok: null })
      expect(it.taskTitles).toEqual(['Set up the intake form'])
      expect(titleFor(it, NOW)).toBe('🟡 1d left · Acme Legal · task')
      // what pins it is the task's due time, Wed 4 PM ET, never the package's
      expect(ownActBy(it)).toBe(Date.parse('2026-12-16T21:00:00Z'))
    }
  })
})
