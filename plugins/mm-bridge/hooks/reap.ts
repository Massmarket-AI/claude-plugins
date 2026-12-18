// ⛔ (0.7.148) Orphaned Claude shells, reaped (brief-resource-feed 2026-12-18 BR-7). A Bash tool call runs in a shell that sources
// the session's snapshot (`<shell> -c source <home>/.claude/shell-snapshots/...`); when its Claude ends first, the shell and what it
// started live on under PID 1, holding memory nobody uses. Mac and Linux, never from a satellite (the poller's tick, which a
// satellite or paused bridge never reaches), every LOAD_EVERY_MS:
//   - a root is a process with PPID 1 whose command starts with a zsh or a bash (wherever installed), then ` -c source
//     <home>/.claude/shell-snapshots/`, running REAP_MIN_AGE_S or more;
//   - each root's whole tree, the root and every descendant, gets SIGTERM, then SIGKILL REAP_KILL_AFTER_MS later if still running
//     (the same pid with the same command);
//   - one line in the notice log per tree: the root pid, its age, the tree's total RSS, the first 80 characters of its largest
//     process's command; `mm status` shows the count reaped today (America/New_York's day).
// ⛔ Never a process outside such a tree. A shell whose Claude is alive has that Claude as its parent, so it is never a root.
// Kept apart from register.tsx, which is near the 1 MiB a module may be.

import type { EngineInterface } from 'claude-code'
import { nyDay } from './stats'
import { platformOf } from './threads'
import type { Platform } from './threads'

/** (0.7.148) The process list: pid, parent, age, resident memory (KiB) and command. A Mac's age is `[[dd-]hh:]mm:ss`, Linux's seconds. */
export const REAP_PS_MAC = ['/bin/ps', '-Ao', 'pid=,ppid=,etime=,rss=,command=']
export const REAP_PS_LINUX = ['ps', '-eo', 'pid=,ppid=,etimes=,rss=,args=']
/** (0.7.148) The signal, sent to the tree's pids: the platform's own kill. */
export const REAP_KILL_MAC = ['/bin/kill']
export const REAP_KILL_LINUX = ['kill']
/** (0.7.148) The wait between SIGTERM and SIGKILL: a process's wait, which costs the hook none of its own time. */
export const REAP_WAIT = ['sleep', '10']
export const REAP_KILL_AFTER_MS = 10_000
/** (0.7.148) A root runs this long or more before it is reaped. */
export const REAP_MIN_AGE_S = 15 * 60
/** (0.7.148) The count reaped today, `{ day, n }`: written only when a tree is reaped. */
export const REAPED_KEY = 'mm.reaped'

export type Proc = { pid: number; ppid: number; age: number; rss: number; command: string }
export type Tree = { root: Proc; procs: Proc[] }

/** (0.7.148) An age in seconds: Linux's `etimes` (seconds), or a Mac's `etime` (`[[dd-]hh:]mm:ss`). Null when it is neither. */
export function ageOf(t: string): number | null {
  if (/^\d+$/.test(t)) return Number(t)
  const m = /^(?:(?:(\d+)-)?(\d+):)?(\d+):(\d+)$/.exec(t)
  if (!m) return null
  return Number(m[1] ?? 0) * 86_400 + Number(m[2] ?? 0) * 3_600 + Number(m[3]) * 60 + Number(m[4])
}

/** (0.7.148) The list `ps` printed: one process a line, rss in bytes. A line that does not read is skipped. */
export function procsOf(text: string): Proc[] {
  const out: Proc[] = []
  for (const line of String(text ?? '').split('\n')) {
    const m = /^\s*(\d+)\s+(\d+)\s+(\S+)\s+(\d+)\s+(.+)$/.exec(line)
    const age = m ? ageOf(m[3] as string) : null
    if (!m || age === null) continue
    out.push({ pid: Number(m[1]), ppid: Number(m[2]), age, rss: Number(m[4]) * 1024, command: (m[5] as string).trimEnd() })
  }
  return out
}

const escRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** (0.7.148) Whether a process is a root: PPID 1, a snapshot shell of this home's Claude, REAP_MIN_AGE_S or older. */
export function isRoot(p: Proc, home: string): boolean {
  const h = home.replace(/\/+$/, '')
  if (p.ppid !== 1 || p.age < REAP_MIN_AGE_S || !h.startsWith('/')) return false
  return new RegExp(`^(?:\\S*/)?(?:zsh|bash) -c source ${escRe(h)}/\\.claude/shell-snapshots/`).test(p.command)
}

/** (0.7.148) Every root's tree: the root and every descendant, each once. */
export function orphanTrees(procs: readonly Proc[], home: string): Tree[] {
  const kids = new Map<number, Proc[]>()
  for (const p of procs) kids.set(p.ppid, [...(kids.get(p.ppid) ?? []), p])
  const taken = new Set<number>()
  const trees: Tree[] = []
  for (const root of procs) {
    if (!isRoot(root, home) || taken.has(root.pid)) continue
    const tree: Proc[] = []
    const next = [root]
    while (next.length) {
      const p = next.shift() as Proc
      if (taken.has(p.pid) || p.pid <= 1) continue
      taken.add(p.pid)
      tree.push(p)
      next.push(...(kids.get(p.pid) ?? []))
    }
    trees.push({ root, procs: tree })
  }
  return trees
}

const ageWords = (s: number): string => (s >= 86_400 ? `${Math.floor(s / 86_400)}d ${Math.floor((s % 86_400) / 3_600)}h` : s >= 3_600 ? `${Math.floor(s / 3_600)}h ${Math.floor((s % 3_600) / 60)}m` : `${Math.floor(s / 60)}m`)

/** (0.7.148) The notice log's line for one tree. */
export function treeLine(t: Tree): string {
  const rss = t.procs.reduce((a, p) => a + p.rss, 0)
  const big = t.procs.reduce((a, p) => (p.rss > a.rss ? p : a), t.root)
  return `reaped an orphaned Claude shell: pid ${t.root.pid}, ${ageWords(t.root.age)} old, ${Math.round(rss / 2 ** 20)} MB in ${t.procs.length} process(es), largest: ${big.command.slice(0, 80)}`
}

async function list($: EngineInterface, platform: Platform): Promise<Proc[] | null> {
  const r = platform === 'mac' ? await $.process.run(REAP_PS_MAC, { timeoutMs: 10_000 }) : await $.process.run(REAP_PS_LINUX, { timeoutMs: 10_000 })
  return r.exitCode === 0 ? procsOf(String(r.stdout ?? '')) : null
}

async function signal($: EngineInterface, platform: Platform, sig: '-TERM' | '-KILL', pids: number[]): Promise<void> {
  if (!pids.length) return
  const o = { timeoutMs: 10_000 }
  const args = [sig, ...pids.map(String)]
  // a pid gone in between makes kill answer 1: the rest are still signalled
  if (platform === 'mac') await $.process.run([...REAP_KILL_MAC, ...args], o)
  else await $.process.run([...REAP_KILL_LINUX, ...args], o)
}

/**
 * (0.7.148) Reap now: Mac and Linux only (`platformOf`), under this home (`HOME`). Its caller runs it with each new reading
 * (room.ts `roomPass`), so every LOAD_EVERY_MS. Returns how many trees it reaped. Never throws.
 */
export async function reapPass($: EngineInterface, o: { now: number; log: (line: string) => Promise<void> }): Promise<number> {
  try {
    const home = String((await $.env.get('HOME')) ?? '')
    const platform = platformOf({ OS: await $.env.get('OS'), HOME: home })
    if ((platform !== 'mac' && platform !== 'linux') || !home) return 0
    const procs = await list($, platform)
    if (!procs) return 0
    const trees = orphanTrees(procs, home)
    if (!trees.length) return 0
    const sent = trees.flatMap(t => t.procs)
    await signal($, platform, '-TERM', sent.map(p => p.pid))
    await $.process.run(REAP_WAIT, { timeoutMs: REAP_KILL_AFTER_MS + 5_000 }).catch(() => undefined)
    // still running: the same pid with the same command (a pid used again in between is another process, never touched)
    const after = (await list($, platform)) ?? []
    const still = after.filter(p => sent.some(s => s.pid === p.pid && s.command === p.command))
    await signal($, platform, '-KILL', still.map(p => p.pid))
    for (const t of trees) await o.log(treeLine(t)).catch(() => {})
    const day = nyDay(o.now)
    const had = (await $.store.get(REAPED_KEY)) as { day?: unknown; n?: unknown } | null
    const n = (had && had.day === day && Number.isInteger(had.n) ? (had.n as number) : 0) + trees.length
    await $.store.set(REAPED_KEY, { day, n })
    return trees.length
  } catch {
    return 0
  }
}

/** (0.7.148) `mm status`'s line on a Mac or Linux: the count reaped today. */
export async function reapedLines($: EngineInterface, now: number): Promise<string[]> {
  try {
    const platform = platformOf({ OS: await $.env.get('OS'), HOME: await $.env.get('HOME') })
    if (platform !== 'mac' && platform !== 'linux') return []
    const had = (await $.store.get(REAPED_KEY)) as { day?: unknown; n?: unknown } | null
    return [`orphaned Claude shells reaped today: ${had && had.day === nyDay(now) && Number.isInteger(had.n) ? had.n : 0}`]
  } catch {
    return []
  }
}
