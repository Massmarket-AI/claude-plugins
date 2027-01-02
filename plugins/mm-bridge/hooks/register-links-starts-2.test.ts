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

describe('chips: one per client, in the thread where the person pressed, cleaned up everywhere', () => {
  const chip = (projectId: string, n: number, threadId: string, over: Record<string, unknown> = {}) => ({ projectId, signature: `sig-${n}`, taskId: chipId(n), threadId, at: NOW - HOUR, prompt: `prompt-${n}`, ...over })

  // (0.7.5) the row's reason is no longer drawn: the press's own words say the chip is here, and the row stays one line
  test('the Start thread button again in the same thread mints nothing; (0.7.5) the press says the chip is ready here', LONG, async ($, on) => {
    const w = world(on)
    await mm($, '')
    const ui = await pane($)
    await ui.press({ key: `start:${CEDAR}` })
    expect(w.toasts).toEqual(['A chip for Cedar Dental is ready here: click Start on it.'])
    expect(await lines(ui)).toContain('A chip for Cedar Dental is ready here: click Start on it.')
    expect(await under(ui, CEDAR_FRESH)).toBe(`2. ${ACME_FRESH}`)
    expect(await buttonsOf(ui, CEDAR)).toEqual(['Start thread'])
    await ui.press({ key: `start:${CEDAR}` })
    expect(w.toasts).toEqual(['A chip for Cedar Dental is ready here: click Start on it.', 'A chip for Cedar Dental is already here: click Start on it.'])
    expect(w.acted().map(c => c.tool)).toEqual(['spawn_task'])
    expect((w.stored['mm.chips'] as unknown[]).length).toBe(1)
    // something new for the client: the chip here carries the old kickoff, so a new one is minted and the old one superseded
    const more = feed()
    more.tickets = { due_today: [...(more.tickets?.due_today ?? []), { ticket_id: 't2', project_id: CEDAR, project_name: 'Cedar Dental', title: 'Call back', due_at: new Date(NOW + 6 * HOUR).toISOString(), due_source: 'commitment', assignee_email: ME }] }
    w.setFeed(more)
    await mm($, '')
    await ui.press({ key: `start:${CEDAR}` })
    expect(w.acted().map(c => c.tool)).toEqual(['spawn_task', 'spawn_task'])
    expect((w.stored['mm.chips'] as Array<{ taskId: string; superseded?: boolean }>).map(c => [c.taskId, Boolean(c.superseded)])).toEqual([[chipId(1), true], [chipId(2), false]])
    await ui.unmount()
  })

  test('a typed /mm start <client> always mints: the chip on record here may be one the person dismissed', LONG, async ($, on) => {
    const w = world(on)
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    await mm($, '')
    const ui = await pane($)
    // (0.5.2, R4/R5) the timer minted this thread's own chips for the three clients with no thread, soonest due first
    expect(chipTitles(w)).toEqual(['Cedar Dental: reply to the client', 'Acme Roofing: review the reply drafts', 'Bolt Staffing: reply to the client'])
    // the person dismissed Cedar's by hand, which the bridge cannot see: the button still says it is here
    await ui.press({ key: `start:${CEDAR}` })
    expect(w.toasts.at(-1)).toBe('A chip for Cedar Dental is already here: click Start on it.')
    expect(w.acted().length).toBe(3)
    // typed, it mints another, and this thread's own one on record is superseded
    expect(await mm($, 'start cedar dental')).toBe('A chip for Cedar Dental is ready here: click Start on it.')
    expect(w.acted().length).toBe(4)
    expect((w.stored['mm.chips'] as Array<{ taskId: string; superseded?: boolean }>).map(c => [c.taskId, Boolean(c.superseded)])).toEqual([
      [chipId(1), true],
      [chipId(2), false],
      [chipId(3), false],
      [chipId(4), false],
    ])
    // typed again: another, every time
    expect(await mm($, 'start cedar dental')).toBe('A chip for Cedar Dental is ready here: click Start on it.')
    expect(w.acted().length).toBe(5)
    // the button, now: the newest chip is here
    await ui.press({ key: `start:${CEDAR}` })
    expect(w.toasts.at(-1)).toBe('A chip for Cedar Dental is already here: click Start on it.')
    expect(w.acted().length).toBe(5)
    // (0.7.5) the press says it; the row stays one line, a Start
    expect(await under(ui, CEDAR_FRESH)).toBe(`2. ${ACME_FRESH}`)
    expect(await buttonsOf(ui, CEDAR)).toEqual(['Start thread'])
    await ui.unmount()
    // this session withdraws the two that were superseded on its next tick, keeps the live ones, and mints no
    // other for Cedar: the newest typed one carries what the timer would
    await w.clock.advance(60_000)
    expect(w.dismissed()).toEqual([chipId(1), chipId(4)])
    expect((w.stored['mm.chips'] as Array<{ taskId: string }>).map(c => c.taskId)).toEqual([chipId(2), chipId(3), chipId(5)])
    expect(w.acted().length).toBe(5)
    // Claude's tool still cannot start one
    expect(await tool($, 'start cedar dental')).toBe(ONLY_START)
    expect(w.acted().length).toBe(5)
  })

  // (0.5.6, Rob 10-14: "Start in the thread that I click it on") Start moves the client's chip to the thread it is
  // pressed in: the other thread's is superseded, and that thread withdraws it on its own pass (only the thread that
  // minted a chip can withdraw it).
  // (0.7.5) the row's reason (where the chip is, and that Start moves it) is no longer drawn: the row stays one line, a
  // Start, and the press's own words say where the chip was
  test('a chip waiting in another thread: (0.7.5) the row stays a Start; Start here mints one here, supersedes the other, and says so', LONG, async ($, on) => {
    const w = world(on, { store: { 'mm.chips': [chip(CEDAR, 9, 'local_other', { signature: `${CEDAR_KICKOFF}\n\n`, prompt: CEDAR_KICKOFF })] } })
    await mm($, '')
    const ui = await pane($)
    expect(await under(ui, CEDAR_FRESH)).toBe(`2. ${ACME_FRESH}`)
    expect(await buttonsOf(ui, CEDAR)).toEqual(['Start thread'])
    await ui.press({ key: `start:${CEDAR}` })
    expect(w.toasts.at(-1)).toBe('A chip for Cedar Dental is ready here: click Start on it. The one in "Unrelated notes" is withdrawn.')
    expect(await lines(ui)).toContain('A chip for Cedar Dental is ready here: click Start on it. The one in "Unrelated notes" is withdrawn.')
    expect(await under(ui, CEDAR_FRESH)).toBe(`2. ${ACME_FRESH}`)
    expect((w.stored['mm.chips'] as Array<{ taskId: string; threadId: string; superseded?: boolean }>).map(c => [c.taskId, c.threadId, Boolean(c.superseded)])).toEqual([
      [chipId(9), 'local_other', true],
      [chipId(1), SELF, false],
    ])
    await ui.unmount()
    // this thread withdraws nothing of the other's: that thread does, on its own pass
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    for (let i = 0; i < 6; i++) await w.clock.advance(60_000)
    expect(w.dismissed()).toEqual([])
    // and no other chip for Cedar is minted beside the person's here, by the timer or otherwise
    expect(w.minted().filter(c => String(c.args.title).startsWith('Cedar Dental')).length).toBe(1)
  })

  test('(0.5.6) a typed /mm start moves it the same way', async ($, on) => {
    const w = world(on, { store: { 'mm.chips': [chip(CEDAR, 9, 'local_other', { signature: `${CEDAR_KICKOFF}\n\n`, prompt: CEDAR_KICKOFF })] } })
    await mm($, '')
    expect(await mm($, 'start cedar dental')).toBe('A chip for Cedar Dental is ready here: click Start on it. The one in "Unrelated notes" is withdrawn.')
    expect((w.stored['mm.chips'] as Array<{ taskId: string; superseded?: boolean }>).map(c => [c.taskId, Boolean(c.superseded)])).toEqual([
      [chipId(9), true],
      [chipId(1), false],
    ])
  })

  test('the minting session withdraws its own chips: one superseded, one whose client has since a thread, one whose client no longer needs the person', LONG, async ($, on) => {
    const GONE_CLIENT = '99999999-9999-4999-8999-999999999999'
    const w = world(on, {
      // (0.7.186) the other thread is open here: a chip in one this app cannot open stands for nobody's
      threads: [thread('local_b', 'Staffing plan', 20), thread('local_other', 'Morning hub', 20)],
      store: {
        'mm.links': { [BOLT]: 'local_b' },
        'mm.chips': [
          // mine, and no longer wanted, each for its own reason
          chip(CEDAR, 11, SELF, { superseded: true }),
          chip(BOLT, 12, SELF),
          chip(GONE_CLIENT, 13, SELF),
          // mine, and wanted as long as nothing newer for Acme comes: Acme needs the person and has no thread
          chip(ACME, 14, SELF),
          // another thread's, in the same three states: not this session's to withdraw
          chip(CEDAR, 15, 'local_other', { superseded: true }),
          chip(BOLT, 16, 'local_other'),
          chip(GONE_CLIENT, 17, 'local_other'),
          // the live chip for Cedar, in another thread
          chip(CEDAR, 18, 'local_other'),
        ],
      },
    })
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    expect(w.dismissed()).toEqual([chipId(11), chipId(12), chipId(13)])
    // (0.5.4) Cedar and Acme, the two with no thread, each have a chip the person made (Cedar's in another thread,
    // Acme's here): it stands for the client's one chip, so nothing is minted beside it, and it is not replaced
    expect(chipTitles(w)).toEqual([])
    expect((w.stored['mm.chips'] as Array<{ taskId: string; superseded?: boolean }>).map(c => [c.taskId, Boolean(c.superseded)])).toEqual([
      [chipId(14), false],
      [chipId(15), true],
      [chipId(16), false],
      [chipId(17), false],
      [chipId(18), false],
    ])
    // and nothing more after that: no chip (0.5.11: Bolt's own thread gets its update by itself, once, and (0.7.14) 10
    // minutes after this bridge first saw its mail, saying the drafts follow; with none, prep 120 minutes after)
    for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
    expect(w.dismissed()).toEqual([chipId(11), chipId(12), chipId(13)])
    expect(w.acted()).toEqual([])
    for (let i = 0; i < 10; i++) await w.clock.advance(60_000)
    expect(w.dismissed()).toEqual([chipId(11), chipId(12), chipId(13)])
    expect(w.acted()).toEqual([BOLT_AUTO_UPDATE('local_b')])
    for (let i = 0; i < 110; i++) await w.clock.advance(60_000)
    expect(w.acted()).toEqual([BOLT_AUTO_UPDATE('local_b'), BOLT_PREP_UPDATE('local_b')])
  })

  test('a chip whose client was linked to a thread when it was minted is withdrawn only once the client is linked to another', LONG, async ($, on) => {
    // Acme's long thread minted the chip: Acme was linked to that thread then, and still is
    const w = world(on, {
      threads: [thread('local_a', 'Roof quote', 30)],
      store: { 'mm.links': { [ACME]: 'local_a' }, 'mm.chips': [chip(ACME, 21, SELF, { had: 'local_a' })] },
    })
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
    expect(w.dismissed()).toEqual([])
    // the client moves to the new thread
    w.stored['mm.links'] = { [ACME]: 'local_other' }
    await w.clock.advance(60_000)
    expect(w.dismissed()).toEqual([chipId(21)])
    expect((w.stored['mm.chips'] as Array<{ projectId: string }>).filter(c => c.projectId === ACME)).toEqual([])
  })

  test('with no sync on record, a chip is not withdrawn for its client being off the list; a superseded one still is', async ($, on) => {
    // another thread holds the sync, and nothing is stored yet
    const w = world(on, {
      store: { 'mm.lease': { owner: 'another-session', until: NOW + 24 * HOUR, version: VERSION }, 'mm.chips': [chip(CEDAR, 1, SELF, { superseded: true }), chip(CEDAR, 2, SELF)] },
    })
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
    expect(w.stored['mm.last']).toBeUndefined()
    expect(w.dismissed()).toEqual([chipId(1)])
    expect((w.stored['mm.chips'] as Array<{ taskId: string }>).map(c => c.taskId)).toEqual([chipId(2)])
  })

  test('a withdrawal that fails, of a chip this session minted, is tried on five ticks, then the chip is forgotten', LONG, async ($, on) => {
    const w = world(on, { dismissFails: true, feed: feed({ drafts: [], mail: [] }) })
    /** The chip's record, if it is still on record. */
    const own = () => (w.stored['mm.chips'] as Array<{ taskId: string; tries?: number }>).filter(c => c.taskId === chipId(1))
    const tried = () => w.dismissed().filter(id => id === chipId(1)).length
    await tickOnce($, w)
    expect(w.minted().length).toBe(1)
    // its own chip, superseded: the 15-second pass tries it once, then the minute's ticks
    w.stored['mm.chips'] = (w.stored['mm.chips'] as Array<Record<string, unknown>>).map(c => ({ ...c, superseded: true }))
    await w.clock.advance(11_000)
    expect(tried()).toBe(1)
    expect(own().map(c => c.tries)).toEqual([1])
    for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
    expect(tried()).toBe(4)
    expect(own().map(c => c.tries)).toEqual([4])
    await w.clock.advance(60_000)
    expect(tried()).toBe(5)
    expect(own()).toEqual([])
    for (let i = 0; i < 5; i++) await w.clock.advance(60_000)
    expect(tried()).toBe(5)
  })

  test('(0.5.7) a withdrawal that fails, of a chip this session did not mint (one from before the app\'s update): one try, then forgotten', async ($, on) => {
    const w = world(on, { dismissFails: true, store: { 'mm.chips': [chip(CEDAR, 31, SELF, { superseded: true })] } })
    await tickOnce($, w)
    expect(w.dismissed()).toEqual([chipId(31)])
    expect((w.stored['mm.chips'] as Array<{ taskId: string }>).filter(c => c.taskId === chipId(31))).toEqual([])
    for (let i = 0; i < 5; i++) await w.clock.advance(60_000)
    expect(w.dismissed().filter(id => id === chipId(31))).toEqual([chipId(31)])
  })
})

describe('the band above the prompt: what needs the person, from any thread', () => {
  /**
   * The band as it is drawn: its texts and its buttons. Where the bridge draws nothing it hands the band on
   * to the engine (`next(e)`), and what the test kit puts beneath it has changed: up to CLI 2.1.317 nothing is
   * beneath, and the kit refuses the mount, naming the event; from 2.1.321 the kit's own bottom answers
   * `ui.render` with the node Claude Code draws, which holds no text and no button. Either is "nothing drawn".
   */
  const drawn = async ($: Engine, props: typeof BAND_PROPS = BAND_PROPS) => {
    let band: Awaited<ReturnType<typeof bandOf>>
    try {
      band = await bandOf($, props)
    } catch (err) {
      if (String(err).includes('no implementation for ui.render')) return { texts: [], buttons: [] }
      throw err
    }
    const out = { texts: await lines(band), buttons: await buttons(band) }
    await band.unmount()
    return out
  }
  /**
   * Whether the bridge hands the band on, on this surface, with nothing of its own in it: the mount refused for
   * want of anything beneath (CLI 2.1.317 and before), or (2.1.321 on) a drawing that is what is beneath alone,
   * with no text and no button the bridge added.
   */
  const handsOn = async ($: Engine, surface: 'terminal' | 'desktop'): Promise<boolean> => {
    let band: Awaited<ReturnType<typeof bandOf>>
    try {
      band = await $.ui.mount({ plugin: 'mm-bridge', surface, component: 'AbovePrompt', props: BAND_PROPS })
    } catch (err) {
      if (String(err).includes('no implementation for ui.render')) return true
      throw err
    }
    try {
      // `keepsBeneath` is new in 2.1.321's kit; an older kit mounts here only what the bridge drew itself
      const kept = await (band as unknown as { keepsBeneath?: () => Promise<boolean> }).keepsBeneath?.()
      return kept === true && (await lines(band)).length === 0 && (await buttons(band)).length === 0
    } finally {
      await band.unmount()
    }
  }
  const started = async ($: Engine, w: { clock: { advance: (ms: number) => Promise<void> } }) => {
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
  }

  test('clients waiting, every one in a thread: how many, and (0.5.14) the band\'s button reads All threads started', async ($, on) => {
    const w = world(on, {
      feed: feed({ threads: [declared(ACME, 'cli-acme', 30), declared(BOLT, 'cli-bolt', 20), declared(CEDAR, 'cli-cedar', 10)] }),
      threads: [thread('local_a', 'Roof quote', 30), thread('local_b', 'Staffing plan', 20), thread('local_c', 'Intake', 10)],
      store: { 'mm.threads': { ...PAIRS, 'cli-cedar': { app: 'local_c', at: NOW } } },
    })
    await started($, w)
    // (0.5.2, R9) how many are pinned, then the most specific alert: an update ready on a pinned thread
    expect(await drawn($)).toEqual({ texts: ['Needs you: 3 pinned. An update is ready to claim in the Cedar Dental thread.'], buttons: [['mm-start-missing', 'All threads started']] })    // (0.5.14) drawn dim, with no variant
    const band = await bandOf($)
    expect((await band.findAll({ type: 'Button' })).map(b => ({ key: String(b.key), variant: b.props.variant, dimColor: b.props.dimColor }))).toEqual([{ key: 'mm-start-missing', variant: undefined, dimColor: true }])
    await band.unmount()
  })

  test('some with no thread yet: the line names them (R4, R9), and (0.5.4, C3) where each one\'s chip is', async ($, on) => {
    const w = acmeWorld(on)
    await started($, w)
    expect(await drawn($)).toEqual({
      texts: [`Needs you: 1 pinned · 2 with no thread: Cedar Dental, Bolt Staffing. ${chipIn('Cedar Dental', '4 PM')} ${chipIn('Bolt Staffing', 'Tue 9 AM')}`],
      buttons: [['mm-start-missing', 'Start missing threads (2)']],
    })
  })

  // ⛔ (0.7.49, Rob 2026-11-11: "We don't need to have something cluttering up that space telling us to open the side panel, or
  // that button there.") The pane opens by itself as the bridge connects: the band offers it only where the person closed it.
  test('in a waiting client\'s thread: which client and what is due; (0.7.49) the pane opened by itself, so nothing on the band opens it (until 0.7.44: the waiting line and Open the side pane)', async ($, on) => {
    const w = world(on, { feed: feed({ threads: [declared(ACME, SELF_CLI, 1)] }) })
    await started($, w)
    expect(w.opened.at(-1)).toEqual({ id: 'mm-queue', title: 'Acme Roofing' })
    // (0.5.4, C3) the no-thread chips are in this thread, Acme's: the band names a thread of the bridge's by its client
    // (0.7.25) and above it, in Acme's own thread, why the thread is pinned
    expect(await drawn($)).toEqual({
      texts: [
        'Pinned for you, due Tue 8 AM (21h left): the reply to Acme Roofing is drafted and yours to send.',
        `Needs you: 1 pinned · 2 with no thread: Cedar Dental, Bolt Staffing. ${chipIn('Cedar Dental', '4 PM', 'Acme Roofing')} ${chipIn('Bolt Staffing', 'Tue 9 AM', 'Acme Roofing')}`,
      ],
      buttons: [['mm-clear-pin', 'Clear this pin'], ['mm-start-missing', 'Start missing threads (2)']],
    })
  })

  describe('(0.7.49) the band offers the side pane only while the person\'s close of it for the thread\'s client stands', () => {
    const WAITING = 'A reply package for Acme Roofing is waiting in the side pane. Open it there to read and sign it.'
    const NOTICE = JSON.stringify({ type: 'system', content: [{ type: 'text', text: WAITING }] })

    test('a package waiting, the pane closed by the person: the waiting line with Open the side pane and no Drafts, as before; opened again, the band at once has neither, and the chat\'s notice went once', async ($, on) => {
      const w = world(on, { store: { 'mm.links': { [ACME]: SELF } } })
      const person = personClose(on, ACME)
      await started($, w)
      // the pane opened by itself: nothing on the band opens it
      expect(w.opened.at(-1)).toEqual({ id: 'mm-queue', title: 'Acme Roofing' })
      const open = await drawn($)
      expect(open.texts).not.toContain(WAITING)
      expect(open.buttons).toEqual([['mm-clear-pin', 'Clear this pin'], ['mm-start-missing', 'Start missing threads (2)']])
      // the person closes it: the band offers it again, the rest as it was (the kit raises no close of the person's: the next
      // sync draws the band, as `rememberClose` does at once)
      person.close()
      await w.clock.advance(60_000)
      const closed = await drawn($)
      expect(closed.texts).toEqual([WAITING, ...open.texts])
      expect(closed.buttons).toEqual([['mm-open-waiting', 'Open the side pane'], ['mm-clear-pin', 'Clear this pin'], ['mm-start-missing', 'Start missing threads (2)']])
      // pressed: the pane opens at Acme's part, and the band is drawn again at once, with neither the line nor its button
      const band = await bandOf($)
      const before = w.opened.length
      await band.press({ key: 'mm-open-waiting' })
      await band.unmount()
      expect(w.opened.slice(before)).toEqual([{ id: 'mm-queue', title: 'Acme Roofing' }])
      expect(await drawn($)).toEqual(open)
      // and so it stays, sync after sync
      for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
      expect(await drawn($)).toEqual(open)
      // ⛔ the chat's notice that the package waits: once for the package, closed or open, as in 0.7.41
      expect(w.notices).toEqual([NOTICE])
    })

    test('no package, the pane closed by the person: the Drafts button, as before; opened again, the band at once has none', async ($, on) => {
      const w = world(on, { store: { 'mm.links': { [BOLT]: SELF } } })
      const person = personClose(on, BOLT)
      await started($, w)
      const open = await drawn($)
      expect(open.buttons.map(b => b[0])).toEqual(['mm-clear-pin', 'mm-start-missing'])
      person.close()
      await w.clock.advance(60_000)
      const closed = await drawn($)
      expect(closed.texts).toEqual(open.texts)
      expect(closed.buttons).toEqual([...open.buttons, ['mm-open-drafts', 'Drafts']])
      const band = await bandOf($)
      const before = w.opened.length
      await band.press({ key: 'mm-open-drafts' })
      await band.unmount()
      expect(w.opened.length).toBe(before + 1)
      expect(await drawn($)).toEqual(open)
      // no package: no notice in the chat
      expect(w.notices).toEqual([])
    })

    test('a close of the pane for another client is not this thread\'s client\'s: nothing on the band opens the pane', async ($, on) => {
      const w = world(on, { store: { 'mm.links': { [ACME]: SELF } } })
      const person = personClose(on, BOLT)
      await started($, w)
      const open = await drawn($)
      person.close()
      await w.clock.advance(60_000)
      expect(await drawn($)).toEqual(open)
      expect(open.buttons).toEqual([['mm-clear-pin', 'Clear this pin'], ['mm-start-missing', 'Start missing threads (2)']])
      expect(open.texts).not.toContain(WAITING)
    })
  })

  test('one client with no thread: R9\'s line, and (0.5.4, C3) where its chip is (the timer minted it here)', async ($, on) => {
    const w = world(on, { feed: feed({ drafts: [], mail: [] }) })
    await started($, w)
    expect((await drawn($)).texts).toEqual([`Needs you: 0 pinned · 1 with no thread: Cedar Dental. ${chipIn('Cedar Dental', '4 PM')}`])
  })

  test('(0.5.14, Rob 10-16) Start missing threads took Open list\'s place: always drawn, primary with how many; (0.5.25) its press puts the person\'s words in the prompt box', async ($, on) => {
    const w = world(on, { tools: 'start' })
    await started($, w)
    const props = async () => {
      const band = await bandOf($)
      const out = (await band.findAll({ type: 'Button' })).map(b => ({ key: String(b.key), label: String(b.props.label), variant: b.props.variant, dimColor: b.props.dimColor }))
      await band.unmount()
      return out
    }
    expect(await props()).toEqual([{ key: 'mm-start-missing', label: 'Start missing threads (3)', variant: 'primary', dimColor: undefined }])
    // ⛔ Open list is gone from the band (and so is 0.5.12's separate Start all there): /mm opens the list
    const band = await bandOf($)
    expect((await buttons(band)).map(b => b[0])).not.toContain('mm-open-list')
    expect((await buttons(band)).map(b => b[0])).not.toContain('mm-start-all')
    // its press: "Start the missing client threads" in the prompt box, for the person to send; no call to start_session
    await band.press({ key: 'mm-start-missing' })
    await band.unmount()
    expect(starts(w)).toEqual([])
    expect(w.fills).toEqual([START_ALL])
    expect(w.box.text).toBe(START_ALL)
    expect(w.toasts.at(-1)).toBe(FILLED_ALL)
    // nothing has a thread until the person sends it: the button still offers the three
    await w.clock.advance(1_500)
    expect(await props()).toEqual([{ key: 'mm-start-missing', label: 'Start missing threads (3)', variant: 'primary', dimColor: undefined }])
    // pressed again: the words are there already, and are not written again
    const again = await bandOf($)
    await again.press({ key: 'mm-start-missing' })
    await again.unmount()
    expect(w.fills).toEqual([START_ALL])
    expect(w.toasts.at(-1)).toBe(FILLED_ALL)
    expect(starts(w)).toEqual([])
    // /mm still opens the list in this thread
    const before = w.opened.length
    expect(await mm($, '')).toContain('The list is in the side pane.')
    expect(w.opened.slice(before)).toEqual([{ id: 'mm-queue', title: 'Needs you' }])
  })

  test('(0.5.14) the band\'s press sends nothing into any thread and opens no pane: (0.5.25) it only fills the prompt box', async ($, on) => {
    const w = acmeWorld(on, { tools: 'start' })
    await started($, w)
    const band = await bandOf($)
    expect(await buttons(band)).toEqual([['mm-start-missing', 'Start missing threads (2)']])
    const opened = w.opened.length
    await band.press({ key: 'mm-start-missing' })
    await band.unmount()
    expect(w.opened.length).toBe(opened)
    expect(sends(w)).toEqual([])
    expect(starts(w)).toEqual([])
    expect(w.minted()).toEqual([])
    expect(w.fills).toEqual([START_ALL])
  })

  test('⛔ it draws from what is stored: no feed call and no app call, in a thread that does not do the syncing', LONG, async ($, on) => {
    // another thread holds the sync: this one's timer never fetches the feed
    const stored = { at: NOW - 60_000, member: ME, items: [], pinned: 0, recs: {} }
    const w = world(on, { store: { 'mm.lease': { owner: 'another-session', until: NOW + 24 * HOUR, version: VERSION }, 'mm.last': stored } })
    // what the other thread's sync stored: three clients, as this world's feed has them
    await mm($, '')
    w.stored['mm.lease'] = { owner: 'another-session', until: NOW + 24 * HOUR, version: VERSION }
    const fetchedBefore = w.fetched.length
    await started($, w)
    for (let i = 0; i < 12; i++) await w.clock.advance(60_000)
    expect(w.fetched.length).toBe(fetchedBefore)
    const callsBefore = w.calls.length
    expect((await drawn($)).texts).toEqual([
      `Needs you: 0 pinned · 3 with no thread: Cedar Dental, Acme Roofing, Bolt Staffing. ${chipIn('Cedar Dental', '4 PM')} ${chipIn('Acme Roofing', 'Tue 8 AM')} ${chipIn('Bolt Staffing', 'Tue 9 AM')}`,
    ])
    // drawing it called nothing
    expect(w.calls.length).toBe(callsBefore)
    expect(w.fetched.length).toBe(fetchedBefore)
  })

  test('nobody needs the person: the line says so, from a sync that worked and is fresh (R9)', async ($, on) => {
    const w = world(on, { feed: feed({ drafts: [], mail: [], tickets: {} }) })
    await started($, w)
    expect(await drawn($)).toEqual({ texts: ['Nothing needs you in the next 24 hours.'], buttons: [['mm-start-missing', 'All threads started']] })
  })

  test('nothing is drawn while the bridge is paused, and it comes back on resume', async ($, on) => {
    const w = acmeWorld(on)
    await started($, w)
    expect((await drawn($)).texts.length).toBe(1)
    await mm($, 'pause')
    expect(await drawn($)).toEqual({ texts: [], buttons: [] })
    await w.clock.advance(60_000)
    expect(await drawn($)).toEqual({ texts: [], buttons: [] })
    await mm($, 'resume')
    expect((await drawn($)).texts.length).toBe(1)
  })

  test('nothing is drawn in a terminal session', async ($, on) => {
    const w = world(on, { terminal: true, store: { 'mm.last': { at: NOW, member: ME, items: [{ projectId: ACME, client: 'Acme Roofing' }], pinned: 0, recs: {} } } })
    await $.session.start({ cwd: '/work', surface: 'terminal', isInteractive: true })
    await w.clock.advance(4_000)
    await mm($, '')
    for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
    // on the terminal surface, and on the desktop one: the bridge hands the band on, and adds nothing of its own
    for (const surface of ['terminal', 'desktop'] as const) expect(await handsOn($, surface)).toBe(true)
    expect(await drawn($)).toEqual({ texts: [], buttons: [] })
  })

  test('nothing is drawn with no tracker token on this computer', async ($, on) => {
    const w = world(on, { noToken: true, store: { 'mm.last': { at: NOW, member: ME, items: [{ projectId: ACME, client: 'Acme Roofing' }], pinned: 0, recs: {} } } })
    await started($, w)
    for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
    expect(await drawn($)).toEqual({ texts: [], buttons: [] })
  })

  test('a survey holds the band: the bridge yields to it', async ($, on) => {
    const w = acmeWorld(on)
    await started($, w)
    expect((await drawn($)).texts.length).toBe(1)
    expect(await drawn($, { ...BAND_PROPS, hasSurvey: true })).toEqual({ texts: [], buttons: [] })
  })

  test('the band is drawn on the terminal surface of a desktop session too, with its button', async ($, on) => {
    const w = acmeWorld(on)
    await started($, w)
    const band = await $.ui.mount({ plugin: 'mm-bridge', surface: 'terminal', component: 'AbovePrompt', props: BAND_PROPS })
    expect(await lines(band)).toEqual([`Needs you: 1 pinned · 2 with no thread: Cedar Dental, Bolt Staffing. ${chipIn('Cedar Dental', '4 PM')} ${chipIn('Bolt Staffing', 'Tue 9 AM')}`])
    expect(await buttons(band)).toEqual([['mm-start-missing', 'Start missing threads (2)']])
    await band.unmount()
  })
})

describe('one pane: this thread\'s client on top, the list under it', () => {
  /** This thread's session declared Acme: the thread links itself to Acme on the first sync. */
  const acmeHere = (on: On, over: WorldOptions = {}) => world(on, { feed: feed({ threads: [declared(ACME, SELF_CLI, 1)] }), store: { 'mm.threads': { [SELF_CLI]: { app: SELF, at: NOW } } }, ...over })

  test('/mm in a waiting client\'s thread opens the one pane with both parts; in any other thread, the list alone', async ($, on) => {
    const w = acmeHere(on)
    expect(await mm($, '')).toBe('3 clients need you; 1 thread pinned. The list is in the side pane.')
    expect(w.opened).toEqual([{ id: 'mm-queue', title: 'Needs you' }])
    const ui = await pane($)
    // (0.7.5) the client's part, then one flat list, a row one line, and one clock
    expect(await lines(ui)).toEqual([
      'This thread: Acme Roofing',
      CARD_NOT_DRAWN,
      'Needs you (3)',
      `1. ${CEDAR_FRESH}`,
      '🟢 on pace · due 4 PM · needs a pin: no thread · due within 24 business hours · your ticket',
      `2. ${ACME_ROW}`,
      '🟢 on pace · due Tue 8 AM · pinned · due within 24 business hours · reply ready for your go',
      SOON,
      `3. ${BOLT_FRESH}`,
      '🟢 on pace · due Tue 9 AM · needs a pin: no thread · due within 24 business hours · the client wrote',
      UPDATED,
    ])
    expect((await ui.find({ type: 'Markdown' }))?.text).toBe('## Acme Roofing\n\n1. What the client sent')
    // looking at the list is not acting on the link: no note in a thread that linked itself
    expect(w.appended).toEqual([])
    expect(w.stored['mm.auto']).toEqual({ [ACME]: { sid: SELF, miss: 0, made: expect.any(Number) } })
    await ui.unmount()
  })

  test('/mm view opens the same pane, and is the person acting on the link', async ($, on) => {
    const w = acmeHere(on)
    expect(await mm($, 'view')).toBe('Showing Acme Roofing in the side pane.')
    // (0.6.0) titled with the thread's client: its current project
    expect(w.opened).toEqual([{ id: 'mm-queue', title: 'Acme Roofing' }])
    const ui = await pane($)
    expect((await lines(ui)).slice(0, 3)).toEqual(['This thread: Acme Roofing', CARD_NOT_DRAWN, 'Needs you (3)'])
    expect(w.appended.length).toBe(1)
    expect(w.stored['mm.auto']).toEqual({})
    await ui.unmount()
  })

  test('/mm view while the bridge is paused shows what the last sync stored: the feed is not asked again', async ($, on) => {
    const w = acmeHere(on)
    await mm($, '')
    await mm($, 'pause')
    const before = w.fetched.length
    expect(await mm($, 'view')).toBe('Showing Acme Roofing in the side pane.')
    // the one read is the client's own package, for its part of the pane
    expect(w.fetched.slice(before).filter(u => !u.includes('/reply-package'))).toEqual([])
    // and not paused, it brings the list up to date first
    await mm($, 'resume')
    const then = w.fetched.length
    await mm($, 'view')
    // ((0.7.155) and the person's open questions, read by the same sync)
    expect(w.fetched.slice(then).filter(u => !u.includes('/reply-package') && !u.endsWith('/thread-waits')).length).toBe(1)
  })

  test('(0.6.0) the pane opens by itself once, for the thread\'s client, and two hours of the timer open nothing more', LONG, async ($, on) => {
    const w = world(on, { feed: feed({ threads: [declared(ACME, SELF_CLI, 1)] }), store: { 'mm.links': { [BOLT]: 'local_other' } } })
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    for (let i = 0; i < 125; i++) await w.clock.advance(60_000)
    expect(w.opened).toEqual([{ id: 'mm-queue', title: 'Acme Roofing' }])
    // the timer's own chips: (0.5.2, R4) Cedar's, the one client with no thread, and (0.5.4, C1) Acme's, in
    // Acme's own thread, this one; (0.5.11) and Bolt's thread updated by itself ((0.7.14) 10 minutes after its mail
    // was first seen, saying the drafts follow, and asked for prep once two hours passed with none), which opens no pane
    expect(w.acted()).toEqual([CEDAR_AUTO_CHIP, ACME_HERE_CHIP, BOLT_AUTO_UPDATE('local_other'), BOLT_PREP_UPDATE('local_other')])
    expect(w.prompts).toEqual([])
  })
})

// Rob, 2026-10-12: a thread that held the drafts was told none were prepared.
describe('F10: a reply package someone picked up stays in the panel, with who holds it', () => {
  /** A package picked up an hour ago, one draft not sent. */
  const picked = (projectId: string, name: string, by: string) => ({
    package_id: PKG, project_id: projectId, project_name: name, status: 'picked_up', covers_through: ago(3), drafts_ready: 1, drafts_unsent: 1,
    flagged_for_rob: false, picked_up_by: by, picked_up_at: ago(1), project_owner_email: ME,
  })
  const viewText = async ($: Engine, title: string) => {
    const view = await $.ui.mount({ plugin: 'mm-bridge', surface: 'desktop', component: 'Pane', requestId: 'mm-view', props: { ...PANE, title } })
    const text = (await view.find({ type: 'Markdown' }))?.text ?? ''
    await view.unmount()
    return text
  }
  const HELD_TITLE = '🟡 21h left · Acme Roofing · your draft'
  const WITH_TITLE = '🟡 with J Smith · Bolt Staffing · reply · 2 new'
  const HELD_VIEW = '> **You picked this up** (Mon 10 AM). 1 draft not sent yet.\n\n## Acme Roofing\n\n1. What the client sent'

  test('a package I picked up: my thread keeps its pin and its pickup view, and the note says the drafts are being worked', LONG, async ($, on) => {
    rowsAsBefore(on)
    const w = world(on, { feed: feed({ drafts: [picked(ACME, 'Acme Roofing — Pat', ME)] }), store: { 'mm.links': { [ACME]: SELF } } })
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    expect(w.threads.get(SELF)).toMatchObject({ title: HELD_TITLE, pinned: true })
    // (0.6.0) the pane opened by itself for the thread's client, retitled once the first sync named the client
    expect(w.opened).toEqual([{ id: 'mm-queue', title: 'client 11111111' }, { id: 'mm-queue', title: 'Acme Roofing' }])
    expect(w.fetched.at(-1)).toBe(`https://onboarding-wizard.massmarket.ai/api/ext/reply-package?package_id=${PKG}&format=pickup`)
    expect(w.appended.length).toBe(1)
    expect(w.appended[0]).toContain('already picked up by')
    expect(w.appended[0]).toContain(
      `[Massmarket bridge, no reply needed] Acme Roofing Pat: ${HELD_TITLE}. Reply package ${PKG} is already picked up by Builder A, the person in this session, with 1 draft not sent yet; the one-package page is in the side pane. The drafts are being worked in the thread that picked them up: to act on them, follow client-reply-prep §9 with --package ${PKG}. This thread ${SOON}. Nothing has been sent.`,
    )
    expect(w.appended[0]).not.toContain('no reply drafts are prepared yet')
    expect(await viewText($, 'Acme Roofing')).toBe(HELD_VIEW)

    // the row says what is left to send, and Drafts on it shows the same view under the same line
    const ui = await pane($)
    // (Cedar and Bolt have no thread yet and are listed first, so Acme is the third row) (0.7.5) its one line, and the
    // drafts not sent on its second (no reason: its button says what it does)
    expect(await lines(ui)).toContain('3. 🟡 Acme Roofing · your draft · 21h left')
    expect(await under(ui, '🟡 Acme Roofing · your draft · 21h left')).toBe(`1 draft not sent · ${SOON}`)
    await ui.press({ key: `drafts:${ACME}` })
    await ui.unmount()
    expect(await viewText($, 'Acme Roofing')).toBe(HELD_VIEW)

    // the same package on the syncs that follow adds no second note
    for (let i = 0; i < 12; i++) await w.clock.advance(60_000)
    expect(w.appended.length).toBe(1)

    // a client message that arrives after the drafts were written is a new note, once
    w.setFeed(feed({
      drafts: [picked(ACME, 'Acme Roofing — Pat', ME)],
      mail: [{
        message_id_key: 'acme-1', received_at: ago(2), reply_due_at: new Date(NOW + 22 * HOUR).toISOString(), sender: 'client@example.com', subject: 'One more thing',
        snippet: 'hello', project_id: ACME, project_name: 'Acme Roofing — Pat', reply_status: 'unanswered', project_owner_email: ME,
      }],
    }))
    for (let i = 0; i < 12; i++) await w.clock.advance(60_000)
    expect(w.appended.length).toBe(2)
    expect(w.appended[1]).toContain('with 1 draft not sent yet; the one-package page is in the side pane. 1 client message arrived after that draft was written: read the package again and revise the open draft, never write a second email.')
    expect(await viewText($, 'Acme Roofing')).toBe(`> **You picked this up** (Mon 10 AM). 1 draft not sent yet. 1 client message arrived after it was written.\n\n## Acme Roofing\n\n1. What the client sent`)
    // and through all of it nothing was sent, started or submitted; the chips are the timer's own: (R4) for the
    // two clients with no thread, and (0.5.4, C1) Acme's in this thread, minted again for the newer message
    expect(sends(w)).toEqual([])
    expect(chipTitles(w)).toEqual(['Cedar Dental: reply to the client', 'Do it here: Acme Roofing: review the reply drafts', 'Bolt Staffing: reply to the client', 'Do it here: Acme Roofing: review the reply drafts'])
    expect(w.minted().at(-1)?.args.prompt).toContain('and 1 client message(s) arrived since')
    // Acme's first (superseded by the newer one) and Bolt's (Bolt has nothing waiting in that feed) are withdrawn
    expect(w.dismissed().sort()).toEqual([chipId(2), chipId(3)])
    expect(w.prompts).toEqual([])
  })

  test('a package a teammate picked up on my client: the thread, the pane, the note and the chip all say who has the drafts', async ($, on) => {
    const w = world(on, { feed: feed({ drafts: [picked(BOLT, 'Bolt Staffing (Sam)', 'J.Smith@example.com')] }), store: { 'mm.links': { [BOLT]: SELF } } })
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    // (u) not this person's to act on: the thread is named with who has the drafts, and is not pinned
    expect(w.threads.get(SELF)).toMatchObject({ title: WITH_TITLE, pinned: false })
    expect(w.appended.length).toBe(1)
    expect(w.appended[0]).toContain(
      `[Massmarket bridge, no reply needed] Bolt Staffing (Sam): ${WITH_TITLE}. 2 client messages waiting on our reply and 0 committed tasks due; J Smith picked up the reply drafts for this client (package aaaaaaaa) and has 1 draft not sent yet. Do not write a second reply: ask J Smith. Nothing has been sent.`,
    )
    expect(w.appended[0]).not.toContain('no reply drafts are prepared yet')
    // the package is not this person's to open: no pickup view is asked for, and the pane says who to ask
    expect(w.fetched.filter(u => u.includes('/reply-package'))).toEqual([])
    const shown = await viewText($, 'Bolt Staffing')
    expect(shown).toContain('### Waiting on our reply')
    expect(shown.split('\n').at(-1)).toBe('_J Smith picked up the reply drafts for this client (Mon 10 AM) and has 1 draft not sent yet. Ask J Smith before writing a second reply._')
    expect(shown).not.toContain('No reply drafts are prepared yet')

    const ui = await pane($)
    // (u) its row is under `With a teammate`, closed until opened: who to ask, and no action on it
    await ui.press({ key: 'mm-fold:teammate' })
    // (0.7.5) who has the drafts is in its one line, then the sentence
    expect(await lines(ui)).toContain('2. 🟡 Bolt Staffing · reply · 2 new · with J Smith')
    expect(await lines(ui)).toContain('J Smith picked up the reply drafts for this client (Mon 10 AM) and has 1 draft not sent yet. Ask J Smith before writing a second reply.')
    expect(await buttonsOf(ui, BOLT)).toEqual(['Drafts'])
    // (a new thread for it is the typed command)
    await mm($, 'start bolt staffing')
    await ui.unmount()
    // (the timer's own chip for Cedar, the client with no thread, came first: R4)
    expect(w.acted()).toEqual([
      CEDAR_AUTO_CHIP,
      {
        server: 'ccd_session', tool: 'spawn_task',
        args: {
          title: 'Bolt Staffing: reply drafts are with J Smith',
          tldr: 'Bolt Staffing needs you: Bolt Staffing · reply due tomorrow 9 AM · 2 new · with J Smith. Start this to open a thread for that client with the drafts or the messages waiting.',
          // (the client has a thread, this one, so the new thread is asked to look at how it ended)
          prompt: stepped(`[mm-link ${BOLT}] Bolt Staffing (Sam) (OW project ${BOLT}): J Smith picked up the reply drafts (package aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee) and has 1 not sent yet. Load the client's project skill first, then show me what the client sent and what is due, and wait for me. Do not run prep and do not draft a second reply. Send nothing without my go.\n\n${HANDOVER('Morning hub', SELF, 'Bolt Staffing (Sam)', 'Before showing me what is due')}`),
        },
      },
    ])
    expect(w.prompts).toEqual([])
  })

  test('on upgrade: a queue the last version stored reads as it did, and a thread that already has its note gets no second one', LONG, async ($, on) => {
    /** The Acme item as 0.4.0 wrote it to the store: no `open` on it. */
    const stored = {
      projectId: ACME, projectName: 'Acme Roofing Pat', client: 'Acme Roofing', dueAt: NOW + 21 * HOUR, kind: 'ready', messages: 0, tasks: 0,
      packageId: PKG, coversThrough: ago(3), flagged: false, mail: [], taskTitles: [],
    }
    const last = { at: NOW, member: ME, items: [stored], pinned: 1, recs: {}, projects: [ACME] }
    // synced a moment ago by the last version: this thread's first tick reads that queue as it is
    const w = world(on, { store: { 'mm.links': { [ACME]: SELF }, 'mm.last': last } })
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    // (0.7.19) the sync on record is an older bridge's (no version) and this thread takes the free lease: it syncs at
    // once, where until 0.7.18 it waited for the sync to be due, so its one note carries that sync's word on when the
    // thread updates itself (the stored queue had no recommendation to give it)
    expect(w.fetched.filter(u => u.includes('/closeout')).length).toBe(1)
    expect(w.appended.length).toBe(1)
    expect(w.appended[0]).toContain(
      `[Massmarket bridge, no reply needed] Acme Roofing Pat: ${ACME_TITLE}. Reply package ${PKG} is prepared; the one-package page is in the side pane. When the person asks to act on it, follow client-reply-prep §9 with --package ${PKG}. This thread updates itself at about 11:10 AM. Nothing has been sent.`,
    )
    expect(await viewText($, 'Acme Roofing')).toBe('## Acme Roofing\n\n1. What the client sent')
    // the note the last version left is recorded under the same key this version works out: no repeat, before or after a sync
    expect(w.stored['mm.noted']).toEqual({ [SELF]: `pkg:${PKG}:${ago(3)}` })
    for (let i = 0; i < 12; i++) await w.clock.advance(60_000)
    expect(w.fetched.filter(u => u.includes('/closeout')).length).toBeGreaterThan(0)
    expect(w.appended.length).toBe(1)
  })
})

describe('(m)(n)(o) a package the caller holds: its thread links itself, is named, pinned and ticked like any other', () => {
  /** The founder picked up Acme's package. Acme's owner on record is a teammate, and one of the founder's sessions declared Acme. */
  const founderHolds = (on: On, over: Record<string, unknown> = {}, more: WorldOptions = {}) =>
    world(on, {
      feed: { member: FOUNDER, role: 'founder', drafts: [packageFor(ACME, 'Acme Roofing — Pat', { ...heldBy(FOUNDER), project_owner_email: TEAMMATE_B, ...over })], mail: [], tickets: {}, threads: [declared(ACME, 'cli-acme', 30)] },
      threads: [thread('local_a', 'Roof quote', 30), thread('local_x', 'Unrelated notes', 5)],
      store: { 'mm.threads': PAIRS },
      ...more,
    })
  const nothingLeft = { member: FOUNDER, role: 'founder', drafts: [], mail: [], tickets: {}, threads: [declared(ACME, 'cli-acme', 30)] }

  test('the client is on the caller\'s list whoever owns it, and the thread that declared it links itself, is named and pinned', async ($, on) => {
    const w = founderHolds(on)
    expect(await mm($, '')).toBe('1 client need you; 1 thread pinned. The list is in the side pane.')
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_a' })
    expect(w.stored['mm.auto']).toEqual({ [ACME]: { sid: 'local_a', miss: 0, made: expect.any(Number) } })
    expect(w.threads.get('local_a')).toMatchObject({ title: '🟡 21h left · Acme Roofing · your draft', pinned: true })
    expect((w.stored['mm.pins'] as Record<string, unknown>).local_a).toEqual(ourPin(ACME, 'Acme Roofing'))
    // nothing was sent or started by it
    expect(w.acted()).toEqual([])
    expect(w.prompts).toEqual([])
  })

  test('(o) one draft not sent: not clear. Every draft sent or discarded: the tick, and our pin comes off', async ($, on) => {
    const w = founderHolds(on)
    await mm($, '')
    // a draft that failed, or is being sent, is still a draft not sent: no draft ready, one unsent
    w.setFeed({ ...nothingLeft, drafts: [packageFor(ACME, 'Acme Roofing — Pat', { ...heldBy(FOUNDER, { drafts_ready: 0, drafts_unsent: 1 }), project_owner_email: TEAMMATE_B })] })
    await mm($, '')
    expect(w.threads.get('local_a')).toMatchObject({ title: '🟡 21h left · Acme Roofing · your draft', pinned: true })
    // the last one is sent: the feed lists the package no more
    w.setFeed(nothingLeft)
    expect(await mm($, '')).toBe('Nothing needs you right now.')
    expect(w.threads.get('local_a')).toMatchObject({ title: '✓ Acme Roofing · clear 11 AM', pinned: false })
    expect((w.stored['mm.pins'] as Record<string, unknown>).local_a).toBeUndefined()
  })

  test('(o) a held row with no draft left to send is clear too', async ($, on) => {
    const w = founderHolds(on)
    await mm($, '')
    w.setFeed({ ...nothingLeft, drafts: [packageFor(ACME, 'Acme Roofing — Pat', { ...heldBy(FOUNDER, { drafts_ready: 0, drafts_unsent: 0 }), project_owner_email: TEAMMATE_B })] })
    await mm($, '')
    expect(w.threads.get('local_a')).toMatchObject({ title: '✓ Acme Roofing · clear 11 AM', pinned: false })
  })

  // R14 (Rob, 2026-10-13: "Even if I manually pinned something, it should still unpin when it's cleared")
  test('R14: a thread the person had pinned is unpinned too once its client is clear', async ($, on) => {
    const w = founderHolds(on, {}, { threads: [thread('local_a', 'Roof quote', 30, { pinned: true }), thread('local_x', 'Unrelated notes', 5)] })
    await mm($, '')
    expect((w.stored['mm.pins'] as Record<string, { byUs: boolean }>).local_a?.byUs).toBe(false)
    w.setFeed(nothingLeft)
    await mm($, '')
    expect(w.threads.get('local_a')).toMatchObject({ title: '✓ Acme Roofing · clear 11 AM', pinned: false })
    expect(w.writes().filter(c => c.startsWith('set_pinned'))).toEqual(['set_pinned | local_a | false'])
  })

  test('R1, no cap: nine held packages due within 24 business hours, nine threads pinned', async ($, on) => {
    const ids = Array.from({ length: 9 }, (_, i) => `${String(i + 1).repeat(8)}-0000-4000-8000-000000000000`)
    const w = world(on, {
      feed: {
        member: FOUNDER, role: 'founder', mail: [], tickets: {},
        drafts: ids.map((id, i) => packageFor(id, `Client ${i + 1}`, { package_id: id.replace(/-0000-/, '-1111-'), ...heldBy(FOUNDER), project_owner_email: TEAMMATE_B, covers_through: ago(3 + i) })),
        threads: ids.map((id, i) => declared(id, `cli-${i + 1}`, 30)),
      },
      threads: ids.map((_, i) => thread(`local_${i + 1}`, `Thread ${i + 1}`, 30)),
      store: { 'mm.threads': Object.fromEntries(ids.map((_, i) => [`cli-${i + 1}`, { app: `local_${i + 1}`, at: NOW }])) },
    })
    expect(await mm($, '')).toBe('9 clients need you; 9 threads pinned. The list is in the side pane.')
    expect([...w.threads.values()].filter(t => t.pinned).length).toBe(9)
  })
})

describe('(p) a reply draft is sent or discarded in a thread: one sync follows, without waiting for the five-minute tick', () => {
  const SENT = `node ~/.claude/skills/team-api-gateway/scripts/mm-api.mjs ext POST /reply-draft/sent --body '{"draft_id":"d1","sent_ref":"gmail:abc","final_body":"BODY-DO-NOT-KEEP"}'`
  const DISCARD = 'node ~/.claude/skills/team-api-gateway/scripts/mm-api.mjs ext POST /reply-draft/discard --body \'{"draft_id":"d2","reason":"read, nothing to confirm"}\''
  const bash = ($: Engine, command: string) => $.tool.call({ tool: 'Bash', command } as never) as Promise<{ result?: unknown; deny?: string; isError?: boolean }>
  /** Another thread polls: this one's timer never syncs. */
  const notThePoller = { 'mm.lease': { owner: 'another-session', until: NOW + 24 * HOUR, version: VERSION } }

  // R6 (0.5.2, Rob 2026-10-13): the feed is read again at once after a route call that can close something
  test('a second after the call, one sync, in the thread it was made in; the command and its answer pass through untouched', async ($, on) => {
    const w = world(on, { store: notThePoller })
    await tickOnce($, w)
    expect(closeouts(w)).toBe(0)
    const answer = await bash($, SENT)
    // the tool ran the command as it was given, and its answer came back as it was
    expect(w.shell).toEqual([SENT])
    expect(answer).toMatchObject({ result: { stdout: SHELL_OUT, stderr: '', interrupted: false } })
    // not yet: the request is in the store, for the thread that polls
    expect(closeouts(w)).toBe(0)
    expect(w.stored['mm.ask']).toBe(NOW + 4_000)
    await w.clock.advance(999)
    expect(closeouts(w)).toBe(0)
    await w.clock.advance(1)
    expect(closeouts(w)).toBe(1)
    expect((w.stored['mm.last'] as { at: number }).at).toBe(NOW + 5_000)
    // and no more than that one
    for (let i = 0; i < 4; i++) await w.clock.advance(60_000)
    expect(closeouts(w)).toBe(1)
    // it sent nothing and started nothing
    expect(sends(w)).toEqual([])
    expect(w.prompts).toEqual([])
  })

  test('three drafts sent and discarded within the same second: one sync, a second after the last', async ($, on) => {
    const w = world(on, { store: notThePoller })
    await tickOnce($, w)
    await bash($, SENT)
    await w.clock.advance(600)
    await bash($, DISCARD)
    await w.clock.advance(600)
    await bash($, SENT)
    await w.clock.advance(999)
    expect(closeouts(w)).toBe(0)
    await w.clock.advance(1)
    expect(closeouts(w)).toBe(1)
    expect(w.shell.length).toBe(3)
  })

  test('⛔ nothing of the command or of its output is read further or kept: not in the store, a file, a note, a toast or a request', async ($, on) => {
    const w = world(on, { store: notThePoller })
    await tickOnce($, w)
    await bash($, SENT)
    await w.clock.advance(15_000)
    const kept = JSON.stringify([w.stored, w.written, w.appended, w.toasts, w.fetched, w.calls, w.prompts])
    for (const mark of ['BODY-DO-NOT-KEEP', SHELL_OUT, 'reply-draft', 'gmail:abc', 'd1']) expect(kept.includes(mark), mark).toBe(false)
  })

  for (const [name, more, command] of [
    ['the call failed', { bash: 'error' }, SENT],
    ['the call was refused before it ran', { bash: 'deny' }, SENT],
    ['another reply-draft route (revise)', {}, SENT.replace('/reply-draft/sent', '/reply-draft/revise')],
    ['a read of the same path', {}, SENT.replace('ext POST', 'ext GET')],
    ['a command that only talks about it', {}, 'git commit -m "the draft was sent and one was discarded"'],
  ] as Array<[string, WorldOptions, string]>) {
    test(`${name}: no request and no sync, and the command's own answer is what comes back`, async ($, on) => {
      const w = world(on, { store: notThePoller, ...more })
      await tickOnce($, w)
      const answer = await bash($, command)
      if (more.bash === 'deny') expect(answer).toMatchObject({ deny: 'not allowed here' })
      else expect(answer).toMatchObject({ result: { stdout: SHELL_OUT }, ...(more.bash === 'error' ? { isError: true } : {}) })
      await w.clock.advance(30_000)
      expect(closeouts(w)).toBe(0)
      expect(w.stored['mm.ask']).toBeUndefined()
    })
  }

  test('the thread that polls picks the request up on its next tick, though its last sync is seconds old', async ($, on) => {
    const w = world(on)
    await tickOnce($, w)
    expect(closeouts(w)).toBe(1)
    // a terminal session, or another thread, left a request since
    w.stored['mm.ask'] = NOW + 30_000
    await w.clock.advance(60_000)
    expect(closeouts(w)).toBe(2)
    // one request is one sync
    await w.clock.advance(60_000)
    await w.clock.advance(60_000)
    expect(closeouts(w)).toBe(2)
  })

  test('in a terminal session the request is left for the poller, and nothing is synced there', async ($, on) => {
    const w = world(on, { terminal: true })
    await bash($, SENT)
    expect(w.stored['mm.ask']).toBe(NOW)
    await w.clock.advance(30_000)
    expect(closeouts(w)).toBe(0)
    expect(w.stored['mm.last']).toBeUndefined()
  })

  test('a sync newer than the request is already on record (the poller got there first): no second one', async ($, on) => {
    const w = world(on, { store: notThePoller })
    await tickOnce($, w)
    await bash($, SENT)
    // the poller's own sync, in another thread, before this one's second is up
    w.stored['mm.last'] = { at: NOW + 4_500, member: ME, items: [], pinned: 0, recs: {} }
    await w.clock.advance(20_000)
    expect(closeouts(w)).toBe(0)
  })

  test('while the bridge is paused the call syncs nothing; the request waits for resume', async ($, on) => {
    const w = world(on)
    await tickOnce($, w)
    await mm($, 'pause')
    const before = closeouts(w)
    await w.clock.advance(1_000)
    await bash($, SENT)
    for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
    expect(closeouts(w)).toBe(before)
    await mm($, 'resume')
    await w.clock.advance(60_000)
    expect(closeouts(w)).toBe(before + 1)
  })
})

describe('(r) for the founder: a package that waits for his OK', () => {
  const flaggedWorld = (on: On, over: Record<string, unknown> = {}, more: WorldOptions = {}) =>
    world(on, { feed: { member: FOUNDER, role: 'founder', drafts: [packageFor(ACME, 'Acme Roofing — Pat', { flagged_for_rob: true, project_owner_email: TEAMMATE_B, ...over })], mail: [], tickets: {} }, ...more })
  /** Tuesday 9 AM: an hour past the reply time of a package covering Monday 8 AM. */
  const PAST_DUE = 22 * HOUR
  /** (0.7.23) An open ask of the founder's about `projectId` from `asker`: the signal that hands him a teammate's flagged package. */
  const askOf = (asker: string, projectId = ACME, projectName = 'Acme Roofing — Pat'): FeedAsk => ({
    ask_id: '5c1e2f3a-8b4d-4e6f-9a0b-000000000722', project_id: projectId, project_name: projectName, internal: false, asker_name: 'A teammate', asker_email: asker,
    asked_email: FOUNDER, asked_at: ago(1), due_at: new Date(NOW + 47 * HOUR).toISOString(), snippet: 'Can you OK the reply?', has_draft: false, draft_sha256: null,
  })

  test('R2: a teammate sends it, so it is theirs to decide until its reply is due; (0.7.27) he sees it on the 9 AM image: nothing on his page, no pin and no chip', async ($, on) => {
    const w = flaggedWorld(on)
    expect(await mm($, '')).toBe('Nothing needs you right now.')
    const ui = await pane($)
    expect((await lines(ui))[0]).toBe('Nothing needs you right now.')
    // (0.7.5 to 0.7.26: under With a teammate, `🟡 Acme Roofing · may need your OK · Builder B decides · with Builder B`, Drafts alone)
    expect((await buttons(ui)).filter(b => b[0].startsWith('mm-fold:'))).toEqual([])
    expect((await lines(ui)).some(l => l.includes('Acme Roofing'))).toBe(false)
    await ui.unmount()
    // the sync still knows whose it is
    expect((w.stored['mm.last'] as { teammate?: Array<{ theirs?: string }> }).teammate?.[0]?.theirs).toBe('Builder B')
    expect(w.acted()).toEqual([])
  })

  // ⛔ (0.7.23, Rob 11-05: "I thought we made it so that when a teammate's holding it, but it's late, it shows up on the
  // morning meeting post instead of pinned on my side panel.") Until 0.7.21, once its reply was due, it moved up to his list
  // (`1 client need you`, its row `1. 🔴 Acme Roofing · your OK · 1h late, due 8 AM · no thread`, `Builder B sends`) and
  // pinned his thread. Now it stays Builder B's: Team · late lists it, and it is his only once Builder B asks him.
  test('R2, (0.7.23) once its reply is due: still Builder B\'s; never his row, pin or chip, and (0.7.27) he sees it on the 9 AM image, not under Team · late', async ($, on) => {
    const w = flaggedWorld(on)
    await w.clock.advance(PAST_DUE)
    expect(await mm($, '')).toBe('Nothing needs you right now.')
    const ui = await pane($)
    expect((await buttons(ui)).filter(b => b[0].startsWith('mm-fold:'))).toEqual([])
    const all = await lines(ui)
    expect(all.some(l => l.includes('needs your OK') || l.includes('your OK ·') || l.includes('Team · late'))).toBe(false)
    expect(await buttonsOf(ui, ACME)).toEqual([])
    await ui.unmount()
    expect(String(w.statuses.at(-1) ?? '')).toMatch(/^MM: clear(  |$)/)
    // /mm status keeps its count
    expect(await mm($, 'status')).toContain('late with the team: 1 (Builder B 1)')
    for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
    expect(chipTitles(w)).toEqual([])
    expect(w.acted()).toEqual([])
  })

  test('R2, (0.7.23) late, and Builder B asks him about the client: his then, as the `ok` kind always was: who sends it, and Start makes its chip', async ($, on) => {
    const w = flaggedWorld(on, {}, {})
    w.setFeed({ member: FOUNDER, role: 'founder', drafts: [packageFor(ACME, 'Acme Roofing — Pat', { flagged_for_rob: true, project_owner_email: TEAMMATE_B })], mail: [], tickets: {}, asks: [askOf(TEAMMATE_B)] })
    await w.clock.advance(PAST_DUE)
    expect(await mm($, '')).toBe('1 client need you; 0 threads pinned. The list is in the side pane.')
    const ui = await pane($)
    // as before 0.7.23, with Builder B's ask beside it
    // (0.7.73) its head says who sends it, then its line of pace, and its detail
    expect((await lines(ui)).slice(0, 4)).toEqual([
      'Needs you (1)',
      '1. Acme Roofing: give your OK on the reply to Acme Roofing (Builder B sends it)',
      '🔴 1h late · 1h late, due 8 AM · needs a pin: no thread · late on a client date · waits on your OK',
      'Builder B sends · 1 internal ask',
    ])
    expect((await buttons(ui)).some(b => b[0] === 'mm-fold:team')).toBe(false)
    expect(await buttonsOf(ui, ACME)).toEqual(['Start thread'])
    await ui.press({ key: `start:${ACME}` })
    await ui.unmount()
    expect(w.acted().map(c => c.tool)).toEqual(['spawn_task'])
    expect(String(w.acted()[0]?.args.prompt)).toContain('reply package aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee is flagged for my OK, and Builder B sends it.')
    expect(String(w.acted()[0]?.args.prompt)).toContain('Do not pick the package up and do not draft a second reply. Send nothing without my go.')
    // an ask from anyone else is not Builder B asking: still Builder B's
    w.setFeed({ member: FOUNDER, role: 'founder', drafts: [packageFor(ACME, 'Acme Roofing — Pat', { flagged_for_rob: true, project_owner_email: TEAMMATE_B })], mail: [], tickets: {}, asks: [askOf('builder-c@example.com')] })
    const other = await mm($, '')
    // ⛔ (0.7.81, Rob 2026-11-25) Needs you is what should be pinned: Builder C's ask is due in 47 hours, so it is on the Coming up
    // line, not under Needs you (until 0.7.81: '1 client need you; 0 threads pinned. ...')
    expect(other).toBe('Nothing needs you right now.')
    const again = await pane($)
    expect((await lines(again)).some(l => /needs your OK|· your OK ·/.test(l))).toBe(false)
    expect((await lines(again)).some(l => l.startsWith('Coming up, not pinned yet: Acme Roofing · due '))).toBe(true)
    // (0.7.27) on the 9 AM image, not on his page
    expect((await buttons(again)).some(b => b[0] === 'mm-fold:team')).toBe(false)
    await again.unmount()
  })

  for (const flagged of [true, false]) {
    test(`R1: a stale one a teammate sends is not his (${flagged ? 'flagged' : 'not flagged'}); one with no owner and no holder is still his (R3)`, async ($, on) => {
      const stale = packageFor(ACME, 'Acme Roofing — Pat', { flagged_for_rob: flagged, project_owner_email: TEAMMATE_B, status: 'stale' })
      const nobodys = packageFor(BOLT, 'Bolt Staffing (Sam)', { package_id: 'bbbbbbbb-bbbb-4ccc-8ddd-eeeeeeeeeeee', flagged_for_rob: true, project_owner_email: null, covers_through: ago(2) })
      const w = world(on, { feed: { member: FOUNDER, role: 'founder', mail: [], tickets: {}, drafts: [stale, nobodys] } })
      await mm($, '')
      const ui = await pane($)
      const all = await lines(ui)
      // only Bolt's, his to act on, with its one action; Acme's stale package is listed nowhere
      expect(all[0]).toBe('Needs you (1)')
      // (0.7.73) its head and its line of pace (no thread yet); the old one-line title with `flagged` is gone
      expect(all).toContain("1. Bolt Staffing: approve Bolt Staffing's reply package")
      expect(await meta(ui, "Bolt Staffing: approve Bolt Staffing's reply package")).toBe('🟢 on pace · due Tue 9 AM · needs a pin: no thread · due within 24 business hours · reply ready for your go')
      expect(all.some(l => l.includes('Acme Roofing'))).toBe(false)
      expect((await buttons(ui)).filter(b => b[0].startsWith('mm-fold:'))).toEqual([])
      expect(await buttonsOf(ui, BOLT)).toEqual(['Start thread'])
      await ui.unmount()
      expect(w.acted()).toEqual([])
    })
  }

  test('the holder counts (Opus, 10-13): a flagged package a teammate picked up on a client with no owner is theirs to decide, (0.7.23) its reply due or late, until the holder asks him', async ($, on) => {
    const w = world(on, {
      feed: {
        member: FOUNDER, role: 'founder', mail: [], tickets: {},
        drafts: [packageFor(BOLT, 'Bolt Staffing (Sam)', { flagged_for_rob: true, project_owner_email: null, ...heldBy('J.Smith@example.com'), covers_through: ago(2) })],
      },
    })
    expect(await mm($, '')).toBe('Nothing needs you right now.')
    const ui = await pane($)
    // (0.7.27) his page shows none of it (0.7.5 to 0.7.26: under With a teammate, with who has it)
    expect((await buttons(ui)).filter(b => b[0].startsWith('mm-fold:'))).toEqual([])
    await ui.unmount()
    expect((w.stored['mm.last'] as { teammate?: Array<{ open?: { by?: string } }> }).teammate?.[0]?.open?.by).toBe('J Smith')
    // ⛔ (0.7.23) past its reply time it is still J Smith's (until 0.7.21 his then, `1. 🔴 Bolt Staffing · your OK · … ·
    // with J Smith · no thread`, `nobody on record sends`). (Its reply is due Tuesday 9 AM.) (0.7.27) Not under Team · late.
    await w.clock.advance(PAST_DUE + HOUR)
    expect(await mm($, '')).toBe('Nothing needs you right now.')
    const late = await pane($)
    expect((await buttons(late)).filter(b => b[0].startsWith('mm-fold:'))).toEqual([])
    await late.unmount()
    expect(await mm($, 'status')).toContain('late with the team: 1 (J Smith 1)')
    // J Smith asks him about Bolt: his then: who has the drafts in its one line, who sends it (nobody on record) on its second
    const drafts = [packageFor(BOLT, 'Bolt Staffing (Sam)', { flagged_for_rob: true, project_owner_email: null, ...heldBy('J.Smith@example.com'), covers_through: ago(2) })]
    w.setFeed({ member: FOUNDER, role: 'founder', mail: [], tickets: {}, drafts, asks: [askOf('j.smith@example.com', BOLT, 'Bolt Staffing (Sam)')] })
    expect(await mm($, '')).toBe('1 client need you; 0 threads pinned. The list is in the side pane.')
    const later = await pane($)
    // (0.7.73) its head says it waits on his OK, its line of pace says no thread, and its detail says nobody on record sends
    const row = (await lines(later)).find(l => l.startsWith('1. Bolt Staffing: '))
    expect(row).toMatch(/your OK/)
    expect(await meta(later, String(row))).toMatch(/needs a pin: no thread/)
    expect(await under(later, String(row))).toContain('nobody on record sends')
    await later.unmount()
    expect(w.acted()).toEqual([])
  })

  test('R1: with a client message waiting after its drafts, the client is on the teammate list, like any reply a teammate holds; (0.7.27) not on his page', async ($, on) => {
    const w = world(on, {
      feed: {
        member: FOUNDER, role: 'founder', tickets: {},
        drafts: [packageFor(ACME, 'Acme Roofing — Pat', { flagged_for_rob: true, project_owner_email: TEAMMATE_B, status: 'stale' })],
        mail: [mailFor(ACME, 'Acme Roofing — Pat', 1, { project_owner_email: TEAMMATE_B })],
      },
    })
    expect(await mm($, '')).toBe('Nothing needs you right now.')
    const ui = await pane($)
    expect((await buttons(ui)).filter(b => b[0].startsWith('mm-fold:'))).toEqual([])
    expect((await lines(ui)).some(l => l.includes('Acme Roofing'))).toBe(false)
    await ui.unmount()
    expect((w.stored['mm.last'] as { teammate?: Array<{ theirs?: string }> }).teammate?.[0]?.theirs).toBe('Builder B')
    expect(w.acted()).toEqual([])
  })

  test('its linked thread is named for who has it and never pinned, (0.7.23) late too; a pin 0.7.21 put on it comes off and the thread is renamed', async ($, on) => {
    const w = flaggedWorld(on, {}, { threads: [thread('local_a', 'Roof quote', 30)], store: { 'mm.links': { [ACME]: 'local_a' } } })
    expect(await mm($, '')).toBe('Nothing needs you right now.')
    const THEIRS = '🟡 with Builder B · Acme Roofing · may need your OK · Builder B decides'
    expect(w.threads.get('local_a')).toMatchObject({ title: THEIRS, pinned: false })
    await w.clock.advance(PAST_DUE)
    // ⛔ (0.7.23) until 0.7.21 `1 client need you; 1 thread pinned`, the thread `🔴 1h late, due 8 AM · Acme Roofing · needs your OK`, pinned
    expect(await mm($, '')).toBe('Nothing needs you right now.')
    expect(w.threads.get('local_a')).toMatchObject({ title: THEIRS, pinned: false })
    expect(w.writes().filter(c => c.startsWith('set_pinned | local_a '))).toEqual([])
  })

  test('(0.7.23) a pin 0.7.21 put on the thread of a late package Builder B sends comes off on the next pass, and the thread is named for whose it is', async ($, on) => {
    const w = flaggedWorld(on, {}, {
      threads: [thread('local_a', '🔴 1h late, due 8 AM · Acme Roofing · needs your OK', 30, { pinned: true })],
      store: { 'mm.links': { [ACME]: 'local_a' }, 'mm.pins': { local_a: ourPin(ACME, 'Acme Roofing') } },
    })
    await w.clock.advance(PAST_DUE)
    expect(await mm($, '')).toBe('Nothing needs you right now.')
    expect(w.threads.get('local_a')).toMatchObject({ title: '🟡 with Builder B · Acme Roofing · may need your OK · Builder B decides', pinned: false })
    expect(w.writes().filter(c => c.startsWith('set_pinned | local_a '))).toEqual(['set_pinned | local_a | false'])
    expect((w.stored['mm.pins'] as Record<string, { byUs: boolean }>).local_a?.byUs).toBe(false)
    expect((w.stored['mm.last'] as { pinned: number }).pinned).toBe(0)
    // and it is not on the pin report as something that should be pinned: nothing about it is his
    expect(w.pinPosts).toHaveLength(1)
    expect((w.pinPosts[0]?.body as PinReport).items.map(i => i.project_id)).not.toContain(ACME)
  })

  test('a builder with the same feed sees no such row', async ($, on) => {
    world(on, { feed: { member: ME, role: 'builder', drafts: [packageFor(ACME, 'Acme Roofing — Pat', { flagged_for_rob: true, project_owner_email: TEAMMATE_B })], mail: [], tickets: {} } })
    expect(await mm($, '')).toBe('Nothing needs you right now.')
  })
})
