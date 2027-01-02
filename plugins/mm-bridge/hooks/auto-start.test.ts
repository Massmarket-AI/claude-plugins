// The bridge against a pretend desktop app (register-world.test-helper.ts): a client with something due now and no thread gets its
// thread started by the bridge itself, and its Start card whenever that start does not happen (0.7.141).
//
// Rob, 2026-12-15: "Yes to both" (to Claude's recommendation that the bridge start a missing client thread by itself, opened pinned
// and idle, within each machine's thread cap; ops.decision_log 704f14d8). And on the same change: "if it doesn't start
// automatically, it's important that it still shows as a chip because I wonder if some of their devices or Claude apps will have an
// issue with the auto start. We're not trying to get rid of the way it functions for me now. We're just trying to improve it."
//
// Every client and thread below is made up.

import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import { MM_TOOL_TEXT, helpText } from './help'
import { AUTO_START_PAUSE_MS, computersIn } from './register'
import { PLAYBOOK_STEP, TOP_LEVEL_STEP, autoStartPrompt, autoStartStep, kickoffText, withPlaybooks, withTopLevelStep, withoutTopLevelStep } from './threads'
import { INTERNAL_PROJECTS } from './queue'
import { CEDAR, CEDAR_KICKOFF, LONG, ME, NOW, SELF, ago, cedarAlone, feed, mm, proposals, starts, stepped, tickOnce, world } from './register-world.test-helper'

const opened = (args: Record<string, unknown>) => `Background (from the session that started this one):\n${String(args.background)}\n\nTask:\n${String(args.prompt)}`
type Row = { member_email?: string; machine_id?: string; platform?: string; received_at?: string; idle?: boolean }
const mac = (over: Row = {}): Row => ({ member_email: ME, machine_id: 'mac000000001', platform: 'darwin', received_at: ago(1), ...over })
const computers = (...machines: Row[]) => ({ status: 200, body: { ok: true, scope: ME, machines } })
// (0.7.141) OW sees the person on this one computer, unless a test says otherwise
const autoWorld = (on: Parameters<typeof world>[0], more: Parameters<typeof world>[1] = {}) =>
  world(on, { tools: 'start', startMissing: true, feed: cedarAlone(), setupReport: () => computers(mac()), ...more, store: { 'mm.folder': { dir: '/work' }, ...(more.store ?? {}) } })
const minutes = async (w: { clock: { advance: (ms: number) => Promise<void> } }, n: number) => {
  for (let i = 0; i < n; i++) await w.clock.advance(60_000)
}
type AutoRec = { at: number; sig: string; by: string; ok: boolean; sid?: string; why?: string }
const autoRec = (w: { stored: Record<string, unknown> }) => (w.stored['mm.autoStarts'] as Record<string, AutoRec> | undefined)?.[CEDAR]
const handed = (w: { stored: Record<string, unknown> }) => ((w.stored['mm.kickoffs'] ?? []) as Array<{ projectId: string; prompt: string }>).filter(k => k.projectId === CEDAR)

describe('0.7.141: the idle prompt of a thread the bridge starts', () => {
  test('the marker stays first; the top-level step, then the idle step, then the rest of the kickoff', () => {
    const p = autoStartPrompt(CEDAR_KICKOFF, 'Cedar Dental')
    expect(p.startsWith(`[mm-link ${CEDAR}]`)).toBe(true)
    expect(p).toBe(`${withTopLevelStep(CEDAR_KICKOFF)}\n\n${autoStartStep('Cedar Dental')}`)
    expect(p.indexOf(TOP_LEVEL_STEP)).toBeLessThan(p.indexOf(autoStartStep('Cedar Dental')))
    expect(autoStartStep('Cedar Dental')).toContain('On this turn do only the step above')
    expect(autoStartStep('Cedar Dental')).toContain('waits until the person writes in this thread')
    // (0.7.157) late work: the line asks whether it is already done; nothing closes without its proof, and never in bulk
    expect(autoStartStep('Cedar Dental')).toContain("When any of it is past its date, that line says since when and ends with: Already done? Say so and I'll check it and close it.")
    expect(autoStartStep('Cedar Dental')).toContain('one ticket at a time; with no proof, say what is missing and leave it open')
  })

  test('a kickoff with more paragraphs keeps them after the two steps', () => {
    const p = autoStartPrompt(`${CEDAR_KICKOFF}\n\nHand-over: read the old thread first.`, 'Cedar Dental')
    expect(p).toBe(`${CEDAR_KICKOFF}\n\n${TOP_LEVEL_STEP}\n\n${autoStartStep('Cedar Dental')}\n\nHand-over: read the old thread first.`)
  })
})

describe('0.7.164: a new client thread opens with the playbook step, and nothing else does', () => {
  test('it is the last paragraph, once, says where to look, and is never a gate', () => {
    const p = withPlaybooks(withTopLevelStep(CEDAR_KICKOFF), CEDAR)
    expect(p).toBe(`${withTopLevelStep(CEDAR_KICKOFF)}\n\n${PLAYBOOK_STEP}`)
    expect(p.startsWith(`[mm-link ${CEDAR}]`)).toBe(true)
    expect(withPlaybooks(p, CEDAR)).toBe(p)
    expect(PLAYBOOK_STEP).toContain('node ~/.claude/skills/hl-build-strategy-matrix/scripts/learn.mjs closest "')
    expect(PLAYBOOK_STEP).toContain('~/.claude/skills/client-reply-prep/playbooks/')
    expect(PLAYBOOK_STEP).toContain('the qa-video-plan skill')
    // a look, never a gate
    expect(PLAYBOOK_STEP.endsWith('if none fits, carry on.')).toBe(true)
  })

  test("Massmarket's own projects go without it", () => {
    for (const id of INTERNAL_PROJECTS) expect(withPlaybooks(CEDAR_KICKOFF, id)).toBe(CEDAR_KICKOFF)
  })

  test('the thread that opens with it is still known by its kickoff: both steps come off, whatever stands between them', () => {
    expect(withoutTopLevelStep(stepped(CEDAR_KICKOFF))).toBe(CEDAR_KICKOFF)
    const handover = `${CEDAR_KICKOFF}\n\nHand-over: read the old thread first.`
    expect(withoutTopLevelStep(stepped(handover))).toBe(handover)
  })

  test('⛔ the kickoff itself never carries it, so no open thread is told of it as news', () => {
    expect(CEDAR_KICKOFF).not.toContain('look for a playbook')
    expect(kickoffText.toString()).not.toContain('PLAYBOOK_STEP')
  })
})

describe('0.7.141: the bridge starts a missing client thread itself; whenever it does not, the Start card goes up as before', () => {
  test('a client due now with no thread: the bridge starts its thread (user_asked, in the client folder, idle) and puts up no card', LONG, async ($, on) => {
    const w = autoWorld(on)
    await tickOnce($, w)
    await minutes(w, 3)
    const s = starts(w)
    expect(s.length).toBe(1)
    expect(s[0]?.args).toMatchObject({ initiation: 'user_asked', context: 'fresh', use_worktree: false, wake_when_done: false, cwd: '/work' })
    expect(s[0]?.args.prompt).toBe(withPlaybooks(autoStartPrompt(CEDAR_KICKOFF, 'Cedar Dental'), CEDAR))
    expect(proposals(w)).toEqual([])
    expect(autoRec(w)).toMatchObject({ ok: true, sid: 'local_started_1' })
    // on record before the call, so the thread that opens with the prompt is known by it
    expect(handed(w).map(k => k.prompt)).toEqual([withPlaybooks(autoStartPrompt(CEDAR_KICKOFF, 'Cedar Dental'), CEDAR)])
    // ten more minutes: no second start, and no card while it is starting
    await minutes(w, 5)
    expect(starts(w).length).toBe(1)
    expect(proposals(w)).toEqual([])
  })

  test('⛔ a new item for the client while its thread is opening: no second thread, and no card', LONG, async ($, on) => {
    const w = autoWorld(on)
    await tickOnce($, w)
    await minutes(w, 3)
    expect(starts(w).length).toBe(1)
    // the item changes (another task due today): its signature is new
    w.setFeed(feed({ drafts: [], mail: [], tickets: { due_today: [{ ticket_id: 'cedar-t2', project_id: CEDAR, project_name: 'Cedar Dental', title: 'Second task', due_at: new Date(NOW + 3 * 3_600_000).toISOString(), due_source: 'commitment', assignee_email: ME }] } }))
    await mm($, '')
    await minutes(w, 4)
    expect(starts(w).length).toBe(1)
    expect(proposals(w)).toEqual([])
  })

  test('the thread it started opens with its prompt: it links to the client, and the bridge pins it', LONG, async ($, on) => {
    const w = autoWorld(on, { self: { sessionId: SELF, title: 'New session', pinned: false, isArchived: false, lastActivityAt: new Date(NOW).toISOString() } })
    await tickOnce($, w)
    await minutes(w, 3)
    const args = starts(w)[0]?.args as Record<string, unknown>
    // the started thread's first message, as the app wraps it, in that thread
    await $.prompt.submit({ text: opened(args), wait: false, origin: { kind: 'sdk' } } as never)
    expect(w.stored['mm.links']).toMatchObject({ [CEDAR]: SELF })
    await mm($, '')
    expect(w.threads.get(SELF)?.pinned).toBe(true)
    expect(proposals(w)).toEqual([])
  })

  test('⛔ the app refuses the start: the card goes up for the same client and item, the record of the start is taken back, and this computer shows cards only for 6 hours', LONG, async ($, on) => {
    const w = autoWorld(on, { startFails: 'Starting a session is not allowed here.' })
    await tickOnce($, w)
    await minutes(w, 3)
    expect(starts(w).length).toBe(1)
    expect(proposals(w).length).toBe(1)
    expect(proposals(w)[0]?.args.prompt).toBe(stepped(CEDAR_KICKOFF))
    expect(autoRec(w)).toMatchObject({ ok: false })
    expect(handed(w)).toEqual([])
    expect((w.stored['mm.autoStartPause'] as { until: number }).until).toBeGreaterThanOrEqual(NOW + AUTO_START_PAUSE_MS - 10 * 60_000)
    expect(await mm($, 'autostart')).toContain('paused until')
    // no second try meanwhile
    await minutes(w, 10)
    expect(starts(w).length).toBe(1)
  })

  test('⛔ the app does not answer the start in time: the card goes up', LONG, async ($, on) => {
    const w = autoWorld(on, { startTakesMs: 10 * 60_000 })
    await tickOnce($, w)
    await minutes(w, 3)
    expect(starts(w).length).toBe(1)
    expect(proposals(w).length).toBe(1)
    expect(autoRec(w)).toMatchObject({ ok: false })
    // its answer comes late: the start is on record, and the thread links by its prompt when it opens
    await minutes(w, 10)
    expect(autoRec(w)).toMatchObject({ ok: true, why: 'answered late' })
    expect(handed(w).length).toBe(1)
  })

  test('⛔ a session with no start_session (the app before 10-14): its chip, as before, and no start', LONG, async ($, on) => {
    const w = autoWorld(on, { tools: 'spawn' })
    await tickOnce($, w)
    await minutes(w, 3)
    expect(starts(w)).toEqual([])
    expect(w.minted().length).toBe(1)
  })

  test('⛔ /mm autostart off: the card, as before; on again: the bridge starts it', LONG, async ($, on) => {
    const w = autoWorld(on)
    expect(await mm($, 'autostart off')).toBe('Autostart is off: a client with no thread gets a Start card, as before.')
    await tickOnce($, w)
    await minutes(w, 3)
    expect(starts(w)).toEqual([])
    expect(proposals(w).length).toBe(1)
    expect(await mm($, 'autostart')).toContain('off on this computer')
    expect(await mm($, 'autostart on')).toContain('Autostart is on')
  })

  test('⛔ the default world (as every test before 0.7.141 runs) starts nothing: its card, as before', LONG, async ($, on) => {
    const w = world(on, { tools: 'start', feed: cedarAlone() })
    await tickOnce($, w)
    await minutes(w, 3)
    expect(starts(w)).toEqual([])
    expect(proposals(w).length).toBe(1)
  })

  test('a start the app answered but whose thread never shows up: its card goes up once the start is KICKOFF_PENDING_MS old, and no second start', LONG, async ($, on) => {
    const w = autoWorld(on)
    await tickOnce($, w)
    await minutes(w, 3)
    expect(starts(w).length).toBe(1)
    expect(proposals(w)).toEqual([])
    // the app said it started, and no such thread is in its list
    w.threads.delete('local_started_1')
    await minutes(w, 12)
    expect(starts(w).length).toBe(1)
    expect(proposals(w).length).toBe(1)
    expect(proposals(w)[0]?.args.prompt).toBe(stepped(CEDAR_KICKOFF))
  })

  test('a thread it started that has not linked yet: the client\'s row points at it by its name (Update), and nothing starts twice', LONG, async ($, on) => {
    const w = autoWorld(on)
    await tickOnce($, w)
    await minutes(w, 15)
    expect(starts(w).length).toBe(1)
    expect((w.stored['mm.last'] as { recs: Record<string, { target?: { sid: string } }> }).recs[CEDAR]?.target?.sid).toBe('local_started_1')
  })
})

describe('0.7.141: the words', () => {
  describe('only where OW sees the person on this one computer (12-16)', () => {
  test('⛔ the person used a second computer in the last 4 days: "no thread" here may be wrong, so the card, and no start', LONG, async ($, on) => {
    const w = autoWorld(on, { setupReport: () => computers(mac(), mac({ machine_id: 'win000000002', platform: 'win32', received_at: ago(50) })) })
    await tickOnce($, w)
    await minutes(w, 3)
    expect(starts(w)).toEqual([])
    expect(proposals(w).length).toBe(1)
  })

  test('a server (linux, a satellite bridge) and a computer idle for 5 days do not count: the bridge starts the thread', LONG, async ($, on) => {
    const w = autoWorld(on, { setupReport: () => computers(mac(), mac({ machine_id: 'hel100000003', platform: 'linux' }), mac({ machine_id: 'win000000002', platform: 'win32', received_at: ago(120) })) })
    await tickOnce($, w)
    await minutes(w, 3)
    expect(starts(w).length).toBe(1)
    expect(proposals(w)).toEqual([])
  })

  test('⛔ OW without the setup-report route: the person\'s computers are not known, so the card', LONG, async ($, on) => {
    const w = autoWorld(on, { setupReport: () => ({ status: 404, body: { error: 'not_found' } }) })
    await tickOnce($, w)
    await minutes(w, 3)
    expect(starts(w)).toEqual([])
    expect(proposals(w).length).toBe(1)
  })
  test('⛔ OW does not answer the setup-report read: the person\'s computers are not known, so the card', LONG, async ($, on) => {
    const w = autoWorld(on, { setupReport: () => 'network' as const })
    await tickOnce($, w)
    await minutes(w, 3)
    expect(starts(w)).toEqual([])
    expect(proposals(w).length).toBe(1)
  })

  test('the read asks for the person by their address (Rob\'s token sees everyone), and stands for 30 minutes', LONG, async ($, on) => {
    const urls: string[] = []
    const w = autoWorld(on, { setupReport: url => (urls.push(url), computers(mac())) })
    await tickOnce($, w)
    await minutes(w, 20)
    expect(urls.length).toBe(1)
    expect(urls[0]).toContain(`/api/ext/setup-report?member=${encodeURIComponent(ME)}`)
  })

  test('computersIn: idle rows, rows past 96 hours, servers and other people never count; one computer reported twice is one', () => {
    const at = NOW
    expect(computersIn({ machines: [mac(), mac()] }, ME, at)).toBe(1)
    expect(computersIn({ machines: [mac(), mac({ machine_id: 'b', idle: true })] }, ME, at)).toBe(1)
    expect(computersIn({ machines: [mac(), mac({ machine_id: 'b', received_at: ago(97) })] }, ME, at)).toBe(1)
    expect(computersIn({ machines: [mac(), mac({ machine_id: 'b', member_email: 'builder-b@example.com' })] }, ME, at)).toBe(1)
    expect(computersIn({ machines: [mac(), mac({ machine_id: 'b', received_at: ago(95) })] }, ME, at)).toBe(2)
    expect(computersIn({ machines: [] }, ME, at)).toBe(0)
    expect(computersIn({ error: 'x' }, ME, at)).toBe(null)
  })

  })

  test('the mm tool says the bridge starts a missing thread, never a Claude turn; help autostart says what falls back to the card', () => {
    expect(MM_TOOL_TEXT).toContain('Never start one because a client has no thread: the bridge does ("autostart").')
    expect(MM_TOOL_TEXT).toContain('Start client threads only when the person\'s own message on this turn asks for it')
    expect(helpText('autostart')).toContain('the client\'s Start card goes up exactly as before')
    expect(helpText('')).toContain('"autostart on|off"')
  })
})
