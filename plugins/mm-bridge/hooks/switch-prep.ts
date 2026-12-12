// ⛔ (0.7.119) The "Prepare the switch" card. Rob, 2026-12-06: "About 95% or so, each thread should be notified by the bridge,
// prepare their handoffs, and decide if they're done or not." Then: "It could get started by a chip starting to begin this
// process, or being generated. That chip could start this process of telling all the other threads and then having them report
// back to it, so that it can give the go-ahead for the switch." And: "I don't want to slow down my team's system anymore by
// adding more hooks... This would probably just be for me for now, since the team isn't switching profiles."
//
// So: when this Claude profile's weekly use reaches SWITCH_PREP_AT, the bridge puts up ONE card, "Prepare the switch", on the
// founder's own profile only, once per weekly window, from the usage read its "You" strip already makes every minute (no new
// hook, nothing on a teammate's machine). The card starts nothing: the thread Rob starts from it runs the profile-switch skill's
// "Before the switch" section as the coordinator. The threshold was 90 from 12-07 (Claude's recommendation over 95: the 12-06
// sweep alone cost about 7 points of the week). ⛔ (0.7.125) It is 95 since 2026-12-12. At 90 the old profile's sweep ran Thu 12-10
// 6:22 PM ET and Rob kept working there until the switch at Sat 12-12 12:06 AM ET, so every hand-over was 30 hours old when the
// next profile read it. Rob, 2026-12-12: "probably move back the trigger for handoffs to 95 percent instead of 90 to prevent
// going forward". A thread that runs out before it writes is no loss: the plan on the other side reads its transcript instead.
//
// ⛔ (0.7.121) With no press. On 12-08 the card went up at about 1:00 PM ET in a thread Rob was not watching, and he was away. Rob,
// 2026-12-08: "I think the bridge should've automatically started telling the threads to declare if they're finished and prepare a
// package and then report back to a central thread. I'm not home to accept the chip." And the sweep that did run had an Auto-mode
// coordinator: the app refused 83 of its 84 messages (`CLI refused input`), since it refuses a message from a thread in a lower
// permission mode into a Bypass thread. So now the bridge starts the sweep itself, by entering the coordinator's prompt in a
// running thread that is in Bypass permissions and is no client's thread (`switchPrepMove`): at once in the preferred one (the
// "Massmarket · Team, IT and security" department thread, which owns the profile switch, or the thread Rob typed in last), else in
// any such thread SWITCH_PREP_PREFER_MS after the threshold was first seen. ⛔ Never in a thread in another mode: it would be the
// 12-08 coordinator again. Only when no such thread has taken it SWITCH_PREP_CARD_AFTER_MS after the threshold does the card go up,
// as before, and its prompt says to stop at once in a thread that is not in Bypass. The design is Claude's recommendation (the
// 12-08 coordinator's hand-over), on Rob's ask above.

import type { RateWindow } from './health'

/** The weekly use, in percent, at which the card goes up. Change with the profile-switch skill's "The trigger" line. */
export const SWITCH_PREP_AT = 95

/** Where the bridge keeps, per Claude profile (account/org), the weekly window it last put the card up for. */
export const SWITCH_PREP_KEY = 'mm.switchPrep'

/** A claim on the card older than this, with no card on record, is given up: the next pass may try again. */
export const SWITCH_PREP_CLAIM_MS = 5 * 60_000

/** How many times one weekly window's card is tried before the bridge stops asking the app for it. */
export const SWITCH_PREP_TRIES = 3

/**
 * (0.7.121) How long the preferred coordinator (`switchPrepMove`) has the sweep to itself after the threshold is first seen: after
 * this, any running Bypass thread that is no client's may start it.
 */
export const SWITCH_PREP_PREFER_MS = 3 * 60_000

/** (0.7.121) How long after the threshold is first seen, with no thread able to coordinate, before the card goes up instead. */
export const SWITCH_PREP_CARD_AFTER_MS = 15 * 60_000

/** (0.7.121) The department thread that owns the profile switch (`massmarket-internal-ops`): the preferred coordinator, by its title. */
export const SWITCH_PREP_HOME_TITLE = 'Massmarket · Team, IT and security'

/** (0.7.121) The first words of the prompt the bridge enters in the coordinator: how the prompt hook knows it is the bridge's, not the person's. */
export const SWITCH_PREP_LEAD = '[mm-bridge] Prepare the switch:'

/** The permission mode a coordinator must run in: the app refuses a message from a lower mode into a Bypass thread (12-08). */
export const BYPASS_MODE = 'bypassPermissions'

/**
 * One profile's record: the window (`window`), and where its sweep stands: the threshold first seen (`seen`, at `seenAt`), a start
 * being made (`claimed`), the sweep started in a thread with no press (`started`, 0.7.121), the card up (`up`), or a try refused
 * (`refused`, counted in `tries`). `how`: whether the claim or the start was the thread's or the card's.
 */
export type SwitchPrepRec = {
  window: string
  state: 'seen' | 'claimed' | 'started' | 'up' | 'refused'
  at: number
  by: string
  tries: number
  taskId?: string
  week?: number
  seenAt?: number
  how?: 'thread' | 'card'
  /** (0.7.121) Starts in a thread the app refused (a dropped prompt): SWITCH_PREP_TRIES of them, and only the card is left. */
  starts?: number
}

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
 * Whether this window's sweep still has to be started: the founder's own feed (`founder`), a weekly read at or past SWITCH_PREP_AT,
 * and nothing on record for this window (`rec`) that settles it: a sweep started (0.7.121) or a card up, a start being made by
 * another thread in the last SWITCH_PREP_CLAIM_MS, or SWITCH_PREP_TRIES tries the app refused. The threshold only seen: still due.
 * `false` otherwise.
 */
export function switchPrepDue(o: { founder: boolean; weekly: ReturnType<typeof weeklyOf>; rec: unknown; now: number }): boolean {
  if (!o.founder || !o.weekly || !(o.weekly.week >= SWITCH_PREP_AT)) return false
  const r = o.rec && typeof o.rec === 'object' ? (o.rec as Partial<SwitchPrepRec>) : null
  if (!r || r.window !== o.weekly.window) return true
  if (r.state === 'up' || r.state === 'started') return false
  if (r.state === 'claimed') return !(o.now - Number(r.at) < SWITCH_PREP_CLAIM_MS)
  return !(Number(r.tries) >= SWITCH_PREP_TRIES)
}

/**
 * ⛔ (0.7.121) What this thread does about a sweep that is due (`switchPrepDue`): `start` it here with no press, put up the `card`, or
 * nothing yet (`null`).
 * - `start`: this thread runs in Bypass permissions (`bypass`), is no client's thread (`client`) and is not in the middle of a turn
 *   (`idle`: the prompt goes in now, not after a long job), fewer than SWITCH_PREP_TRIES starts were refused (`starts`), and either
 *   it is the preferred coordinator (`preferred`: the department thread that owns the switch, or the thread the person typed in last)
 *   or the preferred one has had SWITCH_PREP_PREFER_MS since the threshold was first seen (`seenAt`). ⛔ Never in a thread in another
 *   mode (12-08).
 * - `card`: no thread has started it SWITCH_PREP_CARD_AFTER_MS after the threshold (or every start was refused), this is the thread
 *   the person typed in last (`lastTyped`, where they will see it), and it can put a card up (`canCard`).
 */
export function switchPrepMove(o: { bypass: boolean; client: boolean; idle: boolean; preferred: boolean; lastTyped: boolean; canCard: boolean; starts: number; seenAt: number; now: number }): 'start' | 'card' | null {
  const since = o.now - o.seenAt
  if (o.bypass && !o.client && o.idle && o.starts < SWITCH_PREP_TRIES && (o.preferred || since >= SWITCH_PREP_PREFER_MS)) return 'start'
  if (o.lastTyped && o.canCard && (since >= SWITCH_PREP_CARD_AFTER_MS || o.starts >= SWITCH_PREP_TRIES)) return 'card'
  return null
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
    BYPASS_FIRST,
    SWEEP_STEPS,
    REPORT_STEP,
    `Send nothing to a client or to Discord.`,
  ].join('\n\n')
}

/** (0.7.121) The coordinator's first check, in both prompts: a thread in another mode sends nothing (12-08: 83 of 84 refused). */
const BYPASS_FIRST = `First read this thread's permissionMode (get_session "self"). If it is not ${BYPASS_MODE}, send nothing: the app refuses a message from a thread in a lower mode into a Bypass thread (12-08: 83 of 84 refused). Say so in one line and ask Rob to switch this thread to Bypass permissions in its mode picker; never change it yourself.`

const SWEEP_STEPS = `Load the profile-switch skill and run its section "Before the switch: every thread writes its own hand-over" as the coordinator, now, on this profile: list the unarchived threads active in the last 48 hours, write _expected.json and _REQUEST.md in the packet folder, send each thread the [switch-prep] message, and watch the folder with Monitor until every hand-over lands or 15 minutes pass. Threads answer by writing their file, never by messaging you.`

const REPORT_STEP = `Then tell me how many hand-overs landed, how many say DONE and NOT DONE, and each missing thread with its sidebar state, and say which profile to switch to: each profile's weekly use and reset in a table, and the one whose reset is furthest away among those under 50% weekly.`

/**
 * ⛔ (0.7.121) The prompt the bridge enters, with no press, in the thread it made the coordinator (`switchPrepMove` said `start`):
 * SWITCH_PREP_LEAD first (the prompt hook leaves it out of everything it does for the person's own prompts), why this thread, the
 * sweep, and to pin itself while the report waits for Rob, who may be away. `week` and `resetText` as for `switchPrepPrompt`.
 */
export function switchPrepStartPrompt(week: number, resetText: string): string {
  const reset = resetText ? ` (it resets ${resetText} ET)` : ''
  return [
    `${SWITCH_PREP_LEAD} this Claude profile's weekly use is at ${Math.round(week)}%${reset}, so the bridge started the pre-switch hand-over sweep here, with no press (Rob, 2026-12-08: "I think the bridge should've automatically started telling the threads to declare if they're finished and prepare a package and then report back to a central thread. I'm not home to accept the chip."). This thread is the central thread for it: it runs in Bypass permissions and is no client's thread. It is a job apart from this thread's own work: do it now, then pick that work up where it stood.`,
    BYPASS_FIRST,
    `Pin this thread (set_pinned "self" true) so Rob finds the report, and unpin it once he has read it.`,
    SWEEP_STEPS,
    REPORT_STEP.replace('Then tell me', 'Then tell Rob'),
    `Send nothing to a client or to Discord.`,
  ].join('\n\n')
}

/** What the card's start_session carries as `background` (a "fresh" proposal needs at least 80 characters). */
export const SWITCH_PREP_BACKGROUND = `Put up by the Massmarket bridge (mm-bridge) when this Claude profile's weekly use reached ${SWITCH_PREP_AT}% and no running thread in Bypass permissions had started the profile-switch skill's pre-switch sweep within ${SWITCH_PREP_CARD_AFTER_MS / 60_000} minutes, so every thread writes its own hand-over while the profile still has room. Once per weekly window, on Rob's own profile only.`
