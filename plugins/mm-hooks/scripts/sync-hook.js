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
// The status file is a convenience; never fail the session over it. sync-extension.js keeps its own record
// in the same file, under `extension`, update-plugins.js under `self_update`, revision-insights-notice.js under
// `revision_insights_notice`, sync-codex.js under `codex`, sync-gates.js under `team_gates` and codex-heal.js under
// `codex_heal`; this step carries them all over.
updateStatus(HOOK_DIR, (current) => {
  const kept = {};
  for (const key of ["extension", "self_update", "revision_insights_notice", "codex", "team_gates", "codex_heal"]) if (current[key]) kept[key] = current[key];
  return Object.assign({}, result, kept);
});
process.exit(0);
