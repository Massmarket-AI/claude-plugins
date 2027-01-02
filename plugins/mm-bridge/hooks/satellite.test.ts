// The bridge against a pretend desktop app (register-world.test-helper.ts): satellite mode (0.7.142).
//
// Rob, 2026-12-15: "start satellite mode". A thread the desktop app runs over SSH (on mm-hel1) runs the bridge there, with a store
// of its own; measured 12-15 in test thread local_f897347a, it took the poller lease with no links. On a computer that is not the
// person's own the bridge acts on nothing, and the bridge on the person's computer links a thread it starts there itself.
//
// Every client and thread below is made up.

import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import { SATELLITE_PANE } from './register-pure'
import { SATELLITE_TEXT } from './register'
import { SERVER_CLIENT_ONLY, namesClient } from './room'
import { ACME, BOLT, CEDAR, LONG, NOW, PANE, SELF_CLI, buttons, feed, lines, mm, skill, skillsOk, thread, tickOnce, world } from './register-world.test-helper'

const START = 'mcp__ccd_session__start_session'
const SERVER_SID = 'local_5e7e0000-0000-4000-8000-000000000001'
const answered = (text: string) => ({ result: text, text })
const startedText = (sid: string) => `Started session "Cedar Dental: work the task" (session_id: ${sid}, name: cedar). It runs on its own; you get a note here when its turn ends.`
const kickoff = `[mm-link ${CEDAR}] Cedar Dental (OW project ${CEDAR}) has 1 committed task(s) due today. Load the client's project skill first.`
const onServer = { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', HOME: '/home/robeason', CLAUDE_SSH_CHILD: '1' }

describe('0.7.142: on a server (a thread over SSH) the bridge is a satellite and acts on nothing', () => {
  test('its ticks take no poller lease, pin, rename, update or card anything, and its commands say where the record is', LONG, async ($, on) => {
    const w = world(on, { env: onServer, tools: 'start', threads: [thread('local_c1', 'Acme notes', 2)], store: { 'mm.links': { [ACME]: 'local_c1' } } })
    await tickOnce($, w)
    for (let i = 0; i < 6; i++) await w.clock.advance(60_000)
    expect(w.stored['mm.lease']).toBeUndefined()
    expect(w.writes()).toEqual([])
    expect(w.calls.filter(c => c.tool === 'start_session' || c.tool === 'spawn_task' || c.tool === 'send_message')).toEqual([])
    expect(await mm($, 'link Bolt Staffing')).toBe(SATELLITE_TEXT)
    expect(await mm($, 'kickoffs')).toBe(SATELLITE_TEXT)
    expect(await mm($, 'resume')).toBe(SATELLITE_TEXT)
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_c1' })
    expect(await mm($, 'help')).toContain('mm commands')
    expect(await mm($, 'status')).toContain('satellite: yes')
  })

  test('(0.7.181) /mm there is the list in words, read from OW now; a list stored on that server is never the answer', LONG, async ($, on) => {
    const old = { at: Date.now(), member: 'x', items: [], pinned: 0, recs: {} }
    const w = world(on, { env: onServer, tools: 'start', threads: [thread('local_c1', 'Acme notes', 2)], store: { 'mm.last': old, 'mm.links': { [ACME]: 'local_c1' } } })
    const said = await mm($, '')
    expect(said).toMatch(/^1 client needs you now:\n\n1\. Acme Roofing: /)
    expect(w.writes()).toEqual([])
    expect(w.stored['mm.lease']).toBeUndefined()
    expect(w.stored['mm.links']).toEqual({ [ACME]: 'local_c1' })
  })

  test('(0.7.181) /mm there with OW down says it did not finish, and shows no stored list', LONG, async ($, on) => {
    const stored = { at: NOW, member: 'x', items: [{ projectId: ACME, client: 'Acme Roofing', dueAt: NOW, clientDue: NOW }], pinned: 1, recs: {}, rowPins: { [ACME]: { pinned: true } } }
    const w = world(on, { env: onServer, tools: 'start', noToken: true, store: { 'mm.last': stored, 'mm.team': { got: NOW - 1000, team: { people: [] } } } })
    const said = await mm($, '').catch(err => String(err))
    expect(said).not.toContain('Acme')
    expect(said).not.toBe(SATELLITE_TEXT)
    expect(await mm($, 'team')).toContain('could not be read')
    expect(w.writes()).toEqual([])
  })

  test('(0.7.181) mm card there answers "card not ready", which has the thread print the whole page', LONG, async ($, on) => {
    world(on, { env: onServer })
    expect(await mm($, 'card 77777777-7777-4777-8777-777777777777')).toMatch(/^card not ready: .*Print the whole page\.$/)
    expect(await mm($, 'card 7777')).not.toBe(SATELLITE_TEXT)
  })

  test('CLAUDE_CODE_OFF_PERSONS_MACHINE alone makes it a satellite too; on the person\'s computer it is not', LONG, async ($, on) => {
    world(on, { env: { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', HOME: '/home/robeason', CLAUDE_CODE_OFF_PERSONS_MACHINE: '1' } })
    expect(await mm($, 'link Bolt Staffing')).toBe(SATELLITE_TEXT)
  })

  test('on the person\'s computer nothing changes: no satellite line, commands as before', LONG, async ($, on) => {
    world(on)
    expect(await mm($, 'status')).not.toContain('satellite')
    expect(await mm($, 'view')).not.toBe(SATELLITE_TEXT)
  })
})

describe('0.7.142: a thread this computer starts on a server is linked here at once', () => {
  test('start_session with target ssh: the thread is the client\'s, marked for it, and pinned by the next sync', LONG, async ($, on) => {
    const w = world(on, { threads: [thread(SERVER_SID, 'Cedar Dental: work the task', 0)] })
    on('tool.call', { tool: START }, () => answered(startedText(SERVER_SID)) as never)
    await $.tool.call({ tool: START, initiation: 'user_asked', target: 'ssh', host: 'mm-hel1-rob', cwd: '/home/robeason/Projects', title: 'Cedar Dental: work the task', prompt: kickoff, context: 'fresh', background: 'x'.repeat(90) } as never)
    expect(w.stored['mm.links']).toMatchObject({ [CEDAR]: SERVER_SID })
    expect(w.stored['mm.marked']).toMatchObject({ [SERVER_SID]: CEDAR })
  })

  test('a client another thread the person linked holds keeps that thread; only the mark is made', LONG, async ($, on) => {
    const w = world(on, { threads: [thread('local_c3', 'Cedar notes', 1), thread(SERVER_SID, 'Cedar Dental: work the task', 0)], store: { 'mm.links': { [CEDAR]: 'local_c3' } } })
    on('tool.call', { tool: START }, () => answered(startedText(SERVER_SID)) as never)
    await $.tool.call({ tool: START, initiation: 'user_asked', target: 'ssh', host: 'mm-hel1-rob', title: 'Cedar', prompt: kickoff, context: 'fresh', background: 'x'.repeat(90) } as never)
    expect(w.stored['mm.links']).toEqual({ [CEDAR]: 'local_c3' })
    expect(w.stored['mm.marked']).toMatchObject({ [SERVER_SID]: CEDAR })
  })

  test('a local start, a refused one, a card, or one with no marker links nothing by this hook', LONG, async ($, on) => {
    const w = world(on)
    on('tool.call', { tool: START }, e => ((e as { prompt?: string }).prompt === 'refuse' ? { isError: true, result: 'no', text: 'no' } : answered(startedText(SERVER_SID))) as never)
    await $.tool.call({ tool: START, initiation: 'user_asked', title: 'Cedar', prompt: kickoff, context: 'fresh', background: 'x'.repeat(90) } as never)
    await $.tool.call({ tool: START, initiation: 'own_initiative', target: 'ssh', host: 'mm-hel1-rob', title: 'Cedar', prompt: kickoff } as never)
    await $.tool.call({ tool: START, initiation: 'user_asked', target: 'ssh', host: 'mm-hel1-rob', title: 'Bolt', prompt: `Work on ${BOLT}`, context: 'fresh', background: 'x'.repeat(90) } as never)
    expect(w.stored['mm.links'] ?? {}).toEqual({})
    expect(w.stored['mm.marked'] ?? {}).toEqual({})
  })
})

describe('0.7.154: the pane of a thread on a server never draws the list stored there', () => {
  const pane = ($: Parameters<typeof mm>[0], surface: 'desktop' | 'mobile' = 'desktop') => $.ui.mount({ plugin: 'mm-bridge', surface, component: 'Pane', requestId: 'mm-queue', props: PANE })
  // the list a sync stored, as the server still held one: two clients with something due, and no thread linked
  let old: unknown

  test('on the person\'s computer that list counts 2 threads not started, with the Start button', LONG, async ($, on) => {
    const w = world(on, { tools: 'start', feed: feed({ drafts: [] }) })
    await mm($, '')
    const here = await pane($)
    expect(await lines(here)).toContain('2 threads not started')
    expect((await buttons(here)).map(b => b[0])).toContain('mm-start-all')
    await here.unmount()
    old = JSON.parse(JSON.stringify(w.stored['mm.last']))
  })

  test('on a server, with that same list stored: no count, no Start, no client, one line saying where the list is, and nothing is started or changed', LONG, async ($, on) => {
    expect(old).toBeDefined()
    const w = world(on, { env: onServer, tools: 'start', skillMap: skillsOk, store: { 'mm.last': old, 'mm.links': {} } })
    await $.session.start({ cwd: '/home/robeason/Projects', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    // the thread's project is set, so its pane opens by itself, as Rob's did
    await skill($, 'acme-roofing-project')
    for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
    expect(w.opened.map(o => o.id)).toContain('mm-queue')
    for (const surface of ['desktop', 'mobile'] as const) {
      const there = await pane($, surface)
      const text = await lines(there)
      expect(text).toContain(SATELLITE_PANE)
      expect(text.join('\n')).not.toMatch(/not started|Needs you|Cedar|Bolt|Checking/)
      expect((await buttons(there)).map(b => b[0]).filter(k => /start|mm-you|mm-needs|mm-fold/.test(k))).toEqual([])
      await there.unmount()
    }
    expect(w.stored['mm.last']).toEqual(old)
    expect(w.stored['mm.links']).toEqual({})
    expect(w.calls.filter(c => c.tool === 'start_session' || c.tool === 'spawn_task')).toEqual([])
  })
})

describe('0.7.162 (Rob, 2026-12-22: "only run threads for our clients"): a teammate\'s server thread with no client says so once', () => {
  const HOME = '/home/asif'
  const teammate = { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', HOME, CLAUDE_SSH_CHILD: '1' }
  const type = ($: Parameters<typeof mm>[0], text: string, kind = 'composer') => $.prompt.submit({ text, wait: false, origin: { kind } } as never)
  const said = (w: ReturnType<typeof world>) => w.prompts.filter(p => String(p.text).includes(SERVER_CLIENT_ONLY)).length

  test('the second typed prompt carries it, and no other', LONG, async ($, on) => {
    const w = world(on, { env: teammate })
    await type($, 'plan my holiday')
    expect(said(w)).toBe(0)
    await type($, 'and the flights')
    expect(w.prompts.at(-1)?.text).toBe(`and the flights\n\n${SERVER_CLIENT_ONLY}`)
    await type($, 'and the hotel')
    await type($, 'and the car')
    expect(said(w)).toBe(1)
  })

  test('a thread the bridge started for a client carries none', LONG, async ($, on) => {
    const w = world(on, { env: teammate })
    await type($, kickoff, 'peer')
    for (const t of ['go on', 'and the next one', 'thanks']) await type($, t)
    expect(said(w)).toBe(0)
  })

  test('nor does one whose client skill was loaded, as the tracker records it', LONG, async ($, on) => {
    const w = world(on, { env: teammate, files: { [`${HOME}/.claude/mm-hooks/state/declarations/${SELF_CLI}.json`]: { text: '{"declared_skill":"cedar-dental-project"}' } } as never })
    for (const t of ['fix the intake form', 'go on', 'thanks']) await type($, t)
    expect(said(w)).toBe(0)
  })

  const never: Array<[string, Parameters<typeof world>[1]]> = [
    ['on their own computer', { env: { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', HOME: '/home/someone' } }],
    ["on Rob's own server account", { env: { ...teammate, HOME: '/Users/robeason' } }],
    ['with no tracker there, so nobody can tell', { env: teammate, noToken: true }],
  ]
  for (const [where, opts] of never) {
    test(`⛔ never ${where}`, LONG, async ($, on) => {
      const w = world(on, opts)
      for (const t of ['plan my holiday', 'and the flights', 'and the hotel']) await type($, t)
      expect(said(w)).toBe(0)
    })
  }

  test('the record names a client only by a project skill', () => {
    expect(namesClient('{"declared_skill":"cedar-dental-project"}')).toBe(true)
    for (const r of ['{"declared_skill":"massmarket-internal-ops"}', '{"declared_task":"x"}', '', 'null', '{']) expect(namesClient(r)).toBe(false)
  })
})
