// (0.7.158) The pane's "System health" dropdown. Rob, 2026-12-22: "I've also noticed we don't have a way of always knowing if Supabase is
// healthy. I wonder what other system health indicators we need a live feed on" · "Maybe it's better if this is ... some additional details
// that are available in a dropdown in the side panel. This probably makes the most sense." · "This stuff needs to not just be tracked on
// the server, but also on each team member's machines."
//
// OW answers one line each for Supabase (tried live), the server, the automations and the team's computers (`GET /api/ext/system-health`,
// read-only, under the person's own token; OW decides who reads what). Closed, its one line says "all good" or how many things need a look.
// ⛔ No answer is an answer too: OW saying Supabase is down, OW failing, or OW not reachable from this computer each has its own words, and
// the last good read never stands in for them. Kept apart from register.tsx, which is near the size a hooks module may be.

import type { EngineInterface } from 'claude-code'
import type { MmHealth, MmHealthItem } from '../types'
import { patchStore, storeGet, within } from './register-engine'
import { PIN_REPORT_MISSING_MS, TEAM_CLOSED_MS, TEAM_OPEN_MS, TEAM_SLACK_MS } from './register-pure'
import type { TeamLine } from './team'
import type { Ow } from './waits'

export const HEALTH_KEY = 'mm.health'
export const HEALTH_MISSING = 'System health is not available yet.'
/** One miss may be this computer's own Wi-Fi for a second: this many in a row are said. */
export const HEALTH_MISSES = 2

/** Opened, it is read every minute for this long; left open past it, every 5 minutes as when closed. */
export const HEALTH_OPEN_FOR_MS = 30 * 60_000

/** What the bridge keeps (`mm.health`): the last read, what went wrong since, when the person last opened it, and until when not to ask an OW without the route. */
export type HealthKept = { asked?: number; got?: number; openedAt?: number; read?: MmHealth['read']; fail?: MmHealth['fail']; misses?: number; missingUntil?: number }

const STATES = ['ok', 'warn', 'down', 'unknown'] as const
const words = (v: unknown, max: number): string | null => {
  const s = typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : ''
  return s ? (s.length > max ? `${s.slice(0, max - 1)}…` : s) : null
}

/** OW's answer, checked: null when it is not one. A line that cannot be read is left out. */
export function healthFrom(v: unknown): MmHealth['read'] | null {
  const items = (v as { items?: unknown } | null)?.items
  if (!Array.isArray(items)) return null
  const read = items.slice(0, 12).flatMap((i: unknown): MmHealthItem[] => {
    const r = (i ?? {}) as Record<string, unknown>
    const label = words(r.label, 40)
    const detail = words(r.detail, 300)
    const state = STATES.find(s => s === r.state)
    return label && detail && state ? [{ label, detail, state }] : []
  })
  return read.length ? read : null
}

const FAIL_WORDS: Record<NonNullable<MmHealth['fail']>, { short: string; line: string }> = {
  database: { short: 'Supabase is down', line: 'Supabase is not answering. OW and everything that reads it are stopped until it does.' },
  ow: { short: 'OW is failing', line: 'OW answers with an error, so nothing behind it can be checked.' },
  unreachable: { short: 'OW not reachable', line: 'OW cannot be reached from this computer. Check its internet first.' },
}

/** The dropdown's own line: `System health · all good`, `System health · 2 need a look`, or what does not answer. */
export function healthHeading(h: MmHealth | null | undefined): string {
  if (h?.fail) return `System health · ${FAIL_WORDS[h.fail].short}`
  if (!h?.read) return 'System health'
  const n = h.read.filter(i => i.state !== 'ok').length
  return `System health · ${n ? `${n} need${n === 1 ? 's' : ''} a look` : 'all good'}`
}

const COLOR = { warn: 'warning', down: 'error' } as const
const MARK = { ok: '●', warn: '▲', down: '✕', unknown: '?' } as const

/** What it opens on: what does not answer, else a line each, the ones that need a look first. */
export function healthLines(h: MmHealth | null | undefined): TeamLine[] {
  if (h?.fail) return [{ text: ` ${FAIL_WORDS[h.fail].line}`, color: h.fail === 'unreachable' ? 'warning' : 'error' }]
  const rank = { down: 0, warn: 1, unknown: 2, ok: 3 }
  return [...(h?.read ?? [])]
    .sort((a, b) => rank[a.state] - rank[b.state])
    .map(i => ({ text: ` ${MARK[i.state]} ${i.label}: ${i.detail}`, ...(i.state === 'warn' || i.state === 'down' ? { color: COLOR[i.state] } : { dim: true }) }))
}

/** When a thread whose dropdown is closed looks at the store again: once the next read is due, a minute on when it is late, at its next tick while something does not answer. */
export const healthAgain = (k: HealthKept, now: number): number =>
  k.misses || k.fail ? 0 : Math.max((Number(k.asked) || 0) + TEAM_CLOSED_MS, now + TEAM_OPEN_MS) - TEAM_SLACK_MS

/** What the pane draws from what is kept. */
export function healthShown(k: HealthKept, now: number): MmHealth {
  if (Number(k.missingUntil) > now) return { missing: true }
  return { ...(k.read ? { read: k.read } : {}), ...(k.fail ? { fail: k.fail } : {}) }
}

/**
 * The read, for every thread here: the thread that does the syncing asks for all of them every 5 minutes, and the one whose dropdown is
 * open every minute for HEALTH_OPEN_FOR_MS after the person opened it; at once (`force`) when they open it. ⛔ Never throws into the
 * tick; sends, pins and sounds nothing.
 * Its running cost (Rob, 2026-12-22: "I care about the ongoing cost of maintaining it"): no model call; one small request per computer
 * each time, however many threads are open; and a thread whose dropdown is closed looks at the store every 5 minutes (`healthAgain`).
 * What it read is handed back, so the caller's drawing does not read it again; undefined when it asked: the store has the newer one.
 */
export async function healthPass($: EngineInterface, ow: Ow, force = false): Promise<HealthKept | undefined> {
  try {
    const now = await $.clock.now()
    const kept = await storeGet<HealthKept>($, HEALTH_KEY, {})
    if (Number(kept.missingUntil) > now && !force) return kept
    // while something does not answer it is asked every minute, open or not: the line says when it is back
    const often = kept.misses || kept.fail || now - (Number(kept.openedAt) || 0) < HEALTH_OPEN_FOR_MS
    if (!force && now - (Number(kept.asked) || 0) < (often ? TEAM_OPEN_MS : TEAM_CLOSED_MS) - TEAM_SLACK_MS) return kept
    await patchStore<HealthKept>($, HEALTH_KEY, {}, t => {
      t.asked = now
      if (force) t.openedAt = now
    })
    const miss = async (fail: NonNullable<MmHealth['fail']>, sure = false): Promise<undefined> => {
      await patchStore<HealthKept>($, HEALTH_KEY, {}, t => {
        t.misses = (Number(t.misses) || 0) + 1
        if (sure || t.misses >= HEALTH_MISSES) t.fail = fail
        delete t.missingUntil
      })
      return undefined
    }
    const headers = await ow.headers()
    const asked = await within<{ status: number; text: string }>($, $.http.fetch(`${ow.ext}/system-health`, { headers })).catch(() => ({ ok: false as const }))
    if (!asked.ok) return await miss('unreachable')
    const r = asked.value
    if (r.status === 404 || r.status === 405) {
      await patchStore<HealthKept>($, HEALTH_KEY, {}, t => {
        t.missingUntil = now + PIN_REPORT_MISSING_MS
        delete t.fail
        delete t.misses
      })
      return
    }
    let body: unknown = null
    try {
      body = JSON.parse(r.text)
    } catch {
      // read as no answer below
    }
    // OW tried Supabase itself, for 5 seconds, so one such answer is enough
    if (r.status === 503 && (body as { code?: unknown } | null)?.code === 'database_down') return await miss('database', true)
    // the person's own sign-in, which the rest of the pane already says
    if (r.status === 401 || r.status === 403) return
    const read = r.status >= 200 && r.status < 300 ? healthFrom(body) : null
    if (!read) return await miss('ow')
    await patchStore<HealthKept>($, HEALTH_KEY, {}, t => {
      t.got = now
      t.read = read
      delete t.fail
      delete t.misses
      delete t.missingUntil
    })
  } catch {
    // the next tick asks again
  }
}
