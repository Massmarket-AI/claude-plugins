// ⛔ (0.7.136, Rob 2026-12-15 ~9:40 AM ET: "some of the team members' machines can't run that many things at one time") Heavy
// runs never start on a team member's computer: build runs, plan runs and Lane-2 run on mm-hel1 (the build-on-approval design §4,
// plan prep's §5) and reach the bridge only as OW's feed (`tickets.build_runs`). This drives the bridge on a teammate's computer
// through an hour with a build run that needs them, a plan run whose scope is ready, clients with mail, a reply package, a Start
// missing threads hand-out and /mm status, and holds everything it did to that:
//   - every program it started is a light one (no Claude, no Codex, no run's or runner's script, no remote shell);
//   - every thread it asked the app to start is a card the person presses (start_session `own_initiative`); a client's new thread
//     is the person's own Start, handed to Claude as arguments (`user_asked`, on the turn the person typed) and never called here;
//   - nothing it fetched or posted starts a run: it reads the feed and reports pins, nothing more.
// Every client and run below is made up.

import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import type { Feed } from './queue'
import { ACME, BOLT, LONG, ME, NOW, SELF, feed, minutesOn, thread, tickOnce, tool, world } from './register-world.test-helper'

const MIN = 60_000
const iso = (t: number) => new Date(t).toISOString()
const BUILD = '7a000000-0000-4000-8000-0000000000b1'
const PLAN = '7b000000-0000-4000-8000-0000000000b2'

/** The feed: Acme's build run waits on a login, Bolt's plan run has its scope ready, and the usual mail, package and task. */
const runsFeed = (): Feed =>
  feed({
    tickets: {
      build_runs: [
        {
          ticket_id: BUILD, project_id: ACME, project_name: 'Acme Roofing — Pat', title: 'Build Phase 1 workflows', assignee_email: ME,
          build_run: { v: 1, run_id: 'run-heavy', state: 'needs_person', updated_at: iso(NOW - 30 * MIN), asks: [{ key: 'hl-login:acme', kind: 'login', what: 'Sign in to Acme\'s HighLevel.', found_at: iso(NOW - 30 * MIN) }] },
        },
        {
          ticket_id: PLAN, project_id: BOLT, project_name: 'Bolt Staffing (Sam)', title: 'Make the plan: Bolt Phase 2', assignee_email: ME, project_owner_email: ME,
          run_kind: 'plan', plan_run: { v: 1, run_id: 'plan-heavy', run_kind: 'plan', state: 'scope_ready', updated_at: iso(NOW - 20 * MIN), asks: [] },
        },
      ],
    },
  } as Partial<Feed>)

/** A program no team computer may be asked to start by the bridge, by its name or what it is given. */
const HEAVY = /(^|\/)(claude|codex|node|bun|deno|ssh|systemd-run|launchctl)$|build-run|build_run_plan|lane2|pool-task|credit-task|gpt-task|run-lane|SINGLE-SESSION/

describe('0.7.136 heavy runs never start on a team member\'s computer', () => {
  test('an hour of a teammate\'s bridge with a build run, a plan run, mail, a package and Start missing threads: no heavy program, no thread started by itself, no run started', LONG, async ($, on) => {
    const w = world(on, {
      feed: runsFeed(),
      tools: 'start',
      bridgePins: () => ({ status: 200, body: { ok: true } }),
      threads: [thread('local_other', 'Unrelated notes', 100), thread('local_busy', 'A build of my own', 0, { isRunning: true })],
      store: { 'mm.links': { [ACME]: SELF } },
      // a Mac, so the bridge reads its memory and load with the programs it starts (vm_stat, sysctl)
      env: { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', HOME: '/Users/someone' },
    })
    await tickOnce($, w)
    await minutesOn(w, 60)
    // the person's Start missing threads, on their own turn: the arguments are handed to Claude, nothing is started here
    const said = await tool($, 'kickoffs')
    await minutesOn(w, 5)
    await tool($, 'status')

    // 1. every program it started is a light one: the world keeps the memory and load readers apart (`loadReads`), the rest in `ran`
    const programs = [...w.argvs(), ...w.loadReads.map(l => l.split(' ')), ...w.reapRuns]
    for (const argv of programs) expect(argv.some(a => HEAVY.test(String(a))) ? argv.join(' ') : null).toBeNull()
    // it did start programs: the memory and load readers, for the cap on threads at once
    expect(w.loadReads).toContain('/usr/sbin/sysctl kern.memorystatus_vm_pressure_level vm.loadavg hw.ncpu')
    expect(w.loadReads).toContain('/usr/bin/vm_stat')
    // (0.7.148) and the disk, with the reading; and the orphaned shells' list (reap.ts), which found none to reap
    expect(w.loadReads).toContain('/bin/df -k /System/Volumes/Data')
    expect(w.reapRuns.map(a => a.join(' '))).toContain('/bin/ps -Ao pid=,ppid=,etime=,rss=,command=')
    // 2. every start_session the bridge itself called is a card the person presses
    const starts = w.calls.filter(c => c.tool === 'start_session')
    for (const s of starts) expect(s.args.initiation).toBe('own_initiative')
    // and a hand-out is arguments for Claude, user_asked, for the person's own turn
    if (said.includes('"arguments"')) expect(said).toContain('"initiation":"user_asked"')
    // 3. nothing fetched or posted starts a run
    for (const u of w.fetched) expect(/build-run|plan-run|lane2|\/runs?\b/.test(u) ? u : null).toBeNull()
    // and the runs did reach this computer: as the feed, pinning the threads that need the person
    expect(w.calls.some(c => c.tool === 'set_pinned')).toBe(true)
  })
})
