// ⛔ mm-bridge never starts a heavy run on a team member's computer (0.7.136, Rob 2026-12-15 ~9:40 AM ET: "some of the team
// members' machines can't run that many things at one time ... We need to be very careful about how many threads we're running in
// parallel so their machines don't crash").
//
//   node --test scripts/bridge-heavy-runs.test.mjs
//
// Build runs, plan runs and Lane-2 run on mm-hel1 (the build-on-approval design §4, plan prep's §5) and reach the bridge only as
// OW's feed. This reads the bridge's own source, every module it loads, and fails a pull request that makes it start Claude,
// Codex, a run's or a runner's script, or any program outside the light list below; that makes it start a thread by itself other
// than a card the person presses; or that makes it call a route that starts a run. The bridge's own world test
// (plugins/mm-bridge/hooks/heavy-runs.test.ts) checks the same from what it does; this checks every path, run or not. A node test,
// not a bridge test: a mod's tests cannot read files.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'

const dir = new URL('../plugins/mm-bridge/hooks/', import.meta.url)
const modules = readdirSync(dir).filter(f => /\.(ts|tsx)$/.test(f) && !/\.test\.tsx?$/.test(f) && !/\.test-helper\.tsx?$/.test(f))
/** The code alone: block comments and comment lines dropped, so a comment that names a run is not code. */
const codeOf = text => text.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n')
const code = Object.fromEntries(modules.map(m => [m, codeOf(readFileSync(new URL(m, dir), 'utf8'))]))

test('the bridge\'s modules are all read', () => {
  assert.ok(modules.includes('register.tsx') && modules.includes('load.ts') && modules.includes('build-runs.ts'), modules.join(', '))
})

test('no module starts Claude, Codex, a run\'s or a runner\'s script', () => {
  const forbidden = [
    /['"`]claude['"`]\s*[,\]]/,
    /['"`][/~][^'"`\n]*\/claude['"`]\s*[,\]]/, // a path to the CLI (a link handler's type, x-scheme-handler/claude, is not one)
    /claude\s+-p\b/,
    /['"`]codex['"`]/,
    /build-run\.py/,
    /build_run_plan\.py/,
    /lane2-poll-runner/,
    /lane2-buildrun/,
    /pool-task\.mjs/,
    /credit-task\.mjs/,
    /gpt-task\.mjs/,
    /systemd-run/,
    /['"`]ssh['"`]/,
    /SINGLE-SESSION [A-Z]/,
  ]
  for (const [m, c] of Object.entries(code)) {
    for (const f of forbidden) {
      const hit = f.exec(sshTargetsOut(c))
      assert.equal(hit ? `${m}: ${hit[0]}` : null, null)
    }
  }
})

/**
 * (0.7.142) The one "ssh" a module may name: a start_session `target`, the app's own place for a thread on a saved SSH connection
 * (a satellite reads it; a Start card pressed on the person's typed turn carries it, 0.7.143). The app opens that thread, not the
 * bridge, and it runs on the server, so it is no heavy run here. Taken out before the scan; any other "ssh" (a program's name, a
 * list an argv is built from) still fails.
 */
const sshTargetsOut = text => text.replace(/\btarget\s*(?::|[!=]==?)\s*['"`]ssh['"`]/g, 'target: SSH_TARGET')

test('the scan still fails ssh as a program; only a start_session target is let through', () => {
  const ssh = /['"`]ssh['"`]/
  for (const ok of [`{ target: 'ssh', host }`, `a.target !== 'ssh'`, `e.target === "ssh"`]) assert.equal(ssh.test(sshTargetsOut(ok)), false, ok)
  for (const bad of [`$.process.run(['ssh', host, 'claude'])`, `const argv = ["ssh", host]`, `run(\`ssh\`)`, `{ program: 'ssh' }`, `{ target: 'ssh' + x, cmd: 'ssh' }`]) {
    assert.equal(ssh.test(sshTargetsOut(bad)), true, bad)
  }
})

test('every program it starts is a light one: memory and load readers, file housekeeping, the opener, its python helpers', () => {
  // the first thing each `$.process.run(` is given, as written
  const allowed = [
    'MAC_VM_STAT', 'MAC_MEMSIZE', 'MAC_LOAD', 'WINDOWS_MEMORY', // memory and load
    'MACHINE_ID', // (0.7.144) this computer's id to OW: node hashes the host name and home folder, once a day
    'HANDLER_QUERY', 'argv', // Linux's link handler; an argv chosen from a fixed list (the opener, a second's wait, stat, mkdir)
    '[...py,', "['python3',", // the pickup renderer, the switch routine's plan, the media helper
    "['sips',", "['rm',", "['mv',", "['chmod',", "['id',", "['/bin/sh',", // the image converter and file housekeeping
    'DISK_MAC', 'DISK_LINUX', // (0.7.148) the disk, with the reading (room.ts: df -k)
    'DISK_WINDOWS', // (0.7.158) the same on Windows, once in 30 minutes
    'SYSTEM_NAME', 'PROC_CAT', // (0.7.158) `uname -s`, and `cat` of the three /proc files the reading uses, when the app cannot say or read them
    'REAP_PS_MAC', 'REAP_PS_LINUX', '[...REAP_KILL_MAC,', '[...REAP_KILL_LINUX,', 'REAP_WAIT', // (0.7.148) orphaned Claude shells (reap.ts: ps, kill, sleep 10)
  ]
  let n = 0
  for (const [m, c] of Object.entries(code)) {
    for (const hit of c.matchAll(/\$\.process\.run\(\s*([^\s)]+(?:\s*'[^']*',)?)/g)) {
      n++
      const first = hit[1].replace(/\s+/g, '')
      assert.ok(allowed.some(a => first === a || first.startsWith(a)), `${m}: $.process.run(${first} ...) is not on the light list`)
    }
  }
  assert.ok(n >= 10, `only ${n} process starts found: the scan no longer reads the code`)
  // and what an `argv` variable can hold: each list the bridge builds one from names a light program
  for (const [m, c] of Object.entries(code)) {
    for (const hit of c.matchAll(/for \(const argv of (\[\[[^\n]*\]\])\)/g)) assert.ok(!/claude|codex|build-run|lane2/.test(hit[1]), `${m}: ${hit[1]}`)
  }
  // the python it runs: the pickup renderer, the switch routine's plan, and the media helper's inline code
  const scripts = new Set([...Object.values(code).join('\n').matchAll(/scripts\/([A-Za-z0-9_.-]+\.py)/g)].map(x => x[1]))
  for (const s of scripts) assert.ok(['render_pickup.py', 'render_visual.py', 'switch-plan.py'].includes(s), `a python script outside the light list: ${s}`)
})

// ⛔ (0.7.141; Rob, 2026-12-15: "Yes to both", his yes to Claude's recommendation that the bridge start a missing client thread by
// itself, ops.decision_log 704f14d8) The bridge's one start of its own is `autoStart`: a client with something due now and no
// thread, in the client folder, idle, under the card's claim, and the card whenever it does not start. Every other start_session it
// makes is a card (own_initiative), and every other client thread is handed to Claude for the person's own turn.
// (0.7.155; Rob, 2026-12-22) Two more, on his words. "start the threads either on the server or on their device, depending on resources":
// `startOnServer` is autoStart's own start, on the server when this computer is short, and nothing else calls it. "If it needs the team
// member, it needs to be pinned on the device they're on", "the chips should automatically start, if possible, with the chip being
// presented as a fallback for every missing thread": `bringAsks` opens a thread here for a question that waits in a thread this app
// cannot show, once for each question, the card when it does not start.
// (0.7.170; Rob, 2026-12-25) And one more: "When I hit "Yes, do it" on the dashboard, it should pin a thread here for the person that
// clicked": `openYes`, once for each yes, under OW's claim, the card when it does not start.
// (0.7.189; Rob, 2026-12-29) And a step that needs a yes/no click, from a thread on a server: "it starts it on the team member's
// machine": `bringClicks`, once for each step, under OW's claim, the card when it does not start. It and `bringAsks` share one start,
// `openHere`, and nothing else calls that.
test('the bridge starts by itself only a card the person presses, (0.7.141) a missing client thread in autoStart, (0.7.155) a question from a thread this app cannot show in bringAsks, (0.7.170) a yes on the HQ dashboard in openYes, or (0.7.189) a server thread\'s step that needs a click in bringClicks; any other new thread is handed to Claude for the person\'s own turn', () => {
  const all = Object.values(code).join('\n')
  const calls = [...all.matchAll(/'start_session',\s*\{\s*initiation:\s*'([a-z_]+)'/g)].map(x => x[1])
  assert.deepEqual([...calls].sort(), ['own_initiative', 'user_asked', 'user_asked', 'user_asked', 'user_asked'])
  assert.equal((all.match(/\$\.mcp\.call\('ccd_session', 'start_session'/g) ?? []).length, 5)
  // each user_asked start is in one of the four, once, and nowhere else
  const START = "$.mcp.call('ccd_session', 'start_session', { initiation: 'user_asked'"
  const inFn = []
  for (const [m, c] of Object.entries(code)) {
    for (let at = c.indexOf(START); at >= 0; at = c.indexOf(START, at + 1)) {
      const fn = [...c.slice(0, at).matchAll(/^(?:export )?async function (\w+)\(/gm)].at(-1)
      inFn.push(`${m} ${fn?.[1]}`)
    }
  }
  assert.deepEqual(inFn.sort(), ['hqyes.ts openYes', 'register.tsx autoStart', 'register.tsx startOnServer', 'waits.ts openHere'])
  // the start two of them share is theirs alone
  const shared = []
  for (const [m, c] of Object.entries(code)) {
    for (const hit of c.matchAll(/(?<!function )\bopenHere\(/g)) shared.push(`${m} ${[...c.slice(0, hit.index).matchAll(/^(?:export )?async function (\w+)\(/gm)].at(-1)?.[1]}`)
  }
  assert.deepEqual(shared.sort(), ['clicks.ts bringClicks', 'waits.ts bringAsks'])
  // and the start on the server is autoStart's alone
  const reg = code['register.tsx']
  const uses = [...reg.matchAll(/(?<!function )\bstartOnServer\(/g)]
  assert.equal(uses.length, 1)
  assert.equal([...reg.slice(0, uses[0].index).matchAll(/^(?:export )?async function (\w+)\(/gm)].at(-1)?.[1], 'autoStart')
  assert.ok(all.includes("initiation: 'user_asked'"), 'kickoffs hands Claude user_asked arguments')
})

test('no route that starts a run: build and plan runs are read from the feed, never posted', () => {
  // a route, not the bridge's own module (`from './build-runs'`)
  for (const [m, c] of Object.entries(code)) assert.equal(/(?<!\.)\/(?:build-runs?|plan-runs?|lane2)[a-z/_-]*['"`]/.test(c) ? m : null, null)
  // build-runs.ts reads; it touches nothing outside itself
  assert.equal(/\$\./.test(code['build-runs.ts']), false)
})
