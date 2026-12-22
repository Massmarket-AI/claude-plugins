// (0.7.155) Why a client that needs a thread here has none yet, as the last tick that looked found it: it goes with the pin report
// (`start_why`), so OW says why a teammate's client is not pinned instead of "no thread" alone. Until 0.7.154 a person whose app could not
// start threads, one whose computer had no room and one whose bridge had not run all read the same.

import type { EngineInterface } from 'claude-code'
import { isUuid } from './queue'
import { START_WHYS } from './threads'
import type { StartWhy } from './threads'
import { patchStore } from './register-engine'

export const START_WHY_KEY = 'mm.startWhy'
/** A reason is written again this long after it was first found, while it stands. */
const AGAIN_MS = 15 * 60_000
/** One no tick has confirmed for this long says nothing any more. */
const STANDS_MS = 60 * 60_000

type Kept = Record<string, { why: StartWhy; at: number }>

/** Why this client's thread was not started just now. Never throws. */
export async function noteStartWhy($: EngineInterface, projectIds: readonly string[], why: StartWhy, now: number): Promise<void> {
  if (!projectIds.length) return
  await patchStore<Kept>($, START_WHY_KEY, {}, kept => {
    let changed = false
    for (const [p, k] of Object.entries(kept)) {
      if (k && typeof k === 'object' && now - Number(k.at) < STANDS_MS) continue
      delete kept[p]
      changed = true
    }
    for (const p of projectIds) {
      if (kept[p]?.why === why && now - kept[p].at < AGAIN_MS) continue
      kept[p] = { why, at: now }
      changed = true
    }
    return changed
  }).catch(() => {})
}

/** The reasons that stand now, for the pin report (`pinReport`'s `startWhy`). Never throws. */
export async function startWhyNow($: EngineInterface, now: number): Promise<(projectId: string) => StartWhy | undefined> {
  const kept = (await $.store.get(START_WHY_KEY).catch(() => null)) as Kept | null
  return pid => {
    const k = kept && typeof kept === 'object' && isUuid(pid) ? kept[pid] : undefined
    return k && typeof k === 'object' && (START_WHYS as readonly string[]).includes(k.why) && now - Number(k.at) < STANDS_MS ? k.why : undefined
  }
}
