// (0.7.141) The new-scope stop: how the bridge reads OW's `tickets.scope_stops`, which stops pin, and how a stop reads.
//
// Rob, 2026-12-15 (approved "I agree with your recommendations"): "It's the team member who needs to be stopped ... If work matches
// no quote line, it's the team member who needs to be alerted. Work doesn't start until after the client has approved the new
// scope, right?" Every client, person and ticket below is made up.

import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import {
  STOP_ANSWER_WORDS, STOPS_KEPT_MS, keptStops, namingStop, proposeStop, scopeStopsOf, stopDay, stopHours, stopNoteKey, stopNoteText, stopOursArgs, stopPins,
  stopTitle, stopWhy, stopsFresh, storedStops,
} from './scope-stops'
import type { ScopeStop } from './scope-stops'
import { buildQueue, clientInTitle, ownPins, pinReason, rowLine, statusOf, THREAD_TITLE_MAX, threadTitleShort, titleFor } from './queue'
import type { Feed } from './queue'

const MIN = 60_000
const HOUR = 60 * MIN
// Tuesday 2026-12-15, 2:00 PM Eastern
const NOW = Date.parse('2026-12-15T19:00:00Z')
const iso = (t: number) => new Date(t).toISOString()
const ME = 'builder-a@example.com'
const MATE = 'builder-b@example.com'
const OWNER = 'owner@example.com'
const ACME = '11111111-1111-4111-8111-111111111111'
const T1 = '5c000000-0000-4000-8000-000000000001'
const T2 = '5c000000-0000-4000-8000-000000000002'
const T3 = '5c000000-0000-4000-8000-000000000003'
const BUILD = '7a000000-0000-4000-8000-000000000001'

/** One row of the feed's `tickets.scope_stops`, as OW would send it (spec A3). */
const noLine = (s: Record<string, unknown> = {}, over: Record<string, unknown> = {}) => ({
  ticket_id: T1, project_id: ACME, project_name: 'Acme Roofing — Pat', title: 'Stop: 8.1 h on Acme Roofing matches no quote line',
  assignee_email: ME, assignee_name: 'Builder A', owner_email: OWNER, mine: true,
  scope_stop: {
    v: 1, reason: 'no_line', member_email: ME, owner_email: OWNER, hours: 8.1, team_hours: 10.25, told_hours: null, budget_hours: null, logged_hours: null,
    line_id: null, line_key: null, line_title: null, since_day: '2026-12-08', not_now_hours: 0, pins: true, pin_since: iso(NOW - 2 * HOUR), answer: null,
    updated_at: iso(NOW - HOUR), ...s,
  },
  ...over,
})
const lineOver = (s: Record<string, unknown> = {}, over: Record<string, unknown> = {}) =>
  noLine(
    { reason: 'line_over', hours: 1.5, team_hours: 7.5, told_hours: 4, budget_hours: 5, logged_hours: 7.5, line_id: '9d000000-0000-4000-8000-000000000001', line_key: 'L-ABC123', line_title: 'Intake form', ...s },
    { ticket_id: T2, title: 'Stop: "Intake form" is at 7.5 h; the client was told 4 h', ...over },
  )
const one = (r: unknown, viewer = ME): ScopeStop => {
  const got = scopeStopsOf([r], viewer)
  expect(got.length).toBe(1)
  return got[0] as ScopeStop
}
const feedWith = (stops: unknown[], over: Partial<Feed> = {}): Feed => ({ member: ME, role: 'builder', drafts: [], mail: [], tickets: { scope_stops: stops }, ...over }) as Feed
const acme = (f: Feed, now = NOW) => buildQueue(f, now).find(i => i.projectId === ACME)

describe('0.7.141: reading tickets.scope_stops (spec B1)', () => {
  test('a stop of the viewer\'s is read whole', () => {
    const s = one(noLine())
    expect(s).toEqual({
      ticketId: T1, projectId: ACME, projectName: 'Acme Roofing — Pat', title: 'Stop 8.1 h on Acme Roofing matches no quote line', mine: true, assignee: ME, assigneeName: 'Builder A',
      reason: 'no_line', hours: 8.1, toldHours: null, budgetHours: null, loggedHours: null, lineKey: null, lineTitle: null, sinceDay: '2026-12-08', pins: true,
      pinSince: NOW - 2 * HOUR, answer: null,
    })
    const o = one(lineOver())
    expect([o.reason, o.toldHours, o.budgetHours, o.loggedHours, o.lineKey, o.lineTitle]).toEqual(['line_over', 4, 5, 7.5, 'L-ABC123', 'Intake form'])
  })

  test('damaged rows are dropped: no uuid ids, no project name, not v1, no hours, a line_over with no told size', () => {
    expect(scopeStopsOf([noLine({}, { ticket_id: 'T1' })], ME)).toEqual([])
    expect(scopeStopsOf([noLine({}, { project_id: 'acme' })], ME)).toEqual([])
    expect(scopeStopsOf([noLine({}, { project_name: '   ' })], ME)).toEqual([])
    expect(scopeStopsOf([noLine({ v: 2 })], ME)).toEqual([])
    expect(scopeStopsOf([noLine({ hours: 'lots' })], ME)).toEqual([])
    expect(scopeStopsOf([noLine({ reason: 'overage' })], ME)).toEqual([])
    expect(scopeStopsOf([lineOver({ told_hours: null })], ME)).toEqual([])
    expect(scopeStopsOf([noLine({ pin_since: null, updated_at: null })], ME)).toEqual([])
    // one of the viewer's that neither pins nor has an answer (OW pins every stop with none)
    expect(scopeStopsOf([noLine({ pins: false })], ME)).toEqual([])
    expect(scopeStopsOf('nope', ME)).toEqual([])
    expect(scopeStopsOf([noLine()], '')).toEqual([])
  })

  test('⛔ mine only when the assignee is the viewer; the owner\'s view must say mine: false and name the viewer as owner', () => {
    // assigned to the viewer but sent as not theirs: dropped
    expect(scopeStopsOf([noLine({}, { mine: false })], ME)).toEqual([])
    // a teammate's stop sent as the viewer's own: dropped
    expect(scopeStopsOf([noLine({ member_email: MATE }, { assignee_email: MATE, mine: true })], OWNER)).toEqual([])
    // a teammate's stop on a client the viewer does not own: dropped
    expect(scopeStopsOf([noLine({ member_email: MATE, owner_email: 'someone@example.com' }, { assignee_email: MATE, owner_email: 'someone@example.com', mine: false })], OWNER)).toEqual([])
    // the owner's view, as it should come
    const s = one(noLine({ member_email: MATE }, { assignee_email: MATE, assignee_name: 'Builder B', mine: false }), OWNER)
    expect([s.mine, s.assignee, s.assigneeName]).toEqual([false, MATE, 'Builder B'])
    // case does not matter
    expect(one(noLine(), 'Builder-A@Example.com').mine).toBe(true)
  })

  test('the stored copy is read as data: only what scopeStopsOf could have made', () => {
    const s = one(noLine())
    expect(storedStops([s, { ...s, reason: 'other' }, { ...s, pinSince: null }, null])).toEqual([s])
    expect(storedStops('x')).toEqual([])
  })

  test('which stop names the client, which `mm propose` answers, and when the client counts as new', () => {
    const answered = one(lineOver({ pins: false, answer: { kind: 'ours', why: 'still the form', at: iso(NOW - HOUR) } }))
    const pinning = one(noLine())
    const theirs = one(noLine({ member_email: MATE }, { ticket_id: T3, assignee_email: MATE, mine: false }), OWNER)
    expect(namingStop([answered, pinning])?.ticketId).toBe(T1)
    expect(namingStop([answered])?.ticketId).toBe(T2)
    expect(namingStop([theirs])?.ticketId).toBe(T3)
    expect(namingStop([])).toBe(null)
    expect(proposeStop([answered, pinning])?.ticketId).toBe(T1)
    expect(proposeStop([answered])?.ticketId).toBe(T2)
    expect(proposeStop([theirs])).toBe(null)
    expect(stopsFresh([answered, pinning])).toBe(NOW - 2 * HOUR)
    expect(Number.isNaN(stopsFresh([answered]))).toBe(true)
    expect(stopNoteKey(pinning)).toBe(`${T1}|${NOW - 2 * HOUR}`)
  })

  test('⛔ absent means not known: the last rows stand in for 24 business hours, for the same member only', () => {
    const rows = [noLine()]
    const kept = { at: NOW - 2 * HOUR, member: ME, rows }
    expect(keptStops(kept, ME, NOW)).toEqual(rows)
    expect(keptStops(kept, 'BUILDER-A@example.com', NOW)).toEqual(rows)
    expect(keptStops(kept, MATE, NOW)).toBe(null)
    expect(keptStops({ ...kept, at: NOW + MIN }, ME, NOW)).toBe(null)
    expect(keptStops(undefined, ME, NOW)).toBe(null)
    // Fri 2026-12-11 2 PM ET to Tue 2 PM ET is 48 business hours: past it
    expect(keptStops({ ...kept, at: Date.parse('2026-12-11T19:00:00Z') }, ME, NOW)).toBe(null)
    // Mon 2026-12-14 3 PM ET: 23 business hours back, kept
    expect(keptStops({ ...kept, at: Date.parse('2026-12-14T20:00:00Z') }, ME, NOW)).toEqual(rows)
    expect(STOPS_KEPT_MS).toBe(24 * HOUR)
  })
})

describe('0.7.141: how a stop reads (spec A6 format, B2, B3, verbatim)', () => {
  test('hours to 2 dp with trailing zeros dropped, and the day as Tue Dec 15', () => {
    expect([stopHours(8.1), stopHours(2), stopHours(0.75), stopHours(2.3333), stopHours(10.005)]).toEqual(['8.1', '2', '0.75', '2.33', '10.01'])
    expect(stopDay('2026-12-15')).toBe('Tue Dec 15')
    expect(stopDay('2026-12-08')).toBe('Tue Dec 8')
    expect(stopDay('soon')).toBe('')
  })

  test('the thread\'s name and the pane\'s row', () => {
    expect(stopTitle(one(noLine()), 'Acme Roofing', THREAD_TITLE_MAX)).toBe('🛑 Acme Roofing · stop · 8.1 h on no quote line')
    expect(stopTitle(one(lineOver()), 'Acme Roofing', THREAD_TITLE_MAX)).toBe('🛑 Acme Roofing · stop · Intake form at 7.5 of 4 h')
    expect(stopTitle(one(lineOver({ pins: false, answer: { kind: 'ours' } })), 'Acme Roofing', THREAD_TITLE_MAX)).toBe('🛑 Acme Roofing · stop answered · Intake form at 7.5 of 4 h')
    expect(stopTitle(one(noLine({ member_email: MATE }, { assignee_email: MATE, assignee_name: 'Builder B', mine: false }), OWNER), 'Acme Roofing', THREAD_TITLE_MAX)).toBe(
      "🛑 Acme Roofing · Builder B's stop · 8.1 h on no quote line",
    )
  })

  test('a long name is cut: the line title first, then the client', () => {
    const long = one(lineOver({ line_title: 'Phase 2 nurture sequence and the reactivation campaign' }))
    const t = stopTitle(long, 'Acme Roofing', THREAD_TITLE_MAX)
    expect([...t].length).toBeLessThanOrEqual(THREAD_TITLE_MAX)
    expect(t.startsWith('🛑 Acme Roofing · stop · Phase 2')).toBe(true)
    expect(t.endsWith('… at 7.5 of 4 h')).toBe(true)
    const both = stopTitle(long, 'Northwestern Regional Roofing Contractors', THREAD_TITLE_MAX)
    expect(both.includes('Northwestern')).toBe(true)
    expect(both.endsWith(' at 7.5 of 4 h')).toBe(true)
  })

  test('the band\'s sentence: pinned, answered, and the owner\'s view', () => {
    expect(stopWhy(one(noLine()), 'Acme Roofing')).toBe(
      "Pinned for you: 8.1 h of your work on Acme Roofing matches no quote line. New scope waits for the client's yes: link it to a line (mm line), or record it (mm propose).",
    )
    expect(stopWhy(one(lineOver()), 'Acme Roofing')).toBe(
      'Pinned for you: "Intake form" is past the 4 h the client was told (7.5 h now). If it is still the quoted work, record that (mm stop ours); if it grew, get the client\'s yes for the new part (mm propose).',
    )
    for (const [answer, words] of [
      [{ kind: 'proposal', mode: 'needs_yes' }, "waiting for the client's yes"],
      [{ kind: 'proposal', mode: 'tell_and_go' }, 'told the client, going ahead'],
      [{ kind: 'proposal', mode: 'urgent' }, 'urgent, going ahead'],
      [{ kind: 'ours' }, 'still the quoted work'],
    ] as const) {
      expect(stopWhy(one(lineOver({ pins: false, answer })), 'Acme Roofing')).toBe(`No pin needed: you answered this stop (${words}). It pins again if the work grows past what was asked.`)
    }
    expect(Object.keys(STOP_ANSWER_WORDS).length).toBe(4)
    expect(stopWhy(one(noLine({ member_email: MATE }, { assignee_email: MATE, assignee_name: 'Builder B', mine: false }), OWNER), 'Acme Roofing')).toBe(
      "No pin needed: Builder B holds this stop on Acme Roofing; you see it as the client's owner.",
    )
  })

  test('the note for Claude, verbatim, only for a stop that pins', () => {
    expect(stopNoteText(one(noLine()), 'Acme Roofing', 'Builder A')).toBe(
      [
        "STOP, new scope: 8.1 h of Builder A's work on Acme Roofing since Tue Dec 8 matches no quote line. Before more work on it, ask the person this one question, then act on the answer:",
        '1. It belongs to a line on the quote: mm line <line_key>.',
        '2. New, about 2 h or less: tell the client in the next reply and go ahead. Record it: mm propose <title> -- <why> -- <N>h.',
        '3. New, more than 2 h: stop that part and ask the client for their yes first. Record it the same way; the reply asks.',
        '4. Urgent, costing the client money now: go ahead and tell them. Record it with "urgent" added.',
        'Nothing goes to the client from here: they hear only in a reply the person approves.',
      ].join('\n'),
    )
    expect(stopNoteText(one(lineOver()), 'Acme Roofing', 'Builder A')).toBe(
      [
        'STOP, past the told size: "Intake form" was told to the client as 4 h and has 7.5 h on it, 1.5 h of it Builder A\'s since it went past. Before more work on it, ask the person which it is:',
        '1. Still the quoted work: the extra time is ours. Carry on and record it: mm stop ours -- <why>.',
        "2. It grew into something new: stop the new part and get the client's yes first. Record it: mm propose <title> -- <why> -- <N>h.",
        'Nothing goes to the client from here.',
      ].join('\n'),
    )
    expect(stopNoteText(one(lineOver({ pins: false, answer: { kind: 'ours' } })), 'Acme Roofing', 'Builder A')).toBe('')
  })

  test('mm stop ours: the id and the why', () => {
    expect(stopOursArgs('ours -- still the same form, more fields')).toEqual({ id8: '', why: 'still the same form, more fields' })
    expect(stopOursArgs('ours 5C000000 --  two   spaces ')).toEqual({ id8: '5c000000', why: 'two spaces' })
    expect(stopOursArgs('ours')).toEqual({ id8: '', why: '' })
    expect(stopOursArgs('theirs -- x')).toBe(null)
  })
})

describe('0.7.141: a stop on the client\'s item (spec B2, B3)', () => {
  test('one of the viewer\'s that pins: a task on our own clock, due since pin_since, pinned at once, never red', () => {
    const it = acme(feedWith([noLine()]))
    expect(it).toBeDefined()
    if (!it) return
    expect(it.taskIds).toEqual([T1])
    expect(it.newest.task).toBe(NOW - 2 * HOUR)
    expect(ownPins(it, NOW)).toBe(true)
    expect(titleFor(it, NOW)).toBe('🛑 Acme Roofing · stop · 8.1 h on no quote line')
    expect(rowLine(it, NOW)).toBe('🛑 Acme Roofing · stop · 8.1 h on no quote line')
    expect(rowLine(it, NOW, { fresh: true })).toBe('🛑 Acme Roofing · stop · 8.1 h on no quote line · no thread')
    expect(pinReason(it, NOW)).toBe(stopWhy(one(noLine()), 'Acme Roofing'))
    const st = statusOf(it, NOW)
    expect([st?.kind, st?.dot, st?.internal]).toEqual(['waiting', '🛑', true])
    expect(titleFor(it, NOW).includes('late')).toBe(false)
  })

  test('answered: listed and named, never pinned, no task', () => {
    const it = acme(feedWith([lineOver({ pins: false, answer: { kind: 'proposal', mode: 'needs_yes', at: iso(NOW - HOUR) } })]))
    expect(it).toBeDefined()
    if (!it) return
    expect(it.tasks).toBe(0)
    expect(it.taskIds ?? []).toEqual([])
    expect(ownPins(it, NOW)).toBe(false)
    expect(titleFor(it, NOW)).toBe('🛑 Acme Roofing · stop answered · Intake form at 7.5 of 4 h')
    expect(pinReason(it, NOW)).toBe("No pin needed: you answered this stop (waiting for the client's yes). It pins again if the work grows past what was asked.")
  })

  test('the owner\'s view: listed and named, never pinned, no task, no clock', () => {
    const f = feedWith([noLine({ member_email: MATE }, { assignee_email: MATE, assignee_name: 'Builder B', mine: false })], { member: OWNER } as Partial<Feed>)
    const it = acme(f)
    expect(it).toBeDefined()
    if (!it) return
    expect(it.tasks).toBe(0)
    expect(ownPins(it, NOW)).toBe(false)
    expect(titleFor(it, NOW)).toBe("🛑 Acme Roofing · Builder B's stop · 8.1 h on no quote line")
    expect(pinReason(it, NOW)).toBe("No pin needed: Builder B holds this stop on Acme Roofing; you see it as the client's owner.")
  })

  test('a newer pin_since is something new', () => {
    const later = acme(feedWith([noLine({ pin_since: iso(NOW - 10 * MIN) })]))
    expect(later?.newest.task).toBe(NOW - 10 * MIN)
  })

  test('a 🚧 build pin names the client before a stop; a stop names it before a working 🔨', () => {
    const blocked = { ticket_id: BUILD, project_id: ACME, project_name: 'Acme Roofing — Pat', title: 'Build Phase 1', assignee_email: ME, build_run: { v: 1, run_id: 'run-1', state: 'needs_person', updated_at: iso(NOW - 10 * MIN), asks: [{ key: 'login', kind: 'login', what: 'Sign in to HighLevel.', found_at: iso(NOW - 10 * MIN) }] } }
    const working = { ...blocked, build_run: { v: 1, run_id: 'run-1', state: 'running', updated_at: iso(NOW - 10 * MIN) } }
    const both = acme({ member: ME, role: 'builder', drafts: [], mail: [], tickets: { scope_stops: [noLine()], build_runs: [blocked] } } as Feed)
    expect(both?.taskIds?.sort()).toEqual([BUILD, T1].sort())
    expect(both && titleFor(both, NOW).startsWith('🚧')).toBe(true)
    const stopFirst = acme({ member: ME, role: 'builder', drafts: [], mail: [], tickets: { scope_stops: [noLine()], build_runs: [working] } } as Feed)
    expect(stopFirst && titleFor(stopFirst, NOW)).toBe('🛑 Acme Roofing · stop · 8.1 h on no quote line')
    const answeredAndWorking = acme({ member: ME, role: 'builder', drafts: [], mail: [], tickets: { scope_stops: [lineOver({ pins: false, answer: { kind: 'ours' } })], build_runs: [working] } } as Feed)
    expect(answeredAndWorking && titleFor(answeredAndWorking, NOW)).toBe('🛑 Acme Roofing · stop answered · Intake form at 7.5 of 4 h')
  })

  test('a stop\'s name is read back as ours: the client, and the short name', () => {
    expect(clientInTitle('🛑 Acme Roofing · stop · 8.1 h on no quote line')).toBe('Acme Roofing')
    expect(threadTitleShort('🛑 Acme Roofing · stop answered · Intake form at 7.5 of 4 h')).toBe('Acme Roofing')
  })

  test('no key, and an empty list: nothing about stops', () => {
    expect(acme({ member: ME, role: 'builder', drafts: [], mail: [], tickets: {} } as Feed)).toBeUndefined()
    expect(acme(feedWith([]))).toBeUndefined()
  })
})
