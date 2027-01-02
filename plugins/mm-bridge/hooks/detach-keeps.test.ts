// The bridge against a pretend desktop app (register-world.test-helper.ts): a thread that detaches itself keeps its pin and its
// link (0.7.140).
//
// Why: at Rob's profile switch on 2026-12-15 the coordinator pinned each lane and carried client thread, then each card's first step
// had the thread detach itself, and every one came out unpinned: the app's detach takes no pin. Devon Stone's thread was pinned at
// 22:19:24 and unpinned after its detach at 22:19:32. Its link, made by the bridge at 22:19:18, was gone by 22:28, and with it the
// name the bridge had given it; Central Energy's and Norah's links went the same way. The link did not go because of the detach:
// OW's read of Rob's sessions had come back full that evening (1,000 rows, its limit), so every row of the feed said `sole: false`,
// and B3 read that as "this thread worked for another project too" for every link the bridge had made by itself.
//
// Every client and thread below is made up.

import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import { SOLE_UNPROVEN_MIN, withSoleKnown } from './threads'
import { SHARED_REPAIR_FROM, SHARED_REPAIR_TO } from './register'
import type { Thread } from './register-world.test-helper'
import { NOW, HOUR, DAYS, LONG, ago, ACME, BOLT, CEDAR, SELF, SELF_CLI, INTERNAL, thread, feed, world, mm, declared } from './register-world.test-helper'

const DETACH = 'mcp__ccd_session_mgmt__detach_session'
const MIN = 60_000
/** The app's answer to a detach, as the engine hands it to the hooks above it. */
const answered = (text: string, isError = false) => (isError ? { isError: true as const, result: text, text } : { result: text, text })
const DETACHED = 'Session local_self detached; it is now a top-level session.'
const logOf = (w: { written: Array<{ path: string; text: string }> }) => w.written.filter(f => f.path.endsWith('bridge-notices.log')).map(f => f.text).join('')
const pinCalls = (w: { calls: Array<{ tool: string; args: Record<string, unknown> }> }) => w.calls.filter(c => c.tool === 'set_pinned').map(c => `${String(c.args.session_id)} ${String(c.args.pinned)}`)

/** Other sessions' rows, as a full read of OW gives them: each `sole: false`. */
const fillers = (n: number) => Array.from({ length: n }, (_, i) => ({ ...declared(CEDAR, `cli-filler-${i}`, 3 + i), sole: false }))
/** The feed of a full read: this thread's session declared Bolt alone, and like every row it says `sole: false`. */
const fullRead = (self = SELF_CLI) => feed({ threads: [{ ...declared(BOLT, self, 0), sole: false }, ...fillers(SOLE_UNPROVEN_MIN)] })
/** The carried thread as the switch card started it: under the coordinator, not yet detached, not pinned by the bridge yet. */
const carried = (over: Partial<Thread> = {}) => ({ ...thread(SELF, 'Bolt Staffing — Sam (+3 carried)', 0), parentSessionId: 'local_coord', detached: false, ...over }) as Thread

describe('0.7.140: withSoleKnown, OW\'s `sole` when its read came back full', () => {
  const row = (sole?: boolean) => ({ ...declared(ACME, 'cli-a', 1), ...(sole === undefined ? {} : { sole }) })

  test('a full read by OW\'s word: every row\'s `sole` taken out, the rows otherwise as they were', () => {
    const rows = [row(false), row(true), row()]
    expect(withSoleKnown(rows, true)).toEqual([row(), row(), row()])
  })

  test(`a full read by its rows (an OW that does not say): ${SOLE_UNPROVEN_MIN} rows or more and not one says true`, () => {
    const many = Array.from({ length: SOLE_UNPROVEN_MIN }, () => row(false))
    expect(withSoleKnown(many).every(t => !('sole' in t))).toBe(true)
    // a row with no `sole` among them changes nothing
    expect(withSoleKnown([...many, row()]).every(t => !('sole' in t))).toBe(true)
  })

  test('a read that proves something is read as it is: one row says true, or too few rows to tell', () => {
    const many = [...Array.from({ length: SOLE_UNPROVEN_MIN }, () => row(false)), row(true)]
    expect(withSoleKnown(many)).toEqual(many)
    const few = Array.from({ length: SOLE_UNPROVEN_MIN - 1 }, () => row(false))
    expect(withSoleKnown(few)).toEqual(few)
    expect(withSoleKnown(few, false)).toEqual(few)
    expect(withSoleKnown([])).toEqual([])
  })
})

describe('0.7.140: a thread that detaches itself keeps its pin and its link', () => {
  test('the 12-15 replay: linked and pinned by the bridge, then the thread detaches itself on a full read\'s feed; pin and link stay through every sync', LONG, async ($, on) => {
    const w = world(on, { feed: fullRead(), self: carried(), threads: [], store: { 'mm.threads': { [SELF_CLI]: { app: SELF, at: NOW } } } })
    // the card's first step, below: the thread detaches itself, and the app's detach takes the pin
    on('tool.call', { tool: DETACH }, () => {
      const t = w.threads.get(SELF) as Thread & { detached?: boolean }
      t.pinned = false
      t.detached = true
      return answered(DETACHED)
    })
    await mm($, '')
    // linked by itself (its session declared Bolt alone), pinned (Bolt's reply is due within 24 hours) and named for Bolt
    expect(w.stored['mm.links']).toEqual({ [BOLT]: SELF })
    expect(w.stored['mm.auto']).toMatchObject({ [BOLT]: { sid: SELF } })
    expect(w.threads.get(SELF)?.pinned).toBe(true)
    expect(w.threads.get(SELF)?.title).toMatch(/Bolt Staffing/)
    const named = w.threads.get(SELF)?.title

    const r = (await $.tool.call({ tool: DETACH, session_id: 'self' } as never)) as { text?: string }
    expect(r.text).toBe(DETACHED)
    // pinned again at once, by the bridge
    expect(w.threads.get(SELF)?.pinned).toBe(true)
    expect(pinCalls(w).at(-1)).toBe(`${SELF} true`)
    expect(logOf(w)).toContain(`top level: ${SELF} was pinned before its detach, and the detach took the pin: pinned again`)

    // the syncs after it (until 0.7.139 the first of them let the link go, gave the thread its card title back and took the pin off)
    for (let i = 0; i < 4; i++) {
      await w.clock.advance(6 * MIN)
      await mm($, '')
    }
    expect(w.stored['mm.links']).toEqual({ [BOLT]: SELF })
    expect(w.stored['mm.auto']).toMatchObject({ [BOLT]: { sid: SELF } })
    expect(w.threads.get(SELF)?.pinned).toBe(true)
    expect(w.threads.get(SELF)?.title).toBe(named)
    // no pin of the person's was read as taken off
    expect((w.stored['mm.unpinned'] as Record<string, unknown> | undefined)?.[SELF]).toBeUndefined()
    expect(logOf(w)).not.toContain('link undone (B3)')
  })

  test('a feed that proves `sole` still lets go a link whose thread worked for another project too (B3), and says so in the log', LONG, async ($, on) => {
    const proven = (sole: boolean) => feed({ threads: [{ ...declared(BOLT, SELF_CLI, 0), sole }, ...fillers(SOLE_UNPROVEN_MIN).map(t => ({ ...t, sole: true }))] })
    const w = world(on, { feed: proven(true), self: thread(SELF, 'Carried work', 0), threads: [], store: { 'mm.threads': { [SELF_CLI]: { app: SELF, at: NOW } } } })
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({ [BOLT]: SELF })
    w.setFeed(proven(false))
    await w.clock.advance(6 * MIN)
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({})
    expect(w.threads.get(SELF)).toMatchObject({ title: 'Carried work', pinned: false })
    expect(logOf(w)).toContain(`link undone (B3): ${BOLT} let go of ${SELF}`)
  })

  test('a thread that was not pinned before its detach is not pinned by it', async ($, on) => {
    const w = world(on, { self: carried() })
    on('tool.call', { tool: DETACH }, () => answered(DETACHED))
    await $.tool.call({ tool: DETACH, session_id: 'self' } as never)
    expect(pinCalls(w)).toEqual([])
    expect(w.threads.get(SELF)?.pinned).toBe(false)
  })

  test('a non-client thread the person pinned, detached by id: pinned again', async ($, on) => {
    const w = world(on, { threads: [{ ...thread('local_lane', 'Dialer: call list', 1, { pinned: true }), parentSessionId: SELF, detached: false } as Thread] })
    on('tool.call', { tool: DETACH }, () => {
      ;(w.threads.get('local_lane') as Thread).pinned = false
      return answered('Session local_lane detached; it is now a top-level session.')
    })
    await $.tool.call({ tool: DETACH, session_id: 'local_lane' } as never)
    expect(w.threads.get('local_lane')?.pinned).toBe(true)
  })

  for (const [what, answer] of [
    ['the app refused the detach', answered('Refusing to detach session local_self: detach_session only moves a session this session started, or this session itself.', true)],
    ['the person declined it', { deny: 'The user declined this tool call.' }],
  ] as Array<[string, unknown]>) {
    test(`${what}: nothing is pinned, and the answer is handed back untouched`, async ($, on) => {
      const w = world(on, { self: carried({ pinned: true }) })
      on('tool.call', { tool: DETACH }, () => answer as never)
      const r = await $.tool.call({ tool: DETACH, session_id: 'self' } as never)
      expect(r).toEqual(answer)
      expect(pinCalls(w)).toEqual([])
    })
  }

  test('the app refuses the pin: the detach\'s answer is handed back all the same', async ($, on) => {
    const w = world(on, { self: carried({ pinned: true }), refusePins: { [SELF]: 'A scheduled task\'s run cannot be pinned.' } })
    on('tool.call', { tool: DETACH }, () => {
      ;(w.threads.get(SELF) as Thread).pinned = false
      return answered(DETACHED)
    })
    const r = (await $.tool.call({ tool: DETACH, session_id: 'self' } as never)) as { text?: string }
    expect(r.text).toBe(DETACHED)
    expect(w.threads.get(SELF)?.pinned).toBe(false)
  })
})

describe('0.7.140: the threads a full read put on record as shared are taken off it, once', () => {
  test('a record dated from the cut on goes; one before it stays; the repair runs once', LONG, async ($, on) => {
    const w = world(on, {
      feed: feed({ threads: [] }),
      store: { 'mm.shared': { local_old: SHARED_REPAIR_FROM - DAYS, local_new: SHARED_REPAIR_FROM + HOUR, local_edge: SHARED_REPAIR_FROM, local_past: SHARED_REPAIR_TO } },
    })
    await mm($, '')
    expect(w.stored['mm.shared']).toEqual({ local_old: SHARED_REPAIR_FROM - DAYS, local_past: SHARED_REPAIR_TO })
    expect(w.stored['mm.sharedRepair1']).toMatchObject({ dropped: 2 })
    expect(logOf(w)).toContain('shared threads: 2 taken off the record')
    // a thread put on record after the repair ran is left there
    ;(w.stored['mm.shared'] as Record<string, number>).local_later = SHARED_REPAIR_FROM + 2 * HOUR
    await w.clock.advance(6 * MIN)
    await mm($, '')
    expect(w.stored['mm.shared']).toEqual({ local_old: SHARED_REPAIR_FROM - DAYS, local_past: SHARED_REPAIR_TO, local_later: SHARED_REPAIR_FROM + 2 * HOUR })
  })

  test('a thread whose rows really name two clients is put back by the same sync', async ($, on) => {
    const w = world(on, {
      feed: feed({ threads: [declared(ACME, 'cli-hub', 1), declared(BOLT, 'cli-hub2', 1)] }),
      threads: [thread('local_hub', 'Hub', 1)],
      store: { 'mm.threads': { 'cli-hub': { app: 'local_hub', at: NOW }, 'cli-hub2': { app: 'local_hub', at: NOW } }, 'mm.shared': { local_hub: SHARED_REPAIR_FROM + HOUR } },
    })
    await mm($, '')
    expect(Object.keys(w.stored['mm.shared'] as object)).toEqual(['local_hub'])
    expect(w.stored['mm.links']).toEqual({})
  })
})

describe('0.7.140 (Rob, 2026-12-15: "I manage the non-client threads"): no bridge path unpins a non-client thread', () => {
  /** The internal-ops project with one ticket due today, as the founder's feed lists it. */
  const internalDue = (open: boolean) =>
    feed({
      drafts: [],
      mail: [],
      tickets: open ? { due_today: [{ ticket_id: 't-int', project_id: INTERNAL, project_name: 'Massmarket AI', title: 'Fix the seat watch', due_at: new Date(NOW + 2 * HOUR).toISOString(), due_source: 'commitment', assignee_email: 'builder-a@example.com', internal: true }] } : {},
    })

  test('an internal project\'s thread the bridge pinned keeps its pin once its item clears', LONG, async ($, on) => {
    const w = world(on, { feed: internalDue(true), threads: [thread('local_int', 'Seat watch fix', 1)], store: { 'mm.links': { [INTERNAL]: 'local_int' } } })
    await mm($, '')
    expect(w.threads.get('local_int')?.pinned).toBe(true)
    w.setFeed(internalDue(false))
    for (let i = 0; i < 3; i++) {
      await w.clock.advance(6 * MIN)
      await mm($, '')
    }
    // until 0.7.139 the bridge took its own pin off here
    expect(w.threads.get('local_int')?.pinned).toBe(true)
    expect(pinCalls(w).filter(c => c === 'local_int false')).toEqual([])
  })

  test('a client thread the bridge pinned is still unpinned once its client clears', LONG, async ($, on) => {
    const w = world(on, { feed: feed({ drafts: [], tickets: {} }), threads: [thread('local_b', 'Staffing plan', 1)], store: { 'mm.links': { [BOLT]: 'local_b' } } })
    await mm($, '')
    expect(w.threads.get('local_b')?.pinned).toBe(true)
    w.setFeed(feed({ drafts: [], mail: [], tickets: {} }))
    await w.clock.advance(6 * MIN)
    await mm($, '')
    expect(w.threads.get('local_b')?.pinned).toBe(false)
  })
})

void ago
