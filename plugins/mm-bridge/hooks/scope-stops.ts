// (0.7.140) The new-scope stop: a pin on the thread of the person who logged the time, when their work on a client matches no
// quote line or a line has passed the hours the client was told, and how it reads.
//
// Rob, 2026-12-15 (approved "I agree with your recommendations"): "It's the team member who needs to be stopped ... If work
// matches no quote line, it's the team member who needs to be alerted. Work doesn't start until after the client has approved
// the new scope, right?" And, an earlier ruling still in force: time over an estimated line is ours, not an overage. So a line
// past its told size is a CHECK: still the quoted work (ours: carry on), or grown into new scope (stop and get the yes).
//
// The contract (control tower spec scope-stop-spec-2026-12-15.md, Part A for OW, Part B here): OW's hourly run
// `cron/scope-stops` keeps one ticket per member, project and target, with `details.scope_stop` on it, and decides alone whether
// it pins (`pins`) and since when (`pin_since`). OW's feed sends them as `tickets.scope_stops`: the viewer's own open stops
// (`mine: true`), and the open stops a teammate holds on a client the viewer owns (`mine: false`). This module reads those rows
// and words them; queue.ts folds them into the client's item:
//   PINS       mine, `pins === true`: a task of the viewer's on our own clock (never red, never late), due since `pin_since`,
//              so it pins at once. A `pin_since` newer than the one last seen pins again over the person's unpin.
//   ANSWERED   mine, `pins === false`: listed, never pinned, no task, no clock. It pins again only when OW says so.
//   OWNER      `mine === false`: listed on the owner's item, never pinned, no task, no clock.
// ⛔ ABSENT MEANS NOT KNOWN: a feed with no `tickets.scope_stops` key leaves every stop as the last feed that carried the key
//    left it (`keptStops`); `[]` is read, and none.
// ⛔ Nothing here goes to a client: the client hears only in a reply the person approves. Nothing here reads the store, the clock
//    or the network: register.tsx and queue.ts call it.

import { businessMsBetween } from './business-time'

const DAY = 24 * 60 * 60_000

// ---------------------------------------------------------------- what the feed gives

/** A row of the feed's `tickets.scope_stops` (OW `src/lib/ext/closeout-scope-stops.ts`, spec A3). */
export type FeedScopeStop = {
  ticket_id: string
  project_id: string
  project_name: string
  title?: string | null
  assignee_email?: string | null
  /** `pm_roster` display name, else the token's member name, else null. */
  assignee_name?: string | null
  owner_email?: string | null
  /** The viewer's own stop (assigned to them), or the owner's view of a teammate's. */
  mine?: boolean
  /** `details.scope_stop` as OW stores it (v 1): read defensively (`scopeStopsOf`). */
  scope_stop?: unknown
}

export type StopReason = 'no_line' | 'line_over'
/** How the person answered: a proposal's mode (`mm propose`), or that the extra time on the line is ours (`mm stop ours`). */
export type StopAnswer = 'needs_yes' | 'tell_and_go' | 'urgent' | 'ours'

/**
 * One stop as the bridge keeps it, on the client's item (`QueueItem.scopeStops`) and so in the sync record: every number
 * finite or null, never NaN, so it reads back the same from the store.
 */
export type ScopeStop = {
  ticketId: string
  projectId: string
  projectName: string
  /** OW's own title for the ticket (spec A6), for the client's task line. '' when it gave none. */
  title: string
  mine: boolean
  /** The assignee's address (lower case). */
  assignee: string
  /** The assignee as a sentence names them: their display name, else their address. */
  assigneeName: string
  reason: StopReason
  /** The assignee's hours the stop counts. */
  hours: number
  toldHours: number | null
  budgetHours: number | null
  loggedHours: number | null
  lineKey: string | null
  lineTitle: string | null
  /** The first business day counted, `YYYY-MM-DD`; null when OW gave none the bridge can read. */
  sinceDay: string | null
  pins: boolean
  /** When it began pinning (ms), for a stop that pins; null for one that does not. */
  pinSince: number | null
  answer: StopAnswer | null
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
const isUuid = (v: unknown): v is string => typeof v === 'string' && UUID.test(v)
const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const msOf = (v: unknown): number => (typeof v === 'string' && v !== '' ? Date.parse(v) : NaN)
/** Text kept to what may go into a thread's name, a sentence or a note for Claude: letters, digits, spaces and . , & ' ( ) / - (as queue.ts `cleanText`). */
const clean = (text: unknown, max: number): string => {
  const kept = (typeof text === 'string' ? text : '').normalize('NFC').replace(/[^\p{L}\p{N} .,&'()/-]/gu, ' ')
  return kept.replace(/ +/g, ' ').trim().slice(0, max).trim()
}
/** Text as given, control and format characters out, spaces folded, at most `max` characters. */
const plainText = (text: unknown, max: number): string =>
  [...(typeof text === 'string' ? text : '').normalize('NFC').replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, ' ').replace(/\s+/g, ' ').trim()].slice(0, max).join('').trim()
/** An address as the feed gave it, kept to what an address is made of, lower case. */
const addressOf = (v: unknown): string => (typeof v === 'string' ? v.trim().toLowerCase() : '').replace(/[^a-z0-9._%+@-]/g, '').slice(0, 120)
/** Hours as given: a finite number of at least 0, else null. */
const hoursOf = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null)
const LINE_KEY = /^L-[0-9A-Za-z]{4,32}$/
const DAY_TEXT = /^(\d{4})-(\d{2})-(\d{2})/

function answerOf(v: unknown): StopAnswer | null {
  if (!isObject(v)) return null
  if (v.kind === 'ours') return 'ours'
  if (v.kind === 'proposal' && (v.mode === 'needs_yes' || v.mode === 'tell_and_go' || v.mode === 'urgent')) return v.mode
  return null
}

/**
 * The stops of the feed the viewer should see, each checked again (a row an older OW sent, or a store edited by hand, is read as
 * data). Dropped: a row with no lower-case uuid for its ticket or project, no project name, no assignee, a `scope_stop` that is
 * not v 1, a reason this version does not know, no hours; a `line_over` stop with no line title (or key) or no told or logged
 * hours; a stop that pins with no time it began pinning (`pin_since`, else `updated_at`); one of the viewer's that does not pin
 * and gives no answer (OW pins every stop with none).
 * ⛔ `mine` only when `assignee_email` is the viewer, and a row whose assignee is not the viewer is the owner's view: it must
 * say `mine: false` and name the viewer as the client's owner. A row that says otherwise is dropped.
 */
export function scopeStopsOf(rows: unknown, viewer: string): ScopeStop[] {
  const me = addressOf(viewer)
  if (!Array.isArray(rows) || me === '') return []
  const out: ScopeStop[] = []
  const seen = new Set<string>()
  for (const row of rows as FeedScopeStop[]) {
    if (!isObject(row)) continue
    if (!isUuid(row.ticket_id) || !isUuid(row.project_id) || seen.has(row.ticket_id)) continue
    // the name as given, control characters out (as build-runs.ts `textOf`): queue.ts cleans it and takes the client's short
    // name from it (`Acme Roofing — Pat` reads `Acme Roofing`), which a name cleaned here would lose
    const projectName = plainText(row.project_name, 120)
    if (!clean(projectName, 120)) continue
    const s = row.scope_stop
    if (!isObject(s) || s.v !== 1) continue
    const assignee = addressOf(row.assignee_email ?? s.member_email)
    if (!assignee.includes('@')) continue
    const mine = assignee === me
    if (mine ? row.mine !== true : row.mine !== false) continue
    if (!mine && addressOf(row.owner_email ?? s.owner_email) !== me) continue
    const reason = s.reason === 'no_line' || s.reason === 'line_over' ? s.reason : null
    const hours = hoursOf(s.hours)
    if (!reason || hours === null) continue
    const lineKey = typeof s.line_key === 'string' && LINE_KEY.test(s.line_key) ? s.line_key : null
    const lineTitle = clean(s.line_title, 80) || lineKey
    const toldHours = hoursOf(s.told_hours)
    const loggedHours = hoursOf(s.logged_hours)
    if (reason === 'line_over' && (!lineTitle || toldHours === null || loggedHours === null)) continue
    const pins = s.pins === true
    const at = msOf(s.pin_since)
    const since = Number.isFinite(at) ? at : msOf(s.updated_at)
    if (pins && !Number.isFinite(since)) continue
    const answer = answerOf(s.answer)
    if (mine && !pins && !answer) continue
    const day = typeof s.since_day === 'string' ? DAY_TEXT.exec(s.since_day) : null
    seen.add(row.ticket_id)
    out.push({
      ticketId: row.ticket_id,
      projectId: row.project_id,
      projectName,
      title: clean(row.title, 120),
      mine,
      assignee,
      assigneeName: clean(row.assignee_name, 60) || assignee,
      reason,
      hours,
      toldHours: reason === 'line_over' ? toldHours : null,
      budgetHours: reason === 'line_over' ? hoursOf(s.budget_hours) : null,
      loggedHours: reason === 'line_over' ? loggedHours : null,
      lineKey: reason === 'line_over' ? lineKey : null,
      lineTitle: reason === 'line_over' ? lineTitle : null,
      sinceDay: day ? `${day[1]}-${day[2]}-${day[3]}` : null,
      pins,
      pinSince: pins ? since : null,
      answer,
    })
  }
  return out
}

/** Whether a stop pins the viewer: one of theirs that OW says pins. */
export const stopPins = (s: ScopeStop | null | undefined): s is ScopeStop & { pinSince: number } => s?.mine === true && s.pins === true && typeof s.pinSince === 'number'

/**
 * A client's stops as a sync record kept them (`QueueItem.scopeStops`), checked again: a record an older version stored, or a
 * store edited by hand, is read as data. Only what `scopeStopsOf` could have made.
 */
export function storedStops(v: unknown): ScopeStop[] {
  if (!Array.isArray(v)) return []
  return v.filter((s): s is ScopeStop => {
    if (!isObject(s) || !isUuid(s.ticketId) || !isUuid(s.projectId) || typeof s.projectName !== 'string' || !s.projectName) return false
    if (typeof s.mine !== 'boolean' || typeof s.assignee !== 'string' || typeof s.assigneeName !== 'string' || typeof s.title !== 'string') return false
    if ((s.reason !== 'no_line' && s.reason !== 'line_over') || hoursOf(s.hours) === null || typeof s.pins !== 'boolean') return false
    if (s.pins && !(typeof s.pinSince === 'number' && Number.isFinite(s.pinSince))) return false
    if (s.reason === 'line_over' && (typeof s.lineTitle !== 'string' || hoursOf(s.toldHours) === null || hoursOf(s.loggedHours) === null)) return false
    if (s.answer !== null && s.answer !== 'needs_yes' && s.answer !== 'tell_and_go' && s.answer !== 'urgent' && s.answer !== 'ours') return false
    return s.sinceDay === null || (typeof s.sinceDay === 'string' && DAY_TEXT.test(s.sinceDay))
  })
}

/**
 * The one stop that names a client and gives its sentence: the first of the viewer's that pins, else the first of theirs answered,
 * else the first the owner sees (the feed's order: project name, then ticket id). Null with none.
 */
export function namingStop(stops: readonly ScopeStop[] | undefined): ScopeStop | null {
  const all = stops ?? []
  return all.find(stopPins) ?? all.find(s => s.mine) ?? all.find(s => !s.mine) ?? null
}

/** When the client's stops count as new: the newest `pin_since` of the viewer's stops that pin. NaN with none. */
export function stopsFresh(stops: readonly ScopeStop[]): number {
  const at = stops.filter(stopPins).map(s => s.pinSince)
  return at.length ? Math.max(...at) : NaN
}

/** The stop the thread's `mm propose` answers: the first of the viewer's that pins, else the first of theirs. Null with none. */
export function proposeStop(stops: readonly ScopeStop[] | undefined): ScopeStop | null {
  const mine = (stops ?? []).filter(s => s.mine)
  return mine.find(stopPins) ?? mine[0] ?? null
}

// ---------------------------------------------------------------- absent means not known

/** The rows the last feed that carried the key gave, and when, for whom. */
export type KeptStops = { at: number; member: string; rows: unknown[] }
/** How long the last rows stand in for a feed with no `tickets.scope_stops` key: 24 business hours (as pace's, queue.ts PACE_KEPT_MS). */
export const STOPS_KEPT_MS = DAY

/**
 * ⛔ The rows the last feed gave, for a feed with no `tickets.scope_stops` key (a read OW could not make): every stop stays as it
 * was. Only the same member's, and only within STOPS_KEPT_MS business time; past it nothing is known of them. Null: nothing kept.
 */
export function keptStops(stored: unknown, member: string, now: number): unknown[] | null {
  if (!isObject(stored) || !Array.isArray(stored.rows) || typeof stored.at !== 'number' || !Number.isFinite(stored.at) || stored.at > now) return null
  if (typeof stored.member !== 'string' || addressOf(stored.member) === '' || addressOf(stored.member) !== addressOf(member)) return null
  if (businessMsBetween(stored.at, now) > STOPS_KEPT_MS) return null
  return stored.rows
}

// ---------------------------------------------------------------- how it reads

/** ⛔ The stop's mark (spec B2): its own, never red (late), never a build's. */
export const STOP_DOT = '🛑' as const
export type StopDot = typeof STOP_DOT

/** Hours as the contract says them: two decimals at most, trailing zeros dropped (8.1, 2, 0.75). */
export const stopHours = (n: number | null | undefined): string => String(Math.round(Math.max(0, Number(n) || 0) * 100) / 100)

/** A business day, `YYYY-MM-DD`, as the contract says it: `Tue Dec 15`. '' when it is not one. */
export function stopDay(day: string | null | undefined): string {
  const m = typeof day === 'string' ? DAY_TEXT.exec(day) : null
  if (!m) return ''
  const t = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  if (!Number.isFinite(t)) return ''
  const p = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric' }).formatToParts(new Date(t))
  const g = (k: Intl.DateTimeFormatPartTypes): string => p.find(x => x.type === k)?.value ?? ''
  return `${g('weekday')} ${g('month')} ${g('day')}`
}

/** A text cut to `n` characters (by code point), its end an ellipsis. */
const cut = (text: string, n: number): string => {
  const chars = [...text]
  if (chars.length <= n) return text
  return n <= 1 ? '…' : `${chars.slice(0, n - 1).join('').trimEnd()}…`
}
const len = (text: string): number => [...text].length
/** The fewest characters of a line title, and of a client's name, a name keeps when it is cut to fit. */
const LINE_KEEP = 12
const CLIENT_KEEP = 10

/** What a stop is about, after its kind: `8.1 h on no quote line`, or `{line_title} at {logged} of {told} h`. */
function tail(s: ScopeStop, line: string): string {
  return s.reason === 'no_line' ? `${stopHours(s.hours)} h on no quote line` : `${line} at ${stopHours(s.loggedHours)} of ${stopHours(s.toldHours)} h`
}

/** Who holds it, as the name says: `stop` (the viewer's, pinning), `stop answered` (theirs, answered), `{assignee_name}'s stop` (the owner's view). */
function kindWords(s: ScopeStop): string {
  if (!s.mine) return `${s.assigneeName}'s stop`
  return stopPins(s) ? 'stop' : 'stop answered'
}

/**
 * ⛔ (spec B2, B3, verbatim shapes) The thread's name and, the same words, the pane's row:
 *   `🛑 {client} · stop · {hours} h on no quote line`
 *   `🛑 {client} · stop · {line_title} at {logged} of {told} h`
 *   `🛑 {client} · stop answered · ...`, `🛑 {client} · {assignee_name}'s stop · ...`
 * Within `max` characters: the line title is cut first (to LINE_KEEP), then the client (to CLIENT_KEEP).
 */
export function stopTitle(s: ScopeStop, client: string, max: number): string {
  const make = (c: string, l: string): string => `${STOP_DOT} ${c} · ${kindWords(s)} · ${tail(s, l)}`
  let c = client
  let l = s.lineTitle ?? ''
  const over = (): number => len(make(c, l)) - max
  if (over() > 0 && s.reason === 'line_over') l = cut(l, Math.max(LINE_KEEP, len(l) - over()))
  if (over() > 0) c = cut(c, Math.max(CLIENT_KEEP, len(c) - over()))
  return make(c, l)
}

/** A stop's words after the client in its name (`stopTitle`), uncut: `stop · 8.1 h on no quote line`, for `statusOf`. */
export const stopWords = (s: ScopeStop): string => `${kindWords(s)} · ${tail(s, s.lineTitle ?? '')}`

/** (spec B3) What an answer says, in the sentence of a stop that no longer pins. */
export const STOP_ANSWER_WORDS: Readonly<Record<StopAnswer, string>> = {
  needs_yes: "waiting for the client's yes",
  tell_and_go: 'told the client, going ahead',
  urgent: 'urgent, going ahead',
  ours: 'still the quoted work',
}

/**
 * ⛔ (spec B2, B3, verbatim) The band's sentence in the client's thread: why it is pinned and what takes the pin off; for one that
 * does not pin, why no pin is needed.
 */
export function stopWhy(s: ScopeStop, client: string): string {
  if (!s.mine) return `No pin needed: ${s.assigneeName} holds this stop on ${client}; you see it as the client's owner.`
  if (!stopPins(s)) return `No pin needed: you answered this stop (${s.answer ? STOP_ANSWER_WORDS[s.answer] : STOP_ANSWER_WORDS.needs_yes}). It pins again if the work grows past what was asked.`
  if (s.reason === 'no_line') return `Pinned for you: ${stopHours(s.hours)} h of your work on ${client} matches no quote line. New scope waits for the client's yes: link it to a line (mm line), or record it (mm propose).`
  return `Pinned for you: "${s.lineTitle ?? ''}" is past the ${stopHours(s.toldHours)} h the client was told (${stopHours(s.loggedHours)} h now). If it is still the quoted work, record that (mm stop ours); if it grew, get the client's yes for the new part (mm propose).`
}

/** The line the pane lists among the client's tasks for a stop that pins: OW's own title for it, else the name's words. */
export function stopTaskTitle(s: ScopeStop): string {
  return s.title || `stop · ${tail(s, s.lineTitle ?? '')}`
}

/**
 * ⛔ (spec B2, verbatim) The one note for Claude, once per stop per session (register.tsx `stopNote`), through `$.session.append`:
 * never a model turn, never anything to a client. `client`, `name` and the line title come in cleaned for Claude. '' for a stop
 * that does not pin, or a `no_line` stop with no first day the bridge can read.
 */
export function stopNoteText(s: ScopeStop, client: string, name: string): string {
  if (!stopPins(s)) return ''
  if (s.reason === 'no_line') {
    const since = stopDay(s.sinceDay)
    if (!since) return ''
    return [
      `STOP, new scope: ${stopHours(s.hours)} h of ${name}'s work on ${client} since ${since} matches no quote line. Before more work on it, ask the person this one question, then act on the answer:`,
      '1. It belongs to a line on the quote: mm line <line_key>.',
      '2. New, about 2 h or less: tell the client in the next reply and go ahead. Record it: mm propose <title> -- <why> -- <N>h.',
      '3. New, more than 2 h: stop that part and ask the client for their yes first. Record it the same way; the reply asks.',
      '4. Urgent, costing the client money now: go ahead and tell them. Record it with "urgent" added.',
      'Nothing goes to the client from here: they hear only in a reply the person approves.',
    ].join('\n')
  }
  return [
    `STOP, past the told size: "${s.lineTitle ?? ''}" was told to the client as ${stopHours(s.toldHours)} h and has ${stopHours(s.loggedHours)} h on it, ${stopHours(s.hours)} h of it ${name}'s since it went past. Before more work on it, ask the person which it is:`,
    '1. Still the quoted work: the extra time is ours. Carry on and record it: mm stop ours -- <why>.',
    '2. It grew into something new: stop the new part and get the client\'s yes first. Record it: mm propose <title> -- <why> -- <N>h.',
    'Nothing goes to the client from here.',
  ].join('\n')
}

/** The key a stop's note goes by in a session: the ticket and when it began pinning, so a stop that pins again is noted again. */
export const stopNoteKey = (s: ScopeStop): string => `${s.ticketId}|${s.pinSince ?? ''}`

// ---------------------------------------------------------------- `mm stop ours`

/** (spec B4) The refusal OW gives a `no_line` stop answered as ours, word for word (spec A5): the bridge says it before asking. */
export const NO_LINE_NOT_OURS = 'A stop for work on no line is answered by linking the work to a line (mm line) or by recording the new scope (mm propose).'

/** `mm stop ours [<id8>] -- <why>`, split: the ticket's 8 hex digits when given, and why. Null when it is not `ours`. */
export function stopOursArgs(arg: string): { id8: string; why: string } | null {
  const m = /^ours(?:\s+([0-9a-f]{8}))?\s*(?:--\s*([\s\S]*))?$/i.exec(arg.trim())
  if (!m) return null
  return { id8: (m[1] ?? '').toLowerCase(), why: (m[2] ?? '').replace(/\s+/g, ' ').trim() }
}

/** The fewest and most characters `why` may have (spec A5). */
export const STOP_WHY_CHARS = { min: 10, max: 300 } as const

// (0.7.147) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.

/** (0.7.141, addendum B4a, verbatim) A stop as `mm stop ours` lists it: `{id8} "{line_title}"`, joined by `; `. */
export const stopList = (ss: readonly ScopeStop[]): string => ss.map(st => `${st.ticketId.slice(0, 8)} "${st.lineTitle ?? ''}"`).join('; ')

/**
 * ⛔ (0.7.141, addendum B4b, verbatim) What `mm propose` adds when it sent the stop's id: whether the stop is answered (OW's answer
 * carries `scope_stop`), or, when OW refused the id and the retry without it was stored (`untied`: OW's words), that it is not
 * tied. `untied` null: no stop was sent; '' a stop was sent and not refused. '' when there is nothing to add.
 */
export function stopAdds(text: string, client: string, untied: string | null): string {
  if (untied === null) return ''
  if (untied) return ` The proposal is recorded, but it is not tied to your stop on ${client}: ${untied}`
  try {
    const got = JSON.parse(text) as { scope_stop?: { pins?: unknown } | null } | null
    const pins = got?.scope_stop && typeof got.scope_stop === 'object' ? got.scope_stop.pins : undefined
    if (pins === false) return ` This also answers your stop on ${client}, so its pin is off.`
    if (pins === true) return ` It is tied to your stop on ${client}, which is still pinned.`
  } catch {
    // no answer to read: nothing to add
  }
  return ''
}
