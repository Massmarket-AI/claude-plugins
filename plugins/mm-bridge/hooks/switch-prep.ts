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
// package and then report back to a central thread. I'm not home to accept the chip." So 0.7.121 entered the coordinator's prompt
// itself, in a running Bypass thread that was no client's, at once in the department thread or the thread Rob typed in last.
//
// ⛔ (0.7.126) The card first, the department thread only after no press. On Thu 12-10 at 6:22 PM ET the 0.7.121 start landed in
// "Homepage: what's behind it (moat numbers)", the thread Rob had typed in last: its report shared a message with that thread's PR,
// Rob's "Yes, merge it" (about the PR) unpinned it, and the homepage work buried it 1,800 messages up. Rob, 2026-12-11: "Can't we just
// open a chip?" So now (Claude's design, the 12-11 hand-over, on Rob's ask):
// 1. At the threshold the card "Prepare the switch" goes up at once, in the running thread Rob typed in last (`switchPrepMove`
//    'card'). The thread he starts from it is the coordinator, a thread of its own. Its first prompt carries SWITCH_PREP_CARD_LEAD,
//    which the prompt hook marks as the press (`pressed`).
// 2. Only when nobody presses it within SWITCH_PREP_PRESS_MS (or no card could go up that long after the threshold) does the bridge
//    send the coordinator's prompt (`switchPrepStartPrompt`) to the department thread that owns the profile switch,
//    SWITCH_PREP_HOME_TITLE, with the app's send_message, as an update goes: no press (`switchPrepMove` 'send', from any running Bypass
//    thread, so the app takes the message into a Bypass thread). Only to that thread, only when it is no client's and not known to
//    be in another mode (`switchPrepHome`); then the card is withdrawn. ⛔ Never into a random work thread again: with no such
//    thread, nothing is sent and the card stays up.
// 3. The coordinator reports in a message of its own headed "Profile switch prep" (REPORT_STEP), pins itself, and unpins only once
//    Rob answers the switch part (PIN_STEP), never on a reply about something else.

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
 * ⛔ (0.7.126) How long the card waits for a press before the bridge sends the sweep to the department thread (Rob, 12-11: "Can't
 * we just open a chip?"; 12-08: "I'm not home to accept the chip"). Counted from the card going up, or, when no card could go up,
 * from the threshold first seen.
 */
export const SWITCH_PREP_PRESS_MS = 15 * 60_000

/** (0.7.126) How much longer a send waits for the department thread to end a turn it is in the middle of, before it goes anyway. */
export const SWITCH_PREP_BUSY_MS = 15 * 60_000

/** (0.7.127) How old the app's own usage card may be and still say which account's week a reading is (`switchPrepReadingWhy`). */
export const SWITCH_PREP_CARD_FRESH_MS = 30 * 60_000

/** (0.7.127) How far a reading's weekly reset may sit from the app card's and still be the same account's week (plans.ts SAME_RESET_MS). */
export const SWITCH_PREP_SAME_RESET_MS = 10 * 60_000

/**
 * The account a profile folder names: `<account>/<org>`, the last two parts of the app's `claude-code-sessions/<account>/<org>`
 * folder, as `accountKey` writes it. '' when the folder is not one.
 */
export function profileAccountOf(dir: unknown): string {
  if (typeof dir !== 'string') return ''
  const m = /claude-code-sessions[\\/]([0-9a-f-]{36})[\\/]([0-9a-f-]{36})[\\/]*$/i.exec(dir.trim())
  return m ? `${m[1]}/${m[2]}`.toLowerCase() : ''
}

/** Why a window is not opened yet: the app's usage card, read in the last SWITCH_PREP_CARD_FRESH_MS, is still under the line. */
export const switchPrepCardUnder = (pct: number): string => `the app's usage card shows ${Math.round(pct)}%, under ${SWITCH_PREP_AT}%`

/**
 * (0.7.150) How long after the last read of the app's usage card a new one is asked while that card alone holds the first card of
 * the week back. The card is otherwise read only while a pane is open, so a figure up to SWITCH_PREP_CARD_FRESH_MS old could hold
 * it back, and on 12-19 the week went from 94% to 98% in 15 minutes.
 */
export const SWITCH_PREP_REREAD_MS = 3 * 60_000

/**
 * ⛔ (0.7.127, Rob 2026-12-12: "I think it may be a glitch in detecting when I hit the percentage. Really, it was triggered by the
 * wrong profile when I wasn't logged in.") Why this thread's weekly reading may not move the switch prep, or '' when it may. Every
 * running thread reads its own process's usage, keyed by its own account (`acct`), and a thread of a profile the app has left keeps
 * running. So a reading counts only when:
 * - this thread's account is the profile the person is signed in to and typing in: the account of the thread they last typed in
 *   (`typedAccount`, `mm.account`) and the profile the sync runs in (`profileAccount`, `mm.profile`), each where it is known;
 * - its week is the one the app's own usage card shows (`appReset`, read `appAt`): the same reset within SWITCH_PREP_SAME_RESET_MS,
 *   where the card was read less than SWITCH_PREP_CARD_FRESH_MS ago and both resets are known;
 * - and, to open a window (`opening`: none of this window on record yet), the card read that fresh says the line is reached too
 *   (`appWeek` at or past SWITCH_PREP_AT): what the person sees decides. With no fresh card the reading stands alone.
 * Who typed where is not asked: the week also fills from threads working while the person is away (Rob, 12-08: "I'm not home to
 * accept the chip"), and a thread's figures, from its own last answer from the API, can only read low when they are old.
 */
export function switchPrepReadingWhy(o: {
  acct: string
  typedAccount: unknown
  profileAccount: string
  readingReset: number | null
  appReset: number | null
  appWeek: number | null
  appAt: number | null
  opening: boolean
  now: number
}): string {
  const acct = o.acct.toLowerCase()
  if (typeof o.typedAccount === 'string' && o.typedAccount !== '' && o.typedAccount.toLowerCase() !== acct) return 'this thread runs in another profile than the one the person types in'
  if (o.profileAccount && o.profileAccount !== acct) return 'this thread runs in another profile than the one the app is in'
  const cardFresh = o.appAt !== null && Number.isFinite(o.appAt) && o.now - o.appAt >= 0 && o.now - o.appAt < SWITCH_PREP_CARD_FRESH_MS
  if (!cardFresh) return ''
  const known = (n: number | null): n is number => n !== null && Number.isFinite(n)
  if (known(o.appReset) && known(o.readingReset) && Math.abs(o.appReset - o.readingReset) > SWITCH_PREP_SAME_RESET_MS) return "the reading's week is not the one the app's usage card shows"
  if (o.opening && known(o.appWeek) && o.appWeek < SWITCH_PREP_AT) return switchPrepCardUnder(o.appWeek)
  return ''
}

/**
 * (0.7.121) The department thread that owns the profile switch (`massmarket-internal-ops`): (0.7.126) the only thread the sweep is
 * sent to. (0.7.150) Its title since it was renamed from "Massmarket · Team, IT and security"; the bridge finds it by
 * SWITCH_PREP_HOME_WORDS, so a rename that keeps those words still reaches it.
 */
export const SWITCH_PREP_HOME_TITLE = 'Massmarket · Team, IT, security and server'

/**
 * (0.7.150) The department thread's titles the bridge knows, newest first. A thread titled exactly one of them is chosen over one
 * that only carries SWITCH_PREP_HOME_WORDS (a side session named after the department, say).
 */
export const SWITCH_PREP_HOME_TITLES: readonly string[] = [SWITCH_PREP_HOME_TITLE, 'Massmarket · Team, IT and security']

/**
 * ⛔ (0.7.150) The words, in any order, that name the department thread. On Thu 12-17 the thread was renamed "Massmarket · Team, IT,
 * security and server", the old match (the whole old title inside the new one) failed, and the no-press send found no thread.
 */
export const SWITCH_PREP_HOME_WORDS: readonly string[] = ['massmarket', 'team', 'it', 'security']

/** (0.7.121) The first words of the prompt the bridge sends the coordinator: how the prompt hook knows it is the bridge's, not the person's. */
export const SWITCH_PREP_LEAD = '[mm-bridge] Prepare the switch:'

/** (0.7.126) The first words of the card's prompt: the prompt hook reads them in the thread Rob started from the card, as the press. */
export const SWITCH_PREP_CARD_LEAD = 'Prepare the switch of Claude profiles:'

/** The permission mode a coordinator must run in: the app refuses a message from a lower mode into a Bypass thread (12-08). */
export const BYPASS_MODE = 'bypassPermissions'

/**
 * One profile's record: the window (`window`), and where its sweep stands: the threshold first seen (`seen`, at `seenAt`), a card or
 * a send being made (`claimed`), the card up (`up`, at `cardAt`), the card pressed (`pressed`, 0.7.126), the sweep sent to the
 * department thread (`started`, to `sentTo`), or a try refused (`refused`: a card counted in `tries`, a send in `starts`). `how`:
 * whether the claim was the card's or the send's (`thread`: a 0.7.121 start in the thread itself, still read as started).
 */
export type SwitchPrepRec = {
  window: string
  state: 'seen' | 'claimed' | 'started' | 'up' | 'pressed' | 'refused'
  at: number
  by: string
  tries: number
  taskId?: string
  week?: number
  seenAt?: number
  how?: 'card' | 'send' | 'thread'
  /** Sends the app refused, or that found no thread to go to: SWITCH_PREP_TRIES of them, and the card is all that is left. */
  starts?: number
  /** (0.7.126) When the card went up: the press is waited for SWITCH_PREP_PRESS_MS from here. */
  cardAt?: number
  /** (0.7.126) The thread the sweep was sent to. */
  sentTo?: string
  /**
   * (0.7.126) The department thread's own word on itself, written by its own bridge while the sweep is due: its id, its
   * permission mode and whether it is a client's. Another thread cannot read a thread's mode (the app gives it only to the
   * thread itself and the threads it started), so this is how a send knows the department thread is in another mode.
   */
  home?: { sid: string; mode: string; client: boolean; at: number }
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

/** (0.7.126) Whether the record says the card is up (or was, before a send was claimed or refused): when it went up, else NaN. */
export function cardAtOf(rec: unknown): number {
  const r = rec && typeof rec === 'object' ? (rec as Partial<SwitchPrepRec>) : null
  const at = Number(r?.cardAt)
  if (Number.isFinite(at)) return at
  // (a 0.7.121 record of a card up, with no `cardAt`: up since its own time)
  return r?.state === 'up' && Number.isFinite(Number(r.at)) ? Number(r.at) : NaN
}

/**
 * Whether this window's sweep may still need the bridge: the founder's own feed (`founder`), a weekly read at or past
 * SWITCH_PREP_AT, and nothing on record for this window (`rec`) that settles it. Settled: the card pressed or the sweep sent
 * (`pressed`, `started`), a card or a send being made by another thread in the last SWITCH_PREP_CLAIM_MS, or every try spent: the
 * card up or SWITCH_PREP_TRIES cards refused, and SWITCH_PREP_TRIES sends refused. The threshold only seen: still due. `false`
 * otherwise.
 */
export function switchPrepDue(o: { founder: boolean; weekly: ReturnType<typeof weeklyOf>; rec: unknown; now: number }): boolean {
  if (!o.founder || !o.weekly || !(o.weekly.week >= SWITCH_PREP_AT)) return false
  const r = o.rec && typeof o.rec === 'object' ? (o.rec as Partial<SwitchPrepRec>) : null
  if (!r || r.window !== o.weekly.window) return true
  if (r.state === 'started' || r.state === 'pressed') return false
  if (r.state === 'claimed') return !(o.now - Number(r.at) < SWITCH_PREP_CLAIM_MS)
  const cardLeft = !Number.isFinite(cardAtOf(r)) && !(Number(r.tries) >= SWITCH_PREP_TRIES)
  const sendLeft = !(Number(r.starts) >= SWITCH_PREP_TRIES)
  return cardLeft || sendLeft
}

/**
 * ⛔ (0.7.126) What this thread does about a sweep that is due (`switchPrepDue`): put up the `card`, `send` the sweep to the
 * department thread, or nothing yet (`null`).
 * - `card`, first and at once: no card is up yet in this window (`cardUp`), fewer than SWITCH_PREP_TRIES were refused (`tries`),
 *   this is the running thread the person typed in last (`lastTyped`, where they will see it), and it can put a card up (`canCard`).
 * - `send`: nobody pressed the card SWITCH_PREP_PRESS_MS after it went up, or no card could go up that long after the threshold
 *   (`waitFrom`: the card's time, else the threshold's), this thread runs in Bypass permissions (`bypass`: the app refuses a message
 *   from a lower mode into a Bypass thread, 12-08), fewer than SWITCH_PREP_TRIES sends were refused (`starts`), and a refused one was
 *   SWITCH_PREP_CLAIM_MS ago or more (`lastSendAt`). Where it goes is the caller's (`switchPrepHome`), never this thread itself
 *   unless this thread is the department thread.
 */
export function switchPrepMove(o: { cardUp: boolean; tries: number; lastTyped: boolean; canCard: boolean; bypass: boolean; starts: number; waitFrom: number; lastSendAt?: number; now: number }): 'card' | 'send' | null {
  if (!o.cardUp && o.tries < SWITCH_PREP_TRIES && o.lastTyped && o.canCard) return 'card'
  const retried = Number.isFinite(Number(o.lastSendAt)) && o.now - Number(o.lastSendAt) < SWITCH_PREP_CLAIM_MS
  if (o.bypass && o.starts < SWITCH_PREP_TRIES && !retried && o.now - o.waitFrom >= SWITCH_PREP_PRESS_MS) return 'send'
  return null
}

/** (0.7.126) A title as the bridge compares one: its dot and any mark before it read as spaces, case and spacing ignored. */
const titleWords = (t: unknown): string =>
  String(typeof t === 'string' ? t : '').replace(/[·•|]/g, ' ').replace(/[^\p{L}\p{N},&' ]+/gu, ' ').replace(/\s+/g, ' ').trim().toLowerCase()

/**
 * (0.7.126) Whether a thread's title names the department thread that owns the profile switch: (0.7.150) every one of
 * SWITCH_PREP_HOME_WORDS as a word of its own, in any order, and never the card's own thread (`isPrepTitle`).
 */
export function isHomeTitle(title: unknown): boolean {
  const words = new Set(titleWords(title).split(/[\s,&]+/))
  return SWITCH_PREP_HOME_WORDS.every(w => words.has(w)) && !isPrepTitle(title)
}

/** (0.7.150) Whether a thread's title is exactly one the department thread is known by (SWITCH_PREP_HOME_TITLES), marks aside. */
function isKnownHomeTitle(title: unknown): boolean {
  const t = titleWords(title)
  return SWITCH_PREP_HOME_TITLES.some(k => titleWords(k) === t)
}

/** (0.7.126) Whether a thread's title is the card's, as the app names the thread Rob starts from it. */
export function isPrepTitle(title: unknown): boolean {
  return titleWords(title).includes(titleWords(SWITCH_PREP_TITLE))
}

/**
 * ⛔ (0.7.126) Where the sweep is sent when the card went unpressed: the department thread (SWITCH_PREP_HOME_TITLE) among the open
 * threads the app listed (`threads`, this one included), never a client's (`clientOf`) or a scheduled run's, the most recently
 * active when there are two; (0.7.150) one titled exactly as the department thread is known (`isKnownHomeTitle`) before one that only
 * carries its words. `null`: none, and nothing is sent anywhere (Rob, 12-11: never a random work thread again).
 */
export function switchPrepHome<T extends { sessionId: string; title?: string; isArchived?: boolean; scheduled?: boolean; lastActivityAt?: string }>(threads: readonly T[], clientOf: (sid: string) => boolean): T | null {
  let best: T | null = null
  let bestKnown = false
  for (const t of threads) {
    if (!t || t.isArchived || t.scheduled || !isHomeTitle(t.title) || clientOf(t.sessionId)) continue
    const known = isKnownHomeTitle(t.title)
    if (bestKnown && !known) continue
    if (!best || (known && !bestKnown) || (Date.parse(t.lastActivityAt ?? '') || 0) > (Date.parse(best.lastActivityAt ?? '') || 0)) {
      best = t
      bestKnown = known
    }
  }
  return best
}

/**
 * (0.7.126) Whether the department thread may be sent the sweep, by its mode: as it says itself (`self`, when it is this thread), or
 * as its own bridge wrote it down (`rec.home`). A mode on record other than Bypass: no. None on record: yes, and the prompt's first
 * step (BYPASS_FIRST) has a thread in another mode send nothing and ask Rob to switch it.
 */
export function homeModeOk(o: { homeSid: string; me: string; selfMode: string | undefined; rec: unknown }): boolean {
  if (o.homeSid === o.me) return o.selfMode === BYPASS_MODE
  const home = o.rec && typeof o.rec === 'object' ? (o.rec as Partial<SwitchPrepRec>).home : undefined
  if (!home || home.sid !== o.homeSid || typeof home.mode !== 'string' || !home.mode) return true
  return home.mode === BYPASS_MODE
}

/** The card's title. */
export const SWITCH_PREP_TITLE = 'Prepare the switch'

/**
 * The card's prompt: what the thread Rob starts from it does. It opens with SWITCH_PREP_CARD_LEAD (the press, to the prompt hook).
 * `week`: the weekly use now; `resetText`: when the week resets, in Eastern time, or '' when the read gave no reset. The detach step
 * is added by the caller (CARD_SELF_STEP).
 */
export function switchPrepPrompt(week: number, resetText: string): string {
  const reset = resetText ? ` (it resets ${resetText} ET)` : ''
  return [
    `${SWITCH_PREP_CARD_LEAD} this profile's weekly use is at ${Math.round(week)}%${reset}. This thread is the coordinator.`,
    BYPASS_FIRST,
    PIN_STEP,
    SWEEP_STEPS,
    REPORT_STEP,
    `Send nothing to a client or to Discord.`,
  ].join('\n\n')
}

/** (0.7.121) The coordinator's first check, in both prompts: a thread in another mode sends nothing (12-08: 83 of 84 refused). */
const BYPASS_FIRST = `First read this thread's permissionMode (get_session "self"). If it is not ${BYPASS_MODE}, send nothing: the app refuses a message from a thread in a lower mode into a Bypass thread (12-08: 83 of 84 refused). Say so in one line and ask Rob to switch this thread to Bypass permissions in its mode picker; never change it yourself.`

/**
 * ⛔ (0.7.126) The pin, in both prompts. On 12-10 the coordinator unpinned on Rob's "Yes, merge it", which was about another thread's
 * pull request, and the report was buried. So it stays pinned until Rob answers the switch part of the report.
 */
const PIN_STEP = `Pin this thread (set_pinned "self" true) so Rob finds the report. Keep it pinned until Rob answers the switch part of the report (switch now and to which profile, or not yet); a reply about anything else is not that answer, so it leaves the pin on. Unpin it once he has answered that.`

const SWEEP_STEPS = `Load the profile-switch skill and run its section "Before the switch: every thread writes its own hand-over" as the coordinator, now, on this profile. If the packet folder's handoffs/_expected.json was written in the last 2 hours, another thread is already the coordinator: stop and say so in one line. Otherwise list the unarchived threads active in the last 48 hours, write _expected.json and _REQUEST.md in the packet folder, send each thread the [switch-prep] message, and watch the folder with Monitor until every hand-over lands or 15 minutes pass. Threads answer by writing their file, never by messaging you.`

/** ⛔ (0.7.126) The report is a message of its own, headed so Rob knows it at a glance (12-10: it shared a message with a PR). */
const REPORT_STEP = `Then report to Rob in a message of its own, with nothing else in it, headed "Profile switch prep": how many hand-overs landed, how many say DONE and NOT DONE, each missing thread with its sidebar state, and which profile to switch to (each profile's weekly use and reset in a table, and the one whose reset is furthest away among those under 50% weekly). End it with the switch question: switch now, and to which profile.`

/**
 * ⛔ (0.7.126) The prompt the bridge sends the department thread (SWITCH_PREP_HOME_TITLE) when nobody pressed the card within
 * SWITCH_PREP_PRESS_MS (`switchPrepMove` said `send`): SWITCH_PREP_LEAD first (the prompt hook leaves it out of everything it does
 * for the person's own prompts), why this thread, the mode check, the pin, the sweep and the report, as a job apart from the
 * thread's own work. `carded`: whether the card went up (else no thread could show it). `week` and `resetText` as for
 * `switchPrepPrompt`.
 */
export function switchPrepStartPrompt(week: number, resetText: string, carded = true): string {
  const reset = resetText ? ` (it resets ${resetText} ET)` : ''
  const minutes = SWITCH_PREP_PRESS_MS / 60_000
  const why = carded
    ? `The bridge put up the "${SWITCH_PREP_TITLE}" card in the thread Rob typed in last, and nobody pressed it within ${minutes} minutes`
    : `No thread could show the "${SWITCH_PREP_TITLE}" card within ${minutes} minutes`
  return [
    `${SWITCH_PREP_LEAD} this Claude profile's weekly use is at ${Math.round(week)}%${reset}. ${why}, so the bridge sent the pre-switch hand-over sweep here, to the department thread that owns the profile switch (Rob, 2026-12-11: "Can't we just open a chip?"; 2026-12-08: "I'm not home to accept the chip."). This thread is the coordinator. It is a job apart from this thread's own work: do it now, end the turn with the report, and leave this thread's own work for its next prompt.`,
    BYPASS_FIRST,
    PIN_STEP,
    SWEEP_STEPS,
    REPORT_STEP,
    `Send nothing to a client or to Discord.`,
  ].join('\n\n')
}

/** What the card's start_session carries as `background` (a "fresh" proposal needs at least 80 characters). */
export const SWITCH_PREP_BACKGROUND = `Put up by the Massmarket bridge (mm-bridge) when this Claude profile's weekly use reached ${SWITCH_PREP_AT}%, so every thread writes its own hand-over while the profile still has room, and the thread started from this card is the coordinator. With no press in ${SWITCH_PREP_PRESS_MS / 60_000} minutes the bridge sends the sweep to the "${SWITCH_PREP_HOME_TITLE}" thread instead and withdraws this card. Once per weekly window, on Rob's own profile only.`
