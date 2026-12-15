// (0.7.133) Plan prep's plan runs (📐) on the build-run feed: the pin and its words, whose thread, the 4-business-hour due time,
// the 9 AM raise, and how a plan run that stops reads.
//
// Rob, 2026-12-14: "It's either going to be that Reply package, or when we have everything we need, it should automatically start
// running the Master Plan authorship and pin when it's time for scope approval. That should be planning, which could be a
// different emoji. The scope always needs to be looked at." The design (control tower handoffs/payment-starts-plan-prep-2026-12-15.md
// §5, §6, §8, §13) was approved 2026-12-15: "Approve all ten". Every client, person and run below is made up.

import { describe, expect, test } from 'claude-code/testing'
import {
  BUILD_DOT, BUILD_RAISE_DEFAULT, PLAN_SCOPE_DUE_HOURS, buildPins, buildRow, buildRunsOf, buildTaskTitle, buildTitle, buildUnpinLine, buildWhy, buildWords,
  buildWorking, clientVerdict, planHelpText, planReviewerOf, raiseMoment, raisedFresh, runVerdict,
} from './build-runs'
import type { BuildRun, BuildVerdict } from './build-runs'
import { addBusinessMs, businessMsBetween } from './business-time'
import { helpText } from './help'
import { buildQueue, clientInTitle, pinReason, pinsNow, rowLine, titleFor } from './queue'
import type { Feed } from './queue'

const MIN = 60_000
const HOUR = 60 * MIN
// Tuesday 2026-12-15, 2:00 PM Eastern
const NOW = Date.parse('2026-12-15T19:00:00Z')
const iso = (t: number) => new Date(t).toISOString()
const OWNER = 'owner-a@example.com'
const PM = 'lead-pm@example.com'
const FOUNDER = 'founder@example.com'
const ACME = '22222222-2222-4222-8222-222222222222'
const TICKET = '7b000000-0000-4000-8000-000000000001'
const BUILD_TICKET = '7b000000-0000-4000-8000-000000000002'

/** One row of the feed's `tickets.build_runs` for a plan run, as OW lists it to the reviewer (`assignee_email`). */
const planRow = (plan_run: Record<string, unknown>, over: Record<string, unknown> = {}) => ({
  ticket_id: TICKET, project_id: ACME, project_name: 'Acme Roofing — Pat', title: 'Make the plan: Acme Roofing Phase 2', assignee_email: OWNER,
  project_owner_email: OWNER, run_kind: 'plan', plan_run: { v: 1, run_id: 'plan-run-1', run_kind: 'plan', updated_at: iso(NOW - 2 * HOUR), asks: [], ...plan_run }, ...over,
})
const planRun = (b: Record<string, unknown>, over: Record<string, unknown> = {}, viewer = OWNER, founder = false): BuildRun => {
  const got = buildRunsOf([planRow(b, over)], viewer, { founder })
  expect(got.length).toBe(1)
  return got[0] as BuildRun
}
const scopeReady = (readyAgo = 2 * HOUR) => ({ state: 'scope_ready', scope_ready_at: iso(NOW - readyAgo), updated_at: iso(NOW - readyAgo) })
const feedWith = (rows: unknown[], over: Partial<Feed> = {}): Feed => ({ member: OWNER, role: 'builder', drafts: [], mail: [], tickets: { build_runs: rows }, ...over }) as Feed
const acme = (f: Feed, now = NOW) => buildQueue(f, now).find(i => i.projectId === ACME)

describe('0.7.133: the 📐 pin and its words', () => {
  test('scope ready: pinned at once, "📐 2h waiting · <Client> · scope ready to review", with the wait clock', () => {
    const v = runVerdict(planRun(scopeReady(2 * HOUR)), NOW)
    expect(v.kind).toBe('scope_ready')
    expect(buildPins(v)).toBe(true)
    expect(BUILD_DOT.scope_ready).toBe('📐')
    expect(buildTitle(v, 'Acme Roofing', NOW)).toBe('📐 2h waiting · Acme Roofing · scope ready to review')
    expect(buildRow(v, 'Acme Roofing', NOW)).toBe('📐 Acme Roofing · scope ready to review · 2h waiting')
    // the clock counts up from when the scope was ready: under an hour it reads "waiting", then whole hours
    expect(buildTitle(runVerdict(planRun(scopeReady(10 * MIN)), NOW), 'Acme Roofing', NOW)).toBe('📐 waiting · Acme Roofing · scope ready to review')
    expect(buildTitle(runVerdict(planRun(scopeReady(5 * HOUR)), NOW), 'Acme Roofing', NOW)).toBe('📐 5h waiting · Acme Roofing · scope ready to review')
    expect(buildTaskTitle(v as Extract<BuildVerdict, { since: number }>)).toBe('Review the scope: Proceed, or say what to change')
  })

  test('planning: "📐 <Client> · planning", never pinned; after Proceed it is writing the plan; a retry within budget stays quiet', () => {
    for (const state of ['planning', 'running', 'resumed']) {
      const v = runVerdict(planRun({ state }), NOW)
      expect(v.kind, state).toBe('planning')
      expect(buildPins(v), state).toBe(false)
      expect(buildWorking(v), state).toBe(true)
      expect(buildTitle(v, 'Acme Roofing', NOW), state).toBe('📐 Acme Roofing · planning')
    }
    expect(BUILD_DOT.planning).toBe('📐')
    const writing = runVerdict(planRun({ state: 'proceed' }), NOW)
    expect(buildTitle(writing, 'Acme Roofing', NOW)).toBe('📐 Acme Roofing · planning · writing the plan')
    expect(buildWhy(writing, 'Acme Roofing', NOW)).toBe('Not pinned: the plan run for Acme Roofing is writing the plan after the scope review. It pins this thread only if it needs you.')
    const retrying = runVerdict(planRun({ state: 'retrying', retry: { class: 'rate_limit', attempt: 1, first_at: iso(NOW - 5 * MIN), next_at: iso(NOW + 5 * MIN), failed: 'Drive answered 429', tried: [] } }), NOW)
    expect(retrying.kind).toBe('planning')
    expect(buildWords(retrying)).toBe('planning · retrying rate limit')
    // the plan went to the client, or the run is done: nothing at all
    expect(runVerdict(planRun({ state: 'plan_sent' }), NOW).kind).toBe('clear')
    expect(runVerdict(planRun({ state: 'done' }), NOW).kind).toBe('clear')
  })

  test('a stop shows 🚧, shared with build runs, worded as a plan\'s: "plan stopped", "plan blocked"', () => {
    const stopped = runVerdict(planRun({ state: 'stopped', updated_at: iso(NOW - HOUR), retry: { class: 'server_error', attempt: 1, first_at: iso(NOW - HOUR), next_at: iso(NOW - 40 * MIN), failed: 'the §10.4a rendering gate failed twice', tried: ['rendered again'] } }), NOW)
    expect(stopped.kind).toBe('stopped')
    expect(BUILD_DOT[stopped.kind as 'stopped']).toBe('🚧')
    expect(buildTitle(stopped, 'Acme Roofing', NOW)).toBe('🚧 1h waiting · Acme Roofing · plan stopped · server error, 2 tries')
    expect(buildWhy(stopped, 'Acme Roofing', NOW)).toContain('Pinned for you: the plan run for Acme Roofing stopped 1 hour ago')
    expect(buildTaskTitle(stopped as Extract<BuildVerdict, { since: number }>)).toBe('Plan stopped: the §10.4a rendering gate failed twice')
    // gave up, or past its retries, or gone quiet: the build runs' retry table decides, as for a build
    expect(buildWords(runVerdict(planRun({ state: 'gave_up' }), NOW))).toBe('plan stopped · error, 1 tries')
    const quiet = runVerdict(planRun({ state: 'retrying', retry: { class: 'timeout', attempt: 1, first_at: iso(NOW - 50 * MIN), next_at: iso(NOW - 30 * MIN), failed: 'claude -p timed out', tried: [] } }), NOW)
    expect(buildWords(quiet)).toBe('plan stopped · run went quiet')
    // an ask only a person can do: pinned at once, whatever the state, as a plan's
    const blocked = runVerdict(planRun({ state: 'blocked', asks: [{ key: 'doc:sow', kind: 'client_supply', what: 'Ask Pat at Acme Roofing for the signed SOW.', found_at: iso(NOW - 30 * MIN) }] }), NOW)
    expect(buildTitle(blocked, 'Acme Roofing', NOW)).toBe('🚧 waiting · Acme Roofing · plan blocked · needs something from the client')
    expect(buildTaskTitle(blocked as Extract<BuildVerdict, { since: number }>)).toBe('Plan blocked: Ask Pat at Acme Roofing for the signed SOW.')
    expect(buildWords(runVerdict(planRun({ state: 'blocked', asks: [] }), NOW))).toBe('plan blocked · needs a person')
    // a build run on the same client keeps its own words
    expect(buildWords(clientVerdict([blocked, runVerdict({ ...planRun({ state: 'needs_person', asks: [] }), kind: 'build' }, NOW)]) as BuildVerdict)).toBe('build blocked · 2 asks')
  })

  test('one verdict per client: blocked, then stopped, then the scope review, then a delivery; building before planning', () => {
    const scope = runVerdict(planRun(scopeReady()), NOW)
    const delivered: BuildVerdict = { kind: 'delivered', since: NOW - HOUR, fresh: NOW - HOUR }
    const stopped = runVerdict(planRun({ state: 'stopped' }), NOW)
    expect(clientVerdict([delivered, scope])?.kind).toBe('scope_ready')
    expect(clientVerdict([scope, stopped])?.kind).toBe('stopped')
    expect(clientVerdict([{ kind: 'planning' }, { kind: 'building' }])?.kind).toBe('building')
    expect(clientVerdict([{ kind: 'planning' }])?.kind).toBe('planning')
  })

  test('the thread names read back to their client', () => {
    expect(clientInTitle('📐 2h waiting · Acme Roofing · scope ready to review')).toBe('Acme Roofing')
    expect(clientInTitle('📐 waiting · Acme Roofing · scope ready to review')).toBe('Acme Roofing')
    expect(clientInTitle('📐 Acme Roofing · planning')).toBe('Acme Roofing')
    expect(clientInTitle('🚧 1h waiting · Acme Roofing · plan stopped · run went quiet')).toBe('Acme Roofing')
  })

  test('the unpin line says what became of the scope review', () => {
    const at = '3:10 PM'
    expect(buildUnpinLine('Acme Roofing', 'scope_ready', [], NOW, at, { after: { kind: 'planning', writing: true } })).toBe('Unpinned: the scope for Acme Roofing is reviewed, and the plan run is writing the plan (3:10 PM).')
    expect(buildUnpinLine('Acme Roofing', 'scope_ready', [], NOW, at, { after: { kind: 'planning' } })).toBe('Unpinned: the plan run for Acme Roofing is rendering the scope again (3:10 PM). It pins this thread again when the new scope is ready.')
    expect(buildUnpinLine('Acme Roofing', 'scope_ready', [], NOW, at)).toBe('Unpinned: the scope for Acme Roofing no longer waits on you (3:10 PM).')
    expect(buildUnpinLine('Acme Roofing', 'blocked', ['the signed SOW'], NOW, at, { plan: true })).toBe('Unpinned: the plan run for Acme Roofing has what it needed (the signed SOW) and is working again (3:10 PM).')
    // a build's line is as it was
    expect(buildUnpinLine('Acme Roofing', 'stopped', [], NOW, at)).toBe('Unpinned: the build run for Acme Roofing no longer needs you (3:10 PM).')
  })
})

describe('0.7.133: whose thread (the client\'s owner, else the lead PM; Rob only on his own clients)', () => {
  test('planReviewerOf: the owner on record; with none, the lead PM; addresses in lower case, anything else is none', () => {
    expect(planReviewerOf('Owner-A@Example.com ', PM)).toBe(OWNER)
    expect(planReviewerOf(null, PM)).toBe(PM)
    expect(planReviewerOf('', PM)).toBe(PM)
    expect(planReviewerOf('not an address', PM)).toBe(PM)
    expect(planReviewerOf(undefined, undefined)).toBe('')
    // the founder reviews only as the owner on record, never as the fallback
    expect(planReviewerOf(FOUNDER, PM)).toBe(FOUNDER)
    expect(planReviewerOf(null, PM)).not.toBe(FOUNDER)
  })

  test('the owner\'s feed pins the owner; a teammate\'s run never reaches another viewer', () => {
    expect(buildRunsOf([planRow(scopeReady())], OWNER).map(r => r.kind)).toEqual(['plan'])
    expect(buildRunsOf([planRow(scopeReady())], 'someone-else@example.com')).toEqual([])
  })

  test('no owner on record: the lead PM\'s feed (the ticket is his) pins him', () => {
    const row = planRow(scopeReady(), { assignee_email: PM, project_owner_email: null })
    expect(buildRunsOf([row], PM, { founder: false }).length).toBe(1)
  })

  test('⛔ the founder: pinned only on a client he holds; never for a teammate\'s client, nor one with no owner (the lead PM\'s)', () => {
    // his own client: pinned
    expect(buildRunsOf([planRow(scopeReady(), { assignee_email: FOUNDER, project_owner_email: FOUNDER })], FOUNDER, { founder: true }).length).toBe(1)
    // a teammate's client assigned to him (today's 1c rule for an unreleased client): dropped on his feed
    expect(buildRunsOf([planRow(scopeReady(), { assignee_email: FOUNDER, project_owner_email: OWNER })], FOUNDER, { founder: true })).toEqual([])
    // no owner on record: the lead PM's, never his
    expect(buildRunsOf([planRow(scopeReady(), { assignee_email: FOUNDER, project_owner_email: null })], FOUNDER, { founder: true })).toEqual([])
    expect(buildRunsOf([planRow(scopeReady(), { assignee_email: FOUNDER, project_owner_email: undefined })], FOUNDER, { founder: true })).toEqual([])
    // ⛔ a BUILD run assigned to him keeps 0.7.130's rule (his flag cases): the guard is the plan run's alone
    const build = { ticket_id: BUILD_TICKET, project_id: ACME, project_name: 'Acme Roofing — Pat', assignee_email: FOUNDER, build_run: { run_id: 'b1', state: 'running', updated_at: iso(NOW - HOUR), asks: [] } }
    expect(buildRunsOf([build], FOUNDER, { founder: true }).length).toBe(1)
    // and in the queue: the founder's feed lists nothing for a teammate's scope
    const f = feedWith([planRow(scopeReady(), { assignee_email: FOUNDER, project_owner_email: OWNER })], { member: FOUNDER, role: 'founder' })
    expect(acme(f)).toBeUndefined()
  })

  test('how OW may send it: `plan_run`, or `build_run` with run_kind plan; a row whose kinds disagree, or an unknown kind, is dropped', () => {
    const r = planRow(scopeReady())
    const { plan_run, ...rest } = r
    // the object under build_run, its own run_kind saying plan
    expect(buildRunsOf([{ ...rest, run_kind: undefined, build_run: plan_run }], OWNER).map(x => x.kind)).toEqual(['plan'])
    // plan_run alone, no run_kind on the row
    expect(buildRunsOf([{ ...rest, run_kind: undefined, plan_run }], OWNER).map(x => x.kind)).toEqual(['plan'])
    // the row says build, the object says plan: dropped
    expect(buildRunsOf([{ ...rest, run_kind: 'build', build_run: plan_run }], OWNER)).toEqual([])
    // a kind this version does not know: dropped
    expect(buildRunsOf([{ ...r, run_kind: 'deploy' }], OWNER)).toEqual([])
    // a plan state on a build run is not a build state: dropped
    expect(buildRunsOf([{ ...rest, run_kind: 'build', build_run: { ...(plan_run as object), run_kind: undefined } }], OWNER)).toEqual([])
    // a build run reads as 0.7.130 read it
    const b = buildRunsOf([{ ...rest, run_kind: undefined, build_run: { run_id: 'b1', state: 'running', updated_at: iso(NOW - HOUR), asks: [] } }], OWNER)
    expect(b.length).toBe(1)
    expect(b[0]?.kind).toBeUndefined()
  })
})

describe('0.7.133: due 4 business hours after the scope is ready (Monday to Friday, Eastern)', () => {
  const ET = (s: string) => Date.parse(s) // the strings below carry their own offset
  const dueOf = (readyAt: number) => {
    const v = runVerdict(planRun({ state: 'scope_ready', scope_ready_at: iso(readyAt), updated_at: iso(readyAt) }), readyAt + MIN)
    expect(v.kind).toBe('scope_ready')
    return (v as Extract<BuildVerdict, { kind: 'scope_ready' }>).due
  }

  test('a weekday afternoon: due 4 hours later, the same day', () => {
    expect(PLAN_SCOPE_DUE_HOURS).toBe(4)
    // Tuesday 2:00 PM ET → Tuesday 6:00 PM ET
    expect(dueOf(ET('2026-12-15T14:00:00-05:00'))).toBe(ET('2026-12-15T18:00:00-05:00'))
  })

  test('late Friday: the weekend does not count', () => {
    // Friday 10:00 PM ET: 2 hours of Friday, then 2 of Monday → Monday 2:00 AM ET
    expect(dueOf(ET('2026-12-18T22:00:00-05:00'))).toBe(ET('2026-12-21T02:00:00-05:00'))
    // Friday 8:00 PM ET lands on Friday's end: read as Friday 11:59 PM, never "Sat 12:00 AM"
    expect(dueOf(ET('2026-12-18T20:00:00-05:00'))).toBe(ET('2026-12-18T23:59:00-05:00'))
  })

  test('ready on a weekend: the clock starts Monday', () => {
    // Saturday noon ET → Monday 4:00 AM ET
    expect(dueOf(ET('2026-12-19T12:00:00-05:00'))).toBe(ET('2026-12-21T04:00:00-05:00'))
    expect(businessMsBetween(ET('2026-12-19T12:00:00-05:00'), dueOf(ET('2026-12-19T12:00:00-05:00')))).toBe(4 * HOUR)
  })

  test('the band says when it is due, and once past, when it was', () => {
    const v = runVerdict(planRun(scopeReady(2 * HOUR)), NOW)
    const why = buildWhy(v, 'Acme Roofing', NOW)
    expect(why).toContain('Pinned for you: the scope for Acme Roofing is ready to review and has waited 2 hours.')
    expect(why).toContain('press Proceed to write the plan')
    expect(why).toContain('type Reprocess there to run Stage 4 again first')
    expect(why).toContain('It is due 4:00 PM, 4 business hours after it was ready')
    const late = runVerdict(planRun(scopeReady(6 * HOUR)), NOW)
    expect(buildWhy(late, 'Acme Roofing', NOW)).toContain('It was due 12:00 PM, 4 business hours after it was ready.')
    // a time on another day names the day
    expect(buildWhy(runVerdict(planRun(scopeReady(26 * HOUR)), NOW), 'Acme Roofing', NOW)).toContain('It was due Mon 4:00 PM')
  })

  test('in the queue: pinned at once, its internal clock is the due time, never red or late', () => {
    const it = acme(feedWith([planRow(scopeReady(2 * HOUR))]))
    expect(it).toBeDefined()
    expect(pinsNow(it as never, NOW)).toBe(true)
    expect(titleFor(it as never, NOW)).toBe('📐 2h waiting · Acme Roofing · scope ready to review')
    expect(rowLine(it as never, NOW)).toBe('📐 Acme Roofing · scope ready to review · 2h waiting')
    expect(it?.internalDue).toBe(addBusinessMs(NOW - 2 * HOUR, 4 * HOUR))
    expect(it?.taskTitles).toEqual(['Review the scope: Proceed, or say what to change'])
    expect(it?.taskIds).toEqual([TICKET])
    expect(pinReason(it as never, NOW)).toContain('It is due 4 PM')
    // past the due time the name still leads with 📐 and the wait clock: never red, never "late"
    const later = acme(feedWith([planRow(scopeReady(6 * HOUR))]))
    expect(titleFor(later as never, NOW)).toBe('📐 6h waiting · Acme Roofing · scope ready to review')
  })

  test('in the queue: a client only planning is named 📐, never pinned; a done plan is nothing', () => {
    const it = acme(feedWith([planRow({ state: 'planning' })]))
    expect(it?.buildOnly).toBe(true)
    expect(titleFor(it as never, NOW)).toBe('📐 Acme Roofing · planning')
    expect(pinsNow(it as never, NOW)).toBe(false)
    expect(pinReason(it as never, NOW)).toBe('Not pinned: the plan run for Acme Roofing is preparing the scope. It pins this thread when the scope is ready to review, or if it needs you.')
    expect(acme(feedWith([planRow({ state: 'plan_sent' })]))).toBeUndefined()
  })
})

describe('0.7.133: raised again at 9 AM on a business day while it waits', () => {
  test('a scope still waiting past 9 AM is new again: re-alerted and pinned over the person\'s unpin', () => {
    // ready Monday 4 PM ET; Tuesday 9 AM ET is the latest raise before Tuesday 2 PM
    const ready = Date.parse('2026-12-14T16:00:00-05:00')
    const raise = raiseMoment(NOW, BUILD_RAISE_DEFAULT)
    expect(raise).toBe(Date.parse('2026-12-15T09:00:00-05:00'))
    const v = runVerdict(planRun({ state: 'scope_ready', scope_ready_at: iso(ready), updated_at: iso(ready) }), NOW)
    expect(buildPins(v)).toBe(true)
    expect(raisedFresh(v as Extract<BuildVerdict, { since: number }>, raise)).toBe(raise)
    const it = acme(feedWith([planRow({ state: 'scope_ready', scope_ready_at: iso(ready), updated_at: iso(ready) })], { build_raise_at: raise }))
    expect(it?.newest.task).toBe(raise)
    // a scope ready after the raise keeps its own time
    const fresh = acme(feedWith([planRow(scopeReady(HOUR))], { build_raise_at: raise }))
    expect(fresh?.newest.task).toBe(NOW - HOUR)
  })

  test('Changes rendered a new scope: its new ready time is something new, so it pins again', () => {
    const before = acme(feedWith([planRow(scopeReady(3 * HOUR))]))
    const after = acme(feedWith([planRow(scopeReady(10 * MIN))]))
    expect((after?.newest.task ?? 0) > (before?.newest.task ?? 0)).toBe(true)
  })
})

describe('0.7.133: mm help plan', () => {
  test('the rules, the emoji, whose thread, the due time and the Proceed words', () => {
    const text = planHelpText(BUILD_RAISE_DEFAULT)
    for (const said of ['📐', 'scope ready to review', '4 business hours (Monday to Friday, Eastern)', 'the lead PM (H9)', 'Rob only on clients he holds', 'Proceed with plan <12>', 'Reprocess', 'Stage 4', '9:00 AM America/New_York']) {
      expect(text, said).toContain(said)
    }
    expect(helpText('plan')).toContain('Proceed with plan <12>')
    expect(helpText('proceed')).toBe(helpText('plan'))
    expect(helpText('')).toContain('"help plan"')
  })
})
