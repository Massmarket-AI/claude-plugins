// mm-hooks: tests for codex-heal.js, the self-heal Codex runs at each session start.
//
//   node --test plugins/mm-hooks/scripts/codex-heal.test.js
//
// Every home, Codex folder, installed plugin and Codex CLI is fabricated in a temporary directory (MM_HOOK_HOME,
// CODEX_HOME, MM_CODEX_BIN; codex-fake.test-helper.js). The installed plugin is this release's shipped scripts copied
// into a fabricated Claude Code plugin cache, with a small stand-in for the worklog hook (only its version line
// matters here) and for update-plugins.js (which would otherwise read GitHub). The last test runs against the REAL
// `codex app-server` when a codex CLI is on PATH (it is skipped in CI, which has none); MM_TEST_REAL_CODEX=0 skips it.
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const { spawn, spawnSync } = require("child_process");

const heal = require("./codex-heal.js");
const sc = require("./sync-codex.js");
const { ASK_GATE, DENY_GATE, listTrust, machine, tmp } = require("./codex-fake.test-helper.js");

const SCRIPTS = __dirname;
const MIN = 60 * 1000;
const SESSION_START = JSON.stringify({ session_id: "s", transcript_path: null, cwd: "/tmp", hook_event_name: "SessionStart", model: "gpt-6-astra", permission_mode: "default", source: "startup" });
const UPDATE_STUB = `require("fs").writeFileSync(require("path").join(process.env.MM_HOOK_HOME, "update-plugins-ran"), String(Date.now()));\n`;

function sleepMs(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

/**
 * Put an mm-hooks release into the fabricated Claude Code plugin cache and record it as THE installed one (as Claude
 * Code's own update does). `stubs` replaces shipped scripts by name. Returns the plugin root.
 */
function installPlugin(m, { version = "1.0.43", hookVersion = "0.16.2", stubs = {} } = {}) {
  const root = path.join(m.home, ".claude", "plugins", "cache", "massmarket", "mm-hooks", version);
  fs.mkdirSync(path.join(root, "scripts"), { recursive: true });
  fs.mkdirSync(path.join(root, ".claude-plugin"), { recursive: true });
  for (const f of fs.readdirSync(SCRIPTS)) {
    if (!f.endsWith(".js") || /\.test(-helper)?\.js$/.test(f) || f === "worklog-hook.js") continue;
    fs.copyFileSync(path.join(SCRIPTS, f), path.join(root, "scripts", f));
  }
  fs.writeFileSync(path.join(root, "scripts", "worklog-hook.js"), `#!/usr/bin/env node\n// stand-in\nconst HOOK_VERSION = "${hookVersion}";\nprocess.exit(0);\n`);
  fs.writeFileSync(path.join(root, "scripts", "update-plugins.js"), UPDATE_STUB);
  for (const [name, src] of Object.entries(stubs)) fs.writeFileSync(path.join(root, "scripts", name), src);
  fs.writeFileSync(path.join(root, ".claude-plugin", "plugin.json"), JSON.stringify({ name: "mm-hooks", version }));
  const installed = path.join(m.home, ".claude", "plugins", "installed_plugins.json");
  fs.writeFileSync(installed, JSON.stringify({ version: 2, plugins: { "mm-hooks@massmarket": [{ scope: "user", installPath: root, version }] } }));
  return root;
}

function envFor(m, extra = {}) {
  const env = Object.assign({}, process.env, { MM_HOOK_HOME: m.home, CODEX_HOME: m.codexHome, MM_CODEX_BIN: m.fake, HOME: m.home, USERPROFILE: m.home, MM_PLUGIN_SELF_UPDATE: "0" });
  for (const k of ["MM_GPT_DELEGATED", "MM_CODEX_HEAL", "CLAUDE_CONFIG_DIR", "MM_UNATTENDED"]) delete env[k];
  for (const [k, v] of Object.entries(extra)) {
    if (v === undefined) delete env[k];
    else env[k] = v;
  }
  return env;
}

const status = (m) => {
  try {
    return JSON.parse(fs.readFileSync(path.join(m.hookDir, "plugin-sync.json"), "utf8"));
  } catch (_) {
    return {};
  }
};
const hooksOf = (m) => JSON.parse(fs.readFileSync(path.join(m.codexHome, "hooks.json"), "utf8")).hooks;
const commands = (hooks, event) => (hooks[event] || []).flatMap((g) => g.hooks.map((h) => h.command));
const healCopy = (m) => path.join(m.hookDir, "codex", "codex-heal.js");
const healCmd = (m) => `node "${healCopy(m)}"`;
const lockOf = (m) => path.join(m.hookDir, "codex", "heal.lock");

/** A Claude Code session start: this plugin's sync-codex.js, as the plugin's SessionStart runs it. */
function claudeStart(m, root, extra) {
  const r = spawnSync(process.execPath, [path.join(root, "scripts", "sync-codex.js")], { encoding: "utf8", env: envFor(m, extra), timeout: 60000 });
  assert.equal(r.status, 0);
  return status(m).codex;
}

/** A Codex session start: Codex runs the copy in ~/.claude/mm-hooks/codex/ with its SessionStart payload. */
function codexStart(m, extra, input = SESSION_START) {
  const t0 = process.hrtime.bigint();
  const r = spawnSync(process.execPath, [healCopy(m)], { input, encoding: "utf8", env: envFor(m, extra), timeout: 15000 });
  return { r, ms: Number(process.hrtime.bigint() - t0) / 1e6 };
}

/** What the copy in this home would decide now (or `offsetMs` from now). */
function reasonsNow(m, extra, offsetMs = 0) {
  const code = `const h=require(${JSON.stringify(healCopy(m))});process.stdout.write(JSON.stringify(h.dueReasons(h.gather(process.env), Date.now()+${offsetMs})))`;
  const r = spawnSync(process.execPath, ["-e", code], { encoding: "utf8", env: envFor(m, extra) });
  return JSON.parse(r.stdout);
}

function fastPathNow(m, extra) {
  const code = `const h=require(${JSON.stringify(healCopy(m))});process.stdout.write(JSON.stringify(h.fastPath(process.env)))`;
  const r = spawnSync(process.execPath, ["-e", code], { encoding: "utf8", env: envFor(m, extra) });
  return JSON.parse(r.stdout);
}

/** Wait (up to 30 s) for the detached run to record a finished heal started at or after `sinceMs`, and drop its lock. */
function waitHeal(m, sinceMs) {
  const deadline = Date.now() + 30000;
  while (Date.now() < deadline) {
    const h = status(m).codex_heal;
    if (h && h.at && Date.parse(h.started_at) >= sinceMs - 5 && !fs.existsSync(lockOf(m))) return h;
    sleepMs(50);
  }
  throw new Error("the detached heal did not finish: " + JSON.stringify(status(m).codex_heal));
}

/** Push the last heal's start back, as if it ran `ms` ago (so the next one is not held by the 10-minute gap). */
function ageLastHeal(m, ms) {
  const file = path.join(m.hookDir, "plugin-sync.json");
  const s = status(m);
  if (s.codex_heal) s.codex_heal.started_at = new Date(Date.now() - ms).toISOString();
  fs.writeFileSync(file, JSON.stringify(s, null, 2));
}

// ---------------------------------------------------------------------------------------------------------------------

test("trustSig: only this hooks.json's trust counts, in any order or form; other settings never change it", () => {
  const hj = "/h/.codex/hooks.json";
  const a = `model = "gpt-6-astra"\n\n[hooks.state]\n\n[hooks.state."${hj}:session_start:0:0"]\ntrusted_hash = "sha256:aa"\n\n[hooks.state."${hj}:pre_tool_use:0:0"]\ntrusted_hash = "sha256:bb"\n`;
  const reordered = `[hooks.state."${hj}:pre_tool_use:0:0"]\ntrusted_hash  =  "sha256:bb"\n\n[mcp_servers.x]\ncommand = "y"\n\n[hooks.state."${hj}:session_start:0:0"]\ntrusted_hash = "sha256:aa"\nmodel = "changed"\n`;
  const otherFile = a + `\n[hooks.state."/repo/.codex/hooks.json:stop:0:0"]\ntrusted_hash = "sha256:cc"\n`;
  const inline = `[hooks.state]\n"${hj}:session_start:0:0" = { trusted_hash = "sha256:aa" }\n"${hj}:pre_tool_use:0:0" = { trusted_hash = "sha256:bb" }\n`;
  assert.equal(heal.trustSig(a, hj), heal.trustSig(a.replace('model = "gpt-6-astra"', 'model = "other"'), hj));
  assert.equal(heal.trustSig(a, hj), heal.trustSig(otherFile, hj), "trust for another hooks.json is not ours");
  assert.notEqual(heal.trustSig(a, hj), heal.trustSig(a.replace("sha256:bb", "sha256:b2"), hj), "a changed hash changes it");
  assert.notEqual(heal.trustSig(a, hj), heal.trustSig(a.replace(/\[hooks\.state\."[^"]*pre_tool_use[^\n]*\n[^\n]*\n/, ""), hj), "a removed trust changes it");
  const inlineReversed = "[hooks.state]\n" + inline.trim().split("\n").slice(1).reverse().join("\n") + "\n";
  assert.notEqual(heal.trustSig(inline, hj), heal.trustSig("", hj), "the inline form is read");
  assert.equal(heal.trustSig(inline, hj), heal.trustSig(inlineReversed, hj));
  assert.equal(heal.trustSig(null, hj), heal.trustSig("", hj));
  // Windows: the key is a TOML string with escaped backslashes.
  const win = "C:\\Users\\a\\.codex\\hooks.json";
  const w = `[hooks.state."${win.replace(/\\/g, "\\\\")}:stop:0:0"]\ntrusted_hash = "sha256:dd"\n`;
  if (process.platform === "win32") assert.notEqual(heal.trustSig(w, win), heal.trustSig("", win));
  assert.equal(typeof heal.trustSig(w, win), "string");
});

test("hookVersionOf and newestPlugin: the version line from the top of the file; the highest installed release that has the steps", () => {
  const m = machine();
  const d = tmp("mm-heal-ver-");
  fs.writeFileSync(path.join(d, "big.js"), "#!/usr/bin/env node\n" + "// x\n".repeat(80000) + 'const HOOK_VERSION = "0.16.2";\n');
  assert.equal(heal.hookVersionOf(path.join(d, "big.js")), "0.16.2", "found past the first 256 KB too");
  fs.writeFileSync(path.join(d, "stub.js"), "// Massmarket worklog hook: uninstalled.\nprocess.exit(0);\n");
  assert.equal(heal.hookVersionOf(path.join(d, "stub.js")), null);
  assert.equal(heal.hookVersionOf(path.join(d, "none.js")), null);
  const env = { MM_HOOK_HOME: m.home };
  assert.equal(heal.newestPlugin(env), null);
  installPlugin(m, { version: "1.0.43" });
  const r44 = installPlugin(m, { version: "1.0.44" });
  // installed_plugins.json names 1.0.44 only (the last install); a leftover 1.0.43 folder in the cache is ignored.
  assert.deepEqual(heal.newestPlugin(env), { root: r44, version: "1.0.44", heals: true });
  fs.rmSync(path.join(m.home, ".claude", "plugins", "installed_plugins.json"));
  assert.deepEqual(heal.newestPlugin(env), { root: r44, version: "1.0.44", heals: true }, "no record: the highest folder in the cache");
  fs.writeFileSync(path.join(r44, "scripts", "sync-codex.js"), "// a release from before the self-heal\n");
  assert.equal(heal.newestPlugin(env).heals, false);
  fs.rmSync(path.join(r44, "scripts", "sync-codex.js"));
  assert.equal(heal.newestPlugin(env).version, "1.0.43", "a folder without the steps does not count");
});

test("dueReasons: nothing on a current computer; each change it watches for; never an older release; the gaps", () => {
  const now = Date.parse("2026-12-02T12:00:00Z");
  const iso = (agoMs) => new Date(now - agoMs).toISOString();
  const base = () => ({
    plugin: { root: "/p", version: "1.0.43", heals: true },
    bundledHook: "0.16.2",
    installed: { version: "0.16.2", replaceable: true },
    codex: { at: iso(MIN), action: "current", plugin_version: "1.0.43", hook_version: "0.16.2", hooks_json_sha: "sha256:h", trust_sig: "sha256:t", gates: ["send-gate"] },
    hooksJsonSha: "sha256:h",
    trustSig: "sha256:t",
    gatesPresent: ["send-gate"],
    selfUpdate: { last_attempt_at: iso(MIN) },
    selfUpdateOff: false,
    lastHeal: null,
  });
  const with_ = (patch) => Object.assign(base(), patch);
  assert.deepEqual(heal.dueReasons(base(), now), []);
  assert.deepEqual(heal.dueReasons(with_({ installed: { version: "0.13.0", replaceable: true } }), now), ["hook-stale", "hook-changed"]);
  assert.deepEqual(heal.dueReasons(with_({ installed: { version: "0.13.0", replaceable: false } }), now), ["hook-changed"], "a symlinked or uninstalled hook is never replaced");
  assert.deepEqual(heal.dueReasons(with_({ installed: { version: "0.17.0", replaceable: true } }), now), ["hook-changed"], "never a downgrade");
  assert.deepEqual(heal.dueReasons(with_({ plugin: { root: "/p", version: "1.0.44", heals: true } }), now), ["plugin-newer"]);
  assert.deepEqual(heal.dueReasons(with_({ hooksJsonSha: "sha256:x" }), now), ["hooks-json-changed"]);
  assert.deepEqual(heal.dueReasons(with_({ hooksJsonSha: null }), now), ["hooks-json-changed"], "hooks.json removed");
  assert.deepEqual(heal.dueReasons(with_({ trustSig: "sha256:x" }), now), ["trust-changed"]);
  assert.deepEqual(heal.dueReasons(with_({ gatesPresent: ["send-gate", "secret-read-gate"] }), now), ["gates-changed"]);
  assert.deepEqual(heal.dueReasons(with_({ codex: Object.assign(base().codex, { action: "trust-failed" }) }), now), ["last-sync-failed"]);
  assert.deepEqual(heal.dueReasons(with_({ codex: Object.assign(base().codex, { action: "selftest-failed" }) }), now), [], "a gate that fails its self-test is not a trust problem");
  assert.deepEqual(heal.dueReasons(with_({ codex: Object.assign(base().codex, { at: iso(25 * 60 * MIN) }) }), now), ["recheck"]);
  assert.deepEqual(heal.dueReasons(with_({ codex: null }), now), ["no-record"]);
  assert.deepEqual(heal.dueReasons(with_({ codex: { action: "current", at: iso(MIN) } }), now), ["no-record"], "a record from before the self-heal");
  assert.deepEqual(heal.dueReasons(with_({ selfUpdate: { last_attempt_at: iso(7 * 60 * MIN) } }), now), ["plugin-update-due"]);
  assert.deepEqual(heal.dueReasons(with_({ selfUpdate: null, selfUpdateOff: true }), now), [], "MM_PLUGIN_SELF_UPDATE=0");
  // Never run a release whose sync-codex.js does not keep the self-heal first.
  assert.deepEqual(heal.dueReasons(with_({ plugin: { root: "/p", version: "1.0.44", heals: false }, codex: null }), now), []);
  assert.deepEqual(heal.dueReasons(with_({ plugin: { root: "/p", version: "1.0.44" }, codex: null }), now), []);
  assert.deepEqual(heal.dueReasons(with_({ plugin: null, codex: null }), now), []);
  // The gaps: 10 minutes after a heal, an hour after one that went wrong.
  const stale = { hooksJsonSha: "sha256:x" };
  assert.deepEqual(heal.dueReasons(with_(Object.assign({ lastHeal: { started_at: iso(5 * MIN), sync: "current", hook: "not-needed" } }, stale)), now), []);
  assert.deepEqual(heal.dueReasons(with_(Object.assign({ lastHeal: { started_at: iso(11 * MIN), sync: "current", hook: "not-needed" } }, stale)), now), ["hooks-json-changed"]);
  assert.deepEqual(heal.dueReasons(with_(Object.assign({ lastHeal: { started_at: iso(30 * MIN), sync: "trust-failed" } }, stale)), now), []);
  assert.deepEqual(heal.dueReasons(with_(Object.assign({ lastHeal: { started_at: iso(30 * MIN), error: "x" } }, stale)), now), []);
  assert.deepEqual(heal.dueReasons(with_(Object.assign({ lastHeal: { started_at: iso(61 * MIN), error: "x" } }, stale)), now), ["hooks-json-changed"]);
});

test("Codex start on a current computer: a no-op that prints nothing, starts nothing, and returns fast", (t) => {
  const m = machine({ hookVersion: "0.16.2", gates: { "send-gate": ASK_GATE, "secret-read-gate": DENY_GATE } });
  const root = installPlugin(m);
  assert.equal(claudeStart(m, root).action, "current");
  assert.deepEqual(reasonsNow(m), []);
  const times = [];
  for (let i = 0; i < 10; i += 1) {
    const { r, ms } = codexStart(m);
    assert.equal(r.status, 0);
    assert.equal(r.stdout, "", "SessionStart output reaches the model: nothing");
    assert.equal(r.stderr, "");
    times.push(ms);
  }
  assert.equal(fs.existsSync(lockOf(m)), false, "no detached run");
  assert.equal(status(m).codex_heal, undefined, "nothing recorded");
  times.sort((a, b) => a - b);
  const median = times[5];
  t.diagnostic(`fast path wall time, node start included: median ${median.toFixed(0)} ms, max ${times[9].toFixed(0)} ms`);
  assert.ok(median < 1000, `median ${median} ms`);
  assert.deepEqual(fastPathNow(m), { started: false, why: "current" });
});

test("the teammate's case: a hook too old for Codex heals from a Codex start, and the entries it needs are trusted", () => {
  const m = machine({ hookVersion: "0.13.0", gates: { "send-gate": ASK_GATE } });
  const r43 = installPlugin(m, { version: "1.0.43", hookVersion: "0.13.0" });
  const before = claudeStart(m, r43);
  assert.match(before.worklog, /0\.13\.0 is older than 0\.14\.0/);
  assert.deepEqual(commands(hooksOf(m), "SessionStart"), [healCmd(m)], "only the self-heal: Codex logs nothing");
  // A release with a newer hook reaches the plugin cache; no Claude session runs.
  installPlugin(m, { version: "1.0.44", hookVersion: "0.16.2" });
  assert.deepEqual(reasonsNow(m), ["hook-stale", "plugin-newer"]);
  const t0 = Date.now();
  const { r, ms } = codexStart(m);
  assert.equal(r.status, 0);
  assert.equal(r.stdout, "");
  assert.ok(ms < 2000, `the session never waits for the heal (${ms} ms)`);
  const h = waitHeal(m, t0);
  assert.deepEqual(h.reasons, ["hook-stale", "plugin-newer"]);
  assert.equal(h.hook, "updated");
  assert.equal(h.sync, "current", JSON.stringify(status(m).codex));
  assert.equal(h.error, undefined);
  assert.equal(heal.hookVersionOf(path.join(m.hookDir, "worklog-hook.js")), "0.16.2");
  const hooks = hooksOf(m);
  const wl = `node "${path.join(m.hookDir, "worklog-hook.js")}" --codex`;
  assert.deepEqual(commands(hooks, "SessionStart"), [healCmd(m), wl]);
  assert.ok(commands(hooks, "PostToolUse").includes(wl));
  assert.ok(commands(hooks, "Stop").includes(wl));
  assert.equal(commands(hooks, "PreToolUse")[0], wl, "the skill check (0.16.0+)");
  const listed = listTrust(m);
  assert.ok(listed.every((x) => x.trustStatus === "trusted"), JSON.stringify(listed.map((x) => [x.key, x.trustStatus])));
  assert.ok(listed.find((x) => x.command === healCmd(m)).key.endsWith(":session_start:0:0"));
  assert.equal(status(m).codex.plugin_version, "1.0.44");
  assert.equal(status(m).plugin, "mm-hooks", "sync-hook.js kept its own record");
  assert.deepEqual(reasonsNow(m, {}, 11 * MIN), [], "current afterwards");
});

test("a trust step that failed at the Claude start (no codex CLI there) is finished from Codex", () => {
  const m = machine({ hookVersion: "0.16.2" });
  const root = installPlugin(m);
  const failed = claudeStart(m, root, { MM_CODEX_BIN: path.join(m.home, "no-such-codex") });
  assert.equal(failed.action, "trust-failed");
  assert.ok(listTrust(m).every((x) => x.trustStatus === "untrusted"), "Codex skips every Massmarket entry, silently");
  assert.deepEqual(reasonsNow(m), ["last-sync-failed"]);
  const t0 = Date.now();
  assert.equal(codexStart(m).r.status, 0);
  const h = waitHeal(m, t0);
  assert.equal(h.sync, "current");
  assert.ok(listTrust(m).every((x) => x.trustStatus === "trusted"));
});

test("a missing or untrusted Massmarket entry is put back and trusted again from Codex", () => {
  const m = machine({ hookVersion: "0.16.2", gates: { "send-gate": ASK_GATE } });
  const root = installPlugin(m);
  claudeStart(m, root);
  // Someone removes the worklog hook's entries from hooks.json by hand.
  const hj = path.join(m.codexHome, "hooks.json");
  const doc = JSON.parse(fs.readFileSync(hj, "utf8"));
  for (const ev of Object.keys(doc.hooks)) doc.hooks[ev] = doc.hooks[ev].filter((g) => !/worklog-hook\.js/.test(g.hooks[0].command));
  fs.writeFileSync(hj, JSON.stringify(doc, null, 2));
  assert.deepEqual(reasonsNow(m), ["hooks-json-changed"]);
  let t0 = Date.now();
  codexStart(m);
  let h = waitHeal(m, t0);
  assert.equal(h.sync, "current");
  assert.ok(commands(hooksOf(m), "Stop").some((c) => /worklog-hook\.js" --codex$/.test(c)));
  assert.ok(listTrust(m).every((x) => x.trustStatus === "trusted"));
  // Then the trust Codex keeps for this hooks.json is wiped (a hand edit of config.toml, a settings reset).
  const cfg = path.join(m.codexHome, "config.toml");
  fs.writeFileSync(cfg, 'model = "gpt-6-astra"\n');
  assert.ok(listTrust(m).every((x) => x.trustStatus === "untrusted"));
  assert.deepEqual(reasonsNow(m), [], "held by the 10-minute gap after the last heal");
  ageLastHeal(m, 11 * MIN);
  assert.deepEqual(reasonsNow(m), ["trust-changed"]);
  t0 = Date.now();
  codexStart(m);
  h = waitHeal(m, t0);
  assert.equal(h.sync, "current");
  assert.ok(listTrust(m).every((x) => x.trustStatus === "trusted"));
  assert.match(fs.readFileSync(cfg, "utf8"), /^model = "gpt-6-astra"$/m, "the person's own settings stay");
});

test("a Codex-only day still runs the plugins' 6-hour update check (update-plugins.js, which keeps its own throttle)", () => {
  const m = machine({ hookVersion: "0.16.2" });
  const root = installPlugin(m);
  claudeStart(m, root);
  assert.deepEqual(reasonsNow(m, { MM_PLUGIN_SELF_UPDATE: undefined }), ["plugin-update-due"]);
  const t0 = Date.now();
  codexStart(m, { MM_PLUGIN_SELF_UPDATE: undefined });
  const h = waitHeal(m, t0);
  assert.equal(h.self_update, "checked");
  assert.equal(h.sync, "not-needed", "nothing else was due");
  assert.ok(fs.existsSync(path.join(m.home, "update-plugins-ran")));
});

test("fails open: a broken step, a broken status file, garbage input; never a downgrade or a symlink; errors wait an hour", () => {
  const m = machine({ hookVersion: "0.16.2", gates: { "send-gate": ASK_GATE } });
  const r43 = installPlugin(m);
  claudeStart(m, r43);
  const hjBefore = fs.readFileSync(path.join(m.codexHome, "hooks.json"), "utf8");
  // A release whose sync-codex.js crashes.
  installPlugin(m, { version: "1.0.44", stubs: { "sync-codex.js": '// registers codex-heal.js, then crashes\nthrow new Error("boom");\n' } });
  let t0 = Date.now();
  let { r } = codexStart(m, {}, "not json at all");
  assert.equal(r.status, 0);
  assert.equal(r.stdout, "");
  let h = waitHeal(m, t0);
  assert.match(h.error, /sync-codex\.js exited 1/);
  assert.equal(fs.existsSync(lockOf(m)), false, "the lock is released");
  assert.equal(fs.readFileSync(path.join(m.codexHome, "hooks.json"), "utf8"), hjBefore, "nothing half-written");
  assert.ok(listTrust(m).every((x) => x.trustStatus === "trusted"));
  assert.deepEqual(reasonsNow(m, {}, 30 * MIN), [], "after a problem the next try waits an hour");
  assert.deepEqual(reasonsNow(m, {}, 61 * MIN), ["plugin-newer"]);
  // A status file that does not parse, and no stdin at all.
  fs.writeFileSync(path.join(m.hookDir, "plugin-sync.json"), "{ nope");
  installPlugin(m, { version: "1.0.45" });
  t0 = Date.now();
  r = spawnSync(process.execPath, [healCopy(m)], { encoding: "utf8", env: envFor(m), stdio: ["ignore", "pipe", "pipe"] });
  assert.equal(r.status, 0);
  assert.equal(r.stdout, "");
  h = waitHeal(m, t0);
  assert.equal(h.sync, "current");
  // Never a downgrade, never a symlinked hook.
  const newer = machine({ hookVersion: "0.17.0" });
  installPlugin(newer, { hookVersion: "0.16.2" });
  fs.mkdirSync(path.join(newer.hookDir, "codex"), { recursive: true });
  fs.copyFileSync(path.join(SCRIPTS, "codex-heal.js"), healCopy(newer));
  assert.ok(!reasonsNow(newer).includes("hook-stale"));
  const linked = machine({ hookVersion: null });
  const real = path.join(linked.home, "dev-hook.js");
  fs.writeFileSync(real, 'const HOOK_VERSION = "0.13.0";\n');
  fs.symlinkSync(real, path.join(linked.hookDir, "worklog-hook.js"));
  installPlugin(linked, { hookVersion: "0.16.2" });
  fs.mkdirSync(path.join(linked.hookDir, "codex"), { recursive: true });
  fs.copyFileSync(path.join(SCRIPTS, "codex-heal.js"), healCopy(linked));
  assert.ok(!reasonsNow(linked).includes("hook-stale"));
});

test("the switches: MM_CODEX_HEAL=0, a task Claude handed to GPT, a release from before the self-heal, one run at a time", () => {
  const m = machine({ hookVersion: "0.16.2" });
  const root = installPlugin(m);
  claudeStart(m, root);
  fs.writeFileSync(path.join(m.codexHome, "hooks.json"), "{}\n");
  assert.deepEqual(reasonsNow(m), ["hooks-json-changed"]);
  assert.deepEqual(fastPathNow(m, { MM_CODEX_HEAL: "0" }), { started: false, why: "off" });
  assert.deepEqual(fastPathNow(m, { MM_GPT_DELEGATED: "1" }), { started: false, why: "delegated" });
  fs.writeFileSync(lockOf(m), "{}");
  assert.deepEqual(fastPathNow(m), { started: false, why: "locked", reasons: ["hooks-json-changed"] });
  const old = new Date(Date.now() - 6 * MIN);
  fs.utimesSync(lockOf(m), old, old);
  const t0 = Date.now();
  assert.deepEqual(fastPathNow(m), { started: true, reasons: ["hooks-json-changed"] }, "a lock left by a run that died is taken over");
  assert.equal(waitHeal(m, t0).sync, "current");
  // A release whose sync-codex.js does not know the self-heal is never run: it would move it and un-trust it.
  installPlugin(m, { version: "1.0.46", stubs: { "sync-codex.js": "// a release from before the self-heal\n" } });
  fs.writeFileSync(path.join(m.codexHome, "hooks.json"), "{}\n");
  ageLastHeal(m, 11 * MIN);
  assert.deepEqual(reasonsNow(m), []);
  assert.deepEqual(fastPathNow(m), { started: false, why: "current" });
});

// ---------------------------------------------------------------------------------------------------------------------
// The real Codex: the facts the design rests on, measured against `codex app-server` itself.

function realCodex() {
  if (/^(0|false|no|off)$/i.test(String(process.env.MM_TEST_REAL_CODEX || ""))) return null;
  const r = spawnSync("sh", ["-c", "command -v codex"], { encoding: "utf8" });
  return r.status === 0 && r.stdout.trim() ? r.stdout.trim() : null;
}

/** hooks/list from the REAL app-server for this isolated CODEX_HOME. */
function realList(m) {
  return new Promise((resolve, reject) => {
    const child = spawn(realCodex(), ["app-server"], { env: envFor(m, { MM_CODEX_BIN: undefined }), stdio: ["pipe", "pipe", "ignore"] });
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error("app-server timeout"));
    }, 20000);
    let buf = "";
    const waiting = new Map();
    child.stdout.on("data", (c) => {
      buf += c;
      let i;
      while ((i = buf.indexOf("\n")) !== -1) {
        const line = buf.slice(0, i);
        buf = buf.slice(i + 1);
        try {
          const msg = JSON.parse(line);
          if (waiting.has(msg.id)) waiting.get(msg.id)(msg);
        } catch (_) {
          // not ours
        }
      }
    });
    let id = 1;
    const call = (method, params) =>
      new Promise((res) => {
        const n = id++;
        waiting.set(n, res);
        child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: n, method, params }) + "\n");
      });
    (async () => {
      await call("initialize", { clientInfo: { name: "mm-hooks-test", version: "1" } });
      child.stdin.write(JSON.stringify({ jsonrpc: "2.0", method: "initialized" }) + "\n");
      const r = await call("hooks/list", { cwds: [m.home] });
      const hooks = [];
      for (const d of r.result.data) for (const h of d.hooks || []) hooks.push(h);
      clearTimeout(timer);
      child.kill();
      resolve(hooks);
    })().catch(reject);
  });
}

test("REAL codex app-server: the self-heal keeps its trust when a release adds entries, and heals the ones that moved", { skip: realCodex() ? false : "no codex CLI on PATH, or MM_TEST_REAL_CODEX=0" }, async (t) => {
  const m = machine({ hookVersion: "0.14.0", gates: { "send-gate": ASK_GATE } });
  const r43 = installPlugin(m, { version: "1.0.43", hookVersion: "0.14.0" });
  const first = claudeStart(m, r43, { MM_CODEX_BIN: undefined });
  assert.equal(first.action, "current", JSON.stringify(first));
  const before = await realList(m);
  assert.ok(before.length >= 6 && before.every((x) => x.trustStatus === "trusted"), JSON.stringify(before.map((x) => [x.key, x.trustStatus])));
  const healBefore = before.find((x) => x.command === healCmd(m));
  assert.ok(healBefore.key.endsWith(":session_start:0:0"));
  // What a release that adds entries writes (the 0.16 skill check goes FIRST on PreToolUse and moves every gate there),
  // before anything trusts them.
  fs.writeFileSync(path.join(m.hookDir, "worklog-hook.js"), 'const HOOK_VERSION = "0.16.0";\n');
  const fix = (x) => Object.assign({}, x, { command: x.command.replace(/^node "[^"]*?[\\/]\.claude/, `node "${m.home}/.claude`) });
  const entries = sc.desiredEntries({ worklog: true, gates: ["send-gate"], robGate: true, skillCheck: true, heal: true }).map(fix);
  fs.writeFileSync(path.join(m.codexHome, "hooks.json"), JSON.stringify(sc.mergeHooks({}, entries), null, 2) + "\n");
  const mid = await realList(m);
  const healMid = mid.find((x) => x.command === healCmd(m));
  assert.equal(healMid.key, healBefore.key);
  assert.equal(healMid.currentHash, healBefore.currentHash);
  assert.equal(healMid.trustStatus, "trusted", "the real Codex still runs the self-heal");
  const moved = mid.filter((x) => x.trustStatus !== "trusted");
  assert.ok(moved.length >= 3, "the moved gates and the new entry read untrusted: " + JSON.stringify(mid.map((x) => [x.key, x.trustStatus])));
  t.diagnostic(`untrusted after the release wrote its entries: ${moved.map((x) => x.key.split(":").slice(-3).join(":")).join(", ")}`);
  // A Codex session starts: the self-heal finishes the job with the real app-server.
  const t0 = Date.now();
  const { r } = codexStart(m, { MM_CODEX_BIN: undefined });
  assert.equal(r.status, 0);
  assert.equal(r.stdout, "");
  const h = waitHeal(m, t0);
  assert.equal(h.sync, "current", JSON.stringify(status(m).codex));
  const after = await realList(m);
  assert.ok(after.every((x) => x.trustStatus === "trusted"), JSON.stringify(after.map((x) => [x.key, x.trustStatus])));
  t.diagnostic(`healed in ${h.ms} ms (detached)`);
});

test("a heal's detached run always asks sync-codex.js for the full check (MM_CODEX_SYNC_FULL=1)", () => {
  const home = fs.mkdtempSync(path.join(require("os").tmpdir(), "mm-heal-env-"));
  fs.mkdirSync(path.join(home, ".claude", "mm-hooks", "codex"), { recursive: true });
  const root = path.join(home, "root");
  fs.mkdirSync(path.join(root, "scripts"), { recursive: true });
  fs.mkdirSync(path.join(root, ".claude-plugin"));
  fs.writeFileSync(path.join(root, ".claude-plugin", "plugin.json"), JSON.stringify({ version: "9.9.9" }));
  const seen = path.join(home, "seen.txt");
  // A stand-in sync-codex.js that registers the self-heal (so the run uses it) and notes the switch it was given.
  fs.writeFileSync(path.join(root, "scripts", "sync-codex.js"), `// codex-heal.js\nrequire("fs").writeFileSync(${JSON.stringify(seen)}, String(process.env.MM_CODEX_SYNC_FULL));\n`);
  const env = Object.assign({}, process.env, { MM_HOOK_HOME: home, HOME: home, CODEX_HOME: path.join(home, ".codex") });
  delete env.MM_CODEX_SYNC_FULL;
  const r = spawnSync(process.execPath, [path.join(__dirname, "codex-heal.js"), "--run", root, "recheck"], { encoding: "utf8", env, timeout: 30000 });
  assert.equal(r.status, 0);
  assert.equal(fs.readFileSync(seen, "utf8"), "1");
});
