// (0.7.122) `mm card`'s answer when the client sent pictures, videos or audio (Rob, 2026-12-10: "Well, play videos and see images."):
// OW's pickup read lists them (`inbound_media`), the bridge fetches them through the media route and writes the page of them in the
// thread's folder, and the answer has the thread open that page with SendUserFile before its line. Every other answer, and every
// answer with nothing to show, is word for word what it was.
import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import type { Engine } from 'claude-code/testing'

import { SMS_PAGE, SMS_TREE } from './card-fixture.test-helper'
import { withViewer } from './register'
import { ACME, NOW, PANE, PKG, SELF, SELF_CLI, buttons, declared, feed, lines, mm, tool, world } from './register-world.test-helper'

const LABEL = SMS_TREE.label
const ROOT = '/work/thread'
const VIEWER = `${ROOT}/.mm-package-media/aaaaaaaa-bbb/what-they-sent.html`
const PICTURE = 'dddddddd-0000-4000-8000-000000000001'
const VIDEO = 'dddddddd-0000-4000-8000-000000000002'
const FILE = 'dddddddd-0000-4000-8000-000000000003'
/** (the contract, later on 2026-12-10) A HighLevel text's document, holding two pictures: one item each, by part. */
const TEXT = 'dddddddd-0000-4000-8000-000000000004'
const PNG2_B64 = btoa('ZZ_second_picture_bytes')
/** Made-up bytes: never a real picture, never anyone's words. */
const PNG_B64 = btoa('ZZ_picture_bytes')
const MP4_B64 = btoa('ZZ_video_bytes')

const READY = `card ready: Package ${LABEL}. The whole package is checked and drawn in this thread, under the one line you print now, and in the side pane. Do not print the page. Print one line saying the card is below, the go comes from its box, and they can say "print the page" if any of it doesn't show, ending "Package ${LABEL}.", then wait for the person.`
/** The sentence the answer carries for the page written (the manager's words, the count, the path and the name filled in). */
const SENT = (words: string) =>
  `They sent ${words}: first call SendUserFile with files ["${VIEWER}"], display "render", status "normal" and caption "What Acme Roofing sent", so the person sees them beside the package; then `
const READY_WITH = (words: string) =>
  `card ready: Package ${LABEL}. The whole package is checked and drawn in this thread, under the one line you print now, and in the side pane. ${SENT(words)}do not print the page. Print one line saying the card is below, the go comes from its box, and they can say "print the page" if any of it doesn't show, ending "Package ${LABEL}.", then wait for the person.`

const media = (doc: string, kind: string, mime: string, line: string, at: string) => ({
  doc, parent_doc: 'dddddddd-0000-4000-8000-000000000009', kind, name: 'ZZ_name', mime, type_label: 'X', bytes: 14, size_label: '14 B', sha256: null,
  from: 'ZZ_sender', at, channel: 'gmail', stored: true, line,
})
const INBOUND = [
  media(PICTURE, 'picture', 'image/png', 'Picture from ZZ_sender, Wed 12/10 4:44 PM: `ZZ_pic.png`, PNG, 16 B (doc `dddddddd`)', '2026-12-10T21:44:00Z'),
  media(VIDEO, 'video', 'video/mp4', 'Video from ZZ_sender, Wed 12/10 4:45 PM: `ZZ_clip.mp4`, MP4, 14 B (doc `dddddddd`)', '2026-12-10T21:45:00Z'),
  media(FILE, 'file', 'application/pdf', 'File from ZZ_sender, Wed 12/10 4:46 PM: `ZZ_quote.pdf`, PDF, 9 B (doc `dddddddd`)', '2026-12-10T21:46:00Z'),
]
const PICKUP = { markdown: SMS_PAGE, package_sha256: SMS_TREE.package_sha256 }
const WITH_MEDIA = { ...PICKUP, inbound_media: INBOUND }

/** OW's media route: each stored picture and video, its bytes in the answer; a text's pictures by their part. */
const route = (url: string) => {
  const doc = new URL(url).searchParams.get('doc')
  const part = new URL(url).searchParams.get('part')
  if (new URL(url).searchParams.get('package_id') !== PKG) return { status: 404, body: { ok: false, error: 'not_in_package' } }
  if (doc === TEXT && part === '0') return { status: 200, body: { ok: true, doc, part: 0, name: 'ZZ_a.png', mime: 'image/png', bytes: 16, sha256: null, data_base64: PNG_B64 } }
  if (doc === TEXT && part === '1') return { status: 200, body: { ok: true, doc, part: 1, name: 'ZZ_b.png', mime: 'image/png', bytes: 23, sha256: null, data_base64: PNG2_B64 } }
  if (part !== null) return { status: 404, body: { ok: false, error: 'not_in_package' } }
  if (doc === PICTURE) return { status: 200, body: { ok: true, doc, name: 'ZZ_pic.png', mime: 'image/png', bytes: 16, sha256: null, data_base64: PNG_B64 } }
  if (doc === VIDEO) return { status: 200, body: { ok: true, doc, name: 'ZZ_clip.mp4', mime: 'video/mp4', bytes: 14, sha256: null, data_base64: MP4_B64 } }
  return { status: 404, body: { ok: false, error: 'not_in_package' } }
}

const own = (over: Record<string, unknown> = {}) => ({
  feed: feed({ threads: [declared(ACME, SELF_CLI, 1)] }),
  store: { 'mm.threads': { [SELF_CLI]: { app: SELF, at: NOW } } },
  renderer: 'tree' as const,
  pickup: WITH_MEDIA,
  media: route,
  ...over,
})
/** This thread's client in the pane, drawn on the desktop. */
const shown = async ($: Engine) => {
  await mm($, '')
  const u = await $.ui.mount({ plugin: 'mm-bridge', surface: 'desktop', component: 'Pane', requestId: 'mm-queue', props: PANE })
  await mm($, 'view')
  return u
}
const endTurn = ($: Engine) => $.turn.complete({ answer: '', durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer' } as never)

describe('0.7.122 `mm card` with what the client sent', () => {
  test('ready: the page of the picture and the video is written in the thread\'s folder, and the answer opens it with SendUserFile first, every other word as it was', async ($, on) => {
    const w = world(on, own())
    on('session.root', () => ({ value: ROOT }))
    const u = await shown($)
    const answer = await tool($, `card ${PKG}`)
    expect(answer).toBe(READY_WITH('one picture and one video'))
    // the first sentence is still the one the send gate and CARD_READY_HEAD read
    expect(answer).toMatch(/^card ready: Package [0-9a-f]{12}\./)
    // the page: the picture and the video from data: URLs under their lines, the file named alone; 0600 in 0700 folders, with .gitignore *
    const page = w.mediaDisk.get(VIEWER)
    expect(page?.mode).toBe(0o600)
    expect(page?.text).toContain('<h1>What Acme Roofing sent</h1>')
    expect(page?.text).toContain(`<img alt="" src="data:image/png;base64,${PNG_B64}">`)
    expect(page?.text).toContain(`<video controls playsinline preload="metadata" src="data:video/mp4;base64,${MP4_B64}"></video>`)
    expect(page?.text).toContain('<p>File from ZZ_sender, Wed 12/10 4:46 PM: <code>ZZ_quote.pdf</code>, PDF, 9 B (doc <code>dddddddd</code>)</p>\n</body>')
    expect(w.mediaDisk.get(`${ROOT}/.mm-package-media/.gitignore`)).toMatchObject({ text: '*\n', mode: 0o600 })
    expect(w.mediaDisk.get(`${ROOT}/.mm-package-media/aaaaaaaa-bbb/.gitignore`)).toMatchObject({ text: '*\n', mode: 0o600 })
    for (const dir of [`${ROOT}/.mm-package-media`, `${ROOT}/.mm-package-media/aaaaaaaa-bbb`, '/home/someone/.claude/mm-bridge/media-cache'])
      expect(w.mediaDisk.get(dir), dir).toMatchObject({ dir: true, mode: 0o700 })
    // OW asked for the stored picture and video alone, with the tracker token; never the file
    expect(w.mediaAsks.map(a => new URL(a.url).searchParams.get('doc'))).toEqual([PICTURE, VIDEO])
    expect(w.mediaAsks.every(a => a.headers.Authorization === 'Bearer fixture-token-not-a-real-one')).toBe(true)
    // the log names ids and codes alone
    const log = w.written.filter(f => f.path.endsWith('bridge-notices.log')).map(f => f.text).join('\n')
    expect(log).toContain(`inbound media: package ${PKG} page written: 2 shown, 1 named`)
    expect(log).not.toMatch(/ZZ_|Acme Roofing|\.png|\.mp4/)
    // (0.7.36) the ready answer still leaves this version pending, so the box opens at the end of the turn
    await endTurn($)
    expect((await buttons(u)).some(([k]) => k === `mm-card-sign-btn:${LABEL}`)).toBe(true)
    await u.unmount()
  })

  test('two pictures of one HighLevel text: each asked for by its part, both on the page', async ($, on) => {
    const two = [
      { ...media(TEXT, 'picture', 'image/png', 'Picture from ZZ_sender, Wed 12/10 4:40 PM: `ZZ_a.png`, PNG, 16 B (doc `dddddddd`)', '2026-12-10T21:40:00Z'), parent_doc: TEXT, part: 0 },
      { ...media(TEXT, 'picture', 'image/png', 'Picture from ZZ_sender, Wed 12/10 4:40 PM: `ZZ_b.png`, PNG, 23 B (doc `dddddddd`)', '2026-12-10T21:40:00Z'), parent_doc: TEXT, part: 1, bytes: 23 },
    ]
    const w = world(on, own({ pickup: { ...PICKUP, inbound_media: [...two, ...INBOUND.map(m => ({ ...m, part: null }))] } }))
    on('session.root', () => ({ value: ROOT }))
    const u = await shown($)
    expect(await tool($, `card ${PKG}`)).toBe(READY_WITH('three pictures and one video'))
    expect(w.mediaAsks.map(a => new URL(a.url).search)).toEqual([
      `?package_id=${PKG}&doc=${TEXT}&part=0`,
      `?package_id=${PKG}&doc=${TEXT}&part=1`,
      `?package_id=${PKG}&doc=${PICTURE}`,
      `?package_id=${PKG}&doc=${VIDEO}`,
    ])
    const page = w.mediaDisk.get(VIEWER)?.text ?? ''
    expect(page.indexOf(`data:image/png;base64,${PNG_B64}`) < page.indexOf(`data:image/png;base64,${PNG2_B64}`)).toBe(true)
    expect(page.indexOf(`data:image/png;base64,${PNG2_B64}`) > 0).toBe(true)
    await u.unmount()
  })

  test('the same answer for a typed /mm card (the person\'s, who has no SendUserFile) and for a sub-agent\'s call: as it was, and OW\'s media route is not asked', async ($, on) => {
    const w = world(on, own())
    on('session.root', () => ({ value: ROOT }))
    const u = await shown($)
    expect(await mm($, `card ${PKG}`)).toBe(READY)
    const sub = String(((await $.tool.call({ tool: 'mcp__mm-bridge__mm', args: `card ${PKG}`, agentId: 'agent_1' } as never)) as { result?: unknown }).result ?? '')
    expect(sub).toBe(READY)
    expect(w.mediaAsks).toEqual([])
    expect(w.mediaDisk.get(VIEWER)).toBeUndefined()
    await u.unmount()
  })

  test('not ready, the page to print: the sentence comes before "print the whole page", and the reason is kept', async ($, on) => {
    const LINE = `A line only OW prints about the package, long enough to be cut ${'x'.repeat(40)}`
    const w = world(on, own({ pickup: { ...WITH_MEDIA, markdown: `${SMS_PAGE}\n\n${LINE}` } }))
    on('session.root', () => ({ value: ROOT }))
    const u = await shown($)
    expect(await tool($, `card ${PKG}`)).toBe(`card not ready: the page holds a line the card does not (${LINE.slice(0, 60)}). ${SENT('one picture and one video')}print the whole page.`)
    expect(w.mediaDisk.get(VIEWER)?.mode).toBe(0o600)
    await u.unmount()
  })

  test('an answer that prints no page carries no sentence: a lead sample not built, and an id that is not whole', async ($, on) => {
    const SAMPLE = '- Sample not built: 1 lead sample(s) this package promises. Recommend: build it before the go (client-reply-prep §9.2a step 2), then read the package again.'
    const w = world(on, own({ pickup: { ...WITH_MEDIA, markdown: `${SMS_PAGE}\n\n### Findings\n\n${SAMPLE}\n\n### Links\n\n- none` } }))
    on('session.root', () => ({ value: ROOT }))
    const u = await shown($)
    expect(await tool($, `card ${PKG}`)).toBe(
      'card not ready: a lead sample this package promises is not built yet. Build it first (client-reply-prep §9.2a step 2), then ask mm card again. Do not ask for the go on this package until then.',
    )
    expect(await tool($, 'card aaaaaaaa')).toBe('card not ready: give the whole package id, not the 8-character tag, and ask again.')
    expect(w.mediaAsks).toEqual([])
    await u.unmount()
  })

  test('a download that failed: the answer is word for word as before, and no page is written', async ($, on) => {
    const w = world(on, own({ media: () => ({ status: 500, body: { ok: false, error: 'storage_unavailable' } }) }))
    on('session.root', () => ({ value: ROOT }))
    const u = await shown($)
    expect(await tool($, `card ${PKG}`)).toBe(READY)
    expect(w.mediaAsks).toHaveLength(2)
    expect([...w.mediaDisk.keys()].filter(p => p.startsWith(ROOT))).toEqual([])
    const log = w.written.filter(f => f.path.endsWith('bridge-notices.log')).map(f => f.text).join('\n')
    expect(log).toContain(`inbound media: package ${PKG} doc ${PICTURE} named only (storage_unavailable)`)
    await u.unmount()
  })

  test('OW\'s media route with no answer at all: the answer as before, and no page', async ($, on) => {
    const w = world(on, own({ media: () => 'network' }))
    on('session.root', () => ({ value: ROOT }))
    const u = await shown($)
    expect(await tool($, `card ${PKG}`)).toBe(READY)
    expect(w.mediaAsks).toHaveLength(2)
    expect(w.mediaDisk.get(VIEWER)).toBeUndefined()
    await u.unmount()
  })

  for (const [name, pickup] of [
    ['no inbound_media', PICKUP],
    ['an empty list', { ...PICKUP, inbound_media: [] }],
    ['a file alone', { ...PICKUP, inbound_media: [INBOUND[2]] }],
    ['nothing stored', { ...PICKUP, inbound_media: INBOUND.map(m => ({ ...m, stored: false })) }],
  ] as const) {
    test(`nothing to show (${name}): the answer as before, and OW's media route is not asked`, async ($, on) => {
      const w = world(on, own({ pickup }))
      on('session.root', () => ({ value: ROOT }))
      const u = await shown($)
      expect(await tool($, `card ${PKG}`)).toBe(READY)
      expect(w.mediaAsks).toEqual([])
      expect([...w.mediaDisk.keys()]).toEqual([])
      expect((await lines(u)).join('\n')).not.toContain('What Acme Roofing sent')
      await u.unmount()
    })
  }

  test('withViewer: only the three answers that print or stand in for the page take the sentence, each otherwise word for word', () => {
    const s = 'They sent one picture: first call X; then '
    expect(withViewer(READY, s)).toBe(READY.replace('Do not print the page.', `${s}do not print the page.`))
    expect(withViewer('card not ready: the card could not be checked. Print the whole page.', s)).toBe(`card not ready: the card could not be checked. ${s}print the whole page.`)
    for (const other of [
      'card not ready: give the whole package id, not the 8-character tag, and ask again.',
      'card not ready: a lead sample this package promises is not built yet. Build it first (client-reply-prep §9.2a step 2), then ask mm card again. Do not ask for the go on this package until then.',
      `${READY} And more.`,
      'Nothing needs you right now.',
    ])
      expect(withViewer(other, s)).toBe(other)
    expect(withViewer(READY, '')).toBe(READY)
  })
})
