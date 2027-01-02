import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'

import { publicKeyOf, sign, verify } from './ed25519'
import { ME, fakeApp, hooks, mm, next, pid } from './fake-app.test-helper'
import {
  PRESS_DOMAIN, PRESS_KEY_CONFLICT, PRESS_KEY_STORE, PRESS_TIMEOUT_MS, REGISTER_GAP_MS, base64, base64url, canonicalJson, conversationOf,
  forgetPressKeys, goShaped, humanSaid, kidOf, packageIdsIn, pageGoOf, postPress, pressKeyOf, pressMessage, registerPressKey, type Press,
} from './press'
import { EXT, KEY_PATH, PRESS_HOME, PRESS_NOW, UID, pressWorld } from './press-fake.test-helper'
import type { Feed } from './queue'
import { pagePressSettled } from './register'
import { world } from './register-world.test-helper'

const fromHex = (h: string) => Uint8Array.from(h.match(/../g) ?? [], b => parseInt(b, 16))
const toHex = (b: Uint8Array) => [...b].map(x => x.toString(16).padStart(2, '0')).join('')
const fromB64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4)), c => c.charCodeAt(0))
const utf8 = (s: string) => new TextEncoder().encode(s)

/** Seed 00 01 .. 1f: the fixed vector's key. Its public key and the signature below were made by node:crypto (2026-12-08). */
const SEED = Uint8Array.from({ length: 32 }, (_, i) => i)
const SEED_PUBLIC = 'A6EHv/POEL4dcN0Y50vAmWfk1jCbpQ1fHdyGZBJVMbg='
const SEED_KID = 'bp1-56475aa7'
/** A press with its keys out of order: the canonical bytes put them in order. */
const FIXED_PRESS = {
  nonce: 'EBESExQVFhcYGRobHB0eHw',
  page_sha256: 'b'.repeat(64),
  v: 1,
  member: 'builder@massmarket.ai',
  at: '2026-12-08T13:14:30.935Z',
  kind: 'card',
  kid: SEED_KID,
  package_sha256: `0a1b2c3d4e5f${'a'.repeat(52)}`,
  device_id: 'AAECAwQFBgcICQoLDA0ODw',
  package_id: '0a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d',
} as unknown as Press
const FIXED_MESSAGE =
  'mm-reply-press-v1\n{"at":"2026-12-08T13:14:30.935Z","device_id":"AAECAwQFBgcICQoLDA0ODw","kid":"bp1-56475aa7","kind":"card","member":"builder@massmarket.ai","nonce":"EBESExQVFhcYGRobHB0eHw","package_id":"0a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d","package_sha256":"0a1b2c3d4e5faaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","page_sha256":"bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb","v":1}'
const FIXED_SIG = 'pVfdoxP9LxFinDdbCFxGmr0xEzzJmmZ5RI5qAoKZlraSsY4PS2_dbQzVmxzCHr7EAiC0VnNX6zpfada7iYTsDQ'

const PKG = '0a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d'
const SHA = `0a1b2c3d4e5f${'c'.repeat(52)}`
const H12 = SHA.slice(0, 12)
const PAGE_SHA = 'd'.repeat(64)

describe('0.7.120 Ed25519 (RFC 8032), done here since a hooks module has no node:crypto', () => {
  test('RFC 8032 7.1 tests 1 and 2: the public key and the signature, byte for byte', async () => {
    const one = fromHex('9d61b19deffd5a60ba844af492ec2cc44449c5697b326919703bac031cae7f60')
    expect(toHex(await publicKeyOf(one))).toBe('d75a980182b10ab7d54bfed3c964073a0ee172f3daa62325af021a68f707511a')
    expect(toHex(await sign(one, new Uint8Array()))).toBe('e5564300c360ac729086e2cc806e828a84877f1eb8e5d974d873e065224901555fb8821590a33bacc61e39701cf9b46bd25bf5f0595bbe24655141438e7a100b')
    const two = fromHex('4ccd089b28ff96da9db6c346ec114e0f5b8a319f35aba624da8cf6ed4fb8a6fb')
    expect(toHex(await publicKeyOf(two))).toBe('3d4017c3e843895a92b70aa74d1b7ebc9c982ccf2ec4968cc0cd55f12af4660c')
    expect(toHex(await sign(two, fromHex('72')))).toBe('92a009a9f0d4cab8720e820b5f642540a2b27b5416503f8fb3762223ebdb69da085ac1e43e15996e458f3613d0f11d8c387b2eaeb4302aeeb00d291612bb0c00')
  })

  test('the fixed press, signed here, is the signature node:crypto made of the same bytes, and verifies; a changed byte does not', async () => {
    expect(base64(await publicKeyOf(SEED))).toBe(SEED_PUBLIC)
    expect(await kidOf(await publicKeyOf(SEED))).toBe(SEED_KID)
    const sig = await sign(SEED, utf8(FIXED_MESSAGE))
    expect(base64url(sig)).toBe(FIXED_SIG)
    expect(await verify(await publicKeyOf(SEED), utf8(FIXED_MESSAGE), sig)).toBe(true)
    expect(await verify(await publicKeyOf(SEED), utf8(FIXED_MESSAGE.replace('"v":1', '"v":2')), sig)).toBe(false)
  })
})

describe('0.7.120 canonical bytes: what a press signature is over', () => {
  test('fixed vector: a press with its keys out of order is "mm-reply-press-v1\\n" and its keys in order, no whitespace', () => {
    expect(PRESS_DOMAIN).toBe('mm-reply-press-v1\n')
    expect(pressMessage(FIXED_PRESS)).toBe(FIXED_MESSAGE)
  })

  test('the same bytes as Python json.dumps(sort_keys=True, separators=(",", ":"), ensure_ascii=False): nested, non-ASCII raw, code point order', () => {
    const value = { b: [1, { é: 'ü', a: null }], a: '\u{1D11E}', '￿': 1, '\u{1F600}': 2 }
    // Python 3.9's output for the same value: U+FFFF sorts before U+1F600, which UTF-16 order would put first
    expect(canonicalJson(value)).toBe('{"a":"\u{1D11E}","b":[1,{"a":null,"é":"ü"}],"￿":1,"\u{1F600}":2}')
  })
})

describe('0.7.120 the press key: made once, mode 0600, never through a link, never another user\'s', () => {
  test('the first use makes it with umask 077 and an exclusive link; the private key goes on standard input, never in the command or a log', async () => {
    forgetPressKeys()
    const w = pressWorld()
    const key = await pressKeyOf(w.$, PRESS_HOME, w.deps.note)
    expect(key).not.toBeNull()
    const made = w.runs.filter(r => r.argv[0] === '/bin/sh')
    expect(made).toHaveLength(1)
    expect(made[0]?.argv.slice(3)).toEqual(['mm-bridge-press-key', KEY_PATH])
    expect(made[0]?.argv[2]).toMatch(/^umask 077 /)
    const file = w.files.get(KEY_PATH)
    expect(file?.mode).toBe(0o600)
    const j = JSON.parse(file?.text ?? '{}') as Record<string, string>
    expect(j.v as unknown).toBe(1)
    expect(j.alg).toBe('ed25519')
    expect(j.device_id).toMatch(/^[A-Za-z0-9_-]{22}$/)
    expect(fromB64url(j.device_id as string)).toHaveLength(16)
    expect(j.kid).toMatch(/^bp1-[0-9a-f]{8}$/)
    expect(j.kid).toBe(await kidOf(key!.publicKey))
    expect(j.public_key).toBe(base64(await publicKeyOf(key!.seed)))
    // the seed is in the file and on stdin, and nowhere else
    const seed = j.seed as string
    expect(made[0]?.stdin).toContain(seed)
    expect(JSON.stringify(w.runs.map(r => r.argv))).not.toContain(seed)
    expect(JSON.stringify(w.notes)).not.toContain(seed)
    expect(JSON.stringify(w.posts)).not.toContain(seed)
  })

  test('a new process reads the same key back and makes none; a key another session made first is the one used', async () => {
    forgetPressKeys()
    const w = pressWorld()
    const first = await pressKeyOf(w.$, PRESS_HOME, w.deps.note)
    forgetPressKeys()
    const again = await pressKeyOf(w.$, PRESS_HOME, w.deps.note)
    expect(again?.kid).toBe(first?.kid)
    expect(again?.deviceId).toBe(first?.deviceId)
    expect(w.runs.filter(r => r.argv[0] === '/bin/sh')).toHaveLength(1)
    // another session's key lands between this one's read and its own write: its write is refused (17) and that key is read
    forgetPressKeys()
    const other = pressWorld()
    const theirs = JSON.parse(JSON.stringify({ v: 1, alg: 'ed25519', device_id: 'AAECAwQFBgcICQoLDA0ODw', kid: SEED_KID, public_key: SEED_PUBLIC, seed: base64(SEED), created_at: 'x' }))
    const stat = (other.$ as unknown as { fs: { stat: (p: string) => Promise<unknown> } }).fs.stat
    let first_ = true
    ;(other.$ as unknown as { fs: { stat: (p: string) => Promise<unknown> } }).fs.stat = async (p: string) => {
      if (first_) {
        first_ = false
        other.files.set(KEY_PATH, { text: JSON.stringify(theirs), mode: 0o600, uid: UID })
        throw new Error(`ENOENT: no such file or directory, stat '${p}'`)
      }
      return stat(p)
    }
    const used = await pressKeyOf(other.$, PRESS_HOME, other.deps.note)
    expect(used?.kid).toBe(SEED_KID)
  })

  test('a link at the key\'s path, another user\'s file, or a file that is no key: refused, left as it was, and never written over', async () => {
    for (const bad of [
      { text: 'whatever', mode: 0o600, uid: UID, link: true },
      { text: JSON.stringify({ v: 1, alg: 'ed25519', device_id: 'AAECAwQFBgcICQoLDA0ODw', kid: SEED_KID, public_key: SEED_PUBLIC, seed: base64(SEED) }), mode: 0o600, uid: '0' },
      { text: 'not a key', mode: 0o600, uid: UID },
      { text: JSON.stringify({ v: 1, alg: 'ed25519', device_id: 'AAECAwQFBgcICQoLDA0ODw', kid: SEED_KID, public_key: base64(new Uint8Array(32)), seed: base64(SEED) }), mode: 0o600, uid: UID },
    ]) {
      forgetPressKeys()
      const w = pressWorld()
      w.files.set(KEY_PATH, { ...bad })
      expect(await pressKeyOf(w.$, PRESS_HOME, w.deps.note)).toBeNull()
      expect(w.files.get(KEY_PATH)).toEqual(bad)
      expect(w.runs.filter(r => r.argv[0] === '/bin/sh')).toHaveLength(0)
      expect(w.notes.join('\n')).toContain('press key not used')
      expect(w.notes.join('\n')).not.toContain(base64(SEED))
    }
  })

  test('a key file open to others is closed to its owner (chmod 600) and used', async () => {
    forgetPressKeys()
    const w = pressWorld()
    w.files.set(KEY_PATH, { text: JSON.stringify({ v: 1, alg: 'ed25519', device_id: 'AAECAwQFBgcICQoLDA0ODw', kid: SEED_KID, public_key: SEED_PUBLIC, seed: base64(SEED) }), mode: 0o644, uid: UID })
    const key = await pressKeyOf(w.$, PRESS_HOME, w.deps.note)
    expect(key?.kid).toBe(SEED_KID)
    expect(w.files.get(KEY_PATH)?.mode).toBe(0o600)
    expect(w.runs.some(r => r.argv.join(' ') === `chmod 600 ${KEY_PATH}`)).toBe(true)
  })
})

describe('0.7.120 registering the key with OW: once, then never again; 409 says so once; 404 waits for a later start', () => {
  test('200: POST /bridge/press-key with the tracker token, the device, the key id and the raw public key; kept, and a later start posts nothing', async () => {
    forgetPressKeys()
    const w = pressWorld()
    expect(await registerPressKey(w.$, w.deps)).toBe('registered')
    expect(w.posts).toHaveLength(1)
    const [post] = w.posts
    expect(post?.url).toBe(`${EXT}/bridge/press-key`)
    expect(post?.headers.Authorization).toBe('Bearer fixture-token-not-a-real-one')
    const key = await pressKeyOf(w.$, PRESS_HOME, w.deps.note)
    expect(post?.body).toEqual({ device_id: key!.deviceId, kid: key!.kid, public_key: base64(key!.publicKey) })
    expect(Uint8Array.from(atob(String(post?.body.public_key)), c => c.charCodeAt(0))).toHaveLength(32)
    expect(w.store.get(PRESS_KEY_STORE)).toMatchObject({ kid: key!.kid, device_id: key!.deviceId })
    w.advance(REGISTER_GAP_MS * 10)
    expect(await registerPressKey(w.$, w.deps)).toBe('registered')
    expect(w.posts).toHaveLength(1)
    expect(w.toasts).toEqual([])
  })

  test('409 device_key_exists: the one notice, word for word, once; this session tries no more; nothing is kept as registered', async () => {
    forgetPressKeys()
    const w = pressWorld()
    w.answers.register = { status: 409, text: '{"error":"device_key_exists"}' }
    expect(await registerPressKey(w.$, w.deps)).toBe('conflict')
    expect(w.toasts).toEqual(["Your bridge's press key does not match OW's record for this device; card goes still work, but ask Rob to reset it."])
    expect(PRESS_KEY_CONFLICT).toBe(w.toasts[0] as string)
    w.advance(REGISTER_GAP_MS * 2)
    expect(await registerPressKey(w.$, w.deps)).toBe('conflict')
    expect(w.posts).toHaveLength(1)
    expect(w.toasts).toHaveLength(1)
    expect(w.store.get(PRESS_KEY_STORE)).toBeUndefined()
  })

  test('404 (the route is not live yet): nothing said, nothing kept; sessions starting together wait; a later start tries again', async () => {
    forgetPressKeys()
    const w = pressWorld()
    w.answers.register = { status: 404, text: '{"error":"not_found"}' }
    expect(await registerPressKey(w.$, w.deps)).toBe('absent')
    expect(w.toasts).toEqual([])
    expect(w.notes).toEqual([])
    expect(w.store.get(PRESS_KEY_STORE)).toBeUndefined()
    w.advance(5_000)
    expect(await registerPressKey(w.$, w.deps)).toBe('waiting')
    expect(w.posts).toHaveLength(1)
    w.advance(REGISTER_GAP_MS)
    w.answers.register = { status: 200, text: '{"ok":true,"registered":true}' }
    expect(await registerPressKey(w.$, w.deps)).toBe('registered')
    expect(w.posts).toHaveLength(2)
  })

  test('any other answer, or none: in the bridge\'s log, tried again later, never a toast', async () => {
    for (const a of [{ status: 500, text: 'oops' }, 'throw' as const]) {
      forgetPressKeys()
      const w = pressWorld()
      w.answers.register = a
      expect(await registerPressKey(w.$, w.deps)).toBe('failed')
      expect(w.notes.join('\n')).toContain('not registered')
      expect(w.toasts).toEqual([])
    }
  })
})

describe('0.7.120 posting a press: signed, bounded, and never in the way', () => {
  const input = { kind: 'card' as const, packageId: PKG, packageSha: SHA, pageSha: PAGE_SHA, member: 'builder@massmarket.ai' }

  test('200: POST /reply-package/press {press, sig}, the press signed over its canonical bytes with this device\'s key, within 3 s; its id back', async () => {
    forgetPressKeys()
    const w = pressWorld()
    expect(await postPress(w.$, w.deps, input)).toBe('press_0001')
    const post = w.posts.find(p => p.url === `${EXT}/reply-package/press`)
    expect(post?.timeoutMs).toBe(PRESS_TIMEOUT_MS)
    expect(PRESS_TIMEOUT_MS).toBe(3_000)
    const press = post?.body.press as Press
    const key = await pressKeyOf(w.$, PRESS_HOME, w.deps.note)
    expect(Object.keys(press).sort()).toEqual(['at', 'device_id', 'kid', 'kind', 'member', 'nonce', 'package_id', 'package_sha256', 'page_sha256', 'v'])
    expect(press).toMatchObject({ v: 1, kind: 'card', package_id: PKG, package_sha256: SHA, page_sha256: PAGE_SHA, member: 'builder@massmarket.ai', device_id: key!.deviceId, kid: key!.kid, at: new Date(PRESS_NOW).toISOString() })
    expect(press.nonce).toMatch(/^[A-Za-z0-9_-]{22}$/)
    const sig = fromB64url(String(post?.body.sig))
    expect(sig).toHaveLength(64)
    expect(await verify(key!.publicKey, utf8(pressMessage(press)), sig)).toBe(true)
    expect(await verify(key!.publicKey, utf8(pressMessage({ ...press, package_sha256: 'e'.repeat(64) })), sig)).toBe(false)
    // nothing secret went to OW
    expect(JSON.stringify(w.posts)).not.toContain(base64(key!.seed))
  })

  test('every press has a nonce of its own', async () => {
    forgetPressKeys()
    const w = pressWorld()
    await postPress(w.$, w.deps, input)
    await postPress(w.$, w.deps, input)
    const nonces = w.posts.filter(p => p.url.endsWith('/reply-package/press')).map(p => (p.body.press as Press).nonce)
    expect(new Set(nonces).size).toBe(2)
  })

  test('404, 500, or no answer: null, and why in the bridge\'s log (never the key)', async () => {
    for (const a of [{ status: 404, text: '{"error":"not_found"}' }, { status: 500, text: 'oops' }, 'throw' as const]) {
      forgetPressKeys()
      const w = pressWorld()
      w.answers.press = a
      expect(await postPress(w.$, w.deps, input)).toBeNull()
      expect(w.notes.join('\n')).toContain(`card press for package ${PKG.slice(0, 8)}`)
      const key = await pressKeyOf(w.$, PRESS_HOME, w.deps.note)
      expect(w.notes.join('\n')).not.toContain(base64(key!.seed))
    }
  })

  test('no member yet, or no package hash: nothing is posted', async () => {
    forgetPressKeys()
    const w = pressWorld()
    expect(await postPress(w.$, w.deps, { ...input, member: '' })).toBeNull()
    expect(await postPress(w.$, w.deps, { ...input, packageSha: 'nope' })).toBeNull()
    expect(w.posts.filter(p => p.url.endsWith('/reply-package/press'))).toHaveLength(0)
  })
})

/** A page as OW prints it (client-reply-prep §9.3), whose go sends; and one whose go only closes it. */
const PAGE = [
  `## Example Client · reply package · Package ${H12}`,
  '',
  '### Every question answered?',
  '| # | They asked | Our reply says | |',
  '|---|---|---|---|',
  '| 1 | Is Thursday still on? | "Yes, Thursday at 2 PM ET" | ✅ |',
  '',
  '### Their message',
  'Everything since our last reply, Mon Oct 19, 9:12 AM ET: the café plan.',
  '',
  '### Findings',
  '- Nothing to decide.',
  '',
  `One go sends 1 item. Package ${H12}.`,
].join('\n')
const CLOSE_PAGE = [
  `## Example Client · reply package · Package ${H12}`,
  '',
  '### Every question answered?',
  'Nothing was asked.',
  '',
  '### Their message',
  'Thanks, all good!',
  '',
  '### Suggestion: no reply needed',
  'They said thanks.',
  '',
  '### Proposed follow-ups',
  '- None.',
  '',
  `One go closes this package: no reply needed. Package ${H12}.`,
].join('\n')
const OTHER12 = '999999999999'

describe('0.7.120 the page go, read as the send gate reads it (send-gate.js PACKAGE GO, CLOSE GO)', () => {
  test('the exact go, and a short go with a go word, after the whole page: the page\'s package', () => {
    for (const said of [`Send package ${H12}`, `send package \`${H12}\`.`, 'Yes, send it', 'go', 'approved, ship it']) {
      expect(pageGoOf(['Reading the package now.', PAGE], said)).toEqual({ h12: H12, closeOnly: false })
    }
  })

  test('no go: another package, a question, a change or a hold, no go word, too long', () => {
    for (const said of [`Send package ${OTHER12}`, 'send it?', 'wait, change the subject first', 'yes but fix the date', 'thanks', `yes ${'very '.repeat(80)}good`]) {
      expect(pageGoOf([PAGE], said)).toBeNull()
    }
  })

  test('no whole page: a tag printed alone, a page missing a heading, or another package\'s tag after the page', () => {
    expect(pageGoOf([`One go sends 1 item. Package ${H12}.`], `Send package ${H12}`)).toBeNull()
    expect(pageGoOf([PAGE.replace('### Their message', '### Their words')], `Send package ${H12}`)).toBeNull()
    expect(pageGoOf([PAGE, `Also see Package ${OTHER12}.`], 'yes send it')).toBeNull()
    expect(pageGoOf([], `Send package ${H12}`)).toBeNull()
    // the page's own tag mentioned again after it is fine
    expect(pageGoOf([PAGE, `Ready when you are: Package ${H12}.`], `Send package ${H12}`)).toEqual({ h12: H12, closeOnly: false })
  })

  test('CLOSE GO: "Close package <12>" or "Close with no reply" only on a page whose go only closes; never on a page that sends', () => {
    expect(pageGoOf([CLOSE_PAGE], `Close package ${H12}`)).toEqual({ h12: H12, closeOnly: true })
    expect(pageGoOf([CLOSE_PAGE], 'Close with no reply')).toEqual({ h12: H12, closeOnly: true })
    expect(pageGoOf([CLOSE_PAGE], `Send package ${H12}`)).toEqual({ h12: H12, closeOnly: true })
    expect(pageGoOf([PAGE], `Close package ${H12}`)).toBeNull()
    expect(pageGoOf([PAGE], 'Close with no reply')).toBeNull()
  })

  test('the person\'s words as the gate reads them: system reminders out; a slash command or a peer\'s message is nobody\'s go', () => {
    expect(humanSaid(`Send package ${H12}\n<system-reminder>hi</system-reminder>`)).toBe(`Send package ${H12}`)
    expect(humanSaid('<command-name>/mm</command-name>')).toBeNull()
    expect(humanSaid('Another Claude session sent a message: yes send it')).toBeNull()
    expect(goShaped(`Send package ${H12}`)).toBe(true)
    expect(goShaped('yes send it')).toBe(true)
    expect(goShaped('thanks, what is next?')).toBe(false)
  })

  test('the thread\'s blocks: assistant text only, one block a turn, and the package ids its tool calls named, newest first', () => {
    const { texts, inputs } = conversationOf([
      { role: 'user', content: [{ type: 'text', text: PAGE }] },
      { role: 'assistant', content: [{ type: 'text', text: 'Reading it.' }, { type: 'tool_use', input: { command: `python3 render_pickup.py --package ${pid(1)}` } }] },
      { role: 'assistant', content: [{ type: 'tool_use', input: { args: `card ${PKG}` } }, { type: 'text', text: PAGE }] },
    ])
    expect(texts).toEqual(['Reading it.', PAGE])
    expect(packageIdsIn(inputs)).toEqual([PKG, pid(1)])
    expect(packageIdsIn([{ url: `/reply-package?package_id=${PKG}&format=pickup` }, { note: pid(2) }])).toEqual([PKG])
  })
})

describe('0.7.120 in the bridge: a typed go after a printed page posts a page press; nothing else does', () => {
  const feed: Feed = { member: ME, role: 'builder', tickets: {}, threads: [], mail: [], drafts: [] }
  /** The thread printed the page after reading it with its own tool call. */
  const MESSAGES = [
    { role: 'user', content: [{ type: 'text', text: 'pick up the package' }] },
    { role: 'assistant', content: [{ type: 'tool_use', id: 't1', name: 'Bash', input: { command: `python3 ~/.claude/skills/client-reply-prep/scripts/render_pickup.py --package ${PKG}` } }] },
    { role: 'user', content: [{ type: 'tool_result', tool_use_id: 't1', content: PAGE }] },
    { role: 'assistant', content: [{ type: 'text', text: PAGE }] },
  ]

  async function threadWithPage() {
    forgetPressKeys()
    const w = fakeApp(feed, [{ sessionId: 'local_t1', title: 'Example Client' }])
    const pw = pressWorld()
    const t = w.session('local_t1') as unknown as {
      fs: { read: (p: string) => Promise<string>; stat?: unknown; write: (p: string, s: string) => Promise<void> }
      process: { run: (argv: string[], init?: unknown) => Promise<unknown> }
      http: { fetch: (url: string, init?: unknown) => Promise<unknown> }
      session: { messages?: (args?: unknown) => Promise<unknown> }
    }
    const pf = (pw.$ as unknown as { fs: { stat: unknown; read: (p: string) => Promise<string> }; process: { run: (argv: string[], init?: unknown) => Promise<unknown> }; http: { fetch: (url: string, init?: unknown) => Promise<unknown> } })
    const read = t.fs.read
    t.fs.stat = pf.fs.stat
    t.fs.read = async (p: string) => (p === KEY_PATH ? pf.fs.read(p) : read(p))
    t.process.run = async (argv: string[], init?: unknown) => (['/bin/sh', 'stat', 'id', 'chmod'].includes(argv[0] as string) ? pf.process.run(argv, init) : { exitCode: 1, stdout: '', stderr: '' })
    const fetch = t.http.fetch
    const pages: string[] = []
    t.http.fetch = async (url: string, init?: unknown) => {
      if (url.includes('/reply-package?')) {
        pages.push(url)
        return url.includes(PKG) ? { status: 200, ok: true, headers: {}, text: JSON.stringify({ markdown: PAGE, package_sha256: SHA }) } : { status: 404, ok: false, headers: {}, text: '{}' }
      }
      if (url.endsWith('/reply-package/press')) return pf.http.fetch(url, init)
      return fetch(url, init)
    }
    let reads = 0
    t.session.messages = async () => {
      reads++
      return MESSAGES
    }
    // a sync first: who the person is, as OW names them for the token held now
    await mm(t, '')
    return { t, pw, pages, reads: () => reads }
  }

  const submit = async (t: unknown, text: string, origin: Record<string, unknown>, extra: Record<string, unknown> = {}) => {
    await hooks['prompt.submit']?.(t, { text, origin, wait: false, ...extra }, next)
    await pagePressSettled()
  }

  test('the person types the exact go (composer): the page is read from OW and a page press, signed, goes to OW for that package', async () => {
    const { t, pw, pages } = await threadWithPage()
    await submit(t, `Send package ${H12}`, { kind: 'composer' })
    expect(pages.some(u => u.includes(`package_id=${PKG}`))).toBe(true)
    const posted = pw.posts.filter(p => p.url.endsWith('/reply-package/press'))
    expect(posted).toHaveLength(1)
    const press = posted[0]?.body.press as Press
    expect(press).toMatchObject({ v: 1, kind: 'page', package_id: PKG, package_sha256: SHA, member: ME })
    const key = await pressKeyOf(pw.$, PRESS_HOME, pw.deps.note)
    expect(await verify(key!.publicKey, utf8(pressMessage(press)), fromB64url(String(posted[0]?.body.sig)))).toBe(true)
    // the page's own hash: sha256 of the markdown OW gave
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', utf8(PAGE)))
    expect(press.page_sha256).toBe(toHex(digest))
  })

  test('never for the card\'s own go (a plugin\'s message sent as the person\'s), a peer, a schedule, the app\'s own turn, a meta prompt or a slash command', async () => {
    for (const [origin, extra] of [
      [{ kind: 'plugin', name: 'mm-bridge', asUser: true }, {}],
      [{ kind: 'peer' }, {}],
      [{ kind: 'scheduled-trigger' }, {}],
      [{ kind: 'sdk' }, {}],
      [{ kind: 'task-notification' }, {}],
      [{ kind: 'composer' }, { isMeta: true }],
      [{ kind: 'composer' }, { command: { name: 'mm', args: '' } }],
    ] as const) {
      const { t, pw, reads } = await threadWithPage()
      await submit(t, `Send package ${H12}`, origin, extra)
      expect(reads()).toBe(0)
      expect(pw.posts.filter(p => p.url.endsWith('/reply-package/press'))).toHaveLength(0)
    }
  })

  test('words that are no go for the printed page read nothing and press nothing; a go for another package presses nothing', async () => {
    for (const text of ['thanks, what is next?', 'wait, change the subject first', `Send package ${OTHER12}`]) {
      const { t, pw } = await threadWithPage()
      await submit(t, text, { kind: 'composer' })
      expect(pw.posts.filter(p => p.url.endsWith('/reply-package/press'))).toHaveLength(0)
    }
  })

  test('the model\'s own words are never the go: a page whose go the assistant wrote itself is no press until the person types one', async () => {
    const { t, pw } = await threadWithPage()
    ;(t as unknown as { session: { messages: () => Promise<unknown> } }).session.messages = async () => [
      ...MESSAGES,
      { role: 'assistant', content: [{ type: 'text', text: `Send package ${H12}` }] },
    ]
    // a plugin's or a peer's go never counts, whatever the transcript holds
    await submit(t, `Send package ${H12}`, { kind: 'peer' })
    expect(pw.posts.filter(p => p.url.endsWith('/reply-package/press'))).toHaveLength(0)
    // the person's own go still does
    await submit(t, `Send package ${H12}`, { kind: 'composer' })
    expect(pw.posts.filter(p => p.url.endsWith('/reply-package/press'))).toHaveLength(1)
  })
})

describe('0.7.120 a person\'s session makes its press key on its own, after it starts', () => {
  test('20 s after a person\'s session starts, never before; it never runs in a -p run', async ($, on) => {
    forgetPressKeys()
    const w = world(on)
    await $.session.start({ cwd: '/work', surface: 'desktop', isInteractive: false })
    await w.clock.advance(19_000)
    expect(w.keyRuns).toEqual([])
    await w.clock.advance(1_000)
    const made = w.keyRuns.filter(a => a[0] === '/bin/sh')
    expect(made).toHaveLength(1)
    expect(made[0]?.slice(3)).toEqual(['mm-bridge-press-key', '/home/someone/.claude/mm-hooks/bridge-press.key'])
    // and none of these is a program a press or a command started
    expect(w.ran).toEqual([])
  })

  test('a -p run (not interactive, not the desktop app) makes no key', async ($, on) => {
    forgetPressKeys()
    const w = world(on, { env: { CLAUDE_CODE_ENTRYPOINT: 'sdk-cli', HOME: '/home/someone' } })
    await $.session.start({ cwd: '/work', surface: 'terminal', isInteractive: false })
    await w.clock.advance(60_000)
    expect(w.keyRuns).toEqual([])
  })
})
