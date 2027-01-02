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

describe('0.6.0: a skill load makes a thread its client\'s, as the primary only when the client has none', () => {
  test('a skill for a client with no thread: this thread becomes its primary through R1\'s path, is pinned and named, and its pane opens', LONG, async ($, on) => {
    const w = world(on, { skillMap: skillsOk })
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    expect(w.stored['mm.links']).toEqual({})
    await skill($, 'acme-roofing-project')
    await w.clock.advance(2_000)
    expect(w.stored['mm.links']).toEqual({ [ACME]: SELF })
    // the bridge's own link (R1's path): the note waits for the person's act
    expect(w.stored['mm.auto']).toEqual({ [ACME]: { sid: SELF, miss: 0, made: NOW + 4_000 } })
    expect((w.stored['mm.current'] as Record<string, unknown>)[SELF]).toMatchObject({ pid: ACME, how: 'skill' })
    // the sync it asked for pinned and named it
    expect(w.threads.get(SELF)?.title).toMatch(ACME_NAMED)
    expect(w.threads.get(SELF)?.pinned).toBe(true)
    expect(w.opened).toEqual([{ id: 'mm-queue', title: 'Acme Roofing' }])
    expect(w.appended).toEqual([])
    expect(onlyReads(w)).toBe(true)
  })

  test('a plugin-qualified name (plugin:skill) counts as the skill; a subagent\'s load, a refused load and an unknown skill do not', async ($, on) => {
    const w = world(on, { skillMap: skillsOk })
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    await skill($, 'acme-roofing-project', { agentId: 'agent_1' }).catch(() => undefined)
    await skill($, 'no-such-client-project')
    await w.clock.advance(2_000)
    expect(w.stored['mm.current']).toBeUndefined()
    await skill($, 'massmarket:acme-roofing-project')
    await w.clock.advance(2_000)
    expect(w.stored['mm.links']).toEqual({ [ACME]: SELF })
  })

  test('a skill for a client another thread holds: a second thread. The primary keeps everything; this thread is never pinned or renamed', LONG, async ($, on) => {
    const w = world(on, { skillMap: skillsOk, threads: [thread('local_a', 'Roof quote', 2)], store: { 'mm.links': { [ACME]: 'local_a' } } })
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    const primaryTitle = w.threads.get('local_a')?.title as string
    expect(primaryTitle).toMatch(ACME_NAMED)
    await skill($, 'acme-roofing-project')
    for (let i = 0; i < 6; i++) await w.clock.advance(60_000)
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_a' })
    expect((w.stored['mm.current'] as Record<string, unknown>)[SELF]).toMatchObject({ pid: ACME, how: 'skill' })
    expect(w.threads.get(SELF)).toMatchObject({ title: 'Morning hub', pinned: false })
    expect(threadWrites(w).filter(x => x.includes(SELF))).toEqual([])
    // its pane: the second thread's line, the client part, the Tracking part, and no note, no pickup
    // (0.7.5) the second thread's line first; the Tracking part at the bottom, closed to its one line until pressed
    expect(w.opened).toEqual([{ id: 'mm-queue', title: 'Acme Roofing' }])
    const ui = await pane($)
    const all = await lines(ui)
    expect(all.slice(0, 2)).toEqual([
      `This is a second thread for Acme Roofing. The reply package is picked up in "${primaryTitle}".`,
      'This thread: Acme Roofing',
    ])
    expect(await trackHead(ui)).toBe('⏱ This thread: Acme Roofing · no task declared yet  ▸')
    await openTrack(ui)
    expect(await lines(ui)).toContain('Time numbers are not available yet.')
    await ui.unmount()
    expect(w.appended).toEqual([])
    expect(onlyReads(w)).toBe(true)
    expect(sends(w)).toEqual([])
    expect(await mm($, 'status')).toContain('current threads: 2 on 1 projects · second threads: 1')
  })

  test('a hub thread that declared one client is never made another client\'s primary by a skill load', async ($, on) => {
    const w = world(on, { skillMap: skillsOk, threads: [thread('local_b', 'Staffing plan', 3)], store: { 'mm.links': { [BOLT]: 'local_b' } } })
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    await skill($, 'bolt-staffing-project')
    await w.clock.advance(1_000)
    await skill($, 'acme-roofing-project')
    await w.clock.advance(2_000)
    // Acme has no thread, and still has none: this thread declared Bolt too
    expect(w.stored['mm.links']).toEqual({ [BOLT]: 'local_b' })
    expect((w.stored['mm.current'] as Record<string, unknown>)[SELF]).toMatchObject({ pid: ACME, how: 'skill', declared: [BOLT, ACME] })
  })

  test('a thread whose marker named another client is never made a client\'s primary by a skill load either', async ($, on) => {
    const w = world(on, { skillMap: skillsOk, store: { 'mm.marked': { [SELF]: BOLT } } })
    await skill($, 'acme-roofing-project')
    await w.clock.advance(2_000)
    expect(w.stored['mm.links'] ?? {}).toEqual({})
    expect((w.stored['mm.current'] as Record<string, unknown>)[SELF]).toMatchObject({ pid: ACME, how: 'skill' })
  })

  test('Massmarket\'s own skills set the thread\'s project for the pane and the time, and never link, pin or name anything', async ($, on) => {
    const w = world(on, { skillMap: skillsOk })
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    await skill($, 'massmarket-internal-ops')
    await w.clock.advance(2_000)
    expect(w.stored['mm.links']).toEqual({})
    expect(w.opened).toEqual([{ id: 'mm-queue', title: 'Massmarket internal' }])
    await skill($, 'massmarket-self-funnel')
    await w.clock.advance(2_000)
    expect(w.opened.at(-1)).toEqual({ id: 'mm-queue', title: 'Massmarket sales and marketing' })
    expect(w.stored['mm.links']).toEqual({})
    const ui = await pane($)
    // (0.7.5) the Tracking part's one line, a button at the bottom of the pane
    expect(await trackHead(ui)).toBe('⏱ This thread: Massmarket sales and marketing · no task declared yet  ▸')
    // no client part in Massmarket's own thread
    expect(await lines(ui)).not.toContain('This thread: Acme Roofing')
    await ui.unmount()
  })
})

describe('0.6.0: a marker kickoff, R1b and /mm unlink with second threads', () => {
  test('a marker for a client another thread holds: this thread is a second thread, told so in the verbatim sentence with the client\'s skill', async ($, on) => {
    const w = world(on, { skillMap: skillsOk, threads: [thread('local_a', 'Roof quote', 2)], store: { 'mm.links': { [ACME]: 'local_a' } } })
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    // a session with no skill map reads it once (here, on a skill load: Massmarket's own, which links nothing)
    await skill($, 'massmarket-internal-ops')
    await w.clock.advance(1_000)
    // the name as a sentence to Claude carries it: cleaned to one plain line
    const primaryTitle = cleanTitle(w.threads.get('local_a')?.title)
    expect(primaryTitle).toBe('21h left Acme Roofing reply ready')
    await person($, ACME_KICKOFF)
    await w.clock.advance(100)
    expect(w.prompts.at(-1)?.text).toBe(
      `${ACME_KICKOFF}\n\nAnother thread of yours already holds Acme Roofing's reply package ("${primaryTitle}"). Do not run prep and do not pick up the package here. This thread stays linked to Acme Roofing as a second thread: load the acme-roofing-project skill and then wait for the person.`,
    )
    expect(w.stored['mm.links']).toMatchObject({ [ACME]: 'local_a' })
    expect((w.stored['mm.current'] as Record<string, unknown>)[SELF]).toMatchObject({ pid: ACME, how: 'marker' })
    expect(w.opened.at(-1)).toEqual({ id: 'mm-queue', title: 'Acme Roofing' })
  })

  test('R1b moves a client to its newer thread: the old primary keeps its current project and is a second thread from then on, unpinned with its own name back', async ($, on) => {
    const w = world(on, {
      feed: feed({ threads: [declared(ACME, 'cli-old', 70), declared(ACME, 'cli-new', 1)] }),
      threads: [thread('local_old', ACME_TITLE, 70, { pinned: true }), thread('local_new', 'Acme resume', 1)],
      store: {
        'mm.threads': { 'cli-old': { app: 'local_old', at: NOW - 72 * HOUR, since: NOW - 72 * HOUR }, 'cli-new': { app: 'local_new', at: NOW - HOUR, since: NOW - HOUR } },
        'mm.links': { [ACME]: 'local_old' },
        'mm.auto': { [ACME]: { sid: 'local_old', miss: 0, made: NOW - 2 * HOUR } },
        'mm.titles': { local_old: 'Roof quote' },
        'mm.pins': { local_old: { projectId: ACME, client: 'Acme Roofing', byUs: true } },
      },
    })
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_new' })
    expect(w.threads.get('local_old')).toMatchObject({ title: 'Roof quote', pinned: false })
    const current = w.stored['mm.current'] as Record<string, { pid: string }>
    expect(current.local_old?.pid).toBe(ACME)
    expect(current.local_new?.pid).toBe(ACME)
    expect(await mm($, 'status')).toContain('current threads: 2 on 1 projects · second threads: 1')
    // nothing releases it for being second: a sync later it is still Acme's
    await mm($, '')
    expect((w.stored['mm.current'] as Record<string, { pid: string }>).local_old?.pid).toBe(ACME)
    expect(w.threads.get('local_old')).toMatchObject({ title: 'Roof quote', pinned: false })
  })

  test('/mm unlink clears the thread\'s current project; /mm link sets it', async ($, on) => {
    const w = world(on, { skillMap: skillsOk })
    await skill($, 'acme-roofing-project')
    await w.clock.advance(2_000)
    expect((w.stored['mm.current'] as Record<string, unknown>)[SELF]).toBeDefined()
    await mm($, 'unlink')
    expect((w.stored['mm.current'] as Record<string, unknown>)[SELF]).toBeUndefined()
    await mm($, 'link Bolt Staffing')
    expect((w.stored['mm.current'] as Record<string, unknown>)[SELF]).toMatchObject({ pid: BOLT, how: 'link' })
  })
})

describe('0.6.0: the task the time-tracking hook was given', () => {
  test('--task "<label>" and --task=<label> set this thread\'s task; one declared before the project goes with the first project', async ($, on) => {
    const w = world(on, { skillMap: skillsOk })
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    await $.tool.call({ tool: 'Bash', command: `node ~/.claude/mm-hooks/worklog-hook.js --task "${TASK}"` } as never)
    expect(w.stored['mm.current']).toBeUndefined()
    await skill($, 'acme-roofing-project')
    await w.clock.advance(2_000)
    expect((w.stored['mm.current'] as Record<string, unknown>)[SELF]).toMatchObject({ pid: ACME, task: TASK })
    await $.tool.call({ tool: 'Bash', command: 'node "$HOME/.claude/mm-hooks/worklog-hook.js" --task=f779a7a0-fix' } as never)
    expect((w.stored['mm.current'] as Record<string, unknown>)[SELF]).toMatchObject({ pid: ACME, task: 'f779a7a0-fix' })
    const ui = await pane($)
    // (0.7.5) the Tracking part's one line, a button at the bottom of the pane
    expect(await trackHead(ui)).toBe('⏱ This thread: Acme Roofing · f779a7a0-fix  ▸')
    await ui.unmount()
    // a command that only mentions it does nothing
    await $.tool.call({ tool: 'Bash', command: 'grep -n "--task" notes.txt' } as never)
    expect((w.stored['mm.current'] as Record<string, unknown>)[SELF]).toMatchObject({ task: 'f779a7a0-fix' })
  })
})

describe('0.6.0: the pane opens by itself for the thread\'s current project, and the person\'s close holds', () => {
  const linked = (on: On, over: WorldOptions = {}) => world(on, { skillMap: skillsOk, store: { 'mm.links': { [ACME]: SELF } }, ...over })

  test('it opens at session start and again on each surface that attaches, and for each new project', async ($, on) => {
    const w = linked(on)
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    expect(w.opened.length).toBeGreaterThan(0)
    expect(w.opened.every(o => o.id === 'mm-queue')).toBe(true)
    const before = w.opened.length
    await $.session.attach({ surface: 'mobile', clientId: 'mobile:phone' })
    await w.clock.advance(100)
    expect(w.opened.length).toBe(before + 1)
    expect(w.opened.at(-1)).toEqual({ id: 'mm-queue', title: 'Acme Roofing' })
    // the timer alone opens nothing more for the same project
    for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
    expect(w.opened.length).toBe(before + 1)
    // another project: it opens for that one
    await skill($, 'bolt-staffing-project')
    await w.clock.advance(2_000)
    expect(w.opened.at(-1)).toEqual({ id: 'mm-queue', title: 'Bolt Staffing' })
    // (the person's close, which the test kit cannot raise, is held by \`opensBySelf\` and \`afterPersonClose\`: track.test.ts)
    expect(onlyReads(w)).toBe(true)
  })

  test('opening and drawing it read only: the pickup view, never a pickup, a hold or a claim, and no note', LONG, async ($, on) => {
    const w = world(on, { skillMap: skillsOk, clientTime: timeOk(), threads: [thread('local_a', 'Roof quote', 2)], store: { 'mm.links': { [ACME]: 'local_a' } } })
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    await skill($, 'acme-roofing-project')
    for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
    expect(w.opened).toEqual([{ id: 'mm-queue', title: 'Acme Roofing' }])
    expect(onlyReads(w)).toBe(true)
    expect(w.fetched.some(u => u.includes('/reply-package?') && u.endsWith('&format=pickup'))).toBe(true)
    expect(w.appended).toEqual([])
    expect(sends(w)).toEqual([])
    expect(w.stored['mm.acted']).toBeUndefined()
  })

  test('never by itself with MM_UNATTENDED=1, or in a session whose first prompt begins SINGLE-SESSION', async ($, on) => {
    const w = world(on, { skillMap: skillsOk, env: { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', HOME: '/home/someone', MM_UNATTENDED: '1' } })
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    await skill($, 'acme-roofing-project')
    for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
    expect((w.stored['mm.current'] as Record<string, unknown>)[SELF]).toMatchObject({ pid: ACME })
    expect(w.opened).toEqual([])
  })

  test('SINGLE-SESSION: no pane by itself for the rest of the session', async ($, on) => {
    const w = world(on, { skillMap: skillsOk })
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    await $.prompt.submit({ text: 'SINGLE-SESSION reconcile one client', wait: false, origin: { kind: 'sdk' } })
    await skill($, 'acme-roofing-project')
    for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
    expect(w.opened).toEqual([])
  })

  test('SINGLE-SESSION as the first prompt after the pane opened by itself: the bridge closes it again (its own close)', async ($, on) => {
    const w = linked(on)
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    expect(w.opened.at(-1)).toEqual({ id: 'mm-queue', title: 'Acme Roofing' })
    await $.prompt.submit({ text: 'SINGLE-SESSION reconcile one client', wait: false, origin: { kind: 'sdk' } })
    expect(w.closes).toEqual([{ id: 'mm-queue', origin: 'plugin' }])
    const opened = w.opened.length
    await $.session.attach({ surface: 'mobile', clientId: 'mobile:phone' })
    for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
    expect(w.opened.length).toBe(opened)
  })

  test('a terminal session opens it too, at its project; a run nobody watches (claude -p) tracks nothing', async ($, on) => {
    const w = world(on, { terminal: true, skillMap: skillsOk, clientTime: timeOk() })
    await $.session.start({ cwd: '/work', surface: 'terminal', isInteractive: true })
    await skill($, 'acme-roofing-project')
    await w.clock.advance(100)
    expect(w.opened).toEqual([{ id: 'mm-queue', title: 'Acme Roofing' }])
    expect((w.stored['mm.current'] as Record<string, unknown>)[`cli:${SELF_CLI}`]).toMatchObject({ pid: ACME, how: 'skill' })
    // no link in a terminal session: there is no app thread to link
    expect(w.stored['mm.links']).toBeUndefined()
    // its own project's time, read at once (no timer or poller here)
    expect(w.fetched.filter(u => u.includes('/client-time'))).toEqual([`https://onboarding-wizard.massmarket.ai/api/ext/client-time?project_ids=${ACME}&periods=today,week&with=lines`])
    const ui = await $.ui.mount({ plugin: 'mm-bridge', surface: 'terminal', component: 'Pane', requestId: 'mm-queue', props: PANE })
    // (0.7.5) the Tracking part closed to its one line (a button) with this thread's minutes; opened, today's numbers
    expect(await trackHead(ui)).toBe(`${HEAD(undefined)}  ▸`)
    await openTrack(ui)
    expect(await lines(ui)).toContain(TODAY_LINE)
    await ui.unmount()
  })

  test('a run nobody watches: no tracking at all', async ($, on) => {
    const w = world(on, { terminal: true, skillMap: skillsOk, env: { CLAUDE_CODE_ENTRYPOINT: 'sdk-cli', HOME: '/home/someone' } })
    await $.session.start({ cwd: '/work', surface: 'terminal', isInteractive: false })
    await skill($, 'acme-roofing-project')
    await w.clock.advance(100)
    expect(w.stored['mm.current']).toBeUndefined()
    expect(w.opened).toEqual([])
    expect(w.fetched).toEqual([])
  })
})

describe('0.6.0: the time numbers are read sparingly', () => {
  test('a thread whose project was just set waits 15 seconds, and a change meanwhile starts the wait again', async ($, on) => {
    const w = world(on, { skillMap: skillsOk, clientTime: timeOk(), store: { 'mm.lease': { owner: 'someone-else', until: NOW + 10 * HOUR, version: VERSION } } })
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    await skill($, 'acme-roofing-project')
    await w.clock.advance(5_000)
    await skill($, 'bolt-staffing-project')
    await w.clock.advance(14_000)
    expect(w.fetched.filter(u => u.includes('/client-time'))).toEqual([])
    await w.clock.advance(2_000)
    expect(w.fetched.filter(u => u.includes('/client-time'))).toEqual([`https://onboarding-wizard.massmarket.ai/api/ext/client-time?project_ids=${BOLT}&periods=today,week&with=lines`])
  })

  test('once a minute per project on this computer, and not again while the numbers are under 2 minutes old', async ($, on) => {
    const w = world(on, { terminal: true, skillMap: skillsOk, clientTime: timeOk(), store: { 'mm.timeAsked': { [ACME]: NOW - 30_000 } } })
    await $.session.start({ cwd: '/work', surface: 'terminal', isInteractive: true })
    await skill($, 'acme-roofing-project')
    await w.clock.advance(100)
    // another thread here asked for Acme 30 seconds ago
    expect(w.fetched.filter(u => u.includes('/client-time'))).toEqual([])
    await w.clock.advance(3 * 60_000)
    await $.turn.complete({ answer: '', durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer' } as never)
    await w.clock.advance(100)
    expect(w.fetched.filter(u => u.includes('/client-time')).length).toBe(1)
    // a turn a minute later: the numbers are fresh, and the terminal reads at most every 2 minutes
    await w.clock.advance(60_000)
    await $.turn.complete({ answer: '', durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer' } as never)
    await w.clock.advance(100)
    expect(w.fetched.filter(u => u.includes('/client-time')).length).toBe(1)
  })

  test('a 404 (an OW without the route yet): not asked again for 30 minutes, and the pane says the numbers are not available yet', async ($, on) => {
    const w = world(on, { terminal: true, skillMap: skillsOk })
    await $.session.start({ cwd: '/work', surface: 'terminal', isInteractive: true })
    await skill($, 'acme-roofing-project')
    await w.clock.advance(100)
    expect(w.fetched.filter(u => u.includes('/client-time')).length).toBe(1)
    for (let i = 0; i < 5; i++) {
      await w.clock.advance(3 * 60_000)
      await $.turn.complete({ answer: '', durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer' } as never)
      await w.clock.advance(100)
    }
    expect(w.fetched.filter(u => u.includes('/client-time')).length).toBe(1)
    const ui = await $.ui.mount({ plugin: 'mm-bridge', surface: 'terminal', component: 'Pane', requestId: 'mm-queue', props: PANE })
    // (0.7.5) the Tracking part closed to its one line (a button); opened, the line under it
    expect(await trackHead(ui)).toBe('⏱ This thread: Acme Roofing · no task declared yet  ▸')
    await openTrack(ui)
    expect(await lines(ui)).toContain('Time numbers are not available yet.')
    await ui.unmount()
    await w.clock.advance(20 * 60_000)
    await $.turn.complete({ answer: '', durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer' } as never)
    await w.clock.advance(100)
    expect(w.fetched.filter(u => u.includes('/client-time')).length).toBe(2)
  })

  test('the thread that polls reads the projects of this computer\'s threads in one call after each sync', LONG, async ($, on) => {
    const w = world(on, { skillMap: skillsOk, clientTime: timeOk(), threads: [thread('local_b', 'Staffing plan', 3)], store: { 'mm.links': { [ACME]: SELF, [BOLT]: 'local_b' } } })
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    const reads = w.fetched.filter(u => u.includes('/client-time'))
    expect(reads.length).toBe(1)
    expect(idsAsked(reads[0])).toEqual(new Set([ACME, BOLT]))
    // the skill map, at most hourly
    expect(w.fetched.filter(u => u.endsWith('/skill-map')).length).toBe(1)
    for (let i = 0; i < 30; i++) await w.clock.advance(60_000)
    expect(w.fetched.filter(u => u.endsWith('/skill-map')).length).toBe(1)
    expect(w.fetched.filter(u => u.includes('/client-time')).length).toBeGreaterThan(1)
  })
})

describe('0.6.0 (OW contract 2026-10-25): today on every read, the week at most every 30 minutes, at most 15 projects', () => {
  test('a project\'s first read asks for today and the week; the syncs after it today alone, until its week is 30 minutes old', LONG, async ($, on) => {
    const w = world(on, { skillMap: skillsOk, clientTime: timeOk(), store: { 'mm.links': { [ACME]: SELF } } })
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    expect(periodsAsked(w)).toEqual(['today,week'])
    // the next syncs (every 5 minutes): today alone
    for (let i = 0; i < 20; i++) await w.clock.advance(60_000)
    const asked = periodsAsked(w)
    expect(asked.length).toBeGreaterThan(2)
    expect(asked.slice(1).every(x => x === 'today')).toBe(true)
    // a today-only answer keeps the week and the leverage last read, each with its own as-of
    const rec = (w.stored['mm.time'] as Record<string, { at: number; weekAt: number; asOf: string; weekAsOf: string; p: { week: unknown; leverage: unknown } }>)[ACME]
    expect(rec?.p.week).not.toBeNull()
    expect(rec?.p.leverage).not.toBeNull()
    expect(rec && rec.at > rec.weekAt).toBe(true)
    expect(typeof rec?.weekAsOf).toBe('string')
    const ui = await $.ui.mount({ plugin: 'mm-bridge', surface: 'desktop', component: 'Pane', requestId: 'mm-queue', props: PANE })
    // (0.7.5) the week and the leverage are behind the Tracking part's More
    await openTrack(ui, true)
    const shown = await lines(ui)
    expect(shown).toContain(NUMBERS[0])
    expect(shown).toContain(LEVERAGE)
    await ui.unmount()
    // 30 minutes after the week was read, the next sync asks for it again
    for (let i = 0; i < 12; i++) await w.clock.advance(60_000)
    expect(periodsAsked(w).slice(asked.length)).toContain('today,week')
  })

  test('two projects, one with its week due: two calls, the week asked for that one alone', async ($, on) => {
    const w = world(on, { skillMap: skillsOk, clientTime: timeOk(), threads: [thread('local_b', 'Staffing plan', 3)], store: { 'mm.links': { [ACME]: SELF, [BOLT]: 'local_b' }, 'mm.time': { [ACME]: { at: NOW - 60_000, weekAt: NOW - 60_000, asOf: '', p: clientTimeBody(true).projects[0] } } } })
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    const reads = w.fetched.filter(u => u.includes('/client-time'))
    expect(reads.length).toBe(2)
    expect(reads.map(u => param(u, 'periods'))).toEqual(['today,week', 'today'])
    expect(idsAsked(reads[0])).toEqual(new Set([BOLT]))
    expect(idsAsked(reads[1])).toEqual(new Set([ACME]))
  })

  test('a week never read (null) is not loaded: no This week line, never zeros', async ($, on) => {
    const w = world(on, { terminal: true, skillMap: skillsOk, clientTime: () => ({ status: 200, body: clientTimeBody(true, { week: null, leverage: null }) }) })
    await $.session.start({ cwd: '/work', surface: 'terminal', isInteractive: true })
    await skill($, 'acme-roofing-project')
    await w.clock.advance(100)
    const ui = await $.ui.mount({ plugin: 'mm-bridge', surface: 'terminal', component: 'Pane', requestId: 'mm-queue', props: PANE })
    // (0.7.5) opened, More too: where the week would be
    await openTrack(ui, true)
    const shown = await lines(ui)
    expect(shown).toContain(TODAY_LINE)
    expect(shown.some(l => l.startsWith('This week'))).toBe(false)
    expect(shown.some(l => l.startsWith('Leverage'))).toBe(false)
    await ui.unmount()
  })

  test('the thread that polls reads at most 15 projects: threads active in the last 2 days first, then up to 7 days', LONG, async ($, on) => {
    const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`
    const current: Record<string, unknown> = {}
    // ten active in the last 2 days, ten 3 to 5 days ago, two 8 days ago (too old)
    for (let n = 0; n < 10; n++) current[`cli:hot${n}`] = { pid: id(n), how: 'skill', at: NOW - (n + 1) * HOUR }
    for (let n = 10; n < 20; n++) current[`cli:warm${n}`] = { pid: id(n), how: 'skill', at: NOW - 3 * 24 * HOUR - (n - 10) * 5 * HOUR }
    for (let n = 20; n < 22; n++) current[`cli:old${n}`] = { pid: id(n), how: 'skill', at: NOW - 8 * 24 * HOUR }
    const w = world(on, { skillMap: skillsOk, clientTime: timeOk(), store: { 'mm.current': current } })
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    const reads = w.fetched.filter(u => u.includes('/client-time'))
    expect(reads.length).toBe(1)
    expect(idsAsked(reads[0])).toEqual(new Set([...Array.from({ length: 10 }, (_, n) => id(n)), id(10), id(11), id(12), id(13), id(14)]))
  })
})

describe('0.6.0: the Tracking part, as the spec words it', () => {
  const tracked = (on: On, canSee: boolean, over: WorldOptions = {}) =>
    world(on, {
      skillMap: skillsOk,
      clientTime: timeOk(canSee),
      threads: [thread('local_pat', 'Pat on Acme', 1)],
      store: { 'mm.links': { [ACME]: SELF }, 'mm.threads': { 'cli-pat': { app: 'local_pat', at: NOW } }, 'mm.current': { [SELF]: { pid: ACME, how: 'skill', at: NOW - 60_000, task: TASK } } },
      ...over,
    })

  for (const surface of ['desktop', 'terminal'] as const) {
    test(`the whole of it, with leverage for a viewer who may see it (${surface})`, async ($, on) => {
      const w = tracked(on, true)
      await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
      await w.clock.advance(4_000)
      const ui = await $.ui.mount({ plugin: 'mm-bridge', surface, component: 'Pane', requestId: 'mm-queue', props: PANE })
      // (0.7.5) at the bottom of the pane, opened and its More opened; the pane's one clock under it
      await openTrack(ui, true)
      const drawn = await tree(ui)
      expect(trackPart(drawn)).toEqual(TRACKED(TASK))
      expect(drawn.at(-1)).toBe(`(dim) Updated ${localClock(NOW)}`)
      // Pat's thread is on this computer: its row is a button that opens it
      expect((await buttons(ui)).some(([key, label]) => key.startsWith('mm-track-open:') && label === PAT_ROW)).toBe(true)
      await ui.unmount()
    })
  }

  test('a viewer who may not see leverage: no leverage line', async ($, on) => {
    const w = tracked(on, false)
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    const ui = await pane($)
    // (0.7.5) opened, More too: the further numbers and the note, with no leverage between them
    await openTrack(ui, true)
    const all = await lines(ui)
    expect(all.some(l => l.startsWith('Leverage'))).toBe(false)
    expect(trackPart(await tree(ui))).toEqual(TRACKED(TASK, false))
    await ui.unmount()
  })

  test('leverage with no ratio: its note', async ($, on) => {
    const w = tracked(on, true, { clientTime: () => ({ status: 200, body: clientTimeBody(true, { leverage: { ratio: null, build_hours: 0, actual_hours: 0, window: 'last 20 business days', note: 'No quoted hours in the last 20 business days.' } }) }) })
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    const ui = await pane($)
    // (0.7.5) behind the Tracking part's More
    await openTrack(ui, true)
    expect(await lines(ui)).toContain('Leverage: No quoted hours in the last 20 business days.')
    await ui.unmount()
  })

  test('nothing tracked yet today, and this thread not in the numbers yet', async ($, on) => {
    const zero = { client_minutes: 0, by_source: { claude_code: 0, timer: 0, browser: 0, meeting: 0 }, thread_minutes: 0, parallel: null, jarvis_minutes: 0, people: [], tasks: [] }
    const w = tracked(on, true, { clientTime: () => ({ status: 200, body: clientTimeBody(true, { today: zero, week: zero, threads: [], leverage: null }) }) })
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    const ui = await pane($)
    // (0.7.5) its one line says this thread is not counted yet; opened (More too), the plain numbers at zero
    await openTrack(ui, true)
    expect(trackPart(await tree(ui))).toEqual([
      `[⏱ This thread: Acme Roofing · ${TASK} · not counted yet  ▾]`,
      'Today: 0.0 h of your time · 0.0 h of thread time',
      '(dim) Nothing tracked to Acme Roofing yet today.',
      '[More  ▾]',
      'This week: 0.0 h of your time · 0.0 h of thread time',
      'Jarvis: 0.0 h today · 0.0 h this week',
      `(dim) ${NOTE_LINE}`,
    ])
    await ui.unmount()
  })

  test('a read that failed after one that worked: the last numbers, marked', LONG, async ($, on) => {
    let fail = false
    const w = tracked(on, true, { clientTime: () => (fail ? { status: 500, body: { error: 'boom' } } : { status: 200, body: clientTimeBody(true) }) })
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    fail = true
    for (let i = 0; i < 6; i++) await w.clock.advance(60_000)
    const ui = await pane($)
    // (0.7.5) opened: the last numbers, and the line that says they are from the last read that worked
    await openTrack(ui)
    const all = await lines(ui)
    expect(all).toContain(`Could not refresh; these numbers are from ${localClock(NOW)}.`)
    expect(await trackHead(ui)).toBe(`${HEAD(TASK)}  ▾`)
    expect(all).toContain(TODAY_LINE)
    await ui.unmount()
  })

  for (const canSee of [true, false]) {
    test(`[render proof] the pane as drawn on the desktop, can_see_leverage ${canSee}`, async ($, on) => {
      const w = tracked(on, canSee)
      await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
      await w.clock.advance(4_000)
      const ui = await pane($)
      // (0.7.5) the Tracking part opened, More too
      await openTrack(ui, true)
      const drawn = await tree(ui)
      ;(globalThis as unknown as { console?: { log: (s: string) => void } }).console?.log(`RENDER-PROOF can_see_leverage=${canSee}\n${drawn.join('\n')}\nEND-RENDER-PROOF`)
      expect(drawn.includes(LEVERAGE)).toBe(canSee)
      expect(drawn.includes(`[${PAT_ROW}]`)).toBe(true)
      await ui.unmount()
    })
  }
})

describe('0.6.0: the status line and the band say whether the thread is counted', () => {
  test('the status line in each state', async ($, on) => {
    const w = world(on, { skillMap: skillsOk, clientTime: timeOk() })
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    const last = () => String(w.statuses.at(-1) ?? '')
    expect(last()).not.toContain('⏱')
    await person($, 'look at this')
    await person($, 'and this')
    await w.clock.advance(100)
    expect(last()).toBe('MM: 3 need you · 0 pinned  ⏱ Not tracked to a client yet')
    await skill($, 'acme-roofing-project')
    await w.clock.advance(2_000)
    expect(last()).toBe('MM: 3 need you · 1 pinned  ⏱ Tracking to Acme Roofing')
    await w.clock.advance(15_000)
    expect(last()).toBe('MM: 3 need you · 1 pinned  ⏱ Acme Roofing · this thread 1h 23m today')
    await $.tool.call({ tool: 'Bash', command: `node ~/.claude/mm-hooks/worklog-hook.js --task "${TASK}"` } as never)
    await w.clock.advance(100)
    expect(last()).toBe(`MM: 3 need you · 1 pinned  ⏱ Acme Roofing · ${TASK} · this thread 1h 23m today`)
    await mm($, 'unlink')
    await w.clock.advance(100)
    expect(last()).toBe('MM: 3 need you · 1 pinned  ⏱ Not tracked to a client yet')
  })

  const nudged = async ($: Engine, on: On, title = 'Acme Roofing nurture copy') => {
    const w = world(on, { skillMap: skillsOk, self: thread(SELF, title, 0) })
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    return w
  }
  const band = ($: Engine) => $.ui.mount({ plugin: 'mm-bridge', surface: 'desktop', component: 'AbovePrompt', props: BAND_PROPS })

  test('after the person\'s second prompt (marker kickoffs and the app\'s wrapped prompts do not count), with its offers', async ($, on) => {
    const w = await nudged($, on)
    await person($, 'first')
    await $.prompt.submit({ text: 'Task (from the session that started this one):\nCheck the roof quote', wait: false, origin: { kind: 'auto-continuation' } } as never)
    await w.clock.advance(100)
    let b = await band($)
    expect(await lines(b)).not.toContain('This thread is not tracked to a client yet.')
    await b.unmount()
    await person($, 'second')
    await w.clock.advance(100)
    b = await band($)
    expect(await lines(b)).toContain('This thread is not tracked to a client yet.')
    expect((await buttons(b)).slice(-3)).toEqual([[`mm-track:${ACME}`, 'Track to Acme Roofing'], ['mm-track-internal', 'Massmarket internal'], ['mm-track-none', 'Not client work']])
    await b.unmount()
  })

  test('Track to <Client>: the thread is the client\'s, its pane opens, and Claude gets the verbatim note', async ($, on) => {
    const w = await nudged($, on)
    await person($, 'first')
    await person($, 'second')
    await w.clock.advance(100)
    const b = await band($)
    await b.press({ key: `mm-track:${ACME}` })
    await b.unmount()
    await w.clock.advance(2_000)
    expect((w.stored['mm.current'] as Record<string, unknown>)[SELF]).toMatchObject({ pid: ACME, how: 'press' })
    expect(w.stored['mm.links']).toEqual({ [ACME]: SELF })
    expect(w.opened.at(-1)).toEqual({ id: 'mm-queue', title: 'Acme Roofing' })
    expect(w.appended.map(a => (JSON.parse(a) as { content: Array<{ text: string }> }).content[0]?.text)).toEqual([
      '[mm-bridge] The person marked this thread as Acme Roofing\'s work. Before your next step, load the acme-roofing-project skill with the Skill tool so the time tracker counts this thread\'s time to Acme Roofing.',
    ])
    // the band's line is gone: the thread is tracked
    const after = await band($)
    expect(await lines(after)).not.toContain('This thread is not tracked to a client yet.')
    await after.unmount()
    expect(w.prompts.length).toBe(2)
  })

  test('Massmarket internal: internal ops, and its verbatim note', async ($, on) => {
    const w = await nudged($, on, 'Fix the tracker')
    await person($, 'first')
    await person($, 'second')
    await w.clock.advance(100)
    const b = await band($)
    expect((await buttons(b)).map(([key]) => key).filter(key => key.startsWith('mm-track'))).toEqual(['mm-track-internal', 'mm-track-none'])
    await b.press({ key: 'mm-track-internal' })
    await b.unmount()
    await w.clock.advance(100)
    expect((w.stored['mm.current'] as Record<string, unknown>)[SELF]).toMatchObject({ pid: INTERNAL, how: 'press' })
    expect(w.stored['mm.links']).toEqual({})
    expect(w.appended.map(a => (JSON.parse(a) as { content: Array<{ text: string }> }).content[0]?.text)).toEqual([
      '[mm-bridge] The person marked this thread as Massmarket internal work. Before your next step, load the massmarket-internal-ops skill with the Skill tool so the time tracker counts it.',
    ])
    expect(w.opened.at(-1)).toEqual({ id: 'mm-queue', title: 'Massmarket internal' })
  })

  test('Not client work: no band line and no status for the rest of the session, and no note', async ($, on) => {
    const w = await nudged($, on, 'Personal errands')
    await person($, 'first')
    await person($, 'second')
    await w.clock.advance(100)
    const b = await band($)
    await b.press({ key: 'mm-track-none' })
    await b.unmount()
    await person($, 'third')
    await w.clock.advance(100)
    const again = await band($)
    expect(await lines(again)).not.toContain('This thread is not tracked to a client yet.')
    await again.unmount()
    expect(String(w.statuses.at(-1) ?? '')).not.toContain('⏱')
    expect(w.appended).toEqual([])
    expect(w.stored['mm.current']).toBeUndefined()
  })
})

describe('0.7.0: the pane names the line the work counts toward', () => {
  test('the client-time read asks for the lines (with=lines)', LONG, async ($, on) => {
    const w = linedWorld(on, linesOk({ line: ON_LINE }))
    await started($, w)
    const reads = w.fetched.filter(u => u.includes('/client-time'))
    expect(reads.length).toBeGreaterThan(0)
    expect(reads.every(u => u.endsWith('&with=lines'))).toBe(true)
    expect(onlyReads(w)).toBe(true)
  })

  test('an OW without lines yet: the pane, the status line and the band exactly as 0.6.0 drew them, and no note', LONG, async ($, on) => {
    const w = linedWorld(on, timeOk(true))
    await started($, w)
    const ui = await pane($)
    // (0.7.5) "as 0.6.0 drew them" is now: the Tracking part every project with no lines gets (0.6.0's tests above), opened with More
    await openTrack(ui, true)
    expect(trackPart(await tree(ui))).toEqual(TRACKED(TASK))
    const all = await lines(ui)
    expect(all.some(l => l.startsWith('Counts toward') || l.startsWith('Proposed') || l === 'Lines today')).toBe(false)
    await ui.unmount()
    expect(lastStatus(w)).toBe(`MM: 3 need you · 1 pinned  ⏱ Acme Roofing · ${TASK} · this thread 1h 23m today`)
    expect(lineButtons((await bandLines($)).buttons)).toEqual([])
    expect(notes(w)).toEqual([])
  })

  test('[render proof] (a) on a line with an estimate, as a PM: the line, the tasks\' lines, Lines today and the status line', async ($, on) => {
    const w = linedWorld(on, linesOk({ line: ON_LINE, proposals: [PROPOSAL] }))
    await started($, w)
    const ui = await pane($)
    // (0.7.5) the Tracking part at the bottom, opened: its one line, the line it counts toward, today, the one time list
    await openTrack(ui)
    const drawn = await tree(ui)
    proof('(a) on_line with estimate, PM', drawn)
    proof('(a) status line', [lastStatus(w)])
    expect(trackPart(drawn)).toEqual([
      `[${HEAD(TASK)}  ▾]`,
      'Counts toward: Phase 1 nurture sequence · est 12 h · 1h 04m today',
      TODAY_LINE,
      `${TASK} · 1h 04m · Builder → Phase 1 nurture sequence (this thread)`,
      '[f779a7a0 Fix inbound router · 42m · Pat → Inbound lead router and ass…]',
      'No task declared · 19m · Builder, Pat · 2 threads',
      '**Lines today',
      'Phase 1 nurture sequence · 1h 04m · est 12 h',
      'Inbound lead router and assignment rules · 42m · est 6 h',
      'Support hour bank · 19m · est 10 h',
      'Proposed: Spanish landing page · waiting for yes',
      '[More  ▸]',
    ])
    await ui.unmount()
    expect(lastStatus(w)).toBe(`MM: 3 need you · 1 pinned  ⏱ Acme Roofing · ${TASK} → Phase 1 nurture sequence · this thread 1h 23m today`)
    // on a line: no band, no note
    expect(lineButtons((await bandLines($)).buttons)).toEqual([])
    expect(notes(w)).toEqual([])
  })

  test('[render proof] (b) on a line as a non-PM: no minutes for estimated lines anywhere', LONG, async ($, on) => {
    const w = linedWorld(on, linesOk({ line: ON_LINE, pm: false }))
    await started($, w)
    const ui = await pane($)
    // (0.7.5) the Tracking part at the bottom, opened, More too (where leverage would be)
    await openTrack(ui, true)
    const drawn = await tree(ui)
    proof('(b) on_line, not a PM (minutes null)', drawn)
    expect(trackPart(drawn).slice(0, 10)).toEqual([
      `[${HEAD(TASK)}  ▾]`,
      'Counts toward: Phase 1 nurture sequence · est 12 h',
      TODAY_LINE,
      `${TASK} · 1h 04m · Builder → Phase 1 nurture sequence (this thread)`,
      '[f779a7a0 Fix inbound router · 42m · Pat → Inbound lead router and ass…]',
      'No task declared · 19m · Builder, Pat · 2 threads',
      '**Lines today',
      'Support hour bank · 19m · est 10 h',
      '[More  ▾]',
      NUMBERS[0],
    ])
    expect(drawn.some(l => l.startsWith('Leverage'))).toBe(false)
    await ui.unmount()
  })

  test('[render proof] (c) maybe new scope, three candidates and a bank: the pane, the band, and the one note', LONG, async ($, on) => {
    const w = linedWorld(on, linesOk({ line: NEW_SCOPE }))
    await started($, w)
    const ui = await pane($)
    // (0.7.5) the Tracking part at the bottom, opened
    await openTrack(ui)
    const drawn = await tree(ui)
    proof('(c) maybe_new_scope, 3 candidates + bank: pane', drawn)
    expect(trackPart(drawn).slice(0, 3)).toEqual([`[${HEAD(TASK)}  ▾]`, 'Counts toward: no line yet', TODAY_LINE])
    await ui.unmount()
    const b = await $.ui.mount({ plugin: 'mm-bridge', surface: 'desktop', component: 'AbovePrompt', props: BAND_PROPS })
    const band = await tree(b)
    proof('(c) maybe_new_scope, 3 candidates + bank: band', band)
    expect(band.slice(-7)).toEqual(['Acme Roofing: this doesn\'t match a line on the quote.', '[Website refresh]', '[Inbound lead router and ass…]', '[Phase 1 nurture sequence]', '[New scope]', '[Prepaid hours]', '[Not now]'])
    await b.unmount()
    expect(lastStatus(w)).toBe(`MM: 3 need you · 1 pinned  ⏱ Acme Roofing · ${TASK} · this thread 1h 23m today`)
    expect(notes(w)).toEqual([ASK_NOTE])
    proof('(c) the one note to Claude', notes(w))
  })

  test('[render proof] (d) proposed: the proposed line, waiting for the client', LONG, async ($, on) => {
    const w = linedWorld(on, linesOk({ line: PROPOSED, proposals: [PROPOSAL] }), {}, 'abcdef12 Spanish landing page')
    await started($, w)
    const ui = await pane($)
    // (0.7.5) the Tracking part at the bottom, opened
    await openTrack(ui)
    const drawn = await tree(ui)
    proof('(d) proposed', drawn)
    expect(trackPart(drawn).slice(0, 2)).toEqual([`[${HEAD('abcdef12 Spanish landing page')}  ▾]`, 'Proposed new line: Spanish landing page · waiting for Acme Roofing\'s yes'])
    expect(drawn).toContain('Proposed: Spanish landing page · waiting for yes')
    await ui.unmount()
    expect(lineButtons((await bandLines($)).buttons)).toEqual([])
    expect(notes(w)).toEqual([])
  })

  test('the other signals under the heading: account work in the bank, a fix with no line, no quote', LONG, async ($, on) => {
    let line: Record<string, unknown> = { via: 'bank', line_key: L_BANK, title: 'Support hour bank', line_type: 'bank', estimate_hours: 10, signal: 'account_work', candidates: [], proposal: null }
    let quote: unknown[] | undefined
    const w = linedWorld(on, url => ({ status: 200, body: byPeriods(linesBody({ line, ...(quote ? { lines: quote } : {}) }) as ReturnType<typeof clientTimeBody>, url) }))
    // (0.7.5) the line under the Tracking part's one line, at the bottom of the pane: opened once (the fold holds for the thread)
    const second = async () => {
      const ui = await pane($)
      if ((await trackHead(ui))?.endsWith('▸')) await openTrack(ui)
      const text = trackPart(await tree(ui))[1]
      await ui.unmount()
      return text
    }
    await started($, w)
    expect(await second()).toBe('Counts toward: account work · Support hour bank (hour bank)')
    // the next reads (the syncs every 5 minutes)
    line = { ...line, via: 'none', line_key: null, title: null, line_type: null, signal: 'fix' }
    for (let i = 0; i < 6; i++) await w.clock.advance(60_000)
    expect(await second()).toBe('Counts toward: no line yet (a fix)')
    line = { ...line, signal: 'no_quote' }
    quote = []
    for (let i = 0; i < 6; i++) await w.clock.advance(60_000)
    expect(await second()).toBe('Counts toward: no quote on record for Acme Roofing')
    // none of these asks
    expect(notes(w)).toEqual([])
  })
})

describe('0.7.0: the band asks which line, once per task label, and every press only adds a note', () => {
  test('unmatched: which line, each candidate, New scope, Prepaid hours and Not now', async ($, on) => {
    const w = linedWorld(on, linesOk({ line: UNMATCHED }))
    await started($, w)
    const band = await bandLines($)
    expect(band.lines).toContain('Acme Roofing: which line does this work count toward?')
    expect(lineButtons(band.buttons)).toEqual([
      [`mm-line:${L_SITE}`, 'Website refresh'],
      [`mm-line:${L_ROUTER}`, 'Inbound lead router and ass…'],
      [`mm-line:${L_COPY}`, 'Phase 1 nurture sequence'],
      ['mm-line-new', 'New scope'],
      ['mm-line-bank', 'Prepaid hours'],
      ['mm-line-later', 'Not now'],
    ])
  })

  test('a client with no hour bank (an OW that does not say prepaid hours): no Prepaid hours button, and the note says nothing of them', async ($, on) => {
    const w = linedWorld(on, linesOk({ line: UNMATCHED, lines: QUOTE_LINES.filter(l => l.line_type !== 'bank') }))
    await started($, w)
    expect(lineButtons((await bandLines($)).buttons).map(([key]) => key)).toEqual([`mm-line:${L_SITE}`, `mm-line:${L_ROUTER}`, `mm-line:${L_COPY}`, 'mm-line-new', 'mm-line-later'])
    expect(notes(w)).toHaveLength(1)
    expect(notes(w)[0]).not.toContain('prepaid hours')
    expect(notes(w)[0]).not.toContain('"bank"')
  })

  test('a candidate: its verbatim note, the band gone for this label, no turn started and nothing sent', LONG, async ($, on) => {
    const w = linedWorld(on, linesOk({ line: UNMATCHED }))
    await started($, w)
    const b = await $.ui.mount({ plugin: 'mm-bridge', surface: 'desktop', component: 'AbovePrompt', props: BAND_PROPS })
    await b.press({ key: `mm-line:${L_SITE}` })
    await b.unmount()
    expect(notes(w)).toEqual([
      ASK_NOTE,
      `[mm-bridge] The person says this thread's work counts toward Acme Roofing's line "Website refresh". Before your next step, call the mm tool with "line ${L_SITE}" and do what it returns.`,
    ])
    expect(w.prompts).toEqual([])
    expect(sends(w)).toEqual([])
    expect(w.scopePosts).toEqual([])
    expect(lineButtons((await bandLines($)).buttons)).toEqual([])
    // the syncs after it (OW still says unmatched for this label) ask nothing again
    for (let i = 0; i < 6; i++) await w.clock.advance(60_000)
    expect(lineButtons((await bandLines($)).buttons)).toEqual([])
    expect(notes(w)).toHaveLength(2)
  })

  test('New scope: its verbatim note', async ($, on) => {
    const w = linedWorld(on, linesOk({ line: NEW_SCOPE }))
    await started($, w)
    const b = await $.ui.mount({ plugin: 'mm-bridge', surface: 'desktop', component: 'AbovePrompt', props: BAND_PROPS })
    await b.press({ key: 'mm-line-new' })
    await b.unmount()
    expect(notes(w)).toEqual([
      ASK_NOTE,
      '[mm-bridge] The person says this thread\'s work is new scope for Acme Roofing. Before your next step, write a short title for it (the words the client would see on a quote), one line on why, and your estimate in hours, and decide whether it is urgent (something broken that is costing the client money right now). Then call the mm tool with "propose <title> -- <why> -- <N>h" (add " urgent" when it is) and do what it returns. A fix to something Massmarket built is not new scope: if that is what this is, say so to the person instead.',
    ])
    expect(w.prompts).toEqual([])
    expect(sends(w)).toEqual([])
    expect(w.scopePosts).toEqual([])
    expect(lineButtons((await bandLines($)).buttons)).toEqual([])
  })

  test('Prepaid hours (0.7.0\'s Hour bank, a client with a bank and an OW that does not say): its verbatim note', async ($, on) => {
    const w = linedWorld(on, linesOk({ line: NEW_SCOPE }))
    await started($, w)
    const b = await $.ui.mount({ plugin: 'mm-bridge', surface: 'desktop', component: 'AbovePrompt', props: BAND_PROPS })
    await b.press({ key: 'mm-line-bank' })
    await b.unmount()
    expect(notes(w)).toEqual([ASK_NOTE, '[mm-bridge] The person says this thread\'s work comes out of Acme Roofing\'s prepaid hours. Before your next step, call the mm tool with "bank" and do what it returns.'])
    expect(w.prompts).toEqual([])
    expect(lineButtons((await bandLines($)).buttons)).toEqual([])
  })

  test('Not now: hidden for this label with no note; a new label OW counted as unmatched asks again, once', LONG, async ($, on) => {
    let task = TASK
    const w = linedWorld(on, url => ({ status: 200, body: byPeriods(linesBody({ line: UNMATCHED, threadTask: task }) as ReturnType<typeof clientTimeBody>, url) }))
    await started($, w)
    const b = await $.ui.mount({ plugin: 'mm-bridge', surface: 'desktop', component: 'AbovePrompt', props: BAND_PROPS })
    await b.press({ key: 'mm-line-later' })
    await b.unmount()
    expect(notes(w)).toEqual([ASK_NOTE])
    expect(lineButtons((await bandLines($)).buttons)).toEqual([])
    // the thread declares another task: OW's row still carries the old label, so nothing is asked for the new one yet
    await $.tool.call({ tool: 'Bash', command: 'node ~/.claude/mm-hooks/worklog-hook.js --task "Router copy tweaks"' } as never)
    await w.clock.advance(100)
    expect(lineButtons((await bandLines($)).buttons)).toEqual([])
    expect(notes(w)).toHaveLength(1)
    // once OW counts the new label (still no line): the band and the one note for it
    task = 'Router copy tweaks'
    for (let i = 0; i < 6; i++) await w.clock.advance(60_000)
    expect(lineButtons((await bandLines($)).buttons).map(([key]) => key)).toContain('mm-line-new')
    expect(notes(w)).toHaveLength(2)
    expect(notes(w)[1]).toContain('this thread\'s work ("Router copy tweaks") does not match a line')
    for (let i = 0; i < 6; i++) await w.clock.advance(60_000)
    expect(notes(w)).toHaveLength(2)
  })
})

describe('0.7.0: the thread asks too, once, and only where a person works on a client', () => {
  test('one note per session and task label, however often the pane is drawn', LONG, async ($, on) => {
    const w = linedWorld(on, linesOk({ line: UNMATCHED }))
    await started($, w)
    for (let i = 0; i < 12; i++) await w.clock.advance(60_000)
    await person($, 'keep going')
    await w.clock.advance(100)
    expect(notes(w)).toEqual([ASK_NOTE])
    // the person's own prompt is the only one: the bridge started no turn
    expect(w.prompts.map(p => p.text)).toEqual(['keep going'])
  })

  test('never with MM_UNATTENDED=1', LONG, async ($, on) => {
    const w = linedWorld(on, linesOk({ line: UNMATCHED }), { env: { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', HOME: '/home/someone', MM_UNATTENDED: '1' } })
    await started($, w)
    for (let i = 0; i < 6; i++) await w.clock.advance(60_000)
    expect(w.fetched.some(u => u.includes('/client-time'))).toBe(true)
    expect(notes(w)).toEqual([])
    expect(lineButtons((await bandLines($)).buttons)).toEqual([])
  })

  test('never in a SINGLE-SESSION run', LONG, async ($, on) => {
    const w = linedWorld(on, linesOk({ line: UNMATCHED }))
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await $.prompt.submit({ text: 'SINGLE-SESSION reconcile one client', wait: false, origin: { kind: 'sdk' } })
    for (let i = 0; i < 6; i++) await w.clock.advance(60_000)
    expect(w.fetched.some(u => u.includes('/client-time'))).toBe(true)
    expect(notes(w)).toEqual([])
    expect(lineButtons((await bandLines($)).buttons)).toEqual([])
  })

  test('never for Massmarket\'s own projects', LONG, async ($, on) => {
    const w = world(on, {
      skillMap: skillsOk,
      clientTime: linesOk({ line: UNMATCHED, project: INTERNAL }),
      store: { 'mm.current': { [SELF]: { pid: INTERNAL, how: 'skill', at: NOW - 60_000, task: TASK } } },
    })
    await started($, w)
    for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
    const ui = await pane($)
    // (0.7.5) the Tracking part at the bottom, opened
    await openTrack(ui)
    expect(trackPart(await tree(ui)).slice(0, 2)).toEqual([`[⏱ This thread: Massmarket internal · ${TASK} · 1h 23m today  ▾]`, 'Counts toward: no line yet'])
    await ui.unmount()
    expect(notes(w)).toEqual([])
    expect(lineButtons((await bandLines($)).buttons)).toEqual([])
  })

  test('a run nobody watches (claude -p): nothing read, nothing asked', LONG, async ($, on) => {
    const w = linedWorld(on, linesOk({ line: UNMATCHED }), { terminal: true, env: { CLAUDE_CODE_ENTRYPOINT: 'sdk-cli', HOME: '/home/someone' } })
    await $.session.start({ cwd: '/work', surface: 'terminal', isInteractive: false })
    await w.clock.advance(4_000)
    expect(w.fetched).toEqual([])
    expect(notes(w)).toEqual([])
  })
})

describe('0.7.0: mm line, propose and bank act on the answer, and never send anything to a client', () => {
  const ticketTask = 'f779a7a0 Fix inbound router'

  test('line, in a thread working a ticket: OW links the ticket to the line (Claude\'s call)', async ($, on) => {
    const w = linedWorld(on, linesOk({ line: UNMATCHED, threadTask: ticketTask }), { scopeLink: body => ({ status: 200, body: { ok: true, changed: true, line_key: body.line_key, ticket_id: 'f779a7a0-0000-4000-8000-000000000000', ticket_title: 'Fix inbound router', link_source: 'member' } }) }, ticketTask)
    await started($, w)
    expect(lineButtons((await bandLines($)).buttons).length).toBeGreaterThan(0)
    const said = await tool($, `line ${L_SITE}`)
    expect(said).toBe('Linked ticket f779a7a0 to Website refresh; its time counts there now.')
    expect(w.scopePosts).toEqual([{
      url: 'https://onboarding-wizard.massmarket.ai/api/ext/scope-line/link',
      method: 'POST',
      headers: { Authorization: 'Bearer fixture-token-not-a-real-one', 'X-MM-Client': `mm-bridge/${VERSION}`, 'Content-Type': 'application/json' },
      body: { line_key: L_SITE, ticket_id: 'f779a7a0', link_source: 'member' },
    }])
    expect(said).not.toContain('fixture-token')
    // the band for this label is answered
    expect(lineButtons((await bandLines($)).buttons)).toEqual([])
    expect(sends(w)).toEqual([])
  })

  test('line on a ticket another line holds (409): OW\'s words and how to move it; "move" moves it', async ($, on) => {
    const w = linedWorld(on, linesOk({ line: ON_LINE, threadTask: ticketTask }), {
      scopeLink: body => (body.move === true ? { status: 200, body: { ok: true, changed: true, line_key: body.line_key, ticket_id: 'x', ticket_title: 'Fix inbound router', link_source: 'member', moved_from: L_COPY } } : { status: 409, body: { ok: false, error: 'ticket is on another line' } }),
    }, ticketTask)
    await started($, w)
    expect(await tool($, `line ${L_SITE}`)).toBe(`Ticket f779a7a0 is on another line (the Onboarding Wizard said: ticket is on another line). To move it to Website refresh, call the mm tool with "line ${L_SITE} move".`)
    expect(await tool($, `line ${L_SITE} move`)).toBe('Linked ticket f779a7a0 to Website refresh; its time counts there now.')
    expect(w.scopePosts.map(p => p.body)).toEqual([
      { line_key: L_SITE, ticket_id: 'f779a7a0', link_source: 'member' },
      { line_key: L_SITE, ticket_id: 'f779a7a0', move: true, link_source: 'member' },
    ])
  })

  test('line, in a thread with no ticket: the command that declares the line (and PowerShell\'s on Windows); nothing posted', LONG, async ($, on) => {
    const w = linedWorld(on, linesOk({ line: UNMATCHED }))
    await started($, w)
    expect(await tool($, `line ${L_SITE}`)).toBe(`Run this to count this thread's work to Website refresh from now on: node ~/.claude/mm-hooks/worklog-hook.js --task "${L_SITE} ${TASK}"`)
    expect(w.scopePosts).toEqual([])
    expect(lineButtons((await bandLines($)).buttons)).toEqual([])
  })

  test('line on Windows: PowerShell\'s form too', async ($, on) => {
    const w = linedWorld(on, linesOk({ line: UNMATCHED }), { env: { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', HOME: '/home/someone', OS: 'Windows_NT' } }, `${L_COPY} ${TASK}`)
    await started($, w)
    expect(await mm($, `line ${L_SITE}`)).toBe(
      `Run this to count this thread's work to Website refresh from now on: node ~/.claude/mm-hooks/worklog-hook.js --task "${L_SITE} ${TASK}" (Windows PowerShell: node "$env:USERPROFILE\\.claude\\mm-hooks\\worklog-hook.js" --task "${L_SITE} ${TASK}")`,
    )
  })

  test('line: a key that is not the client\'s, an OW without lines, a refusal, and a thread with no client', async ($, on) => {
    const w = linedWorld(on, linesOk({ line: ON_LINE, threadTask: ticketTask }), { scopeLink: () => ({ status: 500, body: { error: 'boom' } }) }, ticketTask)
    await started($, w)
    expect(await tool($, 'line L-99999999')).toBe(`L-99999999 is not one of Acme Roofing's lines. Its lines: ${L_COPY} (Phase 1 nurture sequence), ${L_ROUTER} (Inbound lead router and assignment rules), ${L_SITE} (Website refresh), ${L_BANK} (Support hour bank).`)
    expect(await tool($, 'line')).toContain('That is not one of Acme Roofing\'s lines.')
    expect(await tool($, `line ${L_SITE}`)).toBe('Couldn\'t link ticket f779a7a0 to Website refresh: boom (HTTP 500).')
    await mm($, 'unlink')
    expect(await tool($, `line ${L_SITE}`)).toBe('This thread is not tracked to a client yet: load the client\'s project skill first, then try again.')
  })

  test('line with an OW that does not list lines yet: nothing changes', async ($, on) => {
    const w = linedWorld(on, timeOk(true))
    await started($, w)
    expect(await tool($, `line ${L_SITE}`)).toBe('The Onboarding Wizard does not list Acme Roofing\'s quote lines yet, so nothing was changed.')
    expect(await tool($, 'bank')).toBe('The Onboarding Wizard does not list Acme Roofing\'s quote lines yet, so nothing was changed.')
    expect(w.scopePosts).toEqual([])
  })

  test('propose: a new proposal, one already there, and a refusal', async ($, on) => {
    let existing = false
    let refuse = false
    const w = linedWorld(on, linesOk({ line: NEW_SCOPE }), {
      scopeProposal: body => (refuse ? { status: 500, body: { error: 'boom' } } : { status: 200, body: { ok: true, ticket_id: 'abcdef12-0000-4000-8000-000000000000', ticket_id8: 'abcdef12', title: body.title, existing } }),
    })
    await started($, w)
    expect(await tool($, 'propose Spanish landing page -- the client asked for a Spanish version on the call')).toBe(
      'Proposed "Spanish landing page" for Acme Roofing (ticket abcdef12). Run this so the work counts to the proposal: node ~/.claude/mm-hooks/worklog-hook.js --task "abcdef12 Spanish landing page"',
    )
    expect(w.scopePosts[0]).toEqual({
      url: 'https://onboarding-wizard.massmarket.ai/api/ext/scope-proposal',
      method: 'POST',
      headers: { Authorization: 'Bearer fixture-token-not-a-real-one', 'X-MM-Client': `mm-bridge/${VERSION}`, 'Content-Type': 'application/json' },
      body: { project_id: ACME, title: 'Spanish landing page', why: 'the client asked for a Spanish version on the call', session_id: SELF_CLI },
    })
    expect(lineButtons((await bandLines($)).buttons)).toEqual([])
    existing = true
    expect(await mm($, 'propose Spanish landing page')).toBe(
      'Already proposed "Spanish landing page" for Acme Roofing (ticket abcdef12). Run this so the work counts to the proposal: node ~/.claude/mm-hooks/worklog-hook.js --task "abcdef12 Spanish landing page"',
    )
    expect(w.scopePosts[1]?.body).toEqual({ project_id: ACME, title: 'Spanish landing page', why: '', session_id: SELF_CLI })
    refuse = true
    expect(await tool($, 'propose Spanish landing page -- why')).toBe('Couldn\'t propose new scope for Acme Roofing: boom (HTTP 500).')
    expect(await tool($, 'propose')).toBe('Give the new scope a title: mm propose <title> -- <why> -- <N>h (the words the client would see on a quote, one line on why, then your estimate in hours; add " urgent" when it is).')
    expect(sends(w)).toEqual([])
    expect(w.prompts).toEqual([])
  })

  test('bank: the client\'s hour bank as line does; a client with none is told so', async ($, on) => {
    const w = linedWorld(on, linesOk({ line: NEW_SCOPE }))
    await started($, w)
    expect(await mm($, 'bank')).toBe(`Run this to count this thread's work to Support hour bank from now on: node ~/.claude/mm-hooks/worklog-hook.js --task "${L_BANK} ${TASK}"`)
  })

  test('bank, for a client with no hour bank', LONG, async ($, on) => {
    const w = linedWorld(on, linesOk({ line: NEW_SCOPE, lines: QUOTE_LINES.filter(l => l.line_type !== 'bank') }))
    await started($, w)
    expect(await tool($, 'bank')).toBe('Acme Roofing has no hour bank on record; ask the person which line, or propose new scope.')
  })

  test('bank, in a thread working a ticket: the ticket goes to the bank line', async ($, on) => {
    const w = linedWorld(on, linesOk({ line: NEW_SCOPE, threadTask: ticketTask }), { scopeLink: body => ({ status: 200, body: { ok: true, changed: true, line_key: body.line_key } }) }, ticketTask)
    await started($, w)
    expect(await tool($, 'bank')).toBe('Linked ticket f779a7a0 to Support hour bank; its time counts there now.')
    expect(w.scopePosts.map(p => p.body)).toEqual([{ line_key: L_BANK, ticket_id: 'f779a7a0', link_source: 'member' }])
  })
})

describe('0.7.1: mm propose sends the estimate and urgent, and says whether to carry on or pause', () => {
  test('tell_and_go: the estimate goes to OW; carry on, the next reply tells the client, billed at the estimate', async ($, on) => {
    const w = linedWorld(on, settledOk({ prepaid_hours_left: null, always_ask: false, small_limit_hours: 2 }, { line: NEW_SCOPE }), {
      scopeProposal: proposalOk(() => ({ mode: 'tell_and_go', settle: 'next_invoice', reason: 'small', estimate_hours: 1.5 })),
    })
    await started($, w)
    expect(await tool($, `propose Spanish landing page -- ${WHY} -- 1.5h`)).toBe(
      `Recorded "Spanish landing page" as new scope for Acme Roofing (ticket abcdef12). It's small (about 1.5 h), so carry on: the next reply tells Acme Roofing, and it goes on the next invoice at about 1.5 h. Run this so the work counts to it: ${RUN_SPANISH}`,
    )
    expect(w.scopePosts).toEqual([{
      url: 'https://onboarding-wizard.massmarket.ai/api/ext/scope-proposal',
      method: 'POST',
      headers: { Authorization: 'Bearer fixture-token-not-a-real-one', 'X-MM-Client': `mm-bridge/${VERSION}`, 'Content-Type': 'application/json' },
      body: { project_id: ACME, title: 'Spanish landing page', why: WHY, estimate_hours: 1.5, session_id: SELF_CLI },
    }])
    // the band for this label is answered; no turn, nothing to a client
    expect(lineButtons((await bandLines($)).buttons)).toEqual([])
    expect(sends(w)).toEqual([])
    expect(w.prompts).toEqual([])
  })

  test('each mode and reason as OW answers it, with urgent sent when Claude says so', async ($, on) => {
    let how: Record<string, unknown> = {}
    let existing = false
    const w = linedWorld(on, settledOk({ prepaid_hours_left: 4, always_ask: false, small_limit_hours: 2 }, { line: NEW_SCOPE }), { scopeProposal: proposalOk(() => how, () => existing) })
    await started($, w)
    const head = 'Recorded "Spanish landing page" as new scope for Acme Roofing (ticket abcdef12).'
    const spent = `Run this so any time already spent counts to it: ${RUN_SPANISH}`
    const counts = `Run this so the work counts to it: ${RUN_SPANISH}`
    const cases: Array<[string, Record<string, unknown>, Record<string, unknown>, string]> = [
      [`-- ${WHY} -- 1.5 h`, { mode: 'tell_and_go', settle: 'prepaid_hours', reason: 'small', estimate_hours: 1.5 }, { estimate_hours: 1.5 },
        `${head} It's small (about 1.5 h), so carry on: the next reply tells Acme Roofing, and it comes out of their prepaid hours at about 1.5 h. ${counts}`],
      [`-- ${WHY} -- 6 hours`, { mode: 'needs_yes', reason: 'over_limit', estimate_hours: 6 }, { estimate_hours: 6 },
        `${head} At about 6 h it needs Acme Roofing's yes first, so pause the new part: the next reply asks for it. ${spent}`],
      [`-- ${WHY} -- 1h`, { mode: 'needs_yes', reason: 'always_ask', estimate_hours: 1 }, { estimate_hours: 1 },
        `${head} Acme Roofing is set to always ask first, so pause the new part: the next reply asks for it. ${spent}`],
      [`-- ${WHY} -- 1h`, { mode: 'needs_yes', reason: 'small_items_cap', estimate_hours: 1 }, { estimate_hours: 1 },
        `${head} Acme Roofing's small new-scope items since the last invoice already add up to 2 hours, so this one needs their yes first. Pause the new part: the next reply asks for it. ${spent}`],
      [`-- ${WHY}`, { mode: 'needs_yes', reason: 'no_estimate' }, {},
        `${head} Without an estimate it needs Acme Roofing's yes first, so pause the new part: the next reply asks for it. ${spent}`],
      [`-- ${WHY} -- 1.5h urgent`, { mode: 'urgent', settle: 'next_invoice', reason: 'urgent', estimate_hours: 1.5 }, { estimate_hours: 1.5, urgent: true },
        `Recorded "Spanish landing page" as urgent new scope for Acme Roofing (ticket abcdef12). Carry on now: the next reply tells Acme Roofing we're on it, and it goes on the next invoice at about 1.5 h. ${counts}`],
      [`-- ${WHY} -- urgent`, { mode: 'urgent', settle: 'next_invoice', reason: 'urgent' }, { urgent: true },
        `Recorded "Spanish landing page" as urgent new scope for Acme Roofing (ticket abcdef12). Carry on now: the next reply tells Acme Roofing we're on it, and the actual time goes on the next invoice. ${counts}`],
      // the estimate OW gives back is the one said
      [`-- ${WHY} -- 1.4h`, { mode: 'tell_and_go', settle: 'next_invoice', reason: 'small', estimate_hours: 1.5 }, { estimate_hours: 1.4 },
        `${head} It's small (about 1.5 h), so carry on: the next reply tells Acme Roofing, and it goes on the next invoice at about 1.5 h. ${counts}`],
    ]
    for (const [n, [args, answer, sent, text]] of cases.entries()) {
      how = answer
      expect(await (n % 2 ? mm : tool)($, `propose Spanish landing page ${args}`)).toBe(text)
      const why = args.startsWith(`-- ${WHY}`) ? WHY : ''
      expect(w.scopePosts.at(-1)?.body).toEqual({ project_id: ACME, title: 'Spanish landing page', why, ...sent, session_id: SELF_CLI })
    }
    existing = true
    how = { mode: 'tell_and_go', settle: 'next_invoice', reason: 'small', estimate_hours: 1.5 }
    expect(await tool($, `propose Spanish landing page -- ${WHY} -- 1.5h`)).toBe(
      `Already recorded "Spanish landing page" as new scope for Acme Roofing (ticket abcdef12). It's small (about 1.5 h), so carry on: the next reply tells Acme Roofing, and it goes on the next invoice at about 1.5 h. ${counts}`,
    )
    expect(sends(w)).toEqual([])
    expect(w.prompts).toEqual([])
  })

  test('an OW that gives no mode: 0.7.0\'s answer, with the estimate still sent', async ($, on) => {
    const w = linedWorld(on, linesOk({ line: NEW_SCOPE }), { scopeProposal: proposalOk(() => ({})) })
    await started($, w)
    expect(await tool($, `propose Spanish landing page -- ${WHY} -- 2h urgent`)).toBe(
      `Proposed "Spanish landing page" for Acme Roofing (ticket abcdef12). Run this so the work counts to the proposal: ${RUN_SPANISH}`,
    )
    expect(w.scopePosts[0]?.body).toEqual({ project_id: ACME, title: 'Spanish landing page', why: WHY, estimate_hours: 2, urgent: true, session_id: SELF_CLI })
  })

  test('an estimate out of range: nothing recorded, and Claude is told the range', async ($, on) => {
    const w = linedWorld(on, linesOk({ line: NEW_SCOPE }), { scopeProposal: proposalOk(() => ({ mode: 'tell_and_go' })) })
    await started($, w)
    for (const n of ['0.1h', '250 hours']) {
      expect(await tool($, `propose Spanish landing page -- ${WHY} -- ${n}`)).toBe('The estimate is in hours, from 0.25 to 200: mm propose <title> -- <why> -- <N>h (add " urgent" when it is). Nothing was recorded.')
    }
    expect(w.scopePosts).toEqual([])
    // the band is still asking
    expect(lineButtons((await bandLines($)).buttons).length).toBeGreaterThan(0)
  })
})

describe('0.7.1: Prepaid hours on the band, and mm bank', () => {
  test('[render proof] (e) the band with Prepaid hours: the client has prepaid hours left; its press adds only its note', LONG, async ($, on) => {
    const w = linedWorld(on, settledOk({ prepaid_hours_left: 4, always_ask: false, small_limit_hours: 2 }, { line: NEW_SCOPE }))
    await started($, w)
    const b = await $.ui.mount({ plugin: 'mm-bridge', surface: 'desktop', component: 'AbovePrompt', props: BAND_PROPS })
    const band = await tree(b)
    proof('(e) the band with Prepaid hours (4 h left)', band)
    expect(band.slice(-7)).toEqual(['Acme Roofing: this doesn\'t match a line on the quote.', '[Website refresh]', '[Inbound lead router and ass…]', '[Phase 1 nurture sequence]', '[New scope]', '[Prepaid hours]', '[Not now]'])
    await b.press({ key: 'mm-line-bank' })
    await b.unmount()
    expect(notes(w)).toEqual([ASK_NOTE, '[mm-bridge] The person says this thread\'s work comes out of Acme Roofing\'s prepaid hours. Before your next step, call the mm tool with "bank" and do what it returns.'])
    expect(w.prompts).toEqual([])
    expect(sends(w)).toEqual([])
    expect(w.scopePosts).toEqual([])
  })

  test('prepaid hours left and no bank line: Prepaid hours is still offered', async ($, on) => {
    const w = linedWorld(on, settledOk({ prepaid_hours_left: 2 }, { line: UNMATCHED, lines: QUOTE_LINES.filter(l => l.line_type !== 'bank') }))
    await started($, w)
    expect(lineButtons((await bandLines($)).buttons).map(([key]) => key)).toEqual([`mm-line:${L_SITE}`, `mm-line:${L_ROUTER}`, `mm-line:${L_COPY}`, 'mm-line-new', 'mm-line-bank', 'mm-line-later'])
    expect(notes(w)[0]).toContain('or does it come out of their prepaid hours?')
  })

  test('no prepaid hours left: no Prepaid hours, even with a bank line, and the note asks nothing of them', async ($, on) => {
    const w = linedWorld(on, settledOk({ prepaid_hours_left: 0 }, { line: UNMATCHED }))
    await started($, w)
    expect(lineButtons((await bandLines($)).buttons).map(([key]) => key)).toEqual([`mm-line:${L_SITE}`, `mm-line:${L_ROUTER}`, `mm-line:${L_COPY}`, 'mm-line-new', 'mm-line-later'])
    expect(notes(w)).toHaveLength(1)
    expect(notes(w)[0]).not.toContain('prepaid hours')
    expect(notes(w)[0]).not.toContain('"bank"')
  })

  test('prepaid hours null (none to draw on): no Prepaid hours, even with a bank line', async ($, on) => {
    const w = linedWorld(on, settledOk({ prepaid_hours_left: null }, { line: UNMATCHED }))
    await started($, w)
    expect(lineButtons((await bandLines($)).buttons).map(([key]) => key)).not.toContain('mm-line-bank')
    expect(notes(w)[0]).not.toContain('prepaid hours')
  })

  test('mm bank with no prepaid hours left: told so; nothing posted, no command given', async ($, on) => {
    const w = linedWorld(on, settledOk({ prepaid_hours_left: 0 }, { line: NEW_SCOPE, threadTask: 'f779a7a0 Fix inbound router' }), { scopeLink: () => ({ status: 200, body: { ok: true } }) }, 'f779a7a0 Fix inbound router')
    await started($, w)
    expect(await tool($, 'bank')).toBe('Acme Roofing has no prepaid hours left; ask the person which line, or record it as new scope.')
    expect(await mm($, 'bank')).toBe('Acme Roofing has no prepaid hours left; ask the person which line, or record it as new scope.')
    expect(w.scopePosts).toEqual([])
  })

  test('mm bank with prepaid hours left: as 0.7.0, to the bank line', async ($, on) => {
    const w = linedWorld(on, settledOk({ prepaid_hours_left: 4 }, { line: NEW_SCOPE }))
    await started($, w)
    expect(await mm($, 'bank')).toBe(`Run this to count this thread's work to Support hour bank from now on: node ~/.claude/mm-hooks/worklog-hook.js --task "${L_BANK} ${TASK}"`)
  })

  test('[render proof] (f) the band for a client set to always ask first', async ($, on) => {
    const w = linedWorld(on, settledOk({ prepaid_hours_left: 0, always_ask: true, small_limit_hours: 2 }, { line: UNMATCHED }))
    await started($, w)
    const b = await $.ui.mount({ plugin: 'mm-bridge', surface: 'desktop', component: 'AbovePrompt', props: BAND_PROPS })
    const band = await tree(b)
    proof('(f) the band, always ask first (no prepaid hours left)', band)
    expect(band.slice(-6)).toEqual(['Acme Roofing: which line does this work count toward? (Acme Roofing is set to always ask first)', '[Website refresh]', '[Inbound lead router and ass…]', '[Phase 1 nurture sequence]', '[New scope]', '[Not now]'])
    await b.unmount()
  })

  test('[render proof] (f2) always ask first and prepaid hours left, together', async ($, on) => {
    const w = linedWorld(on, settledOk({ prepaid_hours_left: 3, always_ask: true }, { line: NEW_SCOPE }))
    await started($, w)
    const band = (await bandLines($))
    proof('(f2) the band, always ask first with prepaid hours left', [...band.lines, ...lineButtons(band.buttons).map(([, label]) => `[${label}]`)])
    expect(band.lines).toContain('Acme Roofing: this doesn\'t match a line on the quote. (Acme Roofing is set to always ask first)')
    expect(lineButtons(band.buttons).map(([key]) => key)).toContain('mm-line-bank')
  })
})

describe('0.7.1: the pane shows how new scope goes', () => {
  const SPANISH_TASK = 'abcdef12 Spanish landing page'

  test('[render proof] (g) a tell_and_go proposal: told in the next reply, in Tracking and in Lines today', async ($, on) => {
    const w = linedWorld(on, settledOk({ prepaid_hours_left: null, always_ask: false, small_limit_hours: 2 }, { line: PROPOSED, proposals: [{ ...PROPOSAL, mode: 'tell_and_go', estimate_hours: 1.5, reason: 'small' }] }), {}, SPANISH_TASK)
    await started($, w)
    const ui = await pane($)
    // (0.7.5) the Tracking part at the bottom, opened
    await openTrack(ui)
    const drawn = await tree(ui)
    proof('(g) tell_and_go proposal: Tracking + Lines today', drawn)
    expect(trackPart(drawn).slice(0, 2)).toEqual([`[${HEAD(SPANISH_TASK)}  ▾]`, 'New scope: Spanish landing page · Acme Roofing is told in the next reply'])
    const at = drawn.indexOf('**Lines today')
    expect(drawn.slice(at, at + 5)).toEqual([
      '**Lines today',
      'Phase 1 nurture sequence · 1h 04m · est 12 h',
      'Inbound lead router and assignment rules · 42m · est 6 h',
      'Support hour bank · 19m · est 10 h',
      'New scope: Spanish landing page · told in the next reply',
    ])
    expect(drawn.some(l => l.startsWith('Proposed'))).toBe(false)
    await ui.unmount()
    expect(lineButtons((await bandLines($)).buttons)).toEqual([])
    expect(notes(w)).toEqual([])
  })

  test('an urgent proposal reads the same', async ($, on) => {
    const w = linedWorld(on, settledOk({}, { line: PROPOSED, proposals: [{ ...PROPOSAL, mode: 'urgent', reason: 'urgent' }] }), {}, SPANISH_TASK)
    await started($, w)
    const ui = await pane($)
    // (0.7.5) the Tracking part at the bottom, opened: the line under its one line
    await openTrack(ui)
    const drawn = await tree(ui)
    expect(trackPart(drawn)[1]).toBe('New scope: Spanish landing page · Acme Roofing is told in the next reply')
    expect(drawn).toContain('New scope: Spanish landing page · told in the next reply')
    await ui.unmount()
  })

  test('[render proof] (h) a needs_yes proposal: waiting for the client\'s yes, as 0.7.0', async ($, on) => {
    const w = linedWorld(on, settledOk({ prepaid_hours_left: null, always_ask: false, small_limit_hours: 2 }, { line: PROPOSED, proposals: [{ ...PROPOSAL, mode: 'needs_yes', estimate_hours: 6, reason: 'over_limit' }] }), {}, SPANISH_TASK)
    await started($, w)
    const ui = await pane($)
    // (0.7.5) the Tracking part at the bottom, opened
    await openTrack(ui)
    const drawn = await tree(ui)
    proof('(h) needs_yes proposal', drawn)
    expect(trackPart(drawn).slice(0, 2)).toEqual([`[${HEAD(SPANISH_TASK)}  ▾]`, 'Proposed new line: Spanish landing page · waiting for Acme Roofing\'s yes'])
    expect(drawn).toContain('Proposed: Spanish landing page · waiting for yes')
    expect(drawn.some(l => l.startsWith('New scope:'))).toBe(false)
    await ui.unmount()
  })

  test('[render proof] (i) a told, unbilled line: new scope, next invoice', async ($, on) => {
    const lines = QUOTE_LINES.map(l => (l.line_key === L_COPY ? { ...l, told: true, billed: false } : l.line_key === L_ROUTER ? { ...l, told: true, billed: true } : l))
    const w = linedWorld(on, settledOk({ prepaid_hours_left: 4, always_ask: false, small_limit_hours: 2 }, { line: ON_LINE, lines }))
    await started($, w)
    const ui = await pane($)
    // (0.7.5) Lines today is in the Tracking part, opened
    await openTrack(ui)
    const drawn = await tree(ui)
    proof('(i) told, unbilled line in Lines today', drawn)
    const at = drawn.indexOf('**Lines today')
    expect(drawn.slice(at, at + 4)).toEqual([
      '**Lines today',
      'Phase 1 nurture sequence · 1h 04m · est 12 h · new scope, next invoice',
      'Inbound lead router and assignment rules · 42m · est 6 h',
      'Support hour bank · 19m · est 10 h',
    ])
    await ui.unmount()
  })
})

// (0.7.5) The side panel redesign. Rob, 2026-10-27: "Yes, redesign the side panel the way you laid out: queue first, one
// merged time list, plain numbers." Needs you now counts what needs the viewer now; the internal queue is its own part
// under it, and the founder's clients listed only by tickets nobody dated are a closed group in the line of groups.
describe('(0.7.5) the pane: Needs you now, then Your build queue, then the groups on one line', () => {
  const OPS = 'e6deffc3-2713-4def-a11d-b75a1efba9c1'
  const tid = (n: number) => `${String(n).padStart(8, '0')}-0000-4000-8000-000000000000`
  const qt = (n: number): FeedQueueTicket => ({
    ticket_id: tid(n), project_id: OPS, project_name: 'Massmarket AI', title: `Ticket ${n}`, severity: 'high', internal: true, assignee_email: ME,
    queue_tier: 'now', queue_rank: n, queue_reason: `reason ${n}`,
  })
  const undated = (n: number): FeedTicket => ({ ticket_id: tid(100 + n), project_id: BOLT, project_name: 'Bolt Staffing (Sam)', title: `Undated ${n}`, due_at: null, due_source: null, assignee_email: ME })
  /** The founder: Cedar's task due at 4 PM, his internal queue (40 in all, 4 listed), and two undated tickets on Bolt. */
  const founder = (): Feed => {
    const base = feed()
    return { ...base, role: 'founder', mail: [], drafts: [], tickets: { ...base.tickets, internal_queue: [qt(1), qt(2), qt(3), qt(4)], undated: [undated(1), undated(2)] }, summary: { internal_queue_total: 40 } }
  }

  test('the header and the status line count what needs you now: not the internal queue, not the clients with no due date', async ($, on) => {
    const w = world(on, { feed: founder(), threads: [] })
    expect(await mm($, '')).toMatch(/^1 client need you; /)
    expect(String(w.statuses.at(-1) ?? '')).toMatch(/^MM: 1 need you · \d+ pinned/)
    const ui = await pane($)
    const drawn = await lines(ui)
    expect(drawn.slice(0, 2)).toEqual(['Needs you (1)', `1. ${CEDAR_FRESH}`])
    // the queue in its own part, the top 3 by rank, then how many more: no thread is linked to it here
    expect(drawn.slice(drawn.indexOf('Your build queue · 40'))).toEqual(['Your build queue · 40', ' 1. Ticket 1', ' 2. Ticket 2', ' 3. Ticket 3', ' + 37 more in the queue', UPDATED])
    expect((await buttons(ui)).filter(([k]) => k.startsWith('mm-fold:') || k === 'mm-build-open')).toEqual([['mm-fold:undated', 'No due date (1)']])
    // closed until pressed; then Bolt's row, numbered on from the list's, with what its first line does not say
    expect(drawn.some(l => l.includes('Bolt Staffing'))).toBe(false)
    await ui.press({ key: 'mm-fold:undated' })
    const open = await lines(ui)
    // (0.7.11, Rob 10-30) Bolt's only items are undated tickets and nothing came from Bolt in six weeks: its row stays,
    // says so, and offers no Start (until 0.7.11 it offered Start thread); (0.7.12) its line says `no due date` where the
    // clock would be (until 0.7.12: '2. 🟡 Bolt Staffing · task · no thread')
    expect(open.slice(open.indexOf('No due date (1)'))).toEqual(['No due date (1)', '2. 🟡 Bolt Staffing · task · no due date · no thread', '2 tasks with no date · nothing from them in 6 weeks', UPDATED])
    expect(await buttonsOf(ui, BOLT)).toEqual(['Drafts'])
    expect(sends(w)).toEqual([])
    await ui.unmount()
  })

  test('linked to another thread: the part says so, and its Open thread opens that thread and sends nothing', async ($, on) => {
    const w = world(on, { feed: founder(), threads: [thread('local_ops', 'Massmarket ops', 1)], store: { 'mm.links': { [OPS]: 'local_ops' } } })
    await mm($, '')
    const ui = await pane($)
    const drawn = await lines(ui)
    expect(drawn.slice(drawn.indexOf('Your build queue · 40'), drawn.indexOf('Your build queue · 40') + 5)).toEqual(['Your build queue · 40', ' 1. Ticket 1', ' 2. Ticket 2', ' 3. Ticket 3', ' + 37 more in your Massmarket AI thread'])
    expect((await buttons(ui)).find(([k]) => k === 'mm-build-open')).toEqual(['mm-build-open', 'Open thread'])
    w.toasts.length = 0
    await ui.press({ key: 'mm-build-open' })
    expect(w.toasts.length).toBe(1)
    expect(w.toasts[0]).toContain('Massmarket')
    expect(sends(w)).toEqual([])
    expect(w.prompts).toEqual([])
    await ui.unmount()
  })
})
