// (0.7.168) A thread stays pinned until the person's last click.
//
// Rob, 2026-12-24, of a client's thread that lost its pin on his typed go, with the approval box of its last send still open: "this
// unpinned before the messages sent", then "unpin and task clering shouldnt happen until after i click last approval". Claude's
// recommendation for it, in two parts, built here:
//   1. a `send` question is over when the turn that acts on the go ends, not at the go (`Declared.answered`, threads.ts). A turn cannot
//      end while an approval box in it is open, so the pin holds through every box of that send;
//   2. a thread with a box open (the app's own `state: "needs_input"`: an approval or a question waits for the person in it) is pinned
//      until the box is answered, whatever the thread declared or forgot to.

import type { AppThread, Declared } from './threads'

/** What the pin of a thread with an open box says it waits on. Opus-authored, placed verbatim. */
export const BOX_ASK = 'A box in this thread is waiting for your click.'

/**
 * How long a box stands open before the bridge pins a thread for it: one the person is in is answered in seconds, and is not pinned and
 * unpinned around each click. ⛔ A thread already pinned keeps its pin for an open box at once.
 */
export const BOX_WAIT_MS = 4 * 60_000

/** The open boxes on record (`Last.boxes`): each thread's, and since when. A damaged entry is none. */
export function boxesOf(raw: unknown): Record<string, number> {
  const out: Record<string, number> = {}
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out
  for (const [sid, at] of Object.entries(raw as Record<string, unknown>)) if (typeof at === 'number' && Number.isFinite(at)) out[sid] = at
  return out
}

/**
 * The threads with a box open now, each with since when: as on record, else since its last activity (the app stamps none while a box
 * waits, so on a first sight that is when the box opened). A thread whose box was answered is not in it, so its next box is a new one.
 */
export function openBoxes(threads: Iterable<AppThread>, had: Readonly<Record<string, number>>, now: number): Record<string, number> {
  const out: Record<string, number> = {}
  for (const t of threads) {
    if (!t.asks || t.isArchived) continue
    const last = Date.parse(t.lastActivityAt ?? '')
    const was = Object.hasOwn(had, t.sessionId) ? had[t.sessionId] : undefined
    out[t.sessionId] = was ?? (Number.isFinite(last) ? Math.min(last, now) : now)
  }
  return out
}

export const boxAsk = (at: number): Declared => ({ type: 'only-you', ask: BOX_ASK, at })

/**
 * The questions that pin a thread now: what each thread said it waits on (`asks`), and the open boxes. A question still unanswered
 * stands for its thread's box too. One answered (`Declared.answered`) keeps a pin that is on, and never puts one on: the person is in
 * the thread; with a box open, the box is what the thread says. A box counts once it stood open BOX_WAIT_MS, or at once on a pinned thread.
 */
export function withBoxes(asks: Readonly<Record<string, Declared>>, boxes: Readonly<Record<string, number>>, pinned: (sid: string) => boolean, now: number): Record<string, Declared> {
  const out: Record<string, Declared> = {}
  for (const [sid, d] of Object.entries(asks)) if (d.answered === undefined || pinned(sid)) out[sid] = d
  for (const [sid, at] of Object.entries(boxes)) {
    if (out[sid] !== undefined && out[sid].answered === undefined) continue
    if (pinned(sid) || now - at >= BOX_WAIT_MS) out[sid] = boxAsk(at)
  }
  return out
}

/** The slack between the go and the start of the turn it begins: the go is noted just before that turn starts. */
const TURN_SLACK_MS = 5_000
/** Whether a turn that ended `now` after `durationMs` began with the go noted at `answered`, or after it; else the go came while it ran. */
export const turnActedOn = (answered: number, now: number, durationMs: number): boolean => now - (Number.isFinite(durationMs) ? durationMs : 0) >= answered - TURN_SLACK_MS
/** A go typed while a turn ran is acted on in that turn, or in one that starts right after it: how long its end waits to see which. */
export const NEXT_TURN_MS = 10_000
