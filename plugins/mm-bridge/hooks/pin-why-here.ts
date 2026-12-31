// (0.7.189) The bridge's own half of pin-why.ts: why THIS thread is pinned, wherever it runs, and when its Claude is told.
//
//   on the person's computer   from the last sync's record (`mm.last`, `mm.pins`, `mm.waiting`), as the band's sentence is
//   over SSH from the app      from OW's feed, read for this thread alone in the background as a turn begins (`noteSatelliteWhy`): the
//                              person's list is on their own computer
//   on the server by itself    from the record the server's own job writes every 5 minutes (`SERVER_WHY_DIR`)
//
// ⛔ It never holds a prompt or a tool call back for long, and anything that fails here is swallowed: a thread then ends its turn as it
// did before 0.7.189. The one call it sends back is a wrap_up that leaves an approval unasked, once a turn (`wrapUp`).
import type { EngineInterface } from 'claude-code'
import { boxesOf } from './boxes'
import { isSalesOwn, partsOf } from './departments'
import { laneHere } from './lane-ask'
import { CLEAR_PIN_ASK, SERVER_WHY_DIR, askHold, givenLately, holdsOf, pinNote, saysPin, serverWhyIn, wantsYes, whySig, whyText, wrapHeld, wrapNote } from './pin-why'
import type { Hold, PinWhy } from './pin-why'
import { buildLists, INTERNAL_PROJECTS, pinsFor } from './queue'
import type { Feed, QueueItem } from './queue'
import { askApp, currentFor, satelliteHere, sessOf, storeGet, whyHere } from './register-engine'
import { SIGNED_GO } from './register-pure'
import type { Last, Pin } from './register-pure'
import { knownSelf, selfId } from './register-state'
import { goneHere } from './sent-here'
import { declaredOf, ownerOf, runState, runWaitWhy, runWaitsOf } from './threads'
import type { Declared } from './threads'
import { serverSelf } from './waits'

/** How often a satellite reads OW's feed for this, and how long what it read counts. */
export const SATELLITE_WHY_EVERY_MS = 5 * 60_000
export const SATELLITE_WHY_KEPT_MS = 60 * 60_000
/** After a turn that closed something, when the list is read again: the app has by then said that the thread is idle, and only an idle thread is unpinned. */
export const SETTLED_AFTER_MS = 5_000

/** This process's own memory of its thread: what it was last told, whether this turn's wrap_up was sent back, and what the app said of its pin. */
const here = { sig: '', at: 0, held: false, settled: false, appPinned: undefined as boolean | undefined, satellite: undefined as { at: number; why: PinWhy | null } | undefined }

/** One item each, in order: a ticket in two parts of the feed is one. */
const once = (holds: Hold[]): Hold[] => holds.filter((h, n) => holds.findIndex(x => x.what === h.what) === n)

/** What the thread itself asks the person. ⛔ (0.7.190) A step that needs a click stands before the thread's own question (threads.ts `Declared.behind`): each is named, in its own words. */
const asksOf = (d: Declared): Hold[] => [d, ...(d.behind ?? [])].map(q => askHold(q.type, q.ask, { answered: q.answered !== undefined, click: q.click !== undefined }))

/** Asks the app whether this thread is pinned; no answer leaves what is known as it was. */
async function askPinned($: EngineInterface, me: string): Promise<void> {
  const found = await askApp($, me)
  if (typeof found === 'object') here.appPinned = found.pinned === true
}

/** Why this thread is pinned, from the last sync's record. `ask`: the app may be asked whether a thread that is no client's is pinned. */
async function onComputer($: EngineInterface, ask: boolean): Promise<PinWhy | null> {
  if ((await $.env.get('CLAUDE_CODE_ENTRYPOINT')) !== 'claude-desktop' || (await $.store.get('mm.paused'))) return null
  const last = await storeGet<Last | null>($, 'mm.last', null)
  if (!last || !Array.isArray(last.items)) return null
  const me = (await knownSelf($)) || (await selfId($))
  if (!me) return null
  const now = await $.clock.now()
  const pid = ownerOf(me, await storeGet<Record<string, string>>($, 'mm.links', {}))
  const record = (await storeGet<Record<string, Pin>>($, 'mm.pins', {}))[me]
  const own = pid ? last.items.find(i => i && i.projectId === pid) : undefined
  // (departments.ts) a department's or a lane's own part of our own work; Sales and outreach's is on the linked item already
  const parts = partsOf(last).filter(p => p.sid === me && !isSalesOwn(p)).map(p => p.item)
  const declared = declaredOf(await storeGet<unknown>($, 'mm.waiting', {}))[me]
  const boxAt = boxesOf(last.boxes)[me]
  const run = runWaitsOf(await storeGet<unknown>($, 'mm.runwait', {}))[me]
  const state = run ? runState(run, now) : undefined
  const alarm = state?.kind === 'missed' || state?.kind === 'failed'
  const client = own?.client ?? record?.client ?? ''
  const plain = pid === undefined || own?.internal === true || record?.internal === true || INTERNAL_PROJECTS.has(pid)
  // Queued: a client's thread that waits on automation already armed is not pinned for what its client has (threads.ts `RunWait`)
  if (run && !alarm && !plain && boxAt === undefined && !declared) return null
  const asked: Hold[] = declared
    ? asksOf(declared)
    : boxAt !== undefined && record?.waiting ? [askHold('only-you', '', { box: true })] : []
  const missed: Hold[] = run && state && alarm ? [{ what: runWaitWhy(run, state).replace(/^Pinned for you:\s*/, '').replace(/\.\s*$/, ''), clears: 'the run is checked and this thread says "waiting clear"', need: 'yes' }] : []
  const holds = once([...asked, ...missed, ...[...(own ? [own] : []), ...parts].flatMap(i => holdsOf(i, now))])
  if (!plain) {
    // the person took the pin off, and the bridge has not put it back: nothing is pinned, so nothing is said
    if (!record && me in (await storeGet<Record<string, unknown>>($, 'mm.unpinned', {}))) return null
    // ⛔ a record that is not ours is also what a thread keeps once our pin came off it: theirs only where the app shows it pinned
    if (ask && record !== undefined && record.byUs !== true) await askPinned($, me)
    const theirs = record !== undefined && record.byUs !== true && here.appPinned === true
    return holds.length || theirs ? { client, holds, ...(theirs ? { keeps: 'theirs' as const } : {}) } : null
  }
  // a thread that is no client's: pinned by them, which only the app knows (asked at a turn's start and at its end, never before a prompt)
  if (ask) await askPinned($, me)
  // not known yet: as the last sync left it (our own projects are pinned for what is due there, as a client's thread is)
  const pinned = here.appPinned ?? (record !== undefined && own !== undefined && pinsFor(own, now) && !(me in (await storeGet<Record<string, unknown>>($, 'mm.unpinned', {}))))
  return pinned || declared ? { client, holds, keeps: 'plain' } : null
}

/** OW's feed, read now: register.tsx's own reader (`fetchFeed`), handed in. */
type Read = () => Promise<Feed>

/** A satellite's: OW's feed read now, for the client this thread is on, and its own question. */
async function onSatellite($: EngineInterface, read: Read): Promise<PinWhy | null> {
  const now = await $.clock.now()
  const me = await serverSelf($)
  const pid = me ? (await currentFor($, me))?.pid : undefined
  const declared: Declared | undefined = me ? declaredOf(await storeGet<unknown>($, 'mm.waiting', {}))[me] : undefined
  let own: QueueItem | undefined
  if (pid) own = buildLists(await read(), now).queue.find(i => i.projectId === pid)
  const holds = once([...(declared ? asksOf(declared) : []), ...(own ? holdsOf(own, now) : [])])
  const why: PinWhy | null = holds.length ? { client: own?.client ?? '', holds, ...(own && own.internal !== true ? {} : { keeps: 'plain' as const }) } : null
  here.satellite = { at: now, why }
  return why
}

/**
 * Why this thread is pinned now, or null: it is not, or it is not known. `how`: `kept` calls nothing (before a prompt); `ask` may ask the
 * app; `read` reads OW's feed too, on a satellite (`mm why`).
 */
export async function pinWhyHere($: EngineInterface, read: Read, how: 'kept' | 'ask' | 'read' = 'kept'): Promise<PinWhy | null> {
  const lane = await laneHere($)
  if (lane) return (await laneWhy($, lane)) ?? null
  if (await satelliteHere($)) {
    if (how === 'read') return onSatellite($, read)
    const kept = here.satellite
    return kept && (await $.clock.now()) - kept.at < SATELLITE_WHY_KEPT_MS ? kept.why : null
  }
  return onComputer($, how !== 'kept')
}

/** A server thread's record, as the job there last wrote it; undefined with none, or an old one. */
async function laneWhy($: EngineInterface, id: string): Promise<PinWhy | null | undefined> {
  const h = String((await $.env.get('HOME')) ?? '')
  return serverWhyIn(await $.fs.read(`${h}/${SERVER_WHY_DIR}/${id}`).catch(() => ''), await $.clock.now())
}

/** Whether a prompt gets the note: a person's own session, never an unattended run, never the words that sign a package. */
async function maySay($: EngineInterface): Promise<boolean> {
  const sess = await sessOf($)
  return sess.unattended !== true && sess.interactive !== false && (await $.env.get('MM_UNATTENDED')) !== '1'
}

/** The note a prompt carries for Claude alone, or undefined. ⛔ Never throws. */
export async function promptWhy($: EngineInterface, text: string, read: Read): Promise<string | undefined> {
  try {
    if (SIGNED_GO.test(text.trim()) || !(await maySay($))) return undefined
    const why = await pinWhyHere($, read)
    if (!why) {
      here.sig = ''
      return undefined
    }
    const now = await $.clock.now()
    const sig = whySig(why)
    const again = givenLately(here, sig, now)
    if (!again) Object.assign(here, { sig, at: now })
    return pinNote(why, again)
  } catch {
    return undefined
  }
}

/** (0.7.192) What a prompt tells the thread once of a package that has gone (sent-here.ts): with a prompt that may carry a note, by the same rule. `undefined`: nothing. ⛔ Never throws. */
export async function promptGone($: EngineInterface, text: string): Promise<{ key: string; at: number; text: string } | undefined> {
  try {
    return SIGNED_GO.test(text.trim()) || !(await maySay($)) ? undefined : await goneHere($)
  } catch {
    return undefined
  }
}

/** A turn of the main conversation begins: its wrap_up may be sent back once, and what only the app or OW knows is asked for meanwhile. */
export async function whyTurnBegan($: EngineInterface, read: Read): Promise<void> {
  here.held = false
  try {
    if (!(await maySay($))) return
    if (await laneHere($)) return
    if (await satelliteHere($)) {
      if (!here.satellite || (await $.clock.now()) - here.satellite.at >= SATELLITE_WHY_EVERY_MS) await onSatellite($, read)
      return
    }
    await onComputer($, true)
  } catch {
    // the turn goes on; its end asks again
  }
}

/** Something that can hold the pin was closed in this turn (a package, a ticket): the list is read again once the turn is over. */
export const noteSettled = (): void => {
  here.settled = true
}
/** Whether this turn closed something, asked once: as it ends. */
export const takeSettled = (): boolean => {
  const was = here.settled
  here.settled = false
  return was
}

/**
 * Around the app's own wrap_up. `before`: the words that send a call back, or undefined (at most once a turn, only with something to
 * approve, only for a call that asks nothing and says nothing of the pin). `after`: what Claude reads once it went through.
 */
export async function wrapUp($: EngineInterface, input: { ask?: unknown; recap?: unknown }, read: Read): Promise<{ before?: string; after?: string }> {
  try {
    if (!(await maySay($))) return {}
    const why = await pinWhyHere($, read, 'ask')
    if (!why) return {}
    if (!here.held && wantsYes(why) && !saysPin(input)) {
      here.held = true
      return { before: wrapHeld(why) }
    }
    return { after: wrapNote(why) }
  } catch {
    return {}
  }
}

/** `mm why`: this thread's list in words; with none, the band's own sentence for a client's thread. (0.7.192) What the thread is still to be told of a package that has gone stands first. */
export async function whyAnswer($: EngineInterface, read: Read): Promise<string> {
  const gone = await goneHere($)
  const why = await whySaid($, read)
  return gone ? `${gone.text}\n\n${why}` : why
}

async function whySaid($: EngineInterface, read: Read): Promise<string> {
  const why = await pinWhyHere($, read, 'read')
  if (why || (await satelliteHere($)) || (await laneHere($))) return whyText(why)
  const last = await storeGet<Last | null>($, 'mm.last', null)
  const me = (await knownSelf($)) || (await selfId($))
  const pid = me ? ownerOf(me, await storeGet<Record<string, string>>($, 'mm.links', {})) : undefined
  return whyText(null, last && Array.isArray(last.items) && me && pid ? await whyHere($, last, pid, me, await $.clock.now()) : '')
}

/** `mm status`: one line on this thread's own pin; none where nothing holds it. */
export async function whyStatus($: EngineInterface, read: Read): Promise<string[]> {
  try {
    const why = await pinWhyHere($, read)
    if (!why) return []
    return [`this thread's pin: ${why.holds.length ? `${why.holds.length} thing${why.holds.length === 1 ? '' : 's'} hold${why.holds.length === 1 ? 's' : ''} it ("mm why" lists ${why.holds.length === 1 ? 'it' : 'them'})` : 'the person put it on; nothing on Onboarding Wizard holds it'}`]
  } catch {
    return []
  }
}

/** The band's button beside its sentence: their own words, sent as theirs. */
export async function pressClearPin($: EngineInterface): Promise<void> {
  try {
    await $.prompt.submit({ text: CLEAR_PIN_ASK, asUser: true })
  } catch {
    // the thread was closing; they can press it again
  }
}

/** For the tests: this process's memory, as a new process has it. */
export const forgetWhy = (): void => {
  Object.assign(here, { sig: '', at: 0, held: false, settled: false, appPinned: undefined, satellite: undefined })
}
