// (0.7.103, Rob 2026-12-04: "It could be useful to have an indicator of how much they have left on their portions of GPT and
// Claude API tokens at the top of their bridge on the side panel.") The usage band at the very top of the pane. Pure: what OW's
// `GET /api/ext/usage-portions` answers, checked, and every word the band is drawn with.
//
// ⛔ THE WORDS ARE OPUS'S, PLACED BYTE FOR BYTE (handoffs/usage-portions-contract-2026-12-04.md and the 2026-12-04 brief). Only
// the values are filled in: dollars as toFixed(2) gives them, percents rounded to whole numbers, `resets_on` (a calendar date)
// as `Jan 1` with no shift of the day, `week_resets_at` (an instant) as `Mon Dec 7` in the person's own time zone. A piece OW
// could not read (null) leaves its line out, and a piece missing a value its line needs is treated the same way: no other words
// are ever drawn in their place.
// ⛔ WHO SEES WHAT. A teammate sees their own portions, one line a piece. A plan-only member (Rob: no GPT and no credits unless
// he asks) sees that, and the team's totals, which carry no one else's numbers.
// ⛔ Read-only: nothing here sends, pins, sounds or writes anywhere.

import type { MmUsageLane, MmUsagePortions } from '../types'

/** OW's usage portions, checked. */
export type UsagePortions = MmUsagePortions
/** How a line of the band is drawn: the pane's muted text, its warning colour (`low`), or its error colour (`off`). */
export type UsageTone = 'dim' | 'warning' | 'error'
/** One line of the band. */
export type UsageLine = { text: string; tone: UsageTone }

const SEP = ' · '
const RUNNING_LOW = ' · running low'
const RESETS = ' · resets '
/** The plan-only member's first line, as it is. */
export const PLAN_ONLY_LINE = 'Your account runs on its own plan: no GPT or API credits unless you ask.'
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const obj = (v: unknown): Record<string, unknown> | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null)
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)
const lane = (v: unknown): MmUsageLane | null => (v === 'on' || v === 'low' || v === 'off' ? v : null)
const str = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v.trim().slice(0, 40) : null)

/**
 * OW's answer, checked: null unless it says `ok: true` and whether the member is plan only. A piece of another shape, or null,
 * is null; a value of another kind inside a piece is null (its line is then left out).
 */
export function portionsFrom(raw: unknown): UsagePortions | null {
  const o = obj(raw)
  if (!o || o.ok !== true || typeof o.plan_only !== 'boolean') return null
  const c = obj(o.claude_credits)
  const g = obj(o.gpt)
  const t = obj(o.team)
  return {
    planOnly: o.plan_only,
    credits: c ? { lane: lane(c.lane), shareUsd: num(c.share_usd), leftUsd: num(c.left_usd), resetsOn: str(c.resets_on) } : null,
    gpt: g
      ? { lane: lane(g.lane), leftPctOfShare: num(g.left_pct_of_share), weekResetsAt: str(g.week_resets_at), limitReached: g.limit_reached === true, planUsedPct: num(g.plan_used_pct) }
      : null,
    team: t ? { poolUsd: num(t.claude_pool_usd), poolUsedUsd: num(t.claude_pool_used_usd), gptPlanUsedPct: num(t.gpt_plan_used_pct) } : null,
  }
}

/** `$101.98`, `$800.00`: two decimals, as toFixed gives them. */
export const dollarWords = (n: number): string => `$${n.toFixed(2)}`

/** `78`: a percent rounded to a whole number (never `-0`). */
export const pctWords = (n: number): string => String(Math.round(n) || 0)

/** `Jan 1`: a calendar date (`2027-01-01`) as it is, the day never shifted by a time zone. Null: not such a date. */
export function monthDayWords(ymd: string | null | undefined): string | null {
  const m = typeof ymd === 'string' ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd) : null
  if (!m) return null
  const month = Number(m[2])
  const day = Number(m[3])
  if (month < 1 || month > 12 || day < 1 || day > 31) return null
  return `${MONTHS[month - 1]} ${day}`
}

/**
 * `Mon Dec 7`: an instant (ISO) on the person's own calendar (`tz` for the tests; left out, the computer's own zone). Null: not
 * an instant.
 */
export function weekDayWords(iso: string | null | undefined, tz?: string): string | null {
  const t = typeof iso === 'string' ? Date.parse(iso) : NaN
  if (!Number.isFinite(t)) return null
  try {
    const p: Record<string, string> = {}
    for (const x of new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', ...(tz ? { timeZone: tz } : {}) }).formatToParts(new Date(t))) p[x.type] = x.value
    return p.weekday && p.month && p.day ? `${p.weekday} ${p.month} ${p.day}` : null
  } catch {
    return null
  }
}

/** The Claude credits line of a teammate, or null when the piece is null or lacks a value the line needs. */
function creditsLine(c: UsagePortions['credits']): UsageLine | null {
  if (!c || !c.lane) return null
  const resets = monthDayWords(c.resetsOn)
  if (!resets) return null
  if (c.lane === 'off') return { text: `Claude credits: used up for this month${RESETS}${resets}`, tone: 'error' }
  if (c.leftUsd === null || c.shareUsd === null) return null
  const text = `Claude credits: ${dollarWords(c.leftUsd)} left of ${dollarWords(c.shareUsd)} this month${RESETS}${resets}`
  return c.lane === 'low' ? { text: `${text}${RUNNING_LOW}`, tone: 'warning' } : { text, tone: 'dim' }
}

/** The GPT line of a teammate, or null when the piece is null or lacks a value the line needs. No reset time: it ends before ` · resets`. */
function gptLine(g: UsagePortions['gpt'], tz?: string): UsageLine | null {
  if (!g || !g.lane) return null
  const day = weekDayWords(g.weekResetsAt, tz)
  const resets = day ? `${RESETS}${day}` : ''
  if (g.lane === 'off') {
    const atLimit = g.limitReached || (g.planUsedPct !== null && g.planUsedPct >= 98)
    return { text: atLimit ? `GPT: the team plan is at its weekly limit${resets}` : `GPT: your share is used up this week${resets}`, tone: 'error' }
  }
  if (g.leftPctOfShare === null) return null
  const text = `GPT: ${pctWords(g.leftPctOfShare)}% of your weekly share left${resets}`
  return g.lane === 'low' ? { text: `${text}${RUNNING_LOW}`, tone: 'warning' } : { text, tone: 'dim' }
}

/** The plan-only member's Team line, or null when the pool's figures are not there. No GPT plan reading: it ends before ` · GPT plan`. */
function teamLine(t: UsagePortions['team']): UsageLine | null {
  if (!t || t.poolUsedUsd === null || t.poolUsd === null) return null
  const gpt = t.gptPlanUsedPct !== null ? `${SEP}GPT plan ${pctWords(t.gptPlanUsedPct)}% used this week` : ''
  return { text: `Team: Claude credits ${dollarWords(t.poolUsedUsd)} of ${dollarWords(t.poolUsd)} used this month${gpt}`, tone: 'dim' }
}

/** The band, top to bottom. Empty (the band is not drawn): no read, a failed read, or nothing in it to show. */
export function usageLines(p: UsagePortions | null | undefined, tz?: string): UsageLine[] {
  if (!p) return []
  if (p.planOnly) return [{ text: PLAN_ONLY_LINE, tone: 'dim' }, ...[teamLine(p.team)].filter((l): l is UsageLine => l !== null)]
  return [creditsLine(p.credits), gptLine(p.gpt, tz)].filter((l): l is UsageLine => l !== null)
}
