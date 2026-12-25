// ⛔ (0.7.170) A "Yes, do it" on the HQ dashboard opens a pinned thread here. Rob, 2026-12-25: "When I hit "Yes, do it" on the dashboard,
// it should pin a thread here for the person that clicked "Yes, do it" in their app to pick up the work on the suggestions page."
//
// OW's drafts pulse, which the syncing thread asks for once a minute anyway, says how many of the person's own yeses still wait
// (`hq_yes`); with none, nothing more is asked. Each is claimed in OW first (`POST /api/ext/hq-yes`, one atomic write), so of two
// computers one gets it. ⛔ One thread or one card for a yes, never both and never two:
//   - what this computer does is on record (`mm.hqYes`) before it does it, and is told to OW until OW has it;
//   - the app went away in the middle: the thread is looked for by its `[mm-hq <id>]` before another is opened;
//   - the card goes up only once the app said no to the start, or none was asked for.
// Kept apart from register.tsx, which is near the size a hooks module may be.

import type { EngineInterface } from 'claude-code'
import { isUuid } from './queue'
import { CARD_SELF_STEP, THREAD_ID } from './threads'
import { AUTO_STARTS_PER_TICK, errorText, taskIdIn, textOf } from './register-pure'
import type { Mcp } from './register-pure'
import { logAuto, mcpJson, mcpJsonWithin, patchStore, proposeCall, within } from './register-engine'
import type { Ow } from './waits'

export const HQ_YES_KEY = 'mm.hqYes'
/** After neither a thread nor a card came of one, this computer leaves it alone for this long. */
export const HQ_YES_AGAIN_MS = 3_600_000
const KEEP_MS = 30 * 24 * 3_600_000

/** One yes as OW hands it over with its claim. */
export type YesItem = { id: string; claim: string; title: string; tldr: string; prompt: string }
/** What this computer did about one. `sid`: its thread. `card`: its Start card. `told`: OW has it. `again`: not before then. */
export type YesDone = { at: number; claim: string; sid?: string; card?: string; told?: true; again?: number; why?: string }

/** What register.tsx looks up before a pass: which of the app's tools this thread has, and where a thread may start. */
export type YesPlace = { tools: { start: boolean; spawn: boolean }; /** '' when one may start here, else why not. */ no: string; cwd: string; host?: string | undefined }

const BACKGROUND = 'Opened by the Massmarket bridge (mm-bridge) for one item the person said yes to on the Massmarket HQ dashboard. The brief is complete on its own.'
/** ⛔ The thread takes itself to the top level first (a detach drops the pin) and then pins itself: so does one opened from the card. */
export const YES_PIN_STEP = 'Then call mcp__ccd_sidebar__set_pinned with "self", true: the person who said yes gets this thread pinned.'
/** The steps go in after the first paragraph: before the work, and the thread still opens by saying what it is. */
export const yesPrompt = (i: YesItem): string => {
  const [first, ...rest] = i.prompt.split('\n\n')
  return [first, CARD_SELF_STEP, YES_PIN_STEP, ...rest].join('\n\n')
}

/** How many yeses wait, from the pulse's answer. */
export const yesCount = (body: unknown): number => {
  const n = (body as { hq_yes?: unknown } | null)?.hq_yes
  return typeof n === 'number' && Number.isInteger(n) && n > 0 ? n : 0
}

export function yesItem(v: unknown): YesItem | null {
  const i = (v ?? {}) as Record<string, unknown>
  const s = (k: string, max: number): string => (typeof i[k] === 'string' ? (i[k] as string).trim().slice(0, max) : '')
  const item = { id: s('id', 36).toLowerCase(), claim: s('claim', 36), title: s('title', 80), tldr: s('tldr', 500), prompt: s('prompt', 20_000) }
  return isUuid(item.id) && isUuid(item.claim) && item.title && item.prompt.includes(`[mm-hq ${item.id}]`) ? item : null
}

export function yesDone(v: unknown): Record<string, YesDone> {
  const out: Record<string, YesDone> = {}
  if (!v || typeof v !== 'object' || Array.isArray(v)) return out
  for (const [id, r] of Object.entries(v as Record<string, Partial<YesDone> | null>)) if (isUuid(id) && r && typeof r === 'object' && typeof r.at === 'number' && typeof r.claim === 'string') out[id] = r as YesDone
  return out
}

/** The starts this process waits on the app for: left alone until the app answers. */
const flying = new Set<string>()
let busy = false

/** Every yes that waits, up to AUTO_STARTS_PER_TICK new ones a pass. Never throws. */
export async function yesPass($: EngineInterface, ow: Ow, place: () => Promise<YesPlace | null>): Promise<void> {
  if (busy) return
  busy = true
  try {
    for (const [id, r] of Object.entries(yesDone(await $.store.get(HQ_YES_KEY)))) if (!r.told && (r.sid || r.card)) await tell($, ow, id, r)
    for (let n = 0; n < AUTO_STARTS_PER_TICK; n++) {
      // (looked up for each: the one before may have taken the last room)
      const p = await place()
      if (!p || !(p.tools.start || p.tools.spawn)) return
      const now = await $.clock.now()
      const kept = yesDone(await $.store.get(HQ_YES_KEY))
      const skip = [...flying, ...Object.keys(kept).filter(id => Number(kept[id]?.again) > now)]
      const r = await post($, ow, { action: 'claim', skip })
      const item = r?.status === 200 ? yesItem(r.body.item) : null
      if (!item) return
      await openYes($, ow, p, item, kept[item.id], now)
    }
  } catch (err) {
    await logAuto($, `HQ yes: ${errorText(err).slice(0, 200)}; tried again in a minute`).catch(() => {})
  } finally {
    busy = false
  }
}

async function post($: EngineInterface, ow: Ow, body: Record<string, unknown>): Promise<{ status: number; body: Record<string, unknown> } | null> {
  try {
    const headers = { ...(await ow.headers()), 'content-type': 'application/json' }
    const r = await within($, $.http.fetch(`${ow.ext}/hq-yes`, { method: 'POST', headers, body: JSON.stringify(body) }))
    return r.ok ? { status: r.value.status, body: (JSON.parse(r.value.text) ?? {}) as Record<string, unknown> } : null
  } catch {
    return null
  }
}

async function put($: EngineInterface, id: string, r: YesDone): Promise<void> {
  await patchStore<Record<string, YesDone>>($, HQ_YES_KEY, {}, fresh => {
    for (const [k, v] of Object.entries(fresh)) if (!v || !(r.at - Number(v.at) < KEEP_MS)) delete fresh[k]
    fresh[id] = r
  })
}

/** OW is told what came of it. 409: another computer has it by now, and there is nothing left to say. No answer: told again on the next pass. */
async function tell($: EngineInterface, ow: Ow, id: string, r: YesDone): Promise<void> {
  const said = await post($, ow, r.sid ? { action: 'opened', id, claim: r.claim, session_id: r.sid } : { action: 'card', id, claim: r.claim })
  if (said?.status === 200 || said?.status === 409) await put($, id, { ...r, told: true })
}

/** The thread that opened with this yes, null when there is none, undefined when the app could not say. */
async function findYes($: EngineInterface, id: string): Promise<string | null | undefined> {
  const mark = `[mm-hq ${id}]`
  try {
    const hits = await mcpJsonWithin($, 'ccd_session_mgmt', 'search_session_transcripts', { query: mark, limit: 5, include_archived: true })
    if (typeof hits === 'string') return /^\s*No matching sessions/i.test(hits) ? null : undefined
    if (!Array.isArray(hits)) return undefined
    const hit = hits.find(h => typeof h?.sessionId === 'string' && THREAD_ID.test(h.sessionId) && String(h.snippet ?? '').includes(mark))
    return hit ? (hit.sessionId as string) : null
  } catch {
    return undefined
  }
}

async function openYes($: EngineInterface, ow: Ow, p: YesPlace, item: YesItem, had: YesDone | undefined, now: number): Promise<void> {
  const { id, claim } = item
  const opened = async (sid: string, how: string): Promise<void> => {
    const r: YesDone = { at: now, claim, sid }
    await put($, id, r)
    await within($, mcpJson($, 'ccd_sidebar', 'set_pinned', { session_id: sid, pinned: true })).catch(err => logAuto($, `HQ yes ${id.slice(0, 8)}: ${sid} was not pinned (${errorText(err).slice(0, 200)}); it pins itself on its first turn`))
    await tell($, ow, id, r)
    await logAuto($, `HQ yes ${id.slice(0, 8)} "${item.title}": ${how} ${sid}`)
  }
  // this computer opened it, or put its card up, and OW never heard
  if (had?.sid || had?.card) {
    const r: YesDone = { ...had, claim }
    delete r.told
    await put($, id, r)
    return tell($, ow, id, r)
  }
  // it asked the app for the thread and then went away
  if (had && !had.again) {
    const sid = await findYes($, id)
    if (sid) return opened(sid, 'found')
    // not known: the claim runs out, and the app is asked again then
    if (sid === undefined) return
  }
  if (p.no || !p.tools.start) return cardYes($, ow, p, item, p.no || 'this session cannot start a thread', now)
  await put($, id, { at: now, claim })
  flying.add(id)
  const ended = async (r: Mcp): Promise<void> => {
    const sid = r.isError ? undefined : /\bsession_id:\s*(local_[A-Za-z0-9_-]{4,60})/.exec(textOf(r))?.[1]
    if (sid) return opened(sid, 'started')
    // (started, and the app gave no id: it is looked for by its mark once the claim has run out)
    if (r.isError) await cardYes($, ow, p, item, `the app refused the start (${textOf(r).slice(0, 200)})`, now)
  }
  const failed = (err: unknown): Promise<void> => cardYes($, ow, p, item, `the app refused the start (${errorText(err).slice(0, 200)})`, now)
  const where = p.host ? { target: 'ssh', host: p.host } : p.cwd ? { cwd: p.cwd } : {}
  let call: Promise<void>
  try {
    call = ($.mcp.call('ccd_session', 'start_session', { initiation: 'user_asked', title: item.title, prompt: yesPrompt(item), context: 'fresh', background: BACKGROUND, use_worktree: false, wake_when_done: false, ...where }) as Promise<Mcp>).then(ended, failed)
  } catch (err) {
    call = failed(err)
  }
  // ⛔ an app that is slow to answer may still open it: no card and no second start until it has said which
  await within($, call.catch(() => {}).finally(() => flying.delete(id)))
}

/** Its Start card, once no thread will open. ⛔ On record before the app is asked: a card that may be up is never followed by a thread. */
async function cardYes($: EngineInterface, ow: Ow, p: YesPlace, item: YesItem, why: string, now: number): Promise<void> {
  const { id, claim } = item
  const r: YesDone = { at: now, claim, card: 'asked', why: why.slice(0, 300) }
  await put($, id, r)
  let refused = ''
  try {
    const card = await within($, proposeCall($, p.tools, { title: item.title, tldr: item.tldr, prompt: yesPrompt(item), background: BACKGROUND }))
    if (card.ok && card.value.isError) refused = textOf(card.value)
    else if (card.ok) r.card = taskIdIn(textOf(card.value)) || 'asked'
  } catch (err) {
    refused = errorText(err) || 'refused'
  }
  if (refused) {
    await put($, id, { at: now, claim, again: now + HQ_YES_AGAIN_MS, why: `${r.why}; no card either (${refused.slice(0, 200)})` })
    await post($, ow, { action: 'release', id, claim })
  } else {
    await put($, id, r)
    await tell($, ow, id, r)
  }
  await logAuto($, `HQ yes ${id.slice(0, 8)} "${item.title}": ${why}; ${refused ? 'no card either, tried again in an hour' : 'its Start card is up instead'}`)
}
