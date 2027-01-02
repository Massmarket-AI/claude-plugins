// ⛔ (0.7.100, Rob 2026-12-02: "I have to sit here and wait and give all the approvals, and the approvals come like one chunk at a
// time over a long period of time", and "I do also want to increase the accuracy, though. I'm not trying to shortcut the quality
// here.") The profile-switch routine's starts go up as cards the bridge puts up, all at once (`mm cards <file>`), and the routine's
// plan is made in the background as soon as the bridge sees the switch, before he types (`precomputeSwitchPlan`). These tests pin
// both, and run the routine's start step on a fixture of the 12-02 switch: every card up in one pass, nothing started, nothing
// sent, and the thread waits for no press.

import type { On } from 'claude-code'
import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import {
  CARDS_BACKGROUND, CARD_NO_FOLDER, CARD_PIN_NOTE, CARD_SELF_STEP, TOP_LEVEL_STEP, cardPrompt, cardsAnswer, readCardsFile,
  switchPlanFiles, switchPromptLine, withTopLevelStep,
} from './threads'
import type { WorldOptions } from './register-world.test-helper'
import {
  NOW, HOUR, ACME, BOLT, CEDAR, SELF, DAYS, PROFILE_A, PROFILE_B, thread, feed, world, tool, mm, starts, proposals, sends, tickOnce, profileRec,
  cedarAlone, sessionCalls, kickoffsOf,
} from './register-world.test-helper'

const HOME = '/home/someone'
const PACKETS = `${HOME}/Desktop/qa-packets/profile-switch-2026-12-02`
const brief = (name: string) => `${PACKETS}/briefs/${name}.md`
const SCRIPT = `${HOME}/.claude/skills/profile-switch/switch-plan.py`
const FILES = switchPlanFiles(HOME)

/** The 12-02 switch's starts: eight lanes, one per finish line, and one client's thread. */
const LANES = ['OW fixes', 'Handover build', 'Auto-booking', 'Seat launches', 'Targeting', 'Bridge', 'HighLevel-native OW', 'Security']
const slug = (t: string) => `lane-${t.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
const laneEntry = (t: string) => ({ title: `Lane: ${t}`, prompt: `Lane: ${t}. Done when its brief's Done when line is met.\nRead and follow your brief: ${brief(slug(t))}`, brief: brief(slug(t)), pin: true })
const ACME_ENTRY = { title: 'Acme Roofing: reply to the client', prompt: `[mm-link ${ACME}]\nRead and follow your brief: ${brief('acme-roofing')}`, client: ACME }
const ROUTINE = { cards: [...LANES.map(laneEntry), ACME_ENTRY] }
const CARDS_FILE = `${PACKETS}/cards.json`
const onDisk = (text: string) => ({ text, mtimeMs: NOW - HOUR })
const briefFiles = Object.fromEntries([...LANES.map(t => [brief(slug(t)), onDisk(`# ${t}\nDone when: ...`)]), [brief('acme-roofing'), onDisk('# Acme')]])
const withCards = (cards: unknown, more: Partial<WorldOptions> = {}) =>
  ({ tools: 'start' as const, ...more, files: { ...briefFiles, [CARDS_FILE]: onDisk(JSON.stringify(cards)), ...(more.files ?? {}) } }) satisfies WorldOptions

/** The background work a call left running (the plan's two runs, its writes): every pending promise settles. */
const drain = async () => {
  for (let i = 0; i < 40; i++) await new Promise(resolve => setTimeout(resolve, 1))
}

describe('0.7.100: the cards file, read entry by entry', () => {
  test('a list or {"cards": [...]}; each entry on its own: a lane is pinned, a client never (its marker read from the prompt or put first), a brief may start with ~/', () => {
    const read = readCardsFile(JSON.stringify([laneEntry('Bridge'), { title: 'Bolt', prompt: `[mm-link ${BOLT}] go`, pin: true }, { title: 'Acme', prompt: 'go', client: ACME, brief: '~/b.md' }]), HOME)
    expect('entries' in read).toBe(true)
    if (!('entries' in read)) return
    expect(read.entries).toEqual([
      { ok: true, entry: { title: 'Lane: Bridge', prompt: laneEntry('Bridge').prompt, pin: true, brief: brief('lane-bridge') } },
      { ok: true, entry: { title: 'Bolt', prompt: `[mm-link ${BOLT}] go`, pin: false, client: BOLT } },
      { ok: true, entry: { title: 'Acme', prompt: `[mm-link ${ACME}]\ngo`, pin: false, brief: `${HOME}/b.md`, client: ACME } },
    ])
    expect(readCardsFile(JSON.stringify({ cards: [laneEntry('Bridge')] }), HOME)).toEqual({ entries: [read.entries[0]] })
  })

  test('what cannot be a card is named and the rest still read: no title, no prompt, a folder, another client\'s marker, a brief that is not a full path', () => {
    const read = readCardsFile(
      JSON.stringify([
        { prompt: 'x' },
        { title: 'No prompt' },
        { title: 'Elsewhere', prompt: 'x', cwd: '/Users/rob/Projects/onboarding-wizard' },
        { title: 'Two clients', prompt: `[mm-link ${BOLT}] x`, client: ACME },
        { title: 'Relative', prompt: 'x', brief: 'briefs/x.md' },
        'a string',
        laneEntry('Bridge'),
      ]),
      HOME,
    )
    if (!('entries' in read)) throw new Error('no entries')
    expect(read.entries.map(r => (r.ok ? 'ok' : `${r.title}: ${r.why}`))).toEqual([
      'entry 1: no title',
      'No prompt: no prompt',
      `Elsewhere: ${CARD_NO_FOLDER}`,
      'Two clients: its prompt opens with another client\'s [mm-link] marker',
      'Relative: its "brief" is not a full path',
      'entry 6: not an object',
      'ok',
    ])
    expect(readCardsFile('not json', HOME)).toEqual({ error: 'The cards file is not JSON.' })
    expect(readCardsFile('{"start": []}', HOME)).toEqual({ error: 'The cards file holds no list of cards (a JSON list, or {"cards": [...]}).' })
    expect(readCardsFile('[]', HOME)).toEqual({ error: 'The cards file lists no cards.' })
  })

  test('a card\'s prompt: a lane detaches itself and is told who pins it; its brief is named once; a client\'s keeps its marker first and the client step', () => {
    const lane = laneEntry('Bridge')
    expect(cardPrompt({ ...lane, pin: true })).toBe(`${lane.prompt}\n\n${CARD_SELF_STEP}\n\n${CARD_PIN_NOTE}`)
    expect(cardPrompt({ title: 'x', prompt: 'Lane: x.', brief: brief('x'), pin: false })).toBe(`Lane: x.\nRead and follow your brief: ${brief('x')}\n\n${CARD_SELF_STEP}`)
    const client = cardPrompt({ title: 'Acme', prompt: `[mm-link ${ACME}]\nRead and follow your brief: ${brief('acme-roofing')}`, pin: false, client: ACME })
    expect(client).toBe(withTopLevelStep(`[mm-link ${ACME}]\nRead and follow your brief: ${brief('acme-roofing')}`))
    expect(client.startsWith(`[mm-link ${ACME}]`)).toBe(true)
    expect(client).toContain(TOP_LEVEL_STEP)
    expect(client).not.toContain(CARD_PIN_NOTE)
    // the app's proposal needs a background of at least 80 characters
    expect(CARDS_BACKGROUND.length).toBeGreaterThanOrEqual(80)
  })

  test('the answer: how many went up, one line per entry with its task id, and what to do when one starts', () => {
    const said = cardsAnswer(
      [
        { title: 'Lane: Bridge', state: 'up', taskId: 'task_00000001', pin: true },
        { title: 'Acme Roofing: reply to the client', state: 'up', taskId: 'task_00000002', pin: false, client: ACME },
        { title: 'Elsewhere', state: 'invalid', why: CARD_NO_FOLDER },
        { title: 'Refused', state: 'refused', why: 'not now' },
      ],
      NOW,
    )
    expect(said.split('\n')).toEqual([
      'Put up 2 start cards at once: nothing started and nothing sent, and this thread waits for none of them. The person presses each one, in any order, here or from the phone.',
      '- task_00000001 "Lane: Bridge": a lane: pin it when it starts',
      '- task_00000002 "Acme Roofing: reply to the client": a client\'s thread: the bridge links and pins it',
      `- "Elsewhere": not put up: ${CARD_NO_FOLDER}`,
      '- "Refused": the app refused it: not now',
      'When the app\'s note says "The user started your proposal <task_id> (...) as session <id>", pin that session with mcp__ccd_sidebar__set_pinned (pinned true) if its line above says "a lane: pin it". Detach nothing: each thread detaches itself, and the app refuses a detach from here. A client\'s thread is the bridge\'s to pin.',
      'Start each entry that needs another folder with start_session after this, all in one message.',
    ])
  })
})

describe('0.7.100: mm cards puts up every start of the switch routine at once', () => {
  test('DRY RUN of the 12-02 switch: 9 entries, one tool call, 9 cards in the file\'s order (8 lanes, 1 client); nothing started, sent or waited on', async ($, on) => {
    const w = world(on, withCards(ROUTINE))
    const said = await tool($, `cards ${CARDS_FILE}`)
    const cards = proposals(w)
    expect(cards).toHaveLength(9)
    expect(cards.map(c => c.args.title)).toEqual([...LANES.map(t => `Lane: ${t}`), 'Acme Roofing: reply to the client'])
    // each one a proposal the bridge made: own_initiative, fresh, no folder; its prompt as `cardPrompt` builds it
    for (const c of cards) {
      expect(Object.keys(c.args).sort()).toEqual(['background', 'context', 'initiation', 'prompt', 'title'])
      expect(c.args).toMatchObject({ initiation: 'own_initiative', context: 'fresh', background: CARDS_BACKGROUND })
    }
    expect(cards[0]?.args.prompt).toBe(cardPrompt({ ...laneEntry('OW fixes'), pin: true }))
    expect(String(cards[8]?.args.prompt).startsWith(`[mm-link ${ACME}]\nRead and follow your brief: ${brief('acme-roofing')}`)).toBe(true)
    // ⛔ the thread waits for no press: no start_session the app would hold it on, and the answer is back with every card up
    expect(starts(w)).toEqual([])
    expect(sends(w)).toEqual([])
    expect(w.minted()).toEqual([])
    const lines = said.split('\n')
    expect(lines[0]).toBe('Put up 9 start cards at once: nothing started and nothing sent, and this thread waits for none of them. The person presses each one, in any order, here or from the phone.')
    expect(lines.slice(1, 10)).toEqual([...LANES.map((t, i) => `- task_${String(i + 1).padStart(8, '0')} "Lane: ${t}": a lane: pin it when it starts`), '- task_00000009 "Acme Roofing: reply to the client": a client\'s thread: the bridge links and pins it'])
    expect(Object.values(w.stored['mm.cardsUp'] as Record<string, { taskId: string; by: string }>).map(c => [c.taskId, c.by])).toEqual(cards.map((_, i) => [`task_${String(i + 1).padStart(8, '0')}`, SELF]))
  })

  test('⛔ never twice: the routine run again puts up no second card (each named with its task id); " again" puts them up anew', async ($, on) => {
    const w = world(on, withCards(ROUTINE))
    await tool($, `cards ${CARDS_FILE}`)
    await w.clock.advance(5 * 60_000)
    const said = await tool($, `cards ${CARDS_FILE}`)
    expect(proposals(w)).toHaveLength(9)
    expect(said.split('\n')[0]).toBe('Put up 0 start cards at once (9 already up): nothing started and nothing sent, and this thread waits for none of them. The person presses each one, in any order, here or from the phone.')
    expect(said).toContain('- task_00000001 "Lane: OW fixes": already up from this thread since ')
    await tool($, `cards ${CARDS_FILE} again`)
    expect(proposals(w)).toHaveLength(18)
    // a day on, the record is gone: the same file puts them up again
    await w.clock.advance(13 * HOUR)
    await tool($, `cards ${CARDS_FILE}`)
    expect(proposals(w)).toHaveLength(27)
  })

  test('⛔ (0.7.127) a client whose bridge card is already up (the 12-12 Devon Stone pair): no second card, named with that card\'s id; the lanes still go up; " again" puts it up', async ($, on) => {
    const bridgeCard = { projectId: ACME, signature: 'sig of acme', taskId: 'task_0000cafe', threadId: 'local_other', at: NOW - 30 * 60_000, prompt: `[mm-link ${ACME}] a kickoff`, auto: true, gen: 4, need: 'start' }
    const w = world(on, withCards(ROUTINE, { store: { 'mm.chips': [bridgeCard] } }))
    const said = await tool($, `cards ${CARDS_FILE}`)
    expect(proposals(w).map(c => c.args.title)).toEqual(LANES.map(t => `Lane: ${t}`))
    expect(said.split('\n')[0]).toBe('Put up 8 start cards at once (1 already up): nothing started and nothing sent, and this thread waits for none of them. The person presses each one, in any order, here or from the phone.')
    expect(said).toContain('- task_0000cafe "Acme Roofing: reply to the client": the bridge\'s own card for this client is up since ')
    expect(said).toContain(', so no second card was put up (a client\'s thread: the bridge links and pins it). Add " again" after the file only if that card is gone.')
    // a superseded one (the person started from it) or the same client's card gone: put up as before
    await tool($, `cards ${CARDS_FILE} again`)
    expect(proposals(w).filter(c => c.args.title === 'Acme Roofing: reply to the client')).toHaveLength(1)
  })

  test('(0.7.127) a bridge chip already superseded is no card up: the client\'s card goes up', async ($, on) => {
    const spent = { projectId: ACME, signature: 'sig of acme', taskId: 'task_0000cafe', threadId: 'local_other', at: NOW - 30 * 60_000, prompt: `[mm-link ${ACME}] a kickoff`, auto: true, gen: 4, need: 'start', superseded: true }
    const w = world(on, withCards(ROUTINE, { store: { 'mm.chips': [spent] } }))
    await tool($, `cards ${CARDS_FILE}`)
    expect(proposals(w)).toHaveLength(9)
  })

  test('what cannot be a card is named and the rest go up: a folder (start_session instead), a brief not on disk, the same card twice, a card the app refuses', async ($, on) => {
    const cards = [
      laneEntry('Bridge'),
      { title: 'OW worktree build', prompt: 'x', cwd: '/Users/rob/Projects/onboarding-wizard-wt' },
      { title: 'No brief', prompt: 'x', brief: brief('missing') },
      laneEntry('Bridge'),
      laneEntry('Security'),
    ]
    const w = world(on, withCards(cards, { cardRefuses: a => (a.title === 'Lane: Security' ? 'The app could not show this card now.' : undefined) }))
    const said = await tool($, `cards ${CARDS_FILE}`)
    expect(proposals(w).map(c => c.args.title)).toEqual(['Lane: Bridge', 'Lane: Security'])
    expect(said.split('\n')).toEqual([
      'Put up 1 start card at once: nothing started and nothing sent, and this thread waits for none of them. The person presses each one, in any order, here or from the phone.',
      '- task_00000001 "Lane: Bridge": a lane: pin it when it starts',
      `- "OW worktree build": not put up: ${CARD_NO_FOLDER}`,
      `- "No brief": not put up: its brief ${brief('missing')} is not on disk`,
      '- "Lane: Bridge": not put up: the same card is in the file twice',
      '- "Lane: Security": the app refused it: The app could not show this card now.',
      'When the app\'s note says "The user started your proposal <task_id> (...) as session <id>", pin that session with mcp__ccd_sidebar__set_pinned (pinned true) if its line above says "a lane: pin it". Detach nothing: each thread detaches itself, and the app refuses a detach from here. A client\'s thread is the bridge\'s to pin.',
      'Start each entry that needs another folder with start_session after this, all in one message.',
    ])
    expect(starts(w)).toEqual([])
  })

  test('nothing is put up for a file that cannot be read, a path that is not full, or an unattended run', async ($, on) => {
    const w = world(on, { ...withCards(ROUTINE), env: { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', HOME, MM_UNATTENDED: '1' } })
    expect(await tool($, `cards ${PACKETS}/none.json`)).toMatch(/^Could not read the cards file .*none\.json: .*\. Nothing was put up\.$/)
    expect(await tool($, 'cards cards.json')).toMatch(/^"cards\.json" is not a full path\. /)
    expect(await tool($, 'cards')).toMatch(/^Give the full path of the cards file: mm cards <file>\./)
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    expect(await tool($, `cards ${CARDS_FILE}`)).toBe('Cards are for a person\'s own thread: this run is unattended, so nothing was put up.')
    expect(proposals(w)).toEqual([])
  })

  test('a session with spawn_task alone gets the app\'s chips, as mintChip makes them', async ($, on) => {
    const w = world(on, withCards({ cards: [laneEntry('Bridge')] }, { tools: 'spawn' }))
    const said = await tool($, `cards ${CARDS_FILE}`)
    expect(w.minted().map(c => c.args.title)).toEqual(['Lane: Bridge'])
    expect(w.minted()[0]?.args).toEqual({ title: 'Lane: Bridge', tldr: 'Started from the switch routine: Lane: Bridge', prompt: cardPrompt({ ...laneEntry('Bridge'), pin: true }) })
    expect(said).toContain('- task_00000001 "Lane: Bridge": a lane: pin it when it starts')
  })

  test('a card the app has not answered in 15 seconds: named as waiting; once the app answers it is on record, so the routine run again puts up no second one', async ($, on) => {
    const w = world(on, withCards({ cards: [laneEntry('Bridge')] }, { cardTakesMs: 20_000 }))
    const said = tool($, `cards ${CARDS_FILE}`)
    await w.clock.advance(16_000)
    expect((await said).split('\n')[1]).toBe('- "Lane: Bridge": the app has not answered yet, so its card may still show; a lane: pin it when it starts')
    await w.clock.advance(5_000)
    await drain()
    expect(Object.values(w.stored['mm.cardsUp'] as Record<string, { taskId: string }>).map(c => c.taskId)).toEqual(['task_00000001'])
    const again = await tool($, `cards ${CARDS_FILE}`)
    expect(again).toContain('- task_00000001 "Lane: Bridge": already up from this thread since ')
    expect(proposals(w)).toHaveLength(1)
  })

  test('a tool listing that names neither tool: spawn_task is refused as missing, and the card goes up with start_session, as do the rest', async ($, on) => {
    const w = world(on, withCards({ cards: [laneEntry('Bridge'), laneEntry('Security')] }, { toolsUnlisted: true }))
    const said = await tool($, `cards ${CARDS_FILE}`)
    expect(w.calls.filter(c => c.tool === 'spawn_task').map(c => c.args.title)).toEqual(['Lane: Bridge'])
    expect(proposals(w).map(c => c.args.title)).toEqual(['Lane: Bridge', 'Lane: Security'])
    expect(said.split('\n')[0]).toBe('Put up 2 start cards at once: nothing started and nothing sent, and this thread waits for none of them. The person presses each one, in any order, here or from the phone.')
  })

  test('the mm tool names cards for the model', async ($, on) => {
    const w = world(on, { tools: 'start' })
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    expect(w.registered.join('\n')).toContain('"cards <file>" (starts and sends nothing) is how the profile-switch routine starts its threads')
  })
})

describe('0.7.127: one card per client across a switch: the bridge\'s own no-thread card and the routine\'s switch card never both', () => {
  // ⛔ (0.7.127, the 12-12 switch: Devon Stone had this card from 12:09 AM and the routine's own from 12:45 AM, and Rob pressed both)
  const switchCard = (at: number) => ({ 'mm.cardsUp': { k1: { taskId: 'task_0000beef', title: 'Cedar Dental: reply to the client', at, by: 'local_routine', pin: false, client: CEDAR } } })
  test('(0.7.127) a client whose switch card is up (mm cards): no card of its own, tick after tick', async ($, on) => {
    const w = world(on, { tools: 'start', feed: cedarAlone(), store: switchCard(NOW - 60_000) })
    await tickOnce($, w)
    for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
    expect(sessionCalls(w)).toEqual([])
    expect(starts(w)).toEqual([])
  })

  test('(0.7.127) its own card already up when the switch card goes up: withdrawn on the next tick', async ($, on) => {
    const w = world(on, { tools: 'start', feed: cedarAlone() })
    await tickOnce($, w)
    for (let i = 0; i < 2; i++) await w.clock.advance(60_000)
    expect(sessionCalls(w).length).toBe(1)
    const minted = ((w.stored['mm.chips'] as Array<{ taskId: string }>)[0]?.taskId) ?? ''
    w.stored['mm.cardsUp'] = switchCard(NOW + 2 * 60_000)['mm.cardsUp']
    for (let i = 0; i < 2; i++) await w.clock.advance(60_000)
    expect(w.calls.filter(c => c.tool === 'dismiss_task').map(c => c.args.task_id)).toEqual([minted])
    expect(sessionCalls(w).length).toBe(1)
  })

})

describe('0.7.127: a thread of this profile is never called away when the sync cannot tell which profile it runs in (12-12: Devon Marsh)', () => {
  test('this thread\'s own record unreadable: Cedar\'s thread here, which the app does not list, is not "in another profile", and kickoffs hands out no away client', async ($, on) => {
    const w = world(on, {
      tools: 'start',
      feed: cedarAlone(),
      threads: [thread('local_other', 'Unrelated notes', 100)],
      // (no record of this thread's own: which profile it runs in cannot be told)
      files: { ...profileRec(PROFILE_B, 'local_here') },
      store: { 'mm.profile': { dir: PROFILE_B, since: NOW - DAYS, from: PROFILE_A }, 'mm.links': { [CEDAR]: 'local_here' }, 'mm.titles': { local_here: 'Cedar build' } },
    })
    await mm($, '')
    const last = w.stored['mm.last'] as { away?: Array<{ projectId: string }>; recs: Record<string, { away?: boolean }> }
    expect((last.away ?? []).map(a => a.projectId)).not.toContain(CEDAR)
    expect(last.recs[CEDAR]?.away).not.toBe(true)
    expect((await kickoffsOf($)).map(k => k.arguments.prompt).filter(p => p.includes('is in another Claude profile'))).toEqual([])
  })
})

describe('0.7.100: the switch plan is made before the person types', () => {
  const PLAN = JSON.stringify({ switch_at: NOW, start: [], step2_unpin: [] })
  const TRIAGE = '=== Lane thread | clock=False\n-- 83684e26 | last words\n'
  type Runs = { plan?: { exitCode: number; stdout?: string; stderr?: string; truncated?: boolean }; triage?: { exitCode: number; stdout?: string; stderr?: string } }
  /** In profile B, the sync last in A; the control tower's script installed (`script`), answering as `runs` says. */
  const inB = (on: On, runs: Runs = {}, more: Partial<WorldOptions> = {}) =>
    world(on, {
      tools: 'start',
      // nothing due for anyone: the bridge's own Start card for a client with no thread stays out of these tests
      feed: feed({ drafts: [], mail: [], tickets: {}, threads: [] }),
      threads: [thread('local_other', 'Unrelated notes', 100)],
      files: { ...profileRec(PROFILE_B, SELF), [SCRIPT]: onDisk('#!/usr/bin/env python3\n'), ...(more.files ?? {}) },
      store: { 'mm.profile': { dir: PROFILE_A, since: NOW - DAYS }, ...(more.store ?? {}) },
      switchPlan: argv => (argv.includes('--json') ? (runs.plan ?? { exitCode: 0, stdout: PLAN }) : (runs.triage ?? { exitCode: 0, stdout: TRIAGE })),
      ...(more.env ? { env: more.env } : {}),
    })
  const planRuns = (w: { argvs: () => string[][] }) => w.argvs().filter(a => a.some(x => x.endsWith('/switch-plan.py')))
  const writtenTo = (w: { written: Array<{ path: string; text: string }> }, path: string) => w.written.filter(f => f.path === path).map(f => f.text)
  const statusOf = (w: { written: Array<{ path: string; text: string }> }) => JSON.parse(writtenTo(w, FILES.status).at(-1) ?? '{}') as Record<string, unknown>
  const routineOf = (text: string | undefined): string => String(text ?? '').split('\n\n').slice(1).join('\n\n')
  /** The first pass records the switch into B; the next one hands it over (`mm.switchPins`), and begins the plan. */
  const handOver = async ($: Parameters<typeof tickOnce>[0], w: Parameters<typeof tickOnce>[1]) => {
    await tickOnce($, w)
    await mm($, '')
    await drain()
  }

  test('the pass that hands the switch over begins the plan in the background: --json and --triage --no-packets for --at the switch; both files, then the status "ready"; once a switch', async ($, on) => {
    const w = inB(on)
    await handOver($, w)
    const since = (w.stored['mm.profile'] as { since: number }).since
    expect((w.stored['mm.switchPins'] as { since: number }).since).toBe(since)
    expect(planRuns(w)).toEqual([
      ['python3', SCRIPT, '--at', String(since), '--json'],
      ['python3', SCRIPT, '--at', String(since), '--triage', '--no-packets'],
    ])
    expect(writtenTo(w, FILES.plan)).toEqual([PLAN])
    expect(writtenTo(w, FILES.triage)).toEqual([TRIAGE])
    expect(JSON.parse(writtenTo(w, FILES.status)[0] ?? '{}')).toMatchObject({ at: since, state: 'running', plan: FILES.plan, triage: FILES.triage })
    expect(statusOf(w)).toMatchObject({ at: since, state: 'ready', plan_ok: true, triage_ok: true, plan: FILES.plan, triage: FILES.triage })
    expect(w.stored['mm.switchPlan']).toMatchObject({ since, state: 'ready', plan: true, triage: true, by: SELF })
    // the next passes run nothing more
    await w.clock.advance(60_000)
    await mm($, '')
    await drain()
    expect(planRuns(w)).toHaveLength(2)
    // the first prompt he types names the files, for the same --at
    await $.prompt.submit({ text: 'morning', wait: false, origin: { kind: 'composer' } })
    const line = routineOf(w.prompts[0]?.text)
    expect(line).toContain(`"Automatic switch routine" with --at ${since}.`)
    expect(line).toContain(`Its plan for this switch is already being made: read ${FILES.status} first. While it says "running", wait for it (at most 3 minutes); once it says "ready" with "at" ${since}, use ${FILES.plan} as Step 1's plan (switch-plan.py --json) and ${FILES.triage} as its triage (--triage) instead of running the script. Otherwise run the script as the skill says.`)
    expect(line.endsWith('Then answer the message above. Where start_session or that skill is not available, start nothing and say so in one line.')).toBe(true)
    expect(planRuns(w)).toHaveLength(2)
    // ⛔ it starts, sends and pins nothing
    expect(starts(w)).toEqual([])
    expect(proposals(w)).toEqual([])
    expect(sends(w)).toEqual([])
  })

  test('a run that fails or is cut short leaves its file unwritten and says so: the status "failed", which file came out, and why', async ($, on) => {
    const w = inB(on, { triage: { exitCode: 1, stderr: 'Traceback...\nKeyError: cliSessionId\n' }, plan: { exitCode: 0, stdout: '{"cut', truncated: true } })
    await handOver($, w)
    expect(writtenTo(w, FILES.plan)).toEqual([])
    expect(writtenTo(w, FILES.triage)).toEqual([])
    expect(statusOf(w)).toMatchObject({ state: 'failed', plan_ok: false, triage_ok: false, why: 'plan: its output was cut short; triage: exit 1: KeyError: cliSessionId' })
    expect(w.stored['mm.switchPlan']).toMatchObject({ state: 'failed', plan: false, triage: false })
  })

  test('a plan that is not JSON is not written; the triage that came out is', async ($, on) => {
    const w = inB(on, { plan: { exitCode: 0, stdout: 'Traceback: not json' } })
    await handOver($, w)
    expect(writtenTo(w, FILES.plan)).toEqual([])
    expect(writtenTo(w, FILES.triage)).toEqual([TRIAGE])
    expect(statusOf(w)).toMatchObject({ state: 'failed', plan_ok: false, triage_ok: true, why: 'plan: its output is not JSON' })
  })

  test('no script on this computer (a teammate\'s): nothing runs, and the line names no files, as before', async ($, on) => {
    const w = world(on, {
      tools: 'start',
      feed: feed({ mail: [], tickets: {}, threads: [] }),
      threads: [thread('local_other', 'Unrelated notes', 100)],
      files: profileRec(PROFILE_B, SELF),
      store: { 'mm.profile': { dir: PROFILE_A, since: NOW - DAYS } },
    })
    await handOver($, w)
    expect(planRuns(w)).toEqual([])
    expect(w.stored['mm.switchPlan']).toBeUndefined()
    await $.prompt.submit({ text: 'morning', wait: false, origin: { kind: 'composer' } })
    expect(routineOf(w.prompts[0]?.text)).not.toContain('Its plan for this switch')
    expect(routineOf(w.prompts[0]?.text)).toContain('"Automatic switch routine" with --at ')
  })

  test('the switch seen first at his first prompt (the account): the plan begins then, for that --at; the pass that hands the same switch over runs it no second time', async ($, on) => {
    const env = { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', HOME, CLAUDE_CODE_ACCOUNT_UUID: 'acct-b', CLAUDE_CODE_ORGANIZATION_UUID: 'org-b' }
    const w = inB(on, {}, { env, store: { 'mm.account': { key: 'acct-a/org-a', since: NOW - DAYS } } })
    await $.prompt.submit({ text: 'morning', wait: false, origin: { kind: 'composer' } })
    await drain()
    const line = routineOf(w.prompts[0]?.text)
    expect(line).toContain(`"Automatic switch routine" with --at ${NOW}.`)
    expect(line).toContain(`read ${FILES.status} first.`)
    expect(planRuns(w).map(a => a.slice(2))).toEqual([['--at', String(NOW), '--json'], ['--at', String(NOW), '--triage', '--no-packets']])
    expect(statusOf(w)).toMatchObject({ at: NOW, state: 'ready' })
    await handOver($, w)
    expect(w.stored['mm.switchPins']).toBeDefined()
    expect(planRuns(w)).toHaveLength(2)
  })

  test('an unattended run makes no plan', async ($, on) => {
    const w = inB(on, {}, { env: { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', HOME, MM_UNATTENDED: '1' } })
    await handOver($, w)
    expect(planRuns(w)).toEqual([])
  })

  test('the line\'s words, with and without a plan being made', () => {
    const bare = switchPromptLine([], NOW, NOW)
    expect(bare).toContain('It unpins every thread pinned here before the switch and puts up one start card for each piece of work left unfinished in the 48 hours before it (one lane for threads that belong together) and for each client thread that needs you (the mm tool\'s kickoffs: no client that needs you has its thread in the other profile), all at once with the mm tool\'s cards, so nothing waits on a press (Rob, 2026-12-02: "the approvals come like one chunk at a time over a long period of time").')
    expect(bare).not.toContain('Its plan for this switch')
    const pre = switchPromptLine([], NOW, NOW, FILES)
    expect(pre).toContain(`with "at" ${NOW}, use ${FILES.plan}`)
    expect(pre.indexOf('Its plan for this switch')).toBeLessThan(pre.indexOf('Then answer the message above.'))
  })
})
