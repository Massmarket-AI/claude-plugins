import type { Elements, EngineInterface, Register, RenderElement } from 'claude-code'

import type { MmBand, MmBrowser, MmBrowserAsk, MmBrowserChoice, MmCard, MmCardAsked, MmFolds, MmTeamNow, MmLineAsk, MmLineChoice, MmNotice, NoticeOffer, MmPeople, MmPerson, MmProject, MmQueue, MmSession, MmSuggestion, MmTeam, MmTrack, MmTrackLine, MmView } from '../types'

import {
  INTERNAL_OPS, INTERNAL_PROJECTS, buildLists, byDue, isNewerVersion, isVersion, checkingTitle, internalProjects, ownerPrivateProjects, cleanName, cleanTitle, clearedTitle, clientInTitle, clientMarkdown, clockText, feedClients, fastState, holdBanner, isClosingRoute, isUuid, mailLookbackHours, needsLine, noteText, pastCutClients,
  peopleRows, routeChoices, routeLabel, routePage, routePageOf, routePrePick, routeSearch, routedText, sourceLink, threadTitle, threadTitleShort, titleFor, withHolder,
  asksMarkdown, assignAsksOf, assignOnly, etaAsksOf, etaOnly, heldInternal, internalQueueThread, matesOf, needsYouNow, newestFirst, olderHeading, olderMarkdown, olderOf, olderTotal, openAsks, queueHome, queueMarkdown, queueTotal, queuedOf, shownText,
  hasDue, clientActivity, isRecent, mayStart,
  shownDueOf, pinsFor, pinTitle, threadWhy, prepOnly,
  answerTitle, shortName,
  teamLate, teamLateCount, teamLateSegment, teamLateSplit, teamSplitText, teamLateWho, LATE_WITH_TEAM,
  teamLateOnly,
  goOf, goMine, goOnly, goWithMail,
  NO_REPLY_WHAT, keptPace, noDateGroup, noReplyNow, paceOnly, paceWord,
} from './queue'
import type { Feed, FeedThread, KnownClient, QueueItem } from './queue'
import {
  LABEL, THREAD_ID, autoLinkFate, autoLinkFor, bandWords, buttonLabel, claimText, clientThreads, declaredOther, foldGroups, hasWaiting, isStillOpenRow, kickoffText, onlyClients,
  newerThreadFor, openCommand, ownerOf, platformOf, recommend, feedRowsOf, threadIndex,
  HANDLER_QUERY, HANDLER_WAIT_MS, OPENERS, handlerOf, detailLine, openFailureFor, openRejection, openWhyWords, rowButtons, rowDetail, rowFor, rowGroups, sharedThreads, signatureOf, secondThreadSentence, startKickoff, threadLink, titleLooksLike, titleSuggestion,
  REFRESH_FAILED, asksForPrep, autoUpdatable, autoUpdateDue, autoUpdateTarget, bandText, chipTitle, newPackageFor, ownPackage, readyPackage, seenNow, selfUpdateAt, selfUpdateText, updatePace, waitingText,
  FRESH_SAVING, draftsComing, freshParagraph, freshReading, prepDue, replacedBy,
  buildHeading, buildMore, buildOf, buildShown,
  teamCount, teamHeading, teamOf, teamPane, teamPerson,
  START_ALL_MAX, startAllKickoff, START_MISSING, notStartedText, packageReady, awaitingPackage, readyPackages, packageArrived, rowPinWords, rowPinsOf, startMissingLabel, AWAY_REASON, ownThreads, START_ALL_WORDS, startWords, startFillSaid, kickoffsAnswer,
  ARCHIVED_REASON, KICKOFF_PENDING_MS,
  fitPinReport, lookupOrder, pinReport, pinReportForOlderOw, refusedPinCount, refusedPinsText,
  awayHandoverText, awayPromptLine, awaySorted, cardedClients, carryKickoff, replacedLine, switchPromptLine, transcriptPath,
  DETACH_SELF_NOTE, isChildThread, recordLooksFinished, recordPrs, rowPrOpen, withTopLevelStep, withoutTopLevelStep,
  USER_PLACED_SEARCH, userPlacedHits, userPlacedRefusal,
  ANSWER_CLEARED, ANSWER_CLIENTS_ONLY, answerArgs, answerNoted, declaredOf,
  RUN_WAIT_NO_THREAD, runWaitNotedUnlinked, baselineOf, newSince, runMissedTitle, runReport, runState, runWaitArgs, runWaitNoted, runWaitSuffix, runWaitWhy, runWaitsOf,
  HANDOFF_TOLD_MAX, handoffNoteFor,
  CARDS_BACKGROUND, CARDS_MAX, CARD_SELF_STEP, cardPrompt, cardsAnswer, readCardsFile, switchPlanFiles, switchPlanScript,
} from './threads'
// (0.7.119) the "Prepare the switch" card at the weekly threshold, on the founder's own profile
import { BYPASS_MODE, SWITCH_PREP_BACKGROUND, SWITCH_PREP_BUSY_MS, SWITCH_PREP_CARD_LEAD, SWITCH_PREP_KEY, SWITCH_PREP_LEAD, SWITCH_PREP_PRESS_MS, SWITCH_PREP_TITLE, SWITCH_PREP_TRIES, cardAtOf, homeModeOk, isHomeTitle, isPrepTitle, profileAccountOf, switchPrepDue, switchPrepHome, switchPrepMove, switchPrepPrompt, switchPrepReadingWhy, switchPrepStartPrompt, weeklyOf } from './switch-prep'
import type { SwitchPrepRec } from './switch-prep'
import type { CacheLife, CardResult, CostSeen, RunState, RunWait, SwitchPlanFiles } from './threads'
// (0.7.106) the mm tool's short description, and `mm help` with the formats and detail it used to carry
import { MM_TOOL_TEXT, helpText, unknownCommand } from './help'
import type { OpenWhy, RowPin, AppThread, AwayClient, Declared, Fold, Kickoff, LookupSeen, Pairs, PinReport, Recommendation, Replaced, Row, RowButton, RowState, FirstSeen, Sent } from './threads'
import {
  INTERNAL_NAME, INTERNAL_NOTE, NUDGE_AFTER, NUDGE_INTERNAL, NUDGE_NONE, NUDGE_TEXT, SKILL_KEY, afterPersonClose, clientName, displayName, kindOf, mergeCurrent, mergeTime, opensBySelf,
  parseClientTime, parseSkillMap, pressNote, secondLine, skillName, taskFrom, thisThread, titleForClaude, trackLabel, trackLines, trackStatus, weekIsDue,
  MORE, localClock, timeAsOf,
  LINE_BANK, LINE_CHOICES, LINE_KEY, LINE_LATER, LINE_NEW, TICKET8, askNote, asksForLine, asksInSession, bankLine, bankNote, declareLineText, forClaude, lineAskKey, lineAskText,
  lineButton, lineNote, lineOfThread, linkedText, newScopeNote, noBankText, proposalArgs, proposedText, statusLineTitle, taskLabel, ticketOf,
  BAD_ESTIMATE, modeOf, noPrepaidText, offersPrepaid, reasonOf, recordedText, settleOf,
} from './track'
import type { ClientTime, Current, How, ProjectKind, ScopeLine, SkillEntry, ThreadLine, TimeProject, TimeRecord } from './track'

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
// (`userPlacedNow`), and no note, update step or press step goes to a thread on record again. Law Office of Gilda McDowell's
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

const EXT = 'https://onboarding-wizard.massmarket.ai/api/ext'
// Keep equal to .claude-plugin/plugin.json; scripts/release.mjs checks it. (0.7.19) Exported for the tests alone: the lease
// another session of this same version holds.
export const VERSION = '0.7.135'
/** The version that changes the person's thread list view once per machine (R15): it is recorded with the change. */
const VIEW_VERSION = '0.5.2'
const CLIENT_HEADER = { 'X-MM-Client': `mm-bridge/${VERSION}` }
const VIEW = { plugin: 'mm-bridge', key: 'view' } as const
const QUEUE = { plugin: 'mm-bridge', key: 'queue' } as const
const NOTICE = { plugin: 'mm-bridge', key: 'notice' } as const
const BAND = { plugin: 'mm-bridge', key: 'band' } as const
const FOLDS = { plugin: 'mm-bridge', key: 'folds' } as const
/** (0.7.34) The pane's Team now, from the store (`drawTeam`). */
const TEAMNOW = { plugin: 'mm-bridge', key: 'teamNow' } as const
/** (0.7.53) The pane's Working manually in browser part, from the store (`drawBrowser`). */
const BROWSER = { plugin: 'mm-bridge', key: 'browser' } as const
/** (0.7.38) The ready reply packages this thread's pane listed last (`revealNewPackages`). */
const SEEN_PACKAGES = { plugin: 'mm-bridge', key: 'seenPackages' } as const
/** (New people) This thread's own presses on `New people`: the open picker, presses in flight, what OW refused. */
const PEOPLE = { plugin: 'mm-bridge', key: 'people' } as const
/** (0.6.0) This thread's Tracking part of the pane: its current project, the pane's title, the lines. */
const TRACK = { plugin: 'mm-bridge', key: 'track' } as const
/** (0.6.0) This session's own record: the person's prompts, a pane they closed, a SINGLE-SESSION run. */
const SESS = { plugin: 'mm-bridge', key: 'sess' } as const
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
/** (0.7.0) The band's line for a client's thread whose work matches no line on the quote. */
const LINE = { plugin: 'mm-bridge', key: 'lineAsk' } as const
const PANE_VIEW = 'mm-view'
const PANE_QUEUE = 'mm-queue'
const SYNC_MS = 5 * 60_000
const TICK_MS = 60_000
/**
 * (0.7.76, Rob 2026-11-24: "Update should have hit as soon as the transcript finished processing") How often the thread that
 * polls asks OW's drafts pulse (`GET /drafts-pulse`, `pulsePass`): a key that changes when a reply draft is written or a
 * package's build ends. A changed key syncs at once, so new drafts reach the feed within a minute instead of at the next of
 * the five-minute syncs (SYNC_MS). Three small reads on OW, against the closeout's dozens.
 */
const PULSE_MS = 60_000
/** (0.7.76) After OW answers the pulse 404 or 405 (an OW without the route yet), it is not asked again for this long. */
const PULSE_MISSING_MS = 30 * 60_000
/**
 * (0.7.76) A pulse answered this recently says this computer reads an OW that marks a package still being built (the feed's
 * `building`, the same OW release): only then does a finished package go at once (`updatePace`).
 */
const PULSE_KNOWN_MS = 10 * 60_000
/** (0.5.3) How often a thread withdraws its own chips that are no longer wanted, from the store alone (`chipsPass`). */
const CHIPS_PASS_MS = 15_000
/** How long the sync's lease (`mm.lease`) holds after its last write: a holder that stops writing it lets it run out after this. */
const LEASE_MS = 150_000
/**
 * (0.7.19) How often the session that holds the lease writes it again between its ticks (`renewLease`): the lease alone,
 * never a sync. A bridge up to 0.7.18 takes a lease the moment its `until` has passed, whoever holds it, and looks once a
 * minute (TICK_MS); written every 30 s, a lease has 120 s or more left whenever it looks, so it takes it only after four
 * renewals in a row were missed: when the holder's process has stopped.
 */
const LEASE_RENEW_MS = 30_000
const MAX_WRITES = 24
/** (0.7.28) The most refused pins one sync record keeps. */
const PIN_REFUSED_MAX = 10
/** (0.7.29) How long a thread the app refused a pin or an unpin for, (0.7.33) or a new name for, waits before it is asked again (`mm.pinwait`, `mm.namewait`). */
const PIN_WAIT_MS = 6 * 3_600_000
const DAY_MS = 24 * 3_600_000
/** A session's own pair (Claude Code session id → app thread) is kept this long after it last ran. */
const PAIR_KEEP_MS = 30 * DAY_MS
/** The most threads the store remembers an original title, or an unlink, for. */
const REMEMBER_MAX = 300
/** A link the person made or used stays pinned this long, ahead of the cap. Real hours: this is not a client's clock. */
const ACTED_MS = DAY_MS
/**
 * (0.7.16, Rob 2026-11-03) A switch on record that no pass has handed over yet (`mm.switchPins` holds none: 0.7.15 and
 * older kept no such record) is handed over only while it is this recent: the first sync of 0.7.16 repairs the switch of
 * 11-03, never an older one. Real hours: this is not a client's clock.
 */
const SWITCH_PINS_UPGRADE_MS = 48 * 3_600_000
/**
 * (0.7.16, Rob 2026-11-03: "I never pinned it myself.") A new thread found pinned with no pin record yet, whose first
 * prompt opened with its client's [mm-link] marker less than this long ago (`mm.markedAt`), was started and pinned by
 * Claude (a kickoff): its first pin is the bridge's. Real minutes.
 */
const KICKOFF_PIN_MS = 30 * 60_000
/** The desktop app's own record of a thread is read only when it changed in this long. */
const RECORD_MAX_AGE_MS = 30 * DAY_MS
/** `local_<id>.json`: one record per thread, named by the app's thread id. */
const RECORD_FILE = /^(local_[A-Za-z0-9_-]{1,100})\.json$/
/** The most record files opened in one sync. */
const RECORDS_PER_SYNC = 40
/** (0.7.127) The files opened at most for the syncing thread's own record, first in the sync and within RECORDS_PER_SYNC (a thread's record in each profile's folder). */
const OWN_RECORD_TRIES = 4
/** (0.7.44) The most record files a switch's handover opens, apart from RECORDS_PER_SYNC: one per client thread here, at most. */
const HANDOVER_RECORDS = 40
const SESSION_ID = /^[A-Za-z0-9_-]{1,100}$/
// (0.5.23) AUTO_MISSES and MISS_GAP_MS are gone: a link the bridge made by itself is no longer undone because the
// feed's threads (the last 14 days) stop listing its thread. Its record keeps `miss` (always 0) for older versions.
/** The most threads asked for by id in one sync: linked or pinned threads the app's list (its 60 most recent) left out. */
const LOOKUPS_PER_SYNC = 10
/** (0.7.23) The most threads `mm.lookups` keeps a record of (when each was last asked for by id). */
const LOOKUPS_SEEN_MAX = 1000
/** (0.7.23) An unchanged pin report goes to OW again after this long; a changed one at the next sync. Real minutes. */
const PIN_REPORT_EVERY_MS = 30 * 60_000
/** (0.7.23) After OW answers 404 or 405 for the pin report (the route is not deployed yet), the bridge waits this long. */
const PIN_REPORT_MISSING_MS = 6 * 3_600_000
/**
 * (0.7.20) The most threads past the app's list one sync asks for by id to find a missing client's thread here by the
 * bridge's name for it (`namedBeyond`), apart from LOOKUPS_PER_SYNC. Each is a local call that answers at once; what was
 * learnt is kept (`mm.namedHere`), so the next sync goes on where this one stopped.
 */
const NAMED_LOOKUPS_PER_SYNC = 20
/** (0.7.20) The same, in the sync `kickoffs` runs before it hands out a client that has no thread here. */
const KICKOFF_NAMED_LOOKUPS = 100
/**
 * (0.7.6) The most archived threads one sync asks the app to unarchive (`revive`): as many as one sync may update by
 * itself (AUTO_UPDATES_PER_SYNC), since each is brought back for its update. Each ask may wait on the person (the app
 * asks them first) up to APP_WAIT_MS; the rest wait for the next sync.
 */
const REVIVALS_PER_SYNC = 3
/** A chip the bridge minted is remembered this long: a thread started from it later than that is a thread like any other. */
const CHIP_KEEP_MS = 30 * DAY_MS
/** The most chips remembered at once. */
const CHIPS_MAX = 250
/** The most chips one thread mints by itself, soonest due first. */
const AUTO_CHIPS_MAX = 5
/**
 * (0.5.4, C1-C3) The chips a thread mints by itself from this version on carry this mark. One without it (0.5.3's
 * copy in every running thread) is withdrawn by the thread that minted it on its first pass (C6).
 */
const CHIP_GEN = 4
/** (0.5.4, C3) A thread whose tick ran no longer ago than this is running: it can hold a chip. */
const ALIVE_MS = 5 * 60_000
/**
 * (0.7.72) How long a thread's claim to a no-thread client's Start card holds unless it is renewed (`claimCards`). Its holder
 * renews it on its ticks while the card is up, so a claim outlives a thread that stopped by no more than a running thread's
 * tick does (ALIVE_MS).
 */
const CLAIM_MS = ALIVE_MS
/** (0.7.72) The store's record of those claims, by client. */
const CLAIMS_KEY = 'mm.cardClaims'
/** (0.7.34) How often Team now is read while its dropdown is open on this computer, and while it is closed. */
const TEAM_OPEN_MS = 60_000
const TEAM_CLOSED_MS = 5 * 60_000
const TEAM_SLACK_MS = 10_000
/** (0.7.53) How often the lease holder reads Working manually in browser (`browserPass`): the lines are of the last 15 minutes. */
const BROWSER_EVERY_MS = 3 * 60_000
/** (0.7.53) A browser line older than this is not drawn, whatever the last read said (a lease holder that stopped reading). */
const BROWSER_LINE_MS = 15 * 60_000
/** (0.7.53) How long an answered question stays left out here, until OW's reads agree; and the most kept. */
const BROWSER_ANSWERED_MS = 24 * 3_600_000
const BROWSER_ANSWERED_MAX = 50
/** (0.7.34) Team now on a pane whose OW has no such route yet. */
const TEAM_MISSING = 'Team now is not available yet.'
/** (0.7.85) How often today's numbers are read (OW works them out at most once in that time, for everyone). */
const STATS_EVERY_MS = 10 * 60_000
/** (0.7.85) How long an OW without `GET /day-stats` is not asked again: an hour, so the numbers come soon after OW has the route. */
const STATS_MISSING_MS = 60 * 60_000
/** (0.7.103) How often the usage portions are read while a pane is open (`usageWanted`): every 10 minutes, one read for the computer. */
const USAGE_EVERY_MS = 10 * 60_000
/** (0.7.103) How long a read of the usage portions is waited for: past it, the band is hidden until the next read. */
const USAGE_WAIT_MS = 5_000
/**
 * (0.7.103) The pane opening wants the portions read again (`usageWanted` 'open'), unless a read was asked this recently, and no
 * two reads are asked closer than this (`usagePass`): the app opening thirty threads' panes together makes one read, not thirty.
 */
const USAGE_OPEN_GAP_MS = 60_000
/** (0.7.34) How long a client's mail with no package holds back the chip for a client with no thread: then it comes without one. */
const CHIP_NO_DRAFTS_MS = 2 * 60 * 60_000
/** (0.5.4, C3) A no-thread client's chip moves to the thread the person works in once they have worked elsewhere this long. */
const HANDOVER_MS = 10 * 60_000
/** (0.5.7) How long a session goes by its last look at which session tools the app gives it (`sessionTools`). */
const TOOLS_EVERY_MS = 5 * 60_000
/** (0.5.12) A client whose thread is being started is that session's alone this long (`mm.starting`); (0.5.25) claimed by `kickoffs`. */
const STARTING_MS = 2 * 60_000
/** (0.5.25) How long a kickoff the mm tool handed Claude (`mm.kickoffs`) can still link the thread that opens with it. */
const HANDED_KEEP_MS = DAY_MS
/** (0.5.25) The most handed kickoffs on record. */
const HANDED_MAX = 100
/**
 * (0.5.11, Rob 10-15: update threads by itself) The most client threads this machine updates by itself in an hour, and in a day.
 * (0.5.13, Rob 10-15: "12 updates an hour") The hour's was 6.
 */
const AUTO_UPDATES_PER_HOUR = 12
const AUTO_UPDATES_PER_DAY = 40
/**
 * (0.5.13) The line saying a client was not updated because the hour's or the day's cap is reached is written to the
 * notice log at most once per client in this long, across every running thread (`capNotice`, `mm.capLogged`).
 */
const CAP_LOG_EVERY_MS = 3_600_000
/**
 * ⛔ (0.7.99) What updates by itself let past the hour's and the day's caps have used up (`mm.capExempt`, key → when: a reply
 * package's id or a new pin, each once, `capExemptKeys`), kept this long, and the most kept.
 */
const CAP_EXEMPT_KEEP_MS = 30 * DAY_MS
const CAP_EXEMPT_MAX = 500
/** (0.5.11) An update a session is about to send by itself is that session's alone this long (`mm.updating`). */
const UPDATING_MS = 2 * 60_000
/** (0.5.11, review of PR #15, F1) The most updates sent by itself from one sync: the rest wait for the next sync. */
const AUTO_UPDATES_PER_SYNC = 3
/** (0.5.11, review of PR #15, F5) A thread the person used this recently is not updated by itself: the next sync tries again. */
const AUTO_IDLE_MS = 10 * 60_000
/**
 * ⛔ (0.7.101, the speed pass, 2026-12-03) How long after a thread's last activity its prompt cache still holds, less a margin: Claude
 * Code keeps a desktop thread's context in a one-hour cache. An update whose news is tasks and tickets alone (`quietNews`) goes only
 * into a thread used within it.
 */
const WARM_MS = 55 * 60_000
/** (0.5.11, review of PR #15, F4) A session reads what the time-tracking hook is no more often than this. */
const HOOK_CHECK_MS = 10 * 60_000
/** (0.5.7) A band note (what a Start all came to; 0.5.7 to 0.5.23 also a thread started by itself) shows in every thread this long. */
const NOTE_SHOW_MS = 15 * 60_000
/**
 * (0.5.7) What start_session's `background` carries, which a "fresh" session requires (at least 80 characters, the
 * app's own schema): the brief itself is the client's kickoff, unchanged.
 */
const START_BACKGROUND =
  'Opened by the Massmarket bridge (mm-bridge) for one client on the Needs-you list. The brief is the kickoff the bridge sends that client\'s thread; its [mm-link] marker links this thread to the client.'
/** R10: how long a press, or a chip minted by itself, waits for the app before it says so. */
const APP_WAIT_MS = 15_000
/** R10: after the app did not answer a chip, or refused one, this thread mints none by itself for this long (or until its next turn). */
const MINT_PAUSE_MS = 10 * 60_000
/** (R9) A sync on record older than this is not a read the band may call all clear from. */
const STALE_SYNC_MS = 3 * SYNC_MS
/** A chip whose withdrawal fails this many times is forgotten. */
const DISMISS_TRIES = 5
/** A press on a row's button is in flight no longer than this: after it, the row takes a press again. */
const PRESS_HOLD_MS = 30_000
/** The system's opener is given this long to take a thread's link. */
const OPEN_WAIT_MS = 10_000
/**
 * After a route call that can close something in this thread (R6), one sync runs this long after the last
 * such call: at once (Rob, 2026-10-13), and calls made within the same second still make one sync.
 */
const ASK_WAIT_MS = 1_000
/** A feed this session read may be taken for a press's refresh while it is younger than this (S2). */
const FEED_REUSE_MS = 60_000
/** A pickup view this session read is drawn at once, while it is read again, when it is younger than this. */
const PICKUP_REUSE_MS = 60_000
/** The most pickup views remembered. */
const PICKUPS_MAX = 20
/** What the pane says while it has nothing to draw yet: the list, or a client's pickup view. */
const CHECKING = 'Checking…'
/**
 * (New people) Someone a press resolved stays off this computer's `New people` this long (`mm.peopleDone`), whatever
 * a feed read before the press still says. Real time: it is not a client's clock. Past it, a person OW still lists
 * as open is shown again.
 */
const PEOPLE_DONE_MS = 30 * 60_000
/** (New people) The picker's first option: no project picked yet. */
const PICK_NONE = 'none'
/** (New people) The picker's options that turn to the page before or after this one (`routePage`): never a project's id. */
const PICK_PREV = 'page-prev'
const PICK_NEXT = 'page-next'
/** (New people) The surfaces whose element table has a Select (the engine's `Elements`): the mobile app's has none yet. */
const PICKER_SURFACES: ReadonlySet<string> = new Set(['terminal', 'desktop', 'vscode'])
/** (0.7.66) The most of a search the picker keeps: more than any name it could find. */
const QUERY_MAX = 200
/**
 * (New people) What a person can do with someone under `New people`, as OW's resolve route names it: `route`,
 * `bootstrap` and `not_client` for an email; `handled` and `not_client` for a HighLevel Directory lead (OW refuses
 * `route` and `bootstrap` for one).
 */
type PersonAction = 'route' | 'bootstrap' | 'handled' | 'not_client'
/** (New people) The verb a refused press's line starts with: `Couldn't route: ...`. */
const PERSON_VERB: Readonly<Record<PersonAction, string>> = { route: 'route', bootstrap: 'start a project', handled: 'mark it handled', not_client: 'mark it not client mail' }

/**
 * `[mm-link <project id>]`, counted only at the very start of a prompt: the message itself, or (0.5.8) the task
 * the app's wrapper carries (`promptOf`). Never anywhere else in the text.
 */
const MARKER = /^\[mm-link ([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\]/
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
function promptOf(text: string): { prompt: string; task: boolean } {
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
const PERSON_ORIGINS: ReadonlySet<string> = new Set(['composer', 'bridge', 'sdk'])
/**
 * (0.5.8) The app's own delivery of a started thread's first task, for a fork or an offer's brief. It counts for
 * the marker only in the app's `Task (…):` wrapper (`promptOf`), and for nothing else.
 */
const STARTED_TASK_ORIGIN = 'auto-continuation'

const NO_THREAD_LIST = 'The app\'s thread list is not available here.'
/** What `link` from anything but the person says of a client the person linked to another thread (F4). */
const alreadyHas = (client: string) => `${client} already has a thread. Only the person can move it: they type /mm link ${client} in the thread that should have it.`
/** R10: what a press that makes a chip says before it asks the app for anything (the app before 10-14: spawn_task). */
const MAKING_CHIP = (client: string) => `Making a chip for ${client}…`
/** R10: what it says when the app does not answer that in APP_WAIT_MS. */
const NO_ANSWER = (client: string) => `The app did not answer in 15 seconds, so no chip was made. Type /mm start ${client} in any thread.`
/** (fix round 1, L10) What a second message to a client says while the first is still going out. */
const STILL_GOING = (client: string) => `A message to ${client}'s thread is still going out. Check that thread before pressing again.`
/** R10 (Opus, 10-13, decision 1): what Update or Claim says when the app has not confirmed its message in APP_WAIT_MS. */
const NOT_CONFIRMED = (client: string) => `The app has not confirmed the message to ${client}'s thread yet. Check that thread before pressing again.`
/** R15: said once in the pane, the time the thread list's view is changed on this machine. */
const VIEW_NOTICE = 'Your thread list is now grouped by date, newest activity first, with pinned threads on top. Change it any time from the sidebar\'s filter menu.'
const THREAD_GONE = 'That thread is no longer available. The list has been refreshed.'
/** What Claude is told when it calls the tool with a verb only the person may use. */
const ONLY_THE_PERSON = {
  // (0.7.77) Needs you draws no Update (Rob 2026-11-25): the person types it, or picks it from the client's thread's right-click menu
  update: 'Only the person can do this: they type /mm update <client>, or right-click in the client\'s thread and choose Update this thread.',
  start: 'Only the person starts a thread: they press Start thread in the pane or type /mm start <client>, which puts their words in the prompt box. On a turn the person typed to ask for it, call mm with "kickoffs <client>" (or "kickoffs" for every missing thread) and start each with start_session as it says.',
} as const

type Mcp = { content?: Array<{ type: string; text?: string }>; isError?: boolean }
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
type Pin = { projectId: string; client: string; byUs: boolean; internal?: true; again?: true; carried?: string; at?: number; waiting?: true }
/** (0.7.28) One `set_pinned` the app refused: which thread, whose, which way, and in its own words. */
type PinRefused = { thread: string; client?: string; pinned: boolean; why: string }
/** (0.7.33) One `set_session_title` the app refused: which thread, whose, and in its own words. */
type NameRefused = { thread: string; client?: string; why: string }
/**
 * (0.7.29) A thread the app refused a pin or an unpin for, as anything but a scheduled task's run (`mm.pinwait`): not asked
 * again before `until`. `why` outlives `until`, so the same refusal is reported once however many times it is retried.
 */
type PinWait = { until: number; why: string }
/** (0.7.28) The words the app refuses to pin a scheduled task's run in. */
const SCHEDULED_RUN = 'is a scheduled task run'
type Last = {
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
  /** (0.7.71) What this computer has alerted for, or recorded quietly (alerts.ts `Alerted`): kept on the sync record, read as data. */
  alerted?: unknown
  /** Clients whose reply drafts a teammate holds: listed, never pinned, never counted. ((0.7.12) No `older` any more: a record an older version stored with one is read without it.) */
  teammate?: QueueItem[]
  /** (0.5.2, R8) Clients whose package waits for the server's check of our newer send: off the list, not pinned, not counted. */
  checking?: QueueItem[]
  /** (0.7.27) The feed's role was `founder`: his page shows neither With a teammate nor Team · late (`showQueue`). */
  founder?: true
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
   * (0.7.19) The mm-bridge that made this sync (`storeLast`). Up to 0.7.18 a sync carried none: the lease's holder syncs
   * again at its next tick when the sync on record is an older bridge's (`olderSync`).
   */
  version?: string
}
/**
 * (0.7.11) The away clients the last sync found, each checked again (a uuid project, an app thread id, a name), and only
 * while its link is still that thread: a client whose new thread here has linked itself since is none of them any more.
 */
function stillAway(last: Pick<Last, 'away'> | null | undefined, links: Readonly<Record<string, string>>): AwayClient[] {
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
function awayThread(last: Last | null | undefined, pid: string, sid: string): boolean {
  if (Array.isArray(last?.away) && last.away.some(a => Boolean(a) && a.projectId === pid && a.sid === sid)) return true
  return storedRec(last ?? null, pid)?.away === true
}
/** (0.7.11) The away clients off the Needs-you list: Start missing threads and `kickoffs` count them beside `needingThreads`. */
const awayOffList = (last: Last | null | undefined, links: Readonly<Record<string, string>>): AwayClient[] => stillAway(last, links).filter(a => a.listed !== 'items')
/** Every client the last sync listed, in any of its lists: what a button, a command or a thread's own pane may be about. */
const listedIn = (last: Last | null | undefined): QueueItem[] => [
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
type Unpinned = { at: number; mail: number; pkg: number; task: number; seen?: number }
/**
 * (0.5.3) The person went on in the client's linked thread while a chip for a new thread (R3, or R8's long-thread
 * one) was waiting: in which thread, when, and the newest time of each kind of thing the client had then. Until
 * something newer than both comes for the client, or its link moves, those chips are spent and none is minted.
 */
type ClaimedHere = { sid: string; at: number; newest?: { mail: number; pkg: number; task: number } }

/**
 * (0.5.3) Whether a claim in place still holds: the client is still linked to the thread it was made in, and
 * nothing newer has come for the client since (each kind measured against the later of the claim and what the
 * client had then: a task's time can be its due time, still ahead).
 */
function claimHolds(claim: ClaimedHere | undefined, projectId: string, links: Readonly<Record<string, string>>, last: Last | null): claim is ClaimedHere {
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
const replacesThread = (c: Chip, sid: string): boolean => c.need !== 'here' && (c.had === sid || c.need === 'long')
/**
 * (0.5.4, C3) What each running thread last said of itself: when its tick last ran, and when the person last wrote
 * in it (their own prompt). The thread the person is working in now holds a no-thread client's chip.
 */
type Seen = Record<string, { tick: number; human?: number; home?: false }>
type Verb = RowButton
/** A link the person made or used: which thread, and when. */
type Acted = Record<string, { sid: string; at: number }>
/**
 * A chip the bridge minted for a client and the person has not started yet. A chip shows only in the
 * thread that minted it, and only that thread's session can withdraw it, so the record says which.
 * One live chip per client: minting another marks the earlier one `superseded`.
 */
type Chip = {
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
type CardClaims = Record<string, CardClaim>
/** (0.7.72) A chip that is a no-thread client's Start card the thread put up by itself, of this version's: the kind a claim guards. */
const isCard = (c: Chip): boolean => Boolean(c.auto) && c.gen === CHIP_GEN && (c.need ?? 'start') === 'start'
/**
 * A link the bridge made by itself and the person has not acted on: its thread, how many syncs in a row
 * the feed has not listed it, and when the last of those was counted.
 */
type Auto = Record<string, { sid: string; miss: number; at?: number; made?: number }>
/** What the app's record of a thread said when it was opened: its modified time then, and the session id if it gave one. */
type Records = Record<string, { m: number; cli?: string }>
/**
 * The app's threads as one sync sees them. `complete` is false for an empty list (the app's list leaves the
 * calling thread out, so a person with one open thread gets none): this thread is then the whole list, and
 * ⛔ nothing may be dropped on its word.
 */
type Listed = { threads: AppThread[]; complete: boolean }
/**
 * One pass over a feed. `listed` is false where the app's thread list could not be had. `unseen` holds the
 * linked or pinned threads the list left out and the app did not answer for: kept, and not acted on.
 * `stored`: no pass was made. A press's answer drawn from what the last sync stored, `live` holding at most
 * the row's own thread as the app answered for it by id (`storedPass`, S2).
 */
type Pass = { last: Last; live: Map<string, AppThread>; pairs: Pairs; listed: boolean; unseen: ReadonlySet<string>; stored?: true }
/** Who ran a /mm command: the person, or anything else (the model through the tool, another session, a schedule, a plugin). */
type By = 'person' | 'other'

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
const pressing = new Map<string, number>()
let pressCount = 0
/** The one sync this session owes after a reply draft was sent or discarded in it (askSync): its timer, or none. */
let askTimer: { cancel: () => void } | null = null
/**
 * What this session's Update sent into a thread, by client and thread: the kickoff's signature. Asked before
 * every Update beside what is stored, so a second press never sends the same kickoff into the same thread,
 * even when the store refused every write after the first went (review of 79cbc596, F2).
 */
const sentHere = new Map<string, string>()
/**
 * The chips this session minted whose record the store refused, by client, thread and what they carry: a
 * second press mints none while the store cannot say the chip is there. Forgotten once the record is written,
 * or the client has moved on (M1).
 */
const mintedHere = new Set<string>()
/** The chip mints in flight in this session (thread, client, signature): a second is not started while one waits for the app. */
const minting = new Set<string>()
/**
 * Fix round 1, F4: every chip this session minted, by thread, client, id and time (`chipKey`), as this session
 * knows it, whatever the store lost to another session's write: a record missing from the store is written back
 * (the 1 to 3 second check, and every tick), never minted again, and still withdrawn. Forgotten once withdrawn.
 */
const ownChips = new Map<string, Chip>()
/** (0.7.101) The chips on record as each thread's last 15-second pass read them (`chipsPass`): its band is worked out again when they move. */
const chipsSeen = new Map<string, string>()
const chipKey = (c: Chip): string => `${c.threadId}\n${c.projectId}\n${c.taskId}\n${c.at}`
/**
 * R10, by session: no chip is minted by itself before `until` (the app did not answer one, or refused it), and
 * `atTurn`, the next turn in the thread tries again (the app did not answer one outside a turn). (Keyed by the
 * session as `selves` is: several sessions run against one module in a test.)
 */
const mintPause = new Map<string, { until: number; atTurn: boolean }>()
/** R15: the sessions that tried the view change already. */
const viewTried = new Set<string>()
/** The clients whose message (Update, Claim) is in flight in this session: their press stays held until the app answers it. */
const sending = new Set<string>()
/**
 * The feed this session read last: when, and the sync record the pass over it stored (`wrote`, as stored). A
 * press takes it again only while it is younger than FEED_REUSE_MS AND the store still holds that very
 * record: no other session has synced since, so the list drawn from it is the list drawn now (S2).
 */
let recent: { at: number; feed: Feed; wrote: string } | null = null
/** The pickup views this session read, by package: drawn at once for a press while they are read again. */
const pickups = new Map<string, { at: number; text: string }>()
/** (0.5.28, internal asks) The ask pages this session read, by ask: drawn at once for a press while they are read again, as `pickups`. */
const askViews = new Map<string, { at: number; text: string }>()
/** Each session's newest draw of its client part: an older one still reading its view draws nothing over it. */
const viewDraws = new Map<string, number>()

/**
 * A write that failed after the person's act went (an Update's message, a chip): noted where the bridge's
 * other errors go, the heartbeat file the timer's and registration's errors go to. Never swallowed silently.
 */
async function noteFailure($: EngineInterface, what: string, err: unknown): Promise<void> {
  await beat($, { ok: false, writeError: short(`${what}: ${errorText(err)}`, 300) })
}

const textOf = (r: Mcp) => (r.content ?? []).filter(c => c.type === 'text').map(c => c.text ?? '').join('\n')
const short = (s: string, n = 200) => s.replace(/\s+/g, ' ').slice(0, n)
const errorText = (err: unknown) => short(err instanceof Error ? err.message : String(err), 300)
/** The member's address as the feed gave it, kept to what an address is made of. */
const memberText = (member: unknown) => (typeof member === 'string' ? member : '').replace(/[^A-Za-z0-9._%+@-]/g, '').slice(0, 120)
/** A thread name the bridge wrote itself: never anybody's original title. */
const isOurTitle = (title: string) => /^(?:🔴|🟡|🟢|🔵|✓|🚧|📦|🔨|📐)\s/u.test(title)
/**
 * (0.7.20) A name of the bridge's when it is read as evidence of whose a thread is (`ownHere`): its marks, or an older
 * bridge's with a two-digit rank in front, as `clientInTitle` and `threadTitleShort` read them.
 */
const OUR_NAME = /^(?:\d{2}\s+)?(?:🔴|🟡|🟢|🔵|✓|🚧|📦|🔨|📐)\s/u

async function mcpJson($: EngineInterface, server: string, tool: string, args: Record<string, unknown>): Promise<unknown> {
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
async function within<T>($: EngineInterface, work: Promise<T>, ms = APP_WAIT_MS): Promise<{ ok: true; value: T } | { ok: false }> {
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
async function mcpJsonWithin($: EngineInterface, server: string, tool: string, args: Record<string, unknown>): Promise<unknown> {
  const r = await within($, mcpJson($, server, tool, args))
  return r.ok ? r.value : null
}

async function home($: EngineInterface): Promise<string> {
  return (await $.env.get('HOME')) ?? (await $.env.get('USERPROFILE')) ?? ''
}

// ---------------------------------------------------------------- (0.5.5) a newer mod installed on this machine

/** How often a thread looks for a newer mod. */
const VERSION_EVERY_MS = 5 * 60_000
/**
 * (0.7.19) A later mm-bridge has RUN on this machine when a thread running it reported its version (`mm.versions`) no
 * longer ago than this: a session behind it leaves the sync to it (`behindBy`). One only in the plugin cache, that no
 * thread runs yet, says to restart and stops nothing, so the sync never stops between an install and the first thread
 * that loads it.
 */
const RAN_HERE_MS = 3_600_000
/**
 * (0.7.19) How often a running thread writes its own version again (`mm.versions`): well inside RAN_HERE_MS, so a thread
 * that runs a later bridge is always on record as running. (Until 0.7.18: once an hour, DAY_MS / 24.)
 */
const VERSION_REPORT_MS = 30 * 60_000
/**
 * The newest mm-bridge on this machine, by session, when it is later than this thread's own VERSION ('' otherwise), and
 * when that was looked for. (0.7.19) `ran`: the newest later one a thread on this machine reported running in the last
 * RAN_HERE_MS ('' when none).
 */
const newerMod = new Map<string, { version: string; at: number; ran: string }>()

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

/**
 * (0.7.19) The later mm-bridge this session last found RUNNING on this machine (`checkVersions`: reported in `mm.versions`
 * in the last RAN_HERE_MS), or '' when it found none: a session behind one leaves the sync to it. A later one only in the
 * plugin cache does not count: it draws the restart line, and the sync goes on here. No store read, no app call.
 */
function behindBy(id: string): string {
  return newerMod.get(id)?.ran ?? ''
}

/** (0.5.5, way (a)) The versions of mm-bridge in the plugin cache: the folder names that are versions. [] when it cannot be listed. */
async function installedVersions($: EngineInterface): Promise<string[]> {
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

async function token($: EngineInterface): Promise<string> {
  try {
    const t = (await $.fs.read(`${await home($)}/.claude/mm-hooks/token`)).trim()
    if (t) return t
  } catch {
    // no token file: handled below
  }
  throw new Error('not set up on this computer: no tracker token. Run the Massmarket installer from the time tracker extension.')
}

// The desktop app's session tools (list, rename, pin) exist only in its Code tab. Elsewhere (a terminal
// session) the bridge still answers /mm, it just has no threads to pin or rename.
async function desktopOnly<T>(work: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await work()
  } catch {
    return fallback
  }
}

async function selfId($: EngineInterface): Promise<string> {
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
async function knownSelf($: EngineInterface): Promise<string> {
  return selves.get(await instanceId($)) ?? ''
}

async function instanceId($: EngineInterface): Promise<string> {
  return String((await $.session.id()) ?? '')
}

/** A thread as the app answered it, kept to the fields the bridge uses; null for anything that is not an open thread. */
function asThread(raw: unknown): AppThread | null {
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
    // (0.7.90) a pull request of its that is not merged or closed, by the app's list: never archived by itself (`archivePass`)
    ...(rowPrOpen(t) ? { prOpen: true as const } : {}),
    // (0.7.90) its permission mode, where the app says (this thread's own): only a thread in bypass permissions archives
    ...(typeof (t as { permissionMode?: unknown }).permissionMode === 'string' ? { permissionMode: String((t as { permissionMode?: unknown }).permissionMode).slice(0, 40) } : {}),
  }
}

/** (0.7.28) Whether the app's answer for a thread says it is a scheduled task's run: `get_session` does, its list does not (measured 2026-11-06). */
function scheduledRun(raw: unknown): boolean {
  const id = (raw as { scheduledTaskId?: unknown } | null | undefined)?.scheduledTaskId
  return typeof id === 'string' && id !== ''
}

/** (0.7.10) An absolute folder path on this computer, on one line: a Mac or Linux path, or a Windows drive path. */
function isFolder(v: unknown): v is string {
  return typeof v === 'string' && v.length <= 1024 && !/[\r\n\0]/.test(v) && (/^\/./.test(v) || /^[A-Za-z]:[\\/]/.test(v))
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
async function sessions($: EngineInterface): Promise<Listed | null> {
  return desktopOnly<Listed | null>(async () => {
    // (R10: an app that does not answer in time is no list: unknown, never none)
    const others = await mcpJsonWithin($, 'ccd_session_mgmt', 'list_sessions', { limit: 60 })
    if (!Array.isArray(others)) return null
    const me = asThread(await mcpJsonWithin($, 'ccd_session_mgmt', 'get_session', { session_id: 'self' }))
    if (others.length === 0) return me ? { threads: [me], complete: false } : null
    const threads: AppThread[] = []
    for (const raw of [me, ...others]) {
      const t = asThread(raw)
      if (t && !threads.some(x => x.sessionId === t.sessionId)) threads.push(t)
    }
    return { threads, complete: true }
  }, null)
}

/**
 * One thread, asked for by id: for a linked or pinned thread the app's list left out (the list holds its 60
 * most recent). The thread when it is open; 'gone' ONLY when the app says there is no such thread or shows
 * it archived; 'unknown' for any error, any other answer, or no app to ask. ⛔ Only 'gone' may drop a link,
 * and (0.5.23) the sync's own pass drops one only on `askApp`'s finer answer, checked against the app's record.
 */
async function lookup($: EngineInterface, sid: string): Promise<AppThread | 'gone' | 'unknown'> {
  const found = await askApp($, sid)
  return found === 'archived' || found === 'notfound' || (typeof found === 'object' && found.isArchived) ? 'gone' : found
}

/**
 * (0.5.23) `lookup`, with its 'gone' told apart: 'archived' when the app shows the thread archived, 'notfound' when
 * the app says it has no such thread. The app answers "not found" for a thread of the person's OTHER Claude profile
 * on this computer as well (checked 2026-10-21: a thread open in one profile is "not found" from a session in the
 * other), so the sync checks a 'notfound' against the app's own record of the thread before it drops anything.
 */
async function askApp($: EngineInterface, sid: string): Promise<AppThread | 'archived' | 'notfound' | 'unknown'> {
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
 * (0.7.6) A client's own archived thread the bridge asked the app to unarchive (`mm.revived`, by thread): for which
 * client, when, the newest time of each kind of thing the client had then (as `Unpinned` keeps them), and how it went
 * (`ok`: null while the app is asked). ⛔ It is not asked about again, whatever became of it, until something newer
 * than those arrives for the client: a refusal or an unanswered ask is not asked again on every sync (each one may put
 * a question to the person), and a thread the person archives again after it came back stays archived until then.
 */
type Revived = { pid: string; at: number; mail: number; pkg: number; task: number; ok: boolean | null }

/** (0.7.6) The newest time of each kind of thing a client has: what "something newer arrived" is measured against. */
const newestOf = (it: QueueItem): { mail: number; pkg: number; task: number } => ({ mail: Number(it.newest?.mail) || 0, pkg: Number(it.newest?.pkg) || 0, task: Number(it.newest?.task) || 0 })

/** (0.7.6) Whether a client's archived thread may be asked about now: never asked about for it, or something newer has arrived for the client since. */
function mayRevive(was: Revived | undefined, it: QueueItem): boolean {
  if (!was || typeof was !== 'object' || was.pid !== it.projectId) return true
  const n = newestOf(it)
  return n.mail > (Number(was.mail) || 0) || n.pkg > (Number(was.pkg) || 0) || n.task > (Number(was.task) || 0)
}

/**
 * (0.7.6, Rob 2026-10-27: "we should always pin the most recent thread from that client") Brings back a client's newest
 * own thread, which the app here shows archived (`reconcile`): the ask on record first (`mm.revived`, over a fresh copy:
 * a store that refuses it asks the app nothing, so the ask is never repeated on every sync), then the app is asked to
 * unarchive it, then asked for the thread by id. The thread, open, when both answered so; otherwise undefined, and the
 * caller links, pins, names and stamps nothing. One line in the notice log either way, and nothing in the pane.
 */
async function revive($: EngineInterface, it: QueueItem, sid: string, now: number): Promise<AppThread | undefined> {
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
async function restoreThread($: EngineInterface, it: QueueItem, last: Last, shown?: string): Promise<string> {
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

/**
 * (0.7.6) An Update put the client's [mm-link] marker into its thread (pressed: at the start of its body; sent by itself:
 * first of all): recorded as that thread's marker (`mm.marked`, and when, `mm.markedAt`), as the marker of a thread's
 * opening message is (`linkFromMarker`). The thread's own hook never records it: it is the bridge's send, not the
 * person's prompt, and it does not open the thread. So a thread whose link later goes is still the client's own, and is
 * taken back or brought back (`ownThreads`) before the client's row offers Start (Leader Transcend, 10-27).
 * ⛔ Never over another client's marker: a thread that carried two clients' markers is nobody's by itself (B3).
 * The time is the first marker's, as `linkFromMarker` keeps it.
 */
async function markUpdated($: EngineInterface, pid: string, sid: string, at: number): Promise<void> {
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

/** Every project id a feed carries, uuids only: what an [mm-link] marker may name. */
function feedProjects(feed: Feed): string[] {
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
function feedThreadsOf(feed: Feed): FeedThread[] {
  return (Array.isArray(feed.threads) ? feed.threads : []).filter(t => t && isUuid(t.project_id) && typeof t.session_id === 'string' && SESSION_ID.test(t.session_id))
}

/** (0.5.17) A feed read that failed. `retryable`: OW answered 5xx, or the call got no answer at all. */
class FeedReadError extends Error {
  constructor(message: string, readonly retryable: boolean) {
    super(message)
  }
}

async function fetchFeed($: EngineInterface): Promise<Feed> {
  const held = await token($)
  const init = { headers: { Authorization: `Bearer ${held}`, ...CLIENT_HEADER } }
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
  // (0.7.55) whose token it was read with, for the sync record made from it (`storeLast`)
  feedHolder.set(feed, sigHash(held))
  recent = { at: await $.clock.now(), feed, wrote: '' }
  return feed
}

/** (0.7.55) The tag of the token each feed this session read was read with (`holderTag`): `Last.holder`. */
const feedHolder = new WeakMap<Feed, string>()

/**
 * (0.7.27) ⛔ `pace` absent means OW could not read it this time, never that everyone is on track: the reader keeps what it had
 * (`keptPace`), and a read leaves what the next miss keeps. An OW that has never sent the key, and the founder's feed, store
 * nothing and change nothing. A store that fails costs the memory alone, never the feed.
 */
async function keepPace($: EngineInterface, feed: Feed, now: number): Promise<void> {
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

async function storeGet<T>($: EngineInterface, key: string, fallback: T): Promise<T> {
  const v = await $.store.get(key)
  return (v === undefined || v === null ? fallback : v) as T
}

/** Keeps the newest `max` entries of a record the store holds (insertion order). */
function capped<T>(record: Record<string, T>, max = REMEMBER_MAX): Record<string, T> {
  const keys = Object.keys(record)
  for (const k of keys.slice(0, Math.max(0, keys.length - max))) delete record[k]
  return record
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
async function patchStore<T extends object>($: EngineInterface, key: string, empty: T, change: (fresh: T, stored: boolean) => boolean | void): Promise<T> {
  const v = await $.store.get(key)
  const shaped = v !== null && typeof v === 'object' && Array.isArray(v) === Array.isArray(empty)
  const fresh = (shaped ? v : empty) as T
  if (change(fresh, v !== undefined) === false) return fresh
  await $.store.set(key, fresh)
  return fresh
}

const sameValue = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b)
/** A copy of what a pass read, to tell later what the pass itself changed. */
const copyOf = <T,>(v: T): T => JSON.parse(JSON.stringify(v ?? null)) ?? v

/**
 * What a pass changed in a map, entry by entry, made on the store's fresh copy (`patchStore`): `before` is
 * the map as the pass read it, `after` as the pass left it. An entry the pass did not change is left as the
 * store has it now, and so is one another session changed since the pass read it: a sync never takes back a
 * link, a pin or a record written while it ran (it sees it on its next pass). Answers whether it changed
 * anything. `only` makes just the entries it set (`set`) or just the ones it removed (`delete`): a record
 * another depends on is written before it and removed after it (F2).
 */
function applyChanges<V>(fresh: Record<string, V>, before: Readonly<Record<string, V>>, after: Readonly<Record<string, V>>, only?: 'set' | 'delete'): boolean {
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
function applyLinkChanges(fresh: Record<string, string>, before: Readonly<Record<string, string>>, after: Readonly<Record<string, string>>): boolean {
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
function applyListChanges(fresh: string[], before: readonly string[], after: readonly string[]): boolean {
  const off = before.filter(x => !after.includes(x))
  const on = after.filter(x => !before.includes(x) && !fresh.includes(x))
  const kept = fresh.filter(x => !off.includes(x))
  if (kept.length === fresh.length && !on.length) return false
  fresh.splice(0, fresh.length, ...kept, ...on)
  return true
}

/** 1 to 3 seconds, spread by the thread's own id: a dozen threads that start together do not check again together. */
function settleMs(id: string): number {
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
const claimMark = (id: string): number => (1 + (idHash(id) % 4_095)) / 4_096

/**
 * Once, 1 to 3 seconds after a write the person's own act made (a marker's link, a session's own pair), it is
 * read again and written again if it is gone: what two sessions meeting between a read and a write can still
 * lose (patchStore), and what a set the engine could not lock in time never wrote. Anything going wrong here
 * is swallowed: the next sync is the fallback.
 */
function settleLater($: EngineInterface, id: string, check: () => Promise<void>): void {
  try {
    $.clock.after(settleMs(id), () => void check().catch(() => {}))
  } catch {
    // no timer here: nothing is checked again
  }
}

/**
 * The app's list of threads does not say which Claude Code session runs in each, and the feed names a
 * thread by that session id (it is what the worklog hook sends). So every session writes down its own
 * pair, and the session that syncs reads them all: a thread opened since this version was installed can
 * be matched to the client its session declared.
 */
async function recordSelf($: EngineInterface): Promise<void> {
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

/** A thread linked by the person (a command, a button, a chip's first message) may link itself again later. */
async function forgetUnlink($: EngineInterface, sid: string): Promise<void> {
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
 * Every known pair: what each session wrote down about itself, and what the app's records gave. The
 * records are looked at only when the feed names at least one session to match.
 */
async function allPairs($: EngineInterface, now: number, live: ReadonlyMap<string, AppThread>, feedThreads: readonly FeedThread[]): Promise<Pairs> {
  const pairs = await storeGet<Pairs>($, 'mm.threads', {})
  if (!feedThreads.length) return pairs
  try {
    await readRecords($, now, live, pairs)
  } catch {
    // no pairs from the app: the pairs each session records are the only source
  }
  return pairs
}

/** (0.5.23) One of the app's record files on disk: where it is, its folder (one per Claude profile), when it last changed. */
type RecordFile = { path: string; dir: string; mtimeMs: number }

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
type RecordSaid = { archived: boolean; dir: string; starred?: boolean; cli?: string; cwd?: string; finished: boolean; openPr?: true; mergedPr?: true; focused?: number }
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
 * (0.5.23) Where a thread is that the app could not find from here, by the app's own records on this computer:
 *   away      its record says it is open, in another profile's folder than this thread's own (or this thread's own
 *             record cannot be read): the thread is there, in the profile the person is not using now
 *   here      its record says it is open, in this thread's own folder: the app here would have found it
 *   archived  its record says it is archived
 *   none      no record of it changed in RECORD_MAX_AGE_MS, or no records at all on this computer
 *   unknown   the files this sync may open (RECORDS_PER_SYNC) are spent
 */
type RecordSays = 'away' | 'here' | 'archived' | 'none' | 'unknown'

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
function recordReader(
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

/**
 * (0.7.20) What `namedBeyond` last learnt of a thread the bridge named, past the app's list here (`mm.namedHere`, by
 * thread): when its record was written then (`m`, by the listing) and the client its name named (`c`, as `nameKey` keys a
 * name; '' for a name that is not the bridge's, a thread archived, or one the app here has no such thread for). The app
 * writes a thread's record whenever its name changes, so while `m` is the same the name is too: the thread is not asked
 * for again, unless its name named a client that is missing a thread here now.
 */
type NamedSeen = { m: number; c: string }
/** (0.7.20) The most threads `mm.namedHere` keeps. */
const NAMED_SEEN_MAX = 1000

/**
 * ⛔ (0.7.20, measured 2026-11-04: Agile Process Solutions' and Legacy Law's threads here were past the app's 60 most recent,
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

/** What a client's thread has now (Update sent it, or a chip it opened with carried it): written last, so the cap keeps the newest. */
async function putSent($: EngineInterface, projectId: string, sent: Sent): Promise<void> {
  await patchStore<Record<string, Sent>>($, 'mm.sent', {}, all => {
    delete all[projectId]
    all[projectId] = sent
    capped(all)
  })
}

/** The person made or used this link (Update, /mm link): its thread stays pinned for a day, and a pin they took off it comes back. */
async function stamp($: EngineInterface, projectId: string, sid: string): Promise<void> {
  const now = await $.clock.now()
  await patchStore<Acted>($, 'mm.acted', {}, acted => {
    for (const [pid, a] of Object.entries(acted)) if (!a || now - a.at >= ACTED_MS) delete acted[pid]
    acted[projectId] = { sid, at: now }
  })
  await pinAgain($, sid)
}

/** The person acted on this thread's client (Update, Start, /mm link): the pin they took off it may come back. */
async function pinAgain($: EngineInterface, sid: string | undefined): Promise<void> {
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
async function claim($: EngineInterface, projectId: string | undefined, sid: string): Promise<void> {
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

/** (0.7.11) The most clients `mm.activity` keeps. */
const ACTIVITY_MAX = 500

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
async function reconcile($: EngineInterface, feed: Feed, known?: Pairs, opts: { deep?: boolean } = {}): Promise<Pass> {
  const now = await $.clock.now()
  // Lists, a client in exactly one. Only `items` pins and is counted. Clients whose reply drafts a teammate holds are
  // listed under the list, closed. ⛔ (0.7.12, Rob 2026-10-30: "We shouldn't be considering anything that's older than
  // the cutoff date") A client whose only items were due before the cut (`listCutoff`) is in none of them: as a client
  // with nothing, its thread clears. Until 0.7.12 it was listed under Older, its thread named with how late it was.
  const lists = buildLists(feed, now)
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
  }
  const member = memberText(feed.member)
  /** (0.7.27) What his page leaves out goes by this, on a redraw from the stored sync too. */
  const founderMark = feed.role === 'founder' ? { founder: true as const } : {}
  const projects = feedProjects(feed)
  /** (New people) Who wrote to us and matched no project (the founder's and a PM's feed only), and where Route can send them: kept only while there is somebody. */
  const people = peopleRows(feed, now)
  const newPeople = people.length ? { people, routeTo: routeChoices(feed) } : {}
  const listed = await sessions($)
  const live = new Map((listed?.threads ?? []).map(s => [s.sessionId, s] as const))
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
  /** (0.7.11) A `start` for a client that may have no new thread: no Start on its row. */
  const quietened = (it: QueueItem, rec: Recommendation): Recommendation => (rec.state === 'start' && !rec.archived && !canStart(it) ? { ...rec, dormant: true } : rec)

  // No thread list here (a terminal session, or an answer from the app that is not a list of threads): the
  // list of clients is shown, each with the recommendation the last sync in the app gave it, and nothing
  // about threads is touched. Links, pins, unlink records and stored titles stay exactly as they are.
  // ⛔ No recommendation carries a thread: with no list there is nothing for Update to act on.
  if (listed === null) {
    const recs: Record<string, Recommendation> = {}
    for (const it of [...items, ...quiet, ...checking]) recs[it.projectId] = quietened(it, carried(it, true))
    // (0.7.11) with no list, where each client's thread is cannot be told: the away clients the last sync found are kept
    const last: Last = { at: now, member, items, ...also, ...founderMark, pinned: before?.pinned ?? 0, recs, projects, ...newPeople, ...(Array.isArray(before?.away) && before.away.length ? { away: before.away } : {}), ...(before?.alerted !== undefined ? { alerted: before.alerted } : {}) }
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
  /** (R18; fix round 1, L8) What an unpin becomes on an internal project's thread: only a pin the bridge put there comes off. */
  const unpinFor = (it: QueueItem, unpin: 'ours' | 'any'): 'ours' | 'any' | false => (it.internal || internal.has(it.projectId) ? 'ours' : unpin)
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
  const tracked = new Set([...Object.values(links), ...Object.keys(pins), ...released])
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
  // whose message carried its marker; Leader Transcend, 10-27), never one `mm.shared` holds. And an archived one is no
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
   * (`nameOwners`): the feed's short name and project name, a list's, a pin record's. So `✓ Legacy Law · clear 4:28 PM`
   * names the project "Legacy Law — Bethany Casey", which its kickoffs call Legacy Law Bethany Casey. ⛔ A name two clients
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
    const paused = Boolean(await $.store.get('mm.paused'))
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
          if (!onList || paused || internalItem || !canStart(it) || !autoUpdatable(it, now) || !mayRevive(tried[sid], it)) there = 'skip'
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
    // WHOSE THREAD IS IN THIS PROFILE IS LINKED TO IT, NEVER COUNTED AS MISSING. On 11-03 after Rob's switch, Black-Peak and
    // Ground Crew Systems each had an open thread here, marked as theirs (`mm.marked`), and no link: the loop above takes a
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
    // tool's `kickoffs` offered to start new threads for Agile Process Solutions and Legacy Law, each linked to its thread in
    // another profile, though each had an OPEN thread in this one named by the bridge for it (`🔴 16h left · Agile Process
    // Solutions · reply ready`, an older bridge's wording, and `✓ Legacy Law · clear 4:28 PM`). `ownHere` would have taken
    // either by that name; it was never shown them. It looks only in the app's list, which holds the 60 most recently
    // active threads (a list of 200 came back as no list at all on 10-20, 0.5.21), and the two were last active on 10-19 and
    // 10-20 while 93 open threads of that profile were more recent. At 16:50 another thread sent each one a message, both
    // went to the top of the list, and the next sync (16:51:11) linked Agile by this very rule. So, for each client the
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
  // routine started a thread for Roman Seges with its [mm-link] marker and pinned it (its Step 5 said to). The bridge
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
   * internal project's (R18: the bridge never takes the person's pin off such a thread).
   */
  const clientThreadsHere = (): Array<{ pid: string; sid: string; s: AppThread }> => {
    const out: Array<{ pid: string; sid: string; s: AppThread }> = []
    for (const [pid, sid] of Object.entries(links)) {
      const s = live.get(sid)
      if (!s || s.isArchived || !isUuid(pid) || !THREAD_ID.test(sid) || away.has(sid) || unseen.has(sid) || gone.has(sid) || ownerOf(sid, links) !== pid) continue
      const had = pins[sid]
      if (had !== undefined && had.projectId !== pid) continue
      if (listedNow.get(pid)?.internal === true || internal.has(pid) || INTERNAL_PROJECTS.has(pid) || internalPin(had)) continue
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
    if (!sid || !s) continue
    if (s.pinned) {
      delete unpinned[sid] // pinned again, by the person
      continue
    }
    const pin = pins[sid]
    if (pin?.byUs && pin.projectId === it.projectId && !(sid in unpinned)) unpinned[sid] = { at: now, ...newestOf(it), seen: pinSeen }
  }
  // ⛔ (0.7.68) A DECLARATION GOES with its thread: archived or gone (the app said so, by its list or asked by id), or no client's
  // linked thread any more (unlinked, or its client moved to another thread). One this pass cannot see is kept, as its link is.
  for (const sid of Object.keys(declared)) {
    if (gone.has(sid) || live.get(sid)?.isArchived === true || records.said(sid)?.archived === true || ownerOf(sid, links) === undefined) delete declared[sid]
  }
  // ⛔ (0.7.70) and so does a scheduled wait
  // (a linked thread's goes once it is no longer that project's; one linked to none stays until its runs reported)
  for (const [sid, w] of Object.entries(runWaits)) {
    if (gone.has(sid) || live.get(sid)?.isArchived === true || records.said(sid)?.archived === true || (w.project !== undefined && ownerOf(sid, links) !== w.project)) delete runWaits[sid]
  }
  // ⛔ (0.7.68) The person took the pin off a thread its declaration pinned (`Pin.waiting`, ours or theirs), on any client's thread
  // here, on a list or not (the loop above reads only a listed client's, and only our pin): remembered as every unpin of theirs
  // is, so that declaration does not pin it again. A thread pinned again (by them) drops the record, as above.
  for (const { pid, sid, s } of clientThreadsHere()) {
    const pin = pins[sid]
    if (s.pinned) {
      if (!listedNow.has(pid) && (declared[sid] || pin?.waiting)) delete unpinned[sid]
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
    if (sid && live.has(sid) && !named.has(sid) && staysOff(sid, it)) {
      named.set(sid, { it, unpin: false, title: threadTitle(it, now) })
      stayedOff.add(sid)
    }
  }
  // (0.7.18) a client whose drafts or tickets a teammate has is named and never pinned. ⛔ (0.7.21) For the founder, and
  // (0.7.34) for the PM: such a client's thread is named and our pin comes off it (0.7.18 to 0.7.33 pinned it for them)
  for (const it of quiet) {
    const sid = links[it.projectId]
    if (!sid || !live.has(sid) || named.has(sid)) continue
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
    if (!sid || !live.has(sid) || want.has(sid) || named.has(sid)) continue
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
    if (!pid || !s || s.isArchived || !isUuid(pid) || away.has(sid) || unseen.has(sid) || gone.has(sid)) continue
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
    named.set(sid, { it, unpin: prev?.unpin === 'any' ? 'any' : prev?.unpin === false ? false : 'ours', title: `${prev?.title ?? threadTitle(it, now)} · ${runWaitSuffix(st, now)}` })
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
  // declaration goes (the person's prompt there, `waiting clear`, the thread archived or unlinked) the rules above and below act
  // on it as on any pin of ours again. ⛔ The person's unpin stands for that declaration: an unpin found after it was made
  // (`Unpinned.at` later than `Declared.at`) keeps the pin off, and is kept on record while it stands; a newer declaration pins
  // the thread again. ⛔ The same on every computer: the thread is in that person's profile, so its question is theirs.
  /** (0.7.68) The threads a declaration pins this pass: thread → its client, the declaration and the name it gets. */
  const asking = new Map<string, { pid: string; d?: Declared; title: string; name: string; /** (0.7.71) a missed run's (0.7.84: or a failed one's) alert key: once per miss or failed note */ runSig?: string }>()
  /** (0.7.68) The threads whose declaration the person's unpin holds off: named as before, never pinned for it. */
  const askHeld = new Set<string>()
  /** (0.7.68) The name of each client a declaration pins or would pin, for the pin report. */
  const askNames = new Map<string, string>()
  for (const { pid, sid, s } of clientThreadsHere()) {
    const d = declared[sid]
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
    if (s && pins[sid]?.byUs && s.pinned) {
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
    if (s.title !== a.title && !(await rename(s, a.title)) && !live.has(sid)) continue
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
    if (w.repinned !== undefined && s.pinned) {
      if (!(await setPin(sid, false))) continue
      s.pinned = false
      writes++
      const { repinned: _was, ...rest } = w
      runWaits[sid] = rest
    }
    if (st.kind === 'done') delete runWaits[sid]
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
      if ((pin.byUs || (clear && !inside && !pastCut.has(pin.projectId) && !carriedNow.has(sid) && !theirsForAnswer)) && s.pinned) {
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
    if (!s || internal.has(pid) || INTERNAL_PROJECTS.has(pid) || internalPin(was.pins[sid])) continue
    // ⛔ (0.7.12) a thread pinned with no pin record of ours, whose client the cut alone cleared (`pastCut`): the pin is
    // the person's, and it stays. (Our own pin there came off in the loop above, from its record.)
    // (0.7.44) nor a thread a handover carried, on that pass
    // (0.7.68) nor a thread a declaration pins this pass: its clear is acted on once the declaration goes
    if (asking.has(sid)) continue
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
  const chips = await chipsOf($, now)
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
    const found: Recommendation =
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
    // (0.7.11) a quiet client: no Start
    const rec = quietened(it, found)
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
  const last: Last = { at: now, member, items, ...also, ...founderMark, pinned: pinnedHere, recs, projects, ...newPeople, ...(refused.length ? { pinRefused: refused.slice(0, PIN_REFUSED_MAX) } : {}), ...(nameRefused.length ? { nameRefused: nameRefused.slice(0, PIN_REFUSED_MAX) } : {}), ...(runHeldWords.size ? { held: Object.fromEntries(runHeldWords) } : {}) }
  // (0.7.23, Rob 2026-11-05: "it should be everything that should be pinned, and there should be another indicator, like a
  // green light beside it, to show if it is or not.") What should be pinned and whether it is, once the pass is done: sent to
  // OW for the team's daily "Pins by person" image after everything else of this pass (`sendPinReport`). ⛔ Built from what
  // the pass already holds: no app call, no write, and a failure here costs the report alone.
  let report: PinReport | undefined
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
      // (0.7.70) and a client whose thread a scheduled wait holds unpinned: off the person's plate until the run says otherwise
      checkedOff: new Set([...checkedOff, ...runHeld]),
      // ⛔ (0.7.68) the threads a declaration pins or would pin: their client and thread
      waiting: new Map([...asking, ...[...askHeld].map(sid => [sid, { pid: ownerOf(sid, links) ?? '' }] as const)].map(([sid, a]) => [a.pid, sid] as const)),
      // ⛔ (0.7.124, Rob approved 2026-12-11 Claude's recommendation: "I agree on all the recommendations") and the declaration
      // standing on each linked thread, as this pass holds it: its kind and question go to OW on the client's items (`waiting`),
      // used only in the person's own morning email and DM; OW strips the question from every other reader
      declared: sid => (Object.hasOwn(declared, sid) ? declared[sid] : undefined),
      byUs: sid => pins[sid]?.byUs === true,
      client: (pid, sid) => listedNow.find(i => i.projectId === pid)?.client ?? pins[sid]?.client ?? askNames.get(pid),
    })
    // (0.7.34, Rob 2026-11-07: "what is pinned needs to be easy to see") and on the sync record, for the pane's marks
    last.rowPins = rowPinsOf(report)
  } catch {
    report = undefined
  }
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
      if (freshAuto[d.pid]?.sid === d.sid && freshActed[d.pid]?.sid !== d.sid) continue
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
  // (0.7.68) the declarations this pass let go (archived, gone, unlinked): only those, over a fresh copy
  await patchStore<Record<string, Declared>>($, 'mm.waiting', {}, fresh => applyChanges(fresh, declaredWas, declared))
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
  // (0.6.0) each thread's current project, from what this pass read and the links it wrote (once per feed)
  // (0.7.28) a scheduled task's run is `gone` to the links and pins alone: its current project is left as it is
  if (!known) await currentPass($, { now, links, was: was.links, moved: moves, live, gone: new Set([...gone].filter(sid => !Object.hasOwn(runs, sid))), feedThreads, pairs, complete: listed.complete, lookups: asked }).catch(() => {})
  // (0.7.71) what this pass alerts for, on the record it writes: a new pin's notification, a landed package's sound
  const alerts = await alertPlan($, { now, before, pins: newPins, ready: readyPackages(items) }).catch(err => {
    void noteFailure($, 'alerts', err)
    return null
  })
  if (alerts) last.alerted = alerts.next
  else if (before?.alerted !== undefined) last.alerted = before.alerted
  await storeLast($, feed, last)
  // (0.7.11) a sync in another profile than the last one: the person switched Claude profiles now (`awayNote` tells
  // Claude once a switch). Written after the sync record, so the switch is never seen before its away clients.
  // (0.7.13) with the profile left (`from`): only a sync that saw another profile before is a switch the routine runs for
  if (own !== undefined && profileSeen?.dir !== own) {
    const from = typeof profileSeen?.dir === 'string' && profileSeen.dir ? { from: profileSeen.dir } : {}
    await $.store.set('mm.profile', { dir: own, since: now, ...from }).catch(() => undefined)
  }
  await showQueue($, member, items, rows, last.pinned, now, folds, now, last)
  // (0.7.71) a new pin for the person: one notification each and one quiet sound; a reply package of theirs that landed: the sound alone
  await alertsAfter($, alerts, now).catch(err => noteFailure($, 'alerts', err))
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
 * (0.7.38, Rob 2026-11-07: "if one arrives, the side panel should scroll up to the top to see it automatically") The viewer's
 * ready reply packages this thread's pane lists now (`readyPackages`), kept per thread: one it did not list before
 * (`packageArrived`) scrolls the pane to its top, where the client part and Needs you now are. A pane that is not drawn, or a
 * surface that does not scroll it, says why (`deny`) or throws, and nothing else happens. (The test kit has no window to move:
 * its engine answers this call "no implementation", so the tests cover `packageArrived` and the order, not the move.)
 */
async function revealNewPackages($: EngineInterface, items: readonly QueueItem[]): Promise<void> {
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

/**
 * (0.7.73) The You section's rows for the rows `Needs you now` listed: each client's own item (what is needed, by when, why), its pin from
 * the report, what our reply left open (R8), and the thread a press opens: the row's own, never a title look-alike's. Late first, then by
 * deadline (you.ts). ⛔ Pure: no store call, no app call.
 */
function youOfListed(listed: readonly Row[], byPid: ReadonlyMap<string, QueueItem>, pins: Readonly<Record<string, RowPin>> | undefined, now: number): MmYouRow[] {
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

async function sync($: EngineInterface): Promise<Last> {
  return (await syncPass($)).last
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
 */
async function catchUp($: EngineInterface): Promise<void> {
  try {
    const last = await storeGet<Last | null>($, 'mm.last', null)
    if (!last || !Number.isFinite(last.at)) return
    const { value: queue } = await $.state.get(QUEUE)
    const { value: band } = await $.state.get(BAND)
    const listBehind = Boolean(
      queue && Array.isArray(queue.rows) && Array.isArray(last.items) && (queue.warning ? last.at > (queue.warnedAt ?? Infinity) : !(Number(queue.syncedAt) >= last.at)),
    )
    if (listBehind) await drawStored($, last, await $.clock.now())
    if (listBehind || !(Number(band?.at) >= last.at)) await refreshBand($)
  } catch {
    // the next tick, or the next pass, tries again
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
 * A client's recommendation as the last sync stored it, with the thread it named: what a press acts on (S2).
 * Undefined when there is none, or it has a shape no version wrote. (A sync by an older version stored the
 * state under `action`.)
 */
function storedRec(last: Last | null, projectId: string): Recommendation | undefined {
  const was = last?.recs?.[projectId] as (Partial<Recommendation> & { action?: unknown }) | undefined
  const state = was?.state ?? was?.action
  if (!was || (state !== 'update' && state !== 'start' && state !== 'current') || typeof was.reason !== 'string') return undefined
  const t = was.target as { sid?: unknown; title?: unknown; suggested?: unknown } | null | undefined
  const target = t && typeof t === 'object' && typeof t.sid === 'string' && t.sid && typeof t.title === 'string' ? { sid: t.sid, title: t.title, suggested: t.suggested === true } : undefined
  const fresh = was.state !== undefined ? was.fresh === true : state === 'start' && !target
  const archived = state === 'start' && typeof was.archived === 'string' && THREAD_ID.test(was.archived) ? was.archived : undefined
  // (0.7.11) a quiet client's start: no Start
  const dormant = state === 'start' && !archived && was.dormant === true
  return { state, reason: was.reason, ...(target ? { target } : {}), ...(fresh ? { fresh: true as const } : {}), ...(was.away === true ? { away: true as const } : {}), ...(archived ? { archived } : {}), ...(dormant ? { dormant: true as const } : {}) }
}

/**
 * The three lists as the last sync stored them, drawn in this thread's pane: no feed call and no app call (S2).
 * R16 (0.5.2): its rows are worded at that sync's own moment, the one the threads were named at, so a row and
 * its thread's name never disagree (Rob saw `1d late` on a row and `2d late` on its thread).
 */
async function drawStored($: EngineInterface, last: Last, now: number): Promise<void> {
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
import { teamFrom, teamHeadingNow, teamLines, teamText, withMoves } from './team'
import { myStatsLine, myStatsSays, nyDay, statsFrom, teamStatsLines, teamStatsText } from './stats'
import type { DayStats } from './stats'
import { portionsFrom, usageLines } from './usage'
import { alerterAccounts, fableSeenFrom, fableSeenWith, hereOf, liveFrom, planLines } from './plans'
import type { MmPlans } from './plans'
import type { UsageLine, UsagePortions } from './usage'
import { ANSWER_INTERNAL, ANSWER_PERSONAL, ASK_HEADING, BROWSER_HEADING, CONFIRM_NOTE, PROFILE_TIP, SAVING, askText, blockLineText, confirmHeading, confirmText, parseBrowserNow, rowLineText, savedText, withoutAnswered } from './browser'
import type { BrowserRead } from './browser'
import type { TeamNow, TeamSeen } from './team'
import { sampleNotBuilt } from './card-parity'
import { agentListReadable, askedOf, busyOf, cardDrawable, cardHooks, cardOf, cardVerdict, checkMissOf, checkedOf, clearCard, currentOf, drawCard, feedbackOf, fillWords, isOnScreen, marksOf, noteAsked, noteDrawn, notePending, noteVersion, onWindows, packagesOfLabel, prepareCard, pressAsk, pressCheck, pressFeedback, pressSign, refreshCard, resetCard, sha256Hex, showKept, toggleDoc, togglePage, turnBegan, turnEnded, turnMark, type Els, type PageRead } from './card'
import { conversationOf, goShaped, humanSaid, packageIdsIn, pageGoOf, postPress, registerPressKey, type PressDeps } from './press'
import { prepareViewer, readInboundMedia, showable, viewerSentence, type InboundMedia } from './media'
import { holderName } from './queue'
import { buildPins, buildUnpinLine, buildWorking, raiseArgs, raiseMoment, raiseSettingOf, raiseText } from './build-runs'
import type { BuildPin } from './build-runs'
import { ALERTS_DUE, ALERTS_EVERY_MS, ALERTS_SWITCH, ALERT_GAP_MS, ALERT_TITLE, SOUND_ASSET, SOUND_GAIN, alertedOf, alertsOn, claimDue, moreAlertText, pinAlertText, pinSig, planAlerts, prepSig, waitingAlertText, waitingSig } from './alerts'
import type { AlertDue, AlertPlan, NewPin } from './alerts'
import { LEVEL_GLYPH, YOU_EVERY_MS, YOU_HEADING, compactLine, dotLabel, tierOf, youDots } from './health'
import type { Overdue, RateWindow } from './health'
import { clientDueOf, internalBehindAt, quietNews } from './queue'
import type { MmStats, MmUsage, MmYou, MmYouRow, MmYouWait } from '../types'
import { NOTHING_NEEDS_YOU, comingUpText, needsYouSet, withWaits, youPace, youPinText, youRows } from './you'
import { RC_PER_THREAD, RC_STALE_MS, heldOf, memOfMac, memOfMeminfo, memOfWindows, rcAdopt, rcCeiling, rcMemoryN, rcPlan, rcSettle, rcStale } from './rc'
import type { MemRead, RcEntry, RcRecord, RcView } from './rc'
import { AWAKE_GAP_MS, findStopped, sameStopped, stoppedBandLines, stoppedLine, stoppedOf, stoppedToDraw } from './stopped'
import type { StoppedKept } from './stopped'
import type { MmStopped } from '../types'

/**
 * The package a client's pickup view reads, or null: the one that is the viewer's to work, or (for the founder) the one that
 * waits for his OK. (0.7.24) A client listed by follow-up steps that wait for a go alone: their follow-ups-only package,
 * whose page lists every step in full (read, never picked up, by drawing it). (0.7.39) And with client messages that package already covers.
 */
function pickupOf(it: QueueItem): string | null {
  const packageId = it.packageId ?? (it.kind === 'ok' ? ((it.open ?? null)?.id ?? null) : null) ?? (goOnly(it) || goWithMail(it) ? (goOf(it)?.packageId ?? null) : null)
  return packageId && isUuid(packageId) ? packageId : null
}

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
      headers: { Authorization: `Bearer ${await token($)}`, ...CLIENT_HEADER },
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

/** (0.7.122) By package: what the client sent besides words, as OW's pickup read here last listed it (`readOwPage`). At most INBOUND_KEPT. */
const inboundRead = new Map<string, InboundMedia[]>()
const INBOUND_KEPT = 50

function noteInbound(packageId: string, items: InboundMedia[]): void {
  inboundRead.delete(packageId)
  inboundRead.set(packageId, items)
  for (const old of [...inboundRead.keys()].slice(0, Math.max(0, inboundRead.size - INBOUND_KEPT))) inboundRead.delete(old)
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

/** How long after a person's session starts its press key is made and offered to OW: after the first tick, never in its way. */
const PRESS_KEY_AFTER_MS = 20_000
/**
 * The longest a prompt that could be a go waits for the thread to be read before it enters (an in-memory read, done in moments):
 * past it the prompt goes in, and no page press is made for it. Words that can be no go never wait (press.ts `goShaped`).
 */
const PAGE_GO_READ_MS = 750
/** The newest messages read for a typed go: the page and every tag after it are near the end. */
const PAGE_GO_MESSAGES = 200
/** At most this many of OW's pages read to find the package a printed page's tag stands for. */
const PAGE_GO_READS = 3

/** What a press call needs (press.ts): OW, the tracker token, the home, and the bridge's own log for what failed. */
async function pressDeps($: EngineInterface): Promise<PressDeps> {
  return {
    home: await home($),
    ext: EXT,
    headers: async () => ({ Authorization: `Bearer ${await token($)}`, ...CLIENT_HEADER }),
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

/** (0.7.120) A typed go's package as the thread printed it: its tag, whether its go only closes it, and the package ids its tool calls named. */
type PageGoSeen = { h12: string; closeOnly: boolean; ids: string[] }

/**
 * (0.7.120, H4) Whether this prompt is the person's go for a page the thread printed, as the send gate reads one (press.ts
 * `pageGoOf`), read before the go enters the thread. ⛔ Only the person's own Enter here (`composer`: what the transcript stores as
 * the human's, the only origin the gate takes): never a plugin's message (the bridge's own card go included), the model's words, a
 * peer, a schedule, a notification, a slash command or a prompt the person does not see as typed. Null for anything else.
 */
async function pageGoBefore($: EngineInterface, e: { text?: unknown; origin?: unknown; isMeta?: unknown; command?: unknown }): Promise<PageGoSeen | null> {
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

/** (0.7.40) The first sentence of a ready answer, as the send gate parses it (`CARD_READY` in send-gate.js). */
const CARD_READY_HEAD = /^card ready: Package ([0-9a-f]{12})\./
/** (0.7.48) A reply that names a package's tag: the only reply rows the `AssistantMessage` hook reads anything for. */
const PACKAGE_TAG = /Package [0-9a-f]{12}/

/** (0.7.40) The package id a `card <package id>` command asks about, read as `runCommand` and `cardCommand` read it; null for any other command. */
function cardAskOf(args: unknown): string | null {
  if (typeof args !== 'string') return null
  const [verb, ...rest] = args.trim().split(/\s+/).filter(Boolean)
  if (verb !== 'card') return null
  const packageId = rest.join(' ').trim().toLowerCase()
  return isUuid(packageId) ? packageId : null
}

/** (0.7.40) What a tool row's output says, as text: the plugin's own `{ result }` string, or content blocks however the row stores them. */
function rowText(out: unknown, depth = 0): string {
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

/**
 * (0.7.41) Whether a sync is on record and lists the package nowhere: not as a client's package, nor as one held or open. A store
 * that cannot be read answers no, so the row keeps the line it had (ROW_GONE).
 */
async function offTheLists($: EngineInterface, packageId: string): Promise<boolean> {
  try {
    const last = await storeGet<Last | null>($, 'mm.last', null)
    if (!last || !Array.isArray(last.items)) return false
    return !listedIn(last).some(i => pickupOf(i) === packageId || (i.open ?? null)?.id === packageId || goOf(i)?.packageId === packageId)
  } catch {
    return false
  }
}
/** (0.7.40) The draw failures of a row already noted this session: one line each in bridge-notices.log. At most ROW_FAILURES_MAX, the oldest dropped first. */
const rowFailures = new Set<string>()
export const ROW_FAILURES_MAX = 200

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
const drawnRows = new Map<string, RowKind>()
const ROWS_MAX = 500
/** (0.7.40) What a call's row drew: the card, or a line in its place. (0.7.48) `below`: the line saying the card is drawn under the thread's line. */
type RowKind = 'card' | 'line' | 'below'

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
/** (0.7.48) By the live call's tool_use_id: the reply row (`<surface>:<requestId>`) that draws its card. At most ROWS_MAX, the oldest dropped first. */
const lineOfCall = new Map<string, string>()
/**
 * (0.7.48) By reply row: the call that was live when the row first named that call's tag. A row stays with that call, so when the same tag
 * is asked for again only the line after the newer call draws the card; an older line keeps its words alone. At most ROWS_MAX.
 */
const callOfLine = new Map<string, string>()

/** (0.7.48) Keep a row map to ROWS_MAX, the oldest dropped first. */
function trimRows<V>(map: Map<string, V>): void {
  for (const old of [...map.keys()].slice(0, Math.max(0, map.size - ROWS_MAX))) map.delete(old)
}

/**
 * (0.7.40) This row drew its own tree, the card or a line. A row new to the list, or one that drew the other kind, asks for one redraw
 * (`$.ui.invalidate`), so an answer drawn before its row was built is drawn for it too; one already listed as it is asks for none, so the
 * redraw ends there.
 */
function noteRow($: EngineInterface, row: string, kind: RowKind): void {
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
 * (0.7.40) What the thread is told when the live ready row could not be drawn (Rob, 2026-11-09: "There needs to be some fail-safe here"):
 * framed as the bridge's, never the person's words. It changes no record, no note and no prompt box.
 */
export const DRAW_FAILED = (label: string): string =>
  `[Massmarket bridge] The card for Package ${label} could not be drawn in this thread. Print the whole page now, as client-reply-prep §9.3 says for a card that is not ready.`
/**
 * (0.7.40) The tags the thread was told of (`DRAW_FAILED`): once a tag a session, so it can never repeat or loop. (0.7.75) Kept on the
 * thread's record too (`CardShown.told`), so a new process of the thread tells none of them again.
 */
const drawFailTold = new Set<string>()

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
type CardShown = { asked: MmCardAsked; line?: string; told: string[] }
/** (0.7.75) The threads whose record is kept, the oldest dropped first; and the tags told kept on each, the newest. */
const CARD_SHOWN_MAX = 200
const TAGS_TOLD_MAX = 30
/** (0.7.75) Each thread's record as this process read it from the store, or has changed it since, by session id. */
const shownKept = new Map<string, CardShown | null>()

/** (0.7.75) A record as the store holds it, or null for anything else: none, another shape, a damaged file. */
function readShown(v: unknown): CardShown | null {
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
 * (0.7.75) This thread's record: read from the store once a process (and again after a reload of the code), then as this process keeps it.
 * A tag it says was told is never told here (`drawFailTold`). Null with none, or a store that cannot be read. Reads only. Never throws.
 */
async function shownRec($: EngineInterface): Promise<CardShown | null> {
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
async function keepShown($: EngineInterface, change: (rec: CardShown | null) => CardShown | null): Promise<void> {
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
async function liveAsked($: EngineInterface): Promise<MmCardAsked | null> {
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
function tellDrawFailed($: EngineInterface, label: string, text: string = DRAW_FAILED(label)): void {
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
type Owed = { toolUseId: string; packageId: string; label: string; since: number; armed: boolean; earlier?: { from: number; held?: number } }
let owedCard: Owed | null = null
/** (0.7.75) Whether this process has looked for a card an earlier one owed (`owedFromEarlier`): once, at the first draw of the thread. */
let earlierLooked = false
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
type LineWritten = 'after' | 'before' | 'pending' | 'unread'
/** (0.7.79) By `<row>\n<tool_use_id>`: a reply row already placed after or before that call. At most ROWS_MAX, the oldest dropped first. */
const lineWrittenOf = new Map<string, 'after' | 'before'>()

/** (0.7.79) Text as compared with the transcript's: runs of white space as one space, trimmed. */
const flat = (text: string): string => text.replace(/\s+/g, ' ').trim()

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
 * (0.7.94) A desktop reply row's id: `msg_<id>-t<n>`, the n-th text block of the model's message `msg_<id>` (as the bridge's own record of
 * the rows that took a card holds them, 2026-11-30). The transcript Claude Code writes holds that id on each of the message's lines.
 */
const ROW_OF_MESSAGE = /^(msg_[A-Za-z0-9]{1,128})-t\d{1,4}$/
/** (0.7.94) A row named by its transcript line's uuid, as the terminal names a reply row. */
const ROW_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
/**
 * (0.7.94) How much of the transcript's end is read for the live call's line: the last 1 MiB, then the last 4 MiB (the most one `$.fs.read`
 * returns in Claude Code 2.1.331). Past that, the words decide.
 */
export const TAIL_READS = [1 << 20, 4 << 20]
/** (0.7.94) How many times, a second apart, a row the session holds after the call but the file does not yet is drawn again. */
export const LOOK_AGAIN_MAX = 5
export const LOOK_AGAIN_MS = 1_000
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

/** (0.7.94) One assistant line of a transcript file: its message's id, its own uuid, its text and the tool calls it makes. */
type TranscriptLine = { message: string; uuid: string; text: string; toolUses: string[] }

/** (0.7.94) An assistant line of the main conversation as `rowPlace` reads it; null for any other line or one that does not parse. */
function lineOf(line: string): TranscriptLine | null {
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

/** (0.7.75) The row gave its card back: the thread's record no longer names it as the line that takes the card. Never throws. */
async function forgetLine($: EngineInterface, row: string): Promise<void> {
  await keepShown($, rec => (rec?.line === row ? { asked: rec.asked, told: rec.told } : rec))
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

/**
 * (0.7.75) Whether the transcript shows this ready answer settled after its call: the person's go (`Send package <12>`, or 0.7.96
 * `Close package <12>`, the words the box
 * sends) or the bridge's note for its tag (DRAW_FAILED, CARD_NOT_SHOWN), told by a version before 0.7.75 kept any record of it. A transcript
 * that cannot be read, or no longer holds the call, settles nothing. Reads only. Never throws.
 */
async function settledAfter($: EngineInterface, asked: MmCardAsked): Promise<boolean> {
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
function forgetRow($: EngineInterface, row: string): void {
  if (!drawnRows.delete(row)) return
  try {
    $.ui.invalidate('ui.render')
  } catch {
    // the answer shows at its next draw
  }
}

/** (0.5.28, internal asks) The most ask pages one draw of a client part reads. */
const ASK_PAGES_MAX = 5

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
        headers: { Authorization: `Bearer ${await token($)}`, ...CLIENT_HEADER },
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

/** (0.5.28, internal asks) The ask pages this session read less than PICKUP_REUSE_MS ago, for a draw at once. */
function recentAskPages(it: QueueItem, now: number): Record<string, string> {
  const pages: Record<string, string> = {}
  for (const a of openAsks(it)) {
    const seen = isUuid(a?.id) ? askViews.get(a.id) : undefined
    if (seen && now - seen.at < PICKUP_REUSE_MS) pages[a.id] = seen.text
  }
  return pages
}

/** This draw of the client part is now this session's newest: an older one still reading its view draws nothing over it. */
async function newDraw($: EngineInterface): Promise<() => Promise<boolean>> {
  const id = await instanceId($)
  const draw = (viewDraws.get(id) ?? 0) + 1
  viewDraws.set(id, draw)
  return async () => viewDraws.get(id) === draw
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

/**
 * What a client's part shows, in a word: the thread's note and its part are drawn again only when this changes.
 * (0.5.28, internal asks) With the viewer's open asks: which, and whether each has a reply drafted (its page shows the
 * draft). A client with none has the word it always had. (0.7.3, internal queue) With the viewer's internal queue: its
 * total and each listed ticket, in rank order, with its tier and reason.
 */
function partSig(it: QueueItem): string {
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
 * The waiting client this thread is linked to, if it is linked to one. From what is stored and this thread's
 * id as the timer (or a pass) already learnt it: no app call (S2).
 */
async function ownIn($: EngineInterface, items: readonly QueueItem[]): Promise<QueueItem | undefined> {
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
    last = (await reconcile($, press ? await recentFeed($) : await fetchFeed($))).last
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
  return listSaid(last)
}

/** (0.7.5) The list in a sentence, counted as the pane's header counts them: (0.7.81) the clients that should be pinned (`needsYouSet`). */
function listSaid(last: Last): string {
  const n = needsYouSet(last.items, last.rowPins, Number.isFinite(last.at) ? last.at : Date.now()).size
  return n ? `${n} client${n === 1 ? '' : 's'} need you; ${last.pinned} thread${last.pinned === 1 ? '' : 's'} pinned. The list is in the side pane.` : 'Nothing needs you right now.'
}

/** (0.7.28) What /mm and the mm tool answer for a hook that ran out of its time. */
const NOT_IN_TIME = 'The bridge did not finish that in time. /mm status says how its last sync went.'
/** (0.7.33) The answer to a /mm that ran out of its time, by what it asked: `mm card` answers in one of its two forms, always. */
function notInTime(args: unknown): string {
  return /^\s*card(?:\s|$)/.test(String(args ?? '')) ? cardNotReady('the card could not be checked') : NOT_IN_TIME
}

/**
 * (0.7.33) The words the signature box puts in the prompt box, as the person sends them. (0.7.96) `Close package <12>` for a package whose
 * go only closes it. (0.7.133) `Proceed with plan <12>` for a plan run's scope review.
 */
const SIGNED_GO = /^(?:(?:Send|Close) package|Proceed with plan) [0-9a-f]{12}$/
/** (0.7.33) How many seconds `mm card` waits for the pane to draw a card it just set: a pane that is shown draws at once. */
const CARD_DRAW_WAIT_S = 3
/**
 * (0.7.40) The card is drawn in this thread and in the side pane. (0.7.48) In the thread, under the one line the thread prints now, which
 * names the tag: that reply row grows to the card's height, where the call's own row scrolls inside 70% of the window (ROW_BELOW). ⛔ Its
 * first sentence is the one the send gate parses.
 */
function cardReady(label: string, media = ''): string {
  return `card ready: Package ${label}. The whole package is checked and drawn in this thread, under the one line you print now, and in the side pane. ${mediaThen(media, `Do not print the page. Print one line saying the card is below, the go comes from its box, and they can say "print the page" if any of it doesn't show, ending "Package ${label}.", then wait for the person.`)}`
}
/** (0.7.36) Ready with the pane not on a screen: most pickups run with the thread in the background. Its first sentence is the one the send gate parses, as `cardReady`'s is. */
function cardReadyOffScreen(label: string, media = ''): string {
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
const CARD_SAMPLE_NOT_BUILT =
  'card not ready: a lead sample this package promises is not built yet. Build it first (client-reply-prep §9.2a step 2), then ask mm card again. Do not ask for the go on this package until then.'
function cardNotReady(reason: string, media = ''): string {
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
const CARD_WHOLE_ID = 'card not ready: give the whole package id, not the 8-character tag, and ask again.'

/**
 * (0.7.36) A session no surface will ever attach to, so that a person can never see the pane in it. Not from the engine's surface
 * calls: measured in a `claude -p` on 2026-11-07, `$.ui.open` answers `no-surface: no surface is attached` and `$.session.surfaces()`
 * is empty, and the engine says the same of any session until a page attaches, as a desktop thread in the background is. So from
 * what `autoPane` goes by: a person's session (`tracks`), not MM_UNATTENDED=1, and no `SINGLE-SESSION` first prompt.
 */
async function nobodyWatches($: EngineInterface): Promise<boolean> {
  return !(await tracks($)) || Boolean((await sessOf($)).single) || (await $.env.get('MM_UNATTENDED')) === '1'
}

/**
 * A second that costs a hook none of its time: the engine stops the hook's clock while a `$` call is out, except for a
 * `$.clock` wait, whose time is the hook's own (a 20 second wait through `$.clock.sleep` overruns the hook's 10).
 */
async function aSecond($: EngineInterface): Promise<void> {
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

/** (0.7.122) The thread's folder, absolute: where it started (`$.session.root()`), else where it runs now; '' with neither. */
async function threadDir($: EngineInterface): Promise<string> {
  for (const where of [() => $.session.root(), () => $.session.cwd()]) {
    const dir = await Promise.resolve()
      .then(where)
      .catch(() => '')
    if (typeof dir === 'string' && (dir.startsWith('/') || /^[A-Za-z]:[\\/]/.test(dir))) return dir
  }
  return ''
}

/** (0.7.122) The client's name as the card names it, else as the last sync lists the package's client; '' with neither. */
async function clientNameOf($: EngineInterface, packageId: string): Promise<string> {
  const card = await cardOf($)
  if (card.packageId === packageId && (card.client || card.tree?.client)) return card.client || card.tree?.client || ''
  const it = listedIn(await storeGet<Last | null>($, 'mm.last', null)).find(i => pickupOf(i) === packageId)
  return it?.client ?? ''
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
      headers: { Authorization: `Bearer ${await token($)}`, ...CLIENT_HEADER },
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
/** (0.7.122) How long OW's media route has to answer one document. */
const MEDIA_FETCH_MS = 60_000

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
 * asked about: anything else is for `mm card` to answer as it finds it. No sync, no note to Claude, no claim, no pickup. Spotlight Dentistry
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
 * (0.7.28) What the mm tool, and (0.7.29) a typed /mm, answer when a command failed: which, why, and the list as last stored
 * when there is one. ⛔ It must answer: a hook that throws is skipped, and the engine then calls the plugin's tool itself,
 * which says only that "no tool.call hook answered this call" (`queue` and `kickoffs`, every sync, on 2026-11-06; `status`
 * runs no sync).
 */
async function didNotFinish($: EngineInterface, args: string, err: unknown): Promise<string> {
  const said = `/mm ${args.trim() || 'queue'} did not finish: ${errorText(err)}`
  try {
    const last = await storeGet<Last | null>($, 'mm.last', null)
    return last && Array.isArray(last.items) ? `${said}\nFrom the list as last loaded: ${listSaid(last)}` : said
  } catch {
    return said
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
 * (0.7.41) The line the person sees in the chat when a reply package of this thread's client waits in the side pane (Rob,
 * 2026-11-09: "And it's important that the chat tells them a reply package is waiting in the side panel when there is one.").
 * The note above reaches the model, and says no reply is needed, so the person was never told. This is a notice instead: a
 * `system` row of `session.append`, which the person sees and the model never reads, so it starts no turn and costs none. Once
 * for each package in each thread (`mm.told`); the band above the prompt says it too, for as long as the package waits
 * (`waitingLine`). ⛔ The person's own link only, as the note: a thread that linked itself gets nothing in its transcript.
 * ⛔ The send gate reads user and assistant rows alone, so this line can never count as a go or a printed page.
 */
async function tellWaiting($: EngineInterface, me: string, it: QueueItem): Promise<void> {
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

/** (0.7.42) The sync (`mm.last`'s `at`) each session last checked its package's version at (`freshenPackage`). */
const versionChecked = new Map<string, number>()

/** (0.7.42) Whether a card's version (the whole hash, or the 12-character tag its page named) is this hash. */
export const sameVersion = (current: string, sha: string): boolean => (current.length === 64 ? current === sha : current.length === 12 && sha.startsWith(current))


/** (0.7.41) The button on the band's waiting line: it opens the side pane at the client's part, as Drafts does. */
export const WAITING_OPEN = 'Open the side pane'

/** (0.7.41) The most threads `mm.told` keeps. */
const TOLD_MAX = 200

/** (0.7.41) What the chat and the band say while a reply package of the client waits in the side pane. */
export const waitingLine = (client: string): string => `A reply package for ${shownText(cleanName(client), 60) || 'this client'} is waiting in the side pane. Open it there to read and sign it.`


/** (R9) A client of the last sync with no thread of any kind (an older version's record: Start with no thread to act on). */
function isFresh(last: Last, projectId: string): boolean {
  const rec = last.recs?.[projectId] as (Partial<Recommendation> & { action?: unknown }) | undefined
  return rec?.state !== undefined ? rec.fresh === true : rec?.action === 'start' && !rec?.target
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
  if (await $.store.get('mm.paused')) return nothing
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

/**
 * (0.7.25, Rob asked about 52 times in six weeks why a thread was pinned or not) The band's `why` line in the thread linked
 * to `pid`: the client as the last sync listed it (Needs you, With a teammate or checking), or clear, and the pin record
 * the sync left on the thread (the person's own, or one the bridge put back over their unpin). From the store alone.
 */
async function whyHere($: EngineInterface, last: Last, pid: string, sid: string, now: number): Promise<string> {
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
  const person = pin ? pin.byUs !== true && listed?.buildOnly !== true : false
  return threadWhy(listed, client, now, { person, again: pin?.again === true, ...(answer ? { answer } : {}) })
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

// ---------------------------------------------------------------- (0.5.19) Remote Control follows the pin

/** (0.5.19) The most set_remote_control calls one pass makes: the rest wait for the next tick. */
const RC_MAX_CALLS = 10
/** (0.5.19) A thread the app refused Remote Control for, or did not answer for, is not asked again for this long, unless it was used since. */
const RC_WAIT_MS = 15 * 60_000
/**
 * ⛔ (0.7.132, Rob 2026-12-14: "It seems like a thousand threads just asked me to turn on the remote control.") The app's answers
 * to a switch-on it put to the person as its box, "Turn on remote control for this session?" (Claude desktop 19.24975.0 shows the
 * box when the thread has no link and its "Connect new sessions to Remote Control" is off), that left Remote Control off: the
 * person said no (an answer, not an error: `Remote Control for session <label> stays off: the user said no when asked about Remote
 * Control.`, `for this session` for "self"), or the box could not be shown just now (an error: `... stays off: the app asks the
 * user first, and could not just now. ...`). Before 0.7.132 the first counted as done and the second waited RC_WAIT_MS: on
 * 2026-12-14 after a profile switch, 16 switch-ons in 11 minutes, each a box. Each is a refusal held while the thread stays pinned
 * (`box` in `mm.rcwait`).
 */
const RC_BOX_NO = /\bstays off: the user said no when asked about Remote Control\b/i
const RC_BOX_COULD_NOT = /\bstays off: the app asks the user first, and could not just now\b/i
/** (0.7.132) The why /mm status shows for each. */
const RC_BOX_NO_WHY = 'the person said no to the app\'s box'
const RC_BOX_COULD_NOT_WHY = 'the app could not show its box'
/**
 * ⛔ (0.7.132, Rob 2026-12-14) What /mm status says while Remote Control follows the pin and the app's default is not true: the
 * bridge then switches no thread on (`rcFollowsPin`), since the app would put each switch-on to the person as its box.
 */
const RC_SETTING_OFF_SAID = 'Remote Control follows the pin only while the app\'s setting "Connect new sessions to Remote Control" is on (Settings → Code). It is off, so the bridge links no thread now.'
/** (0.7.87) What /mm rc on says. */
const RC_ON_SAID = 'Remote Control follows the pin on this computer: the most recently used pinned threads get Remote Control, as many as this computer\'s memory and the app allow (/mm status shows the number), and lose it again, least recently used first, when they drop out of those or are unpinned, if the bridge turned it on.'
/**
 * (0.5.19) The threads the app refused or did not answer (`mm.rcwait`): skipped before `until` while their last activity is still `activity`.
 * (0.7.87) `why`, the app's own words (or that it did not answer), and `title`, the thread's name then: /mm status shows both.
 * ⛔ (0.7.132) `box`, a switch-on the app put to the person as its box and that did not come on (`rcBoxWhy`): the thread is not asked
 * to switch on again while it stays pinned, whatever `until` and `activity` say, and the day's cleanup leaves it. It comes off when a
 * pass sees the thread unpinned (a pin that comes off and goes back on asks again), when the app's default reads true after a pass
 * read it not true (`unset`, set by that pass), or when the pass has not seen the thread for RC_STALE_MS since. It never holds a
 * switch-off.
 */
type RcWait = Record<string, { until: number; activity: string; why?: string; title?: string; box?: true; unset?: true }>
/** (0.5.19) A thread as the pass reads it: these fields of the app's answer and nothing else. (0.7.87) `running` (`isRunning`) and `title` too. */
type RcThread = RcView & { title: string }
/** (0.5.19) The sessions whose pass is waiting on the app: a second pass is not started in that session meanwhile. */
const rcPassing = new Set<string>()
/** (0.7.87) The most get_session calls one pass makes for threads the app's list of 60 leaves out. */
const RC_LOOKUPS = 10
/** (0.7.87) A thread looked up by id that gave the pass nothing to act on (gone, archived, not pinned and not on record) is not looked up again for this long, in this session. */
const RC_LOOKUP_SKIP_MS = 60 * 60_000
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
/** (0.7.87) A move of a thread's activity this close to the bridge's own switch-off is read as that switch's (`rcCut`); any other move is real use. */
const RC_CUT_SLACK_MS = 10_000
/** (0.7.87) A Windows reading of memory starts PowerShell, so it is reused for this long, in this session. */
const WINDOWS_MEMORY_EVERY_MS = 5 * 60_000
/** (0.7.87) The last Windows reading, by session. */
const windowsRead = new Map<string, { at: number; read: MemRead }>()
/** (0.7.87) How long one reading of this computer's memory is given. */
const MEM_READ_MS = 5_000
/** (0.7.91) A Mac's memory: the pages vm_stat counts, and the size (hw.memsize). By their full paths: the app's PATH may leave /usr/sbin out. */
const MAC_VM_STAT = ['/usr/bin/vm_stat']
const MAC_MEMSIZE = ['/usr/sbin/sysctl', '-n', 'hw.memsize']
/** (0.7.87) A Windows computer's memory: its size and what is free, in KB. */
const WINDOWS_MEMORY = ['powershell', '-NoProfile', '-NonInteractive', '-Command', '$o = Get-CimInstance Win32_OperatingSystem; "$($o.TotalVisibleMemorySize) $($o.FreePhysicalMemory)"']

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
const RC_DEFAULT_PREF = 'ccRemoteControlDefaultEnabled'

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

/**
 * ⛔ (0.7.132, Rob 2026-12-14: "This needs to be able to be controlled automatically so that things can be showing up on my phone,
 * especially in the server, without a manual approval.") From 0.7.104 to 0.7.131, while the app's default was on and Remote Control
 * followed the pin, the bridge asked the app once a day to turn the default off (`rcDefaultOff`, `mm.rcdefault`). Gone: with the
 * default off the app puts every switch-on to the person as its box, and with the bridge capping, the default on is the setup
 * intended. The red dot and its press below are only for a computer where /mm rc is off (`rcDot`), where nothing caps it.
 */

/** (0.7.104) What the press under a red Remote Control dot asks Claude, in the person's thread. */
export const RC_FIX_ASK = 'Turn off this app\'s setting "Connect new sessions to Remote Control" (ccd_settings set_setting, key connect_new_sessions_to_remote_control, value false). Then switch Remote Control off (ccd_session_mgmt set_remote_control, enabled false) on each open thread that is not pinned and not running a turn now. Leave the pinned threads as they are. Say in one line what changed.'

/** (0.7.104) The press's label, and the line beside it. */
export const RC_FIX_LABEL = 'Turn it off'
export const RC_FIX_SAYS = 'New threads start with Remote Control on, and the app never unloads them, so they fill this computer\'s memory.'

/** (0.7.104) The press under a red Remote Control dot: the ask above, sent in this thread as the person's own message. */
async function pressRcFix($: EngineInterface): Promise<void> {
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
async function rcPinOn($: EngineInterface): Promise<boolean> {
  const v = await storeGet<{ on?: unknown } | null>($, 'mm.rcpin', null)
  return v?.on === true
}

/**
 * (0.5.19) A thread from the app's answer, kept to what the pass reads. Null for an archived thread, one with no id,
 * or one whose answer does not say whether Remote Control is on (unknown is never off). The app leaves `pinned` out
 * for a thread it never recorded a pin for: not pinned.
 */
function rcThread(raw: unknown): RcThread | null {
  const t = raw as { sessionId?: unknown; pinned?: unknown; remoteControlActive?: unknown; lastActivityAt?: unknown; isArchived?: unknown; isRunning?: unknown; title?: unknown } | null | undefined
  if (!t || typeof t !== 'object' || typeof t.sessionId !== 'string' || !SESSION_ID.test(t.sessionId) || t.isArchived) return null
  if (typeof t.remoteControlActive !== 'boolean') return null
  return {
    sid: t.sessionId,
    pinned: t.pinned === true,
    on: t.remoteControlActive,
    activity: typeof t.lastActivityAt === 'string' ? t.lastActivityAt : '',
    running: t.isRunning === true,
    title: typeof t.title === 'string' ? t.title : '',
  }
}

/**
 * (0.5.19) The app answers the state afterwards (`remoteControlState`: on, off, connecting, unavailable); "unavailable"
 * is a refusal. A switch on is done when the state is on or connecting, a switch off when it is off; any other state is
 * a refusal. An answer that names no state counts as done.
 * ⛔ (0.7.92, measured 2026-11-28 on Rob's Mac) The app also answers in words, not as an error and with no state, for a thread
 * it has unloaded: `Remote Control for session <id> ("<title>") was not turned on: "Remote Control requires an active session.
 * Send a message first." The app keeps the request and tries to connect it when that session next runs a turn. It is off
 * now.` (its log: "Cannot toggle remote control for <id>: no active query"). Read as done, that put the thread on record, the
 * next pass found it off and asked again: six idle pinned threads were asked every minute from 9:09 PM, 748 calls in three
 * hours, and Rob saw Remote Control "turning on and off for a bunch of threads". Words that say "was not turned on" (or
 * off) are a refusal; words that say "It is <state> now" are that state; other words still count as done (`rcAsked` then
 * catches one that does not hold).
 * ⛔ (0.7.132) Words that say the switch-on was put to the person as the app's box and stays off (`rcBoxWhy`) are a refusal too:
 * before, "the user said no" counted as done, `rcAsked` found it off and it was asked again, with another box, 15 minutes later.
 */
function rcDone(answer: unknown, enabled: boolean): boolean {
  if (typeof answer === 'string') {
    if (RC_NOT_TURNED.test(answer) || rcBoxWhy(answer) !== null) return false
    const said = RC_STATE_SAID.exec(answer)
    if (!said) return true
    const state = said[1].toLowerCase()
    return enabled ? state === 'on' || state === 'connecting' : state === 'off'
  }
  const state = answer && typeof answer === 'object' ? (answer as { remoteControlState?: unknown }).remoteControlState : undefined
  if (typeof state !== 'string') return true
  return enabled ? state === 'on' || state === 'connecting' : state === 'off'
}

/** (0.7.92) The app's words for a switch it did not make, and for the state afterwards (`rcDone`). */
const RC_NOT_TURNED = /\bwas not turned (?:on|off)\b/i
const RC_STATE_SAID = /\bIt is (on|off|connecting|unavailable) now\b/i
/** (0.7.92) The app's words when it keeps a refused switch-on for the thread's next turn: it may still come on, so it goes on record (`kept`). */
const RC_KEPT = /\bkeeps the request\b/i

/** (0.7.92) The reason in the app's words: the quoted part of `... was not turned on: "<reason>" ...` where there is one, else the words themselves. */
function rcReason(text: string): string {
  const quoted = /\bwas not turned (?:on|off):\s*"([^"]+)"/i.exec(text)
  return short(quoted ? quoted[1] : text, 160)
}

/** (0.7.132) The why of a switch-on the app put to the person as its box and that left Remote Control off, or null for any other words. */
function rcBoxWhy(text: string): string | null {
  if (RC_BOX_NO.test(text)) return RC_BOX_NO_WHY
  if (RC_BOX_COULD_NOT.test(text)) return RC_BOX_COULD_NOT_WHY
  return null
}

/**
 * (0.7.132) set_remote_control, as `mcpJson` calls it, except that a refusal also carries the app's words whole (`said`): the
 * error's message keeps 200 characters, as before, and the words that say the box could not be shown come after the thread's id
 * and title, which can be longer.
 */
async function rcCall($: EngineInterface, sid: string, enabled: boolean): Promise<unknown> {
  const r = (await $.mcp.call('ccd_session_mgmt', 'set_remote_control', { session_id: sid, enabled })) as Mcp
  const text = textOf(r)
  if (r.isError) throw Object.assign(new Error(`ccd_session_mgmt.set_remote_control: ${short(text)}`), { said: text })
  try {
    return JSON.parse(text.slice(text.search(/[[{]/)))
  } catch {
    return text
  }
}

/** (0.7.87) Why a call was not done, in the app's own words where it gave some: what `mm.rcwait` keeps for /mm status. */
function rcWhy(answer: { ok: true; value: unknown } | { ok: false } | null, err?: unknown): string {
  if (err !== undefined) return rcReason(String((err as Error)?.message ?? err).replace(/^ccd_session_mgmt\.set_remote_control:\s*/, '')) || 'refused'
  if (!answer || !answer.ok) return `no answer in ${APP_WAIT_MS / 1000} seconds`
  // (0.7.132) the box's words: the why /mm status shows for them (`rcBoxWhy`)
  if (typeof answer.value === 'string') return rcBoxWhy(answer.value) ?? (rcReason(answer.value) || 'refused')
  const state = answer.value && typeof answer.value === 'object' ? (answer.value as { remoteControlState?: unknown }).remoteControlState : undefined
  return `the app answered ${typeof state === 'string' ? short(state, 40) : 'something else'}`
}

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
 * ⛔ (0.7.119, 12-03 switch fix 8: "a pinned non-client lane outranks a client thread with no clock") The threads `rcPlan` ranks
 * last (`low`): each one the bridge pinned for a client (`mm.pins`, `byUs`, not internal) whose client has nothing on the Needs-you
 * list (`needsYouNow`) in the last sync. A project the skill map files as internal ops or self-funnel, or one of INTERNAL_PROJECTS,
 * is never a client's. Nothing on record: none.
 */
async function rcLowThreads($: EngineInterface): Promise<Set<string>> {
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
async function rcFollowsPin($: EngineInterface): Promise<void> {
  if (!(await rcPinOn($)) || (await $.store.get('mm.paused'))) return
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
    const appDefault = await appRcDefault($)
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
    const plan = rcPlan(lows.size ? ranked.map(t => (lows.has(t.sid) ? { ...t, low: true } : t)) : ranked, record, cap, now, { refused, by: `${id} ${RC_PROCESS}` })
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
    const ons = appDefault === true ? plan.on.slice(0, Math.max(0, plan.on.length - notOff)) : []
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
/**
 * (0.7.104, Rob 2026-12-04: he expected the number to be much smaller) What the last pass counted (`mm.rcnow`): the threads it
 * could see with Remote Control on, whoever switched it on, the cap then, and the app's default then.
 */
type RcNow = { on: number; cap: number; app: boolean | null; at: number }

function rcNowOf(v: unknown): RcNow | null {
  const o = v as Partial<RcNow> | null | undefined
  if (!o || typeof o !== 'object' || !Number.isInteger(o.on) || !Number.isInteger(o.cap) || typeof o.at !== 'number') return null
  return { on: o.on as number, cap: o.cap as number, app: o.app === true ? true : o.app === false ? false : null, at: o.at }
}

/** (0.7.104) `mm.rcnow`, written only when the count, the cap or the app's default changed. */
async function rcNowWrite($: EngineInterface, next: RcNow): Promise<void> {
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

async function rcStatusLines($: EngineInterface): Promise<string[]> {
  if (!(await rcPinOn($))) return ['remote control follows the pin: off', ...(await rcDefaultLines($))]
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
  const lines = [!held ? `remote control follows the pin: on · memory not checked yet · ${own.length} on the bridge's record` : `remote control follows the pin: on · ${liveCount} · the ${held.n} most recently used pinned thread${held.n === 1 ? '' : 's'} (${memory})${held.cand !== undefined ? ` · ${held.cand} is waiting for a second pass to agree` : ''} · ${own.length} on the bridge's record`]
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
async function queuedStatusLines($: EngineInterface): Promise<string[]> {
  const waits = runWaitsOf(await storeGet<unknown>($, 'mm.runwait', {}))
  if (!Object.keys(waits).length) return []
  const now = await $.clock.now()
  const listed = await sessions($).catch(() => null)
  const titles = new Map((listed?.threads ?? []).map(t => [t.sessionId, typeof t.title === 'string' ? short(t.title).trim() : ''] as const))
  return Object.entries(waits).map(([sid, w]) => `queued: ${titles.get(sid) || sid} · ${w.what} · ${runWaitSuffix(runState(w, now), now)}`)
}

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
 * coordinator's prompt (`switchPrepStartPrompt`) to the department thread "Massmarket · Team, IT and security" with the app's
 * send_message, as an update goes (Rob, 2026-12-08: "I'm not home to accept the chip"), and withdraw the card. Only to that thread,
 * only when it is no client's and its own bridge has not written it down in another mode (`switchPrepHome`, `homeModeOk`; it enters
 * the prompt itself when it is the department thread). ⛔ Never into any other thread: on 12-10 the 0.7.121 start went into the
 * Homepage thread Rob had typed in last, and its report was buried there. A try the app refused is tried again on a later pass,
 * SWITCH_PREP_TRIES times in all (a send SWITCH_PREP_CLAIM_MS apart). It sends nothing to a client or to Discord.
 */
/** (0.7.121) How long a thread's own record, asked for the switch sweep, is used again before the app is asked again. */
const SELF_LOOK_MS = 5 * 60_000
/** (0.7.121) Each thread's own record as the app last answered it for the sweep, and when: by this process's session. */
const selfLooks = new Map<string, { at: number; thread: AppThread | null }>()
/** (0.7.121) This thread's own record for the sweep (`switchPrepCard`): asked again after SELF_LOOK_MS, or at once while a turn ran. */
async function selfForPrep($: EngineInterface, me: string, now: number): Promise<AppThread | null> {
  const had = selfLooks.get(me)
  if (had && had.thread && had.thread.running !== true && now - had.at < SELF_LOOK_MS) return had.thread
  const thread = await desktopOnly(async () => asThread(await mcpJsonWithin($, 'ccd_session_mgmt', 'get_session', { session_id: 'self' })), null)
  selfLooks.set(me, { at: now, thread })
  return thread
}

/** (0.7.121) A client's thread, by the store: linked to a client, or pinned for one; an internal project's pin or link is no client's. */
function clientThread(sid: string, links: Record<string, string>, pins: Record<string, Pin>): boolean {
  const pin = pins[sid]
  const linkedTo = Object.entries(links).some(([pid, linked]) => linked === sid && !INTERNAL_PROJECTS.has(pid))
  return linkedTo || Boolean(pin && pin.internal !== true && isUuid(pin.projectId) && !INTERNAL_PROJECTS.has(pin.projectId))
}

/**
 * ⛔ (0.7.126) The card was pressed: the prompt this thread was started with is the card's (SWITCH_PREP_CARD_LEAD). The window's card
 * is settled as `pressed`, so no thread sends the sweep to the department thread as well. Only a card on record, and only once.
 */
async function switchPrepPressed($: EngineInterface): Promise<void> {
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

async function switchPrepCard($: EngineInterface, windows: readonly RateWindow[], last: Last | null, me: string, seen: Seen, now: number): Promise<void> {
  if (last?.founder !== true || !me || !THREAD_ID.test(me) || (await $.store.get('mm.paused'))) return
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
  if (why) return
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

/** (0.7.126) A card's id for its record, when the app gave one. */
const upId = (taskId: string): Partial<SwitchPrepRec> => (taskId ? { taskId } : {})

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
  if (!dept) return refused('no open thread titled "Massmarket · Team, IT and security" that is no client\'s: the card stays up')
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

/** (0.7.73) The sessions working the strip out now: one at a time each. */
const youLooking = new Set<string>()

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
    const nameOf = (pid: string): string => cleanName(items.find(i => i.projectId === pid)?.client ?? '') || 'a client'
    // 1. the clients whose thread should be pinned for the person (the pin report's rows), and whether each is
    const needing = Object.entries(last?.rowPins ?? {})
      .filter(([pid, pin]) => isUuid(pid) && pin && typeof pin === 'object')
      .map(([pid, pin]) => ({ client: nameOf(pid), pinned: pin.pinned === true, ...(pin.pinned !== true ? { why: rowPinWords(pin).replace(/^not pinned(?:: )?/, '') } : {}) }))
      .map(n => (n.why ? n : { client: n.client, pinned: n.pinned }))
    // 2. past due: a client's own date (late), else a team clock that has passed (behind, 0.7.61)
    const overdue: Overdue[] = []
    for (const it of items) {
      const client = cleanName(it.client) || 'a client'
      if (clientDueOf(it) < now) overdue.push({ client, clientClock: true })
      else if (Number.isFinite(internalBehindAt(it, now))) overdue.push({ client, clientClock: false })
    }
    // 3. reply packages ready for the person's go
    const ready = items.filter(it => packageReady(it)).map(it => cleanName(it.client) || 'a client')
    // 4. the threads running on this computer, and those that say they wait on the person
    const seen = await storeGet<Seen>($, 'mm.seen', {})
    const running = Math.max(1, Object.entries(seen).filter(([sid, s]) => THREAD_ID.test(sid) && (sid === me || now - (Number(s?.tick) || -Infinity) <= ALIVE_MS)).length)
    const pins = await storeGet<Record<string, Pin>>($, 'mm.pins', {})
    const declared = declaredOf(await storeGet<unknown>($, 'mm.waiting', {}))
    const waiting = Object.keys(declared).map(sid => cleanName(pins[sid]?.client ?? '') || 'a thread')
    // (0.7.73) and each such thread for the You section: its client (from its pin record), its question, and the thread a press opens
    const waits: MmYouWait[] = Object.entries(declared).map(([sid, d]) => {
      const pid = pins[sid]?.projectId
      return { sid, ...(typeof pid === 'string' && isUuid(pid) ? { projectId: pid } : {}), client: cleanName(pins[sid]?.client ?? '') || 'a thread', question: d.ask, type: d.type }
    })
    // 5. (0.7.73) pace: whether each client that needs the person is on pace to finish on time (you.ts `youPace`)
    const pace = items.filter(needsYouNow).map(it => ({ client: cleanName(it.client) || 'a client', ...youPace(it, now) }))
    // 6. the plan's usage, from the status line's own figures
    const usage = await $.session.usage()
    // ⛔ (0.7.119) the same read puts up the "Prepare the switch" card at the weekly threshold: no hook of its own (Rob, 12-06)
    await switchPrepCard($, Array.isArray(usage?.rateLimits) ? usage.rateLimits : [], last, me ?? '', seen, now).catch(err => noteFailure($, 'switch prep card', err))
    // ⛔ no `here` for the theme's glow (Rob 2026-11-25: "color coding the thread red is stressfull and annoying if inaccurate"):
    // the dot beside the pin on the thread's name is the one indicator of where it stands
    const dots = youDots({
      needing,
      overdue,
      ready,
      running,
      waiting,
      pace,
      tier: tierOf(Array.isArray(usage?.rateLimits) ? usage.rateLimits : [], now),
      task: await declaredTask($),
      rc: await rcPinOn($),
      // (0.7.104) the app's default for new threads, on every computer, and while Remote Control follows the pin the last pass's count
      rcApp: await appRcDefault($),
      rcNow: (await rcPinOn($)) ? rcNowOf(await $.store.get('mm.rcnow')) : null,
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

/**
 * (0.7.73) This thread's declared task: the worklog hook's own record of it (`~/.claude/mm-hooks/state/declarations/<session id>.json`,
 * `declared_task`), else what the bridge kept when Claude ran the hook with `--task` here. Null: none declared.
 */
async function declaredTask($: EngineInterface): Promise<string | null> {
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

/** (0.7.73) A dot of the strip pressed: its line opens under the strip, and a second press closes it. Nothing else. */
async function pressYou($: EngineInterface, key: MmYou['dots'][number]['key']): Promise<void> {
  const { value: had } = await $.state.get(YOU)
  if (!had) return
  const { open: _was, ...rest } = had
  await $.state.set(YOU, had.open === key ? rest : { ...rest, open: key })
}

// ---------------------------------------------------------------- (0.7.71) alerts: a new pin notifies, a pin or a package sounds

/** (0.7.71) What `/mm alerts on` and `/mm alerts off` answer. */
export const ALERTS_ON_SAID = 'Alerts are on on this computer: a thread newly pinned for you raises one notification and a quiet sound, and a reply package of yours landing plays the sound. A thread pinned only to prep a booked call (🔵) raises neither.'
export const ALERTS_OFF_SAID = 'Alerts are off on this computer: no notification and no sound. Pins and packages still show in the sidebar and the pane.'

/** (0.7.71) Whether this session may alert: a person's, never a `-p` run, never one where MM_UNATTENDED=1 is set. */
async function mayAlert($: EngineInterface): Promise<boolean> {
  const sess = await sessOf($)
  return !(sess.interactive === false || sess.unattended === true || (await $.env.get('MM_UNATTENDED')) === '1')
}

/**
 * (0.7.71) The alerts of one pass (alerts.ts, which says why and when), worked out from the sync record before it (`before`): the record
 * rides on the sync record this pass writes (`last.alerted`), so two threads that sync one after the other alert once, and a pass that
 * has nothing to raise makes no store call of its own. The switch (`/mm alerts off`) is read only when the pass could alert; off, the
 * record is still kept. Null in a session that never alerts (a `-p` run, MM_UNATTENDED=1): the record before it is carried as it was.
 */
async function alertPlan($: EngineInterface, o: { now: number; before: Last | null; pins: readonly NewPin[]; ready: readonly string[] }): Promise<AlertPlan | null> {
  if (!(await mayAlert($))) return null
  const had = alertedOf(o.before?.alerted)
  const quiet = !o.before || typeof o.before.at !== 'number' || o.now - o.before.at > ALERT_GAP_MS
  const on = had !== null && !quiet ? alertsOn(await $.store.get(ALERTS_SWITCH)) : true
  return planAlerts(had, { now: o.now, quiet, on, pins: o.pins, ready: o.ready })
}

/**
 * (0.7.71) A pass's alerts, once its record is written. Each new pin's notification (at most ALERT_MAX) is handed to its own thread
 * (`ALERTS_DUE`), and this thread raises what is its own at once (`deliverAlerts`); the line for the rest, and the sound, come from here,
 * now. A notification or a sound the engine refuses is let go: the pin and the record stand. ⛔ Nothing goes to a client or a teammate.
 */
async function alertsAfter($: EngineInterface, plan: AlertPlan | null, now: number): Promise<void> {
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
async function deliverAlerts($: EngineInterface): Promise<void> {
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

/** (0.7.71) One notification through the person's own channel (`$.ui.notify`); one the engine refuses, or cannot raise, is let go. */
async function notifyOnce($: EngineInterface, text: string, key: string): Promise<void> {
  try {
    await $.ui.notify(text, { title: ALERT_TITLE, key })
  } catch {
    // no channel here, or a hook refused it: the pin stands
  }
}

/** (0.7.71) The bridge's own sound, once, not waited for: a clip that cannot play on this computer plays nothing. */
function playArrival($: EngineInterface): void {
  try {
    void Promise.resolve($.audio.play({ asset: SOUND_ASSET }, { gain: SOUND_GAIN })).catch(() => {})
  } catch {
    // no player here
  }
}

/**
 * The sync's lease (`mm.lease`): the session that runs the sync (`owner`, its Claude Code session id) and until when.
 * (0.7.19) `version`: the mm-bridge that session runs. Up to 0.7.18 a lease carried none.
 */
type Lease = { owner: string; until: number; version?: string }

/**
 * (0.7.19) Whether the sync on record was made by an older bridge than this one: one with no version (0.7.18 or older, or
 * stored by one) or an older version. The lease's holder syncs again at its next tick.
 */
function olderSync(last: Pick<Last, 'version'>): boolean {
  return isNewerVersion(VERSION, last.version)
}

/** (0.7.19) The sessions here whose last tick took or kept the lease: they alone look at it between ticks (`renewLease`). */
const leaseHeld = new Set<string>()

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

/**
 * (0.7.117) Each session's own run of ticks with no gap longer than AWAKE_GAP_MS: when it began (`since`) and the last tick
 * (`last`). A sleep, a pause of the bridge or a stall of this thread's own worker starts a new run, so a thread that checks the
 * others (`stoppedPass`) gives every thread the full STOPPED_MS again after one: nobody ticks while the computer sleeps.
 */
const awake = new Map<string, { since: number; last: number }>()

/** (0.7.117) This session ticked now: its run of ticks goes on, or a new one begins after a gap. Answers when the run began. */
function noteAwake(id: string, now: number): number {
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
async function stoppedPass($: EngineInterface, pass: Pass): Promise<void> {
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
    await catchUp($)
    await recordSelf($)
    // (0.7.130) a build run's pin on this thread came off since: the person is told here, once
    await tellBuildUnpinned($).catch(() => {})
    if (await $.store.get('mm.paused')) {
      await refreshBand($) // paused: the band goes with the pins
      return
    }
    // (0.5.4, C3) this thread is running
    await noteSeen($, false).catch(() => {})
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
    const behind = Boolean(behindBy(id))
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
      // (0.7.85) today's numbers, for every thread here
      await statsPass($)
      // (0.7.103) the usage portions, when a thread wants them: not waited for
      void usagePass($).catch(() => {})
      // (0.7.53) Working manually in browser, for every thread here
      await browserPass($)
      // (0.5.19, Rob 10-20) Remote Control follows the pin while /mm rc is on: off, it asks the app nothing
      await rcFollowsPin($).catch(err => noteFailure($, 'remote control', err))
      // R15: the thread list's view, once on this machine
      await setViewOnce($).catch(() => {})
    } else leaseHeld.delete(id)
    // (0.5.11, Rob 10-15) in every running thread, once for each sync on record: the clients' threads to update by
    // themselves (the thread that synced, at once; every other, on its next tick)
    await autoUpdates($).catch(err => noteFailure($, 'auto update', err))
    // (0.7.44, Rob 2026-11-10: "The bridge should probably know when it pins a client thread to make sure it's top level") after
    // the sync this thread made, and the updates it chose from it: the housekeeping notes (`topLevelPass`)
    // ⛔ (0.7.90, Rob 2026-11-27: "this should be how the bridge handles any pinned parent threads children") first, the finished
    // threads under a pinned thread are archived (`archivePass`): the top-level pass's note never wakes one of those
    if (synced) await archivePass($, synced).catch(err => noteFailure($, 'archive', err))
    if (synced) await topLevelPass($, synced).catch(err => noteFailure($, 'top level', err))
    await refreshSelf($, false)
    // (0.6.0) this thread's Tracking part, status line and band line, from the store; the pane opens for a new project
    await drawTrack($, 'tick')
    await drawTeam($)
    await drawStats($)
    // (0.7.117) the threads whose bridge stopped, for this thread's band and pane
    await drawStopped($)
    // R5: this thread's own chips: the ones no longer wanted withdrawn, the missing ones minted
    await chipsTick($).catch(() => {})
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
      if (last && last.at === f.at) await $.store.set('mm.last', { ...last, error: short(String(err), 300) })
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
async function askSync($: EngineInterface): Promise<void> {
  await $.store.set('mm.ask', await $.clock.now())
  askTimer?.cancel()
  askTimer = $.clock.after(ASK_WAIT_MS, () => {
    askTimer = null
    void syncAsked($)
  })
}

/**
 * R11 (Rob, 2026-10-13: the F&I thread lost its link when its session also declared the internal-ops project):
 * a route call that can close something (the R6 routes: `isClosingRoute`) worked in this thread, so a link the
 * bridge made by itself for this thread has been used to close a reply. It is the person's from here on
 * (`claim`): a session that also declares another project no longer lets it go. ⛔ (final round, 10-14) This and
 * the person's own act are the only two ways: a send by any other path (a Gmail script, an HL call) claims
 * nothing, and B3 releases a link no route or act has claimed.
 */
async function claimUsed($: EngineInterface): Promise<void> {
  const me = (await knownSelf($)) || (await selfId($))
  if (!me) return
  const pid = ownerOf(me, await storeGet<Record<string, string>>($, 'mm.links', {}))
  if (pid === undefined || (await storeGet<Auto>($, 'mm.auto', {}))[pid]?.sid !== me) return
  await claim($, pid, me)
}

async function syncAsked($: EngineInterface): Promise<void> {
  try {
    if ((await $.env.get('CLAUDE_CODE_ENTRYPOINT')) !== 'claude-desktop') return
    if (await $.store.get('mm.paused')) return
    // ⛔ (0.7.19) a session behind a later bridge that has run here syncs nothing: the request stays in the store, and the
    // lease's holder syncs at its next tick (`asked > last.at`), as for a terminal session
    if (behindBy(await instanceId($))) return
    const asked = Number(await storeGet<number>($, 'mm.ask', 0)) || 0
    const last = await storeGet<Last | null>($, 'mm.last', null)
    // (a sync made in the very millisecond of the request may have read the store before the change it is for)
    if (last && last.at > asked) return
    await sync($)
    // (0.5.11) as a tick does, once the sync is on record
    await autoUpdates($).catch(err => noteFailure($, 'auto update', err))
    await refreshSelf($, false)
    await refreshBand($)
  } catch {
    // the next tick's sync is the fallback: the request is still in the store
  }
}

/**
 * The clients a typed name could mean. One whose short name or full name it is exactly, if there is one;
 * otherwise every client whose name contains it. More than one is a question for the person, never a guess.
 */
function clientsNamed<T extends KnownClient>(name: string, items: readonly T[]): T[] {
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
const noClient = (name: string) => `No client matching "${cleanName(name)}" needs you right now. /mm shows who does.`
/** /mm link's answer when nothing anywhere in the feed is that client: not a name, not an id. */
const noFeedClient = (name: string) => `No client named "${cleanName(name)}" is in your feed. /mm link takes a client's name or project id.`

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
function linkable(arg: string, listed: readonly QueueItem[], feed: Feed): KnownClient[] {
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

/**
 * The name of a client the feed knows only by its id, for a sentence: from what `ownerName` reads (a pin
 * record of the bridge's for that client, else the name the bridge gave the thread linked to it), failing
 * those `client <first 8 characters of the id>`. Its thread's name is asked of the app only when it is linked.
 */
async function nameOfId($: EngineInterface, projectId: string): Promise<string> {
  const pins = await storeGet<Record<string, Pin>>($, 'mm.pins', {})
  const pin = Object.values(pins).find(p => p?.projectId === projectId)
  const linked = (await storeGet<Record<string, string>>($, 'mm.links', {}))[projectId]
  const thread = linked && THREAD_ID.test(linked) ? await desktopOnly(async () => asThread(await mcpJson($, 'ccd_session_mgmt', 'get_session', { session_id: linked })), null) : null
  return ownerName(projectId, [], pin, thread?.title) || `client ${projectId.slice(0, 8)}`
}

function severalClients(name: string, found: readonly KnownClient[]): string {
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
function ownerName(projectId: string, items: readonly QueueItem[], pin: Pin | undefined, title: string | undefined): string {
  const inQueue = items.find(i => i.projectId === projectId)?.client
  if (inQueue) return inQueue
  if (pin?.projectId === projectId && cleanName(pin.client)) return cleanName(pin.client)
  // (in today's shape of that name, or the one before it)
  return title && isOurTitle(title) ? cleanName(clientInTitle(title)) : ''
}

// ---------------------------------------------------------------- what a button or a command does
// ⛔ Everything below this line runs only because the person pressed a button or typed a command.
// ⛔ updateThread is never reached for Claude, and Start only fills the person's prompt box: see `runCommand`.

/** 0.5.1's title for a chip that opens a new thread for a client. (A stale package a teammate has is worded as one a teammate holds: M2.) */
function startTitle(it: QueueItem): string {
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
function startTldr(it: QueueItem, now: number): string {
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

/** One chip to mint: for which client and need, what it carries, and in which thread. */
type MintSpec = { it: QueueItem; signature: string; need: 'start' | 'long' | 'here'; auto: boolean; title: string; tldr: string; prompt: string; me: string; now: number; place?: string | undefined }
type Minted = { made: true } | { made: false; why: 'no-answer' } | { made: false; why: 'refused' | 'no-tool'; text: string }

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
  const m: MintSpec = { ...spec, prompt: withTopLevelStep(spec.prompt) }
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

/**
 * (0.7.100) The one app call that puts up a card, `mintChip`'s since 0.7.34 and `mm cards`': start_session's proposal
 * (own_initiative: "only shows the user a proposal card and starts nothing") where the session has start_session and not
 * spawn_task, else spawn_task's chip. Made by the bridge, it shows with no Allow before it (measured 2026-12-02). It carries no
 * folder: the app refuses a proposal that does.
 */
function proposeCall($: EngineInterface, tools: { start: boolean; spawn: boolean }, card: { title: string; tldr: string; prompt: string; background: string }): Promise<Mcp> {
  return (
    tools.start && !tools.spawn
      ? $.mcp.call('ccd_session', 'start_session', { initiation: 'own_initiative', context: 'fresh', title: card.title, prompt: card.prompt, background: card.background })
      : $.mcp.call('ccd_session', 'spawn_task', { title: card.title, tldr: card.tldr, prompt: card.prompt })
  ) as Promise<Mcp>
}

/** (0.7.100) The task id in the app's answer to a card: what withdraws it, and what its "started" note names. '' when none. */
const taskIdIn = (answer: string): string => /\btask_id:\s*(task_[A-Za-z0-9]{1,40})/.exec(answer)?.[1] ?? /\b(task_[0-9a-f]{6,40})\b/.exec(answer)?.[1] ?? ''

// ---------------------------------------------------------------- (0.7.100) the switch routine's start cards, all at once

/** (0.7.100) A card `mm cards` put up (`mm.cardsUp`, by `cardKey`): so a second call for the same entry puts up no second card. */
type CardUp = { taskId: string; title: string; at: number; by: string; pin?: boolean; client?: string }
const CARDS_UP_KEY = 'mm.cardsUp'
/** (0.7.100) How long a card on record keeps a second call for the same entry from putting it up again (a switch's day). */
const CARDS_KEEP_MS = 12 * 3_600_000
const CARDS_USAGE = 'Give the full path of the cards file: mm cards <file>. Each entry: {"title", "prompt", "brief" (optional), "pin" (true for a lane you pin), "client" (a project id, optional)}.'

/** (0.7.100) One card on record, by the thread that put it up, its title and its whole prompt. */
const cardKey = (me: string, title: string, prompt: string): string => sigHash(`${me}\n${title}\n${prompt}`)

/**
 * ⛔ (0.7.119, 12-03 switch fix 5) The clients whose switch card `mm cards` put up since the switch into this profile (`mm.profile`'s
 * `since`), by any thread, less than CARDS_KEEP_MS ago: the away line and `kickoffs` leave them out. Empty when nothing is on record.
 */
async function cardedSince($: EngineInterface, now: number): Promise<Set<string>> {
  try {
    const profile = await storeGet<{ since?: unknown } | null>($, 'mm.profile', null)
    return cardedClients(await $.store.get(CARDS_UP_KEY), now, CARDS_KEEP_MS, Number(profile?.since) || 0)
  } catch {
    return new Set()
  }
}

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
  const bridgeCards = (await chipsOf($, now)).filter(c => isCard(c) && !c.superseded)
  const results: CardResult[] = []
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

// ---------------------------------------------------------------- (0.5.7) starting a thread with start_session

/**
 * (0.5.7, Rob 10-14 13:20 ET: "Could not create the chip: ... no connected MCP tool "spawn_task"") Which of the app's
 * two ways this session has: `start_session` (the app since 10-14, beside list_start_targets and hand_off_to_session)
 * or `spawn_task` (before it). Read from `$.tool.list()` (EngineInterface.tool.list: the tools the model can call now,
 * MCP ones as `mcp__<server>__<tool>`), at most once in TOOLS_EVERY_MS for a session; never from a version. A listing
 * that names neither says nothing: spawn_task first, as before 0.5.7, and the app's "no connected MCP tool" answer
 * then says which it is (`noTool`, `sawTools`).
 */
const toolsSeen = new Map<string, { start: boolean; spawn: boolean; at: number }>()
async function sessionTools($: EngineInterface): Promise<{ start: boolean; spawn: boolean }> {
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
async function sawTools($: EngineInterface, tools: { start: boolean; spawn: boolean }): Promise<void> {
  toolsSeen.set(await instanceId($), { ...tools, at: await $.clock.now() })
}
/** The engine's word for a call to a tool the app does not give this session. */
const noTool = (err: unknown): boolean => /no connected MCP tool/i.test(errorText(err))

// ---------------------------------------------------------------- (0.5.7) the automatic switch; (0.5.24) no thread starts by itself

/**
 * A line the band shows in every thread for NOTE_SHOW_MS (`bandNote`). (0.5.24) No thread is started by itself any
 * more, and `mm.autostarts`, the record of those starts, is no longer written.
 */
type BandNote = { text: string; at: number; key: string }

/**
 * (0.5.7) Whether the bridge acts by itself on this computer: on unless the person typed /mm auto off. (0.5.11) It
 * updates a client's thread by itself (`autoUpdates`). (0.5.24) It starts no thread by itself either way; (0.7.34) a client
 * with no thread gets its card (`needsFor`), on or off, and the person starts it.
 */
async function autoStartOn($: EngineInterface): Promise<boolean> {
  const v = await storeGet<{ on?: unknown } | null>($, 'mm.autostart', null)
  return v?.on !== false
}

/**
 * ⛔ (0.7.101, the speed pass, 2026-12-03) How `mm.noted` keeps the client part each thread was last told about. It held every
 * signature in full, with no cap: 383 threads and 290 KB on Rob's Mac, one entry 28.6 KB, in a store every open thread re-reads in
 * full about 190 times a minute. A signature longer than NOTED_SIG_MAX is kept as `h:` and its hash (`sigHash`); a short one (a
 * package's) is kept as it is. Only ever compared for equality (`notedSame`), so an entry an older version wrote in full still
 * matches, and is rewritten as its hash at the next write. The map is capped at REMEMBER_MAX threads, newest kept.
 */
const NOTED_SIG_MAX = 200
const notedForm = (sig: string): string => (sig.length > NOTED_SIG_MAX ? `h:${sigHash(sig)}` : sig)
const notedSame = (kept: string | undefined, sig: string): boolean => kept !== undefined && (kept === sig || kept === notedForm(sig))

/** (0.5.7) A short, stable name for a signature (FNV-1a, 32 bits): what the log says a kickoff or an update carried. */
function sigHash(s: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h.toString(16).padStart(8, '0')
}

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

/**
 * (0.5.7) One line in the bridge's notice log (`~/.claude/mm-hooks/bridge-notices.log`, the last 500 lines) for every
 * thread updated by itself, or not updated, (0.5.24) every Start card put up, and (0.5.25) every kickoff handed to Claude
 * on the person's words (`kickoffs`): the client, what it carried and why, so it can be audited.
 */
async function logAuto($: EngineInterface, line: string): Promise<void> {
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
type AutoUpdate = { at: number; pid: string; client: string; sig: string; sid: string; by: string; ok: boolean | null; reason: string; from?: number; exempt?: string[] }

/** (0.5.11) A session's claim on an update it is about to send (`mm.updating`): whose, until when, and (F1) from which sync. */
type UpdateClaim = { owner?: string; until?: number; from?: number }

/** (0.5.11) The updates this session has claimed and not finished: a second sync does not claim one again. */
const autoUpdating = new Set<string>()
/**
 * (0.5.11) The time-tracking hook's refusals this session has logged: once each, not on every sync. (0.5.13) The hour's
 * and the day's caps are no longer here: they are logged once per client per hour across threads (`capNotice`).
 */
const hookLogged = new Set<string>()

/**
 * (0.5.13) The line saying a client was not updated because this computer reached the hour's or the day's cap, written
 * to the notice log at most once per client in CAP_LOG_EVERY_MS across every running thread: each desktop thread is a
 * process of its own, and each chose from the same sync (fifteen identical lines for one client within 40 seconds,
 * one per running thread, on 10-15). When the client's line was last written is kept in the store (`mm.capLogged`,
 * client → time), as the band's once-only notes are (`bandNote`); an entry older than CAP_LOG_EVERY_MS is dropped.
 * It changes no decision: only whether the line is written.
 */
async function capNotice($: EngineInterface, pid: string, line: string): Promise<void> {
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

/** (0.5.11) The updates on record (every session's). */
async function autoUpdatesOf($: EngineInterface): Promise<AutoUpdate[]> {
  const list = await storeGet<AutoUpdate[]>($, 'mm.autoupdates', [])
  return Array.isArray(list) ? list.filter(t => t && typeof t === 'object') : []
}

/**
 * (0.5.11, review of PR #15, F1) The updates that count toward the caps: each one on record that went or is being sent,
 * and each unexpired claim (`mm.updating`) not on record yet, counted from when it was claimed (its lease's start) and
 * from the sync it was chosen from. `except`: the caller's own claim. A burst of claims made before any is on record
 * counts in full, so ten clients due at once are never ten sends.
 */
function countedUpdates(tries: readonly AutoUpdate[], claims: Readonly<Record<string, UpdateClaim>>, now: number, except?: string): Array<{ at: number; from: number | undefined }> {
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
function capOf(counted: ReadonlyArray<{ at: number; from: number | undefined }>, now: number, from: number, past = false): 'hour' | 'day' | 'sync' | null {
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
function capExemptKeys(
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
const exemptUsed = (k: string, used: Readonly<Record<string, number>>, tries: readonly AutoUpdate[]): boolean =>
  Object.hasOwn(used, k) || tries.some(t => Array.isArray(t.exempt) && t.exempt.includes(k))

/** (0.7.99) The keys past the caps an update carried, in words, for its record and the notice log. */
function exemptWords(keys: readonly string[]): string {
  const words = keys.map(k => {
    const what = k.slice(k.indexOf('\n') + 1)
    return what.startsWith('pkg:') ? `reply package ${what.slice(4, 12)} is new to the thread` : 'newly pinned for you'
  })
  return [...new Set(words)].join(' and ')
}

/** (0.7.99) The keys an update past the caps used, on record for CAP_EXEMPT_KEEP_MS whatever became of the update. */
async function useExempt($: EngineInterface, keys: readonly string[], now: number): Promise<void> {
  await patchStore<Record<string, number>>($, 'mm.capExempt', {}, all => {
    for (const [k, v] of Object.entries(all)) if (!(now - Number(v) < CAP_EXEMPT_KEEP_MS)) delete all[k]
    for (const k of keys) {
      delete all[k]
      all[k] = now
    }
    capped(all, CAP_EXEMPT_MAX)
  })
}

/** (0.5.11) Whether one is on record for this client, signature and thread. */
const triedHere = (list: readonly AutoUpdate[], pid: string, sig: string, sid: string): boolean => list.some(t => t.pid === pid && t.sig === sig && t.sid === sid)

/** (0.5.11) The sync on record each session last chose updates from: each sync is chosen from once in each thread. */
const autoChosen = new Map<string, number>()

/**
 * (0.5.11, review of PR #15, F1) The writes to `mm.autoupdates` this session makes, one after another: a record pushed
 * while another is being settled is never lost to it within the session.
 */
let autoRecords: Promise<unknown> = Promise.resolve()
function oneAtATime<T>(work: () => Promise<T>): Promise<T> {
  const run = autoRecords.then(work, work)
  autoRecords = run.catch(() => {})
  return run
}

/**
 * (0.5.11, review of PR #15, F3) What this bridge has seen of each client on the person's own list, brought up to the
 * sync on record (`seenNow`): since when it has had exactly what it has now, and since when its mail has waited. A
 * client off the list is forgotten. Written only when something changed.
 */
async function recordSeen($: EngineInterface, last: Last): Promise<Record<string, FirstSeen>> {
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

/** (0.5.11, review of PR #15, F3) What this bridge has seen of a client, when it is what the client has now (`signature`). */
const seenOf = (seen: Readonly<Record<string, FirstSeen>>, pid: string, signature: string): FirstSeen | undefined => {
  const s = seen[pid]
  return s && typeof s === 'object' && s.sig === sigHash(signature) ? s : undefined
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
async function hookCountsAuto($: EngineInterface, now: number): Promise<{ ok: boolean; why: string }> {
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
  if (!(await autoStartOn($)) || (await $.store.get('mm.paused'))) return none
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
 * (0.5.11, review of PR #15, F3) The package a thread was asked to build by itself (kickoff case 6, `Sent.prep`) is
 * there now: it is that thread's own work, recorded as what the thread has, and nothing is sent. Written over the
 * store's fresh copy, only while it still says what this pass read (once, whichever thread gets there first).
 */
async function ownWork($: EngineInterface, it: QueueItem, sid: string, signature: string, given: Sent, now: number): Promise<void> {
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

/**
 * (0.5.11, Rob 10-15) Once for each sync on record, in every running thread, while auto is on (`/mm auto`, the switch
 * auto-start has): each client on the person's OWN list (the Needs-you list: never a client under With a teammate
 * or Checking your reply) whose row says Update, on its linked thread (never a thread its row only suggests;
 * (0.5.23) an old one too, updated, not replaced; (0.7.6) its row says Update however old it is, and so does that of a
 * thread the sync brought back from the archive: `autoUpdateTarget`), once it is time (`autoUpdateDue`, from what this
 * bridge has seen, `mm.firstSeen`), and never one a teammate has, whose package someone else holds, or that is still
 * open after our reply (`autoUpdatable`). From what is stored only: no feed call and no app call here.
 * ⛔ Never into the thread choosing (the app's send refuses it, and here the message would be a prompt the person
 * did not write): the thread that synced leaves its own client to the other running threads, which choose from the
 * same sync on their next tick. Never into a thread linked to another client, and never what the thread already
 * has (`mm.sent`, `sentHere`); a thread the sync could not see has no row to update (its row carries no thread).
 * (F3) The package a thread was asked to build by itself is its own work (`ownWork`): nothing is sent for it.
 * Each one is claimed (`mm.updating`, a lease per client and signature, as `mm.starting` is) and sent once the claim
 * has held (`autoUpdate`): two threads never both send it. At AUTO_UPDATES_PER_SYNC from this sync, nothing more from
 * this sync. (F4) Nothing at all where the time-tracking hook would count it as the person's time (`hookCountsAuto`).
 * ⛔ (0.7.99, John David Kabel 2026-12-01) At the hour's or the day's cap, the client's line goes to the notice log (once per
 * client per hour, `capNotice`) and the pass goes on to the next client: until 0.7.99 it stopped at the first capped client,
 * and every client after it was skipped with no line. An arrival goes past those two caps, once (`capExemptKeys`: a reply
 * package the thread was never given, or a new pin for the person), and such clients are asked first, soonest due first.
 */
async function autoUpdates($: EngineInterface): Promise<void> {
  if ((await $.env.get('CLAUDE_CODE_ENTRYPOINT')) !== 'claude-desktop') return
  if (!(await autoStartOn($)) || (await $.store.get('mm.paused'))) return
  const me = await knownSelf($)
  if (!me) return
  const now = await $.clock.now()
  const last = await storeGet<Last | null>($, 'mm.last', null)
  // a sync that failed, or one too old to say anything, chooses nothing
  if (!last || last.error || !Array.isArray(last.items) || !Number.isFinite(last.at) || now - last.at > STALE_SYNC_MS) return
  const id = await instanceId($)
  if ((autoChosen.get(id) ?? -Infinity) >= last.at) return
  autoChosen.set(id, last.at)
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
  const ranked = last.items
    .map(it => ({ it, exempt: isUuid(it.projectId) && links[it.projectId] ? capExemptKeys(it, links[it.projectId] as string, sent[it.projectId], exemptFrom) : [] }))
    .sort((a, b) => Number(b.exempt.length > 0) - Number(a.exempt.length > 0) || byDue(a.it, b.it))
  for (const { it, exempt } of ranked) {
    const pid = it.projectId
    // (0.7.14) the thread has this, sent while its drafts could still come, and none came: it is asked for prep now
    const prep = prepDue(sent[pid], links[pid] ?? '', it, now, seenOf(seen, pid, signatureOf(it)))
    // the linked thread its row says Update for ((0.7.6) however old it is; (0.7.14) or that has it, for that follow-up)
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
    const r = await autoUpdateClaim($, it, sid, signature, me, now, last.at, prep, exempt)
    // the rest of this sync's clients wait for the next sync
    if (r === 'sync') return
    if (r !== 'capped') continue
    // (0.5.13) once per client per hour, across every running thread
    await capNotice($, pid, `not updated ${cleanName(it.client)} (${pid}) sig ${sigHash(signature)}: this computer updated ${AUTO_UPDATES_PER_HOUR} threads in the last hour or ${AUTO_UPDATES_PER_DAY} in the last day`)
    // ⛔ (0.7.99) and on to the next client: until 0.7.99 the pass stopped here, and every client after this one was skipped with
    // no line in the log (John David Kabel's new package on 2026-12-01). Each capped client has its own line, once an hour.
  }
}

/**
 * (0.7.14) What an update sent by itself is on record as (`mm.autoupdates`, `mm.updating`): the short hash of what it
 * carried, and for the follow-up that asks a thread for prep (`prepDue`), the same with `+prep`: it carries what the
 * thread was given already, and is a send of its own, once.
 */
const autoSig = (signature: string, prep: boolean): string => `${sigHash(signature)}${prep ? '+prep' : ''}`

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
async function autoUpdateClaim($: EngineInterface, it: QueueItem, sid: string, signature: string, me: string, now: number, from: number, prep = false, exempt: readonly string[] = []): Promise<'skip' | 'capped' | 'sync' | 'claimed'> {
  const pid = it.projectId
  const sig = autoSig(signature, prep)
  const key = `${pid}\n${sig}`
  if (autoUpdating.has(key)) return 'skip'
  const tries = await autoUpdatesOf($)
  if (triedHere(tries, pid, sig, sid)) return 'skip'
  const claims = await storeGet<Record<string, UpdateClaim>>($, 'mm.updating', {})
  const held = claims[key]
  if (held && held.owner !== me && Number(held.until) > now) return 'skip'
  const cap = (c: Readonly<Record<string, UpdateClaim>>): 'capped' | 'sync' | null => {
    const at = capOf(countedUpdates(tries, c, now, key), now, from, exempt.length > 0)
    return at === null ? null : at === 'sync' ? 'sync' : 'capped'
  }
  const before = cap(claims)
  if (before) return before
  let mine = false
  let full: 'capped' | 'sync' | null = null
  await patchStore<Record<string, UpdateClaim>>($, 'mm.updating', {}, fresh => {
    for (const [k, v] of Object.entries(fresh)) if (!v || !(Number(v.until) > now)) delete fresh[k]
    const other = fresh[key]
    if (other && other.owner !== me) return false
    full = cap(fresh)
    if (full) return false
    fresh[key] = { owner: me, until: now + UPDATING_MS, from }
    mine = true
  })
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
    if (!(await autoStartOn($)) || (await $.store.get('mm.paused'))) return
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
    // ⛔ (0.7.64, Sellers Hub 2026-11-18) nor while the thread is in the middle of a turn (`running`): the app holds a message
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
    const cur = buildLists(read, now).queue.find(i => i.projectId === pid)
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
      const text = kickoffText(cur, prep ? { auto: true } : { update: true, auto: true, wait })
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
async function freshNote($: EngineInterface, sid: string, found: AppThread, it: QueueItem): Promise<string> {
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

/**
 * (0.7.78) This thread's note of its own model activity, for another thread's card for a fresh one (`freshNote`): at the
 * start of each of its turns (the turn's calls keep its cache warm) and at the end (the context its last call re-read,
 * and the cache life its writes named). Kept for the newest COST_KEEP threads.
 */
const COST_KEEP = 300
async function noteCost($: EngineInterface, usage?: { ephemeral_1h_input_tokens?: number; ephemeral_5m_input_tokens?: number }): Promise<void> {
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

/** (0.7.44) How long a thread asked to detach itself waits before it is asked again, while the app still shows it a child. Real days. */
const DETACH_AGAIN_MS = 7 * DAY_MS
/** (0.7.44) The most housekeeping notes one sync sends (`topLevelPass`), items 6 and 7 together: the rest wait for the next sync. */
const TOP_LEVEL_PER_SYNC = 3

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

/** (0.7.44) A thread was asked to detach itself now (`mm.detachAsked`, thread → when), by the note or an update that carried the step. */
async function noteDetachAsked($: EngineInterface, sid: string, at: number): Promise<void> {
  await patchStore<Record<string, number>>($, 'mm.detachAsked', {}, fresh => {
    delete fresh[sid]
    fresh[sid] = at
    capped(fresh)
  })
}

/** (0.7.44) Threads the app, asked by id, showed at top level (or with no parent), by the session that asked (`instanceId`): not asked about again there. */
const topLevelNow = new Map<string, Set<string>>()

/** (0.7.44) Whether a thread may be asked to detach itself now: never asked, or asked DETACH_AGAIN_MS ago or more. */
const mayAskDetach = (asked: Readonly<Record<string, number>>, sid: string, now: number): boolean => {
  const at = Number(asked && typeof asked === 'object' ? asked[sid] : undefined)
  return !Number.isFinite(at) || now - at >= DETACH_AGAIN_MS
}

// ---------------------------------------------------------------- (0.7.108) a thread the person placed under a parent stays there

/** (0.7.108) How often one bridge session looks through the app's transcripts for the refusal (`userPlacedNow`), at most. */
const PLACED_SEARCH_MS = 6 * 3_600_000
/** (0.7.108) The most hits one search asks the app for: one per thread, and only threads refused a detach have one. */
const PLACED_SEARCH_LIMIT = 100
/** (0.7.108) When each bridge session (`instanceId`) last looked. */
const placedSearched = new Map<string, number>()

/**
 * ⛔ (0.7.108) Threads the app refused a detach for because the person placed them under their parent, on record for good
 * (`mm.userPlaced`, thread → when it was learnt; over a fresh copy, an entry never written over). Each new one is logged once.
 */
async function noteUserPlaced($: EngineInterface, sids: readonly string[], at: number): Promise<void> {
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
  if (!(await autoStartOn($)) || (await $.store.get('mm.paused'))) return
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
  let sent = 0
  for (const a of asks) {
    if (sent >= TOP_LEVEL_PER_SYNC) break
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

/** (0.7.90) How long a child must have been quiet in the app before it is archived: the 10 minutes an update by itself waits for. */
const ARCHIVE_IDLE_MS = AUTO_IDLE_MS
/** (0.7.90) The most threads one sync archives: the rest wait for the next sync. */
const ARCHIVE_PER_SYNC = 5
/**
 * ⛔ (0.7.90) How many of the app's threads the pass asks for: all of them. The sync's own list holds the 60 most recent, a
 * finished child is often older, and archiving a thread archives its idle side sessions with it (they share its folder), so every
 * open thread under one must be seen first. An answer this long may be cut short: nothing is archived on it.
 */
const ARCHIVE_LIST = 5_000
/** (0.7.90) How often the pass lists them, at most: every third sync (Rob's computer has some 1,400 open threads). */
const ARCHIVE_EVERY_MS = 15 * 60_000
/** (0.7.90) How far down from a pinned thread the pass looks: its children, theirs, and so on. */
const ARCHIVE_DEPTH = 4
/** (0.7.90) How long a thread the app refused to archive waits before it is asked again: as a refused pin waits. */
const ARCHIVE_AGAIN_MS = PIN_WAIT_MS
/** (0.7.90) The most threads `mm.archived` keeps. */
const ARCHIVED_MAX = 500
/** (0.7.90) What the app shows beside the archive (only outside bypass permissions, where the bridge never asks). */
const ARCHIVE_REASON = 'finished, under a pinned thread (mm-bridge)'

/**
 * (0.7.90) A thread the bridge asked the app to archive (`mm.archived`, by thread): when, under which pinned thread, and how it
 * went: `ok` true, archived; false, the app refused or the call failed (`why`, its words), asked again after ARCHIVE_AGAIN_MS;
 * null, no answer yet (written when one comes, however late). ⛔ A thread on record as archived (or still unanswered) that is open
 * again was brought back by the person: it is never archived by itself again.
 */
type Archived = { at: number; parent: string; ok: boolean | null; why?: string }

/**
 * (0.7.90) The children this session found not finished, by session (`instanceId`), each with the time of its record then (by the
 * listing): not read again until its record is newer, so the sync's files reach the next ones.
 */
const notFinishedBy = new Map<string, Map<string, number>>()
/** (0.7.90) When this session last listed every thread for the pass, by session (`instanceId`). */
const archiveListedAt = new Map<string, number>()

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
  if (await $.store.get('mm.paused')) return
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

/** F4: the threads whose check of their own chip records is waiting in this session. */
const ownCheck = new Set<string>()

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
 * What a person's Start made in this thread (`startCard`): nothing, as the client's chip carrying this is here
 * already (`here`); a new one (`new`), with the chip it moved here from another thread (`moved`, the last of them);
 * or none, and why (`no`).
 */
type StartCard = { made: 'here' } | { made: 'new'; moved?: Chip | undefined } | { made: 'no'; why: 'no-answer' | 'refused' | 'no-tool'; text: string }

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

/** (0.5.6) A chip the person made here, given the name of the thread it is in once the app says it (`ownPlace`). */
async function placeChip($: EngineInterface, me: string, projectId: string, at: number): Promise<void> {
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

/**
 * (0.5.25) Start, for the person: their words in the prompt box where the app gives start_session (`fillStart`), the
 * client's chip where it gives only spawn_task (`startThread`).
 */
async function startFor($: EngineInterface, it: QueueItem, pass: Pass, typed: boolean): Promise<string> {
  const start = (await sessionTools($)).start
  // ⛔ (0.7.55) on a shared login: a kickoff only into the current member's work folder, a card only from a thread in it
  const refused = await sharedStartRefusal($, !start)
  if (refused) return refused
  if (start) return fillStart($, startWords(cleanName(it.client)), false)
  return startThread($, it, pass, typed)
}

/**
 * (0.5.25, Rob 10-22) A Start press, Start missing threads, /mm start <client> and /mm start all: the person's own
 * words put in the prompt box (`$.prompt.fill`), for them to send with Enter. On that turn (one the person typed, the
 * only kind on which Claude.app starts a thread) the model calls the mm tool's `kickoffs` and starts each thread with
 * start_session, `user_asked`; the app asks the person to allow each one. ⛔ A draft of the person's in the box is never
 * written over: the press says what to send instead. Where no box takes the words, it says what to type.
 */
async function fillStart($: EngineInterface, words: string, all: boolean): Promise<string> {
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
 * ⛔ (0.7.20, measured 2026-11-04 16:48 UTC: it handed out Agile Process Solutions and Legacy Law, though each had an open
 * thread here with the bridge's name for it, past the app's 60 most recent; Rob: "Yes, fix it") A client it would hand out
 * that has no thread here (no link, or one in another profile) is first looked for here: it runs a sync (`deep`) that links
 * such a client to its thread here by the bridge's rule (`relink`, `namedBeyond`), and hands out only the clients still
 * missing a thread after it. A client the sync linked so is named in the answer as already having its thread here, never
 * handed out. A named client whose link is a thread open here is handed out as before (a long thread being replaced).
 */
async function kickoffs($: EngineInterface, arg: string): Promise<string> {
  if (!(await sessionTools($)).start) return 'This thread has no start_session (the desktop app\'s Code tab has it), so no thread can be started from here.'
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
  let reached = 0
  for (const w of want) {
    if (kicks.length >= START_ALL_MAX) break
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
    // ⛔ (0.7.44, Rob 2026-11-10: "we always want it to be parent threads") the new thread detaches itself first: the step is its
    // prompt's second paragraph, in the record too, so the thread that opens with this prompt is known by it (`handedFor`)
    prompt = withTopLevelStep(prompt)
    const title = it ? startTitle(it) : chipTitle(`${client}: from the other profile`)
    await handOut($, { projectId: w.pid, signature, prompt, threadId: me ?? '', at: now }).catch(err => noteFailure($, 'kickoffs: the record', err))
    kicks.push({ client, args: { initiation: 'user_asked', title, prompt, context: 'fresh', background: START_BACKGROUND, use_worktree: false, wake_when_done: false, ...(cwd ? { cwd } : {}) } })
    await logAuto($, `kickoff for ${client} (${w.pid}) sig ${sig}: handed to Claude${one ? '' : ', missing threads'}${away ? `, its thread ${away.sid} is in another Claude profile` : ''}${cwd ? `, in ${cwd}` : ''}`)
  }
  return kickoffsAnswer(kicks, skipped, want.length - reached, held)
}

/**
 * (0.7.10) The clients whose kickoff `kickoffs` handed out in the last KICKOFF_PENDING_MS (`mm.kickoffs`) and whose link
 * is still the one they had then: their new thread has not linked itself yet (or was not started). Read from the store,
 * so `kickoffs` holds a pending client back in every thread on this computer, the one that handed it out included.
 */
async function pendingKickoffs($: EngineInterface, links: Readonly<Record<string, string>>, now: number): Promise<Set<string>> {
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
async function pickFolder($: EngineInterface): Promise<{ dir: string; shared: boolean; member?: string }> {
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

/** (0.7.55) What a Start says on a shared login where none of the tracked work folders is the current member's. */
export const SHARED_NO_FOLDER =
  'Nothing was started: two people share this computer\'s login, and none of its work folders is marked (.mm-root.json "email") for the person whose tracker token the bridge holds now, so a new thread could land in someone else\'s folder. Open a thread in your own work folder first (that hands the bridge to you), then press Start again.'

/** (0.7.55) What a Start says on a shared login before the bridge has synced for the token it holds now (just after a handover). */
export const SHARED_NOT_SYNCED =
  'Nothing was started: two people share this computer\'s login, and the bridge has not yet read the list for the person whose tracker token it holds now. Try again in a minute.'

/** (0.7.55) What a Start says on a shared login when the card would open in this thread's folder, which is not the current member's. */
export const SHARED_NOT_HERE =
  'Nothing was started: two people share this computer\'s login, and a card started here opens in this thread\'s folder, which is not a work folder of the person whose tracker token the bridge holds now. Press Start from a thread in your own work folder.'

/**
 * (0.7.55) Why a Start must not go ahead on a shared login, or '' when it may: none of the work folders is the current
 * member's (`SHARED_NO_FOLDER`); or `here` (a card, which opens where this thread runs) and this thread's folder is not
 * inside one of them (`SHARED_NOT_HERE`). Always '' on a login with no work root.
 */
async function sharedStartRefusal($: EngineInterface, here: boolean): Promise<string> {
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
async function lastIsHolders($: EngineInterface, last: Last | null, shared?: boolean): Promise<boolean> {
  if (!last || shared === false) return true
  if (shared === undefined && !(await workRoots($, await trackedFolders($))).length) return true
  const tag = await holderTag($)
  return Boolean(tag) && last.holder === tag
}

/** (0.7.55) The bridge's current member (lower case): the member of the stored sync when it was made with the token held now; '' otherwise. */
async function currentMember($: EngineInterface): Promise<string> {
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
async function noteFolder($: EngineInterface, links: Readonly<Record<string, string>>, live: ReadonlyMap<string, AppThread>, internal: ReadonlySet<string>, now: number, member: string): Promise<void> {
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

/** (0.7.10) Whether `dir` is `root` or a folder inside it (a trailing separator, and case on Windows, aside). */
function inFolder(dir: string, root: string): boolean {
  const win = /^[A-Za-z]:/.test(root)
  const norm = (p: string) => (win ? p.replace(/\//g, '\\').toLowerCase() : p).replace(/[\\/]+$/, '')
  const d = norm(dir)
  const r = norm(root)
  return d === r || d.startsWith(`${r}${win ? '\\' : '/'}`)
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

/**
 * (0.5.12, Rob 10-15: no clicks at all) The clients on the person's own Needs-you list that need a new thread now, as
 * the stored sync has them, soonest due first: the row's one action is Start (`rowButtons`, as the pane draws it) and
 * the client has no linked thread. Start all is for clients with no thread of their own. ((0.7.6) A linked thread's row
 * never says Start for its age any more, and a client whose own thread is archived gets it back before it is counted
 * here; a client whose linked thread is in another Claude profile still is.) (0.7.10) One whose own thread stays archived
 * has Restore thread, not Start, and is never counted here. One whose kickoff is pending still is (the button stays until
 * its thread exists): `kickoffs` holds it back (`pendingKickoffs`).
 */
function needingThreads(last: Last, links: Readonly<Record<string, string>>, now: number): QueueItem[] {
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
 * (0.5.12) How many clients the pane's Start missing threads offers, or 0 when it is not drawn. From what is stored only.
 * (0.5.14) The band's button is always drawn, from `needingThreads` itself: `bandLine`. (0.7.34) From one up: until 0.7.33
 * two, as one had only its row's Start, and it went beside `Needs you now` with the clients of another profile counted in.
 */
async function startAllOffer($: EngineInterface): Promise<number> {
  const last = await storeGet<Last | null>($, 'mm.last', null)
  if (!last || !Array.isArray(last.items) || !(await sessionTools($)).start) return 0
  const links = await storeGet<Record<string, string>>($, 'mm.links', {})
  // (0.7.11) with the clients off the list whose thread is in another Claude profile
  return needingThreads(last, links, await $.clock.now()).length + awayOffList(last, links).length
}

/**
 * (0.5.25) A kickoff the mm tool handed Claude: the thread that opens with exactly this prompt was started from it, and
 * takes the client from the thread it had then (`had`), as a thread started from a chip or a card did (`linkFromMarker`).
 */
type Handed = { projectId: string; signature: string; prompt: string; threadId: string; at: number; had?: string }

function validHanded(stored: unknown, now: number): Handed[] {
  if (!Array.isArray(stored)) return []
  return (stored as Array<Partial<Handed> | null>).filter(
    (k): k is Handed => Boolean(k) && typeof k === 'object' && isUuid(k?.projectId) && typeof k?.signature === 'string' && typeof k?.prompt === 'string' && typeof k?.threadId === 'string' && typeof k?.at === 'number' && now - k.at <= HANDED_KEEP_MS && (k.had === undefined || typeof k.had === 'string'),
  )
}

/** (0.5.25) A kickoff handed out, on record with the thread its client has now (`mm.kickoffs`), over the store's fresh copy. */
async function handOut($: EngineInterface, k: Omit<Handed, 'had'>): Promise<void> {
  const had = (await storeGet<Record<string, string>>($, 'mm.links', {}))[k.projectId]
  const rec: Handed = { ...k, ...(had ? { had } : {}) }
  await patchStore<unknown[]>($, 'mm.kickoffs', [], raw => {
    const kept = validHanded(raw, k.at).filter(o => !(o.projectId === k.projectId && o.prompt === k.prompt))
    raw.splice(0, raw.length, ...[...kept, rec].slice(-HANDED_MAX))
  })
}

/** (0.5.25) The kickoff handed out for this client whose prompt is this prompt, to the letter, as a chip (no id: nothing to withdraw). */
async function handedFor($: EngineInterface, projectId: string, prompt: string, now: number): Promise<Chip | undefined> {
  const k = [...validHanded(await storeGet<unknown>($, 'mm.kickoffs', []), now)].reverse().find(o => o.projectId === projectId && o.prompt.trim() === prompt.trim())
  return k ? { projectId, signature: k.signature, taskId: '', threadId: k.threadId, at: k.at, prompt: k.prompt, ...(k.had ? { had: k.had } : {}) } : undefined
}

/**
 * (0.5.12) A client claimed for its thread's start (`mm.starting`, a lease per client and signature; 0.5.25: by
 * `kickoffs`): false when another thread holds an unexpired claim for the client, whatever it carries. Over the
 * store's fresh copy.
 */
async function claimStart($: EngineInterface, pid: string, key: string, me: string, now: number): Promise<boolean> {
  let mine = false
  await patchStore<Record<string, { owner?: string; until?: number }>>($, 'mm.starting', {}, fresh => {
    for (const [k, v] of Object.entries(fresh)) if (!v || !(Number(v.until) > now)) delete fresh[k]
    if (Object.entries(fresh).some(([k, v]) => k.startsWith(`${pid}\n`) && v?.owner !== me)) return false
    fresh[key] = { owner: me, until: now + STARTING_MS }
    mine = true
  })
  return mine
}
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

/** One chip a thread mints by itself: for a client, a need, and what it carries. `place`: the thread it is in, as the band names it. */
type Need = {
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
function needsFor(last: Last, w: ChipWorld, now: number): Need[] {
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
      out.push({ it, signature, need: 'start', title: startTitle(it), tldr: startTldr(it, now), prompt: handover ? `${body}\n\n${handover}` : body, kind: 'nothread', why: rec.reason })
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

/**
 * R5: this thread's own chips, on its tick (and, R10, at the start of its next turn when the app did not
 * answer one outside a turn): the ones no longer wanted withdrawn, then the missing ones minted. Only from a
 * sync on record that is fresh and did not fail: a stale list neither mints nor withdraws for a need.
 * ⛔ Mints nothing while the bridge is paused, in a thread that does not know its own id, or (R10) while a mint
 * the app did not answer, or refused, is less than MINT_PAUSE_MS old.
 */
async function chipsTick($: EngineInterface, atTurn = false): Promise<void> {
  const me = await knownSelf($)
  if (!me || (await $.store.get('mm.paused'))) return
  const now = await $.clock.now()
  const needs = await storedNeeds($, now)
  await withdrawChips($, needs)
  // (0.7.72) the claims to this thread's cards, renewed, and those it no longer uses given up
  await keepClaims($, me, now).catch(err => noteFailure($, 'card claims', err))
  const id = await instanceId($)
  if (!needs || (!atTurn && now < (mintPause.get(id)?.until ?? 0))) return
  const chips = await ownChipsWritten($, me, now)
  const tools = await sessionTools($)
  const minted = (n: Need): boolean => {
    const key = `${n.it.projectId}\n${me}\n${n.signature}`
    if (minting.has(key) || mintedHere.has(key)) return true
    return [...chips, ...ownChips.values()].some(c => c.threadId === me && c.projectId === n.it.projectId && sameNeed(c, n))
  }
  // (0.5.7) where the app gives only start_session, a client's kickoff run in its own thread has no chip: the pane's
  // Update does it there (`storedNeeds` holds none). (0.7.34) A client with no thread gets its card.
  const todo = tools.spawn || tools.start ? needs.filter(n => !minted(n)) : []
  const cardIds = todo.filter(n => n.kind === 'nothread').map(n => n.it.projectId)
  // (0.7.72) from the claim until the card's record: `keepClaims` gives none of these claims up meanwhile
  for (const p of cardIds) claimingHere.set(`${me}\n${p}`, now)
  try {
    // ⛔ (0.7.72) a no-thread client's card only under this thread's own claim (`claimCards`), checked again 1 to 3 seconds on
    const granted = await claimCards($, me, cardIds, now)
    /** (C3) this thread's own name, as the band gives it, asked for once and only when a no-thread client's chip is to be minted here */
    let place: string | undefined
    for (const n of todo) {
      if (n.kind === 'nothread' && !granted.has(n.it.projectId)) continue
      if (n.place === undefined && place === undefined) place = await ownPlace($)
      const made = await mintChip($, { ...n, auto: true, me, now, place: n.place ?? place })
      if (made.made) continue
      // a card the app refused frees its claim at once; one it has not answered yet keeps it (`minting`), as its answer may still come
      if (n.kind === 'nothread' && made.why !== 'no-answer') await dropClaims($, me, [n.it.projectId]).catch(() => {})
      mintPause.set(id, { until: now + MINT_PAUSE_MS, atTurn: made.why === 'no-answer' })
      await noteFailure($, 'auto chip', made.why === 'no-answer' ? `the app did not answer in ${APP_WAIT_MS / 1000} s` : made.text)
      return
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

/** (0.7.72) Whether a claim on record is another thread's, live. */
const claimedBy = (c: CardClaim | undefined, me: string, now: number): boolean => Boolean(c) && typeof c === 'object' && typeof c?.sid === 'string' && c.sid !== me && Number(c.until) > now

/** (0.7.72) The claims this session is making or putting a card up under (`chipsTick`), by thread and client: `keepClaims` gives none of them up meanwhile. */
const claimingHere = new Map<string, number>()
/** (0.7.72) The threads whose check of their claims is waiting in this session (`scheduleClaimCheck`). */
const claimCheck = new Set<string>()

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

/** (0.7.72) The claims on record that ran out a while ago go: a client's claim is written again when it is next wanted. */
function pruneClaims(claims: CardClaims, now: number): void {
  for (const [p, c] of Object.entries(claims)) if (!c || typeof c !== 'object' || !(Number(c.until) > now - CLAIM_MS)) delete claims[p]
}

/**
 * (0.7.72) On this thread's tick, and on its claims' check: the claim to each card it keeps up is renewed once half its time
 * has gone, and written again when the store lost it, unless another thread holds the client live (`withdrawNow` then
 * withdraws this thread's card); a claim it holds with no card up, none being put up and none it waits on, is given up. One
 * write, and only when something changed. Answers whether it wrote a claim again (`claimed`) and whether another thread holds
 * a client this thread has a card up for (`elsewhere`).
 */
async function keepClaims($: EngineInterface, me: string, now: number): Promise<{ claimed: boolean; elsewhere: boolean }> {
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

/** (0.7.72) This thread gives up its claims to these clients' cards (one it no longer holds is left as it is). */
async function dropClaims($: EngineInterface, me: string, projectIds: readonly string[]): Promise<void> {
  if (!projectIds.length) return
  await patchStore<CardClaims>($, CLAIMS_KEY, {}, claims => {
    const mine = projectIds.filter(p => claims[p]?.sid === me)
    for (const p of mine) delete claims[p]
    return mine.length > 0
  })
}

/**
 * Whether a chip on record is the one a need asks for: the same client, what it carries, what it is for, a chip
 * of this version's (C6: a chip 0.5.3 minted by itself is not), and not superseded.
 */
const sameNeed = (c: Chip, n: Need): boolean => !c.superseded && c.gen === CHIP_GEN && c.projectId === n.it.projectId && c.signature === n.signature && (c.need ?? 'start') === n.need

/** The chips this thread is to hold now, from the sync on record when it is fresh and did not fail (null otherwise): store reads only. */
async function storedNeeds($: EngineInterface, now: number): Promise<Need[] | null> {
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
 * (0.7.34) Whether a card this thread holds opens its thread in the right folder: a proposal "cannot carry a host, folder,
 * environment or preset" (the app), so the new thread starts where this one runs. In the member's client folder
 * (`clientFolder`), or wherever when none is known; and never from a worktree, which the new thread would take after.
 * True when the app cannot say.
 */
async function mayHoldCard($: EngineInterface, where?: { shared?: boolean }): Promise<boolean> {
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
async function ownPlace($: EngineInterface): Promise<string> {
  const me = await desktopOnly(async () => (await mcpJsonWithin($, 'ccd_session_mgmt', 'get_session', { session_id: 'self' })) as AppThread | null, null)
  return me?.title ? threadTitleShort(me.title) : ''
}

/**
 * (0.5.4, C3) This thread says it is running (its tick) and, for a prompt of the person's own, that they are
 * working in it now. Its own entry only, over a fresh copy; entries a day old go.
 */
async function noteSeen($: EngineInterface, human: boolean): Promise<void> {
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
function settleSeen($: EngineInterface, me: string, wrote: Seen[string], round = 0): void {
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
    if (!me || (await $.store.get('mm.paused'))) return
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

/** The chips on record: well-formed ones, minted no longer ago than CHIP_KEEP_MS. */
async function chipsOf($: EngineInterface, now: number): Promise<Chip[]> {
  return validChips(await storeGet<unknown>($, 'mm.chips', []), now)
}

function validChips(stored: unknown, now: number): Chip[] {
  if (!Array.isArray(stored)) return []
  return (stored as Array<Partial<Chip> | null>).filter(
    (c): c is Chip =>
      Boolean(c) && typeof c === 'object' && isUuid(c?.projectId) && typeof c?.signature === 'string' && typeof c?.taskId === 'string' && typeof c?.threadId === 'string' && typeof c?.prompt === 'string' && typeof c?.at === 'number' && now - c.at <= CHIP_KEEP_MS,
  )
}

/** One chip told from another: the thread that minted it, its client, its id and when. */
const sameChip = (a: Chip, b: Chip): boolean => a.threadId === b.threadId && a.projectId === b.projectId && a.taskId === b.taskId && a.at === b.at

/**
 * The chips on record, changed by `change` over a fresh copy (patchStore): the chips another thread minted,
 * spent or withdrew meanwhile stay as that thread left them. What is written is well-formed and recent.
 */
async function patchChips($: EngineInterface, now: number, change: (chips: Chip[]) => Chip[] | false): Promise<void> {
  await patchStore<unknown[]>($, 'mm.chips', [], raw => {
    const next = change(validChips(raw, now))
    if (next === false) return false
    raw.splice(0, raw.length, ...next.slice(-CHIPS_MAX))
  })
}

/** A client's live chip: the newest one on record for it that nothing has superseded. */
const liveChip = (chips: readonly Chip[], projectId: string): Chip | undefined => [...chips].reverse().find(c => c.projectId === projectId && !c.superseded)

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

/** (0.5.3) The withdrawal running in each thread of this session, if one is: the next waits for it. */
const withdrawing = new Map<string, Promise<void>>()
/** (0.5.3) The chips this session withdrew (`chipKey`, with when each was minted): a record of one written back is only dropped. */
const withdrawnHere = new Map<string, number>()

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
 * The thread a new one for this client takes over from, when the client has one: its app id, and its own
 * title (the one it had before the bridge first renamed it, when that was stored; else the one it has).
 * Not a thread that only looks like the client by its title.
 */
async function replaced($: EngineInterface, it: QueueItem, pass: Pass): Promise<Replaced | undefined> {
  const target = pass.last.recs[it.projectId]?.target
  if (!target || target.suggested || !THREAD_ID.test(target.sid)) return undefined
  const own = (await storeGet<Record<string, string>>($, 'mm.titles', {}))[target.sid]
  return { sid: target.sid, title: typeof own === 'string' && own ? own : (pass.live.get(target.sid)?.title ?? target.title) }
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
async function openThread($: EngineInterface, thread: AppThread | undefined, what = 'a thread'): Promise<{ ok: true } | { ok: false; why: OpenWhy }> {
  const platform = platformOf({ OS: await $.env.get('OS'), HOME: await $.env.get('HOME') }) ?? null
  const program = platform ? OPENERS[platform][0] : null
  const fail = async (why: OpenWhy): Promise<{ ok: false; why: OpenWhy }> => {
    await noteOpenFailed($, why, what)
    return { ok: false, why }
  }
  if (!threadLink(thread)) return fail({ reason: 'no_link', platform, program: null, code: null, detail: null })
  const argv = openCommand(thread, platform ?? undefined)
  if (!argv || !platform) return fail({ reason: 'no_platform', platform: null, program: null, code: null, detail: null })
  const started = await $.clock.now()
  let ran: Awaited<ReturnType<EngineInterface['process']['run']>>
  try {
    ran = await $.process.run(argv, { timeoutMs: OPEN_WAIT_MS })
  } catch (err) {
    const { reason, detail } = openRejection(err, (await $.clock.now()) - started, OPEN_WAIT_MS)
    const why: OpenWhy = { reason, platform, program, code: null, detail }
    if (reason === 'timeout' && platform === 'linux') why.handler = await schemeHandler($)
    return fail(why)
  }
  if (ran.exitCode === 0) {
    await forgetOpenFailed($)
    return { ok: true }
  }
  const why: OpenWhy = { reason: 'exit', platform, program, code: ran.exitCode, detail: detailLine(ran.stderr) ?? detailLine(ran.stdout) }
  if (platform === 'linux') why.handler = await schemeHandler($)
  return fail(why)
}

/** (0.7.80) Which app a Linux system hands `claude://` links to (HANDLER_QUERY): its desktop file, '' none, null unanswered. */
async function schemeHandler($: EngineInterface): Promise<string | null> {
  try {
    const r = await $.process.run(HANDLER_QUERY, { timeoutMs: HANDLER_WAIT_MS })
    return r.exitCode === 0 ? handlerOf(r.stdout) : null
  } catch {
    return null
  }
}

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

/** (0.7.80) An open that worked takes back the record of the last one that failed: the next pin report says nothing of it. */
async function forgetOpenFailed($: EngineInterface): Promise<void> {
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
async function stillTheClients(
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
    const lists = buildLists(read, await $.clock.now())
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
    return { said: `${it.client}'s thread already has this. Open "${cleanTitle(pass.live.get(target.sid)?.title ?? target.title)}" under Pinned.` }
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
  // to send it. Until 0.7.9 a press left it out. Kin Properties, 10-29: Rob pressed Update at 7:00 PM, the thread built
  // and picked up package 7916e4d8 at 7:09, and the row said Update again, the bridge about to send the thread its
  // own package as new once it had been quiet 10 minutes.
  const given: Sent = { sid, sig: signature, at, ...(asksForPrep(cur) ? { prep: true as const } : {}) }
  await step('what the thread now has', () => putSent($, pid, given))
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

/** (0.7.80) What a failed Open thread says, above the list and in the toast: which thread, why, and where it is. */
export const OPEN_FAILED = (title: string, why: string): string => `Couldn't open "${title}": ${why}. Open it under Pinned.`
/** (0.7.80) The line beside the one press a failed Open thread offers (`NoticeOffer`). */
export const OPEN_FAILED_OFFER = (client: string): string => `Sends what is waiting for ${client} into that thread now, so it is picked up when you open it.`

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
    const fresh = buildLists(read, await $.clock.now()).queue.find(i => i.projectId === it.projectId)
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
 * What a button or a command answers: one sentence, or the line the pane keeps with a shorter toast. (0.7.80) `offer`: a
 * failed Open thread's one press, drawn under that line while the row still reads Open thread for that same thread.
 */
type Said = string | { text: string; toast: string; offer?: NoticeOffer }

/**
 * What a press answers at once, and what it does after that answer is drawn (S2): the list brought up to date,
 * a pickup view read. A line `after` answers is what the pane keeps from then on (no second toast).
 */
type Answer = { said: Said; after?: () => Promise<Said | void> }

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
async function storedPass($: EngineInterface, verb: Exclude<Verb, 'drafts'>, row: Row): Promise<{ it: QueueItem; pass: Pass } | { said: Said } | null> {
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
 * (New people) The presses on `New people` in flight in this session, by alert id. One at a time per person: a
 * second press while the first is in flight does nothing (taken with no await in between, released when OW
 * answers or the call fails).
 */
const resolving = new Map<string, number>()

/** The people a list is drawn with: rows of the shape this version stores, less anyone resolved here or in another thread in the last PEOPLE_DONE_MS. */
async function peopleShown($: EngineInterface, people: unknown, now: number): Promise<MmPerson[]> {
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

/** (0.7.131) A held row (`planted`) the person has not said they read: no Route to project, no Start project (OW answers 409 planted_hold). */
const heldUnread = (p: MmPerson, ui: MmPeople): boolean => p.planted === true && !(Number(ui.read?.[p.id]) > 0)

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

/** `requeued_count` from OW's 200 to a Route, or undefined when the answer gives none (routedText then names the project alone). */
function requeuedOf(text: string): unknown {
  try {
    const body = JSON.parse(text) as { requeued_count?: unknown } | null
    return body && typeof body === 'object' ? body.requeued_count : undefined
  } catch {
    return undefined
  }
}

/** What OW's answer to a resolve that did not go through says: its `error`, and the status. */
function refusalText(r: { status: number; text: string }): string {
  let said = ''
  try {
    const body = JSON.parse(r.text) as { error?: unknown } | null
    if (body && typeof body.error === 'string') said = body.error
  } catch {
    // not JSON: the status says it
  }
  return said ? `${short(said, 200)} (HTTP ${r.status})` : `HTTP ${r.status}`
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
        headers: { Authorization: `Bearer ${await token($)}`, 'Content-Type': 'application/json', ...CLIENT_HEADER },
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

/** (0.7.34) What each of the pane's two folding parts was last left as on this computer: a new thread opens it the same way. */
type Panel = { needs?: boolean; teamNow?: boolean }

/** (0.7.34) Needs you now or Team now opened or closed: in this thread, and for the next thread drawn. Opening Team now reads it at once. */
async function togglePanel($: EngineInterface, key: keyof Panel, wasOpen: boolean): Promise<void> {
  try {
    const { value } = await $.state.get(FOLDS)
    await $.state.set(FOLDS, { ...(value ?? {}), [key]: !wasOpen } satisfies MmFolds)
    await patchStore<Panel>($, 'mm.panel', {}, panel => {
      panel[key] = !wasOpen
    }).catch(() => {})
    if (key === 'teamNow' && !wasOpen) await teamPass($, true)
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
type MenuRow = { key: string; label: string; sub: string; press: () => Promise<void> }

/**
 * (0.7.71) The rows the menu adds in this thread (see the `ContextMenu` hook), from the store and this session's state alone: none in a
 * session that is not a person's, while paused, where this thread's id is not known yet (`knownSelf`, no app call), or in a scheduled
 * task's run. `selection`: the text the person had selected, which may name the client to link.
 */
async function menuRows($: EngineInterface, selection: string | undefined): Promise<MenuRow[]> {
  const sess = await sessOf($)
  if (sess.interactive === false || sess.unattended === true) return []
  if (await $.store.get('mm.paused')) return []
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

/** (0.7.71) Link to client, pressed with no client to name: `/mm link ` in an empty prompt box; a draft there is never written over. */
async function menuLinkWords($: EngineInterface): Promise<void> {
  if ((await fillWords($, '/mm link ')) === 'draft') $.ui.toast(MENU_LINK_DRAFT)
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
async function runCommand($: EngineInterface, args: string, by: By, press = false, ownCall = false): Promise<string> {
  const [verb = 'queue', ...rest] = args.trim().split(/\s+/).filter(Boolean)
  const arg = rest.join(' ')
  // (0.7.106) reads nothing: every command, or one command's formats and detail (what the tool's description no longer carries)
  if (verb === 'help') return helpText(arg)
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
  // (0.7.68) this client's thread says it waits on the person's answer, or takes that back: stored here, never sent
  if (verb === 'waiting') return answerCommand($, args.trim().replace(/^waiting\s*/, ''))
  if (by !== 'person' && (verb === 'update' || verb === 'start')) return ONLY_THE_PERSON[verb]
  if (verb === 'pause' || verb === 'resume') {
    await $.store.set('mm.paused', verb === 'pause')
    return verb === 'pause' ? 'Paused on this computer: no pins or renames until /mm resume.' : 'Resumed.'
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
  // (0.5.19, Rob 10-20) whether Remote Control follows the pin on this computer (off unless turned on)
  if (verb === 'rc') {
    if (arg !== 'on' && arg !== 'off') return `Remote Control follows the pin: ${(await rcPinOn($)) ? 'on' : 'off'} on this computer. Type /mm rc on or /mm rc off.`
    await $.store.set('mm.rcpin', { on: arg === 'on' })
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
      ...(late > 0 ? [`${split.behind > 0 ? teamSplitText(split) : `${LATE_WITH_TEAM}: ${late}`} (${teamLateWho(team)})`] : []),
      `linked threads: ${Object.keys(links).length} · this thread: ${await selfId($)}`,
      // (0.6.0) every thread with a current project, and the second threads among them
      await currentLine($),
      `pins you took off: ${off}`,
      `poller: ${lease?.owner === (await instanceId($)) ? 'this thread' : 'another thread'}`,
      `paused: ${Boolean(await $.store.get('mm.paused'))}`,
      `alerts (a notification for a new pin, a sound for a pin or a package): ${alertsOn(await $.store.get(ALERTS_SWITCH)) ? 'on' : 'off'}`,
      `auto-update: ${(await autoStartOn($)) ? 'on' : 'off'}`,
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
    if (await $.store.get('mm.paused')) return refreshSelf($, true)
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
      await dropDeclared($, me)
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

/** A client's name with no app call: its pin record's, else `client <first 8 of its id>`. */
async function nameOfStored($: EngineInterface, projectId: string): Promise<string> {
  const pin = Object.values(await storeGet<Record<string, Pin>>($, 'mm.pins', {})).find(p => p?.projectId === projectId)
  return pin && cleanName(pin.client) ? cleanName(pin.client) : `client ${projectId.slice(0, 8)}`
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

/** (0.6.0) A thread's current project is forgotten once the app's list has not shown the thread for this long. */
const CURRENT_KEEP_MS = 14 * DAY_MS
/** (0.6.0) The most threads `mm.current` remembers. */
const CURRENT_MAX = 400
/** (0.6.0) The thread that polls reads OW's skill map at most this often. */
const SKILLS_EVERY_MS = 3_600_000
/** (0.6.0) After a read of the skill map failed, the thread that polls waits this long before the next. */
const SKILLS_RETRY_MS = 15 * 60_000
/** (0.6.0) A route OW answered 404 for is not asked again for this long: that OW does not have it yet. */
const ROUTE_MISSING_MS = 30 * 60_000
/** (0.6.0) A project's time younger than this is not read again for a thread whose project was just set. */
const TIME_FRESH_MS = 2 * 60_000
/** (0.6.0) A thread whose project was just set waits this long before it reads that project's time (a change meanwhile starts the wait again). */
const TIME_DEBOUNCE_MS = 15_000
/** (0.6.0) A thread reads one project's time at most once in this long on this computer (`mm.timeAsked`). */
const TIME_ASK_EVERY_MS = 60_000
/** (0.6.0) A terminal session (no timer, no poller) reads its own project's time at most this often. */
const TERMINAL_TIME_MS = 2 * 60_000
/** (0.6.0) The thread that polls reads the time of the projects of this computer's threads active in this long. */
const TIME_ACTIVE_MS = 7 * DAY_MS
/** (0.6.0, OW contract 2026-10-25) Threads active in this long come first in the poller's list. */
const TIME_HOT_MS = 2 * DAY_MS
/** (0.6.0, OW contract 2026-10-25) The most projects the thread that polls reads after each sync. */
const TIME_POLL_MAX = 15
/** (0.6.0) The most projects one read asks for, and the most `mm.time` keeps. */
const TIME_MAX = 40
/** (0.6.0) The most skills `mm.skills` keeps. */
const SKILLS_MAX = 1_500
/** (0.6.0) The most threads missing from the app's list one sync asks the app about (archived or not). */
const CURRENT_CHECKS_PER_SYNC = 3
/** (0.6.0) A thread's `seen` is written again only after this long (the sync runs every five minutes). */
const SEEN_EVERY_MS = 30 * 60_000

/** (0.6.0) What `mm.skills` holds: OW's skill map as last read, when, and a read that failed or found no route. */
type SkillStore = { at?: number; asOf?: string; skills?: SkillEntry[]; missingUntil?: number; failedAt?: number }
/** (0.6.0) What `mm.timeMeta` holds: whether the viewer may see leverage, and the route answering 404 until when. */
type TimeMeta = { canSeeLeverage?: boolean; missingUntil?: number; okAt?: number; failedAt?: number }
/**
 * (0.6.0) Why the pane and the status line are drawn again. `start` and `attach` open the pane again for a project it
 * already showed (a new surface); `press` and `link` are the person's own open, made where they pressed or typed.
 */
type TrackWhy = 'start' | 'attach' | 'tick' | 'prompt' | 'turn' | 'set' | 'data' | 'press' | 'link'

/** (0.6.0) Each session's status line in two parts: the list's count (`showQueue`, a tick that failed) and what this thread is counted to. */
const statusParts = new Map<string, { base?: string; track?: string }>()
/** (0.6.0) The client part this session drew for a thread `refreshSelf` does not draw one for (a second thread, a primary the bridge linked by itself): its client and what it showed. */
const partsDrawn = new Map<string, string>()
/** (0.6.0) A task a thread declared before it had a current project: given to the first project it gets. */
const pendingTasks = new Map<string, string>()
/** (0.6.0) The wait before a thread reads its new project's time, by session. */
const timeWaits = new Map<string, { cancel: () => void }>()
/** (0.6.0) The sessions that already read OW's skill map once because none was stored. */
const skillsAsked = new Set<string>()
/** (0.6.0) A primary thread's name as the app answered it, by thread: for the second thread's line, asked once. */
const primaryTitles = new Map<string, string>()

/** (0.6.0) The status line: the list's part and this thread's tracking part, side by side; nothing when both are empty. */
async function putStatus($: EngineInterface, part: 'base' | 'track', text: string | undefined): Promise<void> {
  const id = await instanceId($)
  const parts = { ...(statusParts.get(id) ?? {}) }
  if (text === undefined) delete parts[part]
  else parts[part] = text
  statusParts.set(id, parts)
  const shown = [parts.base, parts.track].filter(Boolean).join('  ')
  $.ui.status(shown || undefined)
}

/** (0.6.0) This session's own record (`sess`). */
async function sessOf($: EngineInterface): Promise<MmSession> {
  const { value } = await $.state.get(SESS)
  return value && typeof value === 'object' && typeof value.prompts === 'number' ? value : { prompts: 0 }
}

async function setSess($: EngineInterface, patch: Partial<MmSession>): Promise<MmSession> {
  const next: MmSession = { ...(await sessOf($)), ...patch }
  for (const k of Object.keys(next) as Array<keyof MmSession>) if (next[k] === undefined) delete next[k]
  await $.state.set(SESS, next)
  return next
}

/**
 * (0.6.0) Whether this session tracks at all: a person's session (the terminal REPL, or the desktop app's Code tab),
 * as session.start found it. A session it has not seen start goes by the app: the desktop's Code tab is a person's.
 */
async function tracks($: EngineInterface): Promise<boolean> {
  const s = await sessOf($)
  if (typeof s.interactive === 'boolean') return s.interactive
  return (await $.env.get('CLAUDE_CODE_ENTRYPOINT')) === 'claude-desktop'
}

/** (0.6.0) This thread's key in `mm.current`: the app's thread id in the desktop app (asked once), `cli:<session id>` elsewhere; '' while it is not known. */
async function threadKey($: EngineInterface): Promise<string> {
  if ((await $.env.get('CLAUDE_CODE_ENTRYPOINT')) === 'claude-desktop') return selfId($)
  const id = await instanceId($)
  return SESSION_ID.test(id) ? `cli:${id}` : ''
}

/** (0.6.0) `threadKey` with no app call: '' in the desktop app while the timer has not learnt the thread's id. */
async function knownKey($: EngineInterface): Promise<string> {
  if ((await $.env.get('CLAUDE_CODE_ENTRYPOINT')) === 'claude-desktop') return knownSelf($)
  const id = await instanceId($)
  return SESSION_ID.test(id) ? `cli:${id}` : ''
}

async function currents($: EngineInterface): Promise<Record<string, Current>> {
  const v = await storeGet<Record<string, Current>>($, 'mm.current', {})
  return v && typeof v === 'object' && !Array.isArray(v) ? v : {}
}

/** (0.7.64) The client markers on record, as `replacedBy` reads them: which client each thread's marker named, and when. */
type MarkerRecords = { marked: Readonly<Record<string, string>>; markedAt: Readonly<Record<string, number>> }

async function markerRecordsOf($: EngineInterface): Promise<MarkerRecords> {
  const marked = await storeGet<Record<string, string>>($, 'mm.marked', {})
  const markedAt = await storeGet<Record<string, number>>($, 'mm.markedAt', {})
  return { marked: marked && typeof marked === 'object' ? marked : {}, markedAt: markedAt && typeof markedAt === 'object' ? markedAt : {} }
}

/**
 * (0.7.64) A thread's current project that the client's newer thread has replaced: its record names the client, the record
 * is the bridge's own word (the feed, its marker, a skill load, a link it lost), and `replacedBy` says the client's linked
 * thread is a newer bridge thread of the client. The client and that thread, else undefined. ⛔ The person's own word
 * stands, and is never read as replaced: a band press (`press`) or their /mm link (`link`, which makes the thread the
 * linked one again in any case).
 */
function replacedIn(all: Readonly<Record<string, Current>>, links: Readonly<Record<string, string>>, key: string, marks: MarkerRecords): { pid: string; by: string } | undefined {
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
function currentIn(all: Readonly<Record<string, Current>>, links: Readonly<Record<string, string>>, key: string, marks?: MarkerRecords): Current | undefined {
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
function replaceCouldApply(all: Readonly<Record<string, Current>>, links: Readonly<Record<string, string>>, key: string): boolean {
  const c = Object.hasOwn(all, key) ? all[key] : undefined
  return Boolean(c && typeof c === 'object' && isUuid(c.pid) && c.how !== 'press' && c.how !== 'link' && Object.hasOwn(links, c.pid) && links[c.pid] !== key)
}

/** (0.7.64) `replacedIn`, reading the marker records only when it could find the thread replaced (`replaceCouldApply`). */
async function replacedChecked($: EngineInterface, all: Readonly<Record<string, Current>>, links: Readonly<Record<string, string>>, key: string): Promise<{ pid: string; by: string } | undefined> {
  return replaceCouldApply(all, links, key) ? replacedIn(all, links, key, await markerRecordsOf($)) : undefined
}

async function currentFor($: EngineInterface, key: string): Promise<Current | undefined> {
  if (!key) return undefined
  const all = await currents($)
  const links = await storeGet<Record<string, string>>($, 'mm.links', {})
  return currentIn(all, links, key, replaceCouldApply(all, links, key) ? await markerRecordsOf($) : undefined)
}

async function skillStore($: EngineInterface): Promise<SkillStore> {
  const v = await storeGet<SkillStore>($, 'mm.skills', {})
  return v && typeof v === 'object' && !Array.isArray(v) ? v : {}
}

async function skillList($: EngineInterface): Promise<SkillEntry[]> {
  const s = await skillStore($)
  return Array.isArray(s.skills) ? s.skills.filter(x => x && typeof x.skill_key === 'string' && SKILL_KEY.test(x.skill_key) && isUuid(x.project_id)) : []
}

/** (0.6.0) The skill the time tracker knows without OW's map: Massmarket's internal ops, whose project id the bridge has. */
const KNOWN_SKILLS: Readonly<Record<string, Omit<SkillEntry, 'skill_key'>>> = {
  'massmarket-internal-ops': { project_id: INTERNAL_OPS, name: INTERNAL_NAME, kind: 'internal_ops' },
}

const authHeaders = async ($: EngineInterface): Promise<Record<string, string>> => ({ Authorization: `Bearer ${await token($)}`, ...CLIENT_HEADER })

/** (0.7.23) What the bridge keeps of the pin reports it sent (`mm.pinReport`): the last one's hash and when, and how long OW said it has no such route. */
type PinReportSent = { hash?: string; at?: number; missingUntil?: number }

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
    // ⛔ (0.7.59) an OW from before `refused` answers 400 for it: the same report once more, each `refused` read as `unknown`
    // (`pinReportForOlderOw`), so the rest of the report still reaches the team. Its hash stays the report's own.
    const older = status === 400 ? pinReportForOlderOw(report) : null
    if (older) {
      const again = await post(older)
      if (!again.ok) return
      status = again.value.status
    }
    if (status === 404 || status === 405) {
      await $.store.set('mm.pinReport', { ...(was.hash ? { hash: was.hash, at: was.at } : {}), missingUntil: now + PIN_REPORT_MISSING_MS } satisfies PinReportSent)
      return
    }
    if (status < 200 || status >= 300) return
    await $.store.set('mm.pinReport', { hash, at: now } satisfies PinReportSent)
  } catch {
    // the next sync tries again; nothing of the report is kept or noted
  }
}

/**
 * (0.7.76) What the bridge keeps of OW's drafts pulse (`mm.pulse`): when it was last asked, the last key OW gave and when (`okAt`),
 * the key the last sync it set off was for (`synced`), and, while OW has no such route, until when not to ask.
 */
type PulseKept = { asked?: number; key?: string; okAt?: number; synced?: string; missingUntil?: number }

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

/** (0.7.76) When this process last saw a pulse answered (`mm.pulse.okAt`, as `pulsePass` or `knowsBuilding` had it): 0, none. */
let pulseSeenAt = 0

/** (0.7.34) What the bridge keeps of Team now (`mm.team`): the last good read, when it was asked, and, while OW has no such route, until when not to ask. */
type TeamKept = { asked?: number; got?: number; team?: TeamNow; seen?: TeamSeen; missingUntil?: number }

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

/** (0.7.85) What the bridge keeps of today's numbers (`mm.stats`): the last good read, when it was asked, and, while OW has no such route, until when not to ask. */
type StatsKept = { asked?: number; got?: number; stats?: DayStats; missingUntil?: number }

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

/**
 * (0.7.103) What the bridge keeps of OW's usage portions (`mm.usage`), for every thread on this computer: when a read was last
 * asked, when the last one ended (`at`) and what it said (`portions`, absent when it failed); while a request is still
 * unanswered, when it was sent (`flight`); and when a thread last wanted a read (`want`: its pane opened, or it is open and the
 * last read is 10 minutes old). A want newer than the last ask is still to be read.
 */
type UsageKept = { asked?: number; at?: number; portions?: UsagePortions; plans?: MmPlans; flight?: number; want?: number }

/** (0.7.103) A usage read is running in this process (the store's `flight` covers the other processes). */
let usageBusy = false

/** (0.7.103) How long ago the last read was asked: Infinity with none, or one ahead of the clock. */
const usageSince = (kept: UsageKept, now: number): number => {
  const since = now - (Number(kept.asked) || 0)
  return Number(kept.asked) > 0 && since >= 0 ? since : Infinity
}
/** (0.7.103) A want no read has answered yet (a last ask ahead of the clock answers none). */
const usageWantPending = (kept: UsageKept, now: number): boolean => {
  const asked = Number(kept.asked) || 0
  return Number(kept.want) > 0 && (Number(kept.want) > asked || asked > now)
}

/**
 * (0.7.103) A thread wants the usage portions read again: its pane opened ('open', unless a read was asked in the last
 * USAGE_OPEN_GAP_MS), or it is open and the last read was asked USAGE_EVERY_MS ago ('tick'). Written once: a want already
 * pending is left as it is. Then this thread's band is drawn from the store. The thread that holds the sync reads it
 * (`usagePass`): a press, and a thread that does not sync, never fetch anything for it. ⛔ Never throws.
 */
async function usageWanted($: EngineInterface, why: 'open' | 'tick'): Promise<void> {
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

/** (0.7.110) The usage alerter's record of the owner's Claude accounts: on the owner's Mac only. */
const ALERTER_STATE = '.claude-usage-alerter/state.json'
/** (0.7.110) The last Fable figure the app's usage card showed for each account, kept across profile switches. */
const PLAN_FABLE = '.claude/mm-hooks/state/plan-fable.json'
/** (0.7.110) How long the app's usage card is waited for: past it, the strip is drawn from the alerter alone. */
const PLAN_CARD_WAIT_MS = 5_000

/**
 * (0.7.110, Rob 2026-12-04: "We add something in the bridge at the top on the side panel that also shows me how much of my 4
 * plans I have left, when each one resets ... I don't know if we can also show Fable usage percentage.") The owner's plans strip
 * (plans.ts): the usage alerter's record of each account, the app's own usage card for the account it is signed in to (its
 * Fable window included), and Fable as last seen on the others, which this pass keeps up to date on disk. Null with no alerter
 * record (every teammate's computer). ⛔ Never throws; reads only, apart from the owner's own Fable record.
 */
async function plansRead($: EngineInterface): Promise<MmPlans | null> {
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
 * (0.7.53) What the bridge keeps of Working manually in browser (`mm.browser`): the last good read, when it was asked, while OW has
 * no such route until when not to ask, and the questions answered on this computer (by id, when) until OW's reads agree.
 */
type BrowserKept = { asked?: number; got?: number; read?: BrowserRead; missingUntil?: number; answered?: Record<string, number> }

/** (0.7.53) The answers on record still worth leaving out: the last BROWSER_ANSWERED_MS, at most BROWSER_ANSWERED_MAX, newest kept. */
function answeredKept(answered: unknown, now: number): Record<string, number> {
  const all = answered && typeof answered === 'object' && !Array.isArray(answered) ? (answered as Record<string, unknown>) : {}
  const kept = Object.entries(all)
    .filter((e): e is [string, number] => isUuid(e[0]) && typeof e[1] === 'number' && now - e[1] < BROWSER_ANSWERED_MS)
    .sort((a, b) => b[1] - a[1])
    .slice(0, BROWSER_ANSWERED_MAX)
  return Object.fromEntries(kept)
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

/** (0.7.53) On a question whose answer got no answer back, or failed on the way. */
const BROWSER_NO_ANSWER = "Couldn't save: no answer. Try again in a minute."

/** (0.7.53) The questions whose answer is on its way from this process: a second press on one does nothing. */
const answering = new Set<string>()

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

/** (0.6.0) Whether a project counts as a client here: a client by the skill map (or not in it), never one of Massmarket's own projects. */
const isClientProject = (pid: string, skills: readonly SkillEntry[]): boolean => kindOf(pid, skills) === 'client' && !INTERNAL_PROJECTS.has(pid)

/**
 * (0.6.0) A source's word on a thread's current project, over a fresh copy: the latest word wins (`mergeCurrent`). A
 * task the thread declared before it had a project goes with the first one it gets.
 */
async function setCurrent($: EngineInterface, key: string, next: { pid: string; how: How; at: number; task?: string }): Promise<Current | null> {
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
  if (await $.store.get('mm.paused')) return 'none'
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
async function currentPass(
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

async function timeMeta($: EngineInterface): Promise<TimeMeta> {
  const v = await storeGet<TimeMeta>($, 'mm.timeMeta', {})
  return v && typeof v === 'object' && !Array.isArray(v) ? v : {}
}

async function timeRecords($: EngineInterface): Promise<Record<string, TimeRecord>> {
  const v = await storeGet<Record<string, TimeRecord>>($, 'mm.time', {})
  return v && typeof v === 'object' && !Array.isArray(v) ? v : {}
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

/** (0.6.0) Which Claude Code sessions are this thread's: its own, and the sessions paired with its app thread. And which other thread on this computer a session runs in. */
async function sessionsOf($: EngineInterface, key: string): Promise<{ mine: (sid: string) => boolean; openable: (sid: string) => string | undefined }> {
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
async function projectName($: EngineInterface, pid: string, kind: ProjectKind, skills: readonly SkillEntry[]): Promise<string> {
  if (kind !== 'client') return displayName(kind, '')
  const listed = listedIn(await storeGet<Last | null>($, 'mm.last', null)).find(i => i.projectId === pid)
  if (listed && cleanName(listed.client)) return cleanName(listed.client)
  const skill = skills.find(s => s.project_id === pid && s.name)
  if (skill) return cleanName(clientName(skill.name))
  const timed = (await timeRecords($))[pid]?.p?.name
  if (timed) return cleanName(clientName(timed))
  return nameOfStored($, pid)
}

/**
 * (0.6.0) A client's primary thread's name, as given (each caller makes it safe for where it goes: `shownText` for the
 * pane, `titleForClaude` for a sentence to Claude): as the last sync's recommendation named it, else as the app
 * answers for it (asked once per thread when `ask`), else ''.
 */
async function primaryTitleOf($: EngineInterface, pid: string, holder: string, ask: boolean): Promise<string> {
  const target = storedRec(await storeGet<Last | null>($, 'mm.last', null), pid)?.target
  if (target && target.sid === holder && target.title.trim()) return target.title
  const known = primaryTitles.get(holder)
  if (known !== undefined || !ask || !THREAD_ID.test(holder)) return known ?? ''
  const found = await lookup($, holder)
  const title = typeof found === 'object' ? (found.title ?? '') : ''
  primaryTitles.set(holder, title)
  return title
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

/** (0.6.0) The pane's title: the thread's current project by name, else `Needs you`. */
async function paneTitle($: EngineInterface): Promise<string> {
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

/** (0.7.0) The most project and task labels a session remembers for the line band and the note. */
const LINE_KEYS_MAX = 30
/** (0.7.0) The labels whose note this process added, by session: two draws at once add it once. */
const notedLines = new Set<string>()

/**
 * (0.7.0) The line band a thread shows, worked out from what is stored: shown while OW says its work matches no line,
 * once per project and task label until the person answers or presses Not now. The first time, Claude gets the one
 * note asking the person (`askNote`).
 */
async function lineAsk(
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
    await lineAnswered($, ask.key)
    await drawTrack($, 'set')
  } catch {
    // nothing to tell: the band stays as it was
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

/** (0.7.0) OW's own words in an answer that refused (`message`, else `error`), one line. */
function owSaid(text: string): string {
  try {
    const body = JSON.parse(text) as { message?: unknown; error?: unknown } | null
    const said = typeof body?.message === 'string' ? body.message : typeof body?.error === 'string' ? body.error : ''
    return short(said, 200)
  } catch {
    return ''
  }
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
    const body = JSON.stringify({
      project_id: ctx.pid, title: args.title, why: args.why,
      ...(args.estimate !== undefined ? { estimate_hours: args.estimate } : {}),
      ...(args.urgent ? { urgent: true } : {}),
      ...(SESSION_ID.test(sid) ? { session_id: sid } : {}),
    })
    const asked = await within($, $.http.fetch(`${EXT}/scope-proposal`, { method: 'POST', headers: { ...(await authHeaders($)), 'Content-Type': 'application/json' }, body }))
    if (!asked.ok) return `Couldn't propose new scope for ${ctx.client}: the Onboarding Wizard did not answer.`
    const r = asked.value
    if (r.status !== 200 && r.status !== 201) return `Couldn't propose new scope for ${ctx.client}: ${refusalText(r)}.`
    const got = JSON.parse(r.text) as { ok?: unknown; ticket_id?: unknown; ticket_id8?: unknown; title?: unknown; existing?: unknown; mode?: unknown; settle?: unknown; reason?: unknown; estimate_hours?: unknown } | null
    const id8 = typeof got?.ticket_id8 === 'string' && TICKET8.test(got.ticket_id8) ? got.ticket_id8.toLowerCase() : isUuid(got?.ticket_id) ? got.ticket_id.slice(0, 8).toLowerCase() : ''
    if (!got || got.ok === false || !id8) return `Couldn't propose new scope for ${ctx.client}: the Onboarding Wizard's answer had no ticket.`
    const title = typeof got.title === 'string' && forClaude(got.title) ? got.title : args.title
    await afterLineAnswer($, ctx.pid, ctx.task, true)
    const windows = await onWindows($)
    const mode = modeOf(got.mode)
    // an OW that does not settle new scope yet: 0.7.0's answer
    if (!mode) return proposedText({ title, client: ctx.client, id8, existing: got.existing === true, windows })
    const owEstimate = typeof got.estimate_hours === 'number' && Number.isFinite(got.estimate_hours) && got.estimate_hours > 0 ? got.estimate_hours : undefined
    return recordedText({
      title, client: ctx.client, id8, existing: got.existing === true, windows, mode, settle: settleOf(got.settle), reason: reasonOf(got.reason),
      estimate: owEstimate ?? args.estimate, limit: ctx.p?.small_limit_hours,
    })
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
 * before. ⛔ Only a client's linked thread here may say it: in any other thread nothing is stored (ANSWER_CLIENTS_ONLY), as the
 * bridge pins client threads only. ⛔ Stored on this computer alone (`mm.waiting`): the question and its kind are never sent.
 */
async function answerCommand($: EngineInterface, arg: string): Promise<string> {
  // (0.7.70) a thread that waits on a scheduled run, not on the person. (0.7.115) The Queued state: `queued`, or the older `scheduled`
  if (/^(?:queued|scheduled)\b/i.test(arg.trim())) return runWaitCommand($, arg)
  const asked = answerArgs(arg)
  if (typeof asked === 'string') return asked
  const me = await selfId($)
  if ('clear' in asked) {
    if (me) {
      // (0.7.70) both: what it said it waits on, a question or a run
      const had = await dropDeclared($, me)
      const hadRun = await dropRunWait($, me)
      if (had || hadRun) await askSync($).catch(() => {})
    }
    return ANSWER_CLEARED
  }
  if (!me || !THREAD_ID.test(me)) return ANSWER_CLIENTS_ONLY
  const pid = ownerOf(me, await storeGet<Record<string, string>>($, 'mm.links', {}))
  if (!pid || !isUuid(pid) || INTERNAL_PROJECTS.has(pid)) return ANSWER_CLIENTS_ONLY
  // (an internal project the last sync flagged, or the pin record says is one: the bridge never pins such a thread for this)
  const last = await storeGet<Last | null>($, 'mm.last', null)
  if (listedIn(last).some(i => i && i.projectId === pid && i.internal === true) || (await storeGet<Record<string, Pin>>($, 'mm.pins', {}))[me]?.internal === true) return ANSWER_CLIENTS_ONLY
  const at = await $.clock.now()
  await patchStore<Record<string, Declared>>($, 'mm.waiting', {}, fresh => {
    fresh[me] = { type: asked.type, ask: asked.ask, at }
    capped(fresh)
  })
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
  await dropDeclared($, me)
  // (the pin comes off at the sync this asks for, within the minute)
  await askSync($).catch(() => {})
  return pid ? runWaitNoted(wait) : runWaitNotedUnlinked(wait)
}

/** (0.7.70) A thread's scheduled wait, taken away (`waiting clear`, a question declared after it, an unlink): whether there was one. */
async function dropRunWait($: EngineInterface, sid: string): Promise<boolean> {
  let had = false
  await patchStore<Record<string, unknown>>($, 'mm.runwait', {}, fresh => {
    if (!Object.hasOwn(fresh, sid)) return false
    delete fresh[sid]
    had = true
  })
  return had
}

/** (0.7.70) The most ticket reads one pass makes for the scheduled waits' reports. */
const RUN_READS_MAX = 6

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

/** (0.7.68) What a thread declared it waits on, taken away (`waiting clear`, an unlink): whether there was one. Its own entry only. */
async function dropDeclared($: EngineInterface, sid: string): Promise<boolean> {
  let had = false
  await patchStore<Record<string, unknown>>($, 'mm.waiting', {}, fresh => {
    if (!Object.hasOwn(fresh, sid)) return false
    delete fresh[sid]
    had = true
  })
  return had
}

/**
 * ⛔ (0.7.68) The person's own prompt in this thread (`PERSON_ORIGINS`), at or after its declaration: they answered, so the
 * declaration goes, and the sync it asks for takes the bridge's pin off when the feed does not pin the thread. Nothing is read
 * from the prompt. A bridge update, another session's message or a schedule never answers it.
 */
async function answeredHere($: EngineInterface): Promise<void> {
  const held = await storeGet<unknown>($, 'mm.waiting', {})
  if (!held || typeof held !== 'object' || Array.isArray(held) || !Object.keys(held).length) return
  const me = (await knownSelf($)) || (await selfId($))
  if (!me || !Object.hasOwn(held, me)) return
  const now = await $.clock.now()
  let dropped = false
  await patchStore<Record<string, Declared>>($, 'mm.waiting', {}, fresh => {
    const d = fresh[me]
    if (!d || Number(d.at) > now) return false
    delete fresh[me]
    dropped = true
  })
  if (dropped) await askSync($).catch(() => {})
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

/** (0.6.0) A note for Claude, from a press of the person's: added to the transcript, which starts no turn. */
async function noteForClaude($: EngineInterface, text: string): Promise<void> {
  await $.session.append({ message: { type: 'user', content: [{ type: 'text', text }] } })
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
 * (0.6.0) A prompt, counted for the band: the person's own (PERSON_ORIGINS), not a marker kickoff and not one the app
 * wrapped (a started thread's task, a message with the app's notes in front). The session's first prompt says whether
 * it is a SINGLE-SESSION run: a pane opened by itself before it is closed again.
 */
async function countPrompt($: EngineInterface, text: string, origin: string | undefined): Promise<void> {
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

/** (0.7.88) A bridge marker anywhere in a prompt: the bridge's own words, never the person's typing. */
const BRIDGE_MARKS = /\[mm-link\b|\[mm-bridge\]/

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
  if (await $.store.get('mm.paused')) return undefined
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

/** (0.7.44) How long after an account switch the sync's record of the profile switch (`mm.profile.since`) is the same switch. Real hours. */
const SWITCH_SAME_MS = 6 * 3_600_000

// ---------------------------------------------------------------- (0.7.100) the switch plan, made before the person types

/**
 * ⛔ (0.7.100, Rob 2026-12-02: "If there's anything we can do to speed up this routine... I have to sit here and wait") The
 * switch routine's first step is the control tower's `switch-plan.py --at <switch> --json`, then its `--triage`: about 16
 * seconds each on Rob's computer (measured 12-02), run while he waits. The bridge runs both in the background as soon as a
 * pass sees the switch (`reconcile`'s hand-over), else when the first prompt he types sees it (`awayNote`), and writes their
 * output to fixed files (`switchPlanFiles`) with a status file the routine reads first. Its record, `mm.switchPlan`: for which
 * switch (`since`, the routine's --at), started when, by which thread, in which account (`key`), and how it came out.
 */
type SwitchPlanRec = { since: number; at: number; state: 'running' | 'ready' | 'failed'; key?: string; by?: string; done?: number; plan?: boolean; triage?: boolean; why?: string }
const SWITCH_PLAN_KEY = 'mm.switchPlan'
/** (0.7.100) Each of the two runs is given this long (the routine's own run takes about 16 seconds). */
const SWITCH_PLAN_RUN_MS = 120_000

/**
 * (0.7.100) Whether the plan on record was made for this switch: the same --at, or (one switch seen twice, as `awayNote`'s
 * `sameSwitch`: the account at the first prompt, the profile at the next pass) made in the same account no more than
 * SWITCH_SAME_MS before it. A plan made in another account is never this switch's.
 */
function sameSwitchPlan(rec: Partial<SwitchPlanRec> | null | undefined, at: number, key: string | undefined): boolean {
  const since = Number(rec?.since)
  if (!rec || !Number.isFinite(since) || since <= 0) return false
  if (since === at) return true
  return key !== undefined && rec.key === key && at >= since && at - since <= SWITCH_SAME_MS
}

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

/**
 * (0.7.44) The account this session runs in, `<account>/<org>`, from the two uuids the app puts in its environment; either
 * missing: none (the switch is known by `mm.profile` alone, as before). ⛔ Kept nowhere but `mm.account`, and never logged.
 */
async function accountKey($: EngineInterface): Promise<string | undefined> {
  const account = String((await $.env.get('CLAUDE_CODE_ACCOUNT_UUID')) ?? '').trim()
  const org = String((await $.env.get('CLAUDE_CODE_ORGANIZATION_UUID')) ?? '').trim()
  return account && org ? `${account}/${org}` : undefined
}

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
  const routine = typeof profile?.from === 'string' && profile.from !== '' && since > 0 && (await sessionTools($)).start
  const now = await $.clock.now()
  // (0.7.44) the account this prompt runs in, against the one on record: a switch is claimed only by a prompt that can
  // carry its line (a thread with start_session); a thread without one leaves it for the next that has one
  const key = await accountKey($)
  let switched = false
  let acct: number | undefined
  if (key) {
    const start = (await sessionTools($)).start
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

/** (0.7.130) Where `/mm build-raise` keeps this computer's setting (`raiseSettingOf`: BUILD_RAISE_DEFAULT when none). */
const BUILD_RAISE_KEY = 'mm.buildraise'
/** (0.7.130) What a build run pinned on each client at the last pass that carried the runs: its kind, the client, its asks, since when. */
type BuildPinRecord = { kind: BuildPin['kind']; client: string; asks: string[]; at: number; plan?: true }
/** (0.7.130) A line waiting to be told in a client's thread: what it says and when the pin came off. */
type BuildTold = { text: string; at: number }
/** (0.7.130) How long a line waits for its thread to run: past it, it is dropped (the thread shows its new name anyway). */
const BUILD_TOLD_KEEP_MS = 24 * 60 * 60_000

/**
 * (0.7.130) This pass's build pins against the last pass's (`mm.buildpins`): a client pinned by a build run then and not now
 * gets its line (`buildUnpinLine`: what was done, or that the packet went) put on record for its thread (`mm.buildtold`). A
 * client still pinned for another of its runs' reasons (blocked, then delivered) gets none.
 */
async function noteBuildPins($: EngineInterface, listed: ReadonlyMap<string, QueueItem>, now: number): Promise<void> {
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
 * ⛔ (0.7.130) In a client's linked thread, the line its build pin's coming off left for it (`noteBuildPins`), once: a `system`
 * row of `session.append`, which the person sees and the model never reads (as `tellWaiting`), so it starts no turn. Told, it
 * goes from the record. The send gate reads user and assistant rows alone, so this line is never a go.
 */
async function tellBuildUnpinned($: EngineInterface): Promise<void> {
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
async function replacedNote($: EngineInterface, text: string): Promise<string | undefined> {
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

/** (0.6.0) /mm unlink: this thread has no current project any more. */
async function clearCurrent($: EngineInterface, me: string): Promise<void> {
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

/**
 * (0.6.0) /mm status's line: how many threads have a current project, on how many projects, and how many are a client's second thread.
 * (0.7.64) And how many older bridge threads a client's newer thread replaced (`replacedIn`): counted apart, never as current.
 */
async function currentLine($: EngineInterface): Promise<string> {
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
    }
    try {
      await $.command.register({
        name: 'mm',
        description: 'Massmarket: /mm (what needs you) · /mm link <client> · /mm update <client> · /mm start <client> · /mm start all · /mm restore <client> · /mm view · /mm team · /mm unlink · /mm status · /mm pause|resume · /mm rc on|off · /mm alerts on|off · /mm line <line key> · /mm propose <title> -- <why> -- <N>h · /mm bank · /mm card <package id> · /mm help',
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
  // on record for good (`noteUserPlaced`), so no bridge asks it to detach itself again. Law Office of Gilda McDowell's thread
  // was asked four times (11-11 to 12-04) and refused each time. ⛔ The tool's answer is handed back untouched and never
  // refused (the record is one store write after it came): anything going wrong here is swallowed.
  on('tool.call', { tool: 'mcp__ccd_session_mgmt__detach_session' }, async ($, e, next) => {
    const answer = await next(e)
    try {
      const r = answer as { deny?: unknown; text?: unknown; result?: unknown }
      if (!r.deny && (userPlacedRefusal(r.text) || userPlacedRefusal(r.result))) {
        const asked = (e as { session_id?: unknown }).session_id
        const sid = asked === undefined || asked === 'self' ? await selfId($) : String(asked)
        await noteUserPlaced($, [sid], await $.clock.now())
      }
    } catch {
      // the next refusal, or the transcripts' search, puts it on record
    }
    return answer
  })

  on('prompt.submit', async ($, e, next) => {
    const text = String(e.text ?? '')
    // ⛔ (0.7.121) the prompt the bridge entered to start the switch sweep (`switchPrepCard`) is not the person's: it answers no
    // declaration, links nothing, carries no switch or hand-over line, and never says the person is working in this thread
    if (text.startsWith(SWITCH_PREP_LEAD)) return next(e)
    // ⛔ (0.7.126) the prompt of a thread started from the "Prepare the switch" card: the card was pressed, so no thread sends the
    // sweep to the department thread as well (`switchPrepPressed`)
    if (text.includes(SWITCH_PREP_CARD_LEAD)) void switchPrepPressed($).catch(err => noteFailure($, 'switch prep: the press', err))
    const origin = (e.origin as { kind?: string } | undefined)?.kind
    let sentence: string | undefined
    try {
      // (0.5.3) the person going on in a client's thread while a chip to replace it waits: a claim in place
      // (before the marker is read: a kickoff never claims, and the link is as it was)
      await claimInPlace($, text, origin).catch(() => {})
      // ⛔ (0.7.68) the person's own prompt here answers what this thread said it waits on (`mm waiting`): the declaration goes
      if (origin && PERSON_ORIGINS.has(origin)) await answeredHere($).catch(() => {})
      sentence = await linkFromMarker($, text, origin)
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
    } catch {
      // a marker that cannot be acted on never holds a prompt back
    }
    // (0.7.120, H4) the person's go after a printed page, read from the thread as it stands before the go enters (at most
    // PAGE_GO_READ_MS, and only for words that can be a go); its press is posted once the go is in
    const pageGo = await pageGoBefore($, e).catch(() => null)
    // R5: a kickoff for a client another linked thread already has carries Rob's sentence, last; (0.7.11) and the first
    // prompt after a switch of Claude profiles, its one line
    const entered = await next(sentence ? { ...e, text: `${text}\n\n${sentence}` } : e)
    if (pageGo && !(entered as { drop?: unknown } | undefined)?.drop) pagePressing = pagePress($, pageGo)
    // ⛔ (0.7.101, the speed pass, 2026-12-03) Bookkeeping that changes nothing the prompt carries runs once the prompt is on its way:
    // each store read is a read of the whole store file, and noting the person's prompt was four of them, two folder files and a
    // write ahead of every prompt. In order: (0.5.4, C3) the person is working in this thread now; (0.6.0) the Tracking part, the
    // status line and the band.
    void (async () => {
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
        await turnBegan($)
        await noteTurnBegan($)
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
      text = await runCommand($, args, PERSON_ORIGINS.has(String((e.origin as { kind?: string } | undefined)?.kind)) ? 'person' : 'other')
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
        await askSync($)
        // R11: a link this thread has by itself is the person's from here on: a closing route worked in this
        // thread. ⛔ Only a route: a send by any other path (a Gmail script, an HL call) claims nothing.
        await claimUsed($)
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
    const why = row && typeof band?.why === 'string' && band.why ? <Text key="mm-why">{band.why}</Text> : null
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
    const { value: queue } = await $.state.get(QUEUE)
    const { value: notice } = await $.state.get(NOTICE)
    // (0.7.80) the row a failed Open thread offered its one press for: only while it still reads Open thread for that thread
    const openOffer = notice?.text ? notice.offer : undefined
    const offerRow =
      openOffer && queue && Array.isArray(queue.rows)
        ? queue.rows.find(r => r.projectId === openOffer.projectId && r.target === openOffer.target && rowButtons(r).includes('open'))
        : undefined
    const { value: folds } = await $.state.get(FOLDS)
    // (0.7.34) the two parts that fold: each thread's own press, else this computer's last one
    const panel = await storeGet<Panel>($, 'mm.panel', {})
    const needsOpen = folds?.needs ?? panel.needs ?? true
    const teamOpen = folds?.teamNow ?? panel.teamNow ?? false
    const { value: teamNow } = await $.state.get(TEAMNOW)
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
    // Nothing synced yet, or a value an older version of this plugin left in this session.
    const hasList = Boolean(queue && Array.isArray(queue.rows))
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
    if (!hasList && !client.text && !tracking)
      return usageBand ? (
        <Box flexDirection="column">
          {usageBand}
          <Text dimColor>{CHECKING}</Text>
        </Box>
      ) : (
        <Text dimColor>{CHECKING}</Text>
      )
    // (0.5.5) the thread drawing this pane, as the timer already learnt it: a row says "this thread" only of it
    const here = await knownSelf($)
    // (0.7.117, OW ticket 5ca6ac05) the threads whose bridge stopped, by app id: a row whose thread is one says so under it
    const stoppedBy = new Map(((await $.state.get(STOPPED)).value?.threads ?? []).map(t => [t.sid, t.title] as const))
    // (0.5.12) the Start all button, from what is stored: two or more clients that need a new thread
    const offer = hasList ? await startAllOffer($) : 0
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
    if (!you) void youPass($)
    const youShown = you && Array.isArray(you.dots) ? you.dots : []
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
          <Text dimColor>{CHECKING}</Text>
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
        {usageBand}
        {tracking?.second ? <Text dimColor>{tracking.second}</Text> : null}
        {packageFirst ? clientBox : null}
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
