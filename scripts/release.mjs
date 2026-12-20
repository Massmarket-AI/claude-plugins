#!/usr/bin/env node
// Release the Massmarket plugins (anyone on the pms or web-builders team; main keeps its history).
//
//   node scripts/release.mjs            copy the hook, bump changed plugins, validate, scan, commit, push
//   node scripts/release.mjs --dry-run  everything except commit and push
//   CLAUDE_BIN=/path/to/claude          the CLI to validate and test with, when that file exists; otherwise the newest desktop build, then claude on PATH
//   MM_EXT_TOKEN=<your tracker token>   carry the PUBLISHED time tracker release (step 1b); without it the carried build is kept
//
// 1. Copies .claude/scripts/worklog-hook.js from the onboarding-wizard origin/main (OW_REPO, default
//    ~/Projects/onboarding-wizard) into plugins/mm-hooks/scripts/. That is the same file GET
//    /api/ext/hook-install?file=hook serves, so the plugin never carries a hook OW has not shipped.
// 1b. Fills plugins/mm-hooks/extension/ and extension.json from the PUBLISHED time tracker release
//    (GET /api/ext/version, then its download_url; scripts/carry-extension.mjs), for sync-extension.js to
//    write into each person's Chrome. The plugin never carries an extension the server has not published.
// 2. Bumps the patch version of every plugin whose files changed since its version was last set
//    (uncommitted edits, or commits such as a merged pull request) and whose version was not bumped by hand. An unbumped plugin reaches nobody: auto-update keys on version.
//    mm-bridge's VERSION constant is kept equal to its plugin.json.
// 3. Validates with `claude plugin validate`, runs the bridge's, the theme's and mm-hooks' tests, scans with gitleaks.
// 4. Commits and pushes main.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { carryPublishedExtension } from './carry-extension.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OW = process.env.OW_REPO || join(homedir(), 'Projects', 'onboarding-wizard')
const DRY = process.argv.includes('--dry-run')
const PLUGINS = ['mm-hooks', 'mm-bridge', 'massmarket-theme']

const run = (cmd, args, opts = {}) => execFileSync(cmd, args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], ...opts })
const git = (...args) => run('git', args)

function claudeBin() {
  if (process.env.CLAUDE_BIN && existsSync(process.env.CLAUDE_BIN)) return process.env.CLAUDE_BIN
  const found = []
  try {
    found.push(run(process.platform === 'win32' ? 'where' : 'which', ['claude']).trim().split(/\r?\n/)[0])
  } catch {}
  const app = join(homedir(), 'Library', 'Application Support', 'Claude', 'claude-code')
  if (existsSync(app)) {
    for (const v of readdirSync(app).sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))) {
      for (const h of readdirSync(join(app, v))) {
        const p = join(app, v, h, 'claude.app', 'Contents', 'MacOS', 'claude')
        if (existsSync(p)) found.unshift(p)
      }
      if (found.length > 1) break
    }
  }
  if (!found[0]) throw new Error('no claude binary found')
  return found[0]
}

function bump(v) {
  const [a, b, c] = v.split('.').map(Number)
  return `${a}.${b}.${c + 1}`
}

if (git('status', '--porcelain', '--', 'scripts', '.claude-plugin').trim()) throw new Error('commit or discard changes outside plugins/ first')
git('pull', '--ff-only', '-q')

run('git', ['-C', OW, 'fetch', '-q', 'origin', 'main'])
const hook = run('git', ['-C', OW, 'show', 'origin/main:.claude/scripts/worklog-hook.js'], { maxBuffer: 64 << 20 })
writeFileSync(join(ROOT, 'plugins/mm-hooks/scripts/worklog-hook.js'), hook)

await carryPublishedExtension({ pluginDir: join(ROOT, 'plugins/mm-hooks'), token: process.env.MM_EXT_TOKEN })

const released = []
for (const p of PLUGINS) {
  const dir = `plugins/${p}`
  const manifestPath = join(ROOT, dir, '.claude-plugin/plugin.json')
  // Changed = uncommitted edits (the hook copy above), OR commits to the plugin since its version was last
  // set. A change merged through a pull request is committed, so the working tree alone would never see it
  // and it would reach nobody.
  // --first-parent: "last set" is the commit on main that brought the version in. A pull request's later commits
  // landed in that same merge, so they shipped under that version. Without it, 1087d18 (round 2 of mm-bridge
  // 0.7.33) read as unreleased, and every hook-only release bumped the bridge too.
  // A change to test files alone reaches nobody, so it is not a release. Test files are *.test.* and the helpers only
  // tests import, *.test-helper.* (the hooks module never loads one).
  const versionCommit = git('log', '-1', '--first-parent', '--format=%H', '--', `${dir}/.claude-plugin/plugin.json`).trim()
  const shipped = [dir, ':(exclude,glob)**/*.test.*', ':(exclude,glob)**/*.test-helper.*']
  const committedSince = versionCommit ? git('diff', '--name-only', versionCommit, 'HEAD', '--', ...shipped).trim() !== '' : true
  const changed = git('status', '--porcelain', '--', ...shipped).trim() !== '' || committedSince
  if (!changed) continue
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
  let headVersion = null
  try {
    headVersion = JSON.parse(git('show', `HEAD:${dir}/.claude-plugin/plugin.json`)).version
  } catch {}
  if (manifest.version === headVersion) {
    manifest.version = bump(manifest.version)
    writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n')
  }
  if (p === 'mm-bridge') {
    const reg = join(ROOT, dir, 'hooks/register.tsx')
    const src = readFileSync(reg, 'utf8')
    const next = src.replace(/const VERSION = '[^']*'/, `const VERSION = '${manifest.version}'`)
    if (!next.includes(`const VERSION = '${manifest.version}'`)) throw new Error('mm-bridge: VERSION constant not found')
    writeFileSync(reg, next)
  }
  released.push(`${p} ${manifest.version}`)
}
if (!released.length) {
  console.log('Nothing changed; nothing to release.')
  process.exit(0)
}

const claude = claudeBin()
for (const target of ['.', ...PLUGINS.map(p => `plugins/${p}`)]) {
  const out = run(claude, ['plugin', 'validate', target])
  if (!/Validation passed/.test(out)) throw new Error(`validate ${target} failed:\n${out}`)
}
for (const p of ['mm-bridge', 'massmarket-theme']) run(claude, ['plugin', 'test', '.'], { cwd: join(ROOT, 'plugins', p) })
run(process.execPath, ['--test', 'plugins/mm-hooks/scripts/sync-extension.test.js', 'plugins/mm-hooks/scripts/update-plugins.test.js', 'scripts/carry-extension.test.mjs', 'plugins/mm-hooks/scripts/revision-insights-notice.test.js', 'plugins/mm-hooks/scripts/skill-check.test.js', 'plugins/mm-hooks/scripts/sync-codex.test.js', 'plugins/mm-hooks/scripts/codex-heal.test.js', 'plugins/mm-hooks/scripts/sync-gates.test.js', 'plugins/mm-hooks/scripts/hook-async.test.js', 'plugins/mm-hooks/scripts/prompt-count.test.js', 'plugins/mm-hooks/scripts/plan-out.test.js', 'scripts/bridge-version.test.mjs'])
run('gitleaks', ['dir', ROOT, '--redact', '--no-banner'])

console.log(`Releasing: ${released.join(', ')}`)
if (DRY) {
  console.log('Dry run: not committed.')
  process.exit(0)
}
git('add', '--', 'plugins')
git('commit', '-q', '-m', `Release ${released.join(', ')}`)
git('push', '-q', 'origin', 'HEAD:main')
console.log('Pushed. Teammates get it at their next session start, loaded the session after.')
