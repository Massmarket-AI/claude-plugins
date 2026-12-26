#!/usr/bin/env node
// Writes plugins/massmarket-theme/hooks/backdrop-again.ts from backdrop.ts: the same scene with one constant a hair
// different, so the app takes it for new code and plays it after it stopped the first. Run it after editing backdrop.ts.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const at = name => fileURLToPath(new URL(`../plugins/massmarket-theme/hooks/${name}`, import.meta.url))
const LINE = 'const GRID = 0.09\n'
const AGAIN = 'const GRID = 0.0901\n'

export function again(source = readFileSync(at('backdrop.ts'), 'utf8')) {
  if (source.split(LINE).length !== 2) {
    throw new Error(`backdrop.ts must hold the line "${LINE.trim()}" once`)
  }

  return `// Written by scripts/theme-backdrop-again.mjs from backdrop.ts. Edit that file, then run the script.\n${source.replace(LINE, AGAIN)}`
}

export const written = () => readFileSync(at('backdrop-again.ts'), 'utf8')

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(at('backdrop-again.ts'), again())
}
