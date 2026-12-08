// TESTS ONLY: imported by press.test.ts and card.test.ts, never by the hooks module (hooks.json loads register.tsx alone).
// A pretend computer and OW for the bridge's signed presses (press.ts): files with an owner and a mode, the commands the key
// is made and checked with, OW's two routes, the store, a clock, and toasts. Nothing here reaches a real file or OW.

import type { PressDeps } from './press'

export const PRESS_HOME = '/home/someone'
export const KEY_PATH = `${PRESS_HOME}/.claude/mm-hooks/bridge-press.key`
export const EXT = 'https://ow.example/api/ext'
/** The uid this pretend user runs as. */
export const UID = '501'
/** 2026-12-08 13:14:30.935 UTC. */
export const PRESS_NOW = Date.parse('2026-12-08T13:14:30.935Z')

export type FakeFile = { text: string; mode: number; uid: string; link?: boolean; dir?: boolean }
/** How OW answers a route: a status (and its body), `throw` (no answer: a timeout, the network), or `hang` (never answers). */
export type Answer = { status: number; text: string } | 'throw' | 'hang'

export function pressWorld() {
  const files = new Map<string, FakeFile>()
  const runs: Array<{ argv: string[]; stdin?: string; timeoutMs?: number }> = []
  const posts: Array<{ url: string; body: Record<string, unknown>; headers: Record<string, string>; timeoutMs?: number }> = []
  const notes: string[] = []
  const toasts: string[] = []
  const store = new Map<string, unknown>()
  let time = PRESS_NOW
  const answers: { register: Answer; press: Answer } = {
    register: { status: 200, text: '{"ok":true,"registered":true}' },
    press: { status: 200, text: '{"ok":true,"press_id":"press_0001"}' },
  }
  /** What `/bin/sh` does with the bridge's key script: refuses a name already taken (exit 17), else writes stdin at mode 0600. */
  const shell = (path: string, stdin: string, script: string): number => {
    if (!/umask 077/.test(script) || !/set -C/.test(script) || !/\bln "\$t" "\$1"/.test(script)) return 99
    if (files.has(path)) return 17
    files.set(path, { text: stdin, mode: 0o600, uid: UID })
    return 0
  }
  const $ = {
    fs: {
      stat: async (path: string) => {
        const f = files.get(path)
        if (!f) throw new Error(`ENOENT: no such file or directory, stat '${path}'`)
        return { kind: f.dir ? 'dir' : 'file', size: f.text.length, mtimeMs: 0, isLink: Boolean(f.link) }
      },
      read: async (path: string) => {
        const f = files.get(path)
        if (!f) throw new Error(`ENOENT: no such file or directory, open '${path}'`)
        return f.text
      },
      write: async (path: string, text: string) => {
        const f = files.get(path)
        if (f?.link) throw new Error('ELOOP: a link at the path')
        files.set(path, { text, mode: f?.mode ?? 0o644, uid: f?.uid ?? UID })
      },
    },
    process: {
      run: async (argv: string[], init: { stdin?: string; timeoutMs?: number } = {}) => {
        runs.push({ argv, stdin: init.stdin, timeoutMs: init.timeoutMs })
        const [cmd, ...args] = argv
        if (cmd === '/bin/sh') return { exitCode: shell(args[3] as string, init.stdin ?? '', args[1] as string), stdout: '', stderr: '' }
        if (cmd === 'id') return { exitCode: 0, stdout: `${UID}\n`, stderr: '' }
        if (cmd === 'stat' && args[0] === '-f') {
          const f = files.get(args[2] as string)
          return f ? { exitCode: 0, stdout: `${f.uid} ${f.mode.toString(8)}\n`, stderr: '' } : { exitCode: 1, stdout: '', stderr: 'No such file' }
        }
        if (cmd === 'chmod') {
          const f = files.get(args[1] as string)
          if (f) f.mode = parseInt(args[0] as string, 8)
          return { exitCode: f ? 0 : 1, stdout: '', stderr: '' }
        }
        return { exitCode: 127, stdout: '', stderr: 'not here' }
      },
    },
    http: {
      fetch: async (url: string, init: { method?: string; headers?: Record<string, string>; body?: string; timeoutMs?: number } = {}) => {
        posts.push({ url, body: JSON.parse(init.body ?? '{}') as Record<string, unknown>, headers: init.headers ?? {}, timeoutMs: init.timeoutMs })
        const a = url.endsWith('/bridge/press-key') ? answers.register : answers.press
        if (a === 'throw') throw new Error(`timed out after ${init.timeoutMs} ms`)
        if (a === 'hang') return new Promise(() => undefined)
        return { status: a.status, ok: a.status >= 200 && a.status < 300, headers: {}, text: a.text }
      },
    },
    store: {
      get: async (key: string) => store.get(key),
      set: async (key: string, value: unknown) => void store.set(key, JSON.parse(JSON.stringify(value))),
    },
    clock: {
      now: async () => time,
      after: () => ({ cancel: () => undefined }),
    },
    ui: {
      toast: (text: string) => void toasts.push(text),
    },
  }
  const deps: PressDeps = {
    home: PRESS_HOME,
    ext: EXT,
    headers: async () => ({ Authorization: 'Bearer fixture-token-not-a-real-one', 'X-MM-Client': 'mm-bridge/test' }),
    note: async line => void notes.push(line),
  }
  return {
    $: $ as never,
    files,
    runs,
    posts,
    notes,
    toasts,
    store,
    answers,
    deps,
    advance: (ms: number) => {
      time += ms
    },
  }
}
