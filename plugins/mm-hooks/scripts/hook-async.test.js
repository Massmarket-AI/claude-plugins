// mm-hooks: tests for hook-async.js (the worklog hook's PostToolUse in the background) and its call in sync-hook.js.
//
//   node --test plugins/mm-hooks/scripts/hook-async.test.js
//
// Every home here is a temporary directory (MM_HOOK_HOME). Nothing reads or writes this computer's own ~/.claude.
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const ha = require("./hook-async.js");

const SCRIPTS = __dirname;
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "mm-hook-async-"));

function homeWith(settings, opts = {}) {
  const home = tmp();
  fs.mkdirSync(path.join(home, ".claude", "mm-hooks"), { recursive: true });
  if (settings !== undefined) {
    const text = typeof settings === "string" ? settings : JSON.stringify(settings, null, opts.indent || 2) + "\n";
    fs.writeFileSync(path.join(home, ".claude", "settings.json"), text, { mode: opts.mode || 0o600 });
  }
  return home;
}

const settingsFile = (home) => path.join(home, ".claude", "settings.json");
const read = (home) => JSON.parse(fs.readFileSync(settingsFile(home), "utf8"));
const OURS = (home) => `node "${path.join(home, ".claude", "mm-hooks", "worklog-hook.js")}"`;

function installed(home) {
  return {
    model: "x",
    permissions: { allow: ["Bash(ls:*)"] },
    hooks: {
      Stop: [{ hooks: [{ type: "command", command: OURS(home), timeout: 10 }] }],
      PostToolUse: [
        { matcher: "*", hooks: [{ type: "command", command: OURS(home), timeout: 10 }] },
        { matcher: "Bash", hooks: [{ type: "command", command: 'node "/x/repo-home-guard.js"', timeout: 60 }] },
      ],
      SessionStart: [{ hooks: [{ type: "command", command: OURS(home), timeout: 15 }] }],
    },
  };
}

test("sets async on our PostToolUse entry only, and keeps everything else", () => {
  const home = homeWith({});
  const before = installed(home);
  fs.writeFileSync(settingsFile(home), JSON.stringify(before, null, 2) + "\n", { mode: 0o600 });
  const r = ha.ensureAsyncPostToolUse({ MM_HOOK_HOME: home });
  assert.equal(r.action, "set");
  assert.equal(r.changed, 1);
  const after = read(home);
  const want = JSON.parse(JSON.stringify(before));
  want.hooks.PostToolUse[0].hooks[0].async = true;
  assert.deepEqual(after, want);
  assert.equal(after.hooks.Stop[0].hooks[0].async, undefined);
  assert.equal(after.hooks.SessionStart[0].hooks[0].async, undefined);
  assert.equal(after.hooks.PostToolUse[1].hooks[0].async, undefined);
  // Mode kept, trailing newline kept, two-space indentation kept.
  assert.equal(fs.statSync(settingsFile(home)).mode & 0o777, 0o600);
  const text = fs.readFileSync(settingsFile(home), "utf8");
  assert.ok(text.endsWith("}\n"));
  assert.ok(text.startsWith('{\n  "model"'));
  // The original kept once as a backup.
  assert.deepEqual(JSON.parse(fs.readFileSync(settingsFile(home) + ".bak-mm-hooks-async", "utf8")), before);
  // No temporary file left.
  assert.deepEqual(fs.readdirSync(path.join(home, ".claude")).filter((n) => n.includes(".mm-hooks-")), []);
});

test("a second run changes nothing and never overwrites the backup", () => {
  const home = homeWith({});
  fs.writeFileSync(settingsFile(home), JSON.stringify(installed(home), null, 2) + "\n");
  assert.equal(ha.ensureAsyncPostToolUse({ MM_HOOK_HOME: home }).action, "set");
  const backup = fs.readFileSync(settingsFile(home) + ".bak-mm-hooks-async", "utf8");
  const text = fs.readFileSync(settingsFile(home), "utf8");
  const r = ha.ensureAsyncPostToolUse({ MM_HOOK_HOME: home });
  assert.deepEqual(r, { action: "current", entries: 1 });
  assert.equal(fs.readFileSync(settingsFile(home), "utf8"), text);
  assert.equal(fs.readFileSync(settingsFile(home) + ".bak-mm-hooks-async", "utf8"), backup);
});

test("keeps the file's own indentation: four spaces and tabs", () => {
  for (const indent of ["    ", "\t"]) {
    const home = homeWith({});
    fs.writeFileSync(settingsFile(home), JSON.stringify(installed(home), null, indent));
    assert.equal(ha.ensureAsyncPostToolUse({ MM_HOOK_HOME: home }).action, "set");
    const text = fs.readFileSync(settingsFile(home), "utf8");
    assert.ok(text.startsWith("{\n" + indent + '"model"'), JSON.stringify(text.slice(0, 20)));
    assert.ok(!text.endsWith("\n"), "no trailing newline was added");
    assert.equal(read(home).hooks.PostToolUse[0].hooks[0].async, true);
  }
});

test("leaves a file it cannot read strictly, a symlink, and a machine with no entry of ours", () => {
  const commented = homeWith('{\n  // mine\n  "hooks": {}\n}\n');
  const text = fs.readFileSync(settingsFile(commented), "utf8");
  assert.equal(ha.ensureAsyncPostToolUse({ MM_HOOK_HOME: commented }).action, "skipped-unparsable");
  assert.equal(fs.readFileSync(settingsFile(commented), "utf8"), text);

  const linked = homeWith(undefined);
  const real = path.join(linked, "real-settings.json");
  fs.writeFileSync(real, JSON.stringify(installed(linked)));
  fs.symlinkSync(real, settingsFile(linked));
  assert.equal(ha.ensureAsyncPostToolUse({ MM_HOOK_HOME: linked }).action, "skipped-not-a-file");
  assert.equal(JSON.parse(fs.readFileSync(real, "utf8")).hooks.PostToolUse[0].hooks[0].async, undefined);

  const other = homeWith({ hooks: { PostToolUse: [{ matcher: "*", hooks: [{ type: "command", command: "node /x/other.js" }] }] } });
  assert.equal(ha.ensureAsyncPostToolUse({ MM_HOOK_HOME: other }).action, "no-entry");

  assert.equal(ha.ensureAsyncPostToolUse({ MM_HOOK_HOME: homeWith(undefined) }).action, "no-settings");
});

test("keeps CRLF line endings, and leaves an explicit async:false alone", () => {
  const home = homeWith({});
  const st = installed(home);
  fs.writeFileSync(settingsFile(home), (JSON.stringify(st, null, 2) + "\n").replace(/\n/g, "\r\n"));
  assert.equal(ha.ensureAsyncPostToolUse({ MM_HOOK_HOME: home }).action, "set");
  const text = fs.readFileSync(settingsFile(home), "utf8");
  assert.equal(text.split("\r\n").length, text.split("\n").length);
  assert.ok(text.endsWith("}\r\n"));
  assert.equal(read(home).hooks.PostToolUse[0].hooks[0].async, true);

  const off = homeWith({});
  const s2 = installed(off);
  s2.hooks.PostToolUse[0].hooks[0].async = false;
  fs.writeFileSync(settingsFile(off), JSON.stringify(s2, null, 2) + "\n");
  assert.deepEqual(ha.ensureAsyncPostToolUse({ MM_HOOK_HOME: off }), { action: "current", entries: 1 });
  assert.equal(read(off).hooks.PostToolUse[0].hooks[0].async, false);
});

test("MM_HOOK_ASYNC=0 turns it off", () => {
  const home = homeWith({});
  fs.writeFileSync(settingsFile(home), JSON.stringify(installed(home)));
  assert.equal(ha.ensureAsyncPostToolUse({ MM_HOOK_HOME: home, MM_HOOK_ASYNC: "0" }).action, "off");
  assert.equal(read(home).hooks.PostToolUse[0].hooks[0].async, undefined);
});

test("our command is the installer's own shape, with or without quotes; nothing else is", () => {
  assert.ok(ha.isOurCommand('node "/Users/a/.claude/mm-hooks/worklog-hook.js"'));
  assert.ok(ha.isOurCommand("node C:\\Users\\a\\.claude\\mm-hooks\\worklog-hook.js"));
  assert.ok(ha.isOurCommand('"C:\\Program Files\\nodejs\\node.exe" "C:\\Users\\a\\.claude\\mm-hooks\\worklog-hook.js"'));
  assert.ok(!ha.isOurCommand('node "/Users/a/.claude/mm-hooks/worklog-hook.js" --task x'));
  assert.ok(!ha.isOurCommand('node "/Users/a/.claude/mm-hooks/send-gate.js"'));
  assert.ok(!ha.isOurCommand("bash -c 'node worklog-hook.js; rm -rf /'"));
});

test("hookSupportsAsync reads the hook's version: 0.16.3 and later", () => {
  const v = (s) => `#!/usr/bin/env node\nconst HOOK_VERSION = "${s}";\n`;
  assert.equal(ha.hookSupportsAsync(v("0.16.2")), false);
  assert.equal(ha.hookSupportsAsync(v("0.16.3")), true);
  assert.equal(ha.hookSupportsAsync(v("0.17.0")), true);
  assert.equal(ha.hookSupportsAsync(v("1.0.0")), true);
  assert.equal(ha.hookSupportsAsync(v("0.9.12")), false);
  assert.equal(ha.hookSupportsAsync("no version here"), false);
});

/** A copy of the plugin's scripts whose bundled hook says `version`, for sync-hook.js to run from. */
function pluginWithHook(version) {
  const root = tmp();
  const scripts = path.join(root, "scripts");
  fs.mkdirSync(scripts);
  fs.mkdirSync(path.join(root, ".claude-plugin"));
  fs.writeFileSync(path.join(root, ".claude-plugin", "plugin.json"), JSON.stringify({ name: "mm-hooks", version: "9.9.9" }));
  for (const f of ["sync-hook.js", "hook-async.js", "plugin-status.js"]) fs.copyFileSync(path.join(SCRIPTS, f), path.join(scripts, f));
  fs.writeFileSync(path.join(scripts, "worklog-hook.js"), `#!/usr/bin/env node\nconst HOOK_VERSION = "${version}";\n`);
  return scripts;
}

function runSync(scripts, home) {
  return spawnSync(process.execPath, [path.join(scripts, "sync-hook.js")], {
    env: Object.assign({}, process.env, { MM_HOOK_HOME: home }),
    encoding: "utf8",
  });
}

test("sync-hook.js sets it after a sync, only when the bundled hook is 0.16.3 or later", () => {
  for (const [version, want] of [["0.16.3", true], ["0.16.2", false]]) {
    const home = homeWith({});
    fs.writeFileSync(settingsFile(home), JSON.stringify(installed(home), null, 2) + "\n");
    // An installed hook to replace (sync-hook never installs one where none is).
    fs.writeFileSync(path.join(home, ".claude", "mm-hooks", "worklog-hook.js"), "// an older hook\n");
    const r = runSync(pluginWithHook(version), home);
    assert.equal(r.status, 0);
    assert.equal(r.stdout, "");
    const status = JSON.parse(fs.readFileSync(path.join(home, ".claude", "mm-hooks", "plugin-sync.json"), "utf8"));
    assert.equal(status.action, "updated");
    if (want) {
      assert.equal(status.async_post_tool_use.action, "set", version);
      assert.equal(read(home).hooks.PostToolUse[0].hooks[0].async, true);
      // The next session start finds it current.
      assert.equal(runSync(pluginWithHook(version), home).status, 0);
      const again = JSON.parse(fs.readFileSync(path.join(home, ".claude", "mm-hooks", "plugin-sync.json"), "utf8"));
      assert.equal(again.action, "current");
      assert.deepEqual(again.async_post_tool_use, { action: "current", entries: 1 });
    } else {
      assert.equal(status.async_post_tool_use, undefined, version);
      assert.equal(read(home).hooks.PostToolUse[0].hooks[0].async, undefined);
    }
  }
});

test("sync-hook.js leaves settings.json alone where the hook is not installed", () => {
  const home = homeWith({});
  fs.writeFileSync(settingsFile(home), JSON.stringify(installed(home), null, 2) + "\n");
  const text = fs.readFileSync(settingsFile(home), "utf8");
  const r = runSync(pluginWithHook("0.16.3"), home);
  assert.equal(r.status, 0);
  assert.equal(fs.readFileSync(settingsFile(home), "utf8"), text);
});

const hookFile = (home) => path.join(home, ".claude", "mm-hooks", "worklog-hook.js");
const statusOf = (home) => JSON.parse(fs.readFileSync(path.join(home, ".claude", "mm-hooks", "plugin-sync.json"), "utf8"));

test("sync-hook.js never puts an older hook back: a session from before an update leaves the newer one", () => {
  const home = homeWith({});
  fs.writeFileSync(settingsFile(home), JSON.stringify(installed(home), null, 2) + "\n");
  fs.writeFileSync(hookFile(home), '#!/usr/bin/env node\nconst HOOK_VERSION = "0.17.1";\n');
  assert.equal(runSync(pluginWithHook("0.17.10"), home).status, 0);
  const before = fs.readFileSync(hookFile(home), "utf8");
  const wrote = statusOf(home);
  assert.equal(wrote.action, "updated");
  // The older session starts, resumes or compacts: numbers are compared, not text (0.17.9 < 0.17.10).
  const r = runSync(pluginWithHook("0.17.9"), home);
  assert.equal(r.status, 0);
  assert.equal(r.stdout, "");
  assert.equal(fs.readFileSync(hookFile(home), "utf8"), before);
  const after = statusOf(home);
  assert.equal(after.action, "updated", "the record of the release that wrote the hook stays");
  assert.equal(after.hook_sha256, wrote.hook_sha256);
  assert.equal(after.older_session.version, "9.9.9");
  assert.equal(fs.readdirSync(path.dirname(hookFile(home))).filter((f) => f.includes(".new-")).length, 0);
  // The next current session clears the note; a newer release still updates.
  assert.equal(runSync(pluginWithHook("0.17.10"), home).status, 0);
  assert.equal(statusOf(home).action, "current");
  assert.equal(statusOf(home).older_session, undefined);
  assert.equal(runSync(pluginWithHook("0.18.0"), home).status, 0);
  assert.match(fs.readFileSync(hookFile(home), "utf8"), /0\.18\.0/);
});

test("sync-hook.js with no earlier record still says what it found when it keeps a newer hook", () => {
  const home = homeWith({});
  fs.writeFileSync(hookFile(home), '#!/usr/bin/env node\nconst HOOK_VERSION = "0.18.0";\n');
  assert.equal(runSync(pluginWithHook("0.17.3"), home).status, 0);
  assert.match(fs.readFileSync(hookFile(home), "utf8"), /0\.18\.0/);
  const s = statusOf(home);
  assert.equal(s.action, "kept-newer");
  assert.equal(s.installed_hook_version, "0.18.0");
  assert.equal(s.async_post_tool_use, undefined);
});

test("sync-hook.js keeps every other step's record, one it has never heard of included", () => {
  const home = homeWith({});
  fs.writeFileSync(hookFile(home), "// an older hook\n");
  const others = { extension: { a: 1 }, self_update: { b: 2 }, approval_prompts: { at: "2026-12-21T00:00:00.000Z" }, a_later_step: { c: 3 } };
  fs.writeFileSync(path.join(home, ".claude", "mm-hooks", "plugin-sync.json"), JSON.stringify(Object.assign({ plugin: "mm-hooks", version: "1.0.1", error: "old", replaced_sha256: "x" }, others)));
  assert.equal(runSync(pluginWithHook("0.17.3"), home).status, 0);
  const s = statusOf(home);
  for (const k of Object.keys(others)) assert.deepEqual(s[k], others[k], k);
  assert.equal(s.version, "9.9.9");
  assert.equal(s.error, undefined, "its own old fields do not linger");
  assert.equal(runSync(pluginWithHook("0.17.3"), home).status, 0);
  assert.equal(statusOf(home).replaced_sha256, undefined);
});
