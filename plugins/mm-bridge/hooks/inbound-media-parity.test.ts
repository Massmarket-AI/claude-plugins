// (0.7.122) The page's "Pictures and files they sent" section, and the card's rows of the same lines (render_visual.py draws each as
// an `rp-att` row: an icon and the line). The check of the card against the page reads them as any other line of "Their message":
// never as an image (`IMAGE`, `holdsImage`), which would hold every such card back from standing in for the page. The card draws
// them as plain text rows: the pictures and videos themselves open beside the package (media.ts), never in the card.
import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'

import type { MmCard, MmCardTree } from '../types'
import { drawCard, readTree } from './card'
import { holdsImage, pageGap } from './card-parity'
import { INBOUND_MEDIA_PAIR } from './inbound-media-pair.test-helper'

const HEAD = '**Pictures and files they sent** (the pictures and videos open beside this package):'
const LINES = [
  'Picture from ZZ_media_from, Wed 12/10 4:44 PM: ZZ_media_pic.png, PNG, 214 KB (doc eeeeeeee)',
  'Video from ZZ_media_from, Wed 12/10 4:45 PM: ZZ_media_clip.mp4, MP4, 3.2 MB (doc eeeeeeee)',
  'File from ZZ_media_from, Wed 12/10 4:46 PM: ZZ_media_quote.pdf, PDF, not stored: download_failed (doc eeeeeeee)',
  '3 earlier ones are not listed here.',
]
const PAGE = INBOUND_MEDIA_PAIR.page
const treeOf = (): MmCardTree => readTree(JSON.parse(JSON.stringify(INBOUND_MEDIA_PAIR.tree))) as MmCardTree

type Node = { c?: string; r?: Array<{ s: string; c?: string }>; k?: Node[] }
/** The tree without the node whose words are this line. */
function without(tree: MmCardTree, line: string): MmCardTree {
  const cut = (nodes: Node[]): Node[] => nodes.filter(n => !(n.r ?? []).some(r => r.s === line)).map(n => (n.k ? { ...n, k: cut(n.k) } : n))
  return { ...tree, nodes: cut(tree.nodes as unknown as Node[]) as never }
}

type El = { type?: unknown; props?: Record<string, unknown> & { children?: unknown }; children?: unknown }
function walk(node: unknown, out: El[] = []): El[] {
  if (!node || typeof node !== 'object') return out
  if (Array.isArray(node)) {
    for (const n of node) walk(n, out)
    return out
  }
  const o = node as El
  out.push(o)
  walk(o.props?.children, out)
  walk(o.children, out)
  return out
}
function strings(node: unknown): string[] {
  if (typeof node === 'string') return [node]
  if (Array.isArray(node)) return node.flatMap(strings)
  if (node && typeof node === 'object') return strings((node as El).props?.children ?? (node as El).children)
  return []
}

describe('0.7.122 the page\'s pictures and files they sent, against the card', () => {
  test('the fixture is the page with the section, word for word as OW and render_pickup.py print it', () => {
    expect(PAGE).toContain(`\n${HEAD}\n- Picture from ZZ_media_from, Wed 12/10 4:44 PM: \`ZZ_media_pic.png\`, PNG, 214 KB (doc \`eeeeeeee\`)\n`)
    expect(PAGE).toContain('\n- 3 earlier ones are not listed here.\n')
    // the section's lines hold no markdown image and no src=, so nothing in them is media to the check
    expect(PAGE.slice(PAGE.indexOf(HEAD), PAGE.indexOf('earlier ones'))).not.toMatch(/!\[|src\s*=/i)
  })

  test('a card holding the same lines stands in for the page: pageGap is \'\', and nothing is an image', () => {
    const tree = treeOf()
    expect(tree.images ?? 0).toBe(0)
    expect(holdsImage(PAGE, tree)).toBe(false)
    expect(pageGap(PAGE, tree)).toBe('')
  })

  test('a card missing one of the lines does not: the line is named, so the section is checked, never skipped', () => {
    for (const line of LINES) expect(pageGap(PAGE, without(treeOf(), line)), line).toBe(`the page holds a line the card does not (${line.slice(0, 60)})`)
    expect(pageGap(PAGE, without(treeOf(), HEAD.replace(/\*\*/g, '')))).toBe(`the page holds a line the card does not (${HEAD.replace(/\*\*/g, '').slice(0, 60)})`)
  })

  test('the card draws each as a plain text row, its icon beside it: no picture, no video, no link', () => {
    const tree = treeOf()
    const card: MmCard = { packageId: tree.package_id ?? '', projectId: tree.project_id ?? '', client: 'ZZ_client', own: true, current: tree.package_sha256, tree, status: 'ready', at: 0 }
    const drawn = drawCard({ Box: 'Box', Text: 'Text', Button: 'Button', Link: 'Link', Svg: 'Svg', Markdown: 'Markdown' } as never, {
      card, marks: { signed: {} }, checked: { [tree.label]: 0 }, busy: false, checkMiss: null, now: 1_000_000,
      onSign: () => undefined, onCheck: () => undefined, onAsk: () => undefined, onPage: () => undefined, onDoc: () => undefined,
    })
    const all = walk(drawn)
    const texts = all.filter(e => e.type === 'Text').map(t => strings(t.props?.children ?? t.children).join(''))
    expect(texts.some(t => t.includes(HEAD.replace(/\*\*/g, '')))).toBe(true)
    for (const line of LINES) expect(texts.some(t => t.includes(line)), line).toBe(true)
    // the rows are words alone: no element draws a picture or plays anything, and no link opens one
    const media = all.filter(e => e.type !== 'Text' && e.type !== 'Box' && strings(e).some(s => LINES.some(l => s.includes(l))))
    expect(media).toEqual([])
    expect(all.filter(e => e.type === 'Markdown').map(e => String(e.props?.text ?? '')).join('\n')).not.toContain('ZZ_media_pic.png')
  })
})
