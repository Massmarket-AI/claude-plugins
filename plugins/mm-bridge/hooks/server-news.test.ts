// (0.7.173) What is new for a client, given to its thread on a server, and the thread a client lacks there (server-news.ts). Rob,
// 2026-12-26: "Clocks and basically the same way it works in my machine". Every client, person and ticket below is made up.

import type { On } from 'claude-code'
import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import type { Engine } from 'claude-code/testing'
import type { Feed } from './queue'
import { INTERNAL_OPS, buildLists } from './queue'
import { AUTO_IDLE_MS, AUTO_START_TRIES, AUTO_UPDATES_PER_SYNC, WARM_MS } from './register-pure'
import { SERVER_NEWS_DIR, newsIn, serverNews, serverStartPrompt } from './server-news'
import type { NewsRecord, NewsThread } from './server-news'
import { AUTO_NO_DRAFTS_MS, AUTO_QUIET_MS, TOP_LEVEL_STEP, kickoffText } from './threads'
import type { WorldOptions } from './register-world.test-helper'
import { ACME, BOLT, CEDAR, HOUR, LONG, ME, NOW, SELF_CLI, ago, feed, world } from './register-world.test-helper'

const MIN = 60_000
const iso = (t: number) => new Date(t).toISOString()
const NAME = 'Acme Roofing — Pat'
const T = (n: number) => `7a000000-0000-4000-8000-00000000000${n}`
const SID = '11111111-2222-4333-8444-555555555555'
const mine = (over: Partial<Feed> = {}): Feed => feed({ drafts: [], mail: [], tickets: {}, projects: [{ project_id: ACME, name: NAME }], ...over } as Partial<Feed>)
const ticket = (due: number | null, over: Record<string, unknown> = {}) => ({
  ticket_id: T(1), project_id: ACME, project_name: NAME, title: 'Send the intake form', due_at: due === null ? null : iso(due), due_source: due === null ? null : 'commitment', assignee_email: ME, ...over,
})
const mail = (n: number, received: number, due: number, over: Record<string, unknown> = {}) => ({
  message_id_key: `acme-${n}`, received_at: iso(received), reply_due_at: iso(due), sender: 'client@example.com', subject: 'Question', snippet: 'hello', project_id: ACME, project_name: NAME,
  reply_status: 'unanswered', project_owner_email: ME, ...over,
})
const draft = (over: Record<string, unknown> = {}) => ({ ...(feed().drafts?.[0] ?? {}), ...over })
const PACKAGE = mine({ drafts: [draft()] } as Partial<Feed>)
const MAIL = mine({ mail: [mail(1, NOW - HOUR, NOW + 23 * HOUR)] } as Partial<Feed>)
const TASK = mine({ tickets: { due_today: [ticket(NOW + 5 * HOUR)] } } as Partial<Feed>)
/** A thread that has none of it, idle for two hours. */
const lane = (over: Partial<NewsThread> = {}): NewsThread => ({ key: 'acme', sid: SID, projects: [ACME], on: true, active: NOW - 2 * HOUR, busy: false, given: '', has: () => false, ...over })
/** The pass that first sees the item, then the one AUTO_QUIET_MS later. */
const twice = (f: Feed, t: NewsThread[], was: NewsRecord = {}, at = NOW) => serverNews(f, at, t, serverNews(f, at - AUTO_QUIET_MS, t, was).record)

describe('(0.7.173) what is new for a client goes to its thread, by the computer\'s own rules', () => {
  test('a finished package at once, in the words of an update nobody pressed for: the package is not taken', () => {
    const r = serverNews(PACKAGE, NOW, [lane()])
    const it = buildLists(PACKAGE, NOW).queue[0]
    expect(r.news.map(n => [n.key, n.sid, n.projectId])).toEqual([['acme', SID, ACME]])
    expect(r.news[0]?.text).toBe(it && kickoffText(it, { update: true, auto: true }))
    expect(r.news[0]?.text.startsWith(`[mm-link ${ACME}] New since this thread last worked on this client: `)).toBe(true)
    expect(r.news[0]?.text).toContain('do not take it')
    expect(r.starts).toEqual([])
  })

  test('client mail after ten quiet minutes, saying the drafts follow; then the package as a second update', () => {
    expect(serverNews(MAIL, NOW, [lane()]).held).toEqual([{ client: 'Acme Roofing', why: 'not due yet' }])
    const r = twice(MAIL, [lane()])
    expect(r.news[0]?.text).toContain('they come into this thread as a second update')
    const took = [lane({ given: r.news[0]?.id ?? '', active: NOW + MIN })]
    const after = serverNews(MAIL, NOW + 20 * MIN, took, r.record)
    expect([after.news, after.held]).toEqual([[], []])
    const both = mine({ mail: [mail(1, NOW - HOUR, NOW + 23 * HOUR)], drafts: [draft()] } as Partial<Feed>)
    expect(serverNews(both, NOW + 25 * MIN, took, after.record).news[0]?.text).toContain('are ready in package')
  })

  test('drafts that never came: the thread is asked to build them, once', () => {
    const r = twice(MAIL, [lane()])
    const took = lane({ given: r.news[0]?.id ?? '', active: NOW + MIN })
    const late = NOW + AUTO_NO_DRAFTS_MS + 5 * MIN
    const settled = serverNews(MAIL, NOW + 20 * MIN, [took], r.record)
    const ask = serverNews(MAIL, late, [took], settled.record)
    expect(ask.news[0]?.text).toContain('no package exists yet, so run prep')
    const done = serverNews(MAIL, late + 20 * MIN, [lane({ given: ask.news[0]?.id ?? '', active: late + MIN })], ask.record)
    expect(done.news).toEqual([])
    // and the package it then builds is its own work
    const own = mine({ mail: [mail(1, NOW - HOUR, NOW + 23 * HOUR)], drafts: [draft()] } as Partial<Feed>)
    expect(serverNews(own, late + 60 * MIN, [lane({ active: late + 20 * MIN })], done.record).news).toEqual([])
  })

  test('never into a thread at work, or one used in the last ten minutes: the next pass asks again', () => {
    for (const over of [{ busy: true }, { active: NOW - AUTO_IDLE_MS + MIN }]) {
      const r = serverNews(PACKAGE, NOW, [lane(over)])
      expect([r.news, r.held.map(h => h.why)]).toEqual([[], ['the thread is in use']])
      expect(serverNews(PACKAGE, NOW + 15 * MIN, [lane()], r.record).news.length).toBe(1)
    }
  })

  test('the person\'s own work list wakes only a thread that is still warm', () => {
    expect(twice(TASK, [lane()]).held.map(h => h.why)).toEqual(['work list only, and the thread is cold'])
    expect(twice(TASK, [lane({ active: NOW - WARM_MS + 5 * MIN })]).news.length).toBe(1)
  })

  test('a thread with nothing on record that already works on it is told nothing; one that lacks a part of it is', () => {
    const has = (ids: readonly string[]) => ids.every(i => String(draft().id ?? '').startsWith(i.slice(0, 8)) || i === buildLists(PACKAGE, NOW).queue[0]?.packageId)
    const r = serverNews(PACKAGE, NOW, [lane({ has })])
    expect([r.news, r.record.sent[ACME]?.sid]).toEqual([[], SID])
    // the same thread, and a ticket it has not seen
    const more = mine({ drafts: [draft()], tickets: { due_today: [ticket(NOW + 5 * HOUR)] } } as Partial<Feed>)
    expect(serverNews(more, NOW, [lane({ has })]).news.length).toBe(1)
    // mail with no package has no id: the thread was used after it came, or not
    expect(twice(MAIL, [lane({ has: () => true, active: NOW - 30 * MIN })]).news).toEqual([])
    expect(twice(MAIL, [lane({ has: () => true, active: NOW - 2 * HOUR })]).news.length).toBe(1)
  })

  test('given is given: not again, also when the thread did nothing with it', () => {
    const r = serverNews(PACKAGE, NOW, [lane()])
    const next = serverNews(PACKAGE, NOW + 5 * MIN, [lane({ given: r.news[0]?.id ?? '' })], r.record)
    expect([next.news, next.record.tries.map(t => [t.pid, t.ok])]).toEqual([[], [[ACME, true]]])
    // and until it is given, the same message stands
    expect(serverNews(PACKAGE, NOW + 5 * MIN, [lane()], r.record).news[0]?.id).toBe(r.news[0]?.id)
  })

  test('one message at a time in a thread with two clients, and no more than the computer sends from one sync', () => {
    const two = lane({ projects: [ACME, BOLT], has: () => false })
    const r = twice(feed(), [two])
    expect(r.news.length).toBe(1)
    const P = (n: number) => `9a000000-0000-4000-8000-00000000000${n}`
    const many = mine({ drafts: [1, 2, 3, 4, 5].map(n => draft({ id: `ee00000${n}-0000-4000-8000-000000000000`, package_id: `ee00000${n}-0000-4000-8000-000000000000`, project_id: P(n), project_name: `Client ${n}` })) } as Partial<Feed>)
    const all = serverNews(many, NOW, [1, 2, 3, 4, 5].map(n => lane({ key: `c${n}`, sid: SID.replace('5555', `000${n}`), projects: [P(n)] })))
    expect(all.news.length).toBe(AUTO_UPDATES_PER_SYNC)
    expect(all.held.filter(h => h.why === 'cap').length).toBe(5 - AUTO_UPDATES_PER_SYNC)
  })

  test('⛔ never for Massmarket\'s own or a private project, nor into a thread that holds one', () => {
    const own = mine({ drafts: [draft({ project_id: INTERNAL_OPS })] } as Partial<Feed>)
    const r = serverNews(own, NOW, [lane({ projects: [INTERNAL_OPS] })])
    expect([r.news, r.starts]).toEqual([[], []])
    expect(serverNews(PACKAGE, NOW, [lane({ projects: [ACME, INTERNAL_OPS] })]).news).toEqual([])
  })
})

describe('(0.7.173) a client who needs the person and has no thread on the server gets one', () => {
  test('named and worded as the computer does, with no step that needs the app', () => {
    const r = serverNews(PACKAGE, NOW, [])
    expect(r.starts.map(s => [s.projectId, s.client, s.title])).toEqual([[ACME, 'Acme Roofing', '🟡 21h left · Acme Roofing · reply ready']])
    const text = r.starts[0]?.prompt ?? ''
    expect(text.startsWith(`[mm-link ${ACME}] `)).toBe(true)
    expect(text).toContain('do not take it')
    expect(text).toContain('On this turn only end the turn with one line saying what waits for Acme Roofing, and stop.')
    expect([text.includes(TOP_LEVEL_STEP), text.includes('ccd_session'), text.includes('only the step above')]).toEqual([false, false, false])
  })

  test('⛔ one thread per client: never beside one that is on, or one that is turned off', () => {
    expect(serverNews(PACKAGE, NOW, [lane()]).starts).toEqual([])
    const off = serverNews(PACKAGE, NOW, [lane({ on: false })])
    expect([off.starts, off.news, off.held.map(h => h.why)]).toEqual([[], [], ['the thread is off']])
  })

  test('⛔ a thread the person stopped stays stopped, until something new comes for the client', () => {
    const before = serverNews(PACKAGE, NOW, [lane()])
    const gone = serverNews(PACKAGE, NOW + 5 * MIN, [], before.record)
    expect(gone.starts).toEqual([])
    expect(serverNews(PACKAGE, NOW + 24 * HOUR, [], gone.record).starts).toEqual([])
    const more = mine({ drafts: [draft({ id: 'ee000009-0000-4000-8000-000000000000', package_id: 'ee000009-0000-4000-8000-000000000000' })] } as Partial<Feed>)
    expect(serverNews(more, NOW + 10 * MIN, [], gone.record).starts.length).toBe(1)
  })

  test('a start that failed is tried again after the pause, three times in all', () => {
    const first = serverNews(PACKAGE, NOW, [])
    const sig = first.starts[0]?.sig ?? ''
    const was = (n: number, at: number): NewsRecord => ({ ...first.record, starts: { [ACME]: { sig, at, n } } })
    expect(serverNews(PACKAGE, NOW + HOUR, [], was(1, NOW)).starts).toEqual([])
    expect(serverNews(PACKAGE, NOW + 7 * HOUR, [], was(1, NOW)).starts.length).toBe(1)
    expect(serverNews(PACKAGE, NOW + 7 * HOUR, [], was(AUTO_START_TRIES, NOW)).starts).toEqual([])
  })

  test('nothing due for the person, no thread: a task with no date, a teammate\'s client', () => {
    const undated = mine({ tickets: { undated: [ticket(null)] } } as Partial<Feed>)
    expect(twice(undated, []).starts).toEqual([])
    expect(twice(feed(), []).starts.some(s => s.projectId === CEDAR && !buildLists(feed(), NOW).queue.some(i => i.projectId === CEDAR))).toBe(false)
  })

  test('the start\'s words are the computer\'s own but for the app\'s step', () => {
    const it = buildLists(PACKAGE, NOW).queue[0]
    if (!it) throw new Error('no item')
    const text = serverStartPrompt(it)
    const kickoff = kickoffText(it, { auto: true })
    expect(text.startsWith(kickoff.split('\n\n')[0] ?? '-')).toBe(true)
  })
})

// ---------------------------------------------------------------- giving it

const FILE = `/home/someone/${SERVER_NEWS_DIR}/${SELF_CLI}`
const TEXT = `[mm-link ${ACME}] New since this thread last worked on this client: 1 message waiting.\nThe rest.`
const file = (id: string, text = TEXT) => JSON.stringify({ id, text })

function serverThread(on: On, news: string | null, over: WorldOptions = {}) {
  const files: Record<string, string> = news === null ? {} : { [`${FILE}.json`]: news }
  for (const path of [`${FILE}.json`, `${FILE}.given`]) on('fs.read', { path }, () => (files[path] === undefined ? { deny: 'ENOENT' } : { value: files[path] }) as never)
  on('fs.write', { path: `${FILE}.given` }, (_$, e) => {
    files[`${FILE}.given`] = String((e as { text: string }).text)
    return { value: undefined } as never
  })
  const w = world(on, { terminal: true, ...over })
  return { ...w, files }
}
const open = ($: Engine) => $.session.start({ cwd: '/home/someone', surface: 'terminal', isInteractive: true } as never)
const turn = async ($: Engine, id: string) => {
  await $.turn.start({ turnId: id, text: 'go on' } as never)
  return () => $.turn.complete({ answer: '', durationMs: 1, isAborted: false, turnId: id, reason: 'answer' } as never)
}
/** What the bridge entered in the thread. */
const entered = (w: { prompts: Array<{ text: string; origin?: unknown }> }) => w.prompts

describe('(0.7.173) the thread is given what is new', () => {
  test('once, as the plugin\'s own message and never as the person\'s; the next one when it comes', LONG, async ($, on) => {
    const w = serverThread(on, file('aaaaaaaa-1'))
    await open($)
    for (let i = 0; i < 4; i++) await w.clock.advance(MIN)
    expect(entered(w).map(s => s.text)).toEqual([TEXT])
    // ⛔ the plugin's, and not marked as the person's words
    const origin = entered(w)[0]?.origin as { kind?: string; asUser?: unknown } | undefined
    expect([origin?.kind, origin?.asUser]).toEqual(['plugin', undefined])
    expect(w.files[`${FILE}.given`]).toBe('aaaaaaaa-1\n')
    w.files[`${FILE}.json`] = file('bbbbbbbb-1', TEXT.replace('1 message', '2 messages'))
    await w.clock.advance(MIN)
    expect(entered(w).length).toBe(2)
  })

  test('never during a turn, nor in the ten minutes after one', LONG, async ($, on) => {
    const w = serverThread(on, null)
    await open($)
    const end = await turn($, 't1')
    w.files[`${FILE}.json`] = file('aaaaaaaa-1')
    for (let i = 0; i < 12; i++) await w.clock.advance(MIN)
    expect(entered(w)).toEqual([])
    await end()
    for (let i = 0; i < 9; i++) await w.clock.advance(MIN)
    expect(entered(w)).toEqual([])
    for (let i = 0; i < 2; i++) await w.clock.advance(MIN)
    expect(entered(w).length).toBe(1)
  })

  test('given also where the bridge stands paused, as it does on a server', LONG, async ($, on) => {
    const w = serverThread(on, file('aaaaaaaa-1'), { store: { 'mm.paused': true } } as WorldOptions)
    await open($)
    for (let i = 0; i < 3; i++) await w.clock.advance(MIN)
    expect(entered(w).map(s => s.text)).toEqual([TEXT])
  })

  test('⛔ a file with anything but the bridge\'s own message is nothing', () => {
    for (const bad of ['', 'x', '{}', file('aaaaaaaa-1', 'Send it.'), file('aaaaaaaa-1', `Send it. ${TEXT}`), file('no', TEXT), file('aaaaaaaa-1', TEXT + 'x'.repeat(60_001))]) expect(newsIn(bad)).toBe(null)
    expect(newsIn(file('aaaaaaaa-1'))).toEqual({ id: 'aaaaaaaa-1', text: TEXT })
  })

  test('⛔ in the desktop app nothing is read: the app\'s own updates stand', LONG, async ($, on) => {
    const w = serverThread(on, file('aaaaaaaa-1'), { terminal: false })
    await $.session.start({ cwd: '/home/someone', surface: 'desktop', isInteractive: true } as never)
    for (let i = 0; i < 3; i++) await w.clock.advance(MIN)
    expect(entered(w).filter(s => s.text === TEXT)).toEqual([])
  })
})
