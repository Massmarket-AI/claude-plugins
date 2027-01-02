// (0.7.183) How we met them (Rob, 2026-12-27: "id like reply packages from new people to show where we found them and
// their post, our outreach to them before their response so im fully filled in."). A person's first package carries
// "### How we met them"; the card must hold every line of it, or `mm card` answers not ready and the thread prints the
// whole page instead.
import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'

import type { MmCardTree } from '../types'
import { readTree } from './card'
import { contentPieces, pageGap } from './card-parity'
import { HOW_WE_MET_PAIRS } from './how-we-met-pairs.test-helper'

const HEADING = '### How we met them'
const treeOf = (tree: unknown) => readTree(JSON.parse(JSON.stringify(tree))) as MmCardTree
describe('0.7.183 how we met them: the card holds the page', () => {
  test('the pairs carry the block', () => {
    expect(Object.keys(HOW_WE_MET_PAIRS)).toEqual(['every part', 'they wrote first', 'nothing found'])
  })
  for (const name of Object.keys(HOW_WE_MET_PAIRS)) {
    test(name, () => {
      const p = HOW_WE_MET_PAIRS[name]
      expect(contentPieces(p.page).length).toBeGreaterThan(5)
      expect(p.page).toContain(HEADING)
      expect(pageGap(p.page, treeOf(p.tree))).toBe('')
    })
  }

  test('a card that lacks the block is a gap, and so is one that lacks a single line of it', () => {
    const p = HOW_WE_MET_PAIRS['every part']
    expect(pageGap(p.page, treeOf(HOW_WE_MET_PAIRS['they wrote first'].tree))).not.toBe('')
    const markers = [...new Set(p.page.match(/ZZ_met_\w+/g) ?? [])]
    expect(markers.length).toBeGreaterThan(5)
    for (const marker of markers) {
      const without = JSON.parse(JSON.stringify(p.tree).split(marker).join('gone'))
      expect(`${marker}: ${pageGap(p.page, treeOf(without)) === '' ? 'no gap' : 'a gap'}`).toBe(`${marker}: a gap`)
    }
  })
})
