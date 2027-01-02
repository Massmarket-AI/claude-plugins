// (0.7.193) A pin that goes soon after the reply does: look-again.ts, and what counts as a send or a close (queue.ts).
//
// (2026-12-29) A client's thread stayed pinned for four minutes after its reply went out and its tickets were closed: "Why is this still
// pinned for me?" Every client and person below is made up.
import { describe, expect } from 'claude-code/testing'
import { test } from './test-limit.test-helper'
import type { Engine } from 'claude-code/testing'
import { LOOK_AGAIN_MS, LOOK_AGAIN_TRIES, stillWaits } from './look-again'
import { isClosingRoute, isHandSend, isTicketRoute } from './queue'
import { VERSION } from './register'
import { ACME, BOLT, HOUR, NOW, SELF, closeouts, feed, mailFor, thread, tickOnce, world } from './register-world.test-helper'

const HELPER = '~/.claude/skills/team-api-gateway/scripts/mm-api.mjs'
const IN_VARIABLE = [`M=${HELPER}; node $M`, `M=${HELPER}\nnode "$M"`, `export MM=${HELPER} && node \${MM}`, `CALL="node ${HELPER}"; $CALL`]

describe('what is a close or a send, however the command names its script', () => {
  test('the helper by its path, or by a variable that holds it', () => {
    for (const call of [`node ${HELPER}`, `node "${HELPER}"`, ...IN_VARIABLE]) {
      expect(isTicketRoute(`${call} ext POST /ticket-status --body '{"status":"resolved"}'`), call).toBe(true)
      expect(isClosingRoute(`${call} ext POST /reply-draft/sent --body '{}'`), call).toBe(true)
      expect(isClosingRoute(`${call} ext POST /reply-package/no-reply --body '{}'`), call).toBe(true)
      expect(isHandSend(`${call} highlevel POST /conversations/messages --body-file m.json`), call).toBe(true)
    }
  })

  test('⛔ never a read, another route, or words about a call', () => {
    for (const call of [`node ${HELPER}`, ...IN_VARIABLE]) {
      expect(isTicketRoute(`${call} ext GET '/ticket-status?ticket_id=1a2b3c4d'`), call).toBe(false)
      expect(isTicketRoute(`${call} ext POST /ticket-create --body '{}'`), call).toBe(false)
      expect(isClosingRoute(`${call} ext POST /reply-draft/revise --body '{}'`), call).toBe(false)
      expect(isClosingRoute(`${call} ext GET /reply-package?id=1`), call).toBe(false)
      expect(isHandSend(`${call} highlevel GET /conversations/messages/abc`), call).toBe(false)
      expect(isHandSend(`${call} highlevel POST /conversations/search`), call).toBe(false)
    }
    // the helper is not named anywhere: another program's `ext`
    expect(isTicketRoute('node $M ext POST /ticket-status')).toBe(false)
    expect(isTicketRoute('git commit -m "mm-api.mjs: say that ext POST /ticket-status asks for a sync"')).toBe(false)
  })

  test('the package sender with its path in a variable; ⛔ never its dry run', () => {
    const run = 'P=~/x/scripts/send_package.py; python3 "$P" --package 1a2b --package-sha256 abcd'
    expect(isClosingRoute(run)).toBe(true)
    expect(isClosingRoute(`${run} --dry-run`)).toBe(false)
    expect(isClosingRoute('P=other.py; python3 $P --package 1a2b --package-sha256 abcd')).toBe(false)
  })

  test('an email sent by hand, on one line or several; ⛔ without --send it only shows the email', () => {
    const args = '--as-user a@example.com --to b@example.com --subject "Hi" --body-file b.txt'
    expect(isHandSend(`python3 scripts/send-client-email.py ${args} --send`)).toBe(true)
    expect(isHandSend(`S=scripts/send-client-email.py; python3 $S ${args} --send`)).toBe(true)
    expect(isHandSend('python3 scripts/send-client-email.py --as-user a@example.com \\\n  --to b@example.com \\\n  --send')).toBe(true)
    expect(isHandSend(`python3 scripts/send-client-email.py ${args}`)).toBe(false)
    expect(isHandSend(`python3 scripts/send-client-email.py ${args} --send-later`)).toBe(false)
    expect(isHandSend(`python3 scripts/send-client-email.py ${args}\necho --send`)).toBe(false)
    expect(isHandSend('grep -n -- --send scripts/send-client-email.py')).toBe(false)
    // and it says nothing of whose thread this is
    expect(isClosingRoute(`python3 scripts/send-client-email.py ${args} --send`)).toBe(false)
  })
})

test('stillWaits: a message of that client from before the send; never a later one, another client\'s, or a damaged item', () => {
  const item = (projectId: string, at: string, messages = 1) => ({ projectId, messages, mail: [{ at, sender: 's', subject: 'x', snippet: '' }] })
  const before = new Date(NOW - 1_000).toISOString()
  const after = new Date(NOW + 1_000).toISOString()
  expect(stillWaits([item(ACME, before)], ACME, NOW)).toBe(true)
  expect(stillWaits([item(ACME, after)], ACME, NOW)).toBe(false)
  expect(stillWaits([item(BOLT, before)], ACME, NOW)).toBe(false)
  expect(stillWaits([item(ACME, before, 0)], ACME, NOW)).toBe(false)
  expect(stillWaits([null, { projectId: ACME, messages: 1 }, item(ACME, 'no time')], ACME, NOW)).toBe(false)
  expect(stillWaits(undefined, ACME, NOW)).toBe(false)
})

describe('after a reply went out, the list is read again until OW has it', () => {
  const EMAIL = 'python3 scripts/send-client-email.py --as-user a@example.com --to b@example.com --send'
  const TICKET = `node ${HELPER} ext POST /ticket-status --body '{"status":"resolved"}'`
  const bash = ($: Engine, command: string) => $.tool.call({ tool: 'Bash', command } as never)
  /** Another thread polls: this one's own timer never syncs. */
  const store = { 'mm.lease': { owner: 'another-session', until: NOW + 24 * HOUR, version: VERSION }, 'mm.links': { [ACME]: SELF } }
  const waiting = () => feed({ drafts: [], tickets: {}, threads: [], mail: [mailFor(ACME, 'Acme Roofing — Pat', 20)] })
  const answered = () => feed({ drafts: [], tickets: {}, threads: [], mail: [] })
  const threads = () => [thread(SELF, 'Acme Roofing', 1)]

  test('the email is linked 75 seconds after it went: the pin is off within two minutes, and the looking stops', async ($, on) => {
    const w = world(on, { store, feed: waiting(), threads: threads() })
    await tickOnce($, w)
    await bash($, EMAIL)
    await w.clock.advance(1_000)
    expect(closeouts(w)).toBe(1)
    expect(w.threads.get(SELF)?.pinned).toBe(true)
    await w.clock.advance(LOOK_AGAIN_MS)
    expect(closeouts(w)).toBe(2)
    expect(w.threads.get(SELF)?.pinned).toBe(true)
    w.setFeed(answered())
    await w.clock.advance(LOOK_AGAIN_MS)
    expect(closeouts(w)).toBe(3)
    expect(w.threads.get(SELF)?.pinned).toBe(false)
    for (let i = 0; i < 6; i++) await w.clock.advance(LOOK_AGAIN_MS)
    expect(closeouts(w)).toBe(3)
  })

  test('nothing waits after the first sync: no look reads the list again', async ($, on) => {
    const w = world(on, { store, feed: answered(), threads: threads() })
    await tickOnce($, w)
    await bash($, EMAIL)
    for (let i = 0; i < 7; i++) await w.clock.advance(LOOK_AGAIN_MS)
    expect(closeouts(w)).toBe(1)
  })

  test('⛔ it never links: five looks and no more', async ($, on) => {
    const w = world(on, { store, feed: waiting(), threads: threads() })
    await tickOnce($, w)
    await bash($, EMAIL)
    for (let i = 0; i < 12; i++) await w.clock.advance(LOOK_AGAIN_MS)
    expect(closeouts(w)).toBe(1 + LOOK_AGAIN_TRIES)
    expect(w.threads.get(SELF)?.pinned).toBe(true)
  })

  test('a ticket\'s own change shows at once: one sync, and no looks', async ($, on) => {
    const w = world(on, { store, feed: waiting(), threads: threads() })
    await tickOnce($, w)
    await bash($, TICKET)
    for (let i = 0; i < 7; i++) await w.clock.advance(LOOK_AGAIN_MS)
    expect(closeouts(w)).toBe(1)
  })

  test('a list another thread read a moment ago is not read again, and the looking goes on by it', async ($, on) => {
    const w = world(on, { store, feed: waiting(), threads: threads() })
    await tickOnce($, w)
    await bash($, EMAIL)
    await w.clock.advance(1_000)
    const last = w.stored['mm.last'] as { at: number; items: unknown[] }
    w.stored['mm.last'] = { ...last, at: last.at + LOOK_AGAIN_MS - 5_000, items: [] }
    for (let i = 0; i < 7; i++) await w.clock.advance(LOOK_AGAIN_MS)
    expect(closeouts(w)).toBe(1)
  })
})
