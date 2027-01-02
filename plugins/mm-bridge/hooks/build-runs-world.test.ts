// (0.7.130) The dry demo: the bridge against a pretend desktop app, feed and store, with a simulated automatic build run on
// Acme's job. The run itself is on mm-hel1 and reaches the bridge only through OW's feed (`tickets.build_runs`), so the run is
// simulated here as the feed rows it would make OW send, step by step.
//
// Done when (the brief, 2026-12-14): "a simulated run that needs a login pins the thread at once, and a simulated 429 retries,
// then pins with what it tried". And: "Unpin the moment the person's step is done (the login lands and the run resumes), and say
// so in the thread." Every client and run below is made up.

import type { On } from 'claude-code'
import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import type { Engine } from 'claude-code/testing'
import type { Feed } from './queue'
import type { WorldOptions } from './register-world.test-helper'
import { ACME, LONG, ME, NOW, SELF, ago, bandLines, feed, minutesOn, starts, tickOnce, tool, world } from './register-world.test-helper'

const MIN = 60_000
const iso = (t: number) => new Date(t).toISOString()
const TICKET = '7a000000-0000-4000-8000-000000000001'
const LOGIN = "Sign in to Acme Roofing's HighLevel as agent@ in the server's Chrome profile (sub-account Acme Main)."
const OTP = 'Send the 2FA code HighLevel texted to Pat at Acme Roofing.'

/** OW's feed with nothing for Acme but the build run's rows. */
const runFeed = (runs: unknown[]): Feed => feed({ drafts: [], mail: [], tickets: { build_runs: runs }, projects: [{ project_id: ACME, name: 'Acme Roofing — Pat' }] } as Partial<Feed>)
/** The run's row, as OW sends it to the job's holder (this member). */
const runRow = (b: Record<string, unknown>) => ({ ticket_id: TICKET, project_id: ACME, project_name: 'Acme Roofing — Pat', title: 'Build Phase 1 workflows', assignee_email: ME, build_run: { v: 1, run_id: 'run-demo', ...b } })
type W = ReturnType<typeof world>
const acmeWorld = (on: On, f: Feed, over: WorldOptions = {}) => world(on, { feed: f, bridgePins: () => ({ status: 200, body: { ok: true } }), ...over, store: { 'mm.links': { [ACME]: SELF }, ...(over.store ?? {}) } })
const pinnedHere = (w: W) => w.threads.get(SELF)?.pinned === true
const titleHere = (w: W) => w.threads.get(SELF)?.title
const noticesHere = (w: W) => w.notices.map(n => String((JSON.parse(n) as { content: Array<{ text: string }> }).content[0]?.text ?? ''))
const whyLine = async ($: Engine) => (await bandLines($)).lines.find(l => /^(?:Pinned|No pin needed|Not pinned)/.test(l))
/** The next sync (every 5 minutes) and a tick of this thread after it. */
const nextSync = async (w: W) => minutesOn(w, 6)

describe('0.7.130 dry demo: a build run that needs a login', () => {
  const login = (found: number, done?: number) => ({ key: 'hl-login:acme', kind: 'login', what: LOGIN, found_at: iso(found), ...(done !== undefined ? { done_at: iso(done) } : {}) })
  const otp = (found: number, done?: number) => ({ key: 'hl-otp:acme', kind: 'otp', what: OTP, found_at: iso(found), ...(done !== undefined ? { done_at: iso(done) } : {}) })

  test('pins the thread at once (🚧, its timer, the stacked list), grows with a second ask, and unpins the moment the run sees the steps done, saying so in the thread', LONG, async ($, on) => {
    // 1. the run, still working on the rest, found 70 minutes ago that it has no login on Acme's HighLevel
    const found = NOW - 70 * MIN
    const w = acmeWorld(on, runFeed([runRow({ state: 'running', updated_at: iso(found), asks: [login(found)] })]))
    await tickOnce($, w)
    expect(pinnedHere(w)).toBe(true)
    expect(titleHere(w)).toBe('🚧 1h waiting · Acme Roofing · build blocked · needs a login')
    expect(await whyLine($)).toBe(`Pinned for you: the build run for Acme Roofing has waited 1 hour on one thing only a person can do, and keeps working on the rest meanwhile. (1) ${LOGIN} It unpins once the run sees it done. Still open at the start of the next workday, it is raised again.`)
    // the pin report tells OW the thread waits on the person, on our own clock (never red)
    const item = (w.pinPosts.at(-1)?.body as { items: Array<Record<string, unknown>> }).items.find(i => i.project_id === ACME)
    expect(item).toMatchObject({ kind: 'waiting', tone: 'yellow', pinned: true, clock: 'internal' })

    // 2. the run finds a 2FA step too: one pin, both asks, the timer still from the first
    w.setFeed(runFeed([runRow({ state: 'needs_person', updated_at: iso(NOW), asks: [login(found), otp(NOW)] })]))
    await nextSync(w)
    expect(pinnedHere(w)).toBe(true)
    expect(titleHere(w)).toBe('🚧 1h waiting · Acme Roofing · build blocked · 2 asks')
    expect(await whyLine($)).toContain(`(1) ${LOGIN} (2) ${OTP} It unpins once the run sees them done.`)
    expect(noticesHere(w).some(t => t.startsWith('Unpinned'))).toBe(false)

    // 3. the teammate signs in and sends the code; the run sees both land and goes on
    const back = NOW + 7 * MIN
    w.setFeed(runFeed([runRow({ state: 'resumed', updated_at: iso(back), asks: [login(found, back), otp(NOW, back)] })]))
    await nextSync(w)
    expect(pinnedHere(w)).toBe(false)
    await minutesOn(w, 1)
    expect(titleHere(w)).toBe('🔨 Acme Roofing · building')
    expect(await whyLine($)).toBe('Not pinned: the build run for Acme Roofing is working. It pins this thread only when it needs you.')
    const told = noticesHere(w).filter(t => t.startsWith('Unpinned'))
    expect(told.length).toBe(1)
    expect(told[0]?.startsWith(`Unpinned: the build run for Acme Roofing has what it needed (${LOGIN}; ${OTP}) and is working again (`)).toBe(true)
    // said once, not every sync
    await nextSync(w)
    expect(noticesHere(w).filter(t => t.startsWith('Unpinned')).length).toBe(1)
  })

  // ⛔ (0.7.155; Rob, 2026-12-22, of a build run that needs the teammate: "Maybe if something needs them, it's better if a new thread is
  // spawned in their app that can help with login or asking them the question") the run stays on the server; its ask opens the client's thread here
  test('with no thread for the client here, the one it needs is started, and is pinned once it links', LONG, async ($, on) => {
    const w = world(on, {
      feed: runFeed([runRow({ state: 'needs_person', updated_at: iso(NOW), asks: [login(NOW - 10 * MIN)] })]), tools: 'start', startMissing: true, bridgePins: () => ({ status: 200, body: { ok: true } }),
      machineId: 'aaaaaaaaaaa1', setupReport: () => ({ status: 200, body: { ok: true, scope: ME, machines: [{ member_email: ME, machine_id: 'aaaaaaaaaaa1', platform: 'darwin', received_at: ago(1) }] } }),
      store: { 'mm.folder': { dir: '/work' } },
    })
    await tickOnce($, w)
    await minutesOn(w, 2)
    expect(starts(w).length).toBe(1)
    expect(String(starts(w)[0]?.args.prompt)).toContain(`[mm-link ${ACME}]`)
    // and it opens with what the run waits for, not with "1 committed task" alone
    expect(String(starts(w)[0]?.args.prompt)).toContain(`The build run for this client works on the server and waits on me for one thing: (1) ${LOGIN} That is what this thread is for`)
    const sid = [...w.threads.keys()].find(k => k.startsWith('local_started')) as string
    expect(sid).toBeDefined()
  })

  test('the delivery packet pins the thread for its holder (📦) until it is sent, and the thread is told when it goes', LONG, async ($, on) => {
    const w = acmeWorld(on, runFeed([runRow({ state: 'delivered', updated_at: iso(NOW - 2 * 60 * MIN), delivery: { url: 'https://ow.example.com/delivery/run-demo', videos: 2, unfixed: [] } })]))
    await tickOnce($, w)
    expect(pinnedHere(w)).toBe(true)
    expect(titleHere(w)).toBe('📦 2h waiting · Acme Roofing · delivery ready')
    expect(await whyLine($)).toBe('Pinned for you: the build run for Acme Roofing finished 2 hours ago, and its delivery packet (https://ow.example.com/delivery/run-demo) is yours: read it, watch its 2 test videos, then send it. It unpins once the packet is sent.')
    // sent: the run leaves the feed, the pin comes off, and the thread is told
    w.setFeed(runFeed([]))
    await nextSync(w)
    expect(pinnedHere(w)).toBe(false)
    // the thread's own next tick (each minute) shows the line
    await minutesOn(w, 1)
    expect(noticesHere(w).some(t => /^Unpinned: the delivery packet for Acme Roofing went out/.test(t))).toBe(true)
  })
})

describe('0.7.130 dry demo: a build run hit by a 429', () => {
  const tried = (n: number) => ['POST /workflows: 429 (Retry-After 60)', 'POST /workflows: 429, 5 min later', 'POST /workflows: 429, 15 min later', 'POST /workflows: 429, 60 min later'].slice(0, n)
  const retry = (attempt: number, nextAt: number, n: number) => ({ state: 'retrying', updated_at: iso(NOW), retry: { class: 'rate_limit', attempt, first_at: iso(NOW - MIN), next_at: iso(nextAt), failed: 'HighLevel answered 429 on POST /workflows', tried: tried(n) } })

  test('retries without a pin (🔨 retrying), then pins with what it tried once the retries run out', LONG, async ($, on) => {
    const w = acmeWorld(on, runFeed([runRow(retry(1, NOW + 5 * MIN, 1))]))
    await tickOnce($, w)
    expect(pinnedHere(w)).toBe(false)
    expect(titleHere(w)).toBe('🔨 Acme Roofing · building · retrying rate limit')
    expect(await whyLine($)).toBe('Not pinned: the build run for Acme Roofing is retrying a rate limit (retry 1 of 3). It pins this thread only if the retries run out or it needs you.')
    // retries 2 and 3: still quiet
    w.setFeed(runFeed([runRow(retry(2, NOW + 20 * MIN, 2))]))
    await nextSync(w)
    expect(pinnedHere(w)).toBe(false)
    w.setFeed(runFeed([runRow(retry(3, NOW + 80 * MIN, 3))]))
    await nextSync(w)
    expect(pinnedHere(w)).toBe(false)
    // the last retry fails too: the run gives up, and the thread is pinned with what failed and what was tried
    w.setFeed(runFeed([runRow({ state: 'gave_up', updated_at: iso(NOW + 12 * MIN), retry: { class: 'rate_limit', attempt: 3, first_at: iso(NOW - MIN), failed: 'HighLevel answered 429 on POST /workflows', tried: tried(4) } })]))
    await nextSync(w)
    expect(pinnedHere(w)).toBe(true)
    expect(titleHere(w)).toBe('🚧 waiting · Acme Roofing · build blocked · rate limit, 4 tries')
    const why = await whyLine($)
    expect(why).toContain('What failed: HighLevel answered 429 on POST /workflows.')
    expect(why).toContain(`Tried: (1) ${tried(4)[0]} (2) ${tried(4)[1]} (3) ${tried(4)[2]} (4) ${tried(4)[3]}`)
  })

  test('a run that goes quiet past its next attempt is pinned by the bridge itself, 20 minutes after it', LONG, async ($, on) => {
    const w = acmeWorld(on, runFeed([runRow(retry(1, NOW + 5 * MIN, 1))]))
    await tickOnce($, w)
    expect(pinnedHere(w)).toBe(false)
    // the run dies: the feed keeps its last word, and nothing more comes
    await minutesOn(w, 20)
    expect(pinnedHere(w)).toBe(false)
    await minutesOn(w, 11)
    expect(pinnedHere(w)).toBe(true)
    expect(titleHere(w)).toBe('🚧 waiting · Acme Roofing · build blocked · run went quiet')
  })
})

describe('0.7.130: the morning raise is a setting on this computer', () => {
  test('/mm build-raise says the time, changes it, and refuses what it cannot read', LONG, async ($, on) => {
    const w = acmeWorld(on, runFeed([]))
    await tickOnce($, w)
    expect(await tool($, 'build-raise')).toBe('A build run still open is raised again at 9:00 AM America/New_York on each business day. Type /mm build-raise <time> [time zone] to change it, for example /mm build-raise 9:00 America/Chicago.')
    expect(await tool($, 'build-raise 8:30 America/Chicago')).toBe('Build runs still open are raised again at 8:30 AM America/Chicago on each business day, on this computer.')
    expect(w.stored['mm.buildraise']).toEqual({ hour: 8, minute: 30, tz: 'America/Chicago' })
    expect(await tool($, 'build-raise sometime')).toContain('Not changed')
    expect(await tool($, 'help build')).toContain('rate_limit (HTTP 429 or a vendor rate-limit answer): 3 more tries spaced 5, 15, 60 min, 110 min at most, then pinned')
  })
})
