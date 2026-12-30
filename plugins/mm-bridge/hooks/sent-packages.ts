// (0.7.192) A question about a reply package is over once the package is.
//
// The owner, 2026-12-30, in a client's server thread: "For some reason, it showed as clear on the name of the thread." and "That's a bug that
// should be fixed, probably." The name was right and the pin was wrong: the thread had asked for a go on a reply package, a teammate sent
// that package an hour later, and nothing about a package ended a question. The thread stayed pinned, and its Claude asked for the go again.
//
//   mm waiting send -- ...   notes which package the question is about, from its whole text (`packagesNamed`), before it is cut
//   OW's feed                `package_closures`: the packages sent or closed in the last 7 days, on the clients the viewer sees
//   `packageGone`            the one rule: whether that question is over, and by which package. Read by the sync on a person's computer
//                            (register.tsx) and by the job on their server (control tower, skills/profile-switch/server-sent.mjs, which
//                            imports this file from the newest installed bridge)
//   the thread itself        is told once, at its next prompt (sent-here.ts)
//
// ⛔ Anything unclear keeps the question and the pin (the owner, 2026-12-30: "If they need me, they should always be pinned").
// ⛔ Nothing here needs the engine: a plain Node process imports it. Nothing of it leaves the computer, or the server, it is on.

import { clockText } from './queue'
import type { Feed } from './queue'

/** What a `send` question is about: the packages it names, each by its id or the start of it (lower case, no dashes), or `true`: a package it does not name. */
export type AboutPackage = true | string[]

const PACKAGE_WORD = /\bpackages?\b/i
/** 8 to 32 characters of an id, dashes or not, standing alone. */
const ID_LIKE = /(?<![0-9a-z-])[0-9a-f](?:-?[0-9a-f]){7,31}(?![0-9a-z])/gi
const ID_START = /^[0-9a-f]{8,32}$/
/** The most ids kept of one question. */
const NAMED_MAX = 10
const bare = (id: unknown): string => (typeof id === 'string' ? id.replace(/-/g, '').toLowerCase() : '')

/**
 * Which package a `send` question is about, from its WHOLE text (the kept words are cut at 140 characters, and the id often stands last).
 * Undefined: it speaks of none. ⛔ An id counts only beside the word "package": a ticket is named by 8 characters too, and a LinkedIn
 * message that names its ticket is about no package. An id that turns out to be no package's (a hash) is settled in `packageGone`.
 */
export function packagesNamed(text: unknown): AboutPackage | undefined {
  if (typeof text !== 'string' || !PACKAGE_WORD.test(text)) return undefined
  const ids = [...new Set((text.match(ID_LIKE) ?? []).map(bare))].slice(0, NAMED_MAX)
  return ids.length ? ids : true
}

/** ⛔ That note read back from the store: a damaged one is absent. */
export function aboutPackage(raw: unknown): AboutPackage | undefined {
  if (raw === true) return true
  return Array.isArray(raw) && raw.length > 0 && raw.length <= NAMED_MAX && raw.every(id => typeof id === 'string' && ID_START.test(id)) ? [...(raw as string[])] : undefined
}

/** What `mm help waiting` adds for a `send`: how a question says which package it is about. */
export const SEND_NAMES_PACKAGE = 'A send question about a reply package names it by the first 8 characters of its id, never by its hash.'

/** A question as either store keeps it (`Declared`, `LaneWait`). */
export type SendAsk = { type: unknown; ask: string; at: number; answered?: number; pkg?: AboutPackage }
/** The package a question was about is gone: sent, or closed with no reply sent, when (ms), and by whom (their email) where that is known. */
export type Gone = { status: 'sent' | 'closed'; at: number; by?: string }

/**
 * ⛔ THE RULE: the closure that ended this question, or null: the question, and its pin, stand. Over only when ALL of it holds:
 *   - it is a `send`, about a package, and not one the person has just answered (its own turn ends that one);
 *   - a package of one of the thread's own `clients` (OW project ids) was sent or closed after it was asked, and stored before it;
 *   - it names packages by an id: every one of them is such a package;
 *   - it names none that is a package's id: no other package of theirs that was stored before it still waits in `drafts`.
 * A question asked before 0.7.192 has no note: its kept words say whether it is about a package, and they name none.
 * No `package_closures` in the feed, or a list of drafts that was cut: not known, so it stands. Pure, and never throws on a damaged feed.
 */
export function packageGone(q: SendAsk, clients: readonly string[], feed: Pick<Feed, 'package_closures' | 'drafts' | 'drafts_truncated'> | null | undefined): Gone | null {
  if (q.type !== 'send' || q.answered !== undefined || !Number.isFinite(q.at)) return null
  const about = q.pkg ?? (PACKAGE_WORD.test(q.ask) ? true : undefined)
  if (about === undefined || !feed || !Array.isArray(feed.package_closures) || !Array.isArray(feed.drafts) || feed.drafts_truncated) return null
  const own = new Set(clients.map(c => c.toLowerCase()))
  const ofOurs = (r: { project_id?: unknown; package_id?: unknown } | null): boolean => typeof r?.project_id === 'string' && own.has(r.project_id.toLowerCase()) && bare(r.package_id) !== ''
  const closed = feed.package_closures.filter(ofOurs)
  const ended = closed.filter(c => (c.status === 'sent' || c.status === 'closed') && Date.parse(c.at) > q.at && Date.parse(c.created_at) < q.at)
  if (!ended.length) return null
  const open = feed.drafts.filter(d => ofOurs(d) && !closed.some(c => bare(c.package_id) === bare(d.package_id)))
  const named = (r: { package_id: string }): boolean => about !== true && about.some(id => bare(r.package_id).startsWith(id))
  const over = ended.filter(named)
  if (open.some(named) || closed.some(c => named(c) && !ended.includes(c))) return null
  // (a package with no time it was stored counts as an older one)
  if (!over.length && open.some(d => !(Date.parse(d.created_at ?? '') >= q.at))) return null
  const last = (over.length ? over : ended).reduce((a, b) => (Date.parse(b.at) > Date.parse(a.at) ? b : a))
  return { status: last.status, at: Date.parse(last.at), ...(typeof last.by === 'string' && last.by.trim() ? { by: last.by.trim() } : {}) }
}

/** ⛔ What the thread's Claude is told, once, word for word as the coordinator gave it. */
export function goneText(g: Gone, now: number): string {
  const by = g.by ?? 'a teammate'
  const at = `${clockText(g.at, now)} ET`
  const how = g.status === 'sent' ? `has already gone: sent by ${by} at ${at}.` : `has already been closed by ${by} at ${at}, with no reply sent.`
  return `[mm-bridge] The package this thread asked about ${how} The question is off this thread. Do not ask for a go on it again. If something else still has to go, check the client's newest package first.`
}

// ---------------------------------------------------------------- the store, and the server's own record

/** The store's key for what a thread has still to be told, by thread (the app's id, or a server thread's session id). */
export const GONE_NOTES = 'mm.sentnotes'
/** How long that is worth saying. */
export const GONE_NOTE_MS = 14 * 24 * 3_600_000

const EMAIL = /^[^\s@<>]{1,80}@[^\s@<>]{1,120}$/
/** ⛔ One of them read back as data: undefined for a damaged one. */
export function goneOf(raw: unknown): Gone | undefined {
  if (!raw || typeof raw !== 'object') return undefined
  const { status, at, by } = raw as { [k in keyof Gone]?: unknown }
  if ((status !== 'sent' && status !== 'closed') || typeof at !== 'number' || !Number.isFinite(at)) return undefined
  return { status, at, ...(typeof by === 'string' && EMAIL.test(by) ? { by } : {}) }
}

/**
 * Under the home folder of a server that runs threads on its own: one file a thread whose question is over, named by its session id. The
 * job there writes it, for it writes no bridge's store: `asked` is when that question was asked, so it says nothing of a newer one. The
 * bridge in the thread takes the question out of its store by it (sent-here.ts), and the job goes by it after the feed has dropped the package.
 */
export const SENT_DIR = '.massmarket-server-lanes/sent'
/** The largest one read. */
const SENT_MAX = 4_000
export const sentFile = (asked: number, gone: Gone): string => `${JSON.stringify({ asked, gone })}\n`
export function sentIn(text: unknown): { asked: number; gone: Gone } | undefined {
  if (typeof text !== 'string' || !text.trim() || text.length > SENT_MAX) return undefined
  try {
    const r = JSON.parse(text) as { asked?: unknown; gone?: unknown } | null
    const gone = goneOf(r?.gone)
    return gone && typeof r?.asked === 'number' && Number.isFinite(r.asked) ? { asked: r.asked, gone } : undefined
  } catch {
    return undefined
  }
}
