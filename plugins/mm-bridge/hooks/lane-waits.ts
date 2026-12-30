// (0.7.181) A question asked by one of the person's own server threads: one that runs on their server on its own, with Remote Control on
// and no desktop app.
//
// Until 0.7.181 `mm waiting <type> -- <question>` there answered "the app did not say which thread this is" and kept nothing, since the
// bridge names a thread by the app's id and there is no app: every one of the 12 questions asked that way was lost, and none was pinned.
// Now it is kept under the Claude Code session's own id (the name of the thread's transcript file), in this server's store:
//
//   the bridge in the thread   writes it, notes the person's answer, and takes it off when the turn that acts on the answer ends (lane-ask.ts)
//   a job on the server        reads it from the store's file every few minutes and pins the thread (control tower,
//                              skills/profile-switch/server-clocks.mjs, which imports this file from the newest installed bridge, as it
//                              does server-names.ts). ⛔ The keys and the shapes are what that job reads: a change of either goes there too.
//
// ⛔ Nothing here needs the engine: a plain Node process imports it.

import { isAnswerType } from './queue'
import type { AnswerType } from './queue'
import { aboutPackage } from './sent-packages'
import type { AboutPackage } from './sent-packages'
import { dueText, failWordsText, runWaitsOf } from './threads'
import type { RunWait } from './threads'

/** The store's key for these questions, by session id. */
export const LANE_WAITS = 'mm.lanewaits'
/** One question: its kind, its words (cut as every question is), when it was asked and, once the person has written there, when they did. (0.7.192) `pkg`: the reply package a `send` is about (sent-packages.ts). */
export type LaneWait = { type: AnswerType; ask: string; at: number; answered?: number; pkg?: AboutPackage }
/** ⛔ How long a question counts: past this it is none, whatever is stored. */
export const LANE_WAIT_MS = 14 * 24 * 3_600_000
/** A clock that ran back a little: a question stamped later than this past now is damaged. */
const AHEAD_MS = 60 * 60_000

/** How the server's memory guard starts a line it types into a thread (control tower, skills/profile-switch/server-lanes.py): not the person. */
export const LANE_GUARD_LEAD = '[guard] '

const SESSION = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/
/** A Claude Code session's id as these records are keyed: lower case. '' for anything else. */
export const laneId = (raw: unknown): string => {
  const id = typeof raw === 'string' ? raw.trim().toLowerCase() : ''
  return SESSION.test(id) ? id : ''
}

/** ⛔ The questions on record, each checked again: a damaged entry, or one older than LANE_WAIT_MS, is none. Never throws. */
export function laneWaitsOf(value: unknown, now: number): Record<string, LaneWait> {
  const out: Record<string, LaneWait> = {}
  if (!value || typeof value !== 'object' || Array.isArray(value)) return out
  for (const [key, w] of Object.entries(value as Record<string, unknown>)) {
    const id = laneId(key)
    if (!id || !w || typeof w !== 'object') continue
    const { type, ask, at, answered, pkg } = w as { [k in keyof LaneWait]?: unknown }
    if (!isAnswerType(type) || typeof ask !== 'string' || ask.trim() === '' || typeof at !== 'number' || !Number.isFinite(at)) continue
    if (now - at > LANE_WAIT_MS || at - now > AHEAD_MS) continue
    const about = aboutPackage(pkg)
    out[id] = { type, ask, at, ...(typeof answered === 'number' && Number.isFinite(answered) ? { answered } : {}), ...(about ? { pkg: about } : {}) }
  }
  return out
}

/** What `mm waiting <type> -- <question>` answers there once the question is kept. */
export const laneWaitNoted = (kind: string): string =>
  `Recorded: this thread waits on the person's answer (${kind}). It gets pinned within about 15 minutes and stays pinned until they answer here, or until you call "waiting clear". Write the question itself in your reply: the pin does not show it.`
/** ⛔ What it answers when this server's store did not keep it: nothing else can. */
export const LANE_WAIT_NOT_KEPT = 'Not recorded: this thread runs on the server, and its record could not be written, so nothing would be pinned. Ask the person here, and call this again in a minute.'
/** What `waiting clear` answers there. */
export const LANE_WAIT_CLEARED = 'Cleared: this thread no longer says it waits on the person or on a run. Within about 15 minutes its pin follows what is due for the client again.'
/** (0.7.192) What `mm status` says there of itself: until then its own id was blank and the line only read "Paused". */
export const LANE_STATUS = "This thread runs on your server by itself. The server's own job names it, pins it and times it; the bridge is paused here on purpose."
// ---------------------------------------------------------------- (0.7.182) a thread that waits only on runs already armed

/**
 * (0.7.182, Rob 2026-12-27: "yeah when a send is scheduled its supposed to unpin") What `mm waiting queued ...` keeps there, by session id:
 * the wait a linked thread keeps on a computer (`RunWait`, threads.ts), with no baseline and no project. The bridge keeps the words alone;
 * the job on the server takes the baseline, reads the ticket's notes and moves the pin (control tower, skills/profile-switch/server-queued.mjs).
 */
export const LANE_RUNS = 'mm.laneruns'
/** ⛔ How long after its last run a wait still counts. */
export const LANE_RUN_MS = LANE_WAIT_MS

/** ⛔ The waits on record, each checked again by the one reader of such a wait (`runWaitsOf`); one whose last run is over LANE_RUN_MS past is none. Never throws. */
export function laneRunsOf(value: unknown, now: number): Record<string, RunWait> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  // (that reader takes the app's thread ids: a session's id goes in as one and comes out as itself)
  const asThreads = Object.fromEntries(Object.entries(value as Record<string, unknown>).flatMap(([key, w]) => (laneId(key) ? [[`local_${laneId(key)}`, w]] : [])))
  return Object.fromEntries(
    Object.entries(runWaitsOf(asThreads))
      .filter(([, w]) => now - Math.max(...w.runs.map(r => r.at)) <= LANE_RUN_MS)
      .map(([sid, w]) => [sid.slice('local_'.length), w]),
  )
}

/** What it answers once the wait is kept. */
export const laneRunNoted = (w: Pick<RunWait, 'runs' | 'ticket' | 'tag' | 'fails'>): string =>
  `Recorded: this thread is Queued. It waits only on what is already armed: ${w.runs.map(r => dueText(r.at)).join(', ')}, each noting ticket ${w.ticket.slice(0, 8)} with "${w.tag ?? ''}". Within about 15 minutes its pin comes off, and it comes back when something new reaches the client, when a run has not noted the ticket 2 hours after its time, or when a run's note says ${failWordsText(w)}. "waiting clear" takes it back.`
