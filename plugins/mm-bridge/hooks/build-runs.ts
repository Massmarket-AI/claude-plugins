// (0.7.130) Automatic build runs: when a thread is pinned for one, and how it reads.
//
// Rob, 2026-12-14: "When any build thread is stuck or needs logins or something like that, it should also pin itself. There are
// some new pinning rules that are going to need to happen. In some cases, it should probably retry a couple times, like we do
// for failed LinkedIn messages, but in other cases, it should pin immediately, like it needs a login or OTP. These rules are
// going to be essential for the successful automatic building."
// Then, the same evening: "It needs to have its own color, and the line needs to be different, like Build Blocked. I think these
// should always be critical" · "it should be a different color and not be pinned all the time, only be pinned when it needs
// help. Then it ends by delivering the delivery packet to the team member who's responsible for reading it and sending it, and
// watching the videos, fixing anything you couldn't fix." · "As soon as there's something that can be provided by a team member
// or that needs to be asked of a client, it should be pinned, even while the thread continues to work." · "there needs to be a
// timer. Maybe this one should show "waiting," "1 hour waiting," and it should go up as the time goes past it ... Those are the
// most critical things, and keeping them waiting as little as possible is how we deliver clients as fast as possible."
//
// A build run works unattended on mm-hel1, where the bridge does not run. It reaches the person's computer through OW: the run
// keeps one object, `details.build_run`, on the build's OW ticket (its assignee is the teammate holding the client's job), and
// OW's feed sends every unfinished run to that assignee as `tickets.build_runs`. The run decides what kind of stop it hit; this
// module decides what the bridge does with it:
//   PIN AT ONCE   an ask only a person can answer (a login, a 2FA code, an invite to accept, a scope missing on the client's
//                  account, something only the client can supply, a payment or account setting, a decision, an account to set
//                  up such as hosting, DNS, a CMS, Google or an ad account). Pinned whatever the
//                  run's state, so it keeps working on the rest meanwhile. ONE pin a thread: every open ask of the client's runs
//                  in one stacked list, which grows as the run finds more.
//   RETRY, THEN PIN  a passing failure (BUILD_RETRY): quiet while the run retries within its class's budget; pinned with what
//                  failed and what was tried once the run gives up, runs past the budget or the window, or goes quiet past its
//                  next attempt (BUILD_MISSED_GRACE_MS).
//   NEVER PIN      anything the run handles itself (a send queued behind a busy seat): the run reports it as `running`.
//   DELIVERED      the run finished: its delivery packet is the holder's to read, watch, fix and send. Pinned until it is sent.
// Nothing here reads the store, the clock or the network: register.tsx and queue.ts call it.
//
// (0.7.133) PLAN RUNS (📐) come through the same feed. Rob, 2026-12-14: "It's either going to be that Reply package, or when we
// have everything we need, it should automatically start running the Master Plan authorship and pin when it's time for scope
// approval. That should be planning, which could be a different emoji. The scope always needs to be looked at." Plan prep's design
// (control tower handoffs/payment-starts-plan-prep-2026-12-15.md, §5, §6, §8; Rob 2026-12-15: "Approve all ten") puts a plan run's
// object, `details.plan_run`, in the shape of `details.build_run` plus `run_kind: 'plan'`, on the feed's `tickets.build_runs`:
//   SCOPE READY  the scope waits for its reviewer: pinned at once, `📐 2h waiting · Acme · scope ready to review`, due 4 business
//                hours after it was ready (§13 item 9), raised again at 9 AM on a business day while it waits.
//   PLANNING     the run is working (Step A, or Step B after Proceed): `📐 Acme · planning`, never pinned.
//   STOPPED      a stop, or an ask only a person can do: 🚧, the build runs' rules and retry table, worded `plan stopped`.
// ⛔ Whose thread (0.7.134): the "Make the plan" ticket's assignee, as for a build run. Rob, 2026-12-15 8:53 AM ET: "Right now, I
// always make the plan. It's only after the plan is made and approved that I hand it off". So the scope is Rob's until he hands
// the client off, then the client's owner's, and the ticket's assignee says which. This replaces the design's §13 item 2 (the
// owner, else the lead PM, Rob only on his own clients), which 0.7.133 checked on the founder's feed.

import { BUSINESS_TZ, businessDeadline, businessMsBetween, isBusinessTime, wallTime } from './business-time'

const MIN = 60_000
const HOUR = 60 * MIN
const DAY = 24 * HOUR

// ---------------------------------------------------------------- what a stop is

/** The asks that pin at once: what only a person can do. Each as the thread's name says it when it is the only one. */
// (`setup`: an account or service set up for the build, such as hosting, DNS, a CMS, Google or an ad account; the run design's kind)
export const BUILD_ASK_KINDS = ['login', 'otp', 'invite', 'scope', 'client_supply', 'payment', 'decision', 'setup'] as const
export type BuildAskKind = (typeof BUILD_ASK_KINDS)[number]
export const BUILD_ASK_WORDS: Readonly<Record<BuildAskKind | 'other', string>> = {
  login: 'needs a login',
  otp: 'needs a 2FA code',
  invite: 'needs an invite accepted',
  scope: 'needs access on their account',
  client_supply: 'needs something from the client',
  payment: 'needs a payment or account setting',
  decision: 'needs a decision',
  setup: 'needs an account set up',
  // a kind the run named that this version does not know: still a person's step, so it still pins
  other: 'needs a person',
}

/** The passing failures a run retries before it pins. */
export const BUILD_RETRY_CLASSES = ['rate_limit', 'timeout', 'server_error', 'page_load', 'server_window'] as const
export type BuildRetryClass = (typeof BUILD_RETRY_CLASSES)[number]

/**
 * One class's budget. `inCall`: the quick retries inside one attempt, which the bridge never sees. `retries`: how many more
 * attempts the run makes after the first, `spacingMin[i]` minutes before retry i+1 (the last spacing repeats). `windowMin`: the
 * most minutes from the first failure to the last attempt. Past either, the thread is pinned with what failed and what was tried.
 */
export type BuildRetryRule = { label: string; covers: string; inCall: string; retries: number; spacingMin: readonly number[]; windowMin: number; from: string }

/**
 * ⛔ THE RETRY TABLE. Claude's numbers (2026-12-14), each taken from a retry Massmarket already runs, named in `from`:
 * - the quick retries inside a call are the email-engine's own (`net-retry.ts`: 2, 8 and 20 s on a connection fault;
 *   `mgmt-api.ts`: 2, 5, 15, 30 and 60 s on a 5xx, and 2 to 30 s with jitter, 90 s at most, on a 429);
 * - the attempts the run spaces out follow the LinkedIn pattern Rob named: a same-day retry of the failed pass before
 *   seat-watch pins, and the queued send behind a busy seat, which retries every 5 minutes and gives up within 110 minutes,
 *   so that its HELD note lands before the bridge's 2-hour pin.
 * The run reads this same table (`buildRetryJson`), so the two never disagree. Change a number here and in the build-run skill
 * (`hl-build-strategy-matrix`, "When a build run stops") together.
 */
export const BUILD_RETRY: Readonly<Record<BuildRetryClass, BuildRetryRule>> = {
  rate_limit: {
    label: 'rate limit',
    covers: 'HTTP 429 or a vendor rate-limit answer',
    inCall: 'Retry-After when given, else 2, 4, 8, 16 and 30 s with up to 50% jitter, 90 s in all',
    retries: 3,
    spacingMin: [5, 15, 60],
    windowMin: 110,
    from: 'email-engine mgmt-api.ts (429); queued-send.py (110-minute give-up)',
  },
  timeout: {
    label: 'timeout',
    covers: 'a request or page that timed out, a reset connection, a DNS failure',
    inCall: '2, 8 and 20 s',
    retries: 2,
    spacingMin: [5, 15],
    windowMin: 60,
    from: 'email-engine net-retry.ts; seat-watch same-day retry',
  },
  server_error: {
    label: 'server error',
    covers: 'HTTP 5xx',
    inCall: '2, 5, 15, 30 and 60 s',
    retries: 2,
    spacingMin: [10, 30],
    windowMin: 60,
    from: 'email-engine mgmt-api.ts (5xx ride-out); seat-watch same-day retry',
  },
  page_load: {
    label: 'page did not load',
    covers: 'a flaky page or browser load, or an element that never appeared',
    inCall: 'one reload',
    retries: 2,
    spacingMin: [2, 10],
    windowMin: 30,
    from: 'seat-watch same-day retry (one fresh tab, then one fresh browser)',
  },
  server_window: {
    label: 'server not ready',
    covers: 'mm-hel1, a Chrome profile or a seat busy with another run, or a server window not open yet',
    inCall: 'none',
    retries: 21,
    spacingMin: [5],
    windowMin: 110,
    from: 'queued-send.py (every 5 minutes, give-up within 110 minutes)',
  },
}

/** A class this version does not know: the strictest budget there is (a timeout's). */
export const BUILD_RETRY_OTHER: BuildRetryRule = { ...BUILD_RETRY.timeout, label: 'error', covers: 'any other passing failure' }

/**
 * A run that said when it tries next and has said nothing 20 minutes after that time is read as stopped (dead, or stuck): it is
 * pinned as one that gave up. Claude's number: a live run notes its next attempt within a minute of its time, and 20 minutes
 * covers a busy server, while keeping a dead run from going unseen for long.
 */
export const BUILD_MISSED_GRACE_MS = 20 * MIN

/** The table as the run reads it: `node -e` on this file is not possible from mm-hel1, so the skill carries this JSON too. */
export function buildRetryJson(): string {
  const classes = Object.fromEntries(BUILD_RETRY_CLASSES.map(c => [c, { retries: BUILD_RETRY[c].retries, spacing_min: BUILD_RETRY[c].spacingMin, window_min: BUILD_RETRY[c].windowMin }]))
  return JSON.stringify({ v: 1, missed_grace_min: BUILD_MISSED_GRACE_MS / MIN, classes })
}

// ---------------------------------------------------------------- what the feed gives

/** A row of the feed's `tickets.build_runs`: one unfinished build run of the viewer's. */
export type FeedBuildRun = {
  ticket_id: string
  project_id: string
  project_name: string
  title?: string | null
  assignee_email?: string | null
  /** `details.build_run` as the run wrote it: read defensively (`buildRunsOf`). */
  build_run?: unknown
  /** (0.7.133) `plan` for a plan run (plan prep), `build` or absent for a build run. Any other kind is dropped. */
  run_kind?: string | null
  /** (0.7.133) A plan run's `details.plan_run`: the shape of `build_run`, plus `run_kind: 'plan'` and `scope_ready_at`. */
  plan_run?: unknown
  /** (0.7.133) The client's owner on record (lower case), `null` with none. (0.7.134) Not read: a plan run pins its ticket's assignee. */
  project_owner_email?: string | null
}

export const BUILD_STATES = ['running', 'retrying', 'needs_person', 'gave_up', 'resumed', 'delivered', 'done'] as const
export type BuildState = (typeof BUILD_STATES)[number]
/**
 * (0.7.133) A plan run's own states (design §5 and the hand-off to build-on-approval): `planning` (Step A) → `scope_ready` (the
 * reviewer's) → `proceed` (Step B, writing the plan) → `plan_sent`, or `stopped` / `blocked`. A plan run may also use any build
 * state, since its object is a build run's shape.
 */
export const PLAN_STATES = ['planning', 'scope_ready', 'proceed', 'plan_sent', 'stopped', 'blocked'] as const
export type PlanState = (typeof PLAN_STATES)[number]
export type RunKind = 'build' | 'plan'

export type BuildAsk = { key: string; kind: BuildAskKind | 'other'; what: string; foundAt: number; doneAt?: number }
export type BuildRetry = { cls: BuildRetryClass | 'other'; attempt: number; nextAt: number; firstAt: number; failed: string; tried: string[] }
export type BuildDelivery = { url: string; videos: number; unfixed: string[] }
export type BuildRun = {
  ticketId: string
  projectId: string
  projectName: string
  runId: string
  /** (0.7.133) A build run, or a plan run (plan prep). Absent: a build run (a record an older version made). */
  kind?: RunKind
  state: BuildState | PlanState
  updatedAt: number
  /** (0.7.133) A plan run at `scope_ready`: when the scope became ready (`scope_ready_at`, else `updated_at`). */
  scopeAt?: number
  asks: BuildAsk[]
  retry?: BuildRetry
  delivery?: BuildDelivery
}

/** The most asks, tried lines and unfixed items one run keeps, and the most characters of each text. */
export const BUILD_ASKS_MAX = 12
export const BUILD_TRIED_MAX = 8
export const BUILD_TEXT_MAX = 200

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
const isUuid = (v: unknown): v is string => typeof v === 'string' && UUID.test(v)
const msOf = (v: unknown): number => (typeof v === 'string' && v !== '' ? Date.parse(v) : NaN)
const textOf = (v: unknown, max = BUILD_TEXT_MAX): string => {
  const t = (typeof v === 'string' ? v : '').normalize('NFC').replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, ' ').replace(/\s+/g, ' ').trim()
  const chars = [...t]
  return chars.length <= max ? t : `${chars.slice(0, max - 1).join('').trimEnd()}…`
}
const textsOf = (v: unknown, max: number): string[] => (Array.isArray(v) ? v.map(x => textOf(x)).filter(Boolean).slice(-max) : [])
const isKind = (v: unknown): v is BuildAskKind => typeof v === 'string' && (BUILD_ASK_KINDS as readonly string[]).includes(v)
const isClass = (v: unknown): v is BuildRetryClass => typeof v === 'string' && (BUILD_RETRY_CLASSES as readonly string[]).includes(v)
const isState = (v: unknown): v is BuildState => typeof v === 'string' && (BUILD_STATES as readonly string[]).includes(v)
const isPlanState = (v: unknown): v is BuildState | PlanState => isState(v) || (typeof v === 'string' && (PLAN_STATES as readonly string[]).includes(v))
const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

/**
 * (0.7.133) Which run a feed row carries, and its object: a plan run when the row says `run_kind: 'plan'`, or its object does, or
 * it carries `plan_run` alone; else a build run. Null for a row whose kinds disagree, or that names a kind this version does not know.
 */
function runOfRow(row: FeedBuildRun): { kind: RunKind; obj: Record<string, unknown> } | null {
  const said = row.run_kind
  if (said !== undefined && said !== null && said !== 'build' && said !== 'plan') return null
  const plan = isObject(row.plan_run) ? row.plan_run : null
  const build = isObject(row.build_run) ? row.build_run : null
  const obj = said === 'plan' ? (plan ?? build) : said === 'build' ? build : (build ?? plan)
  if (!obj) return null
  const own = obj.run_kind
  if (own !== undefined && own !== null && own !== 'build' && own !== 'plan') return null
  const kind: RunKind = said === 'plan' || own === 'plan' || (!said && !build && plan !== null) ? 'plan' : 'build'
  if ((said === 'build' && own === 'plan') || (said === 'plan' && own === 'build')) return null
  return { kind, obj }
}

/**
 * The viewer's own runs in the feed, each checked again (a row an older OW sent, or a store edited by hand, is read as data).
 * ⛔ Only a run whose ticket is the viewer's (`assignee_email`): the founder's team-wide feed never pins him for a teammate's
 * build. Rob is pinned for a run only when the run assigned it to him (his flag cases). A row with no lower-case uuid for its
 * ticket or project, no name, no known state or no time it was last written is dropped. An ask with the same key as an
 * earlier one replaces it.
 * ⛔ (0.7.134) A plan run (0.7.133) by the same rule: its "Make the plan" ticket's assignee, the founder included. Rob makes every
 * plan until he hands the client off (Rob, 2026-12-15: "Right now, I always make the plan. It's only after the plan is made and
 * approved that I hand it off"), so 0.7.133's check that dropped a plan run on the founder's feed unless he owned the client is gone.
 */
export function buildRunsOf(rows: unknown, member: string): BuildRun[] {
  const me = member.trim().toLowerCase()
  if (!Array.isArray(rows) || me === '') return []
  const out: BuildRun[] = []
  for (const row of rows as FeedBuildRun[]) {
    if (!row || typeof row !== 'object') continue
    if (!isUuid(row.ticket_id) || !isUuid(row.project_id) || textOf(row.project_name, 120) === '') continue
    if (typeof row.assignee_email !== 'string' || row.assignee_email.trim().toLowerCase() !== me) continue
    const which = runOfRow(row)
    if (!which) continue
    const { kind, obj: r } = which
    const updatedAt = msOf(r.updated_at)
    if (!(kind === 'plan' ? isPlanState(r.state) : isState(r.state)) || !Number.isFinite(updatedAt)) continue
    const asks = new Map<string, BuildAsk>()
    for (const a of Array.isArray(r.asks) ? r.asks : []) {
      if (!a || typeof a !== 'object') continue
      const x = a as Record<string, unknown>
      const key = textOf(x.key, 80)
      const what = textOf(x.what)
      if (!key || !what) continue
      const found = msOf(x.found_at)
      const done = msOf(x.done_at)
      asks.delete(key)
      asks.set(key, { key, kind: isKind(x.kind) ? x.kind : 'other', what, foundAt: Number.isFinite(found) ? found : updatedAt, ...(Number.isFinite(done) ? { doneAt: done } : {}) })
    }
    const run: BuildRun = {
      ticketId: row.ticket_id,
      projectId: row.project_id,
      projectName: textOf(row.project_name, 120),
      runId: textOf(r.run_id, 80) || row.ticket_id,
      ...(kind === 'plan' ? { kind } : {}),
      state: r.state as BuildState | PlanState,
      updatedAt,
      asks: [...asks.values()].slice(-BUILD_ASKS_MAX),
    }
    if (kind === 'plan' && r.state === 'scope_ready') {
      const ready = msOf(r.scope_ready_at)
      run.scopeAt = Number.isFinite(ready) && ready <= updatedAt + 5 * MIN ? ready : updatedAt
    }
    const t = r.retry
    if (t && typeof t === 'object' && !Array.isArray(t)) {
      const x = t as Record<string, unknown>
      const attempt = typeof x.attempt === 'number' && Number.isSafeInteger(x.attempt) && x.attempt >= 0 ? x.attempt : NaN
      const firstAt = msOf(x.first_at)
      if (Number.isFinite(attempt) && Number.isFinite(firstAt)) {
        run.retry = { cls: isClass(x.class) ? x.class : 'other', attempt, nextAt: msOf(x.next_at), firstAt, failed: textOf(x.failed) || 'something failed', tried: textsOf(x.tried, BUILD_TRIED_MAX) }
      }
    }
    const d = r.delivery
    if (d && typeof d === 'object' && !Array.isArray(d)) {
      const x = d as Record<string, unknown>
      const url = typeof x.url === 'string' && /^https:\/\/[^\s]{1,500}$/.test(x.url) ? x.url : ''
      const videos = typeof x.videos === 'number' && Number.isSafeInteger(x.videos) && x.videos >= 0 ? x.videos : 0
      run.delivery = { url, videos, unfixed: textsOf(x.unfixed, BUILD_TRIED_MAX) }
    }
    out.push(run)
  }
  return out
}

// ---------------------------------------------------------------- the rules

/** (0.7.133) How long the reviewer has, from the moment the scope is ready: 4 business hours (plan prep §13 item 9). */
export const PLAN_SCOPE_DUE_HOURS = 4
export const PLAN_SCOPE_DUE_MS = PLAN_SCOPE_DUE_HOURS * HOUR

/**
 * What a run means for the viewer now:
 *   blocked      open asks (pinned at once, whatever the state): when the first was found (`since`) and the newest (`fresh`)
 *   stopped      a passing failure past its budget, or a run gone quiet (pinned): why, what failed, what was tried
 *   scope_ready  (0.7.133) a plan run's scope waits for its reviewer (pinned 📐): since when, and when it is due
 *   delivered    the delivery packet waits for the holder (pinned)
 *   building     working, or retrying within budget (never pinned)
 *   planning     (0.7.133) a plan run working (never pinned 📐): `writing` once the reviewer's Proceed is in
 *   clear        done: nothing at all
 * (0.7.133) `plan` on blocked and stopped: a plan run's, worded `plan blocked` / `plan stopped`.
 */
export type BuildVerdict =
  | { kind: 'blocked'; since: number; fresh: number; asks: BuildAsk[]; plan?: true }
  | { kind: 'stopped'; since: number; fresh: number; why: 'gave_up' | 'over_budget' | 'window' | 'missed' | 'no_detail'; label: string; attempt: number; failed: string; tried: string[]; plan?: true }
  | { kind: 'scope_ready'; since: number; fresh: number; due: number }
  | { kind: 'delivered'; since: number; fresh: number; delivery?: BuildDelivery }
  | { kind: 'building'; retry?: { label: string; attempt: number; retries: number; nextAt: number } }
  | { kind: 'planning'; writing?: true; retry?: { label: string; attempt: number; retries: number; nextAt: number } }
  | { kind: 'clear' }

export type BuildPin = Extract<BuildVerdict, { since: number }>
export const buildPins = (v: BuildVerdict | null | undefined): v is BuildPin => v?.kind === 'blocked' || v?.kind === 'stopped' || v?.kind === 'delivered' || v?.kind === 'scope_ready'
/** (0.7.133) A run that is working: building (🔨) or planning (📐). Never pinned. */
export type BuildWorking = Extract<BuildVerdict, { kind: 'building' | 'planning' }>
export const buildWorking = (v: BuildVerdict | null | undefined): v is BuildWorking => v?.kind === 'building' || v?.kind === 'planning'

/** A class's budget, or BUILD_RETRY_OTHER. */
export const retryRule = (cls: BuildRetryClass | 'other'): BuildRetryRule => (cls === 'other' ? BUILD_RETRY_OTHER : BUILD_RETRY[cls])

export function runVerdict(run: BuildRun, now: number): BuildVerdict {
  // (0.7.133) a plan run's: worded as a plan's, with its own 📐 states
  const plan = run.kind === 'plan'
  const mark = plan ? { plan: true as const } : {}
  if (run.state === 'done' || (plan && run.state === 'plan_sent')) return { kind: 'clear' }
  // ⛔ an open ask pins at once, whatever the run is doing meanwhile (Rob: "even while the thread continues to work")
  const open = run.asks.filter(a => a.doneAt === undefined)
  if (open.length) return { kind: 'blocked', since: Math.min(...open.map(a => a.foundAt)), fresh: Math.max(...open.map(a => a.foundAt)), asks: open, ...mark }
  // a run that says it needs a person and names nothing: still a person's to look at
  if ((run.state === 'needs_person' || (plan && run.state === 'blocked')) && run.asks.length === 0) {
    return { kind: 'blocked', since: run.updatedAt, fresh: run.updatedAt, asks: [{ key: 'unnamed', kind: 'other', what: `The ${plan ? 'plan' : 'build'} run says it needs a person but named nothing: open its ticket.`, foundAt: run.updatedAt }], ...mark }
  }
  // ⛔ (0.7.133) the scope waits for its reviewer: pinned at once, due 4 business hours after it was ready
  if (plan && run.state === 'scope_ready') {
    const since = run.scopeAt ?? run.updatedAt
    return { kind: 'scope_ready', since, fresh: since, due: businessDeadline(since, PLAN_SCOPE_DUE_MS) }
  }
  if (!plan && run.state === 'delivered') return { kind: 'delivered', since: run.updatedAt, fresh: run.updatedAt, ...(run.delivery ? { delivery: run.delivery } : {}) }
  const t = run.retry
  const stopped = (why: Extract<BuildVerdict, { kind: 'stopped' }>['why'], at: number): BuildVerdict => ({
    kind: 'stopped', since: at, fresh: at, why, label: t ? retryRule(t.cls).label : 'error', attempt: t?.attempt ?? 0, failed: t?.failed ?? 'the run did not say what failed', tried: t?.tried ?? [], ...mark,
  })
  const working = (retry?: { label: string; attempt: number; retries: number; nextAt: number }): BuildVerdict =>
    plan ? { kind: 'planning', ...(run.state === 'proceed' ? { writing: true as const } : {}), ...(retry ? { retry } : {}) } : { kind: 'building', ...(retry ? { retry } : {}) }
  if (run.state === 'gave_up' || (plan && run.state === 'stopped')) return stopped('gave_up', run.updatedAt)
  if (run.state === 'retrying') {
    if (!t) return stopped('no_detail', run.updatedAt)
    const rule = retryRule(t.cls)
    if (t.attempt > rule.retries) return stopped('over_budget', run.updatedAt)
    const end = t.firstAt + rule.windowMin * MIN
    if (now > end) return stopped('window', end)
    if (Number.isFinite(t.nextAt) && now > t.nextAt + BUILD_MISSED_GRACE_MS) return stopped('missed', t.nextAt + BUILD_MISSED_GRACE_MS)
    return working({ label: rule.label, attempt: t.attempt, retries: rule.retries, nextAt: t.nextAt })
  }
  return working()
}

/**
 * One verdict for a client from all its runs: blocked (every open ask of every blocked run, oldest first) before stopped before
 * (0.7.133) a scope ready to review before delivered before building before planning. `since` is the earliest of the kind that
 * wins, `fresh` the latest. Null: none of them. (0.7.133) A merged blocked verdict is a plan's only when every run in it is one.
 */
export function clientVerdict(vs: readonly BuildVerdict[]): BuildVerdict | null {
  const blocked = vs.filter((v): v is Extract<BuildVerdict, { kind: 'blocked' }> => v.kind === 'blocked')
  if (blocked.length) {
    const asks = blocked.flatMap(v => v.asks).sort((a, b) => a.foundAt - b.foundAt).slice(0, BUILD_ASKS_MAX)
    const plan = blocked.every(v => v.plan === true) ? { plan: true as const } : {}
    return { kind: 'blocked', since: Math.min(...blocked.map(v => v.since)), fresh: Math.max(...blocked.map(v => v.fresh)), asks, ...plan }
  }
  for (const kind of ['stopped', 'scope_ready', 'delivered'] as const) {
    const of = vs.filter(v => v.kind === kind) as BuildPin[]
    if (of.length) {
      const first = of.reduce((a, b) => (b.since < a.since ? b : a))
      return { ...first, fresh: Math.max(...of.map(v => v.fresh)) }
    }
  }
  return vs.find(v => v.kind === 'building') ?? vs.find(v => v.kind === 'planning') ?? null
}

// ---------------------------------------------------------------- 9 AM: still open, raised again

/** When an open stop is raised again each business day: the team's start of day. A setting (`/mm build-raise`). */
export type RaiseSetting = { hour: number; minute: number; tz: string }
/** Rob, 2026-12-14 (brief): 9 AM, the start of the team's workday; the time zone is not confirmed yet, so Eastern until it is. */
export const BUILD_RAISE_DEFAULT: RaiseSetting = { hour: 9, minute: 0, tz: BUSINESS_TZ }

const zoneOk = (tz: string): boolean => {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz })
    return true
  } catch {
    return false
  }
}

/** The setting on record, checked again: anything unreadable is the default. */
export function raiseSettingOf(v: unknown): RaiseSetting {
  if (!v || typeof v !== 'object') return BUILD_RAISE_DEFAULT
  const { hour, minute, tz } = v as Partial<RaiseSetting>
  if (!Number.isInteger(hour) || !Number.isInteger(minute) || typeof tz !== 'string' || (hour as number) < 0 || (hour as number) > 23 || (minute as number) < 0 || (minute as number) > 59 || !zoneOk(tz)) return BUILD_RAISE_DEFAULT
  return { hour: hour as number, minute: minute as number, tz }
}

/** `/mm build-raise 9:00 America/Chicago` (the zone is optional and kept as it was): the setting, or a refusal's words. */
export function raiseArgs(arg: string, was: RaiseSetting): RaiseSetting | string {
  const m = /^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?(?:\s+(\S+))?$/i.exec(arg.trim())
  if (!m) return RAISE_REFUSED
  let hour = Number(m[1])
  const minute = m[2] === undefined ? 0 : Number(m[2])
  const half = m[3]?.toLowerCase()
  if (half) {
    if (hour < 1 || hour > 12) return RAISE_REFUSED
    hour = (hour % 12) + (half === 'pm' ? 12 : 0)
  }
  const tz = m[4] ?? was.tz
  if (hour > 23 || minute > 59 || !zoneOk(tz)) return RAISE_REFUSED
  return { hour, minute, tz }
}
export const RAISE_REFUSED = 'Not changed: say "build-raise <hour>[:<minutes>] [AM|PM] [<time zone>]", for example "build-raise 9:00 America/New_York".'

/** The setting in words: `9:00 AM America/New_York`. */
export const raiseText = (s: RaiseSetting): string => `${((s.hour + 11) % 12) + 1}:${String(s.minute).padStart(2, '0')} ${s.hour < 12 ? 'AM' : 'PM'} ${s.tz}`

/**
 * The latest raise at or before `now`: that time on a business day (Monday to Friday) in the setting's zone. NaN when none in
 * the last eight days (it never is). A stop still open past it is raised again: alerted, and pinned over the person's unpin.
 */
export function raiseMoment(now: number, s: RaiseSetting = BUILD_RAISE_DEFAULT): number {
  if (!Number.isFinite(now)) return NaN
  const p = new Intl.DateTimeFormat('en-US', { timeZone: s.tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(now))
  const g = (t: Intl.DateTimeFormatPartTypes): number => Number(p.find(x => x.type === t)?.value)
  for (let back = 0; back <= 8; back++) {
    const d = new Date(Date.UTC(g('year'), g('month') - 1, g('day') - back))
    const t = wallTime(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), s.hour, s.minute, s.tz)
    if (Number.isFinite(t) && t <= now && isBusinessTime(t, s.tz)) return t
  }
  return NaN
}

/** When a pinning verdict counts as new: its newest ask (or stop), or the latest raise past it while it stays open. */
export function raisedFresh(v: BuildPin, raiseAt: number): number {
  return Number.isFinite(raiseAt) && raiseAt > v.fresh ? raiseAt : v.fresh
}

// ---------------------------------------------------------------- how it reads

/**
 * ⛔ The marks (Rob: "its own color", never red, which is late, nor the call clock's blue). 🚧 blocked or stopped: a barrier,
 * the build cannot pass until a person acts. 📦 the delivery packet is ready. 🔨 building, never pinned. Claude's choice.
 * ⛔ (0.7.133, plan prep §13 item 1, approved: "The planning emoji is 📐") 📐 a plan run: pinned while its scope waits for review,
 * never while it plans. A plan run that stops shares 🚧.
 */
export const BUILD_DOT = { blocked: '🚧', stopped: '🚧', delivered: '📦', building: '🔨', scope_ready: '📐', planning: '📐' } as const
export type BuildDot = (typeof BUILD_DOT)[keyof typeof BUILD_DOT]

/**
 * ⛔ The timer (Rob: "waiting," "1 hour waiting," ... it should go up as the time goes past it): how long the build has waited
 * on a person, in business time as every clock of the bridge's is. Under an hour `waiting`, then `1h waiting` to `23h waiting`,
 * then whole business days, `1d waiting`.
 */
export function waitClock(since: number, now: number): string {
  const span = Number.isFinite(since) && since < now ? businessMsBetween(since, now) : 0
  return span < HOUR ? 'waiting' : span < DAY ? `${Math.min(23, Math.floor(span / HOUR))}h waiting` : `${Math.floor(span / DAY)}d waiting`
}

/**
 * What the name says after the client: `build blocked · needs a login`, `build blocked · 3 asks`, `delivery ready`, `building`;
 * (0.7.133) a plan run's `scope ready to review`, `planning`, `planning · writing the plan`, `plan blocked · needs a login`,
 * `plan stopped · run went quiet`.
 */
export function buildWords(v: BuildVerdict): string {
  switch (v.kind) {
    case 'blocked':
      return `${v.plan ? 'plan' : 'build'} blocked · ${v.asks.length === 1 ? BUILD_ASK_WORDS[(v.asks[0] as BuildAsk).kind] : `${v.asks.length} asks`}`
    case 'stopped': {
      const lead = v.plan ? 'plan stopped' : 'build blocked'
      return v.why === 'missed' || v.why === 'no_detail' ? `${lead} · run went quiet` : v.why === 'window' ? `${lead} · ${v.label}, still failing` : `${lead} · ${v.label}, ${v.attempt + 1} tries`
    }
    case 'scope_ready':
      return 'scope ready to review'
    case 'delivered':
      return 'delivery ready'
    case 'building':
      return v.retry ? `building · retrying ${v.retry.label}` : 'building'
    case 'planning':
      return v.retry ? `planning · retrying ${v.retry.label}` : v.writing ? 'planning · writing the plan' : 'planning'
    default:
      return ''
  }
}

/**
 * The thread's name: `🚧 1h waiting · Acme Legal · build blocked · needs a login`, or (never pinned) `🔨 Acme Legal · building`.
 * (0.7.133) `📐 2h waiting · Acme Legal · scope ready to review`, or (never pinned) `📐 Acme Legal · planning`.
 */
export function buildTitle(v: BuildVerdict, client: string, now: number): string {
  if (buildPins(v)) return `${BUILD_DOT[v.kind]} ${waitClock(v.since, now)} · ${client} · ${buildWords(v)}`
  return buildWorking(v) ? `${BUILD_DOT[v.kind]} ${client} · ${buildWords(v)}` : ''
}

/** A pane row: `🚧 Acme Legal · build blocked · needs a login · 1h waiting`; (0.7.133) `📐 Acme Legal · scope ready to review · 2h waiting`. */
export function buildRow(v: BuildVerdict, client: string, now: number): string {
  if (buildPins(v)) return `${BUILD_DOT[v.kind]} ${client} · ${buildWords(v)} · ${waitClock(v.since, now)}`
  return buildWorking(v) ? `${BUILD_DOT[v.kind]} ${client} · ${buildWords(v)}` : ''
}

/** How long, in words, for a sentence: `under an hour`, `3 hours`, `2 business days`. */
const spanWords = (since: number, now: number): string => {
  const span = Number.isFinite(since) && since < now ? businessMsBetween(since, now) : 0
  if (span < HOUR) return 'under an hour'
  if (span < DAY) {
    const h = Math.min(23, Math.floor(span / HOUR))
    return `${h} hour${h === 1 ? '' : 's'}`
  }
  const d = Math.floor(span / DAY)
  return `${d} business day${d === 1 ? '' : 's'}`
}
const numbered = (items: readonly string[]): string => items.map((t, i) => `(${i + 1}) ${t}`).join(' ')

/**
 * (0.7.133) A moment in New York time, as a sentence says it: `3:00 PM` today, else `Wed 3:00 PM`. queue.ts passes its own
 * `clockText` instead, so the band reads as the rest of the bridge.
 */
export function etWhen(t: number, now: number): string {
  if (!Number.isFinite(t)) return 'soon'
  const day = (ms: number) => new Intl.DateTimeFormat('en-US', { timeZone: BUSINESS_TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms))
  const time = new Intl.DateTimeFormat('en-US', { timeZone: BUSINESS_TZ, hour: 'numeric', minute: '2-digit' }).format(new Date(t))
  return day(t) === day(now) ? time : `${new Intl.DateTimeFormat('en-US', { timeZone: BUSINESS_TZ, weekday: 'short' }).format(new Date(t))} ${time}`
}

/**
 * The band's sentence in the client's thread: why it is pinned, the whole stacked list, and what takes the pin off. One line
 * (the band draws one), its items numbered. `when`: how a time reads (queue.ts passes `clockText`).
 */
export function buildWhy(v: BuildVerdict, client: string, now: number, when: (t: number) => string = t => etWhen(t, now)): string {
  const again = 'Still open at the start of the next workday, it is raised again.'
  const runOf = (plan?: true) => `the ${plan ? 'plan' : 'build'} run for ${client}`
  switch (v.kind) {
    case 'blocked': {
      const n = v.asks.length
      return `Pinned for you: ${runOf(v.plan)} has waited ${spanWords(v.since, now)} on ${n === 1 ? 'one thing' : `${n} things`} only a person can do, and keeps working on the rest meanwhile. ${numbered(v.asks.map(a => a.what))} It unpins once the run sees ${n === 1 ? 'it' : 'them'} done. ${again}`
    }
    case 'stopped': {
      const reason = v.why === 'missed' ? 'it went quiet past its next attempt' : v.why === 'no_detail' ? 'it said it was retrying but not what failed' : v.why === 'window' ? `the ${v.label} kept failing past its retry window` : `the ${v.label} kept failing after ${v.attempt + 1} tries`
      const tried = v.tried.length ? ` Tried: ${numbered(v.tried)}` : ''
      return `Pinned for you: ${runOf(v.plan)} stopped ${spanWords(v.since, now)} ago: ${reason}. What failed: ${v.failed}.${tried} It needs a person to look, and unpins once the run is working again. ${again}`
    }
    // ⛔ (0.7.133, plan prep §6 and §8: "The scope always needs to be looked at.") the whole scope is in the card; Proceed writes the plan
    case 'scope_ready': {
      const due = v.due > now ? `It is due ${when(v.due)}, ${PLAN_SCOPE_DUE_HOURS} business hours after it was ready, so the plan still makes its date.` : `It was due ${when(v.due)}, ${PLAN_SCOPE_DUE_HOURS} business hours after it was ready.`
      return `Pinned for you: the scope for ${client} is ready to review and has waited ${spanWords(v.since, now)}. Read all of it in its card, then press Proceed to write the plan, or say what to change in the card's Changes box (type Reprocess there to run Stage 4 again first). ${due} It unpins once you answer. ${again}`
    }
    case 'delivered': {
      const d = v.delivery
      const videos = d && d.videos > 0 ? `watch its ${d.videos} test video${d.videos === 1 ? '' : 's'}, ` : ''
      const unfixed = d && d.unfixed.length ? `fix what the run could not (${numbered(d.unfixed)}), ` : ''
      return `Pinned for you: the build run for ${client} finished ${spanWords(v.since, now)} ago, and its delivery packet${d?.url ? ` (${d.url})` : ''} is yours: read it, ${videos}${unfixed}then send it. It unpins once the packet is sent.`
    }
    case 'building':
      return v.retry
        ? `Not pinned: the build run for ${client} is retrying a ${v.retry.label} (retry ${Math.max(1, v.retry.attempt)} of ${v.retry.retries}). It pins this thread only if the retries run out or it needs you.`
        : `Not pinned: the build run for ${client} is working. It pins this thread only when it needs you.`
    case 'planning':
      return v.retry
        ? `Not pinned: the plan run for ${client} is retrying a ${v.retry.label} (retry ${Math.max(1, v.retry.attempt)} of ${v.retry.retries}). It pins this thread only if the retries run out or it needs you.`
        : v.writing
          ? `Not pinned: the plan run for ${client} is writing the plan after the scope review. It pins this thread only if it needs you.`
          : `Not pinned: the plan run for ${client} is preparing the scope. It pins this thread when the scope is ready to review, or if it needs you.`
    default:
      return ''
  }
}

/**
 * ⛔ (0.7.155; Rob, 2026-12-22, of a build run that needs the teammate: "it's better if a new thread is spawned in their app that can
 * help with login or asking them the question that needs answering") What a client's new thread is told of the run that opened it, in the
 * person's words. The run stays on the server and goes on by itself: the thread gets it the one thing it waits for. No times here: they
 * change by the minute. '' for a run that needs nobody.
 */
export function buildKickoff(v: BuildVerdict | null | undefined): string {
  if (!buildPins(v)) return ''
  if (v.kind === 'scope_ready') return 'The scope for this client is ready for me to review: that is what this thread is for. Show it to me first.'
  if (v.kind === 'delivered') return `The build run for this client is finished, and its delivery packet${v.delivery?.url ? ` (${v.delivery.url})` : ''} is mine to read, check and send. Show it to me first.`
  const run = v.plan ? 'plan run' : 'build run'
  if (v.kind === 'stopped') return `The ${run} for this client stopped on the server and needs a person to look. What failed: ${v.failed}. Show me that first, with what you recommend.`
  const one = v.asks.length === 1
  return `The ${run} for this client works on the server and waits on me for ${one ? 'one thing' : `${v.asks.length} things`}: ${numbered(v.asks.map(a => a.what))} That is what this thread is for: show me ${one ? 'it' : 'them'} first and help me get ${one ? 'it' : 'them'} done (open the page where I sign in, or ask me the question). Never ask me to type a password here. Leave the rest of the work to the run: it goes on by itself once it sees ${one ? 'this' : 'these'} done.`
}

/**
 * The line the pane lists for a pinning run, among the client's tasks: `Build blocked: <the first ask> (and 2 more)`; (0.7.133)
 * `Review the scope: Proceed, or say what to change`, `Plan blocked: ...`, `Plan stopped: ...`.
 */
export function buildTaskTitle(v: BuildPin): string {
  if (v.kind === 'blocked') return `${v.plan ? 'Plan' : 'Build'} blocked: ${(v.asks[0] as BuildAsk).what}${v.asks.length > 1 ? ` (and ${v.asks.length - 1} more)` : ''}`
  if (v.kind === 'stopped') return `${v.plan ? 'Plan stopped' : 'Build blocked'}: ${v.failed}`
  if (v.kind === 'scope_ready') return 'Review the scope: Proceed, or say what to change'
  return 'Build delivered: read, check and send the delivery packet'
}

/**
 * ⛔ The line the thread shows once its build pin comes off (Rob's brief: "Unpin the moment the person's step is done ... and say
 * so in the thread"): what was done, or that the packet went, and when. A system row the person sees and the model never reads.
 * (0.7.133) `plan`: the pin was a plan run's. `after`: what the client's runs mean now, when the pass still lists the client: a
 * scope review answered with Proceed reads so, and one sent back for changes says the scope is being rendered again.
 */
export function buildUnpinLine(client: string, was: BuildPin['kind'], done: readonly string[], at: number, timeText: string, opts: { plan?: boolean; after?: BuildVerdict | null } = {}): string {
  const run = opts.plan || was === 'scope_ready' ? 'plan' : 'build'
  if (was === 'delivered') return `Unpinned: the delivery packet for ${client} went out (${timeText}).`
  if (was === 'scope_ready') {
    const after = opts.after
    if (after?.kind === 'planning' && after.writing) return `Unpinned: the scope for ${client} is reviewed, and the plan run is writing the plan (${timeText}).`
    if (after?.kind === 'planning') return `Unpinned: the plan run for ${client} is rendering the scope again (${timeText}). It pins this thread again when the new scope is ready.`
    return `Unpinned: the scope for ${client} no longer waits on you (${timeText}).`
  }
  if (was === 'blocked' && done.length) return `Unpinned: the ${run} run for ${client} has what it needed (${done.join('; ')}) and is working again (${timeText}).`
  return `Unpinned: the ${run} run for ${client} no longer needs you (${timeText}).`
}

/** The words `mm help build` gives: the three kinds of stop and the table, for a thread or a person asking. */
export function buildHelpText(raise: RaiseSetting): string {
  const rows = BUILD_RETRY_CLASSES.map(c => {
    const r = BUILD_RETRY[c]
    return `${c} (${r.covers}): ${r.retries} more ${r.retries === 1 ? 'try' : 'tries'} spaced ${r.spacingMin.join(', ')} min, ${r.windowMin} min at most, then pinned`
  })
  return [
    'Build runs (mm-hel1) pin through OW, never through a thread\'s own words:',
    `- 🚧 pinned at once for an ask only a person can do (${BUILD_ASK_KINDS.join(', ')}), whatever else the run is doing; one pin a thread with every open ask in one list, and a timer ("waiting", "1h waiting", ...) that grows until it is done.`,
    `- retried, then 🚧 pinned with what failed and what was tried: ${rows.join('; ')}. A run ${BUILD_MISSED_GRACE_MS / MIN} min past its next attempt with no word is pinned too.`,
    '- never pinned: anything the run handles itself (🔨 building).',
    '- 📦 pinned when the delivery packet is ready, until it is sent.',
    `Still open at ${raiseText(raise)} on a business day, it is raised again. "build-raise <time> [zone]" changes that time on this computer.`,
  ].join('\n')
}

/**
 * (0.7.133) The words `mm help plan` gives: how a plan run (plan prep) pins, whose thread it is, when its scope review is due, and
 * what the card's Proceed, Changes and Reprocess do (design §6, §8).
 */
export function planHelpText(raise: RaiseSetting): string {
  return [
    'Plan runs (plan prep on mm-hel1, started by a payment or an approval) come through the same feed as build runs:',
    `- 📐 "<client> · planning" while the run prepares the scope or writes the plan: never pinned.`,
    `- 📐 pinned at once when the scope is ready, "📐 2h waiting · <client> · scope ready to review", with a timer that grows. It is due ${PLAN_SCOPE_DUE_HOURS} business hours (Monday to Friday, Eastern) after it was ready.`,
    '- 🚧 "plan blocked" or "plan stopped" when the run needs a person or stops, by the build runs\' rules and retry table ("help build").',
    '- Whose thread: the "Make the plan" ticket\'s assignee. Rob makes every plan until he hands the client off after the plan is approved; then it is the client\'s owner.',
    '- The scope card\'s go is "Proceed": one press signs and sends "Proceed with plan <12>" into the thread, which records the scope review and writes the plan. Changes go in the card\'s Changes box (the run changes the scope through a source document, renders it again and pins again); "Reprocess" there runs Stage 4 for the client first.',
    `Still open at ${raiseText(raise)} on a business day, it is raised again ("build-raise" sets that time for build and plan runs alike).`,
  ].join('\n')
}
