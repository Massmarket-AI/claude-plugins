// (0.7.110, Rob 2026-12-04: "We add something in the bridge at the top on the side panel that also shows me how much of my 4
// plans I have left, when each one resets, and, if possible, if I have any Fable resets or regular resets left." Then: "I don't
// know if we can also show Fable usage percentage.") The plans strip at the very top of the pane, on the owner's computer only.
// Pure: what the two sources say, checked, and every word the strip is drawn with.
//
// Where the figures come from:
// - Each account's weekly use and reset: the usage alerter's own record on this computer (`~/.claude-usage-alerter/state.json`,
//   refreshed every 15 minutes by com.massmarket.usage-alerter from each account's rate-limit headers). Only the owner's Mac has
//   it, so a teammate never sees a strip.
// - The account this app is signed in to: the app's own usage card (`ccd_session_mgmt` `get_usage`), its weekly window and its
//   "Weekly · Fable" window, live. That account is the one whose weekly reset falls within 10 minutes of the card's.
// - Fable on the other accounts: the last value the card showed while the app was signed in to that account
//   (`~/.claude/mm-hooks/state/plan-fable.json`), drawn with its age, and dropped once its window has reset or it is a week old.
//   Never a guess: an account with no such reading shows no Fable figure.
// - Resets left (a Fable reset, a 5-hour or weekly reset): only Claude Code's own sign-in can read them (`/api/oauth/usage` with
//   the profile scope); the alerter's tokens are refused (403). Nothing here shows them.
//
// ⛔ THE WORDS ARE OPUS'S. Only the values are filled in. ⛔ Read-only: nothing here sends, pins or sounds.

import type { MmPlanAccount, MmPlanFable, MmPlanLive, MmPlans } from '../types'
import type { UsageLine } from './usage'

export type { MmPlanAccount, MmPlanFable, MmPlanLive, MmPlans }

const MIN = 60_000
const HOUR = 60 * MIN
const DAY = 24 * HOUR
/** How close the card's weekly reset must fall to an account's for the card to be that account's. */
export const SAME_RESET_MS = 10 * MIN
/** A reading older than this gets its age on its line. */
export const READ_STALE_MS = 45 * MIN
/** A reading older than this is not shown at all. */
export const READ_GONE_MS = DAY
/** A Fable reading seen on another account is kept at most this long. */
export const FABLE_KEPT_MS = 7 * DAY
/** The Fable record is written again at most this often when nothing in it changed. */
export const FABLE_REWRITE_MS = 30 * MIN
/** (review) The card's live figures are drawn only from a pass no older than this; past it the strip is the alerter's alone. */
export const LIVE_STALE_MS = 15 * MIN

/** The accounts in the order the strip lists them; any other the alerter knows comes after, by name. */
const ORDER = ['rob', 'easonrob', 'goso', 'dobby']
const NAMES: Record<string, string> = { rob: 'rob@' }

const obj = (v: unknown): Record<string, unknown> | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null)
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)
const pct = (v: unknown): number | null => {
  const n = num(v)
  return n !== null && n >= 0 && n <= 1000 ? n : null
}
const instant = (v: unknown): number | null => {
  const t = typeof v === 'string' ? Date.parse(v) : NaN
  return Number.isFinite(t) ? t : null
}
/** An epoch in seconds (the alerter's resets) as milliseconds. */
const epochMs = (v: unknown): number | null => {
  const n = num(v)
  return n !== null && n > 1e9 && n < 1e11 ? n * 1000 : null
}
const KEY = /^[a-z0-9][a-z0-9._-]{0,23}$/

/** The alerter's record, checked: one entry per account it reads, in the strip's order. Null: not that record. */
export function alerterAccounts(raw: unknown): MmPlanAccount[] | null {
  const o = obj(raw)
  if (!o) return null
  const out: MmPlanAccount[] = []
  for (const [key, v] of Object.entries(o)) {
    const r = obj(obj(v)?.last_reading)
    if (!KEY.test(key) || !r) continue
    out.push({
      key,
      weekPct: pct(r.seven_day_pct),
      weekResetsAt: epochMs(r.seven_day_reset),
      fivePct: pct(r.five_hour_pct),
      fiveResetsAt: epochMs(r.five_hour_reset),
      checkedAt: instant(r.checked_at),
    })
  }
  const rank = (k: string) => (ORDER.includes(k) ? ORDER.indexOf(k) : ORDER.length)
  out.sort((a, b) => rank(a.key) - rank(b.key) || a.key.localeCompare(b.key))
  return out.length ? out.slice(0, 8) : null
}

/** The app's usage card (`get_usage`), checked: its weekly, 5-hour and Fable windows. Null: no card (not read, not `ok`). */
export function liveFrom(raw: unknown): MmPlanLive | null {
  const plan = obj(obj(raw)?.plan)
  if (!plan || plan.status !== 'ok' || !Array.isArray(plan.windows)) return null
  const live: MmPlanLive = { weekPct: null, weekResetsAt: null, fivePct: null, fiveResetsAt: null, fablePct: null, fableResetsAt: null }
  for (const w of plan.windows) {
    const o = obj(w)
    const label = typeof o?.label === 'string' ? o.label : ''
    const p = pct(o?.percentUsed)
    if (!o || p === null) continue
    const at = instant(o.resetsAt)
    if (/all models/i.test(label)) [live.weekPct, live.weekResetsAt] = [p, at]
    else if (/fable/i.test(label)) [live.fablePct, live.fableResetsAt] = [p, at]
    else if (/5-hour/i.test(label)) [live.fivePct, live.fiveResetsAt] = [p, at]
  }
  return live.weekPct === null && live.fablePct === null ? null : live
}

/** The account this app is signed in to: the one account whose weekly reset falls within SAME_RESET_MS of the card's. */
export function hereOf(accounts: readonly MmPlanAccount[], live: MmPlanLive | null): string | null {
  if (!live || live.weekResetsAt === null) return null
  const at = live.weekResetsAt
  const same = accounts.filter(a => a.weekResetsAt !== null && Math.abs(a.weekResetsAt - at) <= SAME_RESET_MS)
  return same.length === 1 ? (same[0]?.key ?? null) : null
}

/** The Fable record, checked: one reading per account. */
export function fableSeenFrom(raw: unknown): Record<string, MmPlanFable> {
  const out: Record<string, MmPlanFable> = {}
  const o = obj(raw)
  for (const [key, v] of Object.entries(o ?? {})) {
    const r = obj(v)
    const p = pct(r?.pct)
    const at = num(r?.at)
    if (!KEY.test(key) || !r || p === null || at === null) continue
    out[key] = { pct: p, resetsAt: num(r.resetsAt), at }
  }
  return out
}

/** The Fable record with this app's account's reading put in, or null when it need not be written again. */
export function fableSeenWith(seen: Record<string, MmPlanFable>, here: string | null, live: MmPlanLive | null, now: number): Record<string, MmPlanFable> | null {
  if (!here || !live || live.fablePct === null) return null
  const was = seen[here]
  if (was && was.pct === live.fablePct && was.resetsAt === live.fableResetsAt && now - was.at >= 0 && now - was.at < FABLE_REWRITE_MS) return null
  return { ...seen, [here]: { pct: live.fablePct, resetsAt: live.fableResetsAt, at: now } }
}

/** `68`: a percent as a whole number (never `-0`). */
const whole = (n: number): string => String(Math.round(n) || 0)

/** `25 min ago`, `5 h ago`, `3 days ago`. */
export function agoWords(ms: number): string {
  if (ms < HOUR) return `${Math.max(1, Math.round(ms / MIN))} min ago`
  if (ms < 2 * DAY) return `${Math.round(ms / HOUR)} h ago`
  return `${Math.round(ms / DAY)} days ago`
}

/**
 * When a limit resets, on the person's own clock (`tz` for the tests; left out, the computer's own zone): `today 11 PM`,
 * `tomorrow 10 AM`, `Mon 6 PM`, `Thu 8:30 PM`, and `next Fri 4 PM` for today's weekday a week on (a weekly reset just
 * passed), so it never reads as today. The instant is taken to the nearest minute. Null: no instant.
 */
export function resetWords(at: number | null, now: number, tz?: string): string | null {
  if (at === null || !Number.isFinite(at)) return null
  try {
    const t = Math.round(at / MIN) * MIN
    const parts = (ms: number, o: Intl.DateTimeFormatOptions) => {
      const p: Record<string, string> = {}
      for (const x of new Intl.DateTimeFormat('en-US', { ...o, ...(tz ? { timeZone: tz } : {}) }).formatToParts(new Date(ms))) p[x.type] = x.value
      return p
    }
    const day = (ms: number) => {
      const p = parts(ms, { year: 'numeric', month: '2-digit', day: '2-digit' })
      return `${p.year}-${p.month}-${p.day}`
    }
    const c = parts(t, { weekday: 'short', hour: 'numeric', minute: '2-digit', hour12: true })
    const clock = `${c.hour}${c.minute && c.minute !== '00' ? `:${c.minute}` : ''} ${String(c.dayPeriod ?? '').toUpperCase()}`.trim()
    const sameWeekday = c.weekday && c.weekday === parts(now, { weekday: 'short' }).weekday
    const when = day(t) === day(now) ? 'today' : day(t) === day(now + DAY) ? 'tomorrow' : sameWeekday ? `next ${c.weekday}` : c.weekday
    return when && c.hour ? `${when} ${clock}` : null
  } catch {
    return null
  }
}

const SEP = ' · '

/** One account's line, or null when there is nothing to say of it. */
function accountLine(a: MmPlanAccount, p: MmPlans, now: number, tz?: string): UsageLine | null {
  const isHere = p.here === a.key && p.live !== null
  const name = `${NAMES[a.key] ?? a.key}${isHere ? ' (this app)' : ''}`
  const live = isHere ? p.live : null
  const weekPct = live?.weekPct ?? a.weekPct
  const weekResetsAt = live?.weekPct !== null && live?.weekPct !== undefined ? live.weekResetsAt : a.weekResetsAt
  const age = a.checkedAt === null ? Infinity : now - a.checkedAt
  // the weekly figure is the alerter's unless the card gave one: then its age counts
  const fromAlerter = !live || live.weekPct === null
  if (fromAlerter && age > READ_GONE_MS) return { text: `${name}: no reading in the last day`, tone: 'dim' }
  if (weekPct === null) return null
  if (weekResetsAt !== null && weekResetsAt <= now) return { text: `${name}: its week just reset${SEP}a new reading comes within 15 minutes`, tone: 'dim' }
  const resets = resetWords(weekResetsAt, now, tz)
  const resetPart = resets ? `${SEP}resets ${resets}` : ''
  // the 5-hour window, where an account still has one
  const fivePct = live && live.fivePct !== null ? live.fivePct : a.fivePct
  const fiveAt = live && live.fivePct !== null ? live.fiveResetsAt : a.fiveResetsAt
  const fivePart = fivePct !== null && (fiveAt === null || fiveAt > now) ? `${SEP}5-hour ${whole(fivePct)}% used` : ''
  // Fable: live on this app's account; elsewhere the last value seen there, with its age
  let fablePart = ''
  if (live && live.fablePct !== null) fablePart = `${SEP}Fable ${whole(live.fablePct)}% used`
  else {
    const seen = p.fable[a.key]
    const fresh = seen && (seen.resetsAt === null || seen.resetsAt > now) && now - seen.at >= 0 && now - seen.at <= FABLE_KEPT_MS
    if (seen && fresh) fablePart = `${SEP}Fable ${whole(seen.pct)}% used, seen ${agoWords(now - seen.at)}`
  }
  const readPart = fromAlerter && age > READ_STALE_MS ? `${SEP}read ${agoWords(age)}` : ''
  if (weekPct >= 100) return { text: `${name}: used up${resetPart}${fablePart}${readPart}`, tone: 'error' }
  const left = Math.max(0, 100 - Math.round(weekPct))
  return { text: `${name}: ${left}% left${resetPart}${fivePart}${fablePart}${readPart}`, tone: left <= 10 ? 'warning' : 'dim' }
}

/**
 * The strip, top to bottom: one line per account. Empty (no strip): nothing read. `at`, when the pass that read it ended:
 * older than LIVE_STALE_MS (the pane reopened after hours, a profile switch), the card's live figures and "(this app)" are
 * left out until the next pass, and every line is the alerter's, with its age.
 */
export function planLines(p: MmPlans | null | undefined, now: number, tz?: string, at?: number): UsageLine[] {
  if (!p || !Array.isArray(p.accounts) || !p.accounts.length) return []
  const stale = typeof at === 'number' && Number.isFinite(at) && now - at > LIVE_STALE_MS
  const shown: MmPlans = stale ? { ...p, here: null, live: null } : p
  const out: UsageLine[] = []
  for (const a of shown.accounts) {
    try {
      const l = accountLine(a, { ...shown, fable: shown.fable ?? {} }, now, tz)
      if (l) out.push(l)
    } catch {
      // a line that cannot be drawn is left out
    }
  }
  return out
}
