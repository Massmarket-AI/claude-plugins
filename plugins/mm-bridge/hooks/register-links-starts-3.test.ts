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
// Then halved again the same day: register-links-starts-3.test.ts and register-links-starts-7.test.ts.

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

describe('R7 and R14: every close path unpins the client\'s thread, whoever pinned it, and names it clear', () => {
  const boltMail = (over: Record<string, unknown>) => [1, 2].map(n => mailFor(BOLT, 'Bolt Staffing (Sam)', n, over))
  for (const [path, mail] of [
    ['no reply owed (the prep ruled it)', boltMail({ reply_status: 'closed', closed_by: 'no_reply_owed' })],
    ['a manual package (our own email answered it)', boltMail({ reply_status: 'closed', closed_by: 'answered_outside_drafts' })],
    ['a reply sent later by hand (later_outbound)', boltMail({ reply_status: 'replied', replied_via: 'later_outbound' })],
    ['the person said no reply is needed', boltMail({ reply_status: 'closed', closed_by: 'person_no_reply' })],
  ] as Array<[string, unknown[]]>) {
    test(`${path}: unpinned, the person's own pin too, and named clear`, async ($, on) => {
      const w = world(on, {
        threads: [thread('local_b', 'Staffing plan', 20, { pinned: true })],
        store: { 'mm.links': { [BOLT]: 'local_b' } },
      })
      await mm($, '')
      // the person had pinned it: it stays pinned while it needs them, and is remembered as theirs
      expect(w.threads.get('local_b')).toMatchObject({ title: BOLT_TITLE, pinned: true })
      expect((w.stored['mm.pins'] as Record<string, { byUs: boolean }>).local_b?.byUs).toBe(false)
      w.setFeed(feed({ mail: mail as never }))
      await mm($, '')
      expect(w.threads.get('local_b')).toMatchObject({ title: '✓ Bolt Staffing · clear 11 AM', pinned: false })
    })
  }

  test('a closed package: the client is clear, unpinned and named so', async ($, on) => {
    const w = world(on, { threads: [thread('local_a', 'Roof quote', 30, { pinned: true })], store: { 'mm.links': { [ACME]: 'local_a' } } })
    await mm($, '')
    w.setFeed(feed({ drafts: [] }))
    await mm($, '')
    expect(w.threads.get('local_a')).toMatchObject({ title: '✓ Acme Roofing · clear 11 AM', pinned: false })
  })

  test('R14: a pin the person put on a thread no client is linked to is left alone', async ($, on) => {
    const w = world(on, { threads: [thread('local_x', 'My notes', 5, { pinned: true })] })
    await mm($, '')
    w.setFeed(feed({ drafts: [], mail: [], tickets: {} }))
    await mm($, '')
    expect(w.threads.get('local_x')).toMatchObject({ title: 'My notes', pinned: true })
    expect(w.writes().filter(c => c.includes('local_x'))).toEqual([])
  })

  // ⛔ (0.7.18, B; Rob 2026-11-03: "Our bridge should repin it if there's still something needed") until 0.7.18 it was not
  // pinned again until something newer came
  test('R14: a thread the person unpinned while its client still needs them is (0.7.18) pinned again by the next pass', async ($, on) => {
    const w = world(on, { threads: [thread('local_b', 'Staffing plan', 20)], store: { 'mm.links': { [BOLT]: 'local_b' } } })
    await mm($, '')
    expect(w.threads.get('local_b')?.pinned).toBe(true)
    ;(w.threads.get('local_b') as Thread).pinned = false
    await mm($, '')
    await mm($, '')
    expect(w.threads.get('local_b')?.pinned).toBe(true)
    expect(w.threads.get('local_b')?.title).toContain(' · still needs you')
    // a newer message from the client: pinned again
    w.setFeed(feed({ mail: [...(feed().mail ?? []), mailFor(BOLT, 'Bolt Staffing (Sam)', 0.5)] }))
    await mm($, '')
    expect(w.threads.get('local_b')?.pinned).toBe(true)
  })
})

describe('R8: sent · checking, then clear or still open (Rob, 2026-10-13: "yes fast close")', () => {
  const SENT_AT = ago(0.25) // 10:45 AM
  const CHECKED = { last_outbound_at: SENT_AT, checked_send_at: SENT_AT, checked_at: ago(0.1), still_open: ['the logo file', 'the Q4 dates'], answered: ['pricing'] }
  const STILL = '🟡 Acme Roofing · still open after your reply'
  const CLAIM = 'Still open for Acme Roofing after our reply of 10:45 AM: the logo file; the Q4 dates. Load the client\'s project skill first, then follow client-reply-prep §9: show me what is still open and the drafts for it, and wait for me. Send nothing without my go.'

  test('the whole cycle: pinned, sent · checking (unpinned at once), still open (pinned again, Claim in this thread), then clear', async ($, on) => {
    const w = acmeWorld(on)
    await mm($, '')
    expect(w.threads.get('local_a')).toMatchObject({ title: ACME_TITLE, pinned: true })
    // our send is in the feed, newer than any check: unpinned at once, and off the list
    w.setFeed(acmeFeed({ last_outbound_at: SENT_AT }))
    expect(await mm($, '')).toBe('2 clients need you; 0 threads pinned. The list is in the side pane.')
    expect(w.threads.get('local_a')).toMatchObject({ title: '✓ Acme Roofing · sent 10:45 AM · checking', pinned: false })
    // (Opus decision 2) its row is under a closed group of its own, named as its thread is, Drafts alone
    let ui = await pane($)
    expect((await buttons(ui)).filter(b => b[0].startsWith('mm-fold:'))).toEqual([['mm-fold:checking', 'Checking your reply (1)']])
    expect(await lines(ui)).not.toContain('3. ✓ Acme Roofing · sent 10:45 AM · checking')
    await ui.press({ key: 'mm-fold:checking' })
    expect(await lines(ui)).toContain('3. ✓ Acme Roofing · sent 10:45 AM · checking')
    expect(await buttonsOf(ui, ACME)).toEqual(['Drafts'])
    await ui.unmount()
    // the check lands and leaves two items open: pinned again, named for it, the items under the row
    w.setFeed(acmeFeed(CHECKED))
    expect(await mm($, '')).toBe('3 clients need you; 1 thread pinned. The list is in the side pane.')
    expect(w.threads.get('local_a')).toMatchObject({ title: STILL, pinned: true })
    ui = await pane($)
    // (0.7.73) the row is its head (second by deadline), its line of pace, and the items under it
    expect(await lines(ui)).toEqual(expect.arrayContaining(['2. Acme Roofing: finish what your reply to Acme Roofing left open: the logo file (+1 more)', '- the logo file', '- the Q4 dates']))
    expect(await meta(ui, 'Acme Roofing: finish what your reply to Acme Roofing left open: the logo file (+1 more)')).toBe('🟢 on pace · due Tue 8 AM · pinned · due within 24 business hours · your reply left items open')
    // (0.5.5) drawn in this thread, which is not Acme's: the button names the thread it acts on
    expect(await buttonsOf(ui, ACME)).toEqual(['Claim in Acme Roofing\'s thread'])
    // the band says it
    const band = await bandOf($)
    expect(await lines(band)).toEqual(['Needs you: 1 pinned · 2 with no thread: Cedar Dental, Bolt Staffing.'])
    await band.unmount()
    // Claim sends Rob's words into that same thread, once
    await ui.press({ key: `claim:${ACME}` })
    expect(w.acted()).toEqual([{ server: 'ccd_session_mgmt', tool: 'send_message', args: { session_id: 'local_a', message: CLAIM } }])
    await ui.press({ key: `claim:${ACME}` })
    expect(w.acted().length).toBe(1)
    // (the thread's name is cleaned before it is shown in a sentence, as any)
    expect(w.toasts.at(-1)).toBe('Acme Roofing\'s thread already has this. Open "Acme Roofing still open after your reply" under Pinned.')
    await ui.unmount()
    // the package is closed: clear, unpinned
    w.setFeed(feed({ drafts: [], threads: [declared(ACME, 'cli-acme', 30)] }))
    await mm($, '')
    expect(w.threads.get('local_a')).toMatchObject({ title: '✓ Acme Roofing · clear 11 AM', pinned: false })
  })

  // (0.5.11, Opus 10-15: "drop the 60% check on Claim too")
  test('from 60% of its context: (0.5.11) Claim in this thread still shows and still works; no chip for a fresh thread', async ($, on) => {
    const w = world(on, { feed: acmeFeed(CHECKED), store: { 'mm.links': { [ACME]: SELF }, 'mm.ctx': { [SELF]: { tokensUsed: 700_000, contextWindow: 1_000_000, percentUsed: 70, at: NOW - HOUR } } } })
    await tickOnce($, w)
    expect(w.threads.get(SELF)).toMatchObject({ title: STILL, pinned: true })
    const ui = await pane($)
    expect(await buttonsOf(ui, ACME)).toEqual(['Claim in this thread'])
    await ui.press({ key: `claim:${ACME}` })
    expect(await lines(ui)).toContain('Picking up Acme Roofing in this thread.')
    await ui.unmount()
    expect(w.prompts.map(p => p.text)).toEqual([expect.stringMatching(/^Still open for Acme Roofing after our reply of /)])
    expect(w.minted().filter(c => String(c.args.title).includes('Acme'))).toEqual([])
    expect(starts(w)).toEqual([])
  })

  test('(0.5.11) a client still open, its thread another one 90% full: Claim in <client>\'s thread shows and sends there', async ($, on) => {
    const w = acmeWorld(on, { feed: acmeFeed(CHECKED), store: { 'mm.threads': PAIRS, 'mm.ctx': { local_a: { tokensUsed: 900_000, contextWindow: 1_000_000, percentUsed: 90, at: NOW - HOUR } } } })
    await mm($, '')
    const ui = await pane($)
    expect(await buttonsOf(ui, ACME)).toEqual(['Claim in Acme Roofing\'s thread'])
    await ui.press({ key: `claim:${ACME}` })
    await ui.unmount()
    expect(sends(w).map(c => c.args.session_id)).toEqual(['local_a'])
    expect(String(sends(w)[0]?.args.message)).toMatch(/^Still open for Acme Roofing after our reply of /)
  })

  test('Claim reads the feed first: a client no longer open after our reply gets nothing', async ($, on) => {
    const w = acmeWorld(on, { feed: acmeFeed(CHECKED) })
    await mm($, '')
    const ui = await pane($)
    w.setFeed(acmeFeed({ ...CHECKED, still_open: [] }))
    await ui.press({ key: `claim:${ACME}` })
    expect(w.acted()).toEqual([])
    expect(w.toasts.at(-1)).toBe('Acme Roofing has nothing waiting now. The list has been refreshed.')
    await ui.unmount()
  })
})

describe('R9: the band never reads all clear from a failed or stale read', () => {
  const quiet = (on: On, last: Record<string, unknown>) =>
    world(on, { feed: feed({ drafts: [], mail: [], tickets: {} }), store: { 'mm.lease': { owner: 'another-session', until: NOW + 24 * HOUR, version: VERSION }, 'mm.last': last } })
  const bandText = async ($: Engine) => {
    const band = await bandOf($)
    const out = await lines(band)
    await band.unmount()
    return out
  }

  test('a fresh sync with nothing: all clear; the same sync grown older than the sync interval allows: the refresh-failed line', async ($, on) => {
    const w = quiet(on, { at: NOW, member: ME, items: [], pinned: 0, recs: {} })
    await tickOnce($, w)
    expect(await bandText($)).toEqual(['Nothing needs you in the next 24 hours.'])
    await w.clock.advance(16 * 60_000)
    expect(await bandText($)).toEqual(['Couldn\'t refresh the list. Showing what was last loaded.'])
  })

  test('a sync on record that failed: never all clear', async ($, on) => {
    const w = quiet(on, { at: NOW, member: ME, items: [], pinned: 0, recs: {}, error: 'closeout HTTP 503: unavailable' })
    await tickOnce($, w)
    expect(await bandText($)).toEqual(['Couldn\'t refresh the list. Showing what was last loaded.'])
  })
})

describe('R10: Start never says nothing', () => {
  const MAKING = 'Making a chip for Cedar Dental…'
  const NO_ANSWER = 'The app did not answer in 15 seconds, so no chip was made. Type /mm start Cedar Dental in any thread.'

  test('the press says it is making the chip before any call; an app that has not answered in 15 seconds is said so; a chip that comes later is recorded', async ($, on) => {
    const w = world(on, { spawnTakesMs: 20_000 })
    await mm($, '')
    const ui = await pane($)
    void ui.press({ key: `start:${CEDAR}` })
    await w.clock.advance(100)
    expect(await lines(ui)).toContain(MAKING)
    expect(w.stored['mm.chips']).toBeUndefined()
    await w.clock.advance(15_000)
    expect(await lines(ui)).toContain(NO_ANSWER)
    expect(w.toasts).toContain(NO_ANSWER)
    // the app answers after all: the chip is on record, so this thread can withdraw it like any other
    await w.clock.advance(5_000)
    expect((w.stored['mm.chips'] as Array<{ taskId: string; projectId: string }>).map(c => [c.taskId, c.projectId])).toEqual([[chipId(1), CEDAR]])
    await ui.unmount()
  })

  test('the typed /mm start the same way', async ($, on) => {
    const w = world(on, { spawnTakesMs: 20_000 })
    const said = mm($, 'start cedar dental')
    await w.clock.advance(15_000)
    expect(await said).toBe(NO_ANSWER)
    await w.clock.advance(5_000)
  })

  test('a chip the timer mints that the app does not answer: said where errors go, and no more mints by itself for ten minutes', async ($, on) => {
    const w = world(on, { spawnTakesMs: 20_000, feed: feed({ drafts: [], mail: [] }) })
    await tickOnce($, w)
    await w.clock.advance(15_000)
    expect(w.written.some(f => f.text.includes('auto chip: the app did not answer in 15 s'))).toBe(true)
    await w.clock.advance(5_000)
    expect(chipTitles(w)).toEqual(['Cedar Dental: reply to the client'])
    // the late answer was recorded: no second chip for Cedar on the next ticks
    for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
    expect(chipTitles(w)).toEqual(['Cedar Dental: reply to the client'])
  })
})

describe('R15: the thread list is grouped by date once on this machine (Rob, 2026-10-13: "sorting by date is also ideal")', () => {
  const NOTICE = 'Your thread list is now grouped by date, newest activity first, with pinned threads on top. Change it any time from the sidebar\'s filter menu.'
  const views = (w: { calls: Call[] }) => w.calls.filter(c => c.tool === 'set_view').map(c => c.args)

  test('first run: set once, recorded, said once in the pane; it touches no pin, title or link', async ($, on) => {
    const w = world(on, { firstRun: true, feed: feed({ drafts: [], mail: [], tickets: {} }) })
    await tickOnce($, w)
    expect(views(w)).toEqual([{ group_by: 'date', sort_by: 'recency' }])
    expect(w.stored['mm.viewSet']).toEqual({ at: NOW + 4_000, version: '0.5.2' })
    const ui = await pane($)
    expect(await lines(ui)).toContain(NOTICE)
    await ui.unmount()
    expect(threadWrites(w).filter(c => !c.startsWith('set_view'))).toEqual([])
    // a second run does nothing, in this session or the next
    for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
    expect(views(w).length).toBe(1)
  })

  test('a machine that has it on record: never again, whatever the person set since', async ($, on) => {
    const w = world(on, { store: { 'mm.viewSet': { at: NOW - 24 * HOUR, version: '0.5.2' } } })
    await tickOnce($, w)
    expect(views(w)).toEqual([])
  })

  test('a refusal records nothing and says nothing; it is tried again at most once a day', async ($, on) => {
    const w = world(on, { firstRun: true, setView: 'refused', feed: feed({ drafts: [], mail: [], tickets: {} }) })
    await tickOnce($, w)
    expect(views(w).length).toBe(1)
    expect(w.stored['mm.viewSet']).toBeUndefined()
    const ui = await pane($)
    expect(await lines(ui)).not.toContain(NOTICE)
    await ui.unmount()
    for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
    expect(views(w).length).toBe(1)
  })
})

describe('R16: a row and its thread\'s name, from one pass, always agree', () => {
  test('an item 1.5 business days late reads 1d late on its row and on its thread: one pass, one now', async ($, on) => {
    // Bolt's message was due 1.5 business days ago: Thursday 11 PM (1 hour of Thursday, all of Friday, 11 of Monday)
    const due = '2026-10-09T03:00:00.000Z'
    const w = world(on, {
      feed: feed({ drafts: [], tickets: {}, mail: [mailFor(BOLT, 'Bolt Staffing (Sam)', 60, { reply_due_at: due })], threads: [declared(BOLT, 'cli-bolt', 20)] }),
      threads: [thread('local_b', 'Staffing plan', 20)],
      store: { 'mm.threads': PAIRS },
    })
    await mm($, '')
    const name = w.threads.get('local_b')?.title
    // (0.7.12) and both say when it was due (until 0.7.12: `1d late` alone)
    expect(name).toBe('🔴 1d late, due Thu 11 PM · Bolt Staffing · reply')
    const ui = await pane($)
    // (0.7.5) the row has its own one-line order (the thread's name keeps its own); from the same pass, the same clock
    // (0.7.73) the row's line of pace carries the same clock as the thread's name
    expect(await lines(ui)).toContain('1. Bolt Staffing: answer Client about "Question"')
    expect(await meta(ui, 'Bolt Staffing: answer Client about "Question"')).toBe('🔴 1d late · 1d late, due Thu 11 PM · pinned · late on a client date · the client wrote')
    await ui.unmount()
  })
})

describe('R17: a client with nothing due', () => {
  test('listed last with no clock and `no due date`; never pinned, though the client wrote today; no NO THREAD row, no chip by itself, and the band counts it nowhere', async ($, on) => {
    const w = world(on, {
      feed: feed({ drafts: [], tickets: {}, mail: [mailFor(BOLT, 'Bolt Staffing (Sam)', 1, { reply_due_at: null })], threads: [declared(BOLT, 'cli-bolt', 20)] }),
      threads: [thread('local_b', 'Staffing plan', 20)],
      store: { 'mm.threads': PAIRS, 'mm.lease': { owner: 'x', until: 0 } },
    })
    await tickOnce($, w)
    // (0.7.12, Rob 10-30) a pin needs a clock: never pinned, as until 0.7.11 (0.7.11 pinned an ACTIVE client's thread with
    // no clock); and the name says `no due date` where the clock would be (until 0.7.12: '🟡 Bolt Staffing · reply')
    expect(w.threads.get('local_b')).toMatchObject({ title: '🟡 Bolt Staffing · reply · no due date', pinned: false })
    expect(w.acted()).toEqual([])
    const band = await bandOf($)
    // (0.7.12) as until 0.7.11 (0.7.11: 'Needs you: 1 pinned.')
    expect(await lines(band)).toEqual(['Nothing needs you in the next 24 hours.'])
    await band.unmount()
  })

  test('with no thread at all: still no NO THREAD row, and no chip by itself', async ($, on) => {
    const w = world(on, { feed: feed({ drafts: [], tickets: {}, mail: [mailFor(CEDAR, 'Cedar Dental', 1, { reply_due_at: null })] }) })
    await tickOnce($, w)
    const ui = await pane($)
    await mm($, '')
    // (0.7.5) its one line ends ` · no thread`, never red and with no clock: nothing is due; (0.7.12) and it says so
    // (until 0.7.12: '1. 🟡 Cedar Dental · reply · no thread')
    // (0.7.73) its head, and its line of pace: no due date, and no pin needed yet. ⛔ (0.7.81, Rob 2026-11-25) Needs you lists only
    // what should be pinned, so it is on the Coming up line instead, with no due date
    expect(await lines(ui)).not.toContain('1. Cedar Dental: answer Client about "Question"')
    expect(await lines(ui)).toContain('Nothing needs you right now.')
    expect(await lines(ui)).toContain('Coming up, not pinned yet: Cedar Dental · no due date')
    await ui.unmount()
    expect(w.acted()).toEqual([])
  })
})

describe('R18: an internal project\'s thread is the person\'s to pin', () => {
  const CORE = '3e439f40-a17f-48e2-bcfe-723af5b741fc'
  const coreTask = { ticket_id: 'tc', project_id: CORE, project_name: 'Massmarket Core Snapshot', title: 'Tracker', due_at: null, due_source: null, assignee_email: ME }

  test('pinned by hand, it stays pinned while its item has no clock, and when the item clears it keeps its pin and gets its own title back', async ($, on) => {
    const w = world(on, {
      feed: feed({ drafts: [], mail: [], tickets: { due_soon: [coreTask] } }),
      threads: [thread('local_core', 'Massmarket · Tracker', 1, { pinned: true })],
      store: { 'mm.links': { [CORE]: 'local_core' } },
    })
    await mm($, '')
    // (0.7.12) `no due date` (until 0.7.12: '🟡 Massmarket Core Snapshot · task'); the person's pin stays
    expect(w.threads.get('local_core')).toMatchObject({ title: '🟡 Massmarket Core Snapshot · task · no due date', pinned: true })
    expect((w.stored['mm.pins'] as Record<string, unknown>).local_core).toEqual({ projectId: CORE, client: 'Massmarket Core Snapshot', byUs: false, internal: true })
    w.setFeed(feed({ drafts: [], mail: [], tickets: {} }))
    await mm($, '')
    expect(w.threads.get('local_core')).toMatchObject({ title: 'Massmarket · Tracker', pinned: true })
    expect(w.writes().filter(c => c.startsWith('set_pinned'))).toEqual([])
    // still linked: its next item names it again
    expect(w.stored['mm.links']).toEqual({ [CORE]: 'local_core' })
  })

  test('a client thread pinned by hand still unpins when its client clears (R14)', async ($, on) => {
    const w = world(on, { threads: [thread('local_b', 'Staffing plan', 20, { pinned: true })], store: { 'mm.links': { [BOLT]: 'local_b' } } })
    await mm($, '')
    w.setFeed(feed({ mail: [] }))
    await mm($, '')
    expect(w.threads.get('local_b')).toMatchObject({ title: '✓ Bolt Staffing · clear 11 AM', pinned: false })
  })
})

// ======================================================================== fix round 1 (review of e832775b)

describe('fix round 1: the reviewer\'s findings', () => {
  const INTERNAL_OPS = 'e6deffc3-2713-4def-a11d-b75a1efba9c1'
  const iTicket = { ticket_id: 'ti', project_id: INTERNAL_OPS, project_name: 'Massmarket AI', title: 'Fix tracker', due_at: new Date(NOW + 3 * HOUR).toISOString(), due_source: 'commitment', assignee_email: ME }
  const SENT_AT = ago(0.25)
  const CHECKED = { last_outbound_at: SENT_AT, checked_send_at: SENT_AT, checked_at: ago(0.1), still_open: ['the logo file'], answered: [] }

  test('F2 (P1a): Claim reads the feed first, and a thread the bridge linked by itself that B3 lets go there gets nothing', async ($, on) => {
    const w = acmeWorld(on, { feed: acmeFeed(CHECKED) })
    await mm($, '')
    expect(w.stored['mm.auto']).toMatchObject({ [ACME]: { sid: 'local_a' } })
    const ui = await pane($)
    expect(await buttonsOf(ui, ACME)).toEqual(['Claim in Acme Roofing\'s thread'])
    w.setFeed(acmeFeed(CHECKED, [{ ...declared(ACME, 'cli-acme', 30), sole: false }]))
    await ui.press({ key: `claim:${ACME}` })
    expect(sends(w)).toEqual([])
    expect(w.toasts.at(-1)).toBe(GONE)
    await ui.unmount()
  })

  test('F5 (P8): a client listed only by a start_now task: its chip, started, links its thread; /mm link knows it', async ($, on) => {
    const st = { ticket_id: 'ts', project_id: CEDAR, project_name: 'Cedar Dental', title: 'Build the intake flow', due_at: new Date(NOW + 72 * HOUR).toISOString(), start_by_at: new Date(NOW + 2 * HOUR).toISOString(), due_source: 'commitment', assignee_email: ME }
    const w = world(on, { feed: { member: ME, role: 'builder', drafts: [], mail: [], tickets: { start_now: [st] }, threads: [] }, threads: [] })
    await tickOnce($, w)
    const chip = w.minted()[0]
    expect(chip?.args.title).toBe('Cedar Dental: reply to the client')
    expect((w.stored['mm.last'] as { projects: string[] }).projects).toContain(CEDAR)
    await $.prompt.submit({ text: String(chip?.args.prompt), wait: false, origin: { kind: 'sdk' } } as never)
    expect(w.stored['mm.links']).toEqual({ [CEDAR]: SELF })
  })

  // (0.7.12) F6 is withdrawn: until 0.7.12 the band read 'Nothing due in the next 24 hours · 1 older overdue.' here. What was
  // due before the cut is considered nowhere now, so the band is all clear.
  test('F6 (P7a, withdrawn in 0.7.12): a client whose only mail was due before the cut leaves the band all clear', async ($, on) => {
    world(on, { feed: feed({ drafts: [], tickets: {}, mail: [mailFor(BOLT, 'Bolt Staffing (Sam)', 24 * 8)] as never }), store: { 'mm.lease': { owner: 'x', until: NOW + 24 * HOUR, version: VERSION } } })
    await mm($, '')
    const band = await bandOf($)
    expect(await lines(band)).toEqual(['Nothing needs you in the next 24 hours.'])
    await band.unmount()
  })

  test('L7 (P7b): a client linked since the last sync, due within the window: Needs you, not all clear', async ($, on) => {
    const w = world(on, { feed: feed({ drafts: [], mail: [] }), threads: [], store: { 'mm.lease': { owner: 'x', until: NOW + 24 * HOUR, version: VERSION } } })
    await mm($, '')
    w.stored['mm.links'] = { [CEDAR]: 'local_new' }
    await mm($, 'status')
    const band = await bandOf($)
    expect(await lines(band)).toEqual(['Needs you: 0 pinned.'])
    await band.unmount()
  })

  test('L8 (P3a): an internal project with a dated task gets no chip by itself; (0.7.4) a teammate\'s own internal task gets its chip as a client\'s does', async ($, on) => {
    // (0.7.4; Rob, 2026-10-27: "this should show up just like any other client with a due date") a teammate's own
    // internal task, dated: its chip, like a client's, in words that are not a reply's
    const w = world(on, { feed: { member: ME, role: 'builder', drafts: [], mail: [], tickets: { due_today: [iTicket] }, threads: [] }, threads: [] })
    await tickOnce($, w)
    expect(w.minted().map(c => (c.args as { title?: string }).title)).toEqual(['Massmarket AI: work the internal task'])
  })

  test('L8 (P3a, 0.7.4): the founder\'s own dated internal task still gets no chip by itself', async ($, on) => {
    const w = world(on, { feed: { member: FOUNDER, role: 'founder', drafts: [], mail: [], tickets: { due_today: [{ ...iTicket, assignee_email: FOUNDER }] }, threads: [] }, threads: [] })
    await tickOnce($, w)
    expect(w.minted()).toEqual([])
  })

  // 0.7.140 (Rob, 2026-12-15: "I manage the non-client threads"): the pin stays; the person takes it off
  test('L8 (P3b): an internal thread the bridge pinned for a dated task keeps its pin when the task clears, and gets its own title back', async ($, on) => {
    const w = world(on, { feed: { member: ME, role: 'builder', drafts: [], mail: [], tickets: { due_today: [iTicket] }, threads: [] }, threads: [thread('local_i', 'Ops notes', 1)], store: { 'mm.links': { [INTERNAL_OPS]: 'local_i' } } })
    await mm($, '')
    expect(w.threads.get('local_i')).toMatchObject({ title: '🔴 3h left · Massmarket AI · task', pinned: true })
    w.setFeed({ member: ME, role: 'builder', drafts: [], mail: [], tickets: {}, threads: [] })
    await mm($, '')
    expect(w.threads.get('local_i')).toMatchObject({ title: 'Ops notes', pinned: true })
    expect(w.writes().filter(c => c === 'set_pinned | local_i | false')).toEqual([])
  })

  test('L10: a second message to a client while the first is still going out is refused, with its line', async ($, on) => {
    rowsAsBefore(on)
    const w = acmeWorld(on, { sendTakesMs: 60_000 })
    await mm($, '')
    const ui = await pane($)
    void ui.press({ key: `update:${ACME}` })
    await w.clock.advance(1_000)
    const typed = mm($, 'update acme roofing')
    await w.clock.advance(1_000)
    expect(await typed).toBe('A message to Acme Roofing\'s thread is still going out. Check that thread before pressing again.')
    await w.clock.advance(60_000)
    expect(sends(w).length).toBe(1)
    await ui.unmount()
  })

  test('L11: a set_view answer that comes after the wait, and worked, is recorded then', async ($, on) => {
    const w = world(on, { firstRun: true, setViewTakesMs: 20_000, feed: feed({ drafts: [], mail: [], tickets: {} }) })
    await tickOnce($, w)
    await w.clock.advance(15_000)
    expect(w.stored['mm.viewSet']).toBeUndefined()
    await w.clock.advance(5_000)
    expect(w.stored['mm.viewSet']).toEqual({ at: NOW + 4_000, version: '0.5.2' })
  })

  test('L12: a sync that fails marks the sync on record failed, but not one another session wrote meanwhile', async ($, on) => {
    const old = { at: NOW - 10 * 60_000, member: ME, items: [], pinned: 0, recs: {} }
    const w = world(on, { store: { 'mm.last': old }, feedStatus: () => 503 })
    await tickOnce($, w)
    expect((w.stored['mm.last'] as { error?: string }).error).toContain('closeout HTTP 503')
  })

  test('L12: a newer sync written while this one failed is left with no error', async ($, on) => {
    const old = { at: NOW - 10 * 60_000, member: ME, items: [], pinned: 0, recs: {} }
    const newer = { at: NOW + 1, member: ME, items: [], pinned: 0, recs: {} }
    const w: { stored: Record<string, unknown> } = world(on, {
      store: { 'mm.last': old },
      feedStatus: () => {
        w.stored['mm.last'] = newer
        return 503
      },
    })
    await tickOnce($, w as never)
    expect(w.stored['mm.last']).toEqual(newer)
  })
})

// ======================================================================== 0.5.3: the clear sweep

describe('0.5.3: a cleared client\'s thread is unpinned once per clear, whatever record there is (Opus, 10-14)', () => {
  const DUNE = '44444444-4444-4444-4444-444444444444'
  const ELM = '55555555-5555-4555-8555-555555555555'
  const INTERNAL_OPS = 'e6deffc3-2713-4def-a11d-b75a1efba9c1'
  const DUNE_CLEAR = '✓ Dune Freight · clear 5:27 AM'
  const ELM_CLEAR = '✓ Elm Optics Insurance · clear 8:17 PM'
  /** The two live shapes of 10-14: cleared under 0.5.1, still linked, no pin record, pinned in the app. */
  const liveShapes = (on: On) =>
    world(on, {
      threads: [thread('local_d', DUNE_CLEAR, 30, { pinned: true }), thread('local_e', ELM_CLEAR, 40, { pinned: true })],
      store: { 'mm.links': { [DUNE]: 'local_d', [ELM]: 'local_e' } },
    })
  const pinWrites = (w: { writes: () => string[] }) => w.writes().filter(c => c.startsWith('set_pinned'))
  const BOTH_UNPINNED = ['set_pinned | local_d | false', 'set_pinned | local_e | false']

  test('the two live shapes (linked, cleared, no pin record, pinned) are unpinned once, their names and links kept, and the clears recorded', async ($, on) => {
    const w = liveShapes(on)
    expect(w.stored['mm.pins']).toBeUndefined()
    await mm($, '')
    expect(w.threads.get('local_d')).toMatchObject({ title: DUNE_CLEAR, pinned: false })
    expect(w.threads.get('local_e')).toMatchObject({ title: ELM_CLEAR, pinned: false })
    expect(pinWrites(w)).toEqual(BOTH_UNPINNED)
    expect(w.stored['mm.cleared']).toEqual({ local_d: NOW, local_e: NOW })
    expect(w.stored['mm.links']).toEqual({ [DUNE]: 'local_d', [ELM]: 'local_e' })
    // once: the next syncs write nothing more to them
    for (let i = 0; i < 3; i++) {
      await w.clock.advance(5 * 60_000)
      await mm($, '')
    }
    expect(pinWrites(w)).toEqual(BOTH_UNPINNED)
  })

  test('a thread the person pins again after its client cleared stays pinned, sync after sync', async ($, on) => {
    const w = liveShapes(on)
    await mm($, '')
    ;(w.threads.get('local_d') as Thread).pinned = true
    for (let i = 0; i < 3; i++) {
      await w.clock.advance(5 * 60_000)
      await mm($, '')
    }
    expect(w.threads.get('local_d')).toMatchObject({ title: DUNE_CLEAR, pinned: true })
    expect(pinWrites(w)).toEqual(BOTH_UNPINNED)
  })

  test('a new need, then a clear: unpinned again, once; pinned again by the person after that clear, it stays', async ($, on) => {
    const w = liveShapes(on)
    await mm($, '')
    ;(w.threads.get('local_d') as Thread).pinned = true
    // something new for Dune: its record goes
    await w.clock.advance(HOUR)
    w.setFeed(feed({ mail: [mailFor(DUNE, 'Dune Freight', 0.5)] as never }))
    await mm($, '')
    expect(w.threads.get('local_d')?.pinned).toBe(true)
    expect(w.stored['mm.cleared']).toEqual({ local_e: NOW })
    // it clears again: unpinned, and named clear
    await w.clock.advance(HOUR)
    w.setFeed(feed())
    await mm($, '')
    expect(w.threads.get('local_d')).toMatchObject({ title: '✓ Dune Freight · clear 1 PM', pinned: false })
    expect(pinWrites(w).filter(c => c.includes('local_d'))).toEqual(['set_pinned | local_d | false', 'set_pinned | local_d | false'])
    expect(w.stored['mm.cleared']).toEqual({ local_e: NOW, local_d: NOW + 2 * HOUR })
    // pinned again by the person after this clear: it stays
    ;(w.threads.get('local_d') as Thread).pinned = true
    for (let i = 0; i < 2; i++) {
      await w.clock.advance(5 * 60_000)
      await mm($, '')
    }
    expect(w.threads.get('local_d')?.pinned).toBe(true)
    expect(pinWrites(w).filter(c => c.includes('local_d')).length).toBe(2)
  })

  for (const [label, read] of [
    ['a feed with no internal flag', feed()],
    ['a feed whose rows carry the flag (so its known ids are not listed by it)', feed({ mail: (feed().mail ?? []).map(m => ({ ...m, internal: false })) as never })],
  ] as Array<[string, Feed]>) {
    test(`R18: an internal project's thread, pinned with nothing waiting and no pin record, is untouched: ${label}`, async ($, on) => {
      const w = world(on, { feed: read, threads: [thread('local_i', 'Ops notes', 1, { pinned: true })], store: { 'mm.links': { [INTERNAL_OPS]: 'local_i' } } })
      await mm($, '')
      await w.clock.advance(5 * 60_000)
      await mm($, '')
      expect(w.threads.get('local_i')).toMatchObject({ title: 'Ops notes', pinned: true })
      expect(pinWrites(w)).toEqual([])
      expect(w.stored['mm.cleared']).toBeUndefined()
    })
  }

  test('R18: a project the feed flags internal keeps the person\'s pin once its item clears, on every later sync too', async ($, on) => {
    const OWN = '66666666-6666-4666-8666-666666666666'
    const task = { ticket_id: 'to', project_id: OWN, project_name: 'Our Tools', title: 'Fix it', due_at: new Date(NOW + 3 * HOUR).toISOString(), due_source: 'commitment', assignee_email: ME, internal: true }
    const w = world(on, {
      feed: { member: ME, role: 'builder', drafts: [], mail: [], tickets: { due_today: [task] as never }, threads: [] },
      threads: [thread('local_o', 'Tools notes', 1, { pinned: true })],
      store: { 'mm.links': { [OWN]: 'local_o' } },
    })
    await mm($, '')
    expect((w.stored['mm.pins'] as Record<string, unknown>).local_o).toMatchObject({ projectId: OWN, byUs: false, internal: true })
    w.setFeed({ member: ME, role: 'builder', drafts: [], mail: [], tickets: {}, threads: [] })
    for (let i = 0; i < 3; i++) {
      await w.clock.advance(5 * 60_000)
      await mm($, '')
    }
    expect(w.threads.get('local_o')).toMatchObject({ title: 'Tools notes', pinned: true })
    expect(pinWrites(w)).toEqual([])
  })

  for (const [label, read] of [
    // (0.7.12) until 0.7.12 the first case was a client under Older (mail of 8 days ago); what was due before the cut is
    // treated as done now, so that client clears (the (s) tests). A client whose only item has no due date stands in for it.
    ['with no due date', feed({ drafts: [], tickets: {}, mail: [mailFor(BOLT, 'Bolt Staffing (Sam)', 2, { reply_due_at: null })] as never })],
    [
      'on the list, further out than the pin\'s window',
      feed({ drafts: [], mail: [], tickets: { due_soon: [{ ticket_id: 'tb', project_id: BOLT, project_name: 'Bolt Staffing', title: 'Plan', due_at: new Date(NOW + 96 * HOUR).toISOString(), due_source: 'commitment', assignee_email: ME }] } }),
    ],
  ] as Array<[string, Feed]>) {
    test(`a thread linked to a client still waiting (${label}) keeps the person's pin`, async ($, on) => {
      const w = world(on, { feed: read, threads: [thread('local_b', 'Staffing plan', 20, { pinned: true })], store: { 'mm.links': { [BOLT]: 'local_b' } } })
      await mm($, '')
      await w.clock.advance(5 * 60_000)
      await mm($, '')
      expect(w.threads.get('local_b')?.pinned).toBe(true)
      expect(pinWrites(w)).toEqual([])
      expect(w.stored['mm.cleared']).toBeUndefined()
    })
  }
})

describe('0.5.3: a thread\'s chips pass runs every 15 seconds; minting and the feed stay on the minute\'s tick', () => {
  const chip = (projectId: string, n: number, threadId: string, over: Record<string, unknown> = {}) => ({ projectId, signature: `sig-${n}`, taskId: chipId(n), threadId, at: NOW - HOUR, prompt: `prompt-${n}`, ...over })

  test('a chip whose client got a thread is withdrawn by the pass 15 seconds in, before the minute\'s tick', async ($, on) => {
    const w = world(on, { feed: feed({ drafts: [], mail: [] }) })
    await tickOnce($, w)
    expect(w.acted()).toEqual([CEDAR_AUTO_CHIP])
    w.stored['mm.links'] = { [CEDAR]: 'local_other' }
    // 14 seconds in: not yet
    await w.clock.advance(10_000)
    expect(w.dismissed()).toEqual([])
    // 15 seconds in: the pass
    await w.clock.advance(1_000)
    expect(w.dismissed()).toEqual([chipId(1)])
    expect(w.stored['mm.chips']).toEqual([])
    // and the minute's tick withdraws nothing twice
    await w.clock.advance(60_000)
    expect(w.dismissed()).toEqual([chipId(1)])
  })

  test('the pass reads no feed and mints nothing: a new need is minted on the minute\'s tick', async ($, on) => {
    const w = world(on, { feed: feed({ drafts: [], mail: [], tickets: {} }), store: { 'mm.lease': { owner: 'another-session', until: NOW + 24 * HOUR, version: VERSION } } })
    await tickOnce($, w)
    // a sync in this thread (another session holds the lease) puts Cedar on record, with no thread
    w.setFeed(feed({ drafts: [], mail: [] }))
    await mm($, '')
    const fetches = closeouts(w)
    // the passes at 15, 30 and 45 seconds: no chip, no feed call
    await w.clock.advance(52_000)
    expect(w.acted()).toEqual([])
    expect(closeouts(w)).toBe(fetches)
    // the minute's tick mints it
    await w.clock.advance(4_000)
    expect(w.acted()).toEqual([CEDAR_AUTO_CHIP])
    expect(closeouts(w)).toBe(fetches)
  })

  test('a withdrawal that failed is left to the minute\'s tick: the pass does not try it again', async ($, on) => {
    const w = world(on, { dismissFails: true, feed: feed({ drafts: [], mail: [] }) })
    await tickOnce($, w)
    // its own chip, superseded: the pass at 15 s tries it, the passes at 30 and 45 s do not, the tick at 60 s does
    w.stored['mm.chips'] = (w.stored['mm.chips'] as Array<Record<string, unknown>>).map(c => ({ ...c, superseded: true }))
    await w.clock.advance(11_000)
    expect(w.dismissed()).toEqual([chipId(1)])
    await w.clock.advance(30_000)
    expect(w.dismissed()).toEqual([chipId(1)])
    await w.clock.advance(15_000)
    expect(w.dismissed()).toEqual([chipId(1), chipId(1)])
  })
})

// ======================================================================== 0.5.5

describe('0.5.5: a row says "this thread" only in the thread it acts on (Rob, 10-14: one client\'s Claim, drawn in another client\'s thread)', () => {
  const SENT_AT = ago(0.25)
  const CHECKED = { last_outbound_at: SENT_AT, checked_send_at: SENT_AT, checked_at: ago(0.1), still_open: ['the logo file'], answered: [] }

  test('in the client\'s own thread: Claim in this thread, and the press puts the message in here, as the person\'s prompt', async ($, on) => {
    const w = world(on, { feed: acmeFeed(CHECKED), store: { 'mm.links': { [ACME]: SELF } } })
    await mm($, '')
    const ui = await pane($)
    expect(await buttonsOf(ui, ACME)).toEqual(['Claim in this thread'])
    await ui.press({ key: `claim:${ACME}` })
    expect(sends(w)).toEqual([])
    expect(w.prompts.map(p => p.text)).toEqual([expect.stringMatching(/^Still open for Acme Roofing after our reply of /)])
    await ui.unmount()
  })

  test('in another thread: Claim in <client>\'s thread, and the press sends to that thread only', async ($, on) => {
    const w = acmeWorld(on, { feed: acmeFeed(CHECKED) })
    await mm($, '')
    const ui = await pane($)
    expect(await buttonsOf(ui, ACME)).toEqual(['Claim in Acme Roofing\'s thread'])
    await ui.press({ key: `claim:${ACME}` })
    expect(sends(w).map(c => c.args.session_id)).toEqual(['local_a'])
    expect(w.prompts).toEqual([])
    await ui.unmount()
  })
})

describe('0.5.5: the band says when a later mod is installed than this thread runs (Rob, 10-14 ~12:10 ET)', () => {
  const CACHE = '/home/someone/.claude/plugins/cache/massmarket/mm-bridge'
  const installed = (...versions: string[]) => Object.fromEntries(versions.map(v => [`${CACHE}/${v}/.claude-plugin/plugin.json`, { text: '{}', mtimeMs: 0 }]))
  const NEWER = (v: string) => `A newer Claude mod (${v}) is installed: quit and reopen Claude to load it.`
  const bandLines = async ($: Engine) => {
    const band = await bandOf($)
    const out = await lines(band)
    await band.unmount()
    return out
  }

  test('(a) a later version in the plugin cache: the line, at the end of the band\'s first line', async ($, on) => {
    const w = world(on, { feed: feed({ drafts: [], mail: [], tickets: {} }), files: installed('0.0.1', '9.0.0', '10.0.0-beta') })
    await tickOnce($, w)
    expect(await bandLines($)).toEqual([`Nothing needs you in the next 24 hours · ${NEWER('9.0.0')}`])
  })

  test('the version this thread runs, an older one, or a malformed one: no line', async ($, on) => {
    const w = world(on, { feed: feed({ drafts: [], mail: [], tickets: {} }), files: installed('0.0.1', '10.0', 'latest', '10.0.0-beta', 'v10.0.0') })
    await tickOnce($, w)
    expect(await bandLines($)).toEqual(['Nothing needs you in the next 24 hours.'])
    // the version this thread runs, as it wrote it in the store: in the cache too, still no line
    const mine = String((w.stored['mm.versions'] as Record<string, { version: string }>)[SELF]?.version)
    expect(mine).toMatch(/^\d+\.\d+\.\d+$/)
    w.stored['mm.versions'] = { ...(w.stored['mm.versions'] as Record<string, unknown>), local_other: { version: mine, at: NOW } }
    await w.clock.advance(5 * 60_000)
    expect(await bandLines($)).toEqual(['Nothing needs you in the next 24 hours.'])
  })

  test('(b) a thread on this machine reported a later version in the last day: the line; one reported two days ago: none', async ($, on) => {
    const w = world(on, { feed: feed({ drafts: [], mail: [], tickets: {} }), store: { 'mm.versions': { local_other: { version: '9.1.0', at: NOW - HOUR }, local_old: { version: '99.0.0', at: NOW - 48 * HOUR } } } })
    await tickOnce($, w)
    expect(await bandLines($)).toEqual([`Nothing needs you in the next 24 hours · ${NEWER('9.1.0')}`])
  })

  test('versions are compared by number, never as strings', async () => {
    expect(isNewerVersion('0.10.0', '0.9.0')).toBe(true)
    expect(isNewerVersion('0.9.0', '0.10.0')).toBe(false)
    expect(isNewerVersion('1.0.0', '1.0.0')).toBe(false)
    expect(isNewerVersion('1.0', '0.9.0')).toBe(false)
    expect(isNewerVersion('latest', '0.9.0')).toBe(false)
  })
})

// ======================================================================== 0.7.19

describe('0.7.19: a thread behind a later bridge that has run here runs no sync of its own accord; the person\'s /mm still does', () => {
  const SENT = `node ~/.claude/skills/team-api-gateway/scripts/mm-api.mjs ext POST /reply-draft/sent --body '{"draft_id":"d1","sent_ref":"gmail:abc"}'`
  const bash = ($: Engine, command: string) => $.tool.call({ tool: 'Bash', command } as never) as Promise<{ result?: unknown; deny?: string; isError?: boolean }>
  /** A thread running a later bridge reported its version on this machine a minute ago (`mm.versions`): it has run here. */
  const later = { 'mm.versions': { local_later: { version: '99.0.0', at: NOW - 60_000 } } }
  const CACHE = '/home/someone/.claude/plugins/cache/massmarket/mm-bridge'

  test('its timer takes no lease and syncs nothing; a reply draft sent there leaves the request for the holder and syncs nothing here', async ($, on) => {
    const w = world(on, { store: later })
    await tickOnce($, w)
    for (let i = 0; i < 6; i++) await w.clock.advance(60_000)
    expect(closeouts(w)).toBe(0)
    expect(w.stored['mm.lease']).toBeUndefined()
    // R6's request is still made, for the lease's holder to read at its next tick
    const at = w.clock.now()
    await bash($, SENT)
    expect(w.stored['mm.ask']).toBe(at)
    await w.clock.advance(5_000)
    expect(closeouts(w)).toBe(0)
    expect(w.stored['mm.last']).toBeUndefined()
    // the person's own /mm here brings the list up to date, and takes no lease
    await mm($, '')
    expect(closeouts(w)).toBe(1)
    expect(w.stored['mm.lease']).toBeUndefined()
  })

  test('the same thread with no later bridge run here: the request syncs here a second later, as before', async ($, on) => {
    const w = world(on, { store: { 'mm.lease': { owner: 'another-session', until: NOW + 24 * HOUR, version: VERSION } } })
    await tickOnce($, w)
    await bash($, SENT)
    await w.clock.advance(1_000)
    expect(closeouts(w)).toBe(1)
  })

  test('a later version only in the plugin cache: the restart line, and the holder keeps syncing; once a thread running it reports itself here, the holder stands down', LONG, async ($, on) => {
    const w = world(on, { feed: feed({ drafts: [], mail: [], tickets: {} }), files: { [`${CACHE}/99.0.0/.claude-plugin/plugin.json`]: { text: '{}', mtimeMs: 0 } } })
    await tickOnce($, w)
    const band = await bandOf($)
    expect(await lines(band)).toEqual(['Nothing needs you in the next 24 hours · A newer Claude mod (99.0.0) is installed: quit and reopen Claude to load it.'])
    await band.unmount()
    expect(closeouts(w)).toBe(1)
    expect(w.stored['mm.lease']).toMatchObject({ version: VERSION })
    // installed, and no thread runs it yet: the sync goes on every five minutes, the lease held
    for (let i = 0; i < 11; i++) await w.clock.advance(60_000)
    expect(closeouts(w)).toBe(3)
    expect((w.stored['mm.lease'] as { until: number }).until).toBeGreaterThan(w.clock.now())
    // a thread running 99.0.0 reports itself here: at its next look (within five minutes) the holder stands down
    w.stored['mm.versions'] = { ...(w.stored['mm.versions'] as Record<string, unknown>), local_later: { version: '99.0.0', at: w.clock.now() } }
    for (let i = 0; i < 5; i++) await w.clock.advance(60_000)
    const syncs = closeouts(w)
    for (let i = 0; i < 15; i++) await w.clock.advance(60_000)
    expect(closeouts(w)).toBe(syncs)
    expect((w.stored['mm.lease'] as { until: number }).until).toBeLessThan(w.clock.now())
  })
})

// ======================================================================== 0.5.6

describe('0.5.6: a thread started from a chip is a sub-session of the thread that held it (Rob, 10-14); nothing reads the parent', () => {
  /** The parent linked to Acme; the child, started from a chip in it, linked to Bolt. */
  const family = (on: On) =>
    world(on, {
      threads: [thread('local_par', 'Parent work', 2), { ...thread('local_kid', 'Child work', 1), parentSessionId: 'local_par' } as Thread],
      store: { 'mm.links': { [ACME]: 'local_par', [BOLT]: 'local_kid' } },
    })

  test('the parent\'s client clears: the parent is unpinned and named clear; the child keeps its pin, its name and its link, then and on the syncs after', async ($, on) => {
    const w = family(on)
    await mm($, '')
    expect(w.threads.get('local_par')).toMatchObject({ title: ACME_TITLE, pinned: true })
    expect(w.threads.get('local_kid')).toMatchObject({ title: BOLT_TITLE, pinned: true })
    const before = w.writes().length
    w.setFeed(feed({ drafts: [] }))
    await mm($, '')
    expect(w.threads.get('local_par')).toMatchObject({ title: '✓ Acme Roofing · clear 11 AM', pinned: false })
    expect(w.threads.get('local_kid')).toMatchObject({ title: BOLT_TITLE, pinned: true })
    // the clear sweep on the syncs after touches the child no more
    for (let i = 0; i < 2; i++) {
      await w.clock.advance(5 * 60_000)
      await mm($, '')
    }
    expect(w.threads.get('local_kid')).toMatchObject({ title: BOLT_TITLE, pinned: true })
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_par', [BOLT]: 'local_kid' })
    // nothing was written to the child once its parent's client cleared
    expect(w.writes().slice(before).filter(c => c.includes('local_kid'))).toEqual([])
  })

  test('the child\'s client clears: the parent keeps its pin and its client', async ($, on) => {
    const w = family(on)
    await mm($, '')
    w.setFeed(feed({ mail: [] }))
    await mm($, '')
    expect(w.threads.get('local_kid')).toMatchObject({ title: '✓ Bolt Staffing · clear 11 AM', pinned: false })
    expect(w.threads.get('local_par')).toMatchObject({ title: ACME_TITLE, pinned: true })
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_par', [BOLT]: 'local_kid' })
  })
})

describe('0.5.6 (Opus gate): a chip the person made holds back the auto chips only while it can stand for them', () => {
  type ChipRec = { projectId: string; signature: string; taskId: string; threadId: string; at: number; prompt: string; auto?: true; superseded?: true }
  const acmeChips = (w: { minted: () => Call[] }) => w.minted().filter(c => String(c.args.title).includes('Acme Roofing'))
  /** Acme is this thread's; the timer mints its Do it here chip, and the person then moves Acme's chip to another thread with Start there. */
  const movedAway = async ($: Engine, on: On) => {
    const w = world(on, { feed: acmeFeed(), store: { 'mm.links': { [ACME]: SELF } } })
    await tickOnce($, w)
    expect(acmeChips(w).length).toBe(1)
    const chips = w.stored['mm.chips'] as ChipRec[]
    const mine = chips.find(c => c.projectId === ACME) as ChipRec
    // what Start in local_other leaves on record: its own chip, carrying what is waiting now, and this thread's superseded
    w.stored['mm.chips'] = [...chips.map(c => (c.projectId === ACME ? { ...c, superseded: true as const } : c)), { projectId: ACME, signature: mine.signature, taskId: 'task_00000099', threadId: 'local_other', at: NOW + 4_000, prompt: mine.prompt }]
    return w
  }

  test('moved away from the linked thread, carrying what is waiting now: the linked thread mints no chip of its own beside it', async ($, on) => {
    const w = await movedAway($, on)
    const own = (w.stored['mm.chips'] as ChipRec[]).find(c => c.projectId === ACME && c.threadId === SELF)?.taskId
    for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
    expect(acmeChips(w).length).toBe(1)
    // its own, superseded, it withdrew
    expect(w.dismissed()).toEqual([own])
  })

  test('the same chip once something new comes for the client: the linked thread mints its chip again (a chip the person dismissed is not seen)', async ($, on) => {
    const w = await movedAway($, on)
    await w.clock.advance(60_000)
    expect(acmeChips(w).length).toBe(1)
    // a newer package for Acme: what is waiting now is something else
    w.setFeed(acmeFeed({ covers_through: ago(1) }))
    await mm($, '')
    await w.clock.advance(60_000)
    expect(acmeChips(w).length).toBe(2)
    expect(acmeChips(w).at(-1)?.args.title).toBe(ACME_HERE_CHIP.args.title)
  })

  test('a client with no thread: a chip the person made anywhere holds back every auto chip for it, whatever it carries', async ($, on) => {
    const w = world(on, { feed: feed({ drafts: [], mail: [] }), store: { 'mm.chips': [{ projectId: CEDAR, signature: 'something older', taskId: 'task_00000088', threadId: 'local_other', at: NOW - HOUR, prompt: 'an older prompt' }] } })
    await tickOnce($, w)
    for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
    expect(w.minted().filter(c => String(c.args.title).includes('Cedar Dental'))).toEqual([])
  })
})
