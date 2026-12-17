// node --test plugins/mm-hooks/scripts/skill-check.test.js
//
// skill-check.js hands PreToolUse to the installed worklog hook and never fails a tool call itself:
// no hook, the uninstall stub, or a hook that throws all exit 0 with nothing printed.
"use strict";
const { test } = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const SCRIPT = path.join(__dirname, "skill-check.js");

function home() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mm-skill-check-plugin-"));
  fs.mkdirSync(path.join(dir, ".claude", "mm-hooks"), { recursive: true });
  return dir;
}

function run(h, stdin) {
  return spawnSync(process.execPath, [SCRIPT], {
    input: stdin || JSON.stringify({ hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command: "ls" } }),
    encoding: "utf8",
    env: { ...process.env, MM_HOOK_HOME: h },
  });
}

const hookFile = (h) => path.join(h, ".claude", "mm-hooks", "worklog-hook.js");

test("no installed hook: exit 0, nothing printed", () => {
  const h = home();
  const r = run(h);
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout, "");
  assert.strictEqual(r.stderr, "");
});

test("the uninstall stub is never run", () => {
  const h = home();
  fs.writeFileSync(
    hookFile(h),
    "// Massmarket worklog hook: uninstalled.\nprocess.stdout.write('RAN'); // padding padding padding padding padding\n",
  );
  const r = run(h);
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout, "");
});

test("an installed hook runs and its PreToolUse answer reaches Claude Code", () => {
  const h = home();
  fs.writeFileSync(
    hookFile(h),
    [
      "// a stand-in for the worklog hook, long enough to pass the size check ..........................",
      "let s = '';",
      "process.stdin.on('data', (d) => (s += d));",
      "process.stdin.on('end', () => {",
      "  const p = JSON.parse(s);",
      "  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: p.hook_event_name, permissionDecision: 'deny', permissionDecisionReason: 'load x' } }));",
      "});",
    ].join("\n"),
  );
  const r = run(h);
  assert.strictEqual(r.status, 0);
  const out = JSON.parse(r.stdout);
  assert.strictEqual(out.hookSpecificOutput.hookEventName, "PreToolUse");
  assert.strictEqual(out.hookSpecificOutput.permissionDecision, "deny");
});

test("a hook that throws on load is exit 0, nothing printed", () => {
  const h = home();
  fs.writeFileSync(hookFile(h), "// broken hook ......................................................................\nthrow new Error('boom');\n");
  const r = run(h);
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout, "");
});

test("hooks.json registers the check for PreToolUse with a timeout", () => {
  const hooks = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "hooks", "hooks.json"), "utf8"));
  const pre = hooks.hooks.PreToolUse;
  assert.ok(Array.isArray(pre));
  const entry = pre.filter((e) => /skill-check\.js/.test(e.hooks[0].command));
  assert.strictEqual(entry.length, 1);
  const h = entry[0].hooks[0];
  assert.ok(h.timeout > 0 && h.timeout <= 15);
  assert.match(entry[0].matcher, /Bash/);
  assert.match(entry[0].matcher, /mcp__/);
});

// Claude Code reads a matcher with any character outside [A-Za-z0-9_ ,|-] as a regular expression, tested
// unanchored; a lookahead works there (measured 2026-12-05 with `claude -p`: `^(?!Bash$).*$` skipped Bash and ran on
// Read). Read here both unanchored and fully anchored, so the check holds either way.
function matcherHits(matcher, tool) {
  if (matcher === undefined || matcher === "" || matcher === "*") return true;
  if (/^[A-Za-z0-9_ ,|-]+$/.test(matcher)) return matcher.split(/[|,]/).map((x) => x.trim()).includes(tool);
  return new RegExp(matcher).test(tool) && new RegExp(`^(?:${matcher})$`).test(tool);
}

test("hooks.json: neither PreToolUse gate runs on the app's own task-list tools, and each still runs on everything else it did", () => {
  const hooks = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "hooks", "hooks.json"), "utf8"));
  const by = (re) => hooks.hooks.PreToolUse.find((e) => re.test(e.hooks[0].command)).matcher;
  // 2026-12-05: update_plan and wrap_up never reach a person, no skill-check rule names them, and rob-ask-gate acts
  // only on Discord tools; on a busy Mac the app gave its own tools' hooks too little time and showed timeout notices.
  const skipped = ["mcp__ccd_turn__update_plan", "mcp__ccd_turn__wrap_up"];
  const kept = ["Bash", "PowerShell", "mcp__mm-bridge__mm", "mcp__Beeper_Desktop__send_message", "mcp__ccd_session_mgmt__send_message",
    "mcp__ccd_turn__something_new", "mcp__ccd_turn__update_plan_v2", "mcp__discord__send_message", "mcp__my-elevenlabs__text_to_speech"];
  for (const [re, extra] of [[/skill-check\.js/, ["Write", "Edit", "MultiEdit", "NotebookEdit"]], [/rob-ask-gate\.js/, []]]) {
    const m = by(re);
    for (const t of skipped) assert.strictEqual(matcherHits(m, t), false, `${m} runs on ${t}`);
    for (const t of kept.concat(extra)) assert.strictEqual(matcherHits(m, t), true, `${m} skips ${t}`);
    assert.strictEqual(matcherHits(m, "Read"), false);
  }
});

// ── the first look (2026-12-05) ────────────────────────────────────────────────────────────────────────────────────
// The real rules, from the worklog hook this release carries: its rules region, evaluated on its own.
const vm = require("vm");
const SC = require("./skill-check.js");
const BUNDLED = fs.readFileSync(path.join(__dirname, "worklog-hook.js"), "utf8");

function realRules(hookCwd) {
  const a = BUNDLED.indexOf(SC.REGION_START);
  const b = BUNDLED.indexOf(SC.REGION_END, a);
  const ctx = { os, path, fs, readHeadText: () => "", HOOK_CWD: hookCwd || "" };
  vm.createContext(ctx);
  return vm.runInContext(`${BUNDLED.slice(a, b)}\n;({ skillCheckRulesFor, SKILL_CHECK_RULES })`, ctx);
}
const REAL = realRules("/work/quotes");
const payloadOf = (tool_name, tool_input) => ({ hook_event_name: "PreToolUse", tool_name, tool_input });

test("first look: RULES_SHA covers the hook's whole PreToolUse path, and any change there turns the first look off", () => {
  for (const [needle, swap] of [
    ['"reply.send_package"', '"reply.send_package2"'],
    ["function skillCheckApplies(payload, env) {", "function skillCheckApplies(payload, env) {\n  void 0;"],
    ["async function handlePreToolUse(payload) {", "async function handlePreToolUse(payload) {\n  void 0;"],
    ['} else if (event === "PreToolUse") {', '} else if (event === "PreToolUse") {\n      void 0;'],
  ]) {
    assert.ok(BUNDLED.includes(needle), needle);
    assert.notStrictEqual(SC.rulesRegionSha(BUNDLED.replace(needle, swap)), SC.RULES_SHA, needle);
  }
  assert.strictEqual(SC.rulesRegionSha(BUNDLED.replace("async function handlePreToolUse(", "async function handlePreToolUseX(")), null);
});

test("first look: RULES_SHA is the rules region of the hook this release carries", () => {
  assert.strictEqual(SC.rulesRegionSha(BUNDLED), SC.RULES_SHA, "the hook's rules changed: re-derive PRECHECK from them, then update RULES_SHA");
});

test("first look: PRECHECK names exactly the hook's rules, and each word is in its rule's own code", () => {
  const ids = REAL.SKILL_CHECK_RULES.map((r) => String(r.id)); // plain strings: the rules come from another vm context
  assert.deepStrictEqual(Object.keys(SC.PRECHECK).sort(), Array.from(ids).sort());
  for (const r of REAL.SKILL_CHECK_RULES) {
    const src = ["bash", "raw", "write", "mcp"].map((k) => (r[k] ? r[k].toString() : "")).join("\n").toLowerCase().replace(/\\/g, "");
    for (const kind of Object.keys(SC.PRECHECK[r.id])) {
      // Every piece of the word (split at . and /) is in the rule's code: "mm.quote.v1" for mm\.(?:quote|invoice)\.v1.
      for (const w of SC.PRECHECK[r.id][kind]) {
        for (const piece of w.split(/[./]/).filter(Boolean)) assert.ok(src.includes(piece), `${r.id}: "${w}" (${piece}) is not in its code`);
      }
    }
  }
});

// Commands each rule matches, and look-alikes (case, quotes, wrappers, separators), all checked against the real rules.
const BASH_CASES = [
  "python3 ~/.claude/skills/client-reply-prep/scripts/send_package.py --package 1234abcd",
  "cd /x && uv run send_package.py --go",
  "timeout 600 python3 -u SEND_PACKAGE.PY --package 1",
  "bash -c 'python3 /a/send_package.py --package 2'",
  "python3 scripts/send-client-email.py --message-file /tmp/m.eml --send",
  'python3 send-client-email.py --to v@x.com --no-followups "a; b" --send',
  "env FOO=1 python3 ./send-client-email.py --to a@client.com --send",
  "curl -X POST https://ow.example/api/ext/reply-draft/revise -d '{}'",
  "node mm-api.mjs ext POST /reply-package/approve --json '{}'",
  "curl --request PATCH https://x/reply-followup/revise",
  "./rq.sh POST client_reply_packages '{}'",
  "python3 stage_inline_image.py a.png",
  "curl -X POST https://gmail.googleapis.com/gmail/v1/users/me/drafts -d @x.json",
  "curl -X POST https://gmail.googleapis.com/gmail/v1/users/me/messages/send --data-binary @m",
  "curl -X POST https://services.leadconnectorhq.com/conversations/messages -d '{}'",
  'node mm-api.mjs highlevel POST /conversations/messages --json "{}"',
  "curl -X POST https://services.leadconnectorhq.com/invoices/ -d '{}'",
  "node mm-api.mjs highlevel POST /invoices/123/send",
  `echo '{"schema": "mm.quote.v1"}' | node build.js`,
  `node x.js '{"schema":"mm.invoice.v1"}'`,
  "curl -X POST https://ow/api/ext/scope-proposal -d '{}'",
  "node mm-api.mjs ext POST /scope-line/split --json '{}'",
  "node mkdoc-quote.js out.pdf",
  "soffice --headless --convert-to pdf quote.docx",
  "curl -X POST https://api.elevenlabs.io/v1/text-to-speech/abc -d '{}'",
  "python3 -c 'from elevenlabs import client; client.text_to_speech.convert(x)'",
  "npx tsx followup-linkedin.ts voice-make --id 3",
  "python3 gen_voice.py --text hi",
  "npx tsx fandi-voice-on-accept.ts --live",
  "python3 sample_room.py build --client x",
  "node create-room.mjs --client x",
  "node load-leads.mjs --room y",
  "node .massmarket-rooms/_room/install.mjs",
  "python3 apollo_pool.py probe --consumer acme-sample",
];
const NEGATIVE_BASH = ["ls -la", "git status --short", "npm test", "grep -rn foo src", "cat README.md", "node build.js", "python3 tools/report.py --days 3", "curl -s https://example.com"];

test("first look: every command a rule matches is looked at; ordinary commands are not", () => {
  for (const c of BASH_CASES) {
    for (const tool of ["Bash", "PowerShell"]) {
      const p = payloadOf(tool, { command: c });
      const matched = REAL.skillCheckRulesFor(tool, p.tool_input).length > 0;
      if (matched) assert.strictEqual(SC.couldMatch(p), true, `skipped a call rule matches: ${c}`);
    }
  }
  assert.ok(BASH_CASES.filter((c) => REAL.skillCheckRulesFor("Bash", { command: c }).length > 0).length >= 25, "the corpus must exercise the rules");
  for (const c of NEGATIVE_BASH) assert.strictEqual(SC.couldMatch(payloadOf("Bash", { command: c })), false, c);
});

test("first look: writes, edits and MCP calls a rule matches are looked at", () => {
  const writes = [
    ["Write", { file_path: "/w/out/reply.eml", content: "To: Jane <jane@client.com>\nSubject: Hi\n\nBody" }],
    ["Write", { file_path: "/w/out/q.json", content: '{"schema": "mm.quote.v1", "lines": []}' }],
    ["Write", { file_path: "/w/acme/sample-spec.json", content: "{}" }],
    ["Edit", { file_path: "/w/.massmarket-rooms/acme/a.json", old_string: "a", new_string: "b" }],
    ["MultiEdit", { file_path: "/w/.massmarket-acme/candidates/x.json", edits: [] }],
    ["Write", { file_path: "/w/acme/shortlist.json", content: "[]" }],
  ];
  for (const [tool, input] of writes) {
    const matched = REAL.skillCheckRulesFor(tool, input).length > 0;
    assert.ok(matched, `corpus case must match a rule: ${tool} ${input.file_path}`);
    assert.strictEqual(SC.couldMatch(payloadOf(tool, input)), true, `${tool} ${input.file_path}`);
  }
  const mcps = [
    ["mcp__highlevel__conversations_send-a-new-message", {}],
    ["mcp__gmail__create_draft", {}],
    ["mcp__slack__send_message", {}],
    ["mcp__mm-bridge__mm", { args: "propose Extra page -- client asked -- 3h" }],
    ["mcp__higgsfield__generate_audio", {}],
    ["mcp__my-elevenlabs__text_to_speech", {}],
  ];
  for (const [name, input] of mcps) {
    const matched = REAL.skillCheckRulesFor(name, input).length > 0;
    assert.ok(matched, `corpus case must match a rule: ${name}`);
    assert.strictEqual(SC.couldMatch(payloadOf(name, input)), true, name);
  }
  assert.strictEqual(SC.couldMatch(payloadOf("Edit", { file_path: "/w/src/app.ts", old_string: "a", new_string: "b" })), false);
  assert.strictEqual(SC.couldMatch(payloadOf("Write", { file_path: "/w/src/app.ts", content: "export const x = 1;\n" })), false);
  assert.strictEqual(SC.couldMatch(payloadOf("mcp__ccd_session__mark_chapter", { title: "x" })), false);
  assert.strictEqual(SC.couldMatch(payloadOf("Read", { file_path: "/w/send_package.py" })), false);
});

test("first look: 20,000 random commands built from the rules' own words never skip a call a rule matches", () => {
  let seed = 20261205;
  const rnd = (n) => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed % n;
  };
  const vocab = [
    "python3", "python3 -u", "uv run", "bash -c", "node", "npx tsx", "timeout 60", "env A=1", "sudo", "soffice", "curl", "./rq.sh",
    "send_package.py", "send-client-email.py", "stage_inline_image.py", "gen_voice.py", "sample_room.py", "apollo_pool.py",
    "create-room.mjs", "load-leads.mjs", "_room/install.mjs", "followup-linkedin.ts", "fandi-voice-on-accept.ts", "mkdoc.js",
    "mkdoc-quote.js", "--send", "--dry-run", "--live", "voice-make", "probe", "--consumer x-sample", "build", "publish",
    "-X POST", "--request PATCH", "-d '{}'", "--json '{}'", "--convert-to pdf", "quote.docx",
    "https://ow/api/ext/reply-draft/revise", "/reply-package/approve", "/reply-followup/revise", "/scope-proposal", "/scope-line/split",
    "https://gmail.googleapis.com/gmail/v1/users/me/drafts", "https://services.leadconnectorhq.com/conversations/messages",
    "https://x.leadconnectorhq.com/invoices/1", "mm-api.mjs highlevel POST", "mm-api.mjs ext POST", "POST", "client_reply_drafts",
    "https://api.elevenlabs.io/v1/text-to-speech/a", "-c 'elevenlabs.text_to_speech(x)'", '\'{"schema": "mm.quote.v1"}\'',
    "a@client.com", "rob@massmarket.ai", "&&", ";", "|", "||", "\n", "'", '"', "\\", "(", ")", "ls", "git", "cat", "grep -n x",
  ];
  let matchedCount = 0;
  for (let i = 0; i < 20000; i++) {
    const n = 1 + rnd(9);
    const parts = [];
    for (let j = 0; j < n; j++) {
      let w = vocab[rnd(vocab.length)];
      if (rnd(7) === 0) w = w.toUpperCase();
      parts.push(w);
    }
    const command = parts.join(rnd(3) === 0 ? "" : " ");
    const input = { command };
    if (REAL.skillCheckRulesFor("Bash", input).length > 0) {
      matchedCount++;
      assert.strictEqual(SC.couldMatch(payloadOf("Bash", input)), true, `skipped a call rule matches: ${JSON.stringify(command)}`);
    }
  }
  assert.ok(matchedCount > 500, `the fuzz must reach the rules (${matchedCount})`);
});

function hookWithRealRules(h, body) {
  // A stand-in that says it ran, then the whole bundled hook inside a function never called, so every region
  // RULES_SHA covers is there byte for byte and none of it runs.
  const bundled = BUNDLED.replace(/^#![^\n]*\n/, "");
  fs.writeFileSync(hookFile(h), `// stand-in hook ............................................................\n${body}\nfunction __bundled() {\n${bundled}\n}\n`);
}

test("first look: with the real rules installed, an ordinary call never loads the hook and a guarded one does", () => {
  const h = home();
  hookWithRealRules(h, "process.stdout.write('RAN');");
  const plain = run(h, JSON.stringify(payloadOf("Bash", { command: "ls -la" })));
  assert.strictEqual(plain.status, 0);
  assert.strictEqual(plain.stdout, "", "the hook was loaded for a call no rule can match");
  const cache = JSON.parse(fs.readFileSync(path.join(h, ".claude", "mm-hooks", "state", "skill-check-precheck.json"), "utf8"));
  assert.strictEqual(cache.sha, SC.RULES_SHA);
  const guarded = run(h, JSON.stringify(payloadOf("Bash", { command: "python3 send_package.py --package 1" })));
  assert.strictEqual(guarded.stdout, "RAN");
  // UserPromptSubmit always reaches the hook (its chip lane), whatever the prompt.
  const prompt = run(h, JSON.stringify({ hook_event_name: "UserPromptSubmit", prompt: "ls" }));
  assert.strictEqual(prompt.stdout, "RAN");
});

test("first look: a cache written for other regions is never trusted, so a changed hash never switches the look off", () => {
  const h = home();
  hookWithRealRules(h, "process.stdout.write('RAN');");
  const st = fs.statSync(hookFile(h));
  const cacheFile = path.join(h, ".claude", "mm-hooks", "state", "skill-check-precheck.json");
  fs.mkdirSync(path.dirname(cacheFile), { recursive: true });
  // What an earlier build left: the same file size and mtime, a hash of other regions, and no `rules` key.
  fs.writeFileSync(cacheFile, JSON.stringify({ size: st.size, mtime_ms: st.mtimeMs, sha: "0".repeat(64) }));
  const plain = run(h, JSON.stringify(payloadOf("Bash", { command: "ls -la" })));
  assert.strictEqual(plain.stdout, "", "a stale cache switched the first look off");
  const cache = JSON.parse(fs.readFileSync(cacheFile, "utf8"));
  assert.strictEqual(cache.rules, SC.RULES_SHA);
  assert.strictEqual(cache.sha, SC.RULES_SHA);
  // And a cache for this RULES_SHA that says the hook differs is believed: the full check runs.
  fs.writeFileSync(cacheFile, JSON.stringify({ rules: SC.RULES_SHA, size: st.size, mtime_ms: st.mtimeMs, sha: "none" }));
  assert.strictEqual(run(h, JSON.stringify(payloadOf("Bash", { command: "ls -la" }))).stdout, "RAN");
});

test("first look: a hook whose rules differ in any byte gets the full check on every call", () => {
  const h = home();
  hookWithRealRules(h, "process.stdout.write('RAN');");
  fs.appendFileSync(hookFile(h), "");
  const text = fs.readFileSync(hookFile(h), "utf8").replace('"reply.send_package"', '"reply.send_package2"');
  fs.writeFileSync(hookFile(h), text);
  const r = run(h, JSON.stringify(payloadOf("Bash", { command: "ls -la" })));
  assert.strictEqual(r.stdout, "RAN");
});

test("first look: the hook gets the payload this file read, byte for byte", () => {
  const h = home();
  fs.writeFileSync(
    hookFile(h),
    "// echo hook ........................................................................\nprocess.stdout.write(require('fs').readFileSync(0, 'utf8'));\n",
  );
  const p = JSON.stringify(payloadOf("Bash", { command: "python3 send_package.py é" }));
  const r = run(h, p);
  assert.strictEqual(r.stdout, p);
});
