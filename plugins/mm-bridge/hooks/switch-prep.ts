// ⛔ (0.7.119) The "Prepare the switch" card. Rob, 2026-12-06: "About 95% or so, each thread should be notified by the bridge,
// prepare their handoffs, and decide if they're done or not." Then: "It could get started by a chip starting to begin this
// process, or being generated. That chip could start this process of telling all the other threads and then having them report
// back to it, so that it can give the go-ahead for the switch." And: "I don't want to slow down my team's system anymore by
// adding more hooks... This would probably just be for me for now, since the team isn't switching profiles."
//
// So: when this Claude profile's weekly use reaches SWITCH_PREP_AT, the bridge puts up ONE card, "Prepare the switch", on the
// founder's own profile only, once per weekly window, from the usage read its "You" strip already makes every minute (no new
// hook, nothing on a teammate's machine). The card starts nothing: the thread Rob starts from it runs the profile-switch skill's
// "Before the switch" section as the coordinator. The threshold is 90, not 95 (Claude's recommendation, 12-06: the 12-06 sweep
// alone cost about 7 points of the week, 91% to 98%, so at 95% the threads would run out before their hand-overs land). Rob said
// yes to it on 2026-12-07: "Keep 90%".

import type { RateWindow } from './health'

/** The weekly use, in percent, at which the card goes up. Change with the profile-switch skill's "The trigger" line. */
export const SWITCH_PREP_AT = 90

/** Where the bridge keeps, per Claude profile (account/org), the weekly window it last put the card up for. */
export const SWITCH_PREP_KEY = 'mm.switchPrep'

/** A claim on the card older than this, with no card on record, is given up: the next pass may try again. */
export const SWITCH_PREP_CLAIM_MS = 5 * 60_000

/** How many times one weekly window's card is tried before the bridge stops asking the app for it. */
export const SWITCH_PREP_TRIES = 3

/** One profile's record: the window (`window`), and whether its card is up, being put up, or was refused (`tries`). */
export type SwitchPrepRec = { window: string; state: 'claimed' | 'up' | 'refused'; at: number; by: string; tries: number; taskId?: string; week?: number }

/**
 * The weekly window as the usage read reports it: the highest `seven_day` use and its reset. `window` names the window, so a card
 * goes up once per window: the reset time when the read gives one, else the week counted from the epoch (a rough window, never
 * two cards in one).
 */
export function weeklyOf(windows: readonly RateWindow[] | null | undefined, now: number): { week: number; resetsAt: number | null; window: string } | null {
  let week: number | null = null
  let reset: number | null = null
  for (const w of Array.isArray(windows) ? windows : []) {
    if (!w || w.kind !== 'seven_day' || typeof w.percentUsed !== 'number' || !Number.isFinite(w.percentUsed)) continue
    if (week === null || w.percentUsed > week) {
      week = w.percentUsed
      const at = typeof w.resetsAt === 'string' ? Date.parse(w.resetsAt) : NaN
      reset = Number.isFinite(at) ? at : null
    }
  }
  if (week === null) return null
  // (the reset rounded to the hour: a read whose reset drifts by seconds is still the same window, never a second card)
  const hour = 3_600_000
  return { week, resetsAt: reset, window: reset !== null ? `reset ${new Date(Math.round(reset / hour) * hour).toISOString()}` : `week ${Math.floor(now / (7 * 24 * hour))}` }
}

/**
 * Whether this pass puts the card up: the founder's own feed (`founder`), a weekly read at or past SWITCH_PREP_AT, and no card for
 * this window on record (`rec`): one up, one being put up by another thread in the last SWITCH_PREP_CLAIM_MS, or one the app
 * refused SWITCH_PREP_TRIES times. `false` otherwise.
 */
export function switchPrepDue(o: { founder: boolean; weekly: ReturnType<typeof weeklyOf>; rec: unknown; now: number }): boolean {
  if (!o.founder || !o.weekly || !(o.weekly.week >= SWITCH_PREP_AT)) return false
  const r = o.rec && typeof o.rec === 'object' ? (o.rec as Partial<SwitchPrepRec>) : null
  if (!r || r.window !== o.weekly.window) return true
  if (r.state === 'up') return false
  if (r.state === 'claimed') return !(o.now - Number(r.at) < SWITCH_PREP_CLAIM_MS)
  return !(Number(r.tries) >= SWITCH_PREP_TRIES)
}

/** The card's title. */
export const SWITCH_PREP_TITLE = 'Prepare the switch'

/**
 * The card's prompt: what the thread Rob starts from it does. `week`: the weekly use now; `resetText`: when the week resets, in
 * Eastern time, or '' when the read gave no reset. The detach step is added by the caller (CARD_SELF_STEP).
 */
export function switchPrepPrompt(week: number, resetText: string): string {
  const reset = resetText ? ` (it resets ${resetText} ET)` : ''
  return [
    `Prepare the switch of Claude profiles: this profile's weekly use is at ${Math.round(week)}%${reset}.`,
    `Load the profile-switch skill and run its section "Before the switch: every thread writes its own hand-over" as the coordinator, now, on this profile: list the unarchived threads active in the last 48 hours, write _expected.json and _REQUEST.md in the packet folder, send each thread the [switch-prep] message, and watch the folder with Monitor until every hand-over lands or 15 minutes pass. Threads answer by writing their file, never by messaging you.`,
    `Then tell me how many hand-overs landed, how many say DONE and NOT DONE, and each missing thread with its sidebar state, and say which profile to switch to: each profile's weekly use and reset in a table, and the one whose reset is furthest away among those under 50% weekly.`,
    `Send nothing to a client or to Discord.`,
  ].join('\n\n')
}

/** What the card's start_session carries as `background` (a "fresh" proposal needs at least 80 characters). */
export const SWITCH_PREP_BACKGROUND = `Put up by the Massmarket bridge (mm-bridge) when this Claude profile's weekly use reached ${SWITCH_PREP_AT}%: the profile-switch skill's pre-switch sweep, so every thread writes its own hand-over while the profile still has room. Once per weekly window, on Rob's own profile only.`
