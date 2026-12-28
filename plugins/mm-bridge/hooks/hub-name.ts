// (0.7.181) The person's own Remote Control thread on their computer: which it is, and what its name says.
//
// Rob, 2026-12-27: "we wont see the side panel unless the mac remote control thread gets our attention since its the only one that loads
// the panel if most work is on the server." So its name carries the state of the list, server threads included: worst first, nothing that
// is zero. ⛔ Numbers only, never a client's or a project's name: a name is on every screen. ⛔ Whatever else the name says is the person's.

/** How its name starts. ⛔ Whatever its pin or this computer's room, the bridge never takes Remote Control from it (`rcPlan`). */
export const HUB_LEAD = 'Remote Control:'
export const isHub = (title: unknown): boolean => typeof title === 'string' && title.startsWith(HUB_LEAD)
/** Its name is changed at most this often. */
export const HUB_NAME_MS = 2 * 60_000

/** What it says. `unread`: the person has a server that could not be checked. */
export type HubSays = { late?: number; loose: number; need?: number; unread?: boolean }

const PART = /(?: · (?:\d+ late|\d+ not pinned|\d+ needs? you|server not checked))+$/u
/** The name with the state at its end, once; the person's own words alone when there is nothing to say. */
export function hubName(title: string, s: HubSays): string {
  const own = title.replace(PART, '')
  const parts = [
    s.late ? `${s.late} late` : '',
    s.loose ? `${s.loose} not pinned` : '',
    s.need ? `${s.need} need${s.need === 1 ? 's' : ''} you` : '',
    s.unread ? 'server not checked' : '',
  ].filter(Boolean)
  return [own, ...parts].join(' · ')
}

/** ⛔ Exactly one open thread of that name, or none: with two, neither is touched. */
export function hubOf<T extends { title?: string; isArchived?: boolean }>(threads: Iterable<T>): T | undefined {
  const found = [...threads].filter(t => t.isArchived !== true && isHub(t.title))
  return found.length === 1 ? found[0] : undefined
}
