import { describe, expect, test } from 'claude-code/testing'

import { ME, NOW, ago, fakeApp, hooks, meminfoFor, mm, next, pid, tool } from './fake-app.test-helper'
import type { FakeThread } from './fake-app.test-helper'
import type { Feed } from './queue'
import { VERSION } from './register'

// ⛔ (0.7.136, Rob 2026-12-15 ~9:40 AM ET: "The resources available on the machine need to determine how much we're building at one
// time, and it should be controlled as well as possible. Remote control should only be turned on when something is needed from that
// team member on that thread. We need to be very careful about how many threads we're running in parallel so their machines don't
// crash.") The cap on threads at once, and Remote Control on a teammate's computer, in a pretend desktop app (fake-app.test-helper.ts):
// one store, one app, a process for each thread. Every client below is made up.

const LONG = { timeoutMs: 60_000 }
const startIn = (t: unknown) => hooks['session.start']?.(t, { cwd: '/w', surface: 'desktop', isInteractive: false }, next)
const settleAll = async () => {
  for (let i = 0; i < 50_000; i++) await Promise.resolve()
}
/** An unanswered client message, received so many hours ago, on a client the viewer owns. */
const mail = (n: number, name: string, hoursAgo = 2) => ({
  message_id_key: `m${n}-${hoursAgo}`, received_at: ago(hoursAgo), sender: 'client@example.com', subject: 'Question', snippet: 'hello',
  project_id: pid(n), project_name: name, reply_status: 'unanswered', project_owner_email: ME,
})
type W = ReturnType<typeof fakeApp>
const tick = async (w: W, minutes = 1) => {
  for (let i = 0; i < minutes; i++) {
    await w.advance(60_000)
    await settleAll()
  }
}
const notices = (w: W) => w.written.filter(f => f.path.endsWith('bridge-notices.log')).flatMap(f => f.text.split('\n'))

describe('0.7.136 the cap on threads at once: what the bridge wakes waits for room, in pin order, due first, and none is dropped', () => {
  test('an 8 GB computer (2 at once) with two threads of the person\'s working: no update goes; once they finish, all three go, soonest due first, never more than 2 set going at once', LONG, async () => {
    // three clients, each with its own thread here; the soonest due is the one whose mail came first
    const feed: Feed = { member: ME, role: 'builder', tickets: {}, threads: [], drafts: [], mail: [mail(91, 'Client Nine One', 5), mail(92, 'Client Nine Two', 4), mail(93, 'Client Nine Three', 3)] }
    const ids = ['local_chooser', 'local_t91', 'local_t92', 'local_t93', 'local_busy1', 'local_busy2']
    const w = fakeApp(feed, ids.map(sessionId => ({ sessionId, ...(sessionId.startsWith('local_busy') ? { isRunning: true, lastActivityAt: new Date(NOW).toISOString() } : {}) })), [], { every: true })
    w.memory.meminfo = meminfoFor(8, 10)
    w.put('mm.links', { [pid(91)]: 'local_t91', [pid(92)]: 'local_t92', [pid(93)]: 'local_t93' })
    // the thread that polls is none of these: the chooser chooses from the sync on record (a /mm in it every five minutes)
    w.put('mm.lease', { owner: 'cli:local_nobody', until: NOW + 24 * 3_600_000, version: VERSION })
    const chooser = w.session('local_chooser')
    await mm(chooser, '')
    await startIn(chooser)
    await w.advance(4_000)
    await settleAll()
    // 30 minutes: due from 10 minutes on, and held all that time
    for (let i = 1; i <= 30; i++) {
      await tick(w)
      if (i % 5 === 0) await mm(chooser, '')
    }
    expect(w.sends()).toEqual([])
    expect(w.stored('mm.load')).toMatchObject({ cap: 2, base: 2, level: 'normal' })
    // nothing is on record for any of them: nothing lost
    expect(((w.stored('mm.autoupdates') ?? []) as Array<{ pid: string }>).map(r => r.pid)).toEqual([])
    expect(w.stored('mm.updating') ?? {}).toEqual({})
    // the notice log says why, once per sync on record
    const held = notices(w).filter(l => l.includes("held at this computer's cap: 2 working of 2 at once (8 GB of memory: 2 at once · memory normal · plan normal); Client Nine One"))
    expect(held.length).toBeGreaterThan(0)
    expect(held.length).toBeLessThanOrEqual(7)

    // the person's two threads finish their turns
    for (const sid of ['local_busy1', 'local_busy2']) (w.app.get(sid) as FakeThread).isRunning = false
    const sentAt: number[] = []
    for (let i = 1; i <= 8; i++) {
      await tick(w)
      while (sentAt.length < w.sends().length) sentAt.push(i)
      // never more than the cap set going at one time
      expect(w.sends().length - sentAt.filter(t => t < i - 1).length).toBeLessThanOrEqual(2)
    }
    expect(w.sends().map(c => c.args.session_id)).toEqual(['local_t91', 'local_t92', 'local_t93'])
    // the first two went together, the third once the first two were no longer counted as setting going
    expect(sentAt[0]).toBe(sentAt[1])
    expect((sentAt[2] as number) > (sentAt[1] as number)).toBe(true)
  })

  test('under critical memory the cap is 1, whatever the size; /mm status says the number and why', LONG, async () => {
    const feed: Feed = { member: ME, role: 'builder', tickets: {}, threads: [], drafts: [], mail: [] }
    const w = fakeApp(feed, [{ sessionId: 'local_hub' }], [], { every: true })
    // 48 GB, with available memory under half the reserve
    w.memory.meminfo = `MemTotal:       ${48 * 1024 * 1024} kB\nMemFree:        1000 kB\nMemAvailable:   ${3 * 1024 * 1024} kB\n`
    const hub = w.session('local_hub')
    await startIn(hub)
    await w.advance(4_000)
    await settleAll()
    expect(w.stored('mm.load')).toMatchObject({ cap: 1, base: 8, level: 'critical' })
    expect(await mm(hub, 'status')).toContain('\nthreads at once: 1 on this computer (48 GB of memory: 8 at once · memory critical: 1 · plan normal) · 0 working now · over it the bridge starts and wakes nothing')
  })
})

describe('0.7.136 Remote Control on a teammate\'s computer: only the threads that need them, off once answered; pins never come off for it', () => {
  const HUB = 'local_hub'
  const rcCalls = (w: W) => w.calls.filter(c => c.tool === 'set_remote_control').map(c => [String(c.args.session_id), c.args.enabled])
  const rcOf = (w: W, sid: string) => (w.app.get(sid) as FakeThread).remoteControlActive

  async function teammate(feed: Feed, threads: Array<Partial<FakeThread> & { sessionId: string }>, links: Record<string, string>, opts: { rc?: 'on' | 'off'; appDefault?: boolean; work?: string[]; workOnly?: boolean } = {}) {
    const w = fakeApp(feed, [{ sessionId: HUB, lastActivityAt: ago(48) }, ...threads], [], { every: true })
    w.appConfig.rcDefault = opts.appDefault ?? true
    // (0.7.141) the folders the time-tracking hook tracks (left out: there is no consent file, no work folder known), and /mm rc work on
    if (opts.work) w.tracked.allowlist = opts.work
    if (opts.workOnly) w.put('mm.rcwork', { on: true })
    if (opts.rc) w.put('mm.rcpin', { on: opts.rc === 'on' })
    w.put('mm.links', links)
    const hub = w.session(HUB)
    await startIn(hub)
    await w.advance(4_000)
    await settleAll()
    return { w, hub }
  }

  test('with the app\'s default on and /mm rc never typed: the thread pinned for a client who needs them gets it; their own pinned lane does not; Remote Control the app turned on elsewhere goes off', LONG, async () => {
    const feed: Feed = { member: ME, role: 'builder', tickets: {}, threads: [], drafts: [], mail: [mail(93, 'Client Nine Three', 2)] }
    const { w } = await teammate(
      feed,
      [
        { sessionId: 'local_t93', lastActivityAt: ago(2) },
        { sessionId: 'local_lane', pinned: true, lastActivityAt: ago(1) },
        { sessionId: 'local_new', remoteControlActive: true, lastActivityAt: ago(0.5) },
      ],
      { [pid(93)]: 'local_t93' },
    )
    await tick(w, 3)
    expect((w.app.get('local_t93') as FakeThread).pinned).toBe(true)
    expect(rcOf(w, 'local_t93')).toBe(true)
    expect(rcOf(w, 'local_lane')).toBe(false)
    expect(rcOf(w, 'local_new')).toBe(false)
    expect(rcCalls(w)).not.toContainEqual(['local_lane', true])
    // the lane's pin is the person's, and stays
    expect((w.app.get('local_lane') as FakeThread).pinned).toBe(true)
    expect(await mm(w.session(HUB), 'rc')).toBe('Remote Control follows the threads that need you on this computer: on. Type /mm rc on or /mm rc off.')

    // the client is answered: the next sync drops it from the threads that need them, and its Remote Control goes off
    feed.mail = []
    await mm(w.session(HUB), '')
    await tick(w, 2)
    expect(rcOf(w, 'local_t93')).toBe(false)
    expect(rcCalls(w)).toContainEqual(['local_t93', false])
  })

  test('/mm rc off with the default on: nothing is switched on, and what the app turned on still goes off where nobody needs it', LONG, async () => {
    const feed: Feed = { member: ME, role: 'builder', tickets: {}, threads: [], drafts: [], mail: [mail(93, 'Client Nine Three', 2)] }
    const { w, hub } = await teammate(feed, [{ sessionId: 'local_t93', lastActivityAt: ago(2) }, { sessionId: 'local_new', remoteControlActive: true, lastActivityAt: ago(0.5) }], { [pid(93)]: 'local_t93' }, { rc: 'off' })
    await tick(w, 3)
    expect(rcOf(w, 'local_t93')).toBe(false)
    expect(rcCalls(w).filter(([, on]) => on === true)).toEqual([])
    expect(rcOf(w, 'local_new')).toBe(false)
    expect(await mm(hub, 'status')).toContain('you typed /mm rc off, so the bridge switches no thread on')
    expect(await mm(hub, 'rc')).toBe('Remote Control follows the threads that need you on this computer: switching off only (you typed /mm rc off). Type /mm rc on or /mm rc off.')
  })

  test('with the default off and /mm rc never typed: the pass does not run, Remote Control they switched on stays theirs, and status says why', LONG, async () => {
    const feed: Feed = { member: ME, role: 'builder', tickets: {}, threads: [], drafts: [], mail: [mail(93, 'Client Nine Three', 2)] }
    const { w, hub } = await teammate(feed, [{ sessionId: 'local_t93', lastActivityAt: ago(2) }, { sessionId: 'local_mine', remoteControlActive: true, lastActivityAt: ago(0.5) }], { [pid(93)]: 'local_t93' }, { appDefault: false })
    await tick(w, 3)
    expect(rcCalls(w)).toEqual([])
    expect(rcOf(w, 'local_mine')).toBe(true)
    expect(await mm(hub, 'status')).toContain('\nremote control: the bridge switches it on only for the threads that need you, and only while the app\'s setting "Connect new sessions to Remote Control" is on')
    expect(await mm(hub, 'rc')).toBe('Remote Control follows the threads that need you on this computer: off (the app\'s setting "Connect new sessions to Remote Control" is off). Type /mm rc on or /mm rc off.')
  })

  test('critical memory: Remote Control on fewer threads, every pin kept', LONG, async () => {
    const feed: Feed = { member: ME, role: 'builder', tickets: {}, threads: [], drafts: [], mail: [mail(91, 'Client Nine One', 2), mail(92, 'Client Nine Two', 3), mail(93, 'Client Nine Three', 4)] }
    const { w } = await teammate(
      feed,
      [{ sessionId: 'local_t91', lastActivityAt: ago(1) }, { sessionId: 'local_t92', lastActivityAt: ago(2) }, { sessionId: 'local_t93', lastActivityAt: ago(3) }],
      { [pid(91)]: 'local_t91', [pid(92)]: 'local_t92', [pid(93)]: 'local_t93' },
    )
    await tick(w, 2)
    expect(['local_t91', 'local_t92', 'local_t93'].map(s => rcOf(w, s))).toEqual([true, true, true])
    // memory runs short: room for one thread with Remote Control
    w.memory.meminfo = meminfoFor(48, 1)
    await tick(w, 4)
    expect(['local_t91', 'local_t92', 'local_t93'].map(s => rcOf(w, s))).toEqual([true, false, false])
    // ⛔ never an unpin for load
    expect(w.calls.filter(c => c.tool === 'set_pinned' && c.args.pinned === false)).toEqual([])
    expect(['local_t91', 'local_t92', 'local_t93'].map(s => (w.app.get(s) as FakeThread).pinned)).toEqual([true, true, true])
  })

  test('the founder\'s computer keeps his 12-14 rule: with /mm rc on, every pinned thread within the cap, his own lane too', LONG, async () => {
    const feed: Feed = { member: ME, role: 'founder', tickets: {}, threads: [], drafts: [], mail: [] }
    const { w } = await teammate(feed, [{ sessionId: 'local_lane', pinned: true, lastActivityAt: ago(1) }], {}, { rc: 'on' })
    await tick(w, 2)
    expect(rcOf(w, 'local_lane')).toBe(true)
  })

  // ⛔ (0.7.141, a teammate, 2026-12-17: "if I open a chat in another directory in another project ... that rule shouldn't apply there",
  // and "if it's possible that this rule applies to only my PC even though Rob updates the bridge, that would be ideal") The bridge is
  // enabled only in the work folder, but its pass read every thread the app lists: a personal thread's Remote Control, which the app's
  // default gave it, went off as soon as its turn ended. /mm rc work on keeps the pass to the folders the hook tracks, on that computer
  // alone; off by default, so every other computer works as before.
  const WORK = '/home/someone/Massmarket'
  const PERSONAL = '/home/someone/personal'

  test('0.7.141 off by default: with work folders known and /mm rc work never typed, a personal thread\'s Remote Control still goes off, as before', LONG, async () => {
    const feed: Feed = { member: ME, role: 'builder', tickets: {}, threads: [], drafts: [], mail: [] }
    const { w, hub } = await teammate(feed, [{ sessionId: 'local_personal', remoteControlActive: true, lastActivityAt: ago(0.5), cwd: PERSONAL }], {}, { work: [WORK] })
    await tick(w, 2)
    expect(rcOf(w, 'local_personal')).toBe(false)
    expect(w.stored('mm.rcwork')).toBeUndefined()
    expect(await mm(hub, 'rc work')).toBe('Remote Control in the work folders only: off on this computer. Type /mm rc work on or /mm rc work off.')
    expect(await mm(hub, 'status')).not.toContain('remote control in the work folders only')
  })

  test('0.7.141 with /mm rc work on: a teammate\'s thread outside the work folders keeps the Remote Control it has; inside them the rule is as before', LONG, async () => {
    const feed: Feed = { member: ME, role: 'builder', tickets: {}, threads: [], drafts: [], mail: [mail(93, 'Client Nine Three', 2)] }
    const { w, hub } = await teammate(
      feed,
      [
        { sessionId: 'local_t93', lastActivityAt: ago(2), cwd: `${WORK}/clients` },
        { sessionId: 'local_new', remoteControlActive: true, lastActivityAt: ago(0.5), cwd: WORK },
        { sessionId: 'local_personal', remoteControlActive: true, lastActivityAt: ago(0.4), cwd: PERSONAL },
        // a folder whose name only starts like the work folder's is outside it
        { sessionId: 'local_lookalike', remoteControlActive: true, lastActivityAt: ago(0.3), cwd: `${WORK}-old` },
      ],
      { [pid(93)]: 'local_t93' },
      { work: [WORK], workOnly: true },
    )
    await tick(w, 3)
    // inside: the client who needs them gets it, what the app turned on elsewhere goes off, as in 0.7.136
    expect(rcOf(w, 'local_t93')).toBe(true)
    expect(rcOf(w, 'local_new')).toBe(false)
    // outside: never asked, never on record
    expect(rcOf(w, 'local_personal')).toBe(true)
    expect(rcOf(w, 'local_lookalike')).toBe(true)
    expect(rcCalls(w).filter(([sid]) => sid === 'local_personal' || sid === 'local_lookalike')).toEqual([])
    const record = (w.stored('mm.rc') ?? {}) as Record<string, unknown>
    expect(Object.keys(record).filter(sid => sid === 'local_personal' || sid === 'local_lookalike')).toEqual([])
    expect(await mm(hub, 'status')).toContain(`\nremote control in the work folders only: on · ${WORK} · a thread in any other folder is left as it is`)
  })

  test('0.7.141 /mm rc work on, typed after the bridge put a personal thread on record: it comes off the record and is left alone from then on; off again reads every thread', LONG, async () => {
    const feed: Feed = { member: ME, role: 'builder', tickets: {}, threads: [], drafts: [], mail: [] }
    const { w, hub } = await teammate(feed, [{ sessionId: 'local_personal', remoteControlActive: true, lastActivityAt: ago(0.5), cwd: PERSONAL }], {}, { work: [WORK] })
    await tick(w, 2)
    expect(rcOf(w, 'local_personal')).toBe(false)
    expect(await mm(hub, 'rc work on')).toBe('Remote Control in the work folders only: on. On this computer the bridge switches Remote Control on or off only on threads in the folders the time tracker tracks; a thread in any other folder keeps whatever Remote Control it has, and does not count against the number this computer allows.')
    expect(w.stored('mm.rcwork')).toEqual({ on: true })
    expect(await mm(hub, 'rc work')).toBe('Remote Control in the work folders only: on on this computer. Type /mm rc work on or /mm rc work off.')
    // the person turns Remote Control on there again
    ;(w.app.get('local_personal') as FakeThread).remoteControlActive = true
    const before = rcCalls(w).length
    await tick(w, 3)
    expect(rcOf(w, 'local_personal')).toBe(true)
    expect(rcCalls(w).slice(before)).toEqual([])
    expect(Object.keys((w.stored('mm.rc') ?? {}) as Record<string, unknown>)).not.toContain('local_personal')
    // off again: the pass reads every thread, as before
    expect(await mm(hub, 'rc work off')).toBe('Remote Control in the work folders only: off. The bridge reads every thread on this computer again, wherever it runs.')
    expect(w.stored('mm.rcwork')).toEqual({ on: false })
    await tick(w, 2)
    expect(rcOf(w, 'local_personal')).toBe(false)
  })

  test('0.7.141 /mm rc work on with no work folder known: every thread counts, and status says why', LONG, async () => {
    const feed: Feed = { member: ME, role: 'builder', tickets: {}, threads: [], drafts: [], mail: [] }
    const { w, hub } = await teammate(feed, [{ sessionId: 'local_personal', remoteControlActive: true, lastActivityAt: ago(0.5), cwd: PERSONAL }], {}, { workOnly: true })
    await tick(w, 2)
    expect(rcOf(w, 'local_personal')).toBe(false)
    expect(await mm(hub, 'status')).toContain('\nremote control in the work folders only: on · no work folder is known on this computer (the time tracker lists none), so every thread counts')
  })

  test('0.7.141 the founder\'s computer with /mm rc work on: a thread he pinned outside the work folders gets no Remote Control from the bridge; one inside does', LONG, async () => {
    const feed: Feed = { member: ME, role: 'founder', tickets: {}, threads: [], drafts: [], mail: [] }
    const { w } = await teammate(
      feed,
      [
        { sessionId: 'local_lane', pinned: true, lastActivityAt: ago(1), cwd: WORK },
        { sessionId: 'local_personal', pinned: true, lastActivityAt: ago(0.5), cwd: PERSONAL },
      ],
      {},
      { rc: 'on', work: [WORK], workOnly: true },
    )
    await tick(w, 2)
    expect(rcOf(w, 'local_lane')).toBe(true)
    expect(rcOf(w, 'local_personal')).toBe(false)
    expect(rcCalls(w).filter(([sid]) => sid === 'local_personal')).toEqual([])
  })
})

describe('0.7.136 Start missing threads hands out no more new threads than the computer has room for', () => {
  test('a 16 GB computer (3 at once) with two threads working: one handed out, the rest wait, in order, and the answer says why', LONG, async () => {
    const feed: Feed = { member: ME, role: 'builder', tickets: {}, threads: [], drafts: [], mail: [mail(91, 'Client Nine One', 5), mail(92, 'Client Nine Two', 4), mail(93, 'Client Nine Three', 3)] }
    const w = fakeApp(feed, [{ sessionId: 'local_hub' }, { sessionId: 'local_busy1', isRunning: true }, { sessionId: 'local_busy2', isRunning: true }], [], { every: true, tools: 'start' })
    w.memory.meminfo = meminfoFor(16, 10)
    const hub = w.session('local_hub')
    await startIn(hub)
    await w.advance(4_000)
    await settleAll()
    const said = await tool(hub, 'kickoffs')
    const handed = JSON.parse(said.split('\n').find(l => l.startsWith('[')) ?? '[]') as Array<{ client: string }>
    expect(handed.map(k => k.client)).toEqual(['Client Nine One'])
    expect(said).toContain('2 clients wait for room on this computer: it runs 3 threads at once (16 GB of memory: 3 at once · memory normal · plan normal), and 2 are working now and 1 is starting. Start no more now, and tell the person so in one line.')
    // the next ask, the threads still working and the first one pending: none more
    const again = await tool(hub, 'kickoffs')
    expect(again).not.toContain('"arguments"')
    expect(again).toContain('2 clients wait for room on this computer')
    // the person's threads finish: the next two go, soonest due first
    for (const sid of ['local_busy1', 'local_busy2']) (w.app.get(sid) as FakeThread).isRunning = false
    const third = await tool(hub, 'kickoffs')
    const next2 = JSON.parse(third.split('\n').find(l => l.startsWith('[')) ?? '[]') as Array<{ client: string }>
    expect(next2.map(k => k.client)).toEqual(['Client Nine Two', 'Client Nine Three'])
    expect(third).not.toContain('wait for room')
  })
})

// ⛔ (0.7.137, Rob 2026-12-15 ~11:30 AM ET: "I don't need to be throttled" ... "clear the thing that's limiting me") The founder's
// computer has no cap: only macOS's critical memory level holds what the bridge starts or wakes there. A teammate's keeps 0.7.136's.
describe('0.7.137 the founder\'s computer has no cap on threads at once, except while memory is critical', () => {
  test('a 48 GB founder\'s computer with twelve of his threads working: nothing is held for room, and status says no cap', LONG, async () => {
    const feed: Feed = { member: ME, role: 'founder', tickets: {}, threads: [], drafts: [], mail: [] }
    const busy = Array.from({ length: 12 }, (_, i) => ({ sessionId: `local_busy${i + 1}`, isRunning: true, lastActivityAt: new Date(NOW).toISOString() }))
    const w = fakeApp(feed, [{ sessionId: 'local_hub' }, ...busy], [], { every: true })
    w.memory.meminfo = meminfoFor(48, 10)
    const hub = w.session('local_hub')
    await mm(hub, '')
    await startIn(hub)
    await w.advance(4_000)
    await settleAll()
    await tick(w, 2)
    const status = await mm(hub, 'status')
    expect(status).toContain("\nthreads at once: no cap on this computer (the founder's computer · 48 GB of memory · memory normal) · ")
    expect(status).toContain("only macOS's critical memory level holds what the bridge starts or wakes")
    expect(notices(w).filter(l => l.includes("held at this computer's cap"))).toEqual([])
  })

  test('the founder\'s computer under critical memory: one at a time until it eases, and status says why', LONG, async () => {
    const feed: Feed = { member: ME, role: 'founder', tickets: {}, threads: [], drafts: [], mail: [] }
    const w = fakeApp(feed, [{ sessionId: 'local_hub' }], [], { every: true })
    w.memory.meminfo = `MemTotal:       ${48 * 1024 * 1024} kB\nMemFree:        1000 kB\nMemAvailable:   ${3 * 1024 * 1024} kB\n`
    const hub = w.session('local_hub')
    await mm(hub, '')
    await startIn(hub)
    await w.advance(4_000)
    await settleAll()
    expect(await mm(hub, 'status')).toContain("\nthreads at once: 1 on this computer while memory is critical (the founder's computer · 48 GB of memory · memory critical: 1 until it eases) · ")
  })

  test('Start missing threads on the founder\'s computer with twelve threads working: every client is handed out', LONG, async () => {
    const feed: Feed = { member: ME, role: 'founder', tickets: {}, threads: [], drafts: [], mail: [mail(91, 'Client Nine One', 5), mail(92, 'Client Nine Two', 4), mail(93, 'Client Nine Three', 3)] }
    const busy = Array.from({ length: 12 }, (_, i) => ({ sessionId: `local_busy${i + 1}`, isRunning: true }))
    const w = fakeApp(feed, [{ sessionId: 'local_hub' }, ...busy], [], { every: true, tools: 'start' })
    w.memory.meminfo = meminfoFor(48, 10)
    const hub = w.session('local_hub')
    await mm(hub, '')
    await startIn(hub)
    await w.advance(4_000)
    await settleAll()
    const said = await tool(hub, 'kickoffs')
    const handed = JSON.parse(said.split('\n').find(l => l.startsWith('[')) ?? '[]') as Array<{ client: string }>
    expect(handed.map(k => k.client)).toEqual(['Client Nine One', 'Client Nine Two', 'Client Nine Three'])
    expect(said).not.toContain('wait for room')
  })

  test('a teammate\'s computer keeps the cap: a 16 GB builder\'s with two working still gets one', LONG, async () => {
    const feed: Feed = { member: ME, role: 'builder', tickets: {}, threads: [], drafts: [], mail: [mail(91, 'Client Nine One', 5), mail(92, 'Client Nine Two', 4)] }
    const w = fakeApp(feed, [{ sessionId: 'local_hub' }, { sessionId: 'local_busy1', isRunning: true }, { sessionId: 'local_busy2', isRunning: true }], [], { every: true, tools: 'start' })
    w.memory.meminfo = meminfoFor(16, 10)
    const hub = w.session('local_hub')
    await mm(hub, '')
    await startIn(hub)
    await w.advance(4_000)
    await settleAll()
    const said = await tool(hub, 'kickoffs')
    const handed = JSON.parse(said.split('\n').find(l => l.startsWith('[')) ?? '[]') as Array<{ client: string }>
    expect(handed.map(k => k.client)).toEqual(['Client Nine One'])
    expect(said).toContain('1 client waits for room on this computer')
  })
})
