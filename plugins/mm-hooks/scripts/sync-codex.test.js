// mm-hooks: tests for sync-codex.js and codex-gate.js.
//
//   node --test plugins/mm-hooks/scripts/sync-codex.test.js
//
// Every home, Codex folder, gate and Codex CLI here is fabricated in a temporary directory: MM_HOOK_HOME points the
// scripts at it, CODEX_HOME at its .codex, and MM_CODEX_BIN at a fake `codex app-server` (codex-fake.test-helper.js)
// that answers hooks/list and config/batchWrite the way Codex 0.155.1 does (keys `<hooks.json>:<event>:<group>:
// <handler>`, trust by hash in config.toml).
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const sc = require("./sync-codex.js");
const gate = require("./codex-gate.js");

const SCRIPTS = __dirname;
const { ASK_GATE, BROKEN_GATE, DENY_GATE, listTrust, machine, tmp, trustAll } = require("./codex-fake.test-helper.js");

function runSync(m, extra = {}) {
  const env = Object.assign({}, process.env, { MM_HOOK_HOME: m.home, CODEX_HOME: m.codexHome, MM_CODEX_BIN: m.fake, HOME: m.home }, extra);
  if (!("MM_CODEX_SYNC_FULL" in extra)) delete env.MM_CODEX_SYNC_FULL;
  const r = spawnSync(process.execPath, [path.join(SCRIPTS, "sync-codex.js")], {
    encoding: "utf8",
    env,
    timeout: 30000,
  });
  const status = JSON.parse(fs.readFileSync(path.join(m.hookDir, "plugin-sync.json"), "utf8"));
  return { r, codex: status.codex, status };
}

const hooksOf = (m) => JSON.parse(fs.readFileSync(path.join(m.codexHome, "hooks.json"), "utf8")).hooks;
const commands = (hooks, event) => (hooks[event] || []).flatMap((g) => g.hooks.map((h) => h.command));

test("isOurs knows our commands, on any platform, and nothing else", () => {
  assert.equal(sc.isOurs('node "/Users/a/.claude/mm-hooks/worklog-hook.js" --codex'), true);
  assert.equal(sc.isOurs('node "C:\\Users\\a\\.claude\\mm-hooks\\worklog-hook.js" --codex'), true);
  assert.equal(sc.isOurs('node "/Users/a/.claude/mm-hooks/codex/codex-gate.js" send-gate'), true);
  assert.equal(sc.isOurs('node "C:\\Users\\a\\.claude\\mm-hooks\\codex\\codex-gate.js" metered-key-gate'), true);
  assert.equal(sc.isOurs('node "/Users/a/.claude/mm-hooks/worklog-hook.js"'), false, "the Claude registration is not ours to touch");
  assert.equal(sc.isOurs('node "/Users/a/.claude/mm-hooks/codex/codex-heal.js"'), true);
  assert.equal(sc.isOurs('node "C:\\Users\\a\\.claude\\mm-hooks\\codex\\codex-heal.js"'), true);
  assert.equal(sc.isOurs('node "/Users/a/tools/codex/codex-heal.js"'), false);
  assert.equal(sc.isOurs("node /tmp/probe-hook.js PreToolUse"), false);
  assert.equal(sc.isOurs('node "/Users/a/tools/worklog-hook.js" --codex'), false);
});

test("installedHookVersion reads the version line, and an uninstalled stub or a missing file is none", () => {
  const d = tmp("mm-hookver-");
  const f = path.join(d, "worklog-hook.js");
  fs.writeFileSync(f, '#!/usr/bin/env node\n/** x */\nconst HOOK_VERSION = "0.14.0";\n');
  assert.deepEqual(sc.installedHookVersion(f), [0, 14, 0]);
  fs.writeFileSync(f, "// Massmarket worklog hook: uninstalled.\nprocess.exit(0);\n");
  assert.equal(sc.installedHookVersion(f), null);
  assert.equal(sc.installedHookVersion(path.join(d, "none.js")), null);
});

test("mergeHooks keeps every entry that is not ours, replaces ours, puts ours first, and is stable", () => {
  const mine = { matcher: "*", hooks: [{ type: "command", command: "node /x/my-own-hook.js", timeout: 5 }] };
  const oldOurs = { hooks: [{ type: "command", command: 'node "/h/.claude/mm-hooks/worklog-hook.js" --codex', timeout: 99 }] };
  const current = { description: "mine", hooks: { PostToolUse: [mine, oldOurs], Stop: [oldOurs] } };
  const entries = sc.desiredEntries({ worklog: true, gates: ["send-gate"] });
  const merged = sc.mergeHooks(current, entries);
  assert.equal(merged.description, "mine");
  assert.deepEqual(merged.hooks.PostToolUse[merged.hooks.PostToolUse.length - 1], mine);
  assert.ok(merged.hooks.PostToolUse[0].hooks[0].command.endsWith("--codex"));
  assert.equal(merged.hooks.Stop.length, 1);
  assert.equal(merged.hooks.Stop[0].hooks[0].timeout, 10);
  assert.deepEqual(sc.mergeHooks(merged, entries), merged, "a second merge changes nothing");
  const none = sc.mergeHooks(merged, []);
  assert.deepEqual(none.hooks, { PostToolUse: [mine] }, "with nothing to register only the person's own entries are left");
});

test("desiredEntries: the worklog hook on three events, each present gate on its own events", () => {
  const e = sc.desiredEntries({ worklog: true, gates: ["send-gate", "secret-read-gate", "repo-home-guard", "metered-key-gate"] });
  const by = (ev) => e.filter((x) => x.event === ev).map((x) => x.command.split(" ").pop());
  assert.deepEqual(by("SessionStart"), ["--codex"]);
  assert.deepEqual(by("Stop"), ["--codex"]);
  assert.deepEqual(by("PreToolUse"), ["send-gate", "secret-read-gate", "repo-home-guard"]);
  assert.deepEqual(by("PostToolUse"), ["--codex", "repo-home-guard"]);
  assert.deepEqual(by("UserPromptSubmit"), ["metered-key-gate"]);
  assert.ok(e.filter((x) => x.event === "PreToolUse").every((x) => x.matcher === "*"));
  assert.equal(sc.desiredEntries({ worklog: false, gates: [] }).length, 0);
});

test("desiredEntries: the worklog hook on PreToolUse only with skillCheck (hook 0.16.0+)", () => {
  const pre = (o) => sc.desiredEntries(o).filter((x) => x.event === "PreToolUse").map((x) => x.command.split(" ").pop());
  assert.deepEqual(pre({ worklog: true, gates: [] }), []);
  assert.deepEqual(pre({ worklog: true, gates: [], skillCheck: true }), ["--codex"]);
  assert.deepEqual(pre({ worklog: false, gates: [], skillCheck: true }), [], "no worklog hook, no skill check");
  assert.deepEqual(sc.MIN_CODEX_SKILL_CHECK_HOOK, [0, 16, 0]);
});

test("desiredEntries: the rob-ask gate on PreToolUse (every tool) and Stop, run with --codex", () => {
  const e = sc.desiredEntries({ worklog: false, gates: [], robGate: true });
  assert.deepEqual(e.map((x) => [x.event, x.matcher]), [["PreToolUse", "*"], ["Stop", null]]);
  assert.ok(e.every((x) => /[\\/]codex[\\/]rob-ask-gate\.js" --codex$/.test(x.command)));
  assert.ok(e.every((x) => sc.isOurs(x.command)));
  assert.equal(sc.isOurs('node "/x/rob-ask-gate.js" --codex'), false, "only the copy in ~/.claude/mm-hooks/codex/ is ours");
});

test("sync: registers the hook and the gates, trusts exactly ours, and the self-test proves both gates stop", () => {
  const m = machine({ hooksJson: { hooks: { PreToolUse: [{ matcher: "*", hooks: [{ type: "command", command: "node /x/mine.js", timeout: 5 }] }] } } });
  const { r, codex } = runSync(m);
  assert.equal(r.status, 0);
  assert.equal(r.stdout, "", "a SessionStart step prints nothing");
  assert.equal(codex.action, "current", JSON.stringify(codex));
  assert.equal(codex.worklog, "registered");
  assert.deepEqual(codex.gates, ["send-gate", "secret-read-gate"]);
  assert.deepEqual(codex.selftest, { "send-gate": "pass", "secret-read-gate": "pass", "rob-ask-gate": "pass" });
  assert.equal(codex.rob_gate, "updated");
  assert.equal(codex.trust.ok, true);
  assert.equal(codex.trust.ours, 8);
  const hooks = hooksOf(m);
  assert.deepEqual(commands(hooks, "PreToolUse").slice(-1), ["node /x/mine.js"]);
  assert.ok(fs.existsSync(path.join(m.hookDir, "codex", "codex-gate.js")));
  assert.equal(
    fs.readFileSync(path.join(m.hookDir, "codex", "rob-ask-gate.js"), "utf8"),
    fs.readFileSync(path.join(SCRIPTS, "rob-ask-gate.js"), "utf8"),
    "the rob-ask gate is copied byte for byte",
  );
  const robCmd = `node "${path.join(m.hookDir, "codex", "rob-ask-gate.js")}" --codex`;
  assert.ok(commands(hooks, "PreToolUse").includes(robCmd));
  assert.ok(commands(hooks, "Stop").includes(robCmd));
  const writes = fs.readFileSync(path.join(m.codexHome, "fake-writes.log"), "utf8").trim().split("\n").map((l) => JSON.parse(l));
  const trustedKeys = Object.keys(writes[0].edits[0].value);
  assert.equal(trustedKeys.length, 8);
  assert.ok(trustedKeys.every((k) => !k.includes(":pre_tool_use:3:")), "the person's own hook is never trusted by us");
  // A full check again (forced; a plain second start skips it): nothing to write, nothing to trust.
  const again = runSync(m, { MM_CODEX_SYNC_FULL: "1" }).codex;
  assert.equal(again.hooks_json, "current");
  assert.equal(again.trust.wrote, 0);
});

test("sync: an older worklog hook is not registered in Codex, the gates still are", () => {
  const m = machine({ hookVersion: "0.13.2" });
  const { codex } = runSync(m);
  assert.match(codex.worklog, /older than 0\.14\.0/);
  const hooks = hooksOf(m);
  assert.deepEqual(commands(hooks, "SessionStart"), [`node "${path.join(m.hookDir, "codex", "codex-heal.js")}"`], "only the self-heal");
  assert.equal(commands(hooks, "PreToolUse").length, 3, "the two gates and the rob-ask gate");
});

test("sync: a 0.16.0 hook is also registered on PreToolUse for the skill check; 0.14.0 is not", () => {
  const old = machine({ hookVersion: "0.14.0" });
  const r1 = runSync(old).codex;
  assert.equal(r1.skill_check, "hook older than 0.16.0");
  const hookCmd = (m) => `node "${path.join(m.hookDir, "worklog-hook.js")}" --codex`;
  assert.ok(!commands(hooksOf(old), "PreToolUse").includes(hookCmd(old)));
  const m = machine({ hookVersion: "0.16.0" });
  const r2 = runSync(m).codex;
  assert.equal(r2.skill_check, "registered");
  assert.equal(r2.action, "current", JSON.stringify(r2));
  assert.ok(commands(hooksOf(m), "PreToolUse").includes(hookCmd(m)));
  assert.equal(r2.trust.ours, 9);
});

test("sync: a gate that lets the known-bad command through fails the self-test", () => {
  const m = machine({ gates: { "send-gate": BROKEN_GATE } });
  const { codex } = runSync(m);
  assert.equal(codex.action, "selftest-failed");
  assert.equal(codex.selftest["send-gate"], "FAIL(none)");
});

test("sync: a hooks.json it cannot read is left exactly as it is", () => {
  const m = machine({ hooksJson: "{ not json" });
  const { codex } = runSync(m);
  assert.equal(codex.action, "hooks-json-unreadable");
  assert.equal(fs.readFileSync(path.join(m.codexHome, "hooks.json"), "utf8"), "{ not json");
});

test("sync: no Codex on this computer means nothing is written there", () => {
  const m = machine({ codex: false });
  const { codex } = runSync(m);
  assert.equal(codex.action, "no-codex");
  assert.equal(fs.existsSync(m.codexHome), false);
});

const heal = require("./codex-heal.js");
const healCmd = (m) => `node "${path.join(m.hookDir, "codex", "codex-heal.js")}"`;

test("desiredEntries: the self-heal comes first of all, on SessionStart, with its frozen timeout and no matcher", () => {
  const e = sc.desiredEntries({ worklog: true, gates: ["send-gate"], robGate: true, skillCheck: true, heal: true });
  assert.deepEqual(e[0].event, "SessionStart");
  assert.equal(e[0].matcher, null);
  assert.equal(e[0].timeout, 10);
  assert.match(e[0].command, /^node "[^"]+[\\/]\.claude[\\/]mm-hooks[\\/]codex[\\/]codex-heal\.js"$/, "no arguments: the command is part of the trust hash");
  assert.deepEqual(sc.HEAL_ENTRY, { event: "SessionStart", matcher: null, timeout: 10 }, "⛔ frozen: changing it un-trusts it on every computer");
  assert.ok(Object.isFrozen(sc.HEAL_ENTRY));
  const merged = sc.mergeHooks({ hooks: { SessionStart: [{ hooks: [{ type: "command", command: "node /x/mine.js", timeout: 5 }] }] } }, e);
  assert.equal(merged.hooks.SessionStart[0].hooks[0].command, e[0].command, "first on SessionStart: key session_start:0:0");
  assert.equal(merged.hooks.SessionStart[0].matcher, undefined);
  assert.equal(merged.hooks.SessionStart.at(-1).hooks[0].command, "node /x/mine.js");
  assert.equal(sc.desiredEntries({ worklog: true, gates: [] }).some((x) => /codex-heal/.test(x.command)), false, "only with heal");
});

test("sync: the self-heal is registered first and trusted, copied byte for byte, and what it compares is recorded", () => {
  const m = machine({ hookVersion: "0.16.0" });
  const { codex } = runSync(m);
  assert.equal(codex.action, "current", JSON.stringify(codex));
  assert.equal(codex.heal, "updated");
  assert.equal(fs.readFileSync(path.join(m.hookDir, "codex", "codex-heal.js"), "utf8"), fs.readFileSync(path.join(SCRIPTS, "codex-heal.js"), "utf8"));
  const hooks = hooksOf(m);
  assert.deepEqual(hooks.SessionStart[0], { hooks: [{ type: "command", command: healCmd(m), timeout: 10 }] });
  const listed = listTrust(m);
  const h = listed.find((x) => x.command === healCmd(m));
  assert.ok(h.key.endsWith(":session_start:0:0"));
  assert.equal(h.trustStatus, "trusted");
  assert.ok(listed.every((x) => x.trustStatus === "trusted"));
  // The stamp codex-heal.js compares at each Codex session start.
  assert.equal(codex.plugin_version, JSON.parse(fs.readFileSync(path.join(SCRIPTS, "..", ".claude-plugin", "plugin.json"), "utf8")).version);
  assert.equal(codex.hook_version, "0.16.0");
  assert.deepEqual(codex.gates_checked, ["send-gate", "secret-read-gate", "repo-home-guard", "metered-key-gate"]);
  assert.equal(codex.hooks_json_sha, heal.fileSha(path.join(m.codexHome, "hooks.json")));
  assert.match(codex.trust_sig, /^sha256:[0-9a-f]{64}$/);
  assert.notEqual(codex.trust_sig, heal.trustSig("", path.join(m.codexHome, "hooks.json")), "the trust it wrote is in the fingerprint");
  const again = runSync(m, { MM_CODEX_SYNC_FULL: "1" }).codex;
  assert.equal(again.heal, "current");
  assert.equal(again.trust_sig, codex.trust_sig);
  assert.equal(again.hooks_json_sha, codex.hooks_json_sha);
});

// ---- The fast path (mm-hooks 1.0.46): a session start skips the app-server and the self-test when nothing changed.

/** A machine whose fake codex and send gate each note every start in a log, so a test can see what a run started. */
function loggedMachine(opts = {}) {
  const m = machine(Object.assign({ hookVersion: "0.16.0" }, opts));
  m.codexStarts = path.join(m.home, "codex-starts.log");
  m.gateRuns = path.join(m.home, "gate-runs.log");
  const fake = fs.readFileSync(m.fake, "utf8").split("\n");
  fake.splice(1, 0, `require("fs").appendFileSync(${JSON.stringify(m.codexStarts)}, "start\\n");`);
  fs.writeFileSync(m.fake, fake.join("\n"), { mode: 0o755 });
  fs.writeFileSync(path.join(m.hookDir, "send-gate.js"), `require("fs").appendFileSync(${JSON.stringify(m.gateRuns)}, "run\\n");\n` + ASK_GATE);
  return m;
}
const DENY_ALL_GATE = `let s="";process.stdin.on("data",c=>s+=c).on("end",()=>{process.stdout.write(JSON.stringify({hookSpecificOutput:{hookEventName:"PreToolUse",permissionDecision:"deny",permissionDecisionReason:"Blocked."}}));process.exit(0)})`;
const lines = (file) => (fs.existsSync(file) ? fs.readFileSync(file, "utf8").trim().split("\n").filter(Boolean).length : 0);

test("fast path: a second start with nothing changed starts no app-server and no gate, and notes only when it skipped", () => {
  const m = loggedMachine();
  const first = runSync(m).codex;
  assert.equal(first.action, "current", JSON.stringify(first));
  assert.match(first.check_sig, /^sha256:[0-9a-f]{64}$/);
  const starts = lines(m.codexStarts);
  const gateRuns = lines(m.gateRuns);
  assert.ok(starts >= 1 && gateRuns >= 1, "the first start ran the full check");
  const { r, codex } = runSync(m);
  assert.equal(r.status, 0);
  assert.equal(r.stdout, "", "a SessionStart step prints nothing");
  assert.equal(lines(m.codexStarts), starts, "no app-server on a skip");
  assert.equal(lines(m.gateRuns), gateRuns, "no self-test on a skip");
  assert.match(codex.skipped_at, /^\d{4}-\d\d-\d\dT/);
  const { skipped_at: _, ...rest } = codex;
  assert.deepEqual(rest, first, "a skip changes nothing but skipped_at: codex-heal.js still sees the last full check");
});

test("fast path: each change it watches runs the full check again", () => {
  const cases = [
    ["a gate copy changed", (m) => fs.appendFileSync(path.join(m.hookDir, "secret-read-gate.js"), "\n// changed\n")],
    ["a gate copy appeared", (m) => fs.writeFileSync(path.join(m.hookDir, "repo-home-guard.js"), DENY_ALL_GATE)],
    ["the hook changed version", (m) => fs.writeFileSync(path.join(m.hookDir, "worklog-hook.js"), `#!/usr/bin/env node\nconst HOOK_VERSION = "0.16.4";\n`)],
    ["Codex's trust was removed", (m) => fs.writeFileSync(path.join(m.codexHome, "config.toml"), "")],
    ["hooks.json lost our entries", (m) => fs.writeFileSync(path.join(m.codexHome, "hooks.json"), "{}")],
    ["an installed wrapper was edited", (m) => fs.appendFileSync(path.join(m.hookDir, "codex", "codex-gate.js"), "\n// edited\n")],
    ["the codex CLI changed", (m) => fs.appendFileSync(m.fake, "\n// upgraded\n")],
    ["the last full check is a day old", (m) => {
      const file = path.join(m.hookDir, "plugin-sync.json");
      const st = JSON.parse(fs.readFileSync(file, "utf8"));
      st.codex.at = new Date(Date.now() - sc.RECHECK_MS - 60000).toISOString();
      fs.writeFileSync(file, JSON.stringify(st));
    }],
  ];
  for (const [name, change] of cases) {
    const m = loggedMachine();
    runSync(m);
    const starts = lines(m.codexStarts);
    const gateRuns = lines(m.gateRuns);
    change(m);
    const { codex } = runSync(m);
    assert.ok(lines(m.codexStarts) > starts, `${name}: the app-server ran`);
    assert.ok(lines(m.gateRuns) > gateRuns, `${name}: the self-test ran`);
    assert.equal(codex.skipped_at, undefined, `${name}: a full record`);
    assert.equal(codex.action, "current", `${name}: ${JSON.stringify(codex)}`);
    assert.ok(listTrust(m).every((h) => h.trustStatus === "trusted"), `${name}: every entry trusted again`);
  }
});

test("fast path: MM_CODEX_SYNC_FULL=1 forces the full check, and a failed self-test is never skipped", () => {
  const m = loggedMachine();
  runSync(m);
  const starts = lines(m.codexStarts);
  runSync(m, { MM_CODEX_SYNC_FULL: "1" });
  assert.ok(lines(m.codexStarts) > starts);
  const b = machine({ hookVersion: "0.16.0", gates: { "send-gate": BROKEN_GATE } });
  assert.equal(runSync(b).codex.action, "selftest-failed");
  const again = runSync(b).codex;
  assert.equal(again.action, "selftest-failed");
  assert.equal(again.skipped_at, undefined);
});

test("canSkip: only a current full record with the same fingerprint, under a day old, on a run that wrote nothing", () => {
  const now = Date.parse("2026-12-07T18:00:00Z");
  const H1 = "sha256:" + "1".repeat(64);
  const H2 = "sha256:" + "2".repeat(64);
  const last = { action: "current", check_sig: "sha256:a", at: "2026-12-07T10:00:00Z", trust: { ours: 2, hashes: [H1, H2] } };
  const run = { entries: 2, hooks_json: "current", wrapper: "current", rob_gate: "current", heal: "current" };
  const cfg = `[hooks.state."/h/hooks.json:session_start:0:0"]\ntrusted_hash = "${H1}"\n\n[hooks.state."/h/hooks.json:stop:0:0"]\ntrusted_hash = "${H2}"\n`;
  const skip = (l, r, sig, env = {}, text = cfg) => sc.canSkip(l, r, sig, now, env, text);
  assert.equal(skip(last, run, "sha256:a"), true);
  assert.equal(skip(last, run, "sha256:a", {}, cfg.replace(H2, "sha256:" + "9".repeat(64))), false, "a trust hash no longer in config.toml");
  assert.equal(skip(last, run, "sha256:a", {}, ""), false, "no trust in config.toml at all");
  assert.equal(skip(Object.assign({}, last, { trust: { ours: 2 } }), run, "sha256:a"), false, "a record with no hashes");
  assert.equal(skip(Object.assign({}, last, { trust: { ours: 3, hashes: [H1, H2] } }), run, "sha256:a"), false, "fewer hashes than entries");
  assert.equal(skip(Object.assign({}, last, { trust: { ours: 0, hashes: [] } }), Object.assign({}, run, { entries: 0 }), "sha256:a", {}, ""), true, "nothing to register");
  const canSkip = (l, r, sig, n, env) => sc.canSkip(l, r, sig, n, env, cfg);
  assert.equal(canSkip(last, run, "sha256:b", now, {}), false, "a changed fingerprint");
  assert.equal(canSkip(null, run, "sha256:a", now, {}), false, "no record");
  assert.equal(canSkip(Object.assign({}, last, { action: "trust-failed" }), run, "sha256:a", now, {}), false);
  assert.equal(canSkip(Object.assign({}, last, { check_sig: undefined }), run, undefined, now, {}), false, "a record from before 1.0.46");
  assert.equal(canSkip(Object.assign({}, last, { at: "2026-12-06T17:59:00Z" }), run, "sha256:a", now, {}), false, "a day old");
  assert.equal(canSkip(Object.assign({}, last, { at: "2026-12-07T19:00:00Z" }), run, "sha256:a", now, {}), false, "dated ahead of the clock");
  assert.equal(canSkip(Object.assign({}, last, { at: "garbage" }), run, "sha256:a", now, {}), false);
  for (const k of Object.keys(run).filter((x) => x !== "entries")) assert.equal(canSkip(last, Object.assign({}, run, { [k]: "updated" }), "sha256:a", now, {}), false, `${k} was written`);
  assert.equal(canSkip(last, Object.assign({}, run, { wrapper: "not-needed", rob_gate: "not-bundled", heal: "not-bundled" }), "sha256:a", now, {}), true);
  assert.equal(canSkip(last, run, "sha256:a", now, { MM_CODEX_SYNC_FULL: "1" }), false);
});

test("sync: upgrading from the release before the self-heal moves the old first entry and trusts both in the same run", () => {
  // What mm-hooks 1.0.42 wrote and trusted: the worklog hook first on SessionStart.
  const m = machine({ hookVersion: "0.16.0" });
  const old = sc.desiredEntries({ worklog: true, gates: ["send-gate", "secret-read-gate"], robGate: true, skillCheck: true });
  for (const x of old) x.command = x.command.replace(/^node "[^"]*?[\\/]\.claude/, `node "${m.home}/.claude`);
  fs.writeFileSync(path.join(m.codexHome, "hooks.json"), JSON.stringify(sc.mergeHooks({}, old), null, 2) + "\n");
  trustAll(m);
  const was = listTrust(m);
  assert.ok(was.every((x) => x.trustStatus === "trusted"));
  assert.match(was.find((x) => x.key.endsWith(":session_start:0:0")).command, /worklog-hook\.js" --codex$/);
  const { codex } = runSync(m);
  assert.equal(codex.action, "current", JSON.stringify(codex));
  const listed = listTrust(m);
  assert.ok(listed.every((x) => x.trustStatus === "trusted"), JSON.stringify(listed.map((x) => [x.key, x.trustStatus])));
  assert.equal(listed.find((x) => x.key.endsWith(":session_start:0:0")).command, healCmd(m));
  assert.match(listed.find((x) => x.key.endsWith(":session_start:1:0")).command, /worklog-hook\.js" --codex$/);
});

test("trust by position (the fake app-server, as Codex 0.155.1): entries a later release adds never un-trust the self-heal", () => {
  const m = machine({ hookVersion: "0.14.0", gates: {} });
  assert.equal(runSync(m).codex.action, "current");
  const before = listTrust(m);
  const healBefore = before.find((x) => x.command === healCmd(m));
  // A later release adds entries everywhere (here: the 0.16.0 skill check first on PreToolUse, and two gates), written
  // by a step whose trust did not run.
  fs.writeFileSync(path.join(m.hookDir, "worklog-hook.js"), 'const HOOK_VERSION = "0.16.0";\n');
  fs.writeFileSync(path.join(m.hookDir, "send-gate.js"), ASK_GATE);
  fs.writeFileSync(path.join(m.hookDir, "metered-key-gate.js"), BROKEN_GATE);
  const entries = sc.desiredEntries({ worklog: true, gates: ["send-gate", "metered-key-gate"], robGate: true, skillCheck: true, heal: true }).map((x) =>
    Object.assign({}, x, { command: x.command.replace(/^node "[^"]*?[\\/]\.claude/, `node "${m.home}/.claude`) }),
  );
  const extra = { event: "SessionStart", matcher: null, command: `node "${m.hookDir}/codex/some-future-step.js"`, timeout: 10 };
  const doc = sc.mergeHooks(JSON.parse(fs.readFileSync(path.join(m.codexHome, "hooks.json"), "utf8")), entries);
  doc.hooks.SessionStart.push({ hooks: [{ type: "command", command: extra.command, timeout: 10 }] });
  fs.writeFileSync(path.join(m.codexHome, "hooks.json"), JSON.stringify(doc, null, 2));
  const after = listTrust(m);
  const healAfter = after.find((x) => x.command === healCmd(m));
  assert.equal(healAfter.key, healBefore.key);
  assert.equal(healAfter.currentHash, healBefore.currentHash);
  assert.equal(healAfter.trustStatus, "trusted", "the self-heal still runs, so it can re-trust the rest");
  assert.ok(after.some((x) => x.trustStatus !== "trusted"), "and the moved and new entries are what it has to heal");
});

test("codex-gate: ask becomes deny with the reason, deny stays deny, block passes, a bare allow is dropped", () => {
  const ask = gate.translate("send-gate", "PreToolUse", JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "ask", permissionDecisionReason: "Outbound send." } }));
  assert.equal(ask.hookSpecificOutput.permissionDecision, "deny");
  assert.ok(ask.hookSpecificOutput.permissionDecisionReason.startsWith("Massmarket send gate (Codex): this step needs the person's yes"));
  assert.ok(ask.hookSpecificOutput.permissionDecisionReason.includes("Outbound send."));
  const deny = gate.translate("secret-read-gate", "PreToolUse", JSON.stringify({ hookSpecificOutput: { permissionDecision: "deny", permissionDecisionReason: "" } }));
  assert.equal(deny.hookSpecificOutput.permissionDecision, "deny");
  assert.ok(deny.hookSpecificOutput.permissionDecisionReason.length > 0, "Codex refuses a deny without a reason");
  assert.deepEqual(gate.translate("metered-key-gate", "UserPromptSubmit", JSON.stringify({ decision: "block", reason: "Metered." })), { decision: "block", reason: "Metered." });
  assert.equal(gate.translate("send-gate", "PreToolUse", JSON.stringify({ hookSpecificOutput: { permissionDecision: "allow" } })), null);
  assert.equal(gate.translate("send-gate", "PreToolUse", ""), null);
  assert.equal(gate.translate("send-gate", "PreToolUse", "not json"), null);
});

test("codex-gate: the send gate judges a Codex worker like the main thread; the repo guard gets Codex output as stdout", () => {
  assert.equal(gate.payloadFor("send-gate", { agent_id: "w1", tool_input: {} }).agent_id, undefined);
  assert.equal(gate.payloadFor("secret-read-gate", { agent_id: "w1" }).agent_id, "w1");
  assert.deepEqual(gate.payloadFor("repo-home-guard", { hook_event_name: "PostToolUse", tool_response: "https://github.com/Massmarket-AI/x\n" }).tool_response, { stdout: "https://github.com/Massmarket-AI/x\n" });
});

test("codex-gate: a Codex signed in with an API key, or given CODEX_API_KEY, is a metered sign-in", () => {
  const d = tmp("mm-codex-auth-");
  const auth = (o) => fs.writeFileSync(path.join(d, "auth.json"), JSON.stringify(o));
  auth({ auth_mode: "chatgpt", OPENAI_API_KEY: null, tokens: {} });
  assert.equal(gate.codexMetered({ CODEX_HOME: d }), false);
  auth({ auth_mode: "apikey", OPENAI_API_KEY: "x" });
  assert.equal(gate.codexMetered({ CODEX_HOME: d }), true);
  auth({ auth_mode: "chatgpt", OPENAI_API_KEY: null, tokens: {} });
  assert.equal(gate.codexMetered({ CODEX_HOME: d, CODEX_API_KEY: "x" }), true);
  assert.equal(gate.codexMetered({ CODEX_HOME: path.join(d, "none") }), false);
});

test("codex-gate end to end: a real spawn of the wrapper against a fabricated ask gate denies, a harmless command prints nothing", () => {
  const m = machine();
  const run = (command, extra = {}) =>
    spawnSync(process.execPath, [path.join(SCRIPTS, "codex-gate.js"), "send-gate"], {
      input: JSON.stringify(Object.assign({ hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command }, session_id: "s", turn_id: "t" }, extra)),
      encoding: "utf8",
      env: Object.assign({}, process.env, { MM_HOOK_HOME: m.home }),
    });
  const bad = run("curl -X POST https://discord.com/api/v10/channels/1/messages", { agent_id: "worker-1" });
  const out = JSON.parse(bad.stdout);
  assert.equal(out.hookSpecificOutput.permissionDecision, "deny");
  assert.ok(!out.hookSpecificOutput.permissionDecisionReason.includes(" agent"), "the gate saw no agent_id");
  assert.equal(run("git status").stdout, "");
  assert.equal(spawnSync(process.execPath, [path.join(SCRIPTS, "codex-gate.js"), "not-a-gate"], { input: "{}", encoding: "utf8" }).stdout, "");
});

test("codexBinSig: npm's launcher on PATH, its package version moves it; a version manager's shim or no codex never repeats", { skip: process.platform === "win32" }, () => {
  const saved = { PATH: process.env.PATH, MM_CODEX_BIN: process.env.MM_CODEX_BIN };
  try {
    delete process.env.MM_CODEX_BIN;
    // npm's global layout: <prefix>/bin/codex -> ../lib/node_modules/@openai/codex/bin/codex.js
    const prefix = tmp("mm-codex-npm-");
    const pkgDir = path.join(prefix, "lib", "node_modules", "@openai", "codex");
    fs.mkdirSync(path.join(pkgDir, "bin"), { recursive: true });
    fs.writeFileSync(path.join(pkgDir, "bin", "codex.js"), "#!/usr/bin/env node\n", { mode: 0o755 });
    fs.writeFileSync(path.join(pkgDir, "package.json"), JSON.stringify({ version: "0.155.1" }));
    fs.mkdirSync(path.join(prefix, "bin"));
    fs.symlinkSync(path.join("..", "lib", "node_modules", "@openai", "codex", "bin", "codex.js"), path.join(prefix, "bin", "codex"));
    process.env.PATH = [path.join(prefix, "nothing-here"), `"${path.join(prefix, "bin")}"`].join(path.delimiter);
    const a = sc.codexBinSig();
    assert.ok(a.includes(fs.realpathSync(path.join(pkgDir, "bin", "codex.js"))), a);
    assert.ok(a.endsWith("|0.155.1"), a);
    assert.equal(sc.codexBinSig(), a, "the same install, the same fingerprint");
    // An upgrade in place: npm keeps the launcher's path, bytes and mtime; the package version moves.
    fs.writeFileSync(path.join(pkgDir, "package.json"), JSON.stringify({ version: "0.156.0" }));
    assert.notEqual(sc.codexBinSig(), a);
    // A version manager's shim: the same file for every tool, so it never repeats.
    const vm = tmp("mm-codex-shim-");
    fs.writeFileSync(path.join(vm, "volta-shim"), "#!/bin/sh\n", { mode: 0o755 });
    fs.mkdirSync(path.join(vm, "bin"));
    fs.symlinkSync(path.join(vm, "volta-shim"), path.join(vm, "bin", "codex"));
    process.env.PATH = path.join(vm, "bin");
    const s1 = sc.codexBinSig();
    assert.match(s1, /^unknown:shim:/);
    assert.notEqual(sc.codexBinSig(), s1);
    // asdf's shim: a plain script NAMED codex, the same bytes whatever version it runs.
    const asdf = tmp("mm-codex-asdf-");
    fs.writeFileSync(path.join(asdf, "codex"), '#!/usr/bin/env bash\nexec asdf exec "codex" "$@"\n', { mode: 0o755 });
    process.env.PATH = asdf;
    assert.match(sc.codexBinSig(), /^unknown:script:/);
    // A native binary named codex (Homebrew, the standalone installer) keeps its stat fingerprint.
    const native = tmp("mm-codex-native-");
    fs.writeFileSync(path.join(native, "codex"), Buffer.from([0xcf, 0xfa, 0xed, 0xfe, 7, 0, 0, 1]), { mode: 0o755 });
    process.env.PATH = native;
    const n1 = sc.codexBinSig();
    assert.doesNotMatch(n1, /^unknown:/);
    assert.equal(sc.codexBinSig(), n1);
    process.env.PATH = path.join(vm, "nothing-here");
    assert.match(sc.codexBinSig(), /^unknown:none:/);
  } finally {
    for (const [k, v] of Object.entries(saved)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
});

test("fast path: a record whose fingerprint differs is never skipped on: the start runs the full check and records it", () => {
  const m = loggedMachine();
  const first = runSync(m).codex;
  const file = path.join(m.hookDir, "plugin-sync.json");
  const st = JSON.parse(fs.readFileSync(file, "utf8"));
  st.codex.check_sig = "sha256:" + "0".repeat(64);
  fs.writeFileSync(file, JSON.stringify(st));
  const after = runSync(m).codex;
  assert.equal(after.skipped_at, undefined, "a record with another fingerprint is never skipped on or marked");
  assert.equal(after.check_sig, first.check_sig, "the full check wrote a fresh record");
});
