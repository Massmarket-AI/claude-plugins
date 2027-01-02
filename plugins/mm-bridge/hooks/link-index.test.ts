// (0.7.118, OW ticket 5ca6ac05) The link pass's tables (`threadIndex`) change how fast the helpers answer, never what they answer.
//
// The helpers as they were before 0.7.118 are copied below, verbatim (`was*`). Each test builds 200 made-up worlds of pairs,
// feed rows, links, markers and app threads, with the cases that decide answers mixed in: a pair with no `since` (start unknown),
// two sessions in one thread, a row OW marks `sole: false`, a thread two clients' sessions reached, a marker for another client,
// a session the pairs do not know, an archived thread. Every answer with the index must be the answer without it, and the
// answer of the copy. Every client and thread here is made up.

import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'

import type { FeedThread } from './queue'
import { LONG } from './register-world.test-helper'
import {
  autoLinkFate, autoLinkFor, clientThreads, declaredOther, feedRowsOf, markedThreads, newerThreadFor, onlyClients, ownThreads, ownerOf, sharedThreads, soleClient, threadIndex, threadStart,
} from './threads'
import type { AppThread, Pairs, Sent, ThreadIndex } from './threads'

// ======================================================================== the helpers before 0.7.118, verbatim

const ms = (iso: string | null | undefined): number => {
  const t = iso ? Date.parse(iso) : NaN
  return Number.isFinite(t) ? t : NaN
}

function wasSoleClient(sid: string, feedThreads: readonly FeedThread[], pairs: Pairs): string | undefined {
  let only: string | undefined
  for (const t of feedThreads) {
    if (pairs[t.session_id]?.app !== sid) continue
    if (t.sole === false) return undefined
    if (only !== undefined && only !== t.project_id) return undefined
    only = t.project_id
  }
  return only
}

function wasDeclaredOther(projectId: string, sid: string, feedThreads: readonly FeedThread[], pairs: Pairs, marked: Readonly<Record<string, string>> = {}): boolean {
  if (marked[sid] !== undefined && marked[sid] !== projectId) return true
  return feedThreads.some(t => pairs[t.session_id]?.app === sid && (t.project_id !== projectId || t.sole === false))
}

function wasOnlyClients(projectId: string, sid: string, feedThreads: readonly FeedThread[], pairs: Pairs, marked: Readonly<Record<string, string>> = {}): boolean {
  return !wasDeclaredOther(projectId, sid, feedThreads, pairs, marked) && wasSoleClient(sid, feedThreads, pairs) === projectId
}

function wasAutoLinkFate(projectId: string, sid: string, feedThreads: readonly FeedThread[], pairs: Pairs, marked: Readonly<Record<string, string>> = {}): 'stays' | 'goes' | 'unlisted' {
  if (wasDeclaredOther(projectId, sid, feedThreads, pairs, marked)) return 'goes'
  if (feedThreads.some(t => pairs[t.session_id]?.app === sid)) return 'stays'
  return marked[sid] === projectId ? 'stays' : 'unlisted'
}

function wasThreadStart(sid: string, pairs: Pairs): number | undefined {
  let start: number | undefined
  for (const p of Object.values(pairs)) {
    if (!p || p.app !== sid) continue
    if (typeof p.since !== 'number' || !Number.isFinite(p.since)) return undefined
    if (start === undefined || p.since < start) start = p.since
  }
  return start
}

type Skip = {
  unlinked?: Readonly<Record<string, unknown>>
  released?: readonly string[]
  marked?: Readonly<Record<string, string>>
  markedAt?: Readonly<Record<string, number>>
  shared?: ReadonlySet<string>
}

function wasNewerThreadFor(
  projectId: string,
  linked: string,
  links: Readonly<Record<string, string>>,
  feedThreads: readonly FeedThread[],
  pairs: Pairs,
  live: ReadonlyMap<string, AppThread>,
  skip: Skip = {},
): string | undefined {
  const marked = skip.marked ?? {}
  const unlinked = skip.unlinked ?? {}
  const released = skip.released ?? []
  const shared = skip.shared ?? sharedThreads(feedThreads, pairs)
  const known = [wasThreadStart(linked, pairs), ms(live.get(linked)?.lastActivityAt)].filter((t): t is number => typeof t === 'number' && Number.isFinite(t))
  if (!known.length) return undefined
  const from = Math.max(...known)
  let best: { sid: string; start: number } | undefined
  for (const s of live.values()) {
    const sid = s.sessionId
    if (s.isArchived || sid === linked || ownerOf(sid, links) !== undefined) continue
    if (sid in unlinked || released.includes(sid) || shared.has(sid)) continue
    if (wasDeclaredOther(projectId, sid, feedThreads, pairs, marked)) continue
    const start = wasThreadStart(sid, pairs)
    if (start === undefined || start <= from) continue
    const markedAt = skip.markedAt?.[sid]
    const byMarker = marked[sid] === projectId && typeof markedAt === 'number' && Number.isFinite(markedAt) && markedAt >= start
    const byFeed =
      wasSoleClient(sid, feedThreads, pairs) === projectId &&
      feedThreads.some(t => t.project_id === projectId && pairs[t.session_id]?.app === sid && ms(t.last_activity_at) >= start)
    if (!byMarker && !byFeed) continue
    if (!best || start > best.start) best = { sid, start }
  }
  return best?.sid
}

// ======================================================================== made-up worlds

/** A small seeded generator (mulberry32), so every run builds the same worlds. */
function rng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296
  }
}

const DAY = 86_400_000
const T0 = Date.UTC(2026, 9, 12, 14)
const CLIENTS = [1, 2, 3, 4, 5].map(k => `0000000${k}-0000-4000-8000-000000000000`)
const THREADS = Array.from({ length: 24 }, (_, i) => `local_t${i}`)
/** A thread the app does not list: named by pairs, links and markers only. */
const GONE = 'local_gone'

type World = {
  feed: FeedThread[]
  pairs: Pairs
  links: Record<string, string>
  live: Map<string, AppThread>
  marked: Record<string, string>
  markedAt: Record<string, number>
  unlinked: Record<string, number>
  released: string[]
  sent: Record<string, Sent>
}

function worldOf(seed: number): World {
  const r = rng(seed)
  const pick = <T,>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)] as T
  const when = (days: number) => T0 + Math.floor(r() * days * DAY)
  const pairs: Pairs = {}
  for (let i = 0; i < 50; i++) {
    const app = r() < 0.05 ? GONE : pick(THREADS)
    const roll = r()
    const since = roll < 0.8 ? when(10) : roll < 0.9 ? undefined : NaN
    pairs[`cli-${i}`] = since === undefined ? { app, at: when(12) } : { app, at: when(12), since }
  }
  // a pair a corrupt store could hold: never a thread's
  if (r() < 0.3) (pairs as Record<string, unknown>)['cli-null'] = null
  const feed: FeedThread[] = []
  for (let i = 0; i < 45; i++) {
    const roll = r()
    const row: FeedThread = { project_id: pick(CLIENTS), session_id: `cli-${Math.floor(r() * 60)}`, last_activity_at: new Date(when(12)).toISOString() }
    if (roll < 0.1) row.sole = false
    else if (roll < 0.3) row.sole = true
    feed.push(row)
  }
  const links: Record<string, string> = {}
  for (const pid of CLIENTS) if (r() < 0.7) links[pid] = r() < 0.05 ? GONE : pick(THREADS)
  const live = new Map<string, AppThread>()
  for (const sid of THREADS) {
    if (r() < 0.2) continue
    live.set(sid, { sessionId: sid, title: `Thread ${sid}`, isArchived: r() < 0.1, ...(r() < 0.85 ? { lastActivityAt: new Date(when(12)).toISOString() } : {}) })
  }
  const marked: Record<string, string> = {}
  const markedAt: Record<string, number> = {}
  for (const sid of [...THREADS, GONE]) {
    if (r() >= 0.3) continue
    marked[sid] = pick(CLIENTS)
    if (r() < 0.7) markedAt[sid] = when(12)
  }
  const unlinked: Record<string, number> = {}
  const released: string[] = []
  for (const sid of THREADS) {
    if (r() < 0.1) unlinked[sid] = when(12)
    if (r() < 0.05) released.push(sid)
  }
  const sent: Record<string, Sent> = {}
  for (const pid of CLIENTS) if (r() < 0.5) sent[pid] = { sid: pick(THREADS), sig: 'made-up', at: when(12) }
  return { feed, pairs, links, live, marked, markedAt, unlinked, released, sent }
}

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1)
const EVERY_THREAD = [...THREADS, GONE, 'local_nobody']

// ======================================================================== the tests

describe('0.7.118: the link pass\'s tables change no answer', () => {
  test('declaredOther, soleClient, onlyClients, autoLinkFate, threadStart and each thread\'s feed rows: with the index, with an index of other records, and before 0.7.118, alike', LONG, async () => {
    for (const seed of SEEDS) {
      const w = worldOf(seed)
      const ix = threadIndex(w.feed, w.pairs)
      // an index built from other records: never used for these
      const stranger: ThreadIndex = threadIndex(worldOf(seed + 1_000).feed, worldOf(seed + 1_000).pairs)
      const before: unknown[] = []
      const now: unknown[] = []
      const other: unknown[] = []
      for (const sid of EVERY_THREAD) {
        before.push(['start', sid, wasThreadStart(sid, w.pairs)])
        now.push(['start', sid, threadStart(sid, w.pairs, ix)])
        other.push(['start', sid, threadStart(sid, w.pairs, stranger)])
        const rows = w.feed.filter(t => w.pairs[t.session_id]?.app === sid)
        before.push(['rows', sid, rows])
        now.push(['rows', sid, [...feedRowsOf(sid, w.feed, w.pairs, ix)]])
        other.push(['rows', sid, [...feedRowsOf(sid, w.feed, w.pairs, stranger)]])
        before.push(['sole', sid, wasSoleClient(sid, w.feed, w.pairs)])
        now.push(['sole', sid, soleClient(sid, w.feed, w.pairs, ix)])
        other.push(['sole', sid, soleClient(sid, w.feed, w.pairs, stranger)])
        for (const pid of CLIENTS) {
          before.push(['other', pid, sid, wasDeclaredOther(pid, sid, w.feed, w.pairs, w.marked), wasOnlyClients(pid, sid, w.feed, w.pairs, w.marked), wasAutoLinkFate(pid, sid, w.feed, w.pairs, w.marked)])
          now.push(['other', pid, sid, declaredOther(pid, sid, w.feed, w.pairs, w.marked, ix), onlyClients(pid, sid, w.feed, w.pairs, w.marked, ix), autoLinkFate(pid, sid, w.feed, w.pairs, w.marked, ix)])
          other.push(['other', pid, sid, declaredOther(pid, sid, w.feed, w.pairs, w.marked, stranger), onlyClients(pid, sid, w.feed, w.pairs, w.marked, stranger), autoLinkFate(pid, sid, w.feed, w.pairs, w.marked, stranger)])
        }
      }
      expect(now, `seed ${seed}: with the index`).toEqual(before)
      expect(other, `seed ${seed}: with an index of other records`).toEqual(before)
    }
  })

  test('newerThreadFor: for every client and every thread as its linked one, with the index, without it, and before 0.7.118, alike', LONG, async () => {
    let found = 0
    for (const seed of SEEDS) {
      const w = worldOf(seed)
      const ix = threadIndex(w.feed, w.pairs)
      const shared = sharedThreads(w.feed, w.pairs)
      const skip = { unlinked: w.unlinked, released: w.released, marked: w.marked, markedAt: w.markedAt, shared }
      const before: unknown[] = []
      const now: unknown[] = []
      const bare: unknown[] = []
      for (const pid of CLIENTS) {
        for (const linked of EVERY_THREAD) {
          const was = wasNewerThreadFor(pid, linked, w.links, w.feed, w.pairs, w.live, skip)
          if (was !== undefined) found++
          before.push([pid, linked, was])
          now.push([pid, linked, newerThreadFor(pid, linked, w.links, w.feed, w.pairs, w.live, { ...skip, index: ix })])
          bare.push([pid, linked, newerThreadFor(pid, linked, w.links, w.feed, w.pairs, w.live, skip)])
        }
      }
      expect(now, `seed ${seed}: with the index`).toEqual(before)
      expect(bare, `seed ${seed}: without it`).toEqual(before)
    }
    // the worlds hold newer threads to move to: the comparison is not of empty answers
    expect(found).toBeGreaterThan(100)
  })

  test('R1b\'s loop as reconcile runs it: one index for the pass while the moves change the links, the same moves and links as before 0.7.118', async () => {
    let moved = 0
    for (const seed of SEEDS) {
      const w = worldOf(seed)
      // one thread per client, as reconcile leaves the links before R1b
      const one: Record<string, string> = {}
      const owners = new Set<string>()
      for (const [pid, sid] of Object.entries(w.links)) {
        if (owners.has(sid)) continue
        owners.add(sid)
        one[pid] = sid
      }
      const shared = sharedThreads(w.feed, w.pairs)
      const skip = { unlinked: w.unlinked, released: w.released, marked: w.marked, markedAt: w.markedAt, shared }
      const run = (newer: (pid: string, from: string, links: Record<string, string>) => string | undefined) => {
        const links = { ...one }
        const moves: Array<[string, string, string]> = []
        for (const [pid, from] of Object.entries(one)) {
          if (links[pid] !== from || !w.live.has(from)) continue
          const to = newer(pid, from, links)
          if (!to) continue
          links[pid] = to
          moves.push([pid, from, to])
        }
        return { links, moves }
      }
      const ix = threadIndex(w.feed, w.pairs)
      const before = run((pid, from, links) => wasNewerThreadFor(pid, from, links, w.feed, w.pairs, w.live, skip))
      const now = run((pid, from, links) => newerThreadFor(pid, from, links, w.feed, w.pairs, w.live, { ...skip, index: ix }))
      expect(now, `seed ${seed}`).toEqual(before)
      moved += before.moves.length
    }
    expect(moved).toBeGreaterThan(20)
  })

  test('ownThreads, markedThreads, autoLinkFor and clientThreads: with the index and without it, alike', async () => {
    for (const seed of SEEDS) {
      const w = worldOf(seed)
      const ix = threadIndex(w.feed, w.pairs)
      const shared = sharedThreads(w.feed, w.pairs)
      const before: unknown[] = []
      const now: unknown[] = []
      for (const pid of CLIENTS) {
        const skip = { unlinked: w.unlinked, released: w.released, marked: w.marked, markedAt: w.markedAt, shared, given: w.sent[pid] }
        const { [pid]: _had, ...others } = w.links
        before.push([
          ownThreads(pid, w.links, w.feed, w.pairs, skip),
          ownThreads(pid, others, w.feed, w.pairs, skip),
          markedThreads(pid, w.links, w.feed, w.pairs, skip),
          autoLinkFor(pid, others, w.feed, w.pairs, w.live, w.unlinked, w.marked),
          clientThreads(pid, w.links, w.feed, w.pairs, w.live, w.marked),
        ])
        now.push([
          ownThreads(pid, w.links, w.feed, w.pairs, { ...skip, index: ix }),
          ownThreads(pid, others, w.feed, w.pairs, { ...skip, index: ix }),
          markedThreads(pid, w.links, w.feed, w.pairs, { ...skip, index: ix }),
          autoLinkFor(pid, others, w.feed, w.pairs, w.live, w.unlinked, w.marked, ix),
          clientThreads(pid, w.links, w.feed, w.pairs, w.live, w.marked, ix),
        ])
      }
      expect(now, `seed ${seed}`).toEqual(before)
    }
  })
})
