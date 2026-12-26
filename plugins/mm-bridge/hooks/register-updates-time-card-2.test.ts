// The bridge against a pretend desktop app, feed and store. This file tests a client's thread updated by itself
// (0.5.11), time tracking and quote lines (0.6.0 to 0.7.1), one thread per client, profile switches and pins (0.7.5 to
// 0.7.23), and the reply-package card, Team now and top-level threads (0.7.26 to 0.7.44).
//
// Moved here from register.test.ts on 2026-11-11. Why it is two files: the top of register-world.test-helper.ts, which
// holds the world and helpers the two share.
//
// Split in three on 2026-12-17 so that no file comes near the test runner's limit of 600 seconds a file on a slow CI
// runner: register-updates-time-card.test.ts, register-updates-time-card-2.test.ts and register-updates-time-card-3.test.ts. This is part 2.

import type { On } from 'claude-code'
import { describe, expect, test } from 'claude-code/testing'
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

// ======================================================================== (0.7.6) one thread per client, always pinned
// Rob, 2026-10-27: "I think we should always pin the most recent thread from that client"; "New clients rarely get
// assigned, and it's better for us to have everything pinned that needs to be pinned, even if it needs to be updated or
// restarted." Approved the design: "Yeah, go ahead with all three."
describe('0.7.6 (Rob, 10-27: "always pin the most recent thread from that client"): a client keeps its one thread; Start only for a client with none', () => {
  const ROAD = '44444444-4444-4444-8444-444444444444'
  const LT = '88888888-8888-4888-8888-888888888888'
  const FNI = '77777777-7777-4777-8777-777777777777'
  /** Road Dog's own thread, archived (a made-up id: the real one, archived on 10-23, was local_e3d41434-…). */
  const ROAD_SID = 'local_roaddog'
  const ROAD_OLD_TITLE = '🔴 3h late · Road Dog Industrial · your draft'
  /** The name a thread of Road Dog's gets while its drafts are ready, whatever the hours left on the test's clock. */
  const ROAD_NAMED = /^🟡 \d+h left · Road Dog Industrial · reply ready$/
  const LT_SID = 'local_leadertr'
  /** Every line written to the notice log (the pretend disk never reads a write back, so each write holds its new line alone). */
  const notices = (w: { written: Array<{ path: string; text: string }> }) => w.written.filter(f => f.path.endsWith('bridge-notices.log')).map(f => f.text).join('')
  const count = (text: string, part: string) => text.split(part).length - 1
  const after = async (w: { clock: { advance: (ms: number) => Promise<void> } }, minutes: number) => {
    for (let i = 0; i < minutes; i++) await w.clock.advance(60_000)
  }
  const unarchives = (w: { calls: Call[] }) => w.calls.filter(c => c.tool === 'unarchive_session').map(c => String(c.args.session_id))
  /** A client's prepared package, its drafts ready, covering mail up to `covers`. */
  const draftFor = (projectId: string, name: string, covers = ago(3)) => ({
    package_id: `aaaaaaaa-bbbb-4ccc-8ddd-${projectId.slice(-12)}`, project_id: projectId, project_name: name, status: 'prepared', covers_through: covers, drafts_ready: 1, project_owner_email: ME,
  })
  const roadFeed = (covers = ago(3)): Feed => feed({ drafts: [draftFor(ROAD, 'Road Dog Industrial', covers)], mail: [], tickets: {}, threads: [] })
  /** Road Dog on the list, its own thread archived in the app (last active 13 days ago); an unrelated open thread keeps the list complete. */
  const roadWorld = (on: On, more: WorldOptions = {}) =>
    world(on, {
      tools: 'start',
      feed: roadFeed(),
      threads: [thread('local_other', 'Unrelated notes', 100), thread(ROAD_SID, ROAD_OLD_TITLE, 13 * 24, { isArchived: true })],
      ...more,
      store: { 'mm.links': { [ROAD]: ROAD_SID }, 'mm.titles': { [ROAD_SID]: "Road Dog: send Mark's email as Jim or as Rob?" }, ...(more.store ?? {}) },
    })

  for (const [how, store] of [
    ['linked when it was archived', {}],
    ['let go by an older version (10-23: "archived = let go"), and opened with its marker', { 'mm.links': {}, 'mm.marked': { [ROAD_SID]: ROAD }, 'mm.markedAt': { [ROAD_SID]: NOW - 13 * 24 * HOUR } }],
  ] as Array<[string, Record<string, unknown>]>) {
    test(`[Road Dog] its own archived thread (${how}) is unarchived, linked, pinned and named, and its update goes in by itself; no Start is offered`, LONG, async ($, on) => {
      const w = roadWorld(on, { store })
      await tickOnce($, w)
      expect(unarchives(w)).toEqual([ROAD_SID])
      expect(w.stored['mm.links']).toEqual({ [ROAD]: ROAD_SID })
      // the bridge's own link, as one it takes back
      expect((w.stored['mm.auto'] as Record<string, { sid: string }>)[ROAD]?.sid).toBe(ROAD_SID)
      const t = w.threads.get(ROAD_SID)
      expect(t?.isArchived).toBe(false)
      expect(t?.pinned).toBe(true)
      expect(t?.title).toMatch(ROAD_NAMED)
      expect(count(notices(w), `brought back Road Dog Industrial (${ROAD}): unarchived ${ROAD_SID}, its own thread, to link, pin and name it`)).toBe(1)
      // its row is its thread's Update, and no client needs a thread started
      const ui = await pane($)
      expect(await buttonsOf(ui, ROAD)).toEqual([])
      await ui.unmount()
      expect(await kickoffsOf($)).toEqual([])
      // the update by itself, under its own wait: into that thread, the marker first
      await after(w, 11)
      await w.clock.advance(3_000)
      expect(sends(w).map(c => c.args.session_id)).toEqual([ROAD_SID])
      expect(String(sends(w)[0]?.args.message).startsWith(`[mm-link ${ROAD}] `)).toBe(true)
      // ⛔ nothing started, carded or minted, and the app is asked once
      await after(w, 30)
      expect(sends(w).length).toBe(1)
      expect(unarchives(w)).toEqual([ROAD_SID])
      expect(starts(w)).toEqual([])
      expect(w.minted()).toEqual([])
      expect(w.fills).toEqual([])
    })
  }

  for (const how of ['refuse', 'error', 'silent'] as const) {
    test(`the app does not unarchive it (${how}): nothing is linked, pinned, named or stamped; one line in the notice log; (0.7.10) the row offers Restore thread, never Start; asked again only when something newer arrives`, LONG, async ($, on) => {
      const w = roadWorld(on, { unarchive: how })
      await tickOnce($, w)
      // (silent: the sync waits the app out, 15 seconds)
      await w.clock.advance(16_000)
      expect(unarchives(w)).toEqual([ROAD_SID])
      expect(w.stored['mm.links']).toEqual({})
      expect(w.stored['mm.acted']).toBeUndefined()
      expect(w.threads.get(ROAD_SID)).toMatchObject({ isArchived: true, pinned: false, title: ROAD_OLD_TITLE })
      // the one app call for that thread is the ask itself: no pin, no name, no message
      expect(w.writes().filter(x => x.includes(ROAD_SID))).toEqual([`unarchive_session | ${ROAD_SID} | `])
      expect((w.stored['mm.revived'] as Record<string, { pid: string; ok: boolean | null }>)[ROAD_SID]).toMatchObject({ pid: ROAD, ok: false })
      const line = `not brought back Road Dog Industrial (${ROAD}) ${ROAD_SID}: the app did not unarchive it (refused, failed, or no answer in 15 seconds); asked again only when something newer arrives`
      expect(count(notices(w), line)).toBe(1)
      // (0.7.10, Rob 10-28; until 0.7.10 its row was a Start, and Start missing threads gave it) its own thread is still
      // its own: the row offers Restore thread, and no new thread is handed out for it
      const ui = await pane($)
      expect(await buttonsOf(ui, ROAD)).toEqual(['Restore thread'])
      await ui.unmount()
      expect(await kickoffsOf($)).toEqual([])
      // ⛔ not asked again on every sync
      await after(w, 30)
      expect(unarchives(w)).toEqual([ROAD_SID])
      expect(count(notices(w), line)).toBe(1)
      expect(sends(w)).toEqual([])
      // something newer arrives for the client: asked once more
      w.setFeed(roadFeed(ago(1)))
      await after(w, 7)
      expect(unarchives(w)).toEqual([ROAD_SID, ROAD_SID])
      await after(w, 30)
      expect(unarchives(w)).toEqual([ROAD_SID, ROAD_SID])
      expect(w.stored['mm.links']).toEqual({})
      expect(starts(w)).toEqual([])
    })
  }

  test('archived again by the person after it was brought back: it stays archived until something newer arrives, then it is brought back once', LONG, async ($, on) => {
    const w = roadWorld(on)
    await tickOnce($, w)
    expect(unarchives(w)).toEqual([ROAD_SID])
    expect(w.stored['mm.links']).toEqual({ [ROAD]: ROAD_SID })
    // the person archives it again
    const t = w.threads.get(ROAD_SID)
    if (t) t.isArchived = true
    await after(w, 30)
    expect(unarchives(w)).toEqual([ROAD_SID])
    expect(w.stored['mm.links']).toEqual({})
    // meanwhile (0.7.10; until 0.7.10 a Start) its row offers Restore thread
    const ui = await pane($)
    expect(await buttonsOf(ui, ROAD)).toEqual(['Restore thread'])
    await ui.unmount()
    // something newer for Road Dog: brought back, once
    w.setFeed(roadFeed(ago(1)))
    await after(w, 7)
    expect(unarchives(w)).toEqual([ROAD_SID, ROAD_SID])
    expect(w.stored['mm.links']).toEqual({ [ROAD]: ROAD_SID })
    expect(w.threads.get(ROAD_SID)).toMatchObject({ isArchived: false, pinned: true })
    await after(w, 30)
    expect(unarchives(w)).toEqual([ROAD_SID, ROAD_SID])
    expect(starts(w)).toEqual([])
  })

  test('at most three threads are asked to come back in one sync; the rest come back on the next', async ($, on) => {
    const ids = [1, 2, 3, 4].map(n => `0000000${n}-0000-4000-8000-00000000000${n}`)
    const f = feed({ drafts: ids.map((id, i) => draftFor(id, `Client ${i + 1}`)), mail: [], tickets: {}, threads: [] })
    const w = world(on, {
      feed: f,
      threads: [thread('local_other', 'Unrelated notes', 100), ...ids.map((_, i) => thread(`local_arch${i + 1}`, `Client ${i + 1} work`, 48, { isArchived: true }))],
      store: { 'mm.links': Object.fromEntries(ids.map((id, i) => [id, `local_arch${i + 1}`])) },
    })
    await mm($, '')
    expect(unarchives(w).length).toBe(3)
    await w.clock.advance(6 * 60_000)
    await mm($, '')
    expect(new Set(unarchives(w))).toEqual(new Set(ids.map((_, i) => `local_arch${i + 1}`)))
    expect(unarchives(w).length).toBe(4)
    expect(w.stored['mm.links']).toEqual(Object.fromEntries(ids.map((id, i) => [id, `local_arch${i + 1}`])))
  })

  test('while the bridge is paused, no thread is asked to come back', LONG, async ($, on) => {
    const w = roadWorld(on, { store: { 'mm.paused': true } })
    await tickOnce($, w)
    await mm($, '')
    await after(w, 30)
    expect(unarchives(w)).toEqual([])
    expect(sends(w)).toEqual([])
  })

  test('[Leader Transcend] a thread whose only marker came in an Update: the Update puts it on record, and once its link is gone the thread is taken back; no Start', LONG, async ($, on) => {
    const w = world(on, { tools: 'start', feed: feed({ drafts: [draftFor(LT, 'Leader Transcend')], mail: [], tickets: {}, threads: [] }), threads: [thread('local_other', 'Unrelated notes', 100), thread(LT_SID, 'Vistage chair candidates Long Island', 30)], store: { 'mm.links': { [LT]: LT_SID } } })
    await tickOnce($, w)
    await after(w, 11)
    await w.clock.advance(3_000)
    expect(sends(w).map(c => c.args.session_id)).toEqual([LT_SID])
    // the update's marker is the thread's on record, as an opening message's is
    expect((w.stored['mm.marked'] as Record<string, string>)[LT_SID]).toBe(LT)
    expect(typeof (w.stored['mm.markedAt'] as Record<string, number>)[LT_SID]).toBe('number')
    // the link goes the way it went on 10-19 (an older version took the app's "not found" from another profile for
    // "deleted"), and the feed lists no session of the thread: before 0.7.6 nothing could take it back
    w.stored['mm.links'] = {}
    w.stored['mm.auto'] = {}
    await after(w, 7)
    expect(w.stored['mm.links']).toEqual({ [LT]: LT_SID })
    const ui = await pane($)
    expect((await buttonsOf(ui, LT))[0]).not.toBe('Start thread')
    await ui.unmount()
    expect(await kickoffsOf($)).toEqual([])
    expect(starts(w)).toEqual([])
    expect(unarchives(w)).toEqual([])
  })

  test('[Leader Transcend] the same from what an older version left: no marker, no link, but its kickoff last went to that thread (`mm.sent`): taken back; no Start', async ($, on) => {
    const w = world(on, {
      tools: 'start',
      feed: feed({ drafts: [draftFor(LT, 'Leader Transcend')], mail: [], tickets: {}, threads: [] }),
      threads: [thread('local_other', 'Unrelated notes', 100), thread(LT_SID, '✓ Leader Transcend · clear 10:07 PM', 11 * 24)],
      store: { 'mm.sent': { [LT]: { sid: LT_SID, sig: 'an older signature', at: NOW - 11 * 24 * HOUR } } },
    })
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({ [LT]: LT_SID })
    const ui = await pane($)
    expect(await buttonsOf(ui, LT)).toEqual([])
    await ui.unmount()
    expect(await kickoffsOf($)).toEqual([])
    expect(starts(w)).toEqual([])
  })

  test('a pressed Update puts the client\'s marker on record for its thread too; never over another client\'s marker', async ($, on) => {
    rowsAsBefore(on)
    const w = world(on, { threads: [thread('local_a', 'Roof quote', 30), thread('local_b', 'Staffing plan', 20)], store: { 'mm.links': { [ACME]: 'local_a', [BOLT]: 'local_b' }, 'mm.marked': { local_b: CEDAR } } })
    await mm($, '')
    const ui = await pane($)
    await ui.press({ key: `update:${ACME}` })
    await ui.press({ key: `update:${BOLT}` })
    await ui.unmount()
    expect(sends(w).map(c => c.args.session_id)).toEqual(['local_a', 'local_b'])
    expect(w.stored['mm.marked']).toEqual({ local_a: ACME, local_b: CEDAR })
  })

  test('a linked thread 30 business days old: its row says Update, its update goes into it by itself, and nothing is started', LONG, async ($, on) => {
    const w = world(on, { tools: 'start', feed: roadFeed(), threads: [thread('local_other', 'Unrelated notes', 100), thread(ROAD_SID, 'Road Dog intake', 42 * 24)], store: { 'mm.links': { [ROAD]: ROAD_SID } } })
    await tickOnce($, w)
    const ui = await pane($)
    expect(await buttonsOf(ui, ROAD)).toEqual([])
    await ui.unmount()
    expect(await kickoffsOf($)).toEqual([])
    await after(w, 11)
    await w.clock.advance(3_000)
    expect(sends(w).map(c => c.args.session_id)).toEqual([ROAD_SID])
    expect((w.stored['mm.autoupdates'] as Array<{ reason: string }>)[0]?.reason).toBe('something new for the client: drafts ready')
    await after(w, 30)
    expect(sends(w).length).toBe(1)
    expect(starts(w)).toEqual([])
    expect(w.minted()).toEqual([])
    expect(w.fills).toEqual([])
    expect(w.threads.get(ROAD_SID)?.pinned).toBe(true)
  })

  test('[F&I] a client worked only in threads shared with another client: its row keeps Start, and a shared thread is never pinned, named, unarchived or updated for it, even once the feed stops listing its sessions', LONG, async ($, on) => {
    const rows = [declared(FNI, 'cli-f1', 20), declared(ACME, 'cli-a1', 10), declared(FNI, 'cli-f2', 100), declared(ACME, 'cli-a2', 90)]
    const fni = (threads: Feed['threads']): Feed => feed({ drafts: [draftFor(FNI, 'F&I Solutions'), draftFor(ACME, 'Acme Roofing — Pat')], mail: [], tickets: {}, threads })
    const w = world(on, {
      tools: 'start',
      feed: fni(rows),
      threads: [thread('local_other', 'Unrelated notes', 100), thread('local_shared', 'F&I and Acme notes', 10), thread('local_shared2', 'F&I first call', 90, { isArchived: true })],
      store: {
        'mm.threads': { 'cli-f1': { app: 'local_shared', at: NOW }, 'cli-a1': { app: 'local_shared', at: NOW }, 'cli-f2': { app: 'local_shared2', at: NOW }, 'cli-a2': { app: 'local_shared2', at: NOW } },
        // the archived one opened with F&I's marker: it is still shared, so it is nobody's by itself (B3)
        'mm.marked': { local_shared2: FNI },
      },
    })
    await tickOnce($, w)
    await after(w, 30)
    const untouched = () => {
      expect(unarchives(w)).toEqual([])
      expect(w.writes().filter(x => x.includes('local_shared'))).toEqual([])
      expect((w.stored['mm.links'] as Record<string, string> | undefined)?.[FNI]).toBeUndefined()
      expect(Object.values((w.stored['mm.links'] ?? {}) as Record<string, string>).filter(s => s.startsWith('local_shared'))).toEqual([])
    }
    untouched()
    // on record for good (`mm.shared`)
    expect(Object.keys((w.stored['mm.shared'] ?? {}) as Record<string, number>).sort()).toEqual(['local_shared', 'local_shared2'])
    const ui = await pane($)
    expect(await buttonsOf(ui, FNI)).toEqual(['Start thread'])
    await ui.unmount()
    expect((await kickoffsOf($)).map(k => k.client)).toContain('F&I Solutions')
    // the feed lists the last 14 days only: once it no longer lists those sessions, the shared threads stay nobody's
    w.setFeed(fni([]))
    await after(w, 30)
    untouched()
    expect(starts(w)).toEqual([])
  })
})

// ======================================================================== (0.7.10) kickoffs and archived own threads
// Rob, 2026-10-28, backfilling one thread per client: nine clients came back in the next kickoffs batch before their new
// threads' markers linked them; the batch's threads took the asking thread's shell folder after a `cd`; and a client
// whose own thread stayed archived was offered a fresh Start. Rule (10-27/10-28): one thread per client, and Start only
// for a client that never had a thread of its own. Rob, 10-29: the team works from the one folder they allowed the time
// tracker to track, so a client's thread must never start outside it.
describe('0.7.10 (Rob, 10-28): kickoffs never hand a client out twice, start in the client-thread folder, and an archived own thread is restored, never restarted', () => {
  const ROAD = '44444444-4444-4444-8444-444444444444'
  const ROAD_SID = 'local_roaddog'
  const ROAD_OLD_TITLE = '🔴 3h late · Road Dog Industrial · your draft'
  const unarchives = (w: { calls: Call[] }) => w.calls.filter(c => c.tool === 'unarchive_session').map(c => String(c.args.session_id))
  const roadFeed = (covers = ago(3)): Feed =>
    feed({
      drafts: [{ package_id: `aaaaaaaa-bbbb-4ccc-8ddd-${ROAD.slice(-12)}`, project_id: ROAD, project_name: 'Road Dog Industrial', status: 'prepared', covers_through: covers, drafts_ready: 1, project_owner_email: ME }],
      mail: [],
      tickets: {},
      threads: [],
    })
  /** Road Dog on the list, its own thread archived; the app answers unarchive_session as `mode()` says at the time. */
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

  test('[Road Dog] its own thread stays archived (the app refused): Restore thread on its row, never Start; kickoffs hands out nothing for it, and a single ask says to restore it', LONG, async ($, on) => {
    const w = roadWorld(on, () => 'refuse')
    await tickOnce($, w)
    expect(unarchives(w)).toEqual([ROAD_SID])
    expect(w.stored['mm.links']).toEqual({})
    expect((w.stored['mm.last'] as { recs: Record<string, { archived?: string; reason: string }> }).recs[ROAD]).toMatchObject({ state: 'start', reason: 'its thread is archived', archived: ROAD_SID })
    const ui = await pane($)
    expect(await buttonsOf(ui, ROAD)).toEqual(['Restore thread'])
    await ui.unmount()
    expect(await tool($, 'kickoffs')).toBe('No client needs a new thread now.')
    const one = await tool($, 'kickoffs road dog')
    expect(kicksIn(one)).toEqual([])
    expect(one).toBe('Own thread archived: Road Dog Industrial. Never start a new thread for it: bring it back with mm "restore Road Dog Industrial" (the app may ask the person first).')
    // ⛔ not in the band's Start missing threads, and not on its no-thread list
    const band = await bandOf($)
    expect((await buttons(band)).filter(b => b[0] === 'mm-start-missing')).toEqual([['mm-start-missing', 'All threads started']])
    await band.unmount()
    expect(w.minted()).toEqual([])
    expect(starts(w)).toEqual([])
  })

  test('[Road Dog] Restore thread, pressed: the same thread is unarchived, linked, pinned and named; nothing is started', LONG, async ($, on) => {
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

  test('[Road Dog] /mm restore <client> (and the mm tool\'s restore): the same; refused again, nothing is linked and it says so', LONG, async ($, on) => {
    let mode: 'refuse' | undefined = 'refuse'
    const w = roadWorld(on, () => mode)
    await tickOnce($, w)
    expect(await tool($, 'restore road dog')).toBe('The app did not bring back Road Dog Industrial\'s thread (refused, failed, or no answer in 15 seconds). Nothing was started: press Restore thread to ask again.')
    expect(w.stored['mm.links']).toEqual({})
    mode = undefined
    expect(await mm($, 'restore road dog')).toMatch(/^Road Dog Industrial's own thread is back: ".+"\. It is linked again, and pinned and named as the list comes up to date\.$/)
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
  /** Leader Transcend: on no list in B, its thread pinned in A. */
  const ltIn = (on: On, store: Record<string, unknown> = {}) =>
    inB(on, {
      feed: feed({ drafts: [], mail: [], tickets: {}, threads: [] }),
      files: profileRec(PROFILE_A, 'local_lt', { isStarred: true, cliSessionId: CLI_LT, cwd: '/work/lt' }),
      store: { 'mm.links': { [LT]: 'local_lt' }, 'mm.pins': { local_lt: ourPin(LT, 'Leader Transcend') }, 'mm.titles': { local_lt: 'LT build' }, ...store },
    })
  const LT_KICKOFF = `[mm-link ${LT}] Leader Transcend (OW project ${LT}) has nothing on my list right now, and its pinned thread is in another Claude profile. Load the client's project skill first, then show me where it stands and wait for me. Send nothing without my go.\n\nThis client's last thread is in another Claude profile: thread local_lt ("LT build") for Leader Transcend. The session tools here cannot open it. Before anything else, read the last part of its transcript on this computer, /home/someone/.claude/projects/-work-lt/${CLI_LT}.jsonl (only its last 200 lines or so, never the whole file), and list anything left open in it: a question waiting on me, something promised and not done, a draft that was not sent. Keep that list to ten lines, then carry on from where that thread stopped.`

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
    expect(carryKickoff(LT, 'Leader Transcend', { sid: 'local_lt', title: 'LT build', transcript: `/home/someone/.claude/projects/-work-lt/${CLI_LT}.jsonl` })).toBe(LT_KICKOFF)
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
  /** A teammate's ticket on Remver, its ETA needed four hours ago: Remver's only item on the founder's feed. */
  const remverLate = (): Feed => ({
    member: FOUNDER, role: 'founder', mail: [], drafts: [], threads: [],
    tickets: { overdue: [{ ticket_id: tid(9), project_id: REM, project_name: 'Remver Consulting', title: 'Source the NDA', due_at: null, due_source: null, assignee_email: ME, eta_needed_by: new Date(NOW - 4 * HOUR).toISOString(), eta_ask: 'no ETA' } as FeedTicket] },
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
    const w = world(on, { tools: 'start', feed: remverLate(), threads: [thread('local_other', 'Unrelated notes', 100)], files: { ...profileRec(PROFILE_B, SELF), ...profileRec(PROFILE_A, 'local_r1') }, store: { 'mm.links': { [REM]: 'local_r1' } } })
    await mm($, '')
    expect(recOf(w, REM)).toMatchObject({ state: 'start', away: true, dormant: true })
    const ui = await pane($)
    expect(await awayLine(ui)).toBeUndefined()
    await ui.unmount()
    expect(await kickoffsOf($)).toEqual([])
    await $.prompt.submit({ text: 'morning', wait: false, origin: { kind: 'composer' } })
    expect(w.prompts.map(p => p.text)).toEqual(['morning'])
    // Remver wrote two days ago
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
      store: { 'mm.links': { [BOLT]: 'local_b', [LT]: 'local_lt' }, 'mm.pins': { local_b: notOurs, local_lt: ourPin(LT, 'Leader Transcend') } },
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
// 11-03 the switch routine pinned a new Roman Seges thread; the bridge first saw it pinned, recorded the pin as his, and
// with no clock for that client the thread stayed pinned for good. A switch now hands the client threads' pins to the
// bridge once, and a brand-new kickoff thread's first pin is the bridge's.
describe('0.7.16 (Rob, 11-03: "We always clear out all the pins and then figure out the best way to reorganize"): after a profile switch the bridge decides the pins on client threads', () => {
  const ROMAN = 'abcdabcd-0000-4000-8000-000000000716'
  const CORE = '3e439f40-a17f-48e2-bcfe-723af5b741fc'
  const tid = (n: number) => `${String(n).padStart(8, '0')}-0000-4000-8000-0000000000cc`
  /** When the switch into B was recorded: ten minutes ago. */
  const SINCE = NOW - 10 * 60_000
  const switched = (since = SINCE) => ({ dir: PROFILE_B, since, from: PROFILE_A })
  /** The founder's feed: Roman Seges listed only by a teammate's ticket past its ETA (no clock for him), as on 11-03. */
  const romanLate = (): Feed => ({
    member: FOUNDER, role: 'founder', mail: [], drafts: [], threads: [],
    tickets: { overdue: [{ ticket_id: tid(1), project_id: ROMAN, project_name: 'Roman Seges', title: 'Send the onboarding form', due_at: null, due_source: null, assignee_email: ME, eta_needed_by: new Date(NOW - 4 * HOUR).toISOString(), eta_ask: 'no ETA' } as FeedTicket] },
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
    ['[Roman Seges, 11-03] a teammate\'s late ticket', romanLate(), ROMAN, 'Roman Seges'],
    ['undated tickets only', boltAndCedar(), BOLT, 'Bolt Staffing'],
  ] as Array<[string, Feed, string, string]>) {
    // ⛔ (0.7.21, Rob 2026-11-05: "When things are overdue but not assigned to me, I don't think they should be pinned here") a
    // teammate's late ticket never pins the founder's thread: Roman Seges's is handed over and the pass takes it off, as for
    // Bolt (0.7.18 to 0.7.20 kept it pinned, as ours, named `🔴 Roman Seges · check on Builder A · task 4h late`)
    const roman = pid === ROMAN
    test(`(a) a switch hands his recorded pin on a client thread with no clock to the bridge, and the pass takes it off (${what}); with no switch on record it stays, as before`, async ($, on) => {
      const w = inB(on, f, [thread('local_c1', 'Client work', 1, { pinned: true })], { 'mm.links': { [pid]: 'local_c1' }, 'mm.pins': { local_c1: hisPin(pid, client) } })
      await mm($, '')
      expect(w.threads.get('local_c1')?.pinned).toBe(false)
      expect(pinCalls(w, 'local_c1')).toEqual(['set_pinned | local_c1 | false'])
      if (roman) expect(w.threads.get('local_c1')?.title).toBe('🟡 with Builder A · Roman Seges · no ETA')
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

  // (0.7.18) (e) and (f) on Bolt, listed by an undated ticket alone (no clock): until 0.7.18 they were on Roman Seges, whose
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

  test('(f) [Roman Seges, 11-03] the kickoff thread the switch routine pinned, its client with no clock: the pin comes off; marked 45 minutes ago, or for another client, it stays his', async ($, on) => {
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
  /** The founder's feed: Bolt listed by an undated ticket of his alone, as Black-Peak and Ground Crew Systems were on 11-03. */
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

  test('[Black-Peak, 11-03] its thread here is marked as its own, its newest own thread (the last kickoff\'s) is in another profile, and the sync\'s record files are spent: linked to its thread here, named, and not counted as missing', async ($, on) => {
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

  test('[Black-Peak, 11-03] /mm link <project id> links a client listed only by an undated ticket (it answered "No client named ... is in your feed")', async ($, on) => {
    const w = inB(on, undatedBolt(), [], {})
    expect(await mm($, `link ${BOLT}`)).not.toContain('is in your feed')
    expect((w.stored['mm.links'] as Record<string, string>)[BOLT]).toBe(SELF)
  })
})

// ======================================================================== 0.7.20 (Rob, 2026-11-04)

// ⛔ (0.7.20, measured 2026-11-04 16:48 UTC on Rob's computer, 0.7.19 holding the sync; Rob answered "Yes, fix it" to "Fix
// the bridge so it recognizes a client's existing thread by its name?") After a profile switch the mm tool's `kickoffs`
// offered to start new threads for Agile Process Solutions and Legacy Law, each linked to its thread in another profile,
// though each had an OPEN thread in this profile named by the bridge for it (`🔴 16h left · Agile Process Solutions · reply
// ready`, an older bridge's wording, and `✓ Legacy Law · clear 4:28 PM`). 0.7.18's `ownHere` would have taken either by
// that name, but it looks only in the app's list, which holds the 60 most recently active threads: the two were last active
// on 10-19 and 10-20, and 93 open threads of that profile were more recent. When another thread sent each one a message at
// 16:50 (both went to the top of the list), the next sync, at 16:51:11, linked Agile by that very rule. Here Apex Process
// Partners stands for Agile, and Linden Law (project "Linden Law — Jo Park") for Legacy Law; `unlisted` threads are open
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

  test('[Agile Process Solutions, 11-04] its thread here, past the app\'s 60 most recent, carries an older bridge\'s name for it, and its link is its thread in another profile: linked to its thread here, pinned and named, and kickoffs offers no new one', async ($, on) => {
    const w = at1648(on)
    await mm($, '')
    expect(linksOf(w)[APEX]).toBe('local_f4')
    expect(w.threads.get('local_f4')).toMatchObject({ title: '🔴 5h left · Apex Process Partners · task', pinned: true })
    const kicks = await tool($, 'kickoffs')
    expect(kicks).not.toContain('Apex Process Partners')
    expect(kicksIn(kicks).map(k => k.client)).not.toContain('Apex Process Partners')
  })

  test('[Legacy Law, 11-04] its thread here, past the app\'s 60 most recent, is named "✓ Linden Law · clear 4:28 PM" for the project "Linden Law — Jo Park" (its kickoff calls it Linden Law Jo Park): linked to it, and kickoffs offers no new one', async ($, on) => {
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
