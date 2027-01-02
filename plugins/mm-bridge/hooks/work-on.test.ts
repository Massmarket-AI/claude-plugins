// (0.7.184) Where the person's new client threads open: their server, or this computer first. Rob, 2026-12-27: "for me while im traveling
// i need all on server but once im home my local machine should be prioritized when resources allow like teammmembers as well".
//
// The rule, the words and the press (work-on.ts), against the pretend app (register-world.test-helper.ts). Every client here is made up.
import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import { helpText, MM_TOOL_TEXT } from './help'
import type { Last, Need } from './register-pure'
import type { Feed, QueueItem } from './queue'
import {
  HELD_MS, HERE_BECAUSE_ASKED, ON_COMPUTER, ON_SERVER, SERVER_HELD_KEY, TO_COMPUTER, TO_SERVER, leftToServer, openOnWords, opensOnServer, withServerNeeds, workOnKept, workOnOf,
} from './work-on'
import {
  ACME, BOLT, CEDAR, HOUR, INTERNAL, LONG, NOW, SELF, ago, buttons, cedarAlone, feed, kicksIn, lines, minutesOn, mm, pane, proposals, starts, thread, tickOnce, tool, world,
} from './register-world.test-helper'

const MINE = 'aaaaaaaaaaa1'
const HEL = 'bbbbbbbbbbb3'
const MIN = 60_000
type On = Parameters<typeof world>[0]
type Opts = NonNullable<Parameters<typeof world>[1]>
type W = ReturnType<typeof world>
type Rec = Record<string, unknown>

const mac = (over: Rec = {}): Rec => ({ name: 'Builder A', machine_id: MINE, label: 'Mac aaaaaa', role: 'computer', platform: 'darwin', state: 'in_use', current: true, reported_at: ago(0.1), items: [], ...over })
/** The person's server with one other client's thread on it, reported `h` hours ago. */
const server = (h = 0.1): Rec => mac({ machine_id: HEL, label: 'Server bbbbbb', role: 'server', platform: 'linux', current: false, reported_at: ago(h), items: [{ project_id: BOLT, client: 'Bolt Staffing', pinned: true, why_not: null }], extra: [] })
const devices = (...d: Rec[]) => ({ status: 200, body: { ok: true, reports: [], devices: d } })
/** Cedar alone: one client with something due and no thread, and OW's word on where new threads open. */
const saying = (work_on: unknown, over: Partial<Feed> = {}): Feed => ({ ...cedarAlone(), ...(work_on === undefined ? {} : { work_on: work_on as string }), ...over })
const home = (on: On, work_on: unknown, over: Opts = {}): W =>
  world(on, { tools: 'start', startMissing: true, feed: saying(work_on), machineId: MINE, pinsRead: () => devices(mac(), server()), bridgePins: () => ({ status: 200, body: { ok: true, stored: 1 } }), ...over, store: { 'mm.folder': { dir: '/work' }, ...(over.store ?? {}) } })
const lastOf = (w: W) => w.stored['mm.last'] as Last
const heldOf = (w: W) => w.stored[SERVER_HELD_KEY] as Record<string, number> | undefined
/** What OW was last told of Cedar. */
const toldOf = (w: W) => w.pinPosts.at(-1)?.body.items.find(i => i.project_id === CEDAR)

describe('the rule (pure)', () => {
  const last = (over: Partial<Last> = {}): Last => ({ at: NOW, member: 'x', items: [], pinned: 0, recs: {}, workOn: 'server', server: { key: '', threads: { [BOLT]: { seen: NOW - 5 * MIN } } }, ...over }) as unknown as Last
  const it = (projectId: string, over: Partial<QueueItem> = {}) => ({ projectId, client: 'Cedar Dental', ...over }) as QueueItem
  const need = (projectId: string, over: Rec = {}) => ({ kind: 'nothread', need: 'start', it: it(projectId), ...over }) as unknown as Need

  test('only the two exact words are words', () => {
    expect(workOnOf('server')).toBe('server')
    expect(workOnOf('computer')).toBe('computer')
    for (const v of ['Server', ' server', '', 'mac', null, undefined, true, 1, ['server'], { work_on: 'server' }]) expect(workOnOf(v)).toBeUndefined()
  })

  test('kept off the feed: nothing without a word; private and internal projects named only with "server"', () => {
    expect(workOnKept(feed())).toEqual({})
    expect(workOnKept(feed({ work_on: 'elsewhere' }))).toEqual({})
    expect(workOnKept(feed({ work_on: 'computer' }))).toEqual({ workOn: 'computer' })
    // (the one the bridge knows as internal without the feed is not repeated)
    expect(workOnKept(feed({ work_on: 'server' }))).toEqual({ workOn: 'server' })
    const marked = feed({ work_on: 'server', mail: [], drafts: [], tickets: { due_today: [{ ticket_id: 't', project_id: ACME, project_name: 'Acme Roofing', title: 'x', internal: true }] } } as never)
    expect(workOnKept(marked)).toEqual({ workOn: 'server', openHere: [ACME] })
    const own = feed({ work_on: 'server', role: 'founder', projects: [{ project_id: CEDAR, name: 'A project of their own', owner_private: true }] as never })
    expect(workOnKept(own)).toEqual({ workOn: 'server', openHere: [CEDAR] })
  })

  test('on their server: only with the word, a list under an hour old with no error, and a server seen in the last hour', () => {
    expect(opensOnServer(last(), NOW)).toBe(true)
    for (const over of [
      { workOn: 'computer' }, { workOn: undefined }, { error: 'HTTP 503' }, { at: NOW - HOUR }, { server: undefined },
      { server: { key: '', threads: { [BOLT]: { seen: NOW - HOUR } } } }, { server: { key: '', threads: {} } }, { server: 'broken' },
    ]) expect(opensOnServer(last(over as never), NOW)).toBe(false)
    expect(opensOnServer(null, NOW)).toBe(false)
  })

  test('never a private or internal project; and only a client with no thread at all is marked', () => {
    expect(leftToServer(last(), it(CEDAR), NOW)).toBe(true)
    expect(leftToServer(last(), it(CEDAR, { internal: true } as never), NOW)).toBe(false)
    expect(leftToServer(last(), it(INTERNAL), NOW)).toBe(false)
    expect(leftToServer(last({ openHere: [CEDAR] }), it(CEDAR), NOW)).toBe(false)
    const needs = [need(CEDAR), need(INTERNAL), need(ACME, { need: 'clear' }), need(BOLT, { kind: 'long' })]
    expect(withServerNeeds(last(), needs, NOW).map(n => n.toServer === true)).toEqual([true, false, false, false])
  })

  test('⛔ "computer", or no word: the very same list of needs, untouched', () => {
    const needs = [need(CEDAR), need(ACME)]
    expect(withServerNeeds(last({ workOn: 'computer' }), needs, NOW)).toBe(needs)
    expect(withServerNeeds(last({ workOn: undefined }), needs, NOW)).toBe(needs)
  })

  test('the words, and never "this computer" in a thread on the server', () => {
    expect(openOnWords(last(), NOW)).toBe('New client threads open on your server.')
    expect(openOnWords(last({ workOn: 'computer' }), NOW)).toBe('New client threads open on this computer first.')
    expect(openOnWords(null, NOW)).toBe('New client threads open on this computer first.')
    expect(openOnWords(last({ workOn: 'computer' }), NOW, true)).toBe('New client threads open on your computer first.')
    expect(openOnWords(last({ server: undefined }), NOW)).toContain('It has not been seen in the last hour, so they open on this computer for now.')
  })
})

describe('a client with no thread, by the clock', () => {
  let asBefore = ''
  test('no word from OW: started here, as before', LONG, async ($, on) => {
    const w = home(on, undefined)
    await tickOnce($, w)
    await minutesOn(w, 3)
    expect(starts(w).length).toBe(1)
    expect(lastOf(w).workOn).toBeUndefined()
    expect(heldOf(w)).toBeUndefined()
    asBefore = JSON.stringify(w.calls)
  })

  test('⛔ "computer": the same calls to the app, one for one, and no record of who is held', LONG, async ($, on) => {
    const w = home(on, 'computer')
    await tickOnce($, w)
    await minutesOn(w, 3)
    expect(asBefore).not.toBe('')
    expect(JSON.stringify(w.calls)).toBe(asBefore)
    expect(lastOf(w).workOn).toBe('computer')
    expect(w.storeCalls.getKeys[SERVER_HELD_KEY]).toBeUndefined()
    expect(heldOf(w)).toBeUndefined()
  })

  test('"server": no start and no card here; OW hears "starting", and the record is written once', LONG, async ($, on) => {
    const w = home(on, 'server')
    await tickOnce($, w)
    await minutesOn(w, 2)
    const first = heldOf(w)?.[CEDAR]
    expect(first).toBeGreaterThanOrEqual(NOW)
    await minutesOn(w, 10)
    expect(starts(w)).toEqual([])
    expect(proposals(w)).toEqual([])
    expect(heldOf(w)).toEqual({ [CEDAR]: first })
    expect(w.storeCalls.unchangedKeys[SERVER_HELD_KEY]).toBeUndefined()
    expect(toldOf(w)).toMatchObject({ pinned: false, why_not: 'no_thread', start_why: 'starting' })
  })

  test('30 minutes with still no thread there: it is started here, as before', LONG, async ($, on) => {
    const w = home(on, 'server', { store: { [SERVER_HELD_KEY]: { [CEDAR]: NOW - HELD_MS } } })
    await tickOnce($, w)
    await minutesOn(w, 3)
    expect(starts(w).length).toBe(1)
  })

  test('no thread of the server seen for an hour: today\'s rule at once, and nobody is held', LONG, async ($, on) => {
    const w = home(on, 'server', { pinsRead: () => devices(mac(), server(2)) })
    await tickOnce($, w)
    await minutesOn(w, 3)
    expect(starts(w).length).toBe(1)
    expect(heldOf(w)).toBeUndefined()
  })

  test('a person with no server at all: today\'s rule', LONG, async ($, on) => {
    const w = home(on, 'server', { pinsRead: () => devices(mac()) })
    await tickOnce($, w)
    await minutesOn(w, 3)
    expect(starts(w).length).toBe(1)
  })

  test('auto-start off: its card still does not go up while the server has it', LONG, async ($, on) => {
    const w = home(on, 'server', { startMissing: false })
    await tickOnce($, w)
    await minutesOn(w, 4)
    expect([starts(w).length, proposals(w).length]).toEqual([0, 0])
  })

  test('a client that has a thread now is forgotten; so is everyone once the setting is "computer" again', LONG, async ($, on) => {
    const w = home(on, 'server', { threads: [thread(SELF, 'this one', 0), thread('local_c9', 'Unrelated notes', 100)], store: { [SERVER_HELD_KEY]: { [CEDAR]: NOW - MIN, [ACME]: NOW - MIN } } })
    await tickOnce($, w)
    // Acme is not on the list at all: forgotten by the first sync
    expect(Object.keys(heldOf(w) ?? {})).toEqual([CEDAR])
    w.stored['mm.links'] = { [CEDAR]: 'local_c9' }
    await minutesOn(w, 12)
    expect(heldOf(w)).toEqual({})
    w.stored[SERVER_HELD_KEY] = { [CEDAR]: NOW }
    w.setFeed(saying('computer'))
    await minutesOn(w, 12)
    expect(heldOf(w)).toEqual({})
  })
})

describe('a start the person asked for', () => {
  test('kickoffs for one client: started here all the same, and its answer says why here', LONG, async ($, on) => {
    const w = home(on, 'server')
    await tickOnce($, w)
    const said = await tool($, 'kickoffs Cedar Dental')
    expect(kicksIn(said).length).toBe(1)
    expect(said.endsWith(`\n\n${HERE_BECAUSE_ASKED}`)).toBe(true)
    expect(HERE_BECAUSE_ASKED).toBe('New client threads open on your server. This one opens here because you asked.')
  })

  test('"computer", or no client named: the answer as before', LONG, async ($, on) => {
    const w = home(on, 'computer')
    await tickOnce($, w)
    expect(await tool($, 'kickoffs Cedar Dental')).not.toContain(ON_SERVER)
  })
  test('every missing one: the answer as before', LONG, async ($, on) => {
    const w = home(on, 'server')
    await tickOnce($, w)
    expect(await tool($, 'kickoffs')).not.toContain(ON_SERVER)
  })
})

describe('the line under Needs you', () => {
  const SET = 'mm-open-on-set'
  const labelOf = async (ui: Awaited<ReturnType<typeof pane>>) => (await buttons(ui)).find(b => b[0] === SET)?.[1]

  test('"server": the line and its button; the press saves "computer", says Saved. and turns the line', LONG, async ($, on) => {
    const w = home(on, 'server', { placement: body => ({ status: 200, body: { ok: true, work_on: body.work_on } }) })
    await tickOnce($, w)
    const ui = await pane($)
    expect(await lines(ui)).toContain('New client threads open on your server.')
    expect(await labelOf(ui)).toBe('Open them on this computer')
    await ui.press({ key: SET })
    expect(w.placementPosts.map(p => [p.method, p.body])).toEqual([['POST', { work_on: 'computer' }]])
    const after = await lines(ui)
    expect(after).toContain('Saved.')
    expect(after).toContain('New client threads open on this computer first.')
    expect(await labelOf(ui)).toBe('Open them on your server')
    expect([ON_SERVER, ON_COMPUTER, TO_COMPUTER, TO_SERVER]).toEqual(['New client threads open on your server.', 'New client threads open on this computer first.', 'Open them on this computer', 'Open them on your server'])
    await ui.unmount()
  })

  test('⛔ OW did not save it: never "Saved.", the words say why, and the line stays', LONG, async ($, on) => {
    let answer: ReturnType<NonNullable<Opts['placement']>> = 'network'
    const w = home(on, 'server', { placement: () => answer })
    await tickOnce($, w)
    const ui = await pane($)
    for (const [a, says] of [
      ['network', "Couldn't save: Onboarding Wizard didn't answer. Try again in a minute."],
      [{ status: 503, body: { ok: false, code: 'write_failed' } }, "Couldn't save: Onboarding Wizard had a problem. Try again in a minute."],
      [{ status: 401, body: {} }, "Couldn't save: Onboarding Wizard didn't accept this computer's sign-in."],
      [{ status: 404, body: { error: 'not_found' } }, "Couldn't save: Onboarding Wizard doesn't have this setting yet."],
      [{ status: 200, body: '<html>' }, "Couldn't save: Onboarding Wizard's answer couldn't be read. Try again."],
      [{ status: 200, body: { ok: true, work_on: 'server' } }, "Couldn't save: Onboarding Wizard's answer couldn't be read. Try again."],
    ] as const) {
      answer = a as never
      await ui.press({ key: SET })
      const drawn = await lines(ui)
      expect(drawn).toContain(says)
      expect(drawn).not.toContain('Saved.')
      expect(drawn).toContain(ON_SERVER)
    }
    await ui.unmount()
  })

  test('"computer": shown to a person whose server was seen in the last day, and to no one else; no word: no line', LONG, async ($, on) => {
    const w = home(on, 'computer', { pinsRead: () => devices(mac(), server(3)) })
    await tickOnce($, w)
    const ui = await pane($)
    expect(await lines(ui)).toContain(ON_COMPUTER)
    expect(await labelOf(ui)).toBe(TO_SERVER)
    await ui.unmount()
  })
  test('"computer" and no server: no line', LONG, async ($, on) => {
    const w = home(on, 'computer', { pinsRead: () => devices(mac()) })
    await tickOnce($, w)
    const ui = await pane($)
    expect((await lines(ui)).join('\n')).not.toContain('New client threads open')
    await ui.unmount()
  })
  test('no word from OW: no line, whatever server they have', LONG, async ($, on) => {
    const w = home(on, undefined)
    await tickOnce($, w)
    const ui = await pane($)
    expect((await lines(ui)).join('\n')).not.toContain('New client threads open')
    await ui.unmount()
  })
})

describe('mm open-on, and mm status', () => {
  test('sets it, says which is on, and names a word it cannot read', LONG, async ($, on) => {
    const w = home(on, 'server', { placement: body => ({ status: 200, body: { ok: true, work_on: body.work_on } }) })
    await tickOnce($, w)
    expect(await mm($, 'open-on')).toBe(`${ON_SERVER} Type /mm open-on server or /mm open-on computer.`)
    expect(await mm($, 'open-on moon')).toContain('Type /mm open-on server or /mm open-on computer.')
    expect(w.placementPosts).toEqual([])
    expect(await mm($, 'open-on computer')).toBe(`Saved. ${ON_COMPUTER}`)
    expect(await tool($, 'open-on server')).toBe(`Saved. ${ON_SERVER}`)
    expect(w.placementPosts.map(p => p.body)).toEqual([{ work_on: 'computer' }, { work_on: 'server' }])
    expect(await mm($, 'status')).toContain(ON_SERVER)
  })

  test('not saved: it says so, and never "Saved."', LONG, async ($, on) => {
    home(on, 'server', { placement: () => 'network' })
    const said = await mm($, 'open-on computer')
    expect(said).toContain("Couldn't save: ")
    expect(said).not.toContain('Saved.')
  })

  test('in a thread on the server, over SSH: read from OW now, and it says so when OW does not answer', LONG, async ($, on) => {
    let status = 200
    const old = { at: NOW - 120 * HOUR, member: 'x', items: [], pinned: 0, recs: {}, workOn: 'computer' }
    const w = home(on, 'server', { env: { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', HOME: '/home/someone', CLAUDE_SSH_CHILD: '1' }, feedStatus: () => status, store: { 'mm.last': old } } as Opts)
    expect(await mm($, 'status')).toContain(ON_SERVER)
    w.setFeed(saying('computer'))
    expect(await mm($, 'status')).toContain('New client threads open on your computer first.')
    status = 500
    expect(await mm($, 'status')).toContain('Where new client threads open could not be read just now.')
  })

  test('mm status with "computer", and help has it', LONG, async ($, on) => {
    const w = home(on, 'computer')
    await tickOnce($, w)
    expect(await mm($, 'status')).toContain(ON_COMPUTER)
    expect(helpText('open-on')).toContain('"open-on server|computer"')
    expect(helpText('')).toContain('"open-on server|computer"')
    expect(MM_TOOL_TEXT).toContain('"open-on server|computer" (only when the person asks)')
  })
})

describe('the plans strip in a thread on the server', () => {
  const ALERTER = '/home/someone/.claude-usage-alerter/state.json'
  const reading = (minutes: number) => ({ rob: { label: 'rob@', last_reading: { five_hour_pct: null, five_hour_reset: null, seven_day_pct: 63, seven_day_reset: Math.round((NOW + 72 * HOUR) / 1000), checked_at: new Date(NOW - minutes * MIN).toISOString() } } })
  /** The copy a bridge that no longer syncs left behind, five days ago. */
  const old = {
    at: NOW - 120 * HOUR,
    plans: { accounts: [{ key: 'rob', weekPct: 20, weekResetsAt: NOW - 90 * HOUR, fivePct: null, fiveResetsAt: null, checkedAt: NOW - 120 * HOUR }], here: null, live: null, fable: {} },
  }
  const over = { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', HOME: '/home/someone', CLAUDE_SSH_CHILD: '1' }
  const lane = { CLAUDE_CODE_ENTRYPOINT: 'cli', HOME: '/home/someone' }
  const LANES = { '/home/someone/.massmarket-server-lanes/lanes.json': { text: '[]', mtimeMs: NOW } }
  const strip = async (ui: Awaited<ReturnType<typeof pane>>) => (await lines(ui)).filter(l => l.includes('rob@'))

  for (const [what, opts] of [
    ['over SSH', { env: over }],
    ['on its own there, the bridge paused', { env: lane, terminal: true, files: LANES, store: { 'mm.paused': true } }],
  ] as Array<[string, Opts]>) {
    test(`${what}: the record is read now, never the stored copy`, LONG, async ($, on) => {
      world(on, { ...opts, files: { ...(opts.files ?? {}), [ALERTER]: { text: JSON.stringify(reading(4)), mtimeMs: NOW - 4 * MIN } }, store: { 'mm.usage': old, ...(opts.store ?? {}) } })
      await mm($, '')
      const ui = await pane($)
      const said = await strip(ui)
      expect(said).toHaveLength(1)
      expect(said[0]).toMatch(/^rob@: 37% left/)
      await ui.unmount()
    })

    test(`${what}, and the record cannot be read: no line at all`, LONG, async ($, on) => {
      world(on, { ...opts, store: { 'mm.usage': old, ...(opts.store ?? {}) } })
      await mm($, '')
      const ui = await pane($)
      expect(await strip(ui)).toEqual([])
      await ui.unmount()
    })
  }

  test('⛔ a thread there never shows the line or its button', LONG, async ($, on) => {
    const w = home(on, 'server', { env: over, store: { 'mm.last': { at: NOW, member: 'x', items: [], pinned: 0, recs: {}, workOn: 'server' } } })
    await tickOnce($, w)
    const ui = await pane($)
    expect((await lines(ui)).join('\n')).not.toContain('New client threads open')
    expect((await buttons(ui)).some(b => b[0] === 'mm-open-on-set')).toBe(false)
    await ui.unmount()
    expect(await mm($, 'open-on computer')).not.toContain('Saved.')
    expect(w.placementPosts).toEqual([])
  })
})
