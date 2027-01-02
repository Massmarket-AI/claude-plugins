// (0.7.155) The Claude profile and the computer the person is using now (here.ts), and what follows them: the sync, the pins, the bridge's
// own starts and the cards. Rob, 2026-12-22: "Everything should be routed only to the profile that I'm in right now" · "a profile switch
// should trigger the system to know that I've changed profiles" · "nothing should be served to profiles or devices not currently in use" ·
// "manage resources and keep everybody's machine from crashing, and start the threads either on the server or on their device".
//
// Every client, account and id below is made up.

import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import { hereOfStore, profileHash, staleBy } from './here'
import { AUTO_START_PAUSE_MS, AUTO_START_TRIES } from './register-pure'
import type { PinReport } from './threads'
import { CEDAR, HOUR, LONG, ME, NOW, PROFILE_A, PROFILE_B, SELF, ago, bandLines, cedarAlone, feed, minutesOn, person, profileRec, proposals, starts, thread, tickOnce, waitId, world } from './register-world.test-helper'
import type { WorldOptions } from './register-world.test-helper'

type On = Parameters<typeof world>[0]
type W = ReturnType<typeof world>
const KEY_A = 'a'.repeat(16)
const env = { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', HOME: '/home/someone', CLAUDE_CODE_ACCOUNT_UUID: 'acct-b', CLAUDE_CODE_ORGANIZATION_UUID: 'org-b' }
const keyB = () => profileHash('acct-b/org-b')
const ID = 'aaaaaaaaaaa1'
const okPins = { bridgePins: () => ({ status: 200, body: { ok: true } }) }
const inB = (on: On, over: Partial<WorldOptions> = {}) =>
  world(on, { env, tools: 'start', startMissing: true, feed: cedarAlone(), machineId: ID, setupReport: () => ({ status: 200, body: { ok: true, scope: ME, machines: [{ member_email: ME, machine_id: ID, platform: 'darwin', received_at: ago(1) }] } }), ...over, store: { 'mm.folder': { dir: '/work' }, ...(over.store ?? {}) } })
const hereIn = (w: W) => hereOfStore(w.stored['mm.here'])
const itemOf = (w: W) => (w.pinPosts.at(-1)?.body as PinReport | undefined)?.items.find(i => i.project_id === CEDAR)
/** Profile A's threads ran until a minute ago; the person is in B now. */
const leftA = (tick = NOW - 60_000) => ({ 'mm.here': { key: KEY_A, since: NOW - 48 * HOUR, tick } })

describe('0.7.155: which profile is in use', () => {
  test('staleBy: another profile is on record and a thread of it ran in the last minutes; never with none running there, none on record, or no key of our own', () => {
    const h = { key: KEY_A, since: NOW - HOUR, tick: NOW - 60_000 }
    expect(staleBy(h, 'b'.repeat(16), NOW)).toBe(true)
    expect(staleBy(h, KEY_A, NOW)).toBe(false)
    expect(staleBy({ ...h, tick: NOW - HOUR }, 'b'.repeat(16), NOW)).toBe(false)
    expect(staleBy(null, 'b'.repeat(16), NOW)).toBe(false)
    expect(staleBy(h, '', NOW)).toBe(false)
  })

  test('a thread of the new profile opens: on record at once, before anything is typed; the sync, the starts tried and the claims of the old one go; OW gets the profile with this computer\'s reading', LONG, async ($, on) => {
    const w = inB(on, { store: { ...leftA(), 'mm.lease': { owner: 'someone-in-a', until: NOW + HOUR }, 'mm.autoStartPause': { at: NOW - HOUR, until: NOW + 5 * HOUR, why: 'the app refused' } } })
    await tickOnce($, w)
    expect(hereIn(w)).toMatchObject({ key: await keyB(), since: NOW, from: KEY_A })
    await minutesOn(w, 2)
    // the old profile's lease and pause hold nothing back here: synced, and Cedar's thread started
    expect((w.stored['mm.last'] as { at?: number }).at).toBeGreaterThan(NOW)
    expect(starts(w).length).toBe(1)
    expect(w.roomPosts.at(-1)?.body).toMatchObject({ profile_key: await keyB(), profile_since: new Date(NOW).toISOString() })
    // ⛔ the account itself is never sent
    expect(JSON.stringify([w.roomPosts, w.pinPosts, w.waitPosts])).not.toMatch(/acct-b|org-b/)
  })

  test('⛔ a thread of the profile the person left serves nothing while the new one runs: no sync, pin, start or card; with none running there it acts again', LONG, async ($, on) => {
    const w = inB(on, {})
    await tickOnce($, w)
    // the person switches to A: its thread takes over
    w.stored['mm.here'] = { key: KEY_A, since: NOW + 5_000, from: await keyB(), tick: NOW + 5_000 }
    const at = (w.stored['mm.last'] as { at: number }).at
    const calls = w.calls.length
    for (let i = 0; i < 12; i++) {
      await w.clock.advance(60_000)
      ;(w.stored['mm.here'] as { tick: number }).tick = NOW + (i + 1) * 60_000
    }
    expect((w.stored['mm.last'] as { at: number }).at).toBe(at)
    expect(w.calls.slice(calls).filter(c => ['start_session', 'spawn_task', 'set_pinned', 'send_message'].includes(c.tool))).toEqual([])
    // A closed: nothing of it has ticked for a while, and this thread serves again
    await minutesOn(w, 20)
    expect((w.stored['mm.last'] as { at: number }).at).toBeGreaterThan(at)
    expect(starts(w).length).toBe(1)
  })

  test('⛔ a question brought into a thread or a card of the old profile comes over to this one too', LONG, async ($, on) => {
    const OLD = 'local_broughta'
    const q = (n: number, sid: string) => ({ id: waitId(n), app_session_id: sid, kind: 'send', question: 'Send the recap to Kim?', updated_at: ago(1), title: 'Fix the intake', on_server: false, machine_id: null, profile_key: KEY_A })
    const w = inB(on, {
      feed: feed({ packages: [] }), waits: [q(1, OLD), q(2, 'local_carded')], files: { ...profileRec(PROFILE_B, SELF), ...profileRec(PROFILE_A, OLD, { title: 'Fix the intake' }), ...profileRec(PROFILE_A, 'local_carded', { title: 'Fix the form' }) },
      store: { ...leftA(), 'mm.waitStarts': { [waitId(1)]: { at: NOW - 600_000, by: 'local_x', sid: OLD }, [waitId(2)]: { at: NOW - 600_000, by: 'local_x', card: 'task_0000000a' } } },
    })
    await tickOnce($, w)
    await minutesOn(w, 8)
    expect(starts(w).map(c => String(c.args.prompt)).filter(p => p.includes('[mm-wait ')).length).toBe(2)
    expect(w.waitRows.map(r => String(r.app_session_id)).every(sid => sid.startsWith('local_started'))).toBe(true)
  })

  test('the person types in a thread here: its profile is the one in use, and when is on record', LONG, async ($, on) => {
    const w = inB(on, {})
    await tickOnce($, w)
    w.stored['mm.here'] = { key: KEY_A, since: NOW, tick: NOW }
    await person($, 'Morning.')
    await w.clock.advance(1_000)
    expect(hereIn(w)?.key).toBe(await keyB())
    expect((w.stored['mm.typed'] as { at?: number }).at).toBeGreaterThan(NOW)
  })
})

describe('0.7.155: a client that needs the person and whose thread is in another profile', () => {
  const files = { ...profileRec(PROFILE_B, SELF), ...profileRec(PROFILE_A, 'local_c1', { title: 'Cedar Dental' }) }

  test('its thread starts here by itself, and is pinned here once it links', LONG, async ($, on) => {
    const w = inB(on, { files, store: { 'mm.links': { [CEDAR]: 'local_c1' }, 'mm.profile': { dir: PROFILE_A, since: NOW - 48 * HOUR }, ...leftA() } })
    await tickOnce($, w)
    await minutesOn(w, 3)
    expect(starts(w).length).toBe(1)
    expect(String(starts(w)[0]?.args.prompt)).toContain(`[mm-link ${CEDAR}]`)
  })

  test('with auto-start off: its card here, and the band says it is not pinned here', LONG, async ($, on) => {
    const w = inB(on, { files, startMissing: false, store: { 'mm.links': { [CEDAR]: 'local_c1' } } })
    await tickOnce($, w)
    await minutesOn(w, 3)
    expect(starts(w)).toEqual([])
    expect(proposals(w).length).toBe(1)
    expect((await bandLines($)).lines.join('\n')).toContain('Not pinned here: Cedar Dental')
  })
})

describe('0.7.155: a start that did not go', () => {
  test('refused: the card at once, the start tried again after the pause, three times in all; OW is told why each time', LONG, async ($, on) => {
    const w = inB(on, { ...okPins, startFails: 'The app is busy.' })
    await tickOnce($, w)
    await minutesOn(w, 7)
    expect(starts(w).length).toBe(1)
    expect(proposals(w).length).toBe(1)
    expect(itemOf(w)).toMatchObject({ pinned: false, why_not: 'no_thread', start_why: 'refused' })
    for (let i = 0; i < 4; i++) {
      // the pause it set is over (its times moved back: the clock need not run through six hours)
      const tried = (w.stored['mm.autoStarts'] as Record<string, { at: number }>)[CEDAR]
      w.stored['mm.autoStarts'] = { [CEDAR]: { ...tried, at: Number(tried?.at) - AUTO_START_PAUSE_MS } }
      w.stored['mm.autoStartPause'] = { until: 0 }
      await minutesOn(w, 3)
    }
    expect(starts(w).length).toBe(AUTO_START_TRIES)
  })

  test('a session that cannot start threads, and starts switched off: OW is told which', LONG, async ($, on) => {
    const w = inB(on, { ...okPins, startMissing: false })
    await tickOnce($, w)
    await minutesOn(w, 7)
    expect(itemOf(w)?.start_why).toBe('off')
  })
  test('an app with the old tool alone', LONG, async ($, on) => {
    const w = inB(on, { ...okPins, tools: 'spawn' })
    await tickOnce($, w)
    await minutesOn(w, 7)
    expect(itemOf(w)?.start_why).toBe('no_tool')
  })
})

describe('0.7.155: a computer that is short starts the thread on the server', () => {
  const HOST = 'mm-hel1 (server)'
  const GIB = 2 ** 30
  const files = { '/home/someone/.claude/settings.json': { text: JSON.stringify({ sshConfigs: [{ id: 'mm-hel1-rob', name: HOST, sshHost: 'mm-hel1-rob' }] }), mtimeMs: NOW } }
  const roomy = (w: { free?: number } = {}) => feed({ drafts: [], mail: [], server_room: { at: new Date(NOW).toISOString(), free_bytes: (w.free ?? 30) * GIB, load5: 6, mine_bytes: GIB } } as never)
  /** Its memory cannot be read (the safe cap, 2), and two threads are mid-turn: no room for a third. */
  const busy = ['local_busy1', 'local_busy2'].map(id => thread(id, id, 0, { isRunning: true }))
  const short = { machine: 'unread' as const, threads: [thread(SELF, 'this one', 0), ...busy] }

  test('no room here, room there: started there, linked to the client here, and pinned here', LONG, async ($, on) => {
    const w = inB(on, { ...short, files, feed: roomy() })
    await tickOnce($, w)
    await minutesOn(w, 3)
    expect(starts(w).length).toBe(1)
    expect(starts(w)[0]?.args).toMatchObject({ target: 'ssh', host: HOST, initiation: 'user_asked' })
    const sid = (w.stored['mm.links'] as Record<string, string>)[CEDAR]
    expect(sid).toBe('local_started_1')
    await minutesOn(w, 7)
    expect(w.threads.get(String(sid))?.pinned).toBe(true)
    expect(proposals(w)).toEqual([])
  })

  test('⛔ no room on either, or no connection to the server in the app: the card here, and OW is told there is no room', LONG, async ($, on) => {
    const w = inB(on, { ...short, ...okPins, files, feed: roomy({ free: 2 }) })
    await tickOnce($, w)
    await minutesOn(w, 7)
    expect(starts(w)).toEqual([])
    expect(proposals(w).length).toBe(1)
    expect(itemOf(w)?.start_why).toBe('no_room')
  })

  test('⛔ the start there is refused: the server is left alone for six hours, the card goes up here, and once this computer has room it starts the thread itself', LONG, async ($, on) => {
    const w = inB(on, { ...short, files, feed: roomy(), startRefuses: a => (a.target === 'ssh' ? 'Could not connect to the server.' : undefined) })
    await tickOnce($, w)
    await minutesOn(w, 3)
    expect(starts(w).map(s => s.args.target)).toEqual(['ssh'])
    expect(proposals(w).length).toBe(1)
    expect((w.stored['mm.serverStartPause'] as { until: number }).until).toBeGreaterThan(NOW + 5 * HOUR)
    for (const t of busy) w.threads.set(t.sessionId, { ...t, isRunning: false })
    await minutesOn(w, 4)
    expect(starts(w).map(s => s.args.target)).toEqual(['ssh', undefined])
  })

  test('a computer with room starts it here', LONG, async ($, on) => {
    const w = inB(on, { files, feed: roomy() })
    await tickOnce($, w)
    await minutesOn(w, 3)
    expect(starts(w).map(s => s.args.target)).toEqual([undefined])
  })
})
