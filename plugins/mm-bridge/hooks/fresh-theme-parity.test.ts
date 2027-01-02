import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'

import { FRESH_SAVING, FRESH_TOKENS, freshSaving } from './threads'

// (0.7.78, Rob 2026-11-25: "I also think that's what should trigger the chip to restart the thread once we hit a certain
// threshold") The bridge's card for a fresh thread follows the same rule as massmarket-theme's glow (0.6.5): `freshSaving`
// is the theme's `savingFor`, and the card shows from the glow's level 2. A test may not import another plugin's files,
// so the theme's `levelFor` is copied here as it is there, and the cases below are the theme's own glow test
// (plugins/massmarket-theme/tests/glow.test.ts), word for word but for the name and the fresh thread's size. A change to
// one rule that the other does not take fails one of the two suites.
// (0.7.109) The rule is shared; the fresh thread's size is not. The glow weighs any thread against any fresh thread
// (the theme's FRESH_TOKENS, 150K, copied below as it is there); the card weighs a client's thread against a fresh one
// doing the same job, which loads the client's project skill and client-reply-prep first (the bridge's FRESH_TOKENS).

/** massmarket-theme's FRESH_TOKENS, as it is there. */
const THEME_FRESH_TOKENS = 150_000

/** massmarket-theme's `levelFor`, as it is there. */
function levelFor(saving: number | undefined): 0 | 1 | 2 | 3 {
  if (saving === undefined || !(saving >= 0.25)) {
    return 0
  }
  if (saving < 0.4) {
    return 1
  }
  if (saving < 0.55) {
    return 2
  }
  return 3
}

describe('(0.7.78) the card for a fresh thread and massmarket-theme\'s glow agree', () => {
  test('the theme\'s glow cases, on the bridge\'s saving at the theme\'s fresh size', () => {
    const savingFor = (tokens: number, isCold: boolean, life: '1h' | '5m' = '1h') => freshSaving(tokens, isCold, life, THEME_FRESH_TOKENS)
    expect(savingFor(150_000, false)).toBe(0)
    expect(levelFor(savingFor(300_000, false))).toBe(0)
    expect(levelFor(savingFor(400_000, false))).toBe(1)
    expect(levelFor(savingFor(500_000, false))).toBe(2)
    expect(Math.round(savingFor(300_000, true) * 1000)).toBe(500)
    expect(levelFor(savingFor(190_000, true))).toBe(0)
    expect(levelFor(savingFor(200_000, true))).toBe(1)
    expect(levelFor(savingFor(260_000, true))).toBe(2)
    expect(levelFor(savingFor(400_000, true))).toBe(3)
    expect(Math.round(savingFor(300_000, true, '5m') * 1000)).toBe(500)
    expect(levelFor(undefined)).toBe(0)
  })

  test('(0.7.109) the card weighs a fresh thread for the client\'s job, larger than the glow\'s: the same rule, scaled', () => {
    expect(FRESH_TOKENS).toBe(215_000)
    expect(FRESH_TOKENS).toBeGreaterThan(THEME_FRESH_TOKENS)
    // the same rule: scale the thread by the ratio of the two fresh sizes and the saving is the same
    for (const tokens of [150_000, 258_000, 320_000, 450_000]) {
      for (const cold of [false, true]) {
        for (const life of ['1h', '5m'] as const) {
          const scaled = (tokens * FRESH_TOKENS) / THEME_FRESH_TOKENS
          expect(Math.abs(freshSaving(scaled, cold, life) - freshSaving(tokens, cold, life, THEME_FRESH_TOKENS))).toBeLessThan(1e-12)
        }
      }
    }
  })

  test('the card shows exactly where the glow reaches level 2', () => {
    for (const tokens of [200_000, 249_000, 250_000, 320_000, 333_000, 334_000, 393_000, 394_000, 487_000, 488_000, 650_000, 1_000_000]) {
      for (const cold of [false, true]) {
        for (const life of ['1h', '5m'] as const) {
          for (const fresh of [THEME_FRESH_TOKENS, FRESH_TOKENS]) {
            const saving = freshSaving(tokens, cold, life, fresh)
            expect(saving >= FRESH_SAVING).toBe(levelFor(saving) >= 2)
          }
        }
      }
    }
  })
})
