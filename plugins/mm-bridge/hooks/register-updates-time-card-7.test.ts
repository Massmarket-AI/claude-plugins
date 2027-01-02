// The bridge against a pretend desktop app, feed and store. This file tests a client's thread updated by itself
// (0.5.11), time tracking and quote lines (0.6.0 to 0.7.1), one thread per client, profile switches and pins (0.7.5 to
// 0.7.23), and the reply-package card, Team now and top-level threads (0.7.26 to 0.7.44).
//
// Moved here from register.test.ts on 2026-11-11. Why it is two files: the top of register-world.test-helper.ts, which
// holds the world and helpers the two share.
//
// Split in three on 2026-12-17 so that no file comes near the test runner's limit of 600 seconds a file on a slow CI
// runner: register-updates-time-card.test.ts, register-updates-time-card-2.test.ts and register-updates-time-card-3.test.ts. This is part 2.
// Halved on 2027-01-01 for the same limit on our own runner, where a test takes about 3 times as long as on GitHub's Mac:
// register-updates-time-card-2.test.ts and register-updates-time-card-5.test.ts. No test changed.
// Then halved again the same day: register-updates-time-card-5.test.ts and register-updates-time-card-7.test.ts.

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
  threadWrites, BAND_PROPS, PANE, mm, pane, lines, buttons, ACME_TITLE, BOLT_TITLE, CEDAR_TITLE, inOldWords, stepped,
  ACME_KICKOFF, ACME_NAMED, CEDAR_KICKOFF, CEDAR_FRESH, UPDATED, SOON, NOT_TAKEN, BOLT_AUTO_UPDATE, markerFirst,
  ACME_SHOWN, PAIRS, declared, tool, bandOf, personClose, buttonsOf, under, acmeFeed, acmeWorld, FOUNDER, TEAMMATE_B,
  packageFor, heldBy, mailFor, ourPin, tickOnce, closeouts, starts, proposals, cedarAlone, START_ALL, kicksIn,
  kickoffsOf, sessionCalls, INTERNAL, skillsOk, TASK, clientTimeBody, param, byPeriods, timeOk, periodsAsked, idsAsked,
  HEAD, TODAY_LINE, PAT_ROW, NUMBERS, LEVERAGE, NOTE_LINE, TRACKED, openTrack, trackHead, trackPart, onlyReads, skill,
  person, tree, L_COPY, L_ROUTER, L_SITE, L_BANK, QUOTE_LINES, PROPOSAL, ON_LINE, NEW_SCOPE, UNMATCHED, PROPOSED,
  linesBody, linesOk, linedWorld, started, notes, ASK_NOTE, bandLines, lineButtons, proof, lastStatus, settledOk,
  proposalOk, RUN_SPANISH, WHY, PROFILES_ROOT, PROFILE_A, PROFILE_B, profileRec, minutesOn, awayLine, DAYS, rowsAsBefore } from './register-world.test-helper'

// ======================================================================== (0.7.10) kickoffs and archived own threads
// Rob, 2026-10-28, backfilling one thread per client: nine clients came back in the next kickoffs batch before their new
// threads' markers linked them; the batch's threads took the asking thread's shell folder after a `cd`; and a client
// whose own thread stayed archived was offered a fresh Start. Rule (10-27/10-28): one thread per client, and Start only
// for a client that never had a thread of its own. Rob, 10-29: the team works from the one folder they allowed the time
// tracker to track, so a client's thread must never start outside it.
describe('0.7.10 (Rob, 10-28): kickoffs never hand a client out twice, start in the client-thread folder, and an archived own thread is restored, never restarted', () => {
  const ROAD = '44444444-4444-4444-8444-444444444444'
  const ROAD_SID = 'local_roaddog'
  const ROAD_OLD_TITLE = '🔴 3h late · Iron Fox Industrial · your draft'
  const unarchives = (w: { calls: Call[] }) => w.calls.filter(c => c.tool === 'unarchive_session').map(c => String(c.args.session_id))
  const roadFeed = (covers = ago(3)): Feed =>
    feed({
      drafts: [{ package_id: `aaaaaaaa-bbbb-4ccc-8ddd-${ROAD.slice(-12)}`, project_id: ROAD, project_name: 'Iron Fox Industrial', status: 'prepared', covers_through: covers, drafts_ready: 1, project_owner_email: ME }],
      mail: [],
      tickets: {},
      threads: [],
    })
  /** Iron Fox on the list, its own thread archived; the app answers unarchive_session as `mode()` says at the time. */
  const roadWorld = (on: On, mode: () => 'refuse' | 'error' | 'silent' | undefined, more: WorldOptions = {}) =>
    world(on, {
      tools: 'start',
      feed: roadFeed(),
      unarchive: mode,
      threads: [thread('local_other', 'Unrelated notes', 100), thread(ROAD_SID, ROAD_OLD_TITLE, 13 * 24, { isArchived: true })],
      ...more,
      store: { 'mm.links': { [ROAD]: ROAD_SID }, ...(more.store ?? {}) },
    })
  const pidOf = (i: number) => `44444444-4444-4444-8444-${String(i).padStart(12, '0')}`
  const tenClients = () => feed({ drafts: [], tickets: {}, mail: Array.from({ length: 10 }, (_, i) => mailFor(pidOf(i), `Client ${i}`, 1 + i)) })
  const pidIn = (k: Kick) => /^\[mm-link ([0-9a-f-]{36})\]/.exec(k.arguments.prompt)?.[1] ?? ''

  // ⛔ (0.7.136, Rob 2026-12-15: "We need to be very careful about how many threads we're running in parallel so their machines don't
  // crash.") Until 0.7.134 the second ask handed out the last two at once, ten threads starting together. A 48 GB computer runs 8 at
  // once: the eight still starting fill it, so the two wait for room, and go once threads have linked and finished their turn (capacity.test.ts)
  test('[10-28, 0.7.136] ten clients on a 48 GB computer (8 at once), kickoffs asked again before the new threads link: the two left wait for room, the eight are named as pending; nobody twice', async ($, on) => {
    const w = world(on, { tools: 'start', feed: tenClients() })
    await mm($, '')
    const first = await tool($, 'kickoffs')
    const batch1 = kicksIn(first)
    expect(batch1.length).toBe(8)
    expect(first.split('\n').at(-1)).toBe('2 more need a thread: once these have started, call mm with "kickoffs" again.')
    // the model does as told, before any of the eight new threads has linked itself
    const second = await tool($, 'kickoffs')
    expect(kicksIn(second)).toEqual([])
    expect(second).toContain(`Already handed out in the last 10 minutes and not linked yet: ${batch1.map(k => k.client).join(', ')}. Do not start them again`)
    expect(second).toContain('2 clients wait for room on this computer: it runs 8 threads at once (48 GB of memory: 8 at once · memory normal · load 0.1 a core · plan normal), and 0 are working now and 8 are starting. Start no more now')
    expect(second).not.toContain('more need')
    // and once more: the same, nothing handed out
    const third = await tool($, 'kickoffs')
    expect(kicksIn(third)).toEqual([])
    expect(third).toContain('Already handed out in the last 10 minutes and not linked yet: ')
    expect(third).toContain('2 clients wait for room on this computer')
    expect(third).not.toBe('No client needs a new thread now.')
    // a single ask for one of the eight is held back too; (0.7.136) and one for either of the two waits for room
    const pending = batch1[0]?.client ?? ''
    const one = await tool($, `kickoffs ${pending}`)
    expect(kicksIn(one)).toEqual([])
    expect(one).toContain(`not linked yet: ${pending}. Do not start it again`)
    const left = Array.from({ length: 10 }, (_, i) => `Client ${i}`).find(c => !batch1.some(k => k.client === c)) ?? ''
    const waits = await tool($, `kickoffs ${left}`)
    expect(kicksIn(waits)).toEqual([])
    expect(waits).toContain('1 client waits for room on this computer')
    // the band's button stays until the threads exist (0.5.25): a press of it only asks kickoffs again, which holds them back
    const band = await bandOf($)
    expect((await buttons(band)).filter(b => b[0] === 'mm-start-missing')).toEqual([['mm-start-missing', 'Start missing threads (10)']])
    await band.unmount()
    expect(starts(w)).toEqual([])
  })

  test('a pending client comes back once KICKOFF_PENDING_MS has passed with its thread still not linked; one that linked does not', async ($, on) => {
    const w = world(on, { tools: 'start', feed: feed({ drafts: [], tickets: {}, mail: [0, 1].map(i => mailFor(pidOf(i), `Client ${i}`, 1 + i)) }) })
    await mm($, '')
    expect((await kickoffsOf($)).length).toBe(2)
    expect(await kickoffsOf($)).toEqual([])
    // Client 0's thread opened and linked itself; Client 1's start was never allowed
    w.stored['mm.links'] = { [pidOf(0)]: 'local_new_0' }
    // (0.7.20) the new thread is in the app: kickoffs now syncs before it hands out Client 1, and a sync drops a link to a
    // thread the app and its records do not have
    w.threads.set('local_new_0', thread('local_new_0', 'Client 0 work', 0))
    for (let i = 0; i < 11; i++) await w.clock.advance(60_000)
    expect((await kickoffsOf($)).map(k => k.client)).toEqual(['Client 1'])
  })

  test('the folder: the one the member\'s linked client threads run in, inside the tracked folder; never the asking thread\'s shell folder', async ($, on) => {
    const env = { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', HOME: '/Users/someone' }
    const consent = { '/Users/someone/.claude/mm-hooks/consent.json': { text: JSON.stringify({ v: 2, allowlist: ['/Users/someone/Library/Application Support/Claude/scratch-workspaces', '/Users/someone/Massmarket'] }), mtimeMs: NOW } }
    const w = world(on, {
      tools: 'start',
      env,
      files: consent,
      threads: [thread('local_a', 'Acme Roofing work', 2, { cwd: '/Users/someone/Massmarket' }), thread('local_x', 'Repo work', 1, { cwd: '/Users/someone/Massmarket/claude-plugins' })],
      store: { 'mm.links': { [ACME]: 'local_a' } },
    })
    await mm($, '')
    expect(w.stored['mm.folder']).toMatchObject({ dir: '/Users/someone/Massmarket' })
    const kicks = await kickoffsOf($)
    expect(kicks.map(k => k.client)).toEqual(['Cedar Dental', 'Bolt Staffing'])
    for (const k of kicks) expect(k.arguments.cwd).toBe('/Users/someone/Massmarket')
  })

  for (const [how, threadDir, consentList, want] of [
    ['client threads in a folder inside the tracked one', '/Users/someone/Massmarket/clients', ['/Users/someone/Massmarket'], '/Users/someone/Massmarket/clients'],
    ['client threads outside every tracked folder: the tracked folder', '/Users/someone/Elsewhere', ['/Users/someone/Massmarket'], '/Users/someone/Massmarket'],
    ['no client thread names a folder: the tracked folder, the app\'s scratch folder passed over', undefined, ['/Users/someone/Library/Application Support/Claude/scratch-workspaces', '/Users/someone/Massmarket'], '/Users/someone/Massmarket'],
    ['nothing says which folders are tracked: the client threads\' folder', '/Users/someone/Elsewhere', undefined, '/Users/someone/Elsewhere'],
    ['nothing known at all: no folder, so the app uses this thread\'s own', undefined, undefined, undefined],
  ] as Array<[string, string | undefined, string[] | undefined, string | undefined]>) {
    test(`the folder, ${how}`, async ($, on) => {
      const w = world(on, {
        tools: 'start',
        env: { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', HOME: '/Users/someone' },
        files: consentList ? { '/Users/someone/.claude/mm-hooks/consent.json': { text: JSON.stringify({ v: 2, allowlist: consentList }), mtimeMs: NOW } } : {},
        threads: [thread('local_a', 'Acme Roofing work', 2, threadDir ? { cwd: threadDir } : {})],
        store: { 'mm.links': { [ACME]: 'local_a' } },
      })
      await mm($, '')
      const kicks = await kickoffsOf($)
      expect(kicks.length).toBe(2)
      for (const k of kicks) expect(k.arguments.cwd).toBe(want)
      expect(starts(w)).toEqual([])
    })
  }

  test('[Iron Fox] its own thread stays archived (the app refused): Restore thread on its row, never Start; kickoffs hands out nothing for it, and a single ask says to restore it', LONG, async ($, on) => {
    const w = roadWorld(on, () => 'refuse')
    await tickOnce($, w)
    expect(unarchives(w)).toEqual([ROAD_SID])
    expect(w.stored['mm.links']).toEqual({})
    expect((w.stored['mm.last'] as { recs: Record<string, { archived?: string; reason: string }> }).recs[ROAD]).toMatchObject({ state: 'start', reason: 'its thread is archived', archived: ROAD_SID })
    const ui = await pane($)
    expect(await buttonsOf(ui, ROAD)).toEqual(['Restore thread'])
    await ui.unmount()
    expect(await tool($, 'kickoffs')).toBe('No client needs a new thread now.')
    const one = await tool($, 'kickoffs iron fox')
    expect(kicksIn(one)).toEqual([])
    expect(one).toBe('Own thread archived: Iron Fox Industrial. Never start a new thread for it: bring it back with mm "restore Iron Fox Industrial" (the app may ask the person first).')
    // ⛔ not in the band's Start missing threads, and not on its no-thread list
    const band = await bandOf($)
    expect((await buttons(band)).filter(b => b[0] === 'mm-start-missing')).toEqual([['mm-start-missing', 'All threads started']])
    await band.unmount()
    expect(w.minted()).toEqual([])
    expect(starts(w)).toEqual([])
  })

  test('[Iron Fox] Restore thread, pressed: the same thread is unarchived, linked, pinned and named; nothing is started', LONG, async ($, on) => {
    let mode: 'refuse' | undefined = 'refuse'
    const w = roadWorld(on, () => mode)
    await tickOnce($, w)
    expect(w.stored['mm.links']).toEqual({})
    // the person presses Restore thread, and this time allows the app's question
    mode = undefined
    const ui = await pane($)
    await ui.press({ key: `restore:${ROAD}` })
    await w.clock.advance(1_000)
    await ui.unmount()
    expect(unarchives(w)).toEqual([ROAD_SID, ROAD_SID])
    expect(w.stored['mm.links']).toEqual({ [ROAD]: ROAD_SID })
    expect(w.threads.get(ROAD_SID)).toMatchObject({ isArchived: false, pinned: true })
    expect(w.threads.get(ROAD_SID)?.title).not.toBe(ROAD_OLD_TITLE)
    const again = await pane($)
    expect((await buttonsOf(again, ROAD))[0]).not.toBe('Start thread')
    expect((await buttonsOf(again, ROAD))[0]).not.toBe('Restore thread')
    await again.unmount()
    expect(starts(w)).toEqual([])
    expect(w.fills).toEqual([])
  })

  test('[Iron Fox] /mm restore <client> (and the mm tool\'s restore): the same; refused again, nothing is linked and it says so', LONG, async ($, on) => {
    let mode: 'refuse' | undefined = 'refuse'
    const w = roadWorld(on, () => mode)
    await tickOnce($, w)
    expect(await tool($, 'restore iron fox')).toBe('The app did not bring back Iron Fox Industrial\'s thread (refused, failed, or no answer in 15 seconds). Nothing was started: press Restore thread to ask again.')
    expect(w.stored['mm.links']).toEqual({})
    mode = undefined
    expect(await mm($, 'restore iron fox')).toMatch(/^Iron Fox Industrial's own thread is back: ".+"\. It is linked again, and pinned and named as the list comes up to date\.$/)
    expect(w.stored['mm.links']).toEqual({ [ROAD]: ROAD_SID })
    expect(w.threads.get(ROAD_SID)).toMatchObject({ isArchived: false, pinned: true })
    expect(starts(w)).toEqual([])
  })

  test('a client that never had a thread of its own still gets Start, and has nothing to restore', async ($, on) => {
    const w = world(on, { tools: 'start' })
    await mm($, '')
    const ui = await pane($)
    expect(await buttonsOf(ui, CEDAR)).toEqual(['Start thread'])
    await ui.unmount()
    expect(await mm($, 'restore cedar')).toBe('Cedar Dental has no archived thread of its own to bring back.')
    expect(unarchives(w)).toEqual([])
    expect((await kickoffsOf($, 'cedar')).length).toBe(1)
  })
})

describe('0.7.11 (Rob, 10-30: "switching profiles all the time. It needs to be able to detect and adapt to that."): a client\'s thread follows the person across Claude profiles', () => {
  const CLI_A1 = 'dddddddd-0000-4000-8000-0000000000a1'
  const CLI_LT = 'dddddddd-0000-4000-8000-0000000000b2'
  const LT = '88888888-8888-4888-8888-888888888888'
  const acmeOnly = (): Feed => feed({ mail: [], tickets: {}, threads: [] })
  /** Where Acme's thread in A keeps its transcript on this computer. */
  const TRANSCRIPT = `/home/someone/.claude/projects/-work-acme/${CLI_A1}.jsonl`
  /** The band's words for Acme, its reply due Tuesday 8 AM ET. */
  const ACME_AWAY = 'You switched Claude profiles. 1 client that needs you has its thread in the other one: Acme Roofing (reply due Tue 8 AM ET).'
  /** In profile B now. Acme is linked to local_a1, its thread in profile A (pinned there, run in /work/acme), pinned and named by the bridge. */
  const inB = (on: On, more: { threads?: Thread[]; files?: Record<string, { text: string; mtimeMs: number }>; store?: Record<string, unknown>; feed?: Feed } = {}) =>
    world(on, {
      tools: 'start',
      feed: more.feed ?? acmeOnly(),
      threads: [thread('local_other', 'Unrelated notes', 100), ...(more.threads ?? [])],
      files: { ...profileRec(PROFILE_B, SELF), ...profileRec(PROFILE_A, 'local_a1', { isStarred: true, cliSessionId: CLI_A1, cwd: '/work/acme' }), ...(more.files ?? {}) },
      store: { 'mm.links': { [ACME]: 'local_a1' }, 'mm.pins': { local_a1: ourPin(ACME, 'Acme Roofing') }, 'mm.titles': { local_a1: 'Roof quote' }, ...(more.store ?? {}) },
    })
  /** Beacon Northfork: on no list in B, its thread pinned in A. */
  const ltIn = (on: On, store: Record<string, unknown> = {}) =>
    inB(on, {
      feed: feed({ drafts: [], mail: [], tickets: {}, threads: [] }),
      files: profileRec(PROFILE_A, 'local_lt', { isStarred: true, cliSessionId: CLI_LT, cwd: '/work/lt' }),
      store: { 'mm.links': { [LT]: 'local_lt' }, 'mm.pins': { local_lt: ourPin(LT, 'Beacon Northfork') }, 'mm.titles': { local_lt: 'LT build' }, ...store },
    })
  const LT_KICKOFF = `[mm-link ${LT}] Beacon Northfork (OW project ${LT}) has nothing on my list right now, and its pinned thread is in another Claude profile. Load the client's project skill first, then show me where it stands and wait for me. Send nothing without my go.\n\nThis client's last thread is in another Claude profile: thread local_lt ("LT build") for Beacon Northfork. The session tools here cannot open it. Before anything else, read the last part of its transcript on this computer, /home/someone/.claude/projects/-work-lt/${CLI_LT}.jsonl (only its last 200 lines or so, never the whole file), and list anything left open in it: a question waiting on me, something promised and not done, a draft that was not sent. Keep that list to ten lines, then carry on from where that thread stopped.`

  for (const [how, store] of [
    ['its link in B from before', { 'mm.profileLinks': { [PROFILE_B]: { [ACME]: 'local_b1' } } }],
    ['the thread in B that opened with its marker', { 'mm.marked': { local_b1: ACME }, 'mm.markedAt': { local_b1: NOW - 5 * DAYS } }],
  ] as Array<[string, Record<string, unknown>]>) {
    test(`A to B, the client has an older thread of its own in B (${how}): linked to it, pinned, and its update goes in by itself; no Start, no band, no kickoff`, LONG, async ($, on) => {
      const w = inB(on, { threads: [thread('local_b1', 'Acme, last week', 5 * 24)], store })
      await tickOnce($, w)
      expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_b1' })
      expect(w.threads.get('local_b1')?.pinned).toBe(true)
      // each profile keeps its own link: A's is the one the way back takes
      expect(w.stored['mm.profileLinks']).toEqual({ [PROFILE_B]: { [ACME]: 'local_b1' }, [PROFILE_A]: { [ACME]: 'local_a1' } })
      const ui = await pane($)
      expect(await buttonsOf(ui, ACME)).toEqual([])
      expect(await awayLine(ui)).toBeUndefined()
      await ui.unmount()
      expect(await kickoffsOf($)).toEqual([])
      await minutesOn(w, 20)
      await w.clock.advance(3_000)
      expect(sends(w).map(c => c.args.session_id)).toEqual(['local_b1'])
      expect(String(sends(w)[0]?.args.message).startsWith(`[mm-link ${ACME}] `)).toBe(true)
      // ⛔ by itself: no start, no card, no words in the box
      expect(starts(w)).toEqual([])
      expect(w.fills).toEqual([])
    })
  }

  test('A to B, no thread of its own in B: (0.7.34) the pane counts it beside Needs you now, with the one button; the press puts the words in the box; kickoffs gives its start with the old thread\'s id and transcript; nothing by itself', LONG, async ($, on) => {
    const w = inB(on)
    await tickOnce($, w)
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_a1' })
    const ui = await pane($)
    // (0.7.34, Rob 2026-11-07: "it can say if there are any threads not started and have a 'Start missing threads' button only")
    expect(await awayLine(ui)).toBeUndefined()
    expect(await lines(ui)).toContain('1 thread not started')
    expect((await buttons(ui)).filter(b => b[0] === 'mm-start-all')).toEqual([['mm-start-all', 'Start missing threads']])
    const pressed = ui.press({ key: 'mm-start-all' })
    await w.clock.advance(2_000)
    await pressed
    await ui.unmount()
    expect(w.fills).toEqual([START_ALL])
    expect(starts(w)).toEqual([])
    const kicks = await kickoffsOf($)
    expect(kicks.length).toBe(1)
    const prompt = String(kicks[0]?.arguments.prompt)
    expect(prompt.startsWith(`[mm-link ${ACME}] `)).toBe(true)
    expect(prompt).toContain('This client\'s last thread is in another Claude profile: thread local_a1 ("Roof quote") for Acme Roofing Pat. The session tools here cannot open it.')
    expect(prompt).toContain(`read the last part of its transcript on this computer, ${TRANSCRIPT} (only its last 200 lines or so, never the whole file)`)
    await minutesOn(w, 30)
    expect(starts(w)).toEqual([])
    expect(sends(w)).toEqual([])
  })

  test('back to A, the store as the switch to B left it: linked to its thread in A again, pinned there; nothing started and no kickoff after the first visit', LONG, async ($, on) => {
    const w = world(on, {
      tools: 'start',
      feed: acmeOnly(),
      threads: [thread('local_other', 'Unrelated notes', 100), thread('local_a1', 'Roof quote', 30)],
      files: { ...profileRec(PROFILE_A, SELF), ...profileRec(PROFILE_B, 'local_b1') },
      store: {
        'mm.links': { [ACME]: 'local_b1' },
        'mm.auto': { [ACME]: { sid: 'local_b1', miss: 0, made: NOW - HOUR } },
        'mm.profileLinks': { [PROFILE_B]: { [ACME]: 'local_b1' }, [PROFILE_A]: { [ACME]: 'local_a1' } },
        'mm.profile': { dir: PROFILE_B, since: NOW - 2 * HOUR },
      },
    })
    await tickOnce($, w)
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_a1' })
    expect(w.threads.get('local_a1')?.pinned).toBe(true)
    expect(w.stored['mm.profile']).toMatchObject({ dir: PROFILE_A })
    const ui = await pane($)
    expect(await awayLine(ui)).toBeUndefined()
    await ui.unmount()
    expect(await kickoffsOf($)).toEqual([])
    await minutesOn(w, 30)
    expect(starts(w)).toEqual([])
    expect(w.fills).toEqual([])
  })

  // ⛔ (0.7.13, Rob 10-30: "its saying i have 15 missing client threads which cant be right, all those should exist") A
  // client off the Needs-you list, its thread pinned in A, is not away any more: nothing of it needs the person, its thread
  // is open in A, and the switch routine carries that thread when it was left unfinished in the 24 hours before the switch.
  test('(0.7.13) a client off the Needs-you list whose thread is pinned in A, and that wrote in the last six weeks: not in the band or kickoffs', async ($, on) => {
    const w = ltIn(on, { 'mm.activity': { [LT]: NOW - 3 * DAYS } })
    await tickOnce($, w)
    const ui = await pane($)
    expect(await awayLine(ui)).toBeUndefined()
    expect((await buttons(ui)).filter(b => b[0] === 'mm-away-start')).toEqual([])
    await ui.unmount()
    expect(await kickoffsOf($)).toEqual([])
    expect(carryKickoff(LT, 'Beacon Northfork', { sid: 'local_lt', title: 'LT build', transcript: `/home/someone/.claude/projects/-work-lt/${CLI_LT}.jsonl` })).toBe(LT_KICKOFF)
    expect(starts(w)).toEqual([])
  })

  test('two presses of Start, then kickoffs twice: the client is handed out once, and the second time it is named as pending', async ($, on) => {
    const w = inB(on)
    await tickOnce($, w)
    const ui = await pane($)
    for (let i = 0; i < 2; i++) {
      const pressed = ui.press({ key: 'mm-start-all' })
      await w.clock.advance(2_000)
      await pressed
    }
    await ui.unmount()
    expect([...new Set(w.fills)]).toEqual([START_ALL])
    expect(starts(w)).toEqual([])
    expect((await kickoffsOf($)).map(k => k.client)).toEqual(['Acme Roofing'])
    const again = await tool($, 'kickoffs')
    expect(kicksIn(again)).toEqual([])
    expect(again).toContain('Already handed out in the last 10 minutes and not linked yet: Acme Roofing. Do not start it again')
  })

  test('the first prompt the person types with no profile seen before carries one line naming the clients in the other profile, once; it starts nothing', async ($, on) => {
    const LINE = `[mm-bridge] ${ACME_AWAY} Do not start any thread on this turn. At the end of your reply, offer the person one button that sends "${START_ALL}" (with no buttons, ask them to send those words).`
    const w = inB(on)
    await tickOnce($, w)
    // no profile on record before this one: not a switch the routine runs for
    expect((w.stored['mm.profile'] as { from?: unknown }).from).toBeUndefined()
    await $.prompt.submit({ text: 'morning', wait: false, origin: { kind: 'composer' } })
    await $.prompt.submit({ text: 'and this', wait: false, origin: { kind: 'composer' } })
    expect(w.prompts.map(p => p.text)).toEqual([`morning\n\n${LINE}`, 'and this'])
    expect(starts(w)).toEqual([])
    expect(w.fills).toEqual([])
    expect(sends(w)).toEqual([])
  })

  // ⛔ (0.7.13, Rob 10-30: "i would want all threads pinned unpinned and then only unfinished threads from previous 24 hrs
  // (consolidated when appropriate) and clients that need me per usual bridge procedure repinned")
  const routineOf = (text: string | undefined): string => String(text ?? '').split('\n\n').slice(1).join('\n\n')
  test('(0.7.13) a real switch (A, then B): the first prompt the person types carries the switch routine\'s line, with the switch time and the clients that need him; once a switch; a later switch runs it again; the bridge starts nothing', async ($, on) => {
    const w = inB(on, { store: { 'mm.profile': { dir: PROFILE_A, since: NOW - DAYS } } })
    await tickOnce($, w)
    const profile = w.stored['mm.profile'] as { dir: string; since: number; from: string }
    expect(profile).toMatchObject({ dir: PROFILE_B, from: PROFILE_A })
    await $.prompt.submit({ text: 'morning', wait: false, origin: { kind: 'composer' } })
    await $.prompt.submit({ text: 'and this', wait: false, origin: { kind: 'composer' } })
    expect(w.prompts.map(p => p.text.split('\n\n')[0])).toEqual(['morning', 'and this'])
    const line = routineOf(w.prompts[0]?.text)
    expect(line.startsWith('[mm-bridge] You switched Claude profiles (this one since ')).toBe(true)
    expect(line).toContain(`Standing rule (Rob, 2026-10-30): before anything else on this turn, load the profile-switch skill and run its "Automatic switch routine" with --at ${profile.since}.`)
    expect(line).toContain('It unpins every thread pinned here before the switch and puts up one start card for each piece of work left unfinished in the 48 hours before it (one lane for threads that belong together) and for each client thread that needs you (the mm tool\'s kickoffs: 1 client that needs you has its thread in the other profile: Acme Roofing (reply due Tue 8 AM ET)), all at once with the mm tool\'s cards, so nothing waits on a press (Rob, 2026-12-02: "the approvals come like one chunk at a time over a long period of time").')
    expect(line.endsWith('Then answer the message above. Where start_session or that skill is not available, start nothing and say so in one line.')).toBe(true)
    expect(w.prompts[1]?.text).toBe('and this')
    // the person went to A and came back: the sync finds this thread in B's folder again, after one in A's
    w.stored['mm.profile'] = { dir: PROFILE_A, since: NOW - HOUR }
    await w.clock.advance(60_000)
    await mm($, '')
    await $.prompt.submit({ text: 'back', wait: false, origin: { kind: 'composer' } })
    expect(routineOf(w.prompts.at(-1)?.text)).toContain(`"Automatic switch routine" with --at ${(w.stored['mm.profile'] as { since: number }).since}.`)
    // ⛔ the bridge itself starts, fills and sends nothing
    expect(starts(w)).toEqual([])
    expect(w.fills).toEqual([])
    expect(sends(w)).toEqual([])
  })

  // ⛔ (0.7.119, 12-03 switch fix 5) the 12-03 switch: the late away line named seven clients, six of whom already had the routine's
  // card up, and told the routine to start nothing. A client whose switch card is up since the switch is left out of the line and of
  // kickoffs; once the routine has run, the line asks for a card for each client the cards miss, and still starts none directly.
  const cardUp = (client: string, at = NOW) => ({ 'mm.cardsUp': { k1: { taskId: 'task_00000001', title: 'Acme Roofing: reply to the client', at, by: 'local_routine', pin: false, client } } })
  test('(0.7.119) a client whose switch card is up since the switch: kickoffs holds it back and names the card; with no card it is handed out', async ($, on) => {
    const w = inB(on, { store: { 'mm.profile': { dir: PROFILE_A, since: NOW - HOUR } } })
    await tickOnce($, w)
    // the routine's card for Acme, put up after the sync saw the switch into B
    const since = (w.stored['mm.profile'] as { since: number }).since
    w.stored['mm.cardsUp'] = cardUp(ACME, since + 1_000)['mm.cardsUp']
    const said = await tool($, 'kickoffs')
    expect(kicksIn(said)).toEqual([])
    expect(said).toContain("The switch routine's card is already up for Acme Roofing. Do not start or propose another thread for it: the person presses that card.")
    const one = await tool($, 'kickoffs Acme')
    expect(kicksIn(one)).toEqual([])
    expect(one).toContain("The switch routine's card is already up for Acme Roofing.")
    expect(starts(w)).toEqual([])
  })

  test('(0.7.119) a card put up before the switch into this profile does not hold a client back: that card is in the other profile', async ($, on) => {
    const w = inB(on, { store: { 'mm.profile': { dir: PROFILE_A, since: NOW - HOUR } } })
    await tickOnce($, w)
    const since = (w.stored['mm.profile'] as { since: number }).since
    w.stored['mm.cardsUp'] = cardUp(ACME, since - 2 * HOUR)['mm.cardsUp']
    expect((await kickoffsOf($)).map(k => k.client)).toEqual(['Acme Roofing'])
  })

  test('(0.7.119) after the routine ran: a newly away client with its card up adds no line; one with no card gets a line that asks for its card, never "start nothing"', async ($, on) => {
    const BOLT_ID = BOLT
    const w = inB(on, { store: { 'mm.profile': { dir: PROFILE_A, since: NOW - DAYS } } })
    await tickOnce($, w)
    await $.prompt.submit({ text: 'morning', wait: false, origin: { kind: 'composer' } })
    expect(routineOf(w.prompts[0]?.text)).toContain('"Automatic switch routine"')
    // the routine put up Acme's card; then the sync finds Acme away again under a new key (its thread in A moved): no line for it
    await w.clock.advance(60_000)
    w.stored['mm.cardsUp'] = cardUp(ACME, (w.stored['mm.profile'] as { since: number }).since + 30_000)['mm.cardsUp']
    const last = w.stored['mm.last'] as { away?: Array<Record<string, unknown>> }
    const acme = (last.away ?? [])[0] as Record<string, unknown>
    w.stored['mm.links'] = { ...(w.stored['mm.links'] as object), [BOLT_ID]: 'local_a2' }
    w.stored['mm.last'] = { ...last, away: [acme, { ...acme, projectId: BOLT_ID, client: 'Bolt Staffing', sid: 'local_a2', due: undefined, what: undefined }] }
    await $.prompt.submit({ text: 'next', wait: false, origin: { kind: 'composer' } })
    const line = w.prompts.at(-1)?.text.split('\n\n').slice(1).join('\n\n') ?? ''
    expect(line).toContain('1 client that needs you has its thread in the other one: Bolt Staffing.')
    // (0.7.121) a real switch on record: the line says when it was
    expect(line.startsWith(`[mm-bridge] You switched Claude profiles on ${dateText((w.stored['mm.profile'] as { since: number }).since)} ET. 1 client`)).toBe(true)
    expect(line).not.toContain('Acme')
    expect(line).not.toContain('Do not start any thread on this turn')
    expect(line).toContain("The switch routine's cards bring these back, and a client whose card is already up is not in this list. Start none of them directly: if this thread ran the switch routine, call mm with \"kickoffs <client>\" for each")
    expect(starts(w)).toEqual([])
    expect(sends(w)).toEqual([])
  })

  test('(0.7.13) a real switch with no client away: the routine\'s line still rides on the first prompt, saying no client that needs him is there', async ($, on) => {
    const w = world(on, {
      tools: 'start',
      feed: feed({ mail: [], tickets: {}, threads: [] }),
      threads: [thread('local_other', 'Unrelated notes', 100)],
      files: profileRec(PROFILE_B, SELF),
      store: { 'mm.profile': { dir: PROFILE_A, since: NOW - DAYS } },
    })
    await tickOnce($, w)
    await $.prompt.submit({ text: 'hi', wait: false, origin: { kind: 'composer' } })
    expect(routineOf(w.prompts[0]?.text)).toContain('for each client thread that needs you (the mm tool\'s kickoffs: no client that needs you has its thread in the other profile), all at once with the mm tool\'s cards')
    expect(starts(w)).toEqual([])
  })

  test('(0.7.13) no line on a prompt that is not the person\'s own or on a kickoff; the person\'s next own prompt carries the routine', async ($, on) => {
    const w = inB(on, { store: { 'mm.profile': { dir: PROFILE_A, since: NOW - DAYS } } })
    await tickOnce($, w)
    await $.prompt.submit({ text: 'a task note', wait: false, origin: { kind: 'task-notification' } })
    await $.prompt.submit({ text: `[mm-link ${ACME}] kickoff`, wait: false, origin: { kind: 'composer' } })
    expect(w.prompts[0]?.text).toBe('a task note')
    // a kickoff carries what its marker gives it (R5), never the routine
    expect(w.prompts[1]?.text.startsWith(`[mm-link ${ACME}] kickoff`)).toBe(true)
    expect(w.prompts[1]?.text).not.toContain('Automatic switch routine')
    await $.prompt.submit({ text: 'mine', wait: false, origin: { kind: 'composer' } })
    expect(routineOf(w.prompts.at(-1)?.text)).toContain('"Automatic switch routine"')
  })
})

describe('0.7.11 (Rob, 10-30: "I don\'t think we need to be creating threads for people that haven\'t been active or sent us anything for more than a couple months"): only an ACTIVE client, or one with something due for the person, gets a new thread', () => {
  const REM = '99999999-9999-4999-8999-999999999999'
  const tid = (n: number) => `${String(n).padStart(8, '0')}-0000-4000-8000-0000000000aa`
  const undatedOn = (pid: string, name: string, n = 1): FeedTicket => ({ ticket_id: tid(n), project_id: pid, project_name: name, title: `Undated ${n}`, due_at: null, due_source: null, assignee_email: ME })
  /** The founder: Bolt listed by an undated ticket of his alone (nothing from Bolt in the feed). */
  const quietBolt = (over: Partial<Feed> = {}): Feed => ({ member: ME, role: 'founder', mail: [], drafts: [], tickets: { undated: [undatedOn(BOLT, 'Bolt Staffing (Sam)')] }, threads: [], ...over })
  const recOf = (w: { stored: Record<string, unknown> }, pid: string) => (w.stored['mm.last'] as { recs: Record<string, Record<string, unknown>> }).recs[pid]
  /** A teammate's ticket on Norvex, its ETA needed four hours ago: Norvex's only item on the founder's feed. */
  const norvexLate = (): Feed => ({
    member: FOUNDER, role: 'founder', mail: [], drafts: [], threads: [],
    tickets: { overdue: [{ ticket_id: tid(9), project_id: REM, project_name: 'Norvex Consulting', title: 'Source the NDA', due_at: null, due_source: null, assignee_email: ME, eta_needed_by: new Date(NOW - 4 * HOUR).toISOString(), eta_ask: 'no ETA' } as FeedTicket] },
  })

  test('a client listed by undated tickets alone, with nothing from it in six weeks: its row stays with no Start; Start missing threads and kickoffs leave it out; a new message from it brings Start back on the next sync', async ($, on) => {
    const w = world(on, { tools: 'start', feed: quietBolt(), threads: [] })
    await mm($, '')
    expect(recOf(w, BOLT)).toMatchObject({ state: 'start', dormant: true })
    const ui = await pane($)
    await ui.press({ key: 'mm-fold:undated' })
    expect(await buttonsOf(ui, BOLT)).toEqual(['Drafts'])
    await ui.unmount()
    expect(await kickoffsOf($)).toEqual([])
    expect(await mm($, 'start all')).toBe('No client needs a new thread now.')
    // Bolt writes: ACTIVE at once
    w.setFeed(quietBolt({ mail: [mailFor(BOLT, 'Bolt Staffing (Sam)', 1)] }))
    await mm($, '')
    expect(recOf(w, BOLT)?.dormant).toBeUndefined()
    const again = await pane($)
    expect(await buttonsOf(again, BOLT)).toEqual(['Start thread'])
    await again.unmount()
    expect((await kickoffsOf($)).map(k => k.client)).toEqual(['Bolt Staffing'])
    expect(starts(w)).toEqual([])
  })

  test('the six weeks: a message five weeks ago (off the feed now, its time kept by the bridge) keeps Start; seven weeks ago, none', async ($, on) => {
    const w = world(on, { tools: 'start', feed: quietBolt(), threads: [], store: { 'mm.activity': { [BOLT]: NOW - 35 * DAYS } } })
    await mm($, '')
    expect(recOf(w, BOLT)?.dormant).toBeUndefined()
    w.stored['mm.activity'] = { [BOLT]: NOW - 49 * DAYS }
    await mm($, '')
    expect(recOf(w, BOLT)).toMatchObject({ state: 'start', dormant: true })
    // the time past the window is dropped from the record
    expect(w.stored['mm.activity']).toEqual({})
  })

  test('OW\'s `client_activity` (any channel) counts and is kept: a text from the client last week gives it Start', async ($, on) => {
    const w = world(on, { tools: 'start', feed: quietBolt({ client_activity: [{ project_id: BOLT, at: ago(5 * 24) }] }), threads: [] })
    await mm($, '')
    expect(recOf(w, BOLT)?.dormant).toBeUndefined()
    expect(w.stored['mm.activity']).toEqual({ [BOLT]: NOW - 5 * DAYS })
    expect((await kickoffsOf($)).map(k => k.client)).toEqual(['Bolt Staffing'])
  })

  test('a teammate\'s late ticket is never a reason for a Start: that client, its thread in the other profile, is not in the band or kickoffs; (0.7.13) nor once it wrote in the last six weeks: nothing of it has a clock for the person', async ($, on) => {
    const w = world(on, { tools: 'start', feed: norvexLate(), threads: [thread('local_other', 'Unrelated notes', 100)], files: { ...profileRec(PROFILE_B, SELF), ...profileRec(PROFILE_A, 'local_r1') }, store: { 'mm.links': { [REM]: 'local_r1' } } })
    await mm($, '')
    expect(recOf(w, REM)).toMatchObject({ state: 'start', away: true, dormant: true })
    const ui = await pane($)
    expect(await awayLine(ui)).toBeUndefined()
    await ui.unmount()
    expect(await kickoffsOf($)).toEqual([])
    await $.prompt.submit({ text: 'morning', wait: false, origin: { kind: 'composer' } })
    expect(w.prompts.map(p => p.text)).toEqual(['morning'])
    // Norvex wrote two days ago
    w.stored['mm.activity'] = { [REM]: NOW - 2 * DAYS }
    await mm($, '')
    const again = await pane($)
    expect(await awayLine(again)).toBeUndefined()
    await again.unmount()
    expect(await kickoffsOf($)).toEqual([])
    expect(starts(w)).toEqual([])
  })

  test('a quiet client\'s old thread is left alone on a profile switch: its link stays where it was, and its thread here is not linked or pinned', async ($, on) => {
    const w = world(on, {
      tools: 'start',
      feed: quietBolt(),
      threads: [thread('local_other', 'Unrelated notes', 100), thread('local_bb', 'Bolt, in B', 20)],
      files: { ...profileRec(PROFILE_B, SELF), ...profileRec(PROFILE_A, 'local_ba') },
      store: { 'mm.links': { [BOLT]: 'local_ba' }, 'mm.profileLinks': { [PROFILE_B]: { [BOLT]: 'local_bb' } } },
    })
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({ [BOLT]: 'local_ba' })
    expect(w.threads.get('local_bb')).toMatchObject({ title: 'Bolt, in B', pinned: false })
    expect(await kickoffsOf($)).toEqual([])
  })
})

// (0.7.12, Rob 10-30: "It usually says 'due in XYZ hours.' ... I'm not sure why they were pinned in the first place") 0.7.11
// pinned an ACTIVE client's thread whatever its time, undated rows included. A pin needs a clock again: overdue since the
// cut, or due within the next 24 business hours. The count that matches the sidebar (0.7.11) is kept.
describe('0.7.11, as 0.7.12 has it: an ACTIVE client\'s thread with nothing dated is NOT pinned; the count is what the sidebar shows', () => {
  const LT = '88888888-8888-4888-8888-888888888888'
  const tid = (n: number) => `${String(n).padStart(8, '0')}-0000-4000-8000-0000000000bb`
  /** The founder: Bolt listed by an undated ticket of his alone, as 26 clients were on 10-30; and Cedar's task due today. */
  const undatedBolt = (): Feed => {
    const base = feed()
    return { ...base, role: 'founder', mail: [], drafts: [], tickets: { ...base.tickets, undated: [{ ticket_id: tid(1), project_id: BOLT, project_name: 'Bolt Staffing (Sam)', title: 'Undated 1', due_at: null, due_source: null, assignee_email: ME }] }, threads: [] }
  }
  const notOurs = { projectId: BOLT, client: 'Bolt Staffing', byUs: false }

  test('[10-30] Bolt wrote three days ago and its only items are undated tickets: (0.7.12) its linked thread is named `no due date` and not pinned (0.7.11 pinned it)', async ($, on) => {
    const w = world(on, { feed: undatedBolt(), threads: [thread('local_b', 'Bolt work', 20)], store: { 'mm.links': { [BOLT]: 'local_b' }, 'mm.pins': { local_b: notOurs }, 'mm.activity': { [BOLT]: NOW - 3 * DAYS } } })
    await mm($, '')
    expect(w.threads.get('local_b')).toMatchObject({ title: '🟡 Bolt Staffing · task · no due date', pinned: false })
    expect(w.writes().filter(c => c.startsWith('set_pinned | local_b'))).toEqual([])
  })

  test('(0.7.12) a pin the bridge put on that active client\'s undated thread comes off', async ($, on) => {
    const w = world(on, {
      feed: undatedBolt(),
      threads: [thread('local_b', 'Bolt work', 20, { pinned: true })],
      store: { 'mm.links': { [BOLT]: 'local_b' }, 'mm.pins': { local_b: { ...notOurs, byUs: true } }, 'mm.activity': { [BOLT]: NOW - 3 * DAYS } },
    })
    await mm($, '')
    expect(w.threads.get('local_b')).toMatchObject({ title: '🟡 Bolt Staffing · task · no due date', pinned: false })
    expect(w.writes().filter(c => c.startsWith('set_pinned | local_b'))).toEqual(['set_pinned | local_b | false'])
    // and it stays off, sync after sync: nothing pins it again
    for (let i = 0; i < 3; i++) await mm($, '')
    expect(w.threads.get('local_b')?.pinned).toBe(false)
    expect(w.writes().filter(c => c.startsWith('set_pinned | local_b'))).toEqual(['set_pinned | local_b | false'])
  })

  test('(0.7.12) a pin the person put on that active client\'s undated thread stays', async ($, on) => {
    const w = world(on, {
      feed: undatedBolt(),
      threads: [thread('local_b', 'Bolt work', 20, { pinned: true })],
      store: { 'mm.links': { [BOLT]: 'local_b' }, 'mm.pins': { local_b: notOurs }, 'mm.activity': { [BOLT]: NOW - 3 * DAYS } },
    })
    for (let i = 0; i < 3; i++) await mm($, '')
    expect(w.threads.get('local_b')).toMatchObject({ title: '🟡 Bolt Staffing · task · no due date', pinned: true })
    expect(w.writes().filter(c => c.startsWith('set_pinned'))).toEqual([])
  })

  test('the person unpinned it: it stays unpinned while nothing newer comes', async ($, on) => {
    const w = world(on, {
      feed: undatedBolt(),
      threads: [thread('local_b', 'Bolt work', 20)],
      store: { 'mm.links': { [BOLT]: 'local_b' }, 'mm.pins': { local_b: { ...notOurs, byUs: true } }, 'mm.activity': { [BOLT]: NOW - 3 * DAYS } },
    })
    await mm($, '')
    expect(w.threads.get('local_b')?.pinned).toBe(false)
    expect(w.writes().filter(c => c.startsWith('set_pinned | local_b'))).toEqual([])
    await mm($, '')
    expect(w.threads.get('local_b')?.pinned).toBe(false)
  })

  test('a quiet client (nothing from it in six weeks): its thread is not pinned for it, and our pin comes off', async ($, on) => {
    const w = world(on, { feed: undatedBolt(), threads: [thread('local_b', 'Bolt work', 20, { pinned: true })], store: { 'mm.links': { [BOLT]: 'local_b' }, 'mm.pins': { local_b: { ...notOurs, byUs: true } } } })
    await mm($, '')
    expect(w.threads.get('local_b')?.pinned).toBe(false)
  })

  test('the count is the client threads this profile shows pinned: the person\'s own pin on a quiet client\'s thread counts; a pin record of a thread in another profile does not', async ($, on) => {
    const w = world(on, {
      feed: undatedBolt(),
      threads: [thread('local_other', 'Unrelated notes', 100), thread('local_b', 'Bolt work', 20, { pinned: true })],
      files: { ...profileRec(PROFILE_B, SELF), ...profileRec(PROFILE_A, 'local_lt', { isStarred: true }) },
      store: { 'mm.links': { [BOLT]: 'local_b', [LT]: 'local_lt' }, 'mm.pins': { local_b: notOurs, local_lt: ourPin(LT, 'Beacon Northfork') } },
    })
    await mm($, '')
    expect(w.threads.get('local_b')?.pinned).toBe(true)
    expect((w.stored['mm.last'] as { pinned: number }).pinned).toBe(1)
    expect(String(w.statuses.at(-1) ?? '')).toMatch(/^MM: 1 need you · 1 pinned/)
  })
})

// ======================================================================== 0.7.16 (Rob, 2026-11-03)

// (0.7.16, Rob 2026-11-03: "The profile switch routine is supposed to work in conjunction with the bridge and shouldn't
// prevent the bridge from pinning or unpinning anything that should be pinned. I never pinned it myself. Of course, if I
// pin something myself, it should stay there until I unpin it, except for when I'm switching profiles.") At the switch of
// 11-03 the switch routine pinned a new Devon Marsh thread; the bridge first saw it pinned, recorded the pin as his, and
// with no clock for that client the thread stayed pinned for good. A switch now hands the client threads' pins to the
// bridge once, and a brand-new kickoff thread's first pin is the bridge's.
describe('0.7.16 (Rob, 11-03: "We always clear out all the pins and then figure out the best way to reorganize"): after a profile switch the bridge decides the pins on client threads', () => {
  const DEVON = 'abcdabcd-0000-4000-8000-000000000716'
  const CORE = '3e439f40-a17f-48e2-bcfe-723af5b741fc'
  const tid = (n: number) => `${String(n).padStart(8, '0')}-0000-4000-8000-0000000000cc`
  /** When the switch into B was recorded: ten minutes ago. */
  const SINCE = NOW - 10 * 60_000
  const switched = (since = SINCE) => ({ dir: PROFILE_B, since, from: PROFILE_A })
  /** The founder's feed: Devon Marsh listed only by a teammate's ticket past its ETA (no clock for him), as on 11-03. */
  const romanLate = (): Feed => ({
    member: FOUNDER, role: 'founder', mail: [], drafts: [], threads: [],
    tickets: { overdue: [{ ticket_id: tid(1), project_id: DEVON, project_name: 'Devon Marsh', title: 'Send the onboarding form', due_at: null, due_source: null, assignee_email: ME, eta_needed_by: new Date(NOW - 4 * HOUR).toISOString(), eta_ask: 'no ETA' } as FeedTicket] },
  })
  /** The founder's feed: Bolt listed only by an undated ticket of his (no clock), and Cedar's task due in 5 hours (a clock). */
  const boltAndCedar = (cedarDue = NOW + 5 * HOUR): Feed => {
    const base = feed()
    const cedar = { ticket_id: 't1', project_id: CEDAR, project_name: 'Cedar Dental', title: 'Send the intake form', due_at: new Date(cedarDue).toISOString(), due_source: 'commitment', assignee_email: ME }
    return { ...base, role: 'founder', mail: [], drafts: [], threads: [], tickets: { ...(cedarDue - NOW < 24 * HOUR ? { due_today: [cedar] } : { due_soon: [cedar] }), undated: [{ ticket_id: tid(2), project_id: BOLT, project_name: 'Bolt Staffing (Sam)', title: 'Undated 1', due_at: null, due_source: null, assignee_email: ME }] } } as Feed
  }
  /** His own pin on a thread, as the bridge recorded it when it first saw the thread pinned. */
  const hisPin = (projectId: string, client: string) => ({ projectId, client, byUs: false })
  /** In profile B, the switch from A on record (`switch`), with these threads and this store. */
  const inB = (on: On, f: Feed, threads: Thread[], store: Record<string, unknown>, profile: unknown = switched()) =>
    world(on, {
      feed: f,
      threads: [thread('local_other', 'Unrelated notes', 100), ...threads],
      files: { ...profileRec(PROFILE_B, SELF), ...profileRec(PROFILE_A, 'local_away', { isStarred: true }) },
      store: { ...(profile ? { 'mm.profile': profile } : {}), ...store },
    })
  const pinsOf = (w: { stored: Record<string, unknown> }) => (w.stored['mm.pins'] ?? {}) as Record<string, { byUs: boolean }>
  const pinCalls = (w: { writes: () => string[] }, sid: string) => w.writes().filter(c => c.startsWith(`set_pinned | ${sid} `))

  for (const [what, f, pid, client] of [
    ['[Devon Marsh, 11-03] a teammate\'s late ticket', romanLate(), DEVON, 'Devon Marsh'],
    ['undated tickets only', boltAndCedar(), BOLT, 'Bolt Staffing'],
  ] as Array<[string, Feed, string, string]>) {
    // ⛔ (0.7.21, Rob 2026-11-05: "When things are overdue but not assigned to me, I don't think they should be pinned here") a
    // teammate's late ticket never pins the founder's thread: Devon Marsh's is handed over and the pass takes it off, as for
    // Bolt (0.7.18 to 0.7.20 kept it pinned, as ours, named `🔴 Devon Marsh · check on Builder A · task 4h late`)
    const devon = pid === DEVON
    test(`(a) a switch hands his recorded pin on a client thread with no clock to the bridge, and the pass takes it off (${what}); with no switch on record it stays, as before`, async ($, on) => {
      const w = inB(on, f, [thread('local_c1', 'Client work', 1, { pinned: true })], { 'mm.links': { [pid]: 'local_c1' }, 'mm.pins': { local_c1: hisPin(pid, client) } })
      await mm($, '')
      expect(w.threads.get('local_c1')?.pinned).toBe(false)
      expect(pinCalls(w, 'local_c1')).toEqual(['set_pinned | local_c1 | false'])
      if (devon) expect(w.threads.get('local_c1')?.title).toBe('🟡 with Builder A · Devon Marsh · no ETA')
      expect(w.stored['mm.switchPins']).toEqual({ since: SINCE, at: NOW })
      // the switch stays where it was: this pass did not see a new one
      expect(w.stored['mm.profile']).toEqual(switched())
    })

    test(`(a) control: the same thread with no switch on record keeps his pin (${what})`, async ($, on) => {
      const w = inB(on, f, [thread('local_c1', 'Client work', 1, { pinned: true })], { 'mm.links': { [pid]: 'local_c1' }, 'mm.pins': { local_c1: hisPin(pid, client) } }, { dir: PROFILE_B, since: SINCE })
      await mm($, '')
      expect(w.threads.get('local_c1')?.pinned).toBe(true)
      expect(pinCalls(w, 'local_c1')).toEqual([])
      expect(pinsOf(w).local_c1?.byUs).toBe(false)
      expect(w.stored['mm.switchPins']).toBeUndefined()
    })
  }

  test('(b) a switch hands his pin on a client thread with a clock to the bridge: it stays pinned, now as ours, and comes off once the client has no clock', async ($, on) => {
    const w = inB(on, boltAndCedar(), [thread('local_c', 'Cedar work', 1, { pinned: true })], { 'mm.links': { [CEDAR]: 'local_c' }, 'mm.pins': { local_c: hisPin(CEDAR, 'Cedar Dental') } })
    await mm($, '')
    expect(w.threads.get('local_c')).toMatchObject({ title: CEDAR_TITLE, pinned: true })
    expect(pinCalls(w, 'local_c')).toEqual([])
    expect(pinsOf(w).local_c).toEqual({ projectId: CEDAR, client: 'Cedar Dental', byUs: true })
    // the task moves out to next week: the pin is ours, so it comes off (his would have stayed)
    w.setFeed(boltAndCedar(NOW + 7 * DAYS))
    await mm($, '')
    expect(w.threads.get('local_c')?.pinned).toBe(false)
    expect(pinCalls(w, 'local_c')).toEqual(['set_pinned | local_c | false'])
  })

  // ⛔ (0.7.18, B; Rob 2026-11-03: "Our bridge should repin it if there's still something needed") his unpin no longer stays
  // while its client has a clock, switch or not: until 0.7.18 it stayed off until the switch dropped it
  test('(b) a switch drops his unpin: a client thread he took the pin off is pinned again while its client has a clock ((0.7.18) by the next pass, switch or not)', async ($, on) => {
    const w = inB(on, boltAndCedar(), [thread('local_c', 'Cedar work', 1)], { 'mm.links': { [CEDAR]: 'local_c' } }, { dir: PROFILE_B, since: SINCE })
    await mm($, '')
    expect(w.threads.get('local_c')?.pinned).toBe(true)
    // he takes the pin off: (0.7.18) pinned again by the next pass, named so (until 0.7.18 it stayed off, sync after sync)
    const cedar = w.threads.get('local_c') as Thread
    cedar.pinned = false
    for (let i = 0; i < 2; i++) {
      await w.clock.advance(6 * 60_000)
      await mm($, '')
    }
    expect(w.threads.get('local_c')).toMatchObject({ title: `${CEDAR_TITLE} · still needs you`, pinned: true })
    expect(w.stored['mm.unpinned'] ?? {}).toEqual({})
    // he switches to A and back: it stays pinned, ours, and nothing more is called
    w.stored['mm.profile'] = switched(w.clock.now() - 60_000)
    await mm($, '')
    expect(w.threads.get('local_c')?.pinned).toBe(true)
    expect(pinCalls(w, 'local_c')).toEqual(['set_pinned | local_c | true', 'set_pinned | local_c | true'])
    expect(w.stored['mm.unpinned'] ?? {}).toEqual({})
    expect(pinsOf(w).local_c?.byUs).toBe(true)
  })

  test('(c) an internal project\'s thread is never touched: his pin stays, its record stays his; a thread of the other profile keeps its record', async ($, on) => {
    const coreTask = { ticket_id: 'tc', project_id: CORE, project_name: 'Massmarket Core Snapshot', title: 'Tracker', due_at: null, due_source: null, assignee_email: ME }
    const away = hisPin(ACME, 'Acme Roofing')
    const w = inB(on, feed({ drafts: [], mail: [], tickets: { due_soon: [coreTask] } }), [thread('local_core', 'Massmarket · Tracker', 1, { pinned: true })], {
      'mm.links': { [CORE]: 'local_core', [ACME]: 'local_away' },
      'mm.pins': { local_core: { ...hisPin(CORE, 'Massmarket Core Snapshot'), internal: true }, local_away: away },
    })
    await mm($, '')
    expect(w.threads.get('local_core')?.pinned).toBe(true)
    expect(pinCalls(w, 'local_core')).toEqual([])
    expect(pinsOf(w).local_core).toEqual({ projectId: CORE, client: 'Massmarket Core Snapshot', byUs: false, internal: true })
    expect(pinsOf(w).local_away).toEqual(away)
    // the switch is handed over all the same: nothing here was the bridge's to take
    expect(w.stored['mm.switchPins']).toEqual({ since: SINCE, at: NOW })
  })

  test('(d) the hand-over runs once a switch: a pin he puts back after it stays his, sync after sync; the next switch hands it over again', async ($, on) => {
    const w = inB(on, boltAndCedar(), [thread('local_b', 'Bolt work', 1, { pinned: true })], { 'mm.links': { [BOLT]: 'local_b' }, 'mm.pins': { local_b: hisPin(BOLT, 'Bolt Staffing') } })
    await mm($, '')
    expect(w.threads.get('local_b')?.pinned).toBe(false)
    // he pins it again himself
    const bolt = w.threads.get('local_b') as Thread
    bolt.pinned = true
    for (let i = 0; i < 3; i++) {
      await w.clock.advance(6 * 60_000)
      await mm($, '')
    }
    expect(w.threads.get('local_b')?.pinned).toBe(true)
    expect(pinCalls(w, 'local_b')).toEqual(['set_pinned | local_b | false'])
    expect(pinsOf(w).local_b?.byUs).toBe(false)
    expect(w.stored['mm.switchPins']).toEqual({ since: SINCE, at: NOW })
    // he switched to A and back: a new switch on record, handed over once more
    w.stored['mm.profile'] = switched(w.clock.now() - 60_000)
    await mm($, '')
    expect(w.threads.get('local_b')?.pinned).toBe(false)
    expect(pinCalls(w, 'local_b')).toEqual(['set_pinned | local_b | false', 'set_pinned | local_b | false'])
    expect((w.stored['mm.switchPins'] as { since: number }).since).toBe(w.clock.now() - 60_000)
  })

  // (0.7.18) (e) and (f) on Bolt, listed by an undated ticket alone (no clock): until 0.7.18 they were on Devon Marsh, whose
  // teammate's late ticket now pins for the founder to check on them (0.7.18, C; (a) above)
  for (const [age, handed] of [
    [47, true],
    [49, false],
  ] as Array<[number, boolean]>) {
    test(`(e) the upgrade: no switch handed over on record, and the switch on record is ${age} hours old: ${handed ? 'handed over' : 'left alone'}`, async ($, on) => {
      const w = inB(on, boltAndCedar(), [thread('local_r', 'Bolt work', 1, { pinned: true })], { 'mm.links': { [BOLT]: 'local_r' }, 'mm.pins': { local_r: hisPin(BOLT, 'Bolt Staffing') } }, switched(NOW - age * HOUR))
      await mm($, '')
      expect(w.threads.get('local_r')?.pinned).toBe(!handed)
      expect(pinCalls(w, 'local_r')).toEqual(handed ? ['set_pinned | local_r | false'] : [])
      expect(w.stored['mm.switchPins']).toEqual(handed ? { since: NOW - age * HOUR, at: NOW } : undefined)
    })
  }

  test('(e) with a switch handed over on record, a later one is handed over whatever its age', async ($, on) => {
    const w = inB(on, boltAndCedar(), [thread('local_r', 'Bolt work', 1, { pinned: true })], {
      'mm.links': { [BOLT]: 'local_r' },
      'mm.pins': { local_r: hisPin(BOLT, 'Bolt Staffing') },
      'mm.switchPins': { since: NOW - 9 * DAYS, at: NOW - 9 * DAYS },
    }, switched(NOW - 3 * DAYS))
    await mm($, '')
    expect(w.threads.get('local_r')?.pinned).toBe(false)
    expect(w.stored['mm.switchPins']).toEqual({ since: NOW - 3 * DAYS, at: NOW })
  })

  for (const [minutes, ours] of [
    [10, true],
    [45, false],
  ] as Array<[number, boolean]>) {
    test(`(f) a new thread found pinned with no pin record, its [mm-link] marker for its client ${minutes} minutes old: recorded as ${ours ? 'ours' : 'his'}`, async ($, on) => {
      const w = world(on, {
        feed: boltAndCedar(),
        threads: [thread('local_k', 'Cedar Dental: the intake form', 0, { pinned: true })],
        store: { 'mm.links': { [CEDAR]: 'local_k' }, 'mm.marked': { local_k: CEDAR }, 'mm.markedAt': { local_k: NOW - minutes * 60_000 } },
      })
      await mm($, '')
      expect(w.threads.get('local_k')?.pinned).toBe(true)
      expect(pinsOf(w).local_k).toEqual({ projectId: CEDAR, client: 'Cedar Dental', byUs: ours })
    })
  }

  test('(f) [Devon Marsh, 11-03] the kickoff thread the switch routine pinned, its client with no clock: the pin comes off; marked 45 minutes ago, or for another client, it stays his', async ($, on) => {
    // (0.7.18) on Bolt, listed by an undated ticket alone (no clock); the other client's marker is Acme's
    const w = world(on, {
      feed: boltAndCedar(),
      threads: [thread('local_new', 'Bolt Staffing', 0, { pinned: true }), thread('local_old', 'Bolt, older', 2, { pinned: true }), thread('local_odd', 'Bolt, odd', 1, { pinned: true })],
      store: {
        'mm.links': { [BOLT]: 'local_new' },
        'mm.marked': { local_new: BOLT, local_old: BOLT, local_odd: ACME },
        'mm.markedAt': { local_new: NOW - 17 * 60_000, local_old: NOW - 45 * 60_000, local_odd: NOW - 5 * 60_000 },
      },
    })
    await mm($, '')
    expect(w.threads.get('local_new')?.pinned).toBe(false)
    expect(pinCalls(w, 'local_new')).toEqual(['set_pinned | local_new | false'])
    // the older-marked and the other client's threads, each linked in a world of its own, keep his pin
    for (const [sid, marker, at] of [
      ['local_old', BOLT, NOW - 45 * 60_000],
      ['local_odd', ACME, NOW - 5 * 60_000],
    ] as Array<[string, string, number]>) {
      w.stored['mm.links'] = { [BOLT]: sid }
      w.stored['mm.marked'] = { [sid]: marker }
      w.stored['mm.markedAt'] = { [sid]: at }
      delete w.stored['mm.pins']
      await mm($, '')
      expect(w.threads.get(sid)?.pinned).toBe(true)
      expect(pinCalls(w, sid)).toEqual([])
      expect(pinsOf(w)[sid]?.byUs).toBe(false)
    }
  })
})

// ======================================================================== 0.7.18 (Rob, 2026-11-03)

// (0.7.18) C: "The pinned is for when action is needed from you, not when something has a timer left for a teammate to
// answer." B: "if something needs attention from the team member and they've unpinned it, the most recent thread for that
// client should always be repinned again." A: "we should open those so that it can always repin the oldest one in the
// future": a client whose thread is in this profile is linked to it, never counted as missing.
describe('0.7.18 C (Rob, 11-03: "The pinned is for when action is needed from you"): a teammate\'s part pins only for the PM to check on them; (0.7.21) never for the founder', () => {
  const ASIF = 'asif@example.com'
  const PKG2 = 'aaaaaaa2-bbbb-4ccc-8ddd-eeeeeeeeeeee'
  const tid = (n: number) => `${String(n).padStart(8, '0')}-0000-4000-8000-0000000007c0`
  const pinCalls = (w: { writes: () => string[] }, sid: string) => w.writes().filter(c => c.startsWith(`set_pinned | ${sid} `))
  /** The founder's feed: Acme's package flagged for his OK, which Asif sends, its reply due in `dueH` hours; and his own undated task there. */
  const robFeed = (dueH: number): Feed => ({
    member: FOUNDER, role: 'founder', mail: [], threads: [],
    drafts: [{ package_id: PKG2, project_id: ACME, project_name: 'Acme Roofing — Pat', status: 'prepared', covers_through: ago(3), due_at: new Date(NOW + dueH * HOUR).toISOString(), drafts_ready: 2, flagged_for_rob: true, project_owner_email: ASIF }],
    tickets: { undated: [{ ticket_id: tid(1), project_id: ACME, project_name: 'Acme Roofing — Pat', title: 'Check the roof sizes', due_at: null, due_source: null, assignee_email: FOUNDER }] },
  })

  test('[11-03] the founder: "may need your OK · Asif decides" is named and NOT pinned, 19 hours left or (0.7.21) 1', async ($, on) => {
    const w = world(on, { feed: robFeed(19), threads: [thread('local_a', 'Acme work', 2)], store: { 'mm.links': { [ACME]: 'local_a' }, 'mm.activity': { [ACME]: NOW - DAYS } } })
    await mm($, '')
    expect(w.threads.get('local_a')).toMatchObject({ title: '🟡 19h left · Acme Roofing · may need your OK · Asif decides', pinned: false })
    expect(pinCalls(w, 'local_a')).toEqual([])
    // 1 hour left: (0.7.21) still Asif's, never pinned for the founder to check on him (0.7.18 to 0.7.20 pinned it from 2
    // business hours out, named `🔴 Acme Roofing · check on Asif · reply due 12 PM`)
    w.setFeed(robFeed(1))
    await mm($, '')
    expect(w.threads.get('local_a')).toMatchObject({ title: '🔴 1h left · Acme Roofing · may need your OK · Asif decides', pinned: false })
    expect(pinCalls(w, 'local_a')).toEqual([])
    // Asif sent it (the feed lists it no more): the client is clear, and the pin comes off
    w.setFeed({ ...robFeed(1), drafts: [] })
    await mm($, '')
    expect(w.threads.get('local_a')?.pinned).toBe(false)
  })

  test('(0.7.34) the PM: a teammate\'s ticket past its start-by with no sign it started pins nothing, and a pin 0.7.33 left for it comes off', async ($, on) => {
    const H9 = 'has9@example.com'
    const t = (startByH: number, status = 'open'): FeedTicket => ({
      ticket_id: tid(2), project_id: CEDAR, project_name: 'Cedar Dental', title: 'Build the intake flow', due_at: new Date(NOW + 30 * HOUR).toISOString(), due_source: 'commitment',
      assignee_email: ASIF, start_by_at: new Date(NOW + startByH * HOUR).toISOString(), status,
    })
    const pmFeed = (tk: FeedTicket): Feed => ({ member: H9, role: 'pm', mail: [], drafts: [], threads: [], tickets: { due_soon: [tk] } })
    const w = world(on, {
      feed: pmFeed(t(-1)),
      threads: [thread('local_c', '🟡 Cedar Dental · check on Asif · behind · not started, had to start 10 AM', 2, { pinned: true })],
      store: { 'mm.links': { [CEDAR]: 'local_c' }, 'mm.pins': { local_c: { projectId: CEDAR, client: 'Cedar Dental', byUs: true } } },
    })
    await mm($, '')
    expect(w.threads.get('local_c')?.pinned).toBe(false)
    expect((w.stored['mm.last'] as { teammate?: unknown[] }).teammate ?? []).toEqual([])
  })
})

describe('0.7.18 B (Rob, 11-03: "Our bridge should repin it if there\'s still something needed"): the person\'s unpin never hides a client that still needs them', () => {
  const pinCalls = (w: { writes: () => string[] }, sid: string) => w.writes().filter(c => c.startsWith(`set_pinned | ${sid} `))
  const cedarIn = (dueH: number): Feed => feed({ drafts: [], mail: [], threads: [], tickets: { [dueH < 24 ? 'due_today' : 'due_soon']: [{ ticket_id: 't1', project_id: CEDAR, project_name: 'Cedar Dental', title: 'Send the intake form', due_at: new Date(NOW + dueH * HOUR).toISOString(), due_source: 'commitment', assignee_email: ME }] } })

  test('the person takes the pin off while the task is due in 5 hours: pinned again on the next pass, named `· still needs you`, again after a second unpin; once nothing pins it, our pin comes off and the name is plain', async ($, on) => {
    const w = world(on, { feed: cedarIn(5), threads: [thread('local_c', 'Cedar work', 2)], store: { 'mm.links': { [CEDAR]: 'local_c' } } })
    await mm($, '')
    expect(w.threads.get('local_c')).toMatchObject({ title: CEDAR_TITLE, pinned: true })
    const cedar = w.threads.get('local_c') as Thread
    cedar.pinned = false
    await mm($, '')
    expect(w.threads.get('local_c')).toMatchObject({ title: `${CEDAR_TITLE} · still needs you`, pinned: true })
    expect((w.stored['mm.pins'] as Record<string, unknown>).local_c).toEqual({ projectId: CEDAR, client: 'Cedar Dental', byUs: true, again: true })
    // the marker stays while it is pinned for it, sync after sync
    await mm($, '')
    expect(w.threads.get('local_c')).toMatchObject({ title: `${CEDAR_TITLE} · still needs you`, pinned: true })
    cedar.pinned = false
    await mm($, '')
    expect(w.threads.get('local_c')?.pinned).toBe(true)
    expect(pinCalls(w, 'local_c')).toEqual(['set_pinned | local_c | true', 'set_pinned | local_c | true', 'set_pinned | local_c | true'])
    // the task moves out to next week: nothing pins it; our pin comes off and the marker goes
    w.setFeed(cedarIn(7 * 24))
    await mm($, '')
    expect(w.threads.get('local_c')?.pinned).toBe(false)
    expect(w.threads.get('local_c')?.title).not.toContain('still needs you')
    expect((w.stored['mm.pins'] as Record<string, { again?: true }>).local_c?.again).toBeUndefined()
  })

  test('an unpin of a thread with nothing needed stays off, something new arriving or not; a pin the person put on stays theirs', async ($, on) => {
    const w = world(on, { feed: cedarIn(3 * 24), threads: [thread('local_c', 'Cedar work', 2, { pinned: true }), thread('local_d', 'Mine', 3, { pinned: true })], store: { 'mm.links': { [CEDAR]: 'local_c' }, 'mm.pins': { local_c: ourPin(CEDAR, 'Cedar Dental') } } })
    // ours comes off: the task is three days out
    await mm($, '')
    expect(w.threads.get('local_c')?.pinned).toBe(false)
    // a second task arrives, still days out: nothing pins it
    w.setFeed(feed({ drafts: [], mail: [], threads: [], tickets: { due_soon: [1, 2].map(n => ({ ticket_id: `t${n}`, project_id: CEDAR, project_name: 'Cedar Dental', title: `Task ${n}`, due_at: new Date(NOW + (70 + n) * HOUR).toISOString(), due_source: 'commitment', assignee_email: ME })) } }))
    for (let i = 0; i < 2; i++) await mm($, '')
    expect(w.threads.get('local_c')?.pinned).toBe(false)
    expect(w.threads.get('local_c')?.title).not.toContain('still needs you')
    // the person's own pin on a thread that is no client's is never touched
    expect(w.threads.get('local_d')?.pinned).toBe(true)
    expect(pinCalls(w, 'local_d')).toEqual([])
  })

  test('a client thread the person pinned stays pinned and theirs, nothing needed or not', async ($, on) => {
    const w = world(on, { feed: cedarIn(3 * 24), threads: [thread('local_c', 'Cedar work', 2, { pinned: true })], store: { 'mm.links': { [CEDAR]: 'local_c' }, 'mm.pins': { local_c: { projectId: CEDAR, client: 'Cedar Dental', byUs: false } } } })
    for (let i = 0; i < 2; i++) await mm($, '')
    expect(w.threads.get('local_c')?.pinned).toBe(true)
    expect(pinCalls(w, 'local_c')).toEqual([])
    expect(w.threads.get('local_c')?.title).not.toContain('still needs you')
  })
})

describe('0.7.18 A (Rob, 11-03: "it can always repin the oldest one"): a client whose thread is in this profile is linked to it, never counted as missing', () => {
  /** The founder's feed: Bolt listed by an undated ticket of his alone, as Green-Vale and Harbor Crew Systems were on 11-03. */
  const undatedBolt = (): Feed => {
    const base = feed()
    return { ...base, role: 'founder', mail: [], drafts: [], tickets: { undated: [{ ticket_id: '00000001-0000-4000-8000-0000000007a0', project_id: BOLT, project_name: 'Bolt Staffing (Sam)', title: 'Undated 1', due_at: null, due_source: null, assignee_email: ME }] }, threads: [] }
  }
  /** Forty-five pin records of threads in profile A, as 54 were on 11-03: they spend the sync's record files (RECORDS_PER_SYNC). */
  const farPins = Object.fromEntries(Array.from({ length: 45 }, (_, n) => [`local_p${n}`, ourPin(`${String(n).padStart(8, '0')}-0000-4000-8000-0000000007a1`, `Client ${n}`)]))
  const farFiles = Object.assign({}, ...Array.from({ length: 45 }, (_, n) => profileRec(PROFILE_A, `local_p${n}`)))
  const inB = (on: On, f: Feed, threads: Thread[], store: Record<string, unknown>, files: Record<string, { text: string; mtimeMs: number }> = {}) =>
    world(on, {
      tools: 'start',
      feed: f,
      threads: [thread('local_other', 'Unrelated notes', 100), ...threads],
      files: { ...profileRec(PROFILE_B, SELF), ...files },
      store: { 'mm.profile': { dir: PROFILE_B, since: NOW - DAYS, from: PROFILE_A }, 'mm.switchPins': { since: NOW - DAYS, at: NOW - DAYS }, 'mm.activity': { [BOLT]: NOW - 15 * DAYS, [ACME]: NOW - 2 * DAYS }, ...store },
    })

  test('[Green-Vale, 11-03] its thread here is marked as its own, its newest own thread (the last kickoff\'s) is in another profile, and the sync\'s record files are spent: linked to its thread here, named, and not counted as missing', async ($, on) => {
    const w = inB(on, undatedBolt(), [thread('local_bp', '🔴 2h left · Bolt Staffing · your draft', 3)], {
      'mm.pins': farPins,
      'mm.marked': { local_bp: BOLT, local_far: BOLT },
      'mm.markedAt': { local_far: NOW - 20 * DAYS },
      'mm.sent': { [BOLT]: { sid: 'local_far', sig: 'x', at: NOW - 15 * DAYS } },
    }, { ...farFiles, ...profileRec(PROFILE_A, 'local_far') })
    await mm($, '')
    expect((w.stored['mm.links'] as Record<string, string>)[BOLT]).toBe('local_bp')
    expect(w.threads.get('local_bp')).toMatchObject({ title: '🟡 Bolt Staffing · task · no due date', pinned: false })
    expect(await kickoffsOf($)).toEqual([])
    expect(await tool($, 'kickoffs')).not.toContain('Bolt')
  })

  test('linked to a thread of the other profile: moved to the client\'s own thread here (by its pin record), pinned and named', async ($, on) => {
    const acme = feed({ mail: [], tickets: {}, threads: [] })
    const w = inB(on, acme, [thread('local_here', 'Roof quote, older', 30)], {
      'mm.links': { [ACME]: 'local_a1' },
      'mm.pins': { local_a1: ourPin(ACME, 'Acme Roofing'), local_here: { projectId: ACME, client: 'Acme Roofing', byUs: false } },
    }, profileRec(PROFILE_A, 'local_a1', { isStarred: true }))
    await mm($, '')
    expect((w.stored['mm.links'] as Record<string, string>)[ACME]).toBe('local_here')
    expect(w.threads.get('local_here')?.pinned).toBe(true)
    expect(w.threads.get('local_here')?.title).toContain('Acme Roofing')
  })

  test('⛔ a link to a thread open here is never touched, however new the client\'s other own thread here is', async ($, on) => {
    const acme = feed({ mail: [], tickets: {}, threads: [] })
    const w = inB(on, acme, [thread('local_x', 'Acme, older', 30), thread('local_y', 'Acme, newer', 1)], { 'mm.links': { [ACME]: 'local_x' }, 'mm.marked': { local_y: ACME }, 'mm.markedAt': { local_y: NOW - HOUR } })
    await mm($, '')
    expect((w.stored['mm.links'] as Record<string, string>)[ACME]).toBe('local_x')
  })

  test('⛔ another client\'s thread is never taken: by its marker, its pin record, the bridge\'s name for it, its last kickoff, or one shared; a name the bridge gave it for this client is enough', async ($, on) => {
    const w = inB(on, undatedBolt(), [
      thread('local_m', 'Cedar, by marker', 1),
      thread('local_p', 'Cedar, by pin', 2),
      thread('local_t', '🟡 Cedar Dental · task · no due date', 3),
      thread('local_k', 'Cedar, its kickoff', 4),
    ], {
      'mm.marked': { local_m: CEDAR },
      'mm.pins': { local_p: ourPin(CEDAR, 'Cedar Dental') },
      'mm.titles': { local_t: 'Cedar notes' },
      'mm.sent': { [CEDAR]: { sid: 'local_k', sig: 'x', at: NOW - DAYS } },
    })
    await mm($, '')
    expect((w.stored['mm.links'] as Record<string, string>)[BOLT]).toBeUndefined()
    // the bridge's own name for Bolt, on a thread whose own name is on record: Bolt's
    w.threads.set('local_n', thread('local_n', '🟡 Bolt Staffing · task · no due date', 5))
    w.stored['mm.titles'] = { ...(w.stored['mm.titles'] as Record<string, string>), local_n: 'Bolt notes' }
    await mm($, '')
    expect((w.stored['mm.links'] as Record<string, string>)[BOLT]).toBe('local_n')
  })

  test('[Green-Vale, 11-03] /mm link <project id> links a client listed only by an undated ticket (it answered "No client named ... is in your feed")', async ($, on) => {
    const w = inB(on, undatedBolt(), [], {})
    expect(await mm($, `link ${BOLT}`)).not.toContain('is in your feed')
    expect((w.stored['mm.links'] as Record<string, string>)[BOLT]).toBe(SELF)
  })
})

// ======================================================================== 0.7.20 (Rob, 2026-11-04)

// ⛔ (0.7.20, measured 2026-11-04 16:48 UTC on Rob's computer, 0.7.19 holding the sync; Rob answered "Yes, fix it" to "Fix
// the bridge so it recognizes a client's existing thread by its name?") After a profile switch the mm tool's `kickoffs`
// offered to start new threads for Swift Process Solutions and Walden Law, each linked to its thread in another profile,
// though each had an OPEN thread in this profile named by the bridge for it (`🔴 16h left · Swift Process Solutions · reply
// ready`, an older bridge's wording, and `✓ Walden Law · clear 4:28 PM`). 0.7.18's `ownHere` would have taken either by
// that name, but it looks only in the app's list, which holds the 60 most recently active threads: the two were last active
// on 10-19 and 10-20, and 93 open threads of that profile were more recent. When another thread sent each one a message at
// 16:50 (both went to the top of the list), the next sync, at 16:51:11, linked Swift by that very rule. Here Apex Process
// Partners stands for Swift, and Linden Law (project "Linden Law — Jo Park") for Walden Law; `unlisted` threads are open
// but older than the app's 60 most recent, so the app answers for them only when asked by id.
describe('0.7.20 (Rob, 11-04: "Yes, fix it"): a client\'s thread here is found by its name, never counted as missing', () => {
  const APEX = '44444444-4444-4444-8444-444444444444'
  const LINDEN = '55555555-5555-4555-8555-555555555555'
  const PROFILE_C = `${PROFILES_ROOT}/acct-c/org-c`
  const CLI_F4 = 'eeeeeeee-0000-4000-8000-0000000000f4'
  const CLI_B0 = 'eeeeeeee-0000-4000-8000-0000000000b0'
  /** Their threads here, as the app named them on 11-04: the bridge's names, given while each was linked here. */
  const APEX_HERE = '🔴 16h left · Apex Process Partners · reply ready'
  const LINDEN_HERE = '✓ Linden Law · clear 4:28 PM'
  const ticket = (n: number, projectId: string, projectName: string, dueH: number) => ({
    ticket_id: `${String(n).padStart(8, '0')}-0000-4000-8000-0000000007d0`, project_id: projectId, project_name: projectName, title: `Task ${n}`,
    due_at: new Date(NOW + dueH * HOUR).toISOString(), due_source: 'commitment', assignee_email: FOUNDER,
  })
  /** The founder's feed: a task of Apex's due in 5 hours, one of Linden Law's 2 hours late, and Cedar Dental's in 30. */
  const robFeed = (more: Partial<Feed> = {}): Feed => ({
    member: FOUNDER, role: 'founder', mail: [], drafts: [], threads: [],
    tickets: { due_today: [ticket(1, APEX, 'Apex Process Partners', 5)], overdue: [ticket(2, LINDEN, 'Linden Law — Jo Park', -2)], due_soon: [ticket(3, CEDAR, 'Cedar Dental', 30)] },
    ...more,
  })
  /** The store as it was at 16:48: each client linked to its thread in profile A, where its last kickoff went. */
  const before = (): Record<string, unknown> => ({
    'mm.profile': { dir: PROFILE_B, since: NOW - DAYS, from: PROFILE_A },
    'mm.switchPins': { since: NOW - DAYS, at: NOW - DAYS },
    'mm.links': { [APEX]: 'local_49', [LINDEN]: 'local_96' },
    // the threads' own names, kept when the bridge first named them
    'mm.titles': { local_f4: 'Dana Pike: answer her 4:17 AM email (partner question)', local_b0: 'jo' },
    'mm.threads': { [CLI_F4]: { app: 'local_f4', at: NOW - 16 * DAYS }, [CLI_B0]: { app: 'local_b0', at: NOW - 15 * DAYS } },
    'mm.sent': { [APEX]: { sid: 'local_49', sig: 'x', at: NOW - 2 * DAYS }, [LINDEN]: { sid: 'local_96', sig: 'x', at: NOW - 5 * DAYS } },
    'mm.marked': { local_49: APEX, local_96: LINDEN, local_d0: APEX },
    'mm.profileLinks': { [PROFILE_A]: { [APEX]: 'local_49', [LINDEN]: 'local_96' }, [PROFILE_C]: { [APEX]: 'local_d0' } },
    'mm.activity': { [APEX]: NOW - DAYS, [LINDEN]: NOW - 5 * DAYS },
  })
  const records = () => ({
    ...profileRec(PROFILE_B, SELF),
    ...profileRec(PROFILE_B, 'local_f4'),
    ...profileRec(PROFILE_B, 'local_b0'),
    ...profileRec(PROFILE_A, 'local_49'),
    ...profileRec(PROFILE_A, 'local_96'),
    ...profileRec(PROFILE_C, 'local_d0'),
  })
  const here = (over: { f4?: Partial<Thread>; b0?: Partial<Thread> } = {}): Thread[] => [
    thread('local_other', 'Unrelated notes', 2),
    thread('local_f4', APEX_HERE, 16 * 24, over.f4),
    thread('local_b0', LINDEN_HERE, 15 * 24, over.b0),
  ]
  const at1648 = (on: On, opts: { feed?: Feed; threads?: Thread[]; store?: Record<string, unknown>; unlisted?: string[]; files?: Record<string, { text: string; mtimeMs: number }> } = {}) => {
    const disk: Record<string, { text: string; mtimeMs: number }> = { ...records(), ...(opts.files ?? {}) }
    const w = world(on, { tools: 'start', feed: opts.feed ?? robFeed(), threads: opts.threads ?? here(), unlisted: opts.unlisted ?? ['local_f4', 'local_b0'], files: disk, store: { ...before(), ...(opts.store ?? {}) } })
    return Object.assign(w, { disk })
  }
  const linksOf = (w: { stored: Record<string, unknown> }) => w.stored['mm.links'] as Record<string, string>
  const kicked = async ($: Engine) => kicksIn(await tool($, 'kickoffs')).map(k => k.client)

  test('[Swift Process Solutions, 11-04] its thread here, past the app\'s 60 most recent, carries an older bridge\'s name for it, and its link is its thread in another profile: linked to its thread here, pinned and named, and kickoffs offers no new one', async ($, on) => {
    const w = at1648(on)
    await mm($, '')
    expect(linksOf(w)[APEX]).toBe('local_f4')
    expect(w.threads.get('local_f4')).toMatchObject({ title: '🔴 5h left · Apex Process Partners · task', pinned: true })
    const kicks = await tool($, 'kickoffs')
    expect(kicks).not.toContain('Apex Process Partners')
    expect(kicksIn(kicks).map(k => k.client)).not.toContain('Apex Process Partners')
  })

  test('[Walden Law, 11-04] its thread here, past the app\'s 60 most recent, is named "✓ Linden Law · clear 4:28 PM" for the project "Linden Law — Jo Park" (its kickoff calls it Linden Law Jo Park): linked to it, and kickoffs offers no new one', async ($, on) => {
    const w = at1648(on)
    await mm($, '')
    expect(linksOf(w)[LINDEN]).toBe('local_b0')
    expect(w.threads.get('local_b0')?.title).toContain('Linden Law')
    expect(w.threads.get('local_b0')?.pinned).toBe(true)
    // (Cedar Dental, with no thread anywhere, is the one handed out)
    expect(await kicked($)).toEqual(['Cedar Dental'])
  })

  test('(control, as 0.7.18 and 0.7.19 already did) the same two threads inside the app\'s list are linked by their names: the name and every record gate let them through, so the list alone kept them out', async ($, on) => {
    const w = at1648(on, { unlisted: [] })
    await mm($, '')
    expect(linksOf(w)[APEX]).toBe('local_f4')
    expect(linksOf(w)[LINDEN]).toBe('local_b0')
  })

  test('kickoffs, asked before any sync has linked the thread here (it took the bridge\'s name since): it looks first, links it, and names it in its answer instead of handing the client out', async ($, on) => {
    const w = at1648(on, { threads: here({ f4: { title: 'Dana Pike: answer her 4:17 AM email (partner question)' } }) })
    await mm($, '')
    expect(linksOf(w)[APEX]).toBe('local_49')
    // the thread takes the bridge's name (here, as the bridge in another profile would name it), and the app writes its record
    const f4 = w.threads.get('local_f4')
    if (f4) f4.title = APEX_HERE
    w.disk[`${PROFILE_B}/local_f4.json`] = { text: JSON.stringify({ sessionId: 'local_f4', isArchived: false, title: APEX_HERE }), mtimeMs: NOW }
    // the sync on record is fresh: until 0.7.20 kickoffs handed Apex out from it as it was
    const answer = await tool($, 'kickoffs')
    expect(kicksIn(answer).map(k => k.client)).not.toContain('Apex Process Partners')
    expect(answer).toContain('Already has a thread in this profile, now linked: Apex Process Partners ("5h left Apex Process Partners task")')
    expect(linksOf(w)[APEX]).toBe('local_f4')
    expect(starts(w)).toEqual([])
  })

  test('a link whose whereabouts the sync could not find out (the app\'s lookups spent before it) is asked for first: not open here, the client takes its thread here by its name', async ($, on) => {
    // ten links of clients not in the feed come first and spend the sync's LOOKUPS_PER_SYNC; Apex's link has no record here
    const filler = Object.fromEntries(Array.from({ length: 10 }, (_, n) => [`${String(n).padStart(8, '0')}-0000-4000-8000-0000000007d1`, `local_gone${n}`]))
    const w = at1648(on, { unlisted: [], store: { 'mm.links': { ...filler, [APEX]: 'local_49x' }, 'mm.sent': {}, 'mm.marked': {}, 'mm.profileLinks': {} } })
    await mm($, '')
    expect(linksOf(w)[APEX]).toBe('local_f4')
  })

  test('an older bridge\'s name with a two-digit rank in front, on a thread whose own name is not on record, in the app\'s list: linked by that name', async ($, on) => {
    const w = at1648(on, { unlisted: [], threads: here({ f4: { title: '07 🔴 Apex Process Partners · reply overdue 6h' } }), store: { 'mm.titles': {} } })
    await mm($, '')
    expect(linksOf(w)[APEX]).toBe('local_f4')
  })

  test('the sync asks for at most NAMED_LOOKUPS_PER_SYNC threads past the list, keeps what it learnt, and the next sync goes on from there', async ($, on) => {
    // 25 threads the bridge named for nobody in the feed, each more recently written than Apex's
    const others = Array.from({ length: 25 }, (_, n) => `local_n${String(n).padStart(2, '0')}`)
    const files = Object.fromEntries(others.map((sid, n) => [`${PROFILE_B}/${sid}.json`, { text: JSON.stringify({ sessionId: sid, isArchived: false, title: 'x' }), mtimeMs: NOW - HOUR + n + 1 }]))
    const w = at1648(on, {
      threads: [...here(), ...others.map(sid => thread(sid, `🟡 Elm Clinic ${sid} · task`, 20 * 24))],
      unlisted: ['local_f4', 'local_b0', ...others],
      files: { ...files, [`${PROFILE_B}/local_f4.json`]: { text: '{}', mtimeMs: NOW - 2 * HOUR } },
      store: { 'mm.titles': { ...Object.fromEntries(others.map(sid => [sid, 'own name'])), local_f4: 'Dana Pike', local_b0: 'jo' } },
    })
    const asked = () => w.calls.filter(c => c.tool === 'get_session' && String(c.args.session_id).startsWith('local_n')).length
    await mm($, '')
    expect(asked()).toBeLessThanOrEqual(20)
    expect(linksOf(w)[APEX]).toBe('local_49')
    await w.clock.advance(6 * 60_000)
    await mm($, '')
    expect(linksOf(w)[APEX]).toBe('local_f4')
    // each of them asked once: what they were named is on record, and their records have not changed
    expect(asked()).toBe(25)
    await mm($, '')
    expect(asked()).toBe(25)
  })

  // ⛔ every exclusion of 0.7.18 stands, past the list as in it
  test('⛔ a name of the bridge\'s for ANOTHER client in the feed is never this client\'s', async ($, on) => {
    const w = at1648(on, { threads: here({ f4: { title: '🔴 16h left · Cedar Dental · task' } }) })
    await mm($, '')
    expect(linksOf(w)[APEX]).toBe('local_49')
    expect(await kicked($)).toContain('Apex Process Partners')
  })

  test('⛔ a link to a thread open here is never moved, past the list too, however new the named thread is', async ($, on) => {
    const w = at1648(on, { threads: [...here(), thread('local_x', 'Apex, older work', 30 * 24)], unlisted: ['local_f4', 'local_b0', 'local_x'], store: { 'mm.links': { [APEX]: 'local_x', [LINDEN]: 'local_96' } } })
    await mm($, '')
    expect(linksOf(w)[APEX]).toBe('local_x')
  })

  test('⛔ a link whose whereabouts the sync could not find out, and that is open here when asked, is never moved', async ($, on) => {
    const filler = Object.fromEntries(Array.from({ length: 10 }, (_, n) => [`${String(n).padStart(8, '0')}-0000-4000-8000-0000000007d1`, `local_gone${n}`]))
    const w = at1648(on, { threads: [...here(), thread('local_x', 'Apex, older work', 30 * 24)], unlisted: ['local_x'], store: { 'mm.links': { ...filler, [APEX]: 'local_x' } } })
    await mm($, '')
    expect(linksOf(w)[APEX]).toBe('local_x')
  })

  test('⛔ an archived thread with the bridge\'s name for the client is never taken by its name, and never brought back by it', async ($, on) => {
    const w = at1648(on, { threads: here({ f4: { isArchived: true } }) })
    await mm($, '')
    expect(linksOf(w)[APEX]).toBe('local_49')
    expect(w.threads.get('local_f4')?.isArchived).toBe(true)
    expect(w.calls.filter(c => c.tool === 'unarchive_session')).toEqual([])
  })

  test('⛔ a name two clients in the feed could both claim is evidence for neither', async ($, on) => {
    const twins = robFeed({ tickets: { due_today: [ticket(1, APEX, 'Apex Process Partners — East', 5), ticket(4, CEDAR, 'Apex Process Partners — West', 6)], overdue: [ticket(2, LINDEN, 'Linden Law — Jo Park', -2)] } })
    const w = at1648(on, { feed: twins })
    await mm($, '')
    expect(linksOf(w)[APEX]).toBe('local_49')
    expect(linksOf(w)[CEDAR]).toBeUndefined()
    // Linden Law's name is its own: linked as before
    expect(linksOf(w)[LINDEN]).toBe('local_b0')
  })

  for (const [why, store] of [
    ['the person unlinked it', { 'mm.unlinked': { local_f4: NOW - DAYS } }],
    ['a client was moved off it', { 'mm.released': ['local_f4'] }],
    ['it is shared with another client (a hub)', { 'mm.shared': { local_f4: NOW - DAYS } }],
    ['it is linked to another client', { 'mm.links': { [APEX]: 'local_49', [LINDEN]: 'local_96', [CEDAR]: 'local_f4' } }],
    ['its pin record is another client\'s', { 'mm.pins': { local_f4: ourPin(CEDAR, 'Cedar Dental') } }],
    ['it opened with another client\'s marker', { 'mm.marked': { local_49: APEX, local_96: LINDEN, local_f4: CEDAR } }],
  ] as const) {
    test(`⛔ never taken by its name when ${why}`, async ($, on) => {
      const w = at1648(on, { store })
      await mm($, '')
      expect(linksOf(w)[APEX]).not.toBe('local_f4')
    })
  }

  test('⛔ a thread whose sessions worked on two clients (a hub) is never taken by its name', async ($, on) => {
    const hub = robFeed({ threads: [{ project_id: APEX, session_id: CLI_F4, last_activity_at: ago(2) }, { project_id: CEDAR, session_id: CLI_F4, last_activity_at: ago(1) }] })
    const w = at1648(on, { feed: hub })
    await mm($, '')
    expect(linksOf(w)[APEX]).not.toBe('local_f4')
  })
})

// ======================================================================== 0.7.21 (Rob, 2026-11-05)

// Rob, 2026-11-05: "My side panel is now just getting really overcluttered with things that are late. I'm supposed to check
// on a team member, and while I need to see those, it's making it hard for me to know what I still need to handle... When
// things are overdue but not assigned to me, I don't think they should be pinned here. I think they should all show up in
// the same thing that shows the system stats. It should show people and which tasks are overdue for which clients, so I can
// run through those with the team in the morning." Measured that day on his machine: 24 threads pinned, 52 of his
// teammates' late tickets riding on his own rows. Every client, ticket and address below is made up.
describe('0.7.21 (Rob, 11-05: "When things are overdue but not assigned to me, I don\'t think they should be pinned here"): Team · late', () => {
  const tid = (n: number) => `${String(n).padStart(8, '0')}-0000-4000-8000-000000000721`
  const B = TEAMMATE_B
  const C = 'builder-c@example.com'
  const pinCalls = (w: { writes: () => string[] }, sid: string) => w.writes().filter(c => c.startsWith(`set_pinned | ${sid} `))
  /** A teammate's ticket that owes an ETA, needed `h` hours ago: late, `no ETA given`. */
  const lateAsk = (n: number, who: string, h: number, pid: string, name: string, title: string) => ({
    ticket_id: tid(n), project_id: pid, project_name: name, title, due_at: null, due_source: null, assignee_email: who,
    eta_needed_by: new Date(NOW - h * HOUR).toISOString(), eta_ask: '⏳ NO ETA — give one in Claude Code',
  })
  /**
   * The founder's feed: his own task on Cedar due in `cedarH` hours, and his teammates' late tickets: Builder B's on Cedar
   * (his client too) and on Acme (nothing of his there), Builder C's on Acme. `mates: false`: his own task alone.
   */
  const robFeed = (cedarH = 5, mates = true): Feed => ({
    member: FOUNDER, role: 'founder', mail: [], drafts: [], threads: [],
    tickets: {
      [cedarH < 24 ? 'due_today' : 'due_soon']: [{ ticket_id: tid(1), project_id: CEDAR, project_name: 'Cedar Dental', title: 'Send the intake form', due_at: new Date(NOW + cedarH * HOUR).toISOString(), due_source: 'commitment', assignee_email: FOUNDER }],
      ...(mates
        ? { overdue: [lateAsk(2, B, 4, CEDAR, 'Cedar Dental', 'Order the signage'), lateAsk(3, B, 2, ACME, 'Acme Roofing — Pat', 'Build the quote page'), lateAsk(4, C, 1, ACME, 'Acme Roofing — Pat', 'Send the roof photos')] }
        : {}),
    },
  })
  /** A pin of ours, as 0.7.18 to 0.7.20 left it on a thread pinned to check on a teammate. */
  const checkPin = (projectId: string, client: string) => ({ projectId, client, byUs: true })

  test('a thread the bridge pinned only to check on a teammate (ours) is unpinned on the next sync and named for what is there; the person\'s own pin stays', async ($, on) => {
    const w = world(on, {
      feed: robFeed(50),
      threads: [
        thread('local_c', '🔴 Cedar Dental · check on Builder B · task 4h late', 2, { pinned: true }),
        thread('local_a', '🔴 Acme Roofing · check on Builder B · task 2h late', 3, { pinned: true }),
      ],
      store: { 'mm.links': { [CEDAR]: 'local_c', [ACME]: 'local_a' }, 'mm.pins': { local_c: checkPin(CEDAR, 'Cedar Dental'), local_a: checkPin(ACME, 'Acme Roofing') } },
    })
    await mm($, '')
    // Cedar: his own task is 2 days out, so nothing of his pins it; the pin was ours, so it comes off
    expect(w.threads.get('local_c')).toMatchObject({ title: '🟡 2d left · Cedar Dental · task', pinned: false })
    expect(pinCalls(w, 'local_c')).toEqual(['set_pinned | local_c | false'])
    // Acme: theirs alone, named for whose it is, our pin off
    expect(w.threads.get('local_a')).toMatchObject({ title: '🟡 with Builder B and Builder C · Acme Roofing · no ETA', pinned: false })
    expect(pinCalls(w, 'local_a')).toEqual(['set_pinned | local_a | false'])
    const pins = w.stored['mm.pins'] as Record<string, { byUs: boolean }>
    expect([pins.local_c?.byUs, pins.local_a?.byUs]).toEqual([false, false])
    expect((w.stored['mm.last'] as { pinned: number }).pinned).toBe(0)
    // and the next sync leaves both alone: nothing pins them again
    await w.clock.advance(6 * 60_000)
    await mm($, '')
    expect([w.threads.get('local_c')?.pinned, w.threads.get('local_a')?.pinned]).toEqual([false, false])
    expect([...pinCalls(w, 'local_c'), ...pinCalls(w, 'local_a')]).toHaveLength(2)
  })

  test('a pin the person put on the thread of a client of theirs alone is the person\'s: it stays', async ($, on) => {
    const w = world(on, {
      feed: robFeed(50),
      threads: [thread('local_a', 'Acme work', 3, { pinned: true })],
      store: { 'mm.links': { [ACME]: 'local_a' }, 'mm.pins': { local_a: { projectId: ACME, client: 'Acme Roofing', byUs: false } } },
    })
    await mm($, '')
    expect(w.threads.get('local_a')).toMatchObject({ title: '🟡 with Builder B and Builder C · Acme Roofing · no ETA', pinned: true })
    expect(pinCalls(w, 'local_a')).toEqual([])
  })

  test('his own task still pins his thread, named for what is his; his row carries nothing of theirs; (0.7.27) his page has neither section, the sync still knows them by person, then client', async ($, on) => {
    const w = world(on, { feed: robFeed(5), threads: [thread('local_c', 'Cedar work', 2)], store: { 'mm.links': { [CEDAR]: 'local_c' } } })
    await mm($, '')
    expect(w.threads.get('local_c')).toMatchObject({ title: CEDAR_TITLE, pinned: true })
    const ui = await pane($)
    const before = await lines(ui)
    // his row: (0.7.73) its You row, no `1 late with Builder B` under it (0.7.4 to 0.7.20)
    const row = before.findIndex(l => /^\d+\. Cedar Dental: /.test(l))
    expect(row).toBeGreaterThan(-1)
    expect(before.some(l => l.includes('late with'))).toBe(false)
    // (0.7.21 to 0.7.26: Team · late, by person, then client, the last button on the line of groups)
    expect((await buttons(ui)).filter(b => b[0].startsWith('mm-fold:'))).toEqual([])
    expect(before.some(l => l.includes('Team · late') || l.includes('With a teammate'))).toBe(false)
    await ui.unmount()
    expect((await mm($, 'status')).split('\n')).toContain('3 behind with the team (Builder B 2, Builder C 1)')
    expect(sends(w)).toEqual([])
  })

  test('(0.7.27) the status line says nothing of the team; /mm status keeps naming who is late', async ($, on) => {
    const w = world(on, { feed: robFeed(5), threads: [thread('local_c', 'Cedar work', 2)], store: { 'mm.links': { [CEDAR]: 'local_c' } } })
    await mm($, '')
    // (0.7.21 to 0.7.26: `MM: 1 need you · 1 pinned · 3 late with the team; 0.7.61: 3 behind with the team`)
    expect(String(w.statuses.at(-1) ?? '')).toMatch(/^MM: 1 need you · 1 pinned(  |$)/)
    const status = await mm($, 'status')
    expect(status.split('\n')).toContain('3 behind with the team (Builder B 2, Builder C 1)')
    // nobody late: the line as it was
    w.setFeed(robFeed(5, false))
    await mm($, '')
    expect(String(w.statuses.at(-1) ?? '')).toMatch(/^MM: 1 need you · 1 pinned(  |$)/)
    expect(await mm($, 'status')).not.toContain('with the team')
  })

  test('⛔ a teammate\'s feed and the PM\'s: no Team · late, and the status line is as it was', async ($, on) => {
    const w = world(on, { feed: { ...robFeed(5), member: ME, role: 'builder' }, threads: [] })
    await mm($, '')
    expect(String(w.statuses.at(-1) ?? '')).not.toContain('with the team')
    const ui = await pane($)
    expect((await buttons(ui)).some(b => b[0] === 'mm-fold:team')).toBe(false)
    await ui.unmount()
    w.setFeed({ ...robFeed(5), member: 'has9@example.com', role: 'pm' })
    await mm($, '')
    expect(String(w.statuses.at(-1) ?? '')).not.toContain('with the team')
    expect(await mm($, 'status')).not.toContain('with the team')
  })

  test('S1 (0.7.27, Rob 11-05: "everything that shows up as needing to be worked on right now ... shouldn\'t show up for me and clutter my page"): the founder\'s pane and strip have neither Team · late nor With a teammate, drawn from a sync or from the stored one; (0.7.34) a PM\'s has none either', async ($, on) => {
    const held = { package_id: PKG, project_id: BOLT, project_name: 'Bolt Staffing (Sam)', status: 'picked_up', picked_up_by: 'builder-b@example.com', picked_up_at: ago(1), covers_through: ago(2), drafts_ready: 1, drafts_unsent: 1, project_owner_email: 'builder-b@example.com' }
    const w = world(on, { feed: { ...robFeed(5), drafts: [held] }, threads: [thread('local_c', 'Cedar work', 2)], store: { 'mm.links': { [CEDAR]: 'local_c' } } })
    await mm($, '')
    const last = w.stored['mm.last'] as { founder?: boolean; teammate?: unknown[] }
    // the sync still holds them: its status counts and the thread names read them
    expect(last.founder).toBe(true)
    expect(last.teammate?.length ?? 0).toBeGreaterThan(0)
    const ui = await pane($)
    expect((await buttons(ui)).filter(b => b[0].startsWith('mm-fold:'))).toEqual([])
    const shown = await lines(ui)
    expect(shown.some(l => l.includes('With a teammate') || l.includes('Team · late') || l.includes('late with'))).toBe(false)
    expect(String(w.statuses.at(-1) ?? '')).not.toContain('with the team')
    await ui.unmount()
    // (0.7.34) and a PM's page has none either: Team now shows him the team's
    const t: FeedTicket = { ticket_id: tid(2), project_id: CEDAR, project_name: 'Cedar Dental', title: 'Build the intake flow', due_at: new Date(NOW + 5 * HOUR).toISOString(), due_source: 'commitment', assignee_email: 'builder-b@example.com' }
    w.setFeed({ member: 'has9@example.com', role: 'pm', mail: [], drafts: [], threads: [], tickets: { due_soon: [t] } })
    await mm($, '')
    expect((w.stored['mm.last'] as { founder?: boolean }).founder).toBeUndefined()
    const pm = await pane($)
    expect((await buttons(pm)).filter(b => b[0].startsWith('mm-fold:'))).toEqual([])
    await pm.unmount()
  })
})

// ⛔ (0.7.23, measured on Rob's computer 2026-11-05: 107 linked or pinned threads past the app's list of 60, asked by id in
// link order, 10 a sync, so the same first 10 every sync; a thread the bridge pinned in 0.7.20 sat 29th and kept its pin and
// its `check on <teammate>` name after 0.7.21) The clients and threads here are made up.
describe('0.7.23 (A): threads past the app\'s list are asked for by id in turn, the bridge\'s own pins first', () => {
  const pidOf = (n: number) => `${String(n).padStart(8, '0')}-0000-4000-8000-0000000a0722`
  const sidOf = (n: number) => `local_n${String(n).padStart(2, '0')}`
  /** The threads the app was asked for by id (never this one), from call `from` on. */
  const asked = (w: { calls: Call[] }, from = 0) => w.calls.slice(from).filter(c => c.tool === 'get_session' && c.args.session_id !== 'self' && c.args.session_id !== SELF).map(c => String(c.args.session_id))
  /** A teammate's ticket on Acme that owes an ETA, needed `h` hours ago. */
  const mateLate = (n: number, who: string, h: number, title: string) => ({
    ticket_id: `${String(n).padStart(8, '0')}-0000-4000-8000-0000000b0722`, project_id: ACME, project_name: 'Acme Roofing — Pat', title, due_at: null, due_source: null,
    assignee_email: who, eta_needed_by: new Date(NOW - h * HOUR).toISOString(), eta_ask: '⏳ NO ETA — give one in Claude Code',
  })
  /** The founder's feed: Builder B's and Builder C's late tickets on Acme, nothing of his. */
  const lateFeed = (): Feed => ({
    member: FOUNDER, role: 'founder', mail: [], drafts: [], threads: [],
    tickets: { overdue: [mateLate(1, TEAMMATE_B, 2, 'Build the quote page'), mateLate(2, 'builder-c@example.com', 1, 'Send the roof photos')] },
  })
  /** `n` made-up clients, each with a linked thread the app does not list. */
  const pastTheList = (n: number) => {
    const threads = Array.from({ length: n }, (_, i) => thread(sidOf(i + 1), `Notes ${i + 1}`, 40 + i))
    return { threads, links: Object.fromEntries(threads.map((t, i) => [pidOf(i + 1), t.sessionId])) as Record<string, string> }
  }

  test('lookupOrder: the bridge\'s own pins first unless a lookup found them unpinned; then the one asked longest ago; a tie in link order', async () => {
    const ours = (sid: string) => sid === 'c' || sid === 'd'
    expect(lookupOrder(['a', 'b', 'c', 'd'], ours, { a: { at: 5 }, b: { at: 1 }, c: { at: 9, off: true }, d: { at: 9 } })).toEqual(['d', 'b', 'a', 'c'])
    // never asked counts as asked longest ago; a malformed record is never asked
    expect(lookupOrder(['a', 'b', 'c'], () => false, { a: { at: 3 }, b: null as never, c: { at: Number.NaN } })).toEqual(['b', 'c', 'a'])
    expect(lookupOrder([], ours, {})).toEqual([])
  })

  test('(a) a thread the bridge pinned, 14th of 14 past the list in link order, is asked on the first sync: its pin comes off and it is named for what is there', async ($, on) => {
    const { threads, links } = pastTheList(13)
    const w = world(on, {
      feed: lateFeed(),
      threads: [...threads, thread('local_a', '🔴 Acme Roofing · check on Builder B · task 2h late', 30, { pinned: true })],
      unlisted: [...threads.map(t => t.sessionId), 'local_a'],
      store: { 'mm.links': { ...links, [ACME]: 'local_a' }, 'mm.pins': { local_a: ourPin(ACME, 'Acme Roofing') } },
    })
    await mm($, '')
    const first = asked(w)
    // (until 0.7.23: local_n01 to local_n10, every sync, and local_a never)
    expect(first[0]).toBe('local_a')
    expect(first.length).toBeLessThanOrEqual(10)
    expect(w.threads.get('local_a')).toMatchObject({ title: '🟡 with Builder B and Builder C · Acme Roofing · no ETA', pinned: false })
    expect(w.writes().filter(c => c.startsWith('set_pinned | local_a '))).toEqual(['set_pinned | local_a | false'])
    expect((w.stored['mm.pins'] as Record<string, { byUs: boolean }>).local_a?.byUs).toBe(false)
    // and every other one is asked by the second sync
    const mark = w.calls.length
    await w.clock.advance(6 * 60_000)
    await mm($, '')
    const second = asked(w, mark)
    expect(second.length).toBeLessThanOrEqual(10)
    expect(new Set([...first, ...second])).toEqual(new Set([...threads.map(t => t.sessionId), 'local_a']))
  })

  test('(b) every thread past the list is asked within ceil(n/10)+1 syncs, each once before any is asked again', async ($, on) => {
    const n = 25
    const { threads, links } = pastTheList(n)
    const ids = threads.map(t => t.sessionId)
    const w = world(on, { feed: lateFeed(), threads, unlisted: ids, store: { 'mm.links': links } })
    const all: string[] = []
    for (let sync = 0; sync < Math.ceil(n / 10) + 1; sync++) {
      const mark = w.calls.length
      await mm($, '')
      const now = asked(w, mark).filter(sid => ids.includes(sid))
      expect(now.length).toBeLessThanOrEqual(10)
      all.push(...now)
      await w.clock.advance(6 * 60_000)
    }
    // (until 0.7.23: local_n01 to local_n10 each sync, local_n11 to local_n25 never)
    expect(new Set(all.slice(0, n))).toEqual(new Set(ids))
    expect(all.slice(0, n)).toHaveLength(n)
    // the record of when each was asked is in the store, and only for threads in play
    expect(Object.keys(w.stored['mm.lookups'] as Record<string, unknown>).sort()).toEqual([...ids].sort())
  })

  test('(2) a thread whose pin record is ours, found open and not pinned, stops going first even while its record stays ours', async ($, on) => {
    const { threads, links } = pastTheList(12)
    const stale = ['local_s1', 'local_s2', 'local_s3']
    const staleLinks = Object.fromEntries(stale.map((sid, i) => [`${String(i + 1).padStart(8, '0')}-0000-4000-8000-0000000c0722`, sid]))
    const records = Object.fromEntries(Object.entries(staleLinks).map(([pid, sid]) => [sid, ourPin(pid, `Stale Client ${sid.slice(-1)}`)]))
    const w = world(on, {
      feed: lateFeed(),
      threads: [...threads, ...stale.map((sid, i) => thread(sid, `Old work ${i + 1}`, 60 + i))],
      unlisted: [...threads.map(t => t.sessionId), ...stale],
      store: { 'mm.links': { ...links, ...staleLinks }, 'mm.pins': records },
    })
    await mm($, '')
    const first = asked(w)
    // ours first, though last in link order
    expect(first.slice(0, 3)).toEqual(stale)
    expect(first.slice(3)).toEqual(['local_n01', 'local_n02', 'local_n03', 'local_n04', 'local_n05', 'local_n06', 'local_n07'])
    const seen = w.stored['mm.lookups'] as Record<string, { at: number; off?: boolean }>
    expect(stale.map(sid => seen[sid]?.off)).toEqual([true, true, true])
    // the records left as a pass that ran out of writes would leave them: still ours
    w.stored['mm.pins'] = JSON.parse(JSON.stringify(records))
    const mark = w.calls.length
    await w.clock.advance(6 * 60_000)
    await mm($, '')
    // not first again: the ones never asked, then the one asked longest ago (until the fix's (2) they went first every sync)
    expect(asked(w, mark)).toEqual(['local_n08', 'local_n09', 'local_n10', 'local_n11', 'local_n12', 'local_n01', 'local_n02', 'local_n03', 'local_n04', 'local_n05'])
  })
})

// (0.7.23, Rob 2026-11-05: "it should be everything that should be pinned, and there should be another indicator, like a green
// light beside it, to show if it is or not.") The clients here are made up.
describe('0.7.23 (B): the pin report: what should be pinned, whether it is, and why not', () => {
  const DUNE = '44444444-4444-4444-4444-444444444444'
  const pidOf = (n: number) => `${String(n).padStart(8, '0')}-0000-4000-8000-0000000d0722`
  const nameOf = (n: number) => `Willow Client ${String(n).padStart(2, '0')}`
  const OK = { status: 200, body: { ok: true } }
  /** (0.7.124) The id of the founder's `n`th task, as the report names it. */
  const tidOf = (n: number) => `${String(n).padStart(8, '0')}-0000-4000-8000-0000000e0722`
  /** The founder's own task on a client, due in `h` hours. */
  const taskOn = (n: number, pid: string, name: string, h: number) => ({
    ticket_id: tidOf(n), project_id: pid, project_name: name, title: 'Send the intake form',
    due_at: new Date(NOW + h * HOUR).toISOString(), due_source: 'commitment', assignee_email: FOUNDER,
  })
  /**
   * The founder: his own tasks on 13 clients (each with a linked thread on the list), due one after another; Bolt's late
   * mail (no thread); Dune's task, its thread past the list (`unseen` once a lookup cannot answer); Acme: his teammates'
   * late tickets alone, its thread pinned by the person.
   */
  const reportFeed = (n = 13): Feed => ({
    member: FOUNDER, role: 'founder', drafts: [], threads: [],
    mail: [mailFor(BOLT, 'Bolt Staffing (Sam)', 74, { project_owner_email: FOUNDER })],
    tickets: {
      due_today: [...Array.from({ length: n }, (_, i) => taskOn(i + 1, pidOf(i + 1), nameOf(i + 1), 1 + i * 0.25)), taskOn(20, DUNE, 'Dune Labs', 0.75)],
      overdue: [{ ticket_id: '00000030-0000-4000-8000-0000000e0722', project_id: ACME, project_name: 'Acme Roofing — Pat', title: 'Build the quote page', due_at: null, due_source: null, assignee_email: TEAMMATE_B, eta_needed_by: new Date(NOW - 2 * HOUR).toISOString(), eta_ask: '⏳ NO ETA — give one in Claude Code' }],
    },
  })
  /** `n` of the 13 Willow clients (13: the pass runs out of writes for the 13th; 3: it never does). */
  const reportWorld = (on: On, more: WorldOptions = {}, n = 13) => {
    const threads = Array.from({ length: n }, (_, i) => thread(`local_w${String(i + 1).padStart(2, '0')}`, `Willow work ${i + 1}`, 2 + i))
    return world(on, {
      feed: reportFeed(n),
      threads: [...threads, thread('local_d', 'Dune work', 50), thread('local_acme', 'Acme work', 3, { pinned: true })],
      unlisted: ['local_d'],
      lookupFails: 'internal error',
      store: { 'mm.links': { ...Object.fromEntries(threads.map((t, i) => [pidOf(i + 1), t.sessionId])), [DUNE]: 'local_d', [ACME]: 'local_acme' } },
      bridgePins: () => OK,
      ...more,
    })
  }
  /** What a pass left: every thread's name and pin, the pin records, and how many it counted pinned. */
  const outcome = (w: ReturnType<typeof reportWorld>) => ({
    threads: [...w.threads.values()].map(t => [t.sessionId, t.title, t.pinned]),
    pins: w.stored['mm.pins'],
    pinned: (w.stored['mm.last'] as { pinned: number }).pinned,
  })

  test('the payload: each item that should be pinned once, whether it is, and why not; the threads pinned for nothing on the list', async ($, on) => {
    const w = reportWorld(on)
    await mm($, '')
    expect(w.pinPosts).toHaveLength(1)
    const sent = w.pinPosts[0] as (typeof w.pinPosts)[number]
    expect(sent.method).toBe('POST')
    expect(sent.headers).toEqual({ Authorization: 'Bearer fixture-token-not-a-real-one', 'X-MM-Client': `mm-bridge/${VERSION}`, 'Content-Type': 'application/json' })
    const body = sent.body
    // (0.7.148) and, for OW's per-device record, when the app was last used and this bridge's version
    expect(Object.keys(body).sort()).toEqual(['at', 'bridge_version', 'extra', 'items', 'last_active_at'])
    expect(body.bridge_version).toBe(VERSION)
    expect(body.at).toBe(new Date(NOW).toISOString())
    const by = (pid: string) => body.items.find(i => i.project_id === pid)
    // pinned: a green light, no reason; (0.7.124) the ticket it counts
    expect(by(pidOf(1))).toEqual({ project_id: pidOf(1), client: nameOf(1), kind: 'task', tone: 'yellow', due_at: new Date(NOW + HOUR).toISOString(), pinned: true, why_not: null, clock: 'client', ticket_ids: [tidOf(1)] })
    // no thread of its own; red: its reply is past due
    expect(by(BOLT)).toMatchObject({ client: 'Bolt Staffing', kind: 'reply', tone: 'red', pinned: false, why_not: 'no_thread' })
    // its thread past the app's list, and the lookup could not say
    expect(by(DUNE)).toMatchObject({ client: 'Dune Labs', kind: 'task', tone: 'yellow', pinned: false, why_not: 'unseen' })
    // wanted pinned, and the pass had no writes left for it
    expect(by(pidOf(13))).toMatchObject({ client: nameOf(13), pinned: false, why_not: 'write_cap' })
    // each item once; every one pins (`pinsFor`); why_not null exactly when pinned
    expect(new Set(body.items.map(i => i.project_id)).size).toBe(body.items.length)
    for (const i of body.items) expect(i.why_not === null).toBe(i.pinned)
    // the threads pinned: the items' green lights and the extra
    expect(body.items.filter(i => i.pinned).length + body.extra.length).toBe((w.stored['mm.last'] as { pinned: number }).pinned)
    // Acme: nothing of his (Team · late alone), its thread pinned by the person: extra, never an item
    expect(by(ACME)).toBeUndefined()
    expect(body.extra).toEqual([{ project_id: ACME, client: 'Acme Roofing', by: 'person' }])
    // the whole of it, as OW gets it: Bolt's late reply, Dune's task, then the Willow tasks by when they are due
    const due = (h: number) => new Date(NOW + h * HOUR).toISOString()
    const willow = (n: number, pinned: boolean) => ({ project_id: pidOf(n), client: nameOf(n), kind: 'task', tone: 'yellow', due_at: due(1 + (n - 1) * 0.25), pinned, why_not: pinned ? null : 'write_cap', clock: 'client', ticket_ids: [tidOf(n)] })
    expect(body).toEqual({
      at: '2026-10-12T15:00:00.000Z',
      items: [
        { project_id: BOLT, client: 'Bolt Staffing', kind: 'reply', tone: 'red', due_at: '2026-10-12T13:00:00.000Z', pinned: false, why_not: 'no_thread', clock: 'client' },
        { project_id: DUNE, client: 'Dune Labs', kind: 'task', tone: 'yellow', due_at: due(0.75), pinned: false, why_not: 'unseen', clock: 'client', ticket_ids: [tidOf(20)] },
        ...Array.from({ length: 13 }, (_, i) => willow(i + 1, i < 12)),
      ],
      extra: [{ project_id: ACME, client: 'Acme Roofing', by: 'person' }],
      // (0.7.148) the app's last use (a time) and this bridge's version
      last_active_at: body.last_active_at,
      bridge_version: VERSION,
    })
    expect(Number.isFinite(Date.parse(String(body.last_active_at)))).toBe(true)
    // ⛔ never kept, logged or written anywhere: only its hash and when it went
    expect(Object.keys(w.stored['mm.pinReport'] as Record<string, unknown>).sort()).toEqual(['at', 'hash'])
    expect(JSON.stringify(w.written)).not.toContain('why_not')
    expect(JSON.stringify(w.stored)).not.toContain('why_not')
  })

  test('pinReport: an item listed twice (a row and a quiet one) is reported once, the first; one that does not pin is not reported; extra names only linked threads pinned', async () => {
    // his task on Cedar an hour late, and one on Bolt 30 hours out (listed; it does not pin: past 24 business hours)
    const l = buildLists({ member: FOUNDER, role: 'founder', mail: [], drafts: [], tickets: { overdue: [taskOn(1, CEDAR, 'Cedar Dental', -1)], due_soon: [taskOn(2, BOLT, 'Bolt Staffing (Sam)', 30)] } }, NOW)
    const listed = [...l.queue, ...l.queue.filter(i => i.projectId === CEDAR).map(i => ({ ...i, client: 'Cedar Dental again' }))]
    expect(listed.map(i => i.projectId)).toEqual([CEDAR, BOLT, CEDAR])
    const r = pinReport({
      now: NOW,
      listed,
      links: { [CEDAR]: 'local_c', [ACME]: 'local_a', [DUNE]: 'local_d' },
      thread: sid => ({ local_c: { sessionId: 'local_c', title: 'x', pinned: true }, local_a: { sessionId: 'local_a', title: 'y', pinned: true }, local_d: { sessionId: 'local_d', title: 'z', pinned: false } } as Record<string, never>)[sid],
      hidden: () => false,
      stayedOff: new Set(),
      capped: new Set(),
      byUs: sid => sid === 'local_a',
      client: () => 'Acme Roofing',
    })
    expect(r.items).toEqual([{ project_id: CEDAR, client: 'Cedar Dental', kind: 'task', tone: 'red', due_at: new Date(NOW - HOUR).toISOString(), pinned: true, why_not: null, clock: 'client', ticket_ids: [tidOf(1)] }])
    expect(r.extra).toEqual([{ project_id: ACME, client: 'Acme Roofing', by: 'bridge' }])
  })

  test('change detection: unchanged, it goes again only once 30 minutes have passed; changed, at the next sync; never twice in one sync', async ($, on) => {
    const w = reportWorld(on, {}, 3)
    await mm($, '')
    expect(w.pinPosts).toHaveLength(1)
    await w.clock.advance(6 * 60_000)
    await mm($, '')
    expect(w.pinPosts).toHaveLength(1)
    await w.clock.advance(25 * 60_000)
    await mm($, '')
    expect(w.pinPosts).toHaveLength(2)
    expect(w.pinPosts[1]?.body.items).toEqual(w.pinPosts[0]?.body.items)
    // a change: Bolt's mail answered, so Bolt is off the report, and it goes at the next sync
    w.setFeed({ ...reportFeed(3), mail: [] })
    await w.clock.advance(6 * 60_000)
    await mm($, '')
    expect(w.pinPosts).toHaveLength(3)
    expect(w.pinPosts[2]?.body.items.some(i => i.project_id === BOLT)).toBe(false)
  })

  for (const status of [404, 405]) {
    test(`OW without the route (${status}): the bridge waits 6 hours before it sends again, changed or not`, async ($, on) => {
      const w = reportWorld(on, { bridgePins: () => ({ status }) }, 3)
      await mm($, '')
      expect(w.pinPosts).toHaveLength(1)
      expect((w.stored['mm.pinReport'] as { missingUntil: number }).missingUntil).toBe(NOW + 6 * HOUR)
      await w.clock.advance(31 * 60_000)
      w.setFeed({ ...reportFeed(3), mail: [] })
      await mm($, '')
      expect(w.pinPosts).toHaveLength(1)
      await w.clock.advance(6 * HOUR)
      await mm($, '')
      expect(w.pinPosts).toHaveLength(2)
    })
  }

  // ⛔ (0.7.59, Rob 2026-11-16: "Yes, build it") a pin the app refused reads `refused`, with the app's words, not `unknown`
  test('0.7.59: a pin the app refuses is reported refused, with its words; held back by the wait, it still reads refused', async ($, on) => {
    const refusePins: Record<string, string> = { local_w02: 'The user declined to pin\nthis session.' }
    const w = reportWorld(on, { refusePins }, 3)
    await mm($, '')
    expect(w.pinPosts).toHaveLength(1)
    const first = (pid: string) => w.pinPosts[0]?.body.items.find(i => i.project_id === pid)
    expect(first(pidOf(2))).toMatchObject({ client: nameOf(2), pinned: false, why_not: 'refused', why_text: 'The user declined to pin this session.' })
    // a pin that went through carries no words
    expect(first(pidOf(1))).toMatchObject({ pinned: true, why_not: null })
    expect(Object.keys(first(pidOf(1)) ?? {})).not.toContain('why_text')
    // the person's own row says so
    expect((w.stored['mm.last'] as { rowPins: Record<string, unknown> }).rowPins[pidOf(2)]).toEqual({ pinned: false, why: 'refused' })
    // within PIN_WAIT_MS the app is not asked again, even once it would take the pin: still refused, in the same words
    delete refusePins.local_w02
    const mark = w.calls.length
    await w.clock.advance(31 * 60_000)
    await mm($, '')
    expect(w.calls.slice(mark).some(c => c.tool === 'set_pinned' && c.args.session_id === 'local_w02')).toBe(false)
    expect(w.pinPosts).toHaveLength(2)
    expect(w.pinPosts[1]?.body.items.find(i => i.project_id === pidOf(2))).toMatchObject({ pinned: false, why_not: 'refused', why_text: 'The user declined to pin this session.' })
  })

  test('0.7.59: an OW from before refused (400): the same report again at once, refused read as unknown with no words; kept as sent', async ($, on) => {
    const bodies: PinReport[] = []
    const w = reportWorld(
      on,
      {
        refusePins: { local_w02: 'The user declined to pin this session.' },
        bridgePins: body => {
          bodies.push(body)
          return body.items.some(i => i.why_not === 'refused') ? { status: 400, body: { code: 'invalid_field', field: 'why_not' } } : OK
        },
      },
      3,
    )
    await mm($, '')
    expect(bodies).toHaveLength(2)
    const was = bodies[0]?.items.find(i => i.project_id === pidOf(2))
    expect(was).toMatchObject({ why_not: 'refused', why_text: 'The user declined to pin this session.' })
    const { why_text: _whyText, ...rest } = was ?? ({} as PinReport['items'][number])
    expect(bodies[1]?.items.find(i => i.project_id === pidOf(2))).toEqual({ ...rest, why_not: 'unknown' })
    expect(JSON.stringify(bodies[1])).not.toContain('why_text')
    expect(bodies[1]?.items.filter(i => i.project_id !== pidOf(2))).toEqual(bodies[0]?.items.filter(i => i.project_id !== pidOf(2)))
    // taken: kept as the report's own hash, so it is not sent again before 30 minutes
    expect(Object.keys(w.stored['mm.pinReport'] as Record<string, unknown>).sort()).toEqual(['at', 'hash'])
    await w.clock.advance(6 * 60_000)
    await mm($, '')
    expect(bodies).toHaveLength(2)
  })

  test('0.7.59: a 400 to a report with nothing refused is not sent again in that sync', async ($, on) => {
    const w = reportWorld(on, { bridgePins: () => ({ status: 400, body: { code: 'invalid_field', field: 'at' } }) }, 3)
    await mm($, '')
    expect(w.pinPosts).toHaveLength(1)
    expect(w.stored['mm.pinReport']).toBeUndefined()
  })

  // (`200` here is the yardstick: the same sync, with OW taking the report)
  for (const answer of [{ status: 200 }, { status: 500 }, 'network'] as const) {
    const label = typeof answer === 'string' ? 'no answer' : String(answer.status)
    test(`whatever OW answers the report (${label}), the sync is the same; a failed one goes again at the next sync`, async ($, on) => {
      const w = reportWorld(on, { bridgePins: () => answer }, 3)
      expect(await mm($, '')).toBe('5 clients need you; 4 threads pinned. The list is in the side pane.')
      const after = outcome(w)
      expect(after.pinned).toBe(4)
      expect(after.threads.filter(t => t[2] === true).map(t => t[0]).sort()).toEqual(['local_acme', 'local_w01', 'local_w02', 'local_w03'])
      // the same names, pins and records whatever OW answered
      expect(after.threads).toEqual([
        ['local_self', 'Morning hub', false],
        ['local_w01', '🔴 1h left · Willow Client 01 · task', true],
        ['local_w02', '🔴 1h left · Willow Client 02 · task', true],
        ['local_w03', '🔴 2h left · Willow Client 03 · task', true],
        ['local_d', 'Dune work', false],
        ['local_acme', '🟡 with Builder B · Acme Roofing · no ETA', true],
      ])
      expect(after.pins).toEqual({
        ...Object.fromEntries([1, 2, 3].map(n => [`local_w0${n}`, { projectId: pidOf(n), client: nameOf(n), byUs: true }])),
        local_acme: { projectId: ACME, client: 'Acme Roofing', byUs: false },
      })
      expect(w.pinPosts).toHaveLength(1)
      const took = typeof answer !== 'string' && answer.status === 200
      expect(w.stored['mm.pinReport'] !== undefined).toBe(took)
      await w.clock.advance(6 * 60_000)
      await mm($, '')
      expect(w.pinPosts).toHaveLength(took ? 1 : 2)
      // (the names' clocks moved on six minutes; the pins and records did not)
      const later = outcome(w)
      expect(later.threads.map(t => [t[0], t[2]])).toEqual(after.threads.map(t => [t[0], t[2]]))
      expect([later.pins, later.pinned]).toEqual([after.pins, after.pinned])
    })
  }

  // (0.7.23, coordinator 2026-11-05) R8 takes a client whose newer send is being checked off the person's plate and unpins its
  // thread whoever pinned it: never one that should be pinned, so never in the report's items
  test('a client in checking with a newer send being checked is not in the items; the rest are as before', async ($, on) => {
    const w = acmeWorld(on, { bridgePins: () => OK })
    await mm($, '')
    expect(w.threads.get('local_a')).toMatchObject({ title: ACME_TITLE, pinned: true })
    expect(w.pinPosts.at(-1)?.body.items.find(i => i.project_id === ACME)).toMatchObject({ pinned: true, why_not: null })
    // our send is in the feed, newer than any check: the checking loop names its thread and unpins it
    w.setFeed(acmeFeed({ last_outbound_at: ago(0.25) }))
    await w.clock.advance(6 * 60_000)
    await mm($, '')
    expect(w.threads.get('local_a')).toMatchObject({ title: '✓ Acme Roofing · sent 10:45 AM · checking', pinned: false })
    expect(w.pinPosts).toHaveLength(2)
    const body = w.pinPosts[1]?.body as PinReport
    expect(body.items.map(i => i.project_id)).not.toContain(ACME)
    expect(body.extra.map(e => e.project_id)).not.toContain(ACME)
    // Cedar and Bolt, with no thread, as before
    expect(body.items.map(i => [i.project_id, i.why_not])).toEqual(expect.arrayContaining([[CEDAR, 'no_thread'], [BOLT, 'no_thread']]))
  })

  test('a teammate\'s view sends its own report too', async ($, on) => {
    const w = world(on, { feed: feed(), bridgePins: () => OK })
    await mm($, '')
    expect(w.pinPosts).toHaveLength(1)
    expect(Array.isArray(w.pinPosts[0]?.body.items)).toBe(true)
  })
})
