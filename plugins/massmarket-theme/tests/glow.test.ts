import { expect, mock, test } from 'claude-code/testing'

import { glowFor, lineFor, savingFor } from '../hooks/register.tsx'

// The glow is strongest right before the thread is compacted or a fresh one is offered (Rob, 2026-12-22), and a large
// thread whose cache has lapsed lifts it too (Rob, 2026-11-25), but never to full.

const round = (n: number): number => Math.round(n * 100) / 100

test('what a fresh thread would save, by size and cache', () => {
  expect(savingFor(150_000, false)).toBe(0)
  expect(savingFor(300_000, false)).toBeLessThan(0.05)
  // Cold: the next message writes the whole thread again, so a fresh one saves 1 - 150K / tokens.
  expect(Math.round(savingFor(300_000, true) * 1000)).toBe(500)
  expect(Math.round(savingFor(300_000, true, '5m') * 1000)).toBe(500)
})

test('the line is where the app compacts, or where a fresh thread is offered if that comes first', () => {
  expect(lineFor({})).toBe(267_000)
  expect(lineFor({ window: 300_000 })).toBe(267_000)
  expect(lineFor({ window: 400_000 })).toBe(356_000)
  // What the app says wins over the variable.
  expect(lineFor({ compactAt: 280_000, window: 400_000 })).toBe(280_000)
  expect(lineFor({ compactAt: 267_000, threadLine: 240_000 })).toBe(240_000)
  expect(lineFor({ compactAt: 267_000, threadLine: 500_000 })).toBe(267_000)
  // An unusable number is as good as none.
  expect(lineFor({ compactAt: 0, window: Number.NaN, threadLine: -1 })).toBe(267_000)
})

test('the glow runs from nothing at a fresh thread to full at the line', () => {
  const at = (tokens: number): number => round(glowFor({ tokens }))

  expect(at(10_000)).toBe(0)
  expect(at(150_000)).toBe(0)
  expect(at(200_000)).toBe(0.17)
  expect(at(240_000)).toBe(0.5)
  expect(at(260_000)).toBe(0.84)
  expect(at(267_000)).toBe(1)
  expect(at(900_000)).toBe(1)
})

test('a 400K window moves the line, and the glow with it', () => {
  const at = (tokens: number): number => round(glowFor({ tokens, window: 400_000 }))

  expect(at(150_000)).toBe(0)
  expect(at(200_000)).toBe(0.09)
  expect(at(240_000)).toBe(0.18)
  expect(at(260_000)).toBe(0.24)
  expect(at(267_000)).toBe(0.27)
  expect(at(356_000)).toBe(1)
})

test('it rises all the way with no steps, and most in the last 15%', () => {
  let last = 0

  for (let tokens = 150_000; tokens <= 267_000; tokens += 1000) {
    const now = glowFor({ tokens })
    expect(now >= last).toBe(true)
    expect(now - last).toBeLessThan(0.03)
    last = now
  }
  const from = 267_000 - 0.15 * 117_000
  expect(1 - glowFor({ tokens: from })).toBeGreaterThan(0.33)
})

test('a line near or under a fresh thread still gives a rise', () => {
  for (const threadLine of [100_000, 150_000, 160_000]) {
    expect(glowFor({ tokens: threadLine * 0.7, threadLine })).toBe(0)
    expect(glowFor({ tokens: threadLine * 0.95, threadLine })).toBeGreaterThan(0.3)
    expect(glowFor({ tokens: threadLine, threadLine })).toBe(1)
  }
})

test('a cold thread lifts the glow, to 0.7 at most', () => {
  expect(glowFor({ tokens: 150_000, isCold: true })).toBe(0)
  expect(round(glowFor({ tokens: 200_000, isCold: true }))).toBe(0.35)
  expect(round(glowFor({ tokens: 240_000, isCold: true }))).toBe(0.53)
  // A thread of any size, cold and short of its line, never reads as full.
  for (const tokens of [300_000, 500_000, 890_000]) {
    expect(round(glowFor({ tokens, isCold: true, window: 2_000_000 }))).toBe(0.7)
  }
  // Past 0.7 on size alone, cold changes nothing.
  expect(glowFor({ tokens: 260_000, isCold: true })).toBe(glowFor({ tokens: 260_000 }))
})

const NOON = new Date(2026, 10, 25, 12, 0).getTime()
const USAGE = { input_tokens: 10, output_tokens: 10, cache_read_input_tokens: 1000, cache_creation_input_tokens: 500, ephemeral_5m_input_tokens: 0, ephemeral_1h_input_tokens: 500, model: 'claude-opus-5-5' }
const TURN = { answer: 'ok', durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer', usage: USAGE } as const
const PERSON = { origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 120 } } as const
const BACKDROP = { plugin: 'massmarket-theme', component: 'Backdrop', requestId: 'backdrop', surface: 'desktop', props: { scene: 'hero-mesh', plugin: 'massmarket-theme', glass: false } } as const

test('the backdrop follows the thread: its size, the line the app gives, a lapsed cache, and /look glow off', async ($, on) => {
  const clock = mock.clock(on, { now: NOON })
  mock.store(on)
  mock.env(on, {})
  let tokens = 200_000
  let sets = 0

  on('command.register', () => ({ value: { command: 'look' } }))
  on('session.id', () => ({ value: 's1' }))
  on('session.usage', () => ({ value: { startedAt: 0, rateLimits: [], context: { tokens, window: 1_000_000, breakdown: { autoCompactThreshold: 280_000 } } } }) as never)
  on('theme.set', () => {
    sets += 1

    return { value: { isDrawn: true, requestId: 'r' } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', () => ({ text: '' }))

  const full = async (): Promise<number> => {
    const ui = await $.ui.mount(BACKDROP)
    const shader = await ui.find({ type: 'Shader' })
    await ui.unmount()

    return round((shader?.props as { values: { full: number } }).values.full)
  }

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.turn.start({ text: 'go', turnId: 't1' })
  expect(await full()).toBe(round(glowFor({ tokens: 200_000, compactAt: 280_000 })))

  tokens = 260_000
  await $.turn.complete(TURN)
  const warm = round(glowFor({ tokens: 260_000, compactAt: 280_000 }))
  expect(await full()).toBe(warm)

  // An hour and a minute later the cache has lapsed.
  await clock.advance(61 * 60_000)
  expect(await full()).toBe(round(glowFor({ tokens: 260_000, compactAt: 280_000, isCold: true })))
  const said = JSON.stringify(await $.command.run({ command: 'look', args: '', ...PERSON }))
  expect(said).toContain('full at 280K tokens')
  expect(said).toContain('Its cache has lapsed (last reply 61 minutes ago, kept for an hour)')

  // The scene has traded places once by now, which takes a new theme.
  expect(sets).toBe(2)

  // Working in it again warms the cache: back to the size alone.
  await $.turn.start({ text: 'more', turnId: 't2' })
  expect(await full()).toBe(warm)

  tokens = 280_000
  await $.turn.complete(TURN)
  expect(await full()).toBe(1)
  // The glow moves with no new theme, which would make the app paint everything again.
  expect(sets).toBe(2)

  // /look preview shows a full thread for 20 seconds, then goes back to this one's own strength.
  tokens = 200_000
  await $.turn.complete(TURN)
  const own = await full()
  expect(own).toBeLessThan(1)
  await $.command.run({ command: 'look', args: 'preview', ...PERSON })
  expect(await full()).toBe(1)
  await clock.advance(21_000)
  expect(await full()).toBe(own)

  const off = await $.command.run({ command: 'look', args: 'glow off', ...PERSON })
  expect(await full()).toBe(0)
  expect(JSON.stringify(off)).toContain('Thread glow: off.')
})

test('a thread reopened after a restart remembers how long it sat; MM_THREAD_LINE brings the line in', async ($, on) => {
  mock.clock(on, { now: NOON })
  mock.store(on, { 'massmarket-theme.threads': { s1: { at: NOON - 3 * 3_600_000, life: '1h', tokens: 220_000 } } })
  mock.env(on, { CLAUDE_CODE_AUTO_COMPACT_WINDOW: '300000', MM_THREAD_LINE: '250000' })

  on('command.register', () => ({ value: { command: 'look' } }))
  on('session.id', () => ({ value: 's1' }))
  // Reopened: no live reading until its first reply, so the noted 220K counts.
  on('session.usage', () => ({ value: { startedAt: 0, rateLimits: [], context: { window: 1_000_000 } } }))
  on('theme.set', () => ({ value: { isDrawn: true, requestId: 'r' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const said = JSON.stringify(await $.command.run({ command: 'look', args: '', ...PERSON }))
  expect(said).toContain('last reply 3 hours ago')
  expect(said).toContain('full at 250K tokens')
  expect(said).toContain(`at ${Math.round(glowFor({ tokens: 220_000, threadLine: 250_000, isCold: true }) * 100)}% now`)
})

test("a thread's own line, where a fresh one is offered, brings the line in; no file or a broken one leaves compaction", async ($, on) => {
  const clock = mock.clock(on, { now: NOON })
  mock.store(on)
  mock.env(on, { HOME: '/home/me' })
  const PATH = '/home/me/.claude/mm-hooks/thread-line/s1'
  const files = new Map<string, string>()
  const asked: string[] = []

  on('fs.read', (_, e) => {
    asked.push(e.path)
    const text = files.get(e.path)
    if (text === undefined) {
      throw new Error('ENOENT')
    }

    return { value: text } as never
  })
  on('command.register', () => ({ value: { command: 'look' } }))
  on('session.id', () => ({ value: 's1' }))
  on('session.usage', () => ({ value: { startedAt: 0, rateLimits: [], context: { tokens: 208_000, window: 1_000_000, breakdown: { autoCompactThreshold: 267_000 } } } }) as never)
  on('theme.set', () => ({ value: { isDrawn: true, requestId: 'r' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  const said = async (): Promise<string> => JSON.stringify(await $.command.run({ command: 'look', args: '', ...PERSON }))
  const plain = Math.round(glowFor({ tokens: 208_000, compactAt: 267_000 }) * 100)
  expect(await said()).toContain(`at ${plain}% now and full at 267K tokens`)
  expect(asked[0]).toBe(PATH)

  // Written after the turn has ended, it is picked up within the minute, with nobody doing anything.
  files.set(PATH, '207977\n')
  await clock.advance(60_000)
  const ui = await $.ui.mount(BACKDROP)
  const shader = await ui.find({ type: 'Shader' })
  await ui.unmount()
  expect((shader?.props as { values: { full: number } }).values.full).toBe(1)
  expect(await said()).toContain('at 100% now and full at 208K tokens')

  for (const broken of ['', 'soon', '-5', '0']) {
    files.set(PATH, broken)
    expect(await said()).toContain('full at 267K tokens')
  }
  files.delete(PATH)
  expect(await said()).toContain('full at 267K tokens')
})
