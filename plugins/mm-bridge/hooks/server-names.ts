// (0.7.172) The names of a person's threads that run on a server on their own, with Remote Control on and no desktop app.
//
// Rob, 2026-12-25: "Yes, clocks" (live clocks in the names of the server threads). Then 2026-12-26: "the exact same fonts, labels, and
// everything that we have on my machine". The bridge on a computer names threads through the desktop app's session tools; a thread
// on a server has no app, so nothing named it. Two halves, both here:
//
//   which name   `serverName`: the name the bridge on the person's computer gives that client's thread, from the same feed at the
//                same time, by the same functions (`titleFor`, `threadTitle`, `pinTitle`, `checkingTitle`, `clearedTitle`). A job on the
//                server (control tower, skills/profile-switch/server-clocks.mjs) imports this file from the newest installed
//                bridge every few minutes, so a change to the bridge's words changes the server's names with nothing else to edit.
//                server-names.test.ts holds the two to the same name for each kind of item.
//   giving it    `giveServerName`: the job writes each thread's name to a file of that thread's; the bridge in the thread reads its
//                own file once a minute and, while the thread is idle, renames it with Claude Code's own /rename. Nothing is typed,
//                the model is not called, a half-written prompt stays, and the row the rename leaves in the chat is emptied.
//
// ⛔ No file, no name: on a computer with no server threads this does nothing at all. It sends nothing and pins nothing.

import type { EngineInterface } from 'claude-code'
import { raiseMoment } from './build-runs'
import { INTERNAL_PROJECTS, buildLists, checkingTitle, cleanName, clearedTitle, fastState, internalProjects, keptPace, mailLookbackHours, ownerPrivateProjects, pinTitle, pinsFor, threadTitle, titleFor } from './queue'
import type { Feed, QueueItem } from './queue'
import { keptStops } from './scope-stops'
import type { FeedScopeStop } from './scope-stops'

// ---------------------------------------------------------------- which name

/** What one read leaves for the next: the pace and stop rows OW could not give it that time (`keepPace`, `keepStops`). */
export type ServerMemory = { pace?: { at: number; rows: unknown }; stops?: { at: number; member: string; rows: unknown } }
export type ServerRead = { feed: Feed; memory: ServerMemory }

/** The feed's path under `/api/ext`, as `fetchFeed` asks for it. */
export const serverFeedPath = (now: number): string => `/closeout?mail_hours=${mailLookbackHours(now)}`

/**
 * What OW answered, made ready as `fetchFeed` makes it (the morning raise, the pace and the stops kept over a read that lacks
 * them). ⛔ null for anything that is not a feed: a failed read is never "nobody needs you", so no name is changed for it.
 */
export function readServerFeed(raw: unknown, now: number, was: ServerMemory = {}): ServerRead | null {
  if (!raw || typeof raw !== 'object' || !('tickets' in raw || 'mail' in raw)) return null
  const feed = { ...(raw as Feed) }
  const memory: ServerMemory = { ...was }
  const raised = raiseMoment(now)
  if (Number.isFinite(raised)) feed.build_raise_at = raised
  if (Array.isArray(feed.pace)) memory.pace = { at: now, rows: feed.pace }
  else {
    const kept = keptPace(was.pace, now)
    if (kept) feed.pace = kept
  }
  const member = typeof feed.member === 'string' ? feed.member : ''
  if (member) {
    const t = feed.tickets && typeof feed.tickets === 'object' ? feed.tickets : null
    if (t && Array.isArray(t.scope_stops)) memory.stops = { at: now, member, rows: t.scope_stops }
    else {
      const kept = keptStops(was.stops, member, now)
      if (kept) feed.tickets = { ...(t ?? {}), scope_stops: kept as FeedScopeStop[] }
    }
  }
  return { feed, memory }
}

/** The name a listed client's thread has, by the list it is on: as the sync in register.tsx gives it. */
function listedName(list: 'queue' | 'teammate' | 'checking', it: QueueItem, now: number): string | null {
  if (list === 'checking') {
    const fast = fastState(it, now)
    return fast ? checkingTitle(it.client, fast.at, now) : null
  }
  if (pinsFor(it, now)) return pinTitle(it, now)
  return list === 'teammate' ? titleFor(it, now) : threadTitle(it, now)
}

/** The projects a server thread is never named for: Massmarket's own, and the owner's private ones. */
export function neverNamed(feed: Feed): Set<string> {
  return new Set([...INTERNAL_PROJECTS, ...internalProjects(feed), ...ownerPrivateProjects(feed).map(p => p.projectId)])
}

/** A name, the client it is for, and whether it says the client is clear. */
export type ServerName = { title: string; projectId: string; client: string; clear?: true }

/** ⛔ Longer than any name the bridge makes; a file with more is not a name. */
export const SERVER_NAME_MAX = 200

/**
 * ⛔ (0.7.187) A name with the thread's other clients beside the one it leads with: `🔵 2h until call · Acme Roofing + Cedar Dental ·
 * prep`, the form a shared thread's own title has. Right after the first client, so a narrow list still shows them. Those that do
 * not fit SERVER_NAME_MAX are counted. Pure.
 */
export function withOthers(title: string, lead: string, others: readonly string[]): string {
  if (!others.length) return title
  const at = lead ? title.indexOf(lead) : -1
  const end = at < 0 ? title.length : at + lead.length
  const put = (n: number): string => `${title.slice(0, end)} + ${[...others.slice(0, n), ...(n < others.length ? [`${others.length - n} more`] : [])].join(' + ')}${title.slice(end)}`
  let n = others.length
  while (n > 0 && [...put(n)].length > SERVER_NAME_MAX) n--
  return put(n)
}

/**
 * The name of a server thread that works on these clients: the one due first (the lists' own order), what is the person's before what
 * a teammate has. ⛔ (0.7.187) One that needs the person now (`pinsFor`, less one whose reply is being checked: what pins the thread)
 * goes before one that does not, and every other one that does is named beside it. Before, a shared thread named one client: on
 * 2026-12-28 a booked call named it for a day, and the other client's ready reply package was in no name. With nothing listed, `was` (the client this thread was last named for) gives the tick, as on the computer;
 * a thread that was never named, or is named clear already, keeps the name it has: null.
 */
export function serverName(feed: Feed, now: number, projectIds: readonly string[], was: Pick<ServerName, 'projectId' | 'client' | 'clear'> | null = null): ServerName | null {
  const never = neverNamed(feed)
  // ⛔ one private or internal project among them, and the thread is left alone: its other client's name would say what it is
  if (!projectIds.length || projectIds.some(id => never.has(id))) return null
  const lists = buildLists(feed, now)
  const checking = new Set(lists.checking.map(it => it.projectId))
  const needing = (['queue', 'teammate'] as const)
    .flatMap(list => lists[list].map(it => ({ list, it })))
    .filter(({ it }, i, all) => !it.internal && projectIds.includes(it.projectId) && !checking.has(it.projectId) && pinsFor(it, now) && all.findIndex(x => x.it.projectId === it.projectId) === i)
  const [first, ...rest] = needing
  const lead = first ? listedName(first.list, first.it, now) : null
  if (first && lead) return { title: withOthers(lead, first.it.client, rest.map(x => x.it.client)), projectId: first.it.projectId, client: first.it.client }
  for (const list of ['queue', 'teammate', 'checking'] as const) {
    for (const it of lists[list]) {
      if (it.internal || !projectIds.includes(it.projectId)) continue
      const title = listedName(list, it, now)
      if (title) return { title, projectId: it.projectId, client: it.client }
    }
  }
  if (!was || was.clear || !projectIds.includes(was.projectId)) return null
  const client = cleanName(was.client)
  return client ? { title: clearedTitle(client, now), projectId: was.projectId, client, clear: true } : null
}

// ---------------------------------------------------------------- giving it

/** Under the home folder: one file for each server thread, named by its Claude Code session id, holding its name. */
export const SERVER_NAMES_DIR = '.massmarket-server-lanes/names'
/** How often a server thread reads its own name. */
export const SERVER_NAME_MS = 60_000
/** And the first time after it opens, or takes a new version of the bridge. */
export const SERVER_NAME_FIRST_MS = 5_000

const SESSION_ID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/
/** ⛔ How often one name is tried: each rename leaves the model a hidden line, so a name that does not take is let go. The next may. */
export const SERVER_NAME_TRIES = 3
/** How long a rename's row may take to reach the chat after the command has ended. */
const ROW_WAIT_MS = 1_000
/**
 * This thread's part: whether it is at work, whether a rename is under way, the name last asked for (whose row in the chat is
 * emptied) and how often, and the last name whose row came: how a rename is known to have taken, as `$.command.run` answers no text.
 */
const here = { working: false, giving: false, asked: '', tries: 0, took: '', ended: 0 }

/**
 * A turn of the main conversation began or ended: a rename asked for in the middle of one would wait in its queue, so none is.
 * ⛔ Told by `turn.start` and `turn.complete`, never by `session.state`: an app older than that event refuses the whole bridge.
 */
export const noteServerWork = (working: boolean, at = 0): void => {
  here.working = working
  if (at > 0) here.ended = at
}
/** (0.7.173) No turn runs, and none ended in the last `ms`: when what is new for the client may go in (server-news.ts). */
export const serverThreadIdle = (now: number, ms: number): boolean => !here.working && !here.giving && now - here.ended >= ms

/** One line, as a name is: null for an empty, long or many-lined file. */
export function nameIn(text: unknown): string | null {
  const t = typeof text === 'string' ? text.trim() : ''
  return t && !/[\u0000-\u001f\u007f]/.test(t) && [...t].length <= SERVER_NAME_MAX ? t : null
}

/** Reads this thread's name and gives it when it is not the one it has. Says what it did; never throws. */
export async function giveServerName($: EngineInterface): Promise<'none' | 'same' | 'working' | 'given' | 'failed'> {
  if (here.giving) return 'working'
  here.giving = true
  try {
    const id = String((await $.session.id()) ?? '')
    const home = String((await $.env.get('HOME')) ?? '')
    if (!SESSION_ID.test(id) || !home) return 'none'
    const file = `${home}/${SERVER_NAMES_DIR}/${id}`
    const want = nameIn(await $.fs.read(file).catch(() => ''))
    if (!want) return 'none'
    if (want === nameIn(await $.fs.read(`${file}.given`).catch(() => ''))) return 'same'
    if (here.working) return 'working'
    if (here.asked !== want) Object.assign(here, { asked: want, tries: 0, took: '' })
    if (here.tries >= SERVER_NAME_TRIES) return 'failed'
    here.tries++
    await $.command.run({ command: 'rename', args: want })
    if (here.took !== want) await new Promise<void>(done => void $.clock.after(ROW_WAIT_MS, () => done()))
    // ⛔ no row, no rename: not written as given, so it is tried again a minute later
    if (here.took !== want) return 'failed'
    await $.fs.write(`${file}.given`, `${want}\n`)
    return 'given'
  } catch {
    return 'failed'
  } finally {
    here.giving = false
  }
}

const RENAMED = /^<local-command-stdout>Session renamed to: ([\s\S]*)<\/local-command-stdout>$/
/** The chat row of a rename this file asked for, emptied: a clock that moves every hour is no news. null for any other row. */
export function quietRow(text: string): string | null {
  const m = RENAMED.exec(text)
  if (!m || here.asked === '' || m[1] !== here.asked) return null
  here.took = here.asked
  return '<local-command-stdout></local-command-stdout>'
}
