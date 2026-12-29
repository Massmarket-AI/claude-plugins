// The part of register.tsx that is pure: constants, types, wording and helpers that call no `$` and keep no state of their own.
// (0.7.149) Moved out of register.tsx word for word, so register.tsx stays well under Claude Code's 1 MiB limit for a hooks
// module file (over it, the module is not read and the bridge does not load; scripts/check-hooks-module-size.mjs fails CI at 90%).
// Each block keeps the heading of the register.tsx section it came from. register.tsx imports what it uses from here.

import type { MmCardAsked, MmPeople, MmPerson, MmProject, MmQueue, MmYouRow, NoticeOffer } from '../types'
import {
  assignAsksOf, assignOnly, byDue, cleanName, clientInTitle, etaAsksOf, etaOnly, fastState, feedClients, goMine, goOf, goOnly, goWithMail, heldInternal,
  INTERNAL_OPS, INTERNAL_PROJECTS, internalQueueThread, isUuid, matesOf, needsLine, newestFirst, NO_REPLY_WHAT, noReplyNow, olderOf, olderTotal, openAsks,
  ownerPrivateProjects, paceOnly, paceWord, pinsFor, queuedOf, queueHome, queueTotal, shownText, withHolder,
} from './queue'
import type { Feed, FeedThread, KnownClient, QueueItem } from './queue'
import {
  awaitingPackage, awayHandoverText, chipTitle, hasWaiting, isStillOpenRow, kickoffText, newPackageFor, ownerOf, packageReady, replacedBy, rowButtons, rowFor,
  rowPrOpen, signatureOf, startKickoff, THREAD_ID, threadLink, withSoleKnown,
} from './threads'
import type { AppThread, AwayClient, FirstSeen, Pairs, Recommendation, Row, RowButton, RowPin, Sent } from './threads'
import type { SwitchPrepRec } from './switch-prep'
import { forClaude, INTERNAL_NAME, kindOf } from './track'
import type { Current, SkillEntry } from './track'
import type { TeamNow, TeamSeen } from './team'
import type { DayStats } from './stats'
import type { UsagePortions } from './usage'
import type { MmPlans } from './plans'
import type { BrowserRead } from './browser'
import type { BuildPin } from './build-runs'
import type { ScopeStop } from './scope-stops'
import { needsYouSet, youRows } from './you'
import { rcBoxWhy } from './rc'
import type { RcView } from './rc'
import { serverRoomOf } from './load'
import type { CapHeld } from './load'
import { serverRow } from './devices'
import { readMark } from './server-home'
import type { ServerHome, ServerMark } from './server-home'
import type { WorkOn } from './work-on'
import type { AwayAsk } from './waits'
import type { DeptPart } from './departments'

// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
export const EXT = 'https://onboarding-wizard.massmarket.ai/api/ext'

/** The version that changes the person's thread list view once per machine (R15): it is recorded with the change. */
export const VIEW_VERSION = '0.5.2'

export const PANE_VIEW = 'mm-view'
export const PANE_QUEUE = 'mm-queue'
export const SYNC_MS = 5 * 60_000
export const TICK_MS = 60_000
/**
 * (0.7.76, Rob 2026-11-24: "Update should have hit as soon as the transcript finished processing") How often the thread that
 * polls asks OW's drafts pulse (`GET /drafts-pulse`, `pulsePass`): a key that changes when a reply draft is written or a
 * package's build ends. A changed key syncs at once, so new drafts reach the feed within a minute instead of at the next of
 * the five-minute syncs (SYNC_MS). Three small reads on OW, against the closeout's dozens.
 */
export const PULSE_MS = 60_000
/** (0.7.76) After OW answers the pulse 404 or 405 (an OW without the route yet), it is not asked again for this long. */
export const PULSE_MISSING_MS = 30 * 60_000
/**
 * (0.7.76) A pulse answered this recently says this computer reads an OW that marks a package still being built (the feed's
 * `building`, the same OW release): only then does a finished package go at once (`updatePace`).
 */
export const PULSE_KNOWN_MS = 10 * 60_000
/** (0.5.3) How often a thread withdraws its own chips that are no longer wanted, from the store alone (`chipsPass`). */
export const CHIPS_PASS_MS = 15_000
/** How long the sync's lease (`mm.lease`) holds after its last write: a holder that stops writing it lets it run out after this. */
export const LEASE_MS = 150_000
/**
 * (0.7.19) How often the session that holds the lease writes it again between its ticks (`renewLease`): the lease alone,
 * never a sync. A bridge up to 0.7.18 takes a lease the moment its `until` has passed, whoever holds it, and looks once a
 * minute (TICK_MS); written every 30 s, a lease has 120 s or more left whenever it looks, so it takes it only after four
 * renewals in a row were missed: when the holder's process has stopped.
 */
export const LEASE_RENEW_MS = 30_000
export const MAX_WRITES = 24
/** (0.7.28) The most refused pins one sync record keeps. */
export const PIN_REFUSED_MAX = 10
/** (0.7.29) How long a thread the app refused a pin or an unpin for, (0.7.33) or a new name for, waits before it is asked again (`mm.pinwait`, `mm.namewait`). */
export const PIN_WAIT_MS = 6 * 3_600_000
export const DAY_MS = 24 * 3_600_000
/** A session's own pair (Claude Code session id → app thread) is kept this long after it last ran. */
export const PAIR_KEEP_MS = 30 * DAY_MS
/** The most threads the store remembers an original title, or an unlink, for. */
export const REMEMBER_MAX = 300
/** A link the person made or used stays pinned this long, ahead of the cap. Real hours: this is not a client's clock. */
export const ACTED_MS = DAY_MS
/**
 * (0.7.16, Rob 2026-11-03) A switch on record that no pass has handed over yet (`mm.switchPins` holds none: 0.7.15 and
 * older kept no such record) is handed over only while it is this recent: the first sync of 0.7.16 repairs the switch of
 * 11-03, never an older one. Real hours: this is not a client's clock.
 */
export const SWITCH_PINS_UPGRADE_MS = 48 * 3_600_000
/**
 * (0.7.16, Rob 2026-11-03: "I never pinned it myself.") A new thread found pinned with no pin record yet, whose first
 * prompt opened with its client's [mm-link] marker less than this long ago (`mm.markedAt`), was started and pinned by
 * Claude (a kickoff): its first pin is the bridge's. Real minutes.
 */
export const KICKOFF_PIN_MS = 30 * 60_000
/** The desktop app's own record of a thread is read only when it changed in this long. */
export const RECORD_MAX_AGE_MS = 30 * DAY_MS
/** `local_<id>.json`: one record per thread, named by the app's thread id. */
export const RECORD_FILE = /^(local_[A-Za-z0-9_-]{1,100})\.json$/
/** The most record files opened in one sync. */
export const RECORDS_PER_SYNC = 40
/** (0.7.127) The files opened at most for the syncing thread's own record, first in the sync and within RECORDS_PER_SYNC (a thread's record in each profile's folder). */
export const OWN_RECORD_TRIES = 4
/** (0.7.44) The most record files a switch's handover opens, apart from RECORDS_PER_SYNC: one per client thread here, at most. */
export const HANDOVER_RECORDS = 40
export const SESSION_ID = /^[A-Za-z0-9_-]{1,100}$/
// (0.5.23) AUTO_MISSES and MISS_GAP_MS are gone: a link the bridge made by itself is no longer undone because the
// feed's threads (the last 14 days) stop listing its thread. Its record keeps `miss` (always 0) for older versions.
/** The most threads asked for by id in one sync: linked or pinned threads the app's list (its 60 most recent) left out. */
export const LOOKUPS_PER_SYNC = 10
/** (0.7.23) The most threads `mm.lookups` keeps a record of (when each was last asked for by id). */
export const LOOKUPS_SEEN_MAX = 1000
/** (0.7.23) An unchanged pin report goes to OW again after this long; a changed one at the next sync. Real minutes. */
export const PIN_REPORT_EVERY_MS = 30 * 60_000
/** (0.7.23) After OW answers 404 or 405 for the pin report (the route is not deployed yet), the bridge waits this long. */
export const PIN_REPORT_MISSING_MS = 6 * 3_600_000
/**
 * (0.7.20) The most threads past the app's list one sync asks for by id to find a missing client's thread here by the
 * bridge's name for it (`namedBeyond`), apart from LOOKUPS_PER_SYNC. Each is a local call that answers at once; what was
 * learnt is kept (`mm.namedHere`), so the next sync goes on where this one stopped.
 */
export const NAMED_LOOKUPS_PER_SYNC = 20
/** (0.7.20) The same, in the sync `kickoffs` runs before it hands out a client that has no thread here. */
export const KICKOFF_NAMED_LOOKUPS = 100
/**
 * (0.7.6) The most archived threads one sync asks the app to unarchive (`revive`): as many as one sync may update by
 * itself (AUTO_UPDATES_PER_SYNC), since each is brought back for its update. Each ask may wait on the person (the app
 * asks them first) up to APP_WAIT_MS; the rest wait for the next sync.
 */
export const REVIVALS_PER_SYNC = 3
/** A chip the bridge minted is remembered this long: a thread started from it later than that is a thread like any other. */
export const CHIP_KEEP_MS = 30 * DAY_MS
/** (0.7.186) The most threads one pass asks the app about only because a chip is in them (`chipsGoneNow`). */
export const CHIP_THREADS_ASKED = 3
/** The most chips remembered at once. */
export const CHIPS_MAX = 250
/** The most chips one thread mints by itself, soonest due first. */
const AUTO_CHIPS_MAX = 5
/**
 * (0.5.4, C1-C3) The chips a thread mints by itself from this version on carry this mark. One without it (0.5.3's
 * copy in every running thread) is withdrawn by the thread that minted it on its first pass (C6).
 */
export const CHIP_GEN = 4
/** (0.5.4, C3) A thread whose tick ran no longer ago than this is running: it can hold a chip. */
export const ALIVE_MS = 5 * 60_000
/**
 * (0.7.72) How long a thread's claim to a no-thread client's Start card holds unless it is renewed (`claimCards`). Its holder
 * renews it on its ticks while the card is up, so a claim outlives a thread that stopped by no more than a running thread's
 * tick does (ALIVE_MS).
 */
export const CLAIM_MS = ALIVE_MS
/** (0.7.72) The store's record of those claims, by client. */
export const CLAIMS_KEY = 'mm.cardClaims'
/** (0.7.34) How often Team now is read while its dropdown is open on this computer, and while it is closed. */
export const TEAM_OPEN_MS = 60_000
export const TEAM_CLOSED_MS = 5 * 60_000
export const TEAM_SLACK_MS = 10_000
/** (0.7.53) How often the lease holder reads Working manually in browser (`browserPass`): the lines are of the last 15 minutes. */
export const BROWSER_EVERY_MS = 3 * 60_000
/** (0.7.53) A browser line older than this is not drawn, whatever the last read said (a lease holder that stopped reading). */
export const BROWSER_LINE_MS = 15 * 60_000
/** (0.7.53) How long an answered question stays left out here, until OW's reads agree; and the most kept. */
const BROWSER_ANSWERED_MS = 24 * 3_600_000
const BROWSER_ANSWERED_MAX = 50
/** (0.7.34) Team now on a pane whose OW has no such route yet. */
export const TEAM_MISSING = 'Team now is not available yet.'
/** (0.7.85) How often today's numbers are read (OW works them out at most once in that time, for everyone). */
export const STATS_EVERY_MS = 10 * 60_000
/** (0.7.85) How long an OW without `GET /day-stats` is not asked again: an hour, so the numbers come soon after OW has the route. */
export const STATS_MISSING_MS = 60 * 60_000
/** (0.7.103) How often the usage portions are read while a pane is open (`usageWanted`): every 10 minutes, one read for the computer. */
export const USAGE_EVERY_MS = 10 * 60_000
/** (0.7.103) How long a read of the usage portions is waited for: past it, the band is hidden until the next read. */
export const USAGE_WAIT_MS = 5_000
/**
 * (0.7.103) The pane opening wants the portions read again (`usageWanted` 'open'), unless a read was asked this recently, and no
 * two reads are asked closer than this (`usagePass`): the app opening thirty threads' panes together makes one read, not thirty.
 */
export const USAGE_OPEN_GAP_MS = 60_000
/** (0.7.34) How long a client's mail with no package holds back the chip for a client with no thread: then it comes without one. */
const CHIP_NO_DRAFTS_MS = 2 * 60 * 60_000
/** (0.5.4, C3) A no-thread client's chip moves to the thread the person works in once they have worked elsewhere this long. */
const HANDOVER_MS = 10 * 60_000
/** (0.5.7) How long a session goes by its last look at which session tools the app gives it (`sessionTools`). */
export const TOOLS_EVERY_MS = 5 * 60_000
/** (0.5.12) A client whose thread is being started is that session's alone this long (`mm.starting`); (0.5.25) claimed by `kickoffs`. */
export const STARTING_MS = 2 * 60_000
/** (0.5.25) How long a kickoff the mm tool handed Claude (`mm.kickoffs`) can still link the thread that opens with it. */
const HANDED_KEEP_MS = DAY_MS
/** (0.5.25) The most handed kickoffs on record. */
export const HANDED_MAX = 100
/**
 * (0.5.11, Rob 10-15: update threads by itself) The most client threads this machine updates by itself in an hour, and in a day.
 * (0.5.13, Rob 10-15: "12 updates an hour") The hour's was 6.
 */
export const AUTO_UPDATES_PER_HOUR = 12
export const AUTO_UPDATES_PER_DAY = 40
/**
 * (0.5.13) The line saying a client was not updated because the hour's or the day's cap is reached is written to the
 * notice log at most once per client in this long, across every running thread (`capNotice`, `mm.capLogged`).
 */
export const CAP_LOG_EVERY_MS = 3_600_000
/**
 * ⛔ (0.7.99) What updates by itself let past the hour's and the day's caps have used up (`mm.capExempt`, key → when: a reply
 * package's id or a new pin, each once, `capExemptKeys`), kept this long, and the most kept.
 */
export const CAP_EXEMPT_KEEP_MS = 30 * DAY_MS
export const CAP_EXEMPT_MAX = 500
/** (0.5.11) An update a session is about to send by itself is that session's alone this long (`mm.updating`). */
export const UPDATING_MS = 2 * 60_000
/** (0.5.11, review of PR #15, F1) The most updates sent by itself from one sync: the rest wait for the next sync. */
export const AUTO_UPDATES_PER_SYNC = 3
/** (0.5.11, review of PR #15, F5) A thread the person used this recently is not updated by itself: the next sync tries again. */
export const AUTO_IDLE_MS = 10 * 60_000
/**
 * ⛔ (0.7.101, the speed pass, 2026-12-03) How long after a thread's last activity its prompt cache still holds, less a margin: Claude
 * Code keeps a desktop thread's context in a one-hour cache. An update whose news is tasks and tickets alone (`quietNews`) goes only
 * into a thread used within it.
 */
export const WARM_MS = 55 * 60_000
/** (0.5.11, review of PR #15, F4) A session reads what the time-tracking hook is no more often than this. */
export const HOOK_CHECK_MS = 10 * 60_000
/** (0.5.7) A band note (what a Start all came to; 0.5.7 to 0.5.23 also a thread started by itself) shows in every thread this long. */
export const NOTE_SHOW_MS = 15 * 60_000
/**
 * (0.5.7) What start_session's `background` carries, which a "fresh" session requires (at least 80 characters, the
 * app's own schema): the brief itself is the client's kickoff, unchanged.
 */
export const START_BACKGROUND =
  'Opened by the Massmarket bridge (mm-bridge) for one client on the Needs-you list. The brief is the kickoff the bridge sends that client\'s thread; its [mm-link] marker links this thread to the client.'
/** R10: how long a press, or a chip minted by itself, waits for the app before it says so. */
export const APP_WAIT_MS = 15_000
/** R10: after the app did not answer a chip, or refused one, this thread mints none by itself for this long (or until its next turn). */
export const MINT_PAUSE_MS = 10 * 60_000
/** (R9) A sync on record older than this is not a read the band may call all clear from. */
export const STALE_SYNC_MS = 3 * SYNC_MS
/** A chip whose withdrawal fails this many times is forgotten. */
export const DISMISS_TRIES = 5
/** A press on a row's button is in flight no longer than this: after it, the row takes a press again. */
export const PRESS_HOLD_MS = 30_000
/** The system's opener is given this long to take a thread's link. */
export const OPEN_WAIT_MS = 10_000
/**
 * After a route call that can close something in this thread (R6), one sync runs this long after the last
 * such call: at once (Rob, 2026-10-13), and calls made within the same second still make one sync.
 */
export const ASK_WAIT_MS = 1_000
/** A feed this session read may be taken for a press's refresh while it is younger than this (S2). */
export const FEED_REUSE_MS = 60_000
/** A pickup view this session read is drawn at once, while it is read again, when it is younger than this. */
export const PICKUP_REUSE_MS = 60_000
/** The most pickup views remembered. */
export const PICKUPS_MAX = 20
/** What the pane says while it has nothing to draw yet: the list, or a client's pickup view. */
export const CHECKING = 'Checking…'
/**
 * (New people) Someone a press resolved stays off this computer's `New people` this long (`mm.peopleDone`), whatever
 * a feed read before the press still says. Real time: it is not a client's clock. Past it, a person OW still lists
 * as open is shown again.
 */
export const PEOPLE_DONE_MS = 30 * 60_000
/** (New people) The picker's first option: no project picked yet. */
export const PICK_NONE = 'none'
/** (New people) The picker's options that turn to the page before or after this one (`routePage`): never a project's id. */
export const PICK_PREV = 'page-prev'
export const PICK_NEXT = 'page-next'
/** (New people) The surfaces whose element table has a Select (the engine's `Elements`): the mobile app's has none yet. */
export const PICKER_SURFACES: ReadonlySet<string> = new Set(['terminal', 'desktop', 'vscode'])
/** (0.7.66) The most of a search the picker keeps: more than any name it could find. */
export const QUERY_MAX = 200
/**
 * (New people) What a person can do with someone under `New people`, as OW's resolve route names it: `route`,
 * `bootstrap` and `not_client` for an email; `handled` and `not_client` for a HighLevel Directory lead (OW refuses
 * `route` and `bootstrap` for one).
 */
export type PersonAction = 'route' | 'bootstrap' | 'handled' | 'not_client'
/** (New people) The verb a refused press's line starts with: `Couldn't route: ...`. */
export const PERSON_VERB: Readonly<Record<PersonAction, string>> = { route: 'route', bootstrap: 'start a project', handled: 'mark it handled', not_client: 'mark it not client mail' }

/**
 * `[mm-link <project id>]`, counted only at the very start of a prompt: the message itself, or (0.5.8) the task
 * the app's wrapper carries (`promptOf`). Never anywhere else in the text.
 */
export const MARKER = /^\[mm-link ([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\]/
/**
 * (0.5.8) How the app hands a thread its first message when another session started it (read from the app's own
 * code, 10-14; the hook builder saw the first form in a real thread):
 * - a fresh thread, from start_session or from a card the person started:
 *   `Background (from the session that started this one):\n<background>\n\nTask:\n<prompt>`;
 * - a fork: `Task (from the session that started this one):\n<prompt>`; an offer's brief has the fresh form inside that;
 * - after the prompt, its notes line: `\n\nShared notes folder for this group of sessions (…): <path>`.
 * Each wrapper counts only where the message begins.
 */
const WRAP_TASK = /^Task \([^)\n]{1,200}\):\n/
const WRAP_BACKGROUND = /^Background \([^)\n]{1,200}\):\n[\s\S]*?\n\nTask:\n/
const WRAP_NOTES = /\n\nShared notes folder for this group of sessions \([^\n]*$/
/**
 * (0.5.9) The app's own notes, put in front of a message it sends: each `<system-reminder>\n…\n</system-reminder>`,
 * one per line, then a blank line, then the message (read from the app's own code, 10-15). A thread started while
 * the session that started it already has linked sessions opens with one, `Linked sessions now (status, not an
 * instruction): …`. On 10-15 a dozen threads started together: the first opened without it and its marker counted;
 * every later one opened with it, before the wrapper, and none of their markers did.
 */
const NOTE_OPEN = '<system-reminder>\n'
const NOTE_CLOSE = '</system-reminder>'
/** (0.5.10) A note's close tag at the start of a line. */
const LINE_CLOSE = /(?:^|\n)<\/system-reminder>/
/** The most app notes taken off the front of one message. */
const APP_NOTES_MAX = 10
/**
 * (0.5.9) The message after the app's notes in front of it. ⛔ Fails closed (review of 54a0437d, L4): each note runs
 * from `<system-reminder>\n` to the FIRST `</system-reminder>`, which must begin a line and be followed by a blank
 * line (then the message) or at once by the next note. Anything else (a close tag inside a line, a second open tag
 * inside the note, CRLF, no close tag, more than APP_NOTES_MAX notes) gives the message back as it is: it begins
 * with `<system-reminder>`, so neither the wrapper nor a marker is read in it.
 * ⛔ (0.5.10, review of 0.5.9, finding 2) So does a message that, after its notes, still has a `</system-reminder>`
 * at the start of a line: what looked like the message may be the rest of a note (probe D: a marker inside a
 * note's body, after a line-start close tag and a blank line).
 */
function afterAppNotes(text: string): string {
  let rest = text
  for (let n = 0; n < APP_NOTES_MAX && rest.startsWith(NOTE_OPEN); n++) {
    const close = rest.indexOf(NOTE_CLOSE)
    if (close < 0 || rest[close - 1] !== '\n') return text
    if (rest.slice(NOTE_OPEN.length, close).includes('<system-reminder>')) return text
    const after = rest.slice(close + NOTE_CLOSE.length)
    if (after.startsWith('\n\n')) return LINE_CLOSE.test(after.slice(2)) ? text : after.slice(2)
    if (!after.startsWith(`\n${NOTE_OPEN}`)) return text
    rest = after.slice(1)
  }
  return text
}
/**
 * (0.5.8) The prompt a message carries: the message itself, or, when it begins with the app's wrapper, the task
 * after it, its notes line taken off. `task`: it began `Task (…):`, the form the app sends as `auto-continuation`.
 * (0.5.9) The app's own notes in front of it are taken off first: the message begins after them (`afterAppNotes`).
 */
export function promptOf(text: string): { prompt: string; task: boolean } {
  const body = afterAppNotes(text)
  const task = WRAP_TASK.exec(body)
  let rest = task ? body.slice(task[0].length) : body
  const background = WRAP_BACKGROUND.exec(rest)
  if (background) rest = rest.slice(background[0].length)
  if (!task && !background) return { prompt: body, task: false }
  return { prompt: rest.replace(WRAP_NOTES, ''), task: task !== null }
}
/**
 * Where a prompt or a /mm command is the person's own: typed here (`composer`), sent from their phone or
 * the web (`bridge`), or the app's own turn for them, as when it starts a thread from a chip (`sdk`).
 * ⛔ Nothing else: not another Claude session's message (`peer`), a schedule, a channel or a plugin.
 */
export const PERSON_ORIGINS: ReadonlySet<string> = new Set(['composer', 'bridge', 'sdk'])
/**
 * (0.5.8) The app's own delivery of a started thread's first task, for a fork or an offer's brief. It counts for
 * the marker only in the app's `Task (…):` wrapper (`promptOf`), and for nothing else.
 */
export const STARTED_TASK_ORIGIN = 'auto-continuation'

export const NO_THREAD_LIST = 'The app\'s thread list is not available here.'
/** What `link` from anything but the person says of a client the person linked to another thread (F4). */
export const alreadyHas = (client: string) => `${client} already has a thread. Only the person can move it: they type /mm link ${client} in the thread that should have it.`
/** R10: what a press that makes a chip says before it asks the app for anything (the app before 10-14: spawn_task). */
export const MAKING_CHIP = (client: string) => `Making a chip for ${client}…`
/** R10: what it says when the app does not answer that in APP_WAIT_MS. */
export const NO_ANSWER = (client: string) => `The app did not answer in 15 seconds, so no chip was made. Type /mm start ${client} in any thread.`
/** (fix round 1, L10) What a second message to a client says while the first is still going out. */
export const STILL_GOING = (client: string) => `A message to ${client}'s thread is still going out. Check that thread before pressing again.`
/** R10 (Opus, 10-13, decision 1): what Update or Claim says when the app has not confirmed its message in APP_WAIT_MS. */
export const NOT_CONFIRMED = (client: string) => `The app has not confirmed the message to ${client}'s thread yet. Check that thread before pressing again.`
/** R15: said once in the pane, the time the thread list's view is changed on this machine. */
export const VIEW_NOTICE = 'Your thread list is now grouped by date, newest activity first, with pinned threads on top. Change it any time from the sidebar\'s filter menu.'
export const THREAD_GONE = 'That thread is no longer available. The list has been refreshed.'
/** What Claude is told when it calls the tool with a verb only the person may use. */
export const ONLY_THE_PERSON = {
  // (0.7.77) Needs you draws no Update (Rob 2026-11-25): the person types it, or picks it from the client's thread's right-click menu
  update: 'Only the person can do this: they type /mm update <client>, or right-click in the client\'s thread and choose Update this thread.',
  start: 'Only the person starts a thread: they press Start thread in the pane or type /mm start <client>, which puts their words in the prompt box. On a turn the person typed to ask for it, call mm with "kickoffs <client>" (or "kickoffs" for every missing thread) and start each with start_session as it says.',
} as const

export type Mcp = { content?: Array<{ type: string; text?: string }>; isError?: boolean }
/** `internal` (0.5.2, R18): the pin is on an internal project's thread, which the bridge never unpins. */
/**
 * A thread's pin as the bridge last left it. (0.7.18, B) `again`: the person took the pin off while its client still needed
 * them, and the bridge pinned it again; its name says so (` · still needs you`) until nothing of the client pins it.
 */
/**
 * (0.7.44, Rob 2026-11-10: "Unless I had them pinned in the profile I'm switching from.") `carried`: a switch's handover kept the
 * person's pin on this thread, because they pinned the client's thread in the profile they left (that thread's id) and did not
 * finish it; `at`, when. The record is the person's (`byUs: false`).
 */
/**
 * ⛔ (0.7.68, Rob 2026-11-23: "we can probably come up with some rules around what types of questions need answering") `waiting`:
 * the thread is pinned because its own declaration (`mm waiting`, `mm.waiting`) says it waits on the person, the feed not
 * pinning it. Ours (`byUs: true`) when the bridge put the pin on; the person's when they had pinned it already. Written on a
 * thread already pinned, or just before the bridge's own pin and put back without it when the app refuses that pin (as `want`'s
 * record is, L3), so a record with it on a thread not pinned now is the person's unpin.
 */
export type Pin = { projectId: string; client: string; byUs: boolean; internal?: true; again?: true; carried?: string; at?: number; waiting?: true }
/** (0.7.28) One `set_pinned` the app refused: which thread, whose, which way, and in its own words. */
export type PinRefused = { thread: string; client?: string; pinned: boolean; why: string }
/** (0.7.33) One `set_session_title` the app refused: which thread, whose, and in its own words. */
export type NameRefused = { thread: string; client?: string; why: string }
/**
 * (0.7.29) A thread the app refused a pin or an unpin for, as anything but a scheduled task's run (`mm.pinwait`): not asked
 * again before `until`. `why` outlives `until`, so the same refusal is reported once however many times it is retried.
 */
export type PinWait = { until: number; why: string }
/** (0.7.28) The words the app refuses to pin a scheduled task's run in. */
export const SCHEDULED_RUN = 'is a scheduled task run'
export type Last = {
  at: number
  member: string
  /** (0.7.55) The tag of the tracker token the feed was read with (`holderTag`, never the token): whose sync this is on a shared login (`lastIsHolders`). */
  holder?: string
  /** (0.7.34) What the pin report said of each client that should be pinned, for the pane's marks. */
  rowPins?: Record<string, RowPin>
  /** (0.7.81) The clients a scheduled run holds off this sync, with the words their thread's name ends with (`queued, reports 4:15 PM` since 0.7.115): for the Coming up line. */
  held?: Record<string, string>
  /** The clients that need the person now: what pins, and what the header and the band count. */
  items: QueueItem[]
  /** (0.7.145) Internal items routed to a department thread, one part each (departments.ts). Absent: none. */
  depts?: DeptPart[]
  /** (0.7.160) The lanes' parts, and Sales and outreach's own, apart from `depts` for a bridge older than 0.7.160 (departments.ts `partsOf`). Absent: none. */
  lanes?: DeptPart[]
  /** (0.7.168) The threads with a box open for the person at this sync, each since when (boxes.ts). */
  boxes?: Record<string, number>
  /** (0.7.71) What this computer has alerted for, or recorded quietly (alerts.ts `Alerted`): kept on the sync record, read as data. */
  alerted?: unknown
  /** Clients whose reply drafts a teammate holds: listed, never pinned, never counted. ((0.7.12) No `older` any more: a record an older version stored with one is read without it.) */
  teammate?: QueueItem[]
  /** (0.5.2, R8) Clients whose package waits for the server's check of our newer send: off the list, not pinned, not counted. */
  checking?: QueueItem[]
  /** (0.7.27) The feed's role was `founder`: his page shows neither With a teammate nor Team · late (`showQueue`). */
  founder?: true
  /** (0.7.188) The listed projects that are nobody's client: the person's own and the internal ones. Past their date they are behind, never late. */
  own?: string[]
  pinned: number
  recs: Record<string, Recommendation>
  /** Every project id the last feed carried: the only ids an [mm-link] marker may name. */
  projects?: string[]
  error?: string
  /** (0.7.28) What the app refused this pass when asked to pin or unpin a thread: the pass went on past each one. Absent: nothing. */
  pinRefused?: PinRefused[]
  /** (0.7.33) What the app refused this pass when asked to name a thread: the pass went on past each one. Absent: nothing. */
  nameRefused?: NameRefused[]
  /** (New people) For the founder and a PM: who wrote to us with no project matched, newest first, worded at `at`. Absent: none. */
  people?: MmPerson[]
  /** (New people) What Route to project offers: kept only while somebody is under `New people`. */
  routeTo?: MmProject[]
  /**
   * (0.7.11) The clients whose linked thread is in another Claude profile and that have no thread of their own in this one
   * (the sync linked a thread here for every client that has one): the pane's band, the line on the first prompt after
   * a switch, and `kickoffs`. Absent: none.
   */
  away?: AwayClient[]
  /**
   * (0.7.155) The questions waiting on the person whose threads are not in this app (waits.ts): on another computer, in another Claude
   * profile, or on the server under one. The band and the pane list them, and `bringAsks` opens a thread here for each. Absent: none.
   */
  asks?: AwayAsk[]
  /** (0.7.189) The steps of the person's server threads that need a click and have no thread here yet, by id (clicks.ts): whose cards stay up. Absent: none. */
  clicks?: string[]
  /** (0.7.189) The boxes that have stood two minutes in the person's server threads (clicks.ts), for the band. Absent: none. */
  standing?: Array<{ name: string; ask: string }>
  /** (0.7.155) The questions of server threads in this app (pinned from OW's word: their own record is on the server), for the You section. */
  serverAsks?: Array<Pick<AwayAsk, 'sid' | 'type' | 'ask' | 'name' | 'projectId'>>
  /**
   * (0.7.19) The mm-bridge that made this sync (`storeLast`). Up to 0.7.18 a sync carried none: the lease's holder syncs
   * again at its next tick when the sync on record is an older bridge's (`olderSync`).
   */
  version?: string
  /**
   * (0.7.177) The threads the person's own servers showed at this sync, and the Claude profile this computer was signed in to
   * (server-home.ts). Read as data, with `readHome`, never as it stands. Absent for a person with no server. The control
   * tower's profile-switch skill (skills/profile-switch/switch-plan.py) reads it too: a change of its shape goes there as well.
   */
  server?: ServerHome
  /** (0.7.184) Where the person's own new client threads open, as the feed said it (work-on.ts). Absent: the feed had neither word. */
  workOn?: WorkOn
  /** (0.7.184) With `workOn` 'server' alone: the projects whose threads are the person's own (internal, private), which open as before. Absent: none. */
  openHere?: string[]
  /** (0.7.186) The threads with a live chip on record that the app here cannot open (`chipsGoneNow`): another Claude profile's, archived or deleted. */
  chipsGone?: string[]
  /**
   * (0.7.181) The clients that need the person now and have been pinned nowhere for a while (not-pinned.ts), and since when the person's
   * server could not be read. (0.7.187) `soon`: found, and not for that long yet; `left`: pinned nowhere on purpose, with the reason. `kept`: the store holds a record of them (`mm.notPinned`). Read as data. Only a whole pass of the app finds them: absent on a paused pass.
   */
  notPinned?: { rows: Array<{ projectId: string; client: string; why: string }>; soon?: Array<{ projectId: string; client: string; why: string }>; left?: Array<{ projectId: string; client: string; why: string }>; server?: number; kept?: true }
}
/**
 * (0.7.11) The away clients the last sync found, each checked again (a uuid project, an app thread id, a name), and only
 * while its link is still that thread: a client whose new thread here has linked itself since is none of them any more.
 */
export function stillAway(last: Pick<Last, 'away'> | null | undefined, links: Readonly<Record<string, string>>): AwayClient[] {
  const all = Array.isArray(last?.away) ? last.away : []
  // ((0.7.12) not `older`: that group is gone, and a client a sync found only there is no away client any more)
  const kinds = new Set(['items', 'teammate', 'checking', 'none'])
  return all.filter(
    (a): a is AwayClient =>
      Boolean(a) && typeof a === 'object' && isUuid(a.projectId) && typeof a.sid === 'string' && THREAD_ID.test(a.sid) && typeof a.client === 'string' && a.client !== '' && kinds.has(a.listed) && links[a.projectId] === a.sid,
  )
}
/**
 * (0.7.11) Whether `sid`, the thread a client had when another took it, is that client's thread in another Claude
 * profile, as the last sync found it: such a thread is never given back (`mm.released`).
 */
export function awayThread(last: Last | null | undefined, pid: string, sid: string): boolean {
  if (Array.isArray(last?.away) && last.away.some(a => Boolean(a) && a.projectId === pid && a.sid === sid)) return true
  return storedRec(last ?? null, pid)?.away === true
}
/** (0.7.11) The away clients off the Needs-you list: Start missing threads and `kickoffs` count them beside `needingThreads`. */
export const awayOffList = (last: Last | null | undefined, links: Readonly<Record<string, string>>): AwayClient[] => stillAway(last, links).filter(a => a.listed !== 'items')
/** Every client the last sync listed, in any of its lists: what a button, a command or a thread's own pane may be about. */
export const listedIn = (last: Last | null | undefined): QueueItem[] => [
  ...(Array.isArray(last?.items) ? last.items : []),
  ...(Array.isArray(last?.teammate) ? last.teammate : []),
  ...(Array.isArray(last?.checking) ? last.checking : []),
]
/**
 * A pin the person took off a thread the bridge had pinned: when, and the newest time of each kind of
 * thing its client had then. The thread is not pinned again until one of them is newer, or (0.5.14) until the
 * client's act-by time passes when it was still ahead with the pin on. `seen`: the sync before the one that found
 * the pin off, when the pin was still on as far as the bridge knew (a record an older version made has none: `at`
 * stands in).
 */
export type Unpinned = { at: number; mail: number; pkg: number; task: number; seen?: number }
/**
 * (0.5.3) The person went on in the client's linked thread while a chip for a new thread (R3, or R8's long-thread
 * one) was waiting: in which thread, when, and the newest time of each kind of thing the client had then. Until
 * something newer than both comes for the client, or its link moves, those chips are spent and none is minted.
 */
export type ClaimedHere = { sid: string; at: number; newest?: { mail: number; pkg: number; task: number } }

/**
 * (0.5.3) Whether a claim in place still holds: the client is still linked to the thread it was made in, and
 * nothing newer has come for the client since (each kind measured against the later of the claim and what the
 * client had then: a task's time can be its due time, still ahead).
 */
export function claimHolds(claim: ClaimedHere | undefined, projectId: string, links: Readonly<Record<string, string>>, last: Last | null): claim is ClaimedHere {
  if (!claim || typeof claim !== 'object' || typeof claim.sid !== 'string' || !Number.isFinite(claim.at)) return false
  if (links[projectId] !== claim.sid) return false
  const it = listedIn(last).find(i => i.projectId === projectId)
  if (!it) return true
  for (const kind of ['mail', 'pkg', 'task'] as const) {
    if ((Number(it.newest?.[kind]) || 0) > Math.max(Number(claim.newest?.[kind]) || 0, claim.at)) return false
  }
  return true
}

/**
 * (0.5.3) A chip for a new thread that replaces the client's thread `sid`: R3's (minted while the client had it), or
 * R8's long-thread one. Never R4's, for a client with no thread, and (0.5.4) never a `Do it here` chip.
 */
export const replacesThread = (c: Chip, sid: string): boolean => c.need !== 'here' && (c.had === sid || c.need === 'long')
/**
 * (0.5.4, C3) What each running thread last said of itself: when its tick last ran, and when the person last wrote
 * in it (their own prompt). The thread the person is working in now holds a no-thread client's chip.
 */
export type Seen = Record<string, { tick: number; human?: number; home?: false }>
export type Verb = RowButton
/** A link the person made or used: which thread, and when. */
export type Acted = Record<string, { sid: string; at: number }>
/**
 * A chip the bridge minted for a client and the person has not started yet. A chip shows only in the
 * thread that minted it, and only that thread's session can withdraw it, so the record says which.
 * One live chip per client: minting another marks the earlier one `superseded`.
 */
export type Chip = {
  projectId: string
  /** What its prompt carries (signatureOf): the thread started from it already has this. */
  signature: string
  /** The app's id for the chip, from its answer to the mint; '' when it gave none (it cannot be withdrawn then). */
  taskId: string
  /** The thread it was minted in. */
  threadId: string
  at: number
  /** Its prompt exactly as minted: the thread that opens with this prompt was started from this chip. */
  prompt: string
  /** The thread the client was linked to when it was minted, if any: a link to any other thread since means the client has moved on. */
  had?: string
  superseded?: true
  /** Withdrawals that failed so far. */
  tries?: number
  /** (0.7.153) The bridge tried to take it back to start the thread itself, and the app did not (`takeCardBack`): not tried again. */
  stays?: true
  /** (0.5.2, R5) Minted by the thread itself, not from a press: withdrawn once the need it was minted for is gone. */
  auto?: true
  /**
   * (0.5.2) What it was minted for: a new thread (`start`, R3/R4), or a new thread for a client still open after our
   * reply whose thread is long (`long`, R8); (0.5.4, C1) or the client's kickoff run in its own thread (`here`).
   */
  need?: 'start' | 'long' | 'here'
  /** (0.5.4) CHIP_GEN on a chip this version minted by itself. */
  gen?: number
  /** (0.5.4, C2/C3) The thread it is in, as the band names it (`threadTitleShort`), from that thread's title when it was minted. */
  place?: string
}
/** (0.7.72) A thread's claim to put up, and keep, a no-thread client's Start card (`claimCards`): which thread, since when, and until when. */
type CardClaim = { sid: string; at: number; until: number }
/** (0.7.72) The claims on record (`mm.cardClaims`), by client. */
export type CardClaims = Record<string, CardClaim>
/** (0.7.72) A chip that is a no-thread client's Start card the thread put up by itself, of this version's: the kind a claim guards. */
export const isCard = (c: Chip): boolean => Boolean(c.auto) && c.gen === CHIP_GEN && (c.need ?? 'start') === 'start'
/**
 * A link the bridge made by itself and the person has not acted on: its thread, how many syncs in a row
 * the feed has not listed it, and when the last of those was counted.
 */
export type Auto = Record<string, { sid: string; miss: number; at?: number; made?: number }>
/** What the app's record of a thread said when it was opened: its modified time then, and the session id if it gave one. */
export type Records = Record<string, { m: number; cli?: string }>
/**
 * The app's threads as one sync sees them. `complete` is false for an empty list (the app's list leaves the
 * calling thread out, so a person with one open thread gets none): this thread is then the whole list, and
 * ⛔ nothing may be dropped on its word.
 */
export type Listed = { threads: AppThread[]; complete: boolean }
/**
 * One pass over a feed. `listed` is false where the app's thread list could not be had. `unseen` holds the
 * linked or pinned threads the list left out and the app did not answer for: kept, and not acted on.
 * `stored`: no pass was made. A press's answer drawn from what the last sync stored, `live` holding at most
 * the row's own thread as the app answered for it by id (`storedPass`, S2).
 */
export type Pass = { last: Last; live: Map<string, AppThread>; pairs: Pairs; listed: boolean; unseen: ReadonlySet<string>; stored?: true }
/** Who ran a /mm command: the person, or anything else (the model through the tool, another session, a schedule, a plugin). */
export type By = 'person' | 'other'

export const chipKey = (c: Chip): string => `${c.threadId}\n${c.projectId}\n${c.taskId}\n${c.at}`

export const textOf = (r: Mcp) => (r.content ?? []).filter(c => c.type === 'text').map(c => c.text ?? '').join('\n')
export const short = (s: string, n = 200) => s.replace(/\s+/g, ' ').slice(0, n)
export const errorText = (err: unknown) => short(err instanceof Error ? err.message : String(err), 300)
/** The member's address as the feed gave it, kept to what an address is made of. */
export const memberText = (member: unknown) => (typeof member === 'string' ? member : '').replace(/[^A-Za-z0-9._%+@-]/g, '').slice(0, 120)
/** A thread name the bridge wrote itself: never anybody's original title. */
export const isOurTitle = (title: string) => /^(?:🔴|🟡|🟢|🔵|✓|🚧|📦|🔨|📐|🛑)\s/u.test(title)
/**
 * (0.7.20) A name of the bridge's when it is read as evidence of whose a thread is (`ownHere`): its marks, or an older
 * bridge's with a two-digit rank in front, as `clientInTitle` and `threadTitleShort` read them.
 */
export const OUR_NAME = /^(?:\d{2}\s+)?(?:🔴|🟡|🟢|🔵|✓|🚧|📦|🔨|📐|🛑)\s/u

// ---------------------------------------------------------------- (0.5.5) a newer mod installed on this machine
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** How often a thread looks for a newer mod. */
export const VERSION_EVERY_MS = 5 * 60_000
/**
 * (0.7.19) A later mm-bridge has RUN on this machine when a thread running it reported its version (`mm.versions`) no
 * longer ago than this: a session behind it leaves the sync to it (`behindBy`). One only in the plugin cache, that no
 * thread runs yet, says to restart and stops nothing, so the sync never stops between an install and the first thread
 * that loads it.
 */
export const RAN_HERE_MS = 3_600_000
/**
 * (0.7.19) How often a running thread writes its own version again (`mm.versions`): well inside RAN_HERE_MS, so a thread
 * that runs a later bridge is always on record as running. (Until 0.7.18: once an hour, DAY_MS / 24.)
 */
export const VERSION_REPORT_MS = 30 * 60_000

// The desktop app's session tools (list, rename, pin) exist only in its Code tab. Elsewhere (a terminal
// session) the bridge still answers /mm, it just has no threads to pin or rename.
export async function desktopOnly<T>(work: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await work()
  } catch {
    return fallback
  }
}

/** A thread as the app answered it, kept to the fields the bridge uses; null for anything that is not an open thread. */
export function asThread(raw: unknown): AppThread | null {
  const t = raw as Partial<AppThread> | null | undefined
  if (!t || typeof t !== 'object' || typeof t.sessionId !== 'string' || !t.sessionId || t.isArchived) return null
  // the app's own link to the thread, kept only when it is exactly that thread's (threadLink)
  const link = threadLink(t as { sessionId: string; link?: unknown })
  return {
    sessionId: t.sessionId,
    title: typeof t.title === 'string' ? t.title : '',
    pinned: Boolean(t.pinned),
    isArchived: false,
    ...(typeof t.lastActivityAt === 'string' ? { lastActivityAt: t.lastActivityAt } : {}),
    ...(link ? { link } : {}),
    // (0.7.10) the folder the app says it runs in: where a client's new thread starts (`clientFolder`)
    ...(isFolder(t.cwd) ? { cwd: t.cwd } : {}),
    // (0.7.28) a scheduled task's run: never a client's thread
    ...(scheduledRun(t) ? { scheduled: true } : {}),
    // (0.7.44, Rob 2026-11-10: "we always want it to be parent threads") the thread that started it, and whether it was moved to
    // top level: kept only when well-formed (`isChildThread`)
    ...(typeof t.parentSessionId === 'string' && THREAD_ID.test(t.parentSessionId) ? { parentSessionId: t.parentSessionId } : {}),
    ...(typeof t.startedBy === 'string' && THREAD_ID.test(t.startedBy) ? { startedBy: t.startedBy } : {}),
    ...(typeof t.detached === 'boolean' ? { detached: t.detached } : {}),
    // (0.7.64) the app says it is in the middle of a turn: a message sent now waits for the turn to end
    ...((t as { isRunning?: unknown }).isRunning === true ? { running: true } : {}),
    // (0.7.117) the app holds a running process for it, and which: for the threads whose bridge stopped there (`stoppedPass`)
    ...((t as { live?: unknown }).live === true ? { live: true as const } : {}),
    ...(Number.isInteger((t as { pid?: unknown }).pid) && Number((t as { pid?: unknown }).pid) > 0 ? { pid: Number((t as { pid?: unknown }).pid) } : {}),
    // (0.7.168) a box in it waits for the person (`openBoxes`); `asks`: this thread's own row, read once already (`sessions`)
    ...((t as { state?: unknown }).state === 'needs_input' || t.asks === true ? { asks: true as const } : {}),
    // (0.7.90) a pull request of its that is not merged or closed, by the app's list: never archived by itself (`archivePass`)
    ...(rowPrOpen(t) ? { prOpen: true as const } : {}),
    // (0.7.90) its permission mode, where the app says (this thread's own): only a thread in bypass permissions archives
    ...(typeof (t as { permissionMode?: unknown }).permissionMode === 'string' ? { permissionMode: String((t as { permissionMode?: unknown }).permissionMode).slice(0, 40) } : {}),
  }
}

/** (0.7.28) Whether the app's answer for a thread says it is a scheduled task's run: `get_session` does, its list does not (measured 2026-11-06). */
export function scheduledRun(raw: unknown): boolean {
  const id = (raw as { scheduledTaskId?: unknown } | null | undefined)?.scheduledTaskId
  return typeof id === 'string' && id !== ''
}

/** (0.7.10) An absolute folder path on this computer, on one line: a Mac or Linux path, or a Windows drive path. */
export function isFolder(v: unknown): v is string {
  return typeof v === 'string' && v.length <= 1024 && !/[\r\n\0]/.test(v) && (/^\/./.test(v) || /^[A-Za-z]:[\\/]/.test(v))
}

/**
 * (0.7.6) A client's own archived thread the bridge asked the app to unarchive (`mm.revived`, by thread): for which
 * client, when, the newest time of each kind of thing the client had then (as `Unpinned` keeps them), and how it went
 * (`ok`: null while the app is asked). ⛔ It is not asked about again, whatever became of it, until something newer
 * than those arrives for the client: a refusal or an unanswered ask is not asked again on every sync (each one may put
 * a question to the person), and a thread the person archives again after it came back stays archived until then.
 */
export type Revived = { pid: string; at: number; mail: number; pkg: number; task: number; ok: boolean | null }

/** (0.7.6) The newest time of each kind of thing a client has: what "something newer arrived" is measured against. */
export const newestOf = (it: QueueItem): { mail: number; pkg: number; task: number } => ({ mail: Number(it.newest?.mail) || 0, pkg: Number(it.newest?.pkg) || 0, task: Number(it.newest?.task) || 0 })

/** (0.7.6) Whether a client's archived thread may be asked about now: never asked about for it, or something newer has arrived for the client since. */
export function mayRevive(was: Revived | undefined, it: QueueItem): boolean {
  if (!was || typeof was !== 'object' || was.pid !== it.projectId) return true
  const n = newestOf(it)
  return n.mail > (Number(was.mail) || 0) || n.pkg > (Number(was.pkg) || 0) || n.task > (Number(was.task) || 0)
}

/** Every project id a feed carries, uuids only: what an [mm-link] marker may name. */
export function feedProjects(feed: Feed): string[] {
  const ids = new Set<string>()
  const add = (id: unknown) => {
    if (isUuid(id) && ids.size < 500) ids.add(id)
  }
  for (const m of feed.mail ?? []) add(m.project_id)
  for (const d of feed.drafts ?? []) add(d.project_id)
  // (fix round 1, F5) `start_now` too
  for (const k of [feed.tickets?.overdue, feed.tickets?.due_today, feed.tickets?.due_soon, feed.tickets?.start_now]) for (const t of k ?? []) add(t.project_id)
  // (0.7.18, A) and the viewer's undated client tickets (`tickets.undated`): on 11-03 `/mm link <id>` answered "No client
  // named ... is in your feed" for Black-Peak and Ground Crew Systems, listed by those alone, because the ids were looked up
  // here while the lists (`buildLists`) and the names (`feedClients`) read `tickets.undated` since 0.7.4
  for (const t of feed.tickets?.undated ?? []) add(t?.project_id)
  for (const t of Array.isArray(feed.threads) ? feed.threads : []) add(t?.project_id)
  // (0.5.28, internal asks) the project of each of the caller's asks: a thread that opens with its kickoff links to it
  for (const a of Array.isArray(feed.asks) ? feed.asks : []) add(a?.project_id)
  // (0.7.3, internal queue) the internal-ops project when the viewer has a queue there: its kickoff's marker links too
  const home = queueHome(feed)
  if (home) add(home.projectId)
  // (0.7.67) the founder's own private projects: their kickoff's marker links, and so does `/mm link <id>`
  for (const p of ownerPrivateProjects(feed)) add(p.projectId)
  return [...ids]
}

/** The feed's `threads` rows that are usable: a uuid project and a session id the worklog hook could have sent. */
export function feedThreadsOf(feed: Feed): FeedThread[] {
  const rows = (Array.isArray(feed.threads) ? feed.threads : []).filter(t => t && isUuid(t.project_id) && typeof t.session_id === 'string' && SESSION_ID.test(t.session_id))
  // ⛔ (0.7.140) a full read's `sole` proves nothing: every row's is taken out (`withSoleKnown`)
  return withSoleKnown(rows, feed.threads_full)
}

/** (0.5.17) A feed read that failed. `retryable`: OW answered 5xx, or the call got no answer at all. */
export class FeedReadError extends Error {
  // (0.7.173) a plain field: Node, which runs this file as it is on a server (server-news.ts), takes no `readonly` parameter
  readonly retryable: boolean
  constructor(message: string, retryable: boolean) {
    super(message)
    this.retryable = retryable
  }
}

/** (0.7.141) Where the last feed's `tickets.scope_stops` rows are kept, for a feed that leaves the key out (`keepStops`). */
export const STOPS_KEY = 'mm.scopestops'

/** Keeps the newest `max` entries of a record the store holds (insertion order). */
export function capped<T>(record: Record<string, T>, max = REMEMBER_MAX): Record<string, T> {
  const keys = Object.keys(record)
  for (const k of keys.slice(0, Math.max(0, keys.length - max))) delete record[k]
  return record
}

export const sameValue = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b)
/** A copy of what a pass read, to tell later what the pass itself changed. */
export const copyOf = <T,>(v: T): T => JSON.parse(JSON.stringify(v ?? null)) ?? v

/**
 * What a pass changed in a map, entry by entry, made on the store's fresh copy (`patchStore`): `before` is
 * the map as the pass read it, `after` as the pass left it. An entry the pass did not change is left as the
 * store has it now, and so is one another session changed since the pass read it: a sync never takes back a
 * link, a pin or a record written while it ran (it sees it on its next pass). Answers whether it changed
 * anything. `only` makes just the entries it set (`set`) or just the ones it removed (`delete`): a record
 * another depends on is written before it and removed after it (F2).
 */
export function applyChanges<V>(fresh: Record<string, V>, before: Readonly<Record<string, V>>, after: Readonly<Record<string, V>>, only?: 'set' | 'delete'): boolean {
  let changed = false
  for (const k of new Set([...Object.keys(before), ...Object.keys(after)])) {
    const had = Object.hasOwn(before, k) ? before[k] : undefined
    const has = Object.hasOwn(after, k) ? after[k] : undefined
    if (sameValue(had, has)) continue
    if ((only === 'set' && has === undefined) || (only === 'delete' && has !== undefined)) continue
    const now = Object.hasOwn(fresh, k) ? fresh[k] : undefined
    if (!sameValue(now, had)) continue
    if (has === undefined) delete fresh[k]
    else fresh[k] = has as V
    changed = true
  }
  return changed
}

/**
 * (0.5.9, review of 54a0437d, L2) `applyChanges` for the links, where ⛔ a thread is one client's: a client this pass
 * links to a thread that another client holds in the store's fresh copy (another session linked it while this pass
 * ran) keeps what the store has for it.
 */
export function applyLinkChanges(fresh: Record<string, string>, before: Readonly<Record<string, string>>, after: Readonly<Record<string, string>>): boolean {
  const prior = { ...fresh }
  applyChanges(fresh, before, after)
  for (const [pid, sid] of Object.entries(fresh)) {
    if (prior[pid] === sid) continue
    if (!Object.entries(fresh).some(([other, held]) => other !== pid && held === sid)) continue
    if (prior[pid] === undefined) delete fresh[pid]
    else fresh[pid] = prior[pid] as string
  }
  return !sameValue(fresh, prior)
}

/** The same for a list of thread ids: what the pass took off it comes off, what it added goes on, the rest is the store's. */
export function applyListChanges(fresh: string[], before: readonly string[], after: readonly string[]): boolean {
  const off = before.filter(x => !after.includes(x))
  const on = after.filter(x => !before.includes(x) && !fresh.includes(x))
  const kept = fresh.filter(x => !off.includes(x))
  if (kept.length === fresh.length && !on.length) return false
  fresh.splice(0, fresh.length, ...kept, ...on)
  return true
}

/** 1 to 3 seconds, spread by the thread's own id: a dozen threads that start together do not check again together. */
export function settleMs(id: string): number {
  return 1_000 + (idHash(id) % 2_001)
}

/** An id as 32 bits: FNV-1a, then mixed, so ids that differ in one character land far apart. */
function idHash(id: string): number {
  let h = 0x811c9dc5
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 0
  return (h ^ (h >>> 16)) >>> 0
}

/**
 * (0.7.83) A thread's own fraction of a millisecond, 1 to 4095 parts of 4096 by its id, added to a time it writes as a claim
 * (`capNotice`): read back, the time says whose claim it is, with the store's value still a time. Exact for any time before
 * 2039 (below 2^41 ms a double holds 2^-12 ms). Two threads that share a fraction both act, as before 0.7.83.
 */
export const claimMark = (id: string): number => (1 + (idHash(id) % 4_095)) / 4_096

/**
 * ⛔ (0.7.140) When OW's session read first came back full on Rob's computer: shortly after 22:00Z on 2026-12-15 (its 14 days
 * held 996 rows at 22:00Z and 1,019 at 22:30Z). A thread put on record as shared (`mm.shared`) at or after SHARED_REPAIR_FROM,
 * a few hours earlier to be safe (a read within a handful of rows of the limit since 17:30Z), may be there only because of that
 * read. Measured with `closeout_claude_sessions` on 12-15, half-hour steps.
 */
export const SHARED_REPAIR_FROM = Date.parse('2026-12-15T12:00:00Z')
/**
 * (0.7.140) And the end of that window: 14 days on, the feed's own reach. A computer that installs this version later keeps every
 * thread put on record after it, since the feed no longer lists the threads of the window to put them back.
 */
export const SHARED_REPAIR_TO = SHARED_REPAIR_FROM + 14 * 86_400_000
/** (0.7.140) The store key that says `repairShared` has run on this computer: run once. */
export const SHARED_REPAIR_KEY = 'mm.sharedRepair1'

/** (0.5.23) One of the app's record files on disk: where it is, its folder (one per Claude profile), when it last changed. */
export type RecordFile = { path: string; dir: string; mtimeMs: number }

/**
 * (0.5.23) What the app's own record of one thread says: whether it is archived, and the folder it is in. From each
 * file ONLY the thread id (it must be this thread's) and `isArchived` are taken; a file of another shape (the app keeps
 * other files beside its records) is not a record. Undefined when no record says, or the files the sync may open are
 * spent.
 * (0.7.11) And, for a client's thread in another Claude profile, three more: whether it is pinned there (`isStarred`,
 * the app's word for a sidebar pin), and the Claude Code session and folder it runs in (`cliSessionId`, `cwd`), which
 * name its transcript on this computer for the thread that carries the client on here (`transcriptPath`). Nothing else
 * in a record is read, and none of it leaves this computer.
 */
// (0.7.44, Rob 2026-11-10: "if it looks like I finished what I was working on there, you can unpin them") And `finished`: whether
// its work is finished by the record's own status fields (`recordLooksFinished`), computed as it is read; the fields themselves
// are never kept.
// (0.7.44) `dir`: only a file in that folder of records (one profile's) is read.
// (0.7.90) `openPr` and `mergedPr`: what its record says of its pull requests (`recordPrs`), each kept only when true; `focused`,
// when the person last brought it on screen (`lastFocusedAt`).
export type RecordSaid = { archived: boolean; dir: string; starred?: boolean; cli?: string; cwd?: string; finished: boolean; openPr?: true; mergedPr?: true; focused?: number }

/**
 * (0.5.23) Where a thread is that the app could not find from here, by the app's own records on this computer:
 *   away      its record says it is open, in another profile's folder than this thread's own (or this thread's own
 *             record cannot be read): the thread is there, in the profile the person is not using now
 *   here      its record says it is open, in this thread's own folder: the app here would have found it
 *   archived  its record says it is archived
 *   none      no record of it changed in RECORD_MAX_AGE_MS, or no records at all on this computer
 *   unknown   the files this sync may open (RECORDS_PER_SYNC) are spent
 */
export type RecordSays = 'away' | 'here' | 'archived' | 'none' | 'unknown'

/**
 * (0.7.20) What `namedBeyond` last learnt of a thread the bridge named, past the app's list here (`mm.namedHere`, by
 * thread): when its record was written then (`m`, by the listing) and the client its name named (`c`, as `nameKey` keys a
 * name; '' for a name that is not the bridge's, a thread archived, or one the app here has no such thread for). The app
 * writes a thread's record whenever its name changes, so while `m` is the same the name is too: the thread is not asked
 * for again, unless its name named a client that is missing a thread here now.
 */
export type NamedSeen = { m: number; c: string }
/** (0.7.20) The most threads `mm.namedHere` keeps. */
export const NAMED_SEEN_MAX = 1000

/** (0.7.11) The most clients `mm.activity` keeps. */
export const ACTIVITY_MAX = 500

/**
 * (0.7.73) The You section's rows for the rows `Needs you now` listed: each client's own item (what is needed, by when, why), its pin from
 * the report, what our reply left open (R8), and the thread a press opens: the row's own, never a title look-alike's. Late first, then by
 * deadline (you.ts). ⛔ Pure: no store call, no app call.
 */
export function youOfListed(listed: readonly Row[], byPid: ReadonlyMap<string, QueueItem>, pins: Readonly<Record<string, RowPin>> | undefined, now: number): MmYouRow[] {
  const items: QueueItem[] = []
  const stillOpen: Record<string, readonly string[]> = {}
  const targets: Record<string, string> = {}
  for (const r of listed) {
    const it = byPid.get(r.projectId)
    if (!it) continue
    items.push(it)
    if (isStillOpenRow(r)) stillOpen[r.projectId] = r.stillOpen as string[]
    if (typeof r.target === 'string' && THREAD_ID.test(r.target) && !/looks like this client/.test(r.reason ?? '')) targets[r.projectId] = r.target
  }
  return youRows(items, now, { ...(pins ? { pins } : {}), stillOpen, targets })
}

/**
 * A client's recommendation as the last sync stored it, with the thread it named: what a press acts on (S2).
 * Undefined when there is none, or it has a shape no version wrote. (A sync by an older version stored the
 * state under `action`.)
 */
export function storedRec(last: Last | null, projectId: string): Recommendation | undefined {
  const was = last?.recs?.[projectId] as (Partial<Recommendation> & { action?: unknown }) | undefined
  const state = was?.state ?? was?.action
  if (!was || (state !== 'update' && state !== 'start' && state !== 'current') || typeof was.reason !== 'string') return undefined
  const t = was.target as { sid?: unknown; title?: unknown; suggested?: unknown } | null | undefined
  const target = t && typeof t === 'object' && typeof t.sid === 'string' && t.sid && typeof t.title === 'string' ? { sid: t.sid, title: t.title, suggested: t.suggested === true } : undefined
  const fresh = was.state !== undefined ? was.fresh === true : state === 'start' && !target
  const archived = state === 'start' && typeof was.archived === 'string' && THREAD_ID.test(was.archived) ? was.archived : undefined
  // (0.7.11) a quiet client's start: no Start
  const dormant = state === 'start' && !archived && was.dormant === true
  // (0.7.177) the client's thread on the person's server, as the sync marked it
  const server = readMark(was.server)
  return { state, reason: was.reason, ...(target ? { target } : {}), ...(fresh ? { fresh: true as const } : {}), ...(was.away === true ? { away: true as const } : {}), ...(archived ? { archived } : {}), ...(dormant ? { dormant: true as const } : {}), ...(server ? { server } : {}) }
}

/**
 * The package a client's pickup view reads, or null: the one that is the viewer's to work, or (for the founder) the one that
 * waits for his OK. (0.7.24) A client listed by follow-up steps that wait for a go alone: their follow-ups-only package,
 * whose page lists every step in full (read, never picked up, by drawing it). (0.7.39) And with client messages that package already covers.
 */
export function pickupOf(it: QueueItem): string | null {
  const packageId = it.packageId ?? (it.kind === 'ok' ? ((it.open ?? null)?.id ?? null) : null) ?? (goOnly(it) || goWithMail(it) ? (goOf(it)?.packageId ?? null) : null)
  return packageId && isUuid(packageId) ? packageId : null
}

export const INBOUND_KEPT = 50

// ---------------------------------------------------------------- (0.7.120) signed presses (send-path hardening H4)
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** How long after a person's session starts its press key is made and offered to OW: after the first tick, never in its way. */
export const PRESS_KEY_AFTER_MS = 20_000
/**
 * The longest a prompt that could be a go waits for the thread to be read before it enters (an in-memory read, done in moments):
 * past it the prompt goes in, and no page press is made for it. Words that can be no go never wait (press.ts `goShaped`).
 */
export const PAGE_GO_READ_MS = 750
/** The newest messages read for a typed go: the page and every tag after it are near the end. */
export const PAGE_GO_MESSAGES = 200
/** At most this many of OW's pages read to find the package a printed page's tag stands for. */
export const PAGE_GO_READS = 3

/** (0.7.120) A typed go's package as the thread printed it: its tag, whether its go only closes it, and the package ids its tool calls named. */
export type PageGoSeen = { h12: string; closeOnly: boolean; ids: string[] }

/** (0.7.40) The first sentence of a ready answer, as the send gate parses it (`CARD_READY` in send-gate.js). */
export const CARD_READY_HEAD = /^card ready: Package ([0-9a-f]{12})\./
/** (0.7.48) A reply that names a package's tag: the only reply rows the `AssistantMessage` hook reads anything for. */
export const PACKAGE_TAG = /Package [0-9a-f]{12}/

/** (0.7.40) The package id a `card <package id>` command asks about, read as `runCommand` and `cardCommand` read it; null for any other command. */
export function cardAskOf(args: unknown): string | null {
  if (typeof args !== 'string') return null
  const [verb, ...rest] = args.trim().split(/\s+/).filter(Boolean)
  if (verb !== 'card') return null
  const packageId = rest.join(' ').trim().toLowerCase()
  return isUuid(packageId) ? packageId : null
}

/** (0.7.40) What a tool row's output says, as text: the plugin's own `{ result }` string, or content blocks however the row stores them. */
export function rowText(out: unknown, depth = 0): string {
  if (typeof out === 'string') return out
  if (depth > 3 || !out || typeof out !== 'object') return ''
  if (Array.isArray(out)) return out.map(b => (typeof b === 'string' ? b : b && typeof b === 'object' && typeof (b as { text?: unknown }).text === 'string' ? (b as { text: string }).text : '')).join('\n')
  const o = out as Record<string, unknown>
  if (typeof o.result === 'string') return o.result
  if (Array.isArray(o.content)) return rowText(o.content, depth + 1)
  if (typeof o.text === 'string') return o.text
  if (o.result && typeof o.result === 'object') return rowText(o.result, depth + 1)
  return ''
}

/** (0.7.40) The lines a ready row draws in place of the card, word for word. */
export const ROW_REPLACED = (label: string, now: string): string => `Package ${label} was replaced by Package ${now}. Read and sign the newer card below.`
/**
 * (0.7.42) The same, where the thread has drawn no card of the newer version yet (its own last `mm card` answered for an older one):
 * the package was revised since, and the side pane has drawn it again (`freshenPackage`). Rob, 2026-11-09: "If a reply package is
 * updated by a thread after it's already been created, it should be displayed inside the thread for clicking and sending."
 */
export const ROW_REPLACED_PANE = (label: string, now: string): string =>
  `Package ${label} was replaced by Package ${now}. The newer card is in the side pane, and your thread draws it here once it checks it.`
export const ROW_AGAIN = (label: string): string => `Shown again below. Package ${label}.`
export const ROW_GONE = 'This card is not held here right now. Open this client in the side pane, or ask your thread to show the package again.'
/**
 * (0.7.41) The row of a package the last sync lists nowhere any more: sent, closed or handed on. Before 0.7.41 the row said
 * ROW_GONE, which asks the person to open the package again (Rob, 2026-11-09: "make it disappear from the side panel once it's
 * sent, whether you send it in the side panel or from the chat").
 */
export const ROW_LEFT = (label: string): string => `Package ${label} is no longer waiting: the last sync lists nothing of it for you to send.`

export const ROW_FAILURES_MAX = 200

export const ROWS_MAX = 500
/** (0.7.40) What a call's row drew: the card, or a line in its place. (0.7.48) `below`: the line saying the card is drawn under the thread's line. */
export type RowKind = 'card' | 'line' | 'below'

/**
 * (0.7.40) What a `ToolResult` under the live card draws in place of the model's answer (Rob, 2026-11-09: "Maybe the thread should just
 * detect when something didn't render properly and should know to express that. There needs to be some fail-safe here"). It is the
 * result's own drawing, so it still shows when the app refuses the card's own tree.
 */
export const RESULT_HINT = `If any part of the card above doesn't show, say "print the page" and your thread prints the whole package as text.`

/**
 * (0.7.48) The card at its whole height (Rob, 2026-11-11, after Package 0509148e1cb8: "when these reply packages show up in the thread, I
 * shouldn't have to scroll up and down. The window I'm looking at: the reply package end should be the height of the reply package.").
 * Read in the desktop app (5.1231.0, `withEngineToolRow`): a call's row, and the answer under it, draw a plugin's tree inside the app's
 * own frame of `max-height: 70vh; overflow-y: auto`, so a card taller than 70% of the window scrolls inside it. No prop of the tree
 * reaches that frame and the engine has no call to size it. A reply's own text row (`epitaxyEngineAssistantText`) has no frame at all.
 * So the card is drawn under the thread's own line after the live call: the first reply row that names the call's tag (`Package <12>`,
 * which the ready answer has the thread end its line with) takes it, and grows to the card's height. Until such a line is drawn the
 * call's row draws the card as it always did; once one is, the call's row says where it went (ROW_BELOW) and the line under that call
 * keeps the fail-safe (RESULT_HINT_BELOW).
 */
export const ROW_BELOW = (label: string): string => `The card for Package ${label} is drawn in full below, under your thread's line.`
export const RESULT_HINT_BELOW = `If any part of the card below doesn't show, say "print the page" and your thread prints the whole package as text.`

/** (0.7.48) Keep a row map to ROWS_MAX, the oldest dropped first. */
export function trimRows<V>(map: Map<string, V>): void {
  for (const old of [...map.keys()].slice(0, Math.max(0, map.size - ROWS_MAX))) map.delete(old)
}

/**
 * (0.7.40) What the thread is told when the live ready row could not be drawn (Rob, 2026-11-09: "There needs to be some fail-safe here"):
 * framed as the bridge's, never the person's words. It changes no record, no note and no prompt box.
 */
export const DRAW_FAILED = (label: string): string =>
  `[Massmarket bridge] The card for Package ${label} could not be drawn in this thread. Print the whole page now, as client-reply-prep §9.3 says for a card that is not ready.`

/**
 * (0.7.75) What this thread's card owes the screen, kept in the plugin's store by the thread's session id, so that a new process of the
 * thread, or this one after a reload of the bridge's code, has it too: `asked`, the live `mm card` call (`askedOf` keeps it in `$.state`,
 * which outlives a reload of the code but never the process); `line`, the reply row that took its card; `told`, the tags the thread was
 * told of. Spotlight Dentistry thread, 2026-11-19, from the app's log (ET): `mm card` answered ready at 11:08:31 AM; the app reloaded the
 * plugins at 11:10, 11:17 and 11:23, which emptied this module (the owed check, the line, the tags told), and evicted the process at
 * 11:23:45, which emptied the state too. Rob opened the thread at 1:01 PM. A new process drew it with no live call on record: the call's
 * row drew one dim line, no line took a card, nothing was owed and no note came. He saw one line, no package and no button. The session id
 * is the transcript's, the same in every process of a thread: that thread's one transcript file was written from 11:00 AM to 1:25 PM.
 */
export type CardShown = { asked: MmCardAsked; line?: string; told: string[] }
/** (0.7.75) The threads whose record is kept, the oldest dropped first; and the tags told kept on each, the newest. */
export const CARD_SHOWN_MAX = 200
export const TAGS_TOLD_MAX = 30

/** (0.7.75) A record as the store holds it, or null for anything else: none, another shape, a damaged file. */
export function readShown(v: unknown): CardShown | null {
  const r = v && typeof v === 'object' ? (v as Partial<CardShown>) : null
  const a = r?.asked
  if (!r || !a || typeof a !== 'object' || typeof a.packageId !== 'string' || typeof a.toolUseId !== 'string' || !a.toolUseId) return null
  if (typeof a.at !== 'number' || !/^[0-9a-f]{12}$/.test(String(a.label))) return null
  return {
    asked: { packageId: a.packageId, label: a.label, toolUseId: a.toolUseId, at: a.at },
    ...(typeof r.line === 'string' && r.line ? { line: r.line } : {}),
    told: Array.isArray(r.told) ? r.told.filter((t): t is string => typeof t === 'string' && /^[0-9a-f]{12}$/.test(t)).slice(-TAGS_TOLD_MAX) : [],
  }
}

/**
 * (0.7.48) The card is seen, or the page is printed (Builds thread, 2026-11-11, from a client's thread: `mm card` answered `card ready`
 * at about 4:55 and 5:10 PM ET, "and Rob saw no card at all, so he was asked for a go on text he had not seen"; "A thread must never be told
 * 'Do not print the page' while nothing is on screen."). The answer comes before the thread's line, so it cannot wait for the line's draw.
 * So the line is checked after it: once the turn that got the ready answer ends (`owe`), the line under it must have taken the card
 * (`lineOfCall`) within SHOWN_WAIT_MS of a surface drawing the thread. ⛔ The call's own row does not count: the app can fold it out of
 * sight and report no error (that thread logged no draw failure in bridge-notices.log). A surface has drawn the thread once its band or one of
 * its reply rows has been drawn since the answer (`noteThreadDrawn`); one that draws it and finds no card under the line tells the thread
 * (CARD_NOT_SHOWN), which prints the page. A thread nobody has on screen is checked again when one draws it. Framed as the bridge's,
 * never the person's; it changes no record, no note and no prompt box.
 */
export const CARD_NOT_SHOWN = (label: string): string =>
  `[Massmarket bridge] The card for Package ${label} is not drawn under your line in this thread. Print the whole page now, as client-reply-prep §9.3 says for a card that is not ready.`
/** (0.7.48) How long after the thread is drawn the line has to have taken the card. */
export const SHOWN_WAIT_MS = 6_000
/**
 * (0.7.48) The ready answer whose card is still to be seen under the thread's line, from when it answered (`since`). One at a time.
 * (0.7.75) `earlier`: a ready answer an earlier process of the thread gave (or this one, before a reload of the code), owed again here once
 * a surface draws the thread (`owedFromEarlier`): `from`, when it was owed here, and `held`, when this process first found its card drawable.
 */
export type Owed = { toolUseId: string; packageId: string; label: string; since: number; armed: boolean; earlier?: { from: number; held?: number } }

/**
 * (0.7.75) How long a card an earlier process owed has, from when it is owed here, to become drawable in this process: its client part read
 * and its card drawn again on this computer (about 4 s, after the pickup read). Past it with no card, the thread is told (CARD_NOT_SHOWN).
 */
export const EARLIER_WAIT_MS = 30_000

/**
 * (0.7.79) Where a reply that names the live call's tag was written, as the transcript holds it: after the call (it may take the
 * call's card), at or before it (an older reply of the same tag: it never takes a newer call's card), not in the transcript yet
 * (`pending`: still streaming; drawn again at the turn's end), or the transcript could not say (`unread`: the 0.7.48 rule stands).
 *
 * Agency Acquisition thread, 2026-11-18 (Package 8840c9137e2e, asked at 12:04 PM ET and again at 4:02 PM ET): the app shut the
 * thread's process down at 12:34 PM after 30 minutes idle, and the process that answered the 4:02 call had never drawn the 12:04
 * line, so nothing bound that line to the 12:04 call (`callOfLine` lives in the process). The 12:04 line ends with the same
 * `Package 8840c9137e2e.` as the 4:03 one, and the app draws a transcript top down, so the 12:04 line was bound to the 4:02 call and
 * took its card, four hours up the thread; the 4:03 line found the card taken and drew none. The check then counted the card as
 * shown (`lineOfCall`) and told nothing. Rob saw no card and had to ask for the page twice.
 */
export type LineWritten = 'after' | 'before' | 'pending' | 'unread'

/** (0.7.79) Text as compared with the transcript's: runs of white space as one space, trimmed. */
export const flat = (text: string): string => text.replace(/\s+/g, ' ').trim()

/**
 * (0.7.94) A desktop reply row's id: `msg_<id>-t<n>`, the n-th text block of the model's message `msg_<id>` (as the bridge's own record of
 * the rows that took a card holds them, 2026-11-30). The transcript Claude Code writes holds that id on each of the message's lines.
 */
export const ROW_OF_MESSAGE = /^(msg_[A-Za-z0-9]{1,128})-t\d{1,4}$/
/** (0.7.94) A row named by its transcript line's uuid, as the terminal names a reply row. */
export const ROW_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
/**
 * (0.7.94) How much of the transcript's end is read for the live call's line: the last 1 MiB, then the last 4 MiB (the most one `$.fs.read`
 * returns in Claude Code 2.1.331). Past that, the words decide.
 */
export const TAIL_READS = [1 << 20, 4 << 20]
/** (0.7.94) How many times, a second apart, a row the session holds after the call but the file does not yet is drawn again. */
export const LOOK_AGAIN_MAX = 5
export const LOOK_AGAIN_MS = 1_000

/** (0.7.94) One assistant line of a transcript file: its message's id, its own uuid, its text and the tool calls it makes. */
export type TranscriptLine = { message: string; uuid: string; text: string; toolUses: string[] }

/** (0.7.94) An assistant line of the main conversation as `rowPlace` reads it; null for any other line or one that does not parse. */
export function lineOf(line: string): TranscriptLine | null {
  try {
    const r = JSON.parse(line) as { type?: unknown; isSidechain?: unknown; uuid?: unknown; message?: { id?: unknown; content?: unknown } }
    if (r?.type !== 'assistant' || r.isSidechain === true) return null
    const content = Array.isArray(r.message?.content) ? (r.message.content as Array<{ type?: unknown; text?: unknown; id?: unknown }>) : []
    return {
      message: typeof r.message?.id === 'string' ? r.message.id : '',
      uuid: typeof r.uuid === 'string' ? r.uuid : '',
      text: content.map(b => (b?.type === 'text' && typeof b.text === 'string' ? b.text : '')).join(''),
      toolUses: content.flatMap(b => (b?.type === 'tool_use' && typeof b.id === 'string' ? [b.id] : [])),
    }
  } catch {
    return null
  }
}

/** (0.5.28, internal asks) The most ask pages one draw of a client part reads. */
export const ASK_PAGES_MAX = 5

/**
 * What a client's part shows, in a word: the thread's note and its part are drawn again only when this changes.
 * (0.5.28, internal asks) With the viewer's open asks: which, and whether each has a reply drafted (its page shows the
 * draft). A client with none has the word it always had. (0.7.3, internal queue) With the viewer's internal queue: its
 * total and each listed ticket, in rank order, with its tier and reason.
 */
export function partSig(it: QueueItem): string {
  const o = it.open ?? null
  const base = o
    ? `open:${o.id}:${o.state}:${it.coversThrough ?? ''}:${o.unsent}:${o.newer}:${it.messages}:${it.tasks}`
    : it.packageId ? `pkg:${it.packageId}:${it.coversThrough}` : `q:${it.messages}:${it.tasks}:${it.dueAt}`
  const asks = openAsks(it)
  const withAsks = asks.length ? `${base}:asks:${asks.map(a => `${a.id}/${a.hasDraft ? 1 : 0}`).join(',')}` : base
  const queued = queuedOf(it)
  // (0.7.56, newest first) and each ticket's words of activity, and the tickets under the Older toggle
  const older = newestFirst(it) ? `:older:${olderTotal(it)}:${olderOf(it).map(q => `${q?.id}/${q?.when}/${q?.reason}`).join(',')}` : ''
  const withQueue = queued.length ? `${withAsks}:queue:${queueTotal(it)}:${queued.map(q => `${q?.id}/${q?.tier}/${q?.reason}${q?.when === undefined ? '' : `/${q.when}`}`).join(',')}${older}` : withAsks
  // (0.7.4) the tickets that owe an ETA, (0.7.15) the tickets to give an owner, and (for the founder) his teammates' late ones
  const eta = etaAsksOf(it)
  const owners = assignAsksOf(it)
  const mates = matesOf(it)
  return `${withQueue}${eta.length ? `:eta:${eta.map(a => `${a?.id}/${a?.neededBy}`).join(',')}` : ''}${owners.length ? `:owner:${owners.map(a => `${a?.id}/${a?.assignBy}`).join(',')}` : ''}${mates.length ? `:mates:${mates.map(m => `${m?.id}/${m?.lateSince}`).join(',')}` : ''}`
}

/** (0.7.5) The list in a sentence, counted as the pane's header counts them: (0.7.81) the clients that should be pinned (`needsYouSet`). */
export function listSaid(last: Last): string {
  const n = needsYouSet(last.items, last.rowPins, Number.isFinite(last.at) ? last.at : Date.now()).size
  return n ? `${n} client${n === 1 ? '' : 's'} need you; ${last.pinned} thread${last.pinned === 1 ? '' : 's'} pinned. The list is in the side pane.` : 'Nothing needs you right now.'
}

/** (0.7.180) The most clients a typed /mm lists in words; past it, `And n more.` */
export const LIST_TEXT_MAX = 30
/**
 * (0.7.180, Rob 2026-12-27: "im still not seeing bridge on mac in any server threads in the app") The list itself, in words, for a thread the
 * app draws no pane in: one that runs on another computer, a server's included (Claude Code issue 99217). The pane's own rows, in its order:
 * the client, what is needed, by when; then its Coming up line. ⛔ No pins: they are the computer's own, or the server's, never this thread's.
 */
export function listText(last: Last, queue: Pick<MmQueue, 'you' | 'comingUp'> | null | undefined): string {
  const rows = Array.isArray(queue?.you) ? queue.you : []
  if (!rows.length) return listSaid(last)
  const lines = rows.slice(0, LIST_TEXT_MAX).map((r, i) => `${i + 1}. ${r.client}: ${r.ask}${r.when ? ` (${r.when})` : ''}`)
  if (rows.length > LIST_TEXT_MAX) lines.push(`And ${rows.length - LIST_TEXT_MAX} more.`)
  const coming = queue?.comingUp ? `\n\n${queue.comingUp}` : ''
  return `${rows.length} client${rows.length === 1 ? ' needs' : 's need'} you now:\n\n${lines.join('\n')}${coming}`
}

/** (0.7.28) What /mm and the mm tool answer for a hook that ran out of its time. */
const NOT_IN_TIME = 'The bridge did not finish that in time. /mm status says how its last sync went.'
/** (0.7.33) The answer to a /mm that ran out of its time, by what it asked: `mm card` answers in one of its two forms, always. */
export function notInTime(args: unknown): string {
  return /^\s*card(?:\s|$)/.test(String(args ?? '')) ? cardNotReady('the card could not be checked') : NOT_IN_TIME
}

/**
 * (0.7.33) The words the signature box puts in the prompt box, as the person sends them. (0.7.96) `Close package <12>` for a package whose
 * go only closes it. (0.7.133) `Proceed with plan <12>` for a plan run's scope review.
 */
export const SIGNED_GO = /^(?:(?:Send|Close) package|Proceed with plan) [0-9a-f]{12}$/
/** (0.7.33) How many seconds `mm card` waits for the pane to draw a card it just set: a pane that is shown draws at once. */
export const CARD_DRAW_WAIT_S = 3
/**
 * (0.7.40) The card is drawn in this thread and in the side pane. (0.7.48) In the thread, under the one line the thread prints now, which
 * names the tag: that reply row grows to the card's height, where the call's own row scrolls inside 70% of the window (ROW_BELOW). ⛔ Its
 * first sentence is the one the send gate parses.
 */
export function cardReady(label: string, media = ''): string {
  return `card ready: Package ${label}. The whole package is checked and drawn in this thread, under the one line you print now, and in the side pane. ${mediaThen(media, `Do not print the page. Print one line saying the card is below, the go comes from its box, and they can say "print the page" if any of it doesn't show, ending "Package ${label}.", then wait for the person.`)}`
}
/** (0.7.36) Ready with the pane not on a screen: most pickups run with the thread in the background. Its first sentence is the one the send gate parses, as `cardReady`'s is. */
export function cardReadyOffScreen(label: string, media = ''): string {
  return `card ready: Package ${label}. The whole package is checked and drawn in this thread, under the one line you print now; the side pane draws it too when this thread is open on a screen. ${mediaThen(media, `Do not print the page. Print one line saying the card is below, the go comes from its box, and they can say "print the page" if they can't see it or any of it doesn't show, ending "Package ${label}.", then wait for the person.`)}`
}
/**
 * (0.7.122) An answer's instructions, after the sentence that opens what the client sent (media.ts `viewerSentence`, which ends
 * `then `) when a page of it was written: the same words, the first letter small. With none, the words as they were.
 */
function mediaThen(media: string, rest: string): string {
  return media ? `${media}${rest.charAt(0).toLowerCase()}${rest.slice(1)}` : rest
}
/** (0.7.69) The answer when the page's Findings say a lead sample the package promises is not built (`sampleNotBuilt`): not through `cardNotReady`, which says to print the page. */
export const CARD_SAMPLE_NOT_BUILT =
  'card not ready: a lead sample this package promises is not built yet. Build it first (client-reply-prep §9.2a step 2), then ask mm card again. Do not ask for the go on this package until then.'
export function cardNotReady(reason: string, media = ''): string {
  return `card not ready: ${reason}. ${mediaThen(media, 'Print the whole page.')}`
}

/**
 * (0.7.122) The answer with the sentence that opens what the client sent (`viewerSentence`), for exactly the three answers that carry
 * it: ready (`cardReady`, `cardReadyOffScreen`) and not ready with the page to print (`cardNotReady`). Any other answer, and one that
 * is not word for word one of those, is returned as it is. The first sentence, which the send gate and `CARD_READY_HEAD` read, never
 * changes.
 */
export function withViewer(answer: string, media: string): string {
  if (!media) return answer
  const ready = CARD_READY_HEAD.exec(answer)
  if (ready) {
    const label = ready[1] as string
    if (answer === cardReady(label)) return cardReady(label, media)
    if (answer === cardReadyOffScreen(label)) return cardReadyOffScreen(label, media)
    return answer
  }
  const notReady = /^card not ready: ([\s\S]*)\. Print the whole page\.$/.exec(answer)
  if (notReady && answer === cardNotReady(notReady[1] as string)) return cardNotReady(notReady[1] as string, media)
  return answer
}
/** (0.7.36) A tag is not an id, and there is nothing yet to print: the thread asks again with the whole id. */
export const CARD_WHOLE_ID = 'card not ready: give the whole package id, not the 8-character tag, and ask again.'

/** (0.7.122) How long OW's media route has to answer one document. */
export const MEDIA_FETCH_MS = 60_000

/** (0.7.42) Whether a card's version (the whole hash, or the 12-character tag its page named) is this hash. */
export const sameVersion = (current: string, sha: string): boolean => (current.length === 64 ? current === sha : current.length === 12 && sha.startsWith(current))

/** (0.7.41) The button on the band's waiting line: it opens the side pane at the client's part, as Drafts does. */
export const WAITING_OPEN = 'Open the side pane'

/** (0.7.41) The most threads `mm.told` keeps. */
export const TOLD_MAX = 200

/** (0.7.41) What the chat and the band say while a reply package of the client waits in the side pane. */
export const waitingLine = (client: string): string => `A reply package for ${shownText(cleanName(client), 60) || 'this client'} is waiting in the side pane. Open it there to read and sign it.`

/** (R9) A client of the last sync with no thread of any kind (an older version's record: Start with no thread to act on). */
export function isFresh(last: Last, projectId: string): boolean {
  const rec = last.recs?.[projectId] as (Partial<Recommendation> & { action?: unknown }) | undefined
  return rec?.state !== undefined ? rec.fresh === true : rec?.action === 'start' && !rec?.target
}

// ---------------------------------------------------------------- (0.5.19) Remote Control follows the pin
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.

/** (0.5.19) The most set_remote_control calls one pass makes: the rest wait for the next tick. */
export const RC_MAX_CALLS = 10
/** (0.5.19) A thread the app refused Remote Control for, or did not answer for, is not asked again for this long, unless it was used since. */
export const RC_WAIT_MS = 15 * 60_000
/** (0.5.19) A thread as the pass reads it: these fields of the app's answer and nothing else. (0.7.87) `running` (`isRunning`) and `title` too. */
export type RcThread = RcView & { title: string }

/** (0.7.87) The most get_session calls one pass makes for threads the app's list of 60 leaves out. */
export const RC_LOOKUPS = 10
/** (0.7.87) A thread looked up by id that gave the pass nothing to act on (gone, archived, not pinned and not on record) is not looked up again for this long, in this session. */
export const RC_LOOKUP_SKIP_MS = 60 * 60_000

/** (0.7.87) A move of a thread's activity this close to the bridge's own switch-off is read as that switch's (`rcCut`); any other move is real use. */
export const RC_CUT_SLACK_MS = 10_000
/** (0.7.87) A Windows reading of memory starts PowerShell, so it is reused for this long, in this session. */
export const WINDOWS_MEMORY_EVERY_MS = 5 * 60_000

/** (0.7.158) The system's own name, and one of its own files, for a computer whose environment or app reader does not give them. */
export const SYSTEM_NAME = ['uname', '-s']
export const PROC_CAT = { mem: ['cat', '/proc/meminfo'], load: ['cat', '/proc/loadavg'], cpu: ['cat', '/proc/cpuinfo'] } as const

/** (0.7.87) How long one reading of this computer's memory is given. */
export const MEM_READ_MS = 5_000
/** (0.7.91) A Mac's memory: the pages vm_stat counts, and the size (hw.memsize). By their full paths: the app's PATH may leave /usr/sbin out. */
export const MAC_VM_STAT = ['/usr/bin/vm_stat']
export const MAC_MEMSIZE = ['/usr/sbin/sysctl', '-n', 'hw.memsize']
/** (0.7.87) A Windows computer's memory: its size and what is free, in KB. */
export const WINDOWS_MEMORY = ['powershell', '-NoProfile', '-NonInteractive', '-Command', '$o = Get-CimInstance Win32_OperatingSystem; "$($o.TotalVisibleMemorySize) $($o.FreePhysicalMemory)"']

/**
 * ⛔ (0.7.104, Rob 2026-12-04: "it really does need to be based on each machine's memory, rule is Broken, and I expect that's what's
 * slowing the team down too") The app's own default for new threads, "Connect new sessions to Remote Control": `preferences.
 * ccRemoteControlDefaultEnabled` in its claude_desktop_config.json (true, false, or left out: the app then links no thread by itself).
 * On, every new thread starts with Remote Control, the app never unloads it, and no cap of the bridge's holds: measured 2026-12-04 on
 * Rob's Mac, 48 of 55 loaded threads had it and none was on the bridge's record, swap 12.4 of 14 GB, load average 85. It was turned
 * off there on 2026-10-20 and was on again by 12-04 (an app update or a profile switch), so it is read each time it is needed (the
 * You strip's minute, the poller's pass, /mm status: a file of tens of KB), on every computer, whatever /mm rc says: true, false,
 * or null when the file cannot be read or leaves it out.
 */
/**
 * (0.7.104) The app's key in claude_desktop_config.json. (0.7.132) The bridge no longer asks the app to change it (`set_setting`,
 * 0.7.104 to 0.7.131: `rcDefaultOff`); only the press under a red dot asks Claude to (RC_FIX_ASK).
 */
export const RC_DEFAULT_PREF = 'ccRemoteControlDefaultEnabled'

/**
 * (0.5.19) A thread from the app's answer, kept to what the pass reads. Null for an archived thread, one with no id,
 * or one whose answer does not say whether Remote Control is on (unknown is never off). The app leaves `pinned` out
 * for a thread it never recorded a pin for: not pinned.
 */
export function rcThread(raw: unknown): RcThread | null {
  const t = raw as { sessionId?: unknown; pinned?: unknown; remoteControlActive?: unknown; lastActivityAt?: unknown; isArchived?: unknown; isRunning?: unknown; title?: unknown; state?: unknown } | null | undefined
  if (!t || typeof t !== 'object' || typeof t.sessionId !== 'string' || !SESSION_ID.test(t.sessionId) || t.isArchived) return null
  if (typeof t.remoteControlActive !== 'boolean') return null
  return {
    sid: t.sessionId,
    pinned: t.pinned === true,
    on: t.remoteControlActive,
    activity: typeof t.lastActivityAt === 'string' ? t.lastActivityAt : '',
    running: t.isRunning === true,
    title: typeof t.title === 'string' ? t.title : '',
    // (0.7.156) the app's own mark on its row: an approval or a question waits for the person in it
    ...(t.state === 'needs_input' ? { asks: true } : {}),
  }
}

/** (0.7.92) The reason in the app's words: the quoted part of `... was not turned on: "<reason>" ...` where there is one, else the words themselves. */
function rcReason(text: string): string {
  const quoted = /\bwas not turned (?:on|off):\s*"([^"]+)"/i.exec(text)
  return short(quoted ? quoted[1] : text, 160)
}

/** (0.7.87) Why a call was not done, in the app's own words where it gave some: what `mm.rcwait` keeps for /mm status. */
export function rcWhy(answer: { ok: true; value: unknown } | { ok: false } | null, err?: unknown): string {
  if (err !== undefined) return rcReason(String((err as Error)?.message ?? err).replace(/^ccd_session_mgmt\.set_remote_control:\s*/, '')) || 'refused'
  if (!answer || !answer.ok) return `no answer in ${APP_WAIT_MS / 1000} seconds`
  // (0.7.132) the box's words: the why /mm status shows for them (`rcBoxWhy`)
  if (typeof answer.value === 'string') return rcBoxWhy(answer.value) ?? (rcReason(answer.value) || 'refused')
  const state = answer.value && typeof answer.value === 'object' ? (answer.value as { remoteControlState?: unknown }).remoteControlState : undefined
  return `the app answered ${typeof state === 'string' ? short(state, 40) : 'something else'}`
}

// ---------------------------------------------------------------- (0.7.136) how many threads work at once on this computer
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.136) A Mac's memory pressure level, 5-minute load and cores, in one sysctl by name: a name the system lacks prints no line (exit 1), the rest still print. */
export const MAC_LOAD = ['/usr/sbin/sysctl', 'kern.memorystatus_vm_pressure_level', 'vm.loadavg', 'hw.ncpu']
/** (0.7.136) The app's list of running threads (`mm.working`) is read again when it is older than this. */
export const WORKING_FRESH_MS = 90_000
/** (0.7.136) And written again, the same, once it is this old: its time says which sends came after it (`comingNow`). */
export const WORKING_REWRITE_MS = 60_000

/** (0.7.136) The app's threads mid-turn, as a list of it last said (`mm.working`), and when. */
export type Working = { at: number; sids: string[]; live?: number }
export function workingOf(v: unknown): Working | null {
  const o = v as Partial<Working> | null | undefined
  if (!o || typeof o !== 'object' || typeof o.at !== 'number' || !Array.isArray(o.sids)) return null
  return { at: o.at, sids: o.sids.filter((s): s is string => typeof s === 'string'), ...(Number.isInteger(o.live) ? { live: o.live } : {}) }
}

/** (0.7.136) The updates claimed and not run out (`mm.updating`): each its thread, or a mark of its own for a claim from before 0.7.136. `except`: the caller's own claim. */
export function claimMarks(claims: Readonly<Record<string, UpdateClaim>>, now: number, except?: string): string[] {
  const out: string[] = []
  for (const [k, c] of Object.entries(claims)) {
    if (k === except || !c || typeof c !== 'object' || !(Number(c.until) > now)) continue
    out.push(typeof c.sid === 'string' && THREAD_ID.test(c.sid) ? c.sid : `claim:${k}`)
  }
  return out
}

/**
 * (0.7.136) The room the bridge has now: the number in force, what works, what it set going, and how many more it may start or wake.
 * (0.7.137) `founder`: the founder's computer, which has no cap below macOS's critical memory level (`capFor`).
 */
export type Room = { held: CapHeld; cap: number; working: string[]; coming: string[]; sent: string[]; room: number; founder: boolean }

/** (0.7.136) How many count against the cap now: the threads working and what the bridge set going, each once. */
export const roomBusy = (r: Room): number => new Set([...r.working, ...r.coming]).size

// ---------------------------------------------------------------- (0.7.119) the "Prepare the switch" sweep, (0.7.126) the card first
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.121) A client's thread, by the store: linked to a client, or pinned for one; an internal project's pin or link is no client's. */
export function clientThread(sid: string, links: Record<string, string>, pins: Record<string, Pin>): boolean {
  const pin = pins[sid]
  const linkedTo = Object.entries(links).some(([pid, linked]) => linked === sid && !INTERNAL_PROJECTS.has(pid))
  return linkedTo || Boolean(pin && pin.internal !== true && isUuid(pin.projectId) && !INTERNAL_PROJECTS.has(pin.projectId))
}

/** (0.7.126) A card's id for its record, when the app gave one. */
export const upId = (taskId: string): Partial<SwitchPrepRec> => (taskId ? { taskId } : {})

// ---------------------------------------------------------------- (0.7.71) alerts: a new pin notifies, a pin or a package sounds
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.71) What `/mm alerts on` and `/mm alerts off` answer. */
export const ALERTS_ON_SAID = 'Alerts are on on this computer: a thread newly pinned for you raises one notification and a quiet sound, and a reply package of yours landing plays the sound. A thread pinned only to prep a booked call (🔵) raises neither.'
export const ALERTS_OFF_SAID = 'Alerts are off on this computer: no notification and no sound. Pins and packages still show in the sidebar and the pane.'

/**
 * The sync's lease (`mm.lease`): the session that runs the sync (`owner`, its Claude Code session id) and until when.
 * (0.7.19) `version`: the mm-bridge that session runs. Up to 0.7.18 a lease carried none.
 */
export type Lease = { owner: string; until: number; version?: string }

/**
 * The clients a typed name could mean. One whose short name or full name it is exactly, if there is one;
 * otherwise every client whose name contains it. More than one is a question for the person, never a guess.
 */
export function clientsNamed<T extends KnownClient>(name: string, items: readonly T[]): T[] {
  const q = cleanName(name).toLowerCase()
  if (!q) return []
  const exact = items.filter(i => nameMatch(q, i) === 'exact')
  return exact.length ? exact : items.filter(i => nameMatch(q, i) === 'contains')
}

/** How a typed name (cleaned, lower case) meets a client's: its short name or full name `exact`ly, or one of them `contains` it. */
function nameMatch(q: string, i: KnownClient): 'exact' | 'contains' | undefined {
  const short = i.client.replace(/…$/, '').toLowerCase()
  const full = i.projectName.toLowerCase()
  if (short === q || full === q) return 'exact'
  return short.includes(q) || full.includes(q) ? 'contains' : undefined
}

// What the person typed is echoed cleaned, like any other text that did not come from this file.
export const noClient = (name: string) => `No client matching "${cleanName(name)}" needs you right now. /mm shows who does.`
/** /mm link's answer when nothing anywhere in the feed is that client: not a name, not an id. */
export const noFeedClient = (name: string) => `No client named "${cleanName(name)}" is in your feed. /mm link takes a client's name or project id.`

/**
 * A project id as the person may type it: the whole uuid, or its first 8 characters; also as a sentence
 * names one, `client 1a08666a`, or after a name, `Acme (1a08666a)` (severalClients).
 */
const ID_TYPED = /^(?:client\s+|.*\(\s*)?([0-9a-f]{8}(?:-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})?)\s*\)?$/

/**
 * The clients `/mm link <x>` could mean (Rob, 2026-10-13: a client with nothing waiting could not be
 * linked), among every client the pane's three lists hold and every client the feed names (its mail,
 * reply packages and tickets), together. The first of these that finds any:
 *   1. the clients whose short name or full name it is exactly
 *   2. the clients whose name contains it
 *   3. a project id: the whole uuid, or its first 8 characters when only one project the feed carries
 *      starts with them (the feed's `threads` included, which carry an id and no name)
 * ⛔ Never a guess (review of 79cbc596, F3: "Acme" linked "Acme Legal Group" on the list though the feed
 * named a client "Acme"). More than one at a stage is a question for the person; so is an exact name off
 * the lists beside a client on them whose name contains it: both come back, and the caller asks.
 * A client known only by its id comes back with no name: the caller names it (`nameOfId`).
 */
export function linkable(arg: string, listed: readonly QueueItem[], feed: Feed): KnownClient[] {
  const named = feedClients(feed)
  /** Every client either knows, each once: the lists' own item for a client on them. */
  const pool: KnownClient[] = [...listed, ...named.filter(n => !listed.some(l => l.projectId === n.projectId))]
  const q = cleanName(arg).toLowerCase()
  if (q) {
    const exact = pool.filter(i => nameMatch(q, i) === 'exact')
    if (exact.length) {
      const onLists = exact.some(e => listed.some(l => l.projectId === e.projectId))
      return onLists ? exact : [...exact, ...listed.filter(i => nameMatch(q, i) === 'contains')]
    }
    const contains = pool.filter(i => nameMatch(q, i) === 'contains')
    if (contains.length) return contains
  }
  const typed = ID_TYPED.exec(arg.trim().toLowerCase())?.[1]
  if (!typed) return []
  const ids = feedProjects(feed).filter(id => (typed.length === 8 ? id.startsWith(typed) : id === typed))
  // (one known only by its id is told apart from another by the whole id, should a sentence list both)
  return ids.map(id => listed.find(i => i.projectId === id) ?? named.find(n => n.projectId === id) ?? { projectId: id, projectName: id, client: '' })
}

export function severalClients(name: string, found: readonly KnownClient[]): string {
  const short = found.map(i => i.client)
  const full = found.map(i => i.projectName)
  const distinct = (names: readonly string[]) => new Set(names).size === names.length
  // two clients with the same short name are told apart by their full names; with the same full name too, by
  // the first 8 characters of their project ids, which /mm link takes (L4)
  const names = distinct(short) ? short : distinct(full) ? full : found.map(i => `${i.projectName} (${i.projectId.slice(0, 8)})`)
  return `More than one client matches "${cleanName(name)}": ${names.join(', ')}. Type more of the name.`
}

/**
 * The name of the client a thread is linked to, for a sentence: from the queue, else from the thread's pin
 * record, else from the name the bridge itself gave the thread. '' when none of those has it.
 */
export function ownerName(projectId: string, items: readonly QueueItem[], pin: Pin | undefined, title: string | undefined): string {
  const inQueue = items.find(i => i.projectId === projectId)?.client
  if (inQueue) return inQueue
  if (pin?.projectId === projectId && cleanName(pin.client)) return cleanName(pin.client)
  // (in today's shape of that name, or the one before it)
  return title && isOurTitle(title) ? cleanName(clientInTitle(title)) : ''
}

// ---------------------------------------------------------------- what a button or a command does
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** 0.5.1's title for a chip that opens a new thread for a client. (A stale package a teammate has is worded as one a teammate holds: M2.) */
export function startTitle(it: QueueItem): string {
  return chipTitle(startWhat(it))
}

/**
 * 0.5.1's words for what a client's chip is for, uncut: `<client>: review the reply drafts` and the like. (0.5.28,
 * internal asks) A client listed by the viewer's internal asks alone: `<client>: reply to the internal ask`. (0.7.3) The
 * internal-ops item listed by the viewer's internal queue alone: `<client>: work the internal queue`. (0.7.4) Listed by
 * tickets that owe an ETA alone: `<client>: give your ETA`; a teammate's own internal tasks: `<client>: work the internal
 * task`, never a reply. (0.7.15) Listed by tickets to give an owner alone: `<client>: assign an owner`. (0.7.24) Listed by
 * follow-up steps that wait for a go alone: `<client>: give the go on the follow-ups` (a teammate's: `check on the follow-ups`).
 */
function startWhat(it: QueueItem): string {
  return `${it.client}: ${it.noReply === true ? (noReplyNow(it) ? NO_REPLY_WHAT : 'read what they sent since') : paceOnly(it) ? `work the quoted hours (${paceWord(it)})` : goOnly(it) || goWithMail(it) ? (goMine(it) ? 'give the go on the follow-ups' : 'check on the follow-ups') : it.kind === 'ok' ? 'needs your OK' : it.open && withHolder(it.open) ? `reply drafts are with ${it.open.by}` : it.kind === 'ready' ? 'review the reply drafts' : it.kind === 'ask' ? 'reply to the internal ask' : etaOnly(it) ? 'give your ETA' : assignOnly(it) ? 'assign an owner' : it.kind === 'queue' ? 'work the internal queue' : it.internal === true && it.messages === 0 ? 'work the internal task' : 'reply to the client'}`
}

/** 0.5.1's line under that title. */
export function startTldr(it: QueueItem, now: number): string {
  return `${it.client} needs you: ${needsLine(it, now)}. Start this to open a thread for that client with the drafts or the messages waiting.`
}

/**
 * (0.5.4, C1: Rob, 10-14, "yes chips") The chip a client's own thread mints, titled with the action it recommends,
 * verbatim: `Do it here: <what>` (the client's kickoff, run in this thread with the app's Do it here). Cut to 60
 * characters. Its line ends with `Recommended: Do it here.` (0.5.11: no `Start a fresh thread` chip from a thread's
 * length any more: Claude Code compacts a long thread.)
 */
function hereTitle(it: QueueItem): string {
  return chipTitle(`Do it here: ${startWhat(it)}`)
}
function hereTldr(it: QueueItem, now: number): string {
  return `${it.client} needs you: ${needsLine(it, now)}. Recommended: Do it here.`
}

/** One chip to mint: for which client and need, what it carries, and in which thread. */
export type MintSpec = { it: QueueItem; signature: string; need: 'start' | 'long' | 'here'; auto: boolean; title: string; tldr: string; prompt: string; me: string; now: number; place?: string | undefined }
export type Minted = { made: true } | { made: false; why: 'no-answer' } | { made: false; why: 'refused' | 'no-tool'; text: string }

// ---------------------------------------------------------------- (0.7.141) the bridge starts a missing client thread itself
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.141) The switch, per computer: on unless the person typed /mm autostart off. */
export const START_MISSING_KEY = 'mm.startMissing'
/** (0.7.141) The starts the bridge made itself, by project id: one try per client and item. */
export const AUTO_STARTS_KEY = 'mm.autoStarts'
/** (0.7.141) After a start the app refused, failed or did not answer: no start on this computer until then, cards only. */
export const AUTO_START_PAUSE_KEY = 'mm.autoStartPause'
export const AUTO_START_PAUSE_MS = 6 * 3_600_000
/** (0.7.141) The most threads one tick starts: the rest are tried on the next tick (no card meanwhile). */
export const AUTO_STARTS_PER_TICK = 2
/** (0.7.141) How long a start stays on record. */
export const AUTO_START_KEEP_MS = 7 * DAY_MS

/** (0.7.141) One start the bridge made itself: when, for which item (`sig`, its signature's hash), from which thread, and how it went. */
export type AutoStart = { at: number; sig: string; by: string; ok: boolean; sid?: string; why?: string; /** (0.7.155) Tries that started nothing, for this item. */ n?: number }
/**
 * ⛔ (0.7.155, Rob 2026-12-22: "the chips should automatically start, if possible, with the chip being presented as a fallback for every
 * missing thread") How many times a start that made no thread is tried for one item: once each time the pause it set runs out
 * (AUTO_START_PAUSE_MS). Until 0.7.154 one refusal left that client a card for good.
 */
export const AUTO_START_TRIES = 3

/**
 * ⛔ (0.7.153) The app's one answer to `dismiss_task` that means the card is gone and nothing was started from it: "Task task_… withdrawn —
 * the chip is no longer shown to the user." (Claude.app 19.46022.0). Its other answers (no longer pending, being started right now, already
 * left the queue, expired, "Not withdrawn", no pending task) never match, and neither would new words for this one: the card then stays.
 */
export const CARD_TAKEN_BACK = /^\s*Task \S+ withdrawn\b/

export function autoStartsOf(v: unknown): Record<string, AutoStart> {
  const out: Record<string, AutoStart> = {}
  if (!v || typeof v !== 'object' || Array.isArray(v)) return out
  for (const [pid, r] of Object.entries(v as Record<string, Partial<AutoStart> | null>)) {
    if (!isUuid(pid) || !r || typeof r !== 'object' || typeof r.at !== 'number' || typeof r.sig !== 'string' || typeof r.ok !== 'boolean') continue
    out[pid] = { at: r.at, sig: r.sig, by: typeof r.by === 'string' ? r.by : '', ok: r.ok, ...(typeof r.sid === 'string' ? { sid: r.sid } : {}), ...(typeof r.why === 'string' ? { why: r.why } : {}), ...(typeof r.n === 'number' && r.n > 0 ? { n: r.n } : {}) }
  }
  return out
}

/** (0.7.141) The person's computers OW saw lately, as last read (`computersSeen`): `{ at, member, n }`, n null when not known. */
export const COMPUTERS_KEY = 'mm.computers'
/** (0.7.141) How long one read of OW's setup reports stands; a read with no answer, COMPUTERS_RETRY_MS. */
export const COMPUTERS_READ_MS = 30 * 60_000
export const COMPUTERS_RETRY_MS = 5 * 60_000
/** (0.7.141) OW's 4-day rule (onboarding-wizard PR 1242, `IDLE_MACHINE_AFTER_MS`): a computer with no report in 96 hours is idle. */
const COMPUTER_IDLE_MS = 96 * 3_600_000

/**
 * ⛔ (0.7.141) How many computers `member` used in the last 4 days, from OW's setup reports (`GET /setup-report`: one row for each
 * computer the hook reported from), or null when the answer is not one. A server (platform linux: mm-hel1) does not count: its
 * bridge is a satellite (0.7.142) that never starts or links a thread, and a thread there that the person started from their computer
 * is in that computer's list. Rows OW marks idle, and rows with no report in COMPUTER_IDLE_MS, do not count (the same answer before
 * and after OW's PR 1242). Another member's rows never count. Pure.
 */
export function computersIn(body: unknown, member: string, now: number): number | null {
  if (!body || typeof body !== 'object') return null
  const rows = (body as { machines?: unknown }).machines
  if (!Array.isArray(rows)) return null
  const ids = new Set<string>()
  for (const r of rows) {
    if (!r || typeof r !== 'object') continue
    const m = r as Record<string, unknown>
    if (typeof m.member_email === 'string' && m.member_email.trim().toLowerCase() !== member) continue
    // (0.7.148) a server by §2's rule: role server, or no role on linux (`serverRow`)
    if (m.idle === true || serverRow(m)) continue
    const at = Date.parse(String(m.received_at ?? m.reported_at ?? ''))
    if (!Number.isFinite(at) || now - at >= COMPUTER_IDLE_MS) continue
    ids.add(String(m.machine_id ?? ''))
  }
  return ids.size
}

/** (0.7.141) What became of the bridge's own start for one need: a thread started, one still starting, or the card as before. */
export type AutoStarted = 'started' | 'starting' | 'card'

/** (0.7.100) The task id in the app's answer to a card: what withdraws it, and what its "started" note names. '' when none. */
export const taskIdIn = (answer: string): string => /\btask_id:\s*(task_[A-Za-z0-9]{1,40})/.exec(answer)?.[1] ?? /\b(task_[0-9a-f]{6,40})\b/.exec(answer)?.[1] ?? ''

// ---------------------------------------------------------------- (0.7.100) the switch routine's start cards, all at once
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.100) A card `mm cards` put up (`mm.cardsUp`, by `cardKey`): so a second call for the same entry puts up no second card. */
export type CardUp = { taskId: string; title: string; at: number; by: string; pin?: boolean; client?: string }
export const CARDS_UP_KEY = 'mm.cardsUp'
/** (0.7.100) How long a card on record keeps a second call for the same entry from putting it up again (a switch's day). */
export const CARDS_KEEP_MS = 12 * 3_600_000
export const CARDS_USAGE = 'Give the full path of the cards file: mm cards <file>. Each entry: {"title", "prompt", "brief" (optional), "pin" (true for a lane you pin), "client" (a project id, optional)}.'

/** (0.7.100) One card on record, by the thread that put it up, its title and its whole prompt. */
export const cardKey = (me: string, title: string, prompt: string): string => sigHash(`${me}\n${title}\n${prompt}`)

// ---------------------------------------------------------------- (0.5.7) starting a thread with start_session
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** The engine's word for a call to a tool the app does not give this session. */
export const noTool = (err: unknown): boolean => /no connected MCP tool/i.test(errorText(err))

// ---------------------------------------------------------------- (0.5.7) the automatic switch; (0.5.24) no thread starts by itself
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/**
 * A line the band shows in every thread for NOTE_SHOW_MS (`bandNote`). (0.5.24) No thread is started by itself any
 * more, and `mm.autostarts`, the record of those starts, is no longer written.
 */
export type BandNote = { text: string; at: number; key: string }

/**
 * ⛔ (0.7.101, the speed pass, 2026-12-03) How `mm.noted` keeps the client part each thread was last told about. It held every
 * signature in full, with no cap: 383 threads and 290 KB on Rob's Mac, one entry 28.6 KB, in a store every open thread re-reads in
 * full about 190 times a minute. A signature longer than NOTED_SIG_MAX is kept as `h:` and its hash (`sigHash`); a short one (a
 * package's) is kept as it is. Only ever compared for equality (`notedSame`), so an entry an older version wrote in full still
 * matches, and is rewritten as its hash at the next write. The map is capped at REMEMBER_MAX threads, newest kept.
 */
export const NOTED_SIG_MAX = 200
export const notedForm = (sig: string): string => (sig.length > NOTED_SIG_MAX ? `h:${sigHash(sig)}` : sig)
export const notedSame = (kept: string | undefined, sig: string): boolean => kept !== undefined && (kept === sig || kept === notedForm(sig))

/** (0.5.7) A short, stable name for a signature (FNV-1a, 32 bits): what the log says a kickoff or an update carried. */
export function sigHash(s: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h.toString(16).padStart(8, '0')
}

// ---------------------------------------------------------------- (0.5.11) client threads the bridge updates by itself
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/**
 * (0.5.11, Rob 10-15: "I think we should start updating threads automatically") An update sent by itself, on record
 * (`mm.autoupdates`, every session's, the last day's): for which client and what it carried (`sig`, a short hash of
 * the signature, as `mm.autostarts` names it), into which thread (`sid`), by which thread, from which sync (`from`,
 * that sync's time), and whether it went (`ok`: null while it is being sent). ⛔ One on record for a client, a
 * signature and a thread is never sent again, whatever became of it: a send the thread did not take waits for
 * something new for the client.
 * (0.7.99) `exempt`: the keys past the hour's and the day's caps the update carried (`capExemptKeys`), used by it whether it
 * went or not: none of them lets another update past the caps.
 */
export type AutoUpdate = { at: number; pid: string; client: string; sig: string; sid: string; by: string; ok: boolean | null; reason: string; from?: number; exempt?: string[] }

/**
 * (0.5.11) A session's claim on an update it is about to send (`mm.updating`): whose, until when, and (F1) from which sync. (0.7.136)
 * `sid`, the thread it goes into: the cap on threads at once counts it as working from the claim on (`claimMarks`).
 */
export type UpdateClaim = { owner?: string; until?: number; from?: number; sid?: string }

/**
 * (0.5.11, review of PR #15, F1) The updates that count toward the caps: each one on record that went or is being sent,
 * and each unexpired claim (`mm.updating`) not on record yet, counted from when it was claimed (its lease's start) and
 * from the sync it was chosen from. `except`: the caller's own claim. A burst of claims made before any is on record
 * counts in full, so ten clients due at once are never ten sends.
 */
export function countedUpdates(tries: readonly AutoUpdate[], claims: Readonly<Record<string, UpdateClaim>>, now: number, except?: string): Array<{ at: number; from: number | undefined }> {
  const out = tries.filter(t => t.ok !== false).map(t => ({ at: Number(t.at), from: t.from }))
  for (const [k, c] of Object.entries(claims)) {
    if (k === except || !c || typeof c !== 'object' || !(Number(c.until) > now)) continue
    const since = Number(c.until) - UPDATING_MS
    // a claim whose send is on record already is counted there
    if (tries.some(t => `${t.pid}\n${t.sig}` === k && t.by === c.owner && Number(t.at) >= since)) continue
    out.push({ at: since, from: c.from })
  }
  return out
}

/**
 * (0.5.11) The cap one more update would pass, or null: AUTO_UPDATES_PER_HOUR in the last hour, AUTO_UPDATES_PER_DAY in
 * the last day, or (review of PR #15, F1) AUTO_UPDATES_PER_SYNC from the sync it was chosen from (`from`).
 * ⛔ (0.7.99) `past`: the update carries an arrival not used yet (`capExemptKeys`), so only AUTO_UPDATES_PER_SYNC holds it.
 */
export function capOf(counted: ReadonlyArray<{ at: number; from: number | undefined }>, now: number, from: number, past = false): 'hour' | 'day' | 'sync' | null {
  if (!past && counted.filter(t => now - t.at < 3_600_000).length >= AUTO_UPDATES_PER_HOUR) return 'hour'
  if (!past && counted.filter(t => now - t.at < DAY_MS).length >= AUTO_UPDATES_PER_DAY) return 'day'
  if (counted.filter(t => t.from === from).length >= AUTO_UPDATES_PER_SYNC) return 'sync'
  return null
}

/**
 * ⛔ (0.7.99, John David Kabel 2026-12-01: his reply package 805e8c3f landed at 18:58Z, after this computer's 40th update by itself
 * that day, and his thread was never given it nor named in the notice log: the day's cap held it, and the pass stopped at the first
 * capped client) What lets one update by itself go past the hour's and the day's caps, never past AUTO_UPDATES_PER_SYNC: an arrival
 * for the client, each used once. The keys, for client `pid` and its linked thread `sid`:
 *   <pid>\npkg:<id>        a reply package ready for the person whose id the thread was never given (`newPackageFor`)
 *   <pid>\npin:<sig>@<at>  the client is on Needs you (`needsYouSet`), and its newest new pin on this computer (the alerts' record
 *                          on the sync, `Alerted.pins`: the bridge pinned its thread for something new, alerts.ts) came after the
 *                          thread was last given anything (`mm.sent`)
 * less every one used already (`used`, `mm.capExempt`, or on an update on record, `AutoUpdate.exempt`). An update past the caps
 * still counts toward them, and everything else that holds an update back still does (the thread in use, not due yet, a claim).
 */
export function capExemptKeys(
  it: QueueItem,
  sid: string,
  given: Sent | undefined,
  o: { needs: ReadonlySet<string>; pins: Readonly<Record<string, { sig: string; at: number }>>; used: Readonly<Record<string, number>>; tries: readonly AutoUpdate[] },
): string[] {
  const pid = it.projectId
  const keys: string[] = []
  const pkg = newPackageFor(it, given, sid)
  if (pkg) keys.push(`${pid}\npkg:${pkg}`)
  const pin = Object.hasOwn(o.pins, pid) ? o.pins[pid] : undefined
  if (pin && o.needs.has(pid) && !(given && given.sid === sid && Number(given.at) >= pin.at)) keys.push(`${pid}\npin:${pin.sig}@${pin.at}`)
  return keys.filter(k => !exemptUsed(k, o.used, o.tries))
}

/** (0.7.99) Whether a key past the caps is used: on record in `mm.capExempt`, or carried by an update on record. */
export const exemptUsed = (k: string, used: Readonly<Record<string, number>>, tries: readonly AutoUpdate[]): boolean =>
  Object.hasOwn(used, k) || tries.some(t => Array.isArray(t.exempt) && t.exempt.includes(k))

/** (0.7.99) The keys past the caps an update carried, in words, for its record and the notice log. */
export function exemptWords(keys: readonly string[]): string {
  const words = keys.map(k => {
    const what = k.slice(k.indexOf('\n') + 1)
    return what.startsWith('pkg:') ? `reply package ${what.slice(4, 12)} is new to the thread` : 'newly pinned for you'
  })
  return [...new Set(words)].join(' and ')
}

/** (0.5.11) Whether one is on record for this client, signature and thread. */
export const triedHere = (list: readonly AutoUpdate[], pid: string, sig: string, sid: string): boolean => list.some(t => t.pid === pid && t.sig === sig && t.sid === sid)

/** (0.5.11, review of PR #15, F3) What this bridge has seen of a client, when it is what the client has now (`signature`). */
export const seenOf = (seen: Readonly<Record<string, FirstSeen>>, pid: string, signature: string): FirstSeen | undefined => {
  const s = seen[pid]
  return s && typeof s === 'object' && s.sig === sigHash(signature) ? s : undefined
}

/**
 * (0.7.14) What an update sent by itself is on record as (`mm.autoupdates`, `mm.updating`): the short hash of what it
 * carried, and for the follow-up that asks a thread for prep (`prepDue`), the same with `+prep`: it carries what the
 * thread was given already, and is a send of its own, once.
 */
export const autoSig = (signature: string, prep: boolean): string => `${sigHash(signature)}${prep ? '+prep' : ''}`

/**
 * (0.7.78) This thread's note of its own model activity, for another thread's card for a fresh one (`freshNote`): at the
 * start of each of its turns (the turn's calls keep its cache warm) and at the end (the context its last call re-read,
 * and the cache life its writes named). Kept for the newest COST_KEEP threads.
 */
export const COST_KEEP = 300

// ---------------------------------------------------------------- (0.7.44) client threads are top-level threads
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.44) How long a thread asked to detach itself waits before it is asked again, while the app still shows it a child. Real days. */
const DETACH_AGAIN_MS = 7 * DAY_MS
/** (0.7.44) The most housekeeping notes one sync sends (`topLevelPass`), items 6 and 7 together: the rest wait for the next sync. */
export const TOP_LEVEL_PER_SYNC = 3

/** (0.7.44) Whether a thread may be asked to detach itself now: never asked, or asked DETACH_AGAIN_MS ago or more. */
export const mayAskDetach = (asked: Readonly<Record<string, number>>, sid: string, now: number): boolean => {
  const at = Number(asked && typeof asked === 'object' ? asked[sid] : undefined)
  return !Number.isFinite(at) || now - at >= DETACH_AGAIN_MS
}

// ---------------------------------------------------------------- (0.7.108) a thread the person placed under a parent stays there
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.108) How often one bridge session looks through the app's transcripts for the refusal (`userPlacedNow`), at most. */
export const PLACED_SEARCH_MS = 6 * 3_600_000
/** (0.7.108) The most hits one search asks the app for: one per thread, and only threads refused a detach have one. */
export const PLACED_SEARCH_LIMIT = 100

// ---------------------------------------------------------------- (0.7.90) finished children of a pinned thread are archived
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.90) How long a child must have been quiet in the app before it is archived: the 10 minutes an update by itself waits for. */
export const ARCHIVE_IDLE_MS = AUTO_IDLE_MS
/** (0.7.90) The most threads one sync archives: the rest wait for the next sync. */
export const ARCHIVE_PER_SYNC = 5
/**
 * ⛔ (0.7.90) How many of the app's threads the pass asks for: all of them. The sync's own list holds the 60 most recent, a
 * finished child is often older, and archiving a thread archives its idle side sessions with it (they share its folder), so every
 * open thread under one must be seen first. An answer this long may be cut short: nothing is archived on it.
 */
export const ARCHIVE_LIST = 5_000
/** (0.7.90) How often the pass lists them, at most: every third sync (Rob's computer has some 1,400 open threads). */
export const ARCHIVE_EVERY_MS = 15 * 60_000
/** (0.7.90) How far down from a pinned thread the pass looks: its children, theirs, and so on. */
export const ARCHIVE_DEPTH = 4
/** (0.7.90) How long a thread the app refused to archive waits before it is asked again: as a refused pin waits. */
export const ARCHIVE_AGAIN_MS = PIN_WAIT_MS
/** (0.7.90) The most threads `mm.archived` keeps. */
export const ARCHIVED_MAX = 500
/** (0.7.90) What the app shows beside the archive (only outside bypass permissions, where the bridge never asks). */
export const ARCHIVE_REASON = 'finished, under a pinned thread (mm-bridge)'

/**
 * (0.7.90) A thread the bridge asked the app to archive (`mm.archived`, by thread): when, under which pinned thread, and how it
 * went: `ok` true, archived; false, the app refused or the call failed (`why`, its words), asked again after ARCHIVE_AGAIN_MS;
 * null, no answer yet (written when one comes, however late). ⛔ A thread on record as archived (or still unanswered) that is open
 * again was brought back by the person: it is never archived by itself again.
 */
export type Archived = { at: number; parent: string; ok: boolean | null; why?: string }

/**
 * What a person's Start made in this thread (`startCard`): nothing, as the client's chip carrying this is here
 * already (`here`); a new one (`new`), with the chip it moved here from another thread (`moved`, the last of them);
 * or none, and why (`no`).
 */
export type StartCard = { made: 'here' } | { made: 'new'; moved?: Chip | undefined } | { made: 'no'; why: 'no-answer' | 'refused' | 'no-tool'; text: string }

/** (0.7.55) What a Start says on a shared login where none of the tracked work folders is the current member's. */
export const SHARED_NO_FOLDER =
  'Nothing was started: two people share this computer\'s login, and none of its work folders is marked (.mm-root.json "email") for the person whose tracker token the bridge holds now, so a new thread could land in someone else\'s folder. Open a thread in your own work folder first (that hands the bridge to you), then press Start again.'

/** (0.7.55) What a Start says on a shared login before the bridge has synced for the token it holds now (just after a handover). */
export const SHARED_NOT_SYNCED =
  'Nothing was started: two people share this computer\'s login, and the bridge has not yet read the list for the person whose tracker token it holds now. Try again in a minute.'

/** (0.7.55) What a Start says on a shared login when the card would open in this thread's folder, which is not the current member's. */
export const SHARED_NOT_HERE =
  'Nothing was started: two people share this computer\'s login, and a card started here opens in this thread\'s folder, which is not a work folder of the person whose tracker token the bridge holds now. Press Start from a thread in your own work folder.'

/** (0.7.10) Whether `dir` is `root` or a folder inside it (a trailing separator, and case on Windows, aside). */
export function inFolder(dir: string, root: string): boolean {
  const win = /^[A-Za-z]:/.test(root)
  const norm = (p: string) => (win ? p.replace(/\//g, '\\').toLowerCase() : p).replace(/[\\/]+$/, '')
  const d = norm(dir)
  const r = norm(root)
  return d === r || d.startsWith(`${r}${win ? '\\' : '/'}`)
}

// ---------------------------------------------------------------- (0.5.12) Start all
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/**
 * (0.5.12, Rob 10-15: no clicks at all) The clients on the person's own Needs-you list that need a new thread now, as
 * the stored sync has them, soonest due first: the row's one action is Start (`rowButtons`, as the pane draws it) and
 * the client has no linked thread. Start all is for clients with no thread of their own. ((0.7.6) A linked thread's row
 * never says Start for its age any more, and a client whose own thread is archived gets it back before it is counted
 * here; a client whose linked thread is in another Claude profile still is.) (0.7.10) One whose own thread stays archived
 * has Restore thread, not Start, and is never counted here. One whose kickoff is pending still is (the button stays until
 * its thread exists): `kickoffs` holds it back (`pendingKickoffs`). (0.7.177) One whose thread is on the person's server, on this
 * profile, is not: its recommendation is `current` (server-home.ts `here`). One there on another account, or on a server that has
 * gone quiet, is.
 */
export function needingThreads(last: Last, links: Readonly<Record<string, string>>, now: number): QueueItem[] {
  if (!Array.isArray(last.items)) return []
  return last.items
    .filter(it => {
      const rec = storedRec(last, it.projectId)
      // (0.5.23) a client whose linked thread is in another Claude profile has no thread here: as before, when the sync dropped that link
      // (0.7.11) never a quiet client (`dormant`): its row has no Start
      if (!rec || rec.state !== 'start' || rec.dormant || !isUuid(it.projectId) || (links[it.projectId] !== undefined && rec.away !== true)) return false
      // (0.7.13) a client whose thread is in another Claude profile is missing here only when it needs the person now
      // (`pinsNow`): an undated one keeps its thread there and its row's own Start
      if (rec.away === true && !pinsFor(it, now)) return false
      return rowButtons(rowFor(it, rec, now, { needsYou: true }))[0] === 'start'
    })
    .sort(byDue)
}

/**
 * (0.5.25) A kickoff the mm tool handed Claude: the thread that opens with exactly this prompt was started from it, and
 * takes the client from the thread it had then (`had`), as a thread started from a chip or a card did (`linkFromMarker`).
 */
export type Handed = { projectId: string; signature: string; prompt: string; threadId: string; at: number; had?: string }

export function validHanded(stored: unknown, now: number): Handed[] {
  if (!Array.isArray(stored)) return []
  return (stored as Array<Partial<Handed> | null>).filter(
    (k): k is Handed => Boolean(k) && typeof k === 'object' && isUuid(k?.projectId) && typeof k?.signature === 'string' && typeof k?.prompt === 'string' && typeof k?.threadId === 'string' && typeof k?.at === 'number' && now - k.at <= HANDED_KEEP_MS && (k.had === undefined || typeof k.had === 'string'),
  )
}

/** One chip a thread mints by itself: for a client, a need, and what it carries. `place`: the thread it is in, as the band names it. */
export type Need = {
  it: QueueItem
  signature: string
  need: 'start' | 'here'
  title: string
  tldr: string
  prompt: string
  place?: string | undefined
  /** (0.5.7) For whom: a client with no thread (C3), or its kickoff run in its own thread. (0.5.11: never a new thread for a thread's length.) */
  kind: 'nothread' | 'here'
  /**
   * (0.5.23) For a client with no linked thread: its row's reason, as the sync gave it (`no thread yet`; until 0.7.6 also
   * `last thread is from Oct 2` for an old thread the person unlinked): what its card, put up by itself, logs as its reason (0.5.24).
   */
  why?: string
  /**
   * (0.7.177) For a client with no thread here that has one on the person's server the sync could not count (`other`, `unchecked`):
   * its card and its thread's first message say so once (devices.ts `withCardLine`), so no second copy starts unawares.
   */
  server?: ServerMark
  /** (0.7.184) For a client with no thread: the person's new threads open on their server, so this one is left to it (work-on.ts). */
  toServer?: true
}

/** (0.5.4) What one thread knows, from the store, to decide which chips are its own to hold. */
type ChipWorld = {
  me: string
  links: Readonly<Record<string, string>>
  titles: Readonly<Record<string, string>>
  claims: Readonly<Record<string, ClaimedHere>>
  sent: Readonly<Record<string, Sent>>
  chips: readonly Chip[]
  seen: Readonly<Seen>
  /** The thread that polls (holds the lease), when it is known: a tie between threads goes to it. */
  poller: string
  /** (0.7.34) False when this thread runs outside the client folder: it holds no no-thread client's card. */
  home?: boolean
  /** (0.7.72) The claims to no-thread clients' cards on record (`claimCards`): a live one names the thread that keeps its client's card. */
  cards?: Readonly<CardClaims>
}

/**
 * (0.5.4, C1-C3: Rob, 10-14, "yes chips"; this replaces R5's chip in every running thread) The chips THIS thread
 * mints by itself, from the last sync on record (no feed call), at most AUTO_CHIPS_MAX, soonest due first. ONE
 * chip per client, in one thread, so the thread that shows it can withdraw it the moment it is used:
 *   a client with a linked thread (C1)  that thread's, and no other's (C2: the band points to it):
 *     here   `Do it here: <what>`, the client's kickoff, to run in this thread (its recommendation is Update; until
 *            0.7.6 also Start, for a thread that was old)
 *            None when the thread already has what is waiting, or when the client is still open after our reply
 *            (Claim in the pane), or (0.5.3) while the person went on in this thread with a fresh-thread chip
 *            waiting (`claimHolds`). (0.5.11, Rob 10-15: "Can you just automatically compress context at 60%
 *            instead of 100% to save tokens?") No `Start a fresh thread` chip from 60% of a thread's context any
 *            more (R3's and R8's `start` and `long`): Claude Code compacts a long thread instead.
 *   a client with no linked thread (C3)  ONE chip, 0.5.1's start chip, in the thread the person is working in now
 *            (`noThreadHolder`).
 * Never for an internal project (fix round 1, L8), nor a client further out than the pin's window. (0.5.28, internal
 * asks) Except the Massmarket internal thread's while it has an open ask (`heldInternal`): chipped like a client's.
 * (0.7.3, internal queue) And while the viewer has an internal queue: with no due time it is never in the pin's window,
 * so its chip is its linked thread's (C1) alone; with no linked thread, none.
 */
export function needsFor(last: Last, w: ChipWorld, now: number): Need[] {
  const out: Need[] = []
  const items = (Array.isArray(last.items) ? last.items : []).slice().sort(byDue)
  for (const it of items) {
    if (out.length >= AUTO_CHIPS_MAX) break
    if (!isUuid(it.projectId) || heldInternal(it)) continue
    // (0.7.3, internal queue) the internal queue is never due, so it never pins: its chip is minted all the same, in its
    // linked thread alone (C1). With no linked thread it gets none (R17: nothing undated gets a no-thread chip).
    // (0.7.34, Rob 2026-11-07: "still should have started a chip for them ... Once they had reply packages ready") A client
    // with no thread whose reply package is ready gets its chip however far off the reply is due.
    if (!pinsFor(it, now) && !(internalQueueThread(it) && w.links[it.projectId] !== undefined) && !(w.links[it.projectId] === undefined && packageReady(it))) continue
    const rec = storedRec(last, it.projectId)
    if (!rec) continue
    const signature = signatureOf(it)
    const linked = w.links[it.projectId]
    // A chip the person made (Start thread, /mm start) stands for the client's one chip, and nothing is minted beside
    // it: for a client with no thread, wherever it is; in this thread, always; and (0.5.6: Start moves the chip to the
    // thread it is pressed in) in another thread while it carries what is waiting now. The bridge cannot see a chip the
    // person dismissed, so one for something older never holds back the client's own thread once something new comes.
    // (0.7.35) A client whose thread is in the other Claude profile and who pins now has no thread here (`last.away`, 0.7.13's rule:
    // the same clients `kickoffs` starts). Only while its link is still that thread: its new thread here takes the card back at once.
    const away = stillAway(last, w.links).find(a => a.projectId === it.projectId)
    const noThreadHere = linked === undefined || away !== undefined
    if (w.chips.some(c => c.projectId === it.projectId && !c.auto && !c.superseded && (noThreadHere || c.threadId === w.me || c.signature === signature))) continue
    if (noThreadHere) {
      // C3: a client with no linked thread, when its recommendation is a new thread
      // (0.7.10) never for a client whose own thread is archived: Restore thread is its row's action
      if (rec.state !== 'start' || rec.archived || rec.dormant || w.home === false || noThreadHolder(it.projectId, w, now) !== w.me) continue
      // (0.7.34) a client whose mail has no package yet waits for it, so the thread opens with the reply ready (Rob, 10-23: "if i
      // have to start the thread it cant be ready with the reply when i first pick it up"), CHIP_NO_DRAFTS_MS at most
      if (awaitingPackage(it, now, CHIP_NO_DRAFTS_MS)) continue
      const target = rec.target && !rec.target.suggested && THREAD_ID.test(rec.target.sid) ? rec.target : undefined
      const replaces = target ? { sid: target.sid, title: w.titles[target.sid] || target.title } : undefined
      // (0.7.35) its last thread in the other profile: which one, and the end of its transcript to read first, as `kickoffs` gives it
      const handover = away ? awayHandoverText(it.projectName, away) : ''
      const body = startKickoff(it, replaces, now)
      out.push({ it, signature, need: 'start', title: startTitle(it), tldr: startTldr(it, now), prompt: handover ? `${body}\n\n${handover}` : body, kind: 'nothread', why: rec.reason, ...(rec.server ? { server: rec.server } : {}) })
      continue
    }
    // C1: only the client's own thread; C2: every other thread mints nothing for it
    if (linked !== w.me) continue
    if (claimHolds(w.claims[it.projectId], it.projectId, w.links, last)) continue
    const fast = fastState(it, now)
    const place = cleanName(it.client)
    // still open after our reply: Claim in this thread, in the pane
    if (fast?.state === 'still_open') continue
    // the thread already has what is waiting
    if (rec.state === 'current') continue
    const given = w.sent[it.projectId]
    if (given && given.sid === w.me && hasWaiting(given.sig, it)) continue
    out.push({ it, signature, need: 'here', title: hereTitle(it), tldr: hereTldr(it, now), prompt: kickoffText(it), place, kind: 'here' })
  }
  return out
}

/**
 * (0.5.4, C3) The thread that holds a no-thread client's chip: the thread the person is working in now (the
 * running thread whose last prompt from the person is newest; a tie goes to the lowest id). Where the person has
 * written in no running thread yet, the thread that polls (so that threads that start together do not each mint
 * one). The thread that has the chip keeps it until the person has worked in another thread for HANDOVER_MS
 * without using it (counted from the later of their last prompt there and the chip's minting), or stops running;
 * then it withdraws it, and the thread they work in mints it.
 */
function noThreadHolder(projectId: string, w: ChipWorld, now: number): string {
  // (0.7.34) a card carries no folder, so it opens where the thread that holds it runs: never a thread outside the client folder
  const fits = (sid: string): boolean => (sid === w.me ? w.home !== false : w.seen[sid]?.home !== false)
  const running = (sid: string): boolean => fits(sid) && (sid === w.me || now - (Number(w.seen[sid]?.tick) || -Infinity) <= ALIVE_MS)
  const human = (sid: string): number => Number(w.seen[sid]?.human) || 0
  const runningIds = [...new Set([w.me, ...Object.keys(w.seen)])].filter(sid => THREAD_ID.test(sid) && running(sid)).sort()
  let best = ''
  for (const sid of runningIds) if (human(sid) > 0 && (!best || human(sid) > human(best))) best = sid
  // the client's chips of this version's, on record (threads that start together may each have minted one)
  const live = w.chips.filter(c => c.projectId === projectId && c.auto && c.gen === CHIP_GEN && !c.superseded && c.had === undefined && (c.need ?? 'start') === 'start')
  // (0.7.72) the thread whose claim to the client's card is live (`claimCards`): once the claims settle every thread reads the
  // same one, where `mm.chips` can lack a record another thread's write took away, or hold one a withdrawal took off
  const claim = w.cards?.[projectId]
  const claimant = claim && typeof claim.sid === 'string' && Number(claim.until) > now && fits(claim.sid) ? claim.sid : ''
  // Nobody has written in a running thread yet: the thread that polls; else the claimant; else, the record itself says, the
  // lowest thread that holds one; else the lowest running thread.
  if (!best) return (w.poller && fits(w.poller) ? w.poller : '') || claimant || live.map(c => c.threadId).filter(fits).sort()[0] || runningIds[0] || w.me
  const held = live.find(c => c.threadId === best) ?? live.find(c => c.threadId === claimant) ?? live.at(-1)
  if (!held || held.threadId === best || !running(held.threadId)) return best
  // (a thread the person never wrote in holds it only until they write in one)
  const there = human(held.threadId)
  const since = there > 0 ? Math.max(there, held.at) : 0
  return now - since < HANDOVER_MS || human(best) <= since ? held.threadId : best
}

/** (0.7.72) Whether a claim on record is another thread's, live. */
export const claimedBy = (c: CardClaim | undefined, me: string, now: number): boolean => Boolean(c) && typeof c === 'object' && typeof c?.sid === 'string' && c.sid !== me && Number(c.until) > now

/** (0.7.72) The claims on record that ran out a while ago go: a client's claim is written again when it is next wanted. */
export function pruneClaims(claims: CardClaims, now: number): void {
  for (const [p, c] of Object.entries(claims)) if (!c || typeof c !== 'object' || !(Number(c.until) > now - CLAIM_MS)) delete claims[p]
}

/**
 * Whether a chip on record is the one a need asks for: the same client, what it carries, what it is for, a chip
 * of this version's (C6: a chip 0.5.3 minted by itself is not), and not superseded.
 */
export const sameNeed = (c: Chip, n: Need): boolean => !c.superseded && c.gen === CHIP_GEN && c.projectId === n.it.projectId && c.signature === n.signature && (c.need ?? 'start') === n.need

export function validChips(stored: unknown, now: number): Chip[] {
  if (!Array.isArray(stored)) return []
  return (stored as Array<Partial<Chip> | null>).filter(
    (c): c is Chip =>
      Boolean(c) && typeof c === 'object' && isUuid(c?.projectId) && typeof c?.signature === 'string' && typeof c?.taskId === 'string' && typeof c?.threadId === 'string' && typeof c?.prompt === 'string' && typeof c?.at === 'number' && now - c.at <= CHIP_KEEP_MS,
  )
}

/** One chip told from another: the thread that minted it, its client, its id and when. */
export const sameChip = (a: Chip, b: Chip): boolean => a.threadId === b.threadId && a.projectId === b.projectId && a.taskId === b.taskId && a.at === b.at

/**
 * ⛔ (0.7.186, 2026-12-28) The chips the person can reach from this profile. A chip shows only in the thread that minted it, and `mm.chips` is
 * one record for every Claude profile on the computer. After a profile switch the band sent the person to a chip in a thread the app could not
 * open, and only that thread could take it back. A chip of a thread in `Last.chipsGone` is named nowhere, and stands for no client's one chip.
 */
export const chipsHere = (chips: readonly Chip[], last: Pick<Last, 'chipsGone'> | null | undefined, me: string | undefined): Chip[] => {
  const gone = new Set(Array.isArray(last?.chipsGone) ? last.chipsGone : [])
  return chips.filter(c => c.threadId === me || !gone.has(c.threadId))
}

/** A client's live chip: the newest one on record for it that nothing has superseded. */
export const liveChip = (chips: readonly Chip[], projectId: string): Chip | undefined => [...chips].reverse().find(c => c.projectId === projectId && !c.superseded)

/** (0.7.80) What a failed Open thread says, above the list and in the toast: which thread, why, and where it is. */
export const OPEN_FAILED = (title: string, why: string): string => `Couldn't open "${title}": ${why}. Open it under Pinned.`
/** (0.7.80) The line beside the one press a failed Open thread offers (`NoticeOffer`). */
export const OPEN_FAILED_OFFER = (client: string): string => `Sends what is waiting for ${client} into that thread now, so it is picked up when you open it.`

/**
 * What a button or a command answers: one sentence, or the line the pane keeps with a shorter toast. (0.7.80) `offer`: a
 * failed Open thread's one press, drawn under that line while the row still reads Open thread for that same thread.
 */
export type Said = string | { text: string; toast: string; offer?: NoticeOffer }

/**
 * What a press answers at once, and what it does after that answer is drawn (S2): the list brought up to date,
 * a pickup view read. A line `after` answers is what the pane keeps from then on (no second toast).
 */
export type Answer = { said: Said; after?: () => Promise<Said | void> }

// ---------------------------------------------------------------- New people (OW ticket 549944b0, spec Part B)
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.131) A held row (`planted`) the person has not said they read: no Route to project, no Start project (OW answers 409 planted_hold). */
export const heldUnread = (p: MmPerson, ui: MmPeople): boolean => p.planted === true && !(Number(ui.read?.[p.id]) > 0)

/** `requeued_count` from OW's 200 to a Route, or undefined when the answer gives none (routedText then names the project alone). */
export function requeuedOf(text: string): unknown {
  try {
    const body = JSON.parse(text) as { requeued_count?: unknown } | null
    return body && typeof body === 'object' ? body.requeued_count : undefined
  } catch {
    return undefined
  }
}

/** What OW's answer to a resolve that did not go through says: its `error`, and the status. */
export function refusalText(r: { status: number; text: string }): string {
  let said = ''
  try {
    const body = JSON.parse(r.text) as { error?: unknown } | null
    if (body && typeof body.error === 'string') said = body.error
  } catch {
    // not JSON: the status says it
  }
  return said ? `${short(said, 200)} (HTTP ${r.status})` : `HTTP ${r.status}`
}

/** (0.7.34) What each of the pane's two folding parts was last left as on this computer: a new thread opens it the same way. */
export type Panel = { needs?: boolean; teamNow?: boolean; health?: boolean; hq?: string[] }

// ---------------------------------------------------------------- (0.7.71) the right-click menu's rows
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.71) The right-click menu's words. */
export const MENU_UPDATE = 'Update this thread'
export const MENU_VIEW = 'Open in pane'
export const MENU_LINK = 'Link to client'
export const MENU_LINK_TO = (client: string): string => `Link to ${client}`
export const MENU_UPDATE_SUB = (client: string): string => `What is waiting for ${client} goes into this thread`
export const MENU_VIEW_SUB = (client: string | undefined): string => (client ? `${client} in the side pane` : 'What needs you, in the side pane')
export const MENU_LINK_SUB = 'Make this thread that client\'s'
export const MENU_LINK_TYPE = 'Puts /mm link in the prompt box: type the client\'s name'
/** (0.7.71) Said when the prompt box holds a draft, so the words could not go in. */
export const MENU_LINK_DRAFT = 'Your prompt box holds a draft, so type: /mm link <client>'

/** (0.7.71) One row of the menu: its key, its words, the line under them, and what a press does. */
export type MenuRow = { key: string; label: string; sub: string; press: () => Promise<void> }

// ---------------------------------------------------------------- (0.7.143) chip routing by load
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.143) The server's room from the last sync (`reconcile`). */
export const SERVER_ROOM_KEY = 'mm.serverRoom'

/** (0.7.143) Whether a client's work is long-running: a build run on it. */
export const longWork = (it: QueueItem | undefined): boolean => Boolean(it && (it.buildRun !== undefined || it.buildOnly === true))

/** (0.7.143) The stored reading back (`serverRoomOf` writes ms in `at`). */
export function serverRoomOfStored(v: unknown): ReturnType<typeof serverRoomOf> {
  if (!v || typeof v !== 'object') return null
  const r = v as { at?: unknown; free?: unknown; load?: unknown; mine?: unknown; mineMax?: unknown; cores?: unknown }
  return serverRoomOf({ at: r.at, free_bytes: r.free, load5: r.load, ...(r.mine !== undefined ? { mine_bytes: r.mine } : {}), mine_max_bytes: r.mineMax, cores: r.cores })
}

// ---------------------------------------------------------------- (0.7.142) satellite mode: a thread on a server
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.142) What a satellite answers to every command but help and status. */
export const SATELLITE_TEXT =
  'This thread runs on a server, not on your computer, so the bridge here is a satellite: it pins, names, links, updates and starts nothing, and keeps no record of yours. The bridge on your computer keeps this thread\'s link and pin, and links a thread it started here by itself. Run this command in a thread on your computer.'
/** ⛔ (0.7.154) What the pane says there in place of the list, the dots and Start missing threads: a satellite never syncs, so what it has stored is old. */
export const SATELLITE_PANE = 'This thread runs on the server. Your client list is in the threads on your computer.'

// ---------------------------------------------------------------- (0.6.0) every client thread linked, the pane always open with tracked time
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.6.0) A thread's current project is forgotten once the app's list has not shown the thread for this long. */
export const CURRENT_KEEP_MS = 14 * DAY_MS
/** (0.6.0) The most threads `mm.current` remembers. */
export const CURRENT_MAX = 400
/** (0.6.0) The thread that polls reads OW's skill map at most this often. */
export const SKILLS_EVERY_MS = 3_600_000
/** (0.6.0) After a read of the skill map failed, the thread that polls waits this long before the next. */
export const SKILLS_RETRY_MS = 15 * 60_000
/** (0.6.0) A route OW answered 404 for is not asked again for this long: that OW does not have it yet. */
export const ROUTE_MISSING_MS = 30 * 60_000
/** (0.6.0) A project's time younger than this is not read again for a thread whose project was just set. */
export const TIME_FRESH_MS = 2 * 60_000
/** (0.6.0) A thread whose project was just set waits this long before it reads that project's time (a change meanwhile starts the wait again). */
export const TIME_DEBOUNCE_MS = 15_000
/** (0.6.0) A thread reads one project's time at most once in this long on this computer (`mm.timeAsked`). */
export const TIME_ASK_EVERY_MS = 60_000
/** (0.6.0) A terminal session (no timer, no poller) reads its own project's time at most this often. */
export const TERMINAL_TIME_MS = 2 * 60_000
/** (0.6.0) The thread that polls reads the time of the projects of this computer's threads active in this long. */
export const TIME_ACTIVE_MS = 7 * DAY_MS
/** (0.6.0, OW contract 2026-10-25) Threads active in this long come first in the poller's list. */
export const TIME_HOT_MS = 2 * DAY_MS
/** (0.6.0, OW contract 2026-10-25) The most projects the thread that polls reads after each sync. */
export const TIME_POLL_MAX = 15
/** (0.6.0) The most projects one read asks for, and the most `mm.time` keeps. */
export const TIME_MAX = 40
/** (0.6.0) The most skills `mm.skills` keeps. */
export const SKILLS_MAX = 1_500
/** (0.6.0) The most threads missing from the app's list one sync asks the app about (archived or not). */
export const CURRENT_CHECKS_PER_SYNC = 3
/** (0.6.0) A thread's `seen` is written again only after this long (the sync runs every five minutes). */
export const SEEN_EVERY_MS = 30 * 60_000

/** (0.6.0) What `mm.skills` holds: OW's skill map as last read, when, and a read that failed or found no route. */
export type SkillStore = { at?: number; asOf?: string; skills?: SkillEntry[]; missingUntil?: number; failedAt?: number }
/** (0.6.0) What `mm.timeMeta` holds: whether the viewer may see leverage, and the route answering 404 until when. */
export type TimeMeta = { canSeeLeverage?: boolean; missingUntil?: number; okAt?: number; failedAt?: number }
/**
 * (0.6.0) Why the pane and the status line are drawn again. `start` and `attach` open the pane again for a project it
 * already showed (a new surface); `press` and `link` are the person's own open, made where they pressed or typed.
 */
export type TrackWhy = 'start' | 'attach' | 'tick' | 'prompt' | 'turn' | 'set' | 'data' | 'press' | 'link'

/** (0.7.64) The client markers on record, as `replacedBy` reads them: which client each thread's marker named, and when. */
export type MarkerRecords = { marked: Readonly<Record<string, string>>; markedAt: Readonly<Record<string, number>> }

/**
 * (0.7.64) A thread's current project that the client's newer thread has replaced: its record names the client, the record
 * is the bridge's own word (the feed, its marker, a skill load, a link it lost), and `replacedBy` says the client's linked
 * thread is a newer bridge thread of the client. The client and that thread, else undefined. ⛔ The person's own word
 * stands, and is never read as replaced: a band press (`press`) or their /mm link (`link`, which makes the thread the
 * linked one again in any case).
 */
export function replacedIn(all: Readonly<Record<string, Current>>, links: Readonly<Record<string, string>>, key: string, marks: MarkerRecords): { pid: string; by: string } | undefined {
  const c = Object.hasOwn(all, key) ? all[key] : undefined
  if (!c || typeof c !== 'object' || !isUuid(c.pid) || c.how === 'press' || c.how === 'link') return undefined
  const by = replacedBy(key, c.pid, links, marks.marked, marks.markedAt)
  return by ? { pid: c.pid, by } : undefined
}

/**
 * (0.6.0) A thread's current project: its record, else the client it is linked to (`primary`).
 * (0.7.64) With `marks`, a record the client's newer thread replaced (`replacedIn`) counts as none: the old thread is not
 * one of the client's current threads, its pane draws no client part, and /mm status counts it apart.
 */
export function currentIn(all: Readonly<Record<string, Current>>, links: Readonly<Record<string, string>>, key: string, marks?: MarkerRecords): Current | undefined {
  const c = Object.hasOwn(all, key) ? all[key] : undefined
  if (c && typeof c === 'object' && isUuid(c.pid) && Number.isFinite(c.at) && !(marks && replacedIn(all, links, key, marks))) return c
  if (THREAD_ID.test(key)) {
    const pid = ownerOf(key, links)
    if (pid) return { pid, how: 'primary', at: 0 }
  }
  return undefined
}

/**
 * (0.7.64) Whether `replacedIn` could find this thread replaced: its record is the bridge's own word on a client linked to
 * another thread. ⛔ Callers read the marker records only when it says so, and inline (`cond ? await markerRecordsOf($) :
 * undefined`), never through a helper of their own: any other thread then reads the store, and waits, exactly as before.
 * An extra await on these paths alone moved a dozen threads' interleaving enough to leave a client two cards (concurrency
 * test, seed 42).
 */
export function replaceCouldApply(all: Readonly<Record<string, Current>>, links: Readonly<Record<string, string>>, key: string): boolean {
  const c = Object.hasOwn(all, key) ? all[key] : undefined
  return Boolean(c && typeof c === 'object' && isUuid(c.pid) && c.how !== 'press' && c.how !== 'link' && Object.hasOwn(links, c.pid) && links[c.pid] !== key)
}

/** (0.6.0) The skill the time tracker knows without OW's map: Massmarket's internal ops, whose project id the bridge has. */
export const KNOWN_SKILLS: Readonly<Record<string, Omit<SkillEntry, 'skill_key'>>> = {
  'massmarket-internal-ops': { project_id: INTERNAL_OPS, name: INTERNAL_NAME, kind: 'internal_ops' },
}

/** (0.7.23) What the bridge keeps of the pin reports it sent (`mm.pinReport`): the last one's hash and when, and how long OW said it has no such route. */
export type PinReportSent = { hash?: string; at?: number; missingUntil?: number }

/**
 * (0.7.76) What the bridge keeps of OW's drafts pulse (`mm.pulse`): when it was last asked, the last key OW gave and when (`okAt`),
 * the key the last sync it set off was for (`synced`), and, while OW has no such route, until when not to ask.
 */
export type PulseKept = { asked?: number; key?: string; okAt?: number; synced?: string; missingUntil?: number }

/** (0.7.34) What the bridge keeps of Team now (`mm.team`): the last good read, when it was asked, and, while OW has no such route, until when not to ask. */
export type TeamKept = { asked?: number; got?: number; team?: TeamNow; seen?: TeamSeen; missingUntil?: number }

/** (0.7.85) What the bridge keeps of today's numbers (`mm.stats`): the last good read, when it was asked, and, while OW has no such route, until when not to ask. */
export type StatsKept = { asked?: number; got?: number; stats?: DayStats; missingUntil?: number }

/**
 * (0.7.103) What the bridge keeps of OW's usage portions (`mm.usage`), for every thread on this computer: when a read was last
 * asked, when the last one ended (`at`) and what it said (`portions`, absent when it failed); while a request is still
 * unanswered, when it was sent (`flight`); and when a thread last wanted a read (`want`: its pane opened, or it is open and the
 * last read is 10 minutes old). A want newer than the last ask is still to be read.
 */
export type UsageKept = { asked?: number; at?: number; portions?: UsagePortions; plans?: MmPlans; flight?: number; want?: number }

/** (0.7.103) How long ago the last read was asked: Infinity with none, or one ahead of the clock. */
export const usageSince = (kept: UsageKept, now: number): number => {
  const since = now - (Number(kept.asked) || 0)
  return Number(kept.asked) > 0 && since >= 0 ? since : Infinity
}
/** (0.7.103) A want no read has answered yet (a last ask ahead of the clock answers none). */
export const usageWantPending = (kept: UsageKept, now: number): boolean => {
  const asked = Number(kept.asked) || 0
  return Number(kept.want) > 0 && (Number(kept.want) > asked || asked > now)
}

/** (0.7.110) The usage alerter's record of the owner's Claude accounts: on the owner's Mac only. */
export const ALERTER_STATE = '.claude-usage-alerter/state.json'
/** (0.7.110) The last Fable figure the app's usage card showed for each account, kept across profile switches. */
export const PLAN_FABLE = '.claude/mm-hooks/state/plan-fable.json'
/** (0.7.110) How long the app's usage card is waited for: past it, the strip is drawn from the alerter alone. */
export const PLAN_CARD_WAIT_MS = 5_000

/**
 * (0.7.53) What the bridge keeps of Working manually in browser (`mm.browser`): the last good read, when it was asked, while OW has
 * no such route until when not to ask, and the questions answered on this computer (by id, when) until OW's reads agree.
 */
export type BrowserKept = { asked?: number; got?: number; read?: BrowserRead; missingUntil?: number; answered?: Record<string, number> }

/** (0.7.53) The answers on record still worth leaving out: the last BROWSER_ANSWERED_MS, at most BROWSER_ANSWERED_MAX, newest kept. */
export function answeredKept(answered: unknown, now: number): Record<string, number> {
  const all = answered && typeof answered === 'object' && !Array.isArray(answered) ? (answered as Record<string, unknown>) : {}
  const kept = Object.entries(all)
    .filter((e): e is [string, number] => isUuid(e[0]) && typeof e[1] === 'number' && now - e[1] < BROWSER_ANSWERED_MS)
    .sort((a, b) => b[1] - a[1])
    .slice(0, BROWSER_ANSWERED_MAX)
  return Object.fromEntries(kept)
}

/** (0.7.53) On a question whose answer got no answer back, or failed on the way. */
export const BROWSER_NO_ANSWER = "Couldn't save: no answer. Try again in a minute."

/** (0.6.0) Whether a project counts as a client here: a client by the skill map (or not in it), never one of Massmarket's own projects. */
export const isClientProject = (pid: string, skills: readonly SkillEntry[]): boolean => kindOf(pid, skills) === 'client' && !INTERNAL_PROJECTS.has(pid)

// ---------------------------------------------------------------- (0.7.0) the line a thread's work counts toward
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.0) The most project and task labels a session remembers for the line band and the note. */
export const LINE_KEYS_MAX = 30

// ---------------------------------------------------------------- (0.7.141) the new-scope stop in the client's own thread
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.141) The person a stop is about, as Claude's note names them: their display name, else their address. */
export const stopPerson = (st: ScopeStop): string =>
  st.assigneeName.includes('@') || !forClaude(st.assigneeName, 60) ? st.assignee.replace(/[^a-z0-9._%+@-]/g, '').slice(0, 120) : forClaude(st.assigneeName, 60)

/** (0.7.0) OW's own words in an answer that refused (`message`, else `error`), one line. */
export function owSaid(text: string): string {
  try {
    const body = JSON.parse(text) as { message?: unknown; error?: unknown } | null
    const said = typeof body?.message === 'string' ? body.message : typeof body?.error === 'string' ? body.error : ''
    return short(said, 200)
  } catch {
    return ''
  }
}

/** (0.7.70) The most ticket reads one pass makes for the scheduled waits' reports. */
export const RUN_READS_MAX = 6

/** (0.7.88) A bridge marker anywhere in a prompt: the bridge's own words, never the person's typing. */
export const BRIDGE_MARKS = /\[mm-link\b|\[mm-bridge\]/

/** (0.7.44) How long after an account switch the sync's record of the profile switch (`mm.profile.since`) is the same switch. Real hours. */
export const SWITCH_SAME_MS = 6 * 3_600_000

// ---------------------------------------------------------------- (0.7.100) the switch plan, made before the person types
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/**
 * ⛔ (0.7.100, Rob 2026-12-02: "If there's anything we can do to speed up this routine... I have to sit here and wait") The
 * switch routine's first step is the control tower's `switch-plan.py --at <switch> --json`, then its `--triage`: about 16
 * seconds each on Rob's computer (measured 12-02), run while he waits. The bridge runs both in the background as soon as a
 * pass sees the switch (`reconcile`'s hand-over), else when the first prompt he types sees it (`awayNote`), and writes their
 * output to fixed files (`switchPlanFiles`) with a status file the routine reads first. Its record, `mm.switchPlan`: for which
 * switch (`since`, the routine's --at), started when, by which thread, in which account (`key`), and how it came out.
 */
export type SwitchPlanRec = { since: number; at: number; state: 'running' | 'ready' | 'failed'; key?: string; by?: string; done?: number; plan?: boolean; triage?: boolean; why?: string }
export const SWITCH_PLAN_KEY = 'mm.switchPlan'
/** (0.7.100) Each of the two runs is given this long (the routine's own run takes about 16 seconds). */
export const SWITCH_PLAN_RUN_MS = 120_000

/**
 * (0.7.100) Whether the plan on record was made for this switch: the same --at, or (one switch seen twice, as `awayNote`'s
 * `sameSwitch`: the account at the first prompt, the profile at the next pass) made in the same account no more than
 * SWITCH_SAME_MS before it. A plan made in another account is never this switch's.
 */
export function sameSwitchPlan(rec: Partial<SwitchPlanRec> | null | undefined, at: number, key: string | undefined): boolean {
  const since = Number(rec?.since)
  if (!rec || !Number.isFinite(since) || since <= 0) return false
  if (since === at) return true
  return key !== undefined && rec.key === key && at >= since && at - since <= SWITCH_SAME_MS
}

// ---------------------------------------------------------------- (0.7.130) build runs: the unpin, said in the thread
// (0.7.149) Moved here word for word from register.tsx, which must stay under Claude Code's 1 MiB limit for a hooks module.
/** (0.7.130) Where `/mm build-raise` keeps this computer's setting (`raiseSettingOf`: BUILD_RAISE_DEFAULT when none). */
export const BUILD_RAISE_KEY = 'mm.buildraise'
/** (0.7.130) What a build run pinned on each client at the last pass that carried the runs: its kind, the client, its asks, since when. */
export type BuildPinRecord = { kind: BuildPin['kind']; client: string; asks: string[]; at: number; plan?: true }
/** (0.7.130) A line waiting to be told in a client's thread: what it says and when the pin came off. */
export type BuildTold = { text: string; at: number }
/** (0.7.130) How long a line waits for its thread to run: past it, it is dropped (the thread shows its new name anyway). */
export const BUILD_TOLD_KEEP_MS = 24 * 60 * 60_000
