#!/usr/bin/env node
// Every file a plugin's hooks module loads stays well under Claude Code's limit for a hooks module file.
//
//   node scripts/check-hooks-module-size.mjs [repo root]
//
// Claude Code does not read a hooks module file over 1,048,576 bytes (1 MiB), and then the plugin does not load: on 2026-12-18
// mm-bridge's register.tsx reached 1,057,245 bytes in a merge and every bridge test failed ("register.tsx is over 1048576 bytes
// and was not read"). The limit is on each file on its own. 0.7.147 and 0.7.149 moved whole pure blocks out of register.tsx into
// sibling modules; this fails a pull request before any file gets near the limit again.
//
// For every plugins/*/hooks/hooks.json with a `modules` array, it follows each module's relative imports (`import ... from`,
// `import '...'`, `export ... from`) through every file they reach, resolving .ts, .tsx, .js and .mjs and index files. Packages
// and node: built-ins are not followed, nor type-only imports (`import type`, `export type`: the loader never reads them), nor
// tests and the helpers only tests import (*.test.*, *.test-helper.*). One line for each file reached: its path, its bytes and
// the room left under the limit.
//
// Exit 0: every file is at or under 90% of the limit (943,718 bytes). Exit 1: a file is over it. Exit 2: a hooks.json cannot be
// parsed, or an import or a module cannot be resolved, so the check cannot be trusted.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const LIMIT = 1_048_576
export const WARN_AT = Math.floor(LIMIT * 0.9) // 943,718

const num = n => n.toLocaleString('en-US')
const isTestFile = p => /\.test(-helper)?\./.test(p.split(/[\\/]/).pop())
const isFile = p => {
  try {
    return statSync(p).isFile()
  } catch {
    return false
  }
}

/** The relative specifiers a file loads at run time: static imports and re-exports, less type-only ones. */
export function specifiersOf(text) {
  const out = []
  // import x from, import { a } from, import x, { a } from, import * as x from, import type ... from (skipped)
  const imp = /^[ \t]*import\s+(type\s+)?(?:[\w$]+\s*,\s*)?(?:\{[^}]*\}|\*\s+as\s+[\w$]+|[\w$]+)\s+from\s+(['"])([^'"\n]+)\2/gm
  for (const m of text.matchAll(imp)) if (!m[1]) out.push(m[3])
  // import './x' (for its effects)
  for (const m of text.matchAll(/^[ \t]*import\s+(['"])([^'"\n]+)\1/gm)) out.push(m[2])
  // export { a } from, export * from, export * as x from, export type ... from (skipped)
  const exp = /^[ \t]*export\s+(type\s+)?(?:\{[^}]*\}|\*(?:\s+as\s+[\w$]+)?)\s+from\s+(['"])([^'"\n]+)\2/gm
  for (const m of text.matchAll(exp)) if (!m[1]) out.push(m[3])
  return out.filter(s => s.startsWith('./') || s.startsWith('../'))
}

/** The file a relative specifier names, from the file that imports it; null when none exists. */
export function resolveSpecifier(fromFile, spec) {
  const base = resolve(dirname(fromFile), spec)
  const tries = [base, `${base}.ts`, `${base}.tsx`, `${base}.js`, `${base}.mjs`]
  // TypeScript's own way: './x.js' names x.ts when x.js is not there
  if (/\.m?js$/.test(base)) tries.push(base.replace(/\.m?js$/, '.ts'), base.replace(/\.m?js$/, '.tsx'))
  for (const i of ['index.ts', 'index.tsx', 'index.js', 'index.mjs']) tries.push(join(base, i))
  return tries.find(isFile) ?? null
}

/**
 * Every file each hooks module reaches, once, in the order reached: { files: [{ path, bytes }], errors: [string] }.
 * Paths are relative to `root`.
 */
export function reachedFiles(root) {
  const files = []
  const errors = []
  const seen = new Set()
  const pluginsDir = join(root, 'plugins')
  const plugins = existsSync(pluginsDir) ? readdirSync(pluginsDir).sort() : []
  for (const p of plugins) {
    const hooksJson = join(pluginsDir, p, 'hooks', 'hooks.json')
    if (!isFile(hooksJson)) continue
    let modules
    try {
      modules = JSON.parse(readFileSync(hooksJson, 'utf8')).modules
    } catch (err) {
      errors.push(`${relative(root, hooksJson)} cannot be parsed: ${err.message}`)
      continue
    }
    if (modules === undefined) continue
    if (!Array.isArray(modules)) {
      errors.push(`${relative(root, hooksJson)}: "modules" is not an array`)
      continue
    }
    const queue = []
    for (const m of modules) {
      const file = typeof m === 'string' ? resolveSpecifier(hooksJson, m.startsWith('.') ? m : `./${m}`) : null
      if (!file) errors.push(`${relative(root, hooksJson)}: module ${JSON.stringify(m)} cannot be resolved`)
      else queue.push(file)
    }
    while (queue.length) {
      const file = queue.shift()
      if (seen.has(file)) continue
      seen.add(file)
      const text = readFileSync(file, 'utf8')
      files.push({ path: relative(root, file), bytes: Buffer.byteLength(text) })
      for (const spec of specifiersOf(text)) {
        const next = resolveSpecifier(file, spec)
        if (!next) errors.push(`${relative(root, file)}: import '${spec}' cannot be resolved`)
        else if (!isTestFile(next) && !seen.has(next)) queue.push(next)
      }
    }
  }
  return { files, errors }
}

export function overMessage(path, bytes) {
  return `${path} is ${num(bytes)} bytes, over 90% of Claude Code's 1 MiB limit for a hooks module file (1,048,576). Move whole pure blocks into a sibling module, as 0.7.147 and 0.7.149 did.`
}

/** The lines to print and the exit code. */
export function check(root) {
  const { files, errors } = reachedFiles(root)
  const out = []
  const err = []
  const width = Math.max(0, ...files.map(f => f.path.length))
  for (const f of files) {
    const room = LIMIT - f.bytes
    out.push(`${f.path.padEnd(width)}  ${num(f.bytes).padStart(9)} bytes  ${room >= 0 ? `${num(room).padStart(9)} left` : `over by ${num(-room)}`} under ${num(LIMIT)}`)
  }
  const over = files.filter(f => f.bytes > WARN_AT)
  for (const f of over) err.push(overMessage(f.path, f.bytes))
  err.push(...errors)
  return { out, err, code: errors.length ? 2 : over.length ? 1 : 0, files }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), '..'))
  const { out, err, code } = check(root)
  for (const l of out) console.log(l)
  for (const l of err) console.error(l)
  process.exit(code)
}
