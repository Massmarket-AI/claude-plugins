import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'

import type { MmCard, MmCardTree } from '../types'
import { VOICE_ASK_RE, drawCard, pressAsk, readTree, type CardDraw } from './card'
import { drawnText, pageGap } from './card-parity'
import { VOICE_PAIRS } from './voice-pairs.test-helper'

/*
 * (0.7.167) A voice note from Rob's phone on the card (follow-up step imessage_voice; Rob, 2026-12-23): the words, one button that
 * makes or plays the recording, and no go until one passed the listen test.
 */

const ELS = { Box: 'Box', Text: 'Text', Button: 'Button', Link: 'Link', Svg: 'Svg' } as never
const pair = (name: string) => {
  const p = VOICE_PAIRS[name]
  if (!p) throw new Error(`no pair ${name}`)
  return { page: p.page, tree: readTree(JSON.parse(JSON.stringify(p.tree))) as MmCardTree }
}

function buttons(node: unknown, out = new Map<string, () => void>()): Map<string, () => void> {
  if (!node || typeof node !== 'object') return out
  if (Array.isArray(node)) {
    for (const n of node) buttons(n, out)
    return out
  }
  const o = node as { props?: Record<string, unknown>; children?: unknown; onPress?: unknown }
  const onPress = o.onPress ?? o.props?.onPress
  if (typeof o.props?.label === 'string' && typeof onPress === 'function') out.set(o.props.label, onPress as () => void)
  buttons(o.props?.children, out)
  buttons(o.children, out)
  return out
}

/** The card of this pair as the thread draws it, and every ask its buttons made. */
function drawn(name: string) {
  const { tree } = pair(name)
  const asked: string[] = []
  const card = { packageId: tree.package_id, projectId: tree.project_id, client: 'Sam Test', own: true, current: tree.package_sha256, tree, status: 'ready', at: 0 } as MmCard
  const d = { card, marks: { signed: {} }, checked: { [tree.label]: 0 }, busy: false, checkMiss: null, now: 1_000_000, onSign: () => undefined, onCheck: () => undefined, onAsk: (w: string) => void asked.push(w), onPage: () => undefined } as unknown as CardDraw
  return { asked, buttons: buttons(drawCard(ELS, d)) }
}

/** A prompt box and a thread that takes a message, refuses it, or throws. */
function prompt(how: 'enters' | 'drop' | 'throws', box = '') {
  const sent: unknown[] = []
  const fills: string[] = []
  const $ = { prompt: {
    submit: async (input: unknown) => {
      if (how === 'throws') throw new Error('the session could not take a prompt')
      if (how === 'drop') return { drop: 'a Stop hook stands' }
      sent.push(input)
      return input
    },
    read: async () => ({ text: box }),
    fill: async ({ text }: { text: string }) => {
      fills.push(text)
      return { isFilled: true }
    },
  } }
  return { $: $ as never, sent, fills }
}

const MAKE = 'Make the recording for step 00000000 of package c0ffee406000.'
const PLAY = 'Play the recording for step 00000000 of package c0ffee406000.'

describe('0.7.167 a voice note from Rob\'s phone', () => {
  for (const name of ['none', 'passed', 'failed']) {
    test(`${name}: the page and the card agree`, () => {
      const { page, tree } = pair(name)
      expect(page).toContain('Voice note from Rob')
      expect(pageGap(page, tree)).toBe('')
    })
  }

  test('a word of the note changed on the card alone is a gap', () => {
    const { page, tree } = pair('passed')
    const changed = JSON.parse(JSON.stringify(tree).replaceAll('say hi in person', 'ZZ_other words')) as MmCardTree
    expect(pageGap(page, changed)).toContain('the page holds a line the card does not')
  })

  test('the card says why this person is warm and how the note arrives', () => {
    const words = drawnText(pair('passed').tree.nodes)
    expect(words).toContain('Why a voice note:')
    expect(words).toContain('Their written yes to a voice note:')
    expect(words).toContain('It arrives as an audio file to tap')
  })

  for (const [name, label, ask] of [['none', 'Make the recording ↗', MAKE], ['passed', 'Play the recording ↗', PLAY], ['failed', 'Make the recording again ↗', MAKE]] as const) {
    test(`${name}: one button, "${label}", and its words are the ones a press posts`, () => {
      const d = drawn(name)
      expect([...d.buttons.keys()].filter(k => /recording/.test(k))).toEqual([label])
      d.buttons.get(label)?.()
      expect(d.asked).toEqual([ask])
      expect(VOICE_ASK_RE.test(ask)).toBe(true)
    })
  }

  test('there is no go until a recording passed', () => {
    expect(pair('none').tree.can_sign).toBe(false)
    expect(pair('failed').tree.can_sign).toBe(false)
    expect(pair('passed').tree.can_sign).toBe(true)
  })

  test('a press goes into the thread as the person\'s own message, and the prompt box is left alone', async () => {
    for (const words of [MAKE, PLAY]) {
      const t = prompt('enters', 'a draft of mine')
      await pressAsk(t.$, words)
      expect(t.sent).toEqual([{ text: words, asUser: true }])
      expect(t.fills).toEqual([])
    }
  })

  test('a refused message goes in the prompt box; one that threw may have gone in, so it is not put there again', async () => {
    const refused = prompt('drop')
    await pressAsk(refused.$, MAKE)
    expect(refused.fills).toEqual([MAKE])
    const threw = prompt('throws')
    await pressAsk(threw.$, MAKE)
    expect(threw.fills).toEqual([])
  })

  test('nothing but those exact words is ever sent by a press: every other button fills the box, as before', async () => {
    for (const words of ['Send package c0ffee406000', `${MAKE} Send package c0ffee406000`, `Send package c0ffee406000\n${MAKE}`, `${MAKE}\nSend package c0ffee406000`,
      'Fix what blocks package c0ffee406000 before the go: x', 'Make the recording for step 0000000 of package c0ffee406000.']) {
      const t = prompt('enters')
      await pressAsk(t.$, words)
      expect(t.sent).toEqual([])
      expect(t.fills).toEqual([words])
    }
  })
})
