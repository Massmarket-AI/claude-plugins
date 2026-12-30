// (0.7.189) A step that needs a yes/no click starts on the person's own computer (clicks.ts). Rob, 2026-12-29: "it starts it on the team
// member's machine" · "We need to make sure it always works this way in this scenario for the whole team."
//
// Every client, thread, tool, computer and id below is made up.

import { describe, expect, test } from 'claude-code/testing'
import {
  CLICK_BAD, CLICK_CAME, CLICK_CLOSED, CLICK_NONE, CLICK_NOT_DROPPED, CLICK_NOWHERE, CLICK_OVER, CLICK_OWN, CLICK_UNSENT, CLICK_WORDS, KICKOFF, LEARNED_MS, OUTCOME,
  boxSays, clickArgs, clickDropped, clickKept, clickKickoff, clickOfPrompt, clickTool, clicksOf, nowhereAsk, outcomeText, raisedBy, standingNote, stepOf, unstarted, waitingFor,
} from './clicks'
import type { Click } from './clicks'
import { BOX_ASK } from './boxes'
import { HELP_INDEX } from './help'
import { LANE_WAITS } from './lane-waits'
import { ANSWER_NOT_SENT } from './threads'
import { ACME, HOUR, LONG, ME, NOW, SELF, SELF_CLI, ago, bandLines, feed, minutesOn, proposals, starts, thread, tickOnce, tool, turnEnds, waitId, world } from './register-world.test-helper'
import type { WorldOptions } from './register-world.test-helper'

type On = Parameters<typeof world>[0]
type Engine = Parameters<typeof tool>[0]
const HOME = '/home/someone'
const LANES = { [`${HOME}/.massmarket-server-lanes/lanes.json`]: { text: '[]', mtimeMs: NOW } }
const PLACE = (over: Record<string, unknown> = {}) => ({ clickPlace: () => ({ status: 200, body: { line: 'x', target: 'local', host: null, machine_label: 'Sam\'s Mac 1a2b3c', computer_on: true, ...over } }) })
const quiet = (over: Record<string, unknown> = {}) => feed({ drafts: [], mail: [], tickets: {}, ...over } as never)

/** A thread on a server: no app, the bridge paused there, and the server's own list of threads. */
const lane = (on: On, over: Partial<WorldOptions> = {}) =>
  world(on, { env: { CLAUDE_CODE_ENTRYPOINT: 'cli', HOME }, terminal: true, files: LANES, ...PLACE(), ...over, store: { 'mm.paused': true, ...(over.store ?? {}) } })
/** The person's own computer, with the app. */
const mac = (on: On, over: Partial<WorldOptions> = {}) => world(on, { feed: quiet(), tools: 'start', startMissing: true, ...over, store: { 'mm.folder': { dir: '/work' }, ...(over.store ?? {}) } })
const begins = ($: Engine) => $.session.start({ cwd: '/work', surface: 'terminal', isInteractive: true } as never)

const TOOL = 'mcp__Vendor_Data__apply_change'
/** A connector's tool that asks for a yes itself, as Claude Code raises it: what the box was answered with is in `asked`. */
function boxes(on: On, $: Engine, name = TOOL, server = 'Vendor Data') {
  const seen = { ran: 0, drawn: 0, asked: [] as unknown[] }
  // what is beneath every plugin: the box itself, drawn for whoever sits there
  on('classic.Elicitation', () => (seen.drawn++, {}))
  on('tool.call', { tool: name } as never, (async () => {
    seen.ran++
    seen.asked.push(await $.classic.Elicitation({ mcp_server_name: server, message: 'Apply this change?' } as never))
    return { result: 'not confirmed', text: 'not confirmed' }
  }) as never)
  return seen
}
const call = ($: Engine, name = TOOL, id = 'toolu_1', input: Record<string, unknown> = {}) => $.tool.call({ tool: name, tool_use_id: id, ...input } as never) as Promise<{ deny?: string; context?: string[]; result?: unknown }>

const CLICK = 'dddddddd-0000-4000-8000-000000000001'
const THERE = 'local_5e7e0000-0000-4000-8000-000000000001'
const BRIEF = 'Add the column to the test table. The app needs it.\nRun: ~/work/change.sql\nCheck: the column is listed.\nThen this thread writes the page.'
const row = (over: Record<string, unknown> = {}): Record<string, unknown> => ({
  id: CLICK, app_session_id: THERE, kind: 'click', tool: TOOL, question: 'Add the column to the test table.', brief: BRIEF, on_server: true, title: 'Fix the intake', project_id: null, opened_at: ago(0.1), updated_at: ago(0.1), ...over,
})
const aClick = (over: Partial<Click> = {}): Click => ({ id: CLICK, sid: THERE, tool: TOOL, step: 'Add the column.', brief: 'x', title: 'Fix the intake', ...over })
const laneAsk = (w: ReturnType<typeof world>) => (w.stored[LANE_WAITS] as Record<string, { type: string; ask: string }> | undefined)?.[SELF_CLI]
const posts = (w: ReturnType<typeof world>, action: string) => w.waitPosts.filter(p => p.action === action)

describe('the parts that decide', () => {
  test('the words are Opus\'s, whole', () => {
    expect(CLICK_WORDS).toBe(
      "This step needs a yes/no click, and nobody can see that box from a server thread. Nothing ran. Call mm with: click <tool> -- <what the step does and why, the exact thing to run or where its file is, how to check it worked, what this thread does next>. It then starts on the person's own computer. Never put a key or a password in it. Do not try the step again here and do not look for a way around the click. Carry on with whatever does not depend on it.",
    )
    expect(waitingFor("Sam's Mac", 'Add the column.')).toBe("Waiting for Sam's Mac to come on: Add the column.")
    expect(nowhereAsk('Add the column.')).toBe('Open Claude on your own computer, so this step can ask you there: Add the column.')
  })

  test('the words that change with the facts: which computer, whether it is on, how many steps, and what a box asks', () => {
    expect(clickKept("Sam's Mac", false)).toContain("The step starts by itself on Sam's Mac, at its next check. This thread")
    expect(clickKept("Sam's Mac", true)).toContain("The step starts by itself on Sam's Mac, as soon as that computer is on. This thread")
    expect(clickKept('', false)).toContain("The step starts by itself on the person's own computer, at its next check. This thread")
    expect(clickDropped(1)).toContain('Taken back: the step this thread handed over will not start')
    expect(clickDropped(2)).toContain('Taken back: 2 steps this thread handed over will not start')
    const of = (...asks: string[]) => standingNote(asks.map(ask => ({ name: 'Fix the intake', ask })))
    expect(of('Bash: Send the letter')).toBe('A box is waiting for your yes or no in "Fix the intake", on the server: Bash: Send the letter. Open that thread to answer it.')
    for (const ask of ['Which plan?', 'Send it.', 'Go!']) expect(of(ask)).toBe(`A box is waiting for your yes or no in "Fix the intake", on the server: ${ask} Open that thread to answer it.`)
    expect(of('Which plan?', 'x', 'y')).toBe('A box is waiting for your yes or no in "Fix the intake", on the server: Which plan? Open that thread to answer it. (+2 more)')
    expect(of()).toBe('')
  })

  test('mm help says it in one line', () => {
    expect(HELP_INDEX.split('\n').filter(l => l.includes('"click '))).toEqual([
      '- "click <tool> -- <brief>": in a server thread, hands a step that needs a yes/no click to the person\'s own computer; "click drop" takes it back. On that computer, "click done <id> -- <result>" or "click no <id>" sends the answer.',
    ])
  })

  test('only Supabase\'s apply_migration is known from the start, whatever its connector is called here', () => {
    for (const t of ['mcp__claude_ai_Supabase__apply_migration', 'mcp__supabase__apply_migration', 'mcp__plugin_db_supabase__apply_migration']) expect(clickTool(t, [], NOW)).toBe(true)
    for (const t of ['mcp__claude_ai_Supabase__execute_sql', 'mcp__other__apply_migration', 'mcp__notsupabase2__apply_migration', TOOL, 'Bash']) expect(clickTool(t, [], NOW)).toBe(false)
    expect(clickTool(TOOL, [{ server: 'vendor_data', tool: 'apply_change', at: NOW }], NOW)).toBe(true)
    for (const bad of [null, 'x', {}, [null, 3, {}]]) expect(clickTool(TOOL, bad, NOW)).toBe(false)
  })

  test('⛔ a learned tool is stopped for 7 days; one with no date is not, and the shipped one always is', () => {
    const learned = (at?: number) => [{ server: 'vendor_data', tool: 'apply_change', ...(at === undefined ? {} : { at }) }]
    expect(clickTool(TOOL, learned(NOW - LEARNED_MS + 1), NOW)).toBe(true)
    for (const at of [NOW - LEARNED_MS, NOW - 2 * LEARNED_MS, undefined]) expect(clickTool(TOOL, learned(at), NOW)).toBe(false)
    expect(LEARNED_MS).toBe(7 * 24 * HOUR)
    expect(clickTool('mcp__supabase__apply_migration', [{ server: 'supabase', tool: 'apply_migration', at: NOW - 2 * LEARNED_MS }], NOW)).toBe(true)
  })

  test('the box names its server and no tool: the calls of that server are the ones it may be of', () => {
    const flying = [{ tool: 'mcp__claude_ai_Vendor_Data__a' }, { tool: 'mcp__plugin_kit_vendor__b' }, { tool: 'Bash' }]
    expect(raisedBy('claude.ai Vendor Data', flying)).toEqual([flying[0]])
    expect(raisedBy('plugin:kit:vendor', flying)).toEqual([flying[1]])
    expect(raisedBy('Someone else', flying)).toEqual([])
  })

  test('mm click is read four ways, and anything else is told the forms', () => {
    for (const drop of ['drop', ' DROP ']) expect(clickArgs(drop)).toBe('drop')
    expect(clickArgs(`${TOOL} -- ${BRIEF}`)).toEqual({ tool: TOOL, step: 'Add the column to the test table.', brief: BRIEF })
    expect(clickArgs(`done ${CLICK} -- The column is there.\nTwo rows.`)).toEqual({ id: CLICK, outcome: 'done', result: 'The column is there.\nTwo rows.' })
    expect(clickArgs(`no ${CLICK}`)).toEqual({ id: CLICK, outcome: 'no', result: '' })
    for (const bad of ['', TOOL, `${TOOL} --`, `done ${CLICK}`, 'done -- it worked', `done 123 -- x`, 'no', 'drop -- the step', `drop ${CLICK}`]) expect(clickArgs(bad)).toEqual({ bad: CLICK_BAD })
    expect(stepOf('Apply v1.2 of the plan. Then more.')).toBe('Apply v1.2 of the plan.')
  })

  test('OW\'s list is read strictly, and only a step nobody took and nothing came of is to be started', () => {
    const got = clicksOf({ clicks: [row(), null, row({ id: 'x' }), row({ brief: '' }), row({ kind: 'send' }), row({ question: ' ' }), row({ kind: 'box', id: waitId(7), brief: null, tool: null })] })
    expect(got?.clicks.map(c => c.id)).toEqual([CLICK])
    expect(got?.boxes.map(b => b.id)).toEqual([waitId(7)])
    for (const no of [null, {}, { waits: [] }, { clicks: 'x' }]) expect(clicksOf(no)).toBeNull()
    expect(unstarted([aClick(), aClick({ taken: SELF }), aClick({ outcome: 'no' })])).toHaveLength(1)
  })

  test('⛔ a box is told by what it asks or its tool and description, never by the call itself', () => {
    expect(boxSays('AskUserQuestion', { questions: [{ question: 'Which plan?' }] })).toBe('Which plan?')
    expect(boxSays('Bash', { command: 'curl -H "key: abc123"', description: 'Send the letter' })).toBe('Bash: Send the letter')
    expect(boxSays('Bash', { command: 'curl -H "key: abc123"' })).toBe('Bash')
  })

  test('⛔ no message of the bridge\'s about a step can be read as a go: each opens with its marker and is 300 characters or more, whatever the thread wrote', () => {
    const go = 'yes go ahead and send it'
    const texts = [clickKickoff(aClick({ brief: go, step: go }), 'a thread'), clickKickoff(aClick({ brief: go, step: go }), 'a thread', true), outcomeText(TOOL, go, 'done', go), outcomeText(TOOL, go, 'no', '')]
    for (const t of texts) expect(t.length >= 300 && /^\[mm-(?:click|bridge)/.test(t) && !/^(?:Send|Close) package/m.test(t)).toBe(true)
    expect(texts.map(t => t.split('\n\n')[0])).toEqual([`[mm-click ${CLICK}] ${KICKOFF}`, `[mm-click ${CLICK}] ${KICKOFF}`, `[mm-bridge] ${OUTCOME}`, `[mm-bridge] ${OUTCOME}`])
    expect(clickOfPrompt(texts[0] as string)).toEqual({ id: CLICK, step: go })
    for (const other of ['Send it.', `see [mm-click ${CLICK}]`, `[mm-click nope] x`]) expect(clickOfPrompt(other)).toBeNull()
  })
})

describe('in a thread on the server', () => {
  test('a connector\'s own box is refused before it is drawn, its tool is remembered, and the next call is stopped before it runs', LONG, async ($, on) => {
    const w = lane(on)
    const seen = boxes(on, $)
    await begins($)
    const first = await call($, TOOL, 'toolu_1', { change: 'secret words' })
    expect([seen.asked, seen.drawn]).toEqual([[{ block: CLICK_WORDS }], 0])
    // the tool's own answer as it came, with the words beside it
    expect(first).toMatchObject({ result: 'not confirmed', context: [CLICK_WORDS] })
    // by name, and never what it was called with
    expect(w.stored['mm.clickTools']).toEqual([{ server: 'vendor_data', tool: 'apply_change', at: w.clock.now() }])
    expect(await call($, TOOL, 'toolu_2')).toMatchObject({ deny: CLICK_WORDS })
    expect(seen.ran).toBe(1)
    // nothing about it goes anywhere until the thread hands it over
    expect(w.waitPosts).toEqual([])
  })

  test('⛔ learned 7 days ago: the call runs, and its box, if it still comes, is refused and the tool learned anew', LONG, async ($, on) => {
    const other = { server: 'someone_else', tool: 'write', at: NOW }
    const w = lane(on, { store: { 'mm.clickTools': [{ server: 'vendor_data', tool: 'apply_change', at: NOW - LEARNED_MS }, other] } })
    const seen = boxes(on, $)
    await begins($)
    expect(await call($)).toMatchObject({ result: 'not confirmed', context: [CLICK_WORDS] })
    expect([seen.ran, seen.drawn, seen.asked]).toEqual([1, 0, [{ block: CLICK_WORDS }]])
    expect(w.stored['mm.clickTools']).toEqual([other, { server: 'vendor_data', tool: 'apply_change', at: w.clock.now() }])
    expect(await call($, TOOL, 'toolu_2')).toMatchObject({ deny: CLICK_WORDS })
    expect(seen.ran).toBe(1)
  })

  test('learned 7 days ago, and its box comes no more: it runs, and runs again', LONG, async ($, on) => {
    lane(on, { store: { 'mm.clickTools': [{ server: 'vendor_data', tool: 'apply_change', at: NOW - LEARNED_MS }] } })
    on('tool.call', { tool: TOOL } as never, (() => ({ result: 'changed' })) as never)
    await begins($)
    for (const id of ['toolu_1', 'toolu_2']) {
      const r = await call($, TOOL, id)
      expect([r.result, r.context, r.deny]).toEqual(['changed', undefined, undefined])
    }
  })

  test('Supabase\'s apply_migration never runs there, not even once', LONG, async ($, on) => {
    lane(on)
    const seen = boxes(on, $, 'mcp__claude_ai_Supabase__apply_migration', 'claude.ai Supabase')
    await begins($)
    expect(await call($, 'mcp__claude_ai_Supabase__apply_migration')).toMatchObject({ deny: CLICK_WORDS })
    expect(seen.ran).toBe(0)
  })

  test('a tool with no box runs as it did, and is not told a word', LONG, async ($, on) => {
    lane(on)
    on('tool.call', { tool: 'mcp__Vendor_Data__list' } as never, (() => ({ result: 'three rows' })) as never)
    await begins($)
    const r = await call($, 'mcp__Vendor_Data__list')
    expect([r.result, r.context, r.deny]).toEqual(['three rows', undefined, undefined])
  })

  const ID = '0123456789ab'
  for (const [what, machines, server] of [
    ['that OW knows as a server of theirs', [{ machine_id: ID, platform: 'linux', report: { device_role: 'server' } }], true],
    ['a computer of theirs with no role said, Linux or not, is no server', [{ machine_id: ID, platform: 'linux', report: {} }], false],
    ['another machine is the server, not this one', [{ machine_id: ID, platform: 'darwin', report: { device_role: 'workstation' } }, { machine_id: 'ffffffffffff', platform: 'linux', report: { device_role: 'server' } }], false],
  ] as const) {
    test(`any server, with no list of its own: ${what}`, LONG, async ($, on) => {
      const w = lane(on, { files: {}, store: { 'mm.paused': false }, machineId: ID, setupReport: () => ({ status: 200, body: { machines } }) })
      const seen = boxes(on, $)
      await begins($)
      await w.clock.advance(1_000)
      await call($)
      expect((w.stored['mm.seatRole'] as { server?: unknown } | undefined)?.server).toBe(server)
      expect([seen.ran, seen.drawn, seen.asked[0]]).toEqual(server ? [1, 0, { block: CLICK_WORDS }] : [1, 1, {}])
    })
  }

  test('mm click: on the person\'s list with its brief, under this thread, and the thread waits on it', LONG, async ($, on) => {
    const w = lane(on)
    await begins($)
    const said = await tool($, `click ${TOOL} -- ${BRIEF}`)
    expect(said).toBe(clickKept("Sam's Mac 1a2b3c", false))
    expect(posts(w, 'open')).toEqual([{ action: 'open', kind: 'click', app_session_id: `local_${SELF_CLI}`, cli_session_id: SELF_CLI, on_server: true, tool: TOOL, question: 'Add the column to the test table.', brief: BRIEF }])
    expect(laneAsk(w)).toMatchObject({ type: 'only-you', ask: 'Add the column to the test table.' })
    // nothing starts from here
    expect(w.calls.filter(c => ['start_session', 'spawn_task', 'set_pinned'].includes(c.tool))).toEqual([])
  })

  test('the computer is off: the question says which one it waits for, until a thread there has the step', LONG, async ($, on) => {
    const w = lane(on, PLACE({ computer_on: false }))
    await begins($)
    expect(await tool($, `click ${TOOL} -- ${BRIEF}`)).toBe(clickKept("Sam's Mac 1a2b3c", true))
    const waits = "Waiting for Sam's Mac 1a2b3c to come on: Add the column to the test table."
    expect(laneAsk(w)?.ask).toBe(waits)
    await minutesOn(w, 2)
    expect(laneAsk(w)?.ask).toBe(waits)
    Object.assign(w.waitRows[0] as object, { taken_session_id: SELF })
    await minutesOn(w, 1)
    expect(laneAsk(w)?.ask).toBe('Add the column to the test table.')
  })

  test('no computer of theirs in 30 days: nothing goes on the list, and the question stays here', LONG, async ($, on) => {
    const w = lane(on, PLACE({ computer_on: null, machine_label: null }))
    await begins($)
    expect(await tool($, `click ${TOOL} -- ${BRIEF}`)).toBe(CLICK_NOWHERE)
    expect(w.waitPosts).toEqual([])
    expect(laneAsk(w)?.ask).toBe(nowhereAsk('Add the column to the test table.'))
  })

  test('their computer is on after all, and the same line is called again: the step is handed over, its question takes the other\'s place, and goes with its answer', LONG, async ($, on) => {
    let on30: boolean | null = null
    const w = lane(on, { clickPlace: () => ({ status: 200, body: { target: 'local', machine_label: null, computer_on: on30 } }) })
    await begins($)
    await tool($, `click ${TOOL} -- ${BRIEF}`)
    on30 = true
    // called twice more: one step in OW, and one question
    for (let i = 0; i < 2; i++) {
      expect(await tool($, `click ${TOOL} -- ${BRIEF}`)).toBe(clickKept('', false))
      expect(laneAsk(w)?.ask).toBe('Add the column to the test table.')
      await w.clock.advance(1_000)
    }
    expect(w.waitRows).toHaveLength(1)
    Object.assign(w.waitRows[0] as object, { outcome: 'done', result: 'ok' })
    await minutesOn(w, 3)
    expect(laneAsk(w)).toBe(undefined)
  })

  test('OW did not take it: said, and nothing is on record as if someone would do it', LONG, async ($, on) => {
    const w = lane(on, { waitPost: () => ({ status: 200, body: { ok: true, stored: false } }) })
    await begins($)
    expect(await tool($, `click ${TOOL} -- ${BRIEF}`)).toBe(ANSWER_NOT_SENT)
    expect(w.stored['mm.clicksOut']).toBe(undefined)
    expect(laneAsk(w)).toBe(undefined)
  })

  for (const outcome of ['done', 'no'] as const) {
    test(`${outcome} comes back once, as the bridge's message, and the thread waits no more`, LONG, async ($, on) => {
      const w = lane(on)
      await begins($)
      await tool($, `click ${TOOL} -- ${BRIEF}`)
      Object.assign(w.waitRows[0] as object, { taken_session_id: SELF, outcome, result: 'Two rows are there.' })
      const before = w.prompts.length
      await minutesOn(w, 3)
      const came = w.prompts.slice(before)
      expect(came).toHaveLength(1)
      expect(came[0]?.text).toBe(outcomeText(TOOL, 'Add the column to the test table.', outcome, 'Two rows are there.'))
      // ⛔ the plugin's own, never the person's
      expect((came[0]?.origin as { kind?: string } | undefined)?.kind === 'composer' || (came[0]?.origin as { asUser?: unknown } | undefined)?.asUser === true).toBe(false)
      expect(laneAsk(w)).toBe(undefined)
      expect(w.waitRows).toEqual([])
      expect(w.stored['mm.clicksOut']).toEqual({})
    })
  }

  test('a result never enters in the middle of a turn', LONG, async ($, on) => {
    const w = lane(on)
    await begins($)
    await tool($, `click ${TOOL} -- ${BRIEF}`)
    await $.turn.start({ turnId: 't1' } as never)
    Object.assign(w.waitRows[0] as object, { outcome: 'done', result: 'ok' })
    await minutesOn(w, 2)
    expect(w.prompts).toEqual([])
    await turnEnds($)
    await minutesOn(w, 2)
    expect(w.prompts).toHaveLength(1)
  })

  test('the thread that asked cannot answer itself', LONG, async ($, on) => {
    const w = lane(on)
    await begins($)
    await tool($, `click ${TOOL} -- ${BRIEF}`)
    expect(await tool($, `click done ${waitId(0)} -- it worked`)).toBe(CLICK_BAD)
    expect(posts(w, 'result')).toEqual([])
  })
})

describe('mm click drop: a step is taken back by the thread that asked', () => {
  const MINE = `local_${SELF_CLI}`

  test('none handed over: said, and nothing is sent', LONG, async ($, on) => {
    const w = lane(on)
    await begins($)
    expect(await tool($, 'click drop')).toBe(CLICK_NONE)
    expect(w.waitPosts).toEqual([])
  })

  for (const [what, state] of [
    ['nobody has', {}],
    ['a computer is starting', { claimed_at: ago(0) }],
    ['a thread there has, archived or not', { taken_session_id: 'local_taken0001' }],
  ] as const) {
    test(`one, that ${what}: closed in OW for this thread alone, and its question goes and stays gone`, LONG, async ($, on) => {
      const w = lane(on)
      await begins($)
      await tool($, `click ${TOOL} -- ${BRIEF}`)
      Object.assign(w.waitRows[0] as object, state)
      const id = w.waitRows[0]?.id
      expect(await tool($, 'click drop')).toBe(clickDropped(1))
      expect(posts(w, 'clear')).toEqual([{ action: 'clear', id, app_session_id: MINE, how: 'cleared' }])
      expect([w.waitRows, laneAsk(w), w.stored['mm.clicksOut']]).toEqual([[], undefined, {}])
      await minutesOn(w, 6)
      expect([laneAsk(w), w.prompts]).toEqual([undefined, []])
      expect(await tool($, 'click drop')).toBe(CLICK_NONE)
    })
  }

  test('two: both, and a question of the thread\'s own stays', LONG, async ($, on) => {
    const w = lane(on)
    await begins($)
    await tool($, 'waiting send -- Send the letter to Pat?')
    await tool($, `click ${TOOL} -- ${BRIEF}`)
    await tool($, `click ${TOOL} -- Add the index to the test table. Run: ~/work/index.sql`)
    expect(w.waitRows.filter(r => r.kind === 'click')).toHaveLength(2)
    expect(await tool($, 'click drop')).toBe(clickDropped(2))
    expect(w.waitRows.filter(r => r.kind === 'click')).toEqual([])
    expect(laneAsk(w)?.ask).toBe('Send the letter to Pat?')
  })

  test('⛔ another thread\'s step is not this one\'s to take back, and stays', LONG, async ($, on) => {
    const w = lane(on, { waits: [row()] })
    await begins($)
    expect(await tool($, 'click drop')).toBe(CLICK_NONE)
    expect([w.waitPosts, w.waitRows.map(r => r.id)]).toEqual([[], [CLICK]])
    await tool($, `click ${TOOL} -- ${BRIEF}`)
    expect(await tool($, 'click drop')).toBe(clickDropped(1))
    expect(w.waitRows.map(r => r.id)).toEqual([CLICK])
  })

  test('⛔ one that has its answer is not taken back: the answer still comes', LONG, async ($, on) => {
    const w = lane(on)
    await begins($)
    await tool($, `click ${TOOL} -- ${BRIEF}`)
    Object.assign(w.waitRows[0] as object, { outcome: 'done', result: 'Two rows are there.' })
    expect(await tool($, 'click drop')).toBe(CLICK_NONE)
    await minutesOn(w, 2)
    expect(w.prompts.map(p => p.text)).toEqual([outcomeText(TOOL, 'Add the column to the test table.', 'done', 'Two rows are there.')])
  })

  test('OW does not answer, the read or the change: said, the step and its question stay, and the next call takes it back', LONG, async ($, on) => {
    let down: 'read' | 'change' | '' = ''
    const w = lane(on, { threadWaits: () => (down === 'read' ? { status: 503 } : undefined) as never, waitPost: b => (down === 'change' && b.action === 'clear' ? { status: 503 } : undefined) })
    await begins($)
    await tool($, `click ${TOOL} -- ${BRIEF}`)
    for (down of ['read', 'change'] as const) {
      expect(await tool($, 'click drop')).toBe(CLICK_NOT_DROPPED)
      expect([w.waitRows.length, laneAsk(w)?.ask]).toEqual([1, 'Add the column to the test table.'])
    }
    down = ''
    expect(await tool($, 'click drop')).toBe(clickDropped(1))
  })

  test('taken back while the bridge puts its question up again: the question does not come back', LONG, async ($, on) => {
    // the drop comes whole while the next look asks where the step goes: that look has the step still, and nothing of it on record any more
    let during: () => Promise<string> | string = () => ''
    let dropped = ''
    const w = lane(on, { clickPlace: async () => ((dropped = await during()), { status: 200, body: { target: 'local', machine_label: null, computer_on: false } }) })
    await begins($)
    await tool($, `click ${TOOL} -- ${BRIEF}`)
    during = () => ((during = () => dropped), tool($, 'click drop'))
    await minutesOn(w, 1)
    expect(dropped).toBe(clickDropped(1))
    await minutesOn(w, 2)
    expect([laneAsk(w), w.stored['mm.clicksOut']]).toEqual([undefined, {}])
  })
})

describe('a box that stands in a thread on the server (the send gate\'s, a question, any)', () => {
  const INPUT = { command: 'node send.mjs --to someone', description: 'Send the letter' }
  /** A command whose box is up until `answer` is called. */
  const standing = (on: On, $: Engine) => {
    let answer = (_yes: boolean): void => {}
    const gate = new Promise<boolean>(r => (answer = r))
    on('classic.PermissionRequest', () => ({}))
    // the permission step comes before the tool runs, and the box stands there
    on('tool.check', { tool: 'Write' } as never, (async () => {
      const said = await $.classic.PermissionRequest({ tool_name: 'Write', tool_input: INPUT } as never)
      expect((said as { decision?: unknown }).decision).toBe(undefined)
      return (await gate) ? { decision: 'allow' } : { decision: 'deny', reason: 'the person said no' }
    }) as never)
    on('tool.call', { tool: 'Write' } as never, (() => ({ result: 'sent' })) as never)
    // (the variable is set by the promise above, so it is called through)
    return { answer: (yes: boolean) => answer(yes) }
  }

  test('answered inside two minutes: no trace anywhere', LONG, async ($, on) => {
    const w = lane(on)
    const b = standing(on, $)
    await begins($)
    const sets = w.storeCalls.sets
    const run = call($, 'Write', 'toolu_9', INPUT)
    await w.clock.advance(110_000)
    b.answer(true)
    await run
    await minutesOn(w, 5)
    expect(w.waitPosts).toEqual([])
    expect(w.stored[LANE_WAITS]).toBe(undefined)
    expect(w.storeCalls.sets).toBe(sets)
  })

  for (const yes of [true, false]) {
    test(`two minutes on, the thread waits on it and the person's list says what it asks; answered ${yes ? 'yes' : 'no'}, both go`, LONG, async ($, on) => {
      const w = lane(on)
      const b = standing(on, $)
      await begins($)
      const run = call($, 'Write', 'toolu_9', INPUT)
      await minutesOn(w, 3)
      expect(laneAsk(w)).toMatchObject({ type: 'only-you', ask: `${BOX_ASK} Write: Send the letter` })
      expect(w.waitRows).toMatchObject([{ kind: 'box', app_session_id: `local_${SELF_CLI}`, question: 'Write: Send the letter' }])
      expect(JSON.stringify([w.waitRows, w.stored[LANE_WAITS]])).not.toContain('send.mjs')
      // it stands on: the row stays fresh, and is one
      await minutesOn(w, 35)
      expect([w.waitRows.length, posts(w, 'open').length]).toEqual([1, 2])
      b.answer(yes)
      await run
      await w.clock.advance(1_000)
      expect(w.waitRows).toEqual([])
      expect(laneAsk(w)).toBe(undefined)
    })
  }

  test('a question the thread asked itself stays: the box takes neither its place nor it away', LONG, async ($, on) => {
    const w = lane(on)
    const b = standing(on, $)
    await begins($)
    await tool($, 'waiting send -- Send the letter to Pat?')
    const run = call($, 'Write', 'toolu_9', INPUT)
    await minutesOn(w, 3)
    b.answer(true)
    await run
    await w.clock.advance(1_000)
    expect(laneAsk(w)?.ask).toBe('Send the letter to Pat?')
  })
})

describe('the person\'s own computer is unchanged', () => {
  for (const [where, make] of [
    ['in the app', (on: On) => mac(on)],
    ['in a terminal', (on: On) => world(on, { env: { CLAUDE_CODE_ENTRYPOINT: 'cli', HOME }, terminal: true })],
    ['in a terminal with the bridge paused', (on: On) => world(on, { env: { CLAUDE_CODE_ENTRYPOINT: 'cli', HOME }, terminal: true, store: { 'mm.paused': true } })],
  ] as const) {
    test(`${where}: boxes are drawn, tools run, and nothing is watched`, LONG, async ($, on) => {
      const w = make(on)
      const seen = boxes(on, $, 'mcp__claude_ai_Supabase__apply_migration', 'claude.ai Supabase')
      await (where === 'in the app' ? tickOnce($, w) : begins($))
      const r = await call($, 'mcp__claude_ai_Supabase__apply_migration')
      expect([seen.ran, seen.drawn, r.deny, r.context]).toEqual([1, 1, undefined, undefined])
      expect(await tool($, `click ${TOOL} -- ${BRIEF}`)).toBe(CLICK_OWN)
      // (a step is taken back only where it was asked)
      expect(await tool($, 'click drop')).toBe(CLICK_NONE)
      expect(w.waitPosts).toEqual([])
      expect(w.stored['mm.clickTools']).toBe(undefined)
    })
  }
  test('nor in a thread over SSH from the app, which has it on its own list', LONG, async ($, on) => {
    world(on, { env: { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', HOME, CLAUDE_SSH_CHILD: '1' }, files: LANES })
    const seen = boxes(on, $)
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false } as never)
    await call($)
    expect(seen.drawn).toBe(1)
  })
})

describe('the person\'s computer starts the step', () => {
  test('⛔ once: at its next sync, in one thread here, and no later sync starts another', LONG, async ($, on) => {
    const w = mac(on, { waits: [row()] })
    await tickOnce($, w)
    expect(starts(w)).toHaveLength(1)
    const a = starts(w)[0]?.args as Record<string, unknown>
    // never on a server: a folder here, no host
    expect([a.target, a.host, a.cwd, a.prompt]).toEqual([undefined, undefined, '/work', clickKickoff(aClick({ step: 'Add the column to the test table.', brief: BRIEF }), 'Fix the intake')])
    expect(w.waitRows[0]?.taken_session_id).toBeTruthy()
    await minutesOn(w, 90)
    expect(starts(w)).toHaveLength(1)
    expect(posts(w, 'claim')).toHaveLength(1)
  })

  test('⛔ two computers or two syncs: the one whose claim OW refuses starts nothing', LONG, async ($, on) => {
    const w = mac(on, { waits: [row({ claimed_at: ago(0.1) })] })
    await tickOnce($, w)
    await minutesOn(w, 5)
    expect(posts(w, 'claim').length).toBeGreaterThan(0)
    expect([starts(w), proposals(w)]).toEqual([[], []])
  })

  test('off when it was asked, on later: it starts then, once', LONG, async ($, on) => {
    const w = mac(on)
    await tickOnce($, w)
    expect(starts(w)).toEqual([])
    w.waitRows.push(row({ opened_at: ago(9), updated_at: ago(9) }))
    await minutesOn(w, 6)
    expect(starts(w)).toHaveLength(1)
    await minutesOn(w, 20)
    expect(starts(w)).toHaveLength(1)
  })

  test('a step another thread has, or that has its answer, is not started', LONG, async ($, on) => {
    const w = mac(on, { waits: [row({ taken_session_id: 'local_taken0001' }), row({ id: waitId(3), outcome: 'no' })] })
    await tickOnce($, w)
    await minutesOn(w, 3)
    expect([starts(w), posts(w, 'claim')]).toEqual([[], []])
  })

  test('one thread a client: the client\'s own thread here takes the step', LONG, async ($, on) => {
    const w = mac(on, { feed: quiet({ projects: [{ project_id: ACME, name: 'Acme Roofing — Pat' }] }), threads: [thread('local_acme0001', 'Acme · reply', 5)], store: { 'mm.links': { [ACME]: 'local_acme0001' } }, waits: [row({ project_id: ACME })] })
    await tickOnce($, w)
    const sent = w.calls.filter(c => c.tool === 'send_message' && String(c.args.message).startsWith(`[mm-click ${CLICK}]`))
    expect(sent.map(c => c.args.session_id)).toEqual(['local_acme0001'])
    expect(starts(w).filter(c => String(c.args.prompt).includes('mm-click'))).toEqual([])
    expect(w.waitRows[0]?.taken_session_id).toBe('local_acme0001')
  })

  test('no start here (starts are off): its card, once', LONG, async ($, on) => {
    const w = mac(on, { waits: [row()], startMissing: false })
    await tickOnce($, w)
    await minutesOn(w, 30)
    expect(starts(w)).toEqual([])
    expect(proposals(w).filter(c => String(c.args.prompt).startsWith(`[mm-click ${CLICK}]`))).toHaveLength(1)
  })

  test('⛔ whose it is comes from the token alone: nothing the bridge says of a step names a person', LONG, async ($, on) => {
    const w = mac(on, { waits: [row()] })
    await tickOnce($, w)
    expect(w.waitPosts.length).toBeGreaterThan(0)
    expect(JSON.stringify(w.waitPosts)).not.toContain('@')
    expect(JSON.stringify(w.waitPosts)).not.toContain(ME)
  })

  test('the thread that opens with it takes it, is pinned for it, and its words count as nobody\'s', LONG, async ($, on) => {
    const w = mac(on, { waits: [row({ claimed_at: ago(0.1) })], store: { 'mm.waiting': { [SELF]: { type: 'send', ask: 'Send it?', at: NOW - HOUR, loose: true } } } })
    await tickOnce($, w)
    await $.prompt.submit({ text: clickKickoff(aClick({ step: 'Add the column.', brief: BRIEF }), 'Fix the intake'), wait: false, origin: { kind: 'sdk' } } as never)
    expect(w.waitRows.find(r => r.id === CLICK)?.taken_session_id).toBe(SELF)
    // the question it had was not answered by them: the step's stands in its place
    expect((w.stored['mm.waiting'] as Record<string, { ask: string; answered?: number }>)[SELF]).toMatchObject({ type: 'only-you', ask: 'Add the column.' })
    expect((w.stored['mm.waiting'] as Record<string, { answered?: number }>)[SELF]?.answered).toBe(undefined)
    expect(w.prompts.at(-1)?.text).toContain(BRIEF)
  })

  test('a second thread that opens with it is told it is over', LONG, async ($, on) => {
    const w = mac(on, { waits: [row({ taken_session_id: 'local_taken0001' })] })
    await tickOnce($, w)
    await $.prompt.submit({ text: clickKickoff(aClick(), 'Fix the intake'), wait: false, origin: { kind: 'sdk' } } as never)
    expect(w.prompts.at(-1)?.text).toBe(CLICK_OVER)
  })

  for (const [words, outcome, result] of [[`done ${CLICK} -- The column is there.`, 'done', 'The column is there.'], [`no ${CLICK}`, 'no', null]] as const) {
    test(`mm click ${outcome} goes back to OW once, and this thread waits no more`, LONG, async ($, on) => {
      const w = mac(on, { waits: [row({ taken_session_id: SELF })], store: { 'mm.waiting': { [SELF]: { type: 'only-you', ask: 'Add the column.', at: NOW, loose: true } } } })
      await tickOnce($, w)
      expect(await tool($, `click ${words}`)).toBe(CLICK_CAME)
      expect(w.waitRows.find(r => r.id === CLICK)).toMatchObject({ outcome, result })
      expect((w.stored['mm.waiting'] as Record<string, unknown>)[SELF]).toBe(undefined)
      expect(await tool($, `click done ${CLICK} -- again`)).toBe(CLICK_CLOSED)
      expect(w.waitRows.find(r => r.id === CLICK)).toMatchObject({ outcome, result })
    })
  }

  test('OW does not take the answer: said, and the thread waits on', LONG, async ($, on) => {
    const w = mac(on, { waits: [row({ taken_session_id: SELF })], waitPost: b => (b.action === 'result' ? { status: 503 } : undefined), store: { 'mm.waiting': { [SELF]: { type: 'only-you', ask: 'Add the column.', at: NOW, loose: true } } } })
    await tickOnce($, w)
    expect(await tool($, `click done ${CLICK} -- The column is there.`)).toBe(CLICK_UNSENT)
    expect((w.stored['mm.waiting'] as Record<string, unknown>)[SELF]).toBeTruthy()
  })

  test('⛔ a step that was taken back: its card goes, a thread that opens with it runs nothing, and an answer to it is not recorded', LONG, async ($, on) => {
    const w = mac(on, { waits: [row()], startMissing: false })
    await tickOnce($, w)
    await minutesOn(w, 2)
    expect(proposals(w).filter(c => String(c.args.prompt).startsWith(`[mm-click ${CLICK}]`))).toHaveLength(1)
    // the server thread called mm click drop
    w.waitRows.length = 0
    await minutesOn(w, 8)
    expect(w.calls.some(c => c.tool === 'dismiss_task')).toBe(true)
    await $.prompt.submit({ text: clickKickoff(aClick(), 'Fix the intake'), wait: false, origin: { kind: 'sdk' } } as never)
    expect(w.prompts.at(-1)?.text).toBe(CLICK_OVER)
    expect(await tool($, `click done ${CLICK} -- The column is there.`)).toBe(CLICK_CLOSED)
    expect(starts(w)).toEqual([])
  })

  test('taken back between this computer\'s look and its start: nothing starts', LONG, async ($, on) => {
    const w = mac(on, { waits: [row()], waitPost: b => (b.action === 'claim' ? { status: 200, body: { ok: true, stored: false } } : undefined) })
    await tickOnce($, w)
    await minutesOn(w, 3)
    expect([starts(w), proposals(w)]).toEqual([[], []])
  })

  test('a box that stands in a server thread is said in the band, starts nothing, and goes when its thread did', LONG, async ($, on) => {
    const w = mac(on, { waits: [row({ kind: 'box', tool: null, brief: null, question: 'Bash: Send the letter', updated_at: ago(0.05) })] })
    await tickOnce($, w)
    expect(starts(w)).toEqual([])
    expect((await bandLines($)).lines.join('\n')).toContain(standingNote([{ name: 'Fix the intake', ask: 'Bash: Send the letter' }]))
    await minutesOn(w, 90)
    expect((await bandLines($)).lines.join('\n')).not.toContain('Send the letter')
  })
})
