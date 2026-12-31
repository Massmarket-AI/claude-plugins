export type MmMarkdown = string

/**
 * The client part of the pane, drawn above the list: a client's prepared drafts when there is a package,
 * else the messages waiting on our reply and the tasks due; under either, (0.5.28) the viewer's open internal asks
 * about the client, each with its page once read, and (0.7.3) on the Massmarket AI item the viewer's internal queue,
 * in rank order, with no due dates. `heading` is `This thread: <client>` when it
 * is the client of the thread the pane is in, and empty for another client's (shown from its row's Drafts
 * button). An empty `text` draws no client part.
 */
export type MmView = {
  text: MmMarkdown
  heading: string
  /** (0.7.33) With a pickup view: the page alone, which folds under the card (`Show the page as text`). */
  page?: MmMarkdown
  /** (0.7.33) With a pickup view: the hold banner, the open asks and the internal queue, drawn under the card and never folded with the page. */
  extra?: MmMarkdown
  /**
   * (0.7.56) Under the internal queue, the closed Older toggle: its words (`Older: 229 with no activity in 3 weeks`) and
   * the older tickets' lines it opens to. Absent when there are none, and for every other part.
   */
  older?: { heading: string; text: MmMarkdown }
}

/** One client on the Needs-you pane: what is due, what is waiting, and the one thing to do about its thread. */
export type MmRow = {
  projectId: string
  client: string
  /** The thread name the bridge would give it: what is due and when. */
  title: string
  waiting: string
  /**
   * `start`: a new thread (none yet, or the existing one is old or long). `update`: the thread exists and
   * has not been given what is waiting now. `current`: it already has it.
   */
  state: 'start' | 'update' | 'current'
  /** Why, in a few words. For `current`, the whole phrase: when the thread was updated. */
  reason: string
  /** True when the client has no thread of any kind: the row is drawn in the first group, marked. Absent on a row an older version drew. */
  fresh?: boolean
  /** The app thread the row's button acts on, as this row was drawn. A press acts on this thread or on none. */
  target?: string
  /**
   * Set on a row under `With a teammate`: who holds the client's reply drafts, and to ask them before
   * writing a second reply. Such a row is not the viewer's to act on: it carries this sentence and the
   * Drafts button, and no action. For the founder, on a package flagged for his OK that a teammate holds,
   * the sentence is followed by ` · may need your OK`.
   */
  note?: string
  /**
   * For the founder alone: true on a row under `With a teammate` whose client's package a teammate sends
   * and sees through (0.5.1). Like a row with a `note`, it has the Drafts button and no action, sentence or not.
   */
  theirs?: boolean
  /**
   * (0.5.2, R8) What the server's check of our reply to the client found still open: drawn under the row. A
   * row with these is named `🟡 <client> · still open after your reply`.
   */
  stillOpen?: string[]
  /** (0.5.2, R8) With `stillOpen`: true when the row's one action is Claim in this thread (its thread is under 60% of its context). */
  claim?: boolean
  /** (0.5.2, R8) The server is checking our reply to this client: the row is under `Checking your reply`, named as its thread is, with Drafts alone. */
  checking?: true
  /**
   * (0.7.5, the panel redesign) The row's second line: what is waiting that its first line (`title`) does not already
   * say, such as `2 drafts not sent`. Absent when there is nothing to add: the row is one line.
   */
  extra?: string
  /**
   * (0.7.10) The client's own thread, archived and not brought back by itself: the row's action is Restore thread, which
   * asks the app to unarchive this thread, never Start.
   */
  archived?: string
  /**
   * (0.7.11) A client with no message in the last six weeks, nothing of theirs waiting and nothing due for the viewer: the
   * row stays, with no Start (Drafts alone), and no thread is started for it.
   */
  dormant?: true
  /** (0.7.34) On a row of `Needs you now` that should be pinned: whether its thread is, and why not, as the pin report says. */
  pin?: { pinned: boolean; why?: string }
  /**
   * (0.7.177) The client has a thread on the person's own server. `here`: it is this client's thread, on this Claude profile, so
   * the row's action is Open thread (`link`, its address on the web) or, with no link or a `private` one, none. `other`: it is on
   * another Claude account (`account` when its name is known), and `unchecked`: the server has not reported for an hour; both only
   * add a few words to `extra`, and the row is otherwise as it would be. Absent for a person with no server.
   */
  server?: { how: 'here' | 'other' | 'unchecked'; account?: string; link?: string; private?: true }
}

/**
 * `rows` are the clients that need the viewer now. `teammate` is a group under them, closed until the person opens
 * it: clients whose drafts a teammate holds. It is not pinned or counted in the header. ((0.7.12) Until 0.7.12 an
 * `older` group held clients whose only items were due before the list's floor; nothing due before the cut is
 * considered now, and a pane stored with one draws no such group.)
 */
export type MmQueue = {
  header: string
  rows: MmRow[]
  note: string
  teammate?: MmRow[]
  /** (0.5.2, R8) Clients whose reply the server is checking: a closed group `Checking your reply (n)`, never pinned or counted. */
  checking?: MmRow[]
  /**
   * One line under the header when the refresh after a press failed: the list shown is the one last loaded.
   * Gone with the next list drawn from a sync that worked. `warnedAt` is when it failed.
   */
  warning?: string
  warnedAt?: number
  /** (0.5.4) The sync the list was drawn from: a thread drawn from an older one than the store holds draws it again. */
  syncedAt?: number
  /**
   * (New people, OW ticket 549944b0) For the founder and a PM: people who wrote to us and whom no project matched,
   * newest first, drawn above the list under `New people (n)`. Absent when there are none (or the feed has none).
   */
  people?: MmPerson[]
  /** (New people) The projects Route to project offers, by name. */
  routeTo?: MmProject[]
  /**
   * (0.7.5) The viewer's own clients listed by undated tickets alone: a closed group `No due date (n)` in the line of
   * groups under the list. Never pinned or counted in the header.
   */
  undated?: MmRow[]
  /** (0.7.5) The viewer's internal queue, drawn under the list as `Your build queue · N`. Absent for a viewer with none. */
  build?: MmBuild
  /**
   * (0.7.73) The You section's client rows: the list's clients, each with what is needed from the person, by when, why and its pin, late
   * first and then by deadline (hooks/you.ts). It replaces the Needs you now dropdown. Absent on a list an older version stored.
   */
  you?: MmYouRow[]
  /**
   * (0.7.81) One line under Needs you: the person's dated clients that do not pin yet (due later, or waiting on a scheduled run),
   * soonest first (hooks/you.ts `comingUpText`). Absent when there are none.
   */
  comingUp?: string
  /**
   * (0.7.184) Where the person's new client threads open, for the line at the bottom of Needs you and its button (hooks/work-on.ts
   * `openOnShown`). Absent: nothing to say, or a thread on a server.
   */
  openOn?: 'server' | 'computer'
    /**
   * (0.7.21, for the founder) Team · late: his teammates' late internal tickets, by person, then client, each ticket one
   * line. A closed group `Team · late (n)` at the end of the line of groups under the list, drawn below the others once
   * opened. Never pinned, and never counted in the header: the status line says `· n late with the team`. Absent: none.
   */
  team?: MmTeam[]
}

/**
 * (0.7.21) One teammate in Team · late: their name, how many of their tickets are late, and those tickets by client, each
 * worded as one line (`Send the onboarding form · late since Mon 3 PM · no ETA given`). Every text is drawn as given; none
 * goes to Claude.
 */
export type MmTeam = { by: string; count: number; behind?: number; clients: Array<{ client: string; lines: string[] }> }

/**
 * (0.7.5, the panel redesign) `Your build queue · N` under the list: how many tickets the viewer's internal queue holds,
 * the top few in rank order (one line each), and the internal-ops row, whose linked thread the part's button opens.
 * ((0.7.5 to 0.7.20 also the founder's teammates' late internal tickets, `late`: Team · late's alone since 0.7.21.)
 */
export type MmBuild = { total: number; top: string[]; row: MmRow }

/**
 * (New people) One person under `New people`: who, what they wrote about, when, what to check first, what we
 * already know of them, and the link to where they wrote. Every text is drawn as given; none goes to Claude.
 */
export type MmPerson = {
  /** OW's alert id (a uuid): what a press sends back. */
  id: string
  /** Who it is, as the notice after a press names them. */
  name: string
  /** `Aaron Gonzalez · Blue North Interiors`, and ` · via HighLevel Directory` for a Directory lead. */
  title: string
  /**
   * `Subject: RFP for the Plano office`, or `(no subject)`. (0.7.116) On a HighLevel sub-account row (`inbound`) what they said,
   * by channel: `Text from +1 617-555-0142: “...”`, `Call from +1 617-555-0142, 42 s: “...”`, or the subject then `: “...”`.
   */
  subject: string
  /** `Received Fri Oct 16, 9:12 AM ET · 4 business days waiting`. */
  when: string
  /** The warnings, in words (`blank body`, `Bcc'd`, ...): drawn as small labels. */
  warnings: string[]
  /** `We know them: 1 recorded call (Feb 2026) · HighLevel contact`, or '' when the feed gives no summary. */
  known: string
  /** The Gmail or Directory link (https only), or ''. */
  link: string
  /**
   * A HighLevel Directory lead (`source` `hl_directory`): it has no email to route or start a project from, so OW
   * refuses `route` and `bootstrap` for it. Its row offers Mark handled (`handled`) and Not client mail only. Absent on
   * any other row.
   */
  directory?: true
  /**
   * (0.7.116) Someone who wrote to, texted or called our HighLevel sub-account (`source` `hl_inbound`): the row offers Mark
   * handled (`handled`, as a Directory lead's does) besides what its email allows. Absent on any other row.
   */
  inbound?: true
  /**
   * (0.7.116) A row (not a Directory lead's) whose feed row gives no email: OW answers 409 to `route` and `bootstrap` for it,
   * so it offers neither Route to project nor Start project. Absent on a row with an email, and on a Directory lead's.
   */
  noEmail?: true
  /**
   * (0.7.66) OW's guess at the project they wrote about (the feed's `project_guess`), one cleaned line: the picker
   * pre-picks the one route project it matches, and draws it as text. ⛔ Read from a stranger's email: never handed to
   * Claude. Absent when OW gives none, and on a Directory lead's row.
   */
  guess?: string
  /**
   * (0.7.66) OW's own pick of the project (the feed's `suggested_project`): its id and why, one cleaned line ('' when OW
   * gives no reason). The picker opens with it picked when it is a route project, before the guess. Absent when OW gives
   * none, and on a Directory lead's row.
   */
  suggested?: { projectId: string; reason: string }
  /**
   * ⛔ (0.7.131, OW #1191) An email OW held because it reads like instructions to an AI (the `planted_instruction` warning). The
   * row is the sender's address and the label alone: no subject, no name, no company, no excerpt, no guess, and nothing of it
   * goes to Claude. Route to project and Start project come only after the person presses I read it (`MmPeople.read`), and
   * then send `planted_read: true`. Absent on any other row.
   */
  planted?: true
}

/**
 * (New people) A project Route to project can send someone to. (0.7.66) `client` and `aliases`: the client's name and
 * the other names the project goes by, as the feed's `route_projects` gives them, for the picker's search; absent when
 * the feed gives none.
 */
export type MmProject = { projectId: string; name: string; client?: string; aliases?: string[] }

/**
 * (New people) What this thread's pane shows of the person's own presses on `New people`: whose project picker is
 * open, which of its pages it shows and what is picked in it, which rows have a press in flight (since when), and what OW answered a press that
 * did not go through, by alert id.
 */
export type MmPeople = {
  open?: string
  pick?: string
  page?: number
  /** (0.7.66) What is typed in the open picker's search field: the projects it lists are the ones it finds (`routeSearch`). */
  query?: string
  busy?: Record<string, number>
  errors?: Record<string, string>
  /** (0.7.131) The held rows (`planted`) the person said, in this thread, they opened and read themselves: since when, by alert id. */
  read?: Record<string, number>
}

/** Which of the groups under the list the person has opened. ((0.7.12) No `older`: that group is gone.) */
export type MmFolds = {
  teammate?: boolean
  checking?: boolean
  /** (0.7.5) `New people` is closed until opened, as the other groups are. */
  people?: boolean
  /** (0.7.5) `No due date`. */
  undated?: boolean
  /** (0.7.21) `Team · late`. */
  team?: boolean
  /** (0.7.34) `Needs you now` and `Team now`, this thread's press. Absent: this computer's last one (`mm.panel`). */
  needs?: boolean
  teamNow?: boolean
  /** (0.7.158) `System health`. */
  health?: boolean
  /** (0.7.169) The dashboard's parts open in this thread, by key. Absent: this computer's last ones (`mm.panel`). */
  hq?: string[]
  /** (0.7.5) The Tracking part, closed to its one line until opened; `more`: its further numbers. */
  track?: boolean
  more?: boolean
  /** (0.7.5) The tasks of the time list opened to their threads, by key (`MmTrackLine.toggle`). */
  tasks?: string[]
  /** (0.7.77) The You rows whose Details are open in this thread, by project: at most 20. */
  you?: string[]
  /** (0.7.53) The end-of-day list of browser stretches with no client yet, closed until opened. */
  confirm?: boolean
  /**
   * (0.7.56) The internal queue's `Older` toggle, closed until opened. Its own key: a pane before 0.7.12 stored `older` for
   * a group that is gone, and that must not open this one.
   */
  queueOlder?: boolean
  /** (0.7.85) The person's own stats line under the You section's dots, opened to what it counts. */
  stats?: boolean
}

/**
 * (0.7.53, Rob approved 2026-11-11) "Working manually in browser": a person's active browser minutes on a client in the last 15 minutes,
 * as OW's `GET /api/ext/browser-now` answers them (the latest page's site and title). `noThread`: no Claude Code thread of that person
 * declared to that client in those minutes. `member`: the person's first name, in the founder's view only; `me`: the viewer's own line.
 */
export type MmBrowserLine = { projectId: string; client: string; site: string; title: string; lastAt: number; minutes: number; noThread: boolean; member: string | null; me: boolean }
/** (0.7.53) A choice on a "needs a client" question: a likely client. */
export type MmBrowserChoice = { projectId: string; client: string }
/** (0.7.53) A stretch of browser minutes with no client: the open question, or one on the end-of-day list. */
export type MmBrowserAsk = { id: string; from: number; to: number; minutes: number; site: string; title: string; choices: MmBrowserChoice[] }
/**
 * (0.7.53) The pane's browser part, from the store (`drawBrowser`): OW's last read with the answered questions left out, when it was
 * read, and this thread's presses (`busy` by question, what OW refused in `errors`).
 */
export type MmBrowser = {
  got?: number
  founder?: boolean
  lines?: MmBrowserLine[]
  question?: MmBrowserAsk | null
  confirm?: MmBrowserAsk[]
  busy?: Record<string, boolean>
  errors?: Record<string, string>
}

/** (0.7.34) One row of a person's pins on `Team now`, as the daily photo has it. */
/** (0.7.60) `internal`: the row's clock is one of the person's own (OW never draws it red or late); absent: a client's. */
export type MmTeamItem = { client: string; kind: string; tone: 'red' | 'yellow' | 'green'; dueAt: number | null; pinned: boolean; whyNot: string | null; internal?: true }
/** (0.7.34) One of a person's threads with a tracked row in the last 30 minutes. A thread with no client said has none, and no task. */
export type MmTeamThread = { client: string | null; working: boolean; auto: boolean; since: number | null; capped: boolean; lastAt: number; task: string | null }
/** (0.7.34) A task assigned to a person in the last day. `from`: who this bridge last saw it with. */
export type MmTeamTask = { ref: string; client: string; title: string | null; at: number; from?: string }
/** (0.7.34) One person on `Team now`. */
/**
 * (0.7.148) One of a person's devices on `Team now` (OW's team-now `devices`, brief-per-device §3c, checked): its label, state, whether
 * it is the person's current one, when OW last had its setup report, its bridge and tracker versions, its pins, its problems' words
 * and (0.7.148, the resource feed's OW-4 addition) its last reading (`room`), each null when OW sent none.
 */
export type MmTeamDevice = {
  label: string
  state: 'in_use' | 'quiet' | 'idle'
  current: boolean
  lastSeenAt: number | null
  bridge: string | null
  hook: string | null
  pins: { pinned: number; should: number } | null
  problems: string[]
  room: { load5: number | null; cores: number | null; memFree: number | null; diskFree: number | null } | null
}
export type MmTeamPerson = { name: string; me: boolean; reportedAt: number | null; items: MmTeamItem[]; extra: Array<string | null>; seen: boolean; running: MmTeamThread[]; assigned: MmTeamTask[]; devices?: MmTeamDevice[] }
/** (0.7.34) OW's last read of the team, checked (`teamFrom`). */
export type MmTeamRead = { at: number; partial: string[]; people: MmTeamPerson[] }
/** (0.7.34) The pane's `Team now`: OW's last read; `missing` while OW has no such route. */
export type MmTeamNow = { team?: MmTeamRead; got?: number; missing?: boolean }

/** (0.7.169) One row of the dashboard in the pane, as OW's `GET /api/ext/hq` words it (checked). `level`: 0 to 100, a bar. */
export type MmHqRow = { label: string; value?: string; tone?: 'ok' | 'warn' | 'down' | 'off'; level?: number; note?: string }
/** (0.7.169) One part of it: a line with its number in it, open on its rows, and the dashboard tab with the rest. */
export type MmHqPart = { key: string; title: string; tone?: MmHqRow['tone']; rows: MmHqRow[]; url?: string }
/** (0.7.169) The HQ dashboard as the pane last read it; empty while OW has no such route. `at`: when its oldest number was read. */
export type MmHq = { read?: { url: string; at?: number; parts: MmHqPart[] } }
/** (0.7.158) One line of the pane's System health, as OW's `GET /api/ext/system-health` answers it (checked). */
export type MmHealthItem = { label: string; detail: string; state: 'ok' | 'warn' | 'down' | 'unknown' }
/** (0.7.158) System health: the last read, what does not answer now, or `missing` while OW has no such route. */
export type MmHealth = { read?: MmHealthItem[]; fail?: 'database' | 'ow' | 'unreachable'; missing?: boolean }

/** (0.7.85) One person's numbers for today, as OW's `GET /api/ext/day-stats` answers them (checked): the 9 AM team image's figures. */
export type MmStatsPerson = { name: string; me: boolean; hours: number; workHours: number; parallel: number | null; tokens: number | null; sessions: number | null }
/** (0.7.85) Today's numbers: the person's own, and the team's (one a person, then the team), for everyone on the team. */
export type MmDayStats = { at: number; day: string; me: MmStatsPerson | null; team: MmStatsPerson[] | null; total: MmStatsPerson | null }
/** (0.7.85) The pane's stats, from the store (`drawStats`): OW's last read and when it was read. */
export type MmStats = { stats?: MmDayStats; got?: number }

/** (0.7.103) A lane of the usage portions, as OW's `GET /api/ext/usage-portions` names it. */
export type MmUsageLane = 'on' | 'low' | 'off'
/**
 * (0.7.103) OW's usage portions, checked (usage.ts `portionsFrom`): the person's share of the Claude API credits this month and
 * of the shared GPT plan this week, or, for a plan-only member, the team's totals. A piece OW could not read is null.
 */
export type MmUsagePortions = {
  planOnly: boolean
  credits: { lane: MmUsageLane | null; shareUsd: number | null; leftUsd: number | null; resetsOn: string | null } | null
  gpt: { lane: MmUsageLane | null; leftPctOfShare: number | null; weekResetsAt: string | null; limitReached: boolean; planUsedPct: number | null } | null
  team: { poolUsd: number | null; poolUsedUsd: number | null; gptPlanUsedPct: number | null } | null
}
/** (0.7.110) One of the owner's Claude accounts as the usage alerter last read it (plans.ts `alerterAccounts`); times in ms. */
export type MmPlanAccount = { key: string; weekPct: number | null; weekResetsAt: number | null; fivePct: number | null; fiveResetsAt: number | null; checkedAt: number | null }
/** (0.7.110) The app's own usage card (`get_usage`), checked (plans.ts `liveFrom`): the signed-in account's windows; times in ms. */
export type MmPlanLive = { weekPct: number | null; weekResetsAt: number | null; fivePct: number | null; fiveResetsAt: number | null; fablePct: number | null; fableResetsAt: number | null }
/** (0.7.110) The last Fable reading the card showed for an account, and when (ms). */
export type MmPlanFable = { pct: number; resetsAt: number | null; at: number }
/** (0.7.110) The plans strip, from the store: the alerter's accounts, the card, which account it is, and Fable as last seen. */
export type MmPlans = { accounts: MmPlanAccount[]; here: string | null; live: MmPlanLive | null; fable: Record<string, MmPlanFable> }
/**
 * (0.7.103) The pane's usage band, from the store (`drawUsage`): the last read's portions (none when it failed) and when it ended.
 * (0.7.110) And the owner's plans strip, where this computer has the usage alerter's record.
 */
export type MmUsage = { portions?: MmUsagePortions; plans?: MmPlans; at?: number }

/**
 * (0.7.80) The one press a failed Open thread offers under its line: Update for that client's row, into the thread the row
 * showed, sent even though the thread already had it. Drawn only while that row still reads Open thread for `target`.
 */
export type NoticeOffer = { projectId: string; target: string; client: string }

/** What the last button press did, shown above the list. (0.7.80) `offer`: see NoticeOffer. */
export type MmNotice = { text: string; at: number; offer?: NoticeOffer }

/**
 * The one line above the prompt: how many clients need the person, and this thread's client. An empty
 * `text` draws nothing. `drafts` is true in a thread that is a waiting client's: the line then carries a
 * second button that opens that client's pane.
 */
/**
 * `at` (0.5.4): the sync the line was worked out from. `missing` (0.5.14): how many clients need a new thread now, for
 * the band's Start missing threads button, which is always drawn (0 or absent: All threads started). (0.5.12's
 * `startAll` is no longer written or read.)
 */
/**
 * `why` (0.7.25): in a client's own thread, the one line under the band that says why the thread is pinned or why no pin
 * is needed (`threadWhy`); absent in any other thread.
 */
/**
 * (0.7.41) `waiting`: in a client's own thread, the line that says a reply package of that client waits in the side pane, drawn
 * above the band with its own Open button for as long as the last sync lists the package (Rob, 2026-11-09: "it's important that
 * the chat tells them a reply package is waiting in the side panel when there is one").
 */
/**
 * (0.7.49) `drafts` and `waiting` are set only while the person's close of the pane for the thread's client stands (`MmSession`'s
 * `closed`): anywhere else the pane opens by itself, and the band offers no way to it (Rob, 2026-11-11: "We don't need to have
 * something cluttering up that space telling us to open the side panel").
 */
/**
 * (0.7.117, OW ticket 5ca6ac05) The threads whose bridge stopped while the app still runs them (stopped.ts): each by its app id
 * and its name as the band gives it. Drawn from the store by every thread on its tick, less itself.
 */
export type MmStopped = { threads: Array<{ sid: string; title: string }> }

export type MmBand = { text: string; drafts?: boolean; at?: number; missing?: number; why?: string; waiting?: string }

/**
 * (0.6.0) One line of the pane's Tracking part. `open`: the app thread (`local_…`) a press on the line opens, on a
 * row of `Threads today` that is another thread on this computer; such a line is drawn as a button.
 */
/**
 * (0.7.5) `part`: `head` is the one line the Tracking part closes to (a press opens it), `more` is drawn only once its
 * More is opened; any other line is drawn while the part is open. `toggle`: a task with several threads, a press opens
 * it to them; `under`: a thread row of that task, drawn only while it is open.
 */
export type MmTrackLine = { text: string; dim?: boolean; bold?: boolean; open?: string; part?: 'head' | 'more'; toggle?: string; under?: string }

/**
 * (0.6.0) What this thread's pane shows of its current project: which project (`pid`, '' when none), the pane's
 * title, the Tracking part line by line, and in a second thread of a client the dim line above the client part
 * (`second`). `client`: the project's name as shown.
 */
export type MmTrack = { pid: string; client: string; title: string; lines: MmTrackLine[]; second?: string; /** (0.7.5) When its numbers are from (ms), for the pane's one `Updated` line where it has no list. */ at?: number }

/**
 * (0.6.0) This session's own record, for the pane and the band: the person's prompts so far, whether its first
 * prompt began `SINGLE-SESSION`, whether the person pressed Not client work, whether it runs for a person
 * (`interactive`) or unattended (`MM_UNATTENDED=1`), the project whose pane the person closed (`closed`; (0.7.49) until the
 * pane is opened again) and the one the pane was last opened for by itself (`opened`), the project the pane last drew
 * (`handled`), and when this session last asked OW for its project's time (`asked`).
 */
export type MmSession = {
  prompts: number
  /** Its first prompt has been seen. */
  first?: boolean
  single?: boolean
  notClient?: boolean
  interactive?: boolean
  unattended?: boolean
  closed?: string
  opened?: string
  handled?: string
  asked?: number
  /** (0.7.0) The project and task labels (`lineAskKey`) whose line band the person answered or put off (Not now). */
  lineDone?: string[]
  /** (0.7.0) The project and task labels whose one note to Claude (no line matched) was added. */
  lineNoted?: string[]
  /** (0.7.141) The scope stops whose one note to Claude was added in this session, by `stopNoteKey` (ticket and `pin_since`). */
  stopNoted?: string[]
  /**
   * (0.7.88) The handoffs whose note the person's prompt in this thread carried today, as `<New York day> <ask id>`: at
   * most one note per handoff per thread per day. Only today's are kept.
   */
  handoffTold?: string[]
  /** (0.7.162) The line that the server is for client work only is not (or no longer) owed here: it was said once, or the thread carries a client's marker. */
  serverTold?: boolean
}

/** (0.6.0) A client the band offers to track this thread to: its project, its name, and the skill that counts it. */
export type MmSuggestion = { pid: string; client: string; skill: string }

/** (0.6.0) The band's line for a thread with no current project after the person's second prompt, and what it offers. */
export type MmNudge = { show: boolean; suggest: MmSuggestion[] }

/** (0.7.0) A line of a client's quote the band offers: its key and its title. */
export type MmLineChoice = { line_key: string; title: string }

/**
 * (0.7.0) The band's line for a client's thread whose work matches no line on the quote: the project, its name as
 * shown, the project and task label it was worked out for (`key`), whether nothing matched (`unmatched`) or the work
 * looks like new scope (`maybe_new_scope`), the candidate lines (at most 3) and the hour bank, when the client has one.
 * (0.7.1) `prepaid`: whether the band offers Prepaid hours (the client has prepaid hours left; from an OW that does not
 * say, whether it has an hour bank); `alwaysAsk`: the client is set to always ask first.
 */
export type MmLineAsk = {
  show: boolean
  pid?: string
  client?: string
  key?: string
  signal?: 'unmatched' | 'maybe_new_scope'
  candidates?: MmLineChoice[]
  bank?: MmLineChoice | null
  prepaid?: boolean
  alwaysAsk?: boolean
}

/**
 * (0.7.26, the reply-package card) One run of a card paragraph, as `render_visual.py --tree` writes it: its exact text,
 * the card's classes on it, a link, and the fingerprint of a block that is one run.
 */
export type MmCardRun = {
  s: string
  c?: string
  href?: string
  fp?: string
  /** (0.7.33) A mention: the Discord id whose name `s` draws, so the check can tell who it names. */
  m?: string
}

/**
 * (0.7.26) One node of the card: a box of nodes (`k`), a paragraph of runs (`r`, with `fp` when it is a fingerprinted
 * block), a button that puts words in the prompt box (`btn`, `ask`), or the signature box (`sign`).
 */
export type MmCardNode = {
  c?: string
  k?: MmCardNode[]
  r?: MmCardRun[]
  fp?: string
  btn?: string
  ask?: string
  sign?: { label: string; signer: string }
  /** (0.7.89) On a paragraph (`r`, the labelled link): one link of what a delivery gives the client (`MmCardMedia`). */
  media?: MmCardMedia
}

/**
 * (0.7.89) One QA video, walkthrough or document a delivery check lists, as client-reply-prep's render_visual.py
 * `part_delivery_media` hands it over (Rob, 2026-11-27: "delivery packages should render like reply packages"): the poster
 * frame of a video or a document's first page (an https picture), and a Google Doc's text. Never the page's words: no check
 * of the card's words reads it. `url` is absent for a link the card never makes (the wizard's own pages).
 */
export type MmCardMedia = {
  item: 'qa_video' | 'walkthrough' | 'documentation'
  label: string
  media: 'video' | 'doc' | 'link'
  url?: string
  provider?: string
  title?: string
  length?: string
  poster?: string
  text?: string
}

/** (0.7.26) The card `render_visual.py --tree` draws for one version of a reply package. */
export type MmCardTree = {
  v: number
  package_id: string | null
  project_id: string | null
  client: string
  package_sha256: string | null
  label: string
  blocks: number
  signer: string
  can_sign: boolean
  /** (0.7.33) How many images the words that go out hold: none of them can be drawn, so the card cannot stand in for the page. */
  images?: number
  rendered_at: string
  nodes: MmCardNode[]
}

/**
 * (0.7.26) The card in this thread's pane: the package the client part shows, whether it is this thread's own client,
 * the package's hash as the last pickup read gave it (`current`: 64 hex, or the 12 of a page read locally), the card
 * drawn for it and how its drawing stands. `packageId` '' is no card.
 */
export type MmCard = {
  packageId: string
  projectId: string
  client: string
  own: boolean
  current: string | null
  tree: MmCardTree | null
  status: 'ready' | 'rendering' | 'failed' | 'none'
  error?: string
  /**
   * (0.7.33) Why this card cannot stand in for the page (`pageGap`), when it cannot: its signature box stays closed and
   * `mm card` answers not ready. Holds up to 60 characters of the page: never logged.
   */
  gap?: string
  /** (0.7.33) The hash of the page this card was last held against: what a signature is for (`standing`). None when no page was read. */
  pageSha?: string
  at: number
}

/**
 * (0.7.26) A signature given in this thread's pane: the tag signed, by whom, when, (0.7.33) the hash of the page it read, and what became of the words.
 * (0.7.41) `sent`: the go went into the thread as the person's message (`sendGo`). `filled`, `draft`, `none`: it did not, and the words went in the
 * prompt box, or could not (a draft there, a box that cannot be filled). `unsure`: the send failed in a way that may have gone in, so the box was
 * left alone. `stale`: the package changed while signing, so nothing was sent.
 */
export type MmCardSigned = { label: string; signer: string; at: number; pageSha?: string; filled?: 'sent' | 'filled' | 'draft' | 'none' | 'unsure' | 'stale' }

/** (0.7.26) What this thread did with cards: each signature given here by tag, and whether the page as text is open under the card. */
export type MmCardMarks = {
  signed: Record<string, MmCardSigned>
  pageOpen?: boolean
  /**
   * (0.7.89) The delivery document whose text is open on the card, by its link (`toggleDoc`). One at a time: a document's text
   * is up to 20,000 characters, and one drawing draws 100,000 in all.
   */
  docOpen?: string
  /** (0.7.33) A press reading the package again: which tag, and since when. */
  checking?: { label: string; at: number }
  /**
   * (0.7.33) What the last press found when it recorded nothing: the card changed, or a read or record failed. (0.7.40) Or `busy`: the
   * thread started a turn while the envelope flew, so the go was never sent and the signature was dropped.
   */
  notice?: { packageId: string; kind: 'changed' | 'retry' | 'busy' }
}

/**
 * (0.7.36) Versions of a package by tag (the hash's first 12), and when. `cardPending`: this thread's turn got `card ready` for it, or
 * printed its page, and has not ended. `cardChecked`: such a turn ended, so this thread has finished checking it. Keys of their own and
 * not fields of `MmCardMarks`: one dispatch reads the state at one moment and `mm card` runs for seconds, so a shared key would write a
 * press's marks back over what they became.
 */
export type MmCardChecked = Record<string, number>

/**
 * (0.7.40) The live `mm card` call: the main thread's own call (no `agentId`) whose answer was the last `card ready: Package <12>.`,
 * by its `tool_use_id`. That call's row in the thread draws the whole card; any earlier ready row draws one line. A later ready replaces it.
 * (0.7.48) Once the thread's own line after that call is drawn (the first reply row naming its tag), the card is drawn under that line at
 * its whole height and the call's row draws one line saying so: on the desktop a call's row scrolls inside 70% of the window.
 */
export type MmCardAsked = { packageId: string; label: string; toolUseId: string; at: number }

/**
 * (0.7.40) What the card's Changes field last said, for the tag it was submitted on: the words went into the thread (`sent`; `busy` when the
 * thread was working, so it reads them once it finishes), read like the go and were not sent (`go`), came for a tag the card has since moved
 * on from (`changed`, said under the new tag), or did not reach the thread and were put in the prompt box (`filled`), or could not be because
 * the box holds a draft (`draft`) or could not be filled (`none`). Drawn for that tag alone.
 */
export type MmCardFeedback = { label: string; said: 'sent' | 'busy' | 'go' | 'changed' | 'filled' | 'draft' | 'none' }

/** (0.7.71 to 0.7.73) The band's Ship row's state, `ship`: gone in 0.7.73 (no Ship row). A value an older version left is never read. */

/** (0.7.73) One dot of the "You" strip (hooks/health.ts): which, its level, its short count and the line a press shows. */
export type MmYouDot = { key: 'pins' | 'late' | 'replies' | 'sessions' | 'pace' | 'tier' | 'track' | 'rc'; level: 'green' | 'amber' | 'red'; short: string; says: string }
/**
 * (0.7.73) A thread that declared `mm waiting` and so waits on the person: its client's project when it is linked to one, its name, the
 * question, and the thread (`target`) a press opens. The You section shows it beside that client's row, or as a row of its own.
 * (0.7.155) `where`: the thread is not in this app, and where it is ("on another computer").
 */
export type MmYouWait = { sid: string; projectId?: string; client: string; question: string; type: string; where?: string }
/**
 * (0.7.73) The strip as this thread last worked it out, the band's one line, the dot whose line is open in the pane, and the threads that
 * wait on the person (`mm waiting`). ⛔ No `here` (this thread's client's pace for the theme's glow): Rob 2026-11-25, "i dont think i want
 * to make the gradient in the chat pane change color based on dueness of task, i think indicator beside pin on thread like we have now is
 * all we need for that". massmarket-theme 0.6.2 tints only when `here` is present, so its mesh stays plain.
 */
export type MmYou = { dots: MmYouDot[]; line: string; at: number; open?: MmYouDot['key']; waits?: MmYouWait[] }
/** (0.7.73) Where a You row's "what's needed" came from (hooks/you.ts). */
export type MmYouSource = 'open' | 'noreply' | 'draft' | 'ok' | 'package' | 'mail' | 'ask' | 'eta' | 'owner' | 'go' | 'task' | 'pace' | 'queue' | 'none' | 'waiting'
/**
 * (0.7.73) One client that needs the person, as the You section draws it (hooks/you.ts): what is needed (`ask`, from `from`), by when
 * (`when` in the pane, `short` in the band), where it stands on its clock (`late` only for a client's date), the time it is ordered by
 * (`at`, null with none), why it needs them, and its pin: pinned, needs a pin (`pinWhy`), or no pin needed yet. `target`: the thread a
 * press opens.
 */
export type MmYouRow = {
  projectId: string
  client: string
  ask: string
  from: MmYouSource
  when: string
  short: string
  clock: 'late' | 'behind' | 'soon' | 'later' | 'none'
  at: number | null
  why: string
  /** (0.7.73) On pace to finish on time: green on pace or ahead, amber behind, red late (you.ts `youPace`), and its words. */
  pace: 'green' | 'amber' | 'red'
  paceWords: string
  /** (0.7.73) The specifics under the row (you.ts `youDetails`): the client's newest message, the package, an ask, tickets, hours. Absent on a row an older build stored. */
  details?: string[]
  /** (0.7.77) What the row's Details opens, as Markdown (you.ts `youPage`). Absent on a row an older build stored. */
  page?: string
  pin: 'pinned' | 'needs_pin' | 'later'
  pinWhy?: string
  target?: string
}

/** (0.7.181) A client that needs the person now and is pinned nowhere: who, and why in a few plain words. */
export type MmNotPinnedRow = { projectId: string; client: string; why: string }
/** (0.7.181) The section at the top of the pane: those clients, most urgent first, and one line for what could not be read. */
export type MmNotPinned = { rows: MmNotPinnedRow[]; note?: string }

declare module 'claude-code' {
  interface PluginState {
    'mm-bridge': {
      view: MmView
      queue: MmQueue
      notice: MmNotice
      band: MmBand
      folds: MmFolds
      teamNow: MmTeamNow
      /** (0.7.158) System health, as the pane last read it. */
      health: MmHealth
      /** (0.7.158) When this thread next looks at it while its dropdown is closed. */
      healthAgain: number
      /** (0.7.169) The HQ dashboard, as the pane last read it, and when this thread next looks at the store for it. */
      hq: MmHq
      hqAgain: number
      /** (0.7.53) Working manually in browser: the lines, the open question and the end-of-day list. */
      browser: MmBrowser
      people: MmPeople
      track: MmTrack
      sess: MmSession
      /** (0.7.190) This session's id while it runs on a server the person is not sitting at, '' anywhere else, and when that was looked at (clicks.ts). */
      seat: { id: string; at: number }
      /** (0.7.190) Whether this server thread has a click it waits on, and when OW was last asked about it (clicks.ts). */
      clicksOut: { any: boolean; read: number }
      nudge: MmNudge
      lineAsk: MmLineAsk
      card: MmCard
      cardMarks: MmCardMarks
      cardChecked: MmCardChecked
      cardPending: MmCardChecked
      /** (0.7.36) This thread is working: a turn of the main conversation is running, or a background sub-agent outlived the last one. No box then. */
      cardBusy: boolean
      /** (0.7.36) The tag whose Check button could not put its words in the prompt box, and why: the pane says what to type. Null with none. */
      cardCheckMiss: { label: string; filled: 'draft' | 'none' } | null
      /** (0.7.40) The main thread's own `mm card` call that got the last `card ready`: its row draws the card. */
      cardAsked: MmCardAsked
      /** (0.7.40) What the card's Changes field last said, and for which tag. Null with nothing. */
      cardFeedback: MmCardFeedback | null
      /** (0.7.38) The ready reply packages this thread's pane listed last: a new one scrolls the pane to its top. */
      seenPackages: string[]
      /** (0.7.71) The band's Ship row, as this thread's folder stood when last looked at. */
      you: MmYou
      /** (0.7.85) Today's numbers: the person's line under the You section's dots, and the team's at the top of Team now. */
      stats: MmStats
      /** (0.7.103) The usage band at the very top of the pane: the person's GPT and Claude credit portions. */
      usage: MmUsage
      /** (0.7.117) The threads whose bridge stopped in a running process: one line each in the band, and under the thread's row in the pane. */
      stopped: MmStopped
      /** (0.7.181) The clients that need the person and are pinned nowhere, as the sync on record found them. */
      notPinned: MmNotPinned
    }
  }
}
