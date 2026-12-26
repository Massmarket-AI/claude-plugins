// (0.7.169) The HQ dashboard's numbers in the side pane. Rob, 2026-12-24: "we may want to replace side panel with this new view as well" ·
// "i still want it to show for every team member automatically from the bridge".
//
// A pane cannot show a web page, so OW hands over the dashboard in a few short lines (`GET /api/ext/hq`, read-only, under the person's
// own token) and the pane draws them as they come: a line each, closed with its number in it, open on its rows. OW decides the words, the
// order and who reads what, so a change there needs no release here. ⛔ OW never puts cash or projections in this answer.
// Its running cost: no model call; the dashboard changes once an hour, so one small request per computer every 15 minutes, however many
// threads are open. Kept apart from register.tsx, which is near the size a hooks module may be.

import type { EngineInterface } from 'claude-code'
import type { MmHq, MmHqPart, MmHqRow } from '../types'
import { storeGet, within } from './register-engine'
import { PIN_REPORT_MISSING_MS, TEAM_OPEN_MS, TEAM_SLACK_MS } from './register-pure'
import type { Ow } from './waits'

export const HQ_KEY = 'mm.hq'
export const HQ_EVERY_MS = 15 * 60_000
/** Its numbers are read hourly: older than this, the pane says when they are from. */
export const HQ_OLD_MS = 3 * 3600_000

/** What the bridge keeps (`mm.hq`): the last answer, when it was asked for, and until when not to ask an OW without the route. */
export type HqKept = { asked?: number; read?: MmHq['read']; missingUntil?: number }

const TONES = ['ok', 'warn', 'down', 'off'] as const
const words = (v: unknown, max: number): string | null => {
  const s = typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : ''
  return s ? (s.length > max ? `${s.slice(0, max - 1)}…` : s) : null
}
/** ⛔ Only the dashboard's own pages are ever linked. */
const hqUrl = (v: unknown): string | null => (typeof v === 'string' && /^https:\/\/onboarding-wizard\.massmarket\.ai\/hq(?:[/#?][\w/#?=&-]*)?$/.test(v) ? v : null)
const toneOf = (v: unknown): { tone?: MmHqRow['tone'] } => {
  const tone = TONES.find(t => t === v)
  return tone ? { tone } : {}
}

/** OW's answer, checked: null when it is not one. A part or a row that cannot be read is left out. */
export function hqFrom(v: unknown): MmHq['read'] | null {
  const answer = (v ?? {}) as Record<string, unknown>
  const url = hqUrl(answer.url)
  if (!url || !Array.isArray(answer.parts)) return null
  const seen = new Set<string>()
  const parts = answer.parts.slice(0, 10).flatMap((p: unknown): MmHqPart[] => {
    const r = (p ?? {}) as Record<string, unknown>
    const key = typeof r.key === 'string' && /^[a-z]{1,20}$/.test(r.key) ? r.key : null
    const title = words(r.title, 120)
    if (!key || !title || seen.has(key)) return []
    seen.add(key)
    const rows = (Array.isArray(r.rows) ? r.rows : []).slice(0, 15).flatMap((x: unknown): MmHqRow[] => {
      const row = (x ?? {}) as Record<string, unknown>
      const label = words(row.label, 160)
      if (!label) return []
      const value = words(row.value, 60)
      const note = words(row.note, 320)
      const level = typeof row.level === 'number' && Number.isFinite(row.level) ? Math.max(0, Math.min(100, Math.round(row.level))) : null
      return [{ label, ...(value ? { value } : {}), ...(note ? { note } : {}), ...(level !== null ? { level } : {}), ...toneOf(row.tone) }]
    })
    const link = hqUrl(r.url)
    return [{ key, title, rows, ...(link ? { url: link } : {}), ...toneOf(r.tone) }]
  })
  const at = typeof answer.readAt === 'string' ? Date.parse(answer.readAt) : NaN
  return { url, parts, ...(Number.isFinite(at) ? { at } : {}) }
}

export const HQ_COLOR = { ok: 'success', warn: 'warning', down: 'error', off: 'inactive' } as const

/** (0.7.171) What needs the person first, then the business, then the rest as OW sends it. */
const ORDER = ['needs', 'calls', 'channels', 'seats', 'intake', 'clients', 'callers', 'mine']
export const hqOrdered = (parts: readonly MmHqPart[]): MmHqPart[] => {
  const place = (k: string) => (ORDER.includes(k) ? ORDER.indexOf(k) : ORDER.length)
  return [...parts].sort((a, b) => place(a.key) - place(b.key))
}
/** Open until the person folds something: what the dashboard says needs them. */
export const HQ_OPEN_FIRST: readonly string[] = ['needs']

const HOUR = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' })
const CLOCK = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: '2-digit' })
/** The clock on the money card: when the numbers were read. */
export const hqClock = (h: MmHq | null | undefined): string => (h?.read?.at ? HOUR.format(new Date(h.read.at)) : '')
/** Said only once the numbers are old: a dashboard an hour behind is as it should be. */
export const hqAge = (h: MmHq | null | undefined, now: number): string | null =>
  h?.read?.at && now - h.read.at > HQ_OLD_MS ? `These numbers are from ${CLOCK.format(new Date(h.read.at))} ET. Newer ones have not come in.` : null

/** What the pane draws from what is kept: nothing at all while OW has no such route. */
export const hqShown = (k: HqKept, now: number): MmHq => (Number(k.missingUntil) > now || !k.read ? {} : { read: k.read })

/** When a thread that does not do the syncing looks at the store again. */
export const hqAgain = (k: HqKept, now: number): number => Math.max((Number(k.asked) || 0) + HQ_EVERY_MS, now + TEAM_OPEN_MS) - TEAM_SLACK_MS

/**
 * What is stored, asked for again when it is due (`ask`: this is the thread that does the syncing, so no other writes this key and one
 * whole write is enough). One read of the store a pass: an idle thread hardly reads for it. An answer that fails keeps the last numbers.
 */
export async function hqPass($: EngineInterface, ow: Ow, ask: boolean): Promise<HqKept> {
  const now = await $.clock.now()
  const kept = await storeGet<HqKept>($, HQ_KEY, {})
  if (!ask || Number(kept.missingUntil) > now || now - (Number(kept.asked) || 0) < HQ_EVERY_MS - TEAM_SLACK_MS) return kept
  const next: HqKept = { asked: now, ...(kept.read ? { read: kept.read } : {}) }
  try {
    const headers = await ow.headers()
    const asked = await within<{ status: number; text: string }>($, $.http.fetch(`${ow.ext}/hq`, { headers }))
    if (asked.ok) {
      const { status, text } = asked.value
      if (status === 404 || status === 405) next.missingUntil = now + PIN_REPORT_MISSING_MS
      else if (status >= 200 && status < 300) next.read = hqFrom(JSON.parse(text)) ?? next.read
    }
  } catch {
    // asked again in 15 minutes
  }
  await $.store.set(HQ_KEY, next)
  return next
}
