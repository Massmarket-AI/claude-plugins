// (0.7.122) What a client sent besides words, beside their reply package (Rob, 2026-12-10: "Well, play videos and see images."):
// OW's `inbound_media[]` read, each stored picture, video and audio fetched through the media route (or its signed URL) into the
// cache by SHA-256, and ONE page written in the thread's folder for SendUserFile to open. A pretend computer: files with modes, the
// commands they are made with, and the media helper's two ops done here in its place. Nothing reaches a real file or OW.
import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'

import {
  CACHE_DIR, ITEM_MAX, MEDIA_DIR, MEDIA_PY, PAGE_MAX, PLAYABLE, TO_JPEG, VIEWER_FILE, mediaWords, nameOf, pageBytes, prepareViewer, readInboundMedia, viewerParts, viewerSentence,
  type InboundMedia, type ViewerDeps,
} from './media'

const HOME = '/home/someone'
const DIR = '/work/thread'
const PKG = 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee'
const CACHE = `${HOME}/${CACHE_DIR}`
const BASE = `${DIR}/${MEDIA_DIR}`
const FOLDER = `${BASE}/aaaaaaaa-bbb`
const VIEWER = `${FOLDER}/${VIEWER_FILE}`
const MIB = 1024 * 1024

const doc = (n: number) => `dddddddd-0000-4000-8000-${String(n).padStart(12, '0')}`
const bytesOf = (s: string) => new TextEncoder().encode(s)
const b64 = (b: Uint8Array) => btoa(String.fromCharCode(...b))
async function sha(b: Uint8Array): Promise<string> {
  return [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join('')
}

/** Made-up file bytes: never a real picture, never anyone's words. */
const PNG = bytesOf('\x89PNG ZZ_picture_bytes')
const JPG = bytesOf('\xff\xd8 ZZ_second_picture_bytes')
const MP4 = bytesOf('ftypisom ZZ_video_bytes')
const MP3 = bytesOf('ID3 ZZ_audio_bytes')
const HEIC = bytesOf('ftypheic ZZ_iphone_picture_bytes')
/** What `sips` makes of HEIC here. */
const HEIC_AS_JPEG = bytesOf('\xff\xd8 ZZ_converted_jpeg_bytes')
const AMR = bytesOf('#!AMR ZZ_voice_note_bytes')

type File = { b64?: string; text?: string; size?: number; mode: number; dir?: boolean }

/**
 * A pretend computer for `prepareViewer`, and OW's media route answering from `answers` by document. Its engine is the oldest the
 * bridge runs on (Claude Code 2.1.330, what CI runs): text reads and writes, stats and `process.run`, and no rename or remove. Python
 * is here unless `py: 'missing'`.
 */
function computer(opts: { py?: 'missing' | 'here'; sips?: 'here' | 'missing' | 'fails' } = {}) {
  const files = new Map<string, File>()
  const runs: Array<{ argv: string[]; stdin?: string }> = []
  const notes: string[] = []
  const asked: string[] = []
  const answers = new Map<string, unknown>()
  /** What the media helper's `download` op gets from each signed URL, by URL: bytes, or a size alone (a large file). */
  const remote = new Map<string, { bytes?: Uint8Array; size?: number; sha?: string }>()
  const sizeOfFile = (f: File) => f.size ?? (f.b64 !== undefined ? atob(f.b64).length : bytesOf(f.text ?? '').length)
  const $ = {
    fs: {
      read: async (path: string, o: { as?: string } = {}) => {
        const f = files.get(path)
        if (!f || f.dir) throw new Error(`ENOENT: no such file or directory, open '${path}'`)
        if (o.as && o.as !== 'text') throw new Error(`fs.read as ${o.as}: not on this engine`)
        return f.text ?? atob(f.b64 ?? '')
      },
      write: async (path: string, data: unknown) => {
        if (typeof data !== 'string') throw new Error('fs.write takes text alone on this engine')
        files.set(path, { text: data, mode: files.get(path)?.mode ?? 0o644 })
      },
      stat: async (path: string) => {
        const f = files.get(path)
        if (!f) throw new Error(`ENOENT: no such file or directory, stat '${path}'`)
        return { kind: f.dir ? 'dir' : 'file', size: f.dir ? 0 : sizeOfFile(f), mtimeMs: 0, isLink: false }
      },
    },
    process: {
      run: async (argv: string[], init: { stdin?: string } = {}) => {
        runs.push({ argv: argv.map(a => (a === MEDIA_PY ? 'MEDIA_PY' : a)), stdin: init.stdin })
        const [cmd, ...args] = argv
        if (cmd === 'mkdir') {
          const path = args.at(-1) as string
          if (!files.has(path)) files.set(path, { mode: parseInt(args[2] as string, 8), dir: true })
          return { exitCode: 0, stdout: '', stderr: '' }
        }
        if (cmd === 'chmod') {
          const f = files.get(args[1] as string)
          if (f) f.mode = parseInt(args[0] as string, 8)
          return { exitCode: f ? 0 : 1, stdout: '', stderr: '' }
        }
        // macOS `sips`, turning a HEIC picture into a JPEG: the made-up JPEG's bytes at --out, 0644 as sips leaves a new file
        if (cmd === 'sips') {
          if (opts.sips !== 'here' && opts.sips !== 'fails') throw new Error('spawn sips ENOENT')
          if (opts.sips === 'fails') return { exitCode: 13, stdout: '', stderr: 'Error: Unable to render destination image' }
          if (!files.has(args[3] as string)) return { exitCode: 1, stdout: '', stderr: 'not found' }
          files.set(args[5] as string, { b64: b64(HEIC_AS_JPEG), mode: 0o644 })
          return { exitCode: 0, stdout: `${args[3]}\n  ${args[5]}\n`, stderr: '' }
        }
        // macOS's own move and remove, for sips's file
        if (cmd === 'mv' && args[0] === '-f') {
          const f = files.get(args[1] as string)
          if (!f) return { exitCode: 1, stdout: '', stderr: 'No such file or directory' }
          files.delete(args[1] as string)
          files.set(args[2] as string, f)
          return { exitCode: 0, stdout: '', stderr: '' }
        }
        if (cmd === 'rm' && args[0] === '-f') {
          files.delete(args[1] as string)
          return { exitCode: 0, stdout: '', stderr: '' }
        }
        if (argv.includes(MEDIA_PY)) {
          if (opts.py === 'missing') throw new Error(`spawn ${cmd} ENOENT`)
          const op = argv.at(-1)
          const j = JSON.parse(init.stdin ?? '{}') as Record<string, unknown>
          if (op === 'download') {
            const got = remote.get(String(j.url))
            if (!got) return { exitCode: 0, stdout: '{"ok": false, "error": "download_httperror"}\n', stderr: '' }
            const size = got.bytes ? got.bytes.length : (got.size as number)
            if (size > Number(j.max)) return { exitCode: 0, stdout: '{"ok": false, "error": "too_large"}\n', stderr: '' }
            const s = got.bytes ? await sha(got.bytes) : (got.sha as string)
            if (j.sha256 && s !== j.sha256) return { exitCode: 0, stdout: '{"ok": false, "error": "hash_mismatch"}\n', stderr: '' }
            files.set(`${String(j.dir)}/${s}`, got.bytes ? { b64: b64(got.bytes), mode: 0o600 } : { size, mode: 0o600 })
            return { exitCode: 0, stdout: `${JSON.stringify({ ok: true, sha256: s, bytes: size })}\n`, stderr: '' }
          }
          if (op === 'save') {
            // OW's bytes into the cache, by their hash, checked against the one given
            const bytes = Uint8Array.from(atob(String(j.data)), c => c.charCodeAt(0))
            if (!bytes.length) return { exitCode: 0, stdout: '{"ok": false, "error": "unreadable"}\n', stderr: '' }
            if (bytes.length > Number(j.max)) return { exitCode: 0, stdout: '{"ok": false, "error": "too_large"}\n', stderr: '' }
            const s = await sha(bytes)
            if (j.sha256 && s !== j.sha256) return { exitCode: 0, stdout: '{"ok": false, "error": "hash_mismatch"}\n', stderr: '' }
            files.set(`${String(j.dir)}/${s}`, { b64: String(j.data), mode: 0o600 })
            return { exitCode: 0, stdout: `${JSON.stringify({ ok: true, sha256: s, bytes: bytes.length })}\n`, stderr: '' }
          }
          if (op === 'write') {
            // the page from its pieces: each file as base64 (a large file stands as its size alone)
            let text = ''
            for (const p of j.parts as Array<{ t?: string; f?: string }>) {
              if (p.t !== undefined) text += p.t
              else {
                const f = files.get(p.f as string) as File
                text += f.b64 ?? `[${f.size} bytes as base64]`
              }
            }
            files.set(String(j.out), { text, mode: 0o600 })
            return { exitCode: 0, stdout: `${JSON.stringify({ ok: true, bytes: text.length })}\n`, stderr: '' }
          }
        }
        return { exitCode: 127, stdout: '', stderr: 'not here' }
      },
    },
  }
  let tags = 0
  const deps = (over: Partial<ViewerDeps> = {}): ViewerDeps => ({
    home: HOME,
    dir: DIR,
    packageId: PKG,
    client: 'Example Dental',
    // an item is its document and its part together: asked for, and answered, by both
    fetch: async (d, part) => {
      const key = part === null ? d : `${d}#${part}`
      asked.push(key)
      return answers.has(key) ? answers.get(key) : { ok: false, status: 404, error: 'not_in_package' }
    },
    note: async line => void notes.push(line),
    tag: () => `t${++tags}`,
    ...over,
  })
  return { $: $ as never, files, runs, notes, asked, answers, remote, deps }
}

/** One of OW's items, as its pickup read lists it. */
const item = (n: number, kind: InboundMedia['kind'], over: Record<string, unknown> = {}) => ({
  doc: doc(n), parent_doc: doc(90), kind, name: `ZZ_file_${n}`, mime: { picture: 'image/png', video: 'video/mp4', audio: 'audio/mpeg', file: 'application/pdf' }[kind],
  type_label: 'X', bytes: 10, size_label: '10 B', sha256: null, from: 'ZZ_sender', at: `2026-12-10T21:4${n}:00Z`, channel: 'gmail', stored: true,
  line: `${kind === 'picture' ? 'Picture' : kind === 'video' ? 'Video' : kind === 'audio' ? 'Audio' : 'File'} from ZZ_sender, Wed 12/10 4:4${n} PM: \`ZZ_file_${n}\`, X, 10 B (doc \`dddddddd\`)`,
  ...over,
})

/** OW's media route answering a document's bytes in its answer. */
const inline = (n: number, bytes: Uint8Array, mime: string, s: string | null = null) => ({ ok: true, doc: doc(n), name: `ZZ_file_${n}`, mime, bytes: bytes.length, sha256: s, data_base64: b64(bytes) })

describe('0.7.122 OW\'s inbound_media, read', () => {
  test('each item checked: a document id, a kind and a line, or it is left out; in time order', () => {
    const read = readInboundMedia([
      item(3, 'video', { at: '2026-12-10T21:45:00Z' }),
      item(1, 'picture', { at: '2026-12-10T21:44:00Z', sha256: 'A'.repeat(64), doc: doc(1).toUpperCase() }),
      { ...item(4, 'picture'), doc: 'not-an-id' },
      { ...item(5, 'sticker') },
      { ...item(6, 'audio'), line: '   ' },
      item(7, 'file', { at: '2026-12-10T21:46:00Z', mime: 'application/x-evil" onload="x', bytes: -1, line: 'File\nfrom\tZZ  line' }),
      null, 5, 'x', [],
    ])
    expect(read.map(m => m.doc)).toEqual([doc(1), doc(3), doc(7)])
    expect(read[0]).toEqual({ doc: doc(1), part: null, kind: 'picture', mime: 'image/png', bytes: 10, sha256: 'a'.repeat(64), at: '2026-12-10T21:44:00Z', stored: true, line: item(1, 'picture').line })
    // a type that could break out of an attribute, a size below zero and a line over several lines: none of them kept as given
    expect(read[2]).toMatchObject({ mime: '', bytes: null, line: 'File from ZZ line' })
    for (const bad of [null, {}, 'x', 5]) expect(readInboundMedia(bad)).toEqual([])
    // a part is a whole number, or null; any other part is left out rather than fetched as the whole document
    expect(readInboundMedia([item(1, 'picture', { part: 0 }), item(2, 'picture', { part: 1.5 }), item(3, 'picture', { part: '2' }), item(4, 'picture', { part: null })]).map(m => [m.doc, m.part])).toEqual([
      [doc(1), 0],
      [doc(4), null],
    ])
  })

  test('at most 20, the newest kept, oldest first', () => {
    const many = Array.from({ length: 23 }, (_, i) => item(i, 'picture', { doc: doc(i), at: new Date(Date.UTC(2026, 11, 10, 12, i)).toISOString() }))
    const read = readInboundMedia(many.reverse())
    expect(read).toHaveLength(20)
    expect(read[0]?.doc).toBe(doc(3))
    expect(read.at(-1)?.doc).toBe(doc(22))
  })

  test('the count in words, and the name, as the answer and the page say them', () => {
    expect(mediaWords({ pictures: 1, videos: 0, audio: 0 })).toBe('one picture')
    expect(mediaWords({ pictures: 2, videos: 1, audio: 0 })).toBe('two pictures and one video')
    expect(mediaWords({ pictures: 3, videos: 2, audio: 1 })).toBe('three pictures, two videos and one audio clip')
    expect(mediaWords({ pictures: 0, videos: 0, audio: 2 })).toBe('two audio clips')
    expect(mediaWords({ pictures: 21, videos: 0, audio: 0 })).toBe('21 pictures')
    expect(nameOf('  Example\nDental ')).toBe('Example Dental')
    expect(nameOf('')).toBe('the client')
  })

  test('the sentence, word for word, with only the count, the path and the name filled in', () => {
    expect(viewerSentence({ path: VIEWER, pictures: 2, videos: 1, audio: 0, name: 'Example Dental' })).toBe(
      `They sent two pictures and one video: first call SendUserFile with files ["${VIEWER}"], display "render", status "normal" and caption "What Example Dental sent", so the person sees them beside the package; then `,
    )
    // a path or a name with a quote or a backslash stays one string
    expect(viewerSentence({ path: 'C:\\Users\\x\\.mm-package-media\\a\\what-they-sent.html', pictures: 1, videos: 0, audio: 0, name: 'O"Brien' })).toContain(
      'files ["C:\\\\Users\\\\x\\\\.mm-package-media\\\\a\\\\what-they-sent.html"], display "render", status "normal" and caption "What O\\"Brien sent"',
    )
  })
})

describe('0.7.122 the page of what they sent', () => {
  test('pictures, a video and audio shown from data: URLs under their lines, in time order; a file and an item not stored named alone; private files', async () => {
    const c = computer()
    const items = readInboundMedia([
      item(5, 'audio', { bytes: MP3.length }),
      item(1, 'picture', { bytes: PNG.length }),
      item(2, 'file'),
      item(3, 'video', { bytes: MP4.length }),
      item(4, 'picture', { stored: false, line: 'Picture from ZZ_sender, Wed 12/10 4:44 PM: `ZZ_file_4`, JPEG, not stored: download_failed (doc `dddddddd`)' }),
      item(6, 'picture', { bytes: JPG.length, mime: 'image/jpeg', line: 'Picture, Wed 12/10 4:46 PM: `<b>ZZ&co</b>.jpeg`, JPEG, 1 KB (doc `dddddddd`)' }),
    ])
    c.answers.set(doc(1), inline(1, PNG, 'image/png', await sha(PNG)))
    c.answers.set(doc(3), inline(3, MP4, 'video/mp4'))
    c.answers.set(doc(5), inline(5, MP3, 'audio/mpeg'))
    c.answers.set(doc(6), inline(6, JPG, 'image/jpeg'))
    const v = await prepareViewer(c.$, items, c.deps())
    expect(v).toEqual({ path: VIEWER, pictures: 2, videos: 1, audio: 1, name: 'Example Dental' })
    // only the stored pictures, video and audio were asked for: never the file, never the item not stored
    expect(c.asked).toEqual([doc(1), doc(3), doc(5), doc(6)])
    const html = c.files.get(VIEWER)?.text ?? ''
    expect(html).toBe(
      '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
        `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; media-src data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">\n` +
        '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
        '<title>What Example Dental sent</title>\n' +
        `<style>${/<style>(.*)<\/style>/.exec(html)?.[1]}</style>\n</head>\n<body>\n<h1>What Example Dental sent</h1>\n` +
        '<p>Picture from ZZ_sender, Wed 12/10 4:41 PM: <code>ZZ_file_1</code>, X, 10 B (doc <code>dddddddd</code>)</p>\n' +
        `<img alt="" src="data:image/png;base64,${b64(PNG)}">\n` +
        '<p>File from ZZ_sender, Wed 12/10 4:42 PM: <code>ZZ_file_2</code>, X, 10 B (doc <code>dddddddd</code>)</p>\n' +
        '<p>Video from ZZ_sender, Wed 12/10 4:43 PM: <code>ZZ_file_3</code>, X, 10 B (doc <code>dddddddd</code>)</p>\n' +
        `<video controls playsinline preload="metadata" src="data:video/mp4;base64,${b64(MP4)}"></video>\n` +
        '<p>Picture from ZZ_sender, Wed 12/10 4:44 PM: <code>ZZ_file_4</code>, JPEG, not stored: download_failed (doc <code>dddddddd</code>)</p>\n' +
        '<p>Audio from ZZ_sender, Wed 12/10 4:45 PM: <code>ZZ_file_5</code>, X, 10 B (doc <code>dddddddd</code>)</p>\n' +
        `<audio controls src="data:audio/mpeg;base64,${b64(MP3)}"></audio>\n` +
        '<p>Picture, Wed 12/10 4:46 PM: <code>&lt;b&gt;ZZ&amp;co&lt;/b&gt;.jpeg</code>, JPEG, 1 KB (doc <code>dddddddd</code>)</p>\n' +
        `<img alt="" src="data:image/jpeg;base64,${b64(JPG)}">\n` +
        '</body>\n</html>\n',
    )
    // a system font, nothing wider than the panel; no script, no outside request, every source a data: URL
    expect(html).toContain('font-family:system-ui')
    expect(html).toContain('img,video,audio{display:block;max-width:100%}')
    const bare = html.replace(/data:[a-z0-9/.+-]+;base64,[A-Za-z0-9+/=]*/g, 'data:')
    expect(bare).not.toMatch(/<script|https?:|\/\/|<iframe|<link|<object|<embed|@import|url\(|\son[a-z]+=/i)
    expect([...html.matchAll(/\bsrc="([^"]*)"/g)].every(m => (m[1] as string).startsWith('data:'))).toBe(true)
    // private: the folders 0700, every file 0600, a .gitignore of * in both folders the page lives in
    expect(c.files.get(VIEWER)?.mode).toBe(0o600)
    for (const dir of [CACHE, BASE, FOLDER]) expect([dir, c.files.get(dir)?.dir, c.files.get(dir)?.mode]).toEqual([dir, true, 0o700])
    for (const ignore of [`${BASE}/.gitignore`, `${FOLDER}/.gitignore`]) expect([ignore, c.files.get(ignore)?.text, c.files.get(ignore)?.mode]).toEqual([ignore, '*\n', 0o600])
    const cached = [...c.files.entries()].filter(([p]) => p.startsWith(`${CACHE}/`))
    expect(cached.map(([p]) => p).sort()).toEqual([`${CACHE}/${await sha(PNG)}`, `${CACHE}/${await sha(MP4)}`, `${CACHE}/${await sha(MP3)}`, `${CACHE}/${await sha(JPG)}`].sort())
    expect(cached.every(([, f]) => f.mode === 0o600)).toBe(true)
    // nothing part-written is left; nothing in the thread's folder but the page and the two .gitignore files
    expect([...c.files.keys()].filter(p => p.includes('.part-'))).toEqual([])
    expect([...c.files.keys()].filter(p => p.startsWith(DIR) && !c.files.get(p)?.dir).sort()).toEqual([`${BASE}/.gitignore`, `${FOLDER}/.gitignore`, VIEWER])
    // the log: ids and codes only, never a filename, a name or words
    expect(c.notes).toEqual([`inbound media: package ${PKG} page written: 4 shown, 2 named`])
    // every byte went through the helper: each file into the cache (on standard input), then the page
    expect(c.runs.filter(r => r.argv.includes('MEDIA_PY')).map(r => r.argv.at(-1))).toEqual(['save', 'save', 'save', 'save', 'write'])
  })

  test('a second ask takes each file from the cache, by its hash: OW is not asked again', async () => {
    const c = computer()
    const s = await sha(PNG)
    const items = readInboundMedia([item(1, 'picture', { bytes: PNG.length, sha256: s })])
    c.answers.set(doc(1), inline(1, PNG, 'image/png', s))
    expect(await prepareViewer(c.$, items, c.deps())).not.toBeNull()
    expect(c.asked).toEqual([doc(1)])
    const first = c.files.get(VIEWER)?.text
    expect(await prepareViewer(c.$, items, c.deps())).not.toBeNull()
    expect(c.asked).toEqual([doc(1)])
    expect(c.files.get(VIEWER)?.text).toBe(first)
  })

  test('a download that failed, a hash that does not match, or a type not of its kind: named alone; with nothing shown, no page at all', async () => {
    for (const [name, answer] of [
      ['an error', { ok: false, status: 500 }],
      ['no answer', null],
      ['OW refused it', { ok: false, status: 404, error: 'not_in_package' }],
      ['another document', { ...inline(1, PNG, 'image/png'), doc: doc(9) }],
      ['the bytes are not what OW hashed', inline(1, PNG, 'image/png', 'b'.repeat(64))],
      ['a type not of its kind', inline(1, PNG, 'text/html')],
      ['bytes that are not base64', { ...inline(1, PNG, 'image/png'), data_base64: '<script>' }],
    ] as const) {
      const c = computer()
      if (answer !== undefined) c.answers.set(doc(1), answer)
      const items = readInboundMedia([item(1, 'picture', { mime: '' }), item(2, 'file')])
      expect(await prepareViewer(c.$, items, c.deps()), name).toBeNull()
      // nothing in the thread's folder, and one line in the log naming the document and a code
      expect([...c.files.keys()].filter(p => p.startsWith(DIR)), name).toEqual([])
      expect(c.notes, name).toHaveLength(1)
      expect(c.notes[0], name).toMatch(new RegExp(`^inbound media: package ${PKG} doc ${doc(1)} named only \\([a-z_0-9]+\\)$`))
    }
    // the item's own hash wins over a different one in the answer
    const c = computer()
    c.answers.set(doc(1), inline(1, PNG, 'image/png', await sha(PNG)))
    expect(await prepareViewer(c.$, readInboundMedia([item(1, 'picture', { sha256: 'c'.repeat(64) })]), c.deps())).toBeNull()
    expect(c.notes).toEqual([`inbound media: package ${PKG} doc ${doc(1)} named only (hash_mismatch)`])
  })

  test('two pictures of one document (a HighLevel text\'s, by part): each asked for by its part, both shown, in time order, each from its own bytes', async () => {
    const c = computer()
    const one = doc(7)
    const items = readInboundMedia([
      item(7, 'picture', { doc: one, parent_doc: one, part: 1, at: '2026-12-10T21:48:00Z', mime: 'image/jpeg', line: 'Picture from ZZ_sender, Wed 12/10 4:48 PM: `ZZ_second.jpeg`, JPEG, 1 KB (doc `dddddddd`)' }),
      item(7, 'picture', { doc: one, parent_doc: one, part: 0, at: '2026-12-10T21:47:00Z', line: 'Picture from ZZ_sender, Wed 12/10 4:47 PM: `ZZ_first.png`, PNG, 1 KB (doc `dddddddd`)' }),
    ])
    c.answers.set(`${one}#0`, { ...inline(7, PNG, 'image/png'), part: 0 })
    c.answers.set(`${one}#1`, { ...inline(7, JPG, 'image/jpeg'), part: 1 })
    expect(await prepareViewer(c.$, items, c.deps())).toMatchObject({ pictures: 2 })
    expect(c.asked).toEqual([`${one}#0`, `${one}#1`])
    const html = c.files.get(VIEWER)?.text ?? ''
    const first = html.indexOf(`data:image/png;base64,${b64(PNG)}`)
    const second = html.indexOf(`data:image/jpeg;base64,${b64(JPG)}`)
    expect(first > html.indexOf('ZZ_first.png') && second > html.indexOf('ZZ_second.jpeg') && first < html.indexOf('ZZ_second.jpeg')).toBe(true)
    // each in the cache by its own hash
    expect(c.files.has(`${CACHE}/${await sha(PNG)}`) && c.files.has(`${CACHE}/${await sha(JPG)}`)).toBe(true)
    // an answer for another part of the document is not taken for this one
    const d = computer()
    d.answers.set(`${one}#0`, { ...inline(7, PNG, 'image/png'), part: 1 })
    expect(await prepareViewer(d.$, readInboundMedia([item(7, 'picture', { doc: one, part: 0 })]), d.deps())).toBeNull()
    expect(d.notes).toEqual([`inbound media: package ${PKG} doc ${one} part 0 named only (other_part)`])
  })

  test('one item shown and one failed: the page shows the one and names the other', async () => {
    const c = computer()
    c.answers.set(doc(1), inline(1, PNG, 'image/png'))
    c.answers.set(doc(2), { ok: false, status: 409, error: 'hash_mismatch' })
    const v = await prepareViewer(c.$, readInboundMedia([item(1, 'picture'), item(2, 'video')]), c.deps())
    expect(v).toMatchObject({ pictures: 1, videos: 0, audio: 0 })
    const html = c.files.get(VIEWER)?.text ?? ''
    expect(html).toContain('<p>Video from ZZ_sender, Wed 12/10 4:42 PM: <code>ZZ_file_2</code>, X, 10 B (doc <code>dddddddd</code>)</p>\n</body>')
    expect(html).not.toContain('<video')
    expect(c.notes).toEqual([`inbound media: package ${PKG} doc ${doc(2)} named only (hash_mismatch)`, `inbound media: package ${PKG} page written: 1 shown, 1 named`])
  })

  test('nothing to show (only files, or nothing stored), no folder, no home: no page, OW not asked', async () => {
    const c = computer()
    expect(await prepareViewer(c.$, readInboundMedia([item(1, 'file'), item(2, 'picture', { stored: false })]), c.deps())).toBeNull()
    expect(await prepareViewer(c.$, readInboundMedia([item(1, 'picture')]), c.deps({ dir: '' }))).toBeNull()
    expect(await prepareViewer(c.$, readInboundMedia([item(1, 'picture')]), c.deps({ home: '' }))).toBeNull()
    expect(await prepareViewer(c.$, [], c.deps())).toBeNull()
    expect(c.asked).toEqual([])
    expect(c.files.size).toBe(0)
  })

  test('a large file comes by its signed URL through the helper, on its standard input alone; the helper writes the page past 4 MiB too', async () => {
    const c = computer({ py: 'here' })
    const URL_ = 'https://store.example/object/sign/project-files/zz?token=ZZ_SIGNED_TOKEN'
    const big = 20 * MIB
    const bigSha = 'e'.repeat(64)
    c.remote.set(URL_, { size: big, sha: bigSha })
    c.answers.set(doc(1), { ok: true, doc: doc(1), name: 'ZZ_clip.mp4', mime: 'video/mp4', bytes: big, sha256: bigSha, signed_url: URL_, expires_in: 120 })
    c.answers.set(doc(2), inline(2, PNG, 'image/png'))
    const v = await prepareViewer(c.$, readInboundMedia([item(1, 'video', { bytes: big, sha256: bigSha }), item(2, 'picture')]), c.deps())
    expect(v).toMatchObject({ pictures: 1, videos: 1, audio: 0 })
    const helper = c.runs.filter(r => r.argv.includes('MEDIA_PY'))
    expect(helper.map(r => r.argv)).toEqual([['python3', '-c', 'MEDIA_PY', 'download'], ['python3', '-c', 'MEDIA_PY', 'save'], ['python3', '-c', 'MEDIA_PY', 'write']])
    // the URL on standard input, and nowhere else: never an argument, a file, the page or the log
    expect(JSON.parse(helper[0]?.stdin ?? '{}')).toEqual({ url: URL_, dir: CACHE, max: ITEM_MAX, sha256: bigSha, bytes: big })
    expect(c.runs.some(r => r.argv.some(a => a.includes('ZZ_SIGNED_TOKEN')))).toBe(false)
    expect(helper.slice(1).some(r => (r.stdin ?? '').includes('ZZ_SIGNED_TOKEN'))).toBe(false)
    expect([...c.files.values()].some(f => (f.text ?? '').includes('ZZ_SIGNED_TOKEN'))).toBe(false)
    expect(c.notes.join('\n')).not.toContain('ZZ_SIGNED_TOKEN')
    // the picture OW sent in its answer: its base64 on standard input, the folder and the caps, nothing else
    expect(JSON.parse(helper[1]?.stdin ?? '{}')).toEqual({ data: b64(PNG), dir: CACHE, max: ITEM_MAX, sha256: null })
    // the page from its pieces: the text, and each cached file by its path
    const parts = (JSON.parse(helper[2]?.stdin ?? '{}') as { out: string; parts: Array<{ t?: string; f?: string }> })
    expect(parts.out).toBe(VIEWER)
    expect(parts.parts.filter(p => p.f).map(p => p.f)).toEqual([`${CACHE}/${bigSha}`, `${CACHE}/${await sha(PNG)}`])
    expect(c.files.get(VIEWER)?.text).toContain(`<video controls playsinline preload="metadata" src="data:video/mp4;base64,[${big} bytes as base64]"></video>`)
    expect(c.files.get(VIEWER)?.mode).toBe(0o600)
    // MEDIA_PY itself: it reads the URL from standard input, and prints codes, never the URL
    expect(MEDIA_PY).toContain('json.load(sys.stdin)')
    expect(MEDIA_PY).toContain('os.umask(0o077)')
    expect(MEDIA_PY).not.toMatch(/print\([^)]*url/)
  })

  test('no python on this computer: nothing can be kept or shown, each item is named alone, and no page is written', async () => {
    const c = computer({ py: 'missing' })
    c.answers.set(doc(1), { ok: true, doc: doc(1), mime: 'video/mp4', bytes: 9 * MIB, sha256: null, signed_url: 'https://store.example/x?token=ZZ' })
    c.answers.set(doc(2), inline(2, PNG, 'image/png'))
    expect(await prepareViewer(c.$, readInboundMedia([item(1, 'video', { bytes: 9 * MIB }), item(2, 'picture')]), c.deps())).toBeNull()
    expect(c.notes).toEqual([1, 2].map(n => `inbound media: package ${PKG} doc ${doc(n)} named only (no_helper)`))
    expect([...c.files.keys()].filter(p => !c.files.get(p)?.dir)).toEqual([])
    // a signed URL that is not https is never fetched
    const d = computer({ py: 'here' })
    d.answers.set(doc(1), { ok: true, doc: doc(1), mime: 'video/mp4', bytes: 9, signed_url: 'http://store.example/x' })
    expect(await prepareViewer(d.$, readInboundMedia([item(1, 'video')]), d.deps())).toBeNull()
    expect(d.runs.some(r => r.argv.includes('MEDIA_PY'))).toBe(false)
  })

  test('caps: 50 MB an item, and what is left of 120 MB a package and 150 MB a page; past them an item is named alone, never asked for', async () => {
    const c = computer({ py: 'here' })
    const sizes = [ITEM_MAX + 1, 40 * MIB, 40 * MIB, 40 * MIB, 1 * MIB]
    const items = readInboundMedia(sizes.map((size, i) => item(i + 1, 'video', { bytes: size, sha256: String(i + 1).repeat(64).slice(0, 64) })))
    sizes.forEach((size, i) => {
      const url = `https://store.example/${i + 1}`
      c.remote.set(url, { size, sha: String(i + 1).repeat(64).slice(0, 64) })
      c.answers.set(doc(i + 1), { ok: true, doc: doc(i + 1), mime: 'video/mp4', bytes: size, sha256: String(i + 1).repeat(64).slice(0, 64), signed_url: url })
    })
    const v = await prepareViewer(c.$, items, c.deps())
    // the first is over 50 MB; two of 40 MB fit; a third would take the page past 150 MB; the last, small, still fits
    expect(v).toMatchObject({ videos: 3 })
    expect(c.asked).toEqual([doc(2), doc(3), doc(5)])
    expect(c.notes.slice(0, 2)).toEqual([`inbound media: package ${PKG} doc ${doc(1)} named only (too_large)`, `inbound media: package ${PKG} doc ${doc(4)} named only (too_large)`])
    const html = c.files.get(VIEWER)?.text ?? ''
    expect(html.match(/<video /g)).toHaveLength(3)
    expect(html.match(/<p>Video from/g)).toHaveLength(5)
    // the page, as the helper was given it, within 150 MB
    const given = JSON.parse(c.runs.findLast(r => r.argv.at(-1) === 'write')?.stdin ?? '{}') as { parts: Array<{ t?: string; f?: string }> }
    const size = pageBytes(given.parts.map(p => (p.t !== undefined ? p.t : { file: p.f as string, bytes: c.files.get(p.f as string)?.size ?? 0 })))
    expect(size > 4 * 1024 * 1024 && size <= PAGE_MAX).toBe(true)
  })

  test('a page the bridge cannot write (the folder refused): no page, and the log says the code alone', async () => {
    const c = computer()
    c.answers.set(doc(1), inline(1, PNG, 'image/png'))
    const $ = c.$ as unknown as { fs: { write: (p: string, d: unknown) => Promise<void> } }
    const write = $.fs.write
    $.fs.write = async (p: string, d: unknown) => {
      if (p.startsWith(DIR)) throw new Error(`EACCES: permission denied, open '${p}' ZZ_SECRET_NAME`)
      return write(p, d)
    }
    expect(await prepareViewer(c.$, readInboundMedia([item(1, 'picture')]), c.deps())).toBeNull()
    expect(c.notes).toEqual([`inbound media: package ${PKG} page not written (EACCES)`])
  })

  test('only what the panel shows and plays: the manager\'s list, and HEIC/HEIF turned into a JPEG', () => {
    expect([...PLAYABLE].sort()).toEqual(
      ['audio/aac', 'audio/mp4', 'audio/mpeg', 'audio/ogg', 'audio/wav', 'audio/webm', 'image/gif', 'image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/quicktime', 'video/webm'],
    )
    expect([...TO_JPEG].sort()).toEqual(['image/heic', 'image/heif'])
  })

  test('an iPhone\'s HEIC picture: turned into a JPEG by sips, 0600 in the cache beside it, and shown as a JPEG; a second ask takes the JPEG from the cache', async () => {
    const c = computer({ sips: 'here' })
    const s = await sha(HEIC)
    const items = readInboundMedia([item(1, 'picture', { mime: 'image/heic', bytes: HEIC.length, sha256: s })])
    c.answers.set(doc(1), inline(1, HEIC, 'image/heic', s))
    const v = await prepareViewer(c.$, items, c.deps())
    expect(v).toMatchObject({ pictures: 1 })
    const sips = c.runs.filter(r => r.argv[0] === 'sips').map(r => r.argv)
    expect(sips).toEqual([['sips', '-s', 'format', 'jpeg', `${CACHE}/${s}`, '--out', `${CACHE}/${s}.part-t1.jpeg`]])
    // moved into place by macOS's own mv, given its mode first
    expect(c.runs.filter(r => r.argv[0] === 'mv').map(r => r.argv)).toEqual([['mv', '-f', `${CACHE}/${s}.part-t1.jpeg`, `${CACHE}/${s}.jpeg`]])
    expect(c.files.get(`${CACHE}/${s}.jpeg`)).toEqual({ b64: b64(HEIC_AS_JPEG), mode: 0o600 })
    expect(c.files.get(VIEWER)?.text).toContain(`<img alt="" src="data:image/jpeg;base64,${b64(HEIC_AS_JPEG)}">`)
    expect(c.files.get(VIEWER)?.text).not.toContain('image/heic')
    expect([...c.files.keys()].filter(p => p.includes('.part-'))).toEqual([])
    // again: the JPEG is in the cache; OW is not asked and sips does not run
    expect(await prepareViewer(c.$, items, c.deps())).toMatchObject({ pictures: 1 })
    expect(c.asked).toEqual([doc(1)])
    expect(c.runs.filter(r => r.argv[0] === 'sips')).toHaveLength(1)
  })

  test('HEIC with no sips (not a Mac), or a sips that fails: named by its line alone', async () => {
    for (const [sips, code] of [['missing', 'no_sips'], ['fails', 'convert_failed']] as const) {
      const c = computer({ sips })
      c.answers.set(doc(1), inline(1, HEIC, 'image/heif'))
      c.answers.set(doc(2), inline(2, PNG, 'image/png'))
      const v = await prepareViewer(c.$, readInboundMedia([item(1, 'picture', { mime: 'image/heif' }), item(2, 'picture')]), c.deps())
      expect(v, sips).toMatchObject({ pictures: 1 })
      expect(c.notes[0], sips).toBe(`inbound media: package ${PKG} doc ${doc(1)} named only (${code})`)
      const html = c.files.get(VIEWER)?.text ?? ''
      expect(html.match(/<img /g), sips).toHaveLength(1)
      expect(html, sips).toContain('<p>Picture from ZZ_sender, Wed 12/10 4:41 PM: <code>ZZ_file_1</code>, X, 10 B (doc <code>dddddddd</code>)</p>\n<p>Picture from')
      expect([...c.files.keys()].filter(p => p.includes('.part-') || p.endsWith('.jpeg')), sips).toEqual([])
    }
  })

  test('AMR audio, and any type the panel cannot play: named by its line alone, never fetched when its type is known; fetched and named when only OW\'s answer says it', async () => {
    const c = computer()
    const items = readInboundMedia([
      item(1, 'audio', { mime: 'audio/amr' }),
      item(2, 'picture', { mime: 'image/tiff' }),
      item(3, 'video', { mime: 'video/x-msvideo' }),
      item(4, 'audio', { mime: 'audio/x-m4a' }),
      item(5, 'audio', { mime: '' }),
      item(6, 'audio', { mime: 'audio/ogg', bytes: MP3.length }),
    ])
    c.answers.set(doc(5), inline(5, AMR, 'audio/amr'))
    c.answers.set(doc(6), inline(6, MP3, 'audio/ogg'))
    const v = await prepareViewer(c.$, items, c.deps())
    expect(v).toMatchObject({ pictures: 0, videos: 0, audio: 1 })
    expect(c.asked).toEqual([doc(5), doc(6)])
    expect(c.notes.slice(0, 5)).toEqual([1, 2, 3, 4, 5].map(n => `inbound media: package ${PKG} doc ${doc(n)} named only (not_playable)`))
    const html = c.files.get(VIEWER)?.text ?? ''
    expect(html.match(/<audio /g)).toHaveLength(1)
    expect(html).toContain(`<audio controls src="data:audio/ogg;base64,${b64(MP3)}"></audio>`)
    expect(html).not.toMatch(/<img |<video |audio\/amr|image\/tiff/)
    // only the AMR file: no page at all
    const d = computer()
    expect(await prepareViewer(d.$, readInboundMedia([item(1, 'audio', { mime: 'audio/amr' })]), d.deps())).toBeNull()
    expect(d.asked).toEqual([])
  })

  test('a Windows folder: the page goes under it with its own separator', async () => {
    const c = computer()
    c.answers.set(doc(1), inline(1, PNG, 'image/png'))
    const v = await prepareViewer(c.$, readInboundMedia([item(1, 'picture')]), c.deps({ dir: 'C:\\Users\\someone\\work' }))
    expect(v?.path).toBe('C:\\Users\\someone\\work\\.mm-package-media\\aaaaaaaa-bbb\\what-they-sent.html')
    expect(c.files.get('C:\\Users\\someone\\work\\.mm-package-media\\.gitignore')?.text).toBe('*\n')
  })
})
