// The part of register.tsx that keeps state of its own in this process between calls (its Maps, Sets and lets), with the code
// that reads and writes it. Each `let` moved here with every function that assigns it, since an imported binding cannot be
// assigned.
// (0.7.149) Moved out of register.tsx word for word, so register.tsx stays well under Claude Code's 1 MiB limit for a hooks
// module file (over it, the module is not read and the bridge does not load; scripts/check-hooks-module-size.mjs fails CI at 90%).
// Each block keeps the heading of the register.tsx section it came from. register.tsx imports what it uses from here.

import type { EngineInterface } from 'claude-code'
import type { MmBand, MmCardAsked, MmLineAsk, MmLineChoice, MmQueue, MmSession, MmStopped, MmTeam } from '../types'
import {
  cleanName, clockText, fastState, INTERNAL_PROJECTS, isUuid, needsYouNow, noDateGroup, openAsks, pinsFor, queuedOf, teamLateSegment, teamLateSplit,
  threadTitleShort,
} from './queue'
import type { Feed, QueueItem } from './queue'
import { bandText, buildOf, HANDOFF_TOLD_MAX, handoffNoteFor, ownerOf, platformOf, replacedLine, THREAD_ID, transcriptPath } from './threads'
import type { AppThread, Pairs, Row, RowPin, Sent } from './threads'
import { cardAtOf, SWITCH_PREP_KEY } from './switch-prep'
import type { SwitchPrepRec } from './switch-prep'
import {
  afterPersonClose, askNote, asksForLine, asksInSession, bankLine, forClaude, kindOf, LINE_CHOICES, lineAskKey, localClock, mergeCurrent, offersPrepaid,
  taskLabel,
} from './track'
import type { Current, How, ThreadLine, TimeProject } from './track'
import { nyDay } from './stats'
import { askedOf, busyOf, cardDrawable, cardOf, noteAsked, resetCard } from './card'
import type { InboundMedia } from './media'
import { stopNoteKey, stopNoteText, stopPins } from './scope-stops'
import { ALERTS_DUE, ALERTS_SWITCH, alertsOn, claimDue, moreAlertText } from './alerts'
import type { AlertDue, AlertPlan } from './alerts'
import { comingUpText, needsYouSet } from './you'
import { heldOf, memOfMac, memOfMeminfo, memOfWindows, RC_KEPT, RC_STALE_MS, rcAdopt, rcBoxWhy, rcDone, rcForNeeded, rcPlan, rcSettle, rcStale } from './rc'
import type { MemRead, RcEntry, RcRecord, RcWait } from './rc'
import { capFor, capHeldOf, capSettle, computerShort, LOAD_EVERY_MS, loadOfLinux, loadOfMac, routeFor, wakeRoom } from './load'
import type { CapHeld, LoadRead } from './load'
import { readDisk } from './room'
import type { DeptSent } from './departments'
import { AWAKE_GAP_MS, findStopped, sameStopped, stoppedOf, stoppedToDraw } from './stopped'
import type { StoppedKept } from './stopped'
import {
  ALIVE_MS, awayOffList, BAND, BRIDGE_MARKS, CAP_LOG_EVERY_MS, capped, CARD_NOT_SHOWN, CARD_READY_HEAD, CARD_SHOWN_MAX, cardAskOf, CHIP_GEN, chipKey,
  CLAIM_MS, claimedBy, claimMark, claimMarks, CLAIMS_KEY, CURRENT_MAX, DAY_MS, desktopOnly, DRAW_FAILED, EARLIER_WAIT_MS, flat, HOOK_CHECK_MS, INBOUND_KEPT,
  isCard, isClientProject, isFresh, LINE_KEYS_MAX, lineOf, listedIn, liveChip, longWork, LOOK_AGAIN_MAX, LOOK_AGAIN_MS, MAC_LOAD, MAC_MEMSIZE, MAC_VM_STAT,
  MARKER, MEM_READ_MS, needingThreads, needsFor, NOT_CONFIRMED, NOTE_SHOW_MS, NOTICE, PAIR_KEEP_MS, PANE_QUEUE, PERSON_ORIGINS, PICKUP_REUSE_MS, pickupOf,
  promptOf, pruneClaims, QUEUE, RC_CUT_SLACK_MS, RC_LOOKUP_SKIP_MS, RC_LOOKUPS, RC_MAX_CALLS, RC_WAIT_MS, rcThread, rcWhy, readShown, replaceCouldApply,
  replacedIn, ROW_FAILURES_MAX, ROW_OF_MESSAGE, ROW_UUID, ROWS_MAX, sameChip, sameValue, SERVER_ROOM_KEY, serverRoomOfStored, SESSION_ID, short,
  SHOWN_WAIT_MS, sigHash, STALE_SYNC_MS, STILL_GOING, STOPPED, stopPerson, storedRec, SYNC_MS, TAGS_TOLD_MAX, TAIL_READS, textOf, TOOLS_EVERY_MS, trimRows,
  VIEW, VIEW_NOTICE, VIEW_VERSION, waitingLine, WINDOWS_MEMORY, WINDOWS_MEMORY_EVERY_MS, WORKING_FRESH_MS, youOfListed,
} from './register-pure'
import type {
  Auto, BandNote, BuildTold, CardClaims, CardShown, Chip, ClaimedHere, Last, LineWritten, Mcp, Need, Owed, Pass, Pin, RcThread, Room, RowKind, Seen,
  TranscriptLine, UpdateClaim,
} from './register-pure'
import {
  accountKey, cardedSince, chipsOf, claim, clientPart, currentFor, currents, home, idleHere, instanceId, isFounder, lastIsHolders, logAuto, lookup,
  markerRecordsOf, mayAlert, mayHoldCard, mcpJson, mcpJsonWithin, noteForClaude, noteWorking, notifyOnce, offTheLists, ownPlace, patchChips, patchStore,
  pausedHere, peopleShown, planTier, playArrival, projectName, rcCall, rcLowThreads, rcModeOf, rcNeededNow, rcNowWrite, rcPinOn, replacedChecked,
  revealNewPackages, satelliteHere, say, sentSince, serverHost, sessOf, setSess, settledAfter, settleLater, settleSeen, skillList, stopsOfClient, storeGet,
  token, tracks, usageWanted, whyHere, within, workingNow,
} from './register-engine'

// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/**
 * This session's thread, as the app answered `get_session self`, by the session's own id. In the app one
 * module serves one session, so this holds one entry; keyed by the session, several sessions run against
 * one store in a test (concurrency.test.ts) each know their own thread.
 */
const selves = new Map<string, string>()
/**
 * The presses in flight in this session, by client: when each began. A second press for a client whose
 * first has not returned does nothing (Rob pressed Update, saw nothing happen, pressed again, and the
 * thread got two messages).
 */
export const pressing = new Map<string, number>()

/**
 * What this session's Update sent into a thread, by client and thread: the kickoff's signature. Asked before
 * every Update beside what is stored, so a second press never sends the same kickoff into the same thread,
 * even when the store refused every write after the first went (review of 79cbc596, F2).
 */
export const sentHere = new Map<string, string>()
/**
 * The chips this session minted whose record the store refused, by client, thread and what they carry: a
 * second press mints none while the store cannot say the chip is there. Forgotten once the record is written,
 * or the client has moved on (M1).
 */
export const mintedHere = new Set<string>()
/** The chip mints in flight in this session (thread, client, signature): a second is not started while one waits for the app. */
export const minting = new Set<string>()
/**
 * Fix round 1, F4: every chip this session minted, by thread, client, id and time (`chipKey`), as this session
 * knows it, whatever the store lost to another session's write: a record missing from the store is written back
 * (the 1 to 3 second check, and every tick), never minted again, and still withdrawn. Forgotten once withdrawn.
 */
export const ownChips = new Map<string, Chip>()
/** (0.7.101) The chips on record as each thread's last 15-second pass read them (`chipsPass`): its band is worked out again when they move. */
export const chipsSeen = new Map<string, string>()

/**
 * R10, by session: no chip is minted by itself before `until` (the app did not answer one, or refused it), and
 * `atTurn`, the next turn in the thread tries again (the app did not answer one outside a turn). (Keyed by the
 * session as `selves` is: several sessions run against one module in a test.)
 */
export const mintPause = new Map<string, { until: number; atTurn: boolean }>()
/** R15: the sessions that tried the view change already. */
const viewTried = new Set<string>()
/** The clients whose message (Update, Claim) is in flight in this session: their press stays held until the app answers it. */
export const sending = new Set<string>()

/** The pickup views this session read, by package: drawn at once for a press while they are read again. */
export const pickups = new Map<string, { at: number; text: string }>()
/** (0.5.28, internal asks) The ask pages this session read, by ask: drawn at once for a press while they are read again, as `pickups`. */
export const askViews = new Map<string, { at: number; text: string }>()
/** Each session's newest draw of its client part: an older one still reading its view draws nothing over it. */
const viewDraws = new Map<string, number>()

// ---------------------------------------------------------------- (0.5.5) a newer mod installed on this machine
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/**
 * The newest mm-bridge on this machine, by session, when it is later than this thread's own VERSION ('' otherwise), and
 * when that was looked for. (0.7.19) `ran`: the newest later one a thread on this machine reported running in the last
 * RAN_HERE_MS ('' when none).
 */
export const newerMod = new Map<string, { version: string; at: number; ran: string }>()

/**
 * (0.7.19) The later mm-bridge this session last found RUNNING on this machine (`checkVersions`: reported in `mm.versions`
 * in the last RAN_HERE_MS), or '' when it found none: a session behind one leaves the sync to it. A later one only in the
 * plugin cache does not count: it draws the restart line, and the sync goes on here. No store read, no app call.
 */
export function behindBy(id: string): string {
  return newerMod.get(id)?.ran ?? ''
}

export async function selfId($: EngineInterface): Promise<string> {
  const cli = await instanceId($)
  const known = selves.get(cli)
  if (known) return known
  // (R10: an app that does not answer in time leaves this thread unknown for now, as no app at all does)
  const me = await desktopOnly(async () => (await mcpJsonWithin($, 'ccd_session_mgmt', 'get_session', { session_id: 'self' })) as AppThread | null, null)
  if (!me?.sessionId) return ''
  selves.set(cli, me.sessionId)
  return me.sessionId
}

/** This thread's id as the timer already learnt it, or '': no app call is made to find it out. */
export async function knownSelf($: EngineInterface): Promise<string> {
  return selves.get(await instanceId($)) ?? ''
}

/** (0.7.55) The tag of the token each feed this session read was read with (`holderTag`): `Last.holder`. */
export const feedHolder = new WeakMap<Feed, string>()

/**
 * The app's list of threads does not say which Claude Code session runs in each, and the feed names a
 * thread by that session id (it is what the worklog hook sends). So every session writes down its own
 * pair, and the session that syncs reads them all: a thread opened since this version was installed can
 * be matched to the client its session declared.
 */
export async function recordSelf($: EngineInterface): Promise<void> {
  const app = await selfId($)
  const cli = await instanceId($)
  if (!app || !cli) return
  const now = await $.clock.now()
  const mine = (await storeGet<Pairs>($, 'mm.threads', {}))[cli]
  if (mine && mine.app === app && now - mine.at < DAY_MS) return
  const write = () =>
    patchStore<Pairs>($, 'mm.threads', {}, pairs => {
      // (0.5.9) when the pair was first written for this thread: written with every first write, and kept through
      // the daily rewrite. It is the thread's start for R1b (`threadStart`), so a thread the person goes back to is
      // not made newer by it. ⛔ A pair written before 0.5.9 has none and gets none (M1): its `at` is its last
      // rewrite, not when the thread started, and its thread's start stays unknown.
      const was = pairs[cli]
      if (!was || was.app !== app) pairs[cli] = { app, at: now, since: now }
      else pairs[cli] = typeof was.since === 'number' && Number.isFinite(was.since) ? { app, at: now, since: was.since } : { app, at: now }
      for (const [k, v] of Object.entries(pairs)) if (!v || now - v.at > PAIR_KEEP_MS) delete pairs[k]
    })
  // gone a moment later (another session's write met this one, or this one was never made): written again.
  // A pair the app's own record has since given another thread is the app's word, and is left.
  settleLater($, app, async () => {
    if (!(await storeGet<Pairs>($, 'mm.threads', {}))[cli]) await write()
  })
  await write()
}

/**
 * Puts the list in the Needs-you pane and on the status line. `folds` are the two closed groups under it:
 * neither is counted. `syncedAt` is when the list was worked out: the list drawn from a stored sync says that
 * sync's time, not the time it was drawn. `found` (New people): the sync record's people and where Route can send
 * them; anyone a press here or in another thread resolved in the last PEOPLE_DONE_MS is left out. Never counted.
 * (0.7.21, for the founder) `folds.team`: Team · late, his teammates' late internal tickets by person, then client. Not
 * counted in the header; the status line ended with how many (`· 5 late with the team`).
 * ⛔ (0.7.27, Rob 2026-11-05: "everything that shows up as needing to be worked on right now, which usually means yellow or
 * red, shouldn't show up for me and clutter my page ... I just need to lay eyes on it once a day") The founder's pane and strip
 * show neither With a teammate nor Team · late: he sees his teammates' work on the 9 AM image. `/mm status` keeps its counts,
 * and a PM's and a member's page keeps its sections.
 */
export async function showQueue(
  $: EngineInterface,
  member: string,
  items: QueueItem[],
  rows: Row[],
  pinned: number,
  now: number,
  folds: { teammate: Row[]; checking?: Row[]; team?: MmTeam[] },
  syncedAt = now,
  found: Pick<Last, 'people' | 'routeTo' | 'founder' | 'teammate' | 'rowPins' | 'held'> = {},
): Promise<void> {
  const teammateRows = found.founder === true ? [] : folds.teammate
  const teamRows = found.founder === true ? [] : (folds.team ?? [])
  const people = await peopleShown($, found.people, now)
  const routeTo = Array.isArray(found.routeTo) ? found.routeTo : []
  // (0.7.5, the panel redesign; Rob, 2026-10-27: "queue first, one merged time list, plain numbers") The list is what
  // needs the viewer now: the internal-ops item listed by the viewer's internal queue alone is drawn under it as `Your
  // build queue`, and a client listed by undated tickets alone goes to the closed group `No due date`.
  const byPid = new Map(items.map(it => [it.projectId, it]))
  const home = items.find(it => queuedOf(it).length > 0)
  const homeRow = home ? rows.find(r => r.projectId === home.projectId) : undefined
  const build = home && homeRow ? buildOf(home, homeRow) : undefined
  // (0.7.32, Rob 2026-11-06: "so it's still one press away") The founder's page has no With a teammate (0.7.27): an undated
  // ticket of his on a client listed there is under `No due date` too, or it would be on no part of his page.
  const besideMate = new Set(found.founder === true ? (found.teammate ?? []).filter(it => (it.undatedTasks ?? 0) > 0).map(it => it.projectId) : [])
  const undated = [...rows.filter(r => {
    const it = byPid.get(r.projectId)
    return it !== undefined && noDateGroup(it)
  }), ...folds.teammate.filter(r => besideMate.has(r.projectId))]
  const listed = rows.filter(r => {
    const it = byPid.get(r.projectId)
    return !it || needsYouNow(it) || (it.kind === 'queue' && !build)
  })
  // ⛔ (0.7.81, Rob 2026-11-25: "Need You should be pinned, even if it's on pace. These two areas are supposed to be based on the
  // same rules.") Needs you is what should be pinned: the pin report's clients (`needsYouSet`), the rows the team view shows under
  // the person's name. The rest of the dated list is one Coming up line under it, and counts nowhere.
  const pinSet = needsYouSet(items, found.rowPins, now)
  const needing = listed.filter(r => pinSet.has(r.projectId))
  const comingUp = comingUpText(items, pinSet, found.held, now)
  const queue: MmQueue = {
    // (R1: no cap on pins any more; the header counts the list)
    header: listed.length ? `Needs you now (${listed.length})` : 'Nothing needs you right now.',
    rows: listed.map(r => (found.rowPins?.[r.projectId] ? { ...r, pin: found.rowPins[r.projectId] as RowPin } : r)),
    // (0.7.5) one clock: the person's own, in the one line at the bottom of the pane
    note: `Updated ${localClock(syncedAt)}`,
    syncedAt,
    ...(teammateRows.length ? { teammate: teammateRows } : {}),
    ...(folds.checking?.length ? { checking: folds.checking } : {}),
    ...(undated.length ? { undated } : {}),
    ...(build ? { build: { total: build.total, top: [...build.top], row: build.row } } : {}),
    // (0.7.73) the You section's rows: what each listed client needs from the person, by when, why and its pin (you.ts)
    you: youOfListed(needing, byPid, found.rowPins, now),
    ...(comingUp ? { comingUp } : {}),
    ...(teamRows.length ? { team: teamRows } : {}),
    ...(people.length ? { people, ...(routeTo.length ? { routeTo } : {}) } : {}),
  }
  await $.state.set(QUEUE, queue)
  await revealNewPackages($, items)
  const { value: notice } = await $.state.get(NOTICE)
  if (notice?.text && now - notice.at > SYNC_MS) await $.state.set(NOTICE, { text: '', at: now })
  // (0.7.21) and, for the founder, how many of his teammates' tickets are late (`· 5 late with the team`): none, no segment
  const late = teamLateSegment(teamLateSplit(teamRows))
  await putStatus($, 'base', needing.length ? `MM: ${needing.length} need you · ${pinned} pinned${late}` : `MM: clear${late}`)
}

/** (0.7.122) By package: what the client sent besides words, as OW's pickup read here last listed it (`readOwPage`). At most INBOUND_KEPT. */
export const inboundRead = new Map<string, InboundMedia[]>()

export function noteInbound(packageId: string, items: InboundMedia[]): void {
  inboundRead.delete(packageId)
  inboundRead.set(packageId, items)
  for (const old of [...inboundRead.keys()].slice(0, Math.max(0, inboundRead.size - INBOUND_KEPT))) inboundRead.delete(old)
}

// ---------------------------------------------------------------- (0.7.120) signed presses (send-path hardening H4)
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.40) The draw failures of a row already noted this session: one line each in bridge-notices.log. At most ROW_FAILURES_MAX, the oldest dropped first. */
const rowFailures = new Set<string>()

/** (0.7.40) Whether this draw failure is new: noted once, the set kept to ROW_FAILURES_MAX. */
export function firstRowFailure(key: string): boolean {
  if (rowFailures.has(key)) return false
  rowFailures.add(key)
  for (const old of [...rowFailures].slice(0, Math.max(0, rowFailures.size - ROW_FAILURES_MAX))) rowFailures.delete(old)
  return true
}
/**
 * (0.7.40) The rows the `ToolUse` hook drew a tree for, by `<surface>:<tool_use_id>`, and what it drew: the card, or one of its three
 * lines. The `ToolResult` hook draws under these alone, in place of the model's answer. A row is taken off again whenever its draw falls
 * back to the engine's. At most ROWS_MAX, the oldest dropped first.
 */
export const drawnRows = new Map<string, RowKind>()

/** (0.7.48) By the live call's tool_use_id: the reply row (`<surface>:<requestId>`) that draws its card. At most ROWS_MAX, the oldest dropped first. */
export const lineOfCall = new Map<string, string>()
/**
 * (0.7.48) By reply row: the call that was live when the row first named that call's tag. A row stays with that call, so when the same tag
 * is asked for again only the line after the newer call draws the card; an older line keeps its words alone. At most ROWS_MAX.
 */
export const callOfLine = new Map<string, string>()

/**
 * (0.7.40) This row drew its own tree, the card or a line. A row new to the list, or one that drew the other kind, asks for one redraw
 * (`$.ui.invalidate`), so an answer drawn before its row was built is drawn for it too; one already listed as it is asks for none, so the
 * redraw ends there.
 */
export function noteRow($: EngineInterface, row: string, kind: RowKind): void {
  if (drawnRows.get(row) === kind) return
  drawnRows.set(row, kind)
  for (const old of [...drawnRows.keys()].slice(0, Math.max(0, drawnRows.size - ROWS_MAX))) drawnRows.delete(old)
  try {
    $.ui.invalidate('ui.render')
  } catch {
    // the answer is hidden at its next draw
  }
}

/**
 * (0.7.40) The tags the thread was told of (`DRAW_FAILED`): once a tag a session, so it can never repeat or loop. (0.7.75) Kept on the
 * thread's record too (`CardShown.told`), so a new process of the thread tells none of them again.
 */
const drawFailTold = new Set<string>()

/** (0.7.75) Each thread's record as this process read it from the store, or has changed it since, by session id. */
const shownKept = new Map<string, CardShown | null>()

/**
 * (0.7.75) This thread's record: read from the store once a process (and again after a reload of the code), then as this process keeps it.
 * A tag it says was told is never told here (`drawFailTold`). Null with none, or a store that cannot be read. Reads only. Never throws.
 */
export async function shownRec($: EngineInterface): Promise<CardShown | null> {
  try {
    const sid = await instanceId($)
    if (!sid) return null
    if (!shownKept.has(sid)) {
      const read = readShown((await storeGet<Record<string, unknown>>($, 'mm.cardShown', {}))[sid])
      // a change this process made while the store was read stands
      if (!shownKept.has(sid)) shownKept.set(sid, read)
    }
    const rec = shownKept.get(sid) ?? null
    for (const label of rec?.told ?? []) drawFailTold.add(label)
    return rec
  } catch {
    return null
  }
}

/**
 * (0.7.75) A change to this thread's record: kept in this process at once, then written to the store, made on the store's fresh copy of this
 * thread's entry alone (`patchStore`). Never awaited by a draw: a render hook writes nothing itself. Never throws: a record not written is
 * one a new process does not have, which is how every process was before 0.7.75.
 */
export async function keepShown($: EngineInterface, change: (rec: CardShown | null) => CardShown | null): Promise<void> {
  try {
    const sid = await instanceId($)
    if (!sid) return
    await shownRec($)
    // nothing awaited between the read and the write of this process's copy: two changes in a row both stand
    shownKept.set(sid, change(shownKept.get(sid) ?? null))
    await patchStore<Record<string, unknown>>($, 'mm.cardShown', {}, fresh => {
      const was = readShown(fresh[sid])
      const now = change(was)
      if (sameValue(now, was)) return false
      delete fresh[sid]
      if (now) fresh[sid] = now
      capped(fresh, CARD_SHOWN_MAX)
    })
  } catch {
    // kept in this process alone
  }
}

/**
 * (0.7.75) The live `mm card` call: this process's (`askedOf`, in `$.state`), else the one the thread's record keeps from an earlier process
 * (`shownRec`). The state's wins: it is the newest this process answered. Reads only.
 */
export async function liveAsked($: EngineInterface): Promise<MmCardAsked | null> {
  return (await askedOf($)) ?? (await shownRec($))?.asked ?? null
}

/** (0.7.75) The `mm card` call this process answered ready, last: its own turn's end owes that card (`owe`), never `owedFromEarlier`. */
let askedHere = ''

/**
 * (0.7.40) The main thread's own `mm card` that answered ready is the live one: its row in the thread draws the card. A sub-agent's call
 * never is: its row is not in the thread the person reads, and the send gate reads the main chain alone. (0.7.75) It goes on the thread's
 * record too, with no line yet (`keepShown`), so a new process of the thread has the live call. Never throws: the answer stands, and the
 * row then draws one line in place of the card.
 */
export async function noteCardAnswer($: EngineInterface, call: { args: string; toolUseId: unknown; ownCall: boolean }, result: string): Promise<void> {
  try {
    const packageId = cardAskOf(call.args)
    const ready = CARD_READY_HEAD.exec(result)
    const toolUseId = call.toolUseId
    if (!call.ownCall || !packageId || !ready || typeof toolUseId !== 'string' || !toolUseId) return
    const label = ready[1] as string
    await noteAsked($, { packageId, label, toolUseId })
    askedHere = toolUseId
    const at = await $.clock.now()
    await keepShown($, rec => ({ asked: { packageId, label, toolUseId, at }, told: rec?.told ?? [] }))
  } catch {
    // the answer stands
  }
}

/**
 * (0.7.40) Tell the thread, once for this tag in this session, that the live card could not be drawn: it then prints the page. (0.7.48) Or,
 * in the same words' place and on the same once-a-tag record, that it is not drawn under the thread's line (CARD_NOT_SHOWN).
 */
export function tellDrawFailed($: EngineInterface, label: string, text: string = DRAW_FAILED(label)): void {
  if (!/^[0-9a-f]{12}$/.test(label) || drawFailTold.has(label)) return
  drawFailTold.add(label)
  // (0.7.75) on the thread's record too, so no new process of the thread tells this tag again
  void keepShown($, rec => (rec ? { ...rec, told: [...rec.told.filter(t => t !== label), label].slice(-TAGS_TOLD_MAX) } : rec))
  void (async () => {
    try {
      await $.prompt.submit({ text })
    } catch {
      // the row is the engine's, and its answer shows: the person can still ask for the page
    }
  })()
}

let owedCard: Owed | null = null
/** (0.7.75) Whether this process has looked for a card an earlier one owed (`owedFromEarlier`): once, at the first draw of the thread. */
let earlierLooked = false

/** (0.7.79) By `<row>\n<tool_use_id>`: a reply row already placed after or before that call. At most ROWS_MAX, the oldest dropped first. */
export const lineWrittenOf = new Map<string, 'after' | 'before'>()

/**
 * (0.7.79) Where this reply was written against the call `toolUseId` (`LineWritten`). (0.7.94) First by the row's own place in the
 * transcript (`rowPlace`): a row written after the call is after it, whatever its words. Where the row cannot be placed, by its words: the
 * whole reply's text is looked for in the transcript's assistant messages; where the surface drew it otherwise than the transcript holds
 * it, the words leading up to the tag stand for it, and those found on both sides of the call (two lines that end alike) count as before:
 * no card, so the check tells the thread to print the page. Reads only. Never throws.
 */
export async function lineWritten($: EngineInterface, toolUseId: string, label: string, text: string, requestId = ''): Promise<{ written: LineWritten; final: boolean }> {
  const whole = flat(text)
  const tag = `Package ${label}`
  const end = whole.lastIndexOf(tag)
  const tail = end >= 0 ? whole.slice(Math.max(0, end - 120), end + tag.length) : ''
  // the words as the 0.7.79 rule reads them: the whole reply, or else the words leading up to the tag
  const sidesOf = (said: string[], at: number) => {
    const sides = (words: string) => ({
      before: said.slice(0, at + 1).some(s => s.includes(words)),
      after: said.slice(at + 1).some(s => s.includes(words)),
    })
    const found = whole ? sides(whole) : { before: false, after: false }
    return !found.before && !found.after && tail ? sides(tail) : found
  }
  let found: { before: boolean; after: boolean } | null = null
  try {
    const messages = await $.session.messages()
    const at = Array.isArray(messages) ? messages.findIndex(m => m.role === 'assistant' && (m.toolUses ?? []).some(u => u.tool_use_id === toolUseId)) : -1
    if (at >= 0) found = sidesOf(messages.map(m => (m.role === 'assistant' ? flat(String(m.text ?? '')) : '')), at)
  } catch {
    // the session's own record could not be read: the row's place may still say
  }
  const place = await rowPlace($, toolUseId, requestId, sidesOf)
  if (place === 'after' || place === 'before') return { written: place, final: true }
  // (0.7.94) a verdict of the words for a row the file does not show yet is not kept: a later draw, once the file holds it, places it
  const final = place !== 'unwritten'
  if (place === 'unwritten') {
    // not in the file after the call: still being written while the turn is under way (its end draws the rows again), or the file is behind
    // what the session holds (looked at again shortly); past those looks, the words decide as they did before 0.7.94
    if (turnOpen) return { written: 'pending', final: false }
    if (found?.after !== false && lookAgainSoon($, `${requestId}\n${toolUseId}`)) return { written: 'pending', final: false }
  }
  if (!found) return { written: 'unread', final }
  if (found.before) return { written: 'before', final }
  return { written: found.after ? 'after' : 'pending', final }
}

/**
 * (0.7.94) By `<requestId>\n<tool_use_id>`: how many looks were scheduled for that row for a file not yet written, and whether one is
 * still to come (`waiting`): draws in between neither schedule nor count another.
 */
const lookedAgain = new Map<string, { n: number; waiting: boolean }>()

/**
 * (0.7.94) Where a reply row was written against the live call, by the row's own place in the session's transcript file, never its words
 * (Rob's pinned threads, 2026-11-30: a thread asked `mm card` again for a package already shown and ended with the same line as before;
 * that line's words were also above the call, so the 0.7.79 rule read it as an older line, `card ready` drew no card, and Rob was asked for
 * the page). The row's message (`ROW_OF_MESSAGE`, or its line's uuid) is looked for among the lines after the call's own line:
 * - `after`: one of its lines comes after the call's line; `before`: at or before it;
 * - `unwritten`: none of the file after the call is that row, and no other line after the call holds its words (`sidesOf`): still being
 *   written, or written before what was read (`lineWritten` looks again, then lets the words decide);
 * - `null`: the row cannot be placed (no id of a message, no transcript file found, the call not in the end that was read): the words decide.
 * A line after the call that holds the row's words but is another message's means this row is an older one that ends alike: `before`.
 * Reads only. Never throws.
 */
async function rowPlace(
  $: EngineInterface,
  toolUseId: string,
  requestId: string,
  sidesOf: (said: string[], at: number) => { before: boolean; after: boolean },
): Promise<'after' | 'before' | 'unwritten' | null> {
  try {
    const key = ROW_OF_MESSAGE.exec(requestId)?.[1] ?? (ROW_UUID.test(requestId) ? requestId : '')
    if (!key || !toolUseId) return null
    const file = await sessionTranscript($)
    if (!file) return null
    const size = Number((await $.fs.stat(file))?.size)
    if (!(size > 0)) return null
    for (const span of TAIL_READS) {
      const offset = Math.max(0, size - span)
      const rows = await tailRows($, file, offset, size)
      let call = rows.length - 1
      while (call >= 0 && !rows[call]?.toolUses.includes(toolUseId)) call--
      if (call < 0) {
        if (offset === 0) return null
        continue
      }
      // the call's own message was written before its answer, whatever of it comes after the call's line (another call beside it)
      if (rows[call]?.message === key) return 'before'
      // a reply row is a text block: a message's lines that hold no text (its calls) do not place it
      const isRow = (r: TranscriptLine | null) => !!r && ((r.message === key && r.text !== '') || r.uuid === key)
      if (rows.slice(call + 1).some(isRow)) return 'after'
      if (rows.slice(0, call + 1).some(isRow)) return 'before'
      // another message after the call ends with this row's words: this row is an older line, written before the call
      const said = [flat(rows[call]?.text ?? ''), ...rows.slice(call + 1).map(r => flat(r?.text ?? ''))]
      return sidesOf(said, 0).after ? 'before' : 'unwritten'
    }
    return null
  } catch {
    return null
  }
}

/** (0.7.94) The tail reads of the file at its last size, by offset (one a window): read again only once the file has grown. */
let tailRead: { file: string; size: number; rows: Map<number, Array<TranscriptLine | null>> } | null = null

/** (0.7.94) The file's assistant lines from `offset` to `size`, a line cut by the offset left out; other lines are null. */
async function tailRows($: EngineInterface, file: string, offset: number, size: number): Promise<Array<TranscriptLine | null>> {
  if (tailRead?.file !== file || tailRead.size !== size) tailRead = { file, size, rows: new Map() }
  // this size's own record: a read that finishes after the file has grown never lands in the newer size's
  const cache = tailRead
  const kept = cache.rows.get(offset)
  if (kept) return kept
  const lines = String(await $.fs.read(file, { offset, length: size - offset })).split('\n')
  if (offset > 0) lines.shift()
  const rows = lines.map(l => (l.includes('"assistant"') ? lineOf(l) : null))
  cache.rows.set(offset, rows)
  return rows
}

/** (0.7.94) This session's transcript file, by session id: once found, kept for the process. */
let transcriptFound: { sid: string; file: string } | null = null

/**
 * (0.7.94) The file Claude Code writes this session's transcript to (`transcriptPath`): under CLAUDE_CONFIG_DIR where it is set, else
 * `~/.claude`, in the folder of the session's start (`$.session.root()`) or its working folder now. '' when none of those exists.
 */
async function sessionTranscript($: EngineInterface): Promise<string> {
  const sid = String((await $.session.id()) ?? '')
  if (transcriptFound?.sid === sid) return transcriptFound.file
  const config = (await $.env.get('CLAUDE_CONFIG_DIR')) || undefined
  const h = await home($)
  for (const where of [() => $.session.root(), () => $.session.cwd()]) {
    const cwd = await Promise.resolve()
      .then(where)
      .catch(() => '')
    const file = transcriptPath(h, cwd, sid, config)
    if (file && (await $.fs.exists(file).catch(() => false)) === true) {
      transcriptFound = { sid, file }
      return file
    }
  }
  return ''
}

/**
 * (0.7.94) Draw the rows again in LOOK_AGAIN_MS, at most LOOK_AGAIN_MAX times for this row and call: false once those are spent (or the
 * clock refused), so the row's words then decide.
 */
function lookAgainSoon($: EngineInterface, key: string): boolean {
  const was = lookedAgain.get(key) ?? { n: 0, waiting: false }
  if (was.waiting) return true
  if (was.n >= LOOK_AGAIN_MAX) return false
  const it = { n: was.n + 1, waiting: true }
  lookedAgain.set(key, it)
  trimRows(lookedAgain)
  try {
    void Promise.resolve(
      $.clock.after(LOOK_AGAIN_MS, () => {
        it.waiting = false
        try {
          $.ui.invalidate('ui.render')
        } catch {
          // the row draws at its next draw
        }
      }),
    ).catch(() => {
      it.waiting = false
    })
    return true
  } catch {
    it.waiting = false
    return false
  }
}
/** (0.7.48) When a surface last drew this thread: its band, or one of its reply rows. */
let threadDrawnAt = 0
/** (0.7.48) When this thread's current turn of the main conversation began; null until one has in this process. */
let turnBeganAt: number | null = null

/** (0.7.52) Whether a turn of the main conversation is under way in this process. */
let turnOpen = false

/** (0.7.48) The turn under way began now. */
export async function noteTurnBegan($: EngineInterface): Promise<void> {
  turnBeganAt = await $.clock.now()
  turnOpen = true
}

/** (0.7.52) The turn under way ended, however it ended. */
export function noteTurnEnded(): void {
  turnOpen = false
}

/**
 * (0.7.52) The line that took the card is drawn as a summary now (Rob, 2026-11-11: "Let's finish those", the gap #98 left open). The desktop
 * app's default view can show a summary in place of a reply line, the `isSummary` row; a card under the line is not drawn there, so the
 * line gives the card back: the call's row draws it again, and a later line of the same tag may take it. A card given back after the turn
 * has ended is owed to the screen again (`owe`'s check), so the thread prints the page if no line shows it within SHOWN_WAIT_MS of a
 * screen drawing the thread; while the turn is under way, the turn's end owes it.
 */
export async function releaseLine($: EngineInterface, row: string): Promise<void> {
  const calls = [...lineOfCall].filter(([, line]) => line === row).map(([call]) => call)
  if (!calls.length) return
  for (const call of calls) lineOfCall.delete(call)
  // (0.7.75) and off the thread's record: a new process lets a later line of the tag take it too
  void forgetLine($, row)
  try {
    $.ui.invalidate('ui.render')
  } catch {
    // the call's row draws the card at its next draw
  }
  if (turnOpen) return
  const asked = await liveAsked($)
  if (!asked || !calls.includes(asked.toolUseId) || drawFailTold.has(asked.label)) return
  owedCard = { toolUseId: asked.toolUseId, packageId: asked.packageId, label: asked.label, since: asked.at, armed: false }
  armShown($)
}

/** (0.7.75) The row gave its card back: the thread's record no longer names it as the line that takes the card. Never throws. */
export async function forgetLine($: EngineInterface, row: string): Promise<void> {
  await keepShown($, rec => (rec?.line === row ? { asked: rec.asked, told: rec.told } : rec))
}

/**
 * (0.7.48) A turn of the main conversation ended with an answer: the ready answer it got, if any, is owed to the screen. (0.7.79) The
 * rows are asked to draw again first: the thread's line was in the transcript only once it had streamed (`lineWritten`'s `pending`),
 * so a draw from before that took no card.
 */
export async function owe($: EngineInterface): Promise<void> {
  const asked = await liveAsked($)
  if (!asked || turnBeganAt === null || asked.at < turnBeganAt) {
    // (0.7.75) a card owed from an earlier process waits out a turn under way (`stillComing`): checked again now it has ended
    if (owedCard?.earlier) armShown($)
    return
  }
  if (lineOfCall.has(asked.toolUseId) || drawFailTold.has(asked.label)) return
  owedCard = { toolUseId: asked.toolUseId, packageId: asked.packageId, label: asked.label, since: asked.at, armed: false }
  try {
    $.ui.invalidate('ui.render')
  } catch {
    // the rows draw again at the next draw
  }
  armShown($)
}

/**
 * (0.7.48) A surface drew this thread: on record, and a card still owed is checked SHOWN_WAIT_MS from now. A card owed for a call that is
 * no longer this session's live one (a newer `mm card` replaced it) is owed no more. Never throws.
 */
export async function noteThreadDrawn($: EngineInterface): Promise<void> {
  try {
    threadDrawnAt = await $.clock.now()
    if (owedCard && (await liveAsked($))?.toolUseId !== owedCard.toolUseId) owedCard = null
    armShown($)
    // (0.7.75) the first draw in this process: a card the thread's record still owes from an earlier one is owed here too
    if (!earlierLooked) {
      earlierLooked = true
      void owedFromEarlier($)
    }
  } catch {
    // the next draw notes it
  }
}

/**
 * (0.7.75) A card the thread's record owes from an earlier process, or from this one before a reload of the code, owed again here: the
 * process that drew it then is gone, and with it the card on the screen. Looked for once a process, at the first draw of the thread. Not for
 * a call this process answered (its turn's end owes that one, `owe`), one a newer call of this process replaced, one whose line drew the
 * card here already, a tag the thread was told of, a package no longer waiting (`offTheLists`), or one the transcript shows settled after
 * the call (`settledAfter`). Never throws.
 */
async function owedFromEarlier($: EngineInterface): Promise<void> {
  try {
    const asked = (await shownRec($))?.asked
    if (!asked || owedCard || asked.toolUseId === askedHere || lineOfCall.has(asked.toolUseId) || drawFailTold.has(asked.label)) return
    const live = await askedOf($)
    if (live && live.toolUseId !== asked.toolUseId) return
    if ((await offTheLists($, asked.packageId)) || (await settledAfter($, asked))) return
    if (owedCard || lineOfCall.has(asked.toolUseId) || drawFailTold.has(asked.label)) return
    const from = await $.clock.now()
    owedCard = { toolUseId: asked.toolUseId, packageId: asked.packageId, label: asked.label, since: Math.min(threadDrawnAt, from), armed: false, earlier: { from } }
    armShown($)
  } catch {
    // the next process looks again
  }
}

function armShown($: EngineInterface): void {
  const it = owedCard
  if (!it || it.armed) return
  it.armed = true
  try {
    void Promise.resolve($.clock.after(SHOWN_WAIT_MS, () => void checkShown($, it).catch(() => {}))).catch(() => {
      it.armed = false
    })
  } catch {
    it.armed = false
  }
}

/** (0.7.48) The check: the line took the card or a newer call replaced it, or nobody has drawn the thread since the answer (checked again at the next draw), or tell. */
async function checkShown($: EngineInterface, it: Owed): Promise<void> {
  if (owedCard !== it) return
  it.armed = false
  if (lineOfCall.has(it.toolUseId) || (await liveAsked($))?.toolUseId !== it.toolUseId) {
    owedCard = null
    return
  }
  if (threadDrawnAt < it.since) return
  // (0.7.75) a card owed from an earlier process gets the time this one needs to draw it again
  if (it.earlier && (await stillComing($, it, it.earlier))) return
  if (owedCard !== it) return
  owedCard = null
  // the line took it while this looked
  if (lineOfCall.has(it.toolUseId)) return
  tellDrawFailed($, it.label, CARD_NOT_SHOWN(it.label))
}

/**
 * (0.7.75) Whether a card owed from an earlier process may still be drawn under its line here, so the thread is not told yet: a turn is under
 * way (its end checks again, `owe`; after a reload of the code only `busyOf` knows it), the card is not drawable here yet and EARLIER_WAIT_MS
 * has not passed since it was owed (its client part is still being read, or its card drawn), or it became drawable less than SHOWN_WAIT_MS
 * ago. Checked again SHOWN_WAIT_MS later while it waits.
 */
async function stillComing($: EngineInterface, it: Owed, earlier: NonNullable<Owed['earlier']>): Promise<boolean> {
  if (turnOpen || (await busyOf($))) return true
  const now = await $.clock.now()
  const card = await cardOf($)
  const held = cardDrawable((await clientPart($)).text, card) && card.packageId === it.packageId && card.tree?.label === it.label
  if (held && earlier.held === undefined) earlier.held = now
  const waiting = earlier.held !== undefined ? now - earlier.held < SHOWN_WAIT_MS : now - earlier.from < EARLIER_WAIT_MS
  if (waiting) armShown($)
  return waiting
}

/**
 * (0.7.48) For tests: the module's record of the turn, the screen and the owed card, as a new process has it. (0.7.75) And all else of this
 * module's that a new process, or a reload of the code, starts without: the lines that took a card, the rows drawn, the tags told, the
 * thread's record as read, and the call answered here.
 */
export function resetShown(): void {
  owedCard = null
  threadDrawnAt = 0
  turnBeganAt = null
  turnOpen = false
  earlierLooked = false
  askedHere = ''
  shownKept.clear()
  lineOfCall.clear()
  callOfLine.clear()
  drawnRows.clear()
  drawFailTold.clear()
  lineWrittenOf.clear()
  lookedAgain.clear()
  transcriptFound = null
  tailRead = null
  // (0.7.121) the thread's own record as the switch sweep last asked for it
  selfLooks.clear()
}

/** (0.7.40) This row fell back to the engine's: unlisted, and a row that was listed asks for one redraw, so its answer shows again. */
export function forgetRow($: EngineInterface, row: string): void {
  if (!drawnRows.delete(row)) return
  try {
    $.ui.invalidate('ui.render')
  } catch {
    // the answer shows at its next draw
  }
}

/** (0.5.28, internal asks) The ask pages this session read less than PICKUP_REUSE_MS ago, for a draw at once. */
export function recentAskPages(it: QueueItem, now: number): Record<string, string> {
  const pages: Record<string, string> = {}
  for (const a of openAsks(it)) {
    const seen = isUuid(a?.id) ? askViews.get(a.id) : undefined
    if (seen && now - seen.at < PICKUP_REUSE_MS) pages[a.id] = seen.text
  }
  return pages
}

/** This draw of the client part is now this session's newest: an older one still reading its view draws nothing over it. */
export async function newDraw($: EngineInterface): Promise<() => Promise<boolean>> {
  const id = await instanceId($)
  const draw = (viewDraws.get(id) ?? 0) + 1
  viewDraws.set(id, draw)
  return async () => viewDraws.get(id) === draw
}

/** No client part: the pane holds the list alone (and a client part still being read is not drawn after this). */
export async function clearClient($: EngineInterface): Promise<() => Promise<void>> {
  await newDraw($)
  await $.state.set(VIEW, { text: '', heading: '' })
  await resetCard($)
  return async () => {}
}

/**
 * The waiting client this thread is linked to, if it is linked to one. From what is stored and this thread's
 * id as the timer (or a pass) already learnt it: no app call (S2).
 */
export async function ownIn($: EngineInterface, items: readonly QueueItem[]): Promise<QueueItem | undefined> {
  const me = await knownSelf($)
  const links = me ? await storeGet<Record<string, string>>($, 'mm.links', {}) : undefined
  const pid = me && links ? ownerOf(me, links) : undefined
  if (pid) return items.find(i => i.projectId === pid)
  // (0.6.0) a second thread of a client: its current project is the client its part shows (Rob, 2026-10-25)
  const key = await knownKey($)
  const cur = key && (await tracks($)) ? (await currents($))[key] : undefined
  if (!cur || !isUuid(cur.pid)) return undefined
  // (0.7.64) not a thread the client's newer thread replaced (`replacedIn`): the client's part is the newer thread's. The
  // links are read again only off the desktop app, where this thread's id may not be known yet (`knownSelf`).
  const mine = { [key]: cur }
  const ls = links ?? (await storeGet<Record<string, string>>($, 'mm.links', {}))
  if (replaceCouldApply(mine, ls, key) && replacedIn(mine, ls, key, await markerRecordsOf($))) return undefined
  return items.find(i => i.projectId === cur.pid)
}

/** (0.7.42) The sync (`mm.last`'s `at`) each session last checked its package's version at (`freshenPackage`). */
export const versionChecked = new Map<string, number>()

/**
 * The one line above the prompt, in every desktop thread (Rob, 2026-10-12: "How do we open this panel up
 * in other threads where it's not already open?"): what needs the person, by R9. In a thread that is a waiting
 * client's, its second button opens that client's part of the pane ((0.7.49) only while the person's close of the pane for
 * that client stands: otherwise the pane opens by itself, and the band offers no way to it). (0.5.14) Its first button is
 * always Start missing threads (`missing`: how many clients need a new thread now, 0 for All threads started). '' draws
 * nothing: no sync on record yet, the bridge paused, a terminal session, or no tracker token on this computer.
 * ⛔ From what is stored only: the last sync, the links, the chips, this thread's id as the timer already learnt it,
 *    and (0.7.49) this session's own record. No feed call, no app call, no sync.
 */
async function bandLine($: EngineInterface): Promise<MmBand> {
  const nothing: MmBand = { text: '' }
  if ((await $.env.get('CLAUDE_CODE_ENTRYPOINT')) !== 'claude-desktop') return nothing
  if (await pausedHere($)) return nothing
  const last = await storeGet<Last | null>($, 'mm.last', null)
  if (!last || !Array.isArray(last.items)) return nothing
  try {
    await token($)
  } catch {
    return nothing
  }
  const now = await $.clock.now()
  const items = last.items
  const links = await storeGet<Record<string, string>>($, 'mm.links', {})
  const me = await knownSelf($)
  // (0.7.11) never a quiet client: no new thread is offered for it
  const noThread = items.filter(i => isFresh(last, i.projectId) && links[i.projectId] === undefined && pinsFor(i, now) && storedRec(last, i.projectId)?.dormant !== true)
  const chips = await chipsOf($, now)
  /** (0.5.4) Where a chip is, by the band's name for its thread: the one it was minted with, else here or elsewhere. */
  const placeOf = (c: Chip): string => c.place || (c.threadId === me ? 'this thread' : 'another thread')
  // (C3) each no-thread client's one chip, wherever it is
  const chipIn = (pid: string): string | undefined => {
    const c = liveChip(chips, pid)
    return c ? placeOf(c) : undefined
  }
  // (C2) the chips of the person's clients with a thread, held by other threads: one entry for each thread
  const elsewhere = new Map<string, string>()
  for (const c of chips) {
    if (c.superseded || !c.auto || c.gen !== CHIP_GEN || c.threadId === me || links[c.projectId] === undefined) continue
    if (!items.some(i => i.projectId === c.projectId)) continue
    if (!elsewhere.has(c.threadId)) elsewhere.set(c.threadId, placeOf(c))
  }
  // (0.5.4) this thread's own refresh failed after the sync on record: the band says so too, until a newer sync
  const { value: queue } = await $.state.get(QUEUE)
  const ownFailed = Boolean(queue?.warning && (queue.warnedAt ?? 0) >= last.at)
  const recOf = (pid: string) => storedRec(last, pid)
  const linkedTarget = (i: QueueItem): boolean => {
    const t = recOf(i.projectId)?.target
    return Boolean(t && !t.suggested && links[i.projectId] === t.sid)
  }
  const stillOpen = items.find(i => fastState(i, now)?.state === 'still_open' && Boolean(recOf(i.projectId)?.target) && !recOf(i.projectId)?.target?.suggested)
  const update = items.find(i => recOf(i.projectId)?.state === 'update' && linkedTarget(i) && pinsFor(i, now))
  const text = bandText({
    pinned: Number(last.pinned) || 0,
    // (fix round 1, L7) anything due within the window, with a thread or not, says Needs you
    pinsNow: items.some(i => pinsFor(i, now)),
    noThread: noThread.map(i => ({ client: cleanName(i.client), due: clockText(i.dueAt, now), chipIn: chipIn(i.projectId), chipHere: Boolean(me) && liveChip(chips, i.projectId)?.threadId === me })),
    chipsElsewhere: [...elsewhere.values()],
    stillOpen: stillOpen ? cleanName(stillOpen.client) : undefined,
    update: update ? cleanName(update.client) : undefined,
    stale: Boolean(last.error) || !(Number.isFinite(last.at) && now - last.at <= STALE_SYNC_MS) || ownFailed,
    // (0.5.5) what this session's last look found (`checkVersions`): no call from here
    newer: newerMod.get(await instanceId($))?.version || undefined,
    // (0.5.7) the notes of the last NOTE_SHOW_MS
    notes: (await storeGet<BandNote[]>($, 'mm.notes', [])).filter(n => n && typeof n.text === 'string' && now - n.at < NOTE_SHOW_MS).map(n => n.text),
  })
  if (!text) return { text: '', at: last.at }
  // (0.5.14) the Start missing threads button, always on the band: how many clients a press of it would start now, as
  // Start all counts them (`needingThreads`); 0 draws All threads started
  // (0.7.11) and the clients off the list whose thread is in another Claude profile, with none of their own here
  const missing = needingThreads(last, links, now).length + awayOffList(last, links).length
  // In a waiting client's thread the line carries the button that opens its part of the pane.
  const mine = me ? ownerOf(me, links) : undefined
  const own = mine ? items.find(i => i.projectId === mine) : undefined
  // ⛔ (0.7.49, Rob 2026-11-11: "We don't need to have something cluttering up that space telling us to open the side panel")
  // only while the person's close of the pane for this client stands (`MmSession.closed`): the one case where the pane does not
  // open by itself (`opensBySelf`). Otherwise neither Drafts nor the waiting line and its button is drawn.
  const closedHere = own !== undefined && (await sessOf($)).closed === own.projectId
  // (0.7.41) and, while a reply package of that client waits in the side pane, the line that says so (`waitingLine`): it goes
  // when the last sync no longer lists the package (sent, closed or handed on), as the package leaves the pane
  const waiting = own && closedHere && pickupOf(own) ? waitingLine(own.client) : ''
  const band: MmBand = own ? { text, ...(closedHere ? { drafts: true } : {}), at: last.at, missing, ...(waiting ? { waiting } : {}) } : { text, at: last.at, missing }
  // (0.7.25) and, in a client's own thread, why it is pinned or why no pin is needed
  const why = mine && me ? await whyHere($, last, mine, me, now) : ''
  return why ? { ...band, why } : band
}

/** Works the band's line out again and redraws it when it changed. */
export async function refreshBand($: EngineInterface): Promise<void> {
  try {
    const band = await bandLine($)
    const { value: was } = await $.state.get(BAND)
    // (0.5.4) the sync it was drawn from is kept with it, so a thread can tell it is behind the store (`catchUp`)
    if ((was?.text ?? '') !== band.text || Boolean(was?.drafts) !== Boolean(band.drafts) || was?.at !== band.at || (was?.missing ?? 0) !== (band.missing ?? 0) || (was?.why ?? '') !== (band.why ?? '') || (was?.waiting ?? '') !== (band.waiting ?? '')) await $.state.set(BAND, band)
  } catch {
    // the band is a convenience: it never breaks a sync or a command
  }
}

/**
 * R15 (Rob, 2026-10-13: "I always have it sorted by date... sorting by date is also ideal"): on this machine's
 * first run of 0.5.2, the app's thread list is set once to group by date, newest activity first (pinned threads
 * stay on top), and the pane says so once (VIEW_NOTICE). Recorded (`mm.viewSet`), so it never runs again on this
 * machine, whatever the person sets afterwards: their choice stands. A call that fails or is refused records no
 * `mm.viewSet` and says nothing; it is tried again in a later session, at most once a day (`mm.viewTry`: the time
 * of the last try, and nothing else).
 * ⛔ Not a press and not the person's act: it touches no pin, title or link. Only the thread that polls runs it.
 */
export async function setViewOnce($: EngineInterface): Promise<void> {
  const id = await instanceId($)
  if (viewTried.has(id) || (await $.store.get('mm.viewSet'))) return
  const now = await $.clock.now()
  const tried = Number(await $.store.get('mm.viewTry')) || 0
  if (tried && now - tried < DAY_MS) return
  viewTried.add(id)
  await $.store.set('mm.viewTry', now)
  const done = async (): Promise<void> => {
    await $.store.set('mm.viewSet', { at: now, version: VIEW_VERSION })
    await say($, VIEW_NOTICE, false)
  }
  let set = false
  try {
    const call = $.mcp.call('ccd_sidebar', 'set_view', { group_by: 'date', sort_by: 'recency' }) as Promise<Mcp>
    const r = await within($, call)
    set = r.ok && !r.value.isError
    // (fix round 1, L11) an answer that comes after the wait, and says it worked, is recorded then
    if (!r.ok) void call.then(late => (late.isError ? undefined : done()), () => undefined).catch(() => undefined)
  } catch {
    set = false
  }
  if (set) await done()
}

// ---------------------------------------------------------------- (0.5.19) Remote Control follows the pin
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.5.19) The sessions whose pass is waiting on the app: a second pass is not started in that session meanwhile. */
const rcPassing = new Set<string>()

/** (0.7.87) Those threads, by `<session> <thread>`: until when they are skipped. */
const rcSkip = new Map<string, number>()
/**
 * (0.7.87) This bridge process, new each time the engine loads the bridge (a thread's session id survives an app restart; this
 * does not): a switch-off is read as the person's only when the same process saw the thread on just before.
 */
const RC_PROCESS = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
/**
 * (0.7.87) The threads the bridge switched off for the cap, by `<session> <thread>`: their last activity before that call
 * (`before`) and, once a pass found it moved, after (`after`). In case the app counts the switch itself as activity, such a
 * thread is ranked by `before` until it moves again, so switching one off never makes it the most recently used and puts it
 * straight back in the top (and another out), pass after pass.
 */
const rcCut = new Map<string, { before: string; at: number; after?: string }>()
/**
 * (0.7.92) The switch-ons the app answered as done in this bridge process, by `<session> <thread>`: when (the record's `at`)
 * and the thread's last activity then. The next pass that finds one off, with the thread neither running nor used since and
 * the record unchanged, reads it as a switch-on the app did not carry out (an unloaded thread): it waits RC_WAIT_MS as after a
 * refusal, and its record is marked `kept`, instead of the bridge asking again on every tick.
 */
const rcAsked = new Map<string, { at: number; activity: string }>()

/** (0.7.87) The last Windows reading, by session. */
const windowsRead = new Map<string, { at: number; read: MemRead }>()

/**
 * (0.7.87, 0.7.91) This computer's memory, as its own system says it: a Mac by `vm_stat` (free + inactive + speculative pages; Node's
 * os.freemem() under-counts there) and `sysctl -n hw.memsize`, Linux by /proc/meminfo (MemAvailable), Windows by Win32_OperatingSystem.
 * Whatever cannot be read is left out (`rcSettle` then keeps the last N). Never throws.
 */
async function readMemory($: EngineInterface): Promise<MemRead> {
  try {
    const platform = platformOf({ OS: await $.env.get('OS'), HOME: await $.env.get('HOME') })
    if (platform === 'linux') return memOfMeminfo(String(await $.fs.read('/proc/meminfo')))
    if (platform === 'mac') {
      const vm = await $.process.run(MAC_VM_STAT, { timeoutMs: MEM_READ_MS })
      const size = await $.process.run(MAC_MEMSIZE, { timeoutMs: MEM_READ_MS })
      return memOfMac(vm.exitCode === 0 ? vm.stdout : '', size.exitCode === 0 ? size.stdout : '')
    }
    if (platform === 'windows') {
      const id = await instanceId($)
      const now = await $.clock.now()
      const last = windowsRead.get(id)
      if (last && now - last.at < WINDOWS_MEMORY_EVERY_MS) return last.read
      const r = await $.process.run(WINDOWS_MEMORY, { timeoutMs: MEM_READ_MS })
      const read = r.exitCode === 0 ? memOfWindows(r.stdout) : {}
      windowsRead.set(id, { at: now, read })
      return read
    }
  } catch {
    // not read: the fallback cap
  }
  return {}
}

/**
 * (0.7.91, Rob 2026-11-28: "only have remote control on for the most recently used up to i think a number based on availbable
 * memory on the device") How many threads keep Remote Control now: N from this computer's memory, held until 2 passes in a row
 * agree (`rcSettle`). Kept in `mm.rccap`, which /mm status reads; written by the thread that polls, and only when it changes.
 */
async function rcCapNow($: EngineInterface, now: number): Promise<number> {
  const { n, write } = rcSettle(heldOf(await $.store.get('mm.rccap')), await readMemory($), now)
  if (write) await $.store.set('mm.rccap', write)
  return n
}

// ---------------------------------------------------------------- (0.7.136) how many threads work at once on this computer
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.136) This computer as one reading: its memory (`readMemory`), and a Mac's pressure level, or a Mac's or Linux's load. Never throws. */
async function readLoad($: EngineInterface): Promise<LoadRead> {
  const mem = await readMemory($)
  try {
    const platform = platformOf({ OS: await $.env.get('OS'), HOME: await $.env.get('HOME') })
    if (platform === 'mac') {
      const r = await $.process.run(MAC_LOAD, { timeoutMs: MEM_READ_MS })
      return { ...mem, ...loadOfMac(String(r.stdout ?? '')), ...(await readDisk($, platform)) }
    }
    if (platform === 'linux') {
      const text = async (path: string): Promise<string> => {
        try {
          return String(await $.fs.read(path))
        } catch {
          return ''
        }
      }
      return { ...mem, ...loadOfLinux(await text('/proc/loadavg'), await text('/proc/cpuinfo')), ...(await readDisk($, platform)) }
    }
  } catch {
    // memory alone
  }
  return mem
}

/**
 * (0.7.136) The cap as it stands (`mm.load`): read again once it is LOAD_EVERY_MS old, by whichever thread needs it first (the
 * thread that polls does on each tick), a lower number at once and a higher one once two readings agree (`capSettle`). Never throws.
 */
export async function loadNow($: EngineInterface, now: number): Promise<CapHeld> {
  const had = capHeldOf(await $.store.get('mm.load'))
  if (had && now - had.at >= 0 && now - had.at < LOAD_EVERY_MS) return had
  const next: CapHeld = { ...capSettle(had, await readLoad($), now), ...(await planTier($, now)) }
  await $.store.set('mm.load', next).catch(() => {})
  return next
}

/**
 * (0.7.136) The room now. `fresh`: the app's list is read now whatever the record's age (a kickoff, on the person's own turn).
 * `claims`: the claims as the caller read them. A list that cannot be had counts nothing working: the cap still counts what the
 * bridge set going.
 */
export async function roomNow($: EngineInterface, now: number, o: { fresh?: boolean; claims?: Readonly<Record<string, UpdateClaim>>; except?: string } = {}): Promise<Room> {
  const held = await loadNow($, now)
  const founder = await isFounder($)
  const cap = capFor(held, founder)
  const working = await workingNow($, now, o.fresh === true)
  const claims = o.claims ?? (await storeGet<Record<string, UpdateClaim>>($, 'mm.updating', {}))
  const sent = await sentSince($, now, working?.at ?? now - WORKING_FRESH_MS)
  const coming = [...claimMarks(claims, now, o.except), ...sent]
  const sids = working?.sids ?? []
  return { held, cap, working: sids, coming, sent, room: wakeRoom(cap, sids, coming), founder }
}

/**
 * (0.7.87) The threads the app's list of 60 leaves out (two of Rob's pinned threads were at 77 and 80, 11-27), looked up by
 * id and added to `threads`: each thread on record (`mm.rc`), so Remote Control the bridge switched on there can still be
 * switched off, and, while the listed threads hold fewer pinned threads than the cap, the other threads the bridge knows
 * pinned (`mm.pins`), newest first. At most RC_LOOKUPS calls, one small answer each. One that answers nothing to act on
 * (not found, archived, not pinned and not on record) is skipped for RC_LOOKUP_SKIP_MS and left as it is; one that does
 * not answer is left as it is.
 */
async function rcLookUp($: EngineInterface, id: string, threads: RcThread[], record: RcRecord, cap: number, now: number): Promise<Set<string>> {
  /** (0.7.104) The threads on record that the app answered archived: off the record (`rcStale`). */
  const gone = new Set<string>()
  const have = new Set(threads.map(t => t.sid))
  const pinnedHere = threads.filter(t => t.pinned).length
  const pins = pinnedHere < cap ? Object.keys(await storeGet<Record<string, Pin>>($, 'mm.pins', {})).reverse() : []
  const wanted = [...new Set([...Object.keys(record), ...pins])].filter(sid => SESSION_ID.test(sid) && !have.has(sid) && !((rcSkip.get(`${id} ${sid}`) ?? 0) > now))
  for (const sid of wanted.slice(0, RC_LOOKUPS)) {
    let raw: unknown = null
    try {
      const r = await within($, mcpJson($, 'ccd_session_mgmt', 'get_session', { session_id: sid }))
      if (!r.ok) continue // no answer: unknown, left as it is
      raw = r.value
    } catch {
      raw = null // refused, or not found: nothing to act on
    }
    const t = rcThread(raw)
    if (t && t.sid === sid && (t.pinned || Object.hasOwn(record, sid))) {
      threads.push(t)
      continue
    }
    const answered = raw as { sessionId?: unknown; isArchived?: unknown } | null
    if (answered && typeof answered === 'object' && answered.sessionId === sid && answered.isArchived === true && Object.hasOwn(record, sid)) gone.add(sid)
    // ⛔ never off the record for a "not found": the app says that of a thread in the person's other Claude profile too (`askApp`)
    rcSkip.set(`${id} ${sid}`, now + RC_LOOKUP_SKIP_MS)
  }
  return gone
}

/**
 * (0.5.19) Remote Control follows the pin. Run by the thread that polls, on each tick, while /mm rc is on: with it
 * off, nothing is asked of the app. Each open thread, as the app answers now (its list leaves this thread out, so
 * `get_session self` too), beside the threads the bridge switched on (`mm.rc`).
 * ⛔ (0.7.87, Rob 2026-11-27: "we dont want all pins to have remote control since that slows the mac down too much") Not
 * every pinned thread: at most `rcCapNow` threads keep Remote Control, the N this computer's memory allows (`rcNumber`, held until 2 passes agree), and the bridge gives it to the pinned threads most recently used (`rcPlan`):
 *   - pinned, in the top, off, not on record: switched on, and put on record;
 *   - pinned, in the top, off, on record: Remote Control dropped (the thread went idle, was unloaded, the app restarted,
 *     a switch-on was still connecting) and is switched on again, unless the bridge saw the person switch it off: off
 *     while the thread was in use (running, or used since) no more than RC_SEEN_MS after this same bridge process
 *     (RC_PROCESS) saw it on. Then it stays off while the thread stays pinned;
 *   - pinned, past the top, on record: switched off and taken off the record;
 *   - not pinned, on record: switched off if it is on, and taken off the record;
 *   - ⛔ Remote Control the bridge did not switch on is never switched off, nor one on record that came back on with no
 *     switch-on of the bridge's since a pass found it off (`dropped`). It uses a place in the cap all the same.
 *     (0.7.104) Except what the app's own default turned on, read while that default is on: on an idle thread it goes on
 *     record as the app's (`app`) and is the bridge's to switch off like its own (`rcAdopt`). (0.7.132) Not only idle: as
 *     soon as it is not running a turn.
 * A thread the app refused and that has not been used since gives its place to the next one (it would only be refused
 * again), and one switched off for the cap is ranked by its activity before that call (`rcCut`) unless it is used since. A thread on record that
 * the app does not list is looked up by id (`rcLookUp`), and so are pinned ones past its 60 while the cap has room. No list
 * from the app: no pass (unknown is never none). A call the app refuses (an error, or a state that is not the one asked
 * for: `rcDone`), or does not answer in APP_WAIT_MS, writes no record, and the thread waits RC_WAIT_MS (`mm.rcwait`, with
 * why: `rcWhy`) unless it is used meanwhile: an unloaded thread ("requires an active session"), one waiting on the person
 * to answer a request, one started from another device. (0.7.87) A switch-on not answered in time goes on record all the
 * same: the app may still carry it out, and the bridge must be able to switch it off. At most RC_MAX_CALLS calls in a pass, switch-offs first; each
 * switch-off that does not happen holds back one switch-on, so the cap holds.
 * ⛔ (0.7.132, Rob 2026-12-14, ~10:15 PM ET: "This needs to be able to be controlled automatically so that things can be showing up
 * on my phone, especially in the server, without a manual approval." Earlier the same evening: "It shouldn't be all sessions. It
 * should only be a certain number. There's a limit that keeps you from getting slowed down." About 10:25 PM: "The pinning rules
 * basically control what shows up in remote control, but with a limit to keep the machine from running too slow. That limit is set
 * flexibly, depending on the load on the machine." Then: "Shoot, not unpin. Turn remote control off. The pinning should stay no
 * matter what. If the bridge is saying for it to be pinned.") The app shows its box "Turn on remote control for this session?" for a
 * switch-on unless the thread already has a link or its "Connect new sessions to Remote Control" is on: on 2026-12-14 after a
 * profile switch, 16 switch-ons in 11 minutes, each a box. So:
 *   A. switch-ons only while the app's default reads exactly true (`appRcDefault`); switch-offs run whatever it reads;
 *   B. the app is never asked to turn its default off (0.7.104 `rcDefaultOff`): with the bridge capping, on is the setup intended;
 *   C. while it is on, Remote Control the bridge did not switch on goes on record as the app's as soon as its thread is not running
 *      a turn (`rcAdopt`, no idle wait), so the plan switches it off when the thread is not pinned or is past the cap. A switch-off
 *      the bridge saw the person make still keeps that thread off (`person`);
 *   D. a switch-on put to the person as the box and left off (they said no, or it could not be shown: `rcBoxWhy`) is not asked
 *      again while the thread stays pinned (`box` in `mm.rcwait`): only once a pass sees it unpinned, or the default reads true
 *      after reading otherwise;
 *   E. /mm status says when the default is not on (RC_SETTING_OFF_SAID);
 *   F. the cap is as before (`rcCapNow`, `rcPlan`, `rcLowThreads`, RC_MAX_CALLS).
 * ⛔ Load only ever turns Remote Control off, on the least needed pinned threads (`rcPlan`: the most recently used keep it, a
 * client's thread with no clock ranks last): nothing here calls set_pinned or changes a pin.
 */
export async function rcFollowsPin($: EngineInterface): Promise<void> {
  if (await pausedHere($)) return
  // ⛔ (0.7.136) the founder's computer where /mm rc is on (his settings file is not read otherwise); a teammate's where it is on,
  // or wherever the app's default is (`rcModeOf`)
  if ((await storeGet<Last | null>($, 'mm.last', null))?.founder === true && !(await rcPinOn($))) return
  const mode = await rcModeOf($)
  if (!mode.runs) return
  const id = await instanceId($)
  if (rcPassing.has(id)) return
  rcPassing.add(id)
  try {
    // (0.5.21) the 60 most recent threads, as `sessions()` asks: the app's answer for 200 (about 92,000 characters on
    // Rob's computer, 10-20) came back as no list, so the pass never ran. The pinned threads were all in the top 32.
    const listed = await desktopOnly(() => mcpJsonWithin($, 'ccd_session_mgmt', 'list_sessions', { limit: 60 }), null)
    if (!Array.isArray(listed)) return
    const me = await desktopOnly(() => mcpJsonWithin($, 'ccd_session_mgmt', 'get_session', { session_id: 'self' }), null)
    const threads: RcThread[] = []
    for (const raw of [me, ...listed]) {
      const t = rcThread(raw)
      if (t && !threads.some(x => x.sid === t.sid)) threads.push(t)
    }
    const now = await $.clock.now()
    // (0.7.136) what is mid-turn, from the list this pass read anyway: for the cap on threads at once (`roomNow`)
    await noteWorking($, threads, now)
    const shaped = (v: unknown) => (v !== null && typeof v === 'object' && !Array.isArray(v) ? v : {}) as Record<string, unknown>
    const record = shaped(await $.store.get('mm.rc')) as RcRecord
    const waits = shaped(await $.store.get('mm.rcwait')) as RcWait
    // a wait written more than a day ago is dropped; ⛔ (0.7.132) a box refusal (`box`) is not: it comes off below, by what the pass sees
    const boxWait = (w: unknown) => !!w && typeof w === 'object' && (w as { box?: unknown }).box === true
    const old = (w: unknown) => !boxWait(w) && !(w && typeof w === 'object' && now - (Number((w as { until?: unknown }).until) - RC_WAIT_MS) <= DAY_MS)
    if (Object.values(waits).some(old)) {
      await patchStore<RcWait>($, 'mm.rcwait', {}, fresh => {
        for (const [sid, w] of Object.entries(fresh)) if (old(w)) delete fresh[sid]
      })
    }
    const cap = await rcCapNow($, now)
    const gone = await rcLookUp($, id, threads, record, cap, now)
    const byId = new Map(threads.map(t => [t.sid, t]))
    // (0.7.104) an entry whose thread the pass cannot see comes off the record once the app answers it archived, or once the
    // bridge has not heard of it for RC_STALE_MS (`rcStale`)
    const stale = rcStale(record, new Set(byId.keys()), gone, now)
    if (stale.length) {
      for (const sid of stale) delete record[sid]
      await patchStore<RcRecord>($, 'mm.rc', {}, fresh => {
        let changed = false
        for (const sid of stale) {
          if (!Object.hasOwn(fresh, sid)) continue
          delete fresh[sid]
          changed = true
        }
        return changed
      })
    }
    // ⛔ (0.7.104) the app's default for new threads: while it is on, Remote Control it turned on goes on record as the app's
    // (`rcAdopt`), so the cap switches it off like the bridge's own. Before this every such thread counted as the person's and was
    // never touched. ⛔ (0.7.132) C: as soon as its thread is not running a turn (0.7.104 waited until it had been idle 30 minutes);
    // B: the app is no longer asked to turn its default off (`rcDefaultOff`, 0.7.104 to 0.7.131)
    const appDefault = mode.appDefault
    if (appDefault === true) {
      const adopt = rcAdopt(threads, record)
      if (adopt.length) {
        for (const sid of adopt) {
          const title = byId.get(sid)?.title
          record[sid] = { at: now, app: true, ...(title ? { title: short(title, 80) } : {}) }
        }
        await patchStore<RcRecord>($, 'mm.rc', {}, fresh => {
          let changed = false
          for (const sid of adopt) {
            if (Object.hasOwn(fresh, sid)) continue
            fresh[sid] = record[sid] as RcEntry
            changed = true
          }
          return changed
        })
      }
    }
    // ⛔ (0.7.132) D: a box refusal (`box`) comes off once a pass sees its thread unpinned (unpinned and pinned again, it is asked
    // again), once the default reads true after a pass read it otherwise (`unset`: the person turned the setting on, so the app asks
    // no box now), or once the pass has not seen its thread for RC_STALE_MS since the refusal. A pass that reads the default not true
    // marks each (`unset`). Never because time passed, or because the thread was used: either would bring the box back.
    const lift: string[] = []
    const mark: string[] = []
    for (const [sid, w] of Object.entries(waits)) {
      if (!boxWait(w)) continue
      const t = byId.get(sid)
      if ((t && !t.pinned) || (appDefault === true && w.unset === true) || (!t && now - (Number(w.until) - RC_WAIT_MS) > RC_STALE_MS)) lift.push(sid)
      else if (appDefault !== true && w.unset !== true) mark.push(sid)
    }
    if (lift.length || mark.length) {
      for (const sid of lift) delete waits[sid]
      for (const sid of mark) waits[sid] = { ...(waits[sid] as RcWait[string]), unset: true }
      await patchStore<RcWait>($, 'mm.rcwait', {}, fresh => {
        let changed = false
        for (const sid of lift) {
          if (!boxWait(fresh[sid])) continue
          delete fresh[sid]
          changed = true
        }
        for (const sid of mark) {
          const w = fresh[sid]
          if (!boxWait(w) || (w as RcWait[string]).unset === true) continue
          fresh[sid] = { ...(w as RcWait[string]), unset: true }
          changed = true
        }
        return changed
      })
    }
    // (0.7.92) a switch-on the app answered as done that this pass finds off, the thread neither running nor used since and
    // its record unchanged: the app did not carry it out. It waits as after a refusal, and its record is the app's kept request.
    for (const t of threads) {
      const key = `${id} ${t.sid}`
      const asked = rcAsked.get(key)
      if (!asked) continue
      rcAsked.delete(key)
      const e = Object.hasOwn(record, t.sid) ? (record[t.sid] as Partial<RcEntry> | null) : undefined
      if (t.on || !e || typeof e !== 'object' || e.at !== asked.at || t.running || t.activity !== asked.activity) continue
      if (!(now < asked.at + RC_WAIT_MS)) continue
      const wait = { until: asked.at + RC_WAIT_MS, activity: t.activity, why: 'the app took the switch-on but Remote Control stayed off (the thread is not loaded)', ...(t.title ? { title: short(t.title, 80) } : {}) }
      waits[t.sid] = wait
      record[t.sid] = { ...(e as RcEntry), kept: true }
      await patchStore<RcWait>($, 'mm.rcwait', {}, fresh => void (fresh[t.sid] = wait))
      await patchStore<RcRecord>($, 'mm.rc', {}, fresh => {
        const now_ = fresh[t.sid] as Partial<RcEntry> | null | undefined
        if (!now_ || typeof now_ !== 'object' || now_.at !== asked.at) return false
        fresh[t.sid] = { ...(now_ as RcEntry), kept: true }
      })
    }
    // the threads the app refused and that have not been used since: they take a place only when one is left over. (0.7.132) A box
    // refusal (`box`) too, used since or not: it is not asked again while it stays pinned
    const refused = new Set(threads.filter(t => Object.hasOwn(waits, t.sid) && (waits[t.sid]?.box === true || waits[t.sid]?.activity === t.activity)).map(t => t.sid))
    // a thread switched off for the cap is ranked by its activity before that call until it moves again (`rcCut`)
    const ranked = threads.map(t => {
      const key = `${id} ${t.sid}`
      const cut = rcCut.get(key)
      if (!cut) return t
      const moved = t.activity !== cut.before && t.activity !== cut.after
      const bySwitch = cut.after === undefined && Math.abs(Date.parse(t.activity) - cut.at) <= RC_CUT_SLACK_MS
      if (t.on || !t.pinned || (moved && !bySwitch)) {
        rcCut.delete(key)
        return t
      }
      if (moved) cut.after = t.activity
      return { ...t, activity: cut.before }
    })
    // ⛔ (0.7.119, 12-03 switch fix 8) a client's thread the bridge pinned (`mm.pins`, byUs) whose client has no clock now (none of its
    // items on the Needs-you list: `needsYouNow`) ranks after every other pinned thread (`low`): the person's own lanes keep Remote
    // Control first. Internal and self-funnel projects are never a client's (the skill map's kind, and INTERNAL_PROJECTS).
    const lows = await rcLowThreads($)
    const lowered = lows.size ? ranked.map(t => (lows.has(t.sid) ? { ...t, low: true } : t)) : ranked
    // ⛔ (0.7.136, Rob 2026-12-15) a teammate's computer: a pinned thread that does not need them is, for Remote Control alone, as one
    // not pinned (`rcForNeeded`), so the plan switches off what the bridge or the app's default put on it. Its pin stays as it is
    const plan = rcPlan(mode.team ? rcForNeeded(lowered, await rcNeededNow($)) : lowered, record, cap, now, { refused, by: `${id} ${RC_PROCESS}` })
    // what needs no call, in one write: off the record, the person's switch-offs, the threads seen on now and those found off
    if (plan.forget.length || plan.person.length || plan.seen.length || plan.dropped.length) {
      await patchStore<RcRecord>($, 'mm.rc', {}, fresh => {
        let changed = false
        for (const sid of plan.forget) {
          if (!Object.hasOwn(fresh, sid)) continue
          delete fresh[sid]
          changed = true
        }
        for (const sid of plan.person) {
          if (Object.hasOwn(fresh, sid)) {
            fresh[sid] = { ...fresh[sid], person: true } as RcEntry
            changed = true
          }
        }
        for (const sid of plan.seen) {
          if (Object.hasOwn(fresh, sid)) {
            const title = byId.get(sid)?.title
            // (0.7.92) a kept switch-on seen on has been carried out: from now on it can drop like any other
            const { kept: _kept, ...entry } = (fresh[sid] ?? {}) as RcEntry
            fresh[sid] = { ...entry, seen: now, act: byId.get(sid)?.activity ?? '', by: `${id} ${RC_PROCESS}`, ...(title ? { title: short(title, 80) } : {}) } as RcEntry
            changed = true
          }
        }
        for (const sid of plan.dropped) {
          if (Object.hasOwn(fresh, sid) && typeof (fresh[sid] as Partial<RcEntry> | null)?.dropped !== 'number') {
            fresh[sid] = { ...fresh[sid], dropped: now } as RcEntry
            changed = true
          }
        }
        return changed
      })
    }
    let calls = 0
    /** The switch-offs that did not happen (refused, not answered, waiting, past RC_MAX_CALLS): one switch-on fewer each. */
    let notOff = 0
    const ask = async (sid: string, enabled: boolean): Promise<boolean> => {
      const t = byId.get(sid)
      if (!t) return false
      const wait = Object.hasOwn(waits, sid) ? waits[sid] : undefined
      // ⛔ (0.7.132) D: a box refusal holds the switch-on while the thread stays pinned, whatever its time and use; never a switch-off
      if (wait && enabled && wait.box === true) return false
      if (wait && wait.box !== true && now < Number(wait.until) && wait.activity === t.activity) return false
      if (calls >= RC_MAX_CALLS) return false
      calls++
      let ok = false
      let why = ''
      let late = false
      let kept = false
      /** (0.7.132) A switch-on put to the person as the app's box and left off: its why (`rcBoxWhy`). */
      let box: string | null = null
      try {
        const answered = await within($, rcCall($, sid, enabled))
        ok = answered.ok && rcDone(answered.value, enabled)
        late = !answered.ok
        if (!ok) {
          why = rcWhy(answered)
          kept = answered.ok && typeof answered.value === 'string' && RC_KEPT.test(answered.value)
          if (enabled && answered.ok && typeof answered.value === 'string') box = rcBoxWhy(answered.value)
        }
      } catch (err) {
        ok = false // refused
        why = rcWhy(null, err)
        kept = RC_KEPT.test(String((err as Error)?.message ?? err))
        // (0.7.132) the app's words whole (`rcCall`): the box's come after the thread's name
        if (enabled) box = rcBoxWhy(String((err as { said?: unknown } | null)?.said ?? (err as Error)?.message ?? err))
        if (box) why = box
      }
      const at = await $.clock.now()
      if (!ok) {
        await patchStore<RcWait>($, 'mm.rcwait', {}, fresh => {
          fresh[sid] = { until: at + RC_WAIT_MS, activity: t.activity, why, ...(t.title ? { title: short(t.title, 80) } : {}), ...(box ? { box: true as const } : {}) }
        })
        // ⛔ a switch-on not answered in time may still happen: it goes on record, so the bridge still switches it off later
        // (on record and off, it is only asked again). (0.7.92) So does one the app refused but keeps for the thread's next
        // turn (`kept`): it comes on by itself then, and must still be the bridge's to switch off. Any other refusal leaves the
        // record as it was.
        if (enabled && (late || kept)) await patchStore<RcRecord>($, 'mm.rc', {}, fresh => void (fresh[sid] = { at, ...(t.title ? { title: short(t.title, 80) } : {}), ...(kept ? { kept: true as const } : {}) }))
        return false
      }
      await patchStore<RcRecord>($, 'mm.rc', {}, fresh => {
        if (enabled) fresh[sid] = { at, ...(t.title ? { title: short(t.title, 80) } : {}) }
        else if (Object.hasOwn(fresh, sid)) delete fresh[sid]
        else return false
      })
      // (0.7.92) the next pass checks that it held (`rcAsked`)
      if (enabled) rcAsked.set(`${id} ${sid}`, { at, activity: t.activity })
      else rcAsked.delete(`${id} ${sid}`)
      // (0.7.132) a switch-off done leaves a box refusal as it is: the thread is still not asked to switch on while it stays pinned
      if (wait && wait.box !== true) {
        await patchStore<RcWait>($, 'mm.rcwait', {}, fresh => {
          if (!Object.hasOwn(fresh, sid)) return false
          delete fresh[sid]
        })
      }
      if (enabled) rcCut.delete(`${id} ${sid}`)
      else if (t.pinned) rcCut.set(`${id} ${sid}`, { before: t.activity, at })
      return true
    }
    let turnedOff = 0
    let turnedOn = 0
    for (const sid of plan.off) {
      if (await ask(sid, false)) turnedOff++
      else notOff++
    }
    // ⛔ a switch-off that did not happen leaves its thread on: the least recently used switch-ons wait, so the cap holds.
    // ⛔ (0.7.132) A: no switch-on at all unless the app's default reads exactly true (false, left out or unreadable: none), since
    // the app would put each one to the person as its box; the switch-offs above ran all the same
    // ⛔ (0.7.136) and on a teammate's computer, none after /mm rc off (`rcModeOf`)
    const ons = appDefault === true && mode.ons ? plan.on.slice(0, Math.max(0, plan.on.length - notOff)) : []
    for (const sid of ons) if (await ask(sid, true)) turnedOn++
    // (0.7.104) how many threads the pass can see with Remote Control on now, whoever switched it on, beside the cap and the
    // app's default: /mm status and the You strip show them side by side (`mm.rcnow`, written only when one changes)
    await rcNowWrite($, { on: Math.max(0, threads.filter(t => t.on).length - turnedOff + turnedOn), cap, app: appDefault, at: now })
  } finally {
    rcPassing.delete(id)
  }
}

// ---------------------------------------------------------------- (0.7.119) the "Prepare the switch" sweep, (0.7.126) the card first
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.121) Each thread's own record as the app last answered it for the sweep, and when: by this process's session. */
export const selfLooks = new Map<string, { at: number; thread: AppThread | null }>()

/**
 * ⛔ (0.7.126) The card was pressed: the prompt this thread was started with is the card's (SWITCH_PREP_CARD_LEAD). The window's card
 * is settled as `pressed`, so no thread sends the sweep to the department thread as well. Only a card on record, and only once.
 */
export async function switchPrepPressed($: EngineInterface): Promise<void> {
  const acct = await accountKey($)
  if (!acct) return
  const now = await $.clock.now()
  const me = (await knownSelf($)) || (await selfId($))
  let marked = false
  await patchStore<Record<string, SwitchPrepRec>>($, SWITCH_PREP_KEY, {}, fresh => {
    const rec = fresh[acct]
    marked = false
    if (!rec || rec.state === 'pressed' || rec.state === 'started' || !Number.isFinite(cardAtOf(rec))) return false
    fresh[acct] = { ...rec, state: 'pressed', at: now, by: me || rec.by }
    marked = true
  })
  if (marked) await logAuto($, 'switch prep card pressed: this thread is the coordinator')
}

// ---------------------------------------------------------------- (0.7.73) the "You" strip
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.73) The sessions working the strip out now: one at a time each. */
export const youLooking = new Set<string>()

/**
 * (0.7.73) This thread's declared task: the worklog hook's own record of it (`~/.claude/mm-hooks/state/declarations/<session id>.json`,
 * `declared_task`), else what the bridge kept when Claude ran the hook with `--task` here. Null: none declared.
 */
export async function declaredTask($: EngineInterface): Promise<string | null> {
  const clean = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v.trim().replace(/\s+/g, ' ').slice(0, 120) : null)
  try {
    const sid = String(await $.session.id())
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(sid)) {
      const raw = JSON.parse(String(await $.fs.read(`${await home($)}/.claude/mm-hooks/state/declarations/${sid}.json`))) as { declared_task?: unknown }
      const task = clean(raw?.declared_task)
      if (task) return task
    }
  } catch {
    // no record of the hook's for this session: what the bridge kept
  }
  try {
    const key = await threadKey($)
    return key ? clean((await currentFor($, key))?.task ?? pendingTasks.get(key)) : null
  } catch {
    return null
  }
}

// ---------------------------------------------------------------- (0.7.71) alerts: a new pin notifies, a pin or a package sounds
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/**
 * (0.7.71) A pass's alerts, once its record is written. Each new pin's notification (at most ALERT_MAX) is handed to its own thread
 * (`ALERTS_DUE`), and this thread raises what is its own at once (`deliverAlerts`); the line for the rest, and the sound, come from here,
 * now. A notification or a sound the engine refuses is let go: the pin and the record stand. ⛔ Nothing goes to a client or a teammate.
 */
export async function alertsAfter($: EngineInterface, plan: AlertPlan | null, now: number): Promise<void> {
  if (!plan) return
  const handed = plan.notify
  if (handed.length) {
    await patchStore<Record<string, AlertDue>>($, ALERTS_DUE, {}, fresh => {
      for (const pin of handed) fresh[pin.sid] = { text: pin.text, key: `pin:${pin.pid}`, at: now }
    })
    await deliverAlerts($)
  }
  if (plan.more > 0) await notifyOnce($, moreAlertText(plan.more), 'pins:more')
  if (plan.sound) playArrival($)
}

/**
 * (0.7.71) Raises the notifications handed to this thread (`claimDue`): its own at once, and any other thread's that nobody has raised
 * HANDOFF_MS after it was handed over (that thread is not running here). Taken off the store before they are raised, so each is
 * raised once whichever threads look. Run by every running thread every ALERTS_EVERY_MS, and by the thread that synced right after
 * it hands them over. With alerts off on this computer they are dropped unraised.
 */
export async function deliverAlerts($: EngineInterface): Promise<void> {
  if (!(await mayAlert($))) return
  const me = await knownSelf($)
  const now = await $.clock.now()
  let mine: AlertDue[] = []
  await patchStore<Record<string, AlertDue>>($, ALERTS_DUE, {}, (fresh, stored) => {
    if (!stored || !Object.keys(fresh).length) return false
    const claimed = claimDue(fresh, me, now)
    if (Object.keys(claimed.keep).length === Object.keys(fresh).length) return false
    mine = claimed.mine
    for (const k of Object.keys(fresh)) delete fresh[k]
    Object.assign(fresh, claimed.keep)
  })
  if (!mine.length || !alertsOn(await $.store.get(ALERTS_SWITCH))) return
  for (const a of mine) await notifyOnce($, a.text, a.key)
}

/** (0.7.19) The sessions here whose last tick took or kept the lease: they alone look at it between ticks (`renewLease`). */
export const leaseHeld = new Set<string>()

/**
 * (0.7.117) Each session's own run of ticks with no gap longer than AWAKE_GAP_MS: when it began (`since`) and the last tick
 * (`last`). A sleep, a pause of the bridge or a stall of this thread's own worker starts a new run, so a thread that checks the
 * others (`stoppedPass`) gives every thread the full STOPPED_MS again after one: nobody ticks while the computer sleeps.
 */
const awake = new Map<string, { since: number; last: number }>()

/** (0.7.117) This session ticked now: its run of ticks goes on, or a new one begins after a gap. Answers when the run began. */
export function noteAwake(id: string, now: number): number {
  const run = awake.get(id)
  if (!run || now - run.last > AWAKE_GAP_MS || now < run.last) {
    awake.set(id, { since: now, last: now })
    return now
  }
  run.last = now
  return run.since
}

/**
 * ⛔ (0.7.117, OW ticket 5ca6ac05) After the sync this thread made as the lease's holder: the threads the app still runs whose
 * bridge stopped there (stopped.ts says how they are found). Kept in `mm.stopped` for every thread's band and pane, written
 * only when what it says changed. Read only: ⛔ nothing goes into any thread, to any client or to Discord.
 */
export async function stoppedPass($: EngineInterface, pass: Pass): Promise<void> {
  if (!pass.listed || pass.stored) return
  const me = await knownSelf($)
  if (!me) return
  const id = await instanceId($)
  const run = awake.get(id)
  if (!run) return
  const now = await $.clock.now()
  const before = stoppedOf(await $.store.get('mm.stopped'))
  const found = findStopped({
    threads: [...pass.live.values()],
    seen: await storeGet<Seen>($, 'mm.seen', {}),
    watch: before.watch,
    now,
    awakeSince: run.since,
    me,
    name: threadTitleShort,
  })
  const next: StoppedKept = { at: now, ...found }
  if (!sameStopped(before, next)) await $.store.set('mm.stopped', next)
}

/**
 * (0.7.117) This thread's copy of the stopped threads, from the store (`mm.stopped`), less itself and any that has ticked again
 * since: what its band and its pane's rows draw. Written only when it changed. Store reads only.
 */
export async function drawStopped($: EngineInterface): Promise<void> {
  try {
    const kept = stoppedOf(await $.store.get('mm.stopped'))
    const seen = kept.threads.length ? await storeGet<Seen>($, 'mm.seen', {}) : {}
    const threads = stoppedToDraw(kept, seen, await knownSelf($))
    const { value: was } = await $.state.get(STOPPED)
    if (sameValue(was?.threads ?? [], threads)) return
    await $.state.set(STOPPED, { threads } satisfies MmStopped)
  } catch {
    // the next tick draws it
  }
}

/**
 * R11 (Rob, 2026-10-13: the F&I thread lost its link when its session also declared the internal-ops project):
 * a route call that can close something (the R6 routes: `isClosingRoute`) worked in this thread, so a link the
 * bridge made by itself for this thread has been used to close a reply. It is the person's from here on
 * (`claim`): a session that also declares another project no longer lets it go. ⛔ (final round, 10-14) This and
 * the person's own act are the only two ways: a send by any other path (a Gmail script, an HL call) claims
 * nothing, and B3 releases a link no route or act has claimed.
 */
export async function claimUsed($: EngineInterface): Promise<void> {
  const me = (await knownSelf($)) || (await selfId($))
  if (!me) return
  const pid = ownerOf(me, await storeGet<Record<string, string>>($, 'mm.links', {}))
  if (pid === undefined || (await storeGet<Auto>($, 'mm.auto', {}))[pid]?.sid !== me) return
  await claim($, pid, me)
}

// ---------------------------------------------------------------- (0.5.7) starting a thread with start_session
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.

/**
 * (0.5.7, Rob 10-14 13:20 ET: "Could not create the chip: ... no connected MCP tool "spawn_task"") Which of the app's
 * two ways this session has: `start_session` (the app since 10-14, beside list_start_targets and hand_off_to_session)
 * or `spawn_task` (before it). Read from `$.tool.list()` (EngineInterface.tool.list: the tools the model can call now,
 * MCP ones as `mcp__<server>__<tool>`), at most once in TOOLS_EVERY_MS for a session; never from a version. A listing
 * that names neither says nothing: spawn_task first, as before 0.5.7, and the app's "no connected MCP tool" answer
 * then says which it is (`noTool`, `sawTools`).
 */
const toolsSeen = new Map<string, { start: boolean; spawn: boolean; at: number }>()
export async function sessionTools($: EngineInterface): Promise<{ start: boolean; spawn: boolean }> {
  const id = await instanceId($)
  const now = await $.clock.now()
  const was = toolsSeen.get(id)
  if (was && now - was.at < TOOLS_EVERY_MS) return was
  let names: string[] = []
  try {
    names = (await $.tool.list()).map(t => t.name)
  } catch {
    // no listing: as one that names neither
  }
  const start = names.includes('mcp__ccd_session__start_session')
  const spawn = names.includes('mcp__ccd_session__spawn_task')
  const seen = start || spawn ? { start, spawn, at: now } : { start: false, spawn: true, at: now }
  toolsSeen.set(id, seen)
  return seen
}
export async function sawTools($: EngineInterface, tools: { start: boolean; spawn: boolean }): Promise<void> {
  toolsSeen.set(await instanceId($), { ...tools, at: await $.clock.now() })
}

// ---------------------------------------------------------------- (0.5.7) the automatic switch; (0.5.24) no thread starts by itself
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.5.7) A line for the band, in every thread, for NOTE_SHOW_MS, once for its `key`. */
export async function bandNote($: EngineInterface, text: string, key: string): Promise<void> {
  const now = await $.clock.now()
  await patchStore<BandNote[]>($, 'mm.notes', [], list => {
    if (list.some(n => n && n.key === key && now - n.at < NOTE_SHOW_MS)) return false
    list.push({ text, at: now, key })
    list.splice(0, list.length, ...list.filter(n => n && now - n.at < NOTE_SHOW_MS).slice(-10))
  }).catch(() => {})
  await refreshBand($)
}

// ---------------------------------------------------------------- (0.5.11) client threads the bridge updates by itself
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.5.11) The updates this session has claimed and not finished: a second sync does not claim one again. */
export const autoUpdating = new Set<string>()
/**
 * (0.5.11) The time-tracking hook's refusals this session has logged: once each, not on every sync. (0.5.13) The hour's
 * and the day's caps are no longer here: they are logged once per client per hour across threads (`capNotice`).
 */
export const hookLogged = new Set<string>()

/**
 * (0.5.13) The line saying a client was not updated because this computer reached the hour's or the day's cap, written
 * to the notice log at most once per client in CAP_LOG_EVERY_MS across every running thread: each desktop thread is a
 * process of its own, and each chose from the same sync (fifteen identical lines for one client within 40 seconds,
 * one per running thread, on 10-15). When the client's line was last written is kept in the store (`mm.capLogged`,
 * client → time), as the band's once-only notes are (`bandNote`); an entry older than CAP_LOG_EVERY_MS is dropped.
 * It changes no decision: only whether the line is written.
 */
export async function capNotice($: EngineInterface, pid: string, line: string): Promise<void> {
  const now = await $.clock.now()
  const me = (await knownSelf($)) || (await instanceId($))
  const stamp = now + claimMark(me)
  let mine = false
  await patchStore<Record<string, number>>($, 'mm.capLogged', {}, fresh => {
    const at = Number(fresh[pid])
    if (Number.isFinite(at) && now - at < CAP_LOG_EVERY_MS) return false
    for (const [k, v] of Object.entries(fresh)) if (!(now - Number(v) < CAP_LOG_EVERY_MS)) delete fresh[k]
    fresh[pid] = stamp
    mine = true
  }).catch(() => {})
  // ⛔ (0.7.83) the claim, checked after the write. Threads that sync together each read no line in the hour and each write
  // their own time (the store has no compare-and-set), and each then wrote the line: three lines for one client in the
  // fifteen-thread test once 0.7.83's `settleSeen` moved its schedule. 1 to 3 seconds on, once that moment's writes have
  // landed, the one thread whose time is on record writes it. A claim another thread's stale write took away writes no line
  // this time: the next capped sync claims again.
  if (!mine) return
  settleLater($, `${me}#cap#${pid}`, async () => {
    if ((await storeGet<Record<string, number>>($, 'mm.capLogged', {}))[pid] === stamp) await logAuto($, line)
  })
}

/** (0.7.145) What a department send needs (departments.ts): `mm.deptSent`, the send Update uses, the notice log, the cap on threads at once. */
export const deptDeps = ($: EngineInterface, me: string, now: number) => ({
  now,
  me,
  get: () => storeGet<Record<string, DeptSent>>($, 'mm.deptSent', {}),
  patch: (f: (all: Record<string, DeptSent>) => boolean | void) => patchStore<Record<string, DeptSent>>($, 'mm.deptSent', {}, f),
  send: (dept: string, sid: string, text: string) => sendInto($, dept, `dept:${dept}`, false, sid, text, true),
  later: (key: string, f: () => Promise<void>) => settleLater($, key, f),
  log: (line: string) => logAuto($, line),
  room: async () => (await roomNow($, now)).room,
})

/** (0.5.11) The sync on record each session last chose updates from: each sync is chosen from once in each thread. */
export const autoChosen = new Map<string, number>()

/**
 * (0.5.11, review of PR #15, F1) The writes to `mm.autoupdates` this session makes, one after another: a record pushed
 * while another is being settled is never lost to it within the session.
 */
let autoRecords: Promise<unknown> = Promise.resolve()
export function oneAtATime<T>(work: () => Promise<T>): Promise<T> {
  const run = autoRecords.then(work, work)
  autoRecords = run.catch(() => {})
  return run
}

/**
 * (0.5.11, review of PR #15, F4) Whether the time tracking on this computer counts a turn the bridge starts in another
 * thread as automatic, never as the person's: the Massmarket hook (`~/.claude/mm-hooks/worklog-hook.js`) from 0.11.5
 * on does, by the app's `peer` stamp and by the marker at the very start of the text (`TURN_ORIGIN_MARKER_RE`); 0.11.4
 * and before count every turn as the person's. Read from the hook's own text, the only place it says what it is (it
 * writes its version nowhere else on the computer). ⛔ A hook that cannot be read, or one without that rule: no update
 * is sent by itself on this computer. Read again at most every HOOK_CHECK_MS.
 */
let hookChecked: { at: number; ok: boolean; why: string } | null = null
export async function hookCountsAuto($: EngineInterface, now: number): Promise<{ ok: boolean; why: string }> {
  if (hookChecked && now - hookChecked.at < HOOK_CHECK_MS) return hookChecked
  let ok = false
  let why: string
  try {
    const text = await $.fs.read(`${await home($)}/.claude/mm-hooks/worklog-hook.js`)
    ok = text.includes('TURN_ORIGIN_MARKER_RE')
    why = ok ? 'the time-tracking hook counts it as automatic' : 'the time-tracking hook on this computer is older than 0.11.5 and would count it as the person\'s time'
  } catch {
    why = 'the time-tracking hook on this computer could not be read'
  }
  hookChecked = { at: now, ok, why }
  return hookChecked
}

/**
 * (0.5.11, review of PR #15, F3) The package a thread was asked to build by itself (kickoff case 6, `Sent.prep`) is
 * there now: it is that thread's own work, recorded as what the thread has, and nothing is sent. Written over the
 * store's fresh copy, only while it still says what this pass read (once, whichever thread gets there first).
 */
export async function ownWork($: EngineInterface, it: QueueItem, sid: string, signature: string, given: Sent, now: number): Promise<void> {
  const pid = it.projectId
  let mine = false
  await patchStore<Record<string, Sent>>($, 'mm.sent', {}, all => {
    const had = all[pid]
    if (!had?.prep || had.sid !== sid || had.sig !== given.sig) return false
    delete all[pid]
    all[pid] = { sid, sig: signature, at: now }
    capped(all)
    mine = true
  })
  if (!mine) return
  sentHere.set(`${pid}\n${sid}`, signature)
  await logAuto($, `not updated ${cleanName(it.client)} (${pid}) sig ${sigHash(signature)} in ${sid}: its package is the thread's own work (it was asked to build it)`)
}

// ---------------------------------------------------------------- (0.7.44) client threads are top-level threads
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.44) Threads the app, asked by id, showed at top level (or with no parent), by the session that asked (`instanceId`): not asked about again there. */
export const topLevelNow = new Map<string, Set<string>>()

// ---------------------------------------------------------------- (0.7.108) a thread the person placed under a parent stays there
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.108) When each bridge session (`instanceId`) last looked. */
export const placedSearched = new Map<string, number>()

// ---------------------------------------------------------------- (0.7.90) finished children of a pinned thread are archived
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/**
 * (0.7.90) The children this session found not finished, by session (`instanceId`), each with the time of its record then (by the
 * listing): not read again until its record is newer, so the sync's files reach the next ones.
 */
export const notFinishedBy = new Map<string, Map<string, number>>()
/** (0.7.90) When this session last listed every thread for the pass, by session (`instanceId`). */
export const archiveListedAt = new Map<string, number>()

/** F4: the threads whose check of their own chip records is waiting in this session. */
export const ownCheck = new Set<string>()

/** (0.5.6) A chip the person made here, given the name of the thread it is in once the app says it (`ownPlace`). */
export async function placeChip($: EngineInterface, me: string, projectId: string, at: number): Promise<void> {
  const place = await ownPlace($)
  if (!place) return
  await patchChips($, await $.clock.now(), fresh => {
    const mine = fresh.filter(c => c.threadId === me && c.projectId === projectId && c.at === at && !c.place)
    if (!mine.length) return false
    for (const c of mine) c.place = place
    return fresh
  })
  for (const [k, c] of ownChips) if (c.threadId === me && c.projectId === projectId && c.at === at) ownChips.set(k, { ...c, place })
}

// ---------------------------------------------------------------- (0.5.12) Start all
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/**
 * (0.5.12) How many clients the pane's Start missing threads offers, or 0 when it is not drawn. From what is stored only.
 * (0.5.14) The band's button is always drawn, from `needingThreads` itself: `bandLine`. (0.7.34) From one up: until 0.7.33
 * two, as one had only its row's Start, and it went beside `Needs you now` with the clients of another profile counted in.
 */
export async function startAllOffer($: EngineInterface): Promise<number> {
  const last = await storeGet<Last | null>($, 'mm.last', null)
  if (!last || !Array.isArray(last.items) || !(await sessionTools($)).start) return 0
  const links = await storeGet<Record<string, string>>($, 'mm.links', {})
  // (0.7.11) with the clients off the list whose thread is in another Claude profile
  return needingThreads(last, links, await $.clock.now()).length + awayOffList(last, links).length
}

/** (0.7.72) The claims this session is making or putting a card up under (`chipsTick`), by thread and client: `keepClaims` gives none of them up meanwhile. */
export const claimingHere = new Map<string, number>()
/** (0.7.72) The threads whose check of their claims is waiting in this session (`scheduleClaimCheck`). */
export const claimCheck = new Set<string>()

/**
 * (0.7.72) On this thread's tick, and on its claims' check: the claim to each card it keeps up is renewed once half its time
 * has gone, and written again when the store lost it, unless another thread holds the client live (`withdrawNow` then
 * withdraws this thread's card); a claim it holds with no card up, none being put up and none it waits on, is given up. One
 * write, and only when something changed. Answers whether it wrote a claim again (`claimed`) and whether another thread holds
 * a client this thread has a card up for (`elsewhere`).
 */
export async function keepClaims($: EngineInterface, me: string, now: number): Promise<{ claimed: boolean; elsewhere: boolean }> {
  const chips = await chipsOf($, now)
  const lost = [...ownChips.values()].filter(c => c.threadId === me && !chips.some(s => sameChip(s, c)))
  const up = new Set([...chips.filter(c => c.threadId === me), ...lost].filter(c => isCard(c) && !c.superseded && !withdrawnHere.has(chipKey(c))).map(c => c.projectId))
  const busy = (p: string): boolean => claimingHere.has(`${me}\n${p}`) || [...minting].some(k => k.startsWith(`${p}\n${me}\n`))
  const out = { claimed: false, elsewhere: false }
  await patchStore<CardClaims>($, CLAIMS_KEY, {}, claims => {
    let changed = false
    for (const p of up) {
      const c = claims[p]
      if (claimedBy(c, me, now)) {
        out.elsewhere = true
        continue
      }
      if (c?.sid === me && Number(c.until) - now > CLAIM_MS / 2) continue
      if (c?.sid !== me) out.claimed = true
      claims[p] = { sid: me, at: c?.sid === me ? c.at : now, until: now + CLAIM_MS }
      changed = true
    }
    for (const [p, c] of Object.entries(claims)) {
      if (c?.sid !== me || up.has(p) || busy(p)) continue
      delete claims[p]
      changed = true
    }
    const had = Object.keys(claims).length
    pruneClaims(claims, now)
    return changed || Object.keys(claims).length !== had
  })
  return out
}

/** The chips this thread is to hold now, from the sync on record when it is fresh and did not fail (null otherwise): store reads only. */
export async function storedNeeds($: EngineInterface, now: number): Promise<Need[] | null> {
  const me = await knownSelf($)
  const last = await storeGet<Last | null>($, 'mm.last', null)
  const fresh = Boolean(last && Array.isArray(last.items) && !last.error && Number.isFinite(last.at) && now - last.at <= STALE_SYNC_MS)
  if (!me || !fresh || !last) return null
  // (0.7.34) Where the app gives no spawn_task (Claude.app since 10-14) a thread's kickoff has no chip: the pane's Update
  // does it there. A client with no thread gets its card (`mintChip`). ((0.5.25 to 0.7.33: none at all, Rob 10-22, as a card
  // never opened for him then. That is why no chip came for Doug Brockbank, Advanced Credit Therapy and Nirvvana on 11-07.)
  const tools = await sessionTools($)
  if (!tools.spawn && !tools.start) return []
  const lease = await storeGet<{ owner?: string } | null>($, 'mm.lease', null)
  const pairs = await storeGet<Pairs>($, 'mm.threads', {})
  // (a lease that has run out names nobody: its holder has stopped ticking)
  const poller = lease && typeof lease.owner === 'string' && !(Number((lease as { until?: unknown }).until) < now) ? (pairs[lease.owner]?.app ?? '') : ''
  const chips = await chipsOf($, now)
  const where: { shared?: boolean } = {}
  const needs = needsFor(
    last,
    {
      me,
      links: await storeGet<Record<string, string>>($, 'mm.links', {}),
      titles: await storeGet<Record<string, string>>($, 'mm.titles', {}),
      claims: await storeGet<Record<string, ClaimedHere>>($, 'mm.claimedHere', {}),
      sent: await storeGet<Record<string, Sent>>($, 'mm.sent', {}),
      chips,
      seen: await storeGet<Seen>($, 'mm.seen', {}),
      poller,
      home: await mayHoldCard($, where),
      cards: await storeGet<CardClaims>($, CLAIMS_KEY, {}),
    },
    now,
  )
  // ⛔ (0.7.55) on a shared login, no card from a list stored for the other person's token (asked only there, so a login one
  // person uses reads nothing more than before)
  if (where.shared && !(await lastIsHolders($, last, true))) return null
  // ⛔ (0.7.127, the 12-12 switch: Roman Stone had this card from 12:09 AM and the routine's own from 12:45 AM, and Rob pressed both) a
  // client whose switch card is up (`mm cards`, `cardedSince`) gets no card of its own here, and one already up is withdrawn
  const carded = await cardedSince($, now)
  const kept = carded.size ? needs.filter(n => !(n.kind === 'nothread' && carded.has(n.it.projectId.toLowerCase()))) : needs
  return tools.spawn ? kept : kept.filter(n => n.kind === 'nothread')
}

/**
 * (0.5.4, C3) This thread says it is running (its tick) and, for a prompt of the person's own, that they are
 * working in it now. Its own entry only, over a fresh copy; entries a day old go.
 */
export async function noteSeen($: EngineInterface, human: boolean): Promise<void> {
  const me = await knownSelf($)
  if (!me) return
  const now = await $.clock.now()
  const mine = (await storeGet<Seen>($, 'mm.seen', {}))[me]
  // (the tick's word is needed only every couple of minutes: ALIVE_MS is five)
  if (!human && mine && now - mine.tick < ALIVE_MS / 2) return
  const home = await mayHoldCard($)
  const written: { entry?: Seen[string] } = {}
  await patchStore<Seen>($, 'mm.seen', {}, seen => {
    const was = seen[me]
    seen[me] = written.entry = { tick: now, ...(human ? { human: now } : was?.human ? { human: was.human } : {}), ...(home ? {} : { home: false as const }) }
    for (const [sid, s] of Object.entries(seen)) if (!s || !(now - Number(s.tick) <= DAY_MS)) delete seen[sid]
  })
  if (written.entry) settleSeen($, me, { ...written.entry })
}

/** (0.5.3) The withdrawal running in each thread of this session, if one is: the next waits for it. */
export const withdrawing = new Map<string, Promise<void>>()
/** (0.5.3) The chips this session withdrew (`chipKey`, with when each was minted): a record of one written back is only dropped. */
export const withdrawnHere = new Map<string, number>()

/**
 * The one send of Update and Claim: into this thread as the person's own prompt, or into another with the app's
 * send. Answers why it failed, or null when it went. R10 (Opus, 10-13, decision 1): no cutoff. When the app has
 * not answered in APP_WAIT_MS, the pane says so (NOT_CONFIRMED) and the send is still waited for; while it is in
 * flight the client's press stays held (`sending`), so a second press never sends it again.
 * (0.5.11) `quiet`: an update sent by itself (`autoUpdate`), which nobody pressed: the pane says nothing of it.
 */
export async function sendInto($: EngineInterface, client: string, projectId: string, here: boolean, sid: string, text: string, quiet = false): Promise<string | null | { busy: string }> {
  // (fix round 1, L10) one message to a client at a time: a typed /mm update, or the other button, while one is going out
  if (sending.has(projectId)) return { busy: STILL_GOING(client) }
  sending.add(projectId)
  try {
    if (here) {
      const call = $.prompt.submit({ text, asUser: true }) as Promise<{ drop?: string } | undefined>
      const first = await within($, call)
      if (!first.ok) await say($, NOT_CONFIRMED(client)).catch(() => {})
      const r = first.ok ? first.value : await call
      return r?.drop ? short(r.drop) : null
    }
    const call = $.mcp.call('ccd_session_mgmt', 'send_message', { session_id: sid, message: text }) as Promise<Mcp>
    const first = await within($, call)
    if (!first.ok && !quiet) await say($, NOT_CONFIRMED(client)).catch(() => {})
    const r = first.ok ? first.value : await call
    return r.isError ? short(textOf(r)) : null
  } finally {
    sending.delete(projectId)
  }
}

// ---------------------------------------------------------------- New people (OW ticket 549944b0, spec Part B)
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/**
 * (New people) The presses on `New people` in flight in this session, by alert id. One at a time per person: a
 * second press while the first is in flight does nothing (taken with no await in between, released when OW
 * answers or the call fails).
 */
export const resolving = new Map<string, number>()

// ---------------------------------------------------------------- (0.7.143) chip routing by load
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.143) Where this client's new thread opens now (`routeFor`), with the server's connection when it is there. Never the server from a satellite. */
export async function routeNow($: EngineInterface, it: QueueItem | undefined, now: number, room?: Room): Promise<{ where: 'here' | 'server'; why: string; host?: { name: string; label: string } }> {
  try {
    if (await satelliteHere($)) return { where: 'here', why: 'this thread runs on the server' }
    const host = await serverHost($)
    const r = room ?? (await roomNow($, now))
    const route = routeFor({ long: longWork(it), short: computerShort(r.held, r.room), server: (await idleHere($)) ? null : serverRoomOfStored(await $.store.get(SERVER_ROOM_KEY)), now, host: host?.name ?? null })
    return route.where === 'server' && host ? { ...route, host } : { where: 'here', why: route.why }
  } catch {
    return { where: 'here', why: 'the route could not be read' }
  }
}

// ---------------------------------------------------------------- (0.6.0) every client thread linked, the pane always open with tracked time
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.6.0) Each session's status line in two parts: the list's count (`showQueue`, a tick that failed) and what this thread is counted to. */
const statusParts = new Map<string, { base?: string; track?: string }>()
/** (0.6.0) The client part this session drew for a thread `refreshSelf` does not draw one for (a second thread, a primary the bridge linked by itself): its client and what it showed. */
export const partsDrawn = new Map<string, string>()
/** (0.6.0) A task a thread declared before it had a current project: given to the first project it gets. */
export const pendingTasks = new Map<string, string>()
/** (0.6.0) The wait before a thread reads its new project's time, by session. */
export const timeWaits = new Map<string, { cancel: () => void }>()
/** (0.6.0) The sessions that already read OW's skill map once because none was stored. */
export const skillsAsked = new Set<string>()
/** (0.6.0) A primary thread's name as the app answered it, by thread: for the second thread's line, asked once. */
const primaryTitles = new Map<string, string>()

/** (0.6.0) The status line: the list's part and this thread's tracking part, side by side; nothing when both are empty. */
export async function putStatus($: EngineInterface, part: 'base' | 'track', text: string | undefined): Promise<void> {
  const id = await instanceId($)
  const parts = { ...(statusParts.get(id) ?? {}) }
  if (text === undefined) delete parts[part]
  else parts[part] = text
  statusParts.set(id, parts)
  const shown = [parts.base, parts.track].filter(Boolean).join('  ')
  $.ui.status(shown || undefined)
}

/** (0.6.0) This thread's key in `mm.current`: the app's thread id in the desktop app (asked once), `cli:<session id>` elsewhere; '' while it is not known. */
export async function threadKey($: EngineInterface): Promise<string> {
  if ((await $.env.get('CLAUDE_CODE_ENTRYPOINT')) === 'claude-desktop') return selfId($)
  const id = await instanceId($)
  return SESSION_ID.test(id) ? `cli:${id}` : ''
}

/** (0.6.0) `threadKey` with no app call: '' in the desktop app while the timer has not learnt the thread's id. */
export async function knownKey($: EngineInterface): Promise<string> {
  if ((await $.env.get('CLAUDE_CODE_ENTRYPOINT')) === 'claude-desktop') return knownSelf($)
  const id = await instanceId($)
  return SESSION_ID.test(id) ? `cli:${id}` : ''
}

/** (0.7.53) The questions whose answer is on its way from this process: a second press on one does nothing. */
export const answering = new Set<string>()

/**
 * (0.6.0) A source's word on a thread's current project, over a fresh copy: the latest word wins (`mergeCurrent`). A
 * task the thread declared before it had a project goes with the first one it gets.
 */
export async function setCurrent($: EngineInterface, key: string, next: { pid: string; how: How; at: number; task?: string }): Promise<Current | null> {
  if (!key || !isUuid(next.pid)) return null
  const client = isClientProject(next.pid, await skillList($))
  const pending = pendingTasks.get(key)
  let out: Current | null = null
  await patchStore<Record<string, Current>>($, 'mm.current', {}, all => {
    const merged = mergeCurrent(Object.hasOwn(all, key) ? all[key] : undefined, { ...next, task: next.task ?? pending }, client)
    if (!merged) return false
    delete all[key]
    all[key] = merged
    capped(all, CURRENT_MAX)
    out = merged
  })
  if (out) pendingTasks.delete(key)
  return out
}

/**
 * (0.6.0) A client's primary thread's name, as given (each caller makes it safe for where it goes: `shownText` for the
 * pane, `titleForClaude` for a sentence to Claude): as the last sync's recommendation named it, else as the app
 * answers for it (asked once per thread when `ask`), else ''.
 */
export async function primaryTitleOf($: EngineInterface, pid: string, holder: string, ask: boolean): Promise<string> {
  const target = storedRec(await storeGet<Last | null>($, 'mm.last', null), pid)?.target
  if (target && target.sid === holder && target.title.trim()) return target.title
  const known = primaryTitles.get(holder)
  if (known !== undefined || !ask || !THREAD_ID.test(holder)) return known ?? ''
  const found = await lookup($, holder)
  const title = typeof found === 'object' ? (found.title ?? '') : ''
  primaryTitles.set(holder, title)
  return title
}

/** (0.6.0) The pane's title: the thread's current project by name, else `Needs you`. */
export async function paneTitle($: EngineInterface): Promise<string> {
  try {
    if (!(await tracks($))) return 'Needs you'
    const cur = await currentFor($, await threadKey($))
    if (!cur) return 'Needs you'
    const skills = await skillList($)
    return (await projectName($, cur.pid, kindOf(cur.pid, skills), skills)) || 'Needs you'
  } catch {
    return 'Needs you'
  }
}

// ---------------------------------------------------------------- (0.7.0) the line a thread's work counts toward
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.0) The labels whose note this process added, by session: two draws at once add it once. */
const notedLines = new Set<string>()

/**
 * (0.7.0) The line band a thread shows, worked out from what is stored: shown while OW says its work matches no line,
 * once per project and task label until the person answers or presses Not now. The first time, Claude gets the one
 * note asking the person (`askNote`).
 */
export async function lineAsk(
  $: EngineInterface,
  o: { pid: string; name: string; client: boolean; task: string | undefined; line: { line: ThreadLine; task: string } | undefined; p: TimeProject | undefined; s: MmSession },
): Promise<MmLineAsk> {
  const l = o.line?.line
  if (!o.line || !asksForLine(l) || taskLabel(o.line.task) !== taskLabel(o.task ?? '')) return { show: false }
  if (!asksInSession(o.s, (await $.env.get('MM_UNATTENDED')) === '1', o.client)) return { show: false }
  const key = lineAskKey(o.pid, o.task)
  const bank = bankLine(o.p)
  // (0.7.1) Prepaid hours: offered when OW says the client has some left; from an OW that does not say, when it has a bank
  const prepaid = offersPrepaid(o.p)
  const candidates: MmLineChoice[] = l.candidates.slice(0, LINE_CHOICES).map(c => ({ line_key: c.line_key, title: c.title }))
  const id = await instanceId($)
  if (!(o.s.lineNoted ?? []).includes(key) && !notedLines.has(`${id}\n${key}`)) {
    notedLines.add(`${id}\n${key}`)
    const fresh = await sessOf($)
    await setSess($, { lineNoted: [...(fresh.lineNoted ?? []).filter(k => k !== key), key].slice(-LINE_KEYS_MAX) })
    await noteForClaude($, askNote({
      client: cleanName(o.name) || 'the client',
      task: forClaude(o.task ?? ''),
      candidates: candidates.map(c => ({ line_key: c.line_key, title: forClaude(c.title) })),
      bank: prepaid,
    }))
  }
  if ((o.s.lineDone ?? []).includes(key)) return { show: false }
  return {
    show: true, pid: o.pid, client: o.name, key, signal: l.signal as 'unmatched' | 'maybe_new_scope', candidates, bank: bank ? { line_key: bank.line_key, title: bank.title } : null, prepaid,
    ...(o.p?.always_ask === true ? { alwaysAsk: true } : {}),
  }
}

// ---------------------------------------------------------------- (0.7.141) the new-scope stop in the client's own thread
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.141) The stops this process noted, by session and `stopNoteKey`: two draws at once add a note once. */
const notedStops = new Set<string>()

/**
 * ⛔ (0.7.141, scope stops; spec B2) The one note for Claude per stop that pins, per session (and again when it pins anew: the
 * key carries `pin_since`), through `noteForClaude`: never a model turn, never anything to a client. Only where the line band
 * could show: a person's session, a client.
 */
export async function stopNote($: EngineInterface, o: { pid: string; name: string; client: boolean; s: MmSession }): Promise<void> {
  if (!asksInSession(o.s, (await $.env.get('MM_UNATTENDED')) === '1', o.client)) return
  const id = await instanceId($)
  for (const st of await stopsOfClient($, o.pid)) {
    if (!stopPins(st) || !st.mine) continue
    const key = stopNoteKey(st)
    if ((o.s.stopNoted ?? []).includes(key) || notedStops.has(`${id}\n${key}`)) continue
    const text = stopNoteText(st, cleanName(o.name) || 'the client', stopPerson(st))
    if (!text) continue
    notedStops.add(`${id}\n${key}`)
    const fresh = await sessOf($)
    await setSess($, { stopNoted: [...(fresh.stopNoted ?? []).filter(k => k !== key), key].slice(-LINE_KEYS_MAX) })
    // the bridge's mark in front, as on every note of the line band's (`askNote`): the note is not the person's own words
    await noteForClaude($, `[mm-bridge] ${text}`)
  }
}

/**
 * (0.7.88, handoffs; Rob, 2026-11-27: "i dont see why we shouldnt have a team members thread ask them for eta when they
 * are working on somethting that doesnt have one." · "threads should chase them for eta." · "maybe we shouldnt even stop
 * chase until they provide eta since they should be providing that to clients in the initial 24 hour reply.") The one
 * sentence the person's own prompt carries in the thread linked to a client (`mm.links`) while the last sync lists an open
 * handoff of theirs on that client (`handoffNoteFor`): to ask them for the ETA before anything else and record it, or close
 * the handoff (`/api/ext/team-ask/close`) when it is already done. "No ETA
 * yet" holds by construction: OW keeps a handoff open until the ETA (`/api/ext/eta-commit`), never a Discord reply.
 * At most once a handoff a thread a New York calendar day (`MmSession.handoffTold`), and one per prompt.
 * ⛔ Nothing for a prompt that is not the person's own (PERSON_ORIGINS), that carries a bridge marker (`[mm-link`,
 * `[mm-bridge]`), a started thread's first task or a SINGLE-SESSION run, an unattended session, a paused bridge, a thread
 * linked to no client, a handoff gone from the feed, or a sync that failed, is older than STALE_SYNC_MS (what the band and
 * the timer's chips trust) or, on a shared login, is the other person's (`lastIsHolders`).
 */
export async function handoffNote($: EngineInterface, text: string, origin: string | undefined): Promise<string | undefined> {
  if (!origin || !PERSON_ORIGINS.has(origin)) return undefined
  const { prompt, task } = promptOf(text)
  if (task || prompt !== text || BRIDGE_MARKS.test(text) || /^SINGLE-SESSION\b/.test(text.trimStart())) return undefined
  const s = await sessOf($)
  if (s.unattended || s.single) return undefined
  if (await pausedHere($)) return undefined
  const me = await knownSelf($)
  if (!me) return undefined
  const pid = ownerOf(me, await storeGet<Record<string, string>>($, 'mm.links', {}))
  if (pid === undefined) return undefined
  const now = await $.clock.now()
  const last = await storeGet<Last | null>($, 'mm.last', null)
  if (!last || last.error || !Array.isArray(last.items) || !Number.isFinite(last.at) || now - last.at > STALE_SYNC_MS) return undefined
  if (!(await lastIsHolders($, last))) return undefined
  const day = nyDay(now)
  const told = (Array.isArray(s.handoffTold) ? s.handoffTold : []).filter((k): k is string => typeof k === 'string' && k.startsWith(`${day} `))
  const pick = handoffNoteFor(listedIn(last).find(i => i.projectId === pid), day, told)
  if (!pick) return undefined
  await setSess($, { handoffTold: [...told, pick.key].slice(-HANDOFF_TOLD_MAX) })
  return pick.note
}

// ---------------------------------------------------------------- (0.7.130) build runs: the unpin, said in the thread
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/**
 * ⛔ (0.7.130) In a client's linked thread, the line its build pin's coming off left for it (`noteBuildPins`), once: a `system`
 * row of `session.append`, which the person sees and the model never reads (as `tellWaiting`), so it starts no turn. Told, it
 * goes from the record. The send gate reads user and assistant rows alone, so this line is never a go.
 */
export async function tellBuildUnpinned($: EngineInterface): Promise<void> {
  const pending = await storeGet<Record<string, BuildTold>>($, 'mm.buildtold', {})
  if (!pending || typeof pending !== 'object' || !Object.keys(pending).length) return
  const me = await knownSelf($)
  if (!me) return
  const pid = ownerOf(me, await storeGet<Record<string, string>>($, 'mm.links', {}))
  const t = pid ? pending[pid] : undefined
  if (!pid || !t || typeof t.text !== 'string' || !t.text) return
  try {
    const r = (await $.session.append({ message: { type: 'system', content: [{ type: 'text', text: t.text }] } })) as { deny?: unknown } | undefined
    if (r && typeof r === 'object' && r.deny !== undefined) return
  } catch {
    return
  }
  await patchStore<Record<string, BuildTold>>($, 'mm.buildtold', {}, fresh => {
    if (fresh[pid]?.at !== t.at) return false
    delete fresh[pid]
  })
}

/** (0.7.129) The replacement `replacedNote` last told each running thread of, by its instance: `<client> <newer thread>`. */
const replacedTold = new Map<string, string>()

/**
 * ⛔ (0.7.129, Roman Stone 2026-12-14; see `replacedLine`) A thread the client's newer thread has replaced (`replacedChecked`: its
 * record is the bridge's word on the client, and the client's linked thread opened with the client's marker after it): the next
 * message into it, whoever sends it (the person, a peer, a task's notification: what led Roman Stone's old thread on), carries
 * `replacedLine`, once a replacement. The person's own word on the client in this thread (a band press, their /mm link) is never
 * read as replaced, and an internal project's threads (one client, several department threads) are left out. Nothing for a
 * kickoff (its marker), a started thread's first task or a SINGLE-SESSION run. Two store reads on any other message; the
 * marker records only when the thread could be replaced.
 */
export async function replacedNote($: EngineInterface, text: string): Promise<string | undefined> {
  const { prompt, task } = promptOf(text)
  if (task || prompt !== text || MARKER.test(prompt.trimStart()) || /^SINGLE-SESSION\b/.test(text.trimStart())) return undefined
  const key = await knownKey($)
  if (!key) return undefined
  const all = await currents($)
  const links = await storeGet<Record<string, string>>($, 'mm.links', {})
  const rep = await replacedChecked($, all, links, key)
  if (!rep || INTERNAL_PROJECTS.has(rep.pid)) return undefined
  const id = await instanceId($)
  const told = `${rep.pid} ${rep.by}`
  if (replacedTold.get(id) === told) return undefined
  const last = await storeGet<Last | null>($, 'mm.last', null)
  const it = listedIn(last).find(i => i.projectId === rep.pid)
  if (it && (it.internal === true || INTERNAL_PROJECTS.has(it.projectId))) return undefined
  replacedTold.set(id, told)
  const client = (it ? cleanName(it.client) : '') || `this client (OW project ${rep.pid})`
  return replacedLine(client, rep.by)
}

/**
 * (0.6.0) The person closed the pane: it is not opened by itself again for the same project in this session. (0.7.49) And
 * the band is drawn again: in that client's own thread it now offers the pane (`bandLine`). A redraw that fails is let go.
 */
export async function rememberClose($: EngineInterface): Promise<void> {
  await setSess($, afterPersonClose(await sessOf($)))
  await refreshBand($).catch(() => {})
}

/**
 * (0.7.49) Every open of the pane by the bridge (the band's buttons, /mm, /mm view, a row's Drafts, `mm card`, Track to, by
 * itself): the open as before, its answer handed back untouched, and then `paneOpened`. An open that throws ends nothing.
 * (A `ui.open` hook of the bridge's own does not see the bridge's opens from a press or a timer, so the opens call it here.)
 * (0.7.103) And the usage band: drawn from the store, and a read wanted (`usageWanted` 'open'), not waited for.
 */
export async function openPane($: EngineInterface, title: string): ReturnType<EngineInterface['ui']['open']> {
  const opened = await $.ui.open({ id: PANE_QUEUE, title })
  await paneOpened($)
  // (0.7.103) the usage band: drawn from the store at once, and a read wanted as the pane opens; nothing waits on it
  void usageWanted($, 'open').catch(() => {})
  return opened
}

/**
 * (0.7.49) The pane opened again: the person's close no longer stands (as `autoPane` always cleared it), and the band, which
 * offered the pane only while it did, is drawn again without that. Never throws.
 */
async function paneOpened($: EngineInterface): Promise<void> {
  try {
    if ((await sessOf($)).closed === undefined) return
    await setSess($, { closed: undefined })
    await refreshBand($)
  } catch {
    // the next sync draws the band again
  }
}

/** (0.6.0) /mm unlink: this thread has no current project any more. */
export async function clearCurrent($: EngineInterface, me: string): Promise<void> {
  const keys = [me, `cli:${await instanceId($)}`].filter(Boolean)
  await patchStore<Record<string, Current>>($, 'mm.current', {}, all => {
    let changed = false
    for (const k of keys) {
      if (!Object.hasOwn(all, k)) continue
      delete all[k]
      changed = true
    }
    return changed
  })
  for (const k of keys) pendingTasks.delete(k)
}
