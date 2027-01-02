import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'

import type { MmCard, MmCardTree } from '../types'
import { drawCard, readTree, type CardDraw } from './card'
import { drawnText, pageGap } from './card-parity'
import { TEXT_PAIRS } from './phone-text-pairs.test-helper'

/*
 * A plain text from Rob's phone on the card (follow-up step imessage_text; Rob, 2026-12-24: "Yes, plain text"): the words in a blue
 * bubble, who gets them and from which number, and no button of its own.
 */

const ELS = { Box: 'Box', Text: 'Text', Button: 'Button', Link: 'Link', Svg: 'Svg' } as never
const pair = () => {
  const p = TEXT_PAIRS.text
  if (!p) throw new Error('no pair')
  return { page: p.page, tree: readTree(JSON.parse(JSON.stringify(p.tree))) as MmCardTree }
}

function labels(node: unknown, out: string[] = []): string[] {
  if (!node || typeof node !== 'object') return out
  if (Array.isArray(node)) {
    for (const n of node) labels(n, out)
    return out
  }
  const o = node as { props?: Record<string, unknown>; children?: unknown }
  if (typeof o.props?.label === 'string') out.push(o.props.label)
  labels(o.props?.children, out)
  labels(o.children, out)
  return out
}

describe('a text from Rob\'s phone', () => {
  test('the page and the card agree', () => {
    const { page, tree } = pair()
    expect(page).toContain('Text from Rob\'s phone')
    expect(pageGap(page, tree)).toBe('')
  })

  test('a word of the text changed on the card alone is a gap', () => {
    const { page, tree } = pair()
    const changed = JSON.parse(JSON.stringify(tree).replaceAll('make sense', 'ZZ_other words')) as MmCardTree
    expect(pageGap(page, changed)).toContain('the page holds a line the card does not')
  })

  test('the card says why this person is warm and which number the words come from', () => {
    const words = drawnText(pair().tree.nodes)
    expect(words).toContain('Why a text from Rob\'s phone:')
    expect(words).toContain('iMessage first, only if they have not written since')
    expect(words).toContain('Someone without iMessage gets the same words from our business number instead')
  })

  test('it has no recording to make, and the go is open', () => {
    const { tree } = pair()
    const card = { packageId: tree.package_id, projectId: tree.project_id, client: 'Sam Test', own: true, current: tree.package_sha256, tree, status: 'ready', at: 0 } as MmCard
    const d = { card, marks: { signed: {} }, checked: { [tree.label]: 0 }, busy: false, checkMiss: null, now: 1_000_000, onSign: () => undefined, onCheck: () => undefined, onAsk: () => undefined, onPage: () => undefined } as unknown as CardDraw
    const drawn = labels(drawCard(ELS, d))
    expect(drawn.length).toBeGreaterThan(0)
    expect(drawn.filter(l => /recording/i.test(l))).toEqual([])
    expect(tree.can_sign).toBe(true)
  })
})
