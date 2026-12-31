import type { EngineInterface, Register, ThemeColors, ThemeSetArgs, TurnUsage } from 'claude-code'

import { makeColors } from './make-colors.js'

// ============================================================================
// THE BRAND. A client edition copies this mod and replaces PLUGIN and BRAND
// with the client's own; everything below the line stays as it is, so every
// edition gets the same light and dark behaviour: the app's own setting by
// default, or light by day and dark at night with /look auto.
// ============================================================================

const PLUGIN = 'massmarket-theme'

// The massmarket.ai homepage hero, from src/app/globals.css and src/components/massmarket-rebrand-home.tsx on main
// (2026-11-24): paper #F2EFE8 / #EDE9E0 / #F7F5EF, ink #0A0A0A, accent #FF3D00, its 64-point grid of ink hairlines, and
// the gradient its WebGL canvas draws, black smoke over cream (src/lib/mesh-gradient.ts). Night is the reverse, cream
// over black (Rob, 2026-12-23: "it's more of a black on the hero, and then the dark mode is reversed: cream and black").
//
// `scene`, in each mode: `base` is the page; `tones` the warm tone, the gray and the paper around the black; `deep` the
// black at its strongest, the hero's darkest shade as drawn (156 of 255), which spreads as the thread fills; `ink` the
// rim that hugs the prompt box, and the grid's hairlines. All of it is the hero's own: the glow deepens those
// "instead of adding new colors like white or red" (Rob, 2026-11-24), so no accent goes in here. Words sit on all of it
// but the rim, so tests/contrast.test.ts holds every mix to 7:1 under text-primary and 4.5:1 under text-muted. That is
// why `deep` stops where it does, and why text-muted is stronger here than the site's (#5F646B).
const BRAND = {
  name: 'Massmarket',
  sceneId: 'hero-mesh',
  sceneAlt: 'Black smoke drifting slowly over a cream page with a faint grid',
  roles: { accent: '#ff3d00', danger: '#c2203a', success: '#2e7d4f', warning: '#b7791f', pro: '#5b5f97' },
  // Your messages in a solid rounded box with a hairline edge, Claude's words with no box (Rob, 2026-11-25; rounded
  // and edged 2026-11-27). `match`: your box in the hero's paper by day and black at night. `flip`: the reverse,
  // black by day and cream at night.
  boxes: {
    match: { light: { bg: '#f7f5ef', text: '#0a0a0a' }, dark: { bg: '#000000', text: '#f2efe8' } },
    flip: { light: { bg: '#0a0a0a', text: '#f2efe8' }, dark: { bg: '#f2efe8', text: '#0a0a0a' } },
  },
  light: {
    anchors: {
      'surface-0': '#ede9e0',
      'surface-1': '#f2efe8',
      'surface-2': '#f7f5ef',
      'text-primary': '#0a0a0a',
      'text-secondary': '#2a2a2a',
      'text-muted': '#303338',
    },
    scene: { base: '#f2efe8', tones: ['#d9d4c7', '#b9b7b0', '#fbfaf6'], deep: '#9c9b97', ink: '#0a0a0a' },
  },
  dark: {
    anchors: {
      'surface-0': '#0e0d0b',
      'surface-1': '#161512',
      'surface-2': '#1c1a17',
      'surface-3': '#22201c',
      'text-primary': '#f2efe8',
      'text-secondary': '#d9d4c7',
      'text-muted': '#cac4b8',
    },
    scene: { base: '#0a0a0a', tones: ['#1f1d1a', '#34322d', '#000000'], deep: '#524e47', ink: '#f2efe8' },
  },
} as const

// ============================================================================
// Shared by every edition.
// ============================================================================

const { theme, problems } = makeColors({
  label: BRAND.name,
  roles: BRAND.roles,
  light: { gray: { anchors: BRAND.light.anchors } },
  dark: { gray: { anchors: BRAND.dark.anchors } },
})

/** match: your box in the page's own colors (paper by day, black at night); flip: the reverse. */
export type Boxes = 'match' | 'flip'
const BOXES: readonly Boxes[] = ['match', 'flip']

/**
 * Your messages' colors by mode, on a solid fill. Claude's get no message colors, so its words have no box and sit
 * on the scene in the page's own text color, as the app draws a reply with no theme.
 */
function colorsFor(boxes: Boxes): ThemeColors {
  const b = BRAND.boxes[boxes]

  return {
    ...theme,
    inputs: {
      ...theme.inputs,
      light: { ...theme.inputs.light, 'bg-user-message': b.light.bg, 'text-user-message': b.light.text },
      dark: { ...theme.inputs.dark, 'bg-user-message': b.dark.bg, 'text-user-message': b.dark.text },
    },
  }
}

// ---------------------------------------------------------------- the scene
//
// Two drawings of one idea. backdrop.ts is the moving one: black smoke that drifts at random over the whole window,
// trails after the mouse and gathers around the prompt box, over a grid that holds still (Rob, 2026-12-22 and 23). The Svg here is the still one, for phones,
// for Reduce Motion and for a computer that can't play the other.
//
// The app draws the backdrop behind the whole window, with its side panels frosted over it, so both drawings fill the
// window and neither has a subject at the edges: the middle pane shows color at any width.

/** The six colors a mode's scene is mixed from, in the order backdrop.ts reads them: page, warm, gray, paper, black, ink. */
export type Swatches = readonly [base: string, warm: string, cool: string, paper: string, deep: string, ink: string]

/** How strong the grid's ink hairlines are, over the page and the black alike, as on the hero. backdrop.ts draws the same. */
export const GRID_OPACITY = 0.09

/** A color part of the way from one to another, as the screen mixes them. */
export function mixHex(from: string, to: string, share: number): string {
  const part = (i: number): string => {
    const a = parseInt(from.slice(i, i + 2), 16)
    const b = parseInt(to.slice(i, i + 2), 16)

    return Math.round(a + (b - a) * share).toString(16).padStart(2, '0')
  }

  return `#${part(1)}${part(3)}${part(5)}`
}

function swatchesFor(mode: 'light' | 'dark'): Swatches {
  const s = BRAND[mode].scene
  const [warm, cool, paper] = s.tones

  return [s.base, warm, cool, paper, s.deep, s.ink]
}

export const SWATCHES: Readonly<Record<'light' | 'dark', Swatches>> = { light: swatchesFor('light'), dark: swatchesFor('dark') }

/** The words that sit on the scene, by mode, for the contrast test. */
export const WORDS = {
  light: { primary: BRAND.light.anchors['text-primary'], muted: BRAND.light.anchors['text-muted'] },
  dark: { primary: BRAND.dark.anchors['text-primary'], muted: BRAND.dark.anchors['text-muted'] },
} as const

// How far the still scene has deepened goes in quarters: a new Svg makes the app start the moving one again, so it may
// not change with every reply.
const DEEP_STEPS = 4
const drawings = new Map<string, string>()

/**
 * The still scene at a thread's fullness, 0 to 1. On desktop it carries the swatches backdrop.ts reads, 8 by 5 units
 * each, stacked in the bottom left corner. On mobile it drifts by itself, slowly, unless motion is reduced.
 */
export function sceneFor(full: number, surface: 'desktop' | 'mobile'): string {
  const step = Math.round(Math.min(1, Math.max(0, full)) * DEEP_STEPS)
  const key = `${surface}:${step}`
  const kept = drawings.get(key)

  if (kept !== undefined) {
    return kept
  }
  const share = step / DEEP_STEPS
  // A phone's box is tall, so its grid is too, or the cells would come out as slivers.
  const [w, h] = surface === 'mobile' ? [750, 1600] : [1600, 1000]
  const fills = (mode: 'light' | 'dark'): string => SWATCHES[mode].map((c, i) => `.c${i} { fill: ${c}; stop-color: ${c} }`).join('\n')
  const fade = (id: string, swatch: number, strength: number): string =>
    `<radialGradient id="${id}"><stop offset="0" class="c${swatch}" stop-opacity="${strength.toFixed(2)}"/><stop offset="0.5" class="c${swatch}" stop-opacity="${(strength * 0.55).toFixed(2)}"/><stop offset="1" class="c${swatch}" stop-opacity="0"/></radialGradient>`
  const bloom = (id: string, move: string, x: number, y: number, rx: number, ry: number): string =>
    `<ellipse class="${move}" cx="${Math.round(x * w)}" cy="${Math.round(y * h)}" rx="${Math.round(rx * w)}" ry="${Math.round(ry * h)}" fill="url(#${id})"/>`
  const drift =
    surface === 'mobile'
      ? `.m1 { animation: d1 47s ease-in-out infinite }
.m2 { animation: d2 61s ease-in-out infinite }
.m3 { animation: d1 73s ease-in-out infinite reverse }
@keyframes d1 { 0%, 100% { transform: translate(0px, 0px) } 33% { transform: translate(-60px, 50px) } 66% { transform: translate(50px, -40px) } }
@keyframes d2 { 0%, 100% { transform: translate(0px, 0px) } 50% { transform: translate(70px, 60px) } }
@media (prefers-reduced-motion: reduce) { .m1, .m2, .m3 { animation: none } }`
      : ''
  const lines: string[] = []

  for (let x = 64; x < w; x += 64) {
    lines.push(`M${x} 0V${h}`)
  }
  for (let y = 64; y < h; y += 64) {
    lines.push(`M0 ${y}H${w}`)
  }
  const swatches = surface === 'desktop' ? SWATCHES.light.map((_, i) => `<rect class="c${i}" x="0" y="${h - (i + 1) * 5}" width="8" height="5"/>`).join('') : ''
  const depth = 0.6 + 0.4 * share
  // The black covers more of the page as the thread fills.
  const spread = (r: number): number => r * (1 + 0.45 * share)

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
<style>
${fills('light')}
.grid { stroke: ${SWATCHES.light[5]}; stroke-opacity: ${GRID_OPACITY} }
@media (prefers-color-scheme: dark) {
${fills('dark')}
.grid { stroke: ${SWATCHES.dark[5]} }
}
${drift}
</style>
<defs>
${fade('g1', 1, depth)}
${fade('g2', 2, depth)}
${fade('g3', 3, depth)}
${fade('g4', 4, 0.75 + 0.25 * share)}
</defs>
<rect class="c0" width="${w}" height="${h}"/>
${bloom('g1', 'm1', 0.36, 0.3, 0.34, 0.42)}
${bloom('g2', 'm2', 0.6, 0.62, 0.36, 0.44)}
${bloom('g3', 'm3', 0.52, 0.12, 0.26, 0.3)}
${bloom('g1', 'm2', 0.9, 0.24, 0.28, 0.4)}
${bloom('g2', 'm3', 0.1, 0.8, 0.3, 0.42)}
${bloom('g4', 'm1', 0.5, 0.86, spread(0.4), spread(0.36))}
${bloom('g4', 'm3', 0.7, 0.3, spread(0.36), spread(0.34))}
${bloom('g4', 'm2', 0.16, 0.4, spread(0.32), spread(0.36))}
<path class="grid" d="${lines.join('')}" fill="none" stroke-width="1" vector-effect="non-scaling-stroke"/>
${swatches}
</svg>`
  drawings.set(key, svg)

  return svg
}

// ------------------------------------------------ how full the thread is
//
// The backdrop is strongest right before the app compacts the thread, or right before a fresh thread is offered (Rob,
// 2026-12-22: "recalibrated so they glow the most right before either the compaction point or fresh thread chip
// appears"). The levels before 0.7.0 started at 390K tokens, a size no thread reaches since the compaction window came
// down to 300K.
//
// Rob, 2026-11-25: the glow also follows "the thread cost to keep going, not only its size". Every model call re-reads
// the whole thread, at a tenth of the full price while its prompt cache is warm. Once the thread has sat idle past the
// cache's life (an hour here, five minutes on some plans), the next message writes all of it again at full price and
// more. So a large thread gone cold lifts the glow too, by what a fresh thread would save, but never past COLD_MOST:
// full strength always means the line is next.

/**
 * The context a fresh thread carries once it is going: on Rob's Mac (1,569 threads, the 14 days to 2026-11-25) the
 * median thread answered its first message over 111K tokens, its 10th call over 146K and its 30th over 190K.
 */
export const FRESH_TOKENS = 150_000
/** The stretch of work weighed: the next 20 model calls, about a turn or two of real work. */
const HORIZON = 20
/** Prompt cache prices as a share of the full input price: a read, and a write for each cache life. */
const READ = 0.1
export type CacheLife = '1h' | '5m'
const WRITE: Record<CacheLife, number> = { '1h': 2, '5m': 1.25 }
export const LIFE_MS: Record<CacheLife, number> = { '1h': 3_600_000, '5m': 300_000 }

/**
 * The share of the next HORIZON calls' input cost that a fresh thread would save, 0 to 1: `tokens` is the context
 * this thread re-reads each call, `isCold` whether its cache has lapsed, so its next call writes it all again.
 */
export function savingFor(tokens: number, isCold: boolean, life: CacheLife = '1h'): number {
  const rest = (HORIZON - 1) * READ
  const here = tokens * ((isCold ? WRITE[life] : READ) + rest)
  const fresh = FRESH_TOKENS * (WRITE[life] + rest)

  return here > 0 ? Math.max(0, 1 - fresh / here) : 0
}

/** Where the app compacts when it doesn't say: 89% of the compaction window, or of the 300K one Massmarket sets. */
const COMPACT_SHARE = 0.89
const COMPACT_DEFAULT = 267_000
/** The most a cold thread glows by itself, and the saving that gets it there. */
const COLD_MOST = 0.7
const COLD_SAVING = 0.5

export type Fullness = {
  /** The context this thread re-reads each call. */
  tokens: number
  /** Whether its cache has lapsed, and the life it had. */
  isCold?: boolean
  life?: CacheLife
  /** Where the app says it compacts this session; absent when it doesn't. */
  compactAt?: number
  /** CLAUDE_CODE_AUTO_COMPACT_WINDOW, for when it doesn't. */
  window?: number
  /** Where a fresh thread is offered, when that comes first: MM_THREAD_LINE, or this thread's own line. */
  threadLine?: number
}

function isSize(n: number | undefined): n is number {
  return n !== undefined && Number.isFinite(n) && n > 0
}

/** The size at which this thread is compacted, or a fresh one offered, whichever comes first. */
export function lineFor(t: Pick<Fullness, 'compactAt' | 'window' | 'threadLine'>): number {
  const compact = isSize(t.compactAt) ? t.compactAt : isSize(t.window) ? t.window * COMPACT_SHARE : COMPACT_DEFAULT

  return isSize(t.threadLine) ? Math.min(compact, t.threadLine) : compact
}

/**
 * How strongly the backdrop glows, 0 to 1: nothing at a fresh thread's size, 1 at the line, rising all the way with no
 * steps. Over a third of the rise falls in the last 15%. A model with a small window has a line close to a fresh
 * thread's size, or under it, so there the rise starts at three quarters of the line.
 */
export function glowFor(t: Fullness): number {
  const line = lineFor(t)
  const from = Math.min(FRESH_TOKENS, line * 0.75)
  const full = Math.min(1, Math.max(0, (t.tokens - from) / (line - from)))
  const glow = 0.35 * full + 0.65 * full ** 4
  const cold = t.isCold ? COLD_MOST * Math.min(1, savingFor(t.tokens, true, t.life) / COLD_SAVING) : 0

  return Math.max(glow, cold)
}

// The app's own fonts, 15 points for reading, with semibold small headings.
// Never name a fontFamily here, in any rule, not even the app's own sans: with one
// named anywhere, the app clips every message bubble 16 points past its edge, and
// the icons it hangs beside a message still waiting to be read (the X that cancels
// it, copy, send now) are cut in half (Rob, 2026-12-31: "I see half of the X and
// half of whatever's trying to appear beside the sent message"; Claude app 20.9373).
// Only your messages have a box:
// rounded, with a hairline edge, on a solid fill (Rob tried feathered edges,
// 2026-11-24, and liked it better without; square corners read as a different
// box from the app's own, so 2026-11-27 he asked for the app's rounded, edged
// box every time). Claude's words and its tool rows have none, so
// nothing of Claude's is boxed in one place and bare in another (Rob,
// 2026-11-25: "I kind of like it better with Claude's messages having the
// transparent background and mine having the solid white or solid cream").
const TYPE_STYLE = {
  Text: { fontSize: 15, lineHeight: 24 },
  Heading: { fontWeight: 'semibold', letterSpacing: -0.2 },
} as const satisfies NonNullable<ThemeSetArgs['style']>

// The app's own rounding (10 points, measured off Rob's screenshot of 2026-11-27) and a hairline in the app's border
// gray, which follows the mode, so the box reads as one on paper and on black. The fill and words are named here, not
// left to the app, so the app always has an opaque fill to judge the words' contrast against over the gradient.
const USER_BOX = {
  radius: 10,
  paddingX: 16,
  paddingY: 12,
  shadow: 'none',
  borderColor: 'border',
  borderWidth: 1,
  backgroundColor: 'bg-user-message',
  color: 'text-user-message',
} as const

function styleFor(): ThemeSetArgs['style'] {
  return { ...TYPE_STYLE, UserMessage: USER_BOX }
}

// The app frosts its own panels (the side panel, the thread list) over the
// scene with no blur (any blur wipes out the grid's 1px lines) and a veil of
// 40%, so the grid and gradient read through while their words stay legible.
function lookFor(scheme: 'light' | 'dark' | undefined, boxes: Boxes): ThemeSetArgs {
  const look: ThemeSetArgs = { colors: colorsFor(boxes), backdrop: { scene, glass: { blur: 0, opacity: 0.4 } }, style: styleFor() }

  return scheme ? { ...look, overrideColorScheme: scheme } : look
}

// ---------------------------------------------------------------- the switch

/**
 * app: the app's own light or dark setting (the default); auto: light by day and dark at night on this computer's
 * clock; light or dark: always.
 *
 * Every mode but `app` overrides the app's own setting, and since desktop 7.37 (2026-11-26) the desktop window goes
 * back to the app's own setting a second after a thread opens. A look that differs from the app's setting therefore
 * flashes between the two on every thread switch: measured on Rob's Mac 2026-11-27, app set to Light and auto at
 * night, 127 switches in a day. So the theme only overrides when the person asks for it.
 */
export type Mode = 'auto' | 'light' | 'dark' | 'app'
/**
 * In auto, what day means: `sun`, sunrise to sunset where this computer's time
 * zone is (so it follows the seasons), or `hours`, fixed hours the person set.
 * `glow`: whether the scene deepens as the thread nears compacting.
 * `boxes`: your messages' box, in the page's own color or the reverse.
 * `autoChosen`: the person chose auto with /look auto or /look hours. Before 0.6.7 auto was the default, so a stored
 * auto without it was never chosen, and reads as the new default.
 */
export type Prefs = {
  mode: Mode
  schedule: 'sun' | 'hours'
  lightFrom: number
  darkFrom: number
  glow: boolean
  boxes: Boxes
  autoChosen: boolean
}

const DEFAULTS: Prefs = { mode: 'app', schedule: 'sun', lightFrom: 7, darkFrom: 19, glow: true, boxes: 'match', autoChosen: false }
const PREFS_KEY = `${PLUGIN}.prefs`
const MODES: readonly Mode[] = ['auto', 'light', 'dark', 'app']

/** The mode to draw at a local hour (0 to 23) on fixed hours: light, dark, or undefined for the app's own. */
export function schemeAt(hour: number, prefs: Pick<Prefs, 'mode' | 'lightFrom' | 'darkFrom'>): 'light' | 'dark' | undefined {
  if (prefs.mode === 'light' || prefs.mode === 'dark') {
    return prefs.mode
  }
  if (prefs.mode === 'app') {
    return undefined
  }
  const { lightFrom, darkFrom } = prefs
  const isDay = lightFrom < darkFrom ? hour >= lightFrom && hour < darkFrom : hour >= lightFrom || hour < darkFrom

  return isDay ? 'light' : 'dark'
}

// Where a time zone's own city is, for sunrise and sunset. A zone not listed
// takes its longitude from its UTC offset and a mid-northern latitude.
const ZONES: Readonly<Record<string, readonly [number, number]>> = {
  'America/New_York': [40.71, -74.01],
  'America/Detroit': [42.33, -83.05],
  'America/Toronto': [43.65, -79.38],
  'America/Chicago': [41.88, -87.63],
  'America/Denver': [39.74, -104.99],
  'America/Boise': [43.62, -116.2],
  'America/Phoenix': [33.45, -112.07],
  'America/Los_Angeles': [34.05, -118.24],
  'America/Vancouver': [49.28, -123.12],
  'America/Anchorage': [61.22, -149.9],
  'Pacific/Honolulu': [21.31, -157.86],
  'America/Mexico_City': [19.43, -99.13],
  'America/Sao_Paulo': [-23.55, -46.63],
  'Europe/London': [51.51, -0.13],
  'Europe/Paris': [48.86, 2.35],
  'Asia/Dubai': [25.2, 55.27],
  'Asia/Karachi': [24.86, 67.0],
  'Asia/Kolkata': [22.57, 88.36],
  'Asia/Calcutta': [22.57, 88.36],
  'Asia/Dhaka': [23.81, 90.41],
  'Asia/Manila': [14.6, 120.98],
  'Australia/Sydney': [-33.87, 151.21],
}

/** A time zone's place: its city where listed, else its UTC offset's longitude at 35 degrees north. */
export function placeFor(zone: string, offsetHours: number): readonly [number, number] {
  return ZONES[zone] ?? [35, offsetHours * 15]
}

const RAD = Math.PI / 180

function wrap(v: number, max: number): number {
  return ((v % max) + max) % max
}

/**
 * Local sunrise or sunset, in hours after local midnight, for a day of the
 * year at a place, with the local UTC offset in hours (the almanac method,
 * to within a few minutes). `day` or `night` where the sun neither rises nor
 * sets that day.
 */
export function sunAt(dayOfYear: number, lat: number, lon: number, offsetHours: number, rising: boolean): number | 'day' | 'night' {
  const lngHour = lon / 15
  const t = dayOfYear + ((rising ? 6 : 18) - lngHour) / 24
  const m = 0.9856 * t - 3.289
  const l = wrap(m + 1.916 * Math.sin(m * RAD) + 0.02 * Math.sin(2 * m * RAD) + 282.634, 360)
  let ra = wrap(Math.atan(0.91764 * Math.tan(l * RAD)) / RAD, 360)
  ra = (ra + (Math.floor(l / 90) * 90 - Math.floor(ra / 90) * 90)) / 15
  const sinDec = 0.39782 * Math.sin(l * RAD)
  const cosDec = Math.cos(Math.asin(sinDec))
  const cosH = (Math.cos(90.833 * RAD) - sinDec * Math.sin(lat * RAD)) / (cosDec * Math.cos(lat * RAD))

  if (cosH > 1) {
    return 'night'
  }
  if (cosH < -1) {
    return 'day'
  }
  const h = (rising ? 360 - Math.acos(cosH) / RAD : Math.acos(cosH) / RAD) / 15
  const ut = wrap(h + ra - 0.06571 * t - 6.622 - lngHour, 24)

  return wrap(ut + offsetHours, 24)
}

function dayOfYear(d: Date): number {
  return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 86_400_000)
}

/** Today's sunrise and sunset where this computer's time zone is, in local hours; undefined where the sun stays up or down. */
function sunToday(now: Date): { rise: number; set: number } | 'day' | 'night' {
  const offset = -now.getTimezoneOffset() / 60
  const [lat, lon] = placeFor(timeZoneName(), offset)
  const n = dayOfYear(now)
  const rise = sunAt(n, lat, lon, offset, true)
  const set = sunAt(n, lat, lon, offset, false)

  if (rise === 'day' || set === 'day') {
    return 'day'
  }
  if (rise === 'night' || set === 'night') {
    return 'night'
  }

  return { rise, set }
}

/** The mode to draw now: the person's choice, else day or night by the sun or their hours. */
function schemeNow(now: Date, prefs: Prefs): 'light' | 'dark' | undefined {
  if (prefs.mode !== 'auto' || prefs.schedule === 'hours') {
    return schemeAt(now.getHours(), prefs)
  }
  const sun = sunToday(now)

  if (sun === 'day' || sun === 'night') {
    return sun === 'day' ? 'light' : 'dark'
  }
  const h = now.getHours() + now.getMinutes() / 60

  return h >= sun.rise && h < sun.set ? 'light' : 'dark'
}

function isHour(v: unknown): v is number {
  return typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 23
}

/** This computer's choices, kept across sessions; anything unreadable falls back to the defaults. */
async function readPrefs($: EngineInterface): Promise<Prefs> {
  const raw = (await $.store.get(PREFS_KEY)) as Partial<Prefs> | null | undefined
  const schedule = raw && (raw.schedule === 'sun' || raw.schedule === 'hours') ? raw.schedule : DEFAULTS.schedule
  // /look hours always chose auto; a stored auto on the sun without the mark is the old default, not a choice.
  const autoChosen = raw?.autoChosen === true || schedule === 'hours'
  const stored = raw && MODES.includes(raw.mode as Mode) ? (raw.mode as Mode) : DEFAULTS.mode
  const mode = stored === 'auto' && !autoChosen ? DEFAULTS.mode : stored
  const lightFrom = raw && isHour(raw.lightFrom) ? raw.lightFrom : DEFAULTS.lightFrom
  const darkFrom = raw && isHour(raw.darkFrom) && raw.darkFrom !== lightFrom ? raw.darkFrom : DEFAULTS.darkFrom
  const glow = raw && typeof raw.glow === 'boolean' ? raw.glow : DEFAULTS.glow
  const boxes = raw && BOXES.includes(raw.boxes as Boxes) ? (raw.boxes as Boxes) : DEFAULTS.boxes

  return { mode, schedule, lightFrom, darkFrom: darkFrom === lightFrom ? DEFAULTS.darkFrom : darkFrom, glow, boxes, autoChosen }
}

function clockMinutes(hours: number): string {
  const total = Math.round(hours * 60) % (24 * 60)
  const h24 = Math.floor(total / 60)
  const mm = String(total % 60).padStart(2, '0')
  const h = h24 % 12 === 0 ? 12 : h24 % 12

  return `${h}:${mm} ${h24 < 12 ? 'AM' : 'PM'}`
}

function clockTime(hour: number): string {
  const h = hour % 12 === 0 ? 12 : hour % 12

  return `${h} ${hour < 12 ? 'AM' : 'PM'}`
}

function timeZoneName(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "this computer's time zone"
  } catch {
    return "this computer's time zone"
  }
}

/**
 * Each thread's last model activity on this computer, by session id: when (`at`), its cache's life and the context
 * its last call re-read. Kept in the store so a thread reopened after a restart still knows how long it sat.
 */
type Seen = { at: number; life: CacheLife; tokens?: number }
const SEEN_KEY = `${PLUGIN}.threads`
const SEEN_MAX = 300
const SEEN_DAYS_MS = 14 * 86_400_000

async function readSeen($: EngineInterface): Promise<Record<string, Seen>> {
  const raw = (await $.store.get(SEEN_KEY)) as Record<string, Partial<Seen>> | null | undefined
  const out: Record<string, Seen> = {}

  if (raw && typeof raw === 'object') {
    for (const [sid, v] of Object.entries(raw)) {
      if (v && typeof v.at === 'number' && (v.life === '1h' || v.life === '5m')) {
        out[sid] = { at: v.at, life: v.life, ...(typeof v.tokens === 'number' && v.tokens > 0 ? { tokens: v.tokens } : {}) }
      }
    }
  }

  return out
}

async function sessionId($: EngineInterface): Promise<string | undefined> {
  try {
    return await $.session.id()
  } catch {
    return undefined
  }
}

/**
 * Notes model activity in this thread now: at a turn's start (its calls keep the cache warm from then on) and at its
 * end, with the cache life the turn's writes named and the context its last call re-read.
 */
async function noteActivity($: EngineInterface, usage?: TurnUsage): Promise<void> {
  const sid = await sessionId($)

  if (sid === undefined) {
    return
  }
  const all = await readSeen($)
  const prev = all[sid]
  const now = await $.clock.now()
  const life: CacheLife = usage?.ephemeral_1h_input_tokens ? '1h' : usage?.ephemeral_5m_input_tokens ? '5m' : (prev?.life ?? '1h')
  let tokens = prev?.tokens

  try {
    tokens = (await $.session.usage()).context.tokens ?? tokens
  } catch {
    // Keep the last reading.
  }
  all[sid] = { at: now, life, ...(tokens !== undefined ? { tokens } : {}) }
  const kept = Object.entries(all)
    .filter(([, v]) => now - v.at < SEEN_DAYS_MS)
    .sort(([, a], [, b]) => b.at - a.at)
    .slice(0, SEEN_MAX)
  await $.store.set(SEEN_KEY, Object.fromEntries(kept))
}

/** Where this thread stands: undefined before it has a reading. */
export type Cost = { tokens: number; life: CacheLife; at?: number; isCold: boolean; saving: number; line: number; glow: number }

function sizeIn(text: string | undefined): number | undefined {
  const n = Number(text?.trim() || NaN)

  return isSize(n) ? n : undefined
}

/** The two sizes this computer sets by variable; empty where they are unset or not readable. */
async function envSizes($: EngineInterface): Promise<Pick<Fullness, 'window' | 'threadLine'>> {
  try {
    return { window: sizeIn(await $.env.get('CLAUDE_CODE_AUTO_COMPACT_WINDOW')), threadLine: sizeIn(await $.env.get('MM_THREAD_LINE')) }
  } catch {
    return {}
  }
}

/**
 * The size at which our hooks offer to carry this thread on in a fresh one: ~/.claude/mm-hooks/thread-line/<session>,
 * one number of tokens, which mm-hooks' thread-size-line.js writes at a turn's end while the thread qualifies and
 * removes when it stops. No file, the usual case, means no fresh thread is offered here, so compaction is the line.
 */
async function ownLine($: EngineInterface, sid: string | undefined): Promise<number | undefined> {
  // The id becomes a file name.
  if (sid === undefined || !/^[\w-]+$/.test(sid)) {
    return undefined
  }
  try {
    const home = (await $.env.get('HOME')) || (await $.env.get('USERPROFILE'))

    return home ? sizeIn(await $.fs.read(`${home}/.claude/mm-hooks/thread-line/${sid}`, { length: 32 })) : undefined
  } catch {
    return undefined
  }
}

async function costNow($: EngineInterface): Promise<Cost | undefined> {
  const sid = await sessionId($)
  const seen = sid === undefined ? undefined : (await readSeen($))[sid]
  let tokens: number | undefined
  let compactAt: number | undefined

  try {
    // `summary` is counted on this computer and sends nothing.
    const { context } = await $.session.usage({ breakdown: 'summary' })
    tokens = context.tokens
    compactAt = context.breakdown?.autoCompactThreshold
  } catch {
    tokens = undefined
  }
  tokens = tokens ?? seen?.tokens
  if (tokens === undefined) {
    return undefined
  }
  const life = seen?.life ?? '1h'
  // A thread with no activity noted (one that started before this version) counts as warm: never a nudge it can't back.
  const isCold = seen !== undefined && (await $.clock.now()) - seen.at > LIFE_MS[life]
  const env = await envSizes($)
  const full: Fullness = { tokens, isCold, life, compactAt, ...env, threadLine: env.threadLine ?? (await ownLine($, sid)) }

  return { tokens, life, at: seen?.at, isCold, saving: savingFor(tokens, isCold, life), line: lineFor(full), glow: glowFor(full) }
}

function ago(ms: number): string {
  const min = Math.round(ms / 60_000)

  if (min < 1) {
    return 'just now'
  }
  if (min < 90) {
    return `${min} minute${min === 1 ? '' : 's'} ago`
  }
  const h = Math.round(min / 60)

  return h < 48 ? `${h} hours ago` : `${Math.round(h / 24)} days ago`
}

function costWords(cost: Cost | undefined, now: number): string {
  if (cost === undefined) {
    return 'Thread glow: on. It rises as the thread fills; this thread has no reading yet.'
  }
  const k = (n: number): string => `${Math.round(n / 1000)}K`
  const life = cost.life === '1h' ? 'an hour' : 'five minutes'
  const pct = Math.round(cost.saving * 100)
  const size = `Each step here re-reads ${k(cost.tokens)} tokens; a fresh thread carries about ${k(FRESH_TOKENS)} once it is going.`
  const state = cost.isCold
    ? `Its cache has lapsed (last reply ${ago(now - (cost.at ?? now))}, kept for ${life}), so the next message re-reads all of it at full price: a fresh thread would save about ${pct}% of the next ${HORIZON} steps.`
    : `Its cache is warm${cost.at === undefined ? '' : ` (last activity ${ago(now - cost.at)}, kept for ${life})`}, so a fresh thread would save about ${pct}% of the next ${HORIZON} steps${pct < 25 ? ': keep going here' : ''}.`

  const strength = `Thread glow: on, at ${Math.round(cost.glow * 100)}% now and full at ${k(cost.line)} tokens, just before the thread is compacted or a fresh one is offered.`

  return `${strength} ${size} ${state}`
}

/** The last look this copy drew (mode and boxes): a tick that finds the same sets nothing. */
let drawn: string | undefined

/** What the moving scene is told. `keys` and `sends` only count, and wrap where backdrop.ts's range ends. */
const live = { full: 0, awake: 0, keys: 0, sends: 0 }
const COUNT_TO = 1024
/** A beat for nearly every key: only a key held down, or a very fast burst, runs two together. */
const KEY_GAP_MS = 90
let keyAt = -Infinity
/** Until when /look preview holds the backdrop at a full thread's strength. */
let previewUntil = -Infinity
const PREVIEW_MS = 20_000

/**
 * Two ways the app stops this scene, and neither tells a hook:
 *
 * - It lost the GPU, ran slowly or flashed. The app rests moving scenes in every thread for up to five minutes, and
 *   plays a stopped one again only when its code changes or the thread is reopened. So two files draw the same scene and
 *   trade places once REST_MS has passed.
 * - Its graphics process crashed. The app then draws nothing for that scene's NAME, not even the still one, in every
 *   thread, new ones and restarts included (anthropics/claude-code issue 115803, read there and not seen here). So no
 *   name is used twice: each thread starts on a new one, and takes another at each trade.
 *
 * A trade comes once after a thread starts or the computer wakes, used or not, since a thread opened during a rest would
 * stay still for good; after that only in a thread in use. One that was still playing fades across, with the grid in place.
 */
let scene: string = BRAND.sceneId
let take: 0 | 1 = 0
let takenAt = -Infinity
let isDue = false
let tickAt = -Infinity
const REST_MS = 6 * 60_000
/** Ticks further apart than this mean the computer slept, and waking is when the GPU is most often lost. */
const SLEPT_MS = 3 * 60_000
/** Nobody is typing: a swap would cut a key's beat short. */
const QUIET_MS = 5_000

/** A scene name the app has not seen: the app takes letters, digits, `_` and `-`, up to 64. */
function newScene(now: number): string {
  return `${BRAND.sceneId}-${Math.floor(now).toString(36)}`
}

async function swapWhenDue($: EngineInterface, now: number): Promise<void> {
  if (now - tickAt > SLEPT_MS) {
    // Just woke: a scene stopped now is due once its rest is over.
    isDue = true
    takenAt = now
  }
  tickAt = now

  if (isDue && now - takenAt >= REST_MS && now - keyAt >= QUIET_MS) {
    take = take === 0 ? 1 : 0
    takenAt = now
    isDue = false
    scene = newScene(now)
    await apply($, true)
    $.ui.invalidate('ui.render')
  }
}

/** Something was typed. Only that, and when, is known here: no hook reads the words. */
async function typed($: EngineInterface): Promise<void> {
  const now = await $.clock.now()

  if (live.awake === 1 && now >= keyAt && now - keyAt < KEY_GAP_MS) {
    return
  }
  keyAt = now
  live.awake = 1
  live.keys = (live.keys + 1) % COUNT_TO
  $.ui.invalidate('ui.render')
}

async function draw($: EngineInterface, scheme: 'light' | 'dark' | undefined, boxes: Boxes): Promise<void> {
  const look = lookFor(scheme, boxes)

  try {
    const set = await $.theme.set(look)

    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }
  } catch (error) {
    // A build that doesn't take `style`: the same look without it.
    $.ui.log(String(error))
    const { style: _style, ...plain } = look
    await $.theme.set(plain)
  }
}

/** Draws the mode this hour calls for and the glow this thread does, where they differ from what is drawn (or always, when forced). */
async function apply($: EngineInterface, force = false): Promise<void> {
  const prefs = await readPrefs($)
  const scheme = schemeNow(new Date(await $.clock.now()), prefs)
  const full = (await $.clock.now()) < previewUntil ? 1 : prefs.glow ? ((await costNow($))?.glow ?? 0) : 0
  const key = `${scheme ?? 'app'}:${prefs.boxes}`

  if (Math.abs(full - live.full) > 0.002 || (full !== live.full && (full === 0 || full === 1))) {
    live.full = full
    $.ui.invalidate('ui.render')
  }
  if (force || key !== drawn) {
    drawn = key
    try {
      await draw($, scheme, prefs.boxes)
    } catch (error) {
      // Not drawn after all: the next tick tries again.
      drawn = undefined
      throw error
    }
  }
}

async function describe($: EngineInterface): Promise<string> {
  const prefs = await readPrefs($)
  const now = new Date(await $.clock.now())
  const scheme = schemeNow(now, prefs)
  const zone = timeZoneName()
  let day: string

  if (prefs.schedule === 'hours') {
    day = `light from ${clockTime(prefs.lightFrom)} to ${clockTime(prefs.darkFrom)}, dark otherwise`
  } else {
    const sun = sunToday(now)
    day =
      sun === 'day' || sun === 'night'
        ? `the sun ${sun === 'day' ? 'stays up' : 'stays down'} today, so ${sun === 'day' ? 'light' : 'dark'} all day`
        : `light from sunrise (${clockMinutes(sun.rise)}) to sunset (${clockMinutes(sun.set)}) today, dark otherwise`
  }
  const flash =
    "It overrides the app's own light or dark setting, so where the two differ the desktop window flashes back to the app's setting each time a thread opens. /look app follows the app's setting instead."
  const where =
    prefs.mode === 'auto'
      ? `${BRAND.name} look: automatic, ${day}, on this computer's clock (${zone}). Now: ${scheme}. ${flash}`
      : prefs.mode === 'app'
        ? `${BRAND.name} look: following the app's own light or dark setting (the default). For light by day and dark at night, set the app's appearance to match the system and the system's to automatic.`
        : `${BRAND.name} look: always ${prefs.mode}. ${flash}`
  const glow = !prefs.glow ? 'Thread glow: off.' : costWords(await costNow($), now.getTime())

  const boxes =
    prefs.boxes === 'match'
      ? "Your messages: a rounded box with a thin edge, paper by day and black at night. Claude's have no box."
      : "Your messages: a rounded box with a thin edge, black by day and cream at night. Claude's have no box."

  return `${where}\n${glow}\n${boxes}\nChange it with /look app (the app's own setting), /look auto (sunrise to sunset), /look hours 7 19 (fixed hours light and dark start, 0 to 23), /look light, /look dark, /look glow on|off, or /look boxes match|flip. /look preview shows a full thread for 20 seconds.`
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    // Without its command the look still draws.
    await $.command
      .register({
        name: 'look',
        description: `${BRAND.name} look: follows the app's light or dark setting. /look app, auto (sunrise to sunset), hours 7 19, light, dark, glow on|off, boxes match|flip, preview`,
      })
      .catch(error => $.ui.log(String(error)))
    const now = await $.clock.now()
    scene = newScene(now)
    isDue = true
    takenAt = now
    tickAt = now
    // A first draw that fails must not take the timer below with it: the next tick draws it.
    await apply($, true).catch(error => $.ui.log(String(error)))

    // Once a minute: crosses into day or night on time, follows a change made
    // in another session, and catches up after the computer sleeps or travels.
    $.clock.every(60_000, async () => {
      await apply($).catch(error => $.ui.log(String(error)))
      await swapWhenDue($, await $.clock.now()).catch(error => $.ui.log(String(error)))
    })

    return next(e)
  })

  // A turn of the main thread keeps its cache warm from its start.
  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) {
      isDue = true
      await noteActivity($).catch(error => $.ui.log(String(error)))
      await apply($).catch(error => $.ui.log(String(error)))
    }

    return next(e)
  })

  // After each reply the thread has grown: note it, and let the glow follow.
  on('turn.complete', async ($, e, next) => {
    const result = await next(e)

    if (e.agentId === undefined) {
      await noteActivity($, e.usage).catch(error => $.ui.log(String(error)))
    }
    await apply($).catch(error => $.ui.log(String(error)))

    return result
  })

  on('command.run', { command: 'look' }, async ($, e) => {
    const words = e.args.trim().toLowerCase().split(/\s+/).filter(Boolean)
    const prefs = await readPrefs($)
    const first = words[0]

    if (first === undefined) {
      return { text: await describe($) }
    }

    if (first === 'preview') {
      previewUntil = (await $.clock.now()) + PREVIEW_MS
      await apply($)
      $.clock.after(PREVIEW_MS + 100, () => {
        void apply($).catch(error => $.ui.log(String(error)))
      })

      return { text: "For 20 seconds the backdrop is as strong as it gets, right before a thread is compacted. Then it goes back to this thread's own strength." }
    }

    if (first === 'auto' || first === 'sun') {
      await $.store.set(PREFS_KEY, { ...prefs, mode: 'auto', schedule: 'sun', autoChosen: true })
    } else if (MODES.includes(first as Mode)) {
      await $.store.set(PREFS_KEY, { ...prefs, mode: first as Mode })
    } else if (first === 'hours') {
      const lightFrom = Number(words[1])
      const darkFrom = Number(words[2])

      if (!isHour(lightFrom) || !isHour(darkFrom) || lightFrom === darkFrom) {
        return { text: 'Give two different hours from 0 to 23: when light starts, then when dark starts. For example /look hours 7 19.' }
      }
      await $.store.set(PREFS_KEY, { ...prefs, mode: 'auto', schedule: 'hours', lightFrom, darkFrom, autoChosen: true })
    } else if (first === 'glow' && (words[1] === 'on' || words[1] === 'off')) {
      await $.store.set(PREFS_KEY, { ...prefs, glow: words[1] === 'on' })
    } else if (first === 'boxes' && BOXES.includes(words[1] as Boxes)) {
      await $.store.set(PREFS_KEY, { ...prefs, boxes: words[1] as Boxes })
    } else {
      return { text: await describe($) }
    }

    await apply($, true)

    return { text: await describe($) }
  })

  // An edit in the prompt box. The event carries the words; nothing here looks at them, and the edit goes on untouched.
  on('prompt.edit', ($, e, next) => {
    void typed($).catch(error => $.ui.log(String(error), { to: 'debug' }))

    return next(e)
  })

  on('prompt.change', ($, e, next) => {
    const { kind } = e.origin

    if (kind === 'history' || kind === 'undo') {
      void typed($).catch(error => $.ui.log(String(error), { to: 'debug' }))
    } else if (kind === 'clear' && live.awake === 1) {
      live.awake = 0
      $.ui.invalidate('ui.render')
    }

    return next(e)
  })

  // The person's own sends only: a notification, a schedule or another thread's message lights nothing.
  on('prompt.submit', ($, e, next) => {
    const { kind } = e.origin

    if (!e.isMeta && (kind === 'composer' || kind === 'bridge' || kind === 'sdk')) {
      live.awake = 0
      live.sends = (live.sends + 1) % COUNT_TO
      $.ui.invalidate('ui.render')
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.plugin !== PLUGIN || !e.props.scene.startsWith(BRAND.sceneId)) {
      return next(e)
    }
    if (e.surface === 'mobile') {
      const { Svg } = $.ui.resolve(e)

      return <Svg source={sceneFor(live.full, 'mobile')} alt={BRAND.sceneAlt} />
    }
    const { Shader, Svg } = $.ui.resolve(e)
    const still = <Svg source={sceneFor(live.full, 'desktop')} alt={BRAND.sceneAlt} />

    // The app reads each file's name out of the source, so it is spelled out twice.
    return take === 0 ? (
      <Shader module="./backdrop.ts" values={{ ...live }}>
        {still}
      </Shader>
    ) : (
      <Shader module="./backdrop-again.ts" values={{ ...live }}>
        {still}
      </Shader>
    )
  })
}
