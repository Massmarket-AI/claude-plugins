// 0.7.177: a client whose thread runs on the person's own server, in the sync and everything that reads it.
//
// Rob, 2026-12-27: "the bridge should still be running and showing data properly in side panel no matter where work is running" and
// "the start missing threads should be accurate no matter if the client threads are open on my mac or the server, it needs to be based
// off the profile im in and should count what is pinned in the profile im signed in on".
//
// Every client, person, device and thread below is made up.

import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import { profileHash } from './here'
import type { Last, Pin } from './register-pure'
import { INTERNAL_OPS, SELF_FUNNEL } from './queue'
import { ON_SERVER, QUEUED_THERE, heldWith, holdOf, queuedThere, readHome, readMark, serverRows, serverThreads } from './server-home'
import type { ServerHome } from './server-home'
import {
  CEDAR, HOUR, LONG, ME, NOW, PROFILE_A, PROFILE_B, SELF, ago, bandLines, buttonsOf, cedarAlone, feed, kickoffsOf, lines, minutesOn, mm, pane, profileRec, rowsAsBefore, sessionCalls, starts, thread, tickOnce, tool,
  world,
} from './register-world.test-helper'

const MINE = 'aaaaaaaaaaa1'
const HEL = 'bbbbbbbbbbb3'
const OLD = 'local_cedar1'
const LINK = 'https://claude.ai/code/session_01MadeUpForThisTest'
const ENV = { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', HOME: '/home/someone', CLAUDE_CODE_ACCOUNT_UUID: 'acct-b', CLAUDE_CODE_ORGANIZATION_UUID: 'org-b' }
const HERE = await profileHash('acct-b/org-b')
const OTHER = await profileHash('acct-a/org-a')
type Rec = Record<string, unknown>
type On = Parameters<typeof world>[0]
type Opts = NonNullable<Parameters<typeof world>[1]>
type W = ReturnType<typeof world>

const mac = (over: Rec = {}): Rec => ({ name: 'Builder A', machine_id: MINE, label: 'Mac aaaaaa', role: 'computer', platform: 'darwin', state: 'in_use', current: true, reported_at: ago(0.1), items: [], ...over })
const server = (row: Rec | null, over: Rec = {}): Rec => ({ ...mac(), machine_id: HEL, label: 'Server bbbbbb', role: 'server', platform: 'linux', current: false, items: row ? [{ project_id: CEDAR, client: 'Cedar Dental', pinned: true, why_not: null, ...row }] : [], extra: [], ...over })
const answer = (...devices: Rec[]) => ({ status: 200, body: { ok: true, reports: [], devices } })
/** The row of a thread there on the profile signed in to here, with everything a report may say of it. */
const HELD = { profile_key: HERE, account: 'goso', link: LINK }

const home = (on: On, devices: Rec[] | null, over: Opts = {}): W =>
  world(on, { tools: 'start', startMissing: true, feed: cedarAlone(), machineId: MINE, env: ENV, ...(devices ? { pinsRead: () => answer(...devices) } : {}), ...over, store: { 'mm.folder': { dir: '/work' }, ...(over.store ?? {}) } })
/** The same with a thread of Cedar's from before on this computer, its pin record as given. */
const withOld = (on: On, devices: Rec[] | null, pin: Partial<Pin> | null, over: Opts = {}, t: Rec = {}): W =>
  home(on, devices, { ...over, threads: [thread(OLD, 'Cedar intake', 30, { pinned: true, ...t })], store: { 'mm.links': { [CEDAR]: OLD }, ...(pin ? { 'mm.pins': { [OLD]: { projectId: CEDAR, client: 'Cedar Dental', byUs: true, ...pin } } } : {}), ...(over.store ?? {}) } })
const lastOf = (w: W): Last => w.stored['mm.last'] as Last
const pinsOf = (w: W) => (w.stored['mm.pins'] ?? {}) as Record<string, Pin>
const old = (w: W) => w.threads.get(OLD) as { title: string; pinned: boolean; state?: string; isRunning?: boolean; lastActivityAt: string }

describe('the sync: the client\'s recommendation', () => {
  let asBefore = ''
  test('no answer about devices: the record as 0.7.175 stored it', LONG, async ($, on) => {
    const w = home(on, null, { startMissing: false })
    await tickOnce($, w)
    expect(lastOf(w).recs[CEDAR]?.state).toBe('start')
    asBefore = JSON.stringify(lastOf(w))
    expect(asBefore).not.toContain('"server"')
  })

  test('⛔ a person with no server: the same record, byte for byte', LONG, async ($, on) => {
    const w = home(on, [mac()], { startMissing: false })
    await tickOnce($, w)
    expect(asBefore).not.toBe('')
    expect(JSON.stringify(lastOf(w))).toBe(asBefore)
  })

  test('on the server, on this same profile: it has its thread, and nothing is started', LONG, async ($, on) => {
    const w = home(on, [mac(), server(HELD)])
    await tickOnce($, w)
    await minutesOn(w, 6)
    expect(lastOf(w).recs[CEDAR]).toEqual({ state: 'current', reason: ON_SERVER, server: { how: 'here', account: 'goso', link: LINK } })
    expect(lastOf(w).server).toMatchObject({ key: HERE, threads: { [CEDAR]: { key: HERE, account: 'goso', link: LINK, pinned: true } } })
    expect(lastOf(w).rowPins?.[CEDAR]).toEqual({ pinned: true })
    expect(starts(w)).toEqual([])
  })

  test('⛔ this computer\'s own pin report says nothing of it, and still says it of a client with no thread anywhere', LONG, async ($, on) => {
    let devices = [mac(), server(HELD)]
    const w = home(on, null, { startMissing: false, pinsRead: () => answer(...devices), bridgePins: () => ({ status: 200, body: { ok: true } }) })
    const said = () => ((w.pinPosts.at(-1)?.body as { items?: Array<{ project_id?: string; why_not?: string | null }> } | undefined)?.items ?? []).filter(i => i.project_id === CEDAR)
    await tickOnce($, w)
    expect(w.pinPosts.length).toBeGreaterThan(0)
    expect(said()).toEqual([])
    devices = [mac()]
    await minutesOn(w, 21)
    expect(said()).toMatchObject([{ pinned: false, why_not: 'no_thread' }])
  })

  // 0.7.179: a client the server's report does not list as due stays on this computer's own report. Rob, 2026-12-27: "my private projects
  // are on nobody's needs-you list": the server said only that a private thread was there, and this computer left it to the server.
  const DUE = { feed: { ...cedarAlone(), role: 'founder', projects: [{ project_id: CEDAR, name: 'Cedar Dental', why: ['pm_all'], owner_private: true }] } } as unknown as Opts
  const row = (over: Rec) => server(null, { extra: [{ project_id: CEDAR, client: 'Cedar Dental', by: 'bridge', profile_key: HERE, account: 'goso', ...over }] })
  for (const [what, there, over] of [
    ['a private project, of which the server says only that its thread is there', row({ client: null, private: true }), DUE],
    ['a client the server has nothing due for', row({ link: LINK }), {}],
  ] as Array<[string, Rec, Opts]>) {
    test(`⛔ ${what}: an item of this computer's report, not missing, and nothing is done to a thread`, LONG, async ($, on) => {
      const w = home(on, [mac(), there], { ...over, bridgePins: () => ({ status: 200, body: { ok: true } }) })
      await tickOnce($, w)
      await minutesOn(w, 6)
      const said = ((w.pinPosts.at(-1)?.body as { items?: Rec[] } | undefined)?.items ?? []).filter(i => i.project_id === CEDAR)
      expect(said).toMatchObject([{ client: 'Cedar Dental', pinned: false, why_not: 'unknown' }])
      expect('start_why' in (said[0] ?? {})).toBe(false)
      expect(typeof said[0]?.due_at).toBe('string')
      expect(lastOf(w).items.map(i => i.projectId)).toContain(CEDAR)
      expect(lastOf(w).recs[CEDAR]).toMatchObject({ state: 'current', reason: ON_SERVER })
      expect(starts(w)).toEqual([])
      expect(w.acted().filter(c => c.tool === 'set_pinned' || c.tool === 'send_message')).toEqual([])
    })
  }

  test('⛔ a private project with an old copy here: an item, and the copy gets no pin, name or update', LONG, async ($, on) => {
    const w = withOld(on, [mac(), row({ client: null, private: true })], null, { ...DUE, bridgePins: () => ({ status: 200, body: { ok: true } }) }, { pinned: false })
    await tickOnce($, w)
    await minutesOn(w, 11)
    const said = ((w.pinPosts.at(-1)?.body as { items?: Rec[] } | undefined)?.items ?? []).filter(i => i.project_id === CEDAR)
    expect(said).toMatchObject([{ pinned: false, why_not: 'unknown' }])
    expect(old(w)).toMatchObject({ title: 'Cedar intake', pinned: false })
    expect(w.acted().filter(c => c.tool === 'set_pinned' || c.tool === 'send_message')).toEqual([])
  })

  test('its pin there, as the server said it: not pinned, and no word', LONG, async ($, on) => {
    const w = home(on, [mac(), server({ ...HELD, pinned: false, why_not: 'refused' })])
    await tickOnce($, w)
    expect(lastOf(w).rowPins?.[CEDAR]).toEqual({ pinned: false, why: 'server' })
  })

  test('nothing said of its pin (an extra row)', LONG, async ($, on) => {
    const w = home(on, [mac(), server(null, { extra: [{ project_id: CEDAR, client: 'Cedar Dental', by: 'bridge', ...HELD }] })])
    await tickOnce($, w)
    expect(lastOf(w).rowPins?.[CEDAR]).toEqual({ pinned: false, why: 'server_unknown' })
  })

  test('on another Claude account: missing here, and marked; no start by itself', LONG, async ($, on) => {
    const w = home(on, [mac(), server({ ...HELD, profile_key: OTHER })])
    await tickOnce($, w)
    await minutesOn(w, 6)
    expect(lastOf(w).recs[CEDAR]).toMatchObject({ state: 'start', fresh: true, server: { how: 'other', account: 'goso' } })
    expect(starts(w)).toEqual([])
  })

  test('⛔ turned off there: missing here, and marked; no second one by itself, and one the person asks for says to turn that one on', LONG, async ($, on) => {
    const w = home(on, [mac(), server(null, { extra: [{ project_id: CEDAR, client: 'Cedar Dental', by: 'bridge', profile_key: HERE, account: 'goso', off: true }] })])
    await tickOnce($, w)
    await minutesOn(w, 6)
    expect(lastOf(w).recs[CEDAR]).toMatchObject({ state: 'start', fresh: true, server: { how: 'off', account: 'goso' } })
    expect(starts(w)).toEqual([])
    expect(await tool($, 'kickoffs Cedar')).toContain('The thread for Cedar Dental is on your server, turned off. Turn it back on there instead of starting a second one.')
  })

  test('the last report is two hours old: missing, and marked', LONG, async ($, on) => {
    const w = home(on, [mac(), server(HELD, { reported_at: ago(2) })])
    await tickOnce($, w)
    expect(lastOf(w).recs[CEDAR]).toMatchObject({ state: 'start', fresh: true, server: { how: 'unchecked' } })
  })

  test('over a day old: as if there were none', LONG, async ($, on) => {
    const w = home(on, [mac(), server(HELD, { reported_at: ago(25) })], { startMissing: false })
    await tickOnce($, w)
    expect(lastOf(w).recs[CEDAR]?.state).toBe('start')
    expect('server' in (lastOf(w).recs[CEDAR] ?? {})).toBe(false)
  })

  test('⛔ no thread list here: held is held, and once it is not, "on your server" is never carried', LONG, async ($, on) => {
    let at = ago(0.1)
    const w = home(on, null, { terminal: true, env: { ...ENV, CLAUDE_CODE_ENTRYPOINT: 'cli' }, pinsRead: () => answer(mac({ reported_at: at }), server(HELD, { reported_at: at })) })
    await $.command.run({ command: 'mm', args: '', origin: { kind: 'composer' as const }, presentation: { isFullscreen: true, columns: 160 } })
    expect(lastOf(w).recs[CEDAR]).toMatchObject({ state: 'current', reason: ON_SERVER })
    at = ago(2)
    await w.clock.advance(11 * 60_000)
    await $.command.run({ command: 'mm', args: '', origin: { kind: 'composer' as const }, presentation: { isFullscreen: true, columns: 160 } })
    expect(lastOf(w).recs[CEDAR]).toMatchObject({ state: 'start', server: { how: 'unchecked' } })
    expect(lastOf(w).recs[CEDAR]?.reason).not.toBe(ON_SERVER)
  })
})

describe('the old thread on this computer', () => {
  test('⛔ the bridge\'s own pin comes off, its name stays, and it is not read as the person\'s unpin', LONG, async ($, on) => {
    const w = withOld(on, [mac(), server(HELD)], { byUs: true })
    await tickOnce($, w)
    await minutesOn(w, 11)
    expect(old(w)).toMatchObject({ title: 'Cedar intake', pinned: false })
    expect(pinsOf(w)[OLD]).toEqual({ projectId: CEDAR, client: 'Cedar Dental', byUs: false })
    expect((w.stored['mm.unpinned'] as Rec | undefined)?.[OLD]).toBe(undefined)
    // no update went into it either
    expect(w.acted().filter(c => c.tool === 'send_message')).toEqual([])
  })

  test('⛔ a pin the person put there stays', LONG, async ($, on) => {
    const w = withOld(on, [mac(), server(HELD)], { byUs: false })
    await tickOnce($, w)
    await minutesOn(w, 11)
    expect(old(w)).toMatchObject({ title: 'Cedar intake', pinned: true })
  })

  // 0.7.195. Until 0.7.194 it stayed: on 2026-12-31 the copies of calls that were over were still pinned.
  for (const [what, pin] of [['the person\'s', { byUs: false }], ['one with no record', null]] as Array<[string, Partial<Pin> | null]>) test(`⛔ and comes off once the client is clear: ${what}`, LONG, async ($, on) => {
    const w = withOld(on, [mac(), server(HELD)], pin, { feed: { ...cedarAlone(), tickets: { due_today: [] }, projects: [{ project_id: CEDAR, name: 'Cedar Dental' }] } as never })
    await tickOnce($, w)
    await minutesOn(w, 11)
    expect(old(w)).toMatchObject({ title: 'Cedar intake', pinned: false })
    // pinned again after that clear, it is the person's
    old(w).pinned = true
    await minutesOn(w, 11)
    expect(old(w).pinned).toBe(true)
  })

  // 0.7.195: 2026-12-31, 07:02:06. The unpin did not reach claude.ai before the Mac slept, and the app put the pin back.
  const took = (over: Rec = {}): Opts => ({ store: { 'mm.links': { [CEDAR]: OLD }, 'mm.pins': { [OLD]: { projectId: CEDAR, client: 'Cedar Dental', byUs: false } }, 'mm.tookOff': { [OLD]: { at: NOW - 30 * 60_000, from: NOW - 30 * 60_000, last: NOW - 30 * 60_000, ...over } } } }) as unknown as Opts
  test('⛔ our pin the app put back after a sleep comes off again, the client still due', LONG, async ($, on) => {
    const w = withOld(on, [mac(), server(HELD)], null, took())
    await tickOnce($, w)
    await minutesOn(w, 6)
    expect(old(w).pinned).toBe(false)
    expect(pinsOf(w)[OLD]?.byUs).toBe(false)
    // seen to hold, it is watched no more, and the pin the person puts there then stays
    await minutesOn(w, 11)
    expect((w.stored['mm.tookOff'] as Rec | undefined)?.[OLD]).toBe(undefined)
    old(w).pinned = true
    await minutesOn(w, 11)
    expect(old(w).pinned).toBe(true)
  })

  test('⛔ pinned again with no sleep in between, it is the person\'s and stays', LONG, async ($, on) => {
    const w = withOld(on, [mac(), server(HELD)], null, took({ at: NOW - 60_000, from: NOW - 60_000, last: NOW - 60_000 }))
    await tickOnce($, w)
    await minutesOn(w, 11)
    expect(old(w).pinned).toBe(true)
  })

  // 0.7.197: 2027-01-01. Six minutes between two wakes is no longer a gap than between two syncs of a Mac that is awake.
  test('⛔ our pin the app put back between two short wakes comes off again', LONG, async ($, on) => {
    const at = NOW - 6 * 60_000
    const w = withOld(on, [mac(), server(HELD)], null, took({ at, from: at, last: at }))
    await tickOnce($, w)
    await minutesOn(w, 6)
    expect(old(w).pinned).toBe(false)
    expect(pinsOf(w)[OLD]?.byUs).toBe(false)
  })

  // 0.7.197. Rob, 2026-12-30: "we just only need one of each pinned at any given time": the one they write in
  const wrote = (hours: number): Opts => ({ store: { 'mm.links': { [CEDAR]: OLD }, 'mm.seen': { [OLD]: { tick: NOW, human: NOW - hours * HOUR } } }, bridgePins: () => ({ status: 200, body: { ok: true } }) }) as unknown as Opts
  test('⛔ one they write in is no old copy: pinned and named here as any other, and said so to OW; nothing is started and no update goes in', LONG, async ($, on) => {
    const w = withOld(on, [mac(), server(HELD)], null, wrote(1), { pinned: false })
    await tickOnce($, w)
    await minutesOn(w, 6)
    expect(old(w).pinned).toBe(true)
    expect(old(w).title).toContain('Cedar Dental')
    expect(pinsOf(w)[OLD]?.byUs).toBe(true)
    const said = (w.pinPosts.at(-1)?.body as { items?: Rec[] } | undefined)?.items ?? []
    expect(said.filter(i => i.project_id === CEDAR)).toMatchObject([{ pinned: true }])
    expect(starts(w)).toEqual([])
    expect(w.acted().filter(c => c.tool === 'send_message')).toEqual([])
  })

  test('⛔ four hours after they last wrote there it is an old copy again, and our pin comes off', LONG, async ($, on) => {
    const w = withOld(on, [mac(), server(HELD)], null, wrote(3.9), { pinned: false })
    await tickOnce($, w)
    expect(old(w).pinned).toBe(true)
    await minutesOn(w, 12)
    expect(old(w).pinned).toBe(false)
    expect(pinsOf(w)[OLD]?.byUs).toBe(false)
    expect((w.stored['mm.unpinned'] as Rec | undefined)?.[OLD]).toBe(undefined)
  })

  // 0.7.195: 2026-12-31, 06:01. A Mac that woke for ten seconds could not ask OW about the server, and pinned the old copies.
  test('⛔ the look at the server fails after a sleep: the old copy gets no pin, no name, and nothing is started', LONG, async ($, on) => {
    const seen = NOW - 9 * HOUR
    const w = withOld(on, null, { byUs: false }, {
      machineId: MINE, pinsRead: () => ({ status: 503, body: {} }), bridgePins: () => ({ status: 200, body: { ok: true } }),
      store: { 'mm.links': { [CEDAR]: OLD }, 'mm.devices': { at: seen, member: ME, id: MINE, mine: [], servers: { [CEDAR]: { ...HELD, key: HERE, pinned: true, seen: seen - 60_000 } } } },
    } as unknown as Opts, { pinned: false })
    await tickOnce($, w)
    await minutesOn(w, 6)
    expect((w.stored['mm.devices'] as Rec).asked).toBe(seen)
    expect(old(w)).toMatchObject({ title: 'Cedar intake', pinned: false })
    expect(starts(w)).toEqual([])
  })

  // 0.7.178: the founder's own private project. 0.7.177 pinned its old copy here again while its thread ran on the server.
  const OWN = { feed: { ...cedarAlone(), role: 'founder', projects: [{ project_id: CEDAR, name: 'Cedar Dental', why: ['pm_all'], owner_private: true }] } } as unknown as Opts
  const lane = { profile_key: HERE, account: 'goso', private: true }

  for (const [was, pin] of [['never pinned by the bridge', null], ['pinned by the bridge before, and off since', { byUs: true }], ['pinned by the person before, and off since', { byUs: false }]] as const) {
    test(`⛔ a private project, ${was}: its old copy gets no pin and no name here`, LONG, async ($, on) => {
      // (a server's job from before 0.7.191: not a word of its pin)
      const w = withOld(on, [mac(), server({ ...lane, pinned: undefined })], pin, OWN, { pinned: false })
      await tickOnce($, w)
      await minutesOn(w, 11)
      expect(old(w)).toMatchObject({ title: 'Cedar intake', pinned: false })
      expect(w.acted().filter(c => c.tool === 'set_pinned' || c.tool === 'send_message')).toEqual([])
      expect(lastOf(w).rowPins?.[CEDAR]).toEqual({ pinned: false, why: 'server_private' })
    })
  }

  // 0.7.191, Rob 2026-12-30: "If they need me, they should always be pinned, even if they're private." and "we just only need one of each pinned"
  const privately = (pinned: boolean) => server(null, { extra: [{ project_id: CEDAR, client: null, by: 'bridge', ...lane, pinned, needs: true }] })
  test('⛔ a private project whose thread there is pinned: counted once, and no miss', LONG, async ($, on) => {
    const w = withOld(on, [mac(), privately(true)], null, OWN, { pinned: false })
    await tickOnce($, w)
    await minutesOn(w, 31)
    expect([lastOf(w).rowPins?.[CEDAR], lastOf(w).pinned, lastOf(w).notPinned?.rows ?? []]).toEqual([{ pinned: true }, 1, []])
    expect(old(w).pinned).toBe(false)
  })

  test('⛔ a private project whose thread there needs them and is not pinned: called out by name after 20 minutes, never by a word of the thread', LONG, async ($, on) => {
    const w = withOld(on, [mac(), privately(false)], null, OWN, { pinned: false })
    await tickOnce($, w)
    expect(lastOf(w).rowPins?.[CEDAR]).toEqual({ pinned: false, why: 'server' })
    await minutesOn(w, 31)
    expect((lastOf(w).notPinned?.rows ?? []).map(r => [r.client, r.why])).toEqual([['Cedar Dental', 'on your server, not pinned there']])
    expect(w.acted().filter(c => c.tool === 'set_pinned' && c.args.session_id === OLD)).toEqual([])
  })

  test('⛔ the copy on this computer is pinned, so the server gave its own pin up: pinned, once, and no miss', LONG, async ($, on) => {
    const w = withOld(on, [mac(), server({ ...HELD, pinned: false, why_not: 'unknown' })], { byUs: false })
    await tickOnce($, w)
    await minutesOn(w, 31)
    expect([lastOf(w).rowPins?.[CEDAR], lastOf(w).pinned, lastOf(w).notPinned?.rows ?? []]).toEqual([{ pinned: true }, 1, []])
    expect(old(w)).toMatchObject({ title: 'Cedar intake', pinned: true })
  })

  test('⛔ and a pin that is on it stays, the bridge\'s own too: only the person takes a private project\'s pin off', LONG, async ($, on) => {
    const w = withOld(on, [mac(), server(lane)], { byUs: true }, OWN)
    await tickOnce($, w)
    await minutesOn(w, 11)
    expect(old(w)).toMatchObject({ title: 'Cedar intake', pinned: true })
    expect(pinsOf(w)[OLD]).toMatchObject({ projectId: CEDAR, byUs: true })
  })

  test('a private project no server holds is pinned here as before', LONG, async ($, on) => {
    const w = withOld(on, [mac()], null, OWN, { pinned: false })
    await tickOnce($, w)
    await minutesOn(w, 11)
    expect(old(w).pinned).toBe(true)
  })

  test('with no server it is pinned and named as before', LONG, async ($, on) => {
    const w = withOld(on, [mac()], null, {}, { pinned: false })
    await tickOnce($, w)
    expect(old(w).pinned).toBe(true)
    expect(old(w).title).toContain('Cedar Dental')
  })

  test('⛔ an approval box open in it still pins it, with no name; once it is clicked the pin goes', LONG, async ($, on) => {
    const w = withOld(on, [mac(), server(HELD)], null, { pinsRead: () => answer(mac(), server(HELD, { reported_at: new Date(at()).toISOString() })) }, { pinned: false })
    let clock = Date.parse(ago(0))
    function at(): number { return clock }
    const minutes = async (n: number) => {
      clock += n * 60_000
      await minutesOn(w, n)
    }
    await tickOnce($, w)
    expect(old(w).pinned).toBe(false)
    old(w).lastActivityAt = new Date(clock + 60_000).toISOString()
    old(w).state = 'needs_input'
    old(w).isRunning = true
    await minutes(12)
    expect(old(w)).toMatchObject({ title: 'Cedar intake', pinned: true })
    delete old(w).state
    old(w).isRunning = false
    await minutes(6)
    expect(old(w)).toMatchObject({ title: 'Cedar intake', pinned: false })
  })
})

describe('a press, a command and the band', () => {
  const SAID = `The thread for Cedar Dental is on your server. ${LINK}`

  test('Open thread opens its address in the browser, before any sync or read of the list', LONG, async ($, on) => {
    rowsAsBefore(on)
    const w = home(on, [mac(), server(HELD)], { opener: 'works' })
    await mm($, '')
    const ui = await pane($)
    expect(await buttonsOf(ui, CEDAR)).toEqual(['Open thread', 'Drafts'])
    const [ran, read] = [w.argvs().length, w.fetched.length]
    await ui.press({ key: `open:${CEDAR}` })
    expect(w.argvs().slice(ran, ran + 1)).toEqual([['xdg-open', LINK]])
    expect(w.fetched.slice(read).filter(u => String(u).includes('queue')).length).toBeLessThan(2)
    expect(w.toasts.filter(t => t.includes("Couldn't open"))).toEqual([])
    await ui.unmount()
  })

  test('and says why when the browser does not open, with the address', LONG, async ($, on) => {
    rowsAsBefore(on)
    const w = home(on, [mac(), server(HELD)], { opener: 'missing' })
    await mm($, '')
    const ui = await pane($)
    await ui.press({ key: `open:${CEDAR}` })
    expect(w.toasts.at(-1)).toBe(`Couldn't open the thread for Cedar Dental on your server: xdg-open is not installed on this computer. Its address: ${LINK}`)
    expect(w.stored['mm.openFailed']).toMatchObject({ reason: 'no_opener', platform: 'linux' })
    await ui.unmount()
  })

  test('⛔ Start, on a row drawn before the server had it: where it is, and nothing starts', LONG, async ($, on) => {
    rowsAsBefore(on)
    const w = home(on, [mac(), server(HELD)])
    await mm($, '')
    const kept = w.stored['mm.last']
    const { server: _server, ...without } = kept as Last & Rec
    // the pane as it was drawn before: the row says Start
    w.stored['mm.last'] = { ...without, recs: { [CEDAR]: { state: 'start', fresh: true, reason: 'no thread yet' } } }
    await mm($, '')
    w.stored['mm.last'] = kept
    expect(await mm($, 'start Cedar')).toBe(SAID)
    expect(sessionCalls(w)).toEqual([])
  })

  test('⛔ kickoffs: named, it says where and hands nothing out; in bulk it is not among them', LONG, async ($, on) => {
    const w = home(on, [mac(), server(HELD)])
    await tickOnce($, w)
    expect(await tool($, 'kickoffs Cedar')).toBe(SAID)
    expect(await kickoffsOf($)).toEqual([])
  })

  test('kickoffs of one on another account: handed out, with the warning in its prompt and in the answer', LONG, async ($, on) => {
    const w = home(on, [mac(), server({ ...HELD, profile_key: OTHER })])
    await tickOnce($, w)
    const said = 'Cedar Dental also has a thread on your server, under the goso Claude account. Read it before you start a second one.'
    const answered = await tool($, 'kickoffs Cedar')
    expect(answered).toContain(said)
    expect(JSON.parse(answered.split('\n').find(l => l.startsWith('[{')) ?? '[]')[0].arguments.prompt).toContain(said)
  })

  test('the band: nothing missing while it is pinned there; "not pinned" when that server says so', LONG, async ($, on) => {
    let pinned = true
    const w = home(on, null, { pinsRead: () => answer(mac(), server({ ...HELD, pinned, ...(pinned ? {} : { why_not: 'refused' }) })) })
    await tickOnce($, w)
    expect((await bandLines($)).lines.join('\n')).not.toMatch(/not pinned|no thread|missing/i)
    pinned = false
    await minutesOn(w, 11)
    expect((await bandLines($)).lines.join('\n')).toContain('Cedar Dental (not pinned on your server yet)')
  })
})

describe('⛔ a private lane\'s thread there', () => {
  test('held, with no title, address or word of it in the pane, the band or the store', LONG, async ($, on) => {
    const SECRET = 'Ledger notes nobody here may see'
    const w = home(on, [mac(), server({ ...HELD, private: true, title: SECRET, note: SECRET, pinned: false, why_not: SECRET })])
    await mm($, '')
    await tickOnce($, w)
    expect(lastOf(w).recs[CEDAR]).toEqual({ state: 'current', reason: ON_SERVER, server: { how: 'here', account: 'goso', private: true } })
    const ui = await pane($)
    const drawn = JSON.stringify([await ui.findAll({ type: 'Text' }), await ui.findAll({ type: 'Button' })])
    await ui.unmount()
    for (const text of [drawn, JSON.stringify(await bandLines($)), JSON.stringify(w.stored), await tool($, 'kickoffs Cedar')]) {
      expect(text).not.toContain(SECRET)
      expect(text).not.toContain(LINK)
    }
    expect(starts(w)).toEqual([])
  })
})

describe('the switch line in a thread a few seconds old', () => {
  const hop = (on: On, over: Opts = {}, listed: () => boolean = () => true) =>
    world(on, {
      // (read at each look: false lists none of the app's tools)
      get toolsUnlisted() { return !listed() },
      tools: 'start', env: ENV, feed: feed({ mail: [], tickets: {}, threads: [] }), threads: [thread('local_other', 'Unrelated notes', 100)], files: profileRec(PROFILE_B, SELF),
      store: { 'mm.profile': { dir: PROFILE_A, since: NOW - 48 * HOUR }, 'mm.account': { key: 'acct-a/org-a', since: NOW - 48 * HOUR } }, ...over,
    })
  const say = async ($: Parameters<typeof mm>[0], text: string) => $.prompt.submit({ text, wait: false, origin: { kind: 'composer' } })
  const lined = (w: W) => w.prompts.map(p => p.text.includes('"Automatic switch routine"'))

  test('⛔ the app\'s tools are listed only on the second look: the line is in the FIRST message, once', LONG, async ($, on) => {
    let looks = 0
    const w = hop(on, {}, () => (looks += 1) > 1)
    await w.clock.advance(11_000)
    const first = say($, 'morning')
    await w.clock.advance(3_000)
    await first
    await say($, 'and the next one')
    expect(looks).toBeGreaterThan(1)
    expect(lined(w)).toEqual([true, false])
  })

  test('with no switch pending nothing waits, whatever is listed', LONG, async ($, on) => {
    const w = hop(on, { store: { 'mm.profile': { dir: PROFILE_B, since: NOW - 48 * HOUR }, 'mm.account': { key: 'acct-b/org-b', since: NOW - 48 * HOUR } } }, () => false)
    // the clock never moves: a wait would hang the message
    await say($, 'morning')
    expect(lined(w)).toEqual([false])
  })
})

describe('/mm pause: the numbers stay live, and nothing else happens', () => {
  const PAUSED = 'Paused: the numbers stay live; nothing is pinned, renamed, updated or started on its own.'
  /** Every call to the app or to OW that is not a read, after the first `from` of them. */
  const posts = (w: W) => w.calls.filter(c => /set_pinned|set_session_title|send_message|start_session|spawn_task|archive|remote|notif/i.test(c.tool))

  test('⛔ the list, the usage and the pins shown are read again; no pin, name, link, start, update, sound or report', LONG, async ($, on) => {
    const wanted = { at: NOW - 48 * HOUR, want: NOW - 1 }
    const w = withOld(on, [mac()], null, { store: { 'mm.links': { [CEDAR]: OLD }, 'mm.paused': true, 'mm.usage': wanted } }, { pinned: false })
    await tickOnce($, w)
    await minutesOn(w, 11)
    expect(lastOf(w).items.map(i => i.projectId)).toEqual([CEDAR])
    expect(lastOf(w).at).toBeGreaterThan(NOW + 9 * 60_000)
    expect(lastOf(w).recs[CEDAR]).toMatchObject({ state: 'update', target: { sid: OLD } })
    expect(lastOf(w).rowPins).toEqual({ [CEDAR]: { pinned: false } })
    expect(Number((w.stored['mm.usage'] as { at?: number }).at)).toBeGreaterThan(wanted.at)
    expect(Number((w.stored['mm.team'] as { asked?: number }).asked)).toBeGreaterThanOrEqual(NOW)
    // nothing done, and nothing on record as done
    expect(posts(w)).toEqual([])
    expect(w.acted()).toEqual([])
    expect(w.pinPosts).toEqual([])
    expect(old(w)).toMatchObject({ title: 'Cedar intake', pinned: false })
    expect(w.stored['mm.links']).toEqual({ [CEDAR]: OLD })
    expect(pinsOf(w)).toEqual({})
    expect((await bandLines($)).lines).toEqual([])
  })

  test('a client whose thread is on the server, while paused', LONG, async ($, on) => {
    const w = home(on, [mac(), server(HELD)], { store: { 'mm.paused': true } })
    await tickOnce($, w)
    expect(lastOf(w).recs[CEDAR]).toMatchObject({ state: 'current', reason: ON_SERVER })
    expect(lastOf(w).rowPins).toEqual({ [CEDAR]: { pinned: true } })
    expect(posts(w)).toEqual([])
  })

  test('its words, and after /mm resume the next tick pins at once', LONG, async ($, on) => {
    const w = withOld(on, [mac()], null, {}, { pinned: false })
    expect(await mm($, 'pause')).toBe(PAUSED)
    await tickOnce($, w)
    expect(await mm($, 'status')).toContain(PAUSED)
    expect(old(w).pinned).toBe(false)
    expect(await mm($, 'resume')).toBe('Resumed.')
    await minutesOn(w, 1)
    expect(old(w).pinned).toBe(true)
    expect(await mm($, 'status')).toContain('paused: false')
  })
})

describe('a question that waits in the thread there', () => {
  const ASK_ROW = {
    id: 'dddddddd-0000-4000-8000-000000000001', app_session_id: 'local_5e7e0000-0000-4000-8000-000000000001', kind: 'send', question: 'Send the recap to Pat?', on_server: true,
    machine_id: HEL, cli_session_id: null, profile_key: HERE, project_id: CEDAR, title: 'Cedar intake', opened_at: ago(1), updated_at: ago(1),
  }

  for (const [what, over] of [['', {}], [', nor takes it back when it began there', { moved_from: OLD }]] as Array<[string, Rec]>) test(`⛔ no thread is opened for it here, and the client's old thread does not take it${what}; the band says it waits`, LONG, async ($, on) => {
    const w = withOld(on, [mac(), server(HELD)], { byUs: false }, { waits: [{ ...ASK_ROW, ...over }] })
    await tickOnce($, w)
    await minutesOn(w, 12)
    expect(sessionCalls(w)).toEqual([])
    expect(w.waitRows).toHaveLength(1)
    expect(w.waitRows[0]).toMatchObject({ app_session_id: ASK_ROW.app_session_id })
    expect((w.stored['mm.waiting'] as Rec | undefined)?.[OLD]).toBe(undefined)
    expect((await bandLines($)).lines.join('\n')).toContain('waits on your answer')
  })
})

describe('another workspace of the same Claude account', () => {
  test('is another profile: the client is missing here, and marked', LONG, async ($, on) => {
    const w = home(on, [mac(), server({ ...HELD, profile_key: await profileHash('acct-b/org-z') })])
    await tickOnce($, w)
    expect(lastOf(w).recs[CEDAR]).toMatchObject({ state: 'start', fresh: true, server: { how: 'other' } })
  })
})

// ⛔ (0.7.182) Rob, 2026-12-27: "yeah when a send is scheduled its supposed to unpin". The server's report says of a client whose thread
// waits only on runs already armed `kind: "queued"`, not pinned.
describe('a client queued on the server', () => {
  const QUEUED = { ...HELD, kind: 'queued', pinned: false, why_not: 'unknown' }
  const WORDS = 'on your server, queued'
  const T = { project_id: CEDAR, ...QUEUED }

  test('the report, the record it is stored in and the mark all carry it; never from an extra row, a pinned or a private one', () => {
    expect(serverRows([T], [])[CEDAR]).toEqual({ key: HERE, account: 'goso', link: LINK, pinned: false, queued: true })
    expect(serverRows([], [T])[CEDAR]?.queued).toBe(undefined)
    expect(serverRows([{ ...T, pinned: true }], [])[CEDAR]?.queued).toBe(undefined)
    expect(serverRows([{ ...T, private: true }], [])[CEDAR]?.queued).toBe(undefined)
    expect(serverRows([{ ...T, kind: 'task' }], [])[CEDAR]?.queued).toBe(undefined)
    const threads = serverThreads([{ id: HEL, server: true, reportedAt: NOW, threads: [CEDAR], there: serverRows([T], []) } as never], MINE)
    const back = readHome(JSON.parse(JSON.stringify({ key: HERE, threads }))) as ServerHome
    expect(back.threads[CEDAR]?.queued).toBe(true)
    expect(holdOf(back, CEDAR, NOW)).toEqual({ how: 'here', account: 'goso', link: LINK, queued: true })
    expect(readMark(JSON.parse(JSON.stringify(holdOf(back, CEDAR, NOW))))).toEqual({ how: 'here', account: 'goso', link: LINK, queued: true })
    // ⛔ only while it is this profile's, on, and reported in the last hour
    const at = (over: Rec) => queuedThere({ key: HERE, threads: { [CEDAR]: { ...back.threads[CEDAR], ...over } } } as ServerHome, CEDAR, NOW)
    expect([at({}), at({ seen: NOW - 2 * HOUR }), at({ off: true }), at({ key: OTHER })]).toEqual([true, false, false, false])
    expect(readMark({ how: 'unchecked', queued: true })).toEqual({ how: 'unchecked' })
  })

  test('the Coming up words follow the report: put on, and taken off when it no longer says so', () => {
    const on = { key: HERE, threads: { [CEDAR]: { queued: true, seen: NOW } } } as unknown as ServerHome
    expect(heldWith({ x: 'queued, reports 4:15 PM' }, [CEDAR], on, NOW)).toEqual({ x: 'queued, reports 4:15 PM', [CEDAR]: QUEUED_THERE })
    expect(heldWith({ [CEDAR]: QUEUED_THERE }, [CEDAR], undefined, NOW)).toBe(undefined)
  })

  test('⛔ it needs nobody: no pin word, no count, no report of this computer, nothing started; its row says queued; and all of it is back once it is not', LONG, async ($, on) => {
    let row: Rec = QUEUED
    let w: W
    w = home(on, null, {
      self: thread(SELF, 'Remote Control: Mac', 0), bridgePins: () => ({ status: 200, body: { ok: true } }),
      pinsRead: () => answer(mac({ reported_at: new Date(w.clock.now()).toISOString() }), server(row, { reported_at: new Date(w.clock.now()).toISOString() })),
    })
    const said = () => ((w.pinPosts.at(-1)?.body as { items?: Array<{ project_id?: string }> } | undefined)?.items ?? []).filter(i => i.project_id === CEDAR)
    await tickOnce($, w)
    // past the 20 minutes of "Needs you, not pinned"
    await minutesOn(w, 31)
    expect(lastOf(w).recs[CEDAR]).toEqual({ state: 'current', reason: WORDS, server: { how: 'here', account: 'goso', link: LINK, queued: true } })
    expect([lastOf(w).rowPins, lastOf(w).pinned, lastOf(w).notPinned?.rows, lastOf(w).held]).toEqual([{}, 0, [], { [CEDAR]: QUEUED_THERE }])
    expect(w.pinPosts.length).toBeGreaterThan(0)
    expect(said()).toEqual([])
    expect(starts(w)).toEqual([])
    expect((w.threads.get(SELF) as { title: string }).title).toBe('Remote Control: Mac')
    expect(await tool($, 'status')).toContain('0 need you')
    expect((await bandLines($)).lines.join(' ')).not.toMatch(/Needs you|Not pinned here|no thread/)
    expect(await tool($, 'kickoffs Cedar')).toContain('is on your server')
    row = { ...HELD, pinned: false, why_not: 'unknown' }
    await minutesOn(w, 11)
    expect(lastOf(w).recs[CEDAR]?.reason).toBe(ON_SERVER)
    expect([lastOf(w).rowPins, lastOf(w).held]).toEqual([{ [CEDAR]: { pinned: false, why: 'server' } }, undefined])
    expect((w.threads.get(SELF) as { title: string }).title).toContain('1 needs you')
  })

  test('the pane: not under Needs you, and its line under Coming up', LONG, async ($, on) => {
    const w = home(on, [mac(), server(QUEUED)])
    await tickOnce($, w)
    const text = (await lines(await pane($))).join('\n')
    expect(text).toContain(`Cedar Dental · ${QUEUED_THERE}`)
    expect(text).not.toContain('Needs you (1)')
  })

  test('⛔ the same while paused', LONG, async ($, on) => {
    const w = home(on, [mac(), server(QUEUED)], { store: { 'mm.paused': true } })
    await tickOnce($, w)
    expect(lastOf(w).recs[CEDAR]).toMatchObject({ state: 'current', reason: WORDS })
    expect([lastOf(w).rowPins, lastOf(w).pinned, lastOf(w).held]).toEqual([{}, 0, { [CEDAR]: QUEUED_THERE }])
  })
})

describe('0.7.198: our own outreach, whose thread runs on the server', () => {
  const row = (n: number, project_id: string) => ({ ticket_id: `0000000${n}-0000-4000-8000-000000000000`, id: `0000000${n}-0000-4000-8000-000000000000`, project_id, project_name: 'Made up', title: `Item ${n}`, severity: 'low', assignee_email: ME, internal: project_id === INTERNAL_OPS, queue_tier: 'now', queue_rank: n, queue_reason: 'made up' })
  const queue = () => ({ ...feed([]), role: 'founder', tickets: { internal_queue: [row(1, INTERNAL_OPS), row(2, SELF_FUNNEL)] }, summary: { internal_queue_total: 2 } })
  const outreach = (key: string) => server(null, { items: [{ project_id: SELF_FUNNEL, client: null, by: 'bridge', profile_key: key, account: 'goso', link: LINK, pinned: true }] })
  const listed = (w: W) => lastOf(w).items.find(i => i.projectId === INTERNAL_OPS)?.queue?.tickets.map(t => t.title)
  const at = (on: On, devices: Rec[]) => home(on, devices, { startMissing: false, feed: queue() } as unknown as Opts)

  test('on this same profile: its ticket is not on the internal project\'s row', LONG, async ($, on) => {
    const w = at(on, [mac(), outreach(HERE)])
    await tickOnce($, w)
    expect(listed(w)).toEqual(['Item 1'])
  })

  test('⛔ on another account, or nowhere: it stays on the row', LONG, async ($, on) => {
    const w = at(on, [mac(), outreach(OTHER)])
    await tickOnce($, w)
    expect(listed(w)).toEqual(['Item 1', 'Item 2'])
  })

  test('⛔ no server: it stays on the row', LONG, async ($, on) => {
    const w = at(on, [mac()])
    await tickOnce($, w)
    expect(listed(w)).toEqual(['Item 1', 'Item 2'])
  })
})
