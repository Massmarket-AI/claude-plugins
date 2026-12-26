// Written by scripts/theme-backdrop-again.mjs from backdrop.ts. Edit that file, then run the script.
// The moving backdrop, played on the GPU over the still Svg that register.tsx draws. It holds no brand color and no
// limit of its own: it reads the six colors off the Svg's swatches, in the mode the app shows, and only ever mixes
// them. So a client edition changes the brand block alone, and the contrast test in tests/ covers all it can draw.
import {
  abs, buffer, clamp, composer, dt, exp, floor, fract, int, length, max, min, mix, mod, picture, pointers, px, scene, shader,
  size, smoothstep, step, still, time, unsigned, values, vec2, vec3, vec4, type Buffer,
} from 'claude-code/shader'

// `keys` and `sends` count up and wrap; `awake` is 1 from the first key to the send.
const set = values({ full: [0, 1], awake: [0, 1], keys: [0, 1023], sends: [0, 1023] })

// The swatches, bottom up: SWATCHES in register.tsx, in its order and size.
const paint = buffer({ size: [6, 1], filter: 'nearest' }, p => scene.sample(vec2(4 / 1600, (p.cell.x * 5 + 2.5) / 1000)))
const ink = (i: number): vec3 => paint.at(vec2(i, 0)).rgb

const fall = (seconds: number): number => exp(-dt / seconds)
const BASE = 0
const WARM = 1
const COOL = 2
const PAPER = 3
const DEEP = 4
const INK = 5

/** The grid's strength: GRID_OPACITY in register.tsx. backdrop-again.ts holds a hair more, the one line it differs in. */
const GRID = 0.0901

/** Whole counts passed since the last frame; none when the count wraps. The app eases a value, so it is read half way. */
const passed = (now: number, was: number): number => clamp(floor(now + 0.5) - floor(was + 0.5), 0, 3)

// Texel 0: typing energy, whether the box is in use, the send pulse, 1 once started. Texel 1: the last keys, sends and
// awake. Texel 2: the first three again, smoothed, which is what shows. Texel 3: the beat of the last key, sharp on
// purpose. The app empties these now and then, so an emptied one picks up where typing would have it.
const mood: Buffer = buffer({ size: [4, 1], float: 32, filter: 'nearest' }, p => {
  const a = mood.at(vec2(0, 0))
  const b = mood.at(vec2(1, 0))
  const c = mood.at(vec2(2, 0))
  const beat = mood.at(vec2(3, 0)).x
  const started = a.w > 0.5
  const using = step(0.5, set.awake)
  const typed = started ? passed(set.keys, b.x) : 0
  const sent = started ? passed(set.sends, b.y) : 0
  let inUse = started ? a.y : using

  for (const f of pointers) {
    if (f.down > 0.5 && f.age <= 0) {
      const at = vec2(f.at / size)
      const inside = at.x > composer.x && at.x < composer.z && at.y > composer.y && at.y < composer.w
      inUse = inside ? 1 : 0
    }
  }
  if (typed > 0) {
    inUse = 1
  }
  if (sent > 0 || (b.z > 0.5 && set.awake <= 0.5)) {
    inUse = 0
  }

  // Energy is the slow half: it builds over a handful of keys and spreads the shade. The beat is the quick half.
  const energy = started ? (a.x + (1 - a.x) * min(typed, 1) * 0.22) * fall(1.3) : using * 0.6
  const pulse = sent > 0 ? 1 : a.z * fall(0.4)

  if (p.cell.x < 0.5) {
    return vec4(sent > 0 ? 0 : energy, inUse, pulse, 1)
  }
  if (p.cell.x < 1.5) {
    return vec4(set.keys, set.sends, set.awake, 1)
  }
  if (p.cell.x < 2.5) {
    return started ? vec4(mix(energy, c.x, fall(0.2)), mix(inUse, c.y, fall(0.2)), mix(pulse, c.z, fall(0.07)), 1) : vec4(energy, inUse, 0, 1)
  }

  return vec4(typed > 0 ? 1 : beat * fall(0.08), 0, 0, 1)
})

// Where the mouse is, trailing a little, and how much it stirs: up as it moves, gone within a second.
const wake: Buffer = buffer({ size: [1, 1], float: 32, filter: 'nearest' }, () => {
  const old = wake.at(vec2(0, 0))
  let at = vec2(old.xy)
  let speed = 0

  for (const f of pointers) {
    if (f.gone <= 0) {
      at = vec2(f.at)
      speed = max(speed, length(vec2(f.at - f.was)) / max(dt, 0.004))
    }
  }
  const push = smoothstep(20, 500, speed)
  const stir = mix(push, old.z, push > old.z ? fall(0.12) : fall(0.3))
  const trail = old.z < 0.02 ? at : vec2(mix(at, old.xy, fall(0.09)))

  return vec4(trail, stir, 1)
})

const hash = (x: int, y: int, z: int): number => {
  let h = int(x * 374761393 + y * 668265263 + z * 1274126177)
  h = int((h ^ (h >>> 13)) * 1103515245)
  h = int((h ^ (h >>> 16)) * 1540483477)

  return unsigned(int(h ^ (h >>> 15))) / 4294967296
}

/** Smooth noise, 0 to 1. Its third axis is time, which never comes round again. */
const noise = (x: number, y: number, z: number): number => {
  const f = vec3(fract(vec3(x, y, z)))
  const s = vec3(f * f * f * (f * (f * 6 - 15) + 10))
  const i = int(floor(x))
  const j = int(floor(y))
  const k = int(floor(z))
  const low = mix(
    mix(hash(i, j, k), hash(int(i + 1), j, k), s.x),
    mix(hash(i, int(j + 1), k), hash(int(i + 1), int(j + 1), k), s.x),
    s.y,
  )
  const high = mix(
    mix(hash(i, j, int(k + 1)), hash(int(i + 1), j, int(k + 1)), s.x),
    mix(hash(i, int(j + 1), int(k + 1)), hash(int(i + 1), int(j + 1), int(k + 1)), s.x),
    s.y,
  )

  return mix(low, high, s.z)
}

// The shade the mouse has dragged along: laid down where it moves, spread a little, gone in about two seconds.
const drag: Buffer = buffer({ scale: 0.05, float: 16 }, p => {
  const m = wake.at(vec2(0, 0))
  const away = vec2(p.point - m.xy)
  const by = vec2(24 / size)
  const old =
    drag.sample(p.uv).x * 0.6 +
    (drag.sample(vec2(p.uv + vec2(by.x, 0))).x + drag.sample(vec2(p.uv - vec2(by.x, 0))).x + drag.sample(vec2(p.uv + vec2(0, by.y))).x + drag.sample(vec2(p.uv - vec2(0, by.y))).x) * 0.1
  const laid = exp(-(away.x * away.x + away.y * away.y) / 12100) * m.z * (1 - still)

  return vec4(min(1, old * fall(0.9) + (1 - old) * laid * min(1, dt * 5)), 0, 0, 1)
})

// The hero's gradient (src/lib/mesh-gradient.ts on the site): cream, a warm tone, a gray and its darkest shade, each
// by its own slow noise. Measured in points, not shares of the window as on the site, so a narrow pane between two
// side panels still holds several masses. Drawn small, since nothing in it is sharp.
const flow = buffer({ scale: 0.1, float: 16 }, p => {
  const t = time * 0.065 * (1 - still)
  const m = wake.at(vec2(0, 0))
  const away = vec2(p.point - m.xy)
  const near = exp(-(away.x * away.x + away.y * away.y) / 32400) * m.z
  const q = vec2((p.point - away * near * 0.5) / 400)
  const bend = vec2(noise(q.x * 0.8, q.y * 0.8, t) - 0.5, noise(q.x * 0.8 + 31, q.y * 0.8 + 11, t * 0.9) - 0.5)
  const w = vec2(q + bend * 0.9)
  const warm = smoothstep(0.2, 0.8, noise(w.x + 5, w.y - t * 0.6, t * 1.1))
  const cool = smoothstep(0.24, 0.76, noise(w.x * 1.2 + t * 0.5, w.y * 1.2 + 47, t))
  const paper = smoothstep(0.5, 0.8, noise(w.x + 83, w.y + 29, t * 0.8))
  // Two sizes of smoke laid over each other, so its edges stay soft and no patch goes flat.
  const black = noise(w.x * 0.95 - t * 0.5, w.y * 0.95 + 61, t * 0.9) * 0.6 + noise(w.x * 1.8 + 17, w.y * 1.8 - t * 0.7, t * 1.2 + 9) * 0.4

  return vec4(warm, cool, paper, black)
})

/** How far a point is outside a rounded box, in points; below 0 inside it. */
const outside = (at: vec2, low: vec2, high: vec2): number => {
  const half = vec2((high - low) / 2)
  const r = min(18, min(half.x, half.y))
  const d = vec2(abs(vec2(at - (low + high) / 2)) - half + r)

  return length(vec2(max(d, 0))) + min(max(d.x, d.y), 0) - r
}

const show = picture(p => {
  const feel = mood.at(vec2(2, 0))
  const beat = mood.at(vec2(3, 0)).x
  const f = flow.sample(p.uv)
  const ink7 = ink(INK)
  const deep = ink(DEEP)

  let c = vec3(mix(ink(BASE), ink(WARM), f.x * 0.9))
  c = vec3(mix(c, ink(PAPER), f.z * 0.7))
  c = vec3(mix(c, ink(COOL), f.y * mix(0.35, 0.65, set.full)))

  // The black: as much of it as the hero has in a fresh thread, most of the window at the line, and wherever the mouse
  // drags it.
  // At its strongest it is the hero's darkest shade, the most that keeps words on it at 7:1.
  // Straight, not eased, so it only just reaches its strongest at the heart of a mass and never lies flat.
  const black = clamp((f.w - mix(0.27, 0.13, set.full)) / 0.52, 0, 1)
  const pulled = drag.sample(p.uv).x
  c = vec3(mix(c, deep, clamp(black + pulled * (1 - black), 0, 1)))

  // Around the prompt box, not its border, which the app keeps to itself.
  const low = vec2(composer.xy * size)
  const high = vec2(composer.zw * size)
  const d = outside(p.point, low, high)
  const has = step(40, high.x - low.x) * step(d, 260)
  const out = max(d, 0)
  // Wide and slow: a shade that spreads as you type and jumps out on a send. No darker than the black above.
  const spread = max(feel.y * (0.45 + feel.x * 0.5) * exp(-out / (26 + 54 * feel.x)), feel.z * exp(-out / 150))
  c = vec3(mix(c, deep, has * min(spread, 1)))

  // The hero's grid, 64 points a cell from the middle of the window. It holds still: only the black moves over it.
  const cell = vec2(abs(mod(vec2(p.point - size / 2), 64) - 32))
  const line = smoothstep(31.5 - px, 31.5, max(cell.x, cell.y))
  c = vec3(mix(c, ink7, line * GRID))

  // Narrow and quick: a rim in ink that hugs the box, there while the box is in use, and beats on every key. The beat
  // keeps within 7 points: many beats a second over a wider band would count as flashing, which the app stops.
  const rim = feel.y * (0.36 + feel.x * 0.08) * exp(-out / 4.5)
  const hit = beat * (1 - smoothstep(3, 7, out))
  const send = feel.z * exp(-out / 13)
  // None of it inside the box, where the words being typed are.
  const edgeOn = smoothstep(-3, -1, d)
  c = vec3(mix(c, ink7, has * edgeOn * min(max(rim, max(hit * 0.95, send)), 1)))

  // Under one step of 8-bit color: it keeps the slow night gradients from banding.
  const grain = (hash(int(p.pixel.x), int(p.pixel.y), int(7)) - 0.5) / 255
  // The Svg shows until its colors are in, then the moving scene fades up over it.
  const alpha = paint.at(vec2(0, 0)).a * smoothstep(0, 0.8, time)

  return vec4((c + grain) * alpha, alpha)
})

export default shader({ fps: 30, passes: [paint, mood, wake, drag, flow, show] })
