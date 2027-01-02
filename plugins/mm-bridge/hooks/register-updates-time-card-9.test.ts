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
// Then halved again the same day: register-updates-time-card-4.test.ts and register-updates-time-card-9.test.ts.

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

  /**
   * (Review of PR #15, F3) The first sync (at NOW + 4 s) is when this bridge first sees a client; the syncs come every
   * five minutes on the minute ticks after it (6, 11, 16 minutes on): the one at 11 minutes is the first to find it
   * seen for 10 minutes, and its update goes 1 to 3 seconds later.
   */
  const seenTen = async (w: { clock: { advance: (ms: number) => Promise<void> } }) => {
    await after(w, 11)
    await w.clock.advance(3_000)
  }

  // ---- (review of PR #15, F1) the caps hold in a burst: the reviewer's P1, P2 and P2b
  const pidOf = (i: number) => `44444444-4444-4444-8444-${String(i).padStart(12, '0')}`
  /** The most updates on record that went in any one hour, and from any one sync. */
  const most = (list: Rec[]) => {
    const went = list.filter(r => r.ok !== false)
    const perHour = Math.max(0, ...went.map(r => went.filter(o => o.at >= r.at && o.at - r.at < HOUR).length))
    const bySync = new Map<number, number>()
    for (const r of went) bySync.set(Number(r.from), (bySync.get(Number(r.from)) ?? 0) + 1)
    return { perHour, perSync: Math.max(0, ...bySync.values()), syncs: bySync.size }
  }

  // ---- ⛔ (0.7.99, 2026-12-01) an arrival goes past the hour's and the day's caps, once, and the pass never stops at
  // a capped client. A reply package landed at 18:58Z after this computer's 40th update by itself that day: the day's cap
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
