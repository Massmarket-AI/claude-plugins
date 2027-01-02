// The bridge against a pretend desktop app (register-world.test-helper.ts): a thread the person placed under a parent in the
// sidebar is never asked to detach itself (0.7.108).
//
// Why: the bridge asks a client thread the app shows as a child to detach itself (0.7.44, Rob 2026-11-10: "we always want it to
// be parent threads"), and asks again every 7 days while the app still shows it a child. The app refuses a detach for a thread
// the person placed under its parent themselves, and nothing in `get_session` or the list tells such a thread apart. Law Office
// of Marta Kingsley's thread was asked four times (11-11, 11-18, 11-27, 12-04) and refused each time, a turn of its own each
// time. The person nesting a thread is the person's choice: the bridge learns it from the refusal and leaves it there.
//
// Every client and thread below is made up.

import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import { DETACH_SELF_NOTE, TOP_LEVEL_STEP } from './threads'
import type { Thread } from './register-world.test-helper'
import { NOW, HOUR, DAYS, LONG, ago, ACME, BOLT, SELF, INTERNAL, ACME_KICKOFF, BOLT_AUTO_UPDATE, thread, feed, world, sends, mm, steppedUpdate, tickOnce } from './register-world.test-helper'

/** The app's refusal, verbatim (Law Office of Marta Kingsley's thread, 12-04). */
const PLACED = 'Refusing to detach this session: the user placed it under its parent (a fork or a task they started there), so moving it is theirs to do from the sidebar.'
/** The app's other refusal: the thread asking did not start that one. Nothing about the person. */
const NOT_MINE = 'Refusing to detach session local_x ("Roof quote"): detach_session only moves a session this session started, or this session itself.'
const DETACH = 'mcp__ccd_session_mgmt__detach_session'

/** A thread another thread started, or the person placed, as the app answers it: its parent named and not moved to top level. */
const child = (sid: string, title: string, hoursAgo: number, parent = 'local_par', over: Record<string, unknown> = {}) =>
  ({ ...thread(sid, title, hoursAgo), parentSessionId: parent, startedBy: parent, detached: false, ...over }) as Thread
/** The housekeeping notes the bridge sent, by thread. */
const notes = (w: Parameters<typeof sends>[0]) => sends(w).filter(c => c.args.message === DETACH_SELF_NOTE).map(c => String(c.args.session_id))
/** Every message the bridge sent that carries the top-level step. */
const stepsSent = (w: Parameters<typeof sends>[0]) => sends(w).filter(c => String(c.args.message).includes(TOP_LEVEL_STEP)).map(c => String(c.args.session_id))
const logOf = (w: { written: Array<{ path: string; text: string }> }) => w.written.filter(f => f.path.endsWith('bridge-notices.log')).map(f => f.text).join('')
const searches = (w: { calls: Array<{ tool: string }> }) => w.calls.filter(c => c.tool === 'search_session_transcripts').length
const boltOnly = () => feed({ drafts: [], tickets: {} })
const acmeOnly = () => feed({ mail: [], tickets: {}, threads: [] })
/** The app's answer to a detach, as the engine hands it to the hooks above it. */
const answered = (text: string, isError = true) => (isError ? { isError: true as const, result: text, text } : { result: text, text })

describe('0.7.108: a thread the person placed under a parent is never asked to detach itself', () => {
  // ---------------------------------------------------------------- the refusal, seen in the thread that got it

  test('the thread\'s own detach refused as placed by the person: on record, logged once, and the answer handed back untouched', async ($, on) => {
    const w = world(on, { self: child(SELF, 'Marta work', 0) })
    on('tool.call', { tool: DETACH }, () => answered(PLACED))
    const r = (await $.tool.call({ tool: DETACH, session_id: 'self' } as never)) as { isError?: boolean; text?: string }
    expect(r.isError).toBe(true)
    expect(r.text).toBe(PLACED)
    expect(w.stored['mm.userPlaced']).toEqual({ [SELF]: NOW })
    expect(logOf(w)).toContain(`top level: ${SELF} was placed under its parent by the person: never asked to detach itself again`)
    // a second refusal writes nothing new and logs nothing new
    await w.clock.advance(HOUR)
    await $.tool.call({ tool: DETACH, session_id: 'self' } as never)
    expect(w.stored['mm.userPlaced']).toEqual({ [SELF]: NOW })
    expect(logOf(w).split('was placed under its parent').length - 1).toBe(1)
  })

  test('the same words as a plain answer, and for a thread named by id: that thread is on record', async ($, on) => {
    const w = world(on)
    on('tool.call', { tool: DETACH }, () => answered(PLACED.replace('this session', 'session local_named'), false))
    await $.tool.call({ tool: DETACH, session_id: 'local_named' } as never)
    expect(w.stored['mm.userPlaced']).toEqual({ local_named: NOW })
  })

  for (const [what, answer] of [
    ['the app\'s other refusal', answered(NOT_MINE)],
    ['a detach that worked', answered('Session local_self detached; it is now a top-level session.', false)],
    ['a refusal before the app (a deny)', { deny: 'The user declined this tool call.' }],
  ] as Array<[string, unknown]>) {
    test(`${what}: nothing on record`, async ($, on) => {
      const w = world(on, { self: child(SELF, 'Marta work', 0) })
      on('tool.call', { tool: DETACH }, () => answer as never)
      await $.tool.call({ tool: DETACH, session_id: 'self' } as never)
      expect(w.stored['mm.userPlaced']).toBeUndefined()
    })
  }

  // ---------------------------------------------------------------- (6) the housekeeping note

  test('(6) a linked child client thread on record as placed: no note on any sync, even with its last ask 8 days old', LONG, async ($, on) => {
    const w = world(on, {
      feed: boltOnly(),
      threads: [child('local_b', 'Staffing plan', 20)],
      store: { 'mm.links': { [BOLT]: 'local_b' }, 'mm.userPlaced': { local_b: NOW - DAYS }, 'mm.detachAsked': { local_b: NOW - 8 * DAYS } },
    })
    await tickOnce($, w)
    expect(w.threads.get('local_b')?.pinned).toBe(true)
    for (let i = 0; i < 3; i++) await w.clock.advance(6 * 60_000)
    expect(notes(w)).toEqual([])
    expect(stepsSent(w)).toEqual([])
    expect(w.stored['mm.detachAsked']).toEqual({ local_b: NOW - 8 * DAYS })
  })

  test('(6) ⛔ a refusal from before this version: the app\'s transcripts show it, so the thread is on record and gets no note; the search runs once', LONG, async ($, on) => {
    const w = world(on, {
      feed: boltOnly(),
      threads: [child('local_b', 'Staffing plan', 20)],
      store: { 'mm.links': { [BOLT]: 'local_b' } },
      transcripts: [
        { sessionId: 'local_b', text: PLACED },
        { sessionId: 'local_gone', text: PLACED, isArchived: true },
        { sessionId: 'local_other', text: NOT_MINE },
      ],
    })
    await tickOnce($, w)
    expect(notes(w)).toEqual([])
    expect(Object.keys(w.stored['mm.userPlaced'] as object)).toEqual(['local_b'])
    expect((w.stored['mm.userPlaced'] as Record<string, number>).local_b).toBeGreaterThanOrEqual(NOW)
    expect(logOf(w)).toContain('top level: local_b was placed under its parent by the person: never asked to detach itself again')
    for (let i = 0; i < 3; i++) await w.clock.advance(6 * 60_000)
    expect(notes(w)).toEqual([])
    expect(stepsSent(w)).toEqual([])
    expect(searches(w)).toBe(1)
  })

  test('(6) the transcripts show nothing: the note goes as before; the search is not run again for 6 hours', LONG, async ($, on) => {
    const w = world(on, { feed: boltOnly(), threads: [child('local_b', 'Staffing plan', 20)], store: { 'mm.links': { [BOLT]: 'local_b' } } })
    await tickOnce($, w)
    expect(notes(w)).toEqual(['local_b'])
    expect(w.stored['mm.userPlaced']).toBeUndefined()
    expect(searches(w)).toBe(1)
    // due again (its ask 8 days old, and quiet: the note itself was activity), so the next sync has someone to ask
    w.stored['mm.detachAsked'] = { local_b: NOW - 8 * DAYS }
    const t = w.threads.get('local_b')
    if (t) t.lastActivityAt = ago(20)
    await w.clock.advance(6 * 60_000)
    expect(notes(w)).toEqual(['local_b', 'local_b'])
    expect(searches(w)).toBe(1)
  })

  test('(6) the search fails: the note goes as before (the refusal it brings is then on record)', LONG, async ($, on) => {
    const w = world(on, { feed: boltOnly(), threads: [child('local_b', 'Staffing plan', 20)], store: { 'mm.links': { [BOLT]: 'local_b' } }, searchFails: 'internal error' })
    await tickOnce($, w)
    expect(notes(w)).toEqual(['local_b'])
    expect(w.stored['mm.userPlaced']).toBeUndefined()
  })

  // ---------------------------------------------------------------- (7) a child under a pinned client thread

  for (const placed of [false, true]) {
    test(`(7) an internal thread under a pinned client thread${placed ? ', placed there by the person: stays, no note' : ': asked to leave, as before'}`, LONG, async ($, on) => {
      const P = 'local_b'
      const w = world(on, {
        feed: feed({ tickets: {} }),
        threads: [thread(P, 'Staffing plan', 20), child('local_k3', 'Internal work', 20, P)],
        store: {
          'mm.links': { [BOLT]: P },
          'mm.current': { local_k3: { pid: INTERNAL, how: 'skill', at: NOW - HOUR } },
          ...(placed ? { 'mm.userPlaced': { local_k3: NOW - DAYS } } : {}),
        },
      })
      await tickOnce($, w)
      await w.clock.advance(6 * 60_000)
      expect(w.threads.get(P)?.pinned).toBe(true)
      expect(notes(w)).toEqual(placed ? [] : ['local_k3'])
    })
  }

  // ---------------------------------------------------------------- an update carries no step into it

  test('an update by itself into a child on record as placed: no step, no ask on record', LONG, async ($, on) => {
    const w = world(on, { feed: boltOnly(), threads: [child('local_b', 'Staffing plan', 20)], store: { 'mm.links': { [BOLT]: 'local_b' }, 'mm.userPlaced': { local_b: NOW - DAYS } } })
    await tickOnce($, w)
    for (let i = 0; i < 11; i++) await w.clock.advance(60_000)
    await w.clock.advance(3_000)
    expect(sends(w).map(c => [c.args.session_id, c.args.message])).toEqual([['local_b', BOLT_AUTO_UPDATE('local_b').args.message]])
    expect(stepsSent(w)).toEqual([])
    expect(w.stored['mm.detachAsked']).toBeUndefined()
  })

  test('the person\'s Update into a child on record as placed: no step, no ask on record', async ($, on) => {
    const w = world(on, { feed: acmeOnly(), threads: [child('local_a', 'Roof quote', 30)], store: { 'mm.links': { [ACME]: 'local_a' }, 'mm.userPlaced': { local_a: NOW - DAYS } } })
    await mm($, 'update acme roofing')
    const acmeUpdate = `New since this thread last worked on this client: drafts ready.\n${ACME_KICKOFF}`
    expect(sends(w).map(c => [c.args.session_id, c.args.message])).toEqual([['local_a', acmeUpdate]])
    expect(sends(w).map(c => c.args.message)).not.toContain(steppedUpdate(acmeUpdate))
    expect(w.stored['mm.detachAsked']).toBeUndefined()
  })
})
