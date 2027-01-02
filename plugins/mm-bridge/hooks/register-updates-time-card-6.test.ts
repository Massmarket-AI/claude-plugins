// The bridge against a pretend desktop app, feed and store. This file tests a client's thread updated by itself
// (0.5.11), time tracking and quote lines (0.6.0 to 0.7.1), one thread per client, profile switches and pins (0.7.5 to
// 0.7.23), and the reply-package card, Team now and top-level threads (0.7.26 to 0.7.44).
//
// Moved here from register.test.ts on 2026-11-11. Why it is two files: the top of register-world.test-helper.ts, which
// holds the world and helpers the two share.
//
// Split in three on 2026-12-17 so that no file comes near the test runner's limit of 600 seconds a file on a slow CI
// runner: register-updates-time-card.test.ts, register-updates-time-card-2.test.ts and register-updates-time-card-3.test.ts. This is part 3.
// Halved on 2027-01-01 for the same limit on our own runner, where a test takes about 3 times as long as on GitHub's Mac:
// register-updates-time-card-3.test.ts and register-updates-time-card-6.test.ts. No test changed.

import type { On } from 'claude-code'
import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import type { Engine } from 'claude-code/testing'
import type { Feed, FeedQueueTicket, FeedTicket } from './queue'
import { buildLists, cleanTitle, clockText, dateText } from './queue'
import { NEXT_LABEL, NEXT_PAGE, NEXT_SHA, NEXT_TREE, SMS_PAGE, SMS_TREE } from './card-fixture.test-helper'
import { CARD_PAIRS } from './card-pairs.test-helper'
import { VERSION } from './register'
import { DETACH_SELF_NOTE, TOP_LEVEL_STEP, carryKickoff, freshParagraph, freshSaving, lookupOrder, packageArrived, pinReport, readyPackages, signatureOf } from './threads'
import type { PinReport } from './threads'
import { localClock } from './track'
import type { Thread, Call, WorldOptions, Drawing, Kick } from './register-world.test-helper'
import {
  NOW, HOUR, ago, LONG, ACME, BOLT, CEDAR, ME, SELF, SELF_CLI, PKG, CARD_NOT_DRAWN, thread, feed, world, sends,
  threadWrites, BAND_PROPS, PANE, mm, pane, lines, buttons, ACME_TITLE, BOLT_TITLE, CEDAR_TITLE, inOldWords, stepped, steppedUpdate,
  ACME_KICKOFF, ACME_NAMED, CEDAR_KICKOFF, CEDAR_FRESH, UPDATED, SOON, NOT_TAKEN, BOLT_AUTO_UPDATE, markerFirst,
  ACME_SHOWN, PAIRS, declared, tool, bandOf, personClose, buttonsOf, under, acmeFeed, acmeWorld, FOUNDER, TEAMMATE_B,
  packageFor, heldBy, mailFor, ourPin, tickOnce, closeouts, starts, proposals, cedarAlone, START_ALL, kicksIn,
  kickoffsOf, sessionCalls, INTERNAL, skillsOk, TASK, clientTimeBody, param, byPeriods, timeOk, periodsAsked, idsAsked,
  HEAD, TODAY_LINE, PAT_ROW, NUMBERS, LEVERAGE, NOTE_LINE, TRACKED, openTrack, trackHead, trackPart, onlyReads, skill,
  person, tree, L_COPY, L_ROUTER, L_SITE, L_BANK, QUOTE_LINES, PROPOSAL, ON_LINE, NEW_SCOPE, UNMATCHED, PROPOSED,
  linesBody, linesOk, linedWorld, started, notes, ASK_NOTE, bandLines, lineButtons, proof, lastStatus, settledOk,
  proposalOk, RUN_SPANISH, WHY, PROFILES_ROOT, PROFILE_A, PROFILE_B, profileRec, minutesOn, awayLine, DAYS, rowsAsBefore } from './register-world.test-helper'

// ======================================================================== 0.7.34

// (0.7.34, Rob 2026-11-07) "I still think that's the wrong architecture. I think in the side panel there should be a dropdown
// that reveals something that looks just like what we added to the bottom of the daily team photo."
describe('0.7.34: Team now, Needs you now that folds, the pin marks and the no-thread card', () => {
  const MIN = 60_000
  const iso = (ms: number) => new Date(ms).toISOString()
  const asif = (over: Record<string, unknown> = {}) => ({
    name: 'Asif', me: false, bridge_version: '0.7.34', bridge_seen_at: iso(NOW - MIN),
    report: { reported_at: iso(NOW - 4 * MIN), items: [{ project_id: ACME, client: 'Acme Roofing', kind: 'ready', tone: 'yellow', due_at: iso(NOW + 3 * HOUR), pinned: true, why_not: null }], extra: [] },
    running: [{ session_ref: 'r1', client: 'Acme Roofing', project_id: ACME, working: true, auto: false, since: iso(NOW - 25 * MIN), since_capped: false, last_at: iso(NOW - MIN), task: 'reply drafts', title: null }],
    assigned: [],
    ...over,
  })
  const read = (...people: unknown[]) => ({ status: 200, body: { ok: true, at: iso(NOW), role: 'founder', partial: [], people } })
  const teamFetches = (w: { fetched: string[] }) => w.fetched.filter(u => u.endsWith('/api/ext/team-now')).length
  const TOGGLE = 'mm-teamnow-toggle'
  const label = async (ui: Drawing, key: string): Promise<string | undefined> => (await buttons(ui)).find(b => b[0] === key)?.[1]

  describe('Team now', () => {
    test('closed, its one line carries the counts; pressed, it opens on what the photo shows, read at once; pressed again, it closes', async ($, on) => {
      const w = world(on, { feed: feed(), teamNow: () => read(asif()) })
      await tickOnce($, w)
      const ui = await pane($)
      expect(await label(ui, TOGGLE)).toBe('Team now · 1 working  ▸')
      expect((await lines(ui)).some(l => l.startsWith('Asif'))).toBe(false)
      const before = teamFetches(w)
      await ui.press({ key: TOGGLE })
      expect(teamFetches(w)).toBe(before + 1)
      expect(await label(ui, TOGGLE)).toBe('Team now · 1 working  ▾')
      const open = await lines(ui)
      expect(open.some(l => l.startsWith('Asif · 1 pinned') || /^Asif · .*1 pinned/.test(l))).toBe(true)
      expect(open).toContain('  ▶ Acme Roofing · 25m · reply drafts')
      expect(open.some(l => l.startsWith('  ● Acme Roofing · reply ready'))).toBe(true)
      await ui.press({ key: TOGGLE })
      expect((await lines(ui)).some(l => l.startsWith('Asif'))).toBe(false)
      await ui.unmount()
    })

    test('it stays as the person left it, in every thread on this computer', async ($, on) => {
      const w = world(on, { feed: feed(), teamNow: () => read(asif()), store: { 'mm.panel': { teamNow: true, needs: false } } })
      await tickOnce($, w)
      const ui = await pane($)
      expect(await label(ui, TOGGLE)).toBe('Team now · 1 working  ▾')
      expect((await lines(ui)).some(l => l.startsWith('Asif'))).toBe(true)
      // (0.7.77, Rob 2026-11-25: "Need you: still needs to be collapsible") folded as the person left it, as until 0.7.72
      expect(await label(ui, 'mm-needs-toggle')).toBe('Needs you (3)  ▸')
      await ui.unmount()
    })

    test('the read: every minute while it is open, every 5 minutes while it is closed, and the tick of a thread that does not poll asks nothing', LONG, async ($, on) => {
      const w = world(on, { feed: feed(), teamNow: () => read(asif()), store: { 'mm.panel': { teamNow: true } } })
      await tickOnce($, w)
      const open = teamFetches(w)
      expect(open).toBeGreaterThan(0)
      await w.clock.advance(MIN)
      expect(teamFetches(w)).toBe(open + 1)
      w.stored['mm.panel'] = { teamNow: false }
      const closed = teamFetches(w)
      for (let i = 0; i < 4; i++) await w.clock.advance(MIN)
      expect(teamFetches(w)).toBe(closed)
      await w.clock.advance(MIN)
      expect(teamFetches(w)).toBe(closed + 1)
    })

    test('an OW without the route: it says so, and is not asked again for a day; a read that fails keeps the last one', LONG, async ($, on) => {
      let answer: { status: number; body?: unknown } | 'network' = { status: 404 }
      const w = world(on, { feed: feed(), teamNow: () => answer, store: { 'mm.panel': { teamNow: true } } })
      await tickOnce($, w)
      const ui = await pane($)
      expect(await lines(ui)).toContain('Team now is not available yet.')
      const asked = teamFetches(w)
      await w.clock.advance(5 * MIN)
      expect(teamFetches(w)).toBe(asked)
      // opened by a press, it asks all the same
      answer = read(asif())
      await ui.press({ key: TOGGLE })
      await ui.press({ key: TOGGLE })
      expect((await lines(ui)).some(l => l.startsWith('Asif'))).toBe(true)
      answer = 'network'
      await w.clock.advance(MIN)
      expect((await lines(ui)).some(l => l.startsWith('Asif'))).toBe(true)
      await ui.unmount()
    })

    test('a task assigned to a teammate shows as new, and moving to another shows who it came from', async ($, on) => {
      const task = { ticket_ref: 't1', ticket_id: null, client: 'Acme Roofing', project_id: ACME, title: 'Fix the form', at: iso(NOW - 2 * MIN) }
      let team = read(asif({ assigned: [task], running: [] }), { ...asif({ name: 'Nayan', running: [], report: null }) })
      const w = world(on, { feed: feed(), teamNow: () => team, store: { 'mm.panel': { teamNow: true } } })
      await tickOnce($, w)
      const ui = await pane($)
      expect(await lines(ui)).toContain('  → New: Acme Roofing · Fix the form · 2m ago')
      team = read(asif({ assigned: [], running: [] }), asif({ name: 'Nayan', running: [], report: null, assigned: [{ ...task, at: iso(NOW + MIN) }] }))
      await w.clock.advance(MIN)
      const moved = await lines(ui)
      expect(moved.some(l => l.startsWith('  → From Asif: Acme Roofing'))).toBe(true)
      // and it keeps saying so on the next read, while the task is on the list
      await w.clock.advance(MIN)
      expect((await lines(ui)).some(l => l.startsWith('  → From Asif: Acme Roofing'))).toBe(true)
      await ui.unmount()
    })

    test('/mm team says it in text, and sends nothing', async ($, on) => {
      const w = world(on, { feed: feed(), teamNow: () => read(asif()) })
      await tickOnce($, w)
      const text = await mm($, 'team')
      expect(text).toContain('Team now')
      expect(text).toContain('▶ Acme Roofing · 25m · reply drafts')
      expect(sends(w)).toEqual([])
    })
  })

  describe('Needs you now', () => {
    test('it folds, and the rows go with it; the groups under it stay ((0.7.77) the You section folds as it did)', async ($, on) => {
      const w = world(on, { feed: feed(), threads: [] })
      await tickOnce($, w)
      const ui = await pane($)
      expect(await label(ui, 'mm-needs-toggle')).toBe('Needs you (3)  ▾')
      expect((await lines(ui)).some(l => /^\d+\. Cedar Dental: /.test(l))).toBe(true)
      await ui.press({ key: 'mm-needs-toggle' })
      expect(await label(ui, 'mm-needs-toggle')).toBe('Needs you (3)  ▸')
      expect((await lines(ui)).some(l => /^\d+\. Cedar Dental: /.test(l))).toBe(false)
      await ui.press({ key: 'mm-needs-toggle' })
      expect((await lines(ui)).some(l => /^\d+\. Cedar Dental: /.test(l))).toBe(true)
      await ui.unmount()
    })

    test('beside it: how many threads are not started and one button, from one client up', async ($, on) => {
      const w = world(on, { tools: 'start', feed: cedarAlone(), threads: [] })
      await tickOnce($, w)
      const ui = await pane($)
      expect(await lines(ui)).toContain('1 thread not started')
      expect((await buttons(ui)).filter(b => b[0] === 'mm-start-all')).toEqual([['mm-start-all', 'Start missing threads']])
      await ui.unmount()
    })

    test('three missing: the count says so, and still the one button', async ($, on) => {
      const w = world(on, { tools: 'start', feed: feed(), threads: [] })
      await tickOnce($, w)
      const ui = await pane($)
      expect(await lines(ui)).toContain('3 threads not started')
      expect((await buttons(ui)).filter(b => b[0] === 'mm-start-all')).toEqual([['mm-start-all', 'Start missing threads']])
      await ui.unmount()
    })

    test('with none missing, the row holds the heading alone', async ($, on) => {
      const w = world(on, { tools: 'start', feed: feed({ drafts: [], mail: [] }), threads: [thread('local_c', 'Cedar', 5)], store: { 'mm.links': { [CEDAR]: 'local_c' } } })
      await tickOnce($, w)
      const ui = await pane($)
      expect((await lines(ui)).some(l => l.endsWith('not started'))).toBe(false)
      expect((await buttons(ui)).filter(b => b[0] === 'mm-start-all')).toEqual([])
      await ui.unmount()
    })

    test('the marks: ● green on a row whose thread is pinned, ○ amber on one that should be and is not; only a thread that exists says why', async ($, on) => {
      const w = world(on, { feed: feed(), threads: [thread('local_a', 'Roof quote', 30), thread('local_b', 'Bolt', 30)], store: { 'mm.links': { [ACME]: 'local_a', [BOLT]: 'local_b' } } })
      await tickOnce($, w)
      const ui = await pane($)
      const texts = await ui.findAll({ type: 'Text' })
      const marks = texts.filter(t => t.text === '●' || t.text === '○')
      expect(marks.length).toBe(3)
      expect(marks.filter(t => t.text === '●').every(t => t.props.color === 'success')).toBe(true)
      expect(marks.filter(t => t.text === '○').every(t => t.props.color === 'warning')).toBe(true)
      // Cedar has no thread: its row says so, and no second line says it again
      expect(await lines(ui)).not.toContain('not pinned: no thread')
      await ui.unmount()
    })
  })

  describe('the no-thread card (Rob: "still should have started a chip for them"; "Once they had reply packages ready")', () => {
        /** A package ready for a client far outside the pin's window: never pinned, as Neil Winterton, Thornton Credit Therapy and Serenova were on 11-07. */
    const farPackage = () => feed({ mail: [], tickets: {}, drafts: [{ package_id: PKG, project_id: ACME, project_name: 'Acme Roofing — Pat', status: 'prepared', covers_through: ago(3), due_at: new Date(NOW + 60 * HOUR).toISOString(), drafts_ready: 2, project_owner_email: ME }] })

    test('a client due now with no thread: a proposal card, no folder, never a start', async ($, on) => {
      const w = world(on, { tools: 'start', feed: cedarAlone(), threads: [] })
      await tickOnce($, w)
      await w.clock.advance(60_000)
      const cards = sessionCalls(w)
      expect(cards.length).toBe(1)
      expect(cards[0]?.args).toMatchObject({ initiation: 'own_initiative', context: 'fresh', title: expect.stringContaining('Cedar Dental') })
      expect(String(cards[0]?.args.prompt)).toStartWith(`[mm-link ${CEDAR}]`)
      expect(String(cards[0]?.args.background).length).toBeGreaterThanOrEqual(80)
      expect(cards[0]?.args.cwd).toBeUndefined()
      // and no second one on the next ticks
      for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
      expect(sessionCalls(w).length).toBe(1)
    })

    test('a client never pinned whose reply package is ready gets its card however far off the reply is due; it is still not pinned', async ($, on) => {
      const w = world(on, { tools: 'start', feed: farPackage(), threads: [] })
      await tickOnce($, w)
      await w.clock.advance(60_000)
      expect(sessionCalls(w).map(c => String(c.args.prompt))).toEqual([expect.stringContaining(`[mm-link ${ACME}]`)])
    })

    test('a client whose mail has no package yet: no card for 2 hours from the message, so its thread opens with the reply ready; then its card', LONG, async ($, on) => {
      const message = { message_id_key: 'bolt-1', received_at: new Date(NOW - 30 * 60_000).toISOString(), reply_due_at: new Date(NOW + 20 * HOUR).toISOString(), sender: 'client@example.com', subject: 'Question', snippet: 'hello', project_id: BOLT, project_name: 'Bolt Staffing (Sam)', reply_status: 'unanswered', project_owner_email: ME }
      const w = world(on, { tools: 'start', feed: feed({ drafts: [], tickets: {}, mail: [message] }), threads: [] })
      await tickOnce($, w)
      for (let i = 0; i < 60; i++) await w.clock.advance(60_000)
      expect(starts(w)).toEqual([])
      for (let i = 0; i < 40; i++) await w.clock.advance(60_000)
      expect(sessionCalls(w).map(c => String(c.args.prompt))).toEqual([expect.stringContaining(`[mm-link ${BOLT}]`)])
    })

    test('a thread outside the client folder holds none: a card opens where the thread that holds it runs', async ($, on) => {
      on('session.root', () => ({ value: '/somewhere/worktree' }))
      const w = world(on, { tools: 'start', feed: cedarAlone(), threads: [], store: { 'mm.folder': { dir: '/Users/someone/Clients' } } })
      await tickOnce($, w)
      for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
      expect(starts(w)).toEqual([])
    })

    test('the thread that holds it withdraws the card once the client has a thread', async ($, on) => {
      const w = world(on, { tools: 'start', feed: cedarAlone(), threads: [] })
      await tickOnce($, w)
      await w.clock.advance(60_000)
      expect(sessionCalls(w).length).toBe(1)
      const [chip] = w.stored['mm.chips'] as Array<{ taskId: string }>
      w.stored['mm.links'] = { [CEDAR]: 'local_new' }
      await w.clock.advance(15_000)
      expect(w.calls.filter(c => c.tool === 'dismiss_task').map(c => c.args.task_id)).toEqual([chip?.taskId])
      for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
      expect(sessionCalls(w).length).toBe(1)
    })
  })

  describe('H9 (Rob: "this is only impacting what\'s pinning for S9. What\'s pinning for me is correct right now")', () => {
    const H9 = 'has9@massmarket.ai'
    const teammateLate = { ticket_id: 't9', project_id: CEDAR, project_name: 'Cedar Dental', title: 'Build', due_at: new Date(NOW - 3 * HOUR).toISOString(), due_source: 'commitment', assignee_email: 'asif@example.com' }

    test('a teammate\'s late ticket lists nothing for him, and the pin 0.7.33 put on its thread comes off', async ($, on) => {
      const w = world(on, {
        feed: { member: H9, role: 'pm', drafts: [], mail: [], tickets: { overdue: [teammateLate] }, threads: [] } as Feed,
        threads: [thread('local_c', '🔴 Cedar Dental · check on Asif · task 3h late', 5, { pinned: true })],
        store: { 'mm.links': { [CEDAR]: 'local_c' }, 'mm.pins': { local_c: { projectId: CEDAR, client: 'Cedar Dental', byUs: true } } },
      })
      await tickOnce($, w)
      const ui = await pane($)
      expect((await lines(ui)).some(l => l.includes('Cedar Dental'))).toBe(false)
      await ui.unmount()
      expect(w.threads.get('local_c')?.pinned).toBe(false)
    })

    test('his own work pins him as it pins anyone', LONG, async ($, on) => {
      const mine = { ...teammateLate, assignee_email: H9 }
      const w = world(on, { feed: { member: H9, role: 'pm', drafts: [], mail: [], tickets: { overdue: [mine] }, threads: [] } as Feed, threads: [thread('local_c', 'Cedar', 5)], store: { 'mm.links': { [CEDAR]: 'local_c' } } })
      await tickOnce($, w)
      const ui = await pane($)
      // (0.7.73) his You row
      expect((await lines(ui)).some(l => /^\d+\. Cedar Dental: /.test(l))).toBe(true)
      await ui.unmount()
    })
  })
})

describe('0.7.35 (measured 11-07: 73 of 97 pin records were threads of the profile Rob left on 11-05, and NovaProjectY, due Monday, read neither away nor missing)', () => {
  const recOf = (w: { stored: Record<string, unknown> }, pid: string) => (w.stored['mm.last'] as { recs: Record<string, Record<string, unknown>> }).recs[pid]
  /** Forty-five pin records of threads in profile A: they spend the sync's record files before Cedar's link is reached. */
  const farPins = Object.fromEntries(Array.from({ length: 45 }, (_, n) => [`local_p${n}`, ourPin(`${String(n).padStart(8, '0')}-0000-4000-8000-0000000007a1`, `Client ${n}`)]))
  const farFiles = Object.assign({}, ...Array.from({ length: 45 }, (_, n) => profileRec(PROFILE_A, `local_p${n}`))) as Record<string, { text: string; mtimeMs: number }>
  /** Cedar, due now, linked to its thread in profile A; this thread in profile B. */
  const inB = (on: On, f: Feed, store: Record<string, unknown> = {}, files: Record<string, { text: string; mtimeMs: number }> = {}) =>
    world(on, {
      tools: 'start',
      feed: f,
      threads: [thread('local_other', 'Unrelated notes', 100)],
      files: { ...profileRec(PROFILE_B, SELF), ...profileRec(PROFILE_A, 'local_far'), ...files },
      store: { 'mm.profile': { dir: PROFILE_B, since: NOW - DAYS, from: PROFILE_A }, 'mm.switchPins': { since: NOW - DAYS, at: NOW - DAYS }, 'mm.links': { [CEDAR]: 'local_far' }, 'mm.titles': { local_far: 'Cedar build' }, ...store },
    })

  test('the sync\'s record files spent on other threads: the client still reads as away, is counted as missing, keeps its link, and the app is not asked about it', async ($, on) => {
    const w = inB(on, cedarAlone(), { 'mm.pins': farPins }, farFiles)
    await mm($, '')
    expect(recOf(w, CEDAR)).toMatchObject({ state: 'start', away: true })
    expect((w.stored['mm.last'] as { rowPins: Record<string, unknown> }).rowPins[CEDAR]).toEqual({ pinned: false, why: 'no_thread' })
    expect(w.calls.filter(c => c.tool === 'get_session' && c.args.session_id === 'local_far')).toEqual([])
    expect((w.stored['mm.links'] as Record<string, string>)[CEDAR]).toBe('local_far')
    expect((await kickoffsOf($)).map(k => k.arguments.prompt)).toEqual([expect.stringContaining(`[mm-link ${CEDAR}]`)])
    const ui = await pane($)
    expect(await lines(ui)).toContain('1 thread not started')
    expect((await buttons(ui)).filter(b => b[0] === 'mm-start-all').map(b => b[1])).toEqual(['Start missing threads'])
    await ui.unmount()
  })

  test('a client that pins, its thread in the other profile: its card, carrying which thread that was, no folder, and never a start', async ($, on) => {
    const w = inB(on, cedarAlone())
    await tickOnce($, w)
    await w.clock.advance(60_000)
    const cards = sessionCalls(w)
    expect(cards.length).toBe(1)
    expect(cards[0]?.args).toMatchObject({ initiation: 'own_initiative', context: 'fresh', title: expect.stringContaining('Cedar Dental') })
    expect(String(cards[0]?.args.prompt)).toStartWith(`[mm-link ${CEDAR}]`)
    expect(String(cards[0]?.args.prompt)).toContain('This client\'s last thread is in another Claude profile: thread local_far ("Cedar build")')
    expect(cards[0]?.args.cwd).toBeUndefined()
    for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
    expect(sessionCalls(w).length).toBe(1)
  })

  test('a client that does not pin, its thread in the other profile: its row keeps its Start and no card comes, ready package or not (0.7.13)', async ($, on) => {
    const far = feed({ mail: [], tickets: {}, drafts: [{ package_id: PKG, project_id: CEDAR, project_name: 'Cedar Dental', status: 'prepared', covers_through: ago(3), due_at: new Date(NOW + 60 * HOUR).toISOString(), drafts_ready: 2, project_owner_email: ME }] })
    const w = inB(on, far)
    await tickOnce($, w)
    for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
    expect(recOf(w, CEDAR)).toMatchObject({ state: 'start', away: true })
    expect(sessionCalls(w)).toEqual([])
  })

  test('the card is withdrawn once the client has its own thread here', LONG, async ($, on) => {
    const w = inB(on, cedarAlone())
    await tickOnce($, w)
    await w.clock.advance(60_000)
    expect(sessionCalls(w).length).toBe(1)
    const [chip] = w.stored['mm.chips'] as Array<{ taskId: string }>
    w.threads.set('local_here', thread('local_here', 'Cedar, new', 1))
    w.stored['mm.links'] = { [CEDAR]: 'local_here' }
    for (let i = 0; i < 6; i++) await w.clock.advance(60_000)
    expect(w.calls.filter(c => c.tool === 'dismiss_task').map(c => c.args.task_id)).toEqual([chip?.taskId])
    expect(sessionCalls(w).length).toBe(1)
  })
})

describe('0.7.38 (Rob 2026-11-07: "Any Reply package should appear above the team member tracking. And if one arrives, the side panel should scroll up to the top to see it automatically")', () => {
  const keysOf = async (ui: Parameters<typeof buttons>[0]) => (await buttons(ui)).map(b => b[0])

  test('in a client\'s thread: its reply package first, then Needs you now and its rows, then Team now', LONG, async ($, on) => {
    const w = world(on, { store: { 'mm.links': { [ACME]: SELF } } })
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    for (let i = 0; i < 6; i++) await w.clock.advance(60_000)
    const ui = await pane($)
    expect((await lines(ui)).slice(0, 3)).toEqual(['This thread: Acme Roofing', CARD_NOT_DRAWN, 'Needs you (3)'])
    const keys = await keysOf(ui)
    expect(keys.indexOf('mm-teamnow-toggle')).toBeGreaterThan(keys.indexOf(`drafts:${BOLT}`))
    expect(keys.indexOf('mm-teamnow-toggle')).toBeGreaterThan(keys.indexOf('mm-needs-toggle'))
    await ui.unmount()
  })

  test('a package that arrives is one the last list did not have; never on a thread\'s first list; a teammate\'s or one in prep is none', () => {
    const ready = (packageId: string, over: Record<string, unknown> = {}) => ({ kind: 'ready' as const, packageId, theirs: undefined, ...over })
    expect(readyPackages([ready('b'), ready('a'), ready('a'), { kind: 'ok', packageId: 'c', theirs: undefined }])).toEqual(['a', 'b', 'c'])
    expect(readyPackages([ready('a', { theirs: true }), { kind: 'reply', packageId: 'd', theirs: undefined }, ready('')])).toEqual([])
    expect(packageArrived(null, ['a'])).toBe(false)
    expect(packageArrived([], ['a'])).toBe(true)
    expect(packageArrived(['a'], ['a'])).toBe(false)
    expect(packageArrived(['a', 'b'], ['a'])).toBe(false)
    expect(packageArrived(['a'], ['a', 'b'])).toBe(true)
  })

  test('a sync whose list brings a package does not fail where the surface has no window to move', async ($, on) => {
    const w = world(on, { feed: feed({ drafts: [] }) })
    await tickOnce($, w)
    const ui = await pane($)
    w.setFeed(feed())
    await mm($, '')
    expect((await lines(ui))).toContain('Needs you (3)')
    await ui.unmount()
  })
})

// ======================================================================== 0.7.41: a sent package leaves the pane, and the chat says one waits
// Rob, 2026-11-09, in a client's thread: "I sent the reply package, but it's still showing up in my side panel like I didn't send
// it... Probably should also make it disappear from the side panel once it's sent, whether you send it in the side panel or from
// the chat." And: "it's important that the chat tells them a reply package is waiting in the side panel when there is one."
describe('(0.7.41) a sent package leaves the side pane, and the chat says while one waits', () => {
  const WAITING = 'A reply package for Acme Roofing is waiting in the side pane. Open it there to read and sign it.'
  const NOTICE = JSON.stringify({ type: 'system', content: [{ type: 'text', text: WAITING }] })
  const partText = async ($: Engine) => {
    const view = await $.ui.mount({ plugin: 'mm-bridge', surface: 'desktop', component: 'Pane', requestId: 'mm-view', props: { ...PANE, title: 'Acme Roofing' } })
    const text = (await view.find({ type: 'Markdown' }))?.text ?? ''
    await view.unmount()
    return text
  }
  const bandTexts = async ($: Engine) => {
    const band = await bandOf($)
    const out = { texts: await lines(band), buttons: await buttons(band) }
    await band.unmount()
    return out
  }
  const bash = ($: Engine, command: string) => $.tool.call({ tool: 'Bash', command } as never) as Promise<{ result?: unknown; deny?: string; isError?: boolean }>
  const SEND = `cd /Users/me/Projects/massmarket-ops-control-tower && python3 skills/client-reply-prep/scripts/send_package.py --package ${PKG} --package-sha256 ${'f'.repeat(64)} 2>&1 | tail -20`

  test('a package waiting in this thread\'s pane: one line in the chat that the model never reads, and the band says it while it waits (0.7.49: once the person closed the pane)', LONG, async ($, on) => {
    const w = world(on, { store: { 'mm.links': { [ACME]: SELF } } })
    const person = personClose(on, ACME)
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    // the note to the model, as before, and the notice for the person: a system row, which never reaches the model
    expect(w.appended.length).toBe(1)
    expect(w.appended[0]).toContain('[Massmarket bridge, no reply needed] Acme Roofing Pat: ')
    expect(w.notices).toEqual([NOTICE])
    expect(w.stored['mm.told']).toEqual({ [SELF]: PKG })
    // (0.7.49) the pane opened by itself: the band does not say it
    expect((await bandTexts($)).texts).not.toContain(WAITING)
    // the person closes the pane: from the next sync, the band's waiting line first, with its own button where Drafts was
    person.close()
    await w.clock.advance(60_000)
    const band = await bandTexts($)
    expect(band.texts[0]).toBe(WAITING)
    expect(band.buttons).toEqual([['mm-open-waiting', 'Open the side pane'], ['mm-clear-pin', 'Clear this pin'], ['mm-start-missing', 'Start missing threads (2)']])
    const b = await bandOf($)
    const opened = w.opened.length
    await b.press({ key: 'mm-open-waiting' })
    expect(w.opened.length).toBe(opened + 1)
    expect(w.opened.at(-1)).toEqual({ id: 'mm-queue', title: 'Acme Roofing' })
    await b.unmount()
    // later syncs of the same package say nothing more in the chat
    for (let i = 0; i < 12; i++) await w.clock.advance(60_000)
    expect(w.notices).toEqual([NOTICE])
  })

  test('the package sent from the chat: the next sync takes its page, its card and the band\'s line away (until 0.7.41 they stayed)', LONG, async ($, on) => {
    const w = world(on, { store: { 'mm.links': { [ACME]: SELF } } })
    const person = personClose(on, ACME)
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    expect(await partText($)).toBe('## Acme Roofing\n\n1. What the client sent')
    // (0.7.49) the band says the package waits where the person closed the pane
    person.close()
    await w.clock.advance(60_000)
    expect((await bandTexts($)).texts[0]).toBe(WAITING)
    expect(w.stored['mm.noted']).toMatchObject({ [SELF]: `pkg:${PKG}:${ago(3)}` })
    // OW records the package sent: the feed lists it no more
    w.setFeed(feed({ drafts: [] }))
    for (let i = 0; i < 6; i++) await w.clock.advance(60_000)
    expect(await partText($)).toBe('')
    const ui = await pane($)
    expect(await lines(ui)).not.toContain('This thread: Acme Roofing')
    await ui.unmount()
    const band = await bandTexts($)
    expect(band.texts).not.toContain(WAITING)
    expect(band.buttons.map(x => x[0])).not.toContain('mm-open-waiting')
    // the note to the model comes again only if the client is listed again
    expect((w.stored['mm.noted'] as Record<string, string>)[SELF]).toBeUndefined()
    // and a second sync with nothing listed writes nothing more
    const appended = w.appended.length
    for (let i = 0; i < 6; i++) await w.clock.advance(60_000)
    expect(w.appended.length).toBe(appended)
    expect(w.notices).toEqual([NOTICE])
  })

  test('a run of send_package.py in the thread reads the feed again a second later, as the reply-draft routes do', async ($, on) => {
    const w = world(on, { store: { 'mm.links': { [ACME]: SELF } } })
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    const before = closeouts(w)
    w.setFeed(feed({ drafts: [] }))
    await bash($, SEND)
    expect(w.shell).toEqual([SEND])
    await w.clock.advance(1_000)
    expect(closeouts(w)).toBe(before + 1)
    expect(await partText($)).toBe('')
    // a dry run sends nothing and reads nothing again
    await bash($, `${SEND} --dry-run`)
    await w.clock.advance(1_000)
    expect(closeouts(w)).toBe(before + 1)
  })

  test('⛔ a thread that linked itself gets no line in the chat, as it gets no note', async ($, on) => {
    const w = world(on, { feed: feed({ threads: [declared(ACME, SELF_CLI, 1)] }), self: thread(SELF, 'My roof thread', 1), store: { 'mm.threads': { [SELF_CLI]: { app: SELF, at: NOW } } } })
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({ [ACME]: SELF })
    for (let i = 0; i < 6; i++) await w.clock.advance(60_000)
    expect(w.appended).toEqual([])
    expect(w.notices).toEqual([])
  })
})

// ======================================================================== 0.7.44 (Rob, 2026-11-10)

describe('0.7.44 (Rob, 11-10: "we always want it to be parent threads"): client threads are top-level threads; switch pins follow his own', () => {
  /** A thread another thread started, as the app answers it: its parent named (by id and on the list) and not moved to top level. */
  const child = (sid: string, title: string, hoursAgo: number, parent = 'local_par', over: Record<string, unknown> = {}) =>
    ({ ...thread(sid, title, hoursAgo), parentSessionId: parent, startedBy: parent, detached: false, ...over }) as Thread
  /** The housekeeping notes the bridge sent, as (thread, words). */
  const notes = (w: { acted: () => Call[] }) => sends(w).filter(c => c.args.message === DETACH_SELF_NOTE).map(c => String(c.args.session_id))
  const logOf = (w: { written: Array<{ path: string; text: string }> }) => w.written.filter(f => f.path.endsWith('bridge-notices.log')).map(f => f.text).join('')
  /** The prompt a new thread opens with: its marker first, then the top-level step once, as its second paragraph. */
  const expectStepped = (prompt: unknown, name: string) => {
    const text = String(prompt)
    expect(/^\[mm-link [0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\] /.test(text), name).toBe(true)
    expect(text.split('\n\n')[1], name).toBe(TOP_LEVEL_STEP)
    expect(text.split(TOP_LEVEL_STEP).length - 1, name).toBe(1)
  }
  /** What the app's session tools get from a started thread: the background, then its task. */
  const opened = (args: { prompt: string; background: string }) => `Background (from the session that started this one):\n${args.background}\n\nTask:\n${args.prompt}`
  /** The item the feed gives for a client now: what its signature is made from. */
  const sigOf = (f: Feed, pid: string): string => {
    const it = buildLists(f, NOW).queue.find(i => i.projectId === pid)
    if (!it) throw new Error(`no item for ${pid}`)
    return signatureOf(it)
  }
  const boltOnly = () => feed({ drafts: [], tickets: {} })
  const acmeOnly = () => feed({ mail: [], tickets: {}, threads: [] })

  // ---------------------------------------------------------------- 1. every new client thread detaches itself

  test('kickoffs, a chip and a Start card: every new thread\'s prompt opens with its marker, then the step once, as its second paragraph', async ($, on) => {
    world(on, { tools: 'start' })
    await mm($, '')
    const kicks = await kickoffsOf($)
    expect(kicks.length).toBe(3)
    for (const k of kicks) expectStepped(k.arguments.prompt, `kickoffs ${k.client}`)
  })

  test('a chip (spawn_task) carries the step as its second paragraph', async ($, on) => {
    const w = world(on)
    await mm($, 'start Acme Roofing')
    expect(w.minted().length).toBe(1)
    expectStepped(w.minted()[0]?.args.prompt, 'chip')
    expect(w.minted()[0]?.args.prompt).toBe(stepped(ACME_KICKOFF))
  })

  test('a Start card (start_session own_initiative) carries the step as its second paragraph', async ($, on) => {
    const w = world(on, { tools: 'start', feed: cedarAlone() })
    await tickOnce($, w)
    for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
    expect(proposals(w).length).toBe(1)
    expectStepped(proposals(w)[0]?.args.prompt, 'card')
    expect(proposals(w)[0]?.args.prompt).toBe(stepped(CEDAR_KICKOFF))
  })

  // ⛔ (0.7.44) Adding the step moves no signature: every record is made from the kickoff without it, as in 0.7.43, so no
  // thread on any computer is updated again by this release. CEDAR_KICKOFF is the literal 0.7.43 sent and recorded.
  test('⛔ signatures do not move: a kickoff\'s record, a chip\'s, and what the new thread then has are the kickoff\'s, as in 0.7.43; the step is in none of them', async ($, on) => {
    const w = world(on, { tools: 'start' })
    await mm($, '')
    const k = (await kickoffsOf($, 'cedar'))[0]?.arguments as { prompt: string; background: string }
    const handed = (w.stored['mm.kickoffs'] as Array<{ projectId: string; signature: string; prompt: string }>).find(r => r.projectId === CEDAR)
    expect(handed).toMatchObject({ signature: `${CEDAR_KICKOFF}\n\n`, prompt: stepped(CEDAR_KICKOFF) })
    expect(handed?.signature).toBe(sigOf(feed(), CEDAR))
    expect(handed?.signature).not.toContain(TOP_LEVEL_STEP)
    // the thread the model starts opens with that prompt: it is linked by it, and has what the kickoff carried
    await $.prompt.submit({ text: opened(k), wait: false, origin: { kind: 'sdk' } } as never)
    expect(w.stored['mm.links']).toMatchObject({ [CEDAR]: SELF })
    expect((w.stored['mm.sent'] as Record<string, { sid: string; sig: string }>)[CEDAR]).toMatchObject({ sid: SELF, sig: `${CEDAR_KICKOFF}\n\n` })
  })

  test('⛔ a thread that opens with a stepped kickoff no record here names (another computer handed it out): the same link and the same signature as the plain kickoff', async ($, on) => {
    const w = world(on)
    await mm($, '')
    await $.prompt.submit({ text: stepped(ACME_KICKOFF), wait: false, origin: { kind: 'composer' } })
    expect(w.stored['mm.links']).toEqual({ [ACME]: SELF })
    const sent = (w.stored['mm.sent'] as Record<string, { sid: string; sig: string }>)[ACME]
    expect(sent?.sid).toBe(SELF)
    expect(sent?.sig).toBe(sigOf(feed(), ACME))
    expect(sent?.sig).toBe(`${inOldWords(ACME_KICKOFF)}\n${ago(3)}\n`)
  })

  // ---------------------------------------------------------------- 2. an update into a child carries the step

  /** Bolt's thread, linked; asked to detach an hour ago, so the housekeeping note leaves it be and the update alone is seen. */
  const boltThread = (on: On, t: Thread, more: Record<string, unknown> = {}) =>
    world(on, { feed: boltOnly(), threads: [t], store: { 'mm.links': { [BOLT]: 'local_b' }, 'mm.detachAsked': { local_b: NOW - HOUR } }, ...more })
  const boltUpdate = BOLT_AUTO_UPDATE('local_b').args.message
  const runToUpdate = async ($: Engine, w: { clock: { advance: (ms: number) => Promise<void> } }) => {
    await tickOnce($, w)
    for (let i = 0; i < 11; i++) await w.clock.advance(60_000)
    await w.clock.advance(3_000)
  }

  test('an update by itself into a thread the app shows as a child (a parent, detached false): the step is its second paragraph; what the thread has is the item\'s signature, as for any thread; the ask is on record', LONG, async ($, on) => {
    const w = boltThread(on, child('local_b', 'Staffing plan', 20))
    await runToUpdate($, w)
    expect(sends(w).map(c => [c.args.session_id, c.args.message])).toEqual([['local_b', steppedUpdate(boltUpdate)]])
    expect(String(sends(w)[0]?.args.message).startsWith(`[mm-link ${BOLT}] `)).toBe(true)
    expect(String(sends(w)[0]?.args.message).split('\n\n')[1]).toBe(TOP_LEVEL_STEP)
    expect((w.stored['mm.sent'] as Record<string, { sid: string; sig: string }>)[BOLT]).toMatchObject({ sid: 'local_b', sig: sigOf(boltOnly(), BOLT) })
    expect((w.stored['mm.detachAsked'] as Record<string, number>).local_b).toBeGreaterThan(NOW)
    // and no housekeeping note beside it
    expect(notes(w)).toEqual([])
  })

  for (const [what, t] of [
    ['detached (moved to top level)', child('local_b', 'Staffing plan', 20, 'local_par', { detached: true })],
    ['no parent', thread('local_b', 'Staffing plan', 20)],
  ] as Array<[string, Thread]>) {
    test(`an update by itself into a thread with ${what}: no step; the same signature on record`, LONG, async ($, on) => {
      const w = boltThread(on, t)
      await runToUpdate($, w)
      expect(sends(w).map(c => [c.args.session_id, c.args.message])).toEqual([['local_b', boltUpdate]])
      expect((w.stored['mm.sent'] as Record<string, { sid: string; sig: string }>)[BOLT]).toMatchObject({ sid: 'local_b', sig: sigOf(boltOnly(), BOLT) })
      expect((w.stored['mm.detachAsked'] as Record<string, number>).local_b).toBe(NOW - HOUR)
    })
  }

  const acmeUpdate = `New since this thread last worked on this client: drafts ready.\n${ACME_KICKOFF}`
  const pressWorld = (on: On, t: Thread, more: Record<string, unknown> = {}) =>
    world(on, { feed: acmeOnly(), threads: [t], store: { 'mm.links': { [ACME]: 'local_a' } }, ...more })

  test('the person\'s Update into a child: the step after its first paragraph; what the thread has is the item\'s signature; the ask is on record', async ($, on) => {
    const w = pressWorld(on, child('local_a', 'Roof quote', 30))
    expect(await mm($, 'update acme roofing')).toBe(`Sent to Acme Roofing's thread: open "${ACME_SHOWN}" under Pinned.`)
    expect(sends(w).map(c => [c.args.session_id, c.args.message])).toEqual([['local_a', steppedUpdate(acmeUpdate)]])
    expect(String(sends(w)[0]?.args.message).split('\n\n')).toEqual([acmeUpdate, TOP_LEVEL_STEP])
    expect((w.stored['mm.sent'] as Record<string, { sid: string; sig: string }>)[ACME]).toMatchObject({ sid: 'local_a', sig: sigOf(acmeOnly(), ACME) })
    expect((w.stored['mm.detachAsked'] as Record<string, number>).local_a).toBe(NOW)
  })

  for (const [what, t, more] of [
    ['detached', child('local_a', 'Roof quote', 30, 'local_par', { detached: true }), {}],
    ['with no parent', thread('local_a', 'Roof quote', 30), {}],
    ['the app not answering for it by id', child('local_a', 'Roof quote', 30), { lookupFails: 'internal error' }],
  ] as Array<[string, Thread, Record<string, unknown>]>) {
    test(`the person's Update into a thread ${what}: no step, the same signature`, async ($, on) => {
      const w = pressWorld(on, t, more)
      await mm($, 'update acme roofing')
      expect(sends(w).map(c => [c.args.session_id, c.args.message])).toEqual([['local_a', acmeUpdate]])
      expect((w.stored['mm.sent'] as Record<string, { sid: string; sig: string }>)[ACME]).toMatchObject({ sid: 'local_a', sig: sigOf(acmeOnly(), ACME) })
      expect(w.stored['mm.detachAsked']).toBeUndefined()
    })
  }

  // ---------------------------------------------------------------- 6. a client thread the bridge links or pins is made top level

  test('(6) a child client thread the sync pins gets the note once: through the app\'s send, logged; a second and third sync send nothing; nothing else changes', LONG, async ($, on) => {
    const w = world(on, { feed: boltOnly(), threads: [child('local_b', 'Staffing plan', 20)], store: { 'mm.links': { [BOLT]: 'local_b' } } })
    await tickOnce($, w)
    expect(w.threads.get('local_b')?.pinned).toBe(true)
    expect(notes(w)).toEqual(['local_b'])
    expect(sends(w)).toHaveLength(1)
    expect((w.stored['mm.detachAsked'] as Record<string, number>).local_b).toBeGreaterThanOrEqual(NOW)
    expect(logOf(w)).toContain('top level: asked local_b (Bolt Staffing) to detach itself (pinned)')
    // ⛔ nothing else of the thread's: its link, pin, name and what it has stay as the sync left them
    expect(w.stored['mm.links']).toEqual({ [BOLT]: 'local_b' })
    expect(w.stored['mm.sent'] ?? {}).toEqual({})
    expect(threadWrites(w).filter(x => !x.startsWith('send_message'))).toEqual([`set_session_title | local_b | ${BOLT_TITLE}`, 'set_pinned | local_b | true'])
    for (let i = 0; i < 2; i++) await w.clock.advance(6 * 60_000)
    expect(notes(w)).toEqual(['local_b'])
  })

  test('(6) a thread at top level gets nothing: detached, or with no parent', LONG, async ($, on) => {
    const w = world(on, {
      feed: feed({ tickets: {} }),
      threads: [child('local_b', 'Staffing plan', 20, 'local_par', { detached: true }), thread('local_a', 'Roof quote', 30)],
      store: { 'mm.links': { [BOLT]: 'local_b', [ACME]: 'local_a' } },
    })
    await tickOnce($, w)
    for (let i = 0; i < 2; i++) await w.clock.advance(6 * 60_000)
    expect(notes(w)).toEqual([])
    expect(w.stored['mm.detachAsked']).toBeUndefined()
  })

  test('(6) no answer from the app for the thread by id: nothing is sent and nothing is on record', LONG, async ($, on) => {
    const w = world(on, { feed: boltOnly(), threads: [child('local_b', 'Staffing plan', 20)], store: { 'mm.links': { [BOLT]: 'local_b' } }, lookupFails: 'internal error' })
    await tickOnce($, w)
    await w.clock.advance(6 * 60_000)
    expect(notes(w)).toEqual([])
    expect(w.stored['mm.detachAsked']).toBeUndefined()
  })

  /** Acme's thread already has what waits for it: no update goes by itself, so a note is the only message it can get. */
  const acmeHas = () => ({ [ACME]: { sid: 'local_a', sig: sigOf(acmeOnly(), ACME), at: NOW - HOUR } })

  test('(6) a thread in use now (active in the last 10 minutes) waits; it gets the note once it is quiet', LONG, async ($, on) => {
    const w = world(on, { feed: acmeOnly(), threads: [child('local_a', 'Roof quote', 0)], store: { 'mm.links': { [ACME]: 'local_a' }, 'mm.sent': acmeHas() } })
    await tickOnce($, w)
    expect(notes(w)).toEqual([])
    for (let i = 0; i < 3; i++) await w.clock.advance(6 * 60_000)
    expect(notes(w)).toEqual(['local_a'])
  })

  test('(6) an update by itself in flight for the client carries the step: no note beside it, then or after', LONG, async ($, on) => {
    // used half a minute ago: the note waits for it to be quiet; by then the update by itself (10 minutes after the mail was
    // first seen) is claimed, and it carries the step
    const w = world(on, { feed: boltOnly(), threads: [child('local_b', 'Staffing plan', 0.01)], store: { 'mm.links': { [BOLT]: 'local_b' } } })
    await tickOnce($, w)
    for (let i = 0; i < 25; i++) await w.clock.advance(60_000)
    await w.clock.advance(3_000)
    expect(sends(w).map(c => [c.args.session_id, c.args.message])).toEqual([['local_b', steppedUpdate(boltUpdate)]])
    expect(notes(w)).toEqual([])
  })

  test('(6) an update claimed by another thread for the client: no note while the claim holds', LONG, async ($, on) => {
    const w = world(on, {
      feed: acmeOnly(),
      threads: [child('local_a', 'Roof quote', 30)],
      store: { 'mm.links': { [ACME]: 'local_a' }, 'mm.sent': acmeHas(), 'mm.updating': { [`${ACME}\n0badc0de`]: { owner: 'local_elsewhere', until: NOW + 7 * 60_000, from: NOW } } },
    })
    await tickOnce($, w)
    expect(notes(w)).toEqual([])
    for (let i = 0; i < 2; i++) await w.clock.advance(6 * 60_000)
    expect(notes(w)).toEqual(['local_a'])
  })

  test('(6) at most 3 notes a sync: five child client threads, three now and two at the next sync', LONG, async ($, on) => {
    const pidOf = (i: number) => `44444444-4444-4444-8444-${String(i).padStart(12, '0')}`
    const w = world(on, {
      feed: feed({ drafts: [], tickets: {}, mail: Array.from({ length: 5 }, (_, i) => mailFor(pidOf(i), `Client ${i}`, 1 + i)) }),
      threads: Array.from({ length: 5 }, (_, i) => child(`local_k${i}`, `Client ${i} work`, 20)),
      store: { 'mm.links': Object.fromEntries(Array.from({ length: 5 }, (_, i) => [pidOf(i), `local_k${i}`])) },
    })
    await tickOnce($, w)
    expect(notes(w)).toHaveLength(3)
    await w.clock.advance(6 * 60_000)
    expect(new Set(notes(w))).toEqual(new Set(Array.from({ length: 5 }, (_, i) => `local_k${i}`)))
    expect(notes(w)).toHaveLength(5)
  })

  test('(6) asked again only after 7 days, and only while the app still shows it a child', LONG, async ($, on) => {
    const w = world(on, { feed: acmeOnly(), threads: [child('local_a', 'Roof quote', 30)], store: { 'mm.links': { [ACME]: 'local_a' }, 'mm.detachAsked': { local_a: NOW - 6 * DAYS } } })
    await tickOnce($, w)
    expect(notes(w)).toEqual([])
    w.stored['mm.detachAsked'] = { local_a: NOW - 7 * DAYS }
    await w.clock.advance(6 * 60_000)
    expect(notes(w)).toEqual(['local_a'])
  })

  test('(6) ⛔ the note in the thread it reaches: an app message (peer), so no link, no record of what it has, and not the person\'s first prompt after a switch', async ($, on) => {
    const w = world(on, { tools: 'start', feed: acmeOnly(), store: { 'mm.profile': { dir: '/x/a', since: NOW - DAYS, from: '/x/b' } } })
    await mm($, '')
    const links = JSON.stringify(w.stored['mm.links'] ?? {})
    await $.prompt.submit({ text: DETACH_SELF_NOTE, wait: false, origin: { kind: 'peer' } } as never)
    expect(w.prompts.at(-1)?.text).toBe(DETACH_SELF_NOTE)
    expect(JSON.stringify(w.stored['mm.links'] ?? {})).toBe(links)
    expect(w.stored['mm.sent']).toBeUndefined()
    // the person's own first prompt still carries the switch routine's line: the note did not count as theirs
    await $.prompt.submit({ text: 'morning', wait: false, origin: { kind: 'composer' } })
    expect(w.prompts.at(-1)?.text).toContain('"Automatic switch routine"')
  })

  // ---------------------------------------------------------------- 7. children under a pinned client thread

  test('(7) under a pinned client thread: another client\'s work, internal work and finished work leave it; its own client\'s and unfinished work stay; never an archived or running one', LONG, async ($, on) => {
    const P = 'local_b'
    const kid = (sid: string, hoursAgo = 20, over: Record<string, unknown> = {}) => child(sid, `${sid} work`, hoursAgo, P, over)
    const w = world(on, {
      feed: feed({ tickets: {} }),
      threads: [
        thread(P, 'Staffing plan', 20),
        kid('local_k1'), // linked to Acme: another client's thread (and a child itself)
        kid('local_k2'), // on Acme by its work (mm.current)
        kid('local_k3'), // on the internal-ops project
        kid('local_k4'), // on Bolt, P's own client
        kid('local_k5'), // no link, no project, finished
        kid('local_k6'), // no link, no project, not finished
        kid('local_k7', 20, { isArchived: true }), // on Acme, but archived
        kid('local_k8', 0), // on Acme, but in use now
      ],
      files: {
        ...profileRec(PROFILE_B, SELF),
        ...profileRec(PROFILE_B, 'local_k5', { postTurnSummary: { status_category: 'completed', status_detail: 'Merged the fix; nothing waiting on you.' } }),
        ...profileRec(PROFILE_B, 'local_k6', { postTurnSummary: { status_category: 'blocked', status_detail: 'Waiting on the client.' } }),
      },
      store: {
        'mm.links': { [BOLT]: P, [ACME]: 'local_k1' },
        'mm.current': {
          local_k2: { pid: ACME, how: 'skill', at: NOW - HOUR },
          local_k3: { pid: INTERNAL, how: 'skill', at: NOW - HOUR },
          local_k4: { pid: BOLT, how: 'skill', at: NOW - HOUR },
          local_k7: { pid: ACME, how: 'skill', at: NOW - HOUR },
          local_k8: { pid: ACME, how: 'skill', at: NOW - HOUR },
        },
      },
    })
    await tickOnce($, w)
    expect(w.threads.get(P)?.pinned).toBe(true)
    expect(notes(w)).toHaveLength(3)
    await w.clock.advance(6 * 60_000)
    expect(new Set(notes(w))).toEqual(new Set(['local_k1', 'local_k2', 'local_k3', 'local_k5']))
    expect(notes(w)).toHaveLength(4)
    const log = logOf(w)
    expect(log).toContain(`top level: asked local_k2 to leave pinned ${P} (Bolt Staffing): on another client's project`)
    expect(log).toContain(`top level: asked local_k3 to leave pinned ${P} (Bolt Staffing): on the internal-ops project`)
    expect(log).toContain(`top level: asked local_k5 to leave pinned ${P} (Bolt Staffing): finished`)
    // the thread linked to Acme is a client thread the bridge links: asked as one (item 6), once
    expect(log).toMatch(/top level: asked local_k1 \(Acme Roofing\) to detach itself \((pinned|linked)\)/)
    // ⛔ the pinned thread itself is at top level: nothing for it
    expect(notes(w)).not.toContain(P)
  })

  test('(7) children of a thread that is not pinned stay where they are', LONG, async ($, on) => {
    const w = world(on, {
      feed: feed({ drafts: [], mail: [], tickets: {} }),
      threads: [thread('local_b', 'Staffing plan', 20), child('local_k2', 'Acme work', 20, 'local_b')],
      store: { 'mm.links': { [BOLT]: 'local_b' }, 'mm.current': { local_k2: { pid: ACME, how: 'skill', at: NOW - HOUR } } },
    })
    await tickOnce($, w)
    await w.clock.advance(6 * 60_000)
    expect(w.threads.get('local_b')?.pinned).toBe(false)
    expect(notes(w)).toEqual([])
  })

  // ---------------------------------------------------------------- 3. pins after a switch

  describe('3. a switch: his own pin stays where he pinned the client\'s thread in the profile he left and did not finish it', () => {
    const SINCE = NOW - 10 * 60_000
    const switched = { dir: PROFILE_B, since: SINCE, from: PROFILE_A }
    /** The founder's feed: Bolt listed by an undated ticket alone (no clock), Cedar's task due in 5 hours (a clock). */
    const boltAndCedar = (): Feed => {
      const base = feed()
      const cedar = { ticket_id: 't1', project_id: CEDAR, project_name: 'Cedar Dental', title: 'Send the intake form', due_at: new Date(NOW + 5 * HOUR).toISOString(), due_source: 'commitment', assignee_email: ME }
      return { ...base, role: 'founder', mail: [], drafts: [], threads: [], tickets: { due_today: [cedar], undated: [{ ticket_id: 'tb', project_id: BOLT, project_name: 'Bolt Staffing (Sam)', title: 'Undated 1', due_at: null, due_source: null, assignee_email: ME }] } } as Feed
    }
    const hisPin = (projectId: string, client: string) => ({ projectId, client, byUs: false })
    /** The client's thread in A, as its record there says: pinned by him, and unfinished unless said otherwise. */
    const inA = (sid: string, over: Record<string, unknown> = {}) => profileRec(PROFILE_A, sid, { isStarred: true, postTurnSummary: { status_category: 'blocked', status_detail: 'Waiting on the client.' }, ...over })
    const inBNow = (on: On, threads: Thread[], store: Record<string, unknown>, files: Record<string, { text: string; mtimeMs: number }> = {}) =>
      world(on, {
        feed: boltAndCedar(),
        threads: [thread('local_other', 'Unrelated notes', 100), ...threads],
        files: { ...profileRec(PROFILE_B, SELF), ...files },
        store: { 'mm.profile': switched, ...store },
      })
    const pinsOf = (w: { stored: Record<string, unknown> }) => (w.stored['mm.pins'] ?? {}) as Record<string, Record<string, unknown>>
    const CARRIED = 'profile switch: Bolt Staffing (22222222-2222-2222-2222-222222222222) stays pinned: you pinned its thread local_ab in the profile you left and it is not finished'

    test('(a) a client with a clock: its thread stays pinned, the bridge\'s (unchanged)', async ($, on) => {
      const w = inBNow(on, [thread('local_c', 'Cedar work', 1, { pinned: true })], { 'mm.links': { [CEDAR]: 'local_c' }, 'mm.pins': { local_c: hisPin(CEDAR, 'Cedar Dental') } })
      await mm($, '')
      expect(w.threads.get('local_c')?.pinned).toBe(true)
      expect(pinsOf(w).local_c).toEqual({ projectId: CEDAR, client: 'Cedar Dental', byUs: true })
    })

    for (const [how, store] of [
      ['its link there (mm.profileLinks)', { 'mm.profileLinks': { [PROFILE_A]: { [BOLT]: 'local_ab' } } }],
      ['the pin record that names the client', { 'mm.pins': { local_ab: hisPin(BOLT, 'Bolt Staffing') } }],
    ] as Array<[string, Record<string, unknown>]>) {
      test(`(b) no clock, his thread in A (found by ${how}) pinned by him and unfinished: it stays pinned here, his record says so, his unpin goes, and it is logged`, async ($, on) => {
        const pins = { local_c1: hisPin(BOLT, 'Bolt Staffing'), ...((store['mm.pins'] as object) ?? {}) }
        const w = inBNow(on, [thread('local_c1', 'Bolt work', 1)], { ...store, 'mm.links': { [BOLT]: 'local_c1' }, 'mm.pins': pins, 'mm.unpinned': { local_c1: { at: NOW - 2 * HOUR, mail: 0, pkg: 0, task: 0 } } }, inA('local_ab'))
        await mm($, '')
        expect(w.threads.get('local_c1')?.pinned).toBe(true)
        expect(pinsOf(w).local_c1).toEqual({ projectId: BOLT, client: 'Bolt Staffing', byUs: false, carried: 'local_ab', at: NOW })
        expect((w.stored['mm.unpinned'] ?? {}) as Record<string, unknown>).toEqual({})
        expect(logOf(w)).toContain(CARRIED)
        // and on the syncs after: still his, still pinned
        for (let i = 0; i < 2; i++) {
          await w.clock.advance(6 * 60_000)
          await mm($, '')
        }
        expect(w.threads.get('local_c1')?.pinned).toBe(true)
        expect(pinsOf(w).local_c1).toMatchObject({ byUs: false, carried: 'local_ab' })
      })
    }

    test('(b) the same, his thread here already pinned: it stays so, with no call to the app', async ($, on) => {
      const w = inBNow(on, [thread('local_c1', 'Bolt work', 1, { pinned: true })], { 'mm.links': { [BOLT]: 'local_c1' }, 'mm.pins': { local_c1: hisPin(BOLT, 'Bolt Staffing') }, 'mm.profileLinks': { [PROFILE_A]: { [BOLT]: 'local_ab' } } }, inA('local_ab'))
      await mm($, '')
      expect(w.threads.get('local_c1')?.pinned).toBe(true)
      expect(w.writes().filter(c => c.startsWith('set_pinned | local_c1'))).toEqual([])
      expect(pinsOf(w).local_c1).toMatchObject({ byUs: false, carried: 'local_ab' })
    })

    for (const [what, store, files] of [
      ['(c) his old pin there was the bridge\'s', { 'mm.pins': { local_c1: hisPin(BOLT, 'Bolt Staffing'), local_ab: ourPin(BOLT, 'Bolt Staffing') } }, inA('local_ab')],
      ['(d) his thread there is finished', { 'mm.profileLinks': { [PROFILE_A]: { [BOLT]: 'local_ab' } } }, inA('local_ab', { postTurnSummary: { status_category: 'completed', status_detail: 'Sent the reply.' } })],
      ['(d) his thread there was not pinned by him', { 'mm.profileLinks': { [PROFILE_A]: { [BOLT]: 'local_ab' } } }, inA('local_ab', { isStarred: false })],
      ['(e) no thread of the client in the profile left', {}, {}],
    ] as Array<[string, Record<string, unknown>, Record<string, { text: string; mtimeMs: number }>]>) {
      test(`${what}: as before, the pin is the bridge's and comes off (no clock)`, async ($, on) => {
        const pins = { local_c1: hisPin(BOLT, 'Bolt Staffing'), ...((store['mm.pins'] as object) ?? {}) }
        const w = inBNow(on, [thread('local_c1', 'Bolt work', 1, { pinned: true })], { ...store, 'mm.links': { [BOLT]: 'local_c1' }, 'mm.pins': pins }, files)
        await mm($, '')
        expect(w.threads.get('local_c1')?.pinned).toBe(false)
        expect(pinsOf(w).local_c1?.carried).toBeUndefined()
        expect(logOf(w)).not.toContain('stays pinned')
      })
    }

    test('(f) his thread there cannot be read: as before (the pin comes off), and the log says it could not read it', async ($, on) => {
      const w = inBNow(on, [thread('local_c1', 'Bolt work', 1, { pinned: true })], { 'mm.links': { [BOLT]: 'local_c1' }, 'mm.pins': { local_c1: hisPin(BOLT, 'Bolt Staffing') }, 'mm.profileLinks': { [PROFILE_A]: { [BOLT]: 'local_gone' } } })
      await mm($, '')
      expect(w.threads.get('local_c1')?.pinned).toBe(false)
      expect(pinsOf(w).local_c1?.carried).toBeUndefined()
      expect(logOf(w)).toContain('profile switch: Bolt Staffing (22222222-2222-2222-2222-222222222222) could not read')
    })
  })

  // ---------------------------------------------------------------- 4. the switch line on the FIRST prompt after a switch

  describe('4. the switch line rides on the first prompt the person types in another account, and once a switch', () => {
    const ACCT_A = 'aaaaaaaa-1111-4111-8111-111111111111'
    const ORG_A = 'aaaaaaaa-2222-4222-8222-222222222222'
    const ACCT_B = 'bbbbbbbb-1111-4111-8111-111111111111'
    const ORG_B = 'bbbbbbbb-2222-4222-8222-222222222222'
    const KEY_A = `${ACCT_A}/${ORG_A}`
    const KEY_B = `${ACCT_B}/${ORG_B}`
    const envOf = (account?: string, org?: string): Record<string, string> => ({
      CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', HOME: '/home/someone',
      ...(account ? { CLAUDE_CODE_ACCOUNT_UUID: account } : {}),
      ...(org ? { CLAUDE_CODE_ORGANIZATION_UUID: org } : {}),
    })
    const routineLines = (w: { prompts: Array<{ text: string }> }) => w.prompts.filter(p => p.text.includes('"Automatic switch routine"'))
    /** In profile B; the sync last ran in A (or, with `profile` null, nothing on record). */
    const inBEnv = (on: On, env: Record<string, string>, store: Record<string, unknown> = {}, tools: 'start' | 'spawn' = 'start') =>
      world(on, {
        tools, env,
        feed: acmeOnly(),
        threads: [thread('local_other', 'Unrelated notes', 100)],
        files: profileRec(PROFILE_B, SELF),
        store: { 'mm.profile': { dir: PROFILE_A, since: NOW - DAYS }, ...store },
      })
    const say = async ($: Engine, text: string) => $.prompt.submit({ text, wait: false, origin: { kind: 'composer' } })
    /** (0.7.178) The sync has the switch on record. On a slow computer `tickOnce` could end before it did, and the prompt then had no switch to tell (CI, 2026-12-27). */
    const recorded = async (w: ReturnType<typeof inBEnv>) => {
      const from = () => (w.stored['mm.profile'] as { from?: unknown } | undefined)?.from
      for (let i = 0; i < 20 && from() === undefined; i++) await w.clock.advance(500)
      expect(from()).toBe(PROFILE_A)
    }

    test('the account changed: the FIRST prompt carries the routine\'s line at once (before any sync here), with --at its own time; the sync\'s record of the same switch after it brings no second line', async ($, on) => {
      const w = inBEnv(on, envOf(ACCT_B, ORG_B), { 'mm.account': { key: KEY_A, since: NOW - DAYS } })
      await say($, 'morning')
      expect(routineLines(w)).toHaveLength(1)
      expect(w.prompts[0]?.text.startsWith('morning\n\n[mm-bridge] You switched Claude profiles')).toBe(true)
      expect(w.prompts[0]?.text).toContain(`"Automatic switch routine" with --at ${NOW}.`)
      expect(w.stored['mm.account']).toEqual({ key: KEY_B, since: NOW, from: KEY_A })
      // the sync runs here: it records the switch into B
      await tickOnce($, w)
      expect(w.stored['mm.profile']).toMatchObject({ dir: PROFILE_B, from: PROFILE_A })
      await say($, 'and this')
      await w.clock.advance(60_000)
      await say($, 'and that')
      expect(routineLines(w)).toHaveLength(1)
      expect(w.prompts.map(p => p.text.split('\n\n')[0])).toEqual(['morning', 'and this', 'and that'])
      expect(starts(w)).toEqual([])
      // ⛔ the ids are kept in mm.account alone: nothing written or logged carries them
      expect(JSON.stringify(w.written)).not.toContain(ACCT_B)
      expect(JSON.stringify(w.written)).not.toContain(ORG_A)
    })

    test('the sync recorded the switch first, then the account is seen on the first prompt: one line, once', async ($, on) => {
      const w = inBEnv(on, envOf(ACCT_B, ORG_B), { 'mm.account': { key: KEY_A, since: NOW - DAYS } })
      await tickOnce($, w)
      await recorded(w)
      await say($, 'morning')
      await say($, 'again')
      expect(routineLines(w)).toHaveLength(1)
      expect(routineLines(w)[0]?.text.startsWith('morning')).toBe(true)
    })

    test('no account in the environment: today\'s behavior (no line before the sync records the switch; then one), and nothing written to mm.account', async ($, on) => {
      const w = inBEnv(on, envOf(), { 'mm.account': { key: KEY_A, since: NOW - DAYS } })
      await say($, 'morning')
      expect(routineLines(w)).toHaveLength(0)
      await tickOnce($, w)
      await recorded(w)
      await say($, 'next')
      await say($, 'again')
      expect(routineLines(w).map(p => p.text.split('\n\n')[0])).toEqual(['next'])
      expect(w.stored['mm.account']).toEqual({ key: KEY_A, since: NOW - DAYS })
    })

    test('one of the two ids missing: no account detection', async ($, on) => {
      const w = inBEnv(on, envOf(ACCT_B), { 'mm.account': { key: KEY_A, since: NOW - DAYS } })
      await say($, 'morning')
      expect(routineLines(w)).toHaveLength(0)
      expect(w.stored['mm.account']).toEqual({ key: KEY_A, since: NOW - DAYS })
    })

    test('the same account as on record, and no switch recorded: no line', async ($, on) => {
      const w = inBEnv(on, envOf(ACCT_B, ORG_B), { 'mm.account': { key: KEY_B, since: NOW - DAYS }, 'mm.profile': { dir: PROFILE_B, since: NOW - DAYS } })
      await say($, 'morning')
      await tickOnce($, w)
      await say($, 'again')
      expect(routineLines(w)).toHaveLength(0)
      expect(w.stored['mm.account']).toEqual({ key: KEY_B, since: NOW - DAYS })
    })

    // (A world's environment is fixed for its test: the way back to A starts from the store as the way to B left it.)
    test('A to B, then B to A: one line for each switch', async ($, on) => {
      const w = inBEnv(on, envOf(ACCT_B, ORG_B), { 'mm.account': { key: KEY_A, since: NOW - DAYS }, 'mm.profile': { dir: PROFILE_B, since: NOW - DAYS } })
      await say($, 'in B')
      await say($, 'still B')
      expect(routineLines(w).map(p => p.text.split('\n\n')[0])).toEqual(['in B'])
      // what the way back starts from
      expect(w.stored['mm.account']).toEqual({ key: KEY_B, since: NOW, from: KEY_A })
      expect(w.stored['mm.awayTold']).toEqual({ since: NOW - DAYS, keys: [], at: NOW, routine: true, account: NOW })
    })

    test('B to A, the store as A to B left it an hour before: the line again, once, with its own time', async ($, on) => {
      const w = inBEnv(on, envOf(ACCT_A, ORG_A), {
        'mm.account': { key: KEY_B, since: NOW - HOUR, from: KEY_A },
        'mm.awayTold': { since: NOW - DAYS, keys: [], at: NOW - HOUR, routine: true, account: NOW - HOUR },
        'mm.profile': { dir: PROFILE_B, since: NOW - DAYS },
      })
      await say($, 'in A')
      await say($, 'still A')
      expect(routineLines(w).map(p => p.text.split('\n\n')[0])).toEqual(['in A'])
      expect(routineLines(w)[0]?.text).toContain(`--at ${NOW}.`)
      expect(w.stored['mm.account']).toEqual({ key: KEY_A, since: NOW, from: KEY_B })
    })

    test('first run after the upgrade: no mm.account yet and a switch on record: today\'s line, once; the account is written with no switch', async ($, on) => {
      const w = inBEnv(on, envOf(ACCT_B, ORG_B))
      await tickOnce($, w)
      await recorded(w)
      const since = (w.stored['mm.profile'] as { since: number }).since
      await say($, 'morning')
      await say($, 'again')
      expect(routineLines(w)).toHaveLength(1)
      expect(routineLines(w)[0]?.text).toContain(`--at ${since}.`)
      expect(w.stored['mm.account']).toMatchObject({ key: KEY_B })
      expect((w.stored['mm.account'] as { from?: unknown }).from).toBeUndefined()
    })

    test('a thread without start_session leaves the switch on record as it was, for a thread that can carry its line', async ($, on) => {
      const w = inBEnv(on, envOf(ACCT_B, ORG_B), { 'mm.account': { key: KEY_A, since: NOW - DAYS } }, 'spawn')
      // (0.7.177) with a switch on record it looks again for the app's tools, for 3 seconds of this clock (`sessionToolsSoon`)
      const said = say($, 'morning')
      for (let i = 0; i < 7; i++) await w.clock.advance(500)
      await said
      expect(routineLines(w)).toHaveLength(0)
      expect(w.stored['mm.account']).toEqual({ key: KEY_A, since: NOW - DAYS })
    })
  })
})

// ======================================================================== 0.7.53

// (0.7.53, Rob approved 2026-11-11: "You're good to go on all those recommendations") Working manually in browser: a person's browser
// minutes on a client beside that client's row, "needs a client" with one tap to answer, and the end-of-day list. Every client, site
// and person here is made up.
describe('0.7.53: Working manually in browser', () => {
  const MIN = 60_000
  const iso = (ms: number) => new Date(ms).toISOString()
  const DUNE = '44444444-4444-4444-8444-444444444444'
  const Q1 = 'aaaaaaaa-0000-4000-8000-000000000001'
  const Q2 = 'aaaaaaaa-0000-4000-8000-000000000002'
  const line = (over: Record<string, unknown> = {}) => ({
    member_email: ME, project_id: ACME, client: 'Acme Roofing — Pat', site: 'app.gohighlevel.com', title: 'Workflows', last_at: iso(NOW - MIN), minutes: 9,
    no_thread: true, confidence: 'high', member: null, me: true, ...over,
  })
  const ask = (over: Record<string, unknown> = {}) => ({
    id: Q1, stretch_start: iso(NOW - 25 * MIN), stretch_end: iso(NOW - 5 * MIN), minutes: 14, site: 'plumber.example', title: 'Plumber admin',
    choices: [{ project_id: ACME, client: 'Acme Roofing — Pat' }, { project_id: BOLT, client: 'Bolt Staffing (Sam)' }], ...over,
  })
  const read = (over: Record<string, unknown> = {}) => ({
    status: 200, body: { ok: true, as_of: iso(NOW), viewer: { email: ME, founder: false }, lines: [], question: null, confirm: [], questions: 'on', ...over },
  })
  const browserReads = (w: { fetched: string[] }) => w.fetched.filter(u => u.endsWith('/api/ext/browser-now')).length
  const ROW_LINE = 'Working manually in browser · app.gohighlevel.com · Workflows · no thread'

  test('a line goes under its client\'s row; a client with no row is in one short block above Team now ((0.7.73) the browser question sits under the You section)', async ($, on) => {
    const w = world(on, { feed: feed(), browserNow: () => read({ lines: [line(), line({ project_id: DUNE, client: 'Dune Dental', site: 'dune.example', title: 'Booking', no_thread: false })] }) })
    await tickOnce($, w)
    const ui = await pane($)
    const drawn = await lines(ui)
    const acme = drawn.findIndex(l => l.includes('Acme Roofing'))
    expect(acme).toBeGreaterThan(-1)
    expect(drawn.indexOf(ROW_LINE)).toBeGreaterThan(acme)
    // once: under Acme's own row, not in the block as well
    expect(drawn.filter(l => l.includes('app.gohighlevel.com'))).toEqual([ROW_LINE])
    const block = drawn.indexOf('Working manually in browser')
    expect(block).toBeGreaterThan(drawn.indexOf(ROW_LINE))
    expect(drawn[block + 1]).toBe('Dune Dental · dune.example · Booking')
    const keys = (await buttons(ui)).map(b => b[0])
    expect(keys).toContain('mm-teamnow-toggle')
    expect(keys.some(k => k.startsWith('mm-browser:'))).toBe(false)
    // Needs you folded: Acme's row is not drawn, so its line goes to the block
    await ui.press({ key: 'mm-needs-toggle' })
    const folded = await lines(ui)
    expect(folded).toContain('Acme Roofing · app.gohighlevel.com · Workflows · no thread')
    expect(folded).not.toContain(ROW_LINE)
    await ui.unmount()
  })

  test('the question: one tap answers it, the pane says what was saved, and the next read leaves it out', async ($, on) => {
    let now = read({ question: ask() })
    const w = world(on, { feed: feed(), browserNow: () => now, browserAnswer: () => ({ status: 200, body: { ok: true, learned: true, suggest_profile: false } }) })
    await tickOnce($, w)
    const ui = await pane($)
    const drawn = await lines(ui)
    expect(drawn.slice(drawn.indexOf('Needs a client'), drawn.indexOf('Needs a client') + 2)).toEqual(['Needs a client', '14m in the browser · plumber.example · Plumber admin'])
    // (0.7.73) right under the You section, which is the top of the pane (it was above Needs you now)
    expect(drawn.indexOf('Needs a client')).toBeGreaterThan(drawn.indexOf('Needs you (3)'))
    expect((await buttons(ui)).filter(b => b[0].startsWith(`mm-browser:pane:${Q1}`)).map(b => b[1])).toEqual(['Acme Roofing', 'Bolt Staffing', 'Internal', 'Personal'])
    now = read()
    const before = browserReads(w)
    await ui.press({ key: `mm-browser:pane:${Q1}:${ACME}` })
    expect(w.browserPosts.map(p => [p.method, p.body])).toEqual([['POST', { question_id: Q1, answer: 'client', project_id: ACME, from: 'pane' }]])
    expect(w.browserPosts[0]?.headers.Authorization).toBe('Bearer fixture-token-not-a-real-one')
    const after = await lines(ui)
    expect(after).toContain("Saved: Acme Roofing. It won't ask about plumber.example again.")
    expect(after).not.toContain('Needs a client')
    expect(w.toasts).toContain("Saved: Acme Roofing. It won't ask about plumber.example again.")
    expect(browserReads(w)).toBe(before + 1)
    // sends nothing, starts nothing
    expect(sends(w)).toEqual([])
    await ui.unmount()
  })

  test('an answer OW has but its read still lists stays out of the pane; Personal, the first of the day, suggests a Chrome profile', async ($, on) => {
    const w = world(on, { feed: feed(), browserNow: () => read({ question: ask() }), browserAnswer: () => ({ status: 200, body: { ok: true, learned: false, suggest_profile: true } }) })
    await tickOnce($, w)
    const ui = await pane($)
    await ui.press({ key: `mm-browser:pane:${Q1}:personal` })
    expect(w.browserPosts.map(p => p.body)).toEqual([{ question_id: Q1, answer: 'personal', from: 'pane' }])
    const after = await lines(ui)
    expect(after).toContain('Saved: Personal. Tip: a separate Chrome profile for personal browsing keeps it out of the tracker.')
    expect(after).not.toContain('Needs a client')
    // the toast is the short part
    expect(w.toasts).toContain('Saved: Personal.')
    await w.clock.advance(3 * MIN)
    expect(await lines(ui)).not.toContain('Needs a client')
    await ui.unmount()
  })

  test('a refusal stays on the question and says why; no answer at all says so; the buttons stay', async ($, on) => {
    let answer: { status: number; body?: unknown } | 'network' = { status: 403, body: { error: 'That project is not one you can read.', code: 'not_readable' } }
    const w = world(on, { feed: feed(), browserNow: () => read({ question: ask() }), browserAnswer: () => answer })
    await tickOnce($, w)
    const ui = await pane($)
    await ui.press({ key: `mm-browser:pane:${Q1}:${BOLT}` })
    expect(await lines(ui)).toContain("Couldn't save: That project is not one you can read. (HTTP 403)")
    expect(await lines(ui)).toContain('Needs a client')
    answer = 'network'
    await ui.press({ key: `mm-browser:pane:${Q1}:internal` })
    expect(await lines(ui)).toContain("Couldn't save: no answer. Try again in a minute.")
    expect((await buttons(ui)).filter(b => b[0].startsWith(`mm-browser:pane:${Q1}`)).length).toBe(4)
    await ui.unmount()
  })

  test('⛔ the founder\'s pane never asks, whatever OW sends, and names whose line it is', async ($, on) => {
    const w = world(on, {
      feed: feed({ member: FOUNDER, role: 'founder' }),
      browserNow: () => read({ viewer: { email: FOUNDER, founder: true }, question: ask(), confirm: [ask({ id: Q2 })], lines: [line({ member: 'Asif', me: false }), line({ project_id: DUNE, client: 'Dune Dental', member: 'Asif', me: false, no_thread: false, site: 'dune.example', title: '' })] }),
    })
    await tickOnce($, w)
    const ui = await pane($)
    const drawn = await lines(ui)
    expect(drawn).not.toContain('Needs a client')
    expect((await buttons(ui)).some(b => b[0].startsWith('mm-browser:') || b[0] === 'mm-fold:confirm')).toBe(false)
    // nothing of Acme needs the founder, so it has no row: both lines are in the block, each with whose it is
    expect(drawn.slice(drawn.indexOf('Working manually in browser'))).toEqual([
      'Working manually in browser',
      'Asif · Acme Roofing · app.gohighlevel.com · Workflows · no thread',
      'Asif · Dune Dental · dune.example',
      // the person's own clock (CI runs in UTC)
      `Updated ${localClock(NOW)}`,
    ])
    await ui.unmount()
  })

  test('the end-of-day list: closed until opened, one tap each, sent as from the end of day', async ($, on) => {
    const w = world(on, { feed: feed(), browserNow: () => read({ confirm: [ask({ id: Q2, minutes: 12, title: 'Supplier portal', site: 'supplier.example' })] }), browserAnswer: () => ({ status: 200, body: { ok: true, learned: false, suggest_profile: false } }) })
    await tickOnce($, w)
    const ui = await pane($)
    expect((await buttons(ui)).find(b => b[0] === 'mm-fold:confirm')?.[1]).toBe('To confirm today (1)')
    expect(await lines(ui)).not.toContain('Browser time with no client yet. One tap each.')
    await ui.press({ key: 'mm-fold:confirm' })
    const open = await lines(ui)
    const at = open.indexOf('Browser time with no client yet. One tap each.')
    expect(open[at - 1]).toBe('To confirm today (1)')
    expect(open[at + 1]).toBe(`${localClock(NOW - 25 * MIN)} to ${localClock(NOW - 5 * MIN)} · 12m · supplier.example · Supplier portal`)
    await ui.press({ key: `mm-browser:end_of_day:${Q2}:internal` })
    expect(w.browserPosts.map(p => p.body)).toEqual([{ question_id: Q2, answer: 'internal', from: 'end_of_day' }])
    expect(await lines(ui)).toContain('Saved: Internal.')
    expect((await buttons(ui)).some(b => b[0] === 'mm-fold:confirm')).toBe(false)
    await ui.unmount()
  })

  test('read every 3 minutes by the thread that syncs; an OW without the route draws nothing and is not asked again for 6 hours; a line older than 15 minutes goes', LONG, async ($, on) => {
    let answer: { status: number; body?: unknown } | 'network' = { status: 404 }
    const w = world(on, { feed: feed(), browserNow: () => answer })
    await tickOnce($, w)
    const ui = await pane($)
    expect((await lines(ui)).some(l => l.includes('Working manually in browser'))).toBe(false)
    expect(browserReads(w)).toBe(1)
    for (let i = 0; i < 10; i++) await w.clock.advance(MIN)
    expect(browserReads(w)).toBe(1)
    await ui.unmount()
    // a world whose OW has the route
    answer = read({ lines: [line()] })
    w.stored['mm.browser'] = {}
    await w.clock.advance(MIN)
    const reads = browserReads(w)
    expect(reads).toBe(2)
    const ui2 = await pane($)
    expect(await lines(ui2)).toContain(ROW_LINE)
    await w.clock.advance(MIN)
    expect(browserReads(w)).toBe(reads)
    await w.clock.advance(2 * MIN)
    expect(browserReads(w)).toBe(reads + 1)
    // OW stops answering: the last read stands until its line is 15 minutes old
    answer = 'network'
    for (let i = 0; i < 12; i++) await w.clock.advance(MIN)
    expect(await lines(ui2)).not.toContain(ROW_LINE)
    expect(onlyReads(w)).toBe(true)
    await ui2.unmount()
  })

  for (const who of ['teammate', 'founder'] as const) {
    test(`[render proof] the pane as drawn on the desktop: ${who}`, async ($, on) => {
      const founder = who === 'founder'
      const lines2 = founder
        ? [line({ member: 'Asif', me: false }), line({ project_id: DUNE, client: 'Dune Dental', member: 'Nayan', me: false, no_thread: false, site: 'dune.example', title: 'Booking settings' })]
        : [line(), line({ project_id: DUNE, client: 'Dune Dental', no_thread: false, site: 'dune.example', title: 'Booking settings' })]
      const w = world(on, {
        feed: founder ? feed({ member: FOUNDER, role: 'founder' }) : feed(),
        browserNow: () => read({ viewer: { email: founder ? FOUNDER : ME, founder }, lines: lines2, question: founder ? null : ask(), confirm: founder ? [] : [ask({ id: Q2, minutes: 12, title: 'Supplier portal', site: 'supplier.example' })] }),
      })
      await tickOnce($, w)
      const ui = await pane($)
      if (!founder) await ui.press({ key: 'mm-fold:confirm' })
      const drawn = await tree(ui)
      ;(globalThis as unknown as { console?: { log: (s: string) => void } }).console?.log(`RENDER-PROOF browser ${who}\n${drawn.join('\n')}\nEND-RENDER-PROOF`)
      expect(drawn.some(l => l.includes('working manually in browser') || l.includes('Working manually in browser'))).toBe(true)
      // `tree` marks bold text with **
      expect(drawn.some(l => l.endsWith('Needs a client'))).toBe(!founder)
      await ui.unmount()
    })
  }
})
