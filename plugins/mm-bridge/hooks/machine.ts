// ⛔ (0.7.144) The bridge half of the 4-day idle-machine cutoff (OW PR 1242, merged 2026-12-17). The audit (12-16) found that a
// Claude app left open on a computer nobody uses kept syncing pins, taking updates and drawing cards, and that OW keeps one pin
// report per person, so that computer's "no thread" rows replaced the report from the computer in use. OW now answers the pin
// report with `machine_idle: true` for a computer with no setup report in 96 hours, when the request names it (X-MM-Machine).
// Kept apart from register.tsx, which is near the 1 MiB a module may be.

import type { EngineInterface } from 'claude-code'

/**
 * ⛔ (0.7.152) The tracking hook's machine-id block, byte for byte: everything from its BEGIN line to its END line in
 * worklog-hook.js (hook 0.17.3; plugins/mm-hooks/scripts/worklog-hook.js here). scripts/machine-id.test.mjs compares the two and
 * runs both against one home folder. Change it only by copying the hook's block again. It names this computer by the computer's own
 * id (macOS IOPlatformUUID, Windows MachineGuid, Linux machine-id; else a random id kept in ~/.claude/mm-hooks/machine-id), never
 * by the host name, which macOS changes with the network (Rob's one Mac was three machines on 2026-12-21), and keeps the answer
 * in ~/.claude/mm-hooks/machine-id.json, which the hook and the bridge both read: whichever runs first works it out.
 */
export const MACHINE_ID_BLOCK = String.raw`// ===== BEGIN MACHINE ID (hook 0.17.3) =====
// mm-bridge runs this block as written, with node -e (claude-plugins plugins/mm-bridge/hooks/machine.ts,
// MACHINE_ID_BLOCK), so the hook and the bridge name a computer alike. Change both together: claude-plugins
// scripts/machine-id.test.mjs compares the two byte for byte. Plain functions with their own requires, and no
// backtick or dollar-brace anywhere in it, so the bridge can carry it in a String.raw.
/**
 * This computer's id to OW, and the one it had before 0.17.3: { id, source, legacy }.
 *   id      the first 12 hex of sha256(the computer's own id + NUL + the home folder). The computer's own id: macOS
 *           IOPlatformUUID (ioreg), Windows MachineGuid (reg), Linux /etc/machine-id, else /var/lib/dbus/machine-id;
 *           with none of those, a random 32 hex written once to <home>/.claude/mm-hooks/machine-id (mode 600).
 *           Never the host name: macOS changes it with the network (wse.lan, wse.local and Mac were one computer,
 *           2026-12-21).
 *   source  where the computer's own id came from: macos_platform_uuid, windows_machine_guid, linux_machine_id, random.
 *   legacy  the id before 0.17.3, sha256(the host name now + NUL + the home folder), its first 12 hex: OW records it
 *           as an alias of id and moves that id's rows onto id (migration 464). Null when it cannot be worked out.
 * Worked out once per computer and kept in <home>/.claude/mm-hooks/machine-id.json ({v, id, source, at}, mode 600)
 * by whichever of the hook and the bridge runs first; read from there after, so no event runs ioreg or reg. Worked
 * out again only when that file is missing or unreadable, to the same id. Never throws: id is null only when the
 * computer has no id of its own and the random one cannot be written either.
 */
function mmMachineIds() {
  var fs = require("fs");
  var os = require("os");
  var path = require("path");
  var crypto = require("crypto");
  var hex12 = function (s) {
    return crypto.createHash("sha256").update(s).digest("hex").slice(0, 12);
  };
  var out = { id: null, source: null, legacy: null };
  var home = "";
  try {
    home = os.homedir();
  } catch (e) {
    home = "";
  }
  try {
    out.legacy = hex12(os.hostname() + "\u0000" + home);
  } catch (e) {
    out.legacy = null;
  }
  if (!home) return out;
  var dir = path.join(home, ".claude", "mm-hooks");
  var kept = path.join(dir, "machine-id.json");
  try {
    var k = JSON.parse(fs.readFileSync(kept, "utf8"));
    if (k && k.v === 1 && /^[0-9a-f]{12}$/.test(k.id) && mmMachineSources().indexOf(k.source) !== -1) {
      out.id = k.id;
      out.source = k.source;
      return out;
    }
  } catch (e) {
    // missing or unreadable: worked out below
  }
  var found = mmMachineOwnId() || mmMachineRandomId(dir);
  if (!found) return out;
  out.id = hex12(found.value + "\u0000" + home);
  out.source = found.source;
  var tmp = kept + "." + process.pid + ".tmp";
  try {
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
    fs.writeFileSync(tmp, JSON.stringify({ v: 1, id: out.id, source: out.source, at: new Date().toISOString() }) + "\n", { mode: 0o600 });
    fs.renameSync(tmp, kept);
  } catch (e) {
    // not kept: worked out again next time, to the same id
    try {
      fs.unlinkSync(tmp);
    } catch (e2) {
      // nothing was left
    }
  }
  return out;
}

/** The sources mmMachineIds names, in the order it tries them. */
function mmMachineSources() {
  return ["macos_platform_uuid", "windows_machine_guid", "linux_machine_id", "random"];
}

/** The computer's own id, { value, source }, or null. Each read has its own time limit; never throws. */
function mmMachineOwnId() {
  var fs = require("fs");
  var path = require("path");
  var cp = require("child_process");
  var sane = function (v) {
    var s = String(v == null ? "" : v).trim();
    if (!/^[0-9A-Za-z-]{8,64}$/.test(s)) return null;
    // all zeros or all F: a board that has no id of its own
    if (/^0+$|^f+$/i.test(s.replace(/-/g, ""))) return null;
    return s;
  };
  var run = function (file, args) {
    try {
      return String(
        cp.execFileSync(file, args, { encoding: "utf8", timeout: 3000, maxBuffer: 1048576, windowsHide: true, stdio: ["ignore", "pipe", "ignore"] }),
      );
    } catch (e) {
      return "";
    }
  };
  try {
    var m = null;
    if (process.platform === "darwin") {
      m = /"IOPlatformUUID"\s*=\s*"([^"]+)"/.exec(run("/usr/sbin/ioreg", ["-rd1", "-c", "IOPlatformExpertDevice"]));
      return m && sane(m[1]) ? { value: sane(m[1]), source: "macos_platform_uuid" } : null;
    }
    if (process.platform === "win32") {
      var reg = path.join(process.env.SystemRoot || "C:\\Windows", "System32", "reg.exe");
      m = /MachineGuid\s+REG_SZ\s+(\S+)/i.exec(run(reg, ["query", "HKLM\\SOFTWARE\\Microsoft\\Cryptography", "/v", "MachineGuid"]));
      return m && sane(m[1]) ? { value: sane(m[1]), source: "windows_machine_guid" } : null;
    }
    var files = ["/etc/machine-id", "/var/lib/dbus/machine-id"];
    for (var i = 0; i < files.length; i++) {
      var v = null;
      try {
        v = sane(fs.readFileSync(files[i], "utf8"));
      } catch (e) {
        v = null;
      }
      if (v) return { value: v, source: "linux_machine_id" };
    }
  } catch (e) {
    return null;
  }
  return null;
}

/**
 * The random id of a computer with none of its own: 32 hex, written once to <dir>/machine-id (mode 600) and read
 * from there after. { value, source } or null; never throws.
 */
function mmMachineRandomId(dir) {
  var fs = require("fs");
  var path = require("path");
  var crypto = require("crypto");
  var file = path.join(dir, "machine-id");
  var read = function () {
    try {
      var s = fs.readFileSync(file, "utf8").trim();
      return /^[0-9a-f]{32}$/.test(s) ? s : null;
    } catch (e) {
      return null;
    }
  };
  var had = read();
  if (had) return { value: had, source: "random" };
  try {
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
    var value = crypto.randomBytes(16).toString("hex");
    try {
      fs.writeFileSync(file, value + "\n", { flag: "wx", mode: 0o600 });
    } catch (e) {
      // another run wrote it first (read below), or what is there is not an id: written over
      if (!read()) {
        fs.writeFileSync(file, value + "\n", { mode: 0o600 });
        fs.chmodSync(file, 0o600);
      }
    }
    var now = read();
    return now ? { value: now, source: "random" } : null;
  } catch (e) {
    return null;
  }
}
// ===== END MACHINE ID =====`

/**
 * This computer's id to OW and the one it had before 0.7.152, `<id> <legacy>` ('-' for one it cannot work out): the hook's block
 * run as written. node is on every computer the hook runs on. One run, kept in the store a day; a run that fails is tried again
 * after MACHINE_RETRY_MS, and until then OW is asked without the header, as before 0.7.144. ⛔ A failed run is kept in memory only:
 * a command that writes nothing still writes nothing, and no OW request reads the store again for it.
 */
export const MACHINE_ID = ['node', '-e', MACHINE_ID_BLOCK + '\nvar r = mmMachineIds();\nprocess.stdout.write((r.id || "-") + " " + (r.legacy || "-"));\n']
const MACHINE_KEY = 'mm.machine'
const MACHINE_KEEP_MS = 24 * 3_600_000
const MACHINE_RETRY_MS = 60 * 60_000
const MACHINE_ID_RE = /^[0-9a-f]{12}$/
/**
 * The store record's version. (0.7.152) A record without it holds the host-name id of 0.7.151 and older: never read, so the first
 * run after the update works out the computer's own id.
 */
const MACHINE_RECORD_V = 2
type MachineIds = { id: string; legacy: string | null }
/** The ids as this load read them, and the read in flight: every OW request of a sync shares one run. */
let machineNow: (MachineIds & { at: number }) | null = null
let machineAsking: Promise<MachineIds | null> | null = null
/** The last failed run: when, and the ids the store kept from before (a day old or more), used meanwhile. */
let machineFailed: { at: number; ids: MachineIds | null } | null = null

const objectOf = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {})
const idOf = (v: unknown): string | null => (typeof v === 'string' && MACHINE_ID_RE.test(v) ? v : null)

/** This computer's ids (`MACHINE_ID`), or null when they cannot be read. ⛔ Never throws. */
async function machineIdsOf($: EngineInterface): Promise<MachineIds | null> {
  try {
    const now = await $.clock.now()
    if (machineNow && now - machineNow.at < MACHINE_KEEP_MS) return { id: machineNow.id, legacy: machineNow.legacy }
    if (machineFailed && now - machineFailed.at >= 0 && now - machineFailed.at < MACHINE_RETRY_MS) return machineFailed.ids
    machineAsking ??= (async (): Promise<MachineIds | null> => {
      const kept = objectOf(await $.store.get(MACHINE_KEY))
      const hadId = kept.v === MACHINE_RECORD_V ? idOf(kept.id) : null
      const had: MachineIds | null = hadId ? { id: hadId, legacy: idOf(kept.legacy) } : null
      if (had && now - (Number(kept.at) || 0) < MACHINE_KEEP_MS) {
        machineNow = { ...had, at: Number(kept.at) }
        return had
      }
      try {
        const r = await $.process.run(MACHINE_ID, { timeoutMs: 10_000 })
        const [first, second] = String(r.stdout ?? '').trim().split(/\s+/)
        const id = idOf(first)
        if (r.exitCode === 0 && id) {
          const legacy = idOf(second)
          await $.store.set(MACHINE_KEY, { v: MACHINE_RECORD_V, id, legacy, at: now })
          machineNow = { id, legacy, at: now }
          machineFailed = null
          return { id, legacy }
        }
      } catch {
        // no node here: OW is asked as before 0.7.144
      }
      machineFailed = { at: now, ids: had }
      return had
    })().finally(() => {
      machineAsking = null
    })
    return await machineAsking
  } catch {
    return null
  }
}

/** This computer's id to OW (`MACHINE_ID`), or null when it cannot be read. ⛔ Never throws. */
export async function machineIdOf($: EngineInterface): Promise<string | null> {
  return (await machineIdsOf($))?.id ?? null
}

/**
 * The headers that name this computer to OW, on every OW request, or none when its id cannot be read. (0.7.152) With the id it
 * had before, `X-MM-Machine-Legacy`, as the hook's setup report sends `legacy_machine_id`.
 */
export async function machineHeaderOf($: EngineInterface): Promise<Record<string, string>> {
  const ids = await machineIdsOf($)
  if (!ids) return {}
  return ids.legacy && ids.legacy !== ids.id ? { 'X-MM-Machine': ids.id, 'X-MM-Machine-Legacy': ids.legacy } : { 'X-MM-Machine': ids.id }
}

/**
 * ⛔ This computer is idle on OW: its pin report answered `machine_idle: true`. Until it reports again the bridge acts on nothing
 * here, as when paused (register's `pausedHere`): no sync, no pin report, no update, no card, no start of its own and no route to
 * the server. While idle, `idleCheckOf` asks OW every IDLE_CHECK_MS whether this computer reported again, read-only: a pin report
 * sent to learn it would be stored the moment the computer counts again, and one sent without a sync would say nothing is pinned.
 */
export type MachineIdle = { since: number; lastActive?: string | null; checked?: number }
export const IDLE_KEY = 'mm.machineIdle'
export const IDLE_CHECK_MS = 5 * 60_000
/**
 * ⛔ The idle mark as this thread last read it, for IDLE_MEMO_MS: `pausedHere` asks on every tick and chips pass, and an idle
 * thread's store reads have a ceiling (store-traffic.test.ts). Another thread's change is seen within 5 minutes, as often as
 * `idleCheckOf` asks OW: plenty for a mark OW sets after 96 hours.
 */
const IDLE_MEMO_MS = IDLE_CHECK_MS
let idleMemo: { value: MachineIdle | null; at: number } | null = null

export async function idleKeptOf($: EngineInterface): Promise<MachineIdle | null> {
  const now = await $.clock.now()
  if (idleMemo && now - idleMemo.at >= 0 && now - idleMemo.at < IDLE_MEMO_MS) return idleMemo.value
  const k = objectOf(await $.store.get(IDLE_KEY))
  const value = Number(k.since) > 0 ? (k as unknown as MachineIdle) : null
  idleMemo = { value, at: now }
  return value
}

async function setIdle($: EngineInterface, value: MachineIdle | null): Promise<void> {
  await $.store.set(IDLE_KEY, value)
  idleMemo = { value, at: await $.clock.now() }
}

export async function idleHereOf($: EngineInterface): Promise<boolean> {
  return (await idleKeptOf($)) !== null
}

async function leaveIdle($: EngineInterface, why: string, log: (line: string) => Promise<void>): Promise<void> {
  await setIdle($, null)
  await log(`this computer is in use again on OW (${why}): the bridge acts here again`).catch(() => {})
}

/** What OW's answer to a pin report said of this computer: true when it is idle (and the report was not stored). Every 2xx answer. */
export async function notePinAnswerOf($: EngineInterface, text: string, now: number, log: (line: string) => Promise<void>): Promise<boolean> {
  let said: Record<string, unknown> = {}
  try {
    said = objectOf(JSON.parse(text))
  } catch {
    // an answer that is not JSON says nothing of the computer
  }
  if (said.machine_idle === true) {
    if (!(await idleKeptOf($))) {
      const lastActive = typeof said.last_active_at === 'string' ? said.last_active_at : null
      await setIdle($, { since: now, lastActive, checked: now })
      await log(`this computer is idle on OW (no setup report since ${lastActive ?? 'it began'}): the bridge acts on nothing here until it reports again`).catch(() => {})
    }
    return true
  }
  if (await idleKeptOf($)) await leaveIdle($, 'its pin report was taken again', log)
  return false
}

/**
 * While this computer is idle on OW: at most every IDLE_CHECK_MS, OW's setup report for the person with the idle computers in it
 * (`?include_idle=1`), read-only. This computer's row marked `idle: false` ends the quiet, and the next tick syncs. A failed read,
 * or no such row, keeps it. Asks nothing on a satellite or while the person paused the bridge. ⛔ Never throws into the tick.
 */
export async function idleCheckOf(
  $: EngineInterface,
  d: { ext: string; quiet: () => Promise<boolean>; member: () => Promise<string>; headers: () => Promise<Record<string, string>>; log: (line: string) => Promise<void> },
): Promise<void> {
  try {
    const kept = await idleKeptOf($)
    if (!kept || (await d.quiet())) return
    const now = await $.clock.now()
    if (now - (Number(kept.checked) || 0) < IDLE_CHECK_MS) return
    await setIdle($, { ...kept, checked: now })
    const id = await machineIdOf($)
    const member = (await d.member()).toLowerCase()
    if (!id || !member) return
    const r = await $.http.fetch(`${d.ext}/setup-report?member=${encodeURIComponent(member)}&include_idle=1`, { headers: await d.headers(), timeoutMs: 15_000 })
    if (!r.ok) return
    const rows = objectOf(JSON.parse(r.text)).machines
    const mine = (Array.isArray(rows) ? rows : []).map(objectOf).filter(m => m.machine_id === id && String(m.member_email ?? '').toLowerCase() === member)
    if (mine.some(m => m.idle === false)) await leaveIdle($, 'it reported again', d.log)
  } catch {
    // the next check asks again
  }
}

/** The /mm status line of an idle computer; none otherwise. */
export async function idleLinesOf($: EngineInterface): Promise<string[]> {
  const k = await idleKeptOf($)
  return k
    ? [`idle on OW: yes, no setup report from this computer since ${k.lastActive ?? 'it began'} (4 days): the bridge acts on nothing here until it reports again (a new Claude Code session does), checked every 5 minutes`]
    : []
}
