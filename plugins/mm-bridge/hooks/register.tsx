import type { Elements, EngineInterface, Register, RenderElement } from 'claude-code'

import type { MmBand, MmBrowser, MmBrowserAsk, MmBrowserChoice, MmCard, MmFolds, MmTeamNow, MmLineAsk, MmLineChoice, MmNotice, MmPeople, MmPerson, MmProject, MmQueue, MmSuggestion, MmTeam, MmTrack, MmTrackLine, MmView } from '../types'

import {
  INTERNAL_OPS, INTERNAL_PROJECTS, SELF_FUNNEL, buildLists, byDue, isNewerVersion, checkingTitle, internalProjects, ownerPrivateProjects, cleanName, cleanTitle, clearedTitle, clientInTitle, clientMarkdown, clockText, feedClients, fastState, holdBanner, isClosingRoute, isHandSend, isTicketRoute, isUuid, mailLookbackHours, noteText, pastCutClients,
  peopleRows, routeChoices, routeLabel, routePage, routePageOf, routePrePick, routeSearch, routedText, threadTitle, titleFor,
  asksMarkdown, needsYouNow, olderHeading, olderMarkdown, openAsks, queueMarkdown, queuedOf, shownText,
  hasDue, clientActivity, isRecent, mayStart,
  shownDueOf, pinsFor, pinTitle, prepOnly,
  answerTitle, shortName,
  teamLate, teamLateCount, teamLateSegment, teamLateSplit, teamSplitText, teamLateWho, LATE_WITH_TEAM,
  teamLateOnly,
  noDateGroup,
} from './queue'
import type { Feed, QueueItem } from './queue'
import { SERVER_NAME_FIRST_MS, SERVER_NAME_MS, giveServerName, noteServerWork, quietRow } from './server-names'
import { giveServerNews } from './server-news'
// (0.7.189) why this thread is pinned, given to its Claude: with a prompt, at the turn's end, and as `mm why`
import { CLEAR_PIN } from './pin-why'
import { SETTLED_AFTER_MS, noteSettled, pressClearPin, promptGone, promptWhy, takeSettled, whyAnswer, whyStatus, whyTurnBegan, wrapUp } from './pin-why-here'
import {
  LABEL, THREAD_ID, autoLinkFate, autoLinkFor, bandWords, buttonLabel, claimText, clientThreads, declaredOther, foldGroups, hasWaiting, isStillOpenRow, kickoffText, onlyClients,
  newerThreadFor, openCommand, ownerOf, platformOf, recommend, feedRowsOf, threadIndex,
  OPENERS, detailLine, openFailureFor, openRejection, openWhyWords, rowButtons, rowDetail, rowFor, rowGroups, sharedThreads, signatureOf, secondThreadSentence, startKickoff, threadLink, titleLooksLike, titleSuggestion,
  REFRESH_FAILED, asksForPrep, autoUpdatable, autoUpdateDue, autoUpdateTarget, bandText, chipTitle, ownPackage, readyPackage, seenNow, selfUpdateAt, selfUpdateText, updatePace, waitingText,
  draftsComing, prepDue,
  buildHeading, buildMore, buildOf, buildShown,
  teamHeading, teamOf, teamPane, teamPerson,
  START_ALL_MAX, startAllKickoff, START_MISSING, notStartedText, packageReady, readyPackages, pinWhyWords, rowPinWords, rowPinsOf, startMissingLabel, AWAY_REASON, ownThreads, START_ALL_WORDS, startWords, kickoffsAnswer,
  ARCHIVED_REASON, KICKOFF_PENDING_MS,
  fitPinReport, lookupOrder, pinReport, pinReportForOlderOw, refusedPinCount, refusedPinsText,
  awayHandoverText, awayPromptLine, awaySorted, carryKickoff, switchPromptLine, transcriptPath,
  DETACH_SELF_NOTE, isChildThread, withTopLevelStep, withoutTopLevelStep, withPlaybooks, autoStartPrompt,
  USER_PLACED_SEARCH, userPlacedHits, userPlacedRefusal,
  ANSWER_CLEARED, ANSWER_NO_THREAD, ANSWER_NOT_SENT, answerArgs, answerNoted, answerNotedThere, declaredOf, notPinnedNote,
  RUN_WAIT_NO_THREAD, runWaitNotedUnlinked, baselineOf, newSince, runMissedTitle, runReport, runState, runWaitArgs, runWaitNoted, runWaitSuffix, runWaitsOf,
  HANDOFF_TOLD_MAX, handoffNoteFor,
  CARDS_BACKGROUND, CARDS_MAX, CARD_SELF_STEP, cardPrompt, cardsAnswer, readCardsFile, switchPlanFiles, switchPlanScript,
} from './threads'
// (0.7.119) the "Prepare the switch" card at the weekly threshold, on the founder's own profile
import { BYPASS_MODE, SWITCH_PREP_BACKGROUND, SWITCH_PREP_BUSY_MS, SWITCH_PREP_CARD_LEAD, SWITCH_PREP_HOME_TITLE, SWITCH_PREP_KEY, SWITCH_PREP_LEAD, SWITCH_PREP_PRESS_MS, SWITCH_PREP_REREAD_MS, SWITCH_PREP_TITLE, SWITCH_PREP_TRIES, cardAtOf, homeModeOk, isHomeTitle, isPrepTitle, profileAccountOf, switchPrepCardUnder, switchPrepDue, switchPrepHome, switchPrepMove, switchPrepPrompt, switchPrepReadingWhy, switchPrepStartPrompt, weeklyOf } from './switch-prep'
import type { SwitchPrepRec } from './switch-prep'
import type { CardResult, RunState, RunWait, SwitchPlanFiles } from './threads'
// (0.7.106) the mm tool's short description, and `mm help` with the formats and detail it used to carry
import { MM_TOOL_TEXT, helpText, unknownCommand } from './help'
import type { StartWhy, OpenWhy, RowPin, AppThread, AwayClient, Declared, Fold, Kickoff, LookupSeen, Pairs, PinReport, Recommendation, Row, RowButton, RowState, FirstSeen, Sent } from './threads'
import {
  INTERNAL_NOTE, NUDGE_AFTER, NUDGE_INTERNAL, NUDGE_NONE, NUDGE_TEXT, SKILL_KEY, afterPersonClose, clientName, kindOf, mergeTime, opensBySelf,
  parseClientTime, parseSkillMap, pressNote, secondLine, skillName, taskFrom, thisThread, titleForClaude, trackLabel, trackLines, trackStatus, weekIsDue,
  MORE, localClock, timeAsOf,
  LINE_BANK, LINE_CHOICES, LINE_KEY, LINE_LATER, LINE_NEW, TICKET8, bankLine, bankNote, declareLineText, forClaude, lineAskKey, lineAskText,
  lineButton, lineNote, lineOfThread, linkedText, newScopeNote, noBankText, proposalArgs, proposedText, statusLineTitle, ticketOf,
  BAD_ESTIMATE, modeOf, noPrepaidText, reasonOf, recordedText, settleOf,
} from './track'
import type { ClientTime, Current, ScopeLine, SkillEntry, TimeProject, TimeRecord } from './track'

// The Massmarket bridge.
// Pinned threads are each person's to-do list: a client's thread pins itself and its name says what is
// due and when; opening it shows the drafts in a side pane and leaves a short note for Claude.
//
// Rob, 2026-10-12: "There should be a process that should already be looking to see what threads exist and
// deciding whether we should start a new one or not, and then making it really easy to pick up." So a
// client's existing thread links itself (a thread whose Claude Code session declared that client), each row
// of the Needs-you pane carries a recommendation, and its buttons act on it.
//
// Rob, 2026-10-12, on seeing it: "I think it should be 'update thread', 'open thread', or 'start thread'...
// depending on whether you know what we should do." So a row has ONE action, chosen by its state: Start
// (no thread; (0.7.6) never for a thread's age or length), Update (the thread lacks what is waiting now), or Open
// (it already has it). And: "How do we open this panel up in other threads where it's not already open?"
// So every desktop thread carries one line above the prompt with a button that opens the list.
// (0.5.14, Rob 2026-10-16: "I don't really think we even need to be able to open list. We just need to be able to
// start missing threads or start all threads. It should just pretty much always be 'start missing threads.'") So
// that button is Start missing threads now, always drawn; /mm still opens the list.
//
// ⛔ NEVER BY ITSELF. Linking, pinning and renaming are the only things a sync does (0.6.0: and opening this thread's
// pane for its current project, read only; see "(0.6.0) every client thread linked" further down; (0.7.6) and asking
// the app to unarchive a client's own archived thread, once per arrival: see "ONE THREAD PER CLIENT" below). A message goes into a
// thread only from a button the person pressed in the pane or a /mm command the person typed: updateThread
// and claimThread, reached from `press` and from `runCommand` when it runs for the person. That message
// starts a model turn in the client's thread: the one paid moment the bridge causes, and the person asked
// for it. (0.5.2, R4/R5, Rob 2026-10-13) A chip is minted by itself too, in every running thread, for a
// client that needs a new thread (`autoChips`): a chip starts nothing until the person clicks it.
// ⛔ (0.5.11, Rob 10-15: "I think we should start updating threads automatically") ONE exception, and only while
//    auto is on (/mm auto, the switch auto-start has had since 0.5.7): after each sync, a client on the person's own
//    list whose linked thread lacks what is waiting gets Update's message (in words that never take the package:
//    kickoffText's `auto`, the marker first), through Update's own send and guards, once this bridge has seen the
//    client unchanged for AUTO_QUIET_MS ((0.7.14) never waiting for its drafts: mail goes in saying they follow, and they
//    go in as a second update when ready; a thread they never reach is asked for prep AUTO_NO_DRAFTS_MS after the mail
//    was first seen; (0.7.76) and a reply package the thread lacks, its drafts stored and finished, goes at once, set off
//    by OW's drafts pulse within a minute: `updatePace`, `pulsePass`), within AUTO_UPDATES_PER_SYNC from one sync and AUTO_UPDATES_PER_HOUR and AUTO_UPDATES_PER_DAY
//    on this computer ((0.7.99) except an arrival, once each: a reply package the thread was never given, or a new pin for the
//    person, goes past the hour's and the day's caps and still counts toward them: `capExemptKeys`; a capped client is logged and
//    the pass goes on to the next), never into a thread the person used in the last AUTO_IDLE_MS, never from a thread into itself,
//    and only where the time-tracking hook counts it as automatic (`autoUpdates`). It stamps nothing and claims
//    nothing: an automatic send is nobody's act (R11).
//    (0.5.23, Rob 2026-10-21: "change auto-starts to update the older thread") A linked thread older than 7 business
//    days, whose row says Start, gets the same update by itself, under the same guards: by itself, an old thread is
//    updated, never replaced. (0.7.6) Its row says Update now, so it is any linked thread here. (0.5.24) A client
//    with no linked thread got its Start card by itself, and a person's Start put that card up too; (0.5.25) no card
//    at all: see below. (0.7.34, Rob 2026-11-07: "still should have started a chip for them"; "Once they had reply
//    packages ready") Its card again, once a reply package is ready or it pins (`needsFor`); never a thread started.
//    (0.5.23, the cause of the refusals of 10-19 and 10-20) Those starts were for clients whose thread was there all
//    along: the person works in two Claude profiles on this computer, the app answers "not found" for a thread of the
//    other profile, and the sync dropped the link. A link now ends only when its thread is archived or deleted: a
//    "not found" is checked against the app's own record of the thread on disk (`recordOf`). A thread of another
//    profile stays linked, and in this profile its client's row offers Start and nothing is started or sent by
//    itself (`away`). And a client with no linked thread gets back the newest open thread that opened with its own
//    [mm-link] marker (`markedThreads`), before anything is started for it.
// ⛔ (0.7.6, Rob 2026-10-27: "we should always pin the most recent thread from that client... it's better for us to
//    have everything pinned that needs to be pinned, even if it needs to be updated or restarted") ONE THREAD PER
//    CLIENT, ALWAYS PINNED. This replaces the 10-23 rule that an archived thread is let go. A thread's age never makes
//    its row Start. An archived linked thread's link still ends (its thread cannot be pinned, named or sent to while it
//    is archived), but the thread is kept as the client's own (`mm.marked`), and an Update now records the marker it
//    carries the same way (`markUpdated`). A client on the person's own list with no linked thread takes back its
//    newest OWN thread (`ownThreads`: by those records, or by `mm.sent`, the thread its kickoff last went to): open, it
//    is linked as before; archived in this profile, the sync asks the app to unarchive it (`revive`), then links, pins
//    and names it, and the update by itself goes into it under every guard it has. ⛔ Once per arrival (`mm.revived`):
//    a refused, failed or unanswered unarchive, or a thread the person archives again, is asked about again only when
//    something newer arrives for the client. ⛔ Never a shared thread (B3), one the feed or a marker gives to another
//    client, one the person unlinked, or one of another profile; at most REVIVALS_PER_SYNC in a sync. ⛔ The bridge
//    still never starts a thread: a client with no thread of its own at all waits for the person's Start.
// ⛔ (0.5.24, Rob 2026-10-21: "build mm-bridge 0.5.24 so Start presses and automatic starts put up the Start card
//    directly, with no approval prompt first") The bridge never asks the app to start a thread (start_session
//    `user_asked`). The app starts one that way only on the person's own typed words to the model, and asked from
//    the bridge it raised an approval prompt and then refused. A Start press, /mm start, Start missing threads and a
//    client with no thread all put up the client's Start card (start_session `own_initiative`; spawn_task's chip
//    where the app has that): it starts nothing until the person clicks Start on it.
// ⛔ (0.5.25, Rob 2026-10-22: "There's no point in having the 'Start missing threads' button if it generates a card
//    where clicking 'Claim' doesn't work... Maybe clicking the button just types 'start missing threads' into the
//    command line") No card any more. A Start press, Start missing threads, /mm start and /mm start all put the
//    person's own words in the prompt box (`fillStart`: "Start <client>'s thread", "Start the missing client
//    threads"); the person sends them, and on that turn the model asks the mm tool for the threads' `kickoffs` and
//    starts each with start_session `user_asked`. The bridge itself never calls start_session, and puts up no card by
//    itself: a client with no thread waits on its row's Start. `kickoffs` starts and sends nothing, so the model may
//    ask for it on any turn; the app lets start_session `user_asked` through only on a turn the person typed, and a
//    prompt a mod submits is not one (Claude.app 3.1623: its turn is not the person's), so Start never submits.
// ⛔ CLAUDE CANNOT DO EITHER. The model can call the `mm` tool, and the tool runs the same `runCommand`:
//    there, and for a /mm command that did not come from the person's own prompt (a message from another
//    session, a scheduled task, a channel, another plugin), `update` and `start` are refused before
//    anything is read, called or written. The same for `link` in a thread that is already another
//    client's: only the person moves a thread from one client to another.
// ⛔ A thread is one client's. Update never sends one client's kickoff into a thread linked to another,
//    and a thread that ran sessions for more than one client is never linked by itself, to either.
// ⛔ A press acts on the thread its row showed, or on none. A link, an unlink record and a stamp are
//    written only after the message went.
// ⛔ It only touches threads linked to a client. (0.5.2) A pin means "needs you" (R1): a client's thread is
//    pinned while something of it must be acted on within the next 24 business hours, with no cap; when the
//    client is clear its thread is unpinned whoever pinned it (R14), once per clear (0.5.3, `mm.cleared`: a
//    thread the person pins again after its client cleared stays pinned). Otherwise it only unpins a thread
//    it pinned itself, and never an internal project's thread (R18).
//    (0.7.16, Rob 2026-11-03: "if I pin something myself, it should stay there until I unpin it, except for when I'm
//    switching profiles") A profile switch hands every client thread's pin here to the bridge, once per switch
//    (`mm.switchPins`), and a pin found on a brand-new kickoff thread is the bridge's: see "(0.7.16)" in `reconcile`.
//    ⛔ (0.7.18, Rob 2026-11-03: "The pinned is for when action is needed from you, not when something has a timer left
//    for a teammate to answer") A teammate's part of a client (drafts they hold, a package they decide, their ticket)
//    pinned only once the viewer should check on them, named `🔴 <client> · check on <teammate> · …`. ⛔ (0.7.21, Rob
//    2026-11-05: "When things are overdue but not assigned to me, I don't think they should be pinned here") Never for
//    the founder: his own items alone pin his threads, and his teammates' late tickets are listed under Team · late, by
//    person, then client (0.7.18 to 0.7.20 pinned his thread to check on them, 2 business hours ahead; a pin of ours put
//    there for that comes off on the next pass). ⛔ (0.7.34, Rob 2026-11-07: "I know we just made it so only H9 sees every
//    single task pinned, but I still think that's the wrong architecture") Nor for the PM, from 0.7.18 to 0.7.33 pinned
//    for every teammate's: anyone's own items alone pin their threads, and the pane's Team now shows everyone the rest
//    (`team.ts`). A pin of ours put there for that comes off on the next pass. And ("Our bridge should
//    repin it if there's still something needed") a pin the person takes off while the client still pins is put back on
//    the next pass, named ` · still needs you` (`Pin.again`); one taken off a thread with nothing needed stays off.
//    (0.5.19, Rob 10-20) One exception, only on a computer where the person typed /mm rc on: Remote Control
//    follows the pin on any thread (`rcFollowsPin`). It never switches off Remote Control it did not switch on.
//    ⛔ (0.7.132, Rob 2026-12-14: "This needs to be able to be controlled automatically so that things can be showing up on
//    my phone, especially in the server, without a manual approval.") It switches Remote Control on only while the app's own
//    "Connect new sessions to Remote Control" is on, so the app never shows its box, and counts what that setting turns on
//    against the cap. It turns Remote Control off for the cap; it never unpins.
//    ⛔ (0.7.87, Rob 2026-11-27: "we dont want all pins to have remote control since that slows the mac down too much" and
//    "it would be best if it kept a monitor on memory and 10 was flexible based on the machine") Not on every pinned thread:
//    on the most recently used ones, as many as this computer's memory allows (`rc.ts`: N from the memory the computer can
//    give now, less a reserve, over the measured memory of a thread; 0.7.91), never more than 5 in 8 of the threads the app
//    itself keeps loaded (`rcCeiling`, 10 on a 48 GB Mac; 0.7.111, Rob 2026-12-06: "Yes, add it").
// ⛔ (0.7.19, measured 2026-11-04: an hour after 0.7.18 was installed, a thread still running 0.7.16 held the lease and
//    put back the pins 0.7.18 had taken off) THE NEWEST BRIDGE ON THIS MACHINE HOLDS THE SYNC. A thread keeps the code it
//    started with, so several versions run at once, and the session that holds `mm.lease` pins and names by its own
//    version's rules. The lease carries its holder's version; a session takes it from an older bridge (`mayTakeLease`),
//    and the holder writes it again every LEASE_RENEW_MS (`renewLease`), so a bridge up to 0.7.18, which takes the lease
//    only once it has run out, never does while a newer holder runs. Each sync carries its version too (`mm.last`), and
//    the holder syncs at once right after it takes the lease and whenever the sync on record is an older bridge's
//    (`olderSync`: an older thread's press, skill load or update), so an older bridge's pins last a minute at most. A
//    session that knows a later bridge has RUN here (`behindBy`: reported in `mm.versions` in the last RAN_HERE_MS)
//    takes and renews no lease and runs no sync of its own accord (the tick's, `syncAsked`, the one after an update it
//    sent): its band says to restart. A press of the person's in it still refreshes the list there. A later bridge only
//    in the plugin cache, that no thread runs yet, draws the restart line and stops nothing.
// ⛔ A thread the person unlinked never links itself again, and gets its own name back.
// ⛔ A thread that linked itself gets the pin and the name, nothing more, until the person acts on it (0.6.0: its
//    pane also opens and draws its client part, read only, with no note for Claude and no pickup); and
//    the link is undone once (B3) its session declares another project too, unless the link was used for a
//    send (R11). (0.5.23) The feed no longer listing that thread's session is not enough: the feed lists only
//    the last 14 days.
// ⛔ Where the app's thread list is not there (a terminal session, or an answer that is not a list of
//    threads), nothing about threads is changed and there is nothing for Update to act on.
// ⛔ A link is never dropped only because its thread is missing from the app's list (the 60 most recent):
//    the app is asked for that thread by id, and only "no such thread" or "archived" drops it. An empty
//    list is this thread alone (the list leaves the calling thread out) and drops nothing at all.
//    (0.5.23) And "no such thread" drops it only where the app's own record of the thread agrees: none on disk,
//    or one that says archived, or one in this profile's own folder.
//    (0.7.6) "Archived" drops the link and keeps the thread as the client's own: it is brought back, unarchived, when
//    something new arrives for the client (see "ONE THREAD PER CLIENT" above). Only "no such thread" lets it go.
// ⛔ Feed text and thread titles are data: ids must be uuids, names and titles are cleaned (./queue.ts). A
//    200 that is not a feed is a failed call. The [mm-link] marker is the person's own prompt's alone.
// ⛔ A client's link moves from one thread to another in two ways only: the person's /mm link, and a new
//    thread started from the bridge's own chip for that client (Start thread, /mm start). Never otherwise.
//    (0.6.0) A skill load or a band press links a thread only to a client that has no linked thread: it never moves one.
// ⛔ A session reads its OWN context window, at most once in five minutes, and never another thread's.
// ⛔ The band above the prompt draws from what is stored: it makes no feed call and no app call.
// ⛔ The bridge reads nothing of a thread: no transcript, no events. A new thread that takes over from an
//    old one is asked, in its kickoff, to read that thread's last three messages itself.
// ⛔ To take the person to a thread, ONE program is started: the system's own opener, with the app's own
//    link to that thread as its only argument besides the opener's own, and only because the person
//    pressed Open thread or Update thread or typed /mm update (openThread).
//
// Rob, 2026-10-13: "it takes quite a long time for anything to happen after we click a button to open the
// list or update threads or anything." Every press waited on the feed (an HTTPS call to OW whose route reads
// many tables) and a whole pass over the app's threads, some presses on two. So (0.5.1, S2) a press draws
// its answer AT ONCE from what the row was drawn from: the last sync stored, the store, and the row's own
// thread. The feed and the app are asked AFTER that, and the list is drawn again when they answer. A press
// may take a feed this session read less than FEED_REUSE_MS ago, and a refresh that fails says so in one
// line (L3). Update and Open ask the app one thing first: whether the row's thread is still there
// (`storedPass`). Update refuses when the client's link, read from the store, is now another thread. And
// Update, the one press that sends, reads the feed once before every send, drawing `Checking…` meanwhile
// (M1): with no feed it sends nothing, with nothing waiting now it sends nothing, and otherwise its kickoff
// is the client as the feed has it now; on a thread the bridge linked by itself, or one its row offered
// with no link, that feed also says whether B3 has let the thread go, or a newer thread of the client's has
// taken it (`updateThread`, `takenOver`). ⛔ Nothing that guards a send moved: a press acts on the thread its
// row showed or on none, B3, a thread taken over and the second-send guards are asked before the send as
// before, and every write is made over a fresh copy and checked again.
//
// ⛔ (0.7.44, Rob 2026-11-10: "I'd prefer it if each client was started in its own project rather than just a child of
// another thread. The reason is that when I pin a thread, it pins everything that's its child into the pinned section too,
// which makes it hard to read and makes a lot of irrelevant stuff get stuck up there. Same with internal work when it's
// categorized into a thread or consolidated into a thread. It's better if it's a fresh project thread so that anything it
// generates that also needs to be finished before I unpin it is underneath it in the pinned section." And: "Same with when
// the bridge starts client threads... we always want it to be parent threads. If needed, the threads can detach themselves
// and reattach their children properly, so this works without me having to do anything." And: "You can update the skills in
// the bridge so this happens automatically going forward.") CLIENT THREADS ARE TOP-LEVEL THREADS. The bridge cannot detach
// another thread (the app lets only the thread that started it, or the thread itself, do it), so the thread detaches itself:
// every prompt a new client thread opens with (each `kickoffs` argument, a chip, a Start card) carries TOP_LEVEL_STEP as its
// second paragraph (`withTopLevelStep`), `kickoffs` tells the model to detach each thread right after start_session, and an
// update into a client thread the app shows as a child (`isChildThread`) carries the step too. ⛔ No signature moves: each
// is made from what it was made from before (`signatureOf` from the item, a prompt compared without the step).
// (0.7.44, Rob 2026-11-10: "The bridge should probably know when it pins a client thread to make sure it's top level. It can
// automatically do that every time." Then: "It connects to a thread.") A client thread the bridge links or pins that the app
// shows as a child, and a child under a pinned client thread that is not that client's own work, is sent DETACH_SELF_NOTE
// once (`topLevelPass`), under the guards an update by itself has.
// ⛔ (0.7.108) Except a thread the person placed under its parent in the sidebar: that is their choice, and the app refuses its
// detach. Nothing the app answers tells it apart, so the refusal is the word of it: the thread that gets it puts itself on
// record (`mm.userPlaced`, the `tool.call` hook on detach_session), a refusal from before is found in the app's transcripts
// (`userPlacedNow`), and no note, update step or press step goes to a thread on record again. Law Office of Marta Kingsley's
// thread had been asked four times (11-11 to 12-04), a turn each time.
// ⛔ (0.7.44, Rob 2026-11-10, of the client threads still pinned after a switch: "they can be updated, and we can keep them...
// but they should at least all be parents. The bridge should update them if they still need to be pinned, and if they don't
// need me, they should be unpinned." Then: "Unless I had them pinned in the profile I'm switching from." Then: "if it looks
// like I finished what I was working on there, you can unpin them.") A switch's handover keeps the pin of a client thread
// whose thread in the profile left he pinned himself and did not finish (`recordLooksFinished`): see "(1)" in `reconcile`.
// And the switch line rides on the first prompt after a switch, by the account the session runs in (`awayNote`).
//
// ⛔ (0.7.49, Rob 2026-11-11: "In the little panel that shows up above the command bar I'm typing in right now, it always has a
// thing that says "Open the side panel." But the side panel is almost always open automatically as soon as the bridge connects.
// We don't need to have something cluttering up that space telling us to open the side panel, or that button there. I don't
// think.") THE BAND OFFERS THE SIDE PANE ONLY WHERE IT WILL NOT OPEN BY ITSELF. In a client's own thread the waiting line
// (`waitingLine`), its Open the side pane button and the Drafts button are drawn only while the person's close of the pane for
// that client stands (`MmSession.closed`, which `opensBySelf` reads): the one case where the pane does not open itself again.
// Otherwise the band draws none of the three (`bandLine`). The band is drawn again when the person closes the pane
// (`rememberClose`) and when the pane opens again (`openPane`, every open of the bridge's, which ends the close, as `autoPane`
// always did). The chat's one notice that a package waits (`tellWaiting`) is as it was.

// Keep equal to .claude-plugin/plugin.json; scripts/release.mjs checks it. (0.7.19) Exported for the tests alone: the lease
// another session of this same version holds.
export const VERSION = '0.7.197'
const CLIENT_HEADER = { 'X-MM-Client': `mm-bridge/${VERSION}` }
const VIEW = { plugin: 'mm-bridge', key: 'view' } as const
const QUEUE = { plugin: 'mm-bridge', key: 'queue' } as const
const NOTICE = { plugin: 'mm-bridge', key: 'notice' } as const
const BAND = { plugin: 'mm-bridge', key: 'band' } as const
const FOLDS = { plugin: 'mm-bridge', key: 'folds' } as const
/** (0.7.34) The pane's Team now, from the store (`drawTeam`). */
const TEAMNOW = { plugin: 'mm-bridge', key: 'teamNow' } as const
/** (0.7.158) The pane's System health, from the store (`healthRead`), and when this thread next looks at it. */
const HEALTH = { plugin: 'mm-bridge', key: 'health' } as const
const HEALTH_AGAIN = { plugin: 'mm-bridge', key: 'healthAgain' } as const
/** (0.7.169) The HQ dashboard in the pane, from the store (`hqTick`), and when this thread next looks at it. */
const HQ = { plugin: 'mm-bridge', key: 'hq' } as const
const HQ_AGAIN = { plugin: 'mm-bridge', key: 'hqAgain' } as const
/** (0.7.53) The pane's Working manually in browser part, from the store (`drawBrowser`). */
const BROWSER = { plugin: 'mm-bridge', key: 'browser' } as const
/** (New people) This thread's own presses on `New people`: the open picker, presses in flight, what OW refused. */
const PEOPLE = { plugin: 'mm-bridge', key: 'people' } as const
/** (0.6.0) This thread's Tracking part of the pane: its current project, the pane's title, the lines. */
const TRACK = { plugin: 'mm-bridge', key: 'track' } as const
/** (0.6.0) The band's line for a thread not tracked to a client yet. */
const NUDGE = { plugin: 'mm-bridge', key: 'nudge' } as const
/** (0.7.73) The "You" strip, as this thread last worked it out. */
const YOU = { plugin: 'mm-bridge', key: 'you' } as const
/** (0.7.85) Today's numbers, from the store (`drawStats`). */
const STATS = { plugin: 'mm-bridge', key: 'stats' } as const
/** (0.7.103) The usage band at the very top of the pane, from the store (`drawUsage`). */
const USAGE = { plugin: 'mm-bridge', key: 'usage' } as const
/** (0.7.117) The threads whose bridge stopped in a running process, from the store (`drawStopped`): the band and the pane's rows say so. */
const STOPPED = { plugin: 'mm-bridge', key: 'stopped' } as const
/** (0.7.181) The clients that need the person and are pinned nowhere (`drawNotPinned`): the section at the top of the pane. */
const NOT_PINNED = { plugin: 'mm-bridge', key: 'notPinned' } as const
/** (0.7.0) The band's line for a client's thread whose work matches no line on the quote. */
const LINE = { plugin: 'mm-bridge', key: 'lineAsk' } as const

let pressCount = 0
/** The one sync this session owes after a reply draft was sent or discarded in it (askSync): its timer, or none. */
let askTimer: { cancel: () => void } | null = null
/**
 * The feed this session read last: when, and the sync record the pass over it stored (`wrote`, as stored). A
 * press takes it again only while it is younger than FEED_REUSE_MS AND the store still holds that very
 * record: no other session has synced since, so the list drawn from it is the list drawn now (S2).
 */
let recent: { at: number; feed: Feed; wrote: string } | null = null

/**
 * A write that failed after the person's act went (an Update's message, a chip): noted where the bridge's
 * other errors go, the heartbeat file the timer's and registration's errors go to. Never swallowed silently.
 */
async function noteFailure($: EngineInterface, what: string, err: unknown): Promise<void> {
  await beat($, { ok: false, writeError: short(`${what}: ${errorText(err)}`, 300) })
}

// ---------------------------------------------------------------- (0.5.5) a newer mod installed on this machine

/**
 * (0.5.5, Rob 10-14: the band "could also say when there's an update and they need to restart their Claude Code")
 * Whether a later mm-bridge than the one this thread runs (VERSION) is installed on this machine. Two ways, both
 * read, the later version wins:
 *   (a) the plugin cache: the version folders beside this plugin's own (`$.plugin.root`, the engine's word for the
 *       directory holding plugin.json, whose parent holds one folder per installed version), listed with `$.fs.list`;
 *       else `~/.claude/plugins/cache/massmarket/mm-bridge`;
 *   (b) the store: each running thread writes the version it runs (`mm.versions`); any reported in the last day.
 * At most once in VERSION_EVERY_MS for a session. Nothing is called on the app.
 */
async function checkVersions($: EngineInterface): Promise<void> {
  const now = await $.clock.now()
  const id = await instanceId($)
  const was = newerMod.get(id)
  if (was && now - was.at < VERSION_EVERY_MS) return
  const me = await knownSelf($)
  const versions = await storeGet<Record<string, { version?: unknown; at?: unknown }>>($, 'mm.versions', {})
  if (me && (versions[me]?.version !== VERSION || !(now - Number(versions[me]?.at) < VERSION_REPORT_MS))) {
    await patchStore<Record<string, { version?: unknown; at?: unknown }>>($, 'mm.versions', {}, fresh => {
      fresh[me] = { version: VERSION, at: now }
      for (const [sid, v] of Object.entries(fresh)) if (!v || !(now - Number(v.at) <= DAY_MS)) delete fresh[sid]
    }).catch(() => {})
  }
  let newest = VERSION
  for (const v of await installedVersions($)) if (isNewerVersion(v, newest)) newest = v
  for (const v of Object.values(versions)) if (v && now - Number(v.at) <= DAY_MS && isNewerVersion(v.version, newest)) newest = String(v.version)
  // (0.7.19) and the newest later one that has run here lately: a cache folder alone is not a bridge that runs
  let ran = VERSION
  for (const v of Object.values(versions)) if (v && now - Number(v.at) <= RAN_HERE_MS && isNewerVersion(v.version, ran)) ran = String(v.version)
  newerMod.set(id, { version: newest === VERSION ? '' : newest, at: now, ran: ran === VERSION ? '' : ran })
}

/** (0.7.10) /mm restore <client> (and the mm tool's `restore`): Restore thread for the client named, then the list brought up to date. */
async function restoreCommand($: EngineInterface, arg: string): Promise<string> {
  if (!arg) return 'Name the client: /mm restore <client>.'
  const last = await syncedList($, 'restore')
  const found = clientsNamed(arg, listedIn(last))
  if (found.length > 1) return severalClients(arg, found)
  const it = found[0]
  if (!it) return noClient(arg)
  const said = await restoreThread($, it, last)
  await refreshList($).catch(err => refreshFailed($, `restore: ${errorText(err)}`))
  return said
}

async function fetchFeed($: EngineInterface): Promise<Feed> {
  const held = await token($)
  const init = { headers: { Authorization: `Bearer ${held}`, ...CLIENT_HEADER, ...(await machineHeader($)) } }
  // Mail back to 24 business hours before the list's floor, at least 168 and at most 720 business hours
  // (mailLookbackHours, from this fetch's own now): it asks for 168 until Thu 2026-10-22 12:00 AM ET, and more
  // only after that, once OW takes up to 720 (an OW that still caps at 168 answers 400)
  const now = await $.clock.now()
  const r = await $.http.fetch(`${EXT}/closeout?mail_hours=${mailLookbackHours(now)}`, init).catch((err: unknown) => {
    throw new FeedReadError(errorText(err), true)
  })
  const failed = () => new FeedReadError(`closeout HTTP ${r.status}: ${short(r.text, 160)}`, r.status >= 500)
  if (!r.ok) throw failed()
  const feed = JSON.parse(r.text) as Feed | null
  // ⛔ A 200 that is not a feed (neither `tickets` nor `mail` in it) is a failed call, not "nobody needs
  // you": read as an empty feed it would take every pin off and rename every thread "clear".
  if (!feed || typeof feed !== 'object' || !('tickets' in feed || 'mail' in feed)) throw failed()
  // ⛔ (0.7.130, build runs) the latest morning raise at or before this read, on this computer's setting (`/mm build-raise`): a
  // build run still open past it is raised again (`raisedFresh`)
  const raised = raiseMoment(now, raiseSettingOf(await $.store.get(BUILD_RAISE_KEY)))
  if (Number.isFinite(raised)) feed.build_raise_at = raised
  await keepPace($, feed, now)
  await keepStops($, feed, now)
  // (0.7.55) whose token it was read with, for the sync record made from it (`storeLast`)
  feedHolder.set(feed, sigHash(held))
  recent = { at: await $.clock.now(), feed, wrote: '' }
  return feed
}

/**
 * The feed for a press's refresh (S2): the one this session read last, while it is younger than
 * FEED_REUSE_MS and the store still holds the sync record made from it; else OW is asked again, with one
 * more try (`fetchFeedTwice`).
 */
async function recentFeed($: EngineInterface): Promise<Feed> {
  const r = recent
  if (r?.wrote && (await $.clock.now()) - r.at < FEED_REUSE_MS && JSON.stringify(await storeGet<Last | null>($, 'mm.last', null)) === r.wrote) return r.feed
  return fetchFeedTwice($)
}

/**
 * (0.5.17; Rob, 10-19: OW's closeout feed answered 500 now and then, and a press that met one
 * drew "Couldn't refresh the list") A press's refresh asks OW ONE more time, at once, when the first read got
 * a 5xx or no answer at all. Anything else (a 4xx, a 200 that is not a feed, no tracker token) is not tried
 * again, and neither is the second read: its failure is the press's, as before. Only `recentFeed` reads
 * through here: ⛔ the timer's sync, and the reads that guard a send (Update, Claim, an update sent by
 * itself), read once, as before.
 */
async function fetchFeedTwice($: EngineInterface): Promise<Feed> {
  try {
    return await fetchFeed($)
  } catch (err) {
    if (!(err instanceof FeedReadError && err.retryable)) throw err
    return fetchFeed($)
  }
}

/**
 * ⛔ (0.7.20, measured 2026-11-04: Swift Process Solutions' and Walden Law's threads here were past the app's 60 most recent,
 * so `ownHere` never saw them and `kickoffs` offered to start new ones) The open threads past the app's list that may be a
 * missing client's own here by the bridge's name for it, asked for by id: those the bridge has named (`mm.titles` keeps
 * their own names: the index of what it named, on this computer for every profile), whose record is in this profile's
 * folder by the listing (no file opened), not in the app's list, and not one `skip` rules out. The ones whose name named a
 * missing client last time are asked first, then the rest, the newest record first; at most `budget` app calls in all, and
 * none more once the app does not answer. Before them, each missing client's link that nothing asked about in this pass
 * (`unseenLink`) is asked for, and `openHere` says whether it is open here. Reads the app and its records only; writes
 * nothing but `mm.namedHere`.
 */
async function namedBeyond(
  $: EngineInterface,
  o: {
    missing: readonly string[]
    links: Readonly<Record<string, string>>
    titles: Readonly<Record<string, string>>
    live: ReadonlyMap<string, AppThread>
    records: ReturnType<typeof recordReader>
    nameOwners: ReadonlyMap<string, ReadonlySet<string>>
    namedIn: (title: string | undefined) => string | undefined
    budget: number
    openHere: Map<string, boolean>
    skip: (sid: string) => boolean
    unseenLink: (sid: string) => boolean
  },
): Promise<AppThread[]> {
  let left = o.budget
  for (const pid of o.missing) {
    const was = o.links[pid]
    if (was === undefined || !o.unseenLink(was) || o.openHere.has(was)) continue
    if (left <= 0) return []
    left--
    const said = await askApp($, was)
    // (the app did not answer: nothing more is asked of it in this pass, and the link stays as it is)
    if (said === 'unknown') return []
    o.openHere.set(was, typeof said === 'object')
  }
  /** The names of the clients missing a thread here, as `nameKey` keys them. */
  const wanted = new Set<string>()
  for (const [key, of] of o.nameOwners) if (o.missing.some(pid => of.has(pid))) wanted.add(key)
  const seen = await storeGet<Record<string, NamedSeen>>($, 'mm.namedHere', {})
  const candidates: Array<{ sid: string; m: number; likely: boolean }> = []
  for (const sid of Object.keys(o.titles)) {
    if (!THREAD_ID.test(sid) || o.live.has(sid) || o.skip(sid)) continue
    const m = await o.records.hereAt(sid)
    if (m === undefined) continue
    const was = seen[sid]
    const same = Boolean(was) && typeof was === 'object' && was.m === m
    if (same && !wanted.has(String(was?.c))) continue
    candidates.push({ sid, m, likely: same })
  }
  candidates.sort((a, b) => Number(b.likely) - Number(a.likely) || b.m - a.m)
  const found: AppThread[] = []
  const noted: Record<string, NamedSeen> = {}
  for (const c of candidates) {
    if (left <= 0) break
    left--
    const said = await askApp($, c.sid)
    if (said === 'unknown') break
    noted[c.sid] = { m: c.m, c: typeof said === 'object' ? (o.namedIn(said.title) ?? '') : '' }
    if (typeof said === 'object') found.push(said)
  }
  if (Object.keys(noted).length) {
    await patchStore<Record<string, NamedSeen>>($, 'mm.namedHere', {}, fresh => {
      for (const [sid, n] of Object.entries(noted)) {
        delete fresh[sid]
        fresh[sid] = n
      }
      capped(fresh, NAMED_SEEN_MAX)
    }).catch(err => noteFailure($, 'the record of named threads', err))
  }
  return found
}

/**
 * (0.7.11) The newest message from each client that the bridge knows of: the feed's (`clientActivity`) and what it kept
 * from earlier feeds (`mm.activity`, client → ms), a time older than ACTIVE_WINDOW_MS dropped. A mail row leaves the feed
 * once it is answered; what it said of the client stays here for the rest of the window. Written only when this feed
 * says something newer, or a kept time ran out.
 */
async function knownActivity($: EngineInterface, feed: Feed, now: number): Promise<Map<string, number>> {
  const seen = clientActivity(feed)
  const raw = await storeGet<Record<string, unknown>>($, 'mm.activity', {})
  const stored = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
  const out = new Map<string, number>()
  for (const [pid, at] of Object.entries(stored)) if (isUuid(pid) && isRecent(Number(at), now)) out.set(pid, Number(at))
  let changed = Object.keys(stored).length !== out.size
  for (const [pid, at] of seen) {
    if (!isRecent(at, now) || at <= (out.get(pid) ?? 0)) continue
    out.set(pid, at)
    changed = true
  }
  if (changed) {
    await patchStore<Record<string, number>>($, 'mm.activity', {}, fresh => {
      for (const k of Object.keys(fresh)) if (!isUuid(k) || !isRecent(Number(fresh[k]), now)) delete fresh[k]
      for (const [pid, at] of out) if (!(Number(fresh[pid]) >= at)) fresh[pid] = at
      for (const k of Object.keys(fresh).sort((a, b) => Number(fresh[b]) - Number(fresh[a])).slice(ACTIVITY_MAX)) delete fresh[k]
    }).catch(err => noteFailure($, 'the activity record', err))
  }
  return out
}

/**
 * One pass over a feed: threads link themselves, the linked clients' threads are pinned and named up to
 * the cap (a thread the person acted on in the last day first, and never dropped by the cap), the rest
 * are let go, and every client gets its recommendation. `known` carries the pairs of an earlier pass of
 * the same feed: the app's records are looked at once per feed. (0.7.20) `deep`: the pass `kickoffs` runs before it hands
 * out a client with no thread here, which may ask the app for up to KICKOFF_NAMED_LOOKUPS threads past its list.
 * ⛔ Sends nothing and starts nothing.
 */
async function reconcile($: EngineInterface, read: Feed, known?: Pairs, opts: { deep?: boolean; readOnly?: boolean } = {}): Promise<Pass> {
  const now = await $.clock.now()
  const member = memberText(read.member)
  // (0.7.177) the threads the person's own servers hold, read once a pass (devices.ts): what each rule below goes by, first this one
  const serverHome = await serverHomeOf($, { ...owOf($, now), member: async () => (member ? member.toLowerCase() : null), key: () => profileKeyOf($) })
  // ⛔ (0.7.198) our own outreach's tickets are the outreach thread's while that runs on a server (departments.ts)
  const feed = withoutOutreach(read, heldThere(serverHome, SELF_FUNNEL, now))
  // (0.7.143, chip routing) the server's room as the feed carries it, for `routeNow`; none sent, none kept
  await $.store.set(SERVER_ROOM_KEY, serverRoomOf(feed.server_room)).catch(() => {})
  // Lists, a client in exactly one. Only `items` pins and is counted. Clients whose reply drafts a teammate holds are
  // listed under the list, closed. ⛔ (0.7.12, Rob 2026-10-30: "We shouldn't be considering anything that's older than
  // the cutoff date") A client whose only items were due before the cut (`listCutoff`) is in none of them: as a client
  // with nothing, its thread clears. Until 0.7.12 it was listed under Older, its thread named with how late it was.
  // ⛔ (0.7.145, token fix 6) the thread list first: internal items go to their department's thread (departments.ts)
  const listed = await sessions($)
  const live = new Map((listed?.threads ?? []).map(s => [s.sessionId, s] as const))
  // (0.7.160) and to a lane's own thread; the thread linked to the internal project is Sales and outreach's
  const laneRecord = async (key: string): Promise<Record<string, string>> => (listed !== null && mayLane(feed) ? await storeGet<Record<string, string>>($, key, {}) : {})
  const { lists, depts, lanes } = listed === null ? { lists: buildLists(feed, now), depts: [] as DeptPart[], lanes: [] as DeptPart[] } : routeSync(feed, now, live.values(), await laneRecord('mm.links'), await laneRecord('mm.marked'))
  // ⛔ (0.7.12, the coordinator for Rob, 2026-10-30: "the bridge never touches a pin you made") the clients the cut alone
  // cleared: their threads clear as any other's, but a pin the person put there stays. Used for that and nothing else.
  const pastCut = pastCutClients(feed, now)
  const items = lists.queue
  const quiet = lists.teammate
  /** (R8) Clients whose package waits for the server's check of our newer send: in no list, their threads named for it and not pinned. */
  const checking = lists.checking
  /** The other lists as the sync record keeps them: only when somebody is in them. */
  const also = {
    ...(lists.teammate.length ? { teammate: lists.teammate } : {}),
    ...(checking.length ? { checking } : {}),
    // (0.7.184) and where the person's new client threads open, as this feed says it: nothing when it does not
    ...workOnKept(feed),
  }
  /** (0.7.27) What his page leaves out goes by this, on a redraw from the stored sync too. */
  const founderMark = feed.role === 'founder' ? { founder: true as const } : {}
  // (0.7.188) and which of the list are no client's: the side panel's late counts leave them out, as the Remote Control name does
  const notClients = new Set([...internalProjects(feed), ...INTERNAL_PROJECTS, ...ownerPrivateProjects(feed).map(p => p.projectId)])
  const ownListed = items.filter(it => it.internal === true || notClients.has(it.projectId)).map(it => it.projectId)
  const ownMark = ownListed.length ? { own: ownListed } : {}
  const projects = feedProjects(feed)
  /** (New people) Who wrote to us and matched no project (the founder's and a PM's feed only), and where Route can send them: kept only while there is somebody. */
  const people = peopleRows(feed, now)
  const newPeople = people.length ? { people, routeTo: routeChoices(feed) } : {}
  const feedThreads = feedThreadsOf(feed)
  const before = await storeGet<Last | null>($, 'mm.last', null)
  /**
   * The recommendation the last sync gave a client, in its words and without its thread: for a client whose thread cannot
   * be seen now. (0.7.10) `restorable`: with its own archived thread too, where no link is looked at (no list).
   */
  const carried = (it: QueueItem, restorable = false): Recommendation => {
    // (a sync by an older version stored the state under `action`)
    const was = before?.recs?.[it.projectId] as (Partial<Recommendation> & { action?: unknown }) | undefined
    const state = was?.state ?? was?.action
    const known = state === 'update' || state === 'start' || state === 'current'
    if (!was || !known || typeof was.reason !== 'string') return recommend([], undefined, now)
    // (0.7.177) `on your server` is the server's word at that sync, never carried: `held` asks for it again, below
    if (readMark(was.server)?.how === 'here') return recommend([], undefined, now)
    // whether the client has no thread at all is carried too: a thread that cannot be seen now is still a thread
    const fresh = was.state !== undefined ? was.fresh === true : state === 'start' && !was.target
    // (0.7.10) and a client whose own thread is archived keeps its Restore
    const archived = restorable && state === 'start' && typeof was.archived === 'string' && THREAD_ID.test(was.archived) ? was.archived : undefined
    return { state: state as RowState, reason: was.reason, ...(fresh ? { fresh: true as const } : {}), ...(archived ? { archived } : {}) }
  }
  // (0.7.11, Rob 2026-10-30: "I don't think we need to be creating threads for people that haven't been active or sent us
  // anything for more than a couple months ... But I don't want to break the system's ability to give me a chip to start a
  // thread when that's needed.") Which clients may have a new thread: ACTIVE ones (something of theirs waiting now, or a
  // message from them in the last ACTIVE_WINDOW_MS, by the feed and what the bridge kept of earlier feeds) and ones with
  // something due for the person. A teammate's late ticket, a phase date, an undated or an internal ticket never counts.
  // Every other client keeps its row, with no Start (`dormant`); a new message from it lifts that on the next sync.
  /** (0.7.11) The newest message from each client that the bridge knows of. */
  const lastFrom = await knownActivity($, feed, now)
  const internalNow = internalProjects(feed)
  const canStart = (it: QueueItem): boolean => mayStart(it, lastFrom.get(it.projectId), now, internalNow.has(it.projectId) || INTERNAL_PROJECTS.has(it.projectId))
  /**
   * ⛔ (0.7.177, Rob 2026-12-27: "the start missing threads should be accurate no matter if the client threads are open on my mac or the
   * server, it needs to be based off the profile im in") What the one rule says of a client's thread on the person's own servers (`serverHome`
   * above; `holdOf`, server-home.ts). It is undefined for a person with no server: nothing below changes.
   */
  /**
   * (0.7.177) A client's recommendation with the server's word on it: held there, it is that word alone; otherwise the ordinary one, marked.
   * ⛔ A non-client project with a live thread `here` keeps the ordinary one, unmarked: its threads are the person's (`onServer`).
   */
  const held = (it: QueueItem, ordinary: () => Recommendation, here = false): Recommendation => {
    const mark = holdOf(serverHome, it.projectId, now)
    if (!mark || (mark.how === 'here' && here && (internalNow.has(it.projectId) || INTERNAL_PROJECTS.has(it.projectId)))) return ordinary()
    return mark.how === 'here' ? { state: 'current', reason: markWords(mark), server: mark } : { ...ordinary(), server: mark }
  }
  /**
   * (0.7.177) The pin of a client whose thread a server holds: what that server's report says, or that it said nothing. (0.7.191) `hereToo`:
   * its thread on this computer is pinned, and then the server's has none on purpose (Rob, 2026-12-30: "we just only need one of each pinned at
   * any given time"): pinned, never a miss.
   */
  const pinThere = (pid: string, hereToo: boolean): RowPin => {
    if (hereToo) return { pinned: true }
    const row = serverHome?.threads[pid.toLowerCase()]
    // (0.7.191, Rob 2026-12-30: "If they need me, they should always be pinned, even if they're private.") a private one is read like any other,
    // and only a server's job from before that, which said nothing of its pin, leaves it at that
    if (row?.private && row.pinned === undefined) return { pinned: false, why: 'server_private' }
    return row?.pinned === true ? { pinned: true } : { pinned: false, why: row?.pinned === false ? 'server' : 'server_unknown' }
  }
  /** (0.7.11) A `start` for a client that may have no new thread: no Start on its row. */
  const quietened = (it: QueueItem, rec: Recommendation): Recommendation => (rec.state === 'start' && !rec.archived && !canStart(it) ? { ...rec, dormant: true } : rec)

  // ⛔ (0.7.177) `/mm pause` (`pausedPass`): the list as OW has it now, on the links and threads as they are, and out again before
  // anything below. No pin, name, link, lookup, note, alert or report of any kind: the store's sync record and the pane alone.
  if (opts.readOnly && listed !== null) {
    const linked = await storeGet<Record<string, string>>($, 'mm.links', {})
    const given = await storeGet<Record<string, Sent>>($, 'mm.sent', {})
    const threadOf = (pid: string): AppThread | undefined => {
      const s = live.get(linked[pid] ?? '')
      return s && !s.isArchived ? s : undefined
    }
    const index = threadIndex(feedThreads, {})
    const found = (it: QueueItem): Recommendation => {
      const had = given[it.projectId]
      const own = threadOf(it.projectId) ? clientThreads(it.projectId, linked, feedThreads, {}, live, {}, index).filter(t => t.sid === linked[it.projectId]) : []
      if (own.length) return recommend(own, undefined, now, { sent: had, signature: had && hasWaiting(had.sig, it) ? had.sig : signatureOf(it) })
      return { ...carried(it, true), ...(storedRec(before, it.projectId)?.away ? { away: true as const } : {}) }
    }
    const recs: Record<string, Recommendation> = {}
    for (const it of [...items, ...quiet, ...checking]) recs[it.projectId] = held(it, () => quietened(it, found(it)), threadOf(it.projectId) !== undefined)
    const rowPins: Record<string, RowPin> = {}
    // who needs the person, as a whole pass counts them: a question or an open box in the client's thread counts whatever is due, and one
    // held off by a scheduled wait (`Last.held`, as the last whole pass left it) does not
    const said = declaredOf(await storeGet<unknown>($, 'mm.waiting', {}))
    // (0.7.182) and one queued on their server, as its report says now (never a non-client project with a live thread here: its pin is read here)
    const ownHere = (pid: string): boolean => threadOf(pid) !== undefined && (internalNow.has(pid) || INTERNAL_PROJECTS.has(pid))
    const heldNow = heldWith(before?.held, items.map(it => it.projectId).filter(pid => !ownHere(pid)), serverHome, now)
    for (const it of items) {
      const pid = it.projectId
      const own = linked[pid] ?? ''
      const asks = (Object.hasOwn(said, own) && said[own]?.answered === undefined) || before?.boxes?.[own] !== undefined
      if (!asks && (!pinsFor(it, now) || heldNow?.[pid] !== undefined)) continue
      const s = threadOf(pid)
      const [there, was] = [heldThere(serverHome, pid, now) && !ownHere(pid), before?.rowPins?.[pid]]
      if (there) rowPins[pid] = pinThere(pid, s?.pinned === true)
      else if (s) rowPins[pid] = s.pinned ? { pinned: true } : was && !was.pinned ? was : { pinned: false }
      else if (was) rowPins[pid] = was
    }
    const away = (Array.isArray(before?.away) ? before.away : []).filter(a => a && typeof a.projectId === 'string' && !heldThere(serverHome, a.projectId, now))
    // (0.7.181) with the clients pinned on their server (server-pins.ts), as in a whole pass
    const pinned = new Set(Object.values(linked).filter(sid => live.get(sid)?.pinned === true)).size + pinnedThere(rowPins, pid => heldThere(serverHome, pid, now), pid => live.get(linked[pid] ?? '')?.pinned === true)
    // (what only a whole pass finds out stays as the last one left it)
    const kept = Object.fromEntries((['boxes', 'pinRefused', 'nameRefused', 'asks', 'serverAsks', 'alerted', 'chipsGone'] as const).filter(k => before?.[k] !== undefined).map(k => [k, before?.[k]])) as Partial<Last>
    const last: Last = { ...kept, ...(heldNow ? { held: heldNow } : {}), at: now, member, items, ...also, ...founderMark, ...ownMark, pinned, recs, projects, ...newPeople, rowPins, ...(depts.length ? { depts } : {}), ...(lanes.length ? { lanes } : {}), ...(away.length ? { away } : {}), ...(serverHome ? { server: serverHome } : {}) }
    await storeLast($, feed, last)
    const rowsOf = (list: readonly QueueItem[], needsYou = false): Row[] => list.map(it => rowFor(it, recs[it.projectId] as Recommendation, now, { needsYou }))
    await showQueue($, member, items, rowsOf(items, true), pinned, now, { teammate: rowsOf(lists.teammate.filter(it => !teamLateOnly(it))), checking: rowsOf(checking), team: teamPane([...items, ...quiet, ...checking], now) }, now, last)
    return { last, live, pairs: {}, listed: false, unseen: new Set() }
  }

  // No thread list here (a terminal session, or an answer from the app that is not a list of threads): the
  // list of clients is shown, each with the recommendation the last sync in the app gave it, and nothing
  // about threads is touched. Links, pins, unlink records and stored titles stay exactly as they are.
  // ⛔ No recommendation carries a thread: with no list there is nothing for Update to act on.
  if (listed === null) {
    const recs: Record<string, Recommendation> = {}
    for (const it of [...items, ...quiet, ...checking]) recs[it.projectId] = held(it, () => quietened(it, carried(it, true)))
    // (0.7.177) and none of them is a client whose thread a server of theirs holds
    const stillGone = Array.isArray(before?.away) ? before.away.filter(a => !a || typeof a.projectId !== 'string' || !heldThere(serverHome, a.projectId, now)) : []
    // (0.7.11) with no list, where each client's thread is cannot be told: the away clients the last sync found are kept
    const last: Last = { at: now, member, items, ...also, ...founderMark, ...ownMark, pinned: before?.pinned ?? 0, recs, projects, ...newPeople, ...(stillGone.length ? { away: stillGone } : {}), ...(serverHome ? { server: serverHome } : {}), ...(before?.asks?.length ? { asks: before.asks } : {}), ...(before?.chipsGone?.length ? { chipsGone: before.chipsGone } : {}), ...(before?.serverAsks?.length ? { serverAsks: before.serverAsks } : {}), ...(before?.notPinned ? { notPinned: before.notPinned } : {}), ...(before?.alerted !== undefined ? { alerted: before.alerted } : {}) }
    await storeLast($, feed, last)
    const rowsOf = (list: readonly QueueItem[], needsYou = false): Row[] => list.map(it => rowFor(it, recs[it.projectId] as Recommendation, now, { needsYou }))
    // (0.7.21) a client listed by the founder's teammates' late tickets alone is Team · late's, not With a teammate's
    await showQueue($, member, items, rowsOf(items, true), last.pinned, now, { teammate: rowsOf(lists.teammate.filter(it => !teamLateOnly(it))), checking: rowsOf(checking), team: teamPane([...items, ...quiet, ...checking], now) }, now, last)
    // (0.6.0) a terminal session's own current project, by the feed's rows for its session: no thread is touched
    if (!known) await currentPass($, { now, links: {}, was: {}, moved: [], live, gone: new Set(), feedThreads, pairs: {}, complete: false, lookups: LOOKUPS_PER_SYNC }).catch(() => {})
    return { last, live, pairs: known ?? {}, listed: false, unseen: new Set() }
  }

  const links = await storeGet<Record<string, string>>($, 'mm.links', {})
  const pins = await storeGet<Record<string, Pin>>($, 'mm.pins', {})
  /** (R18) The internal projects, and whether a pin record is on one: the bridge never unpins such a thread. */
  const internal = internalProjects(feed)
  const internalPin = (pin: Pin | undefined): boolean => Boolean(pin && (pin.internal === true || internal.has(pin.projectId)))
  /**
   * ⛔ (0.7.140, Rob 2026-12-15: "If I had it pinned and was working on it, that means I felt like I needed to finish it before I
   * unpinned it, and I manage the non-client threads.") A NON-CLIENT THREAD'S PIN IS NEVER TAKEN OFF BY THE BRIDGE, its own pin
   * included: Massmarket's internal projects (the feed's `internal` ones and INTERNAL_PROJECTS) and the founder's own private
   * projects. The bridge may still pin one (Rob: "Claude may still pin a non-client thread when Rob must act in it"); once it is
   * pinned, only the person unpins it. Client threads are unchanged: the bridge pins and unpins them.
   */
  const privateNow = new Set(ownerPrivateProjects(feed).map(p => p.projectId))
  const nonClientProject = (pid: string | undefined): boolean => pid !== undefined && (internal.has(pid) || INTERNAL_PROJECTS.has(pid) || privateNow.has(pid))
  const nonClientPin = (pin: Pin | undefined): boolean => Boolean(pin && (internalPin(pin) || nonClientProject(pin.projectId)))
  /**
   * ⛔ (0.7.178) A thread on this computer whose client or private project a server of theirs holds: an old copy. The bridge puts nothing
   * new on it: no pin, name or return from the archive. (0.7.177 left the founder's private projects out, so the old copy of one was
   * pinned again here while its thread ran there.) Never an internal project: it has several threads, and the one here may be in use.
   */
  const heldCopy = (pid: string | undefined): boolean => pid !== undefined && heldThere(serverHome, pid, now) && !internal.has(pid) && !INTERNAL_PROJECTS.has(pid)
  /** ⛔ (0.7.197) Unless they write in it: then it is no old copy, and its pin and name go by the usual rules (`inUseHere`). */
  const wroteIn = serverHome && Object.keys(links).some(pid => heldCopy(pid)) ? await storeGet<Seen>($, 'mm.seen', {}) : {}
  const oldCopy = (pid: string | undefined): boolean => heldCopy(pid) && !inUseHere(wroteIn[links[pid as string] ?? '']?.human, now)
  /**
   * ⛔ (0.7.177) A client whose thread a server of theirs holds: nothing is done to an old thread of it on this computer (no pin, name,
   * update or return from the archive), and the bridge's own pin comes off it. Never a non-client project: its threads are the person's.
   */
  const onServer = (pid: string | undefined): boolean => oldCopy(pid) && !nonClientProject(pid)
  /** (R18; fix round 1, L8) What an unpin becomes on an internal project's thread. ⛔ (0.7.140) Nothing comes off: no unpin. */
  const unpinFor = (it: QueueItem, unpin: 'ours' | 'any'): 'ours' | 'any' | false => (it.internal || nonClientProject(it.projectId) ? false : unpin)
  /** A pin record for a client: (R18) marked when the client is internal. */
  const pinOf = (it: QueueItem, byUs: boolean): Pin => ({ projectId: it.projectId, client: it.client, byUs, ...(it.internal || internal.has(it.projectId) ? { internal: true as const } : {}) })
  const unlinked = await storeGet<Record<string, number>>($, 'mm.unlinked', {})
  const titles = await storeGet<Record<string, string>>($, 'mm.titles', {})
  const acted = await storeGet<Acted>($, 'mm.acted', {})
  const auto = await storeGet<Auto>($, 'mm.auto', {})
  const sent = await storeGet<Record<string, Sent>>($, 'mm.sent', {})
  const released = await storeGet<string[]>($, 'mm.released', [])
  const unpinned = await storeGet<Record<string, Unpinned>>($, 'mm.unpinned', {})
  /** (0.5.3) The linked threads whose client's clear this bridge has already acted on, with when: unpinned once per clear. */
  const cleared = await storeGet<Record<string, number>>($, 'mm.cleared', {})
  /** The client each thread's [mm-link] marker named: never a thread the bridge links to another by itself. */
  const marked = await storeGet<Record<string, string>>($, 'mm.marked', {})
  /** (0.5.10) When each thread's marker was recorded, where it is known: R1b's dated evidence. */
  const markedAt = await storeGet<Record<string, number>>($, 'mm.markedAt', {})
  /**
   * The shared maps as this pass read them. ⛔ The pass never writes one of them back whole: at its end each
   * gets only what the pass itself changed, over a fresh copy (`applyChanges`). Its app calls take seconds,
   * and a thread started meanwhile writes its own link into the same map (B1).
   */
  const was = { links: copyOf(links), pins: copyOf(pins), titles: copyOf(titles), auto: copyOf(auto), unpinned: copyOf(unpinned), cleared: copyOf(cleared), released: Array.isArray(released) ? [...released] : [] }
  /**
   * ⛔ (0.7.68, Rob 2026-11-23: "it depends on what the question is and how important it is I answer it") What each client's thread
   * declared it waits on (`mm waiting`), as this pass read it, and that read again: only what this pass changes is written back
   * (`applyChanges`), so a declaration a thread makes while the pass waits on the app stands.
   */
  const declared = declaredOf(await storeGet<unknown>($, 'mm.waiting', {}))
  const declaredWas = copyOf(declared)
  /** ⛔ (0.7.155) A client's thread (what a declaration in it pins by the client's name), as against a non-client one. */
  const clientOfThread = (sid: string): string | undefined => {
    const pid = ownerOf(sid, links)
    return pid !== undefined && isUuid(pid) && !nonClientProject(pid) && !internalPin(pins[sid]) ? pid : undefined
  }
  // ⛔ (0.7.155, Rob 2026-12-22: "it doesn't really matter where the session is running from. If it needs the team member, it needs to be
  // pinned on the device they're on") and the person's open questions in OW, whichever computer, server or profile asked them (waits.ts).
  // One this computer holds that OW says is over goes; one OW has not got yet is sent.
  // (0.7.190) and in the same answer the steps and boxes of their server threads (clicks.ts), read where `last` is made; a step a thread
  // here has and that is over goes first, and the question that waited behind it is that thread's again
  let owHeard: unknown = null
  const owWaits = (await matchWaits($, owOf($), declared, now, sid => ({ projectId: clientOfThread(sid), title: live.get(sid)?.title }), body => endSteps(declared, clicksOf((owHeard = body))))) ?? []
  // ⛔ (0.7.192; the owner, 2026-12-30: "That's a bug that should be fixed, probably.") A question about a reply package that has gone since, sent
  // or closed by anyone, is over (`packageGone`: anything unclear keeps it). Off the record here, so the pin below follows what is due;
  // OW and the thread are told once the store has taken it (where `mm.waiting` is written back)
  const packagesGone = new Map<string, { asked: number; gone: Gone }>()
  for (const [sid, d] of Object.entries(declared)) {
    const own = ownAsk(d)
    const pid = own ? clientOfThread(sid) : undefined
    const gone = own && pid ? packageGone(own, [pid], feed) : null
    if (!own || !gone) continue
    packagesGone.set(sid, { asked: own.at, gone })
    const steps = withoutOwn(d)
    if (steps) declared[sid] = steps
    else delete declared[sid]
  }
  /**
   * ⛔ (0.7.70, Rob 2026-11-24: "it should probably unpin and then only repin after the run goes or it fails") What each linked
   * thread said it waits on: scheduled runs (`mm waiting scheduled`), as this pass read it, with each due run's report looked
   * for on its ticket (`readRunReports`), and that read again: only what this pass changes is written back (`applyChanges`).
   */
  const runWaits = runWaitsOf(await storeGet<unknown>($, 'mm.runwait', {}))
  const runWaitsWas = copyOf(runWaits)
  await readRunReports($, runWaits, now)

  // ⛔ A thread missing from the app's list is not a thread that is gone: the list holds the 60 most
  // recent. Each linked or pinned thread the list left out is asked for by id. One the app shows open is a
  // thread like any other. One the app says does not exist, or shows archived, is `gone`. Anything else (an
  // error, no answer, more of them than one sync asks for) is `unseen`: its link, pin record and title are
  // kept exactly as they are, and nothing is done to it.
  // ⛔ And an empty list never drops anything at all, whatever a lookup says.
  // ⛔ (0.5.23) "Does not exist" is the app's word only for this profile: the app answers it for a thread of the
  // person's other Claude profile on this computer too. On 10-19 and 10-20 that dropped the links of every thread of
  // the other profile, and the clients' next items were started as new threads, which the app refused (14 times). So
  // a thread the app here has no such thread for is looked up in the app's own records on disk (`recordReader`): one
  // whose record is open, in another profile's folder, is `away` (and `unseen`: kept exactly as it is). Only a record
  // that says archived, one in this profile's own folder, or none at all lets "does not exist" stand. A thread whose
  // record is only in another profile's folder is not asked for at all (`elsewhere`): the app here cannot see it.
  const gone = new Set<string>()
  const unseen = new Set<string>()
  /** (0.5.23) Linked or pinned threads of another Claude profile: kept as `unseen` keeps them; their clients' rows offer Start. */
  const away = new Set<string>()
  /** (0.7.6) The threads the app HERE showed archived, asked for by id: of these alone, a client's own may be brought back (`revive`). */
  const archivedHere = new Set<string>()
  /**
   * (0.7.18, A) Threads the app here answered "no such thread" for that are kept (`unseen`) because the records could not
   * say more: whatever else they are, they are not open in this profile.
   */
  const notHere = new Set<string>()
  const me = await selfId($)
  const records = recordReader($, now, me)
  // ⛔ (0.7.28, measured on Rob's computer 2026-11-06: a scheduled task's run had declared a client, so R1 linked it; the app
  // refuses to pin a run, and that refusal stopped the pin pass of every sync, for every client after it) A SCHEDULED TASK'S
  // RUN IS NEVER A CLIENT'S THREAD. `get_session` says a thread is one (`scheduledTaskId`); the app's list does not. So a run
  // is found out by that answer (this thread's own, one past the list, and one the bridge is about to name or pin: `isRun`,
  // below), and failing that by the words of the refusal (`SCHEDULED_RUN`). Once found it is on record (`mm.scheduled`), since
  // the feed goes on giving it to its client, and in this pass and every later one it is out of the app's list and `gone`:
  // its link and pin record go, nothing renames it and nothing links it, and its client reads as having no thread here.
  /** (0.7.28) The scheduled runs on record: thread → when found. */
  const runs = await storeGet<Record<string, number>>($, 'mm.scheduled', {})
  /** (0.7.28) The runs this pass found: written at its end. */
  const runsFound: string[] = []
  const letGoRun = (sid: string): void => {
    if (!Object.hasOwn(runs, sid)) {
      runs[sid] = now
      runsFound.push(sid)
    }
    live.delete(sid)
    gone.add(sid)
    for (const [pid, linked] of Object.entries(links)) {
      if (linked !== sid) continue
      delete links[pid]
      delete auto[pid]
    }
    delete pins[sid]
    delete titles[sid]
    delete unpinned[sid]
  }
  for (const sid of Object.keys(runs)) letGoRun(sid)
  for (const s of [...live.values()]) if (s.scheduled) letGoRun(s.sessionId)
  /** The threads this pass has asked the app for by id: at most LOOKUPS_PER_SYNC. */
  let asked = 0
  // ⛔ (0.7.23, measured on Rob's computer 2026-11-05: 107 linked or pinned threads past the app's list, asked in link order,
  // so the same first 10 were asked every sync and the rest stayed `unseen` for good; a thread the bridge pinned in 0.7.20
  // sat 29th and kept its pin and its old `check on <teammate>` name after 0.7.21) They are asked in `lookupOrder`'s order:
  // a thread whose pin record is the bridge's first, unless a lookup since found it not pinned, then every other one, the
  // one asked longest ago first. Still at most LOOKUPS_PER_SYNC in all; what each answer means is unchanged.
  /** (0.7.23) The threads in play here: what `mm.lookups` keeps a record for. */
  const tracked = new Set([...Object.values(links), ...Object.keys(pins), ...released, ...Object.keys(declared), ...owWaits.map(w => w.sid)])
  const lookedUp = await storeGet<Record<string, LookupSeen>>($, 'mm.lookups', {})
  /** (0.7.23) The record of each thread this pass asked the app for. */
  const askedNow: Record<string, LookupSeen> = {}
  const missing = lookupOrder([...tracked].filter(sid => !live.has(sid) && !gone.has(sid)), sid => pins[sid]?.byUs === true, lookedUp && typeof lookedUp === 'object' ? lookedUp : {})
  /** (0.7.23) The app asked for one thread by id, within the sync's lookups, and what it answered on record. */
  const lookUp = async (sid: string): Promise<AppThread | 'archived' | 'notfound' | 'unknown'> => {
    if (asked >= LOOKUPS_PER_SYNC) return 'unknown'
    asked++
    const found = await askApp($, sid)
    // a thread whose pin record is ours, shown open and not pinned: its record no longer goes first
    const off = typeof found === 'object' && pins[sid]?.byUs === true && found.pinned !== true
    askedNow[sid] = { at: now, ...(off ? { off: true as const } : {}) }
    return found
  }
  for (const sid of missing) {
    // a thread whose record is only in another profile's folder: its record says, and the app is not asked
    const there = await records.elsewhere(sid)
    if (there === 'away') {
      away.add(sid)
      unseen.add(sid)
      continue
    }
    if (there === 'archived') {
      if (listed.complete) gone.add(sid)
      else unseen.add(sid)
      continue
    }
    const found = await lookUp(sid)
    if (typeof found === 'object' && found.scheduled) letGoRun(sid)
    else if (found === 'unknown') unseen.add(sid)
    else if (found === 'notfound') {
      notHere.add(sid)
      const said = await records.where(sid)
      if (said === 'away') away.add(sid)
      if (said === 'away' || said === 'unknown' || !listed.complete) unseen.add(sid)
      else gone.add(sid)
    } else if (found !== 'archived') live.set(sid, found)
    else if (listed.complete) {
      gone.add(sid)
      archivedHere.add(sid)
    } else unseen.add(sid)
  }
  // (0.7.23) when each thread was asked, over a fresh copy: a record of a thread no longer linked, pinned or released goes,
  // and a thread seen pinned again goes first again once it falls off the list. A write refused here costs only the order.
  await patchStore<Record<string, LookupSeen>>($, 'mm.lookups', {}, fresh => {
    let changed = false
    for (const [sid, seen] of Object.entries(askedNow)) {
      delete fresh[sid]
      fresh[sid] = seen
      changed = true
    }
    for (const [sid, seen] of Object.entries(fresh)) {
      if (!tracked.has(sid) || !seen || typeof seen !== 'object') {
        delete fresh[sid]
        changed = true
      } else if (seen.off && !(sid in askedNow) && live.get(sid)?.pinned === true) {
        fresh[sid] = { at: Number(seen.at) || 0 }
        changed = true
      }
    }
    if (!changed) return false
    capped(fresh, LOOKUPS_SEEN_MAX)
  }).catch(err => noteFailure($, 'the record of lookups', err))
  const pairs = known ?? (await allPairs($, now, live, feedThreads))
  /**
   * (0.7.118, OW ticket 5ca6ac05) Each thread's start and its feed rows, read once for the pass: the link pass and the
   * passes after it ask them as lookups (`threadIndex`). Neither the pairs nor the feed this pass read changes again in it.
   */
  const index = threadIndex(feedThreads, pairs)

  // A link to a thread that is gone, or that the person unlinked (a sync in another thread may have written
  // an older copy of the links back after the unlink), is dropped.
  // ⛔ (0.7.6, Rob 2026-10-27; this replaces the 10-23 rule that an archived thread is let go) A link whose thread the app
  // here showed archived is dropped too (an archived thread is not pinned, named or sent to), but the thread is kept as
  // the client's own first: recorded as its marker is (`mm.marked`, dated now when no time is on record), unless a
  // marker for another client is on record (B3: then it is nobody's by itself). The client brings it back, unarchived,
  // when something new arrives for it (`ownThreads`, `revive`, below). A thread the app has no such thread for, and one
  // the person unlinked, are let go as before. Written at once, over a fresh copy, before any other write of this pass.
  /** (0.7.6) The own-thread records this pass adds: thread → client. */
  const kept: Record<string, string> = {}
  for (const [pid, sid] of Object.entries(links)) {
    if (!gone.has(sid) && !(sid in unlinked)) continue
    if (archivedHere.has(sid) && !(sid in unlinked) && marked[sid] === undefined && isUuid(pid)) {
      marked[sid] = pid
      kept[sid] = pid
      if (typeof markedAt[sid] !== 'number') markedAt[sid] = now
    }
    delete links[pid]
  }
  if (Object.keys(kept).length) {
    await patchStore<Record<string, string>>($, 'mm.marked', {}, fresh => {
      const add = Object.entries(kept).filter(([sid]) => fresh[sid] === undefined)
      if (!add.length) return false
      for (const [sid, pid] of add) fresh[sid] = pid
      capped(fresh)
    })
    await patchStore<Record<string, number>>($, 'mm.markedAt', {}, fresh => {
      const add = Object.keys(kept).filter(sid => typeof fresh[sid] !== 'number')
      if (!add.length) return false
      for (const sid of add) fresh[sid] = now
      capped(fresh)
    })
  }
  // ⛔ A thread is one client's. Where two clients are linked to one thread (an older version allowed it),
  // the client it is pinned for keeps it, else the first; the other link is dropped.
  const owners = new Map<string, string>()
  for (const [pid, sid] of Object.entries(links)) if (!owners.has(sid) || pins[sid]?.projectId === pid) owners.set(sid, pid)
  for (const [pid, sid] of Object.entries(links)) if (owners.get(sid) !== pid) delete links[pid]

  // A link the bridge made by itself stops being one when the link is gone or the person acted on it.
  // (An entry of any other shape is dropped with them.)
  for (const [pid, a] of Object.entries(auto)) if (!a || typeof a.sid !== 'string' || links[pid] !== a.sid || acted[pid]?.sid === a.sid) delete auto[pid]
  // ⛔ And it is undone when it stops being true. At once, on this sync (B3, 2026-10-13), when it no longer
  // qualifies: the feed's rows for its thread's sessions name another client (alone, or beside this one;
  // the internal-ops project counts like any other), OW marks such a row `sole: false` (the session declared
  // another project the feed does not list), or the thread opened with an [mm-link] marker for another
  // client. A thread that cannot be seen is left as it is. A link the person made is not in `auto`, and is
  // never undone here.
  // (0.5.23) No longer when the feed merely stops listing its thread's sessions (until 0.5.22, after three syncs in a
  // row): the feed lists the last 14 days only, and a client's thread that went quiet longer than that is still its
  // thread. A link ends when its thread is archived or deleted (`gone`, above), or here on B3. Its `miss` stays 0,
  // so a thread still running an older version, which counts misses on the same record, does not reach three.
  const undone: string[] = []
  /** (0.5.10) The bridge links this pass let go here: checked again on the store before the links are written. */
  const drops: Array<{ pid: string; sid: string }> = []
  if (!known) {
    for (const [pid, a] of Object.entries(auto)) {
      if (unseen.has(a.sid)) continue
      // When the link was made: a record an older version made is dated the first time this version sees it.
      if (typeof a.made !== 'number' || !Number.isFinite(a.made)) a.made = now
      // ⛔ R11 (final round, 10-14): a send is never evidence here. A link the bridge made becomes the person's
      // only through a closing route that succeeded in its own thread (`claimUsed`) or the person's own act (a
      // press, a typed /mm command, an [mm-link] marker); either one takes it out of `auto` before this loop.
      const fate = autoLinkFate(pid, a.sid, feedThreads, pairs, marked, index)
      if (fate !== 'goes') {
        // (a feed that lists no threads says nothing either way, and changes nothing, as before)
        if (fate === 'stays' || feedThreads.length) {
          a.miss = 0
          delete a.at
        }
        continue
      }
      delete auto[pid]
      delete links[pid]
      undone.push(a.sid)
      drops.push({ pid, sid: a.sid })
    }
  }

  // R1b (0.5.9, Rob 2026-10-15: "Can we have it update to attach to the most recent thread for each client?"). At
  // 10:28 ET he switched profiles: this profile's sync dropped the other profile's links, R1 linked five clients to
  // their newest thread HERE (last active 10-08 to 10-12) and pinned them, and the threads he started for them
  // minutes later stayed unlinked. A link the bridge made by itself now follows the client's newest thread: one that
  // opened with this client's marker, or whose sessions declared this client alone (`newerThreadFor`), started
  // LATER than the linked one. The old thread is given back as an undone link is (its own name, our pin off, a pin
  // the person put on left alone); the pin lands on the new one in the pass below.
  // ⛔ Only a link in `auto`: one the person made, or that a closing route or their own act took out of `auto`,
  //    never moves this way. ⛔ Once per feed, as the undo above (`known`), never on an empty list (not
  //    `complete`), never on a feed that lists no sessions at all (L3), and never from or to a thread that cannot
  //    be seen. ⛔ A thread is one client's: a thread linked to any client, this pass's moves included, is never
  //    taken. ⛔ Checked again on the store just before the links are written (`moves`, M2).
  /** (0.5.9) The links R1b moved in this pass: client, the thread it had, the thread it moved to. */
  const moves: Array<{ pid: string; from: string; to: string }> = []
  if (!known && listed.complete && feedThreads.length > 0) {
    const shared = sharedThreads(feedThreads, pairs)
    const left = Array.isArray(released) ? released : []
    for (const [pid, a] of Object.entries(auto)) {
      if (!a || typeof a.sid !== 'string' || links[pid] !== a.sid || unseen.has(a.sid) || !live.has(a.sid)) continue
      const sid = newerThreadFor(pid, a.sid, links, feedThreads, pairs, live, { unlinked, released: left, marked, markedAt, shared, index })
      if (!sid || unseen.has(sid)) continue
      links[pid] = sid
      auto[pid] = { sid, miss: 0, made: now }
      undone.push(a.sid)
      moves.push({ pid, from: a.sid, to: sid })
    }
  }

  // R1: a client with no thread takes the most recently active thread whose sessions declared it and no
  // other client, and that did not open with a marker for another (autoLinkFor).
  for (const it of items) {
    const sid = autoLinkFor(it.projectId, links, feedThreads, pairs, live, unlinked, marked, index)
    if (!sid) continue
    links[it.projectId] = sid
    auto[it.projectId] = { sid, miss: 0, made: now }
  }

  // (0.7.6, B3) The threads the feed shows worked for more than one client (`sharedThreads`), or marked for one client
  // and declared for another by the feed's rows, are on record for good (`mm.shared`): the feed lists only the last 14
  // days, and the thread a client brings back from the archive is often older than that. ⛔ Never taken back or
  // brought back for one client by itself.
  // ⛔ (0.7.140) once: the threads put on record as shared since OW's read first came back full (`withSoleKnown`) are taken off
  // it, since a full read's `sole: false` made every marked thread the feed listed look shared. A thread really shared (its rows
  // name two projects, or a marker another) is put back on record by this very pass, below.
  await repairShared($)
  const sharedSeen = await storeGet<Record<string, number>>($, 'mm.shared', {})
  const sharedNow = sharedThreads(feedThreads, pairs)
  for (const [sid, pid] of Object.entries(marked)) {
    if (feedRowsOf(sid, feedThreads, pairs, index).some(t => t.project_id !== pid || t.sole === false)) sharedNow.add(sid)
  }
  const newlyShared = [...sharedNow].filter(sid => THREAD_ID.test(sid) && !Object.hasOwn(sharedSeen, sid))
  if (newlyShared.length) {
    await patchStore<Record<string, number>>($, 'mm.shared', {}, fresh => {
      const add = newlyShared.filter(sid => !Object.hasOwn(fresh, sid))
      if (!add.length) return false
      for (const sid of add) fresh[sid] = now
      capped(fresh)
    })
  }
  const neverOwn = new Set([...sharedNow, ...Object.keys(sharedSeen)])

  // (0.7.10, Rob 2026-10-28: Start only for a client that never had a thread of its own) A client this pass leaves with no
  // link whose newest own thread is archived here and did not come back (passed over, refused, or waiting behind
  // REVIVALS_PER_SYNC) keeps that thread: its row offers Restore thread (`restoreThread`), never Start, and Start missing
  // threads and `kickoffs` leave it out. A pass that does not look (`known`, or no full list) keeps what the last one found.
  /** (0.7.10) Client → its own archived thread, for a client this pass leaves with no link. */
  const restore = new Map<string, string>()
  if (known || !listed.complete) {
    for (const it of items) {
      const was = before?.recs?.[it.projectId]?.archived
      // (0.7.11) or a link to another profile's thread
      if ((links[it.projectId] === undefined || away.has(links[it.projectId] as string)) && typeof was === 'string' && THREAD_ID.test(was)) restore.set(it.projectId, was)
    }
  }

  // (0.5.23) A client on the list that still has no thread takes back the newest thread that opened with its own
  // [mm-link] marker (`markedThreads`, from the bridge's own record of markers) and is still there: open in the app's
  // list; or, left out of it, open by the app's own record (another profile's thread: `away`), or by the app's answer
  // for it by id (this profile's thread, older than the list's 60). It is linked as R1 links (the bridge's own link,
  // in `auto`), and from then on it is any linked thread: Update (`autoUpdateTarget`). ⛔ Only the marker counts, never
  // a title. ⛔ Once per feed (`known`), never on an empty list, never a thread that is deleted or cannot be found out
  // about in this sync (the newest one decides: an older one is never taken past it), and within LOOKUPS_PER_SYNC app
  // calls and RECORDS_PER_SYNC record files.
  // (0.7.6, Rob 2026-10-27) Its newest OWN thread (`ownThreads`): one with its marker (its opening message's, an
  // Update's, or the link it had when the app showed it archived), or the thread its kickoff last went to (`mm.sent`,
  // whose message carried its marker; Beacon Northfork, 10-27), never one `mm.shared` holds. And an archived one is no
  // longer passed over: the newest own thread the app HERE shows archived is brought back (`revive`: unarchived, then
  // linked as above, and pinned and named below like any linked thread; the update by itself follows under all its
  // guards), for a client the update by itself may go to (`autoUpdatable`), never an internal project's, never while
  // the bridge is paused, once per arrival (`mayRevive`), at most REVIVALS_PER_SYNC in a sync (the rest wait for the
  // next, and an older thread is not taken past one waiting). One that may not come back now, or that the app did not
  // unarchive, is passed over as an archived thread always was: nothing is linked for it, and the next own thread, if
  // any, decides. ⛔ A thread whose record only another profile's folder holds is never asked about here.
  // (0.7.11, Rob 2026-10-30: "switching profiles all the time. It needs to be able to detect and adapt to that.") ONE THREAD
  // PER CLIENT PER CLAUDE PROFILE. `mm.links` is the link of the profile in use; `mm.profileLinks` keeps each profile's own
  // links, by the folder of the app's records that holds the thread (one per profile), so a client whose link is a thread
  // of another profile takes its own thread here back instead: the newest of the link it had here before, a thread here
  // that opened with its marker (or that its last kickoff or Update went to), and a thread here whose sessions declared it
  // alone. It is linked as the bridge links (`mm.auto`), pinned and named below like any linked thread, and its update by
  // itself follows under every guard it has: no Start and no press. Switching back and forth therefore starts nothing after
  // the first visit. A client with no thread of its own here stays linked to the other profile's (its row offers Start,
  // and the pane's band and `kickoffs` name it). The profile is the one `away` was always told by (this thread's own
  // record's folder): no second source. ⛔ Never a thread of another profile, one linked to another client, one the person
  // unlinked, one a client was moved off, one shared with another client (B3), or one the feed or a marker gives to another.
  /**
   * (0.7.11) The profile this sync last ran in (`mm.profile`: its folder of records, and since when): on record once a
   * thread of another profile has shown up on this computer. A person who never switches profiles never has one.
   */
  const profileSeen = await storeGet<{ dir?: unknown; since?: unknown; from?: unknown } | null>($, 'mm.profile', null)
  /** (0.7.11) This profile's folder of records: looked for once a thread of another profile has shown up, never before. */
  const own = listed.complete && (away.size || profileSeen) ? await records.own().catch(() => undefined) : undefined
  /** (0.7.11) Each profile's own links: folder of records → client → thread. */
  const profileLinks = away.size ? await storeGet<Record<string, Record<string, string>>>($, 'mm.profileLinks', {}) : {}
  const mine: Readonly<Record<string, string>> = own !== undefined && profileLinks[own] && typeof profileLinks[own] === 'object' ? profileLinks[own] : {}
  /** (0.7.11) The clients this pass moved from a thread of another profile to their own thread here: client → that other thread. */
  const followed = new Map<string, string>()
  const left = Array.isArray(released) ? released : []
  /** (0.7.11) The links without this client's: what its own thread here may not be linked to. */
  const withoutClient = (pid: string): Record<string, string> => {
    const { [pid]: _had, ...rest } = links
    return rest
  }
  /**
   * (0.7.11) The client's own threads that may be in this profile, the most recently active open one first (the app's
   * list), then the rest as `ownThreads` orders them: whether each is here, and open, is the caller's to find out.
   */
  const hereCandidates = (pid: string, others: Readonly<Record<string, string>>): string[] => {
    const ok = (sid: unknown): sid is string =>
      typeof sid === 'string' && THREAD_ID.test(sid) && !away.has(sid) && ownerOf(sid, others) === undefined && !(sid in unlinked) && !left.includes(sid) && !neverOwn.has(sid) && !declaredOther(pid, sid, feedThreads, pairs, marked, index)
    const found = [mine[pid], ...ownThreads(pid, others, feedThreads, pairs, { unlinked, released: left, marked, markedAt, shared: neverOwn, given: sent[pid], index }), autoLinkFor(pid, others, feedThreads, pairs, live, unlinked, marked, index)].filter(ok)
    const unique = [...new Set(found)]
    const open = (sid: string): number => {
      const t = live.get(sid)
      return t && !t.isArchived ? Date.parse(t.lastActivityAt ?? '') || 0 : -1
    }
    const listedOpen = unique.filter(sid => open(sid) >= 0).sort((a, b) => open(b) - open(a))
    return [...listedOpen, ...unique.filter(sid => open(sid) < 0)]
  }

  /**
   * (0.7.18, A) The client's own thread OPEN in this profile (in the app's list here, not archived), the most recently active
   * first, or undefined. Its own by a record of the bridge's for this client: its [mm-link] marker (`mm.marked`), the pin
   * record of it (`mm.pins`), the thread the client's last kickoff or Update went to (`mm.sent`), the client's link here
   * before (`mm.profileLinks`), its sessions having declared this client alone (`onlyClients`), or a name the bridge gave it
   * for this client (its own name is on record in `mm.titles`, and the name now is the bridge's, naming this client, a name
   * no other client in the feed has). ⛔ Never a thread linked to any client, one the person unlinked, one a client was moved
   * off (`released`), one shared with another client (B3, `mm.shared`), or one any record, the feed or a name of the bridge's
   * gives to another client: a hub thread, which works on many, is never one.
   * (0.7.20, Rob 2026-11-04: "Yes, fix it" to "Fix the bridge so it recognizes a client's existing thread by its name?")
   * The bridge's name for the client is evidence by itself: its own name on record (`mm.titles`) is no longer needed, since
   * an older bridge, or the bridge in another profile, may have named it. The name is read with an older bridge's marks too
   * (a two-digit rank in front: `OUR_NAME`), and matched against every name the bridge may have called the client by
   * (`nameOwners`): the feed's short name and project name, a list's, a pin record's. So `✓ Walden Law · clear 4:28 PM`
   * names the project "Walden Law — Shelley Quinn", which its kickoffs call Walden Law Shelley Quinn. ⛔ A name two clients
   * in the feed could both claim is evidence for neither. `pool`: where to look, the app's list (`live`) when left out; past
   * the list, the threads `namedBeyond` found (below).
   */
  /** (0.7.20) A client's name as a thread name of the bridge's carries it, for comparing: cleaned and in lower case. */
  const nameKey = (name: unknown): string => cleanName(name).toLowerCase()
  /** (0.7.20) Each name the bridge may have called a client by in a thread's name, and the clients it may mean. */
  const nameOwners = new Map<string, Set<string>>()
  const callsIt = (pid: unknown, name: unknown): void => {
    const key = nameKey(name)
    if (!key || !isUuid(pid)) return
    const of = nameOwners.get(key) ?? new Set<string>()
    of.add(pid)
    nameOwners.set(key, of)
  }
  for (const c of feedClients(feed)) {
    callsIt(c.projectId, c.client)
    callsIt(c.projectId, c.projectName)
  }
  for (const it of [...items, ...quiet, ...checking]) {
    callsIt(it.projectId, it.client)
    callsIt(it.projectId, it.projectName)
  }
  for (const p of Object.values(pins)) if (p && typeof p === 'object') callsIt(p.projectId, p.client)
  /** (0.7.20) The client a thread's name names, as a key, when the name is the bridge's; undefined for any other name. */
  const namedIn = (title: string | undefined): string | undefined => (title && OUR_NAME.test(title) ? nameKey(clientInTitle(title)) : undefined)
  const ownHere = (pid: string, pool: Iterable<AppThread> = live.values()): AppThread | undefined => {
    let best: { s: AppThread; at: number } | undefined
    for (const s of pool) {
      const sid = s.sessionId
      if (s.isArchived || s.scheduled || !THREAD_ID.test(sid) || away.has(sid) || ownerOf(sid, links) !== undefined || sid in unlinked || left.includes(sid) || neverOwn.has(sid)) continue
      if (declaredOther(pid, sid, feedThreads, pairs, marked, index)) continue
      const pin = pins[sid]
      if (pin !== undefined && pin.projectId !== pid) continue
      if (Object.entries(sent).some(([other, x]) => other !== pid && x?.sid === sid)) continue
      if (Object.entries(mine).some(([other, x]) => other !== pid && x === sid)) continue
      const name = namedIn(s.title)
      const owners = name === undefined ? undefined : nameOwners.get(name)
      // a name of the bridge's for another client, or for one the feed does not have: never this client's
      if (name !== undefined && !owners?.has(pid)) continue
      // (0.7.20) the bridge's name for this client, a name no other client has, is enough by itself
      const byTitle = owners?.size === 1
      const own = marked[sid] === pid || pin?.projectId === pid || sent[pid]?.sid === sid || mine[pid] === sid || onlyClients(pid, sid, feedThreads, pairs, marked, index) || byTitle
      if (!own) continue
      const at = Date.parse(s.lastActivityAt ?? '') || 0
      if (!best || at > best.at) best = { s, at }
    }
    return best?.s
  }

  if (!known && listed.complete) {
    /**
     * (0.7.18, A) The clients whose own thread of this profile, newer than any open one here, the app did not answer for in
     * this sync: none of their older threads is linked past it (0.5.23), by the loop below or by `relink`.
     */
    const heldHere = new Set<string>()
    const tried = await storeGet<Record<string, Revived>>($, 'mm.revived', {})
    const paused = Boolean(await pausedHere($))
    let revivals = 0
    // (0.7.11) the clients on the list with no link, as before; and every listed client whose link is another profile's thread
    for (const it of [...items, ...quiet, ...checking]) {
      const pid = it.projectId
      const onList = items.includes(it)
      /**
       * (0.7.11) Its link, when that is a thread of another Claude profile: its own thread here is looked for. Only for a
       * client that may have a thread (`canStart`, Rob 10-30): a quiet client's old thread is left alone.
       */
      const from = own !== undefined && links[pid] !== undefined && away.has(links[pid] as string) && canStart(it) ? links[pid] : undefined
      if ((links[pid] !== undefined && from === undefined) || !isUuid(pid) || (!onList && from === undefined)) continue
      /** (0.7.10) The newest own thread passed over here as archived: what Restore thread brings back when nothing is linked. */
      let shelved: string | undefined
      /** (0.7.11) The newest own thread of another profile, linked only when no thread of its own is here. */
      let elsewhere: string | undefined
      const others = from === undefined ? links : withoutClient(pid)
      const candidates = from === undefined ? ownThreads(pid, links, feedThreads, pairs, { unlinked, released: left, marked, markedAt, shared: neverOwn, given: sent[pid], index }) : hereCandidates(pid, others)
      for (const sid of candidates) {
        let there: 'live' | 'away' | 'archived' | 'skip' | 'stop' = 'stop'
        if (gone.has(sid)) there = archivedHere.has(sid) ? 'archived' : 'skip'
        else if (live.has(sid)) there = live.get(sid)?.isArchived ? 'skip' : 'live'
        else if (unseen.has(sid)) there = away.has(sid) ? 'away' : 'stop'
        else {
          const said = await records.where(sid)
          if (said === 'away') there = 'away'
          else if (said === 'archived' || said === 'none') {
            // (0.7.6) archived by its record, or no record of it: the app here is asked for it by id, within the
            // sync's lookups (an archived thread of this profile may come back; one unarchived since is open). One whose
            // record only another profile's folder holds is that profile's to bring back. Otherwise passed over, as before.
            there = 'skip'
            if (asked < LOOKUPS_PER_SYNC && !(said === 'archived' && (await records.elsewhere(sid)) === 'archived')) {
              asked++
              const found = await askApp($, sid)
              if (typeof found === 'object' && found.scheduled) letGoRun(sid)
              else if (typeof found === 'object') {
                live.set(sid, found)
                there = 'live'
              } else if (found === 'archived') {
                archivedHere.add(sid)
                there = 'archived'
              }
            }
          }
          // this profile's thread, left out of the list (its 60 most recent): the app is asked for it by id
          else if (said === 'here' && asked < LOOKUPS_PER_SYNC) {
            asked++
            const found = await askApp($, sid)
            const run = typeof found === 'object' && found.scheduled === true
            if (run) letGoRun(sid)
            else if (typeof found === 'object') live.set(sid, found)
            if (found === 'archived') archivedHere.add(sid)
            there = run ? 'skip' : typeof found === 'object' ? 'live' : found === 'unknown' ? 'stop' : found === 'archived' ? 'archived' : 'skip'
            if (found === 'unknown') heldHere.add(pid)
          }
        }
        if (there === 'archived') {
          const internalItem = it.internal === true || internal.has(pid) || INTERNAL_PROJECTS.has(pid)
          // (0.7.11) a client off the list is never brought back from the archive by itself, as before
          // (0.7.11) nor a quiet client's (`canStart`): its row offers Restore, the person's to press
          // (0.7.177) nor one whose thread a server of theirs holds (`onServer`)
          if (!onList || paused || internalItem || heldCopy(pid) || !canStart(it) || !autoUpdatable(it, now) || !mayRevive(tried[sid], it)) there = 'skip'
          else if (revivals >= REVIVALS_PER_SYNC) there = 'stop'
          else {
            revivals++
            const back = await revive($, it, sid, now)
            // open again: no longer gone for the rest of this pass (its pin, its name, its current project)
            if (back) {
              live.set(sid, back)
              gone.delete(sid)
            }
            there = back ? 'live' : 'skip'
          }
          if (there !== 'live') shelved ??= sid
        }
        // (0.7.11) another profile's thread: a thread of its own here comes first; the newest of them is linked only when none is
        if (there === 'away') {
          if (from === undefined) elsewhere ??= sid
          continue
        }
        if (there === 'skip') continue
        if (there === 'stop') break
        links[pid] = sid
        auto[pid] = { sid, miss: 0, made: now }
        if (from !== undefined) followed.set(pid, from)
        break
      }
      if (links[pid] === undefined && elsewhere !== undefined) {
        links[pid] = elsewhere
        auto[pid] = { sid: elsewhere, miss: 0, made: now }
        away.add(elsewhere)
        unseen.add(elsewhere)
      }
      // (0.7.11) a client linked to another profile's thread whose own thread here is archived: Restore, as (0.7.10) for any
      if ((links[pid] === undefined || links[pid] === from) && shelved && onList) restore.set(pid, shelved)
    }
    // (0.7.11) a client on no list whose link is another profile's thread: its own thread here, when one is open in the
    // app's list (no lookup, and nothing brought back from the archive)
    if (own !== undefined) {
      const inLists = new Set([...items, ...quiet, ...checking].map(i => i.projectId))
      for (const [pid, from] of Object.entries(links)) {
        // (0.7.11) only a client that wrote to us in the last ACTIVE_WINDOW_MS: a quiet client's old thread is left alone
        if (inLists.has(pid) || !away.has(from) || !isUuid(pid) || !isRecent(lastFrom.get(pid), now)) continue
        const sid = hereCandidates(pid, withoutClient(pid)).find(s => live.has(s) && !live.get(s)?.isArchived)
        if (!sid) continue
        links[pid] = sid
        auto[pid] = { sid, miss: 0, made: now }
        followed.set(pid, from)
      }
    }

    // ⛔ (0.7.18, A; Rob 2026-11-03: "we should open those so that it can always repin the oldest one in the future. It should
    // always either update the thread or hand me a new card in that thread after pinning it and updating the title") A CLIENT
    // WHOSE THREAD IS IN THIS PROFILE IS LINKED TO IT, NEVER COUNTED AS MISSING. On 11-03 after Rob's switch, Green-Vale and
    // Harbor Crew Systems each had an open thread here, marked as theirs (`mm.marked`), and no link: the loop above takes a
    // client's own threads newest first, their newest was the thread their last kickoff went to (`mm.sent`), in a third
    // profile, and finding that out needs its record file, but the sync's RECORDS_PER_SYNC files were spent on the other
    // profiles' links and pins first, so the loop stopped there ('stop') on every pass and the thread here was never reached.
    // So, once the loops above are done: a client that is not internal (R18) and may have a thread (`canStart`: not quiet),
    // with no link, or linked to a thread that is not open here (another profile's, or one the app here has no such thread
    // for), takes the most recently active OPEN thread in the app's list here that is its own (`ownHere`). No record file and
    // no lookup is needed: the app's list is this profile's. ⛔ A link to a thread open here is never touched (moving it is
    // the person's /mm link), and one that cannot be found out about is left as it is, as is (0.5.23) a client whose newer
    // thread of this profile the app did not answer for (`heldHere`): the next sync asks again. A client with no thread here:
    // as before.
    /**
     * (0.7.20) What the app said in this pass of a missing client's link that nothing else asked it about (`unseen`): true
     * when the thread is open here, false when it is not (another profile's, archived, or none). Asked by `namedBeyond`.
     */
    const openHere = new Map<string, boolean>()
    /** (0.7.20) A link `relink` may move: its thread is not open here, by the records, the app, or (`openHere`) this pass's ask. */
    const notOpenHere = (sid: string): boolean => away.has(sid) || notHere.has(sid) || openHere.get(sid) === false
    const relink = (pid: string, pool?: Iterable<AppThread>): void => {
      const was = links[pid]
      if ((was !== undefined && !notOpenHere(was)) || heldHere.has(pid)) return
      const s = ownHere(pid, pool)
      if (!s) return
      const sid = s.sessionId
      // (0.7.20) a thread found past the app's list is open here, as one asked for by id is: pinned and named below
      if (!live.has(sid)) live.set(sid, s)
      links[pid] = sid
      auto[pid] = { sid, miss: 0, made: now }
      if (was !== undefined) followed.set(pid, was)
      restore.delete(pid)
    }
    /** (0.7.20) The clients `relink` is for, as 0.7.18 chose them: each loop below. */
    const relinkable: string[] = []
    for (const it of [...items, ...quiet, ...checking]) {
      const pid = it.projectId
      if (!isUuid(pid) || it.internal === true || internal.has(pid) || INTERNAL_PROJECTS.has(pid) || !canStart(it)) continue
      relinkable.push(pid)
      relink(pid)
    }
    // (and a client on no list whose link is another profile's thread, under the rule above for such a client: one that
    // wrote to us in the last ACTIVE_WINDOW_MS) (0.7.20) or a thread whose whereabouts this pass could not find out (`unseen`)
    const inLists = new Set([...items, ...quiet, ...checking].map(i => i.projectId))
    for (const [pid, from] of Object.entries(links)) {
      if (inLists.has(pid) || !isUuid(pid) || internal.has(pid) || INTERNAL_PROJECTS.has(pid) || !(away.has(from) || notHere.has(from) || unseen.has(from)) || !isRecent(lastFrom.get(pid), now)) continue
      relinkable.push(pid)
      relink(pid)
    }

    // ⛔ (0.7.20, measured 2026-11-04 16:48 UTC on Rob's computer, 0.7.19 holding the sync; Rob: "Yes, fix it" to "Fix the
    // bridge so it recognizes a client's existing thread by its name?") PAST THE APP'S LIST. After a profile switch the mm
    // tool's `kickoffs` offered to start new threads for Swift Process Solutions and Walden Law, each linked to its thread in
    // another profile, though each had an OPEN thread in this one named by the bridge for it (`🔴 16h left · Swift Process
    // Solutions · reply ready`, an older bridge's wording, and `✓ Walden Law · clear 4:28 PM`). `ownHere` would have taken
    // either by that name; it was never shown them. It looks only in the app's list, which holds the 60 most recently
    // active threads (a list of 200 came back as no list at all on 10-20, 0.5.21), and the two were last active on 10-19 and
    // 10-20 while 93 open threads of that profile were more recent. At 16:50 another thread sent each one a message, both
    // went to the top of the list, and the next sync (16:51:11) linked Swift by this very rule. So, for each client the
    // loops above left with no link here (none, or a thread not open here): the threads the bridge has named (their own
    // names are on record in `mm.titles`: the index of what it named, kept on this computer for every profile) whose record
    // is in THIS profile's folder (the record listing alone, no file opened) and that the app's list left out are asked for
    // by id (`namedBeyond`), and `relink` takes the most recently active open one by the same rule, from the list and from
    // these. A link of such a client's whose whereabouts this pass could not find out (`unseen`) is asked for first: open
    // here, it stays; not open here, it may move. Every exclusion of `ownHere` stands.
    const missingHere = relinkable.filter(pid => {
      const was = links[pid]
      return (was === undefined || notOpenHere(was) || unseen.has(was)) && !heldHere.has(pid)
    })
    if (missingHere.length) {
      const found = await namedBeyond($, {
        missing: missingHere, links, titles, live, records, nameOwners, namedIn, budget: opts.deep ? KICKOFF_NAMED_LOOKUPS : NAMED_LOOKUPS_PER_SYNC, openHere,
        skip: sid => away.has(sid) || gone.has(sid) || unseen.has(sid) || ownerOf(sid, links) !== undefined || sid in unlinked || left.includes(sid) || neverOwn.has(sid),
        unseenLink: sid => unseen.has(sid) && !away.has(sid) && !notHere.has(sid),
      })
      for (const pid of missingHere) relink(pid, [...live.values(), ...found])
    }
  }
  // (0.7.10) where the member's client threads run, by the app's list: the folder `kickoffs` starts a new one in
  if (listed.complete) await noteFolder($, links, live, internal, now, member).catch(() => {})

  // ⛔ (0.7.16, Rob 2026-11-03: "The profile switch routine is supposed to work in conjunction with the bridge and shouldn't
  // prevent the bridge from pinning or unpinning anything that should be pinned. I never pinned it myself. Of course, if I
  // pin something myself, it should stay there until I unpin it, except for when I'm switching profiles. We always clear
  // out all the pins and then figure out the best way to reorganize all the work I've been working on the last 24 hours
  // (including the clients that need to be repinned because they need me).") At his switch at 22:04Z on 11-03 the switch
  // routine started a thread for Devon Marsh with its [mm-link] marker and pinned it (its Step 5 said to). The bridge
  // first saw that thread already pinned, so it recorded the pin as his (`byUs: false`); the client's only items were a
  // teammate's late tickets (no clock), and the bridge takes off only its own pin, so the thread stayed pinned for good.
  // So after a switch the bridge, not Claude and not a stale record, decides the pins on client threads, by (1) to (3):
  /** (0.7.16) Each client on a list, by project: the item its pin record is made from. */
  const listedNow = new Map<string, QueueItem>()
  for (const it of [...items, ...quiet, ...checking]) if (!listedNow.has(it.projectId)) listedNow.set(it.projectId, it)
  // ⛔ (0.7.130, build runs; the brief: "Unpin the moment the person's step is done (the login lands and the run resumes), and say
  // so in the thread") a client a build run pinned at the last pass and no longer does: its thread is told so once, in a line
  // the person sees (`tellBuildUnpinned`), as the usual rules take the pin off. Only from a feed that carried the runs
  // (`tickets.build_runs`): from one that did not, nothing is known of them, and nothing is said.
  if (Array.isArray(feed.tickets?.build_runs)) await noteBuildPins($, listedNow, now).catch(err => noteFailure($, 'build runs: the unpin record', err))
  /** (0.7.16) The name the feed gives a client on no list, for its pin record when the record has none of its own. */
  const feedNames = new Map(feedClients(feed).map(c => [c.projectId, c.client] as const))
  /** (0.7.16) A pin record for a client's linked thread: from its item when it is on a list, else by the name on record or in the feed; none with no name. */
  const pinFor = (pid: string, sid: string, byUs: boolean): Pin | undefined => {
    const it = listedNow.get(pid)
    if (it) return pinOf(it, byUs)
    const had = pins[sid]
    const client = had?.projectId === pid && had.client ? had.client : feedNames.get(pid)
    return client ? { projectId: pid, client, byUs } : undefined
  }
  /**
   * (0.7.16) The linked client threads live in this profile: open in the app here and not archived, never another
   * profile's (`away`) or one this pass cannot see, never one whose pin record is another client's, and ⛔ never an
   * internal project's (R18: the bridge never takes the person's pin off such a thread). ⛔ (0.7.177) Nor the old thread of a client
   * whose thread a server holds (`onServer`), except one with an approval box or a question open in it now (`open`, boxes.ts):
   * that click waits in this very thread, and is never hidden.
   */
  const clientThreadsHere = (open: Readonly<Record<string, number>> = {}): Array<{ pid: string; sid: string; s: AppThread }> => {
    const out: Array<{ pid: string; sid: string; s: AppThread }> = []
    for (const [pid, sid] of Object.entries(links)) {
      const s = live.get(sid)
      if (!s || s.isArchived || !isUuid(pid) || !THREAD_ID.test(sid) || away.has(sid) || unseen.has(sid) || gone.has(sid) || ownerOf(sid, links) !== pid) continue
      const had = pins[sid]
      if (had !== undefined && had.projectId !== pid) continue
      if (listedNow.get(pid)?.internal === true || internal.has(pid) || INTERNAL_PROJECTS.has(pid) || internalPin(had)) continue
      if (oldCopy(pid) && open[sid] === undefined) continue
      out.push({ pid, sid, s })
    }
    return out
  }
  /** (0.7.16) The pin records this pass makes the bridge's, by (1) and (3): thread → its record. */
  const handed: Record<string, Pin> = {}
  /** (0.7.16) The person's unpins this pass drops, by (1). */
  const freed: string[] = []
  // (1) A SWITCH HANDS THE CLIENT THREADS' PINS TO THE BRIDGE, ONCE PER SWITCH. On the first pass that finds a switch on
  // record into this profile (`mm.profile`: its `dir` this one, with the profile left, `from`, and `since`) that no pass
  // has handed over yet (`mm.switchPins`), every client thread here (`clientThreadsHere`) has its pin record made the
  // bridge's: `byUs: true` while it is pinned now (a record of ours on a thread not pinned now says not ours, so the pass
  // below does not read it as his unpin), and its `mm.unpinned` entry is dropped. The pass below then decides as it
  // always does: pinned while its client `pinsNow`, otherwise the bridge's own pin comes off (`unpin: 'ours'`), and R14
  // still unpins a cleared client's thread. A pin he puts on after that stays his until he takes it off, as before: the
  // switch is handed over once (`mm.switchPins` keeps its `since`). (The pass that sees a switch first is the one that
  // records it, in `mm.profile` at its end: the next pass hands it over.)
  // (2) THE UPGRADE. A store with no handed-over switch on record (0.7.15 and older kept none) hands over the switch on
  // record when it is less than SWITCH_PINS_UPGRADE_MS old, so the first sync of 0.7.16 repairs the switch of 11-03. An
  // older one is left alone.
  const switchSince = Number(profileSeen?.since)
  const switchedFrom = profileSeen?.from
  const switchHere = own !== undefined && profileSeen?.dir === own && typeof switchedFrom === 'string' && switchedFrom !== '' && Number.isFinite(switchSince)
  const handedOver = switchHere ? await storeGet<{ since?: unknown; at?: unknown } | null>($, 'mm.switchPins', null) : null
  const handOver = switchHere && (handedOver && typeof handedOver === 'object' && handedOver.since !== undefined ? Number(handedOver.since) !== switchSince : now - switchSince < SWITCH_PINS_UPGRADE_MS)
  // ⛔ (0.7.44, Rob 2026-11-10, of the client threads still pinned after a switch: "The bridge should update them if they still
  // need to be pinned, and if they don't need me, they should be unpinned." Then: "Unless I had them pinned in the profile I'm
  // switching from." Then: "if it looks like I finished what I was working on there, you can unpin them.") A CARRIED PIN. The
  // client's thread in the profile left (`from`) is its link there (`mm.profileLinks`), else the thread whose pin record names
  // the client and whose app record is in that profile's folder (the newest, by its record's time, else its file's). When that
  // thread's record says he pinned it there (`isStarred`), the pin was not the bridge's, and its work is not finished
  // (`recordLooksFinished`), the client's thread here keeps its pin, as his (`byUs: false`, `carried`), and is pinned if it is
  // not; its `mm.unpinned` entry is dropped as for every handed-over thread, and the rest of this pass takes off no pin of it.
  // Otherwise, or when that record cannot be read in this pass (its own budget, HANDOVER_RECORDS), (1) as before.
  /** (0.7.44) The client threads here a handover carried the person's pin to: thread → the client's thread in the profile left. */
  const carriedNow = new Map<string, string>()
  if (handOver) {
    const leftLinks = await storeGet<Record<string, Record<string, string>>>($, 'mm.profileLinks', {})
    const leftDir = switchedFrom as string
    const leftMine: Readonly<Record<string, string>> = leftLinks && typeof leftLinks === 'object' && leftLinks[leftDir] && typeof leftLinks[leftDir] === 'object' ? leftLinks[leftDir] : {}
    /** (0.7.44) The client's thread in the profile left, or undefined. */
    const leftThread = async (pid: string, sid: string): Promise<string | undefined> => {
      const linked = leftMine[pid]
      if (typeof linked === 'string' && THREAD_ID.test(linked) && linked !== sid) return linked
      let best: { sid: string; at: number } | undefined
      for (const [x, p] of Object.entries(pins)) {
        if (x === sid || !THREAD_ID.test(x) || !p || typeof p !== 'object' || p.projectId !== pid) continue
        const m = await records.listedIn(x, leftDir)
        if (m === undefined) continue
        const at = Number(p.at) || m
        if (!best || at > best.at) best = { sid: x, at }
      }
      return best?.sid
    }
    for (const { pid, sid, s } of clientThreadsHere()) {
      if (sid in unpinned) freed.push(sid)
      const left = await leftThread(pid, sid)
      const mineHere = pinFor(pid, sid, false)
      if (left && mineHere) {
        const rec = await records.inFolder(left, leftDir)
        if (!rec) await logAuto($, `profile switch: ${cleanName(mineHere.client)} (${pid}) could not read the record of its thread ${left} in the profile you left: its pin is the bridge's`)
        else if (rec.said.starred === true && pins[left]?.byUs !== true && !rec.said.finished) {
          handed[sid] = { ...mineHere, carried: left, at: now }
          carriedNow.set(sid, left)
          await logAuto($, `profile switch: ${cleanName(mineHere.client)} (${pid}) stays pinned: you pinned its thread ${left} in the profile you left and it is not finished`)
          continue
        }
      }
      const record = s.pinned ? pinFor(pid, sid, true) : pins[sid]?.byUs ? pinFor(pid, sid, false) : undefined
      if (record && !sameValue(pins[sid], record)) handed[sid] = record
    }
  }
  // (3) A BRAND-NEW KICKOFF THREAD'S FIRST PIN IS THE BRIDGE'S. A client thread here with no pin record yet, already
  // pinned when this pass first sees it, whose first prompt opened with its own client's [mm-link] marker (`mm.marked`
  // names this client) less than KICKOFF_PIN_MS before (`mm.markedAt`): Claude started it (`kickoffs`, the switch
  // routine) and pinned it; the person has not touched it yet. Its record says ours (`byUs: true`). ⛔ Every other first
  // sighting of a pinned thread stays the person's, as before (the want and named loops below), and so does one this
  // pass found archived (`archivedHere`: its marker record may be this pass's own, kept for an archived link, above).
  for (const { pid, sid, s } of clientThreadsHere()) {
    if (!s.pinned || pins[sid] !== undefined || handed[sid] !== undefined || marked[sid] !== pid || archivedHere.has(sid)) continue
    const at = markedAt[sid]
    if (typeof at !== 'number' || !Number.isFinite(at) || !(now - at < KICKOFF_PIN_MS)) continue
    const record = pinFor(pid, sid, true)
    if (record) handed[sid] = record
  }
  // ⛔ Stored at once, BEFORE any app call of this pass (F2), each over a fresh copy: the dropped unpins first, then the
  // pin records (F7's order), then the switch as handed over, so a write refused midway leaves the switch to be handed
  // over again by the next pass. `was` takes each, so the pass's own writes at its end change nothing more here.
  if (freed.length) {
    await patchStore<Record<string, Unpinned>>($, 'mm.unpinned', {}, fresh => {
      const drop = freed.filter(sid => sid in fresh)
      if (!drop.length) return false
      for (const sid of drop) delete fresh[sid]
    })
    for (const sid of freed) {
      delete unpinned[sid]
      delete was.unpinned[sid]
    }
  }
  // (4) ⛔ (0.7.195) A PIN OF OURS THE APP PUT BACK (pin-back.ts): it is the bridge's again, so the rest of this pass keeps it or takes it off as
  // it does its own. A clear already acted on for that thread is acted on again.
  const tookOff = await storeGet<Record<string, TookOff>>($, TOOK_OFF_KEY, {})
  const tookOffWas = copyOf(tookOff)
  if (Object.keys(tookOff).length) {
    const typedIn = await storeGet<Seen>($, 'mm.seen', {})
    const awakeFrom = awakeSince(await instanceId($), now)
    for (const [sid, rec] of Object.entries(tookOff)) {
      const s = live.get(sid)
      if (!s && !gone.has(sid)) continue
      const next = s ? tookOffNow(rec, s.pinned === true, Number(typedIn[sid]?.human) || 0, now, awakeFrom) : 'over'
      if (typeof next === 'object') {
        tookOff[sid] = next
        continue
      }
      delete tookOff[sid]
      const pid = ownerOf(sid, links) ?? pins[sid]?.projectId
      if (next !== 'back' || !pid || nonClientProject(pid) || nonClientPin(pins[sid]) || carriedNow.has(sid)) continue
      const record = pinFor(pid, sid, true)
      if (record) handed[sid] = record
      delete cleared[sid]
      await logAuto($, `thread ${sid}: the app put back a pin the bridge had taken off before this computer slept; it is the bridge's again`)
    }
  }
  if (Object.keys(handed).length) {
    await patchStore<Record<string, Pin>>($, 'mm.pins', {}, fresh => {
      for (const [sid, record] of Object.entries(handed)) fresh[sid] = record
    })
    for (const [sid, record] of Object.entries(handed)) {
      pins[sid] = record
      was.pins[sid] = copyOf(record)
    }
  }
  if (handOver) await $.store.set('mm.switchPins', { since: switchSince, at: now })
  // ⛔ (0.7.100, Rob 2026-12-02: "If there's anything we can do to speed up this routine") the switch routine's plan, begun now in
  // the background, so it is ready before he types: never waited for here
  if (handOver) void precomputeSwitchPlan($, switchSince).catch(err => noteFailure($, 'switch plan', err))

  // The threads that should be pinned now. R1 (0.5.2, Rob 2026-10-13: "Pinned is something the server
  // recognized needs to be done within the next 24 hours, whether it's a reply or work that must be started
  // within 24 hours to finish by an ETA. Once that's clear, it moves to un-pinned"): the linked thread of every
  // client on the list whose act-by time is past or within the next 24 business hours (`pinsNow`). No cap: a
  // pin means "needs you". A client further out is on the list, its thread named and not pinned.
  // ⛔ A pin the person took off stays off (Rob, 2026-10-12: a hand unpin lasted five minutes and he asked why
  // it came back). "We pinned this thread, and it is not pinned now though we did not unpin it" is the
  // person's doing: whenever the bridge unpins a thread itself, it drops or disowns the pin record first.
  // It is remembered with the newest time of each kind of thing the client had then, and the thread is not
  // pinned again until one of them is newer, or the person presses Update or Start for the client or types
  // /mm link there (`pinAgain`), or pins it again themselves. Its name is kept up to date all the while.
  // ⛔ (0.5.14) Or until it is late. On 2026-10-16 a client's reply came due at 11:59 AM ET. The pin on its thread
  // had come off the evening before and nothing new came, so the thread sat unpinned while the Needs-you list
  // showed it late, and Rob asked why it was late there but not pinned. A hand unpin now holds only while the
  // item is still ahead of its time: once the client's act-by time passes after the pin came off, the thread is
  // pinned again, once for that act-by time. A pin the person takes off a thread that is already late stays off
  // until something newer comes, as before. "After the pin came off" is measured from `seen`, the last sync
  // before the one that found the pin off: the pin was on then, as far as the bridge knew. An act-by time
  // between those two syncs (five minutes apart, or a night apart on a computer that slept) may have come
  // before the unpin or after it; the thread is pinned again, once (a missed reply costs more than one pin).
  // After that pin the sync that finds it off again is later than the act-by time, so a second unpin stands.
  // (`newestOf`, the newest time of each kind of thing the client has, is (0.7.6) the module's: `mayRevive` reads it too)
  /** (0.5.14) When the pin of a thread this sync finds off was last known to be on: the sync before this one. */
  const pinSeen = Number.isFinite(before?.at) ? Math.min(before?.at as number, now) : now
  for (const sid of Object.keys(unpinned)) if (gone.has(sid)) delete unpinned[sid]
  // (0.7.18) a client of a teammate's that the bridge pinned to check on them (`pinsFor`) is read the same way
  for (const it of [...items, ...quiet]) {
    const sid = links[it.projectId]
    const s = sid ? live.get(sid) : undefined
    // (0.7.177) an old thread of a client whose thread a server holds: the bridge takes its own pin off it, and nobody's unpin is read there
    if (!sid || !s || onServer(it.projectId)) continue
    if (s.pinned) {
      delete unpinned[sid] // pinned again, by the person
      continue
    }
    const pin = pins[sid]
    if (pin?.byUs && pin.projectId === it.projectId && !(sid in unpinned)) unpinned[sid] = { at: now, ...newestOf(it), seen: pinSeen }
  }
  // ⛔ (0.7.68) A DECLARATION GOES with its thread: archived or gone (the app said so, by its list or asked by id), or no client's
  // linked thread any more (unlinked, or its client moved to another thread). One this pass cannot see is kept, as its link is.
  const ended = new Set<string>()
  for (const sid of Object.keys(declared)) {
    // (0.7.155) a non-client thread's (`loose`) stands with no link; and the end of one goes to OW, so no other computer pins it
    const over = gone.has(sid) || live.get(sid)?.isArchived === true || records.said(sid)?.archived === true
    if (!over && (ownerOf(sid, links) !== undefined || declared[sid]?.loose)) continue
    // (one whose thread the app here does not have, while OW still holds it, is placed below: it may be on another computer)
    if (notHere.has(sid) && owWaits.some(w => w.sid === sid)) continue
    if (declared[sid]?.ow || ownAsk(declared[sid])?.ow) await clearWait($, owOf($), sid, over ? 'archived' : 'cleared')
    // ⛔ (0.7.190) unlinked, a thread still has its steps that need a click: they stand as a non-client thread's do
    const steps = over ? undefined : withoutOwn(declared[sid])
    if (steps) {
      declared[sid] = { ...steps, loose: true }
      continue
    }
    delete declared[sid]
    ended.add(sid)
  }
  // ⛔ (0.7.155) and each question OW holds, by where its thread is: pinned here, taken over by its client's thread here, or on the list
  // of what waits on the person and is not in this app (`Last.asks`)
  const askHome = owWaits.length ? await home($) : ''
  // (the member of this pass's own feed: at a first sync none is on record yet, and the person may well be on another computer)
  let hereNow: Promise<boolean> | undefined
  const personHere = (): Promise<boolean> => (hereNow ??= (async () => !(await inUseElsewhere($, { ...owOf($, now), member: async () => member.toLowerCase() }, await typedAt($))))())
  /** A client as this computer knows it: its name, and its thread in this app ('unknown': not looked at). */
  const clientInApp = (pid: string): { name: string; holder?: string | undefined; starts: boolean; onServer?: true } | undefined => {
      if (nonClientProject(pid)) return undefined
      const it = listedNow.get(pid)
      const name = cleanName(it?.client ?? '') || cleanName(shortName(String(feed.projects?.find(p => p && p.project_id === pid)?.name ?? '')))
      if (!name) return undefined
      // ⛔ (0.7.177) its thread is on their server: no thread here takes the question, and none is opened for it (`bringHere`)
      if (onServer(pid)) return { name, starts: false, onServer: true }
      const sid = links[pid]
      const s = sid ? live.get(sid) : undefined
      const holder = !sid || away.has(sid) || gone.has(sid) || notHere.has(sid) ? undefined : s && !s.isArchived && !unseen.has(sid) ? sid : 'unknown'
      return { name, holder, starts: holder === undefined && it !== undefined && canStart(it) && pinsFor(it, now) }
    }
  const placed = owWaits.length
    ? await placeAsks($, {
        ow: owOf($), rows: owWaits.filter(w => !ended.has(w.sid) && !packagesGone.has(w.sid)), declared, now, machine: (await machineIdOf($)) ?? '', profile: await profileKeyOf($),
        personHere,
        place: sid => {
          const s = live.get(sid)
          if (s?.isArchived === true || archivedHere.has(sid) || records.said(sid)?.archived === true) return 'archived'
          if (away.has(sid)) return 'elsewhere'
          if (notHere.has(sid)) return 'gone'
          return s && !unseen.has(sid) && !gone.has(sid) ? 'here' : 'unknown'
        },
        clientOf: clientOfThread,
        client: clientInApp,
        said: sid => {
          const r = records.said(sid)
          return { transcript: r ? transcriptPath(askHome, r.cwd, r.cli) : undefined, title: titles[sid] }
        },
      })
    : { fromOw: {}, adopt: {}, asks: [] }
  /** (0.7.155) Every question whose thread is in this app: this computer's own record, and OW's word of a server thread's. */
  const asksSaid: Record<string, Declared> = { ...placed.fromOw, ...placed.adopt, ...declared }
  // ⛔ (0.7.168, Rob 2026-12-24: "unpin and task clering shouldnt happen until after i click last approval") and every open approval box
  // or question in a thread here, by the app's own mark on its row (boxes.ts): it pins its thread as a question does, until it is answered
  const boxes = openBoxes(live.values(), boxesOf(before?.boxes), now)
  const asksHere = withBoxes(asksSaid, boxes, sid => live.get(sid)?.pinned === true, now)
  // ⛔ (0.7.70) and so does a scheduled wait
  // (a linked thread's goes once it is no longer that project's; one linked to none stays until its runs reported)
  for (const [sid, w] of Object.entries(runWaits)) {
    if (gone.has(sid) || live.get(sid)?.isArchived === true || records.said(sid)?.archived === true || (w.project !== undefined && ownerOf(sid, links) !== w.project)) delete runWaits[sid]
  }
  // ⛔ (0.7.68) The person took the pin off a thread its declaration pinned (`Pin.waiting`, ours or theirs), on any client's thread
  // here, on a list or not (the loop above reads only a listed client's, and only our pin): remembered as every unpin of theirs
  // is, so that declaration does not pin it again. A thread pinned again (by them) drops the record, as above.
  for (const { pid, sid, s } of clientThreadsHere(boxes)) {
    const pin = pins[sid]
    if (s.pinned) {
      if (!listedNow.has(pid) && (asksHere[sid] || pin?.waiting)) delete unpinned[sid]
      continue
    }
    if (pin?.waiting && pin.projectId === pid && !(sid in unpinned)) {
      const it = listedNow.get(pid)
      unpinned[sid] = { at: now, ...(it ? newestOf(it) : { mail: 0, pkg: 0, task: 0 }), seen: pinSeen }
    }
  }
  /** (0.7.68) The person's unpins as they stand now, before `staysOff` below lets one go for something new of the client's. */
  const unpinnedNow = new Map(Object.entries(unpinned))
  /**
   * (0.7.18, B; Rob 2026-11-03: "if something needs attention from the team member and they've unpinned it, the most recent
   * thread for that client should always be repinned again ... Our bridge should repin it if there's still something
   * needed") The threads the person took the pin off while their client still pins (`pinsFor`): pinned again on this pass,
   * named with ` · still needs you` (`Pin.again`). A thread whose client no longer pins keeps the person's unpin, as before.
   */
  const again = new Set<string>()
  /** Whether the person's unpin of this thread still stands: nothing new for its client since, and (0.5.14) its act-by time has not passed since the pin came off. (0.7.18, B) Never while its client pins. */
  const staysOff = (sid: string, it: QueueItem): boolean => {
    const u = unpinned[sid]
    if (!u) return false
    if (pinsFor(it, now)) {
      again.add(sid)
      delete unpinned[sid]
      return false
    }
    const n = newestOf(it)
    const nothingNew = n.mail <= (Number(u.mail) || 0) && n.pkg <= (Number(u.pkg) || 0) && n.task <= (Number(u.task) || 0)
    const act = Number.isFinite(it.actBy) ? (it.actBy as number) : it.dueAt
    const on = Number.isFinite(u.seen) ? (u.seen as number) : Number(u.at) || 0
    const lateSince = Number.isFinite(act) && act <= now && act > on
    if (nothingNew && !lateSince) return true
    delete unpinned[sid]
    return false
  }

  // (A linked thread that cannot be seen takes no place: nothing can be done to it in this sync.)
  const want = new Map<string, QueueItem>()
  // Threads that are named and not pinned, each with its name: one whose pin the person took off, the thread
  // of a client further out than the pin's window, the thread of a client in one of the two closed groups, and
  // (R8) the thread of a client whose newer send the server is checking. `unpin`: `ours`, the bridge takes its
  // own pin off it (never the person's); `any`, whoever pinned it (R8, R14: it is off the person's plate);
  // false, it is left as it is.
  const named = new Map<string, { it: QueueItem; unpin: 'ours' | 'any' | false; title: string }>()
  /**
   * (0.7.23, coordinator 2026-11-05) The clients whose thread the checking loop names (R8: off the person's plate, unpinned
   * whoever pinned it): never "should be pinned", so the pin report leaves them out of its items.
   */
  const checkedOff = new Set<string>()
  for (const it of checking) {
    const sid = links[it.projectId]
    // (0.7.177) here and in the three loops below: no name and no pin for the old thread of a client whose thread a server holds
    if (oldCopy(it.projectId)) continue
    const fast = fastState(it, now)
    if (sid && live.has(sid) && !named.has(sid) && fast) {
      named.set(sid, { it, unpin: unpinFor(it, 'any'), title: checkingTitle(it.client, fast.at, now) })
      checkedOff.add(it.projectId)
    }
  }
  /** (0.7.23) The threads named here because the person's unpin stands: what the pin report calls `person_unpinned`. */
  const stayedOff = new Set<string>()
  for (const it of [...items, ...quiet]) {
    const sid = links[it.projectId]
    if (sid && live.has(sid) && !named.has(sid) && !oldCopy(it.projectId) && staysOff(sid, it)) {
      named.set(sid, { it, unpin: false, title: threadTitle(it, now) })
      stayedOff.add(sid)
    }
  }
  // (0.7.18) a client whose drafts or tickets a teammate has is named and never pinned. ⛔ (0.7.21) For the founder, and
  // (0.7.34) for the PM: such a client's thread is named and our pin comes off it (0.7.18 to 0.7.33 pinned it for them)
  for (const it of quiet) {
    const sid = links[it.projectId]
    if (!sid || !live.has(sid) || named.has(sid) || oldCopy(it.projectId)) continue
    if (pinsFor(it, now)) want.set(sid, it)
    else named.set(sid, { it, unpin: unpinFor(it, 'ours'), title: titleFor(it, now) })
  }
  // R1: a linked thread is pinned only while something of its client has a clock for the viewer: overdue (since the cut,
  // `listCutoff`) or due within the next 24 business hours (`pinsNow`). Every other one is named, and the bridge takes its
  // OWN pin off it, never the person's (`unpin: 'ours'`); the person's own unpin stands (`staysOff`, above).
  // ⛔ (0.7.12, Rob 2026-10-30: "I saw some things that were pinned with no hours left or hours overdue, and they're yellow
  // icons. I'd assumed I could unpin them. I'm not sure why they were pinned in the first place.") 0.7.11 also pinned the
  // thread of every ACTIVE client whatever its time, so threads named only `🟡 <client> · task`, whose items were undated
  // tickets, were pinned with no clock. A pin needs a clock again: an undated client is never pinned, active or not, and
  // the pins 0.7.11 put on such threads come off here (they are ours). The internal queue was never pinned that way.
  // (0.7.27) A client's own pace row pins as its status says (`ownPins`). ⛔ (0.7.32, Rob 2026-11-06, over 0.7.27's "Shouldn't
  // it be pinned?": "a ticket with no due date never pins and never asks for a date, for anyone") An undated ticket never
  // does, and a pin 0.7.27 to 0.7.31 put on one comes off here (it is ours).
  // ⛔ (0.7.18, Rob 2026-11-03: "The pinned is for when action is needed from you, not when something has a timer left for a
  // teammate to answer") Only what needs the person pins by R1's 24 business hours (`ownActBy`): a reply whose drafts a
  // teammate holds, a package a teammate decides on and a teammate's ticket never pin. ⛔ (0.7.21, 0.7.34) A thread 0.7.18 to
  // 0.7.33 pinned only for that (the founder's, then the PM's) is named for what is its own and our pin comes off (`unpin: 'ours'`).
  for (const it of items) {
    const sid = links[it.projectId]
    if (!sid || !live.has(sid) || want.has(sid) || named.has(sid) || oldCopy(it.projectId)) continue
    if (pinsFor(it, now)) want.set(sid, it)
    else named.set(sid, { it, unpin: unpinFor(it, 'ours'), title: threadTitle(it, now) })
  }

  // ⛔ (0.7.70, Rob 2026-11-24: "When we're waiting for a scheduled run before something needs me again, it should probably unpin
  // and then only repin after the run goes or it fails." Then: "we set up the watchdogs to make sure outreach is running right in
  // all channels for clients. If something is not running properly, it's supposed to pin itself ... But if everything I need to do
  // is already scheduled and we're waiting for the send to know that it's been fixed, I think we can unpin until we know there's an
  // issue again that I need to do something with.") A LINKED THREAD THAT WAITS ONLY ON A SCHEDULED RUN IS NOT PINNED FOR WHAT ITS
  // CLIENT ALREADY HAD. The thread declares it itself (`mm waiting scheduled`, `mm.runwait`): the runs' times, the OW ticket they
  // note their results on, and what its client had for the viewer then (`RunWait.base`). While the wait stands, the feed's pin of
  // that thread (R1's clock, B's pin again over the person's unpin) is set aside: the thread is named for what is due, with
  // ` · waits on a run <when>`, and the bridge takes its OWN pin off (never the person's). The thread is pinned again on the first
  // of: (1) anything new for the client since the wait began (`newSince`: a ticket of the viewer's that opens or reopens, as a
  // watchdog's or a run's "short" ticket does, a client message, a package): the wait ENDS, and the usual rules act from this pass;
  // (2) a run with no note on its ticket RUN_GRACE_MS after its time (`missed`, a run that failed or never ran: unproven is
  // pinned): pinned as a declaration is (`asking`, `Pin.waiting`), named ` · run missed`, until its note lands (then it is held
  // off again) or the thread clears or renews the wait; (3, 0.7.84) a run whose note says a fail word (`failed`: SHORT, or one the
  // wait names), pinned as a missed run is, named ` · run reported SHORT`, until the thread clears or renews the wait. A run that
  // reports and brings nothing new leaves the thread unpinned while a later run is due. ⛔ (0.7.84) Once every run has reported,
  // the wait is over: the usual rules act on the thread from that pass (0.7.70 held it up to 21 days, so a dated ticket still
  // open could go late unpinned). ⛔ The person's own unpin of a missed or failed run's pin stands, as for a declaration. Any
  // linked thread here (a client's or an internal project's), never another profile's or one this pass cannot see.
  /** (0.7.70) The projects whose thread a wait holds unpinned this pass: never "should be pinned" in the pin report. */
  const runHeld = new Set<string>()
  /** (0.7.81) And what each one's thread's name says of its wait, for the pane's Coming up line. */
  const runHeldWords = new Map<string, string>()
  /** (0.7.70) The threads a missed run (0.7.84: or a failed one) pins again: thread → its project, the wait and where it stands. */
  const runMissed = new Map<string, { pid: string; w: RunWait; st: Extract<RunState, { kind: 'missed' | 'failed' }> }>()
  for (const [sid, w] of Object.entries(runWaits)) {
    if (w.project === undefined) continue
    const pid = ownerOf(sid, links)
    const s = live.get(sid)
    // (0.7.177) an old thread of a client whose thread a server holds: its wait stays on record, and pins or names nothing here
    if (!pid || !s || s.isArchived || !isUuid(pid) || away.has(sid) || unseen.has(sid) || gone.has(sid) || oldCopy(pid)) continue
    if (pins[sid] !== undefined && pins[sid]?.projectId !== pid) continue
    const it = listedNow.get(pid)
    // (a wait declared before this bridge's first sync stored its item's ticket ids: what the client has now is its baseline)
    if (!w.base) {
      runWaits[sid] = { ...w, base: baselineOf(it) }
    } else if (newSince(it, w.base, w.at)) {
      delete runWaits[sid]
      await logAuto($, `thread ${sid}: something new for its client since it began waiting on a scheduled run; the wait is over and the usual pin rules act`)
      continue
    } else if (w.base.asks === undefined) {
      // (0.7.84) a wait on record from before 0.7.84: the asks open now were all asked before it began (newSince), so they are its baseline
      runWaits[sid] = { ...w, base: { ...w.base, asks: baselineOf(it).asks ?? [] } }
    }
    const st = runState(w, now)
    if (st.kind === 'missed' || st.kind === 'failed') {
      runMissed.set(sid, { pid, w, st })
      continue
    }
    // ⛔ (0.7.84) every run reported and none failed: the wait is over, and the usual rules act from this pass
    if (st.kind === 'done') {
      delete runWaits[sid]
      await logAuto($, `thread ${sid}: every scheduled run it waited on reported on ticket ${w.ticket.slice(0, 8)}; the wait is over and the usual pin rules act`)
      continue
    }
    if (!it) continue
    want.delete(sid)
    again.delete(sid)
    const prev = named.get(sid)
    // ⛔ (0.7.140) a non-client thread that is Queued keeps its pin: named for its wait, never unpinned
    const keep = it.internal === true || nonClientProject(pid) || nonClientPin(pins[sid])
    named.set(sid, { it, unpin: keep || prev?.unpin === false ? false : prev?.unpin === 'any' ? 'any' : 'ours', title: `${prev?.title ?? threadTitle(it, now)} · ${runWaitSuffix(st, now)}` })
    runHeld.add(pid)
    runHeldWords.set(pid, runWaitSuffix(st, now))
  }

  // ⛔ (0.7.68, Rob 2026-11-23, of two client threads that ended their turn waiting on him and were not pinned: "why are they
  // waiting on me but not pinned? yeah you should pin them and we may need to fix something". Then: "it depends on what the
  // question is and how important it is I answer it. you almost always end with a question. we can probably come up with some
  // rules around what types of questions need answering." Claude recommended four kinds, and he approved them: "Yes, build it".)
  // A CLIENT'S THREAD THAT SAYS IT WAITS ON THE PERSON IS PINNED. The thread declares it itself (`mm waiting <type> -- <question>`,
  // `mm.waiting`), since only the thread knows what its question is about (the app's own `blocked` status pinned 82 of 309
  // threads in a week). While a declaration stands, the client's linked thread here (`clientThreadsHere`: never an unlinked or an
  // internal project's thread, never another profile's or one this pass cannot see) is pinned as the bridge's (`byUs: true`,
  // `Pin.waiting`) though the feed does not pin it, and this pass takes no pin off it: it leaves the names and the unpins of the
  // loops above (R1, R8 checking, a teammate's) and of the two sweeps below (R7, R14). One the person had pinned already stays
  // theirs. A thread the feed pins too is the feed's (`want`): its sentence and its name, which name a due time. Once the
  // declaration goes (the person's prompt there, for a `send` the end of the turn that prompt starts (0.7.168), `waiting clear`, the
  // thread archived or unlinked) the rules above and below act
  // on it as on any pin of ours again. ⛔ The person's unpin stands for that declaration: an unpin found after it was made
  // (`Unpinned.at` later than `Declared.at`) keeps the pin off, and is kept on record while it stands; a newer declaration pins
  // the thread again. ⛔ The same on every computer: the thread is in that person's profile, so its question is theirs.
  /** (0.7.68) The threads a declaration pins this pass: thread → its client, the declaration and the name it gets. */
  const asking = new Map<string, { pid: string; d?: Declared; title: string; name: string; /** (0.7.71) a missed run's (0.7.84: or a failed one's) alert key: once per miss or failed note */ runSig?: string }>()
  /** (0.7.68) The threads whose declaration the person's unpin holds off: named as before, never pinned for it. */
  const askHeld = new Set<string>()
  /** (0.7.68) The name of each client a declaration pins or would pin, for the pin report. */
  const askNames = new Map<string, string>()
  for (const { pid, sid, s } of clientThreadsHere(boxes)) {
    const d = asksHere[sid]
    if (!d || want.has(sid)) continue
    // (the name in its pin record: the client's as listed, else on record, else as the feed names its project anywhere)
    const fromProjects = feed.projects?.find(p => p && p.project_id === pid)?.name
    const name = cleanName(pinFor(pid, sid, false)?.client ?? '') || (typeof fromProjects === 'string' ? cleanName(shortName(fromProjects)) : '')
    // ⛔ with no name to put on record it cannot be named or unpinned by name later: left as it is
    if (!name) continue
    askNames.set(pid, name)
    const u = unpinnedNow.get(sid)
    if (!s.pinned && u && Number(u.at) > d.at) {
      askHeld.add(sid)
      // (`staysOff` lets an unpin go for something new of the client's; for this declaration it still stands)
      if (!(sid in unpinned)) unpinned[sid] = u
      continue
    }
    const listedIt = listedNow.get(pid)
    const n = named.get(sid)
    const title = n?.title ?? (listedIt ? titleFor(listedIt, now) : answerTitle(name))
    asking.set(sid, { pid, d, title, name })
    named.delete(sid)
    stayedOff.delete(sid)
    // pinned for this declaration: an unpin from before it is spent (left, it would keep our pin on once the declaration goes)
    delete unpinned[sid]
  }

  // ⛔ (0.7.70) A missed run pins its thread as a declaration does, after them: the feed's own pin keeps the thread (its name gets
  // ` · run missed`, in `want`'s loop). The person's unpin after the miss stands: one found on a pin of ours for it (`Pin.waiting`)
  // is put on record here for any linked thread, since the loop above records it for a client's thread only.
  for (const [sid, m] of runMissed) {
    const s = live.get(sid)
    if (!s || want.has(sid) || asking.has(sid)) continue
    const fromProjects = feed.projects?.find(p => p && p.project_id === m.pid)?.name
    const name = cleanName(pinFor(m.pid, sid, false)?.client ?? '') || (typeof fromProjects === 'string' ? cleanName(shortName(fromProjects)) : '')
    if (!name) continue
    askNames.set(m.pid, name)
    const had = pins[sid]
    if (!s.pinned && !unpinnedNow.has(sid) && had?.waiting === true && had.byUs && had.projectId === m.pid) {
      const listedIt = listedNow.get(m.pid)
      unpinnedNow.set(sid, { at: now, ...(listedIt ? newestOf(listedIt) : { mail: 0, pkg: 0, task: 0 }), seen: now })
    }
    const u = unpinnedNow.get(sid)
    if (!s.pinned && u && Number(u.at) >= (m.st.kind === 'missed' ? m.st.since : m.st.at)) {
      askHeld.add(sid)
      if (!(sid in unpinned)) unpinned[sid] = u
      continue
    }
    const listedIt = listedNow.get(m.pid)
    const sig = m.st.kind === 'missed' ? `run-missed:${m.st.since}` : `run-failed:${m.st.at}`
    asking.set(sid, { pid: m.pid, title: listedIt ? `${titleFor(listedIt, now)} · ${runWaitSuffix(m.st, now)}` : runMissedTitle(name, runWaitSuffix(m.st, now)), name, runSig: sig })
    named.delete(sid)
    stayedOff.delete(sid)
    delete unpinned[sid]
  }

  /**
   * (0.7.28) Whether a thread the bridge is about to name or pin is a scheduled task's run, asked by id just before: the
   * app's list does not say, and a run must get no name from us. One the app does not answer for now goes on as before.
   */
  const isRun = async (sid: string): Promise<boolean> => {
    if (live.get(sid)?.byId) return false
    const found = await askApp($, sid)
    if (typeof found !== 'object' || !found.scheduled) return false
    letGoRun(sid)
    want.delete(sid)
    named.delete(sid)
    return true
  }
  /** (0.7.28) What the app refused this pass: on the sync record, and in /mm status. */
  const refused: PinRefused[] = []
  /** (0.7.29) The refusals on record. */
  const pinWaits = await storeGet<Record<string, PinWait>>($, 'mm.pinwait', {})
  const waitingOnPin = (sid: string): boolean => {
    const w = pinWaits[sid]
    return w !== undefined && now < w.until
  }
  /**
   * ⛔ (0.7.29) A thread whose refusal is still waiting: not asked, and still on the record and in /mm status for as long as
   * the pass wants it changed.
   */
  const heldBack = (sid: string, pinned: boolean): boolean => {
    if (!waitingOnPin(sid)) return false
    if (!refused.some(r => r.thread === sid)) {
      const client = pins[sid]?.client
      refused.push({ thread: sid, ...(client ? { client } : {}), pinned, why: pinWaits[sid]?.why ?? '' })
    }
    return true
  }
  /**
   * ⛔ (0.7.28) One `set_pinned`, for every pin and unpin of this pass: false when the app refused it, and ONE REFUSAL NEVER
   * STOPS THE PASS. Each caller leaves that thread as it would with no writes left, for a later sync to finish, and goes on
   * to the next. A refusal in the words the app uses for a scheduled task's run lets that run go (above). ⛔ (0.7.29) Any
   * other refusal waits PIN_WAIT_MS for that thread (`mm.pinwait`), and is reported once per thread and reason: a line in
   * bridge-notices.log, and `pinRefused` in the heartbeat file, where `refreshError` is.
   */
  const setPin = async (sid: string, pinned: boolean): Promise<boolean> => {
    // ⛔ (0.7.98, Rob 2026-12-02: "ive also seen threads unpin before the last approval click and i want to make sure message
    // fully sent before unpin") NEVER AN UNPIN WHILE THE THREAD IS IN THE MIDDLE OF A TURN (`running`, the app's `isRunning`). A
    // turn that sends is still running while its send waits on the person's click and while the send runs; the feed can call the
    // client clear (R14) or checked (R8) as soon as the server has the approval, before the last item has gone. Every unpin
    // caller treats false as a sync with no writes left: the record stays and the first sync after the turn ends, with the send's
    // result read back in the thread, takes the pin off. A pin is never held back: it only makes a thread easier to find.
    if (!pinned && live.get(sid)?.running === true) return false
    // (the clear sweep comes to a thread the loop before it was just refused for: once per pass is enough)
    if (refused.some(r => r.thread === sid && r.pinned === pinned)) return false
    if (heldBack(sid, pinned)) return false
    try {
      await mcpJson($, 'ccd_sidebar', 'set_pinned', { session_id: sid, pinned })
      // (0.7.195) an unpin is watched until it is seen to hold (pin-back.ts)
      if (pinned) delete tookOff[sid]
      else tookOff[sid] = { at: now, from: now, last: now }
      if (pinWaits[sid]) {
        delete pinWaits[sid]
        await patchStore<Record<string, PinWait>>($, 'mm.pinwait', {}, fresh => {
          delete fresh[sid]
        }).catch(() => {})
      }
      return true
    } catch (err) {
      const why = errorText(err)
      const client = pins[sid]?.client
      refused.push({ thread: sid, ...(client ? { client } : {}), pinned, why })
      if (why.includes(SCHEDULED_RUN)) {
        letGoRun(sid)
        want.delete(sid)
        named.delete(sid)
        return false
      }
      const known = pinWaits[sid]?.why === why
      const wait: PinWait = { until: now + PIN_WAIT_MS, why }
      pinWaits[sid] = wait
      await patchStore<Record<string, PinWait>>($, 'mm.pinwait', {}, fresh => {
        fresh[sid] = wait
        capped(fresh)
      }).catch(() => {})
      if (!known) await logAuto($, `thread ${sid}: the app refused to ${pinned ? 'pin' : 'unpin'} it (${why}); not asked again for 6 hours`)
      return false
    }
  }
  /** (0.7.33) What the app refused this pass when asked to name a thread: on the sync record, and in /mm status. */
  const nameRefused: NameRefused[] = []
  /** (0.7.33) The refusals on record. */
  const nameWaits = await storeGet<Record<string, PinWait>>($, 'mm.namewait', {})
  /**
   * ⛔ (0.7.33) One `set_session_title`, for every rename of this pass, in the shape of `setPin`: false when the app refused
   * it, and ONE REFUSAL NEVER STOPS THE PASS (a typed /mm said "did not finish" and the list stood still on it, as for a pin
   * in 0.7.28). Each caller keeps its records, for a later sync to finish. A refusal in the words the app uses for a scheduled
   * task's run lets that run go. Any other waits PIN_WAIT_MS for that thread (`mm.namewait`), and is reported once per thread
   * and reason: a line in bridge-notices.log, and `nameRefused` in the heartbeat file.
   */
  const setName = async (sid: string, title: string): Promise<boolean> => {
    if (nameRefused.some(r => r.thread === sid)) return false
    const client = pins[sid]?.client
    const w = nameWaits[sid]
    if (w !== undefined && now < w.until) {
      nameRefused.push({ thread: sid, ...(client ? { client } : {}), why: w.why })
      return false
    }
    try {
      await mcpJson($, 'ccd_session_mgmt', 'set_session_title', { session_id: sid, title })
      if (nameWaits[sid]) {
        delete nameWaits[sid]
        await patchStore<Record<string, PinWait>>($, 'mm.namewait', {}, fresh => {
          delete fresh[sid]
        }).catch(() => {})
      }
      return true
    } catch (err) {
      const why = errorText(err)
      nameRefused.push({ thread: sid, ...(client ? { client } : {}), why })
      if (why.includes(SCHEDULED_RUN)) {
        letGoRun(sid)
        want.delete(sid)
        named.delete(sid)
        return false
      }
      const known = nameWaits[sid]?.why === why
      const wait: PinWait = { until: now + PIN_WAIT_MS, why }
      nameWaits[sid] = wait
      await patchStore<Record<string, PinWait>>($, 'mm.namewait', {}, fresh => {
        fresh[sid] = wait
        capped(fresh)
      }).catch(() => {})
      if (!known) await logAuto($, `thread ${sid}: the app refused to rename it (${why}); not asked again for 6 hours`)
      return false
    }
  }
  let writes = 0
  /** False when the app refused the name (`setName`). ⛔ A refused write of the name to give back still throws: nothing was asked of the app. */
  const rename = async (s: AppThread, title: string): Promise<boolean> => {
    // The thread's own name is kept from before the first time we rename it, so /mm unlink can give it back.
    // ⛔ Stored BEFORE the app is asked to rename (review of 79cbc596, F2): a pass that fails after the rename
    // still leaves the name to give back. (A name another session stored first for the thread is kept.)
    const sid = s.sessionId
    const own = s.title
    if (titles[sid] === undefined && own && !isOurTitle(own)) {
      await patchStore<Record<string, string>>($, 'mm.titles', {}, fresh => {
        if (fresh[sid] !== undefined) return false
        fresh[sid] = own
      })
      titles[sid] = own
      was.titles[sid] = own
    }
    if (!(await setName(sid, title))) return false
    s.title = title
    writes++
    return true
  }
  /**
   * A pin record stored at once, BEFORE the app is asked to rename or pin the thread it is about (F2): a
   * pass that fails after those calls leaves the record, so a later sync takes our pin off and gives the
   * name back. Nothing is written when the store already has this record.
   */
  const recordPin = async (sid: string, record: Pin): Promise<void> => {
    if (sameValue(pins[sid], record)) return
    await patchStore<Record<string, Pin>>($, 'mm.pins', {}, fresh => {
      fresh[sid] = record
    })
    pins[sid] = record
    was.pins[sid] = copyOf(record)
  }

  // A thread its client has left for a new one started from the bridge's chip (linkFromMarker put it on
  // this list). It is given back like an undone link. One that cannot be seen now waits for a later sync;
  // one that is linked again since is a client's thread, not one to give back.
  const waiting: string[] = []
  for (const sid of released) {
    if (ownerOf(sid, links) !== undefined) continue
    if (gone.has(sid)) {
      delete titles[sid]
      delete pins[sid]
    } else if (live.has(sid)) undone.push(sid)
    else waiting.push(sid)
  }

  // A link that was undone: its thread is unpinned if we pinned it and gets its own name back. No unlink
  // record: it may link itself again if the feed lists it again. (Skipped where the same pass linked the
  // thread to another client: the loop below renames it for that client.)
  for (const sid of undone) {
    if (want.has(sid) || named.has(sid)) continue
    const s = live.get(sid)
    // ⛔ (0.7.177) an old thread of a client whose thread a server holds: no name is changed. It waits on the list to give back, and
    // the bridge's own pin comes off it in the loop over the pin records, below
    if (s && onServer(pins[sid]?.projectId ?? marked[sid])) {
      if (!waiting.includes(sid)) waiting.push(sid)
      continue
    }
    // ⛔ (0.7.140) a non-client thread's pin stays, whoever put it there
    if (s && pins[sid]?.byUs && s.pinned && !nonClientPin(pins[sid])) {
      // (0.7.28) refused: its records stay, and the loop over the pin records below finishes it on a later sync
      if (!(await setPin(sid, false))) continue
      s.pinned = false
      writes++
    }
    const own = titles[sid]
    if (s && own !== undefined && s.title !== own) {
      // (0.7.33) refused: its records stay, and it is on the list to give back at a later sync
      if (!(await setName(sid, own))) {
        if (live.has(sid) && !waiting.includes(sid)) waiting.push(sid)
        continue
      }
      s.title = own
      writes++
    }
    delete titles[sid]
    delete pins[sid]
  }

  /**
   * (0.7.44) A record of the person's for a thread a handover carried keeps what it carried (`Pin.carried`), however the pass
   * below makes it again; a record of ours never does.
   */
  const keepCarried = (sid: string, record: Pin): Pin => {
    const had = pins[sid]
    return !record.byUs && had?.carried && had.projectId === record.projectId ? { ...record, carried: had.carried, ...(typeof had.at === 'number' ? { at: had.at } : {}) } : record
  }
  // ⛔ (0.7.44, Rob 2026-11-10: "Unless I had them pinned in the profile I'm switching from.") A thread a handover carried that is
  // not pinned here yet is pinned now, its record kept the person's (no record of ours is written for it first).
  for (const sid of carriedNow.keys()) {
    const s = live.get(sid)
    if (!s || s.pinned || writes >= MAX_WRITES) continue
    if (await isRun(sid)) continue
    if (!(await setPin(sid, true))) continue
    s.pinned = true
    writes++
  }

  /** (0.7.23) The threads this pass wanted pinned and had no writes left for: the pin report's `write_cap`. */
  const outOfWrites = new Set<string>()
  /**
   * (0.7.71) The threads this pass pinned just now for the person: the feed's own pins and the threads that say they wait on them, never
   * one pinned again over the person's unpin (`back`) or one a handover carried. `alertPlan` decides which are new and alerts once.
   */
  const newPins: NewPin[] = []
  const newPin = (it: QueueItem, sid: string, title: string): NewPin => ({ pid: it.projectId, sid, client: it.client, sig: pinSig(it.kind, it.actBy ?? it.dueAt), text: pinAlertText(title) })
  for (const [sid, it] of want) {
    const s = live.get(sid)
    if (s && writes >= MAX_WRITES) outOfWrites.add(sid)
    if (!s || writes >= MAX_WRITES) continue
    // (0.7.28) a run is never pinned, so only a thread that is not pinned is asked about
    if (!s.pinned && !waitingOnPin(sid) && (await isRun(sid))) continue
    // The record first, as the thread stands (a pin the person put on stays theirs), so a failed rename
    // leaves a record to give the name back by; then, just before we pin it, the record that the pin is
    // ours. (Recorded as ours any earlier, a rename that failed would read later as the person's unpin.)
    // (0.7.18, B) pinned again over the person's unpin while the client still needs them: on record (`again`), and named so
    const back = again.has(sid) || (pins[sid]?.again === true && pins[sid]?.projectId === it.projectId)
    // (0.7.44) a record of the person's keeps what a handover carried (`keepCarried`)
    const record = (byUs: boolean): Pin => keepCarried(sid, { ...pinOf(it, byUs), ...(back ? { again: true as const } : {}) })
    await recordPin(sid, record(s.pinned ? (pins[sid]?.byUs ?? false) : false))
    // (0.7.70) a thread whose scheduled run is missed, the feed pinning it too: its name says so
    const missedRun = runMissed.get(sid)
    const title = missedRun ? `${pinTitle(it, now, back)} · ${runWaitSuffix(missedRun.st, now)}` : pinTitle(it, now, back)
    // (0.7.33) a name the app refused does not stand in the way of the pin. A run the refusal let go has no pin to get.
    if (s.title !== title && !(await rename(s, title)) && !live.has(sid)) continue
    if (!s.pinned) {
      // (0.7.29) waiting on a refusal: its name is right, and its record stays not ours until the app is asked again
      if (heldBack(sid, true)) continue
      await recordPin(sid, record(true))
      if (!(await setPin(sid, true))) {
        // ⛔ The app refused the pin: our record goes back to not ours, so the next sync pins it again
        // instead of reading a pin that never was as one the person took off (L3). (0.7.28) And the pass goes on to the
        // next thread. A run the refusal let go has no record to put back.
        if (live.has(sid)) await recordPin(sid, record(false)).catch(() => {})
        continue
      }
      s.pinned = true
      writes++
      // ⛔ (0.7.123) a pin for booked calls alone is quiet (`calm`): on record, with no notification and no sound
      if (!back) newPins.push(prepOnly(it) ? { ...newPin(it, sid, title), sig: prepSig(it.actBy ?? it.dueAt), calm: true } : newPin(it, sid, title))
    } else if (!back) {
      // ⛔ (0.7.123) already pinned: booked calls alone are put on record quietly; anything else due alerts once, only when the
      // record says the pin was a quiet one (`upgrade`): the usual alert comes back when something besides the prep is due
      newPins.push(prepOnly(it) ? { ...newPin(it, sid, title), sig: prepSig(it.actBy ?? it.dueAt), calm: true } : { ...newPin(it, sid, title), upgrade: true })
    }
  }

  // ⛔ (0.7.68, Rob 2026-11-23: "yeah you should pin them") The threads a declaration pins (`asking`), after the feed's own pins,
  // in `want`'s steps: the record first, as the thread stands (a pin the person put on stays theirs, and is marked `waiting`);
  // its name; then, just before the bridge's own pin, the record that it is ours. A pin the app refuses puts the record back as
  // not ours and unmarked, so the next sync pins it again and never reads the refusal as the person's unpin (L3).
  for (const [sid, a] of asking) {
    const s = live.get(sid)
    if (s && writes >= MAX_WRITES) outOfWrites.add(sid)
    if (!s || writes >= MAX_WRITES) continue
    if (!s.pinned && !waitingOnPin(sid) && (await isRun(sid))) continue
    const base: Pin = pinFor(a.pid, sid, false) ?? { projectId: a.pid, client: a.name, byUs: false }
    const record = (byUs: boolean, marked: boolean): Pin => keepCarried(sid, { ...base, byUs, ...(marked ? { waiting: true as const } : {}) })
    await recordPin(sid, s.pinned ? record(pins[sid]?.byUs ?? false, true) : record(false, false))
    // (0.7.177) an old thread of a client whose thread a server holds gets the pin for its open box, never a name
    if (s.title !== a.title && !oldCopy(a.pid) && !(await rename(s, a.title)) && !live.has(sid)) continue
    if (!s.pinned) {
      if (heldBack(sid, true)) continue
      await recordPin(sid, record(true, true))
      if (!(await setPin(sid, true))) {
        if (live.has(sid)) await recordPin(sid, record(false, false)).catch(() => {})
        continue
      }
      s.pinned = true
      writes++
      // (0.7.71) a declaration's pin says its question; a missed run's (no declaration) is a pin like the feed's, once per miss
      // (0.7.84) and a failed run's, once per failed note
      newPins.push({ pid: a.pid, sid, client: a.name, sig: a.d ? waitingSig(a.d.type, a.d.at) : (a.runSig ?? `run-missed:${now}`), text: a.d ? waitingAlertText(a.title, a.d.ask) : pinAlertText(a.title) })
    }
  }

  // ⛔ (0.7.70) A thread linked to no project that waits on a scheduled run (an internal thread of the person's own): it unpinned
  // itself when it declared the wait, and the bridge has no pin record on it. A missed run pins it once (`repinned`); the run's
  // note landing later takes that pin off again, and the wait goes once every run has reported. (0.7.84) A run whose note says a
  // fail word pins it once too, and that pin stays until the thread clears or renews the wait. The person's unpin of that pin
  // stands: it is never pinned twice for one wait. Never a scheduled task's run, never one this pass cannot see.
  for (const [sid, w] of Object.entries(runWaits)) {
    if (w.project !== undefined) continue
    const s = live.get(sid)
    if (!s || s.isArchived || away.has(sid) || unseen.has(sid) || gone.has(sid) || ownerOf(sid, links) !== undefined || writes >= MAX_WRITES) continue
    const st = runState(w, now)
    if (st.kind === 'missed' || st.kind === 'failed') {
      if (w.repinned !== undefined || s.pinned) continue
      if (await isRun(sid)) continue
      if (!(await setPin(sid, true))) continue
      s.pinned = true
      writes++
      runWaits[sid] = { ...w, repinned: now }
      await logAuto($, st.kind === 'missed'
        ? `thread ${sid}: a scheduled run it waits on was due ${new Date(st.due).toISOString()} and has not noted ticket ${w.ticket.slice(0, 8)}; pinned again`
        : `thread ${sid}: a scheduled run it waits on noted ticket ${w.ticket.slice(0, 8)} with ${st.word}; pinned again`)
      continue
    }
    // ⛔ (0.7.140, Rob 2026-12-15: "I manage the non-client threads") a thread linked to no project is a non-client thread: the pin a
    // missed or failed run put on it stays once the run's note lands (until 0.7.139 it came off). Only the person unpins it. The
    // record of that pin goes, as the unpin took it off until 0.7.139, so a later run of the same wait that misses pins it again
    // once the person has unpinned it.
    if (w.repinned !== undefined) {
      const { repinned: _was, ...rest } = w
      runWaits[sid] = rest
    }
    if (st.kind === 'done') delete runWaits[sid]
  }

  // ⛔ (0.7.155, Rob 2026-12-22: "If it needs the team member, it needs to be pinned on the device they're on") A NON-CLIENT THREAD THAT
  // WAITS ON THE PERSON (`mm waiting` there; until 0.7.154 it was refused) is pinned once for that question (`mm.waitPins`), never
  // renamed. ⛔ Only the person unpins it (0.7.140): their unpin stands, and a newer question pins it again.
  const waitPins = await storeGet<Record<string, { key: string }>>($, 'mm.waitPins', {})
  const waitPinned: Record<string, { key: string }> = {}
  for (const [sid, d] of Object.entries(asksHere)) {
    if (clientOfThread(sid) !== undefined) continue
    const key = waitingSig(d.type, d.at)
    const s = live.get(sid)
    if (!s || s.isArchived || away.has(sid) || unseen.has(sid) || gone.has(sid) || waitPins[sid]?.key === key) continue
    if (!s.pinned) {
      if (writes >= MAX_WRITES || heldBack(sid, true) || (await isRun(sid)) || !(await setPin(sid, true))) continue
      s.pinned = true
      writes++
      newPins.push({ pid: sid, sid, client: askName(undefined, s.title ?? ''), sig: key, text: waitingAlertText(cleanTitle(s.title ?? ''), d.ask) })
      await logAuto($, `thread ${sid}: it waits on the person's answer (${d.type}); pinned`)
    }
    waitPinned[sid] = { key }
  }
  if (Object.keys(waitPinned).length) {
    await patchStore<Record<string, { key: string }>>($, 'mm.waitPins', {}, fresh => {
      for (const [sid, p] of Object.entries(waitPinned)) {
        delete fresh[sid]
        fresh[sid] = p
      }
      capped(fresh)
    }).catch(() => {})
  }

  // Named, never pinned: the thread whose pin the person took off, the thread of a client whose drafts a
  // teammate holds (its name says who, where the clock would be), the thread of a client whose only items
  // are older than the window. The bridge takes its OWN pin off the last two, never the person's. The
  // record is kept, as not ours: it is what gives the thread its tick once nothing is left for its client.
  for (const [sid, n] of named) {
    const s = live.get(sid)
    if (!s || writes >= MAX_WRITES) continue
    // (0.7.28) the first time the bridge names this thread for this client: not if it is a scheduled task's run
    if (!s.pinned && pins[sid]?.projectId !== n.it.projectId && (await isRun(sid))) continue
    // (0.7.44) a thread a handover carried keeps its pin on that pass
    if (((n.unpin === 'ours' && pins[sid]?.byUs) || (n.unpin === 'any' && !carriedNow.has(sid))) && s.pinned) {
      // (0.7.28) refused: its record stays as it is, so the next sync tries again
      if (!(await setPin(sid, false))) continue
      s.pinned = false
      writes++
    }
    // (0.7.33) refused: named at a later sync. A run the refusal let go has no record to get.
    if (s.title !== n.title && !(await rename(s, n.title)) && !live.has(sid)) continue
    pins[sid] = keepCarried(sid, pinOf(n.it, false))
  }

  // A thread we were tracking that no longer needs the person: unpinned, and its name says so.
  // R7 + R14 (Rob, 2026-10-13: "Even if I manually pinned something, it should still unpin when it's cleared"):
  // a client in none of the lists is clear, by any path the feed knows (no reply owed, a manual package, a
  // reply sent later by hand, a closed package): its linked thread is unpinned WHOEVER pinned it, and named
  // `✓ <client> · clear <time>`. A thread that is no longer the client's keeps the person's own pin (only ours
  // comes off it), as before. ⛔ (0.7.12) So does the thread of a client the cut alone cleared (`pastCutClients`): it is
  // named clear and our pin comes off, but the person's pin stays ("the bridge never touches a pin you made").
  // ⛔ The record of a thread that cannot be seen is kept: it is what lets a later sync take the pin off. So is
  // the record of a thread this sync had no writes left for: the next sync finishes it (0.5.1 dropped it, and
  // the thread kept its pin and its old name for good).
  for (const [sid, pin] of Object.entries(pins)) {
    // (0.7.68) a thread a declaration pins this pass is left as that loop left it
    if (want.has(sid) || named.has(sid) || asking.has(sid)) continue
    const s = live.get(sid)
    if (!s) {
      if (gone.has(sid)) delete pins[sid]
      continue
    }
    if (writes >= MAX_WRITES) continue
    // ⛔ (0.7.177) An old thread of a client whose thread a server of theirs holds: the bridge's OWN pin comes off, on record as not ours
    // any more (so it is never read as the person's unpin), and nothing else of it changes. A pin the person put there stays until the client is clear (the sweep below).
    if (!nonClientPin(pin) && (onServer(pin.projectId) || onServer(ownerOf(sid, links)))) {
      if (!pin.byUs) continue
      if (s.pinned) {
        if (!(await setPin(sid, false))) continue
        s.pinned = false
        writes++
      }
      pins[sid] = { projectId: pin.projectId, client: pin.client, byUs: false }
      continue
    }
    // ⛔ (0.7.178) and the old copy of a private project: its pin is the person's to take off (0.7.140), and nothing else of it changes
    if (oldCopy(pin.projectId) || oldCopy(ownerOf(sid, links))) continue
    {
      const stillTheirs = ownerOf(sid, links) === pin.projectId
      // ⛔ The tick is for a client with nothing left in play for the person: in none of the lists.
      const still = [...items, ...quiet, ...checking].find(i => i.projectId === pin.projectId)
      const clear = stillTheirs && !still
      // R18 (Rob, 2026-10-13: "I still keep it pinned, though"): the person's pin on an internal project's thread
      // stays (fix round 1, L8: the bridge takes off only a pin it put there), and once its item clears the
      // thread gets its own name back, not a tick
      const inside = internalPin(pin)
      // ⛔ (0.7.12) a client the cut alone cleared (`pastCut`): only our own pin comes off; the person's stays
      // ⛔ (0.7.44) and so does a thread a handover carried, on that pass: its clear is acted on all the same (`mm.cleared`)
      // ⛔ (0.7.68) and so does the person's own pin that a declaration found on the thread (`Pin.waiting`, not ours): once the
      // declaration goes, "If the person already pinned it themselves, it stays theirs"
      const theirsForAnswer = pin.waiting === true && !pin.byUs
      // ⛔ (0.7.140) a non-client thread's pin stays, the bridge's own included (until 0.7.139 our pin came off an internal one)
      if (!nonClientPin(pin) && (pin.byUs || (clear && !inside && !pastCut.has(pin.projectId) && !carriedNow.has(sid) && !theirsForAnswer)) && s.pinned) {
        // (0.7.28) refused: its record is kept, as for a sync with no writes left, and the next sync finishes it
        if (!(await setPin(sid, false))) continue
        s.pinned = false
        writes++
      }
      // (0.5.3) this clear is acted on: the sweep below leaves the thread alone until its client clears again.
      // (An internal project's too: its pin record, the one thing that says so once nothing of it is left in
      // the feed, goes below, and its thread is never the sweep's.)
      if (clear) cleared[sid] = now
      if (!stillTheirs || (inside && clear)) {
        // ⛔ The thread is no longer this client's (the client was moved to another thread, or its link went
        // some other way): its own name back, as an undone link gets it, never the name of a client it no
        // longer has (review of 79cbc596, F4: the thread a client was moved from kept that client's name).
        const own = titles[sid]
        if (own !== undefined && s.title !== own) {
          // (0.7.33) refused: its records are kept, as for a sync with no writes left, and the next sync finishes it
          if (!(await setName(sid, own))) continue
          s.title = own
          writes++
        }
        delete titles[sid]
      } else {
        // the name in a pin record may be one an older version stored as the feed wrote it
        const title = still ? titleFor(still, now) : clearedTitle(cleanName(pin.client), now)
        // (0.7.33) refused: its record is kept, and the next sync finishes it
        if (s.title !== title && !(await rename(s, title))) continue
      }
    }
    delete pins[sid]
  }

  // The clear sweep (0.5.3, Opus 10-14: two threads cleared under 0.5.1 stayed pinned with no pin record left,
  // and R14 acts only on a clear it sees through one). On every sync, a linked thread whose client is in none
  // of the lists (nothing waiting for this member: not on the Needs-you list, not a teammate's, not being
  // checked; (0.7.12) nothing due before the cut counts, `listCutoff`), that the app shows pinned and that is not an internal project's (R18), is unpinned
  // ONCE per clear. The clear is recorded (`mm.cleared`) the first time a sync sees it, pinned or not, and the
  // thread is not unpinned again until its client has something waiting again (the record goes) and clears
  // again: a thread the person pins again after its client cleared stays pinned. Its name is left as it is.
  // ⛔ A thread that cannot be seen waits for a later sync, and so does one this sync had no writes left for.
  const inPlay = new Set([...items, ...quiet, ...checking].map(i => i.projectId))
  for (const [pid, sid] of Object.entries(links)) {
    if (inPlay.has(pid)) {
      delete cleared[sid]
      continue
    }
    if (sid in cleared) continue
    const s = live.get(sid)
    // (an internal project with nothing waiting has no feed row to flag it: the known ids, and its pin record, say so)
    // (0.7.140) and never a non-client thread: an owner's private project's either
    if (!s || internal.has(pid) || INTERNAL_PROJECTS.has(pid) || nonClientProject(pid) || nonClientPin(was.pins[sid])) continue
    // ⛔ (0.7.12) a thread pinned with no pin record of ours, whose client the cut alone cleared (`pastCut`): the pin is
    // the person's, and it stays. (Our own pin there came off in the loop above, from its record.)
    // (0.7.44) nor a thread a handover carried, on that pass
    // (0.7.68) nor a thread a declaration pins this pass: its clear is acted on once the declaration goes
    if (asking.has(sid)) continue
    // ⛔ (0.7.195) The old thread of a client whose thread a server holds too, whoever pinned it. (Until 0.7.194 it was left out, so the pin on
    // the copy of a call long over stayed for good. Rob, 2026-10-13: "Even if I manually pinned something, it should still unpin when it's cleared".)
    if (s.pinned && !pastCut.has(pid) && !carriedNow.has(sid)) {
      if (writes >= MAX_WRITES) continue
      // (0.7.28) refused: not recorded as cleared, so the next sync tries again
      if (!(await setPin(sid, false))) continue
      s.pinned = false
      writes++
    }
    cleared[sid] = now
  }
  // a record whose thread is no client's any more goes with its link
  for (const sid of Object.keys(cleared)) if (ownerOf(sid, links) === undefined) delete cleared[sid]

  // A client that is to get a new thread and has a live chip: its row says where the chip is. A chip shows
  // only in the thread that minted it, so "here" is this thread's word: it goes on this session's rows,
  // not into the recommendation that is stored for every session.
  const everyChip = await chipsOf($, now)
  // ⛔ (0.7.186) and never one in a thread the app here cannot open (`chipsHere`)
  const chipsGone = await chipsGoneNow($, everyChip, { live, me, was: before?.chipsGone, shut: sid => gone.has(sid) || away.has(sid) || notHere.has(sid) })
  const chips = chipsHere(everyChip, { chipsGone }, me)
  const chipLine = (it: QueueItem, rec: Recommendation): Recommendation => {
    const chip = rec.state === 'start' ? liveChip(chips, it.projectId) : undefined
    if (!chip) return rec
    if (chip.threadId === me) return { ...rec, reason: 'the chip is ready here' }
    // (0.5.6, Rob 10-14: "Start in the thread that I click it on") Start here moves it: the row says so
    const holder = live.get(chip.threadId)
    const where = holder ? cleanTitle(holder.title) : chip.place
    return where ? { ...rec, reason: `its chip is in "${where}"; Start thread moves it here` } : rec
  }

  // R2: each client's recommendation. A title that merely looks like the client is offered only when the
  // client has no known thread at all. ⛔ Never a thread linked to another client, and never one whose
  // sessions also declared another project, or that opened with a marker for another client: a thread the
  // B3 rule let go is not offered for Update either (clientThreads, titleSuggestion).
  const recs: Record<string, Recommendation> = {}
  // (0.7.9, Rob 10-29) a Needs-you row whose thread is due to be updated by itself says when, by this pass's links and sends
  const selfOf = await selfLiner($, now, { links, sent })
  const rowOf = (it: QueueItem, needsYou = false): Row => {
    const linked = links[it.projectId]
    const threads = clientThreads(it.projectId, links, feedThreads, pairs, live, marked, index)
    const elsewhere = (sid: string) => declaredOther(it.projectId, sid, feedThreads, pairs, marked, index)
    const had = sent[it.projectId]
    // A client whose linked thread cannot be seen keeps the last recommendation's words, and no thread to act on.
    // Otherwise ONE of three: Start (no thread), Update (the thread has not been given what is waiting now), or
    // current (it has: what Update last put there is what would go now). (0.5.11, Rob 10-15) A long thread is not one
    // to replace: Claude Code compacts it. (0.7.6, Rob 10-27) Nor an old one: its row says Update.
    // (0.5.23) A client whose thread is in the person's other Claude profile: Start here, nothing by itself.
    // (0.7.11) a client linked to another profile's thread whose own thread here is archived: Restore here, never Start
    const shelved = linked && !away.has(linked) ? undefined : restore.get(it.projectId)
    const found = (): Recommendation =>
      shelved
        ? // (0.7.10) its own thread is archived: Restore, never Start
          { state: 'start', reason: ARCHIVED_REASON, archived: shelved }
        : linked && away.has(linked)
        ? { state: 'start', reason: AWAY_REASON, away: true }
        : linked && unseen.has(linked)
        ? carried(it)
        : recommend(threads, threads.length ? undefined : titleSuggestion(it.client, links, live, elsewhere), now, {
            sent: had,
            // (a package the person holds, in the thread that was given it, is not new for that thread: hasWaiting)
            signature: had && hasWaiting(had.sig, it) ? had.sig : signatureOf(it),
          })
    // (0.7.11) a quiet client: no Start. ⛔ (0.7.177) And first of all: a thread their server holds is the client's thread (`held`)
    const own = live.get(links[it.projectId] ?? '')
    const rec = held(it, () => quietened(it, found()), own !== undefined && !own.isArchived)
    recs[it.projectId] = rec
    return rowFor(it, chipLine(it, rec), now, { needsYou, ...(needsYou ? { self: selfOf(it, rec) } : {}) })
  }
  const rows = items.map(it => rowOf(it, true))
  // (R8, Opus decision 2) a client being checked is under `Checking your reply`, with a recommendation on record
  // (0.7.23) and so is one listed by a teammate's late package flagged for his OK alone (`okLateOnly`, `teamLateOnly`)
  // (0.7.21) a client listed by the founder's teammates' late tickets alone (`lateOnly`) keeps its recommendation, and is
  // drawn under Team · late alone, never under With a teammate; Team · late holds every late ticket of theirs, whichever
  // client's item carries it
  const mateRows = lists.teammate.map(it => ({ it, row: rowOf(it) }))
  const folds = { teammate: mateRows.filter(m => !teamLateOnly(m.it)).map(m => m.row), checking: checking.map(it => rowOf(it)), team: teamPane([...items, ...quiet, ...checking], now) }

  await patchStore<string[]>($, 'mm.released', [], fresh => applyListChanges(fresh, was.released, waiting))

  // (0.7.11, 10-30: the status said 3 pinned while the sidebar showed 8) the client threads this profile's app shows
  // pinned once the pass is done: what the sidebar shows, never a pin record, and never a thread of another profile
  const pinnedHere = new Set(Object.values(links).filter(sid => live.get(sid)?.pinned === true && !gone.has(sid))).size
  const last: Last = { at: now, member, items, ...also, ...founderMark, ...ownMark, pinned: pinnedHere, recs, projects, ...newPeople, ...(chipsGone.length ? { chipsGone } : {}), ...(depts.length ? { depts } : {}), ...(lanes.length ? { lanes } : {}), ...(Object.keys(boxes).length ? { boxes } : {}), ...(refused.length ? { pinRefused: refused.slice(0, PIN_REFUSED_MAX) } : {}), ...(nameRefused.length ? { nameRefused: nameRefused.slice(0, PIN_REFUSED_MAX) } : {}), ...(runHeldWords.size ? { held: Object.fromEntries(runHeldWords) } : {}), ...(serverHome ? { server: serverHome } : {}) }
  // (0.7.23, Rob 2026-11-05: "it should be everything that should be pinned, and there should be another indicator, like a
  // green light beside it, to show if it is or not.") What should be pinned and whether it is, once the pass is done: sent to
  // OW for the team's daily "Pins by person" image after everything else of this pass (`sendPinReport`). ⛔ Built from what
  // the pass already holds: no app call, no write, and a failure here costs the report alone.
  let report: PinReport | undefined
  // (0.7.155) why a client's thread was not started here, and when the person last typed on this computer
  const startWhy = await startWhyNow($, now)
  const typed = await typedAt($)
  /**
   * (0.7.177) The clients whose thread a server holds: their pin is the one its report says. (A non-client project's thread here is the
   * person's to pin and read as always: the server's word only where there is none.)
   */
  const saidThere = new Set([...items, ...quiet, ...checking].map(it => it.projectId).filter(pid => heldThere(serverHome, pid, now) && (oldCopy(pid) || !live.has(links[pid] ?? ''))))
  /**
   * ⛔ (0.7.179) And of those, the ones that server's report does not list as something due: a private thread (it says only that it is
   * there), a project it never lists, or a client it has not caught up with. Rob, 2026-12-27: "my private projects are on nobody's
   * needs-you list". Each stays an item of this computer's own report, still with no pin, name, start or return from the archive here.
   */
  const unlistedThere = new Set([...saidThere].filter(pid => serverHome?.threads[pid.toLowerCase()]?.pinned === undefined && !queuedThere(serverHome, pid, now)))
  try {
    const listedNow = [...items, ...quiet, ...checking]
    report = pinReport({
      now,
      listed: listedNow,
      links,
      thread: sid => (gone.has(sid) ? undefined : live.get(sid)),
      hidden: sid => unseen.has(sid) || away.has(sid),
      // (0.7.35) a thread of the other profile is no thread here: its row says Start, and "can't see thread" would only confuse it
      elsewhere: sid => away.has(sid),
      // (0.7.68) and a declaration the person's unpin holds off: `person_unpinned`, as theirs
      stayedOff: new Set([...stayedOff, ...askHeld]),
      capped: outOfWrites,
      // (0.7.59) a pin the app refused this pass, or one a refusal still holds back, by its words; never a scheduled run let go
      // (`mcpJson` puts `ccd_sidebar.set_pinned: ` before the app's own words: OW gets the app's words alone)
      refused: new Map(refused.filter(r => r.pinned && !r.why.includes(SCHEDULED_RUN)).map(r => [r.thread, r.why.replace(/^ccd_sidebar\.set_pinned:\s*/, '')])),
      // (0.7.70) a client whose thread a scheduled wait holds unpinned is off the person's plate until the run says otherwise.
      // ⛔ (0.7.185) The report says so (`queued`); before, it said nothing of such a client, and a page could not tell it from one nobody holds
      queued: runHeld,
      // ⛔ (0.7.177) and a client whose thread a server of theirs holds: that server's own report says its pin. (0.7.179) Only once it
      // lists the client: one it says nothing due of is said here, or nobody would say it
      checkedOff: new Set([...checkedOff, ...[...saidThere].filter(pid => !unlistedThere.has(pid))]),
      there: unlistedThere,
      // ⛔ (0.7.68) the threads a declaration pins or would pin: their client and thread
      waiting: new Map([...asking, ...[...askHeld].map(sid => [sid, { pid: ownerOf(sid, links) ?? '' }] as const)].map(([sid, a]) => [a.pid, sid] as const)),
      // ⛔ (0.7.124, Rob approved 2026-12-11 Claude's recommendation: "I agree on all the recommendations") and the declaration
      // standing on each linked thread, as this pass holds it: its kind and question go to OW on the client's items (`waiting`),
      // used only in the person's own morning email and DM; OW strips the question from every other reader
      // (0.7.168) one the person answered, its send still going out, is no question any more; an open box's pin goes with no question
      declared: sid => (Object.hasOwn(asksSaid, sid) && asksSaid[sid]?.answered === undefined ? asksSaid[sid] : undefined),
      startWhy,
      typed,
      byUs: sid => pins[sid]?.byUs === true,
      client: (pid, sid) => listedNow.find(i => i.projectId === pid)?.client ?? pins[sid]?.client ?? askNames.get(pid),
      // (0.7.148) for `last_active_at`: the app's open sessions
      sessions: live.values(),
      version: VERSION,
    })
    // (0.7.34, Rob 2026-11-07: "what is pinned needs to be easy to see") and on the sync record, for the pane's marks
    last.rowPins = rowPinsOf(report)
    // (0.7.177) a client whose thread a server holds: its pin is the one the server's report says, or that it said nothing of it
    for (const it of items) {
      // ⛔ (0.7.182) one queued there has none: it does not need the person until the server says so again (`queuedThere`)
      if (saidThere.has(it.projectId) && pinsFor(it, now) && !queuedThere(serverHome, it.projectId, now)) last.rowPins[it.projectId] = pinThere(it.projectId, live.get(links[it.projectId] ?? '')?.pinned === true && !gone.has(links[it.projectId] ?? ''))
    }
  } catch {
    report = undefined
  }
  const heldAll = heldWith(last.held, [...saidThere], serverHome, now)
  if (heldAll) last.held = heldAll
  // ⛔ What this pass changed, and nothing else: a link, a pin, a name or a record another session wrote
  // while it ran is the store's, and stays. (A map the store does not hold yet is written, empty or not, as
  // a sync always left these five.)
  /** Its changes to a capped map, the oldest entries past the cap trimmed after. */
  const keepNewest = <V,>(fresh: Record<string, V>, before: Record<string, V>, after: Record<string, V>): boolean => {
    const changed = applyChanges(fresh, before, after)
    const had = Object.keys(fresh).length
    return Object.keys(capped(fresh)).length !== had || changed
  }
  // ⛔ In this order (review of 79cbc596, F2), so that a write the engine refuses midway leaves nothing half
  // done: what makes a link the bridge's own (its auto record) and the names to give back are written
  // BEFORE the links, and taken away only AFTER them. A link the bridge made never stands without its auto
  // record, so it can always be let go; one it lets go keeps its record until the link itself is gone.
  // ⛔ (0.5.9, review of 54a0437d) The links this pass made by itself (R1, R1b) are checked again on the store first,
  // and one is dropped, link and auto record both, so the store keeps what was written while this pass waited on the
  // app: (L2) another client holds its thread now (one thread, one client); (M2) an R1b move whose client the person
  // acted on meanwhile (a /mm link, a press, a claim: the auto record no longer names the thread it had, or their
  // act names that thread). (The pins and names it touched are put right by the next sync.)
  // ⛔ (0.5.10, review of 0.5.9, finding 1) The same for a bridge link this pass let go (B3's "goes", the third miss):
  // one whose client the person acted on while this pass waited on the app (the auto record no longer names its
  // thread, or their act names it) is not let go here; the store keeps what they wrote. Checked first, so a link R1
  // made in its place this pass goes with it.
  if (drops.length) {
    const freshAuto = await storeGet<Auto>($, 'mm.auto', {})
    const freshActed = await storeGet<Acted>($, 'mm.acted', {})
    for (const d of drops) {
      if (freshAuto[d.pid]?.sid === d.sid && freshActed[d.pid]?.sid !== d.sid) {
        // (0.7.140) on record, so a link let go here can be traced (on 12-15 nothing said why three links went)
        await logAuto($, `link undone (B3): ${d.pid} let go of ${d.sid}, its thread's sessions declared another project too (or a marker gives it to another client)`)
        continue
      }
      links[d.pid] = d.sid
      const before = was.auto[d.pid]
      if (before) auto[d.pid] = copyOf(before)
      else delete auto[d.pid]
    }
  }
  const made = Object.keys(links).filter(pid => links[pid] !== was.links[pid])
  if (made.length) {
    const freshLinks = await storeGet<Record<string, string>>($, 'mm.links', {})
    const freshAuto = await storeGet<Auto>($, 'mm.auto', {})
    const freshActed = await storeGet<Acted>($, 'mm.acted', {})
    /** Whether the store has `other` on this thread now (not merely as this pass read it, when the pass takes it off). */
    const holds = (other: string, sid: string): boolean => freshLinks[other] === sid && !(was.links[other] === sid && links[other] !== sid)
    for (const pid of made) {
      const sid = links[pid] as string
      const m = moves.find(x => x.pid === pid)
      const taken = Object.keys(freshLinks).some(other => other !== pid && holds(other, sid))
      const acted = m !== undefined && (freshAuto[pid]?.sid !== m.from || freshActed[pid]?.sid === m.from)
      if (!taken && !acted) continue
      if (was.links[pid] === undefined) delete links[pid]
      else links[pid] = was.links[pid] as string
      const before = was.auto[pid]
      if (before) auto[pid] = copyOf(before)
      else delete auto[pid]
    }
  }
  // (0.7.29) a refusal whose thread is gone, or a run now, or that nothing has asked about for a day past its wait, goes
  if (Object.keys(pinWaits).some(sid => gone.has(sid) || Object.hasOwn(runs, sid) || now - Number(pinWaits[sid]?.until) > DAY_MS)) {
    await patchStore<Record<string, PinWait>>($, 'mm.pinwait', {}, fresh => {
      for (const sid of Object.keys(fresh)) if (gone.has(sid) || Object.hasOwn(runs, sid) || !(now - Number(fresh[sid]?.until) <= DAY_MS)) delete fresh[sid]
    }).catch(() => {})
  }
  // (0.7.33) and the same for a name
  if (Object.keys(nameWaits).some(sid => gone.has(sid) || Object.hasOwn(runs, sid) || now - Number(nameWaits[sid]?.until) > DAY_MS)) {
    await patchStore<Record<string, PinWait>>($, 'mm.namewait', {}, fresh => {
      for (const sid of Object.keys(fresh)) if (gone.has(sid) || Object.hasOwn(runs, sid) || !(now - Number(fresh[sid]?.until) <= DAY_MS)) delete fresh[sid]
    }).catch(() => {})
  }
  // (0.7.28) the scheduled runs this pass found, before their links go: a link dropped with no record would be made again
  if (runsFound.length) {
    await patchStore<Record<string, number>>($, 'mm.scheduled', {}, fresh => {
      for (const sid of runsFound) fresh[sid] ??= now
      capped(fresh)
    })
    for (const sid of runsFound) await logAuto($, `thread ${sid} is a scheduled task's run: not a client's thread, its link and pin record are dropped`)
  }
  // (0.5.11, review of PR #15, F6) No context reading is kept or taken any more: Claude Code compacts a long thread,
  // and nothing reads one. (`mm.ctx`, which an older version wrote, is left as it is.)
  await patchStore<Auto>($, 'mm.auto', {}, (fresh, stored) => applyChanges(fresh, was.auto, auto, 'set') || !stored)
  await patchStore<Record<string, string>>($, 'mm.titles', {}, fresh => applyChanges(fresh, was.titles, titles, 'set'))
  await patchStore<Record<string, string>>($, 'mm.links', {}, (fresh, stored) => applyLinkChanges(fresh, was.links, links) || !stored)
  // ⛔ The person's unpins BEFORE the pin records (F7): the pass that sees a pin taken off by hand both
  // records it and turns our pin record into not ours. Written the other way round, a refused second write
  // left neither, and the next sync pinned the thread again.
  await patchStore<Record<string, Unpinned>>($, 'mm.unpinned', {}, (fresh, stored) => keepNewest(fresh, was.unpinned, unpinned) || !stored)
  await patchStore<Record<string, Pin>>($, 'mm.pins', {}, (fresh, stored) => applyChanges(fresh, was.pins, pins) || !stored)
  await patchStore<Record<string, number>>($, 'mm.cleared', {}, fresh => applyChanges(fresh, was.cleared, cleared))
  if (!sameValue(tookOffWas, tookOff)) await patchStore<Record<string, TookOff>>($, TOOK_OFF_KEY, {}, fresh => applyChanges(fresh, tookOffWas, tookOff))
  // (0.7.68) the declarations this pass let go (archived, gone, unlinked): only those, over a fresh copy
  // (0.7.168) the store's copy read as this pass read it, its keys in one order: `applyChanges` never changes one written in another
  await patchStore<Record<string, Declared>>($, 'mm.waiting', {}, fresh => {
    for (const [sid, d] of Object.entries(declaredOf(fresh))) fresh[sid] = d
    const changed = applyChanges(fresh, declaredWas, declared)
    // (0.7.192) a question answered or asked again while this pass ran stands: nothing is said of it
    for (const [sid, { asked }] of packagesGone) if (ownAsk(declaredIn(fresh, sid))?.at === asked) packagesGone.delete(sid)
    return changed
  })
  for (const [sid, { gone }] of packagesGone) {
    await noteGone($, sid, gone)
    await clearWait($, owOf($), sid, 'cleared')
    await logAuto($, `thread ${sid}: the package it asked about was ${gone.status} at ${new Date(gone.at).toISOString()}, so its question is over`)
  }
  // (0.7.155) and the questions OW holds for threads here with nothing on this computer's record
  await adoptWaits($, placed.adopt)
  // (0.7.70) and the scheduled waits: the reports this pass found, and the waits it ended or let go
  // ⛔ (0.7.84) each wait as `runWaitsOf` reads it back, its keys in one order: the store takes a change only where its copy is the
  // same text as the one the pass read (`applyChanges`), and a wait written in another order (`{ ...w, repinned }`) never was,
  // so the pass that found a run's report could take the pin off and leave the wait standing
  await patchStore<Record<string, RunWait>>($, 'mm.runwait', {}, fresh => {
    // (and the store's own copy read the same way, for a wait a bridge before 0.7.84 wrote in another order)
    for (const [sid, w] of Object.entries(runWaitsOf(fresh))) fresh[sid] = w
    return applyChanges(fresh, runWaitsWas, runWaitsOf(runWaits))
  })
  await patchStore<Auto>($, 'mm.auto', {}, fresh => applyChanges(fresh, was.auto, auto, 'delete'))
  await patchStore<Record<string, string>>($, 'mm.titles', {}, (fresh, stored) => keepNewest(fresh, was.titles, titles) || !stored)
  for (const [pid, from] of followed) if (links[pid] !== from) await logAuto($, `profile switch: ${pid} linked to its own thread here ${links[pid]} (its thread ${from} is in another Claude profile)`)
  // (0.7.11) With a thread of another profile in this pass: the clients still linked to one (no thread of their own here)
  // for the pane's band, the line on the first prompt after a switch and `kickoffs`; and each profile's own links, kept by
  // the folder of the app's records that holds the thread (`mm.profileLinks`), the existing ones included the first time.
  if (away.size) {
    const h = await home($)
    const where = new Map<string, { it: QueueItem; listed: AwayClient['listed'] }>()
    for (const it of items) where.set(it.projectId, { it, listed: 'items' })
    for (const [group, name] of [[lists.teammate, 'teammate'], [checking, 'checking']] as const) for (const it of group) if (!where.has(it.projectId)) where.set(it.projectId, { it, listed: name })
    const found: AwayClient[] = []
    for (const [pid, sid] of Object.entries(links)) {
      if (!away.has(sid) || !isUuid(pid) || !THREAD_ID.test(sid) || restore.has(pid)) continue
      // (0.7.177) never one whose thread a server of theirs holds: it is not missing here
      if (heldThere(serverHome, pid, now)) continue
      const said = records.said(sid)
      const at = where.get(pid)
      // ⛔ (0.7.13, Rob 10-30: "its saying i have 15 missing client threads which cant be right"; "clients that need me
      // per usual bridge procedure repinned") Only a client on the person's own list that would be pinned here: its
      // act-by time past or within the next 24 business hours (`pinsNow`, R1's pin rule). 0.7.11 counted every ACTIVE
      // client and every client whose thread was pinned in the other profile: 15 on 10-30, 14 of them undated or a
      // teammate's, all with an open thread in the profile Rob had just left. A thread left unfinished there is carried by
      // the profile-switch skill's switch routine (`switchPromptLine`), not by this list.
      if (!at || at.listed !== 'items' || !canStart(at.it) || !pinsFor(at.it, now)) continue
      const client = cleanName(at ? at.it.client : pins[sid]?.client)
      if (!client) continue
      // (a time only for the person's own list: a teammate's late ticket is not his to answer)
      const what = at && at.listed === 'items' && hasDue(at.it) ? (at.it.kind === 'task' ? 'task' : at.it.kind === 'ask' || at.it.kind === 'queue' || at.it.kind === 'go' || at.it.kind === 'pace' ? '' : 'reply') : ''
      const transcript = said ? transcriptPath(h, said.cwd, said.cli) : undefined
      const title = typeof titles[sid] === 'string' && titles[sid] ? titles[sid] : undefined
      found.push({
        projectId: pid,
        client,
        sid,
        ...(said?.dir ? { dir: said.dir } : {}),
        // (0.7.60) the client's own due time once an internal clock has passed (`leadDueOf`): an away label never reads late for it.
        // ⛔ (0.7.82) a `reply` label's time is the reply's own (`shownDueOf`), never a ticket's sooner one on the same client
        ...(what && at && Number.isFinite(shownDueOf(at.it, now)) ? { due: shownDueOf(at.it, now), what } : {}),
        listed: at ? at.listed : 'none',
        ...(transcript ? { transcript } : {}),
        ...(title ? { title } : {}),
      })
    }
    if (found.length) {
      last.away = awaySorted(found)
      // a client on no list: the marker of the thread `kickoffs` starts for it links that thread
      const extra = found.filter(a => a.listed === 'none' && !projects.includes(a.projectId)).map(a => a.projectId)
      if (extra.length) last.projects = [...projects, ...extra]
    }
    const adds: Array<[string, string, string]> = []
    for (const [pid, sid] of Object.entries(links)) {
      if (!isUuid(pid) || !THREAD_ID.test(sid)) continue
      if (away.has(sid)) {
        const dir = records.said(sid)?.dir
        if (dir && dir !== own) adds.push([dir, pid, sid])
      } else if (own !== undefined && live.has(sid) && !live.get(sid)?.isArchived) adds.push([own, pid, sid])
    }
    for (const [pid, from] of followed) {
      const dir = records.said(from)?.dir
      if (dir && dir !== own) adds.push([dir, pid, from])
    }
    if (adds.length) {
      await patchStore<Record<string, Record<string, string>>>($, 'mm.profileLinks', {}, fresh => {
        let changed = false
        for (const [dir, pid, sid] of adds) {
          const kept = fresh[dir] && typeof fresh[dir] === 'object' && !Array.isArray(fresh[dir]) ? fresh[dir] : (fresh[dir] = {})
          if (kept[pid] === sid) continue
          delete kept[pid]
          kept[pid] = sid
          capped(kept)
          changed = true
        }
        return changed
      }).catch(err => noteFailure($, 'the profile links', err))
    }
  }
  // ⛔ (0.7.155) what waits on the person and is not in this app, for the band, the pane and `bringHere`; and the server threads' questions here
  if (placed.asks.length) last.asks = placed.asks
  // ⛔ (0.7.190) and the steps of their server threads that need a click, for this computer to start, with the boxes that stand there
  await clicksHere(last, { body: owHeard, now, personHere, client: clientInApp })
  const there = Object.entries(placed.fromOw).map(([sid, d]) => {
    const pid = clientOfThread(sid)
    return { sid, type: d.type, ask: d.ask, name: askName(pid ? askNames.get(pid) : undefined, live.get(sid)?.title ?? ''), ...(pid ? { projectId: pid } : {}) }
  })
  if (there.length) last.serverAsks = there
  // (0.6.0) each thread's current project, from what this pass read and the links it wrote (once per feed)
  // (0.7.28) a scheduled task's run is `gone` to the links and pins alone: its current project is left as it is
  if (!known) await currentPass($, { now, links, was: was.links, moved: moves, live, gone: new Set([...gone].filter(sid => !Object.hasOwn(runs, sid))), feedThreads, pairs, complete: listed.complete, lookups: asked }).catch(() => {})
  // ⛔ (0.7.181) A client whose thread a server of theirs holds is counted and called out here too, by what that server's report says of its
  // pin (server-pins.ts): once a client, never one also pinned here, and never on a report an hour old
  const onTheirs = (pid: string): boolean => heldThere(serverHome, pid, now)
  const hereToo = (pid: string): boolean => live.get(links[pid] ?? '')?.pinned === true && !gone.has(links[pid] ?? '')
  if (last.rowPins) last.pinned += pinnedThere(last.rowPins, onTheirs, hereToo)
  const pinsThere = last.rowPins
    ? serverPins({ items, rowPins: last.rowPins, was: before?.rowPins, had: alertedOf(before?.alerted)?.pins, there: pid => onTheirs(pid) && !hereToo(pid), pin: it => newPin(it, '', titleFor(it, now)) })
    : []
  // (0.7.71) what this pass alerts for, on the record it writes: a new pin's notification, a landed package's sound
  const alerts = await alertPlan($, { now, before, pins: [...newPins, ...pinsThere], ready: readyPackages(items) }).catch(err => {
    void noteFailure($, 'alerts', err)
    return null
  })
  if (alerts) last.alerted = alerts.next
  else if (before?.alerted !== undefined) last.alerted = before.alerted
  // ⛔ (0.7.181) the clients that need the person and are pinned nowhere, here or on their server (not-pinned.ts)
  const seenHere = [...live.values()].filter(t => !gone.has(t.sessionId) && !away.has(t.sessionId) && !unseen.has(t.sessionId))
  const loose = last.rowPins
    ? await notPinnedPass($, {
        items, rowPins: last.rowPins, recs, home: serverHome, skip: pid => internal.has(pid) || INTERNAL_PROJECTS.has(pid), held: last.held, now, before, hub: hubOf(seenHere) !== undefined,
        pinnedHere: pid => live.get(links[pid] ?? '')?.pinned === true && !gone.has(links[pid] ?? '') && !away.has(links[pid] ?? ''),
      }).catch(err => {
        void noteFailure($, 'not pinned', err)
        return null
      })
    : null
  if (loose) last.notPinned = loose.said
  else if (before?.notPinned) last.notPinned = before.notPinned
  await storeLast($, feed, last)
  // (0.7.184) a client left to the person's server that has a thread now, or left the list, is no longer waited for
  await forgetHeld($, before?.workOn, last.workOn, new Set(items.map(it => it.projectId).filter(pid => recs[pid]?.state === 'start' && recs[pid]?.dormant !== true)))
  // (0.7.11) a sync in another profile than the last one: the person switched Claude profiles now (`awayNote` tells
  // Claude once a switch). Written after the sync record, so the switch is never seen before its away clients.
  // (0.7.13) with the profile left (`from`): only a sync that saw another profile before is a switch the routine runs for
  if (own !== undefined && profileSeen?.dir !== own) {
    const from = typeof profileSeen?.dir === 'string' && profileSeen.dir ? { from: profileSeen.dir } : {}
    await $.store.set('mm.profile', { dir: own, since: now, ...from }).catch(() => undefined)
  }
  await showQueue($, member, items, rows, last.pinned, now, folds, now, last)
  // (0.7.71) a new pin for the person: one notification each and one quiet sound; a reply package of theirs that landed: the sound alone
  await alertsAfter($, alerts, now, hubOf(seenHere)?.sessionId).catch(err => noteFailure($, 'alerts', err))
  // (0.7.181) and the person's own Remote Control thread says how the list stands, with one notification for the clients pinned nowhere
  if (loose) {
    const needs = needsYouSet(items, last.rowPins, now)
    const ownIds = new Set(last.own ?? [])
    // (a person with no server has the list on every thread here: their name says only what is pinned nowhere)
    const served = Object.values(serverHome?.threads ?? {}).some(t => now - t.seen < SERVER_KNOWN_MS)
    await notPinnedAfter($, loose, {
      threads: seenHere,
      says: served ? { late: items.filter(it => needs.has(it.projectId) && youPace(it, now, ownIds.has(it.projectId)).level === 'red').length, need: needs.size, unread: loose.said.server !== undefined } : {},
      rename: setName, pin: sid => setPin(sid, true), sounded: alerts?.sound === true, now,
    }).catch(err => noteFailure($, 'not pinned', err))
  }
  // (0.7.23) the pin report last, once every pin, name and record of this pass is written and the pane is drawn
  if (report) await sendPinReport($, report, now)
  return { last, live, pairs, listed: true, unseen }
}

/** The sync record a pass made, stored; and, when the pass was over the feed this session read last, kept with it (recentFeed). */

async function storeLast($: EngineInterface, feed: Feed, last: Last): Promise<void> {
  // (0.7.19) with the version that made it; (0.7.55) and the tag of the token its feed was read with
  const holder = feedHolder.get(feed)
  const made: Last = { ...last, version: VERSION, ...(holder ? { holder } : {}) }
  await $.store.set('mm.last', made)
  if (recent?.feed === feed) recent.wrote = JSON.stringify(made)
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
async function showQueue(
  $: EngineInterface,
  member: string,
  items: QueueItem[],
  rows: Row[],
  pinned: number,
  now: number,
  folds: { teammate: Row[]; checking?: Row[]; team?: MmTeam[] },
  syncedAt = now,
  found: Pick<Last, 'people' | 'routeTo' | 'founder' | 'teammate' | 'rowPins' | 'held'> & Partial<Pick<Last, 'at' | 'error' | 'notPinned' | 'server' | 'workOn'>> = {},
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
  const openOn = await openOnShown($, found, now)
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
    ...(openOn ? { openOn } : {}),
    ...(teamRows.length ? { team: teamRows } : {}),
    ...(people.length ? { people, ...(routeTo.length ? { routeTo } : {}) } : {}),
  }
  await $.state.set(QUEUE, queue)
  await drawNotPinned($, found)
  await revealNewPackages($, items)
  const { value: notice } = await $.state.get(NOTICE)
  if (notice?.text && now - notice.at > SYNC_MS) await $.state.set(NOTICE, { text: '', at: now })
  // (0.7.21) and, for the founder, how many of his teammates' tickets are late (`· 5 late with the team`): none, no segment
  const late = teamLateSegment(teamLateSplit(teamRows))
  await putStatus($, 'base', needing.length ? `MM: ${needing.length} need you · ${pinned} pinned${late}` : `MM: clear${late}`)
}

async function sync($: EngineInterface): Promise<Last> {
  return (await lookPass($, await fetchFeed($))).last
}

/**
 * ⛔ (0.7.177) A pass for a look at the list (`/mm`, the pane, Refresh): under `/mm pause` it reads and pins nothing, as the timer's does
 * (`pausedPass`). What the person asks for by name (a start, an update, a link) still makes a whole one.
 */
async function lookPass($: EngineInterface, feed: Feed): Promise<Pass> {
  return reconcile($, feed, undefined, { readOnly: Boolean(await $.store.get('mm.paused')) })
}

/** (0.7.44) A sync, and the pass it made: what `topLevelPass` reads the app's threads from. */
async function syncPass($: EngineInterface): Promise<Pass> {
  return reconcile($, await fetchFeed($))
}

/**
 * The list a command acts on: the stored sync, read again when it is stale or failed. ⛔ (0.7.28) A sync that fails then does
 * not stop the command while the store holds a list: it goes on with that one (Start missing threads put nothing in the
 * prompt box on 2026-11-06, and `kickoffs` did not answer). Only with no list at all does the failure stand.
 */
async function syncedList($: EngineInterface, what: string): Promise<Last> {
  const now = await $.clock.now()
  const stored = await storeGet<Last | null>($, 'mm.last', null)
  // ⛔ (0.7.55) on a shared login, never a list stored for the other person's token: synced again, and never fallen back to
  const mine = await lastIsHolders($, stored)
  if (mine && stored && !stored.error && Array.isArray(stored.items) && Number.isFinite(stored.at) && now - stored.at <= STALE_SYNC_MS) return stored
  try {
    return await sync($)
  } catch (err) {
    if (!stored || !Array.isArray(stored.items) || !mine) throw err
    await noteFailure($, `${what}: the sync first`, err)
    return stored
  }
}

/** A press's refresh (S2): the list brought up to date after the press drew its answer, with a feed OW gave this session less than a minute ago when there is one. */
async function refreshList($: EngineInterface): Promise<Pass> {
  return reconcile($, await recentFeed($))
}

/**
 * The refresh after a press failed (L3): the pane says so in one line, under the list it still shows. The list
 * is the one last drawn; the line goes with the next list drawn from a sync that worked (`showQueue`), or, in a
 * thread that does not sync, once the store holds a sync newer than the failure (`clearRefreshFailed`).
 */
async function refreshFailed($: EngineInterface, err: unknown = 'no reason given'): Promise<void> {
  try {
    const { value: queue } = await $.state.get(QUEUE)
    if (queue && Array.isArray(queue.rows)) await $.state.set(QUEUE, { ...queue, warning: REFRESH_FAILED, warnedAt: await $.clock.now() } satisfies MmQueue)
  } catch {
    // the line is a convenience: its failure breaks nothing
  }
  // (0.5.4) why, by which session and thread, and when: kept in the store, so every session's heartbeat file
  // (bridge-state.json, which the session that wrote last owns) shows the last one
  try {
    const record = { session: await instanceId($), thread: await knownSelf($), at: new Date(await $.clock.now()).toISOString(), reason: errorText(err) }
    await $.store.set('mm.refreshError', record)
    await beat($, { ok: false })
  } catch {
    // as above
  }
  await refreshBand($)
}

/**
 * (0.5.4; Rob's screenshot, 10-14 10:27 ET: a thread that does not poll kept `Couldn't refresh the list` above a
 * sync the poller had written a minute before) A thread whose band, or whose list, was drawn from an older sync
 * than the store holds draws them again from it: on every tick and every chips pass, before anything that waits on
 * the app. A refresh-failed line older than that sync goes with it; one from this thread's own refresh that failed
 * after it stays. No feed call and no app call.
 * (0.7.155) Answers when the sync on record was made, or null: the tick asks the store no second time.
 */
async function catchUp($: EngineInterface): Promise<number | null> {
  try {
    const last = await storeGet<Last | null>($, 'mm.last', null)
    if (!last || !Number.isFinite(last.at)) return null
    const { value: queue } = await $.state.get(QUEUE)
    const { value: band } = await $.state.get(BAND)
    const listBehind = Boolean(
      queue && Array.isArray(queue.rows) && Array.isArray(last.items) && (queue.warning ? last.at > (queue.warnedAt ?? Infinity) : !(Number(queue.syncedAt) >= last.at)),
    )
    if (listBehind) await drawStored($, last, await $.clock.now())
    // (0.7.181) and what the section over the list says of a sync that failed since (no store read of its own while there is nothing)
    else await drawNotPinned($, last)
    if (listBehind || !(Number(band?.at) >= last.at)) await refreshBand($)
    return last.at
  } catch {
    return null // the next tick, or the next pass, tries again
  }
}

/**
 * The line a failed refresh left, taken off once the store holds a sync newer than it (any session's). R13
 * (0.5.2): the list is drawn again from that sync at the same time, so the line never goes while the pane still
 * shows the list it was about (a thread that does not poll draws only what it synced itself).
 */
async function clearRefreshFailed($: EngineInterface): Promise<void> {
  try {
    const { value: queue } = await $.state.get(QUEUE)
    if (!queue?.warning) return
    const last = await storeGet<Last | null>($, 'mm.last', null)
    if (!last || !(last.at > (queue.warnedAt ?? Infinity))) return
    if (Array.isArray(last.items)) {
      await drawStored($, last, await $.clock.now())
      return
    }
    const { warning: _warning, warnedAt: _warnedAt, ...clear } = queue
    await $.state.set(QUEUE, clear)
  } catch {
    // as above
  }
}

/**
 * The three lists as the last sync stored them, drawn in this thread's pane: no feed call and no app call (S2).
 * R16 (0.5.2): its rows are worded at that sync's own moment, the one the threads were named at, so a row and
 * its thread's name never disagree (Rob saw `1d late` on a row and `2d late` on its thread).
 */
async function drawStored($: EngineInterface, last: Last, now: number): Promise<void> {
  // ⛔ (0.7.154) never on a server: a satellite does not sync, so the list stored there is as old as the day it became one
  if (await satelliteHere($)) return
  const list = (v: unknown): QueueItem[] => (Array.isArray(v) ? (v as QueueItem[]) : [])
  const at = Number.isFinite(last.at) ? last.at : now
  // (0.7.9, Rob 10-29) worded at the sync's own moment too, as the rest of the row is (R16)
  const selfOf = await selfLiner($, at)
  const rowsOf = (items: readonly QueueItem[], needsYou = false): Row[] =>
    items.map(it => {
      const rec = storedRec(last, it.projectId)
      return rowFor(it, rec ?? recommend([], undefined, at), at, { needsYou, ...(needsYou ? { self: selfOf(it, rec) } : {}) })
    })
  const items = list(last.items)
  const teammate = list(last.teammate)
  const checking = list(last.checking)
  // (0.7.21) Team · late from what that sync stored, worded at its moment too; its `lateOnly` clients are drawn there alone
  // ((0.7.23) and its `okLateOnly` ones)
  const team = teamPane([...items, ...teammate, ...checking], at)
  await showQueue($, memberText(last.member), items, rowsOf(items, true), Number(last.pinned) || 0, now, { teammate: rowsOf(teammate.filter(it => !teamLateOnly(it))), checking: rowsOf(checking), team }, at, last)
}

// (0.7.26) The reply-package card: prepared on arrival, drawn natively above the page (card.tsx).
import { HEALTH_KEY, HEALTH_MISSING, healthAgain, healthHeading, healthLines, healthPass, healthShown } from './syshealth'
import type { HealthKept } from './syshealth'
import { HQ_OPEN_FIRST, hqAgain, hqPass, hqShown } from './hqpanel'
import { hqSections, hqTop } from './hqview'
import { yesCount, yesPass } from './hqyes'
import { teamFrom, teamHeadingNow, teamLines, teamText, withMoves } from './team'
import { myStatsLine, myStatsSays, nyDay, statsFrom, teamStatsLines, teamStatsText } from './stats'
import { portionsFrom, usageLines } from './usage'
import { planLines } from './plans'
import type { UsageLine, UsagePortions } from './usage'
import { ANSWER_INTERNAL, ANSWER_PERSONAL, ASK_HEADING, BROWSER_HEADING, CONFIRM_NOTE, PROFILE_TIP, SAVING, askText, blockLineText, confirmHeading, confirmText, parseBrowserNow, rowLineText, savedText, withoutAnswered } from './browser'
import { sampleNotBuilt } from './card-parity'
import { agentListReadable, askedOf, busyOf, cardDrawable, cardHooks, cardOf, cardVerdict, checkMissOf, checkedOf, clearCard, currentOf, drawCard, feedbackOf, isOnScreen, marksOf, noteAsked, noteDrawn, notePending, noteVersion, onWindows, packagesOfLabel, prepareCard, pressAsk, pressCheck, pressFeedback, pressSign, refreshCard, resetCard, sha256Hex, showKept, toggleDoc, togglePage, turnBegan, turnEnded, turnMark, type Els, type PageRead } from './card'
import { postPress, registerPressKey, type PressDeps } from './press'
import { prepareViewer, readInboundMedia, showable, viewerSentence } from './media'
import { holderName } from './queue'
import { raiseArgs, raiseMoment, raiseSettingOf, raiseText } from './build-runs'
import { proposeStop, stopAdds, stopList, stopOursArgs, stopPins, STOP_WHY_CHARS } from './scope-stops'
import type { ScopeStop } from './scope-stops'
import { ALERTS_EVERY_MS, ALERTS_SWITCH, alertedOf, alertsOn, pinAlertText, pinSig, prepSig, waitingAlertText, waitingSig } from './alerts'
import type { NewPin } from './alerts'
import { LEVEL_GLYPH, YOU_EVERY_MS, YOU_HEADING, compactLine, dotLabel, tierOf, youDots } from './health'
import type { Overdue, RateWindow } from './health'
import { ANSWER_LABEL, clientDueOf, internalBehindAt, quietNews } from './queue'
import type { MmStats, MmUsage, MmYou, MmYouRow, MmYouWait } from '../types'
import { NOTHING_NEEDS_YOU, comingUpText, needsYouSet, withWaits, youPace, youPinText } from './you'
import { RC_FIX_LABEL, RC_FIX_SAYS, RC_FROM_PHONE, RC_KEPT, RC_ON_SAID, RC_STALE_MS, RC_TEAM_ON_SAID, rcAdopt, rcBoxWhy, rcDone, rcForNeeded, rcNowOf, rcPlan, rcStale } from './rc'
import { LOAD_EVERY_MS, capLine, capWhy, computerShort, founderWhy, routeFor, serverRoomOf, wakeRoom } from './load'
import { idleCheckOf, idleHereOf, idleLinesOf, machineHeaderOf, machineIdOf, notePinAnswerOf } from './machine'
import { deviceStartOf, inUseElsewhere, serverHomeOf, withCardLine } from './devices'
import { TOOK_OFF_KEY, tookOffNow } from './pin-back'
import type { TookOff } from './pin-back'
import { SERVER_KNOWN_MS, heldThere, heldWith, holdOf, inUseHere, markLine, markWords, queuedThere, readHome, readMark, serverLink } from './server-home'
import type { ServerHome, ServerMark } from './server-home'
import { declaredIn, ownAsk, serverOpenCommand, withOwn, withStep, withoutOwn } from './threads'
// (0.7.155) the profile and the computer in use, a question wherever its thread runs, and why a client's thread was not started
import { HERE_KEY, hereOfStore, keepHere, noteHere, noteTyped, profileFields, profileKeyOf, staleBy, staleProfile, typedAt } from './here'
import { CLICK_OVER, CLICK_WORDS, boxOver, bringClicks, callStarts, clickCommand, clickOfPrompt, clicksHere, clicksOf, clicksTick, clicksToBring, endSteps, noteRole, openAgain, refuseBox, standingNote, stepOff, takeClick, watchBox, withClickWords } from './clicks'
import { WAIT_OVER, adoptWaits, askName, asksNote, bringAsks, clearWait, dropAskCards, flushClears, matchWaits, openWait, placeAsks, serverSelf, takeWait, waitOfKickoff, whereWords } from './waits'
import type { Ow } from './waits'
import { boxesOf, NEXT_TURN_MS, openBoxes, turnActedOn, withBoxes } from './boxes'
import { dropLaneRun, dropLaneWait, keepLaneRun, keepLaneWait, laneAnswer, laneAnswered, laneHere } from './lane-ask'
import { forgetGone, noteGone } from './sent-here'
import { LOOK_AGAIN_MS, lookAgainAfter } from './look-again'
import { packageGone } from './sent-packages'
import type { Gone } from './sent-packages'
import { hubOf } from './hub-name'
import { pinnedThere, serverPins } from './server-pins'
import { NOT_PINNED_HEADING, drawNotPinned, listUnread, notPinnedAfter, notPinnedPass, notPinnedStatus } from './not-pinned'
import { LANE_GUARD_LEAD, LANE_STATUS, LANE_WAIT_CLEARED, LANE_WAIT_NOT_KEPT, laneRunNoted, laneWaitNoted } from './lane-waits'
import { noteStartWhy, startWhyNow } from './start-why'
// (0.7.184) where the person's new client threads open: their server, or this computer first
import { HERE_BECAUSE_ASKED, forgetHeld, heldNow, holdForServer, leftToServer, onTheServer, OPEN_ON_UNREAD, openOnLine, openOnShown, openOnWords, saveWorkOn, workOnKept, workOnOf } from './work-on'
import type { WorkOn } from './work-on'
import { reapPass, reapedLines } from './reap'
import { noteOnServer, ranOnServer, roomPass, serverClientNote, serverHostOf } from './room'
import { departmentUpdates, isSalesOwn, mayLane, noteKickoffGiven, noteSalesGiven, partsOf, routeSync, routedLists, threadsOf, withoutOutreach } from './departments'
import type { DeptPart, DeptSent } from './departments'
import type { RcEntry, RcRecord, RcWait } from './rc'
import { stoppedBandLines, stoppedLine, stoppedOf, stoppedToDraw } from './stopped'
import type { MmStopped } from '../types'
// (0.7.149) Moved out of this file word for word, to stay well under the 1 MiB limit for a hooks module file: register-pure.ts
// (no `$`, no state), register-engine.ts (calls `$`, keeps no state) and register-state.ts (the state kept between calls, with
// what reads and writes it). The names the tests import from here are exported again below. A `$.state` reference stays in
// the file of every `$.state` call that names it: Claude Code reads it there as a literal, and a module that names one
// defined in another file does not load.
import {
  ACTIVITY_MAX, ALERTS_OFF_SAID, ALERTS_ON_SAID, ALIVE_MS, alreadyHas, answeredKept, APP_WAIT_MS, applyChanges, applyLinkChanges, applyListChanges,
  ARCHIVE_AGAIN_MS, ARCHIVE_DEPTH, ARCHIVE_EVERY_MS, ARCHIVE_IDLE_MS, ARCHIVE_LIST, ARCHIVE_PER_SYNC, ARCHIVE_REASON, ARCHIVED_MAX, ASK_PAGES_MAX,
  ASK_WAIT_MS, asThread, AUTO_IDLE_MS, AUTO_START_KEEP_MS, AUTO_START_PAUSE_KEY, AUTO_START_PAUSE_MS, AUTO_START_TRIES, AUTO_STARTS_KEY, AUTO_STARTS_PER_TICK,
  AUTO_UPDATES_PER_DAY, AUTO_UPDATES_PER_HOUR, AUTO_UPDATES_PER_SYNC, autoSig, autoStartsOf, awayOffList, awayThread, BRIDGE_MARKS, BROWSER_EVERY_MS,
  BROWSER_LINE_MS, BROWSER_NO_ANSWER, BUILD_RAISE_KEY, capExemptKeys, capOf, capped, CARD_DRAW_WAIT_S, CARD_NOT_SHOWN, CARD_READY_HEAD, CARD_SAMPLE_NOT_BUILT,
  CARD_TAKEN_BACK, CARD_WHOLE_ID, cardAskOf, cardKey, cardNotReady, cardReady, cardReadyOffScreen, CARDS_KEEP_MS, CARDS_UP_KEY, CARDS_USAGE, CHECKING, CHIP_GEN, CHIP_KEEP_MS,
  chipKey, CHIPS_PASS_MS, chipsHere, CLAIM_MS, claimedBy, claimHolds, claimMarks, CLAIMS_KEY, clientsNamed, clientThread, COMPUTERS_KEY, COMPUTERS_READ_MS,
  COMPUTERS_RETRY_MS, computersIn, copyOf, countedUpdates, CURRENT_MAX, currentIn, DAY_MS, desktopOnly, DISMISS_TRIES, EARLIER_WAIT_MS, errorText, exemptUsed,
  exemptWords, EXT, FEED_REUSE_MS, feedProjects, FeedReadError, feedThreadsOf, flat, heldUnread, isCard, isClientProject, isFresh, isOurTitle,
  KICKOFF_NAMED_LOOKUPS, KICKOFF_PIN_MS, KNOWN_SKILLS, LEASE_MS, LEASE_RENEW_MS, LINE_KEYS_MAX, lineOf, linkable, listedIn, listSaid, listText, liveChip, longWork,
  LOOKUPS_PER_SYNC, LOOKUPS_SEEN_MAX, MAKING_CHIP, MARKER, MAX_WRITES, mayAskDetach, mayRevive, MEDIA_FETCH_MS, memberText, MENU_LINK, MENU_LINK_SUB,
  MENU_LINK_TO, MENU_LINK_TYPE, MENU_UPDATE, MENU_UPDATE_SUB, MENU_VIEW, MENU_VIEW_SUB, MINT_PAUSE_MS, NAMED_LOOKUPS_PER_SYNC, NAMED_SEEN_MAX, needingThreads,
  newestOf, NO_ANSWER, NO_THREAD_LIST, noClient, noFeedClient, NOT_CONFIRMED, NOTE_SHOW_MS, NOTED_SIG_MAX, notedForm, notedSame, notInTime, noTool,
  ONLY_THE_PERSON, OPEN_FAILED, OPEN_FAILED_OFFER, OPEN_WAIT_MS, OUR_NAME, ownerName, owSaid, PACKAGE_TAG, PAGE_GO_READS, PANE_QUEUE, PANE_VIEW, partSig,
  PEOPLE_DONE_MS, PERSON_ORIGINS, PERSON_VERB, PICK_NEXT, PICK_NONE, PICK_PREV, PICKER_SURFACES, PICKUP_REUSE_MS, pickupOf, PICKUPS_MAX, PIN_REFUSED_MAX,
  PIN_REPORT_EVERY_MS, PIN_REPORT_MISSING_MS, PIN_WAIT_MS, PLACED_SEARCH_LIMIT, PLACED_SEARCH_MS, PRESS_HOLD_MS, PRESS_KEY_AFTER_MS, promptOf, pruneClaims,
  PULSE_KNOWN_MS, PULSE_MISSING_MS, PULSE_MS, QUERY_MAX, RAN_HERE_MS, RC_CUT_SLACK_MS, RC_MAX_CALLS, RC_WAIT_MS, rcThread, rcWhy, refusalText, REMEMBER_MAX,
  replaceCouldApply, replacesThread, requeuedOf, RESULT_HINT, RESULT_HINT_BELOW, REVIVALS_PER_SYNC, roomBusy, ROUTE_MISSING_MS, ROW_AGAIN, ROW_BELOW,
  ROW_GONE, ROW_LEFT, ROW_OF_MESSAGE, ROW_REPLACED, ROW_REPLACED_PANE, ROW_UUID, rowText, RUN_READS_MAX, sameChip, sameNeed, sameSwitchPlan, sameValue,
  sameVersion, SATELLITE_PANE, SATELLITE_TEXT, SCHEDULED_RUN, seenOf, SERVER_ROOM_KEY, serverRoomOfStored, SESSION_ID, settleMs, severalClients, SHARED_NO_FOLDER,
  SHARED_NOT_SYNCED, short, SHOWN_WAIT_MS, sigHash, SIGNED_GO, SKILLS_EVERY_MS, SKILLS_MAX, SKILLS_RETRY_MS, STALE_SYNC_MS, START_BACKGROUND,
  START_MISSING_KEY, STARTED_TASK_ORIGIN, startTitle, startTldr, STATS_EVERY_MS, STATS_MISSING_MS, STILL_GOING, stillAway, storedRec, SWITCH_PINS_UPGRADE_MS,
  SWITCH_PLAN_KEY, SWITCH_PLAN_RUN_MS, SWITCH_SAME_MS, SYNC_MS, TAIL_READS, taskIdIn, TEAM_CLOSED_MS, TEAM_MISSING, TEAM_OPEN_MS, TEAM_SLACK_MS,
  TERMINAL_TIME_MS, textOf, THREAD_GONE, TICK_MS, TIME_ACTIVE_MS, TIME_ASK_EVERY_MS, TIME_DEBOUNCE_MS, TIME_FRESH_MS, TIME_HOT_MS, TIME_MAX, TIME_POLL_MAX,
  TOP_LEVEL_PER_SYNC, triedHere, trimRows, UPDATING_MS, upId, USAGE_EVERY_MS, USAGE_OPEN_GAP_MS, USAGE_WAIT_MS, usageSince, usageWantPending,
  VERSION_EVERY_MS, VERSION_REPORT_MS, VIEW_NOTICE, VIEW_VERSION, WAITING_OPEN, waitingLine, WARM_MS, withViewer, workingOf, youOfListed,
} from './register-pure'
import type {
  Acted, Answer, Archived, Auto, AutoStart, AutoStarted, AutoUpdate, BandNote, BrowserKept, By, CardClaims, CardUp, Chip, ClaimedHere, Last, Lease,
  LineWritten, Mcp, MenuRow, Minted, MintSpec, NamedSeen, NameRefused, Need, Owed, PageGoSeen, Panel, Pass, PersonAction, Pin, PinRefused, PinReportSent,
  PinWait, PulseKept, RcThread, Records, Revived, Room, RowKind, Said, Seen, SkillStore, StartCard, StatsKept, SwitchPlanRec, TeamKept, TimeMeta, TrackWhy,
  TranscriptLine, Unpinned, UpdateClaim, UsageKept, Verb,
} from './register-pure'
import {
  accountKey, alertPlan, allPairs, aSecond, askApp, autoStartLine, autoStartOn, autoUpdatesOf, cardedSince, chipsGoneNow, chipsOf, claim, claimStart, clientNameOf,
  countPrompt, currentFor, currentLine, currentMember, currentPass, currents, didNotFinish, dropClaims, dropDeclared, dropHanded, dropRunWait, fillStart,
  forgetOpenFailed, forgetUnlink, freshNote, handedFor, handOut, home, installedVersions, instanceId, isFounder, keepPace, keepStops, lastIsHolders, logAuto,
  lookup, machineHeldNote, markerRecordsOf, markUpdated, mcpJson, mcpJsonWithin, menuLinkWords, nameOfId, nameOfStored, nobodyWatches, noteBuildPins,
  noteCost, noteDetachAsked, noteFolder, noteForClaude, noteUserPlaced, noteWorking, offTheLists, ownPlace, pageGoBefore, patchChips, patchStore,
  pendingKickoffs, peopleShown, pickFolder, pinAgain, plansRead, pressRcFix, projectName, proposeCall, putSent, queuedStatusLines, rcCall, rcLowThreads, rcNeedsNow,
  rcModeOf, rcNeededNow, rcNowWrite, rcPinOn, rcStatusLines, recordReader, recordSeen, repairShared, replaced, replacedChecked, restoreThread,
  revealNewPackages, revive, satelliteHere, satelliteLines, schemeHandler, sessions, sessionsOf, sessOf, setSess, settledAfter, settleLater,
  sharedStartRefusal, skillList, skillStore, stamp, startMissingOn, stillTheClients, stopsOfClient, storedPass, storeGet, tellWaiting, threadDir, timeMeta,
  timeRecords, token, tracks, useExempt, whyHere, within,
} from './register-engine'
import {
  alertsAfter, answering, archiveListedAt, askViews, autoChosen, autoUpdating, awakeSince, behindBy, callOfLine, capNotice, chipsSeen, claimCheck, claimingHere,
  claimUsed, clearCurrent, declaredTask, deliverAlerts, drawFailTold, drawnRows, feedHolder, firstRowFailure, forgetLine, forgetRow, hookCountsAuto,
  hookLogged, inboundRead, keepClaims, keepShown, knownKey, knownSelf, leaseHeld, lineAsk, lineOfCall, lineWrittenOf, liveAsked, loadNow, lookAgainSoon,
  lookedAgain, mintedHere, minting, mintPause, newDraw, newerMod, noteAwake, noteInbound, noteRow, noteSeen, notFinishedBy, oneAtATime, ownCheck, ownChips,
  ownIn, ownWork, paneTitle, partsDrawn, pendingTasks, pickups, placeChip, placedSearched, pressing, primaryTitleOf, putStatus, RC_PROCESS, rcAsked, rcCapNow,
  rcCut, rcLookUp, rcPassing, recentAskPages, recordSelf, replacedNote, resolving, roomNow, sawTools, selfId, selfLooks, sending, sentHere, sessionTools, sessionToolsSoon,
  paneStore, setCurrent, shownKept, shownRec, skillsAsked, startAllOffer, stopNote, stoppedPass, storedNeeds, switchPrepPressed, tellBuildUnpinned, tellDrawFailed,
  threadKey, timeWaits, topLevelNow, versionChecked, viewTried, withdrawing, withdrawnHere, youLooking,
} from './register-state'
export {
  ALERTS_OFF_SAID, ALERTS_ON_SAID, AUTO_START_PAUSE_MS, CARD_NOT_SHOWN, computersIn, DRAW_FAILED, EARLIER_WAIT_MS, LOOK_AGAIN_MAX, LOOK_AGAIN_MS, MENU_LINK,
  MENU_LINK_DRAFT, MENU_LINK_SUB, MENU_LINK_TYPE, MENU_UPDATE, MENU_UPDATE_SUB, MENU_VIEW, MENU_VIEW_SUB, OPEN_FAILED_OFFER, RESULT_HINT, RESULT_HINT_BELOW,
  ROW_AGAIN, ROW_BELOW, ROW_FAILURES_MAX, ROW_GONE, ROW_LEFT, ROW_REPLACED, ROW_REPLACED_PANE, sameVersion, SATELLITE_PANE, SATELLITE_TEXT, SHARED_NO_FOLDER, SHARED_NOT_HERE,
  SHARED_NOT_SYNCED, SHARED_REPAIR_FROM, SHARED_REPAIR_TO, SHOWN_WAIT_MS, withViewer,
} from './register-pure'
export { firstRowFailure } from './register-state'

async function renderPickup($: EngineInterface, it: QueueItem): Promise<string | null> {
  // The package that is the viewer's to work, or (for the founder) the one that waits for his OK: he reads it, he does not pick it up.
  const packageId = pickupOf(it)
  return packageId ? readPickup($, packageId) : null
}

/** A package's pickup page as OW prints it now, else as this computer's renderer does; null when neither can. */
async function readPickup($: EngineInterface, packageId: string): Promise<string | null> {
  const { markdown } = await readOwPage($, packageId)
  if (markdown) return markdown
  const script = `${await home($)}/.claude/skills/client-reply-prep/scripts/render_pickup.py`
  for (const py of [['python3'], ['python'], ['py', '-3']]) {
    try {
      const out = await $.process.run([...py, script, '--package', packageId], { timeoutMs: 90_000 })
      if (out.exitCode === 0 && out.stdout.trim()) return out.stdout
    } catch {
      // that interpreter is not here; try the next
    }
  }
  return null
}

/** (0.7.33) One read of OW's page, its markdown and hash from one answer, and nothing from this computer: never throws. */
async function readOwPage($: EngineInterface, packageId: string): Promise<PageRead> {
  try {
    const r = await $.http.fetch(`${EXT}/reply-package?package_id=${packageId}&format=pickup`, {
      headers: { Authorization: `Bearer ${await token($)}`, ...CLIENT_HEADER, ...(await machineHeader($)) },
    })
    if (r.ok) {
      const j = JSON.parse(r.text) as { markdown?: unknown; package_sha256?: unknown; inbound_media?: unknown }
      // (0.7.26) the package's hash as it stands: the card is offered for signing only when drawn from it
      await noteVersion($, packageId, j.package_sha256)
      // (0.7.122) the pictures, videos and files the client sent, as this read lists them (`withInbound`)
      noteInbound(packageId, readInboundMedia(j.inbound_media))
      return {
        markdown: typeof j.markdown === 'string' && j.markdown ? j.markdown : null,
        sha: typeof j.package_sha256 === 'string' && /^[0-9a-f]{64}$/.test(j.package_sha256) ? j.package_sha256 : null,
      }
    }
  } catch {
    // no page from OW
  }
  return { markdown: null, sha: null }
}

/** (0.7.33) The page folded under the card as OW prints it now: a person who opens it reads what the fresh card was checked against. */
async function foldPage($: EngineInterface, markdown: string | null): Promise<void> {
  const part = await clientPart($)
  if (markdown && part.page && part.page !== markdown) await $.state.set(VIEW, { ...part, page: markdown })
}

/** (0.7.33) A press on the signature box: `pressSign` with where it records the signature, how it reads the page, and where it says a failure. */
async function signPressed($: EngineInterface, label: string): Promise<void> {
  await pressSign($, label, {
    home: await home($),
    note: line => logAuto($, line),
    readPage: async id => {
      const read = await readOwPage($, id)
      await foldPage($, read.markdown)
      return read
    },
    // (0.7.40) the pane's own test of whether it draws the card: a box the pane does not show signs nothing, from the pane or the row
    held: async () => cardDrawable((await clientPart($)).text, await cardOf($)),
    // (0.7.120, H4) the signed press, beside the envelope
    press: p => cardPress($, p),
  })
}

// ---------------------------------------------------------------- (0.7.120) signed presses (send-path hardening H4)

/** What a press call needs (press.ts): OW, the tracker token, the home, and the bridge's own log for what failed. */
async function pressDeps($: EngineInterface): Promise<PressDeps> {
  return {
    home: await home($),
    ext: EXT,
    headers: async () => ({ Authorization: `Bearer ${await token($)}`, ...CLIENT_HEADER, ...(await machineHeader($)) }),
    note: line => logAuto($, line),
  }
}

/** (0.7.120) This computer's press key, made once and registered with OW until it takes it (press.ts `registerPressKey`). Never throws. */
async function ensurePressKey($: EngineInterface): Promise<void> {
  try {
    // no box is offered on Windows (NO_OWNER_CHECK), and its key could not be kept as press.ts keeps it
    if (await onWindows($)) return
    await registerPressKey($, await pressDeps($))
  } catch {
    // a key that cannot be made or offered changes nothing else
  }
}

/** (0.7.120) A card press, signed and posted: who pressed is the member OW named for the token held now (`currentMember`). */
async function cardPress($: EngineInterface, p: { packageId: string; packageSha: string; pageSha: string }): Promise<string | null> {
  return postPress($, await pressDeps($), { kind: 'card', ...p, member: await currentMember($) })
}

/** (0.7.120) The page press this process started last (it never rejects): exported for the tests alone, which wait for it. */
let pagePressing: Promise<void> | null = null
export const pagePressSettled = (): Promise<void> | null => pagePressing

/**
 * (0.7.120, H4) The press of a typed page go: the package the page's tag stands for (a hash OW last gave this computer, the card's,
 * the ids the thread's own tool calls named, the thread's own client's package; at most PAGE_GO_READS of OW's pages read), its page
 * as OW gives it now, and a press of `kind: "page"`. Nothing when OW's package no longer carries that tag. Runs after the go has
 * entered, and never throws.
 */
async function pagePress($: EngineInterface, go: PageGoSeen): Promise<void> {
  try {
    if (await onWindows($)) return
    const deps = await pressDeps($)
    const card = await cardOf($)
    const own = await ownIn($, listedIn(await storeGet<Last | null>($, 'mm.last', null))).catch(() => undefined)
    const ids = [
      ...packagesOfLabel(go.h12),
      ...(card.packageId && (card.tree?.label === go.h12 || (card.current ?? '').startsWith(go.h12)) ? [card.packageId] : []),
      ...go.ids,
      ...(own && pickupOf(own) ? [pickupOf(own) as string] : []),
    ].filter((id, i, all) => isUuid(id) && all.indexOf(id) === i)
    for (const id of ids.slice(0, PAGE_GO_READS)) {
      const read = await readOwPage($, id)
      if (!read.markdown || !read.sha || !read.sha.startsWith(go.h12)) continue
      await postPress($, deps, { kind: 'page', packageId: id, packageSha: read.sha, pageSha: await sha256Hex(read.markdown), member: await currentMember($) })
      return
    }
    await deps.note(`page press for Package ${go.h12} not sent: no package of this computer's carries that tag now`)
  } catch {
    // a press that cannot be made changes nothing about the go
  }
}

/**
 * (0.7.40) The card as this thread draws it, wherever it is drawn: in the side pane, and in the row of the thread's own `mm card` call
 * (Rob, 2026-11-09: "I want to push that so it's the way reply packages are always shown, even inside the thread"). ⛔ One drawing
 * (`drawCard`), one state and one set of handlers for both: the box opens and closes on exactly the same reads, a press in either is
 * `signPressed` (the same record, the same note), and its Sealed shows in both. Reads only: a render hook never writes.
 */
async function drawLiveCard($: EngineInterface, els: Els, card: MmCard, surface: string): Promise<ReturnType<typeof drawCard>> {
  return drawCard(els, {
    card,
    // (0.7.40) the Changes field is the desktop's alone
    surface,
    marks: await marksOf($),
    checked: await checkedOf($),
    busy: await busyOf($),
    checkMiss: await checkMissOf($),
    feedback: await feedbackOf($),
    now: await $.clock.now(),
    onSign: label => void signPressed($, label),
    onCheck: label => void pressCheck($, label),
    onAsk: words => void pressAsk($, words),
    onPage: () => void togglePage($),
    // (0.7.89) a delivery document's text, open on the card in both places at once (the same mark)
    onDoc: href => void toggleDoc($, href),
    // the field's own card: the package and the tag it was drawn for, which `pressFeedback` holds against the card as it is then
    onFeedback: (label, words) => void pressFeedback($, { packageId: card.packageId, label }, words),
  })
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

let owedCard: Owed | null = null
/** (0.7.75) Whether this process has looked for a card an earlier one owed (`owedFromEarlier`): once, at the first draw of the thread. */
let earlierLooked = false

/**
 * (0.7.79) Where this reply was written against the call `toolUseId` (`LineWritten`). (0.7.94) First by the row's own place in the
 * transcript (`rowPlace`): a row written after the call is after it, whatever its words. Where the row cannot be placed, by its words: the
 * whole reply's text is looked for in the transcript's assistant messages; where the surface drew it otherwise than the transcript holds
 * it, the words leading up to the tag stand for it, and those found on both sides of the call (two lines that end alike) count as before:
 * no card, so the check tells the thread to print the page. Reads only. Never throws.
 */
async function lineWritten($: EngineInterface, toolUseId: string, label: string, text: string, requestId = ''): Promise<{ written: LineWritten; final: boolean }> {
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

/** (0.7.48) When a surface last drew this thread: its band, or one of its reply rows. */
let threadDrawnAt = 0
/** (0.7.48) When this thread's current turn of the main conversation began; null until one has in this process. */
let turnBeganAt: number | null = null

/** (0.7.52) Whether a turn of the main conversation is under way in this process. */
let turnOpen = false

/** (0.7.48) The turn under way began now. */
async function noteTurnBegan($: EngineInterface): Promise<void> {
  turnBeganAt = await $.clock.now()
  turnOpen = true
}

/** (0.7.52) The turn under way ended, however it ended. */
function noteTurnEnded(): void {
  turnOpen = false
}

/**
 * (0.7.52) The line that took the card is drawn as a summary now (Rob, 2026-11-11: "Let's finish those", the gap #98 left open). The desktop
 * app's default view can show a summary in place of a reply line, the `isSummary` row; a card under the line is not drawn there, so the
 * line gives the card back: the call's row draws it again, and a later line of the same tag may take it. A card given back after the turn
 * has ended is owed to the screen again (`owe`'s check), so the thread prints the page if no line shows it within SHOWN_WAIT_MS of a
 * screen drawing the thread; while the turn is under way, the turn's end owes it.
 */
async function releaseLine($: EngineInterface, row: string): Promise<void> {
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

/**
 * (0.7.48) A turn of the main conversation ended with an answer: the ready answer it got, if any, is owed to the screen. (0.7.79) The
 * rows are asked to draw again first: the thread's line was in the transcript only once it had streamed (`lineWritten`'s `pending`),
 * so a draw from before that took no card.
 */
async function owe($: EngineInterface): Promise<void> {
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
async function noteThreadDrawn($: EngineInterface): Promise<void> {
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

/**
 * (0.5.28, internal asks; spec 2026-10-23: "Pane: ... each open ask: `Ask from <asker> · due <clock>` and its snippet,
 * with the page from `/team-ask?id=&format=pickup` when the pane renders the package page") The page of each of a
 * client's open asks, by ask id: OW's `{ok, markdown}`, read in this thread's own session, at most ASK_PAGES_MAX. ⛔ An
 * ask whose page cannot be read (an error, no answer, an answer with no markdown, an OW before the route) is left out:
 * the pane then draws its line and its snippet alone, never an error in its place. The id is a lower-case uuid or the
 * page is not asked for. Each page read is kept for the next draw at once (`askViews`, as `pickups`).
 */
async function askPages($: EngineInterface, it: QueueItem): Promise<Record<string, string>> {
  const pages: Record<string, string> = {}
  for (const a of openAsks(it).filter(x => isUuid(x?.id)).slice(0, ASK_PAGES_MAX)) {
    try {
      const r = await $.http.fetch(`${EXT}/team-ask?id=${a.id}&format=pickup`, {
        headers: { Authorization: `Bearer ${await token($)}`, ...CLIENT_HEADER, ...(await machineHeader($)) },
      })
      if (!r.ok) continue
      const j = JSON.parse(r.text) as { ok?: unknown; markdown?: unknown } | null
      if (!j || typeof j !== 'object' || j.ok === false || typeof j.markdown !== 'string' || !j.markdown.trim()) continue
      pages[a.id] = j.markdown
      askViews.delete(a.id)
      askViews.set(a.id, { at: await $.clock.now(), text: j.markdown })
      for (const old of [...askViews.keys()].slice(0, Math.max(0, askViews.size - PICKUPS_MAX))) askViews.delete(old)
    } catch {
      // its line and snippet stand alone
    }
  }
  return pages
}

/**
 * The client part of the pane: a client's prepared drafts when there is a package (under a line saying the
 * viewer holds it, when they do), else the messages waiting on our reply, the tasks due and what is true of
 * its reply drafts. `own` is the client of the thread the pane is in: its part is headed `This thread:
 * <client>`. One package read (the pickup view), in this thread's own session.
 * In two steps (S2). This call draws at once what needs no network: the whole part for a client with no
 * package; for one with a package and `atOnce` (a press), the pickup view this session read less than a
 * minute ago, else the client's heading and `Checking…`. The step it answers reads the pickup view and draws
 * it. Only this session's newest draw lands: a press on another row meanwhile is not drawn over.
 * (0.5.28, internal asks) Under it, each of the viewer's open asks about the client (`asksMarkdown`): its line and
 * snippet at once, with any page this session read less than a minute ago, and each page read in the step it answers,
 * with the pickup view (`askPages`). A page that could not be read leaves its line and snippet alone.
 */
async function beginClient($: EngineInterface, it: QueueItem, own: boolean, atOnce: boolean): Promise<() => Promise<void>> {
  const heading = own ? `This thread: ${it.client}` : ''
  const newest = await newDraw($)
  // (0.7.56) the internal queue's closed Older toggle, drawn under the part: its words and what it opens to
  const olderLabel = olderHeading(it)
  const older = olderLabel ? { older: { heading: olderLabel, text: olderMarkdown(it) } } : {}
  const draw = async (text: string, parts?: { page: string; extra: string }): Promise<void> => {
    if (await newest()) await $.state.set(VIEW, { text, heading, ...parts, ...older } satisfies MmView)
  }
  const withBanner = (view: string): string => [holdBanner(it), view].filter(Boolean).join('\n\n')
  /** (0.5.28, internal asks) The client's open asks under a pickup view: '' adds nothing, for a client with none. (0.7.3) Then its internal queue, as `clientMarkdown` draws it. */
  const withAsks = (view: string, pages: Record<string, string>, at: number): string => [view, asksMarkdown(it, at, pages), queueMarkdown(it)].filter(Boolean).join('\n\n')
  /** (0.7.33, G11) A pickup view's parts: under a drawn card the banner, asks and queue stay in sight, and only the page folds. */
  const partsOf = (page: string, pages: Record<string, string>, at: number): { page: string; extra: string } => ({
    page,
    extra: [holdBanner(it), asksMarkdown(it, at, pages), queueMarkdown(it)].filter(Boolean).join('\n\n'),
  })
  const now = await $.clock.now()
  const asking = openAsks(it).length > 0
  const packageId = pickupOf(it)
  // (0.7.9, Rob 10-29) with no pickup view, the part says when its thread is due to be updated by itself
  const self = packageId ? '' : (await selfLiner($, now))(it, storedRec(await storeGet<Last | null>($, 'mm.last', null), it.projectId))
  if (!packageId) {
    await draw(clientMarkdown(it, now, recentAskPages(it, now), self))
    // (0.7.26) no package, no card
    if (await newest()) await clearCard($)
    // (0.5.28, internal asks) a client with open asks: their pages are read in the step this answers
    if (!asking) return async () => {}
    return async () => {
      const pages = await askPages($, it)
      if (Object.keys(pages).length) await draw(clientMarkdown(it, await $.clock.now(), pages, self))
    }
  }
  if (atOnce) {
    const seen = pickups.get(packageId)
    if (seen && now - seen.at < PICKUP_REUSE_MS) {
      const pages = recentAskPages(it, now)
      await draw(withAsks(withBanner(seen.text), pages, now), partsOf(seen.text, pages, now))
    } else await draw([`## ${it.projectName}`, titleFor(it, now), CHECKING].join('\n\n'))
    // (0.7.26) the card this session already drew for the package, at once (its box waits for the pickup read)
    await showKept($, { packageId, projectId: it.projectId, client: it.client, own, current: currentOf(packageId, seen?.text ?? null), page: seen?.text ?? null, isNewest: newest })
  }
  return async () => {
    const view = await renderPickup($, it)
    if (view) {
      pickups.delete(packageId)
      pickups.set(packageId, { at: await $.clock.now(), text: view })
      for (const old of [...pickups.keys()].slice(0, Math.max(0, pickups.size - PICKUPS_MAX))) pickups.delete(old)
    }
    const pages = asking ? await askPages($, it) : {}
    const at = await $.clock.now()
    if (view) await draw(withAsks(withBanner(view), pages, at), partsOf(view, pages, at))
    else await draw(clientMarkdown(it, at, pages))
    // (0.7.26) the card for this version of the package: kept, or drawn now on this computer (about 4 s)
    const last = await storeGet<Last | null>($, 'mm.last', null)
    await prepareCard($, {
      packageId, projectId: it.projectId, client: it.client, own, current: currentOf(packageId, view), page: view, isNewest: newest,
      signer: last?.member ? holderName(last.member) : 'Approver', home: await home($), note: line => logAuto($, line),
    })
  }
}

/** No client part: the pane holds the list alone (and a client part still being read is not drawn after this). */
async function clearClient($: EngineInterface): Promise<() => Promise<void>> {
  await newDraw($)
  await $.state.set(VIEW, { text: '', heading: '' })
  await resetCard($)
  return async () => {}
}

/** The client part, drawn when it is read: what the timer and a pass draw (no `Checking…` in a pane the person may be reading). */
async function showClient($: EngineInterface, it: QueueItem, own: boolean): Promise<void> {
  await (await beginClient($, it, own, false))()
}

/** The client part as the state holds it; a session an older version left its view in held plain text there. */
async function clientPart($: EngineInterface): Promise<MmView> {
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
 * The pane, as the person asked for it (/mm, the band's Drafts, the tool's ""): ONE pane with two parts in
 * a thread that is a waiting client's, the client's part on top and the Needs-you list under it; the list
 * alone in any other thread (Rob, 2026-10-12: "Needs you shows up on the bottom half of the panel on the
 * right, and the one for that specific client shows up on the top half").
 * S2: it opens AT ONCE, drawn from what the last sync stored; the list is then brought up to date and drawn
 * again, and the client part with it when what it shows changed. A press (`press`, the band's Drafts) may take
 * a feed this session read less than a minute ago; a typed /mm asks OW again.
 * ⛔ Here, opened because the person asked. (0.6.0, Rob 2026-10-25) The pane also opens by itself for the thread's
 *    current project (`autoPane`: at session start, on each surface that attaches, when the project changes), never
 *    from the timer alone, never again for a project whose pane the person closed in this session, and never in a run
 *    nobody watches; that open draws and reads only.
 */
async function showList($: EngineInterface, press: boolean): Promise<string> {
  const now = await $.clock.now()
  const kept = await storeGet<Last | null>($, 'mm.last', null)
  let before: QueueItem | undefined
  let finish: () => Promise<void>
  try {
    if (kept && Array.isArray(kept.items)) await drawStored($, kept, now)
    before = await ownIn($, listedIn(kept))
    finish = before ? await beginClient($, before, true, true) : await clearClient($)
  } catch {
    // a stored list this version cannot draw (an older version's, a damaged file): the pass below draws it
    before = undefined
    finish = await clearClient($)
  }
  await openPane($, await paneTitle($))
  // after the pane is open: its client part read, and the list brought up to date, side by side
  const reading = finish()
  let last: Last
  try {
    last = (await lookPass($, press ? await recentFeed($) : await fetchFeed($))).last
  } catch (err) {
    // the list it opened with stays, and the pane says it is the one last loaded (L3). A typed /mm still
    // answers with the failure (`didNotFinish`); the band's button has said all there is to say.
    await refreshFailed($, err)
    if (!press) throw err
    return REFRESH_FAILED
  } finally {
    await reading
  }
  const after = await ownIn($, listedIn(last))
  if ((after ? `${after.projectId}\n${partSig(after)}` : '') !== (before ? `${before.projectId}\n${partSig(before)}` : '')) {
    if (after) await showClient($, after, true)
    else await clearClient($)
  }
  // ⛔ (0.7.180) a thread that runs on another computer has no pane in the app: its answer is the list, in words
  const app = await $.env.get('CLAUDE_CODE_ENTRYPOINT')
  if (!app || app === 'claude-desktop') return listSaid(last)
  return listText(last, (await $.state.get(QUEUE)).value)
}

/**
 * (0.7.33) `mm card <package id>`: what a thread asks at pickup, to know whether to print the page (Rob, 2026-11-06: "the copy
 * passes. I already think we should go ahead and implement that for everybody."). It sends nothing, starts nothing and picks
 * up nothing. Ready only when the card of that package has just been drawn again from OW's page as it stands now
 * (`refreshCard`), nothing holds its signature box back, that page is fully in it (`pageGap`), and it is in this thread's client
 * part. ⛔ Anything else, any error at all, is not ready: the thread then prints the page, as every thread did before this.
 * (0.7.36) Ready no longer needs the screen. On 2026-11-07 threads asked 7 times and none answered ready, 4 of them because the
 * pane is not placed while a thread runs in the background; in one the person had the pane on screen minutes later and pressed
 * the box. It answers by where the pane stands: on screen (placed, shown and this card drawn there) it says so, and otherwise the
 * card is waiting for the thread to be opened (`cardReadyOffScreen`). The pane is still opened, so that it is there then. Only a
 * session nobody will ever watch (`nobodyWatches`) stays not ready for want of a surface.
 * (0.7.36) A ready answer to this thread's own tool call (`ownCall`) leaves that version pending (`notePending`), and the end of the
 * turn it came in opens the signature box (`turnEnded`): threads have asked this at the start of their checks. A sub-agent's call does
 * not count, as its thread is still at work and the send gate reads the main chain alone. Nor does a typed /mm card: it runs no turn
 * (measured 2026-11-07), so there is no turn to end, and the gate does not count it either. Nor does a call that outlived its turn
 * (`turnMark`): it says nothing of the turn under way when it answers.
 * (0.7.75) Where the pane shows another client, or nothing yet, it first puts this thread's own client there, as `mm view` does
 * (`putOwnClient`), and then judges: the pane's state is never on its own a reason to answer not ready.
 */
async function cardCommand($: EngineInterface, arg: string, ownCall: boolean): Promise<string> {
  const packageId = arg.trim().toLowerCase()
  // (0.7.122) this call's own pickup read says what the client sent: not one from before it
  if (ownCall) inboundRead.delete(packageId)
  const answer = await cardAnswer($, arg, ownCall)
  return ownCall ? withInbound($, packageId, answer) : answer
}

/**
 * (0.7.122) The pictures, videos and audio the client sent, beside the package (Rob, 2026-12-10: "Well, play videos and see images.").
 * For the main thread's own `mm card` alone (a typed /mm card is the person's, who has no SendUserFile to call, and a sub-agent's
 * call is not on the person's screen), and only on the answers that carry it (`withViewer`): when OW's pickup read lists a stored
 * picture, video or audio file, they are fetched and the page of them written in the thread's folder (media.ts `prepareViewer`), and
 * the answer opens with the sentence that has the thread call SendUserFile on that page before its line. No page written, and the
 * answer is as it was. Never throws.
 */
async function withInbound($: EngineInterface, packageId: string, answer: string): Promise<string> {
  try {
    // an answer that takes no sentence (`withViewer` leaves it as it is: no page to print or stand in for) fetches nothing
    if (!isUuid(packageId) || withViewer(answer, ' ') === answer) return answer
    if (!inboundRead.has(packageId)) await readOwPage($, packageId)
    const items = inboundRead.get(packageId) ?? []
    if (!items.some(showable)) return answer
    const viewer = await prepareViewer($, items, {
      home: await home($),
      dir: await threadDir($),
      packageId,
      client: await clientNameOf($, packageId),
      fetch: (doc, part) => fetchMedia($, packageId, doc, part),
      note: line => logAuto($, line),
    })
    return viewer ? withViewer(answer, viewerSentence(viewer)) : answer
  } catch {
    return answer
  }
}

/**
 * (0.7.122) OW's media route for one item of a package (`GET /reply-package/media`, `&part=` for one file of a document that holds
 * several): its JSON answer, `{ status }` for any status but 200 with OW's own error code when it gave one, or null with no answer.
 * Never throws. ⛔ The answer may hold a signed URL: it goes to the download alone (media.ts), never a log.
 */
async function fetchMedia($: EngineInterface, packageId: string, doc: string, part: number | null): Promise<unknown> {
  try {
    // (the contract, later on 2026-12-10) one file of a document that holds several (a HighLevel text's pictures) by its part
    const r = await $.http.fetch(`${EXT}/reply-package/media?package_id=${packageId}&doc=${doc}${part === null ? '' : `&part=${part}`}`, {
      headers: { Authorization: `Bearer ${await token($)}`, ...CLIENT_HEADER, ...(await machineHeader($)) },
      timeoutMs: MEDIA_FETCH_MS,
    })
    let body: unknown = null
    try {
      body = JSON.parse(r.text)
    } catch {
      // no JSON
    }
    if (r.ok) return body
    const error = body && typeof body === 'object' ? (body as { error?: unknown }).error : undefined
    return { ok: false, status: r.status, ...(typeof error === 'string' ? { error } : {}) }
  } catch {
    return null
  }
}

/** (0.7.33) `mm card`'s answer, before what the client sent is added to it (`cardCommand`, `withInbound`). */
async function cardAnswer($: EngineInterface, arg: string, ownCall: boolean): Promise<string> {
  try {
    const turn = turnMark()
    const packageId = arg.trim().toLowerCase()
    if (!isUuid(packageId)) return CARD_WHOLE_ID
    // ⛔ Every `$.state.get` of one dispatch reads one moment, so waiting here on the state would never see a draw end: `refreshCard`
    // waits for a render under way (a module's promise, not the state), then draws the card itself.
    let held = await cardOf($)
    // (0.7.75) this thread's client in the side pane first, as `mm view` puts it there (`putOwnClient`): a pane that shows another client,
    // or nothing yet (a new process of the thread), is no reason to answer not ready
    if (held.packageId !== packageId || !(await clientPart($)).text) {
      await putOwnClient($, packageId)
      held = await cardOf($)
    }
    if (held.packageId !== packageId) return cardNotReady(cardVerdict(held, packageId))
    const read = await readOwPage($, packageId)
    await foldPage($, read.markdown)
    const last = await storeGet<Last | null>($, 'mm.last', null)
    const signer = held.tree?.signer ?? (last?.member ? holderName(last.member) : 'Approver')
    const outcome = await refreshCard($, { packageId, signer, home: await home($), note: line => logAuto($, line) }, read)
    // (0.7.69) the card is drawn again first, so that it shows the hold (`holdOf` 'sample'); then this reason wins over every check below
    if (sampleNotBuilt(read.markdown)) return CARD_SAMPLE_NOT_BUILT
    if (outcome === 'no-hash') return cardNotReady(read.sha ? 'the page could not be read to compare' : 'OW gave no usable hash for this package')
    const card = await cardOf($)
    const why = cardVerdict(card, packageId)
    if (why) return cardNotReady(why)
    if (!(await clientPart($)).text) return cardNotReady('the side pane is not showing this package')
    if (await nobodyWatches($)) return cardNotReady('the side pane is not open on a surface that can draw it')
    // (0.7.36) the box opens only once this thread's background work is seen to have ended: an engine that cannot say so would keep it shut
    if (!(await agentListReadable($))) return cardNotReady("this bridge cannot see whether the thread's background work has finished")
    const label = card.tree?.label
    if (!label) return cardNotReady('the card could not be checked')
    const opened = await openPane($, await paneTitle($))
    const pane = opened.isPlaced ? (await $.ui.panes()).find(p => p.id === PANE_QUEUE) : undefined
    const shown = Boolean(pane?.isPlaced && pane.isShown)
    // the state is set; the words are on the screen once the pane has drawn them. A pane that is not shown draws nothing to wait for.
    for (let s = 0; shown && s < CARD_DRAW_WAIT_S && !isOnScreen(packageId, card.tree); s++) await aSecond($)
    if (ownCall && turnMark() === turn) await notePending($, [label])
    // (0.7.40) on screen means the pane is placed and shown and drew this card on the desktop; anywhere else the off-screen words, which
    // say they can ask for the page
    return shown && isOnScreen(packageId, card.tree, 'desktop') ? cardReady(label) : cardReadyOffScreen(label)
  } catch {
    return cardNotReady('the card could not be checked')
  }
}

/**
 * (0.7.75) This thread's client in the side pane, as `mm view` puts it there (`showList`'s client part): from what the last sync stored, its
 * part read and its card drawn on this computer (`beginClient`), and the pane opened. Only when that client's waiting package is the one
 * asked about: anything else is for `mm card` to answer as it finds it. No sync, no note to Claude, no claim, no pickup. Riverbend Dentistry
 * thread, 2026-11-19 at 1:02 PM ET: a new process of the thread answered `card not ready: the side pane is not showing this package` before
 * anything had put the client in its pane, so the thread printed the page where the card could have been drawn. Never throws.
 */
async function putOwnClient($: EngineInterface, packageId: string): Promise<void> {
  try {
    // this thread's id, which `ownIn` reads without an app call
    await selfId($)
    const it = await ownIn($, listedIn(await storeGet<Last | null>($, 'mm.last', null)))
    if (!it || pickupOf(it) !== packageId) return
    const finish = await beginClient($, it, true, true)
    await openPane($, await paneTitle($))
    await finish()
  } catch {
    // `mm card` answers from what the pane holds
  }
}

/**
 * This thread's client in the pane, with a short note for Claude. `force` is the person asking for it
 * (/mm view, /mm link, the band's Drafts button); without it this is the timer.
 * ⛔ The timer opens no pane. It keeps the client part current, so a pane the person has open shows what
 *    is waiting now, and that is all it does to the pane. (0.6.0: `autoPane` opens it, never this.)
 * ⛔ A thread that linked itself gets the pin and the name only from here. Nothing is added to its transcript
 *    until the person acts on that link: Update, /mm link, or /mm view here. (0.6.0) Its client part is drawn in
 *    the pane `autoPane` opened (`drawTrack`), read only: the pickup VIEW, never a pickup, a claim or a note.
 */
async function refreshSelf($: EngineInterface, force: boolean): Promise<string> {
  const me = await selfId($)
  const links = await storeGet<Record<string, string>>($, 'mm.links', {})
  const pid = me ? ownerOf(me, links) : undefined
  if (!pid) return 'This thread is not linked to a client. Use /mm link <client>.'
  if ((await storeGet<Auto>($, 'mm.auto', {}))[pid]?.sid === me) {
    if (!force) return ''
    await claim($, pid, me)
  }
  const last = await storeGet<Last | null>($, 'mm.last', null)
  const it = listedIn(last).find(i => i.projectId === pid)
  if (!it) {
    // A client on none of the lists (one /mm link may name): the pane's client part is emptied, so it does not go on showing
    // what it showed before. (0.7.41, Rob 2026-11-09: "Probably should also make it disappear from the side panel once it's
    // sent, whether you send it in the side panel or from the chat.") On the timer too, not only when the person asks: a
    // package sent, closed or handed on leaves the lists at the next sync, and its page and card leave the pane with it.
    // Before 0.7.41 the timer left them drawn, so a package sent from the chat still showed as unsent. Only a sync on record
    // lists anything: a failed sync throws before this runs, and keeps the list it had.
    if (force || (await clientPart($)).text || (await cardOf($)).packageId) await clearClient($)
    // the note to Claude comes again if the client is listed again
    const noted = await storeGet<Record<string, string>>($, 'mm.noted', {})
    if (noted[me] !== undefined) {
      await patchStore<Record<string, string>>($, 'mm.noted', {}, fresh => {
        delete fresh[me]
      })
    }
    return 'Nothing needs you on this client right now.'
  }
  const sig = partSig(it)
  const noted = await storeGet<Record<string, string>>($, 'mm.noted', {})
  if (!force && notedSame(noted[me], sig)) {
    // (0.7.42) the same package, but perhaps not the same version of it: the part follows the newest
    await freshenPackage($, it, true)
    // (0.7.41) a package already noted before this version still gets its line in the chat, once
    await tellWaiting($, me, it)
    return 'Up to date.'
  }
  const now = await $.clock.now()
  // asked for by the person, the pane opens at once and its client part is read after (S2); the timer draws
  // the part only once it has read it
  const finish = await beginClient($, it, true, force)
  if (force) await openPane($, await paneTitle($))
  await finish()
  if (!notedSame(noted[me], sig)) {
    const body = noteText(it, last?.member ?? '')
    // (0.7.9, Rob 10-29) and when this thread is due to be updated by itself: nothing for the person to press meanwhile
    const self = (await selfLiner($, now))(it, storedRec(last, pid))
    await $.session.append({
      message: { type: 'user', content: [{ type: 'text', text: `[Massmarket bridge, no reply needed] ${it.projectName}: ${titleFor(it, now)}. ${body}${self ? ` This thread ${self}.` : ''} Nothing has been sent.` }] },
    })
    await patchStore<Record<string, string>>($, 'mm.noted', {}, fresh => {
      // (0.7.101) newest last, the rest capped, and every long signature kept as its hash (`notedForm`)
      for (const [k, v] of Object.entries(fresh)) if (typeof v === 'string' && v.length > NOTED_SIG_MAX) fresh[k] = notedForm(v)
      delete fresh[me]
      fresh[me] = notedForm(sig)
      capped(fresh)
    })
  }
  await tellWaiting($, me, it)
  return `Showing ${it.client} in the side pane.`
}

/**
 * (0.7.42, Rob 2026-11-09: "It also needs to update itself if the work in the thread changes. It seems like it stales sometimes:
 * the thread contains a new update and is showing it there, but it's still showing in the side panel.") The client part is drawn
 * again only when what lists the client changes (`partSig`), and a revision of the package changes none of that: the package, how
 * far it covers and its drafts' counts stay, so a revised package (by this thread, or by a reconcile run elsewhere) stayed drawn as
 * it first was. The feed gives no version of a package (`updated_at` is absent on every row, measured 2026-11-09), so once for each
 * sync this thread reads OW's page of the package its part shows (one GET of the pickup view, which records nothing at OW) and, when
 * that version is not the one its card was drawn from, draws the part and the card again. No note to the model: the thread that
 * revised it asks `mm card` again (client-reply-prep §9.3), and the card's box stays closed on a version the thread has not checked.
 * Never throws: a read that fails leaves the part as it is, for the next sync. Answers whether it drew again.
 */
async function freshenPackage($: EngineInterface, it: QueueItem, own: boolean): Promise<boolean> {
  try {
    const pkg = pickupOf(it)
    if (!pkg) return false
    const last = await storeGet<Last | null>($, 'mm.last', null)
    const at = Number(last?.at) || 0
    const id = await instanceId($)
    if (!at || versionChecked.get(id) === at) return false
    versionChecked.set(id, at)
    const card = await cardOf($)
    // nothing of this package drawn here yet, or a draw under way: the usual draw is the one to wait for. (0.7.46) A part with no card
    // drawn and no version known (a page OW gave without a hash) is left as before: no read on each sync for a card there is not.
    if (card.packageId !== pkg || card.status === 'rendering' || (!card.current && !card.tree)) return false
    const read = await readOwPage($, pkg)
    if (!read.sha) return false
    // (0.7.46) a card left with no version known (a read where OW gave no usable hash) is drawn again once OW gives one, even of the
    // version it holds: until 0.7.46 it was passed over here for good, and read "the package is now unknown. Drawing it again…"
    if (card.current && (sameVersion(card.current, read.sha) || card.tree?.package_sha256 === read.sha)) return false
    await (await beginClient($, it, own, false))()
    return true
  } catch {
    return false
  }
}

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
  const chips = chipsHere(await chipsOf($, now), last, me)
  /** (0.5.4) Where a chip is, by the band's name for its thread: the one it was minted with, else here or elsewhere. */
  const placeOf = (c: Chip): string => c.place || (c.threadId === me ? 'this thread' : 'another thread')
  // ⛔ (0.7.155, Rob 2026-12-22: "it should be showing it something in the side panel and on the bar above my command bar if something
  // needs to be pinned that's not pinned on this profile") the clients whose thread should be pinned here and is not, with why, and the
  // questions whose threads are not in this app
  const asks = Array.isArray(last.asks) ? last.asks : []
  /** (0.7.182) Queued on their server: nothing to pin, and nothing that needs them. */
  const armedThere = (i: QueueItem): boolean => storedRec(last, i.projectId)?.server?.queued === true
  const unpinnedHere = notPinnedNote(
    items
      // (0.7.177) or on the person's server, on this profile: its pin there, as that server reported it
      .filter(i => (links[i.projectId] !== undefined || storedRec(last, i.projectId)?.server?.how === 'here') && pinsFor(i, now) && !armedThere(i))
      .map(i => ({ client: cleanName(i.client), pin: last.rowPins?.[i.projectId], id: i.projectId }))
      // (one linked since the last sync still reads `no_thread` there: only a thread the sync found in another profile is said)
      .filter(r => r.pin?.why !== 'no_thread' || last.away?.some(a => a.projectId === r.id)),
  )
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
    // (0.7.186) nor a client whose thread the person's server holds on this profile: it has its thread, and nothing is to be started
    if (storedRec(last, c.projectId)?.server?.how === 'here') continue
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
    pinsNow: asks.length > 0 || items.some(i => pinsFor(i, now) && !armedThere(i)),
    noThread: noThread.map(i => ({ client: cleanName(i.client), due: clockText(i.dueAt, now), chipIn: chipIn(i.projectId), chipHere: Boolean(me) && liveChip(chips, i.projectId)?.threadId === me })),
    chipsElsewhere: [...elsewhere.values()],
    stillOpen: stillOpen ? cleanName(stillOpen.client) : undefined,
    update: update ? cleanName(update.client) : undefined,
    stale: Boolean(last.error) || !(Number.isFinite(last.at) && now - last.at <= STALE_SYNC_MS) || ownFailed,
    // (0.5.5) what this session's last look found (`checkVersions`): no call from here
    newer: newerMod.get(await instanceId($))?.version || undefined,
    // (0.5.7) the notes of the last NOTE_SHOW_MS
    notes: [
      ...[unpinnedHere, asksNote(asks), standingNote(Array.isArray(last.standing) ? last.standing : [])].filter(Boolean),
      ...(await storeGet<BandNote[]>($, 'mm.notes', [])).filter(n => n && typeof n.text === 'string' && now - n.at < NOTE_SHOW_MS).map(n => n.text),
    ],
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
async function refreshBand($: EngineInterface): Promise<void> {
  try {
    const band = await bandLine($)
    const { value: was } = await $.state.get(BAND)
    // (0.5.4) the sync it was drawn from is kept with it, so a thread can tell it is behind the store (`catchUp`)
    if ((was?.text ?? '') !== band.text || Boolean(was?.drafts) !== Boolean(band.drafts) || was?.at !== band.at || (was?.missing ?? 0) !== (band.missing ?? 0) || (was?.why ?? '') !== (band.why ?? '') || (was?.waiting ?? '') !== (band.waiting ?? '')) await $.state.set(BAND, band)
  } catch {
    // the band is a convenience: it never breaks a sync or a command
  }
}

async function beat($: EngineInterface, extra: Record<string, unknown>): Promise<void> {
  try {
    const last = await storeGet<Last | null>($, 'mm.last', null)
    // how many pairs the app's records have given: a count, nothing from them
    const appPairs = Object.values(await storeGet<Records>($, 'mm.records', {})).filter(r => r && r.cli).length
    // (0.5.4) the last refresh that failed, in any thread: its session, thread, time and reason
    const refreshError = await storeGet<unknown>($, 'mm.refreshError', null)
    // (0.7.29) the pins and unpins the app refused and that are still waiting: thread, why, when it is asked again
    const pinRefused = Object.entries(await storeGet<Record<string, PinWait>>($, 'mm.pinwait', {})).slice(0, PIN_REFUSED_MAX).map(([thread, w]) => ({ thread, why: w?.why, until: new Date(Number(w?.until)).toISOString() }))
    // (0.7.33) and the names
    const nameRefused = Object.entries(await storeGet<Record<string, PinWait>>($, 'mm.namewait', {})).slice(0, PIN_REFUSED_MAX).map(([thread, w]) => ({ thread, why: w?.why, until: new Date(Number(w?.until)).toISOString() }))
    await $.fs.write(
      `${await home($)}/.claude/mm-hooks/bridge-state.json`,
      JSON.stringify({ version: VERSION, at: new Date(await $.clock.now()).toISOString(), session: await instanceId($), lastSync: last ? new Date(last.at).toISOString() : null, member: last?.member, need: last?.items.length ?? 0, pinned: last?.pinned ?? 0, appPairs, error: last?.error ?? null, refreshError, ...(pinRefused.length ? { pinRefused } : {}), ...(nameRefused.length ? { nameRefused } : {}), ...extra }, null, 1),
    )
  } catch {
    // a heartbeat must never break the bridge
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
async function setViewOnce($: EngineInterface): Promise<void> {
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

// ---------------------------------------------------------------- (0.7.136) how many threads work at once on this computer
//
// ⛔ Rob, 2026-12-15 ~9:40 AM ET: "The resources available on the machine need to determine how much we're building at one time,
// and it should be controlled as well as possible ... We need to be very careful about how many threads we're running in parallel
// so their machines don't crash ... We need to keep their plan limits and, for Anthropic, their resources on the machine in mind as
// we plan out the day for their resources." The numbers and why: load.ts. What it holds back: what the bridge starts or wakes by
// itself (an update into a thread, `autoUpdateClaim`; a top-level note, `topLevelPass`) and the kickoffs it hands out for Start
// and Start missing threads (`kickoffs`). The person's own threads, presses and typing are never held or stopped. ⛔ Heavy runs
// (build runs, plan runs, Lane-2) never start here at all: they run on mm-hel1 and only reach this computer as OW's feed, and
// the bridge starts no process but light ones: scripts/bridge-heavy-runs.test.mjs reads its source for that on every pull request,
// and heavy-runs.test.ts runs an hour of it.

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
 *   G. ⛔ (0.7.156, Rob 2026-12-22: "with just the things that need me most having remote control turned on") the threads that need the
 *      person come first, pinned or not, the late ones and those due today before the rest (`rcNeedsNow`, `rcPlan`).
 * ⛔ Load only ever turns Remote Control off, on the least needed threads (`rcPlan`: after those, the most recently used keep it, a
 * client's thread with no clock ranks last): nothing here calls set_pinned or changes a pin.
 */
async function rcFollowsPin($: EngineInterface): Promise<void> {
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
    // (0.7.156) how much each thread needs the person now: what the plan ranks by first
    const needBy = await rcNeedsNow($, threads, now)
    // ⛔ (0.7.132) D: a box refusal (`box`) comes off once a pass sees its thread unpinned and in no need of the person (unpinned and
    // pinned again, it is asked again), once the default reads true after a pass read it otherwise (`unset`: the person turned the setting on, so the app asks
    // no box now), or once the pass has not seen its thread for RC_STALE_MS since the refusal. A pass that reads the default not true
    // marks each (`unset`). Never because time passed, or because the thread was used: either would bring the box back.
    const lift: string[] = []
    const mark: string[] = []
    for (const [sid, w] of Object.entries(waits)) {
      if (!boxWait(w)) continue
      const t = byId.get(sid)
      if ((t && !t.pinned && !needBy.has(sid)) || (appDefault === true && w.unset === true) || (!t && now - (Number(w.until) - RC_WAIT_MS) > RC_STALE_MS)) lift.push(sid)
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
    const lowered = ranked.map(t => {
      const need = needBy.get(t.sid)
      return { ...t, ...(lows.has(t.sid) ? { low: true } : {}), ...(need ? { need } : {}) }
    })
    // ⛔ (0.7.136, Rob 2026-12-15) a teammate's computer: a pinned thread that does not need them is, for Remote Control alone, as one
    // not pinned (`rcForNeeded`), so the plan switches off what the bridge or the app's default put on it. Its pin stays as it is
    const plan = rcPlan(mode.team ? rcForNeeded(lowered, await rcNeededNow($)) : lowered, record, cap, now, { refused, by: `${id} ${RC_PROCESS}`, grace: !mode.team })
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
            fresh[sid] = { ...entry, seen: now, act: byId.get(sid)?.activity ?? '', by: `${id} ${RC_PROCESS}`, ...(needBy.has(sid) ? { needed: now } : {}), ...(title ? { title: short(title, 80) } : {}) } as RcEntry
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
      /** (0.7.156) A switch-off the app refuses for good: the person started it from their phone. */
      let phone = false
      try {
        const answered = await within($, rcCall($, sid, enabled))
        ok = answered.ok && rcDone(answered.value, enabled)
        late = !answered.ok
        if (!ok) {
          why = rcWhy(answered)
          kept = answered.ok && typeof answered.value === 'string' && RC_KEPT.test(answered.value)
          phone = !enabled && answered.ok && RC_FROM_PHONE.test(typeof answered.value === 'string' ? answered.value : JSON.stringify(answered.value ?? ''))
          if (enabled && answered.ok && typeof answered.value === 'string') box = rcBoxWhy(answered.value)
        }
      } catch (err) {
        ok = false // refused
        why = rcWhy(null, err)
        kept = RC_KEPT.test(String((err as Error)?.message ?? err))
        phone = !enabled && RC_FROM_PHONE.test(String((err as { said?: unknown } | null)?.said ?? (err as Error)?.message ?? err))
        // (0.7.132) the app's words whole (`rcCall`): the box's come after the thread's name
        if (enabled) box = rcBoxWhy(String((err as { said?: unknown } | null)?.said ?? (err as Error)?.message ?? err))
        if (box) why = box
      }
      const at = await $.clock.now()
      if (phone) {
        // it stays on whatever the bridge does: from the next pass it uses a place, and it is not asked again while it is on (`rcPlan`)
        await patchStore<RcRecord>($, 'mm.rc', {}, fresh => void (fresh[sid] = { ...((fresh[sid] ?? { at }) as RcEntry), phone: true }))
        return false
      }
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
        if (enabled) fresh[sid] = { at, ...(needBy.has(sid) ? { needed: at } : {}), ...(t.title ? { title: short(t.title, 80) } : {}) }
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

/**
 * (0.7.87) What /mm status says of Remote Control: whether it follows the pin; while it does, the cap now, the computer's
 * memory size and how short memory is (`mm.rccap`), how many threads are on the bridge's record, and one line for each
 * thread the app refused or did not answer, with why and until when.
 */

// ---------------------------------------------------------------- (0.7.71) the band's Ship row: gone in 0.7.73
// ⛔ (0.7.73, Rob 2026-11-24: "Why would we need a button for that? Shouldn't just automatically" and "I want to be more automated than
// before, not just add more features") No Ship row. /ship starts only from a line the person types, so a button could only fill it in; and
// a thread already commits, pushes, opens its pull request and merges it once CI passes by itself (the standing call). A `ship` value an
// older version left in a session's state is never read.

// ---------------------------------------------------------------- (0.7.119) the "Prepare the switch" sweep, (0.7.126) the card first

/**
 * ⛔ (0.7.119, Rob 2026-12-06: "About 95% or so, each thread should be notified by the bridge, prepare their handoffs, and decide if
 * they're done or not"; "It could get started by a chip"; "I don't want to slow down my team's system anymore by adding more hooks...
 * This would probably just be for me for now") At SWITCH_PREP_AT weekly use the profile-switch skill's pre-switch sweep is started
 * (switch-prep.ts), from the "You" strip's own usage read: only on the founder's feed (`mm.last.founder`), only in a desktop thread,
 * and once per weekly window per Claude profile (`mm.switchPrep`, by account), a claim first, so two threads never act together.
 * ⛔ (0.7.126, Rob 2026-12-11: "Can't we just open a chip?") The card first: the running thread the person typed in last puts up the
 * card "Prepare the switch" at once, and the thread he starts from it is the coordinator, a thread of its own (its first prompt is
 * the press, `switchPrepPressed`). Only when nobody presses it within SWITCH_PREP_PRESS_MS does a running Bypass thread send the
 * coordinator's prompt (`switchPrepStartPrompt`) to the department thread (SWITCH_PREP_HOME_TITLE) with the app's
 * send_message, as an update goes (Rob, 2026-12-08: "I'm not home to accept the chip"), and withdraw the card. Only to that thread,
 * only when it is no client's and its own bridge has not written it down in another mode (`switchPrepHome`, `homeModeOk`; it enters
 * the prompt itself when it is the department thread). ⛔ Never into any other thread: on 12-10 the 0.7.121 start went into the
 * Homepage thread Rob had typed in last, and its report was buried there. A try the app refused is tried again on a later pass,
 * SWITCH_PREP_TRIES times in all (a send SWITCH_PREP_CLAIM_MS apart). It sends nothing to a client or to Discord.
 */
/** (0.7.121) How long a thread's own record, asked for the switch sweep, is used again before the app is asked again. */
const SELF_LOOK_MS = 5 * 60_000
/** (0.7.121) This thread's own record for the sweep (`switchPrepCard`): asked again after SELF_LOOK_MS, or at once while a turn ran. */
async function selfForPrep($: EngineInterface, me: string, now: number): Promise<AppThread | null> {
  const had = selfLooks.get(me)
  if (had && had.thread && had.thread.running !== true && now - had.at < SELF_LOOK_MS) return had.thread
  const thread = await desktopOnly(async () => asThread(await mcpJsonWithin($, 'ccd_session_mgmt', 'get_session', { session_id: 'self' })), null)
  selfLooks.set(me, { at: now, thread })
  return thread
}

async function switchPrepCard($: EngineInterface, windows: readonly RateWindow[], last: Last | null, me: string, seen: Seen, now: number): Promise<void> {
  if (last?.founder !== true || !me || !THREAD_ID.test(me) || (await pausedHere($))) return
  const weekly = weeklyOf(windows, now)
  const acct = await accountKey($)
  if (!weekly || !acct) return
  const had = (await storeGet<Record<string, SwitchPrepRec>>($, SWITCH_PREP_KEY, {}))[acct]
  if (!switchPrepDue({ founder: true, weekly, rec: had, now })) return
  // ⛔ (0.7.127, Rob 12-12: "it was triggered by the wrong profile when I wasn't logged in") only a reading of the profile the person
  // is signed in to and typing in, whose week is the app's own, and a window opened only where the app's usage card agrees
  const usageKept = await storeGet<{ at?: unknown; plans?: { live?: { weekResetsAt?: unknown; weekPct?: unknown } | null } | null }>($, 'mm.usage', {})
  const appReset = Number(usageKept.plans?.live?.weekResetsAt)
  const appWeek = usageKept.plans?.live?.weekPct
  const appAt = Number(usageKept.at)
  const why = switchPrepReadingWhy({
    acct,
    typedAccount: (await storeGet<{ key?: unknown } | null>($, 'mm.account', null))?.key,
    profileAccount: profileAccountOf((await storeGet<{ dir?: unknown } | null>($, 'mm.profile', null))?.dir),
    readingReset: weekly.resetsAt,
    appReset: Number.isFinite(appReset) && appReset > 0 ? appReset : null,
    appWeek: typeof appWeek === 'number' && Number.isFinite(appWeek) ? appWeek : null,
    appAt: Number.isFinite(appAt) && appAt > 0 ? appAt : null,
    opening: !(had && had.window === weekly.window),
    now,
  })
  if (why) {
    // (0.7.150) only the app's own figure, read a while ago, holds it back: ask for that figure again (`usagePass` reads it on the
    // sync's next tick), so the card goes up within minutes of the line and not when a pane is next opened
    if (typeof appWeek === 'number' && why === switchPrepCardUnder(appWeek)) {
      await patchStore<UsageKept>($, 'mm.usage', {}, u => {
        if (usageWantPending(u, now) || usageSince(u, now) < SWITCH_PREP_REREAD_MS) return false
        u.want = now
      }).catch(err => noteFailure($, 'switch prep: the usage read', err))
    }
    return
  }
  // (0.7.121) when the threshold was first seen in this window: the first pass past it puts it on record
  let seenAt = had && had.window === weekly.window && Number.isFinite(Number(had.seenAt)) ? Number(had.seenAt) : NaN
  if (!Number.isFinite(seenAt)) {
    const noted = await patchStore<Record<string, SwitchPrepRec>>($, SWITCH_PREP_KEY, {}, fresh => {
      const rec = fresh[acct]
      if (rec && rec.window === weekly.window && Number.isFinite(Number(rec.seenAt))) return false
      if (rec && rec.window === weekly.window) fresh[acct] = { ...rec, seenAt: now }
      else fresh[acct] = { window: weekly.window, state: 'seen', at: now, by: me, tries: 0, week: weekly.week, seenAt: now }
    })
    seenAt = Number(noted[acct]?.seenAt)
    if (!Number.isFinite(seenAt)) seenAt = now
  }
  // the running thread the person typed in last
  const running = (sid: string): boolean => sid === me || now - (Number(seen[sid]?.tick) || -Infinity) <= ALIVE_MS
  let best = ''
  for (const sid of [...new Set([me, ...Object.keys(seen)])].filter(sid => THREAD_ID.test(sid) && running(sid)).sort()) {
    const h = Number(seen[sid]?.human) || 0
    if (h > 0 && (!best || h > (Number(seen[best]?.human) || 0))) best = sid
  }
  // (0.7.121) this thread as the app answers it: its permission mode, its title and whether a turn is running. Asked only while the
  // sweep is due, and at most once a SELF_LOOK_MS a thread (a mode or a title seldom changes; the turn is asked again once it ends)
  const self = await selfForPrep($, me, now)
  if (!self || self.sessionId !== me || self.scheduled) return
  const links = await storeGet<Record<string, string>>($, 'mm.links', {})
  const pins = await storeGet<Record<string, Pin>>($, 'mm.pins', {})
  const mode = typeof self.permissionMode === 'string' ? self.permissionMode : ''
  // ⛔ (0.7.126) the department thread writes down its own mode, and whether it is a client's, for the thread that may send it the
  // sweep: no other thread can read its mode (the app gives a thread's mode only to itself and the threads it started)
  if (isHomeTitle(self.title)) {
    const client = clientThread(me, links, pins)
    const h = had?.window === weekly.window ? had.home : undefined
    if (!h || h.sid !== me || h.mode !== mode || h.client !== client || now - Number(h.at) >= SELF_LOOK_MS) {
      await patchStore<Record<string, SwitchPrepRec>>($, SWITCH_PREP_KEY, {}, fresh => {
        const rec = fresh[acct]
        if (!rec || rec.window !== weekly.window) return false
        fresh[acct] = { ...rec, home: { sid: me, mode, client, at: now } }
      }).catch(err => noteFailure($, 'switch prep: the department thread', err))
    }
  }
  const tools = await sessionTools($)
  const same = Boolean(had && had.window === weekly.window)
  const starts = same ? Number(had?.starts) || 0 : 0
  const tries = same ? Number(had?.tries) || 0 : 0
  const cardAt = same ? cardAtOf(had) : NaN
  const lastSendAt = same && had?.state === 'refused' && had.how === 'send' ? Number(had.at) : undefined
  const move = switchPrepMove({ cardUp: Number.isFinite(cardAt), tries, lastTyped: best === me, canCard: tools.start || tools.spawn, bypass: mode === BYPASS_MODE, starts, waitFrom: Number.isFinite(cardAt) ? cardAt : seenAt, lastSendAt, now })
  if (!move) return
  const how = move
  // the claim: this thread's, unless another took it or the window's sweep started meanwhile; the card's time, its id and the
  // department thread's word on itself are kept
  const claimed = await patchStore<Record<string, SwitchPrepRec>>($, SWITCH_PREP_KEY, {}, fresh => {
    const rec = fresh[acct]
    if (!switchPrepDue({ founder: true, weekly, rec, now })) return false
    const kept = rec && rec.window === weekly.window ? rec : undefined
    fresh[acct] = { ...(kept ?? {}), window: weekly.window, state: 'claimed', at: now, by: me, tries: Number(kept?.tries) || 0, starts: Number(kept?.starts) || 0, week: weekly.week, seenAt: kept && Number.isFinite(Number(kept.seenAt)) ? Number(kept.seenAt) : seenAt, how }
  })
  const mine = claimed[acct]
  if (!mine || mine.by !== me || mine.state !== 'claimed' || mine.at !== now) return
  const settle = (state: 'up' | 'started' | 'pressed' | 'refused', extra: Partial<SwitchPrepRec> = {}) =>
    patchStore<Record<string, SwitchPrepRec>>($, SWITCH_PREP_KEY, {}, fresh => {
      const rec = fresh[acct]
      // (a card up or a sweep sent is this window's whoever holds the claim now: an answer that came late still stops a second one;
      // a card pressed meanwhile stays pressed)
      if (!rec || rec.window !== weekly.window || (rec.by !== me && state === 'refused') || (rec.state === 'pressed' && state !== 'started')) return false
      const sendRefused = state === 'refused' && how === 'send'
      const cardRefused = state === 'refused' && how === 'card'
      fresh[acct] = { ...rec, state, at: now, by: me, how, tries: (Number(rec.tries) || 0) + (cardRefused ? 1 : 0), starts: (Number(rec.starts) || 0) + (sendRefused ? 1 : 0), ...extra }
    }).catch(err => noteFailure($, 'switch prep: the record', err))
  const resetText = weekly.resetsAt !== null ? clockText(weekly.resetsAt, now) : ''
  const tryText = `(try ${(move === 'send' ? starts : tries) + 1} of ${SWITCH_PREP_TRIES})`
  if (move === 'send') {
    // (a pass that cannot send yet gives the claim back with no try spent: the app gave no list, or the department thread is mid-turn)
    const release = () =>
      patchStore<Record<string, SwitchPrepRec>>($, SWITCH_PREP_KEY, {}, fresh => {
        const rec = fresh[acct]
        if (!rec || rec.window !== weekly.window || rec.by !== me || rec.state !== 'claimed' || rec.at !== now) return false
        fresh[acct] = { ...rec, state: Number.isFinite(cardAtOf(rec)) ? 'up' : 'seen', at: had && same ? Number(had.at) || now : now }
      }).catch(err => noteFailure($, 'switch prep: the record', err))
    await switchPrepSend($, { acct, me, self, mode, links, pins, weekly, resetText, carded: Number.isFinite(cardAt), cardAt, waitFrom: Number.isFinite(cardAt) ? cardAt : seenAt, now, taskId: had?.taskId, tryText, settle, release })
    return
  }
  const prompt = `${switchPrepPrompt(weekly.week, resetText)}\n\n${CARD_SELF_STEP}`
  const call = proposeCall($, tools, { title: SWITCH_PREP_TITLE, tldr: `Weekly use at ${Math.round(weekly.week)}%: every thread writes its hand-over before the switch`, prompt, background: SWITCH_PREP_BACKGROUND })
  let answered: { ok: true; value: Mcp } | { ok: false }
  try {
    answered = await within($, call)
  } catch (err) {
    await settle('refused')
    await noteFailure($, 'switch prep card', `${errorText(err)} ${tryText}`)
    return
  }
  if (!answered.ok) {
    // its answer may still come: recorded then; with none, the claim lapses and a later pass tries again
    void call.then(v => (v.isError ? undefined : settle('up', { cardAt: now, ...upId(taskIdIn(textOf(v))) })), () => undefined).catch(() => undefined)
    return
  }
  if (answered.value.isError) {
    await settle('refused')
    await noteFailure($, 'switch prep card', short(textOf(answered.value), 300))
    return
  }
  const taskId = taskIdIn(textOf(answered.value))
  await settle('up', { cardAt: now, ...upId(taskId) })
  await logAuto($, `switch prep card${taskId ? ` ${taskId}` : ''} put up at ${Math.round(weekly.week)}% weekly (${weekly.window}), in the thread typed in last`)
}

/**
 * ⛔ (0.7.126) The send, once the card went unpressed (`switchPrepMove` said `send`, and this thread holds the claim): the department
 * thread found among the open threads (`switchPrepHome`), never a client's, and not on record in another mode (`homeModeOk`); a
 * thread titled as the card's, active since the card went up, is the press the prompt hook missed, and nothing is sent. Then the
 * coordinator's prompt goes there with send_message, or is entered here when this is the department thread, and the card is
 * withdrawn. No department thread: a refused try, and ⛔ nothing goes to any other thread.
 */
async function switchPrepSend(
  $: EngineInterface,
  o: {
    acct: string
    me: string
    self: AppThread
    mode: string
    links: Record<string, string>
    pins: Record<string, Pin>
    weekly: NonNullable<ReturnType<typeof weeklyOf>>
    resetText: string
    carded: boolean
    cardAt: number
    waitFrom: number
    now: number
    taskId: string | undefined
    tryText: string
    settle: (state: 'up' | 'started' | 'pressed' | 'refused', extra?: Partial<SwitchPrepRec>) => Promise<unknown>
    release: () => Promise<unknown>
  },
): Promise<void> {
  const refused = async (why: string) => {
    await o.settle('refused')
    await noteFailure($, 'switch prep send', `${why} ${o.tryText}`)
  }
  const listed = await sessions($)
  if (!listed) {
    await o.release()
    return
  }
  const clientOf = (sid: string) => clientThread(sid, o.links, o.pins)
  const rec = (await storeGet<Record<string, SwitchPrepRec>>($, SWITCH_PREP_KEY, {}))[o.acct]
  let dept = switchPrepHome(listed.threads, clientOf)
  // (the department thread past the app's 60 most recent: asked for by the id its own bridge wrote down)
  if (!dept && rec?.home && THREAD_ID.test(rec.home.sid) && !rec.home.client) {
    const found = await lookup($, rec.home.sid)
    if (typeof found === 'object' && isHomeTitle(found.title) && !clientOf(found.sessionId)) dept = found
  }
  // the press the prompt hook missed: a thread titled as the card's, active since it went up
  if (o.carded) {
    const from = o.cardAt - 60_000
    const started = listed.threads.find(t => t.sessionId !== dept?.sessionId && isPrepTitle(t.title) && (Date.parse(t.lastActivityAt ?? '') || 0) >= from)
    if (started) {
      await o.settle('pressed')
      await logAuto($, `switch prep: the card was pressed (${started.sessionId}), nothing sent`)
      return
    }
  }
  if (!dept) return refused(`no open thread titled "${SWITCH_PREP_HOME_TITLE}" that is no client's: the card stays up`)
  if (!homeModeOk({ homeSid: dept.sessionId, me: o.me, selfMode: o.mode, rec })) return refused(`the department thread is not in Bypass permissions: the card stays up`)
  // ⛔ (0.7.126, review) never into the department thread mid-turn (its report would land inside that turn's work, the 12-10 failure):
  // a later pass sends once it is idle, or SWITCH_PREP_BUSY_MS after the wait began whatever it is doing
  if (dept.sessionId !== o.me && dept.running === true && o.now - o.waitFrom < SWITCH_PREP_PRESS_MS + SWITCH_PREP_BUSY_MS) {
    await o.release()
    return
  }
  // a press that landed while this pass looked: nothing sent
  const latest = (await storeGet<Record<string, SwitchPrepRec>>($, SWITCH_PREP_KEY, {}))[o.acct]
  if (latest?.state === 'pressed') return
  const text = switchPrepStartPrompt(o.weekly.week, o.resetText, o.carded)
  if (dept.sessionId === o.me) {
    // the department thread is this one: entered here as a message, the way 0.7.121 entered it, but only in this thread
    const call = $.prompt.submit({ text, asUser: true }) as Promise<{ drop?: unknown } | undefined>
    const droppedOf = (r: { drop?: unknown } | undefined): string => (r && typeof r === 'object' && r.drop ? short(String(r.drop), 200) : '')
    let first: { ok: true; value: { drop?: unknown } | undefined } | { ok: false }
    try {
      first = await within($, call)
    } catch (err) {
      return refused(errorText(err))
    }
    if (first.ok && droppedOf(first.value)) return refused(droppedOf(first.value))
    if (!first.ok) void call.then(r => (droppedOf(r) ? refused(droppedOf(r)) : undefined), err => refused(errorText(err))).catch(() => undefined)
  } else {
    const call = $.mcp.call('ccd_session_mgmt', 'send_message', { session_id: dept.sessionId, message: text }) as Promise<Mcp>
    let answered: Mcp
    try {
      answered = await call
    } catch (err) {
      return refused(errorText(err))
    }
    if (answered.isError) return refused(short(textOf(answered), 300))
  }
  await o.settle('started', { sentTo: dept.sessionId })
  // the card is withdrawn, so it is never pressed for a second coordinator
  if (o.taskId) {
    try {
      await $.mcp.call('ccd_session', 'dismiss_task', { task_id: o.taskId })
    } catch (err) {
      await noteFailure($, 'switch prep: withdrawing the card', err)
    }
  }
  await logAuto($, `switch prep sweep sent to the department thread ${dept.sessionId} at ${Math.round(o.weekly.week)}% weekly (${o.weekly.window}): ${o.carded ? 'the card went unpressed' : 'no card could go up'}`)
}

// ---------------------------------------------------------------- (0.7.73) the "You" strip

/**
 * (0.7.73, Rob 2026-11-24: "Yep", Phase 2c) Works out the "You" strip (health.ts, which says what each dot counts) and keeps it in this
 * session's state, where the pane and the band read it. Desktop only, a person's session only; written only when it changed.
 * (0.7.73) `here`: this thread's own client's pace, which the massmarket-theme mod reads to colour its glow.
 * ⛔ Read-only: it reads the store, this session's usage and the worklog hook's own record, and never sends, pins or unpins anything.
 */
async function youPass($: EngineInterface): Promise<void> {
  let id = ''
  try {
    if ((await $.env.get('CLAUDE_CODE_ENTRYPOINT')) !== 'claude-desktop') return
    const sess = await sessOf($)
    if (sess.interactive === false || sess.unattended === true) return
    id = await instanceId($)
    if (youLooking.has(id)) return
    youLooking.add(id)
    const now = await $.clock.now()
    const me = await knownSelf($)
    const last = await storeGet<Last | null>($, 'mm.last', null)
    const items = last && Array.isArray(last.items) ? last.items : []
    const own = new Set(Array.isArray(last?.own) ? last.own : [])
    const nameOf = (pid: string): string => cleanName(items.find(i => i.projectId === pid)?.client ?? '') || 'a client'
    // 1. the clients whose thread should be pinned for the person (the pin report's rows), and whether each is
    const needing = Object.entries(last?.rowPins ?? {})
      .filter(([pid, pin]) => isUuid(pid) && pin && typeof pin === 'object')
      .map(([pid, pin]) => ({ client: nameOf(pid), pinned: pin.pinned === true, ...(pin.pinned !== true ? { why: pinWhyWords(pin) } : {}) }))
      .map(n => (n.why ? n : { client: n.client, pinned: n.pinned }))
    // 2. past due: a client's own date (late), else a team clock that has passed (behind, 0.7.61)
    const overdue: Overdue[] = []
    for (const it of items) {
      const client = cleanName(it.client) || 'a client'
      // (0.7.188) a project of the person's own past its date is behind, never late
      if (clientDueOf(it) < now) overdue.push(own.has(it.projectId) ? { client, clientClock: false, own: true } : { client, clientClock: true })
      else if (Number.isFinite(internalBehindAt(it, now))) overdue.push({ client, clientClock: false })
    }
    // 3. reply packages ready for the person's go
    const ready = items.filter(it => packageReady(it)).map(it => cleanName(it.client) || 'a client')
    // 4. the threads running on this computer, and those that say they wait on the person
    const seen = await storeGet<Seen>($, 'mm.seen', {})
    const running = Math.max(1, Object.entries(seen).filter(([sid, s]) => THREAD_ID.test(sid) && (sid === me || now - (Number(s?.tick) || -Infinity) <= ALIVE_MS)).length)
    const pins = await storeGet<Record<string, Pin>>($, 'mm.pins', {})
    // (0.7.168) and the open boxes a sync pins for; one the person answered, its send still going out, asks nothing
    const declared = withBoxes(declaredOf(await storeGet<unknown>($, 'mm.waiting', {})), boxesOf(last?.boxes), sid => pins[sid]?.waiting === true, now)
    for (const [sid, d] of Object.entries(declared)) if (d.answered !== undefined) delete declared[sid]
    // (0.7.155) the questions of threads that are not in this app, and of server threads that are, which this computer's record lacks
    const asks = Array.isArray(last?.asks) ? last.asks : []
    const onServer = (Array.isArray(last?.serverAsks) ? last.serverAsks : []).filter(a => !Object.hasOwn(declared, a.sid))
    for (const a of asks) delete declared[a.sid]
    const waiting = [...Object.keys(declared).map(sid => cleanName(pins[sid]?.client ?? '') || 'a thread'), ...onServer.map(a => a.name), ...asks.map(a => a.name)]
    // (0.7.73) and each such thread for the You section: its client (from its pin record), its question, and the thread a press opens
    const waits: MmYouWait[] = Object.entries(declared).map(([sid, d]) => {
      const pid = pins[sid]?.projectId
      return { sid, ...(typeof pid === 'string' && isUuid(pid) ? { projectId: pid } : {}), client: cleanName(pins[sid]?.client ?? '') || 'a thread', question: d.ask, type: d.type }
    })
    for (const a of onServer) waits.push({ sid: a.sid, ...(a.projectId ? { projectId: a.projectId } : {}), client: a.name, question: a.ask, type: a.type })
    for (const a of asks) waits.push({ sid: a.sid, ...(a.projectId ? { projectId: a.projectId } : {}), client: a.name, question: a.ask, type: a.type, where: whereWords(a.where) })
    // 5. (0.7.73) pace: whether each client that needs the person is on pace to finish on time (you.ts `youPace`)
    const pace = items.filter(needsYouNow).map(it => ({ client: cleanName(it.client) || 'a client', ...youPace(it, now, own.has(it.projectId)) }))
    // 6. the plan's usage, from the status line's own figures
    const usage = await $.session.usage()
    // ⛔ (0.7.119) the same read puts up the "Prepare the switch" card at the weekly threshold: no hook of its own (Rob, 12-06)
    await switchPrepCard($, Array.isArray(usage?.rateLimits) ? usage.rateLimits : [], last, me ?? '', seen, now).catch(err => noteFailure($, 'switch prep card', err))
    // ⛔ no `here` for the theme's glow (Rob 2026-11-25: "color coding the thread red is stressfull and annoying if inaccurate"):
    // the dot beside the pin on the thread's name is the one indicator of where it stands
    const rcMode = await rcModeOf($)
    const dots = youDots({
      needing,
      overdue,
      ready,
      running,
      waiting,
      pace,
      tier: tierOf(Array.isArray(usage?.rateLimits) ? usage.rateLimits : [], now),
      task: await declaredTask($),
      // ⛔ (0.7.136) whether the pass runs here (`rcModeOf`): on a teammate's computer also wherever the app's default is on
      rc: rcMode.runs,
      // (0.7.104) the app's default for new threads, on every computer, and while Remote Control follows the pin the last pass's count
      rcApp: rcMode.appDefault,
      rcNow: rcMode.runs ? rcNowOf(await $.store.get('mm.rcnow')) : null,
      rcTeam: rcMode.team,
    })
    const { value: had } = await $.state.get(YOU)
    const next: MmYou = { dots, line: compactLine(dots), at: now, ...(had?.open && dots.some(d => d.key === had.open) ? { open: had.open } : {}), ...(waits.length ? { waits } : {}) }
    if (!had || !sameValue({ ...had, at: 0 }, { ...next, at: 0 })) await $.state.set(YOU, next)
  } catch {
    // the strip stays as it was
  } finally {
    if (id) youLooking.delete(id)
  }
}

/** (0.7.73) A dot of the strip pressed: its line opens under the strip, and a second press closes it. Nothing else. */
async function pressYou($: EngineInterface, key: MmYou['dots'][number]['key']): Promise<void> {
  const { value: had } = await $.state.get(YOU)
  if (!had) return
  const { open: _was, ...rest } = had
  await $.state.set(YOU, had.open === key ? rest : { ...rest, open: key })
}

// ---------------------------------------------------------------- (0.7.71) alerts: a new pin notifies, a pin or a package sounds

/**
 * (0.7.19) Whether the sync on record was made by an older bridge than this one: one with no version (0.7.18 or older, or
 * stored by one) or an older version. The lease's holder syncs again at its next tick.
 */
function olderSync(last: Pick<Last, 'version'>): boolean {
  return isNewerVersion(VERSION, last.version)
}

/**
 * ⛔ (0.7.19, measured 2026-11-04: an hour after 0.7.18 was installed on Rob's computer, a thread still running 0.7.16 held
 * the lease and put back the pins 0.7.18 had taken off) Whether this session may take the lease, or keep it: there is none,
 * it has run out, it is its own, or an OLDER bridge holds it (`isNewerVersion`: a lease with no version was written by
 * 0.7.18 or older). Never a live lease of a bridge as new as this one or newer.
 * A bridge up to 0.7.18 takes the lease only once it has run out, so it leaves a live 0.7.19 lease alone; `renewLease`
 * keeps it live.
 */
function mayTakeLease(lease: unknown, id: string, now: number): boolean {
  if (!lease || typeof lease !== 'object') return true
  const l = lease as { owner?: unknown; until?: unknown; version?: unknown }
  if (!(Number(l.until) >= now)) return true
  return l.owner === id || isNewerVersion(VERSION, l.version)
}

/**
 * ⛔ (0.7.19) The lease, written again by its holder every LEASE_RENEW_MS between ticks: its own lease, with this version
 * on it and a new `until`, and nothing else. No sync, no feed, no app call. Up to 0.7.18 only the holder's tick renewed it,
 * after store reads and an app call; a bridge up to 0.7.18 takes the lease the moment it has run out, so a renewal that
 * comes late hands the sync back to an older bridge's rules.
 * It renews only a live lease this session holds: once one has run out, the tick decides as before (`mayTakeLease`). A
 * session whose last tick did not take or keep it (`leaseHeld`) does not even read it, and one that knows a later bridge
 * has run here (`behindBy`: it lets the lease run out for that one) writes nothing. While the bridge is paused the holder
 * keeps it, so no older bridge takes it at /mm resume. When the holder's process ends its timer ends with it, and the
 * lease runs out LEASE_MS after the last write, as before.
 */
async function renewLease($: EngineInterface): Promise<void> {
  try {
    const id = await instanceId($)
    if (!leaseHeld.has(id) || behindBy(id)) return
    if ((await $.env.get('CLAUDE_CODE_ENTRYPOINT')) !== 'claude-desktop') return
    const now = await $.clock.now()
    const lease = await storeGet<Partial<Lease> | null>($, 'mm.lease', null)
    if (!lease || lease.owner !== id || lease.version !== VERSION || !(Number(lease.until) >= now)) return
    await $.store.set('mm.lease', { owner: id, until: now + LEASE_MS, version: VERSION } satisfies Lease)
  } catch {
    // a store that could not be locked in time: the next renewal, or the next tick, writes it
  }
}

/** ⛔ (0.7.177) What `/mm pause` answers, and /mm status while it is on. */
const PAUSED_SAID = 'Paused: the numbers stay live; nothing is pinned, renamed, updated or started on its own.'

/**
 * ⛔ (0.7.177) A tick under `/mm pause` alone (never a satellite or an idle computer, which stay as they were): the reads that keep the
 * pane's numbers live, and nothing else. On 2026-12-27 the usage had stopped with the pause, so all five plans read "no reading in the
 * last day". One thread asks OW, by the same lease as `tick`; every other draws what the store holds.
 * ⛔ Nothing here pins, renames, links, updates, starts, sounds or reports: a pass that does belongs in `tick`, past its pause.
 */
async function pausedPass($: EngineInterface): Promise<void> {
  try {
    const now = await $.clock.now()
    const id = await instanceId($)
    await usageWanted($, 'tick')
    const other = behindBy(id) || staleBy(hereOfStore(await $.store.get(HERE_KEY)), await profileKeyOf($), now)
    const syncs = !other && mayTakeLease(await storeGet<unknown>($, 'mm.lease', null), id, now)
    if (syncs) {
      await $.store.set('mm.lease', { owner: id, until: now + LEASE_MS, version: VERSION } satisfies Lease)
      leaseHeld.add(id)
      const last = await storeGet<Last | null>($, 'mm.last', null)
      if (!last || now - last.at >= SYNC_MS) {
        await fetchFeed($)
          .then(feed => reconcile($, feed, undefined, { readOnly: true }))
          .catch(async err => {
            await noteFailure($, 'the paused pass: the list', err).catch(() => {})
            const fresh = await storeGet<Last | null>($, 'mm.last', null)
            if (fresh && fresh.at === last?.at) await $.store.set('mm.last', { ...fresh, error: short(String(err), 300) })
          })
      }
      await teamPass($)
      await statsPass($)
      void usagePass($).catch(() => {})
    } else leaseHeld.delete(id)
    await healthTick($, syncs)
    await hqTick($, syncs)
    await drawTeam($)
    await drawStats($)
  } catch (err) {
    await noteFailure($, 'the paused pass', err).catch(() => {})
  }
}

/**
 * (0.7.117) This thread's copy of the stopped threads, from the store (`mm.stopped`), less itself and any that has ticked again
 * since: what its band and its pane's rows draw. Written only when it changed. Store reads only.
 */
async function drawStopped($: EngineInterface): Promise<void> {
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

async function tick($: EngineInterface): Promise<void> {
  /** (fix round 1, L12) The sync this tick ran failed: the time of the sync on record it was to replace. */
  let failed: { at: number | null } | null = null
  /** (0.7.44) The pass this tick's own sync made, when it made one: `topLevelPass` follows it. */
  let synced: Pass | null = null
  try {
    if ((await $.env.get('CLAUDE_CODE_ENTRYPOINT')) !== 'claude-desktop') return
    // (0.5.4) first, before anything that waits on the app: a band and a list drawn from an older sync than the
    // store holds are drawn again from it
    const lastAt = await catchUp($)
    await recordSelf($)
    // (0.7.130) a build run's pin on this thread came off since: the person is told here, once
    await tellBuildUnpinned($).catch(() => {})
    // (0.7.144) an idle computer asks OW, every 5 minutes, whether it reported again (`idleCheck`), and is quiet until then
    await idleCheck($)
    if (await pausedHere($)) {
      // (0.7.155) on the server: a question answered there that OW has not been told is over yet
      if (await satelliteHere($)) await flushClears($, owOf($))
      else if (!(await idleHere($))) await pausedPass($) // (0.7.177) `/mm pause` alone
      await drawNotPinned($, null)
      await refreshBand($) // paused: the band goes with the pins
      return
    }
    // (0.5.4, C3) this thread is running
    await noteSeen($, false).catch(() => {})
    // (0.7.155) and so is a thread of its profile, when that is the one in use
    // ⛔ (Rob 2026-12-22: "Everything should be routed only to the profile that I'm in right now") `stale`: a thread of the profile the
    // person left, while one of the profile in use runs (`staleBy`)
    const stale = await keepHere($, await $.clock.now())
    // (0.7.117) and its run of ticks goes on (a pause above, or a sleep, ends one): what `stoppedPass` measures from
    noteAwake(await instanceId($), await $.clock.now())
    // (0.5.5) a later mod installed on this machine than the one this thread runs
    await checkVersions($).catch(() => {})
    // (0.7.103) the usage band: this thread wants a read when its pane is open and the last is 10 minutes old; drawn from the store
    await usageWanted($, 'tick')
    const now = await $.clock.now()
    const id = await instanceId($)
    // ⛔ (0.7.19) the newest bridge on this machine holds the sync: a session behind a later one that has run here
    // (`behindBy`) neither takes nor renews the lease, and syncs nothing (its band says to restart); every other takes the
    // lease when it is free, run out, its own, or an older bridge's (`mayTakeLease`), and writes its version on it
    // ⛔ (0.7.155) and so is a `stale` thread. A switch frees the lease itself (`noteHere`), so `renewLease` renews none after one
    const behind = Boolean(behindBy(id)) || stale
    const lease = behind ? null : await storeGet<unknown>($, 'mm.lease', null)
    if (!behind && mayTakeLease(lease, id, now)) {
      /** (0.7.19) The lease on record was not this session's: it takes it now (from an older bridge, or one that ran out). */
      const took = !(lease && typeof lease === 'object' && (lease as { owner?: unknown }).owner === id)
      await $.store.set('mm.lease', { owner: id, until: now + LEASE_MS, version: VERSION } satisfies Lease)
      leaseHeld.add(id)
      const last = await storeGet<Last | null>($, 'mm.last', null)
      // Due every SYNC_MS, and at once when a thread asked since the last one (a reply draft was sent or
      // discarded there: `askSync`). ⛔ (0.7.19) And at once right after this session takes the lease, and whenever the
      // sync on record was made by an older bridge (`olderSync`): an older thread's press, skill load or update applied
      // its own version's rules, and this sync puts the pins and names right within the minute, not five minutes on.
      const asked = Number(await storeGet<number>($, 'mm.ask', 0)) || 0
      // (0.7.76) and at once when OW's drafts pulse moved: a reply draft was written or a package's build ended (`pulsePass`)
      const pulsed = await pulsePass($, now)
      // ⛔ (0.7.170) a "Yes, do it" of the person's on the HQ dashboard: its thread opens here, pinned. Not waited for
      if (yesesWait) void yesTick($).catch(err => noteFailure($, 'HQ yes', err))
      if (!last || now - last.at >= SYNC_MS || asked > last.at || took || olderSync(last) || pulsed) {
        try {
          synced = await syncPass($)
        } catch (err) {
          failed = { at: last?.at ?? null }
          throw err
        }
        // (0.6.0) after each sync: the skill map (hourly) and the time of this computer's threads' projects
        await timePass($).catch(err => noteFailure($, 'client time', err))
        // (0.7.117, OW ticket 5ca6ac05) the threads the app still runs whose bridge stopped there
        if (synced) await stoppedPass($, synced).catch(err => noteFailure($, 'stopped threads', err))
      }
      // (0.7.34) Team now, for every thread here
      await teamPass($)
      // (0.7.158) System health, for every thread here
      await healthTick($, true)
      // (0.7.169) the HQ dashboard, for every thread here
      await hqTick($, true)
      // (0.7.85) today's numbers, for every thread here
      await statsPass($)
      // (0.7.103) the usage portions, when a thread wants them: not waited for
      void usagePass($).catch(() => {})
      // (0.7.53) Working manually in browser, for every thread here
      await browserPass($)
      // (0.5.19, Rob 10-20) Remote Control follows the pin while /mm rc is on: off, it asks the app nothing. ⛔ (0.7.136) On a
      // teammate's computer, only the threads that need them, wherever the app's default is on too (`rcModeOf`)
      await rcFollowsPin($).catch(err => noteFailure($, 'remote control', err))
      // ⛔ (0.7.136) the cap on threads at once: this computer read again every few minutes, whatever is due (`loadNow`)
      const held = await loadNow($, now).catch(err => noteFailure($, 'threads at once', err).then(() => null))
      // ⛔ (0.7.148) each new reading to OW (room.ts), then orphaned Claude shells reaped (reap.ts): never from a satellite, which stops above
      if (held) await roomPass($, held, { now, ext: EXT, headers: () => authHeaders($), fields: () => profileFields($), after: () => reapPass($, { now, log: l => logAuto($, l) }) })
      // R15: the thread list's view, once on this machine
      await setViewOnce($).catch(() => {})
    } else leaseHeld.delete(id)
    // (0.5.11, Rob 10-15) in every running thread, once for each sync on record: the clients' threads to update by
    // themselves (the thread that synced, at once; every other, on its next tick)
    // (0.7.155) not asked again about a sync this thread has chosen from (`autoChosen`): four store reads a minute in every open thread
    if (!stale && (synced || lastAt === null || !((autoChosen.get(id) ?? -Infinity) >= lastAt))) await autoUpdates($).catch(err => noteFailure($, 'auto update', err))
    // (0.7.44, Rob 2026-11-10: "The bridge should probably know when it pins a client thread to make sure it's top level") after
    // the sync this thread made, and the updates it chose from it: the housekeeping notes (`topLevelPass`)
    // ⛔ (0.7.90, Rob 2026-11-27: "this should be how the bridge handles any pinned parent threads children") first, the finished
    // threads under a pinned thread are archived (`archivePass`): the top-level pass's note never wakes one of those
    if (synced) await archivePass($, synced).catch(err => noteFailure($, 'archive', err))
    if (synced) await topLevelPass($, synced).catch(err => noteFailure($, 'top level', err))
    // (0.7.155) the questions whose threads are not in this app, each brought here once
    if (synced) await bringHere($, synced.last, now).catch(err => noteFailure($, 'questions elsewhere', err))
    await refreshSelf($, false)
    // (0.6.0) this thread's Tracking part, status line and band line, from the store; the pane opens for a new project
    await drawTrack($, 'tick')
    await drawTeam($)
    if (!leaseHeld.has(id)) await healthTick($, false)
    if (!leaseHeld.has(id)) await hqTick($, false)
    await drawStats($)
    // (0.7.117) the threads whose bridge stopped, for this thread's band and pane
    await drawStopped($)
    // R5: this thread's own chips: the ones no longer wanted withdrawn, the missing ones minted
    await chipsTick($, false, stale).catch(() => {})
    await refreshBand($)
    // (0.7.53) this thread's Working manually in browser part, from the store (after the chips: their order is as before 0.7.53)
    await drawBrowser($)
    // a failed refresh's line, once a sync since has worked (L3)
    await clearRefreshFailed($)
    await beat($, { ok: true })
  } catch (err) {
    // (fix round 1, L12) the sync on record says it failed only when the sync itself did, and only while no
    // other session has synced since (its `at` unchanged): anything else that goes wrong in a tick is the
    // heartbeat's to say, and never makes the band read a working sync as stale
    // (TypeScript narrows `failed` to null here, since it cannot see the assignment inside the inner catch)
    const f = failed as { at: number | null } | null
    if (f) {
      const last = await storeGet<Last | null>($, 'mm.last', null)
      if (last && last.at === f.at) {
        const said: Last = { ...last, error: short(String(err), 300) }
        await $.store.set('mm.last', said)
        await drawNotPinned($, said)
      }
    }
    await putStatus($, 'base', `MM: error, /mm status`).catch(() => {})
    await refreshBand($)
    await beat($, { ok: false, tickError: short(String(err), 300) })
  }
}

/**
 * A reply draft was just sent or discarded in this thread (the gateway call finished): the list is brought
 * up to date now, not at the next five-minute sync (Rob, 2026-10-12).
 *
 * Two things, both through what is already there:
 *   - the request is left in the store (`mm.ask`, a time), which the thread that polls reads on its tick:
 *     it syncs at once when a request is newer than its last sync. That is the whole of it for a terminal
 *     session, which has no thread list to pin or name with;
 *   - in the desktop app, ONE sync runs in this thread, ASK_WAIT_MS after the last such call: a person
 *     sending three drafts in a row gets one sync, after the third. It is the sync /mm runs from any
 *     thread. It does not take the poller's lease, and it is skipped when a sync newer than the request
 *     is already on record (the poller got there first), and while the bridge is paused.
 * ⛔ Sends nothing, starts nothing, and knows nothing of the call but that it was made.
 */
/** (0.7.155) What a call to OW about the person's questions and computers needs (waits.ts, devices.ts). */
const owOf = ($: EngineInterface, now = 0): Ow & { member: () => Promise<string | null>; now: number } => ({ ext: EXT, headers: () => authHeaders($), member: () => currentMember($), now })

/**
 * ⛔ (0.7.155, Rob 2026-12-22: "a profile switch should trigger the system to know that I've changed profiles") The person is in this
 * thread: its Claude profile is the one in use, and with `typed` this computer is too (here.ts). A change of profile syncs at once, here.
 */
async function noteInUse($: EngineInterface, typed: boolean): Promise<void> {
  if (await satelliteHere($)) return
  const now = await $.clock.now()
  if (typed) await noteTyped($, now)
  if (!(await noteHere($, now))) return
  await logAuto($, 'the person is in this Claude profile now: the sync, the starts and the cards are its threads\' from here')
  await askSync($)
}

/** ⛔ (0.7.155) The questions that wait on the person in threads this app does not have, brought here (waits.ts `bringAsks`), by the thread that synced. */
async function bringHere($: EngineInterface, last: Last, now: number): Promise<void> {
  // ⛔ (0.7.177) never one of a client whose thread a server of theirs holds: the pane and the band list it, and no second thread opens here
  const there = readHome(last.server)
  const asks = (Array.isArray(last.asks) ? last.asks : []).filter(a => !a.projectId || !heldThere(there, a.projectId, now))
  const clicks = clicksToBring(last)
  if (!asks.some(a => !a.feed) && !clicks.length) return
  const me = await knownSelf($)
  if (!me) return
  const folder = await pickFolder($)
  const paused = Number((await storeGet<{ until?: unknown } | null>($, AUTO_START_PAUSE_KEY, null))?.until) > now
  const o = { ow: owOf($), me, now, tools: await sessionTools($), mayStart: (await startMissingOn($)) && !paused && !(folder.shared && !folder.dir), room: (await roomNow($, now)).room, cwd: folder.dir }
  // (0.7.190) the steps that need a click first: a server thread stands still for each
  if (clicks.length) o.room -= await bringClicks($, { ...o, clicks })
  await bringAsks($, {
    ...o, asks, host: (await serverHost($))?.name ?? null, onServer: (sid, prompt) => linkStartedThere($, sid, prompt),
  })
}

async function askSync($: EngineInterface): Promise<void> {
  await $.store.set('mm.ask', await $.clock.now())
  askTimer?.cancel()
  askTimer = $.clock.after(ASK_WAIT_MS, () => {
    askTimer = null
    void syncAsked($)
  })
}

/** `again` (0.7.193): a look after a send, which no request in the store stands for. */
async function syncAsked($: EngineInterface, again = false): Promise<void> {
  try {
    if ((await $.env.get('CLAUDE_CODE_ENTRYPOINT')) !== 'claude-desktop') return
    if (await pausedHere($)) return
    // ⛔ (0.7.19) a session behind a later bridge that has run here syncs nothing: the request stays in the store, and the
    // lease's holder syncs at its next tick (`asked > last.at`), as for a terminal session
    // (0.7.155) and so does one of the profile the person left
    if (behindBy(await instanceId($)) || (await staleProfile($))) return
    const asked = Number(await storeGet<number>($, 'mm.ask', 0)) || 0
    const last = await storeGet<Last | null>($, 'mm.last', null)
    // (a sync made in the very millisecond of the request may have read the store before the change it is for)
    if (again ? last !== null && (await $.clock.now()) - last.at < LOOK_AGAIN_MS / 2 : last !== null && last.at > asked) return
    await sync($)
    // (0.5.11) as a tick does, once the sync is on record
    await autoUpdates($).catch(err => noteFailure($, 'auto update', err))
    await refreshSelf($, false)
    await refreshBand($)
  } catch {
    // the next tick's sync is the fallback: the request is still in the store
  }
}

// ---------------------------------------------------------------- what a button or a command does
// ⛔ Everything below this line runs only because the person pressed a button or typed a command.
// ⛔ updateThread is never reached for Claude, and Start only fills the person's prompt box: see `runCommand`.

/**
 * Fix round 1, F4: the chips on record, with this thread's own that the store lost written back first (as this
 * session knows them), so that a lost record never causes a second chip. Old ones this session remembers are
 * forgotten after CHIP_KEEP_MS, as the store's are.
 */
async function ownChipsWritten($: EngineInterface, me: string, now: number): Promise<Chip[]> {
  for (const [k, c] of ownChips) if (now - c.at > CHIP_KEEP_MS) ownChips.delete(k)
  const chips = await chipsOf($, now)
  const lost = [...ownChips.values()].filter(c => c.threadId === me && !chips.some(s => sameChip(s, c)))
  if (!lost.length) return chips
  await patchChips($, now, fresh => {
    const add = lost.filter(c => !fresh.some(f => sameChip(f, c)))
    return add.length ? [...fresh, ...add] : false
  }).catch(() => {})
  // a dozen threads ticking together can take this write away too: looked at again 1 to 3 seconds on
  scheduleOwnCheck($, me)
  return [...chips, ...lost]
}

/**
 * Mints one chip and records it. R10 (Rob, 2026-10-13: Start on a client said nothing and made no chip,
 * and the store held no `mm.chips` at all, so the app's `spawn_task` never answered): the app is given
 * APP_WAIT_MS. When it has not answered by then, `no-answer`, and nothing is recorded yet; should its answer
 * come later, the chip is recorded then, so that this thread can withdraw it like any other.
 * ⛔ One mint per thread, client and signature at a time (`minting`).
 */
async function mintChip($: EngineInterface, spec: MintSpec): Promise<Minted> {
  // ⛔ (0.7.44, Rob 2026-11-10: "we always want it to be parent threads") the thread a chip or a card starts detaches itself
  // first: the step is its prompt's second paragraph, in the chip's record too, so the thread that opens with it is known by
  // it (`linkFromMarker`). The signature is the item's, as before.
  const m: MintSpec = { ...spec, prompt: withPlaybooks(withTopLevelStep(spec.prompt), spec.it.projectId) }
  const key = `${m.it.projectId}\n${m.me}\n${m.signature}`
  minting.add(key)
  let call: Promise<Mcp>
  let answered: { ok: true; value: Mcp } | { ok: false }
  // The app's chip (spawn_task), the app before 10-14. (0.5.7 to 0.5.24: where the app had only start_session, its
  // proposal card, own_initiative. 0.5.25: never a card; Claude.app 3.1623 asked the person to allow each one, and a
  // card the bridge made never opened for Rob, 10-22.)
  // (0.7.34, Rob 2026-11-07: "I'm not sure why a chip hasn't popped up for me to start missing threads. I think that's easier
  // than having to click the button.") The card again, in the app's words: "initiation=own_initiative without a proposal_id
  // only shows the user a proposal card and starts nothing", and the app's gate on a turn stops a start, never a proposal
  // (Claude.app 4.23118, measured in its source). It carries no folder (`mayHoldCard`).
  try {
    try {
      const tools = await sessionTools($)
      call = proposeCall($, tools, { title: m.title, tldr: m.tldr, prompt: m.prompt, background: START_BACKGROUND })
      answered = await within($, call)
    } catch (err) {
      // the tool the app no longer gives this session: no chip, and none minted again (`sawTools`, `storedNeeds`)
      if (!noTool(err)) throw err
      await sawTools($, { start: true, spawn: false })
      minting.delete(key)
      return { made: false, why: 'no-tool', text: errorText(err) }
    }
  } catch (err) {
    minting.delete(key)
    return { made: false, why: 'refused', text: errorText(err) }
  }
  if (!answered.ok) {
    void call
      .then(
        async r => {
          if (!r.isError) await recordChip($, m, textOf(r))
        },
        () => undefined,
      )
      .catch(() => undefined)
      .finally(() => minting.delete(key))
    return { made: false, why: 'no-answer' }
  }
  minting.delete(key)
  if (answered.value.isError) return { made: false, why: 'refused', text: textOf(answered.value) }
  await recordChip($, m, textOf(answered.value))
  return { made: true }
}

// ---------------------------------------------------------------- (0.7.141) the bridge starts a missing client thread itself

// ⛔ (0.7.141; Rob, 2026-12-15: "Yes to both", his yes to Claude's recommendation; ops.decision_log 704f14d8) When a client has
// something due now and no thread here, the bridge starts that thread itself, within this computer's thread cap (`roomNow`, load.ts),
// and the thread opens idle (`autoStartStep`: it moves itself to the top level and waits for the person) and is pinned once it links.
// ⛔ Rob, 2026-12-15, on the same change: "if it doesn't start automatically, it's important that it still shows as a chip because I
// wonder if some of their devices or Claude apps will have an issue with the auto start. We're not trying to get rid of the way it
// functions for me now. We're just trying to improve it." So the start is tried BEFORE the client's Start card, never instead of it:
// a start the app refuses, one that fails or throws, one it does not answer within APP_WAIT_MS, a session with no start_session, no
// room under the cap, no client folder, or the switch off (`/mm autostart off`), and the card goes up exactly as before, for the
// same client and item. One try per client and item (`mm.autoStarts`): a thread that has not linked KICKOFF_PENDING_MS after its start
// gets the card too. A refusal, a failure or no answer turns the starts off on this computer for AUTO_START_PAUSE_MS
// (`mm.autoStartPause`), so a device whose app cannot start one shows cards with no try in between.
// ⛔ (0.7.153) A card that went up with no start tried (no room under the cap, the person's computers not known yet, the pause) is not the
// end of it: on each later tick the thread that holds the card asks again (`startReady`), and once the start can be made it takes its card
// back and starts the thread (`takeCardBack`). Found 2026-12-21 on a teammate's 16 GB Mac: room for two threads at once, six clients with
// something due, one thread started and the other clients left as cards, which nothing ever tried again once room was free.
// ⛔ The bridge's own start is the only one: a Claude turn still never starts a client thread on its own (the mm tool's text).
// Measured 2026-12-15 23:17Z on Claude.app 19.30245.0: a start_session `user_asked` made by a plugin started a session, from a tool
// call inside a turn and from a timer between turns (the app lets installed code start one: `turnMayStart`).

/**
 * ⛔ (0.7.141, the parent thread's condition of 12-16: OW keeps one pin report per person, from whichever computer synced last, so
 * "no thread" from a person on two computers may be wrong) The person's computers in the last 4 days (`computersIn`), read from OW at
 * most every COMPUTERS_READ_MS, or null with no member, no answer or no readable answer. Never throws.
 */
async function computersSeen($: EngineInterface, now: number): Promise<number | null> {
  const member = await currentMember($)
  if (!member) return null
  const had = await storeGet<{ at?: unknown; member?: unknown; n?: unknown } | null>($, COMPUTERS_KEY, null)
  const age = now - Number(had?.at)
  const known = typeof had?.n === 'number'
  if (had && had.member === member && age >= 0 && age < (known ? COMPUTERS_READ_MS : COMPUTERS_RETRY_MS)) return known ? (had.n as number) : null
  let n: number | null = null
  try {
    const r = await $.http.fetch(`${EXT}/setup-report?member=${encodeURIComponent(member)}`, { headers: await authHeaders($), timeoutMs: 15_000 })
    if (r.ok) n = computersIn(JSON.parse(r.text), member, now)
  } catch {
    n = null
  }
  await $.store.set(COMPUTERS_KEY, { at: now, member, n })
  return n
}

/**
 * (0.7.141; 0.7.153: on its own, so a card already up is asked the same) Whether the bridge can start this client's thread now: the folder
 * it starts in, else 'starting' (one is opening) or 'card'. Reads only: starts nothing, and puts nothing up.
 */
async function startReady($: EngineInterface, n: Need, now: number, tools: { start: boolean; spawn: boolean }): Promise<{ dir: string; room: boolean; host?: string } | 'starting' | 'card'> {
  if (n.kind !== 'nothread' || n.need !== 'start' || !pinsFor(n.it, now)) return 'card'
  const pid = n.it.projectId
  /** (0.7.155) No start now, and why: it goes to OW with the pin report (start-why.ts). */
  const no = async <T extends 'starting' | 'card'>(as: T, why: StartWhy): Promise<T> => {
    await noteStartWhy($, [pid], why, now)
    return as
  }
  if (!tools.start) return no('card', 'no_tool')
  const client = cleanName(n.it.client)
  const sig = sigHash(n.signature)
  const had = autoStartsOf(await $.store.get(AUTO_STARTS_KEY))[pid]
  // a thread the bridge started for this client less than KICKOFF_PENDING_MS ago, for this item or an older one: still starting,
  // so no second thread and no card yet (a new message meanwhile changes the item, never the thread that is opening)
  if (had && had.ok && now - had.at >= 0 && now - had.at < KICKOFF_PENDING_MS) return no('starting', 'starting')
  // one try for this item: refused, failed, or not linked in KICKOFF_PENDING_MS, the card. ⛔ (0.7.155) A start the app refused or did not
  // answer is tried again once the pause it set is over, AUTO_START_TRIES times in all: one bad minute of the app's left a teammate's
  // client a card for as long as the item stood. One the app made and that never linked stays a card, so no second thread opens.
  if (had && had.sig === sig && (had.ok || now - had.at < AUTO_START_PAUSE_MS || (had.n ?? 1) >= AUTO_START_TRIES)) return no('card', had.ok ? 'not_linked' : 'refused')
  // ⛔ (0.7.184, Rob 2026-12-27: "for me while im traveling i need all on server") the person's new client threads open on their server
  // (`toServer`, set only then: work-on.ts): its own job starts this one there, so none starts here and no card goes up, for 30 minutes
  if (n.toServer === true && (await holdForServer($, pid, now))) return no('starting', 'starting')
  if (!(await startMissingOn($))) return no('card', 'off')
  if (Number((await storeGet<{ until?: unknown } | null>($, AUTO_START_PAUSE_KEY, null))?.until) > now) return no('card', 'paused')
  const room = await roomNow($, now)
  // ⛔ (0.7.155, Rob 2026-12-22: "manage resources and keep everybody's machine from crashing, and start the threads either on the server or
  // on their device, depending on resources") a computer that is short or full starts the client's thread on the server, when the server
  // has room and the person's app has its connection; it shows, is linked and is pinned in their app like any other
  const host = computerShort(room.held, room.room) ? await serverForStart($, now, room) : undefined
  if (room.room <= 0 && !host) return no('card', 'no_room')
  // ⛔ (0.7.148) per device (devices.ts `deviceCall`); OW with no `devices`: 0.7.141's rule, one computer in 4 days (`computersSeen`)
  const dev = await deviceStartOf($, { ext: EXT, member: () => currentMember($), headers: () => authHeaders($), now, key: () => profileKeyOf($) }, pid, client, await typedAt($))
  if (dev === null ? (await computersSeen($, now)) !== 1 : !dev) return no('card', 'other_device')
  // in the member's client-thread folder, as `kickoffs` starts one (with none known, the folder of the thread that holds the client's
  // card, which is never a thread outside the client folder: `noThreadHolder`); on a shared login, only in the current member's
  const folder = await pickFolder($)
  if (folder.shared && !folder.dir) return no('card', 'folder')
  // a start the person asked for, in flight in another thread (`kickoffs`): the card as before
  const links = await storeGet<Record<string, string>>($, 'mm.links', {})
  if ((await pendingKickoffs($, links, now)).has(pid)) return no('card', 'starting')
  return { dir: folder.dir, room: room.room > 0, ...(host ? { host } : {}) }
}

/** (0.7.155) How long the bridge's own starts leave the server alone after one there failed; this computer's own go on (`AUTO_START_PAUSE_KEY` is theirs). */
const SERVER_START_PAUSE_KEY = 'mm.serverStartPause'

/** (0.7.155) The person's saved server connection, when a start may go there now: room on the server (`routeNow`), and none failed there lately. */
async function serverForStart($: EngineInterface, now: number, room: Room): Promise<string | undefined> {
  if (Number((await storeGet<{ until?: unknown } | null>($, SERVER_START_PAUSE_KEY, null))?.until) > now) return undefined
  const route = await routeNow($, undefined, now, room)
  return route.where === 'server' ? route.host?.name : undefined
}

/**
 * ⛔ (0.7.141) THE BRIDGE'S OWN START of a no-thread client's thread, tried right before its Start card (`chipsTick`), under the
 * thread's claim to that client (`claimCards`). 'card' whenever no thread was started: the caller then puts the card up as before.
 * Never throws.
 */
async function autoStart($: EngineInterface, n: Need, me: string, now: number, tools: { start: boolean; spawn: boolean }): Promise<AutoStarted> {
  const pid = n.it.projectId
  const client = cleanName(n.it.client)
  const sig = sigHash(n.signature)
  try {
    const ready = await startReady($, n, now, tools)
    if (typeof ready === 'string') return ready
    const folder = ready
    const prompt = withPlaybooks(autoStartPrompt(n.prompt, client), pid)
    /** (0.7.155) How many times this item's start was tried, this one included. */
    const before = autoStartsOf(await $.store.get(AUTO_STARTS_KEY))[pid]
    const tries = before && before.sig === sig ? (before.n ?? 1) + 1 : 1
    const record = (r: AutoStart): Promise<void> =>
      patchStore<Record<string, AutoStart>>($, AUTO_STARTS_KEY, {}, fresh => {
        for (const [k, v] of Object.entries(fresh)) if (!v || typeof v !== 'object' || !(now - Number((v as AutoStart).at) < AUTO_START_KEEP_MS)) delete fresh[k]
        fresh[pid] = tries > 1 ? { ...r, n: tries } : r
      })
    // ⛔ (0.7.155) on the server first, when this computer is short (`startReady`). One that fails there holds only the server's starts for
    // AUTO_START_PAUSE_MS: the thread starts here when there is room, else its card goes up and this computer tries once it has room.
    if (ready.host) {
      const there = await startOnServer($, { host: ready.host, title: n.title, prompt, pid, client, sig, signature: n.signature, me, now, record })
      if (there !== 'refused') return there
      if (!ready.room) return 'card'
    }
    const stop = async (why: string, keepHanded: boolean): Promise<void> => {
      if (!keepHanded) await dropHanded($, pid, prompt).catch(() => {})
      await record({ at: now, sig, by: me, ok: false, why: why.slice(0, 300) }).catch(() => {})
      await $.store.set(AUTO_START_PAUSE_KEY, { at: now, until: now + AUTO_START_PAUSE_MS, why: why.slice(0, 300) }).catch(() => {})
      await logAuto($, `auto start for ${client} (${pid}) sig ${sig}: ${why}; its card instead, and cards only on this computer for ${AUTO_START_PAUSE_MS / 3_600_000} hours`)
    }
    // on record before the call: the thread can open, and read its prompt, before the app answers (`handedFor`)
    await handOut($, { projectId: pid, signature: n.signature, prompt, threadId: me, at: now })
    await record({ at: now, sig, by: me, ok: true })
    let call: Promise<Mcp>
    let answered: { ok: true; value: Mcp } | { ok: false }
    try {
      call = $.mcp.call('ccd_session', 'start_session', { initiation: 'user_asked', title: n.title, prompt, context: 'fresh', background: START_BACKGROUND, use_worktree: false, wake_when_done: false, ...(folder.dir ? { cwd: folder.dir } : {}) }) as Promise<Mcp>
      answered = await within($, call)
    } catch (err) {
      await stop(`the app refused the start (${errorText(err).slice(0, 200)})`, false)
      return 'card'
    }
    if (!answered.ok) {
      // its answer may still come: a thread it started then links by its prompt, and its card is withdrawn then
      void call
        .then(
          async r => {
            if (r.isError) return
            const sid = /\bsession_id:\s*(local_[A-Za-z0-9_-]{4,60})/.exec(textOf(r))?.[1]
            await record({ at: now, sig, by: me, ok: true, ...(sid ? { sid } : {}), why: 'answered late' })
            await logAuto($, `auto start for ${client} (${pid}) sig ${sig}: the app answered late, started ${sid ?? 'a thread'}`)
          },
          () => undefined,
        )
        .catch(() => undefined)
      await stop(`the app did not answer the start in ${APP_WAIT_MS / 1000} s`, true)
      return 'card'
    }
    if (answered.value.isError) {
      await stop(`the app refused the start (${textOf(answered.value).slice(0, 200)})`, false)
      return 'card'
    }
    const sid = /\bsession_id:\s*(local_[A-Za-z0-9_-]{4,60})/.exec(textOf(answered.value))?.[1]
    await record({ at: now, sig, by: me, ok: true, ...(sid ? { sid } : {}) })
    await logAuto($, `auto start for ${client} (${pid}) sig ${sig}: started ${sid ?? 'a thread (the app gave no id)'}${folder.dir ? ` in ${folder.dir}` : ''}, idle until the person writes there`)
    return 'started'
  } catch (err) {
    await noteFailure($, 'auto start', err).catch(() => {})
    return 'card'
  }
}

/**
 * ⛔ (0.7.155) The bridge's own start of a client's thread on the server, over the person's saved connection: linked here at once
 * (`linkStartedThere`; its own bridge there is a satellite). 'refused': nothing opened, and the server is left alone for
 * AUTO_START_PAUSE_MS. An answer the app has not given yet is 'starting': the thread may still open, so no second one and no card meanwhile.
 */
async function startOnServer(
  $: EngineInterface,
  o: { host: string; title: string; prompt: string; pid: string; client: string; sig: string; signature: string; me: string; now: number; record: (r: AutoStart) => Promise<void> },
): Promise<'started' | 'starting' | 'refused'> {
  const opened = async (r: Mcp, late: boolean): Promise<void> => {
    const sid = /\bsession_id:\s*(local_[A-Za-z0-9_-]{4,60})/.exec(textOf(r))?.[1]
    if (sid) await linkStartedThere($, sid, o.prompt)
    await o.record({ at: o.now, sig: o.sig, by: o.me, ok: true, ...(sid ? { sid } : {}), ...(late ? { why: 'answered late' } : {}) })
    await logAuto($, `auto start for ${o.client} (${o.pid}) sig ${o.sig}: this computer is short, so started ${sid ?? 'a thread (the app gave no id)'} on ${o.host}${late ? ' (the app answered late)' : ''}`)
  }
  const failed = async (why: string): Promise<'refused'> => {
    await dropHanded($, o.pid, o.prompt).catch(() => {})
    // (off the record: this computer may still try the item itself)
    await patchStore<Record<string, AutoStart>>($, AUTO_STARTS_KEY, {}, fresh => {
      if (!Object.hasOwn(fresh, o.pid)) return false
      delete fresh[o.pid]
    }).catch(() => {})
    await $.store.set(SERVER_START_PAUSE_KEY, { at: o.now, until: o.now + AUTO_START_PAUSE_MS, why: why.slice(0, 300) }).catch(() => {})
    await logAuto($, `auto start for ${o.client} (${o.pid}) sig ${o.sig} on ${o.host}: ${why}; none there for ${AUTO_START_PAUSE_MS / 3_600_000} hours`)
    return 'refused'
  }
  await handOut($, { projectId: o.pid, signature: o.signature, prompt: o.prompt, threadId: o.me, at: o.now })
  await o.record({ at: o.now, sig: o.sig, by: o.me, ok: true })
  let call: Promise<Mcp>
  try {
    call = $.mcp.call('ccd_session', 'start_session', { initiation: 'user_asked', title: o.title, prompt: o.prompt, context: 'fresh', background: START_BACKGROUND, use_worktree: false, wake_when_done: false, target: 'ssh', host: o.host }) as Promise<Mcp>
    const answered = await within($, call)
    if (!answered.ok) {
      void call
        .then(
          async r => {
            if (r.isError) await failed(`the app refused the start late (${textOf(r).slice(0, 200)})`)
            else await opened(r, true)
          },
          async err => {
            await failed(errorText(err).slice(0, 200))
          },
        )
        .catch(() => undefined)
      return 'starting'
    }
    if (answered.value.isError) return await failed(`the app refused the start (${textOf(answered.value).slice(0, 200)})`)
    await opened(answered.value, false)
    return 'started'
  } catch (err) {
    return failed(`the app refused the start (${errorText(err).slice(0, 200)})`)
  }
}

/**
 * ⛔ (0.7.153) This thread's own Start card, taken back so the bridge can start that client's thread itself. True ONLY when the app says it
 * withdrew the card (CARD_TAKEN_BACK): the app withdraws a card or starts it, never both, so a card the person pressed in the same moment,
 * wrote in or closed is an answer too, and then nothing is started. One try per card: after any other answer it stays as it is (`stays`).
 * In turn with this thread's withdrawals (`withdrawing`). Never throws.
 */
async function takeCardBack($: EngineInterface, me: string, c: Chip): Promise<boolean> {
  const run = (withdrawing.get(me) ?? Promise.resolve()).then(() => takeBackNow($, me, c)).catch(() => false)
  const settled = run.then(() => undefined)
  withdrawing.set(me, settled)
  try {
    return await run
  } finally {
    if (withdrawing.get(me) === settled) withdrawing.delete(me)
  }
}

async function takeBackNow($: EngineInterface, me: string, c: Chip): Promise<boolean> {
  const key = chipKey(c)
  if (!c.taskId || withdrawnHere.has(key)) return false
  const now = await $.clock.now()
  const stays = async (): Promise<false> => {
    const own = ownChips.get(key)
    if (own) ownChips.set(key, { ...own, stays: true })
    await patchChips($, now, fresh => (fresh.some(f => sameChip(f, c)) ? fresh.map(f => (sameChip(f, c) ? { ...f, stays: true as const } : f)) : false)).catch(() => {})
    return false
  }
  const said = async (r: Mcp): Promise<boolean> => {
    if (r.isError || !CARD_TAKEN_BACK.test(textOf(r))) return stays()
    withdrawnHere.set(key, c.at)
    ownChips.delete(key)
    // a start that never links puts its card up again (KICKOFF_PENDING_MS), so this session forgets it put one up
    mintedHere.delete(`${c.projectId}\n${me}\n${c.signature}`)
    await patchChips($, now, fresh => (fresh.some(f => sameChip(f, c)) ? fresh.filter(f => !sameChip(f, c)) : false)).catch(() => {})
    // (as `withdrawNow`) another thread's write that met this one can bring the record back: looked at again 1 to 3 seconds on
    scheduleOwnCheck($, me)
    return true
  }
  try {
    const call = $.mcp.call('ccd_session', 'dismiss_task', { task_id: c.taskId }) as Promise<Mcp>
    const answered = await within($, call)
    if (answered.ok) return await said(answered.value)
    // its answer may still come: a card it took back then is off the record, and the client is a fresh need on the next tick
    void call.then(said).catch(() => undefined)
    return await stays()
  } catch {
    return stays()
  }
}

// ---------------------------------------------------------------- (0.7.100) the switch routine's start cards, all at once

/**
 * ⛔ (0.7.100, Rob 2026-12-02: "I have to sit here and wait and give all the approvals, and the approvals come like one chunk at a
 * time over a long period of time"; "I'm not trying to shortcut the quality here.") `mm cards <file> [again]`: the switch
 * routine's starts, one card each, put up by the bridge (`proposeCall`, as `mintChip` puts up a client's Start card), one after
 * another in the file's order, in one tool call. Each card shows with no Allow before it, and the thread that asked waits for
 * no press: the person presses them in any order. Nothing starts until they do, and nothing is sent.
 * - Each entry is read on its own (`readCardsFile`): one that cannot be a card (no prompt, a folder, a brief not on disk) is
 *   named and the rest still go up. A lane's card carries CARD_SELF_STEP (only the thread itself can detach it) and, when it is
 *   to be pinned, CARD_PIN_NOTE; a client's carries its [mm-link] marker first and TOP_LEVEL_STEP, and is never pinned here.
 * - ⛔ Never twice: a card this thread put up for the same title and prompt in the last CARDS_KEEP_MS is not put up again
 *   (the routine may run twice before the person presses anything) unless the call ends with " again".
 * - Refused where nobody can press: an unattended or SINGLE-SESSION run.
 */
async function cardsCommand($: EngineInterface, arg: string): Promise<string> {
  const again = /\s+again$/i.test(arg)
  const file = arg.replace(/\s+again$/i, '').trim()
  if (!file) return CARDS_USAGE
  const s = await sessOf($)
  if (s.unattended || s.single) return 'Cards are for a person\'s own thread: this run is unattended, so nothing was put up.'
  const h = await home($)
  const path = file.startsWith('~/') ? `${h}${file.slice(1)}` : file
  if (!/^(\/|[A-Za-z]:[\\/])/.test(path)) return `"${short(file, 200)}" is not a full path. ${CARDS_USAGE}`
  let text: string
  try {
    text = await $.fs.read(path)
  } catch (err) {
    return `Could not read the cards file ${short(path, 300)}: ${errorText(err)}. Nothing was put up.`
  }
  const read = readCardsFile(text, h)
  if ('error' in read) return `${read.error} Nothing was put up.`
  let tools = await sessionTools($)
  const me = await selfId($)
  const now = await $.clock.now()
  const up = await storeGet<Record<string, CardUp>>($, CARDS_UP_KEY, {})
  // ⛔ (0.7.127) the bridge's own card for a client with no thread here (`chipsTick`), still up: a client entry puts up no second one
  // (0.7.186: one in a thread the app here cannot open is no card up)
  const bridgeCards = chipsHere(await chipsOf($, now), await storeGet<Last | null>($, 'mm.last', null), me).filter(c => isCard(c) && !c.superseded)
  const results: CardResult[] = []
  /** (0.7.177) The person's server threads, read once and only for a client's entry. */
  let theirHome: { v: ServerHome | undefined } | undefined
  const inFile = new Set<string>()
  let count = 0
  for (const r of read.entries) {
    if (!r.ok) {
      results.push({ title: r.title, state: 'invalid', why: r.why })
      continue
    }
    const e = r.entry
    const kind = { pin: e.pin, ...(e.client ? { client: e.client } : {}) }
    const title = chipTitle(e.title)
    if (++count > CARDS_MAX) {
      results.push({ title, state: 'invalid', why: `more than ${CARDS_MAX} cards in one file: group the work into fewer lanes`, ...kind })
      continue
    }
    if (e.brief) {
      const there = await $.fs.stat(e.brief).then(st => st.kind !== 'dir', () => false)
      if (!there) {
        results.push({ title, state: 'invalid', why: `its brief ${short(e.brief, 200)} is not on disk`, ...kind })
        continue
      }
    }
    const prompt = cardPrompt(e)
    const key = cardKey(me, title, prompt)
    if (inFile.has(key)) {
      results.push({ title, state: 'invalid', why: 'the same card is in the file twice', ...kind })
      continue
    }
    inFile.add(key)
    const theirs = !again && e.client ? bridgeCards.find(c => c.projectId.toLowerCase() === e.client?.toLowerCase()) : undefined
    if (theirs) {
      results.push({ title, state: 'already', taskId: theirs.taskId, at: theirs.at, why: `the bridge's own card for this client is up since ${clockText(theirs.at, now)} ET`, ...kind })
      continue
    }
    // ⛔ (0.7.177) nor for one whose thread is on their server, on this profile: a plan written before the move still lists it
    const there = !again && e.client ? holdOf((theirHome ??= { v: await serverHomeOf($, { ...owOf($, now), member: () => currentMember($), key: () => profileKeyOf($) }) }).v, e.client, now) : null
    if (there?.how === 'here') {
      results.push({ title, state: 'invalid', why: `its thread is on your server${there.link ? `: ${there.link}` : ''}`, ...kind })
      continue
    }
    const had = up[key]
    // (with no id for this thread the record cannot say whose a card was: none is held back)
    if (!again && me && had && had.by === me && typeof had.at === 'number' && now - had.at < CARDS_KEEP_MS) {
      results.push({ title, state: 'already', taskId: had.taskId, at: had.at, ...kind })
      continue
    }
    const record = (taskId: string) =>
      patchStore<Record<string, CardUp>>($, CARDS_UP_KEY, {}, fresh => {
        for (const [k, c] of Object.entries(fresh)) if (!c || !(now - Number(c.at) < CARDS_KEEP_MS)) delete fresh[k]
        delete fresh[key]
        fresh[key] = { taskId, title, at: now, by: me, ...kind }
        capped(fresh)
      }).catch(err => noteFailure($, 'cards: the record', err))
    const ask = (): Promise<Mcp> => proposeCall($, tools, { title, tldr: `Started from the switch routine: ${title}`, prompt, background: e.background ?? CARDS_BACKGROUND })
    let call = ask()
    let answered: { ok: true; value: Mcp } | { ok: false }
    try {
      answered = await within($, call)
    } catch (err) {
      // a listing that named neither tool sent this card to spawn_task, which the app no longer gives: start_session, as
      // `mintChip` learns it (`sawTools`), for this card and the rest
      const retry = noTool(err) && !(tools.start && !tools.spawn)
      if (!retry) {
        results.push({ title, state: 'refused', why: errorText(err), ...kind })
        continue
      }
      tools = { start: true, spawn: false }
      await sawTools($, tools)
      try {
        call = ask()
        answered = await within($, call)
      } catch (err2) {
        results.push({ title, state: 'refused', why: errorText(err2), ...kind })
        continue
      }
    }
    if (!answered.ok) {
      // its answer may still come: recorded then, so a second call does not put it up again
      void call.then(v => (v.isError ? undefined : record(taskIdIn(textOf(v)))), () => undefined).catch(() => undefined)
      results.push({ title, state: 'waiting', ...kind })
      continue
    }
    if (answered.value.isError) {
      results.push({ title, state: 'refused', why: short(textOf(answered.value), 300), ...kind })
      continue
    }
    const taskId = taskIdIn(textOf(answered.value))
    await record(taskId)
    results.push({ title, state: 'up', taskId, ...kind })
    await logAuto($, `switch card "${title}"${taskId ? ` ${taskId}` : ''} put up${e.client ? ` for ${e.client}` : e.pin ? ', a lane to pin' : ''}`)
  }
  return cardsAnswer(results, now)
}

// ---------------------------------------------------------------- (0.5.7) the automatic switch; (0.5.24) no thread starts by itself

/** (0.5.7) A line for the band, in every thread, for NOTE_SHOW_MS, once for its `key`. */
async function bandNote($: EngineInterface, text: string, key: string): Promise<void> {
  const now = await $.clock.now()
  await patchStore<BandNote[]>($, 'mm.notes', [], list => {
    if (list.some(n => n && n.key === key && now - n.at < NOTE_SHOW_MS)) return false
    list.push({ text, at: now, key })
    list.splice(0, list.length, ...list.filter(n => n && now - n.at < NOTE_SHOW_MS).slice(-10))
  }).catch(() => {})
  await refreshBand($)
}

// ---------------------------------------------------------------- (0.5.11) client threads the bridge updates by itself

/** (0.7.145) The department threads of the sync this session last chose from: a send's fresh feed is split by them. */
let routedNow: ReturnType<typeof threadsOf> = {}

/** (0.7.145) What a department send needs (departments.ts): `mm.deptSent`, the send Update uses, the notice log, the cap on threads at once. */
const deptDeps = ($: EngineInterface, me: string, now: number) => ({
  now,
  me,
  get: () => storeGet<Record<string, DeptSent>>($, 'mm.deptSent', {}),
  patch: (f: (all: Record<string, DeptSent>) => boolean | void) => patchStore<Record<string, DeptSent>>($, 'mm.deptSent', {}, f),
  send: (dept: string, sid: string, text: string) => sendInto($, dept, `dept:${dept}`, false, sid, text, true),
  later: (key: string, f: () => Promise<void>) => settleLater($, key, f),
  log: (line: string) => logAuto($, line),
  room: async () => (await roomNow($, now)).room,
})

/**
 * (0.7.9, Rob 2026-10-29: "It seems like the threads aren't auto-updating anymore") What a client's row, its part of the
 * pane and its thread's note say while its linked thread is due to be updated by itself (`selfUpdateText`), or '': a
 * function of the client and its recommendation, over the store read once. The first guards `autoUpdates` asks, as they
 * stand: in the desktop app, auto on and not paused, a time-tracking hook that counts the turn as automatic, the row says
 * Update on the client's linked thread (`autoUpdateTarget`), the client is one to update by itself (`autoUpdatable`), and
 * the thread does not have it already, nor is it the package the thread was asked to build (`ownPackage`). The time is
 * from what this bridge has seen of the client, brought up to `now` as the next sync records it (`seenNow`). `links` and
 * `sent`: a sync's own, not written yet. ⛔ It reads and decides nothing else: it never sends, and a line shown is never
 * a promise the send keeps (the thread in use, a cap, a sync that fails each hold it back, as they always did).
 */
async function selfLiner(
  $: EngineInterface,
  now: number,
  pass: { links?: Readonly<Record<string, string>>; sent?: Readonly<Record<string, Sent>> } = {},
): Promise<(it: QueueItem, rec: Recommendation | undefined) => string> {
  const none = (): string => ''
  if ((await $.env.get('CLAUDE_CODE_ENTRYPOINT')) !== 'claude-desktop') return none
  if (!(await autoStartOn($)) || (await pausedHere($))) return none
  if (!(await hookCountsAuto($, now)).ok) return none
  const links = pass.links ?? (await storeGet<Record<string, string>>($, 'mm.links', {}))
  const sent = pass.sent ?? (await storeGet<Record<string, Sent>>($, 'mm.sent', {}))
  const seen = await storeGet<Record<string, FirstSeen>>($, 'mm.firstSeen', {})
  // (0.7.76) the same pace the send keeps (`updatePace`): a finished package this thread lacks says it goes shortly. From
  // this process's own copy (`pulseSeenAt`), never another store read here: the line is words, the send asks the store
  const knows = pulseSeenAt > 0 && pulseSeenAt <= now && now - pulseSeenAt <= PULSE_KNOWN_MS
  return (it, rec) => {
    const pid = it.projectId
    const pick = autoUpdateTarget(rec, links[pid])
    if (!pick || !isUuid(pid) || ownerOf(pick.sid, links) !== pid || !autoUpdatable(it, now)) return ''
    const signature = signatureOf(it)
    const given = sent[pid]
    if (given && given.sid === pick.sid && (hasWaiting(given.sig, it) || ownPackage(given, pick.sid, it))) return ''
    const prev = seen[pid]
    return selfUpdateText(selfUpdateAt(seenNow(prev && typeof prev === 'object' ? prev : undefined, it, sigHash(signature), now), updatePace(it, given, pick.sid, knows)), now)
  }
}

/**
 * (0.5.11, Rob 10-15) Once for each sync on record, in every running thread, while auto is on (`/mm auto`, the switch
 * auto-start has): each client on the person's OWN list (the Needs-you list: never a client under With a teammate
 * or Checking your reply) whose row says Update, on its linked thread (never a thread its row only suggests;
 * (0.5.23) an old one too, updated, not replaced; (0.7.6) its row says Update however old it is, and so does that of a
 * thread the sync brought back from the archive: `autoUpdateTarget`), once it is time (`autoUpdateDue`, from what this
 * bridge has seen, `mm.firstSeen`), and never one a teammate has, whose package someone else holds, or that is still
 * open after our reply (`autoUpdatable`). From what is stored, with no feed call; (0.7.136) the one app call is the list of
 * threads mid-turn, read again for the cap on threads at once when the last one on record is over 90 seconds old (`roomNow`).
 * ⛔ Never into the thread choosing (the app's send refuses it, and here the message would be a prompt the person
 * did not write): the thread that synced leaves its own client to the other running threads, which choose from the
 * same sync on their next tick. Never into a thread linked to another client, and never what the thread already
 * has (`mm.sent`, `sentHere`); a thread the sync could not see has no row to update (its row carries no thread).
 * (F3) The package a thread was asked to build by itself is its own work (`ownWork`): nothing is sent for it.
 * Each one is claimed (`mm.updating`, a lease per client and signature, as `mm.starting` is) and sent once the claim
 * has held (`autoUpdate`): two threads never both send it. At AUTO_UPDATES_PER_SYNC from this sync, nothing more from
 * this sync. (F4) Nothing at all where the time-tracking hook would count it as the person's time (`hookCountsAuto`).
 * ⛔ (0.7.99, Alan Colin Moran 2026-12-01) At the hour's or the day's cap, the client's line goes to the notice log (once per
 * client per hour, `capNotice`) and the pass goes on to the next client: until 0.7.99 it stopped at the first capped client,
 * and every client after it was skipped with no line. An arrival goes past those two caps, once (`capExemptKeys`: a reply
 * package the thread was never given, or a new pin for the person), and such clients are asked first, soonest due first.
 * ⛔ (0.7.136, Rob 2026-12-15) Before every one of those, this computer's cap on threads at once (load.ts, `roomNow`): with no
 * room, nothing is claimed or recorded and the pass stops; it chooses from the same sync again on its next tick, in the same
 * order (arrivals, then clients pinned for the person, each soonest due first), so nothing waiting is dropped.
 */
async function autoUpdates($: EngineInterface): Promise<void> {
  if ((await $.env.get('CLAUDE_CODE_ENTRYPOINT')) !== 'claude-desktop') return
  if (!(await autoStartOn($)) || (await pausedHere($))) return
  const me = await knownSelf($)
  if (!me) return
  const now = await $.clock.now()
  const last = await storeGet<Last | null>($, 'mm.last', null)
  // a sync that failed, or one too old to say anything, chooses nothing
  if (!last || last.error || !Array.isArray(last.items) || !Number.isFinite(last.at) || now - last.at > STALE_SYNC_MS) return
  const id = await instanceId($)
  if ((autoChosen.get(id) ?? -Infinity) >= last.at) return
  autoChosen.set(id, last.at)
  // ⛔ (0.7.145, token fix 6) internal items go to their department's thread, at most once an hour each (departments.ts)
  const parts = partsOf(last)
  routedNow = threadsOf(parts)
  if (parts.length && (await hookCountsAuto($, now)).ok) await departmentUpdates(parts, deptDeps($, me, now)).catch(err => noteFailure($, 'department update', err))
  const seen = await recordSeen($, last)
  const links = await storeGet<Record<string, string>>($, 'mm.links', {})
  const sent = await storeGet<Record<string, Sent>>($, 'mm.sent', {})
  const chips = await chipsOf($, now)
  const starting = await storeGet<Record<string, { until?: number }>>($, 'mm.starting', {})
  // (0.7.76) an OW that says when a package is still being built: read only once a ready package needs it (`paceOf`)
  let knows: boolean | undefined
  const paceOf = async (it: QueueItem, given: Sent | undefined, sid: string) =>
    readyPackage(it) ? updatePace(it, given, sid, (knows ??= await knowsBuilding($, now))) : updatePace(it, given, sid, false)
  // ⛔ (0.7.99) an arrival goes past the hour's and the day's caps, once (`capExemptKeys`): those clients first, then the rest,
  // each group soonest due first
  const exemptFrom = {
    needs: needsYouSet(last.items, last.rowPins, last.at),
    pins: alertedOf(last.alerted)?.pins ?? {},
    used: await storeGet<Record<string, number>>($, 'mm.capExempt', {}),
    tries: await autoUpdatesOf($),
  }
  // ⛔ (0.7.136, Rob 2026-12-15) and, under the cap on threads at once, in pin order: a client pinned for the person (`needsYouSet`)
  // before one that is not, each soonest due first
  const ranked = last.items
    .map(it => ({ it, exempt: isUuid(it.projectId) && links[it.projectId] ? capExemptKeys(it, links[it.projectId] as string, sent[it.projectId], exemptFrom) : [] }))
    .sort((a, b) => Number(b.exempt.length > 0) - Number(a.exempt.length > 0) || Number(exemptFrom.needs.has(b.it.projectId)) - Number(exemptFrom.needs.has(a.it.projectId)) || byDue(a.it, b.it))
  for (const { it, exempt } of ranked) {
    const pid = it.projectId
    // (0.7.14) the thread has this, sent while its drafts could still come, and none came: it is asked for prep now
    const prep = prepDue(sent[pid], links[pid] ?? '', it, now, seenOf(seen, pid, signatureOf(it)))
    // the linked thread its row says Update for ((0.7.6) however old it is; (0.7.14) or that has it, for that follow-up)
    // ⛔ (0.7.177) never an old thread of a client whose thread a server of theirs holds
    if (storedRec(last, pid)?.server?.how === 'here') continue
    const pick = autoUpdateTarget(storedRec(last, pid), links[pid], prep)
    if (!pick || !isUuid(pid)) continue
    const sid = pick.sid
    // (0.5.24) a thread whose client the person asked a new thread for is not updated by itself meanwhile (0.5.23:
    // the person's Start replaced it): a chip of theirs is up for it, or (0.5.25) its new thread is being started, on
    // their own words (`kickoffs` claimed it). (0.7.6) Until 0.7.6 this held for an old thread alone, the one row that
    // said Start, and any chip of the person's counted. A row says Update whatever its thread's age now, so it holds
    // for every linked thread the person's /mm start (or kickoffs for the client) is replacing: a chip minted while
    // the client had this very thread (`replacesThread`), never one minted when it had none (that one is withdrawn
    // once the client has a thread), or a start claimed for the client.
    if (chips.some(c => c.projectId === pid && !c.auto && !c.superseded && replacesThread(c, sid)) || Object.entries(starting).some(([k, v]) => k.startsWith(`${pid}\n`) && Number(v?.until) > now)) continue
    // ⛔ its linked thread, no other client's, and not this one
    if (links[pid] !== sid || ownerOf(sid, links) !== pid || sid === me) continue
    if (!autoUpdatable(it, now)) continue
    const signature = signatureOf(it)
    const given = sent[pid]
    const was = seenOf(seen, pid, signature)
    if (!prep && ((given && given.sid === sid && hasWaiting(given.sig, it)) || sentHere.get(`${pid}\n${sid}`) === signature)) continue
    if (given && ownPackage(given, sid, it)) {
      await ownWork($, it, sid, signature, given, now)
      continue
    }
    if (!autoUpdateDue(was, now, await paceOf(it, given, sid))) continue
    const hook = await hookCountsAuto($, now)
    if (!hook.ok) {
      if (!hookLogged.has(`hook\n${hook.why}`)) {
        hookLogged.add(`hook\n${hook.why}`)
        await logAuto($, `not updated ${cleanName(it.client)} (${pid}) sig ${sigHash(signature)}: no thread is updated by itself on this computer: ${hook.why}`)
      }
      return
    }
    let machine: Room | null = null
    const r = await autoUpdateClaim($, it, sid, signature, me, now, last.at, prep, exempt, held => void (machine = held))
    // the rest of this sync's clients wait for the next sync
    if (r === 'sync') return
    // ⛔ (0.7.136, Rob 2026-12-15) this computer works as many threads at once as it can hold: nothing more goes now. Nothing is on
    // record for the client, so nothing is lost, and this thread chooses from the same sync again on its next tick (not the next
    // sync), from the top, in the same order: the first client to go once there is room is this one
    if (r === 'machine') {
      const held = machine as Room | null
      if (held) await machineHeldNote($, last.at, cleanName(it.client), pid, held)
      autoChosen.delete(id)
      return
    }
    if (r !== 'capped') continue
    // (0.5.13) once per client per hour, across every running thread
    await capNotice($, pid, `not updated ${cleanName(it.client)} (${pid}) sig ${sigHash(signature)}: this computer updated ${AUTO_UPDATES_PER_HOUR} threads in the last hour or ${AUTO_UPDATES_PER_DAY} in the last day`)
    // ⛔ (0.7.99) and on to the next client: until 0.7.99 the pass stopped here, and every client after this one was skipped with
    // no line in the log (Alan Colin Moran's new package on 2026-12-01). Each capped client has its own line, once an hour.
  }
}

/**
 * (0.5.11) What becomes of a client's update a thread chose:
 *   skip     it is on record for this thread already, or being sent (here, or by another session: its claim in
 *            `mm.updating`)
 *   capped   this machine updated AUTO_UPDATES_PER_HOUR threads by itself in the last hour, or AUTO_UPDATES_PER_DAY
 *            in the last day, counting the claims not on record yet (F1); (0.7.99) never one that carries `exempt`, the keys
 *            past those two caps it was chosen with (`capExemptKeys`): they are asked again before the send
 *   sync     (F1) AUTO_UPDATES_PER_SYNC are claimed or sent from this sync already: the rest wait for the next sync
 *   claimed  claimed here, and sent once the claim has held (`autoUpdate`)
 * ((0.5.23 to 0.7.5: `older`, the row's reason when it said Start for an old linked thread, carried to the log. (0.7.6) No
 * row says that any more.)
 * ⛔ (Review of PR #15, F1) The caps are asked of the claims and the records as read, and again inside the write that
 * claims, over the store's fresh claims: a burst of due clients is never claimed past a cap.
 */
async function autoUpdateClaim(
  $: EngineInterface,
  it: QueueItem,
  sid: string,
  signature: string,
  me: string,
  now: number,
  from: number,
  prep = false,
  exempt: readonly string[] = [],
  onMachine?: (r: Room) => void,
): Promise<'skip' | 'capped' | 'sync' | 'machine' | 'claimed'> {
  const pid = it.projectId
  const sig = autoSig(signature, prep)
  const key = `${pid}\n${sig}`
  if (autoUpdating.has(key)) return 'skip'
  const tries = await autoUpdatesOf($)
  if (triedHere(tries, pid, sig, sid)) return 'skip'
  const claims = await storeGet<Record<string, UpdateClaim>>($, 'mm.updating', {})
  const held = claims[key]
  if (held && held.owner !== me && Number(held.until) > now) return 'skip'
  // ⛔ (0.7.136, Rob 2026-12-15) the cap on threads at once on this computer, before any other: over it nothing is claimed, and the
  // pass stops (every update waits, in its order, for the next tick); arrivals past the hour's and the day's caps wait here too
  const room = await roomNow($, now, { claims, except: key })
  if (room.room <= 0) {
    onMachine?.(room)
    return 'machine'
  }
  const cap = (c: Readonly<Record<string, UpdateClaim>>): 'capped' | 'sync' | 'machine' | null => {
    // (0.7.136) asked again over the store's fresh claims, inside the write: threads choosing at once never claim past it
    if (wakeRoom(room.cap, room.working, [...claimMarks(c, now, key), ...room.sent]) <= 0) return 'machine'
    const at = capOf(countedUpdates(tries, c, now, key), now, from, exempt.length > 0)
    return at === null ? null : at === 'sync' ? 'sync' : 'capped'
  }
  let mine = false
  let full: 'capped' | 'sync' | 'machine' | null = null
  const before = cap(claims)
  if (before) return before
  await patchStore<Record<string, UpdateClaim>>($, 'mm.updating', {}, fresh => {
    for (const [k, v] of Object.entries(fresh)) if (!v || !(Number(v.until) > now)) delete fresh[k]
    const other = fresh[key]
    if (other && other.owner !== me) return false
    full = cap(fresh)
    if (full) return false
    fresh[key] = { owner: me, until: now + UPDATING_MS, from, sid }
    mine = true
  })
  if (full === 'machine') onMachine?.(room)
  if (full) return full
  if (!mine) return 'skip'
  autoUpdating.add(key)
  try {
    $.clock.after(settleMs(`${me}#update#${key}`), () => void autoUpdate($, it, sid, signature, me, key, from, prep, exempt).finally(() => autoUpdating.delete(key)))
  } catch {
    // no timer here: the claim runs out, and a later sync claims it again
    autoUpdating.delete(key)
    return 'skip'
  }
  return 'claimed'
}

/**
 * (0.5.11, Rob 10-15: "so the draft is ready when I open the thread up") Sends the client's update by itself, once this
 * session's claim has held (another session's write since means that session sends it): what Update sends, in the
 * words for a send no person pressed for (`kickoffText(cur, { update: true, auto: true })`: ⛔ the package is never
 * taken, and the marker comes first), through Update's own send (`sendInto`), after Update's guards, all of them,
 * asked again now: the client's link is still this thread and the thread is no other client's; the app answers for
 * the thread by id, open, and (F5) the person has not used it in the last AUTO_IDLE_MS (else the next sync tries
 * again); the feed is read once before the send (with no feed, nothing goes), and as it has the client NOW, the
 * client is still on the person's own list, still one to update by itself, still due, and still carries what the
 * sync saw (anything newer waits for the next sync); B3 and a newer thread of the client's (`stillTheClients`); and
 * the thread does not already have it. Recorded before the app is asked (`mm.autoupdates`), (F1) with the caps asked
 * again inside that write, over the store's fresh list (a full list: nothing goes), and logged either way
 * (`logAuto`). ⛔ (F2) Right before the send, once the record is written: the client's link, the thread's client
 * and this session's claim are read again, and the record itself must still be there; any of them moved, nothing
 * goes. Sent: what the thread now has, as Update writes it (F3: and, for a thread asked to build the package, that
 * the package is its own work), checked again 1 to 3 seconds later; the band says so once; the list is brought up
 * to date.
 * ⛔ Nothing else Update writes. No stamp and no acted: nobody acted. No claim: a send is never evidence (R11), so a
 * link the bridge made stays one it can let go. No link and no unlink record: the thread was the client's linked
 * thread before the send, and a move or an unlink made meanwhile is the person's and stands. No thread is opened.
 * (0.7.6) One more write: the client's marker the message carried, recorded for the thread (`markUpdated`), so the
 * thread stays the client's own if its link ever goes.
 * (0.5.23 to 0.7.5: `older`, the row's `last thread is from Oct 2` when it said Start for an old linked thread, went
 * into the record and the notice log. (0.7.6) No row says Start for a thread's age, so every record reads alike.)
 */
async function autoUpdate($: EngineInterface, it: QueueItem, sid: string, signature: string, me: string, key: string, from: number, prep = false, exempt: readonly string[] = []): Promise<void> {
  const pid = it.projectId
  const sig = autoSig(signature, prep)
  const client = cleanName(it.client)
  let entry: AutoUpdate | null = null
  /** The record as this send wrote it, in a list. */
  const isMine = (t: AutoUpdate, mine: AutoUpdate): boolean => t && t.pid === pid && t.sig === sig && t.sid === sid && t.at === mine.at && t.by === me
  /** The record's outcome, written over a fresh copy. */
  const settle = async (ok: boolean, why: string): Promise<void> => {
    const mine = entry
    if (!mine) return
    mine.ok = ok
    await oneAtATime(() =>
      patchStore<AutoUpdate[]>($, 'mm.autoupdates', [], list => {
        const e = list.find(t => isMine(t, mine))
        if (!e) return false
        e.ok = ok
        if (!ok) e.reason = `${e.reason}; not sent: ${short(why, 160)}`
      }),
    ).catch(() => {})
  }
  const claimOf = async (): Promise<string | undefined> => (await storeGet<Record<string, UpdateClaim>>($, 'mm.updating', {}))[key]?.owner
  try {
    if ((await claimOf()) !== me) return
    if (!(await autoStartOn($)) || (await pausedHere($))) return
    if (sid === (await knownSelf($))) return
    const now = await $.clock.now()
    // checked again, now that the claim has held
    const tries = await autoUpdatesOf($)
    // (0.7.99) its keys past the caps that no update has used meanwhile (`capExemptKeys`)
    const usedNow = await storeGet<Record<string, number>>($, 'mm.capExempt', {})
    const free = exempt.filter(k => !exemptUsed(k, usedNow, tries))
    if (triedHere(tries, pid, sig, sid) || capOf(countedUpdates(tries, await storeGet<Record<string, UpdateClaim>>($, 'mm.updating', {}), now, key), now, from, free.length > 0)) return
    const links = await storeGet<Record<string, string>>($, 'mm.links', {})
    if (links[pid] !== sid || ownerOf(sid, links) !== pid) return
    const found = await lookup($, sid)
    if (found === 'gone' || found === 'unknown' || found.isArchived) return
    // ⛔ (review of PR #15, F5) the person used the thread in the last AUTO_IDLE_MS: not now. Nothing is on record, so
    // the next sync tries again.
    const active = found.lastActivityAt ? Date.parse(found.lastActivityAt) : NaN
    if (Number.isFinite(active) && now - active < AUTO_IDLE_MS) return
    // ⛔ (0.7.64, Traders Hub 2026-11-18) nor while the thread is in the middle of a turn (`running`): the app holds a message
    // to a busy thread and delivers it when the turn ends. An update sent at 6:08 PM to the client's thread, busy then, was
    // delivered at 7:14 PM, a minute after the client's new thread had taken the link, and the old thread ran a turn on it.
    // Nothing is on record, so the next sync tries again, and finds the link where it is by then.
    if (found.running) return
    let read: Feed
    try {
      read = await fetchFeed($)
    } catch {
      return
    }
    const cur = routedLists(read, now, routedNow).queue.find(i => i.projectId === pid)
    if (!cur || !autoUpdatable(cur, now) || signatureOf(cur) !== signature) return
    // ⛔ (0.7.101, the speed pass) tasks and tickets alone (`quietNews`) go only into a thread used within WARM_MS, whose prompt
    // cache still holds: into a colder one they cost a rewrite of its whole context. Nothing is on record, so each sync asks again:
    // it goes once the person has used the thread (past AUTO_IDLE_MS, before WARM_MS), or at once when something more comes for the
    // client. A new pin of tasks alone waits too: the pin, its name and its notification (0.7.71) already tell the person, and its
    // key past the caps (`capExemptKeys`) stays unused until the update goes. The follow-up asking for prep goes as before.
    if (!prep && quietNews(cur) && Number.isFinite(active) && now - active >= WARM_MS) return
    const was = seenOf(await storeGet<Record<string, FirstSeen>>($, 'mm.firstSeen', {}), pid, signature)
    // (0.7.76) still due as the feed has it now: a package whose build began meanwhile waits for it (`updatePace`)
    const given = (await storeGet<Record<string, Sent>>($, 'mm.sent', {}))[pid]
    if (!autoUpdateDue(was, now, updatePace(cur, given, sid, await knowsBuilding($, now)))) return
    if (!(await stillTheClients($, pid, { sid, title: found.title ?? '', suggested: false }, sid, links, read, { live: new Map([[sid, found]]) }))) return
    // (0.7.14) the follow-up that asks for prep goes only while it is still due: the drafts did not come meanwhile
    if (prep ? !prepDue(given, sid, cur, now, was) : (given && given.sid === sid && hasWaiting(given.sig, cur)) || sentHere.get(`${pid}\n${sid}`) === signature) return
    // (0.7.14) mail with no package while Lane-2 may still build the drafts: the words say they follow (`draftsComing`)
    const wait = draftsComing(cur, now, was)
    // one message to a client at a time: a press sending to it now has it
    if (sending.has(pid)) return
    // ((0.5.23 to 0.7.5: an old linked thread updated instead of a new one said so first; (0.7.6) every row says Update)
    const news = prep ? 'its reply drafts did not come: it is asked to build them' : `something new for the client: ${short(waitingText(cur), 120)}${wait ? ' (the drafts follow)' : ''}`
    const made: AutoUpdate = { at: now, pid, client, sig, sid, by: me, ok: null, reason: news, from }
    // ⛔ (F1) recorded over the store's fresh list, the caps asked again there: a list that is full refuses it
    let full: string | null = null
    /** (0.5.13) The hour's or the day's cap refused it: its line is written once per client per hour (`capNotice`). */
    let atCap = false as boolean
    /** (0.7.99) The keys past the caps this update uses (`capExemptKeys`): on its record, then in `mm.capExempt`. */
    let past: string[] = []
    await oneAtATime(() =>
      patchStore<AutoUpdate[]>($, 'mm.autoupdates', [], list => {
        if (triedHere(list, pid, sig, sid)) {
          full = 'it is on record already'
          return false
        }
        // ⛔ (0.7.99) asked again over the store's fresh list: a key another update has used since lets nothing past
        past = free.filter(k => !exemptUsed(k, {}, list))
        const counted = countedUpdates(list, {}, now)
        const at = capOf(counted, now, from, past.length > 0)
        if (at) {
          atCap = at !== 'sync'
          full = at === 'sync' ? `${AUTO_UPDATES_PER_SYNC} updated from this sync already` : `this computer updated ${AUTO_UPDATES_PER_HOUR} threads in the last hour or ${AUTO_UPDATES_PER_DAY} in the last day`
          return false
        }
        // (0.7.99) the update carries its keys, used whatever becomes of it; past a cap that held, its record and line say why
        if (past.length) {
          made.exempt = [...past]
          if (capOf(counted, now, from) !== null) made.reason = `${made.reason}; past the hour's and the day's caps: ${exemptWords(past)}`
        }
        list.push({ ...made })
        list.splice(0, list.length, ...list.filter(t => t && now - Number(t.at) <= DAY_MS).slice(-200))
      }),
    )
    if (full) {
      if (atCap) await capNotice($, pid, `not updated ${client} (${pid}) sig ${sig} in ${sid}: ${full}`)
      else if (full !== 'it is on record already') await logAuto($, `not updated ${client} (${pid}) sig ${sig} in ${sid}: ${full}`)
      return
    }
    if (past.length) await useExempt($, past, now).catch(err => noteFailure($, 'auto update: the keys past the caps', err))
    entry = made
    // ⛔ (F2) read again right before the send: the record is still there (no other write took it), the client's
    // link is still this thread and the thread no other client's, and the claim is still this session's
    const moved = !(await autoUpdatesOf($)).some(t => isMine(t, made))
      ? 'its record was not kept'
      : await (async () => {
          const now2 = await storeGet<Record<string, string>>($, 'mm.links', {})
          if (now2[pid] !== sid || ownerOf(sid, now2) !== pid) return 'the thread\'s link changed meanwhile'
          return (await claimOf()) !== me ? 'another thread has it' : null
        })()
    if (moved) {
      await settle(false, moved)
      await logAuto($, `not updated ${client} (${pid}) sig ${sig} in ${sid}: ${moved}`)
      return
    }
    let why: string | null
    // ⛔ (0.7.44, Rob 2026-11-10: "If needed, the threads can detach themselves") a thread the app showed as a child just now
    // (`found`, its answer by id) detaches itself first; ⛔ (0.7.108) never one the person placed under its parent
    const child = isChildThread(found) && !(await placedByPerson($, sid))
    try {
      // ⛔ (0.5.11, Opus 10-15) the words for a send no person pressed for: the package is never taken (`auto`)
      // (0.7.14) a long thread is also asked to put up a card for a fresh one (`freshNote`)
      const fresh = await freshNote($, sid, found, cur)
      // (0.7.14) the follow-up that asks for prep is case 6 sent by itself, with no "New since" line: nothing new came
      // (0.7.155) (a prep goes into the thread the client has: what a build run needs is on its band, and `buildKickoff` is for a new one)
      const { buildRun: _run, ...plainCur }: QueueItem = cur
      const text = prep ? kickoffText(plainCur, { auto: true }) : kickoffText(cur, { update: true, auto: true, wait })
      const body = fresh ? `${text}\n\n${fresh}` : text
      // (0.7.44) the step is the update's second paragraph. Nothing it is on record by changes: what it carried is `signature`,
      // the item's, as before.
      const r = await sendInto($, cur.client, pid, false, sid, child ? withTopLevelStep(body) : body, true)
      why = r === null ? null : typeof r === 'object' ? 'a message to this client was already going out' : r
    } catch (err) {
      why = errorText(err)
    }
    await settle(why === null, why ?? '')
    await logAuto($, `${why === null ? 'updated' : 'not updated'} ${client} (${pid}) sig ${sig} in ${sid}: ${made.reason}${why === null ? '' : `; ${short(why, 160)}`}`)
    if (why !== null) return
    const at = await $.clock.now()
    sentHere.set(`${pid}\n${sid}`, signature)
    // (F3) a thread asked to build the client's package: the package that then appears is its own work. (0.7.14) One told
    // its drafts follow (`wait`) was not: Lane-2's package is a second update, and with none it is asked later (`prepDue`)
    const has: Sent = { sid, sig: signature, at, ...(asksForPrep(cur) ? (wait ? { wait: true as const } : { prep: true as const }) : {}) }
    try {
      await putSent($, pid, has)
      // (0.7.160) the internal queue it carried is given to that thread (departments.ts)
      await noteSalesGiven(cur, sid, deptDeps($, sid, at).patch)
    } catch (err) {
      await noteFailure($, 'auto update: what the thread now has', err)
    }
    // (0.7.6) the client's marker, first in what went, on record for the thread: it stays the client's own (`markUpdated`)
    await markUpdated($, pid, sid, at).catch(err => noteFailure($, 'auto update: the marker', err))
    // (0.7.44) asked to detach itself: the housekeeping note is not sent to it as well (`topLevelPass`)
    if (child) await noteDetachAsked($, sid, at).catch(err => noteFailure($, 'auto update: the top-level ask', err))
    settleLater($, `${sid}#auto`, async () => {
      if (!(await storeGet<Record<string, Sent>>($, 'mm.sent', {}))[pid]) await putSent($, pid, has)
    })
    await bandNote($, `Updated ${client}'s thread.`, `updated\n${key}`)
    // ⛔ (0.7.19) a session behind a later bridge that has run here runs no sync of its own accord: the sync after the update
    // is asked of the lease's holder (`askSync`: a request in the store, read at its next tick)
    if (behindBy(await instanceId($))) await askSync($).catch(err => noteFailure($, 'auto update: the sync after it', err))
    else await refreshList($).catch(err => noteFailure($, 'auto update: the sync after it', err))
  } catch (err) {
    await noteFailure($, 'auto update', err)
    if (entry?.ok === null) await settle(false, errorText(err))
  } finally {
    await patchStore<Record<string, UpdateClaim>>($, 'mm.updating', {}, fresh => {
      if (fresh[key]?.owner !== me) return false
      delete fresh[key]
    }).catch(() => {})
  }
}

// ---------------------------------------------------------------- (0.7.44) client threads are top-level threads

/**
 * (0.7.44, Rob 2026-11-10: "If needed, the threads can detach themselves") Whether the bridge's freshest view of a thread says it
 * is a child (`isChildThread`): the app's answer by id when that is what the pass holds; a list row that says so is asked about
 * by id just before (`lookup`, within APP_WAIT_MS). No view, or no answer: not a child. (0.7.108) One the person placed under
 * its parent (`placedByPerson`): not asked, so answered as not a child.
 */
async function childNow($: EngineInterface, view: AppThread | undefined): Promise<boolean> {
  if (!view || !isChildThread(view)) return false
  // ⛔ (0.7.108) one the person placed under its parent stays there: not asked
  if (await placedByPerson($, view.sessionId)) return false
  if (view.byId) return true
  const found = await lookup($, view.sessionId)
  return typeof found === 'object' && isChildThread(found)
}

// ---------------------------------------------------------------- (0.7.108) a thread the person placed under a parent stays there

/**
 * ⛔ (0.7.108) The threads on record as placed by the person (`mm.userPlaced`), after looking through the app's transcripts for
 * the refusal (USER_PLACED_SEARCH) when this session has not in PLACED_SEARCH_MS: one `search_session_transcripts` call, within
 * APP_WAIT_MS. So a thread refused before this version, or in a session on an older bridge, is on record from then on. Called
 * only where a thread is about to be asked to detach itself, never on a sync with nobody to ask. No answer, or an error: what
 * is on record, as before. Never throws.
 */
async function userPlacedNow($: EngineInterface): Promise<Readonly<Record<string, number>>> {
  try {
    const id = await instanceId($)
    const now = await $.clock.now()
    const last = placedSearched.get(id)
    if (last === undefined || now - last >= PLACED_SEARCH_MS) {
      placedSearched.set(id, now)
      const found = await desktopOnly(() => mcpJsonWithin($, 'ccd_session_mgmt', 'search_session_transcripts', { query: USER_PLACED_SEARCH, limit: PLACED_SEARCH_LIMIT }), null)
      await noteUserPlaced($, userPlacedHits(found), now).catch(err => noteFailure($, 'top level: the placed threads', err))
    }
    const placed = await storeGet<Record<string, number>>($, 'mm.userPlaced', {})
    return placed && typeof placed === 'object' && !Array.isArray(placed) ? placed : {}
  } catch {
    return {}
  }
}

/** (0.7.108) Whether the person placed this thread under its parent (`userPlacedNow`): never asked to detach itself then. */
async function placedByPerson($: EngineInterface, sid: string): Promise<boolean> {
  return Object.hasOwn(await userPlacedNow($), sid)
}

/**
 * ⛔ (0.7.44, Rob 2026-11-10: "The bridge should probably know when it pins a client thread to make sure it's top level. It can
 * automatically do that every time." Then: "It connects to a thread.") After each sync this thread makes (and the updates it
 * chose from it), the housekeeping note (DETACH_SELF_NOTE) goes to:
 *   (6) a client thread the bridge links (the client's link) or pins (a pin record naming the client, the pin on now) that the
 *       pass's view of the app shows as a child (`isChildThread`): one linked or pinned before this version as well;
 *   (7) a child of a client thread pinned now (the app's list says that thread started it: `startedBy`) that is not that client's
 *       own work: linked to another client, or on another project (`mm.current`: another client's, or the internal-ops project),
 *       or with neither, finished by its app record (`recordLooksFinished`). One linked to, or on, the pinned thread's own client
 *       stays under it, and so does one that is not finished.
 * ⛔ The guards of an update by itself: in the desktop app, auto on and not paused, a time-tracking hook that counts the turn as
 * automatic, never this thread, never a thread the pass could not see; an update claimed or going out for its client carries the
 * step itself (`autoUpdate`), so no note then. Just before each, the app is asked for the thread by id (`lookup`): open here (not
 * archived, not another profile's), not a scheduled run (nor one on record, `mm.scheduled`), a parent named and `detached`
 * false (one the app shows at top level is not asked about again in this session: `topLevelNow`), and not used in the last
 * AUTO_IDLE_MS; no answer, nothing. ⛔ Once per thread (`mm.detachAsked`, written over a fresh copy before the send, so two
 * threads never both ask), and again only after DETACH_AGAIN_MS while the app still shows it a child. At most
 * TOP_LEVEL_PER_SYNC in a sync. Each is logged. ⛔ Nothing else is written: no link, pin, name or record of what the thread has
 * (`mm.sent`), and the note has no [mm-link] marker, so no bridge reads it as a kickoff or an update.
 */
async function topLevelPass($: EngineInterface, pass: Pass): Promise<void> {
  if (!pass.listed || pass.stored) return
  if ((await $.env.get('CLAUDE_CODE_ENTRYPOINT')) !== 'claude-desktop') return
  if (!(await autoStartOn($)) || (await pausedHere($))) return
  const me = await knownSelf($)
  if (!me) return
  const now = await $.clock.now()
  if (!(await hookCountsAuto($, now)).ok) return
  const id = await instanceId($)
  const top = topLevelNow.get(id) ?? new Set<string>()
  topLevelNow.set(id, top)
  const links = await storeGet<Record<string, string>>($, 'mm.links', {})
  const pins = await storeGet<Record<string, Pin>>($, 'mm.pins', {})
  const asked = await storeGet<Record<string, number>>($, 'mm.detachAsked', {})
  // ⛔ (0.7.108) the threads the person placed under their parent, as on record now: never asked (the app's transcripts are
  // looked through only once there is someone to ask, below)
  const placedBefore = await storeGet<Record<string, number>>($, 'mm.userPlaced', {})
  const runs = await storeGet<Record<string, number>>($, 'mm.scheduled', {})
  const listed = listedIn(pass.last)
  const names = new Map(listed.map(i => [i.projectId, cleanName(i.client)] as const))
  const nameOf = (pid: string | undefined, sid: string): string => (pid ? names.get(pid) : undefined) || cleanName(pins[sid]?.client) || pid || 'no client'
  /** The internal-ops project, as the last sync's list flags it, or the known ones. */
  const internalIds = new Set([...INTERNAL_PROJECTS, ...listed.filter(i => i.internal === true).map(i => i.projectId)])
  type Ask = { sid: string; pid?: string | undefined; client: string; line: string }
  const asks: Ask[] = []
  const chosen = new Set<string>()
  const may = (sid: string): boolean =>
    THREAD_ID.test(sid) && sid !== me && !chosen.has(sid) && !top.has(sid) && !pass.unseen.has(sid) && !Object.hasOwn(runs, sid) && !Object.hasOwn(placedBefore, sid) && mayAskDetach(asked, sid, now)
  // (6) the client threads it links (its link of the client) or pins (a pin record naming the client, the pin on now)
  const ofClients = new Map<string, { pid: string; linked: boolean }>()
  for (const [pid, sid] of Object.entries(links)) if (ownerOf(sid, links) === pid) ofClients.set(sid, { pid, linked: true })
  for (const [sid, p] of Object.entries(pins)) {
    if (ofClients.has(sid) || !p || !isUuid(p.projectId) || ownerOf(sid, links) !== undefined) continue
    ofClients.set(sid, { pid: p.projectId, linked: false })
  }
  for (const [sid, { pid, linked }] of ofClients) {
    const s = pass.live.get(sid)
    if (!s || s.isArchived || s.scheduled || !isChildThread(s) || (!linked && !s.pinned) || !may(sid)) continue
    // (0.7.177) an old thread of a client whose thread a server of theirs holds is asked nothing
    if (!internalIds.has(pid) && storedRec(pass.last, pid)?.server?.how === 'here') continue
    chosen.add(sid)
    const client = nameOf(pid, sid)
    asks.push({ sid, pid, client, line: `top level: asked ${sid} (${client}) to detach itself (${s.pinned ? 'pinned' : 'linked'})` })
  }
  // (7) the children under a pinned client thread that are not that client's own work
  const all = await currents($)
  const records = recordReader($, now, me)
  /** (0.7.90) This thread archives finished children (`archivePass`), and what it asked the app to archive. */
  const archives = pass.live.get(me)?.permissionMode === 'bypassPermissions'
  const archivedOf = archives ? await storeGet<Record<string, Archived>>($, 'mm.archived', {}) : {}
  for (const [parent, { pid }] of ofClients) {
    const p = pass.live.get(parent)
    if (!p || !p.pinned || p.isArchived) continue
    for (const c of pass.live.values()) {
      const sid = c.sessionId
      if (c.startedBy !== parent || c.isArchived || c.scheduled || !may(sid)) continue
      const other = ownerOf(sid, links)
      const cur = Object.hasOwn(all, sid) ? all[sid] : undefined
      const on = cur && typeof cur === 'object' && isUuid(cur.pid) ? cur.pid : undefined
      let why: string | undefined
      if (other !== undefined && other !== pid) why = 'linked to another client'
      else if (on !== undefined && on !== pid) why = internalIds.has(on) ? 'on the internal-ops project' : "on another client's project"
      // ⛔ (0.7.90) a finished one in a thread that archives (bypass permissions) is the archive pass's, unless the app refused it
      else if (other === undefined && on === undefined && !(archives && archivedOf[sid]?.ok !== false) && (await records.read(sid))?.finished === true) why = 'finished'
      if (!why) continue
      chosen.add(sid)
      asks.push({ sid, pid: other, client: nameOf(other, sid), line: `top level: asked ${sid} to leave pinned ${parent} (${nameOf(pid, parent)}): ${why}` })
    }
  }
  if (!asks.length) return
  // ⛔ (0.7.108) and as the app's transcripts show it (a refusal from before this version): none of those is asked either
  const placed = await userPlacedNow($)
  const claims = await storeGet<Record<string, UpdateClaim>>($, 'mm.updating', {})
  /** An update claimed or going out for this client: it carries the step itself where the thread needs it. */
  const updating = (pid: string | undefined): boolean => Boolean(pid) && (sending.has(pid as string) || Object.entries(claims).some(([k, c]) => k.startsWith(`${pid}\n`) && Number(c?.until) > now))
  // ⛔ (0.7.136, Rob 2026-12-15) each note starts a turn in its thread: no more than this computer has room for now (`roomNow`); the
  // rest are asked at a later sync (nothing is on record for them)
  const most = Math.min(TOP_LEVEL_PER_SYNC, (await roomNow($, now, { claims })).room)
  let sent = 0
  for (const a of asks) {
    if (sent >= most) break
    if (updating(a.pid) || Object.hasOwn(placed, a.sid)) continue
    // the app, just before: open here, no scheduled run, a child still, and not in use now
    const found = await lookup($, a.sid)
    if (typeof found !== 'object' || found.isArchived || found.scheduled) continue
    if (typeof found.parentSessionId !== 'string' || found.detached !== false) {
      if (found.detached === true || !found.parentSessionId) top.add(a.sid)
      continue
    }
    const active = found.lastActivityAt ? Date.parse(found.lastActivityAt) : NaN
    if (Number.isFinite(active) && now - active < AUTO_IDLE_MS) continue
    // ⛔ on record first, over a fresh copy: two threads never both ask it, and a failed ask waits as an answered one does
    let mine = false
    await patchStore<Record<string, number>>($, 'mm.detachAsked', {}, fresh => {
      if (!mayAskDetach(fresh, a.sid, now)) return false
      delete fresh[a.sid]
      fresh[a.sid] = now
      capped(fresh)
      mine = true
    })
    if (!mine) continue
    sent++
    let why: string | null
    try {
      const r = await sendInto($, a.client, a.pid ?? `top-level:${a.sid}`, false, a.sid, DETACH_SELF_NOTE, true)
      why = r === null ? null : typeof r === 'object' ? 'a message to it was already going out' : r
    } catch (err) {
      why = errorText(err)
    }
    await logAuto($, why === null ? a.line : `${a.line}; not sent: ${short(why, 160)}`)
  }
}

// ---------------------------------------------------------------- (0.7.90) finished children of a pinned thread are archived

/**
 * ⛔ (0.7.90, Rob 2026-11-27: "You should unpin your subthreads or archive them when they're finished to clear up clutter." And:
 * "and to focus me on the threads that actually need help, this should be how the bridge handles any pinned parent threads
 * children") After each sync this thread makes: every open thread under a pinned thread (its children, theirs, ARCHIVE_DEPTH
 * down) that is FINISHED is archived through the app (`archive_session`). Archiving can be undone (the app's Archived list,
 * `unarchive_session`); nothing is ever deleted.
 *
 * Finished, all of these: the app's own record of it says its last turn completed with nothing left (`recordLooksFinished`: not
 * blocked, not review_ready, nothing it needs from the person, no prompt of the person's after it); every pull request its record
 * and the app's list name is merged or closed (or it has none); it has been quiet ARCHIVE_IDLE_MS; and each open thread under it
 * is finished too.
 *
 * ⛔ Left alone, whatever else holds: one that is working now (`isRunning`); one with an open pull request; one pinned in its own
 * right, or with a pin record of the bridge's; one that waits on the person (`mm waiting`) or only on a scheduled run (`mm waiting
 * scheduled`: the pin rules decide); a client's linked thread (the top-level pass asks it to detach instead); a scheduled task's
 * run; this thread and every thread above it (the app archives the side sessions that share a thread's folder with it, which
 * could be this one); a thread under it that is not finished; one the person brought back from the archive; one with no record
 * this sync could read; one the person brought on screen in the last ARCHIVE_IDLE_MS (its record's `lastFocusedAt`: in bypass
 * permissions the app archives a thread that is on screen). When in doubt it is left: a thread wrongly archived hides work, a
 * leftover one only adds clutter.
 *
 * ⛔ Only in a thread whose permission mode is bypass permissions: in every other the app asks the person before each archive, and
 * the bridge never adds a question. Elsewhere nothing is asked and nothing is written, and the top-level pass's note stays.
 * Just before each, the app is asked for the thread by id (`lookup`): open, under the same thread, not moved to top level, not
 * pinned, not running, quiet. On record first (`mm.archived`, over a fresh copy: two threads never both ask), then archived. At
 * most ARCHIVE_PER_SYNC a sync. A refusal is logged once and asked again after ARCHIVE_AGAIN_MS. Nothing else is written: no
 * link, pin, name or message.
 */
async function archivePass($: EngineInterface, pass: Pass): Promise<void> {
  if (!pass.listed || pass.stored) return
  if ((await $.env.get('CLAUDE_CODE_ENTRYPOINT')) !== 'claude-desktop') return
  if (await pausedHere($)) return
  const me = await knownSelf($)
  const self = me ? pass.live.get(me) : undefined
  if (!me || !self || self.permissionMode !== 'bypassPermissions') return
  const now = await $.clock.now()
  const id = await instanceId($)
  if (now - (archiveListedAt.get(id) ?? -Infinity) < ARCHIVE_EVERY_MS) return
  archiveListedAt.set(id, now)
  const raw = await desktopOnly(() => mcpJsonWithin($, 'ccd_session_mgmt', 'list_sessions', { limit: ARCHIVE_LIST }), null)
  if (!Array.isArray(raw) || raw.length >= ARCHIVE_LIST) return
  const open = new Map<string, AppThread>([[me, self]])
  /** Threads the app says are starting: as working ones, left alone. */
  const starting = new Set<string>()
  for (const r of raw) {
    const t = asThread(r)
    if (!t || t.sessionId === me) continue
    open.set(t.sessionId, t)
    if ((r as { starting?: unknown }).starting === true) starting.add(t.sessionId)
  }
  const parentOf = (t: AppThread | undefined): string | undefined => t?.parentSessionId ?? t?.startedBy
  /** Each thread's open children, as the list says (the app names no parent for a side session moved to top level). */
  const kids = new Map<string, string[]>()
  for (const t of open.values()) {
    const p = parentOf(t)
    if (p && t.detached !== true && p !== t.sessionId) kids.set(p, [...(kids.get(p) ?? []), t.sessionId])
  }
  // this thread and every thread above it
  const above = new Set<string>([me])
  for (let p = parentOf(self), i = 0; p && i < 20 && !above.has(p); i++) {
    above.add(p)
    p = parentOf(open.get(p))
  }
  // the threads under a pinned thread, each with the pinned thread it is under (the nearest)
  const pinned = [...open.values()].filter(t => t.pinned && !t.scheduled).map(t => t.sessionId)
  const under = new Map<string, string>()
  let level = pinned.map(p => [p, p] as const)
  for (let d = 0; d < ARCHIVE_DEPTH && level.length; d++) {
    const below: Array<readonly [string, string]> = []
    for (const [sid, top] of level) {
      for (const k of kids.get(sid) ?? []) {
        if (under.has(k) || pinned.includes(k)) continue
        under.set(k, top)
        below.push([k, top])
      }
    }
    level = below
  }
  if (!under.size) return
  const links = await storeGet<Record<string, string>>($, 'mm.links', {})
  const pins = await storeGet<Record<string, Pin>>($, 'mm.pins', {})
  const runs = await storeGet<Record<string, number>>($, 'mm.scheduled', {})
  const declared = declaredOf(await storeGet<unknown>($, 'mm.waiting', {}))
  const runWaits = runWaitsOf(await storeGet<unknown>($, 'mm.runwait', {}))
  const archived = await storeGet<Record<string, Archived>>($, 'mm.archived', {})
  const judged = notFinishedBy.get(id) ?? new Map<string, number>()
  notFinishedBy.set(id, judged)
  if (judged.size > 2_000) judged.clear()
  const records = recordReader($, now, me)
  const quiet = (t: { lastActivityAt?: string }): boolean => {
    const at = Date.parse(t.lastActivityAt ?? '')
    return Number.isFinite(at) && now - at >= ARCHIVE_IDLE_MS
  }
  /** Why a thread is left as it is, by what the list and the bridge's own records say; undefined: its record decides. */
  const leftFor = (sid: string): string | undefined => {
    const t = open.get(sid)
    if (!t) return 'not open here'
    if (above.has(sid)) return 'this thread or one above it'
    if (t.pinned) return 'pinned'
    if (t.asks) return 'an open box'
    if (t.running || starting.has(sid)) return 'working'
    if (t.scheduled || Object.hasOwn(runs, sid)) return 'a scheduled run'
    if (t.prOpen) return 'an open pull request'
    if (ownerOf(sid, links) !== undefined) return "a client's linked thread"
    if (Object.hasOwn(pins, sid)) return 'a pin record'
    if (Object.hasOwn(declared, sid)) return 'waiting on you'
    // (0.7.115) the Queued state
    if (Object.hasOwn(runWaits, sid)) return 'queued'
    const a = Object.hasOwn(archived, sid) ? archived[sid] : undefined
    if (a && typeof a === 'object' && a.ok !== false) return a.ok === true ? 'brought back from the archive' : 'asked before, no answer'
    if (a && typeof a === 'object' && now - Number(a.at) < ARCHIVE_AGAIN_MS) return 'refused lately'
    if (!quiet(t)) return 'in use lately'
    return undefined
  }
  /**
   * Why a thread is not finished, or undefined when it is: memoised, so a thread under two checks is read once. `path`: the threads
   * above it in this check (a thread that is its own ancestor, which the app should never answer, is not finished).
   */
  const memo = new Map<string, Promise<string | undefined>>()
  const notDone = (sid: string, path: ReadonlySet<string>): Promise<string | undefined> => {
    if (path.has(sid)) return Promise.resolve('a loop of threads')
    const had = memo.get(sid)
    if (had) return had
    const work = (async (): Promise<string | undefined> => {
      const left = leftFor(sid)
      if (left) return left
      if (path.size > ARCHIVE_DEPTH) return 'too far down to check'
      const m = await records.hereAt(sid)
      if (m !== undefined && judged.get(sid) === m) return 'not finished'
      const rec = await records.read(sid)
      if (!rec || rec.archived) return 'no record read'
      if (rec.openPr) return 'an open pull request'
      // the app archives a thread on screen in bypass permissions: one the person brought up lately may be open there now
      if (rec.focused !== undefined && now - rec.focused < ARCHIVE_IDLE_MS) return 'on screen lately'
      if (!rec.finished) {
        if (m !== undefined) judged.set(sid, m)
        return 'not finished'
      }
      for (const k of kids.get(sid) ?? []) {
        const why = await notDone(k, new Set([...path, sid]))
        if (why) return `a thread under it (${k}): ${why}`
      }
      judged.delete(sid)
      return undefined
    })()
    memo.set(sid, work)
    return work
  }
  let done = 0
  for (const [sid, top] of under) {
    if (done >= ARCHIVE_PER_SYNC) break
    if (await notDone(sid, new Set())) continue
    // the app, just before: open here, under the same thread, still nested, not pinned, not running, quiet
    const found = await lookup($, sid)
    if (typeof found !== 'object' || found.isArchived || found.scheduled || found.pinned || found.running || found.prOpen) continue
    if (found.detached === true || parentOf(found) !== parentOf(open.get(sid)) || !quiet(found)) continue
    // ⛔ on record first, over a fresh copy: two threads never both ask
    let mine = false
    await patchStore<Record<string, Archived>>($, 'mm.archived', {}, fresh => {
      const was = Object.hasOwn(fresh, sid) ? fresh[sid] : undefined
      if (was && typeof was === 'object' && (was.ok !== false || now - Number(was.at) < ARCHIVE_AGAIN_MS)) return false
      delete fresh[sid]
      fresh[sid] = { at: now, parent: top, ok: null }
      capped(fresh, ARCHIVED_MAX)
      mine = true
    }).catch(err => noteFailure($, 'the record of archives', err))
    if (!mine) continue
    done++
    const what = `${sid} under pinned ${top}`
    const finished = records.said(sid)?.mergedPr ? 'finished, its pull request merged or closed' : 'finished'
    // whenever the app answers, in time or not, its answer goes on record
    const answered = mcpJson($, 'ccd_session_mgmt', 'archive_session', { session_id: sid, reason: ARCHIVE_REASON }).then(
      () => ({ ok: true as const }),
      (err: unknown) => ({ ok: false as const, why: short(errorText(err).replace(/^ccd_session_mgmt\.archive_session:\s*/, ''), 160) }),
    )
    const settled = answered.then(a =>
      patchStore<Record<string, Archived>>($, 'mm.archived', {}, fresh => {
        const was = Object.hasOwn(fresh, sid) ? fresh[sid] : undefined
        if (!was || typeof was !== 'object' || was.at !== now) return false
        fresh[sid] = { at: now, parent: top, ok: a.ok, ...(a.ok ? {} : { why: a.why }) }
      }).catch(err => noteFailure($, 'the record of archives', err)),
    )
    const r = await within($, answered)
    if (!r.ok) {
      await logAuto($, `archive: asked to archive ${what} (${finished}); no answer from the app yet`)
      continue
    }
    await settled
    await logAuto($, r.value.ok ? `archive: archived ${what}: ${finished}` : `archive: ${what} not archived: ${r.value.why}`)
  }
}

/**
 * A chip the app made, on record. A chip shows in the thread that minted it only, and only that thread can
 * withdraw it, so the record says which (R5). It supersedes THIS thread's own earlier chips for the client:
 * every running thread keeps its own copy (R5), so another thread's is never touched.
 * ⛔ The chip's record FIRST, then the rest, each on its own: a write the engine refuses is noted where the
 * bridge's errors go and written again by the check 1 to 3 seconds later (review of 79cbc596, F2). The chip
 * is there either way; with no record its thread links like one started by hand.
 * ⛔ This session remembers the chip (`mintedHere`) ONLY while its record is not written: once the record is
 * there, it alone says whether the chip is still waiting (re-review of a446f5ab, M1).
 */
async function recordChip($: EngineInterface, m: MintSpec, answer: string): Promise<void> {
  const { it, me, now, signature } = m
  const minted = `${it.projectId}\n${me}\n${signature}`
  const taskId = taskIdIn(answer)
  const had = (await storeGet<Record<string, string>>($, 'mm.links', {}).catch(() => ({}) as Record<string, string>))[it.projectId]
  const chip: Chip = {
    projectId: it.projectId, signature, taskId, threadId: me, at: now, prompt: m.prompt,
    ...(had ? { had } : {}), ...(m.auto ? { auto: true as const, gen: CHIP_GEN } : {}), ...(m.need !== 'start' ? { need: m.need } : {}),
    ...(m.place ? { place: m.place } : {}),
  }
  const key = chipKey(chip)
  // this thread's own earlier chips for the client are superseded, in this session's own record too
  for (const [k, c] of ownChips) if (c.threadId === me && c.projectId === it.projectId) ownChips.set(k, { ...c, superseded: true })
  ownChips.set(key, chip)
  const record = () =>
    patchChips($, now, chips => {
      for (const c of chips) if (c.projectId === it.projectId && c.threadId === me) c.superseded = true
      return [...chips, chip]
    })
  const step = async (what: string, write: () => Promise<unknown>): Promise<void> => {
    try {
      await write()
    } catch (err) {
      await noteFailure($, `start: ${what}`, err)
    }
  }
  let recorded = false
  await step('the chip record', async () => {
    await record()
    recorded = true
  })
  if (!recorded) mintedHere.add(minted)
  // The person asked for this client: a pin they took off its thread may come back. (A chip the thread minted
  // by itself is nobody's act.)
  if (!m.auto) await step('the pin coming back', () => pinAgain($, had))
  // Fix round 1, F4: ALWAYS checked again 1 to 3 seconds later (a dozen threads that mint together can take
  // each other's writes away): this thread's records missing then are written back, all in one write.
  scheduleOwnCheck($, me)
}

/**
 * Fix round 1, F4: 1 to 3 seconds on (spread by the thread's id and the round), this thread's own chip records
 * the store lost are written back, as this session knows them, in ONE write (a thread's chips never race each
 * other); and when it wrote any, it looks again on a later round, up to five, until none is missing. Not a
 * record this thread withdrew (it is no longer its own), and not one whose client has since moved to another
 * thread (the tick withdraws that one). A spent record is never missing: spending marks it superseded.
 * (0.7.72) The same write takes off a record of a chip this thread withdrew that came back, and puts back a superseded mark of
 * this thread's that was taken off; it runs after every withdrawal too. Until 0.7.71 such a record stayed until this thread's
 * next pass, read as a live card by every other thread.
 */
function scheduleOwnCheck($: EngineInterface, me: string, round = 0): void {
  if (!me || (round === 0 && ownCheck.has(me))) return
  ownCheck.add(me)
  const check = async (): Promise<void> => {
    ownCheck.delete(me)
    const now = await $.clock.now()
    const links = await storeGet<Record<string, string>>($, 'mm.links', {})
    const chips = await chipsOf($, now)
    const own = [...ownChips.values()].filter(c => c.threadId === me)
    for (const c of own) if (chips.some(s => sameChip(s, c))) mintedHere.delete(`${c.projectId}\n${me}\n${c.signature}`)
    const lost = own.filter(c => !chips.some(s => sameChip(s, c)) && (links[c.projectId] === undefined || links[c.projectId] === c.had))
    // (0.7.72) and the other way: a record of a chip this thread withdrew that a write of another thread's brought back (it
    // read the record before the withdrawal and wrote after it), and a superseded mark of this thread's that such a write took off
    const back = (f: Chip): boolean => f.threadId === me && withdrawnHere.has(chipKey(f))
    const unmarked = (f: Chip): boolean => f.threadId === me && !f.superseded && ownChips.get(chipKey(f))?.superseded === true
    if (!lost.length && !chips.some(f => back(f) || unmarked(f))) return
    try {
      await patchChips($, now, fresh => {
        const add = lost.filter(c => !fresh.some(f => sameChip(f, c)))
        const kept = fresh.filter(f => !back(f))
        const marks = kept.filter(unmarked)
        for (const f of marks) f.superseded = true
        return add.length || marks.length || kept.length !== fresh.length ? [...kept, ...add] : false
      })
    } catch (err) {
      await noteFailure($, 'start: the chip record, again', err)
    }
    if (round < 4) scheduleOwnCheck($, me, round + 1)
  }
  try {
    $.clock.after(settleMs(round ? `${me}#${round}` : me), () => void check().catch(() => ownCheck.delete(me)))
  } catch {
    ownCheck.delete(me)
  }
}

/**
 * Start thread where the app gives this session spawn_task and no start_session (the app before 10-14): the client's
 * chip in this thread (`startCard`), whose prompt is the kickoff, and the person clicks Start on it. `typed` is the
 * person's own /mm start <client>: it always mints. The chip on record for this thread may be one the person
 * dismissed, which the bridge cannot see; the new one supersedes it. R10: the press has already said it is making the
 * chip (`press`); the app is given APP_WAIT_MS to answer. (0.5.25) Where the app gives start_session, a Start press
 * puts the person's words in the prompt box instead (`fillStart`): no card (0.5.7 to 0.5.24) and no thread started
 * from here (0.5.7 to 0.5.23).
 */
async function startThread($: EngineInterface, it: QueueItem, pass: Pass, typed: boolean): Promise<string> {
  const now = await $.clock.now()
  const me = await selfId($)
  // A client that already has a thread: the new one is asked to look at how the old one ended (handoverText).
  const kickoff = async (): Promise<string> => startKickoff(it, await replaced($, it, pass), now)
  const made = await startCard($, it, me, now, kickoff, typed)
  if (made.made === 'here') return `A chip for ${it.client} is already here: click Start on it.`
  if (made.made === 'no') {
    // (0.5.25) the app gives no spawn_task any more (`sawTools` has it now): the person's words instead
    if (made.why === 'no-tool') return fillStart($, startWords(cleanName(it.client)), false)
    return made.why === 'no-answer' ? NO_ANSWER(it.client) : `Could not create the chip: ${short(made.text)}`
  }
  const ready = `A chip for ${it.client} is ready here: click Start on it.`
  if (!made.moved) return ready
  // its thread's name: as the pass saw it, as the chip was minted with, else as the app says it now
  const from = made.moved
  let title = cleanTitle(pass.live.get(from.threadId)?.title ?? '') || from.place || ''
  if (!title) {
    const found = await lookup($, from.threadId)
    title = typeof found === 'object' ? cleanTitle(found.title ?? '') : ''
  }
  return `${ready} The one in "${title || 'another thread'}" is withdrawn.`
}

/**
 * The client's chip (`mintChip`, spawn_task) in this thread, for the person's press. The kickoff is asked for only
 * once the guard below lets the chip be made.
 * ⛔ One chip per client in a thread. The button, with a chip for this client carrying this already in this
 *    thread (or one on its way): nothing is minted, unless `typed` (the person's own /mm start, which always mints).
 */
async function startCard($: EngineInterface, it: QueueItem, me: string, now: number, kickoff: () => Promise<string>, typed: boolean): Promise<StartCard> {
  const signature = signatureOf(it)
  const before = await chipsOf($, now)
  const minted = `${it.projectId}\n${me}\n${signature}`
  // (F4) this session's own chip the store lost counts as here; one the store holds is judged as the store has it
  const ownLive = [...ownChips.values()].some(c => c.threadId === me && c.projectId === it.projectId && !c.superseded && c.signature === signature && !before.some(s => sameChip(s, c)))
  if (!typed && me && (before.some(c => c.projectId === it.projectId && !c.superseded && c.threadId === me && c.signature === signature) || ownLive || mintedHere.has(minted) || minting.has(minted))) {
    return { made: 'here' }
  }
  const prompt = await kickoff()
  // (0.5.6, Rob 10-14: "Start in the thread that I click it on") the client's chip in another thread, moved here
  const elsewhere = before.filter(c => c.projectId === it.projectId && !c.superseded && c.threadId !== me)
  const made = await mintChip($, { it, signature, need: 'start', auto: false, title: startTitle(it), tldr: startTldr(it, now), prompt, me, now })
  if (!made.made) return made.why === 'no-answer' ? { made: 'no', why: 'no-answer', text: `the app did not answer in ${APP_WAIT_MS / 1000} seconds` } : { made: 'no', why: made.why, text: made.text }
  // (0.5.6) where it is, as the band and the other threads' rows name it: asked for after the answer, never before it
  void placeChip($, me, it.projectId, now).catch(() => {})
  if (!elsewhere.length) return { made: 'new' }
  // Only once the one here is made: the other is superseded, and the thread it is in withdraws it on its next
  // chips pass (a chip can be withdrawn only by the thread that minted it).
  await patchChips($, now, fresh => {
    for (const f of fresh) if (elsewhere.some(c => sameChip(c, f))) f.superseded = true
    return fresh
  }).catch(err => noteFailure($, 'start: the chip moved here', err))
  return { made: 'new', moved: elsewhere.at(-1) }
}

/**
 * (0.5.25) Start, for the person: their words in the prompt box where the app gives start_session (`fillStart`), the
 * client's chip where it gives only spawn_task (`startThread`).
 */
async function startFor($: EngineInterface, it: QueueItem, pass: Pass, typed: boolean): Promise<string> {
  // ⛔ (0.7.177) its thread is on the person's server: no second one, typed or pressed
  const there = pass.last.recs[it.projectId]?.server
  if (there?.how === 'here') return onServerWords(there, it.client)
  const start = (await sessionTools($)).start
  // ⛔ (0.7.55) on a shared login: a kickoff only into the current member's work folder, a card only from a thread in it
  const refused = await sharedStartRefusal($, !start)
  if (refused) return refused
  // (0.7.143) routed to the server: its words say so, and kickoffs opens it there
  if (start) {
    const route = await routeNow($, it, await $.clock.now())
    return fillStart($, route.where === 'server' && route.host ? `${startWords(cleanName(it.client))} on ${route.host.label}` : startWords(cleanName(it.client)), false)
  }
  return startThread($, it, pass, typed)
}

/**
 * (0.5.25) The mm tool's `kickoffs` (the person's /mm kickoffs too): for each thread to start, the arguments
 * of start_session that start it as the bridge would have (its title, the kickoff with the client's [mm-link] marker
 * first, the background, the client-thread folder). With no name: every client on the Needs-you list that needs a new
 * thread (`needingThreads`), soonest due first, START_ALL_MAX at most, in the words that never take the package
 * (`startAllKickoff`, as Start all had them). With a name: that client, as a row's Start had it (`startKickoff`, with the
 * hand-over from its old thread). Each client handed out is claimed for STARTING_MS (`mm.starting`), so that an ask in
 * another thread meanwhile does not start it twice, and kept on record (`handOut`), so that the thread that opens with
 * it takes the client from the thread it had. ⛔ It starts nothing and sends nothing: the model starts each thread
 * with start_session, which the app allows only on a turn the person typed.
 * (0.7.10, 10-28) A client handed out in the last KICKOFF_PENDING_MS whose new thread has not linked yet is pending, in
 * this thread too: held back and named as such, so that "call kickoffs again" never starts it a second time. A client
 * whose own thread is archived (`archived`) is never handed out: its own thread is brought back instead (`restore`).
 * The folder is the member's client-thread folder (`clientFolder`), never the shell folder of the thread that asks.
 * (0.7.11) With no name, also each client whose thread is in another Claude profile and that has none of its own here,
 * off the list too when that thread is pinned there (`awayOffList`), its kickoff naming the old thread and its transcript
 * (`awayHandoverText`, `carryKickoff`), held back while pending like any other. A quiet client (`dormant`: nothing from
 * it in ACTIVE_WINDOW_MS, nothing due for the person) is never handed out without being named.
 * ⛔ (0.7.20, measured 2026-11-04 16:48 UTC: it handed out Swift Process Solutions and Walden Law, though each had an open
 * thread here with the bridge's name for it, past the app's 60 most recent; Rob: "Yes, fix it") A client it would hand out
 * that has no thread here (no link, or one in another profile) is first looked for here: it runs a sync (`deep`) that links
 * such a client to its thread here by the bridge's rule (`relink`, `namedBeyond`), and hands out only the clients still
 * missing a thread after it. A client the sync linked so is named in the answer as already having its thread here, never
 * handed out. A named client whose link is a thread open here is handed out as before (a long thread being replaced).
 */
async function kickoffs($: EngineInterface, argIn: string): Promise<string> {
  if (!(await sessionTools($)).start) return 'This thread has no start_session (the desktop app\'s Code tab has it), so no thread can be started from here.'
  // (0.7.143) "<client> on mm-hel1": the person asked for the server (the Start button's words when the route is there); it still
  // opens there only when the server has room (`routeFor`)
  const onServer = /\s+on\s+mm-hel1\b.*$/i
  const askedServer = onServer.test(argIn)
  const arg = argIn.replace(onServer, '').trim()
  const me = await selfId($)
  const now = await $.clock.now()
  let last = await syncedList($, 'kickoffs')
  const one = Boolean(arg) && arg.toLowerCase() !== 'all'
  let links = await storeGet<Record<string, string>>($, 'mm.links', {})
  /**
   * (0.7.11) One client to hand out: its item when a list has it, and, when its link is a thread of another Claude profile
   * and it has no thread of its own here, that thread (`stillAway`): the kickoff says where it is and what to read first.
   */
  type Want = { pid: string; client: string; it?: QueueItem; away?: AwayClient }
  type Held = { pending: string[]; restore: string[]; here: string[]; carded: string[] }
  // ⛔ (0.7.119) a client whose switch card is up since the switch into this profile: never handed out again (12-03 switch fix 5)
  const carded = await cardedSince($, now)
  /** The clients to hand out, and those held back, by `last` and `links` as they are now; or the answer, for a name that fits none or several. */
  const choose = async (): Promise<{ want: Want[]; held: Held } | string> => {
    const pending = await pendingKickoffs($, links, now)
    const awayNow = stillAway(last, links)
    const awayFor = (pid: string): AwayClient | undefined => awayNow.find(a => a.projectId === pid)
    const held: Held = { pending: [], restore: [], here: [], carded: [] }
    if (one) {
      const listed = listedIn(last)
      // (0.7.11) and a client on no list whose pinned thread is in another Claude profile
      const unlisted = awayNow.filter(a => a.listed === 'none' && !listed.some(i => i.projectId === a.projectId)).map(a => ({ projectId: a.projectId, projectName: a.client, client: a.client }))
      const found = clientsNamed(arg, listed)
      const foundAway = found.length ? [] : clientsNamed(arg, unlisted)
      if (found.length > 1) return severalClients(arg, found)
      if (foundAway.length > 1) return severalClients(arg, foundAway)
      const it = found[0]
      const other = foundAway[0]
      if (!it && !other) return noClient(arg)
      const w: Want = it ? { pid: it.projectId, client: cleanName(it.client), it, away: awayFor(it.projectId) } : { pid: other?.projectId ?? '', client: other?.client ?? '', away: awayFor(other?.projectId ?? '') }
      // ⛔ (0.7.177) its thread is on the person's server: where, and nothing is handed out
      const there = storedRec(last, w.pid)?.server
      if (there?.how === 'here') return onServerWords(there, w.client)
      if (storedRec(last, w.pid)?.archived) held.restore.push(w.client)
      else if (pending.has(w.pid)) held.pending.push(w.client)
      else if (carded.has(w.pid.toLowerCase())) held.carded.push(w.client)
      return { want: held.restore.length || held.pending.length || held.carded.length ? [] : [w], held }
    }
    const all: Want[] = [
      ...needingThreads(last, links, now).map(it => ({ pid: it.projectId, client: cleanName(it.client), it, away: awayFor(it.projectId) })),
      // (0.7.11) then the clients off the list whose thread is in another Claude profile, with none of their own here
      ...awayOffList(last, links).map(a => ({ pid: a.projectId, client: a.client, it: listedIn(last).find(i => i.projectId === a.projectId), away: a })),
    ]
    for (const w of all) {
      if (pending.has(w.pid)) held.pending.push(w.client)
      else if (carded.has(w.pid.toLowerCase())) held.carded.push(w.client)
    }
    return { want: all.filter(w => !pending.has(w.pid) && !carded.has(w.pid.toLowerCase())), held }
  }
  let chosen = await choose()
  if (typeof chosen === 'string') return chosen
  // ⛔ (0.7.20) a client with no thread here is first looked for here, by a sync that links its thread here if it has one
  const missing = chosen.want.filter(w => links[w.pid] === undefined || w.away !== undefined || storedRec(last, w.pid)?.away === true)
  if (missing.length) {
    const had = new Map(missing.map(w => [w.pid, links[w.pid]] as const))
    try {
      last = (await reconcile($, await recentFeed($), undefined, { deep: true })).last
      links = await storeGet<Record<string, string>>($, 'mm.links', {})
      const again = await choose()
      if (typeof again === 'string') return again
      chosen = again
      for (const w of missing) {
        const sid = links[w.pid]
        const rec = storedRec(last, w.pid)
        if (sid === undefined || sid === had.get(w.pid) || rec?.away === true) continue
        chosen.held.here.push(`${w.client} ("${cleanTitle(rec?.target?.title) || sid}")`)
        chosen.want = chosen.want.filter(x => x.pid !== w.pid)
      }
    } catch (err) {
      // no feed or no app now: the clients are handed out by the list as stored, as before 0.7.20
      await noteFailure($, 'kickoffs: the sync before handing out', err)
    }
  }
  const { want, held } = chosen
  const pass: Pass = { last, live: new Map(), pairs: {}, listed: true, unseen: new Set(), stored: true }
  // ⛔ (0.7.55) on a shared login, only in a work folder of the current member's, or nothing at all
  const folder = await pickFolder($)
  if (folder.shared && !folder.dir && want.length) return folder.member === '' ? SHARED_NOT_SYNCED : SHARED_NO_FOLDER
  const cwd = folder.dir
  const kicks: Kickoff[] = []
  const skipped: Array<{ client: string; why: string }> = []
  /** (0.7.177) What the sync knows of a thread on the person's server for a client handed out all the same: said in its prompt and the answer. */
  const alsoThere: string[] = []
  // ⛔ (0.7.136, Rob 2026-12-15: "We need to be very careful about how many threads we're running in parallel so their machines don't
  // crash") no more new threads than this computer has room for now (`roomNow`, the app's list read now: this is the person's own
  // turn), START_ALL_MAX at most. The rest wait, soonest due first, as they always did past START_ALL_MAX: nothing is claimed or
  // recorded for them, so the next "kickoffs" hands them out
  const room = want.length ? await roomNow($, now, { fresh: true }) : null
  const limit = room ? Math.min(START_ALL_MAX, room.room) : START_ALL_MAX
  let reached = 0
  for (const w of want) {
    if (kicks.length >= limit) break
    reached++
    const { it, away, client } = w
    if (!it && !away) continue
    const signature = it ? signatureOf(it) : `away ${away?.sid ?? ''}`
    const sig = sigHash(signature)
    if (!(await claimStart($, w.pid, `${w.pid}\n${sig}`, me, now))) {
      skipped.push({ client, why: 'another thread is starting it now' })
      continue
    }
    let prompt: string
    if (it) {
      const replaces = await replaced($, it, pass)
      const body = one ? startKickoff(it, replaces, now) : startAllKickoff(it, replaces, now)
      // (0.7.11) its last thread is in another Claude profile: which one, and the end of its transcript to read first
      const handover = away ? awayHandoverText(it.projectName, away) : ''
      prompt = handover ? `${body}\n\n${handover}` : body
    } else prompt = carryKickoff(w.pid, client, away as AwayClient)
    const elsewhere = storedRec(last, w.pid)?.server
    if (elsewhere) {
      const line = onServerWords(elsewhere, client)
      prompt = `${prompt}\n\n${line}`
      alsoThere.push(line)
    }
    // ⛔ (0.7.44, Rob 2026-11-10: "we always want it to be parent threads") the new thread detaches itself first: the step is its
    // prompt's second paragraph, in the record too, so the thread that opens with this prompt is known by it (`handedFor`)
    prompt = withPlaybooks(withTopLevelStep(prompt), w.pid)
    const title = it ? startTitle(it) : chipTitle(`${client}: from the other profile`)
    // ⛔ (0.7.143) where it opens: this computer, or the server by the routing rule (`routeNow`; asked for, it still needs room there)
    const route = await routeNow($, askedServer ? { ...(it ?? ({} as QueueItem)), buildOnly: true } : it, now, room ?? undefined)
    // ⛔ (0.7.148) its thread ran on the server, started there from here (room.ts `ranOnServer`): it opens there again, after a switch too
    const kept = route.where === 'server' && route.host ? route.host : (await keptOnServer($, away?.sid ?? links[w.pid]))
    const there = kept ? { target: 'ssh', host: kept.name } : {}
    await handOut($, { projectId: w.pid, signature, prompt, threadId: me ?? '', at: now }).catch(err => noteFailure($, 'kickoffs: the record', err))
    kicks.push({ client, args: { initiation: 'user_asked', title, prompt, context: 'fresh', background: START_BACKGROUND, use_worktree: false, wake_when_done: false, ...(cwd ? { cwd } : {}), ...there } })
    await logAuto($, `kickoff for ${client} (${w.pid}) sig ${sig}: handed to Claude${one ? '' : ', missing threads'}${away ? `, its thread ${away.sid} is in another Claude profile` : ''}${cwd ? `, in ${cwd}` : ''}${kept ? `, on ${kept.name} (${route.where === 'server' ? route.why : 'its thread ran there'})` : askedServer ? `, here: ${route.why}` : ''}`)
  }
  const full = room && limit < START_ALL_MAX && want.length - reached > 0 ? { cap: room.cap, busy: room.working.length, starting: roomBusy(room) - room.working.length, why: room.founder ? founderWhy(room.held) : capWhy(room.held) } : undefined
  if (full) await logAuto($, `kickoffs held at this computer's cap: ${full.busy} working and ${full.starting + kicks.length} starting of ${full.cap} at once (${full.why}); ${want.length - reached} wait`)
  // (0.7.184) the person's new client threads open on their server, and this one, which they asked for by name, opens here
  const only = one && kicks.length === 1 && kicks[0]?.args.target === undefined ? want[0] : undefined
  const asked = only?.it && leftToServer(last, only.it, now) ? [HERE_BECAUSE_ASKED] : []
  return [kickoffsAnswer(kicks, skipped, want.length - reached, held, full), ...alsoThere, ...asked].join('\n\n')
}

// ---------------------------------------------------------------- (0.5.12) Start all

/**
 * (0.5.25) Start missing threads (the band's, the pane's) and /mm start all: the words that ask Claude to start every
 * missing thread, put in the prompt box (`fillStart`), when any client needs one. From the stored sync, read again
 * when it is stale.
 */
async function startAllWords($: EngineInterface): Promise<string> {
  if (!(await sessionTools($)).start) return 'Start all needs the app\'s start_session, which this thread does not have: press Start thread on each row.'
  const now = await $.clock.now()
  const last = await syncedList($, 'start all')
  // ⛔ (0.7.55) on a shared login, nothing put in the box that kickoffs would refuse
  const refused = await sharedStartRefusal($, false)
  if (refused) return refused
  const links = await storeGet<Record<string, string>>($, 'mm.links', {})
  // (0.7.11) or a client off the list whose thread is in another Claude profile, with none of its own here
  if (!needingThreads(last, links, now).length && !awayOffList(last, links).length) return 'No client needs a new thread now.'
  return fillStart($, START_ALL_WORDS, true)
}

/** (0.5.12) The Start all button, in the band or the pane: the person's press. (0.5.25) Its words in the prompt box; the list is brought up to date after. */
async function pressStartAll($: EngineInterface): Promise<void> {
  let said: string
  try {
    said = await startAllWords($)
  } catch (err) {
    said = errorText(err)
  }
  try {
    await say($, said)
    await refreshBand($)
  } catch {
    // the thread went away while the press was in flight
  }
  try {
    await refreshList($)
  } catch (err) {
    await refreshFailed($, `start all: ${errorText(err)}`)
  }
}

/**
 * R5: this thread's own chips, on its tick (and, R10, at the start of its next turn when the app did not
 * answer one outside a turn): the ones no longer wanted withdrawn, then the missing ones minted. Only from a
 * sync on record that is fresh and did not fail: a stale list neither mints nor withdraws for a need.
 * ⛔ Mints nothing while the bridge is paused, in a thread that does not know its own id, or (R10) while a mint
 * the app did not answer, or refused, is less than MINT_PAUSE_MS old.
 */
async function chipsTick($: EngineInterface, atTurn = false, left?: boolean): Promise<void> {
  const me = await knownSelf($)
  if (!me || (await pausedHere($))) return
  const now = await $.clock.now()
  // ⛔ (0.7.155, Rob 2026-12-22: "nothing should be served to profiles or devices not currently in use") a thread of the profile the person
  // left, or on a computer of theirs they are not on, starts nothing and keeps no card up
  const stale = left ?? (await staleProfile($))
  const needs = stale ? [] : await storedNeeds($, now, false)
  if (!stale) await dropAskCards($, me)
  if (needs?.length && (await inUseElsewhere($, owOf($, now), await typedAt($)))) {
    await noteStartWhy($, needs.filter(n => n.kind === 'nothread').map(n => n.it.projectId), 'not_in_use', now)
    needs.length = 0
  }
  await withdrawChips($, needs)
  // (0.7.72) the claims to this thread's cards, renewed, and those it no longer uses given up
  await keepClaims($, me, now).catch(err => noteFailure($, 'card claims', err))
  const id = await instanceId($)
  if (!needs || (!atTurn && now < (mintPause.get(id)?.until ?? 0))) return
  const chips = await ownChipsWritten($, me, now)
  const tools = await sessionTools($)
  const cardOf = (n: Need): Chip | undefined => [...ownChips.values(), ...chips].find(c => c.threadId === me && c.projectId === n.it.projectId && sameNeed(c, n))
  const minted = (n: Need): boolean => {
    const key = `${n.it.projectId}\n${me}\n${n.signature}`
    return minting.has(key) || mintedHere.has(key) || Boolean(cardOf(n))
  }
  // (0.5.7) where the app gives only start_session, a client's kickoff run in its own thread has no chip: the pane's
  // Update does it there (`storedNeeds` holds none). (0.7.34) A client with no thread gets its card.
  // (0.7.184) nor is a claim made each tick for a client already left to the person's server (`heldNow`)
  const toServer = await heldNow($, needs, now)
  const todo = tools.spawn || tools.start ? needs.filter(n => !minted(n) && !(n.kind === 'nothread' && toServer.has(n.it.projectId))) : []
  const cardIds = todo.filter(n => n.kind === 'nothread').map(n => n.it.projectId)
  // (0.7.72) from the claim until the card's record: `keepClaims` gives none of these claims up meanwhile
  for (const p of cardIds) claimingHere.set(`${me}\n${p}`, now)
  try {
    // ⛔ (0.7.72) a no-thread client's card only under this thread's own claim (`claimCards`), checked again 1 to 3 seconds on
    const granted = await claimCards($, me, cardIds, now)
    /** (C3) this thread's own name, as the band gives it, asked for once and only when a no-thread client's chip is to be minted here */
    let place: string | undefined
    // (0.7.141) the bridge's own starts this tick (`autoStart`), at most AUTO_STARTS_PER_TICK
    let startedNow = 0
    /** Puts this need's chip or card up: false when the app did not take it, and then this tick puts up no more. */
    const putUp = async (n: Need): Promise<boolean> => {
      if (n.place === undefined && place === undefined) place = await ownPlace($)
      const made = await mintChip($, withCardLine({ ...n, auto: true, me, now, place: n.place ?? place }, now))
      if (made.made) return true
      // a card the app refused frees its claim at once; one it has not answered yet keeps it (`minting`), as its answer may still come
      if (n.kind === 'nothread' && made.why !== 'no-answer') await dropClaims($, me, [n.it.projectId]).catch(() => {})
      mintPause.set(id, { until: now + MINT_PAUSE_MS, atTurn: made.why === 'no-answer' })
      await noteFailure($, 'auto chip', made.why === 'no-answer' ? `the app did not answer in ${APP_WAIT_MS / 1000} s` : made.text)
      return false
    }
    for (const n of todo) {
      if (n.kind === 'nothread' && !granted.has(n.it.projectId)) continue
      // ⛔ (0.7.141) a no-thread client's thread is started by the bridge first; whenever none was started, its card goes up as before
      if (n.kind === 'nothread') {
        if (startedNow >= AUTO_STARTS_PER_TICK) continue
        const how = await autoStart($, n, me, now, tools)
        if (how === 'started') startedNow++
        if (how !== 'card') continue
      }
      if (!(await putUp(n))) return
    }
    // ⛔ (0.7.153) then the no-thread clients whose card this thread already has up: once the bridge can start one itself (room is free
    // again, the person's computers are known, a pause ran out), its card is taken back and its thread started. Only under this thread's own
    // claim, and only when the app says the card was taken back (`takeCardBack`); a start that still fails puts the card up again.
    for (const n of needs) {
      if (startedNow >= AUTO_STARTS_PER_TICK) break
      const p = n.it.projectId
      const c = n.kind === 'nothread' ? cardOf(n) : undefined
      if (!c || !isCard(c) || c.stays || cardIds.includes(p)) continue
      const ready = await startReady($, n, now, tools).catch(async err => {
        await noteFailure($, 'auto start', err).catch(() => {})
        return 'card' as const
      })
      if (typeof ready === 'string') continue
      cardIds.push(p)
      claimingHere.set(`${me}\n${p}`, now)
      if (!(await claimCards($, me, [p], now)).has(p) || !(await takeCardBack($, me, c))) continue
      await logAuto($, `room for ${cleanName(n.it.client)} (${p}) now: its Start card is taken back and its thread started instead`)
      const how = await autoStart($, n, me, now, tools)
      if (how === 'started') startedNow++
      else if (how === 'card' && !(await putUp(n))) return
    }
  } finally {
    // a claim this tick made and did not use (the loop stopped) is given up on the next tick
    for (const p of cardIds) claimingHere.delete(`${me}\n${p}`)
    // the claims this tick wrote are read again once every write of this moment has landed (`scheduleClaimCheck`)
    if (cardIds.length) scheduleClaimCheck($, me)
  }
}

/**
 * ⛔ (0.7.72) THE ONE GATE before a thread puts up a no-thread client's Start card by itself: its claim to the client
 * (`mm.cardClaims`), written where it read none live, right before the card. Answers the clients it claimed. Read again 1 to 3
 * seconds on (`scheduleClaimCheck`): a thread whose card's claim then names another thread withdraws its card.
 *
 * Why a claim, checked after the write (a dozen threads that ticked at once each kept a card for the same client: seeds 6, 29,
 * 31, 35, 50, 56, 71 and 91 of concurrency.test.ts's 0.7.34 test failed in 0.7.69, and 28 and 34 still did after eight rounds):
 * - Not one holder worked out from the other records: every record it would be worked out from (`mm.seen`'s running
 *   threads, `mm.chips`' cards) is a map a dozen threads write over each other (`patchStore`), so two threads can read
 *   different copies in the same second and each find itself the holder. `noThreadHolder` still says who tries; the
 *   claim says who keeps it, and once it is held it names the holder there too.
 * - Not a check of the cards alone after they are up: that reads the same racing records, and a withdrawn record that
 *   another thread's write brings back reads as a live card (`scheduleOwnCheck` now takes those off).
 * - Not a wait before the card: a thread alone puts its card up in its first tick, and the band and the rest of the
 *   tick wait for nothing.
 * A claim is safe without a compare-and-set: a thread writes one only where it read none live, right after that read,
 * and a write for another client carries the claims as its thread read them a moment before. So a thread that reads a
 * live claim of another's never puts a card up, whatever `mm.chips` lacks or holds. Only threads that claim the same
 * client in the same moment both put one up, and once the writes of that moment have landed, well within the 1 to 3
 * seconds, every one of them reads the same name: the others withdraw theirs then. A live claim is never taken; its
 * holder renews it while the card is up and gives it up when it withdraws the card (`keepClaims`, `dropClaims`); one
 * whose thread stopped runs out (CLAIM_MS). A claim the store lost costs a card at most a check: its holder writes it
 * again, and the check after that decides.
 */
async function claimCards($: EngineInterface, me: string, projectIds: readonly string[], now: number): Promise<Set<string>> {
  const asked = new Set<string>()
  if (!projectIds.length) return asked
  try {
    await patchStore<CardClaims>($, CLAIMS_KEY, {}, claims => {
      for (const p of projectIds) {
        if (claimedBy(claims[p], me, now)) continue
        claims[p] = { sid: me, at: claims[p]?.sid === me ? claims[p].at : now, until: now + CLAIM_MS }
        asked.add(p)
      }
      return asked.size ? (pruneClaims(claims, now), true) : false
    })
  } catch (err) {
    // a claim the store refused: no card this tick
    await noteFailure($, 'card claims', err)
    asked.clear()
  }
  return asked
}

/**
 * (0.7.72) 1 to 3 seconds after this thread claimed a client (spread by its id and the round), once every write of that moment
 * has landed: the claims are read again (`keepClaims`, which writes again one the store lost), and a card of this thread's
 * whose claim names another thread is withdrawn (`withdrawNow`). When it wrote a claim again, it looks once more on a later
 * round, up to five.
 */
function scheduleClaimCheck($: EngineInterface, me: string, round = 0): void {
  if (!me || (round === 0 && claimCheck.has(me))) return
  claimCheck.add(me)
  const check = async (): Promise<void> => {
    claimCheck.delete(me)
    const now = await $.clock.now()
    const kept = await keepClaims($, me, now)
    if (kept.elsewhere) await withdrawChips($, null, true)
    if (kept.claimed && round < 4) scheduleClaimCheck($, me, round + 1)
  }
  try {
    $.clock.after(settleMs(`${me}#claim#${round}`), () => void check().catch(() => claimCheck.delete(me)))
  } catch {
    claimCheck.delete(me)
  }
}

/**
 * (0.5.3, Rob 10-14: "how long it takes for that chip to close in the other threads... anything we can do to speed
 * up") Every CHIPS_PASS_MS, this thread withdraws its own chips that are no longer wanted, from what is stored:
 * no feed call, and nothing minted. Minting and the feed stay on the minute's tick.
 */
async function chipsPass($: EngineInterface): Promise<void> {
  try {
    if ((await $.env.get('CLAUDE_CODE_ENTRYPOINT')) !== 'claude-desktop') return
    // (0.5.4) a band and a list drawn from an older sync than the store holds: drawn again from it
    await catchUp($)
    const me = await knownSelf($)
    if (!me || (await pausedHere($))) return
    const now = await $.clock.now()
    const chips = await chipsOf($, now)
    // ⛔ (0.7.101, the speed pass, 2026-12-03) Every `$.store.get` reads and parses the whole store file (1.8 MB on Rob's Mac), and
    // this pass runs every 15 seconds in every open thread: 31 threads there read the store about 190 times a minute each. A thread
    // withdraws only the chips it minted (`withdrawNow`), so one with none of its own on record or in memory skips the dozen reads
    // of what it should hold (`storedNeeds`), as `withdrawNow` would have returned at once.
    const own = chips.some(c => c.threadId === me) || [...ownChips.values()].some(c => c.threadId === me)
    if (own) await withdrawChips($, await storedNeeds($, now), true)
    // (0.5.4, C2/C3) the band says where each client's chip is: drawn again from the store, as chips come and go. (0.7.101) Only
    // when they came or went since this thread's last pass, or it withdrew its own: anything else the band shows is drawn again by
    // the minute's tick, and by `catchUp` above for a newer sync.
    const seen = JSON.stringify(chips)
    if (own || chipsSeen.get(me) !== seen) {
      chipsSeen.set(me, seen)
      await refreshBand($)
    }
    await drawTeam($)
    await drawStats($)
    await drawBrowser($)
  } catch {
    // the minute's tick withdraws it
  }
}

/**
 * (0.5.3) The person wrote in the thread linked to a client while a chip for a new thread to replace that thread
 * was waiting (R3, R8; Rob 10-14: sixteen copies of one client's stayed while he went on in its thread): the
 * claim is recorded (`mm.claimedHere`), every thread's chips pass withdraws its own copy, and none is minted again
 * until something newer comes for the client or its link moves (`claimHolds`). This thread withdraws its own now.
 * (0.5.4) The fresh-thread chip is this thread's own now (C1); a `Do it here` chip is never claimed this way.
 * ⛔ The person's own prompt only (PERSON_ORIGINS), never a marker kickoff, and only in a thread that knows its id.
 */
async function claimInPlace($: EngineInterface, text: string, origin: string | undefined): Promise<void> {
  if (!origin || !PERSON_ORIGINS.has(origin) || MARKER.test(promptOf(text).prompt)) return
  const me = await knownSelf($)
  if (!me) return
  const projectId = ownerOf(me, await storeGet<Record<string, string>>($, 'mm.links', {}))
  if (projectId === undefined) return
  const now = await $.clock.now()
  if (!(await chipsOf($, now)).some(c => c.projectId === projectId && !c.superseded && replacesThread(c, me))) return
  const it = listedIn(await storeGet<Last | null>($, 'mm.last', null)).find(i => i.projectId === projectId)
  const newest = { mail: Number(it?.newest?.mail) || 0, pkg: Number(it?.newest?.pkg) || 0, task: Number(it?.newest?.task) || 0 }
  await patchStore<Record<string, ClaimedHere>>($, 'mm.claimedHere', {}, fresh => {
    fresh[projectId] = { sid: me, at: now, newest }
  })
  void chipsPass($)
}

/** After Start: the list is drawn again, so the client's row says where its chip is. Answers what Start said. */
async function started($: EngineInterface, feed: Feed, pass: Pass, said: string): Promise<string> {
  await reconcile($, feed, pass.pairs).catch(() => {})
  return said
}

/**
 * This session withdraws the chips IT minted that are no longer wanted: one a newer chip superseded, one
 * whose client has since been linked to a thread, one whose client no longer needs the person, and (R5) one it
 * minted by itself whose need is gone (`needs`, from a fresh sync; null: not asked). A chip can
 * only be withdrawn from the thread that minted it, so no session touches another's.
 * A withdrawal that fails is tried again on later ticks, DISMISS_TRIES times in all, then forgotten.
 * (0.5.3) Also one for a new thread to replace the client's thread that the person went on in instead, minted
 * before they did (`mm.claimedHere`, while the claim holds).
 * ⛔ From what is stored: no feed call. The one app call is the withdrawal itself.
 * ⛔ One at a time in a thread (the 15-second pass and the minute's tick meet every minute): a chip is withdrawn once.
 */
async function withdrawChips($: EngineInterface, needs: readonly Need[] | null = null, quick = false): Promise<void> {
  const me = await knownSelf($)
  if (!me) return
  const run = (withdrawing.get(me) ?? Promise.resolve()).then(() => withdrawNow($, me, needs, quick))
  const settled = run.catch(() => undefined)
  withdrawing.set(me, settled)
  try {
    await run
  } finally {
    if (withdrawing.get(me) === settled) withdrawing.delete(me)
  }
}

/** `quick`: the 15-second pass, which leaves a withdrawal that already failed to the minute's tick (DISMISS_TRIES ticks in all). */
async function withdrawNow($: EngineInterface, me: string, needs: readonly Need[] | null, quick: boolean): Promise<void> {
  const now = await $.clock.now()
  const chips = await chipsOf($, now)
  // (fix round 1, F4) this thread's own chips the store lost are still this thread's to withdraw
  const mine = [...chips.filter(c => c.threadId === me), ...[...ownChips.values()].filter(c => c.threadId === me && !chips.some(s => sameChip(s, c)))]
  if (!mine.length) return
  const links = await storeGet<Record<string, string>>($, 'mm.links', {})
  // With no sync on record there is no saying who still needs the person: no chip is withdrawn for that.
  const last = await storeGet<Last | null>($, 'mm.last', null)
  const waiting = last && Array.isArray(last.items) ? new Set(listedIn(last).map(i => i.projectId)) : null
  const claims = await storeGet<Record<string, ClaimedHere>>($, 'mm.claimedHere', {})
  // (0.7.72) the claims to no-thread clients' cards: a card of this thread's whose client another thread holds live is withdrawn
  const cards = mine.some(isCard) ? await storeGet<CardClaims>($, CLAIMS_KEY, {}) : {}
  const forget = new Set<Chip>()
  let changed = false
  for (const [k, at] of withdrawnHere) if (now - at > CHIP_KEEP_MS) withdrawnHere.delete(k)
  for (const c of mine) {
    // (0.5.3) a record of a chip this thread already withdrew, written back by another thread's write that met
    // this one's: it goes from the record, with no second call to the app
    if (withdrawnHere.has(chipKey(c))) {
      changed = true
      forget.add(c)
      continue
    }
    const linked = links[c.projectId]
    const movedOn = linked !== undefined && linked !== c.had
    // (R5) a chip the thread minted by itself is wanted only while its need is (from a fresh sync); (0.5.4, C6) and
    // only when this version minted it: 0.5.3's copies go on the first pass that has a fresh sync
    const needed = !c.auto || !needs || (c.gen === CHIP_GEN && needs.some(n => n.it.projectId === c.projectId && n.signature === c.signature && n.need === (c.need ?? 'start')))
    // (0.5.3) a new thread for a client the person went on with in its own thread, minted before they did
    const claim = claims[c.projectId]
    const spent = claimHolds(claim, c.projectId, links, last) && c.at <= claim.at && replacesThread(c, claim.sid)
    // (0.7.72) a card whose client another thread has claimed, live: that thread's card is the client's one (`claimCards`)
    const card = cards[c.projectId]
    const another = isCard(c) && Boolean(card) && typeof card?.sid === 'string' && card.sid !== me && Number(card.until) > now
    if (!c.superseded && !movedOn && needed && !spent && !another && (!waiting || waiting.has(c.projectId))) continue
    if (quick && (c.tries ?? 0) > 0) continue
    changed = true
    // a chip the app gave no id for cannot be withdrawn: it is only forgotten
    let done = !c.taskId
    if (c.taskId) {
      try {
        const r = (await $.mcp.call('ccd_session', 'dismiss_task', { task_id: c.taskId })) as Mcp
        // an answer that it was already started or dismissed is an answer: only an error is a failure
        done = !r.isError
      } catch {
        done = false
      }
    }
    if (done) {
      forget.add(c)
      withdrawnHere.set(chipKey(c), c.at)
    } else if (!ownChips.has(chipKey(c))) {
      // (0.5.7) a chip this session did not mint (an earlier session of this thread's, as from before the app's
      // update of 10-14, whose dismiss_task may not know its id): one try, then it is only forgotten
      forget.add(c)
    } else {
      c.tries = (c.tries ?? 0) + 1
      if (c.tries >= DISMISS_TRIES) forget.add(c)
      const own = ownChips.get(chipKey(c))
      if (own) ownChips.set(chipKey(c), { ...own, tries: c.tries })
    }
  }
  for (const c of forget) ownChips.delete(chipKey(c))
  if (!changed) return
  // over a fresh copy: another thread may have minted or claimed a chip while this one was calling
  await patchChips($, now, fresh =>
    fresh.filter(f => ![...forget].some(c => sameChip(c, f))).map(f => {
      const tried = mine.find(c => sameChip(c, f))
      return tried?.tries ? { ...f, tries: tried.tries } : f
    }),
  )
  // (0.7.72) a write of another thread's that met this one can bring a withdrawn record back: looked at again 1 to 3 seconds on
  scheduleOwnCheck($, me)
  // (0.7.72) the claim to a card withdrawn is given up at once, so the thread that is to hold the client's card can claim it
  // now; not while this thread still has another card up for the client, or is putting one up
  const kept = [...chips.filter(c => c.threadId === me && !forget.has(c)), ...[...ownChips.values()].filter(c => c.threadId === me)]
  const freed = [...new Set([...forget].filter(isCard).map(c => c.projectId))].filter(
    p => !kept.some(c => c.projectId === p && isCard(c) && !c.superseded && !withdrawnHere.has(chipKey(c))) && !claimingHere.has(`${me}\n${p}`) && ![...minting].some(k => k.startsWith(`${p}\n${me}\n`)),
  )
  await dropClaims($, me, freed).catch(() => {})
}

/**
 * Opens a thread in the app: true when the system's opener took the link. On false the caller says where
 * the thread is instead.
 *
 * Why a program is started (checked 2026-10-12, claude-code.d.ts 2.1.293): the plugin API has no other
 * way. A `Link` whose href is not `https:` is drawn as plain text on the desktop surface, so the app's
 * `claude://` link is no anchor there; there is no open-URL call anywhere on `$`; and
 * `ccd_window.open_session_in` takes only this thread, or one this thread started. Rob, 2026-10-12, asked
 * for a button that takes him to the thread.
 *
 * ⛔ ONLY FROM THE PERSON: reached from `showThread` (the Open thread button) and from `updateThread`
 *    after its message went (the Update thread button, a typed /mm update). Never from a timer, a sync,
 *    the band, or Claude's tool.
 * ⛔ ONE COMMAND opens, and nothing else is ever started here but the one question below: the platform's own opener (`open`,
 *    `rundll32 url.dll,FileProtocolHandler`, `xdg-open`) with the link as its last argument, as an argument array.
 *    No shell, and nothing joined into an argument (`openCommand`).
 * ⛔ ONE LINK: the app's own link for that thread, of exactly the shape `claude://claude.ai/epitaxy/<its
 *    id>`, for a thread the app listed and the row showed (`threadLink`). Never a URL from the feed, a
 *    title or a message.
 * A platform that cannot be told, an opener that is not there, one that does not answer in OPEN_WAIT_MS,
 * or one that exits with an error: not opened, and (0.7.80) why (`OpenWhy`).
 *
 * (0.7.80, Shezan, 2026-11-25: on his Ubuntu 24.04 computer, GNOME on X11, every Open thread press said only `Open "<title>"
 * under Pinned.`, and nobody could tell which of these it was) Each failure is told: one line in bridge-notices.log
 * (`noteOpenFailed`), the reason in plain words where the press answers (`openWhyWords`), and the last one in the pin report
 * to OW for a day (`open_failure`, `openFailureFor`). An open that works takes that record back.
 * ⛔ AND ONE QUESTION, on Linux alone, after the opener exited with an error or did not answer: `xdg-mime query default
 *    x-scheme-handler/claude` (HANDLER_QUERY, fixed, read-only, never with the link), which app the system hands
 *    `claude://` links to. Whether Claude Desktop's Linux package registers that scheme could not be checked from a Mac (the
 *    Mac app does: CFBundleURLSchemes `claude`); this asks the computer where it failed. An empty answer means no app is set
 *    to open those links, and the person's one-time step is in the PR that added this (claude-plugins, mm-bridge 0.7.80).
 */
async function openThread($: EngineInterface, thread: AppThread | undefined, what = 'a thread', web?: string): Promise<{ ok: true } | { ok: false; why: OpenWhy }> {
  const platform = platformOf({ OS: await $.env.get('OS'), HOME: await $.env.get('HOME') }) ?? null
  const program = platform ? OPENERS[platform][0] : null
  const fail = async (why: OpenWhy): Promise<{ ok: false; why: OpenWhy }> => {
    await noteOpenFailed($, why, what)
    return { ok: false, why }
  }
  // (0.7.177) `web`: a thread on the person's server, by its own address (`serverLink`'s one form), in their browser
  if (!(web === undefined ? threadLink(thread) : serverLink(web))) return fail({ reason: 'no_link', platform, program: null, code: null, detail: null })
  const argv = web === undefined ? openCommand(thread, platform ?? undefined) : serverOpenCommand(platform ?? undefined, web)
  if (!argv || !platform) return fail({ reason: 'no_platform', platform: null, program: null, code: null, detail: null })
  const started = await $.clock.now()
  let ran: Awaited<ReturnType<EngineInterface['process']['run']>>
  try {
    ran = await $.process.run(argv, { timeoutMs: OPEN_WAIT_MS })
  } catch (err) {
    const { reason, detail } = openRejection(err, (await $.clock.now()) - started, OPEN_WAIT_MS)
    const why: OpenWhy = { reason, platform, program, code: null, detail }
    if (reason === 'timeout' && platform === 'linux' && web === undefined) why.handler = await schemeHandler($)
    return fail(why)
  }
  if (ran.exitCode === 0) {
    await forgetOpenFailed($)
    return { ok: true }
  }
  const why: OpenWhy = { reason: 'exit', platform, program, code: ran.exitCode, detail: detailLine(ran.stderr) ?? detailLine(ran.stdout) }
  if (platform === 'linux' && web === undefined) why.handler = await schemeHandler($)
  return fail(why)
}

/** (0.7.177) The one answer about a client whose thread is on the person's server: where it is, and its address when the report gave one. */
const onServerWords = (mark: ServerMark, client: string): string => `${markLine(mark, cleanName(client))}${mark.link ? ` ${mark.link}` : ''}`

/**
 * (0.7.80) A failed open, told: one line in bridge-notices.log with what was pressed and why, and the record the pin report
 * carries to OW (`mm.openFailed`: when, why, and the opener's own first line; no client, no thread, no link). Never throws.
 */
async function noteOpenFailed($: EngineInterface, why: OpenWhy, what: string): Promise<void> {
  const now = await $.clock.now()
  const facts = [
    `reason=${why.reason}`,
    `platform=${why.platform ?? 'unknown'}`,
    ...(why.program ? [`program=${why.program}`] : []),
    ...(why.code !== null ? [`code=${why.code}`] : []),
    ...(why.handler !== undefined ? [`claude-handler=${why.handler === null ? 'unanswered' : why.handler || 'none'}`] : []),
    ...(why.detail ? [`said=${JSON.stringify(why.detail)}`] : []),
  ].join(' ')
  await logAuto($, `open thread failed: ${what}: ${openWhyWords(why, OPEN_WAIT_MS)} (${facts})`)
  try {
    await $.store.set('mm.openFailed', { at: new Date(now).toISOString(), ...why })
  } catch (err) {
    await noteFailure($, 'open thread: the record for OW', err)
  }
}

/**
 * Update thread: the client's thread gets the kickoff as a message, which starts a model turn there, and
 * is then linked, pinned and named. The app refuses to bring a thread forward unless this thread started
 * it (ccd_window.open_session_in), so the answer says which pinned thread to open.
 *
 * `how` says where it came from. A press carries the thread its row showed (`shown`): it acts on that
 * thread or on none. A typed /mm update never acts on a thread that only looks like the client by its
 * title, and cannot pick up this thread itself (the engine refuses a prompt submitted from a command).
 *
 * ⛔ Nothing is written before the message went: no link, no unlink record forgotten, no stamp.
 * ⛔ Never into a thread linked to another client.
 *
 * A press whose pass is `stored` (S2) answers as soon as the message went and the writes after it are made:
 * the list is brought up to date after that answer (`after`), and where the thread could not be opened, the
 * line the pane keeps then says where it is, by the name that pass gave it. `feed` is the feed the typed
 * command (or a press the stored state could not vouch for) brought the list up to date with; null for a
 * `stored` pass.
 */
async function updateThread($: EngineInterface, feed: Feed | null, it: QueueItem, pass: Pass, how: { typed: true } | { typed: false; shown: string | undefined; again?: true }): Promise<Answer> {
  // With no thread list there is nothing to act on: a thread remembered from an earlier sync may be gone.
  if (!pass.listed) return { said: NO_THREAD_LIST }
  // (0.7.145) pressed or typed: each department part with something new goes now, never held for the hour (departments.ts)
  const flushed = it.projectId === INTERNAL_OPS && partsOf(pass.last).length ? await departmentUpdates(partsOf(pass.last).filter(p => !isSalesOwn(p)), deptDeps($, (await selfId($)) ?? '', await $.clock.now()), true).catch(() => 0) : 0
  // ⛔ (0.7.177) its thread is on the person's server: nothing goes into an old one here
  const there = pass.last.recs[it.projectId]?.server
  if (there?.how === 'here') return { said: onServerWords(there, it.client) }
  const target = pass.last.recs[it.projectId]?.target
  const links = await storeGet<Record<string, string>>($, 'mm.links', {})
  // The same for a client whose linked thread the app's list left out and the app did not answer for.
  const linked = links[it.projectId]
  if ((linked && pass.unseen.has(linked)) || (!how.typed && how.shown && pass.unseen.has(how.shown))) return { said: NO_THREAD_LIST }
  /** The refusal for a thread that is another client's, or null when it is free or this client's. */
  const anothers = async (sid: string): Promise<string | null> => {
    const owner = ownerOf(sid, links)
    if (owner === undefined || owner === it.projectId) return null
    const other = ownerName(owner, listedIn(pass.last), (await storeGet<Record<string, Pin>>($, 'mm.pins', {}))[sid], pass.live.get(sid)?.title)
    // a client whose name this session cannot read anywhere has no name here to give
    return other ? `That thread belongs to ${other}. Use Start thread for ${it.client}.` : THREAD_GONE
  }
  if (how.typed) {
    if (!target) return { said: `No thread for ${it.client} yet: use /mm start ${it.client}.` }
    // (0.7.77) its row in Needs you has no Update: the person links the look-alike from inside it
    if (target.suggested) return { said: `No linked thread for ${it.client} yet. To use "${cleanTitle(target.title)}", open it and type /mm link ${it.client} there; or type /mm start ${it.client}.` }
  } else {
    const refused = how.shown ? await anothers(how.shown) : null
    if (refused) return { said: refused }
    // the list was drawn again by the pass that ran before this
    if (!how.shown || !target || target.sid !== how.shown) return { said: THREAD_GONE }
    // (S2) with no pass before it: the client's link, read now, is no other thread. Moved since the row was
    // drawn, the client's thread is that other one, which the row never showed.
    if (pass.stored && linked !== undefined && linked !== target.sid) return { said: THREAD_GONE }
  }
  const refused = await anothers(target.sid)
  if (refused) return { said: refused }
  // ⛔ (S2, M1) Update is the one press that sends, so it reads the feed ONCE before every send (Opus, 10-13:
  // the review's A1 and A2 sent a kickoff for mail answered since, and with the feed down). `Checking…` is
  // drawn at once. The feed cannot be had: nothing is sent. The client has nothing waiting now: nothing is
  // sent, and the list is drawn again. Otherwise the kickoff, and whether the thread already has it, come from
  // the client as the feed has it NOW (`cur`). The pass after the answer is made over that feed.
  // ⛔ And B3 guards a send, which only that feed can answer: a thread the bridge linked by itself, or one the
  // row offered with no link, is this client's only while the feed's rows for its sessions say so (the
  // Pipeline speed thread, 2026-10-13). A link the person made is never let go by B3. A row's thread with no
  // link is no longer the client's once a newer thread of the client's has taken it (`takenOver`): refused,
  // as in 0.5.0.
  let guard: Feed | null = null
  let cur = it
  if (pass.stored) {
    await say($, CHECKING, false)
    let read: Feed
    try {
      read = await fetchFeed($)
    } catch {
      return { said: `Couldn't reach the list to check ${it.client}. Nothing was sent; try again in a minute.`, after: undefined }
    }
    guard = read
    const lists = routedLists(read, await $.clock.now(), threadsOf(partsOf(pass.last)))
    const fresh = [...lists.queue, ...lists.teammate].find(i => i.projectId === it.projectId)
    if (!fresh) return { said: `${it.client} has nothing waiting now. The list has been refreshed.`, after: async () => void (await reconcile($, read)) }
    cur = fresh
    if (!(await stillTheClients($, it.projectId, target, linked, links, read, pass))) return { said: THREAD_GONE, after: async () => void (await reconcile($, read)) }
  }
  // The thread already has what is waiting now: nothing is sent twice. (Its row draws no Update button;
  // this is the typed command, or a row drawn before another thread's Update went.)
  // ⛔ Asked of what is stored too, and of what this session sent (F2): a second press never sends the same
  // kickoff into the same thread, whatever became of the writes after the first one went. (A press asks of
  // the client as the feed has it now, not of the stored sync's word that the thread was current.)
  const signature = signatureOf(cur)
  const sent = (await storeGet<Record<string, Sent>>($, 'mm.sent', {}))[cur.projectId]
  const has = (sent && sent.sid === target.sid && hasWaiting(sent.sig, cur)) || sentHere.get(`${cur.projectId}\n${target.sid}`) === signature
  // (0.7.80) except from a failed Open thread's offer (`pressAgain`): the person asked for it again, after the thread could not be
  // opened for them. Every other guard above and below still holds.
  const again = !how.typed && how.again === true
  if (!again && ((!pass.stored && pass.last.recs[it.projectId]?.state === 'current') || has)) {
    // (0.7.160) that is asked without the queue: a ticket that names this thread and it was never given goes now
    const own = it.projectId === INTERNAL_OPS ? partsOf(pass.last).filter(p => isSalesOwn(p) && p.sid === target.sid) : []
    if (own.length && (await departmentUpdates(own, deptDeps($, (await selfId($)) ?? '', await $.clock.now()), true).catch(() => 0))) {
      return { said: `${flushed ? `Sent to ${flushed} department thread(s). ` : ''}Sent ${it.client}'s thread the new tickets in its queue.` }
    }
    return { said: `${flushed ? `Sent to ${flushed} department thread(s). ` : ''}${it.client}'s thread already has this. Open "${cleanTitle(pass.live.get(target.sid)?.title ?? target.title)}" under Pinned.` }
  }
  const here = target.sid === (await selfId($))
  // (0.7.77) its row in Needs you has no Update: the thread's right-click menu has it
  if (here && how.typed) return { said: `You are already in ${it.client}'s thread. Right-click in it and choose ${MENU_UPDATE} to pick it up here.` }

  const failed = (why: string): Answer => ({ said: `Could not send to ${it.client}'s thread: ${why}` })
  // ⛔ (0.7.44, Rob 2026-11-10: "If needed, the threads can detach themselves") a thread the app shows as a child detaches itself
  // first (`childNow`: the step is the update's second paragraph). What it is on record by is `signature`, the item's, as before.
  const child = await childNow($, pass.live.get(target.sid))
  const said = kickoffText(cur, { update: true })
  const text = child ? withTopLevelStep(said) : said
  // ⛔ (0.5.11, review of PR #15, F2) The links read again right before the send: the press read them before the feed,
  // and the person may have moved one since. The thread is another client's now, or the client's link is not what the
  // press read (other than linked now to this very thread): nothing is sent.
  const linksNow = await storeGet<Record<string, string>>($, 'mm.links', {})
  const ownerNow = ownerOf(target.sid, linksNow)
  if ((ownerNow !== undefined && ownerNow !== it.projectId) || (linksNow[it.projectId] !== linked && !(linked === undefined && linksNow[it.projectId] === target.sid))) {
    const seen = guard
    return { said: THREAD_GONE, after: seen ? async () => void (await reconcile($, seen)) : undefined }
  }
  try {
    // (here: the client's thread is this one, and the app's send does not take the sending thread, so the
    // kickoff goes in here as the person's own prompt; only a press reaches this)
    const why = await sendInto($, it.client, it.projectId, here, target.sid, text)
    if (why !== null && typeof why === 'object') return { said: why.busy }
    if (why !== null) return failed(why)
  } catch (err) {
    return failed(errorText(err))
  }

  // The message went. Only now: what the thread now has, the unlink record, the link, the claim, the stamp,
  // and the pin and the name.
  // ⛔ What the thread now has FIRST (review of 79cbc596, F2): while that is what would be sent, its row reads
  // Open thread, not Update, and a second press sends nothing. Then each other write on its own: one the
  // engine refuses does not stop the next, is noted where the bridge's errors go, and is written again by the
  // check 1 to 3 seconds later. None of it holds back the answer: the message is in the thread either way.
  const pid = it.projectId
  const sid = target.sid
  const at = await $.clock.now()
  sentHere.set(`${pid}\n${sid}`, signature)
  const step = async (what: string, write: () => Promise<unknown>): Promise<void> => {
    try {
      await write()
    } catch (err) {
      await noteFailure($, `update: ${what}`, err)
    }
  }
  const linkIt = () =>
    // over a fresh copy: the pass before the send may be seconds old
    patchStore<Record<string, string>>($, 'mm.links', {}, fresh => {
      fresh[pid] = sid
    })
  // ⛔ (0.7.9) and, when the kickoff asked the thread to build the package (case 6), that it did (`Sent.prep`), as an
  // update sent by itself records it (F3): the package that then appears is the thread's own work, never something new
  // to send it. Until 0.7.9 a press left it out. Elm Properties, 10-29: Rob pressed Update at 7:00 PM, the thread built
  // and picked up package 7916e4d8 at 7:09, and the row said Update again, the bridge about to send the thread its
  // own package as new once it had been quiet 10 minutes.
  const given: Sent = { sid, sig: signature, at, ...(asksForPrep(cur) ? { prep: true as const } : {}) }
  await step('what the thread now has', () => putSent($, pid, given))
  // (0.7.160) the internal queue it carried is given to that thread (departments.ts)
  await step('the queue it was given', () => noteSalesGiven(cur, sid, deptDeps($, sid, at).patch))
  // (0.7.44) asked to detach itself: the housekeeping note is not sent to it as well (`topLevelPass`)
  if (child) await step('the top-level ask', () => noteDetachAsked($, sid, at))
  // (0.7.6) the client's marker the message carried, on record for the thread: it stays the client's own (`markUpdated`)
  await step('the marker', () => markUpdated($, pid, sid, at))
  await step('the unlink record', () => forgetUnlink($, sid))
  await step('the link', linkIt)
  await step('the claim', () => claim($, pid, sid))
  // The person acted on this thread: it is pinned first, and the cap of 8 does not unpin it for a day.
  await step('the stamp', () => stamp($, pid, sid))
  // Checked again once, 1 to 3 seconds later, as a marker's link is: what is missing is written again. A
  // link another thread holds by the person's hand since, or an unlink the person made since, is left.
  settleLater($, sid, async () => {
    if (!(await storeGet<Record<string, Sent>>($, 'mm.sent', {}))[pid]) await step('what the thread now has, again', () => putSent($, pid, given))
    const unlinkedAt = (await storeGet<Record<string, number>>($, 'mm.unlinked', {}))[sid]
    if (unlinkedAt !== undefined) {
      if (unlinkedAt > at) return
      await step('the unlink record, again', () => forgetUnlink($, sid))
    }
    const links = await storeGet<Record<string, string>>($, 'mm.links', {})
    // ⛔ a thread is one client's: one the person has made another client's since is left as it is (L2)
    const owner = ownerOf(sid, links)
    if (owner !== undefined && owner !== pid) return
    const holder = links[pid]
    const auto = await storeGet<Auto>($, 'mm.auto', {})
    if (holder !== sid && (holder === undefined || auto[pid]?.sid === holder)) await step('the link, again', linkIt)
    if ((await storeGet<Record<string, string>>($, 'mm.links', {}))[pid] !== sid) return
    if (auto[pid]) await step('the claim, again', () => claim($, pid, sid))
    if ((await storeGet<Acted>($, 'mm.acted', {}))[pid]?.sid !== sid) await step('the stamp, again', () => stamp($, pid, sid))
  })
  let thread = pass.live.get(sid)
  /** The pass that pins and names it (over the feed B3 was asked of, when it was); on its failure the next sync does. */
  const settle = async (): Promise<void> => {
    try {
      thread = (await (feed ? reconcile($, feed, pass.pairs) : guard ? reconcile($, guard) : refreshList($))).live.get(sid) ?? thread
    } catch (err) {
      await noteFailure($, 'update: the sync after it', err)
      // (a press's refresh that failed shows in the pane: L3)
      if (pass.stored) await refreshFailed($, err)
    }
  }
  // The toast says it went. Update also takes the person there when the app can be told to open the
  // thread; when it cannot, the line the pane keeps says where the thread is.
  const went = `Sent to ${it.client}'s thread.`
  const where = () => `Sent to ${it.client}'s thread: open "${cleanTitle(thread?.title ?? target.title)}" under Pinned.`
  if (pass.stored) {
    // S2: the answer now; the pass after it. Where the thread could not be opened, the toast says it went at
    // once, and the line the pane keeps says where the thread is once that pass has named it.
    if (here) return { said: `Picking up ${it.client} in this thread.`, after: settle }
    if ((await openThread($, thread, `${it.client}, after Update`)).ok) return { said: went, after: settle }
    return {
      said: went,
      after: async () => {
        await settle()
        return where()
      },
    }
  }
  await settle()
  if (here) return { said: `Picking up ${it.client} in this thread.` }
  if ((await openThread($, thread, `${it.client}, after Update`)).ok) return { said: went }
  return { said: { text: where(), toast: went } }
}

/**
 * Open thread: the client's thread already has what is waiting. Sends nothing, links nothing. It opens the
 * thread the row showed when the app can be told to; otherwise it says where the thread is.
 */
async function showThread($: EngineInterface, it: QueueItem, pass: Pass, shown: string | undefined): Promise<Said> {
  if (!pass.listed) return NO_THREAD_LIST
  const linked = (await storeGet<Record<string, string>>($, 'mm.links', {}))[it.projectId]
  if ((linked && pass.unseen.has(linked)) || (shown && pass.unseen.has(shown))) return NO_THREAD_LIST
  const target = pass.last.recs[it.projectId]?.target
  // the list was drawn again by the pass that ran before this
  if (!shown || !target || target.suggested || target.sid !== shown) return THREAD_GONE
  // (S2) with no pass before it: the client's link, read now, is no other thread
  if (pass.stored && linked !== undefined && linked !== shown) return THREAD_GONE
  const thread = pass.live.get(shown)
  const opened = await openThread($, thread, `${it.client}, Open thread`)
  if (opened.ok) return ''
  // (0.7.80) why, in plain words, and one press that gets the thread going with the client's context while the person finds it
  // under Pinned (`OPEN_FAILED_OFFER`): the pane's Update for this row, sent even though the thread already had it
  const line = OPEN_FAILED(cleanTitle(thread?.title ?? target.title), openWhyWords(opened.why, OPEN_WAIT_MS))
  return { text: line, toast: line, offer: { projectId: it.projectId, target: shown, client: it.client } }
}

/**
 * The one send of Update and Claim: into this thread as the person's own prompt, or into another with the app's
 * send. Answers why it failed, or null when it went. R10 (Opus, 10-13, decision 1): no cutoff. When the app has
 * not answered in APP_WAIT_MS, the pane says so (NOT_CONFIRMED) and the send is still waited for; while it is in
 * flight the client's press stays held (`sending`), so a second press never sends it again.
 * (0.5.11) `quiet`: an update sent by itself (`autoUpdate`), which nobody pressed: the pane says nothing of it.
 */
async function sendInto($: EngineInterface, client: string, projectId: string, here: boolean, sid: string, text: string, quiet = false): Promise<string | null | { busy: string }> {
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

/**
 * R8, Claim in this thread (Rob, 2026-10-13): the server's check of our reply left items open. (0.5.11, Opus 10-15:
 * whatever the length of the client's thread: Claude Code compacts a long one.) The Claim message (claimText, Rob's words) goes into THAT thread, the one
 * the row showed, and starts a model turn there: show what is still open and its drafts, and wait. Update's
 * guards, all of them: a press acts on the thread its row showed or on none; never into a thread linked to
 * another client; the feed is read once before the send, and the client must still be open after our reply as
 * the feed has it now; never the same message twice into the same thread (this session's word, and the store's).
 * ⛔ Nothing is written before the message went.
 */
async function claimThread($: EngineInterface, feed: Feed | null, it: QueueItem, pass: Pass, shown: string | undefined): Promise<Answer> {
  if (!pass.listed) return { said: NO_THREAD_LIST }
  const links = await storeGet<Record<string, string>>($, 'mm.links', {})
  const linked = links[it.projectId]
  if ((linked && pass.unseen.has(linked)) || (shown && pass.unseen.has(shown))) return { said: NO_THREAD_LIST }
  const target = pass.last.recs[it.projectId]?.target
  const owner = shown ? ownerOf(shown, links) : undefined
  if (shown && owner !== undefined && owner !== it.projectId) {
    const other = ownerName(owner, listedIn(pass.last), (await storeGet<Record<string, Pin>>($, 'mm.pins', {}))[shown], pass.live.get(shown)?.title)
    return { said: other ? `That thread belongs to ${other}. Use Start thread for ${it.client}.` : THREAD_GONE }
  }
  if (!shown || !target || target.suggested || target.sid !== shown) return { said: THREAD_GONE }
  if (pass.stored && linked !== undefined && linked !== shown) return { said: THREAD_GONE }
  let cur = it
  let guard: Feed | null = null
  if (pass.stored) {
    await say($, CHECKING, false)
    let read: Feed
    try {
      read = await fetchFeed($)
    } catch {
      return { said: `Couldn't reach the list to check ${it.client}. Nothing was sent; try again in a minute.`, after: undefined }
    }
    guard = read
    const fresh = routedLists(read, await $.clock.now(), threadsOf(partsOf(pass.last))).queue.find(i => i.projectId === it.projectId)
    if (!fresh) return { said: `${it.client} has nothing waiting now. The list has been refreshed.`, after: async () => void (await reconcile($, read)) }
    cur = fresh
    // (fix round 1, F2) Update's guard, on the same feed: B3 and a newer thread of the client's
    if (!(await stillTheClients($, it.projectId, target, linked, links, read, pass))) return { said: THREAD_GONE, after: async () => void (await reconcile($, read)) }
  }
  const now = await $.clock.now()
  const fast = fastState(cur, now)
  const refreshed = guard
  if (fast?.state !== 'still_open') return { said: `${it.client} has nothing waiting now. The list has been refreshed.`, after: async () => void (await (refreshed ? reconcile($, refreshed) : refreshList($))) }
  const text = claimText(cur.client, fast.at, fast.items, now)
  const pid = cur.projectId
  const sid = target.sid
  const key = `claim\n${pid}\n${sid}`
  const had = (await storeGet<Record<string, Sent>>($, 'mm.claimed', {}))[pid]
  if (sentHere.get(key) === text || (had && had.sid === sid && had.sig === text)) {
    return { said: `${it.client}'s thread already has this. Open "${cleanTitle(pass.live.get(sid)?.title ?? target.title)}" under Pinned.` }
  }
  const here = sid === (await selfId($))
  const failed = (why: string): Answer => ({ said: `Could not send to ${it.client}'s thread: ${why}` })
  try {
    const why = await sendInto($, it.client, pid, here, sid, text)
    if (why !== null && typeof why === 'object') return { said: why.busy }
    if (why !== null) return failed(why)
  } catch (err) {
    return failed(errorText(err))
  }
  // The message went. Only now: what the thread was given, the claim (the person used this link: R11), the stamp.
  sentHere.set(key, text)
  const at = await $.clock.now()
  const step = async (what: string, write: () => Promise<unknown>): Promise<void> => {
    try {
      await write()
    } catch (err) {
      await noteFailure($, `claim: ${what}`, err)
    }
  }
  await step('what the thread was given', () =>
    patchStore<Record<string, Sent>>($, 'mm.claimed', {}, all => {
      delete all[pid]
      all[pid] = { sid, sig: text, at }
      capped(all)
    }),
  )
  await step('the claim', () => claim($, pid, sid))
  await step('the stamp', () => stamp($, pid, sid))
  let thread = pass.live.get(sid)
  const settle = async (): Promise<void> => {
    try {
      thread = (await (feed ? reconcile($, feed, pass.pairs) : refreshed ? reconcile($, refreshed) : refreshList($))).live.get(sid) ?? thread
    } catch (err) {
      await noteFailure($, 'claim: the sync after it', err)
      if (pass.stored) await refreshFailed($, err)
    }
  }
  const went = `Sent to ${it.client}'s thread.`
  if (here) return { said: `Picking up ${it.client} in this thread.`, after: settle }
  if ((await openThread($, thread, `${it.client}, after Claim`)).ok) return { said: went, after: settle }
  return {
    said: went,
    after: async () => {
      await settle()
      return `Sent to ${it.client}'s thread: open "${cleanTitle(thread?.title ?? target.title)}" under Pinned.`
    },
  }
}

/**
 * Drafts, on a row: that client's part goes to the top of the pane (its one-package page when there
 * is a package, else what is waiting and due) and the pane shows its top. Links, pins and starts nothing.
 * S2: the pane opens at once with what needs no network (beginClient); the pickup view is read after.
 */
async function showDrafts($: EngineInterface, it: QueueItem): Promise<Answer> {
  const mine = await ownIn($, [it])
  const finish = await beginClient($, it, mine !== undefined, true)
  await openPane($, await paneTitle($))
  // the row pressed may be far down the list: the part just drawn is at the top
  await Promise.resolve($.ui.scroll({ to: 'start', in: PANE_QUEUE })).catch(() => {})
  return { said: '', after: finish }
}

/**
 * A button on a row. `row` is the row as it was drawn: Update and Open act on the thread that row showed. (0.7.80) `again`:
 * Update pressed from a failed Open thread's offer (`pressAgain`), which goes even though the thread already had it.
 */
async function act($: EngineInterface, verb: Verb, row: Row, again = false): Promise<Answer> {
  if (verb === 'drafts') {
    const last = (await storeGet<Last | null>($, 'mm.last', null)) ?? (await sync($))
    const it = listedIn(last).find(i => i.projectId === row.projectId)
    return it ? showDrafts($, it) : { said: noClient(row.client) }
  }
  // S2: from what the row was drawn from, the list brought up to date after the answer
  const after = async (): Promise<void> => void (await refreshList($))
  // ⛔ (0.7.177) The client's thread is on the person's server now, by the last sync's record: Open thread opens it there by its address,
  // and any other press (a row drawn before the server had it) starts, updates and brings back nothing here
  const there = holdOf(readHome((await storeGet<Last | null>($, 'mm.last', null))?.server), row.projectId, await $.clock.now())
  if (there?.how === 'here') {
    if (verb !== 'open' || !there.link) return { said: onServerWords(there, row.client), after }
    const opened = await openThread($, undefined, `${row.client}, Open thread`, there.link)
    return { said: opened.ok ? '' : `Couldn't open the thread for ${cleanName(row.client)} on your server: ${openWhyWords(opened.why, OPEN_WAIT_MS)}. Its address: ${there.link}`, after }
  }
  const quick = await storedPass($, verb, row)
  if (quick && 'said' in quick) return { said: quick.said, after }
  if (quick) {
    const { it, pass } = quick
    if (verb === 'start') return { said: await startFor($, it, pass, false), after }
    if (verb === 'restore') return { said: await restoreThread($, it, pass.last, row.archived), after }
    if (verb === 'open') return { said: await showThread($, it, pass, row.target), after }
    if (verb === 'claim') {
      const answer = await claimThread($, null, it, pass, row.target)
      return 'after' in answer ? answer : { ...answer, after }
    }
    // (an Update that sent nothing is answered too, and the list brought up to date after it, unless it says
    // there is nothing to bring it up to date with)
    const answer = await updateThread($, null, it, pass, { typed: false, shown: row.target, ...(again ? { again } : {}) })
    return 'after' in answer ? answer : { ...answer, after }
  }
  // What is stored cannot vouch for the row: the list is brought up to date first, as in 0.5.0, and the
  // press says it is at it meanwhile. (Update with no feed sends nothing, and says so: M1.)
  await say($, CHECKING, false)
  let feed: Feed
  try {
    feed = await fetchFeed($)
  } catch (err) {
    if (verb === 'update' || verb === 'claim') return { said: `Couldn't reach the list to check ${row.client}. Nothing was sent; try again in a minute.` }
    throw err
  }
  const pass = await reconcile($, feed)
  const it = listedIn(pass.last).find(i => i.projectId === row.projectId)
  if (!it) return { said: noClient(row.client) }
  if (verb === 'start') return { said: await started($, feed, pass, await startFor($, it, pass, false)) }
  if (verb === 'restore') return { said: await restoreThread($, it, pass.last, row.archived), after }
  if (verb === 'open') return { said: await showThread($, it, pass, row.target) }
  if (verb === 'claim') return claimThread($, feed, it, pass, row.target)
  return updateThread($, feed, it, pass, { typed: false, shown: row.target, ...(again ? { again } : {}) })
}

/** Puts what a press or a command said above the list, and in a toast (`toast` false: the line alone, for what the work after a press says). */
async function say($: EngineInterface, said: Said, toast = true): Promise<void> {
  const text = typeof said === 'string' ? said : said.text
  const notice: MmNotice = { text, at: await $.clock.now(), ...(typeof said === 'object' && said.offer ? { offer: said.offer } : {}) }
  await $.state.set(NOTICE, notice)
  const brief = typeof said === 'string' ? said : said.toast
  if (toast && brief) $.ui.toast(brief)
}

/**
 * A press on a row's button.
 * ⛔ One at a time per client. While a press on Update, Start or Open is in flight for a client, another
 * for that client does nothing: no call, no message, no toast. The hold ends when the first returns, or
 * after PRESS_HOLD_MS. (Taken and released with no await in between, so two presses cannot both pass.)
 * S2: the press answers as soon as it has acted (`act`); what it does after that answer (`after`: the list
 * brought up to date, a pickup view read) runs once the answer is drawn and the hold is released. Its
 * failure is noted where the bridge's errors go; the next sync is the fallback.
 */
async function press($: EngineInterface, verb: Verb, row: Row, again = false): Promise<void> {
  const held = verb !== 'drafts'
  if (held && pressing.has(row.projectId)) return
  const mine = ++pressCount
  if (held) {
    pressing.set(row.projectId, mine)
    // (a message still in flight keeps the hold until the app answers it: decision 1, Opus 10-13)
    $.clock.after(PRESS_HOLD_MS, () => {
      if (pressing.get(row.projectId) === mine && !sending.has(row.projectId)) pressing.delete(row.projectId)
    })
  }
  let answer: Answer
  try {
    // R10: a press that makes a chip says so before it asks the app for anything (where the app gives start_session,
    // 0.5.25, Start makes none: it fills the prompt box)
    if (verb === 'start' && !(await sessionTools($)).start) await say($, MAKING_CHIP(row.client), false).catch(() => {})
    answer = await act($, verb, row, again)
  } catch (err) {
    answer = { said: errorText(err) }
  } finally {
    if (held && pressing.get(row.projectId) === mine) pressing.delete(row.projectId)
  }
  try {
    await say($, answer.said)
    await refreshBand($)
  } catch {
    // the thread went away while the press was in flight: there is nobody to tell
  }
  if (!answer.after) return
  try {
    const later = await answer.after()
    if (later) await say($, later, false)
  } catch (err) {
    // and the pane says so, in one line (L3); the reason goes where the heartbeat shows it
    await refreshFailed($, `${verb}: ${errorText(err)}`)
  }
  try {
    await refreshBand($)
  } catch {
    // as above
  }
}

/**
 * (0.7.80, coordinator 2026-11-25, on Shezan's report that he "has to ask Claude by hand to load context" after Open thread
 * failed) The one press a failed Open thread offers: Update for that row, into the thread the row showed, sent even though
 * the thread already has what is waiting (`updateThread`'s `again`), so the thread is picking the client up by the time the
 * person finds it under Pinned. The offer is taken off the line first, so it is one press: another needs another failed Open.
 * ⛔ ONLY FROM THE PERSON: drawn under the line a failed Open thread press left (`NoticeOffer`), pressed by the person. Never
 *    from a timer, a sync, the band or Claude's tool, and never kept past the line: a sync that clears the line clears it.
 */
async function pressAgain($: EngineInterface, row: Row): Promise<void> {
  // another press for this client still in flight: this one does nothing (`press`), and the offer stays for after it
  if (pressing.has(row.projectId)) return
  try {
    const { value: notice } = await $.state.get(NOTICE)
    if (notice?.offer) await $.state.set(NOTICE, { text: notice.text, at: notice.at })
  } catch {
    // the press goes on: the line is written again when it answers
  }
  await press($, 'update', row, true)
}

// ---------------------------------------------------------------- New people (OW ticket 549944b0, spec Part B)
// Someone wrote to us and no project matched. For the founder and a PM, the pane lists each one OW still has open
// under `New people`, newest first, with three buttons: Route to project (a project picker of the feed's
// `route_projects`, then the route), Start project (OW hands it to the bootstrap request), Not client mail; a
// HighLevel Directory lead with two: Mark handled and Not client mail. Each press is ONE call to OW's
// `/api/ext/person-alert/resolve`, the only thing it reaches; the row leaves the list when OW answers 200, and
// otherwise the row says what OW answered. ⛔ A press here sends nothing to anybody and touches no thread: it
// changes OW's record of the alert, then reads the feed again (askSync), as after a route that closes something.

/**
 * ⛔ (0.7.131, OW #1191) I read it, on a held row (`planted`): the person says they opened the email from Source and read it
 * themselves. In this thread's pane only: Route to project and Start project appear, and send `planted_read: true`. Nothing is
 * fetched or sent, and nothing of the email is read here.
 */
async function readPerson($: EngineInterface, id: string): Promise<void> {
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
async function peopleUi($: EngineInterface): Promise<MmPeople> {
  const { value } = await $.state.get(PEOPLE)
  return value && typeof value === 'object' ? value : {}
}

/**
 * Route to project: this row's project picker opens (any other row's closes), its search empty. (0.7.66) Picked already,
 * on the page it is on: OW's own pick when it is a route project, else the one project OW's guess names (`routePrePick`);
 * else nothing. Nothing is fetched or sent. Never for a Directory lead, nor (0.7.116) for a row with no email.
 */
async function openRoute($: EngineInterface, id: string): Promise<void> {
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
async function searchRoute($: EngineInterface, id: string, text: string, submit: boolean): Promise<void> {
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
async function pickProject($: EngineInterface, id: string, value: string): Promise<void> {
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
async function closeRoute($: EngineInterface): Promise<void> {
  try {
    const { open: _open, pick: _pick, page: _page, query: _query, ...rest } = await peopleUi($)
    await $.state.set(PEOPLE, rest)
  } catch {
    // as above
  }
}

/**
 * A press on a `New people` row: `POST /api/ext/person-alert/resolve {alert_id, action, project_id?}`. Route sends
 * the project picked in that row's picker, and only one Route offers. A Directory lead takes `handled` and
 * `not_client` only (OW refuses route and bootstrap for one). (0.7.116) A HighLevel sub-account row (`inbound`) takes
 * `handled` too, and no other row does; a row with no email (`noEmail`) takes neither `route` nor `bootstrap` (OW answers
 * 409 to both). `quick`: the press on `Route to <project>` (OW's own pick, when it is a route project): `route` with that
 * project, the picker open or not, and only while it is still the row's pick and a project Route offers.
 * On 200 the person leaves the list here at
 * once and in every thread's next draw (`mm.peopleDone`), the pane says what was done, and the feed is read again.
 * Anything else: the row says what OW answered, and stays.
 */
async function resolvePerson($: EngineInterface, id: string, action: PersonAction, quick?: string): Promise<void> {
  if (!isUuid(id) || resolving.has(id)) return
  const mine = ++pressCount
  resolving.set(id, mine)
  let error = ''
  let done = ''
  try {
    const { value: queue } = await $.state.get(QUEUE)
    const person = (queue?.people ?? []).find(p => p.id === id)
    const ui = await peopleUi($)
    const routeTo = queue?.routeTo ?? []
    const project =
      action !== 'route' ? undefined
      : quick !== undefined ? (person?.suggested?.projectId === quick ? routeTo.find(p => p.projectId === quick && isUuid(p.projectId)) : undefined)
      : ui.open === id ? routeTo.find(p => p.projectId === ui.pick && isUuid(p.projectId)) : undefined
    const fits =
      person &&
      (person.directory ? action === 'handled' || action === 'not_client'
      : action === 'handled' ? person.inbound === true
      : action === 'route' || action === 'bootstrap' ? person.noEmail !== true && !heldUnread(person, ui)
      : true)
    if (!person || !fits || (action === 'route' && !project)) return
    const { [id]: _was, ...errors } = ui.errors ?? {}
    await $.state.set(PEOPLE, { ...ui, busy: { ...(ui.busy ?? {}), [id]: await $.clock.now() }, errors } satisfies MmPeople)
    try {
      // (0.7.131, OW #1191) a held email the person said they read: route and bootstrap say so
      const plantedRead = person.planted === true && (action === 'route' || action === 'bootstrap')
      const body = JSON.stringify({ alert_id: id, action, ...(project ? { project_id: project.projectId } : {}), ...(plantedRead ? { planted_read: true } : {}) })
      const r = await $.http.fetch(`${EXT}/person-alert/resolve`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${await token($)}`, 'Content-Type': 'application/json', ...CLIENT_HEADER, ...(await machineHeader($)) },
        body,
      })
      if (r.status !== 200) error = refusalText(r)
      // (a Route's 200 says how many of the person's emails OW filed to the project)
      else if (action === 'route') done = routedText(project?.name ?? 'the project', requeuedOf(r.text))
    } catch (err) {
      error = errorText(err)
    }
    if (!error) {
      if (!done) done = action === 'bootstrap' ? `Project start requested for ${person.name}.` : action === 'handled' ? `${person.name} marked handled.` : `${person.name} marked not client mail.`
      const now = await $.clock.now()
      await patchStore<Record<string, number>>($, 'mm.peopleDone', {}, fresh => {
        for (const k of Object.keys(fresh)) if (!(now - Number(fresh[k]) < PEOPLE_DONE_MS)) delete fresh[k]
        fresh[id] = now
      })
      // this pane at once; every other thread's at its next draw
      const { value: fresh } = await $.state.get(QUEUE)
      if (fresh && Array.isArray(fresh.people)) {
        const { people: _people, routeTo, ...rest } = fresh
        const left = fresh.people.filter(p => p.id !== id)
        await $.state.set(QUEUE, left.length ? { ...rest, people: left, ...(routeTo ? { routeTo } : {}) } : rest)
      }
    }
  } catch (err) {
    error = errorText(err)
  } finally {
    if (resolving.get(id) === mine) resolving.delete(id)
  }
  try {
    const ui = await peopleUi($)
    const { [id]: _busy, ...busy } = ui.busy ?? {}
    const { [id]: _error, ...errors } = ui.errors ?? {}
    const closes = !error && ui.open === id
    const { open: _open, pick: _pick, page: _page, ...kept } = ui
    await $.state.set(PEOPLE, { ...(closes ? kept : ui), busy, errors: error ? { ...errors, [id]: `Couldn't ${PERSON_VERB[action]}: ${error}` } : errors } satisfies MmPeople)
    if (done) {
      await say($, done)
      await askSync($)
    }
  } catch {
    // the thread went away while the press was in flight: there is nobody to tell
  }
}

/** Opens or closes one of the groups under the list ((0.7.21) Team · late too), in this thread's pane. The person's press: nothing is fetched, called or changed. */
async function toggleFold($: EngineInterface, key: Fold | 'people' | 'track' | 'more' | 'team' | 'confirm' | 'queueOlder' | 'stats'): Promise<void> {
  try {
    const { value } = await $.state.get(FOLDS)
    await $.state.set(FOLDS, { ...(value ?? {}), [key]: !value?.[key] } satisfies MmFolds)
  } catch {
    // a group that does not open is not worth an error
  }
}

/** (0.7.34) Needs you now or Team now opened or closed: in this thread, and for the next thread drawn. Opening Team now reads it at once. */
async function togglePanel($: EngineInterface, key: Exclude<keyof Panel, 'hq'>, wasOpen: boolean): Promise<void> {
  try {
    const { value } = await $.state.get(FOLDS)
    await $.state.set(FOLDS, { ...(value ?? {}), [key]: !wasOpen } satisfies MmFolds)
    await patchStore<Panel>($, 'mm.panel', {}, panel => {
      panel[key] = !wasOpen
    }).catch(() => {})
    if (key === 'teamNow' && !wasOpen) await teamPass($, true)
    if (key === 'health' && !wasOpen) await healthRead($, true)
  } catch {
    // a part that does not open is not worth an error
  }
}

/** (0.7.169) A part of the dashboard opened, or closed again: kept for this computer's next threads too. Nothing is fetched or changed. */
async function toggleHq($: EngineInterface, key: string, open: readonly string[]): Promise<void> {
  try {
    const next = open.includes(key) ? open.filter(k => k !== key) : [...open, key].slice(-10)
    const { value } = await $.state.get(FOLDS)
    await $.state.set(FOLDS, { ...(value ?? {}), hq: next } satisfies MmFolds)
    await patchStore<Panel>($, 'mm.panel', {}, panel => {
      panel.hq = next
    }).catch(() => {})
  } catch {
    // a part that does not open is not worth an error
  }
}

/** (0.7.77) A You row's Details opened, or closed again, in this thread: at most 20 kept open. Nothing is fetched, called or changed. */
async function toggleYou($: EngineInterface, projectId: string): Promise<void> {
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
async function toggleTask($: EngineInterface, key: string): Promise<void> {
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

/**
 * (0.7.71) The rows the menu adds in this thread (see the `ContextMenu` hook), from the store and this session's state alone: none in a
 * session that is not a person's, while paused, where this thread's id is not known yet (`knownSelf`, no app call), or in a scheduled
 * task's run. `selection`: the text the person had selected, which may name the client to link.
 */
async function menuRows($: EngineInterface, selection: string | undefined): Promise<MenuRow[]> {
  const sess = await sessOf($)
  if (sess.interactive === false || sess.unattended === true) return []
  if (await pausedHere($)) return []
  const me = await knownSelf($)
  if (!me || Object.hasOwn(await storeGet<Record<string, number>>($, 'mm.scheduled', {}), me)) return []
  const pid = ownerOf(me, await storeGet<Record<string, string>>($, 'mm.links', {}))
  const { value: queue } = await $.state.get(QUEUE)
  const listed = Array.isArray(queue?.rows) ? queue.rows : []
  const view: MenuRow = { key: 'mm-menu-view', label: MENU_VIEW, sub: '', press: () => openDrafts($) }
  if (pid) {
    const row = listed.find(r => r.projectId === pid && r.target === me && r.state !== 'start' && !r.note)
    const client = row?.client || (await storeGet<Record<string, Pin>>($, 'mm.pins', {}))[me]?.client || ''
    const out: MenuRow[] = []
    if (row) out.push({ key: 'mm-menu-update', label: MENU_UPDATE, sub: MENU_UPDATE_SUB(row.client), press: () => press($, 'update', row) })
    out.push({ ...view, sub: MENU_VIEW_SUB(client || undefined) })
    return out
  }
  const named = selection?.trim() ? clientsNamed(selection, listedIn(await storeGet<Last | null>($, 'mm.last', null))) : []
  const { value: nudge } = await $.state.get(NUDGE)
  const picks: Array<{ pid: string; client: string }> =
    named.length === 1 && named[0]
      ? [{ pid: named[0].projectId, client: named[0].client }]
      : (Array.isArray(nudge?.suggest) ? nudge.suggest : []).slice(0, 2).map(sg => ({ pid: sg.pid, client: sg.client }))
  const links: MenuRow[] = picks
    .filter(c => isUuid(c.pid) && c.client)
    .map(c => ({ key: `mm-menu-link:${c.pid}`, label: MENU_LINK_TO(shownText(c.client, 40)), sub: MENU_LINK_SUB, press: () => menuLink($, c.pid) }))
  if (!links.length) links.push({ key: 'mm-menu-link', label: MENU_LINK, sub: MENU_LINK_TYPE, press: () => menuLinkWords($) })
  return [...links, { ...view, sub: MENU_VIEW_SUB(undefined) }]
}

/** (0.7.71) Link to <client>, pressed: `/mm link <project id>` as the person typed it; what it says, above the list and in a toast. */
async function menuLink($: EngineInterface, pid: string): Promise<void> {
  try {
    await say($, await runCommand($, `link ${pid}`, 'person', true))
  } catch (err) {
    await say($, errorText(err)).catch(() => {})
  }
  await refreshBand($).catch(() => {})
}

/** The band's second button, in a waiting client's thread: the pane with that client's part on top, as /mm view opens it (a press: S2). Sends nothing. */
async function openDrafts($: EngineInterface): Promise<void> {
  try {
    await runCommand($, 'view', 'person', true)
  } catch (err) {
    await say($, errorText(err))
  }
  await refreshBand($)
}

/**
 * /mm, and the `mm` tool. `by` is who ran it. `press` is the band's Drafts button, which runs /mm view: the
 * list may then be brought up to date with a feed this session read less than a minute ago (S2).
 * ⛔ `update` and `start` are the person's alone. For anyone else (Claude through the tool, a /mm that came
 * from another session, a schedule, a channel or a plugin) they are refused here, first, before anything
 * is fetched, called, stored or stamped.
 */
// ---------------------------------------------------------------- (0.7.143) chip routing by load

// ⛔ (0.7.143; Rob, 2026-12-15: "build the chip routing") `routeFor` (load.ts) has the rule. A thread routed to the server is started
// there (start_session target "ssh", host the saved connection's name) by `kickoffs` on the person's typed turn, whose Start button
// fills "Start <client>'s thread on mm-hel1" for one Enter. ⛔ (0.7.155) The bridge's own start (`autoStart`) goes there too when this
// computer is short of memory or threads (`serverForStart`), never for long work alone. A card cannot name a host
// (the app opens a card only on the person's computer), so a client whose start does not happen there gets its card here, as before.
// The thread opened there is linked here at once (`linkStartedThere`).

/** (0.7.143) The SSH connection to mm-hel1 saved in the person's app: its name, or null (room.ts). */
const serverHost = async ($: EngineInterface) => serverHostOf($, await home($))

/** ⛔ (0.7.148) The saved server connection, when `sid` is a thread this computer started there (room.ts `ranOnServer`). Never from a satellite. */
const keptOnServer = async ($: EngineInterface, sid: string | undefined) => (sid && !(await satelliteHere($)) && (await ranOnServer($, sid)) ? serverHost($) : null)

/** (0.7.143) Where this client's new thread opens now (`routeFor`), with the server's connection when it is there. Never the server from a satellite. */
async function routeNow($: EngineInterface, it: QueueItem | undefined, now: number, room?: Room): Promise<{ where: 'here' | 'server'; why: string; host?: { name: string; label: string } }> {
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

// ---------------------------------------------------------------- (0.7.142) satellite mode: a thread on a server

// ⛔ (0.7.142; Rob, 2026-12-15: "start satellite mode") A thread the desktop app runs over SSH (on mm-hel1) runs this bridge there,
// with a store of its own: measured 12-15 in test thread local_f897347a, `mm status` there said "linked threads: 0, poller: this
// thread" while the Mac's said 74 and another thread, and a second poller with no links, acting on the person's sidebar through the
// app, could fight the Mac's pins, names and updates. So on a computer that is not the person's own, the bridge is a SATELLITE: it
// never takes the poller lease, never syncs, pins, renames, updates, mints a card or a chip, starts a thread or switches Remote Control
// (`pausedHere` is true there, whatever /mm pause says), and its commands that need the person's record say where they are kept
// (`SATELLITE_TEXT`). The bridge on the person's computer stays the one owner: it sees the server's threads in the app's list, and
// links one it starts there itself (`linkStartedThere`). Known by the app's own words in the thread's environment: CLAUDE_SSH_CHILD
// (a session the app's SSH helper runs) or CLAUDE_CODE_OFF_PERSONS_MACHINE (both set on mm-hel1's SSH threads, 2026-12-15).

/** (0.7.142) Whether the bridge acts on nothing here: paused (/mm pause), or a satellite (`satelliteHere`). */
async function pausedHere($: EngineInterface): Promise<boolean> {
  return (await satelliteHere($)) || Boolean(await $.store.get('mm.paused')) || (await idleHere($))
}


/** (0.7.144) The idle-machine cutoff (machine.ts): register's own helpers, given to it. */
const machineHeader = ($: EngineInterface) => machineHeaderOf($)
const idleHere = ($: EngineInterface) => idleHereOf($)
const idleLines = ($: EngineInterface) => idleLinesOf($)
const notePinAnswer = ($: EngineInterface, text: string, now: number) => notePinAnswerOf($, text, now, line => logAuto($, line))
const idleCheck = async ($: EngineInterface): Promise<void> =>
  idleCheckOf($, { ext: EXT, quiet: async () => (await satelliteHere($)) || Boolean(await $.store.get('mm.paused')), member: () => currentMember($), headers: () => authHeaders($), log: line => logAuto($, line) })

/**
 * ⛔ (0.7.142) A thread this computer's thread started on a server (start_session with `target: "ssh"`): its prompt's [mm-link] marker
 * never reaches a hook of this computer's bridge, since it runs there. So it is linked here at once, by the starting thread's own
 * call, as `linkFromMarker` would link it from its prompt: marked for the client for good (B3), and the client's link when no thread
 * holds the client, or the one holding it is the bridge's own link (`mm.auto`) or the thread a kickoff replaced (`handedFor`). A
 * thread the person linked keeps its client. Never throws; the tool's answer is never touched.
 */
async function linkStartedThere($: EngineInterface, sid: string, prompt: string): Promise<void> {
  const projectId = MARKER.exec(prompt)?.[1]
  if (!projectId || !THREAD_ID.test(sid)) return
  const now = await $.clock.now()
  await noteOnServer($, sid, now)
  await patchStore<Record<string, string>>($, 'mm.marked', {}, marked => {
    if (marked[sid] === projectId) return false
    delete marked[sid]
    marked[sid] = projectId
    capped(marked)
  })
  await patchStore<Record<string, number>>($, 'mm.markedAt', {}, times => {
    if (typeof times[sid] === 'number') return false
    times[sid] = now
    capped(times)
  })
  const autoHolder = (await storeGet<Auto>($, 'mm.auto', {}))[projectId]?.sid
  const had = (await handedFor($, projectId, prompt, now))?.had
  let linked = false
  await patchStore<Record<string, string>>($, 'mm.links', {}, links => {
    const owner = ownerOf(sid, links)
    if (owner !== undefined && owner !== projectId) return false
    const holder = links[projectId]
    if (holder === sid) return false
    if (holder !== undefined && holder !== autoHolder && holder !== had) return false
    links[projectId] = sid
    linked = true
  })
  if (!linked) {
    await logAuto($, `server thread ${sid}: started for ${projectId}; not linked (another thread the person linked holds the client)`)
    return
  }
  if (autoHolder) {
    await patchStore<Auto>($, 'mm.auto', {}, auto => {
      if (auto[projectId]?.sid !== autoHolder) return false
      delete auto[projectId]
    }).catch(() => {})
  }
  await logAuto($, `server thread ${sid}: started on a server for ${projectId}, linked here from its prompt's marker`)
  await askSync($).catch(() => {})
}

/**
 * (0.7.181) What a satellite answers of itself, where it had only SATELLITE_TEXT: `mm card`, in the words that have the thread print the
 * whole page (a thread of the server's own terminal gets the same); `/mm` and `/mm team`, in words. ⛔ Read from OW for this answer: the
 * store there is the server's, and a list on it may be another thread's from any time. A read that fails says so and shows no old one.
 */
async function satelliteReads($: EngineInterface, verb: string, arg: string): Promise<string> {
  if (verb === 'card') return isUuid(arg.trim().toLowerCase()) ? cardNotReady('this thread runs on a server, where no card is drawn') : CARD_WHOLE_ID
  if (verb === 'queue') {
    void usageThere($).catch(() => {})
    const { last } = await reconcile($, await fetchFeed($), undefined, { readOnly: true })
    return listText(last, (await $.state.get(QUEUE)).value)
  }
  if (verb !== 'team') return SATELLITE_TEXT
  const from = await $.clock.now()
  await teamPass($, true)
  const { team, got } = await storeGet<TeamKept>($, 'mm.team', {})
  return team && Number(got) >= from ? teamText(team, await $.clock.now()) : SATELLITE_NO_TEAM
}
const SATELLITE_NO_TEAM = "Team now could not be read from Onboarding Wizard just now. Ask again in a minute, or look at the side panel on your computer."

async function runCommand($: EngineInterface, args: string, by: By, press = false, ownCall = false): Promise<string> {
  const [verb = 'queue', ...rest] = args.trim().split(/\s+/).filter(Boolean)
  const arg = rest.join(' ')
  // (0.7.106) reads nothing: every command, or one command's formats and detail (what the tool's description no longer carries)
  if (verb === 'help') return helpText(arg)
  // (0.7.189) reads only, and answers wherever the thread runs: why it is pinned, item by item
  if (verb === 'why') return whyAnswer($, () => fetchFeed($))
  // ⛔ (0.7.142) a satellite keeps no record of the person's: every command but help and status says where it is kept
  // (0.7.155) and `waiting`: a server thread's question goes to OW, and the bridge in the person's app pins it (`answerCommand`)
  // (0.7.181) and three that only read: the list and Team now, in words and read from OW now, and `card`, whose answer a thread acts on
  if (verb !== 'status' && verb !== 'waiting' && (await satelliteHere($))) return satelliteReads($, verb, arg)
  // (0.5.25) starts nothing: what starts each thread, for the model on the person's own words (`kickoffs`)
  if (verb === 'kickoffs') return kickoffs($, arg)
  // (0.7.100) starts nothing: the switch routine's starts as cards, all at once (the path as typed: it may hold spaces)
  if (verb === 'cards') return cardsCommand($, args.trim().replace(/^cards\s*/, ''))
  // (0.7.34) reads and starts nothing new: Team now as text, as last read (the pane's dropdown; a surface with no pane)
  if (verb === 'team') {
    await teamPass($, true)
    const now = await $.clock.now()
    // (0.7.85) and today's numbers above it, for everyone (as the pane's Team now has them)
    const stats = teamStatsText((await storeGet<StatsKept>($, 'mm.stats', {})).stats, now)
    const team = teamText((await storeGet<TeamKept>($, 'mm.team', {})).team, now)
    return stats ? `${stats}\n\n${team}` : team
  }
  // (0.7.33) sends nothing, starts nothing: whether the card stands in for the page, for a thread at pickup
  if (verb === 'card') return cardCommand($, arg, ownCall)
  // (0.7.0) the line this thread's work counts toward: the person's or Claude's explicit call (never anything to a client)
  if (verb === 'line') return lineCommand($, arg, false)
  if (verb === 'bank') return lineCommand($, arg, true)
  if (verb === 'propose') return proposeCommand($, args.trim().replace(/^propose\s*/, ''))
  // (0.7.141, scope stops) the extra time on a line past what the client was told is ours: the stop's answer (never anything to a client)
  if (verb === 'stop') return stopCommand($, args.trim().replace(/^stop\s*/, ''))
  // (0.7.68) this client's thread says it waits on the person's answer, or takes that back: stored here, never sent
  if (verb === 'waiting') return answerCommand($, args.trim().replace(/^waiting\s*/, ''))
  // ⛔ (0.7.190) a step that needs a yes/no click: handed to the person's own computer, or answered there (clicks.ts)
  if (verb === 'click') return clickHere($, args.trim().replace(/^click\s*/, ''))
  if (by !== 'person' && (verb === 'update' || verb === 'start')) return ONLY_THE_PERSON[verb]
  if (verb === 'pause' || verb === 'resume') {
    await $.store.set('mm.paused', verb === 'pause')
    if (verb === 'pause') return PAUSED_SAID
    // (0.7.177) the list on record may be a paused pass's, made this very moment: the next tick makes a whole one all the same
    await $.store.set('mm.ask', (await $.clock.now()) + 1)
    return 'Resumed.'
  }
  // (0.5.7) whether threads start by themselves on this computer (on unless turned off); (0.5.11) and whether a
  // client's thread is updated by itself: the same switch. (0.5.23) A linked thread older than 7 business days is
  // updated, not replaced ((0.7.6) as any linked thread: its row says Update). (0.5.24) No thread starts by itself, on
  // or off. (0.5.25) Nor any card: a client with no thread waits for the person's Start. (0.7.6) A client's own
  // archived thread is brought back whether this switch is on or off (`revive`): it is a link, not an update.
  if (verb === 'auto') {
    if (arg !== 'on' && arg !== 'off') return `Auto-update is ${(await autoStartOn($)) ? 'on' : 'off'} on this computer. Type /mm auto off or /mm auto on.`
    await $.store.set('mm.autostart', { on: arg === 'on' })
    return arg === 'on'
      ? 'Auto-update is on: a client\'s thread is updated by itself when something new arrives, an old thread too. A client with no thread gets a card to start it.'
      : 'Auto-update is off: a client\'s thread waits for you to type /mm update <client>. A client with no thread gets a card to start it.'
  }
  // (0.7.141) whether the bridge starts a missing client thread by itself on this computer (on unless turned off); off, or when a
  // start fails, the client's Start card goes up as before
  if (verb === 'autostart') {
    if (arg !== 'on' && arg !== 'off') return `${await autoStartLine($)}. Type /mm autostart off or /mm autostart on.`
    await $.store.set(START_MISSING_KEY, { on: arg === 'on' })
    if (arg === 'on') await $.store.set(AUTO_START_PAUSE_KEY, { until: 0 }).catch(() => {})
    return arg === 'on'
      ? 'Autostart is on: a client with something due now and no thread gets its thread started by the bridge, within this computer\'s thread cap, and pinned once it opens. When a start does not work, its Start card goes up instead.'
      : 'Autostart is off: a client with no thread gets a Start card, as before.'
  }
  // (0.7.184) where the person's own new client threads open: what the line under Needs you and its button do, in words
  if (verb === 'open-on') {
    const to = workOnOf(arg.trim().toLowerCase())
    if (!to) return `${await openOnSaid($, await storeGet<Last | null>($, 'mm.last', null))} Type /mm open-on server or /mm open-on computer.`
    const saved = await setOpenOn($, to)
    return saved.ok ? `${saved.said} ${to === 'server' ? openOnLine(to).says : openOnWords({ workOn: to }, 0, await onTheServer($))}` : saved.said
  }
  // (0.5.19, Rob 10-20) whether Remote Control follows the pin on this computer (off unless turned on)
  if (verb === 'rc') {
    if (arg !== 'on' && arg !== 'off') {
      // ⛔ (0.7.136) a teammate's computer: what the pass does there, which the app's setting decides as much as /mm rc (`rcModeOf`)
      const mode = await rcModeOf($)
      if (mode.team) {
        const state = !mode.runs ? 'off (the app\'s setting "Connect new sessions to Remote Control" is off)' : mode.ons ? 'on' : 'switching off only (you typed /mm rc off)'
        return `Remote Control follows the threads that need you on this computer: ${state}. Type /mm rc on or /mm rc off.`
      }
      return `Remote Control follows the pin: ${(await rcPinOn($)) ? 'on' : 'off'} on this computer. Type /mm rc on or /mm rc off.`
    }
    await $.store.set('mm.rcpin', { on: arg === 'on' })
    // ⛔ (0.7.136) a teammate's computer: only the threads that need them; off leaves the switch-offs while the app's default is on
    if ((await rcModeOf($)).team) {
      return arg === 'on'
        ? RC_TEAM_ON_SAID
        : 'The bridge switches Remote Control on for no thread on this computer now. While the app\'s setting "Connect new sessions to Remote Control" is on, it still switches it off on each thread that does not need you, since that setting starts every new thread with it.'
    }
    return arg === 'on'
      ? RC_ON_SAID
      : 'Remote Control no longer follows the pin on this computer. Threads keep the Remote Control they have now.'
  }
  // (0.7.71) whether a new pin raises one notification and a quiet sound on this computer, and a reply package landing the sound (on unless turned off)
  // ⛔ (0.7.130, build runs) when a build run still open is raised again each business day, on this computer (Rob's brief: 9 AM,
  // the time zone not confirmed yet, so Eastern until it is, kept a setting)
  if (verb === 'build-raise') {
    const was = raiseSettingOf(await $.store.get(BUILD_RAISE_KEY))
    if (!arg) return `A build run still open is raised again at ${raiseText(was)} on each business day. Type /mm build-raise <time> [time zone] to change it, for example /mm build-raise 9:00 America/Chicago.`
    const set = raiseArgs(arg, was)
    if (typeof set === 'string') return set
    await $.store.set(BUILD_RAISE_KEY, set)
    return `Build runs still open are raised again at ${raiseText(set)} on each business day, on this computer.`
  }
  if (verb === 'alerts') {
    if (arg !== 'on' && arg !== 'off') return `Alerts are ${alertsOn(await $.store.get(ALERTS_SWITCH)) ? 'on' : 'off'} on this computer. Type /mm alerts on or /mm alerts off.`
    await $.store.set(ALERTS_SWITCH, { on: arg === 'on' })
    return arg === 'on' ? ALERTS_ON_SAID : ALERTS_OFF_SAID
  }
  if (verb === 'status') {
    const last = await storeGet<Last | null>($, 'mm.last', null)
    const paused = Boolean(await $.store.get('mm.paused'))
    const lane = await laneHere($)
    const lease = await storeGet<{ owner: string; until: number } | null>($, 'mm.lease', null)
    const links = await storeGet<Record<string, string>>($, 'mm.links', {})
    // the pins the person took off and that are still off: of threads linked to a client now
    const unpinned = await storeGet<Record<string, Unpinned>>($, 'mm.unpinned', {})
    const off = new Set(Object.values(links).filter(sid => sid in unpinned)).size
    // (0.7.21, for the founder) his teammates' late internal tickets, who and how many, as the last sync listed them
    const team = teamLate(listedIn(last))
    const late = teamLateCount(team)
    const split = teamLateSplit(team)
    return [
      `member: ${memberText(last?.member) || '?'}`,
      `last sync: ${last ? new Date(last.at).toISOString() : 'never'} · ${last ? needsYouSet(last.items, last.rowPins, last.at).size : 0} need you · ${last?.pinned ?? 0} pinned`,
      // (0.7.184) and which of them are pinned nowhere, as the side panel says it. ⛔ Not on a server, nor paused: the stored copy is old there
      ...(paused || (await satelliteHere($)) ? [] : notPinnedStatus(last)),
      ...(late > 0 ? [`${split.behind > 0 ? teamSplitText(split) : `${LATE_WITH_TEAM}: ${late}`} (${teamLateWho(team)})`] : []),
      // ⛔ (0.7.192) a thread the server runs by itself has no id in the app, and its bridge is paused there on purpose: it says what does its work
      `linked threads: ${Object.keys(links).length}${lane ? '' : ` · this thread: ${await selfId($)}`}`,
      // (0.7.189) and how much holds this one's pin
      ...(await whyStatus($, () => fetchFeed($))),
      // (0.6.0) every thread with a current project, and the second threads among them
      await currentLine($),
      `pins you took off: ${off}`,
      `poller: ${lease?.owner === (await instanceId($)) ? 'this thread' : 'another thread'}`,
      lane ? LANE_STATUS : paused ? PAUSED_SAID : 'paused: false', ...(await satelliteLines($)), ...(await idleLines($)), ...(await reapedLines($, await $.clock.now())),
      `alerts (a notification for a new pin, a sound for a pin or a package): ${alertsOn(await $.store.get(ALERTS_SWITCH)) ? 'on' : 'off'}`,
      `auto-update: ${(await autoStartOn($)) ? 'on' : 'off'}`,
      // ⛔ (0.7.136, Rob 2026-12-15) how many threads work at once here, and why: memory, pressure, load and the plan's tier
      await (async () => {
        const now = await $.clock.now()
        // (review of PR #193) a count older than the cap's own reading interval is not shown as now
        const w = workingOf(await $.store.get('mm.working'))
        return capLine(await loadNow($, now), w && now - w.at >= 0 && now - w.at < LOAD_EVERY_MS ? w.sids.length : null, await isFounder($))
      })(),
      // (0.7.184) where new client threads open: the person's own setting, as the last sync read it
      await openOnSaid($, last),
      // (0.7.87) and while it does: the cap, the memory it was set by, and each thread waiting with why
      ...(await rcStatusLines($)),
      // (0.7.115) each Queued wait on record here: the thread, what the automation does, where it stands
      ...(await queuedStatusLines($)),
      `last error: ${last?.error ?? 'none'}`,
      // (0.7.28) what the app refused in the last sync's pin pass, which went on past each
      ...(last?.pinRefused?.length ? [`pins the app refused: ${last.pinRefused.map(r => `${r.client || r.thread} (${r.why})`).join('; ')}`] : []),
      // (0.7.33) and the names
      ...(last?.nameRefused?.length ? [`names the app refused: ${last.nameRefused.map(r => `${r.client || r.thread} (${r.why})`).join('; ')}`] : []),
    ].join('\n')
  }
  if (verb === 'view') {
    // /mm view shows this thread's client. A name typed after it is only checked: two clients it could mean is a question.
    if (arg) {
      const found = clientsNamed(arg, listedIn(await storeGet<Last | null>($, 'mm.last', null)))
      if (found.length > 1) return severalClients(arg, found)
    }
    // The pane it opens is the one /mm opens, so the list under the client's part is brought up to date too.
    // In a terminal session, or with the feed not answering, the client's part is still shown. (Not while
    // the bridge is paused: /mm view then shows what the last sync stored, as it always has.)
    if (await pausedHere($)) return refreshSelf($, true)
    // S2: when the last sync stored this thread's client, its part opens at once from that, and the list is
    // brought up to date after; the part is drawn again (and the note for Claude added) only if that changed it.
    let said = ''
    try {
      if (await ownIn($, listedIn(await storeGet<Last | null>($, 'mm.last', null)))) said = await refreshSelf($, true)
    } catch {
      // a stored record this version cannot draw: as before, the list first
    }
    if (said) {
      // (a refresh that fails leaves the list as it was, and the pane says so: L3)
      await (press ? refreshList($) : sync($)).catch(err => refreshFailed($, err))
      await refreshSelf($, false)
      return said
    }
    await sync($).catch(() => {})
    return refreshSelf($, true)
  }
  if (verb === 'unlink') {
    const me = await selfId($)
    // (each map changed over a fresh copy: this thread's own entries come off, nothing else is touched)
    await patchStore<Record<string, string>>($, 'mm.links', {}, (links, stored) => {
      const had = Object.keys(links).length
      for (const k of Object.keys(links)) if (links[k] === me) delete links[k]
      return Object.keys(links).length !== had || !stored
    })
    if (me && (await storeGet<Record<string, Pin>>($, 'mm.pins', {}))[me]?.byUs) await mcpJson($, 'ccd_sidebar', 'set_pinned', { session_id: me, pinned: false })
    await patchStore<Record<string, Pin>>($, 'mm.pins', {}, (pins, stored) => {
      if (!(me in pins) && stored) return false
      delete pins[me]
    })
    if (me) {
      await claim($, undefined, me)
      // Unlinking is final for linking by itself: this thread is never auto-linked again, to any client.
      const at = await $.clock.now()
      await patchStore<Record<string, number>>($, 'mm.unlinked', {}, unlinked => {
        unlinked[me] = at
        capped(unlinked)
      })
      // And its own name comes back.
      const own = (await storeGet<Record<string, string>>($, 'mm.titles', {}))[me]
      if (own !== undefined) {
        await mcpJson($, 'ccd_session_mgmt', 'set_session_title', { session_id: me, title: own })
        await patchStore<Record<string, string>>($, 'mm.titles', {}, titles => {
          if (titles[me] !== own) return false
          delete titles[me]
        })
      }
      // The link is dropped, and so is the note that the person took our pin off it: it is no client's thread now.
      await pinAgain($, me)
      // (0.7.68) and what it said it waits on: an unlinked thread is never pinned for it
      if (await dropDeclared($, me)) await clearWait($, owOf($), me, 'cleared')
      // (0.7.70) nor held unpinned for a scheduled run
      await dropRunWait($, me)
    }
    // (0.6.0) and it has no current project: nothing counts it to a client until something says so again
    await clearCurrent($, me)
    await drawTrack($, 'set')
    return 'This thread is no longer linked to a client.'
  }

  // (0.7.10) a client's own archived thread, brought back (it sends nothing to anyone; the app may ask the person first)
  if (verb === 'restore') return restoreCommand($, arg)

  // The pane: this thread's client on top when it is a waiting client's thread, the list under it. It opens
  // at once from what the last sync stored, and the list is brought up to date after (S2).
  // (0.7.106) A verb the bridge does not know, from anyone but the person (Claude through the tool, above all): the list of commands,
  // and nothing done. The person's own /mm with a word it does not know still opens the list, as it always has.
  if (by !== 'person' && verb !== 'queue' && verb !== 'link' && verb !== 'start' && verb !== 'update') return unknownCommand(verb)
  if (verb !== 'link' && verb !== 'start' && verb !== 'update') return showList($, press)
  // (0.5.12) /mm start all, typed by the person (anyone else was refused above): Start all's words in the prompt box (0.5.25)
  if (verb === 'start' && arg.toLowerCase() === 'all') return startAllWords($)
  const feed = await fetchFeed($)
  // The name is settled before anything is touched: no client, or more than one, does nothing at all.
  // (any client the pane lists, in the list or in one of the two groups under it; for `link`, any client
  // the feed knows, by name or by id: `linkable`)
  const lists = buildLists(feed, await $.clock.now())
  const queue = [...lists.queue, ...lists.teammate]
  const found = verb === 'link' ? linkable(arg, queue, feed) : clientsNamed(arg, queue)
  // a client the feed knows only by its id gets its name before any sentence uses it
  for (const [n, f] of found.entries()) if (!f.client) found[n] = { ...f, client: await nameOfId($, f.projectId) }
  if (found.length > 1) return severalClients(arg, found)
  const named = found[0]
  if (!named) return verb === 'link' ? noFeedClient(arg) : noClient(arg)
  // ⛔ Only the person moves a client or a thread, and only the person undoes their own unlink. For anyone
  // else (Claude through the tool, a /mm that is not the person's) `link` is refused here, before
  // anything is written, when this thread is one the person unlinked, when it is already another client's,
  // or when the client is already linked to another thread that is still there (review of 79cbc596, F4).
  // A thread that is nobody's may still be linked to a client that has no thread.
  // (0.5.9, Rob 10-15: "You should be able to relink these when you're asked to") And a client the bridge linked
  // by itself (`mm.auto`) may be moved here: that link is not the person's. The thread it had is given back on the
  // next sync (`mm.released`: its own name, our pin off). ⛔ A client the person linked is still refused.
  /** For anything but the person: a thread the client may be taken from because the app says it is gone. */
  let allowed: string | undefined
  /** This thread is another client's: the sentence, the client's name wherever it can still be read. */
  const ownedBy = async (owner: string, me: string): Promise<string> => {
    const pin = (await storeGet<Record<string, Pin>>($, 'mm.pins', {}))[me]
    const here = await desktopOnly(async () => asThread(await mcpJson($, 'ccd_session_mgmt', 'get_session', { session_id: 'self' })), null)
    // the client's name wherever it can still be read; failing all of that, the sentence names no one
    const other = ownerName(owner, queue, pin, here?.title) || 'another client'
    return `This thread is ${other}'s. Only the person can move it: they type /mm link ${named.client}.`
  }
  if (verb === 'link' && by !== 'person') {
    const me = await selfId($)
    if (me && me in (await storeGet<Record<string, number>>($, 'mm.unlinked', {}))) {
      return `This thread was unlinked by the person. Only they can link it again: they type /mm link ${named.client} here.`
    }
    const links = await storeGet<Record<string, string>>($, 'mm.links', {})
    const owner = me ? ownerOf(me, links) : undefined
    if (owner !== undefined && owner !== named.projectId) return ownedBy(owner, me)
    // (a thread the app says is gone, or archived, holds nothing; one it cannot answer for is still there)
    // (0.5.9) a thread the bridge linked by itself passes here: the write below takes the client from it only while
    // the store, read after the sync, still says the bridge made that link (`autoNow`, M3)
    const holder = links[named.projectId]
    if (holder !== undefined && holder !== me && (await storeGet<Auto>($, 'mm.auto', {}))[named.projectId]?.sid !== holder) {
      if ((await lookup($, holder)) !== 'gone') return alreadyHas(named.client)
      allowed = holder
    }
  }
  const pass = await reconcile($, feed)
  const { last, pairs } = pass
  const pid = named.projectId
  const it = listedIn(last).find(i => i.projectId === pid)
  // (a client on none of the three lists is one `link` alone may name)
  if (!it && verb !== 'link') return noClient(arg)
  // The person typed it: /mm start asks for a new thread and /mm update updates the existing one, whatever
  // the row recommends (only a thread that already has this is not sent it again). (0.5.25) /mm start puts the
  // person's words for it in the prompt box, as Start does (the client's chip where the app gives only spawn_task).
  if (it && verb === 'start') return started($, feed, pass, await startFor($, it, pass, true))
  if (it && verb === 'update') {
    const { said } = await updateThread($, feed, it, pass, { typed: true })
    return typeof said === 'string' ? said : said.text
  }
  const me = await selfId($)
  if (!me) return 'Linking a thread works in the desktop app\'s Code tab only.'
  // (0.7.28) this thread is a scheduled task's run, as the sync above found: never a client's thread
  if (Object.hasOwn(await storeGet<Record<string, number>>($, 'mm.scheduled', {}), me)) return 'This thread is a scheduled task\'s run, so it is not linked to a client.'
  await forgetUnlink($, me)
  /** (0.5.9) For anything but the person: the bridge's own link for the client as the store has it now (the sync above may have moved it). */
  const autoNow = by !== 'person' ? (await storeGet<Auto>($, 'mm.auto', {}))[pid]?.sid : undefined
  /** The thread that had the client when this one took it. */
  let had: string | undefined
  let refused = false
  /** (0.5.9, L5) The client this thread became meanwhile, for anything but the person. */
  let ownerNow: string | undefined
  await patchStore<Record<string, string>>($, 'mm.links', {}, links => {
    const holder = links[pid]
    if (by !== 'person') {
      // ⛔ (0.5.9) checked again on the fresh copy: this thread is not now another client's (L5), and a client the
      // person linked to another thread meanwhile stays there (M3): only a gone thread, or one the bridge linked
      // by itself as the store says after the sync, gives it up
      const owner = ownerOf(me, links)
      if (owner !== undefined && owner !== pid) {
        ownerNow = owner
        return false
      }
      if (holder !== undefined && holder !== me && holder !== allowed && holder !== autoNow) {
        refused = true
        return false
      }
    }
    // ⛔ a thread is one client's: linked here by hand, it is no longer any other client's
    for (const k of Object.keys(links)) if (links[k] === me && k !== pid) delete links[k]
    had = holder !== me ? holder : undefined
    links[pid] = me
  })
  if (ownerNow !== undefined) return ownedBy(ownerNow, me)
  if (refused) return alreadyHas(named.client)
  // (0.5.9) the thread the bridge had linked the client to by itself is given back on the next sync
  // (0.7.11) unless it is a thread of another Claude profile: the client goes back to it there
  const given = had
  if (by !== 'person' && given !== undefined && given === autoNow && !awayThread(last, pid, given)) {
    await patchStore<string[]>($, 'mm.released', [], released => {
      if (released.includes(given)) return false
      released.push(given)
      released.splice(0, Math.max(0, released.length - REMEMBER_MAX))
    })
  }
  await claim($, pid, me)
  // (0.6.0) the thread's current project is the client it was linked to
  await setCurrent($, me, { pid, how: 'link', at: await $.clock.now() })
  // ⛔ Only the person's own link stamps: one Claude or anything else made is not pinned ahead of the cap.
  if (it && by === 'person') await stamp($, pid, me)
  else if (!it) {
    // A client with nothing waiting: linked, and nothing more. No stamp (nothing was acted on, so nothing
    // pins). The bridge's record of this thread, when it has one, is now this client's: the sync takes our
    // pin off and the thread's name says this client is clear, instead of naming the client it was.
    const client = named.client
    await patchStore<Record<string, Pin>>($, 'mm.pins', {}, pins => {
      if (!pins[me]) return false
      pins[me] = { ...pins[me], projectId: pid, client }
    })
  }
  await reconcile($, feed, pairs)
  await drawTrack($, 'link')
  return `This thread is now ${(it ?? named).client}'s. ${await refreshSelf($, true)}`
}

/**
 * A prompt that begins `[mm-link <project id>]` links this thread to that client: a chip the person
 * started opens its new thread with exactly that.
 * (0.5.8) A thread start_session opened, or a card the person started, gets its first message in the app's wrapper
 * (`Background (…):\n…\n\nTask:\n<prompt>`, or `Task (…):\n<prompt>` for a fork): the prompt is the task part, and
 * the marker counts at its start as it does at the start of the message (`promptOf`).
 * ⛔ Only at the very start of the prompt, only for a project the person's last feed carried, and only
 * when the prompt is the person's own (`composer`, `bridge`, `sdk`), or the app's own delivery of a started
 * thread's task in its `Task (…):` wrapper (`auto-continuation`). Another Claude session's message, a
 * channel, a scheduled task, a task notification or anything else is ignored, as is a marker anywhere
 * else in the text. (Update's kickoff needs no marker: the press that sent it wrote the link.)
 * ⛔ It never forgets an unlink record and never stamps: a thread the person unlinked stays unlinked, and a
 * thread that is another client's stays theirs.
 * ⛔ A client that already has a thread keeps it, with ONE exception: the thread that opens with exactly
 * the prompt of a chip the bridge minted for that client (Start thread, /mm start) was started from that
 * chip, and it takes the client. The thread the client had is given back on the next sync: its own title,
 * our pin off. No other thread ever takes a client this way. (0.5.25) Nor does the thread that opens with exactly a
 * kickoff the mm tool's `kickoffs` handed Claude for that client (`mm.kickoffs`): the model started it on the person's
 * own words, as the person once started a chip.
 * (0.5.9) And one more: a client the bridge linked by itself (`mm.auto`) is taken by any thread that opens with its
 * marker. The marker is the person's own act, so the link becomes theirs (out of `auto`), and the thread the bridge
 * had linked is given back on the next sync, as above. A client the person linked keeps its thread exactly as before.
 * ⛔ Each map is changed over a fresh copy (patchStore), and the link is checked again a moment later
 * (settleLater): a dozen threads started together each keep their own (B1).
 * R5 (0.5.2): every running thread mints its own copy of a client's chip, and they share one prompt. A copy
 * started after the client already has a newer linked thread (another copy, or any other thread, took the
 * client since the chip was minted) does not link and does not take the client, and the answer is the sentence its
 * kickoff gets. So does a marker for a client that already has another linked thread, with no chip. (0.6.0) That
 * sentence is `secondThreadSentence`: the thread stays the client's as a SECOND thread (its current project is the
 * client), leaves the reply package to the primary, loads the client's skill and waits for the person.
 * Answers that sentence, or undefined.
 */
async function linkFromMarker($: EngineInterface, text: string, origin: string | undefined): Promise<string | undefined> {
  const { prompt, task } = promptOf(text)
  const projectId = MARKER.exec(prompt)?.[1]
  if (!projectId || !origin || !(PERSON_ORIGINS.has(origin) || (origin === STARTED_TASK_ORIGIN && task))) return undefined
  const last = await storeGet<Last | null>($, 'mm.last', null)
  const inFeed = Array.isArray(last?.projects) ? last.projects : (last?.items ?? []).map(i => i.projectId)
  if (!inFeed.includes(projectId)) return undefined
  const me = await selfId($)
  if (!me) return undefined
  // (0.5.10) this session's pair first: the thread's start is on record no later than its marker (a session's
  // first message comes before its timer's first write)
  await recordSelf($).catch(() => {})
  // ⛔ This thread declared this client: the bridge never links it by itself to another one (B3), whatever
  // becomes of the link this prompt makes. Kept whether or not it links (an unlinked thread, another
  // client's thread).
  let markedNow = false
  await patchStore<Record<string, string>>($, 'mm.marked', {}, marked => {
    if (marked[me] === projectId) return false
    delete marked[me]
    marked[me] = projectId
    capped(marked)
    markedNow = true
  })
  // (0.5.10) and when, in a map of its own (`mm.marked` keeps its form: a thread still running 0.5.9 reads it), the
  // first time this thread was marked for this client. A marker with no time on record (one 0.5.9 made) is not
  // evidence for R1b; it counts everywhere else as before.
  const at = await $.clock.now()
  await patchStore<Record<string, number>>($, 'mm.markedAt', {}, times => {
    if (!markedNow && typeof times[me] === 'number') return false
    delete times[me]
    times[me] = at
    capped(times)
  })
  // (0.6.0) the thread's current project is the client its marker named, linked or not: its pane and its time
  await setCurrent($, me, { pid: projectId, how: 'marker', at }).catch(() => null)
  if (me in (await storeGet<Record<string, number>>($, 'mm.unlinked', {}))) return undefined
  const now = await $.clock.now()
  const chips = await chipsOf($, now)
  // the chip this thread was started from: the one for this client whose prompt is this prompt, to the letter
  // ((0.5.8) the task part, when the app wrapped it)
  // (0.5.25) or the kickoff the mm tool handed Claude, which the model started on the person's own words
  const chip = [...chips].reverse().find(c => c.projectId === projectId && c.prompt.trim() === prompt.trim()) ?? (await handedFor($, projectId, prompt, now))
  // What this thread has: the kickoff it opened with. From the chip, what the chip carried; with no chip
  // on record, only when its prompt is exactly the kickoff that would be sent now.
  const it = listedIn(last).find(i => i.projectId === projectId)
  // (0.7.44) compared without the top-level step a new thread's prompt carries (`withoutTopLevelStep`): what it has is the same
  const sig = chip ? chip.signature : it && kickoffText(it) === withoutTopLevelStep(prompt).trim() ? signatureOf(it) : undefined
  // ⛔ (0.7.9) and, when that kickoff asked the thread to build the package (case 6: it carried what the client has now,
  // and the client has mail and no package), that it did (`Sent.prep`): the package the new thread then builds is its
  // own work, never sent to it as new (as `updateThread` records a press)
  const has: Sent | undefined = sig === undefined ? undefined : { sid: me, sig, at: now, ...(it && sig === signatureOf(it) && asksForPrep(it) ? { prep: true as const } : {}) }
  // (0.7.160) the queued tickets that kickoff names are given to this thread (departments.ts)
  const givenIt = () =>
    projectId === INTERNAL_OPS
      ? noteKickoffGiven([...(it ? [it] : []), ...partsOf(last).filter(isSalesOwn).map(p => p.item)], prompt, me, deptDeps($, me, at).patch).catch(() => {})
      : undefined
  /** The thread the client had, when this one takes it by the chip rule. */
  let had: string | undefined
  /** Whether this thread is the client's once the link is written (it may have been already). */
  let ours = false
  /** (R5) Another linked thread has the client: this one is a stale copy, or a marker with no chip. */
  let taken = false
  /**
   * (0.5.9) The thread the bridge linked the client to by itself, as the store has it now: a marker takes the client
   * from it (Rob, 10-15: the threads he started for five clients stayed unlinked while R1's links to their older
   * threads held them).
   */
  const autoHolder = (await storeGet<Auto>($, 'mm.auto', {}))[projectId]?.sid
  const link = () =>
    patchStore<Record<string, string>>($, 'mm.links', {}, links => {
      // decided on the fresh copy: whose this thread is, and who holds the client, NOW
      const owner = ownerOf(me, links)
      if (owner !== undefined && owner !== projectId) return false
      const holder = links[projectId]
      // a chip takes the client only from the thread it had when it was minted (none, or the old one R3 hands over
      // from); (0.5.9) any marker takes it from a thread the bridge linked by itself, which is given back on the next
      // sync. ⛔ A thread the person linked keeps the client (R5: the stale copy's sentence).
      if (holder !== undefined && holder !== me && (!chip || holder !== chip.had) && holder !== autoHolder) {
        taken = true
        return false
      }
      ours = true
      if (holder === me) return false
      had = holder
      links[projectId] = me
    })
  // Checked again 1 to 3 seconds later, once: gone (another session's write met this one, or the engine
  // could not lock the store in time), and the thread is not one the person unlinked since, and no other
  // thread took the client by the chip rule (this one is then on the list of threads given back): written
  // again. A client another thread holds now is left with it, unless the bridge linked that one by itself.
  settleLater($, me, async () => {
    // (only a link this prompt made or found: one it was refused is never written later)
    if (!ours || me in (await storeGet<Record<string, number>>($, 'mm.unlinked', {}))) return
    const released = await storeGet<string[]>($, 'mm.released', [])
    if (Array.isArray(released) && released.includes(me)) return
    const auto = await storeGet<Auto>($, 'mm.auto', {})
    const acted = await storeGet<Acted>($, 'mm.acted', {})
    let again = false
    await patchStore<Record<string, string>>($, 'mm.links', {}, links => {
      const holder = links[projectId]
      const owner = ownerOf(me, links)
      if (holder === me || (owner !== undefined && owner !== projectId)) return false
      // a holder is taken from only while the store says the bridge linked it by itself, and (0.5.9, review of
      // 54a0437d, L1) while the person has not acted on it
      if (holder !== undefined && (auto[projectId]?.sid !== holder || acted[projectId]?.sid === holder)) return false
      links[projectId] = me
      again = true
    })
    if (!again) return
    await claim($, projectId, me)
    if (has && !(await storeGet<Record<string, Sent>>($, 'mm.sent', {}))[projectId]) await putSent($, projectId, has)
    await givenIt()
  })
  await link()
  if (!ours) {
    if (!taken) return undefined
    // (0.6.0) the client's primary keeps the client: this thread is its second thread, and is told so (verbatim)
    const named = listedIn(last).find(i => i.projectId === projectId)?.client
    const client = named ? cleanName(named) : await nameOfStored($, projectId)
    const holder = (await storeGet<Record<string, string>>($, 'mm.links', {}))[projectId]
    const title = holder ? await primaryTitleOf($, projectId, holder, true).catch(() => '') : ''
    const skill = (await skillList($)).find(x => x.project_id === projectId && x.kind === 'client')?.skill_key
    return secondThreadSentence(client, titleForClaude(title), skill)
  }
  // ⛔ (0.7.11) A thread of another Claude profile is never given back: it is the client's own thread in that profile,
  // and the client goes back to it there (`mm.profileLinks`). Given back, it would lose its pin and its name the next
  // time that profile synced, and the client would look thread-less there.
  if (had !== undefined && !awayThread(last, projectId, had)) {
    const given = had
    await patchStore<string[]>($, 'mm.released', [], released => {
      if (released.includes(given)) return false
      released.push(given)
      released.splice(0, Math.max(0, released.length - REMEMBER_MAX))
    })
  }
  // the person started this: the link is theirs, not one the bridge made by itself
  await claim($, projectId, me)
  if (has) await putSent($, projectId, has)
  await givenIt()
  if (chip) {
    // The person started it: the chip is spent. Every chip for the client is superseded, this one's copies in
    // other threads too (they share its prompt: which copy was clicked cannot be told), for each thread that
    // minted one to withdraw on its own tick (a started chip answers that it was started, and is forgotten).
    await patchChips($, now, fresh => {
      for (const c of fresh) if (c.projectId === projectId) c.superseded = true
      return fresh
    })
    // (0.5.4, C4) a chip used here, with Do it here in the thread that holds it, is withdrawn at once; one used
    // with Start goes from its thread on that thread's next chips pass
    void chipsPass($)
  }
  // The new link pins and names itself now, not at the next five-minute sync (R3: it takes the pin, and the
  // thread the client had is given back).
  await askSync($).catch(() => {})
  return undefined
}

// ---------------------------------------------------------------- (0.6.0) every client thread linked, the pane always open with tracked time
//
// Rob, 2026-10-25: "I think we need the side panel to be open on all bridge-connected threads... anytime a team member
// is talking about a client, the bridge connects, even if there's more than one thread per client... It also gives them
// confirmation that their current work is being tracked." (the whole quote is at the top of ./track.ts)
//
// Each thread on this computer has a CURRENT PROJECT (`mm.current`, by the app's thread id, or `cli:<session id>` for a
// terminal session): whatever told the bridge last, the latest word winning. A skill the thread loaded (the Skill tool,
// looked up in OW's skill map), the feed's rows for the thread's sessions, its [mm-link] marker, /mm link, the person's
// press on the band, or the thread being the client's linked thread (`primary`). A client still has ONE linked thread,
// its PRIMARY (`mm.links`: the pin, the name, Update, chips, Start and the reply package are its alone, exactly as
// before); every other thread whose current project is the client is a SECOND thread: never pinned, renamed or sent
// anything, and never the place a package is picked up. A skill load or a band press makes the thread the client's
// primary only when the client has none and the thread declared no other client, through R1's own path (`mm.auto`
// first, then the link); it never takes a client from another thread (only the person's /mm link moves one).
// The pane (`mm-queue`) opens by itself for the thread's current project: its Tracking part first (the time OW tracked
// to the project today and this week, across all its threads: `/api/ext/client-time`), then the client part (in a
// second thread under one dim line naming the primary), then the list. The status line says what the thread is
// counted to.
// ⛔ Drawing and opening the pane read only: the feed, the skill map, the client's time, and the pickup VIEW
//    (`GET /reply-package?format=pickup`, which records nothing: OW's route only reads). Nothing here picks up, claims
//    or holds a reply package, calls `POST /reply-package/pickup`, or adds a note for Claude: the one note a press on
//    the band adds is the person's own act (`pressTrack`), through `$.session.append`, which starts no turn.
// ⛔ Never in a run nobody watches: a session that is not the person's (`claude -p`), one with MM_UNATTENDED=1, or one
//    whose first prompt begins `SINGLE-SESSION` opens no pane by itself.

const authHeaders = async ($: EngineInterface): Promise<Record<string, string>> => ({ Authorization: `Bearer ${await token($)}`, ...CLIENT_HEADER, ...(await machineHeader($)) })

/**
 * (0.7.23, Rob 2026-11-05: "it should be everything that should be pinned, and there should be another indicator, like a
 * green light beside it, to show if it is or not.") The sync's pin report to OW (`POST /api/ext/bridge-pins`, `pinReport`),
 * for the team's daily "Pins by person" image. Sent only when it differs from the last one sent (its hash, without `at`), or
 * PIN_REPORT_EVERY_MS after that one; at most once a sync. A 404 or 405 (an OW without the route yet) is not asked again for
 * PIN_REPORT_MISSING_MS; any other failure, or no answer within APP_WAIT_MS, is tried again at the next sync. ⛔ Never throws
 * into the sync, and the report is never logged or noted anywhere: it goes to OW alone.
 */
async function sendPinReport($: EngineInterface, given: PinReport, now: number): Promise<void> {
  try {
    const kept = await storeGet<unknown>($, 'mm.pinReport', {})
    const was: PinReportSent = kept && typeof kept === 'object' && !Array.isArray(kept) ? (kept as PinReportSent) : {}
    if (Number(was.missingUntil) > now) return
    // (0.7.80) and the last failed open on this computer, within a day (`openFailureFor`): a new one, or its end, is a new report
    const openFailure = openFailureFor(await storeGet<unknown>($, 'mm.openFailed', null), now)
    // (0.7.124) still within what OW takes once it is on (`fitPinReport`: ids come off first, never an item)
    const report: PinReport = openFailure ? fitPinReport({ ...given, open_failure: openFailure }) : given
    const hash = sigHash(JSON.stringify({ items: report.items, extra: report.extra, ...(openFailure ? { open_failure: openFailure } : {}) }))
    if (was.hash === hash && now - (Number(was.at) || 0) < PIN_REPORT_EVERY_MS) return
    const post = async (r: PinReport) => within($, $.http.fetch(`${EXT}/bridge-pins`, { method: 'POST', headers: { ...(await authHeaders($)), 'Content-Type': 'application/json' }, body: JSON.stringify(r) }))
    const asked = await post(report)
    if (!asked.ok) return
    let status = asked.value.status
    let text = asked.value.text
    // ⛔ (0.7.59) an OW from before `refused` answers 400 for it: the same report once more, each `refused` read as `unknown`
    // (`pinReportForOlderOw`), so the rest of the report still reaches the team. Its hash stays the report's own.
    const older = status === 400 ? pinReportForOlderOw(report) : null
    if (older) {
      const again = await post(older)
      if (!again.ok) return
      status = again.value.status
      text = again.value.text
    }
    if (status === 404 || status === 405) {
      await $.store.set('mm.pinReport', { ...(was.hash ? { hash: was.hash, at: was.at } : {}), missingUntil: now + PIN_REPORT_MISSING_MS } satisfies PinReportSent)
      return
    }
    if (status < 200 || status >= 300) return
    // ⛔ (0.7.144) an idle computer's report is not stored: its hash is not kept, and the bridge goes quiet here (`notePinAnswer`)
    if (await notePinAnswer($, String(text ?? ''), now)) return
    await $.store.set('mm.pinReport', { hash, at: now } satisfies PinReportSent)
  } catch {
    // the next sync tries again; nothing of the report is kept or noted
  }
}

/**
 * (0.7.76, Rob 2026-11-24: "Update should have hit as soon as the transcript finished processing") OW's drafts pulse
 * (`GET /api/ext/drafts-pulse`, read-only: a key over the newest reply-draft write and the packages still being built, no id,
 * name or content), asked on the lease holder's tick every PULSE_MS. True when its key moved since the sync it last set off:
 * the tick then syncs at once, and that sync's updates by themselves are chosen at once (a finished package goes at once,
 * `updatePace`). The key that sets off a sync is spent before the sync runs, so a feed that fails is asked again at the
 * five-minute cadence, never every minute. The first key this computer reads is recorded without a sync. A 404 or 405 is
 * not asked again for PULSE_MISSING_MS; any other failure keeps what was there. ⛔ Never throws into the tick.
 */
async function pulsePass($: EngineInterface, now: number): Promise<boolean> {
  yesesWait = 0
  try {
    const kept = await storeGet<PulseKept>($, 'mm.pulse', {})
    if (Number(kept.missingUntil) > now) return false
    // (a tick early by a few seconds, as the first one after a start is, does not wait a whole minute more)
    if (now - (Number(kept.asked) || 0) < PULSE_MS - TEAM_SLACK_MS) return false
    await patchStore<PulseKept>($, 'mm.pulse', {}, p => {
      p.asked = now
    })
    const asked = await within($, $.http.fetch(`${EXT}/drafts-pulse`, { headers: await authHeaders($) }))
    if (!asked.ok) return false
    const r = asked.value
    if (r.status === 404 || r.status === 405) {
      await patchStore<PulseKept>($, 'mm.pulse', {}, p => {
        p.missingUntil = now + PULSE_MISSING_MS
        delete p.okAt
      })
      pulseSeenAt = 0
      return false
    }
    if (r.status < 200 || r.status >= 300) return false
    const body = JSON.parse(r.text) as { ok?: unknown; key?: unknown } | null
    const key = body && body.ok === true && typeof body.key === 'string' && /^[0-9a-f]{8,64}$/.test(body.key) ? body.key : ''
    if (!key) return false
    let moved = false
    await patchStore<PulseKept>($, 'mm.pulse', {}, p => {
      moved = typeof p.synced === 'string' && p.synced !== key
      p.key = key
      p.okAt = now
      p.synced = key
      delete p.missingUntil
    })
    pulseSeenAt = now
    yesesWait = yesCount(body)
    return moved
  } catch {
    // the next tick asks again; the five-minute sync carries on as before
    return false
  }
}

/** (0.7.76) This computer reads an OW that marks a package still being built: its pulse answered in the last PULSE_KNOWN_MS. */
async function knowsBuilding($: EngineInterface, now: number): Promise<boolean> {
  const kept = await storeGet<PulseKept>($, 'mm.pulse', {})
  const okAt = Number(kept.okAt)
  pulseSeenAt = Number.isFinite(okAt) ? okAt : 0
  return Number.isFinite(okAt) && okAt <= now && now - okAt <= PULSE_KNOWN_MS
}

/** (0.7.170) How many of the person's yeses on the HQ dashboard wait for their thread, as this tick's pulse said (`hq_yes`). */
let yesesWait = 0

/**
 * ⛔ (0.7.170) Those yeses, opened here (hqyes.ts), only on the computer the person is on. Autostart off, or no room here or on the
 * server: the Start card. (A pause of the clients' starts does not hold one: it is a single try the person asked for.)
 */
async function yesTick($: EngineInterface): Promise<void> {
  await yesPass($, owOf($), async () => {
    const now = await $.clock.now()
    // (before the first sync it is not known who the person is, so neither which computer they are on: the next minute)
    if (!(await currentMember($)) || (await inUseElsewhere($, owOf($, now), await typedAt($)))) return null
    const folder = await pickFolder($)
    // (a login two people share, with no folder of this person's: nothing may start here, a card neither)
    if (folder.shared && !folder.dir) return null
    const tools = await sessionTools($)
    if (!(await startMissingOn($))) return { tools, no: 'autostart is off here', cwd: folder.dir }
    const room = await roomNow($, now)
    const host = room.room > 0 ? undefined : await serverForStart($, now, room)
    return { tools, no: room.room > 0 || host ? '' : 'no room on this computer now', cwd: folder.dir, host }
  })
}

/** (0.7.76) When this process last saw a pulse answered (`mm.pulse.okAt`, as `pulsePass` or `knowsBuilding` had it): 0, none. */
let pulseSeenAt = 0

/**
 * (0.7.34, Rob 2026-11-07: "if we could see it live in the side panel when something gets assigned to a team member, I could see
 * it pop over to them ... I could see what the teammate's working on") Team now from OW (`GET /api/ext/team-now`, read-only), into
 * the store for every thread here: on the lease holder's tick, TEAM_OPEN_MS while the dropdown is open on this computer,
 * TEAM_CLOSED_MS while it is closed (its line carries the counts); and at once (`force`) when the person opens it. A failure keeps
 * the last read; a 404 or 405 is not asked again for PIN_REPORT_MISSING_MS. ⛔ Never throws into the tick.
 */
async function teamPass($: EngineInterface, force = false): Promise<void> {
  try {
    const now = await $.clock.now()
    const kept = await storeGet<TeamKept>($, 'mm.team', {})
    if (Number(kept.missingUntil) > now && !force) return
    const open = (await storeGet<Panel>($, 'mm.panel', {})).teamNow === true
    // (a tick early by a few seconds, as the first one after a start is, does not wait a whole minute more)
    if (!force && now - (Number(kept.asked) || 0) < (open ? TEAM_OPEN_MS : TEAM_CLOSED_MS) - TEAM_SLACK_MS) return
    await patchStore<TeamKept>($, 'mm.team', {}, t => {
      t.asked = now
    })
    const asked = await within($, $.http.fetch(`${EXT}/team-now`, { headers: await authHeaders($) }))
    if (!asked.ok) return
    const r = asked.value
    if (r.status === 404 || r.status === 405) {
      await patchStore<TeamKept>($, 'mm.team', {}, t => {
        t.missingUntil = now + PIN_REPORT_MISSING_MS
      })
      await drawTeam($)
      return
    }
    if (r.status < 200 || r.status >= 300) return
    const team = teamFrom(JSON.parse(r.text))
    if (!team) return
    const moved = withMoves(team, kept.seen ?? {})
    await patchStore<TeamKept>($, 'mm.team', {}, t => {
      t.asked = now
      t.got = now
      t.team = moved.team
      t.seen = moved.seen
      delete t.missingUntil
    })
    await drawTeam($)
  } catch {
    // the next tick asks again; the dropdown keeps the last read
  }
}

/**
 * (0.7.85, Rob 2026-11-25: "maybe some of the stats from daily it support image would be cool as well so they can see their hours
 * and parallization score maybe others like total tokens") Today's numbers from OW (`GET /api/ext/day-stats`, read-only), into the
 * store for every thread here: on the lease holder's tick, every STATS_EVERY_MS. The person's own always; the team's when OW
 * answers them (to everyone since OW #821). A failure keeps the last read; a 404 or 405 is not asked again for STATS_MISSING_MS.
 * ⛔ Never throws into the tick; never sends, pins or sounds anything.
 */
async function statsPass($: EngineInterface): Promise<void> {
  try {
    const now = await $.clock.now()
    const kept = await storeGet<StatsKept>($, 'mm.stats', {})
    if (Number(kept.missingUntil) > now) return
    // (a tick early by a few seconds, as the first one after a start is, does not wait ten minutes more)
    if (now - (Number(kept.asked) || 0) < STATS_EVERY_MS - TEAM_SLACK_MS) return
    await patchStore<StatsKept>($, 'mm.stats', {}, t => {
      t.asked = now
    })
    const asked = await within($, $.http.fetch(`${EXT}/day-stats`, { headers: await authHeaders($) }))
    if (!asked.ok) return
    const r = asked.value
    if (r.status === 404 || r.status === 405) {
      await patchStore<StatsKept>($, 'mm.stats', {}, t => {
        t.missingUntil = now + STATS_MISSING_MS
      })
      return
    }
    if (r.status < 200 || r.status >= 300) return
    const stats = statsFrom(JSON.parse(r.text))
    if (!stats) return
    await patchStore<StatsKept>($, 'mm.stats', {}, t => {
      t.asked = now
      t.got = now
      t.stats = stats
      delete t.missingUntil
    })
    await drawStats($)
  } catch {
    // the next tick asks again; the pane keeps the last read
  }
}

/** (0.7.85) This thread's pane catches up with the store's numbers: a redraw only when a newer read is there. */
async function drawStats($: EngineInterface): Promise<void> {
  try {
    const kept = await storeGet<StatsKept>($, 'mm.stats', {})
    const { value: was } = await $.state.get(STATS)
    if ((was?.got ?? 0) === (kept.got ?? 0)) return
    await $.state.set(STATS, { ...(kept.stats ? { stats: kept.stats } : {}), ...(kept.got ? { got: kept.got } : {}) } satisfies MmStats)
  } catch {
    // the next pass draws it
  }
}

/** (0.7.103) A usage read is running in this process (the store's `flight` covers the other processes). */
let usageBusy = false

/**
 * (0.7.103) A thread wants the usage portions read again: its pane opened ('open', unless a read was asked in the last
 * USAGE_OPEN_GAP_MS), or it is open and the last read was asked USAGE_EVERY_MS ago ('tick'). Written once: a want already
 * pending is left as it is. Then this thread's band is drawn from the store. The thread that holds the sync reads it
 * (`usagePass`): a press, and a thread that does not sync, never fetch anything for it. ⛔ Never throws.
 */
async function usageWanted($: EngineInterface, why: 'open' | 'tick'): Promise<void> {
  try {
    if (why === 'open' && (await onTheServer($))) return await usageThere($)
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
 * (0.7.103) One read of `GET /api/ext/usage-portions` with the person's tracker token, waited for USAGE_WAIT_MS: its portions,
 * or null (a 404 or any other status, no token, a failed request, no answer in time, `ok: false`, an answer of another shape).
 * `answered` is false only when the request is still out: when it ends, its `flight` mark goes (`sent` is the mark's time), and
 * what it says is not drawn. ⛔ Never throws.
 */
async function usageRead($: EngineInterface, sent: number): Promise<{ portions: UsagePortions | null; answered: boolean }> {
  try {
    const request = $.http.fetch(`${EXT}/usage-portions`, { headers: await authHeaders($) })
    const asked = await within($, request, USAGE_WAIT_MS)
    if (!asked.ok) {
      const ended = () => {
        patchStore<UsageKept>($, 'mm.usage', {}, u => {
          if (u.flight !== sent) return false
          delete u.flight
        }).catch(() => {})
      }
      request.then(ended, ended)
      return { portions: null, answered: false }
    }
    const r = asked.value
    if (r.status < 200 || r.status >= 300) return { portions: null, answered: true }
    return { portions: portionsFrom(JSON.parse(r.text)), answered: true }
  } catch {
    return { portions: null, answered: true }
  }
}

/**
 * (0.7.103, Rob 2026-12-04: "It could be useful to have an indicator of how much they have left on their portions of GPT and
 * Claude API tokens at the top of their bridge on the side panel.") OW's usage portions (`GET /api/ext/usage-portions`, read-only,
 * the same host and token as every other read), read on the lease holder's tick when a thread wants them (`usageWanted`: a pane
 * opened, or one is open and the last read is 10 minutes old) and USAGE_OPEN_GAP_MS have passed since the last ask, into the
 * store for every thread here, then drawn in this thread's pane (`drawUsage`; every other thread draws it on its next tick).
 * One request in flight at a time: none goes while this process reads, or while another's request is unanswered (`flight`, for
 * at most USAGE_EVERY_MS). A read that fails in any way, or is not answered in USAGE_WAIT_MS, hides the band in every thread
 * until one works. ⛔ Never throws; the tick does not wait on it; never sends, pins or sounds anything.
 */
async function usagePass($: EngineInterface): Promise<void> {
  if (usageBusy) return
  usageBusy = true
  try {
    const now = await $.clock.now()
    const kept = await storeGet<UsageKept>($, 'mm.usage', {})
    const flight = now - (Number(kept.flight) || 0)
    if (flight >= 0 && flight < USAGE_EVERY_MS) return
    if (!usageWantPending(kept, now) || usageSince(kept, now) < USAGE_OPEN_GAP_MS) return
    await patchStore<UsageKept>($, 'mm.usage', {}, u => {
      u.asked = now
      u.flight = now
    })
    const read = await usageRead($, now)
    // (0.7.110) the owner's plans strip, read in the same pass: never on a computer OW says is a teammate's
    const plans = read.portions?.planOnly === false ? null : await plansRead($)
    const at = await $.clock.now()
    await patchStore<UsageKept>($, 'mm.usage', {}, u => {
      u.at = at
      if (read.portions) u.portions = read.portions
      else delete u.portions
      if (plans) u.plans = plans
      else delete u.plans
      if (read.answered && u.flight === now) delete u.flight
    })
    await drawUsage($)
  } catch {
    // the want stays: the next tick reads it
  } finally {
    usageBusy = false
  }
}

/**
 * ⛔ (0.7.184) The plans strip of a thread on the person's server. No thread there syncs (a satellite, or the bridge paused), so no pass
 * reads the plans and the stored copy is from the day the last one did: every plan read "no reading in the last day" while the usage
 * record on that same server was minutes old. So the record is read now, for this thread's pane alone, and nothing is stored. A record
 * that cannot be read: no line, never the old copy's.
 */
async function usageThere($: EngineInterface): Promise<void> {
  const kept = await storeGet<UsageKept>($, 'mm.usage', {})
  const plans = kept.portions?.planOnly === false ? null : await plansRead($)
  await $.state.set(USAGE, { ...(kept.portions ? { portions: kept.portions } : {}), ...(plans ? { plans } : {}), at: await $.clock.now() } satisfies MmUsage)
}

/** (0.7.103) This thread's pane catches up with the store's usage portions: a redraw only when a read ended since (or never drawn). */
async function drawUsage($: EngineInterface, given?: UsageKept): Promise<void> {
  try {
    const kept = given ?? (await storeGet<UsageKept>($, 'mm.usage', {}))
    const { value: was } = await $.state.get(USAGE)
    if (was && (was.at ?? 0) === (kept.at ?? 0)) return
    await $.state.set(USAGE, { ...(kept.portions ? { portions: kept.portions } : {}), ...(kept.plans ? { plans: kept.plans } : {}), ...(kept.at ? { at: kept.at } : {}) } satisfies MmUsage)
  } catch {
    // the next tick draws it
  }
}

/** (0.7.158) System health read (`healthPass`: at most one request per computer when it is due) and drawn in this thread: a redraw only when it says something else. */
async function healthRead($: EngineInterface, force = false, ask = true): Promise<void> {
  const read = ask ? await healthPass($, { ext: EXT, headers: () => authHeaders($) }, force) : undefined
  const kept = read ?? (await storeGet<HealthKept>($, HEALTH_KEY, {}))
  const now = await $.clock.now()
  await $.state.set(HEALTH_AGAIN, healthAgain(kept, now))
  const next = healthShown(kept, now)
  const { value: was } = await $.state.get(HEALTH)
  if (!sameValue(was ?? null, next)) await $.state.set(HEALTH, next)
}

/**
 * (0.7.158) On the tick: every minute in a thread whose dropdown is open, every 5 where it is closed, so an idle thread hardly reads for it.
 * ⛔ Closed, only the thread that does the syncing (`syncs`) asks OW; every other draws what is stored.
 */
async function healthTick($: EngineInterface, syncs: boolean): Promise<void> {
  try {
    const open = (await $.state.get(FOLDS)).value?.health === true
    if (!open && (await $.clock.now()) < (Number((await $.state.get(HEALTH_AGAIN)).value) || 0)) return
    await healthRead($, false, syncs || open)
  } catch {
    // the next tick reads it
  }
}

/** (0.7.169) The HQ dashboard on the tick: asked for by the thread that does the syncing (`syncs`), drawn by every thread from the store when it says something else. */
async function hqTick($: EngineInterface, syncs: boolean): Promise<void> {
  try {
    const now = await $.clock.now()
    if (now < (Number((await $.state.get(HQ_AGAIN)).value) || 0)) return
    const kept = await hqPass($, { ext: EXT, headers: () => authHeaders($) }, syncs)
    await $.state.set(HQ_AGAIN, hqAgain(kept, now))
    const next = hqShown(kept, now)
    const { value: was } = await $.state.get(HQ)
    if (!sameValue(was ?? null, next)) await $.state.set(HQ, next)
  } catch {
    // the next tick reads it
  }
}

/** (0.7.34) This thread's pane catches up with the store's Team now: a redraw only when a newer read is there. */
async function drawTeam($: EngineInterface): Promise<void> {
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
 * (0.7.53, Rob approved 2026-11-11) Working manually in browser from OW (`GET /api/ext/browser-now`), into the store for every thread
 * here: on the lease holder's tick every BROWSER_EVERY_MS, and at once (`force`) after an answer. OW decides what this token sees (a
 * teammate: their own lines and questions; the founder: everyone's lines, never a question) and records a new stretch's question as it
 * answers. A failure keeps the last read; a 404 or 405 (an OW without the route yet) is not asked again for PIN_REPORT_MISSING_MS, and
 * the part is not drawn meanwhile. ⛔ Never throws into the tick, and nothing of the read is logged or noted anywhere.
 */
async function browserPass($: EngineInterface, force = false): Promise<void> {
  try {
    const now = await $.clock.now()
    const kept = await storeGet<BrowserKept>($, 'mm.browser', {})
    if (Number(kept.missingUntil) > now && !force) return
    if (!force && now - (Number(kept.asked) || 0) < BROWSER_EVERY_MS - TEAM_SLACK_MS) return
    await patchStore<BrowserKept>($, 'mm.browser', {}, b => {
      b.asked = now
    })
    const asked = await within($, $.http.fetch(`${EXT}/browser-now`, { headers: await authHeaders($) }))
    if (!asked.ok) return
    const r = asked.value
    if (r.status === 404 || r.status === 405) {
      await patchStore<BrowserKept>($, 'mm.browser', {}, b => {
        b.missingUntil = now + PIN_REPORT_MISSING_MS
      })
      await drawBrowser($)
      return
    }
    if (r.status < 200 || r.status >= 300) return
    const read = parseBrowserNow(JSON.parse(r.text))
    if (!read) return
    await patchStore<BrowserKept>($, 'mm.browser', {}, b => {
      b.asked = now
      b.got = now
      b.read = read
      b.answered = answeredKept(b.answered, now)
      delete b.missingUntil
    })
    await drawBrowser($)
  } catch {
    // the next tick asks again; the pane keeps the last read
  }
}

/**
 * (0.7.53) This thread's pane catches up with the store's Working manually in browser: the last read, the questions answered here
 * left out, lines older than BROWSER_LINE_MS dropped, and this thread's own presses kept. A redraw only when something changed.
 */
async function drawBrowser($: EngineInterface): Promise<void> {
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
async function markBrowser($: EngineInterface, id: string, busy: boolean, error?: string): Promise<void> {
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
 * (0.7.184) Where the person's own new client threads open, changed: the button under Needs you, and `mm open-on`. Their own setting in
 * OW alone (`saveWorkOn`). Once OW has it the line says the new one at once, and a sync is asked for, whose record the starts go by.
 * ⛔ It starts, moves and closes no thread.
 */
async function setOpenOn($: EngineInterface, to: WorkOn): Promise<{ ok: boolean; said: string }> {
  const saved = await saveWorkOn($, { ext: EXT, headers: () => authHeaders($) }, to)
  if (!saved.ok) return saved
  const { value: queue } = await $.state.get(QUEUE)
  if (queue?.openOn && queue.openOn !== to) await $.state.set(QUEUE, { ...queue, openOn: to })
  // (a thread on the server syncs nothing: the person's own computer reads it at its next sync)
  if (!(await onTheServer($))) await askSync($).catch(() => {})
  return saved
}

/** (0.7.184) Which is on, in words: by the last sync, and in a thread on the server, where none runs, by OW's answer now. */
async function openOnSaid($: EngineInterface, last: Last | null): Promise<string> {
  const now = await $.clock.now()
  if (!(await onTheServer($))) return openOnWords(last, now)
  const read = await within($, fetchFeed($)).catch(() => null)
  return read?.ok ? openOnWords({ workOn: workOnOf(read.value.work_on) }, now, true) : OPEN_ON_UNREAD
}

/** (0.7.184) A press on that button is in flight: another does nothing until OW has answered. */
let savingOpenOn = false
async function pressOpenOn($: EngineInterface, to: WorkOn): Promise<void> {
  if (savingOpenOn) return
  savingOpenOn = true
  try {
    await say($, (await setOpenOn($, to)).said)
  } catch {
    // the thread went away while the press was in flight
  } finally {
    savingOpenOn = false
  }
}

/**
 * (0.7.53) A press on a "needs a client" question, or on a stretch of the end-of-day list: `POST /api/ext/browser-answer {question_id,
 * answer, project_id?, from}`. On 200 the question leaves the pane here at once and in every thread's next draw (`mm.browser.answered`),
 * the pane says what was saved (and, the first Personal of the day, the Chrome profile tip), and the part is read again. Anything else:
 * the question says what OW answered, and stays. The person's press alone: nothing reaches a client, and nothing goes to Claude.
 */
async function answerBrowser($: EngineInterface, q: MmBrowserAsk, answer: 'client' | 'internal' | 'personal', choice: MmBrowserChoice | null, from: 'pane' | 'end_of_day'): Promise<void> {
  if (!isUuid(q.id) || answering.has(q.id) || (answer === 'client') !== Boolean(choice)) return
  answering.add(q.id)
  try {
    await markBrowser($, q.id, true)
    const body = JSON.stringify({ question_id: q.id, answer, ...(choice ? { project_id: choice.projectId } : {}), from })
    const asked = await within($, $.http.fetch(`${EXT}/browser-answer`, { method: 'POST', headers: { ...(await authHeaders($)), 'Content-Type': 'application/json' }, body }))
    if (!asked.ok) {
      await markBrowser($, q.id, false, BROWSER_NO_ANSWER)
      return
    }
    const r = asked.value
    if (r.status < 200 || r.status >= 300) {
      await markBrowser($, q.id, false, `Couldn't save: ${refusalText(r)}`)
      return
    }
    let learned = false
    let tip = false
    try {
      const o = JSON.parse(r.text) as { learned?: unknown; suggest_profile?: unknown } | null
      learned = o?.learned === true
      tip = o?.suggest_profile === true
    } catch {
      // saved all the same: the status says so
    }
    const now = await $.clock.now()
    await patchStore<BrowserKept>($, 'mm.browser', {}, b => {
      b.answered = answeredKept({ ...(b.answered ?? {}), [q.id]: now }, now)
    })
    await markBrowser($, q.id, false)
    const saved = savedText(choice ? choice.client : answer === 'internal' ? ANSWER_INTERNAL : ANSWER_PERSONAL, learned, q.site)
    await say($, { text: tip ? `${saved} ${PROFILE_TIP}` : saved, toast: saved })
    await drawBrowser($)
    await browserPass($, true)
  } catch {
    await markBrowser($, q.id, false, BROWSER_NO_ANSWER).catch(() => {})
  } finally {
    answering.delete(q.id)
  }
}

/**
 * (0.6.0) OW's skill map read into `mm.skills` (`GET /api/ext/skill-map`): which project each skill counts time to. A
 * 404 (an OW that does not have the route yet) is not asked again for ROUTE_MISSING_MS; any other failure keeps the map
 * on record. Given APP_WAIT_MS.
 */
async function fetchSkills($: EngineInterface): Promise<void> {
  const now = await $.clock.now()
  try {
    const asked = await within($, $.http.fetch(`${EXT}/skill-map`, { headers: await authHeaders($) }))
    if (!asked.ok) throw new Error('no answer')
    const r = asked.value
    if (r.status === 404) {
      await patchStore<SkillStore>($, 'mm.skills', {}, s => void (s.missingUntil = now + ROUTE_MISSING_MS))
      return
    }
    if (!r.ok) throw new Error(`skill-map HTTP ${r.status}`)
    const map = parseSkillMap(JSON.parse(r.text))
    if (!map) throw new Error('skill-map: not a skill map')
    await $.store.set('mm.skills', { at: now, asOf: map.asOf, skills: map.skills.slice(0, SKILLS_MAX) } satisfies SkillStore)
  } catch {
    await patchStore<SkillStore>($, 'mm.skills', {}, s => void (s.failedAt = now)).catch(() => {})
  }
}

/** (0.6.0) A session with no skill map on record reads it once (`skillsAsked`), unless OW said it has no such route a moment ago. */
async function ensureSkills($: EngineInterface): Promise<void> {
  const s = await skillStore($)
  if (Array.isArray(s.skills) || Number(s.missingUntil) > (await $.clock.now())) return
  const id = await instanceId($)
  if (skillsAsked.has(id)) return
  skillsAsked.add(id)
  await fetchSkills($)
}

/** (0.6.0) The skill map's entry for a skill name, or the one the bridge knows itself. */
async function skillEntry($: EngineInterface, name: string): Promise<SkillEntry | undefined> {
  if (!SKILL_KEY.test(name)) return undefined
  await ensureSkills($)
  const found = (await skillList($)).find(s => s.skill_key === name)
  if (found) return found
  return Object.hasOwn(KNOWN_SKILLS, name) ? { skill_key: name, ...(KNOWN_SKILLS[name] as Omit<SkillEntry, 'skill_key'>) } : undefined
}

/** (0.6.0) The task a worklog-hook command declared: kept on the thread's current project (its time stays the project's word). */
async function declareTask($: EngineInterface, label: string): Promise<void> {
  if (!label || !(await tracks($))) return
  const key = await threadKey($)
  if (!key) return
  const links = await storeGet<Record<string, string>>($, 'mm.links', {})
  const all = await currents($)
  const cur = currentIn(all, links, key, replaceCouldApply(all, links, key) ? await markerRecordsOf($) : undefined)
  if (!cur) {
    pendingTasks.set(key, label)
    return
  }
  if (cur.task === label && cur.at > 0) return
  const now = await $.clock.now()
  await patchStore<Record<string, Current>>($, 'mm.current', {}, all => {
    const was = Object.hasOwn(all, key) ? all[key] : undefined
    if (was && isUuid(was.pid)) {
      if (was.pid !== cur.pid || was.task === label) return false
      all[key] = { ...was, task: label }
    } else all[key] = { pid: cur.pid, how: 'primary', at: now, task: label }
    capped(all, CURRENT_MAX)
  })
  await drawTrack($, 'set')
}

/**
 * (0.6.0) After a skill load or a band press for a client: the thread becomes the client's primary when the client has
 * no linked thread, the thread is no other client's, it declared no other client (its marker, its own declarations,
 * the feed's rows for its sessions), and, for a skill load, the person never unlinked it. Through R1's own path: the
 * bridge's record of the link (`mm.auto`) first, then the link, each over a fresh copy; the sync it asks for pins and
 * names it. ⛔ Never takes a client from another thread, and never in a terminal session (no app thread to link).
 * Answers what the thread is to the client now.
 */
async function maybePrimary($: EngineInterface, me: string, pid: string, how: 'skill' | 'press'): Promise<'primary' | 'second' | 'none'> {
  if (!THREAD_ID.test(me) || !isUuid(pid) || INTERNAL_PROJECTS.has(pid)) return 'none'
  if (await pausedHere($)) return 'none'
  const links = await storeGet<Record<string, string>>($, 'mm.links', {})
  if (links[pid] === me) return 'primary'
  if (links[pid] !== undefined || ownerOf(me, links) !== undefined) return 'second'
  if (how === 'skill' && me in (await storeGet<Record<string, number>>($, 'mm.unlinked', {}))) return 'none'
  const skills = await skillList($)
  const marked = (await storeGet<Record<string, string>>($, 'mm.marked', {}))[me]
  if (marked !== undefined && marked !== pid) return 'second'
  const declared = (await currents($))[me]?.declared ?? []
  if (declared.some(d => d !== pid && isClientProject(d, skills))) return 'second'
  const feedThreads = recent ? feedThreadsOf(recent.feed) : []
  if (feedThreads.length && declaredOther(pid, me, feedThreads, await storeGet<Pairs>($, 'mm.threads', {}), await storeGet<Record<string, string>>($, 'mm.marked', {}))) return 'second'
  if (how === 'press') await forgetUnlink($, me)
  const now = await $.clock.now()
  await patchStore<Auto>($, 'mm.auto', {}, auto => {
    if (auto[pid]?.sid === me) return false
    auto[pid] = { sid: me, miss: 0, made: now }
  })
  let took = false
  await patchStore<Record<string, string>>($, 'mm.links', {}, fresh => {
    if (fresh[pid] !== undefined || ownerOf(me, fresh) !== undefined) return false
    fresh[pid] = me
    took = true
  })
  if (!took) {
    // another session linked the client, or this thread, meanwhile: the record of a link that was not made goes
    const held = (await storeGet<Record<string, string>>($, 'mm.links', {}))[pid]
    if (held !== me) {
      await patchStore<Auto>($, 'mm.auto', {}, auto => {
        if (auto[pid]?.sid !== me) return false
        delete auto[pid]
      }).catch(() => {})
    }
    return held === me ? 'primary' : 'second'
  }
  await askSync($).catch(() => {})
  return 'primary'
}

/** (0.6.0) A skill the main conversation loaded: the thread's current project, and the client's primary when it has none. */
async function skillLoaded($: EngineInterface, raw: unknown): Promise<void> {
  if (!(await tracks($))) return
  const entry = await skillEntry($, skillName(raw))
  if (!entry) return
  const key = await threadKey($)
  if (!key) return
  await setCurrent($, key, { pid: entry.project_id, how: 'skill', at: await $.clock.now() })
  if (entry.kind === 'client') await maybePrimary($, key, entry.project_id, 'skill')
  await drawTrack($, 'set')
}

/**
 * (0.6.0) The time OW tracked to some projects, read into `mm.time` (`GET /api/ext/client-time?project_ids=...`, at most
 * TIME_MAX). Today on every read; the week (and leverage) only for a project read for the first time or whose week is
 * WEEK_EVERY_MS old (OW contract 2026-10-25: a week read for 40 clients takes ~3.5 s), so a read is at most two calls,
 * `periods=today,week` for those and `periods=today` for the rest.
 */
async function fetchTime($: EngineInterface, pids: readonly string[]): Promise<void> {
  const ids = [...new Set(pids.filter(isUuid))].slice(0, TIME_MAX)
  if (!ids.length) return
  const now = await $.clock.now()
  if (Number((await timeMeta($)).missingUntil) > now) return
  const recs = await timeRecords($)
  const withWeek = ids.filter(id => weekIsDue(Object.hasOwn(recs, id) ? recs[id] : undefined, now))
  const todayOnly = ids.filter(id => !withWeek.includes(id))
  if (withWeek.length) await readTime($, withWeek, true)
  if (todayOnly.length && !(Number((await timeMeta($)).missingUntil) > (await $.clock.now()))) await readTime($, todayOnly, false)
}

/**
 * (0.6.0) One call to OW's client-time route, merged into `mm.time` (`mergeTime`: a today-only answer keeps the week and
 * the leverage last read, each period with its own as-of). A 404 (an OW that does not have the route yet) is not asked
 * again for ROUTE_MISSING_MS, and each pane says the numbers are not available yet; any other failure (5xx, no answer
 * in APP_WAIT_MS, an answer of another shape) keeps the numbers on record, marked as not refreshed.
 */
async function readTime($: EngineInterface, ids: readonly string[], week: boolean): Promise<void> {
  let status = 0
  let parsed: ClientTime | null = null
  try {
    // (0.7.0) `with=lines`: each project's quote lines and proposals, each thread's line and each task's (an OW without them answers as before)
    const url = `${EXT}/client-time?project_ids=${ids.join(',')}&periods=${week ? 'today,week' : 'today'}&with=lines`
    const asked = await within($, $.http.fetch(url, { headers: await authHeaders($) }))
    if (asked.ok) {
      status = asked.value.status
      if (asked.value.ok) parsed = parseClientTime(JSON.parse(asked.value.text))
    }
  } catch {
    parsed = null
  }
  const at = await $.clock.now()
  if (status === 404) {
    await patchStore<TimeMeta>($, 'mm.timeMeta', {}, m => void (m.missingUntil = at + ROUTE_MISSING_MS))
    return
  }
  if (!parsed) {
    await patchStore<TimeMeta>($, 'mm.timeMeta', {}, m => void (m.failedAt = at))
    await patchStore<Record<string, TimeRecord>>($, 'mm.time', {}, all => {
      for (const id of ids) all[id] = { ...(Object.hasOwn(all, id) ? all[id] : {}), failedAt: at }
      capped(all, TIME_MAX)
    })
    return
  }
  const got = parsed
  await patchStore<TimeMeta>($, 'mm.timeMeta', {}, m => {
    m.canSeeLeverage = got.viewer.canSeeLeverage
    m.okAt = at
    delete m.missingUntil
  })
  await patchStore<Record<string, TimeRecord>>($, 'mm.time', {}, all => {
    for (const id of ids) {
      const p = got.projects.find(x => x.project_id === id)
      const prev = Object.hasOwn(all, id) ? all[id] : undefined
      delete all[id]
      all[id] = p ? mergeTime(prev, p, at, got.asOf, week) : { at, skipped: true }
    }
    capped(all, TIME_MAX)
  })
}

/**
 * (0.6.0) The thread that polls, after each sync: OW's skill map at most hourly (once one is on record, or a thread
 * here has a current project), and the time of the distinct current projects of this computer's threads active in the
 * last TIME_ACTIVE_MS: those of threads active in the last TIME_HOT_MS first, most recent first, at most TIME_POLL_MAX
 * (OW contract 2026-10-25), in one read (`fetchTime`: today each time, the week every WEEK_EVERY_MS).
 */
async function timePass($: EngineInterface): Promise<void> {
  const now = await $.clock.now()
  const all = await currents($)
  const skills = await skillStore($)
  const using = Array.isArray(skills.skills) || Object.keys(all).length > 0
  const due = !(now - (Number(skills.at) || 0) < SKILLS_EVERY_MS) && !(Number(skills.missingUntil) > now) && !(now - (Number(skills.failedAt) || 0) < SKILLS_RETRY_MS)
  if (using && due) await fetchSkills($)
  const active: Array<{ pid: string; t: number }> = []
  for (const c of Object.values(all)) {
    if (!c || !isUuid(c.pid)) continue
    const t = Math.max(Number(c.act) || 0, Number(c.at) || 0)
    if (now - t <= TIME_ACTIVE_MS) active.push({ pid: c.pid, t })
  }
  const hot = (x: { t: number }): number => (now - x.t <= TIME_HOT_MS ? 1 : 0)
  const pids = [...new Set(active.sort((a, b) => hot(b) - hot(a) || b.t - a.t).map(x => x.pid))].slice(0, TIME_POLL_MAX)
  if (pids.length) await fetchTime($, pids)
}

/**
 * (0.6.0) One project's time, read by this thread for itself: not while what is on record is younger than `fresh`,
 * and at most once in TIME_ASK_EVERY_MS for the project on this computer (`mm.timeAsked`). Drawn again after.
 */
async function timeFor($: EngineInterface, pid: string, fresh = TIME_FRESH_MS): Promise<void> {
  const now = await $.clock.now()
  const rec = (await timeRecords($))[pid]
  if (rec?.at && now - rec.at < fresh) return
  if (Number((await timeMeta($)).missingUntil) > now) return
  let go = false
  await patchStore<Record<string, number>>($, 'mm.timeAsked', {}, asked => {
    if (now - (Number(asked[pid]) || 0) < TIME_ASK_EVERY_MS) return false
    asked[pid] = now
    for (const [k, t] of Object.entries(asked)) if (!(now - Number(t) < 3_600_000)) delete asked[k]
    go = true
  })
  if (!go) return
  await fetchTime($, [pid])
  await drawTrack($, 'data')
}

/** (0.6.0) A thread whose project was just set reads its time TIME_DEBOUNCE_MS later: a change meanwhile starts the wait again. */
async function askTime($: EngineInterface, pid: string): Promise<void> {
  const id = await instanceId($)
  timeWaits.get(id)?.cancel()
  try {
    const wait = $.clock.after(TIME_DEBOUNCE_MS, () => {
      timeWaits.delete(id)
      void timeFor($, pid).catch(() => {})
    })
    timeWaits.set(id, wait)
  } catch {
    // no timer here: read now
    await timeFor($, pid)
  }
}

/** (0.6.0) A terminal session's own project's time, at session start and after each turn, at most every TERMINAL_TIME_MS. */
async function terminalTime($: EngineInterface): Promise<void> {
  if ((await $.env.get('CLAUDE_CODE_ENTRYPOINT')) === 'claude-desktop' || !(await tracks($))) return
  const cur = await currentFor($, await knownKey($))
  if (!cur) return
  const now = await $.clock.now()
  const s = await sessOf($)
  if (now - (Number(s.asked) || 0) < TERMINAL_TIME_MS) return
  await setSess($, { asked: now })
  await timeFor($, cur.pid, TERMINAL_TIME_MS)
}

/**
 * (0.6.0) The client part in a thread `refreshSelf` draws none for: a second thread of a client, or the client's
 * primary while the bridge's own link (the person has not acted on it). As `showClient` draws it, with no note for
 * Claude: drawn when what it shows changed (`partSig`), emptied when the thread has no client any more.
 * ⛔ The pickup VIEW only (`GET ...&format=pickup`): it records nothing at OW; nothing here picks a package up.
 */
async function drawPart($: EngineInterface, key: string, pid: string, client: boolean): Promise<void> {
  const id = await instanceId($)
  const links = await storeGet<Record<string, string>>($, 'mm.links', {})
  const drawn = partsDrawn.get(id) ?? ''
  if (pid && client && links[pid] === key && (await storeGet<Auto>($, 'mm.auto', {}))[pid]?.sid !== key) {
    // the person's own link: refreshSelf draws its part and its note, as before
    partsDrawn.delete(id)
    return
  }
  const it = pid && client ? listedIn(await storeGet<Last | null>($, 'mm.last', null)).find(i => i.projectId === pid) : undefined
  const sig = it ? `${pid}\n${partSig(it)}` : ''
  if (sig === drawn) {
    // (0.7.42) the same package, but perhaps not the same version of it: the part follows the newest
    if (it) await freshenPackage($, it, true)
    return
  }
  partsDrawn.set(id, sig)
  if (it) await showClient($, it, true)
  else if (drawn) await clearClient($)
}

/**
 * (0.6.0) The pane opened by itself for this thread's current project. Not in a session that is not the person's, one
 * with MM_UNATTENDED=1, or one whose first prompt began `SINGLE-SESSION`; and not again for a project whose pane the
 * person closed in this session (another project opens it again). A list the last sync stored is drawn in it at once.
 * ⛔ Opens and draws only: no pickup, no claim, no hold.
 */
async function autoPane($: EngineInterface, pid: string, title: string): Promise<void> {
  const s = await sessOf($)
  if (!(await tracks($)) || !opensBySelf(s, pid, (await $.env.get('MM_UNATTENDED')) === '1')) return
  await listShown($)
  try {
    await openPane($, title)
  } catch {
    return
  }
  await setSess($, { opened: pid, ...(s.closed !== undefined ? { closed: undefined } : {}) })
}

/** (0.6.0) The list as the last sync stored it, drawn in a pane that has none yet (no feed call, no app call). */
async function listShown($: EngineInterface): Promise<void> {
  try {
    const { value: queue } = await $.state.get(QUEUE)
    if (queue && Array.isArray(queue.rows)) return
    const last = await storeGet<Last | null>($, 'mm.last', null)
    if (last && Array.isArray(last.items)) await drawStored($, last, await $.clock.now())
  } catch {
    // the next sync draws it
  }
}

/**
 * (0.6.0) This thread's Tracking part, the pane's title, the status line and the band's line, worked out again from
 * what is stored; when its current project is first set, or changes, the pane opens for it (`autoPane`), its client
 * part is drawn, and its time is read (`askTime`, or the terminal's own read). ⛔ Never sends, never picks anything up.
 */
async function drawTrack($: EngineInterface, why: TrackWhy): Promise<void> {
  try {
    if (!(await tracks($))) return
    const key = await threadKey($)
    const s = await sessOf($)
    const now = await $.clock.now()
    const links = await storeGet<Record<string, string>>($, 'mm.links', {})
    const all = key ? await currents($) : {}
    const cur = key ? currentIn(all, links, key, replaceCouldApply(all, links, key) ? await markerRecordsOf($) : undefined) : undefined
    const skills = await skillList($)
    const pid = cur?.pid ?? ''
    const kind = pid ? kindOf(pid, skills) : 'client'
    const client = pid !== '' && isClientProject(pid, skills)
    let track: MmTrack = { pid: '', client: '', title: 'Needs you', lines: [] }
    let status: string | undefined
    /** (0.7.0) The line band this thread shows (none unless its work matches no line on the quote). */
    let ask: MmLineAsk = { show: false }
    const changed = pid !== '' && pid !== s.handled
    if (cur && pid) {
      const name = await projectName($, pid, kind, skills)
      const time = (await timeRecords($))[pid]
      const meta = await timeMeta($)
      const { mine, openable } = await sessionsOf($, key)
      const lines = trackLines({ client: name, task: cur.task, time, missing: Number(meta.missingUntil) > now, canSeeLeverage: meta.canSeeLeverage === true, mine, openable })
      const holder = client ? links[pid] : undefined
      const second = holder !== undefined && holder !== key ? secondLine(name, shownText(await primaryTitleOf($, pid, holder, changed || why === 'start' || why === 'attach'), 80) || 'another thread') : undefined
      // (0.7.5) and when its numbers are from, for the pane's one `Updated` line where it has no list
      const at = timeAsOf(time)
      track = { pid, client: name, title: name, lines, ...(second ? { second } : {}), ...(at ? { at } : {}) }
      const here = thisThread(time?.p, mine)
      // (0.7.0) the line this thread's minutes count toward, as OW says
      const line = lineOfThread(time?.p, mine)
      status = trackStatus({ client: name, task: cur.task, minutes: here.minutes, counted: here.counted, line: statusLineTitle(line?.line, time?.p) })
      ask = await lineAsk($, { pid, name, client, task: cur.task, line, p: time?.p, s })
      // (0.7.141) and, once per stop that pins, Claude's note to stop and ask (`stopNote`)
      await stopNote($, { pid, name, client, s })
    } else status = trackStatus({ nudge: s.prompts >= NUDGE_AFTER && !s.notClient })
    const { value: was } = await $.state.get(TRACK)
    if (!sameValue(was ?? null, track)) await $.state.set(TRACK, track)
    // the pane this thread opened by itself takes the project's name once it is known better (an open id retitles)
    const retitle = pid !== '' && !changed && was?.pid === pid && was.title !== track.title && s.opened === pid
    await putStatus($, 'track', status)
    await refreshNudge($, !pid && s.prompts >= NUDGE_AFTER && !s.notClient)
    await refreshLineAsk($, ask)
    await drawPart($, key, pid, client)
    if (pid && (changed || why === 'start' || why === 'attach' || why === 'press' || why === 'link')) {
      await setSess($, { handled: pid })
      if (why !== 'press' && why !== 'link') await autoPane($, pid, track.title)
      if (changed) {
        if ((await $.env.get('CLAUDE_CODE_ENTRYPOINT')) === 'claude-desktop') await askTime($, pid)
        else await terminalTime($)
      }
    } else if (retitle) await autoPane($, pid, track.title)
    else if (!pid && s.handled) await setSess($, { handled: undefined })
  } catch {
    // the pane and the status line are a convenience: they never break a sync, a prompt or a command
  }
}

// ---------------------------------------------------------------- (0.7.0) the line a thread's work counts toward
// Rob, 2026-10-26: "If it's something that's a new scope, it would be showing up on a new line. That probably should
// trigger the thread to ask for approval to create the new line, or ask if it would be reconciled. It could also show
// the other potential lines that could be reconciled to and ask for confirmation... Generally, before we work on
// something, we're going to reply to the client and let them know it's new scope, but this might not always be the
// case if it's a quick fix."
// So when OW says a client's thread's work matches no line on the quote (`unmatched`, `maybe_new_scope`), the band asks
// which line it counts toward (the candidate lines, New scope, Hour bank, Not now), and Claude gets ONE note asking it
// to put the same question to the person. A press adds the one note its button names. `mm line`, `mm propose` and
// `mm bank` act on the answer: the only writes here, each the person's or Claude's explicit call.
// ⛔ Never a model turn: notes go in through `$.session.append`, which starts none. Never anything to a client: a
//    proposal is an OW ticket waiting for the client's yes, and OW adds the line only after it.
// ⛔ Only in a person's session (not MM_UNATTENDED=1, not a SINGLE-SESSION run), only for a client (never Massmarket's
//    own projects), and only for the task label OW counted the minutes under: a line worked out for an older label is
//    not asked about again under a new one.

/** (0.7.0) The line band's state, written when it changed. */
async function refreshLineAsk($: EngineInterface, ask: MmLineAsk): Promise<void> {
  const { value: was } = await $.state.get(LINE)
  if (!ask.show) {
    if (was?.show) await $.state.set(LINE, { show: false })
    return
  }
  if (!sameValue(was ?? null, ask)) await $.state.set(LINE, ask)
}

/** (0.7.0) The person answered the line band, or put it off: hidden for this project and task label in this session. */
async function lineAnswered($: EngineInterface, key: string): Promise<void> {
  const s = await sessOf($)
  await setSess($, { lineDone: [...(s.lineDone ?? []).filter(k => k !== key), key].slice(-LINE_KEYS_MAX) })
  await $.state.set(LINE, { show: false })
}

/** (0.7.0) A press on the line band: the one note its button names (none for Not now), the band hidden, drawn again. */
async function pressLineAsk($: EngineInterface, what: { line: MmLineChoice } | 'new' | 'bank' | 'later'): Promise<void> {
  try {
    const { value: ask } = await $.state.get(LINE)
    if (!ask?.show || !ask.key) return
    const client = cleanName(ask.client) || 'the client'
    if (typeof what === 'object') {
      const c = (ask.candidates ?? []).find(x => x.line_key === what.line.line_key)
      if (!c || !LINE_KEY.test(c.line_key)) return
      await noteForClaude($, lineNote(client, forClaude(c.title), c.line_key))
    } else if (what === 'new') await noteForClaude($, newScopeNote(client))
    else if (what === 'bank') {
      // (0.7.1) Prepaid hours, offered only where the band drew it (a band stored by 0.7.0: where it had a bank)
      if (!(ask.prepaid ?? Boolean(ask.bank))) return
      await noteForClaude($, bankNote(client))
    }
    // ⛔ (0.7.141, scope stops; spec B5) Not now is recorded at OW, so the time after it still counts toward a stop. Fire and
    // forget: started before the band hides, awaited after it, and a failure never stops the band from hiding or shows an error
    const told = what === 'later' ? notNowPost($, ask).catch(() => {}) : undefined
    await lineAnswered($, ask.key)
    await drawTrack($, 'set')
    await told
  } catch {
    // nothing to tell: the band stays as it was
  }
}

/**
 * ⛔ (0.7.141, scope stops; spec B5) `POST /api/ext/scope-line/not-now`: the person put the line band off (Not now) for this
 * client and task label in this session. Only from the band (a person's session, a client: `lineAsk` shows it nowhere else).
 * Its answer is not read: OW counts the session's time on the client from now on toward a `no_line` stop.
 */
async function notNowPost($: EngineInterface, ask: MmLineAsk): Promise<void> {
  const pid = ask.pid ?? ''
  const key = ask.key ?? ''
  if (!isUuid(pid) || !key.startsWith(`${pid}|`)) return
  const session_id = await instanceId($)
  if (!session_id || session_id.length > 200) return
  const task_label = key.slice(pid.length + 1).slice(0, 200)
  const signal = ask.signal === 'maybe_new_scope' ? 'maybe_new_scope' : 'unmatched'
  const body = JSON.stringify({ project_id: pid, session_id, ...(task_label ? { task_label } : {}), signal })
  await within($, $.http.fetch(`${EXT}/scope-line/not-now`, { method: 'POST', headers: { ...(await authHeaders($)), 'Content-Type': 'application/json' }, body }))
}

// ---------------------------------------------------------------- (0.7.141) the new-scope stop in the client's own thread

/**
 * ⛔ (0.7.141, scope stops; spec B4, addendum B4a) `mm stop ours [<id8>] -- <why>`: the extra time on a line past what the
 * client was told is still the quoted work, so it is ours (Rob's earlier ruling: time over an estimated line is ours, not an
 * overage). Answers the viewer's open `line_over` stop on this thread's client at OW (`POST /api/ext/scope-stop/answer`), which
 * takes its pin off. ⛔ Sends nothing to a client.
 */
async function stopCommand($: EngineInterface, arg: string): Promise<string> {
  const WHY = `Say in one line why the extra time is still the quoted work: mm stop ours -- <why> (10 to 300 characters).`
  const parsed = stopOursArgs(arg)
  if (!parsed) return WHY
  const ctx = await lineContext($, false)
  if (typeof ctx === 'string') return 'This thread is not linked to a client, so there is no stop to answer here.'
  const client = ctx.client
  // only stops that still pin: one already answered is not offered again
  const mine = (await stopsOfClient($, ctx.pid)).filter(stopPins)
  const over = mine.filter(st => st.reason === 'line_over')
  if (!over.length) {
    if (mine.some(st => st.reason === 'no_line')) return `Your open stop on ${client} is for work on no quote line, so mm stop ours does not answer it. Link the work to a line (mm line <line_key>) or record the new scope (mm propose <title> -- <why> -- <N>h).`
    return `You have no open stop on ${client} for a line past its hours, so nothing was recorded.`
  }
  let stop: ScopeStop | undefined
  if (parsed.id8) {
    stop = over.find(st => st.ticketId.startsWith(parsed.id8))
    if (!stop) return `None of your open stops on ${client} starts with ${parsed.id8}. Yours: ${stopList(over)}.`
  } else if (over.length > 1) return `You have ${over.length} open stops on ${client} for lines past their hours: ${stopList(over)}. Say which one: mm stop ours <id8> -- <why>.`
  else stop = over[0]
  if (!stop) return `You have no open stop on ${client} for a line past its hours, so nothing was recorded.`
  const why = parsed.why
  const chars = [...why].length
  if (chars < STOP_WHY_CHARS.min || chars > STOP_WHY_CHARS.max) return WHY
  const UNREACHABLE = 'OW could not be reached, so nothing was recorded. Try again in a minute.'
  try {
    const body = JSON.stringify({ ticket_id: stop.ticketId, answer: 'ours', why })
    const asked = await within($, $.http.fetch(`${EXT}/scope-stop/answer`, { method: 'POST', headers: { ...(await authHeaders($)), 'Content-Type': 'application/json' }, body }))
    if (!asked.ok) return UNREACHABLE
    const r = asked.value
    if (r.status === 200) return `Recorded: the extra time on "${stop.lineTitle ?? ''}" is ours. The stop is answered and its pin is off.`
    if (r.status >= 400 && r.status < 500) {
      const said = owSaid(r.text)
      if (said) return `OW did not record it: ${said}`
    }
    return UNREACHABLE
  } catch {
    return UNREACHABLE
  }
}

/** (0.7.0) What `mm line`, `mm propose` and `mm bank` act on: this thread's client, its lines as last read, its task. Or a sentence saying why not. */
async function lineContext($: EngineInterface, needLines: boolean): Promise<{ pid: string; client: string; p: TimeProject | undefined; task: string | undefined } | string> {
  const key = await threadKey($)
  const cur = await currentFor($, key)
  if (!cur) {
    // (0.7.64) an older thread of a client whose newer thread replaced it: loading the skill again would not change that
    const was = key ? await replacedChecked($, await currents($), await storeGet<Record<string, string>>($, 'mm.links', {}), key) : undefined
    if (was) {
      const listed = listedIn(await storeGet<Last | null>($, 'mm.last', null)).find(i => i.projectId === was.pid)?.client
      const name = (listed ? cleanName(listed) : '') || (await nameOfStored($, was.pid)) || 'this client'
      return `This thread was replaced for ${name} by a newer thread, which has the client's link. Run this there, or type /mm link ${name} here to make this thread the client's again.`
    }
    return 'This thread is not tracked to a client yet: load the client\'s project skill first, then try again.'
  }
  const skills = await skillList($)
  if (!isClientProject(cur.pid, skills)) return 'This thread is Massmarket\'s own work: there is no client quote to count it toward.'
  const client = cleanName(await projectName($, cur.pid, 'client', skills)) || 'this client'
  let p = (await timeRecords($))[cur.pid]?.p
  if (needLines && !p?.lines) {
    await fetchTime($, [cur.pid]).catch(() => {})
    p = (await timeRecords($))[cur.pid]?.p
  }
  return { pid: cur.pid, client, p, task: cur.task }
}

/** (0.7.0) After an answer: the band for the thread's label is done, and the client's numbers are read again (at most once a minute). */
async function afterLineAnswer($: EngineInterface, pid: string, task: string | undefined, reread: boolean): Promise<void> {
  try {
    await lineAnswered($, lineAskKey(pid, task))
    if (reread) await timeFor($, pid, 0)
    await drawTrack($, 'set')
  } catch {
    // the next read shows it
  }
}

/**
 * (0.7.0) `mm line <line_key> [move]` and `mm bank [move]`: this thread's work counted toward one of its client's lines.
 * A thread working an OW ticket (its task label starts with the ticket's 8 hex digits) links the ticket to the line
 * (`POST /api/ext/scope-line/link`: all the ticket's time counts there); any other thread is given the hook command
 * that declares the line in its task label (minutes count from then on). ⛔ Sends nothing to a client.
 */
async function lineCommand($: EngineInterface, arg: string, bank: boolean): Promise<string> {
  const ctx = await lineContext($, true)
  if (typeof ctx === 'string') return ctx
  // (0.7.1) a client OW says has no prepaid hours left: nothing to count it to
  if (bank && ctx.p?.prepaid_hours_left === 0) return noPrepaidText(ctx.client)
  const words = arg.split(/\s+/).filter(Boolean)
  const move = words.some(w => w.toLowerCase() === 'move')
  const lines: ScopeLine[] | undefined = ctx.p?.lines
  if (!lines) return `The Onboarding Wizard does not list ${ctx.client}'s quote lines yet, so nothing was changed.`
  let line: ScopeLine | undefined
  if (bank) {
    line = bankLine(ctx.p)
    if (!line) return noBankText(ctx.client)
  } else {
    const want = words.find(w => w.toLowerCase() !== 'move') ?? ''
    line = lines.find(l => l.line_key.toLowerCase() === want.toLowerCase())
    if (!line) {
      const known = lines.slice(0, 8).map(l => `${l.line_key} (${forClaude(l.title, 40)})`).join(', ')
      const asked = LINE_KEY.test(want) ? want : 'That'
      return known ? `${asked} is not one of ${ctx.client}'s lines. Its lines: ${known}.` : `${ctx.client} has no lines on record; ask the person, or propose new scope.`
    }
  }
  const title = forClaude(line.title) || line.line_key
  const id8 = ticketOf(ctx.task)
  if (!id8) {
    await afterLineAnswer($, ctx.pid, ctx.task, false)
    return declareLineText({ key: line.line_key, title, task: ctx.task, windows: await onWindows($) })
  }
  try {
    const body = JSON.stringify({ line_key: line.line_key, ticket_id: id8, ...(move ? { move: true } : {}), link_source: 'member' })
    const asked = await within($, $.http.fetch(`${EXT}/scope-line/link`, { method: 'POST', headers: { ...(await authHeaders($)), 'Content-Type': 'application/json' }, body }))
    if (!asked.ok) return `Couldn't link ticket ${id8} to ${title}: the Onboarding Wizard did not answer.`
    const r = asked.value
    if (r.status === 409 && !move) {
      const said = owSaid(r.text)
      return `Ticket ${id8} is on another line${said ? ` (the Onboarding Wizard said: ${said})` : ''}. To move it to ${title}, call the mm tool with "line ${line.line_key} move".`
    }
    if (r.status !== 200) return `Couldn't link ticket ${id8} to ${title}: ${refusalText(r)}.`
    await afterLineAnswer($, ctx.pid, ctx.task, true)
    return linkedText(id8, title)
  } catch (err) {
    return `Couldn't link ticket ${id8} to ${title}: ${errorText(err)}`
  }
}

/**
 * (0.7.0) `mm propose <title> -- <why>`: new scope for this thread's client, recorded at OW as a proposed line
 * (`POST /api/ext/scope-proposal`, a ticket waiting for the client's yes). Answers the hook command that counts the
 * work to the proposal. ⛔ Sends nothing to a client: Massmarket tells the client before it bills the work.
 * (0.7.1, Rob 2026-10-26, decision_log 99395076) `-- <N>h` gives Claude's estimate and ` urgent` says the work is
 * costing the client money right now; OW answers how it goes (`mode`, `settle`, `reason`), and the answer says whether
 * Claude carries on (small or urgent: the next reply tells the client) or pauses the new part until the client's yes.
 * An OW that gives no mode gets 0.7.0's answer. Still nothing to a client from here: the next reply does that.
 */
async function proposeCommand($: EngineInterface, arg: string): Promise<string> {
  const args = proposalArgs(arg)
  if (!args) return 'Give the new scope a title: mm propose <title> -- <why> -- <N>h (the words the client would see on a quote, one line on why, then your estimate in hours; add " urgent" when it is).'
  if (args.badEstimate) return BAD_ESTIMATE
  const ctx = await lineContext($, false)
  if (typeof ctx === 'string') return ctx
  try {
    const sid = await instanceId($)
    // ⛔ (0.7.141, scope stops; spec B4) the viewer's open stop on this client, when there is one, is answered by the proposal
    const stop = proposeStop(await stopsOfClient($, ctx.pid))
    const send = (withStop: boolean) => {
      const body = JSON.stringify({
        project_id: ctx.pid, title: args.title, why: args.why,
        ...(args.estimate !== undefined ? { estimate_hours: args.estimate } : {}),
        ...(args.urgent ? { urgent: true } : {}),
        ...(SESSION_ID.test(sid) ? { session_id: sid } : {}),
        ...(withStop && stop ? { scope_stop_id: stop.ticketId } : {}),
      })
      return authHeaders($).then(h => within($, $.http.fetch(`${EXT}/scope-proposal`, { method: 'POST', headers: { ...h, 'Content-Type': 'application/json' }, body })))
    }
    let asked = await send(true)
    // ⛔ (0.7.141, addendum B4b) OW refused the stop's id (a 400 that names it): the same proposal once more without it, so the
    // proposal is never lost; stored, the answer says it is not tied to the stop, in OW's words
    let untied = ''
    if (stop && asked.ok && asked.value.status === 400 && /scope_stop/i.test(asked.value.text)) {
      untied = owSaid(asked.value.text) || refusalText(asked.value)
      asked = await send(false)
    }
    if (!asked.ok) return `Couldn't propose new scope for ${ctx.client}: the Onboarding Wizard did not answer.`
    const r = asked.value
    if (r.status !== 200 && r.status !== 201) return `Couldn't propose new scope for ${ctx.client}: ${refusalText(r)}.`
    const tied = (text: string): string => `${text}${stopAdds(r.text, ctx.client, stop ? untied : null)}`
    const got = JSON.parse(r.text) as { ok?: unknown; ticket_id?: unknown; ticket_id8?: unknown; title?: unknown; existing?: unknown; mode?: unknown; settle?: unknown; reason?: unknown; estimate_hours?: unknown } | null
    const id8 = typeof got?.ticket_id8 === 'string' && TICKET8.test(got.ticket_id8) ? got.ticket_id8.toLowerCase() : isUuid(got?.ticket_id) ? got.ticket_id.slice(0, 8).toLowerCase() : ''
    if (!got || got.ok === false || !id8) return `Couldn't propose new scope for ${ctx.client}: the Onboarding Wizard's answer had no ticket.`
    const title = typeof got.title === 'string' && forClaude(got.title) ? got.title : args.title
    await afterLineAnswer($, ctx.pid, ctx.task, true)
    const windows = await onWindows($)
    const mode = modeOf(got.mode)
    // an OW that does not settle new scope yet: 0.7.0's answer
    if (!mode) return tied(proposedText({ title, client: ctx.client, id8, existing: got.existing === true, windows }))
    const owEstimate = typeof got.estimate_hours === 'number' && Number.isFinite(got.estimate_hours) && got.estimate_hours > 0 ? got.estimate_hours : undefined
    return tied(recordedText({
      title, client: ctx.client, id8, existing: got.existing === true, windows, mode, settle: settleOf(got.settle), reason: reasonOf(got.reason),
      estimate: owEstimate ?? args.estimate, limit: ctx.p?.small_limit_hours,
    }))
  } catch (err) {
    return `Couldn't propose new scope for ${ctx.client}: ${errorText(err)}`
  }
}

/**
 * ⛔ (0.7.68, Rob 2026-11-23: "it depends on what the question is and how important it is I answer it. you almost always end with
 * a question. we can probably come up with some rules around what types of questions need answering." Then, of Claude's
 * recommended four kinds, the approved recommendation: "Yes, build it".) `mm waiting <type> -- <question>`: this client's thread
 * says its work stops until the person answers that question (`ANSWER_TYPES`: send, money, only-you, risk), and the bridge pins
 * it from its next sync until they answer (`reconcile`). `mm waiting clear` takes it back. A newer declaration replaces the one
 * before. ⛔ (0.7.155, Rob 2026-12-22: "it doesn't really matter where the session is running from. If it needs the team member, it needs
 * to be pinned on the device they're on") Any thread may say it: a client's, a non-client one (`loose`: pinned once for the question, never
 * renamed, never unpinned by the bridge), and one on the server. It is stored on this computer (`mm.waiting`) and in OW under the
 * person's own token (waits.ts), which is how the bridge in the app they are using finds it.
 */
async function answerCommand($: EngineInterface, arg: string): Promise<string> {
  // (0.7.70) a thread that waits on a scheduled run, not on the person. (0.7.115) The Queued state: `queued`, or the older `scheduled`
  const there = await satelliteHere($)
  const queued = /^(?:queued|scheduled)\b/i.test(arg.trim())
  if (queued && there) return SATELLITE_TEXT
  const me = there ? await serverSelf($) : await selfId($)
  // ⛔ (0.7.181) a server thread the app draws nothing for: its question is kept there under its session, and the server pins it (lane-waits.ts)
  const lane = me ? '' : await laneHere($)
  if (queued) return lane ? laneRunCommand($, lane, arg) : runWaitCommand($, arg)
  const asked = answerArgs(arg)
  if (typeof asked === 'string') return asked
  if (lane) {
    if ('clear' in asked) {
      await dropLaneWait($, lane)
      await dropLaneRun($, lane)
      return LANE_WAIT_CLEARED
    }
    const at = await $.clock.now()
    if (!(await keepLaneWait($, lane, { type: asked.type, ask: asked.ask, at, ...(asked.pkg ? { pkg: asked.pkg } : {}) }))) return LANE_WAIT_NOT_KEPT
    await forgetGone($, lane)
    // (0.7.182) a question replaces a wait on runs, as on a computer: the thread waits on the person now
    await dropLaneRun($, lane)
    return laneWaitNoted(ANSWER_LABEL[asked.type])
  }
  if ('clear' in asked) {
    if (me) {
      // (0.7.70) both: what it said it waits on, a question or a run
      const had = await dropDeclared($, me)
      const hadRun = await dropRunWait($, me)
      if (had || there) await clearWait($, owOf($), me, 'cleared')
      if (!there && (had || hadRun)) await askSync($).catch(() => {})
    }
    return ANSWER_CLEARED
  }
  if (!me || !THREAD_ID.test(me)) return ANSWER_NO_THREAD
  // the client the thread is linked to; on the server, where no link is kept, the one it loaded the skill or opened with the marker of
  const linkedTo = there ? currentIn(await currents($), {}, me)?.pid ?? currentIn(await currents($), {}, `cli:${await instanceId($)}`)?.pid : ownerOf(me, await storeGet<Record<string, string>>($, 'mm.links', {}))
  const last = await storeGet<Last | null>($, 'mm.last', null)
  // (an internal project the last sync flagged, or the pin record says is one, is no client's)
  const internal = linkedTo !== undefined && (INTERNAL_PROJECTS.has(linkedTo) || listedIn(last).some(i => i && i.projectId === linkedTo && i.internal === true) || (await storeGet<Record<string, Pin>>($, 'mm.pins', {}))[me]?.internal === true)
  const pid = linkedTo !== undefined && isUuid(linkedTo) && !internal ? linkedTo : undefined
  const at = await $.clock.now()
  const said: Declared = { type: asked.type, ask: asked.ask, at, ...(pid ? {} : { loose: true as const }), ...(asked.pkg ? { pkg: asked.pkg } : {}) }
  await forgetGone($, me)
  await patchStore<Record<string, Declared>>($, 'mm.waiting', {}, fresh => {
    // (0.7.190) a step that needs a click stands before it until its answer
    fresh[me] = withOwn(declaredIn(fresh, me), said)
    capped(fresh)
  })
  // ⛔ (0.7.155) and to OW, under this thread: the person may be on another computer or in another profile, or this thread on the server
  const mine = there ? undefined : await lookup($, me)
  const ow = await openWait($, owOf($), me, said, { projectId: pid, title: (typeof mine === 'object' ? mine.title : '') || ((await declaredTask($)) ?? '') })
  if (there && !ow) {
    // nothing else reads this server's own record: it is not kept as if someone would
    await dropDeclared($, me)
    return ANSWER_NOT_SENT
  }
  if (ow) {
    await patchStore<Record<string, Declared>>($, 'mm.waiting', {}, fresh => {
      const own = ownAsk(declaredIn(fresh, me))
      if (!own || own.at !== at) return false
      fresh[me] = withOwn(declaredIn(fresh, me), { ...own, ow })
    })
  }
  if (there) return answerNotedThere(asked.type)
  // (0.7.70) a question for the person replaces a wait on a run: the thread waits on them now
  await dropRunWait($, me)
  // (the pin goes on at the sync this asks for, within the minute, not at the next five-minute one)
  await askSync($).catch(() => {})
  return answerNoted(asked.type)
}

/**
 * ⛔ (0.7.70, Rob 2026-11-24: "When we're waiting for a scheduled run before something needs me again, it should probably unpin
 * and then only repin after the run goes or it fails.") `mm waiting scheduled <when>[, <when>] ticket <id> -- <what>`: this linked
 * thread (a client's or an internal project's) waits only on scheduled runs that are set up, each noting its result on that OW
 * ticket. Stored on this computer alone (`mm.runwait`) with what its client has for the viewer now (the last sync's item,
 * `baselineOf`), so anything newer ends it; the pin pass takes the bridge's pin off and re-pins on a needs-you result or a missed
 * run. A newer wait replaces the one before, and replaces a question the thread declared (`mm.waiting`). `waiting clear` and an
 * unlink take it back.
 */
async function runWaitCommand($: EngineInterface, arg: string): Promise<string> {
  const now = await $.clock.now()
  const asked = runWaitArgs(arg, now)
  if (typeof asked === 'string') return asked
  const me = await selfId($)
  if (!me || !THREAD_ID.test(me)) return RUN_WAIT_NO_THREAD
  const linkedTo = ownerOf(me, await storeGet<Record<string, string>>($, 'mm.links', {}))
  const pid = linkedTo && isUuid(linkedTo) ? linkedTo : undefined
  const last = await storeGet<Last | null>($, 'mm.last', null)
  const it = pid ? listedIn(last).find(i => i && i.projectId === pid) : undefined
  // (an item a bridge before 0.7.70 stored has no ticket ids: the first pass takes the baseline instead, `RunWait.base`)
  const known = !it || Array.isArray(it.taskIds) || it.tasks === 0
  const wait: RunWait = {
    what: asked.what, ticket: asked.ticket, at: now, runs: asked.runs.map(at => ({ at })), ...(known ? { base: baselineOf(it) } : {}), ...(pid ? { project: pid } : {}),
    tag: asked.tag, ...(asked.fails.length ? { fails: asked.fails } : {}),
  }
  await patchStore<Record<string, RunWait>>($, 'mm.runwait', {}, fresh => {
    // (0.7.84) stored as the pass reads it back (`runWaitsOf`), its keys in that order
    fresh[me] = runWaitsOf({ [me]: wait })[me] ?? wait
    capped(fresh)
  })
  if (await dropDeclared($, me)) await clearWait($, owOf($), me, 'cleared')
  // (the pin comes off at the sync this asks for, within the minute)
  await askSync($).catch(() => {})
  // ⛔ (0.7.140) a thread of an internal project keeps its pin while it is Queued, as a thread linked to no project does
  const nonClient = pid !== undefined && (INTERNAL_PROJECTS.has(pid) || it?.internal === true || (await storeGet<Record<string, Pin>>($, 'mm.pins', {}))[me]?.internal === true)
  return pid && !nonClient ? runWaitNoted(wait) : runWaitNotedUnlinked(wait)
}

/**
 * ⛔ (0.7.182, Rob 2026-12-27: "im not sure why it doesnt work same as bridge here that should have been automatic") The same words in one
 * of the person's own server threads: kept there under its session, in place of a question it asked, and the server's job moves the pin.
 */
async function laneRunCommand($: EngineInterface, lane: string, arg: string): Promise<string> {
  const now = await $.clock.now()
  const asked = runWaitArgs(arg, now)
  if (typeof asked === 'string') return asked
  const wait: RunWait = { what: asked.what, ticket: asked.ticket, at: now, runs: asked.runs.map(at => ({ at })), tag: asked.tag, ...(asked.fails.length ? { fails: asked.fails } : {}) }
  if (!(await keepLaneRun($, lane, wait))) return LANE_WAIT_NOT_KEPT
  await dropLaneWait($, lane)
  return laneRunNoted(wait)
}

/**
 * (0.7.70) Each wait's runs that are due and not reported yet: the first note on the wait's ticket at or after the run's time
 * (`runReport`, OW's read-only `GET /api/ext/ticket-status?ticket_id=`), one read per ticket per pass, at most RUN_READS_MAX.
 * ⛔ (0.7.84) Only a note with the wait's words is a run's report (`RunWait.tag`; a wait from before 0.7.84 has none, and its first
 * note counts, as it did), and a report that says a fail word (`failWordsOf`) marks the run failed (`WaitRun.fail`).
 * ⛔ A read that fails finds nothing: a run past its grace whose report the bridge cannot read pins its thread again, since
 * unproven is pinned (Rob 2026-11-18: "I want things pinned that aren't running properly until we know they are"). Never throws.
 */
async function readRunReports($: EngineInterface, waits: Record<string, RunWait>, now: number): Promise<void> {
  const notes = new Map<string, string | null>()
  for (const w of Object.values(waits)) {
    for (const [i, r] of w.runs.entries()) {
      if (Number.isFinite(r.seen) || r.at > now) continue
      if (!notes.has(w.ticket)) {
        if (notes.size >= RUN_READS_MAX) return
        notes.set(w.ticket, await ticketNotes($, w.ticket))
      }
      // (0.7.84) the note with the wait's words, and whether it (or another of the run's) says a fail word
      const found = runReport(notes.get(w.ticket), w, r, w.runs[i + 1]?.at)
      if (found.seen !== undefined) r.seen = found.seen
      if (found.fail) r.fail = found.fail
    }
  }
}

/** (0.7.70) A ticket's `resolution_notes` as OW gives them, or null (no answer, not 200, not readable). */
async function ticketNotes($: EngineInterface, ticket: string): Promise<string | null> {
  try {
    const asked = await within($, $.http.fetch(`${EXT}/ticket-status?ticket_id=${encodeURIComponent(ticket)}`, { headers: await authHeaders($) }))
    if (!asked.ok || asked.value.status !== 200) return null
    const body = JSON.parse(asked.value.text) as { ticket?: { ticket_id?: unknown; resolution_notes?: unknown } } | null
    const t = body && typeof body === 'object' ? body.ticket : undefined
    if (!t || typeof t !== 'object' || (typeof t.ticket_id === 'string' && t.ticket_id.toLowerCase() !== ticket)) return null
    return typeof t.resolution_notes === 'string' ? t.resolution_notes : null
  } catch {
    return null
  }
}

/**
 * ⛔ (0.7.68; 0.7.168: a `send` is only noted as answered here) The person's own prompt in this thread (`PERSON_ORIGINS`), at or after its declaration: they answered, so the
 * declaration goes, and the sync it asks for takes the bridge's pin off when the feed does not pin the thread. Nothing is read
 * from the prompt. A bridge update, another session's message or a schedule never answers it.
 * (0.7.155) On the server too, and OW is told, so no app of theirs goes on pinning it. Answers what Claude is told of a question this
 * thread took over from another (`Declared.via`), or undefined. ⛔ A press on a card (SIGNED_GO) leaves such a question standing: the
 * line cannot ride on it.
 */
async function answeredHere($: EngineInterface, text: string, command = false): Promise<string | undefined> {
  // (0.7.181) a server thread's own question, kept by its session: none on any other computer. ⛔ What the server types there itself is no
  // answer: a slash command (/reload-plugins, /rename), or its memory guard's line
  if (!command && !text.startsWith(LANE_GUARD_LEAD)) await laneAnswered($).catch(() => {})
  const held = await storeGet<Record<string, Declared>>($, 'mm.waiting', {})
  if (!held || typeof held !== 'object' || Array.isArray(held) || !Object.keys(held).length) return undefined
  const there = await satelliteHere($)
  const me = there ? await serverSelf($) : (await knownSelf($)) || (await selfId($))
  if (!me || !Object.hasOwn(held, me)) return undefined
  const via = held[me]?.via
  if (via && SIGNED_GO.test(text.trim())) return undefined
  const now = await $.clock.now()
  let dropped = false
  let noted = false
  await patchStore<Record<string, Declared>>($, 'mm.waiting', {}, fresh => {
    const d = fresh[me]
    // ⛔ (0.7.190) a step that needs a click is answered by its box, not by a prompt; and what waits behind it is kept for its turn
    if (!d || Number(d.at) > now || d.click !== undefined) return false
    // ⛔ (0.7.168) a go to send is over once the turn it starts ends, every box in it clicked: noted, and kept (`answeredTurnEnded`)
    if (d.type === 'send') {
      if (d.answered !== undefined) return false
      fresh[me] = { ...d, answered: now }
      noted = true
      return
    }
    delete fresh[me]
    dropped = true
  })
  if (!dropped && !noted) return undefined
  // (not waited for: the prompt goes in now, and a clear OW did not take is sent again)
  if (dropped) void clearWait($, owOf($), me, 'answered')
  if (!there) await askSync($).catch(() => {})
  return via ? `[mm-bridge] ${via}` : undefined
}

/**
 * ⛔ (0.7.168, Rob 2026-12-24: "this unpinned before the messages sent", "unpin and task clering shouldnt happen until after i click last
 * approval") This thread's turn ended: a `send` the person answered (`Declared.answered`) is over with the turn that acted on it, since
 * a turn cannot end while a box in it is open. A question the thread asked since is a new one and stands. A go typed while an earlier
 * turn ran waits a moment for the turn it may start. ⛔ A turn that failed (an error, a refusal) sent nothing for certain: the pin stays.
 */
async function answeredTurnEnded($: EngineInterface, e: { reason?: unknown; durationMs?: unknown }): Promise<void> {
  if (e.reason === 'error' || e.reason === 'refusal') return
  // (0.7.181) a server thread's own question goes by the same rule (lane-waits.ts)
  const lane = await laneAnswer($)
  if (lane) {
    if (turnActedOn(lane.at, await $.clock.now(), Number(e.durationMs))) return dropLaneWait($, lane.id, lane.at)
    $.clock.after(NEXT_TURN_MS, () => {
      if (!turnOpen) void dropLaneWait($, lane.id, lane.at).catch(() => {})
    })
    return
  }
  const held = declaredOf(await storeGet<unknown>($, 'mm.waiting', {}))
  if (!Object.values(held).some(d => ownAsk(d)?.answered !== undefined)) return
  const there = await satelliteHere($)
  const me = there ? await serverSelf($) : (await knownSelf($)) || (await selfId($))
  const at = me ? ownAsk(held[me])?.answered : undefined
  if (!me || at === undefined) return
  const drop = async (): Promise<void> => {
    if (!(await dropDeclared($, me, at))) return
    await clearWait($, owOf($), me, 'answered')
    if (!there) await askSync($).catch(() => {})
  }
  if (turnActedOn(at, await $.clock.now(), Number(e.durationMs))) return drop()
  $.clock.after(NEXT_TURN_MS, () => {
    if (!turnOpen) void drop().catch(() => {})
  })
}

/**
 * ⛔ (0.7.155) A thread that opened with a question another thread asked (`waitKickoff`: the bridge started it, or the person pressed its
 * card): the question is this thread's from now, here and in OW, so it is pinned and the person's answer here ends it. Read from its first
 * prompt alone, under `linkFromMarker`'s rule of whose prompt counts. Answers what Claude is told when the question is over already.
 */
async function waitFromMarker($: EngineInterface, text: string, origin: string | undefined): Promise<string | undefined> {
  const { prompt, task } = promptOf(text)
  const w = waitOfKickoff(prompt)
  if (!w || !origin || !(PERSON_ORIGINS.has(origin) || (origin === STARTED_TASK_ORIGIN && task))) return undefined
  const there = await satelliteHere($)
  const me = there ? await serverSelf($) : await selfId($)
  if (!me) return undefined
  const took = await takeWait($, owOf($), w.id, me, await $.clock.now(), { type: w.type, ask: w.ask, loose: !w.client, anyway: true, own: true })
  if (took === false) return WAIT_OVER
  if (!there) await askSync($).catch(() => {})
  return undefined
}

/** (0.7.190) `mm click ...`: with its answer recorded, or over already, the step is off this thread, and what waited behind it is its question again: the thread is told so when that is the one it asked itself. */
async function clickHere($: EngineInterface, arg: string): Promise<string> {
  const said = await clickCommand($, owOf($), arg)
  if (!said.over) return said.text
  const off = await stepOff($, said.over)
  for (const t of off) if (t.over) await clearWait($, owOf($), t.sid, t.over)
  const me = await selfId($)
  const again = off.find(t => t.sid === me)?.again
  await askSync($).catch(() => {})
  return again ? `${said.text}\n\n${openAgain(again)}` : said.text
}

/**
 * ⛔ (0.7.190) The bridge's own message with a step that needs a click entered this thread (`clickKickoff`). These words are the plugin's,
 * whatever door they came by: they answer no question, link nothing, count as no prompt of the person's and as no go. The thread is pinned
 * until the step has its answer, and a question it has already waits behind the step (`withStep`). Answers what the thread is told instead when
 * the step is over, or another thread has it.
 */
async function clickEntered($: EngineInterface, { id, step }: { id: string; step: string }): Promise<string | undefined> {
  const me = await selfId($)
  if ((await takeClick($, owOf($), id, me)) === false) return CLICK_OVER
  // ⛔ in a server thread a step is never stored: its record is not the one the person's computer syncs
  if (!me || (await satelliteHere($))) return undefined
  const at = await $.clock.now()
  const loose = ownerOf(me, await storeGet<Record<string, string>>($, 'mm.links', {})) === undefined
  await patchStore<Record<string, Declared>>($, 'mm.waiting', {}, fresh => {
    fresh[me] = withStep(declaredIn(fresh, me), { type: 'only-you', ask: step, at, ...(loose ? { loose: true as const } : {}), click: id })
    capped(fresh)
  })
  await askSync($).catch(() => {})
  return undefined
}

/** (0.6.0) The band's line for a thread not tracked to a client yet: shown, with its offers worked out once, or hidden. */
async function refreshNudge($: EngineInterface, show: boolean): Promise<void> {
  const { value: was } = await $.state.get(NUDGE)
  if (!show) {
    if (was?.show) await $.state.set(NUDGE, { show: false, suggest: [] })
    return
  }
  if (was?.show) return
  const suggest = await nudgeSuggestions($).catch(() => [] as MmSuggestion[])
  await $.state.set(NUDGE, { show: true, suggest })
}

/**
 * (0.6.0) At most two clients the band offers: those whose name this thread's own title reads like (the bridge's
 * title match, `titleLooksLike`), among the clients OW's skill map knows a skill for. The app is asked for this
 * thread's title once, here.
 */
async function nudgeSuggestions($: EngineInterface): Promise<MmSuggestion[]> {
  if ((await $.env.get('CLAUDE_CODE_ENTRYPOINT')) !== 'claude-desktop') return []
  const me = await desktopOnly(async () => asThread(await mcpJsonWithin($, 'ccd_session_mgmt', 'get_session', { session_id: 'self' })), null)
  const title = me?.title ?? ''
  if (!title) return []
  await ensureSkills($)
  const listed = listedIn(await storeGet<Last | null>($, 'mm.last', null))
  const out: MmSuggestion[] = []
  // (0.7.64) never the client whose newer thread replaced this one (`replacedChecked`): a press would only make this old
  // thread one of the client's current threads again, and the client's work is in the newer thread. Read on the first
  // match only, so a thread whose title names no client reads nothing more than before.
  let goneRead = false
  let gonePid: string | undefined
  for (const s of await skillList($)) {
    if (s.kind !== 'client' || INTERNAL_PROJECTS.has(s.project_id) || out.some(o => o.pid === s.project_id)) continue
    const client = cleanName(listed.find(i => i.projectId === s.project_id)?.client || clientName(s.name))
    if (!client || !titleLooksLike(title, client)) continue
    if (!goneRead) {
      goneRead = true
      gonePid = me ? (await replacedChecked($, await currents($), await storeGet<Record<string, string>>($, 'mm.links', {}), me.sessionId))?.pid : undefined
    }
    if (s.project_id === gonePid) continue
    out.push({ pid: s.project_id, client, skill: s.skill_key })
    if (out.length >= 2) break
  }
  return out
}

/** (0.6.0) The person pressed Track to <Client> on the band: the thread is that client's (its primary when the client has none), the pane opens, and Claude is told to load the client's skill. */
async function pressTrack($: EngineInterface, s: MmSuggestion): Promise<void> {
  try {
    const key = await threadKey($)
    if (!key || !isUuid(s.pid) || !SKILL_KEY.test(s.skill)) return
    await setCurrent($, key, { pid: s.pid, how: 'press', at: await $.clock.now() })
    await maybePrimary($, key, s.pid, 'press')
    await noteForClaude($, pressNote(cleanName(s.client), s.skill))
    await $.state.set(NUDGE, { show: false, suggest: [] })
    await drawTrack($, 'press')
    await openPane($, await paneTitle($))
  } catch {
    // nothing to tell: the band stays as it was
  }
}

/** (0.6.0) The person pressed Massmarket internal on the band: the thread is Massmarket's internal ops, and Claude is told to load its skill. */
async function pressInternal($: EngineInterface): Promise<void> {
  try {
    const key = await threadKey($)
    if (!key) return
    const pid = (await skillList($)).find(x => x.kind === 'internal_ops')?.project_id ?? INTERNAL_OPS
    await setCurrent($, key, { pid, how: 'press', at: await $.clock.now() })
    await noteForClaude($, INTERNAL_NOTE)
    await $.state.set(NUDGE, { show: false, suggest: [] })
    await drawTrack($, 'press')
    await openPane($, await paneTitle($))
  } catch {
    // as above
  }
}

/** (0.6.0) The person pressed Not client work: no band line and no "Not tracked" status for the rest of the session. No note. */
async function pressNotClient($: EngineInterface): Promise<void> {
  try {
    await setSess($, { notClient: true })
    await $.state.set(NUDGE, { show: false, suggest: [] })
    await drawTrack($, 'set')
  } catch {
    // as above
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
async function handoffNote($: EngineInterface, text: string, origin: string | undefined): Promise<string | undefined> {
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

// ---------------------------------------------------------------- (0.7.100) the switch plan, made before the person types

/**
 * (0.7.100) The plan for the switch at `at`: the one on record when it was made for this switch, else one begun now in the
 * background (`runSwitchPlan`), claimed in the store first so that one thread runs it. Nothing (undefined) in an unattended
 * or SINGLE-SESSION run, with no home, or where the control tower's script is not installed (a teammate's computer).
 */
async function precomputeSwitchPlan($: EngineInterface, at: number): Promise<SwitchPlanRec | undefined> {
  if (!Number.isFinite(at) || at <= 0) return undefined
  const s = await sessOf($)
  if (s.unattended || s.single) return undefined
  const h = await home($)
  if (!h) return undefined
  const key = await accountKey($)
  const had = await storeGet<SwitchPlanRec | null>($, SWITCH_PLAN_KEY, null)
  if (sameSwitchPlan(had, at, key)) return had ?? undefined
  const script = switchPlanScript(h)
  const there = await $.fs.stat(script).then(st => st.kind !== 'dir', () => false)
  if (!there) return undefined
  const now = await $.clock.now()
  const me = await selfId($).catch(() => '')
  let mine = false
  const rec = await patchStore<Partial<SwitchPlanRec>>($, SWITCH_PLAN_KEY, {}, fresh => {
    if (sameSwitchPlan(fresh, at, key)) return false
    for (const k of Object.keys(fresh)) delete (fresh as Record<string, unknown>)[k]
    Object.assign(fresh, { since: at, at: now, state: 'running', ...(key ? { key } : {}), ...(me ? { by: me } : {}) })
    mine = true
  })
  if (mine) {
    // "running" is on disk before any line names the file: never a status an earlier switch left there
    await writeSwitchStatus($, switchPlanFiles(h), at, now, { state: 'running' })
    void runSwitchPlan($, h, script, at, now).catch(err => noteFailure($, 'switch plan', err))
  }
  return rec as SwitchPlanRec
}

/** (0.7.100) The status file the routine reads first: for which switch (`at`), how it stands, and where its two files are. */
async function writeSwitchStatus($: EngineInterface, files: SwitchPlanFiles, at: number, started: number, body: Record<string, unknown>): Promise<void> {
  await $.fs
    .write(files.status, `${JSON.stringify({ at, ...body, plan: files.plan, triage: files.triage, started: new Date(started).toISOString(), made_by: `mm-bridge ${VERSION}, before the person typed; the profile-switch routine reads it at Step 1` }, null, 1)}\n`)
    .catch(err => noteFailure($, 'switch plan: the status file', err))
}

/**
 * (0.7.100) Both runs at once, each given SWITCH_PLAN_RUN_MS: `--json` (which writes the packet files the routine's briefs name,
 * as the routine's own run does) and `--triage --no-packets`. Each output goes to its file only when its run came out whole (exit
 * 0, not cut short, and for the plan, JSON); the status file is written first as running and last with what came out, and the
 * record with it. ⛔ It reads the app's records and transcripts and writes only these files and the packets: it sends, starts,
 * pins and unpins nothing.
 */
async function runSwitchPlan($: EngineInterface, h: string, script: string, at: number, started: number): Promise<void> {
  const files = switchPlanFiles(h)
  const run = async (args: string[]): Promise<{ ok: boolean; out: string; why: string }> => {
    try {
      const r = await $.process.run(['python3', script, '--at', String(Math.round(at)), ...args], { timeoutMs: SWITCH_PLAN_RUN_MS })
      if (r.exitCode !== 0) return { ok: false, out: '', why: `exit ${r.exitCode}: ${short(String(r.stderr ?? '').trim().split('\n').at(-1) ?? '', 200)}` }
      if ((r as { isStdoutTruncated?: boolean }).isStdoutTruncated) return { ok: false, out: '', why: 'its output was cut short' }
      if (!r.stdout.trim()) return { ok: false, out: '', why: 'it printed nothing' }
      return { ok: true, out: r.stdout, why: '' }
    } catch (err) {
      return { ok: false, out: '', why: errorText(err) }
    }
  }
  const [planRun, triageRun] = await Promise.all([run(['--json']), run(['--triage', '--no-packets'])])
  let plan = planRun
  if (plan.ok) {
    try {
      JSON.parse(plan.out)
    } catch {
      plan = { ok: false, out: '', why: 'its output is not JSON' }
    }
  }
  const write = async (path: string, out: { ok: boolean; out: string; why: string }): Promise<{ ok: boolean; why: string }> => {
    if (!out.ok) return out
    try {
      await $.fs.write(path, out.out)
      return out
    } catch (err) {
      return { ok: false, why: `could not write it: ${errorText(err)}` }
    }
  }
  const p = await write(files.plan, plan)
  const t = await write(files.triage, triageRun)
  const state: SwitchPlanRec['state'] = p.ok && t.ok ? 'ready' : 'failed'
  const why = [p.ok ? '' : `plan: ${p.why}`, t.ok ? '' : `triage: ${t.why}`].filter(Boolean).join('; ')
  const done = await $.clock.now()
  // a later switch's run owns the files now: this one's outcome stays in the log
  const current = await storeGet<Partial<SwitchPlanRec> | null>($, SWITCH_PLAN_KEY, null)
  if (current?.since !== at) {
    await logAuto($, `switch plan for --at ${at}: ${state}, not written over the plan of a later switch`)
    return
  }
  await writeSwitchStatus($, files, at, started, { state, plan_ok: p.ok, triage_ok: t.ok, finished: new Date(done).toISOString(), ...(why ? { why } : {}) })
  await patchStore<Partial<SwitchPlanRec>>($, SWITCH_PLAN_KEY, {}, fresh => {
    if (fresh.since !== at) return false
    Object.assign(fresh, { state, done, plan: p.ok, triage: t.ok, ...(why ? { why } : {}) })
  }).catch(err => noteFailure($, 'switch plan: the record', err))
  await logAuto($, `switch plan for --at ${at}: ${state} in ${Math.round((done - started) / 1000)}s${why ? ` (${why})` : ''}`)
}

/** (0.7.177) The sessions `awayNote` has looked at again for the app's tools (`sessionToolsSoon`): once each. */
const lookedSoon = new Set<string>()
/**
 * (0.7.11, Rob 2026-10-30: "switching profiles all the time. It needs to be able to detect and adapt to that.") The one
 * line the first prompt the person types after a switch of Claude profiles carries for Claude (`awayPromptLine`): the
 * clients whose thread is in the other profile with none of their own here (as the last sync found them, due first),
 * and to offer one button that sends "Start the missing client threads". Once a switch: `mm.awayTold` keeps which client
 * and thread each line named, so a later prompt carries it again only for a client newly away. Nothing for a prompt that
 * is not the person's own, a kickoff (its marker), a started thread's first task or a SINGLE-SESSION run; a prompt that
 * already asks for them carries nothing more.
 * ⛔ (0.7.13, Rob 2026-10-30: "i would want all threads pinned unpinned and then only unfinished threads from previous 24
 * hrs (consolidated when appropriate) and clients that need me per usual bridge procedure repinned") A real switch (the
 * sync saw another profile before this one: `mm.profile.from`), in a thread that has start_session: the first prompt
 * the person types carries the switch routine's line instead (`switchPromptLine`), once a switch (`mm.awayTold.routine`),
 * with or without away clients. The bridge still starts nothing: Claude runs the routine on the person's own turn.
 * ⛔ (0.7.44, Rob 2026-11-10; on 11-10 the line rode on his SECOND message, the poller not having synced when he typed his
 * first) The switch is also known by the account the session runs in (`accountKey`), which the app sets before the first
 * prompt: the first prompt the person types in another account than the one on record (`mm.account`) carries the switch
 * line at once, under the same conditions. No record yet (the first run after the upgrade): it is written, no line from it.
 * ⛔ One routine line per real switch: a profile switch the sync records at most SWITCH_SAME_MS after an account switch
 * whose routine line was told (`mm.awayTold.account` is that switch's `since`) is the same switch, and its line is not told
 * again (`sameSwitch`).
 */
async function awayNote($: EngineInterface, text: string, origin: string | undefined): Promise<string | undefined> {
  if (!origin || !PERSON_ORIGINS.has(origin)) return undefined
  const { prompt, task } = promptOf(text)
  if (task || prompt !== text || MARKER.test(prompt.trimStart()) || /^SINGLE-SESSION\b/.test(text.trimStart())) return undefined
  const s = await sessOf($)
  if (s.unattended || s.single) return undefined
  const last = await storeGet<Last | null>($, 'mm.last', null)
  /** The switch the line is for: when the sync first ran in this profile (`mm.profile`), and the profile it came from. */
  const profile = await storeGet<{ since?: unknown; from?: unknown } | null>($, 'mm.profile', null)
  const since = Number(profile?.since) || 0
  // ⛔ (0.7.119, 12-03 switch fix 5) a client whose switch card is up since this switch is left out: the person presses that card
  const carded = await cardedSince($, await $.clock.now())
  const list = stillAway(last, await storeGet<Record<string, string>>($, 'mm.links', {})).filter(a => !carded.has(a.projectId.toLowerCase()))
  const from = typeof profile?.from === 'string' && profile.from !== '' && since > 0
  const now = await $.clock.now()
  // (0.7.44) the account this prompt runs in, against the one on record: a switch is claimed only by a prompt that can
  // carry its line (a thread with start_session); a thread without one leaves it for the next that has one
  const key = await accountKey($)
  // ⛔ (0.7.177) With a switch pending (this account is not the one on record, or this switch's routine line is not told yet) a thread
  // seconds old is looked at again for the app's tools (`sessionToolsSoon`), once a session: on 2026-12-27 a new thread's first message, 11
  // seconds after the hop, found none and carried no line. With none pending nothing waits.
  const onRecord = await storeGet<{ key?: unknown; since?: unknown; from?: unknown }>($, 'mm.account', {})
  const toldNow = await storeGet<{ since?: unknown; routine?: unknown; account?: unknown }>($, 'mm.awayTold', {})
  const hopped = Boolean(key) && typeof onRecord.key === 'string' && onRecord.key !== '' && onRecord.key !== key
  const onAcct = onRecord.key === key && Number(onRecord.since) > 0 && toldNow.account === Number(onRecord.since) && since >= Number(onRecord.since) && since - Number(onRecord.since) <= SWITCH_SAME_MS
  const untold = from && !(toldNow.routine === true && (toldNow.since === since || onAcct))
  const id = await instanceId($)
  const look = (hopped || untold) && !lookedSoon.has(id)
  if (look) lookedSoon.add(id)
  const start = (await (look ? sessionToolsSoon($) : sessionTools($))).start
  const routine = from && start
  let switched = false
  let acct: number | undefined
  if (key) {
    const rec = await patchStore<{ key?: unknown; since?: unknown; from?: unknown }>($, 'mm.account', {}, fresh => {
      if (fresh.key === key) return false
      const old = typeof fresh.key === 'string' && fresh.key !== '' ? fresh.key : undefined
      if (old && !start) return false
      fresh.key = key
      fresh.since = now
      if (old) {
        fresh.from = old
        switched = true
      } else delete fresh.from
    })
    const at = Number(rec.since)
    if (rec.key === key && typeof rec.from === 'string' && rec.from !== '' && Number.isFinite(at) && at > 0) acct = at
  }
  if (!list.length && !routine && !switched) return undefined
  const keys = list.map(a => `${a.projectId} ${a.sid}`)
  /** The profile switch on record is the account switch whose routine line was told (see above). */
  const sameSwitch = (told: { account?: unknown; routine?: unknown }): boolean =>
    acct !== undefined && told.account === acct && told.routine === true && since >= acct && since - acct <= SWITCH_SAME_MS
  let fresh = false
  let first = false
  /** (0.7.119) The routine's line was told for this switch before this prompt: its cards are how the line's clients come back. */
  let ranBefore = false
  await patchStore<{ since?: unknown; keys?: unknown; at?: unknown; routine?: unknown; account?: unknown }>($, 'mm.awayTold', {}, told => {
    if (switched) {
      // (0.7.44) the account switch this prompt saw: its routine line now, for the profile switch on record too
      const had = told.since === since && Array.isArray(told.keys) ? told.keys.filter((k): k is string => typeof k === 'string') : []
      told.since = since
      told.keys = [...new Set([...had, ...keys])].slice(-REMEMBER_MAX)
      told.at = now
      told.routine = true
      told.account = acct
      first = true
      fresh = true
      return
    }
    // a new switch: none of its away clients has been named yet, and its routine has not run
    const same = told.since === since || sameSwitch(told)
    const had = same && Array.isArray(told.keys) ? told.keys.filter((k): k is string => typeof k === 'string') : []
    const ran = same && told.routine === true
    ranBefore = ran
    if (keys.every(k => had.includes(k)) && (ran || !routine)) return false
    told.since = since
    told.keys = [...new Set([...had, ...keys])].slice(-REMEMBER_MAX)
    told.at = now
    if (routine && !ran) {
      told.routine = true
      first = true
    } else if (!same) delete told.routine
    fresh = true
  })
  if (!fresh) return undefined
  if (first) {
    // (0.7.100) the plan for this switch: the one a pass began when it saw the switch, else one begun now (the switch seen first
    // here, by the account); a plan made for this switch names its own --at, which the line then gives
    const at = switched ? now : since
    const pre = await precomputeSwitchPlan($, at).catch(() => undefined)
    return switchPromptLine(list, pre ? pre.since : at, now, pre ? switchPlanFiles(await home($)) : undefined)
  }
  // the person asks for them already: their own words start them on this turn
  if (text.toLowerCase().includes(START_ALL_WORDS.toLowerCase())) return undefined
  // (0.7.121) dated only by a real switch on record (a profile before this one): with none, `since` is only when the sync first ran here
  const switchedAt = typeof profile?.from === 'string' && profile.from !== '' ? since : 0
  return list.length ? awayPromptLine(list, now, ranBefore, switchedAt) : undefined
}

// ---------------------------------------------------------------- (0.7.130) build runs: the unpin, said in the thread

/**
 * (0.6.0) The person closed the pane: it is not opened by itself again for the same project in this session. (0.7.49) And
 * the band is drawn again: in that client's own thread it now offers the pane (`bandLine`). A redraw that fails is let go.
 */
async function rememberClose($: EngineInterface): Promise<void> {
  await setSess($, afterPersonClose(await sessOf($)))
  await refreshBand($).catch(() => {})
}

/**
 * (0.7.49) Every open of the pane by the bridge (the band's buttons, /mm, /mm view, a row's Drafts, `mm card`, Track to, by
 * itself): the open as before, its answer handed back untouched, and then `paneOpened`. An open that throws ends nothing.
 * (A `ui.open` hook of the bridge's own does not see the bridge's opens from a press or a timer, so the opens call it here.)
 * (0.7.103) And the usage band: drawn from the store, and a read wanted (`usageWanted` 'open'), not waited for.
 */
async function openPane($: EngineInterface, title: string): ReturnType<EngineInterface['ui']['open']> {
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

/** (0.6.0) A press on a row of `Threads today`: the system's opener takes the app's link to that thread (`openThread`). */
async function openTracked($: EngineInterface, sid: string): Promise<void> {
  if (!THREAD_ID.test(sid)) return
  const found = await lookup($, sid)
  if (typeof found !== 'object') return
  // (0.7.80) a press that did nothing said nothing until now: the toast says why
  const opened = await openThread($, found, 'a row of Threads today')
  if (!opened.ok) $.ui.toast(OPEN_FAILED(cleanTitle(found.title) || 'that thread', openWhyWords(opened.why, OPEN_WAIT_MS)))
}

export const register: Register = on => {
  // (0.7.36) a pickup page this thread prints is its finished check of that version: the signature box opens
  cardHooks(on)

  on('session.start', async ($, e, next) => {
    const started = await next(e)
    // Runs in a person's session only: the terminal REPL (isInteractive) or the desktop app's Code tab, which
    // reports isInteractive false but CLAUDE_CODE_ENTRYPOINT=claude-desktop. Never in -p runs (Lane-2, daily runs).
    const entry = await $.env.get('CLAUDE_CODE_ENTRYPOINT')
    // (0.6.0) whether this session tracks (a person's) and opens its pane by itself (not with MM_UNATTENDED=1)
    const interactive = Boolean(e.isInteractive) || entry === 'claude-desktop'
    await setSess($, { interactive, unattended: (await $.env.get('MM_UNATTENDED')) === '1' }).catch(() => undefined)
    if (!interactive) return started
    // (0.7.120, H4) this computer's press key, made once and offered to OW until it takes it: on its own, after the first tick
    $.clock.after(PRESS_KEY_AFTER_MS, () => void ensurePressKey($))
    if (entry === 'claude-desktop') {
      // ⛔ (0.7.155) a thread opens in this Claude profile: it is the one in use. After a switch, its first tick (4 s) syncs at once
      void noteInUse($, false).catch(() => {})
      $.clock.after(4_000, () => void tick($))
      $.clock.every(TICK_MS, () => void tick($))
      // (0.5.3) a chip no longer wanted goes within 15 seconds, not at the next minute's tick
      $.clock.every(CHIPS_PASS_MS, () => void chipsPass($))
      // (0.7.19) the lease's holder keeps it between ticks: the lease alone, never a sync
      $.clock.every(LEASE_RENEW_MS, () => void renewLease($))
      // (0.7.71) a notification handed to this thread for its new pin is raised from its own session (a late one of another
      // thread's too), on a timer of its own beside the tick
      $.clock.every(ALERTS_EVERY_MS, () => void deliverAlerts($).catch(err => noteFailure($, 'alerts', err)))
      // (0.7.73) the "You" strip, worked out again each minute (and at the end of each turn, and when a surface first draws it)
      $.clock.every(YOU_EVERY_MS, () => void youPass($))
    } else {
      // (0.7.172, Rob 2026-12-25: "Yes, clocks") a thread on a server with Remote Control and no app: its name, from its own file
      $.clock.after(SERVER_NAME_FIRST_MS, () => void giveServerName($))
      // (0.7.173) then what is new for its client, once its name is given
      // (0.7.190) and what came of the steps it handed to the person's computer
      $.clock.every(SERVER_NAME_MS, () => void giveServerName($).then(() => giveServerNews($)).then(() => clicksTick($, owOf($))))
      void noteRole($, owOf($))
    }
    try {
      await $.command.register({
        name: 'mm',
        description: 'Massmarket: /mm (what needs you) · /mm link <client> · /mm update <client> · /mm start <client> · /mm start all · /mm restore <client> · /mm view · /mm team · /mm unlink · /mm why (why this thread is pinned) · /mm status · /mm pause|resume · /mm rc on|off · /mm alerts on|off · /mm open-on server|computer · /mm line <line key> · /mm propose <title> -- <why> -- <N>h · /mm bank · /mm card <package id> · /mm help',
      })
      await $.tool.register({
        name: 'mm',
        // (0.7.106, bridge speed pass fix 4) when to call each command and when not to; the formats and detail: `mm help <command>`
        description: MM_TOOL_TEXT,
        inputSchema: { type: 'object', properties: { args: { type: 'string', description: 'what follows /mm' } } },
        // ⛔ (0.7.106) Not deferred: a deferred tool costs a search round trip before every call. Its description stays short instead.
        isDeferred: false,
      })
    } catch (err) {
      await beat($, { registerError: short(String(err), 300) })
    }
    // (0.6.0) a thread with a current project opens its pane now (a terminal session reads its project's time too)
    void (async () => {
      await drawTrack($, 'start')
      await terminalTime($)
    })().catch(() => {})
    return started
  })

  // (0.7.172) the chat keeps no row for a clock that moved. ⛔ Every other row is handed on as it came: a rename the person typed
  // keeps its own
  on('session.append', { door: 'command' }, async ($, e, next) => {
    const only = e.message.content.length === 1 ? e.message.content[0] : undefined
    const quiet = only?.type === 'text' ? quietRow(only.text) : null
    return quiet === null ? next(e) : next({ ...e, message: { ...e.message, content: [{ type: 'text', text: quiet }] } })
  })

  // (0.6.0) a surface attached to this session: the pane opens on it for the thread's current project
  on('session.attach', async ($, e, next) => {
    const attached = await next(e)
    void drawTrack($, 'attach').catch(() => {})
    return attached
  })

  // (0.6.0) after each turn: the Tracking part and the status line again (a terminal session reads its project's time)
  on('turn.complete', async ($, e, next) => {
    const done = await next(e)
    // the main conversation's turns only: a subagent's turn says nothing of this thread's work
    if ((e as { agentId?: unknown }).agentId) return done
    noteTurnEnded()
    noteServerWork(false, await $.clock.now())
    // ⛔ (0.7.168) the send the person said yes to is out, or was not: its question is over with this turn
    void answeredTurnEnded($, e).catch(() => {})
    // (0.7.78) what this thread now re-reads, for the card for a fresh one (`noteCost`)
    void noteCost($, (e as { usage?: { ephemeral_1h_input_tokens?: number; ephemeral_5m_input_tokens?: number } }).usage).catch(() => {})
    // (0.7.36) the thread has stopped, unless a background sub-agent is at work: what this turn got `card ready` for, or printed the page of, is checked now, and the signature box opens
    await turnEnded($, e.reason === 'answer').catch(() => {})
    // (0.7.48) a card this turn got `card ready` for is owed to the screen: under the thread's line, or the thread prints the page (`owe`)
    if (e.reason === 'answer') await owe($).catch(() => {})
    void (async () => {
      await terminalTime($)
      await drawTrack($, 'turn')
    })().catch(() => {})
    // (0.7.73) and the turn filled the thread: the "You" strip again
    void youPass($)
    // ⛔ (0.7.189) a turn that closed a package or a ticket: read once more now that it is over. No pin comes off in the middle of a turn
    // (0.7.98), so the sync the close itself asked for left it on until the next five-minute one
    if (takeSettled()) $.clock.after(SETTLED_AFTER_MS, () => void askSync($).catch(() => {}))
    return done
  })

  // (0.6.0) the person closed the pane: not opened by itself again for the same project in this session. ⛔ Never refused.
  on('ui.close', async ($, e, next) => {
    try {
      if (e.id === PANE_QUEUE && e.origin?.kind === 'person') await rememberClose($)
    } catch {
      // the close goes ahead whatever happens here
    }
    return next(e)
  })

  // (0.6.0) A skill the main conversation loaded (not a subagent's), once it loaded: the thread's current project, by
  // OW's skill map, and the client's primary when the client has none (`maybePrimary`). ⛔ The tool's answer is
  // handed back untouched and at once: the rest runs after it.
  on('tool.call', { tool: 'Skill' }, async ($, e, next) => {
    const answer = await next(e)
    try {
      const r = answer as { deny?: unknown; isError?: unknown; result?: unknown }
      const result = r.result && typeof r.result === 'object' ? (r.result as { success?: unknown }) : undefined
      if (!r.deny && !r.isError && result?.success !== false && !(e as { agentId?: unknown }).agentId) void skillLoaded($, (e as { skill?: unknown }).skill).catch(() => {})
    } catch {
      // the tool's answer is the answer
    }
    return answer
  })

  // ⛔ (0.7.108) This thread's detach (or one it asked for by id) refused because the person placed that thread under its parent:
  // on record for good (`noteUserPlaced`), so no bridge asks it to detach itself again. Law Office of Marta Kingsley's thread
  // was asked four times (11-11 to 12-04) and refused each time. ⛔ The tool's answer is handed back untouched and never
  // refused (the record is one store write after it came): anything going wrong here is swallowed.
  // ⛔ (0.7.140, the 12-15 profile switch) THE APP'S DETACH TAKES NO PIN ("takes no pin", its own tool text): the thread it moves to
  // top level comes out unpinned. At 22:19 the switch coordinator pinned each lane and carried client thread, each card's first
  // step had the thread detach itself, and every one came out unpinned (Devon Stone's thread: pinned at 22:19:24, unpinned after
  // its detach at 22:19:32). Rob, 2026-12-15: "If I had it pinned and was working on it, that means I felt like I needed to
  // finish it before I unpinned it ... So, if you could repin them." So the thread a detach moves is asked for first, and when it
  // was pinned and the detach worked it is pinned again at once, client thread or not, whoever pinned it. Every step text that
  // detaches says the same (`TOP_LEVEL_STEP`, `CARD_SELF_STEP`, `DETACH_SELF_NOTE`); this covers a thread that skips it, and one a
  // sync would otherwise find unpinned in between and read as the person's unpin. ⛔ The tool's answer is handed back untouched
  // and never refused: a lookup or a pin that fails is swallowed. A subagent's detach is left alone (it moves nothing of the
  // person's here). Only a detach the app answered without an error and that was not denied pins anything.
  // ⛔ (0.7.142, satellite mode) a thread this thread starts on a server: linked here at once (`linkStartedThere`), since its prompt's
  // marker is read by no hook of this computer. Only a start the app answered with a session id, from this computer (never a
  // satellite's), and never a subagent's. The tool's answer is handed back untouched; anything going wrong is swallowed.
  on('tool.call', { tool: 'mcp__ccd_session__start_session' }, async ($, e, next) => {
    const answer = await next(e)
    try {
      const a = e as { agentId?: unknown; target?: unknown; host?: unknown; prompt?: unknown; initiation?: unknown }
      if (a.agentId || a.target !== 'ssh' || typeof a.prompt !== 'string' || a.initiation !== 'user_asked') return answer
      const r = answer as { deny?: unknown; isError?: unknown }
      if (r.deny || r.isError === true || (await satelliteHere($))) return answer
      const sid = /\bsession_id:\s*(local_[A-Za-z0-9_-]{4,60})/.exec(JSON.stringify(answer))?.[1]
      if (sid) await linkStartedThere($, sid, a.prompt)
    } catch {
      // the next sync sees the thread in the app's list; the person can link it with /mm link
    }
    return answer
  })

  on('tool.call', { tool: 'mcp__ccd_session_mgmt__detach_session' }, async ($, e, next) => {
    let target = ''
    let wasPinned = false
    try {
      if (!(e as { agentId?: unknown }).agentId) {
        const asked = (e as { session_id?: unknown }).session_id
        target = asked === undefined || asked === 'self' ? await selfId($) : String(asked)
        if (THREAD_ID.test(target)) {
          const found = await askApp($, target)
          wasPinned = typeof found === 'object' && found.pinned === true
        }
      }
    } catch {
      // not known: nothing is pinned again
    }
    const answer = await next(e)
    try {
      const r = answer as { deny?: unknown; text?: unknown; result?: unknown; isError?: unknown }
      if (!r.deny && (userPlacedRefusal(r.text) || userPlacedRefusal(r.result))) {
        const asked = (e as { session_id?: unknown }).session_id
        const sid = asked === undefined || asked === 'self' ? await selfId($) : String(asked)
        await noteUserPlaced($, [sid], await $.clock.now())
      } else if (wasPinned && !r.deny && r.isError !== true && THREAD_ID.test(target)) {
        await mcpJson($, 'ccd_sidebar', 'set_pinned', { session_id: target, pinned: true })
        await logAuto($, `top level: ${target} was pinned before its detach, and the detach took the pin: pinned again`)
      }
    } catch {
      // the next refusal, or the transcripts' search, puts it on record; a pin the app refused stays as the detach left it
    }
    return answer
  })

  on('prompt.submit', async ($, e, next) => {
    const text = String(e.text ?? '')
    // ⛔ (0.7.121) the prompt the bridge entered to start the switch sweep (`switchPrepCard`) is not the person's: it answers no
    // declaration, links nothing, carries no switch or hand-over line, and never says the person is working in this thread
    if (text.startsWith(SWITCH_PREP_LEAD)) return next(e)
    // ⛔ (0.7.190) nor is the one that brings a step that needs a click
    const click = clickOfPrompt(text)
    if (click) {
      const over = await clickEntered($, click).catch(() => undefined)
      return next(over ? { ...e, text: over } : e)
    }
    // ⛔ (0.7.126) the prompt of a thread started from the "Prepare the switch" card: the card was pressed, so no thread sends the
    // sweep to the department thread as well (`switchPrepPressed`)
    if (text.includes(SWITCH_PREP_CARD_LEAD)) void switchPrepPressed($).catch(err => noteFailure($, 'switch prep: the press', err))
    const origin = (e.origin as { kind?: string } | undefined)?.kind
    let sentence: string | undefined
    // ⛔ (0.7.192) before the prompt can answer the question: one about a package that has gone is over, and the thread is told so, once.
    // Never with a command (no turn may follow one)
    const gone = (e as { command?: unknown }).command === undefined ? await promptGone($, text) : undefined
    try {
      // (0.5.3) the person going on in a client's thread while a chip to replace it waits: a claim in place
      // (before the marker is read: a kickoff never claims, and the link is as it was)
      await claimInPlace($, text, origin).catch(() => {})
      // ⛔ (0.7.68) the person's own prompt here answers what this thread said it waits on (`mm waiting`): the declaration goes
      const took = origin && PERSON_ORIGINS.has(origin) ? await answeredHere($, text, (e as { command?: unknown }).command !== undefined).catch(() => undefined) : undefined
      sentence = await linkFromMarker($, text, origin)
      // (0.7.155) and the question this thread opened with, or took over and is answered now
      const asked = await waitFromMarker($, text, origin).catch(() => undefined)
      if (!sentence) sentence = asked ?? took
      // (0.6.0) the person's prompts, for the band; a SINGLE-SESSION run is known by its first
      await countPrompt($, text, origin).catch(() => {})
      // (0.7.11) the first prompt the person types after a switch of Claude profiles: one line for Claude, once a switch
      // ⛔ (0.7.33) never on the person's go: the send gate clears a signed card only on exactly `Send package <12>`. The line
      // waits for their next prompt.
      // ⛔ (0.7.129) a thread the client's newer thread replaced: the next message of any kind says so, once a replacement
      if (!sentence && !SIGNED_GO.test(text.trim())) sentence = await replacedNote($, text).catch(() => undefined)
      if (!sentence && !SIGNED_GO.test(text.trim())) sentence = await awayNote($, text, origin).catch(() => undefined)
      // (0.7.88, Rob 2026-11-27: "threads should chase them for eta.") an open handoff of the person's on this thread's client
      // with no ETA yet: one sentence, at most once a handoff a day here. ⛔ Never on the person's go, and never beside another line.
      if (!sentence && !SIGNED_GO.test(text.trim())) sentence = await handoffNote($, text, origin).catch(() => undefined)
      // (0.7.162) a thread a teammate opened on the server by hand, with no client on record: client work only there
      if (!sentence && !SIGNED_GO.test(text.trim())) sentence = await serverClientNote($, origin).catch(() => undefined)
    } catch {
      // a marker that cannot be acted on never holds a prompt back
    }
    // (0.7.120, H4) the person's go after a printed page, read from the thread as it stands before the go enters (at most
    // PAGE_GO_READ_MS, and only for words that can be a go); its press is posted once the go is in
    const pageGo = await pageGoBefore($, e).catch(() => null)
    // ⛔ (0.7.189, Rob 2026-12-29: "at the end of the turn, it makes it as easy as possible for me to approve everything that needs to be
    // approved to close out a thread") a pinned thread's Claude gets what holds its pin, in a note only it reads: the person's words
    // stay as they typed them. Never with a command (no turn may follow one), nor with the words that sign a package
    const why = (e as { command?: unknown }).command === undefined ? await promptWhy($, text, () => fetchFeed($)) : undefined
    const notes = [gone?.text, why].filter((n): n is string => Boolean(n))
    const told = notes.length ? { ...e, context: [...((e as { context?: readonly string[] }).context ?? []), ...notes] } : e
    // R5: a kickoff for a client another linked thread already has carries Rob's sentence, last; (0.7.11) and the first
    // prompt after a switch of Claude profiles, its one line
    const entered = await next(sentence ? { ...told, text: `${text}\n\n${sentence}` } : told)
    if (pageGo && !(entered as { drop?: unknown } | undefined)?.drop) pagePressing = pagePress($, pageGo)
    if (gone && !(entered as { drop?: unknown } | undefined)?.drop) await forgetGone($, gone.key, gone.at)
    // ⛔ (0.7.101, the speed pass, 2026-12-03) Bookkeeping that changes nothing the prompt carries runs once the prompt is on its way:
    // each store read is a read of the whole store file, and noting the person's prompt was four of them, two folder files and a
    // write ahead of every prompt. In order: (0.5.4, C3) the person is working in this thread now; (0.6.0) the Tracking part, the
    // status line and the band.
    void (async () => {
      // (0.7.155) this profile is the one in use, and what they typed (here or from their phone) says this computer is too
      if (origin && PERSON_ORIGINS.has(origin)) await noteInUse($, origin !== 'sdk').catch(() => {})
      if (origin && PERSON_ORIGINS.has(origin)) await noteSeen($, true).catch(() => {})
      await drawTrack($, 'prompt').catch(() => {})
    })()
    return entered
  })

  // R10: a chip the app did not answer outside a turn is tried again at the start of this thread's next turn
  on('turn.start', async ($, e, next) => {
    try {
      // (0.7.36) the thread is working: no signature box until this turn ends (`turnBegan`)
      if (!(e as { agentId?: unknown }).agentId) {
        // (0.7.172) first, before anything that can fail: a server thread is renamed only between its turns
        noteServerWork(true)
        await turnBegan($)
        await noteTurnBegan($)
        // (0.7.189) its wrap_up may be sent back once, and what only the app or OW can say of its pin is asked for beside the turn
        void whyTurnBegan($, () => fetchFeed($)).catch(() => {})
        // (0.7.78) the thread is working: its cache is warm from now (`noteCost`)
        void noteCost($).catch(() => {})
      }
      const id = await instanceId($)
      const paused = mintPause.get(id)
      if (paused?.atTurn) {
        mintPause.delete(id)
        void chipsTick($, true).catch(() => {})
      }
    } catch {
      // a turn is never held back for a chip
    }
    return next(e)
  })

  // ⛔ The person's own /mm only: typed here, or sent from their phone. A /mm that arrived any other way is
  // answered like the tool.
  // ⛔ (0.7.29) It always answers, as the tool does (`didNotFinish`): a typed /mm threw out on a failed pass, and said nothing.
  on('command.run', { command: 'mm' }, async ($, e) => {
    const args = String(e.args ?? '')
    let text: string
    try {
      const by = PERSON_ORIGINS.has(String((e.origin as { kind?: string } | undefined)?.kind)) ? 'person' : 'other'
      if (by === 'person') await noteInUse($, true).catch(() => {})
      text = await runCommand($, args, by)
    } catch (err) {
      text = await didNotFinish($, args, err)
    }
    await refreshBand($).catch(() => {})
    return { text }
  }).catch(($, e) => ({ text: notInTime(e.args) }))

  // ⛔ Claude calls this. It never starts or updates a thread: `runCommand` refuses both for it.
  // ⛔ (0.7.28) It always answers (`didNotFinish`), and its `.catch` answers for a hook that ran out of its time. The engine
  // skips a hook that throws and runs what is beneath it, and beneath this one is the app's own end of the tool, which says
  // "registered the tool mm but no tool.call hook answered": a pass that failed (the app refused a pin, OW's feed answered
  // 5xx) read as a bridge with no hook, in the same session where `status` answered (2026-10-19 and 2026-11-06).
  on('tool.call', { tool: 'mcp__mm-bridge__mm' }, async ($, e) => {
    const args = String((e as Record<string, unknown>).args ?? '')
    const ownCall = !(e as { agentId?: unknown }).agentId
    let result: string
    try {
      result = await runCommand($, args, 'other', false, ownCall)
    } catch (err) {
      result = await didNotFinish($, args, err)
    }
    // (0.7.40) the main thread's own `mm card` that answered ready is the live one: its row in the thread draws the card (`noteCardAnswer`,
    // which (0.7.75) keeps it on the thread's record too, for a new process of the thread)
    await noteCardAnswer($, { args, toolUseId: (e as { tool_use_id?: unknown }).tool_use_id, ownCall }, result)
    await refreshBand($).catch(() => {})
    return { result }
  }).catch(($, e) => ({ result: notInTime((e as Record<string, unknown>).args) }))

  // ⛔ (0.7.190, Rob 2026-12-29: "it starts it on the team member's machine") In a thread on a server the person is not sitting at, and
  // nowhere else (clicks.ts): a connector's own yes/no box is refused before it is drawn, its tool is stopped before it runs from then on,
  // and Claude reads what to do with that call's result. Any other box stays as it is, and one that stands two minutes pins the thread.
  // ⛔ Nothing here answers a box with a yes. On the person's own computer each of these hands its event on untouched.
  on('classic.Elicitation', async ($, e, next) => ((await refuseBox($, e.mcp_server_name)) ? { block: CLICK_WORDS } : next(e)))
  on('classic.PermissionRequest', async ($, e, next) => {
    const answer = await next(e)
    await watchBox($, owOf($), e, !(answer as { decision?: unknown } | undefined)?.decision).catch(() => {})
    return answer
  })
  on('tool.run', async ($, e, next) => {
    void boxOver($, owOf($), (e as { tool_use_id?: unknown }).tool_use_id, true)
    return next(e)
  })
  on('tool.call', async ($, e, next) => {
    const call = await callStarts($, e).catch(() => undefined)
    if (call === 'stop') return { deny: CLICK_WORDS }
    if (!call) return next(e)
    try {
      return withClickWords(await next(e), call)
    } finally {
      void boxOver($, owOf($), call.id)
    }
  })

  // ⛔ (0.7.189) The end of a pinned thread's turn. A wrap_up that leaves an approval unasked and says nothing of the pin is sent back, once
  // a turn, with the list (nothing is shown, so the app draws one box, the right one); any other goes on as it came, and Claude reads
  // the list as it stands then, right before its closing message. Never a subagent's, and never refused for anything going wrong here.
  on('tool.call', { tool: 'mcp__ccd_turn__wrap_up' }, async ($, e, next) => {
    if ((e as { agentId?: unknown }).agentId) return next(e)
    const { before, after } = await wrapUp($, e as { ask?: unknown; recap?: unknown }, () => fetchFeed($))
    if (before) return { deny: before }
    const answer = await next(e)
    if (!after || answer.deny !== undefined || answer.isError) return answer
    return { ...answer, context: [...(answer.context ?? []), after] }
  })

  // A route that can close something was called from this thread and worked (R6: a reply draft sent or
  // discarded, a team draft posted, any write to a reply package; (0.5.28, internal asks) an ask's reply stored,
  // posted after the person's go, or the ask closed): the list is brought up to date now
  // (askSync), and (R11) a link this thread has by itself becomes the person's.
  // ⛔ The command runs first, exactly as it would have, and its answer is handed back untouched.
  // ⛔ All that is looked at: whether the call was refused or failed, and whether the command names one of
  //    those routes (isClosingRoute); and (0.6.0) the `--task` label of a command that runs the time-tracking hook
  //    (`taskFrom`), kept as this thread's task. Nothing else of the command, and nothing of its output, is read,
  //    kept, logged or sent anywhere.
  // ⛔ It never refuses a command and never holds one back: anything going wrong here is swallowed.
  on('tool.call', { tool: 'Bash' }, async ($, e, next) => {
    const answer = await next(e)
    try {
      const finished = !answer.deny && !answer.isError
      const command = (e as { command?: unknown }).command
      // (0.6.0) the task the time-tracking hook was given (`--task`): this thread's task on its current project
      const label = !answer.deny ? taskFrom(command) : ''
      if (label) await declareTask($, label)
      if (finished && isClosingRoute(command)) {
        // R6: the feed is read again at once
        noteSettled()
        await askSync($)
        // (0.7.193) and until OW has the email that went (look-again.ts)
        await lookAgainAfter($, () => syncAsked($, true))
        // R11: a link this thread has by itself is the person's from here on: a closing route worked in this
        // thread. ⛔ Only a route: a send by any other path (a Gmail script, an HL call) claims nothing.
        await claimUsed($)
      } else if (finished && isTicketRoute(command)) {
        // (0.7.189) and after a ticket's own change, which may be what holds the pin. Never a claim: it says nothing of whose thread this is
        noteSettled()
        await askSync($)
      } else if (finished && isHandSend(command)) {
        // (0.7.193) and after an email or a text sent by hand, which OW links to the client minutes later. Never a claim either
        noteSettled()
        await askSync($)
        await lookAgainAfter($, () => syncAsked($, true))
      }
    } catch {
      // the next five-minute sync shows it
    }
    return answer
  })

  // The band: one line above the prompt in every desktop thread. (0.5.14) Its first button is Start missing threads,
  // always drawn: primary with how many clients need a new thread, or dim as All threads started when none do; a press
  // of it is Start all's (`pressStartAll`) either way. It took Open list's place: /mm opens the list.
  // ⛔ It draws what `refreshBand` last worked out from the store. No feed call and no app call from here.
  // (0.6.0) Under it, in a thread not tracked to a client yet after the person's second prompt, until they say what it
  // is: `This thread is not tracked to a client yet.` with Track to <Client> (at most two), Massmarket internal and
  // Not client work. A press adds the one note `pressTrack` or `pressInternal` names; Not client work adds none.
  // (0.7.0) Or, in a client's thread whose work matches no line on the quote, once per task label until answered:
  // `<Client>: which line does this work count toward?` (or `this doesn't match a line on the quote.`) with each
  // candidate line, New scope, Hour bank (when the client has one) and Not now. One at a time: the line above wins.
  // A press adds the one note `pressLineAsk` names; Not now adds none. No press starts a turn.
  // (0.7.1) Hour bank is Prepaid hours, drawn when the client has prepaid hours left (`offersPrepaid`), and the words
  // end ` (<Client> is set to always ask first)` for a client OW sets so.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    // (0.7.48) a surface is drawing this thread: a card owed to the screen is checked (`noteThreadDrawn`)
    await noteThreadDrawn($)
    const { value: band } = await $.state.get(BAND)
    const { value: nudge } = await $.state.get(NUDGE)
    const { value: lineAsk } = await $.state.get(LINE)
    const asking = Boolean(nudge?.show)
    const lining = !asking && Boolean(lineAsk?.show && lineAsk.client && lineAsk.signal)
    // ⛔ (0.7.117, OW ticket 5ca6ac05) the threads the app still runs whose bridge stopped there: one line each, first, in every
    // other thread's band (drawn from what `drawStopped` kept; a thread is never told of itself)
    const { value: stopped } = await $.state.get(STOPPED)
    const stoppedLines = stoppedBandLines(Array.isArray(stopped?.threads) ? stopped.threads : [])
    // nothing to say, or a survey holds the band: the engine's own
    if (e.props.hasSurvey || (!band?.text && !asking && !lining && !stoppedLines.length)) return next(e)
    const { Box, Button, Text } = $.ui.resolve(e) as Partial<ReturnType<typeof $.ui.resolve>> & Pick<ReturnType<typeof $.ui.resolve>, 'Box' | 'Text'>
    const stoppedPart = stoppedLines.length ? (
      <Box key="mm-stopped" flexDirection="column">
        {stoppedLines.map((text, n) => (
          <Text key={`mm-stopped:${n}`} color="warning">
            {text}
          </Text>
        ))}
      </Box>
    ) : null
    const missing = Number(band?.missing) || 0
    // a surface that draws no button there says how to open the list instead
    const row = !band?.text ? null : !Button ? (
      <Text>{bandWords(band.text, false)}</Text>
    ) : (
      <Box flexDirection="row" gap={1}>
        <Text>{bandWords(band.text, true)}</Text>
        {missing > 0 ? (
          <Button key="mm-start-missing" label={startMissingLabel(missing)} variant="primary" onPress={() => void pressStartAll($)} />
        ) : (
          <Button key="mm-start-missing" label={startMissingLabel(0)} dimColor onPress={() => void pressStartAll($)} />
        )}
        {/* (0.7.41) while a package waits, its own line carries the button that opens the pane */}
        {band.drafts && !band.waiting ? <Button key="mm-open-drafts" label="Drafts" onPress={() => void openDrafts($)} /> : null}
      </Box>
    )
    // (0.7.41) in a client's own thread, while a reply package of that client waits in the side pane: a line that says so, first
    const waitingText = row && typeof band?.waiting === 'string' && band.waiting ? band.waiting : ''
    const waiting = !waitingText ? null : !Button ? (
      <Text key="mm-waiting" bold>{waitingText}</Text>
    ) : (
      <Box key="mm-waiting" flexDirection="row" gap={1}>
        <Text bold>{waitingText}</Text>
        <Button key="mm-open-waiting" label={WAITING_OPEN} variant="primary" onPress={() => void openDrafts($)} />
      </Box>
    )
    // (0.7.25) in a client's own thread, why it is pinned or why no pin is needed, on its own line above the band
    const whyText = row && typeof band?.why === 'string' ? band.why : ''
    // (0.7.189) and beside a pin's own sentence, the one press for what holds it (Rob, 2026-12-29: "I keep having to ask, 'Why is this
    // pinned?'"): it sends CLEAR_PIN_ASK as their message
    const why = !whyText ? null : Button && whyText.startsWith('Pinned') ? (
      <Box key="mm-why-row" flexDirection="row" gap={1}>
        <Text key="mm-why">{whyText}</Text>
        <Button key="mm-clear-pin" label={CLEAR_PIN} onPress={() => void pressClearPin($)} />
      </Box>
    ) : (
      <Text key="mm-why">{whyText}</Text>
    )
    const line = row && (why || waiting) ? (
      <Box flexDirection="column">
        {waiting}
        {why}
        {row}
      </Box>
    ) : row
    const suggest = asking && Array.isArray(nudge?.suggest) ? nudge.suggest.slice(0, 2) : []
    const ask = !asking ? null : (
      <Box key="mm-nudge" flexDirection="row" gap={1}>
        <Text>{NUDGE_TEXT}</Text>
        {Button
          ? suggest.map(sg => <Button key={`mm-track:${sg.pid}`} label={trackLabel(sg.client)} variant="primary" onPress={() => void pressTrack($, sg)} />)
          : null}
        {Button ? <Button key="mm-track-internal" label={NUDGE_INTERNAL} onPress={() => void pressInternal($)} /> : null}
        {Button ? <Button key="mm-track-none" label={NUDGE_NONE} dimColor onPress={() => void pressNotClient($)} /> : null}
      </Box>
    )
    const choices = lining && Array.isArray(lineAsk?.candidates) ? lineAsk.candidates.slice(0, LINE_CHOICES) : []
    const lineRow = !lining || !lineAsk?.client || !lineAsk.signal ? null : (
      <Box key="mm-lineask" flexDirection="row" gap={1}>
        <Text>{lineAskText(shownText(lineAsk.client, 40), lineAsk.signal, lineAsk.alwaysAsk === true)}</Text>
        {Button
          ? choices.map(c => <Button key={`mm-line:${c.line_key}`} label={lineButton(c.title)} variant="primary" onPress={() => void pressLineAsk($, { line: c })} />)
          : null}
        {Button ? <Button key="mm-line-new" label={LINE_NEW} onPress={() => void pressLineAsk($, 'new')} /> : null}
        {Button && (lineAsk.prepaid ?? Boolean(lineAsk.bank)) ? <Button key="mm-line-bank" label={LINE_BANK} onPress={() => void pressLineAsk($, 'bank')} /> : null}
        {Button ? <Button key="mm-line-later" label={LINE_LATER} dimColor onPress={() => void pressLineAsk($, 'later')} /> : null}
      </Box>
    )
    const asks = ask ?? lineRow
    // (0.7.73) no Ship row (Rob 2026-11-24: "Why would we need a button for that?"), and (Rob 2026-11-25: "I also didn't want to add the U
    // panel above where I type ... The way it was before was good for that"; "basically what it was doing before was good, and the Start
    // Missing Threads button for when threads need to be started") nothing of the You section here: the band is as it was before 0.7.71
    if ([stoppedPart, line, asks].filter(Boolean).length > 1) {
      return (
        <Box flexDirection="column">
          {stoppedPart}
          {line}
          {asks}
        </Box>
      )
    }
    return stoppedPart ?? line ?? asks ?? next(e)
  })

  // The pane an older version opened for a client's drafts: a thread that still has it open sees the
  // client part there. Nothing opens it any more: the client part is the top of the one pane below.
  on('ui.render', { component: 'Pane', requestId: PANE_VIEW }, async ($, e) => {
    const { Markdown, Text } = $.ui.resolve(e)
    const { text } = await clientPart($)
    return text ? <Markdown text={text} /> : <Text dimColor>Nothing to show yet.</Text>
  })

  // The one pane. In a waiting client's thread: that client's part on top (`This thread: <client>`), then
  // the Needs-you list. In any other thread: the list. The API has no split inside a pane (a Box clips or
  // it does not: no part of a pane scrolls by itself), so it is one scrolling pane, the client part first
  // and the list after it in full.
  // The list: the clients with no thread yet first, marked, then the ones in a thread; ONE action a row.
  // Under it, the groups that are closed until the person opens one (each heading is its own button, `foldGroups`).
  // Nobody in them is pinned or counted in the header. ((0.7.12) No `Older (n)` any more.)
  // (New people) For the founder and a PM, above the list: `New people (n)`, open, newest first. Each row is who
  // wrote, the subject, when and how long they have waited, what we know of them, what to check first, the Source
  // link and three buttons. A surface with no Select (the mobile app) has no picker, so it offers no Route. A HighLevel
  // Directory lead's row has two, anywhere: Mark handled and Not client mail (OW refuses route and bootstrap for it).
  on('ui.render', { component: 'Pane', requestId: PANE_QUEUE }, async ($, e) => {
    // (0.7.33) nothing counts as drawn until this draw has been made (`noteDrawn` under the tree): `mm card` asks
    noteDrawn(null, String(e.surface))
    const { Box, Button, Link, Markdown, Text } = $.ui.resolve(e)
    // (New people) a picker only where the surface draws one: the mobile app's table has no Select
    const Select = PICKER_SURFACES.has(String(e.surface)) ? ($.ui.resolve(e) as Partial<Pick<Elements['desktop'], 'Select'>>).Select : undefined
    // (0.7.66) and its search field, where the surface draws the picker
    const Input = Select ? ($.ui.resolve(e) as Partial<Pick<Elements['desktop'], 'Input'>>).Input : undefined
    // ⛔ (0.7.154; Rob, 2026-12-21, of a thread on mm-hel1: "Why is the bridge showing me there are 18 threads not started?") A
    // satellite's list is the one stored there before it was one (Dec 15), with no links: every client on it with a thread on the
    // person's computer counted as not started, with a Start. So there the list, its count, its Starts and the dots are not drawn.
    const away = await satelliteHere($)
    const { value: listed, version: listVersion } = await $.state.get(QUEUE)
    const queue = away ? undefined : listed
    // Nothing synced yet, or a value an older version of this plugin left in this session.
    const hasList = Boolean(queue && Array.isArray(queue.rows))
    const openOnNow = workOnOf(queue?.openOn)
    const openOn = openOnNow ? openOnLine(openOnNow) : undefined
    const { value: notice } = await $.state.get(NOTICE)
    // (0.7.80) the row a failed Open thread offered its one press for: only while it still reads Open thread for that thread
    const openOffer = notice?.text ? notice.offer : undefined
    const offerRow =
      openOffer && queue && Array.isArray(queue.rows)
        ? queue.rows.find(r => r.projectId === openOffer.projectId && r.target === openOffer.target && rowButtons(r).includes('open'))
        : undefined
    const { value: folds } = await $.state.get(FOLDS)
    // (0.7.34) the two parts that fold: each thread's own press, else this computer's last one
    // ⛔ (0.7.175) the store's part of the pane, with (0.5.12) the Start all button: two or more clients that need a new thread. A
    // scroll does not read the store again (`paneStore`)
    const { panel, offer, scrolled } = await paneStore(e, listVersion, await $.clock.now(), async () => ({
      panel: await storeGet<Panel>($, 'mm.panel', {}),
      offer: hasList ? await startAllOffer($) : 0,
    }))
    const needsOpen = folds?.needs ?? panel.needs ?? true
    const teamOpen = folds?.teamNow ?? panel.teamNow ?? false
    const { value: teamNow } = await $.state.get(TEAMNOW)
    const healthOpen = folds?.health ?? panel.health ?? false
    const { value: health } = await $.state.get(HEALTH)
    // (0.7.169) the HQ dashboard: every part closed on its number until the person opens it
    const { value: hq } = await $.state.get(HQ)
    const hqKeep = folds?.hq ?? panel.hq
    const hqOpen: string[] = Array.isArray(hqKeep) ? hqKeep.filter(k => typeof k === 'string') : [...HQ_OPEN_FIRST]
    const teamClock = await $.clock.now()
    // (0.7.53) Working manually in browser: the lines (each beside its client's row, else in one short block), the one open
    // question and the end-of-day list. ⛔ Never a question in the founder's pane, whatever is stored.
    const { value: browser } = await $.state.get(BROWSER)
    const browserLines = Array.isArray(browser?.lines) ? browser.lines : []
    const browserAsk = browser && !browser.founder && browser.question && isUuid(browser.question.id) ? browser.question : null
    const browserConfirm = browser && !browser.founder && Array.isArray(browser.confirm) ? browser.confirm.filter(q => q.id !== browserAsk?.id) : []
    const browserBusy = browser?.busy ?? {}
    const browserErrors = browser?.errors ?? {}
    // (0.7.53) the first drawn row of each client the browser lines name, filled once the rows drawn are known (below)
    const browserHome = new Map<string, Row>()
    const people = queue && Array.isArray(queue.people) ? queue.people : []
    const routeTo = queue && Array.isArray(queue.routeTo) ? queue.routeTo : []
    const ui = people.length ? await peopleUi($) : {}
    const client = await clientPart($)
    // (0.7.26) the reply-package card, above the page it draws (the page folds under it once the card is drawn)
    const card = await cardOf($)
    const cardMarks = await marksOf($)
    // (0.7.40) one test with the row of the thread's own `mm card` call and a press on the box (`cardDrawable`)
    const cardShown = cardDrawable(client.text, card)
    // (0.7.33) the line that says it cannot be drawn on this computer, over the part as it is
    const cardFailed = Boolean(client.text && card?.packageId && !card.tree && card.status === 'failed')
    // (0.7.40) the same drawing as the row of the thread's own `mm card` call (`drawLiveCard`)
    const cardDrawn = cardShown || cardFailed ? await drawLiveCard($, $.ui.resolve(e) as Els, card, String(e.surface)) : null
    // (0.7.56, Rob 2026-11-13: "Tickets with no activity in 3 weeks move under a closed Older toggle") under the internal
    // queue, its Older toggle: a button closed until pressed, as the groups under the list are, opening to the older lines
    const olderOpen = folds?.queueOlder === true
    const olderPart = client.older ? (
      <Box key="mm-queue-older" flexDirection="column" marginTop={1}>
        <Button key="mm-fold:queueOlder" label={client.older.heading} dimColor={!olderOpen} onPress={() => void toggleFold($, 'queueOlder')} />
        {olderOpen ? <Markdown text={client.older.text} /> : null}
      </Box>
    ) : null
    // (0.6.0) this thread's Tracking part: what it is counted to, and the time tracked to that project
    const { value: track } = await $.state.get(TRACK)
    const tracking = track && track.pid && Array.isArray(track.lines) && track.lines.length ? track : undefined
    // ⛔ (0.7.103) the usage band, at the very top: the person's Claude credit and GPT portions, one quiet line a piece; nothing at
    // all while there is no good read (a failed or late read hides it). Anything wrong in it draws no band and nothing else.
    let usage: UsageLine[] = []
    try {
      const kept = (await $.state.get(USAGE)).value
      // (0.7.110) the owner's plans strip first, then the portions band
      usage = [...planLines(kept?.plans, await $.clock.now(), undefined, kept?.at), ...usageLines(kept?.portions)]
    } catch {
      usage = []
    }
    const usageBand = usage.length ? (
      <Box key="mm-usage" flexDirection="column" marginBottom={1}>
        {usage.map((l, n) => (
          <Text key={`mm-usage-line:${n}`} {...(l.tone === 'dim' ? { dimColor: true } : { color: l.tone })}>
            {l.text}
          </Text>
        ))}
      </Box>
    ) : null
    // (0.7.103) nothing synced yet: the band over the one line, when there is a band
    // (0.7.171) and the dashboard: a person with no client list still sees the business
    const hqEls = $.ui.resolve(e) as Els
    const hqHead = hqTop(hqEls, hq, teamClock, String(e.surface))
    const hqParts = hqSections(hqEls, hq, hqOpen, String(e.surface), key => void toggleHq($, key, hqOpen))
    if (!hasList && !client.text && !tracking)
      return usageBand || hqHead ? (
        <Box flexDirection="column">
          {usageBand}
          {hqHead}
          <Text dimColor>{away ? SATELLITE_PANE : CHECKING}</Text>
          {hqParts}
        </Box>
      ) : (
        <Text dimColor>{away ? SATELLITE_PANE : CHECKING}</Text>
      )
    // (0.5.5) the thread drawing this pane, as the timer already learnt it: a row says "this thread" only of it
    const here = await knownSelf($)
    // (0.7.117, OW ticket 5ca6ac05) the threads whose bridge stopped, by app id: a row whose thread is one says so under it
    const stoppedBy = new Map(((await $.state.get(STOPPED)).value?.threads ?? []).map(t => [t.sid, t.title] as const))
    const drawRow = (row: Row, lead: string) => (
      <Box flexDirection="column" marginTop={1}>
        {/* (0.7.34) what is pinned is easy to see: the photo's marks. A thread that should be pinned and is not says why; a row with no thread already says so */}
        <Box flexDirection="row" gap={1}>
          {row.pin ? <Text color={row.pin.pinned ? 'success' : 'warning'}>{row.pin.pinned ? '●' : '○'}</Text> : null}
          <Text>{`${lead} ${row.title}`}</Text>
        </Box>
        {row.pin && !row.pin.pinned && row.pin.why !== 'no_thread' ? <Text color="warning">{rowPinWords(row.pin)}</Text> : null}
        {rowDetail(row) ? <Text dimColor>{rowDetail(row)}</Text> : null}
        {rowTail(row)}
      </Box>
    )
    /** A row's note, its browser lines, what our reply left open, and its buttons: under a row of the groups and under a You row. */
    const rowTail = (row: Row, verbs: (v: RowButton) => boolean = () => true) => (
      <Box flexDirection="column">
        {row.target && stoppedBy.has(row.target) ? <Text color="warning">{stoppedLine(stoppedBy.get(row.target) ?? 'its thread')}</Text> : null}
        {row.note ? <Text dimColor>{row.note}</Text> : null}
        {/* (0.7.53) Working manually in browser, beside the client's row: the site, the page title, and whether a thread covers it */}
        {browserHome.get(row.projectId) === row
          ? browserLines
              .filter(l => l.projectId === row.projectId)
              .map((l, n) => (
                <Text key={`mm-browser-row:${row.projectId}:${n}`} dimColor>
                  {rowLineText(l)}
                </Text>
              ))
          : null}
        {isStillOpenRow(row) ? (row.stillOpen as string[]).map(item => <Text dimColor>{`- ${item}`}</Text>) : null}
        <Box flexDirection="row" gap={1}>
          {rowButtons(row).filter(verbs).map(verb =>
            verb === 'drafts' ? (
              <Button key={`${verb}:${row.projectId}`} label={LABEL[verb]} onPress={() => void press($, verb, row)} />
            ) : (
              <Button key={`${verb}:${row.projectId}`} label={buttonLabel(verb, row, here)} variant="primary" onPress={() => void press($, verb, row)} />
            ),
          )}
        </Box>
      </Box>
    )
    /**
     * (0.7.73) A You row: what is needed (a press on it opens the client's thread), by when, its pin and why; then, for a client of the
     * list, its row's note, browser lines, open items and buttons, as before. A thread that waits on the person has its press alone.
     */
    const youMeta = (r: MmYouRow) => [r.pace ? `${LEVEL_GLYPH[r.pace]} ${r.paceWords}` : '', r.when, youPinText(r), r.why].filter(Boolean).join(' · ')
    const drawYou = (r: MmYouRow, n: number) => {
      const row = hasList && queue ? queue.rows.find(x => x.projectId === r.projectId) : undefined
      const head = `${n}. ${r.client}: ${r.ask}`
      return (
        <Box key={`mm-you-row:${r.projectId}`} flexDirection="column" marginTop={1}>
          <Box flexDirection="row" gap={1}>
            {r.pin !== 'later' ? <Text color={r.pin === 'pinned' ? 'success' : 'warning'}>{r.pin === 'pinned' ? '●' : '○'}</Text> : null}
            {/* (0.7.77, Rob 2026-11-25: "I would just click the thread in the left-hand panel if I needed to get to it") no press */}
            <Text>{head}</Text>
          </Box>
          {/* (0.7.73) one line: on pace to finish on time (its dot carries the colour), by when, the pin, and why; red where it is late */}
          {r.clock === 'late' ? <Text color="error">{youMeta(r)}</Text> : <Text dimColor>{youMeta(r)}</Text>}
          {/* (0.7.73, Rob 2026-11-25: "an overview of each clients status ... with more specific client task details") */}
          {Array.isArray(r.details) && r.details.length ? (
            <Box key={`mm-you-details:${r.projectId}`} flexDirection="column">
              {r.details.map(d => <Text dimColor>{`  ${d}`}</Text>)}
            </Box>
          ) : null}
          {/* (0.7.77, Rob 2026-11-25: "I think we need some more detail") the client's whole part, one press away, under its row */}
          {typeof r.page === 'string' && r.page ? (
            <Button key={`mm-you-more:${r.projectId}`} plain label={`  Details  ${openYou.has(r.projectId) ? '▾' : '▸'}`} onPress={() => void toggleYou($, r.projectId)} />
          ) : null}
          {typeof r.page === 'string' && r.page && openYou.has(r.projectId) ? (
            <Box key={`mm-you-page:${r.projectId}`} flexDirection="column" marginLeft={2}>
              <Markdown text={r.page} />
            </Box>
          ) : null}
          {/* the row's own second line where it has one: drafts not sent, why Update goes to a look-alike thread, when it updates itself */}
          {row && rowDetail(row) ? <Text dimColor>{rowDetail(row)}</Text> : null}
          {/* ⛔ (0.7.77, Rob 2026-11-25: "I don't think we need the Update and Open Thread buttons, or the Draft button ... in the
              'Needs You'") only what has no thread to click in the app's list: Start, Restore, and Claim for what a reply left open */}
          {row ? rowTail(row, verb => verb !== 'update' && verb !== 'open' && verb !== 'drafts') : null}
        </Box>
      )
    }
    /**
     * ⛔ (0.7.181, Rob 2026-12-27: "get their attention when something is not pinned since it has the side panel") At the very top: the
     * clients that need the person and are pinned nowhere, each with its row's own open or start press, and a line for what was not read.
     */
    const loose = away ? undefined : (await $.state.get(NOT_PINNED)).value
    const looseNote = loose?.note ?? (queue?.warning ? listUnread(queue.syncedAt ?? teamClock) : '')
    const looseRows = Array.isArray(loose?.rows) ? loose.rows : []
    const looseSection = looseRows.length || looseNote ? (
      <Box key="mm-notpinned" flexDirection="column" marginBottom={1}>
        <Text bold color="warning">{looseRows.length ? `${NOT_PINNED_HEADING} (${looseRows.length})` : NOT_PINNED_HEADING}</Text>
        {looseNote ? <Text dimColor>{looseNote}</Text> : null}
        {looseRows.map(r => {
          const row = hasList && queue ? queue.rows.find(x => x.projectId === r.projectId) : undefined
          const own = row ? rowButtons(row).find(v => v === 'start' || v === 'restore' || v === 'open') : undefined
          // (a thread here is opened to be pinned, whatever else its row offers; one on the server opens by its link or not at all)
          const verb: RowButton | undefined = own ?? (row?.target && row.server?.how !== 'here' ? 'open' : undefined)
          return (
            <Box key={`mm-notpinned-row:${r.projectId}`} flexDirection="column">
              <Text>{`${r.client}: ${r.why}`}</Text>
              {row && verb ? <Button key={`mm-notpinned:${r.projectId}:${verb}`} label={buttonLabel(verb, row, here)} variant="primary" onPress={() => void press($, verb, row)} /> : null}
            </Box>
          )
        })}
      </Box>
    ) : null
    const drawPerson = (p: MmPerson) => {
      const busy = Boolean(ui.busy?.[p.id]) && resolving.has(p.id)
      // a Directory lead has no email (OW refuses route and bootstrap for it): Mark handled and Not client mail only;
      // (0.7.116) nor does any row with no email (OW answers 409 to both): no Route, no Start project
      // (0.7.131, OW #1191) a held email: Route and Start project only after I read it
      const held = heldUnread(p, ui)
      const canRoute = !p.directory && !p.noEmail && !held
      const routable = Boolean(Select) && canRoute
      // (0.7.116) a Directory lead and a HighLevel sub-account row are marked handled
      const handles = p.directory === true || p.inbound === true
      // (0.7.116) OW's own pick, when it is a project Route offers: one press routes there, on any surface
      const quick = canRoute && p.suggested ? routeTo.find(r => r.projectId === p.suggested?.projectId) : undefined
      const picking = routable && ui.open === p.id
      const picked = picking ? routeTo.find(r => r.projectId === ui.pick) : undefined
      // (0.7.66) what the search finds: every project while nothing is typed
      const query = picking && typeof ui.query === 'string' ? ui.query : ''
      const searched = query.trim() !== ''
      const found = picking ? routeSearch(routeTo, query) : { items: routeTo, close: false }
      // (0.7.66) what opened picked: OW's own pick when it is a route project, else the one project its guess names (`routePrePick`)
      const first = picking ? routePrePick(routeTo, p) : undefined
      const reason = first?.from === 'suggested' && p.suggested?.reason ? ` (${p.suggested.reason})` : ''
      const kept = first && picked?.projectId === first.project.projectId
      const prePickLine = first?.from === 'suggested'
        ? kept ? `OW suggests ${first.project.name}${reason}. Picked below.` : `OW suggests ${first.project.name}${reason}.`
        : first ? kept ? `OW's guess: ${p.guess}. Picked below.` : `OW's guess: ${p.guess} (${first.project.name}).`
        : p.guess ? `OW's guess: ${p.guess}. No single project matches it.` : ''
      // (a page of the picker at a time: the engine refuses a Select of more than 64 options, and a feed can offer more projects)
      const pg = routePage(found.items, Number(ui.page) || 0)
      const span = (list: readonly MmProject[]) => `${list[0]?.name ?? ''} to ${list[list.length - 1]?.name ?? ''}`
      const many = (n: number) => `${n} project${n === 1 ? '' : 's'}`
      const pickLabel = !searched
        ? pg.pages > 1 ? `Project (${pg.from + 1} to ${pg.from + pg.items.length} of ${routeTo.length})` : 'Project'
        : `${pg.pages > 1 ? `Project (${pg.from + 1} to ${pg.from + pg.items.length} of ${many(found.items.length)} found` : `Project (${many(found.items.length)} found`}${found.close ? ', close spellings' : ''})`
      return (
        <Box flexDirection="column" marginTop={1}>
          <Text>{`• ${p.title}`}</Text>
          {/* (0.7.131) a held email's row has no subject line: nothing of the email is drawn */}
          {p.subject ? <Text dimColor>{p.subject}</Text> : null}
          <Text dimColor>{p.when}</Text>
          {p.known ? <Text dimColor>{p.known}</Text> : null}
          {p.warnings.length ? (
            <Box flexDirection="row" gap={1}>
              <Text dimColor>Check first:</Text>
              {p.warnings.map(w => (
                <Text color="warning">{`[${w}]`}</Text>
              ))}
            </Box>
          ) : null}
          {p.link ? <Link href={p.link} label="Source" /> : null}
          {ui.errors?.[p.id] ? <Text color="error">{ui.errors[p.id]}</Text> : null}
          {busy ? (
            <Text dimColor>Working…</Text>
          ) : picking && Select ? (
            <Box flexDirection="column">
              {/* (0.7.66) OW's pick or guess, as text: picked below when it names one route project */}
              {prePickLine && routeTo.length ? <Text dimColor>{prePickLine}</Text> : null}
              {/* (0.7.66) type the client's or the company's name, misspelt or not: the list below narrows to what it finds */}
              {routeTo.length && Input ? (
                <Input
                  key={`mm-person:search:${p.id}`}
                  label="Search"
                  placeholder="Client or company name"
                  submitLabel="pick"
                  value={query}
                  onInput={value => void searchRoute($, p.id, value, false)}
                  onSubmit={value => void searchRoute($, p.id, value, true)}
                />
              ) : null}
              {!routeTo.length ? (
                <Text dimColor>No project in your feed to route to.</Text>
              ) : !found.items.length ? (
                <Text dimColor>No project matches that. Try part of the client or company name.</Text>
              ) : (
                <Select
                  key={`mm-person:pick:${p.id}`}
                  label={pickLabel}
                  options={[
                    { value: PICK_NONE, label: 'Choose a project' },
                    ...(pg.prev ? [{ value: PICK_PREV, label: `◂ Earlier: ${span(pg.prev)}` }] : []),
                    ...pg.items.map(r => ({ value: r.projectId, label: routeLabel(r) })),
                    ...(pg.next ? [{ value: PICK_NEXT, label: `More: ${span(pg.next)} ▸` }] : []),
                  ]}
                  value={picked && pg.items.some(r => r.projectId === picked.projectId) ? picked.projectId : PICK_NONE}
                  onSelect={value => void pickProject($, p.id, value)}
                />
              )}
              <Box flexDirection="row" gap={1}>
                {picked ? <Button key={`mm-person:send:${p.id}`} label={`Route to ${picked.name}`} variant="primary" onPress={() => void resolvePerson($, p.id, 'route')} /> : null}
                <Button key={`mm-person:cancel:${p.id}`} label="Cancel" onPress={() => void closeRoute($)} />
              </Box>
            </Box>
          ) : (
            <Box flexDirection="column">
              {Select || !canRoute ? null : <Text dimColor>Route to project is in the desktop app.</Text>}
              {/* (0.7.131) a held email: open it from Source, read it, then I read it */}
              {held && !p.noEmail ? <Text dimColor>Open it from Source and read it yourself. Route and Start project come after I read it.</Text> : null}
              {p.planted === true && !held ? <Text dimColor>You read it: Route and Start project tell OW so.</Text> : null}
              <Box flexDirection="row" gap={1}>
                {held && !p.noEmail ? <Button key={`mm-person:read:${p.id}`} label="I read it" variant="primary" onPress={() => void readPerson($, p.id)} /> : null}
                {/* (0.7.116) first: OW's own pick, one press, the same call and notice as Route to <project> in the picker */}
                {quick ? <Button key={`mm-person:suggested:${p.id}`} label={`Route to ${quick.name}`} variant="primary" onPress={() => void resolvePerson($, p.id, 'route', quick.projectId)} /> : null}
                {routable ? <Button key={`mm-person:route:${p.id}`} label="Route to project" {...(quick ? {} : { variant: 'primary' as const })} onPress={() => void openRoute($, p.id)} /> : null}
                {canRoute ? <Button key={`mm-person:bootstrap:${p.id}`} label="Start project" onPress={() => void resolvePerson($, p.id, 'bootstrap')} /> : null}
                {handles ? <Button key={`mm-person:handled:${p.id}`} label="Mark handled" {...(canRoute ? {} : { variant: 'primary' as const })} onPress={() => void resolvePerson($, p.id, 'handled')} /> : null}
                <Button key={`mm-person:not_client:${p.id}`} label="Not client mail" onPress={() => void resolvePerson($, p.id, 'not_client')} />
              </Box>
            </Box>
          )}
        </Box>
      )
    }
    // (0.7.73) the "You" section: the strip's dots (each press opens its line under them), then the clients that need the person
    const { value: you } = await $.state.get(YOU)
    // ⛔ (0.7.175) never started by a scroll: a pass that failed or has not ended would start again at every step, reading the store
    if (!you && !away && !scrolled) void youPass($)
    const youShown = !away && you && Array.isArray(you.dots) ? you.dots : []
    const youOpen = youShown.find(d => d.key === you?.open)
    // (0.7.85) today's numbers: the person's own line under the dots (a press says what it counts), and the team's for Team now
    const { value: statsView } = await $.state.get(STATS)
    const dayStats = statsView?.stats ?? null
    const statsLine = myStatsLine(dayStats, teamClock)
    const statsOpen = folds?.stats === true
    const teamStats = teamOpen ? teamStatsLines(dayStats, teamClock) : []
    // a list an older version stored has no You rows: its Needs you now is drawn as it was
    const youList = hasList && queue && Array.isArray(queue.you) ? withWaits(queue.you, you?.waits) : null
    // (0.7.5, the panel redesign; Rob, 2026-10-27: "queue first, one merged time list, plain numbers") Top to bottom: in
    // a waiting client's thread its part first (Rob, 2026-10-12), then `Needs you now`, one line a row; `Your build
    // queue`; the groups under the list on ONE line, each its own button ((0.7.21) for the founder, `Team · late (n)` last:
    // opened, it is drawn below the other groups, by person, then client, one line a ticket); the Tracking part closed to
    // its one line; and one `Updated <time>` line in the person's own clock.
    const build = hasList && queue && buildShown(queue.build, here) ? queue.build : undefined
    const groups = hasList && queue ? foldGroups(queue) : []
    // (0.7.21, for the founder) Team · late: its button last on the line of groups, and once opened, below the other groups
    const team = hasList && queue ? teamOf(queue.team) : []
    // (0.7.53) a browser line goes under its client's first drawn row: Needs you now while open, then the groups opened; the rest in one block
    if (hasList && queue) {
      // (0.7.73) the You section's rows, in its order (a list an older version stored: Needs you now's, while open)
      const youDrawn = youList ? (needsOpen ? youList.map(r => queue.rows.find(x => x.projectId === r.projectId)).filter((r): r is Row => Boolean(r)) : []) : needsOpen ? rowGroups(queue.rows).flatMap(g => g.rows.map(r => r.row)) : []
      const drawnRows = [...youDrawn, ...groups.filter(g => folds?.[g.key]).flatMap(g => g.rows.map(r => r.row))]
      for (const r of drawnRows) if (!browserHome.has(r.projectId)) browserHome.set(r.projectId, r)
    }
    const browserAway = browserLines.filter(l => !browserHome.has(l.projectId))
    const browserButtons = (q: MmBrowserAsk, from: 'pane' | 'end_of_day') => (
      <Box flexDirection="row" flexWrap="wrap" gap={1}>
        {q.choices.map(c => (
          <Button key={`mm-browser:${from}:${q.id}:${c.projectId}`} label={c.client} variant="primary" onPress={() => void answerBrowser($, q, 'client', c, from)} />
        ))}
        <Button key={`mm-browser:${from}:${q.id}:internal`} label={ANSWER_INTERNAL} onPress={() => void answerBrowser($, q, 'internal', null, from)} />
        <Button key={`mm-browser:${from}:${q.id}:personal`} label={ANSWER_PERSONAL} onPress={() => void answerBrowser($, q, 'personal', null, from)} />
      </Box>
    )
    const trackOpen = folds?.track === true
    const moreOpen = folds?.more === true
    const openTasks = new Set(Array.isArray(folds?.tasks) ? folds.tasks : [])
    const openYou = new Set(Array.isArray(folds?.you) ? folds.you : [])
    const trackBody = tracking ? tracking.lines.filter(l => l.part !== 'more') : []
    const trackMore = tracking ? tracking.lines.filter(l => l.part === 'more') : []
    const drawTrack = (l: MmTrackLine, n: number) => {
      if (l.part === 'head') return <Button key="mm-track-head" plain label={`${l.text}  ${trackOpen ? '▾' : '▸'}`} onPress={() => void toggleFold($, 'track')} />
      if (l.under && !openTasks.has(l.under)) return null
      const text = l.under ? `    ${l.text}` : l.text
      if (l.toggle) {
        const key = l.toggle
        return <Button key={`mm-track-task:${n}`} plain label={`${text}  ${openTasks.has(key) ? '▾' : '▸'}`} onPress={() => void toggleTask($, key)} />
      }
      if (l.open) return <Button key={`mm-track-open:${n}`} plain label={text} onPress={() => void openTracked($, l.open as string)} />
      return (
        <Text bold={l.bold === true} dimColor={l.dim === true}>
          {text}
        </Text>
      )
    }
    const updated = hasList && queue ? queue.note : tracking?.at ? `Updated ${localClock(tracking.at)}` : ''
    // (0.7.38, Rob 2026-11-07: "Any Reply package should appear above the team member tracking") Top to bottom: this thread's
    // client part (its reply package), Needs you now and its rows, then Team now, then the rest.
    // (0.7.73) the You section, always open: the strip's dots, then (the list's head, a press's notice, the warnings) one row per client
    // that needs the person, late first and then by deadline. It replaces Needs you now (Rob 2026-11-24: "almost not even used").
    const youSection = (
      <Box key="mm-you" flexDirection="column" marginBottom={1}>
        {youShown.length ? (
          <Box flexDirection="row" flexWrap="wrap" gap={1}>
            <Text bold>{YOU_HEADING}</Text>
            {youShown.map(d => <Button key={`mm-you:${d.key}`} plain label={dotLabel(d)} onPress={() => void pressYou($, d.key)} />)}
          </Box>
        ) : null}
        {/* (0.7.85, Rob 2026-11-25: "i dont want to get overcluttered") one dim line of today's numbers; a press says what each counts */}
        {statsLine ? <Button key="mm-stats" plain dimColor label={statsLine} onPress={() => void toggleFold($, 'stats')} /> : null}
        {statsLine && statsOpen && dayStats ? <Text key="mm-stats-says" dimColor>{myStatsSays(dayStats, teamClock)}</Text> : null}
        {youOpen ? <Text key="mm-you-says" dimColor>{youOpen.says}</Text> : null}
        {/* ⛔ (0.7.104, Rob 2026-12-04: "rule is Broken") the app starts every new thread with Remote Control: one press asks Claude here to turn that off */}
        {youShown.some(d => d.key === 'rc' && d.level === 'red') ? (
          <Box key="mm-rc-fix-row" flexDirection="row" flexWrap="wrap" gap={1}>
            <Button key="mm-rc-fix" label={RC_FIX_LABEL} variant="primary" onPress={() => void pressRcFix($)} />
            <Text dimColor>{RC_FIX_SAYS}</Text>
          </Box>
        ) : null}
        {/* (0.7.34, Rob 2026-11-07: "Beside saying 'Needs you now,' it can say if there are any threads not started and have a 'Start missing threads' button only.") */}
        {hasList && queue ? (
          <Box key="mm-needs-head" flexDirection="row" flexWrap="wrap" gap={1} {...(youList && youShown.length ? { marginTop: 1 } : {})}>
            {/* (0.7.77, Rob 2026-11-25: "Need you: still needs to be collapsible") a fold again, remembered as Needs you now's was */}
            {youList ? youList.length ? <Button key="mm-needs-toggle" plain label={`Needs you (${youList.length})  ${needsOpen ? '▾' : '▸'}`} onPress={() => void togglePanel($, 'needs', needsOpen)} /> : <Text bold>{NOTHING_NEEDS_YOU}</Text> : queue.rows.length ? <Button key="mm-needs-toggle" plain label={`${queue.header}  ${needsOpen ? '▾' : '▸'}`} onPress={() => void togglePanel($, 'needs', needsOpen)} /> : <Text bold>{queue.header}</Text>}
            {offer > 0 ? <Text dimColor>{notStartedText(offer)}</Text> : null}
            {offer > 0 ? <Button key="mm-start-all" label={START_MISSING} variant="primary" onPress={() => void pressStartAll($)} /> : null}
          </Box>
        ) : (
          <Text dimColor>{away ? SATELLITE_PANE : CHECKING}</Text>
        )}
        {notice?.text ? <Text>{notice.text}</Text> : null}
        {/* (0.7.80) a failed Open thread's one press, while that row still reads Open thread for that same thread (`pressAgain`) */}
        {offerRow ? (
          <Box key="mm-open-failed" flexDirection="row" flexWrap="wrap" gap={1}>
            <Button key={`again:${offerRow.projectId}`} label={LABEL.update} variant="primary" onPress={() => void pressAgain($, offerRow)} />
            <Text dimColor>{OPEN_FAILED_OFFER(offerRow.client)}</Text>
          </Box>
        ) : null}
        {hasList && queue?.warning ? <Text>{queue.warning}</Text> : null}
        {/* ⛔ (0.7.59, Rob 2026-11-16: "Yes, build it") the pins the app refused, and what the person can do about it */}
        {hasList && queue && refusedPinCount(queue.rows) > 0 ? <Text color="warning">{refusedPinsText(refusedPinCount(queue.rows))}</Text> : null}
        {youList ? (needsOpen ? youList.map((r, i) => drawYou(r, i + 1)) : null) : hasList && queue && needsOpen ? rowGroups(queue.rows).flatMap(group => group.rows.map(({ row, n, mark }) => drawRow(row, `${mark}${n}.`))) : null}
        {/* (0.7.81) the dated clients that do not pin yet, on one line under the list: shown with the list, or alone when nothing pins */}
        {hasList && queue?.comingUp && (needsOpen || !youList?.length) ? <Text key="mm-coming-up" dimColor>{queue.comingUp}</Text> : null}
        {/* (0.7.184) where the person's new client threads open, and one press to change it. Never in a thread on the server (`openOnShown`) */}
        {hasList && openOn ? (
          <Box key="mm-open-on" flexDirection="row" flexWrap="wrap" gap={1}>
            <Text dimColor>{openOn.says}</Text>
            <Button key="mm-open-on-set" plain label={openOn.label} onPress={() => void pressOpenOn($, openOn.to)} />
          </Box>
        ) : null}
      </Box>
    )
    // ⛔ (0.7.38) a reply package drawn here comes before everything (`revealNewPackages` scrolls the pane to it); the rest of the
    // client's part after the You section
    const packageFirst = Boolean(client.text) && (cardShown || cardFailed)
    const clientBox = client.text ? (
      <Box key="mm-client" flexDirection="column" marginBottom={1}>
        {client.heading ? <Text bold>{client.heading}</Text> : null}
        {cardDrawn}
        {/* (0.7.33, G11) under a card the banner, the asks and the queue stay in sight: only the page folds */}
        {cardShown && client.extra ? <Markdown text={client.extra} /> : null}
        {cardShown && client.extra ? olderPart : null}
        {cardShown && cardMarks.pageOpen ? <Markdown text={client.page ?? client.text} /> : null}
        {cardShown ? null : <Markdown text={client.text} />}
        {cardShown ? null : olderPart}
      </Box>
    ) : null
    const drawn = (
      <Box flexDirection="column">
        {looseSection}
        {usageBand}
        {tracking?.second ? <Text dimColor>{tracking.second}</Text> : null}
        {packageFirst ? clientBox : null}
        {hqHead}
        {youSection}
        {packageFirst ? null : clientBox}
        {/* (0.7.53) "needs a client": one tap answers it, never in the founder's pane */}
        {browserAsk ? (
          <Box key="mm-browser-ask" flexDirection="column" marginBottom={1}>
            <Text bold>{ASK_HEADING}</Text>
            <Text dimColor>{askText(browserAsk)}</Text>
            {browserErrors[browserAsk.id] ? <Text color="error">{browserErrors[browserAsk.id]}</Text> : null}
            {browserBusy[browserAsk.id] ? <Text dimColor>{SAVING}</Text> : browserButtons(browserAsk, 'pane')}
          </Box>
        ) : null}
        {/* (0.7.34, Rob 2026-11-07: "a dropdown that reveals something that looks just like what we added to the bottom of the daily team photo")
            (0.7.38, Rob 2026-11-07: "Any Reply package should appear above the team member tracking") under the client part and the list */}
        {browserAway.length ? (
          <Box key="mm-browser" flexDirection="column" marginTop={1}>
            <Text bold>{BROWSER_HEADING}</Text>
            {browserAway.map((l, n) => (
              <Text key={`mm-browser-line:${n}`} dimColor>
                {blockLineText(l)}
              </Text>
            ))}
          </Box>
        ) : null}
        {/* (0.7.169, Rob 2026-12-24: "i still want it to show for every team member automatically from the bridge") */}
        {hqParts}
        <Box key="mm-teamnow" flexDirection="column" marginTop={1}>
          <Button key="mm-teamnow-toggle" plain label={`${teamHeadingNow(teamNow?.team)}  ${teamOpen ? '▾' : '▸'}`} onPress={() => void togglePanel($, 'teamNow', teamOpen)} />
          {teamOpen && teamNow?.missing ? <Text dimColor>{TEAM_MISSING}</Text> : null}
          {/* (0.7.85) Team now opens on today's numbers, one line a person, for everyone (Rob 2026-11-25: "no need to hide team view from anyone") */}
          {teamStats.length ? (
            <Box key="mm-teamstats" flexDirection="column" marginTop={1}>
              {teamStats.map((l, n) => (
                <Text key={`mm-teamstats-line:${n}`} bold={l.bold === true} dimColor={l.dim === true}>
                  {l.text}
                </Text>
              ))}
            </Box>
          ) : null}
          {teamOpen && !teamNow?.team && !teamNow?.missing ? <Text dimColor>{CHECKING}</Text> : null}
          {teamOpen && teamNow?.team
            ? teamLines(teamNow.team, teamClock).map((l, n) => (
                <Box key={`mm-teamnow-line:${n}`} marginTop={l.person ? 1 : 0}>
                  <Text bold={l.bold === true} dimColor={l.dim === true} {...(l.color ? { color: l.color } : {})}>
                    {l.text}
                  </Text>
                </Box>
              ))
            : null}
        </Box>
        {/* (0.7.158, Rob 2026-12-22: "details that are available in a dropdown in the side panel. This probably makes the most sense.") */}
        <Box key="mm-health" flexDirection="column" marginTop={1}>
          <Button key="mm-health-toggle" plain label={`${healthHeading(health)}  ${healthOpen ? '▾' : '▸'}`} onPress={() => void togglePanel($, 'health', healthOpen)} />
          {healthOpen && health?.missing ? <Text dimColor>{HEALTH_MISSING}</Text> : null}
          {healthOpen && !health?.missing && !health?.read && !health?.fail ? <Text dimColor>{CHECKING}</Text> : null}
          {healthOpen && !health?.missing
            ? healthLines(health).map((l, n) => (
                <Text key={`mm-health-line:${n}`} dimColor={l.dim === true} {...(l.color ? { color: l.color } : {})}>
                  {l.text}
                </Text>
              ))
            : null}
        </Box>
        {build ? (
          <Box key="mm-build" flexDirection="column" marginTop={1}>
            <Text bold>{buildHeading(build)}</Text>
            {build.top.map((title, i) => (
              <Text>{` ${i + 1}. ${title}`}</Text>
            ))}
            {buildMore(build) ? <Text dimColor>{` ${buildMore(build)}`}</Text> : null}
            {build.row.target ? <Button key="mm-build-open" label={LABEL.open} variant="primary" onPress={() => void press($, 'open', build.row)} /> : null}
          </Box>
        ) : null}
        {(hasList && (people.length || groups.length || team.length)) || browserConfirm.length ? (
          <Box key="mm-folds" flexDirection="row" flexWrap="wrap" gap={1} marginTop={1}>
            {people.length ? <Button key="mm-fold:people" label={`New people (${people.length})`} dimColor={folds?.people !== true} onPress={() => void toggleFold($, 'people')} /> : null}
            {groups.map(group => (
              <Button key={`mm-fold:${group.key}`} label={group.heading} dimColor={folds?.[group.key] !== true} onPress={() => void toggleFold($, group.key)} />
            ))}
            {team.length ? <Button key="mm-fold:team" label={teamHeading(team)} dimColor={folds?.team !== true} onPress={() => void toggleFold($, 'team')} /> : null}
            {browserConfirm.length ? <Button key="mm-fold:confirm" label={confirmHeading(browserConfirm.length)} dimColor={folds?.confirm !== true} onPress={() => void toggleFold($, 'confirm')} /> : null}
          </Box>
        ) : null}
        {hasList && people.length && folds?.people ? (
          <Box key="mm-people" flexDirection="column" marginTop={1}>
            <Text bold dimColor>{`New people (${people.length})`}</Text>
            <Text dimColor>Wrote to us, and no project matched.</Text>
            {people.map(drawPerson)}
          </Box>
        ) : null}
        {groups
          .filter(group => folds?.[group.key])
          .map(group => (
            <Box flexDirection="column" marginTop={1}>
              <Text bold dimColor>
                {group.heading}
              </Text>
              {group.rows.map(({ row, n }) => drawRow(row, `${n}.`))}
            </Box>
          ))}
        {team.length && folds?.team ? (
          <Box key="mm-team" flexDirection="column" marginTop={1}>
            <Text bold dimColor>
              {teamHeading(team)}
            </Text>
            {team.map(p => (
              <Box flexDirection="column" marginTop={1}>
                <Text bold>{teamPerson(p)}</Text>
                {p.clients.map(c => (
                  <Box flexDirection="column">
                    <Text>{`  ${c.client}`}</Text>
                    {c.lines.map(l => (
                      <Text dimColor>{`    - ${l}`}</Text>
                    ))}
                  </Box>
                ))}
              </Box>
            ))}
          </Box>
        ) : null}
        {/* (0.7.53) the end-of-day list: from 4 PM New York, today's browser stretches with no client yet, closed until opened */}
        {browserConfirm.length && folds?.confirm ? (
          <Box key="mm-confirm" flexDirection="column" marginTop={1}>
            <Text bold dimColor>
              {confirmHeading(browserConfirm.length)}
            </Text>
            <Text dimColor>{CONFIRM_NOTE}</Text>
            {browserConfirm.map(q => (
              <Box key={`mm-confirm:${q.id}`} flexDirection="column" marginTop={1}>
                <Text>{confirmText(q, localClock)}</Text>
                {browserErrors[q.id] ? <Text color="error">{browserErrors[q.id]}</Text> : null}
                {browserBusy[q.id] ? <Text dimColor>{SAVING}</Text> : browserButtons(q, 'end_of_day')}
              </Box>
            ))}
          </Box>
        ) : null}
        {tracking ? (
          <Box key="mm-track" flexDirection="column" marginTop={1}>
            {trackOpen ? trackBody.map(drawTrack) : trackBody.filter(l => l.part === 'head').map(drawTrack)}
            {trackOpen && trackMore.length ? <Button key="mm-track-more" plain label={`${MORE}  ${moreOpen ? '▾' : '▸'}`} onPress={() => void toggleFold($, 'more')} /> : null}
            {trackOpen && moreOpen ? trackMore.map((l, n) => drawTrack(l, trackBody.length + n)) : null}
          </Box>
        ) : null}
        {updated ? (
          <Box marginTop={1}>
            <Text dimColor>{updated}</Text>
          </Box>
        ) : null}
      </Box>
    )
    // (0.7.33) the tree is built: only now does this card count as drawn. ⛔ What the engine does with a tree it refuses after this
    // return (`ui.render`: "An invalid tree, or a throw while drawn, draws the engine's") this hook cannot see.
    noteDrawn(cardShown ? card : null, String(e.surface))
    return drawn
  })

  // (0.7.71) The desktop app's right-click menu on this thread's transcript: Link to client, Update this thread, Open in pane. Each row is
  // the person's own act and goes where its typed form goes: `/mm link <client>` (`menuLink`), the pane's Update for the row whose
  // thread this is (`press`), and `/mm view` (`openDrafts`). Which rows (`menuRows`): a thread linked to a client gets Update (when the
  // list has a row for that client whose button acts on this thread) and Open in pane; a thread linked to none gets Link to <client> for
  // a selection that names exactly one client the last sync knows, else the band's suggestions (at most two), else Link to client, which
  // puts `/mm link ` in an empty prompt box for the person to finish; and Open in pane. The engine's own rows, and nothing of ours, where
  // the menu is on code or a link, in a thread the bridge does not know (no id learnt for it yet, a scheduled task's run), in a session
  // that is not a person's, or while the bridge is paused. It reads only what is stored (no app call, no feed), so it answers before the
  // menu opens. ⛔ No row sends anything to a client.
  on('ui.render', { component: 'ContextMenu' }, async ($, e, next) => {
    try {
      if (e.surface !== 'desktop' || e.props.code || e.props.link) return next(e)
      const rows = await menuRows($, e.props.selection?.text)
      const { Box, Button, Text } = $.ui.resolve(e) as Partial<ReturnType<typeof $.ui.resolve>> & Pick<ReturnType<typeof $.ui.resolve>, 'Box' | 'Text'>
      if (!rows.length || !Button) return next(e)
      return (
        <Box flexDirection="column">
          {rows.map(r => (
            <Button key={r.key} label={r.label} onPress={() => r.press()}>
              {r.label}
              <Text dimColor>{r.sub}</Text>
            </Button>
          ))}
        </Box>
      )
    } catch {
      return next(e)
    }
  })

  // (0.7.40) The card in the thread (Rob, 2026-11-09: "I want to push that so it's the way reply packages are always shown, even inside
  // the thread, instead of just the side panel."). The row of the thread's own `mm card <package id>` call, once it has answered ready,
  // is the whole card: drawn by `drawLiveCard`, the pane's own drawing, from the same state, so its box opens and closes exactly as the
  // pane's does and a press there is the pane's press. The model reads only the short answer: the card costs it nothing.
  // - The live call (`askedOf`, noted by the tool hook; (0.7.75) or, in a new process of the thread, the one its record keeps: `liveAsked`)
  //   draws the card while the bridge still holds that package at that tag.
  // - An earlier ready row of the same tag says it is shown again below; one of a tag since replaced names the newer one; one whose
  //   package the pane does not draw now (`cardDrawable`, the pane's own test), or with no live call on record, says so. One dim line
  //   each, no tree, no box.
  // - Anything else is the engine's row, untouched: another tool, another command, a not-ready answer, a call still running, errored or
  //   interrupted, and every surface but the desktop's and (0.7.71) the phone's. ⛔ A draw that throws is the engine's row too, with one
  //   line in bridge-notices.log.
  // - A row that drew its own tree is listed (`drawnRows`), and the answer under it is hidden (the `ToolResult` hook); a fallback unlists it.
  // - (0.7.71, Rob 2026-11-24: approve reply packages from the phone) In the mobile app the row is kept (`next(e)`) and the card is drawn
  //   under it in a Box with a border: the mobile app draws a tree that keeps a tool row as one quiet line, and as a card under the row only
  //   when the Box that holds the row and the rest carries `borderStyle` or `backgroundColor`. The same drawing, the same box, the same
  //   press as the desktop's (`drawLiveCard`): one press puts `Send package <12>` into the thread, and the send gate decides as it always
  //   has. The phone has no reply line taking the card (`AssistantMessage` is the desktop's), so this row draws the card there whatever
  //   the desktop's line holds. A line in place of the card is the row and that line, with no border: a quiet line.
  // Reads only: a render hook never writes.
  on('ui.render', { component: 'ToolUse' }, async ($, e, next) => {
    const p = e.props
    // (0.7.40) this row's own answer is hidden under it (the `ToolResult` hook) only once this hook has drawn its tree, never on a fallback
    const row = `${e.surface}:${p.tool_use_id || e.requestId}`
    const pass = () => {
      forgetRow($, row)
      return next(e)
    }
    const mobile = e.surface === 'mobile'
    if ((e.surface !== 'desktop' && !mobile) || p.tool !== 'mcp__mm-bridge__mm' || p.isRunning || p.isErrored || p.isInterrupted) return pass()
    const packageId = cardAskOf((p.input as { args?: unknown } | null | undefined)?.args)
    if (!packageId) return pass()
    const out = rowText(p.output)
    if (!out.startsWith('card ready:')) return pass()
    try {
      const { Box, Markdown, Text } = $.ui.resolve(e)
      const card = await cardOf($)
      let tree: RenderElement
      let kind: RowKind = 'line'
      const label = CARD_READY_HEAD.exec(out)?.[1]
      // (0.7.75) this process's live call, or the one the thread's record keeps from an earlier process (`liveAsked`)
      const asked = await liveAsked($)
      // (0.7.40) the pane's own test (`cardDrawable`): where the pane draws no card, the row draws none either, and so no box to press.
      // With no live call on record, no row draws the card, so none may say it is shown below.
      const held = cardDrawable((await clientPart($)).text, card) && card.packageId === packageId && Boolean(card.tree?.label)
      if (!held || !card.tree) tree = <Text dimColor>{label && (await offTheLists($, packageId)) ? ROW_LEFT(label) : ROW_GONE}</Text>
      else if (!label) return pass()
      else if (!asked || asked.packageId !== card.packageId) tree = <Text dimColor>{ROW_GONE}</Text>
      // (0.7.42) a newer version this thread has drawn below, or one only the side pane has drawn so far
      else if (card.tree.label !== label) tree = <Text dimColor>{asked.label === card.tree.label ? ROW_REPLACED(label, card.tree.label) : ROW_REPLACED_PANE(label, card.tree.label)}</Text>
      else if (asked.toolUseId !== (p.tool_use_id || e.requestId)) tree = <Text dimColor>{ROW_AGAIN(label)}</Text>
      // (0.7.48) the thread's line under this call has taken the card, where it is drawn at its whole height (the desktop's line alone)
      else if (!mobile && lineOfCall.has(asked.toolUseId)) {
        tree = <Text dimColor>{ROW_BELOW(label)}</Text>
        kind = 'below'
      } else {
        const drawn = await drawLiveCard($, $.ui.resolve(e) as Els, card, String(e.surface))
        // the card's own `Show the page as text` opens the page here as it does in the pane: one mark for both
        const page = (await marksOf($)).pageOpen ? await clientPart($) : null
        const text = page ? (page.page ?? page.text) : ''
        tree = (
          <Box key={`mm-card-row:${packageId}`} flexDirection="column">
            {drawn}
            {text ? <Markdown text={text} /> : null}
          </Box>
        )
        kind = 'card'
      }
      noteRow($, row, kind)
      if (!mobile) return tree
      // (0.7.71) the phone: the engine's row, and under it the card, in the bordered Box that asks the mobile app for a card
      const own = await next(e)
      return kind === 'card' ? (
        <Box key={`mm-card-phone:${packageId}`} flexDirection="column" borderStyle="round" borderColor="suggestion" paddingX={1}>
          {own}
          {tree}
        </Box>
      ) : (
        <Box key={`mm-card-phone-line:${packageId}`} flexDirection="column">
          {own}
          {tree}
        </Box>
      )
    } catch (err) {
      const why = (err instanceof Error ? err.message : String(err)).slice(0, 160)
      if (firstRowFailure(`${packageId}\n${why}`)) {
        void logAuto($, `card for package ${packageId} could not be drawn in the thread: ${why.split('{')[0]?.trim() ?? ''}`)
      }
      // (0.7.40) the live ready row could not be drawn: the thread is told once a tag, and prints the page (`tellDrawFailed`)
      try {
        const asked = await liveAsked($)
        if (asked && asked.packageId === packageId && asked.toolUseId === (p.tool_use_id || e.requestId)) tellDrawFailed($, asked.label)
      } catch {
        // nothing on record to tell of
      }
      return pass()
    }
  })

  // (0.7.40) The model's answer under a row the `ToolUse` hook drew (the card, or one of its three lines): "Do not print the page..." is the
  // thread's to read, not the person's. Under the live card, one dim line in its place says how to get the page if any of the card does not
  // show (`RESULT_HINT`): drawn by this component, it stands when the app refuses the card's own tree. Under a line, nothing visible. Any
  // other result, and one whose row fell back, is the engine's.
  on('ui.render', { component: 'ToolResult' }, async ($, e, next) => {
    const p = e.props
    const kind = p.tool === 'mcp__mm-bridge__mm' ? drawnRows.get(`${e.surface}:${p.tool_use_id || e.requestId}`) : undefined
    if (!kind) return next(e)
    const { Box, Text } = $.ui.resolve(e)
    if (kind === 'card') return <Text dimColor>{RESULT_HINT}</Text>
    // (0.7.48) the card went to the thread's line below: the fail-safe stays here, in the result's own drawing
    if (kind === 'below') return <Text dimColor>{RESULT_HINT_BELOW}</Text>
    return <Box />
  })

  // (0.7.48) The thread's own line after the live `mm card` call draws the card at its whole height (ROW_BELOW says why: a call's row
  // scrolls inside 70% of the window on the desktop, a reply's text row does not). A desktop reply row that names the live call's tag
  // (`Package <12>`) is bound to the call live when it first names it (`callOfLine`), and the first such row takes that call's card
  // (`lineOfCall`): it keeps its own words (`next(e)`) and the card is drawn under them, by `drawLiveCard`, the same drawing, box and press
  // as the pane and the call's row. The row draws it only while the call's own row would: the bridge holds that package at that tag and
  // the pane draws its card (`cardDrawable`). Any other reply row, any other surface, and a draw that throws: the engine's row, untouched,
  // and a row that had taken the card gives it back, so the call's row draws it again. Reads only, as every render hook here.
  on('ui.render', { component: 'AssistantMessage' }, async ($, e, next) => {
    // (0.7.48) a surface is drawing this thread, any surface: a card owed to the screen is checked (`noteThreadDrawn`)
    await noteThreadDrawn($)
    if (e.surface !== 'desktop') return next(e)
    const text = String((e.props as { text?: unknown }).text ?? '')
    const row = `${e.surface}:${e.requestId}`
    // (0.7.52) a summary in the line's place, or a line that no longer names a tag, draws no card: one that held the card gives it back
    if ((e.props as { isSummary?: unknown }).isSummary === true || !PACKAGE_TAG.test(text)) {
      await releaseLine($, row).catch(() => {})
      return next(e)
    }
    let took = ''
    try {
      const asked = await liveAsked($)
      if (!asked || !text.includes(`Package ${asked.label}`)) return next(e)
      // (0.7.79) only a reply written after the live call takes its card: an older reply of the same tag never does (`lineWritten`);
      // (0.7.94) placed by the row's own message in the transcript, so a line after the call that repeats an older one's words takes it
      const placed = `${row}\n${asked.toolUseId}`
      let written: LineWritten | undefined = lineWrittenOf.get(placed)
      if (!written) {
        const read = await lineWritten($, asked.toolUseId, asked.label, text, String(e.requestId ?? ''))
        written = read.written
        if (read.final && (written === 'after' || written === 'before')) {
          lineWrittenOf.set(placed, written)
          trimRows(lineWrittenOf)
        }
      }
      if (written === 'before' || written === 'pending') return next(e)
      if (!callOfLine.has(row)) {
        callOfLine.set(row, asked.toolUseId)
        trimRows(callOfLine)
      }
      if (callOfLine.get(row) !== asked.toolUseId) return next(e)
      const taken = lineOfCall.get(asked.toolUseId)
      if (taken && taken !== row) return next(e)
      // (0.7.75) the line an earlier process saw take this call's card keeps it here: another line of the same tag, drawn before it from the
      // top of the thread, never does
      const kept = taken ? null : await shownRec($)
      if (kept && kept.asked.toolUseId === asked.toolUseId && kept.line && kept.line !== row) return next(e)
      const card = await cardOf($)
      const held = cardDrawable((await clientPart($)).text, card) && card.packageId === asked.packageId && card.tree?.label === asked.label
      if (!held || !card.tree) return next(e)
      took = asked.packageId
      const els = $.ui.resolve(e) as Els
      const drawn = await drawLiveCard($, els, card, String(e.surface))
      // the card's own `Show the page as text` opens the page here as it does in the pane and the call's row: one mark for all
      const page = (await marksOf($)).pageOpen ? await clientPart($) : null
      const pageText = page ? (page.page ?? page.text) : ''
      const own = await next(e)
      const { Box, Markdown } = els
      if (!taken) {
        lineOfCall.set(asked.toolUseId, row)
        trimRows(lineOfCall)
        // (0.7.75) on the thread's record, for a new process of it
        void keepShown($, rec => (rec && rec.asked.toolUseId === asked.toolUseId && rec.line !== row ? { ...rec, line: row } : rec))
        // the call's row draws its line in place of the card now
        try {
          $.ui.invalidate('ui.render')
        } catch {
          // it does at its next draw
        }
      }
      return (
        <Box key={`mm-card-line:${asked.packageId}`} flexDirection="column" gap={1}>
          {own}
          {drawn}
          {pageText ? <Markdown text={pageText} /> : null}
        </Box>
      )
    } catch (err) {
      if (took) {
        const why = (err instanceof Error ? err.message : String(err)).slice(0, 160)
        if (firstRowFailure(`line\n${took}\n${why}`)) void logAuto($, `card for package ${took} could not be drawn under the thread's line: ${why.split('{')[0]?.trim() ?? ''}`)
        // the call's row draws the card again
        for (const [call, line] of lineOfCall) {
          if (line !== row) continue
          lineOfCall.delete(call)
          void forgetLine($, row)
          try {
            $.ui.invalidate('ui.render')
          } catch {
            // it does at its next draw
          }
        }
      }
      return next(e)
    }
  })

  // (0.7.40) A run of calls the desktop folds into one count line holds its `ToolUse` rows unseen: a group that holds the live `mm card`
  // call is unfolded, so the card is drawn where the thread asked for it. Every other group, and every other surface, is as the engine
  // draws it. Reads the live call (`askedOf`), so a group drawn before the answer is drawn again once it lands.
  // (0.7.71) The phone's too, where it folds calls: the card is drawn under the live call's row there.
  on('ui.render', { component: 'ToolGroup' }, async ($, e, next) => {
    try {
      if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.isExpanded) return next(e)
      const asked = await liveAsked($)
      if (asked && e.props.calls.some(c => c.tool_use_id === asked.toolUseId)) return next({ ...e, props: { ...e.props, isExpanded: true } })
    } catch {
      // the group as the engine draws it
    }
    return next(e)
  })
}
