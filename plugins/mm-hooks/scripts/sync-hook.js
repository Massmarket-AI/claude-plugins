#!/usr/bin/env node
// mm-hooks: keeps ~/.claude/mm-hooks/worklog-hook.js the same as the copy this plugin release carries.
//
// Why it exists (Rob, 2026-10-09): every hook change used to mean asking each person to re-run the
// installer. This plugin auto-updates from the Massmarket marketplace, and on each session start it
// replaces the installed hook file when it differs from the one it carries. The person does nothing.
//
// What it never does:
//   - install the hook where it was never installed. The installer is the only path that writes the
//     token, the tracked-folder list and the settings entries; no installed hook, no write here.
//   - touch the token, consent.json or any settings.json, with one exception: once the installed hook is this
//     release's, hook-async.js sets "async": true on the hook's own PostToolUse entry in the user-level
//     settings.json (1.0.45, 2026-12-05; see that file). Nothing else in any settings.json.
//   - replace a symlink (someone pointing the hook at a working copy keeps their link).
//   - put an older hook back (1.0.59, 2026-12-21). A session keeps the plugin release it started with and runs this
//     again when it resumes or compacts, so one left open from before an update replaced the newer hook with its own:
//     mm-hel1 went 0.17.2 -> 0.17.1 that way on 2026-12-21. The two files' HOOK_VERSION decide; a copy with no readable
//     version is replaced as before. Taking a hook release back means a new release with a higher HOOK_VERSION.
//   - undo an uninstall. `setup.js --uninstall` leaves a two-line stub in place of the hook so a
//     leftover registration does nothing; that stub means "not installed" and stays as it is.
//   - print anything. SessionStart output is shown to the model, so this hook stays silent and records
//     what it did in ~/.claude/mm-hooks/plugin-sync.json instead.
"use strict";
const crypto = require("crypto");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { updateStatus } = require("./plugin-status");
const { ensureAsyncPostToolUse, hookSupportsAsync } = require("./hook-async");

const HOOK_DIR = path.join(process.env.MM_HOOK_HOME || os.homedir(), ".claude", "mm-hooks");
const TARGET = path.join(HOOK_DIR, "worklog-hook.js");
const BUNDLED = path.join(__dirname, "worklog-hook.js");
// The first line of the stub the installer's --uninstall writes (UNINSTALLED_HOOK_STUB in OW's
// src/lib/ext/hook-setup-source.ts).
const UNINSTALLED_MARK = "// Massmarket worklog hook: uninstalled.";

function sha(buf) {
  return crypto.createHash("sha256").update(buf).digest("hex");
}

/** The HOOK_VERSION a hook file names, as three numbers; null when it names none. */
function hookVersion(buf) {
  const m = /\nconst HOOK_VERSION = "(\d+)\.(\d+)\.(\d+)";/.exec(buf.toString("utf8"));
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}

/** True when both versions are known and `a` is higher than `b`. */
function newer(a, b) {
  if (!a || !b) return false;
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i];
  return false;
}

function version() {
  try {
    return JSON.parse(fs.readFileSync(path.join(__dirname, "..", ".claude-plugin", "plugin.json"), "utf8")).version || null;
  } catch (_) {
    return null;
  }
}

function sync() {
  const out = { plugin: "mm-hooks", version: version(), at: new Date().toISOString() };
  let st;
  try {
    st = fs.lstatSync(TARGET);
  } catch (_) {
    return Object.assign(out, { action: "not-installed" });
  }
  if (st.isSymbolicLink()) return Object.assign(out, { action: "skipped-symlink" });
  const want = fs.readFileSync(BUNDLED);
  const have = fs.readFileSync(TARGET);
  if (have.toString("utf8").replace(/^\uFEFF/, "").startsWith(UNINSTALLED_MARK)) return Object.assign(out, { action: "uninstalled" });
  out.hook_sha256 = sha(want);
  if (sha(have) === out.hook_sha256) return Object.assign(out, { action: "current" });
  const installed = hookVersion(have);
  if (newer(installed, hookVersion(want))) {
    return Object.assign(out, { action: "kept-newer", hook_sha256: sha(have), installed_hook_version: installed.join(".") });
  }
  const tmp = TARGET + ".new-" + process.pid;
  fs.writeFileSync(tmp, want, { mode: 0o644 });
  try {
    fs.copyFileSync(TARGET, TARGET + ".prev");
  } catch (_) {
    // a missing backup never blocks the update
  }
  fs.renameSync(tmp, TARGET);
  return Object.assign(out, { action: "updated", replaced_sha256: sha(have) });
}

let result;
try {
  result = sync();
  // Only over a hook that is this release's, and 0.16.3 or later: those merge a save with what another run wrote,
  // which a background PostToolUse needs (runs overlap more often). See hook-async.js.
  if ((result.action === "current" || result.action === "updated") && hookSupportsAsync(fs.readFileSync(BUNDLED, "utf8"))) {
    result.async_post_tool_use = ensureAsyncPostToolUse();
  }
} catch (err) {
  result = { plugin: "mm-hooks", version: version(), at: new Date().toISOString(), action: "error", error: String((err && err.message) || err).slice(0, 300) };
}
// The status file is a convenience; never fail the session over it. The other SessionStart steps keep their records in
// the same file, each under its own key (see plugin-status.js), so this one replaces only the keys it writes itself. (A
// list of the others' keys, until 1.0.59, left out `approval_prompts`, so prompt-count.js's once-a-day claim was wiped at
// every session start and it sent its counts each time.)
const OWN_KEYS = ["plugin", "version", "at", "hook_sha256", "action", "replaced_sha256", "async_post_tool_use", "error", "installed_hook_version", "older_session"];
updateStatus(HOOK_DIR, (current) => {
  // The release that wrote the newer hook stays on record: the hook reads `version` from here for its X-MM-Plugin header.
  if (result.action === "kept-newer" && current.version) {
    return Object.assign({}, current, { older_session: { version: result.version, at: result.at } });
  }
  const kept = Object.assign({}, current);
  for (const key of OWN_KEYS) delete kept[key];
  return Object.assign({}, result, kept);
});
process.exit(0);
