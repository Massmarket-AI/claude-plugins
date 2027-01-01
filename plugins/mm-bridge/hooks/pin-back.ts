// ⛔ (0.7.195) A pin the bridge took off that comes back by itself.
//
// Rob, 2026-12-31: "I think these local pre-call dead threads somehow didn't get unpinned right, and I want to fix that bug." The app
// keeps a pin in two places: in the thread's own record, and on its copy on claude.ai (the one a phone shows). At 07:02:06 that day the
// Mac woke for six seconds with its lid shut, a sync took our pin off four old copies, and it slept before claude.ai had it. Awake
// again, the app put the pins back from claude.ai. Our records said "not ours" by then, so they read as pins the person had made, and
// stayed. (The log shows the unpin and no pin after it; that the app put them back is read from its code.)
//
// So an unpin is on record (`mm.tookOff`) until a sync has seen it hold, with the computer awake the whole time. Pinned again after a
// sleep in between: the app's doing, and the pin is the bridge's again, to keep or take off by the usual rules. ⛔ Pinned again with no
// sleep in between is the person's, and so is a pin on a thread they wrote in since.

// ⛔ (0.7.197) Which of these two it was hung on the gap between two syncs, and that gap does not tell. On 2027-01-01 at 07:47:49 a Mac with its lid
// shut woke for nine seconds: a sync took our pin off this client's old thread, and it slept again. It woke for seconds at a time all morning, 07:53,
// 08:01, 08:15: about six minutes apart, as far as the syncs of a Mac that is awake. So the unpin read as seen to hold, the app put the pin
// back, and the thread stood pinned as the person's own beside the one on the server. Rob: "i dont know why this thead is pinned locally and
// on server". So the thread that syncs says since when it has ticked without a break (`awakeSince`: every minute, a gap over three ends it).

import { AWAKE_GAP_MS } from './stopped'

/** An unpin not yet seen to hold: `at`, when; `from`, since when the syncs have come without a break; `last`, the newest one; `slept`, there was a break. */
export type TookOff = { at: number; from: number; last: number; slept?: true }
export const TOOK_OFF_KEY = 'mm.tookOff'

/** Syncs come every 5 minutes at the latest while the computer is awake (SYNC_MS): a longer break is a computer that slept. */
export const BREAK_MS = 7 * 60_000
/** Seen unpinned this long with no break: the unpin holds, and any later pin is somebody's own. */
export const HOLDS_MS = 5 * 60_000
/** After this long nothing is concluded from it any more. */
export const FORGET_MS = 3 * 24 * 3_600_000

/**
 * What a sync makes of one: `back`, the app put our pin back; `over`, there is nothing left to watch; else the record as it goes on.
 * `awakeSince`: since when the thread that syncs has ticked without a break; not known, the gap between two syncs is all there is to go by. Pure.
 */
export function tookOffNow(rec: unknown, pinned: boolean, wroteAt: number, now: number, awakeSince?: number): 'back' | 'over' | TookOff {
  const r = rec as Partial<TookOff> | null
  if (!r || ![r.at, r.from, r.last].every(x => typeof x === 'number' && Number.isFinite(x))) return 'over'
  const { at, from, last } = r as TookOff
  if (!(now - at >= 0 && now - at < FORGET_MS)) return 'over'
  // (a thread that only just began to tick knows of no sleep: a gap as short as one between ticks is none)
  const broke = now - last > BREAK_MS || (awakeSince !== undefined && awakeSince > last && now - last > AWAKE_GAP_MS)
  const slept = broke || r.slept === true
  if (pinned) return slept && !(wroteAt > at) ? 'back' : 'over'
  const since = broke ? now : from
  if (now - since >= HOLDS_MS) return 'over'
  return { at, from: since, last: now, ...(slept ? { slept: true as const } : {}) }
}
