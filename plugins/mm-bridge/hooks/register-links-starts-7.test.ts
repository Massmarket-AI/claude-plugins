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

describe('0.5.25: Start puts the person\'s own words in the prompt box (Rob, 10-22: "Maybe clicking the button just types \'start missing threads\' into the command line"); the model starts the thread on them', () => {
  test('Start (start_session alone): "Start Cedar Dental\'s thread" in the prompt box, and what to do; no call to start_session, no chip or card, nothing linked; pressed again, not written twice', async ($, on) => {
    const w = world(on, { tools: 'start' })
    await mm($, '')
    const ui = await pane($)
    await ui.press({ key: `start:${CEDAR}` })
    expect(starts(w)).toEqual([])
    expect(w.minted()).toEqual([])
    expect(w.fills).toEqual([startOf('Cedar Dental')])
    expect(w.box.text).toBe(startOf('Cedar Dental'))
    expect(w.toasts.at(-1)).toBe(filledOne('Cedar Dental'))
    expect(await lines(ui)).toContain(filledOne('Cedar Dental'))
    expect(w.stored['mm.chips']).toBeUndefined()
    expect((w.stored['mm.links'] as Record<string, string> | undefined)?.[CEDAR]).toBeUndefined()
    await ui.press({ key: `start:${CEDAR}` })
    expect(w.fills).toEqual([startOf('Cedar Dental')])
    expect(w.toasts.at(-1)).toBe(filledOne('Cedar Dental'))
    expect(starts(w)).toEqual([])
    await ui.unmount()
  })

  test('⛔ a draft of the person\'s in the prompt box is never written over: the press says what to send', async ($, on) => {
    const w = world(on, { tools: 'start', box: 'half a thought about Bolt' })
    await mm($, '')
    const ui = await pane($)
    await ui.press({ key: `start:${CEDAR}` })
    await ui.unmount()
    expect(w.fills).toEqual([])
    expect(w.box.text).toBe('half a thought about Bolt')
    expect(w.toasts.at(-1)).toBe(`Your prompt box has a draft, so it was left as it is. Send "${startOf('Cedar Dental')}" when you are ready: Claude starts the thread, and the app asks you to allow it.`)
    expect(starts(w)).toEqual([])
  })

  test('a session whose prompt box takes nothing: the press says what to type', async ($, on) => {
    const w = world(on, { tools: 'start', box: null })
    await mm($, '')
    const ui = await pane($)
    await ui.press({ key: `start:${CEDAR}` })
    await ui.unmount()
    expect(w.toasts.at(-1)).toBe(`Type "${startOf('Cedar Dental')}" and send it: Claude starts the thread, and the app asks you to allow it.`)
    expect(starts(w)).toEqual([])
  })

  test('both tools: the words too (the app gives start_session); spawn_task alone (the app before 10-14): today\'s chip', async ($, on) => {
    const w = world(on, { tools: 'both' })
    await mm($, '')
    const ui = await pane($)
    await ui.press({ key: `start:${CEDAR}` })
    expect(starts(w)).toEqual([])
    expect(w.minted()).toEqual([])
    expect(w.fills).toEqual([startOf('Cedar Dental')])
    await ui.unmount()
  })

  test('spawn_task alone (the app before 10-14): today\'s chip, and the prompt box is left alone', async ($, on) => {
    const w = world(on, { tools: 'spawn' })
    await mm($, '')
    const ui = await pane($)
    await ui.press({ key: `start:${CEDAR}` })
    expect(starts(w)).toEqual([])
    expect(w.minted().length).toBe(1)
    expect(w.fills).toEqual([])
    expect(w.toasts.at(-1)).toBe('A chip for Cedar Dental is ready here: click Start on it.')
    await ui.unmount()
  })

  test('a typed /mm start <client>, and /mm start all, the same way; Claude through the tool cannot', async ($, on) => {
    const w = world(on, { tools: 'start' })
    expect(await mm($, 'start cedar dental')).toBe(filledOne('Cedar Dental'))
    expect(w.fills).toEqual([startOf('Cedar Dental')])
    // (the box as the person left it after sending)
    w.box.text = ''
    expect(await mm($, 'start all')).toBe(FILLED_ALL)
    expect(w.fills).toEqual([startOf('Cedar Dental'), START_ALL])
    expect(await tool($, 'start cedar dental')).toBe(ONLY_START)
    expect(await tool($, 'start all')).toBe(ONLY_START)
    expect(w.fills.length).toBe(2)
    expect(starts(w)).toEqual([])
  })

  test('a listing that names neither: spawn_task first, and its "no connected MCP tool" answer turns Start to the words', async ($, on) => {
    const w = world(on, { tools: 'start', toolsUnlisted: true })
    await mm($, '')
    const ui = await pane($)
    await ui.press({ key: `start:${CEDAR}` })
    expect(w.toasts.at(-1)).toBe(filledOne('Cedar Dental'))
    expect(w.fills).toEqual([startOf('Cedar Dental')])
    expect(starts(w)).toEqual([])
    // the next press knows: no chip asked for at all
    w.box.text = ''
    const spawnsBefore = w.calls.filter(c => c.tool === 'spawn_task').length
    await ui.press({ key: `start:${BOLT}` })
    expect(w.calls.filter(c => c.tool === 'spawn_task').length).toBe(spawnsBefore)
    expect(w.fills.at(-1)).toBe(startOf('Bolt Staffing'))
    await ui.unmount()
  })

  test('(0.7.34) a card on record: the person\'s stands for the client\'s one chip; one made by itself for something older is withdrawn and a new one goes up; nothing is ever started', async ($, on) => {
    const card = (taskId: string, pid: string, auto: boolean) => ({ projectId: pid, signature: `sig of ${pid}`, taskId, threadId: SELF, at: NOW - 60_000, prompt: `[mm-link ${pid}] a kickoff`, ...(auto ? { auto: true, gen: 4, need: 'start' } : {}) })
    const w = world(on, { tools: 'start', store: { 'mm.chips': [card('task_p0000001', CEDAR, false), card('task_p0000002', BOLT, true)] } })
    await tickOnce($, w)
    await w.clock.advance(15_000)
    expect(w.dismissed()).toEqual(['task_p0000002'])
    for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
    expect(starts(w)).toEqual([])
    expect(w.minted()).toEqual([])
    const made = sessionCalls(w).map(c => String(c.args.prompt).slice(9, 45))
    expect(made.sort()).toEqual([ACME, BOLT].sort())
  })
})

describe('0.7.28: a sync that fails stops neither Start missing threads nor the mm tool (2026-11-06: the words never reached the prompt box, and `queue` and `kickoffs` answered "no tool.call hook answered")', () => {
  const FAILED = 'Error: ccd_sidebar.set_pinned: refused'
  /** A sync that worked, then the sync on record marked failed and every sync after it failing. */
  const failingAfterASync = async ($: Engine, on: On) => {
    let down = false
    const w = world(on, { tools: 'start', feedStatus: () => (down ? 503 : 200) })
    await mm($, '')
    down = true
    w.stored['mm.last'] = { ...(w.stored['mm.last'] as object), error: FAILED }
    return w
  }

  test('(b) Start missing threads with the sync on record failed and the sync it runs failing: the words still go in the prompt box, from the stored list', async ($, on) => {
    const w = await failingAfterASync($, on)
    const band = await bandOf($)
    await band.press({ key: 'mm-start-missing' })
    await band.unmount()
    expect(w.fills).toEqual([START_ALL])
    expect(w.box.text).toBe(START_ALL)
    expect(w.toasts.at(-1)).toBe(FILLED_ALL)
    expect(starts(w)).toEqual([])
  })

  test('Start missing threads with no list at all: nothing to go on, and the press says why', async ($, on) => {
    const w = await failingAfterASync($, on)
    w.stored['mm.last'] = { at: NOW, member: ME, pinned: 0, recs: {} }
    const band = await bandOf($)
    await band.press({ key: 'mm-start-missing' })
    await band.unmount()
    expect(w.fills).toEqual([])
    expect(w.toasts.at(-1)).toContain('closeout HTTP 503')
  })

  test('(c) mm kickoffs with the sync failing answers from the stored list, as if the sync had worked', async ($, on) => {
    await failingAfterASync($, on)
    const kicks = kicksIn(await tool($, 'kickoffs'))
    expect(kicks.map(k => k.client).sort()).toEqual(['Acme Roofing', 'Bolt Staffing', 'Cedar Dental'])
  })

  test('mm queue with the sync failing answers why, and from the stored list', async ($, on) => {
    await failingAfterASync($, on)
    for (const args of ['queue', '']) {
      const said = await tool($, args)
      expect(said).toContain('closeout HTTP 503')
      expect(said).toContain('From the list as last loaded: 3 clients need you')
    }
  })

  test('with no list at all every subcommand still answers, with the failure as its result', async ($, on) => {
    world(on, { tools: 'start', feedStatus: () => 503 })
    for (const args of ['kickoffs', 'kickoffs Acme Roofing', 'queue', '', 'restore Acme Roofing', 'link Acme Roofing']) expect(await tool($, args)).toContain('closeout HTTP 503')
    expect(await tool($, 'status')).toContain('last sync: never')
  })
})

describe('0.5.25: the mm tool\'s kickoffs, for the model on the person\'s own words', () => {
  const notices = (w: { written: Array<{ path: string; text: string }> }) => w.written.filter(f => f.path.endsWith('bridge-notices.log')).map(f => f.text).join('')
  const ACME_ALL = NOT_TAKEN(ACME, 'Acme Roofing Pat')

  // (0.7.10) and no folder when no client-thread folder is known: the app's default is this thread's own folder, never the
  // folder its shell moved to (`session.cwd` answers '/work' here, and is no longer asked)
  test('kickoffs: every client with no thread, soonest due first, with start_session\'s arguments exactly (user_asked, fresh, the marker first, the words that never take the package, the background, (0.7.10) no folder when none is known); each one claimed and logged; nothing started, sent or minted', async ($, on) => {
    const w = world(on, { tools: 'start' })
    await mm($, '')
    const said = await tool($, 'kickoffs')
    // (0.7.44, Rob 2026-11-10: "we always want it to be parent threads") each thread is detached right after it starts
    expect(said.split('\n')[0]).toBe('Only if the person asked for this in their own message on this turn: start these 3 threads with one start_session call each, one after another, passing "arguments" exactly as given. Right after each start_session returns, call mcp__ccd_session_mgmt__detach_session with the new thread\'s local_ id, before the next start, so every client thread is a top-level thread and never a child of this one (Rob, 2026-11-10: "we always want it to be parent threads"). If the app refuses a detach, say so in one line and go on. The [mm-link] marker at the start of each prompt links the new thread to its client: send nothing else into it. On any other turn, start nothing and tell the person to press Start in the pane.')
    const kicks = kicksIn(said)
    expect(kicks.map(k => k.client)).toEqual(['Cedar Dental', 'Acme Roofing', 'Bolt Staffing'])
    // (0.7.44) each prompt carries the top-level step as its second paragraph
    expect(kicks.map(k => k.arguments.prompt)).toEqual([CEDAR_KICKOFF, ACME_ALL, BOLT_AUTO_KICKOFF].map(stepped))
    expect(kicks[0]?.arguments).toEqual({ initiation: 'user_asked', title: 'Cedar Dental: reply to the client', prompt: stepped(CEDAR_KICKOFF), context: 'fresh', background: 'Opened by the Massmarket bridge (mm-bridge) for one client on the Needs-you list. The brief is the kickoff the bridge sends that client\'s thread; its [mm-link] marker links this thread to the client.', use_worktree: false, wake_when_done: false })
    for (const [k, pid] of kicks.map((k, i) => [k, [CEDAR, ACME, BOLT][i]] as const)) expect(k.arguments.prompt.startsWith(`[mm-link ${pid}] `)).toBe(true)
    expect(Object.keys(w.stored['mm.starting'] as Record<string, unknown>).map(k => k.split('\n')[0]).sort()).toEqual([CEDAR, ACME, BOLT].sort())
    expect(notices(w)).toMatch(new RegExp(`kickoff for Cedar Dental \\(${CEDAR}\\) sig [0-9a-f]{8}: handed to Claude, missing threads`))
    expect(starts(w)).toEqual([])
    expect(sends(w)).toEqual([])
    expect(w.minted()).toEqual([])
    expect(w.fills).toEqual([])
  })

  test('kickoffs <client>: that client, in a single Start\'s words (Acme: pick up the drafts; Bolt: run prep; Cedar: what is due)', async ($, on) => {
    world(on, { tools: 'start' })
    await mm($, '')
    expect((await kickoffsOf($, 'acme')).map(k => k.arguments.prompt)).toEqual([stepped(ACME_KICKOFF)])
    expect((await kickoffsOf($, 'bolt')).map(k => k.arguments.prompt)).toEqual([stepped(BOLT_KICKOFF)])
    expect((await kickoffsOf($, 'cedar dental')).map(k => k.arguments.prompt)).toEqual([stepped(CEDAR_KICKOFF)])
    expect(await tool($, 'kickoffs nobody we know')).toBe('No client matching "nobody we know" needs you right now. /mm shows who does.')
  })

  test('the thread the model starts with them: its wrapped first message links it by the marker, as a started thread\'s always has', async ($, on) => {
    const w = world(on, { tools: 'start' })
    await mm($, '')
    const k = (await kickoffsOf($, 'cedar'))[0]?.arguments as { prompt: string; background: string }
    await $.prompt.submit({ text: `Background (from the session that started this one):\n${k.background}\n\nTask:\n${k.prompt}`, wait: false, origin: { kind: 'sdk' } } as never)
    expect(w.stored['mm.links']).toMatchObject({ [CEDAR]: SELF })
    expect((w.stored['mm.sent'] as Record<string, { sid: string }>)[CEDAR]?.sid).toBe(SELF)
  })

  test('⛔ a client another thread is starting now (its claim in mm.starting) is skipped and named; its claim is left as it is', async ($, on) => {
    const w = world(on, { tools: 'start', store: { 'mm.starting': { [`${BOLT}\n0badc0de`]: { owner: 'local_elsewhere', until: NOW + 60_000 } } } })
    await mm($, '')
    const said = await tool($, 'kickoffs')
    expect(kicksIn(said).map(k => k.client)).toEqual(['Cedar Dental', 'Acme Roofing'])
    expect(said.split('\n').at(-1)).toBe('Skipped: Bolt Staffing (another thread is starting it now).')
    expect((w.stored['mm.starting'] as Record<string, unknown>)[`${BOLT}\n0badc0de`]).toEqual({ owner: 'local_elsewhere', until: NOW + 60_000 })
    // asked again in this thread: (0.7.10; until 0.7.10 its own claims were its own, and the two came back) the two
    // just handed out are pending, and nothing is handed out twice
    const again = await tool($, 'kickoffs')
    expect(kicksIn(again)).toEqual([])
    expect(again).toContain('Already handed out in the last 10 minutes and not linked yet: Cedar Dental, Acme Roofing. Do not start them again')
  })

  test('nine clients: eight, and the ninth once those have threads', async ($, on) => {
    const pidOf = (i: number) => `44444444-4444-4444-8444-${String(i).padStart(12, '0')}`
    const w = world(on, { tools: 'start', feed: feed({ drafts: [], tickets: {}, mail: Array.from({ length: 9 }, (_, i) => mailFor(pidOf(i), `Client ${i}`, 1 + i)) }) })
    await mm($, '')
    const said = await tool($, 'kickoffs')
    expect(kicksIn(said).length).toBe(8)
    expect(said.split('\n').at(-1)).toBe('1 more needs a thread: once these have started, call mm with "kickoffs" again.')
    // the eight start, and their markers link them
    w.stored['mm.links'] = Object.fromEntries(kicksIn(said).map((k, i) => [/^\[mm-link ([0-9a-f-]{36})\]/.exec(k.arguments.prompt)?.[1] ?? '', `local_new_${i}`]))
    // (0.7.20) and they are in the app: kickoffs now syncs before it hands out a client with no thread here, and a sync
    // drops a link to a thread the app and its records do not have
    for (let i = 0; i < 8; i++) w.threads.set(`local_new_${i}`, thread(`local_new_${i}`, `New thread ${i}`, 0))
    const rest = await tool($, 'kickoffs')
    expect(kicksIn(rest).length).toBe(1)
    expect(rest.split('\n')).toHaveLength(2)
  })

  test('nothing to start: it says so; where the app gives no start_session: it says nothing can be started from there', async ($, on) => {
    world(on, { tools: 'start', feed: feed({ drafts: [], mail: [], tickets: {} }) })
    await mm($, '')
    expect(await tool($, 'kickoffs')).toBe('No client needs a new thread now.')
  })

  test('where the app gives no start_session, kickoffs says nothing can be started from here', async ($, on) => {
    world(on, { tools: 'spawn' })
    await mm($, '')
    expect(await tool($, 'kickoffs')).toBe('This thread has no start_session (the desktop app\'s Code tab has it), so no thread can be started from here.')
  })
})

describe('0.5.25: a client with no thread: no thread started by itself, and (0.5.25 to 0.7.33) no card; (0.7.34, Rob 11-07: "still should have started a chip for them") its card again (Rob, 10-22: "it\'s kind of confusing having a button and chips appear that don\'t work")', () => {
  const INTERNAL_OPS = 'e6deffc3-2713-4def-a11d-b75a1efba9c1'
  const notices = (w: { written: Array<{ path: string; text: string }> }) => w.written.filter(f => f.path.endsWith('bridge-notices.log')).at(-1)?.text ?? ''

  test('a client with no thread: (0.7.34) its card, once, and no start, tick after tick; its row offers Start, and the band Start missing threads', async ($, on) => {
    const w = world(on, { tools: 'start', feed: cedarAlone() })
    await tickOnce($, w)
    for (let i = 0; i < 5; i++) await w.clock.advance(60_000)
    expect(starts(w)).toEqual([])
    expect(sessionCalls(w).length).toBe(1)
    expect((w.stored['mm.chips'] as unknown[]).length).toBe(1)
    const ui = await pane($)
    expect(await buttonsOf(ui, CEDAR)).toEqual(['Start thread'])
    await ui.unmount()
    const band = await bandOf($)
    expect((await buttons(band)).filter(b => b[0] === 'mm-start-missing')).toEqual([['mm-start-missing', 'Start missing threads (1)']])
    await band.unmount()
  })

  test('an internal project: nothing for the founder; a teammate\'s assigned internal ticket with a date is a row like a client\'s, and gets its card', async ($, on) => {
    const iTicket = { ticket_id: 'ti', project_id: INTERNAL_OPS, project_name: 'Massmarket AI', title: 'Fix tracker', due_at: new Date(NOW + 3 * HOUR).toISOString(), due_source: 'commitment', assignee_email: ME }
    const w = world(on, { tools: 'start', feed: { member: ME, role: 'builder', drafts: [], mail: [], tickets: { due_today: [iTicket] }, threads: [] }, threads: [] })
    await tickOnce($, w)
    for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
    expect(starts(w)).toEqual([])
    expect(sessionCalls(w).length).toBe(1)
  })

  test('the founder\'s internal ticket: no card', async ($, on) => {
    const iTicket = { ticket_id: 'ti', project_id: INTERNAL_OPS, project_name: 'Massmarket AI', title: 'Fix tracker', due_at: new Date(NOW + 3 * HOUR).toISOString(), due_source: 'commitment', assignee_email: 'rob@massmarket.ai' }
    const w = world(on, { tools: 'start', feed: { member: 'rob@massmarket.ai', role: 'founder', drafts: [], mail: [], tickets: { due_today: [iTicket] }, threads: [] }, threads: [] })
    await tickOnce($, w)
    for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
    expect(sessionCalls(w)).toEqual([])
  })

  test('0.5.23\'s record of threads started by itself changes nothing, and is left as it is', async ($, on) => {
    const earlier = Array.from({ length: 4 }, (_, i) => ({ at: NOW - (i + 1) * 600_000, pid: `9999999${i}-9999-4999-8999-999999999999`, client: `Client ${i}`, sig: '00000000', kind: 'nothread', by: 'local_x', ok: true, reason: 'no thread' }))
    const w = world(on, { tools: 'start', feed: cedarAlone(), store: { 'mm.autostarts': earlier } })
    await tickOnce($, w)
    await w.clock.advance(3_000)
    expect(starts(w)).toEqual([])
    expect(w.stored['mm.autostarts']).toEqual(earlier)
  })

  test('/mm auto off and on: what the switch does now; no thread started either way', async ($, on) => {
    const w = world(on, { tools: 'start', feed: cedarAlone() })
    expect(await mm($, 'auto off')).toBe('Auto-update is off: a client\'s thread waits for you to type /mm update <client>. A client with no thread gets a card to start it.')
    expect(await mm($, 'auto')).toBe('Auto-update is off on this computer. Type /mm auto off or /mm auto on.')
    expect(await mm($, 'status')).toContain('auto-update: off')
    await tickOnce($, w)
    await w.clock.advance(3_000)
    expect(starts(w)).toEqual([])
    expect(await mm($, 'auto on')).toBe('Auto-update is on: a client\'s thread is updated by itself when something new arrives, an old thread too. A client with no thread gets a card to start it.')
    for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
    expect(starts(w)).toEqual([])
  })

  test('/mm auto off where the app has only spawn_task: today\'s chip', async ($, on) => {
    const w = world(on, { tools: 'spawn', feed: cedarAlone() })
    await mm($, 'auto off')
    await tickOnce($, w)
    expect(w.acted()).toEqual([CEDAR_AUTO_CHIP])
    expect(starts(w)).toEqual([])
  })

  test('where the app has only start_session, a thread\'s own Do it here chip is not made: Update in the pane does it', async ($, on) => {
    const w = world(on, { tools: 'start', feed: acmeFeed(), store: { 'mm.links': { [ACME]: SELF } } })
    await tickOnce($, w)
    await w.clock.advance(3_000)
    expect(starts(w)).toEqual([])
    expect(w.minted()).toEqual([])
  })
})

// ======================================================================== 0.5.8

describe('0.5.8: the marker in the app\'s wrapper around a started thread\'s first message (the hook builder, 10-14)', () => {
  /** What the app sends a fresh thread first, as its own code builds it: the background, the task, then its notes line. */
  const BG = 'Opened by the Massmarket bridge (mm-bridge) for one client on the Needs-you list. The brief is the kickoff the bridge sends that client\'s thread; its [mm-link] marker links this thread to the client.'
  const NOTES = '\n\nShared notes folder for this group of sessions (outside the repo; read siblings\' notes there, leave hand-over notes or large findings there instead of pasting them into messages): /Users/someone/notes/local_hub'
  const fresh = (prompt: string, background = BG, notes = NOTES) => `Background (from the session that started this one):\n${background}\n\nTask:\n${prompt}${notes}`
  /** A fork's first message (and an offer's brief, with the fresh form inside). */
  const fork = (prompt: string) => `Task (from the session that started this one):\n${prompt}`

  test('a fresh thread\'s wrapped first message links it from the start of its task, with or without the notes line; what it carries is recorded', async ($, on) => {
    const w = world(on)
    await mm($, '')
    for (const text of [fresh(BOLT_KICKOFF), fresh(BOLT_KICKOFF, BG, '')]) {
      w.stored['mm.links'] = {}
      delete w.stored['mm.sent']
      await $.prompt.submit({ text, wait: false, origin: { kind: 'sdk' } } as never)
      expect(w.stored['mm.links']).toEqual({ [BOLT]: SELF })
      // its task is the kickoff the bridge would send now (the notes line after it is the app's): on record as this thread's
      expect((w.stored['mm.sent'] as Record<string, unknown> | undefined)?.[BOLT]).toMatchObject({ sid: SELF })
    }
    expect(w.stored['mm.acted']).toBeUndefined()
  })

  test('a fork\'s first message links it: `Task (…):` as the app sends it (auto-continuation), or as the person\'s turn; and an offer\'s brief, the fresh form inside it', async ($, on) => {
    const w = world(on)
    await mm($, '')
    const cases = [
      [fork(BOLT_KICKOFF), 'auto-continuation'],
      [fork(BOLT_KICKOFF), 'sdk'],
      [fork(fresh(BOLT_KICKOFF)), 'auto-continuation'],
    ] as const
    for (const [text, kind] of cases) {
      w.stored['mm.links'] = {}
      await $.prompt.submit({ text, wait: false, origin: { kind } } as never)
      expect(w.stored['mm.links'], `${kind}: ${text.slice(0, 50)}`).toEqual({ [BOLT]: SELF })
    }
  })

  test('a marker anywhere else does nothing: in the middle of normal text, in the background, after a wrapper that does not begin the message', async ($, on) => {
    const w = world(on)
    await mm($, '')
    const before = snapshot(w)
    const person = [
      `please look at ${BOLT_KICKOFF}`,
      `Some notes first.\n\n${BOLT_KICKOFF}`,
      // a Task: line with no wrapper above it, or the wrapper somewhere other than where the message begins
      `Notes.\n\nTask:\n${BOLT_KICKOFF}`,
      `Task:\n${BOLT_KICKOFF}`,
      `fyi\n${fresh(BOLT_KICKOFF)}`,
      `fyi\n${fork(BOLT_KICKOFF)}`,
      // the wrapper begins the message, but its task does not begin with the marker
      fresh(`Look at this: ${BOLT_KICKOFF}`),
      fork(`see ${BOLT_KICKOFF}`),
      // the marker in the background, not the task
      fresh('Do the thing.', `${BOLT_KICKOFF} ${BG}`),
    ]
    for (const text of person) await $.prompt.submit({ text, wait: false, origin: { kind: 'composer' } })
    // the app's own delivery counts only in its `Task (…):` wrapper; another session's message or a notification never
    const others = [
      [BOLT_KICKOFF, 'auto-continuation'],
      [fresh(BOLT_KICKOFF), 'auto-continuation'],
      [fresh(BOLT_KICKOFF), 'peer'],
      [fork(BOLT_KICKOFF), 'peer'],
      [fork(BOLT_KICKOFF), 'task-notification'],
    ] as const
    for (const [text, kind] of others) await $.prompt.submit({ text, wait: false, origin: { kind } } as never)
    expect(snapshot(w)).toBe(before)
    expect(w.stored['mm.links']).toEqual({})
    // every prompt went on to the session untouched
    expect(w.prompts.length).toBe(person.length + others.length)
  })

  test('a chip the person started: its wrapped thread is recognised as started from that chip, takes the client, and every chip for the client is superseded', async ($, on) => {
    const w = world(on, { tools: 'spawn', feed: cedarAlone() })
    await mm($, 'auto off')
    await tickOnce($, w)
    const card = w.minted()[0]?.args as { prompt: string }
    expect(card.prompt.startsWith(`[mm-link ${CEDAR}] `)).toBe(true)
    // the chip is in the hub, and another thread has its own copy of the client's chip
    const chips = w.stored['mm.chips'] as Array<Record<string, unknown>>
    const minted = chips.find(c => c.projectId === CEDAR) as Record<string, unknown>
    minted.threadId = 'local_hub'
    chips.push({ ...minted, taskId: 'task_p0000099', threadId: 'local_other' })
    // the app opens the new thread with the chip's prompt in its wrapper, as the person's own turn
    await $.prompt.submit({ text: fresh(card.prompt), wait: false, origin: { kind: 'sdk' } } as never)
    expect(w.stored['mm.links']).toMatchObject({ [CEDAR]: SELF })
    expect((w.stored['mm.chips'] as Array<{ projectId: string; superseded?: boolean }>).filter(c => c.projectId === CEDAR).map(c => c.superseded)).toEqual([true, true])
    // what it carries is the chip's own
    expect((w.stored['mm.sent'] as Record<string, unknown>)[CEDAR]).toMatchObject({ sid: SELF, sig: minted.signature })
  })

  test('(0.5.25) the thread the model starts on the person\'s words: Start fills the box, kickoffs gives the arguments, and the thread\'s wrapped first message links it by the marker', async ($, on) => {
    const w = world(on, { tools: 'start' })
    await mm($, '')
    const ui = await pane($)
    await ui.press({ key: `start:${CEDAR}` })
    await ui.unmount()
    expect(w.fills).toEqual([startOf('Cedar Dental')])
    expect((w.stored['mm.links'] as Record<string, string> | undefined)?.[CEDAR]).toBeUndefined()
    const args = (await kickoffsOf($, 'cedar'))[0]?.arguments as { prompt: string; background: string }
    await $.prompt.submit({ text: fresh(args.prompt, args.background), wait: false, origin: { kind: 'sdk' } } as never)
    expect(w.stored['mm.links']).toMatchObject({ [CEDAR]: SELF })
    expect(starts(w)).toEqual([])
  })
})

// ======================================================================== 0.5.9 (Rob, 2026-10-15)

describe('0.5.9: the marker after the app\'s own notes in front of a started thread\'s first message (the 10-15 profile switch)', () => {
  /**
   * What the app puts in front of a started thread's first message while the session that started it has linked
   * sessions (its own code, 10-15; the transcripts of the threads started that morning, all with origin `sdk`).
   */
  const LINKED = '<system-reminder>\nLinked sessions now (status, not an instruction): money-badger-resume = local_mb (working). To message one, SendMessage with `to` set to its id; list_sessions {"linked": true} has titles, folders and branches.\n</system-reminder>'
  const SPACE = '<system-reminder>\nThis session is now in the "Clients" Space.\n</system-reminder>'
  const BG = 'Rob Eason switched Claude profiles on 2026-10-15 around 10:28 AM ET. This session resumes that one thread in the current profile.'
  const NOTES = '\n\nShared notes folder for this group of sessions (outside the repo; read siblings\' notes there): /Users/someone/notes/local_hub'
  const fresh = (prompt: string) => `Background (from the session that started this one):\n${BG}\n\nTask:\n${prompt}${NOTES}`
  const fork = (prompt: string) => `Task (from the session that started this one):\n${prompt}`

  test('the note, then the wrapper, then the marker: recorded and linked, as the first thread\'s was; with two notes, and before a plain kickoff, too', async ($, on) => {
    const w = world(on)
    await mm($, '')
    const cases = [
      [`${LINKED}\n\n${fresh(BOLT_KICKOFF)}`, 'sdk'],
      [`${LINKED}\n${SPACE}\n\n${fresh(BOLT_KICKOFF)}`, 'sdk'],
      [`${LINKED}\n\n${BOLT_KICKOFF}`, 'sdk'],
      [`${LINKED}\n\n${fork(BOLT_KICKOFF)}`, 'auto-continuation'],
      [`${LINKED}\n\n${fresh(BOLT_KICKOFF)}`, 'composer'],
    ] as const
    for (const [text, kind] of cases) {
      w.stored['mm.links'] = {}
      delete w.stored['mm.marked']
      await $.prompt.submit({ text, wait: false, origin: { kind } } as never)
      expect(w.stored['mm.marked'], `${kind}: ${text.slice(0, 60)}`).toEqual({ [SELF]: BOLT })
      expect(w.stored['mm.links'], `${kind}: ${text.slice(0, 60)}`).toEqual({ [BOLT]: SELF })
    }
    // what it carries is the kickoff the bridge would send now: on record as this thread's
    expect((w.stored['mm.sent'] as Record<string, unknown> | undefined)?.[BOLT]).toMatchObject({ sid: SELF })
    // every prompt went on to the session untouched
    expect(w.prompts.map(p => p.text)).toEqual(cases.map(c => c[0]))
  })

  test('the note changes nothing else: a marker not at the start of the task, a note not at the start of the message, a marker inside the note, an origin that never counts', async ($, on) => {
    const w = world(on)
    await mm($, '')
    const before = snapshot(w)
    const person = [
      `${LINKED}\n\n${fresh(`Look at this: ${BOLT_KICKOFF}`)}`,
      `fyi\n${LINKED}\n\n${fresh(BOLT_KICKOFF)}`,
      `${LINKED}\nSome words.\n\n${BOLT_KICKOFF}`,
      `<system-reminder>\n${BOLT_KICKOFF}\n</system-reminder>\n\nHello.`,
      `${LINKED}\n\nNotes.\n\nTask:\n${BOLT_KICKOFF}`,
    ]
    for (const text of person) await $.prompt.submit({ text, wait: false, origin: { kind: 'composer' } })
    // the app's own delivery counts only in its `Task (…):` wrapper; another session's message or a notification never
    const others = [
      [`${LINKED}\n\n${fresh(BOLT_KICKOFF)}`, 'auto-continuation'],
      [`${LINKED}\n\n${BOLT_KICKOFF}`, 'auto-continuation'],
      [`${LINKED}\n\n${fresh(BOLT_KICKOFF)}`, 'peer'],
      [`${LINKED}\n\n${fork(BOLT_KICKOFF)}`, 'task-notification'],
    ] as const
    for (const [text, kind] of others) await $.prompt.submit({ text, wait: false, origin: { kind } } as never)
    expect(snapshot(w)).toBe(before)
    expect(w.stored['mm.links']).toEqual({})
    expect(w.prompts.length).toBe(person.length + others.length)
  })

  test('[M1] a session\'s pair: every first write carries `since`; written again a day later it keeps it; a pair from before 0.5.9 gets none; a pair that named another thread starts again', async ($, on) => {
    const w = world(on)
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    expect(w.stored['mm.threads']).toEqual({ [SELF_CLI]: { app: SELF, at: NOW + 4_000, since: NOW + 4_000 } })
    // written again a day after its last write: still the first time
    w.stored['mm.threads'] = { [SELF_CLI]: { app: SELF, at: NOW - 25 * HOUR, since: NOW - 60 * HOUR } }
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    expect(w.stored['mm.threads']).toEqual({ [SELF_CLI]: { app: SELF, at: NOW + 8_000, since: NOW - 60 * HOUR } })
    // a pair 0.5.8 wrote: its `at` is a rewrite, not the start, and it stays without one (its thread's start unknown)
    w.stored['mm.threads'] = { [SELF_CLI]: { app: SELF, at: NOW - 30 * HOUR } }
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    expect(w.stored['mm.threads']).toEqual({ [SELF_CLI]: { app: SELF, at: NOW + 12_000 } })
    // the session's pair named another thread: this thread's pair starts now
    w.stored['mm.threads'] = { [SELF_CLI]: { app: 'local_elsewhere', at: NOW - 30 * HOUR, since: NOW - 90 * HOUR } }
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    expect(w.stored['mm.threads']).toEqual({ [SELF_CLI]: { app: SELF, at: NOW + 16_000, since: NOW + 16_000 } })
  })

  test('[L4] the notes must be exactly the app\'s, or nothing is read: a stray close tag, more than ten notes, CRLF, no close tag, a note inside a note', async ($, on) => {
    const w = world(on)
    await mm($, '')
    const before = snapshot(w)
    const ten = Array.from({ length: 10 }, (_, n) => `<system-reminder>\nNote ${n}.\n</system-reminder>`).join('\n')
    const eleven = `${ten}\n<system-reminder>\nNote 10.\n</system-reminder>`
    const bad = [
      // a close tag inside the note's text: the note ends there, and what follows it is not a blank line
      `<system-reminder>\nLinked sessions now: a </system-reminder> b\n</system-reminder>\n\n${fresh(BOLT_KICKOFF)}`,
      `<system-reminder>\nLinked sessions now.\n</system-reminder> trailing\n</system-reminder>\n\n${BOLT_KICKOFF}`,
      `${eleven}\n\n${fresh(BOLT_KICKOFF)}`,
      `<system-reminder>\r\nLinked sessions now.\r\n</system-reminder>\r\n\r\n${fresh(BOLT_KICKOFF)}`,
      `${LINKED}\r\n\r\n${fresh(BOLT_KICKOFF)}`,
      `<system-reminder>\nLinked sessions now, and no end.\n\n${fresh(BOLT_KICKOFF)}`,
      `<system-reminder>\nOuter\n<system-reminder>\nInner\n</system-reminder>\n\n${fresh(BOLT_KICKOFF)}`,
      `<system-reminder>\nOuter\n<system-reminder>\nInner\n</system-reminder>\n</system-reminder>\n\n${fresh(BOLT_KICKOFF)}`,
    ]
    for (const text of bad) await $.prompt.submit({ text, wait: false, origin: { kind: 'sdk' } } as never)
    expect(snapshot(w)).toBe(before)
    expect(w.stored['mm.links']).toEqual({})
    // ten notes are still the app's
    await $.prompt.submit({ text: `${ten}\n\n${fresh(BOLT_KICKOFF)}`, wait: false, origin: { kind: 'sdk' } } as never)
    expect(w.stored['mm.links']).toEqual({ [BOLT]: SELF })
  })

  test('[L6] the person\'s message from their phone or the web (`bridge`), after the app\'s note: the marker counts', async ($, on) => {
    const w = world(on)
    await mm($, '')
    await $.prompt.submit({ text: `${LINKED}\n\n${BOLT_KICKOFF}`, wait: false, origin: { kind: 'bridge' } } as never)
    expect(w.stored['mm.marked']).toEqual({ [SELF]: BOLT })
    expect(w.stored['mm.links']).toEqual({ [BOLT]: SELF })
  })
})

describe('R1b (0.5.9) in the app: a sync never moves a link on an empty thread list, or to or from a thread it cannot see', () => {
  /** Acme linked by the bridge to its old thread; a newer thread of Acme's, its session declared Acme alone. */
  const store = (over: Record<string, unknown> = {}) => ({
    'mm.threads': { 'cli-old': { app: 'local_old', at: NOW - 72 * HOUR, since: NOW - 72 * HOUR }, 'cli-new': { app: 'local_new', at: NOW - HOUR, since: NOW - HOUR } },
    'mm.links': { [ACME]: 'local_old' },
    'mm.auto': { [ACME]: { sid: 'local_old', miss: 0, made: NOW - 2 * HOUR } },
    'mm.titles': { local_old: 'Roof quote' },
    'mm.pins': { local_old: ourPin(ACME, 'Acme Roofing') },
    ...over,
  })
  const rows = feed({ threads: [declared(ACME, 'cli-old', 70), declared(ACME, 'cli-new', 1)] })

  test('the list as it is: the link moves, the old thread gets its name back and our pin off, the new one is pinned and named', async ($, on) => {
    const w = world(on, { feed: rows, threads: [thread('local_old', ACME_TITLE, 70, { pinned: true }), thread('local_new', 'Acme resume', 1)], store: store() })
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_new' })
    expect(w.threads.get('local_old')).toMatchObject({ title: 'Roof quote', pinned: false })
    expect(w.threads.get('local_new')?.title).toMatch(ACME_NAMED)
    expect(w.threads.get('local_new')?.pinned).toBe(true)
    expect(w.acted()).toEqual([])
  })

  test('an empty thread list (this thread alone, not complete): nothing moves', async ($, on) => {
    const w = world(on, { feed: rows, threads: [], store: store() })
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_old' })
    expect(w.stored['mm.auto']).toMatchObject({ [ACME]: { sid: 'local_old' } })
  })

  test('the linked thread left out of the list and not answered for by id: left as it is, and nothing moves', async ($, on) => {
    const w = world(on, { feed: rows, threads: [thread('local_old', ACME_TITLE, 70, { pinned: true }), thread('local_new', 'Acme resume', 1)], unlisted: ['local_old'], lookupFails: 'internal error', store: store() })
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_old' })
    expect(w.threads.get('local_old')).toMatchObject({ title: ACME_TITLE, pinned: true })
    expect(w.threads.get('local_new')).toMatchObject({ title: 'Acme resume', pinned: false })
  })

  test('[M2] the person links the old thread while the pass that moves the client waits on the app: the move is dropped, and the link stays theirs', async ($, on) => {
    let wrote = false
    const w = world(on, {
      feed: rows,
      threads: [thread('local_old', ACME_TITLE, 70, { pinned: true }), thread('local_new', 'Acme resume', 1)],
      store: store(),
      during: (call, stored) => {
        // once the pass has decided the move: the person types /mm link Acme Roofing in the old thread
        if (wrote || call.tool !== 'set_pinned' || call.args.session_id !== 'local_old') return
        wrote = true
        stored['mm.links'] = { [ACME]: 'local_old' }
        stored['mm.auto'] = {}
        stored['mm.acted'] = { [ACME]: { sid: 'local_old', at: NOW } }
      },
    })
    await mm($, '')
    expect(wrote).toBe(true)
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_old' })
    expect(w.stored['mm.auto']).toEqual({})
    // the next sync puts its pin and name back, and leaves the new thread as it was
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_old' })
    expect(w.threads.get('local_old')?.title).toMatch(ACME_NAMED)
    expect(w.threads.get('local_old')?.pinned).toBe(true)
    expect(w.threads.get('local_new')).toMatchObject({ title: 'Acme resume', pinned: false })
  })

  test('[L2] another session links the new thread to another client while the pass waits on the app: one thread, one client, and the client keeps its link', async ($, on) => {
    let wrote = false
    const w = world(on, {
      feed: rows,
      threads: [thread('local_old', ACME_TITLE, 70, { pinned: true }), thread('local_new', 'Acme resume', 1)],
      store: store(),
      during: (call, stored) => {
        if (wrote || call.tool !== 'set_pinned' || call.args.session_id !== 'local_old') return
        wrote = true
        stored['mm.links'] = { [ACME]: 'local_old', [BOLT]: 'local_new' }
      },
    })
    await mm($, '')
    expect(wrote).toBe(true)
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_old', [BOLT]: 'local_new' })
    expect((w.stored['mm.auto'] as Record<string, { sid: string }>)[ACME]?.sid).toBe('local_old')
  })

  test('[L2] the same for a thread R1 links by itself: another client took it meanwhile, so it is not linked to a second', async ($, on) => {
    let wrote = false
    const w = world(on, {
      feed: feed({ threads: [declared(BOLT, 'cli-bolt', 20)] }),
      threads: [thread('local_b', 'Staffing plan', 20)],
      store: { 'mm.threads': PAIRS },
      during: (call, stored) => {
        if (wrote || call.tool !== 'set_session_title' || call.args.session_id !== 'local_b') return
        wrote = true
        stored['mm.links'] = { [CEDAR]: 'local_b' }
      },
    })
    await mm($, '')
    expect(wrote).toBe(true)
    expect(w.stored['mm.links']).toEqual({ [CEDAR]: 'local_b' })
    expect((w.stored['mm.auto'] as Record<string, unknown> | undefined)?.[BOLT]).toBeUndefined()
  })

  test('[M1] an old thread whose pair the app\'s records give late (dated the day it is found, with no `since`) is never taken', async ($, on) => {
    const root = '/Users/someone/Library/Application Support/Claude/claude-code-sessions'
    const w = world(on, {
      env: { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', HOME: '/Users/someone' },
      feed: feed({ threads: [declared(ACME, 'cli-old', 70), declared(ACME, 'cli-late', 100)] }),
      threads: [thread('local_old', ACME_TITLE, 70, { pinned: true }), thread('local_late', 'Acme from last month', 100)],
      store: store({ 'mm.threads': { 'cli-old': { app: 'local_old', at: NOW - 72 * HOUR, since: NOW - 72 * HOUR } } }),
      files: { [`${root}/account-1/org-1/local_late.json`]: { text: JSON.stringify({ sessionId: 'local_late', cliSessionId: 'cli-late' }), mtimeMs: NOW - HOUR } },
    })
    await mm($, '')
    expect((w.stored['mm.threads'] as Record<string, unknown>)['cli-late']).toEqual({ app: 'local_late', at: NOW })
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_old' })
    expect(w.threads.get('local_late')).toMatchObject({ title: 'Acme from last month', pinned: false })
  })
})

describe('0.5.9: the tool, re-checked on the store when it writes (review of 54a0437d)', () => {
  test('[M3] the person links the old thread while the tool\'s sync runs: the tool is refused, as for any link the person made', async ($, on) => {
    let wrote = false
    const w = world(on, {
      feed: feed({ threads: [declared(ACME, 'cli-old', 70)] }),
      threads: [thread('local_old', ACME_TITLE, 70, { pinned: true })],
      store: {
        'mm.threads': { 'cli-old': { app: 'local_old', at: NOW - 72 * HOUR, since: NOW - 72 * HOUR } },
        'mm.links': { [ACME]: 'local_old' },
        'mm.auto': { [ACME]: { sid: 'local_old', miss: 0, made: NOW - 2 * HOUR } },
        'mm.titles': { local_old: 'Roof quote' },
        'mm.pins': { local_old: ourPin(ACME, 'Acme Roofing') },
      },
      during: (call, stored) => {
        if (wrote || call.tool !== 'list_sessions') return
        wrote = true
        stored['mm.links'] = { [ACME]: 'local_old' }
        stored['mm.auto'] = {}
        stored['mm.acted'] = { [ACME]: { sid: 'local_old', at: NOW } }
      },
    })
    expect(await tool($, 'link Acme Roofing')).toBe('Acme Roofing already has a thread. Only the person can move it: they type /mm link Acme Roofing in the thread that should have it.')
    expect(wrote).toBe(true)
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_old' })
    expect(w.stored['mm.released']).toBeUndefined()
  })

  test('[L5] this thread becomes another client\'s while the tool\'s sync runs: the tool is refused with today\'s sentence', async ($, on) => {
    let wrote = false
    const w = world(on, {
      threads: [thread('local_other', 'Unrelated notes', 100)],
      during: (call, stored) => {
        if (wrote || call.tool !== 'list_sessions') return
        wrote = true
        stored['mm.links'] = { [BOLT]: SELF }
      },
    })
    expect(await tool($, 'link Acme Roofing')).toBe('This thread is Bolt Staffing\'s. Only the person can move it: they type /mm link Acme Roofing.')
    expect(wrote).toBe(true)
    expect(w.stored['mm.links']).toEqual({ [BOLT]: SELF })
  })
})

// ======================================================================== 0.5.12

describe('0.5.12: Start all (Rob, 10-15: no clicks at all); (0.5.25) its press puts "Start the missing client threads" in the prompt box, and the model starts them from kickoffs', () => {
  const bandButtons = async ($: Engine) => {
    const band = await bandOf($)
    const out = await buttons(band)
    await band.unmount()
    return out
  }
  const startAllOn = async (ui: Drawing) => (await buttons(ui)).filter(b => b[0] === 'mm-start-all').map(b => b[1])
  /** (0.5.14) The band's one Start button, always drawn: Start missing threads (n), or All threads started. */
  const bandStart = async ($: Engine) => (await bandButtons($)).filter(b => b[0] === 'mm-start-missing')
  /** The Start all words of each of the three clients (0.5.11's `auto`, with no Update line): Acme's drafts shown, never taken. */
  const ACME_ALL = NOT_TAKEN(ACME, 'Acme Roofing Pat')

  test('N = 0: no Start all button in the pane; (0.5.14) the band\'s reads All threads started; /mm start all says so and fills nothing', async ($, on) => {
    const w = world(on, { tools: 'start', feed: feed({ drafts: [], mail: [], tickets: {} }) })
    await mm($, '')
    const ui = await pane($)
    expect(await startAllOn(ui)).toEqual([])
    await ui.unmount()
    expect(await bandStart($)).toEqual([['mm-start-missing', 'All threads started']])
    expect(await mm($, 'start all')).toBe('No client needs a new thread now.')
    const band = await bandOf($)
    await band.press({ key: 'mm-start-missing' })
    await band.unmount()
    expect(w.toasts.at(-1)).toBe('No client needs a new thread now.')
    expect(w.fills).toEqual([])
    expect(starts(w)).toEqual([])
  })

  test('N = 1: (0.7.34) the button in the pane all the same, beside Needs you now; the row\'s own Start stays; (0.5.14) the band\'s says 1; /mm start all, typed, fills the box', async ($, on) => {
    const w = world(on, { tools: 'start', feed: feed({ drafts: [], mail: [] }) })
    await mm($, '')
    const ui = await pane($)
    expect(await startAllOn(ui)).toEqual(['Start missing threads'])
    expect(await lines(ui)).toContain('1 thread not started')
    expect(await buttonsOf(ui, CEDAR)).toEqual(['Start thread'])
    await ui.unmount()
    expect(await bandStart($)).toEqual([['mm-start-missing', 'Start missing threads (1)']])
    expect(await mm($, 'start all')).toBe(FILLED_ALL)
    expect(w.fills).toEqual([START_ALL])
    expect((await kickoffsOf($)).map(k => k.arguments.prompt)).toEqual([stepped(CEDAR_KICKOFF)])
    expect(starts(w)).toEqual([])
  })

  test('N = 2: (0.7.34) 2 threads not started and the one button in the pane, Start missing threads (2) on the band; the press fills the box; kickoffs gives both, soonest due first, in the words that never take the package; the buttons stay until the threads exist', async ($, on) => {
    const w = world(on, { tools: 'start', feed: feed({ drafts: [] }) })
    await mm($, '')
    const ui = await pane($)
    expect(await startAllOn(ui)).toEqual(['Start missing threads'])
    expect(await lines(ui)).toContain('2 threads not started')
    expect(await bandButtons($)).toEqual([['mm-start-missing', 'Start missing threads (2)']])
    await ui.press({ key: 'mm-start-all' })
    expect(w.fills).toEqual([START_ALL])
    expect(w.toasts.at(-1)).toBe(FILLED_ALL)
    expect(await lines(ui)).toContain(FILLED_ALL)
    const kicks = await kickoffsOf($)
    expect(kicks.map(k => [k.arguments.initiation, k.arguments.title, k.arguments.context])).toEqual([
      ['user_asked', 'Cedar Dental: reply to the client', 'fresh'],
      ['user_asked', 'Bolt Staffing: reply to the client', 'fresh'],
    ])
    expect(kicks.map(k => k.arguments.prompt)).toEqual([CEDAR_KICKOFF, BOLT_AUTO_KICKOFF].map(stepped))
    // ⛔ the bridge itself never calls start_session: the model does, on the person's words
    expect(starts(w)).toEqual([])
    expect((w.stored['mm.links'] as Record<string, string> | undefined)?.[CEDAR]).toBeUndefined()
    await w.clock.advance(1_500)
    expect(await startAllOn(ui)).toEqual(['Start missing threads'])
    expect(await bandStart($)).toEqual([['mm-start-missing', 'Start missing threads (2)']])
    await ui.unmount()
  })

  test('the band\'s button does the same; kickoffs gives Acme\'s drafts shown and not taken, the marker first', async ($, on) => {
    const w = world(on, { tools: 'start' })
    await mm($, '')
    const band = await bandOf($)
    expect((await buttons(band)).filter(b => b[0] === 'mm-start-missing')).toEqual([['mm-start-missing', 'Start missing threads (3)']])
    await band.press({ key: 'mm-start-missing' })
    await band.unmount()
    expect(w.fills).toEqual([START_ALL])
    const prompts = (await kickoffsOf($)).map(k => k.arguments.prompt)
    expect(prompts).toEqual([CEDAR_KICKOFF, ACME_ALL, BOLT_AUTO_KICKOFF].map(stepped))
    for (const [p, pid] of prompts.map((p, i) => [p, [CEDAR, ACME, BOLT][i]] as const)) expect(p.startsWith(`[mm-link ${pid}] `)).toBe(true)
    for (const p of prompts) expect(p).not.toContain('Pick up the reply drafts')
    expect(starts(w)).toEqual([])
  })

  test('⛔ three presses at once (the pane\'s twice, and the band\'s): the words go in once', async ($, on) => {
    const w = world(on, { tools: 'start' })
    await mm($, '')
    const ui = await pane($)
    const band = await bandOf($)
    await Promise.all([ui.press({ key: 'mm-start-all' }), ui.press({ key: 'mm-start-all' }), band.press({ key: 'mm-start-missing' })])
    expect(w.fills.length).toBeGreaterThanOrEqual(1)
    expect(new Set(w.fills)).toEqual(new Set([START_ALL]))
    expect(w.box.text).toBe(START_ALL)
    expect(starts(w)).toEqual([])
    await band.unmount()
    await ui.unmount()
  })

  test('⛔ nothing starts by itself: with the button offered, half an hour of ticks and syncs start nothing and fill nothing', LONG, async ($, on) => {
    const w = world(on, { tools: 'start', store: { 'mm.autostart': { on: false } } })
    await tickOnce($, w)
    for (let i = 0; i < 30; i++) await w.clock.advance(60_000)
    expect(await bandStart($)).toEqual([['mm-start-missing', 'Start missing threads (3)']])
    expect(starts(w)).toEqual([])
    expect(w.fills).toEqual([])
  })

  test('where the app gives no start_session, there is no Start all button in the pane, and /mm start all says to use each row', async ($, on) => {
    const w = world(on, { tools: 'spawn' })
    await mm($, '')
    const ui = await pane($)
    expect(await startAllOn(ui)).toEqual([])
    await ui.unmount()
    // (0.5.14) the band's button is always drawn; its press says the same and starts nothing
    expect(await bandStart($)).toEqual([['mm-start-missing', 'Start missing threads (3)']])
    const band = await bandOf($)
    await band.press({ key: 'mm-start-missing' })
    await band.unmount()
    expect(w.toasts.at(-1)).toBe('Start all needs the app\'s start_session, which this thread does not have: press Start thread on each row.')
    expect(await mm($, 'start all')).toBe('Start all needs the app\'s start_session, which this thread does not have: press Start thread on each row.')
    expect(starts(w)).toEqual([])
    expect(w.minted()).toEqual([])
    expect(w.fills).toEqual([])
  })
})

// ======================================================================== 0.5.16

describe('0.5.16: never a wall of errors (Rob, 10-19: "When it says it actually has to be started by me saying it here in the thread, that causes issues."); (0.5.25) the bridge never asks the app to start anything, so the app\'s sentence never comes', () => {
  /** Any part of the app's sentence, anywhere the person reads it. */
  const APP_TEXT = /own words|Propose the session|automated event|initiation/
  const USER_WORDS = 'Start sessions only on the user\'s own words to you here; this turn runs an automated event, another session\'s message, or the task another session gave you. Propose the session instead (initiation "own_initiative")'

  test('(a) a single Start, where the app would refuse a start for want of the person\'s own words: no call to start_session, the words in the box, one short line', async ($, on) => {
    const w = world(on, { tools: 'start', startFails: USER_WORDS })
    await mm($, '')
    const ui = await pane($)
    await ui.press({ key: `start:${CEDAR}` })
    expect(starts(w)).toEqual([])
    expect(w.toasts.at(-1)).toBe(filledOne('Cedar Dental'))
    expect(w.toasts.join('\n')).not.toMatch(APP_TEXT)
    expect((await lines(ui)).join('\n')).not.toMatch(APP_TEXT)
    expect(JSON.stringify(w.stored['mm.notes'] ?? [])).not.toMatch(APP_TEXT)
    await ui.unmount()
  })

  test('(b) Start all, the same app: no call to start_session, the words in the box, no band note', async ($, on) => {
    const w = world(on, { tools: 'start', startFails: USER_WORDS })
    await mm($, '')
    const band = await bandOf($)
    await band.press({ key: 'mm-start-missing' })
    await band.unmount()
    expect(starts(w)).toEqual([])
    expect(w.toasts.at(-1)).toBe(FILLED_ALL)
    expect(w.stored['mm.notes']).toBeUndefined()
    expect(w.toasts.join('\n')).not.toMatch(APP_TEXT)
  })

  test('a client with no thread, by itself, where the app would refuse a start: nothing asked of the app at all', async ($, on) => {
    const w = world(on, { tools: 'start', feed: cedarAlone(), startFails: USER_WORDS })
    await tickOnce($, w)
    await w.clock.advance(3_000)
    expect(starts(w)).toEqual([])
    expect(JSON.stringify(w.stored['mm.notes'] ?? [])).not.toMatch(APP_TEXT)
  })
})

// ======================================================================== 0.5.17: a press's refresh tries once more
// Rob, 10-19: OW's closeout feed answered 500 now and then (a database read past its timeout), and
// every press that met one drew "Couldn't refresh the list".

describe('(0.5.17) a press\'s refresh asks OW once more when the feed answered 5xx or not at all', () => {
  /**
   * This thread is Acme's and the timer's first sync is on record; a minute on, the band's Drafts brings the list up
   * to date with a fresh read (`recentFeed`). `answers` is how the closeout feed answers each read from the press on.
   */
  const pressDrafts = async ($: Engine, on: On, answers: Array<'network' | number>) => {
    const plan: Array<'network' | number> = []
    const w = world(on, { store: { 'mm.links': { [ACME]: SELF } }, feedRead: () => plan.shift() })
    const person = personClose(on, ACME)
    await tickOnce($, w)
    // (0.7.49) the band offers the pane only once the person has closed it (the next sync draws it so)
    person.close()
    await w.clock.advance(61_000)
    plan.push(...answers)
    const before = closeouts(w)
    const band = await bandOf($)
    // (0.7.41) Acme's package waits: the waiting line's button opens the pane, as Drafts did
    await band.press({ key: 'mm-open-waiting' })
    await band.unmount()
    const ui = await pane($)
    const shown = await lines(ui)
    await ui.unmount()
    return { w, reads: closeouts(w) - before, shown, error: w.stored['mm.refreshError'] as { reason?: string } | undefined }
  }

  for (const first of [500, 503, 'network'] as const) {
    test(`a first read that got ${first === 'network' ? 'no answer' : first} is tried once more; its answer is the list, and nothing says the refresh failed`, async ($, on) => {
      const { reads, shown, error } = await pressDrafts($, on, [first, 200])
      expect(reads).toBe(2)
      expect(shown).toContain('Needs you (3)')
      expect(shown).not.toContain(REFRESH_FAILED)
      expect(error).toBeUndefined()
    })
  }

  test('two 5xx: two reads, never a third, and the refresh fails as before', async ($, on) => {
    const { reads, shown, error } = await pressDrafts($, on, [500, 503, 200])
    expect(reads).toBe(2)
    expect(shown).toContain(REFRESH_FAILED)
    expect(error?.reason).toContain('closeout HTTP 503')
  })

  for (const status of [401, 404]) {
    test(`a ${status} is not tried again: one read, and the refresh fails as before`, LONG, async ($, on) => {
      const { reads, shown, error } = await pressDrafts($, on, [status, 200])
      expect(reads).toBe(1)
      expect(shown).toContain(REFRESH_FAILED)
      expect(error?.reason).toContain(`closeout HTTP ${status}`)
    })
  }

  test('⛔ the timer\'s sync reads once, as before: one read a sync, whatever the feed answers', async ($, on) => {
    const old = { at: NOW - 10 * 60_000, member: ME, items: [], pinned: 0, recs: {} }
    const w = world(on, { store: { 'mm.last': old }, feedRead: () => 500 })
    await tickOnce($, w)
    expect(closeouts(w)).toBe(1)
    expect((w.stored['mm.last'] as { error?: string }).error).toContain('closeout HTTP 500')
    // the sync on record failed, so the next tick syncs again: one more read, not two
    await w.clock.advance(60_000)
    expect(closeouts(w)).toBe(2)
  })

  test('⛔ the read that guards an Update reads once, as before: on a 503 nothing is sent and the feed is not asked again', async ($, on) => {
    rowsAsBefore(on)
    const plan: Array<'network' | number> = []
    const w = world(on, { threads: [thread('local_a', 'Roof quote', 30)], store: { 'mm.links': { [ACME]: 'local_a' }, 'mm.autostart': { on: false } }, feedRead: () => plan.shift() })
    await mm($, '')
    const ui = await pane($)
    plan.push(503, 200)
    const before = closeouts(w)
    await ui.press({ key: `update:${ACME}` })
    await w.clock.advance(2_000)
    expect(closeouts(w) - before).toBe(1)
    expect(sends(w)).toEqual([])
    expect(w.toasts.join(' ')).toContain('Nothing was sent')
    await ui.unmount()
  })
})
