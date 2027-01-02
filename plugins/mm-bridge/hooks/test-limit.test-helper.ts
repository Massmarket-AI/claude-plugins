// TESTS ONLY: the kit's `test` with a time limit that fits a busy Linux runner. Every bridge test file takes `test` from here
// (scripts/bridge-test-limit.test.mjs fails one that does not).
//
// Why (2027-01-01). The kit stops a test at 5 s unless it names a `timeoutMs`. A test that uses the bridge loads the whole of it
// again: about 0.7 s on GitHub's Mac, where this suite ran until then. On our own runner, which shares a loaded server, the same
// tests took about 3 times as long, and ones that only pass through a few simulated minutes stopped at 5 s, or at the 30 s of
// `LONG`, with nothing wrong in them. Where the work finishes does not depend on the machine; how long it takes does.
//
// No test asserts its limit. It is there for a test that hangs, and one that hangs still fails, after 5 minutes. The kit's own
// 600 s for a whole file stays as it is.

import { test as kitTest } from 'claude-code/testing'

/** The slowest test takes 35 s on GitHub's Mac (scheduled-wait.test.ts), so about 105 s on a loaded server; this is 3 times that. */
export const TEST_LIMIT_MS = 300_000

/** As the kit's `test`. A test that asks for more time than `TEST_LIMIT_MS` keeps its own. */
export const test: typeof kitTest = (name, ...rest) => {
  if (rest.length === 1) return kitTest(name, { timeoutMs: TEST_LIMIT_MS }, rest[0])
  const [options, body] = rest
  return kitTest(name, { ...options, timeoutMs: Math.max(options.timeoutMs ?? 0, TEST_LIMIT_MS) }, body)
}
