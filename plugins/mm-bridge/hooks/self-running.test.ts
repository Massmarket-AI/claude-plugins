// (0.7.189) The thread that runs the sync is itself seen mid-turn (register-engine.ts `sessions`).
//
// ⛔ Rob, 2026-12-02: "ive also seen threads unpin before the last approval click and i want to make sure message fully sent before
// unpin". The rule of 0.7.98 read `running` for every thread but the one whose own bridge ran the sync: its record went through
// `asThread` twice, and the second time dropped the flag. Every client below is made up.
import { expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import type { Thread } from './register-world.test-helper'
import { ACME, LONG, SELF, feed, mm, tickOnce, world } from './register-world.test-helper'

test("⛔ a client clears while this thread, which runs the sync, is mid-turn: its pin stays until its turn ends", LONG, async ($, on) => {
  const w = world(on, { store: { 'mm.links': { [ACME]: SELF } } })
  await tickOnce($, w)
  const me = w.threads.get(SELF) as Thread
  expect(me.pinned).toBe(true)
  me.isRunning = true
  w.setFeed(feed({ drafts: [] }))
  await mm($, '')
  expect(me.pinned).toBe(true)
  expect((w.stored['mm.working'] as { sids: string[] }).sids).toEqual([SELF])
  me.isRunning = false
  await mm($, '')
  expect(me.pinned).toBe(false)
})
