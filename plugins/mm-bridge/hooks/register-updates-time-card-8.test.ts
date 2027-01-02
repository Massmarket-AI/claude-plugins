// The bridge against a pretend desktop app, feed and store. This file tests a client's thread updated by itself
// (0.5.11), time tracking and quote lines (0.6.0 to 0.7.1), one thread per client, profile switches and pins (0.7.5 to
// 0.7.23), and the reply-package card, Team now and top-level threads (0.7.26 to 0.7.44).
//
// Moved here from register.test.ts on 2026-11-11. Why it is two files: the top of register-world.test-helper.ts, which
// holds the world and helpers the two share.
//
// Split in three on 2026-12-17 so that no file comes near the test runner's limit of 600 seconds a file on a slow CI
// runner: register-updates-time-card.test.ts, register-updates-time-card-2.test.ts and register-updates-time-card-3.test.ts. This is part 1.
// Halved on 2027-01-01 for the same limit on our own runner, where a test takes about 3 times as long as on GitHub's Mac:
// register-updates-time-card.test.ts and register-updates-time-card-4.test.ts. No test changed.
// Then halved again the same day: register-updates-time-card.test.ts and register-updates-time-card-8.test.ts.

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

// ======================================================================== 0.5.11

describe('0.5.11: a client\'s thread updated by itself (Rob, 10-15: "I think we should start updating threads automatically")', () => {
  const notices = (w: { written: Array<{ path: string; text: string }> }) => w.written.filter(f => f.path.endsWith('bridge-notices.log')).at(-1)?.text ?? ''
  /**
   * (0.5.13) Every line written to the notice log that matches, over all its writes: the pretend disk does not read back
   * what was written, so each write holds the one line written then (`notices` is only the last).
   */
  const noticeLines = (w: { written: Array<{ path: string; text: string }> }, re: RegExp) =>
    w.written.filter(f => f.path.endsWith('bridge-notices.log')).flatMap(f => f.text.split('\n')).filter(l => re.test(l))
  const bandLines = async ($: Engine) => {
    const band = await bandOf($)
    const out = await lines(band)
    await band.unmount()
    return out
  }
  type Rec = { at: number; pid: string; client: string; sig: string; sid: string; by: string; ok: boolean | null; reason: string; from?: number }
  const records = (w: { stored: Record<string, unknown> }) => (w.stored['mm.autoupdates'] ?? []) as Rec[]
  const after = async (w: { clock: { advance: (ms: number) => Promise<void> } }, minutes: number) => {
    for (let i = 0; i < minutes; i++) await w.clock.advance(60_000)
  }
  /** Acme alone: drafts ready, covering mail three hours old; nothing else in the feed. */
  const acmeOnly = (over: Record<string, unknown> = {}): Feed => {
    const f = feed({ mail: [], tickets: {}, threads: [] })
    f.drafts = (f.drafts ?? []).map(d => ({ ...d, ...over }))
    return f
  }
  /** Acme's thread is another one, linked by the person. */
  const linkedWorld = (on: On, more: WorldOptions = {}) => world(on, { feed: acmeOnly(), threads: [thread('local_a', 'Roof quote', 30)], store: { 'mm.links': { [ACME]: 'local_a' } }, ...more })
  const boltMail = (hoursAgo: number) => mailFor(BOLT, 'Bolt Staffing (Sam)', hoursAgo)

  /**
   * (Review of PR #15, F3) The first sync (at NOW + 4 s) is when this bridge first sees a client; the syncs come every
   * five minutes on the minute ticks after it (6, 11, 16 minutes on): the one at 11 minutes is the first to find it
   * seen for 10 minutes, and its update goes 1 to 3 seconds later.
   */
  const seenTen = async (w: { clock: { advance: (ms: number) => Promise<void> } }) => {
    await after(w, 11)
    await w.clock.advance(3_000)
  }
  /** (Review of PR #15) To the sync at 11 minutes: its claim made, its send not yet (1 to 3 seconds on). */
  const toClaim = async (w: { clock: { advance: (ms: number) => Promise<void> } }) => {
    await after(w, 10)
    await w.clock.advance(56_000)
  }

  test('drafts ready with a message 15 minutes old: it goes 10 minutes after this bridge first saw it, without waiting the 120', LONG, async ($, on) => {
    const w = world(on, {
      feed: feed({ drafts: [packageFor(BOLT, 'Bolt Staffing (Sam)', { covers_through: ago(0.25) })], tickets: {}, mail: [boltMail(0.25)] }),
      threads: [thread('local_b', 'Staffing plan', 20)],
      store: { 'mm.links': { [BOLT]: 'local_b' } },
    })
    await tickOnce($, w)
    await seenTen(w)
    expect(sends(w).map(c => c.args.session_id)).toEqual(['local_b'])
    expect(String(sends(w)[0]?.args.message)).toBe(markerFirst(`New since this thread last worked on this client: 1 message waiting.\n${NOT_TAKEN(BOLT, 'Bolt Staffing (Sam)')}`))
  })

  test('a task alone: it goes 10 minutes after this bridge first saw it (its due time is not asked)', LONG, async ($, on) => {
    // ((0.7.101) into a thread used half an hour ago, whose prompt cache still holds: tasks alone wait for one, store-traffic.test.ts)
    const w = world(on, { feed: feed({ drafts: [], mail: [] }), threads: [thread('local_c', 'Dental intake', 0.5)], store: { 'mm.links': { [CEDAR]: 'local_c' } } })
    await tickOnce($, w)
    await seenTen(w)
    expect(sends(w).map(c => [c.args.session_id, c.args.message])).toEqual([['local_c', markerFirst(`New since this thread last worked on this client: 1 task due.\n${CEDAR_KICKOFF}`)]])
  })

  // ---- (review of PR #15, F3) the package the thread was asked to build is the thread's own work: P4 and P4b
  /**
   * Bolt's case 6 sent by itself, two hours after its mail was first seen ((0.7.14) its follow-up, after the update at 10
   * minutes that said the drafts follow): the world, and the time it went.
   */
  const boltPrepSent = async ($: Engine, on: On) => {
    const mail = boltMail(2)
    const w = world(on, { feed: feed({ drafts: [], tickets: {}, mail: [mail] }), threads: [thread('local_b', 'Staffing plan', 20)], store: { 'mm.links': { [BOLT]: 'local_b' } } })
    await tickOnce($, w)
    await after(w, 122)
    await w.clock.advance(3_000)
    expect(sends(w).length).toBe(2)
    return { w, mail }
  }
  for (const [name, over] of [
    ['[P4b] no time on it, as the live feed has it', {}],
    ['[P4] its own `updated_at`', { updated_at: 'now' }],
  ] as const) {
    test(`⛔ (review of PR #15, F3) ${name}: the package its prep built is recorded as what the thread has, and nothing more is sent`, LONG, async ($, on) => {
      const { w, mail } = await boltPrepSent($, on)
      const had = (w.stored['mm.sent'] as Record<string, { sig: string; prep?: boolean }>)[BOLT]
      expect(had?.prep).toBe(true)
      // the auto turn ran prep (client-reply-prep §2): a package now exists, prepared, covering the message
      const extra = 'updated_at' in over ? { updated_at: new Date(w.clock.now()).toISOString() } : {}
      w.setFeed(feed({ drafts: [packageFor(BOLT, 'Bolt Staffing (Sam)', { covers_through: ago(1.9), ...extra })], tickets: {}, mail: [mail] }))
      await after(w, 30)
      expect(sends(w).length).toBe(2)
      const now = (w.stored['mm.sent'] as Record<string, { sig: string; prep?: boolean; sid: string }>)[BOLT]
      expect(now?.sid).toBe('local_b')
      expect(now?.sig).not.toBe(had?.sig)
      expect(now?.prep).toBeUndefined()
      expect(notices(w)).toContain(`not updated Bolt Staffing (${BOLT}) sig`)
      expect(notices(w)).toContain('in local_b: its package is the thread\'s own work (it was asked to build it)')
      expect(notices(w).match(/its package is the thread's own work/g)?.length).toBe(1)
      // the row says the thread has it
      const ui = await pane($)
      expect(await buttonsOf(ui, BOLT)).toEqual([])
      await ui.unmount()
    })
  }

  test('(review of PR #15, F3) a client message after the send: the package is not only the thread\'s own work; it goes, 10 minutes after it was first seen', LONG, async ($, on) => {
    const { w, mail } = await boltPrepSent($, on)
    const newer = mailFor(BOLT, 'Bolt Staffing (Sam)', 0, { message_id_key: 'bolt-newer', received_at: new Date(w.clock.now() + 60_000).toISOString() })
    await after(w, 2)
    w.setFeed(feed({ drafts: [packageFor(BOLT, 'Bolt Staffing (Sam)', { covers_through: ago(1.9) })], tickets: {}, mail: [mail, newer] }))
    await after(w, 20)
    expect(sends(w).length).toBe(3)
    expect(String(sends(w)[2]?.args.message).startsWith(`[mm-link ${BOLT}] New since this thread last worked on this client: `)).toBe(true)
    expect(notices(w)).not.toContain('its package is the thread\'s own work')
  })

  // ---- (0.7.9) Elm Properties, 2026-10-29: Rob pressed Update on mail with no drafts at 7:00 PM ET; the thread built and
  // picked up the package at 7:09, and the row said Update again, the bridge about to send the thread its own package
  for (const [name, over] of [
    ['picked up by the person, as the Kin thread did', heldBy(ME, { picked_up_at: ago(0.1) })],
    ['prepared', {}],
  ] as const) {
    test(`⛔ (0.7.9) Update pressed on mail with no drafts asks the thread to build them; the package it builds, ${name}, is its own work, never sent to it as new`, LONG, async ($, on) => {
      rowsAsBefore(on)
      const mail = boltMail(0.5)
      const w = world(on, { feed: feed({ drafts: [], tickets: {}, mail: [mail] }), threads: [thread('local_b', 'Staffing plan', 20)], store: { 'mm.links': { [BOLT]: 'local_b' } } })
      await tickOnce($, w)
      const ui = await pane($)
      await ui.press({ key: `update:${BOLT}` })
      await ui.unmount()
      expect(sends(w).map(c => c.args.session_id)).toEqual(['local_b'])
      expect(String(sends(w)[0]?.args.message)).toContain('no package exists yet, so run prep first')
      // the press records that it asked for the package, as an update sent by itself does
      expect((w.stored['mm.sent'] as Record<string, { prep?: boolean }>)[BOLT]?.prep).toBe(true)
      // the thread runs prep: a package now exists, covering the message
      w.setFeed(feed({ drafts: [packageFor(BOLT, 'Bolt Staffing (Sam)', { covers_through: ago(0.5), ...over })], tickets: {}, mail: [mail] }))
      await after(w, 30)
      expect(sends(w).length).toBe(1)
      expect(noticeLines(w, /in local_b: its package is the thread's own work \(it was asked to build it\)/).length).toBe(1)
      const now = (w.stored['mm.sent'] as Record<string, { prep?: boolean; sid: string }>)[BOLT]
      expect(now?.sid).toBe('local_b')
      expect(now?.prep).toBeUndefined()
      // the row says the thread has it
      const again = await pane($)
      expect(await buttonsOf(again, BOLT)).toEqual(['Open thread', 'Drafts'])
      await again.unmount()
    })
  }

  test('(0.7.9) a press that does not ask for the package records no such thing: a client message after it still goes to the thread', LONG, async ($, on) => {
    rowsAsBefore(on)
    const w = linkedWorld(on)
    await tickOnce($, w)
    const ui = await pane($)
    await ui.press({ key: `update:${ACME}` })
    await ui.unmount()
    expect(sends(w).map(c => c.args.session_id)).toEqual(['local_a'])
    expect((w.stored['mm.sent'] as Record<string, { prep?: boolean }>)[ACME]?.prep).toBeUndefined()
  })

  // ---- (0.7.9, Rob 2026-10-29: "It seems like the threads aren't auto-updating anymore. They're not repinning
  // themselves.") A row whose thread is due to be updated by itself says when, and so does its thread's part of the pane
  /** (0.7.9) The line the pane draws right under Bolt's row. */
  // (0.7.73) the line under Bolt's You row's line of pace, by when, pin and why
  const underBolt = async (ui: Drawing): Promise<string | undefined> => {
    const all = await lines(ui)
    const at = all.findIndex(l => /^\d+\. Bolt Staffing: /.test(l))
    return at < 0 ? undefined : all[at + 2]
  }
  /**
   * (0.7.9) When the first sync (at NOW + 4 s) first saw Bolt's mail, plus the 10 minutes ((0.7.14) until 0.7.14 "when the
   * drafts are ready (by" 120 minutes after it)").
   */
  const BOLT_BY = `updates itself at about ${clockText(NOW + 4_000 + 10 * 60_000, NOW)}`

  test('(0.7.9) mail with no drafts: its row says its thread updates itself at about 10 minutes after the mail was first seen ((0.7.14) never "when the drafts are ready"); then the drafts, at about when; then nothing', LONG, async ($, on) => {
    const w = world(on, { feed: feed({ drafts: [], tickets: {}, mail: [boltMail(0.5)] }), threads: [thread('local_b', 'Staffing plan', 20)], store: { 'mm.links': { [BOLT]: 'local_b' } } })
    await tickOnce($, w)
    const ui = await pane($)
    expect(BOLT_BY).toBe(SOON)
    expect(await underBolt(ui)).toBe(BOLT_BY)
    expect(await buttonsOf(ui, BOLT)).toEqual([])
    await ui.unmount()
    // the update goes at its time, saying the drafts follow, and the row says the thread has it
    await after(w, 11)
    await w.clock.advance(3_000)
    expect(sends(w).map(c => c.args.session_id)).toEqual(['local_b'])
    const told = await pane($)
    expect(await buttonsOf(told, BOLT)).toEqual([])
    expect((await lines(told)).join('\n')).not.toContain('updates itself')
    await told.unmount()
    // the drafts are ready: they go ten minutes after they were first seen, and the row says about when
    w.setFeed(feed({ drafts: [packageFor(BOLT, 'Bolt Staffing (Sam)', { covers_through: ago(0.4) })], tickets: {}, mail: [boltMail(0.5)] }))
    await after(w, 6)
    const ready = await pane($)
    expect(await underBolt(ready)).toMatch(/updates itself at about \d{1,2}(:\d\d)? (AM|PM)$/)
    await ready.unmount()
    await after(w, 11)
    await w.clock.advance(3_000)
    expect(sends(w).map(c => c.args.session_id)).toEqual(['local_b', 'local_b'])
    // and once the thread has it, no row says it
    const done = await pane($)
    expect((await lines(done)).join('\n')).not.toContain('updates itself')
    await done.unmount()
  })

  test('(0.7.9) in the client\'s own thread: its part of the pane and the note say the same', LONG, async ($, on) => {
    const w = world(on, { feed: feed({ drafts: [], tickets: {}, mail: [boltMail(0.5)] }), store: { 'mm.links': { [BOLT]: SELF } } })
    await tickOnce($, w)
    const view = await $.ui.mount({ plugin: 'mm-bridge', surface: 'desktop', component: 'Pane', requestId: 'mm-view', props: { ...PANE, title: 'Bolt Staffing' } })
    expect((await view.find({ type: 'Markdown' }))?.text ?? '').toContain(`\n\nThis thread ${BOLT_BY}.`)
    await view.unmount()
    expect(w.appended.length).toBe(1)
    expect(w.appended[0]).toContain(`no reply drafts are prepared yet. This thread ${BOLT_BY}. Nothing has been sent.`)
  })

  for (const [name, opts] of [
    ['auto is off (/mm auto off)', { 'mm.autostart': { on: false } }],
    ['the bridge is paused', { 'mm.paused': true }],
  ] as const) {
    test(`(0.7.9) ${name}: no row says its thread updates itself`, async ($, on) => {
      const w = world(on, { feed: feed({ drafts: [], tickets: {}, mail: [boltMail(0.5)] }), threads: [thread('local_b', 'Staffing plan', 20)], store: { 'mm.links': { [BOLT]: 'local_b' }, ...opts } })
      await tickOnce($, w)
      const ui = await pane($)
      expect((await lines(ui)).join('\n')).not.toContain('updates itself')
      await ui.unmount()
    })
  }

  const SENT = ago(1)
  const skipped: Array<[string, WorldOptions]> = [
    ['a client a teammate has (With a teammate)', { feed: feed({ drafts: [packageFor(BOLT, 'Bolt Staffing (Sam)', heldBy(TEAMMATE_B))], tickets: {}, mail: [boltMail(2)] }), threads: [thread('local_b', 'Staffing plan', 20)], store: { 'mm.links': { [BOLT]: 'local_b' } } }],
    ['a package someone else holds, on a client listed for a task of the person\'s own', { feed: feed({ drafts: [packageFor(CEDAR, 'Cedar Dental', heldBy(TEAMMATE_B))], mail: [] }), threads: [thread('local_c', 'Dental intake', 20)], store: { 'mm.links': { [CEDAR]: 'local_c' } } }],
    ['a client whose reply the server is checking', { feed: acmeOnly({ last_outbound_at: ago(0.5), checked_send_at: ago(2) }), threads: [thread('local_a', 'Roof quote', 30)], store: { 'mm.links': { [ACME]: 'local_a' } } }],
    ['a client still open after our reply (Claim is the person\'s)', { feed: acmeOnly({ last_outbound_at: SENT, checked_send_at: SENT, checked_at: ago(0.1), still_open: ['the logo file'], answered: [] }), threads: [thread('local_a', 'Roof quote', 30)], store: { 'mm.links': { [ACME]: 'local_a' } } }],
    // (0.7.12) until 0.7.12 this client was under Older; it is in no list now, and still never updated by itself
    ['a client whose only mail was due before the cut', { feed: feed({ drafts: [], tickets: {}, mail: [mailFor(ACME, 'Acme Roofing — Pat', 10 * 24)] }), threads: [thread('local_a', 'Roof quote', 30)], store: { 'mm.links': { [ACME]: 'local_a' } } }],
    ['a client whose linked thread is the one running the sync', { feed: acmeOnly(), store: { 'mm.links': { [ACME]: SELF } } }],
    ['a client whose linked thread the sync could not see', { feed: acmeOnly(), threads: [thread('local_a', 'Roof quote', 30)], unlisted: ['local_a'], lookupFails: 'no answer', store: { 'mm.links': { [ACME]: 'local_a' } } }],
    ['a client whose row only suggests a thread by its title', { feed: acmeOnly(), threads: [thread('local_t', 'Acme Roofing: roof quote', 30)] }],
    ['a client with no thread (its thread is started, never updated)', { feed: acmeOnly() }],
  ]
  for (const [name, opts] of skipped) {
    test(`⛔ never ${name}`, LONG, async ($, on) => {
      const w = world(on, opts)
      await tickOnce($, w)
      await after(w, 30)
      expect(sends(w)).toEqual([])
      expect(records(w)).toEqual([])
      expect(w.prompts).toEqual([])
    })
  }

  const changed: Array<[string, Record<string, string>]> = [
    ['a thread the person made another client\'s meanwhile', { [BOLT]: 'local_a' }],
    ['a client the person unlinked meanwhile', {}],
  ]
  for (const [name, change] of changed) {
    test(`⛔ re-checked once the claim has held: ${name} gets nothing, and nothing writes the link back`, async ($, on) => {
      const w = linkedWorld(on)
      await tickOnce($, w)
      await toClaim(w)
      // between the choice and the send (the claim is checked 1 to 3 seconds on)
      expect(Object.keys(w.stored['mm.updating'] as object).length).toBe(1)
      w.stored['mm.links'] = change
      await w.clock.advance(3_000)
      expect(sends(w)).toEqual([])
      expect(records(w)).toEqual([])
      expect(w.stored['mm.updating']).toEqual({})
      expect(w.stored['mm.links']).toEqual(change)
    })
  }
})
