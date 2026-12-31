// (0.7.193) After a reply went out: the list is read again until OW has the email.
//
// The owner, 2026-12-29, in a client's thread: "Why is this still pinned for me?", and four minutes later "It just unpinned, so maybe it's
// just needing a 4-minute reset." The sync a send asks for runs a second later. A reply package answers what it covers at once; an email
// sent by hand answers only when OW links it to the client: 115 seconds after it went at the middle, 293 at the 95th (119 emails, 7 days
// to 2026-12-30). So the client's message still counted as waiting, and the pin stood until the next five-minute sync after that.
//
//   the thread that sent it   reads the list a minute later, and again each minute, five times at most, ONLY while a message of this
//                             thread's client that came in before the send still counts as waiting. With none it reads the store alone
//
// ⛔ It sends nothing and decides nothing: each look is the sync `/mm` runs, by the same rules. Anything that fails here is swallowed: the
// five-minute sync shows it.
import type { EngineInterface } from 'claude-code'
import type { QueueItem } from './queue'
import type { Last } from './register-pure'
import { storeGet } from './register-engine'
import { knownSelf, selfId } from './register-state'
import { ownerOf } from './threads'

/** Between two looks. */
export const LOOK_AGAIN_MS = 60_000
/** The most looks after one send: OW links an email within five minutes. */
export const LOOK_AGAIN_TRIES = 5

/** Whether a message of `projectId` that came in at or before `sentAt` still counts as waiting. An item or a time that cannot be read: no. */
export function stillWaits(items: unknown, projectId: string, sentAt: number): boolean {
  if (!Array.isArray(items)) return false
  return (items as QueueItem[]).some(i => i?.projectId === projectId && i.messages > 0 && Array.isArray(i.mail) && i.mail.some(m => Date.parse(m?.at) <= sentAt))
}

let timer: { cancel: () => void } | null = null

/** A send worked in this thread: look again from a minute on. A newer send starts the count over. `sync`: register.tsx's own, with all its refusals. */
export async function lookAgainAfter($: EngineInterface, sync: () => Promise<void>): Promise<void> {
  const sentAt = await $.clock.now()
  timer?.cancel()
  const arm = (left: number): void => {
    timer = left > 0 ? $.clock.after(LOOK_AGAIN_MS, () => void look(left)) : null
  }
  const look = async (left: number): Promise<void> => {
    timer = null
    try {
      const me = (await knownSelf($)) || (await selfId($))
      const pid = me ? ownerOf(me, await storeGet<Record<string, string>>($, 'mm.links', {})) : undefined
      const waits = async (): Promise<boolean> => pid !== undefined && stillWaits((await storeGet<Last | null>($, 'mm.last', null))?.items, pid, sentAt)
      if (!(await waits())) return
      await sync()
      // (another send meanwhile has its own count)
      if (timer === null && (await waits())) arm(left - 1)
    } catch {
      // the five-minute sync shows it
    }
  }
  arm(LOOK_AGAIN_TRIES)
}
