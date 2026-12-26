// (0.7.173) What is new for a client, given to that client's thread on a server; and the thread a client who needs the person lacks there.
//
// Rob, 2026-12-26, of the threads on the server: "Clocks and basically the same way it works in my machine"; and for the team: "Everybody
// needs clocks and every other feature of the bridge and pinning the way it works on my Mac". On a computer the thread that synced sends
// an update into a client's thread through the desktop app (`autoUpdates`), and starts a missing one through it (`startReady`). A server
// thread with Remote Control alone has no app. Two halves, as for its name (server-names.ts):
//
//   what goes, and when   `serverNews`: a job on the server (control tower, skills/profile-switch/server-clocks.mjs) runs it every few
//                         minutes over the feed it read. ⛔ Every rule is the computer's own function, never a copy: whose client it is
//                         (`autoUpdatable`), what the thread has (`hasWaiting`, `ownPackage`), when it is due (`seenNow`, `updatePace`,
//                         `autoUpdateDue`), the follow-up that asks for the drafts (`prepDue`), what waits for a warm thread
//                         (`quietNews`), the caps (`capOf`, `capExemptKeys`), and the words (`kickoffText` with `auto`: no package taken).
//   giving it             `giveServerNews`: the bridge in the thread reads its own file once a minute and, while the thread is idle and
//                         unused for AUTO_IDLE_MS, enters it as the plugin's own prompt. ⛔ Never as the person's words: Claude reads "The
//                         mm-bridge plugin sent a message", so nothing in it can pass for a go. Nothing is typed, so a half-written line stays.
//
// ⛔ No file, no message: on a computer with no server threads this does nothing at all. ⛔ It is never given twice: the thread writes
// down that it has it before it enters it.

import type { EngineInterface } from 'claude-code'
import { AUTO_START_PAUSE_MS, AUTO_START_TRIES, AUTO_IDLE_MS, WARM_MS, capExemptKeys, capOf, countedUpdates, exemptUsed, sigHash, triedHere } from './register-pure'
import type { AutoUpdate } from './register-pure'
import { buildLists, byDue, cleanName, clientActivity, mayStart, openAsks, pinTitle, pinsFor, quietNews } from './queue'
import type { Feed, QueueItem } from './queue'
import { neverNamed, serverThreadIdle } from './server-names'
import { asksForPrep, autoStartStep, autoUpdatable, autoUpdateDue, draftsComing, hasWaiting, kickoffText, ownPackage, prepDue, seenNow, signatureOf, updatePace, withPlaybooks } from './threads'
import type { FirstSeen, Sent } from './threads'

// ---------------------------------------------------------------- what goes, and when

/** A thread on the server as the job sees it now. */
export type NewsThread = {
  /** The job's name for it. */
  key: string
  /** Its Claude Code session id. */
  sid: string
  /** The clients it works on. */
  projects: readonly string[]
  /** It is on. ⛔ One that is off still has its clients: none of them gets a second thread. */
  on: boolean
  /** When anything was last said in it, in ms. */
  active: number
  /** It is at work, or at a box that waits for the person. */
  busy: boolean
  /** The id of the message it wrote down as given (`<session id>.given`), or ''. */
  given: string
  /** Whether each of these ids, or its first 8 characters, stands in its transcript. Asked once, for a thread with nothing on record. */
  has: (ids: readonly string[]) => boolean
}

/** A message that waits in a thread's file: what it carries, as `Sent` keeps it once it is given. */
export type NewsWaiting = { id: string; pid: string; client: string; signature: string; at: number; prep?: true; wait?: true; exempt?: string[] }
export type NewsStart = { sig: string; at: number; n: number }
/** What one pass leaves for the next. */
export type NewsRecord = {
  seen?: Record<string, FirstSeen>
  sent?: Record<string, Sent>
  tries?: AutoUpdate[]
  /** By session id. */
  waiting?: Record<string, NewsWaiting>
  starts?: Record<string, NewsStart>
  /** The clients that had a thread at the last pass: one the person stopped is not started again for the same thing. */
  had?: string[]
}
export type NewsOut = {
  /** The one message each thread's file holds after this pass. A thread not named here has no file. */
  news: Array<{ key: string; sid: string; id: string; projectId: string; client: string; text: string }>
  /** The threads to start, soonest due first. */
  starts: Array<{ projectId: string; client: string; title: string; prompt: string; sig: string }>
  /** Why something new was not given in this pass: for the job's dry run. */
  held: Array<{ client: string; why: 'not due yet' | 'the thread is in use' | 'work list only, and the thread is cold' | 'cap' | 'another message goes first' | 'the thread is off' }>
  record: Required<NewsRecord>
}

const DAY = 24 * 3_600_000

/** What tells a thread that has the item from one that does not: its package, its tickets and its asks. */
const idsOf = (it: QueueItem): string[] =>
  [it.packageId ?? it.open?.id, ...(Array.isArray(it.taskIds) ? it.taskIds : []), ...openAsks(it).map(a => a?.id)].filter((x): x is string => typeof x === 'string' && x.length >= 8)

/**
 * Whether a thread with nothing on record has what waits on the client already: it was started by hand, or before this job. Its ids all
 * stand in its transcript; client mail with no package has none, so there it is whether the thread was last used after it came.
 */
export function threadHas(it: QueueItem, t: Pick<NewsThread, 'has' | 'active'>): boolean {
  if (!t.has(idsOf(it))) return false
  return !(it.messages > 0 && !it.packageId && !it.open) || t.active >= (Number(it.newest?.mail) || 0)
}

/** The prompt of a client's thread the server starts by itself: the computer's (`autoStartPrompt`), with no step that needs the app. */
export function serverStartPrompt(it: QueueItem): string {
  const kickoff = kickoffText(it, { auto: true })
  const cut = kickoff.indexOf('\n\n')
  const step = autoStartStep(cleanName(it.client)).replace('On this turn do only the step above. Then end the turn with', 'On this turn only end the turn with')
  return withPlaybooks(cut < 0 ? `${kickoff}\n\n${step}` : `${kickoff.slice(0, cut)}\n\n${step}${kickoff.slice(cut)}`, it.projectId)
}

/**
 * One pass over the person's own list. ⛔ Pure: it reads what it is given and writes nothing. ⛔ Never for an internal project or one of
 * the owner's private ones (`neverNamed`), nor into a thread that holds one: a client's news would then sit beside it.
 */
export function serverNews(feed: Feed, now: number, threads: readonly NewsThread[], was: NewsRecord = {}): NewsOut {
  const never = neverNamed(feed)
  const queue = buildLists(feed, now).queue.filter(it => !it.internal && !never.has(it.projectId))
  const record: Required<NewsRecord> = {
    seen: {},
    sent: { ...was.sent },
    tries: (was.tries ?? []).filter(t => t && now - Number(t.at) <= DAY).slice(-200),
    waiting: {},
    starts: { ...was.starts },
    had: [],
  }
  const out: NewsOut = { news: [], starts: [], held: [], record }
  // what a thread took since the last pass
  for (const t of threads) {
    const w = was.waiting?.[t.sid]
    if (!w || w.id !== t.given) continue
    record.sent[w.pid] = { sid: t.sid, sig: w.signature, at: now, ...(w.prep ? { prep: true as const } : {}), ...(w.wait ? { wait: true as const } : {}) }
    record.tries.push({ at: now, pid: w.pid, client: w.client, sig: w.id, sid: t.sid, by: 'server', ok: true, reason: 'given', from: w.at, ...(w.exempt?.length ? { exempt: w.exempt } : {}) })
  }
  const homes = new Map<string, NewsThread>()
  // ⛔ one thread per client: one that is on before one that is off
  for (const t of [...threads].sort((a, b) => Number(b.on) - Number(a.on))) for (const p of t.projects) if (!homes.has(p)) homes.set(p, t)
  record.had = [...homes.keys()]
  const lastFrom = clientActivity(feed)
  const used = new Set<string>()
  const ranked = queue
    .map(it => {
      const sid = homes.get(it.projectId)?.sid
      const given = record.sent[it.projectId]
      const mine = given && given.sid === sid ? given : undefined
      return { it, mine, exempt: sid ? capExemptKeys(it, sid, mine, { needs: new Set(), pins: {}, used: {}, tries: record.tries }) : [] }
    })
    .sort((a, b) => Number(b.exempt.length > 0) - Number(a.exempt.length > 0) || Number(pinsFor(b.it, now)) - Number(pinsFor(a.it, now)) || byDue(a.it, b.it))
  for (const { it, mine, exempt } of ranked) {
    const pid = it.projectId
    const signature = signatureOf(it)
    const sig = sigHash(signature)
    const seen = seenNow(was.seen?.[pid], it, sig, now)
    record.seen[pid] = seen
    if (!autoUpdatable(it, now)) continue
    const client = cleanName(it.client)
    const t = homes.get(pid)
    if (!t) {
      // ⛔ the computer's own test for a thread of its own (`startReady`): it pins for the person now, and the client may be started
      if (!pinsFor(it, now) || !mayStart(it, lastFrom.get(pid), now) || !autoUpdateDue(seen, now, updatePace(it, undefined, '', true))) continue
      // ⛔ its thread was there at the last pass and is gone: the person stopped it, so only something new for the client starts another
      if (was.had?.includes(pid)) record.starts[pid] = { sig, at: now, n: AUTO_START_TRIES }
      const had = record.starts[pid]
      if (had && had.sig === sig && (had.n >= AUTO_START_TRIES || now - had.at < AUTO_START_PAUSE_MS)) continue
      out.starts.push({ projectId: pid, client, title: pinTitle(it, now), prompt: serverStartPrompt(it), sig })
      continue
    }
    if (t.projects.some(p => never.has(p))) continue
    let given = mine
    if (!given && threadHas(it, t)) {
      record.sent[pid] = { sid: t.sid, sig: signature, at: now }
      continue
    }
    const prep = prepDue(given, t.sid, it, now, seen)
    if (!prep && given && hasWaiting(given.sig, it)) continue
    if (ownPackage(given, t.sid, it)) {
      record.sent[pid] = { sid: t.sid, sig: signature, at: now }
      continue
    }
    const hold = (why: NewsOut['held'][number]['why']): void => void out.held.push({ client, why })
    if (!t.on) hold('the thread is off')
    else if (!autoUpdateDue(seen, now, updatePace(it, given, t.sid, true))) hold('not due yet')
    else if (t.busy || now - t.active < AUTO_IDLE_MS) hold('the thread is in use')
    // ⛔ the person's own work list wakes only a thread whose cache still holds (`quietNews`): its name and its pin say it meanwhile
    else if (!prep && quietNews(it) && now - t.active >= WARM_MS) hold('work list only, and the thread is cold')
    else if (used.has(t.sid)) hold('another message goes first')
    else {
      const id = `${sig}${prep ? 'p' : ''}-${pid.slice(0, 8)}`
      if (triedHere(record.tries, pid, id, t.sid)) continue
      const before = was.waiting?.[t.sid]
      // a message that waited since an earlier pass keeps the time it was made: what counts it toward the caps
      const at = before?.id === id ? before.at : now
      const free = exempt.filter(k => !exemptUsed(k, {}, record.tries))
      const counted = [...countedUpdates(record.tries, {}, now), ...Object.values(record.waiting).map(w => ({ at: w.at, from: w.at as number | undefined }))]
      if (capOf(counted, now, at, free.length > 0)) {
        hold('cap')
        continue
      }
      const wait = !prep && draftsComing(it, now, seen)
      const { buildRun: _run, ...plain }: QueueItem = it
      const text = prep ? kickoffText(plain, { auto: true }) : kickoffText(it, { update: true, auto: true, wait })
      record.waiting[t.sid] = { id, pid, client, signature, at, ...(asksForPrep(it) ? (wait ? { wait: true as const } : { prep: true as const }) : {}), ...(free.length ? { exempt: free } : {}) }
      out.news.push({ key: t.key, sid: t.sid, id, projectId: pid, client, text })
      used.add(t.sid)
    }
  }
  return out
}

// ---------------------------------------------------------------- giving it

/** Under the home folder: one file for each server thread with something new, `<session id>.json`: `{ id, text }`. */
export const SERVER_NEWS_DIR = '.massmarket-server-lanes/news'
/** ⛔ Far longer than any update; a file with more is not one. */
export const SERVER_NEWS_MAX = 60_000
const SESSION_ID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/
/** ⛔ Only the bridge's own message goes in: it opens with a client's marker, which the time tracker counts as automatic. */
const MARKED = /^\[mm-link [0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\] \S/

/** The message in a file, or null for anything else. */
export function newsIn(raw: unknown): { id: string; text: string } | null {
  try {
    const m = JSON.parse(String(raw)) as { id?: unknown; text?: unknown } | null
    return m && typeof m.id === 'string' && /^[0-9a-z-]{8,40}$/.test(m.id) && typeof m.text === 'string' && m.text.length <= SERVER_NEWS_MAX && MARKED.test(m.text) ? { id: m.id, text: m.text } : null
  } catch {
    return null
  }
}

const here = { giving: false }

/**
 * Reads this thread's message and enters it, once. Says what it did; never throws. ⛔ `/mm pause` does not hold it: on a server the
 * bridge stands paused, so that it never syncs, pins or reports as if it were the person's computer. The switch is the job's: a file
 * it does not write is never given.
 */
export async function giveServerNews($: EngineInterface): Promise<'none' | 'same' | 'later' | 'given' | 'failed'> {
  if (here.giving) return 'later'
  here.giving = true
  try {
    const id = String((await $.session.id()) ?? '')
    const home = String((await $.env.get('HOME')) ?? '')
    if (!SESSION_ID.test(id) || !home) return 'none'
    const file = `${home}/${SERVER_NEWS_DIR}/${id}`
    const m = newsIn(await $.fs.read(`${file}.json`).catch(() => ''))
    if (!m) return 'none'
    if ((await $.fs.read(`${file}.given`).catch(() => '')).trim() === m.id) return 'same'
    if (!serverThreadIdle(await $.clock.now(), AUTO_IDLE_MS)) return 'later'
    // ⛔ written down first: a thread that ends right after it is entered never gets it again
    await $.fs.write(`${file}.given`, `${m.id}\n`)
    const r = (await $.prompt.submit({ text: m.text })) as { drop?: unknown } | undefined
    if (!r?.drop) return 'given'
    await $.fs.write(`${file}.given`, '\n')
    return 'failed'
  } catch {
    return 'failed'
  } finally {
    here.giving = false
  }
}
