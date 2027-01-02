// (0.7.141) The new-scope stop, end to end: the bridge against a pretend desktop app, feed and store. OW's hourly run keeps the
// stop and decides whether it pins; it reaches the bridge only through OW's feed (`tickets.scope_stops`), so each stop below is
// the feed row OW would send.
//
// Done when (spec B6): "a feed with a stop pins its client and names it 🛑. Answered: listed, not pinned. Owner view: listed, not
// pinned. A newer `pin_since` pins again over an unpin." And the answers from the thread: `mm propose` carries the stop's id,
// `mm stop ours` answers a line past its told size, and the line band's Not now is recorded at OW. Every client, person and
// ticket below is made up.

import type { On } from 'claude-code'
import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import type { Engine } from 'claude-code/testing'
import type { Feed } from './queue'
import type { Thread, WorldOptions } from './register-world.test-helper'
import {
  ACME, BAND_PROPS, LONG, ME, NOW, SELF, SELF_CLI, TASK, UNMATCHED, WHY, bandLines, feed, lineButtons, linedWorld, linesOk, minutesOn, notes, proposalOk, started, tickOnce, tool, world,
} from './register-world.test-helper'

const MIN = 60_000
const HOUR = 60 * MIN
const iso = (t: number) => new Date(t).toISOString()
const MATE = 'builder-b@example.com'
const OWNER = 'owner@example.com'
const T1 = '5c000001-0000-4000-8000-000000000001'
const T2 = '5c000002-0000-4000-8000-000000000002'
const T3 = '5c000003-0000-4000-8000-000000000003'
const ANSWER_URL = 'https://onboarding-wizard.massmarket.ai/api/ext/scope-stop/answer'
const NOT_NOW_URL = 'https://onboarding-wizard.massmarket.ai/api/ext/scope-line/not-now'
const PROPOSAL_URL = 'https://onboarding-wizard.massmarket.ai/api/ext/scope-proposal'

/** A `no_line` stop of this member's on Acme, as OW's feed sends it (spec A3). */
const noLine = (s: Record<string, unknown> = {}, over: Record<string, unknown> = {}) => ({
  ticket_id: T1, project_id: ACME, project_name: 'Acme Roofing — Pat', title: 'Stop: 8.1 h on Acme Roofing matches no quote line',
  assignee_email: ME, assignee_name: 'Builder A', owner_email: OWNER, mine: true,
  scope_stop: {
    v: 1, reason: 'no_line', member_email: ME, owner_email: OWNER, hours: 8.1, team_hours: 10.25, told_hours: null, budget_hours: null, logged_hours: null,
    line_id: null, line_key: null, line_title: null, since_day: '2026-10-05', not_now_hours: 0, pins: true, pin_since: iso(NOW - 2 * HOUR), answer: null,
    updated_at: iso(NOW - HOUR), ...s,
  },
  ...over,
})
/** A `line_over` stop: "Intake form" was told as 4 h and has 7.5 h on it. */
const lineOver = (s: Record<string, unknown> = {}, over: Record<string, unknown> = {}) =>
  noLine(
    { reason: 'line_over', hours: 1.5, team_hours: 7.5, told_hours: 4, budget_hours: 5, logged_hours: 7.5, line_id: '9d000000-0000-4000-8000-000000000001', line_key: 'L-ABC123', line_title: 'Intake form', ...s },
    { ticket_id: T2, title: 'Stop: "Intake form" is at 7.5 h; the client was told 4 h', ...over },
  )
/** OW's feed with nothing for Acme but its stops. */
const stopFeed = (stops: unknown[] | undefined, over: Partial<Feed> = {}): Feed =>
  feed({ drafts: [], mail: [], tickets: stops === undefined ? {} : { scope_stops: stops }, projects: [{ project_id: ACME, name: 'Acme Roofing — Pat' }], ...over } as Partial<Feed>)

type W = ReturnType<typeof world>
const acmeWorld = (on: On, f: Feed, over: WorldOptions = {}) => world(on, { feed: f, bridgePins: () => ({ status: 200, body: { ok: true } }), ...over, store: { 'mm.links': { [ACME]: SELF }, ...(over.store ?? {}) } })
const pinnedHere = (w: W) => w.threads.get(SELF)?.pinned === true
const titleHere = (w: W) => w.threads.get(SELF)?.title
const whyLine = async ($: Engine) => (await bandLines($)).lines.find(l => /^(?:Pinned|No pin needed|Not pinned)/.test(l))
/** The next sync (every 5 minutes) and a tick of this thread after it. */
const nextSync = async (w: W) => minutesOn(w, 6)
const reportItem = (w: W) => (w.pinPosts.at(-1)?.body as { items: Array<Record<string, unknown>> } | undefined)?.items.find(i => i.project_id === ACME)

const PINNED_NO_LINE = "Pinned for you: 8.1 h of your work on Acme Roofing matches no quote line. New scope waits for the client's yes: link it to a line (mm line), or record it (mm propose)."
const STOP_NOTE = [
  "[mm-bridge] STOP, new scope: 8.1 h of Builder A's work on Acme Roofing since Mon Oct 5 matches no quote line. Before more work on it, ask the person this one question, then act on the answer:",
  '1. It belongs to a line on the quote: mm line <line_key>.',
  '2. New, about 2 h or less: tell the client in the next reply and go ahead. Record it: mm propose <title> -- <why> -- <N>h.',
  '3. New, more than 2 h: stop that part and ask the client for their yes first. Record it the same way; the reply asks.',
  '4. Urgent, costing the client money now: go ahead and tell them. Record it with "urgent" added.',
  'Nothing goes to the client from here: they hear only in a reply the person approves.',
].join('\n')

describe('0.7.141: a stop pins the person who logged the time (spec B2, B3)', () => {
  test('a stop that pins: pinned at once, named 🛑, its sentence, and on the pin report as a waiting item on our own clock', LONG, async ($, on) => {
    const w = acmeWorld(on, stopFeed([noLine()]))
    await tickOnce($, w)
    expect(pinnedHere(w)).toBe(true)
    expect(titleHere(w)).toBe('🛑 Acme Roofing · stop · 8.1 h on no quote line')
    expect(await whyLine($)).toBe(PINNED_NO_LINE)
    expect(reportItem(w)).toMatchObject({ kind: 'waiting', tone: 'yellow', pinned: true, clock: 'internal' })
    expect(reportItem(w)?.ticket_ids).toEqual([T1])
  })

  test('answered: listed and named, never pinned', LONG, async ($, on) => {
    const w = acmeWorld(on, stopFeed([lineOver({ pins: false, answer: { kind: 'ours', why: 'still the same intake form', at: iso(NOW - HOUR) } })]))
    await tickOnce($, w)
    expect(pinnedHere(w)).toBe(false)
    expect(titleHere(w)).toBe('🛑 Acme Roofing · stop answered · Intake form at 7.5 of 4 h')
    expect(await whyLine($)).toBe('No pin needed: you answered this stop (still the quoted work). It pins again if the work grows past what was asked.')
  })

  test("the owner's view of a teammate's stop: listed and named, never pinned", LONG, async ($, on) => {
    const theirs = noLine({ member_email: MATE, owner_email: ME }, { ticket_id: T3, assignee_email: MATE, assignee_name: 'Builder B', owner_email: ME, mine: false })
    const w = acmeWorld(on, stopFeed([theirs]))
    await tickOnce($, w)
    expect(pinnedHere(w)).toBe(false)
    expect(titleHere(w)).toBe("🛑 Acme Roofing · Builder B's stop · 8.1 h on no quote line")
    expect(await whyLine($)).toBe("No pin needed: Builder B holds this stop on Acme Roofing; you see it as the client's owner.")
  })

  test('an unpin while the stop pins is put back; answered, the pin comes off; a newer pin_since pins it again', LONG, async ($, on) => {
    const w = acmeWorld(on, stopFeed([noLine()]))
    await tickOnce($, w)
    expect(pinnedHere(w)).toBe(true)
    // the person unpins it while it still pins (0.7.18: an unpin while the client needs you is put back)
    ;(w.threads.get(SELF) as Thread).pinned = false
    await nextSync(w)
    expect(pinnedHere(w)).toBe(true)
    // answered with a proposal waiting for the client's yes: OW stops pinning it, and the pin comes off
    w.setFeed(stopFeed([noLine({ pins: false, pin_since: null, answer: { kind: 'proposal', mode: 'needs_yes', at: iso(NOW + 8 * MIN) } })]))
    await nextSync(w)
    expect(pinnedHere(w)).toBe(false)
    expect(titleHere(w)).toBe('🛑 Acme Roofing · stop answered · 8.1 h on no quote line')
    // OW pins it anew (the person kept working without the yes): a newer pin_since, pinned again
    w.setFeed(stopFeed([noLine({ hours: 9.6, pin_since: iso(NOW + 20 * MIN), answer: { kind: 'proposal', mode: 'needs_yes', at: iso(NOW + 8 * MIN) } })]))
    await nextSync(w)
    expect(pinnedHere(w)).toBe(true)
    expect(titleHere(w)?.startsWith('🛑 Acme Roofing · stop · 9.6 h on no quote line')).toBe(true)
  })

  test('⛔ absent means not known: a feed with no scope_stops key keeps the last stops; an empty list takes them off', LONG, async ($, on) => {
    const w = acmeWorld(on, stopFeed([noLine()]))
    await tickOnce($, w)
    expect(pinnedHere(w)).toBe(true)
    w.setFeed(stopFeed(undefined))
    await nextSync(w)
    expect(pinnedHere(w)).toBe(true)
    expect(titleHere(w)).toBe('🛑 Acme Roofing · stop · 8.1 h on no quote line')
    // (0.7.147) a feed with no tickets at all is absent too
    w.setFeed(stopFeed(undefined, { tickets: undefined }))
    await nextSync(w)
    expect(pinnedHere(w)).toBe(true)
    expect(titleHere(w)).toBe('🛑 Acme Roofing · stop · 8.1 h on no quote line')
    w.setFeed(stopFeed([]))
    await nextSync(w)
    expect(pinnedHere(w)).toBe(false)
  })
})

describe('0.7.141: the note for Claude, once per stop per session (spec B2)', () => {
  test('one note, verbatim, however often the thread is drawn; never a turn', LONG, async ($, on) => {
    const w = linedWorld(on, linesOk({}), { feed: stopFeed([noLine()]), bridgePins: () => ({ status: 200, body: { ok: true } }) })
    await started($, w)
    for (let i = 0; i < 12; i++) await w.clock.advance(MIN)
    expect(notes(w).filter(n => n.startsWith('[mm-bridge] STOP'))).toEqual([STOP_NOTE])
    expect(w.prompts).toEqual([])
  })

  test('none in an unattended session', LONG, async ($, on) => {
    const w = linedWorld(on, linesOk({}), { feed: stopFeed([noLine()]), env: { MM_UNATTENDED: '1' }, bridgePins: () => ({ status: 200, body: { ok: true } }) })
    await started($, w)
    for (let i = 0; i < 8; i++) await w.clock.advance(MIN)
    expect(notes(w).filter(n => n.startsWith('[mm-bridge] STOP'))).toEqual([])
  })
})

describe('0.7.141: answers from the thread (spec B4, addendum B4a, B4b)', () => {
  const proposed = proposalOk(() => ({ mode: 'needs_yes', settle: 'quote', reason: 'big', estimate_hours: 6 }))

  test('mm propose sends the stop\'s id and says the stop is answered', LONG, async ($, on) => {
    const w = linedWorld(on, linesOk({}), {
      feed: stopFeed([noLine()]),
      bridgePins: () => ({ status: 200, body: { ok: true } }),
      scopeProposal: body => {
        const r = proposed(body)
        return { ...r, body: { ...r.body, scope_stop: { ticket_id: T1, pins: false } } }
      },
    })
    await started($, w)
    await w.clock.advance(MIN)
    const said = await tool($, `propose Spanish landing page -- ${WHY} -- 6h`)
    expect(said.endsWith(' This also answers your stop on Acme Roofing, so its pin is off.')).toBe(true)
    const posts = w.scopePosts.filter(p => p.url === PROPOSAL_URL)
    expect(posts.length).toBe(1)
    expect(posts[0]?.body).toEqual({ project_id: ACME, title: 'Spanish landing page', why: WHY, estimate_hours: 6, session_id: SELF_CLI, scope_stop_id: T1 })
  })

  test('mm propose, tied to a stop that still pins', LONG, async ($, on) => {
    const w = linedWorld(on, linesOk({}), {
      feed: stopFeed([noLine()]),
      bridgePins: () => ({ status: 200, body: { ok: true } }),
      scopeProposal: body => {
        const r = proposed(body)
        return { ...r, body: { ...r.body, scope_stop: { ticket_id: T1, pins: true } } }
      },
    })
    await started($, w)
    await w.clock.advance(MIN)
    expect((await tool($, `propose Spanish landing page -- ${WHY} -- 6h`)).endsWith(' It is tied to your stop on Acme Roofing, which is still pinned.')).toBe(true)
  })

  test('OW refuses the stop\'s id: the same proposal once more without it, and the answer says it is not tied', LONG, async ($, on) => {
    const w = linedWorld(on, linesOk({}), {
      feed: stopFeed([noLine()]),
      bridgePins: () => ({ status: 200, body: { ok: true } }),
      scopeProposal: body => (body.scope_stop_id ? { status: 400, body: { error: 'scope_stop_id is not an open stop of yours on this project' } } : proposed(body)),
    })
    await started($, w)
    await w.clock.advance(MIN)
    const said = await tool($, `propose Spanish landing page -- ${WHY} -- 6h`)
    expect(said.endsWith(' The proposal is recorded, but it is not tied to your stop on Acme Roofing: scope_stop_id is not an open stop of yours on this project')).toBe(true)
    const posts = w.scopePosts.filter(p => p.url === PROPOSAL_URL)
    expect(posts.map(p => 'scope_stop_id' in p.body)).toEqual([true, false])
  })

  test('the retry fails too: only the usual failure words', LONG, async ($, on) => {
    const w = linedWorld(on, linesOk({}), {
      feed: stopFeed([noLine()]),
      bridgePins: () => ({ status: 200, body: { ok: true } }),
      scopeProposal: body => (body.scope_stop_id ? { status: 400, body: { error: 'scope_stop_id is not an open stop' } } : { status: 500, body: { error: 'boom' } }),
    })
    await started($, w)
    await w.clock.advance(MIN)
    expect(await tool($, `propose Spanish landing page -- ${WHY} -- 6h`)).toBe("Couldn't propose new scope for Acme Roofing: boom (HTTP 500).")
  })

  test('mm propose with no stop sends no id', LONG, async ($, on) => {
    const w = linedWorld(on, linesOk({}), { feed: stopFeed([]), bridgePins: () => ({ status: 200, body: { ok: true } }), scopeProposal: proposed })
    await started($, w)
    await w.clock.advance(MIN)
    await tool($, `propose Spanish landing page -- ${WHY} -- 6h`)
    expect(w.scopePosts.filter(p => p.url === PROPOSAL_URL)[0]?.body).not.toHaveProperty('scope_stop_id')
  })

  test('mm stop ours: recorded, with the POST OW is sent', LONG, async ($, on) => {
    const w = linedWorld(on, linesOk({}), { feed: stopFeed([lineOver()]), bridgePins: () => ({ status: 200, body: { ok: true } }), scopeStopAnswer: () => ({ status: 200, body: { ok: true, ticket_id: T2, pins: false } }) })
    await started($, w)
    await w.clock.advance(MIN)
    expect(await tool($, 'stop ours -- the same intake form, the client added fields')).toBe('Recorded: the extra time on "Intake form" is ours. The stop is answered and its pin is off.')
    const posts = w.scopePosts.filter(p => p.url === ANSWER_URL)
    expect(posts.map(p => [p.method, p.headers['Content-Type'], p.body])).toEqual([['POST', 'application/json', { ticket_id: T2, answer: 'ours', why: 'the same intake form, the client added fields' }]])
  })

  test('mm stop ours: every refusal, in the addendum\'s words, and nothing sent before the why is good', LONG, async ($, on) => {
    let answer: { status: number; body?: unknown } | 'network' = { status: 400, body: { error: 'This stop is closed.' } }
    let stops: unknown[] = [lineOver()]
    const w = linedWorld(on, linesOk({}), { feed: stopFeed(stops), bridgePins: () => ({ status: 200, body: { ok: true } }), scopeStopAnswer: () => answer })
    await started($, w)
    await w.clock.advance(MIN)
    const WHY_WORDS = 'Say in one line why the extra time is still the quoted work: mm stop ours -- <why> (10 to 300 characters).'
    expect(await tool($, 'stop ours')).toBe(WHY_WORDS)
    expect(await tool($, 'stop ours -- too short')).toBe(WHY_WORDS)
    expect(await tool($, `stop ours -- ${'x'.repeat(301)}`)).toBe(WHY_WORDS)
    expect(w.scopePosts.filter(p => p.url === ANSWER_URL)).toEqual([])
    expect(await tool($, 'stop ours -- the same intake form, more fields')).toBe('OW did not record it: This stop is closed.')
    answer = { status: 503, body: { error: 'down' } }
    expect(await tool($, 'stop ours -- the same intake form, more fields')).toBe('OW could not be reached, so nothing was recorded. Try again in a minute.')
    answer = 'network'
    expect(await tool($, 'stop ours -- the same intake form, more fields')).toBe('OW could not be reached, so nothing was recorded. Try again in a minute.')
    // an id that starts none of them
    expect(await tool($, 'stop ours 0badc0de -- the same intake form, more fields')).toBe(`None of your open stops on Acme Roofing starts with 0badc0de. Yours: ${T2.slice(0, 8)} "Intake form".`)
    // two line_over stops and no id
    stops = [lineOver(), lineOver({ line_title: 'Router rules', line_key: 'L-RTR001' }, { ticket_id: T3 })]
    w.setFeed(stopFeed(stops))
    await minutesOn(w, 6)
    expect(await tool($, 'stop ours -- the same intake form, more fields')).toBe(
      `You have 2 open stops on Acme Roofing for lines past their hours: ${T2.slice(0, 8)} "Intake form"; ${T3.slice(0, 8)} "Router rules". Say which one: mm stop ours <id8> -- <why>.`,
    )
    answer = { status: 200, body: { ok: true } }
    expect(await tool($, `stop ours ${T3.slice(0, 8)} -- the router grew by two rules, same scope`)).toBe('Recorded: the extra time on "Router rules" is ours. The stop is answered and its pin is off.')
    expect(w.scopePosts.filter(p => p.url === ANSWER_URL).at(-1)?.body.ticket_id).toBe(T3)
    // only a no_line stop
    w.setFeed(stopFeed([noLine()]))
    await minutesOn(w, 6)
    expect(await tool($, 'stop ours -- the same intake form, more fields')).toBe(
      'Your open stop on Acme Roofing is for work on no quote line, so mm stop ours does not answer it. Link the work to a line (mm line <line_key>) or record the new scope (mm propose <title> -- <why> -- <N>h).',
    )
    // none at all
    w.setFeed(stopFeed([]))
    await minutesOn(w, 6)
    expect(await tool($, 'stop ours -- the same intake form, more fields')).toBe('You have no open stop on Acme Roofing for a line past its hours, so nothing was recorded.')
    // (0.7.147) a line stop already answered beside one that pins: only the one that pins is offered and answered
    w.setFeed(stopFeed([lineOver(), lineOver({ line_title: 'Router rules', line_key: 'L-RTR001', pins: false, answer: { kind: 'ours' } }, { ticket_id: T3 })]))
    await minutesOn(w, 6)
    expect(await tool($, 'stop ours -- the same intake form, more fields')).toBe('Recorded: the extra time on "Intake form" is ours. The stop is answered and its pin is off.')
    expect(w.scopePosts.filter(p => p.url === ANSWER_URL).at(-1)?.body.ticket_id).toBe(T2)
    expect(w.prompts).toEqual([])
  })

  test('mm stop ours in a thread with no client', LONG, async ($, on) => {
    const w = world(on, { feed: stopFeed([lineOver()]) })
    await tickOnce($, w)
    expect(await tool($, 'stop ours -- the same intake form, more fields')).toBe('This thread is not linked to a client, so there is no stop to answer here.')
  })

  test('help names it', async ($, on) => {
    world(on, {})
    expect(await tool($, 'help')).toContain('"stop ours [<id8>] -- <why>"')
    expect(await tool($, 'help stop')).toContain('The why is one line, 10 to 300 characters. With two or more such stops on the client, name one: "stop ours <id8> -- <why>".')
  })
})

describe('0.7.141: the line band\'s Not now is recorded at OW (spec B5)', () => {
  test('Not now POSTs the project, this session, the label and the signal; the band hides either way', LONG, async ($, on) => {
    const w = linedWorld(on, linesOk({ line: UNMATCHED }), { notNow: () => ({ status: 201, body: { ok: true, id: 'x' } }) })
    await started($, w)
    const b = await $.ui.mount({ plugin: 'mm-bridge', surface: 'desktop', component: 'AbovePrompt', props: { ...BAND_PROPS, isCollapsed: false } })
    await b.press({ key: 'mm-line-later' })
    await b.unmount()
    const posts = w.scopePosts.filter(p => p.url === NOT_NOW_URL)
    expect(posts.map(p => [p.method, p.body])).toEqual([['POST', { project_id: ACME, session_id: SELF_CLI, task_label: TASK, signal: 'unmatched' }]])
    expect(lineButtons((await bandLines($)).buttons)).toEqual([])
  })

  test('OW unreachable: the band hides all the same, and no error is shown', LONG, async ($, on) => {
    const w = linedWorld(on, linesOk({ line: UNMATCHED }), { notNow: () => 'network' })
    await started($, w)
    const b = await $.ui.mount({ plugin: 'mm-bridge', surface: 'desktop', component: 'AbovePrompt', props: { ...BAND_PROPS, isCollapsed: false } })
    await b.press({ key: 'mm-line-later' })
    await b.unmount()
    expect(w.scopePosts.filter(p => p.url === NOT_NOW_URL).length).toBe(1)
    const after = await bandLines($)
    expect(lineButtons(after.buttons)).toEqual([])
    expect(after.lines.some(l => /not-now|could not|failed/i.test(l))).toBe(false)
  })

  test('the other answers post nothing to not-now', LONG, async ($, on) => {
    const w = linedWorld(on, linesOk({ line: UNMATCHED }))
    await started($, w)
    const b = await $.ui.mount({ plugin: 'mm-bridge', surface: 'desktop', component: 'AbovePrompt', props: { ...BAND_PROPS, isCollapsed: false } })
    await b.press({ key: 'mm-line-new' })
    await b.unmount()
    expect(w.scopePosts.filter(p => p.url === NOT_NOW_URL)).toEqual([])
  })
})
