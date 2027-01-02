// Every mm-bridge test file takes `test` from test-limit.test-helper.ts, whose time limit fits a busy Linux runner. One that takes
// it from the kit has the kit's 5 s, passes on a fast computer and stops in CI.
//
//   node --test scripts/bridge-test-limit.test.mjs
//
// A node test, not a bridge test: a mod's tests cannot read files.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'

const dir = new URL('../plugins/mm-bridge/hooks/', import.meta.url)
const files = readdirSync(dir).filter(f => /\.test\.tsx?$/.test(f))

test('every bridge test file takes `test` from test-limit.test-helper.ts', () => {
  assert.ok(files.length > 100, `only ${files.length} test files found`)
  for (const f of files) {
    const text = readFileSync(new URL(f, dir), 'utf8')
    const kit = [...text.matchAll(/import\s*\{([^}]*)\}\s*from 'claude-code\/testing'/g)].flatMap(m => m[1].split(',').map(s => s.trim()))
    assert.ok(!kit.some(n => /^test\b/.test(n)), `${f} takes \`test\` from 'claude-code/testing': take it from './test-limit.test-helper'`)
    assert.match(text, /import \{ test \} from '\.\/test-limit\.test-helper'/, f)
  }
})
