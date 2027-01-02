/**
 * ⛔ (0.7.145, token fix 6; Rob approved fixes 2–7 of the 12-15 token audit on 12-15, confirmed 12-16: "Fixes 2–7 go ahead as
 * sent") Internal items go straight to the department thread that owns them, and a department thread is woken by itself at most
 * once an hour.
 *
 * The audit: "Stop waking big hub and department threads for notes they only pass along ... Wakes from notes and side sessions
 * were about 23% of main-thread usage." Until 0.7.145 every item of the internal-ops project (INTERNAL_OPS, "Massmarket AI")
 * reached its one linked thread, "Massmarket · Sales and outreach", which forwarded most of them to "Massmarket · Team, IT and
 * security" or "Massmarket · Client delivery systems" with SendMessage: two wakes for one item.
 *
 * What decides an item's department is its OWN OW FIELDS, never its words (massmarket-internal-ops, "Department threads"):
 *   - a ticket the feed marks `seat_failure` (a failure on one of our own LinkedIn seats)        → Sales and outreach
 *   - a row whose `department` field names a department of the table, exactly                    → that department
 *   - a ticket whose `subkind` is `skill_proposals_held` (teammates' skill changes held for Rob) → Team, IT and security
 *   - an ask whose Discord channel (`channel_name`) is #mmai-it-support                           → Team, IT and security
 *   - anything else                                                                               → Sales and outreach
 * An item routed to a department whose thread is not found (none, or more than one) stays with Sales and outreach, as before.
 *
 * ⛔ (0.7.160; Rob, 2026-12-22, as the dialer thread relayed it: "everything said in the meeting needs to be added to the
 * appropriate project table and routed to the right person in the right thread") Three things more:
 *   - The queue takes the self-funnel project's tickets too (SELF_FUNNEL, our own marketing and sales): Sales and outreach's when
 *     no field names another department. Its dated tickets stay on its own item, as before.
 *   - A row whose `lane` names a lane of LANES goes to that lane's own thread (`laneThreads`), when exactly one is there; else
 *     to its department, as above. A seat failure never does. Until 0.7.160 a dialer ticket could get no further than Sales.
 *   - Sales and outreach is given the tickets that name it by itself too, in its own part, once per ticket. 0.7.151 stopped every
 *     update of that thread for its queue alone, because the queue's order and wording woke it three times in 50 minutes
 *     (2026-12-19). So for every part here, only a ticket its thread was never given is news from the queue (`isNews`): never a
 *     new order, a new wording, or one that left the top of the list and came back. The tickets stay on its row as well.
 *
 * Where it is done: the sync (`reconcile`) splits the feed once it has the app's list of threads (`splitFeed`). What Sales and
 * outreach is given, its row, its pins and its name are built from the feed without the routed rows; each department's part is
 * built, as its own item, from those rows alone, and kept on the sync record (`Last.depts`). The update by itself (`autoUpdates`)
 * then sends each part (`departmentUpdates`), at most once per DEPT_BATCH_MS for each department thread: an update that comes
 * due waits DEPT_BATCH_MS from the first one still waiting, and then goes with everything waiting by then. A pressed Update on
 * the Massmarket AI row (or a typed /mm update) sends every part that has something new at once.
 *
 * ⛔ What this never does: send to a client or a teammate (the messages go into the person's own department threads), pin,
 * unpin, rename, archive or link a thread (the message carries `[mm-bridge]`, never an `[mm-link]` marker, so no thread is
 * linked to the internal project by it), or run on a satellite or an idle computer (`autoUpdates` returns before it there).
 * Client threads are untouched: only INTERNAL_OPS rows and the self-funnel's queued tickets are ever routed, and a thread linked
 * to a client is never a lane's.
 */
import { INTERNAL_OPS, SELF_FUNNEL, buildLists, queuedOf } from './queue'
import type { Feed, FeedAsk, FeedQueueTicket, FeedTicket, Lists, QueueItem } from './queue'
import { kickoffText, signatureOf } from './threads'
import type { AppThread } from './threads'

/** The department threads of massmarket-internal-ops's table, by their sidebar section's name. */
export const DEPARTMENTS = ['Sales and outreach', 'Client delivery systems', 'Team, IT and security', 'Claude Build kit'] as const
export type Department = (typeof DEPARTMENTS)[number]
/**
 * (0.7.150) What a department's thread has also been titled. Team, IT and security's was renamed "Massmarket · Team, IT, security
 * and server" on 12-17, was no longer found, and its items went to Sales and outreach again.
 */
export const DEPARTMENT_ALIASES: Partial<Record<Department, readonly string[]>> = { 'Team, IT and security': ['Team, IT, security and server'] }
/** Where an item whose owner its fields do not settle goes: the thread the bridge links to INTERNAL_OPS, as before 0.7.145. */
export const DEFAULT_DEPARTMENT: Department = 'Sales and outreach'
/** At most one update by itself into a department thread in this long. */
export const DEPT_BATCH_MS = 60 * 60_000
/** How long a thread's claim on a department's send holds (another running thread then may claim it). */
export const DEPT_CLAIM_MS = 2 * 60_000
/** The Discord channel whose asks are Team, IT and security's (the department table: "#mmai-it-support asks"). */
export const IT_SUPPORT_CHANNEL = 'mmai-it-support'
/** OW's `details.subkind` of the one rolling ticket of teammates' skill changes held for Rob (skill-contributions). */
export const HELD_SKILLS_SUBKIND = 'skill_proposals_held'

/**
 * (0.7.160) The lanes that may have a thread of their own, by OW's `lane` (the control tower's scripts/lib/internal-lanes.mjs):
 * the department each is in, and what its thread's title begins with. The lanes that are a whole department (`sales`,
 * `client_delivery`, `team_it`, `claude_build`) are not here: their tickets go by department.
 */
export const LANES = {
  dialer: { name: 'Dialer', dept: 'Sales and outreach', titles: ['Dialer'] },
  linkedin: { name: 'LinkedIn', dept: 'Sales and outreach', titles: ['LinkedIn'] },
  cold_email: { name: 'Cold email', dept: 'Sales and outreach', titles: ['Cold email'] },
  ads: { name: 'Ads', dept: 'Sales and outreach', titles: ['Ads'] },
  marketplaces: { name: 'Marketplaces', dept: 'Sales and outreach', titles: ['Marketplaces', 'Outbound channels'] },
  highlevel_builds: { name: 'HighLevel builds', dept: 'Client delivery systems', titles: ['HighLevel builds'] },
} as const satisfies Record<string, { name: string; dept: Department; titles: readonly string[] }>
export type Lane = keyof typeof LANES
/** Where a routed row goes: a department's thread, or a lane's own. */
export type Route = Department | `lane:${Lane}`

/** Each department's thread found in the app's list (never Sales and outreach's: `routeSync`), and (0.7.160) each lane's. */
export type DeptThreads = Partial<Record<Route, string>>
/** A department's part as the sync record keeps it: the department, (0.7.160) the lane when it is a lane's, its thread, and its items as one item. */
export type DeptPart = { dept: Department; lane?: Lane; sid: string; item: QueueItem }
/**
 * What each thread was last given (`mm.deptSent`, by route): its signature and when, what waits since when, and a claim.
 * (0.7.160) `core`: the signature without the queue; `ids`: the queued tickets it was given, the last GIVEN_MAX. `sig` keeps the
 * queue in, as before 0.7.160: an older bridge still running on this computer reads it.
 */
export type DeptSent = { sid?: string; sig?: string; core?: string; ids?: string[]; at?: number; since?: number; claim?: number; by?: string }
/** How many queued tickets a thread was given are remembered: the ones listed now (at most QUEUE_PART_MAX) always among them. */
const GIVEN_MAX = 200

export const routeOf = (p: Pick<DeptPart, 'dept' | 'lane'>): Route => (p.lane ? `lane:${p.lane}` : p.dept)
/** What a part's thread is called in its message and in the notice log. */
const routeName = (p: Pick<DeptPart, 'dept' | 'lane'>): string => (p.lane ? `${LANES[p.lane].name}, ${p.dept}` : p.dept)

const norm = (s: unknown): string =>
  typeof s === 'string'
    ? s
        .toLowerCase()
        .replace(/&/g, ' and ')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim()
    : ''

/** The department a field names, exactly (case, punctuation and `&` aside), by its name or an alias, or null. */
export function departmentNamed(v: unknown): Department | null {
  const n = norm(v)
  return n ? (DEPARTMENTS.find(d => [d, ...(DEPARTMENT_ALIASES[d] ?? [])].some(x => norm(x) === n)) ?? null) : null
}

const field = (row: unknown, key: string): unknown => (row && typeof row === 'object' ? (row as Record<string, unknown>)[key] : undefined)

/** (0.7.160) The lane with a thread of its own that a row's `lane` names, or null. ⛔ Never for a seat failure: Sales and outreach's. */
export function laneOf(row: unknown): Lane | null {
  const n = norm(field(row, 'lane'))
  if (!n || field(row, 'seat_failure') === true) return null
  return (Object.keys(LANES) as Lane[]).find(l => norm(l) === n) ?? null
}

/** A ticket's department by its fields (see the top of this file); null: not an internal-ops ticket, nor (0.7.160) a self-funnel one: never routed. */
export function ticketDepartment(row: FeedTicket | FeedQueueTicket): Department | null {
  if (!row || (row.project_id !== INTERNAL_OPS && row.project_id !== SELF_FUNNEL)) return null
  if (field(row, 'seat_failure') === true) return DEFAULT_DEPARTMENT
  const named = departmentNamed(field(row, 'department'))
  if (named) return named
  if (field(row, 'subkind') === HELD_SKILLS_SUBKIND) return 'Team, IT and security'
  return DEFAULT_DEPARTMENT
}

/** An ask's department by its fields; null: not an internal-ops ask, never routed. */
export function askDepartment(a: FeedAsk): Department | null {
  if (!a || a.project_id !== INTERNAL_OPS) return null
  const named = departmentNamed(field(a, 'department'))
  if (named) return named
  const channel = typeof a.channel_name === 'string' ? a.channel_name.trim().replace(/^#/, '').toLowerCase() : ''
  if (channel === IT_SUPPORT_CHANNEL) return 'Team, IT and security'
  return DEFAULT_DEPARTMENT
}

const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const anyOf = (names: readonly string[]): string => names.map(x => escape(x.toLowerCase())).join('|')

/** The one top-level thread (no parent, or detached from it), not archived, whose title fits once any mark before it is off; none, or two: undefined. */
function onlyThread(all: readonly AppThread[], re: RegExp): string | undefined {
  const found = all.filter(s => s && !s.isArchived && (!s.parentSessionId || s.detached === true) && re.test((s.title ?? '').replace(/^[^A-Za-z0-9]+/, '').toLowerCase()))
  return found.length === 1 ? found[0]?.sessionId : undefined
}

/**
 * The department threads in the app's list: top-level (no parent, or detached from it), not archived, whose title (after any
 * mark the bridge puts first) begins `Massmarket · <department>` (or an alias of it), followed by nothing, a space or ` · ` (the bridge may have
 * renamed it `… · Massmarket AI · …`). Exactly one thread for a department, or the department has none here.
 */
export function departmentThreads(live: Iterable<AppThread>): DeptThreads {
  const out: DeptThreads = {}
  const all = [...live]
  for (const dept of DEPARTMENTS) {
    if (dept === DEFAULT_DEPARTMENT) continue
    const sid = onlyThread(all, new RegExp(`^massmarket\\s*·\\s*(?:${anyOf([dept, ...(DEPARTMENT_ALIASES[dept] ?? [])])})(?=$|\\s)`))
    if (sid) out[dept] = sid
  }
  return out
}

/**
 * (0.7.160) The lanes' own threads in the app's list: found as a department's is, by a title that begins with the lane's
 * (`Dialer`, `Dialer: Ryan's list`, `Massmarket · Dialer`), the title ending there or going on after a `:` or a ` · `. ⛔ Never a
 * thread linked to a client (`mm.links`), or to the internal project: that one is Sales and outreach's. Nor one marked for a
 * client (`mm.marked`, by thread): a client's second thread is linked to nothing, and "Ads: <client>" is not the ads lane's.
 */
export function laneThreads(live: Iterable<AppThread>, links: Readonly<Record<string, string>> = {}, marked: Readonly<Record<string, string>> = {}): DeptThreads {
  const out: DeptThreads = {}
  const taken = new Set(Object.entries(links).flatMap(([pid, sid]) => (pid === SELF_FUNNEL ? [] : [sid])))
  const ours = (pid: string | undefined): boolean => pid === undefined || pid === SELF_FUNNEL || pid === INTERNAL_OPS
  const all = [...live].filter(s => s && !taken.has(s.sessionId) && ours(marked[s.sessionId]))
  for (const lane of Object.keys(LANES) as Lane[]) {
    const sid = onlyThread(all, new RegExp(`^(?:massmarket\\s*·\\s*)?(?:${anyOf(LANES[lane].titles)})(?=$|\\s*[:·])`))
    if (sid) out[`lane:${lane}`] = sid
  }
  return out
}

/**
 * Every part the sync record keeps. (0.7.160) The lanes' and Sales and outreach's own are under `lanes`, apart from `depts`: a
 * bridge older than 0.7.160 still running on this computer sends every part under `depts` by its old rule, on each new order.
 */
export const partsOf = (last: { depts?: DeptPart[]; lanes?: DeptPart[] } | null | undefined): DeptPart[] =>
  [last?.depts, last?.lanes].flatMap(l => (Array.isArray(l) ? l.filter(p => p && typeof p.sid === 'string') : []))

/** The threads of the parts the sync record keeps (`partsOf`): a press and a send split their feed by them. */
export const threadsOf = (parts: readonly DeptPart[] | undefined): DeptThreads => {
  const out: DeptThreads = {}
  for (const p of Array.isArray(parts) ? parts : []) if (p && typeof p.sid === 'string') out[routeOf(p)] = p.sid
  return out
}

type TicketLists = NonNullable<Feed['tickets']>
const DATED: ReadonlyArray<'overdue' | 'due_today' | 'due_soon' | 'start_now' | 'undated'> = ['overdue', 'due_today', 'due_soon', 'start_now', 'undated']

/**
 * The feed split by department: Sales and outreach's feed (everything not routed, every client's row untouched) and each
 * department's own (its routed internal-ops rows alone), (0.7.160) or a lane's. Null when nothing is routed: the feed is used as it is.
 */
export function splitFeed(feed: Feed, depts: DeptThreads): { sales: Feed; parts: Array<{ dept: Department; lane?: Lane; sid: string; feed: Feed }> } | null {
  /** The lane's own thread when it has one, else the department's; null: the row stays with Sales and outreach. */
  const routed = (d: Department | null, row: unknown): Route | null => {
    if (!d) return null
    const lane = laneOf(row)
    if (lane && depts[`lane:${lane}`]) return `lane:${lane}`
    return d !== DEFAULT_DEPARTMENT && depts[d] ? d : null
  }
  if (!Object.keys(depts).length) return null
  const t: TicketLists = feed.tickets ?? {}
  const byDept = new Map<Route, { asks: FeedAsk[]; tickets: TicketLists; active: number; older: number }>()
  const of = (d: Route) => {
    let p = byDept.get(d)
    if (!p) byDept.set(d, (p = { asks: [], tickets: {}, active: 0, older: 0 }))
    return p
  }
  const asks = (feed.asks ?? []).filter(a => {
    const d = routed(askDepartment(a), a)
    if (d) of(d).asks.push(a)
    return !d
  })
  const tickets: TicketLists = { ...t }
  for (const k of [...DATED, 'internal_queue', 'internal_queue_older'] as const) {
    const list = t[k] as Array<FeedTicket | FeedQueueTicket> | undefined
    if (!Array.isArray(list)) continue
    const keep = list.filter(row => {
      // (0.7.160) a part lists on the internal-ops item, so a dated self-funnel ticket stays on its own project's
      const d = row?.project_id === SELF_FUNNEL && (DATED as readonly string[]).includes(k) ? null : routed(ticketDepartment(row), row)
      if (!d) return true
      const p = of(d)
      ;(p.tickets[k] as unknown[] | undefined) ??= []
      ;(p.tickets[k] as unknown[]).push(row)
      if (k === 'internal_queue') p.active += 1
      if (k === 'internal_queue_older') p.older += 1
      return false
    })
    ;(tickets as Record<string, unknown>)[k] = keep
  }
  if (!byDept.size) return null
  const sum = feed.summary
  const less = (v: number | null | undefined, n: number): number | null | undefined => (typeof v === 'number' ? Math.max(0, v - n) : v)
  let active = 0
  let older = 0
  for (const p of byDept.values()) {
    active += p.active
    older += p.older
  }
  const sales: Feed = {
    ...feed,
    asks,
    tickets,
    ...(sum
      ? {
          summary: {
            ...sum,
            ...('internal_queue_total' in sum ? { internal_queue_total: less(sum.internal_queue_total, active + older) } : {}),
            ...('internal_queue_active_total' in sum ? { internal_queue_active_total: less(sum.internal_queue_active_total, active) } : {}),
            ...('internal_queue_older_total' in sum ? { internal_queue_older_total: less(sum.internal_queue_older_total, older) } : {}),
          },
        }
      : {}),
  }
  const parts = [...byDept.entries()].map(([route, p]) => ({ ...named(route), sid: depts[route] as string, feed: partFeed(feed, p) }))
  return { sales, parts }
}

const named = (route: Route): { dept: Department; lane?: Lane } => {
  if (!route.startsWith('lane:')) return { dept: route as Department }
  const lane = route.slice('lane:'.length) as Lane
  return { dept: LANES[lane].dept, lane }
}

/** A feed of one part's rows alone, its queue totals the rows it has, and every one of them listed (`queue_part`). */
function partFeed(feed: Feed, p: { asks: FeedAsk[]; tickets: TicketLists; active: number; older: number }): Feed {
  const sum = feed.summary
  return {
    member: feed.member,
    role: feed.role,
    projects: (feed.projects ?? []).filter(x => x && x.project_id === INTERNAL_OPS),
    asks: p.asks,
    tickets: p.tickets,
    queue_part: true,
    ...(sum
      ? {
          summary: {
            ...('internal_queue_total' in sum ? { internal_queue_total: p.active + p.older } : {}),
            ...('internal_queue_active_total' in sum ? { internal_queue_active_total: p.active } : {}),
            ...('internal_queue_older_total' in sum ? { internal_queue_older_total: p.older } : {}),
          },
        }
      : {}),
  } as Feed
}

/**
 * (0.7.160) The queued tickets Sales and outreach is given by itself: the ones left with it that name it (`department`), or that
 * are the self-funnel's. ⛔ Not one it has only because no field names an owner, as since 0.7.151, nor a seat failure: that pins.
 */
const salesOwn = (row: FeedQueueTicket): boolean =>
  ticketDepartment(row) === DEFAULT_DEPARTMENT &&
  field(row, 'seat_failure') !== true &&
  (row.project_id === SELF_FUNNEL || departmentNamed(field(row, 'department')) === DEFAULT_DEPARTMENT)

/**
 * ⛔ (0.7.198) The feed without our own outreach's queued tickets, while a server of the person's holds the outreach thread (`held`: the server
 * reports it by the SELF_FUNNEL project, control tower skills/profile-switch/server-outreach.mjs). Rob, 2027-01-01, of Bark replies that stood in
 * "Massmarket AI · internal queue": "I'm not sure why that's landing there." They belong in "the outreach thread", which is pinned and told of
 * them there. Until then this project's tickets were on the internal project's row, in no thread that could pin them. Not held: as before, so no
 * ticket is ever listed nowhere. ⛔ Its dated ones, a client's and every row of the internal project itself are untouched. Pure.
 */
export function withoutOutreach(feed: Feed, held: boolean): Feed {
  const t = feed.tickets
  if (!held || !t) return feed
  const keep = (rows: FeedQueueTicket[] | undefined): FeedQueueTicket[] | undefined => (Array.isArray(rows) ? rows.filter(r => r?.project_id !== SELF_FUNNEL) : rows)
  const [queue, older] = [keep(t.internal_queue), keep(t.internal_queue_older)]
  const gone = (t.internal_queue?.length ?? 0) - (queue?.length ?? 0)
  const goneOlder = (t.internal_queue_older?.length ?? 0) - (older?.length ?? 0)
  if (!gone && !goneOlder) return feed
  const sum = feed.summary
  const less = (v: number | null | undefined, n: number): number | null | undefined => (typeof v === 'number' ? Math.max(0, v - n) : v)
  return {
    ...feed,
    tickets: { ...t, ...(queue ? { internal_queue: queue } : {}), ...(older ? { internal_queue_older: older } : {}) },
    ...(sum
      ? {
          summary: {
            ...sum,
            ...('internal_queue_total' in sum ? { internal_queue_total: less(sum.internal_queue_total, gone + goneOlder) } : {}),
            ...('internal_queue_active_total' in sum ? { internal_queue_active_total: less(sum.internal_queue_active_total, gone) } : {}),
            ...('internal_queue_older_total' in sum ? { internal_queue_older_total: less(sum.internal_queue_older_total, goneOlder) } : {}),
          },
        }
      : {}),
  }
}

/** The lists from the feed as Sales and outreach is to have it (the feed itself when nothing is routed). */
export function routedLists(feed: Feed, now: number, depts: DeptThreads): Lists {
  const split = splitFeed(feed, depts)
  return buildLists(split ? split.sales : feed, now)
}

/** (0.7.161) Whether any row of the feed could go to a lane's thread, or wake Sales and outreach's own: only then does the sync read which threads those are. */
export const mayLane = (feed: Feed): boolean => {
  const t: TicketLists = feed.tickets ?? {}
  return Boolean(t.internal_queue?.length || t.internal_queue_older?.length) || [...(feed.asks ?? []), ...DATED.flatMap(k => t[k] ?? [])].some(row => laneOf(row) !== null)
}

/**
 * The sync's lists and each department's part, as one item each (a part whose rows list nothing now is left out). (0.7.160)
 * `lanes`: each lane's part, and Sales and outreach's own (`salesOwn`), for the thread linked to the internal project while the
 * app lists it. Its tickets stay in `lists` too: its row and its pins are as they were.
 */
export function routeSync(feed: Feed, now: number, live: Iterable<AppThread>, links: Readonly<Record<string, string>> = {}, marked: Readonly<Record<string, string>> = {}): { lists: Lists; depts: DeptPart[]; lanes: DeptPart[] } {
  const all = [...live]
  const split = splitFeed(feed, { ...departmentThreads(all), ...laneThreads(all, links, marked) })
  const sales = split ? split.sales : feed
  const depts: DeptPart[] = []
  const lanes: DeptPart[] = []
  const add = (to: DeptPart[], { feed: own, ...p }: { dept: Department; lane?: Lane; sid: string; feed: Feed }): void => {
    const l = buildLists(own, now)
    const item = [...l.queue, ...l.teammate, ...l.checking].find(i => i.projectId === INTERNAL_OPS)
    if (item) to.push({ ...p, item })
  }
  for (const p of split?.parts ?? []) add(p.lane ? lanes : depts, p)
  const home = all.find(s => s && s.sessionId === links[INTERNAL_OPS] && !s.isArchived)
  const rows = (Array.isArray(sales.tickets?.internal_queue) ? sales.tickets.internal_queue : []).filter(salesOwn)
  if (home && rows.length) add(lanes, { dept: DEFAULT_DEPARTMENT, sid: home.sessionId, feed: partFeed(feed, { asks: [], tickets: { internal_queue: rows }, active: rows.length, older: 0 }) })
  return { lists: buildLists(sales, now), depts, lanes }
}

/**
 * The message a department thread is given: the bridge's note marker first (`[mm-bridge]`, never `[mm-link]`), the first line
 * naming the department, then the internal kickoff's body for its items without its link marker. (0.7.160) Sales and outreach's
 * work, a lane's of it too, is under its own skill, massmarket-self-funnel.
 */
export function departmentText(p: DeptPart): string {
  const skill = p.dept === DEFAULT_DEPARTMENT ? 'massmarket-self-funnel' : 'massmarket-internal-ops'
  const owner = p.dept === DEFAULT_DEPARTMENT ? 'to the thread that owns it' : 'to its owner as the department table says'
  const body = kickoffText(p.item).replace(/\[mm-link [^\]]*\]\s*/g, '').replaceAll('Load massmarket-internal-ops first', `Load ${skill} first`)
  return `[mm-bridge] New for ${routeName(p)} (internal items the bridge routed here by their OW fields). Load ${skill} first. Work each one here, or hand it ${owner}. Send nothing to a client or a teammate without my go.\n\n${body}`
}

type Has = { core: string; full: string; ids: string[] }
const hasOf = (it: QueueItem): Has => ({ core: signatureOf(it), full: signatureOf(it, { queue: true }), ids: queuedOf(it).map(q => q.id) })

/**
 * (0.7.160) Whether a part has something its thread was never given: anything but its queue that changed, or a queued ticket not
 * among the ones it was given. A record an older bridge wrote has no `ids`: its whole signature decides, as it did there.
 */
function isNews(has: Has, sid: string, was: DeptSent | undefined): boolean {
  if (!was || was.sid !== sid) return true
  if (!Array.isArray(was.ids)) return was.sig !== has.full
  const given = new Set(was.ids)
  return (was.core !== undefined && was.core !== has.core) || has.ids.some(id => !given.has(id))
}

/** ⛔ The ones given now go last, one given before too: the cap drops the oldest that no longer list, never one still in the queue. */
const givenNow = (was: DeptSent | undefined, sid: string, ids: readonly string[]): string[] => {
  const now = new Set(ids)
  const before = was && was.sid === sid && Array.isArray(was.ids) ? was.ids : []
  return [...before.filter(id => !now.has(id)), ...now].slice(-GIVEN_MAX)
}

/**
 * (0.7.160) An ordinary update went into the thread linked to the internal project, and carried its queue: those tickets are
 * given, so Sales and outreach's own part never sends one of them again.
 */
export const noteSalesGiven = async (it: QueueItem, sid: string, patch: DeptDeps['patch']): Promise<void> =>
  it.projectId === INTERNAL_OPS ? noteGiven(queuedOf(it).map(q => q.id), sid, patch) : undefined

/** Sales and outreach's own part of the sync record (`salesOwn`), or none. */
export const isSalesOwn = (p: Pick<DeptPart, 'dept' | 'lane'>): boolean => routeOf(p) === DEFAULT_DEPARTMENT

/**
 * (0.7.160) The same for a new thread linked to the internal project by the kickoff it opened with. ⛔ Only the tickets that
 * kickoff names (`(ticket <short id>)`, as `queueLine` writes it): its chip may be older than a ticket in the queue now.
 */
export async function noteKickoffGiven(items: readonly QueueItem[], prompt: string, sid: string, patch: DeptDeps['patch']): Promise<void> {
  const ids = items.filter(i => i.projectId === INTERNAL_OPS).flatMap(i => queuedOf(i).map(q => q.id))
  await noteGiven([...new Set(ids)].filter(id => prompt.includes(`(ticket ${id.slice(0, 8)})`)), sid, patch)
}

async function noteGiven(ids: readonly string[], sid: string, patch: DeptDeps['patch']): Promise<void> {
  if (!ids.length) return
  await patch(all => {
    const was = all[DEFAULT_DEPARTMENT]
    all[DEFAULT_DEPARTMENT] = { ...(was && was.sid === sid ? was : {}), sid, ids: givenNow(was, sid, ids) }
  })
}

/** What a department send needs from the bridge (register.tsx): its store, clock, send and notice log. */
export type DeptDeps = {
  now: number
  me: string
  get: () => Promise<Record<string, DeptSent>>
  patch: (f: (all: Record<string, DeptSent>) => boolean | void) => Promise<unknown>
  send: (name: string, sid: string, text: string) => Promise<string | null | { busy: string }>
  later: (key: string, f: () => Promise<void>) => void
  log: (line: string) => Promise<void>
  /** How many more threads this computer may wake now (load.ts's cap); asked only before a send. */
  room?: () => Promise<number>
}

/**
 * Each department part with something new goes into its thread: by itself (`pressed` false) once DEPT_BATCH_MS have gone by
 * since the first update still waiting, or at once when the person pressed. Claimed first in `mm.deptSent` with this thread's
 * mark, and sent 1 to 3 seconds later only while that claim is still the one on record (two running threads never both send).
 * Never into the thread choosing (`me`). Returns how many were sent (a pressed one) or claimed (by itself). (0.7.160) What is new
 * is `isNews`'s. A press gives Sales and outreach's own (`isSalesOwn`) only when the update pressed has nothing to send itself.
 */
export async function departmentUpdates(parts: readonly DeptPart[] | undefined, d: DeptDeps, pressed = false): Promise<number> {
  const list = (Array.isArray(parts) ? parts : []).filter(p => p && typeof p.sid === 'string' && p.item && p.sid !== d.me)
  if (!list.length) return 0
  const had = await d.get()
  let n = 0
  for (const p of list) {
    const key = routeOf(p)
    const name = routeName(p)
    // the tickets routed here are this thread's news, the undated ones too
    const has = hasOf(p.item)
    const was = had[key]
    if (was && !isNews(has, p.sid, was)) {
      // nothing waits, and an older bridge that reads the whole signature finds nothing new either
      // (0.7.160) nor does this one: a record an older bridge wrote gets the tickets its signature says it was given
      if (was.since !== undefined || was.sig !== has.full || was.core === undefined || !Array.isArray(was.ids)) {
        await d.patch(all => {
          const cur = all[key]
          if (!cur || isNews(has, p.sid, cur)) return false
          delete cur.since
          cur.sig = has.full
          cur.core = has.core
          cur.ids = givenNow(cur, p.sid, has.ids)
        }).catch(() => {})
      }
      continue
    }
    if (!pressed) {
      // the first update still waiting starts the hour; until it is up, nothing goes, and everything due meanwhile goes with it
      const since = was && was.sid === p.sid && Number.isFinite(was.since) ? (was.since as number) : undefined
      if (since === undefined) {
        await d.patch(all => {
          const cur = all[key]
          if (cur && cur.sid === p.sid && Number.isFinite(cur.since)) return false
          all[key] = { ...(cur && cur.sid === p.sid ? cur : {}), sid: p.sid, since: d.now }
        }).catch(() => {})
        continue
      }
      if (d.now - since < DEPT_BATCH_MS) continue
      if (Number.isFinite(was?.at) && d.now - (was?.at as number) < DEPT_BATCH_MS) continue
      if (Number.isFinite(was?.claim) && (was?.claim as number) > d.now && was?.by !== d.me) continue
      if (d.room && (await d.room()) <= 0) continue
    }
    const text = departmentText(p)
    const go = async (): Promise<boolean> => {
      const why = await d.send(name, p.sid, text)
      if (why !== null) {
        await d.log(`not updated ${name} thread ${p.sid}: ${typeof why === 'object' ? why.busy : why}`)
        await d.patch(all => void (all[key] && (delete all[key].claim, delete all[key].by))).catch(() => {})
        return false
      }
      await d.patch(all => {
        all[key] = { sid: p.sid, sig: has.full, core: has.core, ids: givenNow(all[key], p.sid, has.ids), at: d.now }
      })
      await d.log(`updated ${name} thread ${p.sid}${pressed ? ' (pressed)' : ''}: internal items routed by their fields`)
      return true
    }
    if (pressed) {
      if (await go()) n += 1
      continue
    }
    let mine = false
    await d.patch(all => {
      const cur = all[key]
      if (cur && Number.isFinite(cur.claim) && (cur.claim as number) > d.now && cur.by !== d.me) return false
      if (cur && !isNews(has, p.sid, cur)) return false
      all[key] = { ...(cur ?? {}), sid: p.sid, claim: d.now + DEPT_CLAIM_MS, by: d.me }
      mine = true
    })
    if (!mine) continue
    n += 1
    d.later(`${d.me}#dept#${key}`, async () => {
      const cur = (await d.get())[key]
      if (cur?.by !== d.me || !isNews(has, p.sid, cur)) return
      await go()
    })
  }
  return n
}
