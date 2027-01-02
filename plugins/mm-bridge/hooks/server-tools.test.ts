// 0.7.177: two answers a thread gives from what it can read, beside a client's thread on the person's own server (brief 2026-12-27):
// which of the app's session tools it has, asked in a thread a few seconds old, and which threads need Remote Control now.
//
// Every client and thread below is made up.

import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import type { EngineInterface } from 'claude-code'
import { buildQueue } from './queue'
import type { Feed } from './queue'
import { rcNeedsNow } from './register-engine'
import { sessionTools, sessionToolsSoon } from './register-state'
import { ON_SERVER } from './server-home'
import type { ServerHow } from './server-home'

/** Monday 2026-10-12, 11 AM in New York. */
const NOW = Date.parse('2026-10-12T15:00:00Z')
const START = 'mcp__ccd_session__start_session'
const SPAWN = 'mcp__ccd_session__spawn_task'

let sessions = 0
/** One session of its own, with a clock that moves only by its waits. `tools` is what the listing says at each time since it began. */
function session(o: { tools: (sinceMs: number) => string[] | 'throws'; entry?: string }) {
  const id = `sess-${++sessions}`
  let now = NOW
  const looks: number[] = []
  const slept: number[] = []
  const $ = {
    session: { id: async () => id },
    env: { get: async (k: string) => (k === 'CLAUDE_CODE_ENTRYPOINT' ? o.entry ?? 'claude-desktop' : undefined) },
    clock: { now: async () => now, sleep: async (ms: number) => void (slept.push(ms), (now += ms)) },
    tool: {
      list: async () => {
        looks.push(now - NOW)
        const names = o.tools(now - NOW)
        if (names === 'throws') throw new Error('no listing')
        return names.map(name => ({ name }))
      },
    },
  } as unknown as EngineInterface
  return { $, looks, slept, later: (ms: number) => void (now += ms) }
}
const what = (t: { start: boolean; spawn: boolean }) => [t.start, t.spawn]

describe("which of the app's session tools a thread has", () => {
  test('a listing with none of them is not kept: the next question looks again', async () => {
    const s = session({ tools: ms => (ms < 11_000 ? ['Bash', 'mcp__ccd_session_mgmt__list_sessions'] : ['Bash', START]) })
    expect(what(await sessionTools(s.$))).toEqual([false, true])
    s.later(5_000)
    expect(what(await sessionTools(s.$))).toEqual([false, true])
    s.later(6_000)
    expect(what(await sessionTools(s.$))).toEqual([true, false])
    // and an answer that found one is kept, as before
    s.later(4 * 60_000)
    expect(what(await sessionTools(s.$))).toEqual([true, false])
    expect(s.looks).toEqual([0, 5_000, 11_000])
    s.later(60_000)
    await sessionTools(s.$)
    expect(s.looks).toHaveLength(4)
  })

  test('nor is a listing that failed', async () => {
    const s = session({ tools: ms => (ms === 0 ? 'throws' : [START, SPAWN]) })
    expect(what(await sessionTools(s.$))).toEqual([false, true])
    s.later(1)
    expect(what(await sessionTools(s.$))).toEqual([true, true])
  })
})

describe('sessionToolsSoon: the same, in a thread a few seconds old', () => {
  test('there already: one look and no wait', async () => {
    const s = session({ tools: () => [START] })
    expect(what(await sessionToolsSoon(s.$))).toEqual([true, false])
    expect([s.looks, s.slept]).toEqual([[0], []])
  })

  test('there a moment later: answers as soon as it is', async () => {
    const s = session({ tools: ms => (ms < 1_200 ? ['Bash'] : [START]) })
    expect(what(await sessionToolsSoon(s.$))).toEqual([true, false])
    expect(s.looks).toEqual([0, 500, 1_000, 1_500])
    // and that answer is the one kept
    expect(what(await sessionTools(s.$))).toEqual([true, false])
    expect(s.looks).toHaveLength(4)
  })

  test('⛔ never there: gives up within the time it was given', async () => {
    const s = session({ tools: () => ['Bash'] })
    expect(what(await sessionToolsSoon(s.$))).toEqual([false, true])
    expect(s.slept.reduce((a, b) => a + b, 0)).toBe(3_000)
    const brief = session({ tools: () => ['Bash'] })
    await sessionToolsSoon(brief.$, 1_200)
    expect(brief.slept).toEqual([500, 500])
  })

  test('a kept answer without start_session does not stand in the way', async () => {
    const s = session({ tools: ms => (ms < 700 ? [SPAWN] : [SPAWN, START]) })
    expect(what(await sessionTools(s.$))).toEqual([false, true])
    expect(what(await sessionToolsSoon(s.$))).toEqual([true, true])
  })

  test('outside the desktop app: one look, no wait', async () => {
    const s = session({ tools: () => ['Bash'], entry: 'cli' })
    expect(what(await sessionToolsSoon(s.$))).toEqual([false, true])
    expect([s.looks, s.slept]).toEqual([[0], []])
  })
})

describe("Remote Control and a client whose thread is on the person's server", () => {
  const CEDAR = '33333333-3333-3333-3333-333333333333'
  const ME = 'builder-a@example.com'
  const FEED: Feed = {
    member: ME,
    role: 'builder',
    drafts: [],
    mail: [],
    tickets: { due_today: [{ ticket_id: 't1', project_id: CEDAR, project_name: 'Cedar Dental', title: 'Finish the intake form', due_at: new Date(NOW + 5 * 3_600_000).toISOString(), due_source: 'commitment', assignee_email: ME }] },
  }
  const items = buildQueue(FEED, NOW)
  const OLD = 'local_old'
  const need = async (how: ServerHow | null, o: { asks?: boolean; says?: boolean; pinned?: boolean; kind?: string } = {}) => {
    const plain = { state: 'update', reason: 'active 2 hours ago', target: { sid: OLD, title: 'Cedar', suggested: false } }
    const rec = how === 'here' ? { state: 'current', reason: ON_SERVER, server: { how } } : { ...plain, ...(how ? { server: { how } } : {}) }
    const store: Record<string, unknown> = {
      'mm.last': { at: NOW, member: ME, items, pinned: 0, recs: { [CEDAR]: rec }, rowPins: { [CEDAR]: { pinned: true } } },
      'mm.links': { [CEDAR]: OLD },
      ...(o.pinned ? { 'mm.pins': { [OLD]: { projectId: CEDAR, byUs: true, at: NOW } } } : {}),
      ...(o.says ? { 'mm.waiting': { [OLD]: { type: 'only-you', ask: 'Sign in to the vendor?', at: NOW - 3_600_000 } } } : {}),
      ...(o.kind ? { 'mm.skills': { skills: [{ skill_key: 'cedar-project', project_id: CEDAR, name: 'Cedar', kind: o.kind }] } } : {}),
    }
    const $ = { store: { get: async (k: string) => store[k] } } as unknown as EngineInterface
    return (await rcNeedsNow($, [{ sid: OLD, pinned: true, on: true, activity: '', running: false, ...(o.asks ? { asks: true } : {}) }], NOW)).get(OLD)
  }

  test("its old thread here needs none, by the client's clock or by what it last said", async () => {
    expect(await need(null)).toBe(2)
    expect(await need('here')).toBe(undefined)
    expect(await need('here', { pinned: true, says: true })).toBe(undefined)
  })

  test('on another account, or not checked: as with no server', async () => {
    expect(await need('other')).toBe(2)
    expect(await need('unchecked', { pinned: true })).toBe(2)
  })

  test('⛔ an approval or a question open in that old thread still counts', async () => {
    expect(await need('here', { asks: true, pinned: true })).toBe(1)
  })

  test("⛔ a project that is not a client's keeps its threads here as they were", async () => {
    expect(await need('here', { kind: 'client' })).toBe(undefined)
    expect(await need('here', { kind: 'internal_ops' })).toBe(2)
  })
})
