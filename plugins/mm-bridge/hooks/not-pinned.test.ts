// 0.7.181: the person's own computer calls out a client that needs them and is pinned nowhere (not-pinned.ts).
//
// Rob, 2026-12-27: "maybe we can make their pinned remote control thread on their local machine get their attention when something is not
// pinned since it has the side panel." And: "need to make sure the bridge is aware of server threads and which are pinned even if it cant
// load on my mac when i have a server thread in remote control so that its counts alerts and resource management work properly".
//
// Every client, person, device and thread below is made up.

import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import { planAlerts } from './alerts'
import { profileHash } from './here'
import { hubName, hubOf } from './hub-name'
import { listUnread, notPinnedAlert, notPinnedKept, notPinnedLeft, notPinnedNow, notPinnedSection, notPinnedStep, serverUnread } from './not-pinned'
import type { NotPinnedAsk } from './not-pinned'
import type { QueueItem } from './queue'
import type { Last } from './register-pure'
import { rcPlan } from './rc'
import type { ServerHome } from './server-home'
import { pinnedThere, serverPins } from './server-pins'
import { youPace } from './you'
import { BOLT, CEDAR, HOUR, LONG, NOW, SELF, ago, buttons, cedarAlone, feed, lines, minutesOn, mm, pane, thread, tickOnce, world, ACME, PAIRS } from './register-world.test-helper'

const MINE = 'aaaaaaaaaaa1'
const HEL = 'bbbbbbbbbbb3'
const HUB = 'local_hub'
const HUB_NAME = 'Remote Control: Mac'
const LINK = 'https://claude.ai/code/session_01MadeUpForThisTest'
const ENV = { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', HOME: '/home/someone', CLAUDE_CODE_ACCOUNT_UUID: 'acct-b', CLAUDE_CODE_ORGANIZATION_UUID: 'org-b' }
const HERE = await profileHash('acct-b/org-b')
type Rec = Record<string, unknown>
type On = Parameters<typeof world>[0]
type Opts = NonNullable<Parameters<typeof world>[1]>
type W = ReturnType<typeof world>

const mac = (over: Rec = {}): Rec => ({ name: 'Builder A', machine_id: MINE, label: 'Mac aaaaaa', role: 'computer', platform: 'darwin', state: 'in_use', current: true, reported_at: ago(0.1), items: [], ...over })
const server = (row: Rec, at = ago(0.1)): Rec => ({ ...mac(), machine_id: HEL, label: 'Server bbbbbb', role: 'server', platform: 'linux', current: false, reported_at: at, items: [{ project_id: CEDAR, client: 'Cedar Dental', pinned: true, why_not: null, profile_key: HERE, account: 'goso', link: LINK, ...row }], extra: [] })
const nowIso = (w: W) => new Date(w.clock.now()).toISOString()

function heard(on: On) {
  const notes: string[] = []
  const plays: unknown[] = []
  on('ui.notify', (_$, e) => {
    notes.push(e.text)
    return { value: { isSent: true as const, channel: 'client' as const } }
  })
  on('audio.play', (_$, e) => {
    plays.push(e.clip)
    return { value: undefined }
  })
  return { notes: () => notes.filter(t => t.includes('not pinned')), all: () => notes, plays }
}
/** Cedar's task due today, its thread on the server as `row` says, this computer's own thread the Remote Control one. `row` null: no server. */
function home(on: On, row: { now: Rec | null | 'down' }, over: Opts = {}): W {
  const w: W = world(on, {
    tools: 'start', feed: cedarAlone(), machineId: MINE, env: ENV, self: thread(SELF, HUB_NAME, 0), startMissing: false,
    pinsRead: () => (row.now === 'down' ? { status: 503, body: {} } : { status: 200, body: { ok: true, reports: [], devices: [mac({ reported_at: nowIso(w) }), ...(row.now ? [server(row.now, nowIso(w))] : [])] } }),
    ...over, store: { 'mm.folder': { dir: '/work' }, ...(over.store ?? {}) },
  })
  return w
}
const said = (w: W) => (w.stored['mm.last'] as Last).notPinned?.rows ?? []
const kept = (w: W) => notPinnedKept(w.stored['mm.notPinned'])
const hub = (w: W, sid = SELF) => w.threads.get(sid) as { title: string; pinned: boolean }

const item = (pid: string, client: string, over: Partial<QueueItem> = {}): QueueItem => ({ projectId: pid, client, dueAt: NOW + HOUR, clientDue: NOW + HOUR, ...over }) as QueueItem
const ask = (over: Partial<NotPinnedAsk>): NotPinnedAsk => ({ items: [item(CEDAR, 'Cedar Dental')], rowPins: { [CEDAR]: { pinned: false, why: 'no_thread' } }, recs: {}, home: undefined, skip: () => false, pinnedHere: () => false, now: NOW, ...over })
const held = (over: Rec): ServerHome => ({ key: HERE, threads: { [CEDAR]: { key: HERE, account: 'goso', link: LINK, seen: NOW, ...over } } }) as unknown as ServerHome
const why = (o: Partial<NotPinnedAsk>) => notPinnedNow(ask(o)).map(r => r.why)

describe('which clients, and why', () => {
  test('each reason in plain words', () => {
    const pin = (w: string) => ({ [CEDAR]: { pinned: false, why: w } }) as unknown as NotPinnedAsk['rowPins']
    expect(why({})).toEqual(['no thread yet'])
    expect(why({ home: { key: HERE, threads: {} } as unknown as ServerHome })).toEqual(['no thread here or on your server'])
    expect(why({ recs: { [CEDAR]: { state: 'start', reason: 'x', away: true } } })).toEqual(['its thread is in another Claude profile'])
    expect(why({ home: held({ pinned: false }), rowPins: pin('server') })).toEqual(['on your server, not pinned there'])
    expect(why({ home: held({}), rowPins: pin('server_unknown') })).toEqual(["on your server, which hasn't said it is pinned"])
    expect(why({ home: held({ off: true }), rowPins: pin('no_thread') })).toEqual(['its thread on your server is turned off'])
    expect(why({ home: held({ key: 'f'.repeat(16) }), rowPins: pin('no_thread') })).toEqual(['on your server, under the goso Claude account'])
    expect(why({ home: held({ seen: NOW - 3 * HOUR }), rowPins: pin('no_thread') })).toEqual(["couldn't check its thread on your server"])
    expect(why({ rowPins: pin('refused') })).toEqual(['the app refused the pin'])
    expect(why({ rowPins: pin('unseen') })).toEqual(["its thread here can't be seen"])
    expect(why({ rowPins: pin('write_cap') })).toEqual(['its thread here is not pinned'])
  })

  test('⛔ (0.7.191) a private thread there that needs them and has no pin is called out like any other', () => {
    expect(why({ home: held({ private: true, pinned: false }), rowPins: { [CEDAR]: { pinned: false, why: 'server' } } })).toEqual(['on your server, not pinned there'])
  })

  test('⛔ never a thread whose server said nothing of its pin, one of Massmarket\'s own, one they unpinned, or one that is pinned', () => {
    expect(why({ home: held({ private: true }), rowPins: { [CEDAR]: { pinned: false, why: 'server_private' } } })).toEqual([])
    expect(why({ skip: () => true })).toEqual([])
    expect(why({ items: [item(CEDAR, 'Cedar Dental', { internal: true })] })).toEqual([])
    expect(why({ rowPins: { [CEDAR]: { pinned: false, why: 'person_unpinned' } } })).toEqual([])
    expect(why({ rowPins: { [CEDAR]: { pinned: true } } })).toEqual([])
    expect(why({ pinnedHere: () => true })).toEqual([])
  })

  test('⛔ (0.7.187) one the pin list left out: held off with its reason, else named as anything unpinned is, never silent', () => {
    expect(why({ rowPins: {} })).toEqual(['left off the pin list, no reason on record'])
    expect(why({ rowPins: {}, pinnedHere: () => true })).toEqual([])
    expect(why({ rowPins: {}, held: { [CEDAR]: ' queued, reports 4:15 PM' } })).toEqual([])
    const left = (o: Partial<NotPinnedAsk>) => notPinnedLeft(ask(o)).map(r => `${r.client}: ${r.why}`)
    expect(left({ rowPins: {}, held: { [CEDAR]: ' queued, reports 4:15 PM' } })).toEqual(['Cedar Dental: queued, reports 4:15 PM'])
    expect(left({ rowPins: { [CEDAR]: { pinned: false, why: 'person_unpinned' } } })).toEqual(['Cedar Dental: you unpinned it'])
    // named elsewhere, pinned, or the person's own: not said twice
    expect(left({})).toEqual([])
    expect(left({ rowPins: { [CEDAR]: { pinned: true } } })).toEqual([])
    expect(left({ rowPins: {}, held: { [CEDAR]: 'queued' }, skip: () => true })).toEqual([])
    expect(left({ rowPins: { [CEDAR]: { pinned: false, why: 'server_private' } } })).toEqual([])
  })

  test('the most urgent first', () => {
    const rows = notPinnedNow(ask({ items: [item(CEDAR, 'Cedar Dental', { dueAt: NOW + 9 * HOUR, clientDue: NOW + 9 * HOUR }), item(BOLT, 'Bolt')], rowPins: { [CEDAR]: { pinned: false }, [BOLT]: { pinned: false } } }))
    expect(rows.map(r => r.client)).toEqual(['Bolt', 'Cedar Dental'])
  })
})

describe('20 minutes in a row, once an episode', () => {
  const row = { projectId: CEDAR, client: 'Cedar Dental', why: 'no thread yet' }
  const run = (minutes: number[], tell = true) => {
    let was = notPinnedKept(undefined)
    return minutes.map(m => {
      const s = notPinnedStep(was, m < 0 ? [] : [row], NOW + Math.abs(m) * 60_000, tell)
      was = notPinnedKept(JSON.parse(JSON.stringify(s.next)))
      return `${s.shown.length}${s.joined.length}${s.tell.length}`
    })
  }
  test('shown and told at 20 minutes, told once; a new episode waits and tells again', () => {
    expect(run([0, 5, 10, 15, 20, 25, -30, 35, 40, 45, 50, 55])).toEqual(['000', '000', '000', '000', '111', '100', '000', '000', '000', '000', '000', '111'])
  })
  test('a computer that slept starts the 20 minutes again; one already told stays shown', () => {
    expect(run([0, 5, 90, 95, 100, 105, 110, 300])).toEqual(['000', '000', '000', '000', '000', '000', '111', '100'])
  })
  test('alerts that may not go now are told later', () => {
    expect(run([0, 10, 20], false)).toEqual(['000', '000', '110'])
  })
  test('several at once make one notification', () => {
    expect(notPinnedAlert([row])).toBe('Cedar Dental needs you and is not pinned: no thread yet.')
    expect(notPinnedAlert(['A', 'B', 'C', 'D'].map(client => ({ ...row, client })))).toBe('4 clients need you and are not pinned: A, B, C and 1 more.')
  })
})

describe('the Remote Control thread\'s name', () => {
  test('the count once, updated, taken off; the person\'s own words kept', () => {
    const n = (title: string, loose: number) => hubName(title, { loose })
    expect(n(HUB_NAME, 2)).toBe(`${HUB_NAME} · 2 not pinned`)
    expect(n(`${HUB_NAME} · 2 not pinned`, 3)).toBe(`${HUB_NAME} · 3 not pinned`)
    expect(n(`${HUB_NAME} · 2 not pinned · 2 not pinned`, 0)).toBe(HUB_NAME)
    expect(n('Remote Control: my words · 2 not pinned', 1)).toBe('Remote Control: my words · 1 not pinned')
    expect(n(HUB_NAME, 0)).toBe(HUB_NAME)
  })
  test('the whole state: worst first, only what is not zero, replaced whole', () => {
    expect(hubName(HUB_NAME, { late: 3, loose: 2, need: 11 })).toBe(`${HUB_NAME} · 3 late · 2 not pinned · 11 need you`)
    expect(hubName(`${HUB_NAME} · 3 late · 2 not pinned · 11 need you`, { late: 0, loose: 0, need: 1, unread: true })).toBe(`${HUB_NAME} · 1 needs you · server not checked`)
    expect(hubName(`${HUB_NAME} · 1 needs you · server not checked`, { late: 0, loose: 0, need: 0 })).toBe(HUB_NAME)
  })
  test('exactly one open thread of that name, or none', () => {
    const [a, b] = [thread('a', HUB_NAME, 1), thread('b', 'Remote Control: Windows', 1)]
    expect(hubOf([a, thread('c', 'Cedar intake', 1)])?.sessionId).toBe('a')
    expect(hubOf([a, b])).toBeUndefined()
    expect(hubOf([a, { ...b, isArchived: true }])?.sessionId).toBe('a')
    expect(hubOf([thread('c', 'About Remote Control: x', 1)])).toBeUndefined()
  })
})

describe('the section', () => {
  test('what could not be read is said; nothing to say draws nothing', () => {
    expect(notPinnedSection({ at: NOW, notPinned: { rows: [] } })).toBeNull()
    expect(notPinnedSection(null)).toBeNull()
    expect(notPinnedSection({ at: NOW, error: 'x', notPinned: { rows: [] } })?.note).toContain("Onboarding Wizard couldn't be read")
    expect(notPinnedSection({ at: NOW, notPinned: { rows: [], server: NOW } })?.note).toContain('Not checked on your server since')
  })
})

describe('the bridge itself', () => {
  test('on the server and not pinned there: after 20 minutes a row, one notification with the sound, and the thread\'s name and pin; then all of it back', LONG, async ($, on) => {
    const ear = heard(on)
    const row: { now: Rec | null } = { now: { pinned: false } }
    const w = home(on, row)
    await tickOnce($, w)
    await minutesOn(w, 14)
    expect([said(w), ear.notes(), hub(w).title]).toEqual([[], [], `${HUB_NAME} · 1 needs you`])
    expect(Object.keys(kept(w).clients)).toEqual([CEDAR])
    await minutesOn(w, 14)
    expect(said(w)).toEqual([{ projectId: CEDAR, client: 'Cedar Dental', why: 'on your server, not pinned there' }])
    expect(ear.notes()).toEqual(['Cedar Dental needs you and is not pinned: on your server, not pinned there.'])
    expect(ear.plays).toHaveLength(1)
    expect(hub(w)).toMatchObject({ title: `${HUB_NAME} · 1 not pinned · 1 needs you`, pinned: true })
    const ui = await pane($)
    const drawn = await lines(ui)
    expect(drawn[0]).toBe('Needs you, not pinned (1)')
    expect(drawn[1]).toBe('Cedar Dental: on your server, not pinned there')
    // the person takes the pin off and renames it: both are theirs
    hub(w).pinned = false
    hub(w).title = 'Remote Control: my Mac'
    await minutesOn(w, 20)
    expect(hub(w)).toMatchObject({ title: 'Remote Control: my Mac · 1 not pinned · 1 needs you', pinned: false })
    expect(ear.notes()).toHaveLength(1)
    // pinned there now: over
    row.now = { pinned: true }
    await minutesOn(w, 20)
    expect(said(w)).toEqual([])
    expect(kept(w)).toMatchObject({ clients: {} })
    expect(hub(w).title).toBe('Remote Control: my Mac · 1 needs you')
    expect((await lines(ui))[0]).not.toContain('not pinned')
  })

  test('⛔ (0.7.187) from the first sync on, `mm status` names it: never "none" while the 20 minutes run', LONG, async ($, on) => {
    const w = home(on, { now: { pinned: false } })
    await tickOnce($, w)
    expect(said(w)).toEqual([])
    expect((w.stored['mm.last'] as Last).notPinned?.soon?.map(r => r.client)).toEqual(['Cedar Dental'])
    expect(await mm($, 'status')).toContain('needs you, not pinned: Cedar Dental (on your server, not pinned there; found in the last 20 minutes)')
  })

  test('no thread anywhere: the row offers its own Start', LONG, async ($, on) => {
    heard(on)
    const w = home(on, { now: null })
    await tickOnce($, w)
    await minutesOn(w, 28)
    expect(said(w).map(r => r.why)).toEqual(['no thread yet'])
    const ui = await pane($)
    expect((await lines(ui))[1]).toBe('Cedar Dental: no thread yet')
    expect((await buttons(ui)).filter(b => b[0].startsWith('mm-notpinned:'))).toEqual([[`mm-notpinned:${CEDAR}:start`, 'Start thread']])
  })

  test('alerts off: no notification and no sound, and the rest as before', LONG, async ($, on) => {
    const ear = heard(on)
    const w = home(on, { now: { pinned: false } }, { store: { 'mm.alerts': { on: false } } })
    await tickOnce($, w)
    await minutesOn(w, 28)
    expect([ear.notes(), ear.plays]).toEqual([[], []])
    expect(hub(w).title).toBe(`${HUB_NAME} · 1 not pinned · 1 needs you`)
  })

  test('⛔ two threads of the name: neither is touched, and the notification still goes', LONG, async ($, on) => {
    const ear = heard(on)
    const w = home(on, { now: { pinned: false } }, { threads: [thread(HUB, 'Remote Control: Windows', 1)] })
    await tickOnce($, w)
    await minutesOn(w, 28)
    expect([hub(w).title, hub(w, HUB).title, hub(w, HUB).pinned]).toEqual([HUB_NAME, 'Remote Control: Windows', false])
    expect(ear.notes()).toHaveLength(1)
  })

  test('⛔ a person with no server and nothing that needs them: no record, no name, no pin, no sound', LONG, async ($, on) => {
    const ear = heard(on)
    const w = home(on, { now: null }, { feed: feed({ drafts: [], mail: [], tickets: {} }) })
    await tickOnce($, w)
    await minutesOn(w, 28)
    expect(w.stored['mm.notPinned']).toBeUndefined()
    expect((w.stored['mm.last'] as Last).notPinned).toEqual({ rows: [], kept: true })
    expect(hub(w)).toMatchObject({ title: HUB_NAME, pinned: false })
    expect(ear.notes()).toEqual([])
    expect((await lines(await pane($))).join('\n')).not.toMatch(/not pinned|Not checked/)
  })

  test('⛔ the server\'s report that could not be read is said in the section, never drawn as nothing', LONG, async ($, on) => {
    heard(on)
    const row: { now: Rec | 'down' } = { now: { pinned: true } }
    const w = home(on, row)
    await tickOnce($, w)
    await minutesOn(w, 6)
    row.now = 'down'
    await minutesOn(w, 25)
    expect((await lines(await pane($))).slice(0, 2)).toEqual(['Needs you, not pinned', expect.stringContaining('Not checked on your server since')])
  })
})

describe('a client pinned on the server is counted and called out here', () => {
  const last = (w: W) => w.stored['mm.last'] as Last
  const pinCount = (rowPins: NotPinnedAsk['rowPins'], there: boolean, here: boolean) => pinnedThere(rowPins, () => there, () => here)

  test('counted once: not one pinned here too, and not on a report an hour old', () => {
    const pins = { [CEDAR]: { pinned: true }, [BOLT]: { pinned: false } }
    expect([pinCount(pins, true, false), pinCount(pins, true, true), pinCount(pins, false, false)]).toEqual([1, 0, 0])
  })

  test('its pin alerts when it is new, with the sig a pin here has; one pinned already is on record quietly', () => {
    const it = item(CEDAR, 'Cedar Dental')
    const o = { items: [it], rowPins: { [CEDAR]: { pinned: true as const } }, had: undefined, there: () => true, pin: () => ({ pid: CEDAR, sid: '', client: 'Cedar Dental', sig: 'task:1', text: 'Pinned for you: Cedar' }) }
    const now = serverPins({ ...o, was: { [CEDAR]: { pinned: false } } })
    expect(now).toEqual([{ pid: CEDAR, sid: '', client: 'Cedar Dental', sig: 'task:1', there: true, text: 'Pinned for you: Cedar · on your server' }])
    const seen = { pins: { [CEDAR]: { sig: 'task:1', at: NOW } }, packages: [], at: NOW }
    // (it moves here and back: the sig is on record)
    expect(planAlerts(seen, { now: NOW, quiet: false, on: true, pins: now, ready: [] }).notify).toEqual([])
    expect(serverPins({ ...o, was: { [CEDAR]: { pinned: true } } })[0]).toMatchObject({ calm: true })
    expect(serverPins({ ...o, was: undefined })[0]).toMatchObject({ calm: true })
    expect(serverPins({ ...o, there: () => false, was: {} })).toEqual([])
  })

  test('pinned there from the start: counted, no alert; pinned there later: one notification with the sound, naming the client, never again', LONG, async ($, on) => {
    const ear = heard(on)
    const row: { now: Rec } = { now: { pinned: true } }
    const w = home(on, row)
    await tickOnce($, w)
    await minutesOn(w, 12)
    expect(last(w).pinned).toBe(1)
    expect([ear.all(), ear.plays]).toEqual([[], []])
    row.now = { pinned: false }
    await minutesOn(w, 12)
    expect(last(w).pinned).toBe(0)
    // the record of it is gone by hand, as if this were another item of the client's
    ;(last(w).alerted as { pins: Rec }).pins = {}
    row.now = { pinned: true }
    await minutesOn(w, 12)
    expect(ear.all().filter(t => t.startsWith('Pinned for you:'))).toHaveLength(1)
    expect(ear.all()[0]).toMatch(/Cedar Dental.* · on your server$/)
    row.now = { pinned: false }
    await minutesOn(w, 12)
    row.now = { pinned: true }
    await minutesOn(w, 12)
    expect(ear.all().filter(t => t.startsWith('Pinned for you:'))).toHaveLength(1)
    expect(hub(w).title).toBe(`${HUB_NAME} · 1 needs you`)
    // no rename when nothing changed
    const names = w.calls.filter(c => c.tool === 'set_session_title').length
    await minutesOn(w, 12)
    expect(w.calls.filter(c => c.tool === 'set_session_title')).toHaveLength(names)
  })

  test('⛔ (0.7.188) late is a client\'s: a day past its date a client is counted late in the name, the person\'s own project only as needing them', LONG, async ($, on) => {
    heard(on)
    const w = home(on, { now: { pinned: true } }, { feed: { ...cedarAlone(), role: 'founder' } as never })
    await w.clock.advance(3 * 24 * HOUR)
    await tickOnce($, w)
    await minutesOn(w, 12)
    expect(hub(w).title).toBe(`${HUB_NAME} · 1 late · 1 needs you`)
    expect(last(w).own).toBeUndefined()
  })
  test('⛔ (0.7.188) and the same item in a project of the person\'s own: behind, never late', LONG, async ($, on) => {
    heard(on)
    const w = home(on, { now: { pinned: true } }, { feed: { ...cedarAlone(), role: 'founder', projects: [{ project_id: CEDAR, name: 'Cedar Dental', why: ['pm_all'], owner_private: true }] } as never })
    await w.clock.advance(3 * 24 * HOUR)
    await tickOnce($, w)
    await minutesOn(w, 12)
    expect(hub(w).title).toBe(`${HUB_NAME} · 1 needs you`)
    expect(last(w).own).toEqual([CEDAR])
    const it = last(w).items[0] as QueueItem
    expect([youPace(it, w.clock.now()).level, youPace(it, w.clock.now(), true)]).toEqual(['red', { level: 'amber', words: 'past its own date' }])
  })

  test('the server\'s report is read at every sync while it reported in the last hour; with no server, as before', LONG, async ($, on) => {
    heard(on)
    const reads: number[] = []
    const row: { now: Rec | null } = { now: { pinned: true } }
    const w = home(on, row, { pinsRead: () => {
      reads.push(w.clock.now())
      return { status: 200, body: { ok: true, reports: [], devices: [mac({ reported_at: nowIso(w) }), ...(row.now ? [server(row.now, nowIso(w))] : [])] } }
    } })
    await tickOnce($, w)
    await minutesOn(w, 21)
    const gaps = reads.slice(1).map((at, i) => (at - (reads[i] as number)) / 60_000)
    expect(gaps.length).toBeGreaterThanOrEqual(3)
    expect(Math.max(...gaps)).toBeLessThanOrEqual(6)
    row.now = null
    await minutesOn(w, 10)
    reads.length = 0
    await minutesOn(w, 21)
    expect(reads).toHaveLength(0)
  })

  test('a server that could not be checked is said in the name', LONG, async ($, on) => {
    heard(on)
    const row: { now: Rec | 'down' } = { now: { pinned: true } }
    const w = home(on, row)
    await tickOnce($, w)
    await minutesOn(w, 6)
    row.now = 'down'
    await minutesOn(w, 12)
    expect(hub(w).title).toContain(' · server not checked')
    expect(hub(w).title).not.toContain('Cedar')
  })
})

describe('the Remote Control thread keeps its Remote Control', () => {
  test('⛔ on, whoever switched it on, pinned or not, with no place left: never switched off; any other thread is', () => {
    const view = (sid: string, title: string) => ({ sid, title, pinned: false, on: true, activity: ago(9), running: false })
    const plan = rcPlan([view('hub', HUB_NAME), view('other', 'Cedar intake')], { hub: { at: 1 }, other: { at: 1 } }, 0, NOW, { refused: new Set<string>(), by: 'p' } as never)
    expect(plan.off).toEqual(['other'])
  })
})

describe('the store reads of an idle thread', () => {
  const idle = (on: On) => {
    heard(on)
    return world(on, {
      feed: feed(),
      threads: [thread('local_acme', 'Acme Roofing', 3), thread('local_bolt', 'Bolt Staffing', 5), thread('local_cedar', 'Cedar Dental', 6)],
      store: { 'mm.threads': PAIRS, 'mm.links': { [ACME]: 'local_acme', [BOLT]: 'local_bolt', [CEDAR]: 'local_cedar' } },
    })
  }
  const reads = (w: W) => w.storeCalls.getKeys['mm.notPinned'] ?? 0

  test('nothing unpinned: the record is never read; after a sync record that does not say, it is read once', LONG, async ($, on) => {
    const w = idle(on)
    await tickOnce($, w)
    await minutesOn(w, 20)
    expect([(w.stored['mm.last'] as Last).notPinned?.rows, reads(w), w.stored['mm.notPinned']]).toEqual([[], 0, undefined])
    // (as a pass while paused, or the version before, leaves it)
    delete (w.stored['mm.last'] as Partial<Last>).notPinned
    await minutesOn(w, 20)
    expect(reads(w)).toBe(1)
  })
})

describe('0.7.184: mm status says which clients are pinned nowhere, as the side panel does', () => {
  const ROWS = [{ projectId: CEDAR, client: 'Cedar Dental', why: 'no thread here or on your server' }, { projectId: BOLT, client: 'Bolt Staffing', why: 'on your server, not pinned there' }]
  const BOTH = 'needs you, not pinned: Cedar Dental (no thread here or on your server); Bolt Staffing (on your server, not pinned there)'
  /** The status of a computer whose last sync left this on record, its lines. */
  const status = async ($: Parameters<typeof mm>[0], on: On, last: Rec | null, more: Rec = {}): Promise<{ w: W; at: number; all: string[]; line?: string }> => {
    const w = world(on, { env: ENV, store: { ...(last ? { 'mm.last': { at: NOW - HOUR / 6, member: 'x', items: [], pinned: 0, recs: {}, ...last } } : {}), ...more } })
    const all = (await mm($, 'status')).split('\n')
    const at = all.findIndex(l => l.startsWith('needs you, not pinned'))
    return { w, at, all, ...(at < 0 ? {} : { line: all[at] }) }
  }

  test('mm status: each client pinned nowhere and why, right under the last sync, with no read of its own', LONG, async ($, on) => {
    const { w, at, all, line } = await status($, on, { notPinned: { rows: ROWS } })
    expect(line).toBe(BOTH)
    expect(all[at - 1]).toMatch(/^last sync: /)
    expect(w.storeCalls.getKeys['mm.notPinned']).toBeUndefined()
  })

  test('mm status: "none" when a sync checked and found none', LONG, async ($, on) => {
    expect((await status($, on, { notPinned: { rows: [] } })).line).toBe('needs you, not pinned: none')
  })

  test('⛔ (0.7.187) mm status: one just found, and one held off, are named with why; "none" stands alone only for nobody', LONG, async ($, on) => {
    const { line } = await status($, on, { notPinned: { rows: [], soon: [ROWS[1]], left: [{ projectId: CEDAR, client: 'Cedar Dental', why: 'you unpinned it' }] } })
    expect(line).toBe('needs you, not pinned: Bolt Staffing (on your server, not pinned there; found in the last 20 minutes) · held off: Cedar Dental (you unpinned it)')
  })

  test('mm status: what could not be read, after the clients on the same line', LONG, async ($, on) => {
    expect((await status($, on, { notPinned: { rows: ROWS, server: NOW - HOUR } })).line).toBe(`${BOTH} · ${serverUnread(NOW - HOUR)}`)
  })

  test('mm status: what could not be read and no client: the note alone, never "none"', LONG, async ($, on) => {
    const { line } = await status($, on, { error: 'HTTP 503', notPinned: { rows: [] } })
    expect(line).toBe(`needs you, not pinned: ${listUnread(NOW - HOUR / 6)}`)
    expect(line).not.toContain('none')
  })

  test('mm status: no such line while the bridge is paused here', LONG, async ($, on) => {
    const { all, line } = await status($, on, { notPinned: { rows: ROWS } }, { 'mm.paused': true })
    expect(all.some(l => l.startsWith('last sync: '))).toBe(true)
    expect(line).toBeUndefined()
  })

  test('mm status: nor before the first sync', LONG, async ($, on) => {
    expect((await status($, on, null)).line).toBeUndefined()
  })

  test('mm status: nor from a sync that never checked', LONG, async ($, on) => {
    expect((await status($, on, {})).line).toBeUndefined()
  })

  test('mm status: nor in a thread over SSH, where the list is not this person\'s computer\'s', LONG, async ($, on) => {
    world(on, { env: { ...ENV, CLAUDE_SSH_CHILD: '1' }, store: { 'mm.last': { at: NOW, member: 'x', items: [], pinned: 0, recs: {}, notPinned: { rows: ROWS } } } })
    expect(await mm($, 'status')).not.toContain('needs you, not pinned')
  })
})
