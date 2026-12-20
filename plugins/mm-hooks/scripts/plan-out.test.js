// mm-hooks: tests for plan-out.js.
//
//   node --test plugins/mm-hooks/scripts/plan-out.test.js
//
// Every home here is a temporary directory (MM_HOOK_HOME), and the skill's script is a stand-in: nothing reaches the
// network, and nothing is spent.
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const SCRIPT = path.join(__dirname, "plan-out.js");
const { handle, quoted, resetAt, timeWords } = require("./plan-out.js");
const ID = "11111111-2222-4333-8444-555555555555";
const NY = "America/New_York";
const at = (iso) => Date.parse(iso);
const NOW = at("2026-12-19T19:30:00-05:00");

function makeHome({ checkExit = 0, skill = true, tracker = true } = {}) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "mm-plan-out-"));
  if (tracker) fs.mkdirSync(path.join(home, ".claude", "mm-hooks"), { recursive: true });
  if (skill) {
    const dir = path.join(home, ".claude", "skills", "gpt-delegation", "scripts");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "credit-thread.mjs"), `process.exit(process.argv[2] === "--check" ? ${checkExit} : 9);\n`);
  }
  return home;
}
const env = (home, more = {}) => ({ MM_HOOK_HOME: home, CLAUDE_PROJECT_DIR: "/work/my project", ...more });
const failed = (text, more = {}) => ({ hook_event_name: "StopFailure", session_id: ID, error: "rate_limit", last_assistant_message: text, ...more });
const prompt = (text = "carry on", more = {}) => ({ hook_event_name: "UserPromptSubmit", session_id: ID, prompt: text, cwd: "/elsewhere", ...more });
const LIMIT = "You've hit your session limit · resets 9pm (America/New_York)";
const stateFile = (home) => path.join(home, ".claude", "mm-hooks", "state", `plan-out-${ID}.json`);

test("the reset time, in every wording seen on real machines", () => {
  const r = (text, now = NOW) => {
    const v = resetAt(text, now);
    return v === null ? null : new Date(v).toISOString();
  };
  assert.equal(r(LIMIT), "2026-12-20T02:00:00.000Z");
  assert.equal(r("You've hit your session limit · resets 9:40pm (America/New_York)"), "2026-12-20T02:40:00.000Z");
  assert.equal(r("You've hit your 5-hour limit · resets 1:10am (America/New_York)"), "2026-12-20T06:10:00.000Z");
  assert.equal(r("You've hit your weekly limit · resets Dec 22 at 11am (America/New_York)"), "2026-12-22T16:00:00.000Z");
  assert.equal(r("You've hit your weekly limit · resets Dec 22 at 9pm (America/Denver) · out of usage credits"), "2026-12-23T04:00:00.000Z");
  assert.equal(r("You've hit your weekly limit · resets Jan 2 at 12am (America/New_York)", at("2026-12-30T12:00:00-05:00")), "2027-01-02T05:00:00.000Z");
  assert.equal(r("You've hit your Opus limit · resets 9pm (America/New_York)"), "2026-12-20T02:00:00.000Z");
  // a weekday: Dec 19, 2026 is a Saturday
  assert.equal(r("You've hit your weekly limit · resets Mon 12:00am (America/New_York)"), "2026-12-21T05:00:00.000Z");
  assert.equal(r("You've hit your weekly limit · resets Sat 9pm (America/New_York)"), "2026-12-20T02:00:00.000Z");
  assert.equal(r("You've hit your weekly limit · resets Sat 9am (America/New_York)"), "2026-12-26T14:00:00.000Z");
  assert.equal(r("You've hit your session limit · resets 11am (Asia/Dhaka)"), "2026-12-20T05:00:00.000Z");
  // the night the clocks go forward (Mar 14, 2027) and the last day of a month
  assert.equal(r("You've hit your session limit · resets 4am (America/New_York)", at("2027-03-13T23:00:00-05:00")), "2027-03-14T08:00:00.000Z");
  assert.equal(r("You've hit your session limit · resets 1am (America/New_York)", at("2026-12-31T22:00:00-05:00")), "2027-01-01T06:00:00.000Z");
});

test("a message read moments after the reset it names, or long after, is not a limit", () => {
  for (const [text, now] of [
    [LIMIT, "2026-12-19T21:00:00-05:00"],
    [LIMIT, "2026-12-19T21:00:04-05:00"],
    ["You've hit your weekly limit · resets Dec 22 at 11am (America/New_York)", "2026-12-22T11:00:30-05:00"],
    ["You've hit your weekly limit · resets Dec 22 at 11am (America/New_York)", "2026-12-23T11:00:00-05:00"],
    ["You've hit your weekly limit · resets Mon 12:00am (America/New_York)", "2026-12-21T00:05:00-05:00"],
    // read just after midnight, the reset just before it
    ["You've hit your session limit · resets 11:58pm (America/New_York)", "2026-12-20T00:03:00-05:00"],
    ["You've hit your weekly limit · resets Sat 11:58pm (America/New_York)", "2026-12-20T00:03:00-05:00"],
    ["You've hit your weekly limit · resets Dec 31 at 11:58pm (America/New_York)", "2027-01-01T00:03:00-05:00"],
    // a session limit runs five hours at most: this one was read hours late
    ["You've hit your session limit · resets 9am (America/New_York)", "2026-12-19T19:30:00-05:00"],
  ]) {
    assert.equal(resetAt(text, at(now)), null, `${text} at ${now}`);
  }
});

test("a throttle, a spend limit and any other words are not a plan limit", () => {
  for (const text of ["API Error: Rate limit reached", "You've hit your org's monthly spend limit · run /usage-credits to raise it", "429 Too Many Requests", "You've hit your Sonnet limit · resets 3:45pm", "You've hit your weekly limit · resets Foo 9pm", "", undefined]) {
    assert.equal(resetAt(text, NOW), null);
  }
});

test("the time is said on the person's own clock, with the day only when it is another day", () => {
  assert.equal(timeWords(at("2026-12-20T02:00:00Z"), NOW, NY), "9:00 PM");
  assert.equal(timeWords(at("2026-12-22T16:00:00Z"), NOW, NY), "Tue, Dec 22, 11:00 AM");
  assert.equal(timeWords(at("2026-12-20T02:00:00Z"), NOW, "Asia/Dhaka"), "8:00 AM");
});

test("a plan limit, then the next message: held once with the command, and the same message again goes through", () => {
  const home = makeHome();
  const o = { env: env(home), now: NOW, platform: "darwin" };
  assert.equal(handle(prompt(), o), null);
  assert.equal(handle(failed(LIMIT), o), null);
  const out = JSON.parse(handle(prompt(), o));
  assert.equal(out.decision, "block");
  const script = path.join(home, ".claude", "skills", "gpt-delegation", "scripts", "credit-thread.mjs");
  assert.ok(out.reason.includes(`\n\nnode '${script}' --resume ${ID} --dir '/work/my project' --until 2026-12-20T02:00:00.000Z\n\n`));
  assert.equal(handle(prompt(), o), null);
  // the second message met the same limit: still said only once
  handle(failed(LIMIT), { ...o, now: NOW + 60000 });
  assert.equal(handle(prompt(), { ...o, now: NOW + 120000 }), null);
  // the next limit, after the reset, is a new one
  const later = at("2026-12-20T09:00:00-05:00");
  handle(failed("You've hit your session limit · resets 1pm (America/New_York)"), { ...o, now: later });
  assert.ok(handle(prompt(), { ...o, now: later }));
});

test("a folder's name is never run: one argument in a real shell, and by PowerShell's rules", () => {
  for (const name of ["/a/it's here", "/a/$(touch x)", "/a/`id`", '/a/say "hi"', "/a/$HOME", "/a/back\\slash", "/a/100% ünï"]) {
    for (const shell of ["/bin/sh", "/bin/zsh", "/bin/bash"].filter((s) => fs.existsSync(s))) {
      const r = spawnSync(shell, ["-c", `printf %s ${quoted(name, "linux")}`], { encoding: "utf8" });
      assert.deepEqual([r.stdout, r.stderr], [name, ""]);
    }
  }
  const win = (s) => quoted(s, "win32");
  assert.equal(win("C:\\Users\\José (work)\\my project"), '"C:\\Users\\José (work)\\my project"');
  assert.equal(win("D:\\"), '"D:\\\\"');
  assert.equal(win("C:\\$(calc)"), "'C:\\$(calc)'");
  assert.equal(win("C:\\R&D"), '"C:\\R&D"');
  assert.equal(win("C:\\it's R&calc"), null);
  assert.equal(win("C:\\`a` %PATH%"), "'C:\\`a` %PATH%'");
  assert.equal(win("C:\\it's \u2019 \u201cx\u201d"), "'C:\\it''s \u2019\u2019 \u201cx\u201d'");
  for (const platform of ["darwin", "win32"]) assert.equal(quoted("/a/two\nlines", platform), null);
  const home = makeHome();
  const o = { env: env(home, { CLAUDE_PROJECT_DIR: "/a/two\nlines" }), now: NOW };
  handle(failed(LIMIT), o);
  assert.equal(handle(prompt(), o), null);
});

test("a prompt no person typed goes through, and the person's next one is still told", () => {
  const home = makeHome();
  const o = { env: env(home), now: NOW };
  handle(failed(LIMIT), o);
  const note = "<system-reminder>\nnow\n</system-reminder>\n\n";
  for (const text of ["<task-notification>\n<task-id>a", "<side-sessions-event>x", '<cross-session-message from="a">', "<ci-monitor-event>", '<scheduled-task name="a" file="b">', "[SYSTEM NOTIFICATION - NOT USER INPUT]", `[mm-link ${ID}] x`, "[mm-bridge] x", "Another Claude session sent a message:\nx", `${note}${note}<task-notification>`]) {
    assert.equal(handle(prompt(text), o), null, text);
  }
  assert.ok(handle(prompt(`${note}carry on`), o));
});

test("an Opus limit is called that: the plan's other models still work", () => {
  for (const [name, words] of [["Opus", /^Your plan's Opus limit is out until 9:00 PM\. /], ["session", /^Your Claude plan is out until /]]) {
    const home = makeHome();
    const o = { env: env(home, { TZ: NY }), now: NOW };
    handle(failed(`You've hit your ${name} limit · resets 9pm (America/New_York)`), o);
    assert.match(JSON.parse(handle(prompt(), o)).reason, words);
  }
});

test("silent: the plan is back, a slash command, another thread, no credits for this person, no skill", () => {
  const o = (home, now = NOW) => ({ env: env(home), now });
  let home = makeHome();
  handle(failed(LIMIT), o(home));
  assert.equal(handle(prompt(), o(home, at("2026-12-19T21:00:00-05:00"))), null);
  assert.equal(handle(prompt(" /usage"), o(home)), null);
  assert.equal(handle(prompt("hi", { session_id: "99999999-2222-4333-8444-555555555555" }), o(home)), null);
  assert.ok(handle(prompt(), o(home)));
  for (const opts of [{ checkExit: 3 }, { skill: false }]) {
    home = makeHome(opts);
    handle(failed(LIMIT), o(home));
    assert.equal(handle(prompt(), o(home)), null);
  }
});

test("an unattended run, a thread on the credits and a machine with no tracker write nothing", () => {
  for (const more of [{ MM_UNATTENDED: "1" }, { MM_CREDIT_THREAD: "1" }]) {
    const home = makeHome();
    handle(failed(LIMIT), { env: env(home, more), now: NOW });
    assert.equal(fs.existsSync(stateFile(home)), false);
  }
  const bare = makeHome({ tracker: false });
  handle(failed(LIMIT), { env: env(bare), now: NOW });
  assert.equal(fs.existsSync(path.join(bare, ".claude", "mm-hooks")), false);
});

test("a session id that is not one never becomes a file name", () => {
  const home = makeHome();
  assert.equal(handle(failed(LIMIT, { session_id: "../../x" }), { env: env(home), now: NOW }), null);
  assert.equal(fs.existsSync(path.join(home, ".claude", "mm-hooks", "state")), false);
});

test("old records go, and only this hook's own", () => {
  const home = makeHome();
  const dir = path.join(home, ".claude", "mm-hooks", "state");
  fs.mkdirSync(dir);
  const old = new Date(NOW - 10 * 86400000);
  for (const name of ["plan-out-99999999-2222-4333-8444-555555555555.json", "usage-portions.json"]) {
    fs.writeFileSync(path.join(dir, name), "{}");
    fs.utimesSync(path.join(dir, name), old, old);
  }
  handle(failed(LIMIT), { env: env(home), now: NOW });
  assert.deepEqual(fs.readdirSync(dir).sort(), [`plan-out-${ID}.json`, "usage-portions.json"]);
});

test("the program, as Claude Code runs it: event on stdin, one JSON line or nothing, always exit 0", () => {
  const home = makeHome();
  const run = (input) => spawnSync(process.execPath, [SCRIPT], { input, encoding: "utf8", env: { PATH: process.env.PATH, ...env(home) } });
  const soon = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", hour: "numeric", hour12: true }).format(new Date(Date.now() + 2 * 3600000)).replace(/\s/g, "").toLowerCase();
  const first = run(JSON.stringify(failed(`You've hit your session limit · resets ${soon} (UTC)`)));
  assert.deepEqual([first.status, first.stdout, first.stderr], [0, "", ""]);
  const second = run(JSON.stringify(prompt()));
  assert.equal(second.status, 0);
  assert.equal(JSON.parse(second.stdout).decision, "block");
  for (const bad of ["", "{", "null", "[]"]) {
    const r = run(bad);
    assert.deepEqual([r.status, r.stdout, r.stderr], [0, "", ""]);
  }
});

test("hooks.json runs it on both events", () => {
  const { hooks } = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "hooks", "hooks.json"), "utf8"));
  const runs = (event) => hooks[event].filter((g) => g.hooks.some((h) => h.command.includes("scripts/plan-out.js")));
  assert.equal(runs("StopFailure")[0].matcher, "rate_limit");
  assert.equal(runs("UserPromptSubmit").length, 1);
});
