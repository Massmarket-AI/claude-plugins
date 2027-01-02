import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'

import { buildLists, buildQueue, pinsNow, titleFor } from './queue'
import type { Feed, FeedDraft, QueueItem } from './queue'

// A reply package a NEW RULE reopens (OW, 2026-11-29). Lewis Hobart (Harrington Colton) wrote on LinkedIn on Tue Nov 10.
// Package d169bfa1 suggested no reply and Rob's go closed it with no reply owed on Nov 12. On Sun Nov 29 the LinkedIn
// playbook's §3d rule made one reply owed again, and package c41064f5 was stored covering the same Nov 10 message. With no
// `due_at` on its feed row the bridge counted 24 business hours from `covers_through` and named the thread "🔴 12d late, due
// Nov 11"; Rob asked why it reached him 12 days late, and nothing had been missed. OW now sends `due_at` on such a package,
// 24 business hours after it was stored, and the bridge trusts it (as it has trusted a `due_at` string since 0.5.2, R17).

const KEVIN = '8d4a0e27-e071-42be-984f-1c9a4c03a8bc'
const PKG = 'c41064f5-64f0-4278-b25f-0b7de92b37dc'
const ROB = 'rob@example.com'
/** Sun Nov 29, 5:00 PM ET: half an hour after the package was stored (4:32 PM ET). */
const SUN = Date.parse('2026-11-29T22:00:00Z')
/** Mon Nov 30, 6:00 PM ET. */
const MON = Date.parse('2026-11-30T23:00:00Z')

const feed = (draft: Partial<FeedDraft>): Feed => ({
  member: ROB,
  role: 'builder',
  drafts: [
    {
      package_id: PKG,
      project_id: KEVIN,
      project_name: 'Harrington Colton & Associates — Lewis Hobart',
      status: 'prepared',
      covers_through: '2026-11-10T15:51:34.475Z',
      drafts_ready: 1,
      drafts_unsent: 1,
      flagged_for_rob: false,
      picked_up_by: null,
      picked_up_at: null,
      project_owner_email: ROB,
      ...draft,
    },
  ],
})

/** As OW sends it: due Mon Nov 30, 11:59 PM ET, one business day after Sunday's build. */
const reopened = feed({ due_at: '2026-12-01T04:59:00.000Z' })

describe("a package a new rule reopens: due from when it was stored, never from the old message", () => {
  test('OW gives its due time: the ready row is due Mon Nov 30, 11:59 PM ET, and its thread reads left, not late', async () => {
    const it = buildQueue(reopened, SUN)[0] as QueueItem
    expect(it.kind).toBe('ready')
    expect(it.packageId).toBe(PKG)
    expect(it.dueAt).toBe(Date.parse('2026-12-01T04:59:00.000Z'))
    expect(titleFor(it, SUN)).not.toMatch(/late/)
    expect(titleFor(it, SUN)).toMatch(/^🟡 /)
    // It is due within 24 business hours, so it pins as any reply due tomorrow does.
    expect(pinsNow(it, SUN)).toBe(true)
  })

  test('on Monday evening it is still on time; only after Mon 11:59 PM ET would it read late', async () => {
    const it = buildQueue(reopened, MON)[0] as QueueItem
    expect(titleFor(it, MON)).not.toMatch(/late/)
    const tue = Date.parse('2026-12-01T15:00:00Z')
    expect(titleFor(buildQueue(reopened, tue)[0] as QueueItem, tue)).toMatch(/late/)
  })

  test('it is listed: its due time is well inside the list floor', async () => {
    expect(buildLists(reopened, SUN).queue.map(i => i.packageId)).toEqual([PKG])
  })

  test('without OW\'s due time (an older OW) the row falls back to covers_through: the "12d late, due Nov 11" Rob saw', async () => {
    const it = buildQueue(feed({}), SUN)[0] as QueueItem
    expect(it.dueAt).toBe(Date.parse('2026-11-11T15:51:34.475Z'))
    expect(titleFor(it, SUN)).toMatch(/^🔴 12d late, due Nov 11/)
  })
})
