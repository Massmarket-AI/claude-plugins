/**
 * (0.7.122) The pictures, videos and audio a client sent, beside their reply package (Rob, 2026-12-10: "I don't know why images
 * can't show in reply packages." · "We could play images and videos inside of them without having to use links, but whatever we
 * have to do." · "Well, play videos and see images.").
 *
 * The card cannot draw them: the app gives a plugin no picture or video element on the desktop (`Image` is the terminal's alone,
 * `Svg` refuses `<image>` and `data:`, and a Markdown picture drew only its alt text when measured on 2026-11-27: card.tsx and
 * delivery-media.test.ts). The thread can open a file beside the conversation instead: the app's `SendUserFile` tool with
 * `display: "render"`. So when `mm card` answers for a package whose pickup read lists `inbound_media` (OW, the contract of
 * 2026-12-10), the bridge fetches each stored picture, video and audio file through OW's media route, keeps it on this computer by
 * its SHA-256, and writes ONE page, `what-they-sent.html`, in the thread's folder under `.mm-package-media/<12 of the package id>/`.
 * The answer then tells the thread to open that page with SendUserFile before its one line (register.tsx `withInbound`). Nobody
 * clicks a link.
 *
 * - The page: a heading, then each item in time order under its own line (OW's `line`, the page's words), a picture as `<img>`, a
 *   video as `<video>`, audio as `<audio>`, each from a `data:` URL; a file, an item not stored, and one that could not be fetched
 *   are named by their line alone. A system font, nothing wider than the panel, no script and no outside request (its own Content
 *   Security Policy says so too).
 * - Private: the cache (`~/.claude/mm-bridge/media-cache/`) and the page's folders are 0700, every file 0600, and the page's folders
 *   hold a `.gitignore` of `*`, so git never picks them up.
 * - Bounded: 50 MB an item, 120 MB a package, 150 MB a page; past those an item is named by its line alone.
 * - Only what the panel shows and plays (PLAYABLE); a HEIC or HEIF picture is turned into a JPEG by macOS `sips` where it is there
 *   (TO_JPEG). Anything else (AMR audio, a TIFF) is named by its line alone.
 * - ⛔ Nothing here logs a filename, words, bytes or a name: ids and codes only. A signed URL goes from OW's answer to the download
 *   on its standard input, and nowhere else: no file, no log, no answer.
 * - Any failure leaves the answer as it was: with no page written, `mm card` answers exactly as it did before 0.7.122.
 * - Python does the byte work (`MEDIA_PY`), as it draws the card: with none here, nothing is shown.
 */
import type { EngineInterface } from 'claude-code'

export type MediaKind = 'picture' | 'video' | 'audio' | 'file'

/** One item of OW's `inbound_media[]` as the bridge reads it: the fields it uses (OW sends more). */
export type InboundMedia = {
  doc: string
  /**
   * Which of the document's files it is, or null when the document is the file (an attachment row). A HighLevel text's document holds
   * its pictures in a list, one item each by its index (the contract, later on 2026-12-10): two items may share a `doc`, so an item is
   * `doc` and `part` together, never `doc` alone.
   */
  part: number | null
  kind: MediaKind
  /** '' when OW gave none the bridge can use. */
  mime: string
  bytes: number | null
  sha256: string | null
  at: string
  stored: boolean
  /** The page's own line for the item, without its leading "- ": what the page and the card print, word for word. */
  line: string
}

/** The folder in the thread's folder that holds each package's page. */
export const MEDIA_DIR = '.mm-package-media'
/** The page's name. */
export const VIEWER_FILE = 'what-they-sent.html'
/** The cache, under the home folder. */
export const CACHE_DIR = '.claude/mm-bridge/media-cache'
const MIB = 1024 * 1024
/** The most one item may be. OW answers 413 `too_large` past 50 MB. */
export const ITEM_MAX = 50 * MIB
/** The most a package's items may be together. */
export const PACKAGE_MAX = 120 * MIB
/** The largest page written: an item that would take it past this is named by its line alone. */
export const PAGE_MAX = 150 * MIB
/** The most items read from one answer: OW sends at most 20. */
export const ITEMS_MAX = 20
/** How long OW's media route has to answer, and a download from its signed URL to finish. */
export const FETCH_MS = 60_000
export const DOWNLOAD_MS = 300_000
/** The longest line or name kept. */
const LINE_MAX = 400
const NAME_MAX = 80

const KINDS: readonly MediaKind[] = ['picture', 'video', 'audio', 'file']
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
const SHA = /^[0-9a-f]{64}$/
/** A media type safe inside a `data:` URL and an attribute: letters, digits and `.+-` alone. */
const MIME = /^[a-z0-9][a-z0-9.+-]{0,63}\/[a-z0-9][a-z0-9.+-]{0,127}$/
const KIND_MIME: Record<Exclude<MediaKind, 'file'>, string> = { picture: 'image/', video: 'video/', audio: 'audio/' }
/**
 * The types the app's panel shows and plays (the manager's list, 2026-12-10): any other picture, video or audio (AMR audio, a TIFF,
 * an AVI) is named by its line alone, and never fetched when its type is known first.
 */
export const PLAYABLE: ReadonlySet<string> = new Set([
  'image/png', 'image/jpeg', 'image/gif', 'image/webp',
  'video/mp4', 'video/webm', 'video/quicktime',
  'audio/mpeg', 'audio/mp4', 'audio/aac', 'audio/wav', 'audio/ogg', 'audio/webm',
])
/** A picture the panel cannot show but macOS `sips` turns into a JPEG for the page (an iPhone's HEIC); where `sips` is not, named alone. */
export const TO_JPEG: ReadonlySet<string> = new Set(['image/heic', 'image/heif'])
/** How long `sips` has to turn one picture into a JPEG. */
export const CONVERT_MS = 60_000
/** A code OW answers in `error`, or a code of the helper's: logged as it is. Anything else is logged as `unreadable`. */
const CODE = /^[a-z][a-z0-9_]{0,39}$/
/** The error codes of a write that failed, as logged: never the rest of its message, which names the path. */
const ERRNO = /\b(ENOENT|EACCES|EPERM|ENOSPC|EROFS|EBUSY|ELOOP|EISDIR|ENOTDIR|EEXIST|EMFILE|EXDEV|ELOCKED)\b/

const oneLine = (s: string): string =>
  s
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

/**
 * OW's `inbound_media[]`, each item checked: a document id, a kind and a line, or it is left out. In time order (`at`), the
 * newest ITEMS_MAX kept. [] for anything that is not a list.
 */
export function readInboundMedia(v: unknown): InboundMedia[] {
  if (!Array.isArray(v)) return []
  const out: Array<{ m: InboundMedia; n: number; t: number }> = []
  for (const [n, x] of v.entries()) {
    if (!x || typeof x !== 'object' || Array.isArray(x)) continue
    const o = x as Record<string, unknown>
    const doc = typeof o.doc === 'string' ? o.doc.toLowerCase() : ''
    const kind = KINDS.find(k => k === o.kind)
    const line = typeof o.line === 'string' ? oneLine(o.line).slice(0, LINE_MAX) : ''
    if (!UUID.test(doc) || !kind || !line) continue
    const mime = typeof o.mime === 'string' && MIME.test(o.mime.toLowerCase()) ? o.mime.toLowerCase() : ''
    const bytes = typeof o.bytes === 'number' && Number.isSafeInteger(o.bytes) && o.bytes >= 0 ? o.bytes : null
    const sha256 = typeof o.sha256 === 'string' && SHA.test(o.sha256.toLowerCase()) ? o.sha256.toLowerCase() : null
    const part = typeof o.part === 'number' && Number.isSafeInteger(o.part) && o.part >= 0 ? o.part : null
    // a part that is not a whole number cannot be asked for: the item is left out rather than fetched as the whole document
    if (o.part !== undefined && o.part !== null && part === null) continue
    const at = typeof o.at === 'string' ? o.at : ''
    const t = Date.parse(at)
    out.push({ m: { doc, part, kind, mime, bytes, sha256, at, stored: o.stored === true, line }, n, t: Number.isFinite(t) ? t : Number.POSITIVE_INFINITY })
  }
  out.sort((a, b) => (a.t === b.t ? a.n - b.n : a.t < b.t ? -1 : 1))
  return out.slice(-ITEMS_MAX).map(x => x.m)
}

/** Whether an item may be shown on the page itself: a picture, a video or audio that OW stored. */
export const showable = (m: InboundMedia): boolean => m.kind !== 'file' && m.stored

/** The type an item is shown as: the route's, else the item's, when it is of the item's kind; '' when neither is. */
function mimeFor(kind: MediaKind, ...candidates: unknown[]): string {
  if (kind === 'file') return ''
  for (const c of candidates) {
    const mime = typeof c === 'string' ? c.toLowerCase() : ''
    if (MIME.test(mime) && mime.startsWith(KIND_MIME[kind])) return mime
  }
  return ''
}

/** What the page and the answer call the client: their name, one line, else "the client". */
export function nameOf(client: string): string {
  return oneLine(client).slice(0, NAME_MAX) || 'the client'
}

const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty']
const counted = (n: number, one: string, many: string): string => `${NUMBER_WORDS[n] ?? String(n)} ${n === 1 ? one : many}`

/** What the page shows, in words: "two pictures and one video", "one audio clip". '' with nothing shown. */
export function mediaWords(shown: { pictures: number; videos: number; audio: number }): string {
  const parts = [
    shown.pictures ? counted(shown.pictures, 'picture', 'pictures') : '',
    shown.videos ? counted(shown.videos, 'video', 'videos') : '',
    shown.audio ? counted(shown.audio, 'audio clip', 'audio clips') : '',
  ].filter(Boolean)
  if (parts.length < 2) return parts[0] ?? ''
  return `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}`
}

/** A page written: where, what it shows, and the name it gives the client. */
export type Viewer = { path: string; pictures: number; videos: number; audio: number; name: string }

/**
 * The sentence `mm card`'s answer carries for a page written, before its own instructions, which follow `then ` (the manager's
 * words, 2026-12-10, with only the count, the path and the name filled in).
 */
export function viewerSentence(v: Viewer): string {
  return `They sent ${mediaWords(v)}: first call SendUserFile with files [${JSON.stringify(v.path)}], display "render", status "normal" and caption ${JSON.stringify(`What ${v.name} sent`)}, so the person sees them beside the package; then `
}

// ---------------------------------------------------------------- the page

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

/** A line as the page shows it: its words escaped, a `code` span as code. */
const lineHtml = (line: string): string => esc(line).replace(/`([^`]+)`/g, '<code>$1</code>')

/** No script, no frame, no outside request: pictures and media from `data:` alone, and the page's own style. */
const CSP = "default-src 'none'; img-src data:; media-src data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"
const STYLE =
  ':root{color-scheme:light dark}' +
  'body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;margin:16px;line-height:1.45}' +
  'h1{font-size:18px;font-weight:600;margin:0 0 12px}' +
  'p{font-size:14px;margin:18px 0 6px;overflow-wrap:anywhere}' +
  'code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:13px}' +
  'img,video,audio{display:block;max-width:100%}' +
  'img,video{height:auto;border-radius:6px}' +
  'audio{width:100%}'

/** A piece of the page: its own text, or a cached file's bytes, base64. */
export type Part = string | { file: string; bytes: number }

/** One item on the page: its line, and the file it shows (with its type) when it is shown. */
export type Shown = { item: InboundMedia; file?: { path: string; bytes: number; mime: string } }

/** The page in pieces: the text, and each file shown where its bytes go. */
export function viewerParts(name: string, items: readonly Shown[]): Part[] {
  const title = esc(`What ${name} sent`)
  const parts: Part[] = []
  let text =
    '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
    `<meta http-equiv="Content-Security-Policy" content="${CSP}">\n` +
    '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    `<title>${title}</title>\n<style>${STYLE}</style>\n</head>\n<body>\n<h1>${title}</h1>\n`
  for (const { item, file } of items) {
    text += `<p>${lineHtml(item.line)}</p>\n`
    if (!file) continue
    const src = `data:${file.mime};base64,`
    if (item.kind === 'picture') text += `<img alt="" src="${src}`
    else if (item.kind === 'video') text += `<video controls playsinline preload="metadata" src="${src}`
    else text += `<audio controls src="${src}`
    parts.push(text, { file: file.path, bytes: file.bytes })
    text = item.kind === 'picture' ? '">\n' : item.kind === 'video' ? '"></video>\n' : '"></audio>\n'
  }
  parts.push(`${text}</body>\n</html>\n`)
  return parts
}

/** How many bytes the page will be: its text as UTF-8, and each file as base64. */
export function pageBytes(parts: readonly Part[]): number {
  const enc = new TextEncoder()
  return parts.reduce((n, p) => n + (typeof p === 'string' ? enc.encode(p).length : 4 * Math.ceil(p.bytes / 3)), 0)
}

// ---------------------------------------------------------------- the files

/**
 * The media helper, run by python (as the card's renderer is): `download` streams OW's signed URL, read from standard input, into
 * the cache (0600 from its first byte, the folder 0700), checked against its size and SHA-256, and named by that hash; `save` does
 * the same with bytes OW sent in its answer (base64 on standard input); `write` writes a page from its pieces, each cached file as
 * base64, then puts it in place. It prints one JSON line: `ok`, and a code when not ok. ⛔ It prints, logs and keeps no URL, no name
 * and no bytes. Every byte goes through it, so the bridge needs nothing of the engine's but text writes, stats and `process.run`:
 * the engine of Claude Code 2.1.330 (what CI runs) has no `fs.rename`, and its `fs.write` takes text alone. With no python here
 * nothing is shown, and `mm card` answers as before.
 */
export const MEDIA_PY = `import base64, hashlib, json, os, sys, tempfile, urllib.request
class Code(Exception):
    pass
def out(**k):
    print(json.dumps(k))
def tmp_in(d):
    os.makedirs(d, mode=0o700, exist_ok=True)
    try:
        os.chmod(d, 0o700)
    except OSError:
        pass
    return tempfile.mkstemp(dir=d, prefix=".part-")
def gone(p):
    try:
        os.remove(p)
    except OSError:
        pass
def download(j):
    fd, tmp = tmp_in(j["dir"])
    h, n = hashlib.sha256(), 0
    try:
        with os.fdopen(fd, "wb") as f:
            req = urllib.request.Request(j["url"], headers={"User-Agent": "mm-bridge"})
            with urllib.request.urlopen(req, timeout=60) as r:
                while True:
                    b = r.read(1 << 20)
                    if not b:
                        break
                    n += len(b)
                    if n > j["max"]:
                        raise Code("too_large")
                    h.update(b)
                    f.write(b)
        s = h.hexdigest()
        if j.get("sha256") and s != j["sha256"]:
            raise Code("hash_mismatch")
        if j.get("bytes") is not None and n != j["bytes"]:
            raise Code("size_mismatch")
        os.replace(tmp, os.path.join(j["dir"], s))
        out(ok=True, sha256=s, bytes=n)
    except Code as e:
        gone(tmp)
        out(ok=False, error=str(e))
    except Exception as e:
        gone(tmp)
        out(ok=False, error="download_" + type(e).__name__.lower()[:24])
def save(j):
    fd, tmp = tmp_in(j["dir"])
    try:
        with os.fdopen(fd, "wb") as f:
            b = base64.b64decode(j["data"], validate=True)
            if not b:
                raise Code("unreadable")
            if len(b) > j["max"]:
                raise Code("too_large")
            s = hashlib.sha256(b).hexdigest()
            if j.get("sha256") and s != j["sha256"]:
                raise Code("hash_mismatch")
            f.write(b)
        os.replace(tmp, os.path.join(j["dir"], s))
        out(ok=True, sha256=s, bytes=len(b))
    except Code as e:
        gone(tmp)
        out(ok=False, error=str(e))
    except Exception as e:
        gone(tmp)
        out(ok=False, error="save_" + type(e).__name__.lower()[:24])
def write(j):
    fd, tmp = tmp_in(os.path.dirname(j["out"]))
    try:
        with os.fdopen(fd, "wb") as f:
            for p in j["parts"]:
                if "t" in p:
                    f.write(p["t"].encode("utf-8"))
                    continue
                with open(p["f"], "rb") as src:
                    while True:
                        b = src.read(3 << 20)
                        if not b:
                            break
                        f.write(base64.b64encode(b))
        os.replace(tmp, j["out"])
        os.chmod(j["out"], 0o600)
        out(ok=True, bytes=os.path.getsize(j["out"]))
    except Exception as e:
        gone(tmp)
        out(ok=False, error="write_" + type(e).__name__.lower()[:24])
os.umask(0o077)
{"download": download, "save": save, "write": write}[sys.argv[1]](json.load(sys.stdin))
`

/** The helper's answer: its one JSON line, or null when no interpreter here ran it. */
async function helper($: EngineInterface, op: 'download' | 'save' | 'write', input: unknown, timeoutMs: number): Promise<Record<string, unknown> | null> {
  for (const py of [['python3'], ['python'], ['py', '-3']]) {
    let r: { exitCode: number; stdout: string }
    try {
      r = await $.process.run([...py, '-c', MEDIA_PY, op], { stdin: JSON.stringify(input), timeoutMs })
    } catch {
      // that interpreter is not here: the next
      continue
    }
    const last = String(r.stdout ?? '').trim().split('\n').at(-1) ?? ''
    if (!last && r.exitCode !== 0) continue
    try {
      const j = JSON.parse(last) as unknown
      return j && typeof j === 'object' ? (j as Record<string, unknown>) : null
    } catch {
      return null
    }
  }
  return null
}

/** A folder of the owner's alone (0700), made where it is not there yet. Where neither command is here (Windows), the first write makes it. */
async function privateDir($: EngineInterface, path: string): Promise<void> {
  for (const argv of [['mkdir', '-p', '-m', '700', path], ['chmod', '700', path]]) {
    try {
      await $.process.run(argv, { timeoutMs: 5_000 })
    } catch {
      // not here
    }
  }
}

/** A file of the owner's alone (0600). `$.fs.write` takes no mode. */
async function privateFile($: EngineInterface, path: string): Promise<void> {
  try {
    await $.process.run(['chmod', '600', path], { timeoutMs: 5_000 })
  } catch {
    // not here (Windows): the file is in a folder of the owner's
  }
}

/** A regular file's size, or null: none there, a link, or a folder. */
async function sizeOf($: EngineInterface, path: string): Promise<number | null> {
  try {
    const s = await $.fs.stat(path)
    return s.kind === 'file' && !s.isLink && s.size > 0 ? s.size : null
  } catch {
    return null
  }
}

function fromBase64(s: string): Uint8Array | null {
  if (s.length % 4 !== 0 || !/^[A-Za-z0-9+/]*={0,2}$/.test(s)) return null
  try {
    const U = Uint8Array as unknown as { fromBase64?: (s: string) => Uint8Array }
    if (typeof U.fromBase64 === 'function') return U.fromBase64(s)
    const bin = atob(s)
    const out = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
    return out
  } catch {
    return null
  }
}


/** What the page needs: where things go, OW's media route, and the bridge's notice log (ids and codes only). */
export type ViewerDeps = {
  home: string
  /** The thread's folder, absolute. */
  dir: string
  packageId: string
  /** The client's name as the bridge knows it, '' with none. */
  client: string
  /**
   * OW's media route for one item of this package (its document, and its part when it has one): its answer as JSON, or `{ status }`
   * for any other status, or null for none.
   */
  fetch: (doc: string, part: number | null) => Promise<unknown>
  note: (line: string) => Promise<void>
  /** A random tag for a part-written file: left out, a random one. */
  tag?: () => string
}

/** A file for the page (or why an item is named alone: a code, never its words). `sha`: the SHA-256 of the bytes OW sent. */
type Got = { path: string; bytes: number; mime: string; sha?: string } | { skip: string }

/**
 * One item as the page shows it: its file as OW sent it (`fetchRaw`) when the panel can show or play its type (PLAYABLE); a HEIC or
 * HEIF picture turned into a JPEG by `sips` (TO_JPEG), kept beside it in the cache as `<sha>.jpeg`; anything else named alone, and
 * not fetched at all when its type is known before. `room`: the most bytes it may be.
 */
async function fetchItem($: EngineInterface, it: InboundMedia, deps: ViewerDeps, cache: string, room: number): Promise<Got> {
  const told = mimeFor(it.kind, it.mime)
  if (told && !PLAYABLE.has(told) && !TO_JPEG.has(told)) return { skip: 'not_playable' }
  if (it.sha256 && TO_JPEG.has(told)) {
    const size = await sizeOf($, `${cache}/${it.sha256}.jpeg`)
    if (size !== null && size <= Math.min(ITEM_MAX, room)) return { path: `${cache}/${it.sha256}.jpeg`, bytes: size, mime: 'image/jpeg' }
  }
  const raw = await fetchRaw($, it, deps, cache, room)
  if ('skip' in raw || PLAYABLE.has(raw.mime)) return raw
  if (!TO_JPEG.has(raw.mime) || !raw.sha) return { skip: 'not_playable' }
  return toJpeg($, raw.path, `${cache}/${raw.sha}.jpeg`, Math.min(ITEM_MAX, room), deps)
}

/** A HEIC or HEIF picture as a JPEG, by macOS `sips` (0600 in the cache), or why not: `no_sips` where it is not, else a code. */
async function toJpeg($: EngineInterface, from: string, path: string, max: number, deps: ViewerDeps): Promise<Got> {
  const tmp = `${path.slice(0, -'.jpeg'.length)}.part-${(deps.tag ?? randomTag)()}.jpeg`
  let r: { exitCode: number }
  try {
    r = await $.process.run(['sips', '-s', 'format', 'jpeg', from, '--out', tmp], { timeoutMs: CONVERT_MS })
  } catch {
    return { skip: 'no_sips' }
  }
  // sips is macOS's, so its file is moved and dropped with macOS's own commands (no engine has a rename or a remove for every version)
  const drop = () => $.process.run(['rm', '-f', tmp], { timeoutMs: 5_000 }).catch(() => null)
  const size = await sizeOf($, tmp)
  if (r.exitCode !== 0 || size === null) {
    await drop()
    return { skip: 'convert_failed' }
  }
  await privateFile($, tmp)
  if (size > max) {
    await drop()
    return { skip: 'too_large' }
  }
  const moved = await $.process.run(['mv', '-f', tmp, path], { timeoutMs: 5_000 }).catch(() => null)
  if (moved?.exitCode !== 0) {
    await drop()
    return { skip: 'convert_failed' }
  }
  await privateFile($, path)
  return { path, bytes: size, mime: 'image/jpeg' }
}

/**
 * One item into the cache, by its SHA-256: from the cache when it is there at its size, else through OW's media route (its bytes
 * in the answer, or a signed URL the helper downloads), checked against the hash OW gave. `room`: the most bytes it may be.
 */
async function fetchRaw($: EngineInterface, it: InboundMedia, deps: ViewerDeps, cache: string, room: number): Promise<Got> {
  if (it.bytes !== null && it.bytes > Math.min(ITEM_MAX, room)) return { skip: 'too_large' }
  const cachedMime = mimeFor(it.kind, it.mime)
  if (it.sha256 && cachedMime) {
    const size = await sizeOf($, `${cache}/${it.sha256}`)
    if (size !== null && (it.bytes === null || size === it.bytes) && size <= Math.min(ITEM_MAX, room)) return { path: `${cache}/${it.sha256}`, bytes: size, mime: cachedMime, sha: it.sha256 }
  }
  let a: Record<string, unknown>
  try {
    const got = await deps.fetch(it.doc, it.part)
    if (!got || typeof got !== 'object') return { skip: 'no_answer' }
    a = got as Record<string, unknown>
  } catch {
    return { skip: 'no_answer' }
  }
  if (a.ok !== true) {
    const code = typeof a.error === 'string' && CODE.test(a.error) ? a.error : typeof a.status === 'number' ? `status_${a.status}` : 'unreadable'
    return { skip: code }
  }
  if (typeof a.doc === 'string' && a.doc.toLowerCase() !== it.doc) return { skip: 'other_doc' }
  if (typeof a.part === 'number' && a.part !== it.part) return { skip: 'other_part' }
  const mime = mimeFor(it.kind, a.mime, it.mime)
  if (!mime) return { skip: 'no_type' }
  const told = typeof a.sha256 === 'string' && SHA.test(a.sha256.toLowerCase()) ? a.sha256.toLowerCase() : null
  if (told && it.sha256 && told !== it.sha256) return { skip: 'hash_mismatch' }
  const want = it.sha256 ?? told
  const size = typeof a.bytes === 'number' && Number.isSafeInteger(a.bytes) && a.bytes >= 0 ? a.bytes : it.bytes
  const max = Math.min(ITEM_MAX, room)
  if (size !== null && size > max) return { skip: 'too_large' }
  if (typeof a.data_base64 === 'string') {
    const bytes = fromBase64(a.data_base64)
    if (!bytes || !bytes.length) return { skip: 'unreadable' }
    if (bytes.length > max) return { skip: 'too_large' }
    if (size !== null && bytes.length !== size) return { skip: 'size_mismatch' }
    if (want && (await sizeOf($, `${cache}/${want}`)) === bytes.length) return { path: `${cache}/${want}`, bytes: bytes.length, mime, sha: want }
    // ⛔ the helper puts the bytes in the cache, checked against the hash: `$.fs.write` takes text alone on older engines, and
    // they have no rename (a hooks module that names one does not load there at all)
    const r = await helper($, 'save', { data: a.data_base64, dir: cache, max, sha256: want }, FETCH_MS)
    if (!r) return { skip: 'no_helper' }
    if (r.ok !== true) return { skip: typeof r.error === 'string' && CODE.test(r.error) ? r.error : 'save_failed' }
    const sha = typeof r.sha256 === 'string' && SHA.test(r.sha256) ? r.sha256 : ''
    if (!sha || r.bytes !== bytes.length || (want && sha !== want)) return { skip: 'save_failed' }
    return { path: `${cache}/${sha}`, bytes: bytes.length, mime, sha }
  }
  if (typeof a.signed_url === 'string') {
    let https = false
    try {
      https = new URL(a.signed_url).protocol === 'https:'
    } catch {
      // not a URL
    }
    if (!https) return { skip: 'unreadable' }
    // ⛔ the signed URL goes on the helper's standard input alone
    const r = await helper($, 'download', { url: a.signed_url, dir: cache, max, sha256: want, bytes: size }, DOWNLOAD_MS)
    if (!r) return { skip: 'no_helper' }
    if (r.ok !== true) return { skip: typeof r.error === 'string' && CODE.test(r.error) ? r.error : 'download_failed' }
    const sha = typeof r.sha256 === 'string' && SHA.test(r.sha256) ? r.sha256 : ''
    const got = typeof r.bytes === 'number' && Number.isSafeInteger(r.bytes) ? r.bytes : -1
    if (!sha || got <= 0 || got > max || (want && sha !== want)) return { skip: 'download_failed' }
    return { path: `${cache}/${sha}`, bytes: got, mime, sha }
  }
  return { skip: 'unreadable' }
}

function randomTag(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
}


/**
 * The page of what the client sent, written in the thread's folder, or null when none is: nothing to show, nothing could be
 * fetched, no folder, or a write that failed. Every failure is one line in the notice log (ids and codes) and nothing else.
 */
export async function prepareViewer($: EngineInterface, items: readonly InboundMedia[], deps: ViewerDeps): Promise<Viewer | null> {
  const say = (what: string) => deps.note(`inbound media: package ${deps.packageId} ${what}`).catch(() => {})
  if (!items.some(showable) || !deps.dir || !deps.home || !UUID.test(deps.packageId)) return null
  const name = nameOf(deps.client)
  const cache = `${deps.home.replace(/[\\/]+$/, '')}/${CACHE_DIR}`
  await privateDir($, cache)
  const shown: Shown[] = []
  let total = 0
  // the page as it stands with what is shown so far, the item to come named
  let page = pageBytes(viewerParts(name, items.map(item => ({ item }))))
  for (const item of items) {
    if (!showable(item)) {
      shown.push({ item })
      continue
    }
    // what is left of the package's bytes, and of the page's (base64 is four bytes for three)
    const room = Math.min(PACKAGE_MAX - total, Math.floor(((PAGE_MAX - page - 256) * 3) / 4))
    let got: Got
    try {
      got = room > 0 ? await fetchItem($, item, deps, cache, room) : { skip: 'too_large' }
    } catch {
      got = { skip: 'failed' }
    }
    if ('skip' in got) {
      await say(`doc ${item.doc}${item.part === null ? '' : ` part ${item.part}`} named only (${got.skip})`)
      shown.push({ item })
      continue
    }
    total += got.bytes
    page += 4 * Math.ceil(got.bytes / 3) + 256
    shown.push({ item, file: got })
  }
  const count = (kind: MediaKind) => shown.filter(s => s.file && s.item.kind === kind).length
  const viewer: Omit<Viewer, 'path'> = { pictures: count('picture'), videos: count('video'), audio: count('audio'), name }
  if (!viewer.pictures && !viewer.videos && !viewer.audio) return null
  const sep = deps.dir.includes('\\') && !deps.dir.includes('/') ? '\\' : '/'
  const base = `${deps.dir.length > 1 ? deps.dir.replace(/[\\/]+$/, '') : deps.dir}${sep}${MEDIA_DIR}`
  const folder = `${base}${sep}${deps.packageId.slice(0, 12)}`
  const path = `${folder}${sep}${VIEWER_FILE}`
  try {
    await privateDir($, base)
    await privateDir($, folder)
    for (const ignore of [`${base}${sep}.gitignore`, `${folder}${sep}.gitignore`]) {
      await $.fs.write(ignore, '*\n')
      await privateFile($, ignore)
    }
    const parts = viewerParts(name, shown)
    const size = pageBytes(parts)
    if (size > PAGE_MAX) {
      await say(`page not written (too_large)`)
      return null
    }
    // the helper writes the page beside it and puts it in place (0600): the files are bytes, and no engine renames
    const r = await helper($, 'write', { out: path, parts: parts.map(p => (typeof p === 'string' ? { t: p } : { f: p.file })) }, DOWNLOAD_MS)
    if (r?.ok !== true) {
      await say(`page not written (${r && typeof r.error === 'string' && CODE.test(r.error) ? r.error : 'no_helper'})`)
      return null
    }
    await privateFile($, path)
  } catch (err) {
    await say(`page not written (${ERRNO.exec(err instanceof Error ? err.message : String(err))?.[1] ?? 'failed'})`)
    return null
  }
  await say(`page written: ${viewer.pictures + viewer.videos + viewer.audio} shown, ${shown.length - viewer.pictures - viewer.videos - viewer.audio} named`)
  return { path, ...viewer }
}
