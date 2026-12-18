// scripts/check-hooks-module-size.mjs: every file a hooks module loads stays under 90% of Claude Code's 1 MiB limit.
//
//   node --test scripts/check-hooks-module-size.test.mjs
//
// Each test builds a small repo in a temporary folder (plugins/<name>/hooks/hooks.json and its files) and runs the script on it.
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { LIMIT, WARN_AT, overMessage } from './check-hooks-module-size.mjs'

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), 'check-hooks-module-size.mjs')

/** A repo in a temporary folder: { 'plugins/x/hooks/hooks.json': '...', ... }. A number is a file of that many bytes of code. */
function repo(files) {
  const root = mkdtempSync(join(tmpdir(), 'hooks-size-'))
  for (const [path, body] of Object.entries(files)) {
    const file = join(root, path)
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, typeof body === 'number' ? sized(body) : body)
  }
  return root
}
/** A file of exactly `bytes` bytes that imports nothing. */
const sized = bytes => {
  const head = 'export const x = 1\n'
  return head + '/'.repeat(Math.max(0, bytes - head.length - 1)) + '\n'
}
/** A file of exactly `bytes` bytes that starts with `head`. */
const padded = (head, bytes) => head + '\n' + '/'.repeat(bytes - Buffer.byteLength(head) - 2) + '\n'

function run(root) {
  try {
    const stdout = execFileSync(process.execPath, [SCRIPT, root], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
    return { code: 0, stdout, stderr: '' }
  } catch (err) {
    return { code: err.status, stdout: String(err.stdout), stderr: String(err.stderr) }
  }
}

test('the limit and the 90% line', () => {
  assert.equal(LIMIT, 1_048_576)
  assert.equal(WARN_AT, 943_718)
})

test('under the limit: exit 0, one line per file with its bytes and the room left', t => {
  const root = repo({
    'plugins/a/hooks/hooks.json': '{ "modules": ["./register.tsx"] }',
    'plugins/a/hooks/register.tsx': padded("import type { Register } from 'claude-code'\nimport { readFileSync } from 'node:fs'\nimport { x } from './sib'", 2000),
    'plugins/a/hooks/sib.ts': 1000,
  })
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const r = run(root)
  assert.equal(r.code, 0, r.stderr)
  const lines = r.stdout.trim().split('\n')
  assert.equal(lines.length, 2)
  assert.match(lines[0], /^plugins\/a\/hooks\/register\.tsx\s+2,000 bytes\s+1,046,576 left under 1,048,576$/)
  assert.match(lines[1], /^plugins\/a\/hooks\/sib\.ts\s+1,000 bytes\s+1,047,576 left under 1,048,576$/)
  assert.equal(r.stderr, '')
})

test('a file at exactly 90% passes; one byte over fails with the message, exit 1', t => {
  const at = repo({ 'plugins/a/hooks/hooks.json': '{ "modules": ["./register.tsx"] }', 'plugins/a/hooks/register.tsx': WARN_AT })
  t.after(() => rmSync(at, { recursive: true, force: true }))
  assert.equal(run(at).code, 0)
  const over = repo({ 'plugins/a/hooks/hooks.json': '{ "modules": ["./register.tsx"] }', 'plugins/a/hooks/register.tsx': WARN_AT + 1 })
  t.after(() => rmSync(over, { recursive: true, force: true }))
  const r = run(over)
  assert.equal(r.code, 1)
  assert.equal(
    r.stderr.trim(),
    "plugins/a/hooks/register.tsx is 943,719 bytes, over 90% of Claude Code's 1 MiB limit for a hooks module file (1,048,576). Move whole pure blocks into a sibling module, as 0.7.147 and 0.7.149 did.",
  )
  assert.equal(overMessage('x.ts', 1_000_000), "x.ts is 1,000,000 bytes, over 90% of Claude Code's 1 MiB limit for a hooks module file (1,048,576). Move whole pure blocks into a sibling module, as 0.7.147 and 0.7.149 did.")
})

test('a file over the limit itself says how far over', t => {
  const root = repo({ 'plugins/a/hooks/hooks.json': '{ "modules": ["./register.tsx"] }', 'plugins/a/hooks/register.tsx': LIMIT + 10 })
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const r = run(root)
  assert.equal(r.code, 1)
  assert.match(r.stdout, /1,048,586 bytes\s+over by 10 under 1,048,576/)
})

test('a transitive import: a file the module reaches through another is checked too', t => {
  const root = repo({
    'plugins/a/hooks/hooks.json': '{ "modules": ["./register.tsx"] }',
    'plugins/a/hooks/register.tsx': "import { a } from './a'\nexport { b } from './lib'\n",
    'plugins/a/hooks/a.ts': "import {\n  c,\n  d,\n} from './deep/c.js'\nexport const a = c + d\n",
    'plugins/a/hooks/lib/index.ts': 'export const b = 1\n',
    'plugins/a/hooks/deep/c.ts': padded("import * as fs from 'node:fs'\nimport './effects.mjs'", WARN_AT + 5),
    'plugins/a/hooks/deep/effects.mjs': 'globalThis.x = 1\n',
  })
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const r = run(root)
  assert.equal(r.code, 1)
  assert.deepEqual(
    r.stdout.trim().split('\n').map(l => l.split(/\s+/)[0]),
    ['plugins/a/hooks/register.tsx', 'plugins/a/hooks/a.ts', 'plugins/a/hooks/lib/index.ts', 'plugins/a/hooks/deep/c.ts', 'plugins/a/hooks/deep/effects.mjs'],
  )
  assert.match(r.stderr, /^plugins\/a\/hooks\/deep\/c\.ts is 943,723 bytes, over 90%/)
})

test('tests and test helpers are never followed, nor type-only imports', t => {
  const root = repo({
    'plugins/a/hooks/hooks.json': '{ "modules": ["./register.tsx"] }',
    'plugins/a/hooks/register.tsx': "import { world } from './world.test-helper'\nimport { t } from './a.test'\nimport type { T } from '../types'\nexport type { U } from './types-only'\n",
    'plugins/a/hooks/world.test-helper.ts': LIMIT + 1,
    'plugins/a/hooks/a.test.ts': LIMIT + 1,
    'plugins/a/types/index.d.ts': 'export type T = 1\n',
  })
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const r = run(root)
  assert.equal(r.code, 0, r.stderr)
  assert.deepEqual(r.stdout.trim().split('\n').map(l => l.split(/\s+/)[0]), ['plugins/a/hooks/register.tsx'])
})

test('a plugin whose hooks.json has no modules (command hooks) is left alone', t => {
  const root = repo({ 'plugins/h/hooks/hooks.json': '{ "hooks": { "Stop": [] } }', 'plugins/h/hooks/big.js': LIMIT + 1 })
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const r = run(root)
  assert.equal(r.code, 0)
  assert.equal(r.stdout, '')
})

test('every plugin with modules is checked, and a file two modules reach is printed once', t => {
  const root = repo({
    'plugins/a/hooks/hooks.json': '{ "modules": ["./one.ts", "./two.ts"] }',
    'plugins/a/hooks/one.ts': "import { s } from './shared'\n",
    'plugins/a/hooks/two.ts': "import { s } from './shared'\n",
    'plugins/a/hooks/shared.ts': 10,
    'plugins/b/hooks/hooks.json': '{ "modules": ["register.tsx"] }',
    'plugins/b/hooks/register.tsx': WARN_AT + 1,
  })
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const r = run(root)
  assert.equal(r.code, 1)
  assert.deepEqual(r.stdout.trim().split('\n').map(l => l.split(/\s+/)[0]), ['plugins/a/hooks/one.ts', 'plugins/a/hooks/two.ts', 'plugins/a/hooks/shared.ts', 'plugins/b/hooks/register.tsx'])
  assert.match(r.stderr, /^plugins\/b\/hooks\/register\.tsx is 943,719 bytes/)
})

test('a hooks.json that cannot be parsed: exit 2', t => {
  const root = repo({ 'plugins/a/hooks/hooks.json': '{ "modules": [' })
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const r = run(root)
  assert.equal(r.code, 2)
  assert.match(r.stderr, /plugins\/a\/hooks\/hooks\.json cannot be parsed/)
})

test('an import or a module that cannot be resolved: exit 2, even with a file over 90%', t => {
  const root = repo({
    'plugins/a/hooks/hooks.json': '{ "modules": ["./register.tsx", "./missing.tsx"] }',
    'plugins/a/hooks/register.tsx': padded("import { gone } from './gone'", WARN_AT + 1),
  })
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const r = run(root)
  assert.equal(r.code, 2)
  assert.match(r.stderr, /plugins\/a\/hooks\/register\.tsx: import '\.\/gone' cannot be resolved/)
  assert.match(r.stderr, /plugins\/a\/hooks\/hooks\.json: module "\.\/missing\.tsx" cannot be resolved/)
  assert.match(r.stderr, /register\.tsx is 943,719 bytes, over 90%/)
})
