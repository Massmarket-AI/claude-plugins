// (0.7.177) Money calls (2026-12-27). The page prints "### Money calls" and the card draws it, but the check did not know the heading, so a
// package with money calls answered "card not ready" and the thread printed the whole page.
import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'

import type { MmCardNode, MmCardTree } from '../types'
import { readTree } from './card'
import { drawnText, pageGap } from './card-parity'
import { MONEY_CALLS_PAIR } from './money-calls-pairs.test-helper'

const { page } = MONEY_CALLS_PAIR
const treeOf = (tree: unknown) => readTree(JSON.parse(JSON.stringify(tree))) as MmCardTree
const LINES = [
  '- ✅ ZZ_money_ask_one: free, 1.5 hours. "ZZ_money_quote_one stands"',
  '- ⛔ ZZ_money_ask_two: credit $150. Not in the reply as it stands: point it at the new words.',
  '- ⚠️ A concession on draft 1 has no money call: add one.',
]

describe('0.7.177 money calls: the card holds the page', () => {
  test('the page prints one that stands, one whose words are gone and a concession with no call', () => {
    expect(page).toContain(['### Money calls', ...LINES].join('\n'))
  })

  test('the card with the section has no gap', () => {
    expect(pageGap(page, treeOf(MONEY_CALLS_PAIR.tree))).toBe('')
  })

  test('a card without the section is a gap', () => {
    const tree = treeOf(MONEY_CALLS_PAIR.tree)
    const isMoney = (n: MmCardNode) => /\brp-sec\b/.test(n.c ?? '') && drawnText((n.k ?? []).slice(0, 1)).includes('Money calls')
    expect(tree.nodes.filter(isMoney).length).toBe(1)
    expect(pageGap(page, { ...tree, nodes: tree.nodes.filter(n => !isMoney(n)) })).toBe('the page holds a section the card does not (Money calls)')
  })

  test('a card that lacks a single line of it, or says another amount, is a gap', () => {
    const drawn = JSON.stringify(MONEY_CALLS_PAIR.tree)
    for (const [was, now] of [
      ['ZZ_money_ask_one: free, 1.5 hours.', 'ZZ_money_ask_one: free, 2.5 hours.'],
      ['ZZ_money_ask_two: credit $150.', 'ZZ_money_ask_two: credit $15.'],
      ['A concession on draft 1 has no money call: add one.', 'gone'],
    ] as const) {
      expect(drawn.split(was).length).toBe(2)
      expect(`${was} ${pageGap(page, treeOf(JSON.parse(drawn.replace(was, () => now)))) === '' ? 'no gap' : 'a gap'}`).toBe(`${was} a gap`)
    }
  })
})
