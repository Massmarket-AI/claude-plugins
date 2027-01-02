// The bridge against a pretend desktop app, feed and store: a linked thread that waits only on a scheduled run (0.7.70).
//
// Rob, 2026-11-24: "When we're waiting for a scheduled run before something needs me again, it should probably unpin and then
// only repin after the run goes or it fails. This is something that could help clear up my pin list and everybody else's
// system-wide." Then, the same day: "If something is not running properly, it's supposed to pin itself ... But if everything I
// need to do is already scheduled and we're waiting for the send to know that it's been fixed, I think we can unpin until we
// know there's an issue again that I need to do something with."
//
// So the thread declares it through the mm tool (`waiting scheduled <when>[, <when>] ticket <id> -- <what>`), and the bridge
// takes its own pin off and keeps it off, whatever the feed has due for the client then, until a run's result needs the person
// (anything new for the client) or a run has not noted its ticket within 2 hours of its time. The 2 hours are Claude's
// recommendation in the build, not Rob's number. Every client below is made up.

import type { On } from 'claude-code'
import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import type { Feed } from './queue'
import {
  RUN_GRACE_MS, RUN_WAIT_REFUSED, RUN_WAIT_TOOL_TEXT, baselineOf, failWordIn, newSince, noteEntries, reportedAt, runMissedTitle, runReport, runState,
  runTime, runWaitArgs, runWaitNoted, runWaitNotedUnlinked, runWaitSuffix, runWaitWhy, runWaitsOf, rowPinsOf,
} from './threads'
import type { PinReport, RunWait } from './threads'
import type { WorldOptions } from './register-world.test-helper'
import { NOW, HOUR, LONG, ACME, ME, SELF, feed, world, tool, mm, thread, tickOnce, minutesOn, ago } from './register-world.test-helper'

const MIN = 60_000
const RUN_TICKET = 'c3710000-0000-4000-8000-000000000001'
const TASK = 'aa000000-0000-4000-8000-000000000001'
const SHORT_TASK = 'aa000000-0000-4000-8000-000000000002'
/** NOW is Monday 2026-10-12 11:00 New York time (15:00Z). */
const ET = (hhmm: string) => `2026-10-12 ${hhmm}`
const task = (id: string, dueIn: number, created: string, title = 'Day-one launch check') => ({
  ticket_id: id, project_id: ACME, project_name: 'Acme Roofing — Pat', title, due_at: new Date(NOW + dueIn).toISOString(), due_source: 'commitment', assignee_email: ME, created_at: created,
})
/** Acme has one committed task due in 5 hours: the feed pins its thread. Nothing else is on the feed. */
const committed = (extra: ReturnType<typeof task>[] = []): Feed =>
  feed({ drafts: [], mail: [], tickets: { due_today: [task(TASK, 5 * HOUR, ago(24)), ...extra] }, projects: [{ project_id: ACME, name: 'Acme Roofing — Pat' }] } as Partial<Feed>)
/** Nothing on the feed for anyone. */
const silent = (): Feed => feed({ drafts: [], mail: [], tickets: {}, projects: [{ project_id: ACME, name: 'Acme Roofing — Pat' }] } as Partial<Feed>)
const linked = { 'mm.links': { [ACME]: SELF } }
type W = ReturnType<typeof world>
const pinnedHere = (w: W) => w.threads.get(SELF)?.pinned === true
const titleHere = (w: W) => w.threads.get(SELF)?.title ?? ''
const pinRecord = (w: W) => (w.stored['mm.pins'] as Record<string, Record<string, unknown>> | undefined)?.[SELF]
const waitHere = (w: W) => (w.stored['mm.runwait'] as Record<string, RunWait> | undefined)?.[SELF]
const settle = async (w: W) => w.clock.advance(2_000)
/** A ticket whose notes are whatever `notes.text` holds when it is read. */
const ticketWith = (notes: { text: string | 'network' }) => (url: string) =>
  notes.text === 'network' ? ('network' as const) : url.includes(RUN_TICKET) ? { status: 200, body: { ok: true, ticket: { ticket_id: RUN_TICKET, resolution_notes: notes.text } } } : { status: 404, body: { error: 'Ticket not found.' } }
const note = (at: number, text: string) => `[${new Date(at).toISOString()}] agent@example.com: note — ${text}`
const acmeWorld = (on: On, over: WorldOptions = {}) => world(on, { feed: committed(), ...over, store: { ...linked, ...(over.store ?? {}) } })
/** (0.7.84) Every run's own note carries "check:" (the wait's words). */
const TAG = 'check:'
const declare = ($: Parameters<typeof tool>[0], when: string, extra = '') => tool($, `waiting scheduled ${when} ticket ${RUN_TICKET} note "${TAG}"${extra} -- the day-one launch check`)

describe('0.7.70: what the thread says, as the bridge reads it', () => {
  test('runTime: New York wall time (EDT and EST), an ISO time with its offset; anything else is not a time', () => {
    expect(runTime('2026-10-12 14:00')).toBe(Date.parse('2026-10-12T18:00:00Z'))
    expect(runTime('2026-11-25 16:15 ET')).toBe(Date.parse('2026-11-25T21:15:00Z'))
    expect(runTime('2026-11-25T21:15:00Z')).toBe(Date.parse('2026-11-25T21:15:00Z'))
    expect(runTime('2026-11-25T16:15-05:00')).toBe(Date.parse('2026-11-25T21:15:00Z'))
    // no offset: New York time, as with a space
    expect(runTime('2026-11-25T16:15')).toBe(Date.parse('2026-11-25T21:15:00Z'))
    for (const bad of ['tomorrow 4 PM', '2026-11-25', '2026-02-30 10:00', '2026-11-25 25:00', '2026-11-25 16:15 PT']) expect(runTime(bad)).toBeNaN()
  })

  test('runWaitArgs: the runs in order, the ticket and what they check; refused in one line otherwise', () => {
    expect(runWaitArgs(`scheduled ${ET('16:15')}, ${ET('14:00')} ticket ${RUN_TICKET.toUpperCase()} note "check (" -- Day one and day three`, NOW)).toEqual({
      runs: [runTime(ET('14:00')), runTime(ET('16:15'))], ticket: RUN_TICKET, what: 'Day one and day three', tag: 'check (', fails: [],
    })
    // (0.7.84) fail words besides SHORT, in either order with the note words, straight or curly quotes
    expect(runWaitArgs(`scheduled ${ET('14:00')} ticket ${RUN_TICKET} fail "FAILED, NOT SENT" note \u201cDay one check\u201d fail "SHORT" -- Day one`, NOW)).toEqual({
      runs: [runTime(ET('14:00'))], ticket: RUN_TICKET, what: 'Day one', tag: 'Day one check', fails: ['FAILED', 'NOT SENT'],
    })
    const bad = [
      // (0.7.84) the note words are required: 4 to 80 characters, once
      `scheduled ${ET('14:00')} ticket ${RUN_TICKET} -- no note words`,
      `scheduled ${ET('14:00')} ticket ${RUN_TICKET} note "ck" -- too short`,
      `scheduled ${ET('14:00')} ticket ${RUN_TICKET} note "check (" note "again" -- twice`,
      `scheduled ${ET('14:00')} ticket ${RUN_TICKET} note "check (" fail "A1, B2, C3, D4, E5" -- five fail words`,
      `scheduled ${ET('14:00')} ticket ${RUN_TICKET} note "check (" fail "!!" -- no letter`,
      `scheduled ${ET('14:00')} -- no ticket`,
      `scheduled ${ET('14:00')} ticket c371d9ef note "check (" -- a short id`,
      `scheduled ${ET('14:00')} ticket ${RUN_TICKET} note "check (" --`,
      `scheduled ${ET('08:30')} ticket ${RUN_TICKET} note "check (" -- more than 2 hours ago`,
      `scheduled 2026-10-27 09:00 ticket ${RUN_TICKET} note "check (" -- more than 14 days out`,
      `scheduled ${['12:00', '12:10', '12:20', '12:30', '12:40', '12:50', '13:00'].map(ET).join(', ')} ticket ${RUN_TICKET} note "check (" -- seven runs`,
      `scheduled soon ticket ${RUN_TICKET} note "check (" -- no time`,
    ]
    for (const b of bad) expect(runWaitArgs(b, NOW)).toBe(RUN_WAIT_REFUSED)
    expect(RUN_WAIT_REFUSED).not.toContain('\n')
    expect(RUN_WAIT_TOOL_TEXT).toContain('waiting scheduled')
  })

  test('runState: waiting for the next run, missed 2 hours after it with no report, done once every run reported', () => {
    const w = { at: NOW, runs: [{ at: NOW + HOUR }, { at: NOW + 3 * HOUR }] }
    expect(runState(w, NOW)).toEqual({ kind: 'waiting', due: NOW + HOUR })
    expect(runState(w, NOW + HOUR + RUN_GRACE_MS - 1)).toEqual({ kind: 'waiting', due: NOW + HOUR })
    expect(runState(w, NOW + HOUR + RUN_GRACE_MS)).toEqual({ kind: 'missed', due: NOW + HOUR, since: NOW + HOUR + RUN_GRACE_MS })
    // a later run's report never stands for an earlier one's
    expect(runState({ at: NOW, runs: [{ at: NOW + HOUR }, { at: NOW + 3 * HOUR, seen: NOW + 4 * HOUR }] }, NOW + 6 * HOUR).kind).toBe('missed')
    expect(runState({ at: NOW, runs: [{ at: NOW + HOUR, seen: NOW + HOUR + MIN }] }, NOW + 9 * HOUR)).toEqual({ kind: 'done', last: NOW + HOUR })
    // (0.7.84) a run whose note says a fail word: failed, whatever comes after it
    const fail = { at: NOW + HOUR + MIN, word: 'SHORT' }
    expect(runState({ at: NOW, runs: [{ at: NOW + HOUR, seen: NOW + HOUR + MIN, fail }, { at: NOW + 3 * HOUR }] }, NOW + 2 * HOUR)).toEqual({ kind: 'failed', due: NOW + HOUR, at: fail.at, word: 'SHORT' })
    expect(runState({ at: NOW, runs: [{ at: NOW + HOUR, seen: NOW + HOUR + MIN }, { at: NOW + 3 * HOUR, seen: NOW + 3 * HOUR, fail }] }, NOW + 9 * HOUR).kind).toBe('failed')
  })

  test('reportedAt: the first OW note stamped at or after the run; none before it counts', () => {
    const notes = [note(NOW - HOUR, 'set up the checks'), note(NOW + 20 * MIN, 'Day one check: on plan'), note(NOW + 2 * HOUR, 'later')].join('\n')
    expect(reportedAt(notes, NOW)).toBe(NOW + 20 * MIN)
    expect(reportedAt(notes, NOW + 3 * HOUR)).toBeUndefined()
    expect(reportedAt(null, NOW)).toBeUndefined()
    expect(reportedAt('no stamps here', NOW)).toBeUndefined()
  })

  test('newSince: a newer message, package or task, or a ticket of the viewer\'s that opens or reopens; nothing else', () => {
    const it = { newest: { mail: 10, pkg: 0, task: 20 }, taskIds: [TASK] }
    const base = baselineOf(it)
    expect(base).toEqual({ mail: 10, pkg: 0, task: 20, ids: [TASK], asks: [] })
    expect(newSince(it, base)).toBe(false)
    expect(newSince({ ...it, newest: { ...it.newest, mail: 11 } }, base)).toBe(true)
    expect(newSince({ ...it, newest: { ...it.newest, pkg: 1 } }, base)).toBe(true)
    expect(newSince({ ...it, newest: { ...it.newest, task: 21 } }, base)).toBe(true)
    // a ticket created before the wait that reopens for the viewer (a watchdog's): new by its id
    expect(newSince({ ...it, taskIds: [TASK, SHORT_TASK] }, base)).toBe(true)
    // the covered ticket closing is nothing new
    expect(newSince({ ...it, taskIds: [] }, base)).toBe(false)
    expect(newSince(undefined, base)).toBe(false)
  })

  test('(0.7.84) newSince: a teammate\'s ask (or a handoff) the wait did not have ends it, even with a ticket due later than it was asked', () => {
    const ask = (id: string, askedAt: number) => ({ id, asker: 'Sam', askedAt, dueAt: askedAt + 24 * HOUR, snippet: 'Can you check the seat?', hasDraft: false, link: '', draftSha: null })
    const ASK1 = 'ab000000-0000-4000-8000-000000000001'
    const ASK2 = 'ab000000-0000-4000-8000-000000000002'
    // the task's time is its due time, tomorrow: an ask made today is older than that, so `newest.task` cannot tell it
    const it = { newest: { mail: 0, pkg: 0, task: NOW + 24 * HOUR }, taskIds: [TASK], asks: [ask(ASK1, NOW - HOUR)] }
    const base = baselineOf(it)
    expect(base.asks).toEqual([ASK1])
    expect(newSince(it, base)).toBe(false)
    expect(newSince({ ...it, asks: [ask(ASK1, NOW - HOUR), ask(ASK2, NOW + MIN)] }, base)).toBe(true)
    // the ask answered (gone from the feed): nothing new
    expect(newSince({ ...it, asks: [] }, base)).toBe(false)
    // a baseline from before 0.7.84 holds no ask ids: an ask asked after the wait began is new, one from before is not
    const { asks: _none, ...old } = base
    expect(newSince(it, old, NOW)).toBe(false)
    expect(newSince({ ...it, asks: [ask(ASK2, NOW + MIN)] }, old, NOW)).toBe(true)
  })

  test('(0.7.84) runReport: only a note with the wait\'s words is the run\'s report; one that says a fail word, whole and in capitals, fails it', () => {
    const run = { at: NOW }
    const notes = [
      note(NOW - HOUR, 'Day one check: set up'),
      note(NOW + 5 * MIN, 'Norah thread: looked at the seat, nothing SHORT here'),
      note(NOW + 20 * MIN, 'Day one check (2026-10-12): ON PLAN. Nothing short; no fix owed.'),
      `  continued line of the same note`,
    ].join('\n')
    expect(noteEntries(notes).map(e => e.at)).toEqual([NOW - HOUR, NOW + 5 * MIN, NOW + 20 * MIN])
    expect(noteEntries(notes)[2]?.text.endsWith('\n  continued line of the same note')).toBe(true)
    // with the words: the run's own note, on plan ("short" in small letters is no fail word)
    expect(runReport(notes, { tag: 'day one CHECK' }, run)).toEqual({ seen: NOW + 20 * MIN })
    // a wait with no words (on record from before 0.7.84): the first note counts, as before, and its SHORT fails the run
    expect(runReport(notes, {}, run)).toEqual({ seen: NOW + 5 * MIN, fail: { at: NOW + 5 * MIN, word: 'SHORT' } })
    // the run's verdict
    const short = `${notes}\n${note(NOW + 21 * MIN, 'Day three check (2026-10-12): SHORT. Requests sent 0 of 5.')}`
    expect(runReport(short, { tag: 'check (' }, run)).toEqual({ seen: NOW + 20 * MIN, fail: { at: NOW + 21 * MIN, word: 'SHORT' } })
    // a later run's note is its own: not read for this run's fail words
    expect(runReport(short, { tag: 'check (' }, run, NOW + 21 * MIN)).toEqual({ seen: NOW + 20 * MIN })
    // a fail word the wait names
    expect(runReport(note(NOW + MIN, 'Fix check: FAILED to open the seat'), { tag: 'fix check', fails: ['FAILED'] }, run)).toEqual({ seen: NOW + MIN, fail: { at: NOW + MIN, word: 'FAILED' } })
    expect(runReport(notes, { tag: 'launch check' }, run)).toEqual({})
    expect(runReport(null, { tag: 'check (' }, run)).toEqual({})
    expect(failWordIn('SHORTFALL and SHORTS', ['SHORT'])).toBeUndefined()
    expect(failWordIn('verdict: SHORT.', ['SHORT'])).toBe('SHORT')
    expect(failWordIn('a (b) c', ['(b)'])).toBe('(b)')
  })

  test('runWaitsOf: a damaged entry is none', () => {
    const good = { what: 'x', ticket: RUN_TICKET, at: NOW, runs: [{ at: NOW + HOUR }], base: { mail: 0, pkg: 0, task: 0, ids: [] } }
    expect(runWaitsOf({ local_a: good, local_b: { ...good, ticket: 'c371d9ef' }, local_c: { ...good, runs: [] }, local_d: { ...good, runs: [{ at: 'soon' }] }, nope: good })).toEqual({ local_a: good })
    // (0.7.84) the note words, the fail words, a failed run and the asks are kept; a damaged failure is dropped
    const full = { ...good, tag: 'check (', fails: ['FAILED'], runs: [{ at: NOW + HOUR, seen: NOW + 2 * HOUR, fail: { at: NOW + 2 * HOUR, word: 'SHORT' } }], base: { ...good.base, asks: [TASK] } }
    expect(runWaitsOf({ local_a: full })).toEqual({ local_a: full })
    expect(runWaitsOf({ local_a: { ...full, runs: [{ at: NOW + HOUR, fail: { at: 'x' } }] } }).local_a?.runs).toEqual([{ at: NOW + HOUR }])
    expect(runWaitsOf(null)).toEqual({})
  })

  test('the words: what it answers, the end of the name, the band\'s sentences', () => {
    const w = { what: 'the day-one launch check', ticket: RUN_TICKET, runs: [{ at: runTime(ET('14:00')) }] }
    expect(runWaitNoted({ ...w, tag: 'check (', fails: ['FAILED'] })).toBe(`Recorded as Queued: this thread waits on one armed run (Mon, Oct 12 2 PM ET), each noting ticket c3710000 in a note that carries "check (". The bridge takes its own pin off at its next sync and keeps it off until a run's result needs the person (anything new for this client), a run's note says SHORT or FAILED, or a run has not noted the ticket within 2 hours of its time; then it pins the thread again. Once every run has reported, the wait is over and the usual pin rules act. "waiting clear" takes it back.`)
    expect(runWaitSuffix({ kind: 'failed', due: NOW, at: NOW + MIN, word: 'SHORT' }, NOW)).toBe('queued run reported SHORT')
    expect(runWaitWhy(w, { kind: 'failed', due: runTime(ET('14:00')), at: runTime(ET('14:20')), word: 'SHORT' })).toBe('Pinned for you: queued automation (the day-one launch check) noted ticket c3710000 Mon, Oct 12 2:20 PM ET, and its note says SHORT. Read what it found.')
    expect(runMissedTitle('Acme Roofing', 'queued run reported SHORT')).toBe('🔴 Acme Roofing · queued run reported SHORT')
    expect(runWaitSuffix({ kind: 'waiting', due: runTime(ET('14:00')) }, NOW)).toBe('queued, reports 2 PM')
    expect(runWaitSuffix({ kind: 'waiting', due: runTime('2026-10-15 16:15') }, NOW)).toBe('queued, reports Thu 4:15 PM')
    expect(runWaitSuffix({ kind: 'missed', due: NOW, since: NOW + RUN_GRACE_MS }, NOW)).toBe('queued run missed')
    expect(runWaitWhy(w, { kind: 'missed', due: runTime(ET('14:00')), since: 0 })).toBe('Pinned for you: queued automation (the day-one launch check) was due Mon, Oct 12 2 PM ET and has not noted ticket c3710000 since. Check that it ran.')
    expect(runWaitWhy(w, { kind: 'waiting', due: runTime(ET('14:00')) })).toBe('Queued, so no pin: the day-one launch check, due Mon, Oct 12 2 PM ET. It is pinned again if its result needs you or it has not noted ticket c3710000 by Mon, Oct 12 4 PM ET.')
    expect(runMissedTitle('Acme Roofing')).toBe('🔴 Acme Roofing · queued run missed')
  })
})

describe('0.7.70: a thread that waits only on a scheduled run is unpinned until the run needs the person (Rob, 2026-11-24)', () => {
  test('unpinned: the feed pins it for a task due in 5 hours; the wait takes the bridge\'s pin off and keeps it off', LONG, async ($, on) => {
    const w = acmeWorld(on, { bridgePins: () => ({ status: 200, body: { ok: true } }) })
    await tickOnce($, w)
    expect(pinnedHere(w)).toBe(true)
    expect(await declare($, ET('14:00'))).toBe(runWaitNoted({ runs: [{ at: runTime(ET('14:00')) }], ticket: RUN_TICKET, tag: TAG }))
    expect(waitHere(w)?.base?.ids).toEqual([TASK])
    await settle(w)
    expect(pinnedHere(w)).toBe(false)
    expect(titleHere(w).endsWith(' · queued, reports 2 PM')).toBe(true)
    expect(pinRecord(w)?.byUs).toBe(false)
    await minutesOn(w, 11)
    expect(pinnedHere(w)).toBe(false)
    // and the pin report says it is there, queued and not pinned (0.7.185; before, it said nothing of it), never as a client that
    // should be pinned: no list and no count here has it
    const sent = w.pinPosts.at(-1)?.body as PinReport | undefined
    expect(sent?.items.filter(i => i.project_id === ACME).map(i => [i.kind, i.pinned])).toEqual([['queued', false]])
    expect(sent ? rowPinsOf(sent)[ACME] : 'no report').toBeUndefined()
  })

  test('declared before this bridge\'s first sync (the stored item has no ticket ids): the first pass takes the baseline, and the wait stands', LONG, async ($, on) => {
    const w = acmeWorld(on)
    await tickOnce($, w)
    const last = w.stored['mm.last'] as { items: Array<Record<string, unknown>> }
    for (const it of last.items) delete it.taskIds
    await declare($, ET('14:00'))
    expect(waitHere(w)?.base).toBeUndefined()
    await settle(w)
    expect(pinnedHere(w)).toBe(false)
    expect(waitHere(w)?.base?.ids).toEqual([TASK])
    await minutesOn(w, 6)
    expect(pinnedHere(w)).toBe(false)
  })

  test('the person\'s own pin stays theirs: only the bridge\'s comes off', LONG, async ($, on) => {
    const w = acmeWorld(on, { self: { sessionId: SELF, title: 'Acme work', pinned: true, isArchived: false, lastActivityAt: ago(0) } })
    await tickOnce($, w)
    expect(pinRecord(w)?.byUs).toBe(false)
    await declare($, ET('14:00'))
    await settle(w)
    await minutesOn(w, 6)
    expect(pinnedHere(w)).toBe(true)
  })

  // (0.7.121) 8 s on a Mac on its own, but past LONG's 30 s on GitHub's runner beside the other files: it timed out on main's
  // 0.7.119 merge (run 47972139195) and twice on PR 177, with the same time on both versions locally. More room, nothing else.
  test('on plan: the run notes its ticket and nothing new comes of it; the thread stays unpinned while the next run is due', { timeoutMs: 90_000 }, async ($, on) => {
    const notes = { text: note(NOW - 3 * HOUR, 'checks set up') }
    const w = acmeWorld(on, { ticketStatus: ticketWith(notes) })
    await tickOnce($, w)
    await declare($, `${ET('10:30')}, 2026-10-14 16:15`)
    await settle(w)
    expect(pinnedHere(w)).toBe(false)
    notes.text += `\n${note(NOW + 5 * MIN, 'Day one check: on plan. Nothing short; no fix owed.')}`
    await minutesOn(w, 6)
    expect(waitHere(w)?.runs[0]?.seen).toBe(NOW + 5 * MIN)
    expect(titleHere(w).endsWith(' · queued, reports Wed 4:15 PM')).toBe(true)
    // past the grace and past the task's own due time: still not pinned
    await w.clock.advance(6 * HOUR)
    await minutesOn(w, 1)
    expect(pinnedHere(w)).toBe(false)
  })

  test('⛔ (0.7.84) once every run has reported, the wait is over: the usual rules act at once, and the task due today pins the thread', LONG, async ($, on) => {
    const notes = { text: '' }
    const w = acmeWorld(on, { ticketStatus: ticketWith(notes) })
    await tickOnce($, w)
    await declare($, ET('10:30'))
    await settle(w)
    expect(pinnedHere(w)).toBe(false)
    notes.text = note(NOW + 5 * MIN, 'Day one check: on plan. Nothing short; no fix owed.')
    await minutesOn(w, 6)
    expect(waitHere(w)).toBeUndefined()
    expect(pinnedHere(w)).toBe(true)
    expect(titleHere(w)).not.toContain('runs reported')
  })

  test('⛔ (0.7.84) only a note with the wait\'s words is the run\'s report: another thread\'s note after the run\'s time leaves it missed', LONG, async ($, on) => {
    const notes = { text: '' }
    const w = world(on, { feed: silent(), store: linked, ticketStatus: ticketWith(notes) })
    await tickOnce($, w)
    await declare($, ET('09:10'))
    await settle(w)
    // the thread's own note on the ticket, under the same sign-in as the run's, after the run's time
    notes.text = note(NOW + MIN, 'Looked at the seat from the client thread; nothing to add')
    await minutesOn(w, 12)
    expect(waitHere(w)?.runs[0]?.seen).toBeUndefined()
    expect(pinnedHere(w)).toBe(true)
    expect(titleHere(w)).toBe(runMissedTitle('Acme Roofing'))
  })

  test('⛔ (0.7.84) a run whose note says SHORT, its ticket never filed: pinned at once, as a missed run is; the person\'s unpin after that stands', LONG, async ($, on) => {
    const notes = { text: '' }
    const w = world(on, { feed: silent(), store: linked, ticketStatus: ticketWith(notes) })
    await tickOnce($, w)
    await declare($, `${ET('10:30')}, 2026-10-14 16:15`)
    await settle(w)
    expect(pinnedHere(w)).toBe(false)
    notes.text = [note(NOW + 5 * MIN, 'Day one check: SHORT. Requests sent 0 of 5.'), note(NOW + 5 * MIN + 2_000, 'Short: requests 0 of 5.')].join('\n')
    await minutesOn(w, 6)
    expect(pinnedHere(w)).toBe(true)
    expect(titleHere(w)).toBe(runMissedTitle('Acme Roofing', 'queued run reported SHORT'))
    expect(pinRecord(w)).toEqual({ projectId: ACME, client: 'Acme Roofing', byUs: true, waiting: true })
    expect(waitHere(w)?.runs[0]?.fail).toEqual({ at: NOW + 5 * MIN, word: 'SHORT' })
    ;(w.threads.get(SELF) as { pinned: boolean }).pinned = false
    await minutesOn(w, 11)
    expect(pinnedHere(w)).toBe(false)
  })

  test('⛔ (0.7.84) a SHORT note with the feed pinning too: the feed\'s pin keeps the thread, named for the failed run; a fail word the wait named counts the same', LONG, async ($, on) => {
    const notes = { text: '' }
    const w = acmeWorld(on, { ticketStatus: ticketWith(notes) })
    await tickOnce($, w)
    await declare($, ET('10:30'), ' fail "NOT SENT"')
    await settle(w)
    expect(pinnedHere(w)).toBe(false)
    notes.text = note(NOW + 5 * MIN, 'Day one check: 3 follow-ups NOT SENT.')
    await minutesOn(w, 6)
    expect(pinnedHere(w)).toBe(true)
    expect(titleHere(w).endsWith(' · queued run reported NOT SENT')).toBe(true)
    expect(waitHere(w)).toBeDefined()
  })

  test('(0.7.84) a wait on record from before 0.7.84 (no note words, no ask ids) reads as it did, and its SHORT note pins the thread', LONG, async ($, on) => {
    const notes = { text: '' }
    const old: RunWait = { what: 'the day-one launch check', ticket: RUN_TICKET, at: NOW - HOUR, runs: [{ at: runTime(ET('10:30')) }, { at: runTime('2026-10-14 16:15') }], project: ACME }
    const w = world(on, { feed: silent(), store: { ...linked, 'mm.runwait': { [SELF]: old } }, ticketStatus: ticketWith(notes) })
    await tickOnce($, w)
    expect(pinnedHere(w)).toBe(false)
    expect(waitHere(w)?.base?.asks).toEqual([])
    notes.text = note(NOW + 5 * MIN, 'Day one check (2026-10-12, after the 15:20 ET pass): SHORT. Requests sent 0 of 5.')
    await minutesOn(w, 6)
    expect(pinnedHere(w)).toBe(true)
    expect(titleHere(w)).toBe(runMissedTitle('Acme Roofing', 'queued run reported SHORT'))
  })

  test('⛔ (0.7.84) a teammate\'s ask about the client ends the wait, though the task\'s due time is later than the ask', LONG, async ($, on) => {
    // the task has no creation time, so its time is its due time (5 hours out): later than an ask made now
    const undated = { ...task(TASK, 5 * HOUR, ''), created_at: undefined }
    const base = { drafts: [], mail: [], tickets: { due_today: [undated] }, projects: [{ project_id: ACME, name: 'Acme Roofing — Pat' }] }
    const w = world(on, { feed: feed(base as Partial<Feed>), store: linked })
    await tickOnce($, w)
    await declare($, ET('14:00'))
    await settle(w)
    expect(pinnedHere(w)).toBe(false)
    const ask = { ask_id: 'ab000000-0000-4000-8000-000000000009', project_id: ACME, project_name: 'Acme Roofing — Pat', asker_name: 'Sam', asker_email: 'sam@example.com', asked_email: ME, asked_at: new Date(NOW + MIN).toISOString(), due_at: new Date(NOW + 24 * HOUR).toISOString(), snippet: 'Can you look at the seat?' }
    w.setFeed(feed({ ...base, asks: [ask] } as Partial<Feed>))
    await minutesOn(w, 6)
    expect(waitHere(w)).toBeUndefined()
    expect(pinnedHere(w)).toBe(true)
  })

  test('a result that needs the person: the run files a new ticket for them; the wait ends and the thread is pinned again', LONG, async ($, on) => {
    const w = acmeWorld(on)
    await tickOnce($, w)
    await declare($, ET('14:00'))
    await settle(w)
    expect(pinnedHere(w)).toBe(false)
    w.setFeed(committed([task(SHORT_TASK, 2 * HOUR, new Date(NOW + MIN).toISOString(), 'Acme LinkedIn day one short: requests 0 of 5')]))
    await minutesOn(w, 6)
    expect(pinnedHere(w)).toBe(true)
    expect(waitHere(w)).toBeUndefined()
  })

  test('a watchdog\'s ticket that reopens for the person (created before the wait) ends it too', LONG, async ($, on) => {
    const w = acmeWorld(on)
    await tickOnce($, w)
    await declare($, ET('14:00'))
    await settle(w)
    expect(pinnedHere(w)).toBe(false)
    w.setFeed(committed([task(SHORT_TASK, 2 * HOUR, ago(48), 'Seat watch: seat not running')]))
    await minutesOn(w, 6)
    expect(pinnedHere(w)).toBe(true)
    expect(waitHere(w)).toBeUndefined()
  })

  test('missed: no note 2 hours after the run, the feed pinning it too; named `run missed`; a late note unpins it again', LONG, async ($, on) => {
    const notes = { text: '' }
    const w = acmeWorld(on, { ticketStatus: ticketWith(notes) })
    await tickOnce($, w)
    // due 1 h 50 min ago: missed 10 minutes from now
    await declare($, `${ET('09:10')}, 2026-10-14 16:15`)
    await settle(w)
    expect(pinnedHere(w)).toBe(false)
    await minutesOn(w, 12)
    expect(pinnedHere(w)).toBe(true)
    expect(titleHere(w).endsWith(' · queued run missed')).toBe(true)
    expect(waitHere(w)).toBeDefined()
    notes.text = note(NOW + 15 * MIN, 'Day one check: on plan.')
    await minutesOn(w, 6)
    expect(pinnedHere(w)).toBe(false)
    expect(titleHere(w).endsWith(' · queued, reports Wed 4:15 PM')).toBe(true)
  })

  test('missed with nothing else on the feed: pinned as the bridge\'s on its own; the person\'s unpin after that stands', LONG, async ($, on) => {
    const w = world(on, { feed: silent(), store: linked, ticketStatus: () => 'network' })
    await tickOnce($, w)
    expect(pinnedHere(w)).toBe(false)
    await declare($, ET('09:10'))
    await settle(w)
    expect(pinnedHere(w)).toBe(false)
    // OW cannot be read: a run whose report cannot be read is unproven, and pinned once its grace is over
    await minutesOn(w, 12)
    expect(pinnedHere(w)).toBe(true)
    expect(titleHere(w)).toBe(runMissedTitle('Acme Roofing'))
    expect(pinRecord(w)).toEqual({ projectId: ACME, client: 'Acme Roofing', byUs: true, waiting: true })
    ;(w.threads.get(SELF) as { pinned: boolean }).pinned = false
    await minutesOn(w, 11)
    expect(pinnedHere(w)).toBe(false)
  })

  test('`waiting clear` takes it back: the feed pins the thread again', LONG, async ($, on) => {
    const w = acmeWorld(on)
    await tickOnce($, w)
    await declare($, ET('14:00'))
    await settle(w)
    expect(pinnedHere(w)).toBe(false)
    await tool($, 'waiting clear')
    await settle(w)
    expect(waitHere(w)).toBeUndefined()
    expect(pinnedHere(w)).toBe(true)
  })

  test('a question for the person declared after it replaces it, and a wait replaces a question', LONG, async ($, on) => {
    const w = acmeWorld(on)
    await tickOnce($, w)
    await declare($, ET('14:00'))
    await tool($, 'waiting send -- Send the recap?')
    expect(waitHere(w)).toBeUndefined()
    await declare($, ET('14:00'))
    expect((w.stored['mm.waiting'] as Record<string, unknown> | undefined)?.[SELF]).toBeUndefined()
    expect(waitHere(w)).toBeDefined()
  })

  // ⛔ (0.7.140, Rob 2026-12-15: "I manage the non-client threads") until 0.7.139 the answer told the thread to unpin itself and the
  // bridge took the missed run's pin off once the note landed. A non-client thread's pin now stays: the person's pin through the
  // wait, and the bridge's missed-run pin after the note lands.
  test('a thread linked to no project (an internal thread of the person\'s own): its pin stays through the wait; the bridge pins it once for a missed run, and that pin stays when the note lands', LONG, async ($, on) => {
    const notes = { text: '' }
    const w = world(on, { feed: committed(), ticketStatus: ticketWith(notes), self: { sessionId: SELF, title: 'Seat watch fix', pinned: true, isArchived: false, lastActivityAt: ago(0) } })
    await tickOnce($, w)
    const said = await declare($, ET('09:10'))
    expect(said).toBe(runWaitNotedUnlinked({ runs: [{ at: runTime(ET('09:10')) }], ticket: RUN_TICKET, tag: TAG }))
    expect(said).not.toContain('pinned false')
    expect(waitHere(w)?.project).toBeUndefined()
    // the person's pin stays through the wait: nothing takes it off
    await minutesOn(w, 6)
    expect(pinnedHere(w)).toBe(true)
    // the person unpins it; the missed run pins it again
    ;(w.threads.get(SELF) as { pinned: boolean }).pinned = false
    await minutesOn(w, 6)
    expect(pinnedHere(w)).toBe(true)
    expect(titleHere(w)).toBe('Seat watch fix')
    expect(waitHere(w)?.repinned).toBeDefined()
    notes.text = note(NOW + 13 * MIN, 'Fix check: on plan.')
    await minutesOn(w, 6)
    // the note landed and every run reported: the wait is over, and the pin stays for the person
    expect(pinnedHere(w)).toBe(true)
    expect(waitHere(w)).toBeUndefined()
  })

  // (0.7.140, review of PR 198) the record of the missed run's pin goes when its note lands, as the unpin took it off until 0.7.139:
  // once the person unpins, a later run of the same wait that misses pins it again
  test('a thread linked to no project: a second run that misses after the first one\'s note pins it again once the person unpinned it', LONG, async ($, on) => {
    const notes = { text: '' }
    const w = world(on, { feed: committed(), ticketStatus: ticketWith(notes), self: { sessionId: SELF, title: 'Seat watch fix', pinned: false, isArchived: false, lastActivityAt: ago(0) } })
    await tickOnce($, w)
    await declare($, `${ET('09:10')}, ${ET('11:30')}`)
    // the first run is missed 2 hours after its time (11:10, NOW + 10 minutes)
    await minutesOn(w, 12)
    expect(pinnedHere(w), 'step 1').toBe(true)
    expect(waitHere(w)?.repinned).toBeDefined()
    notes.text = note(NOW + 13 * MIN, 'Fix check: on plan.')
    await minutesOn(w, 6)
    expect(pinnedHere(w), 'step 2').toBe(true)
    expect(waitHere(w)).toBeDefined()
    expect(waitHere(w)?.repinned).toBeUndefined()
    ;(w.threads.get(SELF) as { pinned: boolean }).pinned = false
    await minutesOn(w, 60)
    expect(pinnedHere(w), 'step 3').toBe(false)
    // the second run (11:30) is missed at 13:30, NOW + 150 minutes
    await minutesOn(w, 80)
    expect(pinnedHere(w), 'step 4').toBe(true)
  })

  test('a thread linked to no project: the person\'s unpin of the missed-run pin stands', LONG, async ($, on) => {
    const w = world(on, { feed: committed(), ticketStatus: () => ({ status: 404, body: {} }) })
    await tickOnce($, w)
    await declare($, ET('09:10'))
    await minutesOn(w, 12)
    expect(pinnedHere(w)).toBe(true)
    ;(w.threads.get(SELF) as { pinned: boolean }).pinned = false
    await minutesOn(w, 11)
    expect(pinnedHere(w)).toBe(false)
  })
})

// ⛔ (0.7.115, Rob 2026-12-06: his yes to Claude's recommendation to name the scheduled wait the Queued state, on his principle of
// 2026-12-04: "any wait on automation unpins ... re-pins only when the last retry fails".) Only the command word and the words people
// see change: `waiting queued` is read exactly as `waiting scheduled` is, to the same `mm.runwait` record, and the older word still
// works. /mm status gains one line per wait on record.
describe('0.7.115: the scheduled wait is the Queued state', () => {
  const tail = `${ET('16:15')}, ${ET('14:00')} ticket ${RUN_TICKET.toUpperCase()} fail "FAILED" note "check (" -- Day one and day three`

  test('runWaitArgs: "queued" is read exactly as "scheduled" (the older word, still read), and refused where it is', () => {
    const queued = runWaitArgs(`queued ${tail}`, NOW)
    expect(queued).toEqual({ runs: [runTime(ET('14:00')), runTime(ET('16:15'))], ticket: RUN_TICKET, what: 'Day one and day three', tag: 'check (', fails: ['FAILED'] })
    expect(runWaitArgs(`scheduled ${tail}`, NOW)).toEqual(queued)
    expect(runWaitArgs(`QUEUED ${tail}`, NOW)).toEqual(queued)
    for (const bad of [
      `queued soon ticket ${RUN_TICKET} note "check (" -- no time`,
      `queued ${ET('14:00')} ticket ${RUN_TICKET} -- no note words`,
      `queued ${ET('14:00')} ticket c371d9ef note "check (" -- a short id`,
      `queue ${tail}`,
      `queuedx ${tail}`,
    ]) expect(runWaitArgs(bad, NOW)).toBe(RUN_WAIT_REFUSED)
  })

  test('the tool: "waiting queued" stores the record "waiting scheduled" stores, and both answer as Queued', LONG, async ($, on) => {
    const w = acmeWorld(on)
    const answer = runWaitNoted({ runs: [{ at: runTime(ET('14:00')) }], ticket: RUN_TICKET, tag: TAG })
    expect(answer.startsWith('Recorded as Queued: this thread waits on one armed run (Mon, Oct 12 2 PM ET)')).toBe(true)
    expect(await tool($, `waiting queued ${ET('14:00')} ticket ${RUN_TICKET} note "${TAG}" -- the day-one launch check`)).toBe(answer)
    const queued = JSON.parse(JSON.stringify(waitHere(w)))
    expect(queued).toEqual({ what: 'the day-one launch check', ticket: RUN_TICKET, at: NOW, runs: [{ at: runTime(ET('14:00')) }], base: { mail: 0, pkg: 0, task: 0, ids: [], asks: [] }, project: ACME, tag: TAG })
    expect(await tool($, 'waiting clear')).not.toBe(RUN_WAIT_REFUSED)
    expect(waitHere(w)).toBeUndefined()
    // the older word: the same record, the same answer
    expect(await declare($, ET('14:00'))).toBe(answer)
    expect(waitHere(w)).toEqual(queued)
  })

  test('a thread Queued: the bridge\'s pin comes off, and its name ends with when the automation reports', LONG, async ($, on) => {
    const w = acmeWorld(on, { bridgePins: () => ({ status: 200, body: { ok: true } }) })
    await tickOnce($, w)
    expect(pinnedHere(w)).toBe(true)
    await tool($, `waiting queued ${ET('14:00')} ticket ${RUN_TICKET} note "${TAG}" -- the day-one launch check`)
    await settle(w)
    expect(pinnedHere(w)).toBe(false)
    expect(titleHere(w).endsWith(' · queued, reports 2 PM')).toBe(true)
  })

  test('the words: every label of the Queued state', () => {
    const w = { what: 'the day-one launch check', ticket: RUN_TICKET, runs: [{ at: runTime(ET('14:00')) }] }
    // the end of the thread's name, and a missed run's name
    expect(runWaitSuffix({ kind: 'waiting', due: runTime(ET('14:00')) }, NOW)).toBe('queued, reports 2 PM')
    expect(runWaitSuffix({ kind: 'missed', due: NOW, since: NOW + RUN_GRACE_MS }, NOW)).toBe('queued run missed')
    expect(runWaitSuffix({ kind: 'failed', due: NOW, at: NOW + MIN, word: 'FAILED' }, NOW)).toBe('queued run reported FAILED')
    expect(runWaitSuffix({ kind: 'done', last: NOW }, NOW)).toBe('queued runs reported')
    expect(runMissedTitle('Acme Roofing')).toBe('🔴 Acme Roofing · queued run missed')
    // the band
    expect(runWaitWhy(w, { kind: 'missed', due: runTime(ET('14:00')), since: 0 })).toBe('Pinned for you: queued automation (the day-one launch check) was due Mon, Oct 12 2 PM ET and has not noted ticket c3710000 since. Check that it ran.')
    expect(runWaitWhy(w, { kind: 'failed', due: runTime(ET('14:00')), at: runTime(ET('14:20')), word: 'SHORT' })).toBe('Pinned for you: queued automation (the day-one launch check) noted ticket c3710000 Mon, Oct 12 2:20 PM ET, and its note says SHORT. Read what it found.')
    expect(runWaitWhy(w, { kind: 'waiting', due: runTime(ET('14:00')) })).toBe('Queued, so no pin: the day-one launch check, due Mon, Oct 12 2 PM ET. It is pinned again if its result needs you or it has not noted ticket c3710000 by Mon, Oct 12 4 PM ET.')
    expect(runWaitWhy(w, { kind: 'done', last: runTime(ET('14:00')) })).toBe('No pin needed: the queued automation (the day-one launch check) reported on ticket c3710000 and nothing new for you came of it.')
    // the answers: one run, and several
    expect(runWaitNotedUnlinked({ ...w, tag: 'check (' })).toBe(`Recorded as Queued: this thread waits on one armed run (Mon, Oct 12 2 PM ET), each noting ticket c3710000 in a note that carries "check (". It is not a client's thread, so its pin stays as it is: a non-client thread is unpinned by the person alone (Rob, 2026-12-15: "I manage the non-client threads"). The bridge pins it if a run's note says SHORT or a run has not noted the ticket within 2 hours of its time, and leaves that pin on. "waiting clear" takes it back.`)
    const two = { ...w, runs: [{ at: runTime(ET('14:00')) }, { at: runTime(ET('16:15')) }], tag: 'check (' }
    expect(runWaitNoted(two).startsWith('Recorded as Queued: this thread waits on 2 armed runs (Mon, Oct 12 2 PM ET, Mon, Oct 12 4:15 PM ET), each noting ticket c3710000')).toBe(true)
    expect(runWaitNotedUnlinked(two).startsWith('Recorded as Queued: this thread waits on 2 armed runs (')).toBe(true)
    // the tool's words, and what it answers for words it cannot read
    expect(RUN_WAIT_TOOL_TEXT.startsWith('"waiting queued <when>[, <when>] ticket <ticket id> note "<words>" [fail "<word>"] -- <what the automation does>" says this thread is Queued: what is left in it is held only by automation that is already armed (a launchd one-shot, a runner\'s check, a send queued because a seat is busy, scheduled follow-ups, a retrying write), each <when> as YYYY-MM-DD HH:MM New York time')).toBe(true)
    expect(RUN_WAIT_TOOL_TEXT.endsWith('Never for a run that is not set up yet, or while anything else in the thread still needs the person. "waiting scheduled ..." is the older word for the same thing and still works.')).toBe(true)
    expect(RUN_WAIT_REFUSED.startsWith('Not recorded: say "waiting queued <when>[, <when>] ticket <ticket id> note "<words>" -- <what the run checks>", each <when> as')).toBe(true)
    for (const text of [RUN_WAIT_REFUSED, runWaitNoted(two), runWaitNotedUnlinked(two), runWaitWhy(w, { kind: 'done', last: NOW })]) expect(text).not.toContain('scheduled run')
  })

  test('/mm status: one line per Queued wait on record here, right after the remote control lines; the thread\'s title, or its id', LONG, async ($, on) => {
    const wait = (what: string, at: number) => ({ what, ticket: RUN_TICKET, at: NOW - HOUR, runs: [{ at }] })
    world(on, {
      threads: [thread('local_seat', 'Seat watch fix', 1)],
      store: { 'mm.runwait': { local_seat: wait('the seat watch check', runTime(ET('14:00'))), local_gone: wait('the day-three send', NOW - 3 * HOUR) } },
    })
    const lines = (await mm($, 'status')).split('\n')
    const queued = lines.filter(l => l.startsWith('queued: '))
    expect(queued).toEqual([
      'queued: Seat watch fix · the seat watch check · queued, reports 2 PM',
      // a thread the app does not list: its session id
      'queued: local_gone · the day-three send · queued run missed',
    ])
    const first = lines.indexOf(queued[0] as string)
    expect(lines[first - 1]).toMatch(/^(remote control|app default)/)
    expect(lines[first + 2]).toStartWith('last error:')
  })

  test('/mm status: no Queued wait on record, no line, and the app is not asked for its list for one', LONG, async ($, on) => {
    const w = world(on)
    await mm($, 'status')
    const asked = w.calls.filter(c => c.tool === 'list_sessions').length
    const text = await mm($, 'status')
    expect(text).not.toContain('queued:')
    expect(w.calls.filter(c => c.tool === 'list_sessions').length).toBe(asked)
  })
})
