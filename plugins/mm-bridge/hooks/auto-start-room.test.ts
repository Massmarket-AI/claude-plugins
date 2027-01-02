// (0.7.153) A Start card that went up with no start tried (no room for another thread, the person's computers not known yet) turns into the
// bridge's own start once one can be made. Found 2026-12-21 on a teammate's 16 GB Mac: room for two threads at once, six clients with
// something due and no thread; before this, the clients past the room got cards that nothing ever tried again.
import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import { helpText } from './help'
import { CARD_TAKEN_BACK } from './register-pure'
import { HOUR, LONG, ME, NOW, SELF, ago, feed, proposals, starts, thread, tickOnce, world, type WorldOptions } from './register-world.test-helper'

const MINE = 'aaaaaaaaaaa1'
const pid = (n: number) => `${String(n).repeat(8)}-${String(n).repeat(4)}-4${String(n).repeat(3)}-8${String(n).repeat(3)}-${String(n).repeat(12)}`
const due = (n: number) => feed({
  drafts: [], mail: [],
  tickets: { due_today: Array.from({ length: n }, (_, i) => ({ ticket_id: `t${i}`, project_id: pid(i + 1), project_name: `Client ${i + 1}`, title: 'Send the form', due_at: new Date(NOW + (i + 1) * HOUR).toISOString(), due_source: 'commitment', assignee_email: ME })) },
})
const dev = { name: 'Builder A', machine_id: MINE, label: 'Mac', role: null, platform: 'darwin', state: 'in_use', current: true, reported_at: ago(0.1), last_active_at: ago(0.1), bridge_version: '0.7.153', items: [], extra: [], open_failure: null }

/** A computer with room for two threads at once (its memory cannot be read: the safe cap), and `n` clients due today with no thread. */
const smallMac = (on: Parameters<typeof world>[0], n: number, more: Partial<WorldOptions> = {}) =>
  world(on, { tools: 'start', startMissing: true, feed: due(n), machineId: MINE, machine: 'unread', pinsRead: () => ({ status: 200, body: { ok: true, reports: [], devices: [dev] } }), ...more, store: { 'mm.folder': { dir: '/work' }, ...(more.store ?? {}) } })
type W = ReturnType<typeof world>
const clientOf = (c: { args: Record<string, unknown> }) => /\[mm-link ([0-9a-f-]{36})\]/.exec(String(c.args.prompt))?.[1] ?? ''
const backs = (w: W) => w.calls.filter(c => c.tool === 'dismiss_task')
/** Each thread the bridge started so far has opened and linked itself to its client. */
const linkStarted = (w: W) => {
  w.stored['mm.links'] = { ...((w.stored['mm.links'] ?? {}) as Record<string, string>), ...Object.fromEntries(starts(w).map((s, k) => [clientOf(s), `local_started_${k + 1}`])) }
}
const minutes = async (w: W, n: number) => { for (let i = 0; i < n; i++) await w.clock.advance(60_000) }

describe('0.7.153: a Start card becomes the bridge\'s own start once there is room', () => {
  test('room for two, six clients due: two start and the rest get cards; as the started threads link, every other client is started and no card is left', LONG, async ($, on) => {
    const w = smallMac(on, 6)
    await tickOnce($, w)
    await minutes(w, 2)
    expect(starts(w).length).toBe(2)
    const carded = proposals(w).map(clientOf)
    expect(carded.length).toBeGreaterThan(0)
    // the two threads link: room again, so the cards are taken back and their clients started, two at a time
    for (let i = 0; i < 6; i++) {
      linkStarted(w)
      await minutes(w, 1)
    }
    expect(new Set(starts(w).map(clientOf)).size).toBe(6)
    expect(starts(w).length).toBe(6)
    // each card was taken back once, before its client's start, and none went up again
    expect(backs(w).length).toBe(carded.length)
    for (const p of carded) {
      const card = w.calls.findIndex(c => c.tool === 'start_session' && c.args.initiation === 'own_initiative' && clientOf(c) === p)
      const start = w.calls.findIndex(c => c.tool === 'start_session' && c.args.initiation === 'user_asked' && clientOf(c) === p)
      const back = w.calls.findIndex((c, i) => i > card && i < start && c.tool === 'dismiss_task')
      expect([card >= 0, back > card, start > back]).toEqual([true, true, true])
    }
    expect(proposals(w).length).toBe(carded.length)
    expect((w.stored['mm.chips'] as unknown[]).length).toBe(0)
  })

  test('two threads mid-turn: cards for both clients at once and no start; once those turns end, both are started', LONG, async ($, on) => {
    const busy = ['local_busy1', 'local_busy2'].map(id => thread(id, id, 0, { isRunning: true }))
    const w = smallMac(on, 2, { threads: [thread(SELF, 'this one', 0), ...busy] })
    await tickOnce($, w)
    await minutes(w, 4)
    expect(starts(w)).toEqual([])
    expect(proposals(w).length).toBe(2)
    expect(backs(w)).toEqual([])
    for (const t of busy) w.threads.set(t.sessionId, { ...t, isRunning: false })
    await minutes(w, 4)
    expect(starts(w).map(clientOf).sort()).toEqual([pid(1), pid(2)])
    expect(proposals(w).length).toBe(2)
  })

  for (const [what, says] of [
    ['pressed it already', 'Task task_x is no longer pending, so there is nothing to withdraw: it was started in its own session, or the user sent it to this one, which starts none. If their message asks you to do it here, no other session has it, so carry on. Nothing was changed.'],
    ['is pressing it now', 'Task task_x is being started right now — it can\'t be withdrawn while the spawn is in flight. Nothing was changed.'],
    ['closed it', 'Task task_x had already left the queue (dismissed earlier, or displaced by newer suggestions); any copy kept for later is being withdrawn too. Do not re-flag it.'],
    ['wrote in it', 'Not withdrawn: the user edited the message of task_x, so it stays on its card until they start or dismiss it.'],
  ] as const) {
    test(`⛔ the person ${what}: the bridge starts nothing for that client, and asks the app once`, LONG, async ($, on) => {
      const w = smallMac(on, 3, { dismissSays: () => says })
      await tickOnce($, w)
      await minutes(w, 2)
      expect([starts(w).length, proposals(w).length]).toEqual([2, 1])
      linkStarted(w)
      await minutes(w, 6)
      expect([starts(w).length, proposals(w).length, backs(w).length]).toEqual([2, 1, 1])
    })
  }

  test('⛔ the app does not answer in time that it took the card back: nothing is started then; when the answer comes, the client is started, once', LONG, async ($, on) => {
    const w = smallMac(on, 3, { dismissTakesMs: 40_000 })
    await tickOnce($, w)
    await minutes(w, 2)
    expect([starts(w).length, proposals(w).length]).toEqual([2, 1])
    linkStarted(w)
    await minutes(w, 6)
    expect([starts(w).length, proposals(w).length, backs(w).length]).toEqual([3, 1, 1])
  })

  test('⛔ the card taken back and the start then refused: its card goes up again, and it is not taken back again', LONG, async ($, on) => {
    let refuse = false
    const w = smallMac(on, 3, { startRefuses: args => (refuse && args.initiation === 'user_asked' ? 'Not now.' : undefined) })
    await tickOnce($, w)
    await minutes(w, 2)
    refuse = true
    linkStarted(w)
    await minutes(w, 8)
    expect([starts(w).length, proposals(w).length, backs(w).length]).toEqual([3, 2, 1])
    expect(clientOf(proposals(w)[1]!)).toBe(clientOf(proposals(w)[0]!))
  })

  test('the card taken back and the thread started, but no such thread ever shows up: the card goes up again after 10 minutes, with no second start', LONG, async ($, on) => {
    const w = smallMac(on, 3)
    await tickOnce($, w)
    await minutes(w, 2)
    linkStarted(w)
    await minutes(w, 2)
    expect([starts(w).length, proposals(w).length, backs(w).length]).toEqual([3, 1, 1])
    // the app said it started, and no such thread is in its list
    w.threads.delete([...w.threads.keys()].filter(k => k.startsWith('local_started_')).at(-1)!)
    await minutes(w, 14)
    expect([starts(w).length, proposals(w).length, backs(w).length]).toEqual([3, 2, 1])
  })

  test('⛔ /mm autostart off: a card stays a card', LONG, async ($, on) => {
    const w = smallMac(on, 3)
    await tickOnce($, w)
    await minutes(w, 2)
    w.stored['mm.startMissing'] = { on: false }
    linkStarted(w)
    await minutes(w, 5)
    expect([starts(w).length, proposals(w).length, backs(w).length]).toEqual([2, 1, 0])
  })

  test('only the app\'s "withdrawn" counts as taken back', () => {
    expect(helpText('autostart')).toContain('is started once there is room, and the card goes')
    expect(CARD_TAKEN_BACK.test('Task task_00000001 withdrawn — the chip is no longer shown to the user. Continue your current work.')).toBe(true)
    for (const no of ['Not withdrawn: the user edited the message of task_1.', 'Task task_1 already expired unstarted, so it is no longer shown; any copy kept for later is being withdrawn too.', 'No pending task with id task_1 — any copy kept for later is being withdrawn too.', 'Dismissed.', '']) expect(CARD_TAKEN_BACK.test(no)).toBe(false)
  })
})
