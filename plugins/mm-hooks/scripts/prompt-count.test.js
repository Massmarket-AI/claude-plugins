// mm-hooks: tests for prompt-count.js (the daily count of approval prompts, sent to OW).
//
//   node --test plugins/mm-hooks/scripts/prompt-count.test.js
//
// Every home here is a temporary directory (MM_HOOK_HOME) with a fabricated Claude app log and send-gate log, and OW is
// a local HTTP server that records what it was sent. Nothing reads or writes this computer's own ~/.claude or app logs.
"use strict";
process.env.TZ = "America/New_York";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const http = require("http");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const pc = require("./prompt-count.js");

const SCRIPT = path.join(__dirname, "prompt-count.js");
const tmp = (prefix) => fs.mkdtempSync(path.join(os.tmpdir(), prefix));
// 2026-12-19 15:00 New York.
const NOW = Date.parse("2026-12-19T20:00:00Z");

const emitted = (local, id, tool, session = "local_11111111-2222-4333-8444-555555555555") =>
  `${local} [info] Emitted tool permission request ${id} for ${tool} in session ${session}`;
const received = (local, id, tool = "Bash", decision = "once") => `${local} [info] Received permission response for ${id}: ${decision} (tool: ${tool})`;
const aborted = (local, id, tool = "Bash") => `${local} [info] Permission request ${id} for ${tool} aborted`;
const ask = (iso, rule) => `${iso} ASK ${rule} :: curl -X POST https://example.test/secret-command --data "do not send this"`;

const APP_LOG = [
  "2026-12-14 09:00:00 [info] Something else entirely", // the oldest log starts before every counted day
  // 2026-12-18 (EST: local 13:54:58 = 18:54:58Z)
  emitted("2026-12-18 13:54:58", "aaaaaaaa-0001", "Bash"),
  received("2026-12-18 13:55:10", "aaaaaaaa-0001"),
  emitted("2026-12-18 14:00:00", "aaaaaaaa-0002", "Bash"),
  aborted("2026-12-18 14:01:00", "aaaaaaaa-0002"),
  emitted("2026-12-18 14:10:00", "aaaaaaaa-0003", "Edit"),
  received("2026-12-18 14:10:05", "aaaaaaaa-0003", "Edit", "always"),
  emitted("2026-12-18 14:20:00", "aaaaaaaa-0004", "mcp__ccd_session__start_session"),
  received("2026-12-18 14:20:30", "aaaaaaaa-0004", "mcp__ccd_session__start_session"),
  emitted("2026-12-18 14:30:00", "aaaaaaaa-0005", "AskUserQuestion"),
  emitted("2026-12-18 14:40:00", "aaaaaaaa-0006", "computer:request_access"),
  received("2026-12-18 14:40:09", "aaaaaaaa-0006", "computer:request_access", "deny"),
  // 2026-12-17
  emitted("2026-12-17 10:00:00", "bbbbbbbb-0001", "Bash"),
  received("2026-12-17 10:00:03", "bbbbbbbb-0001"),
  // today (not complete): never sent
  emitted("2026-12-19 08:00:00", "cccccccc-0001", "Bash"),
].join("\n");

const SEND_GATE_LOG = [
  "2026-12-18T18:54:55.100Z ALLOW gmail-read :: something",
  ask("2026-12-18T18:54:56.316Z", "Client_Email.Send"), // 1.7 s before the 13:54:58 prompt
  ask("2026-12-18T19:00:07.000Z", "package-go"), // 7 s after the 14:00:00 prompt: outside the window
].join("\n");

/** A temporary home with the tracker folder, the token file, the app's logs and the send gate's log. */
function makeHome({ tracker = true, token = "test-token-xyz", appLog = APP_LOG, rotated = null, sendGate = SEND_GATE_LOG, status = null } = {}) {
  const home = tmp("mm-pc-home-");
  const hookDir = path.join(home, ".claude", "mm-hooks");
  if (tracker) fs.mkdirSync(hookDir, { recursive: true });
  if (tracker && token !== null) fs.writeFileSync(path.join(hookDir, "token"), token + "\n");
  if (tracker && sendGate !== null) fs.writeFileSync(path.join(hookDir, "send-gate.log"), sendGate);
  if (tracker && status !== null) fs.writeFileSync(path.join(hookDir, "plugin-sync.json"), JSON.stringify(status));
  if (appLog !== null) {
    const dir = path.join(home, "Library", "Logs", "Claude");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "main.log"), appLog);
    fs.writeFileSync(path.join(dir, "main-window.log"), emitted("2026-12-16 10:00:00", "zzzz", "Bash"));
    if (rotated) fs.writeFileSync(path.join(dir, "main1.log"), rotated);
  }
  return home;
}
const env = (home, extra = {}) => {
  const e = Object.assign({}, process.env, { MM_HOOK_HOME: home, MM_TRACKER_API_BASE: "http://127.0.0.1:9" }, extra);
  for (const k of ["MM_TRACKER_TOKEN", "MM_PROMPT_COUNT"]) if (!(k in extra)) delete e[k];
  return e;
};
const statusOf = (home) => {
  try {
    return JSON.parse(fs.readFileSync(path.join(home, ".claude", "mm-hooks", "plugin-sync.json"), "utf8"));
  } catch (_) {
    return null;
  }
};

/** A local OW: answers `status` (or never, when "hang") and records each request. */
async function fakeOw(status = 200) {
  const requests = [];
  const server = http.createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      requests.push({ method: req.method, url: req.url, auth: req.headers.authorization, body: body ? JSON.parse(body) : null });
      if (status === "hang") return;
      res.writeHead(typeof status === "function" ? status(requests.length) : status, { "content-type": "application/json" });
      res.end('{"ok":true}');
    });
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  return {
    base: `http://127.0.0.1:${server.address().port}`,
    requests,
    close: () => new Promise((r) => { server.closeAllConnections && server.closeAllConnections(); server.close(r); }),
  };
}

test("counting: one prompt per Emitted line; answered when a response for the same id follows", () => {
  const rows = pc.countRows(APP_LOG.split("\n"), SEND_GATE_LOG.split("\n"));
  const find = (day, tool, cause) => rows.find((r) => r.day === day && r.tool === tool && r.cause === cause);
  assert.deepEqual(find("2026-12-18", "Bash", "client-email-send"), { day: "2026-12-18", tool: "Bash", cause: "client-email-send", prompts: 1, answered: 1, unanswered: 0 });
  // aborted, and the ASK 7 s later is outside the window: Claude Code's own prompt, unanswered
  assert.deepEqual(find("2026-12-18", "Bash", "claude-code"), { day: "2026-12-18", tool: "Bash", cause: "claude-code", prompts: 1, answered: 0, unanswered: 1 });
  assert.equal(find("2026-12-18", "Edit", "claude-code").answered, 1);
  assert.deepEqual(find("2026-12-18", "mcp__ccd_session__start_session", "session-card"), { day: "2026-12-18", tool: "mcp__ccd_session__start_session", cause: "session-card", prompts: 1, answered: 1, unanswered: 0 });
  assert.deepEqual(find("2026-12-18", "AskUserQuestion", "question"), { day: "2026-12-18", tool: "AskUserQuestion", cause: "question", prompts: 1, answered: 0, unanswered: 1 });
  // a deny is still an answer
  assert.equal(find("2026-12-18", "computer:request_access", "app-grant").answered, 1);
  assert.equal(find("2026-12-17", "Bash", "claude-code").prompts, 1);
  assert.equal(find("2026-12-19", "Bash", "claude-code").prompts, 1);
  assert.equal(rows.reduce((n, r) => n + r.prompts, 0), 8);
  for (const r of rows) assert.equal(r.answered + r.unanswered, r.prompts);
});

test("the send-gate window: from 6 seconds before the prompt to 2 seconds after, compared in UTC", () => {
  const prompt = (sec) => [emitted(`2026-12-18 13:00:${sec}`, "id-" + sec, "Bash")];
  const gate = (iso) => [ask(iso, "discord-message")];
  const cause = (sec, iso) => pc.countRows(prompt(sec), gate(iso))[0].cause;
  assert.equal(cause("10", "2026-12-18T18:00:04.000Z"), "discord-message"); // 6 s before
  assert.equal(cause("10", "2026-12-18T18:00:03.999Z"), "claude-code"); // just past 6 s before
  assert.equal(cause("10", "2026-12-18T18:00:12.000Z"), "discord-message"); // 2 s after
  assert.equal(cause("10", "2026-12-18T18:00:12.001Z"), "claude-code"); // just past 2 s after
  // the nearest ASK wins when two are in the window
  const two = [ask("2026-12-18T18:00:05.000Z", "far-rule"), ask("2026-12-18T18:00:09.500Z", "near-rule")];
  assert.equal(pc.countRows(prompt("10"), two)[0].cause, "near-rule");
  // the tool's own cause beats a send-gate ASK in the window (2026-12-19: an ASK in another thread must not relabel a card)
  assert.equal(pc.countRows([emitted("2026-12-18 13:00:10", "s1", "mcp__ccd_session__start_session")], gate("2026-12-18T18:00:09.000Z"))[0].cause, "session-card");
});

test("a rule id as a cause: lower-cased, outside [a-z0-9-] made -, at most 60", () => {
  assert.equal(pc.causeOfRule("Client_Email.Send"), "client-email-send");
  assert.equal(pc.causeOfRule("x".repeat(80)), "x".repeat(60));
  assert.equal(pc.causeOfRule("gmail/send:BARE"), "gmail-send-bare");
  assert.match(pc.causeOfRule("ÄÖ rule"), /^[a-z0-9-]{1,60}$/);
});

test("a tool name OW would refuse is made safe, so a day is never refused forever", () => {
  assert.equal(pc.safeTool("mcp__ccd_session__start_session"), "mcp__ccd_session__start_session");
  assert.equal(pc.safeTool("computer:request_access"), "computer:request_access");
  assert.equal(pc.safeTool("mcp__My Server__do it"), "mcp__My_Server__do_it");
  assert.equal(pc.safeTool("a".repeat(130)).length, 120);
});

test("the day is the New York day of the prompt's local time", () => {
  const saved = process.env.TZ;
  try {
    process.env.TZ = "America/Los_Angeles";
    // 22:30 in Los Angeles is 01:30 the next day in New York
    const rows = pc.countRows([emitted("2026-12-17 22:30:00", "la-1", "Bash")], []);
    assert.equal(rows[0].day, "2026-12-18");
    process.env.TZ = "Europe/London";
    // 03:00 in London is 22:00 the day before in New York
    assert.equal(pc.countRows([emitted("2026-12-18 03:00:00", "uk-1", "Bash")], [])[0].day, "2026-12-17");
  } finally {
    process.env.TZ = saved;
  }
});

test("complete days only: before today (New York), within 40 days, not already sent", () => {
  const rows = ["2026-12-19", "2026-12-18", "2026-12-17", "2026-11-09", "2026-11-08"].map((day) => ({ day, tool: "Bash", cause: "claude-code", prompts: 1, answered: 1, unanswered: 0 }));
  assert.deepEqual(pc.rowsToSend(rows, [], NOW).map((r) => r.day), ["2026-12-18", "2026-12-17", "2026-11-09"]);
  assert.deepEqual(pc.rowsToSend(rows, ["2026-12-17"], NOW).map((r) => r.day), ["2026-12-18", "2026-11-09"]);
  // 23:30 New York is still the 19th though UTC is the 20th
  assert.deepEqual(pc.rowsToSend(rows, [], Date.parse("2026-12-20T04:30:00Z")).map((r) => r.day), ["2026-12-18", "2026-12-17", "2026-11-09"]);
});

test("batches hold whole days, at most 500 rows each", () => {
  const rows = [];
  for (let d = 1; d <= 3; d++) for (let i = 0; i < 200; i++) rows.push({ day: `2026-12-0${d}`, tool: `T${i}`, cause: "claude-code", prompts: 1, answered: 1, unanswered: 0 });
  const b = pc.batches(rows);
  assert.deepEqual(b.map((x) => x.days), [["2026-12-01", "2026-12-02"], ["2026-12-03"]]);
  assert.deepEqual(b.map((x) => x.rows.length), [400, 200]);
});

test("sent_days keeps the latest 45, unique and sorted", () => {
  const days = Array.from({ length: 50 }, (_, i) => pc.addDays("2026-10-01", i));
  const merged = pc.mergeSentDays(days.slice(0, 30), days.slice(25).concat(["not-a-day"]));
  assert.equal(merged.length, 45);
  assert.equal(merged[44], days[49]);
  assert.equal(merged[0], days[5]);
});

test("the run: sends the complete days, counts only, with the tracker token; a 2xx records them as sent", async () => {
  const ow = await fakeOw(200);
  try {
    const home = makeHome();
    const result = await pc.runChild(env(home, { MM_TRACKER_API_BASE: ow.base + "/" }), "darwin", NOW);
    assert.equal(ow.requests.length, 1);
    const req = ow.requests[0];
    assert.equal(req.method, "POST");
    assert.equal(req.url, "/api/ext/approval-prompts");
    assert.equal(req.auth, "Bearer test-token-xyz");
    assert.deepEqual(Object.keys(req.body).sort(), ["hook_version", "rows"]);
    assert.match(req.body.hook_version, /^\d+\.\d+\.\d+$/);
    assert.deepEqual([...new Set(req.body.rows.map((r) => r.day))].sort(), ["2026-12-17", "2026-12-18"]);
    for (const r of req.body.rows) assert.deepEqual(Object.keys(r).sort(), ["answered", "cause", "day", "prompts", "tool", "unanswered"]);
    // ⛔ nothing but counts: no command, path, session id, request id or message
    const sent = JSON.stringify(req.body);
    for (const bad of ["aaaaaaaa", "local_", "secret-command", "curl", "do not send", "/Users", "Something else", "test-token"]) assert.ok(!sent.includes(bad), bad);
    const rec = statusOf(home).approval_prompts;
    assert.deepEqual(rec.sent_days, ["2026-12-17", "2026-12-18"]);
    assert.match(rec.result, /^sent 2 days/);
    assert.equal(result, rec.result);
    // a later run the same day sends nothing again
    await pc.runChild(env(home, { MM_TRACKER_API_BASE: ow.base }), "darwin", NOW + 3600 * 1000);
    assert.equal(ow.requests.length, 1);
    assert.equal(statusOf(home).approval_prompts.result, "nothing to send");
    // the next day, only the day that has since ended
    await pc.runChild(env(home, { MM_TRACKER_API_BASE: ow.base }), "darwin", NOW + 21 * 3600 * 1000);
    assert.equal(ow.requests.length, 2);
    assert.deepEqual([...new Set(ow.requests[1].body.rows.map((r) => r.day))], ["2026-12-19"]);
    assert.deepEqual(statusOf(home).approval_prompts.sent_days, ["2026-12-17", "2026-12-18", "2026-12-19"]);
  } finally {
    await ow.close();
  }
});

test("the rotated logs are read too, and main-window.log is not", async () => {
  const ow = await fakeOw(200);
  try {
    const rotated = ["2026-12-14 08:00:00 [info] App started", emitted("2026-12-15 10:00:00", "old-1", "Bash")].join("\n");
    const home = makeHome({ rotated });
    await pc.runChild(env(home, { MM_TRACKER_API_BASE: ow.base }), "darwin", NOW);
    const days = [...new Set(ow.requests[0].body.rows.map((r) => r.day))].sort();
    assert.deepEqual(days, ["2026-12-15", "2026-12-17", "2026-12-18"]);
    assert.ok(!days.includes("2026-12-16"));
  } finally {
    await ow.close();
  }
});

test("503 (the table not there yet) keeps the days for the next run, with one result line", async () => {
  const ow = await fakeOw(503);
  try {
    const home = makeHome();
    await pc.runChild(env(home, { MM_TRACKER_API_BASE: ow.base }), "darwin", NOW);
    assert.equal(ow.requests.length, 1, "never retried in a loop");
    const rec = statusOf(home).approval_prompts;
    assert.deepEqual(rec.sent_days, []);
    assert.match(rec.result, /^http 503/);
  } finally {
    await ow.close();
  }
});

test("the token from MM_TRACKER_TOKEN wins over the token file", async () => {
  const ow = await fakeOw(200);
  try {
    const home = makeHome();
    await pc.runChild(env(home, { MM_TRACKER_API_BASE: ow.base, MM_TRACKER_TOKEN: "env-token" }), "darwin", NOW);
    assert.equal(ow.requests[0].auth, "Bearer env-token");
  } finally {
    await ow.close();
  }
});

test("no token: nothing sent, no_token recorded", async () => {
  const ow = await fakeOw(200);
  try {
    const home = makeHome({ token: null });
    await pc.runChild(env(home, { MM_TRACKER_API_BASE: ow.base }), "darwin", NOW);
    assert.equal(ow.requests.length, 0);
    assert.equal(statusOf(home).approval_prompts.result, "no_token");
  } finally {
    await ow.close();
  }
});

test("no app log (Linux, or none yet): no_app_log recorded, nothing sent", async () => {
  const ow = await fakeOw(200);
  try {
    const home = makeHome({ appLog: null });
    await pc.runChild(env(home, { MM_TRACKER_API_BASE: ow.base }), "darwin", NOW);
    assert.equal(statusOf(home).approval_prompts.result, "no_app_log");
    const linux = makeHome();
    await pc.runChild(env(linux, { MM_TRACKER_API_BASE: ow.base }), "linux", NOW);
    assert.equal(statusOf(linux).approval_prompts.result, "no_app_log");
    assert.equal(ow.requests.length, 0);
  } finally {
    await ow.close();
  }
});

test("Windows: the logs under %APPDATA%\\Claude\\logs", async () => {
  const ow = await fakeOw(200);
  try {
    const home = makeHome({ appLog: null });
    const appdata = tmp("mm-pc-appdata-");
    fs.mkdirSync(path.join(appdata, "Claude", "logs"), { recursive: true });
    fs.writeFileSync(path.join(appdata, "Claude", "logs", "main.log"), APP_LOG);
    await pc.runChild(env(home, { MM_TRACKER_API_BASE: ow.base, APPDATA: appdata }), "win32", NOW);
    assert.equal(ow.requests.length, 1);
    assert.match(statusOf(home).approval_prompts.result, /^sent 2 days/);
  } finally {
    await ow.close();
  }
});

test("a POST that never answers ends at its deadline", async () => {
  const ow = await fakeOw("hang");
  try {
    const started = Date.now();
    const r = await pc.postJson(ow.base + "/api/ext/approval-prompts", "t", { rows: [] }, 300);
    assert.deepEqual(r, { error: "timeout" });
    assert.ok(Date.now() - started < 2000);
    assert.deepEqual(await pc.postJson("http://127.0.0.1:9/x", "t", {}, 1000), { error: "network" });
  } finally {
    await ow.close();
  }
});

test("the SessionStart step: at most once every 20 hours, claimed in plugin-sync.json, off with MM_PROMPT_COUNT=0", () => {
  const noTracker = makeHome({ tracker: false });
  assert.equal(pc.fastPath(env(noTracker), NOW), false);
  const off = makeHome();
  assert.equal(pc.fastPath(env(off, { MM_PROMPT_COUNT: "0" }), NOW), false);
  assert.equal(statusOf(off), null);
  const recent = makeHome({ status: { plugin: "mm-hooks", approval_prompts: { at: new Date(NOW - 19 * 3600 * 1000).toISOString(), sent_days: ["2026-12-17"], result: "sent 1 days, 3 rows" } } });
  assert.equal(pc.fastPath(env(recent), NOW), false);
  const due = makeHome({ appLog: null, status: { plugin: "mm-hooks", approval_prompts: { at: new Date(NOW - 20 * 3600 * 1000).toISOString(), sent_days: ["2026-12-17"], result: "x" } } });
  assert.equal(pc.fastPath(env(due), NOW), true);
  const s = statusOf(due);
  assert.equal(s.plugin, "mm-hooks", "other parts of plugin-sync.json are kept");
  assert.equal(s.approval_prompts.at, new Date(NOW).toISOString());
  assert.deepEqual(s.approval_prompts.sent_days, ["2026-12-17"]);
  // a second session starting right after does not start another run
  assert.equal(pc.fastPath(env(due), NOW + 1000), false);
});

// The pretend home is a Mac's, and the command line takes no platform, so the child is told it is on one: this runs on Linux too.
const AS_MAC = 'data:text/javascript,Object.defineProperty(process,"platform",{value:"darwin"})';
test("--dry-run prints the rows it would send and sends and writes nothing", async () => {
  const ow = await fakeOw(200);
  try {
    const home = makeHome();
    const r = spawnSync(process.execPath, ["--import", AS_MAC, SCRIPT, "--dry-run"], { env: env(home, { MM_TRACKER_API_BASE: ow.base, TZ: "America/New_York" }), encoding: "utf8" });
    assert.equal(r.status, 0);
    const lines = r.stdout.trim().split("\n").map((l) => JSON.parse(l));
    assert.ok(lines.length >= 1);
    for (const row of lines) assert.deepEqual(Object.keys(row).sort(), ["answered", "cause", "day", "prompts", "tool", "unanswered"]);
    assert.ok(!r.stdout.includes("test-token"));
    assert.equal(ow.requests.length, 0);
    assert.equal(statusOf(home), null);
  } finally {
    await ow.close();
  }
});

test("hooks.json runs it from SessionStart with a 10 second timeout", () => {
  const hooks = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "hooks", "hooks.json"), "utf8"));
  const found = hooks.hooks.SessionStart.flatMap((e) => e.hooks).find((h) => /prompt-count\.js/.test(h.command));
  assert.ok(found);
  assert.equal(found.timeout, 10);
});

test("the day the oldest log starts on is only part of a day and is never sent", async () => {
  const ow = await fakeOw(200);
  try {
    // main1.log (the oldest) starts at 19:11 on 12-15: that day's earlier lines were rotated away.
    const rotated = [emitted("2026-12-15 19:11:28", "old-1", "Bash"), emitted("2026-12-16 09:00:00", "old-2", "Bash")].join("\n");
    const home = makeHome({ rotated });
    await pc.runChild(env(home, { MM_TRACKER_API_BASE: ow.base }), "darwin", NOW);
    const days = [...new Set(ow.requests[0].body.rows.map((r) => r.day))].sort();
    assert.ok(!days.includes("2026-12-15"), "the partial first day is not sent");
    assert.ok(days.includes("2026-12-16"));
    assert.equal(pc.firstLogDay(["no time here", "2026-12-15 19:11:28 [info] x"]), "2026-12-15");
  } finally {
    await ow.close();
  }
});

test("a tool with its own cause keeps it, and only a tool the send gate judges takes a gate rule", () => {
  const asks = pc.parseSendGateLog([ask("2026-12-18T18:54:56.316Z", "discord-message")]);
  const at = new Date(2026, 11, 18, 13, 54, 58).getTime();
  assert.equal(pc.causeFor({ ms: at, tool: "mcp__ccd_session__start_session" }, asks), "session-card");
  assert.equal(pc.causeFor({ ms: at, tool: "Edit" }, asks), "claude-code");
  assert.equal(pc.causeFor({ ms: at, tool: "Bash" }, asks), "discord-message");
  assert.equal(pc.causeFor({ ms: at, tool: "mcp__Beeper_Desktop__send_message" }, asks), "discord-message");
});
