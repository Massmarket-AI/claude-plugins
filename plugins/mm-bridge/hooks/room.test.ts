// 0.7.148: the live resource feed, the bridge's half (brief-resource-feed 2026-12-18 BR-5 to BR-7, and v2: `POST /device-room`).
//
// Rob, 2026-12-18: "Resource management involves team availability, token availability, and computer resources. I think a live
// table that knows all of that and that's kept up to date with code across the system is something that'd be a benefit to not
// only us but our clients." And on one profile: "The server should always be working on the same one I'm in."
//
// Every client, person, process and thread below is made up.

import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import type { CapHeld } from './load'
import { DISK_LOW_BYTES, LOAD_EVERY_MS, SERVER_MAX_LOAD, computerShort, routeFor, serverRoomNow, serverRoomOf } from './load'
import { ageOf, isRoot, orphanTrees, procsOf, treeLine } from './reap'
import { accountOf, diskOfDf, roomBody } from './room'
import { ACME, HOUR, LONG, NOW, SELF, feed, kickoffsOf, mm, thread, tickOnce, world } from './register-world.test-helper'

const GIB = 2 ** 30
const MIN = 60_000
const ID = 'aaaaaaaaaaa1'
const HOST = 'mm-hel1 (server)'
const MAC = { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', HOME: '/Users/someone' }
const minutes = async (w: { clock: { advance: (ms: number) => Promise<void> } }, n: number) => {
  for (let i = 0; i < n; i++) await w.clock.advance(MIN)
}
const held = (over: Partial<CapHeld> = {}): CapHeld => ({ cap: 8, base: 8, level: 'normal', at: NOW, read: true, total: 48 * GIB, available: 32 * GIB, load: 1.2, cores: 16, diskTotal: 1024 * GIB, diskFree: 400 * GIB, tier: 'normal', ...over })
const notices = (w: { written: Array<{ path: string; text: string }> }) => w.written.filter(f => f.path.endsWith('bridge-notices.log')).flatMap(f => f.text.split('\n'))

describe('0.7.148 BR-5: this computer\'s reading to OW', () => {
  test('df -k as bytes: a Mac\'s, Linux\'s with a long filesystem name on a line of its own; nothing from anything else', () => {
    const mac = 'Filesystem   1024-blocks      Used Available Capacity iused      ifree %iused  Mounted on\n/dev/disk3s5  971350180 512000000 419430400    55% 2000000 4194304000    0%   /System/Volumes/Data\n'
    expect(diskOfDf(mac)).toEqual({ diskTotal: 971350180 * 1024, diskFree: 419430400 * 1024 })
    const linux = 'Filesystem     1K-blocks     Used Available Use% Mounted on\n/dev/mapper/a-very-long-volume-group-name-root\n               102400000 81920000  20480000  80% /\n'
    expect(diskOfDf(linux)).toEqual({ diskTotal: 102400000 * 1024, diskFree: 20480000 * 1024 })
    expect(diskOfDf('df: /nowhere: No such file or directory\n')).toBe(null)
    expect(diskOfDf('')).toBe(null)
  })

  test('the body: v2\'s room, account and plan columns; no disk fields without a disk; the plan null with no percentage', () => {
    expect(roomBody(held({ five: 41, week: 77, tier: 'conserve' }), { working: 3, live: 9, account: 'ultra2' })).toEqual({
      device_role: 'workstation',
      cores: 16,
      load5: 1.2,
      mem_total_bytes: 48 * GIB,
      mem_free_bytes: 32 * GIB,
      mem_level: 'normal',
      disk_total_bytes: 1024 * GIB,
      disk_free_bytes: 400 * GIB,
      threads_working: 3,
      threads_live: 9,
      claude_account: 'ultra2',
      plan_tier: 'conserve',
      plan_five_hour_pct: 41,
      plan_weekly_pct: 77,
    })
    const bare = roomBody(held({ diskTotal: undefined, diskFree: undefined, total: undefined, available: undefined }), { working: null, live: null, account: null })
    expect('disk_total_bytes' in bare || 'disk_free_bytes' in bare).toBe(false)
    expect([bare.mem_total_bytes, bare.mem_free_bytes, bare.threads_working, bare.plan_tier, bare.plan_five_hour_pct, bare.plan_weekly_pct]).toEqual([null, null, null, null, null, null])
    // OW takes cores 1 to 512: none read is null, never 0
    expect(roomBody(held({ cores: 0 }), { working: 0, live: 0, account: null }).cores).toBe(null)
  })

  test('the account: the alerter\'s label for the account the app is signed in to (the founder\'s plans strip), never anything else', () => {
    expect(accountOf({ plans: { here: 'ultra2', accounts: [] } })).toBe('ultra2')
    expect(accountOf({ plans: { here: null } })).toBe(null)
    expect(accountOf({})).toBe(null)
    expect(accountOf(null)).toBe(null)
  })

  test('each new reading goes to POST /device-room once, with this computer\'s id; the next only with the next reading', LONG, async ($, on) => {
    const w = world(on, { feed: feed(), machineId: ID })
    await tickOnce($, w)
    expect(w.roomPosts.length).toBe(1)
    const sent = w.roomPosts[0] as (typeof w.roomPosts)[number]
    expect(sent.headers['X-MM-Machine']).toBe(ID)
    // the pretend Linux computer: 48 GB, 32 GB available, load 1.2 on 16 cores, 400 GB free of 1 TB
    expect(sent.body).toMatchObject({ device_role: 'workstation', cores: 16, load5: 1.2, mem_total_bytes: 50331648 * 1024, mem_free_bytes: 33554432 * 1024, mem_level: 'normal', disk_total_bytes: 2 ** 40, disk_free_bytes: 400 * GIB, claude_account: null, plan_tier: null })
    expect(w.loadReads).toContain('df -k /')
    await minutes(w, 2)
    expect(w.roomPosts.length).toBe(1)
    await minutes(w, LOAD_EVERY_MS / MIN)
    expect(w.roomPosts.length).toBe(2)
  })

  test('a failed POST waits for the next reading, never sooner', LONG, async ($, on) => {
    const w = world(on, { feed: feed(), machineId: ID, deviceRoom: () => 'network' })
    await tickOnce($, w)
    expect(w.roomPosts.length).toBe(1)
    await minutes(w, 2)
    expect(w.roomPosts.length).toBe(1)
    await minutes(w, LOAD_EVERY_MS / MIN)
    expect(w.roomPosts.length).toBe(2)
  })

  test('a Mac reads its data volume', LONG, async ($, on) => {
    const m = world(on, { env: MAC, feed: feed() })
    await tickOnce($, m)
    expect(m.loadReads).toContain('/bin/df -k /System/Volumes/Data')
    expect(m.roomPosts[0]?.body.disk_free_bytes).toBe(400 * GIB)
  })

  test('Windows: its cores, and (0.7.158) its system drive, asked once in 30 minutes', LONG, async ($, on) => {
    const w = world(on, { env: { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', OS: 'Windows_NT', HOME: 'C:\\Users\\someone', NUMBER_OF_PROCESSORS: '12' }, feed: feed() })
    await tickOnce($, w)
    expect(w.roomPosts.length).toBe(1)
    // (0.7.155) its cores go, which Windows gives every program; it keeps no load average
    expect([w.roomPosts[0]?.body.cores, w.roomPosts[0]?.body.load5]).toEqual([12, null])
    expect([w.roomPosts[0]?.body.disk_total_bytes, w.roomPosts[0]?.body.disk_free_bytes]).toEqual([2 ** 40, 400 * GIB])
    await minutes(w, 3 * (LOAD_EVERY_MS / MIN))
    expect(w.roomPosts.length).toBeGreaterThan(2)
    expect(w.loadReads.filter(l => l === 'Win32_LogicalDisk').length).toBe(1)
    expect(w.roomPosts.at(-1)?.body.disk_free_bytes).toBe(400 * GIB)
  })

  test('Windows: a disk that cannot be read is left out, never a 0', LONG, async ($, on) => {
    const w = world(on, { env: { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', OS: 'Windows_NT', HOME: 'C:\\Users\\someone' }, feed: feed(), disk: 'unread' })
    await tickOnce($, w)
    expect(w.roomPosts.length).toBe(1)
    expect(Object.keys(w.roomPosts[0]?.body ?? {}).filter(k => k.startsWith('disk_'))).toEqual([])
    expect(w.roomPosts[0]?.body.mem_total_bytes).toBe(50331648 * 1024)
  })

  // (0.7.158) 12-22: a teammate's Linux computer sent its threads and no memory, load or disk
  test('a home folder that names no system: the system is asked, and the whole reading goes', LONG, async ($, on) => {
    const w = world(on, { env: { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', HOME: '/data/home/someone' }, feed: feed(), uname: 'Linux' })
    await tickOnce($, w)
    expect(w.roomPosts[0]?.body).toMatchObject({ cores: 16, load5: 1.2, mem_total_bytes: 50331648 * 1024, disk_free_bytes: 400 * GIB })
  })

  test("/proc the app's reader cannot read is read by cat; a system that is not known sends no figure, never a guess", LONG, async ($, on) => {
    const w = world(on, { feed: feed(), procByCat: true })
    await tickOnce($, w)
    expect(w.roomPosts[0]?.body).toMatchObject({ cores: 16, load5: 1.2, mem_free_bytes: 33554432 * 1024 })
    expect(w.loadReads).toContain('cat /proc/meminfo')
  })

  test('⛔ never from a satellite: no room, no reaper', LONG, async ($, on) => {
    const w = world(on, { env: { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', HOME: '/home/robeason', CLAUDE_SSH_CHILD: '1' }, feed: feed() })
    await tickOnce($, w)
    await minutes(w, 7)
    expect(w.roomPosts).toEqual([])
    expect(w.reapRuns).toEqual([])
  })
})

describe('0.7.148 BR-6: the founder\'s computer can be short', () => {
  test('short by its reading: load or memory at warning or worse, or the disk under 20 GB; no room under the cap, as before', () => {
    const room = Number.POSITIVE_INFINITY
    expect(computerShort(held(), room)).toBe(false)
    expect(computerShort(held({ load: 32 }), room)).toBe(true)
    expect(computerShort(held({ load: 31.9 }), room)).toBe(false)
    expect(computerShort(held({ kernel: 2 }), room)).toBe(true)
    expect(computerShort(held({ diskFree: DISK_LOW_BYTES - 1 }), room)).toBe(true)
    expect(computerShort(held({ diskFree: DISK_LOW_BYTES }), room)).toBe(false)
    expect(computerShort(held(), 0)).toBe(true)
  })

  const settings = { '/home/someone/.claude/settings.json': { text: JSON.stringify({ sshConfigs: [{ id: 'mm-hel1-rob', name: HOST, sshHost: 'mm-hel1-rob' }] }), mtimeMs: NOW } }
  const fresh = { at: new Date(NOW).toISOString(), free_bytes: 30 * GIB, load5: 6, mine_bytes: GIB }
  const founderFeed = () => feed({ role: 'founder', server_room: fresh } as never)

  test('⛔ the founder\'s computer short on disk, the server with room: his new thread opens there (his cap stays none)', LONG, async ($, on) => {
    world(on, { tools: 'start', feed: founderFeed(), files: settings, disk: { free: 12 * GIB } })
    await mm($, '')
    const k = (await kickoffsOf($, 'cedar'))[0]
    expect(k?.arguments).toMatchObject({ initiation: 'user_asked', target: 'ssh', host: HOST })
  })

  test('the founder\'s computer with room: here, as before', LONG, async ($, on) => {
    world(on, { tools: 'start', feed: founderFeed(), files: settings })
    await mm($, '')
    const k = (await kickoffsOf($, 'cedar'))[0]
    expect(k?.arguments).toBeDefined()
    expect(k?.arguments).not.toHaveProperty('target')
  })
})

describe('0.7.148: the server\'s room by its load a core', () => {
  const room = (o: Partial<{ at: number; free: number; load: number; mine: number; cores: number }> = {}) => ({ at: NOW, free: 45 * GIB, load: 6, ...o })

  test('⛔ with its cores (mm-hel1: 20, CI in bursts): room while the 5-minute load is under 2 a core', () => {
    expect(serverRoomNow(room({ load: 39.9, cores: 20 }), NOW).ok).toBe(true)
    expect(serverRoomNow(room({ load: 24, cores: 20 }), NOW).ok).toBe(true)
    expect(serverRoomNow(room({ load: 40, cores: 20 }), NOW)).toEqual({ ok: false, why: 'server full: load 40.0 on 20 cores, 2 a core or more' })
    expect(serverRoomNow(room({ load: 54, cores: 20 }), NOW).ok).toBe(false)
    // the other rules stand: free memory, the person's own use, a fresh reading
    expect(serverRoomNow(room({ load: 24, cores: 20, free: 7 * GIB }), NOW).ok).toBe(false)
    expect(serverRoomNow(room({ load: 24, cores: 20, mine: 7 * GIB }), NOW).ok).toBe(false)
    expect(serverRoomNow(room({ load: 24, cores: 20, at: NOW - 6 * MIN }), NOW).ok).toBe(false)
  })

  test('an OW that sends no cores: the fixed load 16, as before', () => {
    expect(serverRoomNow(room({ load: SERVER_MAX_LOAD }), NOW).ok).toBe(true)
    expect(serverRoomNow(room({ load: SERVER_MAX_LOAD + 0.1 }), NOW).ok).toBe(false)
    expect(serverRoomNow(room({ load: 24 }), NOW).why).toBe('server full: load 24.0, over 16')
  })

  test('the feed\'s cores are read strictly: a whole number, 1 or more', () => {
    const at = new Date(NOW).toISOString()
    expect(serverRoomOf({ at, free_bytes: 45 * GIB, load5: 30, cores: 20 })).toEqual({ at: NOW, free: 45 * GIB, load: 30, cores: 20 })
    for (const cores of [0, 1.5, '20', null]) expect(serverRoomOf({ at, free_bytes: 45 * GIB, load5: 30, cores })).toEqual({ at: NOW, free: 45 * GIB, load: 30 })
    expect(routeFor({ long: true, short: false, server: serverRoomOf({ at, free_bytes: 45 * GIB, load5: 30, cores: 20 }), now: NOW, host: HOST }).where).toBe('server')
    expect(routeFor({ long: true, short: false, server: serverRoomOf({ at, free_bytes: 45 * GIB, load5: 30 }), now: NOW, host: HOST }).where).toBe('here')
  })

  const settings = { '/home/someone/.claude/settings.json': { text: JSON.stringify({ sshConfigs: [{ id: 'mm-hel1-rob', name: HOST, sshHost: 'mm-hel1-rob' }] }), mtimeMs: NOW } }
  test('through the feed: load 30 on 20 cores opens "on mm-hel1" there; the same load with no cores does not', LONG, async ($, on) => {
    world(on, { tools: 'start', feed: feed({ server_room: { at: new Date(NOW).toISOString(), free_bytes: 45 * GIB, load5: 30, cores: 20 } } as never), files: settings })
    await mm($, '')
    expect((await kickoffsOf($, 'cedar on mm-hel1'))[0]?.arguments).toMatchObject({ target: 'ssh', host: HOST })
  })

  test('through the feed with no cores: here', LONG, async ($, on) => {
    world(on, { tools: 'start', feed: feed({ server_room: { at: new Date(NOW).toISOString(), free_bytes: 45 * GIB, load5: 30 } } as never), files: settings })
    await mm($, '')
    expect((await kickoffsOf($, 'cedar on mm-hel1'))[0]?.arguments).not.toHaveProperty('target')
  })
})

describe('0.7.148 BR-7: orphaned Claude shells are reaped', () => {
  const HOME = '/Users/someone'
  const snap = (shell: string) => `${shell} -c source ${HOME}/.claude/shell-snapshots/snapshot-zsh-1797619584074-upy6mb.sh 2>/dev/null || true && eval 'npm run build' < /dev/null`
  const p = (pid: number, ppid: number, etime: string, rssKb: number, command: string) => `${String(pid).padStart(6)} ${String(ppid).padStart(6)} ${etime.padStart(11)} ${String(rssKb).padStart(8)} ${command}`

  test('ages as ps prints them: a Mac\'s [[dd-]hh:]mm:ss, Linux\'s seconds', () => {
    expect(ageOf('05:36')).toBe(336)
    expect(ageOf('01:02:03')).toBe(3723)
    expect(ageOf('1-02:03:04')).toBe(93784)
    expect(ageOf('900')).toBe(900)
    expect(ageOf('soon')).toBe(null)
  })

  test('a root: PPID 1, a zsh or bash (wherever installed) sourcing this home\'s Claude snapshot, 15 minutes or older', () => {
    const at = (command: string, ppid = 1, age = 15 * 60) => isRoot({ pid: 9, ppid, age, rss: 0, command }, HOME)
    expect(at(snap('/bin/zsh'))).toBe(true)
    expect(at(snap('/bin/bash'))).toBe(true)
    expect(at(snap('/opt/homebrew/bin/bash'))).toBe(true)
    expect(at(snap('zsh'))).toBe(true)
    // its Claude is alive: that Claude is its parent
    expect(at(snap('/bin/zsh'), 1661)).toBe(false)
    expect(at(snap('/bin/zsh'), 1, 15 * 60 - 1)).toBe(false)
    expect(at(snap('/bin/zsh').replace(HOME, '/Users/other'))).toBe(false)
    expect(at('/bin/zsh -c echo hello')).toBe(false)
    expect(at(snap('/bin/fish'))).toBe(false)
    expect(at(`/usr/bin/python3 ${snap('/bin/zsh')}`)).toBe(false)
  })

  const list = [
    p(500, 1, '20:00', 3000, snap('/bin/zsh')),
    p(501, 500, '19:59', 900000, 'node /work/node_modules/.bin/vite build --watch --mode production --config ./vite.config.ts --logLevel info'),
    p(502, 501, '19:58', 20000, '/usr/bin/esbuild --service=0.21.5 --ping'),
    p(600, 1, '3-00:00:00', 5000, '/usr/sbin/cron'),
    p(650, 1, '01:00:00', 400000, '/Applications/Claude.app/Contents/MacOS/claude --resume x'),
    p(700, 650, '30:00', 3000, snap('/bin/zsh')),
    p(701, 700, '29:00', 3000, 'sleep 3600'),
  ].join('\n')

  test('each root\'s whole tree, and nothing outside it', () => {
    const trees = orphanTrees(procsOf(list), HOME)
    expect(trees.map(t => [t.root.pid, t.procs.map(x => x.pid)])).toEqual([[500, [500, 501, 502]]])
    expect(treeLine(trees[0] as never)).toBe('reaped an orphaned Claude shell: pid 500, 20m old, 901 MB in 3 process(es), largest: node /work/node_modules/.bin/vite build --watch --mode production --config ./vit')
  })

  test('on a Mac: SIGTERM to the tree, SIGKILL ten seconds on to what still runs, a line each, and the count in mm status', LONG, async ($, on) => {
    // the second list, after the wait: 501 still runs; 502 is gone; 9999 is new and not in the tree
    const after = [p(501, 1, '20:10', 900000, 'node /work/node_modules/.bin/vite build --watch --mode production --config ./vite.config.ts --logLevel info'), p(9999, 1, '00:05', 100, '/bin/zsh -c other')].join('\n')
    const w = world(on, { env: MAC, feed: feed(), procs: n => (n === 2 ? after : list) })
    await tickOnce($, w)
    // the pretend `sleep 10` takes 25 ms of real time
    const later = (globalThis as unknown as { setTimeout: (f: () => void, ms: number) => void }).setTimeout
    for (let i = 0; i < 80 && w.reapRuns.length < 4; i++) await new Promise<void>(resolve => later(resolve, 25))
    expect(w.reapRuns).toEqual([
      ['/bin/ps', '-Ao', 'pid=,ppid=,etime=,rss=,command='],
      ['/bin/kill', '-TERM', '500', '501', '502'],
      ['/bin/ps', '-Ao', 'pid=,ppid=,etime=,rss=,command='],
      ['/bin/kill', '-KILL', '501'],
    ])
    expect(notices(w).filter(l => l.includes('reaped an orphaned Claude shell'))).toHaveLength(1)
    expect(await mm($, 'status')).toContain('orphaned Claude shells reaped today: 1')
    // and not again until the next reading
    await minutes(w, 2)
    expect(w.reapRuns.length).toBe(4)
  })

  test('on Linux: its own ps and kill; nothing to reap, no signal at all, and mm status says none', LONG, async ($, on) => {
    const w = world(on, { feed: feed(), procs: () => p(600, 1, '259200', 5000, '/usr/sbin/cron') })
    await tickOnce($, w)
    expect(w.reapRuns).toEqual([['ps', '-eo', 'pid=,ppid=,etimes=,rss=,args=']])
    expect(await mm($, 'status')).toContain('orphaned Claude shells reaped today: 0')
  })
})

describe('0.7.148: after a profile switch, kickoffs keeps a client\'s thread on the server', () => {
  // Acme's thread is in the other profile (the 0.5.23 world: "not found" here, its record open in the other profile's folder)
  const ROOT = '/home/someone/Library/Application Support/Claude/claude-code-sessions'
  const rec = (dir: string, sid: string) => ({ [`${dir}/${sid}.json`]: { text: JSON.stringify({ sessionId: sid, isArchived: false }), mtimeMs: NOW - HOUR } })
  const files = {
    ...rec(`${ROOT}/acct-here/org-here`, SELF),
    ...rec(`${ROOT}/acct-other/org-other`, 'local_p2'),
    '/home/someone/.claude/settings.json': { text: JSON.stringify({ sshConfigs: [{ id: 'mm-hel1-rob', name: HOST, sshHost: 'mm-hel1-rob' }] }), mtimeMs: NOW },
  }
  const awayWorld = (on: Parameters<typeof world>[0], store: Record<string, unknown>) =>
    world(on, { tools: 'start', feed: feed({ mail: [], tickets: {}, threads: [] }), threads: [thread('local_other', 'Unrelated notes', 100)], files, store: { 'mm.links': { [ACME]: 'local_p2' }, ...store } })
  const acme = async ($: Parameters<typeof kickoffsOf>[0]) => (await kickoffsOf($)).find(k => String(k.arguments?.prompt ?? '').includes(ACME))

  test('⛔ its thread there was started on the server from this computer: the kickoff carries target ssh and the saved connection', LONG, async ($, on) => {
    const w = awayWorld(on, { 'mm.onServer': { local_p2: NOW - HOUR } })
    await tickOnce($, w)
    expect((await acme($))?.arguments).toMatchObject({ initiation: 'user_asked', target: 'ssh', host: HOST })
  })

  test('a thread started here, or one the bridge cannot know ran there: placed by routeFor, as before (here)', LONG, async ($, on) => {
    const w = awayWorld(on, {})
    await tickOnce($, w)
    const k = await acme($)
    expect(k?.arguments).toBeDefined()
    expect(k?.arguments).not.toHaveProperty('target')
  })

  test('the start on the server is what records it: start_session with target ssh, answered with its id', LONG, async ($, on) => {
    const SID = 'local_5e7e0000-0000-4000-8000-000000000001'
    const w = world(on, { threads: [thread(SID, 'Acme Roofing: work the task', 0)] })
    const said = `Started session "Acme Roofing: work the task" (session_id: ${SID}, name: acme). It runs on its own; you get a note here when its turn ends.`
    on('tool.call', { tool: 'mcp__ccd_session__start_session' }, () => ({ result: said, text: said }) as never)
    await $.tool.call({ tool: 'mcp__ccd_session__start_session', initiation: 'user_asked', target: 'ssh', host: HOST, title: 'Acme', prompt: `[mm-link ${ACME}] Acme Roofing (OW project ${ACME}).`, context: 'fresh', background: 'x'.repeat(90) } as never)
    expect(Object.keys((w.stored['mm.onServer'] ?? {}) as object)).toEqual([SID])
  })
})
