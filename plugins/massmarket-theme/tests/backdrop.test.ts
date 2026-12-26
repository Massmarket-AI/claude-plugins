import { expect, mock, test } from 'claude-code/testing'

import { SWATCHES, sceneFor } from '../hooks/register.tsx'

type Values = { full: number; awake: number; keys: number; sends: number }
type Kit = Parameters<Extract<Parameters<typeof test>[1], (...args: never[]) => unknown>>

const BACKDROP = { plugin: 'massmarket-theme', component: 'Backdrop', requestId: 'backdrop', props: { scene: 'hero-mesh', plugin: 'massmarket-theme', glass: false } } as const
const SECRET = 'a private draft'

/** What the moving scene is told now. */
async function told($: Kit[0]): Promise<Values> {
  const ui = await $.ui.mount({ ...BACKDROP, surface: 'desktop' })
  const shader = await ui.find({ type: 'Shader' })
  await ui.unmount()

  return (shader?.props as { values: Values }).values
}

// The box's own events are the app's to raise, so the types give a mod no call for them; the test kit does.
type Box = { prompt: Record<'edit' | 'change', (e: unknown) => Promise<{ text: string }>> }
const box = ($: Kit[0]): Box['prompt'] => ($ as unknown as Box).prompt
const edit = ($: Kit[0]) => box($).edit({ origin: { kind: 'composer' }, text: SECRET, cursor: 3, start: 3, end: 3, inputText: 'x' })
const submit = ($: Kit[0], kind: string, more = {}) => $.prompt.submit({ text: SECRET, wait: false, origin: { kind }, ...more } as never)

function engine(on: Kit[1]): void {
  on('prompt.edit', (_, e) => ({ text: e.text + e.inputText, cursor: 4 }))
  on('prompt.submit', (_, e) => ({ text: e.text }))
  on('prompt.change', (_, e) => ({ text: e.text }))
}

test('typing wakes the box and every key beats; a held key runs together; a send counts once and puts it to rest', async ($, on) => {
  const clock = mock.clock(on, { now: 1_000_000 })
  const written: string[] = []
  on('store.set', (_, e) => {
    written.push(JSON.stringify(e))

    return { value: {} } as never
  })
  on('ui.log', (_, e) => {
    written.push(JSON.stringify(e))

    return { value: undefined } as never
  })
  engine(on)
  const start = await told($)
  expect(start.awake).toBe(0)

  // The edit itself passes through as it was.
  expect((await edit($)).text).toBe(`${SECRET}x`)
  expect(await told($)).toEqual({ ...start, awake: 1, keys: start.keys + 1 })

  // Ten keys a second for three seconds.
  for (let i = 0; i < 30; i++) {
    await clock.advance(100)
    await edit($)
  }
  const typed = (await told($)).keys - start.keys - 1
  expect(typed).toBe(30)

  // A key held down repeats every 30 ms: a third of those count.
  for (let i = 0; i < 30; i++) {
    await clock.advance(30)
    await edit($)
  }
  expect((await told($)).keys - start.keys - 1 - typed).toBe(10)

  await submit($, 'composer')
  const sent = await told($)
  expect(sent.awake).toBe(0)
  expect(sent.sends).toBe(start.sends + 1)

  // The very next key wakes it again, however soon it comes.
  await edit($)
  expect(await told($)).toEqual({ ...sent, awake: 1, keys: sent.keys + 1 })
  // Nothing about the typing is kept or logged.
  expect(written).toEqual([])
})

test("only the person's own send pulses, and a box cleared with no send just goes quiet", async ($, on) => {
  mock.clock(on, { now: 2_000_000 })
  mock.store(on)
  engine(on)
  await edit($)
  const before = await told($)

  for (const kind of ['task-notification', 'scheduled-trigger', 'peer', 'plugin']) {
    await submit($, kind)
  }
  await submit($, 'composer', { isMeta: true })
  expect(await told($)).toEqual(before)

  await box($).change({ text: '', cursor: 0, origin: { kind: 'clear' } })
  expect(await told($)).toEqual({ ...before, awake: 0 })

  // A draft the app puts back is not typing.
  await box($).change({ text: SECRET, cursor: 0, origin: { kind: 'engine' } })
  expect(await told($)).toEqual({ ...before, awake: 0 })
})

test('phones get the still scene by itself, which fills any box and stops for reduced motion', async $ => {
  const ui = await $.ui.mount({ ...BACKDROP, surface: 'mobile' })
  expect(await ui.find({ type: 'Shader' })).toBeUndefined()
  expect(await ui.find({ type: 'Svg' })).toBeDefined()
  await ui.unmount()

  const svg = sceneFor(1, 'mobile')
  expect(svg).toContain('preserveAspectRatio="none"')
  expect(svg).toContain('@media (prefers-reduced-motion: reduce)')
})

test("the desktop's still scene holds still, deepens with the thread, and carries the swatches where backdrop.ts looks", () => {
  const calm = sceneFor(0, 'desktop')
  const full = sceneFor(1, 'desktop')
  expect(calm).not.toContain('animation')
  expect(calm).not.toBe(full)
  // Out of range is held to the range, and a small change draws nothing new.
  expect(sceneFor(7, 'desktop')).toBe(full)
  expect(sceneFor(0.1, 'desktop')).toBe(calm)

  // backdrop.ts reads swatch i at x 4 of 1600 and 5i + 2.5 of 1000 from the bottom.
  for (let i = 0; i < 6; i++) {
    expect(full).toContain(`<rect class="c${i}" x="0" y="${1000 - 5 * (i + 1)}" width="8" height="5"/>`)
    expect(full).toContain(`.c${i} { fill: ${SWATCHES.light[i]}; stop-color: ${SWATCHES.light[i]} }`)
    expect(full).toContain(`.c${i} { fill: ${SWATCHES.dark[i]}; stop-color: ${SWATCHES.dark[i]} }`)
  }
})

/** Which of the two files plays now, for the scene the theme names. */
async function playing($: Kit[0], scene: string = BACKDROP.props.scene): Promise<string> {
  const ui = await $.ui.mount({ ...BACKDROP, props: { ...BACKDROP.props, scene }, surface: 'desktop' })
  const shader = await ui.find({ type: 'Shader' })
  await ui.unmount()

  return (shader?.props as { module: string }).module
}

const MINUTE = 60_000

/** A desktop session at `now`; `names` gets the scene of every theme set, and `refuse` fails that many sets first. */
function desktop(on: Kit[1], now: number, refuse = 0) {
  const clock = mock.clock(on, { now })
  const names: string[] = []
  let left = refuse
  engine(on)
  mock.store(on)
  on('ui.log', () => ({ value: undefined }) as never)
  on('command.register', () => ({ value: { command: 'look' } }))
  on('session.usage', () => ({ value: { startedAt: 0, rateLimits: [], context: { window: 1_000_000 } } }))
  on('theme.set', (_, e) => {
    if (left > 0) {
      left -= 1
      throw new Error('not now')
    }
    names.push((e.backdrop as { scene: string }).scene)

    return { value: { isDrawn: true, requestId: 'r' } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('turn.start', (_, e) => e as never)

  return { clock, names }
}

test('a new thread trades its scene once by itself, for one opened while the app rests them; after that, only in use', async ($, on) => {
  const { clock, names } = desktop(on, 5_000_000)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const first = await playing($, names.at(-1))

  // Nobody touches the thread. It holds through the app's five-minute rest, then the other file takes over.
  for (let i = 0; i < 5; i++) {
    await clock.advance(MINUTE)
  }
  expect(await playing($, names.at(-1))).toBe(first)
  await clock.advance(MINUTE)
  const second = await playing($, names.at(-1))
  expect(second).not.toBe(first)

  // Left alone, it never trades again.
  for (let i = 0; i < 20; i++) {
    await clock.advance(MINUTE)
  }
  expect(await playing($, names.at(-1))).toBe(second)
  expect(names).toHaveLength(2)

  // In use: the first file comes back, holds for the rest, then hands over again.
  await $.turn.start({ turnId: 't' } as never)
  await clock.advance(MINUTE)
  expect(await playing($, names.at(-1))).toBe(first)
  await $.turn.start({ turnId: 't' } as never)
  await clock.advance(4 * MINUTE)
  expect(await playing($, names.at(-1))).toBe(first)
  await clock.advance(3 * MINUTE)
  expect(await playing($, names.at(-1))).toBe(second)
})

test('no scene name is used twice, in a thread or across them: the app drops a crashed scene by its name', async ($, on) => {
  const { clock, names } = desktop(on, 7_000_000)

  // Three threads opened one after another, each left alone past its trade.
  for (let i = 0; i < 3; i++) {
    await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
    await clock.advance(10 * MINUTE)
  }
  expect(names.length).toBeGreaterThanOrEqual(6)
  expect(new Set(names).size).toBe(names.length)

  for (const name of names) {
    // What the app takes for a name, and one our own hook still draws.
    expect(name).toMatch(/^hero-mesh-[\w-]{1,54}$/)
    expect(await playing($, name)).toContain('hooks/backdrop')
  }
})

test('a first draw that fails is tried again within the minute', async ($, on) => {
  // Both tries of the first draw: with the message style, then without it.
  const { clock, names } = desktop(on, 9_000_000, 2)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(names).toEqual([])
  await clock.advance(MINUTE)
  expect(names).toHaveLength(1)
  await clock.advance(MINUTE)
  expect(names).toHaveLength(1)
})
