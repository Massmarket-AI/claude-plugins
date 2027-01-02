// The bridge against a pretend desktop app, feed and store. This file tests how a thread links itself and what may
// never move a link, the rows and their presses, chips, the band and the pane, packages someone holds, the sync's rules
// and its clears (R1 to 0.5.9), then Start all, refused starts, new people, and internal asks, the internal queue and
// internal tickets (0.5.12 to 0.7.15).
//
// Moved here from register.test.ts on 2026-11-11. Why it is two files: the top of register-world.test-helper.ts, which
// holds the world and helpers the two share.
//
// Split in three on 2026-12-17 so that no file comes near the test runner's limit of 600 seconds a file on a slow CI
// runner: register-links-starts.test.ts, register-links-starts-2.test.ts and register-links-starts-3.test.ts. This is part 2.
// Halved on 2027-01-01 for the same limit on our own runner, where a test takes about 3 times as long as on GitHub's Mac:
// register-links-starts-2.test.ts and register-links-starts-5.test.ts. No test changed.

import type { On } from 'claude-code'
import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import type { Engine } from 'claude-code/testing'
import type { Feed, FeedAsk, FeedQueueTicket } from './queue'
import { isNewerVersion } from './queue'
import { VERSION } from './register'
import { REFRESH_FAILED, TOP_LEVEL_STEP, recommend } from './threads'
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

// (0.7.12, Rob 10-30: "We shouldn't be considering anything that's older than the cutoff date") Until 0.7.12 a client whose
// only items went late before the list's floor was kept under a closed Older group, counted on the band as `older overdue`,
// with its own row, Update and Start. Now what was due before the cut (the floor, or 3 weeks back once that is later) is
// treated as done: in no list, no row, no count, no pin, no Start. These tests were `(s) nothing drops off silently: Older`.
describe('(s) (0.7.12) what was due before the cut is treated as done: no Older', () => {
  /** Acme wrote ten days ago and nobody answered; Bolt wrote this morning. Acme's thread was pinned by us while its mail was in the window. */
  const olderWorld = (on: On, more: WorldOptions = {}) =>
    world(on, {
      feed: feed({ drafts: [], tickets: {}, mail: [mailFor(ACME, 'Acme Roofing — Pat', 10 * 24), mailFor(BOLT, 'Bolt Staffing (Sam)', 2)] }),
      threads: [thread('local_a', '🔴 3d late · Acme Roofing · reply', 30, { pinned: true }), thread('local_x', 'Unrelated notes', 5)],
      store: { 'mm.links': { [ACME]: 'local_a' }, 'mm.pins': { local_a: ourPin(ACME, 'Acme Roofing') }, 'mm.titles': { local_a: 'Roof quote' } },
      ...more,
    })
  // (it arrived on Friday Oct 2, was due Monday Oct 5, and this is Monday Oct 12: five business days, past the 3 business
  // days the list reached back before the floor took over)
  const CLEAR = '✓ Acme Roofing · clear 11 AM'

  test('the client is in no list: no row, no Older group, not counted on the band', async ($, on) => {
    const w = olderWorld(on)
    expect(await mm($, '')).toBe('1 client need you; 0 threads pinned. The list is in the side pane.')
    const ui = await pane($)
    expect(await lines(ui)).toEqual([
      'Needs you (1)',
      '1. Bolt Staffing: answer Client about "Question"',
      '🟢 on pace · due Tue 9 AM · needs a pin: no thread · due within 24 business hours · the client wrote',
      UPDATED,
    ])
    // no group to open (until 0.7.12: [['mm-fold:older', 'Older (1)']])
    expect((await buttons(ui)).filter(b => b[0].startsWith('mm-fold:'))).toEqual([])
    expect(await buttonsOf(ui, ACME)).toEqual([])
    await ui.unmount()
    const last = w.stored['mm.last'] as Record<string, unknown>
    expect(last.older).toBeUndefined()
    // the band counts the one that needs the person now, and nothing older (until 0.7.12: ` · 1 older overdue`)
    await tickOnce($, w)
    const band = await bandOf($)
    expect(await lines(band)).toEqual([`Needs you: 0 pinned · 1 with no thread: Bolt Staffing. ${chipIn('Bolt Staffing', 'Tue 9 AM')}`])
    await band.unmount()
  })

  test('its thread is cleared: our pin comes off and it is named clear, sync after sync', async ($, on) => {
    const w = olderWorld(on)
    await mm($, '')
    // (until 0.7.12: named '🔴 5d late · Acme Roofing · reply', and not pinned)
    expect(w.threads.get('local_a')).toMatchObject({ title: CLEAR, pinned: false })
    for (let i = 0; i < 3; i++) await mm($, '')
    expect(w.threads.get('local_a')).toMatchObject({ title: CLEAR, pinned: false })
    expect(w.writes().filter(c => c.startsWith('set_pinned'))).toEqual(['set_pinned | local_a | false'])
  })

  // (0.7.12, the coordinator for Rob, 10-30: "the bridge never touches a pin you made") unlike a client that clears by
  // being answered (R14 unpins whoever pinned it), a client the cut alone cleared keeps the person's pin
  test('a pin the person put on that thread stays: the thread is named clear, and nothing unpins it', async ($, on) => {
    const w = olderWorld(on, { store: { 'mm.links': { [ACME]: 'local_a' }, 'mm.pins': { local_a: { projectId: ACME, client: 'Acme Roofing', byUs: false } } } })
    for (let i = 0; i < 3; i++) await mm($, '')
    expect(w.threads.get('local_a')).toMatchObject({ title: CLEAR, pinned: true })
    expect(w.writes().filter(c => c.startsWith('set_pinned'))).toEqual([])
  })

  test('when the client writes again it is back on the list, from the new message alone', async ($, on) => {
    const w = olderWorld(on)
    await mm($, '')
    expect(w.threads.get('local_a')?.title).toBe(CLEAR)
    w.setFeed(feed({ drafts: [], tickets: {}, mail: [mailFor(ACME, 'Acme Roofing — Pat', 10 * 24), mailFor(ACME, 'Acme Roofing — Pat', 1), mailFor(BOLT, 'Bolt Staffing (Sam)', 2)] }))
    expect(await mm($, '')).toBe('2 clients need you; 1 thread pinned. The list is in the side pane.')
    // one message counts: the one of ten days ago does not
    expect(w.threads.get('local_a')).toMatchObject({ title: '🟡 23h left · Acme Roofing · reply', pinned: true })
  })

  test('a client with nothing due since the cut and no thread: no row, no Start, no chip', async ($, on) => {
    const w = world(on, { feed: feed({ drafts: [], tickets: {}, mail: [mailFor(ACME, 'Acme Roofing — Pat', 10 * 24)] }) })
    await tickOnce($, w)
    expect(await mm($, '')).toBe('Nothing needs you right now.')
    const ui = await pane($)
    expect((await lines(ui))[0]).toBe('Nothing needs you right now.')
    expect((await buttons(ui)).filter(b => b[0].startsWith('mm-fold:'))).toEqual([])
    expect(await buttonsOf(ui, ACME)).toEqual([])
    await ui.unmount()
    for (let i = 0; i < 6; i++) await w.clock.advance(60_000)
    expect(w.acted()).toEqual([])
    expect(w.minted()).toEqual([])
  })
})

// ⛔ (0.7.18, B; Rob 2026-11-03: "if something needs attention from the team member and they've unpinned it, the most recent
// thread for that client should always be repinned again ... Our bridge should repin it if there's still something needed")
// Until 0.7.18 a pin the person took off by hand stayed off until something newer came for the client. While the client
// still pins (`pinsFor`), the thread is now pinned again on the next pass and named ` · still needs you`. Bolt here pins
// throughout (a reply due within 24 business hours); an unpin of a thread with nothing needed is in `0.7.18 B`, below.
describe('(t) a pin the person took off by hand: (0.7.18) pinned again while its client still needs them', () => {
  /** Bolt wrote twice this morning; its thread is linked and was pinned by us. */
  const pinned = (on: On, more: WorldOptions = {}) =>
    world(on, {
      feed: feed({ drafts: [], tickets: {} }),
      threads: [thread('local_b', BOLT_TITLE, 20, { pinned: true }), thread('local_x', 'Unrelated notes', 5)],
      // (0.5.11) auto off: these are about the person's own unpin, timed by the syncs alone (with it on, the pass
      // after Bolt's update sent by itself sees the unpin a few seconds in)
      store: { 'mm.links': { [BOLT]: 'local_b' }, 'mm.pins': { local_b: ourPin(BOLT, 'Bolt Staffing') }, 'mm.titles': { local_b: 'Staffing plan' }, 'mm.autostart': { on: false } },
      ...more,
    })
  const takeOff = (w: { threads: Map<string, Thread> }) => {
    const t = w.threads.get('local_b')
    if (t) t.pinned = false
  }
  const pinCalls = (w: { writes: () => string[] }) => w.writes().filter(c => c.startsWith('set_pinned'))
  const off = (w: { stored: Record<string, unknown> }) => Object.keys((w.stored['mm.unpinned'] ?? {}) as Record<string, unknown>)
  /** (0.7.18, B) Bolt's name once the bridge pinned it again over the person's unpin. */
  const AGAIN = `${BOLT_TITLE} · still needs you`

  test('we pinned it, it is not pinned now, and we did not unpin it: (0.7.18) pinned again by the next pass, named so, sync after sync', async ($, on) => {
    const w = pinned(on)
    await tickOnce($, w)
    expect(w.threads.get('local_b')?.pinned).toBe(true)
    expect(off(w)).toEqual([])
    takeOff(w)
    for (let i = 0; i < 12; i++) await w.clock.advance(60_000)
    await mm($, '')
    // (until 0.7.18 not pinned again, remembered in `mm.unpinned`, and its record no longer ours) the timer's sync, six
    // minutes in, pinned it again: one pin, and no unpin record stands while its client still pins
    expect(w.threads.get('local_b')).toMatchObject({ title: AGAIN, pinned: true })
    expect(pinCalls(w)).toEqual(['set_pinned | local_b | true'])
    expect(w.stored['mm.unpinned'] ?? {}).toEqual({})
    expect((w.stored['mm.last'] as { pinned: number }).pinned).toBe(1)
    expect((w.stored['mm.pins'] as Record<string, unknown>).local_b).toEqual({ projectId: BOLT, client: 'Bolt Staffing', byUs: true, again: true })
    expect(await mm($, 'status')).toContain('pins you took off: 0')
    // taken off once more: pinned again, as often as it is taken off
    takeOff(w)
    await mm($, '')
    expect(w.threads.get('local_b')).toMatchObject({ title: AGAIN, pinned: true })
    expect(pinCalls(w)).toEqual(['set_pinned | local_b | true', 'set_pinned | local_b | true'])
  })

  test('its name keeps updating while it is pinned again', LONG, async ($, on) => {
    const w = pinned(on)
    await tickOnce($, w)
    takeOff(w)
    await mm($, '')
    expect(w.threads.get('local_b')?.title).toBe(AGAIN)
    await w.clock.advance(3 * HOUR)
    await mm($, '')
    // (until 0.7.18: the same name with no marker, and not pinned)
    expect(w.threads.get('local_b')).toMatchObject({ title: '🟡 19h left · Bolt Staffing · reply · 2 new · still needs you', pinned: true })
  })

  test('something new arrives for the client: it stays pinned, ours, and no record stands', async ($, on) => {
    const w = pinned(on)
    await tickOnce($, w)
    takeOff(w)
    await mm($, '')
    // (until 0.7.18: ['local_b'], and not pinned until something new came)
    expect(off(w)).toEqual([])
    await mm($, '')
    expect(w.threads.get('local_b')?.pinned).toBe(true)
    // a third message from the client
    const more = feed({ drafts: [], tickets: {} })
    more.mail = [...(more.mail ?? []), mailFor(BOLT, 'Bolt Staffing (Sam)', 0)]
    w.setFeed(more)
    await mm($, '')
    expect(w.threads.get('local_b')?.pinned).toBe(true)
    expect(off(w)).toEqual([])
    expect((w.stored['mm.pins'] as Record<string, { byUs: boolean }>).local_b?.byUs).toBe(true)
    expect(await mm($, 'status')).toContain('pins you took off: 0')
  })

  for (const [name, newer] of [
    ['a package that covers more mail', { drafts: [packageFor(BOLT, 'Bolt Staffing (Sam)', { covers_through: ago(0.5) })], tickets: {} }],
    ['a task we committed to, created since', { drafts: [], tickets: { due_today: [{ ticket_id: 't9', project_id: BOLT, project_name: 'Bolt Staffing (Sam)', title: 'Send the rate card', due_at: new Date(NOW + 4 * HOUR).toISOString(), due_source: 'commitment', assignee_email: ME, created_at: ago(0.25) }] } }],
  ] as Array<[string, Partial<Feed>]>) {
    test(`new of another kind (${name}): pinned again`, async ($, on) => {
      const w = pinned(on)
      await tickOnce($, w)
      takeOff(w)
      await mm($, '')
      // (0.7.18, B) pinned again already: Bolt's reply still pins (until 0.7.18: not pinned until the newer item)
      expect(w.threads.get('local_b')?.pinned).toBe(true)
      w.setFeed(feed(newer))
      await mm($, '')
      expect(w.threads.get('local_b')?.pinned).toBe(true)
      expect(off(w)).toEqual([])
    })
  }

  test('the person presses Update for it: pinned again', async ($, on) => {
    rowsAsBefore(on)
    const w = pinned(on)
    await tickOnce($, w)
    takeOff(w)
    await mm($, '')
    const ui = await pane($)
    await ui.press({ key: `update:${BOLT}` })
    await ui.unmount()
    expect(w.threads.get('local_b')?.pinned).toBe(true)
    expect(off(w)).toEqual([])
  })

  test('the person starts a new thread for it (Start, /mm start): the pin comes back on the thread it still has', async ($, on) => {
    const w = pinned(on)
    await tickOnce($, w)
    takeOff(w)
    await mm($, '')
    // (0.7.18, B) pinned again already (until 0.7.18: ['local_b'], not pinned until Start)
    expect(off(w)).toEqual([])
    await mm($, 'start bolt staffing')
    expect(off(w)).toEqual([])
    expect(w.threads.get('local_b')?.pinned).toBe(true)
  })

  test('/mm link typed in the thread whose pin was taken off: pinned again', async ($, on) => {
    const w = world(on, {
      feed: feed({ drafts: [], tickets: {} }),
      self: thread(SELF, BOLT_TITLE, 0, { pinned: false }),
      store: { 'mm.links': { [BOLT]: SELF }, 'mm.pins': { [SELF]: { projectId: BOLT, client: 'Bolt Staffing', byUs: false } }, 'mm.unpinned': { [SELF]: { at: NOW - HOUR, mail: NOW, pkg: 0, task: 0 } } },
    })
    await mm($, '')
    // (0.7.18, B) an unpin record an older version made does not hold while Bolt still pins: pinned again on the pass
    // itself, before any link (until 0.7.18: not pinned until /mm link)
    expect(w.threads.get(SELF)).toMatchObject({ title: AGAIN, pinned: true })
    await mm($, 'link bolt staffing')
    expect(w.threads.get(SELF)?.pinned).toBe(true)
    expect(off(w)).toEqual([])
  })

  // (0.7.18) until 0.7.18 the person pinned it back over a standing unpin, and the pin was theirs; while the client pins, the
  // bridge pins it back first. Taken off and put back between two syncs, nothing is seen and nothing is done.
  test('the person takes it off and puts it back between two syncs: nothing is recorded, and no call is made', async ($, on) => {
    const w = pinned(on)
    await tickOnce($, w)
    takeOff(w)
    const t = w.threads.get('local_b')
    if (t) t.pinned = true
    await mm($, '')
    expect(off(w)).toEqual([])
    expect(w.threads.get('local_b')).toMatchObject({ title: BOLT_TITLE, pinned: true })
    expect(pinCalls(w)).toEqual([])
  })

  test('⛔ a pin the bridge took off itself is not the person\'s doing: when the client is back, it is pinned again', async ($, on) => {
    const w = pinned(on)
    await tickOnce($, w)
    // nothing waits on Bolt any more: we unpin it and tick it
    w.setFeed(feed({ drafts: [], tickets: {}, mail: [] }))
    await mm($, '')
    expect(w.threads.get('local_b')).toMatchObject({ title: '✓ Bolt Staffing · clear 11 AM', pinned: false })
    expect(off(w)).toEqual([])
    // the same two messages are back (a reply was undone): it pins as it did
    w.setFeed(feed({ drafts: [], tickets: {} }))
    await mm($, '')
    expect(w.threads.get('local_b')?.pinned).toBe(true)
    expect(off(w)).toEqual([])
  })

  test('pinned again, it counts as pinned; when the client is clear the thread gets its tick, and back again it pins as any client does', async ($, on) => {
    const w = pinned(on)
    await tickOnce($, w)
    takeOff(w)
    await mm($, '')
    // (until 0.7.18: 0, the unpin standing)
    expect((w.stored['mm.last'] as { pinned: number }).pinned).toBe(1)
    w.setFeed(feed({ drafts: [], tickets: {}, mail: [] }))
    await mm($, '')
    expect(w.threads.get('local_b')).toMatchObject({ title: '✓ Bolt Staffing · clear 11 AM', pinned: false })
    // back with the same two messages: the bridge took the last pin off itself, so it is pinned with no marker
    // (until 0.7.18: the person's unpin still stood, and it was not pinned)
    w.setFeed(feed({ drafts: [], tickets: {} }))
    await mm($, '')
    expect(w.threads.get('local_b')).toMatchObject({ title: BOLT_TITLE, pinned: true })
    expect(pinCalls(w).filter(c => c.endsWith('true'))).toEqual(['set_pinned | local_b | true', 'set_pinned | local_b | true'])
  })
})

// (0.7.12) a late name here says when it was due, `<1h late, due 12 PM` (until 0.7.12: `<1h late`)
// ⛔ (0.7.18, B) 0.5.14 held a hand unpin while the item was ahead of its time and once more after it was late. A client that
// still pins is now pinned again by the next pass, ahead or late (Rob, 2026-11-03: "Our bridge should repin it if there's
// still something needed"); the 10-16 case below is pinned at once.
describe('(t2) 0.5.14: a pin taken off by hand stays off only while the item is ahead of its time (Rob, 2026-10-16); (0.7.18) never while it pins', () => {
  /** Monday noon in New York: Bolt's reply is due an hour from NOW. */
  const DUE = NOW + HOUR
  /** Bolt wrote so many hours ago, its reply due at `due`, and (`more`) whatever else came since. */
  const boltFeed = (due = DUE, hoursAgo = 1, more: Array<ReturnType<typeof mailFor>> = []) =>
    feed({ drafts: [], tickets: {}, mail: [mailFor(BOLT, 'Bolt Staffing (Sam)', hoursAgo, { reply_due_at: new Date(due).toISOString() }), ...more] })
  /** Bolt's thread is linked, and pinned by us. */
  const pinned = (on: On, due = DUE) =>
    world(on, {
      feed: boltFeed(due),
      threads: [thread('local_b', '🔴 1h left · Bolt Staffing · reply', 20, { pinned: true }), thread('local_x', 'Unrelated notes', 5)],
      // auto off: these are about the person's own unpin, timed by the syncs alone (as in (t))
      store: { 'mm.links': { [BOLT]: 'local_b' }, 'mm.pins': { local_b: ourPin(BOLT, 'Bolt Staffing') }, 'mm.titles': { local_b: 'Staffing plan' }, 'mm.autostart': { on: false } },
    })
  const setPin = (w: { threads: Map<string, Thread> }, pinnedNow: boolean) => {
    const t = w.threads.get('local_b')
    if (t) t.pinned = pinnedNow
  }
  /** The bridge's pins: each time it put a pin on a thread. */
  const pinsOn = (w: { writes: () => string[] }) => w.writes().filter(c => c.startsWith('set_pinned') && c.endsWith('true'))
  const off = (w: { stored: Record<string, unknown> }) => Object.keys((w.stored['mm.unpinned'] ?? {}) as Record<string, unknown>)
  const ours = (w: { stored: Record<string, unknown> }) => (w.stored['mm.pins'] as Record<string, { byUs: boolean }>).local_b?.byUs

  test('taken off while the reply is ahead: (0.7.18) pinned again by the next pass, its name kept up to date; taken off again once late, pinned again', LONG, async ($, on) => {
    const w = pinned(on)
    await tickOnce($, w)
    expect(w.threads.get('local_b')?.pinned).toBe(true)
    setPin(w, false)
    await mm($, '')
    // (until 0.7.18: off until noon passed, then pinned again once)
    expect(w.threads.get('local_b')).toMatchObject({ title: '🔴 <1h left · Bolt Staffing · reply · still needs you', pinned: true })
    expect(off(w)).toEqual([])
    await w.clock.advance(50 * 60_000)
    await mm($, '')
    expect(w.threads.get('local_b')).toMatchObject({ title: '🔴 <1h left · Bolt Staffing · reply · still needs you', pinned: true })
    await w.clock.advance(15 * 60_000)
    expect(w.threads.get('local_b')).toMatchObject({ title: '🔴 <1h late, due 12 PM · Bolt Staffing · reply · still needs you', pinned: true })
    expect(pinsOn(w)).toEqual(['set_pinned | local_b | true'])
    expect(ours(w)).toBe(true)
    // taken off again, now that it is late: (until 0.7.18 it stayed off) pinned again
    setPin(w, false)
    await w.clock.advance(2 * HOUR)
    await mm($, '')
    expect(w.threads.get('local_b')).toMatchObject({ title: '🔴 2h late, due 12 PM · Bolt Staffing · reply · still needs you', pinned: true })
    expect(pinsOn(w)).toHaveLength(2)
    expect(off(w)).toEqual([])
    expect(await mm($, 'status')).toContain('pins you took off: 0')
  })

  test('taken off when it is already late: (0.7.18) pinned again, sync after sync', LONG, async ($, on) => {
    const w = pinned(on, NOW - 30 * 60_000)
    await tickOnce($, w)
    expect(w.threads.get('local_b')?.pinned).toBe(true)
    setPin(w, false)
    await w.clock.advance(3 * HOUR)
    await mm($, '')
    // (until 0.7.18: it stayed off)
    expect(w.threads.get('local_b')).toMatchObject({ title: '🔴 4h late, due 10:30 AM · Bolt Staffing · reply · still needs you', pinned: true })
    expect(pinsOn(w)).toEqual(['set_pinned | local_b | true'])
    expect(off(w)).toEqual([])
  })

  test('the 10-16 case: a record an older version made (no `seen`), its pin taken off the evening before: (0.7.18) pinned again at once, the reply an hour from due', LONG, async ($, on) => {
    // Bolt wrote 15 hours ago, the pin came off 13 hours ago (Sunday 10 PM ET), nothing new since; due at noon
    const w = world(on, {
      feed: boltFeed(DUE, 15),
      threads: [thread('local_b', '🔴 1h left · Bolt Staffing · reply', 20, { pinned: false }), thread('local_x', 'Unrelated notes', 5)],
      store: {
        'mm.links': { [BOLT]: 'local_b' },
        'mm.pins': { local_b: { projectId: BOLT, client: 'Bolt Staffing', byUs: false } },
        'mm.titles': { local_b: 'Staffing plan' },
        'mm.unpinned': { local_b: { at: NOW - 13 * HOUR, mail: NOW - 15 * HOUR, pkg: 0, task: 0 } },
        'mm.autostart': { on: false },
      },
    })
    await tickOnce($, w)
    // (until 0.7.18: not pinned until the reply was late, 70 minutes on)
    expect(w.threads.get('local_b')).toMatchObject({ title: '🔴 <1h left · Bolt Staffing · reply · still needs you', pinned: true })
    expect(off(w)).toEqual([])
    await w.clock.advance(70 * 60_000)
    expect(w.threads.get('local_b')).toMatchObject({ title: '🔴 <1h late, due 12 PM · Bolt Staffing · reply · still needs you', pinned: true })
    expect(pinsOn(w)).toEqual(['set_pinned | local_b | true'])
    expect(off(w)).toEqual([])
  })
})

describe('(u) a client whose reply drafts a teammate holds: not pinned, not counted, under With a teammate', () => {
  /** Bolt wrote twice this morning and its thread was pinned by us. A teammate then picked up its reply drafts. */
  const handedOver = (on: On, more: WorldOptions = {}, feedOver: Partial<Feed> = {}) =>
    world(on, {
      feed: feed({ drafts: [packageFor(BOLT, 'Bolt Staffing (Sam)', heldBy('J.Smith@example.com'))], tickets: {}, ...feedOver }),
      threads: [thread('local_b', BOLT_TITLE, 20, { pinned: true }), thread('local_x', 'Unrelated notes', 5)],
      store: { 'mm.links': { [BOLT]: 'local_b' }, 'mm.pins': { local_b: ourPin(BOLT, 'Bolt Staffing') }, 'mm.titles': { local_b: 'Staffing plan' } },
      ...more,
    })
  const WITH = '🟡 with J Smith · Bolt Staffing · reply · 2 new'
  /** (0.7.5) Its row in the pane: one line, who has the drafts at the end (the thread's name is WITH, unchanged). */
  const WITH_ROW = '🟡 Bolt Staffing · reply · 2 new · with J Smith'
  const ASK = 'J Smith picked up the reply drafts for this client (Mon 10 AM) and has 1 draft not sent yet. Ask J Smith before writing a second reply.'

  test('our pin comes off its thread, its name says who has it, and the header, the status line and the band do not count it', async ($, on) => {
    const w = handedOver(on, {}, { tickets: { due_today: [{ ticket_id: 't1', project_id: CEDAR, project_name: 'Cedar Dental', title: 'Send the intake form', due_at: new Date(NOW + 5 * HOUR).toISOString(), due_source: 'commitment', assignee_email: ME }] } })
    await tickOnce($, w)
    expect(w.threads.get('local_b')).toMatchObject({ title: WITH, pinned: false })
    expect((w.stored['mm.pins'] as Record<string, unknown>).local_b).toEqual({ projectId: BOLT, client: 'Bolt Staffing', byUs: false })
    // taken off by the bridge, so it is not remembered as the person's unpin
    expect(w.stored['mm.unpinned']).toEqual({})
    expect(await mm($, '')).toBe('1 client need you; 0 threads pinned. The list is in the side pane.')
    const band = await bandOf($)
    expect(await lines(band)).toEqual([`Needs you: 0 pinned · 1 with no thread: Cedar Dental. ${chipIn('Cedar Dental', '4 PM')}`])
    await band.unmount()
    const ui = await pane($)
    expect((await lines(ui))[0]).toBe('Needs you (1)')
    // closed until opened; then the row, who to ask, and Drafts alone
    expect(await lines(ui)).not.toContain(`2. ${WITH_ROW}`)
    expect((await buttons(ui)).filter(b => b[0].startsWith('mm-fold:'))).toEqual([['mm-fold:teammate', 'With a teammate (1)']])
    await ui.press({ key: 'mm-fold:teammate' })
    const all = await lines(ui)
    // (0.7.5) its one line (who has the drafts in it), then who to ask
    const from = all.indexOf(`2. ${WITH_ROW}`)
    expect(all.slice(from, from + 2)).toEqual([`2. ${WITH_ROW}`, ASK])
    expect(await buttonsOf(ui, BOLT)).toEqual(['Drafts'])
    // Drafts shows what is waiting and who to ask: no pickup view is read for a package that is not the viewer's
    const reads = w.fetched.filter(u => u.includes('/reply-package')).length
    await ui.press({ key: `drafts:${BOLT}` })
    expect(w.fetched.filter(u => u.includes('/reply-package')).length).toBe(reads)
    expect((await ui.find({ type: 'Markdown' }))?.text.split('\n').at(-1)).toBe(`_${ASK}_`)
    await ui.unmount()
    // no message; the timer's own chip for Cedar (R4), and none for Bolt: a teammate has it
    expect(w.acted()).toEqual([CEDAR_AUTO_CHIP])
    expect(w.prompts).toEqual([])
  })

  test('a pin the person put on that thread themselves stays', async ($, on) => {
    const w = handedOver(on, { store: { 'mm.links': { [BOLT]: 'local_b' }, 'mm.pins': { local_b: { projectId: BOLT, client: 'Bolt Staffing', byUs: false } } } })
    await mm($, '')
    expect(w.threads.get('local_b')).toMatchObject({ title: WITH, pinned: true })
    expect(w.writes().filter(c => c.startsWith('set_pinned'))).toEqual([])
  })

  test('the exception: a committed task of my own due there keeps it in the list and pinned, with who has the drafts at the end of its name (0.7.73: the row is its head and its line of pace; the thread\'s name keeps who has the drafts)', async ($, on) => {
    const mine = { ticket_id: 't9', project_id: BOLT, project_name: 'Bolt Staffing (Sam)', title: 'Send the rate card', due_at: new Date(NOW + 5 * HOUR).toISOString(), due_source: 'commitment', assignee_email: ME }
    const w = handedOver(on, {}, { tickets: { due_today: [mine] } })
    expect(await mm($, '')).toBe('1 client need you; 1 thread pinned. The list is in the side pane.')
    // (0.7.82) the reply's own 22h, then my task's 5h (until 0.7.82 the reply read the task's 5h; `2 new` drops for length, as THREAD_TITLE_MAX says)
    expect(w.threads.get('local_b')).toMatchObject({ title: '🔴 22h left · Bolt Staffing · reply · with J Smith · task 5h left', pinned: true })
    const ui = await pane($)
    // (0.7.5) its row in one line, who has the drafts at the end, and the task on its second (the reason is not drawn)
    expect(await lines(ui)).toContain('1. Bolt Staffing: deliver "Send the rate card"')
    expect(await meta(ui, 'Bolt Staffing: deliver "Send the rate card"')).toBe('🟢 on pace · due 4 PM · pinned · due within 24 business hours · your ticket')
    expect(await under(ui, 'Bolt Staffing: deliver "Send the rate card"')).toBe('1 task due')
    expect((await buttons(ui)).filter(b => b[0].startsWith('mm-fold:'))).toEqual([])
    expect(await buttonsOf(ui, BOLT)).toEqual([])
    await ui.unmount()
  })

  test('when the hold ends the client is back where the feed puts it, and its thread is pinned again', async ($, on) => {
    const w = handedOver(on)
    await mm($, '')
    expect(w.threads.get('local_b')).toMatchObject({ title: WITH, pinned: false })
    // released: the package is prepared again, and mine
    w.setFeed(feed({ drafts: [packageFor(BOLT, 'Bolt Staffing (Sam)')], tickets: {} }))
    expect(await mm($, '')).toBe('1 client need you; 1 thread pinned. The list is in the side pane.')
    expect(w.threads.get('local_b')).toMatchObject({ title: '🟡 21h left · Bolt Staffing · reply ready · 2 new', pinned: true })
    expect((w.stored['mm.pins'] as Record<string, { byUs: boolean }>).local_b?.byUs).toBe(true)
    // handed over again, then sent: the client's two messages are answered and nothing is left
    w.setFeed(feed({ drafts: [packageFor(BOLT, 'Bolt Staffing (Sam)', heldBy('J.Smith@example.com'))], tickets: {} }))
    await mm($, '')
    expect(w.threads.get('local_b')).toMatchObject({ title: WITH, pinned: false })
    w.setFeed(feed({ drafts: [], tickets: {}, mail: [] }))
    await mm($, '')
    expect(w.threads.get('local_b')).toMatchObject({ title: '✓ Bolt Staffing · clear 11 AM', pinned: false })
  })

  // (0.7.12) until 0.7.12 Acme's ten-day-old mail stood under a second group, Older, after With a teammate. What was due
  // before the cut is considered nowhere now: one group.
  test('the group under the list: With a teammate; (0.7.12) no Older, and mail due before the cut is in no group', async ($, on) => {
    const w = handedOver(on, {}, { mail: [...(feed().mail ?? []), mailFor(ACME, 'Acme Roofing — Pat', 10 * 24)] })
    expect(await mm($, '')).toBe('Nothing needs you right now.')
    const ui = await pane($)
    expect((await buttons(ui)).filter(b => b[0].startsWith('mm-fold:'))).toEqual([['mm-fold:teammate', 'With a teammate (1)']])
    await ui.press({ key: 'mm-fold:teammate' })
    const all = await lines(ui)
    // (0.7.5) each row in one line
    expect(all.filter(l => /^\d+\. /.test(l))).toEqual([`1. ${WITH_ROW}`])
    await ui.unmount()
    expect(w.acted()).toEqual([])
  })

  test('a typed /mm update <client> still reaches it, with the kickoff that says not to draft a second reply', async ($, on) => {
    const w = handedOver(on)
    await mm($, '')
    expect(await mm($, 'update bolt staffing')).toContain('Sent to Bolt Staffing\'s thread')
    expect(String(w.acted()[0]?.args.message ?? w.acted()[0]?.args.text ?? JSON.stringify(w.acted()[0]?.args))).toContain('Do not run prep and do not draft a second reply.')
    // and it is still not pinned: it is not the viewer's to act on
    expect(w.threads.get('local_b')?.pinned).toBe(false)
  })
})

// ---------------------------------------------------------------------------------------------------- round 3
// (v) /mm link takes any client the feed knows; B1 every write of a shared map goes over a fresh copy; B3 a
// thread is linked by itself only to the one client its sessions declared; B4 a package flagged for the
// founder lists for him whoever owns the client.

describe('(v) /mm link takes any client the feed knows, by name or by project id', () => {
  const ZED = '66666666-6666-4666-8666-666666666666'
  const ZEN = '44444444-4444-4444-8444-444444444444'
  const ZEN_GARDEN = '55555555-5555-4555-8555-555555555555'
  const ACME_GLASS = '88888888-8888-4888-8888-888888888888'
  const YEW = '99999999-9999-4999-8999-999999999999'
  /** Known only from the feed's threads: an id and no name. */
  const QUILL = '77777777-7777-4777-8777-777777777777'
  const AB1 = 'abababab-1111-4111-8111-111111111111'
  const AB2 = 'abababab-2222-4222-8222-222222222222'
  /** Acme, Bolt and Cedar need the person; Zed, Zen, Zen Garden and Acme Glass were answered; Yew has a ticket with no date we committed to. */
  const known = (): Feed => {
    const f = feed({
      threads: [declared(QUILL, 'cli-quill', 5), declared(AB1, 'cli-ab1', 6), declared(AB2, 'cli-ab2', 7)],
    })
    f.mail = [
      ...(f.mail ?? []),
      mailFor(ZED, 'Zed Plumbing — Lee', 30, { reply_status: 'replied' }),
      mailFor(ZEN, 'Zen', 31, { reply_status: 'replied' }),
      mailFor(ZEN_GARDEN, 'Zen Garden Spa', 32, { reply_status: 'replied' }),
      mailFor(ACME_GLASS, 'Acme Glass', 33, { reply_status: 'replied' }),
    ] as Feed['mail']
    f.tickets = { ...f.tickets, due_soon: [{ ticket_id: 't9', project_id: YEW, project_name: 'Yew Legal', title: 'Renewal', due_at: new Date(NOW + 30 * HOUR).toISOString(), due_source: 'sla', assignee_email: ME }] }
    return f
  }
  const linkWorld = (on: On, more: WorldOptions = {}) => world(on, { feed: known(), ...more })
  const NOTHING = 'Nothing needs you on this client right now.'

  test('[5] a client with nothing waiting is linked by name: claimed, not stamped, not pinned, and a sync runs', async ($, on) => {
    const w = linkWorld(on, { store: { 'mm.unlinked': { [SELF]: NOW - HOUR }, 'mm.links': { [BOLT]: SELF }, 'mm.auto': { [BOLT]: { sid: SELF, miss: 0 } } } })
    expect(await mm($, 'link Zed Plumbing')).toBe(`This thread is now Zed Plumbing's. ${NOTHING}`)
    // the unlink record is forgotten, the thread is no longer Bolt's, and the link is the person's
    expect(w.stored['mm.unlinked']).toEqual({})
    expect(w.stored['mm.links']).toEqual({ [ZED]: SELF })
    expect(w.stored['mm.auto']).toEqual({})
    // nothing was acted on, so nothing pins: no stamp, no pin, no rename, no message, no chip
    expect(w.stored['mm.acted']).toBeUndefined()
    expect(w.threads.get(SELF)).toMatchObject({ title: 'Morning hub', pinned: false })
    expect(w.writes()).toEqual([])
    // the sync ran after the link (the list is up to date) and it keeps the link
    expect((w.stored['mm.last'] as { at: number }).at).toBe(NOW)
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({ [ZED]: SELF })
    expect(await mm($, 'view')).toBe(NOTHING)
  })

  test('[1] [2] the three lists and every client the feed names, together: an exact name, else every name that contains it', async ($, on) => {
    const w = linkWorld(on)
    // (F3) "acme" is in Acme Roofing on the list and Acme Glass in the feed: a question, nothing written
    const before = snapshot(w)
    expect(await mm($, 'link acme')).toBe('More than one client matches "acme": Acme Roofing, Acme Glass. Type more of the name.')
    expect(snapshot(w)).toBe(before)
    expect(await mm($, 'link acme roofing')).toBe('This thread is now Acme Roofing\'s. Showing Acme Roofing in the side pane.')
    expect(w.stored['mm.acted']).toEqual({ [ACME]: { sid: SELF, at: NOW } })
    expect(await mm($, 'link acme glass')).toBe(`This thread is now Acme Glass's. ${NOTHING}`)
    expect(w.stored['mm.links']).toEqual({ [ACME_GLASS]: SELF })
    // an exact short name over the names that contain it
    expect(await mm($, 'link zen')).toBe(`This thread is now Zen's. ${NOTHING}`)
    expect(await mm($, 'link garden')).toBe(`This thread is now Zen Garden Spa's. ${NOTHING}`)
    expect(w.stored['mm.links']).toEqual({ [ZEN_GARDEN]: SELF })
    // a ticket names its client too, whatever its date
    expect(await mm($, 'link yew legal')).toBe(`This thread is now Yew Legal's. ${NOTHING}`)
    expect(w.acted()).toEqual([])
  })

  test('[4] more than one client in the feed: the question, and nothing is written', async ($, on) => {
    const w = linkWorld(on)
    await mm($, '')
    const before = snapshot(w)
    expect(await mm($, 'link z')).toBe('More than one client matches "z": Zed Plumbing, Zen, Zen Garden Spa. Type more of the name.')
    expect(await mm($, 'link abababab')).toBe(`More than one client matches "abababab": ${AB1}, ${AB2}. Type more of the name.`)
    expect(snapshot(w)).toBe(before)
  })

  test('[3] [7] a project id: the whole id, or its first 8 characters; one known only from the feed\'s threads is named by its id', async ($, on) => {
    const w = linkWorld(on)
    expect(await mm($, `link ${ZED}`)).toBe(`This thread is now Zed Plumbing's. ${NOTHING}`)
    expect(await mm($, 'link 66666666')).toBe(`This thread is now Zed Plumbing's. ${NOTHING}`)
    expect(w.stored['mm.links']).toEqual({ [ZED]: SELF })
    expect(await mm($, 'link 77777777')).toBe(`This thread is now client 77777777's. ${NOTHING}`)
    expect(w.stored['mm.links']).toEqual({ [QUILL]: SELF })
    // as a sentence names it, and the whole id of one of two that share their first 8 characters
    expect(await mm($, 'link client 77777777')).toBe(`This thread is now client 77777777's. ${NOTHING}`)
    expect(await mm($, `link ${AB2}`)).toBe(`This thread is now client abababab's. ${NOTHING}`)
    expect(w.stored['mm.links']).toEqual({ [AB2]: SELF })
    // a lead that is not 8 characters, or not an id the feed carries, names nobody
    expect(await mm($, 'link 7777777')).toBe('No client named "7777777" is in your feed. /mm link takes a client\'s name or project id.')
    expect(await mm($, 'link 12345678')).toBe('No client named "12345678" is in your feed. /mm link takes a client\'s name or project id.')
  })

  test('[7] a client known only by its id is named from the bridge\'s pin record, else from the name the bridge gave its thread', async ($, on) => {
    const w = linkWorld(on, {
      threads: [thread('local_q', '✓ Quill Accounting · clear 9 AM', 50)],
      store: { 'mm.links': { [QUILL]: 'local_q' } },
    })
    expect(await mm($, 'link 77777777')).toBe(`This thread is now Quill Accounting's. ${NOTHING}`)
    expect(w.stored['mm.links']).toEqual({ [QUILL]: SELF })
    w.stored['mm.pins'] = { local_old: { projectId: QUILL, client: 'Quill & Sons', byUs: false } }
    expect(await mm($, 'unlink')).toBe('This thread is no longer linked to a client.')
    expect(await mm($, 'link 77777777')).toBe(`This thread is now Quill & Sons's. ${NOTHING}`)
  })

  test('nothing anywhere in the feed: /mm link says so; /mm start and /mm update still look at the lists alone', async ($, on) => {
    const w = linkWorld(on)
    await mm($, '')
    const before = snapshot(w)
    expect(await mm($, 'link nobody')).toBe('No client named "nobody" is in your feed. /mm link takes a client\'s name or project id.')
    expect(await mm($, 'start Zed Plumbing')).toBe('No client matching "Zed Plumbing" needs you right now. /mm shows who does.')
    expect(await mm($, 'update Zed Plumbing')).toBe('No client matching "Zed Plumbing" needs you right now. /mm shows who does.')
    expect(await mm($, 'update 66666666')).toBe('No client matching "66666666" needs you right now. /mm shows who does.')
    expect(snapshot(w)).toBe(before)
    expect(w.acted()).toEqual([])
  })

  test('[5] the thread was named and pinned by us for the client it was: our pin comes off, its name says the new client is clear, and the pane stops showing the old client', async ($, on) => {
    const w = linkWorld(on, { self: thread(SELF, 'Morning hub', 1), store: { 'mm.links': { [BOLT]: SELF } } })
    expect(await mm($, 'view')).toBe('Showing Bolt Staffing in the side pane.')
    expect(w.threads.get(SELF)).toMatchObject({ title: BOLT_TITLE, pinned: true })
    expect(await mm($, 'link Zed Plumbing')).toBe(`This thread is now Zed Plumbing's. ${NOTHING}`)
    expect(w.threads.get(SELF)).toMatchObject({ title: '✓ Zed Plumbing · clear 11 AM', pinned: false })
    expect(w.stored['mm.pins']).toEqual({})
    const ui = await pane($)
    const all = await lines(ui)
    expect(all).not.toContain('This thread: Bolt Staffing')
    expect(await ui.find({ type: 'Markdown' })).toBeUndefined()
    await ui.unmount()
    // and /mm unlink gives the thread its own name back
    await mm($, 'unlink')
    expect(w.threads.get(SELF)?.title).toBe('Morning hub')
  })

  test('[6] the person-only rule holds: the tool links a client with nothing waiting in a thread that is nobody\'s, and is refused in one that is another client\'s', async ($, on) => {
    const w = linkWorld(on, { store: { 'mm.links': { [BOLT]: SELF } }, self: thread(SELF, 'Bolt thread', 1) })
    const before = snapshot(w)
    expect(await tool($, 'link Zed Plumbing')).toBe('This thread is Bolt Staffing\'s. Only the person can move it: they type /mm link Zed Plumbing.')
    expect(await tool($, 'link 77777777')).toBe('This thread is Bolt Staffing\'s. Only the person can move it: they type /mm link client 77777777.')
    expect(snapshot(w)).toBe(before)
    // what the refusal says to type works
    expect(await mm($, 'link client 77777777')).toBe(`This thread is now client 77777777's. ${NOTHING}`)
    await mm($, 'unlink')
    w.stored['mm.unlinked'] = {}
    w.stored['mm.links'] = {}
    expect(await tool($, 'link Zed Plumbing')).toBe(`This thread is now Zed Plumbing's. ${NOTHING}`)
    expect(w.stored['mm.links']).toEqual({ [ZED]: SELF })
    expect(w.acted()).toEqual([])
  })
})

describe('B1: a pass writes only what it changed, over a fresh copy; what the person\'s act wrote is checked again', () => {
  // (concurrency.test.ts runs a dozen sessions at once against one store; these are the same rules, one at a time)

  test('a sync never takes back a link, an unlink, a pin record or a pair another thread wrote while it waited on the app', async ($, on) => {
    let wrote = false
    const w = world(on, {
      threads: [thread('local_a', 'Roof quote', 30), thread('local_b', 'Chip for Bolt', 0), thread('local_c', 'Dental notes', 40)],
      // the app's list leaves Acme's thread out: the sync asks for it by id, after it has read the links
      unlisted: ['local_a'],
      store: { 'mm.links': { [ACME]: 'local_a', [CEDAR]: 'local_c' } },
      during: (call, stored) => {
        if (wrote || call.tool !== 'get_session' || call.args.session_id !== 'local_a') return
        wrote = true
        // meanwhile: Bolt's new thread links itself from its marker; the person unlinks Cedar's thread there
        // (its link goes, its unlink record comes); a session writes its pair; another pins a thread of its own
        stored['mm.links'] = { [ACME]: 'local_a', [BOLT]: 'local_b' }
        stored['mm.unlinked'] = { local_c: NOW }
        stored['mm.threads'] = { 'cli-bolt': { app: 'local_b', at: NOW } }
        stored['mm.pins'] = { ...(stored['mm.pins'] as object), local_x: { projectId: CEDAR, client: 'Cedar Dental', byUs: false } }
      },
    })
    await mm($, '')
    expect(wrote).toBe(true)
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_a', [BOLT]: 'local_b' })
    expect(w.stored['mm.unlinked']).toEqual({ local_c: NOW })
    expect(w.stored['mm.threads']).toEqual({ 'cli-bolt': { app: 'local_b', at: NOW } })
    expect((w.stored['mm.pins'] as Record<string, unknown>).local_x).toEqual({ projectId: CEDAR, client: 'Cedar Dental', byUs: false })
    // and the next sync works from all of it: Bolt's thread is pinned and named as Bolt's
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_a', [BOLT]: 'local_b' })
    expect(w.threads.get('local_b')).toMatchObject({ title: BOLT_TITLE, pinned: true })
  })

  test('the link a marker wrote is checked again 1 to 3 seconds later, and written again when it is gone', async ($, on) => {
    const w = world(on)
    await mm($, '')
    await $.prompt.submit({ text: ACME_KICKOFF, wait: false, origin: { kind: 'sdk' } } as never)
    expect(w.stored['mm.links']).toEqual({ [ACME]: SELF })
    // another session's write, begun before this one, lands after it
    w.stored['mm.links'] = {}
    await w.clock.advance(900)
    expect(w.stored['mm.links']).toEqual({})
    await w.clock.advance(2_200)
    expect(w.stored['mm.links']).toEqual({ [ACME]: SELF })
    // once: a later loss is the next sync's to see
    w.stored['mm.links'] = {}
    await w.clock.advance(10_000)
    expect(w.stored['mm.links']).toEqual({})
  })

  test('the check leaves it: unlinked since, taken by another thread by the chip rule or by the person, or never this thread\'s', async ($, on) => {
    const w = world(on, { threads: [thread('local_o', 'Other thread', 2)] })
    await mm($, '')
    const marker = async () => {
      w.stored['mm.links'] = {}
      await $.prompt.submit({ text: ACME_KICKOFF, wait: false, origin: { kind: 'sdk' } } as never)
      expect(w.stored['mm.links']).toEqual({ [ACME]: SELF })
    }
    // the person unlinked this thread meanwhile
    await marker()
    w.stored['mm.links'] = {}
    w.stored['mm.unlinked'] = { [SELF]: NOW }
    await w.clock.advance(3_100)
    expect(w.stored['mm.links']).toEqual({})
    w.stored['mm.unlinked'] = {}
    // a thread started from the bridge's chip took the client: this one is on the list of threads given back
    await marker()
    w.stored['mm.links'] = { [ACME]: 'local_o' }
    w.stored['mm.released'] = [SELF]
    await w.clock.advance(3_100)
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_o' })
    w.stored['mm.released'] = []
    // the person linked another thread to it
    await marker()
    w.stored['mm.links'] = { [ACME]: 'local_o' }
    await w.clock.advance(3_100)
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_o' })
    // ⛔ but a link the bridge made by itself does not keep it from the thread the person started
    await marker()
    w.stored['mm.links'] = { [ACME]: 'local_o' }
    w.stored['mm.auto'] = { [ACME]: { sid: 'local_o', miss: 0 } }
    await w.clock.advance(3_100)
    expect(w.stored['mm.links']).toEqual({ [ACME]: SELF })
    expect(w.stored['mm.auto']).toEqual({})
    // a marker this thread was refused (it is Bolt's) is never written later
    w.stored['mm.links'] = { [BOLT]: SELF }
    await $.prompt.submit({ text: ACME_KICKOFF, wait: false, origin: { kind: 'sdk' } } as never)
    w.stored['mm.links'] = { [BOLT]: SELF }
    await w.clock.advance(3_100)
    expect(w.stored['mm.links']).toEqual({ [BOLT]: SELF })
  })

  test('a session\'s own pair is checked again the same way', async ($, on) => {
    const w = world(on)
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    expect(w.stored['mm.threads']).toEqual({ [SELF_CLI]: { app: SELF, at: NOW + 4_000, since: NOW + 4_000 } })
    w.stored['mm.threads'] = { 'cli-other': { app: 'local_other', at: NOW } }
    await w.clock.advance(3_100)
    expect(w.stored['mm.threads']).toEqual({ 'cli-other': { app: 'local_other', at: NOW }, [SELF_CLI]: { app: SELF, at: NOW + 4_000, since: NOW + 4_000 } })
  })

  test('upgrading from a 0.4.1 store keeps every link, pin and unlink record', async ($, on) => {
    const ZED = '66666666-6666-4666-8666-666666666666'
    // the keys and shapes 0.4.1 leaves (Rob's store, 2026-10-13): no teammate or older list, no released,
    // chips, sent, ctx or unpinned keys yet
    const store = {
      'mm.lease': { owner: 'a-session-that-closed', until: NOW - 60_000 },
      'mm.links': { [ACME]: 'local_a', [BOLT]: 'local_b', [CEDAR]: 'local_c', [ZED]: 'local_z' },
      'mm.pins': { local_a: ourPin(ACME, 'Acme Roofing'), local_b: { projectId: BOLT, client: 'Bolt Staffing', byUs: false }, local_c: ourPin(CEDAR, 'Cedar Dental') },
      'mm.last': { at: NOW - 10 * 60_000, member: ME, items: [], pinned: 3, recs: {}, projects: [ACME, BOLT, CEDAR, ZED] },
      'mm.threads': { 'cli-acme': { app: 'local_a', at: NOW - HOUR } },
      'mm.records': { local_b: { m: 1, cli: 'cli-b' } },
      'mm.titles': { local_a: 'Roof quote', local_c: 'Dental intake' },
      'mm.auto': { [CEDAR]: { sid: 'local_c', miss: 1, at: NOW - 10 * 60_000 } },
      'mm.acted': { [BOLT]: { sid: 'local_b', at: NOW - HOUR } },
      'mm.noted': { local_a: 'pkg:aaaaaaaa' },
      'mm.unlinked': { local_u: NOW - 2 * HOUR },
    }
    const w = world(on, {
      threads: [
        thread('local_a', ACME_TITLE, 3, { pinned: true }), thread('local_b', BOLT_TITLE, 2, { pinned: true }), thread('local_c', CEDAR_TITLE, 0.5, { pinned: true }),
        thread('local_z', '✓ Zed Plumbing · clear 9 AM', 50), thread('local_u', 'Unlinked notes', 6),
      ],
      store,
    })
    // the new version's first tick in this thread: its pair, and a sync (the lease is free)
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    await w.clock.advance(3_100)
    await mm($, '')
    expect(w.stored['mm.links']).toEqual(store['mm.links'])
    expect(w.stored['mm.unlinked']).toEqual(store['mm.unlinked'])
    expect(w.stored['mm.pins']).toEqual(store['mm.pins'])
    expect(w.stored['mm.acted']).toEqual(store['mm.acted'])
    // (0.5.2, R11) an older version's link record is dated the first time this version sees it
    expect(w.stored['mm.auto']).toEqual({ [CEDAR]: { ...store['mm.auto'][CEDAR], made: NOW + 4_000 } })
    expect(w.stored['mm.titles']).toEqual(store['mm.titles'])
    expect(w.stored['mm.records']).toEqual(store['mm.records'])
    expect(w.stored['mm.threads']).toEqual({ ...store['mm.threads'], [SELF_CLI]: { app: SELF, at: NOW + 4_000, since: NOW + 4_000 } })
    // the threads are as they were: each still its client's, and pinned
    for (const sid of ['local_a', 'local_b', 'local_c']) expect(w.threads.get(sid)?.pinned).toBe(true)
    expect(w.threads.get('local_u')?.title).toBe('Unlinked notes')
    // (0.5.11, review of PR #15, F3) nothing is sent by itself yet: this bridge has only just seen each client
    expect(w.acted()).toEqual([])
    // (0.5.11) once it has seen them for 10 minutes: Acme's, Bolt's and Cedar's linked threads get their update by itself,
    // once, which stamps nothing and claims nothing (`mm.acted` and Cedar's `mm.auto` record above are as they were);
    // (0.7.14) Bolt's, mail with no drafts ready, too: its drafts follow. ((0.7.101) Cedar's carries one task alone, so its thread was
    // used half an hour ago: such an update goes only into a thread whose prompt cache still holds, `quietNews`.)
    for (let i = 0; i < 11; i++) await w.clock.advance(60_000)
    expect(w.acted().map(c => `${c.tool} ${String(c.args.session_id)}`).sort()).toEqual(['send_message local_a', 'send_message local_b', 'send_message local_c'])
    expect(w.stored['mm.acted']).toEqual(store['mm.acted'])
    // (0.7.6) each update carried its client's marker, now on record for its thread (`markUpdated`): Cedar's thread is
    // its own by that record, so the syncs after it set the old miss count back to 0 as for any thread that is its
    // client's (until 0.7.6 the record stayed exactly as 0.4.1 left it, the feed listing no session); it is still the
    // bridge's own link, made when this version first saw it, and nothing was stamped or claimed
    expect(w.stored['mm.marked']).toEqual({ local_a: ACME, local_b: BOLT, local_c: CEDAR })
    expect((w.stored['mm.auto'] as Record<string, unknown>)[CEDAR]).toEqual({ sid: 'local_c', miss: 0, made: NOW + 4_000 })
  })
})

describe('B3: a thread is linked by itself only to the one client its sessions declared', () => {
  /** Massmarket's internal-ops project: a project like any other here. */
  const INTERNAL = 'e6deffc3-2713-4def-a11d-b75a1efba9c1'
  const pipeline = (on: On) =>
    world(on, {
      feed: feed({ threads: [declared(ACME, 'cli-pipe', 2)] }),
      threads: [thread('local_pipe', 'Pipeline speed', 2)],
      store: { 'mm.threads': { 'cli-pipe': { app: 'local_pipe', at: NOW } } },
    })

  test('[3] the Pipeline speed case: once the feed shows its session declared another project too, the link it made by itself is let go on the next sync, its name back and our pin off', async ($, on) => {
    const w = pipeline(on)
    await mm($, '')
    // the feed could not tell: the session's only row named Acme
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_pipe' })
    expect(w.stored['mm.auto']).toEqual({ [ACME]: { sid: 'local_pipe', miss: 0, made: expect.any(Number) } })
    expect(w.threads.get('local_pipe')).toMatchObject({ title: ACME_TITLE, pinned: true })
    // the feed now carries that session's internal-ops row as well
    w.setFeed(feed({ threads: [declared(ACME, 'cli-pipe', 2), declared(INTERNAL, 'cli-pipe', 1)] }))
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({})
    expect(w.stored['mm.auto']).toEqual({})
    expect(w.threads.get('local_pipe')).toMatchObject({ title: 'Pipeline speed', pinned: false })
    // not the person's unlink: no record of one
    expect(w.stored['mm.unlinked']).toBeUndefined()
    // ⛔ and Acme's row no longer offers it (Opus, 2026-10-13): no thread for Update to send into ((0.7.5) its one line says no thread)
    const ui = await pane($)
    expect(await lines(ui)).toContain(`2. ${ACME_FRESH}`)
    expect(await buttonsOf(ui, ACME)).toEqual(['Start thread'])
    await ui.unmount()
    expect(await mm($, 'update acme roofing')).toBe('No thread for Acme Roofing yet: use /mm start Acme Roofing.')
    // nor does it link itself again while the feed shows both
    await w.clock.advance(6 * 60_000)
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({})
    expect(w.acted()).toEqual([])
  })

  test('[Q1] the Pipeline speed case, pressed: Update on Acme\'s row, drawn while the thread was linked by itself, does not send into it once it is let go', async ($, on) => {
    rowsAsBefore(on)
    const w = pipeline(on)
    await mm($, '')
    const ui = await pane($)
    // drawn while the bridge's own link stood: the row's one action acts on that thread
    expect(await buttonsOf(ui, ACME)).toEqual(['Update thread', 'Drafts'])
    // the feed now shows the session declared internal ops too
    w.setFeed(feed({ threads: [declared(ACME, 'cli-pipe', 2), declared(INTERNAL, 'cli-pipe', 1)] }))
    await ui.press({ key: `update:${ACME}` })
    // the press synced first: the link is let go, the row it showed is gone, and nothing was sent anywhere
    expect(await lines(ui)).toContain('That thread is no longer available. The list has been refreshed.')
    expect(w.acted()).toEqual([])
    expect(w.calls.filter(c => c.tool === 'send_message')).toEqual([])
    expect(w.stored['mm.links']).toEqual({})
    expect(w.threads.get('local_pipe')).toMatchObject({ title: 'Pipeline speed', pinned: false })
    // and the row drawn again has no Update to press ((0.7.5) its one line says no thread)
    expect(await lines(ui)).toContain(`◆ 2. ${BEFORE.ACME_FRESH}`)
    expect((await buttons(ui)).map(b => b[0])).not.toContain(`update:${ACME}`)
    await ui.unmount()
  })

  test('[sole] `sole: false` blocks linking by itself, and lets go a link the bridge made itself on the next sync; a row with no `sole` reads as before', async ($, on) => {
    // sole false from the start: never linked by itself
    const w = pipeline(on)
    w.setFeed(feed({ threads: [{ ...declared(ACME, 'cli-pipe', 2), sole: false }] }))
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({})
    expect(w.threads.get('local_pipe')).toMatchObject({ title: 'Pipeline speed', pinned: false })
    // sole true, and sole missing (an older OW): linked by itself as before
    for (const row of [{ ...declared(ACME, 'cli-pipe', 2), sole: true }, declared(ACME, 'cli-pipe', 2)]) {
      w.setFeed(feed({ threads: [row] }))
      await w.clock.advance(6 * 60_000)
      await mm($, '')
      expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_pipe' })
      expect(w.stored['mm.auto']).toMatchObject({ [ACME]: { sid: 'local_pipe', miss: 0 } })
    }
    // the row turns sole false: let go on the next sync, its name back and our pin off
    w.setFeed(feed({ threads: [{ ...declared(ACME, 'cli-pipe', 2), sole: false }] }))
    await w.clock.advance(6 * 60_000)
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({})
    expect(w.stored['mm.auto']).toEqual({})
    expect(w.threads.get('local_pipe')).toMatchObject({ title: 'Pipeline speed', pinned: false })
    expect(w.acted()).toEqual([])
  })

  test('[sole] a link the person made is never let go by `sole: false`', async ($, on) => {
    const w = world(on, {
      feed: feed({ threads: [declared(ACME, SELF_CLI, 2)] }),
      self: thread(SELF, 'Pipeline speed', 2),
      store: { 'mm.threads': { [SELF_CLI]: { app: SELF, at: NOW } } },
    })
    await mm($, '')
    await mm($, 'link Acme Roofing')
    w.setFeed(feed({ threads: [{ ...declared(ACME, SELF_CLI, 2), sole: false }] }))
    for (let i = 0; i < 3; i++) {
      await w.clock.advance(6 * 60_000)
      await mm($, '')
    }
    expect(w.stored['mm.links']).toEqual({ [ACME]: SELF })
    // and its row still offers it: it is the client's linked thread
    const ui = await pane($)
    expect(await buttonsOf(ui, ACME)).not.toContain('Start thread')
    await ui.unmount()
  })

  test('[3] a link the person made is never let go by it: /mm link, then the same rows', async ($, on) => {
    const w = world(on, {
      feed: feed({ threads: [declared(ACME, SELF_CLI, 2)] }),
      self: thread(SELF, 'Pipeline speed', 2),
      store: { 'mm.threads': { [SELF_CLI]: { app: SELF, at: NOW } } },
    })
    await mm($, '')
    expect(w.stored['mm.auto']).toEqual({ [ACME]: { sid: SELF, miss: 0, made: expect.any(Number) } })
    expect(await mm($, 'link Acme Roofing')).toBe('This thread is now Acme Roofing\'s. Showing Acme Roofing in the side pane.')
    w.setFeed(feed({ threads: [declared(ACME, SELF_CLI, 2), declared(INTERNAL, SELF_CLI, 1)] }))
    for (let i = 0; i < 4; i++) {
      await w.clock.advance(6 * 60_000)
      await mm($, '')
    }
    expect(w.stored['mm.links']).toEqual({ [ACME]: SELF })
    expect(w.threads.get(SELF)?.title).toMatch(ACME_NAMED)
  })

  test('[2] the marker record is kept for the newest 300 threads, as every per-thread record is', async ($, on) => {
    const many = Object.fromEntries(Array.from({ length: 300 }, (_, n) => [`local_m${n}`, BOLT]))
    const w = world(on, { store: { 'mm.marked': many } })
    await mm($, '')
    await $.prompt.submit({ text: ACME_KICKOFF, wait: false, origin: { kind: 'sdk' } } as never)
    const marked = w.stored['mm.marked'] as Record<string, string>
    expect(Object.keys(marked).length).toBe(300)
    expect(marked.local_m0).toBeUndefined()
    expect(marked.local_m1).toBe(BOLT)
    expect(Object.keys(marked).at(-1)).toBe(SELF)
    expect(marked[SELF]).toBe(ACME)
    expect(w.stored['mm.links']).toEqual({ [ACME]: SELF })
  })

  test('[2] a 0.4.1 store, which has no marker record, upgrades cleanly: the first marker starts it, and nothing else moves', async ($, on) => {
    const store = {
      'mm.links': { [BOLT]: 'local_b' },
      'mm.pins': { local_b: ourPin(BOLT, 'Bolt Staffing') },
      'mm.titles': { local_b: 'Staffing plan' },
      'mm.unlinked': { local_u: NOW - 2 * HOUR },
      'mm.auto': {},
      'mm.threads': { [SELF_CLI]: { app: SELF, at: NOW - HOUR } },
      'mm.last': { at: NOW - 10 * 60_000, member: ME, items: [], pinned: 1, recs: {}, projects: [ACME, BOLT, CEDAR] },
    }
    const w = world(on, { threads: [thread('local_b', BOLT_TITLE, 20, { pinned: true }), thread('local_u', 'Unlinked notes', 6)], store })
    expect(w.stored['mm.marked']).toBeUndefined()
    // the marker arrives before any sync of the new version
    await $.prompt.submit({ text: ACME_KICKOFF, wait: false, origin: { kind: 'sdk' } } as never)
    expect(w.stored['mm.marked']).toEqual({ [SELF]: ACME })
    expect(w.stored['mm.links']).toEqual({ [BOLT]: 'local_b', [ACME]: SELF })
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({ [BOLT]: 'local_b', [ACME]: SELF })
    expect(w.stored['mm.unlinked']).toEqual(store['mm.unlinked'])
    expect(w.stored['mm.marked']).toEqual({ [SELF]: ACME })
    expect((w.stored['mm.pins'] as Record<string, unknown>).local_b).toEqual(ourPin(BOLT, 'Bolt Staffing'))
  })

  test('[1] a session whose rows name two projects in the window is never linked by itself, to either', async ($, on) => {
    const w = world(on, {
      feed: feed({ threads: [declared(ACME, 'cli-x', 2), declared(BOLT, 'cli-x', 1)] }),
      threads: [thread('local_x', 'Hub thread', 1)],
      store: { 'mm.threads': { 'cli-x': { app: 'local_x', at: NOW } } },
    })
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({})
    expect(w.threads.get('local_x')).toMatchObject({ title: 'Hub thread', pinned: false })
    // ⛔ and neither row offers it (Opus, 2026-10-13); the person can still type /mm link in it ((0.7.5) each one line, no thread)
    const ui = await pane($)
    expect(await lines(ui)).toContain(`2. ${ACME_FRESH}`)
    expect(await lines(ui)).toContain(`3. ${BOLT_FRESH}`)
    expect((await buttons(ui)).map(b => b[0]).filter(k => k.startsWith('update:'))).toEqual([])
    await ui.unmount()
  })

  test('[2] a thread that opened with a marker for one client is never linked by itself to another, and one already so linked is let go', async ($, on) => {
    // Bolt's thread is elsewhere, so this thread's Bolt marker does not take Bolt; the feed then lists its session for Acme
    const w = world(on, { threads: [thread('local_b', 'Staffing plan', 20)], store: { 'mm.links': { [BOLT]: 'local_b' }, 'mm.threads': { [SELF_CLI]: { app: SELF, at: NOW } } } })
    await mm($, '')
    await $.prompt.submit({ text: BOLT_KICKOFF, wait: false, origin: { kind: 'sdk' } } as never)
    expect(w.stored['mm.links']).toEqual({ [BOLT]: 'local_b' })
    expect(w.stored['mm.marked']).toEqual({ [SELF]: BOLT })
    w.setFeed(feed({ threads: [declared(ACME, SELF_CLI, 1)] }))
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({ [BOLT]: 'local_b' })
    expect(w.threads.get(SELF)?.title).toBe('Morning hub')
  })

  test('[2] [3] the marker arrives after the thread linked itself to another client: let go on the next sync', async ($, on) => {
    const w = world(on, { feed: feed({ threads: [declared(ACME, SELF_CLI, 1)] }), store: { 'mm.threads': { [SELF_CLI]: { app: SELF, at: NOW } } } })
    await mm($, '')
    expect(w.stored['mm.auto']).toEqual({ [ACME]: { sid: SELF, miss: 0, made: expect.any(Number) } })
    // this thread is Acme's, so the Bolt marker links nothing; it still says which client the thread is for
    await $.prompt.submit({ text: BOLT_KICKOFF, wait: false, origin: { kind: 'sdk' } } as never)
    expect(w.stored['mm.links']).toEqual({ [ACME]: SELF })
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({})
    expect(w.threads.get(SELF)).toMatchObject({ title: 'Morning hub', pinned: false })
  })
})

// ======================================================================== 0.5.2 (Rob, 2026-10-13 evening)

describe('R1: a pin means "needs you": pinned while something must be acted on within 24 business hours', () => {
  test('a reply due in 30 business hours is on the Coming up line, its thread named and not pinned, though the client wrote today; it pins itself once within 24', async ($, on) => {
    const due = new Date(NOW + 30 * HOUR).toISOString() // Tuesday 5 PM: 13 business hours today, 17 tomorrow
    const w = world(on, {
      feed: feed({ drafts: [], tickets: {}, mail: [mailFor(BOLT, 'Bolt Staffing (Sam)', 1, { reply_due_at: due })], threads: [declared(BOLT, 'cli-bolt', 20)] }),
      threads: [thread('local_b', 'Staffing plan', 20)],
      store: { 'mm.threads': PAIRS },
    })
    // (0.7.12, Rob 10-30: "It usually says 'due in XYZ hours'") a pin needs a clock: R1's 24 business hours decide for every
    // client again. 0.7.11 pinned an ACTIVE client's thread at once, whatever its time; this is 0.7.10's test again.
    // ⛔ (0.7.81, Rob 2026-11-25) and Needs you counts only what should be pinned (until 0.7.81: '1 client need you; 0 threads pinned. ...')
    expect(await mm($, '')).toBe('Nothing needs you right now.')
    const ui = await pane($)
    expect((await lines(ui)).some(l => l.startsWith('Coming up, not pinned yet: Bolt Staffing · due '))).toBe(true)
    await ui.unmount()
    expect(w.threads.get('local_b')).toMatchObject({ title: '🟡 1d left · Bolt Staffing · reply', pinned: false })
    // six hours on, it is 24 business hours away: pinned
    await w.clock.advance(6 * HOUR)
    expect(await mm($, '')).toBe('1 client need you; 1 thread pinned. The list is in the side pane.')
    expect(w.threads.get('local_b')?.pinned).toBe(true)
  })

  test('comes back to me: with a teammate it is unpinned and off the list; mine again, it is pinned at the next sync', async ($, on) => {
    const held = packageFor(BOLT, 'Bolt Staffing (Sam)', { ...heldBy('j.smith@example.com'), covers_through: ago(3) })
    const mailNow = [mailFor(BOLT, 'Bolt Staffing (Sam)', 1)]
    const w = world(on, {
      feed: feed({ drafts: [held], mail: mailNow, tickets: {} }),
      threads: [thread('local_b', 'Staffing plan', 20, { pinned: true })],
      store: { 'mm.links': { [BOLT]: 'local_b' }, 'mm.pins': { local_b: ourPin(BOLT, 'Bolt Staffing') } },
    })
    expect(await mm($, '')).toBe('Nothing needs you right now.')
    expect(w.threads.get('local_b')).toMatchObject({ title: '🟡 with J Smith · Bolt Staffing · reply', pinned: false })
    // the teammate let it go: the reply is mine again
    w.setFeed(feed({ drafts: [], mail: mailNow, tickets: {} }))
    expect(await mm($, '')).toBe('1 client need you; 1 thread pinned. The list is in the side pane.')
    expect(w.threads.get('local_b')).toMatchObject({ title: '🟡 23h left · Bolt Staffing · reply', pinned: true })
  })
})

describe('R4, R3 and (0.5.4) C1-C3: a chip minted by itself, ONE per client, in one thread', () => {
  const DUNE = '44444444-4444-4444-4444-444444444444'
  const task = (projectId: string, name: string, dueMs: number) => ({ ticket_id: `t-${projectId}`, project_id: projectId, project_name: name, title: 'Do it', due_at: new Date(dueMs).toISOString(), due_source: 'commitment', assignee_email: ME })

  test('R4: no thread and due within 24 business hours: its own chip from the timer (no press), its row on top as NO THREAD, and the band names it; none further out (0.7.73: the row says no thread on its line of pace)', async ($, on) => {
    const w = world(on, { feed: feed({ drafts: [], mail: [], tickets: { due_today: [task(CEDAR, 'Cedar Dental', NOW + 5 * HOUR)], due_soon: [task(DUNE, 'Dune Freight', NOW + 53 * HOUR)] } }) })
    // a command or a sync mints nothing
    await mm($, '')
    expect(w.acted()).toEqual([])
    const ui = await pane($)
    // (0.7.73) the head names the ticket, and `needs a pin: no thread` is on the line of pace. ⛔ (0.7.81, Rob 2026-11-25) Needs you
    // is what should be pinned: Cedar alone; Dune, further out than the pin's window, is on the Coming up line (until 0.7.81 a row)
    const rows = await lines(ui)
    expect(rows.filter(l => /^\d+\. /.test(l))).toEqual(['1. Cedar Dental: deliver "Do it"'])
    expect(rows.some(l => l.startsWith('Coming up, not pinned yet: Dune Freight · due '))).toBe(true)
    expect(await meta(ui, 'Cedar Dental: deliver "Do it"')).toBe('🟢 on pace · due 4 PM · needs a pin: no thread · due within 24 business hours · your ticket')
    await ui.unmount()
    // the timer does, for Cedar alone (Dune is further out than the pin's window)
    await tickOnce($, w)
    expect(w.acted()).toEqual([CEDAR_AUTO_CHIP])
    const band = await bandOf($)
    expect(await lines(band)).toEqual([`Needs you: 0 pinned · 1 with no thread: Cedar Dental. ${chipIn('Cedar Dental', '4 PM')}`])
    await band.unmount()
    // and once, however many ticks pass
    for (let i = 0; i < 5; i++) await w.clock.advance(60_000)
    expect(w.acted()).toEqual([CEDAR_AUTO_CHIP])
  })

  test('R5: at most five chips in a thread, soonest due first', async ($, on) => {
    const ids = Array.from({ length: 7 }, (_, i) => `5555555${i}-5555-4555-8555-555555555555`)
    const w = world(on, { feed: feed({ drafts: [], mail: [], tickets: { due_today: ids.map((id, i) => task(id, `Client ${i}`, NOW + (i + 1) * HOUR)) } }) })
    await tickOnce($, w)
    expect(chipTitles(w)).toEqual([0, 1, 2, 3, 4].map(i => `Client ${i}: reply to the client`))
  })

  test('R5: the thread withdraws its own chip once its client has a linked thread', async ($, on) => {
    const w = world(on, { feed: feed({ drafts: [], mail: [] }) })
    await tickOnce($, w)
    expect(w.acted()).toEqual([CEDAR_AUTO_CHIP])
    w.stored['mm.links'] = { [CEDAR]: 'local_other' }
    await w.clock.advance(60_000)
    expect(w.dismissed()).toEqual([chipId(1)])
    expect(w.stored['mm.chips']).toEqual([])
  })

  // (0.5.11, Rob 10-15: "Can you just automatically compress context at 60% instead of 100% to save tokens?")
  test('(0.5.11) a long thread produces no need for a fresh thread: its client gets Do it here from that thread, as any thread\'s does', async ($, on) => {
    const w = world(on, { feed: acmeFeed(), store: { 'mm.links': { [ACME]: SELF }, 'mm.ctx': { [SELF]: { tokensUsed: 700_000, contextWindow: 1_000_000, percentUsed: 70, at: NOW - HOUR } } } })
    await tickOnce($, w)
    for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
    // the thread is the client's, pinned, and stays so
    expect(w.threads.get(SELF)).toMatchObject({ title: ACME_TITLE, pinned: true })
    expect(chipTitles(w).filter(t => t.startsWith('Start a fresh thread'))).toEqual([])
    expect(w.minted().filter(c => c.args.title === ACME_HERE_CHIP.args.title).length).toBe(1)
    expect((w.stored['mm.chips'] as Array<{ projectId: string; need?: string }>).filter(c => c.projectId === ACME).map(c => c.need)).toEqual(['here'])
    expect(w.stored['mm.links']).toEqual({ [ACME]: SELF })
  })

  test('C1: a thread linked to a client mints its one chip, Do it here; a thread the client is not linked to mints none for it', async ($, on) => {
    const w = world(on, { feed: acmeFeed(), threads: [thread('local_a', 'Roof quote', 30)], store: { 'mm.links': { [ACME]: 'local_a' } } })
    await tickOnce($, w)
    expect(chipTitles(w).filter(t => t.includes('Acme'))).toEqual([])
    // the client is this thread's now: the next tick mints its one chip here
    w.stored['mm.links'] = { [ACME]: SELF }
    await w.clock.advance(60_000)
    expect(w.minted().filter(c => c.args.title === ACME_HERE_CHIP.args.title).map(c => c.args)).toEqual([{ ...ACME_HERE_CHIP.args, tldr: expect.stringMatching(/ Recommended: Do it here\.$/) }])
  })

  test('C4: the chip used here, with Do it here, is withdrawn at once; the thread now has what it carried, so none is minted again', async ($, on) => {
    const w = world(on, { feed: acmeFeed(), store: { 'mm.links': { [ACME]: SELF } } })
    await tickOnce($, w)
    const here = w.minted().find(c => c.args.title === ACME_HERE_CHIP.args.title)
    expect(here?.args).toEqual(ACME_HERE_CHIP.args)
    const taskId = (w.stored['mm.chips'] as Array<{ projectId: string; taskId: string }>).find(c => c.projectId === ACME)?.taskId
    // the app's Do it here: the chip's prompt, as this thread's own turn
    await $.prompt.submit({ text: String(here?.args.prompt), wait: false, origin: { kind: 'sdk' } } as never)
    await w.clock.advance(1)
    expect(w.dismissed()).toEqual([taskId])
    // the next ticks mint no other: what the chip carried is what the thread has
    for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
    expect(w.minted().filter(c => String(c.args.title).includes('Acme')).length).toBe(1)
    expect(sends(w)).toEqual([])
  })
})

describe('R6 and R11: a route call that can close something re-pulls the feed, and makes an automatic link in its thread the person\'s; a send by any other path never does', () => {
  const helper = 'node ~/.claude/skills/team-api-gateway/scripts/mm-api.mjs'
  const NO_REPLY = `${helper} ext POST /reply-package/no-reply --body '{"project_id":"p","covers_through":"t","reason":"thanks"}'`
  const bash = ($: Engine, command: string) => $.tool.call({ tool: 'Bash', command } as never)

  test('R6: the no-reply route (any reply-package write) re-pulls the feed a second later', async ($, on) => {
    const w = world(on, { store: { 'mm.lease': { owner: 'another-session', until: NOW + 24 * HOUR, version: VERSION } } })
    await tickOnce($, w)
    expect(closeouts(w)).toBe(0)
    await bash($, NO_REPLY)
    await w.clock.advance(1_000)
    expect(closeouts(w)).toBe(1)
  })

  const linkedByItself = (on: On) => world(on, { feed: feed({ threads: [declared(ACME, SELF_CLI, 1)] }), store: { 'mm.threads': { [SELF_CLI]: { app: SELF, at: NOW } } } })
  const declaredMore = () => feed({ threads: [{ ...declared(ACME, SELF_CLI, 1), sole: false }] })

  test('R11: a link the bridge made by itself, never used: let go when its session also declares another project (B3, as before)', async ($, on) => {
    const w = linkedByItself(on)
    await mm($, '')
    expect(w.stored['mm.auto']).toMatchObject({ [ACME]: { sid: SELF } })
    w.setFeed(declaredMore())
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({})
  })

  // ⛔ R11 (final round, 10-14): a send is never evidence. Only a closing route that worked in the thread, or the
  // person's own act, makes a link the bridge made the person's.
  const GMAIL_SCRIPT = `python3 - <<'EOF'\nservice.users().messages().send(userId="me", body=msg).execute()\nEOF`

  test('R11, the F&I shape: linked by itself at T0, a Gmail-script send two hours later run in the thread, then the session declares another project: released', async ($, on) => {
    const w = linkedByItself(on)
    await mm($, '')
    expect(w.stored['mm.auto']).toEqual({ [ACME]: { sid: SELF, miss: 0, made: NOW } })
    await w.clock.advance(2 * HOUR)
    // the send, two hours on, by a Gmail script run in this thread: the hook sees it and claims nothing
    await bash($, GMAIL_SCRIPT)
    expect(w.stored['mm.auto']).toMatchObject({ [ACME]: { sid: SELF } })
    // the feed shows the send, and this thread's own session at work on the client at that moment, with sole:false
    const sent = new Date(NOW + 2 * HOUR - 60_000).toISOString()
    const later = feed({ threads: [{ ...declared(ACME, SELF_CLI, 1), last_activity_at: sent, sole: false }] })
    later.drafts = (later.drafts ?? []).map(d => ({ ...d, last_outbound_at: sent }))
    w.setFeed(later)
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({})
    expect(w.stored['mm.auto']).toEqual({})
    expect(w.threads.get(SELF)?.pinned).toBe(false)
  })

  test('R11, the F&I shape closed through a route: a reply-draft/sent call in the thread claims the link, and sole:false then leaves it', async ($, on) => {
    const w = linkedByItself(on)
    await mm($, '')
    await w.clock.advance(2 * HOUR)
    await bash($, `${helper} ext POST /reply-draft/sent --body-file sent.json`)
    expect(w.stored['mm.auto']).toEqual({})
    const sent = new Date(NOW + 2 * HOUR - 60_000).toISOString()
    const later = feed({ threads: [{ ...declared(ACME, SELF_CLI, 1), last_activity_at: sent, sole: false }] })
    later.drafts = (later.drafts ?? []).map(d => ({ ...d, last_outbound_at: sent }))
    w.setFeed(later)
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({ [ACME]: SELF })
  })

  // The reviewer's P6: a send from elsewhere proves nothing about the thread
  const PIPE_CLI = 'cli-pipe'
  const cedarOnly = (threads: NonNullable<Feed['threads']>, ticketOver: Record<string, unknown> = {}): Feed => ({
    member: ME, role: 'builder', drafts: [], mail: [], threads,
    tickets: { due_today: [{ ticket_id: 't1', project_id: CEDAR, project_name: 'Cedar Dental', title: 'Send the intake form', due_at: new Date(NOW + 5 * HOUR).toISOString(), due_source: 'commitment', assignee_email: ME, ...ticketOver }] },
  })
  const pipeline = (on: On) => world(on, { feed: cedarOnly([declared(CEDAR, PIPE_CLI, 1)]), threads: [thread('local_p', 'Pipeline speed', 1)], store: { 'mm.threads': { [PIPE_CLI]: { app: 'local_p', at: NOW } } } })
  const elsewhere = { last_outbound_at: new Date(NOW + 30 * 60_000).toISOString() }

  test('P6a: a send to the client from elsewhere (the thread\'s session was not at work on it), then sole:false: let go, and Update sends nothing into it', async ($, on) => {
    const w = pipeline(on)
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({ [CEDAR]: 'local_p' })
    await w.clock.advance(HOUR)
    w.setFeed(cedarOnly([declared(CEDAR, PIPE_CLI, 1)], elsewhere))
    await mm($, '')
    expect(w.stored['mm.auto']).toMatchObject({ [CEDAR]: { sid: 'local_p' } })
    await w.clock.advance(HOUR)
    w.setFeed(cedarOnly([{ ...declared(CEDAR, PIPE_CLI, 1), sole: false }], elsewhere))
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({})
    expect(w.threads.get('local_p')).toMatchObject({ title: 'Pipeline speed', pinned: false })
    await mm($, 'update Cedar')
    expect(sends(w)).toEqual([])
  })

  test('P6b: sole:false and a newer send in the same sync: B3 wins, let go', async ($, on) => {
    const w = pipeline(on)
    await mm($, '')
    await w.clock.advance(HOUR)
    w.setFeed(cedarOnly([{ ...declared(CEDAR, PIPE_CLI, 1), sole: false }], elsewhere))
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({})
  })

  test('P6c: no send, sole:false: let go', async ($, on) => {
    const w = pipeline(on)
    await mm($, '')
    await w.clock.advance(HOUR)
    w.setFeed(cedarOnly([{ ...declared(CEDAR, PIPE_CLI, 1), sole: false }]))
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({})
  })

  test('a marker naming another client never claims: with a send and the session at work on the client, let go', async ($, on) => {
    const sent = new Date(NOW + 2 * HOUR).toISOString()
    const w = world(on, { feed: cedarOnly([declared(CEDAR, PIPE_CLI, 1)]), threads: [thread('local_p', 'Pipeline speed', 1)], store: { 'mm.threads': { [PIPE_CLI]: { app: 'local_p', at: NOW } } } })
    await mm($, '')
    w.stored['mm.marked'] = { local_p: BOLT }
    await w.clock.advance(2 * HOUR)
    w.setFeed(cedarOnly([{ ...declared(CEDAR, PIPE_CLI, 1), last_activity_at: sent }], { last_outbound_at: sent }))
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({})
  })

  test('a Gmail send run in the thread itself does not make its link the person\'s: released on sole:false', async ($, on) => {
    const w = linkedByItself(on)
    await mm($, '')
    await bash($, GMAIL_SCRIPT)
    expect(w.stored['mm.auto']).toMatchObject({ [ACME]: { sid: SELF } })
    w.setFeed(declaredMore())
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({})
  })

  test('a HighLevel send or the send script run in the thread claims nothing either', async ($, on) => {
    const w = linkedByItself(on)
    await mm($, '')
    await bash($, 'curl -X POST https://services.leadconnectorhq.com/conversations/messages -d @sms.json')
    await bash($, 'python3 scripts/send-client-email.py --to client@example.com')
    expect(w.stored['mm.auto']).toMatchObject({ [ACME]: { sid: SELF } })
    w.setFeed(declaredMore())
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({})
  })

  // The reviewer's round 2 (R2-F1a/b): a teammate's send, then the thread is used again on the client
  const TEAMMATE_SEND = { last_outbound_at: new Date(NOW + 30 * 60_000).toISOString() }
  const pipeRow = (lastActivity: number, over: Record<string, unknown> = {}) => ({ project_id: CEDAR, session_id: PIPE_CLI, last_activity_at: new Date(NOW + lastActivity).toISOString(), ...over })

  test('R2-F1a: a teammate\'s send at +30m, the thread used again on the client at +90m, then it loads another skill: released, and Update sends nothing into it', async ($, on) => {
    const w = pipeline(on)
    await mm($, '')
    expect(w.stored['mm.auto']).toMatchObject({ [CEDAR]: { sid: 'local_p', made: NOW } })
    await w.clock.advance(HOUR)
    w.setFeed(cedarOnly([declared(CEDAR, PIPE_CLI, 1)], TEAMMATE_SEND))
    await mm($, '')
    await w.clock.advance(HOUR)
    w.setFeed(cedarOnly([pipeRow(90 * 60_000)], TEAMMATE_SEND))
    await mm($, '')
    expect(w.stored['mm.auto']).toMatchObject({ [CEDAR]: { sid: 'local_p' } })
    await w.clock.advance(HOUR)
    w.setFeed(cedarOnly([pipeRow(150 * 60_000, { sole: false })], TEAMMATE_SEND))
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({})
    expect(w.threads.get('local_p')).toMatchObject({ title: 'Pipeline speed', pinned: false })
    await mm($, 'update Cedar')
    expect(sends(w)).toEqual([])
  })

  test('R2-F1b: the sync that first sees sole:false also sees the client\'s rows written after the teammate\'s send: released, and Update sends nothing into it', async ($, on) => {
    const w = pipeline(on)
    await mm($, '')
    await w.clock.advance(HOUR)
    w.setFeed(cedarOnly([declared(CEDAR, PIPE_CLI, 1)], TEAMMATE_SEND))
    await mm($, '')
    await w.clock.advance(HOUR)
    w.setFeed(cedarOnly([pipeRow(115 * 60_000, { sole: false })], TEAMMATE_SEND))
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({})
    expect(w.stored['mm.auto']).toEqual({})
    await mm($, 'update Cedar')
    expect(sends(w)).toEqual([])
  })

  test('R11: a link made by itself with no send since it was made (our last send is older) is let go, as before', async ($, on) => {
    const w = linkedByItself(on)
    await mm($, '')
    await w.clock.advance(2 * HOUR)
    const later = declaredMore()
    later.drafts = (later.drafts ?? []).map(d => ({ ...d, last_outbound_at: new Date(NOW - HOUR).toISOString() }))
    w.setFeed(later)
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({})
  })

  test('R11: the same link used for a send in its thread is the person\'s, and keeps its link and its pin', async ($, on) => {
    const w = linkedByItself(on)
    await mm($, '')
    await bash($, `${helper} ext POST /reply-draft/sent --body-file sent.json`)
    expect(w.stored['mm.auto']).toEqual({})
    w.setFeed(declaredMore())
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({ [ACME]: SELF })
    expect(w.threads.get(SELF)).toMatchObject({ title: ACME_TITLE, pinned: true })
  })
})
