// mm-hooks: the fake `codex app-server` and fabricated computers that sync-codex.test.js and codex-heal.test.js share.
// Only tests load this file (a *.test-helper.* file never ships in a release's logic).
//
// The fake answers initialize, hooks/list and config/batchWrite the way Codex 0.155.1 does, as measured against the
// real app-server on 2026-11-20 and 2026-12-02:
//   - each entry's key is `<hooks.json>:<snake_event>:<group>:<handler>`: its POSITION;
//   - its hash covers the entry (command, timeout, matcher), never the file the command runs, nor JSON key order;
//   - trust is `[hooks.state."<key>"] trusted_hash = "<hash>"` in CODEX_HOME/config.toml, and an entry reads
//     "trusted" only while the hash stored for its key is its own; another hash there reads "modified".
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");

const FAKE_CODEX = `#!/usr/bin/env node
"use strict";
const fs = require("fs"), crypto = require("crypto"), path = require("path");
const home = process.env.CODEX_HOME;
const file = path.join(home, "hooks.json");
const cfg = path.join(home, "config.toml");
const snake = (e) => e.replace(/[A-Z]/g, (c, i) => (i ? "_" : "") + c.toLowerCase());
const camel = (e) => e[0].toLowerCase() + e.slice(1);
function readCfg() { try { return fs.readFileSync(cfg, "utf8"); } catch (_) { return ""; } }
function state() {
  const st = {};
  let key = null;
  for (const l of readCfg().split("\\n")) {
    const h = /^\\[hooks\\.state\\.("(?:[^"\\\\]|\\\\.)*")\\]$/.exec(l.trim());
    if (h) { key = JSON.parse(h[1]); continue; }
    if (l.trim().startsWith("[")) { key = null; continue; }
    const v = /^trusted_hash = ("[^"]*")$/.exec(l.trim());
    if (key && v) st[key] = { trusted_hash: JSON.parse(v[1]) };
  }
  return st;
}
function writeState(st) {
  const keep = [];
  let inState = false;
  for (const l of readCfg().split("\\n")) {
    if (l.trim().startsWith("[")) inState = /^\\[hooks\\.state/.test(l.trim());
    if (!inState) keep.push(l);
  }
  let out = keep.join("\\n").replace(/\\n+$/, "");
  out += (out ? "\\n\\n" : "") + "[hooks.state]\\n";
  for (const [k, v] of Object.entries(st)) out += "\\n[hooks.state." + JSON.stringify(k) + "]\\ntrusted_hash = " + JSON.stringify(v.trusted_hash) + "\\n";
  fs.writeFileSync(cfg, out);
}
function list() {
  let doc = {};
  try { doc = JSON.parse(fs.readFileSync(file, "utf8")); } catch (_) {}
  const st = state();
  const hooks = [];
  for (const [event, groups] of Object.entries(doc.hooks || {})) {
    groups.forEach((g, gi) => (g.hooks || []).forEach((h, hi) => {
      const key = file + ":" + snake(event) + ":" + gi + ":" + hi;
      const currentHash = "sha256:" + crypto.createHash("sha256").update(JSON.stringify([h.command, h.timeout, g.matcher || null])).digest("hex");
      const t = st[key] && st[key].trusted_hash;
      hooks.push({ key, eventName: camel(event), handlerType: "command", command: h.command, sourcePath: file, source: "user", enabled: true, isManaged: false, displayOrder: 0, timeoutSec: h.timeout, currentHash, trustStatus: t === currentHash ? "trusted" : t ? "modified" : "untrusted" });
    }));
  }
  return { data: [{ cwd: process.cwd(), hooks, errors: [], warnings: [] }] };
}
let buf = "";
process.stdin.on("data", (c) => {
  buf += c;
  let i;
  while ((i = buf.indexOf("\\n")) !== -1) {
    const m = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1);
    if (m.id === undefined) continue;
    let result = {};
    if (m.method === "hooks/list") result = list();
    if (m.method === "config/batchWrite") {
      const st = state();
      for (const e of m.params.edits) if (e.keyPath === "hooks.state") Object.assign(st, e.value);
      writeState(st);
      fs.appendFileSync(path.join(home, "fake-writes.log"), JSON.stringify(m.params) + "\\n");
    }
    process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: m.id, result }) + "\\n");
  }
});
`;

const ASK_GATE = `let s="";process.stdin.on("data",c=>s+=c).on("end",()=>{const p=JSON.parse(s);const c=(p.tool_input&&p.tool_input.command)||"";
if(/discord\\.com/.test(c)){process.stdout.write(JSON.stringify({hookSpecificOutput:{hookEventName:"PreToolUse",permissionDecision:"ask",permissionDecisionReason:"Outbound send (discord-message)."+(p.agent_id?" agent":"")}}))}process.exit(0)})`;
const DENY_GATE = `let s="";process.stdin.on("data",c=>s+=c).on("end",()=>{const p=JSON.parse(s);const c=(p.tool_input&&p.tool_input.command)||"";
if(/mm-hooks\\/token/.test(c)){process.stdout.write(JSON.stringify({hookSpecificOutput:{hookEventName:"PreToolUse",permissionDecision:"deny",permissionDecisionReason:"Blocked by the secret-read gate."}}))}process.exit(0)})`;
const BROKEN_GATE = `process.exit(0)`;

const tmp = (prefix) => fs.mkdtempSync(path.join(os.tmpdir(), prefix));

/** A fabricated home: ~/.claude/mm-hooks with a hook of `hookVersion` and the named gates, and ~/.codex. */
function machine({ hookVersion = "0.14.0", gates = { "send-gate": ASK_GATE, "secret-read-gate": DENY_GATE }, codex = true, hooksJson } = {}) {
  const home = tmp("mm-codex-home-");
  const hookDir = path.join(home, ".claude", "mm-hooks");
  fs.mkdirSync(hookDir, { recursive: true });
  if (hookVersion) fs.writeFileSync(path.join(hookDir, "worklog-hook.js"), `#!/usr/bin/env node\nconst HOOK_VERSION = "${hookVersion}";\n`);
  for (const [name, src] of Object.entries(gates)) fs.writeFileSync(path.join(hookDir, `${name}.js`), src);
  const codexHome = path.join(home, ".codex");
  if (codex) fs.mkdirSync(codexHome, { recursive: true });
  if (codex && hooksJson !== undefined) fs.writeFileSync(path.join(codexHome, "hooks.json"), typeof hooksJson === "string" ? hooksJson : JSON.stringify(hooksJson));
  const fake = path.join(home, "fake-codex");
  fs.writeFileSync(fake, FAKE_CODEX, { mode: 0o755 });
  return { home, hookDir, codexHome, fake };
}

/** What the fake app-server lists for hooks.json now: `[{key, command, trustStatus, currentHash}]`. */
function listTrust(m) {
  const { spawnSync } = require("child_process");
  const reqs = [
    { jsonrpc: "2.0", id: 1, method: "initialize", params: {} },
    { jsonrpc: "2.0", id: 2, method: "hooks/list", params: { cwds: [m.home] } },
  ];
  const r = spawnSync(process.execPath, [m.fake], { input: reqs.map((x) => JSON.stringify(x)).join("\n") + "\n", encoding: "utf8", env: Object.assign({}, process.env, { CODEX_HOME: m.codexHome }) });
  const lines = String(r.stdout || "").trim().split("\n").map((l) => JSON.parse(l));
  return lines.find((l) => l.id === 2).result.data[0].hooks;
}

/** Trust every entry the fake lists now (what a person's earlier, successful trust step left behind). */
function trustAll(m) {
  const { spawnSync } = require("child_process");
  const value = {};
  for (const h of listTrust(m)) value[h.key] = { trusted_hash: h.currentHash };
  const req = { jsonrpc: "2.0", id: 1, method: "config/batchWrite", params: { edits: [{ keyPath: "hooks.state", mergeStrategy: "upsert", value }] } };
  spawnSync(process.execPath, [m.fake], { input: JSON.stringify(req) + "\n", encoding: "utf8", env: Object.assign({}, process.env, { CODEX_HOME: m.codexHome }) });
}

module.exports = { ASK_GATE, BROKEN_GATE, DENY_GATE, FAKE_CODEX, listTrust, machine, tmp, trustAll };
