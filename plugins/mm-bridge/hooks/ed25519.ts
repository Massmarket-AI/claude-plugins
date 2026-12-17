// (0.7.120) Ed25519 (RFC 8032), for the bridge's signed presses (press.ts). A hooks module has no Node: `crypto.subtle` answers
// `digest` alone, so the curve is done here with BigInt and SHA-512 is the environment's. Pure: no `$`, no state, no I/O.
//
// Not constant time (BigInt arithmetic never is). The key it signs with is one device's proof that a person pressed a card or typed
// a go, checked by OW beside everything else a go needs; a local process that could time these calls could read the key file anyway.
// hooks/press.test.ts holds RFC 8032's own vectors and one signed by node:crypto, byte for byte.

const P = (1n << 255n) - 19n
const N = (1n << 252n) + 27742317777372353535851937790883648493n
const D = 37095705934669439343138083508754565189542113879843219016388785533085940283555n
const SQRT_M1 = 19681161376707505956807079304988542015446066515923890162744021073123829784752n
const GX = 15112221349535400772501151409588531511454012693041857206046113283949847762202n
const GY = 46316835694926478169428394003475163141307993866256225615783033603165251855960n

/** A point in extended coordinates (X, Y, Z, T), x = X/Z, y = Y/Z, xy = T/Z. */
type Point = readonly [bigint, bigint, bigint, bigint]

const mod = (a: bigint, m: bigint = P): bigint => {
  const r = a % m
  return r >= 0n ? r : r + m
}

function pow(base: bigint, exp: bigint, m: bigint = P): bigint {
  let r = 1n
  let b = mod(base, m)
  let e = exp
  while (e > 0n) {
    if (e & 1n) r = (r * b) % m
    b = (b * b) % m
    e >>= 1n
  }
  return r
}

const inv = (a: bigint): bigint => pow(a, P - 2n)

const ZERO: Point = [0n, 1n, 1n, 0n]
const BASE: Point = [GX, GY, 1n, mod(GX * GY)]

/** RFC 8032 5.1.4: the unified addition for a = -1, complete on this curve, so it doubles too. */
function add(p: Point, q: Point): Point {
  const [x1, y1, z1, t1] = p
  const [x2, y2, z2, t2] = q
  const a = mod((y1 - x1) * (y2 - x2))
  const b = mod((y1 + x1) * (y2 + x2))
  const c = mod(t1 * 2n * D * t2)
  const d = mod(z1 * 2n * z2)
  const e = b - a
  const f = d - c
  const g = d + c
  const h = b + a
  return [mod(e * f), mod(g * h), mod(f * g), mod(e * h)]
}

function multiply(p: Point, scalar: bigint): Point {
  let r = ZERO
  let q = p
  let n = scalar
  while (n > 0n) {
    if (n & 1n) r = add(r, q)
    q = add(q, q)
    n >>= 1n
  }
  return r
}

/** Little-endian bytes to a number. */
function numberOf(bytes: Uint8Array): bigint {
  let n = 0n
  for (let i = bytes.length - 1; i >= 0; i--) n = (n << 8n) | BigInt(bytes[i] as number)
  return n
}

/** A number to `length` little-endian bytes. */
function bytesOf(n: bigint, length: number): Uint8Array {
  const out = new Uint8Array(length)
  let v = n
  for (let i = 0; i < length; i++) {
    out[i] = Number(v & 0xffn)
    v >>= 8n
  }
  return out
}

/** RFC 8032 5.1.2: y, little-endian, with x's low bit in the top bit. */
function encode(p: Point): Uint8Array {
  const zi = inv(p[2])
  const x = mod(p[0] * zi)
  const y = mod(p[1] * zi)
  const out = bytesOf(y, 32)
  if (x & 1n) out[31] = (out[31] as number) | 0x80
  return out
}

/** RFC 8032 5.1.3; null for bytes that are no point. */
function decode(bytes: Uint8Array): Point | null {
  if (bytes.length !== 32) return null
  const c = bytes.slice()
  const sign = ((c[31] as number) >> 7) & 1
  c[31] = (c[31] as number) & 0x7f
  const y = numberOf(c)
  if (y >= P) return null
  const y2 = mod(y * y)
  const u = mod(y2 - 1n)
  const v = mod(D * y2 + 1n)
  const v3 = mod(v * v * v)
  let x = mod(u * v3 * pow(mod(u * v3 * v3 * v), (P - 5n) / 8n))
  const vx2 = mod(v * x * x)
  if (vx2 !== u) {
    if (vx2 !== mod(-u)) return null
    x = mod(x * SQRT_M1)
  }
  if (x === 0n && sign === 1) return null
  if (Number(x & 1n) !== sign) x = P - x
  return [x, y, 1n, mod(x * y)]
}

function concat(...parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0))
  let at = 0
  for (const p of parts) {
    out.set(p, at)
    at += p.length
  }
  return out
}

async function sha512(...parts: Uint8Array[]): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest('SHA-512', concat(...parts)))
}

/** RFC 8032 5.1.5: the secret scalar (clamped) and the prefix, from the 32-byte seed. */
async function expand(seed: Uint8Array): Promise<{ scalar: bigint; prefix: Uint8Array }> {
  if (seed.length !== 32) throw new Error('an Ed25519 seed is 32 bytes')
  const h = await sha512(seed)
  const a = h.slice(0, 32)
  a[0] = (a[0] as number) & 248
  a[31] = ((a[31] as number) & 127) | 64
  return { scalar: numberOf(a), prefix: h.slice(32) }
}

/** The 32-byte public key of a 32-byte seed. */
export async function publicKeyOf(seed: Uint8Array): Promise<Uint8Array> {
  const { scalar } = await expand(seed)
  return encode(multiply(BASE, scalar))
}

/** RFC 8032 5.1.6: the 64-byte signature of `message` under `seed`. */
export async function sign(seed: Uint8Array, message: Uint8Array): Promise<Uint8Array> {
  const { scalar, prefix } = await expand(seed)
  const publicKey = encode(multiply(BASE, scalar))
  const r = mod(numberOf(await sha512(prefix, message)), N)
  const R = encode(multiply(BASE, r))
  const k = mod(numberOf(await sha512(R, publicKey, message)), N)
  const S = mod(r + k * scalar, N)
  return concat(R, bytesOf(S, 32))
}

/** RFC 8032 5.1.7 (cofactorless): whether `signature` is `publicKey`'s over `message`. For the tests, and never throws. */
export async function verify(publicKey: Uint8Array, message: Uint8Array, signature: Uint8Array): Promise<boolean> {
  if (publicKey.length !== 32 || signature.length !== 64) return false
  const A = decode(publicKey)
  const R = decode(signature.slice(0, 32))
  const S = numberOf(signature.slice(32))
  if (!A || !R || S >= N) return false
  const k = mod(numberOf(await sha512(signature.slice(0, 32), publicKey, message)), N)
  const left = encode(multiply(BASE, S))
  const right = encode(add(R, multiply(A, k)))
  return left.every((b, i) => b === right[i])
}
