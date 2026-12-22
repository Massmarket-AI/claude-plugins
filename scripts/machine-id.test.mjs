// The tracking hook and mm-bridge name a computer alike (hook 0.17.3, mm-bridge 0.7.152).
//
//   node --test scripts/machine-id.test.mjs
//
// 2026-12-21: both named a computer by sha256(host name + NUL + home folder), and macOS changes the host name with the
// network, so Rob's one Mac was three machines on OW (wse.lan, wse.local and Mac). Both now run ONE block: the hook's
// lines from `// ===== BEGIN MACHINE ID (hook 0.17.3) =====` to `// ===== END MACHINE ID =====`
// (plugins/mm-hooks/scripts/worklog-hook.js), which mm-bridge carries in a String.raw (plugins/mm-bridge/hooks/machine.ts,
// MACHINE_ID_BLOCK) and runs with node -e. This fails a pull request that changes one copy without the other, runs both
// against one throwaway home folder, and checks that a changed host name leaves the id where it was. A node test, not a
// bridge test: a mod's tests cannot read files or start node.
import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { hostname, tmpdir } from 'node:os'
import path from 'node:path'

const root = new URL('../', import.meta.url)
const BEGIN = '// ===== BEGIN MACHINE ID (hook 0.17.3) ====='
const END = '// ===== END MACHINE ID ====='

const hookSrc = readFileSync(new URL('plugins/mm-hooks/scripts/worklog-hook.js', root), 'utf8')
const bridgeSrc = readFileSync(new URL('plugins/mm-bridge/hooks/machine.ts', root), 'utf8')

/** The hook's block, BEGIN to END inclusive. */
function hookBlock() {
  const start = hookSrc.indexOf(BEGIN)
  const end = hookSrc.indexOf(END)
  assert.ok(start > 0 && end > start, 'worklog-hook.js should hold the machine-id block')
  assert.equal(hookSrc.indexOf(BEGIN, start + 1), -1, 'one BEGIN line')
  assert.equal(hookSrc.indexOf(END, end + 1), -1, 'one END line')
  return hookSrc.slice(start, end + END.length)
}

/** The bridge's MACHINE_ID_BLOCK: the String.raw's text, which is the bytes between its backticks. */
function bridgeBlock() {
  const open = 'export const MACHINE_ID_BLOCK = String.raw`'
  const start = bridgeSrc.indexOf(open)
  assert.ok(start > 0, 'machine.ts should declare MACHINE_ID_BLOCK as a String.raw')
  const from = start + open.length
  const to = bridgeSrc.indexOf('`', from)
  assert.ok(to > from)
  return bridgeSrc.slice(from, to)
}

/** The script mm-bridge runs (MACHINE_ID[2]): the block, then the line that prints `<id> <legacy>`. */
function bridgeScript() {
  const m = /export const MACHINE_ID = \['node', '-e', MACHINE_ID_BLOCK \+ ('(?:[^'\\]|\\.)*')\]/.exec(bridgeSrc)
  assert.ok(m, 'MACHINE_ID should be the block and one print line')
  // A single-quoted literal of our own source: its value, escapes and all.
  return bridgeBlock() + new Function(`return ${m[1]}`)()
}

const hex12 = s => createHash('sha256').update(s).digest('hex').slice(0, 12)

let base = ''
let home = ''
let shim = ''
let execLog = ''

test.beforeEach(() => {
  base = mkdtempSync(path.join(tmpdir(), 'mm-machine-id-'))
  home = path.join(base, 'home')
  mkdirSync(home, { recursive: true })
  shim = path.join(base, 'shim.cjs')
  execLog = path.join(base, 'exec.log')
  writeFileSync(execLog, '')
  // The host name from MM_TEST_HOSTNAME, and every execFileSync (ioreg, reg) recorded.
  writeFileSync(
    shim,
    [
      'const os = require("os"); const fs = require("fs"); const cp = require("child_process");',
      'if (process.env.MM_TEST_HOSTNAME) os.hostname = () => process.env.MM_TEST_HOSTNAME;',
      'const real = cp.execFileSync;',
      'cp.execFileSync = function (f, a, o) { fs.appendFileSync(process.env.MM_TEST_EXEC_LOG, String(f) + "\\n"); return real.call(this, f, a, o); };',
    ].join('\n'),
  )
})

test.afterEach(() => {
  rmSync(base, { recursive: true, force: true })
})

function run(script, extra = {}) {
  const r = spawnSync(process.execPath, ['-e', script], {
    cwd: base,
    encoding: 'utf8',
    env: { ...process.env, HOME: home, USERPROFILE: home, NODE_OPTIONS: `--require ${shim}`, MM_TEST_EXEC_LOG: execLog, ...extra },
  })
  assert.equal(r.status, 0, r.stderr)
  return r.stdout
}

/** The hook's block alone: { id, source, legacy }. */
const hookIds = (extra = {}) => JSON.parse(run(`${hookBlock()}\nprocess.stdout.write(JSON.stringify(mmMachineIds()))`, extra))
/** What mm-bridge reads: its first word is the id, the second the id before. */
const bridgeIds = (extra = {}) => {
  const [id, legacy] = run(bridgeScript(), extra).trim().split(/\s+/)
  return { id, legacy }
}
const cachePath = () => path.join(home, '.claude', 'mm-hooks', 'machine-id.json')
const execCalls = () => readFileSync(execLog, 'utf8').split('\n').filter(Boolean)

test('the bridge carries the hook\'s machine-id block byte for byte', () => {
  const hook = hookBlock()
  const bridge = bridgeBlock()
  assert.equal(bridge.length, hook.length, `bridge ${bridge.length} bytes, hook ${hook.length}`)
  assert.ok(bridge === hook, 'plugins/mm-bridge/hooks/machine.ts MACHINE_ID_BLOCK differs from the hook\'s block: copy it again')
  assert.ok(!hook.includes('`') && !hook.includes('${'), 'the block must hold no backtick and no dollar-brace, to sit in a String.raw')
})

test('the hook and the bridge give one id on one computer, and each reads the id the other kept', () => {
  const b = bridgeIds()
  assert.match(b.id, /^[0-9a-f]{12}$/)
  const kept = JSON.parse(readFileSync(cachePath(), 'utf8'))
  assert.equal(kept.id, b.id)
  const h = hookIds()
  assert.equal(h.id, b.id)
  assert.equal(h.legacy, b.legacy)
  assert.equal(b.legacy, hex12(`${hostname()}\u0000${home}`))
  // Kept by one, read by the other: neither runs ioreg or reg again.
  writeFileSync(execLog, '')
  rmSync(cachePath())
  const first = hookIds()
  assert.equal(first.id, b.id)
  const before = execCalls().length
  assert.equal(bridgeIds().id, b.id)
  assert.equal(execCalls().length, before, 'the bridge read the hook\'s file and ran nothing')
  // A record another program kept is what both use.
  writeFileSync(cachePath(), JSON.stringify({ v: 1, id: '0123456789ab', source: 'random', at: '2026-12-21T00:00:00Z' }))
  assert.equal(bridgeIds().id, '0123456789ab')
  assert.equal(hookIds().id, '0123456789ab')
})

test('a changed host name leaves the id where it was; only the id before moves', () => {
  const seen = ['wse.lan', 'wse.local', 'Mac'].map(h => {
    rmSync(cachePath(), { force: true }) // worked out from scratch under each name
    return { h, ...bridgeIds({ MM_TEST_HOSTNAME: h }) }
  })
  assert.equal(new Set(seen.map(s => s.id)).size, 1, JSON.stringify(seen.map(s => s.id)))
  for (const s of seen) assert.equal(s.legacy, hex12(`${s.h}\u0000${home}`))
  assert.equal(new Set(seen.map(s => s.legacy)).size, 3)
  for (const h of ['wse.local', 'Mac']) assert.equal(hookIds({ MM_TEST_HOSTNAME: h }).id, seen[0].id)
})
