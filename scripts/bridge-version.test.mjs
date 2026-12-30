// mm-bridge's VERSION constant must equal its plugin.json version.
//
//   node --test scripts/bridge-version.test.mjs
//
// 0.7.92 (PR 148) raised plugin.json by hand and left `export const VERSION = '0.7.91'` in hooks/register.tsx. The
// running code reported 0.7.91, found the 0.7.92 cache folder installed, and every thread drew "A newer Claude mod
// (0.7.92) is installed: quit and reopen Claude", which no restart could clear. release.mjs keeps the two equal; this
// fails a pull request that bumps one by hand without the other. A node test, not a bridge test: a mod's tests can import
// only code files and 'claude-code', so they cannot read plugin.json.
// (0.7.190) read with it on every pull request: nothing in the bridge answers a box with a yes
import './clicks-never-yes.test.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const dir = new URL('../plugins/mm-bridge/', import.meta.url)

test('mm-bridge: VERSION in hooks/register.tsx equals .claude-plugin/plugin.json', () => {
  const manifest = JSON.parse(readFileSync(new URL('.claude-plugin/plugin.json', dir), 'utf8'))
  const src = readFileSync(new URL('hooks/register.tsx', dir), 'utf8')
  const found = [...src.matchAll(/export const VERSION = '([^']*)'/g)].map(m => m[1])
  assert.equal(found.length, 1, 'register.tsx should declare VERSION exactly once')
  assert.equal(found[0], manifest.version, `register.tsx says ${found[0]}, plugin.json says ${manifest.version}`)
})
