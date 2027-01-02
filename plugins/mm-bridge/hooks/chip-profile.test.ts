// 0.7.186 (2026-12-28): after a switch of Claude profiles the line above the message bar said a chip was ready in a thread of the profile the
// person had left. The app here could not open that thread, only that thread could take its chip back, and the record keeps a chip for 30 days.
// A chip in a thread the app here cannot open is named nowhere and stands for no client's one chip; nor is one named for a client whose
// thread the person's server holds.
//
// Every client, person, device and thread below is made up.

import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import { profileHash } from './here'
import { CHIP_GEN, chipsHere } from './register-pure'
import type { Chip, Last } from './register-pure'
import { LONG, ACME, CEDAR, HOUR, NOW, SELF, ago, bandLines, cedarAlone, feed, minutesOn, proposals, thread, tickOnce, tool, world } from './register-world.test-helper'

type On = Parameters<typeof world>[0]
type Opts = NonNullable<Parameters<typeof world>[1]>
type W = ReturnType<typeof world>

const LEFT = 'local_left1'
const OLD = 'local_cedar1'
const chip = (over: Partial<Chip> = {}): Chip => ({
  projectId: CEDAR, signature: 'sig of cedar', taskId: 'task_0000cafe', threadId: LEFT, at: NOW - HOUR, prompt: `[mm-link ${CEDAR}] a kickoff`, auto: true, gen: CHIP_GEN, need: 'here', place: 'Old Shop', ...over,
})
const lastOf = (w: W): Last => w.stored['mm.last'] as Last
const band = async ($: Parameters<typeof bandLines>[0]) => (await bandLines($)).lines.join('\n')
const asked = (w: W, sid: string) => w.calls.filter(c => c.tool === 'get_session' && c.args.session_id === sid).length
/** Cedar, due today, with its thread here and a chip of its on record in LEFT. */
const linked = (on: On, over: Opts = {}, c: Partial<Chip> = {}): W =>
  world(on, { tools: 'start', feed: cedarAlone(), ...over, threads: [thread(OLD, 'Cedar intake', 30, { pinned: true }), ...(over.threads ?? [])], store: { 'mm.links': { [CEDAR]: OLD }, 'mm.autostart': { on: false }, 'mm.chips': [chip(c)], ...(over.store ?? {}) } })

describe('a chip in a thread the app here cannot open', () => {
  test('chipsHere: the chips of the threads named go, this thread\'s own never; with no word every chip stays', () => {
    const chips = [chip(), chip({ threadId: SELF }), chip({ threadId: OLD })]
    expect(chipsHere(chips, { chipsGone: [LEFT, SELF] }, SELF).map(c => c.threadId)).toEqual([SELF, OLD])
    for (const last of [null, undefined, {}, { chipsGone: 'x' as unknown as string[] }]) expect(chipsHere(chips, last, SELF)).toEqual(chips)
  })

  test('⛔ after a profile switch: the line names no chip in a thread of the profile left, and the app is asked about it once', LONG, async ($, on) => {
    const w = linked(on)
    await tickOnce($, w)
    expect(await band($)).toContain('Needs you:')
    expect(await band($)).not.toMatch(/chip is ready|chips ready|Old Shop/)
    expect(lastOf(w).chipsGone).toEqual([LEFT])
    const first = lastOf(w).at
    await minutesOn(w, 11)
    expect(lastOf(w).at).toBeGreaterThan(first)
    expect(asked(w, LEFT)).toBe(1)
    expect(lastOf(w).chipsGone).toEqual([LEFT])
  })

  test('one whose thread is open here is named as before, in the list or past it', async ($, on) => {
    const w = linked(on, { threads: [thread(LEFT, 'Old Shop', 2)], unlisted: [LEFT] })
    await tickOnce($, w)
    expect(await band($)).toContain(' · a chip is ready in Old Shop.')
    expect(lastOf(w).chipsGone).toBeUndefined()
  })

  test('its thread archived here: not named', async ($, on) => {
    const w = linked(on, { threads: [thread(LEFT, 'Old Shop', 2, { isArchived: true })] })
    await tickOnce($, w)
    expect(await band($)).not.toContain('Old Shop')
  })

  test('⛔ the app gives no clear answer about its thread: the chip stays named, and it is asked again', async ($, on) => {
    const w = linked(on, { lookupFails: 'internal error' })
    await tickOnce($, w)
    expect(await band($)).toContain(' · a chip is ready in Old Shop.')
    await minutesOn(w, 11)
    expect(asked(w, LEFT)).toBeGreaterThan(1)
    expect(await band($)).toContain(' · a chip is ready in Old Shop.')
  })

  test('⛔ a client with no thread: a chip the person made in the profile left neither names that thread nor holds back the card here', async ($, on) => {
    const { auto: _auto, gen: _gen, ...made } = chip({ need: 'start' })
    const w = world(on, { tools: 'start', feed: cedarAlone(), store: { 'mm.autostart': { on: false }, 'mm.chips': [made] } })
    await tickOnce($, w)
    await minutesOn(w, 2)
    expect(await band($)).not.toContain('Old Shop')
    expect(((w.stored['mm.chips'] ?? []) as Chip[]).filter(c => c.projectId === CEDAR && c.threadId === SELF && !c.superseded)).toHaveLength(1)
  })

  test('the same chip in a thread open here still is that client\'s one chip', async ($, on) => {
    const { auto: _auto, gen: _gen, ...made } = chip({ need: 'start' })
    const w = world(on, { tools: 'start', feed: cedarAlone(), threads: [thread(LEFT, 'Old Shop', 2)], store: { 'mm.autostart': { on: false }, 'mm.chips': [made] } })
    await tickOnce($, w)
    await minutesOn(w, 2)
    expect(await band($)).toContain('its chip is in Old Shop.')
    expect(((w.stored['mm.chips'] ?? []) as Chip[]).filter(c => c.threadId === SELF)).toEqual([])
  })

  test('mm cards: a bridge card in the profile left is no card up, so the client\'s card goes up', async ($, on) => {
    const file = '/home/someone/Desktop/qa-packets/made-up/cards.json'
    const entry = { title: 'Acme Roofing: reply to the client', prompt: `[mm-link ${ACME}]\nCarry on.`, client: ACME }
    const w = world(on, {
      tools: 'start', feed: feed(), files: { [file]: { text: JSON.stringify([entry]), mtimeMs: NOW - HOUR } },
      store: { 'mm.chips': [chip({ projectId: ACME, need: 'start' })], 'mm.last': { at: NOW - HOUR, member: 'x', items: [], pinned: 0, recs: {}, chipsGone: [LEFT] } },
    })
    await tool($, `cards ${file}`)
    expect(proposals(w).map(c => c.args.title)).toEqual([entry.title])
  })
})

test('⛔ a client whose thread the person\'s server holds on this profile: its old chip is not named, wherever it is', async ($, on) => {
  const env = { CLAUDE_CODE_ENTRYPOINT: 'claude-desktop', HOME: '/home/someone', CLAUDE_CODE_ACCOUNT_UUID: 'acct-b', CLAUDE_CODE_ORGANIZATION_UUID: 'org-b' }
  const device = { name: 'Builder A', label: 'made up', state: 'in_use', reported_at: ago(0.1), extra: [] }
  const row = { project_id: CEDAR, client: 'Cedar Dental', pinned: true, why_not: null, profile_key: await profileHash('acct-b/org-b'), account: 'one', link: 'https://claude.ai/code/session_01MadeUpForThisTest' }
  const devices = [
    { ...device, machine_id: 'aaaaaaaaaaa1', role: 'computer', platform: 'darwin', current: true, items: [] },
    { ...device, machine_id: 'bbbbbbbbbbb3', role: 'server', platform: 'linux', current: false, items: [row] },
  ]
  const w = linked(on, { machineId: 'aaaaaaaaaaa1', env, threads: [thread(LEFT, 'Old Shop', 2)], pinsRead: () => ({ status: 200, body: { ok: true, reports: [], devices } }) })
  await tickOnce($, w)
  expect(lastOf(w).recs[CEDAR]?.server?.how).toBe('here')
  expect(await band($)).not.toMatch(/chip is ready|Old Shop/)
})
