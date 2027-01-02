import { expect, mock, test } from 'claude-code/testing'

const PERSON = { origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 120 } } as const

// Only the person's messages have a box, rounded with a thin edge (Rob, 2026-11-25; rounded 2026-11-27): Claude's words and tool rows have none. The box is the
// page's own color (match, the default) or the reverse (flip), chosen with /look boxes.

type Look = {
  colors?: { inputs?: Record<'light' | 'dark', Record<string, string>> }
  style?: Record<string, Record<string, unknown> | undefined>
}

const BOX = {
  radius: 10,
  paddingX: 16,
  paddingY: 12,
  shadow: 'none',
  borderColor: 'border',
  borderWidth: 1,
  backgroundColor: 'bg-user-message',
  color: 'text-user-message',
}

test("your box is the page's color by default, the reverse with /look boxes flip, and Claude's words have none", async ($, on) => {
  mock.clock(on, { now: new Date(2026, 10, 25, 12, 0).getTime() })
  mock.store(on)
  const looks: Look[] = []

  on('command.register', () => ({ value: { command: 'look' } }))
  on('session.usage', () => ({ value: { startedAt: 0, rateLimits: [], context: { tokens: 10_000, window: 1_000_000, percent: 1 } } }))
  on('theme.set', (_, e) => {
    looks.push(e as Look)

    return { value: { isDrawn: true, requestId: 'r' } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const match = looks.at(-1)!
  const light = match.colors!.inputs!.light
  const dark = match.colors!.inputs!.dark

  expect(light['bg-user-message']).toBe('#f7f5ef')
  expect(light['text-user-message']).toBe('#0a0a0a')
  expect(dark['bg-user-message']).toBe('#000000')
  expect(dark['text-user-message']).toBe('#f2efe8')
  // Claude's words: no message colors and no box rule, in either mode.
  for (const mode of [light, dark]) {
    expect(mode['bg-assistant-message']).toBeUndefined()
    expect(mode['text-assistant-message']).toBeUndefined()
  }
  expect(match.style!.AssistantMessage).toBeUndefined()
  expect(match.style!.ToolUse).toBeUndefined()
  // Your box: rounded like the app's own, solid, with a hairline so paper on cream and black on black still read as a
  // box, and its fill named so the app can judge the words' contrast over the mesh (Rob, 2026-11-27).
  expect(match.style!.UserMessage).toEqual(BOX)

  const flipped = await $.command.run({ command: 'look', args: 'boxes flip', ...PERSON })
  const flip = looks.at(-1)!

  expect(flip.colors!.inputs!.light['bg-user-message']).toBe('#0a0a0a')
  expect(flip.colors!.inputs!.light['text-user-message']).toBe('#f2efe8')
  expect(flip.colors!.inputs!.dark['bg-user-message']).toBe('#f2efe8')
  expect(flip.colors!.inputs!.dark['text-user-message']).toBe('#0a0a0a')
  expect(flip.style!.UserMessage).toEqual(BOX)
  expect(flip.style!.AssistantMessage).toBeUndefined()
  expect(JSON.stringify(flipped)).toContain('black by day and cream at night')

  // Kept on this computer: a new session draws the flip.
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(looks.at(-1)!.colors!.inputs!.light['bg-user-message']).toBe('#0a0a0a')

  await $.command.run({ command: 'look', args: 'boxes match', ...PERSON })
  expect(looks.at(-1)!.colors!.inputs!.light['bg-user-message']).toBe('#f7f5ef')

  // A word it doesn't know changes nothing and says how the look stands.
  const said = JSON.stringify(await $.command.run({ command: 'look', args: 'boxes purple', ...PERSON }))
  expect(said).toContain("paper by day and black at night")
  expect(looks.at(-1)!.colors!.inputs!.light['bg-user-message']).toBe('#f7f5ef')
})

// Rob, 2026-12-31: half of the X that cancels a waiting message was cut off. The app hangs that X, and the icons with it, outside the
// bubble's edge, and clips the bubble 16 points past that edge as soon as any style rule names a font (Claude app 20.9373).
test('no style rule names a font, so the icons beside a waiting message are never cut', async ($, on) => {
  mock.clock(on, { now: new Date(2026, 11, 31, 12, 0).getTime() })
  mock.store(on)
  const looks: Look[] = []

  on('command.register', () => ({ value: { command: 'look' } }))
  on('session.usage', () => ({ value: { startedAt: 0, rateLimits: [], context: { tokens: 10_000, window: 1_000_000, percent: 1 } } }))
  on('theme.set', (_, e) => {
    looks.push(e as Look)

    return { value: { isDrawn: true, requestId: 'r' } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  for (const args of ['boxes flip', 'dark', 'light', 'boxes match', 'app']) await $.command.run({ command: 'look', args, ...PERSON })

  const styled = looks.filter(look => look.style)
  expect(styled.length).toBeGreaterThan(0)
  for (const look of styled) expect(JSON.stringify(look.style)).not.toContain('fontFamily')
})
