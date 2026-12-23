// The moving backdrop, played on the GPU over the still Svg that register.tsx draws. It holds no brand color and no
// limit of its own: it reads the eight colors off the Svg's swatches, in the mode the app shows, and only ever mixes
// them. So a client edition changes the brand block alone, and the contrast test in tests/ covers all it can draw.
import {
  abs, buffer, clamp, composer, dt, exp, floor, fract, int, length, max, min, mix, mod, picture, pointers, px, scene, shader,
  size, smoothstep, step, still, time, unsigned, values, vec2, vec3, vec4, type Buffer,
} from 'claude-code/shader'

// `keys` and `sends` count up and wrap; `awake` is 1 from the first key to the send.
const set = values({ full: [0, 1], awake: [0, 1], keys: [0, 1023], sends: [0, 1023] })

// The swatches, bottom up: SWATCHES in register.tsx, in its order and size.
const paint = buffer({ size: [8, 1], filter: 'nearest' }, p => scene.sample(vec2(4 / 1600, (p.cell.x * 5 + 2.5) / 1000)))
const ink = (i: number): vec3 => paint.at(vec2(i, 0)).rgb

const fall = (seconds: number): number => exp(-dt / seconds)

/** Whole counts passed since the last frame; none when the count wraps. The app eases a value, so it is read half way. */
const passed = (now: number, was: number): number => clamp(floor(now + 0.5) - floor(was + 0.5), 0, 3)

// Texel 0: typing energy, whether the box is in use, the send pulse, 1 once started. Texel 1: the last keys, sends and
// awake. Texel 2: the first three again, smoothed, which is what shows. An emptied buffer starts over quietly.
const mood: Buffer = buffer({ size: [3, 1], float: 32, filter: 'nearest' }, p => {
  const a = mood.at(vec2(0, 0))
  const b = mood.at(vec2(1, 0))
  const c = mood.at(vec2(2, 0))
  const started = a.w > 0.5
  const typed = started ? passed(set.keys, b.x) : 0
  const sent = started ? passed(set.sends, b.y) : 0
  let inUse = started ? a.y : step(0.5, set.awake)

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

  // Each lift is a share of what is left, so fast typing settles at a level and doesn't flicker.
  const energy = (a.x + (1 - a.x) * min(typed, 1) * 0.4) * fall(1)
  const pulse = sent > 0 ? 1 : a.z * fall(0.45)

  if (p.cell.x < 0.5) {
    return vec4(sent > 0 ? 0 : energy, inUse, pulse, 1)
  }
  if (p.cell.x < 1.5) {
    return vec4(set.keys, set.sends, set.awake, 1)
  }

  return vec4(mix(energy, c.x, fall(0.25)), mix(inUse, c.y, fall(0.3)), mix(pulse, c.z, fall(0.09)), 1)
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

// How much of each tone, and of the deep shade, lies where. Drawn small, since nothing in it is sharp. Measured in
// points, not shares of the window, so a narrow pane between two side panels still holds several colors.
const flow = buffer({ scale: 0.1, float: 16 }, p => {
  const t = time * 0.05 * (1 - still)
  const m = wake.at(vec2(0, 0))
  const away = vec2(p.point - m.xy)
  const near = exp(-(away.x * away.x + away.y * away.y) / 32400) * m.z
  const q = vec2((p.point - away * near * 0.45) / 430)
  const bend = vec2(noise(q.x * 0.8, q.y * 0.8, t) - 0.5, noise(q.x * 0.8 + 31, q.y * 0.8 + 11, t * 0.9) - 0.5)
  const w = vec2(q + bend * 1.9)
  const one = smoothstep(0.24, 0.84, noise(w.x + 5, w.y - t * 0.6, t * 1.1))
  const two = smoothstep(0.2, 0.74, noise(w.x * 1.2 + t * 0.5, w.y * 1.2 + 47, t))
  const three = smoothstep(0.3, 0.8, noise(w.x + 83, w.y + 29, t * 0.8))
  const shade = smoothstep(0.2, 0.76, noise(w.x * 0.8 - t * 0.4, w.y * 0.8 + 61, t * 0.9))

  return vec4(one, (1 - one) * two, (1 - one) * (1 - two) * three, shade)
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
  const m = wake.at(vec2(0, 0))
  const away = vec2(p.point - m.xy)
  const near = exp(-(away.x * away.x + away.y * away.y) / 25600) * m.z
  const f = flow.sample(p.uv)
  const base = ink(0)
  const glow = ink(4)
  const deep = ink(5)

  // The mesh: quiet in a fresh thread, whole at the line; the mouse brings some of it out early.
  const depth = min(1, mix(0.75, 1, set.full) + near * 0.25)
  let c = vec3(base + ((ink(1) - base) * f.x + (ink(2) - base) * f.y + (ink(3) - base) * f.z) * depth)

  // The deep shade: none in a fresh thread, whole in places at the line. The third tone keeps clear of it, so the
  // scene gains contrast as it fills and doesn't go flat.
  const heat = clamp(set.full * mix(0.3, 1, f.w) * (1 - f.z * 0.85) * (1 + near * 0.25), 0, 1)
  c = vec3(mix(c, deep, heat))

  c = vec3(mix(c, glow, near * 0.3))

  // The hero's grid, 64 points a cell from the middle of the window, a hairline that gives a little under the mouse.
  const cell = vec2(abs(mod(vec2(p.point - size / 2 - away * near * 0.06), 64) - 32))
  const line = smoothstep(31.5 - px, 31.5, max(cell.x, cell.y))
  c = vec3(mix(c, ink(6), line * (1 - heat * 0.4)))

  // Around the prompt box, not its border, which the app keeps to itself.
  const low = vec2(composer.xy * size)
  const high = vec2(composer.zw * size)
  const d = outside(p.point, low, high)
  const has = step(40, high.x - low.x) * step(d, 260)
  const out = max(d, 0)
  // A rim that hugs the box inside a soft ring. While you type the rim is all but gone 12 points out;
  // a send throws it about three times as far, for well under a second.
  const lit = feel.y * (0.35 + feel.x * 0.35)
  c = vec3(mix(c, deep, has * max(lit * exp(-out / (30 + 22 * feel.x)), feel.z * exp(-out / 110))))
  c = vec3(mix(c, ink(7), has * max(lit * exp(-out / 5), feel.z * exp(-out / 12))))

  // Under one step of 8-bit color: it keeps the slow night gradients from banding.
  const grain = (hash(int(p.pixel.x), int(p.pixel.y), int(7)) - 0.5) / 255
  // The Svg shows until its colors are in, then the moving scene fades up over it.
  const alpha = paint.at(vec2(0, 0)).a * smoothstep(0, 0.8, time)

  return vec4((c + grain) * alpha, alpha)
})

export default shader({ fps: 30, passes: [paint, mood, wake, flow, show] })
