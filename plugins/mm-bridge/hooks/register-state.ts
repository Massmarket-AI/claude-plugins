// The part of register.tsx that keeps state of its own in this process between calls (its Maps, Sets and lets), with the code
// that reads and writes it. Each `let` moved here with every function that assigns it, since an imported binding cannot be
// assigned.
// (0.7.149) Moved out of register.tsx word for word, so register.tsx stays well under Claude Code's 1 MiB limit for a hooks
// module file (over it, the module is not read and the bridge does not load; scripts/check-hooks-module-size.mjs fails CI at 90%).
// Each block keeps the heading of the register.tsx section it came from. register.tsx imports what it uses from here.

import type { EngineInterface } from 'claude-code'
import type { MmCardAsked, MmLineAsk, MmLineChoice, MmSession } from '../types'
import { cleanName, INTERNAL_PROJECTS, isUuid, openAsks, threadTitleShort } from './queue'
import type { Feed, QueueItem } from './queue'
import { ownerOf, platformOf, platformOfUname, replacedLine, THREAD_ID } from './threads'
import type { AppThread, Pairs, Platform, Sent } from './threads'
import { cardAtOf, SWITCH_PREP_KEY } from './switch-prep'
import type { SwitchPrepRec } from './switch-prep'
import { askNote, asksForLine, asksInSession, bankLine, forClaude, kindOf, LINE_CHOICES, lineAskKey, mergeCurrent, offersPrepaid, taskLabel } from './track'
import type { Current, How, ThreadLine, TimeProject } from './track'
import { askedOf } from './card'
import type { InboundMedia } from './media'
import { stopNoteKey, stopNoteText, stopPins } from './scope-stops'
import { ALERTS_DUE, ALERTS_SWITCH, alertsOn, claimDue, dueKey, moreAlertText } from './alerts'
import type { AlertDue, AlertPlan } from './alerts'
import { heldOf, memOfMac, memOfMeminfo, memOfWindows, rcSettle } from './rc'
import type { MemRead, RcRecord } from './rc'
import { capFor, capHeldOf, capSettle, LOAD_EVERY_MS, loadOfLinux, loadOfMac, wakeRoom } from './load'
import type { CapHeld, LoadRead } from './load'
import { readDisk } from './room'
import { staleProfile } from './here'
import { withServerNeeds } from './work-on'
import { AWAKE_GAP_MS, findStopped, sameStopped, stoppedOf } from './stopped'
import type { StoppedKept } from './stopped'
import {
  ALIVE_MS, awayOffList, CAP_LOG_EVERY_MS, capped, CARD_SHOWN_MAX, chipKey, chipsHere, CLAIM_MS, claimedBy, claimMark, claimMarks, CLAIMS_KEY, CURRENT_MAX, DAY_MS,
  desktopOnly, DRAW_FAILED, HOOK_CHECK_MS, INBOUND_KEPT, isCard, isClientProject, LINE_KEYS_MAX, listedIn, LOOK_AGAIN_MAX, LOOK_AGAIN_MS, MAC_LOAD,
  MAC_MEMSIZE, MAC_VM_STAT, MARKER, MEM_READ_MS, PROC_CAT, SYSTEM_NAME, needingThreads, needsFor, PAIR_KEEP_MS, PICKUP_REUSE_MS, promptOf, pruneClaims, RC_LOOKUP_SKIP_MS,
  RC_LOOKUPS, rcThread, readShown, replaceCouldApply, replacedIn, ROW_FAILURES_MAX, ROWS_MAX, sameChip, sameValue, SESSION_ID, sigHash, STALE_SYNC_MS,
  stopPerson, storedRec, TAGS_TOLD_MAX, TOOLS_EVERY_MS, trimRows, WINDOWS_MEMORY, WINDOWS_MEMORY_EVERY_MS, WORKING_FRESH_MS,
} from './register-pure'
import type {
  Auto, BuildTold, CardClaims, CardShown, Chip, ClaimedHere, Last, Need, Pass, Pin, RcThread, Room, RowKind, Seen, UpdateClaim,
} from './register-pure'
import {
  accountKey, cardedSince, chipsOf, claim, currentFor, currents, home, instanceId, isFounder, lastIsHolders, logAuto, lookup, markerRecordsOf, mayAlert,
  mayHoldCard, mcpJson, mcpJsonWithin, noteForClaude, notifyOnce, ownPlace, patchChips, patchStore, planTier, playArrival, projectName, replacedChecked,
  sentSince, sessOf, setSess, settleLater, settleSeen, skillList, stopsOfClient, storeGet, tracks, within, workingNow,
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
export const viewTried = new Set<string>()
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

/**
 * (0.7.175) What the pane drew from the store last, by surface: `ask` is the whole of what it was asked with but the scroll's place.
 * A store read takes the whole file again (1.8 MB on Rob's Mac, three reads a draw: 35 to 75 ms), and the engine asks for the pane
 * again at every step of a scroll. So a draw of a place already passed was done after the scroll had gone on, and in the desktop app
 * the panel jumped back up (Rob, 2026-12-26: "Side panel keeps getting stuck when I try to scroll down. It jumps back up").
 */
const paneKept = new Map<string, { ask: string; offset: number; at: number; panel: unknown; offer: number }>()
/** How long a scroll goes on with what was read: the store is read again at the first draw after it. */
export const PANE_KEPT_MS = 15_000

/** The pane's ask in two parts: the scroll's place, and everything else. */
export function paneAsk(e: { surface: unknown; requestId?: unknown; viewport?: unknown; props?: unknown }): { ask: string; offset: number } {
  const scroll = (e.props as { scroll?: { offset?: unknown } } | undefined)?.scroll
  const ask = JSON.stringify([e.surface, e.requestId, e.viewport, e.props], (k, v) => (k === 'offset' ? undefined : v))
  return { ask, offset: Number(scroll?.offset) || 0 }
}

/**
 * What the pane needs of the store: read, or, when only the scroll moved since the last draw there, what that draw read. ⛔ Every
 * `$.state` value is still read at each draw, so nothing the bridge learns waits for the scroll to end; a press writes state too, and
 * the draw it asks for is at the same place, so it reads the store. `scrolled` says which it was. `list` is the version of the client list: a new one reads it too.
 */
export async function paneStore<P>(e: Parameters<typeof paneAsk>[0], list: number, now: number, read: () => Promise<{ panel: P; offer: number }>): Promise<{ panel: P; offer: number; scrolled: boolean }> {
  const surface = String(e.surface)
  const { ask: asked, offset } = paneAsk(e)
  const ask = `${list} ${asked}`
  const kept = paneKept.get(surface)
  if (kept && kept.ask === ask && kept.offset !== offset && now - kept.at >= 0 && now - kept.at < PANE_KEPT_MS) {
    kept.offset = offset
    return { panel: kept.panel as P, offer: kept.offer, scrolled: true }
  }
  const got = await read()
  paneKept.set(surface, { ask, offset, at: now, ...got })
  return { ...got, scrolled: false }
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
export const drawFailTold = new Set<string>()

/** (0.7.75) Each thread's record as this process read it from the store, or has changed it since, by session id. */
export const shownKept = new Map<string, CardShown | null>()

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

/** (0.7.79) By `<row>\n<tool_use_id>`: a reply row already placed after or before that call. At most ROWS_MAX, the oldest dropped first. */
export const lineWrittenOf = new Map<string, 'after' | 'before'>()

/**
 * (0.7.94) By `<requestId>\n<tool_use_id>`: how many looks were scheduled for that row for a file not yet written, and whether one is
 * still to come (`waiting`): draws in between neither schedule nor count another.
 */
export const lookedAgain = new Map<string, { n: number; waiting: boolean }>()

/**
 * (0.7.94) Draw the rows again in LOOK_AGAIN_MS, at most LOOK_AGAIN_MAX times for this row and call: false once those are spent (or the
 * clock refused), so the row's words then decide.
 */
export function lookAgainSoon($: EngineInterface, key: string): boolean {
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

/** (0.7.75) The row gave its card back: the thread's record no longer names it as the line that takes the card. Never throws. */
export async function forgetLine($: EngineInterface, row: string): Promise<void> {
  await keepShown($, rec => (rec?.line === row ? { asked: rec.asked, told: rec.told } : rec))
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

// ---------------------------------------------------------------- (0.5.19) Remote Control follows the pin
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.5.19) The sessions whose pass is waiting on the app: a second pass is not started in that session meanwhile. */
export const rcPassing = new Set<string>()

/** (0.7.87) Those threads, by `<session> <thread>`: until when they are skipped. */
const rcSkip = new Map<string, number>()
/**
 * (0.7.87) This bridge process, new each time the engine loads the bridge (a thread's session id survives an app restart; this
 * does not): a switch-off is read as the person's only when the same process saw the thread on just before.
 */
export const RC_PROCESS = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
/**
 * (0.7.87) The threads the bridge switched off for the cap, by `<session> <thread>`: their last activity before that call
 * (`before`) and, once a pass found it moved, after (`after`). In case the app counts the switch itself as activity, such a
 * thread is ranked by `before` until it moves again, so switching one off never makes it the most recently used and puts it
 * straight back in the top (and another out), pass after pass.
 */
export const rcCut = new Map<string, { before: string; at: number; after?: string }>()
/**
 * (0.7.92) The switch-ons the app answered as done in this bridge process, by `<session> <thread>`: when (the record's `at`)
 * and the thread's last activity then. The next pass that finds one off, with the thread neither running nor used since and
 * the record unchanged, reads it as a switch-on the app did not carry out (an unloaded thread): it waits RC_WAIT_MS as after a
 * refusal, and its record is marked `kept`, instead of the bridge asking again on every tick.
 */
export const rcAsked = new Map<string, { at: number; activity: string }>()

/** (0.7.87) The last Windows reading, by session. */
const windowsRead = new Map<string, { at: number; read: MemRead }>()

/**
 * (0.7.158) Which system this computer runs, for its readings: from its environment (`platformOf`), else asked of the system itself. A
 * teammate's Linux computer reported its threads and none of its memory, load or disk (12-22). A home folder that is not under /home/ is
 * the likeliest reason (not seen on that computer): it told the bridge nothing, and nothing was read. Undefined when neither says.
 */
export async function platformHere($: EngineInterface): Promise<Platform | undefined> {
  const said = platformOf({ OS: await $.env.get('OS'), HOME: await $.env.get('HOME') })
  if (said) return said
  try {
    const r = await $.process.run(SYSTEM_NAME, { timeoutMs: MEM_READ_MS })
    return r.exitCode === 0 ? platformOfUname(String(r.stdout ?? '')) : undefined
  } catch {
    return undefined
  }
}

/** (0.7.158) One of the system's own files (/proc), by the app's reader, else by `cat`: '' when neither reads it. Never throws. */
async function procText($: EngineInterface, which: keyof typeof PROC_CAT): Promise<string> {
  try {
    const text = String((await $.fs.read(PROC_CAT[which][1])) ?? '')
    if (text.trim()) return text
  } catch {
    // by cat below
  }
  try {
    const r = await $.process.run(PROC_CAT[which], { timeoutMs: MEM_READ_MS })
    return r.exitCode === 0 ? String(r.stdout ?? '') : ''
  } catch {
    return ''
  }
}

/**
 * (0.7.87, 0.7.91) This computer's memory, as its own system says it: a Mac by `vm_stat` (free + inactive + speculative pages; Node's
 * os.freemem() under-counts there) and `sysctl -n hw.memsize`, Linux by /proc/meminfo (MemAvailable), Windows by Win32_OperatingSystem.
 * Whatever cannot be read is left out (`rcSettle` then keeps the last N). Never throws.
 */
async function readMemory($: EngineInterface): Promise<MemRead> {
  try {
    const platform = await platformHere($)
    if (platform === 'linux') return memOfMeminfo(await procText($, 'mem'))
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
export async function rcCapNow($: EngineInterface, now: number): Promise<number> {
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
    const platform = await platformHere($)
    if (platform === 'mac') {
      const r = await $.process.run(MAC_LOAD, { timeoutMs: MEM_READ_MS })
      return { ...mem, ...loadOfMac(String(r.stdout ?? '')), ...(await readDisk($, platform)) }
    }
    if (platform === 'linux') {
      return { ...mem, ...loadOfLinux(await procText($, 'load'), await procText($, 'cpu')), ...(await readDisk($, platform)) }
    }
    // (0.7.155) Windows keeps no load average: its cores, which every Windows program is given
    const cores = platform === 'windows' ? Number(await $.env.get('NUMBER_OF_PROCESSORS')) : NaN
    if (platform === 'windows') return { ...mem, ...(Number.isInteger(cores) && cores >= 1 ? { cores } : {}), ...(await readDisk($, platform)) }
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
export async function rcLookUp($: EngineInterface, id: string, threads: RcThread[], record: RcRecord, cap: number, now: number): Promise<Set<string>> {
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
export async function alertsAfter($: EngineInterface, plan: AlertPlan | null, now: number, hub?: string): Promise<void> {
  if (!plan) return
  // ⛔ (0.7.181) a thread on the person's server never looks at this computer's list: its pin is raised from the person's own Remote
  // Control thread here (`hub`), or, with none, by this thread now
  const handed = plan.notify.filter(p => !p.there || hub)
  for (const p of plan.notify) if (p.there && !hub) await notifyOnce($, p.text, `pin:${p.pid}`)
  if (handed.length) {
    await patchStore<Record<string, AlertDue>>($, ALERTS_DUE, {}, fresh => {
      for (const pin of handed) fresh[pin.there && hub ? dueKey(hub, pin.pid) : pin.sid] = { text: pin.text, key: `pin:${pin.pid}`, at: now }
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

/** (0.7.197) Since when this session has ticked without a break, as of now: a gap since its last tick is a break too. Undefined before its first tick. */
export function awakeSince(id: string, now: number): number | undefined {
  const run = awake.get(id)
  return run && (now - run.last > AWAKE_GAP_MS || now < run.last ? now : run.since)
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
 * ⛔ (0.7.177) A listing with none of the app's session tools (`mcp__ccd_session__*`) is not kept at all: a thread a few seconds
 * old does not list them yet. On 2026-12-27 a new thread's first message, 11 seconds after a profile switch, found none, and the
 * switch line waited for the next message (`sessionToolsSoon`). Until 0.7.177 that answer stood for TOOLS_EVERY_MS.
 */
const toolsSeen = new Map<string, { start: boolean; spawn: boolean; at: number }>()
export async function sessionTools($: EngineInterface): Promise<{ start: boolean; spawn: boolean }> {
  const was = toolsSeen.get(await instanceId($))
  if (was && (await $.clock.now()) - was.at < TOOLS_EVERY_MS) return was
  return lookTools($)
}
/** One look at the listing, whatever the last one said, kept as `sessionTools` says. */
async function lookTools($: EngineInterface): Promise<{ start: boolean; spawn: boolean }> {
  const id = await instanceId($)
  const now = await $.clock.now()
  let names: string[] = []
  try {
    names = (await $.tool.list()).map(t => t.name)
  } catch {
    // no listing: as one that names neither
  }
  const start = names.includes('mcp__ccd_session__start_session')
  const spawn = names.includes('mcp__ccd_session__spawn_task')
  const seen = start || spawn ? { start, spawn, at: now } : { start: false, spawn: true, at: now }
  if (names.some(n => n.startsWith('mcp__ccd_session__'))) toolsSeen.set(id, seen)
  else toolsSeen.delete(id)
  return seen
}
/** (0.7.177) How long `sessionToolsSoon` waits between two looks. */
const TOOLS_LOOK_MS = 500
/**
 * (0.7.177) `sessionTools` for a thread that may be seconds old: with no start_session listed in a thread of the desktop app, it
 * looks again every TOOLS_LOOK_MS for at most `ms`, and answers as soon as it is there. Anywhere else, one look.
 * ⛔ Only where the answer is worth the wait (a profile switch is pending): its waits are the hook's own time (`aSecond`), of
 * which a hook has 10 seconds, so `ms` stays a few seconds.
 */
export async function sessionToolsSoon($: EngineInterface, ms = 3_000): Promise<{ start: boolean; spawn: boolean }> {
  let tools = await sessionTools($)
  if (tools.start || (await $.env.get('CLAUDE_CODE_ENTRYPOINT')) !== 'claude-desktop') return tools
  for (let waited = 0; !tools.start && waited + TOOLS_LOOK_MS <= ms; waited += TOOLS_LOOK_MS) {
    await $.clock.sleep(TOOLS_LOOK_MS)
    tools = await lookTools($)
  }
  return tools
}
export async function sawTools($: EngineInterface, tools: { start: boolean; spawn: boolean }): Promise<void> {
  toolsSeen.set(await instanceId($), { ...tools, at: await $.clock.now() })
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

/** The chips this thread is to hold now, from the sync on record when it is fresh and did not fail (null otherwise): store reads only. `left`: whether its profile is one the person left, when the caller knows. */
export async function storedNeeds($: EngineInterface, now: number, left?: boolean): Promise<Need[] | null> {
  const me = await knownSelf($)
  const last = await storeGet<Last | null>($, 'mm.last', null)
  const fresh = Boolean(last && Array.isArray(last.items) && !last.error && Number.isFinite(last.at) && now - last.at <= STALE_SYNC_MS)
  if (!me || !fresh || !last) return null
  // (0.7.34) Where the app gives no spawn_task (Claude.app since 10-14) a thread's kickoff has no chip: the pane's Update
  // does it there. A client with no thread gets its card (`mintChip`). ((0.5.25 to 0.7.33: none at all, Rob 10-22, as a card
  // never opened for him then. That is why no chip came for Neil Winterton, Thornton Credit Therapy and Serenova on 11-07.)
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
      // (0.7.186) never one in a thread the app here cannot open: it stands for nobody's chip
      chips: chipsHere(chips, last, me),
      seen: await storeGet<Seen>($, 'mm.seen', {}),
      poller,
      // ⛔ (0.7.155) and never a thread of a Claude profile the person left: its card would be in an app nobody is looking at
      home: (await mayHoldCard($, where)) && !(left ?? (await staleProfile($))),
      cards: await storeGet<CardClaims>($, CLAIMS_KEY, {}),
    },
    now,
  )
  // ⛔ (0.7.55) on a shared login, no card from a list stored for the other person's token (asked only there, so a login one
  // person uses reads nothing more than before)
  if (where.shared && !(await lastIsHolders($, last, true))) return null
  // ⛔ (0.7.127, the 12-12 switch: Devon Stone had this card from 12:09 AM and the routine's own from 12:45 AM, and Rob pressed both) a
  // client whose switch card is up (`mm cards`, `cardedSince`) gets no card of its own here, and one already up is withdrawn
  const carded = await cardedSince($, now)
  const kept = carded.size ? needs.filter(n => !(n.kind === 'nothread' && carded.has(n.it.projectId.toLowerCase()))) : needs
  // (0.7.184) those the person's server is to open marked so, from this same record
  return withServerNeeds(last, tools.spawn ? kept : kept.filter(n => n.kind === 'nothread'), now)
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
  const home = (await mayHoldCard($)) && !(await staleProfile($))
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

// ---------------------------------------------------------------- New people (OW ticket 549944b0, spec Part B)
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/**
 * (New people) The presses on `New people` in flight in this session, by alert id. One at a time per person: a
 * second press while the first is in flight does nothing (taken with no await in between, released when OW
 * answers or the call fails).
 */
export const resolving = new Map<string, number>()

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
 * ⛔ (0.7.129, Devon Stone 2026-12-14; see `replacedLine`) A thread the client's newer thread has replaced (`replacedChecked`: its
 * record is the bridge's word on the client, and the client's linked thread opened with the client's marker after it): the next
 * message into it, whoever sends it (the person, a peer, a task's notification: what led Devon Stone's old thread on), carries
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
