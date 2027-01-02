// (0.7.130) Automatic build runs: the three kinds of stop, the retry table, the 9 AM raise, and how a pinned build reads.
//
// Rob, 2026-12-14: "In some cases, it should probably retry a couple times, like we do for failed LinkedIn messages, but in other
// cases, it should pin immediately, like it needs a login or OTP." · "It needs to have its own color, and the line needs to be
// different, like Build Blocked." · "As soon as there's something that can be provided by a team member or that needs to be
// asked of a client, it should be pinned, even while the thread continues to work." · "there needs to be a timer ... "waiting,"
// "1 hour waiting," and it should go up as the time goes past it". Every client and run below is made up.

import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import {
  BUILD_ASK_KINDS, BUILD_MISSED_GRACE_MS, BUILD_RAISE_DEFAULT, BUILD_RETRY, BUILD_RETRY_CLASSES, RAISE_REFUSED, buildHelpText, buildPins, buildRetryJson, buildRunsOf, buildTitle,
  buildUnpinLine, buildWhy, buildWords, clientVerdict, raiseArgs, raiseMoment, raiseSettingOf, raisedFresh, runVerdict, waitClock,
} from './build-runs'
import type { BuildRun, BuildVerdict } from './build-runs'
import { buildQueue, clientInTitle, ownPins, pinReason, pinsNow, rowLine, threadTitleShort, titleFor } from './queue'
import type { Feed } from './queue'

const MIN = 60_000
const HOUR = 60 * MIN
// Tuesday 2026-12-15, 2:00 PM Eastern
const NOW = Date.parse('2026-12-15T19:00:00Z')
const iso = (t: number) => new Date(t).toISOString()
const ME = 'builder-a@example.com'
const ACME = '11111111-1111-4111-8111-111111111111'
const TICKET = '7a000000-0000-4000-8000-000000000001'
const TICKET2 = '7a000000-0000-4000-8000-000000000002'
const LOGIN = 'Sign in to Acme Roofing\'s HighLevel as agent@ in the server\'s Chrome profile (sub-account Acme Main).'
const OTP = 'Send the 2FA code HighLevel texted to Pat at Acme Roofing.'

/** One row of the feed's `tickets.build_runs`, as OW would send it. */
const row = (build_run: Record<string, unknown>, over: Record<string, unknown> = {}) => ({
  ticket_id: TICKET, project_id: ACME, project_name: 'Acme Roofing — Pat', title: 'Build Phase 1 workflows', assignee_email: ME, build_run, ...over,
})
const run = (b: Record<string, unknown>, over: Record<string, unknown> = {}): BuildRun => {
  const got = buildRunsOf([row({ run_id: 'run-1', updated_at: iso(NOW - 10 * MIN), ...b }, over)], ME)
  expect(got.length).toBe(1)
  return got[0] as BuildRun
}
const loginAsk = (foundAgo = 10 * MIN, over: Record<string, unknown> = {}) => ({ key: 'hl-login:acme', kind: 'login', what: LOGIN, found_at: iso(NOW - foundAgo), ...over })
const retrying = (cls: string, attempt: number, firstAgo: number, nextIn: number, tried: string[] = []) => ({
  state: 'retrying', retry: { class: cls, attempt, first_at: iso(NOW - firstAgo), next_at: iso(NOW + nextIn), failed: 'HighLevel answered 429 on POST /workflows', tried },
})
const feedWith = (rows: unknown[], over: Partial<Feed> = {}): Feed => ({ member: ME, role: 'builder', drafts: [], mail: [], tickets: { build_runs: rows }, ...over }) as Feed
const acme = (f: Feed, now = NOW) => buildQueue(f, now).find(i => i.projectId === ACME)

describe('0.7.130: what a build run means for the viewer', () => {
  test('pin at once: a login, OTP, invite, scope, client supply, payment or decision, whatever the run is doing meanwhile', () => {
    for (const kind of BUILD_ASK_KINDS) {
      for (const state of ['needs_person', 'running', 'retrying', 'resumed']) {
        const v = runVerdict(run({ state, asks: [loginAsk(10 * MIN, { kind })] }), NOW)
        expect(v.kind).toBe('blocked')
        expect(buildPins(v)).toBe(true)
      }
    }
    // a kind this version does not know is still a person's step
    expect(runVerdict(run({ state: 'needs_person', asks: [loginAsk(10 * MIN, { kind: 'captcha' })] }), NOW).kind).toBe('blocked')
    // a run that says it needs a person and names nothing: pinned, saying so
    const unnamed = runVerdict(run({ state: 'needs_person', asks: [] }), NOW)
    expect(unnamed.kind).toBe('blocked')
  })

  test('an ask the run saw done no longer pins; with none left the run is working again', () => {
    const v = runVerdict(run({ state: 'resumed', asks: [loginAsk(2 * HOUR, { done_at: iso(NOW - 5 * MIN) })] }), NOW)
    expect(v).toEqual({ kind: 'building' })
  })

  test('never pin: a run handling it itself (a send queued behind a busy seat) reports running; done is nothing at all', () => {
    expect(runVerdict(run({ state: 'running' }), NOW)).toEqual({ kind: 'building' })
    expect(runVerdict(run({ state: 'done' }), NOW)).toEqual({ kind: 'clear' })
  })

  test('the delivery packet pins (📦) until it is sent', () => {
    const v = runVerdict(run({ state: 'delivered', delivery: { url: 'https://ow.example.com/delivery/abc', videos: 3, unfixed: ['The booking widget colour'] } }), NOW)
    expect(v.kind).toBe('delivered')
    expect(buildWords(v)).toBe('delivery ready')
    expect(buildWhy(v, 'Acme Roofing', NOW)).toBe('Pinned for you: the build run for Acme Roofing finished under an hour ago, and its delivery packet (https://ow.example.com/delivery/abc) is yours: read it, watch its 3 test videos, fix what the run could not ((1) The booking widget colour), then send it. It unpins once the packet is sent.')
  })
})

describe('0.7.130: retry, then pin (the table)', () => {
  test('the table: every class retries within its window, and inside the bridge\'s 2-hour pin as the queued send does', () => {
    for (const c of BUILD_RETRY_CLASSES) {
      const r = BUILD_RETRY[c]
      const spaced = Array.from({ length: r.retries }, (_, i) => r.spacingMin[Math.min(i, r.spacingMin.length - 1)] as number).reduce((a, b) => a + b, 0)
      expect(spaced).toBeLessThanOrEqual(r.windowMin)
      expect(r.windowMin).toBeLessThanOrEqual(110)
      expect(r.retries).toBeGreaterThan(0)
    }
    expect(BUILD_RETRY.rate_limit).toMatchObject({ retries: 3, spacingMin: [5, 15, 60], windowMin: 110 })
    expect(BUILD_RETRY.server_window).toMatchObject({ retries: 21, spacingMin: [5], windowMin: 110 })
    expect(BUILD_MISSED_GRACE_MS).toBe(20 * MIN)
  })

  test('the JSON the run reads carries the same numbers', () => {
    const j = JSON.parse(buildRetryJson()) as { v: number; missed_grace_min: number; classes: Record<string, { retries: number; spacing_min: number[]; window_min: number }> }
    expect(j.v).toBe(1)
    expect(j.missed_grace_min).toBe(20)
    for (const c of BUILD_RETRY_CLASSES) expect(j.classes[c]).toEqual({ retries: BUILD_RETRY[c].retries, spacing_min: [...BUILD_RETRY[c].spacingMin], window_min: BUILD_RETRY[c].windowMin })
  })

  test('a 429 within its budget is quiet (🔨 retrying); past it, or past its window, or gone quiet, it pins with what failed and what was tried', () => {
    const tried = ['14:00 POST /workflows: 429 (Retry-After 60)', '14:05 POST /workflows: 429', '14:20 POST /workflows: 429', '15:20 POST /workflows: 429']
    const quiet = runVerdict(run(retrying('rate_limit', 1, 5 * MIN, 4 * MIN, tried.slice(0, 1))), NOW)
    expect(quiet).toEqual({ kind: 'building', retry: { label: 'rate limit', attempt: 1, retries: 3, nextAt: NOW + 4 * MIN } })
    expect(buildPins(quiet)).toBe(false)
    expect(buildWords(quiet)).toBe('building · retrying rate limit')
    expect(buildPins(runVerdict(run(retrying('rate_limit', 3, 80 * MIN, 20 * MIN, tried.slice(0, 3))), NOW))).toBe(false)

    const over = runVerdict(run(retrying('rate_limit', 4, 85 * MIN, 5 * MIN, tried)), NOW)
    expect(over.kind).toBe('stopped')
    expect(buildWords(over)).toBe('build blocked · rate limit, 5 tries')
    expect(buildWhy(over, 'Acme Roofing', NOW)).toBe(
      `Pinned for you: the build run for Acme Roofing stopped under an hour ago: the rate limit kept failing after 5 tries. What failed: HighLevel answered 429 on POST /workflows. Tried: (1) ${tried[0]} (2) ${tried[1]} (3) ${tried[2]} (4) ${tried[3]} It needs a person to look, and unpins once the run is working again. Still open at the start of the next workday, it is raised again.`,
    )

    const window = runVerdict(run(retrying('rate_limit', 2, 111 * MIN, 5 * MIN)), NOW)
    expect(window).toMatchObject({ kind: 'stopped', why: 'window' })
    expect(buildPins(window)).toBe(true)

    const quietRun = runVerdict(run(retrying('timeout', 1, 30 * MIN, -21 * MIN)), NOW)
    expect(quietRun).toMatchObject({ kind: 'stopped', why: 'missed', since: NOW - MIN })
    expect(buildWords(quietRun)).toBe('build blocked · run went quiet')
    // 19 minutes past its next attempt: still the run's
    expect(runVerdict(run(retrying('timeout', 1, 30 * MIN, -19 * MIN)), NOW).kind).toBe('building')
  })

  test('the run gave up: pinned at once; retrying with no detail is pinned rather than trusted', () => {
    expect(runVerdict(run({ state: 'gave_up', retry: { class: 'server_error', attempt: 2, first_at: iso(NOW - 45 * MIN), failed: 'HighLevel 502 on GET /contacts', tried: ['a', 'b', 'c'] } }), NOW)).toMatchObject({ kind: 'stopped', why: 'gave_up', label: 'server error', attempt: 2 })
    expect(runVerdict(run({ state: 'retrying' }), NOW)).toMatchObject({ kind: 'stopped', why: 'no_detail' })
    // an unknown class gets the strictest budget there is (a timeout's)
    expect(buildPins(runVerdict(run(retrying('quota', 3, 10 * MIN, 5 * MIN)), NOW))).toBe(true)
  })
})

describe('0.7.130: one pin a thread, with one stacked list', () => {
  test('every open ask of the client\'s runs, oldest first; blocked wins over stopped and delivered', () => {
    const a = runVerdict(run({ state: 'running', asks: [loginAsk(30 * MIN)] }), NOW)
    const b = runVerdict(run({ state: 'needs_person', asks: [{ key: 'otp', kind: 'otp', what: OTP, found_at: iso(NOW - 5 * MIN) }] }), NOW)
    const c = runVerdict(run({ state: 'gave_up' }), NOW)
    const v = clientVerdict([c, b, a]) as Extract<BuildVerdict, { kind: 'blocked' }>
    expect(v.kind).toBe('blocked')
    expect(v.asks.map(x => x.what)).toEqual([LOGIN, OTP])
    expect(v.since).toBe(NOW - 30 * MIN)
    expect(v.fresh).toBe(NOW - 5 * MIN)
    expect(buildWords(v)).toBe('build blocked · 2 asks')
    expect(clientVerdict([{ kind: 'building' }])).toEqual({ kind: 'building' })
    expect(clientVerdict([])).toBe(null)
  })

  test('an ask with the same key replaces the earlier one; at most 12 asks and 8 tried lines', () => {
    const r = run({ state: 'needs_person', asks: [loginAsk(30 * MIN), loginAsk(5 * MIN, { what: 'Sign in again: the session expired.' })] })
    expect(r.asks.map(a => a.what)).toEqual(['Sign in again: the session expired.'])
    const many = run({ state: 'needs_person', asks: Array.from({ length: 20 }, (_, i) => ({ key: `k${i}`, kind: 'invite', what: `Accept invite ${i}`, found_at: iso(NOW - i * MIN) })) })
    expect(many.asks.length).toBe(12)
  })

  test('only the viewer\'s own runs: a teammate\'s run on the founder\'s feed never reaches him; a damaged row is dropped', () => {
    expect(buildRunsOf([row({ state: 'needs_person', updated_at: iso(NOW), asks: [loginAsk()] }, { assignee_email: 'someone-else@example.com' })], ME)).toEqual([])
    expect(buildRunsOf([row({ state: 'needs_person', updated_at: iso(NOW) }, { ticket_id: 'not-a-uuid' })], ME)).toEqual([])
    expect(buildRunsOf([row({ state: 'thinking', updated_at: iso(NOW) })], ME)).toEqual([])
    expect(buildRunsOf([row({ state: 'running' })], ME)).toEqual([])
    expect(buildRunsOf(null, ME)).toEqual([])
    expect(buildRunsOf([row({ state: 'running', updated_at: iso(NOW) }, { assignee_email: 'Builder-A@Example.com' })], ME).length).toBe(1)
  })
})

describe('0.7.130: the timer and the names (🚧 waiting, 📦, 🔨)', () => {
  test('waitClock: "waiting" under an hour, then hours, then business days; weekends do not count', () => {
    expect(waitClock(NOW - 10 * MIN, NOW)).toBe('waiting')
    expect(waitClock(NOW - 65 * MIN, NOW)).toBe('1h waiting')
    expect(waitClock(NOW - 23.9 * HOUR, NOW)).toBe('23h waiting')
    expect(waitClock(NOW - 26 * HOUR, NOW)).toBe('1d waiting')
    // Friday 4 PM to Monday 9 AM Eastern: 8 hours of Friday and 9 of Monday
    expect(waitClock(Date.parse('2026-12-11T21:00:00Z'), Date.parse('2026-12-14T14:00:00Z'))).toBe('17h waiting')
  })

  test('the thread\'s name leads with the mark and the timer; the bridge still reads the client from it', () => {
    const v = runVerdict(run({ state: 'needs_person', asks: [loginAsk(70 * MIN)] }), NOW)
    const name = buildTitle(v, 'Acme Roofing', NOW)
    expect(name).toBe('🚧 1h waiting · Acme Roofing · build blocked · needs a login')
    expect(clientInTitle(name)).toBe('Acme Roofing')
    expect(threadTitleShort(name)).toBe('Acme Roofing')
    expect(clientInTitle('🚧 waiting · Acme Roofing · build blocked · needs a 2FA code')).toBe('Acme Roofing')
    expect(clientInTitle('🔨 Acme Roofing · building')).toBe('Acme Roofing')
    expect(clientInTitle('📦 3h waiting · Acme Roofing · delivery ready')).toBe('Acme Roofing')
    expect(buildTitle({ kind: 'building' }, 'Acme Roofing', NOW)).toBe('🔨 Acme Roofing · building')
  })

  test('the unpin line says what was done, or that the packet went', () => {
    expect(buildUnpinLine('Acme Roofing', 'blocked', [LOGIN], NOW, '2:14 PM')).toBe(`Unpinned: the build run for Acme Roofing has what it needed (${LOGIN}) and is working again (2:14 PM).`)
    expect(buildUnpinLine('Acme Roofing', 'delivered', [], NOW, '2:14 PM')).toBe('Unpinned: the delivery packet for Acme Roofing went out (2:14 PM).')
    expect(buildUnpinLine('Acme Roofing', 'stopped', [], NOW, '2:14 PM')).toBe('Unpinned: the build run for Acme Roofing no longer needs you (2:14 PM).')
  })
})

describe('0.7.130: raised again at 9 AM (a setting)', () => {
  const at = (s: string) => Date.parse(s)
  test('the latest business-day 9 AM Eastern at or before now', () => {
    expect(raiseMoment(NOW)).toBe(at('2026-12-15T14:00:00Z'))
    // Tuesday 8 AM: Monday's
    expect(raiseMoment(at('2026-12-15T13:00:00Z'))).toBe(at('2026-12-14T14:00:00Z'))
    // Monday 8 AM, and Saturday noon: Friday's
    expect(raiseMoment(at('2026-12-14T13:00:00Z'))).toBe(at('2026-12-11T14:00:00Z'))
    expect(raiseMoment(at('2026-12-12T17:00:00Z'))).toBe(at('2026-12-11T14:00:00Z'))
    // another zone: 9 AM Central
    expect(raiseMoment(NOW, { hour: 9, minute: 0, tz: 'America/Chicago' })).toBe(at('2026-12-15T15:00:00Z'))
  })

  test('a stop still open past the raise is new again then: re-alerted, and pinned over the person\'s unpin', () => {
    const v = runVerdict(run({ state: 'needs_person', asks: [loginAsk(20 * HOUR)] }), NOW)
    if (!buildPins(v)) throw new Error('expected a pin')
    expect(raisedFresh(v, raiseMoment(NOW))).toBe(raiseMoment(NOW))
    expect(raisedFresh(v, NaN)).toBe(v.fresh)
    // found after this morning's raise: its own time
    const late = runVerdict(run({ state: 'needs_person', asks: [loginAsk(30 * MIN)] }), NOW)
    if (!buildPins(late)) throw new Error('expected a pin')
    expect(raisedFresh(late, raiseMoment(NOW))).toBe(late.fresh)
  })

  test('/mm build-raise: a time, AM/PM, a zone; anything else is refused; a damaged setting is the default', () => {
    expect(raiseArgs('9:00', BUILD_RAISE_DEFAULT)).toEqual({ hour: 9, minute: 0, tz: 'America/New_York' })
    expect(raiseArgs('8am America/Chicago', BUILD_RAISE_DEFAULT)).toEqual({ hour: 8, minute: 0, tz: 'America/Chicago' })
    expect(raiseArgs('12:30 PM', BUILD_RAISE_DEFAULT)).toEqual({ hour: 12, minute: 30, tz: 'America/New_York' })
    for (const bad of ['25:00', '9:75', 'soon', '9:00 Mars/Base', '13pm']) expect(raiseArgs(bad, BUILD_RAISE_DEFAULT)).toBe(RAISE_REFUSED)
    expect(raiseSettingOf({ hour: 40, minute: 0, tz: 'America/New_York' })).toEqual(BUILD_RAISE_DEFAULT)
    expect(raiseSettingOf(null)).toEqual(BUILD_RAISE_DEFAULT)
    expect(buildHelpText(BUILD_RAISE_DEFAULT)).toContain('9:00 AM America/New_York')
  })
})

describe('0.7.130: the queue', () => {
  test('a run that needs a login lists its client, pins at once, and names it 🚧 with its timer; the band\'s sentence has the list', () => {
    const it = acme(feedWith([row({ run_id: 'run-1', state: 'running', updated_at: iso(NOW - 10 * MIN), asks: [loginAsk(10 * MIN)] })]))
    expect(it).toBeDefined()
    expect(pinsNow(it!, NOW)).toBe(true)
    expect(ownPins(it!, NOW)).toBe(true)
    expect(titleFor(it!, NOW)).toBe('🚧 waiting · Acme Roofing · build blocked · needs a login')
    expect(rowLine(it!, NOW)).toBe('🚧 Acme Roofing · build blocked · needs a login · waiting')
    expect(pinReason(it!, NOW)).toBe(`Pinned for you: the build run for Acme Roofing has waited under an hour on one thing only a person can do, and keeps working on the rest meanwhile. (1) ${LOGIN} It unpins once the run sees it done. Still open at the start of the next workday, it is raised again.`)
    expect(it!.taskTitles).toEqual([`Build blocked: ${LOGIN}`])
    // never red: a build's wait is our own clock, not a client's date
    expect(titleFor(it!, NOW + 3 * HOUR)).toBe('🚧 3h waiting · Acme Roofing · build blocked · needs a login')
  })

  test('a 429 retrying within budget lists the client only to name it 🔨, never pinned; past it, pinned', () => {
    const quiet = acme(feedWith([row({ run_id: 'run-1', updated_at: iso(NOW - MIN), ...retrying('rate_limit', 1, 5 * MIN, 4 * MIN) })]))
    expect(quiet?.buildOnly).toBe(true)
    expect(ownPins(quiet!, NOW)).toBe(false)
    expect(titleFor(quiet!, NOW)).toBe('🔨 Acme Roofing · building · retrying rate limit')
    expect(pinReason(quiet!, NOW)).toBe('Not pinned: the build run for Acme Roofing is retrying a rate limit (retry 1 of 3). It pins this thread only if the retries run out or it needs you.')
    const spent = acme(feedWith([row({ run_id: 'run-1', updated_at: iso(NOW - MIN), ...retrying('rate_limit', 4, 85 * MIN, 5 * MIN, ['a', 'b', 'c', 'd']) })]))
    expect(ownPins(spent!, NOW)).toBe(true)
    expect(titleFor(spent!, NOW)).toBe('🚧 waiting · Acme Roofing · build blocked · rate limit, 5 tries')
  })

  test('beside a client\'s reply, a blocked build still names the thread first (always critical); a working one leaves the reply\'s name and is said last', () => {
    const mail = [{ message_id_key: 'm1', received_at: iso(NOW - 2 * HOUR), reply_due_at: iso(NOW + 20 * HOUR), sender: 'pat@example.com', subject: 'Q', snippet: 'hi', project_id: ACME, project_name: 'Acme Roofing — Pat', reply_status: 'unanswered', project_owner_email: ME }]
    const blocked = acme(feedWith([row({ run_id: 'run-1', state: 'running', updated_at: iso(NOW), asks: [loginAsk()] })], { mail } as Partial<Feed>))
    expect(titleFor(blocked!, NOW).startsWith('🚧 waiting · Acme Roofing · build blocked')).toBe(true)
    const working = acme(feedWith([row({ run_id: 'run-1', state: 'running', updated_at: iso(NOW) })], { mail } as Partial<Feed>))
    expect(working?.buildRun).toEqual({ kind: 'building' })
    expect(titleFor(working!, NOW).startsWith('🔨')).toBe(false)
    expect(titleFor(working!, NOW)).toContain('reply')
    // (0.7.166) the name and the row both say the build is under way, and the name still reads as this client's
    expect(titleFor(working!, NOW).endsWith(' · building')).toBe(true)
    expect(rowLine(working!, NOW).endsWith(' · building')).toBe(true)
    expect(rowLine(working!, NOW, { fresh: true }).endsWith(' · building · no thread')).toBe(true)
    expect(clientInTitle(titleFor(working!, NOW))).toBe('Acme Roofing')
    // the run adds words and nothing else: the same clock, the same pin
    const without = acme(feedWith([], { mail } as Partial<Feed>))
    expect(titleFor(working!, NOW)).toBe(`${titleFor(without!, NOW)} · building`)
    expect(pinsNow(working!, NOW)).toBe(pinsNow(without!, NOW))
  })

  test('two runs on one client: one pin, both asks; a new ask is something new (newest.task moves)', () => {
    const one = acme(feedWith([row({ run_id: 'run-1', state: 'running', updated_at: iso(NOW), asks: [loginAsk(30 * MIN)] })]))
    const two = acme(feedWith([
      row({ run_id: 'run-1', state: 'running', updated_at: iso(NOW), asks: [loginAsk(30 * MIN)] }),
      row({ run_id: 'run-2', state: 'needs_person', updated_at: iso(NOW), asks: [{ key: 'otp', kind: 'otp', what: OTP, found_at: iso(NOW - 2 * MIN) }] }, { ticket_id: TICKET2 }),
    ]))
    expect(titleFor(two!, NOW)).toBe('🚧 waiting · Acme Roofing · build blocked · 2 asks')
    expect(two!.newest.task).toBeGreaterThan(one!.newest.task)
    expect(two!.taskIds?.sort()).toEqual([TICKET, TICKET2])
  })

  test('the morning raise moves newest.task while it stays open: the person\'s unpin from yesterday no longer stands', () => {
    const rows = [row({ run_id: 'run-1', state: 'needs_person', updated_at: iso(NOW - 20 * HOUR), asks: [loginAsk(20 * HOUR)] })]
    const before = acme(feedWith(rows))
    const after = acme(feedWith(rows, { build_raise_at: raiseMoment(NOW) }))
    expect(after!.newest.task).toBe(raiseMoment(NOW))
    expect(after!.newest.task).toBeGreaterThan(before!.newest.task)
  })

  test('a teammate\'s build never pins the founder; nothing at all from a feed without the list', () => {
    const founder = buildQueue({ ...feedWith([row({ run_id: 'run-1', state: 'needs_person', updated_at: iso(NOW), asks: [loginAsk()] }, { assignee_email: 'builder-b@example.com' })]), member: 'owner@example.com', role: 'founder' } as Feed, NOW)
    expect(founder.find(i => i.projectId === ACME)).toBeUndefined()
    expect(buildQueue({ member: ME, role: 'builder', drafts: [], mail: [], tickets: {} } as Feed, NOW).length).toBe(0)
  })
})
