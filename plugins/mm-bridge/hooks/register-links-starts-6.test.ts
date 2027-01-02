// The bridge against a pretend desktop app, feed and store. This file tests how a thread links itself and what may
// never move a link, the rows and their presses, chips, the band and the pane, packages someone holds, the sync's rules
// and its clears (R1 to 0.5.9), then Start all, refused starts, new people, and internal asks, the internal queue and
// internal tickets (0.5.12 to 0.7.15).
//
// Moved here from register.test.ts on 2026-11-11. Why it is two files: the top of register-world.test-helper.ts, which
// holds the world and helpers the two share.
//
// Split in three on 2026-12-17 so that no file comes near the test runner's limit of 600 seconds a file on a slow CI
// runner: register-links-starts.test.ts, register-links-starts-2.test.ts and register-links-starts-3.test.ts. This is part 3.
// Halved on 2027-01-01 for the same limit on our own runner, where a test takes about 3 times as long as on GitHub's Mac:
// register-links-starts-3.test.ts and register-links-starts-6.test.ts. No test changed.
// Then halved again the same day: register-links-starts-6.test.ts and register-links-starts-8.test.ts.

import type { On } from 'claude-code'
import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import type { Engine } from 'claude-code/testing'
import type { Feed, FeedAsk, FeedQueueTicket } from './queue'
import { isNewerVersion } from './queue'
import { VERSION } from './register'
import { REFRESH_FAILED, TOP_LEVEL_STEP, recommend, withTopLevelStep } from './threads'
import type { PinReport } from './threads'
import type { Thread, Call, WorldOptions, Drawing } from './register-world.test-helper'
import {
  NOW, HOUR, ago, LONG, ACME, BOLT, CEDAR, ME, SELF, SELF_CLI, PKG, CARD_NOT_DRAWN, thread, feed, world, sends,
  threadWrites, chipTitles, PLAN_MARK, SHELL_OUT, chipId, BAND_PROPS, PANE, COMPOSER, mm, pane, lines, buttons,
  ACME_TITLE, BOLT_TITLE, CEDAR_TITLE, inOldWords, stepped, ACME_KICKOFF, BOLT_KICKOFF, ACME_NAMED, CEDAR_KICKOFF,
  CEDAR_FRESH, BOLT_FRESH, ACME_FRESH, ACME_ROW, BOLT_ROW, CEDAR_ROW, UPDATED, SOON, BOLT_AUTO_CHIP, CEDAR_AUTO_CHIP,
  ACME_HERE_CHIP, NOT_TAKEN, BOLT_AUTO_KICKOFF, BOLT_AUTO_UPDATE, BOLT_PREP_UPDATE, markerFirst, chipIn, ACME_SHOWN,
  BOLT_SHOWN, PAIRS, declared, tool, ONLY_UPDATE, ONLY_START, NO_LIST, GONE, snapshot, bandOf, personClose, buttonsOf,
  under, acmeFeed, acmeWorld, HANDOVER, FOUNDER, TEAMMATE_B, packageFor, heldBy, mailFor, ourPin, tickOnce, closeouts,
  starts, proposals, cedarAlone, START_ALL, FILLED_ALL, startOf, filledOne, kicksIn, kickoffsOf, sessionCalls,
  INTERNAL, person, started, notes, bandLines, YOU_META, YOU_NO_THREAD, meta, rowsAsBefore, BEFORE } from './register-world.test-helper'

// ======================================================================== 0.5.23

describe('0.5.23 (Rob, 10-21: "change auto-starts to update the older thread"): by itself, an old linked thread is updated, not replaced', () => {
  const notices = (w: { written: Array<{ path: string; text: string }> }) => w.written.filter(f => f.path.endsWith('bridge-notices.log')).at(-1)?.text ?? ''
  type Rec = { pid: string; sid: string; ok: boolean | null; reason: string }
  const records = (w: { stored: Record<string, unknown> }) => (w.stored['mm.autoupdates'] ?? []) as Rec[]
  const after = async (w: { clock: { advance: (ms: number) => Promise<void> } }, minutes: number) => {
    for (let i = 0; i < minutes; i++) await w.clock.advance(60_000)
  }
  /** To the sync 11 minutes on, the first to find the client seen for 10 minutes, and the 1 to 3 seconds its send waits. */
  const seenTen = async (w: { clock: { advance: (ms: number) => Promise<void> } }) => {
    await after(w, 11)
    await w.clock.advance(3_000)
  }
  /** Two weeks back: Mon Sep 28, 10 business days before NOW, so older than 7. */
  const OLD_H = 14 * 24
  const ACME_UPDATE = markerFirst(`New since this thread last worked on this client: drafts ready.\n${NOT_TAKEN(ACME, 'Acme Roofing Pat')}`)
  /** Acme alone: drafts ready; nothing else in the feed. */
  const acmeOnly = (): Feed => feed({ mail: [], tickets: {}, threads: [] })
  /**
   * Acme's linked thread was last active two weeks ago: until 0.7.6 its row said Start, `last thread is from Sep 28`.
   * (0.7.6) Its row says Update, as any linked thread's.
   */
  const oldWorld = (on: On, more: WorldOptions = {}) =>
    world(on, { tools: 'start', feed: acmeOnly(), threads: [thread('local_old', 'Roof quote', OLD_H)], ...more, store: { 'mm.links': { [ACME]: 'local_old' }, ...(more.store ?? {}) } })

  test('a linked thread older than 7 business days: Update\'s own message goes into it by itself, under the same wait; no thread is started and no card is made; (0.7.6) the log says it as for any thread', LONG, async ($, on) => {
    const w = oldWorld(on)
    await tickOnce($, w)
    // (0.7.6) the row says Update (until 0.7.6, Start); (0.7.5) its one line does not call it a client with no thread
    const before = await pane($)
    expect(await lines(before)).toContain(`1. ${ACME_ROW}`)
    expect(await buttonsOf(before, ACME)).toEqual([])
    await before.unmount()
    // the same 10 minutes from when this bridge first saw it as any update sent by itself
    await after(w, 10)
    expect(sends(w)).toEqual([])
    await after(w, 1)
    await w.clock.advance(3_000)
    // into the old thread, in the words that never take the package, the marker first
    expect(sends(w).map(c => [c.args.session_id, c.args.message])).toEqual([['local_old', ACME_UPDATE]])
    // ⛔ no start, no proposal card, no chip
    expect(starts(w)).toEqual([])
    expect(proposals(w)).toEqual([])
    expect(w.minted()).toEqual([])
    expect(w.stored['mm.autostarts']).toBeUndefined()
    // on record and in the notice log: (0.7.6) as any update, with no word of an older thread (until 0.7.6, "last
    // thread is from Sep 28, so that thread was updated instead of starting a new one; ..."): no row says Start for age
    expect(records(w).map(r => [r.pid, r.sid, r.ok])).toEqual([[ACME, 'local_old', true]])
    expect(records(w)[0]?.reason).toBe('something new for the client: drafts ready')
    expect(notices(w)).toMatch(new RegExp(`updated Acme Roofing \\(${ACME}\\) sig [0-9a-f]{8} in local_old: something new for the client: drafts ready`))
    expect(notices(w)).not.toContain('last thread is from')
    // the link is the person's as it was; the thread now has what is waiting, so its row says Open
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_old' })
    expect((w.stored['mm.sent'] as Record<string, { sid: string }>)[ACME]?.sid).toBe('local_old')
    const ui = await pane($)
    expect(await buttonsOf(ui, ACME)).toEqual([])
    await ui.unmount()
    // never twice, and still never a start
    await after(w, 30)
    expect(sends(w).length).toBe(1)
    expect(starts(w)).toEqual([])
  })

  test('an update the row asked for (a recent thread) is logged as before, with no word of an older thread', async ($, on) => {
    const w = oldWorld(on, { threads: [thread('local_old', 'Roof quote', 30)] })
    await tickOnce($, w)
    await seenTen(w)
    expect(sends(w).map(c => c.args.session_id)).toEqual(['local_old'])
    expect(records(w)[0]?.reason).toBe('something new for the client: drafts ready')
    expect(notices(w)).not.toContain('last thread is from')
  })

  for (const [name, more] of [
    ['the time-tracking hook on this computer is older than 0.11.5', { hook: 'old' }],
    ['/mm auto off', { store: { 'mm.autostart': { on: false } } }],
    ['the bridge is paused', { store: { 'mm.paused': true } }],
  ] as Array<[string, WorldOptions]>) {
    test(`⛔ every guard of an update sent by itself still holds for an old thread: ${name}: nothing is sent, and nothing is started either`, async ($, on) => {
      const w = oldWorld(on, more)
      await tickOnce($, w)
      await after(w, 30)
      expect(sends(w)).toEqual([])
      expect(records(w)).toEqual([])
      expect(starts(w)).toEqual([])
      expect(w.prompts).toEqual([])
    })
  }

  /** The first message of a thread start_session opened, as the app wraps it. */
  const wrapped = (args: { prompt: string; background: string }) => `Background (from the session that started this one):\n${args.background}\n\nTask:\n${args.prompt}`

  test('(0.5.25) a client with no thread: no card by itself and no thread started; its row waits for the person\'s Start', LONG, async ($, on) => {
    const w = world(on, { tools: 'start', feed: feed({ drafts: [], mail: [] }) })
    await tickOnce($, w)
    await w.clock.advance(3_000)
    await after(w, 30)
    expect(starts(w)).toEqual([])
    expect(w.fills).toEqual([])
    expect(sends(w)).toEqual([])
    expect(notices(w)).not.toContain('card for')
    expect(w.stored['mm.autostarts']).toBeUndefined()
    const ui = await pane($)
    expect((await buttonsOf(ui, CEDAR))[0]).toBe('Start thread')
    await ui.unmount()
  })

  test('an old thread that is not the client\'s linked one (the person unlinked it): never updated by itself; (0.5.25) no card either, and kickoffs gives the client\'s start with the hand-over', LONG, async ($, on) => {
    const f = acmeOnly()
    f.threads = [declared(ACME, 'cli-acme', OLD_H)]
    const w = world(on, { tools: 'start', feed: f, threads: [thread('local_a', 'Roof quote', OLD_H)], store: { 'mm.threads': PAIRS, 'mm.unlinked': { local_a: NOW - 48 * HOUR } } })
    await tickOnce($, w)
    await w.clock.advance(3_000)
    await after(w, 30)
    expect(starts(w)).toEqual([])
    expect(sends(w).filter(c => c.args.session_id === 'local_a')).toEqual([])
    expect(records(w)).toEqual([])
    expect(notices(w)).not.toContain('card for')
    // (0.7.6) its row offers that thread by Update, as it did for a recent one the person unlinked (until 0.7.6 an old
    // one's row said Start): the person's own press links it back. So Start missing threads leaves Acme out, and
    // kickoffs for Acme by name gives its start with the hand-over
    const ui = await pane($)
    expect(await buttonsOf(ui, ACME)).toEqual([])
    await ui.unmount()
    expect(await kickoffsOf($)).toEqual([])
    expect(w.stored['mm.links']).toEqual({})
    const kicks = await kickoffsOf($, 'acme')
    expect(kicks.map(k => k.client)).toEqual(['Acme Roofing'])
    expect(kicks[0]?.arguments.prompt).toContain(HANDOVER('Roof quote', 'local_a', 'Acme Roofing Pat'))
    expect(kicks[0]?.arguments.prompt.startsWith(`[mm-link ${ACME}] `)).toBe(true)
    expect(starts(w)).toEqual([])
  })

  test('the person\'s Start on a client whose linked thread is old: (0.5.25) the client\'s words in the prompt box; kickoffs gives its start with the hand-over; while that start is claimed the old thread is not updated by itself; the thread started from it takes the client', async ($, on) => {
    const w = oldWorld(on)
    await tickOnce($, w)
    // nine of the ten minutes an update by itself waits
    await after(w, 9)
    // (0.7.6) the row says Update now, however old the thread (until 0.7.6 this was the row's Start press): the
    // person's Start for that client is typed
    const ui = await pane($)
    expect(await buttonsOf(ui, ACME)).toEqual([])
    await ui.unmount()
    expect(await mm($, 'start acme')).toBe(filledOne('Acme Roofing'))
    expect(w.fills).toEqual([startOf('Acme Roofing')])
    expect(starts(w)).toEqual([])
    const kicks = await kickoffsOf($, 'acme')
    expect(kicks.length).toBe(1)
    expect(kicks[0]?.arguments).toMatchObject({ initiation: 'user_asked', context: 'fresh' })
    expect(kicks[0]?.arguments.prompt).toBe(stepped(`${ACME_KICKOFF}\n\n${HANDOVER('Roof quote', 'local_old', 'Acme Roofing Pat')}`))
    // the link stays where it was until the new thread opens
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_old' })
    // the ten minutes pass while the start is claimed: nothing goes into the old thread
    await after(w, 1)
    await w.clock.advance(3_000)
    expect(sends(w)).toEqual([])
    expect(records(w)).toEqual([])
    // the thread the model started opens with that kickoff: it takes the client, and the old thread is given back
    await $.prompt.submit({ text: wrapped(kicks[0]?.arguments as { prompt: string; background: string }), wait: false, origin: { kind: 'sdk' } } as never)
    expect(w.stored['mm.links']).toEqual({ [ACME]: SELF })
    expect(w.stored['mm.released']).toEqual(['local_old'])
    expect(starts(w)).toEqual([])
  })

  test('Start missing threads, pressed: (0.5.25) the words in the prompt box; kickoffs gives the clients with no thread; the client whose linked thread is old is not one of them', async ($, on) => {
    const w = oldWorld(on, { feed: feed({ threads: [] }) })
    await mm($, '')
    const band = await bandOf($)
    expect((await buttons(band)).filter(b => b[0] === 'mm-start-missing')).toEqual([['mm-start-missing', 'Start missing threads (2)']])
    const pressed = band.press({ key: 'mm-start-missing' })
    await w.clock.advance(2_000)
    await pressed
    await band.unmount()
    expect(w.fills).toEqual([START_ALL])
    expect(starts(w)).toEqual([])
    expect((await kickoffsOf($)).map(k => k.arguments.prompt)).toEqual([CEDAR_KICKOFF, BOLT_AUTO_KICKOFF].map(stepped))
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_old' })
    expect(sends(w)).toEqual([])
  })

  test('/mm start typed for that client: (0.5.25) the client\'s words in the prompt box, and kickoffs gives its start with the hand-over, never an update', async ($, on) => {
    const w = oldWorld(on)
    await tickOnce($, w)
    expect(await mm($, 'start acme')).toBe(filledOne('Acme Roofing'))
    expect(w.fills).toEqual([startOf('Acme Roofing')])
    expect(starts(w)).toEqual([])
    const kicks = await kickoffsOf($, 'acme')
    // (0.7.44) the top-level step between the kickoff and the hand-over
    expect(kicks[0]?.arguments.prompt.startsWith(`${ACME_KICKOFF}\n\n${TOP_LEVEL_STEP}\n\nThis thread replaces "Roof quote" (thread local_old)`)).toBe(true)
    expect(sends(w)).toEqual([])
  })
})

describe('0.5.23 (the 14 refused starts of 10-19 and 10-20): a link lasts until its thread is archived or deleted, and a client with no thread takes back the one that opened with its marker', () => {
  // The cause, found in the store: the person works in two Claude profiles on this computer. From a session in one,
  // the app answers "not found" for a thread of the other, and the sync took that as "deleted" and dropped the link.
  const ROOT = '/home/someone/Library/Application Support/Claude/claude-code-sessions'
  /** This profile's folder of records, where this thread's own record is; and the other profile's. */
  const HERE = `${ROOT}/acct-here/org-here`
  const OTHER = `${ROOT}/acct-other/org-other`
  /** One record file as the app writes it (only `sessionId` and `isArchived` are ever read from it). */
  const rec = (dir: string, sid: string, archived = false, mtimeMs = NOW - HOUR) => ({
    [`${dir}/${sid}.json`]: { text: JSON.stringify({ sessionId: sid, isArchived: archived, title: 'not read', model: 'not read' }), mtimeMs },
  })
  const mine = rec(HERE, SELF)
  type Rec = { pid: string; sid: string; ok: boolean | null; reason: string }
  const records = (w: { stored: Record<string, unknown> }) => (w.stored['mm.autoupdates'] ?? []) as Rec[]
  const after = async (w: { clock: { advance: (ms: number) => Promise<void> } }, minutes: number) => {
    for (let i = 0; i < minutes; i++) await w.clock.advance(60_000)
  }
  const acmeOnly = (): Feed => feed({ mail: [], tickets: {}, threads: [] })
  const recordReads = (w: { reads: string[] }) => w.reads.filter(p => p.includes('claude-code-sessions'))
  const askedById = (w: { calls: Call[] }, sid: string) => w.calls.filter(c => c.tool === 'get_session' && c.args.session_id === sid)
  /** Acme is linked to a thread of the other profile, pinned and named there by the bridge. */
  const awayWorld = (on: On, more: WorldOptions = {}) =>
    world(on, {
      tools: 'start',
      feed: acmeOnly(),
      threads: [thread('local_other', 'Unrelated notes', 100)],
      files: { ...mine, ...rec(OTHER, 'local_p2') },
      ...more,
      store: { 'mm.links': { [ACME]: 'local_p2' }, 'mm.pins': { local_p2: ourPin(ACME, 'Acme Roofing') }, 'mm.titles': { local_p2: 'Roof quote' }, ...(more.store ?? {}) },
    })

  // ---- fix 1: keep links

  test('a linked thread of the other profile ("not found" here, its record open in the other profile\'s folder): link, pin record and name are kept; its row offers Start and says why; nothing is started, sent or carded by itself', LONG, async ($, on) => {
    const w = awayWorld(on)
    await tickOnce($, w)
    const ui = await pane($)
    // (0.7.5) the why is not drawn: the row is a Start whose one line does not call it a client with no thread
    expect(await lines(ui)).toContain(`1. ${ACME_ROW}`)
    expect(await buttonsOf(ui, ACME)).toEqual(['Start thread'])
    await ui.unmount()
    await after(w, 30)
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_p2' })
    expect(w.stored['mm.pins']).toEqual({ local_p2: ourPin(ACME, 'Acme Roofing') })
    expect(w.stored['mm.titles']).toEqual({ local_p2: 'Roof quote' })
    // ⛔ by itself: no start, no chip, no message. (0.7.35, Rob 11-07: "still should have started a chip for them") Its one card, which starts nothing.
    expect(starts(w)).toEqual([])
    expect(proposals(w).length).toBe(1)
    expect(w.minted()).toEqual([])
    expect(sends(w)).toEqual([])
    expect(w.stored['mm.autostarts']).toBeUndefined()
    // its record said where it is: the app here was never asked for it by id
    expect(askedById(w, 'local_p2')).toEqual([])
    // ⛔ only the two records were opened (this thread's own, to know its folder; and that thread's), nothing written there
    expect(new Set(recordReads(w))).toEqual(new Set([`${HERE}/${SELF}.json`, `${OTHER}/local_p2.json`]))
    expect(w.written.filter(f => f.path.includes('claude-code-sessions'))).toEqual([])
  })

  test('back in the other profile (the thread is in the app\'s list again): the link was there all along, and the update goes into that thread by itself', LONG, async ($, on) => {
    const w = awayWorld(on)
    await tickOnce($, w)
    await after(w, 20)
    expect(sends(w)).toEqual([])
    // the person switches profiles: the thread is this app's again
    w.threads.set('local_p2', thread('local_p2', 'Roof quote', 2))
    await after(w, 20)
    await w.clock.advance(3_000)
    expect(sends(w).map(c => c.args.session_id)).toEqual(['local_p2'])
    expect(records(w).map(r => [r.pid, r.sid, r.ok])).toEqual([[ACME, 'local_p2', true]])
    expect(starts(w)).toEqual([])
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_p2' })
  })

  test('the same where this thread\'s own record cannot be read: a "not found" whose record is open counts as the other profile\'s, after the app is asked', LONG, async ($, on) => {
    const w = awayWorld(on, { files: rec(OTHER, 'local_p2') })
    await tickOnce($, w)
    expect(askedById(w, 'local_p2').length).toBeGreaterThan(0)
    await after(w, 30)
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_p2' })
    expect(starts(w)).toEqual([])
  })

  for (const [name, files] of [
    ['its record says archived', { ...mine, ...rec(OTHER, 'local_p2', true) }],
    ['its record is in this thread\'s own folder (the app here would have found it)', { ...mine, ...rec(HERE, 'local_p2') }],
    ['its record has not changed in 30 days', { ...mine, ...rec(OTHER, 'local_p2', false, NOW - 31 * 24 * HOUR) }],
    ['there is no record of it at all', { ...mine }],
    ['no records can be listed on this computer', {}],
  ] as Array<[string, Record<string, { text: string; mtimeMs: number }>]>) {
    test(`a linked thread the app here has no such thread for, where ${name}: the link, pin record and name are dropped, as before`, async ($, on) => {
      const w = awayWorld(on, { tools: undefined, files })
      await mm($, '')
      expect(w.stored['mm.links']).toEqual({})
      expect((w.stored['mm.pins'] as Record<string, unknown>).local_p2).toBeUndefined()
      const ui = await pane($)
      // (0.7.5) the client has no thread now, and its one line says so
      expect(await lines(ui)).toContain(`1. ${ACME_FRESH}`)
      await ui.unmount()
    })
  }

  // (0.7.6) the app here showing it archived is what counts, never its record: the link is dropped, and the client's
  // own thread is then brought back (until 0.7.6 it was let go); when the app does not unarchive it, it stays dropped
  for (const [how, more, links] of [
    ['the app unarchives it: brought back and linked again', {}, { [ACME]: 'local_p2' }],
    ['the app does not unarchive it: the link stays dropped', { unarchive: 'refuse' }, {}],
  ] as Array<[string, WorldOptions, Record<string, string>]>) {
    test(`the app showing the thread archived still drops the link, whatever its record says; (0.7.6) ${how}`, async ($, on) => {
      const w = awayWorld(on, { tools: undefined, threads: [thread('local_other', 'Unrelated notes', 100), thread('local_p2', 'Roof quote', 5, { isArchived: true })], files: { ...mine, ...rec(HERE, 'local_p2') }, ...more })
      await mm($, '')
      expect(w.calls.filter(c => c.tool === 'unarchive_session').map(c => c.args.session_id)).toEqual(['local_p2'])
      expect(w.stored['mm.links']).toEqual(links)
    })
  }

  test('forty-five linked threads of the other profile: none asked for by id, at most 40 record files opened in a sync, every link kept', async ($, on) => {
    const pids = Array.from({ length: 45 }, (_, i) => `55555555-5555-4555-8555-${String(i).padStart(12, '0')}`)
    const files: Record<string, { text: string; mtimeMs: number }> = { ...mine }
    for (let i = 0; i < 45; i++) Object.assign(files, rec(OTHER, `local_p${i}`))
    const links = Object.fromEntries(pids.map((pid, i) => [pid, `local_p${i}`]))
    const w = world(on, { feed: acmeOnly(), threads: [thread('local_other', 'Unrelated notes', 100)], files, store: { 'mm.links': links } })
    await mm($, '')
    expect(w.stored['mm.links']).toEqual(links)
    expect(recordReads(w).length).toBeLessThanOrEqual(40)
    // (0.7.35) the ones whose records were not opened this sync: the listing says they are not here, and the app is not asked
    expect(w.calls.filter(c => c.tool === 'get_session' && c.args.session_id !== 'self')).toEqual([])
  })

  test('Start missing threads, pressed in this profile: the client whose thread is in the other profile is one of them, as when its link was dropped; (0.5.25) the words go in the prompt box, kickoffs gives its start, and the link stays until the new thread opens', async ($, on) => {
    const w = awayWorld(on, { feed: feed({ threads: [] }), store: { 'mm.pins': {}, 'mm.titles': {} } })
    await mm($, '')
    const band = await bandOf($)
    expect((await buttons(band)).filter(b => b[0] === 'mm-start-missing')).toEqual([['mm-start-missing', 'Start missing threads (3)']])
    const pressed = band.press({ key: 'mm-start-missing' })
    await w.clock.advance(2_000)
    await pressed
    await band.unmount()
    expect(w.fills).toEqual([START_ALL])
    expect(starts(w)).toEqual([])
    const kicks = await kickoffsOf($)
    expect(kicks.length).toBe(3)
    expect(kicks.some(k => k.arguments.prompt.startsWith(`[mm-link ${ACME}] `))).toBe(true)
    expect((w.stored['mm.links'] as Record<string, string>)[ACME]).toBe('local_p2')
    expect(sends(w)).toEqual([])
  })

  test('the person\'s Start on that row: (0.5.25) the client\'s words in the prompt box, and kickoffs gives its start; (0.7.11) with a hand-over that names the old thread (its record gives no transcript here)', async ($, on) => {
    const w = awayWorld(on)
    await tickOnce($, w)
    const ui = await pane($)
    await ui.press({ key: `start:${ACME}` })
    await ui.unmount()
    expect(w.fills).toEqual([startOf('Acme Roofing')])
    expect(starts(w)).toEqual([])
    // (0.7.11) until 0.7.11 no hand-over at all: the session tools here cannot open the old thread. Its id and name now go
    // in, and its transcript when its record names one (the 0.7.11 tests); this record names none.
    const handover = 'This client\'s last thread is in another Claude profile: thread local_p2 ("Roof quote") for Acme Roofing Pat. The session tools here cannot open it. Its transcript could not be found from here, so carry on from the client\'s project skill and records.'
    expect((await kickoffsOf($, 'acme')).map(k => k.arguments.prompt)).toEqual([stepped(`${ACME_KICKOFF}\n\n${handover}`)])
  })

  // ---- fix 2: a client with no linked thread takes back its marked thread

  test('a client with no linked thread takes back the newest open thread that opened with its marker; recent, so its update goes there by itself, and nothing is started', async ($, on) => {
    const w = world(on, {
      tools: 'start',
      feed: acmeOnly(),
      threads: [thread('local_m1', 'Roof quote', 120), thread('local_m2', 'Acme follow-up', 30)],
      store: { 'mm.marked': { local_m1: ACME, local_m2: ACME }, 'mm.markedAt': { local_m1: NOW - 9 * 24 * HOUR, local_m2: NOW - 3 * 24 * HOUR } },
    })
    await tickOnce($, w)
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_m2' })
    // the bridge's own link, as R1 makes one
    expect(w.stored['mm.auto']).toEqual({ [ACME]: { sid: 'local_m2', miss: 0, made: expect.any(Number) } })
    await after(w, 20)
    await w.clock.advance(3_000)
    expect(sends(w).map(c => c.args.session_id)).toEqual(['local_m2'])
    expect(records(w)[0]?.reason).toBe('something new for the client: drafts ready')
    expect(starts(w)).toEqual([])
    expect(proposals(w)).toEqual([])
  })

  test('its only marked thread is older than 7 business days: taken back all the same, and updated by itself (0.7.6: as any thread)', LONG, async ($, on) => {
    // (a marker 0.5.9 recorded, with no time on record, still counts here)
    const w = world(on, { tools: 'start', feed: acmeOnly(), threads: [thread('local_m1', 'Roof quote', 14 * 24)], store: { 'mm.marked': { local_m1: ACME } } })
    await tickOnce($, w)
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_m1' })
    await after(w, 20)
    await w.clock.advance(3_000)
    expect(sends(w).map(c => c.args.session_id)).toEqual(['local_m1'])
    // (0.7.6) its row says Update, so the reason is the news alone (until 0.7.6, "last thread is from Sep 28, so that
    // thread was updated instead of starting a new one; ...")
    expect(records(w)[0]?.reason).toBe('something new for the client: drafts ready')
    expect(starts(w)).toEqual([])
  })

  for (const [name, files] of [
    ['archived (its record says so)', { ...mine, ...rec(HERE, 'local_m2', true) }],
    ['deleted (no record of it)', { ...mine }],
  ] as Array<[string, Record<string, { text: string; mtimeMs: number }>]>) {
    test(`the newest marked thread is ${name}: the next newest that is open is taken back`, async ($, on) => {
      const w = world(on, {
        feed: acmeOnly(),
        threads: [thread('local_m1', 'Roof quote', 120)],
        files,
        store: { 'mm.marked': { local_m1: ACME, local_m2: ACME }, 'mm.markedAt': { local_m1: NOW - 9 * 24 * HOUR, local_m2: NOW - 3 * 24 * HOUR } },
      })
      await mm($, '')
      expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_m1' })
    })
  }

  test('the newest marked thread is this profile\'s, older than the app\'s list: the app is asked for it by id, and it is taken back', async ($, on) => {
    const w = world(on, {
      feed: acmeOnly(),
      threads: [thread('local_m1', 'Roof quote', 120), thread('local_m2', 'Acme follow-up', 30)],
      unlisted: ['local_m2'],
      files: { ...mine, ...rec(HERE, 'local_m2') },
      store: { 'mm.marked': { local_m1: ACME, local_m2: ACME }, 'mm.markedAt': { local_m1: NOW - 9 * 24 * HOUR, local_m2: NOW - 3 * 24 * HOUR } },
    })
    await mm($, '')
    expect(askedById(w, 'local_m2').length).toBe(1)
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_m2' })
  })

  test('⛔ the newest marked thread cannot be found out about in this sync (the app does not answer for it): no older one is taken past it', async ($, on) => {
    const w = world(on, {
      feed: acmeOnly(),
      threads: [thread('local_m1', 'Roof quote', 120)],
      lookupFails: 'internal error',
      files: { ...mine, ...rec(HERE, 'local_m2') },
      store: { 'mm.marked': { local_m1: ACME, local_m2: ACME }, 'mm.markedAt': { local_m1: NOW - 9 * 24 * HOUR, local_m2: NOW - 3 * 24 * HOUR } },
    })
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({})
  })

  test('the newest marked thread is in the other profile, and none is here: taken back, kept as that profile\'s (its row offers Start here), and nothing is started or sent by itself', LONG, async ($, on) => {
    // (0.7.11) with an older marked thread HERE as well (local_m1, until 0.7.11 part of this test), that one is linked
    // instead: a client's own thread in the profile in use comes first (the 0.7.11 tests)
    const w = world(on, {
      tools: 'start',
      feed: acmeOnly(),
      threads: [thread('local_other', 'Unrelated notes', 100)],
      files: { ...mine, ...rec(OTHER, 'local_m2') },
      store: { 'mm.marked': { local_m2: ACME }, 'mm.markedAt': { local_m2: NOW - 3 * 24 * HOUR } },
    })
    await tickOnce($, w)
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_m2' })
    const ui = await pane($)
    // (0.7.5) a Start here, whose one line does not call it a client with no thread (the why is not drawn)
    expect(await lines(ui)).toContain(`1. ${ACME_ROW}`)
    expect(await buttonsOf(ui, ACME)).toEqual(['Start thread'])
    await ui.unmount()
    await after(w, 30)
    expect(starts(w)).toEqual([])
    // (0.7.35) its one card, which starts nothing
    expect(proposals(w).length).toBe(1)
    expect(sends(w)).toEqual([])
  })

  test('⛔ only the marker counts: a thread whose title looks like the client is never taken back (its row offers it, as before) and nothing is done by itself', LONG, async ($, on) => {
    const w = world(on, { tools: 'start', feed: acmeOnly(), threads: [thread('local_t', 'Acme Roofing: reply to the client', 20)] })
    await tickOnce($, w)
    await after(w, 30)
    expect((w.stored['mm.links'] as Record<string, string>)[ACME]).toBeUndefined()
    expect(starts(w)).toEqual([])
    expect(sends(w)).toEqual([])
  })

  test('⛔ a thread the person unlinked, one marked for another client and one linked to another client are never taken back; (0.5.25) the client waits for the person\'s Start, with no card', async ($, on) => {
    const w = world(on, {
      tools: 'start',
      feed: acmeOnly(),
      threads: [thread('local_u', 'Roof quote', 30), thread('local_o', 'Bolt intake', 40), thread('local_x', 'Notes', 50)],
      store: {
        'mm.marked': { local_u: ACME, local_o: BOLT, local_x: ACME },
        'mm.markedAt': { local_u: NOW - HOUR, local_o: NOW - HOUR, local_x: NOW - HOUR },
        'mm.unlinked': { local_u: NOW - 2 * HOUR },
        'mm.links': { [CEDAR]: 'local_x' },
      },
    })
    await tickOnce($, w)
    await w.clock.advance(3_000)
    expect(starts(w)).toEqual([])
    expect(w.fills).toEqual([])
    expect((w.stored['mm.links'] as Record<string, string>)[ACME]).toBeUndefined()
    expect((w.stored['mm.links'] as Record<string, string>)[CEDAR]).toBe('local_x')
    expect(sends(w)).toEqual([])
    expect((await kickoffsOf($)).map(k => k.arguments.prompt.slice(0, 47))).toEqual([`[mm-link ${ACME}] `])
  })

  test('a client that already has a linked thread keeps it: an older or a newer marked thread does not take it here', async ($, on) => {
    const w = world(on, {
      feed: acmeOnly(),
      threads: [thread('local_a', 'Roof quote', 10), thread('local_m2', 'Acme follow-up', 3)],
      store: { 'mm.links': { [ACME]: 'local_a' }, 'mm.marked': { local_m2: ACME }, 'mm.markedAt': { local_m2: NOW - HOUR } },
    })
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_a' })
  })
})
