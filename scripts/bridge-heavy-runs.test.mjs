// ⛔ mm-bridge never starts a heavy run on a team member's computer (0.7.135, Rob 2026-12-15 ~9:40 AM ET: "some of the team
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
      const hit = f.exec(c)
      assert.equal(hit ? `${m}: ${hit[0]}` : null, null)
    }
  }
})

test('every program it starts is a light one: memory and load readers, file housekeeping, the opener, its python helpers', () => {
  // the first thing each `$.process.run(` is given, as written
  const allowed = [
    'MAC_VM_STAT', 'MAC_MEMSIZE', 'MAC_LOAD', 'WINDOWS_MEMORY', // memory and load
    'HANDLER_QUERY', 'argv', // Linux's link handler; an argv chosen from a fixed list (the opener, a second's wait, stat, mkdir)
    '[...py,', "['python3',", // the pickup renderer, the switch routine's plan, the media helper
    "['sips',", "['rm',", "['mv',", "['chmod',", "['id',", "['/bin/sh',", // the image converter and file housekeeping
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

test('the only thread it starts by itself is a card the person presses; a client\'s new thread is handed to Claude for the person\'s own turn', () => {
  const all = Object.values(code).join('\n')
  const calls = [...all.matchAll(/'start_session',\s*\{\s*initiation:\s*'([a-z_]+)'/g)].map(x => x[1])
  assert.ok(calls.length >= 1)
  for (const i of calls) assert.equal(i, 'own_initiative')
  assert.equal((all.match(/\$\.mcp\.call\('ccd_session', 'start_session'/g) ?? []).length, 1)
  assert.ok(all.includes("initiation: 'user_asked'"), 'kickoffs hands Claude user_asked arguments')
})

test('no route that starts a run: build and plan runs are read from the feed, never posted', () => {
  // a route, not the bridge's own module (`from './build-runs'`)
  for (const [m, c] of Object.entries(code)) assert.equal(/(?<!\.)\/(?:build-runs?|plan-runs?|lane2)[a-z/_-]*['"`]/.test(c) ? m : null, null)
  // build-runs.ts reads; it touches nothing outside itself
  assert.equal(/\$\./.test(code['build-runs.ts']), false)
})
