// The part of register.tsx that calls the engine (`$`) and keeps no state of its own between calls.
// (0.7.149) Moved out of register.tsx word for word, so register.tsx stays well under Claude Code's 1 MiB limit for a hooks
// module file (over it, the module is not read and the bridge does not load; scripts/check-hooks-module-size.mjs fails CI at 90%).
// Each block keeps the heading of the register.tsx section it came from. register.tsx imports what it uses from here.

import type { EngineInterface } from 'claude-code'
import type { MmBrowser, MmCardAsked, MmFolds, MmLineAsk, MmNotice, MmPeople, MmPerson, MmSession, MmStats, MmTeamNow, MmUsage, MmView, MmYou } from '../types'
import {
  cleanName, cleanTitle, clientInTitle, clockText, goOf, INTERNAL_PROJECTS, isUuid, isVersion, keptPace, needsYouNow, routePage, routePageOf, routePrePick,
  routeSearch, shownText, sourceLink, threadTitleShort, threadWhy,
} from './queue'
import type { Feed, FeedThread, QueueItem } from './queue'
import {
  autoLinkFate, cardedClients, declaredOf, declaredOther, FRESH_SAVING, freshParagraph, freshReading, HANDLER_QUERY, HANDLER_WAIT_MS, handlerOf,
  KICKOFF_PENDING_MS, onlyClients, ownerOf, packageArrived, readyPackages, recordLooksFinished, recordPrs, runState, runWaitsOf, runWaitSuffix, runWaitWhy,
  seenNow, signatureOf, startFillSaid, THREAD_ID,
} from './threads'
import type { AppThread, CacheLife, CostSeen, FirstSeen, Fold, Pairs, Replaced, Row, Sent } from './threads'
import { clientName, displayName, mergeCurrent, SKILL_KEY } from './track'
import type { Current, How, ProjectKind, SkillEntry, TimeRecord } from './track'
import { alerterAccounts, fableSeenFrom, fableSeenWith, hereOf, liveFrom } from './plans'
import type { MmPlans } from './plans'
import { withoutAnswered } from './browser'
import { cardOf, fillWords } from './card'
import { conversationOf, goShaped, humanSaid, packageIdsIn, pageGoOf } from './press'
import { buildPins, buildUnpinLine, buildWorking } from './build-runs'
import { keptStops, storedStops } from './scope-stops'
import type { FeedScopeStop, ScopeStop } from './scope-stops'
import { ALERT_GAP_MS, ALERT_TITLE, alertedOf, ALERTS_SWITCH, alertsOn, planAlerts, SOUND_ASSET, SOUND_GAIN } from './alerts'
import type { AlertPlan, NewPin } from './alerts'
import { tierOf } from './health'
import { needsYouSet } from './you'
import { heldOf, RC_FIX_ASK, RC_PER_THREAD, RC_SETTING_OFF_SAID, RC_TEAM_NO_ONS_SAID, RC_TEAM_OFF_SAID, rcCeiling, rcMemoryN, rcNeeded, rcNowOf } from './rc'
import type { RcMode, RcNow, RcRecord, RcWait } from './rc'
import { capWhy, founderWhy } from './load'
import type { CapHeld } from './load'
import { idleHereOf, idleLinesOf, machineHeaderOf, notePinAnswerOf } from './machine'
import { ranOnServer, serverHostOf } from './room'
import {
  ACTED_MS, ALERTER_STATE, answeredKept, APP_WAIT_MS, asThread, AUTO_START_PAUSE_KEY, awayThread, BROWSER, BROWSER_LINE_MS, BUILD_TOLD_KEEP_MS,
  CAP_EXEMPT_KEEP_MS, CAP_EXEMPT_MAX, capped, CARD_NOT_SHOWN, CARDS_KEEP_MS, CARDS_UP_KEY, CHIPS_MAX, CLAIMS_KEY, COST_KEEP, CURRENT_CHECKS_PER_SYNC,
  CURRENT_KEEP_MS, CURRENT_MAX, currentIn, DAY_MS, desktopOnly, DRAW_FAILED, errorText, feedThreadsOf, FOLDS, HANDED_MAX, HANDOVER_RECORDS, heldUnread,
  inFolder, isClientProject, isFolder, LINE, LINE_KEYS_MAX, listedIn, listSaid, LOOKUPS_PER_SYNC, MARKER, memberText, MENU_LINK_DRAFT, newestOf,
  NO_THREAD_LIST, NOTICE, OWN_RECORD_TRIES, ownerName, PAGE_GO_MESSAGES, PAGE_GO_READ_MS, PANE_QUEUE, PEOPLE, PEOPLE_DONE_MS, PERSON_ORIGINS, PICK_NEXT,
  PICK_NONE, PICK_PREV, pickupOf, PLAN_CARD_WAIT_MS, PLAN_FABLE, promptOf, QUERY_MAX, QUEUE, RC_DEFAULT_PREF, RECORD_FILE, RECORD_MAX_AGE_MS,
  RECORDS_PER_SYNC, replaceCouldApply, replacedIn, roomBusy, sameValue, scheduledRun, SEEN_EVERY_MS, SEEN_PACKAGES, SESS, SESSION_ID, settleMs,
  SHARED_NO_FOLDER, SHARED_NOT_HERE, SHARED_NOT_SYNCED, SHARED_REPAIR_FROM, SHARED_REPAIR_KEY, SHARED_REPAIR_TO, short, sigHash, START_MISSING_KEY,
  STARTING_MS, STATS, STOPS_KEY, storedRec, TEAM_SLACK_MS, TEAMNOW, textOf, THREAD_GONE, TOLD_MAX, USAGE, USAGE_EVERY_MS, USAGE_OPEN_GAP_MS, usageSince,
  usageWantPending, validChips, validHanded, VIEW, waitingLine, WORKING_FRESH_MS, WORKING_REWRITE_MS, workingOf, YOU,
} from './register-pure'
import type {
  Acted, Auto, AutoUpdate, BrowserKept, BuildPinRecord, BuildTold, CardClaims, Chip, Handed, Last, Listed, MarkerRecords, Mcp, PageGoSeen, Pass, Pin,
  RecordFile, Records, RecordSaid, RecordSays, Revived, Room, Said, Seen, SkillStore, StatsKept, TeamKept, TimeMeta, Unpinned, UsageKept, Verb, Working,
} from './register-pure'

// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
export async function mcpJson($: EngineInterface, server: string, tool: string, args: Record<string, unknown>): Promise<unknown> {
  const r = (await $.mcp.call(server, tool, args)) as Mcp
  const text = textOf(r)
  if (r.isError) throw new Error(`${server}.${tool}: ${short(text)}`)
  try {
    return JSON.parse(text.slice(text.search(/[[{]/)))
  } catch {
    return text
  }
}

/**
 * R10 (Rob, 2026-10-13: Start on a client said nothing at all, and no chip came): an app call given at most `ms`
 * to answer. `{ ok: false }` when it has not by then. The call itself goes on (nothing on `$` stops it): a caller
 * that must know how it ended takes `work` itself later. A call that fails before then rejects as it would have.
 */
export async function within<T>($: EngineInterface, work: Promise<T>, ms = APP_WAIT_MS): Promise<{ ok: true; value: T } | { ok: false }> {
  const timer: { cancel?: () => void } = {}
  const timeout = new Promise<{ ok: false }>(resolve => {
    try {
      const t = $.clock.after(ms, () => resolve({ ok: false }))
      timer.cancel = () => t.cancel()
    } catch {
      // no timer here: the call is waited for, as in 0.5.1
    }
  })
  const answered = work.then(value => ({ ok: true as const, value }))
  // a call that fails after the wait ended has nobody left to tell
  answered.catch(() => {})
  try {
    return await Promise.race([answered, timeout])
  } finally {
    timer.cancel?.()
  }
}

/** mcpJson given at most APP_WAIT_MS: what the app answered, or `null` when it did not answer in time. */
export async function mcpJsonWithin($: EngineInterface, server: string, tool: string, args: Record<string, unknown>): Promise<unknown> {
  const r = await within($, mcpJson($, server, tool, args))
  return r.ok ? r.value : null
}

export async function home($: EngineInterface): Promise<string> {
  return (await $.env.get('HOME')) ?? (await $.env.get('USERPROFILE')) ?? ''
}

// ---------------------------------------------------------------- (0.5.5) a newer mod installed on this machine
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.5.5, way (a)) The versions of mm-bridge in the plugin cache: the folder names that are versions. [] when it cannot be listed. */
export async function installedVersions($: EngineInterface): Promise<string[]> {
  const dirs: string[] = []
  try {
    const root = String($.plugin.root ?? '')
    const last = root.split(/[\\/]/).pop() ?? ''
    if (isVersion(last)) dirs.push(root.slice(0, root.length - last.length - 1))
  } catch {
    // no word on this plugin's own folder: the usual place below
  }
  const h = await home($)
  if (h) dirs.push(`${h}/.claude/plugins/cache/massmarket/mm-bridge`)
  for (const dir of dirs) {
    try {
      return (await $.fs.list(dir)).filter(e => e.kind === 'dir' && isVersion(e.name)).map(e => e.name)
    } catch {
      // the next place
    }
  }
  return []
}

export async function token($: EngineInterface): Promise<string> {
  try {
    const t = (await $.fs.read(`${await home($)}/.claude/mm-hooks/token`)).trim()
    if (t) return t
  } catch {
    // no token file: handled below
  }
  throw new Error('not set up on this computer: no tracker token. Run the Massmarket installer from the time tracker extension.')
}

export async function instanceId($: EngineInterface): Promise<string> {
  return String((await $.session.id()) ?? '')
}

/**
 * The app's open threads, or null where the list cannot be had: no app to ask (a terminal session), a call
 * that failed, or an answer that is not a list. ⛔ null is "unknown", never "none".
 *
 * The app's list leaves the calling thread out, so a person with one open thread gets an empty list. An
 * empty list from a call that worked, in a session that knows its own thread, is a list of one: this
 * thread may link, pin and name itself. It is marked not `complete`: ⛔ an empty answer never drops a
 * link, a pin, a title or a record, because it cannot be told from the app answering nothing by mistake.
 */
export async function sessions($: EngineInterface): Promise<Listed | null> {
  return desktopOnly<Listed | null>(async () => {
    // (R10: an app that does not answer in time is no list: unknown, never none)
    const others = await mcpJsonWithin($, 'ccd_session_mgmt', 'list_sessions', { limit: 60 })
    if (!Array.isArray(others)) return null
    const me = asThread(await mcpJsonWithin($, 'ccd_session_mgmt', 'get_session', { session_id: 'self' }))
    if (others.length === 0) {
      if (!me) return null
      // (0.7.136) a list of one is still a full count of what is mid-turn: this thread alone
      await noteWorking($, [{ sid: me.sessionId, running: me.running === true }], await $.clock.now())
      return { threads: [me], complete: false }
    }
    const threads: AppThread[] = []
    for (const raw of [me, ...others]) {
      const t = asThread(raw)
      if (t && !threads.some(x => x.sessionId === t.sessionId)) threads.push(t)
    }
    // (0.7.136) what is mid-turn now, for the cap on threads at once (`roomNow`)
    await noteWorking($, threads.map(t => ({ sid: t.sessionId, running: t.running === true, live: t.live === true })), await $.clock.now())
    return { threads, complete: true }
  }, null)
}

/**
 * One thread, asked for by id: for a linked or pinned thread the app's list left out (the list holds its 60
 * most recent). The thread when it is open; 'gone' ONLY when the app says there is no such thread or shows
 * it archived; 'unknown' for any error, any other answer, or no app to ask. ⛔ Only 'gone' may drop a link,
 * and (0.5.23) the sync's own pass drops one only on `askApp`'s finer answer, checked against the app's record.
 */
export async function lookup($: EngineInterface, sid: string): Promise<AppThread | 'gone' | 'unknown'> {
  const found = await askApp($, sid)
  return found === 'archived' || found === 'notfound' || (typeof found === 'object' && found.isArchived) ? 'gone' : found
}

/**
 * (0.5.23) `lookup`, with its 'gone' told apart: 'archived' when the app shows the thread archived, 'notfound' when
 * the app says it has no such thread. The app answers "not found" for a thread of the person's OTHER Claude profile
 * on this computer as well (checked 2026-10-21: a thread open in one profile is "not found" from a session in the
 * other), so the sync checks a 'notfound' against the app's own record of the thread before it drops anything.
 */
export async function askApp($: EngineInterface, sid: string): Promise<AppThread | 'archived' | 'notfound' | 'unknown'> {
  const noSuchThread = (text: string) => text.includes(sid) && /\bnot found\b/i.test(text)
  try {
    // (R10: no answer in time says nothing about the thread)
    const asked = await within($, $.mcp.call('ccd_session_mgmt', 'get_session', { session_id: sid }) as Promise<Mcp>)
    if (!asked.ok) return 'unknown'
    const r = asked.value
    const text = textOf(r)
    if (r.isError) return noSuchThread(text) ? 'notfound' : 'unknown'
    let raw: Partial<AppThread> | null
    try {
      raw = JSON.parse(text.slice(text.search(/[[{]/))) as Partial<AppThread> | null
    } catch {
      return 'unknown' // an answer that is not a thread says nothing about this one
    }
    if (!raw || typeof raw !== 'object' || raw.sessionId !== sid) return 'unknown'
    // (0.7.28) a scheduled task's run is answered as one, archived too: never a client's own thread to bring back
    if (raw.isArchived && scheduledRun(raw)) return { sessionId: sid, isArchived: true, scheduled: true }
    if (raw.isArchived) return 'archived'
    const thread = asThread(raw)
    return thread ? { ...thread, byId: true } : 'unknown'
  } catch (err) {
    // the call itself was refused: "no such thread" only when that is what the app said, about this thread
    return noSuchThread(errorText(err)) ? 'notfound' : 'unknown'
  }
}

/**
 * (0.7.6) Asks the app to unarchive one thread (`ccd_session_mgmt.unarchive_session`), given at most APP_WAIT_MS:
 * whether it answered without an error in that time. ⛔ The app asks the person first for a thread this session did not
 * start (outside bypass-permissions mode), so a refusal, an error, no answer in time and no app to ask are all false.
 * The call itself may go on after the wait (`within`): a thread it unarchives later is found open by the next sync.
 */
async function unarchive($: EngineInterface, sid: string): Promise<boolean> {
  return desktopOnly(async () => (await within($, mcpJson($, 'ccd_session_mgmt', 'unarchive_session', { session_id: sid }))).ok, false)
}

/**
 * (0.7.6, Rob 2026-10-27: "we should always pin the most recent thread from that client") Brings back a client's newest
 * own thread, which the app here shows archived (`reconcile`): the ask on record first (`mm.revived`, over a fresh copy:
 * a store that refuses it asks the app nothing, so the ask is never repeated on every sync), then the app is asked to
 * unarchive it, then asked for the thread by id. The thread, open, when both answered so; otherwise undefined, and the
 * caller links, pins, names and stamps nothing. One line in the notice log either way, and nothing in the pane.
 */
export async function revive($: EngineInterface, it: QueueItem, sid: string, now: number): Promise<AppThread | undefined> {
  const pid = it.projectId
  const client = cleanName(it.client)
  const put = (ok: boolean | null) =>
    patchStore<Record<string, Revived>>($, 'mm.revived', {}, fresh => {
      delete fresh[sid]
      fresh[sid] = { pid, at: now, ...newestOf(it), ok }
      capped(fresh)
    })
  try {
    await put(null)
  } catch {
    return undefined
  }
  const done = await unarchive($, sid)
  const back = done ? await askApp($, sid) : 'unknown'
  const open = typeof back === 'object' ? back : undefined
  await put(open !== undefined).catch(() => {})
  const why = done ? 'the app unarchived it but does not show it open yet' : 'the app did not unarchive it (refused, failed, or no answer in 15 seconds)'
  await logAuto($, open ? `brought back ${client} (${pid}): unarchived ${sid}, its own thread, to link, pin and name it` : `not brought back ${client} (${pid}) ${sid}: ${why}; asked again only when something newer arrives`)
  return open
}

/**
 * (0.7.10, Rob 2026-10-28: one thread per client; Start only for a client that never had one) Restore thread, on a row
 * (and /mm restore <client>, or the mm tool's `restore` where `kickoffs` said so): the client's own archived thread, as
 * the last sync found it (`Recommendation.archived`), asked back from the app (`revive`) whatever an earlier ask came
 * to. Open again, it is linked to the client as the sync links one it brought back (the bridge's link, `mm.auto`, over
 * fresh copies, and only while the client has no other thread and the thread no other client), and the list brought up
 * to date after the press pins, names and updates it under every rule a linked thread has. When the app does not
 * unarchive it, nothing is linked, and nothing is ever started. `shown`: the thread the row was drawn with.
 */
export async function restoreThread($: EngineInterface, it: QueueItem, last: Last, shown?: string): Promise<string> {
  const client = cleanName(it.client)
  const pid = it.projectId
  const sid = storedRec(last, pid)?.archived
  if (!sid) return `${client} has no archived thread of its own to bring back.`
  if (shown !== undefined && shown !== sid) return THREAD_GONE
  const now = await $.clock.now()
  const back = await revive($, it, sid, now)
  if (!back) return `The app did not bring back ${client}'s thread (refused, failed, or no answer in 15 seconds). Nothing was started: press Restore thread to ask again.`
  let linked = false
  await patchStore<Record<string, string>>($, 'mm.links', {}, links => {
    linked = false
    // (0.7.11) a link to the client's thread in another Claude profile gives way to its own thread here
    const holder = links[pid]
    if ((holder !== undefined && holder !== sid && !awayThread(last, pid, holder)) || Object.entries(links).some(([k, v]) => v === sid && k !== pid)) return false
    linked = true
    if (links[pid] === sid) return false
    links[pid] = sid
  })
  if (linked) {
    await patchStore<Auto>($, 'mm.auto', {}, auto => {
      if (auto[pid]?.sid === sid) return false
      auto[pid] = { sid, miss: 0, made: now }
    })
  }
  const title = cleanTitle(back.title ?? '')
  return linked
    ? `${client}'s own thread is back${title ? `: "${title}"` : ''}. It is linked again, and pinned and named as the list comes up to date.`
    : `${client}'s own thread is back${title ? `: "${title}"` : ''}, but ${client} has another thread now, so it was not linked.`
}

/**
 * (0.7.6) An Update put the client's [mm-link] marker into its thread (pressed: at the start of its body; sent by itself:
 * first of all): recorded as that thread's marker (`mm.marked`, and when, `mm.markedAt`), as the marker of a thread's
 * opening message is (`linkFromMarker`). The thread's own hook never records it: it is the bridge's send, not the
 * person's prompt, and it does not open the thread. So a thread whose link later goes is still the client's own, and is
 * taken back or brought back (`ownThreads`) before the client's row offers Start (Leader Transcend, 10-27).
 * ⛔ Never over another client's marker: a thread that carried two clients' markers is nobody's by itself (B3).
 * The time is the first marker's, as `linkFromMarker` keeps it.
 */
export async function markUpdated($: EngineInterface, pid: string, sid: string, at: number): Promise<void> {
  if (!isUuid(pid) || !THREAD_ID.test(sid)) return
  let markedNow = false
  await patchStore<Record<string, string>>($, 'mm.marked', {}, marked => {
    if (marked[sid] !== undefined) return false
    marked[sid] = pid
    capped(marked)
    markedNow = true
  })
  if (!markedNow) return
  await patchStore<Record<string, number>>($, 'mm.markedAt', {}, times => {
    if (typeof times[sid] === 'number') return false
    times[sid] = at
    capped(times)
  })
}

/**
 * (0.7.27) ⛔ `pace` absent means OW could not read it this time, never that everyone is on track: the reader keeps what it had
 * (`keptPace`), and a read leaves what the next miss keeps. An OW that has never sent the key, and the founder's feed, store
 * nothing and change nothing. A store that fails costs the memory alone, never the feed.
 */
export async function keepStops($: EngineInterface, feed: Feed, now: number): Promise<void> {
  // ⛔ (0.7.141, scope stops; spec A3: "Absent means not known") a feed with no `tickets.scope_stops` key leaves every stop as the
  // last feed that carried it left it, for the same member and up to 24 business hours (`keptStops`); `[]` is read, and none.
  // A store that fails costs the memory alone, never the feed.
  try {
    const member = typeof feed.member === 'string' ? feed.member : ''
    if (!member) return
    const t = feed.tickets && typeof feed.tickets === 'object' ? feed.tickets : null
    if (t && Array.isArray(t.scope_stops)) {
      await $.store.set(STOPS_KEY, { at: now, member, rows: t.scope_stops })
      return
    }
    // a feed with no `tickets` at all is absent too: the kept rows stand in
    const kept = keptStops(await $.store.get(STOPS_KEY), member, now)
    if (kept) feed.tickets = { ...(t ?? {}), scope_stops: kept as FeedScopeStop[] }
  } catch {
    // no memory of the stops this time
  }
}

export async function keepPace($: EngineInterface, feed: Feed, now: number): Promise<void> {
  try {
    if (Array.isArray(feed.pace)) {
      await $.store.set('mm.pace', { at: now, rows: feed.pace })
      return
    }
    const kept = keptPace(await $.store.get('mm.pace'), now)
    if (kept) feed.pace = kept
  } catch {
    // no memory of pace this time
  }
}

export async function storeGet<T>($: EngineInterface, key: string, fallback: T): Promise<T> {
  const v = await $.store.get(key)
  return (v === undefined || v === null ? fallback : v) as T
}

/**
 * ⛔ THE ONE WAY a map or a list that sessions share is written to the store (B1, 2026-10-13: of fifteen
 * threads started within a minute or two, two lost the link their [mm-link] marker wrote).
 *
 * Every desktop thread is a process of its own. The engine reads the store's file afresh on each get and
 * writes ONE key on each set, under a lock (its own source, 2.1.295), so a set never touches another key.
 * But a key is written whole: a session that writes back a map it read earlier takes away whatever another
 * session put into it since (a dozen threads linking themselves; a sync whose pass takes seconds of app
 * calls between its reads and its writes). So the key is read again immediately before the write, `change`
 * makes ONLY its caller's own change to that fresh copy, and it is written at once: nothing is awaited
 * between the read and the write. `change` answers false to write nothing; `stored` tells it whether the
 * store held the key at all. A value of the wrong shape (an older version's, a damaged file) is read as
 * `empty`.
 * The store has no compare-and-set, so two sessions can still meet between that read and that write; what
 * the person's own act wrote is checked again a moment later (`settleLater`).
 */
export async function patchStore<T extends object>($: EngineInterface, key: string, empty: T, change: (fresh: T, stored: boolean) => boolean | void): Promise<T> {
  const v = await $.store.get(key)
  const shaped = v !== null && typeof v === 'object' && Array.isArray(v) === Array.isArray(empty)
  const fresh = (shaped ? v : empty) as T
  if (change(fresh, v !== undefined) === false) return fresh
  await $.store.set(key, fresh)
  return fresh
}

/**
 * Once, 1 to 3 seconds after a write the person's own act made (a marker's link, a session's own pair), it is
 * read again and written again if it is gone: what two sessions meeting between a read and a write can still
 * lose (patchStore), and what a set the engine could not lock in time never wrote. Anything going wrong here
 * is swallowed: the next sync is the fallback.
 */
export function settleLater($: EngineInterface, id: string, check: () => Promise<void>): void {
  try {
    $.clock.after(settleMs(id), () => void check().catch(() => {}))
  } catch {
    // no timer here: nothing is checked again
  }
}

/** A thread linked by the person (a command, a button, a chip's first message) may link itself again later. */
export async function forgetUnlink($: EngineInterface, sid: string): Promise<void> {
  await patchStore<Record<string, number>>($, 'mm.unlinked', {}, unlinked => {
    if (!(sid in unlinked)) return false
    delete unlinked[sid]
  })
}

/** Where the desktop app keeps its record of each thread, by platform. The first folder that lists is used. */
async function recordRoots($: EngineInterface): Promise<string[]> {
  const roots: string[] = []
  const appData = await $.env.get('APPDATA')
  if (appData) roots.push(`${appData.replace(/[\\/]+$/, '')}\\Claude\\claude-code-sessions`)
  const h = await home($)
  if (h) roots.push(`${h}/Library/Application Support/Claude/claude-code-sessions`, `${h}/.config/Claude/claude-code-sessions`)
  return roots
}

/**
 * The second source for "which Claude Code session runs in which thread": the desktop app's own records,
 * the `local_<id>.json` files under its `claude-code-sessions` folder. They exist for every thread, so a thread links itself without
 * having to be opened again first (Rob, 2026-10-12: "Why are none of them linked?").
 *
 * ⛔ READ-ONLY, through the plugin's own file access. From each record ONLY two things are taken: the
 * thread id and `cliSessionId`. Nothing else in a record is kept, logged or sent anywhere, and nothing
 * from these files leaves this computer: the pairs are only compared with the feed's session ids here.
 *
 * ⛔ IT OPENS ONLY WHAT IT NEEDS. A record is opened only when it is the record of a thread the app listed
 * in this sync, not archived, that has no pair in the store yet; at most RECORDS_PER_SYNC in one sync, the
 * most recently modified first; never one not modified in 30 days. What a record said (its session id, or
 * that it gave none) is remembered with its modified time, so it is not opened again until it changes,
 * and each pair found goes into the store with the pairs the sessions wrote. The folder is listed, not
 * read, to find those files. Any error at all (no such folder, a file that cannot be read or parsed, a
 * different shape) is swallowed: what each session wrote down about itself is then the only source.
 */
async function readRecords($: EngineInterface, now: number, live: ReadonlyMap<string, AppThread>, pairs: Pairs): Promise<void> {
  const paired = new Set(Object.values(pairs).map(p => p?.app))
  const need = new Set<string>()
  for (const s of live.values()) if (!s.isArchived && !paired.has(s.sessionId)) need.add(s.sessionId)
  if (!need.size) return
  const seen = await storeGet<Records>($, 'mm.records', {})
  /** What this pass learnt from the records it opened: the only entries it writes. */
  const learnt: Records = {}
  const found: Pairs = {}
  let opened = 0
  for (const root of await recordRoots($)) {
    const sep = root.includes('\\') ? '\\' : '/'
    /** The newest record on disk for each thread that needs one. */
    const newest = new Map<string, { path: string; mtimeMs: number }>()
    const walk = async (dir: string, depth: number): Promise<void> => {
      for (const entry of await $.fs.list(dir)) {
        const path = `${dir}${sep}${entry.name}`
        if (entry.kind === 'dir') {
          // records sit two folders down today; one more level is allowed for
          if (depth < 3) await walk(path, depth + 1).catch(() => {})
          continue
        }
        const app = entry.kind === 'file' ? RECORD_FILE.exec(entry.name)?.[1] : undefined
        if (!app || !need.has(app) || now - entry.mtimeMs > RECORD_MAX_AGE_MS) continue
        const had = newest.get(app)
        if (!had || entry.mtimeMs > had.mtimeMs) newest.set(app, { path, mtimeMs: entry.mtimeMs })
      }
    }
    try {
      await walk(root, 0)
    } catch {
      continue // this platform's folder is not here: try the next
    }
    const unread = [...newest].filter(([app, file]) => seen[app]?.m !== file.mtimeMs).sort((a, b) => b[1].mtimeMs - a[1].mtimeMs)
    const said: Array<{ app: string; cli: string; mtimeMs: number }> = []
    for (const [app, file] of unread.slice(0, RECORDS_PER_SYNC)) {
      let cli = ''
      try {
        const record = JSON.parse(await $.fs.read(file.path)) as { sessionId?: unknown; cliSessionId?: unknown }
        // the record must be this thread's own, and name a session id the hook could have sent
        if ((record.sessionId === undefined || record.sessionId === app) && typeof record.cliSessionId === 'string' && SESSION_ID.test(record.cliSessionId)) {
          cli = record.cliSessionId
        }
      } catch {
        // unreadable, not JSON, too large: this record gives no pair
      }
      opened++
      learnt[app] = seen[app] = cli ? { m: file.mtimeMs, cli } : { m: file.mtimeMs }
      if (cli) said.push({ app, cli, mtimeMs: file.mtimeMs })
    }
    // A record just opened is the app's own word: it wins over a pair a session wrote down. Oldest first,
    // so where two records name one session the more recently modified thread has it.
    // (0.5.9, M1) dated the day it was found, with no `since`: when its thread started is not known from it
    for (const r of said.sort((a, b) => a.mtimeMs - b.mtimeMs)) found[r.cli] = { app: r.app, at: now }
    // A record opened earlier whose pair has since dropped out of the store gives it back without being
    // opened again, unless another thread has that session by now.
    for (const [app, file] of newest) {
      const was = seen[app]
      if (was?.cli && was.m === file.mtimeMs && !pairs[was.cli] && !found[was.cli]) found[was.cli] = { app, at: now }
    }
    break
  }
  if (opened) {
    await patchStore<Records>($, 'mm.records', {}, records => {
      // each written last, so the cap keeps the records most recently opened
      for (const [app, said] of Object.entries(learnt)) {
        delete records[app]
        records[app] = said
      }
      capped(records)
    })
  }
  if (Object.keys(found).length) {
    Object.assign(pairs, found)
    // over a fresh copy: another session may have recorded itself since this pass began
    await patchStore<Pairs>($, 'mm.threads', {}, fresh => void Object.assign(fresh, found))
  }
}

/**
 * (0.7.140) Takes off `mm.shared`, once, each thread put there at or after SHARED_REPAIR_FROM (`withSoleKnown` says why). A
 * thread whose rows really name two projects, or that is marked for one client and declared for another, is put back by the
 * same sync (`sharedNow`), from what the feed shows now. One that is no longer in the feed's 14 days is not: it was put there
 * at most hours before this ran. ⛔ A record dated before the cut is never touched. A write that fails leaves the key unset, so
 * the next sync tries again. Never throws.
 */
export async function repairShared($: EngineInterface): Promise<void> {
  try {
    if (await $.store.get(SHARED_REPAIR_KEY)) return
    const dropped: string[] = []
    await patchStore<Record<string, number>>($, 'mm.shared', {}, fresh => {
      for (const [sid, at] of Object.entries(fresh)) {
        if (typeof at === 'number' && at >= SHARED_REPAIR_FROM && at < SHARED_REPAIR_TO) {
          delete fresh[sid]
          dropped.push(sid)
        }
      }
      if (!dropped.length) return false
    })
    await $.store.set(SHARED_REPAIR_KEY, { at: await $.clock.now(), dropped: dropped.length })
    if (dropped.length) await logAuto($, `shared threads: ${dropped.length} taken off the record of threads shared between clients (put there after OW's session read came back full on 12-15)`)
  } catch {
    // the next sync tries again
  }
}

/**
 * Every known pair: what each session wrote down about itself, and what the app's records gave. The
 * records are looked at only when the feed names at least one session to match.
 */
export async function allPairs($: EngineInterface, now: number, live: ReadonlyMap<string, AppThread>, feedThreads: readonly FeedThread[]): Promise<Pairs> {
  const pairs = await storeGet<Pairs>($, 'mm.threads', {})
  if (!feedThreads.length) return pairs
  try {
    await readRecords($, now, live, pairs)
  } catch {
    // no pairs from the app: the pairs each session records are the only source
  }
  return pairs
}

/**
 * (0.5.23) The app's record files, listed (not read) once in a sync, and only when the sync needs one: for each thread
 * id, its files modified in the last RECORD_MAX_AGE_MS, newest first. Null when no platform's folder lists.
 */
async function listRecords($: EngineInterface, now: number): Promise<Map<string, RecordFile[]> | null> {
  for (const root of await recordRoots($)) {
    const sep = root.includes('\\') ? '\\' : '/'
    const found = new Map<string, RecordFile[]>()
    const walk = async (dir: string, depth: number): Promise<void> => {
      for (const entry of await $.fs.list(dir)) {
        const path = `${dir}${sep}${entry.name}`
        if (entry.kind === 'dir') {
          // records sit two folders down today (one folder per profile); one more level is allowed for
          if (depth < 3) await walk(path, depth + 1).catch(() => {})
          continue
        }
        const app = entry.kind === 'file' ? RECORD_FILE.exec(entry.name)?.[1] : undefined
        if (!app || now - entry.mtimeMs > RECORD_MAX_AGE_MS) continue
        const all = found.get(app) ?? []
        all.push({ path, dir, mtimeMs: entry.mtimeMs })
        found.set(app, all)
      }
    }
    try {
      await walk(root, 0)
    } catch {
      continue // this platform's folder is not here: try the next
    }
    for (const all of found.values()) all.sort((a, b) => b.mtimeMs - a.mtimeMs)
    return found
  }
  return null
}

async function recordOf($: EngineInterface, files: ReadonlyMap<string, readonly RecordFile[]>, sid: string, budget: { left: number }, dir?: string): Promise<RecordSaid | undefined> {
  for (const file of files.get(sid) ?? []) {
    if (dir !== undefined && file.dir !== dir) continue
    if (budget.left <= 0) return undefined
    budget.left--
    try {
      const record = JSON.parse(await $.fs.read(file.path)) as { sessionId?: unknown; isArchived?: unknown; isStarred?: unknown; cliSessionId?: unknown; cwd?: unknown }
      if (record.sessionId === sid && typeof record.isArchived === 'boolean') {
        return {
          archived: record.isArchived,
          dir: file.dir,
          ...(record.isStarred === true ? { starred: true } : {}),
          ...(typeof record.cliSessionId === 'string' && SESSION_ID.test(record.cliSessionId) ? { cli: record.cliSessionId } : {}),
          ...(typeof record.cwd === 'string' && record.cwd.length <= 1000 ? { cwd: record.cwd } : {}),
          finished: recordLooksFinished(record),
          ...(recordPrs(record).open ? { openPr: true as const } : {}),
          ...(recordPrs(record).merged ? { mergedPr: true as const } : {}),
          ...(typeof (record as { lastFocusedAt?: unknown }).lastFocusedAt === 'number' && Number.isFinite((record as { lastFocusedAt: number }).lastFocusedAt) ? { focused: (record as { lastFocusedAt: number }).lastFocusedAt } : {}),
        }
      }
    } catch {
      // unreadable, not JSON, too large: this file says nothing
    }
  }
  return undefined
}

/**
 * (0.5.23) The app's records as one sync reads them: the folders listed at most once, at most RECORDS_PER_SYNC files
 * opened in all, this thread's own record first (to know which folder is this profile's). ⛔ READ-ONLY, as
 * `readRecords`: nothing from a record is kept, logged or sent; the bridge never writes there.
 *   where      `RecordSays`, for a thread the app here said it has no such thread for
 *   elsewhere  for a thread whose record is ONLY in another profile's folder (none in this one's), what that record
 *              says, 'away' or 'archived', without asking the app: the app here cannot see such a thread (it answers
 *              "not found"), so asking it would spend one of LOOKUPS_PER_SYNC for nothing. Undefined for any other
 *              thread, or when this thread's own folder is not known: the app is asked, as before.
 */
export function recordReader(
  $: EngineInterface,
  now: number,
  me: string,
): {
  where: (sid: string) => Promise<RecordSays>
  elsewhere: (sid: string) => Promise<'away' | 'archived' | undefined>
  /** (0.7.11) This profile's folder of records (where this thread's own record is), or undefined when it cannot be told. */
  own: () => Promise<string | undefined>
  /** (0.7.11) What a record this sync already opened said of a thread: no file is opened for it. */
  said: (sid: string) => RecordSaid | undefined
  /**
   * (0.7.20) When the newest record of a thread in THIS profile's own folder was written, by the listing alone (no file of
   * the thread's is opened): undefined when it has none there, or this profile's folder cannot be told.
   */
  hereAt: (sid: string) => Promise<number | undefined>
  /**
   * ⛔ (0.7.44) A switch's handover: what a thread's record in one folder of records (the profile left) says, and when that
   * record was written, from a budget of its own (HANDOVER_RECORDS), so the sync's other reads never starve it. Undefined
   * when there is no such record, it cannot be read, or that budget is spent.
   */
  inFolder: (sid: string, dir: string) => Promise<{ said: RecordSaid; m: number } | undefined>
  /** (0.7.44) Whether a thread has a record in this folder of records, by the listing alone (no file opened), and when it was written. */
  listedIn: (sid: string, dir: string) => Promise<number | undefined>
  /** (0.7.44) What a thread's record says, wherever it is (`topLevelPass`), within the sync's files. */
  read: (sid: string) => Promise<RecordSaid | undefined>
} {
  let files: Promise<Map<string, RecordFile[]> | null> | undefined
  let mine: Promise<string | undefined> | undefined
  const budget = { left: RECORDS_PER_SYNC }
  /** (0.7.44) The handover's own reads. */
  const handover = { left: HANDOVER_RECORDS }
  /** (0.7.11) What each record opened in this sync said. */
  const opened = new Map<string, RecordSaid>()
  const read = async (all: ReadonlyMap<string, readonly RecordFile[]>, sid: string): Promise<RecordSaid | undefined> => {
    const said = await recordOf($, all, sid, budget)
    if (said) opened.set(sid, said)
    return said
  }
  const list = () => (files ??= listRecords($, now).catch(() => null))
  // ⛔ (0.7.127, 12-12: Roman Seges's new thread here was called "in the other profile" 19 hours after the switch, and a second
  // thread was started for him) this thread's own record is read before any other file of the sync, from its budget: `read`
  // never asked for it first, so once the records of the profile left had spent RECORDS_PER_SYNC it went unread, and every
  // linked thread came back away. Every path that opens a file from `budget` waits for it first, so the sync still opens at
  // most RECORDS_PER_SYNC files in all.
  const ownDir = () =>
    (mine ??= (async () => {
      const all = await list()
      if (!all || !me) return undefined
      const tries = { left: Math.min(OWN_RECORD_TRIES, budget.left) }
      const had = tries.left
      const said = await recordOf($, all, me, tries)
      budget.left -= had - tries.left
      if (said) opened.set(me, said)
      return said?.dir
    })())
  return {
    where: async sid => {
      const all = await list()
      if (!all) return 'none'
      const own = await ownDir()
      if (!all.get(sid)?.length) return 'none'
      if (budget.left <= 0) return 'unknown'
      const said = await read(all, sid)
      if (!said) return budget.left <= 0 ? 'unknown' : 'none'
      if (said.archived) return 'archived'
      // (0.7.127) with this profile's own folder unknown, here or away cannot be told (`elsewhere` says nothing either)
      if (own === undefined) return 'unknown'
      return said.dir === own ? 'here' : 'away'
    },
    elsewhere: async sid => {
      const all = await list()
      const files = all?.get(sid)
      if (!all || !files?.length) return undefined
      const own = await ownDir()
      if (own === undefined || files.some(f => f.dir === own)) return undefined
      const said = await read(all, sid)
      // ⛔ (0.7.35, measured on Rob's computer 2026-11-07: 73 of 97 pin records were threads of the profile he left on 11-05, so
      // they spent the sync's files before the links were reached and NextProjectX, due Monday, read neither away nor missing)
      // The listing has already said it has no record here. A file only adds whether it is archived there, and either way the
      // client has no thread in this profile.
      if (!said) return budget.left <= 0 ? 'away' : undefined
      if (said.dir === own) return undefined
      return said.archived ? 'archived' : 'away'
    },
    own: ownDir,
    said: sid => opened.get(sid),
    hereAt: async sid => {
      const all = await list()
      if (!all?.get(sid)?.length) return undefined
      const own = await ownDir()
      return own === undefined ? undefined : all.get(sid)?.find(f => f.dir === own)?.mtimeMs
    },
    inFolder: async (sid, dir) => {
      const all = await list()
      const file = all?.get(sid)?.find(f => f.dir === dir)
      if (!all || !file) return undefined
      const said = await recordOf($, all, sid, handover, dir)
      return said ? { said, m: file.mtimeMs } : undefined
    },
    listedIn: async (sid, dir) => (await list())?.get(sid)?.find(f => f.dir === dir)?.mtimeMs,
    read: async sid => {
      const had = opened.get(sid)
      if (had) return had
      const all = await list()
      if (!all) return undefined
      // (0.7.127) this thread's own record first, so the files read here never leave it unread
      await ownDir()
      return opened.get(sid) ?? read(all, sid)
    },
  }
}

/** What a client's thread has now (Update sent it, or a chip it opened with carried it): written last, so the cap keeps the newest. */
export async function putSent($: EngineInterface, projectId: string, sent: Sent): Promise<void> {
  await patchStore<Record<string, Sent>>($, 'mm.sent', {}, all => {
    delete all[projectId]
    all[projectId] = sent
    capped(all)
  })
}

/** The person made or used this link (Update, /mm link): its thread stays pinned for a day, and a pin they took off it comes back. */
export async function stamp($: EngineInterface, projectId: string, sid: string): Promise<void> {
  const now = await $.clock.now()
  await patchStore<Acted>($, 'mm.acted', {}, acted => {
    for (const [pid, a] of Object.entries(acted)) if (!a || now - a.at >= ACTED_MS) delete acted[pid]
    acted[projectId] = { sid, at: now }
  })
  await pinAgain($, sid)
}

/** The person acted on this thread's client (Update, Start, /mm link): the pin they took off it may come back. */
export async function pinAgain($: EngineInterface, sid: string | undefined): Promise<void> {
  if (!sid) return
  await patchStore<Record<string, Unpinned>>($, 'mm.unpinned', {}, unpinned => {
    if (!(sid in unpinned)) return false
    delete unpinned[sid]
  })
}

/**
 * The link is the person's from here on (Update, /mm link, /mm view, a chip they started), no longer one
 * the bridge made by itself: its thread may show the drafts pane, and the link is not undone by a sync.
 */
export async function claim($: EngineInterface, projectId: string | undefined, sid: string): Promise<void> {
  await patchStore<Auto>($, 'mm.auto', {}, auto => {
    let changed = false
    for (const [pid, a] of Object.entries(auto)) {
      if (pid !== projectId && a?.sid !== sid) continue
      delete auto[pid]
      changed = true
    }
    return changed
  })
}

/**
 * (0.7.38, Rob 2026-11-07: "if one arrives, the side panel should scroll up to the top to see it automatically") The viewer's
 * ready reply packages this thread's pane lists now (`readyPackages`), kept per thread: one it did not list before
 * (`packageArrived`) scrolls the pane to its top, where the client part and Needs you now are. A pane that is not drawn, or a
 * surface that does not scroll it, says why (`deny`) or throws, and nothing else happens. (The test kit has no window to move:
 * its engine answers this call "no implementation", so the tests cover `packageArrived` and the order, not the move.)
 */
export async function revealNewPackages($: EngineInterface, items: readonly QueueItem[]): Promise<void> {
  const ready = readyPackages(items)
  const { value: seen } = await $.state.get(SEEN_PACKAGES)
  const had = Array.isArray(seen) ? seen : null
  if (!had || had.length !== ready.length || had.some((id, n) => id !== ready[n])) await $.state.set(SEEN_PACKAGES, ready)
  if (!packageArrived(had, ready)) return
  try {
    await $.ui.scroll({ in: PANE_QUEUE, to: 'start', block: 'start' })
  } catch {
    // a refused move moves nothing: the package is still drawn at the top
  }
}

/** (0.7.33) The page folded under the card as OW prints it now: a person who opens it reads what the fresh card was checked against. */
export async function foldPage($: EngineInterface, markdown: string | null): Promise<void> {
  const part = await clientPart($)
  if (markdown && part.page && part.page !== markdown) await $.state.set(VIEW, { ...part, page: markdown })
}

// ---------------------------------------------------------------- (0.7.120) signed presses (send-path hardening H4)
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/**
 * (0.7.120, H4) Whether this prompt is the person's go for a page the thread printed, as the send gate reads one (press.ts
 * `pageGoOf`), read before the go enters the thread. ⛔ Only the person's own Enter here (`composer`: what the transcript stores as
 * the human's, the only origin the gate takes): never a plugin's message (the bridge's own card go included), the model's words, a
 * peer, a schedule, a notification, a slash command or a prompt the person does not see as typed. Null for anything else.
 */
export async function pageGoBefore($: EngineInterface, e: { text?: unknown; origin?: unknown; isMeta?: unknown; command?: unknown }): Promise<PageGoSeen | null> {
  if ((e.origin as { kind?: unknown } | undefined)?.kind !== 'composer' || e.isMeta || e.command) return null
  const said = humanSaid(String(e.text ?? ''))
  if (!said || !goShaped(said)) return null
  const read = await within($, $.session.messages({ as: 'api', last: PAGE_GO_MESSAGES }), PAGE_GO_READ_MS)
  if (!read.ok) return null
  const { texts, inputs } = conversationOf(read.value)
  const go = pageGoOf(texts, said)
  return go ? { ...go, ids: packageIdsIn(inputs) } : null
}

/**
 * (0.7.41) Whether a sync is on record and lists the package nowhere: not as a client's package, nor as one held or open. A store
 * that cannot be read answers no, so the row keeps the line it had (ROW_GONE).
 */
export async function offTheLists($: EngineInterface, packageId: string): Promise<boolean> {
  try {
    const last = await storeGet<Last | null>($, 'mm.last', null)
    if (!last || !Array.isArray(last.items)) return false
    return !listedIn(last).some(i => pickupOf(i) === packageId || (i.open ?? null)?.id === packageId || goOf(i)?.packageId === packageId)
  } catch {
    return false
  }
}

/**
 * (0.7.75) Whether the transcript shows this ready answer settled after its call: the person's go (`Send package <12>`, or 0.7.96
 * `Close package <12>`, the words the box
 * sends) or the bridge's note for its tag (DRAW_FAILED, CARD_NOT_SHOWN), told by a version before 0.7.75 kept any record of it. A transcript
 * that cannot be read, or no longer holds the call, settles nothing. Reads only. Never throws.
 */
export async function settledAfter($: EngineInterface, asked: MmCardAsked): Promise<boolean> {
  try {
    const messages = await $.session.messages()
    if (!Array.isArray(messages)) return false
    const at = messages.findIndex(m => m?.role === 'assistant' && (m.toolUses ?? []).some(u => u?.tool_use_id === asked.toolUseId))
    if (at < 0) return false
    // (0.7.96) or `Close package <12>`, the go of a package that only closes; (0.7.133) or `Proceed with plan <12>`, a scope review's
    const gos = [`Send package ${asked.label}`, `Close package ${asked.label}`, `Proceed with plan ${asked.label}`]
    const notes = [DRAW_FAILED(asked.label), CARD_NOT_SHOWN(asked.label)]
    return messages.slice(at + 1).some(m => {
      const text = String(m?.text ?? '').trim()
      return gos.includes(text) || notes.some(n => text.includes(n))
    })
  } catch {
    return false
  }
}

/** The client part as the state holds it; a session an older version left its view in held plain text there. */
export async function clientPart($: EngineInterface): Promise<MmView> {
  const { value } = (await $.state.get(VIEW)) as { value: MmView | string | undefined }
  if (typeof value === 'string') return { text: value, heading: '' }
  if (!value || typeof value.text !== 'string') return { text: '', heading: '' }
  return {
    text: value.text,
    heading: typeof value.heading === 'string' ? value.heading : '',
    ...(typeof value.page === 'string' ? { page: value.page } : {}),
    ...(typeof value.extra === 'string' ? { extra: value.extra } : {}),
    // (0.7.56) the Older toggle, when the part has one
    ...(value.older && typeof value.older.heading === 'string' && value.older.heading && typeof value.older.text === 'string'
      ? { older: { heading: value.older.heading, text: value.older.text } }
      : {}),
  }
}

/**
 * (0.7.36) A session no surface will ever attach to, so that a person can never see the pane in it. Not from the engine's surface
 * calls: measured in a `claude -p` on 2026-11-07, `$.ui.open` answers `no-surface: no surface is attached` and `$.session.surfaces()`
 * is empty, and the engine says the same of any session until a page attaches, as a desktop thread in the background is. So from
 * what `autoPane` goes by: a person's session (`tracks`), not MM_UNATTENDED=1, and no `SINGLE-SESSION` first prompt.
 */
export async function nobodyWatches($: EngineInterface): Promise<boolean> {
  return !(await tracks($)) || Boolean((await sessOf($)).single) || (await $.env.get('MM_UNATTENDED')) === '1'
}

/**
 * A second that costs a hook none of its time: the engine stops the hook's clock while a `$` call is out, except for a
 * `$.clock` wait, whose time is the hook's own (a 20 second wait through `$.clock.sleep` overruns the hook's 10).
 */
export async function aSecond($: EngineInterface): Promise<void> {
  for (const argv of [['sleep', '1'], ['python3', '-c', 'import time; time.sleep(1)'], ['py', '-3', '-c', 'import time; time.sleep(1)']]) {
    try {
      const r = await $.process.run(argv, { timeoutMs: 3_000 })
      if (r.exitCode === 0) return
    } catch {
      // that one is not here; try the next
    }
  }
  await $.clock.sleep(1_000)
}

/** (0.7.122) The thread's folder, absolute: where it started (`$.session.root()`), else where it runs now; '' with neither. */
export async function threadDir($: EngineInterface): Promise<string> {
  for (const where of [() => $.session.root(), () => $.session.cwd()]) {
    const dir = await Promise.resolve()
      .then(where)
      .catch(() => '')
    if (typeof dir === 'string' && (dir.startsWith('/') || /^[A-Za-z]:[\\/]/.test(dir))) return dir
  }
  return ''
}

/** (0.7.122) The client's name as the card names it, else as the last sync lists the package's client; '' with neither. */
export async function clientNameOf($: EngineInterface, packageId: string): Promise<string> {
  const card = await cardOf($)
  if (card.packageId === packageId && (card.client || card.tree?.client)) return card.client || card.tree?.client || ''
  const it = listedIn(await storeGet<Last | null>($, 'mm.last', null)).find(i => pickupOf(i) === packageId)
  return it?.client ?? ''
}

/**
 * (0.7.28) What the mm tool, and (0.7.29) a typed /mm, answer when a command failed: which, why, and the list as last stored
 * when there is one. ⛔ It must answer: a hook that throws is skipped, and the engine then calls the plugin's tool itself,
 * which says only that "no tool.call hook answered this call" (`queue` and `kickoffs`, every sync, on 2026-11-06; `status`
 * runs no sync).
 */
export async function didNotFinish($: EngineInterface, args: string, err: unknown): Promise<string> {
  const said = `/mm ${args.trim() || 'queue'} did not finish: ${errorText(err)}`
  try {
    const last = await storeGet<Last | null>($, 'mm.last', null)
    return last && Array.isArray(last.items) ? `${said}\nFrom the list as last loaded: ${listSaid(last)}` : said
  } catch {
    return said
  }
}

/**
 * (0.7.41) The line the person sees in the chat when a reply package of this thread's client waits in the side pane (Rob,
 * 2026-11-09: "And it's important that the chat tells them a reply package is waiting in the side panel when there is one.").
 * The note above reaches the model, and says no reply is needed, so the person was never told. This is a notice instead: a
 * `system` row of `session.append`, which the person sees and the model never reads, so it starts no turn and costs none. Once
 * for each package in each thread (`mm.told`); the band above the prompt says it too, for as long as the package waits
 * (`waitingLine`). ⛔ The person's own link only, as the note: a thread that linked itself gets nothing in its transcript.
 * ⛔ The send gate reads user and assistant rows alone, so this line can never count as a go or a printed page.
 */
export async function tellWaiting($: EngineInterface, me: string, it: QueueItem): Promise<void> {
  const pkg = pickupOf(it)
  if (!pkg) return
  const told = await storeGet<Record<string, string>>($, 'mm.told', {})
  if (told[me] === pkg) return
  try {
    const r = (await $.session.append({ message: { type: 'system', content: [{ type: 'text', text: waitingLine(it.client) }] } })) as { deny?: unknown } | undefined
    if (r && typeof r === 'object' && r.deny !== undefined) return
  } catch {
    // the band still says it; the next pass tries again
    return
  }
  await patchStore<Record<string, string>>($, 'mm.told', {}, fresh => {
    fresh[me] = pkg
    // the newest TOLD_MAX threads are kept
    for (const old of Object.keys(fresh).slice(0, Math.max(0, Object.keys(fresh).length - TOLD_MAX))) delete fresh[old]
  })
}

/**
 * (0.7.25, Rob asked about 52 times in six weeks why a thread was pinned or not) The band's `why` line in the thread linked
 * to `pid`: the client as the last sync listed it (Needs you, With a teammate or checking), or clear, and the pin record
 * the sync left on the thread (the person's own, or one the bridge put back over their unpin). From the store alone.
 */
export async function whyHere($: EngineInterface, last: Last, pid: string, sid: string, now: number): Promise<string> {
  const listed = [...last.items, ...(Array.isArray(last.teammate) ? last.teammate : []), ...(Array.isArray(last.checking) ? last.checking : [])].find(i => i && i.projectId === pid)
  const record = (await storeGet<Record<string, Pin>>($, 'mm.pins', {}))[sid]
  const pin = record && record.projectId === pid ? record : undefined
  const client = listed?.client ?? pin?.client ?? clientInTitle((await storeGet<Record<string, string>>($, 'mm.titles', {}))[sid] ?? '')
  // ⛔ (0.7.68) while this thread's own declaration pins it (`Pin.waiting`): its kind and its question, here and nowhere else
  const answer = pin?.waiting ? declaredOf(await storeGet<unknown>($, 'mm.waiting', {}))[sid] : undefined
  // ⛔ (0.7.70) while this thread waits on a scheduled run: what it waits on and when it is pinned again, or that a run was missed
  const run = runWaitsOf(await storeGet<unknown>($, 'mm.runwait', {}))[sid]
  if (run) {
    const st = runState(run, now)
    const person = pin ? pin.byUs !== true : false
    const alarm = st.kind === 'missed' || st.kind === 'failed'
    if (alarm || listed) return `${runWaitWhy(run, st)}${!alarm && person ? ' You pinned it yourself, so it stays until you unpin it.' : ''}`
  }
  // (0.7.130) a client listed only for a working build run (🔨) is named, never pinned, so its record is not ours whether or not the
  // person pinned it: its line says only what the run is doing
  // (0.7.141) and likewise a client listed only for a stop that does not pin (🛑: answered, or the owner's view)
  const person = pin ? pin.byUs !== true && listed?.buildOnly !== true && listed?.stopOnly !== true : false
  return threadWhy(listed, client, now, { person, again: pin?.again === true, ...(answer ? { answer } : {}) })
}

// ---------------------------------------------------------------- (0.5.19) Remote Control follows the pin
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.104) Where the desktop app keeps claude_desktop_config.json, by platform: the first that reads is used. */
async function appConfigPaths($: EngineInterface): Promise<string[]> {
  const paths: string[] = []
  const appData = await $.env.get('APPDATA')
  if (appData) paths.push(`${appData.replace(/[\\/]+$/, '')}\\Claude\\claude_desktop_config.json`)
  const h = await home($)
  const xdg = await $.env.get('XDG_CONFIG_HOME')
  if (h) paths.push(`${h}/Library/Application Support/Claude/claude_desktop_config.json`)
  if (xdg) paths.push(`${xdg.replace(/\/+$/, '')}/Claude/claude_desktop_config.json`)
  if (h) paths.push(`${h}/.config/Claude/claude_desktop_config.json`)
  return paths
}

/**
 * (0.7.104) Whether the app starts every new thread with Remote Control: its own setting, read from its file (nothing else in the
 * file is kept). Never throws.
 */
async function appRcDefault($: EngineInterface): Promise<boolean | null> {
  let on: boolean | null = null
  for (const path of await appConfigPaths($)) {
    let text: string
    try {
      text = String(await $.fs.read(path))
    } catch {
      continue
    }
    try {
      const v = (JSON.parse(text) as { preferences?: Record<string, unknown> } | null)?.preferences?.[RC_DEFAULT_PREF]
      on = v === true ? true : v === false ? false : null
    } catch {
      on = null
    }
    break
  }
  return on
}

/** (0.7.104) The press under a red Remote Control dot: the ask above, sent in this thread as the person's own message. */
export async function pressRcFix($: EngineInterface): Promise<void> {
  try {
    await $.prompt.submit({ text: RC_FIX_ASK, asUser: true })
  } catch {
    // the dot stays red; the person can still type it
  }
}

/**
 * (0.5.19, Rob 10-20: "Can you turn Remote Control on when they get pinned? Automatically.") The desktop app never
 * unloads an idle thread that has Remote Control on, so Remote Control is kept to the pinned threads. Whether it
 * follows the pin on this computer: off unless the person typed /mm rc on (`mm.rcpin`). The plugin reaches every
 * teammate's computer, so it is a switch per computer, and off by default.
 */
export async function rcPinOn($: EngineInterface): Promise<boolean> {
  const v = await storeGet<{ on?: unknown } | null>($, 'mm.rcpin', null)
  return v?.on === true
}

/** (0.7.136) How Remote Control works on this computer: `RcMode` in rc.ts. */
export async function rcModeOf($: EngineInterface): Promise<RcMode> {
  const pin = await storeGet<{ on?: unknown } | null>($, 'mm.rcpin', null)
  const on = pin?.on === true
  const team = (await storeGet<Last | null>($, 'mm.last', null))?.founder !== true
  const appDefault = await appRcDefault($)
  if (!team) return { runs: on, team, ons: appDefault === true, appDefault }
  return { runs: on || appDefault === true, team, ons: appDefault === true && pin?.on !== false, appDefault }
}

/** ⛔ (0.7.136) The threads that need the person on this computer (`rcNeeded`): pinned for a client on the last sync's pin report, or waiting on their answer. */
export async function rcNeededNow($: EngineInterface): Promise<Set<string>> {
  const last = await storeGet<Last | null>($, 'mm.last', null)
  const needs = last && Array.isArray(last.items) ? needsYouSet(last.items, last.rowPins, last.at) : new Set<string>()
  return rcNeeded(await storeGet<Record<string, Pin>>($, 'mm.pins', {}), needs, Object.keys(declaredOf(await storeGet<unknown>($, 'mm.waiting', {}))))
}

/**
 * (0.7.132) set_remote_control, as `mcpJson` calls it, except that a refusal also carries the app's words whole (`said`): the
 * error's message keeps 200 characters, as before, and the words that say the box could not be shown come after the thread's id
 * and title, which can be longer.
 */
export async function rcCall($: EngineInterface, sid: string, enabled: boolean): Promise<unknown> {
  const r = (await $.mcp.call('ccd_session_mgmt', 'set_remote_control', { session_id: sid, enabled })) as Mcp
  const text = textOf(r)
  if (r.isError) throw Object.assign(new Error(`ccd_session_mgmt.set_remote_control: ${short(text)}`), { said: text })
  try {
    return JSON.parse(text.slice(text.search(/[[{]/)))
  } catch {
    return text
  }
}

// ---------------------------------------------------------------- (0.7.136) how many threads work at once on this computer
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.136) The plan's tier (health.ts `tierOf`, usage-tier.mjs's numbers), from the session's own figures: normal when there are none. */
export async function planTier($: EngineInterface, now: number): Promise<Pick<CapHeld, 'tier' | 'five' | 'week'>> {
  try {
    const usage = await $.session.usage()
    const t = tierOf(Array.isArray(usage?.rateLimits) ? usage.rateLimits : [], now)
    return t.read ? { tier: t.tier, five: t.five, week: t.week } : { tier: 'normal' }
  } catch {
    return { tier: 'normal' }
  }
}

/** (0.7.136) What a list of the app's threads says is mid-turn, on record for every thread here (written when it changed, or every WORKING_REWRITE_MS). */
export async function noteWorking($: EngineInterface, threads: ReadonlyArray<{ sid: string; running: boolean; live?: boolean }>, now: number): Promise<Working> {
  // (0.7.148) and how many the app holds loaded (`live`), for OW's room (room.ts)
  const next: Working = { at: now, sids: threads.filter(t => t.running).map(t => t.sid).sort(), live: threads.filter(t => t.live).length }
  try {
    const had = workingOf(await $.store.get('mm.working'))
    if (!had || had.sids.join(' ') !== next.sids.join(' ') || had.live !== next.live || !(now - had.at < WORKING_REWRITE_MS)) await $.store.set('mm.working', next)
  } catch {
    // the next list writes it
  }
  return next
}

/** (0.7.136) The threads mid-turn now: the record when it is fresh, else the app's list read now (null: no list to be had, unknown). */
export async function workingNow($: EngineInterface, now: number, fresh = false): Promise<Working | null> {
  const had = workingOf(await $.store.get('mm.working'))
  if (!fresh && had && now - had.at >= 0 && now - had.at < WORKING_FRESH_MS) return had
  // a list of one (this thread alone) is not `complete` for links and pins, but it does count what is mid-turn (`sessions`)
  const listed = await sessions($)
  if (!listed) return had
  return workingOf(await $.store.get('mm.working')) ?? had
}

/**
 * (0.7.136) What the bridge set going besides its claims: each update it sent by itself at or after the list of running threads was
 * read (`since`; one the list already shows counts once, by its thread), and each kickoff handed out whose new thread has not linked
 * yet (`pendingKickoffs`' rule), whenever it was handed: its thread may be starting, or running under an id nobody knows yet.
 */
export async function sentSince($: EngineInterface, now: number, since: number): Promise<string[]> {
  const out: string[] = []
  for (const t of await autoUpdatesOf($)) if (t.ok !== false && Number(t.at) >= since && Number(t.at) <= now && typeof t.sid === 'string') out.push(t.sid)
  const links = await storeGet<Record<string, string>>($, 'mm.links', {})
  for (const k of validHanded(await storeGet<unknown>($, 'mm.kickoffs', []), now)) {
    // still starting (once linked, its thread counts as working from the next list of running threads, at most 90 seconds on)
    if (now - k.at < KICKOFF_PENDING_MS && links[k.projectId] === k.had) out.push(`kick:${k.projectId}`)
  }
  return out
}

/** (0.7.137) Whether this is the founder's computer: the last sync's feed says so. No sync yet: a teammate's, the safe side. */
export async function isFounder($: EngineInterface): Promise<boolean> {
  return (await storeGet<Last | null>($, 'mm.last', null))?.founder === true
}

/**
 * (0.7.136) The notice log's line for updates held at the cap, once per sync on record on this computer (`mm.loadHeld`): which
 * client was next, and why nothing went.
 */
export async function machineHeldNote($: EngineInterface, from: number, client: string, pid: string, r: Room): Promise<void> {
  let mine = false
  await patchStore<{ at?: number }>($, 'mm.loadHeld', {}, fresh => {
    if (fresh.at === from) return false
    fresh.at = from
    mine = true
  }).catch(() => {})
  if (mine) await logAuto($, `held at this computer's cap: ${roomBusy(r)} working of ${r.cap} at once (${r.founder ? founderWhy(r.held) : capWhy(r.held)}); ${client} (${pid}) is next, and every update waits in pin order, soonest due first, for room`)
}

/**
 * ⛔ (0.7.119, 12-03 switch fix 8: "a pinned non-client lane outranks a client thread with no clock") The threads `rcPlan` ranks
 * last (`low`): each one the bridge pinned for a client (`mm.pins`, `byUs`, not internal) whose client has nothing on the Needs-you
 * list (`needsYouNow`) in the last sync. A project the skill map files as internal ops or self-funnel, or one of INTERNAL_PROJECTS,
 * is never a client's. Nothing on record: none.
 */
export async function rcLowThreads($: EngineInterface): Promise<Set<string>> {
  const out = new Set<string>()
  try {
    const pins = await storeGet<Record<string, Pin>>($, 'mm.pins', {})
    const last = await storeGet<Last | null>($, 'mm.last', null)
    const items = last && Array.isArray(last.items) ? last.items : []
    const clocked = new Set(items.filter(it => it && needsYouNow(it)).map(it => it.projectId))
    const kinds = new Map((await skillList($).catch(() => [])).map(x => [x.project_id, x.kind] as const))
    for (const [sid, p] of Object.entries(pins)) {
      if (!p || typeof p !== 'object' || p.byUs !== true || p.internal === true || !isUuid(p.projectId)) continue
      if (INTERNAL_PROJECTS.has(p.projectId) || (kinds.has(p.projectId) && kinds.get(p.projectId) !== 'client')) continue
      if (!clocked.has(p.projectId)) out.add(sid)
    }
  } catch {
    // no record to read: every pinned thread ranks by its use alone, as before
  }
  return out
}

/**
 * (0.7.87) What /mm status says of Remote Control: whether it follows the pin; while it does, the cap now, the computer's
 * memory size and how short memory is (`mm.rccap`), how many threads are on the bridge's record, and one line for each
 * thread the app refused or did not answer, with why and until when.
 */

/** (0.7.104) `mm.rcnow`, written only when the count, the cap or the app's default changed. */
export async function rcNowWrite($: EngineInterface, next: RcNow): Promise<void> {
  const had = rcNowOf(await $.store.get('mm.rcnow'))
  if (had && had.on === next.on && had.cap === next.cap && had.app === next.app) return
  await $.store.set('mm.rcnow', next)
}

/**
 * (0.7.104) What /mm status says of the app's default: nothing while it is off or left out; while it is on, that it is, and what the
 * person can do. ⛔ (0.7.132) Only where /mm rc is off: with it on, the default on is the setup intended and the bridge caps it, and
 * the bridge no longer asks the app to turn it off (so `mm.rcdefault`, which recorded that ask, is no longer read).
 */
async function rcDefaultLines($: EngineInterface): Promise<string[]> {
  if ((await appRcDefault($)) !== true) return []
  return ['app default for new threads: Remote Control on · every new thread starts with it and the app never unloads those, so they fill this computer\'s memory · press Turn it off under the red Remote Control dot in the side pane, or ask Claude to turn off "Connect new sessions to Remote Control"']
}

export async function rcStatusLines($: EngineInterface): Promise<string[]> {
  const mode = await rcModeOf($)
  // ⛔ (0.7.136) a teammate's computer where the pass does not run: the app's default is off and /mm rc is not on
  if (!mode.runs && mode.team) return [RC_TEAM_OFF_SAID]
  if (!mode.runs) return ['remote control follows the pin: off', ...(await rcDefaultLines($))]
  const held = heldOf(await $.store.get('mm.rccap'))
  const counted = rcNowOf(await $.store.get('mm.rcnow'))
  const shaped = (v: unknown) => (v !== null && typeof v === 'object' && !Array.isArray(v) ? v : {}) as Record<string, unknown>
  const record = shaped(await $.store.get('mm.rc')) as RcRecord
  const waits = shaped(await $.store.get('mm.rcwait')) as RcWait
  const now = await $.clock.now()
  const gb = (b: number) => `${(b / 2 ** 30).toFixed(1)} GB`
  // (0.7.111) what memory alone allows, and the ceiling at 5 in 8 of the threads the app keeps loaded (`rcCeiling`)
  const memory = !held ? '' : held.available === undefined ? 'memory could not be read, so the last number is kept' : `${gb(held.available)} available now, ${gb(held.reserve ?? 0)} kept back, ${Math.round(RC_PER_THREAD / 2 ** 20)} MB a thread: memory allows ${rcMemoryN(held.available, held.reserve ?? 0)}${held.total ? `, the app's ceiling ${rcCeiling(held.total)}` : ''}${held.read ? '' : ' (the last reading; memory could not be read now)'}`
  const own = Object.entries(record).filter(([, e]) => e && typeof e === 'object' && !e.person)
  // (0.7.104) the live count beside the number this computer allows
  const liveCount = `${counted ? counted.on : 'not counted yet'} on now, this computer allows ${held?.n ?? 0}`
  // ⛔ (0.7.136) a teammate's computer: only the threads that need them
  const head = mode.team ? 'remote control follows the threads that need you: on' : 'remote control follows the pin: on'
  const which = mode.team ? `thread${held?.n === 1 ? '' : 's'} that need you` : `pinned thread${held?.n === 1 ? '' : 's'}`
  const lines = [!held ? `${head} · memory not checked yet · ${own.length} on the bridge's record` : `${head} · ${liveCount} · the ${held.n} most recently used ${which} (${memory})${held.cand !== undefined ? ` · ${held.cand} is waiting for a second pass to agree` : ''} · ${own.length} on the bridge's record`]
  if (mode.team && !mode.ons && mode.appDefault === true) lines.push(RC_TEAM_NO_ONS_SAID)
  // ⛔ (0.7.132) E: the app's default not on (off, left out, or its file unreadable): the bridge switches no thread on
  if ((await appRcDefault($)) !== true) lines.push(RC_SETTING_OFF_SAID)
  // (0.7.92) a kept switch-on is not on yet: its thread is under "remote control waiting"
  const onNow = own.filter(([, e]) => !e.kept)
  if (onNow.length) lines.push(`remote control on, from the bridge: ${onNow.map(([sid, e]) => (e.title ? `"${e.title}"` : sid)).join(', ')}`)
  for (const [sid, w] of Object.entries(waits)) {
    if (!w || typeof w !== 'object') continue
    // ⛔ (0.7.132) D: a box refusal, as long as it is on record: it is not asked again by time, so it says what asks it again
    if (w.box === true) {
      lines.push(`remote control waiting: ${w.title || sid} · ${w.why || 'no reason kept'} · not asked again while it stays pinned: asked again once it is unpinned and pinned again${w.unset === true ? ', or once the app\'s setting "Connect new sessions to Remote Control" is on again' : ''}`)
      continue
    }
    if (!(Number(w.until) > now)) continue
    const until = Number(w.until)
    const when = Number.isFinite(until) && Math.abs(until) <= 8.64e15 ? new Date(until).toISOString() : 'later'
    lines.push(`remote control waiting: ${w.title || sid} · ${w.why || 'no reason kept'} · asked again after ${when}, or once it is used`)
  }
  // ⛔ (0.7.132) B: no line of the app's default here: with /mm rc on, the default on is the setup intended (`rcDefaultLines` is for /mm rc off)
  return lines
}

/**
 * (0.7.115) /mm status: one line per Queued wait on record on this computer (`mm.runwait`): the thread's title as the app lists it
 * now (its session id when the app does not list it, or there is no app to ask), what the automation does, and where the wait
 * stands (`runWaitSuffix`). No wait on record: no line, and the app is not asked.
 */
export async function queuedStatusLines($: EngineInterface): Promise<string[]> {
  const waits = runWaitsOf(await storeGet<unknown>($, 'mm.runwait', {}))
  if (!Object.keys(waits).length) return []
  const now = await $.clock.now()
  const listed = await sessions($).catch(() => null)
  const titles = new Map((listed?.threads ?? []).map(t => [t.sessionId, typeof t.title === 'string' ? short(t.title).trim() : ''] as const))
  return Object.entries(waits).map(([sid, w]) => `queued: ${titles.get(sid) || sid} · ${w.what} · ${runWaitSuffix(runState(w, now), now)}`)
}

// ---------------------------------------------------------------- (0.7.73) the "You" strip
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.73) A dot of the strip pressed: its line opens under the strip, and a second press closes it. Nothing else. */
export async function pressYou($: EngineInterface, key: MmYou['dots'][number]['key']): Promise<void> {
  const { value: had } = await $.state.get(YOU)
  if (!had) return
  const { open: _was, ...rest } = had
  await $.state.set(YOU, had.open === key ? rest : { ...rest, open: key })
}

// ---------------------------------------------------------------- (0.7.71) alerts: a new pin notifies, a pin or a package sounds
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.71) Whether this session may alert: a person's, never a `-p` run, never one where MM_UNATTENDED=1 is set. */
export async function mayAlert($: EngineInterface): Promise<boolean> {
  const sess = await sessOf($)
  return !(sess.interactive === false || sess.unattended === true || (await $.env.get('MM_UNATTENDED')) === '1')
}

/**
 * (0.7.71) The alerts of one pass (alerts.ts, which says why and when), worked out from the sync record before it (`before`): the record
 * rides on the sync record this pass writes (`last.alerted`), so two threads that sync one after the other alert once, and a pass that
 * has nothing to raise makes no store call of its own. The switch (`/mm alerts off`) is read only when the pass could alert; off, the
 * record is still kept. Null in a session that never alerts (a `-p` run, MM_UNATTENDED=1): the record before it is carried as it was.
 */
export async function alertPlan($: EngineInterface, o: { now: number; before: Last | null; pins: readonly NewPin[]; ready: readonly string[] }): Promise<AlertPlan | null> {
  if (!(await mayAlert($))) return null
  const had = alertedOf(o.before?.alerted)
  const quiet = !o.before || typeof o.before.at !== 'number' || o.now - o.before.at > ALERT_GAP_MS
  const on = had !== null && !quiet ? alertsOn(await $.store.get(ALERTS_SWITCH)) : true
  return planAlerts(had, { now: o.now, quiet, on, pins: o.pins, ready: o.ready })
}

/** (0.7.71) One notification through the person's own channel (`$.ui.notify`); one the engine refuses, or cannot raise, is let go. */
export async function notifyOnce($: EngineInterface, text: string, key: string): Promise<void> {
  try {
    await $.ui.notify(text, { title: ALERT_TITLE, key })
  } catch {
    // no channel here, or a hook refused it: the pin stands
  }
}

/** (0.7.71) The bridge's own sound, once, not waited for: a clip that cannot play on this computer plays nothing. */
export function playArrival($: EngineInterface): void {
  try {
    void Promise.resolve($.audio.play({ asset: SOUND_ASSET }, { gain: SOUND_GAIN })).catch(() => {})
  } catch {
    // no player here
  }
}

/**
 * The name of a client the feed knows only by its id, for a sentence: from what `ownerName` reads (a pin
 * record of the bridge's for that client, else the name the bridge gave the thread linked to it), failing
 * those `client <first 8 characters of the id>`. Its thread's name is asked of the app only when it is linked.
 */
export async function nameOfId($: EngineInterface, projectId: string): Promise<string> {
  const pins = await storeGet<Record<string, Pin>>($, 'mm.pins', {})
  const pin = Object.values(pins).find(p => p?.projectId === projectId)
  const linked = (await storeGet<Record<string, string>>($, 'mm.links', {}))[projectId]
  const thread = linked && THREAD_ID.test(linked) ? await desktopOnly(async () => asThread(await mcpJson($, 'ccd_session_mgmt', 'get_session', { session_id: linked })), null) : null
  return ownerName(projectId, [], pin, thread?.title) || `client ${projectId.slice(0, 8)}`
}

// ---------------------------------------------------------------- what a button or a command does
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/**
 * (0.7.100) The one app call that puts up a card, `mintChip`'s since 0.7.34 and `mm cards`': start_session's proposal
 * (own_initiative: "only shows the user a proposal card and starts nothing") where the session has start_session and not
 * spawn_task, else spawn_task's chip. Made by the bridge, it shows with no Allow before it (measured 2026-12-02). It carries no
 * folder: the app refuses a proposal that does.
 */
export function proposeCall($: EngineInterface, tools: { start: boolean; spawn: boolean }, card: { title: string; tldr: string; prompt: string; background: string }): Promise<Mcp> {
  return (
    tools.start && !tools.spawn
      ? $.mcp.call('ccd_session', 'start_session', { initiation: 'own_initiative', context: 'fresh', title: card.title, prompt: card.prompt, background: card.background })
      : $.mcp.call('ccd_session', 'spawn_task', { title: card.title, tldr: card.tldr, prompt: card.prompt })
  ) as Promise<Mcp>
}

// ---------------------------------------------------------------- (0.7.141) the bridge starts a missing client thread itself
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.141) Whether the bridge starts missing client threads on this computer: on unless turned off. */
export async function startMissingOn($: EngineInterface): Promise<boolean> {
  return (await storeGet<{ on?: unknown } | null>($, START_MISSING_KEY, null))?.on !== false
}

/** (0.7.141) The switch in words, for `/mm autostart` and `/mm status`: on, off, or on with starts paused after one that did not work. */
export async function autoStartLine($: EngineInterface): Promise<string> {
  if (!(await startMissingOn($))) return 'Autostart of missing client threads is off on this computer (Start cards only)'
  const pause = await storeGet<{ until?: unknown; why?: unknown } | null>($, AUTO_START_PAUSE_KEY, null)
  const now = await $.clock.now()
  if (Number(pause?.until) > now) return `Autostart of missing client threads is on, but paused until ${new Date(Number(pause?.until)).toISOString()} after a start that did not work (${String(pause?.why ?? '').slice(0, 160)}): Start cards meanwhile`
  return 'Autostart of missing client threads is on on this computer'
}

/** (0.7.141) A kickoff on record (`handOut`) taken back: the start it was for did not happen. */
export async function dropHanded($: EngineInterface, projectId: string, prompt: string): Promise<void> {
  await patchStore<unknown[]>($, 'mm.kickoffs', [], raw => {
    const kept = (raw as Array<Partial<Handed> | null>).filter(k => !(k && k.projectId === projectId && k.prompt === prompt))
    if (kept.length === raw.length) return false
    raw.splice(0, raw.length, ...kept)
  })
}

// ---------------------------------------------------------------- (0.7.100) the switch routine's start cards, all at once
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/**
 * ⛔ (0.7.119, 12-03 switch fix 5) The clients whose switch card `mm cards` put up since the switch into this profile (`mm.profile`'s
 * `since`), by any thread, less than CARDS_KEEP_MS ago: the away line and `kickoffs` leave them out. Empty when nothing is on record.
 */
export async function cardedSince($: EngineInterface, now: number): Promise<Set<string>> {
  try {
    const profile = await storeGet<{ since?: unknown } | null>($, 'mm.profile', null)
    return cardedClients(await $.store.get(CARDS_UP_KEY), now, CARDS_KEEP_MS, Number(profile?.since) || 0)
  } catch {
    return new Set()
  }
}

// ---------------------------------------------------------------- (0.5.7) the automatic switch; (0.5.24) no thread starts by itself
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/**
 * (0.5.7) Whether the bridge acts by itself on this computer: on unless the person typed /mm auto off. (0.5.11) It
 * updates a client's thread by itself (`autoUpdates`). (0.5.24) It starts no thread by itself either way; (0.7.34) a client
 * with no thread gets its card (`needsFor`), on or off, and the person starts it.
 */
export async function autoStartOn($: EngineInterface): Promise<boolean> {
  const v = await storeGet<{ on?: unknown } | null>($, 'mm.autostart', null)
  return v?.on !== false
}

/**
 * (0.5.7) One line in the bridge's notice log (`~/.claude/mm-hooks/bridge-notices.log`, the last 500 lines) for every
 * thread updated by itself, or not updated, (0.5.24) every Start card put up, and (0.5.25) every kickoff handed to Claude
 * on the person's words (`kickoffs`): the client, what it carried and why, so it can be audited.
 */
export async function logAuto($: EngineInterface, line: string): Promise<void> {
  try {
    const path = `${await home($)}/.claude/mm-hooks/bridge-notices.log`
    let had = ''
    try {
      had = await $.fs.read(path)
    } catch {
      // a first line
    }
    const lines = `${had}${new Date(await $.clock.now()).toISOString()} ${line}\n`.split('\n').filter(Boolean).slice(-500)
    await $.fs.write(path, `${lines.join('\n')}\n`)
  } catch {
    // the log is for audit: its failure stops nothing
  }
}

// ---------------------------------------------------------------- (0.5.11) client threads the bridge updates by itself
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.5.11) The updates on record (every session's). */
export async function autoUpdatesOf($: EngineInterface): Promise<AutoUpdate[]> {
  const list = await storeGet<AutoUpdate[]>($, 'mm.autoupdates', [])
  return Array.isArray(list) ? list.filter(t => t && typeof t === 'object') : []
}

/** (0.7.99) The keys an update past the caps used, on record for CAP_EXEMPT_KEEP_MS whatever became of the update. */
export async function useExempt($: EngineInterface, keys: readonly string[], now: number): Promise<void> {
  await patchStore<Record<string, number>>($, 'mm.capExempt', {}, all => {
    for (const [k, v] of Object.entries(all)) if (!(now - Number(v) < CAP_EXEMPT_KEEP_MS)) delete all[k]
    for (const k of keys) {
      delete all[k]
      all[k] = now
    }
    capped(all, CAP_EXEMPT_MAX)
  })
}

/**
 * (0.5.11, review of PR #15, F3) What this bridge has seen of each client on the person's own list, brought up to the
 * sync on record (`seenNow`): since when it has had exactly what it has now, and since when its mail has waited. A
 * client off the list is forgotten. Written only when something changed.
 */
export async function recordSeen($: EngineInterface, last: Last): Promise<Record<string, FirstSeen>> {
  return patchStore<Record<string, FirstSeen>>($, 'mm.firstSeen', {}, all => {
    const before = JSON.stringify(all)
    const on = new Set<string>()
    for (const it of last.items) {
      if (!isUuid(it.projectId)) continue
      on.add(it.projectId)
      const prev = all[it.projectId]
      all[it.projectId] = seenNow(prev && typeof prev === 'object' ? prev : undefined, it, sigHash(signatureOf(it)), last.at)
    }
    for (const pid of Object.keys(all)) if (!on.has(pid)) delete all[pid]
    return JSON.stringify(all) !== before
  })
}

/**
 * (0.7.14, Rob 2026-10-30: "if a new thread is recommended, the chip should show up in the old thread, and it should be
 * pinned") What an update sent by itself into a client's thread carries last when a fresh thread would save on it.
 * (0.7.78, Rob 2026-11-25: the chip follows the thread's cost to keep going, never so as to abandon a hard task) That is
 * when a fresh thread would save FRESH_SAVING or more of the next calls (`freshReading`, from the note the thread keeps of
 * itself, `mm.cost`, found by the Claude Code session this computer paired with it, `mm.threads`): one that has sat past
 * its cache's hour from 359K tokens (0.7.109; 250K before, when a fresh thread was weighed without the client's skills),
 * one being worked on in practice never. No transcript is read or even stat'ed any more.
 * The paragraph asks the thread to put up a card for a fresh one (`freshParagraph`); the card waits in the old thread for
 * the person's click, and the thread it starts takes the client's link, and so its pin. '' below the line, or for a
 * thread with no note yet. ⛔ Nothing is started here or by the bridge: the person clicks the card or not (R5).
 */
export async function freshNote($: EngineInterface, sid: string, found: AppThread, it: QueueItem): Promise<string> {
  try {
    const pairs = await storeGet<Pairs>($, 'mm.threads', {})
    const cli = Object.entries(pairs)
      .filter(([, p]) => p && p.app === sid)
      .sort((a, b) => Number(b[1].at) - Number(a[1].at))[0]?.[0]
    if (!cli) return ''
    const reading = freshReading((await storeGet<CostSeen>($, 'mm.cost', {}))[cli], found.lastActivityAt, await $.clock.now())
    return reading && reading.saving >= FRESH_SAVING ? freshParagraph(cleanName(it.projectName) || cleanName(it.client), reading) : ''
  } catch {
    // no note to read: the update goes without it
    return ''
  }
}

export async function noteCost($: EngineInterface, usage?: { ephemeral_1h_input_tokens?: number; ephemeral_5m_input_tokens?: number }): Promise<void> {
  const cli = await instanceId($)
  if (!cli) return
  const now = await $.clock.now()
  let tokens: number | undefined
  try {
    tokens = (await $.session.usage()).context.tokens
  } catch {
    tokens = undefined
  }
  await patchStore<CostSeen>($, 'mm.cost', {}, all => {
    const was = all[cli]
    const life: CacheLife = usage?.ephemeral_1h_input_tokens ? '1h' : usage?.ephemeral_5m_input_tokens ? '5m' : was?.life === '5m' ? '5m' : '1h'
    const t = tokens ?? (typeof was?.tokens === 'number' ? was.tokens : undefined)
    delete all[cli]
    all[cli] = t ? { at: now, life, tokens: t } : { at: now, life }
    capped(all, COST_KEEP)
  })
}

// ---------------------------------------------------------------- (0.7.44) client threads are top-level threads
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.44) A thread was asked to detach itself now (`mm.detachAsked`, thread → when), by the note or an update that carried the step. */
export async function noteDetachAsked($: EngineInterface, sid: string, at: number): Promise<void> {
  await patchStore<Record<string, number>>($, 'mm.detachAsked', {}, fresh => {
    delete fresh[sid]
    fresh[sid] = at
    capped(fresh)
  })
}

// ---------------------------------------------------------------- (0.7.108) a thread the person placed under a parent stays there
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/**
 * ⛔ (0.7.108) Threads the app refused a detach for because the person placed them under their parent, on record for good
 * (`mm.userPlaced`, thread → when it was learnt; over a fresh copy, an entry never written over). Each new one is logged once.
 */
export async function noteUserPlaced($: EngineInterface, sids: readonly string[], at: number): Promise<void> {
  const ids = sids.filter(sid => THREAD_ID.test(sid))
  if (!ids.length) return
  const added: string[] = []
  await patchStore<Record<string, number>>($, 'mm.userPlaced', {}, fresh => {
    for (const sid of ids) {
      if (Object.hasOwn(fresh, sid) || added.includes(sid)) continue
      fresh[sid] = at
      added.push(sid)
    }
    if (!added.length) return false
    capped(fresh)
  })
  for (const sid of added) await logAuto($, `top level: ${sid} was placed under its parent by the person: never asked to detach itself again`)
}

// ---------------------------------------------------------------- (0.7.90) finished children of a pinned thread are archived
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/**
 * (0.5.25, Rob 10-22) A Start press, Start missing threads, /mm start <client> and /mm start all: the person's own
 * words put in the prompt box (`$.prompt.fill`), for them to send with Enter. On that turn (one the person typed, the
 * only kind on which Claude.app starts a thread) the model calls the mm tool's `kickoffs` and starts each thread with
 * start_session, `user_asked`; the app asks the person to allow each one. ⛔ A draft of the person's in the box is never
 * written over: the press says what to send instead. Where no box takes the words, it says what to type.
 */
export async function fillStart($: EngineInterface, words: string, all: boolean): Promise<string> {
  let how: 'filled' | 'draft' | 'none' = 'none'
  try {
    const box = await $.prompt.read()
    const draft = String(box?.text ?? '').trim()
    if (draft === words) how = 'filled'
    else if (draft) how = 'draft'
    else how = (await $.prompt.fill({ text: words, mode: 'replace' })).isFilled ? 'filled' : 'none'
  } catch {
    how = 'none'
  }
  return startFillSaid(words, all, how)
}

/**
 * (0.7.10) The clients whose kickoff `kickoffs` handed out in the last KICKOFF_PENDING_MS (`mm.kickoffs`) and whose link
 * is still the one they had then: their new thread has not linked itself yet (or was not started). Read from the store,
 * so `kickoffs` holds a pending client back in every thread on this computer, the one that handed it out included.
 */
export async function pendingKickoffs($: EngineInterface, links: Readonly<Record<string, string>>, now: number): Promise<Set<string>> {
  const out = new Set<string>()
  for (const k of validHanded(await storeGet<unknown>($, 'mm.kickoffs', []), now)) {
    if (now - k.at < KICKOFF_PENDING_MS && links[k.projectId] === k.had) out.add(k.projectId)
  }
  return out
}

/**
 * (0.7.10, 10-28: kickoffs handed out `/Users/robeason/Projects/claude-plugins/plugins/mm-bridge`, the asking thread's
 * shell folder after a `cd`) The folder a client's new thread starts in: the member's client-thread folder, never the
 * shell folder of the thread that asks. Rob, 10-29: the team works from the one folder they allowed the time tracker
 * to track, so it must never land outside that. In order:
 *   1. the folder the sync last found the member's linked client threads in (`mm.folder`), when it is the tracked folder
 *      or inside it (or nothing on this computer says which folders are tracked);
 *   2. the tracked folder itself: the first folder of the hook's consent (`~/.claude/mm-hooks/consent.json`, its
 *      `allowlist` only) that is not the app's own (its scratch folders);
 *   3. '' (no `cwd`): the app starts the thread in the asking thread's own folder, which a `cd` never moves.
 * Nothing read here leaves this computer; only the chosen folder goes into start_session's arguments.
 * ⛔ (0.7.55) On a login two people share, only a folder of the bridge's current member: see `pickFolder`.
 */
async function clientFolder($: EngineInterface): Promise<string> {
  return (await pickFolder($)).dir
}

/**
 * (0.7.55) The folder a new client thread starts in, and whether this login is shared (`shared`: some tracked folder is a
 * work root, `workRoots`).
 * ⛔ (0.7.55, 2026-11-13: on the cloud Mac two teammates share ONE macOS login, each with a work folder of their own marked
 * by `.mm-root.json` and both folders in the hook's consent. Until 0.7.54 Start took `mm.folder`, which the app's one store
 * per login keeps from whoever's client threads were seen last, or else the first tracked folder: a teammate who held the
 * bridge started their client threads in the other person's folder, which booked the hours to that person and handed the
 * bridge back to them on the new thread's SessionStart.) Where any tracked folder is a work root, only a root whose marker
 * `email` is the bridge's current member (`currentMember`: the member OW named for the token held now) is used: `mm.folder`
 * when it was noted for that member and lies inside one of their roots, else their first root. With no such root, or no
 * member known for the token held now, `dir` is '' and nothing may be started (`SHARED_NO_FOLDER`). With no work root at
 * all, as before 0.7.55.
 */
export async function pickFolder($: EngineInterface): Promise<{ dir: string; shared: boolean; member?: string }> {
  const tracked = await trackedFolders($)
  // (nothing tracked: no marker to read, and no step more than before 0.7.55)
  const roots = tracked.length ? await workRoots($, tracked) : []
  const seen = await storeGet<{ dir?: unknown; member?: unknown } | null>($, 'mm.folder', null)
  const dir = seen && isFolder(seen.dir) ? seen.dir : ''
  if (!roots.length) {
    if (dir && (!tracked.length || tracked.some(t => inFolder(dir, t)))) return { dir, shared: false }
    return { dir: tracked[0] ?? '', shared: false }
  }
  const me = await currentMember($)
  const mine = me ? roots.filter(r => r.email === me) : []
  if (!mine.length) return { dir: '', shared: true, member: me }
  const noted = typeof seen?.member === 'string' ? seen.member.toLowerCase() : ''
  if (dir && noted === me && mine.some(r => inFolder(dir, r.dir))) return { dir, shared: true, member: me }
  return { dir: mine[0]?.dir ?? '', shared: true, member: me }
}

/**
 * (0.7.55) Why a Start must not go ahead on a shared login, or '' when it may: none of the work folders is the current
 * member's (`SHARED_NO_FOLDER`); or `here` (a card, which opens where this thread runs) and this thread's folder is not
 * inside one of them (`SHARED_NOT_HERE`). Always '' on a login with no work root.
 */
export async function sharedStartRefusal($: EngineInterface, here: boolean): Promise<string> {
  const pick = await pickFolder($)
  if (!pick.shared) return ''
  if (!pick.dir) return pick.member === '' ? SHARED_NOT_SYNCED : SHARED_NO_FOLDER
  if (!here) return ''
  const root = await $.session.root().catch(() => '')
  const mine = (await workRoots($, await trackedFolders($))).filter(r => r.email === pick.member)
  return typeof root === 'string' && root && mine.some(r => inFolder(root, r.dir)) ? '' : SHARED_NOT_HERE
}

/**
 * (0.7.55) The tracked folders that are work roots of a login two people share: a folder holding `.mm-root.json` whose
 * `root` is that folder, with its owner's address (`email`, lower case). Nothing else in the marker is read. [] on a
 * login with none (every computer one person uses).
 */
async function workRoots($: EngineInterface, tracked: readonly string[]): Promise<Array<{ dir: string; email: string }>> {
  const out: Array<{ dir: string; email: string }> = []
  for (const dir of tracked) {
    const win = /^[A-Za-z]:/.test(dir)
    try {
      const m = JSON.parse(await $.fs.read(`${dir.replace(/[\\/]+$/, '')}${win ? '\\' : '/'}.mm-root.json`)) as { root?: unknown; email?: unknown }
      const email = typeof m?.email === 'string' ? memberText(m.email.trim()).toLowerCase() : ''
      if (email && isFolder(m.root) && inFolder(m.root, dir) && inFolder(dir, m.root)) out.push({ dir, email })
    } catch {
      // no marker, or not one: not a work root
    }
  }
  return out
}

/**
 * (0.7.55) A short tag of the tracker token the bridge reads now (`sigHash`, never the token): which person's token a
 * stored sync was made with (`Last.holder`). '' with no token.
 */
async function holderTag($: EngineInterface): Promise<string> {
  try {
    return sigHash(await token($))
  } catch {
    return ''
  }
}

/**
 * (0.7.55) Whether the stored sync may stand for the person whose token the bridge holds now. On a login with no work root,
 * always (as before 0.7.55). On a shared login only a sync made with this very token (`Last.holder`): right after the
 * identity switch hands the bridge to the other person, the stored list is still the first person's, and a Start, a
 * kickoff, a restore or a card must not act on it.
 */
export async function lastIsHolders($: EngineInterface, last: Last | null, shared?: boolean): Promise<boolean> {
  if (!last || shared === false) return true
  if (shared === undefined && !(await workRoots($, await trackedFolders($))).length) return true
  const tag = await holderTag($)
  return Boolean(tag) && last.holder === tag
}

/** (0.7.55) The bridge's current member (lower case): the member of the stored sync when it was made with the token held now; '' otherwise. */
export async function currentMember($: EngineInterface): Promise<string> {
  const last = await storeGet<Last | null>($, 'mm.last', null)
  if (!last || typeof last.member !== 'string' || !last.member) return ''
  const tag = await holderTag($)
  return tag && last.holder === tag ? last.member.toLowerCase() : ''
}

/**
 * (0.7.10) The folder most of the member's linked client threads run in, as the app's list says (`AppThread.cwd`; a tie
 * goes to the thread used last), kept in the store (`mm.folder`) for `clientFolder`. Internal projects' threads do not
 * count. Nothing is written when no linked client thread names a folder, or the folder is the one on record.
 * ⛔ (0.7.55) Kept with the member it was noted for (`member`), so a handover on a shared login never reuses the other
 * person's; and on a shared login only threads inside the member's own work roots count (none at all when they have none).
 */
export async function noteFolder($: EngineInterface, links: Readonly<Record<string, string>>, live: ReadonlyMap<string, AppThread>, internal: ReadonlySet<string>, now: number, member: string): Promise<void> {
  const me = member.toLowerCase()
  const found: AppThread[] = []
  for (const [pid, sid] of Object.entries(links)) {
    const t = live.get(sid)
    if (!t || t.isArchived || !t.cwd || internal.has(pid) || INTERNAL_PROJECTS.has(pid)) continue
    found.push(t)
  }
  if (!found.length) return
  // (read only once some thread names a folder: a sync with none reads nothing more than before)
  const roots = await workRoots($, await trackedFolders($))
  const mine = roots.filter(r => r.email === me)
  const count = new Map<string, { n: number; last: number }>()
  for (const t of found) {
    if (!t.cwd || (roots.length && !mine.some(r => inFolder(t.cwd as string, r.dir)))) continue
    const c = count.get(t.cwd) ?? { n: 0, last: 0 }
    c.n++
    c.last = Math.max(c.last, Date.parse(t.lastActivityAt ?? '') || 0)
    count.set(t.cwd, c)
  }
  const best = [...count].sort((a, b) => b[1].n - a[1].n || b[1].last - a[1].last)[0]?.[0]
  if (!best) return
  const was = await storeGet<{ dir?: unknown; member?: unknown } | null>($, 'mm.folder', null)
  if (was?.dir !== best || (me && was?.member !== me)) await $.store.set('mm.folder', { dir: best, at: now, ...(me ? { member: me } : {}) })
}

/**
 * (0.7.10) The folders the person allowed the time tracker to track, as the hook's consent file lists them
 * (`allowlist`; nothing else in the file is read), less the app's own folders (its scratch workspaces). [] when there is
 * no such file or it cannot be read.
 */
async function trackedFolders($: EngineInterface): Promise<string[]> {
  const h = await home($)
  if (!h) return []
  try {
    const consent = JSON.parse(await $.fs.read(`${h}/.claude/mm-hooks/consent.json`)) as { allowlist?: unknown }
    if (!Array.isArray(consent.allowlist)) return []
    const appRoots = (await recordRoots($)).map(r => r.replace(/[\\/]claude-code-sessions$/, ''))
    return consent.allowlist.filter(isFolder).filter(f => !appRoots.some(a => inFolder(f, a)))
  } catch {
    return []
  }
}

// ---------------------------------------------------------------- (0.5.12) Start all
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.5.25) A kickoff handed out, on record with the thread its client has now (`mm.kickoffs`), over the store's fresh copy. */
export async function handOut($: EngineInterface, k: Omit<Handed, 'had'>): Promise<void> {
  const had = (await storeGet<Record<string, string>>($, 'mm.links', {}))[k.projectId]
  const rec: Handed = { ...k, ...(had ? { had } : {}) }
  await patchStore<unknown[]>($, 'mm.kickoffs', [], raw => {
    const kept = validHanded(raw, k.at).filter(o => !(o.projectId === k.projectId && o.prompt === k.prompt))
    raw.splice(0, raw.length, ...[...kept, rec].slice(-HANDED_MAX))
  })
}

/** (0.5.25) The kickoff handed out for this client whose prompt is this prompt, to the letter, as a chip (no id: nothing to withdraw). */
export async function handedFor($: EngineInterface, projectId: string, prompt: string, now: number): Promise<Chip | undefined> {
  const k = [...validHanded(await storeGet<unknown>($, 'mm.kickoffs', []), now)].reverse().find(o => o.projectId === projectId && o.prompt.trim() === prompt.trim())
  return k ? { projectId, signature: k.signature, taskId: '', threadId: k.threadId, at: k.at, prompt: k.prompt, ...(k.had ? { had: k.had } : {}) } : undefined
}

/**
 * (0.5.12) A client claimed for its thread's start (`mm.starting`, a lease per client and signature; 0.5.25: by
 * `kickoffs`): false when another thread holds an unexpired claim for the client, whatever it carries. Over the
 * store's fresh copy.
 */
export async function claimStart($: EngineInterface, pid: string, key: string, me: string, now: number): Promise<boolean> {
  let mine = false
  await patchStore<Record<string, { owner?: string; until?: number }>>($, 'mm.starting', {}, fresh => {
    for (const [k, v] of Object.entries(fresh)) if (!v || !(Number(v.until) > now)) delete fresh[k]
    if (Object.entries(fresh).some(([k, v]) => k.startsWith(`${pid}\n`) && v?.owner !== me)) return false
    fresh[key] = { owner: me, until: now + STARTING_MS }
    mine = true
  })
  return mine
}

/** (0.7.72) This thread gives up its claims to these clients' cards (one it no longer holds is left as it is). */
export async function dropClaims($: EngineInterface, me: string, projectIds: readonly string[]): Promise<void> {
  if (!projectIds.length) return
  await patchStore<CardClaims>($, CLAIMS_KEY, {}, claims => {
    const mine = projectIds.filter(p => claims[p]?.sid === me)
    for (const p of mine) delete claims[p]
    return mine.length > 0
  })
}

/**
 * (0.7.34) Whether a card this thread holds opens its thread in the right folder: a proposal "cannot carry a host, folder,
 * environment or preset" (the app), so the new thread starts where this one runs. In the member's client folder
 * (`clientFolder`), or wherever when none is known; and never from a worktree, which the new thread would take after.
 * True when the app cannot say.
 */
export async function mayHoldCard($: EngineInterface, where?: { shared?: boolean }): Promise<boolean> {
  try {
    const pick = await pickFolder($)
    if (where) where.shared = pick.shared
    // ⛔ (0.7.55) on a shared login with no work folder of the current member's, no thread holds a card
    if (pick.shared && !pick.dir) return false
    return !pick.dir || (await $.session.root()) === pick.dir
  } catch {
    return true
  }
}

/** (0.5.4, C3) This thread's own name as the band gives it (`threadTitleShort`), from the app; '' when it does not answer. */
export async function ownPlace($: EngineInterface): Promise<string> {
  const me = await desktopOnly(async () => (await mcpJsonWithin($, 'ccd_session_mgmt', 'get_session', { session_id: 'self' })) as AppThread | null, null)
  return me?.title ? threadTitleShort(me.title) : ''
}

/**
 * (0.7.83, the Start-card race) This thread's own entry in `mm.seen`, looked at again 1 to 3 seconds after it wrote it, and
 * written again when another thread's write took it away or put an older one back; five rounds at most, while it had to.
 * Every thread writes the one map at its tick (`patchStore`: the store has no compare-and-set), and threads that started
 * together tick together, so the entry of the thread that holds the no-thread cards could be lost twice running and read as
 * stopped once its last tick on record was ALIVE_MS old (`noThreadHolder`). The next thread up then put up a card for each
 * client past the holder's AUTO_CHIPS_MAX, with no claim in its way (0.7.72 claims a client only once a thread puts its card
 * up). A write is lost only to another write that met it within milliseconds, so this look sees what it came to. Its own entry
 * only, as `noteSeen` writes it; a newer one (a later tick, a later prompt of the person's) is left as it is.
 */
export function settleSeen($: EngineInterface, me: string, wrote: Seen[string], round = 0): void {
  settleLater($, round ? `${me}#seen#${round}` : `${me}#seen`, async () => {
    const now = await $.clock.now()
    let again = false
    await patchStore<Seen>($, 'mm.seen', {}, seen => {
      const has = seen[me]
      if (has && Number(has.tick) >= wrote.tick && Number(has.human ?? 0) >= Number(wrote.human ?? 0)) return false
      seen[me] = { ...wrote, ...(has && Number(has.tick) > wrote.tick ? { tick: Number(has.tick) } : {}), ...(has && Number(has.human ?? 0) > Number(wrote.human ?? 0) ? { human: Number(has.human) } : {}) }
      for (const [sid, s] of Object.entries(seen)) if (!s || !(now - Number(s.tick) <= DAY_MS)) delete seen[sid]
      again = true
    })
    if (again && round < 4) settleSeen($, me, wrote, round + 1)
  })
}

/** The chips on record: well-formed ones, minted no longer ago than CHIP_KEEP_MS. */
export async function chipsOf($: EngineInterface, now: number): Promise<Chip[]> {
  return validChips(await storeGet<unknown>($, 'mm.chips', []), now)
}

/**
 * The chips on record, changed by `change` over a fresh copy (patchStore): the chips another thread minted,
 * spent or withdrew meanwhile stay as that thread left them. What is written is well-formed and recent.
 */
export async function patchChips($: EngineInterface, now: number, change: (chips: Chip[]) => Chip[] | false): Promise<void> {
  await patchStore<unknown[]>($, 'mm.chips', [], raw => {
    const next = change(validChips(raw, now))
    if (next === false) return false
    raw.splice(0, raw.length, ...next.slice(-CHIPS_MAX))
  })
}

/**
 * The thread a new one for this client takes over from, when the client has one: its app id, and its own
 * title (the one it had before the bridge first renamed it, when that was stored; else the one it has).
 * Not a thread that only looks like the client by its title.
 */
export async function replaced($: EngineInterface, it: QueueItem, pass: Pass): Promise<Replaced | undefined> {
  const target = pass.last.recs[it.projectId]?.target
  if (!target || target.suggested || !THREAD_ID.test(target.sid)) return undefined
  const own = (await storeGet<Record<string, string>>($, 'mm.titles', {}))[target.sid]
  return { sid: target.sid, title: typeof own === 'string' && own ? own : (pass.live.get(target.sid)?.title ?? target.title) }
}

/** (0.7.80) Which app a Linux system hands `claude://` links to (HANDLER_QUERY): its desktop file, '' none, null unanswered. */
export async function schemeHandler($: EngineInterface): Promise<string | null> {
  try {
    const r = await $.process.run(HANDLER_QUERY, { timeoutMs: HANDLER_WAIT_MS })
    return r.exitCode === 0 ? handlerOf(r.stdout) : null
  } catch {
    return null
  }
}

/** (0.7.80) An open that worked takes back the record of the last one that failed: the next pin report says nothing of it. */
export async function forgetOpenFailed($: EngineInterface): Promise<void> {
  try {
    if (await $.store.get('mm.openFailed')) await $.store.set('mm.openFailed', null)
  } catch {
    // the record ages out of the report in a day
  }
}

/**
 * (S2) Whether another thread has taken the client from a thread its row offered with no link: refused, as the
 * pass before the press refused it in 0.5.0 (Opus, 2026-10-13: "restore the refusal"). By the feed Update has
 * just read, another open thread whose sessions declared that client alone, and that is no other client's,
 * is the client's thread now: one more recently active than the row's thread (each dated as the row's
 * recommendation dates it: the app's last activity, else the feed's), or any at all where the row offered
 * only a title look-alike. (A link moves only through mm.links, which the press has read already.)
 * The app is asked for each such thread by id, at most LOOKUPS_PER_SYNC: local calls, no network.
 */
async function takenOver(
  $: EngineInterface,
  projectId: string,
  target: { sid: string; suggested: boolean },
  links: Readonly<Record<string, string>>,
  rows: readonly FeedThread[],
  pairs: Pairs,
  marked: Readonly<Record<string, string>>,
  shown: AppThread | undefined,
): Promise<boolean> {
  /** The newest the feed has for each thread of the client's: the row's own, and every other. */
  const feedAt = new Map<string, number>()
  for (const t of rows) {
    const sid = t.project_id === projectId ? pairs[t.session_id]?.app : undefined
    if (!sid) continue
    const at = Date.parse(t.last_activity_at)
    feedAt.set(sid, Math.max(feedAt.get(sid) ?? -Infinity, Number.isFinite(at) ? at : -Infinity))
  }
  const dated = (t: AppThread | undefined, sid: string): number => {
    const at = t?.lastActivityAt ? Date.parse(t.lastActivityAt) : NaN
    return Number.isFinite(at) ? at : (feedAt.get(sid) ?? -Infinity)
  }
  const mine = dated(shown, target.sid)
  const others = [...feedAt.keys()].filter(sid => {
    if (sid === target.sid) return false
    const owner = ownerOf(sid, links)
    return (owner === undefined || owner === projectId) && onlyClients(projectId, sid, rows, pairs, marked)
  })
  for (const sid of others.slice(0, LOOKUPS_PER_SYNC)) {
    const found = await lookup($, sid)
    if (found === 'gone' || found === 'unknown') continue
    const at = dated(found, sid)
    if (Number.isFinite(at) && (target.suggested || !Number.isFinite(mine) || at > mine)) return true
  }
  return false
}

/**
 * (S2, M1, B3) Before a press sends (Update, Claim): whether the thread its row showed is still the client's, by
 * the feed just read. A link the person made always is. A thread the bridge linked by itself, or one the row
 * offered with no link, is the client's only while the feed's rows for its sessions say so (B3; ⛔ a send is
 * never evidence, R11 final round), and while no newer thread of the client's has taken it (`takenOver`).
 */
export async function stillTheClients(
  $: EngineInterface,
  projectId: string,
  target: { sid: string; title: string; suggested: boolean },
  linked: string | undefined,
  links: Readonly<Record<string, string>>,
  read: Feed,
  pass: Pick<Pass, 'live'>,
): Promise<boolean> {
  const auto = await storeGet<Auto>($, 'mm.auto', {})
  const own = auto[projectId]
  if (linked === target.sid && own?.sid !== target.sid) return true
  const rows = feedThreadsOf(read)
  const pairs = await storeGet<Pairs>($, 'mm.threads', {})
  const marked = await storeGet<Record<string, string>>($, 'mm.marked', {})
  if (linked === target.sid) return autoLinkFate(projectId, target.sid, rows, pairs, marked) !== 'goes'
  return (
    (target.suggested ? !declaredOther(projectId, target.sid, rows, pairs, marked) : onlyClients(projectId, target.sid, rows, pairs, marked)) &&
    !(await takenOver($, projectId, target, links, rows, pairs, marked, pass.live.get(target.sid)))
  )
}

/**
 * S2: what a press acts on, from what its row was drawn from, with no feed call and at most one app call.
 *   { it, pass }  the client as the last sync stored it, and a `stored` pass: that sync's recommendations,
 *                 and for Update and Open the row's thread as the app answers for it by id now. That is the
 *                 one call before the press acts: the thread must still be there.
 *   { said }      refused here, as the pass before the press refused it in 0.5.0: the row's thread is no
 *                 longer the one the stored sync names for the client, or the app says it is gone, or no
 *                 app answers for threads here
 *   null          what is stored cannot vouch for the row: the caller brings the list up to date first
 */
export async function storedPass($: EngineInterface, verb: Exclude<Verb, 'drafts'>, row: Row): Promise<{ it: QueueItem; pass: Pass } | { said: Said } | null> {
  const last = await storeGet<Last | null>($, 'mm.last', null)
  if (!last || !Array.isArray(last.items) || !last.recs || typeof last.recs !== 'object') return null
  // ⛔ (0.7.55) on a shared login, a row drawn from the other person's list is never acted on: the list is brought up to date first
  if (!(await lastIsHolders($, last))) return null
  const it = listedIn(last).find(i => i.projectId === row.projectId)
  if (!it) return null
  const pass: Pass = { last, live: new Map(), pairs: {}, listed: true, unseen: new Set(), stored: true }
  if (verb === 'start' || verb === 'restore') return { it, pass }
  if (!row.target) {
    // a row drawn with no thread to act on: no app answered for threads when it was drawn
    return (await $.env.get('CLAUDE_CODE_ENTRYPOINT')) === 'claude-desktop' ? null : { said: NO_THREAD_LIST }
  }
  const target = storedRec(last, it.projectId)?.target
  if (!target) return null
  if (target.sid !== row.target) return { said: THREAD_GONE }
  const found = await lookup($, row.target)
  if (found === 'unknown') return { said: NO_THREAD_LIST }
  if (found === 'gone') return { said: THREAD_GONE }
  pass.live.set(found.sessionId, found)
  return { it, pass }
}

/** Puts what a press or a command said above the list, and in a toast (`toast` false: the line alone, for what the work after a press says). */
export async function say($: EngineInterface, said: Said, toast = true): Promise<void> {
  const text = typeof said === 'string' ? said : said.text
  const notice: MmNotice = { text, at: await $.clock.now(), ...(typeof said === 'object' && said.offer ? { offer: said.offer } : {}) }
  await $.state.set(NOTICE, notice)
  const brief = typeof said === 'string' ? said : said.toast
  if (toast && brief) $.ui.toast(brief)
}

// ---------------------------------------------------------------- New people (OW ticket 549944b0, spec Part B)
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** The people a list is drawn with: rows of the shape this version stores, less anyone resolved here or in another thread in the last PEOPLE_DONE_MS. */
export async function peopleShown($: EngineInterface, people: unknown, now: number): Promise<MmPerson[]> {
  const list = (Array.isArray(people) ? (people as Array<Partial<MmPerson> | null>) : []).filter(
    (p): p is Partial<MmPerson> & { id: string; title: string } => Boolean(p && typeof p === 'object' && isUuid(p.id) && typeof p.title === 'string'),
  )
  if (!list.length) return []
  const done = await storeGet<Record<string, number>>($, 'mm.peopleDone', {}).catch(() => ({}) as Record<string, number>)
  const text = (v: unknown): string => (typeof v === 'string' ? v : '')
  return list
    .filter(p => !(now - Number(done[p.id]) < PEOPLE_DONE_MS))
    .map(p => {
      // ⛔ (0.7.131, OW #1191) a held email's row: its sender and its labels alone, whatever a stored row carries
      const planted = p.directory !== true && p.planted === true
      return {
      id: p.id, name: text(p.name) || p.title, title: p.title, subject: planted ? '' : text(p.subject), when: text(p.when),
      warnings: Array.isArray(p.warnings) ? p.warnings.filter((w): w is string => typeof w === 'string') : [], known: planted ? '' : text(p.known), link: sourceLink(p.link),
      ...(p.directory === true ? { directory: true as const } : {}),
      ...(planted ? { planted: true as const } : {}),
      // (0.7.116) a HighLevel sub-account row (Mark handled), and a row with no email (no Route, no Start project): absent from a row an older version stored
      ...(p.directory !== true && p.inbound === true ? { inbound: true as const } : {}),
      ...(p.directory !== true && p.noEmail === true ? { noEmail: true as const } : {}),
      // (0.7.66) OW's guess, cleaned again: a value an older version stored, or none
      ...(p.directory !== true && !planted && shownText(p.guess, 80) ? { guess: shownText(p.guess, 80) } : {}),
      ...(p.directory !== true && !planted && p.suggested && typeof p.suggested === 'object' && isUuid(p.suggested.projectId)
        ? { suggested: { projectId: p.suggested.projectId, reason: shownText(p.suggested.reason, 120) } }
        : {}),
      }
    })
}

/**
 * ⛔ (0.7.131, OW #1191) I read it, on a held row (`planted`): the person says they opened the email from Source and read it
 * themselves. In this thread's pane only: Route to project and Start project appear, and send `planted_read: true`. Nothing is
 * fetched or sent, and nothing of the email is read here.
 */
export async function readPerson($: EngineInterface, id: string): Promise<void> {
  try {
    const { value: queue } = await $.state.get(QUEUE)
    const person = (queue?.people ?? []).find(p => p.id === id)
    if (!person || person.planted !== true) return
    const ui = await peopleUi($)
    await $.state.set(PEOPLE, { ...ui, read: { ...(ui.read ?? {}), [id]: await $.clock.now() } } satisfies MmPeople)
  } catch {
    // a press that does not land is pressed again
  }
}

/** This thread's own `New people` presses as its pane holds them (a value of another shape is none). */
export async function peopleUi($: EngineInterface): Promise<MmPeople> {
  const { value } = await $.state.get(PEOPLE)
  return value && typeof value === 'object' ? value : {}
}

/**
 * Route to project: this row's project picker opens (any other row's closes), its search empty. (0.7.66) Picked already,
 * on the page it is on: OW's own pick when it is a route project, else the one project OW's guess names (`routePrePick`);
 * else nothing. Nothing is fetched or sent. Never for a Directory lead, nor (0.7.116) for a row with no email.
 */
export async function openRoute($: EngineInterface, id: string): Promise<void> {
  try {
    const { value: queue } = await $.state.get(QUEUE)
    const person = (queue?.people ?? []).find(p => p.id === id)
    if (!person || person.directory || person.noEmail) return
    const ui = await peopleUi($)
    // (0.7.131) a held email: only once the person said they read it
    if (heldUnread(person, ui)) return
    const routeTo = queue?.routeTo ?? []
    const first = routePrePick(routeTo, person)?.project
    await $.state.set(PEOPLE, { ...ui, open: id, pick: first?.projectId ?? '', page: first ? routePageOf(routeTo, first.projectId) : 0, query: '' } satisfies MmPeople)
  } catch {
    // a picker that does not open is not worth an error
  }
}

/**
 * (0.7.66) Typing in the open picker's search field: the picker lists the projects the text finds (`routeSearch`), from
 * its first page. What was picked stays picked while the search still finds it; one project found is picked. On Enter
 * (`submit`), the first project found is picked. Nothing is fetched or sent.
 */
export async function searchRoute($: EngineInterface, id: string, text: string, submit: boolean): Promise<void> {
  try {
    const ui = await peopleUi($)
    if (ui.open !== id) return
    const { value: queue } = await $.state.get(QUEUE)
    const query = (typeof text === 'string' ? text : '').slice(0, QUERY_MAX)
    const found = routeSearch(queue?.routeTo ?? [], query).items
    const kept = (found.some(p => p.projectId === ui.pick) && ui.pick) || ''
    // (a search, not an empty field: Enter on nothing typed does not pick the first project of all)
    const typed = query.trim() !== ''
    const pick = kept || (typed && (submit || found.length === 1) && found[0] ? found[0].projectId : '')
    await $.state.set(PEOPLE, { ...ui, query, pick, page: routePageOf(found, pick) } satisfies MmPeople)
  } catch {
    // as above
  }
}

/**
 * A pick in the open picker: one of the projects Route offers, or none; or the page before or after (what was picked
 * goes: the picker shows the page it is on). Nothing is fetched or sent until Route to <project> is pressed.
 */
export async function pickProject($: EngineInterface, id: string, value: string): Promise<void> {
  try {
    const ui = await peopleUi($)
    if (ui.open !== id) return
    const { value: queue } = await $.state.get(QUEUE)
    const routeTo = queue?.routeTo ?? []
    if (value === PICK_PREV || value === PICK_NEXT) {
      // (0.7.66) the pages of what the search finds
      const found = routeSearch(routeTo, ui.query).items
      const at = routePage(found, Number(ui.page) || 0).page
      await $.state.set(PEOPLE, { ...ui, pick: '', page: routePage(found, at + (value === PICK_NEXT ? 1 : -1)).page } satisfies MmPeople)
      return
    }
    const offered = routeTo.some(p => p.projectId === value)
    await $.state.set(PEOPLE, { ...ui, pick: value !== PICK_NONE && offered ? value : '' } satisfies MmPeople)
  } catch {
    // as above
  }
}

/** Cancel: the picker closes. */
export async function closeRoute($: EngineInterface): Promise<void> {
  try {
    const { open: _open, pick: _pick, page: _page, query: _query, ...rest } = await peopleUi($)
    await $.state.set(PEOPLE, rest)
  } catch {
    // as above
  }
}

/** Opens or closes one of the groups under the list ((0.7.21) Team · late too), in this thread's pane. The person's press: nothing is fetched, called or changed. */
export async function toggleFold($: EngineInterface, key: Fold | 'people' | 'track' | 'more' | 'team' | 'confirm' | 'queueOlder' | 'stats'): Promise<void> {
  try {
    const { value } = await $.state.get(FOLDS)
    await $.state.set(FOLDS, { ...(value ?? {}), [key]: !value?.[key] } satisfies MmFolds)
  } catch {
    // a group that does not open is not worth an error
  }
}

/** (0.7.77) A You row's Details opened, or closed again, in this thread: at most 20 kept open. Nothing is fetched, called or changed. */
export async function toggleYou($: EngineInterface, projectId: string): Promise<void> {
  try {
    const { value } = await $.state.get(FOLDS)
    const open = new Set(Array.isArray(value?.you) ? value.you.filter(k => typeof k === 'string') : [])
    if (open.has(projectId)) open.delete(projectId)
    else open.add(projectId)
    await $.state.set(FOLDS, { ...(value ?? {}), you: [...open].slice(-20) } satisfies MmFolds)
  } catch {
    // a part that does not open is not worth an error
  }
}

/** (0.7.5) A task of the time list opened to its threads, or closed again: at most 20 kept open. */
export async function toggleTask($: EngineInterface, key: string): Promise<void> {
  try {
    const { value } = await $.state.get(FOLDS)
    const open = new Set(Array.isArray(value?.tasks) ? value.tasks.filter(k => typeof k === 'string') : [])
    if (open.has(key)) open.delete(key)
    else open.add(key)
    await $.state.set(FOLDS, { ...(value ?? {}), tasks: [...open].slice(-20) } satisfies MmFolds)
  } catch {
    // as above
  }
}

// ---------------------------------------------------------------- (0.7.71) the right-click menu's rows
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.71) Link to client, pressed with no client to name: `/mm link ` in an empty prompt box; a draft there is never written over. */
export async function menuLinkWords($: EngineInterface): Promise<void> {
  if ((await fillWords($, '/mm link ')) === 'draft') $.ui.toast(MENU_LINK_DRAFT)
}

// ---------------------------------------------------------------- (0.7.143) chip routing by load
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.143) The SSH connection to mm-hel1 saved in the person's app: its name, or null (room.ts). */
export const serverHost = async ($: EngineInterface) => serverHostOf($, await home($))

/** ⛔ (0.7.148) The saved server connection, when `sid` is a thread this computer started there (room.ts `ranOnServer`). Never from a satellite. */
export const keptOnServer = async ($: EngineInterface, sid: string | undefined) => (sid && !(await satelliteHere($)) && (await ranOnServer($, sid)) ? serverHost($) : null)

// ---------------------------------------------------------------- (0.7.142) satellite mode: a thread on a server
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.142) Whether this bridge runs on a computer other than the person's own (a thread over SSH): a satellite. */
export async function satelliteHere($: EngineInterface): Promise<boolean> {
  try {
    const on = (v: string | undefined): boolean => typeof v === 'string' && v !== '' && v !== '0' && v.toLowerCase() !== 'false'
    return on(await $.env.get('CLAUDE_SSH_CHILD')) || on(await $.env.get('CLAUDE_CODE_OFF_PERSONS_MACHINE'))
  } catch {
    return false
  }
}

/** (0.7.142) Whether the bridge acts on nothing here: paused (/mm pause), or a satellite (`satelliteHere`). */
export async function pausedHere($: EngineInterface): Promise<boolean> {
  return (await satelliteHere($)) || Boolean(await $.store.get('mm.paused')) || (await idleHere($))
}

/** (0.7.144) The idle-machine cutoff (machine.ts): register's own helpers, given to it. */
export const machineHeader = ($: EngineInterface) => machineHeaderOf($)
export const idleHere = ($: EngineInterface) => idleHereOf($)
export const idleLines = ($: EngineInterface) => idleLinesOf($)
export const notePinAnswer = ($: EngineInterface, text: string, now: number) => notePinAnswerOf($, text, now, line => logAuto($, line))

/** (0.7.142) The /mm status line of a satellite; none on the person's own computer. */
export async function satelliteLines($: EngineInterface): Promise<string[]> {
  return (await satelliteHere($)) ? ['satellite: yes, this thread runs off your computer (over SSH): the bridge here acts on nothing, and the one on your computer keeps the record'] : []
}

/** A client's name with no app call: its pin record's, else `client <first 8 of its id>`. */
export async function nameOfStored($: EngineInterface, projectId: string): Promise<string> {
  const pin = Object.values(await storeGet<Record<string, Pin>>($, 'mm.pins', {})).find(p => p?.projectId === projectId)
  return pin && cleanName(pin.client) ? cleanName(pin.client) : `client ${projectId.slice(0, 8)}`
}

// ---------------------------------------------------------------- (0.6.0) every client thread linked, the pane always open with tracked time
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.6.0) This session's own record (`sess`). */
export async function sessOf($: EngineInterface): Promise<MmSession> {
  const { value } = await $.state.get(SESS)
  return value && typeof value === 'object' && typeof value.prompts === 'number' ? value : { prompts: 0 }
}

export async function setSess($: EngineInterface, patch: Partial<MmSession>): Promise<MmSession> {
  const next: MmSession = { ...(await sessOf($)), ...patch }
  for (const k of Object.keys(next) as Array<keyof MmSession>) if (next[k] === undefined) delete next[k]
  await $.state.set(SESS, next)
  return next
}

/**
 * (0.6.0) Whether this session tracks at all: a person's session (the terminal REPL, or the desktop app's Code tab),
 * as session.start found it. A session it has not seen start goes by the app: the desktop's Code tab is a person's.
 */
export async function tracks($: EngineInterface): Promise<boolean> {
  const s = await sessOf($)
  if (typeof s.interactive === 'boolean') return s.interactive
  return (await $.env.get('CLAUDE_CODE_ENTRYPOINT')) === 'claude-desktop'
}

export async function currents($: EngineInterface): Promise<Record<string, Current>> {
  const v = await storeGet<Record<string, Current>>($, 'mm.current', {})
  return v && typeof v === 'object' && !Array.isArray(v) ? v : {}
}

export async function markerRecordsOf($: EngineInterface): Promise<MarkerRecords> {
  const marked = await storeGet<Record<string, string>>($, 'mm.marked', {})
  const markedAt = await storeGet<Record<string, number>>($, 'mm.markedAt', {})
  return { marked: marked && typeof marked === 'object' ? marked : {}, markedAt: markedAt && typeof markedAt === 'object' ? markedAt : {} }
}

/** (0.7.64) `replacedIn`, reading the marker records only when it could find the thread replaced (`replaceCouldApply`). */
export async function replacedChecked($: EngineInterface, all: Readonly<Record<string, Current>>, links: Readonly<Record<string, string>>, key: string): Promise<{ pid: string; by: string } | undefined> {
  return replaceCouldApply(all, links, key) ? replacedIn(all, links, key, await markerRecordsOf($)) : undefined
}

export async function currentFor($: EngineInterface, key: string): Promise<Current | undefined> {
  if (!key) return undefined
  const all = await currents($)
  const links = await storeGet<Record<string, string>>($, 'mm.links', {})
  return currentIn(all, links, key, replaceCouldApply(all, links, key) ? await markerRecordsOf($) : undefined)
}

export async function skillStore($: EngineInterface): Promise<SkillStore> {
  const v = await storeGet<SkillStore>($, 'mm.skills', {})
  return v && typeof v === 'object' && !Array.isArray(v) ? v : {}
}

export async function skillList($: EngineInterface): Promise<SkillEntry[]> {
  const s = await skillStore($)
  return Array.isArray(s.skills) ? s.skills.filter(x => x && typeof x.skill_key === 'string' && SKILL_KEY.test(x.skill_key) && isUuid(x.project_id)) : []
}

/** (0.7.85) This thread's pane catches up with the store's numbers: a redraw only when a newer read is there. */
export async function drawStats($: EngineInterface): Promise<void> {
  try {
    const kept = await storeGet<StatsKept>($, 'mm.stats', {})
    const { value: was } = await $.state.get(STATS)
    if ((was?.got ?? 0) === (kept.got ?? 0)) return
    await $.state.set(STATS, { ...(kept.stats ? { stats: kept.stats } : {}), ...(kept.got ? { got: kept.got } : {}) } satisfies MmStats)
  } catch {
    // the next pass draws it
  }
}

/**
 * (0.7.103) A thread wants the usage portions read again: its pane opened ('open', unless a read was asked in the last
 * USAGE_OPEN_GAP_MS), or it is open and the last read was asked USAGE_EVERY_MS ago ('tick'). Written once: a want already
 * pending is left as it is. Then this thread's band is drawn from the store. The thread that holds the sync reads it
 * (`usagePass`): a press, and a thread that does not sync, never fetch anything for it. ⛔ Never throws.
 */
export async function usageWanted($: EngineInterface, why: 'open' | 'tick'): Promise<void> {
  try {
    const kept = await storeGet<UsageKept>($, 'mm.usage', {})
    const now = await $.clock.now()
    const due = !usageWantPending(kept, now) && usageSince(kept, now) >= (why === 'tick' ? USAGE_EVERY_MS - TEAM_SLACK_MS : USAGE_OPEN_GAP_MS)
    // (the tick asks the app whether this thread's pane is open only when a read would be due)
    if (due && (why === 'open' || (await $.ui.panes()).some(p => p.id === PANE_QUEUE && p.isPlaced !== false))) {
      await patchStore<UsageKept>($, 'mm.usage', {}, u => {
        if (usageWantPending(u, now)) return false
        u.want = now
      })
    }
    await drawUsage($, kept)
  } catch {
    // the next tick wants it again
  }
}

/**
 * (0.7.110, Rob 2026-12-04: "We add something in the bridge at the top on the side panel that also shows me how much of my 4
 * plans I have left, when each one resets ... I don't know if we can also show Fable usage percentage.") The owner's plans strip
 * (plans.ts): the usage alerter's record of each account, the app's own usage card for the account it is signed in to (its
 * Fable window included), and Fable as last seen on the others, which this pass keeps up to date on disk. Null with no alerter
 * record (every teammate's computer). ⛔ Never throws; reads only, apart from the owner's own Fable record.
 */
export async function plansRead($: EngineInterface): Promise<MmPlans | null> {
  try {
    const dir = await home($)
    if (!dir) return null
    const accounts = alerterAccounts(JSON.parse(String(await $.fs.read(`${dir}/${ALERTER_STATE}`))))
    if (!accounts) return null
    let live: MmPlans['live'] = null
    try {
      const card = await within($, mcpJson($, 'ccd_session_mgmt', 'get_usage', {}), PLAN_CARD_WAIT_MS)
      live = card.ok ? liveFrom(card.value) : null
    } catch {
      live = null
    }
    const here = hereOf(accounts, live)
    let fable: MmPlans['fable'] = {}
    try {
      fable = fableSeenFrom(JSON.parse(String(await $.fs.read(`${dir}/${PLAN_FABLE}`))))
    } catch {
      fable = {}
    }
    const next = fableSeenWith(fable, here, live, await $.clock.now())
    if (next) {
      fable = next
      await $.fs.write(`${dir}/${PLAN_FABLE}`, `${JSON.stringify(next)}\n`).catch(() => {})
    }
    return { accounts, here, live, fable }
  } catch {
    return null
  }
}

/** (0.7.103) This thread's pane catches up with the store's usage portions: a redraw only when a read ended since (or never drawn). */
export async function drawUsage($: EngineInterface, given?: UsageKept): Promise<void> {
  try {
    const kept = given ?? (await storeGet<UsageKept>($, 'mm.usage', {}))
    const { value: was } = await $.state.get(USAGE)
    if (was && (was.at ?? 0) === (kept.at ?? 0)) return
    await $.state.set(USAGE, { ...(kept.portions ? { portions: kept.portions } : {}), ...(kept.plans ? { plans: kept.plans } : {}), ...(kept.at ? { at: kept.at } : {}) } satisfies MmUsage)
  } catch {
    // the next tick draws it
  }
}

/** (0.7.34) This thread's pane catches up with the store's Team now: a redraw only when a newer read is there. */
export async function drawTeam($: EngineInterface): Promise<void> {
  try {
    const kept = await storeGet<TeamKept>($, 'mm.team', {})
    const now = await $.clock.now()
    const { value: was } = await $.state.get(TEAMNOW)
    const missing = Number(kept.missingUntil) > now
    if ((was?.got ?? 0) === (kept.got ?? 0) && Boolean(was?.missing) === missing) return
    await $.state.set(TEAMNOW, { ...(kept.team ? { team: kept.team } : {}), ...(kept.got ? { got: kept.got } : {}), ...(missing ? { missing: true } : {}) } satisfies MmTeamNow)
  } catch {
    // the next pass draws it
  }
}

/**
 * (0.7.53) This thread's pane catches up with the store's Working manually in browser: the last read, the questions answered here
 * left out, lines older than BROWSER_LINE_MS dropped, and this thread's own presses kept. A redraw only when something changed.
 */
export async function drawBrowser($: EngineInterface): Promise<void> {
  try {
    const kept = await storeGet<BrowserKept>($, 'mm.browser', {})
    const now = await $.clock.now()
    const { value: was } = await $.state.get(BROWSER)
    const missing = Number(kept.missingUntil) > now
    const read = !missing && kept.read && Array.isArray(kept.read.lines) ? withoutAnswered(kept.read, new Set(Object.keys(answeredKept(kept.answered, now)))) : null
    const next: MmBrowser = {
      ...(kept.got ? { got: kept.got } : {}),
      ...(read?.founder ? { founder: true } : {}),
      lines: read ? read.lines.filter(l => now - l.lastAt <= BROWSER_LINE_MS) : [],
      question: read?.question ?? null,
      confirm: read ? read.confirm : [],
    }
    // this thread's presses, for the questions still drawn only
    const drawnIds = new Set([...(next.question ? [next.question.id] : []), ...(next.confirm ?? []).map(q => q.id)])
    const busy = Object.fromEntries(Object.entries(was?.busy ?? {}).filter(([id]) => drawnIds.has(id)))
    const errors = Object.fromEntries(Object.entries(was?.errors ?? {}).filter(([id]) => drawnIds.has(id)))
    if (Object.keys(busy).length) next.busy = busy
    if (Object.keys(errors).length) next.errors = errors
    if (JSON.stringify(next) === JSON.stringify(was ?? null)) return
    await $.state.set(BROWSER, next)
  } catch {
    // the next pass draws it
  }
}

/** (0.7.53) This thread's presses on the browser part: one question's busy mark and error, set or cleared. */
export async function markBrowser($: EngineInterface, id: string, busy: boolean, error?: string): Promise<void> {
  const { value } = await $.state.get(BROWSER)
  const b = { ...(value?.busy ?? {}) }
  const e = { ...(value?.errors ?? {}) }
  if (busy) b[id] = true
  else delete b[id]
  if (error) e[id] = error
  else delete e[id]
  const next: MmBrowser = { ...(value ?? {}) }
  delete next.busy
  delete next.errors
  await $.state.set(BROWSER, { ...next, ...(Object.keys(b).length ? { busy: b } : {}), ...(Object.keys(e).length ? { errors: e } : {}) } satisfies MmBrowser)
}

/**
 * (0.6.0) A sync's pass over the threads' current projects, after its links are written, from what the pass read:
 *   primary  a client's linked thread with no record yet (or one this pass linked, or one R1b moved the client from)
 *            gets one: the losing thread keeps its project, and is a second thread from then on
 *   feed     each of this computer's threads, by the feed's newest row for its sessions (paired as the pass paired
 *            them), sole or not; a terminal session's own rows too
 *   seen     a thread the app lists is seen now, with its last activity
 *   gone     a thread the pass found gone, or archived when asked (at most CURRENT_CHECKS_PER_SYNC, once a day each,
 *            within the pass's lookups), is forgotten; so is one the list has not shown for CURRENT_KEEP_MS
 * Each change made over a fresh copy: the latest word still wins against what another session wrote meanwhile.
 */
export async function currentPass(
  $: EngineInterface,
  o: { now: number; links: Readonly<Record<string, string>>; was: Readonly<Record<string, string>>; moved: readonly { pid: string; from: string }[]; live: ReadonlyMap<string, AppThread>; gone: ReadonlySet<string>; feedThreads: readonly FeedThread[]; pairs: Pairs; complete: boolean; lookups: number },
): Promise<void> {
  const { now, live } = o
  const all = await currents($)
  const skills = await skillList($)
  /** Each key's word from this pass. */
  const words = new Map<string, { pid: string; how: How; at: number }>()
  const word = (key: string, w: { pid: string; how: How; at: number }) => {
    const had = words.get(key)
    if (!had || had.at <= w.at) words.set(key, w)
  }
  for (const [pid, sid] of Object.entries(o.links)) {
    if (!THREAD_ID.test(sid) || !live.has(sid) || !isUuid(pid)) continue
    const has = Object.hasOwn(all, sid) ? all[sid] : undefined
    if (!has || (o.was[pid] !== sid && has.pid !== pid)) word(sid, { pid, how: 'primary', at: now })
  }
  for (const m of o.moved) if (THREAD_ID.test(m.from) && !Object.hasOwn(all, m.from)) word(m.from, { pid: m.pid, how: 'primary', at: now })
  for (const row of o.feedThreads) {
    const t = Math.min(Date.parse(row.last_activity_at), now)
    if (!Number.isFinite(t)) continue
    const app = Object.hasOwn(o.pairs, row.session_id) ? o.pairs[row.session_id]?.app : undefined
    if (app && THREAD_ID.test(app) && live.has(app)) word(app, { pid: row.project_id, how: 'feed', at: t })
    const cli = `cli:${row.session_id}`
    if (Object.hasOwn(all, cli)) word(cli, { pid: row.project_id, how: 'feed', at: t })
  }
  /** What the pass learnt of each thread: when it was seen, its last activity, when it was asked about. */
  const seen = new Map<string, { seen?: number; act?: number; chk?: number }>()
  const drop = new Set<string>()
  let checks = 0
  for (const [key, c] of Object.entries(all)) {
    if (!c || typeof c !== 'object' || !isUuid(c.pid)) {
      drop.add(key)
      continue
    }
    if (key.startsWith('cli:')) {
      if (now - (Number(c.at) || 0) > CURRENT_KEEP_MS) drop.add(key)
      continue
    }
    if (!THREAD_ID.test(key) || o.gone.has(key)) {
      drop.add(key)
      continue
    }
    const s = live.get(key)
    if (s) {
      const act = Date.parse(s.lastActivityAt ?? '')
      const learnt: { seen?: number; act?: number } = {}
      if (!(now - (Number(c.seen) || 0) < SEEN_EVERY_MS)) learnt.seen = now
      if (Number.isFinite(act) && act !== c.act) learnt.act = act
      if (Object.keys(learnt).length) seen.set(key, learnt)
      continue
    }
    if (!o.complete) continue
    if (now - (Number(c.seen) || Number(c.at) || 0) > CURRENT_KEEP_MS) {
      drop.add(key)
      continue
    }
    // not in the list (its 60 most recent): archived, or only older? asked now and then, within the pass's lookups
    if (checks < CURRENT_CHECKS_PER_SYNC && o.lookups + checks < LOOKUPS_PER_SYNC && !(now - (Number(c.chk) || 0) < DAY_MS)) {
      checks++
      const found = await askApp($, key)
      if (found === 'archived' || (typeof found === 'object' && found.isArchived)) drop.add(key)
      else seen.set(key, { ...(typeof found === 'object' ? { seen: now } : {}), chk: now })
    }
  }
  if (!words.size && !seen.size && !drop.size) return
  await patchStore<Record<string, Current>>($, 'mm.current', {}, fresh => {
    let changed = false
    for (const key of drop) {
      if (!Object.hasOwn(fresh, key)) continue
      // a word another session wrote since this pass read the record stands
      if (Object.hasOwn(all, key) && !sameValue(fresh[key], all[key])) continue
      delete fresh[key]
      changed = true
    }
    for (const [key, w] of words) {
      const merged = mergeCurrent(Object.hasOwn(fresh, key) ? fresh[key] : undefined, w, isClientProject(w.pid, skills))
      if (!merged) continue
      fresh[key] = merged
      changed = true
    }
    for (const [key, learnt] of seen) {
      const c = Object.hasOwn(fresh, key) ? fresh[key] : undefined
      if (!c) continue
      fresh[key] = { ...c, ...learnt }
      changed = true
    }
    capped(fresh, CURRENT_MAX)
    return changed
  })
}

export async function timeMeta($: EngineInterface): Promise<TimeMeta> {
  const v = await storeGet<TimeMeta>($, 'mm.timeMeta', {})
  return v && typeof v === 'object' && !Array.isArray(v) ? v : {}
}

export async function timeRecords($: EngineInterface): Promise<Record<string, TimeRecord>> {
  const v = await storeGet<Record<string, TimeRecord>>($, 'mm.time', {})
  return v && typeof v === 'object' && !Array.isArray(v) ? v : {}
}

/** (0.6.0) Which Claude Code sessions are this thread's: its own, and the sessions paired with its app thread. And which other thread on this computer a session runs in. */
export async function sessionsOf($: EngineInterface, key: string): Promise<{ mine: (sid: string) => boolean; openable: (sid: string) => string | undefined }> {
  const id = await instanceId($)
  const pairs = await storeGet<Pairs>($, 'mm.threads', {})
  const app = THREAD_ID.test(key) ? key : ''
  const pairOf = (sid: string): string | undefined => (Object.hasOwn(pairs, sid) ? pairs[sid]?.app : undefined)
  return {
    mine: sid => sid === id || key === `cli:${sid}` || (app !== '' && pairOf(sid) === app),
    openable: sid => {
      const other = pairOf(sid)
      return other && THREAD_ID.test(other) && other !== app ? other : undefined
    },
  }
}

/** (0.6.0) The name a project goes by in the pane: a client by its short name, Massmarket's own projects by their own words. */
export async function projectName($: EngineInterface, pid: string, kind: ProjectKind, skills: readonly SkillEntry[]): Promise<string> {
  if (kind !== 'client') return displayName(kind, '')
  const listed = listedIn(await storeGet<Last | null>($, 'mm.last', null)).find(i => i.projectId === pid)
  if (listed && cleanName(listed.client)) return cleanName(listed.client)
  const skill = skills.find(s => s.project_id === pid && s.name)
  if (skill) return cleanName(clientName(skill.name))
  const timed = (await timeRecords($))[pid]?.p?.name
  if (timed) return cleanName(clientName(timed))
  return nameOfStored($, pid)
}

// ---------------------------------------------------------------- (0.7.0) the line a thread's work counts toward
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.0) The line band's state, written when it changed. */
export async function refreshLineAsk($: EngineInterface, ask: MmLineAsk): Promise<void> {
  const { value: was } = await $.state.get(LINE)
  if (!ask.show) {
    if (was?.show) await $.state.set(LINE, { show: false })
    return
  }
  if (!sameValue(was ?? null, ask)) await $.state.set(LINE, ask)
}

/** (0.7.0) The person answered the line band, or put it off: hidden for this project and task label in this session. */
export async function lineAnswered($: EngineInterface, key: string): Promise<void> {
  const s = await sessOf($)
  await setSess($, { lineDone: [...(s.lineDone ?? []).filter(k => k !== key), key].slice(-LINE_KEYS_MAX) })
  await $.state.set(LINE, { show: false })
}

// ---------------------------------------------------------------- (0.7.141) the new-scope stop in the client's own thread
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.141) The client's stops as the last sync listed them, each checked again (`storedStops`). */
export async function stopsOfClient($: EngineInterface, pid: string): Promise<ScopeStop[]> {
  const it = listedIn(await storeGet<Last | null>($, 'mm.last', null)).find(i => i && i.projectId === pid)
  return storedStops(it?.scopeStops)
}

/** (0.7.70) A thread's scheduled wait, taken away (`waiting clear`, a question declared after it, an unlink): whether there was one. */
export async function dropRunWait($: EngineInterface, sid: string): Promise<boolean> {
  let had = false
  await patchStore<Record<string, unknown>>($, 'mm.runwait', {}, fresh => {
    if (!Object.hasOwn(fresh, sid)) return false
    delete fresh[sid]
    had = true
  })
  return had
}

/** (0.7.68) What a thread declared it waits on, taken away (`waiting clear`, an unlink): whether there was one. Its own entry only. */
export async function dropDeclared($: EngineInterface, sid: string): Promise<boolean> {
  let had = false
  await patchStore<Record<string, unknown>>($, 'mm.waiting', {}, fresh => {
    if (!Object.hasOwn(fresh, sid)) return false
    delete fresh[sid]
    had = true
  })
  return had
}

/** (0.6.0) A note for Claude, from a press of the person's: added to the transcript, which starts no turn. */
export async function noteForClaude($: EngineInterface, text: string): Promise<void> {
  await $.session.append({ message: { type: 'user', content: [{ type: 'text', text }] } })
}

/**
 * (0.6.0) A prompt, counted for the band: the person's own (PERSON_ORIGINS), not a marker kickoff and not one the app
 * wrapped (a started thread's task, a message with the app's notes in front). The session's first prompt says whether
 * it is a SINGLE-SESSION run: a pane opened by itself before it is closed again.
 */
export async function countPrompt($: EngineInterface, text: string, origin: string | undefined): Promise<void> {
  const s = await sessOf($)
  const { prompt, task } = promptOf(text)
  const patch: Partial<MmSession> = {}
  if (!s.first) {
    patch.first = true
    if (/^SINGLE-SESSION\b/.test(text.trimStart()) || /^SINGLE-SESSION\b/.test(prompt.trimStart())) patch.single = true
  }
  if (origin && PERSON_ORIGINS.has(origin) && !task && prompt === text && !MARKER.test(prompt)) patch.prompts = s.prompts + 1
  if (!Object.keys(patch).length) return
  await setSess($, patch)
  if (patch.single && s.opened !== undefined) await Promise.resolve($.ui.close({ id: PANE_QUEUE })).catch(() => {})
}

// ---------------------------------------------------------------- (0.7.100) the switch plan, made before the person types
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/**
 * (0.7.44) The account this session runs in, `<account>/<org>`, from the two uuids the app puts in its environment; either
 * missing: none (the switch is known by `mm.profile` alone, as before). ⛔ Kept nowhere but `mm.account`, and never logged.
 */
export async function accountKey($: EngineInterface): Promise<string | undefined> {
  const account = String((await $.env.get('CLAUDE_CODE_ACCOUNT_UUID')) ?? '').trim()
  const org = String((await $.env.get('CLAUDE_CODE_ORGANIZATION_UUID')) ?? '').trim()
  return account && org ? `${account}/${org}` : undefined
}

// ---------------------------------------------------------------- (0.7.130) build runs: the unpin, said in the thread
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/**
 * (0.7.130) This pass's build pins against the last pass's (`mm.buildpins`): a client pinned by a build run then and not now
 * gets its line (`buildUnpinLine`: what was done, or that the packet went) put on record for its thread (`mm.buildtold`). A
 * client still pinned for another of its runs' reasons (blocked, then delivered) gets none.
 */
export async function noteBuildPins($: EngineInterface, listed: ReadonlyMap<string, QueueItem>, now: number): Promise<void> {
  const raw = await storeGet<Record<string, BuildPinRecord>>($, 'mm.buildpins', {})
  const was = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
  const next: Record<string, BuildPinRecord> = {}
  for (const [pid, it] of listed) {
    const v = it.buildRun
    if (!buildPins(v)) continue
    const had = was[pid]
    // (0.7.133) a plan run's pin is recorded as one, so its unpin line names the plan run
    const plan = (v.kind === 'blocked' || v.kind === 'stopped') && v.plan === true
    next[pid] = { kind: v.kind, client: cleanName(it.client), asks: v.kind === 'blocked' ? v.asks.map(a => a.what).slice(0, 3) : [], at: had && Number.isFinite(had.at) ? had.at : now, ...(plan ? { plan: true as const } : {}) }
  }
  const told: Array<[string, BuildTold]> = []
  for (const [pid, w] of Object.entries(was)) {
    if (next[pid] || !w || typeof w !== 'object' || !isUuid(pid)) continue
    const kind = w.kind === 'delivered' || w.kind === 'stopped' || w.kind === 'scope_ready' ? w.kind : 'blocked'
    // what was done is named only when the run is seen working again; reassigned, closed or gone, it just no longer needs them
    // (0.7.133) a plan run working again is planning (📐); a scope review's line says what became of it (`buildUnpinLine`'s `after`)
    const after = listed.get(pid)?.buildRun ?? null
    const working = buildWorking(after)
    const asks = working && Array.isArray(w.asks) ? w.asks.filter(a => typeof a === 'string') : []
    told.push([pid, { text: buildUnpinLine(cleanName(w.client) || 'this client', kind, asks, now, clockText(now, now), { plan: w.plan === true, after }), at: now }])
  }
  if (JSON.stringify(was) !== JSON.stringify(next)) await $.store.set('mm.buildpins', next)
  if (!told.length) return
  await patchStore<Record<string, BuildTold>>($, 'mm.buildtold', {}, fresh => {
    for (const [pid, t] of told) fresh[pid] = t
    for (const [pid, t] of Object.entries(fresh)) if (!t || !(now - Number(t.at) <= BUILD_TOLD_KEEP_MS)) delete fresh[pid]
  })
}

/**
 * (0.6.0) /mm status's line: how many threads have a current project, on how many projects, and how many are a client's second thread.
 * (0.7.64) And how many older bridge threads a client's newer thread replaced (`replacedIn`): counted apart, never as current.
 */
export async function currentLine($: EngineInterface): Promise<string> {
  const all = await currents($)
  const links = await storeGet<Record<string, string>>($, 'mm.links', {})
  const marks = await markerRecordsOf($)
  const skills = await skillList($)
  const keys = new Set([...Object.keys(all), ...Object.values(links).filter(sid => THREAD_ID.test(sid))])
  const pids = new Set<string>()
  let n = 0
  let second = 0
  let replacedCount = 0
  for (const key of keys) {
    if (replacedIn(all, links, key, marks) && !ownerOf(key, links)) {
      replacedCount++
      continue
    }
    const c = currentIn(all, links, key, marks)
    if (!c) continue
    n++
    pids.add(c.pid)
    if (isClientProject(c.pid, skills) && links[c.pid] !== undefined && links[c.pid] !== key) second++
  }
  return `current threads: ${n} on ${pids.size} projects · second threads: ${second} · replaced threads: ${replacedCount}`
}
