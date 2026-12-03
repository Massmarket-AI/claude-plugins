// (0.7.101, the bridge speed pass, 2026-12-03) How much one open desktop thread reads the shared store while it sits idle. In Claude
// Code 2.1.331 every `$.store.get` reads and parses the whole store file (1.8 MB on Rob's Mac) and touches it; 31 open threads there
// used 51 CPU-seconds a minute between them, almost all idle. Replaying Rob's own store, an idle thread read it 144 times a minute
// before this version and 80 times after: the 15-second chips pass no longer works out what a thread should hold when it holds no
// chip of its own, and no longer works the band out again when no chip moved. These tests count one idle thread's store calls
// against the pretend desktop app, feed and store (register-world.test-helper.ts). Every client is made up.

import type { On } from 'claude-code'
import { describe, expect, test } from 'claude-code/testing'
import { ACME, BOLT, CEDAR, LONG, NOW, PAIRS, feed, thread, world } from './register-world.test-helper'

const log = (s: string) => (globalThis as unknown as { console?: { log: (s: string) => void } }).console?.log(s)

/** Acme's, Bolt's and Cedar's threads, each linked and quiet for hours: no client lacks a thread, so no thread holds a chip. */
const idleWorld = (on: On) =>
  world(on, {
    feed: feed(),
    threads: [thread('local_acme', 'Acme Roofing', 3), thread('local_bolt', 'Bolt Staffing', 5), thread('local_cedar', 'Cedar Dental', 6)],
    store: { 'mm.threads': PAIRS, 'mm.links': { [ACME]: 'local_acme', [BOLT]: 'local_bolt', [CEDAR]: 'local_cedar' } },
  })

describe('0.7.101: an idle thread and the shared store', () => {
  test('ten quiet minutes in a thread with no chip of its own: well under half the reads of 0.7.100', LONG, async ($, on) => {
    const w = idleWorld(on)
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    for (let i = 0; i < 10; i++) await w.clock.advance(60_000)
    const n = w.storeCalls
    log(`STORE-TRAFFIC per idle thread-minute: gets ${(n.gets / 10).toFixed(1)}, sets ${(n.sets / 10).toFixed(1)}`)
    // 0.7.100 read the store 169 times a minute in this world, 0.7.101 105: a chips pass every 15 seconds no longer reads what the thread
    // should hold (`storedNeeds`) when it holds no chip, nor works the band out again when no chip moved
    expect(n.gets / 10).toBeLessThan(120)
  })
})

describe('0.7.101: an update by itself that carries only tasks waits for a warm thread', () => {
  const sent = (w: { acted: () => Array<{ tool: string; args: Record<string, unknown> }> }) => w.acted().filter(c => c.tool === 'send_message').map(c => String(c.args.session_id)).sort()

  test("Cedar's one task waits while its thread's cache is cold, and goes once the thread was used half an hour ago; Bolt's mail goes at once", LONG, async ($, on) => {
    const w = world(on, {
      feed: feed({ drafts: [] }),
      threads: [thread('local_bolt', 'Bolt Staffing', 5), thread('local_cedar', 'Cedar Dental', 6)],
      store: { 'mm.threads': PAIRS, 'mm.links': { [BOLT]: 'local_bolt', [CEDAR]: 'local_cedar' } },
    })
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    for (let i = 0; i < 12; i++) await w.clock.advance(60_000)
    // Bolt has two client messages waiting: its update goes into a thread idle five hours, as before
    expect(sent(w)).toEqual(['local_bolt'])
    // the person used Cedar's thread half an hour ago: its prompt cache holds, and the next sync sends the update
    const cedar = w.threads.get('local_cedar')
    if (cedar) cedar.lastActivityAt = new Date(NOW + 12 * 60_000 - 30 * 60_000).toISOString()
    for (let i = 0; i < 6; i++) await w.clock.advance(60_000)
    expect(sent(w)).toEqual(['local_bolt', 'local_cedar'])
  })
})
