// The bridge against a pretend desktop app, feed and store: a client's thread that says it waits on the person (0.7.68).
//
// Rob, 2026-11-23, of two client threads that ended their turn waiting on him with nothing on OW's feed to pin them: "why
// are they waiting on me but not pinned? yeah you should pin them and we may need to fix something". Then: "it depends on
// what the question is and how important it is I answer it. you almost always end with a question. we can probably come up
// with some rules around what types of questions need answering." Claude recommended four kinds of question (send, money,
// only-you, risk), and he approved them: "Yes, build it". (The four kinds are the approved recommendation, not his words.)
//
// So the thread declares it through the mm tool (`waiting <type> -- <question>`), and the bridge pins it until the person
// answers there, the thread takes it back, a newer declaration replaces it, or the thread is archived or unlinked. Every
// client below is made up.

import type { On } from 'claude-code'
import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import type { Engine } from 'claude-code/testing'
import { BOX_ASK, boxesOf, openBoxes, turnActedOn, withBoxes } from './boxes'
import { answerTitle, answerWhy, goingWhy, threadWhy } from './queue'
import type { Feed } from './queue'
import { ANSWER_CLEARED, ANSWER_REFUSED, ANSWER_TOOL_TEXT, ASK_MAX, answerArgs, answerNoted, cutAsk, declaredOf, pinReport } from './threads'
import type { PinReport } from './threads'
import type { WorldOptions } from './register-world.test-helper'
import { NOW, HOUR, LONG, ACME, PKG, SELF, thread, feed, world, tool, person, tickOnce, bandLines, minutesOn, turnEnds, waitId } from './register-world.test-helper'

const ACME_NAME = 'Acme Roofing'
/** Nothing on OW's feed for anyone: every client is clear. The member's projects still name Acme. */
const silent = (over: Partial<Feed> = {}): Feed => feed({ drafts: [], mail: [], tickets: {}, projects: [{ project_id: ACME, name: 'Acme Roofing — Pat' }], ...over } as Partial<Feed>)
/** This thread (the one the tool runs in) is Acme's linked thread. */
const linked = { 'mm.links': { [ACME]: SELF } }
type W = ReturnType<typeof world>
const pinnedHere = (w: W, sid = SELF) => w.threads.get(sid)?.pinned === true
const pinRecord = (w: W, sid = SELF) => (w.stored['mm.pins'] as Record<string, unknown> | undefined)?.[sid]
const declaredHere = (w: W) => (w.stored['mm.waiting'] ?? {}) as Record<string, { type: string; ask: string; at: number }>
/** The sync a declaration (or its clearing) asks for runs a second later. */
const settle = async (w: W) => w.clock.advance(2_000)
const acmeWorld = (on: On, over: WorldOptions = {}) => world(on, { feed: silent(), ...over, store: { ...linked, ...(over.store ?? {}) } })
const whyLine = async ($: Engine) => (await bandLines($)).lines.find(l => l.startsWith('Pinned') || l.startsWith('No pin needed'))
const ASK = 'Schedule the four follow-ups as printed?'

describe('0.7.68: the question, as the bridge keeps it', () => {
  test('cutAsk: one line, no double quotes, cut on a word boundary at about 140 characters', () => {
    expect(cutAsk('  Send the\nrecap to "Pat"?  ')).toBe("Send the recap to 'Pat'?")
    const long = `${'word '.repeat(60)}end?`
    const cut = cutAsk(long)
    expect([...cut].length).toBeLessThanOrEqual(ASK_MAX)
    expect(cut.endsWith('word…')).toBe(true)
    expect(cutAsk(undefined)).toBe('')
  })

  test('answerArgs: the four kinds and a question; clear; anything else refused in one line naming the four', () => {
    expect(answerArgs(`send -- ${ASK}`)).toEqual({ type: 'send', ask: ASK })
    expect(answerArgs('ONLY-YOU -- Sign in to the client\'s HighLevel?')).toEqual({ type: 'only-you', ask: "Sign in to the client's HighLevel?" })
    expect(answerArgs('money--Credit the $40 back?')).toEqual({ type: 'money', ask: 'Credit the $40 back?' })
    expect(answerArgs('clear')).toEqual({ clear: true })
    for (const bad of ['urgent -- Is this OK?', 'send --', 'send -- ', 'send', '', 'risk Is the data safe?']) expect(answerArgs(bad)).toBe(ANSWER_REFUSED)
    expect(ANSWER_REFUSED).not.toContain('\n')
    for (const t of ['send', 'money', 'only-you', 'risk']) expect(ANSWER_REFUSED).toContain(t)
  })

  test('declaredOf: a damaged entry is none', () => {
    expect(declaredOf({ local_a: { type: 'send', ask: 'Go?', at: 1 }, local_b: { type: 'later', ask: 'Go?', at: 1 }, local_c: { type: 'risk', ask: '', at: 1 }, nope: { type: 'risk', ask: 'x', at: 1 }, local_d: { type: 'risk', ask: 'x' } })).toEqual({ local_a: { type: 'send', ask: 'Go?', at: 1 } })
    expect(declaredOf(null)).toEqual({})
    expect(declaredOf([1])).toEqual({})
  })

  test('the pin sentence names the kind; the feed\'s own Pinned sentence wins over it', () => {
    expect(answerWhy('send', ASK)).toBe(`Pinned for you: this thread needs your answer (a go to send): "${ASK}".`)
    expect(answerWhy('money', 'Credit it?')).toBe('Pinned for you: this thread needs your answer (money): "Credit it?".')
    expect(answerWhy('only-you', 'Sign in?')).toBe('Pinned for you: this thread needs your answer (only you can do this): "Sign in?".')
    expect(answerWhy('risk', 'Pause the flow?')).toBe('Pinned for you: this thread needs your answer (a risk): "Pause the flow?".')
    expect(threadWhy(undefined, ACME_NAME, NOW, { answer: { type: 'send', ask: ASK } })).toBe(answerWhy('send', ASK))
    expect(threadWhy(undefined, ACME_NAME, NOW)).toBe(`No pin needed: nothing of ${ACME_NAME}'s waits on you.`)
    expect(answerTitle(ACME_NAME)).toBe('🟡 Acme Roofing · waiting on you')
  })

  test('the pin report: kind `waiting`, no due time; (0.7.124) with no declaration given, no `waiting` key', () => {
    const report: PinReport = pinReport({
      now: NOW,
      listed: [],
      links: { [ACME]: 'local_a' },
      thread: () => ({ sessionId: 'local_a', title: 't', pinned: true, isArchived: false, lastActivityAt: '' }) as never,
      hidden: () => false,
      stayedOff: new Set(),
      capped: new Set(),
      waiting: new Map([[ACME, 'local_a']]),
      byUs: () => true,
      client: () => ACME_NAME,
    })
    expect(report.items).toEqual([{ project_id: ACME, client: ACME_NAME, kind: 'waiting', tone: 'yellow', due_at: null, pinned: true, why_not: null, clock: 'internal' }])
    expect(report.extra).toEqual([])
  })
})

describe('0.7.68: a client\'s thread that says it waits on the person is pinned (Rob, 2026-11-23: "yeah you should pin them")', () => {
  for (const [type, label] of [['send', 'a go to send'], ['money', 'money'], ['only-you', 'only you can do this'], ['risk', 'a risk']] as const) {
    test(`${type}: pinned as the bridge's with OW's feed silent, named for it, and its band says why`, LONG, async ($, on) => {
      const w = acmeWorld(on)
      await tickOnce($, w)
      expect(pinnedHere(w)).toBe(false)
      expect(await tool($, `waiting ${type} -- ${ASK}`)).toBe(answerNoted(type))
      expect(declaredHere(w)[SELF]).toEqual({ type, ask: ASK, at: NOW + 4_000, ow: waitId(0) })
      await settle(w)
      expect(pinnedHere(w)).toBe(true)
      expect(pinRecord(w)).toEqual({ projectId: ACME, client: ACME_NAME, byUs: true, waiting: true })
      expect(w.threads.get(SELF)?.title).toBe(answerTitle(ACME_NAME))
      expect(await whyLine($)).toBe(`Pinned for you: this thread needs your answer (${label}): "${ASK}".`)
      // and it stays pinned, sync after sync, while nothing has answered it
      await minutesOn(w, 11)
      expect(pinnedHere(w)).toBe(true)
    })
  }

  test('an unknown kind, or no question, is refused in one line, and nothing is stored or pinned', LONG, async ($, on) => {
    const w = acmeWorld(on)
    await tickOnce($, w)
    expect(await tool($, 'waiting urgent -- Is this OK?')).toBe(ANSWER_REFUSED)
    expect(await tool($, 'waiting send --')).toBe(ANSWER_REFUSED)
    expect(await tool($, 'waiting send')).toBe(ANSWER_REFUSED)
    expect(w.stored['mm.waiting']).toBeUndefined()
    await minutesOn(w, 6)
    expect(pinnedHere(w)).toBe(false)
  })

  // ⛔ (0.7.155, Rob 2026-12-22: "If it needs the team member, it needs to be pinned on the device they're on") Until 0.7.154 it was refused.
  test('(0.7.155) a thread linked to no client is pinned for its question too, never renamed; the person\'s unpin stands until a new one', LONG, async ($, on) => {
    const w = world(on, { feed: silent() })
    await tickOnce($, w)
    const title = w.threads.get(SELF)?.title
    expect(await tool($, `waiting send -- ${ASK}`)).toBe(answerNoted('send'))
    expect(declaredHere(w)[SELF]).toEqual({ type: 'send', ask: ASK, at: NOW + 4_000, loose: true, ow: waitId(0) } as never)
    await settle(w)
    expect(pinnedHere(w)).toBe(true)
    expect(w.threads.get(SELF)?.title).toBe(title)
    expect(w.waitPosts[0]).toMatchObject({ action: 'open', app_session_id: SELF, kind: 'send', question: ASK })
    expect(w.waitPosts[0]?.project_id).toBeUndefined()
    // their unpin stands for that question
    ;(w.threads.get(SELF) as { pinned: boolean }).pinned = false
    await minutesOn(w, 12)
    expect(pinnedHere(w)).toBe(false)
    // a new one pins it again; answered, the pin is theirs to take off (0.7.140) and OW holds nothing
    await tool($, 'waiting risk -- Rotate the key now?')
    await settle(w)
    expect(pinnedHere(w)).toBe(true)
    await person($, 'Yes.')
    await settle(w)
    expect(declaredHere(w)[SELF]).toBeUndefined()
    expect(w.waitRows).toEqual([])
    expect(pinnedHere(w)).toBe(true)
  })

  test('the person\'s next prompt in the thread answers it, and (0.7.168) the turn that sends it ends: the declaration goes and the bridge\'s pin comes off; a bridge update or another session\'s message does not', LONG, async ($, on) => {
    const w = acmeWorld(on)
    await tickOnce($, w)
    await tool($, `waiting send -- ${ASK}`)
    await settle(w)
    expect(pinnedHere(w)).toBe(true)
    await $.prompt.submit({ text: '[mm-bridge] an update', wait: false, origin: { kind: 'peer' } })
    await settle(w)
    expect(declaredHere(w)[SELF]?.ask).toBe(ASK)
    expect(pinnedHere(w)).toBe(true)
    await person($, 'Yes, schedule them.')
    await settle(w)
    expect(pinnedHere(w)).toBe(true)
    await turnEnds($, { durationMs: 2_000 })
    await settle(w)
    expect(declaredHere(w)[SELF]).toBeUndefined()
    expect(pinnedHere(w)).toBe(false)
    expect(pinRecord(w)).toBeUndefined()
    expect((await whyLine($))?.startsWith('No pin needed')).toBe(true)
  })

  test('`waiting clear` takes it back, and the bridge\'s pin comes off', LONG, async ($, on) => {
    const w = acmeWorld(on)
    await tickOnce($, w)
    await tool($, `waiting risk -- Pause the client's flow until the data is checked?`)
    await settle(w)
    expect(pinnedHere(w)).toBe(true)
    expect(await tool($, 'waiting clear')).toBe(ANSWER_CLEARED)
    expect(declaredHere(w)[SELF]).toBeUndefined()
    await settle(w)
    expect(pinnedHere(w)).toBe(false)
  })

  test('a newer declaration replaces it: still pinned, with the new question', LONG, async ($, on) => {
    const w = acmeWorld(on)
    await tickOnce($, w)
    await tool($, `waiting send -- ${ASK}`)
    await settle(w)
    await w.clock.advance(60_000)
    await tool($, 'waiting money -- Take $150 off the second invoice?')
    expect(declaredHere(w)[SELF]?.ask).toBe('Take $150 off the second invoice?')
    await settle(w)
    expect(pinnedHere(w)).toBe(true)
    expect(await whyLine($)).toBe('Pinned for you: this thread needs your answer (money): "Take $150 off the second invoice?".')
  })

  test('a thread the person pinned themselves stays theirs, while it waits and after it is answered', LONG, async ($, on) => {
    // (its client's clear was acted on before they pinned it, so R14's sweep leaves their pin alone, as before 0.7.68)
    const w = acmeWorld(on, { self: thread(SELF, 'Morning hub', 0, { pinned: true }), store: { 'mm.cleared': { [SELF]: NOW - HOUR } } })
    await tickOnce($, w)
    expect(pinnedHere(w)).toBe(true)
    await tool($, `waiting only-you -- Sign in to the client's Google Ads so I can read the account?`)
    await settle(w)
    expect(pinnedHere(w)).toBe(true)
    expect(pinRecord(w)).toEqual({ projectId: ACME, client: ACME_NAME, byUs: false, waiting: true })
    await tool($, 'waiting clear')
    await settle(w)
    await minutesOn(w, 6)
    expect(pinnedHere(w)).toBe(true)
    expect(w.calls.filter(c => c.tool === 'set_pinned' && c.args.pinned === false)).toEqual([])
  })

  test('the person takes the pin off after the declaration: it stays off for it, sync after sync; a newer declaration pins it again', LONG, async ($, on) => {
    const w = acmeWorld(on)
    await tickOnce($, w)
    await tool($, `waiting send -- ${ASK}`)
    await settle(w)
    expect(pinnedHere(w)).toBe(true)
    ;(w.threads.get(SELF) as { pinned: boolean }).pinned = false
    await minutesOn(w, 12)
    expect(pinnedHere(w)).toBe(false)
    expect((w.stored['mm.unpinned'] as Record<string, unknown>)[SELF]).toBeDefined()
    expect(declaredHere(w)[SELF]?.ask).toBe(ASK)
    await tool($, 'waiting send -- Send the revised recap to Pat?')
    await settle(w)
    expect(pinnedHere(w)).toBe(true)
  })

  test('an archived thread\'s declaration goes with it', LONG, async ($, on) => {
    const w = world(on, {
      feed: silent(),
      // (another open thread too: an empty list from the app never drops anything)
      threads: [thread('local_c1', 'Acme follow-ups', 1), thread('local_other', 'Unrelated notes', 100)],
      store: { 'mm.links': { [ACME]: 'local_c1' }, 'mm.waiting': { local_c1: { type: 'send', ask: ASK, at: NOW - 60_000 } } },
    })
    await tickOnce($, w)
    expect(pinnedHere(w, 'local_c1')).toBe(true)
    ;(w.threads.get('local_c1') as { isArchived: boolean }).isArchived = true
    await minutesOn(w, 6)
    expect(declaredHere(w).local_c1).toBeUndefined()
    // and it is not pinned for it if it comes back
    ;(w.threads.get('local_c1') as { isArchived: boolean; pinned: boolean }).isArchived = false
    ;(w.threads.get('local_c1') as { pinned: boolean }).pinned = false
    await minutesOn(w, 6)
    expect(pinnedHere(w, 'local_c1')).toBe(false)
  })

  test('an unlinked thread\'s declaration goes with its link', LONG, async ($, on) => {
    const w = acmeWorld(on)
    await tickOnce($, w)
    await tool($, `waiting send -- ${ASK}`)
    await settle(w)
    expect(pinnedHere(w)).toBe(true)
    await tool($, 'unlink')
    expect(declaredHere(w)[SELF]).toBeUndefined()
    await minutesOn(w, 6)
    expect(pinnedHere(w)).toBe(false)
  })

  test('a client the feed lists but does not pin (a task due later in the week): pinned for the declaration under the feed\'s own name, and our pin comes off once it is answered', LONG, async ($, on) => {
    const later = new Date(NOW + 4 * 24 * HOUR).toISOString()
    const w = acmeWorld(on, {
      feed: silent({ tickets: { due_soon: [{ ticket_id: 't9', project_id: ACME, project_name: 'Acme Roofing — Pat', title: 'Build the intake form', due_at: later, due_source: 'commitment', assignee_email: 'builder-a@example.com' }] } } as Partial<Feed>),
      bridgePins: () => ({ status: 200, body: { ok: true } }),
    })
    await tickOnce($, w)
    expect(pinnedHere(w)).toBe(false)
    const feedName = w.threads.get(SELF)?.title
    expect(feedName).toContain(ACME_NAME)
    const feedWhy = await whyLine($)
    expect(feedWhy?.startsWith('No pin needed')).toBe(true)
    await tool($, `waiting send -- ${ASK}`)
    await settle(w)
    expect(pinnedHere(w)).toBe(true)
    expect(w.threads.get(SELF)?.title).toBe(feedName)
    expect(await whyLine($)).toBe(answerWhy('send', ASK))
    // (listed, so OW's report knew the client already; not pinned by the feed, so it is an item only as `waiting`)
    expect((w.pinPosts.at(-1)?.body as PinReport).items.map(i => [i.project_id, i.kind, i.pinned])).toEqual([[ACME, 'waiting', true]])
    await person($, 'Yes.')
    await turnEnds($)
    await settle(w)
    expect(pinnedHere(w)).toBe(false)
    expect(await whyLine($)).toBe(feedWhy)
  })

  test('a thread the feed pins too keeps the feed\'s own sentence and name', LONG, async ($, on) => {
    // the default feed: Acme's reply drafts are ready, due within 24 business hours
    const w = world(on, { store: linked })
    await tickOnce($, w)
    expect(pinnedHere(w)).toBe(true)
    const feedWhy = await whyLine($)
    expect(feedWhy?.startsWith('Pinned for you, due')).toBe(true)
    await tool($, `waiting send -- ${ASK}`)
    await settle(w)
    expect(pinnedHere(w)).toBe(true)
    expect(await whyLine($)).toBe(feedWhy)
    expect((pinRecord(w) as { waiting?: unknown }).waiting).toBeUndefined()
  })

  // ⛔ (0.7.124, Rob approved 2026-12-11 Claude's recommendation: "I agree on all the recommendations") Until 0.7.124 the question
  // and its kind never left this computer. Now they go to OW in the pin report, on the client's item, for the person's own
  // morning email and DM alone (OW strips the question from every other reader); nowhere else.
  test('(0.7.124) the question and its kind go to OW in the pin report, on the `waiting` item, and nowhere else', LONG, async ($, on) => {
    const SECRET = 'Approve the ZQXJ discount for the board call?'
    const w = acmeWorld(on, { bridgePins: () => ({ status: 200, body: { ok: true } }) })
    await tickOnce($, w)
    expect(JSON.stringify(w.pinPosts.map(p => p.body))).not.toContain('ZQXJ')
    await tool($, `waiting only-you -- ${SECRET}`)
    await settle(w)
    expect(pinnedHere(w)).toBe(true)
    const body = w.pinPosts.at(-1)?.body as PinReport
    expect(body.items).toEqual([{ project_id: ACME, client: ACME_NAME, kind: 'waiting', tone: 'yellow', due_at: null, pinned: true, why_not: null, clock: 'internal', waiting: { kind: 'only-you', question: SECRET } }])
    // the kind as the declaration names it, never the pin sentence's label
    expect(JSON.stringify(w.pinPosts.map(p => p.body))).not.toContain('only you can do this')
    // no other fetch carries it, and the bridge keeps only the report's hash
    expect(w.fetched.join('\n')).not.toContain('ZQXJ')
    expect(JSON.stringify(w.stored['mm.pinReport'])).not.toContain('ZQXJ')
    // answered: the next report has no `waiting`
    await person($, 'Yes.')
    await settle(w)
    expect(JSON.stringify(w.pinPosts.at(-1)?.body)).not.toContain('ZQXJ')
  })

  test('(0.7.124) a client the feed pins: its own item carries the declaration standing on its thread, beside its package', LONG, async ($, on) => {
    // the default feed: Acme's reply drafts are ready, due within 24 business hours
    const w = world(on, { store: linked, bridgePins: () => ({ status: 200, body: { ok: true } }) })
    await tickOnce($, w)
    const acmeItem = () => (w.pinPosts.at(-1)?.body as PinReport | undefined)?.items.find(i => i.project_id === ACME)
    expect(acmeItem()).toMatchObject({ kind: 'ready', pinned: true, package_id: PKG })
    expect(acmeItem()?.waiting).toBeUndefined()
    await tool($, `waiting send -- ${ASK}`)
    await settle(w)
    expect(pinnedHere(w)).toBe(true)
    // the feed's item, not a second `waiting` one
    expect((w.pinPosts.at(-1)?.body as PinReport).items.filter(i => i.project_id === ACME)).toHaveLength(1)
    expect(acmeItem()).toMatchObject({ kind: 'ready', pinned: true, package_id: PKG, waiting: { kind: 'send', question: ASK } })
    await person($, 'Yes.')
    await settle(w)
    expect(acmeItem()).toMatchObject({ kind: 'ready', package_id: PKG })
    expect(acmeItem()?.waiting).toBeUndefined()
  })

  test('the mm tool\'s own description carries the four kinds and the never-list, verbatim', async ($, on) => {
    const w = acmeWorld(on)
    await tickOnce($, w)
    const description = w.registered.find(d => d.startsWith('Massmarket bridge, the same as the /mm command.'))
    expect(description).toContain(ANSWER_TOOL_TEXT)
    expect(description).toContain('Never for a go to merge, migrate or deploy our own code, housekeeping, a choice you can make yourself, or anything that can wait.')
  })
})

// ⛔ Rob, 2026-12-24, of a client's thread whose pin went on his typed go while the approval box of its last send was still open:
// "this unpinned before the messages sent" and "unpin and task clering shouldnt happen until after i click last approval".
describe('0.7.168: a thread stays pinned until the person\'s last click', () => {
  const box = (w: W, open: boolean, sid = SELF) => {
    const t = w.threads.get(sid) as { state?: string; isRunning?: boolean }
    if (open) t.state = 'needs_input'
    else delete t.state
    t.isRunning = open
  }

  test('⛔ the drill: a send waits, the go is typed, the approval box stands open for hours: pinned the whole time; it goes once the box is clicked and the turn ends', LONG, async ($, on) => {
    const w = acmeWorld(on, { bridgePins: () => ({ status: 200, body: { ok: true } }) })
    await tickOnce($, w)
    await tool($, `waiting send -- ${ASK}`)
    await settle(w)
    expect(pinnedHere(w)).toBe(true)
    const asked = w.pinPosts.length
    await person($, 'Send all three.')
    await settle(w)
    // the go is noted, the pin stands, and the band says why
    expect(declaredHere(w)[SELF]).toMatchObject({ type: 'send', ask: ASK, answered: expect.any(Number) } as never)
    expect(pinnedHere(w)).toBe(true)
    expect(await whyLine($)).toBe(goingWhy(ASK))
    // OW still holds it, so another app keeps its pin; the person's own email is asked nothing they answered
    expect(w.waitRows.length).toBe(1)
    await minutesOn(w, 6)
    expect(w.pinPosts.length).toBeGreaterThan(asked)
    expect(JSON.stringify(w.pinPosts.at(-1)?.body)).not.toContain(ASK)
    // the box of the last send opens and nobody clicks it
    box(w, true)
    for (let i = 0; i < 12; i++) {
      await minutesOn(w, 10)
      expect(pinnedHere(w)).toBe(true)
    }
    expect(await whyLine($)).toBe(answerWhy('only-you', BOX_ASK))
    // clicked: the send returns, the turn ends, and the pin comes off
    box(w, false)
    await turnEnds($, { durationMs: 126 * 60_000 })
    await settle(w)
    expect(declaredHere(w)[SELF]).toBeUndefined()
    expect(w.waitRows).toEqual([])
    expect(pinnedHere(w)).toBe(false)
  })

  test('a question the thread asks in the turn that acted on the go is a new one, and stands', LONG, async ($, on) => {
    const w = acmeWorld(on)
    await tickOnce($, w)
    await tool($, `waiting send -- ${ASK}`)
    await settle(w)
    await person($, 'Yes.')
    await w.clock.advance(5_000)
    await tool($, 'waiting send -- Send the second one too?')
    await turnEnds($, { durationMs: 5_000 })
    await settle(w)
    expect(declaredHere(w)[SELF]).toMatchObject({ ask: 'Send the second one too?' })
    expect((declaredHere(w)[SELF] as { answered?: number }).answered).toBeUndefined()
    expect(pinnedHere(w)).toBe(true)
  })

  test('⛔ a turn that failed sent nothing for certain: the pin stays until a later one ends well; a sub-agent\'s end is not the turn\'s', LONG, async ($, on) => {
    const w = acmeWorld(on)
    await tickOnce($, w)
    await tool($, `waiting send -- ${ASK}`)
    await settle(w)
    await person($, 'Yes.')
    await turnEnds($, { agentId: 'a1' })
    await turnEnds($, { reason: 'error' })
    await settle(w)
    expect(pinnedHere(w)).toBe(true)
    await turnEnds($, { reason: 'refusal' })
    await minutesOn(w, 12)
    expect(pinnedHere(w)).toBe(true)
    await person($, 'Try again.')
    await turnEnds($)
    await settle(w)
    expect(declaredHere(w)[SELF]).toBeUndefined()
    expect(pinnedHere(w)).toBe(false)
  })

  test('a go typed while a turn runs: that turn\'s end waits for the one the go starts; with none, the question is over', LONG, async ($, on) => {
    const w = acmeWorld(on)
    await tickOnce($, w)
    await tool($, `waiting send -- ${ASK}`)
    await settle(w)
    await w.clock.advance(60_000)
    await person($, 'Yes.')
    await w.clock.advance(20_000)
    // it began 10 seconds ago: after the go, so it is the go's own
    expect(turnActedOn(0, 20_000, 10_000)).toBe(true)
    // it began 80 seconds ago: the go came while it ran, and the next turn starts at once
    await turnEnds($, { durationMs: 80_000 })
    await $.turn.start({ text: 'Yes.', turnId: 't2' } as never)
    await minutesOn(w, 2)
    expect(declaredHere(w)[SELF]?.ask).toBe(ASK)
    expect(pinnedHere(w)).toBe(true)
    await turnEnds($, { durationMs: 120_000 })
    await settle(w)
    expect(declaredHere(w)[SELF]).toBeUndefined()
    expect(pinnedHere(w)).toBe(false)
    // the go taken into the running turn itself: no turn follows
    await tool($, `waiting send -- ${ASK}`)
    await settle(w)
    await w.clock.advance(30_000)
    await person($, 'Yes.')
    await turnEnds($, { durationMs: 60_000 })
    expect(declaredHere(w)[SELF]?.ask).toBe(ASK)
    await w.clock.advance(12_000)
    expect(declaredHere(w)[SELF]).toBeUndefined()
  })

  test('money, only-you and risk are over at the answer, as before', LONG, async ($, on) => {
    const w = acmeWorld(on)
    await tickOnce($, w)
    for (const kind of ['money', 'only-you', 'risk']) {
      await tool($, `waiting ${kind} -- A question?`)
      await settle(w)
      expect(pinnedHere(w)).toBe(true)
      await person($, 'Yes.')
      expect(declaredHere(w)[SELF]).toBeUndefined()
      await settle(w)
      expect(pinnedHere(w)).toBe(false)
    }
  })

  test('⛔ a client\'s thread with a box open and nothing declared is pinned after four minutes, and unpinned once it is answered', LONG, async ($, on) => {
    const OTHER = 'local_other1'
    const w = acmeWorld(on, { store: { 'mm.links': { [ACME]: OTHER } }, threads: [thread(OTHER, 'Acme Roofing', 0)] })
    await tickOnce($, w)
    expect(pinnedHere(w, OTHER)).toBe(false)
    const t = w.threads.get(OTHER) as { lastActivityAt: string }
    t.lastActivityAt = new Date(NOW + 60_000).toISOString()
    box(w, true, OTHER)
    await minutesOn(w, 3)
    expect(pinnedHere(w, OTHER)).toBe(false)
    await minutesOn(w, 9)
    expect(pinnedHere(w, OTHER)).toBe(true)
    // the person takes it off: it stays off for this box
    ;(w.threads.get(OTHER) as { pinned: boolean }).pinned = false
    await minutesOn(w, 12)
    expect(pinnedHere(w, OTHER)).toBe(false)
    // that one answered and a new one opened: pinned again, and off once it is answered too
    box(w, false, OTHER)
    await minutesOn(w, 6)
    t.lastActivityAt = new Date(NOW + 34 * 60_000).toISOString()
    box(w, true, OTHER)
    await minutesOn(w, 12)
    expect(pinnedHere(w, OTHER)).toBe(true)
    box(w, false, OTHER)
    await minutesOn(w, 6)
    expect(pinnedHere(w, OTHER)).toBe(false)
  })

  test('a thread linked to no client is pinned for its box too, never renamed; its pin is the person\'s to take off', LONG, async ($, on) => {
    const OTHER = 'local_other1'
    const w = world(on, { feed: silent(), threads: [thread(OTHER, 'Seat watch fix', 1)] })
    box(w, true, OTHER)
    await tickOnce($, w)
    await minutesOn(w, 6)
    expect(pinnedHere(w, OTHER)).toBe(true)
    expect(w.threads.get(OTHER)?.title).toBe('Seat watch fix')
    box(w, false, OTHER)
    await minutesOn(w, 12)
    expect(pinnedHere(w, OTHER)).toBe(true)
  })

  test('the parts: open boxes keep their first time, a damaged record is none, and an answered question never puts a pin on', () => {
    const t = (over: Record<string, unknown>) => ({ sessionId: 'local_a', title: '', pinned: false, isArchived: false, lastActivityAt: new Date(NOW - 60_000).toISOString(), ...over }) as never
    expect(openBoxes([t({ asks: true }), t({ sessionId: 'local_b' }), t({ sessionId: 'local_c', asks: true, isArchived: true })], {}, NOW)).toEqual({ local_a: NOW - 60_000 })
    expect(openBoxes([t({ asks: true })], { local_a: 5 }, NOW)).toEqual({ local_a: 5 })
    expect(openBoxes([t({ asks: true, lastActivityAt: 'x' })], {}, NOW)).toEqual({ local_a: NOW })
    expect(boxesOf({ a: 1, b: 'x', c: null })).toEqual({ a: 1 })
    expect(boxesOf([1])).toEqual({})
    const send = { type: 'send' as const, ask: ASK, at: 1 }
    expect(withBoxes({ a: { ...send, answered: 2 } }, {}, () => false, NOW)).toEqual({})
    expect(withBoxes({ a: { ...send, answered: 2 } }, {}, () => true, NOW)).toEqual({ a: { ...send, answered: 2 } })
    expect(withBoxes({ a: { ...send, answered: 2 } }, { a: 3 }, () => true, NOW)).toEqual({ a: { type: 'only-you', ask: BOX_ASK, at: 3 } })
    expect(withBoxes({ a: send }, { a: 3 }, () => true, NOW)).toEqual({ a: send })
    expect(declaredOf({ local_a: { answered: 2, ...send } })).toEqual({ local_a: { ...send, answered: 2 } })
  })
})
