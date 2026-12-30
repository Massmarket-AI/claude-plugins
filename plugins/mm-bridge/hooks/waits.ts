// ⛔ (0.7.155) A question that waits on the person, wherever its thread runs. Rob, 2026-12-22: "it doesn't really matter where the
// session is running from. If it needs the team member, it needs to be pinned on the device they're on. Even if it's running on MM Hell
// One, if it needs me, it should be showing as needing me in my side panel and pinning ... on my app here".
//
// Until 0.7.154 `mm waiting` was refused on the server and in a thread linked to no client, and what it recorded stayed in one computer's
// store. Now every such question also goes to OW (`/api/ext/thread-waits`, migration 472), under its person. The bridge that syncs the
// person's app reads them back and:
//   - pins the thread when it is in this app, a server thread included;
//   - hands the question to the client's thread here when the one that asked is not in this app (another Claude profile or computer);
//   - else says so in the band and the pane, and opens a thread here that carries it, or puts up its card when it cannot.
// ⛔ The question goes to OW under the person's own token and is read back with it alone. An OW without the route: 0.7.154's behaviour.
// Kept apart from register.tsx, which is near the size a hooks module may be.

import type { EngineInterface } from 'claude-code'
import { cleanName, cleanTitle, isAnswerType, isUuid } from './queue'
import type { AnswerType } from './queue'
import { CARD_SELF_STEP, THREAD_ID, TOP_LEVEL_STEP, capText, chipTitle, cutAsk, declaredIn, declaredOf, ownAsk, withOwn, withoutOwn } from './threads'
import type { Declared } from './threads'
import { AUTO_STARTS_PER_TICK, CARD_TAKEN_BACK, START_BACKGROUND, errorText, taskIdIn, textOf } from './register-pure'
import type { Last, Mcp } from './register-pure'
import { handOut, logAuto, patchStore, proposeCall, satelliteHere, storeGet, within } from './register-engine'
import { PROFILE_KEY, WAIT_STARTS_KEY as WAIT_STARTS, profileKeyOf } from './here'

/** What a call to OW needs from register.tsx: the API's address and the person's own headers. */
export type Ow = { ext: string; headers: () => Promise<Record<string, string>> }

/** One open question as OW keeps it. `at`: when the thread last asked it. */
export type OwWait = {
  id: string
  sid: string
  type: AnswerType
  ask: string
  at: number
  title: string
  server: boolean
  cli?: string
  machine?: string
  profile?: string
  projectId?: string
  /** The thread it was first asked in, when another holds it now. */
  from?: string
}

/** A question whose thread is not in this app, as the band, the pane and the bridge's own start use it (`Last.asks`). */
export type AwayAsk = {
  id: string
  sid: string
  type: AnswerType
  ask: string
  name: string
  where: 'profile' | 'computer' | 'server'
  projectId?: string
  cli?: string
  transcript?: string
  /** The client has something due too: its own start (`autoStart`) opens the thread, and the question follows it there. */
  feed?: true
}

const CLI = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/
/** The most OW lists at once: a list this long may leave one out, so a question missing from it proves nothing. */
export const LISTED_MAX = 50
/** OW lists no question older than 30 days: one near that age missing from the list proves nothing either. */
const LISTED_MS = 29 * 24 * 3_600_000
/** An OW without the route is asked again after this. */
const MISSING_MS = 3_600_000
/** The most questions one sync sends: the ones declared before 0.7.155, or while OW did not answer. */
const SEND_MAX = 5
export const WAIT_MS = 15_000

/** OW's answer to `GET /thread-waits`, or null when it is not one. A damaged row is left out. Pure. */
export function owWaitsOf(body: unknown): OwWait[] | null {
  const rows = (body as { waits?: unknown } | null)?.waits
  if (!Array.isArray(rows)) return null
  const out: OwWait[] = []
  for (const r of rows as Array<Record<string, unknown> | null>) {
    if (!r || typeof r !== 'object' || !isUuid(r.id as string) || typeof r.app_session_id !== 'string' || !THREAD_ID.test(r.app_session_id) || !isAnswerType(r.kind)) continue
    const ask = cutAsk(r.question)
    const at = Date.parse(String(r.updated_at ?? ''))
    if (!ask || !Number.isFinite(at)) continue
    out.push({
      id: r.id as string, sid: r.app_session_id, type: r.kind, ask, at, title: typeof r.title === 'string' ? r.title : '', server: r.on_server === true,
      ...(typeof r.cli_session_id === 'string' && CLI.test(r.cli_session_id) ? { cli: r.cli_session_id } : {}),
      ...(typeof r.machine_id === 'string' && r.machine_id ? { machine: r.machine_id } : {}),
      ...(typeof r.profile_key === 'string' && PROFILE_KEY.test(r.profile_key) ? { profile: r.profile_key } : {}),
      ...(typeof r.project_id === 'string' && isUuid(r.project_id) ? { projectId: r.project_id } : {}),
      ...(typeof r.moved_from === 'string' && THREAD_ID.test(r.moved_from) ? { from: r.moved_from } : {}),
    })
  }
  return out
}

/** The person's open questions, or null when OW did not give them (an OW from before, no answer, an error). `heard`: the whole answer, for the rest of what it lists (clicks.ts). Never throws. */
async function readWaits($: EngineInterface, ow: Ow, now: number, heard?: (body: unknown) => void): Promise<OwWait[] | null> {
  try {
    if (Number((await storeGet<{ until?: unknown } | null>($, 'mm.owWaitsMissing', null))?.until) > now) return null
    const r = await $.http.fetch(`${ow.ext}/thread-waits`, { headers: await ow.headers(), timeoutMs: WAIT_MS })
    if (r.status === 404 || r.status === 405) await $.store.set('mm.owWaitsMissing', { until: now + MISSING_MS })
    const body: unknown = r.ok ? JSON.parse(r.text) : null
    if (r.ok) heard?.(body)
    return owWaitsOf(body)
  } catch {
    return null
  }
}

/** One change of a question to OW: whether OW kept it and its id, or null when it did not answer. Never throws. */
export async function sendWait($: EngineInterface, ow: Ow, body: Record<string, unknown>): Promise<{ stored: boolean; id?: string } | null> {
  try {
    const now = await $.clock.now()
    if (Number((await storeGet<{ until?: unknown } | null>($, 'mm.owWaitsMissing', null))?.until) > now) return null
    const r = await $.http.fetch(`${ow.ext}/thread-waits`, { method: 'POST', headers: { ...(await ow.headers()), 'Content-Type': 'application/json' }, body: JSON.stringify(body), timeoutMs: WAIT_MS })
    if (r.status === 404 || r.status === 405) await $.store.set('mm.owWaitsMissing', { until: now + MISSING_MS })
    if (!r.ok) return null
    const said = JSON.parse(r.text) as { ok?: unknown; stored?: unknown; id?: unknown } | null
    return said?.ok === true ? { stored: said.stored === true, ...(typeof said.id === 'string' && isUuid(said.id) ? { id: said.id } : {}) } : null
  } catch {
    return null
  }
}

/** Which session and where: what `open` and `move` say of the thread that holds the question. */
async function placeOf($: EngineInterface): Promise<Record<string, unknown>> {
  const server = await satelliteHere($)
  const cli = String((await $.env.get('CLAUDE_CODE_SESSION_ID')) ?? '')
  const profile = await profileKeyOf($)
  return { ...(server ? { on_server: true } : {}), ...(CLI.test(cli) ? { cli_session_id: cli } : {}), ...(profile ? { profile_key: profile } : {}) }
}

/** This thread's question to OW; its id there, or undefined when OW did not keep it (the next sync sends it again). */
export async function openWait($: EngineInterface, ow: Ow, sid: string, d: Pick<Declared, 'type' | 'ask'>, o: { projectId?: string | undefined; title?: string | undefined } = {}): Promise<string | undefined> {
  await forgetClear($, sid)
  const said = await sendWait($, ow, {
    action: 'open', app_session_id: sid, kind: d.type, question: d.ask,
    ...(o.projectId && isUuid(o.projectId) ? { project_id: o.projectId } : {}), ...(o.title ? { title: capText(cleanTitle(o.title), 160) } : {}), ...(await placeOf($)),
  })
  return said?.stored ? said.id : undefined
}

/**
 * The questions this computer said are over, by thread: sent to OW until it answers (`done`), and kept a while after, so a sync that
 * read OW's list a moment before the answer never pins the thread for it again.
 */
type Cleared = { how: 'answered' | 'cleared' | 'archived'; at: number; done?: true }
const CLEARS = 'mm.waitClears'
const DONE_KEEP_MS = 10 * 60_000

/** A thread's question is over: OW is told now, and again at each sync until it answers. Never throws. */
export async function clearWait($: EngineInterface, ow: Ow, sid: string, how: Cleared['how']): Promise<void> {
  try {
    const at = await $.clock.now()
    await patchStore<Record<string, Cleared>>($, CLEARS, {}, all => {
      all[sid] = { how, at }
    })
    await sendClear($, ow, sid, { how, at })
  } catch {
    // the next sync
  }
}

async function sendClear($: EngineInterface, ow: Ow, sid: string, c: Cleared): Promise<void> {
  if (!(await sendWait($, ow, { action: 'clear', app_session_id: sid, how: c.how }))) return
  await patchStore<Record<string, Cleared>>($, CLEARS, {}, all => {
    if (all[sid]?.at !== c.at) return false
    all[sid] = { ...c, done: true }
  })
}

/** A new question in the thread: what was over there before says nothing about it. */
async function forgetClear($: EngineInterface, sid: string): Promise<void> {
  const all = await storeGet<Record<string, Cleared>>($, CLEARS, {}).catch(() => ({}))
  if (!Object.hasOwn(all, sid)) return
  await patchStore<Record<string, Cleared>>($, CLEARS, {}, fresh => {
    if (!Object.hasOwn(fresh, sid)) return false
    delete fresh[sid]
  }).catch(() => {})
}

/**
 * ⛔ (0.7.190) How a thread's last step that needs a click is over in OW. One OW never had as the thread's question (no `ow`) goes as `archived`:
 * the other words also end a question first asked in this thread, in the newer thread that took it over, and that one is still open.
 */
export const endedHow = (d: Declared | undefined): 'cleared' | 'archived' => (d?.ow ? 'cleared' : 'archived')

/** The clears OW has not answered yet, sent again; the threads whose question is over, whatever OW's list still says. Never throws. */
export async function flushClears($: EngineInterface, ow: Ow): Promise<Set<string>> {
  const all = await storeGet<Record<string, Cleared>>($, CLEARS, {}).catch(() => ({}) as Record<string, Cleared>)
  const now = await $.clock.now()
  const old = Object.entries(all).filter(([, c]) => !c || typeof c !== 'object' || now - Number(c.at) > (c.done ? DONE_KEEP_MS : LISTED_MS))
  if (old.length) {
    await patchStore<Record<string, Cleared>>($, CLEARS, {}, fresh => {
      for (const [sid, c] of old) if (fresh[sid]?.at === c?.at) delete fresh[sid]
    }).catch(() => {})
  }
  const stand = Object.entries(all).filter(e => !old.includes(e))
  for (const [sid, c] of stand.filter(([, c]) => !c.done).slice(0, SEND_MAX)) await sendClear($, ow, sid, c).catch(() => {})
  return new Set(stand.map(([sid]) => sid))
}

/**
 * The app's id of a thread on a server, from its own environment: the app's session tools are across the connection there and may not
 * answer. '' anywhere else, and when the app gave none.
 */
export async function serverSelf($: EngineInterface): Promise<string> {
  if (!(await satelliteHere($))) return ''
  const id = String((await $.env.get('CLAUDE_CODE_HOST_SESSION_ID')) ?? '').trim()
  return THREAD_ID.test(id) ? id : ''
}

/**
 * ⛔ At the start of a sync: this computer's declarations (`declared`, changed in place) against the person's questions in OW. One OW
 * holds no more (answered or cleared somewhere else), or holds for another thread now (`move`), goes from here; one OW never got is
 * sent. Answers OW's list, or null when it could not be read: then nothing here changes. Never throws.
 * (0.7.190) `heard` is given OW's whole answer first and says which threads have no question left by it (clicks.ts, `endSteps`): OW is told.
 * ⛔ Of a thread with steps, OW is given its own question, and a step only where it has none. A step stays whatever these rows say: it goes
 * with its own answer alone. And while another thread has its own question (`from`), OW is given nothing in its place.
 */
export async function matchWaits($: EngineInterface, ow: Ow, declared: Record<string, Declared>, now: number, of: (sid: string) => { projectId?: string | undefined; title?: string | undefined }, heard?: (body: unknown) => string[]): Promise<OwWait[] | null> {
  const over = await flushClears($, ow)
  const done: Array<[string, Cleared['how']]> = []
  const read = await readWaits($, ow, now, body => {
    const was = { ...declared }
    for (const sid of heard?.(body) ?? []) {
      over.add(sid)
      done.push([sid, endedHow(was[sid])])
    }
  })
  for (const [sid, how] of done) await clearWait($, ow, sid, how)
  if (!read) return null
  const rows = read.filter(r => !over.has(r.sid))
  let sent = 0
  for (const [sid, all] of Object.entries(declared)) {
    const own = ownAsk(all)
    const d = own ?? all
    // (0.7.168) answered, its send still going out: never a new question to OW
    if (d.answered !== undefined && !d.ow) continue
    if (d.ow) {
      const row = rows.find(r => r.id === d.ow)
      if (own && (row ? row.sid !== sid : read.length < LISTED_MAX && now - d.at < LISTED_MS)) ownOver(declared, sid)
      continue
    }
    // ⛔ (0.7.190) its own question waits in the thread that took it over, and a step sent from here would close it there as replaced
    if (!own && read.some(r => r.from === sid)) continue
    if (sent >= SEND_MAX) continue
    sent++
    const said = await sendWait($, ow, { action: 'open', app_session_id: sid, kind: d.type, question: d.ask, ...(await sentAs($, of(sid))) })
    if (said?.stored && said.id) declared[sid] = own ? withOwn(all, { ...own, ow: said.id }) : { ...all, ow: said.id }
  }
  return rows
}

/** The thread's own question is over, or another's: its record goes, less the steps it has. */
function ownOver(all: Record<string, Declared>, sid: string): void {
  const left = withoutOwn(all[sid])
  if (left) all[sid] = left
  else delete all[sid]
}

async function sentAs($: EngineInterface, o: { projectId?: string | undefined; title?: string | undefined }): Promise<Record<string, unknown>> {
  const profile = await profileKeyOf($)
  return { ...(o.projectId && isUuid(o.projectId) ? { project_id: o.projectId } : {}), ...(o.title ? { title: capText(cleanTitle(o.title), 160) } : {}), ...(profile ? { profile_key: profile } : {}) }
}

// ---------------------------------------------------------------- a question whose thread is not in this app

const WHERE: Readonly<Record<AwayAsk['where'], string>> = { profile: 'in another Claude profile', computer: 'on another computer', server: 'on the server, in another Claude profile' }
export const whereWords = (w: AwayAsk['where']): string => WHERE[w]

/** The band's line for the questions whose threads are not in this app. '' for none. */
export function asksNote(asks: readonly AwayAsk[]): string {
  if (!asks.length) return ''
  const first = asks[0] as AwayAsk
  const more = asks.length > 1 ? ` (+${asks.length - 1} more)` : ''
  return `Not pinned here: "${first.name}" waits on your answer ${whereWords(first.where)}${more}. Its card or thread here brings it over.`
}

/** What the client's own thread here is told, on the person's next prompt in it, of a question it took over. */
export function tookOverText(w: Pick<AwayAsk, 'sid' | 'ask' | 'name' | 'where' | 'transcript' | 'cli'>): string {
  return `This thread took over a question from an earlier thread of the same client ("${cleanTitle(w.name)}", ${w.sid}, ${whereWords(w.where)}). It asked the person: "${w.ask}" Their message may be the answer. ${readFirst(w)}`
}

function readFirst(w: Pick<AwayAsk, 'where' | 'transcript' | 'cli'>): string {
  if (w.transcript) return `Read the last part of its transcript on this computer first, ${w.transcript} (only its last 200 lines or so, never the whole file).`
  if (w.where === 'server' && w.cli) return `Its transcript is the file ${w.cli}.jsonl under ~/.claude/projects on the server (mm-hel1): read its last 200 lines or so there if you can reach it.`
  return 'Its transcript is not on this computer, so go by the question and by what the records of the work say.'
}

/** The marker a thread that carries a question opens with, after the client's when it has one. */
export const WAIT_MARKER = /^(?:\[mm-link [0-9a-f-]{36}\]\s*)?\[mm-wait ([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}) (send|money|only-you|risk)\]/

/** The question a thread opened with (`waitKickoff`), read back from its prompt, or null. Pure. */
export function waitOfKickoff(prompt: string): { id: string; type: AnswerType; ask: string; client: boolean } | null {
  const m = WAIT_MARKER.exec(prompt)
  const ask = cutAsk(/ It asked: "([\s\S]*)"$/.exec(prompt.split('\n\n')[0] ?? '')?.[1])
  return m && ask ? { id: m[1] as string, type: m[2] as AnswerType, ask, client: prompt.startsWith('[mm-link ') } : null
}

/** What a thread that opened with a question is told when the question was answered or cleared before it opened. */
export const WAIT_OVER = '[mm-bridge] That question is already closed: the person answered it, or the thread that asked took it back. Tell the person so in one line, do nothing else, and end your turn.'

/** The prompt of the thread that brings a question here: it shows the person the question and waits. */
export function waitKickoff(w: AwayAsk): string {
  return [
    `${w.projectId ? `[mm-link ${w.projectId}] ` : ''}[mm-wait ${w.id} ${w.type}] Another thread of mine, "${cleanTitle(w.name)}" (${w.sid}, ${whereWords(w.where)}), stopped on a question for me, and this thread brings it to the app I am using now. It asked: "${w.ask}"`,
    w.projectId ? TOP_LEVEL_STEP : CARD_SELF_STEP,
    `${readFirst(w)}${w.projectId ? " Load the client's project skill too." : ''}`,
    'On this turn only show me, in a few lines: what that thread was doing, its question in full, and what you recommend. Send nothing and change nothing until I answer here. My answer is for that work: carry it on from this thread, and leave the other one alone.',
  ].join('\n\n')
}

/** What the bridge did about each question whose thread is not in this app, by its id. */
export type WaitStart = { at: number; by: string; sid?: string; card?: string; why?: string }
/** A start and a card that both failed are tried again after this. */
export const AGAIN_MS = 3_600_000
export const KEEP_MS = 30 * 24 * 3_600_000

export function waitStartsOf(v: unknown): Record<string, WaitStart> {
  const out: Record<string, WaitStart> = {}
  if (!v || typeof v !== 'object' || Array.isArray(v)) return out
  for (const [id, r] of Object.entries(v as Record<string, Partial<WaitStart> | null>)) {
    if (!isUuid(id) || !r || typeof r !== 'object' || typeof r.at !== 'number') continue
    out[id] = {
      at: r.at, by: typeof r.by === 'string' ? r.by : '', ...(typeof r.sid === 'string' && THREAD_ID.test(r.sid) ? { sid: r.sid } : {}),
      ...(typeof r.card === 'string' && r.card ? { card: r.card } : {}), ...(typeof r.why === 'string' ? { why: r.why } : {}),
    }
  }
  return out
}

/**
 * The threads on this computer that took a question over, oldest first, by its id. ⛔ Kept across a profile switch: with the switch back,
 * the thread that had the question there takes it again, and no other is opened for it (every switch opened one more).
 */
type Held = { at: number; sids: string[] }
const HELD = 'mm.waitHeld'
const HELD_MAX = 6

function heldOf(v: unknown): Record<string, Held> {
  const out: Record<string, Held> = {}
  if (!v || typeof v !== 'object' || Array.isArray(v)) return out
  for (const [id, r] of Object.entries(v as Record<string, Partial<Held> | null>)) {
    if (isUuid(id) && r && typeof r === 'object' && typeof r.at === 'number' && Array.isArray(r.sids)) out[id] = { at: r.at, sids: r.sids.filter(s => typeof s === 'string' && THREAD_ID.test(s)) }
  }
  return out
}

/**
 * The question is this thread's now: on record here, and in OW under this thread. False when it is over (answered or cleared
 * meanwhile); null when OW did not answer, and then it is on record here only with `anyway` (the next sync sends it again).
 */
export async function takeWait($: EngineInterface, ow: Ow, id: string, sid: string, now: number, o: { type: AnswerType; ask: string; loose?: boolean; via?: string; anyway?: boolean; own?: boolean }): Promise<boolean | null> {
  await forgetClear($, sid)
  const said = await sendWait($, ow, { action: 'move', id, app_session_id: sid, ...(o.own ? await placeOf($) : await sentAs($, {})) })
  if (said && !said.stored) return false
  if (said || o.anyway) await patchStore<Record<string, Held>>($, HELD, {}, fresh => {
    const was = heldOf(fresh)[id]?.sids ?? []
    if (was.at(-1) === sid) return false
    for (const [k, v] of Object.entries(fresh)) if (!(now - Number(v?.at) < KEEP_MS)) delete fresh[k]
    fresh[id] = { at: now, sids: [...was.filter(s => s !== sid), sid].slice(-HELD_MAX) }
  }).catch(() => {})
  if (said || o.anyway) {
    const d: Declared = { type: o.type, ask: o.ask, at: now, ...(said?.stored ? { ow: id } : {}), ...(o.loose ? { loose: true as const } : {}), ...(o.via ? { via: o.via } : {}) }
    await patchStore<Record<string, Declared>>($, 'mm.waiting', {}, fresh => {
      fresh[sid] = withOwn(declaredIn(fresh, sid), declaredIn({ [sid]: d }, sid) ?? d)
    })
  }
  return said ? true : null
}

/** Where a question's thread is, as the sync found it. `gone`: the app here has no such thread. `unknown`: not looked at this time. */
export type AskPlace = 'here' | 'archived' | 'gone' | 'elsewhere' | 'unknown'

/**
 * ⛔ Each of the person's open questions, by where its thread is (`place`):
 *   here        a server thread's is pinned from OW's word (`fromOw`); another's goes on this computer's record (`adopt`), so the
 *               person's answer there ends it;
 *   archived    it is over;
 *   elsewhere   the client's own thread here takes it over (`takeWait`), and is told so on the person's next prompt; else the thread in
 *               this app that had it before (asked it, or took it over) has it back; else it is one of
 *               `asks`: the band and the pane say it, and `bringAsks` brings it here.
 * ⛔ Nothing is brought to a computer the person is not on (`personHere`). `declared` loses a question that moved. Never throws.
 */
export async function placeAsks(
  $: EngineInterface,
  o: {
    ow: Ow
    rows: readonly OwWait[]
    declared: Record<string, Declared>
    now: number
    /** This computer's id and this session's profile, '' when not known. */
    machine: string
    profile: string
    personHere: () => Promise<boolean>
    place: (sid: string) => AskPlace
    /** The client a thread here is linked to, or undefined (no client's thread). */
    clientOf: (sid: string) => string | undefined
    /** A question's client as this computer knows it: its name, its thread here ('unknown': not looked at), whether its own start opens one. */
    client: (projectId: string) => { name: string; holder?: string | undefined; starts: boolean; /** (0.7.177) Its thread is on the person's server: no thread here takes the question back or over. */ onServer?: true } | undefined
    said: (sid: string) => { transcript?: string | undefined; title?: string | undefined }
  },
): Promise<{ fromOw: Record<string, Declared>; adopt: Record<string, Declared>; asks: AwayAsk[] }> {
  const fromOw: Record<string, Declared> = {}
  const adopt: Record<string, Declared> = {}
  const asks: AwayAsk[] = []
  let here: boolean | undefined
  let held: Record<string, Held> | undefined
  for (const w of o.rows) {
    const at = o.place(w.sid)
    const had = Object.hasOwn(o.declared, w.sid)
    if (at === 'here') {
      if (had) continue
      const d: Declared = { type: w.type, ask: w.ask, at: w.at, ow: w.id, ...(o.clientOf(w.sid) ? {} : { loose: true as const }) }
      ;(w.server ? fromOw : adopt)[w.sid] = d
      continue
    }
    const ours = w.machine !== undefined && w.machine === o.machine && w.profile !== undefined && w.profile === o.profile
    if (at === 'archived' || (at === 'gone' && ours)) {
      delete o.declared[w.sid]
      await clearWait($, o.ow, w.sid, 'archived')
      continue
    }
    if (at === 'unknown') continue
    here ??= await o.personHere()
    if (!here) continue
    const c = w.projectId ? o.client(w.projectId) : undefined
    if (c?.holder === 'unknown') continue
    const said = o.said(w.sid)
    const ask: AwayAsk = {
      id: w.id, sid: w.sid, type: w.type, ask: w.ask, name: askName(c?.name, w.title || said.title || ''),
      where: w.server ? 'server' : w.machine !== undefined && o.machine && w.machine !== o.machine ? 'computer' : 'profile',
      ...(c && w.projectId ? { projectId: w.projectId } : {}), ...(w.cli ? { cli: w.cli } : {}), ...(said.transcript ? { transcript: said.transcript } : {}),
    }
    const holder = c?.holder
    const free = (sid: string): boolean => ![o.declared, fromOw, adopt].some(m => Object.hasOwn(m, sid))
    held ??= heldOf(await storeGet<unknown>($, HELD, {}).catch(() => ({})))
    const carried = held[w.id]?.sids ?? []
    const back = holder || c?.onServer ? undefined : [...carried].reverse().concat(w.from ?? []).find(sid => sid !== w.sid && o.place(sid) === 'here' && free(sid))
    if (back) {
      const loose = o.clientOf(back) === undefined
      const took = await takeWait($, o.ow, w.id, back, o.now, { type: w.type, ask: w.ask, loose })
      if (took !== null) ownOver(o.declared, w.sid)
      if (took) {
        fromOw[back] = { type: w.type, ask: w.ask, at: o.now, ow: w.id, ...(loose ? { loose: true as const } : {}) }
        await logAuto($, `the question of ${w.sid} (${whereWords(ask.where)}) is back in the thread here that had it, ${back}`)
      }
      continue
    }
    if (holder && free(holder)) {
      const via = tookOverText(ask)
      const took = await takeWait($, o.ow, w.id, holder, o.now, { type: w.type, ask: w.ask, via })
      if (took !== null) ownOver(o.declared, w.sid)
      if (took) {
        fromOw[holder] = { type: w.type, ask: w.ask, at: o.now, ow: w.id, via }
        await logAuto($, `the question of ${w.sid} (${whereWords(ask.where)}) went to its client's thread here, ${holder}`)
      }
      continue
    }
    asks.push({ ...ask, ...(holder || c?.starts ? { feed: true as const } : {}) })
  }
  return { fromOw, adopt, asks }
}

/** The questions `placeAsks` found here with nothing on this computer's record, put on it, less any answered meanwhile. Never throws. */
export async function adoptWaits($: EngineInterface, adopt: Readonly<Record<string, Declared>>): Promise<void> {
  if (!Object.keys(adopt).length) return
  const over = await storeGet<Record<string, Cleared>>($, CLEARS, {}).catch(() => ({}) as Record<string, Cleared>)
  await patchStore<Record<string, Declared>>($, 'mm.waiting', {}, fresh => {
    let changed = false
    for (const [sid, d] of Object.entries(adopt)) {
      if (Object.hasOwn(fresh, sid) || Object.hasOwn(over, sid)) continue
      fresh[sid] = declaredOf({ [sid]: d })[sid] ?? d
      changed = true
    }
    return changed
  }).catch(() => {})
}

/**
 * ⛔ The questions whose threads are not in this app, brought here by the thread that syncs, right after its sync: a thread that opens
 * with the question, pinned, or its card when no thread could be started. At most AUTO_STARTS_PER_TICK starts a sync, and one start or
 * card per question. A question whose client has something due is left to that client's own start (`AwayAsk.feed`). Never throws.
 */
export async function bringAsks(
  $: EngineInterface,
  o: { ow: Ow; me: string; asks: readonly AwayAsk[]; now: number; tools: { start: boolean; spawn: boolean }; mayStart: boolean; room: number; cwd: string; host: string | null; /** A thread that opened on the server is linked here (its bridge there cannot). */ onServer: (sid: string, prompt: string) => Promise<void> },
): Promise<void> {
  try {
    const had = waitStartsOf(await $.store.get(WAIT_STARTS))
    const put = async (id: string, r: WaitStart): Promise<void> => {
      await patchStore<Record<string, WaitStart>>($, WAIT_STARTS, {}, fresh => {
        for (const [k, v] of Object.entries(fresh)) if (!v || typeof v !== 'object' || !(o.now - Number(v.at) < KEEP_MS)) delete fresh[k]
        fresh[id] = r
      })
    }
    let room = Math.min(o.room, AUTO_STARTS_PER_TICK)
    for (const w of o.asks) {
      if (w.feed) continue
      const was = had[w.id]
      const loose = !w.projectId
      if (was?.sid && was.sid !== w.sid) {
        // started, and OW still holds the question under the old thread: the move did not reach it
        await takeWait($, o.ow, w.id, was.sid, o.now, { type: w.type, ask: w.ask, loose, anyway: true })
        continue
      }
      // (one brought here before whose thread is not in this app any more is brought again)
      if (was && (was.card || o.now - was.at < AGAIN_MS)) continue
      const prompt = waitKickoff(w)
      // a client's: on record as a kickoff handed out, so the client's link follows its marker from the thread it had (`handedFor`)
      const hand = async (): Promise<void> => {
        if (w.projectId) await handOut($, { projectId: w.projectId, signature: `wait:${w.id}`, prompt, threadId: o.me, at: o.now })
      }
      const title = chipTitle(`${w.name}: waits on you`)
      const start = o.mayStart && o.tools.start && room > 0
      if (start) room--
      const there = w.where === 'server' && o.host ? { target: 'ssh', host: o.host } : o.cwd ? { cwd: o.cwd } : {}
      const made = await openHere($, {
        me: o.me, now: o.now, tools: o.tools, start, title, prompt, tldr: `It asked: "${w.ask}"`, there, hand, put: r => put(w.id, r),
        why: !o.mayStart ? 'starts are off or paused here' : start ? '' : 'no room on this computer now',
      })
      if (made.sid) {
        if ('target' in there) await o.onServer(made.sid, prompt)
        await takeWait($, o.ow, w.id, made.sid, o.now, { type: w.type, ask: w.ask, loose, anyway: true })
        await logAuto($, `the question of ${w.sid} (${whereWords(w.where)}) is here now: started ${made.sid}`)
      } else if (made.why) await logAuto($, `the question of ${w.sid} (${whereWords(w.where)}): ${made.why}; ${made.card ? 'its card is up here' : 'no card either, tried again in an hour'}`)
    }
  } catch {
    // the next sync
  }
}

/**
 * ⛔ One thread opened here by the bridge for something that waits elsewhere (a question, or a click: clicks.ts), or its card when none
 * could be started. `sid`: started. `why` with no `sid`: the app refused, or `start` was false, and `card` is its card when one is up.
 * Nothing at all: the app has not answered yet (the thread may still open, and what opens takes the work by its marker), or this session
 * can do neither. ⛔ On record (`put`) before it is started: a start the app answers late is never made twice.
 */
export async function openHere(
  $: EngineInterface,
  o: { me: string; now: number; tools: { start: boolean; spawn: boolean }; start: boolean; why: string; title: string; prompt: string; tldr: string; there: Record<string, unknown>; hand: () => Promise<void>; put: (r: WaitStart) => Promise<void> },
): Promise<{ sid?: string; card?: string; why?: string }> {
  let why = o.why
  if (o.start) {
    await o.put({ at: o.now, by: o.me, why: 'starting' })
    await o.hand()
    try {
      const r = await within($, $.mcp.call('ccd_session', 'start_session', { initiation: 'user_asked', title: o.title, prompt: o.prompt, context: 'fresh', background: START_BACKGROUND, use_worktree: false, wake_when_done: false, ...o.there }) as Promise<Mcp>)
      const sid = r.ok && !r.value.isError ? /\bsession_id:\s*(local_[A-Za-z0-9_-]{4,60})/.exec(textOf(r.value))?.[1] : undefined
      if (sid) {
        await o.put({ at: o.now, by: o.me, sid })
        return { sid }
      }
      // ⛔ no answer yet: the thread may still open and takes the question by its marker, so no card this hour
      if (!r.ok) return {}
      why = r.value.isError ? `the app refused the start (${textOf(r.value).slice(0, 200)})` : 'the app gave no thread id'
      if (!r.value.isError) return {}
    } catch (err) {
      why = `the app refused the start (${errorText(err).slice(0, 200)})`
    }
  }
  if (!o.tools.start && !o.tools.spawn) return {}
  await o.hand()
  const card = await within($, proposeCall($, o.tools, { title: o.title, tldr: o.tldr, prompt: o.prompt, background: START_BACKGROUND })).catch(() => ({ ok: false }) as const)
  const task = card.ok && !card.value.isError ? taskIdIn(textOf(card.value)) : ''
  if (task) noAskCard.delete(o.me)
  await o.put({ at: o.now, by: o.me, ...(task ? { card: task } : {}), why: why.slice(0, 300) })
  return { ...(task ? { card: task } : {}), why }
}

/** The threads this session knows to hold no card for a question: they read nothing more until they put one up (store-traffic.test.ts). */
const noAskCard = new Set<string>()

/** This thread's own cards for questions that no longer need one (answered, or in this app now), withdrawn. Never throws. */
export async function dropAskCards($: EngineInterface, me: string): Promise<void> {
  try {
    if (noAskCard.has(me)) return
    const held = Object.entries(waitStartsOf(await $.store.get(WAIT_STARTS))).filter(([, r]) => r.card && r.by === me)
    if (!held.length) return void noAskCard.add(me)
    const last = await storeGet<Last | null>($, 'mm.last', null)
    const open = [...(last?.asks ?? []).map(w => w.id), ...(last?.clicks ?? [])]
    const mine = held.filter(([id]) => !open.includes(id))
    for (const [id, r] of mine) {
      const said = await within($, $.mcp.call('ccd_session', 'dismiss_task', { task_id: r.card }) as Promise<Mcp>)
      if (!said.ok) continue
      if (CARD_TAKEN_BACK.test(textOf(said.value))) await logAuto($, `the card for question ${id.slice(0, 8)} is withdrawn: nothing waits there now`)
      await patchStore<Record<string, WaitStart>>($, WAIT_STARTS, {}, fresh => {
        if (!Object.hasOwn(fresh, id)) return false
        delete fresh[id]
      })
    }
  } catch {
    // the next tick
  }
}

/** The name a question's thread goes by: its client's, else its own title. */
export const askName = (client: string | undefined, title: string): string => cleanName(client ?? '') || cleanTitle(title) || 'a thread'
