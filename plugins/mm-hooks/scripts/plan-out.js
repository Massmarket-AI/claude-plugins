#!/usr/bin/env node
// mm-hooks: when a thread stops because the person's Claude plan is out, tells them how to carry it on now on the
// team's Claude credits.
//
// Why (December 2026: a teammate could not close a ticket after his plan ran out). Claude's recommendation, approved by
// Rob on 2026-12-19 ("All right, sounds good. Go ahead"): the person uses their monthly share of the team's API credits,
// up to $10 a day, then returns to their plan when it resets. The gpt-delegation skill's credit-thread.mjs does that in a
// terminal (Claude Code documents that the desktop app ignores the settings it needs). A thread whose plan is out cannot
// say so itself, so this hook does.
//
// How it runs:
//   - StopFailure (matcher rate_limit): the turn ended on "You've hit your session limit · resets 9pm
//     (America/New_York)". The reset time goes to ~/.claude/mm-hooks/state/plan-out-<session>.json. A throttle or a
//     spend limit has other words and is left alone.
//   - UserPromptSubmit: the next message in that thread, while the plan is still out. `credit-thread.mjs --check` says
//     whether this person may use the credits (a plan-only account, no share or a used-up share may not). When they may,
//     that one message is held and its reason gives the command. It is said once per thread per reset: the same message
//     sent again goes through. A prompt no person typed (a background task, a scheduled task, another session) is let
//     through and does not count. On every other prompt this is one look for a file that is not there.
//
// What it never does: start the credits itself, spend, send anything anywhere, or stop a prompt twice. An unattended run
// and a thread already on the credits are left alone, and every error means silence.
"use strict";
const childProcess = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const CHECK_MS = 10000;
const KEEP_MS = 9 * 24 * 60 * 60 * 1000;
const SESSION_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const JUST_BACK_MS = 10 * 60 * 1000;
const SESSION_MS = 5 * 60 * 60 * 1000; // the longest a session limit can still run
// "resets 9pm", "resets Dec 22 at 11am", "resets Mon 12:00am". A Sonnet limit leaves the thread's Opus alone.
const LIMIT_RE = /hit your (?:session|weekly|Opus|\d+-hour) limit · resets (?:([A-Z][a-z]{2}) (?:(\d{1,2}) at )?)?(\d{1,2})(?::(\d{2}))?(am|pm)(?: \(([A-Za-z0-9_+\-/]+)\))?/;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const NOT_TYPED_RE = /^(?:<(?:task-notification|side-sessions-event|cross-session-message|ci-monitor-event|scheduled-task)[\s>]|\[SYSTEM NOTIFICATION|\[mm-(?:link|bridge)\b|\[Massmarket bridge\b|Another Claude session sent a message:)/;

function paths(env = process.env) {
  const claude = path.join(env.MM_HOOK_HOME || os.homedir(), ".claude");
  return {
    hookDir: path.join(claude, "mm-hooks"),
    stateDir: path.join(claude, "mm-hooks", "state"),
    script: path.join(claude, "skills", "gpt-delegation", "scripts", "credit-thread.mjs"),
  };
}

/** The wall clock of `zone` at an instant: { y, mo (0-11), d, h, mi }. */
function wallClock(ms, zone) {
  const p = {};
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date(ms));
  for (const x of parts) p[x.type] = Number(x.value);
  return { y: p.year, mo: p.month - 1, d: p.day, h: p.hour, mi: p.minute };
}

/** The instant a wall clock in `zone` shows this date and time. Days past a month's end roll over. */
function instantOf(y, mo, d, h, mi, zone) {
  const want = Date.UTC(y, mo, d, h, mi);
  let at = want;
  for (let i = 0; i < 2; i++) {
    const w = wallClock(at, zone);
    at += want - Date.UTC(w.y, w.mo, w.d, w.h, w.mi);
  }
  return at;
}

/**
 * When the plan is back (ms), read from Claude Code's own limit message, or null when it is not one, or when that time
 * has just passed: the message can be read moments after the reset it names. PURE.
 */
function resetAt(text, now) {
  const m = LIMIT_RE.exec(String(text || ""));
  if (!m) return null;
  const [, word, date] = m;
  const zone = m[6] || Intl.DateTimeFormat().resolvedOptions().timeZone;
  const hour = (Number(m[3]) % 12) + (m[5] === "pm" ? 12 : 0);
  const at = (y, mo, d) => instantOf(y, mo, d, hour, Number(m[4] || 0), zone);
  const today = wallClock(now, zone);
  let before; // last year's date, last week's day or yesterday
  let first; // this year's, this week's or today
  let next; // the one after
  if (date) {
    const month = MONTHS.indexOf(word);
    if (month < 0) return null;
    before = at(today.y - 1, month, Number(date));
    first = at(today.y, month, Number(date));
    next = at(today.y + 1, month, Number(date));
  } else {
    const day = word ? DAYS.indexOf(word) : 0;
    if (day < 0) return null;
    const ahead = word ? (day - new Date(Date.UTC(today.y, today.mo, today.d)).getUTCDay() + 7) % 7 : 0;
    const step = word ? 7 : 1;
    before = at(today.y, today.mo, today.d + ahead - step);
    first = at(today.y, today.mo, today.d + ahead);
    next = at(today.y, today.mo, today.d + ahead + step);
  }
  if ([before, first].some((t) => t <= now && now - t < JUST_BACK_MS)) return null;
  const until = first > now ? first : next;
  const longest = /hit your session limit/.test(m[0]) ? SESSION_MS : KEEP_MS; // no plan window is longer
  return until - now <= longest ? until : null;
}

/** A path as one argument of the person's terminal, with nothing in it run; null when it cannot be one line. PURE. */
function quoted(text, platform) {
  if (/[\x00-\x1f\x7f]/.test(text)) return null;
  if (platform !== "win32") return `'${text.replace(/'/g, "'\\''")}'`;
  const s = text.replace(/\\$/, "\\\\"); // a last backslash would take the quote with it
  if (/^[\p{L}\p{N} _.:\\/()&+,@=~#-]+$/u.test(s)) return `"${s}"`; // safe in both of Windows' terminals
  if (s.includes("&")) return null; // in cmd.exe single quotes hold nothing, and what follows would run
  return `'${s.replace(/['\u2018\u2019\u201a\u201b]/g, "$&$&")}'`; // PowerShell
}

/** `9:00 PM`, or `Tue, Dec 22, 9:00 PM` on another day, on the person's own clock. PURE. */
function timeWords(at, now, zone) {
  const day = (t) => new Intl.DateTimeFormat("en-CA", { timeZone: zone }).format(new Date(t));
  const date = day(at) === day(now) ? {} : { weekday: "short", month: "short", day: "numeric" };
  return new Intl.DateTimeFormat("en-US", { timeZone: zone, ...date, hour: "numeric", minute: "2-digit" }).format(new Date(at)).replace(/\u202f/g, " ");
}

/** What the person reads. Opus-authored: place it, never edit it. PURE. */
function reasonText({ when, command, opus }) {
  return [
    `${opus ? "Your plan's Opus limit is" : "Your Claude plan is"} out until ${when}. You can carry this thread on now with your share of the team's Claude credits, up to $10 a day.`,
    "Open the Terminal panel and paste this line:",
    command,
    "If the limit card has Auto-continue turned on, turn it off first, so the thread does not run in two places.",
    "When your plan is back, type /exit there and the thread reopens on your plan. Before you use it in the app again, quit and reopen the app.",
    "To wait for your plan instead, send your message again.",
  ].join("\n\n");
}

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (_) {
    return null;
  }
}

function writeJson(file, value) {
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(value), { mode: 0o600 });
  fs.renameSync(tmp, file);
}

/** Removes this hook's own records once they are older than any plan window. */
function sweep(stateDir, now) {
  for (const name of fs.readdirSync(stateDir)) {
    if (!/^plan-out-[0-9a-f-]{36}\.json$/i.test(name)) continue;
    const file = path.join(stateDir, name);
    if (now - fs.statSync(file).mtimeMs > KEEP_MS) fs.unlinkSync(file);
  }
}

/** May this person use the credits now? The skill's script answers by its exit code. */
function mayUseCredits(script, env) {
  const r = childProcess.spawnSync(process.execPath, [script, "--check"], { env, timeout: CHECK_MS, stdio: "ignore", windowsHide: true });
  return !r.error && r.status === 0;
}

/** One hook event. Returns the line to print, or null. */
function handle(payload, { env = process.env, now = Date.now(), check = mayUseCredits, platform = process.platform } = {}) {
  const id = payload && payload.session_id;
  if (!SESSION_RE.test(id || "") || env.MM_UNATTENDED === "1" || env.MM_CREDIT_THREAD === "1") return null;
  const p = paths(env);
  const file = path.join(p.stateDir, `plan-out-${id}.json`);

  if (payload.hook_event_name === "StopFailure") {
    const until = resetAt(payload.last_assistant_message, now) || resetAt(payload.error_details, now);
    if (until === null || !fs.existsSync(p.hookDir)) return null;
    fs.mkdirSync(p.stateDir, { recursive: true });
    sweep(p.stateDir, now);
    const had = readJson(file);
    const opus = /hit your Opus limit/.test(`${payload.last_assistant_message || ""} ${payload.error_details || ""}`);
    if (!had || had.until !== until) writeJson(file, { until, told: false, ...(opus ? { opus } : {}) });
    return null;
  }

  if (payload.hook_event_name !== "UserPromptSubmit") return null;
  const rec = readJson(file);
  if (!rec || rec.told || !(rec.until > now)) return null;
  const typed = String(payload.prompt || "").replace(/^(?:\s*<system-reminder>[\s\S]*?<\/system-reminder>)+/, "").trimStart();
  if (typed.startsWith("/") || NOT_TYPED_RE.test(typed)) return null;
  writeJson(file, { until: rec.until, told: true });
  if (!fs.existsSync(p.script) || !check(p.script, env)) return null;
  const dir = env.CLAUDE_PROJECT_DIR || payload.cwd;
  const script = quoted(p.script, platform);
  const folder = dir ? quoted(dir, platform) : "";
  if (script === null || folder === null) return null;
  const command = `node ${script} --resume ${id}${folder && ` --dir ${folder}`} --until ${new Date(rec.until).toISOString()}`;
  return JSON.stringify({ decision: "block", reason: reasonText({ when: timeWords(rec.until, now), command, opus: rec.opus }) });
}

if (require.main === module) {
  try {
    const line = handle(JSON.parse(fs.readFileSync(0, "utf8")));
    if (line) process.stdout.write(line + "\n");
  } catch (_) {
    // silent: the prompt goes on
  }
}

module.exports = { handle, quoted, reasonText, resetAt, timeWords };
