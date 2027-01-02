// ⛔ (0.7.97, Rob 2026-11-30, Taylor Winslow: "Why has this surfaced for me to send a message?") A reply package whose only
// pending item is a teammate's go goes on that teammate's list and pins their thread, never the founder's.
//
// What happened: Taylor wrote back to Rob's email ("I did, thanks!"). OW's rule 2 ("Sent to Rob") named Rob the message's
// owner, because its exception for a teammate's package covering the message reads reply drafts only, never a follow-ups-only
// package. The package that covered the message (no reply to send, 3 follow-up steps, signed by Nayan, `go_by` Nayan) was
// Nayan's to approve, but the bridge counted the message as Rob's own reply clock, so his thread pinned, the client stood on
// his Needs-you list, and its kickoff showed him a card he could press.
//
// The rule (global CLAUDE.md, Rob 2026-11-11): the team never routes a send, a quote or an invoice to Rob; he is flagged
// only for a problem. Follow-up steps are client sends, and their go is the chase owner's (`client-reply-prep`
// followup-cadence §1, "Whose chase it is"). So the message a teammate's package covers is the teammate's to answer, with
// their go, and Rob sees it under With a teammate. What still reaches him: a teammate's ask about the client, a task of his,
// and a client message newer than what the package covers.
//
// Pure functions over a made-up feed; every client, address and id is made up.

import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'

import { buildLists, pinsFor, withTeammate } from './queue'
import type { Feed, FeedAsk, FeedMail, FeedProject, FeedTicket, QueueItem } from './queue'
import { needsYouSet } from './you'

const H = 3_600_000
/** Mon 2026-11-30, 7:40 PM in New York (EST): nine hours after the client's message. */
const NOW = Date.parse('2026-11-30T19:40:00-05:00')
const iso = (t: number) => new Date(t).toISOString()
const ROB = 'owner@example.com'
const NAYAN = 'nayan@example.com'
const ASIF = 'asif@example.com'
const PID = 'f0000001-0000-4000-8000-000000000001'
const GO = 'a0000301-0000-4000-8000-000000000301'
/** The client's message: 10:50 AM, a reply due 24 business hours later (Tue 10:50 AM). */
const RECEIVED = Date.parse('2026-11-30T10:50:13-05:00')
/** The first follow-up step's window: Wed 10:30 AM. */
const FIRST = Date.parse('2026-12-02T10:30:00-05:00')

const message = (over: Partial<FeedMail> = {}): FeedMail => ({
  message_id_key: 'm1', received_at: iso(RECEIVED), sender: 'Pat Client <pat@client.example>', subject: 'Re: Your first 50 records', snippet: 'I did, thanks!',
  project_id: PID, project_name: 'Pat Client', reply_status: 'unanswered', reply_due_at: iso(RECEIVED + 24 * H),
  // OW's rule 2: a message sent to the founder on his own feed is named his
  project_owner_email: ROB, ...over,
})
/** The project row with a follow-ups-only package of 3 steps that covers the message, waiting for `by`'s go. */
const project = (by: string | null, over: Partial<NonNullable<FeedProject['followups']>> = {}): FeedProject => ({
  project_id: PID, name: 'Pat Client',
  followups: { active: 0, next_at: null, next_kind: null, awaiting_go: 3, go_package_id: GO, go_first_at: iso(FIRST), go_first_kind: 'client_email', go_by: by, go_covers_through: iso(RECEIVED), go_steps: 3, ...over },
})
const feed = (member: string, role: string, over: Partial<Feed> = {}): Feed => ({ member, role, mail: [message()], drafts: [], tickets: {}, threads: [], projects: [project(NAYAN)], ...over })

/** Where the client is for this viewer: the Needs-you list (`queue`), With a teammate, or nowhere. */
function placed(f: Feed): { where: 'queue' | 'teammate' | 'none'; it: QueueItem | undefined } {
  const l = buildLists(f, NOW)
  const q = l.queue.find(i => i.projectId === PID)
  if (q) return { where: 'queue', it: q }
  const t = l.teammate.find(i => i.projectId === PID)
  return t ? { where: 'teammate', it: t } : { where: 'none', it: undefined }
}
/** Whether Needs you lists the client (0.7.81: exactly what pins, R1's own test with no pin report). */
const onNeedsYou = (f: Feed): boolean => needsYouSet(buildLists(f, NOW).queue, null, NOW).has(PID)

describe('0.7.97: a package whose only pending item is a teammate\'s go is theirs, never the founder\'s', () => {
  test('the founder: a client message a teammate\'s follow-ups package covers is under With a teammate, never pinned, never on Needs you', () => {
    const f = feed(ROB, 'founder')
    const { where, it } = placed(f)
    expect(where).toBe('teammate')
    if (!it) throw new Error('not listed')
    expect(it.theirs).toBe('Nayan')
    expect(withTeammate(it)).toBe(true)
    expect(pinsFor(it, NOW)).toBe(false)
    expect(it.own).toBe(Infinity)
    expect(it.go?.mine).toBe(false)
    expect(onNeedsYou(f)).toBe(false)
  })

  test('the teammate whose go it is: on their Needs-you list and pinned at once, whoever OW names the message\'s owner', () => {
    // the founder named the owner (rule 2): the message is not counted for Nayan, the go alone lists the client
    const named = feed(NAYAN, 'builder')
    const a = placed(named)
    expect(a.where).toBe('queue')
    expect(a.it?.go?.mine).toBe(true)
    expect(a.it && pinsFor(a.it, NOW)).toBe(true)
    expect(onNeedsYou(named)).toBe(true)
    // Nayan owns the client: the message is counted for him too, and the client is still his, pinned
    const owns = feed(NAYAN, 'builder', { mail: [message({ project_owner_email: NAYAN })] })
    const b = placed(owns)
    expect(b.where).toBe('queue')
    expect(b.it?.messages).toBe(1)
    expect(b.it && pinsFor(b.it, NOW)).toBe(true)
    expect(onNeedsYou(owns)).toBe(true)
  })

  test('another teammate who owns the client: the covered message is the go-holder\'s, not theirs to answer', () => {
    const f = feed(ASIF, 'builder', { mail: [message({ project_owner_email: ASIF })] })
    const { where, it } = placed(f)
    expect(where).toBe('teammate')
    expect(it?.theirs).toBe('Nayan')
    expect(it && pinsFor(it, NOW)).toBe(false)
    expect(onNeedsYou(f)).toBe(false)
  })

  test('a problem still reaches the founder: the teammate asks him about the client', () => {
    const ask: FeedAsk = {
      ask_id: 'b0000401-0000-4000-8000-000000000401', project_id: PID, project_name: 'Pat Client', asker_name: 'Nayan', asker_email: NAYAN, asked_email: ROB,
      asked_at: iso(NOW - H), due_at: null,
    }
    const f = feed(ROB, 'founder', { asks: [ask] })
    const { where, it } = placed(f)
    expect(where).toBe('queue')
    expect(it && pinsFor(it, NOW)).toBe(true)
    expect(onNeedsYou(f)).toBe(true)
    // pinned for the ask, whose clock runs 24 business hours from when it was asked: never for the client's reply
    expect(it?.own).toBe(Date.parse('2026-12-01T18:40:00-05:00'))
  })

  test('the founder\'s own work on the client keeps it his, but the covered message never adds a reply clock', () => {
    const ticket: FeedTicket = {
      ticket_id: 'c0000501-0000-4000-8000-000000000501', project_id: PID, project_name: 'Pat Client', title: 'Send the sample list', due_at: iso(NOW + 72 * H),
      due_source: 'commitment', assignee_email: ROB,
    }
    const f = feed(ROB, 'founder', { tickets: { due_soon: [ticket] } })
    const { where, it } = placed(f)
    expect(where).toBe('queue')
    // his ticket's own clock, not the reply's (due Tue 10:50 AM, within 24 business hours)
    expect(it && pinsFor(it, NOW)).toBe(false)
    expect(onNeedsYou(f)).toBe(false)
  })

  test('unchanged: a message newer than what the package covers is the founder\'s reply, and pins', () => {
    const later = RECEIVED + 2 * H
    const f = feed(ROB, 'founder', { mail: [message(), message({ message_id_key: 'm2', received_at: iso(later), reply_due_at: iso(later + 24 * H) })] })
    const { where, it } = placed(f)
    expect(where).toBe('queue')
    expect(it && pinsFor(it, NOW)).toBe(true)
    expect(onNeedsYou(f)).toBe(true)
  })

  test('unchanged: with no named teammate (go_by null) the go is the founder\'s own, and pins', () => {
    const f = feed(ROB, 'founder', { projects: [project(null)] })
    const { where, it } = placed(f)
    expect(where).toBe('queue')
    expect(it?.go?.mine).toBe(true)
    expect(it && pinsFor(it, NOW)).toBe(true)
  })
})
