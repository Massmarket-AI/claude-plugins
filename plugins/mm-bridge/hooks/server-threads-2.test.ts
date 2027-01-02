// 0.7.177: what the review of server-threads.test.ts's change found: the count under `/mm pause`, a profile this computer cannot read, a
// first message with no switch pending, `mm cards` for a client on the server, and a project of the person's own.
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
import { ON_SERVER } from './server-home'
import { needsYouSet } from './you'
import {
  ACME, ME, CEDAR, HOUR, LONG, NOW, PROFILE_A, PROFILE_B, SELF, ago, bandLines, buttonsOf, cedarAlone, feed, kickoffsOf, minutesOn, mm, pane, profileRec, rowsAsBefore, sessionCalls, starts, thread, tickOnce, tool,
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

const later = () => feed({ drafts: [], mail: [], tickets: { due_today: [{ ticket_id: 't1', project_id: CEDAR, project_name: 'Cedar Dental', title: 'Send the intake form', due_at: new Date(NOW + 8 * 24 * HOUR).toISOString(), due_source: 'commitment', assignee_email: 'builder-a@example.com' }] } } as never)
/** Who needs the person, as the band and `/mm status` count them. */
const needing = (w: W): number => needsYouSet(lastOf(w).items, lastOf(w).rowPins, lastOf(w).at).size
const ASKED = { [OLD]: { type: 'only-you', ask: 'Sign in to the vendor?', at: NOW - HOUR } }

describe('/mm pause: who needs the person is counted as a whole pass counts them', () => {
  for (const [what, store] of [['a question in its thread', { 'mm.waiting': ASKED }]] as Array<[string, Rec]>) test(`⛔ nothing due for days, but ${what}: still counted`, LONG, async ($, on) => {
    const w = withOld(on, [mac()], null, { feed: later(), store: { 'mm.links': { [CEDAR]: OLD }, ...store } }, { pinned: false })
    await tickOnce($, w)
    expect(needing(w)).toBe(1)
    await mm($, 'pause')
    await minutesOn(w, 11)
    expect(lastOf(w).at).toBeGreaterThan(NOW + 9 * 60_000)
    expect(needing(w)).toBe(1)
  })

  test('⛔ due today and held off by a scheduled run: still not counted', LONG, async ($, on) => {
    const T = '3f2504e0-4f89-41d3-9a0c-0305e82c3301'
    const f = feed({ drafts: [], mail: [], tickets: { due_today: [{ ticket_id: 'aaaaaaaa-1111-4111-8111-111111111111', project_id: ACME, project_name: 'Acme Roofing — Pat', title: 'Launch check', due_at: new Date(NOW + 5 * HOUR).toISOString(), due_source: 'commitment', assignee_email: ME, created_at: ago(24) }] }, projects: [{ project_id: ACME, name: 'Acme Roofing — Pat' }] } as never)
    const w = world(on, { feed: f, store: { 'mm.links': { [ACME]: SELF } }, ticketStatus: (() => ({ status: 200, body: { ok: true, ticket: { ticket_id: T, resolution_notes: '' } } })) as never })
    await tickOnce($, w)
    expect(needing(w)).toBe(1)
    await tool($, `waiting scheduled 2026-10-12 14:00 ticket ${T} note "check:" -- the day-one launch check`)
    await w.clock.advance(2_000)
    await minutesOn(w, 6)
    expect(needing(w)).toBe(0)
    await mm($, 'pause')
    await minutesOn(w, 11)
    expect(needing(w)).toBe(0)
  })

  test('⛔ a look at the list pins nothing: /mm typed, and the pane; without the pause the same look does', LONG, async ($, on) => {
    const w = withOld(on, [mac()], null, { store: { 'mm.links': { [CEDAR]: OLD }, 'mm.paused': true } }, { pinned: false })
    await mm($, '')
    await mm($, 'queue')
    expect(lastOf(w).items.map(i => i.projectId)).toEqual([CEDAR])
    expect(old(w)).toMatchObject({ title: 'Cedar intake', pinned: false })
    expect(w.calls.filter(c => /set_pinned|set_session_title|send_message|start_session|spawn_task|archive/i.test(c.tool))).toEqual([])
    await mm($, 'resume')
    await mm($, '')
    expect(old(w).pinned).toBe(true)
  })
})

describe('a profile this computer cannot read', () => {
  test('⛔ the thread there is on a named account: the client is not hidden, and its pin here stays', LONG, async ($, on) => {
    const { CLAUDE_CODE_ORGANIZATION_UUID: _o, ...env } = ENV
    const w = withOld(on, [mac(), server({ ...HELD, profile_key: OTHER })], {}, { env } as Opts)
    await tickOnce($, w)
    expect(lastOf(w).recs[CEDAR]).toMatchObject({ state: 'update', server: { how: 'other', account: 'goso' } })
    expect(old(w).pinned).toBe(true)
  })

  test('⛔ no switch pending and no account to read: a first message with no tools listed does not wait', LONG, async ($, on) => {
    const { CLAUDE_CODE_ACCOUNT_UUID: _a, ...env } = ENV
    const w = world(on, {
      get toolsUnlisted() { return true }, tools: 'start', env, feed: feed({ mail: [], tickets: {}, threads: [] }), threads: [thread('local_other', 'Unrelated notes', 100)], files: profileRec(PROFILE_B, SELF),
      store: { 'mm.profile': { dir: PROFILE_B, since: NOW - 48 * HOUR }, 'mm.account': { key: 'acct-b/org-b', since: NOW - 48 * HOUR } },
    } as never)
    let done = false
    const said = $.prompt.submit({ text: 'morning', wait: false, origin: { kind: 'composer' } }).then(() => { done = true })
    for (let i = 0; i < 200; i++) await Promise.resolve()
    await w.clock.advance(1)
    expect(done).toBe(true)
    await said
  })
})

describe('what is on the server is not put up again', () => {
  test("⛔ mm cards: an entry for a client whose thread is there gets no card, and the answer gives its link", LONG, async ($, on) => {
    const FILE = '/work/cards.json'
    const w = home(on, [mac(), server(HELD)], { startMissing: false, files: { [FILE]: { text: JSON.stringify([{ title: 'Cedar Dental', prompt: 'Read the brief and go on.', client: CEDAR }]), mtimeMs: NOW - HOUR } } } as Opts)
    await tickOnce($, w)
    const said = await tool($, `cards ${FILE}`)
    expect(said).toContain(`not put up: its thread is on your server: ${LINK}`)
    expect(starts(w)).toEqual([])
  })

  const SITE = '3e439f40-a17f-48e2-bcfe-723af5b741fc'
  test("⛔ a project of the person's own with a live thread here keeps that thread's Update", LONG, async ($, on) => {
    const clock = NOW
    const there = true
    const f = feed({ drafts: [], mail: [], tickets: { due_today: [{ ticket_id: 't9', project_id: SITE, project_name: 'Self funnel', title: 'Fix the form', due_at: new Date(NOW + 5 * HOUR).toISOString(), due_source: 'commitment', assignee_email: ME }] }, projects: [{ project_id: SITE, name: 'Self funnel', internal: true }] } as never)
    const w = home(on, null, { feed: f, pinsRead: () => answer(mac(), ...(there ? [server({ ...HELD, project_id: SITE, client: 'Self funnel' }, { reported_at: new Date(clock).toISOString() })] : [])), threads: [thread('local_site', 'Self funnel work', 300, { pinned: true })], store: { 'mm.links': { [SITE]: 'local_site' } } })
    await tickOnce($, w)
    expect(lastOf(w).server?.threads[SITE]).toMatchObject({ key: HERE })
    expect(lastOf(w).recs[SITE]).toMatchObject({ state: 'update', target: { sid: 'local_site' } })
    expect(lastOf(w).recs[SITE]?.reason).not.toBe(ON_SERVER)
  })
})
