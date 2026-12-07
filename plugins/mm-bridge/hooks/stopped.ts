// (0.7.117, OW ticket 5ca6ac05) A thread whose bridge stopped while its process still runs.
//
// What happened (2026-12-03, and 24 times since 2026-10-24): Claude Code runs every mod of a session in one hooks worker
// and sends it a heartbeat. A worker that answers none within 5 s of its own CPU time (or 60 s of wall time) is ended, and
// the engine unloads the plugin it blames until the person types /reload-plugins. The thread goes on running without the
// bridge: no `mm` tool, so a reply package is printed as text and no card, pin or unpin happens there. The engine says so
// only in the debug log, which is off in the desktop app.
//
// How it is found: every running thread's bridge writes its own tick to `mm.seen` every few minutes (`noteSeen`). The
// thread that holds the sync's lease, on its sync, reads the app's thread list, which says which threads the app holds a
// running process for (`live`, `pid`). A live thread whose own tick is older than STOPPED_MS, on a computer that has been
// awake and ticking all that time, lost its bridge in a running process.
//
// ⛔ Read only. Nothing is sent into the stopped thread or anywhere else: the pane's row of that thread and every other
// thread's band say it, in plain words, and the person acts.

/** How long a live thread's own tick may be missing, on a computer that has been awake and ticking, before its bridge counts as stopped. */
export const STOPPED_MS = 10 * 60_000
/**
 * A gap longer than this between the ticks of the thread that checks (the computer slept, the bridge was paused, or that
 * thread's own worker stalled) starts every thread's clock again from the end of the gap: nobody ticks while the computer
 * sleeps.
 */
export const AWAKE_GAP_MS = 3 * 60_000
/** The most stopped threads the band names one by one; the rest are counted on one line. */
export const STOPPED_BAND_MAX = 3
/** The most stopped threads one record keeps. */
const STOPPED_KEEP = 20
/** The most threads the record watches (the app's list holds 60, and this thread). */
const WATCH_KEEP = 80

const THREAD_ID = /^local_[A-Za-z0-9_-]{1,100}$/

/**
 * What the band and the row say. ⛔ The words name the one fix that works in a running thread (the engine's own line: "the
 * plugin is unloaded; /reload-plugins brings it back"), and the other way out.
 */
export const stoppedLine = (title: string): string => `The bridge stopped in ${title}. Type /reload-plugins there, or start a fresh thread.`
/** The band's line for the stopped threads past STOPPED_BAND_MAX. */
export const stoppedMoreLine = (n: number): string => `The bridge also stopped in ${n} more thread${n === 1 ? '' : 's'}. Type /reload-plugins in each.`

/** One thread whose bridge stopped: its app id, its name as the band gives it, and its last tick on record. */
export type StoppedThread = { sid: string; title: string; since: number }
/** The process the app last listed for each live thread, and since when a sync has seen that same process. */
export type StoppedWatch = Record<string, { pid: number; from: number }>
/** `mm.stopped`: what the lease's holder found on its last sync that changed it. */
export type StoppedKept = { at: number; threads: StoppedThread[]; watch: StoppedWatch }

/** A thread as the sync has it from the app's list: only what this needs. */
export type ListedThread = { sessionId: string; title?: string; live?: boolean; pid?: number }

/** `mm.stopped` as stored, checked: a record of another shape (none, an older one, a damaged file) is an empty one. */
export function stoppedOf(raw: unknown): StoppedKept {
  const r = raw as Partial<StoppedKept> | null | undefined
  const threads: StoppedThread[] = []
  const watch: StoppedWatch = {}
  if (r && typeof r === 'object') {
    for (const t of Array.isArray(r.threads) ? r.threads : []) {
      if (!t || typeof t !== 'object' || typeof t.sid !== 'string' || !THREAD_ID.test(t.sid) || typeof t.title !== 'string') continue
      if (threads.some(x => x.sid === t.sid) || threads.length >= STOPPED_KEEP) continue
      threads.push({ sid: t.sid, title: t.title.slice(0, 80), since: Number.isFinite(t.since) ? Number(t.since) : 0 })
    }
    if (r.watch && typeof r.watch === 'object' && !Array.isArray(r.watch)) {
      for (const [sid, w] of Object.entries(r.watch)) {
        if (THREAD_ID.test(sid) && w && typeof w === 'object' && Number.isInteger(w.pid) && w.pid > 0 && Number.isFinite(w.from)) watch[sid] = { pid: w.pid, from: w.from }
      }
    }
  }
  return { at: r && Number.isFinite(r.at) ? Number(r.at) : 0, threads, watch }
}

/**
 * The threads whose bridge stopped in a running process, and the watch to keep. A thread counts when all of these hold:
 * - the app holds a running process for it (`live`, with a `pid`), and it is not the thread that checks;
 * - its bridge has ticked here before (`seen`: a thread whose bridge never ran on this computer, such as one on another
 *   host, has no tick and is never named);
 * - and none of these is younger than STOPPED_MS: its last tick, the first sync that saw the process the app lists for it
 *   now (a thread the app has just started again ticks within a minute), and the start of the checking thread's own run of
 *   ticks with no gap (`awakeSince`: after a sleep or a pause every thread gets the full time again).
 * `name` gives a thread's name as the band gives it.
 */
export function findStopped(o: {
  threads: readonly ListedThread[]
  seen: Readonly<Record<string, { tick?: unknown } | null | undefined>>
  watch: Readonly<StoppedWatch>
  now: number
  awakeSince: number
  me: string
  name: (title: unknown) => string
}): { threads: StoppedThread[]; watch: StoppedWatch } {
  const watch: StoppedWatch = {}
  const threads: StoppedThread[] = []
  for (const t of o.threads) {
    if (Object.keys(watch).length >= WATCH_KEEP) break
    const sid = t.sessionId
    if (!THREAD_ID.test(sid) || sid === o.me || t.live !== true || !Number.isInteger(t.pid) || Number(t.pid) <= 0 || sid in watch) continue
    const pid = Number(t.pid)
    const had = o.watch[sid]
    const from = had && had.pid === pid && Number.isFinite(had.from) && had.from <= o.now ? had.from : o.now
    watch[sid] = { pid, from }
    const tick = Number(o.seen[sid]?.tick)
    if (!Number.isFinite(tick)) continue
    if (o.now - Math.max(tick, from, o.awakeSince) <= STOPPED_MS) continue
    if (threads.length < STOPPED_KEEP) threads.push({ sid, title: o.name(t.title) || 'a thread', since: tick })
  }
  return { threads, watch }
}

/** Whether two records say the same: the same threads by the same names, and the same watch. `at` aside. */
export function sameStopped(a: StoppedKept, b: StoppedKept): boolean {
  return JSON.stringify([a.threads, a.watch]) === JSON.stringify([b.threads, b.watch])
}

/**
 * The stopped threads a thread draws: the record's, less the thread itself (its bridge is drawing, so it runs) and any that
 * has ticked again since the record was made (/reload-plugins worked, or the thread started again).
 */
export function stoppedToDraw(kept: StoppedKept, seen: Readonly<Record<string, { tick?: unknown } | null | undefined>>, me: string): Array<{ sid: string; title: string }> {
  return kept.threads.filter(t => t.sid !== me && !(Number(seen[t.sid]?.tick) > t.since)).map(t => ({ sid: t.sid, title: t.title }))
}

/** The band's lines: one a thread up to STOPPED_BAND_MAX, then one that counts the rest. */
export function stoppedBandLines(threads: ReadonlyArray<{ title: string }>): string[] {
  const named = threads.slice(0, STOPPED_BAND_MAX).map(t => stoppedLine(t.title))
  const more = threads.length - named.length
  return more > 0 ? [...named, stoppedMoreLine(more)] : named
}
