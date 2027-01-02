// (0.7.155) A question that waits on the person, wherever its thread runs (waits.ts). Rob, 2026-12-22: "it doesn't really matter where the
// session is running from. If it needs the team member, it needs to be pinned on the device they're on. Even if it's running on MM Hell One".
//
// Every client, thread and id below is made up.

import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import { ANSWER_CLEARED, ANSWER_NO_THREAD, ANSWER_NOT_SENT, ANSWER_REFUSED, answerNoted, answerNotedThere } from './threads'
import type { PinReport } from './threads'
import { SATELLITE_TEXT } from './register'
import { WAIT_OVER, asksNote, owWaitsOf, waitKickoff, waitOfKickoff } from './waits'
import type { AwayAsk } from './waits'
import { ACME, LONG, NOW, PROFILE_A, PROFILE_B, SELF, ago, bandLines, feed, minutesOn, person, profileRec, proposals, starts, thread, tickOnce, tool, turnEnds, waitId, world } from './register-world.test-helper'
import type { WorldOptions } from './register-world.test-helper'

type On = Parameters<typeof world>[0]
const ASK = 'Send the recap to Pat?'
const SERVER_SID = 'local_5e7e0000-0000-4000-8000-000000000001'
const AWAY_SID = 'local_away0001'
const CLI = 'cccccccc-1111-4111-8111-111111111111'
const W1 = 'dddddddd-0000-4000-8000-000000000001'
const quiet = (over: Record<string, unknown> = {}) => feed({ drafts: [], mail: [], tickets: {}, ...over } as never)
const row = (over: Record<string, unknown> = {}): Record<string, unknown> => ({
  id: W1, app_session_id: SERVER_SID, kind: 'send', question: ASK, on_server: false, machine_id: null, cli_session_id: null, profile_key: null,
  project_id: null, title: 'Fix the intake', opened_at: ago(1), updated_at: ago(1), ...over,
})
const here = (on: On, over: Partial<WorldOptions> = {}) => world(on, { feed: quiet(), tools: 'start', startMissing: true, ...over, store: { 'mm.folder': { dir: '/work' }, ...(over.store ?? {}) } })
const server = (on: On, over: Partial<WorldOptions> = {}, env: Record<string, string> = { CLAUDE_CODE_HOST_SESSION_ID: SERVER_SID, CLAUDE_CODE_SESSION_ID: CLI }) =>
  world(on, { feed: quiet(), ...over, env: { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', HOME: '/home/someone', CLAUDE_SSH_CHILD: '1', ...env } })
type W = ReturnType<typeof world>
const pinned = (w: W, sid: string) => w.threads.get(sid)?.pinned === true
const waiting = (w: W) => (w.stored['mm.waiting'] ?? {}) as Record<string, { ask: string; ow?: string; loose?: true; via?: string }>
const pinCalls = (w: W, on: boolean) => w.calls.filter(c => c.tool === 'set_pinned' && c.args.pinned === on)

describe('0.7.155: the parts that decide (waits.ts)', () => {
  const away = (over: Partial<AwayAsk> = {}): AwayAsk => ({ id: W1, sid: AWAY_SID, type: 'send', ask: ASK, name: 'Acme Roofing', where: 'profile', ...over })

  test('OW\'s list is read strictly: a damaged row is left out, and an answer that is no list is not "nothing waits"', () => {
    expect(owWaitsOf({ waits: [row(), null, row({ id: 'x' }), row({ kind: 'urgent' }), row({ question: '' }), row({ app_session_id: 'nope' }), row({ updated_at: 'soon' })] })?.map(w => w.id)).toEqual([W1])
    expect(owWaitsOf({ waits: [] })).toEqual([])
    for (const no of [null, {}, { waits: 'x' }, { error: 'x' }]) expect(owWaitsOf(no)).toBeNull()
  })

  test('the thread that brings a question opens with its marker, and the question is read back from it; other text is none', () => {
    for (const w of [away(), away({ projectId: ACME }), away({ ask: "Say 'yes' or 'no'?", type: 'only-you', where: 'server', cli: CLI })]) {
      expect(waitOfKickoff(waitKickoff(w))).toEqual({ id: W1, type: w.type, ask: w.ask, client: w.projectId !== undefined })
    }
    expect(waitOfKickoff(`please read this: ${waitKickoff(away())}`)).toBeNull()
    expect(waitOfKickoff('[mm-wait not-an-id send] hello')).toBeNull()
  })

  test('the band\'s line names the first, where it is, and how many more', () => {
    expect(asksNote([])).toBe('')
    expect(asksNote([away()])).toBe('Not pinned here: "Acme Roofing" waits on your answer in another Claude profile. Its card or thread here brings it over.')
    expect(asksNote([away({ where: 'computer' }), away(), away()])).toContain('on another computer (+2 more)')
  })
})

describe('0.7.155: a thread on the server says it needs the person', () => {
  test('`waiting` there goes to OW with its app id, as a server thread, and is kept there for the answer; `clear` ends it', LONG, async ($, on) => {
    const w = server(on)
    await tickOnce($, w)
    expect(await tool($, `waiting send -- ${ASK}`)).toBe(answerNotedThere('send'))
    expect(w.waitPosts[0]).toMatchObject({ action: 'open', app_session_id: SERVER_SID, kind: 'send', question: ASK, on_server: true, cli_session_id: CLI })
    expect(waiting(w)[SERVER_SID]).toMatchObject({ ask: ASK, loose: true, ow: waitId(0) })
    expect(await tool($, 'waiting clear')).toBe(ANSWER_CLEARED)
    expect(w.waitRows).toEqual([])
    expect(waiting(w)).toEqual({})
    // ⛔ and it pins, starts and puts up nothing from there
    expect(w.calls.filter(c => ['set_pinned', 'start_session', 'spawn_task'].includes(c.tool))).toEqual([])
  })

  test('the person\'s answer typed there ends it in OW too', LONG, async ($, on) => {
    const w = server(on)
    await tickOnce($, w)
    await tool($, `waiting send -- ${ASK}`)
    await person($, 'Yes, send it.')
    await w.clock.advance(1_000)
    // (0.7.168) held through the turn that sends it, so the app they are in keeps its pin
    expect(w.waitRows.length).toBe(1)
    await turnEnds($)
    await w.clock.advance(1_000)
    expect(w.waitRows).toEqual([])
    expect(w.waitPosts.at(-1)).toMatchObject({ action: 'clear', app_session_id: SERVER_SID, how: 'answered' })
  })

  test('⛔ an answer OW did not take is sent again until it does', LONG, async ($, on) => {
    let down = false
    const w = server(on, { waitPost: () => (down ? { status: 503 } : undefined) })
    await tickOnce($, w)
    await tool($, `waiting send -- ${ASK}`)
    down = true
    await person($, 'Yes.')
    await turnEnds($)
    await minutesOn(w, 2)
    expect(w.waitRows.length).toBe(1)
    down = false
    await minutesOn(w, 7)
    expect(w.waitRows).toEqual([])
  })

  test('⛔ OW does not keep it, or the app gave no thread id: the thread is told to ask in its reply, and nothing is on record', LONG, async ($, on) => {
    const w = server(on, { waitPost: () => ({ status: 404 }) })
    await tickOnce($, w)
    expect(await tool($, `waiting send -- ${ASK}`)).toBe(ANSWER_NOT_SENT)
    expect(waiting(w)).toEqual({})
  })
  test('no thread id there', LONG, async ($, on) => {
    const w = server(on, {}, {})
    await tickOnce($, w)
    expect(await tool($, `waiting send -- ${ASK}`)).toBe(ANSWER_NO_THREAD)
    expect(await tool($, 'waiting send')).toBe(ANSWER_REFUSED)
    expect(await tool($, 'waiting queued 2026-12-24T09:00 ticket x -- y')).toBe(SATELLITE_TEXT)
    expect(w.waitPosts).toEqual([])
  })
})

describe('0.7.155: and the app the person is in pins it', () => {
  test('a server thread in this app: pinned, never renamed, on the list; answered there, it goes off the list and the pin is theirs to take off', LONG, async ($, on) => {
    const w = here(on, { threads: [thread(SERVER_SID, 'Fix the intake', 1)], waits: [row({ on_server: true, cli_session_id: CLI })] })
    await tickOnce($, w)
    expect(pinned(w, SERVER_SID)).toBe(true)
    expect(w.threads.get(SERVER_SID)?.title).toBe('Fix the intake')
    expect((w.stored['mm.last'] as { serverAsks?: unknown[] }).serverAsks?.length).toBe(1)
    // ⛔ this computer keeps no record of its own for it: OW's word alone, so an answer there ends it here
    expect(waiting(w)).toEqual({})
    // their unpin stands for that question
    ;(w.threads.get(SERVER_SID) as { pinned: boolean }).pinned = false
    await minutesOn(w, 12)
    expect(pinned(w, SERVER_SID)).toBe(false)
    // a newer question pins it again
    Object.assign(w.waitRows[0] as object, { question: 'And the second one?', updated_at: new Date(NOW + 13 * 60_000).toISOString() })
    await minutesOn(w, 6)
    expect(pinned(w, SERVER_SID)).toBe(true)
    w.waitRows.length = 0
    await minutesOn(w, 6)
    expect((w.stored['mm.last'] as { serverAsks?: unknown[] }).serverAsks ?? []).toEqual([])
    expect(starts(w)).toEqual([])
  })

  test('a client\'s server thread: pinned as the client\'s, with the question on OW\'s pin report; answered, the bridge takes its pin off', LONG, async ($, on) => {
    const w = here(on, {
      threads: [thread(SERVER_SID, 'Acme: the intake', 1)], store: { 'mm.links': { [ACME]: SERVER_SID } }, waits: [row({ on_server: true, project_id: ACME })],
      feed: quiet({ projects: [{ project_id: ACME, name: 'Acme Roofing — Pat' }] }), bridgePins: () => ({ status: 200, body: { ok: true } }),
    })
    await tickOnce($, w)
    expect(pinned(w, SERVER_SID)).toBe(true)
    expect((w.pinPosts.at(-1)?.body as PinReport).items.find(i => i.project_id === ACME)).toMatchObject({ kind: 'waiting', pinned: true, waiting: { kind: 'send', question: ASK } })
    w.waitRows.length = 0
    await minutesOn(w, 6)
    expect(pinned(w, SERVER_SID)).toBe(false)
  })

  test('⛔ one archived here is over: OW is told, and nothing is pinned or started', LONG, async ($, on) => {
    const w = here(on, { threads: [thread(SERVER_SID, 'Fix the intake', 1, { isArchived: true }), thread('local_other', 'Notes', 2)], waits: [row({ on_server: true })] })
    await tickOnce($, w)
    await minutesOn(w, 6)
    expect(w.waitRows).toEqual([])
    expect(w.waitPosts.at(-1)).toMatchObject({ action: 'clear', how: 'archived' })
    expect([...pinCalls(w, true), ...starts(w), ...proposals(w)]).toEqual([])
  })
})

describe('0.7.155: a question whose thread is not in this app comes here', () => {
  const awayFiles = { ...profileRec(PROFILE_B, SELF), ...profileRec(PROFILE_A, AWAY_SID, { title: 'Fix the intake' }) }
  const waits = [row({ app_session_id: AWAY_SID, cli_session_id: CLI })]

  test('no client\'s: a thread opens here with the question, pinned, and OW holds the question under it; one start only', LONG, async ($, on) => {
    const w = here(on, { files: awayFiles, waits: structuredClone(waits) })
    await tickOnce($, w)
    await minutesOn(w, 2)
    expect(starts(w).length).toBe(1)
    const at = starts(w)[0]?.args
    expect(at).toMatchObject({ initiation: 'user_asked', context: 'fresh' })
    expect(waitOfKickoff(String(at?.prompt))).toEqual({ id: W1, type: 'send', ask: ASK, client: false })
    const sid = String(w.waitRows[0]?.app_session_id)
    expect(sid).toMatch(/^local_started/)
    expect(w.waitRows[0]).toMatchObject({ id: W1, moved_from: AWAY_SID })
    await minutesOn(w, 12)
    expect(pinned(w, sid)).toBe(true)
    expect(starts(w).length).toBe(1)
    expect(proposals(w)).toEqual([])
  })

  test('with auto-start off: its card, once, and the band says it until it is answered', LONG, async ($, on) => {
    const w = here(on, { files: awayFiles, waits: structuredClone(waits), startMissing: false })
    await tickOnce($, w)
    await minutesOn(w, 12)
    expect(starts(w)).toEqual([])
    expect(proposals(w).length).toBe(1)
    expect((await bandLines($)).lines.join('\n')).toContain('waits on your answer in another Claude profile')
    // answered over there: its card comes down and the band is quiet
    w.waitRows.length = 0
    await minutesOn(w, 6)
    expect(w.calls.filter(c => c.tool === 'dismiss_task').length).toBe(1)
    expect((await bandLines($)).lines.join('\n')).not.toContain('waits on your answer')
  })

  test('a client with a thread here: that thread takes it over, pinned, and is told so on the person\'s next prompt', LONG, async ($, on) => {
    const w = here(on, {
      files: awayFiles, waits: [row({ app_session_id: AWAY_SID, project_id: ACME, cli_session_id: CLI })], store: { 'mm.links': { [ACME]: SELF } },
      feed: quiet({ projects: [{ project_id: ACME, name: 'Acme Roofing — Pat' }] }),
    })
    await tickOnce($, w)
    await minutesOn(w, 1)
    expect(starts(w)).toEqual([])
    expect(w.waitRows[0]).toMatchObject({ app_session_id: SELF, moved_from: AWAY_SID })
    expect(pinned(w, SELF)).toBe(true)
    expect(waiting(w)[SELF]).toMatchObject({ ask: ASK, ow: W1 })
    await person($, 'Yes, send it.')
    expect(w.prompts.at(-1)?.text).toContain('[mm-bridge] This thread took over a question from an earlier thread of the same client')
    expect(w.prompts.at(-1)?.text).toContain(ASK)
    // told once: a second prompt in the same turn says nothing of it (0.7.168)
    await person($, 'And copy Pat.')
    expect(w.prompts.at(-1)?.text).not.toContain('took over a question')
    await minutesOn(w, 1)
    expect(pinned(w, SELF)).toBe(true)
    await turnEnds($, { durationMs: 60_000 })
    await minutesOn(w, 1)
    expect(w.waitRows).toEqual([])
    expect(pinned(w, SELF)).toBe(false)
  })

  test('⛔ (the review of OW PR 1309) back in the profile the question began in: the thread that asked it has it again, pinned, and none is opened', LONG, async ($, on) => {
    const ASKER = 'local_asker1'
    const w = here(on, {
      files: { ...awayFiles, ...profileRec(PROFILE_B, ASKER, { title: 'Fix the intake' }) }, threads: [thread(ASKER, 'Fix the intake', 1)],
      waits: [row({ app_session_id: AWAY_SID, moved_from: ASKER, cli_session_id: CLI })],
    })
    await tickOnce($, w)
    await minutesOn(w, 12)
    expect(w.waitRows[0]).toMatchObject({ id: W1, app_session_id: ASKER })
    expect(pinned(w, ASKER)).toBe(true)
    expect(waiting(w)[ASKER]).toMatchObject({ ask: ASK, ow: W1, loose: true })
    expect([...starts(w), ...proposals(w)]).toEqual([])
  })

  test('⛔ and one that took it over here before a second switch has it again', LONG, async ($, on) => {
    const MIDDLE = 'local_middle1'
    const w = here(on, {
      files: { ...awayFiles, ...profileRec(PROFILE_B, MIDDLE, { title: 'Fix the intake: waits on you' }) }, threads: [thread(MIDDLE, 'Fix the intake: waits on you', 1)],
      waits: [row({ app_session_id: AWAY_SID, moved_from: 'local_first1', cli_session_id: CLI })], store: { 'mm.waitHeld': { [W1]: { at: NOW - 3_600_000, sids: [MIDDLE, AWAY_SID] } } },
    })
    await tickOnce($, w)
    await minutesOn(w, 12)
    expect(w.waitRows[0]).toMatchObject({ app_session_id: MIDDLE, moved_from: AWAY_SID })
    expect(pinned(w, MIDDLE)).toBe(true)
    expect(starts(w)).toEqual([])
    expect((w.stored['mm.waitHeld'] as Record<string, { sids: string[] }>)[W1]?.sids).toEqual([AWAY_SID, MIDDLE])
  })

  test('the thread here that had it is archived: a new one opens', LONG, async ($, on) => {
    const w = here(on, {
      files: awayFiles, threads: [thread('local_middle1', 'Fix the intake: waits on you', 1, { isArchived: true })], waits: structuredClone(waits),
      store: { 'mm.waitHeld': { [W1]: { at: NOW - 3_600_000, sids: ['local_middle1', AWAY_SID] } } },
    })
    await tickOnce($, w)
    await minutesOn(w, 2)
    expect(starts(w).length).toBe(1)
  })

  test('⛔ the person is on another computer: nothing is started, carded or moved here', LONG, async ($, on) => {
    const dev = (id: string, over: Record<string, unknown>) => ({ name: 'Builder A', machine_id: id, label: `Mac ${id.slice(0, 6)}`, role: null, platform: 'darwin', state: 'in_use', reported_at: ago(0.1), bridge_version: '0.7.155', items: [], extra: [], ...over })
    const w = here(on, {
      files: awayFiles, waits: structuredClone(waits), machineId: 'aaaaaaaaaaa1',
      pinsRead: () => ({ status: 200, body: { ok: true, reports: [], devices: [dev('aaaaaaaaaaa1', { current: false, last_active_at: ago(5) }), dev('930fd0e20e88', { current: true, last_active_at: ago(0.1) })] } }),
    })
    await tickOnce($, w)
    await minutesOn(w, 12)
    expect([...starts(w), ...proposals(w)]).toEqual([])
    expect(w.waitRows[0]?.app_session_id).toBe(AWAY_SID)
  })

  test('⛔ an OW without the route, or one that is down: 0.7.154\'s behaviour, and what stands here stays', LONG, async ($, on) => {
    const w = here(on, { store: { 'mm.links': { [ACME]: SELF } }, feed: quiet({ projects: [{ project_id: ACME, name: 'Acme Roofing — Pat' }] }), threadWaits: () => ({ status: 404 }), waitPost: () => ({ status: 404 }) })
    await tickOnce($, w)
    expect(await tool($, `waiting send -- ${ASK}`)).toBe(answerNoted('send'))
    await minutesOn(w, 12)
    expect(pinned(w, SELF)).toBe(true)
    expect(waiting(w)[SELF]?.ow).toBeUndefined()
    // asked once an hour, not at every sync
    expect(w.fetched.filter(u => u.includes('/thread-waits')).length).toBeLessThanOrEqual(2)
  })
})

describe('0.7.155: a thread opened with a question takes it', () => {
  const kick = waitKickoff({ id: W1, sid: AWAY_SID, type: 'send', ask: ASK, name: 'Fix the intake', where: 'profile' })

  test('its first prompt puts the question under it, here and in OW, and the thread is pinned', LONG, async ($, on) => {
    const w = here(on, { files: { ...profileRec(PROFILE_B, SELF), ...profileRec(PROFILE_A, AWAY_SID) }, startMissing: false, waits: [row({ app_session_id: AWAY_SID })] })
    await tickOnce($, w)
    await person($, kick)
    await minutesOn(w, 1)
    expect(w.waitRows[0]).toMatchObject({ app_session_id: SELF, moved_from: AWAY_SID })
    expect(waiting(w)[SELF]).toMatchObject({ ask: ASK, ow: W1, loose: true })
    expect(pinned(w, SELF)).toBe(true)
  })

  test('answered before it opened: it is told so, and nothing is recorded', LONG, async ($, on) => {
    const w = here(on)
    await tickOnce($, w)
    await person($, kick)
    expect(w.prompts.at(-1)?.text).toContain(WAIT_OVER)
    expect(waiting(w)).toEqual({})
  })

  test('⛔ the same words from another session or an update take nothing', LONG, async ($, on) => {
    const w = here(on, { waits: [row({ app_session_id: SERVER_SID, on_server: true })], threads: [thread(SERVER_SID, 'Fix the intake', 1)] })
    await tickOnce($, w)
    await $.prompt.submit({ text: kick, wait: false, origin: { kind: 'peer' } })
    expect(w.waitRows[0]?.app_session_id).toBe(SERVER_SID)
    expect(waiting(w)).toEqual({})
  })
})
