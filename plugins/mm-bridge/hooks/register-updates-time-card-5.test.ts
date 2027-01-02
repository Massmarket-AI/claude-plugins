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

// ======================================================================== (0.7.6) one thread per client, always pinned
// Rob, 2026-10-27: "I think we should always pin the most recent thread from that client"; "New clients rarely get
// assigned, and it's better for us to have everything pinned that needs to be pinned, even if it needs to be updated or
// restarted." Approved the design: "Yeah, go ahead with all three."
describe('0.7.6 (Rob, 10-27: "always pin the most recent thread from that client"): a client keeps its one thread; Start only for a client with none', () => {
  const ROAD = '44444444-4444-4444-8444-444444444444'
  const LT = '88888888-8888-4888-8888-888888888888'
  const FNI = '77777777-7777-4777-8777-777777777777'
  /** Iron Fox's own thread, archived (a made-up id: the real one, archived on 10-23, was local_e3d41434-…). */
  const ROAD_SID = 'local_roaddog'
  const ROAD_OLD_TITLE = '🔴 3h late · Iron Fox Industrial · your draft'
  /** The name a thread of Iron Fox's gets while its drafts are ready, whatever the hours left on the test's clock. */
  const ROAD_NAMED = /^🟡 \d+h left · Iron Fox Industrial · reply ready$/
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
  const roadFeed = (covers = ago(3)): Feed => feed({ drafts: [draftFor(ROAD, 'Iron Fox Industrial', covers)], mail: [], tickets: {}, threads: [] })
  /** Iron Fox on the list, its own thread archived in the app (last active 13 days ago); an unrelated open thread keeps the list complete. */
  const roadWorld = (on: On, more: WorldOptions = {}) =>
    world(on, {
      tools: 'start',
      feed: roadFeed(),
      threads: [thread('local_other', 'Unrelated notes', 100), thread(ROAD_SID, ROAD_OLD_TITLE, 13 * 24, { isArchived: true })],
      ...more,
      store: { 'mm.links': { [ROAD]: ROAD_SID }, 'mm.titles': { [ROAD_SID]: "Iron Fox: send Mark's email as Jim or as Rob?" }, ...(more.store ?? {}) },
    })

  for (const [how, store] of [
    ['linked when it was archived', {}],
    ['let go by an older version (10-23: "archived = let go"), and opened with its marker', { 'mm.links': {}, 'mm.marked': { [ROAD_SID]: ROAD }, 'mm.markedAt': { [ROAD_SID]: NOW - 13 * 24 * HOUR } }],
  ] as Array<[string, Record<string, unknown>]>) {
    test(`[Iron Fox] its own archived thread (${how}) is unarchived, linked, pinned and named, and its update goes in by itself; no Start is offered`, LONG, async ($, on) => {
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
      expect(count(notices(w), `brought back Iron Fox Industrial (${ROAD}): unarchived ${ROAD_SID}, its own thread, to link, pin and name it`)).toBe(1)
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
      const line = `not brought back Iron Fox Industrial (${ROAD}) ${ROAD_SID}: the app did not unarchive it (refused, failed, or no answer in 15 seconds); asked again only when something newer arrives`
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
    // something newer for Iron Fox: brought back, once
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

  test('[Beacon Northfork] a thread whose only marker came in an Update: the Update puts it on record, and once its link is gone the thread is taken back; no Start', LONG, async ($, on) => {
    const w = world(on, { tools: 'start', feed: feed({ drafts: [draftFor(LT, 'Beacon Northfork')], mail: [], tickets: {}, threads: [] }), threads: [thread('local_other', 'Unrelated notes', 100), thread(LT_SID, 'Vistage chair candidates Long Island', 30)], store: { 'mm.links': { [LT]: LT_SID } } })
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

  test('[Beacon Northfork] the same from what an older version left: no marker, no link, but its kickoff last went to that thread (`mm.sent`): taken back; no Start', async ($, on) => {
    const w = world(on, {
      tools: 'start',
      feed: feed({ drafts: [draftFor(LT, 'Beacon Northfork')], mail: [], tickets: {}, threads: [] }),
      threads: [thread('local_other', 'Unrelated notes', 100), thread(LT_SID, '✓ Beacon Northfork · clear 10:07 PM', 11 * 24)],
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
    const w = world(on, { tools: 'start', feed: roadFeed(), threads: [thread('local_other', 'Unrelated notes', 100), thread(ROAD_SID, 'Iron Fox intake', 42 * 24)], store: { 'mm.links': { [ROAD]: ROAD_SID } } })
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
    const fni = (threads: Feed['threads']): Feed => feed({ drafts: [draftFor(FNI, 'K&L Solutions'), draftFor(ACME, 'Acme Roofing — Pat')], mail: [], tickets: {}, threads })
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
    expect((await kickoffsOf($)).map(k => k.client)).toContain('K&L Solutions')
    // the feed lists the last 14 days only: once it no longer lists those sessions, the shared threads stay nobody's
    w.setFeed(fni([]))
    await after(w, 30)
    untouched()
    expect(starts(w)).toEqual([])
  })
})
