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
 * Client threads are untouched: only INTERNAL_OPS rows are ever routed.
 */
import { INTERNAL_OPS, buildLists } from './queue'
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

/** Each department's thread found in the app's list (never Sales and outreach: its items go the way they always did). */
export type DeptThreads = Partial<Record<Department, string>>
/** A department's part as the sync record keeps it: the department, its thread, and its items as one item. */
export type DeptPart = { dept: Department; sid: string; item: QueueItem }
/** What each department thread was last given (`mm.deptSent`): its signature and when, what waits since when, and a claim. */
export type DeptSent = { sid?: string; sig?: string; at?: number; since?: number; claim?: number; by?: string }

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

/** A ticket's department by its fields (see the top of this file); null: not an internal-ops ticket, never routed. */
export function ticketDepartment(row: FeedTicket | FeedQueueTicket): Department | null {
  if (!row || row.project_id !== INTERNAL_OPS) return null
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
    const re = new RegExp(`^massmarket\\s*·\\s*(?:${[dept, ...(DEPARTMENT_ALIASES[dept] ?? [])].map(x => escape(x.toLowerCase())).join('|')})(?=$|\\s)`)
    const found = all.filter(s => {
      if (!s || s.isArchived || (s.parentSessionId && s.detached !== true)) return false
      const title = (s.title ?? '').replace(/^[^A-Za-z0-9]+/, '').toLowerCase()
      return re.test(title)
    })
    if (found.length === 1 && found[0]) out[dept] = found[0].sessionId
  }
  return out
}

/** The departments with a thread, from what the sync record keeps (`Last.depts`): a press and a send split their feed by it. */
export const threadsOf = (parts: readonly DeptPart[] | undefined): DeptThreads => {
  const out: DeptThreads = {}
  for (const p of Array.isArray(parts) ? parts : []) if (p && typeof p.sid === 'string') out[p.dept] = p.sid
  return out
}

type TicketLists = NonNullable<Feed['tickets']>
const DATED: ReadonlyArray<'overdue' | 'due_today' | 'due_soon' | 'start_now' | 'undated'> = ['overdue', 'due_today', 'due_soon', 'start_now', 'undated']

/**
 * The feed split by department: Sales and outreach's feed (everything not routed, every client's row untouched) and each
 * department's own (its routed internal-ops rows alone). Null when nothing is routed: the feed is used as it is.
 */
export function splitFeed(feed: Feed, depts: DeptThreads): { sales: Feed; parts: Array<{ dept: Department; sid: string; feed: Feed }> } | null {
  const routed = (d: Department | null): Department | null => (d && d !== DEFAULT_DEPARTMENT && depts[d] ? d : null)
  if (!Object.keys(depts).length) return null
  const t: TicketLists = feed.tickets ?? {}
  const byDept = new Map<Department, { asks: FeedAsk[]; tickets: TicketLists; active: number; older: number }>()
  const of = (d: Department) => {
    let p = byDept.get(d)
    if (!p) byDept.set(d, (p = { asks: [], tickets: {}, active: 0, older: 0 }))
    return p
  }
  const asks = (feed.asks ?? []).filter(a => {
    const d = routed(askDepartment(a))
    if (d) of(d).asks.push(a)
    return !d
  })
  const tickets: TicketLists = { ...t }
  for (const k of [...DATED, 'internal_queue', 'internal_queue_older'] as const) {
    const list = t[k] as Array<FeedTicket | FeedQueueTicket> | undefined
    if (!Array.isArray(list)) continue
    const keep = list.filter(row => {
      const d = routed(ticketDepartment(row))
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
  const parts = [...byDept.entries()].map(([dept, p]) => ({
    dept,
    sid: depts[dept] as string,
    feed: {
      member: feed.member,
      role: feed.role,
      projects: (feed.projects ?? []).filter(x => x && x.project_id === INTERNAL_OPS),
      asks: p.asks,
      tickets: p.tickets,
      ...(sum
        ? {
            summary: {
              ...('internal_queue_total' in sum ? { internal_queue_total: p.active + p.older } : {}),
              ...('internal_queue_active_total' in sum ? { internal_queue_active_total: p.active } : {}),
              ...('internal_queue_older_total' in sum ? { internal_queue_older_total: p.older } : {}),
            },
          }
        : {}),
    } as Feed,
  }))
  return { sales, parts }
}

/** The lists from the feed as Sales and outreach is to have it (the feed itself when nothing is routed). */
export function routedLists(feed: Feed, now: number, depts: DeptThreads): Lists {
  const split = splitFeed(feed, depts)
  return buildLists(split ? split.sales : feed, now)
}

/** The sync's lists and each department's part, as one item each (a part whose rows list nothing now is left out). */
export function routeSync(feed: Feed, now: number, live: Iterable<AppThread>): { lists: Lists; depts: DeptPart[] } {
  const split = splitFeed(feed, departmentThreads(live))
  if (!split) return { lists: buildLists(feed, now), depts: [] }
  const depts: DeptPart[] = []
  for (const p of split.parts) {
    const l = buildLists(p.feed, now)
    const item = [...l.queue, ...l.teammate, ...l.checking].find(i => i.projectId === INTERNAL_OPS)
    if (item) depts.push({ dept: p.dept, sid: p.sid, item })
  }
  return { lists: buildLists(split.sales, now), depts }
}

/**
 * The message a department thread is given: the bridge's note marker first (`[mm-bridge]`, never `[mm-link]`), the first line
 * naming the department, then the internal kickoff's body for its items without its link marker.
 */
export function departmentText(p: DeptPart): string {
  const body = kickoffText(p.item).replace(/\[mm-link [^\]]*\]\s*/g, '')
  return `[mm-bridge] New for ${p.dept} (internal items the bridge routed here by their OW fields). Load massmarket-internal-ops first. Work each one here, or hand it to its owner as the department table says. Send nothing to a client or a teammate without my go.\n\n${body}`
}

/** What a department send needs from the bridge (register.tsx): its store, clock, send and notice log. */
export type DeptDeps = {
  now: number
  me: string
  get: () => Promise<Record<string, DeptSent>>
  patch: (f: (all: Record<string, DeptSent>) => boolean | void) => Promise<unknown>
  send: (dept: Department, sid: string, text: string) => Promise<string | null | { busy: string }>
  later: (key: string, f: () => Promise<void>) => void
  log: (line: string) => Promise<void>
  /** How many more threads this computer may wake now (load.ts's cap); asked only before a send. */
  room?: () => Promise<number>
}

/**
 * Each department part with something new goes into its thread: by itself (`pressed` false) once DEPT_BATCH_MS have gone by
 * since the first update still waiting, or at once when the person pressed. Claimed first in `mm.deptSent` with this thread's
 * mark, and sent 1 to 3 seconds later only while that claim is still the one on record (two running threads never both send).
 * Never into the thread choosing (`me`). Returns how many were sent (a pressed one) or claimed (by itself).
 */
export async function departmentUpdates(parts: readonly DeptPart[] | undefined, d: DeptDeps, pressed = false): Promise<number> {
  const list = (Array.isArray(parts) ? parts : []).filter(p => p && typeof p.sid === 'string' && p.item && p.sid !== d.me)
  if (!list.length) return 0
  const had = await d.get()
  let n = 0
  for (const p of list) {
    // the tickets routed here are this thread's news, the undated ones too: the queue stays in what is compared
    const sig = signatureOf(p.item, { queue: true })
    const was = had[p.dept]
    if (was && was.sid === p.sid && was.sig === sig) {
      if (was.since !== undefined) await d.patch(all => void (all[p.dept] && delete all[p.dept].since)).catch(() => {})
      continue
    }
    if (!pressed) {
      // the first update still waiting starts the hour; until it is up, nothing goes, and everything due meanwhile goes with it
      const since = was && was.sid === p.sid && Number.isFinite(was.since) ? (was.since as number) : undefined
      if (since === undefined) {
        await d.patch(all => {
          const cur = all[p.dept]
          if (cur && cur.sid === p.sid && Number.isFinite(cur.since)) return false
          all[p.dept] = { ...(cur && cur.sid === p.sid ? cur : {}), sid: p.sid, since: d.now }
        }).catch(() => {})
        continue
      }
      if (d.now - since < DEPT_BATCH_MS) continue
      if (Number.isFinite(was?.at) && d.now - (was?.at as number) < DEPT_BATCH_MS) continue
      if (Number.isFinite(was?.claim) && (was?.claim as number) > d.now && was?.by !== d.me) continue
      if (d.room && (await d.room()) <= 0) continue
    }
    const text = departmentText(p)
    const go = async (): Promise<void> => {
      const why = await d.send(p.dept, p.sid, text)
      if (why !== null) {
        await d.log(`not updated ${p.dept} thread ${p.sid}: ${typeof why === 'object' ? why.busy : why}`)
        await d.patch(all => void (all[p.dept] && (delete all[p.dept].claim, delete all[p.dept].by))).catch(() => {})
        return
      }
      await d.patch(all => {
        all[p.dept] = { sid: p.sid, sig, at: d.now }
      })
      await d.log(`updated ${p.dept} thread ${p.sid}${pressed ? ' (pressed)' : ''}: internal items routed by their fields`)
    }
    if (pressed) {
      await go()
      n += 1
      continue
    }
    let mine = false
    await d.patch(all => {
      const cur = all[p.dept]
      if (cur && Number.isFinite(cur.claim) && (cur.claim as number) > d.now && cur.by !== d.me) return false
      if (cur && cur.sid === p.sid && cur.sig === sig) return false
      all[p.dept] = { ...(cur ?? {}), sid: p.sid, claim: d.now + DEPT_CLAIM_MS, by: d.me }
      mine = true
    })
    if (!mine) continue
    n += 1
    d.later(`${d.me}#dept#${p.dept}`, async () => {
      const cur = (await d.get())[p.dept]
      if (cur?.by !== d.me || cur.sig === sig) return
      await go()
    })
  }
  return n
}
