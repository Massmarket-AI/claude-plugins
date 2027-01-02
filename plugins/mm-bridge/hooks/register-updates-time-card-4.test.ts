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
})
