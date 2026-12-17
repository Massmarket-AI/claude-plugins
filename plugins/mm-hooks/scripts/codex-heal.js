#!/usr/bin/env node
// mm-hooks: heals the Massmarket hooks in Codex (GPT) from inside Codex, at every Codex session start.
//
// Why (2026-12-02): a teammate's Codex sessions were never logged. One of his computers had the worklog hook stuck at
// 0.13.0, and sync-codex.js only registers the hook in Codex from 0.14.0, so Codex logged nothing. sync-codex.js runs
// only when a Claude Code session starts, so a day spent in Codex alone never healed it; and because Codex trusts a
// hook entry by its POSITION in ~/.codex/hooks.json, a release that adds an entry left the entries after it untrusted
// (skipped by Codex without a word) until the next Claude session trusted them again.
//
// What runs at a Codex session start: sync-codex.js registers this file FIRST on SessionStart, as
// `node "<home>/.claude/mm-hooks/codex/codex-heal.js"` with a 10-second timeout and no matcher. This file then:
//   1. reads a few small local files and decides whether anything is due (the fast path: no network, no child process,
//      no write; about 50 ms with node's start, measured on Rob's Mac). It is due when:
//        - the newest mm-hooks installed in Claude Code carries a newer worklog hook than ~/.claude/mm-hooks/ has
//          (`hook-stale`: the teammate's case), or a newer release than the one that last wrote Codex's hooks
//          (`plugin-newer`), or nothing has recorded what was written (`no-record`);
//        - since that release last wrote and trusted them, hooks.json changed (`hooks-json-changed`), the trust Codex
//          keeps in config.toml for this hooks.json changed (`trust-changed`), the installed hook changed version
//          (`hook-changed`) or a gate copy appeared or went (`gates-changed`);
//        - the last write did not end with every entry trusted (`last-sync-failed`), or it was a day ago (`recheck`);
//        - the plugins' own 6-hour update check is due (`plugin-update-due`), so a Codex-only day still gets a release.
//   2. when something is due, starts itself again DETACHED (`--run`) and exits at once. Codex never waits for it.
//      The detached run, under heal.lock, runs from that newest mm-hooks: sync-hook.js (only for `hook-stale`, which
//      replaces the hook only when the plugin's copy is strictly newer), then sync-codex.js (registers the entries and
//      trusts them through Codex's app-server, the same step a Claude session runs), then update-plugins.js (only for
//      `plugin-update-due`; it keeps its own 6-hour throttle and lock). It records what it did in
//      ~/.claude/mm-hooks/plugin-sync.json under `codex_heal`.
//   What it heals shows from the NEXT Codex session: Codex reads hooks.json and its trust when a session starts.
//
// ⛔ The entry that runs this file never changes: its command, its timeout (10) and its missing matcher are frozen.
// Codex trusts an entry by a hash of exactly those, at its position (`<hooks.json>:session_start:0:0`), so as long as
// sync-codex.js keeps it first on SessionStart and byte-identical, it stays trusted across every release, and it is
// the one entry that can re-trust the rest. Changing it un-trusts it on every computer until a Claude session runs.
// A change to THIS FILE never needs a new trust (Codex hashes the entry, not the file it runs; measured 2026-11-20).
//
// What it never does:
//   - print anything (SessionStart output reaches the model) or exit non-zero; any error is exit 0, silent;
//   - block or slow a Codex session: the fast path only reads, and the slow work is detached;
//   - run in a task Claude handed to GPT (MM_GPT_DELEGATED=1: that Claude session already ran sync-codex.js), or at
//     all when MM_CODEX_HEAL=0;
//   - run an mm-hooks release whose sync-codex.js does not register this file (one from before it): that step would
//     put its own entries ahead of this one, move it, and leave it untrusted. It then does nothing;
//   - install a hook that was never installed, replace a symlinked or uninstalled one, or downgrade one.
"use strict";
const crypto = require("crypto");
const fs = require("fs");
const os = require("os");
const path = require("path");
const childProcess = require("child_process");

const HOME = process.env.MM_HOOK_HOME || os.homedir();
const HOOK_DIR = path.join(HOME, ".claude", "mm-hooks");
const GATE_DIR = path.join(HOOK_DIR, "codex");
const CODEX_HOME = process.env.CODEX_HOME || path.join(HOME, ".codex");
const HOOKS_JSON = path.join(CODEX_HOME, "hooks.json");
const CONFIG_TOML = path.join(CODEX_HOME, "config.toml");
const STATUS_FILE = path.join(HOOK_DIR, "plugin-sync.json");
const LOCK_FILE = path.join(GATE_DIR, "heal.lock");
const WORKLOG_HOOK = path.join(HOOK_DIR, "worklog-hook.js");
const UNINSTALLED_MARK = "// Massmarket worklog hook: uninstalled.";
const PLUGIN_ID = "mm-hooks@massmarket";

/** What a release's sync-codex.js holds when it registers this file first on SessionStart. Never run one without it. */
const HEAL_MARK = /codex-heal\.js/;
const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
/** A heal starts at most this often (one that went wrong: once an hour). */
const MIN_GAP_MS = 10 * MINUTE;
const MIN_GAP_AFTER_PROBLEM_MS = HOUR;
/** What sync-codex.js wrote and trusted is checked again through the app-server once a day. */
const RECHECK_MS = 24 * HOUR;
/** update-plugins.js's own check interval (CHECK_EVERY_MS there). */
const SELF_UPDATE_EVERY_MS = 6 * HOUR;
/** A heal.lock this old belongs to a run that died. */
const LOCK_STALE_MS = 5 * MINUTE;
/** Each step of the detached run gets this long. */
const STEP_TIMEOUT_MS = { "sync-hook.js": 30000, "sync-codex.js": 60000, "update-plugins.js": 20000 };
/** sync-codex.js actions after which every entry it wrote is trusted (a failed gate self-test is not a trust problem). */
const OK_ACTIONS = ["current", "selftest-failed", "nothing-to-register"];
/** The reasons that need sync-codex.js. */
const SYNC_REASONS = ["no-record", "plugin-newer", "hook-stale", "hook-changed", "hooks-json-changed", "trust-changed", "gates-changed", "last-sync-failed", "recheck"];
const OFF_RE = /^(0|false|no|off)$/i;
const ON_RE = /^(1|true|yes|on)$/i;

const sha = (buf) => crypto.createHash("sha256").update(buf).digest("hex");

/** `[a, b, c]` from "a.b.c" (one to three numbers), or null. */
function parseVersion(v) {
  const m = /^(\d{1,9})(?:\.(\d{1,9}))?(?:\.(\d{1,9}))?$/.exec(String(v || "").trim());
  return m ? [Number(m[1]), Number(m[2] || 0), Number(m[3] || 0)] : null;
}

/** -1, 0 or 1; a version that does not parse is lower than any that does. */
function cmpVersion(a, b) {
  const x = Array.isArray(a) ? a : parseVersion(a);
  const y = Array.isArray(b) ? b : parseVersion(b);
  if (!x || !y) return x ? 1 : y ? -1 : 0;
  for (let i = 0; i < 3; i += 1) if (x[i] !== y[i]) return x[i] > y[i] ? 1 : -1;
  return 0;
}

function readText(file, maxBytes) {
  try {
    if (!maxBytes) return fs.readFileSync(file, "utf8");
    const fd = fs.openSync(file, "r");
    try {
      const buf = Buffer.alloc(maxBytes);
      const n = fs.readSync(fd, buf, 0, maxBytes, 0);
      return buf.subarray(0, n).toString("utf8");
    } finally {
      fs.closeSync(fd);
    }
  } catch (_) {
    return null;
  }
}

function readJson(file) {
  const text = readText(file);
  if (text === null) return null;
  try {
    const v = JSON.parse(text.replace(/^﻿/, ""));
    return v && typeof v === "object" && !Array.isArray(v) ? v : null;
  } catch (_) {
    return null;
  }
}

/** "sha256:<hex>" of a file's bytes, or null when it cannot be read. */
function fileSha(file) {
  try {
    return "sha256:" + sha(fs.readFileSync(file));
  } catch (_) {
    return null;
  }
}

/**
 * The worklog hook's version string ("0.16.2") from the top of the file (it sits in the first 14 KB; the file is
 * about 700 KB), else from the whole file; null when missing, uninstalled or without a version line.
 */
function hookVersionOf(file) {
  let text = readText(file, 256 * 1024);
  if (!text || text.replace(/^﻿/, "").startsWith(UNINSTALLED_MARK)) return null;
  const re = /^const HOOK_VERSION = "(\d{1,6}\.\d{1,6}\.\d{1,6})";$/m;
  let m = re.exec(text);
  if (!m) {
    text = readText(file);
    m = text ? re.exec(text) : null;
  }
  return m ? m[1] : null;
}

/** The installed hook: its version and whether sync-hook.js may replace it (a regular file, not uninstalled). */
function installedHook(file) {
  let regular = false;
  try {
    regular = fs.lstatSync(file).isFile();
  } catch (_) {
    regular = false;
  }
  const version = hookVersionOf(file);
  return { version, replaceable: regular && version !== null };
}

/** A TOML basic or literal string's value (the quotes included in `quoted`). */
function tomlString(quoted) {
  if (quoted[0] === "'") return quoted.slice(1, -1);
  return quoted
    .slice(1, -1)
    .replace(/\\u([0-9a-fA-F]{4})|\\U([0-9a-fA-F]{8})|\\(["\\/bfnrt])/g, (_, u4, u8, c) => {
      if (u4 || u8) return String.fromCodePoint(parseInt(u4 || u8, 16));
      return { '"': '"', "\\": "\\", "/": "/", b: "\b", f: "\f", n: "\n", r: "\r", t: "\t" }[c];
    });
}

/** Is a Codex trust key (`<hooks.json path>:<event>:<group>:<handler>`) one for this hooks.json? */
function keyIsFor(key, hooksJson) {
  const m = /^(.*):[a-z_]+:\d+:\d+$/.exec(key);
  if (!m) return false;
  const norm = (p) => path.resolve(String(p)).replace(/\\/g, "/").toLowerCase();
  const want = [norm(hooksJson)];
  try {
    want.push(norm(fs.realpathSync(hooksJson)));
  } catch (_) {
    // not there yet
  }
  let have = norm(m[1]);
  if (want.includes(have)) return true;
  try {
    have = norm(fs.realpathSync(m[1]));
  } catch (_) {
    return false;
  }
  return want.includes(have);
}

/**
 * A fingerprint of the trust Codex keeps in config.toml for the entries of `hooksJson`: every `hooks.state` table (or
 * inline entry) whose key is for that file, normalized and sorted. Other settings, and trust for other hooks.json
 * files, never change it. "sha256:<hex>" (of nothing, when there is no config.toml or no trust for this file).
 */
function trustSig(configText, hooksJson) {
  const found = [];
  let table = null; // "state" inside [hooks.state], a key inside [hooks.state."<key>"], else null
  const QUOTED = `("(?:[^"\\\\]|\\\\.)*"|'[^']*')`;
  const header = new RegExp(`^\\[\\s*hooks\\s*\\.\\s*state\\s*(?:\\.\\s*${QUOTED}\\s*)?\\]$`);
  const inline = new RegExp(`^${QUOTED}\\s*=\\s*(.*)$`);
  for (const raw of String(configText || "").split(/\r?\n/)) {
    const l = raw.trim();
    if (!l || l.startsWith("#")) continue;
    if (l.startsWith("[")) {
      const m = header.exec(l);
      table = null;
      if (m && !m[1]) table = "state";
      else if (m && keyIsFor(tomlString(m[1]), hooksJson)) {
        table = tomlString(m[1]);
        found.push([table, []]);
      }
      continue;
    }
    if (table === "state") {
      const m = inline.exec(l);
      if (m && keyIsFor(tomlString(m[1]), hooksJson)) found.push([tomlString(m[1]), [m[2].replace(/\s+/g, "")]]);
    } else if (table) {
      found[found.length - 1][1].push(l.replace(/\s+/g, ""));
    }
  }
  const flat = found
    .map(([k, lines]) => k + "\n" + lines.slice().sort().join("\n"))
    .sort()
    .join("\n\n");
  return "sha256:" + sha(flat);
}

/** Where Claude Code keeps its plugins (installed_plugins.json, the cache), the way update-plugins.js reads it. */
function claudeDir(env) {
  if (env.MM_HOOK_HOME) return path.join(env.MM_HOOK_HOME, ".claude");
  return env.CLAUDE_CONFIG_DIR || path.join(HOME, ".claude");
}

/**
 * The newest mm-hooks installed in Claude Code, at any scope: `{ root, version, heals }`, or null. Read from
 * installed_plugins.json; only when it lists none, from the plugin cache. Only a folder with its own plugin.json and
 * scripts/sync-codex.js counts. `heals`: its sync-codex.js registers this file (a release from before it does not).
 */
function newestPlugin(env) {
  const base = path.join(claudeDir(env), "plugins");
  const roots = [];
  const installed = readJson(path.join(base, "installed_plugins.json"));
  const recs = installed && installed.plugins && installed.plugins[PLUGIN_ID];
  for (const r of Array.isArray(recs) ? recs : []) if (r && typeof r.installPath === "string") roots.push(r.installPath);
  if (!roots.length) {
    const cache = path.join(base, "cache", "massmarket", "mm-hooks");
    try {
      for (const d of fs.readdirSync(cache)) roots.push(path.join(cache, d));
    } catch (_) {
      // no cache
    }
  }
  let best = null;
  for (const root of roots) {
    const manifest = readJson(path.join(root, ".claude-plugin", "plugin.json"));
    const version = manifest && parseVersion(manifest.version) ? String(manifest.version) : null;
    if (!version || !fs.existsSync(path.join(root, "scripts", "sync-codex.js"))) continue;
    if (!best || cmpVersion(version, best.version) > 0) best = { root, version };
  }
  if (best) best.heals = HEAL_MARK.test(readText(path.join(best.root, "scripts", "sync-codex.js")) || "");
  return best;
}

/** Everything the fast path decides on. Local reads only. */
function gather(env = process.env) {
  const status = readJson(STATUS_FILE) || {};
  const codex = status.codex && typeof status.codex === "object" ? status.codex : null;
  const plugin = newestPlugin(env);
  const checked = codex && Array.isArray(codex.gates_checked) ? codex.gates_checked : [];
  return {
    codex,
    lastHeal: status.codex_heal && typeof status.codex_heal === "object" ? status.codex_heal : null,
    selfUpdate: status.self_update && typeof status.self_update === "object" ? status.self_update : null,
    selfUpdateOff: OFF_RE.test(String(env.MM_PLUGIN_SELF_UPDATE || "").trim()),
    plugin,
    bundledHook: plugin ? hookVersionOf(path.join(plugin.root, "scripts", "worklog-hook.js")) : null,
    installed: installedHook(WORKLOG_HOOK),
    hooksJsonSha: fileSha(HOOKS_JSON),
    trustSig: trustSig(readText(CONFIG_TOML), HOOKS_JSON),
    gatesPresent: checked.filter((g) => typeof g === "string" && /^[a-z-]+$/.test(g) && fs.existsSync(path.join(HOOK_DIR, `${g}.js`))),
  };
}

const ageOf = (iso, now) => {
  const t = Date.parse(iso || "");
  return Number.isFinite(t) ? now - t : Infinity;
};
const sameSet = (a, b) => {
  const x = (Array.isArray(a) ? a : []).slice().sort();
  const y = (Array.isArray(b) ? b : []).slice().sort();
  return x.length === y.length && x.every((v, i) => v === y[i]);
};

/** Did a heal run end with a problem? (Its next start then waits an hour instead of 10 minutes.) */
function healHadProblem(h) {
  if (!h) return false;
  if (h.error) return true;
  if (h.sync && h.sync !== "not-needed" && !OK_ACTIONS.includes(h.sync)) return true;
  if (h.hook && !["not-needed", "updated", "current"].includes(h.hook)) return true;
  return false;
}

/** Why a heal is due, in a fixed order; [] when nothing is. PURE. */
function dueReasons(f, now = Date.now()) {
  if (!f || !f.plugin || f.plugin.heals !== true) return [];
  const r = [];
  const c = f.codex;
  const inst = f.installed || {};
  if (inst.replaceable && f.bundledHook && cmpVersion(f.bundledHook, inst.version) > 0) r.push("hook-stale");
  if (!c || !c.plugin_version) r.push("no-record");
  else {
    if (cmpVersion(f.plugin.version, c.plugin_version) > 0) r.push("plugin-newer");
    if ((inst.version || null) !== (c.hook_version || null)) r.push("hook-changed");
    if ((f.hooksJsonSha || null) !== (c.hooks_json_sha || null)) r.push("hooks-json-changed");
    if ((f.trustSig || null) !== (c.trust_sig || null)) r.push("trust-changed");
    if (!sameSet(f.gatesPresent, c.gates)) r.push("gates-changed");
    if (!OK_ACTIONS.includes(c.action)) r.push("last-sync-failed");
    if (!(ageOf(c.at, now) < RECHECK_MS)) r.push("recheck");
  }
  if (!f.selfUpdateOff && !(ageOf(f.selfUpdate && f.selfUpdate.last_attempt_at, now) < SELF_UPDATE_EVERY_MS)) r.push("plugin-update-due");
  if (!r.length) return [];
  const gap = healHadProblem(f.lastHeal) ? MIN_GAP_AFTER_PROBLEM_MS : MIN_GAP_MS;
  if (f.lastHeal && ageOf(f.lastHeal.started_at, now) < gap) return [];
  return r;
}

/** Take heal.lock (replacing one left by a run that died). False when another run holds it. */
function takeLock(now = Date.now()) {
  for (let i = 0; i < 2; i += 1) {
    try {
      fs.mkdirSync(GATE_DIR, { recursive: true });
      const fd = fs.openSync(LOCK_FILE, "wx");
      fs.writeSync(fd, JSON.stringify({ pid: process.pid, at: new Date(now).toISOString() }));
      fs.closeSync(fd);
      return true;
    } catch (err) {
      if (!err || err.code !== "EEXIST") return false;
      let age = 0;
      try {
        age = now - fs.statSync(LOCK_FILE).mtimeMs;
      } catch (_) {
        continue;
      }
      if (age < LOCK_STALE_MS) return false;
      try {
        fs.unlinkSync(LOCK_FILE);
      } catch (_) {
        return false;
      }
    }
  }
  return false;
}

function releaseLock() {
  try {
    fs.unlinkSync(LOCK_FILE);
  } catch (_) {
    // gone already
  }
}

/** The SessionStart step: decide from local files, and start the detached run when something is due. */
function fastPath(env = process.env, now = Date.now()) {
  if (OFF_RE.test(String(env.MM_CODEX_HEAL || "").trim())) return { started: false, why: "off" };
  if (ON_RE.test(String(env.MM_GPT_DELEGATED || "").trim())) return { started: false, why: "delegated" };
  if (!fs.existsSync(HOOK_DIR)) return { started: false, why: "not-installed" };
  const facts = gather(env);
  const reasons = dueReasons(facts, now);
  if (!reasons.length) return { started: false, why: "current" };
  if (!takeLock(now)) return { started: false, why: "locked", reasons };
  try {
    const child = childProcess.spawn(process.execPath, [__filename, "--run", facts.plugin.root, reasons.join(",")], {
      cwd: HOME,
      env,
      detached: true,
      stdio: "ignore",
      windowsHide: true,
    });
    child.on("error", releaseLock);
    child.unref();
  } catch (_) {
    releaseLock();
    return { started: false, why: "spawn-failed", reasons };
  }
  return { started: true, reasons };
}

/** The detached run: the steps the reasons call for, from the plugin at `root`, then a record under `codex_heal`. */
function runChild(root, reasonList) {
  const t0 = Date.now();
  const reasons = String(reasonList || "").split(",").filter(Boolean);
  const rec = { started_at: new Date(t0).toISOString(), reasons, plugin_root_version: null, hook: "not-needed", sync: "not-needed", self_update: "not-due" };
  let updateStatus = null;
  try {
    updateStatus = require(path.join(root, "scripts", "plugin-status.js")).updateStatus;
  } catch (_) {
    updateStatus = null;
  }
  const record = (r) => {
    if (!updateStatus) return;
    try {
      updateStatus(HOOK_DIR, (current) => Object.assign({}, current, { codex_heal: r }));
    } catch (_) {
      // the record is a convenience
    }
  };
  const step = (name) => {
    // A heal always runs the full check (MM_CODEX_SYNC_FULL): the reason it was started may be one sync-codex.js's own
    // fast path cannot see.
    const env = name === "sync-codex.js" ? Object.assign({}, process.env, { MM_CODEX_SYNC_FULL: "1" }) : process.env;
    const r = childProcess.spawnSync(process.execPath, [path.join(root, "scripts", name)], {
      cwd: HOME,
      env,
      stdio: ["ignore", "ignore", "ignore"],
      timeout: STEP_TIMEOUT_MS[name],
      windowsHide: true,
    });
    if (r.error) throw new Error(`${name}: ${String(r.error.message || r.error).slice(0, 120)}`);
    if (r.status !== 0) throw new Error(`${name} exited ${r.status === null ? r.signal : r.status}`);
  };
  try {
    const manifest = readJson(path.join(root, ".claude-plugin", "plugin.json"));
    rec.plugin_root_version = manifest && manifest.version ? String(manifest.version) : null;
    if (!HEAL_MARK.test(readText(path.join(root, "scripts", "sync-codex.js")) || "")) throw new Error("this release does not register the self-heal");
    record(Object.assign({}, rec, { running: true }));
    if (reasons.includes("hook-stale")) {
      step("sync-hook.js");
      const s = readJson(STATUS_FILE) || {};
      rec.hook = s.action ? String(s.action) : "unknown";
    }
    if (reasons.some((x) => SYNC_REASONS.includes(x))) {
      step("sync-codex.js");
      const s = readJson(STATUS_FILE) || {};
      rec.sync = s.codex && s.codex.action ? String(s.codex.action) : "unknown";
    }
    if (reasons.includes("plugin-update-due")) {
      step("update-plugins.js");
      rec.self_update = "checked";
    }
  } catch (e) {
    rec.error = String((e && e.message) || e).slice(0, 200);
  } finally {
    rec.at = new Date().toISOString();
    rec.ms = Date.now() - t0;
    record(rec);
    releaseLock();
  }
  return rec;
}

if (require.main === module) {
  process.on("uncaughtException", () => process.exit(0));
  process.on("unhandledRejection", () => process.exit(0));
  const i = process.argv.indexOf("--run");
  if (i !== -1) {
    try {
      runChild(process.argv[i + 1], process.argv[i + 2]);
    } catch (_) {
      releaseLock();
    }
    process.exit(0);
  }
  // Drain Codex's payload first (it closes stdin after writing it), so Codex never meets a closed pipe.
  try {
    if (!process.stdin.isTTY) fs.readFileSync(0);
  } catch (_) {
    // no stdin
  }
  try {
    fastPath();
  } catch (_) {
    // fail open and silent
  }
  process.exit(0);
}

module.exports = {
  MIN_GAP_MS,
  MIN_GAP_AFTER_PROBLEM_MS,
  RECHECK_MS,
  SELF_UPDATE_EVERY_MS,
  cmpVersion,
  dueReasons,
  fastPath,
  fileSha,
  gather,
  hookVersionOf,
  newestPlugin,
  parseVersion,
  trustSig,
};
