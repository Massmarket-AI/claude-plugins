// (0.7.180, Rob 2026-12-27: "im still not seeing bridge on mac in any server threads in the app") The app draws no pane in a thread that
// runs on another computer, so /mm there answers with the list itself. On the person's own computer the pane is the list, as before.
import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import type { Last } from './register-pure'
import { LIST_TEXT_MAX, listText } from './register-pure'
import type { MmYouRow } from '../types'
import { feed, mm, tool, world } from './register-world.test-helper'

const HERE = { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', HOME: '/home/someone' }
const THERE = { CLAUDE_CODE_ENTRYPOINT: 'cli', HOME: '/home/someone' }

describe('/mm in a thread the app draws no pane in', () => {
  test('a server thread: the clients, what each needs and by when, one a line, and never the side pane', async ($, on) => {
    world(on, { env: THERE, terminal: true })
    const said = await mm($, '')
    expect(said).toBe([
      '3 clients need you now:',
      '',
      '1. Cedar Dental: deliver "Send the intake form" (due 4 PM)',
      '2. Acme Roofing: approve Acme Roofing\'s reply package (due Tue 8 AM)',
      '3. Bolt Staffing: answer Client about "Question" (+1 more) (due Tue 9 AM)',
    ].join('\n'))
    expect(said).not.toContain('side pane')
    // Claude asking for the person reads the same list
    expect(await tool($, '')).toBe(said)
  })

  test('paused, as every bridge on a server is: the same list, and nothing pinned or renamed', async ($, on) => {
    const w = world(on, { env: THERE, terminal: true, store: { 'mm.paused': true } })
    const before = JSON.stringify([...w.threads.values()].map(t => [t.title, t.pinned]))
    expect(await mm($, '')).toContain('3 clients need you now:\n\n1. ')
    expect(JSON.stringify([...w.threads.values()].map(t => [t.title, t.pinned]))).toBe(before)
  })

  test('the desktop app: the count and the pane, word for word as before', async ($, on) => {
    world(on, { env: HERE })
    expect(await mm($, '')).toContain('The list is in the side pane.')
  })

  test('nothing due: the one line it always was', async ($, on) => {
    world(on, { env: THERE, terminal: true, feed: feed({ mail: [], drafts: [], tickets: {} } as never) })
    expect(await mm($, '')).toBe('Nothing needs you right now.')
  })
})

describe('listText', () => {
  const last = { at: 0, member: '', items: [], pinned: 0 } as unknown as Last
  const row = (n: number, over: Partial<MmYouRow> = {}) => ({ projectId: `p${n}`, client: `Client ${n}`, ask: 'reply', when: '', ...over }) as MmYouRow

  test('one client, no time: no brackets; the Coming up line under a blank line', () => {
    expect(listText(last, { you: [row(1)], comingUp: 'Coming up: Client 2 (Tue)' })).toBe('1 client needs you now:\n\n1. Client 1: reply\n\nComing up: Client 2 (Tue)')
  })

  test('a long list is cut, and says how many are left', () => {
    const said = listText(last, { you: Array.from({ length: LIST_TEXT_MAX + 4 }, (_, i) => row(i + 1)) })
    expect(said.split('\n').filter(l => /^\d+\. /.test(l))).toHaveLength(LIST_TEXT_MAX)
    expect(said).toContain('\nAnd 4 more.')
  })

  test('no list drawn yet: the sentence, never a throw', () => {
    expect(listText(last, undefined)).toBe('Nothing needs you right now.')
  })
})
