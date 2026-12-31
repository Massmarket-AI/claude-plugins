// (0.7.189) What holds a thread's pin, item by item, and what takes each one off: given to the thread itself.
//
// Rob, 2026-12-29: "I don't know why turns keep ending without making that clear. It'd be helpful if, at the end of a turn, I'm able to
// authorize everything needed to close out why the thread is pinned. I keep having to ask, 'Why is this pinned? Why is this pinned across
// all the threads?' and then they have to ask the bridge." And: "at the end of the turn, it makes it as easy as possible for me to approve
// everything that needs to be approved to close out a thread. By 'close out,' I mean satisfy why the bridge is pinning it. In addition to
// whatever else the thread thinks I might want to do".
//
// Until 0.7.189 the bridge worked out one sentence (`threadWhy`) and drew it above the prompt: the person could read it, the thread's Claude
// never got it, and no command said it. How it reaches the thread is Claude's design, not Rob's words:
//
//   with the prompt     a note only Claude reads: each item, what clears it, and how to end the turn (`pinNote`)
//   at wrap_up          a turn that ends with something to approve and no question is sent back once (`wrapHeld`), and every other gets the
//                       items as they stand then (`wrapNote`)
//   mm why              the same list in words, where there is no bridge panel too (`whyText`)
//   Clear this pin      a button beside the band's sentence: the person's one press where they would have typed "why is this pinned?"
//
// ⛔ THE LIST NEVER DECIDES A PIN. It reads the same tests the pin is decided by (`ownPins`, `pinsNow`); with none it can name while the
// client pins, it falls back on the pin's own sentence (`pinReason`), so a pinned thread is never told that nothing holds it.
// ⛔ AN APPROVAL NEVER COVERS A SEND. An item that reaches a client keeps its own go: its card's press, or its whole page and the words
// under it (client-reply-send §9.3, §9.5). It is marked `own`, and every text here says it stands apart.
//
// ⛔ Nothing here needs the engine: a plain Node process imports it (control tower, skills/profile-switch/server-clocks.mjs writes the
// record of a server thread, `SERVER_WHY_DIR`, with this file from the newest installed bridge). A change of `PinWhy` goes there too.

import {
  clockAndDue, clockText, datedOf, dueWhen, goMine, goOf, goWithMail, hasDue, isUuid, noReplyNow, openAsks, ownPins, pacePins, pinReason, pinsFor, pinsNow,
  replyDueOf, senderName, shownDue, statusOf, withTeammate, cleanText, cleanName, isAnswerType, ANSWER_LABEL,
} from './queue'
import type { AnswerType, DatedRef, QueueItem } from './queue'
import { buildPins } from './build-runs'
import { namingStop, stopPins } from './scope-stops'

/**
 * One thing that holds the pin. `need`:
 *   yes    the person's yes may be what it waits for, and one answer can cover several of these
 *   own    a send, a box or anything else with a go of its own: never part of another answer
 *   none   nothing is needed from them now
 */
export type Hold = { what: string; clears: string; need: 'yes' | 'own' | 'none' }
/**
 * Why one thread is pinned. `keeps`: the pin is the person's to take off, whatever is done here: theirs on a client's thread (`theirs`), or
 * any pin on a thread that is no client's (`plain`; Rob, 2026-12-15: "I manage the non-client threads").
 */
export type PinWhy = { client: string; holds: Hold[]; keeps?: 'theirs' | 'plain' }

/** The most items one note names; the rest are counted, and `mm why` lists them. */
export const HOLDS_SHOWN = 8

const id8 = (id: string): string => id.slice(0, 8)
const s = (n: number): string => (n === 1 ? '' : 's')

/** `due Wed 3 PM`, or once past `3h late, due 3 PM`. */
const dueSaid = (due: number, now: number): string => (due < now ? clockAndDue(due, now) : `due ${clockText(shownDue(due), now)}`)

/** A dated ticket that holds the pin now, in one line, and what takes it off. */
function ticketHold(t: DatedRef, now: number): Hold {
  const named = `Ticket ${id8(t.id)} (${t.title})`
  if (t.call) {
    // (0.7.194) where its prep stands. ⛔ What waits may be a message to the client, so it is never one of the shared yeses
    const about = `The prep for your ${t.title}, ${clockText(t.due, now)} (ticket ${id8(t.id)})`
    if (t.due > now && t.prep === 'needs_you') return { what: `${about}, needs your answer${t.question ? `: "${t.question}"` : ''}`, clears: `your answer here; the pin itself stays until the call is over and this thread closes ticket ${id8(t.id)}`, need: 'own' }
    if (t.due > now && t.prep) return { what: `${about}, ${t.prep === 'prep_ready' ? 'is ready' : 'is not finished, and this thread does what is left'}`, clears: `after the call, when this thread closes ticket ${id8(t.id)} with what was agreed`, need: 'none' }
    return t.due > now
      ? { what: `The prep for your ${t.title}, ${clockText(t.due, now)} (ticket ${id8(t.id)})`, clears: `after the call, when this thread closes ticket ${id8(t.id)} with what was agreed`, need: 'none' }
      : { what: `Your ${t.title} was ${dueWhen(t.due, now)}, and its ticket ${id8(t.id)} is still open`, clears: 'this thread closes the ticket with what was agreed on the call', need: 'yes' }
  }
  if (t.ask === 'eta') return { what: `${named} needs an ETA, ${dueSaid(t.due, now)}`, clears: 'an ETA is recorded on it', need: 'yes' }
  if (t.ask === 'owner') return { what: `${named} needs an owner, ${dueSaid(t.due, now)}`, clears: 'it is assigned, or taken with an ETA', need: 'yes' }
  const starts = t.start !== undefined && t.due > now ? `, and its work ${t.start <= now ? `had to start ${dueWhen(t.start, now)}` : `must start by ${clockText(shownDue(t.start), now)}`}` : ''
  return { what: `${named}, ${dueSaid(t.due, now)}${starts}`, clears: 'the ticket is closed on its proof, or its date moves', need: 'yes' }
}

/** The reply of a client that waits on the viewer now, or null. */
function replyHold(it: QueueItem, now: number): Hold | null {
  const o = it.open ?? null
  const pkg = it.packageId ?? o?.id ?? null
  const named = isUuid(pkg) ? `Reply package ${id8(pkg)}` : ''
  const press = isUuid(pkg) ? `the press on its reply card (mm card ${pkg}), or the go under its whole page` : 'the go on its page'
  if (it.noReply === true && noReplyNow(it)) return { what: `${named || 'The package'}: ${it.client} is owed no reply`, clears: `${press}, which closes it with nothing sent`, need: 'own' }
  if (goWithMail(it) || withTeammate(it) || it.theirs || o?.state === 'held_by_other') return null
  // `replyDue` is stored only where something else is due before the reply: on every other reply row, the row's own time is the reply's
  const own = replyDueOf(it)
  const due = Number.isFinite(own) ? own : (it.kind === 'ready' || it.kind === 'reply' || it.kind === 'ok') && hasDue(it) ? it.dueAt : NaN
  const when = Number.isFinite(due) ? `, reply ${dueSaid(due, now)}` : ''
  if (!pinsNow({ dueAt: Infinity, actBy: due }, now)) return null
  const back = it.sendNote ? ` ${it.sendNote}` : ''
  if (o?.state === 'held_by_me') return { what: `${named}: your reply to ${it.client} is not sent yet${o.unsent > 1 ? ` (${o.unsent} parts left)` : ''}${when}.${back}`.replace(/\.$/, ''), clears: press, need: 'own' }
  if (it.kind === 'ok') return { what: `${named}: the reply to ${it.client} waits on your OK${when}`, clears: 'your OK on its page', need: 'own' }
  const who = senderName(it.mail[0]?.sender) || it.client
  if (it.kind === 'ready') return { what: `${named}: ${it.messages > 0 ? `${who} is waiting on your reply, and the drafts are ready` : `the reply to ${it.client} is drafted and yours to send`}${when}.${back}`.replace(/\.$/, ''), clears: press, need: 'own' }
  if (it.messages > 0) return { what: `${who} is waiting on a reply to ${it.messages} message${s(it.messages)}, with no package yet${when}`, clears: 'the reply is prepared here, shown whole and sent on your go', need: 'own' }
  return null
}

/** What holds a client's pin now, the reply first, then the soonest. [] for a client that does not pin. */
export function holdsOf(it: QueueItem, now: number): Hold[] {
  if (!pinsFor(it, now)) return []
  const out: Hold[] = []
  const bare = (why: string): string => why.replace(/^Pinned for you[:,]\s*/, '').replace(/\.\s*$/, '')
  const reply = replyHold(it, now)
  if (reply) out.push(reply)
  if (goMine(it)) {
    const g = goOf(it)
    if (g) out.push({ what: `${g.steps} follow-up step${s(g.steps)} to ${it.client} (package ${id8(g.packageId)}) wait for your go`, clears: `the go under that package's page (mm card ${g.packageId})`, need: 'own' })
  }
  // a build or plan run that needs a person, and a new-scope stop: their own sentence names every part and what takes the pin off
  if (buildPins(it.buildRun) || stopPins(namingStop(it.scopeStops))) {
    const why = statusOf(it, now)?.why
    if (why) out.push({ what: bare(why), clears: 'as it says', need: 'yes' })
  }
  for (const a of openAsks(it)) {
    if (!pinsNow({ dueAt: a.dueAt }, now)) continue
    out.push({ what: `${cleanText(a.asker, 40) || 'A teammate'} asked in Discord: ${cleanText(a.snippet, 140) || 'no text'}, ${dueSaid(a.dueAt, now)} (ask ${id8(a.id)})`, clears: 'you answer it here, or it is closed as settled', need: 'yes' })
  }
  // ⛔ a ticket that is the reply above (it opens with "Reply to", or names the package) is that same send: never one of the shared yeses
  const pkg = it.packageId ?? it.open?.id
  const isReply = (t: DatedRef): boolean => reply !== null && !t.call && !t.ask && (/^reply to\b/i.test(t.title) || (isUuid(pkg) && t.title.toLowerCase().includes(id8(pkg).toLowerCase())))
  for (const t of datedOf(it)) {
    if (!pinsNow({ dueAt: t.due, ...(t.start !== undefined ? { actBy: t.start } : {}) }, now)) continue
    out.push(isReply(t) ? { ...ticketHold(t, now), clears: 'that reply is sent, and this thread then closes the ticket', need: 'own' } : ticketHold(t, now))
  }
  if (pacePins(it, now)) {
    const p = statusOf(it, now)
    out.push({ what: p?.why ? bare(p.why) : `Quoted hours left on ${it.client}`, clears: "today's hours are logged, or the work is done", need: 'none' })
  }
  // ⛔ it pins and nothing above names why (an item an older version stored): the pin's own sentence
  if (!out.length) out.push({ what: bare(pinReason(it, now)), clears: ownPins(it, now) ? 'what it names is done' : 'what it names is checked', need: 'yes' })
  return out
}

/**
 * The thread's own question to the person (`mm waiting`), as a hold; `box`: a box of the app's that waits for their click; `click`: (0.7.190)
 * a step a thread on the server handed over, which ends in such a box. ⛔ Neither is ever one of the items a shared yes covers.
 */
export function askHold(type: AnswerType, ask: string, o: { box?: boolean; answered?: boolean; click?: boolean } = {}): Hold {
  if (o.box) return { what: 'A box in this thread waits for your click', clears: 'your click on it', need: 'own' }
  if (o.answered) return { what: `You answered "${ask}", and this thread is still acting on it`, clears: 'this turn ends with it done', need: 'none' }
  return { what: `This thread's own question (${ANSWER_LABEL[type]}): "${ask}"`, clears: 'your answer here', need: type === 'send' || o.click ? 'own' : 'yes' }
}

// ---------------------------------------------------------------- as text

const NEED: Readonly<Record<Hold['need'], string>> = { yes: '', own: ' [own go]', none: ' [nothing needed from them now]' }
const NEED_PERSON: Readonly<Record<Hold['need'], string>> = { yes: '', own: ' (its own go)', none: ' (nothing needed from you now)' }

const listed = (holds: readonly Hold[], marks: Readonly<Record<Hold['need'], string>>, max = HOLDS_SHOWN): string[] => [
  ...holds.slice(0, max).map((h, n) => `${n + 1}. ${h.what}. Clears when: ${h.clears}.${marks[h.need]}`),
  ...(holds.length > max ? [`And ${holds.length - max} more: "mm why" lists them.`] : []),
]

const KEEPS: Readonly<Record<NonNullable<PinWhy['keeps']>, string>> = {
  theirs: 'They pinned this thread themselves, so the pin stays until they take it off.',
  plain: "This is not a client's thread, so the bridge never takes its pin off: only they do.",
}
const KEEPS_ASK = 'With nothing left here, ask "Take the pin off?" with the button "Unpin it", and unpin this thread (set_pinned) only on that yes.'

/** What the list is, for telling one from the last one given: its items without their clocks, which move by the hour. */
export const whySig = (w: PinWhy): string => JSON.stringify([w.keeps ?? '', w.holds.map(h => [h.what.replace(/\b\d+[hd] late\b/g, 'late').replace(/\b\d+[hd] left\b/g, 'left'), h.need])])

/** How long the same list is only named again (`pinNote`'s short form): past it, it is given whole. */
export const WHY_AGAIN_MS = 2 * 60 * 60_000
/** Whether this very list was given a short while ago (`given`: the last one, and when). */
export const givenLately = (given: { sig: string; at: number }, sig: string, now: number): boolean => sig === given.sig && now - given.at >= 0 && now - given.at < WHY_AGAIN_MS

/** Whether one answer of the person's could take something off: what a turn's question is for. */
export const wantsYes = (w: PinWhy): boolean => w.holds.some(h => h.need === 'yes')

/**
 * ⛔ The note a pinned thread's Claude gets with a prompt. Claude's words (Opus), 2026-12-29, for Rob's rule above. `again`: the same list
 * was given a short while ago, so it is only named.
 */
export function pinNote(w: PinWhy, again = false): string {
  if (again) return `[mm-bridge] This thread is still pinned, for what the last list named ("mm why" shows it). End this turn the same way: why it is pinned, what clears each item with your recommendation, and one approval for them all.`
  const holds = w.holds.length
    ? ['[mm-bridge] This thread is pinned. Only you see this note. What holds the pin now ("you" in the list is the person):', ...listed(w.holds, NEED), ...(w.keeps ? [KEEPS[w.keeps]] : [])]
    : [`[mm-bridge] This thread is pinned. Only you see this note. ${w.keeps ? KEEPS[w.keeps] : ''}`.trim()]
  return [
    ...holds,
    'Before this turn ends, settle every item the standing rules already let you settle: close a ticket whose proof is on record, finish work that is yours. Never bring those back as a question.',
    'Then end your reply with a part headed "Why this is pinned": each item left, in plain words that stand on their own, what clears it, and your recommendation. After it, anything else you think they may want to do.',
    'Let one answer cover all of them: wrap_up\'s question ("Approve 1 to 3?") with "Approve all" as its first button, and in your message the same question. When their yes comes, do every one and say when the pin comes off.',
    'An item marked [own go], and any other that means a message to a client or a prospect, is never part of that answer: show it whole first, and its own press or go is the only approval it takes. Money, access and anything that cannot be undone are named one by one.',
    w.keeps ? KEEPS_ASK : 'With nothing left for them, say so and say when the pin comes off by itself.',
  ].join('\n')
}

/**
 * ⛔ What a wrap_up gets back, once a turn, when an item may need the person's yes and the call neither asks anything nor says a word of the
 * pin (`saysPin`). It is not passed on, so the app draws one box, the right one.
 */
export const wrapHeld = (w: PinWhy): string =>
  [
    'Not shown yet: this thread is pinned, and this ends the turn without saying why or asking for what clears it.',
    ...listed(w.holds, NEED),
    'Settle what the standing rules let you settle now. Then call wrap_up again: with one question that covers what needs them ("Approve 1 to 3?") and "Approve all" as the first button, never for a message to a client or a prospect, which keeps its own go; or, when none of it needs them, with a recap that says why the thread is pinned and when the pin comes off. This is asked once a turn.',
  ].join('\n')

/** Whether a wrap_up already deals with the pin: it asks the person something, or its recap says the word. */
export function saysPin(input: { ask?: unknown; recap?: unknown }): boolean {
  if (typeof input.ask === 'string' && input.ask.trim() !== '') return true
  return typeof input.recap === 'string' && /\b(?:un)?pin(?:s|ned)?\b/i.test(input.recap)
}

/** What Claude reads after a wrap_up that went through, right before its closing message: the list as it stands now. */
export const wrapNote = (w: PinWhy): string =>
  [
    `[mm-bridge] This thread is pinned${w.holds.length ? ' for:' : '.'}`,
    ...listed(w.holds, NEED),
    ...(w.keeps ? [KEEPS[w.keeps]] : []),
    `Your closing message ends with "Why this is pinned": each item still left, what clears it and your recommendation, then the one answer that covers them. [own go] items stand apart. An item this turn settled is said as done, with when the pin comes off.`,
  ].join('\n')

/** `mm why`: the list in words, for the person or for the thread. */
export function whyText(w: PinWhy | null, sentence = ''): string {
  if (!w) return sentence || 'This thread is not pinned by the bridge: nothing here waits on you.'
  const keeps = w.keeps === 'theirs' ? 'You pinned it yourself, so it stays until you unpin it.' : w.keeps === 'plain' ? "It is not a client's thread, so its pin is yours to take off." : ''
  if (!w.holds.length) return [`Why this thread is pinned${w.client ? ` (${w.client})` : ''}: nothing on Onboarding Wizard holds it.`, keeps].filter(Boolean).join(' ')
  return [`Why this thread is pinned${w.client ? ` (${w.client})` : ''}:`, ...listed(w.holds, NEED_PERSON, 50), ...(keeps ? [keeps] : [])].join('\n')
}

/** The button beside the band's sentence, and what a press sends as the person's own message. */
export const CLEAR_PIN = 'Clear this pin'
export const CLEAR_PIN_ASK = 'Why is this thread pinned? Settle everything you can yourself, then show me what is left with your recommendation, and let me approve it all in one go.'

// ---------------------------------------------------------------- a thread that runs on the server by itself

/** Under the home folder: one file for each server thread, named by its Claude Code session id: `{ at, why }`, or `{ at, why: null }`. */
export const SERVER_WHY_DIR = '.massmarket-server-lanes/why'
/** How old that record may be: the job writes it every 5 minutes, and past this it is not known. */
export const SERVER_WHY_MS = 30 * 60_000
/** The largest record read. */
export const SERVER_WHY_MAX = 60_000

/** The record as text, for the server's own job to write. */
export const serverWhyFile = (w: PinWhy | null, now: number): string => `${JSON.stringify({ at: now, why: w })}\n`

/** ⛔ A record read back, as data: undefined for one that is damaged or too old; null for a thread nothing holds. */
export function serverWhyIn(text: unknown, now: number): PinWhy | null | undefined {
  if (typeof text !== 'string' || !text.trim() || text.length > SERVER_WHY_MAX) return undefined
  try {
    const r = JSON.parse(text) as { at?: unknown; why?: unknown }
    if (typeof r?.at !== 'number' || !Number.isFinite(r.at) || now - r.at > SERVER_WHY_MS || r.at - now > SERVER_WHY_MS) return undefined
    if (r.why === null) return null
    const w = r.why as Partial<PinWhy> | undefined
    if (!w || typeof w !== 'object' || !Array.isArray(w.holds)) return undefined
    const holds = w.holds.filter((h): h is Hold => Boolean(h) && typeof h.what === 'string' && typeof h.clears === 'string' && (h.need === 'yes' || h.need === 'own' || h.need === 'none'))
    return { client: cleanName(w.client), holds, ...(w.keeps === 'theirs' || w.keeps === 'plain' ? { keeps: w.keeps } : {}) }
  } catch {
    return undefined
  }
}

/**
 * Why a server thread is pinned, for the server's own job (the control tower's server-why.mjs), which writes it down for the bridge in
 * that thread. `items`: its clients' own items, none for a thread that is no client's; `ask` and `box`: its own question; `missed`: a run
 * it waits on has not reported, or failed. Null: nothing holds it.
 * ⛔ (0.7.192) `client`: the names of the thread's clients, '' for a thread that is no client's. A client's thread with nothing due but a
 * question was told "This is not a client's thread" (2026-12-30). A job from before gives none, and it is read by the items alone.
 */
export function serverWhyOf(o: { items?: readonly QueueItem[]; ask?: { type: unknown; ask: string; answered?: number } | undefined; box?: boolean; missed?: boolean; client?: string; now: number }): PinWhy | null {
  const items = o.items ?? []
  const asked = o.box ? [askHold('only-you', '', { box: true })] : o.ask && isAnswerType(o.ask.type) ? [askHold(o.ask.type, o.ask.ask, { answered: o.ask.answered !== undefined })] : []
  const missed: Hold[] = o.missed ? [{ what: 'A run this thread waits on failed, or did not report on time', clears: 'the run is checked and this thread says "waiting clear"', need: 'yes' }] : []
  // a thread that holds two clients names whose each item is
  const theirs = items.flatMap(it => holdsOf(it, o.now).map(h => (items.length > 1 ? { ...h, what: `${it.client}: ${h.what}` } : h)))
  const holds = [...asked, ...missed, ...theirs]
  const client = items.map(it => it.client).join(', ') || cleanName(o.client ?? '')
  return holds.length ? { client, holds, ...(items.length || client ? {} : { keeps: 'plain' as const }) } : null
}
