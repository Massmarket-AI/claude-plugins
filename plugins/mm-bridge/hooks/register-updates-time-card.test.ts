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
    // (0.7.109) NPQ Healthcare Personnel, 2026-12-05: started at 134K, loaded its project skill and client-reply-prep,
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
})
