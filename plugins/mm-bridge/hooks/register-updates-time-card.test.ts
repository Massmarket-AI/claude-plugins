// The bridge against a pretend desktop app, feed and store. This file tests a client's thread updated by itself
// (0.5.11), time tracking and quote lines (0.6.0 to 0.7.1), one thread per client, profile switches and pins (0.7.5 to
// 0.7.23), and the reply-package card, Team now and top-level threads (0.7.26 to 0.7.44).
//
// Moved here from register.test.ts on 2026-11-11. Why it is two files: the top of register-world.test-helper.ts, which
// holds the world and helpers the two share.
//
// Split in three on 2026-12-17 so that no file comes near the test runner's limit of 600 seconds a file on a slow CI
// runner: register-updates-time-card.test.ts, register-updates-time-card-2.test.ts and register-updates-time-card-3.test.ts. This is part 1.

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
  /** (0.5.11, Opus 10-15) Update's message for Acme, drafts ready, in the words that never take the package. */
  const ACME_UPDATE = markerFirst(`New since this thread last worked on this client: drafts ready.\n${NOT_TAKEN(ACME, 'Acme Roofing Pat')}`)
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

  test('Update\'s own message goes once, by itself, into the client\'s linked thread, (review of PR #15, F3) 10 minutes after this bridge first saw it; never twice; something new goes once more, 10 minutes after it is first seen', LONG, async ($, on) => {
    const w = linkedWorld(on)
    await tickOnce($, w)
    // the first sync is when this bridge first saw it: nothing yet, nor at the sync six minutes on
    await w.clock.advance(3_000)
    expect(sends(w)).toEqual([])
    await after(w, 10)
    expect(sends(w)).toEqual([])
    // the sync at 11 minutes: sent once this session's claim has held, a second or three on
    const read = closeouts(w)
    await after(w, 1)
    await w.clock.advance(3_000)
    expect(sends(w).map(c => [c.args.session_id, c.args.message])).toEqual([['local_a', ACME_UPDATE]])
    expect(records(w).map(r => [r.pid, r.sid, r.ok, r.by, r.client])).toEqual([[ACME, 'local_a', true, SELF, 'Acme Roofing']])
    expect((w.stored['mm.sent'] as Record<string, { sid: string }>)[ACME]?.sid).toBe('local_a')
    expect(w.stored['mm.updating']).toEqual({})
    // (0.7.77, Rob 2026-11-25: "The way it was before was good for that") the band says so again, as until 0.7.72
    expect((await bandLines($)).join(' ')).toContain('Updated Acme Roofing\'s thread.')
    expect(notices(w)).toMatch(new RegExp(`updated Acme Roofing \\(${ACME}\\) sig [0-9a-f]{8} in local_a: something new for the client: drafts ready`))
    // nothing opened, nothing typed, nothing said in the pane
    expect([w.ran, w.opened, w.toasts, w.prompts]).toEqual([[], [], [], []])
    // the sync's read, the update's own read before the send, and once more for the list after it
    expect(closeouts(w) - read).toBe(3)
    // the list was brought up to date: the row reads that the thread has it
    const ui = await pane($)
    expect(await buttonsOf(ui, ACME)).toEqual([])
    await ui.unmount()
    // never twice: half an hour of syncs
    await after(w, 30)
    expect(sends(w).length).toBe(1)
    // something new: the package is rebuilt; it goes once this bridge has seen it for 10 minutes, and once only
    w.setFeed(acmeOnly({ updated_at: new Date(w.clock.now()).toISOString() }))
    await after(w, 6)
    expect(sends(w).length).toBe(1)
    await after(w, 14)
    expect(sends(w).length).toBe(2)
    await after(w, 20)
    expect(sends(w).length).toBe(2)
    expect(records(w).map(r => r.ok)).toEqual([true, true])
  })

  // (Review of PR #15, F3: the live feed gives no time for a package's drafts) the wait is measured from when this
  // bridge first saw the client as it is now, never from the feed's own times
  test('(review of PR #15, F3) a package the feed dates a day back, and one it gives no time at all, still wait 10 minutes from the first sync that saw them', LONG, async ($, on) => {
    const w = linkedWorld(on, { feed: acmeOnly({ covers_through: ago(30), updated_at: ago(24) }) })
    await tickOnce($, w)
    await after(w, 10)
    expect(sends(w)).toEqual([])
    await after(w, 1)
    await w.clock.advance(3_000)
    expect(sends(w).map(c => c.args.session_id)).toEqual(['local_a'])
    // what this bridge has seen of the client is on record: since the first sync, with no mail waiting
    const seen = w.stored['mm.firstSeen'] as Record<string, { sig: string; at: number; mail: number }>
    expect(Object.keys(seen)).toEqual([ACME])
    expect(seen[ACME]?.at).toBe(NOW + 4_000)
    expect(seen[ACME]?.mail).toBe(0)
  })

  test('(review of PR #15, F3) a package rebuilt under the bridge\'s eyes waits 10 minutes from the first sync that saw it rebuilt', LONG, async ($, on) => {
    const w = linkedWorld(on, { feed: acmeOnly({ updated_at: ago(5 / 60) }) })
    await tickOnce($, w)
    await seenTen(w)
    expect(sends(w).map(c => c.args.session_id)).toEqual(['local_a'])
  })

  // ⛔ (0.7.14, Rob 2026-10-30: "I'm not sure why I need to click Update. It should automatically update") Jason's email of
  // 10-30 sat as Update on his pinned thread's row for two hours while Lane-2 had not drafted: the mail goes in now
  test('(0.7.14) messages and no drafts: it goes 10 minutes after this bridge first saw the mail, however old the mail itself, saying the drafts follow; with none 120 minutes after, the thread is asked for prep, once', LONG, async ($, on) => {
    const w = world(on, { feed: feed({ drafts: [], tickets: {}, mail: [boltMail(5)] }), threads: [thread('local_b', 'Staffing plan', 20)], store: { 'mm.links': { [BOLT]: 'local_b' } } })
    await tickOnce($, w)
    await after(w, 10)
    expect(sends(w)).toEqual([])
    expect(records(w)).toEqual([])
    // the sync at 11 minutes: seen unchanged for 10, though the mail is five hours old and no drafts are ready
    await after(w, 1)
    await w.clock.advance(3_000)
    expect(sends(w).map(c => c.args.session_id)).toEqual(['local_b'])
    // (review of PR #15, F4) the marker first, then Update's first line, then words that build nothing: the drafts follow
    const first = String(sends(w)[0]?.args.message)
    expect(first.startsWith(`[mm-link ${BOLT}] New since this thread last worked on this client: 1 message waiting.\nBolt Staffing (Sam) (OW project ${BOLT}) needs a reply: `)).toBe(true)
    expect(first).toContain('Lane-2 is building the reply drafts, and they come into this thread as a second update once they are ready. Load the client\'s project skill first, then show me what the client sent and what is due, and wait for me. Do not run prep before the drafts come unless I ask you to.')
    expect(first).not.toContain('run prep (§2)')
    // on record as told the drafts follow, never as asked to build them
    expect((w.stored['mm.sent'] as Record<string, { prep?: boolean; wait?: boolean }>)[BOLT]).toMatchObject({ sid: 'local_b', wait: true })
    expect((w.stored['mm.sent'] as Record<string, { prep?: boolean }>)[BOLT]?.prep).toBeUndefined()
    // no drafts by the sync at 117 minutes (the syncs run five minutes from the one after the update): nothing more
    await after(w, 108)
    expect(sends(w).length).toBe(1)
    // the sync at 122 minutes: 120 and more since the mail was first seen, and still no package: case 6 sent by itself,
    // with no "New since" line, once
    await after(w, 3)
    await w.clock.advance(3_000)
    expect(sends(w).map(c => c.args.session_id)).toEqual(['local_b', 'local_b'])
    const second = String(sends(w)[1]?.args.message)
    expect(second.startsWith(`[mm-link ${BOLT}] Bolt Staffing (Sam) (OW project ${BOLT}) needs a reply: 1 client message(s) waiting`)).toBe(true)
    expect(second).toContain('no package exists yet, so run prep (§2) to build one, then show the one-package page without taking the package: no pickup call until I answer here.')
    expect((w.stored['mm.sent'] as Record<string, { prep?: boolean; wait?: boolean }>)[BOLT]).toMatchObject({ sid: 'local_b', prep: true })
    expect((w.stored['mm.sent'] as Record<string, { wait?: boolean }>)[BOLT]?.wait).toBeUndefined()
    expect(records(w).map(r => r.sig.endsWith('+prep'))).toEqual([false, true])
    expect(notices(w)).toContain('its reply drafts did not come: it is asked to build them')
    await after(w, 60)
    expect(sends(w).length).toBe(2)
  })

  test('(0.7.14) messages and no drafts, then drafts ready: the mail goes at 10 minutes, and the drafts as a second update 10 minutes after they were first seen; never prep', LONG, async ($, on) => {
    const w = world(on, { feed: feed({ drafts: [], tickets: {}, mail: [boltMail(1)] }), threads: [thread('local_b', 'Staffing plan', 20)], store: { 'mm.links': { [BOLT]: 'local_b' } } })
    await tickOnce($, w)
    await after(w, 30)
    expect(sends(w).map(c => c.args.session_id)).toEqual(['local_b'])
    expect(String(sends(w)[0]?.args.message)).toContain('Lane-2 is building the reply drafts')
    // Lane-2 has the drafts ready (no time on them, as the live feed has it)
    w.setFeed(feed({ drafts: [packageFor(BOLT, 'Bolt Staffing (Sam)', { covers_through: ago(0.5) })], tickets: {}, mail: [boltMail(1)] }))
    await after(w, 5)
    expect(sends(w).length).toBe(1)
    await after(w, 11)
    expect(sends(w).map(c => c.args.session_id)).toEqual(['local_b', 'local_b'])
    expect(String(sends(w)[1]?.args.message)).toBe(markerFirst(`New since this thread last worked on this client: 1 message waiting.\n${NOT_TAKEN(BOLT, 'Bolt Staffing (Sam)')}`))
    // the drafts came: nothing asks for prep, two hours on
    await after(w, 120)
    expect(sends(w).length).toBe(2)
  })

  // ⛔ (0.7.14, Rob 2026-10-30: "if a new thread is recommended, the chip should show up in the old thread, and it should
  // be pinned") a thread a fresh one would save on is updated as any other, and asked to put up a card for a fresh one,
  // there. (0.7.78, Rob 2026-11-25) Saving on it is the thread's cost to keep going, from its own note (`mm.cost`): never
  // its transcript, and never a thread being worked on.
  const ACME_CLI = '0e7a1c2d-3b4f-4a5e-8c6d-7e8f9a0b1c2d'
  const transcriptOf = (cwd: string) => `/home/someone/.claude/projects/${cwd.replace(/[^A-Za-z0-9]/g, '-')}/${ACME_CLI}.jsonl`
  const costWorld = (on: On, cost: Record<string, unknown> | undefined, over: { hoursAgo?: number; transcriptBytes?: number } = {}) =>
    linkedWorld(on, {
      threads: [thread('local_a', 'Roof quote', over.hoursAgo ?? 30, { cwd: '/home/someone/Clients' })],
      store: {
        'mm.links': { [ACME]: 'local_a' },
        'mm.threads': { [ACME_CLI]: { app: 'local_a', at: NOW - HOUR } },
        ...(cost ? { 'mm.cost': { [ACME_CLI]: cost } } : {}),
      },
      ...(over.transcriptBytes ? { files: { [transcriptOf('/home/someone/Clients')]: { text: '', mtimeMs: NOW - HOUR, size: over.transcriptBytes } } } : {}),
    })

  test('(0.7.78; 0.7.109 450K) a thread that has sat 30 hours at 450K tokens: its update by itself ends with the paragraph that asks it to put up a card for a fresh thread', LONG, async ($, on) => {
    const w = costWorld(on, { at: NOW - 30 * HOUR, life: '1h', tokens: 450_000 })
    await tickOnce($, w)
    await seenTen(w)
    expect(sends(w).map(c => c.args.session_id)).toEqual(['local_a'])
    const reading = { tokens: 450_000, idleMs: 30 * HOUR, isCold: true, life: '1h' as const, saving: freshSaving(450_000, true) }
    expect(String(sends(w)[0]?.args.message)).toBe(`${ACME_UPDATE}\n\n${freshParagraph('Acme Roofing Pat', reading)}`)
    expect(String(sends(w)[0]?.args.message)).toContain('This thread re-reads 450K tokens on every step and has sat 30 hours since it last worked')
    expect(String(sends(w)[0]?.args.message)).toContain('call mm with "kickoffs Acme Roofing Pat" and propose that thread with start_session using exactly the title, prompt and background it gives, leaving out its cwd (the app refuses a proposal card that carries a folder), with initiation "own_initiative"')
    // no transcript was read
    expect(w.reads.filter(r => r.endsWith('.jsonl'))).toEqual([])
    // ⛔ nothing started, minted or proposed by the bridge
    expect(w.acted().filter(c => c.tool !== 'send_message')).toEqual([])
  })

  // the update goes once the bridge has seen the item 10 minutes (`seenTen`): the thread has sat 21 minutes by then
  test('(0.7.78; 0.7.109 450K) a 450K thread last worked 10 minutes before the update was due, on a five-minute cache: lapsed, so it gets the card, which says five minutes (on an hour\'s cache it would not: below)', LONG, async ($, on) => {
    const w = costWorld(on, { at: NOW - 10 * 60_000, life: '5m', tokens: 450_000 }, { hoursAgo: 1 / 6 })
    await tickOnce($, w)
    await seenTen(w)
    expect(sends(w).map(c => c.args.session_id)).toEqual(['local_a'])
    expect(String(sends(w)[0]?.args.message)).toMatch(/\n\nThis thread re-reads 450K tokens on every step and has sat 2\d minutes since it last worked, longer than its cache keeps \(five minutes\), so a fresh thread \(about 215K once it has loaded the client's project skill and client-reply-prep\) would save about 52% of what comes next\. Unless this thread/)
  })

  test('(0.7.78) each main-loop turn notes the thread\'s own cost in `mm.cost`: when, the cache life its writes named, the context its last call re-read; a sub-agent\'s turn notes nothing', async ($, on) => {
    const w = world(on, {})
    let tokens = 320_000
    on('session.usage', () => ({ value: { startedAt: 0, rateLimits: [], context: { tokens, window: 1_000_000, percent: 32 } } }) as never)
    const cost = () => (w.stored['mm.cost'] as Record<string, unknown> | undefined)?.[SELF_CLI]
    const t0 = await w.clock.now()
    await $.turn.start({ text: 'go', turnId: 't1' })
    await w.clock.advance(100)
    // no life named yet: an hour's
    expect(cost()).toEqual({ at: t0, life: '1h', tokens: 320_000 })
    await w.clock.advance(60_000)
    tokens = 340_000
    await $.turn.complete({ answer: '', durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer', usage: { input_tokens: 10, output_tokens: 10, cache_read_input_tokens: 1000, cache_creation_input_tokens: 500, ephemeral_5m_input_tokens: 500, ephemeral_1h_input_tokens: 0 } } as never)
    await w.clock.advance(100)
    expect(cost()).toEqual({ at: t0 + 60_100, life: '5m', tokens: 340_000 })
    // a sub-agent's turn: its context is not this thread's
    tokens = 30_000
    await w.clock.advance(60_000)
    await $.turn.complete({ answer: '', durationMs: 1, isAborted: false, turnId: 't2', reason: 'answer', agentId: 'agent-1', usage: { ephemeral_1h_input_tokens: 500 } } as never)
    await w.clock.advance(100)
    expect(cost()).toEqual({ at: t0 + 60_100, life: '5m', tokens: 340_000 })
    // an hour's cache named again
    tokens = 360_000
    await $.turn.complete({ answer: '', durationMs: 1, isAborted: false, turnId: 't3', reason: 'answer', usage: { ephemeral_1h_input_tokens: 500 } } as never)
    await w.clock.advance(100)
    expect(cost()).toEqual({ at: t0 + 120_300, life: '1h', tokens: 360_000 })
  })

  test('(0.7.78) a compacted thread whose transcript is 20 MB but whose context is 140K: no card, and its transcript is never stat\'ed or read', LONG, async ($, on) => {
    const w = costWorld(on, { at: NOW - 30 * HOUR, life: '1h', tokens: 140_000 }, { transcriptBytes: 20 * 1_048_576 })
    await tickOnce($, w)
    await seenTen(w)
    expect(sends(w).map(c => [c.args.session_id, c.args.message])).toEqual([['local_a', ACME_UPDATE]])
    expect(w.stats.filter(p => p.endsWith('.jsonl'))).toEqual([])
    expect(w.reads.filter(p => p.endsWith('.jsonl'))).toEqual([])
  })

  for (const [name, cost, hoursAgo] of [
    ['a thread that has sat 30 hours at 240K tokens (a fresh one would save under 40%)', { at: NOW - 30 * HOUR, life: '1h', tokens: 240_000 }, 30],
    // (0.7.109) WSi Healthcare Personnel, 2026-12-05: started at 134K, loaded its project skill and client-reply-prep,
    // closed one package and sat 22 hours at 258K. A fresh thread doing its job carries about 215K: it saves 17%, not 42%.
    ['(0.7.109) a quiet client thread that has sat 22 hours at 258K tokens (a fresh one for its job carries 215K: 17%)', { at: NOW - 22 * HOUR, life: '1h', tokens: 258_000 }, 22],
    ['(0.7.109) a thread that has sat 30 hours at 350K tokens (just under the 359K a cold thread needs)', { at: NOW - 30 * HOUR, life: '1h', tokens: 350_000 }, 30],
    ['(0.7.109) a 320K thread last worked 10 minutes before on a five-minute cache (lapsed, but a fresh one saves 33%)', { at: NOW - 10 * 60_000, life: '5m', tokens: 320_000 }, 1 / 6],
    ['a thread with no note of its cost yet (no turn since 0.7.78)', undefined, 30],
    ['a large thread worked on 10 minutes ago (its warm cache is the point)', { at: NOW - 10 * 60_000, life: '1h', tokens: 320_000 }, 30],
    ['a 480K thread worked on 10 minutes ago (warm on an hour\'s cache: the card waits for 699K, past compaction)', { at: NOW - 10 * 60_000, life: '1h', tokens: 480_000 }, 30],
    ['a thread whose note is 30 hours old but which the app saw working 6 minutes ago (the newer word keeps it warm)', { at: NOW - 30 * HOUR, life: '1h', tokens: 320_000 }, 0.1],
  ] as const) {
    test(`(0.7.78) ${name}: the update by itself carries no such paragraph`, async ($, on) => {
      const w = costWorld(on, cost, { hoursAgo })
      await tickOnce($, w)
      await seenTen(w)
      expect(sends(w).map(c => [c.args.session_id, c.args.message])).toEqual([['local_a', ACME_UPDATE]])
    })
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

  // ---- (0.7.9) Kin Properties, 2026-10-29: Rob pressed Update on mail with no drafts at 7:00 PM ET; the thread built and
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

  // ⛔ (review of PR #15, F2, the reviewer's P3) the person relinks the thread while the update asks the app for it and
  // reads the feed: the links are read again right before the send, and nothing goes into a thread that is no longer
  // the client's
  test('⛔ (review of PR #15, F2) [P3] the thread is made another client\'s while the update reads the app and the feed: nothing is sent into it, on record as not sent', LONG, async ($, on) => {
    let armed = true
    const w = linkedWorld(on, {
      during: (call, stored) => {
        const claims = stored['mm.updating'] as Record<string, unknown> | undefined
        if (armed && call.tool === 'get_session' && call.args.session_id === 'local_a' && claims && Object.keys(claims).length) {
          armed = false
          stored['mm.links'] = { [BOLT]: 'local_a' }
        }
      },
    })
    await tickOnce($, w)
    await seenTen(w)
    expect(armed).toBe(false)
    expect(sends(w)).toEqual([])
    expect(records(w).map(r => [r.pid, r.sid, r.ok])).toEqual([[ACME, 'local_a', false]])
    expect(records(w)[0]?.reason).toContain('not sent: the thread\'s link changed meanwhile')
    expect(notices(w)).toContain(`not updated Acme Roofing (${ACME}) sig`)
    expect(w.stored['mm.links']).toEqual({ [BOLT]: 'local_a' })
    expect(w.stored['mm.updating']).toEqual({})
    // and later syncs send Acme's update into no thread: it has none now
    await after(w, 30)
    expect(sends(w)).toEqual([])
  })

  test('⛔ (review of PR #15, F2) [P3, pressed] Update pressed, and the thread made another client\'s while the press reads the feed: nothing is sent, and the list is drawn again', async ($, on) => {
    rowsAsBefore(on)
    const w = linkedWorld(on, { store: { 'mm.links': { [ACME]: 'local_a' }, 'mm.autostart': { on: false } }, fetchTakesMs: n => (n >= 2 ? 1_500 : 0) })
    await mm($, '')
    const ui = await pane($)
    const press = ui.press({ key: `update:${ACME}` })
    await w.clock.advance(500)
    // the feed is being read for the press: the person links the thread to Bolt
    w.stored['mm.links'] = { [BOLT]: 'local_a' }
    await w.clock.advance(2_000)
    await press
    expect(sends(w)).toEqual([])
    expect(w.toasts.join(' ')).toContain('That thread is no longer available. The list has been refreshed.')
    expect(w.stored['mm.links']).toEqual({ [BOLT]: 'local_a' })
    expect(w.stored['mm.sent']).toBeUndefined()
    await ui.unmount()
  })

  test('⛔ (review of PR #15, F2) [P3, pressed] the client linked to another thread while the press reads the feed: nothing is sent into the old one', async ($, on) => {
    rowsAsBefore(on)
    const w = linkedWorld(on, {
      threads: [thread('local_a', 'Roof quote', 30), thread('local_new', 'Acme follow-up', 1)],
      store: { 'mm.links': { [ACME]: 'local_a' }, 'mm.autostart': { on: false } },
      fetchTakesMs: n => (n >= 2 ? 1_500 : 0),
    })
    await mm($, '')
    const ui = await pane($)
    const press = ui.press({ key: `update:${ACME}` })
    await w.clock.advance(500)
    // the person links Acme to the other thread (/mm link there) while the feed is read for the press
    w.stored['mm.links'] = { [ACME]: 'local_new' }
    await w.clock.advance(2_000)
    await press
    expect(sends(w)).toEqual([])
    expect(w.toasts.join(' ')).toContain('That thread is no longer available.')
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_new' })
    await ui.unmount()
  })

  test('a press with nothing moved meanwhile still sends, after the slow feed read (the final check refuses only a move)', async ($, on) => {
    rowsAsBefore(on)
    const w = linkedWorld(on, { store: { 'mm.links': { [ACME]: 'local_a' }, 'mm.autostart': { on: false } }, fetchTakesMs: n => (n >= 2 ? 1_500 : 0) })
    await mm($, '')
    const ui = await pane($)
    const press = ui.press({ key: `update:${ACME}` })
    await w.clock.advance(2_000)
    await press
    expect(sends(w).map(c => [c.args.session_id, c.args.message])).toEqual([['local_a', `New since this thread last worked on this client: drafts ready.\n${ACME_KICKOFF}`]])
    await ui.unmount()
  })

  test('⛔ the feed is read once before the send: with no feed, nothing goes and nothing is recorded', async ($, on) => {
    let down = false
    const w = linkedWorld(on, { feedStatus: () => (down ? 503 : 200) })
    await tickOnce($, w)
    await toClaim(w)
    down = true
    await w.clock.advance(3_000)
    expect(sends(w)).toEqual([])
    expect(records(w)).toEqual([])
  })

  test('⛔ a client answered between the sync and the send gets nothing', async ($, on) => {
    const w = linkedWorld(on)
    await tickOnce($, w)
    await toClaim(w)
    w.setFeed(acmeOnly({ status: 'sent' }))
    await w.clock.advance(3_000)
    expect(sends(w)).toEqual([])
    expect(records(w)).toEqual([])
  })

  test('⛔ another session\'s claim since: that session sends it, this one does not; a claim that lapsed is taken again at the next sync, and it goes once', LONG, async ($, on) => {
    const w = linkedWorld(on)
    await tickOnce($, w)
    await toClaim(w)
    const claims = w.stored['mm.updating'] as Record<string, { owner: string; until: number; from: number }>
    const key = Object.keys(claims)[0] as string
    expect(key.startsWith(`${ACME}\n`)).toBe(true)
    expect(claims[key]?.owner).toBe(SELF)
    // (review of PR #15, F1) a claim says which sync it was chosen from
    expect(claims[key]?.from).toBe((w.stored['mm.last'] as { at: number }).at)
    // another session writes its own claim before this one's has held
    w.stored['mm.updating'] = { [key]: { owner: 'local_elsewhere', until: (claims[key]?.until ?? 0) } }
    await w.clock.advance(3_000)
    expect(sends(w)).toEqual([])
    // that session never sent it: its claim runs out, and the next sync's choice here takes it
    await after(w, 6)
    expect(sends(w).map(c => c.args.session_id)).toEqual(['local_a'])
    await after(w, 20)
    expect(sends(w).length).toBe(1)
  })

  // ---- (review of PR #15, F1) the caps hold in a burst: the reviewer's P1, P2 and P2b
  const pidOf = (i: number) => `44444444-4444-4444-8444-${String(i).padStart(12, '0')}`
  /** `n` clients, each with drafts ready and its own linked thread: all due at the same sync. */
  const many = (n: number): WorldOptions => {
    const drafts = Array.from({ length: n }, (_, i) => packageFor(pidOf(i), `Client ${i}`, { package_id: `aaaaaaaa-bbbb-4ccc-8ddd-${String(i).padStart(12, '0')}` }))
    // (0.7.99) each thread pinned before (no new pin), and each package used its one update past the caps already: these are
    // ordinary updates, which the hour's cap holds (a burst of new packages is tested on its own below)
    const threads = Array.from({ length: n }, (_, i) => thread(`local_t${i}`, `Topic ${i}`, 20, { pinned: true }))
    const links = Object.fromEntries(Array.from({ length: n }, (_, i) => [pidOf(i), `local_t${i}`]))
    const used = Object.fromEntries(drafts.map(d => [`${d.project_id}\npkg:${d.package_id}`, NOW - HOUR]))
    return { feed: feed({ drafts, mail: [], tickets: {}, threads: [] }), threads, store: { 'mm.links': links, 'mm.capExempt': used } }
  }
  /** The most updates on record that went in any one hour, and from any one sync. */
  const most = (list: Rec[]) => {
    const went = list.filter(r => r.ok !== false)
    const perHour = Math.max(0, ...went.map(r => went.filter(o => o.at >= r.at && o.at - r.at < HOUR).length))
    const bySync = new Map<number, number>()
    for (const r of went) bySync.set(Number(r.from), (bySync.get(Number(r.from)) ?? 0) + 1)
    return { perHour, perSync: Math.max(0, ...bySync.values()), syncs: bySync.size }
  }
  for (const [name, takes] of [
    ['[P1] the feed answering at once', undefined],
    ['[P2b] the feed taking 0.4 s per read after the first', (n: number) => (n === 1 ? 0 : 400)],
    ['[P2] the feed taking 1.5 s per read after the first', (n: number) => (n === 1 ? 0 : 1_500)],
  ] as const) {
    test(`⛔ (review of PR #15, F1; 0.5.13, Rob 10-15: "12 updates an hour") ${name}: fifteen clients due at the same sync are never more than 3 sends from one sync, nor 12 in the hour; the rest go after the hour`, LONG, async ($, on) => {
      /** The most claims held at once for any one sync, as seen at every call to the app. */
      let claimed = 0
      const w = world(on, {
        ...many(15),
        ...(takes ? { fetchTakesMs: takes } : {}),
        during: (_call, stored) => {
          const bySync = new Map<number, number>()
          for (const c of Object.values((stored['mm.updating'] ?? {}) as Record<string, { from?: number }>)) bySync.set(Number(c.from), (bySync.get(Number(c.from)) ?? 0) + 1)
          claimed = Math.max(claimed, 0, ...bySync.values())
        },
      })
      await tickOnce($, w)
      await after(w, 13)
      // the sync at 11 minutes claimed three, the rest waited (the list read again after each send is a sync of its
      // own, so the next three go from it, a minute on)
      expect(claimed).toBe(3)
      expect(sends(w).length).toBeLessThanOrEqual(12)
      expect(most(records(w)).perSync).toBeLessThanOrEqual(3)
      // the hour: three from each sync, up to twelve, then nothing more in that hour
      await after(w, 50)
      expect(sends(w).length).toBe(12)
      expect(new Set(sends(w).map(c => c.args.session_id)).size).toBe(12)
      const m = most(records(w))
      expect(m.perHour).toBe(12)
      expect(m.perSync).toBeLessThanOrEqual(3)
      expect(m.syncs).toBeGreaterThanOrEqual(4)
      // and past the hour (the first three are an hour old by the sync at 76 minutes), the rest go
      await after(w, 20)
      expect(sends(w).length).toBe(15)
      expect(new Set(sends(w).map(c => c.args.session_id)).size).toBe(15)
      const end = most(records(w))
      expect(end.perHour).toBeLessThanOrEqual(12)
      expect(end.perSync).toBeLessThanOrEqual(3)
      expect(claimed).toBe(3)
    })
  }

  test('⛔ (review of PR #15, F1) a full list at the moment of the record refuses the send: another session\'s twelve records written while this one read the feed', async ($, on) => {
    const others: Rec[] = Array.from({ length: 12 }, (_, i) => ({ at: NOW + 9 * 60_000, pid: `99999999-9999-4999-8999-${String(i).padStart(12, '0')}`, client: `Client ${i}`, sig: '00000000', sid: `local_x${i}`, by: 'local_y', ok: true, reason: 'x' }))
    let wrote = false
    const w = linkedWorld(on, {
      // (0.7.99) Acme's package used its one update past the caps already, and its thread was pinned before (no new pin): this one
      // is an ordinary update
      threads: [thread('local_a', 'Roof quote', 30, { pinned: true })],
      store: { 'mm.links': { [ACME]: 'local_a' }, 'mm.capExempt': { [`${ACME}\npkg:${PKG}`]: NOW - HOUR } },
      during: (call, stored) => {
        if (wrote || call.tool !== 'get_session' || call.args.session_id !== 'local_a' || !Object.keys((stored['mm.updating'] as object) ?? {}).length) return
        wrote = true
        stored['mm.autoupdates'] = [...((stored['mm.autoupdates'] as Rec[]) ?? []), ...others]
      },
    })
    await tickOnce($, w)
    await seenTen(w)
    expect(wrote).toBe(true)
    expect(sends(w)).toEqual([])
    expect(records(w).filter(r => r.pid === ACME)).toEqual([])
    expect(notices(w)).toContain(`not updated Acme Roofing (${ACME}) sig`)
  })

  test('the hour\'s cap: twelve in the last hour on this computer; past it nothing goes (logged once), and it goes once the hour has passed', LONG, async ($, on) => {
    const earlier = (count: number, startMin: number, stepMin: number, ok: boolean | null = true): Rec[] =>
      Array.from({ length: count }, (_, i) => ({ at: NOW - (startMin + i * stepMin) * 60_000, pid: `99999999-9999-4999-8999-${String(i).padStart(12, '0')}`, client: `Client ${i}`, sig: '00000000', sid: `local_x${i}`, by: 'local_y', ok, reason: 'x' }))
    // (0.5.13, Rob 10-15: "12 updates an hour") the hour: twelve in the last hour, 4 to 15 minutes ago
    // (0.7.99) Acme's package used its one update past the caps already, and its thread was pinned before (no new pin): this one
    // is an ordinary update
    const hour = linkedWorld(on, { threads: [thread('local_a', 'Roof quote', 30, { pinned: true })], store: { 'mm.links': { [ACME]: 'local_a' }, 'mm.autoupdates': earlier(12, 4, 1), 'mm.capExempt': { [`${ACME}\npkg:${PKG}`]: NOW - HOUR } } })
    await tickOnce($, hour)
    await after(hour, 30)
    expect(sends(hour)).toEqual([])
    expect(notices(hour)).toContain(`not updated Acme Roofing (${ACME}) sig`)
    expect(notices(hour)).toContain('this computer updated 12 threads in the last hour or 40 in the last day')
    // (0.5.13) once over every write, not only in the last one
    expect(noticeLines(hour, /not updated Acme Roofing/).length).toBe(1)
    // the oldest of them is an hour old by the sync at 45 minutes
    await after(hour, 21)
    expect(sends(hour).map(c => c.args.session_id)).toEqual(['local_a'])
  })

  test('the day\'s cap: forty in the last day, none of them in the last hour: nothing goes', LONG, async ($, on) => {
    const earlier = (count: number, ok: boolean | null): Rec[] =>
      Array.from({ length: count }, (_, i) => ({ at: NOW - (2 * 60 + i * 10) * 60_000, pid: `99999999-9999-4999-8999-${String(i).padStart(12, '0')}`, client: `Client ${i}`, sig: '00000000', sid: `local_x${i}`, by: 'local_y', ok, reason: 'x' }))
    // (0.7.99) Acme's package used its one update past the caps already, and its thread was pinned before (no new pin): this one
    // is an ordinary update
    const day = linkedWorld(on, { threads: [thread('local_a', 'Roof quote', 30, { pinned: true })], store: { 'mm.links': { [ACME]: 'local_a' }, 'mm.autoupdates': earlier(40, true), 'mm.capExempt': { [`${ACME}\npkg:${PKG}`]: NOW - HOUR } } })
    await tickOnce($, day)
    await after(day, 30)
    expect(sends(day)).toEqual([])
    expect(notices(day)).toContain('or 40 in the last day')
  })

  // (0.5.13) 10-15: fifteen identical "not updated … this computer updated 6 threads in the last hour" lines for one
  // client within 40 seconds, one per running thread. Each desktop thread is a process of its own, so the line is
  // kept to one per client per hour by the store (`mm.capLogged`), never by a thread's own memory.
  test('(0.5.13) the cap\'s line is written once per client per hour across every running thread: another thread wrote it 10 minutes ago, so this one does not; once that is an hour old it is written once, and again only after another hour; nothing else changes', LONG, async ($, on) => {
    // the day's cap holds for hours: forty in the last day, none of them in the last hour
    const dayFull: Rec[] = Array.from({ length: 40 }, (_, i) => ({ at: NOW - (2 * 60 + i * 10) * 60_000, pid: `99999999-9999-4999-8999-${String(i).padStart(12, '0')}`, client: `Client ${i}`, sig: '00000000', sid: `local_x${i}`, by: 'local_y', ok: true, reason: 'x' }))
    // another running thread (a process of its own: nothing of this one's memory) wrote Acme's line 10 minutes ago;
    // Bolt's is two hours old
    // (0.7.99) Acme's package used its one update past the caps already, and its thread was pinned before (no new pin): this one
    // is an ordinary update
    const w = linkedWorld(on, { threads: [thread('local_a', 'Roof quote', 30, { pinned: true })], store: { 'mm.links': { [ACME]: 'local_a' }, 'mm.autoupdates': dayFull, 'mm.capLogged': { [ACME]: NOW - 10 * 60_000, [BOLT]: NOW - 2 * HOUR }, 'mm.capExempt': { [`${ACME}\npkg:${PKG}`]: NOW - HOUR } } })
    const acme = () => noticeLines(w, /not updated Acme Roofing/)
    await tickOnce($, w)
    // Acme is due from the sync at 11 minutes and capped at every sync after it: not written while the other thread's
    // line is under an hour old (to 50 minutes on)
    await after(w, 45)
    expect(acme()).toEqual([])
    expect(sends(w)).toEqual([])
    // the sync at 51 minutes: written, once
    await after(w, 10)
    expect(acme().length).toBe(1)
    expect(acme()[0]).toContain(`not updated Acme Roofing (${ACME}) sig`)
    expect(acme()[0]).toContain('this computer updated 12 threads in the last hour or 40 in the last day')
    // what the store keeps: Acme's, now; Bolt's, older than the hour, is dropped
    const logged = w.stored['mm.capLogged'] as Record<string, number>
    expect(Object.keys(logged)).toEqual([ACME])
    expect(logged[ACME]).toBeGreaterThanOrEqual(NOW + 50 * 60_000)
    expect(logged[ACME]).toBeLessThan(NOW + 56 * 60_000)
    // ten more capped syncs within that hour: not again
    await after(w, 50)
    expect(acme().length).toBe(1)
    // the hour has passed: written once more
    await after(w, 15)
    expect(acme().length).toBe(2)
    // ⛔ no decision changed: nothing sent, nothing recorded for Acme, nothing claimed
    expect(sends(w)).toEqual([])
    expect(records(w).filter(r => r.pid === ACME)).toEqual([])
    expect(w.stored['mm.updating'] ?? {}).toEqual({})
  })

  // ---- ⛔ (0.7.99, John David Kabel 2026-12-01) an arrival goes past the hour's and the day's caps, once, and the pass never stops at
  // a capped client. His reply package 805e8c3f landed at 18:58Z after this computer's 40th update by itself that day: the day's cap
  // held it, and the pass returned at the first capped client, so nothing after it was tried or named in the log.
  /** Forty updates by itself in the last day, none of them in the last hour: the day's cap holds for hours. */
  const dayFull = (): Rec[] =>
    Array.from({ length: 40 }, (_, i) => ({ at: NOW - (2 * 60 + i * 10) * 60_000, pid: `99999999-9999-4999-8999-${String(i).padStart(12, '0')}`, client: `Client ${i}`, sig: '00000000', sid: `local_x${i}`, by: 'local_y', ok: true, reason: 'x' }))
  /** Bolt's mail, its reply due in two hours: due sooner than Acme's package, so before 0.7.99 it was asked first. */
  const boltSoon = () => mailFor(BOLT, 'Bolt Staffing (Sam)', 1, { reply_due_at: new Date(NOW + 2 * HOUR).toISOString() })
  /** Acme's package (new to its thread) and Bolt's mail, each client with its own linked thread. */
  const twoWorld = (on: On, more: WorldOptions = {}) =>
    world(on, {
      feed: feed({ mail: [boltSoon()], tickets: {}, threads: [] }),
      // pinned before the bridge started: no new pin, so the package is the only arrival here
      threads: [thread('local_a', 'Roof quote', 30, { pinned: true }), thread('local_b', 'Staffing plan', 20, { pinned: true })],
      ...more,
      store: { 'mm.links': { [ACME]: 'local_a', [BOLT]: 'local_b' }, 'mm.autoupdates': dayFull(), ...(more.store ?? {}) },
    })
  const PKG_KEY = `${ACME}\npkg:${PKG}`
  const capLine = 'this computer updated 12 threads in the last hour or 40 in the last day'

  test('⛔ (0.7.99) (a) the day\'s cap used up: a client with a new reply package still gets its update, though a capped client due sooner comes before it; that client\'s line is written', LONG, async ($, on) => {
    const w = twoWorld(on)
    await tickOnce($, w)
    await seenTen(w)
    expect(sends(w).map(c => [c.args.session_id, c.args.message])).toEqual([['local_a', ACME_UPDATE]])
    const acme = records(w).filter(r => r.pid === ACME)
    expect(acme.map(r => [r.sid, r.ok])).toEqual([['local_a', true]])
    // its record carries the key it used, and says why it went past the cap
    expect((acme[0] as Rec & { exempt?: string[] }).exempt).toEqual([PKG_KEY])
    expect(acme[0]?.reason).toBe(`something new for the client: drafts ready; past the hour's and the day's caps: reply package ${PKG.slice(0, 8)} is new to the thread`)
    expect(Object.keys((w.stored['mm.capExempt'] ?? {}) as object)).toEqual([PKG_KEY])
    const went = noticeLines(w, /updated Acme Roofing/)
    expect(went.length).toBe(1)
    expect(went[0]).toContain(`past the hour's and the day's caps: reply package ${PKG.slice(0, 8)} is new to the thread`)
    // Bolt: capped, not sent, and named in the log
    expect(records(w).filter(r => r.pid === BOLT)).toEqual([])
    const bolt = noticeLines(w, /not updated Bolt Staffing/)
    expect(bolt.length).toBe(1)
    expect(bolt[0]).toContain(capLine)
    // it still counts toward the caps: forty-one in the day
    expect(records(w).filter(r => r.ok !== false).length).toBe(41)
  })

  test('⛔ (0.7.99) (b) at the cap every client is tried: each capped client gets its own line in the same pass, none goes, and the pass does not stop at the first', LONG, async ($, on) => {
    // Acme's package used its key already: Acme, Bolt and Cedar are all ordinary updates now
    const w = world(on, {
      feed: feed({ mail: [boltSoon()] }),
      // pinned before the bridge started: no new pin for any of them
      threads: [thread('local_a', 'Roof quote', 30, { pinned: true }), thread('local_b', 'Staffing plan', 20, { pinned: true }), thread('local_c', 'Intake', 10, { pinned: true })],
      store: { 'mm.links': { [ACME]: 'local_a', [BOLT]: 'local_b', [CEDAR]: 'local_c' }, 'mm.autoupdates': dayFull(), 'mm.capExempt': { [PKG_KEY]: NOW - HOUR } },
    })
    await tickOnce($, w)
    await seenTen(w)
    expect(sends(w)).toEqual([])
    // one line each, from the same sync (the first one due, Bolt, is not the only one named)
    const named = ['Bolt Staffing', 'Cedar Dental', 'Acme Roofing'].map(n => noticeLines(w, new RegExp(`not updated ${n} `)))
    expect(named.map(l => l.length)).toEqual([1, 1, 1])
    for (const l of named) expect(l[0]).toContain(capLine)
    expect(Object.keys(w.stored['mm.capLogged'] as object).sort()).toEqual([ACME, BOLT, CEDAR].sort())
    // ⛔ nothing else changed: nothing recorded for them, nothing claimed, no key used
    expect(records(w).filter(r => [ACME, BOLT, CEDAR].includes(r.pid))).toEqual([])
    expect(w.stored['mm.updating'] ?? {}).toEqual({})
    expect(w.stored['mm.capExempt']).toEqual({ [PKG_KEY]: NOW - HOUR })
    // another hour of capped syncs: one more line each, and still nothing sent
    await after(w, 66)
    expect(named.map((_, i) => noticeLines(w, new RegExp(`not updated ${['Bolt Staffing', 'Cedar Dental', 'Acme Roofing'][i]} `)).length)).toEqual([2, 2, 2])
    expect(sends(w)).toEqual([])
  })

  test('⛔ (0.7.99) (c) once per package: the same package rebuilt is an ordinary update, and the cap holds it', LONG, async ($, on) => {
    const w = twoWorld(on, { feed: acmeOnly() })
    await tickOnce($, w)
    await seenTen(w)
    expect(sends(w).map(c => c.args.session_id)).toEqual(['local_a'])
    // the package is rebuilt (the same id, new drafts): something new for the thread, but no arrival
    w.setFeed(acmeOnly({ updated_at: new Date(w.clock.now()).toISOString() }))
    await after(w, 40)
    expect(sends(w).length).toBe(1)
    expect(records(w).filter(r => r.pid === ACME).length).toBe(1)
    const capped = noticeLines(w, /not updated Acme Roofing/)
    expect(capped.length).toBe(1)
    expect(capped[0]).toContain(capLine)
  })

  test('⛔ (0.7.99) (c) once per package whatever became of it: a send the thread did not take used the key, so the package rebuilt waits for the cap', LONG, async ($, on) => {
    const w = twoWorld(on, { feed: acmeOnly(), sendFails: 'that session did not accept it' })
    await tickOnce($, w)
    await seenTen(w)
    expect(sends(w).length).toBe(1)
    expect(records(w).filter(r => r.pid === ACME).map(r => [r.ok, (r as Rec & { exempt?: string[] }).exempt])).toEqual([[false, [PKG_KEY]]])
    expect(Object.keys((w.stored['mm.capExempt'] ?? {}) as object)).toEqual([PKG_KEY])
    // the thread never got the package; it is rebuilt, and the day's cap holds it now
    w.setFeed(acmeOnly({ updated_at: new Date(w.clock.now()).toISOString() }))
    await after(w, 40)
    expect(sends(w).length).toBe(1)
    expect(noticeLines(w, /not updated Acme Roofing/).some(l => l.includes(capLine))).toBe(true)
  })

  test('⛔ (0.7.99) a second package with a new id is an arrival of its own: it goes past the cap too', LONG, async ($, on) => {
    const w = twoWorld(on, { feed: acmeOnly() })
    await tickOnce($, w)
    await seenTen(w)
    expect(sends(w).length).toBe(1)
    const NEXT = 'aaaaaaaa-bbbb-4ccc-8ddd-000000000002'
    w.setFeed(acmeOnly({ package_id: NEXT, covers_through: new Date(w.clock.now()).toISOString() }))
    await after(w, 20)
    expect(sends(w).map(c => c.args.session_id)).toEqual(['local_a', 'local_a'])
    expect(String(sends(w)[1]?.args.message)).toContain(`package ${NEXT}`)
    expect(Object.keys(w.stored['mm.capExempt'] as object)).toEqual([PKG_KEY, `${ACME}\npkg:${NEXT}`])
  })

  test('⛔ (0.7.99) a client newly pinned for the person (no package) goes past the day\'s cap once; something newer while it stays pinned waits for the cap', LONG, async ($, on) => {
    const w = world(on, {
      feed: feed({ drafts: [], tickets: {}, mail: [boltSoon()] }),
      threads: [thread('local_b', 'Staffing plan', 20)],
      store: { 'mm.links': { [BOLT]: 'local_b' }, 'mm.autoupdates': dayFull() },
    })
    // a person's session, so the sync keeps the alerts' record of new pins (alerts.ts)
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: true })
    await w.clock.advance(4_000)
    expect(w.threads.get('local_b')?.pinned).toBe(true)
    const pin = (w.stored['mm.last'] as { alerted?: { pins: Record<string, { sig: string; at: number }> } }).alerted?.pins[BOLT]
    expect(typeof pin?.at).toBe('number')
    await seenTen(w)
    expect(sends(w).map(c => c.args.session_id)).toEqual(['local_b'])
    const key = `${BOLT}\npin:${pin?.sig}@${pin?.at}`
    expect(records(w).filter(r => r.pid === BOLT).map(r => [r.ok, (r as Rec & { exempt?: string[] }).exempt])).toEqual([[true, [key]]])
    expect(records(w).find(r => r.pid === BOLT)?.reason).toContain("past the hour's and the day's caps: newly pinned for you")
    // a second message while the thread stays pinned: no new pin, so an ordinary update, and the day's cap holds it
    w.setFeed(feed({ drafts: [], tickets: {}, mail: [boltSoon(), mailFor(BOLT, 'Bolt Staffing (Sam)', 0, { message_id_key: 'bolt-new', reply_due_at: new Date(NOW + 3 * HOUR).toISOString() })] }))
    await after(w, 30)
    expect(sends(w).length).toBe(1)
    expect(noticeLines(w, /not updated Bolt Staffing/).some(l => l.includes(capLine))).toBe(true)
  })

  test('⛔ (0.7.99) a burst of fifteen new packages at the day\'s cap: all fifteen go, each once, never more than 3 from one sync', LONG, async ($, on) => {
    const pidOf = (i: number) => `44444444-4444-4444-8444-${String(i).padStart(12, '0')}`
    const drafts = Array.from({ length: 15 }, (_, i) => packageFor(pidOf(i), `Client ${i}`, { package_id: `aaaaaaaa-bbbb-4ccc-8ddd-${String(i).padStart(12, '0')}` }))
    // pinned before the bridge started: the packages are the only arrivals
    const threads = Array.from({ length: 15 }, (_, i) => thread(`local_t${i}`, `Topic ${i}`, 20, { pinned: true }))
    const links = Object.fromEntries(Array.from({ length: 15 }, (_, i) => [pidOf(i), `local_t${i}`]))
    const w = world(on, { feed: feed({ drafts, mail: [], tickets: {}, threads: [] }), threads, store: { 'mm.links': links, 'mm.autoupdates': dayFull() } })
    await tickOnce($, w)
    await after(w, 40)
    expect(sends(w).length).toBe(15)
    expect(new Set(sends(w).map(c => c.args.session_id)).size).toBe(15)
    const went = records(w).filter(r => r.pid.startsWith('44444444'))
    const bySync = new Map<number, number>()
    for (const r of went) bySync.set(Number(r.from), (bySync.get(Number(r.from)) ?? 0) + 1)
    expect(Math.max(...bySync.values())).toBeLessThanOrEqual(3)
    expect(Object.keys(w.stored['mm.capExempt'] as object).length).toBe(15)
    // and once each: half an hour more, nothing again
    await after(w, 30)
    expect(sends(w).length).toBe(15)
  })

  test('sends the threads did not take do not count toward the caps', async ($, on) => {
    // (0.5.13) twelve: the hour's cap, were they counted
    const failed: Rec[] = Array.from({ length: 12 }, (_, i) => ({ at: NOW - (10 + i) * 60_000, pid: `99999999-9999-4999-8999-${String(i).padStart(12, '0')}`, client: `Client ${i}`, sig: '00000000', sid: `local_x${i}`, by: 'local_y', ok: false, reason: 'x' }))
    const w = linkedWorld(on, { store: { 'mm.links': { [ACME]: 'local_a' }, 'mm.autoupdates': failed } })
    await tickOnce($, w)
    await seenTen(w)
    expect(sends(w).length).toBe(1)
  })

  test('a send the thread does not take: recorded and logged with why, and not tried again for the same thing', LONG, async ($, on) => {
    const w = linkedWorld(on, { sendFails: 'that session did not accept it (messages from other sessions can require approval there, or be turned off)' })
    await tickOnce($, w)
    await seenTen(w)
    expect(sends(w).length).toBe(1)
    expect(records(w).map(r => [r.ok, r.reason])).toEqual([[false, expect.stringContaining('; not sent: that session did not accept it')]])
    expect(notices(w)).toContain(`not updated Acme Roofing (${ACME})`)
    expect(w.stored['mm.sent']).toBeUndefined()
    expect((await bandLines($)).join(' ')).not.toContain('Updated Acme Roofing')
    await after(w, 30)
    expect(sends(w).length).toBe(1)
  })

  test('⛔ no stamp, no acted, no claim: a link the bridge made stays one it can let go; the unlink records and the links are as they were', async ($, on) => {
    const w = acmeWorld(on)
    await tickOnce($, w)
    expect((w.stored['mm.auto'] as Record<string, { sid: string }>)[ACME]?.sid).toBe('local_a')
    await seenTen(w)
    expect(sends(w).map(c => c.args.session_id)).toEqual(['local_a'])
    expect(w.stored['mm.acted']).toBeUndefined()
    expect((w.stored['mm.auto'] as Record<string, { sid: string }>)[ACME]?.sid).toBe('local_a')
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_a' })
    expect(w.stored['mm.unlinked']).toBeUndefined()
  })

  // ---- (review of PR #15, F5) never into a thread the person used in the last 10 minutes: the reviewer's P5
  test('⛔ (review of PR #15, F5) [P5] the person is in the thread: not now, and nothing on record; it goes at a sync once the thread has been idle 10 minutes', async ($, on) => {
    const w = linkedWorld(on)
    await tickOnce($, w)
    await after(w, 9)
    // the person works in Acme's thread
    const active = w.threads.get('local_a') as Thread
    active.lastActivityAt = new Date(w.clock.now()).toISOString()
    // the sync at 11 minutes: due, but the thread was used 2 minutes ago
    await after(w, 2)
    await w.clock.advance(3_000)
    expect(sends(w)).toEqual([])
    expect(records(w)).toEqual([])
    expect(w.stored['mm.updating']).toEqual({})
    // the sync at 16 minutes: idle 7 minutes, still not
    await after(w, 5)
    expect(sends(w)).toEqual([])
    // the sync at 21 minutes: idle 12 minutes
    await after(w, 5)
    await w.clock.advance(3_000)
    expect(sends(w).map(c => [c.args.session_id, c.args.message])).toEqual([['local_a', ACME_UPDATE]])
  })

  test('⛔ (review of PR #15, F5) case 1, a package the person holds, mid-reply in its thread: nothing goes while they are in it', LONG, async ($, on) => {
    const held = feed({ drafts: [packageFor(ACME, 'Acme Roofing — Pat', heldBy(ME))], mail: [], tickets: {}, threads: [] })
    const w = linkedWorld(on, { feed: held, threads: [thread('local_a', 'Roof quote', 0)] })
    await tickOnce($, w)
    // the person keeps working in the thread for twenty minutes
    for (let i = 0; i < 20; i++) {
      ;(w.threads.get('local_a') as Thread).lastActivityAt = new Date(w.clock.now()).toISOString()
      await after(w, 1)
    }
    await w.clock.advance(3_000)
    expect(sends(w)).toEqual([])
    expect(records(w)).toEqual([])
    // they stop: ten idle minutes on, it goes, the drafts carried on with
    await after(w, 16)
    expect(sends(w).map(c => c.args.session_id)).toEqual(['local_a'])
    expect(String(sends(w)[0]?.args.message).startsWith(`[mm-link ${ACME}] New since this thread last worked on this client: 1 draft not sent.\nCarry on with the reply drafts for Acme Roofing Pat`)).toBe(true)
  })

  // ---- (review of PR #15, F4) the time-tracking hook
  for (const [hook, why] of [
    ['old', 'the time-tracking hook on this computer is older than 0.11.5 and would count it as the person\'s time'],
    ['missing', 'the time-tracking hook on this computer could not be read'],
  ] as const) {
    test(`⛔ (review of PR #15, F4) a time-tracking hook that ${hook === 'old' ? 'counts every turn as the person\'s (0.11.4 and before)' : 'cannot be read'}: nothing is sent by itself, logged once; read again at most every 10 minutes`, LONG, async ($, on) => {
      rowsAsBefore(on)
      const w = linkedWorld(on, { hook })
      await tickOnce($, w)
      await after(w, 40)
      expect(sends(w)).toEqual([])
      expect(records(w)).toEqual([])
      expect(w.stored['mm.updating']).toBeUndefined()
      expect(notices(w)).toContain(`no thread is updated by itself on this computer: ${why}`)
      expect(notices(w).match(/no thread is updated by itself on this computer/g)?.length).toBe(1)
      // the syncs at 10 to 40 minutes asked; the hook was read at 10, 20 and 30 (and 40) minutes at most
      expect(w.hookReads.length).toBeGreaterThanOrEqual(1)
      expect(w.hookReads.length).toBeLessThanOrEqual(4)
      // a Start, a press and the person's own Update are the person's and are not held back by it
      const ui = await pane($)
      await ui.press({ key: `update:${ACME}` })
      await ui.unmount()
      expect(sends(w).map(c => c.args.session_id)).toEqual(['local_a'])
    })
  }

  test('(review of PR #15, F4) the text sent by itself opens with the client\'s marker: typed by the person in a thread, it links that thread as any kickoff does; arriving from another thread, it links nothing and claims nothing', async ($, on) => {
    const w = world(on, { feed: acmeOnly(), threads: [thread('local_other', 'Unrelated notes', 100)] })
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({})
    // from another thread (the app's `peer`): nothing
    await $.prompt.submit({ text: ACME_UPDATE, wait: false, origin: { kind: 'peer' } } as never)
    expect(w.stored['mm.links']).toEqual({})
    expect(w.stored['mm.marked']).toBeUndefined()
    // the person's own prompt with that text: the marker at its very start links this thread to Acme
    await $.prompt.submit({ text: ACME_UPDATE, wait: false, origin: { kind: 'composer' } })
    expect(w.stored['mm.links']).toEqual({ [ACME]: SELF })
    expect(w.stored['mm.marked']).toEqual({ [SELF]: ACME })
  })

  test('/mm auto off: nothing is sent; /mm auto on: sent 10 minutes after the first sync that sees it, once', LONG, async ($, on) => {
    const w = linkedWorld(on, { store: { 'mm.links': { [ACME]: 'local_a' }, 'mm.autostart': { on: false } } })
    await tickOnce($, w)
    await after(w, 30)
    expect(sends(w)).toEqual([])
    expect(w.stored['mm.updating']).toBeUndefined()
    expect(await mm($, 'auto on')).toContain('thread is updated by itself')
    await after(w, 16)
    expect(sends(w).map(c => c.args.session_id)).toEqual(['local_a'])
    await after(w, 20)
    expect(sends(w).length).toBe(1)
  })

  test('while the bridge is paused: nothing is sent', async ($, on) => {
    const w = linkedWorld(on, { store: { 'mm.links': { [ACME]: 'local_a' }, 'mm.paused': true } })
    await tickOnce($, w)
    await after(w, 30)
    expect(sends(w)).toEqual([])
  })

  test('a long thread gets its update as any thread does: no fresh thread, nothing started, nothing moved', async ($, on) => {
    const w = linkedWorld(on, { tools: 'start', store: { 'mm.links': { [ACME]: 'local_a' }, 'mm.ctx': { local_a: { tokensUsed: 700_000, contextWindow: 1_000_000, percentUsed: 70, at: NOW - HOUR } } } })
    await tickOnce($, w)
    await seenTen(w)
    expect(sends(w).map(c => c.args.session_id)).toEqual(['local_a'])
    expect(w.calls.filter(c => c.tool === 'start_session')).toEqual([])
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_a' })
    expect(w.threads.get('local_a')?.title).not.toContain('· moved')
  })

  test('C3: a client with no thread waits for the person\'s Start (0.5.25: no card by itself; 0.5.24: never a thread started); a client with one gets its update', async ($, on) => {
    const w = world(on, { tools: 'start', feed: feed({ mail: [] }), threads: [thread('local_a', 'Roof quote', 30)], store: { 'mm.links': { [ACME]: 'local_a' } } })
    await tickOnce($, w)
    await seenTen(w)
    expect(starts(w)).toEqual([])
    expect(sends(w).map(c => c.args.session_id)).toEqual(['local_a'])
  })
})
