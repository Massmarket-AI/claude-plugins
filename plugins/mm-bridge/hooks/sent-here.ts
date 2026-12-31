// (0.7.192) The bridge's own half of sent-packages.ts, in the thread whose question was about a package that has gone: the question comes
// out of the store, and the thread's Claude is told once.
//
//   on the person's computer   the sync took the question off and left the note (register.tsx)
//   on the server by itself    the job there wrote that the question is over (`SENT_DIR`), and this takes it out of the store: the job
//                              writes no bridge's store
//
// ⛔ Anything that fails here is swallowed: the thread goes on as it was.
import type { EngineInterface } from 'claude-code'
import { dropLaneAt, laneAsked, laneHere } from './lane-ask'
import { patchStore } from './register-engine'
import { capped } from './register-pure'
import { knownSelf, selfId } from './register-state'
import { GONE_NOTES, GONE_NOTE_MS, SENT_DIR, goneOf, goneText, sentIn } from './sent-packages'
import type { Gone } from './sent-packages'

/** What the thread `key` (its app id, or its session id on a server) is to be told at its next prompt. */
export async function noteGone($: EngineInterface, key: string, gone: Gone): Promise<void> {
  await patchStore<Record<string, Gone>>($, GONE_NOTES, {}, fresh => {
    // (put last, so the cap drops the oldest)
    delete fresh[key]
    fresh[key] = gone
    capped(fresh)
  })
}

/** It was told, or the thread asked something new: what stood before says nothing any more. `at`: that note alone. */
export async function forgetGone($: EngineInterface, key: string, at?: number): Promise<void> {
  try {
    const all = await $.store.get(GONE_NOTES)
    if (!all || typeof all !== 'object' || !Object.hasOwn(all, key)) return
    await patchStore<Record<string, Gone>>($, GONE_NOTES, {}, fresh => {
      if (!Object.hasOwn(fresh, key) || (at !== undefined && fresh[key]?.at !== at)) return false
      delete fresh[key]
    })
  } catch {
    // told once more at worst
  }
}

/**
 * ⛔ In a server thread: the question the job there found over leaves the store, and what the thread is told of it goes in its place. Only
 * the question the job read (`asked`), and never one the person has answered: the turn that acts on the answer ends that one. Answers the
 * thread's session id, '' anywhere else.
 */
async function laneGone($: EngineInterface): Promise<string> {
  const lane = await laneHere($)
  if (!lane) return ''
  const home = String((await $.env.get('HOME')) ?? '')
  const said = sentIn(await $.fs.read(`${home}/${SENT_DIR}/${lane}`).catch(() => ''))
  if (!said) return lane
  const asked = await laneAsked($, lane)
  if (!asked || asked.at !== said.asked || asked.answered !== undefined) return lane
  await noteGone($, lane, said.gone)
  await dropLaneAt($, lane, said.asked)
  return lane
}

/** What this thread is still to be told, with its place in the store; undefined for nothing. Never throws. */
export async function goneHere($: EngineInterface): Promise<{ key: string; at: number; text: string } | undefined> {
  try {
    const key = (await laneGone($)) || (await knownSelf($)) || (await selfId($))
    const all = key ? await $.store.get(GONE_NOTES) : undefined
    const gone = all && typeof all === 'object' ? goneOf((all as Record<string, unknown>)[key]) : undefined
    const now = await $.clock.now()
    return gone && now - gone.at <= GONE_NOTE_MS ? { key, at: gone.at, text: goneText(gone, now) } : undefined
  } catch {
    return undefined
  }
}
