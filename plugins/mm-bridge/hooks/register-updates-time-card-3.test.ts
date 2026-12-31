// The bridge against a pretend desktop app, feed and store. This file tests a client's thread updated by itself
// (0.5.11), time tracking and quote lines (0.6.0 to 0.7.1), one thread per client, profile switches and pins (0.7.5 to
// 0.7.23), and the reply-package card, Team now and top-level threads (0.7.26 to 0.7.44).
//
// Moved here from register.test.ts on 2026-11-11. Why it is two files: the top of register-world.test-helper.ts, which
// holds the world and helpers the two share.
//
// Split in three on 2026-12-17 so that no file comes near the test runner's limit of 600 seconds a file on a slow CI
// runner: register-updates-time-card.test.ts, register-updates-time-card-2.test.ts and register-updates-time-card-3.test.ts. This is part 3.

import type { On } from 'claude-code'
import { describe, expect, test } from 'claude-code/testing'
import type { Engine } from 'claude-code/testing'
import type { Feed, FeedQueueTicket, FeedTicket } from './queue'
import { buildLists, cleanTitle, clockText, dateText } from './queue'
import { NEXT_LABEL, NEXT_PAGE, NEXT_SHA, NEXT_TREE, SMS_PAGE, SMS_TREE } from './card-fixture.test-helper'
import { CARD_PAIRS } from './card-pairs.test-helper'
import { VERSION } from './register'
import { DETACH_SELF_NOTE, TOP_LEVEL_STEP, carryKickoff, freshParagraph, freshSaving, lookupOrder, packageArrived, pinReport, readyPackages, signatureOf } from './threads'
import type { PinReport } from './threads'
import { localClock } from './track'
import type { Thread, Call, WorldOptions, Drawing, Kick } from './register-world.test-helper'
import {
  NOW, HOUR, ago, LONG, ACME, BOLT, CEDAR, ME, SELF, SELF_CLI, PKG, CARD_NOT_DRAWN, thread, feed, world, sends,
  threadWrites, BAND_PROPS, PANE, mm, pane, lines, buttons, ACME_TITLE, BOLT_TITLE, CEDAR_TITLE, inOldWords, stepped, steppedUpdate,
  ACME_KICKOFF, ACME_NAMED, CEDAR_KICKOFF, CEDAR_FRESH, UPDATED, SOON, NOT_TAKEN, BOLT_AUTO_UPDATE, markerFirst,
  ACME_SHOWN, PAIRS, declared, tool, bandOf, personClose, buttonsOf, under, acmeFeed, acmeWorld, FOUNDER, TEAMMATE_B,
  packageFor, heldBy, mailFor, ourPin, tickOnce, closeouts, starts, proposals, cedarAlone, START_ALL, kicksIn,
  kickoffsOf, sessionCalls, INTERNAL, skillsOk, TASK, clientTimeBody, param, byPeriods, timeOk, periodsAsked, idsAsked,
  HEAD, TODAY_LINE, PAT_ROW, NUMBERS, LEVERAGE, NOTE_LINE, TRACKED, openTrack, trackHead, trackPart, onlyReads, skill,
  person, tree, L_COPY, L_ROUTER, L_SITE, L_BANK, QUOTE_LINES, PROPOSAL, ON_LINE, NEW_SCOPE, UNMATCHED, PROPOSED,
  linesBody, linesOk, linedWorld, started, notes, ASK_NOTE, bandLines, lineButtons, proof, lastStatus, settledOk,
  proposalOk, RUN_SPANISH, WHY, PROFILES_ROOT, PROFILE_A, PROFILE_B, profileRec, minutesOn, awayLine, DAYS, rowsAsBefore } from './register-world.test-helper'

describe('0.7.26 the reply-package card in the bridge\'s own pane, on the desktop and in the terminal', () => {
  const LABEL = SMS_TREE.label
  const PAGE = SMS_PAGE
  const PICKUP = { markdown: PAGE, package_sha256: SMS_TREE.package_sha256 }
  const SURFACES = ['desktop', 'terminal'] as const
  const mount = ($: Engine, surface: (typeof SURFACES)[number]) => $.ui.mount({ plugin: 'mm-bridge', surface, component: 'Pane', requestId: 'mm-queue', props: PANE })
  /** (0.7.36) The press's note in the transcript, word for word, with the first 12 of the record's `page_sha256`. */
  const SIGNED = (page12: string) => `[Massmarket bridge, no reply needed] Card signed in the side pane: Package ${LABEL}, page ${page12}. Nothing has been sent.`
  const SIGNED_START = `Card signed in the side pane: Package ${LABEL}, page `
  /** (0.7.36) The turn under way ends, as the engine raises it: for the main conversation, unless a subagent's is named. */
  const endTurn = ($: Engine, over: Record<string, unknown> = {}) => $.turn.complete({ answer: '', durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer', ...over } as never)
  test('Drafts on another client\'s row: the card is drawn from the renderer on both surfaces, to read, with no signature box and the page a press away', LONG, async ($, on) => {
    rowsAsBefore(on)
    const w = world(on, { feed: feed({ threads: [declared(ACME, 'cli-acme', 30)] }), threads: [thread('local_a', 'Roof quote', 30)], store: { 'mm.threads': PAIRS }, renderer: 'tree', pickup: PICKUP })
    await mm($, '')
    const ui = await pane($)
    await ui.press({ key: `drafts:${ACME}` })
    expect(w.renders).toHaveLength(1)
    const argv = JSON.parse(w.renders[0] ?? '{}').argv as string[]
    expect(argv.at(-7)).toMatch(/\/client-reply-prep\/scripts\/render_visual\.py$/)
    expect(argv.slice(-6)).toEqual(['--package', PKG, '--signer', argv.at(-3), '--tree', '-'])
    await ui.unmount()
    for (const surface of SURFACES) {
      const u = await mount($, surface)
      const text = (await lines(u)).join('\n')
      expect(text, surface).toContain('Hi! Is the new booking link live yet? Do Saturday slots show?')
      expect(text, surface).toContain('Every question answered?')
      expect(text, surface).toContain('own thread. This card is here to read.')
      expect((await buttons(u)).some(([k]) => k.startsWith('mm-card-sign-btn')), surface).toBe(false)
      // the page is under "Show the page as text", and opens on a press
      expect(await u.find({ type: 'Markdown' }), surface).toBeUndefined()
      await u.press({ key: `mm-card-page:${PKG}` })
      expect((await u.find({ type: 'Markdown' }))?.text, surface).toBe(PAGE)
      await u.press({ key: `mm-card-page:${PKG}` })
      await u.unmount()
    }
    // drawn once a package version: a second look draws nothing again
    const again = await pane($)
    await again.press({ key: `drafts:${ACME}` })
    expect(w.renders).toHaveLength(1)
    expect(w.fills).toEqual([])
    expect(w.prompts).toEqual([])
    await again.unmount()
  })

  for (const surface of SURFACES) {
    test(`in the client's own thread (${surface}): the box opens at the end of the turn that got \`mm card\`'s ready, with no page printed, and a signature is recorded and (0.7.41) sends exactly the go into the thread as the person's own message`, async ($, on) => {
      const w = world(on, { feed: feed({ threads: [declared(ACME, SELF_CLI, 1)] }), store: { 'mm.threads': { [SELF_CLI]: { app: SELF, at: NOW } } }, renderer: 'tree', pickup: PICKUP })
      await mm($, '')
      const u = await mount($, surface)
      await mm($, 'view')
      // (0.7.36) until the thread answers for this version the card stands without the box
      expect((await buttons(u)).some(([k]) => k.startsWith('mm-card-sign-btn')), surface).toBe(false)
      expect(await tool($, `card ${PKG}`), surface).toContain(`card ready: Package ${LABEL}.`)
      expect((await buttons(u)).some(([k]) => k.startsWith('mm-card-sign-btn')), surface).toBe(false)
      await endTurn($)
      const signBtn = (await buttons(u)).find(([k]) => k === `mm-card-sign-btn:${LABEL}`)
      expect(signBtn?.[1], surface).toBe('✍  Click to sign and send')
      await u.press({ key: `mm-card-sign-btn:${LABEL}` })
      // on record for the send gate, by the transcript's id, before anything is in the prompt box (the press goes on past a real digest of the page)
      const recorded = () => w.written.findLast(f => f.path.endsWith('/.claude/mm-hooks/card-signed.jsonl'))
      for (let i = 0; i < 200 && !recorded(); i++) await new Promise(r => setTimeout(r, 2))
      const record = JSON.parse(recorded()?.text ?? '{}') as Record<string, unknown>
      expect(record, surface).toMatchObject({ v: 1, session_id: SELF_CLI, package_id: PKG, package_sha256: SMS_TREE.package_sha256, label: LABEL })
      // the name and the envelope first; the words only once it has flown, and never sent
      expect(w.fills, surface).toEqual([])
      if (surface === 'desktop') expect(await u.find({ type: 'Svg' }), surface).toBeDefined()
      // (0.7.36) and its mark in the transcript, once, before the words
      for (let i = 0; i < 200 && !w.appended.some(t => t.includes(SIGNED_START)); i++) await new Promise(r => setTimeout(r, 2))
      const signedNote = SIGNED(String(record.page_sha256).slice(0, 12))
      expect(w.appended.filter(t => t.includes(SIGNED_START)).map(t => JSON.parse(t)), surface).toEqual([{ type: 'user', role: 'user', isMeta: true, content: [{ type: 'text', text: signedNote }] }])
      expect(w.fills, surface).toEqual([])
      expect(w.prompts, surface).toEqual([])
      await w.clock.advance(3_100)
      // (0.7.41) one press is the go: the words go into the thread under the bridge's origin, as the person's own, and nothing in the prompt box
      for (let i = 0; i < 200 && !w.prompts.length; i++) await new Promise(r => setTimeout(r, 2))
      expect(w.prompts, surface).toEqual([{ text: `Send package ${LABEL}`, origin: { kind: 'plugin', name: 'mm-bridge', asUser: true } }])
      expect(w.fills, surface).toEqual([])
      expect((await lines(u)).join('\n'), surface).toContain(`Sealed and sent: your go for Package ${LABEL} is in the thread, and it is sending the package now.`)
      await u.unmount()
    })
  }

  describe('0.7.33 `mm card <package id>`: whether the thread prints the page', () => {
    const READY = `card ready: Package ${LABEL}. The whole package is checked and drawn in this thread, under the one line you print now, and in the side pane. Do not print the page. Print one line saying the card is below, the go comes from its box, and they can say "print the page" if any of it doesn't show, ending "Package ${LABEL}.", then wait for the person.`
    /** (0.7.36) Ready with the pane not on a screen. */
    const OFF_SCREEN = `card ready: Package ${LABEL}. The whole package is checked and drawn in this thread, under the one line you print now; the side pane draws it too when this thread is open on a screen. Do not print the page. Print one line saying the card is below, the go comes from its box, and they can say "print the page" if they can't see it or any of it doesn't show, ending "Package ${LABEL}.", then wait for the person.`
    const WHOLE_ID = 'card not ready: give the whole package id, not the 8-character tag, and ask again.'
    const notReady = (why: string) => `card not ready: ${why}. Print the whole page.`
    const own = { feed: feed({ threads: [declared(ACME, SELF_CLI, 1)] }), store: { 'mm.threads': { [SELF_CLI]: { app: SELF, at: NOW } } }, renderer: 'tree' as const, pickup: PICKUP }
    /** This thread's client in the pane, drawn. */
    const shown = async ($: Engine, surface: (typeof SURFACES)[number] = 'desktop') => {
      await mm($, '')
      const u = await mount($, surface)
      await mm($, 'view')
      return u
    }

    test('ready: its one form, through the tool and a typed /mm, and it sends, starts and picks up nothing', async ($, on) => {
      const w = world(on, own)
      const u = await shown($)
      const calls = w.calls.length
      expect(await tool($, `card ${PKG}`)).toBe(READY)
      expect(await mm($, `card ${PKG}`)).toBe(READY)
      expect(w.fills).toEqual([])
      expect(w.prompts).toEqual([])
      expect(w.minted()).toEqual([])
      expect(sends(w)).toEqual([])
      expect(w.calls.length).toBe(calls)
      await u.unmount()
    })

    test('not ready, each in plain words: no id, another package, another client\'s part', async ($, on) => {
      // another client's part in this pane: Drafts on a row drawn as the rows under the list are (0.7.77: a You row draws none)
      rowsAsBefore(on)
      const w = world(on, { ...own, feed: feed({ threads: [declared(ACME, 'cli-acme', 30)] }), threads: [thread('local_a', 'Roof quote', 30)], store: { 'mm.threads': PAIRS } })
      expect(await tool($, 'card')).toBe(WHOLE_ID)
      expect(await tool($, 'card not-a-uuid')).toBe(WHOLE_ID)
      expect(await tool($, `card ${PKG}`)).toBe(notReady('the side pane is not showing this package'))
      await mm($, '')
      const u = await mount($, 'desktop')
      await u.press({ key: `drafts:${ACME}` })
      expect(await tool($, 'card 99999999-9999-4999-8999-999999999999')).toBe(notReady('the side pane is not showing this package'))
      expect(await tool($, `card ${PKG}`)).toBe(notReady("this is not the client's own thread"))
      expect(w.fills).toEqual([])
      await u.unmount()
    })

    test('the page holds a line the card does not: not ready, naming 60 characters of it, the box closed and nothing of it in the log', async ($, on) => {
      const LINE = `A line only OW prints about the package, long enough to be cut ${'x'.repeat(40)}`
      const w = world(on, { ...own, pickup: { ...PICKUP, markdown: `${PAGE}\n\n${LINE}` } })
      const u = await shown($)
      expect(await tool($, `card ${PKG}`)).toBe(notReady(`the page holds a line the card does not (${LINE.slice(0, 60)})`))
      expect((await buttons(u)).some(([k]) => k.startsWith('mm-card-sign-btn'))).toBe(false)
      // (0.7.46) the card is the version as it stands: the pane says why it cannot stand in for the page, never that it is an older view
      const said = (await lines(u)).join('\n')
      expect(said).toContain(`This card is the package as it stands now, but it cannot stand in for the page: the page holds a line the card does not (${LINE.slice(0, 60)}). Signing is off here. Go by the page printed in the thread.`)
      expect(said).not.toContain('does not match the stored drafts')
      expect(w.written.filter(f => f.path.endsWith('bridge-notices.log')).map(f => f.text).join('\n')).not.toContain('A line only OW prints')
      await u.unmount()
    })

    describe('0.7.69 a lead sample the package promises is not built', () => {
      const SAMPLE_LINE = '- Sample not built: 1 lead sample(s) this package promises. Recommend: build it before the go (client-reply-prep §9.2a step 2), then read the package again.'
      const SAMPLE_ANSWER =
        'card not ready: a lead sample this package promises is not built yet. Build it first (client-reply-prep §9.2a step 2), then ask mm card again. Do not ask for the go on this package until then.'
      const withFindings = (first: string[]) => `${PAGE}\n\n### Findings\n\n${first.join('\n')}\n\n### Links\n\n- none`

      test('(a) first finding: the exact answer, the box closed, the pane says why', async ($, on) => {
        const w = world(on, { ...own, pickup: { ...PICKUP, markdown: withFindings([SAMPLE_LINE, '- Another finding.']) } })
        const u = await shown($)
        expect(await tool($, `card ${PKG}`)).toBe(SAMPLE_ANSWER)
        expect(SAMPLE_ANSWER).not.toContain('Print the whole page')
        expect((await buttons(u)).some(([k]) => k.startsWith('mm-card-sign-btn'))).toBe(false)
        expect((await lines(u)).join('\n')).toContain('This package promises a lead sample that is not built yet')
        await u.unmount()
      })

      test('(d) not the first finding: still refuses', async ($, on) => {
        const w = world(on, { ...own, pickup: { ...PICKUP, markdown: withFindings(['- A first finding.', SAMPLE_LINE]) } })
        const u = await shown($)
        expect(await tool($, `card ${PKG}`)).toBe(SAMPLE_ANSWER)
        await u.unmount()
      })

      test('(b) the same text outside Findings (a draft body): this rule does not refuse', async ($, on) => {
        const w = world(on, { ...own, pickup: { ...PICKUP, markdown: `${PAGE}\n\n### Client reply\n\n${SAMPLE_LINE}\n\n### Findings\n\n- A finding.` } })
        const u = await shown($)
        expect(await tool($, `card ${PKG}`)).not.toBe(SAMPLE_ANSWER)
        await u.unmount()
      })

      test('(c) no such line: unchanged', async ($, on) => {
        const w = world(on, { ...own, pickup: PICKUP })
        const u = await shown($)
        expect(await tool($, `card ${PKG}`)).toBe(READY)
        await u.unmount()
      })
    })

    test('the package moved on since the pane read it: not ready, and the box closes', async ($, on) => {
      const w = world(on, { ...own, pickup: PICKUP })
      const u = await shown($)
      expect(await tool($, `card ${PKG}`)).toBe(READY)
      w.setPickup({ ...PICKUP, package_sha256: 'f'.repeat(64) })
      expect(await tool($, `card ${PKG}`)).toBe(notReady('the card was drawn from an older version of this package'))
      expect((await buttons(u)).some(([k]) => k.startsWith('mm-card-sign-btn'))).toBe(false)
      await u.unmount()
    })

    test('a card that could not be drawn: one plain line in the pane, the raw error in the log only, and not ready', async ($, on) => {
      const w = world(on, { ...own, renderer: undefined })
      const u = await shown($)
      const text = (await lines(u)).join('\n')
      expect(text).toContain('The card could not be drawn on this computer. Your thread prints the whole package instead.')
      expect(text).not.toContain('--tree')
      expect(text).not.toContain('client-reply-prep')
      // the page stands in the pane
      expect((await u.find({ type: 'Markdown' }))?.text).toBe(PAGE)
      expect(w.written.filter(f => f.path.endsWith('bridge-notices.log')).map(f => f.text).join('\n')).toContain('could not be drawn: this computer has an older client-reply-prep')
      expect(await tool($, `card ${PKG}`)).toBe(notReady('the card could not be drawn on this computer'))
      await u.unmount()
    })

    test('finding 9: OW answers with no usable hash, for a newer page: not ready, and the box closes', async ($, on) => {
      const w = world(on, own)
      const u = await shown($)
      for (const hash of [null, undefined, 'not-a-hash']) {
        expect(await tool($, `card ${PKG}`)).toBe(READY)
        w.setPickup({ ...PICKUP, markdown: PAGE.replace(LABEL, 'bbbbbbbbbbbb'), package_sha256: hash })
        expect(await tool($, `card ${PKG}`)).toBe(notReady('OW gave no usable hash for this package'))
        expect((await buttons(u)).some(([k]) => k.startsWith('mm-card-sign-btn'))).toBe(false)
        w.setPickup(PICKUP)
      }
      await u.unmount()
    })

    test('finding 3: a Cc added after plan approval, in no hash: the fresh card is in the pane before `mm card` answers ready', async ($, on) => {
      const before = CARD_PAIRS["rob's mail, plan not approved"] as { page: string; tree: { package_sha256: string } }
      const after = CARD_PAIRS["rob's mail, plan approved"] as { page: string; tree: { package_sha256: string } }
      const pick = (p: { page: string; tree: { package_sha256: string } }) => ({ ok: true, markdown: p.page, package_sha256: p.tree.package_sha256 })
      const w = world(on, { ...own, pickup: pick(before) })
      w.setTree(before.tree)
      const u = await shown($)
      expect((await lines(u)).join('\n')).toContain('Cc (none)')
      expect(await tool($, `card ${PKG}`)).toContain('card ready:')
      // the plan is approved: the same package hash, a new Cc on OW's page
      w.setPickup(pick(after))
      w.setTree(after.tree)
      // the engine draws a shown pane again within a tenth of a second of the write; the kit's drawing does when it is read
      let answered = ''
      const asked = tool($, `card ${PKG}`).then(said => {
        answered = String(said)
      })
      while (!answered) {
        await lines(u)
        await new Promise(resolve => setTimeout(resolve, 1))
      }
      await asked
      expect(answered).toContain('card ready:')
      const drawn = (await lines(u)).join('\n')
      expect(drawn).toContain('Cc support@letaidothehardwork.com')
      // and the page folded under it is the page it was checked against
      await u.press({ key: `mm-card-page:${PKG}` })
      expect((await u.findAll({ type: 'Markdown' })).map(m => m.text)).toContain(after.page)
      await u.unmount()
    })

    test('finding 3: a kept card and a page that moved past what this computer draws: not ready, and the fresh card in the pane is the one that says so', LONG, async ($, on) => {
      const before = CARD_PAIRS["rob's mail, plan not approved"] as { page: string; tree: { package_sha256: string } }
      const after = CARD_PAIRS["rob's mail, plan approved"] as { page: string; tree: { package_sha256: string } }
      const w = world(on, { ...own, pickup: { ok: true, markdown: before.page, package_sha256: before.tree.package_sha256 } })
      w.setTree(before.tree)
      const u = await shown($)
      w.setPickup({ ok: true, markdown: after.page, package_sha256: after.tree.package_sha256 })
      expect(await tool($, `card ${PKG}`)).toContain("card not ready: the page's Cc is not the card's")
      expect((await buttons(u)).some(([k]) => k.startsWith('mm-card-sign-btn'))).toBe(false)
      await u.unmount()
    })

    test('finding 8: two `mm view` calls empty the client part, the card still in state: not ready, with no card on the screen', async ($, on) => {
      const w = world(on, { ...own, store: { ...own.store, 'mm.links': { [SELF_CLI]: ACME, [SELF]: ACME } } })
      const u = await shown($)
      expect(await tool($, `card ${PKG}`)).toBe(READY)
      w.setFeed(feed({ drafts: [] }))
      await mm($, 'view')
      await mm($, 'view')
      expect((await buttons(u)).some(([k]) => k.startsWith('mm-card-sign-btn'))).toBe(false)
      expect(await tool($, `card ${PKG}`)).toBe(notReady('the side pane is not showing this package'))
      expect(w.fills).toEqual([])
      await u.unmount()
    })

    test('(0.7.75) the pane showing another client: `mm card` puts this thread\'s client back in it first, as `mm view` does, and answers ready', async ($, on) => {
      // Riverbend Dentistry thread, 2026-11-19 at 1:02 PM ET: answered not ready because nothing had put the client in the pane yet
      // (0.7.77) another client in the pane: Drafts on a row drawn as the rows under the list are (a You row draws none)
      rowsAsBefore(on)
      const w = world(on, own)
      const u = await shown($)
      await u.press({ key: `drafts:${BOLT}` })
      const other = (await lines(u)).join('\n')
      expect(other).not.toContain('Hi! Is the new booking link live yet?')
      expect((await buttons(u)).some(([k]) => k.startsWith('mm-card-sign-btn'))).toBe(false)
      const renders = w.renders.length
      const calls = w.calls.length
      // ready, in either of its forms: the pane may not have drawn the card again yet within `mm card`'s wait (before 0.7.75: not ready)
      expect([READY, OFF_SCREEN]).toContain(await tool($, `card ${PKG}`))
      // this thread's client is in the pane again: the card is drawn there, read from OW and the renderer as `mm view` reads it
      expect((await lines(u)).join('\n')).toContain('Hi! Is the new booking link live yet? Do Saturday slots show?')
      expect(w.renders.length).toBeGreaterThan(renders)
      // it sends, starts, fills and notes nothing: the only app call is the one that learns this thread's id
      expect(w.fills).toEqual([])
      expect(w.prompts).toEqual([])
      expect(w.minted()).toEqual([])
      expect(sends(w)).toEqual([])
      expect(w.calls.slice(calls).filter(c => c.tool !== 'get_session')).toEqual([])
      // a package that is not this thread's client's is still not ready, and the pane keeps this thread's client
      expect(await tool($, 'card 99999999-9999-4999-8999-999999999999')).toBe(notReady('the side pane is not showing this package'))
      expect((await lines(u)).join('\n')).toContain('Hi! Is the new booking link live yet? Do Saturday slots show?')
      await u.unmount()
    })

    test('(0.7.36) the pane behind another tab: ready, and it says the card is waiting rather than on screen', async ($, on) => {
      const w = world(on, own)
      const u = await shown($)
      expect(await tool($, `card ${PKG}`)).toBe(READY)
      w.setShown(false)
      expect(await tool($, `card ${PKG}`)).toBe(OFF_SCREEN)
      w.setShown(true)
      expect(await tool($, `card ${PKG}`)).toBe(READY)
      await u.unmount()
    })

    test('(0.7.36) placed and shown, but the pane has not drawn this card: ready, and it says the card is waiting rather than on screen', async ($, on) => {
      const w = world(on, own)
      const u = await shown($)
      await u.unmount()
      // nothing draws the pane now: a new card, its check passing, goes into the state and reaches no screen
      w.setTree(JSON.parse(JSON.stringify(SMS_TREE).replace('"s":"prepared"', '"s":"prepared again"')))
      expect(await tool($, `card ${PKG}`)).toBe(OFF_SCREEN)
    })

    test('asked while the pane is still drawing the card: ready, and never "still being drawn"', async ($, on) => {
      const w = world(on, own)
      await mm($, '')
      const u = await mount($, 'desktop')
      await mm($, 'view')
      // a pass drawing the client part again as the thread asks: the state reads `rendering` for the whole of this dispatch
      const passing = mm($, '')
      expect(await tool($, `card ${PKG}`)).toBe(READY)
      await passing
      expect(w.fills).toEqual([])
      await u.unmount()
    })

    test('a computer whose signature records the send gate cannot check: not ready, in its words, and no box to press', async ($, on) => {
      world(on, { ...own, env: { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', OS: 'Windows_NT', HOME: 'C:\\Users\\someone' } })
      const u = await shown($)
      expect(await tool($, `card ${PKG}`)).toBe(notReady("signatures can't be checked on this computer"))
      const drawn = (await lines(u)).join('\n')
      expect(drawn).not.toContain('Click to sign and send')
      expect(drawn).toContain("Signatures can't be checked on this computer")
      await u.unmount()
    })

    test('the draw report comes after the draw: a draw stopped before the card leaves nothing on record as drawn, so `mm card` never says it is on screen', async ($, on) => {
      world(on, own)
      // The pane's draw is held where it reads the signature record, before it builds the card, for as long as `mm card` waits
      // for it. A draw that throws there stops at the same point; the test held it instead because CLI 2.1.321's kit fails any
      // test in which a plugin's ui.render hook throws (2.1.317's failed only on the test's own hooks).
      let hold: Promise<void> | undefined
      let release = () => {}
      let reached = () => {}
      const atHold = new Promise<void>(resolve => { reached = resolve })
      on('state.get', { plugin: 'mm-bridge' }, async (_$, e, next) => {
        if (hold && e.key === 'cardMarks') {
          reached()
          await hold
        }
        return next(e)
      })
      const u = await shown($)
      expect(await tool($, `card ${PKG}`)).toBe(READY)
      hold = new Promise(resolve => { release = resolve })
      // the pane draws again as the screen reads it, and that draw is held: `mm card` asked meanwhile waits for it, then gives up
      const drawing = lines(u)
      await atHold
      expect(await tool($, `card ${PKG}`)).toBe(OFF_SCREEN)
      hold = undefined
      release()
      // once the draw is made, it is on record, and `mm card` says so
      expect((await drawing).length).toBeGreaterThan(0)
      expect(await tool($, `card ${PKG}`)).toBe(READY)
      await u.unmount()
    })

    test('(0.7.36) the pane not placed, as in a thread running in the background: ready, it says the card is waiting, and the pane is still opened', async ($, on) => {
      const w = world(on, own)
      await mm($, '')
      const u = await mount($, 'desktop')
      await mm($, 'view')
      await u.unmount()
      w.setPlaced(false)
      const opened = w.opened.length
      expect(await tool($, `card ${PKG}`)).toBe(OFF_SCREEN)
      expect(w.opened.length).toBe(opened + 1)
      expect(w.fills).toEqual([])
      expect(w.prompts).toEqual([])
      expect(sends(w)).toEqual([])
    })

    test('(0.7.36) off screen, it waits no second for a pane that will not draw', async ($, on) => {
      const w = world(on, own)
      const u = await shown($)
      await u.unmount()
      w.setPlaced(false)
      const before = w.freeSeconds()
      expect(await tool($, `card ${PKG}`)).toBe(OFF_SCREEN)
      expect(w.freeSeconds()).toBe(before)
    })

    test('(0.7.36) both forms start with the sentence the send gate parses, for this tag, and the on-screen words have not moved', () => {
      // global-config/hooks/send-gate.js, CARD_READY: its first capture is held against the go's 12
      const CARD_READY = /^card ready: Package ([0-9a-f]{12})\./
      for (const said of [READY, OFF_SCREEN]) expect(CARD_READY.exec(said)?.[1]).toBe(LABEL)
      expect(READY).toBe(`card ready: Package ${LABEL}. The whole package is checked and drawn in this thread, under the one line you print now, and in the side pane. Do not print the page. Print one line saying the card is below, the go comes from its box, and they can say "print the page" if any of it doesn't show, ending "Package ${LABEL}.", then wait for the person.`)
      expect(OFF_SCREEN.endsWith(`ending "Package ${LABEL}.", then wait for the person.`)).toBe(true)
    })

    describe('(0.7.36) a run no surface will ever attach to stays not ready, in the words it always had', () => {
      const NO_SURFACE = notReady('the side pane is not open on a surface that can draw it')
      test('`claude -p`: not a person\'s session, by what session.start found', async ($, on) => {
        const w = world(on, own)
        // the card drawn first, as in a person's session; then the session reads as session.start records a `claude -p`
        let headless = false
        on('state.get', { plugin: 'mm-bridge' }, async (_$, e, next) => {
          const got = (await next(e)) as { value: { value?: unknown } }
          if (!headless || e.key !== 'sess') return got as never
          return { value: { ...got.value, value: { prompts: 0, interactive: false } } } as never
        })
        const u = await shown($)
        await u.unmount()
        w.setPlaced(false)
        headless = true
        expect(await tool($, `card ${PKG}`)).toBe(NO_SURFACE)
      })

      test('MM_UNATTENDED=1', LONG, async ($, on) => {
        world(on, { ...own, env: { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', HOME: '/home/someone', MM_UNATTENDED: '1' } })
        const u = await shown($)
        expect(await tool($, `card ${PKG}`)).toBe(NO_SURFACE)
        await u.unmount()
      })

      test('a first prompt that begins SINGLE-SESSION', async ($, on) => {
        world(on, own)
        await $.prompt.submit({ text: 'SINGLE-SESSION reconcile one client', wait: false, origin: { kind: 'sdk' } })
        const u = await shown($)
        expect(await tool($, `card ${PKG}`)).toBe(NO_SURFACE)
        await u.unmount()
      })

      test('nothing of it opens the box', async ($, on) => {
        world(on, { ...own, env: { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', HOME: '/home/someone', MM_UNATTENDED: '1' } })
        const u = await shown($)
        await tool($, `card ${PKG}`)
        await endTurn($)
        expect((await buttons(u)).some(([k]) => k.startsWith('mm-card-sign-btn'))).toBe(false)
        await u.unmount()
      })

      test('a person at a terminal REPL is not one of these: the pane waits for a wider window, and the card is ready', async ($, on) => {
        const w = world(on, { ...own, terminal: true, store: { ...own.store, 'mm.current': { [`cli:${SELF_CLI}`]: { pid: ACME, how: 'primary', at: NOW } } } })
        await $.session.start({ cwd: '/work', surface: 'terminal', isInteractive: true })
        const u = await shown($, 'terminal')
        await u.unmount()
        w.setPlaced(false)
        expect(await tool($, `card ${PKG}`)).toBe(OFF_SCREEN)
      })
    })

    describe('(0.7.36) the box waits for this thread: the end of the turn that got `card ready`, or printed the page', () => {
      const CHECK_WORDS = `Check package ${LABEL}`
      const WAITING = 'This thread is still checking this package. The signature box opens when it finishes.'
      const NOT_CHECKED = 'This thread has not checked this version of the package yet.'
      /** A turn of the main conversation starts. */
      const startTurn = ($: Engine, turnId = 't1') => $.turn.start({ text: 'go', turnId })
      const hasBox = async (u: Drawing) => (await buttons(u)).some(([k]) => k === `mm-card-sign-btn:${LABEL}`)
      /** The thread prints the package's page, as a client thread's answer does: a response row of the main loop. */
      const prints = ($: Engine, text: string, agentId?: string) =>
        $.session.append({ message: { type: 'assistant', role: 'assistant', content: [{ type: 'text', text }] }, door: 'response', origin: { kind: 'model', model: 'claude-opus-5-5' }, uuid: `row-${text.length}`, ...(agentId ? { agentId } : {}) } as never)
      const pair = CARD_PAIRS["rob's mail, plan not approved"] as { page: string; tree: { package_sha256: string; label: string } }
      const approved = CARD_PAIRS["rob's mail, plan approved"] as { page: string; tree: { package_sha256: string; label: string } }
      const pick = (p: { page: string; tree: { package_sha256: string } }) => ({ ok: true, markdown: p.page, package_sha256: p.tree.package_sha256 })

      for (const surface of SURFACES) {
        test(`the card stands in full with the words and the button in place of the box, and the end of the turn that got \`mm card\` opens it (${surface})`, async ($, on) => {
          world(on, own)
          const u = await shown($, surface)
          const text = (await lines(u)).join('\n')
          expect(text, surface).toContain('Hi! Is the new booking link live yet? Do Saturday slots show?')
          expect(text, surface).toContain(NOT_CHECKED)
          expect(text, surface).not.toContain(WAITING)
          expect(await hasBox(u), surface).toBe(false)
          expect((await buttons(u)).find(([k]) => k === `mm-card-check:${LABEL}`)?.[1], surface).toBe('Check this package')
          await startTurn($)
          expect((await lines(u)).join('\n'), surface).toContain(WAITING)
          expect((await lines(u)).join('\n'), surface).not.toContain(NOT_CHECKED)
          expect((await buttons(u)).find(([k]) => k === `mm-card-check:${LABEL}`)?.[1], surface).toBe('Check this package')
          // (0.7.40) the on-screen words only for a pane the desktop drew: the terminal's gets the words that say they can ask for the page
          expect(await tool($, `card ${PKG}`), surface).toBe(surface === 'desktop' ? READY : OFF_SCREEN)
          expect(await hasBox(u), surface).toBe(false)
          await endTurn($)
          expect(await hasBox(u), surface).toBe(true)
          expect((await lines(u)).join('\n'), surface).not.toContain(WAITING)
          expect((await lines(u)).join('\n'), surface).not.toContain(NOT_CHECKED)
          expect((await buttons(u)).some(([k]) => k === `mm-card-check:${LABEL}`), surface).toBe(false)
          await u.unmount()
        })
      }

      test('the button puts exactly the words in the prompt box, and sends nothing', async ($, on) => {
        const w = world(on, own)
        const u = await shown($)
        await u.press({ key: `mm-card-check:${LABEL}` })
        expect(w.fills).toEqual([CHECK_WORDS])
        expect(w.prompts).toEqual([])
        expect(sends(w)).toEqual([])
        expect(await hasBox(u)).toBe(false)
        await u.unmount()
      })

      test('a draft of the person\'s is never written over, and the pane says what to type', async ($, on) => {
        const w = world(on, { ...own, box: 'a note I was writing' })
        const u = await shown($)
        await u.press({ key: `mm-card-check:${LABEL}` })
        expect(w.fills).toEqual([])
        const said = `Your prompt box holds a draft, so type: Check package ${LABEL}`
        for (let i = 0; i < 200 && !(await lines(u)).join('\n').includes(said); i++) await new Promise(r => setTimeout(r, 2))
        expect((await lines(u)).join('\n')).toContain(said)
        // the person sends it, and the line is over
        await startTurn($)
        expect((await lines(u)).join('\n')).not.toContain(said)
        await u.unmount()
      })

      test('a prompt box that cannot be filled: the pane says what to type, with the button still there, and the line goes when a turn starts', async ($, on) => {
        const w = world(on, { ...own, box: null })
        const u = await shown($)
        await u.press({ key: `mm-card-check:${LABEL}` })
        const said = `Type this in the thread: Check package ${LABEL}`
        for (let i = 0; i < 200 && !(await lines(u)).join('\n').includes(said); i++) await new Promise(r => setTimeout(r, 2))
        expect((await lines(u)).join('\n')).toContain(said)
        expect((await lines(u)).join('\n')).not.toContain('holds a draft')
        expect(w.fills).toEqual([])
        expect((await buttons(u)).find(([k]) => k === `mm-card-check:${LABEL}`)?.[1]).toBe('Check this package')
        await startTurn($)
        expect((await lines(u)).join('\n')).not.toContain(said)
        await u.unmount()
      })

      test('"change the second paragraph": an open box closes when the turn starts and comes back when it ends, with the hash the same', LONG, async ($, on) => {
        const w = world(on, own)
        const u = await shown($)
        expect(await tool($, `card ${PKG}`)).toBe(READY)
        await endTurn($)
        expect(await hasBox(u)).toBe(true)
        await startTurn($, 't2')
        expect(await hasBox(u)).toBe(false)
        expect((await lines(u)).join('\n')).toContain(WAITING)
        expect((await buttons(u)).find(([k]) => k === `mm-card-check:${LABEL}`)?.[1]).toBe('Check this package')
        // a same-hash re-check while it works does not open it
        expect(await tool($, `card ${PKG}`)).toBe(READY)
        expect(await hasBox(u)).toBe(false)
        await endTurn($, { turnId: 't2' })
        expect(await hasBox(u)).toBe(true)
        expect(w.written.filter(f => f.path.endsWith('/.claude/mm-hooks/card-signed.jsonl'))).toEqual([])
        await u.unmount()
      })

      test('a `mm card` still in flight when its turn ended and the next began opens nothing', LONG, async ($, on) => {
        const w = world(on, own)
        const u = await shown($)
        await startTurn($)
        const held = w.holdPickup()
        const said = tool($, `card ${PKG}`)
        for (let i = 0; i < 500 && !held.reached(); i++) await new Promise(r => setTimeout(r, 2))
        expect(held.reached()).toBe(true)
        await endTurn($, { reason: 'aborted', isAborted: true })
        await startTurn($, 't2')
        held.release()
        expect(await said).toBe(READY)
        await endTurn($, { turnId: 't2' })
        expect(await hasBox(u)).toBe(false)
        expect((await lines(u)).join('\n')).toContain(NOT_CHECKED)
        // asked in the turn that is under way, it does
        await startTurn($, 't3')
        expect(await tool($, `card ${PKG}`)).toBe(READY)
        await endTurn($, { turnId: 't3' })
        expect(await hasBox(u)).toBe(true)
        await u.unmount()
      })

      test('a stuck busy: the list cannot be read at the turn\'s end, the Check button starts a new turn, and that turn\'s end clears it', LONG, async ($, on) => {
        const w = world(on, own)
        const u = await shown($)
        await startTurn($)
        expect(await tool($, `card ${PKG}`)).toBe(READY)
        w.setAgents('throws')
        await endTurn($)
        expect(await hasBox(u)).toBe(false)
        expect((await lines(u)).join('\n')).toContain(WAITING)
        await u.press({ key: `mm-card-check:${LABEL}` })
        expect(w.fills).toEqual([CHECK_WORDS])
        w.setAgents([])
        await startTurn($, 't2')
        expect(await tool($, `card ${PKG}`)).toBe(READY)
        await endTurn($, { turnId: 't2' })
        expect(await hasBox(u)).toBe(true)
        await u.unmount()
      })

      test('(review round 2) a sub-agent list this engine can never read: `mm card` answers not ready, so the thread prints the page', async ($, on) => {
        const w = world(on, own)
        const u = await shown($)
        w.setAgents('throws')
        await startTurn($)
        expect(await tool($, `card ${PKG}`)).toBe("card not ready: this bridge cannot see whether the thread's background work has finished. Print the whole page.")
        await endTurn($)
        expect(await hasBox(u)).toBe(false)
        w.setAgents([])
        await startTurn($, 't2')
        expect(await tool($, `card ${PKG}`)).toBe(READY)
        await endTurn($, { turnId: 't2' })
        expect(await hasBox(u)).toBe(true)
        await u.unmount()
      })

      test('the thread prints the page: its closing line opens the box at the end of that turn, whether or not `mm card` was asked', async ($, on) => {
        const w = world(on, own)
        const u = await shown($)
        expect(await hasBox(u)).toBe(false)
        await prints($, `Above the page, my read.\n\n${PAGE}`)
        expect(await hasBox(u)).toBe(false)
        await endTurn($)
        expect(await hasBox(u)).toBe(true)
        expect(w.fills).toEqual([])
        await u.unmount()
      })

      test('a tag named in passing, a sub-agent\'s page, and another package\'s page do not', async ($, on) => {
        world(on, own)
        const u = await shown($)
        await prints($, `The old tag was Package \`${LABEL}\`.`)
        expect(await hasBox(u)).toBe(false)
        await prints($, PAGE, 'agent_1')
        expect(await hasBox(u)).toBe(false)
        await prints($, 'One go sends 1 item. Package `0123456789ab`.')
        await endTurn($)
        expect(await hasBox(u)).toBe(false)
        await u.unmount()
      })

      test('a sub-agent\'s `mm card` gets the same answer and opens nothing: its thread is still at work, and the gate reads the main chain alone', async ($, on) => {
        world(on, own)
        const u = await shown($)
        const said = String(((await $.tool.call({ tool: 'mcp__mm-bridge__mm', args: `card ${PKG}`, agentId: 'agent_1' } as never)) as { result?: unknown }).result ?? '')
        expect(said).toBe(READY)
        await endTurn($)
        expect(await hasBox(u)).toBe(false)
        await u.unmount()
      })

      test('a typed /mm card gets the same answer and opens nothing: it runs no turn, and the gate does not count it', async ($, on) => {
        world(on, own)
        const u = await shown($)
        expect(await mm($, `card ${PKG}`)).toBe(READY)
        await endTurn($)
        expect(await hasBox(u)).toBe(false)
        await u.unmount()
      })

      test('the real order from 2026-11-07: ready at the start of the turn, more tool calls, and the box stays closed until that turn ends', async ($, on) => {
        const w = world(on, own)
        const u = await shown($)
        await startTurn($)
        expect(await tool($, `card ${PKG}`)).toBe(READY)
        for (const command of ['first check', 'second check', 'third check']) {
          await $.tool.call({ tool: 'Bash', command } as never)
          expect(await hasBox(u)).toBe(false)
        }
        expect((await lines(u)).join('\n')).toContain(WAITING)
        expect(w.written.filter(f => f.path.endsWith('/.claude/mm-hooks/card-signed.jsonl'))).toEqual([])
        expect(w.appended.filter(t => t.includes(SIGNED_START))).toEqual([])
        expect(w.fills).toEqual([])
        await endTurn($)
        expect(await hasBox(u)).toBe(true)
        await u.press({ key: `mm-card-sign-btn:${LABEL}` })
        for (let i = 0; i < 200 && !w.appended.some(t => t.includes(SIGNED_START)); i++) await new Promise(r => setTimeout(r, 2))
        expect(w.written.filter(f => f.path.endsWith('/.claude/mm-hooks/card-signed.jsonl')).length).toBe(1)
        await w.clock.advance(3_100)
        for (let i = 0; i < 200 && !w.prompts.length; i++) await new Promise(r => setTimeout(r, 2))
        expect(w.prompts).toEqual([{ text: `Send package ${LABEL}`, origin: { kind: 'plugin', name: 'mm-bridge', asUser: true } }])
        expect(w.fills).toEqual([])
        await u.unmount()
      })

      test('a ready that lands after its interrupted turn ended opens nothing: the next turn starts by dropping it', LONG, async ($, on) => {
        world(on, own)
        const u = await shown($)
        await endTurn($, { reason: 'aborted', isAborted: true })
        expect(await tool($, `card ${PKG}`)).toBe(READY)
        await $.turn.start({ text: 'next', turnId: 't2' })
        await endTurn($, { turnId: 't2' })
        expect(await hasBox(u)).toBe(false)
        await u.unmount()
      })

      test('a sub-agent\'s turn starting does not make the thread busy, and one that ended before the turn did leaves its ready standing', LONG, async ($, on) => {
        const w = world(on, own)
        const u = await shown($)
        await $.turn.start({ text: 'a look', turnId: 't2', agentId: 'agent_1' } as never)
        expect((await lines(u)).join('\n')).toContain(NOT_CHECKED)
        await startTurn($)
        expect(await tool($, `card ${PKG}`)).toBe(READY)
        await $.turn.start({ text: 'a look', turnId: 't3', agentId: 'agent_2' } as never)
        w.setAgents([{ id: 'agent_2', status: 'completed' }])
        await endTurn($)
        expect(await hasBox(u)).toBe(true)
        await u.unmount()
      })

      test('a background sub-agent started after the ask and still running at the turn\'s end: the box stays closed and the thread asks again', LONG, async ($, on) => {
        const w = world(on, own)
        const u = await shown($)
        await startTurn($)
        expect(await tool($, `card ${PKG}`)).toBe(READY)
        w.setAgents([{ id: 'agent_1', status: 'running' }])
        await endTurn($)
        expect(await hasBox(u)).toBe(false)
        expect((await lines(u)).join('\n')).toContain(WAITING)
        // it ends, and the engine starts a new main turn: busy clears at that turn's end, and the ready was dropped
        w.setAgents([{ id: 'agent_1', status: 'completed' }])
        await endTurn($, { turnId: 'a1', agentId: 'agent_1' })
        expect(await hasBox(u)).toBe(false)
        await startTurn($, 't2')
        await endTurn($, { turnId: 't2' })
        expect(await hasBox(u)).toBe(false)
        expect((await lines(u)).join('\n')).toContain(NOT_CHECKED)
        await startTurn($, 't3')
        expect(await tool($, `card ${PKG}`)).toBe(READY)
        await endTurn($, { turnId: 't3' })
        expect(await hasBox(u)).toBe(true)
        await u.unmount()
      })

      test('a sub-agent\'s turn ending is not this thread\'s: the box stays closed until the thread\'s own turn ends', LONG, async ($, on) => {
        world(on, own)
        const u = await shown($)
        expect(await tool($, `card ${PKG}`)).toBe(READY)
        await endTurn($, { agentId: 'agent_1' })
        expect(await hasBox(u)).toBe(false)
        await endTurn($)
        expect(await hasBox(u)).toBe(true)
        await u.unmount()
      })

      for (const [why, over] of [['interrupted', { reason: 'aborted', isAborted: true }], ['ended by an error', { reason: 'error' }]] as const) {
        test(`a turn ${why} has not finished: what it left pending is dropped, and only a new ready opens the box`, async ($, on) => {
          const w = world(on, own)
          const u = await shown($)
          expect(await tool($, `card ${PKG}`)).toBe(READY)
          await endTurn($, over)
          expect(await hasBox(u)).toBe(false)
          await endTurn($)
          expect(await hasBox(u)).toBe(false)
          // the button still asks, and the turn it starts can open the box
          await u.press({ key: `mm-card-check:${LABEL}` })
          expect(w.fills).toEqual([CHECK_WORDS])
          expect(await tool($, `card ${PKG}`)).toBe(READY)
          await endTurn($)
          expect(await hasBox(u)).toBe(true)
          await u.unmount()
        })
      }

      test('an answer that is not ready opens nothing: another package, a tag, a page with a line the card lacks', LONG, async ($, on) => {
        const w = world(on, own)
        const u = await shown($)
        expect(await tool($, 'card 99999999-9999-4999-8999-999999999999')).toBe(notReady('the side pane is not showing this package'))
        expect(await tool($, 'card 3f1c9a7e')).toBe(WHOLE_ID)
        expect(await hasBox(u)).toBe(false)
        w.setPickup({ ...PICKUP, markdown: `${PAGE}\n\nA line only OW prints about the package.` })
        expect(await tool($, `card ${PKG}`)).toContain('card not ready: the page holds a line')
        await endTurn($)
        expect(await hasBox(u)).toBe(false)
        await u.unmount()
      })

      test('answered off screen, the box is open when the person arrives', async ($, on) => {
        const w = world(on, own)
        const first = await shown($)
        await first.unmount()
        w.setPlaced(false)
        expect(await tool($, `card ${PKG}`)).toBe(OFF_SCREEN)
        await endTurn($)
        w.setPlaced(true)
        const u = await mount($, 'desktop')
        expect(await hasBox(u)).toBe(true)
        await u.unmount()
      })

      test('a new package_sha256 closes the box until the thread answers for it', LONG, async ($, on) => {
        const w = world(on, own)
        const u = await shown($)
        expect(await tool($, `card ${PKG}`)).toBe(READY)
        await endTurn($)
        expect(await hasBox(u)).toBe(true)
        // a revision: a new hash on OW's page, and the renderer draws it
        w.setPickup({ markdown: NEXT_PAGE, package_sha256: NEXT_SHA })
        w.setTree(JSON.parse(NEXT_TREE))
        await mm($, 'view')
        for (let i = 0; i < 200 && !(await lines(u)).join('\n').includes(NOT_CHECKED); i++) await new Promise(r => setTimeout(r, 2))
        expect((await lines(u)).join('\n')).toContain(NOT_CHECKED)
        expect((await buttons(u)).some(([k]) => k.startsWith('mm-card-sign-btn'))).toBe(false)
        expect((await buttons(u)).find(([k]) => k === `mm-card-check:${NEXT_LABEL}`)?.[1]).toBe('Check this package')
        expect(await tool($, `card ${PKG}`)).toContain(`card ready: Package ${NEXT_LABEL}.`)
        await endTurn($)
        expect((await buttons(u)).some(([k]) => k === `mm-card-sign-btn:${NEXT_LABEL}`)).toBe(true)
        // the package comes back to the first version: what stood for it was cleared, so the box waits for the thread again
        w.setPickup(PICKUP)
        w.setTree(SMS_TREE)
        await mm($, 'view')
        for (let i = 0; i < 200 && !(await buttons(u)).some(([k]) => k === `mm-card-check:${LABEL}`); i++) await new Promise(r => setTimeout(r, 2))
        expect((await buttons(u)).find(([k]) => k === `mm-card-check:${LABEL}`)?.[1]).toBe('Check this package')
        expect(await hasBox(u)).toBe(false)
        await u.unmount()
      })

      // (0.7.42, Rob 2026-11-09: "It also needs to update itself if the work in the thread changes. It seems like it stales sometimes")
      test('(0.7.42) a revision nobody pressed for: the next sync draws the newer card by itself, with no new note to the model', LONG, async ($, on) => {
        const w = world(on, own)
        await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
        await w.clock.advance(4_000)
        const u = await shown($)
        expect(await tool($, `card ${PKG}`)).toBe(READY)
        await endTurn($)
        expect(await hasBox(u)).toBe(true)
        const notes = w.appended.length
        // a revision made with no press here (a reconcile run folding new mail, a PATCH): a new hash on OW's page, and nothing
        // the feed lists for the client changes
        w.setPickup({ markdown: NEXT_PAGE, package_sha256: NEXT_SHA })
        w.setTree(JSON.parse(NEXT_TREE))
        for (let i = 0; i < 6; i++) await w.clock.advance(60_000)
        for (let i = 0; i < 200 && !(await lines(u)).join('\n').includes(NOT_CHECKED); i++) await new Promise(r => setTimeout(r, 2))
        expect((await lines(u)).join('\n')).toContain(NOT_CHECKED)
        expect((await buttons(u)).find(([k]) => k === `mm-card-check:${NEXT_LABEL}`)?.[1]).toBe('Check this package')
        expect(await hasBox(u)).toBe(false)
        // the pane followed it; the model was told nothing new
        expect(w.appended.length).toBe(notes)
        // the same version on the syncs after: nothing is drawn again
        const renders = w.renders.length
        for (let i = 0; i < 11; i++) await w.clock.advance(60_000)
        expect(w.renders.length).toBe(renders)
        await u.unmount()
      })

      // (0.7.46) a read where OW gave no usable hash left the card with no version known, and no sync ever drew it again
      test('(0.7.46) a card left with no version known: the next sync with a hash draws it again, and nothing is drawn after that', LONG, async ($, on) => {
        const w = world(on, own)
        await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
        await w.clock.advance(4_000)
        const u = await shown($)
        expect(await tool($, `card ${PKG}`)).toBe(READY)
        await endTurn($)
        expect(await hasBox(u)).toBe(true)
        w.setPickup({ ...PICKUP, package_sha256: null })
        expect(await tool($, `card ${PKG}`)).toBe(notReady('OW gave no usable hash for this package'))
        await endTurn($)
        expect((await lines(u)).join('\n')).toContain('the package is now unknown')
        expect(await hasBox(u)).toBe(false)
        const notes = w.appended.length
        // OW gives the hash again, of the very version the card holds
        w.setPickup(PICKUP)
        for (let i = 0; i < 6; i++) await w.clock.advance(60_000)
        for (let i = 0; i < 200 && (await lines(u)).join('\n').includes('the package is now unknown'); i++) await new Promise(r => setTimeout(r, 2))
        expect((await lines(u)).join('\n')).not.toContain('the package is now unknown')
        expect(await hasBox(u)).toBe(true)
        expect(w.appended.length).toBe(notes)
        // the version is known again: the syncs after draw nothing
        const renders = w.renders.length
        for (let i = 0; i < 11; i++) await w.clock.advance(60_000)
        expect(w.renders.length).toBe(renders)
        await u.unmount()
      })

      // (0.7.43, Rob 2026-11-09, the quote view: "It also needs to update itself if the work in the thread changes.") OW binds the
      // read's `quotes` into package_sha256, so a quote is followed as any revision is: nothing here looks at what changed
      test('(0.7.43) only the quote changed: OW\'s new hash, and the next sync draws the new amount by itself, its box closed until checked', LONG, async ($, on) => {
        const before = CARD_PAIRS.quotes as { page: string; tree: { package_sha256: string; label: string } }
        const after = CARD_PAIRS['quotes, revised'] as { page: string; tree: { package_sha256: string; label: string } }
        expect(after.tree.package_sha256).not.toBe(before.tree.package_sha256)
        const w = world(on, { ...own, pickup: pick(before) })
        w.setTree(before.tree)
        await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
        await w.clock.advance(4_000)
        const u = await shown($)
        const box = async (label: string) => (await buttons(u)).some(([k]) => k === `mm-card-sign-btn:${label}`)
        expect(await tool($, `card ${PKG}`)).toContain(`card ready: Package ${before.tree.label}.`)
        await endTurn($)
        expect(await box(before.tree.label)).toBe(true)
        expect((await lines(u)).join('\n')).toContain('ZZ_quote_total 10.5 h, $2,619')
        const notes = w.appended.length
        const renders = w.renders.length
        // the quote changed (a line's amount, so the total), and nothing the feed lists for the client did
        w.setPickup(pick(after))
        w.setTree(after.tree)
        for (let i = 0; i < 6; i++) await w.clock.advance(60_000)
        for (let i = 0; i < 200 && !(await lines(u)).join('\n').includes('$3,119'); i++) await new Promise(r => setTimeout(r, 2))
        const text = (await lines(u)).join('\n')
        expect(text).toContain('ZZ_quote_total 10.5 h, $3,119')
        expect(text).toContain('$2,497')
        expect(text).not.toContain('ZZ_quote_total 10.5 h, $2,619')
        expect(text).toContain(NOT_CHECKED)
        expect(w.renders.length).toBeGreaterThan(renders)
        expect(await box(before.tree.label)).toBe(false)
        expect(await box(after.tree.label)).toBe(false)
        expect((await buttons(u)).find(([k]) => k === `mm-card-check:${after.tree.label}`)?.[1]).toBe('Check this package')
        expect(w.appended.length).toBe(notes)
        // the thread checks the new version: ready for it, and its box opens
        expect(await tool($, `card ${PKG}`)).toContain(`card ready: Package ${after.tree.label}.`)
        await endTurn($)
        expect(await box(after.tree.label)).toBe(true)
        await u.unmount()
      })

      test('a page that changes with the hash the same keeps the box open', LONG, async ($, on) => {
        const w = world(on, { ...own, pickup: pick(pair) })
        w.setTree(pair.tree)
        const u = await shown($)
        expect(await tool($, `card ${PKG}`)).toContain('card ready:')
        await endTurn($)
        const box = async () => (await buttons(u)).some(([k]) => k === `mm-card-sign-btn:${pair.tree.label}`)
        expect(await box()).toBe(true)
        expect(approved.tree.package_sha256).toBe(pair.tree.package_sha256)
        w.setPickup(pick(approved))
        w.setTree(approved.tree)
        await mm($, 'view')
        for (let i = 0; i < 200 && !(await lines(u)).join('\n').includes('Cc support@letaidothehardwork.com'); i++) await new Promise(r => setTimeout(r, 2))
        expect((await lines(u)).join('\n')).toContain('Cc support@letaidothehardwork.com')
        expect(await box()).toBe(true)
        expect((await lines(u)).join('\n')).not.toContain(WAITING)
        await u.unmount()
      })
    })

    test('(0.7.36) a tag answers with what to do, and does not tell the thread to print the page', async ($, on) => {
      world(on, own)
      const u = await shown($)
      expect(await tool($, 'card 3f1c9a7e')).toBe(WHOLE_ID)
      expect(await mm($, 'card 3f1c9a7e')).toBe(WHOLE_ID)
      expect(WHOLE_ID).not.toContain('Print the whole page')
      await u.unmount()
    })

    test('(G11) under the card the banner, the asks and the queue stay in sight, and only the page folds', async ($, on) => {
      const held = { package_id: PKG, project_id: ACME, project_name: 'Acme Roofing — Pat', status: 'picked_up', covers_through: ago(3), drafts_ready: 2, drafts_unsent: 2, picked_up_by: ME, picked_up_at: ago(1), project_owner_email: ME }
      world(on, { ...own, feed: feed({ drafts: [held], threads: [declared(ACME, SELF_CLI, 1)] }) })
      const u = await shown($)
      const under = await u.find({ type: 'Markdown' })
      expect(under?.text).toContain('**You picked this up**')
      expect(under?.text).not.toContain('Every question answered?')
      await u.press({ key: `mm-card-page:${PKG}` })
      const all = await u.findAll({ type: 'Markdown' })
      expect(all.map(m => m.text)).toEqual([under?.text, PAGE])
      await u.unmount()
    })

    test('the person\'s go stays exactly their words: the line after a switch of profiles waits for their next prompt', async ($, on) => {
      const w = world(on, { ...own, store: { ...own.store, 'mm.profile': { dir: '/elsewhere', since: NOW - HOUR } } })
      await mm($, '')
      await w.clock.advance(60_000)
      await mm($, '')
      await $.prompt.submit({ text: `Send package ${LABEL}`, wait: false, origin: { kind: 'composer' } })
      expect(w.prompts.at(-1)?.text).toBe(`Send package ${LABEL}`)
    })
  })

  describe('0.7.40 the card in the thread: the row of the thread\'s own `mm card` call is the whole card, with a Changes field', () => {
    const READY = `card ready: Package ${LABEL}. The whole package is checked and drawn in this thread, under the one line you print now, and in the side pane. Do not print the page. Print one line saying the card is below, the go comes from its box, and they can say "print the page" if any of it doesn't show, ending "Package ${LABEL}.", then wait for the person.`
    const OFF_SCREEN = `card ready: Package ${LABEL}. The whole package is checked and drawn in this thread, under the one line you print now; the side pane draws it too when this thread is open on a screen. Do not print the page. Print one line saying the card is below, the go comes from its box, and they can say "print the page" if they can't see it or any of it doesn't show, ending "Package ${LABEL}.", then wait for the person.`
    /** The send gate's own two patterns (global-config/hooks/send-gate.js `CARD_READY` and `CARD_PRESS_NOTE`), copied here as it pins them. */
    const CARD_READY = /^card ready: Package ([0-9a-f]{12})\./
    const CARD_PRESS_NOTE = /^\[Massmarket bridge, no reply needed\] Card signed in the side pane: Package ([0-9a-f]{12}), page ([0-9a-f]{12})\. Nothing has been sent\.$/
    const own = { feed: feed({ threads: [declared(ACME, SELF_CLI, 1)] }), store: { 'mm.threads': { [SELF_CLI]: { app: SELF, at: NOW } } }, renderer: 'tree' as const, pickup: PICKUP }
    const shown = async ($: Engine) => {
      await mm($, '')
      const u = await mount($, 'desktop')
      await mm($, 'view')
      return u
    }
    /** The live call as the tool hook notes it: the last value written to `cardAsked`, as the engine's state takes the write. */
    const watchAsked = (on: On) => {
      let last: { packageId: string; label: string; toolUseId: string } | undefined
      on('state.set', { plugin: 'mm-bridge' }, async (_$, e, next) => {
        if (e.key === 'cardAsked') last = e.value as typeof last
        return next(e)
      })
      return () => last
    }
    /** The row of one `mm card` call, as the desktop draws it once the call has answered. */
    const row = ($: Engine, toolUseId: string, output: unknown, surface: 'desktop' | 'terminal' | 'mobile' = 'desktop') =>
      $.ui.mount({
        plugin: 'mm-bridge', surface, component: 'ToolUse', requestId: toolUseId,
        props: { tool_use_id: toolUseId, tool: 'mcp__mm-bridge__mm', input: { args: `card ${PKG}` }, isRunning: false, isErrored: false, isInterrupted: false, output } as never,
      })
    const hasBox = async (u: Drawing) => (await buttons(u)).some(([k]) => k === `mm-card-sign-btn:${LABEL}`)
    const SEALED = `Sealed and sent: your go for Package ${LABEL} is in the thread, and it is sending the package now.`
    const recorded = (w: { written: Array<{ path: string; text: string }> }) => w.written.findLast(f => f.path.endsWith('/.claude/mm-hooks/card-signed.jsonl'))
    const ROW_GONE_TEXT = 'This card is not held here right now. Open this client in the side pane, or ask your thread to show the package again.'

    // (0.7.42, Rob 2026-11-09: "If a reply package is updated by a thread after it's already been created, it should be displayed inside
    // the thread for clicking and sending, and the old one should disappear from the side panel at that time.")
    test('(0.7.42) the live row of a version since replaced, no newer row yet: it says the newer card is in the side pane; once checked, below', LONG, async ($, on) => {
      const w = world(on, own)
      const asked = watchAsked(on)
      const u = await shown($)
      const said = await tool($, `card ${PKG}`)
      expect(said).toBe(READY)
      const live = String(asked()?.toolUseId)
      w.setPickup({ markdown: NEXT_PAGE, package_sha256: NEXT_SHA })
      w.setTree(JSON.parse(NEXT_TREE))
      await mm($, 'view')
      for (let i = 0; i < 200 && !(await buttons(u)).some(([k]) => k === `mm-card-check:${NEXT_LABEL}`); i++) await new Promise(r => setTimeout(r, 2))
      const r = await row($, live, said)
      expect(await lines(r)).toEqual([`Package ${LABEL} was replaced by Package ${NEXT_LABEL}. The newer card is in the side pane, and your thread draws it here once it checks it.`])
      await r.unmount()
      // the thread checks the newer version: its own row draws that, and the old row says it is below
      expect(await tool($, `card ${PKG}`)).toContain(`card ready: Package ${NEXT_LABEL}.`)
      const old = await row($, live, said)
      expect(await lines(old)).toEqual([`Package ${LABEL} was replaced by Package ${NEXT_LABEL}. Read and sign the newer card below.`])
      await old.unmount()
      await u.unmount()
    })

    test('both ready answers start with the sentence the send gate parses, for this tag, and say the card is in the thread', async ($, on) => {
      for (const said of [READY, OFF_SCREEN]) expect(CARD_READY.exec(said)?.[1]).toBe(LABEL)
      const w = world(on, own)
      const u = await shown($)
      expect(await tool($, `card ${PKG}`)).toBe(READY)
      await u.unmount()
      w.setPlaced(false)
      expect(await tool($, `card ${PKG}`)).toBe(OFF_SCREEN)
    })

    test('the row of the live ready call draws the whole card, the pane\'s own drawing, and its box opens when the turn ends, in both', async ($, on) => {
      world(on, own)
      const asked = watchAsked(on)
      const u = await shown($)
      const said = await tool($, `card ${PKG}`)
      expect(said).toBe(READY)
      const live = asked()
      expect(live).toMatchObject({ packageId: PKG, label: LABEL })
      expect(typeof live?.toolUseId).toBe('string')
      const r = await row($, String(live?.toolUseId), said)
      const rowText = (await lines(r)).join('\n')
      expect(rowText).toContain('Hi! Is the new booking link live yet? Do Saturday slots show?')
      expect(rowText).toContain('Hi Dana, yes, the new booking link is live now: example.com/book. Saturday 9 to 1 shows on it. Book a test slot and tell us if anything looks off.')
      expect(rowText).toContain('Every question answered?')
      // the same drawing: every line of the row is a line of the pane's card
      const paneText = await lines(u)
      for (const line of await lines(r)) expect(paneText).toContain(line)
      // the box waits for the end of the turn there as here, with the same button in its place
      expect(await hasBox(r)).toBe(false)
      expect((await buttons(r)).find(([k]) => k === `mm-card-check:${LABEL}`)?.[1]).toBe('Check this package')
      await endTurn($)
      expect(await hasBox(r)).toBe(true)
      expect(await hasBox(u)).toBe(true)
      expect((await r.findAll({ type: 'Input' })).map(i => i.key)).toEqual([`mm-card-feedback:${LABEL}`])
      expect(rowText).not.toContain('card ready:')
      // a turn that starts closes both boxes again; the Changes field stays, as a submit waits until the thread is idle
      await $.turn.start({ text: 'change the second paragraph', turnId: 't2' })
      expect(await hasBox(r)).toBe(false)
      expect(await hasBox(u)).toBe(false)
      expect((await r.findAll({ type: 'Input' })).map(i => i.key)).toEqual([`mm-card-feedback:${LABEL}`])
      expect((await u.findAll({ type: 'Input' })).map(i => i.key)).toEqual([`mm-card-feedback:${LABEL}`])
      await r.unmount()
      await u.unmount()
    })

    test('a press in the row is the pane\'s press: the same record and the same note, which the send gate\'s patterns match, and Sealed in both', LONG, async ($, on) => {
      const w = world(on, own)
      const asked = watchAsked(on)
      const u = await shown($)
      const said = await tool($, `card ${PKG}`)
      const r = await row($, String(asked()?.toolUseId), said)
      await endTurn($)
      await r.press({ key: `mm-card-sign-btn:${LABEL}` })
      for (let i = 0; i < 200 && !recorded(w); i++) await new Promise(res => setTimeout(res, 2))
      const record = JSON.parse(recorded(w)?.text.trim().split('\n').at(-1) ?? '{}') as Record<string, unknown>
      expect(record).toMatchObject({ v: 1, session_id: SELF_CLI, package_id: PKG, package_sha256: SMS_TREE.package_sha256, label: LABEL })
      expect(record.page_sha256).toMatch(/^[0-9a-f]{64}$/)
      for (let i = 0; i < 200 && !w.appended.some(t => t.includes(SIGNED_START)); i++) await new Promise(res => setTimeout(res, 2))
      const notes = w.appended.filter(t => t.includes(SIGNED_START)).map(t => JSON.parse(t) as { content: Array<{ text: string }> })
      expect(notes).toHaveLength(1)
      const note = notes[0]?.content[0]?.text ?? ''
      expect(note).toBe(SIGNED(String(record.page_sha256).slice(0, 12)))
      const m = CARD_PRESS_NOTE.exec(note)
      expect(m?.[1]).toBe(LABEL)
      expect(m?.[2]).toBe(String(record.page_sha256).slice(0, 12))
      expect(w.fills).toEqual([])
      expect(w.prompts).toEqual([])
      await w.clock.advance(3_100)
      for (let i = 0; i < 200 && !w.prompts.length; i++) await new Promise(res => setTimeout(res, 2))
      expect(w.prompts).toEqual([{ text: `Send package ${LABEL}`, origin: { kind: 'plugin', name: 'mm-bridge', asUser: true } }])
      expect(w.fills).toEqual([])
      for (let i = 0; i < 200 && !(await lines(r)).join('\n').includes(SEALED); i++) await new Promise(res => setTimeout(res, 2))
      expect((await lines(r)).join('\n')).toContain(SEALED)
      expect((await lines(u)).join('\n')).toContain(SEALED)
      // a press in the pane now writes nothing more: one signature for both, one go
      await u.press({ key: `mm-card-sign-btn:${LABEL}` }).catch(() => undefined)
      await w.clock.advance(3_100)
      expect(w.appended.filter(t => t.includes(SIGNED_START))).toHaveLength(1)
      expect(w.prompts).toEqual([{ text: `Send package ${LABEL}`, origin: { kind: 'plugin', name: 'mm-bridge', asUser: true } }])
      await r.unmount()
      await u.unmount()
    })

    test('the row\'s record has the send gate\'s fields in the order the pane\'s has them, one line, mode set to 0600', LONG, async ($, on) => {
      const w = world(on, own)
      const asked = watchAsked(on)
      const u = await shown($)
      const said = await tool($, `card ${PKG}`)
      const r = await row($, String(asked()?.toolUseId), said)
      await endTurn($)
      await r.press({ key: `mm-card-sign-btn:${LABEL}` })
      for (let i = 0; i < 200 && !recorded(w); i++) await new Promise(res => setTimeout(res, 2))
      const text = recorded(w)?.text ?? ''
      expect(text.endsWith('\n')).toBe(true)
      expect(text.trim().split('\n')).toHaveLength(1)
      expect(Object.keys(JSON.parse(text.trim()) as Record<string, unknown>)).toEqual(['v', 'session_id', 'package_id', 'package_sha256', 'page_sha256', 'label', 'signer', 'at'])
      for (let i = 0; i < 200 && !w.argvs().some(a => a[0] === 'chmod'); i++) await new Promise(res => setTimeout(res, 2))
      expect(w.argvs().find(a => a[0] === 'chmod')).toEqual(['chmod', '600', '/home/someone/.claude/mm-hooks/card-signed.jsonl'])
      await r.unmount()
      await u.unmount()
    })

    test('an earlier ready of the same tag says it is shown again below; the newest draws the card', async ($, on) => {
      world(on, own)
      const asked = watchAsked(on)
      const u = await shown($)
      const first = await tool($, `card ${PKG}`)
      const firstId = String(asked()?.toolUseId)
      const second = await tool($, `card ${PKG}`)
      const secondId = String(asked()?.toolUseId)
      expect(secondId).not.toBe(firstId)
      const old = await row($, firstId, first)
      expect(await lines(old)).toEqual([`Shown again below. Package ${LABEL}.`])
      expect(await buttons(old)).toEqual([])
      const now = await row($, secondId, second)
      expect((await lines(now)).join('\n')).toContain('Hi! Is the new booking link live yet? Do Saturday slots show?')
      await old.unmount()
      await now.unmount()
      await u.unmount()
    })

    test('a ready of a tag since replaced names the newer one, and the newer call draws the newer card', LONG, async ($, on) => {
      const w = world(on, own)
      const asked = watchAsked(on)
      const u = await shown($)
      const first = await tool($, `card ${PKG}`)
      const firstId = String(asked()?.toolUseId)
      await endTurn($)
      w.setPickup({ markdown: NEXT_PAGE, package_sha256: NEXT_SHA })
      w.setTree(JSON.parse(NEXT_TREE))
      await mm($, 'view')
      for (let i = 0; i < 200 && !(await buttons(u)).some(([k]) => k === `mm-card-check:${NEXT_LABEL}`); i++) await new Promise(res => setTimeout(res, 2))
      const second = await tool($, `card ${PKG}`)
      expect(CARD_READY.exec(second)?.[1]).toBe(NEXT_LABEL)
      const old = await row($, firstId, first)
      expect(await lines(old)).toEqual([`Package ${LABEL} was replaced by Package ${NEXT_LABEL}. Read and sign the newer card below.`])
      expect(await buttons(old)).toEqual([])
      const now = await row($, String(asked()?.toolUseId), second)
      expect((await buttons(now)).some(([k]) => k === `mm-card-check:${NEXT_LABEL}`)).toBe(true)
      await endTurn($)
      expect((await buttons(now)).some(([k]) => k === `mm-card-sign-btn:${NEXT_LABEL}`)).toBe(true)
      expect((await buttons(old)).some(([k]) => k.startsWith('mm-card-sign-btn'))).toBe(false)
      await old.unmount()
      await now.unmount()
      await u.unmount()
    })

    test('a ready row for a package the bridge no longer holds says so', async ($, on) => {
      world(on, own)
      const asked = watchAsked(on)
      const u = await shown($)
      const said = await tool($, `card ${PKG}`)
      const other = 'bbbbbbbb-cccc-4ddd-8eee-ffffffffffff'
      const r = await $.ui.mount({
        plugin: 'mm-bridge', surface: 'desktop', component: 'ToolUse', requestId: 'toolu_other',
        props: { tool_use_id: 'toolu_other', tool: 'mcp__mm-bridge__mm', input: { args: `card ${other}` }, isRunning: false, isErrored: false, isInterrupted: false, output: said } as never,
      })
      // (0.7.41) the last sync lists that package nowhere: no longer waiting, never "open it again"
      expect(await lines(r)).toEqual([`Package ${LABEL} is no longer waiting: the last sync lists nothing of it for you to send.`])
      await r.unmount()
      await u.unmount()
    })

    test('a sub-agent\'s ready call is never the live one: the main thread\'s stands, and with none on record its row draws a line', LONG, async ($, on) => {
      world(on, own)
      const asked = watchAsked(on)
      const u = await shown($)
      const sub = String(((await $.tool.call({ tool: 'mcp__mm-bridge__mm', args: `card ${PKG}`, agentId: 'agent_1' } as never)) as { result?: unknown }).result ?? '')
      expect(sub).toBe(READY)
      expect(asked()).toBeUndefined()
      // (0.7.40) no live call on record: a ready row says the card is not held here, never that it is shown below
      const subRow = await row($, 'toolu_sub', sub)
      expect(await lines(subRow)).toEqual([ROW_GONE_TEXT])
      await subRow.unmount()
      const said = await tool($, `card ${PKG}`)
      const live = asked()
      expect(live?.label).toBe(LABEL)
      await $.tool.call({ tool: 'mcp__mm-bridge__mm', args: `card ${PKG}`, agentId: 'agent_1' } as never)
      expect(asked()).toEqual(live)
      const r = await row($, String(live?.toolUseId), said)
      expect((await lines(r)).join('\n')).toContain('Hi! Is the new booking link live yet? Do Saturday slots show?')
      await r.unmount()
      await u.unmount()
    })

    test('a typed /mm card is never the live one either, and not-ready answers note nothing', async ($, on) => {
      world(on, { ...own, feed: feed({ threads: [declared(ACME, 'cli-acme', 30)] }), threads: [thread('local_a', 'Roof quote', 30)], store: { 'mm.threads': PAIRS } })
      const asked = watchAsked(on)
      await mm($, '')
      const u = await mount($, 'desktop')
      await mm($, 'view')
      expect(await tool($, `card ${PKG}`)).toContain('card not ready:')
      expect(await mm($, `card ${PKG}`)).toContain('card not ready:')
      expect(asked()).toBeUndefined()
      await u.unmount()
    })

    test('on the terminal the row is the engine\'s: the card is in the pane there', async ($, on) => {
      world(on, own)
      const asked = watchAsked(on)
      // the engine's own row, beneath the plugins
      on('ui.render', { component: 'ToolUse' }, (t$, e) => (t$.ui.resolve(e) as { Text: (p: { children: string }) => unknown }).Text({ children: 'the engine\'s own row' }) as never)
      const u = await shown($)
      const said = await tool($, `card ${PKG}`)
      const r = await row($, String(asked()?.toolUseId), said, 'terminal')
      expect(await lines(r)).toEqual(['the engine\'s own row'])
      expect((await buttons(r)).some(([k]) => k.startsWith('mm-card-'))).toBe(false)
      // and the desktop's is the card
      const d = await row($, String(asked()?.toolUseId), said)
      expect((await lines(d)).join('\n')).toContain('Hi! Is the new booking link live yet? Do Saturday slots show?')
      await d.unmount()
      await r.unmount()
      await u.unmount()
    })

    test('the Changes field sends exactly the feedback prompt into the thread, writes no record and no note, and says so in the row and the pane', async ($, on) => {
      const w = world(on, own)
      const asked = watchAsked(on)
      const u = await shown($)
      const said = await tool($, `card ${PKG}`)
      const r = await row($, String(asked()?.toolUseId), said)
      await endTurn($)
      await r.input({ key: `mm-card-feedback:${LABEL}`, text: '  Make the second paragraph shorter.  ' })
      const sent = 'Sent to your thread. It is revising the package and will show the new card here.'
      for (let i = 0; i < 200 && !(await lines(r)).join('\n').includes(sent); i++) await new Promise(res => setTimeout(res, 2))
      expect(w.prompts.map(p => p.text)).toEqual([`Feedback on Package ${LABEL} from Test Signer: Make the second paragraph shorter.`])
      // the person's own words: the model reads them bare, and every hook still sees this plugin's origin
      expect(w.prompts[0]?.origin).toMatchObject({ kind: 'plugin', name: 'mm-bridge', asUser: true })
      expect((await lines(r)).join('\n')).toContain(sent)
      expect((await lines(u)).join('\n')).toContain(sent)
      expect(recorded(w)).toBeUndefined()
      expect(w.appended.filter(t => t.includes(SIGNED_START))).toEqual([])
      expect(w.fills).toEqual([])
      await w.clock.advance(3_100)
      expect(w.fills).toEqual([])
      await r.unmount()
      await u.unmount()
    })

    test('the Changes field in the pane does the same: one field, one handler', async ($, on) => {
      const w = world(on, own)
      const asked = watchAsked(on)
      const u = await shown($)
      await tool($, `card ${PKG}`)
      await endTurn($)
      expect((await u.findAll({ type: 'Input' })).map(i => i.key)).toEqual([`mm-card-feedback:${LABEL}`])
      await u.input({ key: `mm-card-feedback:${LABEL}`, text: 'Use her first name' })
      for (let i = 0; i < 200 && !w.prompts.length; i++) await new Promise(res => setTimeout(res, 2))
      expect(w.prompts.map(p => p.text)).toEqual([`Feedback on Package ${LABEL} from Test Signer: Use her first name`])
      await u.unmount()
    })

    test('empty words, and words that read like the go, send nothing; the go stays the box\'s', LONG, async ($, on) => {
      const w = world(on, own)
      const asked = watchAsked(on)
      const u = await shown($)
      const said = await tool($, `card ${PKG}`)
      const r = await row($, String(asked()?.toolUseId), said)
      await endTurn($)
      await r.input({ key: `mm-card-feedback:${LABEL}`, text: '   ' })
      for (let i = 0; i < 20; i++) await new Promise(res => setTimeout(res, 2))
      expect(w.prompts).toEqual([])
      await r.input({ key: `mm-card-feedback:${LABEL}`, text: `Send package ${LABEL}` })
      const go = 'That reads like a go. Use the box below to sign and send.'
      for (let i = 0; i < 200 && !(await lines(r)).join('\n').includes(go); i++) await new Promise(res => setTimeout(res, 2))
      expect((await lines(r)).join('\n')).toContain(go)
      expect(w.prompts).toEqual([])
      expect(w.fills).toEqual([])
      expect(recorded(w)).toBeUndefined()
      await r.unmount()
      await u.unmount()
    })

    test('a submit the engine refuses puts the same words in the prompt box and says to press Enter', LONG, async ($, on) => {
      const w = world(on, { ...own, submit: 'drop' })
      const asked = watchAsked(on)
      const u = await shown($)
      const said = await tool($, `card ${PKG}`)
      const r = await row($, String(asked()?.toolUseId), said)
      await endTurn($)
      await r.input({ key: `mm-card-feedback:${LABEL}`, text: 'tighten the subject line' })
      const filled = 'That did not reach your thread, so it is in your prompt box. Press Enter to send it.'
      for (let i = 0; i < 200 && !(await lines(r)).join('\n').includes(filled); i++) await new Promise(res => setTimeout(res, 2))
      expect(w.fills).toEqual([`Feedback on Package ${LABEL} from Test Signer: tighten the subject line`])
      expect(w.prompts).toEqual([])
      expect(recorded(w)).toBeUndefined()
      await r.unmount()
      await u.unmount()
    })

    test('the field stays on a card whose box is closed, and a submit while the thread works is taken as the person\'s words', async ($, on) => {
      const w = world(on, own)
      const asked = watchAsked(on)
      const u = await shown($)
      await $.turn.start({ text: 'pick it up', turnId: 't1' })
      const said = await tool($, `card ${PKG}`)
      const r = await row($, String(asked()?.toolUseId), said)
      expect(await hasBox(r)).toBe(false)
      expect((await lines(r)).join('\n')).toContain('This thread is still checking this package.')
      await r.input({ key: `mm-card-feedback:${LABEL}`, text: 'and add the Saturday hours' })
      for (let i = 0; i < 200 && !w.prompts.length; i++) await new Promise(res => setTimeout(res, 2))
      expect(w.prompts.map(p => p.text)).toEqual([`Feedback on Package ${LABEL} from Test Signer: and add the Saturday hours`])
      // (0.7.40) the thread was working: the card says it reads this when it finishes, and that Stop is the way to stop a send
      const busySaid = 'Your thread is busy, so it reads this when it finishes. A send already under way is not stopped by this: press Stop for that.'
      for (let i = 0; i < 200 && !(await lines(r)).join('\n').includes(busySaid); i++) await new Promise(res => setTimeout(res, 2))
      expect((await lines(r)).join('\n')).toContain(busySaid)
      expect((await lines(u)).join('\n')).toContain(busySaid)
      expect(recorded(w)).toBeUndefined()
      await r.unmount()
      await u.unmount()
    })

    /** The engine's own drawing of a component beneath the plugins, as a test stands in for it: one line naming it. */
    const engineDraws = (on: On, component: 'ToolResult' | 'ToolGroup' | 'ToolUse', seen?: Array<Record<string, unknown>>) =>
      on('ui.render', { component }, (t$, e) => {
        seen?.push(e.props as Record<string, unknown>)
        return (t$.ui.resolve(e) as { Text: (p: { children: string }) => unknown }).Text({ children: `the engine's ${component}` }) as never
      })
    const result = ($: Engine, toolUseId: string, output: unknown) =>
      $.ui.mount({ plugin: 'mm-bridge', surface: 'desktop', component: 'ToolResult', requestId: toolUseId, props: { tool_use_id: toolUseId, tool: 'mcp__mm-bridge__mm', output, isErrored: false } as never })

    test('the model\'s answer under the card is not drawn for the person, the fail-safe line is in its place; under a row the bridge left to the engine it is', async ($, on) => {
      world(on, own)
      const asked = watchAsked(on)
      engineDraws(on, 'ToolResult')
      engineDraws(on, 'ToolUse')
      const u = await shown($)
      const first = await tool($, `card ${PKG}`)
      const firstId = String(asked()?.toolUseId)
      const second = await tool($, `card ${PKG}`)
      const secondId = String(asked()?.toolUseId)
      // the card's row, then under it in place of its answer one dim line: how to get the page if any of the card does not show
      const r = await row($, secondId, second)
      const res = await result($, secondId, second)
      expect(await lines(res)).toEqual([`If any part of the card above doesn't show, say "print the page" and your thread prints the whole package as text.`])
      expect(await res.drawn()).toMatchObject({ type: 'Text' })
      expect(JSON.stringify(await res.drawn())).not.toContain('card ready')
      // an earlier ready row draws its line, and its answer is hidden, with nothing in its place
      const old = await row($, firstId, first)
      expect(await lines(old)).toEqual([`Shown again below. Package ${LABEL}.`])
      const oldRes = await result($, firstId, first)
      expect(await lines(oldRes)).toEqual([])
      // a not-ready row is the engine's, and so is its answer
      const notReady = 'card not ready: the card is still being drawn. Print the whole page.'
      const nr = await row($, 'toolu_not_ready', notReady)
      expect(await lines(nr)).toEqual(["the engine's ToolUse"])
      const nrRes = await result($, 'toolu_not_ready', notReady)
      expect(await lines(nrRes)).toEqual(["the engine's ToolResult"])
      // and a result whose row was never drawn
      const stray = await result($, 'toolu_stray', second)
      expect(await lines(stray)).toEqual(["the engine's ToolResult"])
      for (const m of [r, res, old, oldRes, nr, nrRes, stray, u]) await m.unmount()
    })

    test('a group the desktop folds is unfolded when it holds the live call, and left as it is otherwise', async ($, on) => {
      world(on, own)
      const asked = watchAsked(on)
      const seen: Array<Record<string, unknown>> = []
      engineDraws(on, 'ToolGroup', seen)
      const u = await shown($)
      const said = await tool($, `card ${PKG}`)
      const live = String(asked()?.toolUseId)
      const call = (id: string, tool = 'mcp__mm-bridge__mm') => ({ tool_use_id: id, tool, input: { args: `card ${PKG}` }, isRunning: false, isErrored: false, isInterrupted: false, output: said })
      const group = (calls: unknown[], requestId: string) =>
        $.ui.mount({ plugin: 'mm-bridge', surface: 'desktop', component: 'ToolGroup', requestId, props: { calls, isActive: false, isExpanded: false } as never })
      const holding = await group([call('toolu_read', 'Read'), call(live)], 'g1')
      expect(seen.at(-1)?.isExpanded).toBe(true)
      const other = await group([call('toolu_read', 'Read'), call('toolu_elsewhere')], 'g2')
      expect(seen.at(-1)?.isExpanded).toBe(false)
      for (const m of [holding, other, u]) await m.unmount()
    })

    test('where the pane draws no card (its client part emptied), the row draws one dim line, and a box already on screen signs nothing', async ($, on) => {
      const w = world(on, own)
      const asked = watchAsked(on)
      // the client part as `/mm link` to a client on no list leaves it: emptied, with the card still held
      let emptied = false
      on('state.get', { plugin: 'mm-bridge' }, async (_$, e, next) => {
        const got = (await next(e)) as { value: { value?: unknown } }
        if (!emptied || e.key !== 'view') return got as never
        return { value: { ...got.value, value: { text: '', heading: '' } } } as never
      })
      const notices: unknown[] = []
      on('state.set', { plugin: 'mm-bridge' }, async (_$, e, next) => {
        if (e.key === 'cardMarks') notices.push((e.value as { notice?: unknown } | null)?.notice)
        return next(e)
      })
      const u = await shown($)
      const said = await tool($, `card ${PKG}`)
      const r = await row($, String(asked()?.toolUseId), said)
      await endTurn($)
      expect(await hasBox(r)).toBe(true)
      emptied = true
      // a press on the box drawn before: no record, no note, no words, and the box says to try again
      await r.press({ key: `mm-card-sign-btn:${LABEL}` })
      await w.clock.advance(3_100)
      for (let i = 0; i < 50; i++) await new Promise(res => setTimeout(res, 1))
      expect(recorded(w)).toBeUndefined()
      expect(w.appended.filter(t => t.includes(SIGNED_START))).toEqual([])
      expect(w.fills).toEqual([])
      // refused by the pane's own test, with the box's own try-again notice, and never a check of the page begun
      expect(notices.at(-1)).toEqual({ packageId: PKG, kind: 'retry' })
      // drawn again, the row is the line, with no box to press, as the pane has no card
      await r.unmount()
      const again = await row($, String(asked()?.toolUseId), said)
      expect(await lines(again)).toEqual([ROW_GONE_TEXT])
      expect(await buttons(again)).toEqual([])
      expect((await lines(u)).join('\n')).not.toContain('Hi! Is the new booking link live yet?')
      for (const m of [again, u]) await m.unmount()
    })

    test('the field is the desktop\'s alone: the terminal\'s pane draws the card with no field, and its caption names the chat box', async ($, on) => {
      world(on, own)
      await mm($, '')
      const t = await $.ui.mount({ plugin: 'mm-bridge', surface: 'terminal', component: 'Pane', requestId: 'mm-queue', props: PANE })
      await mm($, 'view')
      await tool($, `card ${PKG}`)
      await endTurn($)
      const said = (await lines(t)).join('\n')
      expect(said).toContain('Hi! Is the new booking link live yet? Do Saturday slots show?')
      expect(await t.findAll({ type: 'Input' })).toEqual([])
      expect(said).toContain(`One press signs and sends: "Send package ${LABEL}" goes to your thread as your go, and it sends the package. Changes go in the chat box.`)
      expect(said).not.toContain('Changes box')
      await t.unmount()
    })

    test('a turn that starts while the envelope flies sends nothing and drops the signature: the box closes, says why, and comes back for a second press once the turn ends', LONG, async ($, on) => {
      const w = world(on, own)
      const asked = watchAsked(on)
      const u = await shown($)
      const said = await tool($, `card ${PKG}`)
      const r = await row($, String(asked()?.toolUseId), said)
      await endTurn($)
      await r.press({ key: `mm-card-sign-btn:${LABEL}` })
      for (let i = 0; i < 200 && !w.appended.some(t => t.includes(SIGNED_START)); i++) await new Promise(res => setTimeout(res, 2))
      expect(recorded(w)).toBeDefined()
      expect(w.appended.filter(t => t.includes(SIGNED_START))).toHaveLength(1)
      // a change sent from the card, say: the thread is at work before the words go in
      await $.turn.start({ text: 'make it shorter', turnId: 't-change' })
      await w.clock.advance(3_100)
      expect(w.fills).toEqual([])
      expect(w.prompts.filter(p => p.text.startsWith('Send package'))).toEqual([])
      const BUSY = 'Your thread started working while you signed, so nothing was sent. Sign again once it finishes.'
      for (let i = 0; i < 200 && !(await lines(r)).join('\n').includes(BUSY); i++) await new Promise(res => setTimeout(res, 2))
      expect((await lines(r)).join('\n')).toContain(BUSY)
      expect((await lines(u)).join('\n')).toContain(BUSY)
      expect((await lines(r)).join('\n')).not.toContain(SEALED)
      expect(await hasBox(r)).toBe(false)
      expect(await hasBox(u)).toBe(false)
      // the turn ends: the box is offered again for the same tag, in the row and the pane
      await endTurn($)
      expect(await hasBox(r)).toBe(true)
      expect(await hasBox(u)).toBe(true)
      // a second press: a second record line and note, then exactly the go
      await r.press({ key: `mm-card-sign-btn:${LABEL}` })
      for (let i = 0; i < 200 && w.appended.filter(t => t.includes(SIGNED_START)).length < 2; i++) await new Promise(res => setTimeout(res, 2))
      expect(w.appended.filter(t => t.includes(SIGNED_START))).toHaveLength(2)
      expect(w.written.filter(f => f.path.endsWith('/.claude/mm-hooks/card-signed.jsonl'))).toHaveLength(2)
      await w.clock.advance(3_100)
      for (let i = 0; i < 200 && !w.prompts.some(p => p.text.startsWith('Send package')); i++) await new Promise(res => setTimeout(res, 2))
      expect(w.prompts.filter(p => p.text.startsWith('Send package'))).toEqual([{ text: `Send package ${LABEL}`, origin: { kind: 'plugin', name: 'mm-bridge', asUser: true } }])
      expect(w.fills).toEqual([])
      for (let i = 0; i < 200 && !(await lines(r)).join('\n').includes(SEALED); i++) await new Promise(res => setTimeout(res, 2))
      expect((await lines(r)).join('\n')).toContain(SEALED)
      for (const m of [r, u]) await m.unmount()
    })

    test('once the row is signed there is no Changes field in the row or the pane, and nothing in its place', LONG, async ($, on) => {
      const w = world(on, own)
      const asked = watchAsked(on)
      const u = await shown($)
      const said = await tool($, `card ${PKG}`)
      const r = await row($, String(asked()?.toolUseId), said)
      await endTurn($)
      expect((await r.findAll({ type: 'Input' })).map(i => i.key)).toEqual([`mm-card-feedback:${LABEL}`])
      await r.press({ key: `mm-card-sign-btn:${LABEL}` })
      for (let i = 0; i < 200 && !w.appended.some(t => t.includes(SIGNED_START)); i++) await new Promise(res => setTimeout(res, 2))
      await w.clock.advance(3_100)
      for (let i = 0; i < 200 && !(await lines(r)).join('\n').includes(SEALED); i++) await new Promise(res => setTimeout(res, 2))
      expect(w.prompts).toEqual([{ text: `Send package ${LABEL}`, origin: { kind: 'plugin', name: 'mm-bridge', asUser: true } }])
      expect(w.fills).toEqual([])
      expect((await lines(r)).join('\n')).toContain(SEALED)
      expect(await r.findAll({ type: 'Input' })).toEqual([])
      expect(await u.findAll({ type: 'Input' })).toEqual([])
      for (const m of [r, u]) await m.unmount()
    })

    // (0.7.71, Rob 2026-11-24: approve reply packages from the phone) The mobile app draws a tree that keeps a tool row as one quiet line, and
    // as a card under the row only when the Box holding the row and the rest has a border or a background.
    describe('0.7.71 on the phone: the same card, under the row, in a bordered Box, with the same one-press go', () => {
      /** A few milliseconds of real time, for the press's record and note (they are written off the clock). */
      const pause = (ms: number) => new Promise<void>(res => void (globalThis as unknown as { setTimeout: (f: () => void, ms: number) => unknown }).setTimeout(res, ms))
      /** The engine's own row, beneath the plugins: what `next(e)` draws. */
      const engineRow = (on: On) => on('ui.render', { component: 'ToolUse' }, (t$, e) => (t$.ui.resolve(e) as { Text: (p: { children: string }) => unknown }).Text({ children: 'the engine\'s own row' }) as never)

      test('the live ready row keeps the engine\'s row and draws the whole card under it, in a Box with a border, the desktop\'s own lines', async ($, on) => {
        world(on, own)
        engineRow(on)
        const asked = watchAsked(on)
        const u = await shown($)
        const said = await tool($, `card ${PKG}`)
        const phone = await row($, String(asked()?.toolUseId), said, 'mobile')
        const card = await phone.find({ type: 'Box', key: `mm-card-phone:${PKG}` })
        expect(card?.props.borderStyle).toBe('round')
        const shown2 = await lines(phone)
        expect(shown2[0]).toBe('the engine\'s own row')
        expect(shown2.join('\n')).toContain('Hi! Is the new booking link live yet? Do Saturday slots show?')
        expect(shown2.join('\n')).toContain('Every question answered?')
        // the desktop's row draws the same card lines (it replaces the row there)
        const desk = await row($, String(asked()?.toolUseId), said)
        expect(await lines(desk)).toEqual(shown2.slice(1))
        // no Changes field on the phone, which draws none; the box waits for the turn there too
        expect(await phone.findAll({ type: 'Input' })).toEqual([])
        expect(await hasBox(phone)).toBe(false)
        await endTurn($)
        expect(await hasBox(phone)).toBe(true)
        expect(await hasBox(desk)).toBe(true)
        for (const m of [phone, desk, u]) await m.unmount()
      })

      test('a press on the phone is the desktop\'s press: the record, the note, then exactly "Send package <12>" into the thread as the person\'s go', async ($, on) => {
        const w = world(on, own)
        engineRow(on)
        const asked = watchAsked(on)
        const u = await shown($)
        const said = await tool($, `card ${PKG}`)
        const phone = await row($, String(asked()?.toolUseId), said, 'mobile')
        await endTurn($)
        await phone.press({ key: `mm-card-sign-btn:${LABEL}` })
        for (let i = 0; i < 200 && !recorded(w); i++) await pause(2)
        const record = JSON.parse(recorded(w)?.text.trim().split('\n').at(-1) ?? '{}') as Record<string, unknown>
        expect(record).toMatchObject({ v: 1, session_id: SELF_CLI, package_id: PKG, package_sha256: SMS_TREE.package_sha256, label: LABEL })
        for (let i = 0; i < 200 && !w.appended.some(t => t.includes(SIGNED_START)); i++) await pause(2)
        const note = (JSON.parse(w.appended.find(t => t.includes(SIGNED_START)) ?? '{}') as { content?: Array<{ text: string }> }).content?.[0]?.text ?? ''
        expect(CARD_PRESS_NOTE.exec(note)?.[1]).toBe(LABEL)
        expect(w.prompts).toEqual([])
        await w.clock.advance(3_100)
        for (let i = 0; i < 200 && !w.prompts.length; i++) await pause(2)
        expect(w.prompts).toEqual([{ text: `Send package ${LABEL}`, origin: { kind: 'plugin', name: 'mm-bridge', asUser: true } }])
        expect(w.fills).toEqual([])
        for (let i = 0; i < 200 && !(await lines(phone)).join('\n').includes(SEALED); i++) await pause(2)
        expect((await lines(phone)).join('\n')).toContain(SEALED)
        expect((await lines(u)).join('\n')).toContain(SEALED)
        for (const m of [phone, u]) await m.unmount()
      })

      test('while the desktop\'s reply line holds the card, the phone\'s row still draws it (the phone has no such line)', async ($, on) => {
        world(on, own)
        engineRow(on)
        const asked = watchAsked(on)
        const u = await shown($)
        const said = await tool($, `card ${PKG}`)
        const live = String(asked()?.toolUseId)
        // the desktop's reply line under the call takes the card
        const reply = await $.ui.mount({ plugin: 'mm-bridge', surface: 'desktop', component: 'AssistantMessage', requestId: 'msg_1', props: { text: `The card is below. Package ${LABEL}.`, isFirstOfReply: true } as never })
        expect((await lines(reply)).join('\n')).toContain('Hi! Is the new booking link live yet? Do Saturday slots show?')
        const desk = await row($, live, said)
        expect(await lines(desk)).toEqual([`The card for Package ${LABEL} is drawn in full below, under your thread's line.`])
        const phone = await row($, live, said, 'mobile')
        expect((await lines(phone)).join('\n')).toContain('Hi! Is the new booking link live yet? Do Saturday slots show?')
        expect((await phone.find({ type: 'Box', key: `mm-card-phone:${PKG}` }))?.props.borderStyle).toBe('round')
        for (const m of [phone, desk, reply, u]) await m.unmount()
      })

      test('a line in place of the card is the row and that line, with no border: a quiet line', async ($, on) => {
        world(on, own)
        engineRow(on)
        const asked = watchAsked(on)
        const u = await shown($)
        const first = await tool($, `card ${PKG}`)
        const firstId = String(asked()?.toolUseId)
        await tool($, `card ${PKG}`)
        const old = await row($, firstId, first, 'mobile')
        expect(await lines(old)).toEqual(['the engine\'s own row', `Shown again below. Package ${LABEL}.`])
        expect(await old.find({ type: 'Box', key: `mm-card-phone:${PKG}` })).toBeUndefined()
        const quiet = await old.find({ type: 'Box', key: `mm-card-phone-line:${PKG}` })
        expect(quiet?.props.borderStyle).toBeUndefined()
        expect(quiet?.props.backgroundColor).toBeUndefined()
        expect(await buttons(old)).toEqual([])
        for (const m of [old, u]) await m.unmount()
      })

      test('any other call on the phone is the engine\'s row, untouched', async ($, on) => {
        world(on, own)
        engineRow(on)
        const r = await $.ui.mount({
          plugin: 'mm-bridge', surface: 'mobile', component: 'ToolUse', requestId: 'toolu_x',
          props: { tool_use_id: 'toolu_x', tool: 'mcp__mm-bridge__mm', input: { args: 'status' }, isRunning: false, isErrored: false, isInterrupted: false, output: 'member: x' } as never,
        })
        expect(await lines(r)).toEqual(['the engine\'s own row'])
        await r.unmount()
      })
    })
  })
})

// ======================================================================== 0.7.34

// (0.7.34, Rob 2026-11-07) "I still think that's the wrong architecture. I think in the side panel there should be a dropdown
// that reveals something that looks just like what we added to the bottom of the daily team photo."
describe('0.7.34: Team now, Needs you now that folds, the pin marks and the no-thread card', () => {
  const MIN = 60_000
  const iso = (ms: number) => new Date(ms).toISOString()
  const asif = (over: Record<string, unknown> = {}) => ({
    name: 'Asif', me: false, bridge_version: '0.7.34', bridge_seen_at: iso(NOW - MIN),
    report: { reported_at: iso(NOW - 4 * MIN), items: [{ project_id: ACME, client: 'Acme Roofing', kind: 'ready', tone: 'yellow', due_at: iso(NOW + 3 * HOUR), pinned: true, why_not: null }], extra: [] },
    running: [{ session_ref: 'r1', client: 'Acme Roofing', project_id: ACME, working: true, auto: false, since: iso(NOW - 25 * MIN), since_capped: false, last_at: iso(NOW - MIN), task: 'reply drafts', title: null }],
    assigned: [],
    ...over,
  })
  const read = (...people: unknown[]) => ({ status: 200, body: { ok: true, at: iso(NOW), role: 'founder', partial: [], people } })
  const teamFetches = (w: { fetched: string[] }) => w.fetched.filter(u => u.endsWith('/api/ext/team-now')).length
  const TOGGLE = 'mm-teamnow-toggle'
  const label = async (ui: Drawing, key: string): Promise<string | undefined> => (await buttons(ui)).find(b => b[0] === key)?.[1]

  describe('Team now', () => {
    test('closed, its one line carries the counts; pressed, it opens on what the photo shows, read at once; pressed again, it closes', async ($, on) => {
      const w = world(on, { feed: feed(), teamNow: () => read(asif()) })
      await tickOnce($, w)
      const ui = await pane($)
      expect(await label(ui, TOGGLE)).toBe('Team now · 1 working  ▸')
      expect((await lines(ui)).some(l => l.startsWith('Asif'))).toBe(false)
      const before = teamFetches(w)
      await ui.press({ key: TOGGLE })
      expect(teamFetches(w)).toBe(before + 1)
      expect(await label(ui, TOGGLE)).toBe('Team now · 1 working  ▾')
      const open = await lines(ui)
      expect(open.some(l => l.startsWith('Asif · 1 pinned') || /^Asif · .*1 pinned/.test(l))).toBe(true)
      expect(open).toContain('  ▶ Acme Roofing · 25m · reply drafts')
      expect(open.some(l => l.startsWith('  ● Acme Roofing · reply ready'))).toBe(true)
      await ui.press({ key: TOGGLE })
      expect((await lines(ui)).some(l => l.startsWith('Asif'))).toBe(false)
      await ui.unmount()
    })

    test('it stays as the person left it, in every thread on this computer', async ($, on) => {
      const w = world(on, { feed: feed(), teamNow: () => read(asif()), store: { 'mm.panel': { teamNow: true, needs: false } } })
      await tickOnce($, w)
      const ui = await pane($)
      expect(await label(ui, TOGGLE)).toBe('Team now · 1 working  ▾')
      expect((await lines(ui)).some(l => l.startsWith('Asif'))).toBe(true)
      // (0.7.77, Rob 2026-11-25: "Need you: still needs to be collapsible") folded as the person left it, as until 0.7.72
      expect(await label(ui, 'mm-needs-toggle')).toBe('Needs you (3)  ▸')
      await ui.unmount()
    })

    test('the read: every minute while it is open, every 5 minutes while it is closed, and the tick of a thread that does not poll asks nothing', LONG, async ($, on) => {
      const w = world(on, { feed: feed(), teamNow: () => read(asif()), store: { 'mm.panel': { teamNow: true } } })
      await tickOnce($, w)
      const open = teamFetches(w)
      expect(open).toBeGreaterThan(0)
      await w.clock.advance(MIN)
      expect(teamFetches(w)).toBe(open + 1)
      w.stored['mm.panel'] = { teamNow: false }
      const closed = teamFetches(w)
      for (let i = 0; i < 4; i++) await w.clock.advance(MIN)
      expect(teamFetches(w)).toBe(closed)
      await w.clock.advance(MIN)
      expect(teamFetches(w)).toBe(closed + 1)
    })

    test('an OW without the route: it says so, and is not asked again for a day; a read that fails keeps the last one', LONG, async ($, on) => {
      let answer: { status: number; body?: unknown } | 'network' = { status: 404 }
      const w = world(on, { feed: feed(), teamNow: () => answer, store: { 'mm.panel': { teamNow: true } } })
      await tickOnce($, w)
      const ui = await pane($)
      expect(await lines(ui)).toContain('Team now is not available yet.')
      const asked = teamFetches(w)
      await w.clock.advance(5 * MIN)
      expect(teamFetches(w)).toBe(asked)
      // opened by a press, it asks all the same
      answer = read(asif())
      await ui.press({ key: TOGGLE })
      await ui.press({ key: TOGGLE })
      expect((await lines(ui)).some(l => l.startsWith('Asif'))).toBe(true)
      answer = 'network'
      await w.clock.advance(MIN)
      expect((await lines(ui)).some(l => l.startsWith('Asif'))).toBe(true)
      await ui.unmount()
    })

    test('a task assigned to a teammate shows as new, and moving to another shows who it came from', async ($, on) => {
      const task = { ticket_ref: 't1', ticket_id: null, client: 'Acme Roofing', project_id: ACME, title: 'Fix the form', at: iso(NOW - 2 * MIN) }
      let team = read(asif({ assigned: [task], running: [] }), { ...asif({ name: 'Nayan', running: [], report: null }) })
      const w = world(on, { feed: feed(), teamNow: () => team, store: { 'mm.panel': { teamNow: true } } })
      await tickOnce($, w)
      const ui = await pane($)
      expect(await lines(ui)).toContain('  → New: Acme Roofing · Fix the form · 2m ago')
      team = read(asif({ assigned: [], running: [] }), asif({ name: 'Nayan', running: [], report: null, assigned: [{ ...task, at: iso(NOW + MIN) }] }))
      await w.clock.advance(MIN)
      const moved = await lines(ui)
      expect(moved.some(l => l.startsWith('  → From Asif: Acme Roofing'))).toBe(true)
      // and it keeps saying so on the next read, while the task is on the list
      await w.clock.advance(MIN)
      expect((await lines(ui)).some(l => l.startsWith('  → From Asif: Acme Roofing'))).toBe(true)
      await ui.unmount()
    })

    test('/mm team says it in text, and sends nothing', async ($, on) => {
      const w = world(on, { feed: feed(), teamNow: () => read(asif()) })
      await tickOnce($, w)
      const text = await mm($, 'team')
      expect(text).toContain('Team now')
      expect(text).toContain('▶ Acme Roofing · 25m · reply drafts')
      expect(sends(w)).toEqual([])
    })
  })

  describe('Needs you now', () => {
    test('it folds, and the rows go with it; the groups under it stay ((0.7.77) the You section folds as it did)', async ($, on) => {
      const w = world(on, { feed: feed(), threads: [] })
      await tickOnce($, w)
      const ui = await pane($)
      expect(await label(ui, 'mm-needs-toggle')).toBe('Needs you (3)  ▾')
      expect((await lines(ui)).some(l => /^\d+\. Cedar Dental: /.test(l))).toBe(true)
      await ui.press({ key: 'mm-needs-toggle' })
      expect(await label(ui, 'mm-needs-toggle')).toBe('Needs you (3)  ▸')
      expect((await lines(ui)).some(l => /^\d+\. Cedar Dental: /.test(l))).toBe(false)
      await ui.press({ key: 'mm-needs-toggle' })
      expect((await lines(ui)).some(l => /^\d+\. Cedar Dental: /.test(l))).toBe(true)
      await ui.unmount()
    })

    test('beside it: how many threads are not started and one button, from one client up', async ($, on) => {
      const w = world(on, { tools: 'start', feed: cedarAlone(), threads: [] })
      await tickOnce($, w)
      const ui = await pane($)
      expect(await lines(ui)).toContain('1 thread not started')
      expect((await buttons(ui)).filter(b => b[0] === 'mm-start-all')).toEqual([['mm-start-all', 'Start missing threads']])
      await ui.unmount()
    })

    test('three missing: the count says so, and still the one button', async ($, on) => {
      const w = world(on, { tools: 'start', feed: feed(), threads: [] })
      await tickOnce($, w)
      const ui = await pane($)
      expect(await lines(ui)).toContain('3 threads not started')
      expect((await buttons(ui)).filter(b => b[0] === 'mm-start-all')).toEqual([['mm-start-all', 'Start missing threads']])
      await ui.unmount()
    })

    test('with none missing, the row holds the heading alone', async ($, on) => {
      const w = world(on, { tools: 'start', feed: feed({ drafts: [], mail: [] }), threads: [thread('local_c', 'Cedar', 5)], store: { 'mm.links': { [CEDAR]: 'local_c' } } })
      await tickOnce($, w)
      const ui = await pane($)
      expect((await lines(ui)).some(l => l.endsWith('not started'))).toBe(false)
      expect((await buttons(ui)).filter(b => b[0] === 'mm-start-all')).toEqual([])
      await ui.unmount()
    })

    test('the marks: ● green on a row whose thread is pinned, ○ amber on one that should be and is not; only a thread that exists says why', async ($, on) => {
      const w = world(on, { feed: feed(), threads: [thread('local_a', 'Roof quote', 30), thread('local_b', 'Bolt', 30)], store: { 'mm.links': { [ACME]: 'local_a', [BOLT]: 'local_b' } } })
      await tickOnce($, w)
      const ui = await pane($)
      const texts = await ui.findAll({ type: 'Text' })
      const marks = texts.filter(t => t.text === '●' || t.text === '○')
      expect(marks.length).toBe(3)
      expect(marks.filter(t => t.text === '●').every(t => t.props.color === 'success')).toBe(true)
      expect(marks.filter(t => t.text === '○').every(t => t.props.color === 'warning')).toBe(true)
      // Cedar has no thread: its row says so, and no second line says it again
      expect(await lines(ui)).not.toContain('not pinned: no thread')
      await ui.unmount()
    })
  })

  describe('the no-thread card (Rob: "still should have started a chip for them"; "Once they had reply packages ready")', () => {
        /** A package ready for a client far outside the pin's window: never pinned, as Neil Winterton, Thornton Credit Therapy and Serenova were on 11-07. */
    const farPackage = () => feed({ mail: [], tickets: {}, drafts: [{ package_id: PKG, project_id: ACME, project_name: 'Acme Roofing — Pat', status: 'prepared', covers_through: ago(3), due_at: new Date(NOW + 60 * HOUR).toISOString(), drafts_ready: 2, project_owner_email: ME }] })

    test('a client due now with no thread: a proposal card, no folder, never a start', async ($, on) => {
      const w = world(on, { tools: 'start', feed: cedarAlone(), threads: [] })
      await tickOnce($, w)
      await w.clock.advance(60_000)
      const cards = sessionCalls(w)
      expect(cards.length).toBe(1)
      expect(cards[0]?.args).toMatchObject({ initiation: 'own_initiative', context: 'fresh', title: expect.stringContaining('Cedar Dental') })
      expect(String(cards[0]?.args.prompt)).toStartWith(`[mm-link ${CEDAR}]`)
      expect(String(cards[0]?.args.background).length).toBeGreaterThanOrEqual(80)
      expect(cards[0]?.args.cwd).toBeUndefined()
      // and no second one on the next ticks
      for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
      expect(sessionCalls(w).length).toBe(1)
    })

    test('a client never pinned whose reply package is ready gets its card however far off the reply is due; it is still not pinned', async ($, on) => {
      const w = world(on, { tools: 'start', feed: farPackage(), threads: [] })
      await tickOnce($, w)
      await w.clock.advance(60_000)
      expect(sessionCalls(w).map(c => String(c.args.prompt))).toEqual([expect.stringContaining(`[mm-link ${ACME}]`)])
    })

    test('a client whose mail has no package yet: no card for 2 hours from the message, so its thread opens with the reply ready; then its card', LONG, async ($, on) => {
      const message = { message_id_key: 'bolt-1', received_at: new Date(NOW - 30 * 60_000).toISOString(), reply_due_at: new Date(NOW + 20 * HOUR).toISOString(), sender: 'client@example.com', subject: 'Question', snippet: 'hello', project_id: BOLT, project_name: 'Bolt Staffing (Sam)', reply_status: 'unanswered', project_owner_email: ME }
      const w = world(on, { tools: 'start', feed: feed({ drafts: [], tickets: {}, mail: [message] }), threads: [] })
      await tickOnce($, w)
      for (let i = 0; i < 60; i++) await w.clock.advance(60_000)
      expect(starts(w)).toEqual([])
      for (let i = 0; i < 40; i++) await w.clock.advance(60_000)
      expect(sessionCalls(w).map(c => String(c.args.prompt))).toEqual([expect.stringContaining(`[mm-link ${BOLT}]`)])
    })

    test('a thread outside the client folder holds none: a card opens where the thread that holds it runs', async ($, on) => {
      on('session.root', () => ({ value: '/somewhere/worktree' }))
      const w = world(on, { tools: 'start', feed: cedarAlone(), threads: [], store: { 'mm.folder': { dir: '/Users/someone/Clients' } } })
      await tickOnce($, w)
      for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
      expect(starts(w)).toEqual([])
    })

    test('the thread that holds it withdraws the card once the client has a thread', async ($, on) => {
      const w = world(on, { tools: 'start', feed: cedarAlone(), threads: [] })
      await tickOnce($, w)
      await w.clock.advance(60_000)
      expect(sessionCalls(w).length).toBe(1)
      const [chip] = w.stored['mm.chips'] as Array<{ taskId: string }>
      w.stored['mm.links'] = { [CEDAR]: 'local_new' }
      await w.clock.advance(15_000)
      expect(w.calls.filter(c => c.tool === 'dismiss_task').map(c => c.args.task_id)).toEqual([chip?.taskId])
      for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
      expect(sessionCalls(w).length).toBe(1)
    })
  })

  describe('H9 (Rob: "this is only impacting what\'s pinning for S9. What\'s pinning for me is correct right now")', () => {
    const H9 = 'has9@massmarket.ai'
    const teammateLate = { ticket_id: 't9', project_id: CEDAR, project_name: 'Cedar Dental', title: 'Build', due_at: new Date(NOW - 3 * HOUR).toISOString(), due_source: 'commitment', assignee_email: 'asif@example.com' }

    test('a teammate\'s late ticket lists nothing for him, and the pin 0.7.33 put on its thread comes off', async ($, on) => {
      const w = world(on, {
        feed: { member: H9, role: 'pm', drafts: [], mail: [], tickets: { overdue: [teammateLate] }, threads: [] } as Feed,
        threads: [thread('local_c', '🔴 Cedar Dental · check on Asif · task 3h late', 5, { pinned: true })],
        store: { 'mm.links': { [CEDAR]: 'local_c' }, 'mm.pins': { local_c: { projectId: CEDAR, client: 'Cedar Dental', byUs: true } } },
      })
      await tickOnce($, w)
      const ui = await pane($)
      expect((await lines(ui)).some(l => l.includes('Cedar Dental'))).toBe(false)
      await ui.unmount()
      expect(w.threads.get('local_c')?.pinned).toBe(false)
    })

    test('his own work pins him as it pins anyone', LONG, async ($, on) => {
      const mine = { ...teammateLate, assignee_email: H9 }
      const w = world(on, { feed: { member: H9, role: 'pm', drafts: [], mail: [], tickets: { overdue: [mine] }, threads: [] } as Feed, threads: [thread('local_c', 'Cedar', 5)], store: { 'mm.links': { [CEDAR]: 'local_c' } } })
      await tickOnce($, w)
      const ui = await pane($)
      // (0.7.73) his You row
      expect((await lines(ui)).some(l => /^\d+\. Cedar Dental: /.test(l))).toBe(true)
      await ui.unmount()
    })
  })
})

describe('0.7.35 (measured 11-07: 73 of 97 pin records were threads of the profile Rob left on 11-05, and NovaProjectY, due Monday, read neither away nor missing)', () => {
  const recOf = (w: { stored: Record<string, unknown> }, pid: string) => (w.stored['mm.last'] as { recs: Record<string, Record<string, unknown>> }).recs[pid]
  /** Forty-five pin records of threads in profile A: they spend the sync's record files before Cedar's link is reached. */
  const farPins = Object.fromEntries(Array.from({ length: 45 }, (_, n) => [`local_p${n}`, ourPin(`${String(n).padStart(8, '0')}-0000-4000-8000-0000000007a1`, `Client ${n}`)]))
  const farFiles = Object.assign({}, ...Array.from({ length: 45 }, (_, n) => profileRec(PROFILE_A, `local_p${n}`))) as Record<string, { text: string; mtimeMs: number }>
  /** Cedar, due now, linked to its thread in profile A; this thread in profile B. */
  const inB = (on: On, f: Feed, store: Record<string, unknown> = {}, files: Record<string, { text: string; mtimeMs: number }> = {}) =>
    world(on, {
      tools: 'start',
      feed: f,
      threads: [thread('local_other', 'Unrelated notes', 100)],
      files: { ...profileRec(PROFILE_B, SELF), ...profileRec(PROFILE_A, 'local_far'), ...files },
      store: { 'mm.profile': { dir: PROFILE_B, since: NOW - DAYS, from: PROFILE_A }, 'mm.switchPins': { since: NOW - DAYS, at: NOW - DAYS }, 'mm.links': { [CEDAR]: 'local_far' }, 'mm.titles': { local_far: 'Cedar build' }, ...store },
    })

  test('the sync\'s record files spent on other threads: the client still reads as away, is counted as missing, keeps its link, and the app is not asked about it', async ($, on) => {
    const w = inB(on, cedarAlone(), { 'mm.pins': farPins }, farFiles)
    await mm($, '')
    expect(recOf(w, CEDAR)).toMatchObject({ state: 'start', away: true })
    expect((w.stored['mm.last'] as { rowPins: Record<string, unknown> }).rowPins[CEDAR]).toEqual({ pinned: false, why: 'no_thread' })
    expect(w.calls.filter(c => c.tool === 'get_session' && c.args.session_id === 'local_far')).toEqual([])
    expect((w.stored['mm.links'] as Record<string, string>)[CEDAR]).toBe('local_far')
    expect((await kickoffsOf($)).map(k => k.arguments.prompt)).toEqual([expect.stringContaining(`[mm-link ${CEDAR}]`)])
    const ui = await pane($)
    expect(await lines(ui)).toContain('1 thread not started')
    expect((await buttons(ui)).filter(b => b[0] === 'mm-start-all').map(b => b[1])).toEqual(['Start missing threads'])
    await ui.unmount()
  })

  test('a client that pins, its thread in the other profile: its card, carrying which thread that was, no folder, and never a start', async ($, on) => {
    const w = inB(on, cedarAlone())
    await tickOnce($, w)
    await w.clock.advance(60_000)
    const cards = sessionCalls(w)
    expect(cards.length).toBe(1)
    expect(cards[0]?.args).toMatchObject({ initiation: 'own_initiative', context: 'fresh', title: expect.stringContaining('Cedar Dental') })
    expect(String(cards[0]?.args.prompt)).toStartWith(`[mm-link ${CEDAR}]`)
    expect(String(cards[0]?.args.prompt)).toContain('This client\'s last thread is in another Claude profile: thread local_far ("Cedar build")')
    expect(cards[0]?.args.cwd).toBeUndefined()
    for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
    expect(sessionCalls(w).length).toBe(1)
  })

  test('a client that does not pin, its thread in the other profile: its row keeps its Start and no card comes, ready package or not (0.7.13)', async ($, on) => {
    const far = feed({ mail: [], tickets: {}, drafts: [{ package_id: PKG, project_id: CEDAR, project_name: 'Cedar Dental', status: 'prepared', covers_through: ago(3), due_at: new Date(NOW + 60 * HOUR).toISOString(), drafts_ready: 2, project_owner_email: ME }] })
    const w = inB(on, far)
    await tickOnce($, w)
    for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
    expect(recOf(w, CEDAR)).toMatchObject({ state: 'start', away: true })
    expect(sessionCalls(w)).toEqual([])
  })

  test('the card is withdrawn once the client has its own thread here', LONG, async ($, on) => {
    const w = inB(on, cedarAlone())
    await tickOnce($, w)
    await w.clock.advance(60_000)
    expect(sessionCalls(w).length).toBe(1)
    const [chip] = w.stored['mm.chips'] as Array<{ taskId: string }>
    w.threads.set('local_here', thread('local_here', 'Cedar, new', 1))
    w.stored['mm.links'] = { [CEDAR]: 'local_here' }
    for (let i = 0; i < 6; i++) await w.clock.advance(60_000)
    expect(w.calls.filter(c => c.tool === 'dismiss_task').map(c => c.args.task_id)).toEqual([chip?.taskId])
    expect(sessionCalls(w).length).toBe(1)
  })
})

describe('0.7.38 (Rob 2026-11-07: "Any Reply package should appear above the team member tracking. And if one arrives, the side panel should scroll up to the top to see it automatically")', () => {
  const keysOf = async (ui: Parameters<typeof buttons>[0]) => (await buttons(ui)).map(b => b[0])

  test('in a client\'s thread: its reply package first, then Needs you now and its rows, then Team now', LONG, async ($, on) => {
    const w = world(on, { store: { 'mm.links': { [ACME]: SELF } } })
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    for (let i = 0; i < 6; i++) await w.clock.advance(60_000)
    const ui = await pane($)
    expect((await lines(ui)).slice(0, 3)).toEqual(['This thread: Acme Roofing', CARD_NOT_DRAWN, 'Needs you (3)'])
    const keys = await keysOf(ui)
    expect(keys.indexOf('mm-teamnow-toggle')).toBeGreaterThan(keys.indexOf(`drafts:${BOLT}`))
    expect(keys.indexOf('mm-teamnow-toggle')).toBeGreaterThan(keys.indexOf('mm-needs-toggle'))
    await ui.unmount()
  })

  test('a package that arrives is one the last list did not have; never on a thread\'s first list; a teammate\'s or one in prep is none', () => {
    const ready = (packageId: string, over: Record<string, unknown> = {}) => ({ kind: 'ready' as const, packageId, theirs: undefined, ...over })
    expect(readyPackages([ready('b'), ready('a'), ready('a'), { kind: 'ok', packageId: 'c', theirs: undefined }])).toEqual(['a', 'b', 'c'])
    expect(readyPackages([ready('a', { theirs: true }), { kind: 'reply', packageId: 'd', theirs: undefined }, ready('')])).toEqual([])
    expect(packageArrived(null, ['a'])).toBe(false)
    expect(packageArrived([], ['a'])).toBe(true)
    expect(packageArrived(['a'], ['a'])).toBe(false)
    expect(packageArrived(['a', 'b'], ['a'])).toBe(false)
    expect(packageArrived(['a'], ['a', 'b'])).toBe(true)
  })

  test('a sync whose list brings a package does not fail where the surface has no window to move', async ($, on) => {
    const w = world(on, { feed: feed({ drafts: [] }) })
    await tickOnce($, w)
    const ui = await pane($)
    w.setFeed(feed())
    await mm($, '')
    expect((await lines(ui))).toContain('Needs you (3)')
    await ui.unmount()
  })
})

// ======================================================================== 0.7.41: a sent package leaves the pane, and the chat says one waits
// Rob, 2026-11-09, in a client's thread: "I sent the reply package, but it's still showing up in my side panel like I didn't send
// it... Probably should also make it disappear from the side panel once it's sent, whether you send it in the side panel or from
// the chat." And: "it's important that the chat tells them a reply package is waiting in the side panel when there is one."
describe('(0.7.41) a sent package leaves the side pane, and the chat says while one waits', () => {
  const WAITING = 'A reply package for Acme Roofing is waiting in the side pane. Open it there to read and sign it.'
  const NOTICE = JSON.stringify({ type: 'system', content: [{ type: 'text', text: WAITING }] })
  const partText = async ($: Engine) => {
    const view = await $.ui.mount({ plugin: 'mm-bridge', surface: 'desktop', component: 'Pane', requestId: 'mm-view', props: { ...PANE, title: 'Acme Roofing' } })
    const text = (await view.find({ type: 'Markdown' }))?.text ?? ''
    await view.unmount()
    return text
  }
  const bandTexts = async ($: Engine) => {
    const band = await bandOf($)
    const out = { texts: await lines(band), buttons: await buttons(band) }
    await band.unmount()
    return out
  }
  const bash = ($: Engine, command: string) => $.tool.call({ tool: 'Bash', command } as never) as Promise<{ result?: unknown; deny?: string; isError?: boolean }>
  const SEND = `cd /Users/me/Projects/massmarket-ops-control-tower && python3 skills/client-reply-prep/scripts/send_package.py --package ${PKG} --package-sha256 ${'f'.repeat(64)} 2>&1 | tail -20`

  test('a package waiting in this thread\'s pane: one line in the chat that the model never reads, and the band says it while it waits (0.7.49: once the person closed the pane)', LONG, async ($, on) => {
    const w = world(on, { store: { 'mm.links': { [ACME]: SELF } } })
    const person = personClose(on, ACME)
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    // the note to the model, as before, and the notice for the person: a system row, which never reaches the model
    expect(w.appended.length).toBe(1)
    expect(w.appended[0]).toContain('[Massmarket bridge, no reply needed] Acme Roofing Pat: ')
    expect(w.notices).toEqual([NOTICE])
    expect(w.stored['mm.told']).toEqual({ [SELF]: PKG })
    // (0.7.49) the pane opened by itself: the band does not say it
    expect((await bandTexts($)).texts).not.toContain(WAITING)
    // the person closes the pane: from the next sync, the band's waiting line first, with its own button where Drafts was
    person.close()
    await w.clock.advance(60_000)
    const band = await bandTexts($)
    expect(band.texts[0]).toBe(WAITING)
    expect(band.buttons).toEqual([['mm-open-waiting', 'Open the side pane'], ['mm-clear-pin', 'Clear this pin'], ['mm-start-missing', 'Start missing threads (2)']])
    const b = await bandOf($)
    const opened = w.opened.length
    await b.press({ key: 'mm-open-waiting' })
    expect(w.opened.length).toBe(opened + 1)
    expect(w.opened.at(-1)).toEqual({ id: 'mm-queue', title: 'Acme Roofing' })
    await b.unmount()
    // later syncs of the same package say nothing more in the chat
    for (let i = 0; i < 12; i++) await w.clock.advance(60_000)
    expect(w.notices).toEqual([NOTICE])
  })

  test('the package sent from the chat: the next sync takes its page, its card and the band\'s line away (until 0.7.41 they stayed)', LONG, async ($, on) => {
    const w = world(on, { store: { 'mm.links': { [ACME]: SELF } } })
    const person = personClose(on, ACME)
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    expect(await partText($)).toBe('## Acme Roofing\n\n1. What the client sent')
    // (0.7.49) the band says the package waits where the person closed the pane
    person.close()
    await w.clock.advance(60_000)
    expect((await bandTexts($)).texts[0]).toBe(WAITING)
    expect(w.stored['mm.noted']).toMatchObject({ [SELF]: `pkg:${PKG}:${ago(3)}` })
    // OW records the package sent: the feed lists it no more
    w.setFeed(feed({ drafts: [] }))
    for (let i = 0; i < 6; i++) await w.clock.advance(60_000)
    expect(await partText($)).toBe('')
    const ui = await pane($)
    expect(await lines(ui)).not.toContain('This thread: Acme Roofing')
    await ui.unmount()
    const band = await bandTexts($)
    expect(band.texts).not.toContain(WAITING)
    expect(band.buttons.map(x => x[0])).not.toContain('mm-open-waiting')
    // the note to the model comes again only if the client is listed again
    expect((w.stored['mm.noted'] as Record<string, string>)[SELF]).toBeUndefined()
    // and a second sync with nothing listed writes nothing more
    const appended = w.appended.length
    for (let i = 0; i < 6; i++) await w.clock.advance(60_000)
    expect(w.appended.length).toBe(appended)
    expect(w.notices).toEqual([NOTICE])
  })

  test('a run of send_package.py in the thread reads the feed again a second later, as the reply-draft routes do', async ($, on) => {
    const w = world(on, { store: { 'mm.links': { [ACME]: SELF } } })
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(4_000)
    const before = closeouts(w)
    w.setFeed(feed({ drafts: [] }))
    await bash($, SEND)
    expect(w.shell).toEqual([SEND])
    await w.clock.advance(1_000)
    expect(closeouts(w)).toBe(before + 1)
    expect(await partText($)).toBe('')
    // a dry run sends nothing and reads nothing again
    await bash($, `${SEND} --dry-run`)
    await w.clock.advance(1_000)
    expect(closeouts(w)).toBe(before + 1)
  })

  test('⛔ a thread that linked itself gets no line in the chat, as it gets no note', async ($, on) => {
    const w = world(on, { feed: feed({ threads: [declared(ACME, SELF_CLI, 1)] }), self: thread(SELF, 'My roof thread', 1), store: { 'mm.threads': { [SELF_CLI]: { app: SELF, at: NOW } } } })
    await mm($, '')
    expect(w.stored['mm.links']).toEqual({ [ACME]: SELF })
    for (let i = 0; i < 6; i++) await w.clock.advance(60_000)
    expect(w.appended).toEqual([])
    expect(w.notices).toEqual([])
  })
})

// ======================================================================== 0.7.44 (Rob, 2026-11-10)

describe('0.7.44 (Rob, 11-10: "we always want it to be parent threads"): client threads are top-level threads; switch pins follow his own', () => {
  /** A thread another thread started, as the app answers it: its parent named (by id and on the list) and not moved to top level. */
  const child = (sid: string, title: string, hoursAgo: number, parent = 'local_par', over: Record<string, unknown> = {}) =>
    ({ ...thread(sid, title, hoursAgo), parentSessionId: parent, startedBy: parent, detached: false, ...over }) as Thread
  /** The housekeeping notes the bridge sent, as (thread, words). */
  const notes = (w: { acted: () => Call[] }) => sends(w).filter(c => c.args.message === DETACH_SELF_NOTE).map(c => String(c.args.session_id))
  const logOf = (w: { written: Array<{ path: string; text: string }> }) => w.written.filter(f => f.path.endsWith('bridge-notices.log')).map(f => f.text).join('')
  /** The prompt a new thread opens with: its marker first, then the top-level step once, as its second paragraph. */
  const expectStepped = (prompt: unknown, name: string) => {
    const text = String(prompt)
    expect(/^\[mm-link [0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\] /.test(text), name).toBe(true)
    expect(text.split('\n\n')[1], name).toBe(TOP_LEVEL_STEP)
    expect(text.split(TOP_LEVEL_STEP).length - 1, name).toBe(1)
  }
  /** What the app's session tools get from a started thread: the background, then its task. */
  const opened = (args: { prompt: string; background: string }) => `Background (from the session that started this one):\n${args.background}\n\nTask:\n${args.prompt}`
  /** The item the feed gives for a client now: what its signature is made from. */
  const sigOf = (f: Feed, pid: string): string => {
    const it = buildLists(f, NOW).queue.find(i => i.projectId === pid)
    if (!it) throw new Error(`no item for ${pid}`)
    return signatureOf(it)
  }
  const boltOnly = () => feed({ drafts: [], tickets: {} })
  const acmeOnly = () => feed({ mail: [], tickets: {}, threads: [] })

  // ---------------------------------------------------------------- 1. every new client thread detaches itself

  test('kickoffs, a chip and a Start card: every new thread\'s prompt opens with its marker, then the step once, as its second paragraph', async ($, on) => {
    world(on, { tools: 'start' })
    await mm($, '')
    const kicks = await kickoffsOf($)
    expect(kicks.length).toBe(3)
    for (const k of kicks) expectStepped(k.arguments.prompt, `kickoffs ${k.client}`)
  })

  test('a chip (spawn_task) carries the step as its second paragraph', async ($, on) => {
    const w = world(on)
    await mm($, 'start Acme Roofing')
    expect(w.minted().length).toBe(1)
    expectStepped(w.minted()[0]?.args.prompt, 'chip')
    expect(w.minted()[0]?.args.prompt).toBe(stepped(ACME_KICKOFF))
  })

  test('a Start card (start_session own_initiative) carries the step as its second paragraph', async ($, on) => {
    const w = world(on, { tools: 'start', feed: cedarAlone() })
    await tickOnce($, w)
    for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
    expect(proposals(w).length).toBe(1)
    expectStepped(proposals(w)[0]?.args.prompt, 'card')
    expect(proposals(w)[0]?.args.prompt).toBe(stepped(CEDAR_KICKOFF))
  })

  // ⛔ (0.7.44) Adding the step moves no signature: every record is made from the kickoff without it, as in 0.7.43, so no
  // thread on any computer is updated again by this release. CEDAR_KICKOFF is the literal 0.7.43 sent and recorded.
  test('⛔ signatures do not move: a kickoff\'s record, a chip\'s, and what the new thread then has are the kickoff\'s, as in 0.7.43; the step is in none of them', async ($, on) => {
    const w = world(on, { tools: 'start' })
    await mm($, '')
    const k = (await kickoffsOf($, 'cedar'))[0]?.arguments as { prompt: string; background: string }
    const handed = (w.stored['mm.kickoffs'] as Array<{ projectId: string; signature: string; prompt: string }>).find(r => r.projectId === CEDAR)
    expect(handed).toMatchObject({ signature: `${CEDAR_KICKOFF}\n\n`, prompt: stepped(CEDAR_KICKOFF) })
    expect(handed?.signature).toBe(sigOf(feed(), CEDAR))
    expect(handed?.signature).not.toContain(TOP_LEVEL_STEP)
    // the thread the model starts opens with that prompt: it is linked by it, and has what the kickoff carried
    await $.prompt.submit({ text: opened(k), wait: false, origin: { kind: 'sdk' } } as never)
    expect(w.stored['mm.links']).toMatchObject({ [CEDAR]: SELF })
    expect((w.stored['mm.sent'] as Record<string, { sid: string; sig: string }>)[CEDAR]).toMatchObject({ sid: SELF, sig: `${CEDAR_KICKOFF}\n\n` })
  })

  test('⛔ a thread that opens with a stepped kickoff no record here names (another computer handed it out): the same link and the same signature as the plain kickoff', async ($, on) => {
    const w = world(on)
    await mm($, '')
    await $.prompt.submit({ text: stepped(ACME_KICKOFF), wait: false, origin: { kind: 'composer' } })
    expect(w.stored['mm.links']).toEqual({ [ACME]: SELF })
    const sent = (w.stored['mm.sent'] as Record<string, { sid: string; sig: string }>)[ACME]
    expect(sent?.sid).toBe(SELF)
    expect(sent?.sig).toBe(sigOf(feed(), ACME))
    expect(sent?.sig).toBe(`${inOldWords(ACME_KICKOFF)}\n${ago(3)}\n`)
  })

  // ---------------------------------------------------------------- 2. an update into a child carries the step

  /** Bolt's thread, linked; asked to detach an hour ago, so the housekeeping note leaves it be and the update alone is seen. */
  const boltThread = (on: On, t: Thread, more: Record<string, unknown> = {}) =>
    world(on, { feed: boltOnly(), threads: [t], store: { 'mm.links': { [BOLT]: 'local_b' }, 'mm.detachAsked': { local_b: NOW - HOUR } }, ...more })
  const boltUpdate = BOLT_AUTO_UPDATE('local_b').args.message
  const runToUpdate = async ($: Engine, w: { clock: { advance: (ms: number) => Promise<void> } }) => {
    await tickOnce($, w)
    for (let i = 0; i < 11; i++) await w.clock.advance(60_000)
    await w.clock.advance(3_000)
  }

  test('an update by itself into a thread the app shows as a child (a parent, detached false): the step is its second paragraph; what the thread has is the item\'s signature, as for any thread; the ask is on record', LONG, async ($, on) => {
    const w = boltThread(on, child('local_b', 'Staffing plan', 20))
    await runToUpdate($, w)
    expect(sends(w).map(c => [c.args.session_id, c.args.message])).toEqual([['local_b', steppedUpdate(boltUpdate)]])
    expect(String(sends(w)[0]?.args.message).startsWith(`[mm-link ${BOLT}] `)).toBe(true)
    expect(String(sends(w)[0]?.args.message).split('\n\n')[1]).toBe(TOP_LEVEL_STEP)
    expect((w.stored['mm.sent'] as Record<string, { sid: string; sig: string }>)[BOLT]).toMatchObject({ sid: 'local_b', sig: sigOf(boltOnly(), BOLT) })
    expect((w.stored['mm.detachAsked'] as Record<string, number>).local_b).toBeGreaterThan(NOW)
    // and no housekeeping note beside it
    expect(notes(w)).toEqual([])
  })

  for (const [what, t] of [
    ['detached (moved to top level)', child('local_b', 'Staffing plan', 20, 'local_par', { detached: true })],
    ['no parent', thread('local_b', 'Staffing plan', 20)],
  ] as Array<[string, Thread]>) {
    test(`an update by itself into a thread with ${what}: no step; the same signature on record`, LONG, async ($, on) => {
      const w = boltThread(on, t)
      await runToUpdate($, w)
      expect(sends(w).map(c => [c.args.session_id, c.args.message])).toEqual([['local_b', boltUpdate]])
      expect((w.stored['mm.sent'] as Record<string, { sid: string; sig: string }>)[BOLT]).toMatchObject({ sid: 'local_b', sig: sigOf(boltOnly(), BOLT) })
      expect((w.stored['mm.detachAsked'] as Record<string, number>).local_b).toBe(NOW - HOUR)
    })
  }

  const acmeUpdate = `New since this thread last worked on this client: drafts ready.\n${ACME_KICKOFF}`
  const pressWorld = (on: On, t: Thread, more: Record<string, unknown> = {}) =>
    world(on, { feed: acmeOnly(), threads: [t], store: { 'mm.links': { [ACME]: 'local_a' } }, ...more })

  test('the person\'s Update into a child: the step after its first paragraph; what the thread has is the item\'s signature; the ask is on record', async ($, on) => {
    const w = pressWorld(on, child('local_a', 'Roof quote', 30))
    expect(await mm($, 'update acme roofing')).toBe(`Sent to Acme Roofing's thread: open "${ACME_SHOWN}" under Pinned.`)
    expect(sends(w).map(c => [c.args.session_id, c.args.message])).toEqual([['local_a', steppedUpdate(acmeUpdate)]])
    expect(String(sends(w)[0]?.args.message).split('\n\n')).toEqual([acmeUpdate, TOP_LEVEL_STEP])
    expect((w.stored['mm.sent'] as Record<string, { sid: string; sig: string }>)[ACME]).toMatchObject({ sid: 'local_a', sig: sigOf(acmeOnly(), ACME) })
    expect((w.stored['mm.detachAsked'] as Record<string, number>).local_a).toBe(NOW)
  })

  for (const [what, t, more] of [
    ['detached', child('local_a', 'Roof quote', 30, 'local_par', { detached: true }), {}],
    ['with no parent', thread('local_a', 'Roof quote', 30), {}],
    ['the app not answering for it by id', child('local_a', 'Roof quote', 30), { lookupFails: 'internal error' }],
  ] as Array<[string, Thread, Record<string, unknown>]>) {
    test(`the person's Update into a thread ${what}: no step, the same signature`, async ($, on) => {
      const w = pressWorld(on, t, more)
      await mm($, 'update acme roofing')
      expect(sends(w).map(c => [c.args.session_id, c.args.message])).toEqual([['local_a', acmeUpdate]])
      expect((w.stored['mm.sent'] as Record<string, { sid: string; sig: string }>)[ACME]).toMatchObject({ sid: 'local_a', sig: sigOf(acmeOnly(), ACME) })
      expect(w.stored['mm.detachAsked']).toBeUndefined()
    })
  }

  // ---------------------------------------------------------------- 6. a client thread the bridge links or pins is made top level

  test('(6) a child client thread the sync pins gets the note once: through the app\'s send, logged; a second and third sync send nothing; nothing else changes', LONG, async ($, on) => {
    const w = world(on, { feed: boltOnly(), threads: [child('local_b', 'Staffing plan', 20)], store: { 'mm.links': { [BOLT]: 'local_b' } } })
    await tickOnce($, w)
    expect(w.threads.get('local_b')?.pinned).toBe(true)
    expect(notes(w)).toEqual(['local_b'])
    expect(sends(w)).toHaveLength(1)
    expect((w.stored['mm.detachAsked'] as Record<string, number>).local_b).toBeGreaterThanOrEqual(NOW)
    expect(logOf(w)).toContain('top level: asked local_b (Bolt Staffing) to detach itself (pinned)')
    // ⛔ nothing else of the thread's: its link, pin, name and what it has stay as the sync left them
    expect(w.stored['mm.links']).toEqual({ [BOLT]: 'local_b' })
    expect(w.stored['mm.sent'] ?? {}).toEqual({})
    expect(threadWrites(w).filter(x => !x.startsWith('send_message'))).toEqual([`set_session_title | local_b | ${BOLT_TITLE}`, 'set_pinned | local_b | true'])
    for (let i = 0; i < 2; i++) await w.clock.advance(6 * 60_000)
    expect(notes(w)).toEqual(['local_b'])
  })

  test('(6) a thread at top level gets nothing: detached, or with no parent', LONG, async ($, on) => {
    const w = world(on, {
      feed: feed({ tickets: {} }),
      threads: [child('local_b', 'Staffing plan', 20, 'local_par', { detached: true }), thread('local_a', 'Roof quote', 30)],
      store: { 'mm.links': { [BOLT]: 'local_b', [ACME]: 'local_a' } },
    })
    await tickOnce($, w)
    for (let i = 0; i < 2; i++) await w.clock.advance(6 * 60_000)
    expect(notes(w)).toEqual([])
    expect(w.stored['mm.detachAsked']).toBeUndefined()
  })

  test('(6) no answer from the app for the thread by id: nothing is sent and nothing is on record', LONG, async ($, on) => {
    const w = world(on, { feed: boltOnly(), threads: [child('local_b', 'Staffing plan', 20)], store: { 'mm.links': { [BOLT]: 'local_b' } }, lookupFails: 'internal error' })
    await tickOnce($, w)
    await w.clock.advance(6 * 60_000)
    expect(notes(w)).toEqual([])
    expect(w.stored['mm.detachAsked']).toBeUndefined()
  })

  /** Acme's thread already has what waits for it: no update goes by itself, so a note is the only message it can get. */
  const acmeHas = () => ({ [ACME]: { sid: 'local_a', sig: sigOf(acmeOnly(), ACME), at: NOW - HOUR } })

  test('(6) a thread in use now (active in the last 10 minutes) waits; it gets the note once it is quiet', LONG, async ($, on) => {
    const w = world(on, { feed: acmeOnly(), threads: [child('local_a', 'Roof quote', 0)], store: { 'mm.links': { [ACME]: 'local_a' }, 'mm.sent': acmeHas() } })
    await tickOnce($, w)
    expect(notes(w)).toEqual([])
    for (let i = 0; i < 3; i++) await w.clock.advance(6 * 60_000)
    expect(notes(w)).toEqual(['local_a'])
  })

  test('(6) an update by itself in flight for the client carries the step: no note beside it, then or after', LONG, async ($, on) => {
    // used half a minute ago: the note waits for it to be quiet; by then the update by itself (10 minutes after the mail was
    // first seen) is claimed, and it carries the step
    const w = world(on, { feed: boltOnly(), threads: [child('local_b', 'Staffing plan', 0.01)], store: { 'mm.links': { [BOLT]: 'local_b' } } })
    await tickOnce($, w)
    for (let i = 0; i < 25; i++) await w.clock.advance(60_000)
    await w.clock.advance(3_000)
    expect(sends(w).map(c => [c.args.session_id, c.args.message])).toEqual([['local_b', steppedUpdate(boltUpdate)]])
    expect(notes(w)).toEqual([])
  })

  test('(6) an update claimed by another thread for the client: no note while the claim holds', LONG, async ($, on) => {
    const w = world(on, {
      feed: acmeOnly(),
      threads: [child('local_a', 'Roof quote', 30)],
      store: { 'mm.links': { [ACME]: 'local_a' }, 'mm.sent': acmeHas(), 'mm.updating': { [`${ACME}\n0badc0de`]: { owner: 'local_elsewhere', until: NOW + 7 * 60_000, from: NOW } } },
    })
    await tickOnce($, w)
    expect(notes(w)).toEqual([])
    for (let i = 0; i < 2; i++) await w.clock.advance(6 * 60_000)
    expect(notes(w)).toEqual(['local_a'])
  })

  test('(6) at most 3 notes a sync: five child client threads, three now and two at the next sync', LONG, async ($, on) => {
    const pidOf = (i: number) => `44444444-4444-4444-8444-${String(i).padStart(12, '0')}`
    const w = world(on, {
      feed: feed({ drafts: [], tickets: {}, mail: Array.from({ length: 5 }, (_, i) => mailFor(pidOf(i), `Client ${i}`, 1 + i)) }),
      threads: Array.from({ length: 5 }, (_, i) => child(`local_k${i}`, `Client ${i} work`, 20)),
      store: { 'mm.links': Object.fromEntries(Array.from({ length: 5 }, (_, i) => [pidOf(i), `local_k${i}`])) },
    })
    await tickOnce($, w)
    expect(notes(w)).toHaveLength(3)
    await w.clock.advance(6 * 60_000)
    expect(new Set(notes(w))).toEqual(new Set(Array.from({ length: 5 }, (_, i) => `local_k${i}`)))
    expect(notes(w)).toHaveLength(5)
  })

  test('(6) asked again only after 7 days, and only while the app still shows it a child', LONG, async ($, on) => {
    const w = world(on, { feed: acmeOnly(), threads: [child('local_a', 'Roof quote', 30)], store: { 'mm.links': { [ACME]: 'local_a' }, 'mm.detachAsked': { local_a: NOW - 6 * DAYS } } })
    await tickOnce($, w)
    expect(notes(w)).toEqual([])
    w.stored['mm.detachAsked'] = { local_a: NOW - 7 * DAYS }
    await w.clock.advance(6 * 60_000)
    expect(notes(w)).toEqual(['local_a'])
  })

  test('(6) ⛔ the note in the thread it reaches: an app message (peer), so no link, no record of what it has, and not the person\'s first prompt after a switch', async ($, on) => {
    const w = world(on, { tools: 'start', feed: acmeOnly(), store: { 'mm.profile': { dir: '/x/a', since: NOW - DAYS, from: '/x/b' } } })
    await mm($, '')
    const links = JSON.stringify(w.stored['mm.links'] ?? {})
    await $.prompt.submit({ text: DETACH_SELF_NOTE, wait: false, origin: { kind: 'peer' } } as never)
    expect(w.prompts.at(-1)?.text).toBe(DETACH_SELF_NOTE)
    expect(JSON.stringify(w.stored['mm.links'] ?? {})).toBe(links)
    expect(w.stored['mm.sent']).toBeUndefined()
    // the person's own first prompt still carries the switch routine's line: the note did not count as theirs
    await $.prompt.submit({ text: 'morning', wait: false, origin: { kind: 'composer' } })
    expect(w.prompts.at(-1)?.text).toContain('"Automatic switch routine"')
  })

  // ---------------------------------------------------------------- 7. children under a pinned client thread

  test('(7) under a pinned client thread: another client\'s work, internal work and finished work leave it; its own client\'s and unfinished work stay; never an archived or running one', LONG, async ($, on) => {
    const P = 'local_b'
    const kid = (sid: string, hoursAgo = 20, over: Record<string, unknown> = {}) => child(sid, `${sid} work`, hoursAgo, P, over)
    const w = world(on, {
      feed: feed({ tickets: {} }),
      threads: [
        thread(P, 'Staffing plan', 20),
        kid('local_k1'), // linked to Acme: another client's thread (and a child itself)
        kid('local_k2'), // on Acme by its work (mm.current)
        kid('local_k3'), // on the internal-ops project
        kid('local_k4'), // on Bolt, P's own client
        kid('local_k5'), // no link, no project, finished
        kid('local_k6'), // no link, no project, not finished
        kid('local_k7', 20, { isArchived: true }), // on Acme, but archived
        kid('local_k8', 0), // on Acme, but in use now
      ],
      files: {
        ...profileRec(PROFILE_B, SELF),
        ...profileRec(PROFILE_B, 'local_k5', { postTurnSummary: { status_category: 'completed', status_detail: 'Merged the fix; nothing waiting on you.' } }),
        ...profileRec(PROFILE_B, 'local_k6', { postTurnSummary: { status_category: 'blocked', status_detail: 'Waiting on the client.' } }),
      },
      store: {
        'mm.links': { [BOLT]: P, [ACME]: 'local_k1' },
        'mm.current': {
          local_k2: { pid: ACME, how: 'skill', at: NOW - HOUR },
          local_k3: { pid: INTERNAL, how: 'skill', at: NOW - HOUR },
          local_k4: { pid: BOLT, how: 'skill', at: NOW - HOUR },
          local_k7: { pid: ACME, how: 'skill', at: NOW - HOUR },
          local_k8: { pid: ACME, how: 'skill', at: NOW - HOUR },
        },
      },
    })
    await tickOnce($, w)
    expect(w.threads.get(P)?.pinned).toBe(true)
    expect(notes(w)).toHaveLength(3)
    await w.clock.advance(6 * 60_000)
    expect(new Set(notes(w))).toEqual(new Set(['local_k1', 'local_k2', 'local_k3', 'local_k5']))
    expect(notes(w)).toHaveLength(4)
    const log = logOf(w)
    expect(log).toContain(`top level: asked local_k2 to leave pinned ${P} (Bolt Staffing): on another client's project`)
    expect(log).toContain(`top level: asked local_k3 to leave pinned ${P} (Bolt Staffing): on the internal-ops project`)
    expect(log).toContain(`top level: asked local_k5 to leave pinned ${P} (Bolt Staffing): finished`)
    // the thread linked to Acme is a client thread the bridge links: asked as one (item 6), once
    expect(log).toMatch(/top level: asked local_k1 \(Acme Roofing\) to detach itself \((pinned|linked)\)/)
    // ⛔ the pinned thread itself is at top level: nothing for it
    expect(notes(w)).not.toContain(P)
  })

  test('(7) children of a thread that is not pinned stay where they are', LONG, async ($, on) => {
    const w = world(on, {
      feed: feed({ drafts: [], mail: [], tickets: {} }),
      threads: [thread('local_b', 'Staffing plan', 20), child('local_k2', 'Acme work', 20, 'local_b')],
      store: { 'mm.links': { [BOLT]: 'local_b' }, 'mm.current': { local_k2: { pid: ACME, how: 'skill', at: NOW - HOUR } } },
    })
    await tickOnce($, w)
    await w.clock.advance(6 * 60_000)
    expect(w.threads.get('local_b')?.pinned).toBe(false)
    expect(notes(w)).toEqual([])
  })

  // ---------------------------------------------------------------- 3. pins after a switch

  describe('3. a switch: his own pin stays where he pinned the client\'s thread in the profile he left and did not finish it', () => {
    const SINCE = NOW - 10 * 60_000
    const switched = { dir: PROFILE_B, since: SINCE, from: PROFILE_A }
    /** The founder's feed: Bolt listed by an undated ticket alone (no clock), Cedar's task due in 5 hours (a clock). */
    const boltAndCedar = (): Feed => {
      const base = feed()
      const cedar = { ticket_id: 't1', project_id: CEDAR, project_name: 'Cedar Dental', title: 'Send the intake form', due_at: new Date(NOW + 5 * HOUR).toISOString(), due_source: 'commitment', assignee_email: ME }
      return { ...base, role: 'founder', mail: [], drafts: [], threads: [], tickets: { due_today: [cedar], undated: [{ ticket_id: 'tb', project_id: BOLT, project_name: 'Bolt Staffing (Sam)', title: 'Undated 1', due_at: null, due_source: null, assignee_email: ME }] } } as Feed
    }
    const hisPin = (projectId: string, client: string) => ({ projectId, client, byUs: false })
    /** The client's thread in A, as its record there says: pinned by him, and unfinished unless said otherwise. */
    const inA = (sid: string, over: Record<string, unknown> = {}) => profileRec(PROFILE_A, sid, { isStarred: true, postTurnSummary: { status_category: 'blocked', status_detail: 'Waiting on the client.' }, ...over })
    const inBNow = (on: On, threads: Thread[], store: Record<string, unknown>, files: Record<string, { text: string; mtimeMs: number }> = {}) =>
      world(on, {
        feed: boltAndCedar(),
        threads: [thread('local_other', 'Unrelated notes', 100), ...threads],
        files: { ...profileRec(PROFILE_B, SELF), ...files },
        store: { 'mm.profile': switched, ...store },
      })
    const pinsOf = (w: { stored: Record<string, unknown> }) => (w.stored['mm.pins'] ?? {}) as Record<string, Record<string, unknown>>
    const CARRIED = 'profile switch: Bolt Staffing (22222222-2222-2222-2222-222222222222) stays pinned: you pinned its thread local_ab in the profile you left and it is not finished'

    test('(a) a client with a clock: its thread stays pinned, the bridge\'s (unchanged)', async ($, on) => {
      const w = inBNow(on, [thread('local_c', 'Cedar work', 1, { pinned: true })], { 'mm.links': { [CEDAR]: 'local_c' }, 'mm.pins': { local_c: hisPin(CEDAR, 'Cedar Dental') } })
      await mm($, '')
      expect(w.threads.get('local_c')?.pinned).toBe(true)
      expect(pinsOf(w).local_c).toEqual({ projectId: CEDAR, client: 'Cedar Dental', byUs: true })
    })

    for (const [how, store] of [
      ['its link there (mm.profileLinks)', { 'mm.profileLinks': { [PROFILE_A]: { [BOLT]: 'local_ab' } } }],
      ['the pin record that names the client', { 'mm.pins': { local_ab: hisPin(BOLT, 'Bolt Staffing') } }],
    ] as Array<[string, Record<string, unknown>]>) {
      test(`(b) no clock, his thread in A (found by ${how}) pinned by him and unfinished: it stays pinned here, his record says so, his unpin goes, and it is logged`, async ($, on) => {
        const pins = { local_c1: hisPin(BOLT, 'Bolt Staffing'), ...((store['mm.pins'] as object) ?? {}) }
        const w = inBNow(on, [thread('local_c1', 'Bolt work', 1)], { ...store, 'mm.links': { [BOLT]: 'local_c1' }, 'mm.pins': pins, 'mm.unpinned': { local_c1: { at: NOW - 2 * HOUR, mail: 0, pkg: 0, task: 0 } } }, inA('local_ab'))
        await mm($, '')
        expect(w.threads.get('local_c1')?.pinned).toBe(true)
        expect(pinsOf(w).local_c1).toEqual({ projectId: BOLT, client: 'Bolt Staffing', byUs: false, carried: 'local_ab', at: NOW })
        expect((w.stored['mm.unpinned'] ?? {}) as Record<string, unknown>).toEqual({})
        expect(logOf(w)).toContain(CARRIED)
        // and on the syncs after: still his, still pinned
        for (let i = 0; i < 2; i++) {
          await w.clock.advance(6 * 60_000)
          await mm($, '')
        }
        expect(w.threads.get('local_c1')?.pinned).toBe(true)
        expect(pinsOf(w).local_c1).toMatchObject({ byUs: false, carried: 'local_ab' })
      })
    }

    test('(b) the same, his thread here already pinned: it stays so, with no call to the app', async ($, on) => {
      const w = inBNow(on, [thread('local_c1', 'Bolt work', 1, { pinned: true })], { 'mm.links': { [BOLT]: 'local_c1' }, 'mm.pins': { local_c1: hisPin(BOLT, 'Bolt Staffing') }, 'mm.profileLinks': { [PROFILE_A]: { [BOLT]: 'local_ab' } } }, inA('local_ab'))
      await mm($, '')
      expect(w.threads.get('local_c1')?.pinned).toBe(true)
      expect(w.writes().filter(c => c.startsWith('set_pinned | local_c1'))).toEqual([])
      expect(pinsOf(w).local_c1).toMatchObject({ byUs: false, carried: 'local_ab' })
    })

    for (const [what, store, files] of [
      ['(c) his old pin there was the bridge\'s', { 'mm.pins': { local_c1: hisPin(BOLT, 'Bolt Staffing'), local_ab: ourPin(BOLT, 'Bolt Staffing') } }, inA('local_ab')],
      ['(d) his thread there is finished', { 'mm.profileLinks': { [PROFILE_A]: { [BOLT]: 'local_ab' } } }, inA('local_ab', { postTurnSummary: { status_category: 'completed', status_detail: 'Sent the reply.' } })],
      ['(d) his thread there was not pinned by him', { 'mm.profileLinks': { [PROFILE_A]: { [BOLT]: 'local_ab' } } }, inA('local_ab', { isStarred: false })],
      ['(e) no thread of the client in the profile left', {}, {}],
    ] as Array<[string, Record<string, unknown>, Record<string, { text: string; mtimeMs: number }>]>) {
      test(`${what}: as before, the pin is the bridge's and comes off (no clock)`, async ($, on) => {
        const pins = { local_c1: hisPin(BOLT, 'Bolt Staffing'), ...((store['mm.pins'] as object) ?? {}) }
        const w = inBNow(on, [thread('local_c1', 'Bolt work', 1, { pinned: true })], { ...store, 'mm.links': { [BOLT]: 'local_c1' }, 'mm.pins': pins }, files)
        await mm($, '')
        expect(w.threads.get('local_c1')?.pinned).toBe(false)
        expect(pinsOf(w).local_c1?.carried).toBeUndefined()
        expect(logOf(w)).not.toContain('stays pinned')
      })
    }

    test('(f) his thread there cannot be read: as before (the pin comes off), and the log says it could not read it', async ($, on) => {
      const w = inBNow(on, [thread('local_c1', 'Bolt work', 1, { pinned: true })], { 'mm.links': { [BOLT]: 'local_c1' }, 'mm.pins': { local_c1: hisPin(BOLT, 'Bolt Staffing') }, 'mm.profileLinks': { [PROFILE_A]: { [BOLT]: 'local_gone' } } })
      await mm($, '')
      expect(w.threads.get('local_c1')?.pinned).toBe(false)
      expect(pinsOf(w).local_c1?.carried).toBeUndefined()
      expect(logOf(w)).toContain('profile switch: Bolt Staffing (22222222-2222-2222-2222-222222222222) could not read')
    })
  })

  // ---------------------------------------------------------------- 4. the switch line on the FIRST prompt after a switch

  describe('4. the switch line rides on the first prompt the person types in another account, and once a switch', () => {
    const ACCT_A = 'aaaaaaaa-1111-4111-8111-111111111111'
    const ORG_A = 'aaaaaaaa-2222-4222-8222-222222222222'
    const ACCT_B = 'bbbbbbbb-1111-4111-8111-111111111111'
    const ORG_B = 'bbbbbbbb-2222-4222-8222-222222222222'
    const KEY_A = `${ACCT_A}/${ORG_A}`
    const KEY_B = `${ACCT_B}/${ORG_B}`
    const envOf = (account?: string, org?: string): Record<string, string> => ({
      CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', HOME: '/home/someone',
      ...(account ? { CLAUDE_CODE_ACCOUNT_UUID: account } : {}),
      ...(org ? { CLAUDE_CODE_ORGANIZATION_UUID: org } : {}),
    })
    const routineLines = (w: { prompts: Array<{ text: string }> }) => w.prompts.filter(p => p.text.includes('"Automatic switch routine"'))
    /** In profile B; the sync last ran in A (or, with `profile` null, nothing on record). */
    const inBEnv = (on: On, env: Record<string, string>, store: Record<string, unknown> = {}, tools: 'start' | 'spawn' = 'start') =>
      world(on, {
        tools, env,
        feed: acmeOnly(),
        threads: [thread('local_other', 'Unrelated notes', 100)],
        files: profileRec(PROFILE_B, SELF),
        store: { 'mm.profile': { dir: PROFILE_A, since: NOW - DAYS }, ...store },
      })
    const say = async ($: Engine, text: string) => $.prompt.submit({ text, wait: false, origin: { kind: 'composer' } })
    /** (0.7.178) The sync has the switch on record. On a slow computer `tickOnce` could end before it did, and the prompt then had no switch to tell (CI, 2026-12-27). */
    const recorded = async (w: ReturnType<typeof inBEnv>) => {
      const from = () => (w.stored['mm.profile'] as { from?: unknown } | undefined)?.from
      for (let i = 0; i < 20 && from() === undefined; i++) await w.clock.advance(500)
      expect(from()).toBe(PROFILE_A)
    }

    test('the account changed: the FIRST prompt carries the routine\'s line at once (before any sync here), with --at its own time; the sync\'s record of the same switch after it brings no second line', async ($, on) => {
      const w = inBEnv(on, envOf(ACCT_B, ORG_B), { 'mm.account': { key: KEY_A, since: NOW - DAYS } })
      await say($, 'morning')
      expect(routineLines(w)).toHaveLength(1)
      expect(w.prompts[0]?.text.startsWith('morning\n\n[mm-bridge] You switched Claude profiles')).toBe(true)
      expect(w.prompts[0]?.text).toContain(`"Automatic switch routine" with --at ${NOW}.`)
      expect(w.stored['mm.account']).toEqual({ key: KEY_B, since: NOW, from: KEY_A })
      // the sync runs here: it records the switch into B
      await tickOnce($, w)
      expect(w.stored['mm.profile']).toMatchObject({ dir: PROFILE_B, from: PROFILE_A })
      await say($, 'and this')
      await w.clock.advance(60_000)
      await say($, 'and that')
      expect(routineLines(w)).toHaveLength(1)
      expect(w.prompts.map(p => p.text.split('\n\n')[0])).toEqual(['morning', 'and this', 'and that'])
      expect(starts(w)).toEqual([])
      // ⛔ the ids are kept in mm.account alone: nothing written or logged carries them
      expect(JSON.stringify(w.written)).not.toContain(ACCT_B)
      expect(JSON.stringify(w.written)).not.toContain(ORG_A)
    })

    test('the sync recorded the switch first, then the account is seen on the first prompt: one line, once', async ($, on) => {
      const w = inBEnv(on, envOf(ACCT_B, ORG_B), { 'mm.account': { key: KEY_A, since: NOW - DAYS } })
      await tickOnce($, w)
      await recorded(w)
      await say($, 'morning')
      await say($, 'again')
      expect(routineLines(w)).toHaveLength(1)
      expect(routineLines(w)[0]?.text.startsWith('morning')).toBe(true)
    })

    test('no account in the environment: today\'s behavior (no line before the sync records the switch; then one), and nothing written to mm.account', async ($, on) => {
      const w = inBEnv(on, envOf(), { 'mm.account': { key: KEY_A, since: NOW - DAYS } })
      await say($, 'morning')
      expect(routineLines(w)).toHaveLength(0)
      await tickOnce($, w)
      await recorded(w)
      await say($, 'next')
      await say($, 'again')
      expect(routineLines(w).map(p => p.text.split('\n\n')[0])).toEqual(['next'])
      expect(w.stored['mm.account']).toEqual({ key: KEY_A, since: NOW - DAYS })
    })

    test('one of the two ids missing: no account detection', async ($, on) => {
      const w = inBEnv(on, envOf(ACCT_B), { 'mm.account': { key: KEY_A, since: NOW - DAYS } })
      await say($, 'morning')
      expect(routineLines(w)).toHaveLength(0)
      expect(w.stored['mm.account']).toEqual({ key: KEY_A, since: NOW - DAYS })
    })

    test('the same account as on record, and no switch recorded: no line', async ($, on) => {
      const w = inBEnv(on, envOf(ACCT_B, ORG_B), { 'mm.account': { key: KEY_B, since: NOW - DAYS }, 'mm.profile': { dir: PROFILE_B, since: NOW - DAYS } })
      await say($, 'morning')
      await tickOnce($, w)
      await say($, 'again')
      expect(routineLines(w)).toHaveLength(0)
      expect(w.stored['mm.account']).toEqual({ key: KEY_B, since: NOW - DAYS })
    })

    // (A world's environment is fixed for its test: the way back to A starts from the store as the way to B left it.)
    test('A to B, then B to A: one line for each switch', async ($, on) => {
      const w = inBEnv(on, envOf(ACCT_B, ORG_B), { 'mm.account': { key: KEY_A, since: NOW - DAYS }, 'mm.profile': { dir: PROFILE_B, since: NOW - DAYS } })
      await say($, 'in B')
      await say($, 'still B')
      expect(routineLines(w).map(p => p.text.split('\n\n')[0])).toEqual(['in B'])
      // what the way back starts from
      expect(w.stored['mm.account']).toEqual({ key: KEY_B, since: NOW, from: KEY_A })
      expect(w.stored['mm.awayTold']).toEqual({ since: NOW - DAYS, keys: [], at: NOW, routine: true, account: NOW })
    })

    test('B to A, the store as A to B left it an hour before: the line again, once, with its own time', async ($, on) => {
      const w = inBEnv(on, envOf(ACCT_A, ORG_A), {
        'mm.account': { key: KEY_B, since: NOW - HOUR, from: KEY_A },
        'mm.awayTold': { since: NOW - DAYS, keys: [], at: NOW - HOUR, routine: true, account: NOW - HOUR },
        'mm.profile': { dir: PROFILE_B, since: NOW - DAYS },
      })
      await say($, 'in A')
      await say($, 'still A')
      expect(routineLines(w).map(p => p.text.split('\n\n')[0])).toEqual(['in A'])
      expect(routineLines(w)[0]?.text).toContain(`--at ${NOW}.`)
      expect(w.stored['mm.account']).toEqual({ key: KEY_A, since: NOW, from: KEY_B })
    })

    test('first run after the upgrade: no mm.account yet and a switch on record: today\'s line, once; the account is written with no switch', async ($, on) => {
      const w = inBEnv(on, envOf(ACCT_B, ORG_B))
      await tickOnce($, w)
      await recorded(w)
      const since = (w.stored['mm.profile'] as { since: number }).since
      await say($, 'morning')
      await say($, 'again')
      expect(routineLines(w)).toHaveLength(1)
      expect(routineLines(w)[0]?.text).toContain(`--at ${since}.`)
      expect(w.stored['mm.account']).toMatchObject({ key: KEY_B })
      expect((w.stored['mm.account'] as { from?: unknown }).from).toBeUndefined()
    })

    test('a thread without start_session leaves the switch on record as it was, for a thread that can carry its line', async ($, on) => {
      const w = inBEnv(on, envOf(ACCT_B, ORG_B), { 'mm.account': { key: KEY_A, since: NOW - DAYS } }, 'spawn')
      // (0.7.177) with a switch on record it looks again for the app's tools, for 3 seconds of this clock (`sessionToolsSoon`)
      const said = say($, 'morning')
      for (let i = 0; i < 7; i++) await w.clock.advance(500)
      await said
      expect(routineLines(w)).toHaveLength(0)
      expect(w.stored['mm.account']).toEqual({ key: KEY_A, since: NOW - DAYS })
    })
  })
})

// ======================================================================== 0.7.53

// (0.7.53, Rob approved 2026-11-11: "You're good to go on all those recommendations") Working manually in browser: a person's browser
// minutes on a client beside that client's row, "needs a client" with one tap to answer, and the end-of-day list. Every client, site
// and person here is made up.
describe('0.7.53: Working manually in browser', () => {
  const MIN = 60_000
  const iso = (ms: number) => new Date(ms).toISOString()
  const DUNE = '44444444-4444-4444-8444-444444444444'
  const Q1 = 'aaaaaaaa-0000-4000-8000-000000000001'
  const Q2 = 'aaaaaaaa-0000-4000-8000-000000000002'
  const line = (over: Record<string, unknown> = {}) => ({
    member_email: ME, project_id: ACME, client: 'Acme Roofing — Pat', site: 'app.gohighlevel.com', title: 'Workflows', last_at: iso(NOW - MIN), minutes: 9,
    no_thread: true, confidence: 'high', member: null, me: true, ...over,
  })
  const ask = (over: Record<string, unknown> = {}) => ({
    id: Q1, stretch_start: iso(NOW - 25 * MIN), stretch_end: iso(NOW - 5 * MIN), minutes: 14, site: 'plumber.example', title: 'Plumber admin',
    choices: [{ project_id: ACME, client: 'Acme Roofing — Pat' }, { project_id: BOLT, client: 'Bolt Staffing (Sam)' }], ...over,
  })
  const read = (over: Record<string, unknown> = {}) => ({
    status: 200, body: { ok: true, as_of: iso(NOW), viewer: { email: ME, founder: false }, lines: [], question: null, confirm: [], questions: 'on', ...over },
  })
  const browserReads = (w: { fetched: string[] }) => w.fetched.filter(u => u.endsWith('/api/ext/browser-now')).length
  const ROW_LINE = 'Working manually in browser · app.gohighlevel.com · Workflows · no thread'

  test('a line goes under its client\'s row; a client with no row is in one short block above Team now ((0.7.73) the browser question sits under the You section)', async ($, on) => {
    const w = world(on, { feed: feed(), browserNow: () => read({ lines: [line(), line({ project_id: DUNE, client: 'Dune Dental', site: 'dune.example', title: 'Booking', no_thread: false })] }) })
    await tickOnce($, w)
    const ui = await pane($)
    const drawn = await lines(ui)
    const acme = drawn.findIndex(l => l.includes('Acme Roofing'))
    expect(acme).toBeGreaterThan(-1)
    expect(drawn.indexOf(ROW_LINE)).toBeGreaterThan(acme)
    // once: under Acme's own row, not in the block as well
    expect(drawn.filter(l => l.includes('app.gohighlevel.com'))).toEqual([ROW_LINE])
    const block = drawn.indexOf('Working manually in browser')
    expect(block).toBeGreaterThan(drawn.indexOf(ROW_LINE))
    expect(drawn[block + 1]).toBe('Dune Dental · dune.example · Booking')
    const keys = (await buttons(ui)).map(b => b[0])
    expect(keys).toContain('mm-teamnow-toggle')
    expect(keys.some(k => k.startsWith('mm-browser:'))).toBe(false)
    // Needs you folded: Acme's row is not drawn, so its line goes to the block
    await ui.press({ key: 'mm-needs-toggle' })
    const folded = await lines(ui)
    expect(folded).toContain('Acme Roofing · app.gohighlevel.com · Workflows · no thread')
    expect(folded).not.toContain(ROW_LINE)
    await ui.unmount()
  })

  test('the question: one tap answers it, the pane says what was saved, and the next read leaves it out', async ($, on) => {
    let now = read({ question: ask() })
    const w = world(on, { feed: feed(), browserNow: () => now, browserAnswer: () => ({ status: 200, body: { ok: true, learned: true, suggest_profile: false } }) })
    await tickOnce($, w)
    const ui = await pane($)
    const drawn = await lines(ui)
    expect(drawn.slice(drawn.indexOf('Needs a client'), drawn.indexOf('Needs a client') + 2)).toEqual(['Needs a client', '14m in the browser · plumber.example · Plumber admin'])
    // (0.7.73) right under the You section, which is the top of the pane (it was above Needs you now)
    expect(drawn.indexOf('Needs a client')).toBeGreaterThan(drawn.indexOf('Needs you (3)'))
    expect((await buttons(ui)).filter(b => b[0].startsWith(`mm-browser:pane:${Q1}`)).map(b => b[1])).toEqual(['Acme Roofing', 'Bolt Staffing', 'Internal', 'Personal'])
    now = read()
    const before = browserReads(w)
    await ui.press({ key: `mm-browser:pane:${Q1}:${ACME}` })
    expect(w.browserPosts.map(p => [p.method, p.body])).toEqual([['POST', { question_id: Q1, answer: 'client', project_id: ACME, from: 'pane' }]])
    expect(w.browserPosts[0]?.headers.Authorization).toBe('Bearer fixture-token-not-a-real-one')
    const after = await lines(ui)
    expect(after).toContain("Saved: Acme Roofing. It won't ask about plumber.example again.")
    expect(after).not.toContain('Needs a client')
    expect(w.toasts).toContain("Saved: Acme Roofing. It won't ask about plumber.example again.")
    expect(browserReads(w)).toBe(before + 1)
    // sends nothing, starts nothing
    expect(sends(w)).toEqual([])
    await ui.unmount()
  })

  test('an answer OW has but its read still lists stays out of the pane; Personal, the first of the day, suggests a Chrome profile', async ($, on) => {
    const w = world(on, { feed: feed(), browserNow: () => read({ question: ask() }), browserAnswer: () => ({ status: 200, body: { ok: true, learned: false, suggest_profile: true } }) })
    await tickOnce($, w)
    const ui = await pane($)
    await ui.press({ key: `mm-browser:pane:${Q1}:personal` })
    expect(w.browserPosts.map(p => p.body)).toEqual([{ question_id: Q1, answer: 'personal', from: 'pane' }])
    const after = await lines(ui)
    expect(after).toContain('Saved: Personal. Tip: a separate Chrome profile for personal browsing keeps it out of the tracker.')
    expect(after).not.toContain('Needs a client')
    // the toast is the short part
    expect(w.toasts).toContain('Saved: Personal.')
    await w.clock.advance(3 * MIN)
    expect(await lines(ui)).not.toContain('Needs a client')
    await ui.unmount()
  })

  test('a refusal stays on the question and says why; no answer at all says so; the buttons stay', async ($, on) => {
    let answer: { status: number; body?: unknown } | 'network' = { status: 403, body: { error: 'That project is not one you can read.', code: 'not_readable' } }
    const w = world(on, { feed: feed(), browserNow: () => read({ question: ask() }), browserAnswer: () => answer })
    await tickOnce($, w)
    const ui = await pane($)
    await ui.press({ key: `mm-browser:pane:${Q1}:${BOLT}` })
    expect(await lines(ui)).toContain("Couldn't save: That project is not one you can read. (HTTP 403)")
    expect(await lines(ui)).toContain('Needs a client')
    answer = 'network'
    await ui.press({ key: `mm-browser:pane:${Q1}:internal` })
    expect(await lines(ui)).toContain("Couldn't save: no answer. Try again in a minute.")
    expect((await buttons(ui)).filter(b => b[0].startsWith(`mm-browser:pane:${Q1}`)).length).toBe(4)
    await ui.unmount()
  })

  test('⛔ the founder\'s pane never asks, whatever OW sends, and names whose line it is', async ($, on) => {
    const w = world(on, {
      feed: feed({ member: FOUNDER, role: 'founder' }),
      browserNow: () => read({ viewer: { email: FOUNDER, founder: true }, question: ask(), confirm: [ask({ id: Q2 })], lines: [line({ member: 'Asif', me: false }), line({ project_id: DUNE, client: 'Dune Dental', member: 'Asif', me: false, no_thread: false, site: 'dune.example', title: '' })] }),
    })
    await tickOnce($, w)
    const ui = await pane($)
    const drawn = await lines(ui)
    expect(drawn).not.toContain('Needs a client')
    expect((await buttons(ui)).some(b => b[0].startsWith('mm-browser:') || b[0] === 'mm-fold:confirm')).toBe(false)
    // nothing of Acme needs the founder, so it has no row: both lines are in the block, each with whose it is
    expect(drawn.slice(drawn.indexOf('Working manually in browser'))).toEqual([
      'Working manually in browser',
      'Asif · Acme Roofing · app.gohighlevel.com · Workflows · no thread',
      'Asif · Dune Dental · dune.example',
      // the person's own clock (CI runs in UTC)
      `Updated ${localClock(NOW)}`,
    ])
    await ui.unmount()
  })

  test('the end-of-day list: closed until opened, one tap each, sent as from the end of day', async ($, on) => {
    const w = world(on, { feed: feed(), browserNow: () => read({ confirm: [ask({ id: Q2, minutes: 12, title: 'Supplier portal', site: 'supplier.example' })] }), browserAnswer: () => ({ status: 200, body: { ok: true, learned: false, suggest_profile: false } }) })
    await tickOnce($, w)
    const ui = await pane($)
    expect((await buttons(ui)).find(b => b[0] === 'mm-fold:confirm')?.[1]).toBe('To confirm today (1)')
    expect(await lines(ui)).not.toContain('Browser time with no client yet. One tap each.')
    await ui.press({ key: 'mm-fold:confirm' })
    const open = await lines(ui)
    const at = open.indexOf('Browser time with no client yet. One tap each.')
    expect(open[at - 1]).toBe('To confirm today (1)')
    expect(open[at + 1]).toBe(`${localClock(NOW - 25 * MIN)} to ${localClock(NOW - 5 * MIN)} · 12m · supplier.example · Supplier portal`)
    await ui.press({ key: `mm-browser:end_of_day:${Q2}:internal` })
    expect(w.browserPosts.map(p => p.body)).toEqual([{ question_id: Q2, answer: 'internal', from: 'end_of_day' }])
    expect(await lines(ui)).toContain('Saved: Internal.')
    expect((await buttons(ui)).some(b => b[0] === 'mm-fold:confirm')).toBe(false)
    await ui.unmount()
  })

  test('read every 3 minutes by the thread that syncs; an OW without the route draws nothing and is not asked again for 6 hours; a line older than 15 minutes goes', LONG, async ($, on) => {
    let answer: { status: number; body?: unknown } | 'network' = { status: 404 }
    const w = world(on, { feed: feed(), browserNow: () => answer })
    await tickOnce($, w)
    const ui = await pane($)
    expect((await lines(ui)).some(l => l.includes('Working manually in browser'))).toBe(false)
    expect(browserReads(w)).toBe(1)
    for (let i = 0; i < 10; i++) await w.clock.advance(MIN)
    expect(browserReads(w)).toBe(1)
    await ui.unmount()
    // a world whose OW has the route
    answer = read({ lines: [line()] })
    w.stored['mm.browser'] = {}
    await w.clock.advance(MIN)
    const reads = browserReads(w)
    expect(reads).toBe(2)
    const ui2 = await pane($)
    expect(await lines(ui2)).toContain(ROW_LINE)
    await w.clock.advance(MIN)
    expect(browserReads(w)).toBe(reads)
    await w.clock.advance(2 * MIN)
    expect(browserReads(w)).toBe(reads + 1)
    // OW stops answering: the last read stands until its line is 15 minutes old
    answer = 'network'
    for (let i = 0; i < 12; i++) await w.clock.advance(MIN)
    expect(await lines(ui2)).not.toContain(ROW_LINE)
    expect(onlyReads(w)).toBe(true)
    await ui2.unmount()
  })

  for (const who of ['teammate', 'founder'] as const) {
    test(`[render proof] the pane as drawn on the desktop: ${who}`, async ($, on) => {
      const founder = who === 'founder'
      const lines2 = founder
        ? [line({ member: 'Asif', me: false }), line({ project_id: DUNE, client: 'Dune Dental', member: 'Nayan', me: false, no_thread: false, site: 'dune.example', title: 'Booking settings' })]
        : [line(), line({ project_id: DUNE, client: 'Dune Dental', no_thread: false, site: 'dune.example', title: 'Booking settings' })]
      const w = world(on, {
        feed: founder ? feed({ member: FOUNDER, role: 'founder' }) : feed(),
        browserNow: () => read({ viewer: { email: founder ? FOUNDER : ME, founder }, lines: lines2, question: founder ? null : ask(), confirm: founder ? [] : [ask({ id: Q2, minutes: 12, title: 'Supplier portal', site: 'supplier.example' })] }),
      })
      await tickOnce($, w)
      const ui = await pane($)
      if (!founder) await ui.press({ key: 'mm-fold:confirm' })
      const drawn = await tree(ui)
      ;(globalThis as unknown as { console?: { log: (s: string) => void } }).console?.log(`RENDER-PROOF browser ${who}\n${drawn.join('\n')}\nEND-RENDER-PROOF`)
      expect(drawn.some(l => l.includes('working manually in browser') || l.includes('Working manually in browser'))).toBe(true)
      // `tree` marks bold text with **
      expect(drawn.some(l => l.endsWith('Needs a client'))).toBe(!founder)
      await ui.unmount()
    })
  }
})
