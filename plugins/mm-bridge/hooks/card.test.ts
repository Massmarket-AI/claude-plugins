import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'

import type { MmCard, MmCardMarks, MmCardTree } from '../types'
import {
  CHECK_BUTTON, CHECK_DRAFT, CHECK_TYPE, FEEDBACK_LABEL, FEEDBACK_MAX, FEEDBACK_PLACEHOLDER, FEEDBACK_SAID, FEEDBACK_SUBMIT, FEEDBACK_TEXT, NOT_DRAWN, NO_CARD, NO_OWNER_CHECK, SAMPLE_GAP, SIGNED_NOTE, SIGN_FILL_MS, SIGN_VALID_MS, THREAD_CHECKING, THREAD_NOT_CHECKED, askedOf, busyOf, canChange, cardDrawable, cardVerdict, checkMissOf, checkedOf, copyCheck, currentOf, drawCard, feedbackOf, fnv1a, holdOf, holdText, isChecked, isFresh, marksOf, noteAsked, noteCurrent, notePending, noteVersion, prepareCard, pressAsk, pressCheck, pressFeedback, pressSign, readTree,
  drawHref, printedTags, refreshCard, sha256Hex, signOf, signatureLine, signatureSvg, standing, turnBegan, turnEnded, turnMark, type CardDraw,
} from './card'
import { PRESS_WAIT_MS, PROCEED_CLOSING, SIGN_BUTTON, SIGN_CAPTION, closesOnly, feedbackTextOf, goKindOf, goWordsOf, proceedsPlan, sendGo, type SignLog } from './card'
import { verify } from './ed25519'
import { forgetPressKeys, postPress, pressKeyOf, pressMessage, type Press } from './press'
import { PRESS_HOME, pressWorld } from './press-fake.test-helper'
import { drawnText, pageGap } from './card-parity'
import { CARD_PAIRS } from './card-pairs.test-helper'
import { NEXT_LABEL as NEXT, NEXT_PAGE, NEXT_SHA, NEXT_TREE, SMS_PAGE, SMS_TREE } from './card-fixture.test-helper'
import { ME, fakeApp, hooks, mm, pid, press } from './fake-app.test-helper'
import { CARD_NOT_SHOWN, DRAW_FAILED, EARLIER_WAIT_MS, LOOK_AGAIN_MAX, LOOK_AGAIN_MS, RESULT_HINT, RESULT_HINT_BELOW, ROW_AGAIN, ROW_BELOW, ROW_FAILURES_MAX, ROW_GONE, ROW_LEFT, ROW_REPLACED, ROW_REPLACED_PANE, SHOWN_WAIT_MS, firstRowFailure, noteCardAnswer, resetShown, sameVersion, withViewer } from './register'
import { viewerSentence } from './media'
import { transcriptPath } from './threads'
import type { Feed } from './queue'

const tree = (): MmCardTree => readTree(JSON.parse(JSON.stringify(SMS_TREE))) as MmCardTree
const SHA = SMS_TREE.package_sha256
const LABEL = SMS_TREE.label
const OTHER = 'f'.repeat(64)

/** A card in this thread's pane, as the bridge writes it after a pickup read. */
const cardOf = (over: Partial<MmCard> = {}): MmCard => ({
  packageId: SMS_TREE.package_id, projectId: SMS_TREE.project_id, client: 'Example Dental', own: true, current: SHA, tree: tree(), status: 'ready', at: 0, ...over,
})

const TRANSCRIPT = 'c0ffee00-1111-4222-8333-444444444444'
const HOME = '/home/someone'
const SIGNED_FILE = `${HOME}/.claude/mm-hooks/card-signed.jsonl`

/** Every string the drawing holds, in order (the elements are the fake's: plain data, children nested). */
function texts(node: unknown, out: string[] = []): string[] {
  if (node === null || node === undefined || node === false) return out
  if (typeof node === 'string') {
    out.push(node)
    return out
  }
  if (Array.isArray(node)) {
    for (const n of node) texts(n, out)
    return out
  }
  if (typeof node === 'object') {
    const o = node as { props?: Record<string, unknown>; children?: unknown }
    if (typeof o.props?.label === 'string') out.push(`[${o.props.label}]`)
    texts(o.props?.children, out)
    texts(o.children, out)
  }
  return out
}

/** The buttons of a drawing, by label. */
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

const ELS = { Box: 'Box', Text: 'Text', Button: 'Button', Link: 'Link', Svg: 'Svg' } as never

/** (0.7.36) A drawing with this thread's check of the card on record: the wait for it has tests of its own, at the end of this file. */
const drawChecked = (d: Omit<CardDraw, 'checked' | 'busy' | 'checkMiss' | 'onCheck'>) => drawCard(ELS, { checked: { [d.card.tree?.label ?? '']: 0 }, busy: false, checkMiss: null, onCheck: () => undefined, ...d })
/** (0.7.36) Every package these tests draw: a thread starts with its check on record, and a test of the wait takes it away. */
const ALL_CHECKED = Object.fromEntries([LABEL, ...Object.values(CARD_PAIRS).map(p => (p.tree as { label: string }).label)].map(label => [label, 0]))

/** A thread's `$` for the card alone: its state, a clock whose timers run when told, and a prompt box. */
function thread(box = '') {
  const state = new Map<string, unknown>([['cardChecked', ALL_CHECKED]])
  const timers: Array<{ at: number; fn: () => unknown }> = []
  let time = 1_000_000
  const fills: string[] = []
  /** (0.7.41) What went into the thread as the person's own message: a press's go. */
  const gos: string[] = []
  const files = new Map<string, string>()
  const ran: string[][] = []
  const notes: string[] = []
  /** (0.7.36) What a press appended to the transcript, and the order of the record, the note and the words. */
  const appends: unknown[] = []
  const order: string[] = []
  /** What the page read gives a press, what the renderer draws on this computer, and how an append goes. */
  const now = { page: { markdown: SMS_PAGE as string | null, sha: SHA as string | null }, render: JSON.stringify(SMS_TREE), session: TRANSCRIPT, os: undefined as string | undefined, append: 'stores' as 'stores' | 'throws' | 'denied', agents: [] as Array<{ id: string; status: string; teammateId?: string }> | 'throws', held: true as boolean | (() => boolean), submit: 'enters' as 'enters' | 'drop' | 'throws' }
  /** (0.7.41) Every submit with its options, as the press made it. */
  const submits: Array<Record<string, unknown>> = []
  const $ = {
    session: {
      id: async () => now.session,
      append: async (args: unknown) => {
        if (now.append === 'throws') throw new Error('a run no plugin may shape')
        if (now.append === 'denied') return { deny: 'a plugin above refused it' }
        appends.push(args)
        order.push('note')
        return { message: {}, uuid: 'row-1' }
      },
    },
    env: { get: async (name: string) => ({ HOME, OS: now.os })[name] },
    agent: {
      list: async () => {
        if (now.agents === 'throws') throw new Error('the list could not be read')
        return now.agents
      },
    },
    fs: {
      read: async (path: string) => {
        const text = files.get(path)
        if (text === undefined) throw new Error('ENOENT')
        return text
      },
      write: async (path: string, text: string) => {
        files.set(path, text)
        if (path === SIGNED_FILE) order.push('record')
      },
      stat: async (path: string) => {
        const text = files.get(path)
        if (text === undefined) throw new Error(`ENOENT: no such file or directory, stat '${path}'`)
        return { kind: 'file', size: text.length, mtimeMs: 0, isLink: false }
      },
    },
    state: {
      get: async (ref: { key: string }) => ({ value: state.get(ref.key), version: 1 }),
      set: async (ref: { key: string }, value: unknown) => {
        state.set(ref.key, value)
        return { isSet: true, version: 2 }
      },
    },
    clock: {
      now: async () => time,
      after: async (ms: number, fn: () => unknown) => void timers.push({ at: time + ms, fn }),
    },
    prompt: {
      read: async () => ({ text: box, cursor: 0 }),
      fill: async (input: { text: string }) => {
        fills.push(input.text)
        order.push('words')
        if (/^(?:Send|Close) package [0-9a-f]{12}$/.test(box.trim())) box = input.text
        return { isFilled: true, text: input.text, cursor: input.text.length }
      },
      submit: async (input: { text: string }) => {
        submits.push({ ...input })
        if (now.submit === 'throws') throw new Error('the session could not take a prompt')
        if (now.submit === 'drop') return { drop: 'a Stop hook stands' }
        gos.push(input.text)
        order.push('go')
        return { text: input.text }
      },
    },
    process: {
      run: async (argv: string[]) => {
        ran.push(argv)
        return { exitCode: 0, stdout: now.render, stderr: '' }
      },
    },
  }
  return {
    $: $ as never,
    state,
    fills,
    gos,
    submits,
    box: () => box,
    files,
    ran,
    notes,
    appends,
    order,
    now,
    setTime: (at: number) => {
      time = at
    },
    log: { home: HOME, note: async (line: string) => void notes.push(line), readPage: async () => now.page, held: async () => (typeof now.held === 'function' ? now.held() : now.held) },
    advance: async (ms: number) => {
      time += ms
      const due = timers.filter(x => x.at <= time)
      for (const t of due) timers.splice(timers.indexOf(t), 1)
      for (const t of due) await t.fn()
    },
  }
}

describe('0.7.26 the card the renderer draws, read and checked here', () => {
  test('the fingerprint is the renderer\'s FNV-1a over UTF-8, accents, curly quotes, CJK, emoji and line breaks included', () => {
    // the values render_visual.py's fp() gives for the same strings
    expect(fnv1a('')).toBe('811c9dc5')
    expect(fnv1a('Hi Dana')).toBe('3054a788')
    expect(fnv1a('café ✓')).toBe('c8c613d2')
    expect(fnv1a('“quoted” — 日本 😀')).toBe('a3f299f1')
    expect(fnv1a('line one\nline two')).toBe('6917dbef')
  })

  test('the renderer\'s tree for the synthetic text package reads whole, passes the copy check and offers its signature', () => {
    const t = tree()
    expect(t.package_sha256).toBe(SHA)
    expect(t.label).toBe(LABEL)
    expect(t.blocks).toBe(12)
    expect(copyCheck(t)).toBe(true)
    expect(signOf(t)).toEqual({ label: LABEL, signer: 'Test Signer' })
  })

  test('one changed word, or a block left out, fails the copy check', () => {
    const changed = tree()
    const bubble = JSON.stringify(changed).replace('Saturday 9 to 1 shows on it.', 'Saturday 9 to 2 shows on it.')
    expect(copyCheck(readTree(JSON.parse(bubble)) as MmCardTree)).toBe(false)
    const fewer = tree()
    fewer.blocks += 1
    expect(copyCheck(fewer)).toBe(false)
  })

  test('anything the renderer did not write is refused: another version, a tag that is not the hash\'s, a script link', () => {
    expect(readTree({ ...SMS_TREE, v: 2 })).toBeNull()
    expect(readTree({ ...SMS_TREE, nodes: [{ sign: { label: 'nothex', signer: 'x' } }] })).toBeNull()
    expect(readTree({ ...SMS_TREE, label: '0123456789ab' })?.label).toBe('')
    const link = readTree({ ...SMS_TREE, nodes: [{ r: [{ s: 'open', href: 'javascript:alert(1)' }] }] })
    expect(link?.nodes[0]?.r?.[0]).toEqual({ s: 'open' })
    expect(readTree(null)).toBeNull()
    expect(readTree('{}')).toBeNull()
  })

  test('fresh only when drawn from the package as it stands: OW\'s full hash, or the 12 of a page drawn on this computer', () => {
    expect(isFresh(tree(), SHA)).toBe(true)
    expect(isFresh(tree(), LABEL)).toBe(true)
    expect(isFresh(tree(), OTHER)).toBe(false)
    expect(isFresh(tree(), 'ffffffffffff')).toBe(false)
    expect(isFresh(tree(), null)).toBe(false)
    expect(isFresh(null, SHA)).toBe(false)
    // the pickup read's hash wins over the page's own tag
    noteCurrent('11111111-1111-4111-8111-111111111111', OTHER)
    expect(currentOf('11111111-1111-4111-8111-111111111111', `# A\n\nPackage \`${LABEL}\`.`)).toBe(OTHER)
    expect(currentOf('22222222-2222-4222-8222-222222222222', `# A\n\nOne go sends 1 item. Package \`${LABEL}\`.`)).toBe(LABEL)
    expect(currentOf('33333333-3333-4333-8333-333333333333', null)).toBeNull()
  })
})

describe('0.7.26 when the pane offers the signature box', () => {
  const marks = () => ({ signed: {} })

  test('only with every hold clear, and each hold says why', () => {
    expect(holdOf(cardOf())).toBe('')
    expect(holdOf(cardOf({ current: OTHER }))).toBe('stale')
    expect(holdOf(cardOf({ own: false }))).toBe('not-own')
    expect(holdOf(cardOf({ gap: 'the page holds a line the card does not (x)' }))).toBe('page')
    const drift = tree()
    ;(drift.nodes[1]?.k?.[0]?.r?.[0] as { s: string }).s += ' (edited)'
    expect(holdOf(cardOf({ tree: drift }))).toBe('drift')
    expect(holdText('stale', cardOf({ current: OTHER }), LABEL)).toBe(`This card was drawn from package ${LABEL}; the package is now ffffffffffff. Drawing it again…`)
    expect(holdText('not-own', cardOf(), LABEL)).toBe("Sign in Example Dental's own thread. This card is here to read.")
    expect(holdText('drift', cardOf(), LABEL)).toBe('This view does not match the stored drafts, so signing is off here. Go by the page printed in the thread.')
    // (0.7.46) a page gap is only ever on the version as it stands: it says so and names the gap, never the drift words
    expect(holdText('page', cardOf({ gap: 'the page holds a line the card does not (x)' }), LABEL)).toBe(
      'This card is the package as it stands now, but it cannot stand in for the page: the page holds a line the card does not (x). Signing is off here. Go by the page printed in the thread.',
    )
    expect(holdText('page', cardOf({ gap: 'the page holds a line the card does not (x)' }), LABEL)).not.toContain('stored drafts')
  })

  test('(0.7.33) no page need be printed here: the box opens on a fresh card of the thread\'s own client', () => {
    const drawn = drawChecked({ card: cardOf(), marks: marks(), now: 0, onSign: () => undefined, onAsk: () => undefined, onPage: () => undefined })
    expect([...buttons(drawn).keys()]).toContain('✍  Click to sign and send')
    expect(texts(drawn).join(' ')).not.toContain('Signing opens once')
  })

  test('(0.7.33) the page holds a line the card does not: the box stays closed, and the note says to go by the page the thread prints', () => {
    const drawn = drawChecked({ card: cardOf({ gap: 'the page holds a line the card does not (x)' }), marks: marks(), now: 0, onSign: () => undefined, onAsk: () => undefined, onPage: () => undefined })
    expect([...buttons(drawn).keys()]).not.toContain('✍  Click to sign and send')
    expect(texts(drawn).join(' ')).toContain('Go by the page printed in the thread.')
  })

  test('(0.7.33) a card that could not be drawn: the pane says one plain line, never the error or a path', () => {
    const raw = 'Traceback: /Users/someone/.claude/skills/client-reply-prep/scripts/render_visual.py line 12'
    const drawn = drawChecked({ card: cardOf({ tree: null, status: 'failed', error: raw }), marks: marks(), now: 0, onSign: () => undefined, onAsk: () => undefined, onPage: () => undefined })
    expect(texts(drawn)).toEqual([NOT_DRAWN])
    expect(NOT_DRAWN).toBe('The card could not be drawn on this computer. Your thread prints the whole package instead.')
    // nor when a card older than the package stays drawn
    const stale = holdText('stale', cardOf({ current: OTHER, status: 'failed', error: raw }), LABEL)
    expect(stale).toBe(`This card was drawn from package ${LABEL}; the package is now ffffffffffff, and it could not be drawn again here. Go by the page printed in the thread.`)
  })

  test('the renderer\'s own holds stay: a card it drew with no signature box offers none here either', () => {
    const held = tree()
    const go = held.nodes.at(-1) as { k: Array<{ k?: unknown[] }> }
    go.k = [go.k[0] as never, { c: 'rp-banner rp-bad', r: [{ s: 'Not ready for the go: 1 of 2 questions are not answered in the drafts.' }] }, { btn: 'Fix these first ↗', ask: `Fix what blocks package ${LABEL} before the go.` }] as never
    expect(signOf(held)).toBeNull()
    expect(holdOf(cardOf({ tree: held }), marks())).toBe('no-sign')
    const drawn = drawChecked({ card: cardOf({ tree: held }), marks: marks(), now: 0, onSign: () => undefined, onAsk: () => undefined, onPage: () => undefined })
    expect(texts(drawn).join(' ')).toContain('Not ready for the go')
    expect([...buttons(drawn).keys()]).not.toContain('✍  Click to sign and send')
    expect([...buttons(drawn).keys()]).toContain('Fix these first ↗')
  })

  test('drawn: the client\'s text, our reply, the checks and the box, with the go one press sends', () => {
    const drawn = drawChecked({ card: cardOf(), marks: marks(), now: 0, onSign: () => undefined, onAsk: () => undefined, onPage: () => undefined })
    const all = texts(drawn).join('\n')
    expect(all).toContain('Hi! Is the new booking link live yet? Do Saturday slots show?')
    expect(all).toContain('Hi Dana, yes, the new booking link is live now: example.com/book. Saturday 9 to 1 shows on it. Book a test slot and tell us if anything looks off.')
    expect(all).toContain('Is the new booking link live yet?')
    expect(all).toContain(`One go sends 1 item. Package ${LABEL}.`)
    // (0.7.40) no Changes field in this drawing (no Input, no handler), so the caption names the chat box alone
    expect(all).toContain(`One press signs and sends: "Send package ${LABEL}" goes to your thread as your go, and it sends the package. Changes go in the chat box.`)
    expect([...buttons(drawn).keys()]).toContain('✍  Click to sign and send')
  })

  test('a changed package: the card stays drawn, without the box, saying the package moved on', () => {
    const drawn = drawChecked({ card: cardOf({ current: OTHER, status: 'rendering' }), marks: marks(), now: 0, onSign: () => undefined, onAsk: () => undefined, onPage: () => undefined })
    expect([...buttons(drawn).keys()]).not.toContain('✍  Click to sign and send')
    expect(texts(drawn).join(' ')).toContain(`This card was drawn from package ${LABEL}; the package is now ffffffffffff.`)
  })
})

describe('0.7.26 signing: the name, the envelope, then (0.7.41) exactly the go sent into the thread, never a client send', () => {
  test('(0.7.41) a press records the signature; when the envelope has flown, "Send package <12>" goes into the thread as the person\'s own message, once, with nothing in the prompt box', async () => {
    const t = thread()
    t.state.set('card', cardOf())
    t.state.set('cardMarks', { signed: {} })
    await pressSign(t.$, LABEL, t.log)
    const signed = (t.state.get('cardMarks') as { signed: Record<string, { signer: string; filled?: string }> }).signed[LABEL]
    expect(signed?.signer).toBe('Test Signer')
    expect(signed?.filled).toBeUndefined()
    expect(t.gos).toEqual([])
    await t.advance(SIGN_FILL_MS - 1)
    expect(t.gos).toEqual([])
    await t.advance(1)
    // exactly the go, as the person's own words (the model reads it bare), and no Enter: nothing is put in the prompt box
    expect(t.submits).toEqual([{ text: `Send package ${LABEL}`, asUser: true }])
    expect(t.gos).toEqual([`Send package ${LABEL}`])
    expect(t.fills).toEqual([])
    // record, note, then the go: always in that order
    expect(t.order).toEqual(['record', 'note', 'go'])
    expect((t.state.get('cardMarks') as { signed: Record<string, { filled?: string }> }).signed[LABEL]?.filled).toBe('sent')
    const drawn = texts(drawChecked({ card: t.state.get('card') as MmCard, marks: t.state.get('cardMarks') as never, now: 1_000_000 + 10_000, onSign: () => undefined, onAsk: () => undefined, onPage: () => undefined })).join(' ')
    expect(drawn).toContain(`Sealed and sent: your go for Package ${LABEL} is in the thread, and it is sending the package now.`)
    expect(drawn).not.toContain('Press Enter')
    // a second press does nothing
    await pressSign(t.$, LABEL, t.log)
    await t.advance(SIGN_FILL_MS)
    expect(t.gos).toEqual([`Send package ${LABEL}`])
  })

  test('(0.7.41) a message the engine refuses falls back to the prompt box as before (Press Enter, or what to type over a draft); one that throws leaves the box alone', async () => {
    for (const [how, box, filled, said] of [
      ['drop', '', 'filled', `Sealed, but the go did not reach your thread, so "Send package ${LABEL}" is in your prompt box. Press Enter to send it.`],
      ['drop', 'a note I was writing', 'draft', `Sealed, but the go did not reach your thread and your prompt box holds a draft, so type: Send package ${LABEL}`],
      // (review of 0.7.41) a throw may have gone in before it failed: nothing in the box, and type it only if it does not show
      ['throws', '', 'unsure', `Sealed. If "Send package ${LABEL}" does not show in your thread, type it there.`],
    ] as const) {
      const t = thread(box)
      t.now.submit = how
      t.state.set('card', cardOf())
      t.state.set('cardMarks', { signed: {} })
      await pressSign(t.$, LABEL, t.log)
      await t.advance(SIGN_FILL_MS)
      expect(t.gos, how).toEqual([])
      expect(t.fills, how).toEqual(filled === 'filled' ? [`Send package ${LABEL}`] : [])
      const m = t.state.get('cardMarks') as MmCardMarks
      expect(m.signed[LABEL]?.filled, how).toBe(filled)
      expect(texts(drawChecked({ card: t.state.get('card') as MmCard, marks: m, now: 1_000_000 + 10_000, onSign: () => undefined, onAsk: () => undefined, onPage: () => undefined })).join(' '), how).toContain(said)
    }
  })

  test('(0.7.41) two clicks a few milliseconds apart are one press: one record, one note, one go', async () => {
    const t = thread()
    t.state.set('card', cardOf())
    t.state.set('cardMarks', { signed: {} })
    await Promise.all([pressSign(t.$, LABEL, t.log), pressSign(t.$, LABEL, t.log)])
    await t.advance(SIGN_FILL_MS)
    expect(t.files.get(SIGNED_FILE)?.trim().split('\n')).toHaveLength(1)
    expect(t.appends).toHaveLength(1)
    expect(t.gos).toEqual([`Send package ${LABEL}`])
  })

  test('(0.7.41) the exact go an older press left in the prompt box is cleared once the go is sent, so it can never be sent twice', async () => {
    const t = thread(`Send package ${LABEL}`)
    t.state.set('card', cardOf())
    t.state.set('cardMarks', { signed: {} })
    await pressSign(t.$, LABEL, t.log)
    await t.advance(SIGN_FILL_MS)
    expect(t.gos).toEqual([`Send package ${LABEL}`])
    expect(t.fills).toEqual([''])
    expect(t.box()).toBe('')
  })

  test('(0.7.41) a draft of the person\'s in the box is never written over or touched: the go is sent beside it', async () => {
    const t = thread('a note I was writing')
    t.state.set('card', cardOf())
    t.state.set('cardMarks', { signed: {} })
    await pressSign(t.$, LABEL, t.log)
    await t.advance(SIGN_FILL_MS)
    expect(t.gos).toEqual([`Send package ${LABEL}`])
    expect(t.fills).toEqual([])
    expect(t.box()).toBe('a note I was writing')
    const m = t.state.get('cardMarks') as { signed: Record<string, { filled?: string }> }
    expect(m.signed[LABEL]?.filled).toBe('sent')
  })

  test('(0.7.40) the thread starts a turn while the envelope flies: nothing is sent, the signature is dropped, and the box comes back for a new one once the turn ends', async () => {
    const t = thread()
    t.state.set('card', cardOf())
    t.state.set('cardMarks', { signed: {} })
    await pressSign(t.$, LABEL, t.log)
    // the record and the note as always, in that order
    expect(t.order).toEqual(['record', 'note'])
    expect(t.files.get(SIGNED_FILE)?.trim().split('\n')).toHaveLength(1)
    expect(t.appends).toHaveLength(1)
    t.state.set('cardBusy', true)
    await t.advance(SIGN_FILL_MS)
    expect(t.fills).toEqual([])
    expect(t.submits).toEqual([])
    const m = t.state.get('cardMarks') as MmCardMarks
    // nothing stands for the tag: the signature is dropped, never left as a stale one that holds the box shut
    expect(m.signed).toEqual({})
    expect(m.notice).toEqual({ packageId: SMS_TREE.package_id, kind: 'busy' })
    const BUSY = 'Your thread started working while you signed, so nothing was sent. Sign again once it finishes.'
    const at = (busy: boolean) =>
      drawCard(ELS, { card: t.state.get('card') as MmCard, marks: t.state.get('cardMarks') as MmCardMarks, checked: { [LABEL]: 0 }, busy, checkMiss: null, now: 1_000_000 + SIGN_FILL_MS, onSign: () => undefined, onCheck: () => undefined, onAsk: () => undefined, onPage: () => undefined })
    // while the thread works: the box is closed, and the card says why
    expect([...buttons(at(true)).keys()]).not.toContain('✍  Click to sign and send')
    expect(texts(at(true)).join(' ')).toContain(BUSY)
    // the turn ends: the box is offered again for the same tag, the notice with it
    t.state.set('cardBusy', false)
    expect([...buttons(at(false)).keys()]).toContain('✍  Click to sign and send')
    expect(texts(at(false)).join(' ')).toContain(BUSY)
    // and a second press signs again: a new record line and a new note, then exactly the go, sent
    await pressSign(t.$, LABEL, t.log)
    expect(t.files.get(SIGNED_FILE)?.trim().split('\n')).toHaveLength(2)
    expect(t.appends).toHaveLength(2)
    await t.advance(SIGN_FILL_MS)
    expect(t.gos).toEqual([`Send package ${LABEL}`])
    expect(t.fills).toEqual([])
    const after = t.state.get('cardMarks') as MmCardMarks
    expect(after.signed[LABEL]?.filled).toBe('sent')
    expect(after.notice).toBeUndefined()
  })

  test('the package changes while the envelope flies: nothing is sent', async () => {
    const t = thread()
    t.state.set('card', cardOf())
    t.state.set('cardMarks', { signed: {} })
    await pressSign(t.$, LABEL, t.log)
    t.state.set('card', cardOf({ current: OTHER }))
    await t.advance(SIGN_FILL_MS)
    expect(t.fills).toEqual([])
    expect(t.submits).toEqual([])
    expect((t.state.get('cardMarks') as { signed: Record<string, { filled?: string }> }).signed[LABEL]?.filled).toBe('stale')
  })

  test('(0.7.40) where the pane draws no card, a press signs nothing: no record, no note, no words, and the box says to try again', async () => {
    const t = thread()
    t.state.set('card', cardOf())
    t.state.set('cardMarks', { signed: {} })
    t.now.held = false
    await pressSign(t.$, LABEL, t.log)
    await t.advance(SIGN_FILL_MS)
    expect(t.fills).toEqual([])
    expect(t.gos).toEqual([])
    expect(t.files.size).toBe(0)
    expect(t.appends).toEqual([])
    const m = t.state.get('cardMarks') as MmCardMarks
    expect(m.signed).toEqual({})
    expect(m.notice).toEqual({ packageId: SMS_TREE.package_id, kind: 'retry' })
    expect(m.checking).toBeUndefined()
    expect(texts(drawChecked({ card: cardOf(), marks: m, now: 1_000_000, onSign: () => undefined, onAsk: () => undefined, onPage: () => undefined })).join(' ')).toContain('That did not go through, so nothing was signed. Try again, or ask your thread to print the page.')
  })

  test('(0.7.40) and one whose client part goes while the page is read again signs nothing either', async () => {
    const t = thread()
    t.state.set('card', cardOf())
    t.state.set('cardMarks', { signed: {} })
    let asks = 0
    t.now.held = () => ++asks === 1
    await pressSign(t.$, LABEL, t.log)
    await t.advance(SIGN_FILL_MS)
    expect(asks).toBe(2)
    expect(t.fills).toEqual([])
    expect(t.files.size).toBe(0)
    expect(t.appends).toEqual([])
    const m = t.state.get('cardMarks') as MmCardMarks
    expect(m.signed).toEqual({})
    expect(m.notice?.kind).toBe('retry')
  })

  test('no signature where the pane holds it back: another client\'s part, a stale card, a page line the card lacks', async () => {
    for (const card of [cardOf({ own: false }), cardOf({ current: OTHER }), cardOf({ gap: 'the page holds a line the card does not (x)' })]) {
      const t = thread()
      t.state.set('card', card)
      t.state.set('cardMarks', { signed: {} })
      await pressSign(t.$, LABEL, t.log)
      await t.advance(SIGN_FILL_MS)
      expect(t.fills).toEqual([])
      expect(t.gos).toEqual([])
      expect((t.state.get('cardMarks') as { signed: Record<string, unknown> }).signed).toEqual({})
      expect(t.files.size).toBe(0)
    }
  })

  /**
   * ⛔ The send gate's own check of one line, as global-config/hooks/send-gate.js has it (`cardRecordOk`, and in `cardGoRefusal`
   * the session, the hash, and the label as the hash's first 12): a line that fails any of these reads as "the card was not
   * signed", so every go through the card would ask. If the gate changes, this changes with it.
   */
  const gateTakes = (r: Record<string, unknown>, session: string, sha: string): boolean =>
    r.v === 1 &&
    typeof r.session_id === 'string' && r.session_id !== '' && r.session_id === session &&
    typeof r.package_id === 'string' && /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(r.package_id) &&
    typeof r.package_sha256 === 'string' && /^[0-9a-f]{64}$/.test(r.package_sha256) && r.package_sha256 === sha &&
    typeof r.page_sha256 === 'string' && /^[0-9a-f]{64}$/.test(r.page_sha256) &&
    typeof r.label === 'string' && r.label === sha.slice(0, 12) &&
    typeof r.signer === 'string' && r.signer.trim() !== '' &&
    typeof r.at === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]00:?00)$/.test(r.at) && !Number.isNaN(Date.parse(r.at))

  test('(0.7.33) a press records the signature for the send gate, parsed as the gate parses it, before the words go in the prompt box', async () => {
    const t = thread()
    t.state.set('card', cardOf())
    await pressSign(t.$, LABEL, t.log)
    expect(t.fills).toEqual([])
    const text = t.files.get(SIGNED_FILE) ?? ''
    expect(text.endsWith('\n')).toBe(true)
    const lines = text.split('\n').filter(line => line.trim())
    expect(lines.length).toBe(1)
    const record = JSON.parse(lines[0] as string) as Record<string, unknown>
    expect(gateTakes(record, TRANSCRIPT, SHA)).toBe(true)
    expect(record).toEqual({ v: 1, session_id: TRANSCRIPT, package_id: SMS_TREE.package_id, package_sha256: SHA, page_sha256: await sha256Hex(SMS_PAGE), label: LABEL, signer: 'Test Signer', at: new Date(1_000_000).toISOString() })
    // ⛔ the transcript's id the hook payload carries, never the app's
    expect(String(record.session_id).startsWith('local_')).toBe(false)
    // 0600 right after the write
    expect(t.ran.at(-1)).toEqual(['chmod', '600', SIGNED_FILE])
    expect(t.notes).toEqual([])
    // and the person's words are exactly the go the gate clears, nothing more
    await t.advance(SIGN_FILL_MS)
    expect(t.gos).toEqual([`Send package ${SHA.slice(0, 12)}`])
  })

  test('(0.7.33) the file keeps the newest 200 records, and what is already in it', async () => {
    const t = thread()
    t.state.set('card', cardOf())
    const older = Array.from({ length: 205 }, (_, i) => JSON.stringify({ v: 1, n: i }))
    t.files.set(SIGNED_FILE, `${older.join('\n')}\n`)
    await pressSign(t.$, LABEL, t.log)
    const lines = (t.files.get(SIGNED_FILE) ?? '').split('\n').filter(Boolean)
    expect(lines.length).toBe(200)
    expect(JSON.parse(lines[0] as string).n).toBe(6)
    expect(JSON.parse(lines[199] as string).label).toBe(LABEL)
  })

  /**
   * ⛔ The send gate's pinned example, copied as it stands from global-config/hooks/fixtures/ in the control tower: its tests
   * run these exact bytes through the real gate, and this one has the bridge write them, so the two cannot drift.
   */
  const PINNED_LINE = '{"v":1,"session_id":"11111111-2222-4333-8444-555555555555","package_id":"66666666-7777-4888-8999-aaaaaaaaaaaa","package_sha256":"0a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f9","page_sha256":"0cc270fe28406aeac526872993f4936e5b8e5040d37575eb5d6d649bf40ee977","label":"0a1b2c3d4e5f","signer":"Example Signer","at":"2026-11-06T16:00:00.000Z"}\n'
  const PINNED_PAGE = "## Example Client · reply package · Package 0a1b2c3d4e5f\n\n### Every question answered?\n| # | They asked | Our reply says | |\n|---|---|---|---|\n| 1 | Is Thursday still on? | \"Yes, Thursday at 2 PM ET\" | ✅ |\n\n### Their message\nEverything since our last reply, Mon Oct 19, 9:12 AM ET: the café plan.\n\n#### Example Person · Mon Oct 19, 9:12 AM ET · gmail\nTo: support@letaidothehardwork.com · Subject: Thursday\n> ```text\n> Is Thursday still on?\n> ```\n\n### Client reply\n\n#### 1. Re: Thursday\n**To:** person@client.example · **Cc:** (none) · **Subject:** Re: Thursday — the café · **From:** support@letaidothehardwork.com · **Channel:** gmail · hash `aaaaaaaaaaaa`\n```text\nHi there,\n\nYes, Thursday at 2 PM ET, at the café.\n\nRob\n```\n\n### Team post\n_No team post in this package._\n\n### Links\n- none\n\n### Findings\n- Nothing to decide.\n\nOne go sends 1 item. Package 0a1b2c3d4e5f.\n"

  test('(0.7.33) the record is, byte for byte, the send gate\'s pinned example, and page_sha256 the exact bytes of the page', async () => {
    const r = JSON.parse(PINNED_LINE) as { session_id: string; package_id: string; package_sha256: string; signer: string; at: string; page_sha256: string }
    expect(await sha256Hex(PINNED_PAGE)).toBe(r.page_sha256)
    expect(`${await signatureLine({ sessionId: r.session_id, packageId: r.package_id, sha: r.package_sha256, markdown: PINNED_PAGE, signer: r.signer, at: Date.parse(r.at) })}\n`).toBe(PINNED_LINE)
  })

  test('(0.7.33) page_sha256 is over UTF-8 bytes, not characters', async () => {
    expect(await sha256Hex('')).toBe('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855')
    expect(await sha256Hex('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
    expect(await sha256Hex('é')).toBe('4a99557e4033c3539de2eb65472017cad5f9557f7a0625a09f1c3f6e2ba69c4c')
  })

  test('(0.7.33) finding 10: a record that cannot be written records nothing, puts no words in the box, and the box says to try again', async () => {
    const t = thread()
    t.state.set('card', cardOf())
    ;(t.$ as unknown as { fs: { write: () => Promise<void> } }).fs.write = async () => {
      throw new Error('EACCES: no write here')
    }
    await pressSign(t.$, LABEL, t.log)
    expect(t.notes).toEqual([`card signature for package ${SMS_TREE.package_id} not recorded: EACCES: no write here`])
    await t.advance(SIGN_FILL_MS)
    expect(t.fills).toEqual([])
    expect(t.gos).toEqual([])
    const marks = t.state.get('cardMarks') as MmCardMarks
    expect(marks.signed).toEqual({})
    expect(marks.notice?.kind).toBe('retry')
    const drawn = texts(drawChecked({ card: t.state.get('card') as MmCard, marks, now: 1_000_000, onSign: () => undefined, onAsk: () => undefined, onPage: () => undefined })).join(' ')
    expect(drawn).toContain('That did not go through, so nothing was signed. Try again, or ask your thread to print the page.')
    expect(drawn).toContain('[✍  Click to sign and send]')
  })

  test('(0.7.33) finding 10: a read error leaves the record file as it was, with no new line, and the box says to try again', async () => {
    const t = thread()
    t.state.set('card', cardOf())
    const before = '{"v":1,"kept":true}\n'
    t.files.set(SIGNED_FILE, before)
    ;(t.$ as unknown as { fs: { read: () => Promise<string> } }).fs.read = async () => {
      throw new Error('EIO: i/o error')
    }
    await pressSign(t.$, LABEL, t.log)
    expect(t.files.get(SIGNED_FILE)).toBe(before)
    await t.advance(SIGN_FILL_MS)
    expect(t.fills).toEqual([])
    expect(t.gos).toEqual([])
    expect((t.state.get('cardMarks') as MmCardMarks).notice?.kind).toBe('retry')
    expect(t.notes.join('\n')).toContain('EIO')
  })

  test('(0.7.33) finding 10: a stat that fails for any reason but a missing file is no first signature: nothing is written', async () => {
    const t = thread()
    t.state.set('card', cardOf())
    ;(t.$ as unknown as { fs: { stat: () => Promise<never> } }).fs.stat = async () => {
      throw new Error('EACCES: no looking here')
    }
    await pressSign(t.$, LABEL, t.log)
    expect(t.files.size).toBe(0)
    expect((t.state.get('cardMarks') as MmCardMarks).notice?.kind).toBe('retry')
  })

  test('(0.7.33) finding 10: a file too large to read whole is left alone, and nothing is signed', async () => {
    const t = thread()
    t.state.set('card', cardOf())
    const before = 'x'.repeat(10)
    t.files.set(SIGNED_FILE, before)
    ;(t.$ as unknown as { fs: { stat: () => Promise<unknown> } }).fs.stat = async () => ({ kind: 'file', size: 5 * 1024 * 1024, mtimeMs: 0, isLink: false })
    await pressSign(t.$, LABEL, t.log)
    expect(t.files.get(SIGNED_FILE)).toBe(before)
    expect((t.state.get('cardMarks') as MmCardMarks).notice?.kind).toBe('retry')
    expect(t.notes.join('\n')).toContain('too large')
  })

  test('(0.7.33) finding 10: a symlink at the record path is refused before any write: its target is never truncated', async () => {
    const t = thread()
    t.state.set('card', cardOf())
    ;(t.$ as unknown as { fs: { stat: () => Promise<unknown> } }).fs.stat = async () => ({ kind: 'other', size: 0, mtimeMs: 0, isLink: true })
    await pressSign(t.$, LABEL, t.log)
    expect(t.files.size).toBe(0)
    expect((t.state.get('cardMarks') as MmCardMarks).notice?.kind).toBe('retry')
    expect(t.notes.join('\n')).toContain('not a regular file')
  })

  test('(0.7.33) finding 10: past 2 hours a signature no longer stands: the box says Sign, never Sealed, and a press signs again', async () => {
    const t = thread()
    t.state.set('card', cardOf())
    await pressSign(t.$, LABEL, t.log)
    await t.advance(SIGN_FILL_MS)
    expect(t.gos.length).toBe(1)
    const draw = (now: number) => texts(drawChecked({ card: t.state.get('card') as MmCard, marks: t.state.get('cardMarks') as MmCardMarks, now, onSign: () => undefined, onAsk: () => undefined, onPage: () => undefined })).join(' ')
    const signedAt = (t.state.get('cardMarks') as MmCardMarks).signed[LABEL]?.at as number
    expect(draw(signedAt + SIGN_VALID_MS - 1)).toContain('Sealed')
    expect(draw(signedAt + SIGN_VALID_MS)).not.toContain('Sealed')
    expect(draw(signedAt + SIGN_VALID_MS)).toContain('[✍  Click to sign and send]')
    // before then a second press does nothing; after, it writes a new record
    await pressSign(t.$, LABEL, t.log)
    expect((t.files.get(SIGNED_FILE) ?? '').split('\n').filter(Boolean).length).toBe(1)
    await t.advance(SIGN_VALID_MS)
    await pressSign(t.$, LABEL, t.log)
    expect((t.files.get(SIGNED_FILE) ?? '').split('\n').filter(Boolean).length).toBe(2)
    await t.advance(SIGN_FILL_MS)
    expect(t.gos.length).toBe(2)
  })

  describe('(0.7.33) a signature is for the page it read, not only the hash', () => {
    const before = CARD_PAIRS["rob's mail, plan not approved"] as { page: string; tree: { package_id: string; package_sha256: string; label: string } }
    const after = CARD_PAIRS["rob's mail, plan approved"] as { page: string; tree: { package_id: string; package_sha256: string; label: string } }
    const sha = before.tree.package_sha256
    const label = before.tree.label
    const drawn = (t: ReturnType<typeof thread>) =>
      texts(drawChecked({ card: t.state.get('card') as MmCard, marks: t.state.get('cardMarks') as MmCardMarks, now: 1_000_000, onSign: () => undefined, onAsk: () => undefined, onPage: () => undefined })).join('\n')
    const lines = (t: ReturnType<typeof thread>) => (t.files.get(SIGNED_FILE) ?? '').split('\n').filter(Boolean).map(line => JSON.parse(line) as Record<string, unknown>)
    /** A thread that has pressed and been filled, on the page before plan approval. */
    const signed = async () => {
      const t = thread()
      t.now.page = { markdown: before.page, sha }
      t.now.render = JSON.stringify(before.tree)
      t.state.set('card', cardOf({ packageId: before.tree.package_id, tree: readTree(JSON.parse(JSON.stringify(before.tree))) as MmCardTree, current: sha }))
      await pressSign(t.$, label, t.log)
      await t.advance(SIGN_FILL_MS)
      t.setTime(1_000_000)
      return t
    }

    test('the two pages are the real pair: the hash the same, the words of the Cc not', () => {
      expect(after.tree.package_sha256).toBe(sha)
      expect(after.page).not.toBe(before.page)
      expect(pageGap(after.page, readTree(JSON.parse(JSON.stringify(before.tree))) as MmCardTree)).toContain('Cc')
    })

    test('press, plan approval adds a Cc with the hash the same, a refresh: unsigned, the box back, and a press writes a record the gate takes', async () => {
      const t = await signed()
      expect(t.gos).toEqual([`Send package ${label}`])
      expect(drawn(t)).toContain('Sealed')
      expect(lines(t).length).toBe(1)
      expect(lines(t)[0]?.page_sha256).toBe(await sha256Hex(before.page))

      // plan approval: OW's page and this computer's render both say the new Cc, and the package's hash has not moved
      t.now.page = { markdown: after.page, sha }
      t.now.render = JSON.stringify(after.tree)
      expect(await refreshCard(t.$, { packageId: before.tree.package_id, signer: 'Test Signer', home: HOME, note: async () => undefined }, t.now.page)).toBe('changed')
      const card = t.state.get('card') as MmCard
      expect(card.pageSha).toBe(await sha256Hex(after.page))
      expect(holdOf(card)).toBe('')
      const now = drawn(t)
      expect(now).not.toContain('Sealed')
      expect(now).not.toContain('Signed by')
      expect(now).not.toContain('Press Enter')
      expect(now).toContain('[✍  Click to sign and send]')

      // the press is no longer swallowed, and its record is for the page the gate will read
      await pressSign(t.$, label, t.log)
      expect(lines(t).length).toBe(2)
      const fresh = lines(t)[1] as Record<string, unknown>
      expect(gateTakes(fresh, TRANSCRIPT, sha)).toBe(true)
      expect(fresh.page_sha256).toBe(await sha256Hex(after.page))
      expect(fresh.package_sha256).toBe(sha)
      expect(fresh.label).toBe(label)
      await t.advance(SIGN_FILL_MS)
      expect(t.gos).toEqual([`Send package ${label}`, `Send package ${label}`])
      expect(drawn(t)).toContain('Sealed')
    })

    test('the same page read again keeps the signature, and a second press writes nothing', async () => {
      const t = await signed()
      expect(await refreshCard(t.$, { packageId: before.tree.package_id, signer: 'Test Signer', home: HOME, note: async () => undefined }, t.now.page)).toBe('same')
      expect(drawn(t)).toContain('Sealed')
      await pressSign(t.$, label, t.log)
      expect(lines(t).length).toBe(1)
    })

    test('a page that changes while the envelope flies: nothing goes in the prompt box', async () => {
      const t = thread()
      t.now.page = { markdown: before.page, sha }
      t.now.render = JSON.stringify(before.tree)
      t.state.set('card', cardOf({ packageId: before.tree.package_id, tree: readTree(JSON.parse(JSON.stringify(before.tree))) as MmCardTree, current: sha }))
      await pressSign(t.$, label, t.log)
      t.now.page = { markdown: after.page, sha }
      t.now.render = JSON.stringify(after.tree)
      await refreshCard(t.$, { packageId: before.tree.package_id, signer: 'Test Signer', home: HOME, note: async () => undefined }, t.now.page)
      await t.advance(SIGN_FILL_MS)
      expect(t.fills).toEqual([])
      expect(t.gos).toEqual([])
      expect(drawn(t)).toContain('[✍  Click to sign and send]')
    })

    test('a mark an older version left, with no page on it, does not stand', () => {
      const marks: MmCardMarks = { signed: { [label]: { label, signer: 'Test Signer', at: 1_000_000 } } }
      expect(standing(marks, label, { pageSha: 'a'.repeat(64) }, 1_000_001)).toBeUndefined()
      expect(standing(marks, label, {}, 1_000_001)).toBeUndefined()
    })

    test('OW with no usable hash takes the page away, and the signature does not stand', async () => {
      const t = await signed()
      expect(await refreshCard(t.$, { packageId: before.tree.package_id, signer: 'Test Signer', home: HOME, note: async () => undefined }, { markdown: null, sha: null })).toBe('no-hash')
      expect((t.state.get('card') as MmCard).pageSha).toBeUndefined()
      expect(drawn(t)).not.toContain('Sealed')
    })
  })

  test('the signature SVG carries the name escaped, and no script', () => {
    const svg = signatureSvg('Dana <script>alert(1)</script> & Co', false)
    expect(svg).toContain('Dana &lt;script&gt;alert(1)&lt;/script&gt; &amp; Co')
    expect(svg).not.toContain('<script')
    expect(signatureSvg('Rob Eason', true)).not.toContain('<animate')
  })
})

describe('0.7.26 prepared on arrival: the renderer runs once a package version, on this computer', () => {
  test('a pickup read with the hash: the card is drawn from render_visual.py --tree and kept; the next read reuses it', async () => {
    const t = thread()
    const id = '77777777-1111-4222-8333-444444444444'
    const runs: string[][] = []
    ;(t.$ as unknown as { process: { run: (argv: string[]) => Promise<unknown> } }).process.run = async (argv: string[]) => {
      runs.push(argv)
      return { exitCode: 0, stdout: JSON.stringify(SMS_TREE), stderr: '' }
    }
    const f = { packageId: id, projectId: SMS_TREE.project_id, client: 'Example Dental', own: true, current: SHA, page: SMS_PAGE, signer: 'Owner', home: '/home/someone', note: async () => undefined, isNewest: async () => true }
    await prepareCard(t.$, f)
    expect(runs).toEqual([['python3', '/home/someone/.claude/skills/client-reply-prep/scripts/render_visual.py', '--package', id, '--signer', 'Owner', '--tree', '-']])
    expect((t.state.get('card') as MmCard).status).toBe('ready')
    expect((t.state.get('card') as MmCard).tree?.label).toBe(LABEL)
    await prepareCard(t.$, f)
    expect(runs.length).toBe(1)
  })

  test('an older client-reply-prep on this computer (no --tree): the card says so, and the page stands alone', async () => {
    const t = thread()
    ;(t.$ as unknown as { process: { run: () => Promise<unknown> } }).process.run = async () => ({ exitCode: 2, stdout: '', stderr: 'render_visual.py: error: unrecognized arguments: --tree -' })
    await prepareCard(t.$, { packageId: '44444444-4444-4444-8444-444444444444', projectId: SMS_TREE.project_id, client: 'X', own: true, current: SHA, page: SMS_PAGE, signer: 'Owner', home: '/h', note: t.log.note, isNewest: async () => true })
    const card = t.state.get('card') as MmCard
    expect(card.status).toBe('failed')
    expect(card.error).toBe('this computer has an older client-reply-prep (the skill sync brings the card)')
    expect(card.tree).toBeNull()
    expect(t.notes).toEqual(['card for package 44444444-4444-4444-8444-444444444444 could not be drawn: this computer has an older client-reply-prep (the skill sync brings the card)'])
  })

  test('(0.7.33) the raw error goes in the log once a reason, and never what it quotes of the package', async () => {
    const t = thread()
    ;(t.$ as unknown as { process: { run: () => Promise<unknown> } }).process.run = async () => ({ exitCode: 1, stdout: '', stderr: 'no open package: http 500 {"client_words":"made-up words"}' })
    const f = { packageId: '77777777-7777-4777-8777-777777777777', projectId: SMS_TREE.project_id, client: 'X', own: true, current: SHA, page: SMS_PAGE, signer: 'Owner', home: '/h', note: t.log.note, isNewest: async () => true }
    await prepareCard(t.$, f)
    await prepareCard(t.$, f)
    expect(t.notes).toEqual(['card for package 77777777-7777-4777-8777-777777777777 could not be drawn: no open package: http 500'])
  })

  test('(0.7.33) the card is checked against the page it was read with: a line it lacks closes its box, and only a card as it stands is checked', async () => {
    const t = thread()
    const packageId = '88888888-8888-4888-8888-888888888888'
    const f = { packageId, projectId: SMS_TREE.project_id, client: 'X', own: true, current: SHA, page: SMS_PAGE, signer: 'Owner', home: '/h', note: t.log.note, isNewest: async () => true }
    await prepareCard(t.$, f)
    expect((t.state.get('card') as MmCard).gap).toBeUndefined()
    expect(holdOf(t.state.get('card') as MmCard)).toBe('')
    await prepareCard(t.$, { ...f, page: `${SMS_PAGE}\n\nA line only OW prints.` })
    expect((t.state.get('card') as MmCard).gap).toBe('the page holds a line the card does not (A line only OW prints.)')
    expect(holdOf(t.state.get('card') as MmCard)).toBe('page')
    await prepareCard(t.$, { ...f, page: null })
    expect((t.state.get('card') as MmCard).gap).toBe('the page could not be read to compare')
  })

  test('(0.7.69) a page whose Findings hold `- Sample not built:` holds the box back with the hold `sample`, and a press is refused', async () => {
    const t = thread()
    const packageId = '99999999-9999-4999-8999-999999999999'
    const f = { packageId, projectId: SMS_TREE.project_id, client: 'X', own: true, current: SHA, page: SMS_PAGE, signer: 'Owner', home: '/h', note: t.log.note, isNewest: async () => true }
    const line = '- Sample not built: 1 lead sample(s) this package promises. Recommend: build it before the go (client-reply-prep §9.2a step 2), then read the package again.'
    await prepareCard(t.$, { ...f, page: `${SMS_PAGE}\n\n### Findings\n\n- A finding.\n${line}\n` })
    const card = t.state.get('card') as MmCard
    expect(card.gap).toBe(SAMPLE_GAP)
    expect(holdOf(card)).toBe('sample')
    expect(cardVerdict(card, packageId)).toBe('a lead sample this package promises is not built yet')
    expect(holdText('sample', card, LABEL)).toContain('not built yet')
    // outside Findings: no such hold from this rule
    await prepareCard(t.$, { ...f, page: `${SMS_PAGE}\n\n### Client reply\n\n${line}\n\n### Findings\n\n- A finding.\n` })
    expect((t.state.get('card') as MmCard).gap).not.toBe(SAMPLE_GAP)
    // no line: clear
    await prepareCard(t.$, f)
    expect(holdOf(t.state.get('card') as MmCard)).toBe('')
  })

  test('a newer draw of the client part meanwhile: this one writes nothing', async () => {
    const t = thread()
    await prepareCard(t.$, { packageId: '55555555-5555-4555-8555-555555555555', projectId: SMS_TREE.project_id, client: 'X', own: true, current: SHA, page: SMS_PAGE, signer: 'Owner', home: '/h', note: async () => undefined, isNewest: async () => false })
    expect(t.state.get('card')).toBeUndefined()
    expect(NO_CARD.packageId).toBe('')
  })
})

describe('0.7.33 a computer whose signature records the send gate cannot check', () => {
  const read = { markdown: SMS_PAGE, sha: SHA }
  const refresh = (t: ReturnType<typeof thread>) => refreshCard(t.$, { packageId: SMS_TREE.package_id, signer: 'Test Signer', home: HOME, note: async () => undefined }, read)

  test('on Windows: not ready in the gate\'s words, no box, and a press records nothing', async () => {
    const t = thread()
    t.now.os = 'Windows_NT'
    t.state.set('card', cardOf())
    expect(await refresh(t)).toBe('same')
    const card = t.state.get('card') as MmCard
    expect(card.gap).toBe(NO_OWNER_CHECK)
    expect(holdOf(card)).toBe('no-owner-check')
    expect(cardVerdict(card, SMS_TREE.package_id)).toBe("signatures can't be checked on this computer")
    const drawn = texts(drawChecked({ card, marks: { signed: {} }, now: 0, onSign: () => undefined, onAsk: () => undefined, onPage: () => undefined })).join('\n')
    expect(drawn).not.toContain('Click to sign and send')
    expect(drawn).toContain("Signatures can't be checked on this computer")
    await pressSign(t.$, LABEL, t.log)
    expect(t.files.has(SIGNED_FILE)).toBe(false)
    expect(t.fills).toEqual([])
  })

  test('on a Mac or Linux: nothing changes', async () => {
    const t = thread()
    t.state.set('card', cardOf())
    await refresh(t)
    expect(cardVerdict(t.state.get('card') as MmCard, SMS_TREE.package_id)).toBe('')
  })
})

describe('0.7.33 what `mm card` says of a card', () => {
  test('ready only for that package\'s card, drawn, with nothing holding its box back; each other case in plain words', () => {
    const id = SMS_TREE.package_id
    expect(cardVerdict(cardOf(), id)).toBe('')
    expect(cardVerdict(cardOf(), '99999999-9999-4999-8999-999999999999')).toBe('the side pane is not showing this package')
    expect(cardVerdict(NO_CARD, id)).toBe('the side pane is not showing this package')
    expect(cardVerdict(cardOf({ status: 'rendering' }), id)).toBe('the card is still being drawn')
    const raw = 'Traceback /Users/someone/x.py'
    expect(cardVerdict(cardOf({ status: 'failed', error: raw, tree: null }), id)).toBe('the card could not be drawn on this computer')
    expect(cardVerdict(cardOf({ current: OTHER }), id)).toBe('the card was drawn from an older version of this package')
    expect(cardVerdict(cardOf({ current: null }), id)).toBe('OW gave no usable hash for this package')
    expect(cardVerdict(cardOf({ own: false }), id)).toBe("this is not the client's own thread")
    const drift = tree()
    ;(drift.nodes[1]?.k?.[0]?.r?.[0] as { s: string }).s += ' (edited)'
    expect(cardVerdict(cardOf({ tree: drift }), id)).toBe('the card does not match the stored drafts')
    const held = tree()
    const go = held.nodes.at(-1) as { k: Array<{ k?: unknown[] }> }
    go.k = [go.k[0] as never]
    expect(cardVerdict(cardOf({ tree: held }), id)).toBe('the card offers no signature box for this package')
    expect(cardVerdict(cardOf({ gap: 'the page holds a line the card does not (x)' }), id)).toBe('the page holds a line the card does not (x)')
  })

})

describe('0.7.33 the card\'s links: the real source, never the Onboarding Wizard', () => {
  test('a run with a link to the wizard keeps its words and loses the link, whichever renderer drew it', () => {
    const made = JSON.parse(JSON.stringify(SMS_TREE)) as { nodes: unknown[] }
    made.nodes.unshift({ r: [{ s: 'OW', href: 'https://onboarding-wizard.massmarket.ai/dashboard/projects/x' }, { s: 'Preview', href: 'https://onboarding-wizard-git-x.vercel.app/y' }, { s: 'Doc', href: 'https://x.example/onboarding-wizard' }] })
    const read = readTree(made) as MmCardTree
    expect(read.nodes[0]?.r).toEqual([{ s: 'OW' }, { s: 'Preview' }, { s: 'Doc', href: 'https://x.example/onboarding-wizard' }])
  })

  test('the pane draws a message\'s source as a link of its own, in the card that has one, and none where OW gave none', () => {
    const links = (node: unknown, out: Array<[string, string]> = []): Array<[string, string]> => {
      if (!node || typeof node !== 'object') return out
      if (Array.isArray(node)) {
        for (const n of node) links(n, out)
        return out
      }
      const o = node as { props?: Record<string, unknown>; children?: unknown }
      if (typeof o.props?.href === 'string') out.push([String(o.props.label), o.props.href])
      links(o.props?.children, out)
      links(o.children, out)
      return out
    }
    const draw = (name: string) => {
      const tree = readTree(JSON.parse(JSON.stringify(CARD_PAIRS[name]?.tree))) as MmCardTree
      return links(drawChecked({ card: cardOf({ packageId: tree.package_id as string, tree }), marks: { signed: {} }, now: 0, onSign: () => undefined, onAsk: () => undefined, onPage: () => undefined }))
    }
    const got = draw('source links')
    // (0.7.49) the mailbox's `@` is written `%40`: the desktop app draws a link holding a raw `@` as plain text
    expect(got).toContainEqual(['Open email', 'https://mail.google.com/mail/u/support%40letaidothehardwork.com/#all/zz'])
    expect(got.filter(([, href]) => href.includes('@'))).toEqual([])
    expect(got).toContainEqual(['Fireflies', 'https://app.fireflies.ai/view/zz'])
    expect(draw('everything').filter(([label]) => ['Open email', 'Fireflies', 'HighLevel'].includes(label))).toEqual([])
    expect(got.filter(([, href]) => href.includes('onboarding-wizard'))).toEqual([])
  })

  test('(0.7.49) an address the card draws: an `@` after the host is `%40`; a user name before the host, or no address, is no link', () => {
    expect(drawHref('https://mail.google.com/mail/u/support@letaidothehardwork.com/#all/zz')).toBe('https://mail.google.com/mail/u/support%40letaidothehardwork.com/#all/zz')
    expect(drawHref('https://mail.google.com/mail/?authuser=rob@x.example#inbox/1')).toBe('https://mail.google.com/mail/?authuser=rob%40x.example#inbox/1')
    expect(drawHref('https://app.fireflies.ai/view/zz')).toBe('https://app.fireflies.ai/view/zz')
    expect(drawHref('https://x.example@evil.example/path')).toBe('')
    expect(drawHref('https://user:pw@x.example/')).toBe('')
    expect(drawHref('not a url')).toBe('')
  })

  test('(0.7.49) a paragraph whose only link has a user name before the host draws its words as text, not a link', () => {
    const made = JSON.parse(JSON.stringify(SMS_TREE)) as { nodes: unknown[] }
    made.nodes.unshift({ r: [{ s: 'Open', href: 'https://x.example@evil.example/path' }] })
    const tree = readTree(made) as MmCardTree
    const drawn = JSON.stringify(drawChecked({ card: cardOf({ packageId: tree.package_id as string, tree }), marks: { signed: {} }, now: 0, onSign: () => undefined, onAsk: () => undefined, onPage: () => undefined }))
    expect(drawn).not.toContain('evil.example')
    expect(drawn).toContain('Open')
  })
})

describe('0.7.33 the card on screen is the current render: read at `mm card` and again at the press', () => {
  const id = SMS_TREE.package_id
  const RENDERER = { packageId: id, signer: 'Test Signer', home: HOME, note: async () => undefined }
  const pairOf = (name: string) => {
    const p = CARD_PAIRS[name]
    if (!p) throw new Error(name)
    const tree = readTree(JSON.parse(JSON.stringify(p.tree))) as MmCardTree
    return { page: p.page, tree, id: tree.package_id as string, sha: tree.package_sha256 as string, label: tree.label }
  }
  /** The renderer's card with its text-message body changed, as a Cc, a date or a switch change the words with no new hash. */
  const moved = () => JSON.stringify(SMS_TREE).replaceAll('Example Dental (Dana Example)', 'Example Dental (Dana Example) moved')

  test('the same words: the kept card stays, and the renderer did run', async () => {
    const t = thread()
    t.state.set('card', cardOf())
    expect(await refreshCard(t.$, RENDERER, { markdown: SMS_PAGE, sha: SHA })).toBe('same')
    expect(t.ran.length).toBe(1)
    expect((t.state.get('card') as MmCard).gap).toBeUndefined()
    expect(cardVerdict(t.state.get('card') as MmCard, id)).toBe('')
  })

  test('finding 12: new words under the same hash replace the kept card, and the new card is what is checked', async () => {
    const t = thread()
    t.state.set('card', cardOf())
    t.now.render = moved()
    expect(await refreshCard(t.$, RENDERER, { markdown: SMS_PAGE, sha: SHA })).toBe('changed')
    const now = t.state.get('card') as MmCard
    expect(JSON.stringify(now.tree)).toContain('moved')
    expect(now.gap).toContain('the page holds a line the card does not')
  })

  test('finding 3: a Cc added after plan approval, in no hash: the card drawn before it is replaced, and the box is open on the new one', async () => {
    const before = pairOf("rob's mail, plan not approved")
    const after = pairOf("rob's mail, plan approved")
    const t = thread()
    t.state.set('card', cardOf({ packageId: after.id, current: after.sha, tree: before.tree }))
    t.now.render = JSON.stringify(after.tree)
    expect(drawnText(before.tree.nodes)).not.toContain('Cc support@letaidothehardwork.com')
    expect(await refreshCard(t.$, { ...RENDERER, packageId: after.id }, { markdown: after.page, sha: after.sha })).toBe('changed')
    const now = t.state.get('card') as MmCard
    expect(now.gap).toBeUndefined()
    expect(holdOf(now)).toBe('')
    expect(drawnText(now.tree?.nodes ?? [])).toContain('Cc support@letaidothehardwork.com')
  })

  test('finding 5: the follow-up switch, in no hash: a card drawn with it off is replaced by the live one', async () => {
    const off = pairOf('follow-ups switched off')
    const live = pairOf('follow-ups live')
    const t = thread()
    t.state.set('card', cardOf({ packageId: live.id, current: live.sha, tree: off.tree }))
    t.now.render = JSON.stringify(live.tree)
    expect(await refreshCard(t.$, { ...RENDERER, packageId: live.id }, { markdown: live.page, sha: live.sha })).toBe('changed')
    const now = t.state.get('card') as MmCard
    expect(now.gap).toBeUndefined()
    expect(drawnText(now.tree?.nodes ?? [])).not.toContain('none of these steps will send')
  })

  test('finding 9: OW with no usable hash, or no page: the box closes on the kept card, with nothing drawn', async () => {
    for (const read of [{ markdown: SMS_PAGE, sha: null }, { markdown: null, sha: SHA }, { markdown: null, sha: null }]) {
      const t = thread()
      t.state.set('card', cardOf())
      expect(await refreshCard(t.$, RENDERER, read)).toBe('no-hash')
      expect(t.ran).toEqual([])
      const now = t.state.get('card') as MmCard
      expect(holdOf(now)).toBe('stale')
      expect(cardVerdict(now, id)).toBe('OW gave no usable hash for this package')
    }
  })

  test('finding 9: an answer with no hash clears the old one, so nothing can match it', () => {
    noteCurrent(id, SHA)
    expect(currentOf(id, null)).toBe(SHA)
    noteCurrent(id, null)
    expect(currentOf(id, null)).toBeNull()
    noteCurrent(id, 'not a hash')
    expect(currentOf(id, null)).toBeNull()
  })

  test('a render that fails: the card says so and its box closes', async () => {
    const t = thread()
    t.state.set('card', cardOf())
    t.now.render = 'not a tree'
    expect(await refreshCard(t.$, RENDERER, { markdown: SMS_PAGE, sha: SHA })).toBe('failed')
    expect(cardVerdict(t.state.get('card') as MmCard, id)).toBe('the card could not be drawn on this computer')
  })

  test('the pane moved to another package meanwhile: nothing is written over it', async () => {
    const t = thread()
    t.state.set('card', cardOf({ packageId: '99999999-9999-4999-8999-999999999999' }))
    expect(await refreshCard(t.$, RENDERER, { markdown: SMS_PAGE, sha: SHA })).toBe('other')
    expect(t.ran).toEqual([])
  })

  test('finding 3: a press on a card whose words moved writes no record, replaces the card, and the box says to read it again', async () => {
    const before = pairOf("rob's mail, plan not approved")
    const after = pairOf("rob's mail, plan approved")
    const t = thread()
    t.state.set('card', cardOf({ packageId: after.id, current: after.sha, tree: before.tree }))
    t.now.render = JSON.stringify(after.tree)
    t.now.page = { markdown: after.page, sha: after.sha }
    await pressSign(t.$, after.label, t.log)
    expect(t.files.size).toBe(0)
    await t.advance(SIGN_FILL_MS)
    expect(t.fills).toEqual([])
    expect(t.gos).toEqual([])
    const marks = t.state.get('cardMarks') as MmCardMarks
    expect(marks.signed).toEqual({})
    expect(marks.notice).toEqual({ packageId: after.id, kind: 'changed' })
    const now = t.state.get('card') as MmCard
    expect(drawnText(now.tree?.nodes ?? [])).toContain('Cc support@letaidothehardwork.com')
    const drawn = texts(drawChecked({ card: now, marks, now: 1_000_000, onSign: () => undefined, onAsk: () => undefined, onPage: () => undefined })).join(' ')
    expect(drawn).toContain('The package changed, so nothing was signed. Read it again, then sign.')
    // read again, the next press signs, with the hash of the page that press read
    await pressSign(t.$, after.label, t.log)
    const lines = (t.files.get(SIGNED_FILE) ?? '').split('\n').filter(Boolean)
    expect(lines.length).toBe(1)
    expect(JSON.parse(lines[0] as string).page_sha256).toBe(await sha256Hex(after.page))
    expect((t.state.get('cardMarks') as MmCardMarks).notice).toBeUndefined()
  })

  test('finding 9: a press where OW gives no usable hash records nothing, and the box says to try again', async () => {
    const t = thread()
    t.state.set('card', cardOf())
    t.now.page = { markdown: SMS_PAGE, sha: null }
    await pressSign(t.$, LABEL, t.log)
    expect(t.files.size).toBe(0)
    expect((t.state.get('cardMarks') as MmCardMarks).notice?.kind).toBe('retry')
  })

  test('a page read that throws: nothing recorded, the box open again', async () => {
    const t = thread()
    t.state.set('card', cardOf())
    await pressSign(t.$, LABEL, { ...t.log, readPage: async () => { throw new Error('no network') } })
    expect(t.files.size).toBe(0)
    const marks = t.state.get('cardMarks') as MmCardMarks
    expect(marks.checking).toBeUndefined()
    expect(marks.notice?.kind).toBe('retry')
  })

  test('while a press checks the package the box waits, and a second press does nothing', async () => {
    const t = thread()
    t.state.set('card', cardOf())
    let release: () => void = () => undefined
    const gate = new Promise<void>(resolve => { release = resolve })
    let reads = 0
    const first = pressSign(t.$, LABEL, { ...t.log, readPage: async () => { reads += 1; await gate; return t.now.page } })
    await Promise.resolve()
    await new Promise(resolve => setTimeout(resolve, 0))
    const marks = t.state.get('cardMarks') as MmCardMarks
    expect(marks.checking?.label).toBe(LABEL)
    expect(texts(drawChecked({ card: cardOf(), marks, now: 1_000_000, onSign: () => undefined, onAsk: () => undefined, onPage: () => undefined })).join(' ')).toContain('Checking this is still the package…')
    await pressSign(t.$, LABEL, { ...t.log, readPage: async () => { reads += 1; return t.now.page } })
    expect(reads).toBe(1)
    release()
    await first
    expect((t.files.get(SIGNED_FILE) ?? '').split('\n').filter(Boolean).length).toBe(1)
  })

  test('finding 12: a kept card with a gap is drawn again for a new page, once a page, and passes when the render has caught up', async () => {
    const t = thread()
    const f = { packageId: id, projectId: SMS_TREE.project_id, client: 'Example Dental', own: true, current: SHA, signer: 'Test Signer', home: HOME, note: async () => undefined, isNewest: async () => true }
    t.state.set('card', NO_CARD)
    await prepareCard(t.$, { ...f, page: SMS_PAGE })
    const drawn = t.ran.length
    // the dates rolled: the page moved, with the same hash
    const rolled = `${SMS_PAGE}\n\nA line the kept card does not hold yet`
    await prepareCard(t.$, { ...f, page: rolled })
    expect(t.ran.length).toBe(drawn + 1)
    // the same page again: no second render for it
    await prepareCard(t.$, { ...f, page: rolled })
    expect(t.ran.length).toBe(drawn + 1)
    expect((t.state.get('card') as MmCard).gap).toContain('A line the kept card does not hold yet')
    // the page goes back: the gap goes, with no render
    await prepareCard(t.$, { ...f, page: SMS_PAGE })
    expect(t.ran.length).toBe(drawn + 1)
    expect((t.state.get('card') as MmCard).gap).toBeUndefined()
  })
})

describe('0.7.26 in the bridge: the pane draws the card above the page as the client part shows a package', () => {
  test('Drafts on a row: the pane reads the package, draws its card from the renderer, and offers no signature outside that client\'s own thread', async () => {
    // a package id of its own: the card kept for the fixture's id by the tests above would be reused (as it should)
    const PKG = '66666666-6666-4666-8666-666666666666'
    const feed: Feed = {
      member: ME, role: 'builder', tickets: {}, threads: [], mail: [],
      drafts: [{ package_id: PKG, project_id: pid(1), project_name: 'Example Dental', status: 'prepared', covers_through: new Date(Date.parse('2026-10-13T11:00:00Z')).toISOString(), drafts_ready: 1, project_owner_email: ME }],
    }
    // (0.7.77) Drafts on a row drawn as the rows under the list are: a You row draws none (Rob 2026-11-25)
    const w = fakeApp(feed, [{ sessionId: 'local_hub', title: 'Morning hub' }], [], { rowsAsBefore: true })
    const hub = w.session('local_hub') as unknown as { process: { run: (argv: string[]) => Promise<unknown> }; http: { fetch: (url: string) => Promise<unknown> } }
    const ran: string[][] = []
    hub.process.run = async (argv: string[]) => {
      ran.push(argv)
      return argv.some(a => a.endsWith('render_visual.py')) ? { exitCode: 0, stdout: JSON.stringify(SMS_TREE), stderr: '' } : { exitCode: 1, stdout: '', stderr: '' }
    }
    const fetch = hub.http.fetch
    hub.http.fetch = async (url: string) =>
      url.includes('/reply-package') ? { status: 200, ok: true, headers: {}, text: JSON.stringify({ markdown: SMS_PAGE, package_sha256: SHA }) } : fetch(url)
    await mm(hub, '')
    expect(await press(hub, `drafts:${pid(1)}`)).toBe(true)
    // the draw goes on after the press answers, past a real digest of the page
    for (let i = 0; i < 200 && (w.view('local_hub', 'card') as MmCard | undefined)?.status !== 'ready'; i++) await new Promise(r => setTimeout(r, 2))
    expect(ran.filter(a => a.some(x => x.endsWith('render_visual.py'))).length).toBe(1)
    const card = w.view('local_hub', 'card') as MmCard
    expect(card.status).toBe('ready')
    expect(card.own).toBe(false)
    expect(card.current).toBe(SHA)
  })
})

describe('0.7.36 the box waits for the thread: it opens once this thread has finished checking this exact version', () => {
  const draw = (card: MmCard, checked: Record<string, number>, over: Partial<CardDraw> = {}) =>
    drawCard(ELS, { card, marks: { signed: {} }, checked, busy: false, checkMiss: null, now: 1_000_000, onSign: () => undefined, onCheck: () => undefined, onAsk: () => undefined, onPage: () => undefined, ...over })
  const SIGN = '✍  Click to sign and send'
  /** The card as this thread's pane draws it now. */
  const drawn = async (t: ReturnType<typeof thread>, over: Partial<CardDraw> = {}) =>
    draw(t.state.get('card') as MmCard, await checkedOf(t.$), { busy: await busyOf(t.$), checkMiss: await checkMissOf(t.$), ...over })
  /** A thread with nothing checked yet. */
  const unchecked = (box = '') => {
    const t = thread(box)
    t.state.delete('cardChecked')
    t.state.set('card', cardOf())
    return t
  }
  const nextCard = () => cardOf({ current: NEXT_SHA, tree: readTree(JSON.parse(NEXT_TREE)) as MmCardTree })
  /** A turn that got `card ready` for this version, or printed its page, and ended with an answer. */
  const checkedNow = async ($: never, label: string) => {
    await notePending($, [label])
    await turnEnded($, true)
  }

  test('the pane says what is true: not checked and stopped, or working; the card is drawn in full with the same button, and no box', () => {
    expect(THREAD_CHECKING).toBe('This thread is still checking this package. The signature box opens when it finishes.')
    expect(THREAD_NOT_CHECKED).toBe('This thread has not checked this version of the package yet.')
    expect(CHECK_BUTTON).toBe('Check this package')
    for (const [busy, says, not] of [[false, THREAD_NOT_CHECKED, THREAD_CHECKING], [true, THREAD_CHECKING, THREAD_NOT_CHECKED]] as const) {
      const card = draw(cardOf(), {}, { busy })
      const all = texts(card).join('\n')
      expect(all).toContain('Hi! Is the new booking link live yet? Do Saturday slots show?')
      expect(all).toContain('Hi Dana, yes, the new booking link is live now: example.com/book. Saturday 9 to 1 shows on it. Book a test slot and tell us if anything looks off.')
      expect(all).toContain(says)
      expect(all).not.toContain(not)
      expect([...buttons(card).keys()]).toContain('Check this package')
      expect([...buttons(card).keys()]).not.toContain(SIGN)
      expect(all).not.toContain('your signature is the go')
    }
  })

  test('checked and stopped: the box, and neither line nor the button. Checked and working: the working line, the button and no box', () => {
    const open = draw(cardOf(), { [LABEL]: 0 })
    expect([...buttons(open).keys()]).toContain(SIGN)
    expect([...buttons(open).keys()]).not.toContain('Check this package')
    expect(texts(open).join('\n')).not.toContain(THREAD_CHECKING)
    expect(texts(open).join('\n')).not.toContain(THREAD_NOT_CHECKED)
    const working = draw(cardOf(), { [LABEL]: 0 }, { busy: true })
    expect([...buttons(working).keys()]).toEqual(expect.arrayContaining(['Check this package']))
    expect([...buttons(working).keys()]).not.toContain(SIGN)
    expect(texts(working).join('\n')).toContain(THREAD_CHECKING)
  })

  test('the button asks for exactly the words, and with any text in the prompt box it writes nothing and says so, as the sign path does', async () => {
    const asked: string[] = []
    buttons(draw(cardOf(), {}, { onCheck: label => asked.push(label) })).get('Check this package')?.()
    expect(asked).toEqual([LABEL])
    const t = unchecked()
    await pressCheck(t.$, LABEL)
    expect(t.fills).toEqual([`Check package ${LABEL}`])
    expect(await checkMissOf(t.$)).toBeNull()
    expect(texts(await drawn(t)).join('\n')).not.toContain('holds a draft')
    expect(texts(await drawn(t)).join('\n')).not.toContain('Type this in the thread')
    expect(CHECK_DRAFT(LABEL)).toBe(`Your prompt box holds a draft, so type: Check package ${LABEL}`)
    for (const busy of [false, true]) {
      const drafting = unchecked('a note I was writing')
      if (busy) await turnBegan(drafting.$)
      await pressCheck(drafting.$, LABEL)
      expect(drafting.fills).toEqual([])
      expect(texts(await drawn(drafting)).join('\n')).toContain(`Your prompt box holds a draft, so type: Check package ${LABEL}`)
      expect([...buttons(await drawn(drafting)).keys()]).toContain('Check this package')
    }
  })

  test('the draft line goes when the person sends something, and when a press finds the box clear; it is only for that version', async () => {
    const sent = unchecked('a note I was writing')
    await pressCheck(sent.$, LABEL)
    await turnBegan(sent.$)
    expect(await checkMissOf(sent.$)).toBeNull()
    const cleared = unchecked('a note I was writing')
    await pressCheck(cleared.$, LABEL)
    expect(await checkMissOf(cleared.$)).toEqual({ label: LABEL, filled: 'draft' })
    // on another version the line is not drawn
    expect(texts(draw(nextCard(), {}, { checkMiss: await checkMissOf(cleared.$) })).join('\n')).not.toContain('holds a draft')
    // the person clears the box and presses again: the words go in, and the line goes
    ;(cleared.$ as unknown as { prompt: { read: () => Promise<{ text: string; cursor: number }> } }).prompt.read = async () => ({ text: '', cursor: 0 })
    await pressCheck(cleared.$, LABEL)
    expect(cleared.fills).toEqual([`Check package ${LABEL}`])
    expect(await checkMissOf(cleared.$)).toBeNull()
    // the words already in the box are no draft: nothing is written, and nothing is said
    const same = unchecked(`Check package ${LABEL}`)
    await pressCheck(same.$, LABEL)
    expect(same.fills).toEqual([])
    expect(await checkMissOf(same.$)).toBeNull()
  })

  describe('a prompt box that cannot be read or filled', () => {
    type Box = { prompt: { read: () => Promise<unknown>; fill: () => Promise<unknown> } }
    const WORDS = `Type this in the thread: Check package ${LABEL}`
    const CASES: Array<[string, (b: Box['prompt']) => void]> = [
      ['the box cannot be read', b => void (b.read = async () => { throw new Error('no prompt box on this surface') })],
      ['the box cannot be filled', b => void (b.fill = async () => { throw new Error('no prompt box on this surface') })],
      ['the fill is refused', b => void (b.fill = async () => ({ isFilled: false }))],
    ]

    test('the words', () => {
      expect(CHECK_TYPE(LABEL)).toBe(WORDS)
    })

    for (const [why, breakBox] of CASES) {
      for (const busy of [false, true]) {
        test(`${why}, ${busy ? 'while the thread works' : 'with the thread stopped'}: the pane says what to type, with the button still there and no box`, async () => {
          const t = unchecked()
          if (busy) await turnBegan(t.$)
          breakBox((t.$ as unknown as Box).prompt)
          await pressCheck(t.$, LABEL)
          expect(t.fills).toEqual([])
          expect(await checkMissOf(t.$)).toEqual({ label: LABEL, filled: 'none' })
          const said = await drawn(t)
          expect(texts(said).join('\n')).toContain(WORDS)
          expect(texts(said).join('\n')).not.toContain('holds a draft')
          expect([...buttons(said).keys()]).toContain('Check this package')
          expect([...buttons(said).keys()]).not.toContain(SIGN)
        })
      }
    }

    test('the line goes when a turn starts, and when a press gets its words in; it is only for that version, and a draft found later says the draft line', async () => {
      const started = unchecked()
      ;(started.$ as unknown as Box).prompt.read = async () => { throw new Error('no prompt box') }
      await pressCheck(started.$, LABEL)
      expect(texts(draw(nextCard(), {}, { checkMiss: await checkMissOf(started.$) })).join('\n')).not.toContain('Type this in the thread')
      await turnBegan(started.$)
      expect(await checkMissOf(started.$)).toBeNull()

      const t = unchecked()
      const box = (t.$ as unknown as Box).prompt
      const reads = box.read
      box.read = async () => { throw new Error('no prompt box') }
      await pressCheck(t.$, LABEL)
      expect(await checkMissOf(t.$)).toEqual({ label: LABEL, filled: 'none' })
      box.read = async () => ({ text: 'a note I was writing', cursor: 0 })
      await pressCheck(t.$, LABEL)
      expect(await checkMissOf(t.$)).toEqual({ label: LABEL, filled: 'draft' })
      expect(texts(await drawn(t)).join('\n')).toContain(`Your prompt box holds a draft, so type: Check package ${LABEL}`)
      expect(texts(await drawn(t)).join('\n')).not.toContain('Type this in the thread')
      box.read = reads
      await pressCheck(t.$, LABEL)
      expect(t.fills).toEqual([`Check package ${LABEL}`])
      expect(await checkMissOf(t.$)).toBeNull()
    })

    test('a value from an older version, or an odd one, reads as none', async () => {
      const t = unchecked()
      t.state.set('cardCheckMiss', 'something older')
      expect(await checkMissOf(t.$)).toBeNull()
    })
  })

  test('a surface with no Button: the words and the label stand as text, as the card\'s other buttons do', () => {
    const noButton = { Box: 'Box', Text: 'Text' } as never
    const card = drawCard(noButton, { card: cardOf(), marks: { signed: {} }, checked: {}, busy: true, checkMiss: null, now: 0, onSign: () => undefined, onCheck: () => undefined, onAsk: () => undefined, onPage: () => undefined })
    const all = texts(card).join('\n')
    expect(all).toContain(THREAD_CHECKING)
    expect(all).toContain(CHECK_BUTTON)
    expect(all).not.toContain('Type in the thread')
  })

  test('the holds speak first: a card that is held says why, and asks for no check', () => {
    for (const card of [cardOf({ own: false }), cardOf({ current: OTHER }), cardOf({ gap: 'the page holds a line the card does not (x)' })]) {
      for (const busy of [false, true]) {
        const held = draw(card, {}, { busy })
        expect(texts(held).join('\n')).not.toContain(THREAD_CHECKING)
        expect(texts(held).join('\n')).not.toContain(THREAD_NOT_CHECKED)
        expect([...buttons(held).keys()]).not.toContain('Check this package')
      }
    }
  })

  test('the real order from 2026-11-07: a press before the check is on record writes no record and puts no words in the box', async () => {
    const t = unchecked()
    await pressSign(t.$, LABEL, t.log)
    expect(t.files.size).toBe(0)
    await t.advance(SIGN_FILL_MS)
    expect(t.fills).toEqual([])
    expect(t.gos).toEqual([])
    expect((t.state.get('cardMarks') as MmCardMarks | undefined)?.signed ?? {}).toEqual({})
    // ready at t1, more tool calls, a press at t2 while the turn runs: refused the same way
    await turnBegan(t.$)
    await notePending(t.$, [LABEL])
    expect(buttons(draw(t.state.get('card') as MmCard, await checkedOf(t.$))).has('✍  Click to sign and send')).toBe(false)
    await pressSign(t.$, LABEL, t.log)
    expect(t.files.size).toBe(0)
    expect(t.appends).toEqual([])
    await t.advance(SIGN_FILL_MS)
    expect(t.fills).toEqual([])
    expect(t.gos).toEqual([])
    expect((t.state.get('cardMarks') as MmCardMarks | undefined)?.signed ?? {}).toEqual({})
    // the turn ends: the same press now signs, and the words go in
    await turnEnded(t.$, true)
    expect(buttons(draw(t.state.get('card') as MmCard, await checkedOf(t.$))).has('✍  Click to sign and send')).toBe(true)
    await pressSign(t.$, LABEL, t.log)
    expect((t.files.get(SIGNED_FILE) ?? '').split('\n').filter(Boolean).length).toBe(1)
    await t.advance(SIGN_FILL_MS)
    expect(t.gos).toEqual([`Send package ${LABEL}`])
  })

  test('a new hash closes the box until the thread answers for that version; a press on it records nothing', async () => {
    const t = unchecked()
    await checkedNow(t.$, LABEL)
    expect([...buttons(draw(t.state.get('card') as MmCard, await checkedOf(t.$))).keys()]).toContain('✍  Click to sign and send')
    t.state.set('card', nextCard())
    expect(holdOf(t.state.get('card') as MmCard)).toBe('')
    const closed = draw(t.state.get('card') as MmCard, await checkedOf(t.$))
    expect([...buttons(closed).keys()]).toContain('Check this package')
    expect([...buttons(closed).keys()]).not.toContain('✍  Click to sign and send')
    await pressSign(t.$, NEXT, t.log)
    expect(t.files.size).toBe(0)
    await checkedNow(t.$, NEXT)
    expect([...buttons(draw(t.state.get('card') as MmCard, await checkedOf(t.$))).keys()]).toContain('✍  Click to sign and send')
  })

  test('a page that changes under the same hash does not close it: the Cc plan approval adds', async () => {
    const before = CARD_PAIRS["rob's mail, plan not approved"] as { tree: { package_id: string; package_sha256: string; label: string } }
    const after = CARD_PAIRS["rob's mail, plan approved"] as { page: string; tree: { package_sha256: string; label: string } }
    expect(after.tree.package_sha256).toBe(before.tree.package_sha256)
    const t = unchecked()
    t.state.set('card', cardOf({ packageId: before.tree.package_id, current: before.tree.package_sha256, tree: readTree(JSON.parse(JSON.stringify(before.tree))) as MmCardTree }))
    await checkedNow(t.$, before.tree.label)
    t.now.page = { markdown: after.page, sha: after.tree.package_sha256 }
    t.now.render = JSON.stringify(after.tree)
    expect(await refreshCard(t.$, { packageId: before.tree.package_id, signer: 'Test Signer', home: HOME, note: async () => undefined }, t.now.page)).toBe('changed')
    const drawn = draw(t.state.get('card') as MmCard, await checkedOf(t.$))
    expect([...buttons(drawn).keys()]).toContain('✍  Click to sign and send')
    expect(texts(drawn).join('\n')).not.toContain(THREAD_CHECKING)
  })

  test('a printed page is read off its closing line, and nothing else opens the box', () => {
    expect(printedTags(`…\n\nOne go sends 1 item. Package \`${LABEL}\`.`)).toEqual([LABEL])
    expect(printedTags('One go sends all 3 items now and schedules 2 follow-ups. Package `0123456789ab`.')).toEqual(['0123456789ab'])
    expect(printedTags('One go closes this package: no reply needed. Package `abcdefabcdef`.')).toEqual(['abcdefabcdef'])
    expect(printedTags(`The old tag was Package \`${LABEL}\`.`)).toEqual([])
    expect(printedTags('Send package 3f1c9a7e5b2d')).toEqual([])
    expect(printedTags('One go posts this reply. Ask `3f1c9a7e5b2d`.')).toEqual([])
  })

  test('the wait is no hold: `holdOf` and `cardVerdict` say nothing of it, or `mm card` could never answer ready', async () => {
    const t = unchecked()
    expect(await checkedOf(t.$)).toEqual({})
    const card = t.state.get('card') as MmCard
    expect(holdOf(card)).toBe('')
    expect(cardVerdict(card, SMS_TREE.package_id)).toBe('')
  })

  test('the end of a turn: one that answered makes what it left pending checked, and one that stopped short drops it', async () => {
    const t = unchecked()
    await notePending(t.$, [LABEL])
    expect(await checkedOf(t.$)).toEqual({})
    await turnEnded(t.$, false)
    expect(await checkedOf(t.$)).toEqual({})
    // nothing pending is left for a later turn to open
    await turnEnded(t.$, true)
    expect(await checkedOf(t.$)).toEqual({})
    await notePending(t.$, [LABEL])
    await turnEnded(t.$, true)
    expect(isChecked(await checkedOf(t.$), LABEL)).toBe(true)
    // once: the next turn's end has nothing new to do
    const had = await checkedOf(t.$)
    t.setTime(2_000_000)
    await turnEnded(t.$, true)
    expect(await checkedOf(t.$)).toEqual(had)
  })

  test('only the same turn: a ready that lands after its interrupted turn ended is gone when the next turn starts', async () => {
    const t = unchecked()
    await turnEnded(t.$, false)
    await notePending(t.$, [LABEL])
    await turnBegan(t.$)
    await turnEnded(t.$, true)
    expect(await checkedOf(t.$)).toEqual({})
    // what the earlier turns finished stands
    await checkedNow(t.$, LABEL)
    await turnBegan(t.$)
    expect(isChecked(await checkedOf(t.$), LABEL)).toBe(true)
  })

  test('a session that dies before its turn ends keeps nothing: the box is closed, the button works, and the next finished turn opens it', async () => {
    const dying = unchecked()
    await notePending(dying.$, [LABEL])
    // its state goes with it: what a new process of the thread starts from
    const t = unchecked()
    const fresh = await drawn(t, { onCheck: label => void pressCheck(t.$, label) })
    expect(buttons(fresh).has('✍  Click to sign and send')).toBe(false)
    buttons(fresh).get('Check this package')?.()
    await new Promise(r => setTimeout(r, 0))
    expect(t.fills).toEqual([`Check package ${LABEL}`])
    await checkedNow(t.$, LABEL)
    expect(buttons(draw(t.state.get('card') as MmCard, await checkedOf(t.$))).has('✍  Click to sign and send')).toBe(true)
  })

  test('a new hash from OW clears both for the old version; the same hash, and a read with none, clear nothing', async () => {
    const id = '12121212-1212-4212-8212-121212121212'
    const t = unchecked()
    await noteVersion(t.$, id, SHA)
    await checkedNow(t.$, LABEL)
    await notePending(t.$, [LABEL])
    await noteVersion(t.$, id, SHA)
    expect(isChecked(await checkedOf(t.$), LABEL)).toBe(true)
    await noteVersion(t.$, id, null)
    expect(isChecked(await checkedOf(t.$), LABEL)).toBe(true)
    expect(currentOf(id, null)).toBeNull()
    await noteVersion(t.$, id, NEXT_SHA)
    expect(currentOf(id, null)).toBe(NEXT_SHA)
    expect(await checkedOf(t.$)).toEqual({})
    // and nothing pending comes back at the end of the turn
    await turnEnded(t.$, true)
    expect(await checkedOf(t.$)).toEqual({})
    // back to the first version: it waits for the thread again
    await noteVersion(t.$, id, SHA)
    expect(isChecked(await checkedOf(t.$), LABEL)).toBe(false)
  })

  describe('the note a press leaves in the transcript', () => {
    /** The first 12 of the record's `page_sha256`, off the file the send gate reads. */
    const recordPage = (t: ReturnType<typeof thread>) => (JSON.parse((t.files.get(SIGNED_FILE) ?? '').trim().split('\n').at(-1) as string) as { page_sha256: string }).page_sha256.slice(0, 12)
    /** A thread with this card and its check on record. */
    const ready = async () => {
      const t = unchecked()
      await checkedNow(t.$, LABEL)
      return t
    }

    test('its words with the page the record signed, as a user row of one text block, written once, and always record, note, then (0.7.41) the go', async () => {
      expect(SIGNED_NOTE('3f1c9a7e5b2d', 'abcdefabcdef')).toBe('[Massmarket bridge, no reply needed] Card signed in the side pane: Package 3f1c9a7e5b2d, page abcdefabcdef. Nothing has been sent.')
      const t = await ready()
      await pressSign(t.$, LABEL, t.log)
      const page12 = recordPage(t)
      expect(page12).toBe((await sha256Hex(SMS_PAGE)).slice(0, 12))
      expect(t.appends).toEqual([{ message: { type: 'user', content: [{ type: 'text', text: `[Massmarket bridge, no reply needed] Card signed in the side pane: Package ${LABEL}, page ${page12}. Nothing has been sent.` }] } }])
      expect(t.order).toEqual(['record', 'note'])
      await t.advance(SIGN_FILL_MS)
      expect(t.order).toEqual(['record', 'note', 'go'])
      // a second press while the signature stands writes neither
      await pressSign(t.$, LABEL, t.log)
      await t.advance(SIGN_FILL_MS)
      expect(t.appends.length).toBe(1)
      expect(t.order).toEqual(['record', 'note', 'go'])
    })

    for (const how of ['throws', 'denied'] as const) {
      test(`an append that ${how === 'throws' ? 'the engine refuses' : 'a plugin above answers with a deny'}: no go sent and no words in the box, the box says to try again, and the record stands with no note`, async () => {
        const t = await ready()
        t.now.append = how
        await pressSign(t.$, LABEL, t.log)
        await t.advance(SIGN_FILL_MS)
        expect(t.order).toEqual(['record'])
        expect(t.fills).toEqual([])
        expect(t.submits).toEqual([])
        expect(t.appends).toEqual([])
        const marks = t.state.get('cardMarks') as MmCardMarks
        expect(marks.signed).toEqual({})
        expect(marks.notice?.kind).toBe('retry')
        expect(t.notes.join('\n')).toContain('not appended')
        expect(t.notes.join('\n')).not.toContain('Nothing has been sent')
        const said = texts(draw(t.state.get('card') as MmCard, await checkedOf(t.$), { marks })).join(' ')
        expect(said).toContain('That did not go through, so nothing was signed. Try again, or ask your thread to print the page.')
        // it goes through on the next press: a record and a note of its own, then the go
        t.now.append = 'stores'
        await pressSign(t.$, LABEL, t.log)
        await t.advance(SIGN_FILL_MS)
        expect(t.order).toEqual(['record', 'record', 'note', 'go'])
        expect(t.appends.length).toBe(1)
      })
    }

    test('a record that cannot be written leaves no note either', async () => {
      const t = await ready()
      ;(t.$ as unknown as { fs: { write: () => Promise<void> } }).fs.write = async () => {
        throw new Error('EACCES: no write here')
      }
      await pressSign(t.$, LABEL, t.log)
      await t.advance(SIGN_FILL_MS)
      expect(t.appends).toEqual([])
      expect(t.fills).toEqual([])
      expect(t.submits).toEqual([])
    })

    test('nothing reaches the transcript when the press is refused for want of a check, or for a card that moved', async () => {
      const first = unchecked()
      await notePending(first.$, [LABEL])
      await pressSign(first.$, LABEL, first.log)
      expect(first.appends).toEqual([])
      const moved = await ready()
      moved.now.page = { markdown: NEXT_PAGE, sha: NEXT_SHA }
      moved.now.render = NEXT_TREE
      await pressSign(moved.$, LABEL, moved.log)
      expect(moved.appends).toEqual([])
    })
  })

  describe('the box is closed while the thread works', () => {
    const working = (status: string, more: { teammateId?: string; id?: string } = {}) => ({ id: 'agent_1', status, ...more })

    test('"change the second paragraph": an open box closes when the turn starts, a press is refused, and the check stands when the turn ends with the same hash', async () => {
      const t = unchecked()
      await checkedNow(t.$, LABEL)
      expect(await busyOf(t.$)).toBe(false)
      expect([...buttons(await drawn(t)).keys()]).toContain(SIGN)
      // the person sends a change
      await turnBegan(t.$)
      expect(await busyOf(t.$)).toBe(true)
      const closed = await drawn(t)
      expect([...buttons(closed).keys()]).not.toContain(SIGN)
      expect(texts(closed).join('\n')).toContain(THREAD_CHECKING)
      await pressSign(t.$, LABEL, t.log)
      await t.advance(SIGN_FILL_MS)
      expect(t.files.size).toBe(0)
      expect(t.appends).toEqual([])
      expect(t.fills).toEqual([])
      expect((t.state.get('cardMarks') as MmCardMarks | undefined)?.signed ?? {}).toEqual({})
      // a same-hash re-check in the turn does not open it either
      await notePending(t.$, [LABEL])
      expect([...buttons(await drawn(t)).keys()]).not.toContain(SIGN)
      await turnEnded(t.$, true)
      expect(await busyOf(t.$)).toBe(false)
      expect(isChecked(await checkedOf(t.$), LABEL)).toBe(true)
      expect([...buttons(await drawn(t)).keys()]).toContain(SIGN)
    })

    test('a turn that adds no check leaves one on record for the same hash', async () => {
      const t = unchecked()
      await checkedNow(t.$, LABEL)
      await turnBegan(t.$)
      await turnEnded(t.$, true)
      expect(isChecked(await checkedOf(t.$), LABEL)).toBe(true)
      expect([...buttons(await drawn(t)).keys()]).toContain(SIGN)
    })

    test('any end of a turn clears busy with no sub-agent at work, whatever its reason', async () => {
      const t = unchecked()
      await turnBegan(t.$)
      await turnEnded(t.$, false)
      expect(await busyOf(t.$)).toBe(false)
      expect(texts(await drawn(t)).join('\n')).toContain(THREAD_NOT_CHECKED)
    })

    test('a background sub-agent still at work at the end of the turn: busy stays, the pending ready is dropped, and the thread has to ask again', async () => {
      const t = unchecked()
      await turnBegan(t.$)
      await notePending(t.$, [LABEL])
      t.now.agents = [working('running')]
      await turnEnded(t.$, true)
      expect(await busyOf(t.$)).toBe(true)
      expect(await checkedOf(t.$)).toEqual({})
      const held = await drawn(t)
      expect([...buttons(held).keys()]).not.toContain(SIGN)
      expect(texts(held).join('\n')).toContain(THREAD_CHECKING)
      // it ends, the engine starts a turn, and that turn's end clears busy: nothing pending came through
      t.now.agents = [working('completed')]
      await turnBegan(t.$)
      await turnEnded(t.$, true)
      expect(await busyOf(t.$)).toBe(false)
      expect(await checkedOf(t.$)).toEqual({})
      expect(texts(await drawn(t)).join('\n')).toContain(THREAD_NOT_CHECKED)
      // the thread asks again, and that turn's end opens the box
      await turnBegan(t.$)
      await notePending(t.$, [LABEL])
      await turnEnded(t.$, true)
      expect([...buttons(await drawn(t)).keys()]).toContain(SIGN)
    })

    test('a check on record stands while a later turn leaves a sub-agent at work; the box waits for it', async () => {
      const t = unchecked()
      await checkedNow(t.$, LABEL)
      await turnBegan(t.$)
      t.now.agents = [working('running')]
      await turnEnded(t.$, true)
      expect(await busyOf(t.$)).toBe(true)
      expect(isChecked(await checkedOf(t.$), LABEL)).toBe(true)
      expect([...buttons(await drawn(t)).keys()]).not.toContain(SIGN)
      await pressSign(t.$, LABEL, t.log)
      expect(t.files.size).toBe(0)
      t.now.agents = []
      await turnBegan(t.$)
      await turnEnded(t.$, true)
      expect([...buttons(await drawn(t)).keys()]).toContain(SIGN)
    })

    for (const status of ['pending', 'running', 'waiting']) {
      test(`a sub-agent ${status} counts as at work`, async () => {
        const t = unchecked()
        t.now.agents = [working('completed', { id: 'agent_0' }), working(status)]
        await turnBegan(t.$)
        await turnEnded(t.$, true)
        expect(await busyOf(t.$)).toBe(true)
      })
    }

    for (const status of ['idle', 'completed', 'failed', 'killed']) {
      test(`a sub-agent ${status} does not`, async () => {
        const t = unchecked()
        t.now.agents = [working(status)]
        await turnBegan(t.$)
        await turnEnded(t.$, true)
        expect(await busyOf(t.$)).toBe(false)
      })
    }

    test('a teammate in a terminal pane of its own does not: the word it last wrote outlives a dead pane. One in this session does', async () => {
      const t = unchecked()
      t.now.agents = [working('running', { id: 'sam@team', teammateId: 'sam@team' })]
      await turnBegan(t.$)
      await turnEnded(t.$, true)
      expect(await busyOf(t.$)).toBe(false)
      t.now.agents = [working('running', { id: 'agent_2', teammateId: 'sam@team' })]
      await turnBegan(t.$)
      await turnEnded(t.$, true)
      expect(await busyOf(t.$)).toBe(true)
    })

    test('a list that cannot be read stays busy and drops what was pending; the Check button starts a new turn, and that turn\'s end clears it', async () => {
      const t = unchecked()
      await turnBegan(t.$)
      await notePending(t.$, [LABEL])
      t.now.agents = 'throws'
      await turnEnded(t.$, true)
      expect(await busyOf(t.$)).toBe(true)
      expect(await checkedOf(t.$)).toEqual({})
      const stuck = await drawn(t, { onCheck: label => void pressCheck(t.$, label) })
      expect([...buttons(stuck).keys()]).not.toContain(SIGN)
      buttons(stuck).get('Check this package')?.()
      await new Promise(r => setTimeout(r, 0))
      expect(t.fills).toEqual([`Check package ${LABEL}`])
      // the person presses Enter
      t.now.agents = []
      await turnBegan(t.$)
      await notePending(t.$, [LABEL])
      await turnEnded(t.$, true)
      expect(await busyOf(t.$)).toBe(false)
      expect([...buttons(await drawn(t)).keys()]).toContain(SIGN)
    })

    test('the turn mark moves at every start and end of a turn, so a call can tell it outlived its turn', async () => {
      const t = unchecked()
      const at = turnMark()
      await turnBegan(t.$)
      expect(turnMark()).toBe(at + 1)
      await turnEnded(t.$, true)
      expect(turnMark()).toBe(at + 2)
    })
  })

  test('a thread keeps the newest 30 versions, an odd value reads as none, and only a tag goes on record', async () => {
    const t = unchecked()
    const tags = Array.from({ length: 35 }, (_, i) => i.toString(16).padStart(12, '0'))
    for (const tag of tags) await checkedNow(t.$, tag)
    const kept = await checkedOf(t.$)
    expect(Object.keys(kept).length).toBe(30)
    expect(isChecked(kept, tags[4] as string)).toBe(false)
    expect(isChecked(kept, tags[5] as string)).toBe(true)
    expect(isChecked(kept, 'constructor')).toBe(false)
    await notePending(t.$, ['not a tag', ''])
    await turnEnded(t.$, true)
    expect(Object.keys(await checkedOf(t.$)).length).toBe(30)
    t.state.set('cardChecked', 'something older')
    expect(await checkedOf(t.$)).toEqual({})
  })

  test('a press after the check still reads the package again: a card whose hash moved records nothing, and the words stay out', async () => {
    const t = unchecked()
    await checkedNow(t.$, LABEL)
    t.now.page = { markdown: NEXT_PAGE, sha: NEXT_SHA }
    t.now.render = NEXT_TREE
    await pressSign(t.$, LABEL, t.log)
    expect(t.files.size).toBe(0)
    await t.advance(SIGN_FILL_MS)
    expect(t.fills).toEqual([])
    expect(t.gos).toEqual([])
    expect((t.state.get('cardMarks') as MmCardMarks).notice?.kind).toBe('changed')
    // and the box is closed on the new version, saying why
    const said = texts(draw(t.state.get('card') as MmCard, await checkedOf(t.$), { marks: t.state.get('cardMarks') as MmCardMarks })).join('\n')
    expect(said).toContain(THREAD_NOT_CHECKED)
    expect(said).toContain('The package changed, so nothing was signed. Read it again, then sign.')
  })
})

describe('0.7.40 the Changes field: the person\'s words go into the thread, never the go', () => {
  const ELS_IN = { Box: 'Box', Text: 'Text', Button: 'Button', Link: 'Link', Svg: 'Svg', Input: 'Input' } as never
  const draw = (card: MmCard, over: Partial<CardDraw> = {}) =>
    drawCard(ELS_IN, { card, marks: { signed: {} }, checked: { [LABEL]: 0 }, busy: false, checkMiss: null, now: 1_000_000, onSign: () => undefined, onCheck: () => undefined, onAsk: () => undefined, onPage: () => undefined, onFeedback: () => undefined, surface: 'desktop', ...over })
  /** The Inputs of a drawing, in order, with their props. */
  const inputs = (node: unknown, out: Array<Record<string, unknown>> = []): Array<Record<string, unknown>> => {
    if (!node || typeof node !== 'object') return out
    if (Array.isArray(node)) {
      for (const n of node) inputs(n, out)
      return out
    }
    // the engine's elements carry an Input's handlers beside `props`, as one `onEvent` that Enter reaches with `{ kind: 'submit', value }`
    const o = node as { type?: unknown; props?: Record<string, unknown>; children?: unknown; onEvent?: unknown }
    const onEvent = o.onEvent as ((e: { kind: string; value: string }) => void) | undefined
    if (o.type === 'Input') out.push({ ...(o.props ?? {}), onSubmit: typeof onEvent === 'function' ? (value: string) => onEvent({ kind: 'submit', value }) : o.props?.onSubmit })
    inputs(o.props?.children, out)
    inputs(o.children, out)
    return out
  }
  /** What the person's words became: the prompts the thread got, the box's words, the record file and the transcript. */
  const withSubmit = (how: 'enters' | 'drop' | 'throws' = 'enters', box = '') => {
    const t = thread(box)
    t.state.set('card', cardOf())
    const submitted: string[] = []
    /** Every submit as the field made it, its options with it. */
    const asks: Array<Record<string, unknown>> = []
    ;(t.$ as unknown as { prompt: Record<string, unknown> }).prompt.submit = async (input: { text: string }) => {
      asks.push({ ...input })
      if (how === 'throws') throw new Error('the session could not take a prompt')
      if (how === 'drop') return { drop: 'a Stop hook stands' }
      submitted.push(input.text)
      return { text: input.text }
    }
    return { ...t, submitted, asks }
  }
  const PKG_ID = SMS_TREE.package_id as string
  /** The card the field was drawn on: its package and tag. */
  const DRAWN = { packageId: PKG_ID, label: LABEL }
  /** A tree whose drawn text has `from` swapped for `to`, as the renderer would draw that package. */
  const swapped = (from: string, to: string): MmCardTree => readTree(JSON.parse(JSON.stringify(SMS_TREE).replace(from, to))) as MmCardTree

  test('the field sits just above the open box, in the client\'s own thread, with its words; the caption names it', () => {
    const open = draw(cardOf())
    const fields = inputs(open)
    expect(fields).toHaveLength(1)
    expect(fields[0]).toMatchObject({ key: `mm-card-feedback:${LABEL}`, label: 'Changes', placeholder: 'What should change? Your thread revises the package and shows it here again.', submitLabel: 'Send to thread', rows: 3 })
    expect([FEEDBACK_LABEL, FEEDBACK_PLACEHOLDER, FEEDBACK_SUBMIT]).toEqual(['Changes', 'What should change? Your thread revises the package and shows it here again.', 'Send to thread'])
    expect(texts(open).join('\n')).toContain(`One press signs and sends: "Send package ${LABEL}" goes to your thread as your go, and it sends the package. Changes go in the Changes box above or the chat box.`)
    expect(texts(open).join('\n')).not.toContain('Changes go in the chat box as usual.')
    // above the box: the field comes before the sign button in the drawing
    const order = JSON.stringify(open)
    expect(order.indexOf(`mm-card-feedback:${LABEL}`)).toBeLessThan(order.indexOf(`mm-card-sign-btn:${LABEL}`))
  })

  test('the field is not tied to the box: it shows while the thread works, before the check and under a hold, once, above the sign area', () => {
    const field = [{ key: `mm-card-feedback:${LABEL}` }]
    expect(inputs(draw(cardOf(), { busy: true }))).toMatchObject(field)
    expect(inputs(draw(cardOf(), { checked: {} }))).toMatchObject(field)
    expect(inputs(draw(cardOf({ current: OTHER })))).toMatchObject(field)
    expect(inputs(draw(cardOf({ gap: 'the page holds a line the card does not' })))).toMatchObject(field)
    for (const d of [draw(cardOf(), { busy: true }), draw(cardOf({ current: OTHER }))]) {
      expect(inputs(d)).toHaveLength(1)
      const order = JSON.stringify(d)
      const under = Math.max(order.indexOf(`mm-card-wait:${LABEL}`), order.indexOf(`mm-card-hold:${LABEL}`))
      expect(under).toBeGreaterThan(-1)
      expect(order.indexOf(`mm-card-feedback:${LABEL}`)).toBeLessThan(under)
    }
  })

  test('while a signature for this tag stands (a go is armed) there is no field and nothing in its place; once it no longer stands the field is back', () => {
    const signedAt = 1_000_000 - 60_000
    const mark = { label: LABEL, signer: 'Test Signer', at: signedAt, pageSha: 'p'.repeat(64), filled: 'sent' as const }
    const sealed = draw(cardOf({ pageSha: 'p'.repeat(64) }), { marks: { signed: { [LABEL]: mark } }, feedback: { label: LABEL, said: 'sent' } })
    expect(texts(sealed).join('\n')).toContain(`Sealed and sent: your go for Package ${LABEL} is in the thread`)
    expect(inputs(sealed)).toEqual([])
    expect(JSON.stringify(sealed)).not.toContain('mm-card-changes:')
    expect(texts(sealed).join('\n')).not.toContain(FEEDBACK_SAID.sent)
    // past SIGN_VALID_MS, or for another page, the signature stands no more: the field is back
    expect(inputs(draw(cardOf({ pageSha: 'p'.repeat(64) }), { marks: { signed: { [LABEL]: mark } }, now: signedAt + SIGN_VALID_MS + 1 }))).toHaveLength(1)
    expect(inputs(draw(cardOf({ pageSha: 'q'.repeat(64) }), { marks: { signed: { [LABEL]: mark } } }))).toHaveLength(1)
  })

  test('a card the renderer drew with no sign box still has the field, once, at its end', () => {
    const pair = CARD_PAIRS['later messages'] as { tree: unknown }
    const t = readTree(JSON.parse(JSON.stringify(pair.tree))) as MmCardTree
    expect(signOf(t)).toBeNull()
    expect(canChange(t)).toBe(true)
    const d = draw(cardOf({ tree: t, current: t.package_sha256 }), { checked: { [t.label]: 0 } })
    expect(inputs(d)).toMatchObject([{ key: `mm-card-feedback:${t.label}` }])
    const order = JSON.stringify(d)
    expect(order.indexOf(`mm-card-feedback:${t.label}`)).toBeLessThan(order.indexOf('mm-card-page:'))
  })

  test('canChange reads the closing, foot and banner lines alone: a client subject "Approved, thanks" settles nothing, the approval banner does', () => {
    const pair = CARD_PAIRS['everything'] as { tree: unknown }
    const everything = readTree(JSON.parse(JSON.stringify(pair.tree))) as MmCardTree
    expect(canChange(everything)).toBe(true)
    const subject = readTree(JSON.parse(JSON.stringify(pair.tree).replace('ZZ_hdr_subject', 'Approved, thanks'))) as MmCardTree
    expect(JSON.stringify(subject)).toContain('Approved, thanks')
    expect(canChange(subject)).toBe(true)
    // a follow-up's subject, and a draft title, are no state line either
    expect(canChange(readTree(JSON.parse(JSON.stringify(pair.tree).replace('ZZ_fu_subject', 'Approved, thanks'))) as MmCardTree)).toBe(true)
    // the banner the renderer draws in place of the box once the package is approved (render_visual.py part_approve)
    const banner = tree()
    const swap = (nodes: MmCardTree['nodes']): void => {
      for (const [i, n] of nodes.entries()) {
        if (n.sign) nodes[i] = { c: 'rp-banner rp-ok', r: [{ s: '✓', c: 'rp-icon' }, { s: 'Approved by Rob Eason, Mon Nov 9, 2:00 PM ET.' }] }
        else if (n.k) swap(n.k)
      }
    }
    swap(banner.nodes)
    expect(signOf(banner)).toBeNull()
    expect(canChange(banner)).toBe(false)
    expect(inputs(draw(cardOf({ tree: banner })))).toEqual([])
  })

  test('an approved package is settled as a closed or a sent one is: no field, nothing in its place; a body that says "Approved" settles nothing', () => {
    const approved = swapped('One go sends 1 item. Package ', 'Approved by Rob Eason, Mon Nov 9, 2:00 PM ET. Package ')
    expect(canChange(approved)).toBe(false)
    const d = draw(cardOf({ tree: approved }), { feedback: { label: LABEL, said: 'sent' } })
    expect(inputs(d)).toEqual([])
    expect(JSON.stringify(d)).not.toContain('mm-card-changes:')
    expect(canChange(swapped('One go sends 1 item. Package ', 'Approved, Mon Nov 9, 2:00 PM ET. Package '))).toBe(false)
    // the client's own words, or ours in a draft, never read as the card's state
    expect(canChange(swapped('Hi! Is the new booking link live yet? Do Saturday slots show?', 'Approved, thanks. Do Saturday slots show?'))).toBe(true)
    expect(canChange(swapped('Book a test slot and tell us if anything looks off.', 'Approved, by us.'))).toBe(true)
  })

  test('no field on a package that can no longer change: closed with no reply owed, or with nothing left to send', () => {
    const closed = readTree(JSON.parse(JSON.stringify((CARD_PAIRS['closed no reply'] as { tree: unknown }).tree))) as MmCardTree
    expect(canChange(closed)).toBe(false)
    expect(inputs(draw(cardOf({ tree: closed, current: closed.package_sha256 }), { checked: { [closed.label]: 0 } }))).toEqual([])
    const sent = swapped('One go sends 1 item. Package ', 'Nothing is left to send. Package ')
    expect(canChange(sent)).toBe(false)
    expect(inputs(draw(cardOf({ tree: sent })))).toEqual([])
    const foot = swapped('Nothing for Rob to decide.', 'Nothing is left to send.')
    expect(canChange(foot)).toBe(false)
    // the words alone inside a body are no state line
    expect(canChange(swapped('Book a test slot and tell us if anything looks off.', 'Book a test slot. Nothing is left to send.'))).toBe(true)
    expect(canChange(tree())).toBe(true)
    // and the line it left is not drawn there either
    expect(texts(draw(cardOf({ tree: sent }), { feedback: { label: LABEL, said: 'sent' } })).join('\n')).not.toContain(FEEDBACK_SAID.sent)
  })

  test('no field on another client\'s card, on a surface with no Input, or with no handler; the line still shows where the field cannot', () => {
    expect(inputs(draw(cardOf({ own: false })))).toEqual([])
    expect(texts(draw(cardOf({ own: false }), { feedback: { label: LABEL, said: 'sent' } })).join('\n')).not.toContain(FEEDBACK_SAID.sent)
    const noInput = drawCard(ELS, { card: cardOf(), marks: { signed: {} }, checked: { [LABEL]: 0 }, busy: false, checkMiss: null, now: 1_000_000, onSign: () => undefined, onCheck: () => undefined, onAsk: () => undefined, onPage: () => undefined, onFeedback: () => undefined, feedback: { label: LABEL, said: 'sent' } })
    expect(inputs(noInput)).toEqual([])
    expect(texts(noInput).join('\n')).toContain(FEEDBACK_SAID.sent)
    expect(inputs(draw(cardOf(), { onFeedback: undefined }))).toEqual([])
  })

  test('where no field is drawn (a surface with no Input, as mobile), the caption under the box does not name the Changes box', () => {
    const noInput = drawCard(ELS, { card: cardOf(), marks: { signed: {} }, checked: { [LABEL]: 0 }, busy: false, checkMiss: null, now: 1_000_000, onSign: () => undefined, onCheck: () => undefined, onAsk: () => undefined, onPage: () => undefined, onFeedback: () => undefined })
    const said = texts(noInput).join('\n')
    expect(said).toContain(`One press signs and sends: "Send package ${LABEL}" goes to your thread as your go, and it sends the package. Changes go in the chat box.`)
    expect(said).not.toContain('Changes box')
    expect(texts(draw(cardOf(), { onFeedback: undefined })).join('\n')).not.toContain('Changes box')
    // with the field above it, the caption names it
    expect(texts(draw(cardOf())).join('\n')).toContain('Changes go in the Changes box above or the chat box.')
  })

  test('the field and the caption that names it are the desktop\'s alone: an Input in the element table says nothing of the surface', () => {
    // every surface's table holds an Input (the engine completes them), mobile's included: the surface decides
    for (const surface of ['mobile', 'terminal', 'vscode', undefined]) {
      const d = draw(cardOf(), { surface })
      expect(inputs(d), String(surface)).toEqual([])
      const said = texts(d).join('\n')
      expect(said, String(surface)).toContain(`One press signs and sends: "Send package ${LABEL}" goes to your thread as your go, and it sends the package. Changes go in the chat box.`)
      expect(said, String(surface)).not.toContain('Changes box')
      // the line a submit left still shows there
      expect(texts(draw(cardOf(), { surface, feedback: { label: LABEL, said: 'sent' } })).join('\n'), String(surface)).toContain(FEEDBACK_SAID.sent)
    }
    expect(inputs(draw(cardOf(), { surface: 'desktop' }))).toHaveLength(1)
  })

  test('while a press is being checked there is no field, and the field takes nothing: the go may be about to be armed', async () => {
    const checking = { signed: {}, checking: { label: LABEL, at: 1_000_000 - 1_000 } }
    const d = draw(cardOf(), { marks: checking })
    expect(inputs(d)).toEqual([])
    expect(JSON.stringify(d)).not.toContain('mm-card-changes:')
    const t = withSubmit()
    t.state.set('cardMarks', checking)
    await pressFeedback(t.$, DRAWN, 'tighten the subject line')
    expect(t.submitted).toEqual([])
    expect(t.fills).toEqual([])
    expect(await feedbackOf(t.$)).toBeNull()
    // a check long since over holds nothing back
    expect(inputs(draw(cardOf(), { marks: { signed: {}, checking: { label: LABEL, at: 0 } } }))).toHaveLength(1)
  })

  test('Enter hands the drawn tag and the words to the handler', () => {
    const got: Array<[string, string]> = []
    const field = inputs(draw(cardOf(), { onFeedback: (label, words) => void got.push([label, words]) }))[0]
    ;(field?.onSubmit as (v: string) => void)('make it shorter')
    expect(got).toEqual([[LABEL, 'make it shorter']])
  })

  test('the line it leaves is drawn for that tag alone, while the box is open and while the thread works; a new tag clears it', () => {
    const sent = { label: LABEL, said: 'sent' as const }
    expect(texts(draw(cardOf(), { feedback: sent })).join('\n')).toContain(FEEDBACK_SAID.sent)
    expect(texts(draw(cardOf(), { feedback: sent, busy: true })).join('\n')).toContain(FEEDBACK_SAID.sent)
    expect(texts(draw(cardOf(), { feedback: { label: 'aaaaaaaaaaaa', said: 'sent' } })).join('\n')).not.toContain(FEEDBACK_SAID.sent)
    expect(FEEDBACK_SAID.sent).toBe('Sent to your thread. It is revising the package and will show the new card here.')
    expect(FEEDBACK_SAID.go).toBe('That reads like a go. Use the box below to sign and send.')
    expect(FEEDBACK_SAID.filled).toBe('That did not reach your thread, so it is in your prompt box. Press Enter to send it.')
    expect(FEEDBACK_SAID.draft).toBe('Your prompt box holds a draft. Type the change in the chat box instead.')
  })

  test('the words go into the thread as exactly the feedback prompt, trimmed, for the card\'s tag and signer, and the card says so', async () => {
    const t = withSubmit()
    await pressFeedback(t.$, DRAWN, '   Make the second paragraph shorter.  \n')
    expect(t.submitted).toEqual([`Feedback on Package ${LABEL} from Test Signer: Make the second paragraph shorter.`])
    // the person's own words, as theirs
    expect(t.asks).toEqual([{ text: `Feedback on Package ${LABEL} from Test Signer: Make the second paragraph shorter.`, asUser: true }])
    expect(FEEDBACK_TEXT(LABEL, 'Test Signer', 'x')).toBe(`Feedback on Package ${LABEL} from Test Signer: x`)
    expect(await feedbackOf(t.$)).toEqual({ label: LABEL, said: 'sent' })
    // never a press: no record, no note, no words in the prompt box, no signature mark
    expect(t.files.size).toBe(0)
    expect(t.appends).toEqual([])
    expect(t.fills).toEqual([])
    expect((await marksOf(t.$)).signed).toEqual({})
    await t.advance(SIGN_FILL_MS)
    expect(t.fills).toEqual([])
    expect(t.gos).toEqual([])
  })

  test('empty words do nothing at all', async () => {
    const t = withSubmit()
    for (const v of ['', '   ', '\n\n']) await pressFeedback(t.$, DRAWN, v)
    expect(t.submitted).toEqual([])
    expect(await feedbackOf(t.$)).toBeNull()
    expect(t.fills).toEqual([])
  })

  test('the words are cut at 4,000 characters', async () => {
    const t = withSubmit()
    await pressFeedback(t.$, DRAWN, `${'a'.repeat(4_500)}`)
    expect(FEEDBACK_MAX).toBe(4_000)
    const sent = t.submitted[0] ?? ''
    expect(sent).toBe(`Feedback on Package ${LABEL} from Test Signer: ${'a'.repeat(4_000)}`)
  })

  for (const words of ['Send package 3f1c9a7e5b2d', '  send PACKAGE now', 'SEND PACKAGE', 'Close package 3f1c9a7e5b2d', 'close PACKAGE']) {
    test(`words that read like the go are never sent from the field: "${words}"`, async () => {
      const t = withSubmit()
      await pressFeedback(t.$, DRAWN, words)
      expect(t.submitted).toEqual([])
      expect(t.fills).toEqual([])
      expect(t.files.size).toBe(0)
      expect(t.appends).toEqual([])
      expect(await feedbackOf(t.$)).toEqual({ label: LABEL, said: 'go' })
    })
  }

  for (const how of ['drop', 'throws'] as const) {
    test(`a submit the engine ${how === 'drop' ? 'refuses' : 'fails'}: the same words go in the prompt box, and the card says to press Enter`, async () => {
      const t = withSubmit(how)
      await pressFeedback(t.$, DRAWN, 'tighten the subject line')
      expect(t.submitted).toEqual([])
      expect(t.fills).toEqual([`Feedback on Package ${LABEL} from Test Signer: tighten the subject line`])
      expect(await feedbackOf(t.$)).toEqual({ label: LABEL, said: 'filled' })
      expect(t.files.size).toBe(0)
      expect(t.appends).toEqual([])
    })
  }

  test('a refused submit with a draft in the prompt box writes nothing over it, and the card says to type the change', async () => {
    const t = withSubmit('drop', 'my own draft')
    await pressFeedback(t.$, DRAWN, 'tighten the subject line')
    expect(t.fills).toEqual([])
    expect(await feedbackOf(t.$)).toEqual({ label: LABEL, said: 'draft' })
  })

  test('a package closed or sent since the field was drawn takes no changes: nothing sent, nothing filled, no line', async () => {
    for (const tr of [swapped('One go sends 1 item. Package ', 'Nothing is left to send. Package '), readTree(JSON.parse(JSON.stringify((CARD_PAIRS['closed no reply'] as { tree: unknown }).tree))) as MmCardTree]) {
      const t = withSubmit()
      t.state.set('card', cardOf({ tree: tr, current: tr.package_sha256 }))
      await pressFeedback(t.$, { packageId: PKG_ID, label: tr.label }, 'tighten the subject line')
      expect(t.submitted).toEqual([])
      expect(t.fills).toEqual([])
      expect(await feedbackOf(t.$)).toBeNull()
    }
  })

  test('the words go for the tag that was drawn; a card that moved on while the person typed sends nothing and says so under the new tag', async () => {
    const t = withSubmit()
    const next = readTree(JSON.parse(NEXT_TREE)) as MmCardTree
    t.state.set('card', cardOf({ current: NEXT_SHA, tree: next }))
    await pressFeedback(t.$, DRAWN, 'one more change')
    expect(t.submitted).toEqual([])
    expect(t.fills).toEqual([])
    expect(await feedbackOf(t.$)).toEqual({ label: NEXT, said: 'changed' })
    expect(FEEDBACK_SAID.changed).toBe('This package changed while you typed. Read the new card and send your change again.')
    // the new card draws that line, under its own field
    expect(texts(draw(cardOf({ current: NEXT_SHA, tree: next }), { checked: { [NEXT]: 0 }, feedback: { label: NEXT, said: 'changed' } })).join('\n')).toContain(FEEDBACK_SAID.changed)
    // the drawn tag on the card that is current: sent for it
    await pressFeedback(t.$, { packageId: PKG_ID, label: NEXT }, 'one more change')
    expect(t.submitted).toEqual([`Feedback on Package ${NEXT} from ${signOf(next)?.signer}: one more change`])
  })

  test('another client\'s card, or another package, takes no changes: nothing sent, nothing filled, no line', async () => {
    for (const [card, drawn] of [
      [cardOf({ own: false }), DRAWN],
      [cardOf(), { packageId: 'bbbbbbbb-cccc-4ddd-8eee-ffffffffffff', label: LABEL }],
      [cardOf({ packageId: 'bbbbbbbb-cccc-4ddd-8eee-ffffffffffff' }), DRAWN],
      [cardOf({ tree: null }), DRAWN],
    ] as Array<[MmCard, { packageId: string; label: string }]>) {
      const t = withSubmit()
      t.state.set('card', card)
      await pressFeedback(t.$, drawn, 'tighten the subject line')
      expect(t.submitted).toEqual([])
      expect(t.fills).toEqual([])
      expect(await feedbackOf(t.$)).toBeNull()
    }
  })

  test('while a signature for this tag stands, the field takes nothing: the go is armed, so nothing is sent beside it', async () => {
    const t = withSubmit()
    t.state.set('card', cardOf({ pageSha: 'p'.repeat(64) }))
    t.state.set('cardMarks', { signed: { [LABEL]: { label: LABEL, signer: 'Test Signer', at: 1_000_000 - 1_000, pageSha: 'p'.repeat(64), filled: 'filled' } } })
    await pressFeedback(t.$, DRAWN, 'tighten the subject line')
    expect(t.submitted).toEqual([])
    expect(t.fills).toEqual([])
    expect(await feedbackOf(t.$)).toBeNull()
  })

  test('an approved package takes no changes either', async () => {
    const t = withSubmit()
    t.state.set('card', cardOf({ tree: swapped('One go sends 1 item. Package ', 'Approved by Rob Eason, Mon Nov 9, 2:00 PM ET. Package ') }))
    await pressFeedback(t.$, DRAWN, 'tighten the subject line')
    expect(t.submitted).toEqual([])
    expect(await feedbackOf(t.$)).toBeNull()
  })

  test('a thread at work takes the words once it finishes, and the card says so, Stop included', async () => {
    const t = withSubmit()
    t.state.set('cardBusy', true)
    expect(await busyOf(t.$)).toBe(true)
    await pressFeedback(t.$, DRAWN, 'tighten the subject line')
    expect(t.submitted).toEqual([`Feedback on Package ${LABEL} from Test Signer: tighten the subject line`])
    expect(await feedbackOf(t.$)).toEqual({ label: LABEL, said: 'busy' })
    expect(FEEDBACK_SAID.busy).toBe('Your thread is busy, so it reads this when it finishes. A send already under way is not stopped by this: press Stop for that.')
    expect(texts(draw(cardOf(), { busy: true, feedback: { label: LABEL, said: 'busy' } })).join('\n')).toContain(FEEDBACK_SAID.busy)
  })

  test('once the change is in, a go left in the prompt box for this tag is cleared and its signature mark dropped: no go stays armed', async () => {
    const t = withSubmit('enters', `Send package ${LABEL}`)
    // a signature that no longer stands (another page), its words still in the box
    t.state.set('card', cardOf({ pageSha: 'q'.repeat(64) }))
    const old = { label: LABEL, signer: 'Test Signer', at: 1_000_000 - 1_000, pageSha: 'p'.repeat(64), filled: 'filled' as const }
    const other = { ...old, label: '0'.repeat(12) }
    t.state.set('cardMarks', { signed: { [LABEL]: old, ['0'.repeat(12)]: other } })
    await pressFeedback(t.$, DRAWN, 'tighten the subject line')
    expect(t.submitted).toEqual([`Feedback on Package ${LABEL} from Test Signer: tighten the subject line`])
    expect(t.fills).toEqual([''])
    expect((await marksOf(t.$)).signed).toEqual({ ['0'.repeat(12)]: other })
    expect(await feedbackOf(t.$)).toEqual({ label: LABEL, said: 'sent' })
    expect(t.files.size).toBe(0)
    expect(t.appends).toEqual([])
  })

  test('(0.7.96) a "Close package <12>" go left in the prompt box is cleared the same way once a change is in', async () => {
    const t = withSubmit('enters', `Close package ${LABEL}`)
    await pressFeedback(t.$, DRAWN, 'tighten the subject line')
    expect(t.submitted).toEqual([`Feedback on Package ${LABEL} from Test Signer: tighten the subject line`])
    expect(t.fills).toEqual([''])
  })

  test('(0.7.96) on a card whose go only closes it, words that read like the go are answered in its own words', () => {
    expect(FEEDBACK_SAID.goClose).toBe('That reads like a go. Use the box below to sign and close with no reply.')
    const raw = JSON.parse(JSON.stringify(SMS_TREE))
    const line = `One go closes this package: no reply needed. Package ${LABEL}.`
    raw.nodes.at(-1).k[0].r = [{ s: line }]
    raw.nodes.at(-1).k[0].fp = fnv1a(line)
    const close = cardOf({ tree: readTree(raw) as MmCardTree })
    expect(texts(draw(close, { feedback: { label: LABEL, said: 'go' } })).join('\n')).toContain(FEEDBACK_SAID.goClose)
    expect(texts(draw(cardOf(), { feedback: { label: LABEL, said: 'go' } })).join('\n')).toContain(FEEDBACK_SAID.go)
  })

  test('a prompt box holding anything but this tag\'s go is never touched: a draft, another package\'s go', async () => {
    for (const box of ['my own draft', `Send package ${'0'.repeat(12)}`, `Send package ${LABEL} and more`]) {
      const t = withSubmit('enters', box)
      await pressFeedback(t.$, DRAWN, 'tighten the subject line')
      expect(t.submitted).toHaveLength(1)
      expect(t.fills).toEqual([])
    }
  })

  test('a submit the thread did not take clears nothing: the go stays as it was, and the words go to the box as before', async () => {
    const t = withSubmit('drop', `Send package ${LABEL}`)
    t.state.set('cardMarks', { signed: { [LABEL]: { label: LABEL, signer: 'Test Signer', at: 0, pageSha: 'p'.repeat(64), filled: 'filled' } } })
    await pressFeedback(t.$, DRAWN, 'tighten the subject line')
    expect(t.fills).toEqual([])
    expect(Object.keys((await marksOf(t.$)).signed)).toEqual([LABEL])
    expect(await feedbackOf(t.$)).toEqual({ label: LABEL, said: 'draft' })
  })
})

describe('0.7.40 the row of the thread\'s own `mm card` call: everything but a ready answer is the engine\'s row', () => {
  const rowHook = hooks['ui.render:{"component":"ToolUse"}'] as (($: unknown, e: Record<string, unknown>, next: (e: unknown) => unknown) => Promise<unknown>) | undefined
  const PKG = SMS_TREE.package_id as string
  const READY = `card ready: Package ${LABEL}. The whole package is checked and drawn in this thread, under this call, and in the side pane.`
  const row = (over: Record<string, unknown> = {}, props: Record<string, unknown> = {}) => ({
    surface: 'desktop', component: 'ToolUse', requestId: 'toolu_1',
    props: { tool_use_id: 'toolu_1', tool: 'mcp__mm-bridge__mm', input: { args: `card ${PKG}` }, isRunning: false, isErrored: false, isInterrupted: false, output: READY, ...props },
    ...over,
  })
  /** The thread's `$` with a surface's elements, and the engine's own row as `next` answers it. */
  const drawing = () => {
    const t = thread()
    ;(t.$ as unknown as Record<string, unknown>).ui = { resolve: () => ({ Box: 'Box', Text: 'Text', Button: 'Button', Link: 'Link', Svg: 'Svg', Input: 'Input', Markdown: 'Markdown' }) }
    // the pane's client part, drawn: the pane shows this card
    t.state.set('view', { text: '## Example Dental · reply package', heading: '' })
    return t
  }
  const ENGINE_ROW = { engine: 'row' }
  const engine = () => ENGINE_ROW
  const passes = async (t: ReturnType<typeof drawing>, e: Record<string, unknown>) => expect(await rowHook?.(t.$, e, engine)).toBe(ENGINE_ROW)

  test('the hook is registered', () => {
    expect(typeof rowHook).toBe('function')
  })

  test('not ready, any other text, another command, another tool: the engine\'s row, untouched', async () => {
    const t = drawing()
    t.state.set('card', cardOf())
    await noteAsked(t.$, { packageId: PKG, label: LABEL, toolUseId: 'toolu_1' })
    await passes(t, row({}, { output: 'card not ready: the card is still being drawn. Print the whole page.' }))
    await passes(t, row({}, { output: 'something else' }))
    await passes(t, row({}, { output: undefined }))
    await passes(t, row({}, { input: { args: 'queue' }, output: READY }))
    await passes(t, row({}, { input: { args: `card ${PKG.slice(0, 8)}` } }))
    await passes(t, row({}, { input: {} }))
    await passes(t, row({}, { tool: 'Bash' }))
    await passes(t, row({}, { tool: 'mcp__other__mm' }))
  })

  test('a call still running, errored or interrupted: the engine\'s row', async () => {
    const t = drawing()
    t.state.set('card', cardOf())
    await noteAsked(t.$, { packageId: PKG, label: LABEL, toolUseId: 'toolu_1' })
    await passes(t, row({}, { isRunning: true, output: undefined }))
    await passes(t, row({}, { isErrored: true }))
    await passes(t, row({}, { isInterrupted: true }))
  })

  test('every surface but the desktop and (0.7.71) the phone: the engine\'s row', async () => {
    const t = drawing()
    t.state.set('card', cardOf())
    await noteAsked(t.$, { packageId: PKG, label: LABEL, toolUseId: 'toolu_1' })
    for (const surface of ['terminal', 'vscode']) await passes(t, row({ surface }))
    // and the desktop draws its own
    expect(await rowHook?.(t.$, row(), engine)).not.toBe(ENGINE_ROW)
    // (0.7.71) the phone too: a bordered card that keeps the engine's row first (register-updates-time-card-3.test.ts has the whole of it)
    const phone = (await rowHook?.(t.$, row({ surface: 'mobile' }), engine)) as { props: Record<string, unknown>; children: unknown[] }
    expect(phone.props.borderStyle).toBe('round')
    expect(phone.children[0]).toBe(ENGINE_ROW)
  })

  test('a draw that throws is the engine\'s row, with one line in bridge-notices.log', async () => {
    const t = drawing()
    t.state.set('card', cardOf({ tree: { ...tree(), nodes: 5 as never } }))
    await noteAsked(t.$, { packageId: PKG, label: LABEL, toolUseId: 'toolu_1' })
    await passes(t, row())
    for (let i = 0; i < 50; i++) await Promise.resolve()
    const log = t.files.get(`${HOME}/.claude/mm-hooks/bridge-notices.log`) ?? ''
    expect(log).toContain(`card for package ${PKG} could not be drawn in the thread: `)
    // the same failure again draws the engine's row and writes no second line
    await passes(t, row())
    for (let i = 0; i < 50; i++) await Promise.resolve()
    expect((t.files.get(`${HOME}/.claude/mm-hooks/bridge-notices.log`) ?? '').trim().split('\n')).toHaveLength(1)
  })

  test('the draw failures noted once each are kept to 200, the oldest dropped first', () => {
    expect(ROW_FAILURES_MAX).toBe(200)
    const key = (n: number) => `cap-test-${n}`
    for (let n = 0; n <= 200; n++) expect(firstRowFailure(key(n))).toBe(true)
    // 201 noted: the first has gone, so it is noted again; the newest is still held
    expect(firstRowFailure(key(200))).toBe(false)
    expect(firstRowFailure(key(1))).toBe(false)
    expect(firstRowFailure(key(0))).toBe(true)
  })

  test('the three lines in place of the card, word for word', async () => {
    const t = drawing()
    t.state.set('card', cardOf())
    await noteAsked(t.$, { packageId: PKG, label: LABEL, toolUseId: 'toolu_2' })
    // the same tag, not the live call
    expect(texts(await rowHook?.(t.$, row(), engine))).toEqual([ROW_AGAIN(LABEL)])
    expect(ROW_AGAIN(LABEL)).toBe(`Shown again below. Package ${LABEL}.`)
    // a tag since replaced
    const older = `card ready: Package ${'0'.repeat(12)}. The whole package is checked and drawn in this thread, under this call, and in the side pane.`
    expect(texts(await rowHook?.(t.$, row({}, { output: older }), engine))).toEqual([ROW_REPLACED('0'.repeat(12), LABEL)])
    expect(ROW_REPLACED('0'.repeat(12), LABEL)).toBe(`Package ${'0'.repeat(12)} was replaced by Package ${LABEL}. Read and sign the newer card below.`)
    // a package the bridge no longer holds
    t.state.set('card', NO_CARD)
    expect(texts(await rowHook?.(t.$, row(), engine))).toEqual([ROW_GONE])
    expect(ROW_GONE).toBe('This card is not held here right now. Open this client in the side pane, or ask your thread to show the package again.')
  })

  test('(0.7.42) a card\'s version is the whole hash, or the 12-character tag its page named; the row\'s two replaced lines, word for word', () => {
    const sha = `${LABEL}${'0'.repeat(52)}`
    expect(sameVersion(sha, sha)).toBe(true)
    expect(sameVersion(LABEL, sha)).toBe(true)
    expect(sameVersion('f'.repeat(64), sha)).toBe(false)
    expect(sameVersion('bbbbbbbbbbbb', sha)).toBe(false)
    // a fragment that is neither the hash nor the tag is no version
    expect(sameVersion(LABEL.slice(0, 6), sha)).toBe(false)
    expect(sameVersion('', sha)).toBe(false)
    expect(ROW_REPLACED_PANE('0'.repeat(12), LABEL)).toBe(`Package ${'0'.repeat(12)} was replaced by Package ${LABEL}. The newer card is in the side pane, and your thread draws it here once it checks it.`)
  })

  // (0.7.41, Rob 2026-11-09: "make it disappear from the side panel once it's sent, whether you send it in the side panel or from the chat")
  test('(0.7.41) a package the last sync lists nowhere (sent, closed, handed on): its row says so, never to open it again', async () => {
    const t = drawing()
    const stored: Record<string, unknown> = {}
    ;(t.$ as unknown as Record<string, unknown>).store = { get: async (k: string) => stored[k] }
    t.state.set('card', NO_CARD)
    t.state.set('view', { text: '', heading: '' })
    await noteAsked(t.$, { packageId: PKG, label: LABEL, toolUseId: 'toolu_1' })
    // no sync on record: the line it had
    expect(texts(await rowHook?.(t.$, row(), engine))).toEqual([ROW_GONE])
    // a sync that still lists the package (its client's own, or open): the line it had
    stored['mm.last'] = { at: 1, items: [{ projectId: 'p', packageId: PKG, kind: 'ready', open: null }] }
    expect(texts(await rowHook?.(t.$, row(), engine))).toEqual([ROW_GONE])
    stored['mm.last'] = { at: 1, items: [{ projectId: 'p', packageId: null, kind: 'task', open: { id: PKG, state: 'held_by_other' } }] }
    expect(texts(await rowHook?.(t.$, row(), engine))).toEqual([ROW_GONE])
    // a sync that lists it nowhere
    stored['mm.last'] = { at: 2, items: [{ projectId: 'q', packageId: null, kind: 'task', open: null }] }
    const drawn = await rowHook?.(t.$, row(), engine)
    expect(texts(drawn)).toEqual([ROW_LEFT(LABEL)])
    expect(buttons(drawn).size).toBe(0)
    expect(ROW_LEFT(LABEL)).toBe(`Package ${LABEL} is no longer waiting: the last sync lists nothing of it for you to send.`)
    // a store that cannot be read: the line it had
    ;(t.$ as unknown as Record<string, unknown>).store = { get: async () => { throw new Error('no store') } }
    expect(texts(await rowHook?.(t.$, row(), engine))).toEqual([ROW_GONE])
  })

  test('where the pane draws no card (its client part shows none), the live row draws one dim line and no box: the pane\'s own test', async () => {
    const t = drawing()
    t.state.set('card', cardOf())
    await noteAsked(t.$, { packageId: PKG, label: LABEL, toolUseId: 'toolu_1' })
    expect(cardDrawable('## Example Dental · reply package', cardOf())).toBe(true)
    for (const view of [{ text: '', heading: '' }, undefined]) {
      t.state.set('view', view)
      expect(cardDrawable(view?.text, cardOf())).toBe(false)
      const drawn = await rowHook?.(t.$, row(), engine)
      expect(texts(drawn)).toEqual([ROW_GONE])
      expect(buttons(drawn).size).toBe(0)
    }
    // a card not yet read is not drawn by the pane either
    expect(cardDrawable('## Example Dental · reply package', cardOf({ tree: null }))).toBe(false)
  })

  test('with no live call on record (a new process), every ready row draws the not-held line, never "Shown again below"', async () => {
    const t = drawing()
    t.state.set('card', cardOf())
    expect(await askedOf(t.$)).toBeNull()
    expect(texts(await rowHook?.(t.$, row(), engine))).toEqual([ROW_GONE])
    const older = `card ready: Package ${'0'.repeat(12)}. The whole package is checked and drawn in this thread, under this call, and in the side pane.`
    expect(texts(await rowHook?.(t.$, row({}, { output: older }), engine))).toEqual([ROW_GONE])
    // a live call for another package is none for this one
    await noteAsked(t.$, { packageId: 'bbbbbbbb-cccc-4ddd-8eee-ffffffffffff', label: LABEL, toolUseId: 'toolu_1' })
    expect(texts(await rowHook?.(t.$, row(), engine))).toEqual([ROW_GONE])
  })

  test('the live call draws the card, from content blocks as well as a plain string', async () => {
    const t = drawing()
    t.state.set('card', cardOf())
    await noteAsked(t.$, { packageId: PKG, label: LABEL, toolUseId: 'toolu_1' })
    for (const output of [READY, [{ type: 'text', text: READY }], { content: [{ type: 'text', text: READY }], isError: false }, { result: READY }]) {
      const all = texts(await rowHook?.(t.$, row({}, { output }), engine)).join('\n')
      expect(all).toContain('Hi! Is the new booking link live yet? Do Saturday slots show?')
      expect(all).toContain('✍  Click to sign and send')
    }
    expect(await askedOf(t.$)).toMatchObject({ packageId: PKG, label: LABEL, toolUseId: 'toolu_1' })
  })
})

describe('0.7.40 the answer under a row the bridge drew is hidden, and a folded group holding the live call is unfolded', () => {
  type Hook = ($: unknown, e: Record<string, unknown>, next: (e: unknown) => unknown) => Promise<unknown>
  const rowHook = hooks['ui.render:{"component":"ToolUse"}'] as Hook
  const resultHook = hooks['ui.render:{"component":"ToolResult"}'] as Hook
  const groupHook = hooks['ui.render:{"component":"ToolGroup"}'] as Hook
  const PKG = SMS_TREE.package_id as string
  const READY = `card ready: Package ${LABEL}. The whole package is checked and drawn in this thread, under this call, and in the side pane.`
  const ENGINE = { engine: 'drawing' }
  const engine = () => ENGINE
  const drawing = () => {
    const t = thread()
    const invalidated: string[] = []
    ;(t.$ as unknown as Record<string, unknown>).ui = {
      resolve: () => ({ Box: 'Box', Text: 'Text', Button: 'Button', Link: 'Link', Svg: 'Svg', Input: 'Input', Markdown: 'Markdown' }),
      invalidate: (event: string) => void invalidated.push(event),
    }
    t.state.set('card', cardOf())
    t.state.set('view', { text: '## Example Dental · reply package', heading: '' })
    return { ...t, invalidated }
  }
  const useRow = (id: string, props: Record<string, unknown> = {}, surface = 'desktop') => ({
    surface, component: 'ToolUse', requestId: id,
    props: { tool_use_id: id, tool: 'mcp__mm-bridge__mm', input: { args: `card ${PKG}` }, isRunning: false, isErrored: false, isInterrupted: false, output: READY, ...props },
  })
  const resultRow = (id: string, props: Record<string, unknown> = {}, surface = 'desktop') => ({
    surface, component: 'ToolResult', requestId: id, props: { tool_use_id: id, tool: 'mcp__mm-bridge__mm', output: READY, isErrored: false, ...props },
  })
  /** An empty Box: nothing visible. */
  const isEmptyBox = (tree: unknown) => {
    const o = tree as { type?: unknown; props?: { children?: unknown }; children?: unknown }
    const kids = [o.props?.children, o.children].flat().filter(x => x !== undefined && x !== null && x !== false && !(Array.isArray(x) && x.length === 0))
    return o.type === 'Box' && kids.length === 0 && texts(tree).length === 0
  }

  test('the hooks are registered', () => {
    expect(typeof resultHook).toBe('function')
    expect(typeof groupHook).toBe('function')
  })

  test('under the live card one dim line says how to get the page; under each of the three lines nothing visible. Any other result: the engine\'s', async () => {
    const t = drawing()
    await noteAsked(t.$, { packageId: PKG, label: LABEL, toolUseId: 'toolu_r1' })
    // the live call: the card, and under it the fail-safe line in place of the model's answer, drawn by the result itself
    expect(texts(await rowHook(t.$, useRow('toolu_r1'), engine)).join('\n')).toContain('Hi! Is the new booking link live yet?')
    const hint = (await resultHook(t.$, resultRow('toolu_r1'), engine)) as { type?: unknown; props?: { dimColor?: unknown } }
    expect(texts(hint)).toEqual([RESULT_HINT])
    expect(hint.type).toBe('Text')
    expect(hint.props?.dimColor).toBe(true)
    expect(RESULT_HINT).toBe(`If any part of the card above doesn't show, say "print the page" and your thread prints the whole package as text.`)
    expect(texts(hint).join('')).not.toContain('card ready')
    // an earlier ask of the same tag: its line, and its answer hidden too
    expect(texts(await rowHook(t.$, useRow('toolu_r0'), engine))).toEqual([ROW_AGAIN(LABEL)])
    expect(isEmptyBox(await resultHook(t.$, resultRow('toolu_r0'), engine))).toBe(true)
    // a row the hook never drew, another tool, another surface: the engine's
    expect(await resultHook(t.$, resultRow('toolu_never'), engine)).toBe(ENGINE)
    expect(await resultHook(t.$, resultRow('toolu_r1', { tool: 'Bash' }), engine)).toBe(ENGINE)
    expect(await resultHook(t.$, resultRow('toolu_r1', {}, 'terminal'), engine)).toBe(ENGINE)
    // the first draw of each row asked for one redraw, so an answer drawn before its row is hidden too; a second draw asks for none
    expect(t.invalidated).toEqual(['ui.render', 'ui.render'])
    await rowHook(t.$, useRow('toolu_r1'), engine)
    expect(t.invalidated).toEqual(['ui.render', 'ui.render'])
  })

  test('a row whose draw fell back to the engine\'s keeps its answer: a not-ready answer, a terminal row, a draw that throws', async () => {
    const t = drawing()
    await noteAsked(t.$, { packageId: PKG, label: LABEL, toolUseId: 'toolu_f1' })
    expect(await rowHook(t.$, useRow('toolu_f2', { output: 'card not ready: the card is still being drawn. Print the whole page.' }), engine)).toBe(ENGINE)
    expect(await resultHook(t.$, resultRow('toolu_f2', { output: 'card not ready: the card is still being drawn. Print the whole page.' }), engine)).toBe(ENGINE)
    expect(await rowHook(t.$, useRow('toolu_f1', {}, 'terminal'), engine)).toBe(ENGINE)
    expect(await resultHook(t.$, resultRow('toolu_f1', {}, 'terminal'), engine)).toBe(ENGINE)
    // drawn, then a later draw of the same row falls back (it throws): its answer shows again
    expect(texts(await rowHook(t.$, useRow('toolu_f1'), engine)).join('\n')).toContain('Hi! Is the new booking link live yet?')
    expect(texts(await resultHook(t.$, resultRow('toolu_f1'), engine))).toEqual([RESULT_HINT])
    expect(t.invalidated).toEqual(['ui.render'])
    t.state.set('card', cardOf({ tree: { ...tree(), nodes: 5 as never } }))
    expect(await rowHook(t.$, useRow('toolu_f1'), engine)).toBe(ENGINE)
    expect(await resultHook(t.$, resultRow('toolu_f1'), engine)).toBe(ENGINE)
    // unlisting a listed row asks for one redraw, so an answer already hidden is drawn again; a row never listed asks for none
    expect(t.invalidated).toEqual(['ui.render', 'ui.render'])
    expect(await rowHook(t.$, useRow('toolu_f1'), engine)).toBe(ENGINE)
    expect(t.invalidated).toEqual(['ui.render', 'ui.render'])
  })

  test('a draw failure of the live ready row tells the thread once a tag, framed as the bridge\'s; never for an old row, a not-ready answer or no live call', async () => {
    // a tag no other test here fails on: the told tags are kept for the session
    const next = readTree(JSON.parse(NEXT_TREE)) as MmCardTree
    const NEXT_READY = `card ready: Package ${NEXT}. The whole package is checked and drawn in this thread, under this call, and in the side pane.`
    const t = drawing()
    const asks: Array<Record<string, unknown>> = []
    ;(t.$ as unknown as { prompt: Record<string, unknown> }).prompt.submit = async (input: Record<string, unknown>) => {
      asks.push({ ...input })
      return { text: input.text }
    }
    const settle = async () => {
      for (let i = 0; i < 50; i++) await Promise.resolve()
    }
    t.state.set('card', cardOf({ current: NEXT_SHA, tree: { ...next, nodes: 5 as never } }))
    // with no live call on record, and for a row that is not the live one: their lines, which draw, and nothing told
    expect(texts(await rowHook(t.$, useRow('toolu_x1', { output: NEXT_READY }), engine))).toEqual([ROW_GONE])
    await noteAsked(t.$, { packageId: PKG, label: NEXT, toolUseId: 'toolu_x2' })
    expect(texts(await rowHook(t.$, useRow('toolu_x1', { output: NEXT_READY }), engine))).toEqual([ROW_AGAIN(NEXT)])
    // a not-ready answer of the live call never reaches the draw
    expect(await rowHook(t.$, useRow('toolu_x2', { output: 'card not ready: the card is still being drawn. Print the whole page.' }), engine)).toBe(ENGINE)
    await settle()
    expect(asks).toEqual([])
    // the live ready row: told once, framed (no asUser), in exactly these words
    expect(await rowHook(t.$, useRow('toolu_x2', { output: NEXT_READY }), engine)).toBe(ENGINE)
    await settle()
    expect(asks).toEqual([{ text: DRAW_FAILED(NEXT) }])
    expect(DRAW_FAILED(NEXT)).toBe(`[Massmarket bridge] The card for Package ${NEXT} could not be drawn in this thread. Print the whole page now, as client-reply-prep §9.3 says for a card that is not ready.`)
    // and never again for this tag: a redraw, a later live call
    expect(await rowHook(t.$, useRow('toolu_x2', { output: NEXT_READY }), engine)).toBe(ENGINE)
    await noteAsked(t.$, { packageId: PKG, label: NEXT, toolUseId: 'toolu_x3' })
    expect(await rowHook(t.$, useRow('toolu_x3', { output: NEXT_READY }), engine)).toBe(ENGINE)
    await settle()
    expect(asks).toHaveLength(1)
    // no record, no note, no words in the prompt box
    expect(t.files.has(SIGNED_FILE)).toBe(false)
    expect(t.appends).toEqual([])
    expect(t.fills).toEqual([])
  })

  test('the card\'s page button asks whether anything is missing; open, it says what it always said', () => {
    const els = { Box: 'Box', Text: 'Text', Button: 'Button', Link: 'Link', Svg: 'Svg', Input: 'Input' } as never
    const base = { card: cardOf(), checked: { [LABEL]: 0 }, busy: false, checkMiss: null, now: 1_000_000, onSign: () => undefined, onCheck: () => undefined, onAsk: () => undefined, onPage: () => undefined, surface: 'desktop' }
    expect([...buttons(drawCard(els, { ...base, marks: { signed: {} } })).keys()]).toContain('Anything missing? Show the whole package as text  ▸')
    expect([...buttons(drawCard(els, { ...base, marks: { signed: {} } })).keys()]).not.toContain('Show the page as text  ▸')
    expect([...buttons(drawCard(els, { ...base, marks: { signed: {}, pageOpen: true } })).keys()]).toContain('Hide the page as text  ▾')
  })

  test('a folded group that holds the live call is unfolded; any other group, an unfolded one, or another surface is the engine\'s', async () => {
    const t = drawing()
    await noteAsked(t.$, { packageId: PKG, label: LABEL, toolUseId: 'toolu_g1' })
    const call = (id?: string) => ({ ...(id ? { tool_use_id: id } : {}), tool: 'mcp__mm-bridge__mm', input: { args: `card ${PKG}` }, isRunning: false, isErrored: false, isInterrupted: false, output: READY })
    const group = (calls: unknown[], over: Record<string, unknown> = {}, surface = 'desktop') => ({ surface, component: 'ToolGroup', requestId: 'g', props: { calls, isActive: false, isExpanded: false, ...over } })
    let seen: unknown
    const next = (e: unknown) => {
      seen = e
      return ENGINE
    }
    const holding = group([{ tool_use_id: 'toolu_read', tool: 'Read', input: {}, isRunning: false, isErrored: false, isInterrupted: false }, call('toolu_g1')])
    expect(await groupHook(t.$, holding, next)).toBe(ENGINE)
    expect(seen).toEqual({ ...holding, props: { ...holding.props, isExpanded: true } })
    for (const e of [group([call('toolu_other')]), group([call()]), group([call('toolu_g1')], { isExpanded: true }), group([call('toolu_g1')], {}, 'terminal'), group([])]) {
      expect(await groupHook(t.$, e, next)).toBe(ENGINE)
      expect(seen).toBe(e)
    }
    // with no live call on record, nothing is unfolded
    t.state.delete('cardAsked')
    expect(await groupHook(t.$, holding, next)).toBe(ENGINE)
    expect(seen).toBe(holding)
  })
})

// (0.7.48, Rob 2026-11-11: "when these reply packages show up in the thread, I shouldn't have to scroll up and down. The window I'm
// looking at: the reply package end should be the height of the reply package.") The desktop draws a call's row in a frame of at most 70%
// of the window that scrolls inside; a reply's text row has none. So the thread's own line after the live call draws the card.
describe('0.7.48 the card at its whole height: drawn under the thread\'s own line after the live call', () => {
  type Hook = ($: unknown, e: Record<string, unknown>, next: (e: unknown) => unknown) => Promise<unknown>
  const lineHook = hooks['ui.render:{"component":"AssistantMessage"}'] as Hook
  const rowHook = hooks['ui.render:{"component":"ToolUse"}'] as Hook
  const resultHook = hooks['ui.render:{"component":"ToolResult"}'] as Hook
  const PKG = SMS_TREE.package_id as string
  const READY = `card ready: Package ${LABEL}. The whole package is checked and drawn in this thread, under the one line you print now, and in the side pane.`
  const LINE = `The card is below: the go comes from its box, and say "print the page" if any of it doesn't show. Package ${LABEL}.`
  const ENGINE = { engine: 'drawing' }
  const engine = () => ENGINE
  const drawing = () => {
    const t = thread()
    const invalidated: string[] = []
    ;(t.$ as unknown as Record<string, unknown>).ui = {
      resolve: () => ({ Box: 'Box', Text: 'Text', Button: 'Button', Link: 'Link', Svg: 'Svg', Input: 'Input', Markdown: 'Markdown' }),
      invalidate: (event: string) => void invalidated.push(event),
    }
    t.state.set('card', cardOf())
    t.state.set('view', { text: '## Example Dental · reply package', heading: '' })
    return { ...t, invalidated }
  }
  const line = (id: string, text = LINE, surface = 'desktop') => ({ surface, component: 'AssistantMessage', requestId: id, props: { text, isFirstOfReply: true } })
  const useRow = (id: string, props: Record<string, unknown> = {}) => ({
    surface: 'desktop', component: 'ToolUse', requestId: id,
    props: { tool_use_id: id, tool: 'mcp__mm-bridge__mm', input: { args: `card ${PKG}` }, isRunning: false, isErrored: false, isInterrupted: false, output: READY, ...props },
  })
  const resultRow = (id: string) => ({ surface: 'desktop', component: 'ToolResult', requestId: id, props: { tool_use_id: id, tool: 'mcp__mm-bridge__mm', output: READY, isErrored: false } })
  /** The elements directly under a drawing's top Box. */
  const kids = (tree: unknown): unknown[] => {
    const o = tree as { props?: { children?: unknown }; children?: unknown }
    return [o.props?.children, o.children].flat(4).filter(x => x !== undefined && x !== null && x !== false)
  }

  test('the hook is registered, and its two lines word for word', () => {
    expect(typeof lineHook).toBe('function')
    expect(ROW_BELOW(LABEL)).toBe(`The card for Package ${LABEL} is drawn in full below, under your thread's line.`)
    expect(RESULT_HINT_BELOW).toBe(`If any part of the card below doesn't show, say "print the page" and your thread prints the whole package as text.`)
  })

  test('the line after the live call keeps its words and draws the whole card under them; the call\'s row then says where it went', async () => {
    const t = drawing()
    await noteAsked(t.$, { packageId: PKG, label: LABEL, toolUseId: 'toolu_h1' })
    // before the line is drawn, the call's row draws the card, as it always did
    expect(texts(await rowHook(t.$, useRow('toolu_h1'), engine)).join('\n')).toContain('Hi! Is the new booking link live yet?')
    expect(texts(await resultHook(t.$, resultRow('toolu_h1'), engine))).toEqual([RESULT_HINT])
    const before = t.invalidated.length
    const drawn = await lineHook(t.$, line('msg_h1'), engine)
    // the engine's own row first (the thread's words), the card under it, one press for the go
    expect(kids(drawn)[0]).toBe(ENGINE)
    const all = texts(drawn).join('\n')
    expect(all).toContain('Hi! Is the new booking link live yet? Do Saturday slots show?')
    expect(all).toContain('✍  Click to sign and send')
    expect([...buttons(drawn).keys()]).toContain('✍  Click to sign and send')
    expect((drawn as { props?: { flexDirection?: unknown } }).props?.flexDirection).toBe('column')
    // taking the card asked for one redraw, so the call's row draws its line in place of the card
    expect(t.invalidated.length).toBe(before + 1)
    const row = await rowHook(t.$, useRow('toolu_h1'), engine)
    expect(texts(row)).toEqual([ROW_BELOW(LABEL)])
    expect(buttons(row).size).toBe(0)
    expect(texts(await resultHook(t.$, resultRow('toolu_h1'), engine))).toEqual([RESULT_HINT_BELOW])
    // drawn again, the same line draws the card again and asks for no further redraw past the call's row's own
    const settled = t.invalidated.length
    expect(texts(await lineHook(t.$, line('msg_h1'), engine)).join('\n')).toContain('✍  Click to sign and send')
    expect(t.invalidated.length).toBe(settled)
    // a later reply that names the tag too keeps its words alone: one card in the thread
    expect(await lineHook(t.$, line('msg_h2', `Waiting on your signature. Package ${LABEL}.`), engine)).toBe(ENGINE)
  })

  test('a reply that names no tag, another tag, or comes on another surface: the engine\'s row, untouched', async () => {
    const t = drawing()
    await noteAsked(t.$, { packageId: PKG, label: LABEL, toolUseId: 'toolu_h3' })
    expect(await lineHook(t.$, line('msg_h3a', 'The checks pass. Asking for the card now.'), engine)).toBe(ENGINE)
    expect(await lineHook(t.$, line('msg_h3b', `Package ${'0'.repeat(12)} is the older one.`), engine)).toBe(ENGINE)
    for (const surface of ['terminal', 'mobile', 'vscode']) expect(await lineHook(t.$, line(`msg_h3c_${surface}`, LINE, surface), engine)).toBe(ENGINE)
    // none of those took the card: the call's row still draws it
    expect(texts(await rowHook(t.$, useRow('toolu_h3'), engine)).join('\n')).toContain('✍  Click to sign and send')
  })

  test('no live call, a card the bridge no longer holds, one the pane does not draw, or a tag since replaced: the engine\'s row', async () => {
    const t = drawing()
    // no live call on record
    t.state.delete('cardAsked')
    expect(await lineHook(t.$, line('msg_h4a'), engine)).toBe(ENGINE)
    await noteAsked(t.$, { packageId: PKG, label: LABEL, toolUseId: 'toolu_h4' })
    // a live call for another package
    await noteAsked(t.$, { packageId: 'bbbbbbbb-cccc-4ddd-8eee-ffffffffffff', label: LABEL, toolUseId: 'toolu_h4x' })
    expect(await lineHook(t.$, line('msg_h4b'), engine)).toBe(ENGINE)
    await noteAsked(t.$, { packageId: PKG, label: LABEL, toolUseId: 'toolu_h4' })
    // the pane draws no card
    t.state.set('view', { text: '', heading: '' })
    expect(await lineHook(t.$, line('msg_h4c'), engine)).toBe(ENGINE)
    t.state.set('view', { text: '## Example Dental · reply package', heading: '' })
    // the bridge holds no card, or one of a newer tag
    t.state.set('card', NO_CARD)
    expect(await lineHook(t.$, line('msg_h4d'), engine)).toBe(ENGINE)
    t.state.set('card', cardOf({ tree: { ...tree(), label: NEXT } }))
    expect(await lineHook(t.$, line('msg_h4e'), engine)).toBe(ENGINE)
  })

  test('the same tag asked for again: the older line keeps its words, the line after the newer call draws the card', async () => {
    const t = drawing()
    await noteAsked(t.$, { packageId: PKG, label: LABEL, toolUseId: 'toolu_h5a' })
    expect(texts(await lineHook(t.$, line('msg_h5a'), engine)).join('\n')).toContain('✍  Click to sign and send')
    await noteAsked(t.$, { packageId: PKG, label: LABEL, toolUseId: 'toolu_h5b' })
    // the older line was bound to the older call: drawn again now, it is the engine's
    expect(await lineHook(t.$, line('msg_h5a'), engine)).toBe(ENGINE)
    // until the newer line is drawn, the newer call's row draws the card; the older call's row says it is shown again
    expect(texts(await rowHook(t.$, useRow('toolu_h5b'), engine)).join('\n')).toContain('✍  Click to sign and send')
    expect(texts(await rowHook(t.$, useRow('toolu_h5a'), engine))).toEqual([ROW_AGAIN(LABEL)])
    expect(texts(await lineHook(t.$, line('msg_h5b'), engine)).join('\n')).toContain('✍  Click to sign and send')
    expect(texts(await rowHook(t.$, useRow('toolu_h5b'), engine))).toEqual([ROW_BELOW(LABEL)])
  })

  test('a line that cannot draw the card is the engine\'s, with one line in bridge-notices.log, and gives the card back to the call\'s row', async () => {
    const t = drawing()
    await noteAsked(t.$, { packageId: PKG, label: LABEL, toolUseId: 'toolu_h6' })
    expect(texts(await lineHook(t.$, line('msg_h6'), engine)).join('\n')).toContain('✍  Click to sign and send')
    expect(texts(await rowHook(t.$, useRow('toolu_h6'), engine))).toEqual([ROW_BELOW(LABEL)])
    t.state.set('card', cardOf({ tree: { ...tree(), nodes: 5 as never } }))
    const redraws = t.invalidated.length
    expect(await lineHook(t.$, line('msg_h6'), engine)).toBe(ENGINE)
    for (let i = 0; i < 50; i++) await Promise.resolve()
    expect(t.files.get(`${HOME}/.claude/mm-hooks/bridge-notices.log`) ?? '').toContain(`card for package ${PKG} could not be drawn under the thread's line: `)
    // given back, with one redraw: the call's row draws the card again
    expect(t.invalidated.length).toBe(redraws + 1)
    t.state.set('card', cardOf())
    expect(texts(await rowHook(t.$, useRow('toolu_h6'), engine)).join('\n')).toContain('✍  Click to sign and send')
  })

  test('the page as text opens under the card in the line, as it does in the pane', async () => {
    const t = drawing()
    await noteAsked(t.$, { packageId: PKG, label: LABEL, toolUseId: 'toolu_h7' })
    t.state.set('view', { text: '## Example Dental · reply package', heading: '', page: '## The whole page' })
    t.state.set('cardMarks', { signed: {}, pageOpen: true })
    const drawn = await lineHook(t.$, line('msg_h7'), engine)
    const last = kids(drawn).at(-1) as { type?: unknown; props?: { text?: unknown } }
    expect(last.type).toBe('Markdown')
    expect(last.props?.text).toBe('## The whole page')
  })
})

describe('0.7.48 the card is seen, or the page is printed: checked under the thread\'s line once the turn ends', () => {
  type Hook = ($: unknown, e: Record<string, unknown>, next: (e: unknown) => unknown) => Promise<unknown>
  const lineHook = hooks['ui.render:{"component":"AssistantMessage"}'] as Hook
  const bandHook = hooks['ui.render:{"component":"AbovePrompt"}'] as Hook
  const startHook = hooks['turn.start'] as Hook
  const endHook = hooks['turn.complete'] as Hook
  const PKG = SMS_TREE.package_id as string
  const ENGINE = { engine: 'drawing' }
  const engine = () => ENGINE
  const pass = async (e: unknown) => e
  /** A tag of this block's own for each test: the tags told are kept for the session, once a tag. */
  const tag = (n: number) => `abcdef${String(n).padStart(6, '0')}`
  const watching = (label: string) => {
    resetShown()
    const t = thread()
    const asks: string[] = []
    ;(t.$ as unknown as Record<string, unknown>).ui = {
      resolve: () => ({ Box: 'Box', Text: 'Text', Button: 'Button', Link: 'Link', Svg: 'Svg', Input: 'Input', Markdown: 'Markdown' }),
      invalidate: () => undefined,
    }
    ;(t.$ as unknown as { prompt: Record<string, unknown> }).prompt.submit = async (input: { text: string }) => {
      asks.push(input.text)
      return { text: input.text }
    }
    t.state.set('card', cardOf({ tree: { ...tree(), label } }))
    t.state.set('cardChecked', { [label]: 0 })
    t.state.set('view', { text: '## Example Dental · reply package', heading: '' })
    return { ...t, asks }
  }
  const line = (id: string, text: string, surface = 'desktop') => ({ surface, component: 'AssistantMessage', requestId: id, props: { text, isFirstOfReply: true } })
  const band = (surface = 'desktop') => ({ surface, component: 'AbovePrompt', props: { hasSurvey: false } })
  const begin = (t: { $: unknown }) => startHook(t.$, { turnId: 't1' }, pass)
  const end = (t: { $: unknown }, over: Record<string, unknown> = {}) => endHook(t.$, { answer: '', durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer', ...over }, pass)
  const settle = async () => {
    for (let i = 0; i < 50; i++) await Promise.resolve()
  }

  test('the words the thread is told, word for word', () => {
    expect(CARD_NOT_SHOWN(tag(0))).toBe(`[Massmarket bridge] The card for Package ${tag(0)} is not drawn under your line in this thread. Print the whole page now, as client-reply-prep §9.3 says for a card that is not ready.`)
    expect(SHOWN_WAIT_MS).toBe(6_000)
  })

  test('the line took the card: nothing is told', async () => {
    const label = tag(1)
    const t = watching(label)
    await begin(t)
    await t.advance(1_000)
    await noteAsked(t.$, { packageId: PKG, label, toolUseId: 'toolu_s1' })
    await t.advance(1_000)
    expect(texts(await lineHook(t.$, line('msg_s1', `The card is below. Package ${label}.`), engine)).join('\n')).toContain('One go sends 1 item. Package ')
    await end(t)
    await t.advance(SHOWN_WAIT_MS * 3)
    await settle()
    expect(t.asks).toEqual([])
  })

  test('the thread is drawn and no card is under its line: told once, SHOWN_WAIT_MS after the turn ends, and never again for that tag', async () => {
    const label = tag(2)
    const t = watching(label)
    await begin(t)
    await t.advance(1_000)
    await noteAsked(t.$, { packageId: PKG, label, toolUseId: 'toolu_s2' })
    await t.advance(1_000)
    // the thread's line names no tag (or another, or not as the answer said): the engine's row, and the card stays in the call's row alone
    expect(await lineHook(t.$, line('msg_s2', `The card is below; the go comes from its box. Package \`${label}\`.`), engine)).toBe(ENGINE)
    await end(t)
    await t.advance(SHOWN_WAIT_MS - 1)
    await settle()
    expect(t.asks).toEqual([])
    await t.advance(1)
    await settle()
    expect(t.asks).toEqual([CARD_NOT_SHOWN(label)])
    // a later turn, a later draw: once a tag
    await begin(t)
    await end(t)
    await bandHook(t.$, band(), engine)
    await t.advance(SHOWN_WAIT_MS * 2)
    await settle()
    expect(t.asks).toHaveLength(1)
  })

  test('a thread drawn on another surface only (the card is drawn on the desktop alone): told', async () => {
    const label = tag(3)
    const t = watching(label)
    await begin(t)
    await t.advance(1_000)
    await noteAsked(t.$, { packageId: PKG, label, toolUseId: 'toolu_s3' })
    await t.advance(1_000)
    expect(await lineHook(t.$, line('msg_s3', `The card is below. Package ${label}.`, 'mobile'), engine)).toBe(ENGINE)
    await end(t)
    await t.advance(SHOWN_WAIT_MS)
    await settle()
    expect(t.asks).toEqual([CARD_NOT_SHOWN(label)])
  })

  test('a thread nobody has on screen is checked when a surface draws it: the line taking the card then is enough, a band alone is not', async () => {
    // the line is drawn once the thread is opened, and takes the card
    const first = tag(4)
    const t = watching(first)
    await begin(t)
    await t.advance(1_000)
    await noteAsked(t.$, { packageId: PKG, label: first, toolUseId: 'toolu_s4' })
    await end(t)
    await t.advance(SHOWN_WAIT_MS * 5)
    await settle()
    expect(t.asks).toEqual([])
    await bandHook(t.$, band(), engine)
    expect(texts(await lineHook(t.$, line('msg_s4', `The card is below. Package ${first}.`), engine)).join('\n')).toContain('One go sends 1 item. Package ')
    await t.advance(SHOWN_WAIT_MS)
    await settle()
    expect(t.asks).toEqual([])
    // opened, and the line does not take it
    const second = tag(5)
    const u = watching(second)
    await begin(u)
    await u.advance(1_000)
    await noteAsked(u.$, { packageId: PKG, label: second, toolUseId: 'toolu_s5' })
    await end(u)
    await u.advance(SHOWN_WAIT_MS * 5)
    await settle()
    expect(u.asks).toEqual([])
    await bandHook(u.$, band(), engine)
    await u.advance(SHOWN_WAIT_MS)
    await settle()
    expect(u.asks).toEqual([CARD_NOT_SHOWN(second)])
  })

  test('nothing is owed for a turn that did not end with an answer, a sub-agent\'s turn, or a ready answer from an earlier turn', async () => {
    const label = tag(6)
    const t = watching(label)
    await begin(t)
    await t.advance(1_000)
    await noteAsked(t.$, { packageId: PKG, label, toolUseId: 'toolu_s6' })
    await end(t, { reason: 'aborted', isAborted: true })
    await end(t, { agentId: 'agent_1' })
    await bandHook(t.$, band(), engine)
    await t.advance(SHOWN_WAIT_MS * 2)
    await settle()
    expect(t.asks).toEqual([])
    // the next turn ends: the ready answer was the turn before's
    await begin(t)
    await t.advance(1_000)
    await end(t)
    await bandHook(t.$, band(), engine)
    await t.advance(SHOWN_WAIT_MS * 2)
    await settle()
    expect(t.asks).toEqual([])
    // and a new process, which has seen no turn begin, owes nothing either
    resetShown()
    await noteAsked(t.$, { packageId: PKG, label, toolUseId: 'toolu_s6b' })
    await end(t)
    await bandHook(t.$, band(), engine)
    await t.advance(SHOWN_WAIT_MS * 2)
    await settle()
    expect(t.asks).toEqual([])
  })
})

describe('0.7.52 a line the app shows as a summary gives the card back, and the card is owed to the screen again', () => {
  type Hook = ($: unknown, e: Record<string, unknown>, next: (e: unknown) => unknown) => Promise<unknown>
  const lineHook = hooks['ui.render:{"component":"AssistantMessage"}'] as Hook
  const rowHook = hooks['ui.render:{"component":"ToolUse"}'] as Hook
  const bandHook = hooks['ui.render:{"component":"AbovePrompt"}'] as Hook
  const startHook = hooks['turn.start'] as Hook
  const endHook = hooks['turn.complete'] as Hook
  const PKG = SMS_TREE.package_id as string
  const ENGINE = { engine: 'drawing' }
  const engine = () => ENGINE
  const pass = async (e: unknown) => e
  /** Tags of this block's own: the tags told are kept for the session, once a tag. */
  const tag = (n: number) => `abcdef${String(100 + n).padStart(6, '0')}`
  const watching = (label: string) => {
    resetShown()
    const t = thread()
    const asks: string[] = []
    const invalidated: string[] = []
    ;(t.$ as unknown as Record<string, unknown>).ui = {
      resolve: () => ({ Box: 'Box', Text: 'Text', Button: 'Button', Link: 'Link', Svg: 'Svg', Input: 'Input', Markdown: 'Markdown' }),
      invalidate: (event: string) => void invalidated.push(event),
    }
    ;(t.$ as unknown as { prompt: Record<string, unknown> }).prompt.submit = async (input: { text: string }) => {
      asks.push(input.text)
      return { text: input.text }
    }
    t.state.set('card', cardOf({ tree: { ...tree(), label } }))
    t.state.set('cardChecked', { [label]: 0 })
    t.state.set('view', { text: '## Example Dental · reply package', heading: '' })
    return { ...t, asks, invalidated }
  }
  const line = (id: string, text: string, summary = false) => ({ surface: 'desktop', component: 'AssistantMessage', requestId: id, props: { text, isFirstOfReply: true, ...(summary ? { isSummary: true } : {}) } })
  const useRow = (id: string, label: string) => ({
    surface: 'desktop', component: 'ToolUse', requestId: id,
    props: { tool_use_id: id, tool: 'mcp__mm-bridge__mm', input: { args: `card ${PKG}` }, isRunning: false, isErrored: false, isInterrupted: false, output: `card ready: Package ${label}. The whole package is checked and drawn in this thread, under the one line you print now, and in the side pane.` },
  })
  const band = () => ({ surface: 'desktop', component: 'AbovePrompt', props: { hasSurvey: false } })
  const begin = (t: { $: unknown }) => startHook(t.$, { turnId: 't1' }, pass)
  const end = (t: { $: unknown }) => endHook(t.$, { answer: '', durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer' }, pass)
  const settle = async () => {
    for (let i = 0; i < 50; i++) await Promise.resolve()
  }
  const CARD = 'One go sends 1 item. Package '

  test('while the turn is under way: the summary gives the card back to the call\'s row, and the thread\'s last line takes it again; nothing is told', async () => {
    const label = tag(1)
    const t = watching(label)
    await begin(t)
    await t.advance(1_000)
    await noteAsked(t.$, { packageId: PKG, label, toolUseId: 'toolu_m1' })
    expect(texts(await lineHook(t.$, line('msg_m1a', `The card is below. Package ${label}.`), engine)).join('\n')).toContain(CARD)
    expect(texts(await rowHook(t.$, useRow('toolu_m1', label), engine))).toEqual([ROW_BELOW(label)])
    // the thread worked on: the app shows a summary in its line's place
    const redraws = t.invalidated.length
    expect(await lineHook(t.$, line('msg_m1a', 'Asked for the card, then kept checking the drafts.', true), engine)).toBe(ENGINE)
    expect(t.invalidated.length).toBe(redraws + 1)
    expect(texts(await rowHook(t.$, useRow('toolu_m1', label), engine)).join('\n')).toContain(CARD)
    // drawn again as a summary, it gives back nothing more: no further redraw
    const settled = t.invalidated.length
    expect(await lineHook(t.$, line('msg_m1a', 'Asked for the card, then kept checking the drafts.', true), engine)).toBe(ENGINE)
    expect(t.invalidated.length).toBe(settled)
    await t.advance(SHOWN_WAIT_MS * 2)
    await settle()
    expect(t.asks).toEqual([])
    // the thread's last line names the tag: it takes the card
    expect(texts(await lineHook(t.$, line('msg_m1b', `Checked. The card is below; the go comes from its box. Package ${label}.`), engine)).join('\n')).toContain(CARD)
    expect(texts(await rowHook(t.$, useRow('toolu_m1', label), engine))).toEqual([ROW_BELOW(label)])
    await end(t)
    await t.advance(SHOWN_WAIT_MS * 2)
    await settle()
    expect(t.asks).toEqual([])
  })

  test('after the turn: a line turned into a summary is owed to the screen again, and the thread is told once to print the page', async () => {
    const label = tag(2)
    const t = watching(label)
    await begin(t)
    await t.advance(1_000)
    await noteAsked(t.$, { packageId: PKG, label, toolUseId: 'toolu_m2' })
    expect(texts(await lineHook(t.$, line('msg_m2', `The card is below. Package ${label}.`), engine)).join('\n')).toContain(CARD)
    await end(t)
    await t.advance(SHOWN_WAIT_MS * 2)
    await settle()
    expect(t.asks).toEqual([])
    // later the app shows the line as a summary
    expect(await lineHook(t.$, line('msg_m2', 'Asked for the card.', true), engine)).toBe(ENGINE)
    await t.advance(SHOWN_WAIT_MS - 1)
    await settle()
    expect(t.asks).toEqual([])
    await t.advance(1)
    await settle()
    expect(t.asks).toEqual([CARD_NOT_SHOWN(label)])
    await bandHook(t.$, band(), engine)
    await t.advance(SHOWN_WAIT_MS * 2)
    await settle()
    expect(t.asks).toHaveLength(1)
  })

  test('a summary that names the tag never takes the card', async () => {
    const label = tag(3)
    const t = watching(label)
    await begin(t)
    await noteAsked(t.$, { packageId: PKG, label, toolUseId: 'toolu_m3' })
    expect(await lineHook(t.$, line('msg_m3', `Asked for the card of Package ${label}.`, true), engine)).toBe(ENGINE)
    expect(texts(await rowHook(t.$, useRow('toolu_m3', label), engine)).join('\n')).toContain(CARD)
  })
})

describe('0.7.79 the card goes under the newest line', () => {
  type Hook = ($: unknown, e: Record<string, unknown>, next: (e: unknown) => unknown) => Promise<unknown>
  const lineHook = hooks['ui.render:{"component":"AssistantMessage"}'] as Hook
  const rowHook = hooks['ui.render:{"component":"ToolUse"}'] as Hook
  const bandHook = hooks['ui.render:{"component":"AbovePrompt"}'] as Hook
  const startHook = hooks['turn.start'] as Hook
  const endHook = hooks['turn.complete'] as Hook
  const PKG = SMS_TREE.package_id as string
  const ENGINE = { engine: 'drawing' }
  const engine = () => ENGINE
  const pass = async (e: unknown) => e
  /** Tags of this block's own: the tags told are kept for the session, once a tag. */
  const tag = (n: number) => `abcdef${String(200 + n).padStart(6, '0')}`
  const MM = 'mcp__mm-bridge__mm'
  const ready = (label: string) => `card ready: Package ${label}. The whole package is checked and drawn in this thread, under the one line you print now; the side pane draws it too when this thread is open on a screen.`
  type Msg = { role: 'user' | 'assistant'; text: string; toolUses: Array<{ tool_use_id: string; tool: string; input: Record<string, unknown>; text?: string }> }
  const said = (text: string): Msg => ({ role: 'assistant', text, toolUses: [] })
  const asked = (text: string, id: string, answer: string, args = `card ${PKG}`): Msg => ({ role: 'assistant', text, toolUses: [{ tool_use_id: id, tool: MM, input: { args }, text: answer }] })
  const person = (text: string): Msg => ({ role: 'user', text, toolUses: [] })
  /** The 2026-11-18 thread's two lines, each ending with the same sentence and tag. */
  const OLD = (label: string) => `- I didn't take the package. Nobody holds it, so the team can still pick it up.\n\nThe card is below, and the go comes from its box. Say "print the page" if you can't see it or any part doesn't show. Package ${label}.`
  const NEW = (label: string) => `**Why this thread is pinned:** Kory's reply package is waiting for your go.\n\nThe card is below, and the go comes from its box. Say "print the page" if you can't see it or any part doesn't show. Package ${label}.\n\nOne more thing: another thread's reply is due Thursday.`
  const watching = (label: string, opts: { live?: boolean; listed?: boolean } = {}) => {
    resetShown()
    const t = thread()
    const asks: string[] = []
    const invalidated: string[] = []
    const messages: Msg[] = []
    ;(t.$ as unknown as Record<string, unknown>).ui = {
      resolve: () => ({ Box: 'Box', Text: 'Text', Button: 'Button', Link: 'Link', Svg: 'Svg', Input: 'Input', Markdown: 'Markdown' }),
      invalidate: (event: string) => void invalidated.push(event),
    }
    ;(t.$ as unknown as { prompt: Record<string, unknown> }).prompt.submit = async (input: { text: string }) => {
      asks.push(input.text)
      return { text: input.text }
    }
    ;(t.$ as unknown as { session: Record<string, unknown> }).session.messages = async () => messages.map(m => ({ ...m, toolUses: [...m.toolUses] }))
    // the last sync: the package still waiting (listed), or sent and gone from every list
    ;(t.$ as unknown as Record<string, unknown>).store = { get: async (key: string) => (key === 'mm.last' ? { items: opts.listed === false ? [] : [{ projectId: SMS_TREE.project_id, packageId: PKG, kind: 'ready' }] } : undefined) }
    if (opts.live !== false) {
      t.state.set('card', cardOf({ tree: { ...tree(), label } }))
      t.state.set('cardChecked', { [label]: 0 })
      t.state.set('view', { text: '## Example Dental · reply package', heading: '' })
    }
    return { ...t, asks, invalidated, messages }
  }
  const line = (id: string, text: string) => ({ surface: 'desktop', component: 'AssistantMessage', requestId: id, props: { text, isFirstOfReply: true } })
  const useRow = (id: string, label: string) => ({
    surface: 'desktop', component: 'ToolUse', requestId: id,
    props: { tool_use_id: id, tool: MM, input: { args: `card ${PKG}` }, isRunning: false, isErrored: false, isInterrupted: false, output: ready(label) },
  })
  const band = () => ({ surface: 'desktop', component: 'AbovePrompt', props: { hasSurvey: false } })
  const begin = (t: { $: unknown }) => startHook(t.$, { turnId: 't1' }, pass)
  const end = (t: { $: unknown }) => endHook(t.$, { answer: '', durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer' }, pass)
  const settle = async () => {
    for (let i = 0; i < 50; i++) await Promise.resolve()
  }
  const CARD = 'One go sends 1 item. Package '

  test('the 2026-11-18 thread: an older line that ends with the same tag keeps its words, and the newest line takes the card', async () => {
    const label = tag(1)
    const t = watching(label)
    // 12:04: the first ask and its line; 4:01: the person asks; 4:02: the thread asks again and prints its new line
    t.messages.push(asked('', 'toolu_n1a', ready(label)), said(OLD(label)), person('Can you show the package if there is one?'))
    t.messages.push(asked("Package is still unsent, so I'm asking the bridge to draw it again:", 'toolu_n1b', ready(label)), said(NEW(label)))
    await begin(t)
    await t.advance(1_000)
    await noteAsked(t.$, { packageId: PKG, label, toolUseId: 'toolu_n1b' })
    // a new process binds no row to any call yet, and the app draws top down: the 12:04 line first
    expect(await lineHook(t.$, line('msg_n1_old', OLD(label)), engine)).toBe(ENGINE)
    expect(texts(await rowHook(t.$, useRow('toolu_n1b', label), engine)).join('\n')).toContain(CARD)
    expect(texts(await lineHook(t.$, line('msg_n1_new', NEW(label)), engine)).join('\n')).toContain(CARD)
    expect(texts(await rowHook(t.$, useRow('toolu_n1b', label), engine))).toEqual([ROW_BELOW(label)])
    // drawn again, in either order: the older line never takes it
    expect(await lineHook(t.$, line('msg_n1_old', OLD(label)), engine)).toBe(ENGINE)
    expect(texts(await lineHook(t.$, line('msg_n1_new', NEW(label)), engine)).join('\n')).toContain(CARD)
    await end(t)
    // after the turn too: the older line keeps its words, the newest line keeps the card
    expect(await lineHook(t.$, line('msg_n1_old', OLD(label)), engine)).toBe(ENGINE)
    expect(texts(await lineHook(t.$, line('msg_n1_new', NEW(label)), engine)).join('\n')).toContain(CARD)
    await bandHook(t.$, band(), engine)
    await t.advance(SHOWN_WAIT_MS * 2)
    await settle()
    expect(t.asks).toEqual([])
  })

  test('the newest line drawn before the transcript holds it takes no card yet; the turn\'s end draws the rows again and it takes the card then', async () => {
    const label = tag(2)
    const t = watching(label)
    t.messages.push(asked('', 'toolu_n2', ready(label)))
    await begin(t)
    await t.advance(1_000)
    await noteAsked(t.$, { packageId: PKG, label, toolUseId: 'toolu_n2' })
    // still streaming: the transcript has not stored the line
    expect(await lineHook(t.$, line('msg_n2', NEW(label)), engine)).toBe(ENGINE)
    t.messages.push(said(NEW(label)))
    const before = t.invalidated.length
    await end(t)
    expect(t.invalidated.length).toBeGreaterThan(before)
    expect(texts(await lineHook(t.$, line('msg_n2', NEW(label)), engine)).join('\n')).toContain(CARD)
    await t.advance(SHOWN_WAIT_MS * 2)
    await settle()
    expect(t.asks).toEqual([])
  })

  test('no line written after the call takes the card: the thread is told, as any card not shown', async () => {
    const label = tag(3)
    const t = watching(label)
    t.messages.push(said(OLD(label)), asked('', 'toolu_n3', ready(label)))
    await begin(t)
    await t.advance(1_000)
    await noteAsked(t.$, { packageId: PKG, label, toolUseId: 'toolu_n3' })
    expect(await lineHook(t.$, line('msg_n3_old', OLD(label)), engine)).toBe(ENGINE)
    await end(t)
    await t.advance(SHOWN_WAIT_MS)
    await settle()
    expect(t.asks).toEqual([CARD_NOT_SHOWN(label)])
  })

  test('drawn otherwise than the transcript holds it: the words before the tag stand for the line, and words found on both sides of the call take no card', async () => {
    // the surface drew a link as plain words: the whole reply is not in the transcript, its last words are, after the call alone
    const first = tag(4)
    const t = watching(first)
    const tail = `The card is below, and the go comes from its box. Say "print the page" if you can't see it or any part doesn't show. Package ${first}.`
    t.messages.push(asked('', 'toolu_n4', ready(first)), said(`Read [the plan](https://example.com/plan) first.\n\n${tail}`))
    await begin(t)
    await noteAsked(t.$, { packageId: PKG, label: first, toolUseId: 'toolu_n4' })
    expect(texts(await lineHook(t.$, line('msg_n4', `Read the plan first.\n\n${tail}`), engine)).join('\n')).toContain(CARD)
    // the same, where an older line before the call ends in the same words: neither takes it, and the thread is told
    const second = tag(5)
    const u = watching(second)
    // longer than the 120 characters looked at before the tag, so those characters are the same in both lines
    const same = `Nothing has been sent yet. The card is below, and the go comes from its box. Say "print the page" if you can't see it or any part doesn't show. Package ${second}.`
    expect(same.indexOf(`Package ${second}`)).toBeGreaterThan(120)
    u.messages.push(said(`Earlier [notes](https://example.com/a).\n\n${same}`), asked('', 'toolu_n5', ready(second)), said(`Read [the plan](https://example.com/plan) first.\n\n${same}`))
    await begin(u)
    await u.advance(1_000)
    await noteAsked(u.$, { packageId: PKG, label: second, toolUseId: 'toolu_n5' })
    expect(await lineHook(u.$, line('msg_n5', `Read the plan first.\n\n${same}`), engine)).toBe(ENGINE)
    await end(u)
    await u.advance(SHOWN_WAIT_MS)
    await settle()
    expect(u.asks).toEqual([CARD_NOT_SHOWN(second)])
  })

  test('a transcript that cannot be read leaves the 0.7.48 rule: the first line naming the tag takes the card', async () => {
    const label = tag(6)
    const t = watching(label)
    ;(t.$ as unknown as { session: Record<string, unknown> }).session.messages = async () => {
      throw new Error('no transcript here')
    }
    await begin(t)
    await noteAsked(t.$, { packageId: PKG, label, toolUseId: 'toolu_n6' })
    expect(texts(await lineHook(t.$, line('msg_n6', NEW(label)), engine)).join('\n')).toContain(CARD)
    // and a call the transcript does not hold (older than its newest 4096 entries) is the same
    const other = tag(7)
    const u = watching(other)
    u.messages.push(said(NEW(other)))
    await begin(u)
    await noteAsked(u.$, { packageId: PKG, label: other, toolUseId: 'toolu_n7' })
    expect(texts(await lineHook(u.$, line('msg_n7', NEW(other)), engine)).join('\n')).toContain(CARD)
  })

  // (0.7.94) A desktop reply row is `msg_<id>-t<n>`; the transcript file Claude Code writes holds `msg_<id>` on each of that message's lines.
  // The row is placed by that line against the call's own line, so its words no longer decide where it was written.
  const CWD = '/work/thread'
  const FILE = transcriptPath(HOME, CWD, TRANSCRIPT) as string
  /** The bridge's own repeated closing line: the whole reply, word for word, both times. */
  const SAME = (label: string) => `The card is below, and the go comes from its box. Say "print the page" if you can't see it or any part doesn't show. Package ${label}.`
  const jsonl = {
    call: (msg: string, id: string) => JSON.stringify({ type: 'assistant', uuid: `u-${id}`, message: { id: msg, role: 'assistant', content: [{ type: 'tool_use', id, name: MM, input: { args: `card ${PKG}` } }] } }),
    answer: (id: string, label: string) => JSON.stringify({ type: 'user', uuid: `r-${id}`, message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: id, content: ready(label) }] } }),
    said: (msg: string, text: string) => JSON.stringify({ type: 'assistant', uuid: `u-${msg}`, message: { id: msg, role: 'assistant', content: [{ type: 'text', text }] } }),
    person: (text: string) => JSON.stringify({ type: 'user', uuid: `p-${text.length}`, message: { role: 'user', content: text } }),
  }
  /** `watching`, with this session's transcript file on disk where Claude Code writes it. */
  const onDisk = (label: string) => {
    const t = watching(label)
    const session = (t.$ as unknown as { session: Record<string, unknown> }).session
    session.root = async () => CWD
    session.cwd = async () => CWD
    const fs = (t.$ as unknown as { fs: Record<string, unknown> }).fs
    fs.exists = async (path: string) => t.files.has(path)
    const lines: string[] = []
    const write = (...more: string[]) => {
      lines.push(...more)
      t.files.set(FILE, `${lines.join('\n')}\n`)
    }
    return { ...t, write }
  }
  const row = (msg: string, text: string) => line(`${msg}-t0`, text)

  test('the 2026-11-30 re-ask: a line after the call that repeats an older line word for word takes the card, and the older line never does', async () => {
    const label = tag(8)
    const t = onDisk(label)
    // the first ask and its line; the person asks again; the thread asks again for the same package and ends with the same line
    t.messages.push(asked('', 'toolu_r1a', ready(label)), said(SAME(label)), person('Is that still waiting?'), asked('', 'toolu_r1b', ready(label)), said(SAME(label)))
    t.write(jsonl.call('msg_01R1first', 'toolu_r1a'), jsonl.answer('toolu_r1a', label), jsonl.said('msg_01R1old', SAME(label)), jsonl.person('Is that still waiting?'))
    t.write(jsonl.call('msg_01R1again', 'toolu_r1b'), jsonl.answer('toolu_r1b', label), jsonl.said('msg_01R1new', SAME(label)))
    await begin(t)
    await t.advance(1_000)
    await noteAsked(t.$, { packageId: PKG, label, toolUseId: 'toolu_r1b' })
    // a new process, drawn top down: the older line first, and it keeps its words
    expect(await lineHook(t.$, row('msg_01R1old', SAME(label)), engine)).toBe(ENGINE)
    expect(texts(await rowHook(t.$, useRow('toolu_r1b', label), engine)).join('\n')).toContain(CARD)
    // the line written after the live call takes the card, though its words are also above the call
    expect(texts(await lineHook(t.$, row('msg_01R1new', SAME(label)), engine)).join('\n')).toContain(CARD)
    expect(texts(await rowHook(t.$, useRow('toolu_r1b', label), engine))).toEqual([ROW_BELOW(label)])
    // drawn again, in either order: the same
    expect(await lineHook(t.$, row('msg_01R1old', SAME(label)), engine)).toBe(ENGINE)
    expect(texts(await lineHook(t.$, row('msg_01R1new', SAME(label)), engine)).join('\n')).toContain(CARD)
    await end(t)
    await bandHook(t.$, band(), engine)
    await t.advance(SHOWN_WAIT_MS * 2)
    await settle()
    expect(t.asks).toEqual([])
  })

  test('the 0.7.79 guard by place: the older line of the same tag, above the newer call, never takes its card, in either order of drawing', async () => {
    for (const [n, oldFirst] of [[9, true], [10, false]] as const) {
      const label = tag(n)
      const t = onDisk(label)
      t.messages.push(asked('', `toolu_g${n}a`, ready(label)), said(OLD(label)), person('Can you show the package if there is one?'))
      t.messages.push(asked("Package is still unsent, so I'm asking the bridge to draw it again:", `toolu_g${n}b`, ready(label)), said(NEW(label)))
      t.write(jsonl.call(`msg_01G${n}first`, `toolu_g${n}a`), jsonl.answer(`toolu_g${n}a`, label), jsonl.said(`msg_01G${n}old`, OLD(label)), jsonl.person('Can you show the package if there is one?'))
      // the call's own message also runs a Bash call beside it, written after the call's line (review of #151)
      const beside = JSON.stringify({ type: 'assistant', uuid: `u-bash-${n}`, message: { id: `msg_01G${n}again`, role: 'assistant', content: [{ type: 'tool_use', id: `toolu_g${n}c`, name: 'Bash', input: { command: 'date' } }] } })
      t.write(jsonl.said(`msg_01G${n}again`, "Package is still unsent, so I'm asking the bridge to draw it again:"), jsonl.call(`msg_01G${n}again`, `toolu_g${n}b`), beside, jsonl.answer(`toolu_g${n}b`, label), jsonl.answer(`toolu_g${n}c`, label), jsonl.said(`msg_01G${n}new`, NEW(label)))
      await begin(t)
      await t.advance(1_000)
      await noteAsked(t.$, { packageId: PKG, label, toolUseId: `toolu_g${n}b` })
      const oldRow = () => lineHook(t.$, row(`msg_01G${n}old`, OLD(label)), engine)
      const newRow = async () => texts(await lineHook(t.$, row(`msg_01G${n}new`, NEW(label)), engine)).join('\n')
      // the call's own message, text before the call: never after it, though another call of that message comes after the call's line
      expect(await lineHook(t.$, row(`msg_01G${n}again`, "Package is still unsent, so I'm asking the bridge to draw it again: Package " + label), engine), `${n}`).toBe(ENGINE)
      if (oldFirst) expect(await oldRow(), `${n}`).toBe(ENGINE)
      expect(await newRow(), `${n}`).toContain(CARD)
      expect(await oldRow(), `${n}`).toBe(ENGINE)
      expect(await newRow(), `${n}`).toContain(CARD)
      await end(t)
      await bandHook(t.$, band(), engine)
      await t.advance(SHOWN_WAIT_MS * 2)
      await settle()
      expect(t.asks, `${n}`).toEqual([])
    }
  })

  test('a repeated line still being written takes no card yet; the turn\'s end draws it again and it takes the card once the file holds it', async () => {
    const label = tag(11)
    const t = onDisk(label)
    t.messages.push(asked('', 'toolu_r2a', ready(label)), said(SAME(label)), person('Again please.'), asked('', 'toolu_r2b', ready(label)))
    t.write(jsonl.call('msg_01R2first', 'toolu_r2a'), jsonl.answer('toolu_r2a', label), jsonl.said('msg_01R2old', SAME(label)), jsonl.person('Again please.'))
    t.write(jsonl.call('msg_01R2again', 'toolu_r2b'), jsonl.answer('toolu_r2b', label))
    await begin(t)
    await t.advance(1_000)
    await noteAsked(t.$, { packageId: PKG, label, toolUseId: 'toolu_r2b' })
    // streaming: neither the session nor the file holds it yet
    expect(await lineHook(t.$, row('msg_01R2new', SAME(label)), engine)).toBe(ENGINE)
    expect(await lineHook(t.$, row('msg_01R2old', SAME(label)), engine)).toBe(ENGINE)
    t.messages.push(said(SAME(label)))
    t.write(jsonl.said('msg_01R2new', SAME(label)))
    await end(t)
    expect(await lineHook(t.$, row('msg_01R2old', SAME(label)), engine)).toBe(ENGINE)
    expect(texts(await lineHook(t.$, row('msg_01R2new', SAME(label)), engine)).join('\n')).toContain(CARD)
    await bandHook(t.$, band(), engine)
    await t.advance(SHOWN_WAIT_MS * 2)
    await settle()
    expect(t.asks).toEqual([])
  })

  test('the file behind the session after the turn: the row is drawn again a second later and takes the card then', async () => {
    const label = tag(12)
    const t = onDisk(label)
    t.messages.push(asked('', 'toolu_r3a', ready(label)), said(SAME(label)), person('And again.'), asked('', 'toolu_r3b', ready(label)), said(SAME(label)))
    t.write(jsonl.call('msg_01R3first', 'toolu_r3a'), jsonl.answer('toolu_r3a', label), jsonl.said('msg_01R3old', SAME(label)), jsonl.person('And again.'))
    t.write(jsonl.call('msg_01R3again', 'toolu_r3b'), jsonl.answer('toolu_r3b', label))
    await begin(t)
    await t.advance(1_000)
    await noteAsked(t.$, { packageId: PKG, label, toolUseId: 'toolu_r3b' })
    await end(t)
    // the session holds the new line after the call; the file does not yet
    expect(await lineHook(t.$, row('msg_01R3new', SAME(label)), engine)).toBe(ENGINE)
    t.write(jsonl.said('msg_01R3new', SAME(label)))
    const before = t.invalidated.length
    await t.advance(LOOK_AGAIN_MS)
    expect(t.invalidated.length).toBeGreaterThan(before)
    expect(texts(await lineHook(t.$, row('msg_01R3new', SAME(label)), engine)).join('\n')).toContain(CARD)
    expect(await lineHook(t.$, row('msg_01R3old', SAME(label)), engine)).toBe(ENGINE)
  })

  test('draws while the file is behind spend no look: one look at a time, and the row takes the card once the file holds it', async () => {
    const label = tag(14)
    const t = onDisk(label)
    t.messages.push(asked('', 'toolu_r5a', ready(label)), said(SAME(label)), person('Once more.'), asked('', 'toolu_r5b', ready(label)), said(SAME(label)))
    t.write(jsonl.call('msg_01R5first', 'toolu_r5a'), jsonl.answer('toolu_r5a', label), jsonl.said('msg_01R5old', SAME(label)), jsonl.person('Once more.'))
    t.write(jsonl.call('msg_01R5again', 'toolu_r5b'), jsonl.answer('toolu_r5b', label))
    await begin(t)
    await t.advance(1_000)
    await noteAsked(t.$, { packageId: PKG, label, toolUseId: 'toolu_r5b' })
    await end(t)
    // more quick draws than there are looks, before any look comes: none decides the row was written before the call
    for (let i = 0; i < LOOK_AGAIN_MAX + 3; i++) expect(await lineHook(t.$, row('msg_01R5new', SAME(label)), engine)).toBe(ENGINE)
    t.write(jsonl.said('msg_01R5new', SAME(label)))
    await t.advance(LOOK_AGAIN_MS)
    expect(texts(await lineHook(t.$, row('msg_01R5new', SAME(label)), engine)).join('\n')).toContain(CARD)
  })

  test('a transcript over 1 MiB, the call between 1 and 4 MiB from its end: read by byte ranges, the second window finds the call', async () => {
    const label = tag(15)
    const t = onDisk(label)
    // the engine's read: bytes from offset, length bytes; the size in bytes
    const fs = (t.$ as unknown as { fs: Record<string, unknown> }).fs
    const reads: Array<{ offset: number; length: number }> = []
    fs.read = async (path: string, opts?: { offset?: number; length?: number }) => {
      const text = t.files.get(path)
      if (text === undefined) throw new Error('ENOENT')
      const bytes = new TextEncoder().encode(text)
      const offset = opts?.offset ?? 0
      reads.push({ offset, length: opts?.length ?? bytes.length - offset })
      return new TextDecoder().decode(bytes.subarray(offset, offset + (opts?.length ?? bytes.length)))
    }
    fs.stat = async (path: string) => {
      const text = t.files.get(path)
      if (text === undefined) throw new Error('ENOENT')
      return { kind: 'file', size: new TextEncoder().encode(text).length, mtimeMs: 0, isLink: false }
    }
    // lines of other work after the reply, with letters of two and four bytes, about 2 MiB in all
    const filler = (n: number) => JSON.stringify({ type: 'system', uuid: `s-${n}`, content: `café ✓ 😀 ${'x'.repeat(2000)}` })
    t.messages.push(asked('', 'toolu_r6a', ready(label)), said(SAME(label)), person('Show it again.'), asked('', 'toolu_r6b', ready(label)), said(SAME(label)))
    t.write(jsonl.call('msg_01R6first', 'toolu_r6a'), jsonl.answer('toolu_r6a', label), jsonl.said('msg_01R6old', SAME(label)), jsonl.person('Show it again.'))
    t.write(jsonl.call('msg_01R6again', 'toolu_r6b'), jsonl.answer('toolu_r6b', label), jsonl.said('msg_01R6new', SAME(label)), ...Array.from({ length: 1100 }, (_, i) => filler(i)))
    const size = new TextEncoder().encode(t.files.get(FILE) as string).length
    expect(size).toBeGreaterThan(1 << 21)
    await begin(t)
    await t.advance(1_000)
    await noteAsked(t.$, { packageId: PKG, label, toolUseId: 'toolu_r6b' })
    await end(t)
    expect(await lineHook(t.$, row('msg_01R6old', SAME(label)), engine)).toBe(ENGINE)
    expect(texts(await lineHook(t.$, row('msg_01R6new', SAME(label)), engine)).join('\n')).toContain(CARD)
    expect(reads).toEqual([
      { offset: size - (1 << 20), length: 1 << 20 },
      { offset: size - (4 << 20) > 0 ? size - (4 << 20) : 0, length: Math.min(size, 4 << 20) },
    ])
    // drawn again with the file as it was: both windows come from what was read
    expect(await lineHook(t.$, row('msg_01R6old', SAME(label)), engine)).toBe(ENGINE)
    expect(reads).toHaveLength(2)
  })

  test('a row the file never shows after the call: once the turn is over and the looks are spent, its words decide as before 0.7.94', async () => {
    const label = tag(13)
    const t = onDisk(label)
    t.messages.push(asked('', 'toolu_r4', ready(label)), said(SAME(label)))
    t.write(jsonl.call('msg_01R4call', 'toolu_r4'), jsonl.answer('toolu_r4', label))
    await begin(t)
    await noteAsked(t.$, { packageId: PKG, label, toolUseId: 'toolu_r4' })
    await end(t)
    for (let i = 0; i < LOOK_AGAIN_MAX; i++) {
      expect(await lineHook(t.$, row('msg_01R4gone', SAME(label)), engine)).toBe(ENGINE)
      await t.advance(LOOK_AGAIN_MS)
    }
    // the looks spent: its words are only after the call, so it takes the card as it did before 0.7.94
    expect(texts(await lineHook(t.$, row('msg_01R4gone', SAME(label)), engine)).join('\n')).toContain(CARD)
    await bandHook(t.$, band(), engine)
    await t.advance(SHOWN_WAIT_MS * 2)
    await settle()
    expect(t.asks).toEqual([])
  })

  // (0.7.122) A ready answer with what the client sent has the thread call SendUserFile on the page of it before its line (media.ts).
  // That call, its row and its result sit between the answer and the line: none of them is the thread printing anything, so the line
  // after them still takes the card, the call's row says the card is below, and nothing is owed to the screen.
  const VIEWER = '/work/thread/.mm-package-media/aaaaaaaa-bbb/what-they-sent.html'
  const READY_WHOLE = (label: string) =>
    `card ready: Package ${label}. The whole package is checked and drawn in this thread, under the one line you print now, and in the side pane. Do not print the page. Print one line saying the card is below, the go comes from its box, and they can say "print the page" if any of it doesn't show, ending "Package ${label}.", then wait for the person.`
  const WITH_MEDIA = (label: string) => withViewer(READY_WHOLE(label), viewerSentence({ path: VIEWER, pictures: 2, videos: 0, audio: 0, name: 'Example Dental' }))
  const SEND_FILE = { files: [VIEWER], display: 'render', status: 'normal', caption: 'What Example Dental sent' }
  const fileCall = (msg: string, id: string) => JSON.stringify({ type: 'assistant', uuid: `u-${id}`, message: { id: msg, role: 'assistant', content: [{ type: 'tool_use', id, name: 'SendUserFile', input: SEND_FILE }] } })
  const fileDone = (id: string) => JSON.stringify({ type: 'user', uuid: `r-${id}`, message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: id, content: 'Shown to the person.' }] } })
  const fileMsg = (id: string): Msg => ({ role: 'assistant', text: '', toolUses: [{ tool_use_id: id, tool: 'SendUserFile', input: SEND_FILE, text: 'Shown to the person.' }] })
  const mediaRow = (id: string, label: string) => ({ ...useRow(id, label), props: { ...useRow(id, label).props, output: WITH_MEDIA(label) } })

  test('(0.7.122) the answer with what they sent keeps its first sentence: the live call is noted, and its row draws the card', async () => {
    const label = tag(14)
    expect(WITH_MEDIA(label)).toMatch(new RegExp(`^card ready: Package ${label}\\.`))
    expect(WITH_MEDIA(label)).toContain(`then do not print the page. Print one line saying the card is below`)
    const t = watching(label)
    t.messages.push(asked('', 'toolu_m0', WITH_MEDIA(label)))
    await begin(t)
    await noteCardAnswer(t.$, { args: `card ${PKG}`, toolUseId: 'toolu_m0', ownCall: true }, WITH_MEDIA(label))
    expect(await askedOf(t.$)).toMatchObject({ packageId: PKG, label, toolUseId: 'toolu_m0' })
    expect(texts(await rowHook(t.$, mediaRow('toolu_m0', label), engine)).join('\n')).toContain(CARD)
  })

  for (const [n, sameMessage] of [[15, false], [16, true]] as const) {
    test(`(0.7.122) a SendUserFile call between the ready answer and the line${sameMessage ? ' (the line written first, in the same message as the call)' : ''}: the line still takes the card, and nothing is owed`, async () => {
      const label = tag(n)
      const t = onDisk(label)
      const call = `toolu_m${n}`
      const file = `toolu_f${n}`
      const line = `msg_01M${n}line`
      if (sameMessage) {
        t.messages.push(asked('', call, WITH_MEDIA(label)), { ...fileMsg(file), text: SAME(label) })
        t.write(jsonl.call(`msg_01M${n}call`, call), jsonl.answer(call, label), jsonl.said(line, SAME(label)), fileCall(line, file), fileDone(file))
      } else {
        t.messages.push(asked('', call, WITH_MEDIA(label)), fileMsg(file), said(SAME(label)))
        t.write(jsonl.call(`msg_01M${n}call`, call), jsonl.answer(call, label), fileCall(`msg_01M${n}file`, file), fileDone(file), jsonl.said(line, SAME(label)))
      }
      await begin(t)
      await t.advance(1_000)
      await noteCardAnswer(t.$, { args: `card ${PKG}`, toolUseId: call, ownCall: true }, WITH_MEDIA(label))
      await t.advance(1_000)
      // until the line is drawn, the call's row draws the card; the line after the SendUserFile call takes it
      expect(texts(await rowHook(t.$, mediaRow(call, label), engine)).join('\n')).toContain(CARD)
      expect(texts(await lineHook(t.$, row(line, SAME(label)), engine)).join('\n')).toContain(CARD)
      expect(texts(await rowHook(t.$, mediaRow(call, label), engine))).toEqual([ROW_BELOW(label)])
      // the turn ends and a surface draws the thread: the card is on screen under the line, so the thread is never told to print the page
      await end(t)
      await bandHook(t.$, band(), engine)
      await t.advance(SHOWN_WAIT_MS * 2)
      await settle()
      expect(t.asks).toEqual([])
      // drawn again: the same line keeps it
      expect(texts(await lineHook(t.$, row(line, SAME(label)), engine)).join('\n')).toContain(CARD)
    })
  }

  test('(0.7.122) by the words alone (no transcript file): the SendUserFile call between the answer and the line is no line of its own, and the line takes the card', async () => {
    const label = tag(17)
    const t = watching(label)
    t.messages.push(asked('', 'toolu_m17', WITH_MEDIA(label)), fileMsg('toolu_f17'), said(SAME(label)))
    await begin(t)
    await t.advance(1_000)
    await noteCardAnswer(t.$, { args: `card ${PKG}`, toolUseId: 'toolu_m17', ownCall: true }, WITH_MEDIA(label))
    expect(texts(await lineHook(t.$, line('msg_m17', SAME(label)), engine)).join('\n')).toContain(CARD)
    await end(t)
    await bandHook(t.$, band(), engine)
    await t.advance(SHOWN_WAIT_MS * 2)
    await settle()
    expect(t.asks).toEqual([])
  })

  test('transcriptPath: under CLAUDE_CONFIG_DIR where it is set, else ~/.claude', () => {
    expect(transcriptPath('/Users/rob', '/Users/rob/Projects', TRANSCRIPT)).toBe(`/Users/rob/.claude/projects/-Users-rob-Projects/${TRANSCRIPT}.jsonl`)
    expect(transcriptPath('/Users/rob', '/Users/rob/Projects', TRANSCRIPT, '/Users/rob/.claude-work/')).toBe(`/Users/rob/.claude-work/projects/-Users-rob-Projects/${TRANSCRIPT}.jsonl`)
  })
})

describe('0.7.43 the quote view: each row of a quote PDF on one line of four cells, on every surface', () => {
  type El = { type?: unknown; props?: Record<string, unknown>; children?: unknown }
  /** The elements directly under one, nested arrays read through. */
  const kids = (e: El): El[] => [e.props?.children, e.children].flat(8).filter((k): k is El => !!k && typeof k === 'object' && !Array.isArray(k))
  /** Every element of a drawing, depth first. */
  const all = (node: unknown, out: El[] = []): El[] => {
    if (!node || typeof node !== 'object') return out
    if (Array.isArray(node)) {
      for (const n of node) all(n, out)
      return out
    }
    out.push(node as El)
    all((node as El).props?.children, out)
    all((node as El).children, out)
    return out
  }
  const draw = (name: string, els: unknown = ELS) => {
    const tree = readTree(JSON.parse(JSON.stringify(CARD_PAIRS[name]?.tree))) as MmCardTree
    return drawCard(els as never, { card: cardOf({ packageId: tree.package_id as string, tree }), marks: { signed: {} }, checked: { [tree.label]: 0 }, busy: false, checkMiss: null, now: 0, onSign: () => undefined, onCheck: () => undefined, onAsk: () => undefined, onPage: () => undefined })
  }
  /** The row Boxes: a row of four Boxes, each one cell. */
  const rowsOf = (drawn: unknown) => all(drawn).filter(e => e.type === 'Box' && e.props?.flexDirection === 'row' && kids(e).length === 4 && kids(e).every(k => k.type === 'Box'))

  test('the rows draw: four cells a row, the words taking the room, hours and amount kept short at the right, a subtotal muted', () => {
    for (const [surface, els] of [['desktop', ELS], ['terminal', { Box: 'Box', Text: 'Text' }]] as const) {
      const drawn = draw('quotes', els)
      const text = texts(drawn).join('\n')
      for (const words of ['What the quote says', 'ZZ_d1_attach.pdf · on 1. ZZ_d1_title', 'Table: ZZ_table_one · Build', '4 more rows are in the PDF.', 'ZZ_quote_total 10.5 h, $2,619', 'ZZ_second.pdf · on 1. ZZ_d1_title', 'ZZ_unreadable_source'])
        expect(text, `${surface}: ${words}`).toContain(words)
      const rows = rowsOf(drawn)
      expect(rows.map(r => kids(r).map(k => texts(k).join(''))), surface).toEqual([
        ['1', 'ZZ_row_one | with a bar', '8 h', '$1,997'],
        ['2', 'ZZ_row_two', '—', '—'],
        ['—', 'ZZ_row_subtotal', '8 h', '$1,997'],
        ['3', 'ZZ_row_three', '2.5 h', '$622'],
      ])
      const [no, line, hours, amount] = kids(rows[0] as El) as [El, El, El, El]
      expect(no.props).toMatchObject({ minWidth: 3, flexShrink: 0 })
      expect(line.props).toMatchObject({ flexGrow: 1, flexShrink: 1 })
      expect(hours.props).toMatchObject({ minWidth: 6, flexShrink: 0, alignItems: 'flex-end' })
      expect(amount.props).toMatchObject({ minWidth: 9, flexShrink: 0, alignItems: 'flex-end' })
      expect(kids(amount)[0]?.props).toMatchObject({ tabular: true, wrap: 'wrap' })
      expect(kids(line)[0]?.props).toMatchObject({ wrap: 'wrap' })
      expect(kids(line)[0]?.props?.italic).toBeUndefined()
      // the subtotal row: its words muted and slanted
      expect(kids(kids(rows[2] as El)[1] as El)[0]?.props).toMatchObject({ italic: true, dimColor: true })
      // a quote PDF is a card of its own
      const box = all(drawn).find(e => e.type === 'Box' && kids(e).some(k => texts(k).join('') === 'ZZ_d1_attach.pdf · on 1. ZZ_d1_title'))
      expect(box?.props).toMatchObject({ borderStyle: 'round', borderColor: 'subtle' })
    }
  })

  test('a ⚠️ check in the warning tone, a ✅ one in the success tone', () => {
    const lines = all(draw('quotes')).filter(e => e.type === 'Text')
    expect(lines.find(e => texts(e).join('') === '⚠️ ZZ_quote_check_warn')?.props?.color).toBe('warning')
    expect(lines.find(e => texts(e).join('') === '✅ ZZ_quote_check_ok')?.props?.color).toBe('success')
  })

  test('a card with no quote draws no quote row', () => {
    expect(rowsOf(draw('everything'))).toEqual([])
    expect(texts(draw('everything')).join('\n')).not.toContain('What the quote says')
  })

  // (0.7.57) OW #731: a table read from the PDF draws under its own header, one cell a column, the header and rows lined up
  test('a table read from the PDF: its header on one line, each row one line of its own cells, the columns shared', () => {
    for (const [surface, els] of [['desktop', ELS], ['terminal', { Box: 'Box', Text: 'Text' }]] as const) {
      const drawn = draw('quotes, columns', els)
      const lines = all(drawn).filter(e => e.type === 'Box' && e.props?.flexDirection === 'row' && kids(e).length >= 5 && kids(e).every(k => k.type === 'Box'))
      expect(lines.map(r => kids(r).map(k => texts(k).join(''))), surface).toEqual([
        ['#', 'Line', 'Estimate', 'Fixes (25%)', 'Hours', 'Milestone'],
        ['Phase 1 · the build', '—', '—', '—', '—', '—'],
        ['1', 'Booking flow | two calendars', '1.5', '0.375', '1.875', 'M1'],
        ['2', 'Missed-call text-back', '0.5', '0.125', '0.625', 'M2'],
        ['—', 'Build', '2', '0.5', '2.5', '—'],
        ['Optional', 'Estimate', 'Hours', 'With the build', 'On its own'],
        ['Review requests', '0.5', '0.625', '$50', '$75'],
        ['A row the PDF left short', '4', '—', '—', '—'],
      ])
      // the first table: Line has the longest cell, so it takes the room; every other column is as wide as its longest cell, up to 16
      const [head, sub, one] = lines as [El, El, El]
      for (const row of [head, sub, one]) {
        expect(kids(row)[1]?.props, surface).toMatchObject({ flexGrow: 1, flexShrink: 1 })
        expect(kids(row).filter((_, j) => j !== 1).map(k => k.props?.minWidth), surface).toEqual([16, 8, 11, 5, 9])
      }
      // the second: its first column takes the room
      expect(kids(lines[5] as El)[0]?.props).toMatchObject({ flexGrow: 1, flexShrink: 1 })
      expect(kids(lines[6] as El).slice(1).map(k => k.props?.minWidth)).toEqual([8, 5, 14, 10])
      // the header muted and bold, a cell small, a subtotal row muted and slanted
      expect(kids(kids(head)[3] as El)[0]?.props).toMatchObject({ weight: 'semibold', dimColor: true, size: 'footnote' })
      expect(kids(kids(one)[4] as El)[0]?.props).toMatchObject({ size: 'footnote', tabular: true })
      expect(kids(kids(one)[4] as El)[0]?.props?.italic).toBeUndefined()
      expect(kids(kids(sub)[0] as El)[0]?.props).toMatchObject({ italic: true, dimColor: true })
    }
  })
})

describe('0.7.75 a card an earlier process owed: drawn under its line in the new one, or the thread prints the page', () => {
  type Hook = ($: unknown, e: Record<string, unknown>, next: (e: unknown) => unknown) => Promise<unknown>
  const lineHook = hooks['ui.render:{"component":"AssistantMessage"}'] as Hook
  const rowHook = hooks['ui.render:{"component":"ToolUse"}'] as Hook
  const bandHook = hooks['ui.render:{"component":"AbovePrompt"}'] as Hook
  const startHook = hooks['turn.start'] as Hook
  const endHook = hooks['turn.complete'] as Hook
  const PKG = SMS_TREE.package_id as string
  const ENGINE = { engine: 'drawing' }
  const engine = () => ENGINE
  const pass = async (e: unknown) => e
  /** The card is drawn: its closing line (the box under it opens only once the thread has checked that version, as 0.7.48's block has it). */
  const DRAWN = 'One go sends 1 item. Package '
  /** Tags of this block's own. */
  const tag = (n: number) => `abcdef${String(200 + n).padStart(6, '0')}`
  /** The ready answer's first sentence, which `noteCardAnswer` reads the tag from. */
  const READY = (label: string) => `card ready: Package ${label}. The whole package is checked and drawn in this thread, under the one line you print now.`
  const line = (id: string, text: string) => ({ surface: 'desktop', component: 'AssistantMessage', requestId: id, props: { text, isFirstOfReply: true } })
  const band = () => ({ surface: 'desktop', component: 'AbovePrompt', props: { hasSurvey: false } })
  const useRow = (id: string, label: string) => ({
    surface: 'desktop', component: 'ToolUse', requestId: id,
    props: { tool_use_id: id, tool: 'mcp__mm-bridge__mm', input: { args: `card ${PKG}` }, isRunning: false, isErrored: false, isInterrupted: false, output: READY(label) },
  })
  const begin = (t: { $: unknown }) => startHook(t.$, { turnId: 't1' }, pass)
  const end = (t: { $: unknown }) => endHook(t.$, { answer: '', durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer' }, pass)
  const settle = async () => {
    for (let i = 0; i < 80; i++) await Promise.resolve()
  }
  /** Time passes a second at a time, and each timer that comes due runs and settles. */
  const wait = async (t: { advance: (ms: number) => Promise<void> }, ms: number) => {
    await settle()
    for (let left = ms; left > 0; left -= 1_000) {
      await t.advance(Math.min(1_000, left))
      await settle()
    }
  }
  /** The thread's record as the store holds it. */
  const recOf = (disk: Map<string, unknown>) => (disk.get('mm.cardShown') as Record<string, { asked?: Record<string, unknown>; line?: string; told?: string[] }> | undefined)?.[TRANSCRIPT]

  /**
   * One process of the thread: a module as a new process has it (`resetShown`), a state of its own (`thread`), and the plugin's store, which
   * every process of the thread shares (`disk`: the store's file). `transcript`: what `$.session.messages()` answers.
   */
  const proc = (disk: Map<string, unknown>, transcript: unknown[] = []) => {
    resetShown()
    const t = thread()
    const asks: string[] = []
    const $ = t.$ as unknown as { ui: unknown; prompt: Record<string, unknown>; store: unknown; session: Record<string, unknown> }
    $.ui = { resolve: () => ({ Box: 'Box', Text: 'Text', Button: 'Button', Link: 'Link', Svg: 'Svg', Input: 'Input', Markdown: 'Markdown' }), invalidate: () => undefined }
    $.prompt.submit = async (input: { text: string }) => {
      asks.push(input.text)
      return { text: input.text }
    }
    $.store = {
      get: async (key: string) => (disk.has(key) ? JSON.parse(JSON.stringify(disk.get(key))) : undefined),
      set: async (key: string, value: unknown) => void disk.set(key, JSON.parse(JSON.stringify(value))),
    }
    $.session.messages = async () => transcript
    /** This process has read the client part and drawn its card (the pickup read and the render done). */
    const drawn = (label: string) => {
      t.state.set('card', cardOf({ tree: { ...tree(), label } }))
      t.state.set('cardChecked', { [label]: 0 })
      t.state.set('view', { text: '## Example Dental · reply package', heading: '' })
    }
    return { ...t, asks, drawn }
  }
  /** The process that answered: its turn asks `mm card`, gets ready and ends, with nobody looking at the thread. Nothing is told. */
  const answered = async (disk: Map<string, unknown>, label: string, call: string) => {
    const p = proc(disk)
    p.drawn(label)
    await begin(p)
    await p.advance(1_000)
    await noteCardAnswer(p.$, { args: `card ${PKG}`, toolUseId: call, ownCall: true }, READY(label))
    await end(p)
    await wait(p, SHOWN_WAIT_MS * 3)
    expect(p.asks).toEqual([])
    return p
  }

  test('the 2026-11-19 sequence: ready, then the process gone; the thread opened in a new one draws the card under its line, and tells nothing', async () => {
    const disk = new Map<string, unknown>()
    const label = tag(1)
    await answered(disk, label, 'toolu_e1')
    // what a new process of the thread reads
    expect(recOf(disk)?.asked).toMatchObject({ packageId: PKG, label, toolUseId: 'toolu_e1' })
    expect(recOf(disk)?.line).toBeUndefined()
    expect(recOf(disk)?.told).toEqual([])
    // the new process: no state, no module record, the same store. The thread is drawn before its client part is read
    const p = proc(disk)
    await bandHook(p.$, band(), engine)
    await wait(p, 4_000)
    expect(p.asks).toEqual([])
    // the part is read and the card drawn on this computer: the call's row draws the card (before 0.7.75: ROW_GONE), then the line takes it
    p.drawn(label)
    expect(texts(await rowHook(p.$, useRow('toolu_e1', label), engine)).join('\n')).toContain(DRAWN)
    expect(texts(await lineHook(p.$, line('msg_e1', `The card is below. Package ${label}.`), engine)).join('\n')).toContain(DRAWN)
    expect(texts(await rowHook(p.$, useRow('toolu_e1', label), engine))).toEqual([ROW_BELOW(label)])
    await wait(p, EARLIER_WAIT_MS * 2)
    expect(p.asks).toEqual([])
    // and the line is on the record, for the next process
    expect(recOf(disk)?.line).toBe('desktop:msg_e1')
  })

  test('a new process that never gets the card drawn: the page is asked for EARLIER_WAIT_MS after the thread is drawn, once, and no later process asks again', async () => {
    const disk = new Map<string, unknown>()
    const label = tag(2)
    await answered(disk, label, 'toolu_e2')
    const p = proc(disk)
    await bandHook(p.$, band(), engine)
    await wait(p, EARLIER_WAIT_MS - 2_000)
    expect(p.asks).toEqual([])
    await wait(p, SHOWN_WAIT_MS * 2)
    expect(p.asks).toEqual([CARD_NOT_SHOWN(label)])
    expect(recOf(disk)?.told).toEqual([label])
    // a later draw here, and another process: the tag was told
    await bandHook(p.$, band(), engine)
    await wait(p, EARLIER_WAIT_MS * 2)
    expect(p.asks).toHaveLength(1)
    const q = proc(disk)
    q.drawn(label)
    await bandHook(q.$, band(), engine)
    await wait(q, EARLIER_WAIT_MS * 2)
    expect(q.asks).toEqual([])
  })

  test('the card drawable at once in the new process, but no line takes it: told SHOWN_WAIT_MS after it was drawable', async () => {
    const disk = new Map<string, unknown>()
    const label = tag(3)
    await answered(disk, label, 'toolu_e3')
    const p = proc(disk)
    p.drawn(label)
    await bandHook(p.$, band(), engine)
    // a line that names the tag in another form takes no card
    expect(await lineHook(p.$, line('msg_e3', `The card is below; the go comes from its box. Package \`${label}\`.`), engine)).toBe(ENGINE)
    await wait(p, SHOWN_WAIT_MS * 2 - 2_000)
    expect(p.asks).toEqual([])
    await wait(p, 4_000)
    expect(p.asks).toEqual([CARD_NOT_SHOWN(label)])
  })

  test('owed again only while it is still owed: not for a package no longer waiting, a go or a note after the call, or a newer call answered here', async () => {
    // the last sync lists the package nowhere: sent, closed or handed on
    const gone = new Map<string, unknown>()
    await answered(gone, tag(4), 'toolu_e4a')
    gone.set('mm.last', { at: 0, items: [] })
    const a = proc(gone)
    await bandHook(a.$, band(), engine)
    await wait(a, EARLIER_WAIT_MS * 2)
    expect(a.asks).toEqual([])
    // the transcript holds the person's go after the call, or a note an older version told
    // (0.7.96) and `Close package <12>`, the go of a package whose go only closes it
    for (const [n, said] of [[5, (label: string) => `Send package ${label}`], [6, (label: string) => CARD_NOT_SHOWN(label)], [15, (label: string) => `Close package ${label}`]] as const) {
      const disk = new Map<string, unknown>()
      const label = tag(n)
      await answered(disk, label, `toolu_e${n}`)
      const transcript = [
        { role: 'assistant', text: 'Asking for the card.', toolUses: [{ tool_use_id: `toolu_e${n}`, tool: 'mcp__mm-bridge__mm' }] },
        { role: 'assistant', text: `The card is below. Package ${label}.`, toolUses: [] },
        { role: 'user', text: said(label), toolUses: [] },
      ]
      const p = proc(disk, transcript)
      await bandHook(p.$, band(), engine)
      await wait(p, EARLIER_WAIT_MS * 2)
      expect(p.asks, String(n)).toEqual([])
    }
    // a transcript that holds the call and nothing after it settles nothing: owed
    const open = new Map<string, unknown>()
    await answered(open, tag(7), 'toolu_e7')
    const o = proc(open, [{ role: 'assistant', text: '', toolUses: [{ tool_use_id: 'toolu_e7', tool: 'mcp__mm-bridge__mm' }] }])
    await bandHook(o.$, band(), engine)
    await wait(o, EARLIER_WAIT_MS + SHOWN_WAIT_MS)
    expect(o.asks).toEqual([CARD_NOT_SHOWN(tag(7))])
    // the new process asks for the card again before the thread is drawn: its own call is the live one, owed at its own turn's end
    const again = new Map<string, unknown>()
    await answered(again, tag(8), 'toolu_e8a')
    const n = proc(again)
    n.drawn(tag(9))
    await begin(n)
    await noteCardAnswer(n.$, { args: `card ${PKG}`, toolUseId: 'toolu_e8b', ownCall: true }, READY(tag(9)))
    await bandHook(n.$, band(), engine)
    expect(texts(await lineHook(n.$, line('msg_e8', `The card is below. Package ${tag(9)}.`), engine)).join('\n')).toContain(DRAWN)
    await end(n)
    await wait(n, EARLIER_WAIT_MS * 2)
    expect(n.asks).toEqual([])
    expect(recOf(again)?.asked).toMatchObject({ toolUseId: 'toolu_e8b', label: tag(9) })
  })

  test('the line that took the card in an earlier process keeps it: an older line of the same tag, drawn first from the top, does not take it', async () => {
    const disk = new Map<string, unknown>()
    const label = tag(10)
    const p = proc(disk)
    p.drawn(label)
    await begin(p)
    await noteCardAnswer(p.$, { args: `card ${PKG}`, toolUseId: 'toolu_e10', ownCall: true }, READY(label))
    expect(texts(await lineHook(p.$, line('msg_e10b', `The card is below. Package ${label}.`), engine)).join('\n')).toContain(DRAWN)
    await end(p)
    await wait(p, SHOWN_WAIT_MS * 2)
    expect(recOf(disk)?.line).toBe('desktop:msg_e10b')
    // the new process draws the thread from the top: the older line first, then the line after the call
    const q = proc(disk)
    q.drawn(label)
    expect(await lineHook(q.$, line('msg_e10a', `Earlier: the card was below. Package ${label}.`), engine)).toBe(ENGINE)
    expect(texts(await lineHook(q.$, line('msg_e10b', `The card is below. Package ${label}.`), engine)).join('\n')).toContain(DRAWN)
    await wait(q, EARLIER_WAIT_MS * 2)
    expect(q.asks).toEqual([])
  })

  test('a reload of the code during the turn (the state kept): owed, but never told while the turn runs; checked at its end', async () => {
    // no line by the turn's end: told after it
    const disk = new Map<string, unknown>()
    const label = tag(11)
    const p = proc(disk)
    p.drawn(label)
    await begin(p)
    await noteCardAnswer(p.$, { args: `card ${PKG}`, toolUseId: 'toolu_e11', ownCall: true }, READY(label))
    // the plugins are reloaded: this module starts over, the state stands (`busyOf` says the turn is under way)
    resetShown()
    await bandHook(p.$, band(), engine)
    await wait(p, EARLIER_WAIT_MS * 2)
    expect(p.asks).toEqual([])
    await end(p)
    await wait(p, SHOWN_WAIT_MS * 3)
    expect(p.asks).toEqual([CARD_NOT_SHOWN(label)])
    // the line drawn at the turn's end takes the card: nothing told
    const disk2 = new Map<string, unknown>()
    const second = tag(12)
    const q = proc(disk2)
    q.drawn(second)
    await begin(q)
    await noteCardAnswer(q.$, { args: `card ${PKG}`, toolUseId: 'toolu_e12', ownCall: true }, READY(second))
    resetShown()
    await bandHook(q.$, band(), engine)
    await wait(q, SHOWN_WAIT_MS * 2)
    expect(texts(await lineHook(q.$, line('msg_e12', `The card is below. Package ${second}.`), engine)).join('\n')).toContain(DRAWN)
    await end(q)
    await wait(q, EARLIER_WAIT_MS * 2)
    expect(q.asks).toEqual([])
  })

  test('the record: written for the main thread\'s own ready answer only, a new one for each, the tags told kept across them', async () => {
    const disk = new Map<string, unknown>()
    const p = proc(disk)
    // a sub-agent's call, a not-ready answer, a typed /mm card (no tool_use_id): no record
    await noteCardAnswer(p.$, { args: `card ${PKG}`, toolUseId: 'toolu_e13a', ownCall: false }, READY(tag(13)))
    await noteCardAnswer(p.$, { args: `card ${PKG}`, toolUseId: 'toolu_e13b', ownCall: true }, 'card not ready: the card is still being drawn. Print the whole page.')
    await noteCardAnswer(p.$, { args: `card ${PKG}`, toolUseId: undefined, ownCall: true }, READY(tag(13)))
    expect(disk.get('mm.cardShown')).toBeUndefined()
    expect(await askedOf(p.$)).toBeNull()
    await noteCardAnswer(p.$, { args: `card ${PKG}`, toolUseId: 'toolu_e13c', ownCall: true }, READY(tag(13)))
    expect(recOf(disk)?.asked).toMatchObject({ packageId: PKG, label: tag(13), toolUseId: 'toolu_e13c' })
    expect(await askedOf(p.$)).toMatchObject({ packageId: PKG, label: tag(13), toolUseId: 'toolu_e13c' })
    // a told tag, then a newer ready answer: the line starts over, the tags told stay
    disk.set('mm.cardShown', { [TRANSCRIPT]: { ...recOf(disk), line: 'desktop:msg_old', told: [tag(14)] } })
    const q = proc(disk)
    await noteCardAnswer(q.$, { args: `card ${PKG}`, toolUseId: 'toolu_e13d', ownCall: true }, READY(tag(15)))
    expect(recOf(disk)).toMatchObject({ asked: { label: tag(15), toolUseId: 'toolu_e13d' }, told: [tag(14)] })
    expect(recOf(disk)?.line).toBeUndefined()
    // another thread's record is left as it is
    disk.set('mm.cardShown', { ...(disk.get('mm.cardShown') as object), 'another-session': { asked: { packageId: PKG, label: tag(16), toolUseId: 'toolu_x', at: 1 }, told: [] } })
    await noteCardAnswer(q.$, { args: `card ${PKG}`, toolUseId: 'toolu_e13e', ownCall: true }, READY(tag(17)))
    expect((disk.get('mm.cardShown') as Record<string, unknown>)['another-session']).toEqual({ asked: { packageId: PKG, label: tag(16), toolUseId: 'toolu_x', at: 1 }, told: [] })
  })
})

// (0.7.96) Rob, 2026-12-01: "I think we should call it 'Close with No Reply' instead of 'Send Package' when the recommended action is
// 'close without sending.'" A package whose go only closes it says so on its box, its caption and its sealed line, and a press sends
// "Close package <12>". Every other package keeps "Send package <12>".
describe('0.7.96 a package whose go only closes it: "Close with no reply", and the press sends "Close package <12>"', () => {
  const CLOSE_LINE = `One go closes this package: no reply needed. Package ${LABEL}.`
  /** The fixture as the renderer writes it for a close-only package: its closing line, fingerprinted. */
  const closeRaw = (line = CLOSE_LINE) => {
    const raw = JSON.parse(JSON.stringify(SMS_TREE))
    const go = raw.nodes.at(-1)
    go.k[0].r = [{ s: line }]
    go.k[0].fp = fnv1a(line)
    return raw
  }
  const closeTree = (line = CLOSE_LINE) => readTree(closeRaw(line)) as MmCardTree
  const closePage = () => String(SMS_PAGE).replace(/One go sends 1 item\. Package `?[0-9a-f]{12}`?\./, `One go closes this package: no reply needed. Package \`${LABEL}\`.`)
  const draw = (card: MmCard, marks: MmCardMarks = { signed: {} }, now = 0) =>
    drawChecked({ card, marks, now, onSign: () => undefined, onAsk: () => undefined, onPage: () => undefined })

  test('the go words follow the closing line alone', () => {
    expect(closesOnly(closeTree())).toBe(true)
    expect(goWordsOf(closeTree(), LABEL)).toBe(`Close package ${LABEL}`)
    expect(closesOnly(tree())).toBe(false)
    expect(goWordsOf(tree(), LABEL)).toBe(`Send package ${LABEL}`)
    // a no-reply package that still schedules or sends something keeps "Send package"
    expect(closesOnly(closeTree(`One go schedules 2 follow-ups, then closes this package with no reply. Package ${LABEL}.`))).toBe(false)
    expect(closesOnly(closeTree(`One go sends 1 item, then closes this package with no reply. Package ${LABEL}.`))).toBe(false)
    // the line for another tag, or no tree, is not this card's
    expect(closesOnly(closeTree(`One go closes this package: no reply needed. Package ${'0'.repeat(12)}.`))).toBe(false)
    expect(closesOnly(null)).toBe(false)
    // (review of 0.7.96) only the last closing line counts: the close-only line above a sending one is not this card's go
    const two = closeRaw()
    two.nodes.at(-1).k.splice(1, 0, { c: 'rp-closing', r: [{ s: `One go sends 1 item. Package ${LABEL}.` }] })
    expect(closesOnly(readTree(two) as MmCardTree)).toBe(false)
    // nor does the same words in a banner or a foot
    const banner = JSON.parse(JSON.stringify(SMS_TREE))
    banner.nodes.at(-1).k.splice(1, 0, { c: 'rp-banner rp-warn', r: [{ s: CLOSE_LINE }] })
    expect(closesOnly(readTree(banner) as MmCardTree)).toBe(false)
  })

  test('drawn: the box reads "Click to sign and close with no reply", and its caption says the press closes it with no reply', () => {
    const drawn = draw(cardOf({ tree: closeTree() }))
    const all = texts(drawn).join('\n')
    expect(SIGN_BUTTON(true)).toBe('✍  Click to sign and close with no reply')
    expect([...buttons(drawn).keys()]).toContain('✍  Click to sign and close with no reply')
    expect([...buttons(drawn).keys()]).not.toContain('✍  Click to sign and send')
    expect(all).toContain(CLOSE_LINE)
    expect(all).toContain(`One press signs and closes: "Close package ${LABEL}" goes to your thread as your go, and it closes the package with no reply. Changes go in the chat box.`)
    expect(all).not.toContain('Send package')
    expect(all).not.toContain('signs and sends')
    // a package that sends is drawn exactly as before
    expect(SIGN_CAPTION(LABEL)).toBe(`One press signs and sends: "Send package ${LABEL}" goes to your thread as your go, and it sends the package.`)
    expect([...buttons(draw(cardOf())).keys()]).toContain('✍  Click to sign and send')
  })

  test('a press records the signature and then sends exactly "Close package <12>" as the person\'s own message; the sealed line says it is closing', async () => {
    const t = thread()
    t.now.render = JSON.stringify(closeRaw())
    t.now.page = { markdown: closePage(), sha: SHA }
    t.state.set('card', cardOf({ tree: closeTree() }))
    t.state.set('cardMarks', { signed: {} })
    await pressSign(t.$, LABEL, t.log)
    await t.advance(SIGN_FILL_MS)
    expect(t.submits).toEqual([{ text: `Close package ${LABEL}`, asUser: true }])
    expect(t.gos).toEqual([`Close package ${LABEL}`])
    expect(t.order).toEqual(['record', 'note', 'go'])
    // the note the send gate matches is the same note as for any press
    expect(JSON.stringify(t.appends)).toContain('[Massmarket bridge, no reply needed] Card signed in the side pane: Package')
    const m = t.state.get('cardMarks') as MmCardMarks
    expect(m.signed[LABEL]?.filled).toBe('sent')
    const all = texts(draw(t.state.get('card') as MmCard, m, 1_000_000 + 10_000)).join(' ')
    expect(all).toContain(`Sealed: your go for Package ${LABEL} is in the thread, and it is closing the package with no reply now.`)
    expect(all).not.toContain('sending the package')
  })

  test('a message the engine refuses falls back to the prompt box with the close words', async () => {
    for (const [how, box, filled, said] of [
      ['drop', '', 'filled', `Sealed, but the go did not reach your thread, so "Close package ${LABEL}" is in your prompt box. Press Enter to send it.`],
      ['drop', 'a note I was writing', 'draft', `Sealed, but the go did not reach your thread and your prompt box holds a draft, so type: Close package ${LABEL}`],
      ['throws', '', 'unsure', `Sealed. If "Close package ${LABEL}" does not show in your thread, type it there.`],
    ] as const) {
      const t = thread(box)
      t.now.submit = how
      t.now.render = JSON.stringify(closeRaw())
      t.now.page = { markdown: closePage(), sha: SHA }
      t.state.set('card', cardOf({ tree: closeTree() }))
      t.state.set('cardMarks', { signed: {} })
      await pressSign(t.$, LABEL, t.log)
      await t.advance(SIGN_FILL_MS)
      expect(t.fills, how).toEqual(filled === 'filled' ? [`Close package ${LABEL}`] : [])
      const m = t.state.get('cardMarks') as MmCardMarks
      expect(m.signed[LABEL]?.filled, how).toBe(filled)
      expect(texts(draw(t.state.get('card') as MmCard, m, 1_000_000 + 10_000)).join(' '), how).toContain(said)
    }
  })

  test('sendGo with no words keeps "Send package <12>"', async () => {
    const t = thread()
    expect(await sendGo(t.$, LABEL)).toBe('sent')
    expect(t.gos).toEqual([`Send package ${LABEL}`])
  })
})

// (0.7.133) Plan prep's scope review (control tower handoffs/payment-starts-plan-prep-2026-12-15.md §6 and §8; Rob 2026-12-15:
// "Approve all ten"): "The card's go reads 'Proceed', never 'Send package'", and one press sends `Proceed with plan <12>`. Changes go
// through the Changes box; Reprocess there runs Stage 4 for the client first.
describe('0.7.133 a plan run\'s scope review: the go reads "Proceed", and a press sends "Proceed with plan <12>"', () => {
  const PROCEED_LINE = `One go proceeds with this plan: it records your scope review and writes the plan. Package ${LABEL}.`
  /** The fixture as the renderer would write a scope review: its last closing line, fingerprinted. */
  const proceedRaw = (line = PROCEED_LINE) => {
    const raw = JSON.parse(JSON.stringify(SMS_TREE))
    const go = raw.nodes.at(-1)
    go.k[0].r = [{ s: line }]
    go.k[0].fp = fnv1a(line)
    return raw
  }
  const proceedTree = (line = PROCEED_LINE) => readTree(proceedRaw(line)) as MmCardTree
  const proceedPage = () => String(SMS_PAGE).replace(/One go sends 1 item\. Package `?[0-9a-f]{12}`?\./, PROCEED_LINE.replace(`Package ${LABEL}.`, `Package \`${LABEL}\`.`))
  const ELS_IN = { Box: 'Box', Text: 'Text', Button: 'Button', Link: 'Link', Svg: 'Svg', Input: 'Input' } as never
  const draw = (card: MmCard, marks: MmCardMarks = { signed: {} }, now = 0, over: Partial<CardDraw> = {}) =>
    drawChecked({ card, marks, now, onSign: () => undefined, onAsk: () => undefined, onPage: () => undefined, ...over })
  /** On the desktop, with the Changes field drawn above the box. */
  const drawDesk = (card: MmCard, over: Partial<CardDraw> = {}) =>
    drawCard(ELS_IN, { card, marks: { signed: {} }, checked: { [LABEL]: 0 }, busy: false, checkMiss: null, now: 1_000_000, onSign: () => undefined, onCheck: () => undefined, onAsk: () => undefined, onPage: () => undefined, onFeedback: () => undefined, surface: 'desktop', ...over })

  test('the go words follow the last closing line alone: "Proceed with plan <12>"', () => {
    expect(proceedsPlan(proceedTree())).toBe(true)
    expect(goKindOf(proceedTree())).toBe('proceed')
    expect(goWordsOf(proceedTree(), LABEL)).toBe(`Proceed with plan ${LABEL}`)
    // whatever the renderer says the go does, between the opening words and the tag
    expect(goWordsOf(proceedTree(`${PROCEED_CLOSING}: the scope is reviewed and the plan is written. Package ${LABEL}.`), LABEL)).toBe(`Proceed with plan ${LABEL}`)
    // a package that sends, or only closes, keeps its words
    expect(goWordsOf(tree(), LABEL)).toBe(`Send package ${LABEL}`)
    expect(goKindOf(tree())).toBe('send')
    expect(goWordsOf(proceedTree(`One go closes this package: no reply needed. Package ${LABEL}.`), LABEL)).toBe(`Close package ${LABEL}`)
    // another tag's line, no tree, or the words in a banner are not this card's go
    expect(proceedsPlan(proceedTree(`${PROCEED_CLOSING}: it writes the plan. Package ${'0'.repeat(12)}.`))).toBe(false)
    expect(proceedsPlan(null)).toBe(false)
    const banner = JSON.parse(JSON.stringify(SMS_TREE))
    banner.nodes.at(-1).k.splice(1, 0, { c: 'rp-banner rp-warn', r: [{ s: PROCEED_LINE }] })
    expect(proceedsPlan(readTree(banner) as MmCardTree)).toBe(false)
    // only the LAST closing line counts: a proceed line above a sending one is not this card's go
    const two = proceedRaw()
    two.nodes.at(-1).k.splice(1, 0, { c: 'rp-closing', r: [{ s: `One go sends 1 item. Package ${LABEL}.` }] })
    expect(proceedsPlan(readTree(two) as MmCardTree)).toBe(false)
  })

  test('drawn: the box reads "Click to sign and proceed", never "Send package"; its caption says Proceed and names Reprocess', () => {
    const drawn = draw(cardOf({ tree: proceedTree() }))
    const all = texts(drawn).join('\n')
    // on the desktop, with the Changes field above the box, the caption also names Reprocess
    expect(texts(drawDesk(cardOf({ tree: proceedTree() }))).join('\n')).toContain('Changes go in the Changes box above or the chat box. Type Reprocess there to run Stage 4 again first.')
    expect(texts(drawDesk(cardOf())).join('\n')).not.toContain('Reprocess')
    expect(SIGN_BUTTON('proceed')).toBe('✍  Click to sign and proceed')
    expect([...buttons(drawn).keys()]).toContain('✍  Click to sign and proceed')
    expect([...buttons(drawn).keys()]).not.toContain('✍  Click to sign and send')
    expect(all).toContain(PROCEED_LINE)
    expect(all).toContain(`One press signs and proceeds: "Proceed with plan ${LABEL}" goes to your thread as your go, and it records your scope review and writes the plan.`)
    expect(all).not.toContain('Send package')
    expect(all).not.toContain('signs and sends')
    expect(SIGN_CAPTION(LABEL, 'proceed')).toBe(`One press signs and proceeds: "Proceed with plan ${LABEL}" goes to your thread as your go, and it records your scope review and writes the plan.`)
    // the older calls read as before
    expect(SIGN_BUTTON(true)).toBe('✍  Click to sign and close with no reply')
    expect(SIGN_BUTTON()).toBe('✍  Click to sign and send')
  })

  test('a press records the signature, then sends exactly "Proceed with plan <12>" as the person\'s own message; the sealed line says so', async () => {
    const t = thread()
    t.now.render = JSON.stringify(proceedRaw())
    t.now.page = { markdown: proceedPage(), sha: SHA }
    t.state.set('card', cardOf({ tree: proceedTree() }))
    t.state.set('cardMarks', { signed: {} })
    await pressSign(t.$, LABEL, t.log)
    await t.advance(SIGN_FILL_MS)
    expect(t.submits).toEqual([{ text: `Proceed with plan ${LABEL}`, asUser: true }])
    expect(t.gos).toEqual([`Proceed with plan ${LABEL}`])
    expect(t.order).toEqual(['record', 'note', 'go'])
    const m = t.state.get('cardMarks') as MmCardMarks
    expect(m.signed[LABEL]?.filled).toBe('sent')
    const all = texts(draw(t.state.get('card') as MmCard, m, 1_000_000 + 10_000)).join(' ')
    expect(all).toContain(`Sealed: your Proceed for Package ${LABEL} is in the thread, and it is recording your scope review and writing the plan now.`)
    expect(all).not.toContain('sending the package')
  })

  test('a go that cannot enter the thread falls back to the prompt box with the Proceed words', async () => {
    const t = thread()
    t.now.submit = 'drop'
    t.now.render = JSON.stringify(proceedRaw())
    t.now.page = { markdown: proceedPage(), sha: SHA }
    t.state.set('card', cardOf({ tree: proceedTree() }))
    t.state.set('cardMarks', { signed: {} })
    await pressSign(t.$, LABEL, t.log)
    await t.advance(SIGN_FILL_MS)
    expect(t.fills).toEqual([`Proceed with plan ${LABEL}`])
    const m = t.state.get('cardMarks') as MmCardMarks
    expect(texts(draw(t.state.get('card') as MmCard, m, 1_000_000 + 10_000)).join(' ')).toContain(`Sealed, but the go did not reach your thread, so "Proceed with plan ${LABEL}" is in your prompt box. Press Enter to send it.`)
  })

  test('Changes on a scope review: a change goes as the scope\'s, "Reprocess" asks for Stage 4 first, and "Proceed" typed there is never the go', async () => {
    const signer = 'Rob Eason'
    expect(feedbackTextOf(proceedTree(), LABEL, signer, 'Move the FAQ refresh to a quick fix')).toBe(`Scope changes for plan ${LABEL} from ${signer}: Move the FAQ refresh to a quick fix`)
    expect(feedbackTextOf(proceedTree(), LABEL, signer, 'Reprocess: the 12-10 call is missing')).toBe(`Reprocess plan ${LABEL} from ${signer}: Reprocess: the 12-10 call is missing`)
    expect(feedbackTextOf(proceedTree(), LABEL, signer, 'reprocess')).toBe(`Reprocess plan ${LABEL} from ${signer}: reprocess`)
    // any other card keeps the words it always sent
    expect(feedbackTextOf(tree(), LABEL, signer, 'Reprocess')).toBe(FEEDBACK_TEXT(LABEL, signer, 'Reprocess'))
    const sent: string[] = []
    const t = thread()
    t.state.set('card', cardOf({ tree: proceedTree() }))
    ;(t.$ as unknown as { prompt: Record<string, unknown> }).prompt.submit = async (input: { text: string }) => {
      sent.push(input.text)
      return { text: input.text }
    }
    const drawnOn = { packageId: SMS_TREE.package_id as string, label: LABEL }
    for (const go of ['Proceed', 'proceed.', `Proceed with plan ${LABEL}`, 'Proceed with the plan']) {
      await pressFeedback(t.$, drawnOn, go)
      expect(await feedbackOf(t.$), go).toEqual({ label: LABEL, said: 'go' })
    }
    expect(sent).toEqual([])
    const said = texts(drawDesk(cardOf({ tree: proceedTree() }), { feedback: { label: LABEL, said: 'go' } })).join('\n')
    expect(said).toContain(FEEDBACK_SAID.goProceed)
    expect(FEEDBACK_SAID.goProceed).toBe('That reads like a go. Use the box below to sign and proceed.')
    await pressFeedback(t.$, drawnOn, 'Proceed, but drop the webinar funnel first')
    const who = signOf(proceedTree())?.signer ?? proceedTree().signer
    expect(sent).toEqual([`Scope changes for plan ${LABEL} from ${who}: Proceed, but drop the webinar funnel first`])
  })
})

describe('0.7.120 (H4) a press of the card also posts a signed press to OW, beside the envelope, and the go never waits on it', () => {
  /** Lets every promise already settled run on: what a press does between two clock moments. */
  const flush = async () => {
    for (let i = 0; i < 200; i++) await Promise.resolve()
  }
  const pressed = (t: ReturnType<typeof thread>) => t.log as SignLog

  test('the press goes after the record and the note, for the package and the page just signed; its id is added to the record; then the go', async () => {
    const t = thread()
    t.state.set('card', cardOf())
    const asked: unknown[] = []
    pressed(t).press = async p => {
      asked.push(p)
      t.order.push('press')
      return 'press_0001'
    }
    await pressSign(t.$, LABEL, t.log)
    await flush()
    expect(asked).toEqual([{ packageId: SMS_TREE.package_id, packageSha: SHA, pageSha: await sha256Hex(SMS_PAGE) }])
    expect(t.gos).toEqual([])
    await t.advance(SIGN_FILL_MS)
    // record, note, press (its id written onto the record), then the go: and the go when it always went
    expect(t.order).toEqual(['record', 'note', 'press', 'record', 'go'])
    expect(t.gos).toEqual([`Send package ${LABEL}`])
    const lines = (t.files.get(SIGNED_FILE) ?? '').split('\n').filter(Boolean)
    expect(lines).toHaveLength(1)
    const record = JSON.parse(lines[0] as string) as Record<string, unknown>
    // the record the gate reads is the same record, with the press id last
    expect(record).toEqual({ v: 1, session_id: TRANSCRIPT, package_id: SMS_TREE.package_id, package_sha256: SHA, page_sha256: await sha256Hex(SMS_PAGE), label: LABEL, signer: 'Test Signer', at: new Date(1_000_000).toISOString(), press_id: 'press_0001' })
    // the gate's own reading of a record (send-gate.js `cardRecordOk`) checks its fields one by one: one more changes nothing
    expect(Object.keys(record).slice(0, 8)).toEqual(['v', 'session_id', 'package_id', 'package_sha256', 'page_sha256', 'label', 'signer', 'at'])
    expect((t.files.get(SIGNED_FILE) ?? '').endsWith('\n')).toBe(true)
    expect(t.ran.at(-1)).toEqual(['chmod', '600', SIGNED_FILE])
  })

  test('a signed press, through press.ts: the press OW gets verifies under this device\'s key; and the go goes whatever OW answers (404, 500, no answer, never)', async () => {
    for (const answer of [{ status: 200, text: '{"press_id":"press_0001"}' }, { status: 404, text: '{"error":"not_found"}' }, { status: 500, text: 'oops' }, 'throw' as const, 'hang' as const]) {
      forgetPressKeys()
      const pw = pressWorld()
      pw.answers.press = answer
      const t = thread()
      t.state.set('card', cardOf())
      let posting: Promise<string | null> | null = null
      pressed(t).press = p => (posting = postPress(pw.$, pw.deps, { kind: 'card', ...p, member: 'builder@massmarket.ai' }))
      await pressSign(t.$, LABEL, t.log)
      // the envelope flies its usual time, and not a moment more
      await t.advance(SIGN_FILL_MS - 1)
      expect(t.gos).toEqual([])
      await t.advance(1)
      expect(t.gos).toEqual([`Send package ${LABEL}`])
      expect(t.submits).toEqual([{ text: `Send package ${LABEL}`, asUser: true }])
      if (answer !== 'hang') {
        await posting
        const post = pw.posts.find(p => p.url.endsWith('/reply-package/press'))
        const press = post?.body.press as Press
        expect(press).toMatchObject({ v: 1, kind: 'card', package_id: SMS_TREE.package_id, package_sha256: SHA, page_sha256: await sha256Hex(SMS_PAGE), member: 'builder@massmarket.ai' })
        const key = await pressKeyOf(pw.$, PRESS_HOME, pw.deps.note)
        const sig = Uint8Array.from(atob(String(post?.body.sig).replace(/-/g, '+').replace(/_/g, '/') + '=='), c => c.charCodeAt(0))
        expect(await verify(key!.publicKey, new TextEncoder().encode(pressMessage(press)), sig)).toBe(true)
        // ⛔ the private key is never in the record, the transcript note or the log
        const seed = JSON.parse(pw.files.get(`${PRESS_HOME}/.claude/mm-hooks/bridge-press.key`)?.text ?? '{}').seed as string
        expect(t.files.get(SIGNED_FILE)).not.toContain(seed)
        expect(JSON.stringify(t.appends)).not.toContain(seed)
        expect([...t.notes, ...pw.notes].join('\n')).not.toContain(seed)
      }
      if (typeof answer === 'object' && answer.status !== 200) expect(pw.notes.join('\n')).toContain(`HTTP ${answer.status}`)
    }
  })

  test('a press that throws, or answers only after PRESS_WAIT_MS: the go goes on time, and a late id is never written onto the record', async () => {
    expect(PRESS_WAIT_MS).toBeLessThan(SIGN_FILL_MS)
    const t = thread()
    t.state.set('card', cardOf())
    pressed(t).press = async () => {
      throw new Error('no network here')
    }
    await pressSign(t.$, LABEL, t.log)
    await t.advance(SIGN_FILL_MS)
    expect(t.gos).toEqual([`Send package ${LABEL}`])
    expect(t.notes.join('\n')).toContain('not sent: no network here')

    const late = thread()
    late.state.set('card', cardOf())
    let answer: (id: string) => void = () => undefined
    pressed(late).press = () => new Promise<string | null>(resolve => void (answer = resolve))
    await pressSign(late.$, LABEL, late.log)
    await late.advance(SIGN_FILL_MS)
    expect(late.gos).toEqual([`Send package ${LABEL}`])
    answer('press_late')
    await flush()
    expect(late.files.get(SIGNED_FILE)).not.toContain('press_late')
    expect(late.order).toEqual(['record', 'note', 'go'])
  })

  test('no press where nothing is signed: a record that cannot be written, a note that cannot be appended, a card not drawn here', async () => {
    for (const how of ['record', 'note', 'held'] as const) {
      const t = thread()
      t.state.set('card', cardOf())
      if (how === 'record') t.files.set(SIGNED_FILE, 'x'.repeat(5 * 1024 * 1024))
      if (how === 'note') t.now.append = 'denied'
      if (how === 'held') t.now.held = false
      let asked = 0
      pressed(t).press = async () => {
        asked++
        return 'press_0001'
      }
      await pressSign(t.$, LABEL, t.log)
      await t.advance(SIGN_FILL_MS)
      expect(asked).toBe(0)
      expect(t.gos).toEqual([])
    }
  })
})
