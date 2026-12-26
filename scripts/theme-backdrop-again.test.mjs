import assert from 'node:assert/strict'
import { test } from 'node:test'

import { again, written } from './theme-backdrop-again.mjs'

test('the second backdrop file is the first one with a single number changed', () => {
  assert.equal(written(), again(), 'run: node scripts/theme-backdrop-again.mjs')
})

test('a backdrop.ts without the line it changes is refused', () => {
  assert.throws(() => again('const GRID = 0.1\n'), /must hold the line/)
})
