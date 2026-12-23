import { expect, test } from 'claude-code/testing'

import { GRID_OPACITY, SWATCHES, WORDS, mixHex } from '../hooks/register.tsx'

// Words sit on the scene. backdrop.ts and the still Svg only ever mix a mode's swatches, so this walks the mixes
// they can reach, at full strength and with the shade around the box at its most, and holds every one of them
// to 7:1 under text-primary and 4.5:1 under text-muted.

type Rgb = readonly [number, number, number]

const rgb = (hex: string): Rgb => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255) as unknown as Rgb

function luminance([r, g, b]: Rgb): number {
  const f = (v: number): number => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)

  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
}

const ratio = (a: number, b: number): number => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)

/** Every way to share a whole among `n` in steps of a tenth. */
function shares(n: number, left = 10): number[][] {
  if (n === 1) {
    return [[left / 10]]
  }
  const out: number[][] = []

  for (let i = 0; i <= left; i++) {
    for (const rest of shares(n - 1, left - i)) {
      out.push([i / 10, ...rest])
    }
  }

  return out
}

const MIXES = shares(5)

for (const mode of ['light', 'dark'] as const) {
  test(`${mode}: words read at 7:1 and muted words at 4.5:1 on anything the scene can draw`, () => {
    // Not the last one, the ink: the next test holds the grid's hairlines, and the ink's rim stays within a few
    // points of the prompt box, where no words sit.
    const colors = SWATCHES[mode].slice(0, 5).map(rgb)
    let low = 1
    let high = 0

    for (const mix of MIXES) {
      const at = (lane: 0 | 1 | 2): number => mix.reduce((sum, share, i) => sum + share * colors[i]![lane], 0)
      const l = luminance([at(0), at(1), at(2)])
      low = Math.min(low, l)
      high = Math.max(high, l)
    }
    const primary = luminance(rgb(WORDS[mode].primary))
    const muted = luminance(rgb(WORDS[mode].muted))

    expect(Math.min(ratio(primary, low), ratio(primary, high))).toBeGreaterThan(7)
    expect(Math.min(ratio(muted, low), ratio(muted, high))).toBeGreaterThan(4.5)
    // Day stays day and night stays night: no words fall in between.
    expect(mode === 'light' ? low > muted : high < muted).toBe(true)
  })
}

test('a hairline crossing the black still leaves words readable', () => {
  for (const mode of ['light', 'dark'] as const) {
    // As backdrop.ts draws it: the ink at GRID_OPACITY over the strongest shade, a line one point wide.
    const line = luminance(rgb(mixHex(SWATCHES[mode][4], SWATCHES[mode][5], GRID_OPACITY)))
    expect(ratio(luminance(rgb(WORDS[mode].primary)), line)).toBeGreaterThan(5.5)
    expect(ratio(luminance(rgb(WORDS[mode].muted)), line)).toBeGreaterThan(3.5)
  }
})

test("the black is the hero's: far darker than the page, and no color of its own", () => {
  for (const mode of ['light', 'dark'] as const) {
    const [base, , , , deep, ink] = SWATCHES[mode]
    expect(ratio(luminance(rgb(base)), luminance(rgb(deep)))).toBeGreaterThan(2.2)
    // The rim stands out from the deepest the scene gets.
    expect(ratio(luminance(rgb(deep)), luminance(rgb(ink)))).toBeGreaterThan(5)
    // Cream and gray only (Rob, 2026-11-24): no swatch leans to a color.
    for (const swatch of SWATCHES[mode]) {
      const [r, g, b] = rgb(swatch)
      expect(Math.max(r, g, b) - Math.min(r, g, b)).toBeLessThan(0.08)
    }
  }
})

test('mixHex mixes as the screen does', () => {
  expect(mixHex('#000000', '#ffffff', 0.5)).toBe('#808080')
  expect(mixHex('#0a0a0a', '#ff3d00', 0)).toBe('#0a0a0a')
  expect(mixHex('#0a0a0a', '#ff3d00', 1)).toBe('#ff3d00')
})
