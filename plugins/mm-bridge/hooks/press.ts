// (0.7.120) Signed presses (send-path hardening H4, the injection audit's card press proof). The bridge holds one Ed25519 key per
// computer, registers its public half with OW once, and signs each press that stands for a person's go: a press of the card's box
// (`kind: "card"`), and a go the person typed after a printed page (`kind: "page"`, recognised as the send gate recognises it).
// OW stores each press and, once its mode is `enforce`, approves a package only with a fresh press for it. Until then (observe) a
// press that fails changes nothing: ⛔ no press call is ever a step before a go, and none waits longer than PRESS_TIMEOUT_MS.
//
// ⛔ The private key never leaves its file: not in card-signed.jsonl, a transcript note, a log line, a toast or a request to OW.
// The file is ~/.claude/mm-hooks/bridge-press.key, mode 0600 from the moment it exists (`umask 077`, published by a hard link,
// so a reader never meets it part written), never through a symlink and never another user's. `$.store` is no safer: it is one
// plain JSON file under the configuration directory that the rest of the bridge reads and writes all day. A file of its own lets
// the control tower's secret-read gate refuse a command that would print it, without refusing reads of the store.

import type { EngineInterface } from 'claude-code'

import { publicKeyOf, sign } from './ed25519'

/** Where the key lives, under the person's home. */
export const PRESS_KEY_FILE = '.claude/mm-hooks/bridge-press.key'
/** What every press's signed bytes begin with: the scheme and its version, then a line break, then the canonical press. */
export const PRESS_DOMAIN = 'mm-reply-press-v1\n'
/** The one notice of a key OW refuses for this device (409 `device_key_exists`), word for word (the dispatch for H4, 2026-12-08). */
export const PRESS_KEY_CONFLICT = "Your bridge's press key does not match OW's record for this device; card goes still work, but ask Rob to reset it."
/** ⛔ The longest a press may take: its POST's own timeout, and how long a card's go waits for it (card.tsx `pressBeside`). */
export const PRESS_TIMEOUT_MS = 3_000
/** How long a registration POST may take: it runs on its own, after a session has started, and nobody waits on it. */
const REGISTER_TIMEOUT_MS = 15_000
/** Sessions that start together try one registration between them: another waits this long after the last try. */
export const REGISTER_GAP_MS = 60_000
/** A key file is a few hundred bytes: anything larger is not ours. */
const KEY_MAX_BYTES = 4096
/** The store's record of the key OW took: `{ kid, device_id, at }`. */
export const PRESS_KEY_STORE = 'mm.pressKey'
/** The store's time of the last registration try, so sessions that start together do not all try. */
export const PRESS_KEY_TRY = 'mm.pressKeyTry'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
const SHA = /^[0-9a-f]{64}$/
const DEVICE = /^[A-Za-z0-9_-]{22}$/
const KID = /^bp1-[0-9a-f]{8}$/
const PRESS_ID = /^[A-Za-z0-9._:-]{1,128}$/

// ---------------------------------------------------------------- bytes

const hex = (bytes: Uint8Array): string => [...bytes].map(b => b.toString(16).padStart(2, '0')).join('')

/** Standard base64, padded. */
export function base64(bytes: Uint8Array): string {
  let s = ''
  for (const b of bytes) s += String.fromCharCode(b)
  return btoa(s)
}

/** Base64url, unpadded (RFC 4648 §5). */
export const base64url = (bytes: Uint8Array): string => base64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

/** Standard base64 to bytes; null for anything that is not. */
function fromBase64(text: unknown): Uint8Array | null {
  if (typeof text !== 'string' || !/^[A-Za-z0-9+/]*={0,2}$/.test(text)) return null
  try {
    return Uint8Array.from(atob(text), c => c.charCodeAt(0))
  } catch {
    return null
  }
}

const randomBytes = (n: number): Uint8Array => crypto.getRandomValues(new Uint8Array(n))

/** Code point order (Python's `sort_keys`), which UTF-16 order differs from past U+FFFF. */
function byCodePoint(a: string, b: string): number {
  const x = [...a]
  const y = [...b]
  for (let i = 0; i < Math.min(x.length, y.length); i++) {
    const d = (x[i] as string).codePointAt(0)! - (y[i] as string).codePointAt(0)!
    if (d !== 0) return d
  }
  return x.length - y.length
}

/**
 * The canonical JSON of a press (and the send-path spec's `canon`): every object's keys sorted by code point, no whitespace,
 * non-ASCII left raw, as `JSON.stringify` writes each value. The same bytes as Python's
 * `json.dumps(x, sort_keys=True, separators=(",", ":"), ensure_ascii=False)`.
 */
export function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(v => canonicalJson(v === undefined ? null : v)).join(',')}]`
  if (value && typeof value === 'object') {
    const o = value as Record<string, unknown>
    const keys = Object.keys(o).filter(k => o[k] !== undefined).sort(byCodePoint)
    return `{${keys.map(k => `${JSON.stringify(k)}:${canonicalJson(o[k])}`).join(',')}}`
  }
  return JSON.stringify(value) ?? 'null'
}

/** The exact text a press's signature is over: PRESS_DOMAIN, then its canonical JSON. */
export const pressMessage = (press: Press): string => `${PRESS_DOMAIN}${canonicalJson(press)}`

// ---------------------------------------------------------------- the key

/** This computer's press key. `seed` is the private key (RFC 8032's 32 bytes): it is never written anywhere but its file. */
export type PressKey = { deviceId: string; kid: string; publicKey: Uint8Array; seed: Uint8Array }

/** The key's id: `bp1-` and the first 8 hex of the SHA-256 of the raw public key. */
export async function kidOf(publicKey: Uint8Array): Promise<string> {
  return `bp1-${hex(new Uint8Array(await crypto.subtle.digest('SHA-256', publicKey))).slice(0, 8)}`
}

/** A key from its seed and device id (made once, then read back from the file). */
export async function keyFrom(seed: Uint8Array, deviceId: string): Promise<PressKey> {
  const publicKey = await publicKeyOf(seed)
  return { deviceId, kid: await kidOf(publicKey), publicKey, seed }
}

/**
 * Makes the key file, mode 0600 from its first byte: `umask 077`, the text written to a file of this shell's own (noclobber, so
 * never through a link already there), then published by `ln`, which refuses any name already taken (a file, a link, a session
 * that made one first) and never leaves a part-written key under the real name. The key goes in on standard input, never in the
 * command. Exit 17: a key was already there.
 */
const CREATE_KEY =
  'umask 077 && mkdir -p "$(dirname "$1")" || exit 2; if [ -e "$1" ] || [ -h "$1" ]; then exit 17; fi; ' +
  't="$1.$$.new"; (set -C; cat > "$t") || { rm -f "$t"; exit 3; }; ln "$t" "$1"; s=$?; rm -f "$t"; exit $s'

type KeyRead = PressKey | 'absent' | { refused: string }

/** The owner's uid and the permission bits of `path` (BSD `stat`, else GNU's); null when neither answers. */
async function ownerAndMode($: EngineInterface, path: string): Promise<{ uid: string; mode: number } | null> {
  for (const argv of [['stat', '-f', '%u %Lp', path], ['stat', '-c', '%u %a', path]]) {
    try {
      const r = await $.process.run(argv, { timeoutMs: 5_000 })
      const m = /^(\d+) ([0-7]{3,4})\s*$/.exec(r.stdout)
      if (r.exitCode === 0 && m) return { uid: m[1] as string, mode: parseInt(m[2] as string, 8) }
    } catch {
      // that stat is not here: try the other
    }
  }
  return null
}

async function myUid($: EngineInterface): Promise<string | null> {
  try {
    const r = await $.process.run(['id', '-u'], { timeoutMs: 5_000 })
    const uid = r.stdout.trim()
    return r.exitCode === 0 && /^\d+$/.test(uid) ? uid : null
  } catch {
    return null
  }
}

/**
 * The key in the file, `absent` when there is no file, or why it is refused. ⛔ A file that is a link, not a regular file, too
 * large, another user's, or not a key is refused and left as it is: never read through, never written over. One readable by
 * anyone else is closed to its owner (chmod 600) and kept.
 */
async function readKey($: EngineInterface, path: string): Promise<KeyRead> {
  let stat: { kind: string; size: number; isLink: boolean }
  try {
    stat = await $.fs.stat(path)
  } catch (err) {
    if (/ENOENT/.test(err instanceof Error ? err.message : String(err))) return 'absent'
    return { refused: 'its file could not be read' }
  }
  if (stat.isLink) return { refused: 'its file is a link' }
  if (stat.kind !== 'file' || stat.size <= 0 || stat.size > KEY_MAX_BYTES) return { refused: 'its file is not a key file' }
  const [owner, uid] = await Promise.all([ownerAndMode($, path), myUid($)])
  if (!owner || !uid) return { refused: 'its owner could not be checked' }
  if (owner.uid !== uid) return { refused: 'its file is another user\'s' }
  if (owner.mode & 0o077) {
    const r = await $.process.run(['chmod', '600', path], { timeoutMs: 5_000 }).catch(() => null)
    if (!r || r.exitCode !== 0) return { refused: 'its file is open to others and could not be closed' }
  }
  let j: Record<string, unknown>
  try {
    j = JSON.parse(await $.fs.read(path)) as Record<string, unknown>
  } catch {
    return { refused: 'its file is not a key file' }
  }
  const seed = fromBase64(j?.seed)
  if (!j || j.v !== 1 || j.alg !== 'ed25519' || !seed || seed.length !== 32 || typeof j.device_id !== 'string' || !DEVICE.test(j.device_id)) {
    return { refused: 'its file is not a key file' }
  }
  const key = await keyFrom(seed, j.device_id)
  // the public half and the id on file must be the seed's own
  if (j.public_key !== base64(key.publicKey) || j.kid !== key.kid) return { refused: 'its file does not hold one key' }
  return key
}

/** Reads the key, else makes it (another session may make it first: then that one is read). Null when there is none to use. */
async function loadOrCreate($: EngineInterface, path: string, note: (line: string) => Promise<void>): Promise<PressKey | null> {
  const first = await readKey($, path)
  if (first !== 'absent') {
    if ('refused' in first) await note(`press key not used: ${first.refused} (${path})`).catch(() => {})
    return 'refused' in first ? null : first
  }
  const made = await keyFrom(randomBytes(32), base64url(randomBytes(16)))
  const text = `${JSON.stringify({
    v: 1,
    alg: 'ed25519',
    device_id: made.deviceId,
    kid: made.kid,
    public_key: base64(made.publicKey),
    seed: base64(made.seed),
    created_at: new Date(await $.clock.now()).toISOString(),
  })}\n`
  let exit = -1
  try {
    exit = (await $.process.run(['/bin/sh', '-c', CREATE_KEY, 'mm-bridge-press-key', path], { stdin: text, timeoutMs: 10_000 })).exitCode
  } catch {
    // read below: a session that made it first, or none
  }
  // what is on disk now is the key, whoever made it
  const after = await readKey($, path)
  if (after === 'absent' || 'refused' in after) {
    await note(`press key not made: ${after === 'absent' ? `the file was not written (exit ${exit})` : after.refused} (${path})`).catch(() => {})
    return null
  }
  return after
}

/** One load a process: sessions of this computer share the file, and each process reads it once. */
const keys = new Map<string, Promise<PressKey | null>>()

/** This computer's press key, made the first time. Null when it cannot be used (and why is in the bridge's log). Never throws. */
export function pressKeyOf($: EngineInterface, home: string, note: (line: string) => Promise<void>): Promise<PressKey | null> {
  const path = `${home}/${PRESS_KEY_FILE}`
  let held = keys.get(path)
  if (!held) {
    held = loadOrCreate($, path, note)
      .catch(() => null)
      .then(k => {
        if (!k) keys.delete(path)
        return k
      })
    keys.set(path, held)
  }
  return held
}

/** For the tests: forget the keys this process read, as a new process would. */
export function forgetPressKeys(): void {
  keys.clear()
  conflict = false
}

// ---------------------------------------------------------------- OW

/** What a press call needs from the bridge: where OW is, its headers (the tracker token), the home, and the bridge's own log. */
export type PressDeps = {
  home: string
  ext: string
  headers: () => Promise<Record<string, string>>
  note: (line: string) => Promise<void>
}

/** (H4) OW refused this device's key in this session: no more tries, and its one notice is shown. */
let conflict = false

export type Registered = 'registered' | 'conflict' | 'absent' | 'failed' | 'waiting' | 'no-key'

/**
 * Registers the key's public half with OW once: `POST /bridge/press-key {device_id, kid, public_key}` with the tracker token.
 * 200 `{ok: true}` (registered now, or already) is kept in the store, so later sessions skip it. 409 `device_key_exists`: OW
 * holds another key for this device; PRESS_KEY_CONFLICT is shown once and this session tries no more. 404 (the route is not
 * live yet): nothing is said, and a later session tries again. Anything else goes in the bridge's log and is tried again later.
 * Never throws.
 */
export async function registerPressKey($: EngineInterface, deps: PressDeps): Promise<Registered> {
  try {
    if (conflict) return 'conflict'
    const key = await pressKeyOf($, deps.home, deps.note)
    if (!key) return 'no-key'
    const kept = (await $.store.get(PRESS_KEY_STORE)) as { kid?: unknown } | undefined
    if (kept && kept.kid === key.kid) return 'registered'
    const now = await $.clock.now()
    const tried = Number(await $.store.get(PRESS_KEY_TRY))
    if (Number.isFinite(tried) && now - tried >= 0 && now - tried < REGISTER_GAP_MS) return 'waiting'
    await $.store.set(PRESS_KEY_TRY, now)
    const r = await $.http.fetch(`${deps.ext}/bridge/press-key`, {
      method: 'POST',
      headers: { ...(await deps.headers()), 'Content-Type': 'application/json' },
      body: JSON.stringify({ device_id: key.deviceId, kid: key.kid, public_key: base64(key.publicKey) }),
      timeoutMs: REGISTER_TIMEOUT_MS,
    })
    if (r.status === 200) {
      let ok = false
      try {
        ok = (JSON.parse(r.text) as { ok?: unknown })?.ok === true
      } catch {
        // not OW's answer
      }
      if (ok) {
        await $.store.set(PRESS_KEY_STORE, { kid: key.kid, device_id: key.deviceId, at: new Date(now).toISOString() })
        return 'registered'
      }
    }
    if (r.status === 409 && /device_key_exists/.test(r.text)) {
      conflict = true
      $.ui.toast(PRESS_KEY_CONFLICT, { timeoutMs: 15_000 })
      await deps.note(`press key ${key.kid} refused by OW: another key is on record for this device (409 device_key_exists)`).catch(() => {})
      return 'conflict'
    }
    if (r.status === 404) return 'absent'
    await deps.note(`press key ${key.kid} not registered: HTTP ${r.status}`).catch(() => {})
    return 'failed'
  } catch (err) {
    await deps.note(`press key not registered: ${reason(err)}`).catch(() => {})
    return 'failed'
  }
}

/** A press, as signed: the canonical JSON of exactly these keys. */
export type Press = {
  v: 1
  kind: 'card' | 'page'
  package_id: string
  package_sha256: string
  page_sha256: string
  member: string
  device_id: string
  kid: string
  at: string
  nonce: string
}

export type PressInput = { kind: 'card' | 'page'; packageId: string; packageSha: string; pageSha: string; member: string }

/** The press for this go: the package as OW's page gave it, the page's hash, who pressed, this device, now, and a fresh nonce. */
export async function buildPress($: EngineInterface, key: PressKey, input: PressInput): Promise<Press> {
  return {
    v: 1,
    kind: input.kind,
    package_id: input.packageId,
    package_sha256: input.packageSha,
    page_sha256: input.pageSha,
    member: input.member,
    device_id: key.deviceId,
    kid: key.kid,
    at: new Date(await $.clock.now()).toISOString(),
    nonce: base64url(randomBytes(16)),
  }
}

/** The press's signature, base64url: Ed25519 over the UTF-8 bytes of `pressMessage(press)`. */
export async function signPress(key: PressKey, press: Press): Promise<string> {
  return base64url(await sign(key.seed, new TextEncoder().encode(pressMessage(press))))
}

const reason = (err: unknown): string => (err instanceof Error ? err.message : String(err)).replace(/\s+/g, ' ').slice(0, 160) || 'no reason given'

/**
 * Signs and posts one press: `POST /reply-package/press {press, sig}`. The press id OW answers on a 200, else null, with why in
 * the bridge's log (a route not live yet, a refusal, a timeout, no key, no member). ⛔ Never throws, and never takes longer than
 * PRESS_TIMEOUT_MS on the network: a caller races it with its own clock too (card.tsx `pressBeside`).
 */
export async function postPress($: EngineInterface, deps: PressDeps, input: PressInput): Promise<string | null> {
  const what = `${input.kind} press for package ${String(input.packageId).slice(0, 8)}`
  try {
    if (!UUID.test(input.packageId) || !SHA.test(input.packageSha) || !SHA.test(input.pageSha)) {
      await deps.note(`${what} not sent: no package or page hash`).catch(() => {})
      return null
    }
    if (!input.member) {
      await deps.note(`${what} not sent: the bridge does not know who is signed in yet`).catch(() => {})
      return null
    }
    const key = await pressKeyOf($, deps.home, deps.note)
    if (!key) {
      await deps.note(`${what} not sent: no press key on this computer`).catch(() => {})
      return null
    }
    const press = await buildPress($, key, input)
    const sig = await signPress(key, press)
    const r = await $.http.fetch(`${deps.ext}/reply-package/press`, {
      method: 'POST',
      headers: { ...(await deps.headers()), 'Content-Type': 'application/json' },
      body: JSON.stringify({ press, sig }),
      timeoutMs: PRESS_TIMEOUT_MS,
    })
    if (r.status === 200) {
      let id: unknown
      try {
        id = (JSON.parse(r.text) as { press_id?: unknown })?.press_id
      } catch {
        // no id
      }
      if (typeof id === 'string' && PRESS_ID.test(id)) return id
      await deps.note(`${what}: OW answered 200 with no press id`).catch(() => {})
      return null
    }
    await deps.note(`${what} not taken by OW: HTTP ${r.status}`).catch(() => {})
    return null
  } catch (err) {
    await deps.note(`${what} not sent: ${reason(err)}`).catch(() => {})
    return null
  }
}

// ---------------------------------------------------------------- the page go, as the send gate reads it
//
// ⛔ Mirrored from the control tower's global-config/hooks/send-gate.js (PACKAGE GO, CLOSE GO), at its commit 474dddf6 (2026-12-08): the go a person
// types after the whole page was printed. Change both together: a press the gate would not take as a go is a press for nothing,
// and a go the gate takes with no press is refused once OW enforces presses. The line numbers are send-gate.js's.

/** send-gate.js:4212 */
const PACKAGE_TAG = /\bPackage\s+`?([0-9a-f]{12})(?![0-9a-f])/gi
/** send-gate.js:4219, the page's last line */
const PAGE_CLOSE = /^[ \t]*One go (?:sends[ \t]+(?:all[ \t]+)?\d+[ \t]+items?(?:[ \t]+now[ \t]+and[ \t]+schedules[ \t]+\d+[ \t]+follow-ups?)?|schedules[ \t]+\d+[ \t]+follow-ups?|closes[ \t]+this[ \t]+package:[ \t]+no[ \t]+reply[ \t]+needed|(?:sends[ \t]+(?:1[ \t]+item|all[ \t]+\d+[ \t]+items)(?:[ \t]+and[ \t]+schedules[ \t]+\d+[ \t]+follow-ups?)?|schedules[ \t]+\d+[ \t]+follow-ups?),[ \t]+then[ \t]+closes[ \t]+this[ \t]+package[ \t]+with[ \t]+no[ \t]+reply)\.[ \t]+Package[ \t]+`?([0-9a-f]{12})`?\.[ \t]*$/gim
/** send-gate.js:4220 */
const PAGE_HEADS = [/^[ \t]*### Every question answered\?/m, /^[ \t]*### Their message\b/m]
/** send-gate.js:4223-4224 */
const PAGE_SCHEDULES = /\bschedules[ \t]+\d+[ \t]+follow-ups?\./i
const FOLLOWUPS_HEAD = /^[ \t]*### Follow-ups\b/m
/** send-gate.js:4226-4227 */
const PAGE_CLOSES = /\bcloses[ \t]+this[ \t]+package\b/i
const NO_REPLY_HEADS = [/^[ \t]*### Suggestion: no reply needed\b/m, /^[ \t]*### Proposed follow-ups\b/m]
/** send-gate.js:4232, 4248-4249, 4251 */
const EXACT_GO = /^send\s+package\s+`?([0-9a-f]{12})`?\s*[.!]?$/i
const EXACT_CLOSE = /^close\s+package\s+`?([0-9a-f]{12})`?\s*[.!]?$/i
const CLOSE_LABEL = /^close\s+with\s+no\s+reply\s*[.!]?$/i
const PAGE_CLOSE_ONLY = /^[ \t]*One go closes[ \t]+this[ \t]+package:[ \t]+no[ \t]+reply[ \t]+needed\./i
/** send-gate.js:4259-4261 */
const GO_WORDS = /\b(?:go|send|yes|approve|approved|ship\s+it|looks\s+good)\b/i
const CHANGE_WORDS = /\b(?:chang\w*|edit\w*|revis\w*|instead|but|fix(?:es|ed|ing)?|remov\w*|add(?:s|ed|ing)?|don['’]?t|not|no|nope|wait\w*|stop\w*|hold\w*|cancel\w*|never)\b|\b\w+n['’]t\b/i
const NOT_HUMAN_TEXT = /^(?:<command-name>|<command-message>|<command-args>|<local-command-|<cross-session-message|<task-notification>|<scheduled-task|<side-sessions-event|<bash-input>|<bash-stdout>|Another Claude session sent a message:)/i

/** The person's words as the gate reads them (send-gate.js:4314-4329 `humanText`): system reminders out, trimmed; null for none. */
export function humanSaid(text: string): string | null {
  const said = text.replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, '').trim()
  return said && !NOT_HUMAN_TEXT.test(said) ? said : null
}

/**
 * send-gate.js:4447-4463 `notAGo`: the same tests in the same order (the gate's reasons shortened, since nobody reads these): why
 * `said` is not a go for package `h12`, or null when it is one.
 */
function notAGo(said: string, h12: string, closeOnly: boolean): string | null {
  const close = EXACT_CLOSE.exec(said)
  if (close) {
    if ((close[1] as string).toLowerCase() !== h12) return 'another package'
    return closeOnly ? null : 'close words on a page that sends'
  }
  if (CLOSE_LABEL.test(said)) return closeOnly ? null : 'close words on a page that sends'
  const exact = EXACT_GO.exec(said)
  if (exact) return (exact[1] as string).toLowerCase() === h12 ? null : 'another package'
  if (said.length >= 300) return 'not a short go'
  if (said.includes('?')) return 'a question'
  if (CHANGE_WORDS.test(said)) return 'a change or a hold'
  const other = (said.match(/\b[0-9a-f]{12}\b/gi) || []).map(x => x.toLowerCase()).find(x => x !== h12)
  if (other) return 'another package'
  if (!GO_WORDS.test(said)) return 'not a go'
  return null
}

/**
 * Whether `said` could be a go for some package (`notAGo` before a package is known): a cheap test, so that a prompt that can be
 * no go never reads the transcript.
 */
export function goShaped(said: string): boolean {
  if (EXACT_CLOSE.test(said) || CLOSE_LABEL.test(said) || EXACT_GO.test(said)) return true
  return said.length < 300 && !said.includes('?') && !CHANGE_WORDS.test(said) && GO_WORDS.test(said)
}

/** send-gate.js:4511-4521 `pageOf`: the whole page in one assistant text block, `{ h12, end, closeOnly }` for its last line. */
function pageOf(text: string): { h12: string; end: number; closeOnly: boolean } | null {
  let page: { h12: string; end: number; closeOnly: boolean } | null = null
  for (const m of text.matchAll(PAGE_CLOSE)) {
    const before = text.slice(0, m.index)
    if (
      PAGE_HEADS.every(h => h.test(before)) &&
      (!PAGE_SCHEDULES.test(m[0]) || FOLLOWUPS_HEAD.test(before)) &&
      (!PAGE_CLOSES.test(m[0]) || NO_REPLY_HEADS.every(h => h.test(before)))
    ) {
      page = { h12: (m[1] as string).toLowerCase(), end: (m.index ?? 0) + m[0].length, closeOnly: PAGE_CLOSE_ONLY.test(m[0]) }
    }
  }
  return page
}

/**
 * The package whose page go `said` is, as the gate would clear it (send-gate.js:4524-4566 `packageGoRefusal`, with the go as the
 * person's last message and nothing printed after it yet), or null. `texts`: the thread's assistant text blocks before the go,
 * oldest first, each as one transcript line holds it. The last whole page before the go names the package; no other package's
 * tag may follow it, and the words must be a go for that page (`notAGo`, which also tells a close-only page's go).
 */
export function pageGoOf(texts: readonly string[], said: string): { h12: string; closeOnly: boolean } | null {
  let page: { h12: string; end: number; closeOnly: boolean } | null = null
  let pageAt = -1
  for (let i = 0; i < texts.length; i++) {
    const p = pageOf(texts[i] as string)
    if (p) {
      page = p
      pageAt = i
    }
  }
  if (!page) return null
  let lastTag: string | null = null
  const afterPage: string[] = []
  for (let i = 0; i < texts.length; i++) {
    for (const m of (texts[i] as string).matchAll(PACKAGE_TAG)) {
      const tag = (m[1] as string).toLowerCase()
      lastTag = tag
      if (i > pageAt || (i === pageAt && (m.index ?? 0) >= page.end)) afterPage.push(tag)
    }
  }
  // the last tag before the go is the page's own, and no other package's tag follows the page
  if (lastTag !== page.h12 || afterPage.some(t => t !== page.h12)) return null
  return notAGo(said, page.h12, page.closeOnly) === null ? { h12: page.h12, closeOnly: page.closeOnly } : null
}

const PACKAGE_ARG = /(?:package(?:[_ -]?id)?|\bcard)[\s"'=:]{1,4}([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\b/gi

/**
 * The package ids the thread's own tool calls named (`--package <id>`, `package_id=<id>`, `mm card <id>`), newest first, each once:
 * where the page it printed was read. `inputs`: the calls' inputs, oldest first.
 */
export function packageIdsIn(inputs: readonly unknown[]): string[] {
  const out: string[] = []
  for (let i = inputs.length - 1; i >= 0; i--) {
    let text = ''
    try {
      text = typeof inputs[i] === 'string' ? (inputs[i] as string) : JSON.stringify(inputs[i]) ?? ''
    } catch {
      continue
    }
    const found = [...text.matchAll(PACKAGE_ARG)].map(m => (m[1] as string).toLowerCase())
    for (let j = found.length - 1; j >= 0; j--) if (!out.includes(found[j] as string)) out.push(found[j] as string)
  }
  return out
}

/**
 * The thread's conversation as the page go reads it: its assistant text blocks, oldest first, and its tool calls' inputs, from
 * `$.session.messages({ as: 'api' })` (blocks intact, as the transcript stores them one a line).
 */
export function conversationOf(messages: unknown): { texts: string[]; inputs: unknown[] } {
  const texts: string[] = []
  const inputs: unknown[] = []
  if (!Array.isArray(messages)) return { texts, inputs }
  for (const m of messages as Array<{ role?: unknown; content?: unknown }>) {
    if (!m || m.role !== 'assistant') continue
    if (typeof m.content === 'string') {
      if (m.content) texts.push(m.content)
      continue
    }
    if (!Array.isArray(m.content)) continue
    for (const b of m.content as Array<{ type?: unknown; text?: unknown; input?: unknown }>) {
      if (b?.type === 'text' && typeof b.text === 'string' && b.text) texts.push(b.text)
      else if (b?.type === 'tool_use') inputs.push(b.input)
    }
  }
  return { texts, inputs }
}
