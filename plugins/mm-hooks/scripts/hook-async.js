// mm-hooks: runs the worklog hook's PostToolUse in the background ("async": true) on a machine already installed.
//
// Why (2026-12-05, the bridge speed pass Rob asked for: "fix the slow parts first and measure whether each fix helps"):
// Claude Code waits for a command hook before a tool call's result goes back to the model, and the worklog hook's
// PostToolUse run (a node start plus one POST to OW) was the slowest hook on every tool call. It answers nothing the
// call needs, so Claude Code can run it in the background. OW's installer (hook 0.16.3, src/lib/ext/hook-setup-source.ts)
// writes new entries that way and sets it on --upgrade; this step sets it on the entries machines already have, so no
// one re-runs the installer.
//
// What it changes, and nothing else: in the user-level ~/.claude/settings.json, on each hooks.PostToolUse hook whose
// command is the installer's own `node "<...>worklog-hook.js"`, the one key `"async": true`. SessionStart and Stop stay
// in the foreground. A folder-scoped install (a project's .claude/settings.json) gets it from the installer's --upgrade.
//
// It never writes:
//   - a settings.json that does not parse as strict JSON (comments, trailing commas): the installer's --upgrade
//     rewrites those, with its own backup;
//   - a settings.json that is a symlink, or not a plain file;
//   - when MM_HOOK_ASYNC is 0, false, no or off;
//   - over an entry that already says "async": false (someone set it on purpose);
//   - when the file changed while it was being read (the app saving at the same moment): the next session tries again.
// Before its first change to a file it copies it to settings.json.bak-mm-hooks-async (once; never over an existing
// backup). The file is written whole, in its own indentation, to a temporary name and renamed into place.
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");

const OFF_RE = /^(0|false|no|off)$/i;
const BACKUP_SUFFIX = ".bak-mm-hooks-async";
// The installer's own test for one of its commands (OUR_COMMAND_RE in OW's src/lib/ext/hook-setup-source.ts).
const OUR_COMMAND_RE = /^(?:"(?:[^"]*[\\/])?node(?:\.exe)?"|'(?:[^']*[\\/])?node(?:\.exe)?'|(?:[^\s"']*[\\/])?node(?:\.exe)?)\s+(?:"((?:[^"]*[\\/])?worklog-hook\.js)"|'((?:[^']*[\\/])?worklog-hook\.js)'|((?:[^\s"']*[\\/])?worklog-hook\.js))\s*$/i;

/** The first hook version whose state save merges with what another run wrote (OW hook 0.16.3). */
const MIN_HOOK_VERSION = [0, 16, 3];

/** True when this hook file's HOOK_VERSION is MIN_HOOK_VERSION or later. */
function hookSupportsAsync(text) {
  const m = /\nconst HOOK_VERSION = "(\d+)\.(\d+)\.(\d+)";/.exec(String(text || ""));
  if (!m) return false;
  for (let i = 0; i < 3; i++) {
    const v = Number(m[i + 1]);
    if (v !== MIN_HOOK_VERSION[i]) return v > MIN_HOOK_VERSION[i];
  }
  return true;
}

function isOurCommand(command) {
  return typeof command === "string" && OUR_COMMAND_RE.test(command.trim());
}

/** The file's indentation, read from its first indented line: two spaces when there is none. */
function indentOf(raw) {
  const m = /\n([ \t]+)\S/.exec(raw);
  return m ? m[1] : "  ";
}

/**
 * Set "async": true on our PostToolUse entries in a parsed settings object, in place. Returns how many it changed
 * and how many it found.
 */
function markAsync(settings) {
  const out = { found: 0, changed: 0 };
  const hooks = settings && typeof settings === "object" && !Array.isArray(settings) ? settings.hooks : null;
  const list = hooks && typeof hooks === "object" && !Array.isArray(hooks) ? hooks.PostToolUse : null;
  if (!Array.isArray(list)) return out;
  for (const entry of list) {
    if (!entry || typeof entry !== "object" || !Array.isArray(entry.hooks)) continue;
    for (const h of entry.hooks) {
      if (!h || typeof h !== "object" || Array.isArray(h)) continue;
      if (h.type !== "command" || !isOurCommand(h.command)) continue;
      out.found += 1;
      // An explicit false is someone's choice: left as it is (MM_HOOK_ASYNC=0 is the other way out).
      if (h.async === undefined) {
        h.async = true;
        out.changed += 1;
      }
    }
  }
  return out;
}

/** Make our PostToolUse entries async in <home>/.claude/settings.json. Never throws; returns what it did. */
function ensureAsyncPostToolUse(env = process.env) {
  try {
    if (OFF_RE.test(String(env.MM_HOOK_ASYNC || "").trim())) return { action: "off" };
    const home = env.MM_HOOK_HOME || os.homedir();
    const file = path.join(home, ".claude", "settings.json");
    let st;
    try {
      st = fs.lstatSync(file);
    } catch (_) {
      return { action: "no-settings" };
    }
    if (st.isSymbolicLink() || !st.isFile()) return { action: "skipped-not-a-file" };
    const raw = fs.readFileSync(file, "utf8");
    let settings;
    try {
      settings = JSON.parse(raw.replace(/^﻿/, ""));
    } catch (_) {
      return { action: "skipped-unparsable" };
    }
    const r = markAsync(settings);
    if (r.found === 0) return { action: "no-entry" };
    if (r.changed === 0) return { action: "current", entries: r.found };
    const backup = file + BACKUP_SUFFIX;
    if (!fs.existsSync(backup)) fs.writeFileSync(backup, raw, { mode: st.mode & 0o777 });
    const eol = raw.includes("\r\n") ? "\r\n" : "\n";
    let body = JSON.stringify(settings, null, indentOf(raw)) + (raw.endsWith("\n") ? "\n" : "");
    if (eol === "\r\n") body = body.replace(/\n/g, "\r\n");
    const tmp = file + ".mm-hooks-" + process.pid;
    try {
      fs.writeFileSync(tmp, body, { mode: st.mode & 0o777 });
      const now = fs.statSync(file);
      if (now.mtimeMs !== st.mtimeMs || now.size !== st.size) {
        fs.unlinkSync(tmp);
        return { action: "skipped-changed" };
      }
      fs.renameSync(tmp, file);
    } catch (err) {
      try {
        fs.unlinkSync(tmp);
      } catch (_) {
        // never written
      }
      throw err;
    }
    return { action: "set", entries: r.found, changed: r.changed };
  } catch (err) {
    return { action: "error", error: String((err && err.message) || err).slice(0, 300) };
  }
}

module.exports = { ensureAsyncPostToolUse, markAsync, isOurCommand, hookSupportsAsync };
