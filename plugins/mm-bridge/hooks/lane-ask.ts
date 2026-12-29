// (0.7.181) The bridge's own half of a server thread's question (lane-waits.ts): where it is one, and the record it writes.
import type { EngineInterface } from 'claude-code'
import { satelliteHere, patchStore } from './register-engine'
import { LANE_RUNS, LANE_WAITS, laneId, laneRunsOf, laneWaitsOf } from './lane-waits'
import type { LaneWait } from './lane-waits'
import { capped } from './register-pure'
import type { RunWait } from './threads'

/** Under the home folder of a server that runs threads on its own: the threads themselves, as the job there starts and lists them. */
export const LANES_FILE = '.massmarket-server-lanes/lanes.json'

/**
 * This thread's session id when it runs on the person's server on its own: not over SSH from the app (`satelliteHere`: its question goes
 * to OW), not in the app itself, the bridge paused, and the server's own list of threads there. '' anywhere else. ⛔ The list is read too,
 * because a plain terminal on the person's own computer looks the same while `/mm pause` is on, and nothing there would ever pin it.
 */
export async function laneHere($: EngineInterface): Promise<string> {
  try {
    if ((await satelliteHere($)) || (await $.env.get('CLAUDE_CODE_ENTRYPOINT')) === 'claude-desktop') return ''
    if (!(await $.store.get('mm.paused'))) return ''
    const home = String((await $.env.get('HOME')) ?? '')
    if (!home || !(await $.fs.read(`${home}/${LANES_FILE}`).catch(() => ''))) return ''
    return laneId(await $.session.id())
  } catch {
    return ''
  }
}

/** The question this session has on record here, whatever computer this is: undefined for none. */
async function kept($: EngineInterface): Promise<{ id: string; wait: LaneWait } | undefined> {
  const all = await $.store.get(LANE_WAITS)
  if (!all || typeof all !== 'object') return undefined
  const id = laneId(await $.session.id())
  const wait = id ? laneWaitsOf(all, await $.clock.now())[id] : undefined
  return wait ? { id, wait } : undefined
}

/** Keeps the question, over any before it. ⛔ false when the store did not take it. */
export async function keepLaneWait($: EngineInterface, id: string, wait: LaneWait): Promise<boolean> {
  try {
    await patchStore<Record<string, LaneWait>>($, LANE_WAITS, {}, fresh => {
      // (put last, so the cap drops the oldest)
      delete fresh[id]
      fresh[id] = wait
      capped(fresh)
    })
    return laneWaitsOf(await $.store.get(LANE_WAITS), wait.at)[id]?.at === wait.at
  } catch {
    return false
  }
}

/** (0.7.182) Keeps the wait on armed runs, over any before it. ⛔ false when the store did not take it. */
export async function keepLaneRun($: EngineInterface, id: string, wait: RunWait): Promise<boolean> {
  try {
    await patchStore<Record<string, RunWait>>($, LANE_RUNS, {}, fresh => {
      delete fresh[id]
      fresh[id] = wait
      capped(fresh)
    })
    return laneRunsOf(await $.store.get(LANE_RUNS), wait.at)[id]?.at === wait.at
  } catch {
    return false
  }
}

/** (0.7.182) Takes this session's wait on armed runs off. The person writing in the thread does not: only a question, `clear` or the server's job ends it. */
export async function dropLaneRun($: EngineInterface, id: string): Promise<void> {
  await patchStore<Record<string, RunWait>>($, LANE_RUNS, {}, fresh => {
    if (!Object.hasOwn(fresh, id)) return false
    delete fresh[id]
  })
}

/** Takes this session's question off: `at` is the answer it must still carry (a question asked since has none, and stands). */
export async function dropLaneWait($: EngineInterface, id: string, answered?: number): Promise<void> {
  await patchStore<Record<string, LaneWait>>($, LANE_WAITS, {}, fresh => {
    if (!Object.hasOwn(fresh, id) || (answered !== undefined && fresh[id]?.answered !== answered)) return false
    delete fresh[id]
  })
}

/** (0.7.189) This session's question as it stands, or undefined. */
export async function laneAsked($: EngineInterface, id: string): Promise<LaneWait | undefined> {
  return laneWaitsOf(await $.store.get(LANE_WAITS), await $.clock.now())[id]
}

/** (0.7.189) Takes off the one question kept at `at`, and no other: what the bridge itself asked there (a box, a click) is over. */
export async function dropLaneAt($: EngineInterface, id: string, at: number): Promise<void> {
  await patchStore<Record<string, LaneWait>>($, LANE_WAITS, {}, fresh => {
    if (fresh[id]?.at !== at) return false
    delete fresh[id]
  })
}

/**
 * ⛔ The person's own prompt came in here (the caller's test, `PERSON_ORIGINS`): the question is answered, and stands until the turn that
 * acts on the answer ends, as a go to send does in the app since 0.7.168 (Rob, 2026-12-24: "unpin and task clering shouldnt happen until
 * after i click last approval").
 */
export async function laneAnswered($: EngineInterface): Promise<void> {
  const mine = await kept($)
  if (!mine || mine.wait.answered !== undefined) return
  const now = await $.clock.now()
  if (mine.wait.at > now) return
  await patchStore<Record<string, LaneWait>>($, LANE_WAITS, {}, fresh => {
    const w = fresh[mine.id]
    if (!w || w.at !== mine.wait.at || w.answered !== undefined) return false
    fresh[mine.id] = { ...w, answered: now }
  })
}

/** When this session's question was answered, with its id: undefined while none waits for its turn to end. */
export async function laneAnswer($: EngineInterface): Promise<{ id: string; at: number } | undefined> {
  const mine = await kept($)
  return mine?.wait.answered === undefined ? undefined : { id: mine.id, at: mine.wait.answered }
}
