// (0.7.73) The You section's client rows and the band's "next" (you.ts): what is needed, by when in business days, why, the pin, and the
// order. Pure functions over made-up items; every client is made up.

import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import type { QueueItem } from './queue'
import { YOU_DETAIL_MAX, agoWords, subjectOf, withWaits, youAsk, youClock, youDetails, youPage, youPin, youRow, youRows } from './you'

// Tuesday 2026-11-24, 10 AM in New York
const NOW = Date.parse('2026-11-24T15:00:00Z')
const H = 3600_000
const P = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`

/** An item as the sync builds one, with nothing on it but what a test sets. */
const item = (over: Partial<QueueItem> & { client: string }): QueueItem => ({
  projectId: P(1),
  projectName: over.client,
  dueAt: Infinity,
  kind: 'task',
  messages: 0,
  tasks: 0,
  packageId: null,
  coversThrough: null,
  packageUpdatedAt: null,
  flagged: false,
  mail: [],
  taskTitles: [],
  open: null,
  ok: null,
  newest: { mail: 0, pkg: 0, task: 0 },
  ...over,
})
const mail = (sender: string, subject: string, at = '2026-11-24T13:00:00Z') => ({ at, sender, subject, snippet: '' })

describe('0.7.73: what is needed, from the item itself', () => {
  test('a reply package ready for the go: approve the reply, to the newest sender, about their subject', () => {
    const it = item({ client: 'Pivotal Hire', kind: 'ready', packageId: 'pkg', messages: 2, mail: [mail('Cole Hill <cole@pivotal.example>', 'Re: Invite failures', '2026-11-24T14:00:00Z'), mail('amy@pivotal.example', 'Older', '2026-11-23T14:00:00Z')] })
    expect(youAsk(it, NOW)).toEqual({ ask: 'approve the reply to Cole Hill about "Invite failures"', from: 'package' })
  })

  test('a package with no client message: the package itself', () => {
    expect(youAsk(item({ client: 'Keystone Group', kind: 'ready', packageId: 'pkg' }), NOW)).toEqual({ ask: "approve Keystone Group's reply package", from: 'package' })
  })

  test('a client message with no package yet: answer them, and how many more', () => {
    const it = item({ client: 'Acme Roofing', kind: 'reply', messages: 3, mail: [mail('jo.smith@acme.example', 'Fwd: Quote for the roof')] })
    expect(youAsk(it, NOW)).toEqual({ ask: 'answer Jo Smith about "Quote for the roof" (+2 more)', from: 'mail' })
  })

  test('a draft the person holds and has not sent', () => {
    const it = item({ client: 'Bolt Staffing', kind: 'reply', messages: 1, mail: [mail('Sam', 'Hours')], open: { id: 'o', state: 'held_by_me', by: '', at: null, unsent: 2, newer: 0 } })
    expect(youAsk(it, NOW)).toEqual({ ask: 'send your draft to Sam about "Hours" (2 left)', from: 'draft' })
  })

  test("the founder's OK, and who sends it", () => {
    const it = item({ client: 'Cedar Dental', kind: 'ok', packageId: 'pkg', messages: 1, mail: [mail('Dr Lee', 'Schedule')], ok: { sends: 'Asif' } })
    expect(youAsk(it, NOW)).toEqual({ ask: 'give your OK on the reply to Dr Lee about "Schedule" (Asif sends it)', from: 'ok' })
  })

  test("a teammate's internal ask, with its words", () => {
    const it = item({ client: 'Delta Law', kind: 'ask', asks: [{ id: 'a', asker: 'Asif', askedAt: NOW - H, dueAt: NOW + H, snippet: 'Can we move the call to Thursday?', hasDraft: false, link: '', draftSha: null }] })
    // the words are kept to letters, digits and plain punctuation (`cleanText`), as every text from the feed is
    expect(youAsk(it, NOW)).toEqual({ ask: 'answer Asif\'s ask: "Can we move the call to Thursday"', from: 'ask' })
  })

  test('an ETA owed, an owner to give, and a follow-up go', () => {
    expect(youAsk(item({ client: 'E', tasks: 1, etaAsks: [{ id: 'e', title: 'Inbound lead router', neededBy: NOW + H }] }), NOW)).toEqual({ ask: 'give an ETA for "Inbound lead router"', from: 'eta' })
    expect(youAsk(item({ client: 'F', tasks: 2, assignAsks: [{ id: 'f', title: 'Voice AI build', assignBy: NOW }, { id: 'g', title: 'KB', assignBy: NOW }] }), NOW)).toEqual({ ask: 'assign an owner to "Voice AI build" (+1 more)', from: 'owner' })
    const go = item({ client: 'G', kind: 'go', go: { packageId: P(9), steps: 3, firstAt: null, firstKind: 'client_sms', by: 'me', mine: true } })
    expect(youAsk(go, NOW)).toEqual({ ask: 'give your go on 3 follow-ups (first text)', from: 'go' })
  })

  test('a dated ticket: deliver it; past its start-by with the work not started: start it', () => {
    const it = item({ client: 'Hub Co', tasks: 1, taskTitles: ['Inbound lead router and assignment rules'], dueAt: NOW + 30 * H })
    expect(youAsk(it, NOW)).toEqual({ ask: 'deliver "Inbound lead router and assignment rules"', from: 'task' })
    expect(youAsk({ ...it, startBy: NOW - H }, NOW).ask).toBe('start "Inbound lead router and assignment rules"')
  })

  test('(0.7.123) a booked call: prep for it, never deliver it', () => {
    const it = item({ client: 'Walnut Law', tasks: 2, taskTitles: ['Upcoming booking: first meeting with Robin Taylor (HighLevel directory)', 'Upcoming booking: second meeting with Robin Taylor'], dueAt: NOW + 30 * H })
    expect(youAsk(it, NOW)).toEqual({ ask: 'prep for your first meeting with Robin Taylor (HighLevel directory) (+1 more)', from: 'task' })
    expect(youAsk({ ...it, taskTitles: ['Upcoming booking: first meeting with Robin Taylor', 'Send the plan'] }, NOW).ask).toBe('deliver "Upcoming booking first meeting with Robin Taylor" (+1 more)') // a booking beside other work: as any ticket
  })

  test('what the server found still open after our reply comes first', () => {
    const it = item({ client: 'Pivotal Hire', kind: 'ready', packageId: 'pkg' })
    expect(youAsk(it, NOW, ['the invite link for Cole', 'the price'])).toEqual({ ask: 'finish what your reply to Pivotal Hire left open: the invite link for Cole (+1 more)', from: 'open' })
  })

  test('nothing on the item names a specific ask: said so, as `none`', () => {
    expect(youAsk(item({ client: 'Quiet Co' }), NOW).from).toBe('none')
  })

  test('subjects lose their Re: and Fwd: and are cut to 60 characters', () => {
    expect(subjectOf('RE: Fwd: re: Invite failures')).toBe('Invite failures')
    expect([...subjectOf(`Re: ${'x'.repeat(90)}`)].length).toBeLessThanOrEqual(60)
  })
})

describe('0.7.73: by when, in business days', () => {
  test('due later today: the clock; a client date past: how late, and when it was due', () => {
    expect(youClock(item({ client: 'A', dueAt: Date.parse('2026-11-24T20:45:00Z') }), NOW)).toMatchObject({ clock: 'soon', when: 'due 3:45 PM', short: 'due 3:45 PM' })
    const late = youClock(item({ client: 'B', dueAt: Date.parse('2026-11-23T15:00:00Z') }), NOW)
    expect(late).toMatchObject({ clock: 'late', short: '1d late' })
    expect(late.when).toBe('1d late, due Mon 10 AM')
  })

  test('the weekend does not count: due Friday 10 AM reads 2d late on Tuesday 10 AM', () => {
    expect(youClock(item({ client: 'C', dueAt: Date.parse('2026-11-20T15:00:00Z') }), NOW).short).toBe('2d late')
  })

  test('⛔ a team clock past due reads behind, never late, with the client date after it', () => {
    const it = item({ client: 'D', dueAt: NOW - 2 * H, internalDue: NOW - 2 * H, clientDue: Date.parse('2026-11-26T20:00:00Z') })
    const c = youClock(it, NOW)
    expect(c.clock).toBe('behind')
    expect(c.when).toBe('behind since 8 AM, due Thu 3 PM')
    expect(c.short).toBe('behind')
  })

  test('nothing dated: no due date, ordered last', () => {
    expect(youClock(item({ client: 'E' }), NOW)).toMatchObject({ clock: 'none', when: 'no due date', at: Infinity })
  })
})

describe('0.7.73: the pin, and why', () => {
  test('pinned; needs a pin, with the pane\'s own words; not on the pin report: no pin needed yet', () => {
    expect(youPin({ pinned: true })).toEqual({ pin: 'pinned' })
    expect(youPin({ pinned: false, why: 'person_unpinned' })).toEqual({ pin: 'needs_pin', pinWhy: 'you unpinned it' })
    expect(youPin(undefined)).toEqual({ pin: 'later' })
  })

  test('why: the clock and what is waiting, and a thread\'s mm waiting question', () => {
    const it = item({ client: 'Pivotal Hire', kind: 'ready', packageId: 'pkg', messages: 1, mail: [mail('Cole', 'Invite failures')], dueAt: Date.parse('2026-11-24T20:45:00Z') })
    const r = youRow(it, NOW, { pin: { pinned: true }, waiting: 'Send the reply now?', target: 'local_x' })
    expect(r).toMatchObject({ client: 'Pivotal Hire', ask: 'approve the reply to Cole about "Invite failures"', when: 'due 3:45 PM', pin: 'pinned', target: 'local_x' })
    expect(r.why).toBe('due within 24 business hours · reply ready for your go · waiting on you: Send the reply now')
  })
})

describe('0.7.155: a question whose thread is not in this app (withWaits)', () => {
  const ask = { sid: 'local_there', client: 'Cedar Dental', question: 'Send the recap to Kim?', type: 'send' }

  test('a row of its own: it needs a pin, says where its thread is, and opens nothing', () => {
    const [row] = withWaits([], [{ ...ask, where: 'on another computer' }])
    expect([row?.ask, row?.pin, row?.pinWhy, row?.target]).toEqual(['answer: Send the recap to Kim?', 'needs_pin', 'its thread is on another computer', undefined])
    // one whose thread is here is pinned, and opens it
    const [here] = withWaits([], [ask])
    expect([here?.pin, here?.target]).toEqual(['pinned', 'local_there'])
  })

  test('beside the client\'s own row: the row says where, and never opens a thread this app does not have', () => {
    const rows = youRows([item({ client: 'Cedar Dental', tasks: 1, taskTitles: ['Fix the form'], dueAt: NOW + 3 * H })], NOW, {})
    const [row] = withWaits(rows, [{ ...ask, projectId: P(1), where: 'on another computer' }])
    expect(row?.why).toContain('waiting on you (on another computer): Send the recap to Kim?')
    expect(row?.target).toBeUndefined()
  })
})

describe('0.7.73: the order, and the band\'s next', () => {
  const rows = youRows(
    [
      item({ projectId: P(1), client: 'Soon Co', dueAt: Date.parse('2026-11-24T20:45:00Z'), kind: 'ready', packageId: 'pkg' }),
      item({ projectId: P(2), client: 'Later Co', dueAt: Date.parse('2026-11-27T20:00:00Z'), tasks: 1, taskTitles: ['Build it'] }),
      item({ projectId: P(3), client: 'Late Co', dueAt: Date.parse('2026-11-23T15:00:00Z'), kind: 'reply', messages: 1, mail: [mail('Kim', 'Help')] }),
      item({ projectId: P(4), client: 'Latest Co', dueAt: Date.parse('2026-11-19T15:00:00Z'), kind: 'reply', messages: 1, mail: [mail('Lee', 'Again')] }),
      item({ projectId: P(5), client: 'Undated Co', asks: [{ id: 'a', asker: 'Asif', askedAt: NOW, dueAt: Infinity, snippet: 'ok?', hasDraft: false, link: '', draftSha: null }], kind: 'ask' }),
      item({ projectId: P(6), client: 'Behind Co', dueAt: NOW - H, internalDue: NOW - H, clientDue: Date.parse('2026-11-30T15:00:00Z'), tasks: 1, taskTitles: ['Wire it'] }),
    ],
    NOW,
    { pins: { [P(4)]: { pinned: true }, [P(3)]: { pinned: false, why: 'unseen' } }, targets: { [P(4)]: 'local_latest' } },
  )

  test('late first, the most overdue first; then by deadline (a passed team clock before any ahead); nothing dated last', () => {
    expect(rows.map(r => r.client)).toEqual(['Latest Co', 'Late Co', 'Behind Co', 'Soon Co', 'Later Co', 'Undated Co'])
    expect(rows.map(r => r.pin)).toEqual(['pinned', 'needs_pin', 'later', 'later', 'later', 'later'])
  })

})

describe('0.7.73 (Rob 2026-11-25: "more specific client task details" than the thread name): the lines under a row', () => {
  const zach = { at: '2026-11-24T14:00:00Z', sender: 'Cole Hill <cole@pivotal.example>', subject: 'Re: Invite failures', snippet: 'The invites bounce when a second user is added.' }

  test('the newest message (who, how long ago, its first words, how many) and the ready package (what mail it covers)', () => {
    const it = item({ client: 'Pivotal Hire', kind: 'ready', packageId: 'pkg', coversThrough: '2026-11-24T14:30:00Z', messages: 2, mail: [zach, mail('amy@pivotal.example', 'Older', '2026-11-23T14:00:00Z')] })
    expect(youDetails(it, NOW, 'package')).toEqual(['Cole Hill wrote 1h ago: "The invites bounce when a second user is added." (2 messages)', 'Reply package: ready, covers mail through 9:30 AM'])
    // and on the row itself
    expect(youRow(it, NOW).details).toEqual(youDetails(it, NOW, 'package'))
  })

  test('a message with no words in the feed: its subject; a long one is cut with an ellipsis', () => {
    expect(youDetails(item({ client: 'Acme Roofing', kind: 'reply', messages: 1, mail: [mail('jo.smith@acme.example', 'Fwd: Quote for the roof')] }), NOW, 'mail')).toEqual(['Jo Smith wrote 2h ago: "Quote for the roof"'])
    const long = { ...zach, snippet: 'word '.repeat(40) }
    const [line] = youDetails(item({ client: 'Pivotal Hire', kind: 'reply', messages: 1, mail: [long] }), NOW, 'mail')
    expect(line).toEndWith('…"')
    expect([...(line ?? '')].length).toBeLessThan(130)
  })

  test('a package someone holds: who, the drafts not sent, and what came after it', () => {
    const it = item({ client: 'Bolt Staffing', kind: 'reply', open: { id: 'o', state: 'held_by_other', by: 'Asif', at: null, unsent: 2, newer: 1 } })
    expect(youDetails(it, NOW, 'none')).toEqual(['Reply package: Asif holds it · 2 drafts not sent · 1 message came after it'])
  })

  test('the tickets the head does not name, two at most, and how many more', () => {
    const it = item({ client: 'Cedar Dental', taskTitles: ['Send the intake form', 'Fix the router', 'Book the call', 'Order the scanner'] })
    expect(youDetails(it, NOW, 'task')).toEqual(['Tickets: "Fix the router", "Book the call" (+1 more)'])
    expect(youDetails(item({ client: 'Cedar Dental', taskTitles: ['Send the intake form'] }), NOW, 'task')).toEqual([])
    expect(youDetails(item({ client: 'Cedar Dental', taskTitles: ['Send the intake form'] }), NOW, 'mail')).toEqual(['Ticket: "Send the intake form"'])
  })

  test("a teammate's ask the head does not carry", () => {
    const ask = (id: string, snippet: string) => ({ id, asker: 'Asif', askedAt: NOW - H, dueAt: NOW + H, snippet, hasDraft: false, link: '', draftSha: null })
    const it = item({ client: 'Delta Law', kind: 'ask', asks: [ask('a', 'Can we move the call?'), ask('b', 'Is the quote signed?')] })
    // the head names the first ask: the next one here, with its question mark
    expect(youDetails(it, NOW, 'ask')).toEqual(['Asif asks: "Is the quote signed?"'])
    expect(youDetails(it, NOW, 'mail')).toEqual(['Asif asks: "Can we move the call?" (+1 more)'])
  })

  test('the hours: needed against paid a day, logged today, the date; or how far past it', () => {
    const date = Date.parse('2026-11-25T22:00:00Z')
    expect(youDetails(item({ client: 'Echo Labs', pace: { state: 'behind', need: 2.5, paid: 2, logged: 1.25, short: 0, date } }), NOW, 'pace')).toEqual(['Hours: needs 2.5 h a day, 2 paid · 1.3 h logged today · due Wed 5 PM'])
    expect(youDetails(item({ client: 'Echo Labs', pace: { state: 'behind', need: 2.5, paid: 2, logged: null, short: 0, date } }), NOW, 'pace')).toEqual(['Hours: needs 2.5 h a day, 2 paid · due Wed 5 PM'])
    expect(youDetails(item({ client: 'Echo Labs', pace: { state: 'late', need: 0, paid: 2, logged: null, short: 3, date: Date.parse('2026-11-23T22:00:00Z') } }), NOW, 'pace')[0]).toStartWith('Hours: 3 h of quoted work past ')
  })

  test(`at most ${YOU_DETAIL_MAX} lines, in order: message, package, ask, tickets, hours`, () => {
    const it = item({
      client: 'Pivotal Hire', kind: 'reply', messages: 1, mail: [zach], taskTitles: ['Fix the router'],
      open: { id: 'o', state: 'held_by_me', by: '', at: null, unsent: 1, newer: 0 },
      asks: [{ id: 'a', asker: 'Asif', askedAt: NOW - H, dueAt: NOW + H, snippet: 'Ping me', hasDraft: false, link: '', draftSha: null }],
      pace: { state: 'behind', need: 2.5, paid: 2, logged: 1, short: 0, date: NOW + 24 * H },
    })
    const lines = youDetails(it, NOW, 'mail')
    expect(lines).toHaveLength(YOU_DETAIL_MAX)
    expect(lines.map(l => l.split(/[: ]/)[0])).toEqual(['Cole', 'Reply', 'Asif'])
  })

  test('(0.7.77) a row whose head already says to send the draft does not say it again: only what came after the package', () => {
    const open = (newer: number) => item({ client: 'Bolt Staffing', kind: 'reply', open: { id: 'o', state: 'held_by_me', by: '', at: null, unsent: 2, newer } })
    expect(youDetails(open(0), NOW, 'draft')).toEqual([])
    expect(youDetails(open(1), NOW, 'draft')).toEqual(['Reply package: 1 message came after it'])
    // any other head: who holds it and the drafts not sent, as before
    expect(youDetails(open(1), NOW, 'mail')).toEqual(['Reply package: you hold it · 2 drafts not sent · 1 message came after it'])
  })

  test('how fresh, in real time', () => {
    expect([agoWords(NOW - 30_000, NOW), agoWords(NOW - 25 * 60_000, NOW), agoWords(NOW - 3 * H, NOW), agoWords(NOW - 72 * H, NOW)]).toEqual(['just now', '25m ago', '3h ago', '3d ago'])
  })
})

describe('0.7.77 (Rob 2026-11-25: "I think we need some more detail"): Details, the client\'s whole part under its row', () => {
  test('first when we last wrote to the client (or that nothing we sent is in the feed), the package and the hours, then the client\'s part', () => {
    const it = item({
      client: 'Pivotal Hire', kind: 'reply', messages: 1, mail: [{ at: '2026-11-24T14:00:00Z', sender: 'Cole Hill <cole@pivotal.example>', subject: 'Re: Invite failures', snippet: 'The invites bounce.' }],
      open: { id: 'o', state: 'held_by_other', by: 'Asif', at: null, unsent: 2, newer: 1 },
      pace: { state: 'behind', need: 2.5, paid: 2, logged: null, short: 0, date: Date.parse('2026-11-25T22:00:00Z') },
      lastOut: NOW - 26 * H,
    })
    const lines = youPage(it, NOW).split('\n')
    expect(lines.slice(0, 3)).toEqual([
      '- We last wrote to Pivotal Hire 26h ago (Mon 8 AM).',
      '- Reply package: Asif holds it · 2 drafts not sent · 1 message came after it',
      '- Hours: needs 2.5 h a day, 2 paid · due Wed 5 PM',
    ])
    // then a blank line and the client's own part, as its thread's pane draws it: the message is in it
    expect(lines[3]).toBe('')
    expect(lines.slice(4).join('\n')).toContain('The invites bounce.')
    // and on the row itself
    expect(youRow(it, NOW).page).toBe(youPage(it, NOW))
  })

  test('nothing we sent is in the feed: it says so; no package and no hours, no line for them', () => {
    const lines = youPage(item({ client: 'Cedar Dental', taskTitles: ['Send the intake form'] }), NOW).split('\n')
    expect(lines[0]).toBe('- Nothing we sent to Cedar Dental is in the feed.')
    expect(lines.filter(l => /^- (Reply package|Hours):/.test(l))).toEqual([])
  })
})

