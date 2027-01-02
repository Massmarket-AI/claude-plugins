// 0.7.175: a scroll of the side pane (Rob, 2026-12-26: "Side panel keeps getting stuck when I try to scroll down. It jumps back up").
// Each store read takes the whole file, and the engine asks for the pane again at every step of a scroll. Every client is made up.
import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import { LONG, PANE, buttons, feed, lines, mm, pane, tickOnce, world } from './register-world.test-helper'
import { PANE_KEPT_MS, paneAsk } from './register-state'
import { SEEN_PACKAGES_MAX, keptPackages, packageArrived } from './threads'

const at = (offset: number, over: Record<string, unknown> = {}) => ({ ...PANE, scroll: { ...PANE.scroll, offset }, ...over })

describe('a scroll of the side pane', () => {
  test('reads nothing from the store again, and draws the same pane', LONG, async ($, on) => {
    const w = world(on, { feed: feed() })
    await tickOnce($, w)
    const ui = await pane($)
    const first = await lines(ui)
    expect(first).toContain('Needs you (3)')
    const before = w.storeCalls.gets
    for (const offset of [1, 2, 3, 9, 4]) {
      await ui.redraw(at(offset) as never)
      expect(await lines(ui)).toEqual(first)
    }
    expect(w.storeCalls.gets).toBe(before)
    await ui.unmount()
  })

  test('⛔ what the bridge learns meanwhile is drawn at the next step', LONG, async ($, on) => {
    const w = world(on, { feed: feed({ drafts: [] }) })
    await tickOnce($, w)
    const ui = await pane($)
    await ui.redraw(at(1) as never)
    expect(await lines(ui)).not.toContain('Needs you (3)')
    w.setFeed(feed())
    await mm($, '')
    await ui.redraw(at(2) as never)
    expect(await lines(ui)).toContain('Needs you (3)')
    await ui.unmount()
  })

  test('the store is read again after a while, on another size, and when a part is folded', LONG, async ($, on) => {
    const w = world(on, { feed: feed() })
    await tickOnce($, w)
    const ui = await pane($)
    const reads = () => w.storeCalls.getKeys['mm.panel'] ?? 0
    let n = reads()
    await ui.redraw(at(1) as never)
    expect(reads()).toBe(n)
    await w.clock.advance(PANE_KEPT_MS)
    n = reads()
    await ui.redraw(at(2) as never)
    expect(reads()).toBeGreaterThan(n)
    n = reads()
    await ui.redraw(at(3, { bodyColumns: 60 }) as never)
    expect(reads()).toBeGreaterThan(n)
    // folded by a press while scrolled: drawn folded at once, and still folded at the next step
    const open = await lines(ui)
    expect((await buttons(ui)).map(b => b[0])).toContain('mm-needs-toggle')
    await ui.press({ key: 'mm-needs-toggle' })
    const folded = await lines(ui)
    expect(folded.length).toBeLessThan(open.length)
    await ui.redraw(at(4, { bodyColumns: 60 }) as never)
    expect(await lines(ui)).toEqual(folded)
    await ui.unmount()
  })

  test('only the place of the scroll is left out of what a draw is told apart by', () => {
    const e = (props: unknown, viewport: unknown = { columns: 80 }) => paneAsk({ surface: 'desktop', requestId: 'mm-queue', viewport, props })
    expect(e(at(7)).ask).toBe(e(at(0)).ask)
    expect(e(at(7)).offset).toBe(7)
    expect(e({}).offset).toBe(0)
    expect(e(at(0, { isFocused: true })).ask).not.toBe(e(at(0)).ask)
    expect(e(at(0), { columns: 60 }).ask).not.toBe(e(at(0)).ask)
  })
})

describe('the pane goes to its top once for a package', () => {
  test('one that left the list for a sync and came back did not arrive again', () => {
    let had: string[] | null = null
    const sync = (ready: string[]) => {
      const arrived = packageArrived(had, ready)
      had = keptPackages(had, ready)
      return arrived
    }
    expect(sync(['a'])).toBe(false)
    expect(sync([])).toBe(false)
    expect(sync(['a'])).toBe(false)
    expect(sync(['a', 'b'])).toBe(true)
    expect(sync(['b'])).toBe(false)
    expect(sync(['a', 'b'])).toBe(false)
    expect(sync(['c'])).toBe(true)
  })
  test('what it remembers has an end, and what is ready now is in it', () => {
    const many = Array.from({ length: SEEN_PACKAGES_MAX + 5 }, (_, n) => `p${n}`)
    const kept = keptPackages(many, ['now'])
    expect(kept.length).toBe(SEEN_PACKAGES_MAX)
    expect(kept.at(-1)).toBe('now')
  })
})
