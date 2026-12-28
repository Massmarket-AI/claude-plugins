// (0.7.181) The pins of the clients whose thread runs on the person's server, as this computer counts them and calls them out.
//
// Rob, 2026-12-27: "need to make sure the bridge is aware of server threads and which are pinned even if it cant load on my mac when i have a
// server thread in remote control so that its counts alerts and resource management work properly". This app shows no such thread, so the
// pinned count left them out and a pin made there raised nothing. What the server's report says of them is `RowPin` (the sync's `pinThere`).

import { PREP_SIG, cutAlert, prepSig } from './alerts'
import type { NewPin } from './alerts'
import { prepOnly } from './queue'
import type { QueueItem } from './queue'
import type { RowPin } from './threads'

type RowPins = Readonly<Record<string, RowPin>>

/** How many clients are pinned on the server and not on this computer too: each once. `there`: held by a server of theirs whose report is not an hour old. */
export const pinnedThere = (rowPins: RowPins, there: (pid: string) => boolean, pinnedHere: (pid: string) => boolean): number =>
  Object.entries(rowPins).filter(([pid, p]) => p?.pinned === true && there(pid) && !pinnedHere(pid)).length

/**
 * What a pass alerts for of them: a client the server's report says is pinned now and did not at the last sync, with the `sig` a pin here
 * would have, so one that moves between the server and this computer alerts once. One pinned already is put on record quietly (the
 * first sync of this version has all of them), and alerts only when its record is of booked calls alone, as a pin here does.
 */
export function serverPins(o: {
  items: readonly QueueItem[]
  rowPins: RowPins
  /** The last sync's; undefined when it had none, and then all of them are quiet. */
  was: RowPins | undefined
  /** The sigs on record (`Alerted.pins`). */
  had: Readonly<Record<string, { sig: string }>> | undefined
  there: (pid: string) => boolean
  /** The pin it would have here. */
  pin: (it: QueueItem) => NewPin
}): NewPin[] {
  const out: NewPin[] = []
  for (const it of o.items) {
    const pid = it.projectId
    if (o.rowPins[pid]?.pinned !== true || !o.there(pid)) continue
    const p = o.pin(it)
    const pin: NewPin = { ...p, there: true, text: cutAlert(`${p.text} · on your server`) }
    if (prepOnly(it)) out.push({ ...pin, sig: prepSig(it.actBy ?? it.dueAt), calm: true })
    else if (o.was && o.was[pid]?.pinned !== true) out.push(pin)
    else out.push(o.had?.[pid]?.sig.startsWith(PREP_SIG) ? { ...pin, upgrade: true } : { ...pin, calm: true })
  }
  return out
}
