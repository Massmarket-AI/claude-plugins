// (0.7.117, OW ticket 5ca6ac05) A thread whose bridge stopped while the app still runs it: found by the lease's holder on its
// sync, said in every other thread's band and under the thread's row in the pane. Read only: nothing goes into any thread.
// The bridge against a pretend desktop app, feed and store (register-world.test-helper.ts); every client and thread is made up.

import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import { threadTitleShort } from './queue'
import { ACME, NOW, bandLines, feed, lines, pane, thread, tickOnce, world } from './register-world.test-helper'
import { AWAKE_GAP_MS, STOPPED_MS, findStopped, stoppedBandLines, stoppedLine, stoppedOf, stoppedToDraw } from './stopped'
import type { StoppedKept } from './stopped'

const MIN = 60_000
const name = threadTitleShort
const DEAD = 'local_dead'
const OK = 'local_ok'
const base = { me: 'local_self', name, watch: {} }
/** Sixteen minutes of ticks and three syncs: well under a few seconds on an idle computer, a minute on one under heavy load. */
const SLOW = { timeoutMs: 180_000 }

describe('0.7.117: which threads lost the bridge in a running process', () => {
  test('a live thread whose own tick is older than ten minutes, on a computer awake all that time, is named', async () => {
    const found = findStopped({
      ...base,
      threads: [
        { sessionId: DEAD, title: 'Headsail notes', live: true, pid: 41 },
        { sessionId: OK, title: 'Other', live: true, pid: 42 },
      ],
      seen: { [DEAD]: { tick: NOW - 11 * MIN }, [OK]: { tick: NOW - MIN } },
      watch: { [DEAD]: { pid: 41, from: NOW - 60 * MIN }, [OK]: { pid: 42, from: NOW - 60 * MIN } },
      now: NOW,
      awakeSince: NOW - 60 * MIN,
    })
    expect(found.threads).toEqual([{ sid: DEAD, title: 'Headsail notes', since: NOW - 11 * MIN }])
    expect(found.watch).toEqual({ [DEAD]: { pid: 41, from: NOW - 60 * MIN }, [OK]: { pid: 42, from: NOW - 60 * MIN } })
  })

  test('ten minutes exactly is not yet; the thread that checks, a thread the app runs no process for, and one whose bridge never ran here are never named', async () => {
    const seen = { [DEAD]: { tick: NOW - 10 * MIN }, local_self: { tick: NOW - 30 * MIN }, local_gone: { tick: NOW - 30 * MIN }, local_never: undefined }
    const found = findStopped({
      ...base,
      threads: [
        { sessionId: DEAD, title: 'a', live: true, pid: 41 },
        { sessionId: 'local_self', title: 'me', live: true, pid: 40 },
        { sessionId: 'local_gone', title: 'evicted', pid: 43 },
        { sessionId: 'local_never', title: 'remote host', live: true, pid: 44 },
        { sessionId: 'local_nopid', title: 'no pid', live: true },
      ],
      seen,
      watch: { [DEAD]: { pid: 41, from: NOW - 60 * MIN }, local_never: { pid: 44, from: NOW - 60 * MIN } },
      now: NOW,
      awakeSince: NOW - 60 * MIN,
    })
    expect(found.threads).toEqual([])
    // the watch keeps what the app runs now: the evicted thread and the one with no pid are not in it, nor the checker itself
    expect(Object.keys(found.watch).sort()).toEqual([DEAD, 'local_never'])
  })

  test('a process the app started again gets the full ten minutes from the first sync that saw it, whatever its old tick says', async () => {
    const threads = [{ sessionId: DEAD, title: 'Reopened', live: true, pid: 99 }]
    const seen = { [DEAD]: { tick: NOW - 40 * MIN } }
    // the app lists a new process (pid 99, was 41): its clock starts now
    const first = findStopped({ ...base, threads, seen, watch: { [DEAD]: { pid: 41, from: NOW - 60 * MIN } }, now: NOW, awakeSince: NOW - 60 * MIN })
    expect(first.threads).toEqual([])
    expect(first.watch[DEAD]).toEqual({ pid: 99, from: NOW })
    // still silent nine minutes on; named once ten have passed with no tick from the new process either
    expect(findStopped({ ...base, threads, seen, watch: first.watch, now: NOW + 9 * MIN, awakeSince: NOW - 60 * MIN }).threads).toEqual([])
    expect(findStopped({ ...base, threads, seen, watch: first.watch, now: NOW + 11 * MIN, awakeSince: NOW - 60 * MIN }).threads.map(t => t.sid)).toEqual([DEAD])
  })

  test('after a sleep or a pause (a new run of ticks), every thread gets the full ten minutes again', async () => {
    const threads = [{ sessionId: DEAD, title: 'Slept', live: true, pid: 41 }]
    const seen = { [DEAD]: { tick: NOW - 50 * MIN } }
    const watch = { [DEAD]: { pid: 41, from: NOW - 60 * MIN } }
    // the computer woke 5 minutes ago: nobody ticked while it slept
    expect(findStopped({ ...base, threads, seen, watch, now: NOW, awakeSince: NOW - 5 * MIN }).threads).toEqual([])
    // 11 minutes after waking, with still no tick of its own, it is named
    expect(findStopped({ ...base, threads, seen, watch, now: NOW + 6 * MIN, awakeSince: NOW - 5 * MIN }).threads.map(t => t.sid)).toEqual([DEAD])
    expect(AWAKE_GAP_MS).toBe(3 * MIN)
    expect(STOPPED_MS).toBe(10 * MIN)
  })

  test('a thread drawing its band is never told of itself, and one that ticked again since the record is dropped at once', async () => {
    const kept: StoppedKept = { at: NOW, threads: [{ sid: DEAD, title: 'Dead', since: NOW - 20 * MIN }, { sid: 'local_self', title: 'Me', since: NOW - 20 * MIN }, { sid: 'local_back', title: 'Back', since: NOW - 20 * MIN }], watch: {} }
    const seen = { local_back: { tick: NOW - MIN }, [DEAD]: { tick: NOW - 20 * MIN } }
    expect(stoppedToDraw(kept, seen, 'local_self')).toEqual([{ sid: DEAD, title: 'Dead' }])
  })

  test('a record of another shape is an empty one; a damaged entry is left out', async () => {
    expect(stoppedOf(undefined)).toEqual({ at: 0, threads: [], watch: {} })
    expect(stoppedOf('x')).toEqual({ at: 0, threads: [], watch: {} })
    expect(stoppedOf({ at: 5, threads: [{ sid: 'nope', title: 'x', since: 1 }, { sid: DEAD, title: 'ok', since: 2 }, { sid: DEAD, title: 'dup', since: 3 }], watch: { [DEAD]: { pid: 'x', from: 1 }, [OK]: { pid: 7, from: 1 } } })).toEqual({
      at: 5,
      threads: [{ sid: DEAD, title: 'ok', since: 2 }],
      watch: { [OK]: { pid: 7, from: 1 } },
    })
  })

  test('the words: one line a thread, then one that counts the rest', async () => {
    expect(stoppedLine('Headsail')).toBe('The bridge stopped in Headsail. Type /reload-plugins there, or start a fresh thread.')
    const four = ['A', 'B', 'C', 'D'].map(title => ({ title }))
    expect(stoppedBandLines(four)).toEqual([stoppedLine('A'), stoppedLine('B'), stoppedLine('C'), 'The bridge also stopped in 1 more thread. Type /reload-plugins in each.'])
    expect(stoppedBandLines([])).toEqual([])
  })
})

describe('0.7.117: the holder finds it on its sync, and every other thread says so', () => {
  /** A thread the app runs whose bridge stopped (its tick 20 minutes old), and one whose bridge ticks; Acme linked to the stopped one. */
  const stoppedWorld = (on: Parameters<typeof world>[0]) =>
    world(on, {
      feed: feed(),
      threads: [thread(DEAD, 'Acme reply work', 1, { live: true, pid: 4101 }), thread(OK, 'Other notes', 1, { live: true, pid: 4102 })],
      store: { 'mm.links': { [ACME]: DEAD }, 'mm.seen': { [DEAD]: { tick: NOW - 20 * MIN }, [OK]: { tick: NOW - MIN } } },
    })
  /** Minutes on, with the healthy thread ticking as its own bridge would. */
  const minutes = async (w: ReturnType<typeof world>, n: number) => {
    for (let i = 0; i < n; i++) {
      await w.clock.advance(MIN)
      const seen = (w.stored['mm.seen'] ?? {}) as Record<string, { tick: number }>
      w.stored['mm.seen'] = { ...seen, [OK]: { tick: w.clock.now() } }
    }
  }
  // The first sync gives the thread linked to Acme the bridge's own name ("🟡 …h left · Acme Roofing · …"), and the band
  // names a thread of that kind by its client (threadTitleShort), so the line says Acme Roofing, not the app's first title.
  const LINE = stoppedLine('Acme Roofing')

  test('named after ten minutes of this thread ticking, in the band and under Acme\'s row; nothing sent into any thread', SLOW, async ($, on) => {
    const w = stoppedWorld(on)
    await tickOnce($, w)
    // the first sync only starts the watch: this thread has just begun ticking
    expect(stoppedOf(w.stored['mm.stopped']).threads).toEqual([])
    expect(stoppedOf(w.stored['mm.stopped']).watch).toMatchObject({ [DEAD]: { pid: 4101 }, [OK]: { pid: 4102 } })
    expect((await bandLines($)).lines).not.toContain(LINE)
    await minutes(w, 16)
    expect(stoppedOf(w.stored['mm.stopped']).threads.map(t => t.sid)).toEqual([DEAD])
    expect((await bandLines($)).lines[0]).toBe(LINE)
    const ui = await pane($)
    const drawn = await lines(ui)
    expect(drawn).toContain(LINE)
    // under Acme's own row (the row whose thread it is), and nowhere else
    expect(drawn.filter(l => l === LINE).length).toBe(1)
    expect(drawn.indexOf(LINE)).toBeGreaterThan(drawn.findIndex(l => l !== LINE && l.includes('Acme Roofing')))
    expect(drawn.findIndex(l => l !== LINE && l.includes('Acme Roofing'))).toBeGreaterThanOrEqual(0)
    await ui.unmount()
    // ⛔ read only: the finding goes into no thread and nowhere else. (The bridge's own "drafts ready" update to the thread
    // linked to Acme still goes, as it does for any linked thread: it is not this feature's, so only these words are checked.)
    const told = (x: unknown) => /bridge (?:also )?stopped|reload-plugins/i.test(JSON.stringify(x))
    expect(w.calls.filter(c => c.tool === 'send_message' && told(c.args))).toEqual([])
    expect(w.appended.filter(told)).toEqual([])
    expect(w.notices.filter(told)).toEqual([])
  })

  test('/reload-plugins worked there (it ticks again): its line goes at once, and the next sync drops it from the record', SLOW, async ($, on) => {
    const w = stoppedWorld(on)
    await tickOnce($, w)
    await minutes(w, 16)
    expect((await bandLines($)).lines[0]).toBe(LINE)
    const seen = w.stored['mm.seen'] as Record<string, { tick: number }>
    w.stored['mm.seen'] = { ...seen, [DEAD]: { tick: w.clock.now() } }
    await minutes(w, 1)
    expect((await bandLines($)).lines).not.toContain(LINE)
    await minutes(w, 5)
    expect(stoppedOf(w.stored['mm.stopped']).threads).toEqual([])
  })

  test('a thread the app no longer runs (evicted, closed) is never named', SLOW, async ($, on) => {
    const w = world(on, {
      feed: feed(),
      threads: [thread(DEAD, 'Evicted', 1, { pid: 4101 })],
      store: { 'mm.seen': { [DEAD]: { tick: NOW - 60 * MIN } } },
    })
    await tickOnce($, w)
    await minutes(w, 16)
    expect(stoppedOf(w.stored['mm.stopped']).threads).toEqual([])
    expect((await bandLines($)).lines.some(l => l.startsWith('The bridge stopped'))).toBe(false)
  })
})
