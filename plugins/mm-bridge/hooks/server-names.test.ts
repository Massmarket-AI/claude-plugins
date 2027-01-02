// (0.7.172) The names of threads on a server (server-names.ts): the same name as the bridge on the person's own computer gives,
// for each kind of item, and how the thread is given it. Rob, 2026-12-26: "the exact same fonts, labels, and everything that we
// have on my machine".
//
// The parity tests run the real sync against the pretend desktop app and compare the name it left on the client's thread with
// `serverName` for the same feed at the same time. Every client, person and ticket below is made up.

import type { On } from 'claude-code'
import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import type { Engine } from 'claude-code/testing'
import type { Feed } from './queue'
import { INTERNAL_OPS, PACE_KEPT_MS, buildLists, pinsFor } from './queue'
import { SERVER_NAMES_DIR, SERVER_NAME_MAX, SERVER_NAME_TRIES, nameIn, readServerFeed, serverFeedPath, serverName, withOthers } from './server-names'
import type { ServerName } from './server-names'
import type { WorldOptions } from './register-world.test-helper'
import { ACME, ACME_TITLE, BOLT, BOLT_TITLE, CEDAR, CEDAR_TITLE, HOUR, LONG, ME, NOW, SELF_CLI, ago, feed, mm, thread, world } from './register-world.test-helper'

const MIN = 60_000
const iso = (t: number) => new Date(t).toISOString()
const NAME = 'Acme Roofing — Pat'
const T = (n: number) => `7a000000-0000-4000-8000-00000000000${n}`
const mine = (over: Partial<Feed> = {}): Feed => feed({ drafts: [], mail: [], tickets: {}, projects: [{ project_id: ACME, name: NAME }], ...over } as Partial<Feed>)
const ticket = (due: number | null, over: Record<string, unknown> = {}) => ({
  ticket_id: T(1), project_id: ACME, project_name: NAME, title: 'Send the intake form', due_at: due === null ? null : iso(due), due_source: due === null ? null : 'commitment', assignee_email: ME, ...over,
})
const mail = (n: number, received: number, due: number, over: Record<string, unknown> = {}) => ({
  message_id_key: `acme-${n}`, received_at: iso(received), reply_due_at: iso(due), sender: 'client@example.com', subject: 'Question', snippet: 'hello', project_id: ACME, project_name: NAME,
  reply_status: 'unanswered', project_owner_email: ME, ...over,
})
const draft = (over: Record<string, unknown> = {}) => ({ ...(feed().drafts?.[0] ?? {}), ...over })
const run = (b: Record<string, unknown>) => ({ ticket_id: T(2), project_id: ACME, project_name: NAME, title: 'Build Phase 1 workflows', assignee_email: ME, build_run: { v: 1, run_id: 'run-demo', ...b } })
const plan = (p: Record<string, unknown>) => ({
  ticket_id: T(3), project_id: ACME, project_name: NAME, title: 'Make the plan: Acme Roofing Phase 2', assignee_email: ME, project_owner_email: ME, run_kind: 'plan', plan_run: { v: 1, run_id: 'plan-demo', run_kind: 'plan', asks: [], ...p },
})
const stop = {
  ticket_id: T(4), project_id: ACME, project_name: NAME, title: 'Stop: 8.1 h on Acme Roofing matches no quote line', assignee_email: ME, assignee_name: 'Builder A', owner_email: 'owner@example.com', mine: true,
  scope_stop: {
    v: 1, reason: 'no_line', member_email: ME, owner_email: 'owner@example.com', hours: 8.1, team_hours: 10.25, told_hours: null, budget_hours: null, logged_hours: null, line_id: null, line_key: null, line_title: null,
    since_day: '2026-10-05', not_now_hours: 0, pins: true, pin_since: iso(NOW - 2 * HOUR), answer: null, updated_at: iso(NOW - HOUR),
  },
}
const SENT = ago(0.25)
const login = { key: 'hl-login:acme', kind: 'login', what: 'Sign in to HighLevel.', found_at: iso(NOW - 70 * MIN) }

/** Each kind of item, and how its name starts or what it holds: a kind whose fixture stopped being that kind fails here. */
const KINDS: Array<[string, Feed, RegExp]> = [
  ['a reply package that is ready', mine({ drafts: [draft()] } as Partial<Feed>), /^🟡 21h left · Acme Roofing · reply ready$/],
  ['a package the person holds', mine({ drafts: [draft({ picked_up_by: ME, picked_up_at: ago(1), drafts_unsent: 1, status: 'picked_up' })] } as Partial<Feed>), /· Acme Roofing · your draft/],
  ['a reply with a count', mine({ mail: [mail(1, NOW - 3 * HOUR, NOW + 21 * HOUR), mail(2, NOW - 2 * HOUR, NOW + 22 * HOUR)] } as Partial<Feed>), /^🟡 21h left · Acme Roofing · reply · 2 new$/],
  ['a late reply', mine({ mail: [mail(1, NOW - 80 * HOUR, NOW - 4 * HOUR)] } as Partial<Feed>), /^🔴 \S+ late, due .* · Acme Roofing · reply$/],
  ['a task due soon', mine({ tickets: { due_today: [ticket(NOW + 5 * HOUR)] } } as Partial<Feed>), /^🔴 5h left · Acme Roofing · task$/],
  ['a late task', mine({ tickets: { overdue: [ticket(NOW - 5 * HOUR)] } } as Partial<Feed>), /^🔴 \S+ late, due .* · Acme Roofing · task$/],
  ['a task on our own clock, past it', mine({ tickets: { overdue: [ticket(NOW - HOUR, { commitment_basis: 'eta_owed' })] } } as Partial<Feed>), /^🟡 Acme Roofing · behind · due 10 AM$/],
  ['a task with no due date', mine({ tickets: { undated: [ticket(null)] } } as Partial<Feed>), /^🟡 Acme Roofing · task · no due date$/],
  ['a booked call', mine({ tickets: { due_soon: [ticket(NOW + 20 * HOUR, { title: 'Upcoming booking: first meeting with Pat' })] } } as Partial<Feed>), /^🔵 \S+ until call · Acme Roofing · prep$/u],
  ['a build that needs a login', mine({ tickets: { build_runs: [run({ state: 'running', updated_at: iso(NOW - 70 * MIN), asks: [login] })] } } as Partial<Feed>), /^🚧 1h waiting · Acme Roofing · build blocked · needs a login$/],
  ['a build at work', mine({ tickets: { build_runs: [run({ state: 'running', updated_at: iso(NOW - MIN), asks: [] })] } } as Partial<Feed>), /^🔨 Acme Roofing · building/],
  ['a scope to review', mine({ tickets: { build_runs: [plan({ state: 'needs_person', updated_at: iso(NOW - 2 * HOUR), asks: [{ key: 'review', kind: 'review', what: 'Review the scope.', found_at: iso(NOW - 2 * HOUR) }] })] } } as unknown as Partial<Feed>), /^[📐🚧] .*Acme Roofing/u],
  ['a new-scope stop', mine({ tickets: { scope_stops: [stop] } } as Partial<Feed>), /^🛑 Acme Roofing · stop · 8\.1 h/u],
  ['our reply being checked', mine({ drafts: [draft({ last_outbound_at: SENT })] } as Partial<Feed>), /^✓ Acme Roofing · sent 10:45 AM · checking$/],
  ['something still open after our reply', mine({ drafts: [draft({ last_outbound_at: SENT, checked_send_at: SENT, checked_at: ago(0.1), still_open: ['the logo file'], answered: ['pricing'] })] } as Partial<Feed>), /^🟡 Acme Roofing · still open after your reply$/],
  ['drafts a teammate holds', mine({ drafts: [draft({ picked_up_by: 'j.smith@example.com', picked_up_at: ago(1), drafts_unsent: 1, status: 'picked_up' })], mail: [mail(1, NOW - 2 * HOUR, NOW + 22 * HOUR)] } as Partial<Feed>), /^🟡 with .* · Acme Roofing · reply/],
]

const read = (f: Feed, now = NOW, was = {}) => readServerFeed(JSON.parse(JSON.stringify(f)), now, was)
const nameFor = (f: Feed, now: number, ids: string[], was: ServerName | null = null) => {
  const r = read(f, now)
  return r ? serverName(r.feed, now, ids, was) : null
}
/** The desktop bridge with Acme's thread linked: the name its own sync gives the thread. */
const appWorld = (on: On, f: Feed, over: WorldOptions = {}) => world(on, { feed: f, threads: [thread('local_a', 'Roof quote', 30)], store: { 'mm.links': { [ACME]: 'local_a' } }, ...over })

describe('(0.7.172) a server thread has the name the person\'s own computer gives it', () => {
  for (const [kind, f, like] of KINDS) {
    test(kind, LONG, async ($, on) => {
      const w = appWorld(on, f)
      await mm($, '')
      const onMac = w.threads.get('local_a')?.title
      expect(String(onMac)).toMatch(like)
      expect(nameFor(f, NOW, [ACME])?.title).toBe(onMac as string)
    })
  }

  test('a client that clears: the tick, once, and only where the thread was named for it', LONG, async ($, on) => {
    const w = appWorld(on, mine({ tickets: { due_today: [ticket(NOW + 5 * HOUR)] } } as Partial<Feed>))
    await mm($, '')
    const was = nameFor(mine({ tickets: { due_today: [ticket(NOW + 5 * HOUR)] } } as Partial<Feed>), NOW, [ACME])
    w.setFeed(mine())
    await mm($, '')
    const clear = nameFor(mine(), NOW, [ACME], was)
    expect(clear?.title).toBe(w.threads.get('local_a')?.title as string)
    expect(clear).toMatchObject({ title: '✓ Acme Roofing · clear 11 AM', clear: true })
    // it says when it cleared, so it is not said again an hour later; and a thread never named keeps its own name
    expect(nameFor(mine(), NOW + HOUR, [ACME], clear)).toBe(null)
    expect(nameFor(mine(), NOW, [ACME], null)).toBe(null)
  })
})

describe('(0.7.172) which client names a server thread', () => {
  test('one client each: the three of the test feed, as the app names them', () => {
    expect([ACME, BOLT, CEDAR].map(id => nameFor(feed(), NOW, [id])?.title)).toEqual([ACME_TITLE, BOLT_TITLE, CEDAR_TITLE])
  })

  test('two clients in one thread, one of them due: that one', () => {
    const f = mine({ tickets: { due_today: [ticket(NOW + 5 * HOUR)] } } as Partial<Feed>)
    expect(nameFor(f, NOW, [ACME, CEDAR])).toMatchObject({ title: '🔴 5h left · Acme Roofing · task', projectId: ACME })
  })

  // (2026-12-29) One server thread held two clients. A booked call named it for 24 hours, and the other's reply package, ready for the
  // person all that time, was in no name: they learned of it only by asking.
  test('⛔ two clients in one thread that both need the person: the one due first leads, and the other is named beside it', () => {
    const f = mine({
      projects: [{ project_id: ACME, name: NAME }, { project_id: CEDAR, name: 'Cedar Dental' }],
      tickets: { due_soon: [ticket(NOW + 20 * HOUR, { title: 'Upcoming booking: first meeting with Pat' })] },
      drafts: [draft({ project_id: CEDAR, project_name: 'Cedar Dental', covers_through: iso(NOW - 2 * HOUR) })],
    } as Partial<Feed>)
    const alone = [ACME, CEDAR].map(id => nameFor(f, NOW, [id])?.title ?? '')
    expect(alone[0]).toMatch(/until call · Acme Roofing · prep$/)
    expect(alone[1]).toMatch(/· Cedar Dental · /)
    const both = nameFor(f, NOW, [CEDAR, ACME])
    expect(both?.title).toContain('Acme Roofing')
    expect(both?.title).toContain('Cedar Dental')
    expect(both?.title).toBe((both?.projectId === ACME ? alone[0]?.replace('Acme Roofing', 'Acme Roofing + Cedar Dental') : alone[1]?.replace('Cedar Dental', 'Cedar Dental + Acme Roofing')) as string)
  })

  test('⛔ every client of the thread that needs the person is in its name, and one that does not is not', () => {
    const three = nameFor(feed(), NOW, [ACME, BOLT, CEDAR])?.title ?? ''
    const needs = [ACME, BOLT, CEDAR].filter(id => {
      const l = buildLists(read(feed())?.feed as Feed, NOW)
      return [...l.queue, ...l.teammate].some(it => it.projectId === id && pinsFor(it, NOW))
    })
    expect(needs.length).toBeGreaterThan(1)
    for (const [id, client] of [[ACME, 'Acme Roofing'], [BOLT, 'Bolt Staffing'], [CEDAR, 'Cedar Dental']] as const) expect([client, three.includes(client)]).toEqual([client, needs.includes(id)])
  })

  test('a name is never longer than a thread may take: what does not fit is counted', () => {
    const others = Array.from({ length: 12 }, (_, i) => `Client Number ${i} With A Long Name`)
    const t = withOthers('🔴 5h left · Acme Roofing · task', 'Acme Roofing', others)
    expect([...t].length).toBeLessThanOrEqual(SERVER_NAME_MAX)
    expect(t).toMatch(/^🔴 5h left · Acme Roofing \+ Client Number 0 With A Long Name \+ .* \+ \d+ more · task$/u)
  })

  test('no item, no project, Massmarket\'s own or a private project: the name it has is kept', () => {
    expect(nameFor(mine(), NOW, [ACME])).toBe(null)
    expect(nameFor(feed(), NOW, [])).toBe(null)
    expect(nameFor(feed(), NOW, [INTERNAL_OPS])).toBe(null)
    const priv = feed({ role: 'founder', projects: [{ project_id: CEDAR, name: 'Cedar Dental', why: ['pm_all'], owner_private: true }] } as Partial<Feed>)
    expect(nameFor(priv, NOW, [CEDAR])).toBe(null)
    // ⛔ nor for the other client of a thread that has a private one in it
    expect(nameFor(priv, NOW, [ACME, CEDAR])).toBe(null)
  })

  test('the clock is the feed\'s business clock: Friday 3 PM to Monday 3 PM is one day left, not three', () => {
    const fri = Date.parse('2026-10-16T19:00:00Z')
    const f = mine({ mail: [mail(1, fri, Date.parse('2026-10-19T19:00:00Z'))] } as Partial<Feed>)
    expect(nameFor(f, fri, [ACME])?.title).toMatch(/^🟡 (?:1d|24h) left · Acme Roofing · reply$/)
    // over the weekend it stands still
    const sat = nameFor(f, fri + 24 * HOUR, [ACME])?.title
    expect(nameFor(f, fri + 40 * HOUR, [ACME])?.title).toBe(sat as string)
  })
})

describe('(0.7.172) a read that is not a feed names nothing', () => {
  test('an error, a page, an empty answer: null, never "nobody needs you"', () => {
    for (const raw of [null, undefined, '', '<html>', [], {}, { error: 'down' }]) expect(readServerFeed(raw, NOW)).toBe(null)
  })

  test('the pace rows of the last read stand in for a read without them, for a business day', () => {
    const paced = { ...mine(), pace: [{ project_id: ACME, project_name: NAME, holder_email: ME, state: 'behind', need_per_day: 2.4, paid_per_day: 1.5, hours_left: 20, hours_short: 3, date: iso(NOW + 72 * HOUR), date_kind: 'ticket' }] } as unknown as Feed
    const first = read(paced)
    expect(first?.memory.pace?.at).toBe(NOW)
    const next = read(mine(), NOW + 5 * MIN, first?.memory)
    expect(next?.feed.pace).toEqual(paced.pace as never)
    expect(read(mine(), NOW + 4 * PACE_KEPT_MS, first?.memory)?.feed.pace).toBe(undefined)
  })

  test('asks the feed for as many hours of mail as the computer\'s bridge does', () => {
    expect(serverFeedPath(NOW)).toMatch(/^\/closeout\?mail_hours=\d+$/)
  })
})

// ---------------------------------------------------------------- giving it

const FILE = `/home/someone/${SERVER_NAMES_DIR}/${SELF_CLI}`
let rowNo = 0
const commandRow = (text: string) => ({ message: { type: 'user', role: 'user', content: [{ type: 'text', text }] }, door: 'command', origin: { kind: 'plugin', plugin: 'mm-bridge' }, uuid: `row-${rowNo++}` }) as never
/** A thread on a server: a terminal session, its name file, and what /rename was asked. */
function serverThread(engine: Engine, on: On, name: string | null, over: WorldOptions = {}) {
  const files: Record<string, string> = name === null ? {} : { [FILE]: name }
  const renames: string[] = []
  const fail = { rename: false }
  // (first, so these answer before the pretend disk of `world` does)
  for (const path of [FILE, `${FILE}.given`]) on('fs.read', { path }, () => (files[path] === undefined ? { deny: 'ENOENT' } : { value: files[path] }) as never)
  on('fs.write', { path: `${FILE}.given` }, (_$, e) => {
    files[`${FILE}.given`] = String((e as { text: string }).text)
    return { value: undefined } as never
  })
  // as Claude Code runs it: the answer has no text, and the row in the chat is what says it was done
  on('command.run', { command: 'rename' }, async (_$, e) => {
    renames.push(String(e.args))
    if (!fail.rename) await engine.session.append(commandRow(`<local-command-stdout>Session renamed to: ${String(e.args)}</local-command-stdout>`))
    return {} as never
  })
  const w = world(on, { terminal: true, ...over })
  return { ...w, files, renames, fail }
}
const open = ($: Engine) => $.session.start({ cwd: '/home/someone', surface: 'terminal', isInteractive: true } as never)

describe('(0.7.172) the thread is given its name', () => {
  test('its file\'s name, once; and the next one when the clock moves', LONG, async ($, on) => {
    const w = serverThread($, on, `${CEDAR_TITLE}\n`)
    await open($)
    await w.clock.advance(6_000)
    expect(w.renames).toEqual([CEDAR_TITLE])
    expect(w.files[`${FILE}.given`]).toBe(`${CEDAR_TITLE}\n`)
    for (let i = 0; i < 5; i++) await w.clock.advance(60_000)
    expect(w.renames.length).toBe(1)
    w.files[FILE] = '🔴 4h left · Cedar Dental · task\n'
    await w.clock.advance(60_000)
    expect(w.renames).toEqual([CEDAR_TITLE, '🔴 4h left · Cedar Dental · task'])
  })

  test('never while it is at work: given at the first minute it is idle', LONG, async ($, on) => {
    const w = serverThread($, on, CEDAR_TITLE)
    await open($)
    await $.turn.start({ turnId: 't1', text: 'go on' } as never)
    // a helper's turn ending is not this thread's
    await $.turn.complete({ answer: '', durationMs: 1, isAborted: false, turnId: 't2', agentId: 'helper-1', reason: 'answer' } as never)
    for (let i = 0; i < 4; i++) await w.clock.advance(60_000)
    expect(w.renames).toEqual([])
    await $.turn.complete({ answer: '', durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer' } as never)
    await w.clock.advance(60_000)
    expect(w.renames).toEqual([CEDAR_TITLE])
  })

  test('a rename that did not take is tried again the next minute, three times at most, and the next name is tried afresh', LONG, async ($, on) => {
    const w = serverThread($, on, CEDAR_TITLE)
    w.fail.rename = true
    await open($)
    await w.clock.advance(10_000)
    expect(w.files[`${FILE}.given`]).toBe(undefined)
    w.fail.rename = false
    await w.clock.advance(60_000)
    expect(w.renames).toEqual([CEDAR_TITLE, CEDAR_TITLE])
    expect(w.files[`${FILE}.given`]).toBe(`${CEDAR_TITLE}\n`)
    w.fail.rename = true
    w.files[FILE] = '🔴 4h left · Cedar Dental · task'
    for (let i = 0; i < 8; i++) await w.clock.advance(60_000)
    expect(w.renames.slice(2)).toEqual(Array(SERVER_NAME_TRIES).fill('🔴 4h left · Cedar Dental · task'))
    w.fail.rename = false
    w.files[FILE] = '🔴 3h left · Cedar Dental · task'
    await w.clock.advance(62_000)
    expect(w.renames.length).toBe(3 + SERVER_NAME_TRIES)
    expect(w.files[`${FILE}.given`]).toBe('🔴 3h left · Cedar Dental · task\n')
  })

  test('⛔ no file: nothing is done, on any computer', LONG, async ($, on) => {
    const w = serverThread($, on, null)
    await open($)
    for (let i = 0; i < 5; i++) await w.clock.advance(60_000)
    expect(w.renames).toEqual([])
    expect(Object.keys(w.files)).toEqual([])
  })

  test('⛔ in the desktop app the app\'s own names stand: the file is not even read', LONG, async ($, on) => {
    const w = serverThread($, on, CEDAR_TITLE, { terminal: false })
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: true } as never)
    for (let i = 0; i < 3; i++) await w.clock.advance(60_000)
    expect(w.renames).toEqual([])
  })

  test('a file that is not a name (many lines, too long, empty) is no name', () => {
    expect(nameIn(`${CEDAR_TITLE}\n`)).toBe(CEDAR_TITLE)
    for (const bad of ['', '  \n', 'two\nlines', 'a\u0007b', 'x'.repeat(201), null, 7]) expect(nameIn(bad)).toBe(null)
  })
})

describe('(0.7.172) the chat keeps no row for a clock that moved', () => {
  const row = (title: string) => `<local-command-stdout>Session renamed to: ${title}</local-command-stdout>`
  test('the row of the bridge\'s own rename is emptied; the person\'s own rename and every other row are as they were', LONG, async ($, on) => {
    const w = serverThread($, on, CEDAR_TITLE)
    const kept = async (text: string): Promise<string> => {
      const before = w.appended.length
      await $.session.append(commandRow(text))
      return w.appended.slice(before).map(m => (JSON.parse(m) as { content: Array<{ text: string }> }).content[0]?.text ?? '').join('|')
    }
    // before any rename of the bridge's, every row stands
    expect(await kept(row(CEDAR_TITLE))).toBe(row(CEDAR_TITLE))
    await open($)
    await w.clock.advance(6_000)
    expect(w.renames).toEqual([CEDAR_TITLE])
    expect(await kept(row(CEDAR_TITLE))).toBe('<local-command-stdout></local-command-stdout>')
    for (const other of [row('My own name'), 'hello', `${row(CEDAR_TITLE)} and more`, '<local-command-stdout>Set model to Opus</local-command-stdout>']) expect(await kept(other)).toBe(other)
  })
})
