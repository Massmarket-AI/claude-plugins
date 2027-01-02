// 0.7.177: what a client's row, its count and its card say when its thread runs on the person's own server (brief 2026-12-27).
// server-home.test.ts holds the rule itself; here is what reads the recommendation the sync stored.
//
// Every client, person, account and address below is made up.

import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import { buildQueue } from './queue'
import type { Feed, QueueItem } from './queue'
import { withCardLine } from './devices'
import { awayOffList, needingThreads, needsFor, stillAway, storedRec } from './register-pure'
import type { Last } from './register-pure'
import { ON_SERVER, markLine } from './server-home'
import type { ServerMark } from './server-home'
import {
  AWAY_REASON, OPENERS, detailLine, isNewRow, notPinnedNote, openFailureFor, paneText, pinReport, pinWhyWords, recommend, rowButtons, rowDetail, rowFor, rowGroups, rowPinsOf,
  rowPinWords, serverOpenCommand,
} from './threads'
import type { AppThread, AwayClient, Platform, Recommendation, Row } from './threads'
import { youPin, youPinText } from './you'

/** Monday 2026-10-12, 11 AM in New York. */
const NOW = Date.parse('2026-10-12T15:00:00Z')
const at = (hours: number) => new Date(NOW + hours * 3_600_000).toISOString()
const CEDAR = '33333333-3333-3333-3333-333333333333'
const BOLT = '22222222-2222-2222-2222-222222222222'
const ME = 'builder-a@example.com'
const LINK = 'https://claude.ai/code/session_01AbCdEfGhIjKlMn'

const FEED: Feed = {
  member: ME,
  role: 'builder',
  drafts: [],
  mail: [{
    message_id_key: 'm1', received_at: at(-2), sender: 'client@example.com', subject: 'Question', snippet: 'hello',
    project_id: BOLT, project_name: 'Bolt Staffing (Sam)', reply_status: 'unanswered', project_owner_email: ME,
  }],
  tickets: { due_today: [{ ticket_id: 't1', project_id: CEDAR, project_name: 'Cedar Dental', title: 'Send the intake form', due_at: at(5), due_source: 'commitment', assignee_email: ME }] },
}
const item = (projectId: string): QueueItem => {
  const it = buildQueue(FEED, NOW).find(i => i.projectId === projectId)
  if (!it) throw new Error(`no fixture item for ${projectId}`)
  return it
}

const NONE = recommend([], undefined, NOW)
const HERE: ServerMark = { how: 'here', account: 'main', link: LINK }
const OTHER: ServerMark = { how: 'other', account: 'goso', link: LINK }
const UNCHECKED: ServerMark = { how: 'unchecked', account: 'main', link: LINK }
/** The recommendation as the sync makes it: a held client's whole, any other's its own with the mark beside it. */
const held = (mark: ServerMark = HERE): Recommendation => ({ state: 'current', reason: ON_SERVER, server: mark })
const beside = (mark: ServerMark): Recommendation => ({ ...NONE, server: mark })
const last = (recs: Record<string, unknown>, over: Partial<Last> = {}): Last => ({ at: NOW, member: ME, items: [item(CEDAR)], pinned: 0, recs: recs as Last['recs'], ...over })
const row = (rec: Recommendation, projectId = CEDAR): Row => rowFor(item(projectId), rec, NOW, { needsYou: true })

describe('the recommendation as it is stored', () => {
  test('its mark comes back with it, whole, for all three', () => {
    for (const rec of [held(), beside(OTHER), beside(UNCHECKED)]) expect(storedRec(last({ [CEDAR]: rec }), CEDAR)).toEqual(rec)
  })

  test('a mark of another shape is left out, and what is not a server thread\'s link never comes back', () => {
    expect(storedRec(last({ [CEDAR]: { ...NONE, server: { how: 'gone' } } }), CEDAR)).toEqual(NONE)
    expect(storedRec(last({ [CEDAR]: { ...NONE, server: 'here' } }), CEDAR)).toEqual(NONE)
    expect(storedRec(last({ [CEDAR]: held({ how: 'here', link: 'https://example.com/code/session_01AbCdEfGhIjKlMn' }) }), CEDAR)?.server).toEqual({ how: 'here' })
    expect(storedRec(last({ [CEDAR]: held({ how: 'here', link: LINK, private: true }) }), CEDAR)?.server).toEqual({ how: 'here', private: true })
  })

  test('with no server there is no mark anywhere', () => {
    expect('server' in (storedRec(last({ [CEDAR]: NONE }), CEDAR) as object)).toBe(false)
    expect('server' in row(NONE)).toBe(false)
  })
})

describe('the row', () => {
  test('held on the server: says so once, is never new, and its button opens the thread there', () => {
    const r = row(held())
    expect(r).toMatchObject({ state: 'current', reason: ON_SERVER, fresh: false, server: HERE, extra: ON_SERVER })
    expect([r.target, r.archived, r.dormant]).toEqual([undefined, undefined, undefined])
    expect(isNewRow(r)).toBe(false)
    expect(r.title).not.toContain('no thread')
    // among the clients that have a thread, never in the group of those with none
    expect(rowGroups([r]).map(g => g.heading)).toEqual(['In a thread (1)'])
    expect(rowButtons(r)).toEqual(['open', 'drafts'])
    expect(rowDetail(r)).toBe(ON_SERVER)
    expect(paneText([r], 'Needs you now (1)', 'note').split(ON_SERVER)).toHaveLength(2)
  })

  test('held, with no link to it or a private one: nothing dead to press', () => {
    expect(rowButtons(row(held({ how: 'here' })))).toEqual(['drafts'])
    expect(rowButtons(row(held({ how: 'here', private: true })))).toEqual(['drafts'])
    // a row is state on disk: a link that is not a server thread's own is no link there either
    expect(rowButtons({ ...row(held()), server: { how: 'here', link: 'https://example.com/x' } })).toEqual(['drafts'])
    expect(rowButtons({ ...row(held()), server: { how: 'here', link: LINK, private: true } })).toEqual(['drafts'])
  })

  test('on another account, or not checked: the row it was, with the words that say why', () => {
    const plain = row(NONE)
    expect(rowButtons(plain)).toEqual(['start', 'drafts'])
    for (const [mark, words] of [[OTHER, 'also on your server, under the goso Claude account'], [UNCHECKED, "couldn't check your server"]] as const) {
      const r = row(beside(mark))
      expect(r).toEqual({ ...plain, server: mark, extra: words })
      expect(rowGroups([r]).map(g => g.heading)).toEqual(['New: no thread yet (1)'])
      expect(rowButtons(r)).toEqual(['start', 'drafts'])
      expect(paneText([r], 'Needs you now (1)', 'note').split(words)).toHaveLength(2)
    }
  })

  test("beside the row's other words, after them", () => {
    const quiet: Recommendation = { ...NONE, dormant: true, server: UNCHECKED }
    expect(rowDetail(row(quiet))).toBe("nothing from them in 6 weeks · couldn't check your server")
    // a client with a thread of its own here keeps Update
    const update: Recommendation = { state: 'update', reason: 'active 2 hours ago', target: { sid: 'local_a', title: 'Cedar', suggested: false }, server: OTHER }
    expect(rowButtons(row(update))).toEqual(['update', 'drafts'])
  })
})

describe("opening a server's thread", () => {
  test('the platform\'s own opener with the link alone, as an argument array', () => {
    for (const platform of Object.keys(OPENERS) as Platform[]) expect(serverOpenCommand(platform, LINK)).toEqual([...OPENERS[platform], LINK])
  })

  test('⛔ any other link starts nothing', () => {
    const bad = [
      undefined, null, 7, '', 'claude://claude.ai/epitaxy/local_a', 'http://claude.ai/code/session_01AbCdEfGhIjKlMn', 'https://claude.ai/code/session_01',
      `${LINK}?x=1`, `${LINK}#x`, `${LINK} --args`, `${LINK}\n`, `${LINK};open x`, `${LINK}/..`, ` ${LINK}`, 'https://claude.ai.example.com/code/session_01AbCdEfGhIjKlMn', 'file:///etc/hosts', '-a', [LINK],
    ]
    for (const link of bad) expect([link, serverOpenCommand('mac', link)]).toEqual([link, undefined])
  })

  test('a platform that is not known starts nothing', () => {
    expect(serverOpenCommand(undefined, LINK)).toBe(undefined)
    expect(serverOpenCommand('toString' as Platform, LINK)).toBe(undefined)
  })

  test("the link is taken out of an opener's own words, as the app's is", () => {
    expect(detailLine(`xdg-open: no method available for opening '${LINK}'`)).toBe("xdg-open: no method available for opening '<link>'")
    expect(openFailureFor({ at: at(-1), reason: 'exit', platform: 'linux', program: 'xdg-open', code: 3, detail: `could not open ${LINK}` }, NOW)?.detail).toBe('could not open <link>')
  })
})

describe('the count of missing client threads', () => {
  const ids = (l: Last, links: Record<string, string> = {}) => needingThreads(l, links, NOW).map(i => i.projectId)

  test('held on the server: not missing; on another account, or not checked: missing, as with no server at all', () => {
    expect(ids(last({ [CEDAR]: NONE }))).toEqual([CEDAR])
    expect(ids(last({ [CEDAR]: held() }))).toEqual([])
    expect(ids(last({ [CEDAR]: held({ how: 'here' }) }))).toEqual([])
    expect(ids(last({ [CEDAR]: held({ how: 'here', private: true }) }))).toEqual([])
    expect(ids(last({ [CEDAR]: beside(OTHER) }))).toEqual([CEDAR])
    expect(ids(last({ [CEDAR]: beside(UNCHECKED) }))).toEqual([CEDAR])
  })

  test('nor when its old thread is in another Claude profile on this computer', () => {
    const away: Recommendation = { state: 'start', reason: AWAY_REASON, away: true }
    const links = { [CEDAR]: 'local_old' }
    expect(ids(last({ [CEDAR]: away }), links)).toEqual([CEDAR])
    expect(ids(last({ [CEDAR]: { ...away, server: OTHER } }), links)).toEqual([CEDAR])
    expect(ids(last({ [CEDAR]: held() }), links)).toEqual([])
  })

  test('a client off the list counts by the away list alone, which the sync leaves a held one out of', () => {
    const a: AwayClient = { projectId: CEDAR, client: 'Cedar Dental', sid: 'local_old', listed: 'none' }
    const links = { [CEDAR]: 'local_old' }
    for (const mark of [OTHER, UNCHECKED]) expect(awayOffList(last({ [CEDAR]: beside(mark) }, { items: [], away: [a] }), links)).toEqual([a])
    expect(stillAway(last({ [CEDAR]: held() }, { items: [] }), links)).toEqual([])
    expect(awayOffList(last({ [CEDAR]: held() }, { items: [] }), links)).toEqual([])
  })
})

describe("a no-thread client's card", () => {
  const me = 'local_me'
  const world = { me, links: {}, titles: {}, claims: {}, sent: {}, chips: [], seen: {}, poller: me }
  const needs = (rec: Recommendation, links: Record<string, string> = {}) => needsFor(last({ [CEDAR]: rec }), { ...world, links }, NOW)

  test('held on the server: none, with or without an old thread of its own linked here', () => {
    expect(needs(NONE).map(n => n.kind)).toEqual(['nothread'])
    expect('server' in (needs(NONE)[0] as object)).toBe(false)
    expect(needs(held())).toEqual([])
    expect(needs(held(), { [CEDAR]: me })).toEqual([])
  })

  test('on another account, or not checked: the card, whose words and prompt each say so once', () => {
    const [plain] = needs(NONE)
    if (!plain) throw new Error('no card')
    for (const mark of [OTHER, UNCHECKED]) {
      const [n] = needs(beside(mark))
      if (!n) throw new Error('no card')
      expect(n).toEqual({ ...plain, server: mark })
      const card = withCardLine(n, NOW)
      const line = markLine(mark, 'Cedar Dental')
      expect(card.tldr).toBe(`${plain.tldr}\n${line}`)
      expect(card.prompt).toBe(`${plain.prompt}\n\n${line}`)
    }
    expect(withCardLine(plain, NOW)).toBe(plain)
  })
})

describe('the words of a pin on the server', () => {
  test("the row's own words, for both, and pinned there reads as pinned", () => {
    expect(rowPinWords({ pinned: true })).toBe('pinned')
    expect(rowPinWords({ pinned: false, why: 'server' })).toBe('not pinned on your server yet')
    expect(rowPinWords({ pinned: false, why: 'server_unknown' })).toBe("your server didn't say whether it's pinned")
  })

  test('after words that already say it is not pinned, no half of a sentence is left', () => {
    expect(pinWhyWords({ pinned: false, why: 'server' })).toBe('not pinned on your server yet')
    expect(pinWhyWords({ pinned: false, why: 'server_unknown' })).toBe("your server didn't say whether it's pinned")
    expect(pinWhyWords({ pinned: false, why: 'person_unpinned' })).toBe('you unpinned it')
    expect(pinWhyWords({ pinned: false, why: 'unknown' })).toBe('')
    const note = (why: string) => notPinnedNote([{ client: 'Cedar Dental', pin: { pinned: false, why } }])
    expect(note('server')).toBe('Not pinned here: Cedar Dental (not pinned on your server yet).')
    expect(note('server_private')).toBe('')
    expect(note('server_unknown')).toBe("Not pinned here: Cedar Dental (your server didn't say whether it's pinned).")
    expect(note('unknown')).toBe('Not pinned here: Cedar Dental (no reason on record).')
    expect(notPinnedNote([{ client: 'Cedar Dental', pin: { pinned: true } }])).toBe('')
    expect(youPinText(youPin({ pinned: false, why: 'server' }))).toBe('needs a pin: not pinned on your server yet')
    expect(youPinText(youPin({ pinned: false, why: 'person_unpinned' }))).toBe('needs a pin: you unpinned it')
  })
})

describe("this computer's own pin report", () => {
  const thread: AppThread = { sessionId: 'local_old', title: 'Cedar', pinned: true }
  const report = (over: Partial<Parameters<typeof pinReport>[0]> = {}) =>
    pinReport({
      now: NOW, listed: [item(CEDAR)], links: {}, thread: () => undefined, hidden: () => false, stayedOff: new Set<string>(), capped: new Set<string>(),
      byUs: () => true, client: () => 'Cedar Dental', ...over,
    })
  const there = new Set([CEDAR])
  const links = { [CEDAR]: 'local_old' }

  test('says nothing of a client held on the server, where it said it had no thread', () => {
    expect(report().items.map(i => [i.project_id, i.why_not])).toEqual([[CEDAR, 'no_thread']])
    expect(report({ checkedOff: there })).toMatchObject({ items: [], extra: [] })
    // nor for an old thread of it in another Claude profile here
    expect(report({ links, elsewhere: () => true }).items.map(i => i.why_not)).toEqual(['no_thread'])
    expect(report({ checkedOff: there, links, elsewhere: () => true })).toMatchObject({ items: [], extra: [] })
  })

  test('an old thread of it still pinned here is a pinned thread like any other: named, never as missing', () => {
    const r = report({ checkedOff: there, links, thread: () => thread })
    expect([r.items, r.extra]).toEqual([[], [{ project_id: CEDAR, client: 'Cedar Dental', by: 'bridge' }]])
  })

  test('⛔ (0.7.185) a client whose thread waits on an armed run is said, as queued; it is no row and no count here', () => {
    const r = report({ queued: there, links, thread: () => ({ ...thread, pinned: false }) })
    expect(r.items.map(i => [i.project_id, i.kind, i.pinned, i.why_not])).toEqual([[CEDAR, 'queued', false, 'unknown']])
    expect(r.items[0]?.due_at).toBe(report({ links, thread: () => thread }).items[0]?.due_at)
    expect(rowPinsOf(r)).toEqual({})
    // pinned all the same: a pinned thread like any other, as before
    const kept = report({ queued: there, links, thread: () => thread })
    expect([kept.items, kept.extra.length]).toEqual([[], 1])
    // a question of its own calls the person to it, queued or not
    const asks = report({ queued: there, waiting: new Map([[CEDAR, 'local_old']]), links, thread: () => thread })
    expect(asks.items.map(i => [i.kind, i.pinned])).toEqual([['waiting', true]])
    // on the person's server: that report's to say
    expect(report({ queued: there, checkedOff: there, links, thread: () => ({ ...thread, pinned: false }) }).items).toEqual([])
  })
})
