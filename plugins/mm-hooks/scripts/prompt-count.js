#!/usr/bin/env node
// mm-hooks: once a day, counts the approval prompts the Claude desktop app showed on this computer, per New York day,
// tool and cause, and sends the counts to OW (POST /api/ext/approval-prompts).
//
// Why (Rob, 2026-12-18: "Build both here"): on Rob's Mac the desktop app logged 863 approval prompts in 8 days
// (2026-12-10 to 12-18), and 244 were the send gate asking about commands that sent nothing. Teammates run the same gate
// and the same app, but their logs stay on their own Macs, so nobody could count their prompts. Now each machine reports
// a daily count. Counts only, like the worklog hook's token-usage report.
//
// How it runs:
//   - As a SessionStart step it reads plugin-sync.json and returns at once. Nothing happens unless the worklog hook is
//     installed (~/.claude/mm-hooks exists), MM_PROMPT_COUNT is not 0, and the last run started 20 hours ago or more.
//     Then it claims the run in plugin-sync.json (`approval_prompts.at`), starts itself again detached (--child) and
//     exits. The session never waits for it.
//   - The child reads the app's logs: on macOS ~/Library/Logs/Claude/main.log and its rotations main1.log ... main4.log;
//     on Windows the same names under %APPDATA%\Claude\logs\. No such log: it records `no_app_log` and stops. It also
//     reads the send gate's ~/.claude/mm-hooks/send-gate.log (its ASK lines' time and rule id only).
//   - One prompt per "Emitted tool permission request <id> for <tool>" line. Answered when a "Received permission
//     response for <id>" line exists for the same id; otherwise unanswered (aborted, or never answered). The day is the
//     New York day of the prompt's local time. The cause: session-card (mcp__ccd_session__start_session), question
//     (AskUserQuestion), app-grant (computer:request_access); else, for a tool the send gate judges (Bash, PowerShell,
//     Monitor, Workflow, mcp__*), the gate's rule id when it logged an ASK from 6 seconds before to 2 seconds after the
//     prompt (the gate is a PreToolUse hook; the app shows its prompt 0 to 6 seconds later); else claude-code (Claude
//     Code's own permission prompt).
//   - It sends complete days only: before today (New York), within the last 40 days, not already sent, and after the
//     day the oldest log starts on (the app rotated that day's earlier lines away, so it is only part of a day). The URL and
//     the tracker token are the worklog hook's own (MM_TRACKER_API_BASE / MM_TRACKER_TOKEN, then
//     ~/.claude/mm-hooks/token). A 2xx answer adds the days to `approval_prompts.sent_days` (the last 45 kept); any
//     other answer, a network error or the 5-second timeout keeps them for the next run. It never retries in a loop.
//   - `node prompt-count.js --dry-run` prints the rows it would send and sends and writes nothing.
//
// ⛔ Only the day, the tool name, the cause and the three counts leave this computer: never a command, a path, a
// session id, a request id or any message text. The request id is used here only to pair a prompt with its answer.
//
// It never prints (but --dry-run), never blocks or fails the session: every error is swallowed into one `result` line.
"use strict";
const childProcess = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { updateStatus } = require("./plugin-status");

const OFF_RE = /^(0|false|no|off)$/i;
/** The child runs at most once in this long. */
const THROTTLE_MS = 20 * 60 * 60 * 1000;
/** A day older than this many days before today (New York) is never sent (OW refuses it). */
const MAX_DAYS_BACK = 40;
/** sent_days keeps this many of the latest days. */
const SENT_DAYS_KEPT = 45;
/** One POST's deadline. */
const POST_TIMEOUT_MS = 5000;
/** At most this many rows per POST (OW's limit). */
const MAX_ROWS_PER_POST = 500;
/** The send gate's ASK counts for a prompt from this long before it to this long after it. */
const ASK_BEFORE_MS = 6000;
const ASK_AFTER_MS = 2000;

const LOG_NAME_RE = /^main\d*\.log$/;
const EMITTED_RE = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2}) .*Emitted tool permission request (\S+) for (\S+)/;
const RECEIVED_RE = /Received permission response for ([^\s:]+):/;
const ASK_RE = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z) ASK (\S+)/;
const TOOL_CAUSES = {
  mcp__ccd_session__start_session: "session-card",
  AskUserQuestion: "question",
  "computer:request_access": "app-grant",
};

function paths(env = process.env, platform = process.platform) {
  const home = env.MM_HOOK_HOME || os.homedir();
  const hookDir = path.join(home, ".claude", "mm-hooks");
  let logDir = null;
  if (platform === "darwin") logDir = path.join(home, "Library", "Logs", "Claude");
  else if (platform === "win32") logDir = path.join(env.APPDATA || path.join(home, "AppData", "Roaming"), "Claude", "logs");
  return {
    home,
    hookDir,
    logDir,
    statusFile: path.join(hookDir, "plugin-sync.json"),
    sendGateLog: path.join(hookDir, "send-gate.log"),
    tokenFile: path.join(hookDir, "token"),
  };
}

/** The worklog hook's base URL (worklog-hook.js API_BASE). */
function apiBase(env = process.env) {
  return (env.MM_TRACKER_API_BASE || "https://onboarding-wizard.massmarket.ai").replace(/\/+$/, "");
}

/** The worklog hook's token resolution (worklog-hook.js resolveToken): env first, then the machine's token file. */
function resolveToken(env = process.env, p = paths(env)) {
  if (env.MM_TRACKER_TOKEN) return env.MM_TRACKER_TOKEN;
  try {
    return fs.readFileSync(p.tokenFile, "utf8").trim() || "";
  } catch (_) {
    return "";
  }
}

function hookVersion() {
  try {
    const v = JSON.parse(fs.readFileSync(path.join(__dirname, "..", ".claude-plugin", "plugin.json"), "utf8")).version;
    return typeof v === "string" ? v.slice(0, 40) : "";
  } catch (_) {
    return "";
  }
}

/** The New York calendar day (YYYY-MM-DD) of an instant. */
function nyDay(ms) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(ms));
  const get = (t) => (parts.find((x) => x.type === t) || {}).value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** `day` moved by `n` calendar days. */
function addDays(day, n) {
  const d = new Date(day + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** A send-gate rule id as a cause: lower-cased, anything outside [a-z0-9-] made "-", at most 60 characters. */
function causeOfRule(rule) {
  return String(rule).toLowerCase().replace(/[^a-z0-9-]/g, "-").slice(0, 60);
}

/** A tool name as OW accepts it (^[A-Za-z0-9_:.-]{1,120}$): anything else made "_", at most 120 characters. */
function safeTool(tool) {
  return String(tool).replace(/[^A-Za-z0-9_:.-]/g, "_").slice(0, 120) || "_";
}

/** The app's log files, oldest rotation first. [] when there are none. */
function appLogFiles(p) {
  if (!p.logDir) return [];
  let names;
  try {
    names = fs.readdirSync(p.logDir).filter((n) => LOG_NAME_RE.test(n));
  } catch (_) {
    return [];
  }
  const num = (n) => (n === "main.log" ? 0 : Number(n.slice(4, -4)));
  return names.sort((a, b) => num(b) - num(a)).map((n) => path.join(p.logDir, n));
}

function readLines(file) {
  try {
    return fs.readFileSync(file, "utf8").split(/\r?\n/);
  } catch (_) {
    return [];
  }
}

/**
 * The prompts in the app's log lines: [{ ms, tool, id }] plus the set of answered ids. `ms` is the prompt's local log
 * time read as this computer's local time. Pure on its input (but for the local time zone).
 */
function parseAppLog(lines) {
  const prompts = [];
  const answered = new Set();
  for (const line of lines) {
    if (line.includes("Emitted tool permission request")) {
      const m = EMITTED_RE.exec(line);
      if (!m) continue;
      const ms = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]).getTime();
      if (!Number.isFinite(ms)) continue;
      prompts.push({ ms, id: m[7], tool: m[8] });
    } else if (line.includes("Received permission response for")) {
      const m = RECEIVED_RE.exec(line);
      if (m) answered.add(m[1]);
    }
  }
  return { prompts, answered };
}

/** The send gate's ASKs: [{ ms, rule }], sorted by time. Only the time and the rule id are kept. */
function parseSendGateLog(lines) {
  const asks = [];
  for (const line of lines) {
    if (!line.includes(" ASK ")) continue;
    const m = ASK_RE.exec(line);
    if (!m) continue;
    const ms = Date.parse(m[1]);
    if (Number.isFinite(ms)) asks.push({ ms, rule: m[2] });
  }
  return asks.sort((a, b) => a.ms - b.ms);
}

/** The send-gate rule id for a prompt at `ms`: the ASK nearest in time inside the window, or null. */
function askFor(asks, ms) {
  let lo = 0;
  let hi = asks.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (asks[mid].ms < ms - ASK_BEFORE_MS) lo = mid + 1;
    else hi = mid;
  }
  let best = null;
  for (let i = lo; i < asks.length && asks[i].ms <= ms + ASK_AFTER_MS; i++) {
    if (!best || Math.abs(asks[i].ms - ms) < Math.abs(best.ms - ms)) best = asks[i];
  }
  return best ? best.rule : null;
}

/** The tools the send gate judges (its PreToolUse matcher): only their prompts can be the gate's. */
const GATE_TOOL_RE = /^(?:Bash|PowerShell|Monitor|Workflow|mcp__.+)$/;

// A tool with a cause of its own keeps it, and only a tool the send gate judges is matched to the gate's ASKs: an ASK
// in another thread at the same moment must not relabel a session card or an Edit prompt (2026-12-19, review of the
// first dry run, where a few session cards were counted under a gate rule).
function causeFor(prompt, asks) {
  if (TOOL_CAUSES[prompt.tool]) return TOOL_CAUSES[prompt.tool];
  if (GATE_TOOL_RE.test(prompt.tool)) {
    const rule = askFor(asks, prompt.ms);
    if (rule) return causeOfRule(rule);
  }
  return "claude-code";
}

/** The New York day of the first timestamped line, or null. */
function firstLogDay(lines) {
  for (const line of lines) {
    const m = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2}) /.exec(line);
    if (!m) continue;
    const ms = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]).getTime();
    if (Number.isFinite(ms)) return nyDay(ms);
  }
  return null;
}

/** Rows { day, tool, cause, prompts, answered, unanswered }, sorted by day, tool and cause. */
function countRows(appLines, sendGateLines) {
  const { prompts, answered } = parseAppLog(appLines);
  const asks = parseSendGateLog(sendGateLines);
  const byKey = new Map();
  for (const pr of prompts) {
    const day = nyDay(pr.ms);
    const tool = safeTool(pr.tool);
    const cause = causeFor(pr, asks);
    const key = `${day}|${tool}|${cause}`;
    let row = byKey.get(key);
    if (!row) {
      row = { day, tool, cause, prompts: 0, answered: 0, unanswered: 0 };
      byKey.set(key, row);
    }
    row.prompts += 1;
    if (answered.has(pr.id)) row.answered += 1;
    else row.unanswered += 1;
  }
  return [...byKey.values()].sort((a, b) => (a.day + a.tool + a.cause < b.day + b.tool + b.cause ? -1 : 1));
}

/**
 * The rows worth sending: complete days (before today, New York), within the last 40 days, not already sent, and after
 * `partialDay`, the day the oldest log starts on: the app rotated away that day's earlier lines, so its count is only
 * part of the day, and a day once sent is never sent again (2026-12-19, the first dry run's 12-10 started at 19:11).
 */
function rowsToSend(rows, sentDays, nowMs, partialDay = null) {
  const today = nyDay(nowMs);
  const earliest = addDays(today, -MAX_DAYS_BACK);
  const sent = new Set(Array.isArray(sentDays) ? sentDays : []);
  return rows.filter((r) => r.day < today && r.day >= earliest && !sent.has(r.day) && !(partialDay && r.day <= partialDay));
}

/** Whole days packed into POSTs of at most 500 rows: [{ days, rows }]. */
function batches(rows) {
  const byDay = new Map();
  for (const r of rows) {
    if (!byDay.has(r.day)) byDay.set(r.day, []);
    byDay.get(r.day).push(r);
  }
  const out = [];
  let cur = { days: [], rows: [] };
  for (const [day, list] of [...byDay.entries()].sort()) {
    if (cur.rows.length && cur.rows.length + list.length > MAX_ROWS_PER_POST) {
      out.push(cur);
      cur = { days: [], rows: [] };
    }
    cur.days.push(day);
    cur.rows.push(...list.slice(0, MAX_ROWS_PER_POST));
  }
  if (cur.rows.length) out.push(cur);
  return out;
}

/** sent_days with `days` added: unique, sorted, the latest 45. */
function mergeSentDays(current, days) {
  const all = new Set([...(Array.isArray(current) ? current : []), ...days].filter((d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)));
  return [...all].sort().slice(-SENT_DAYS_KEPT);
}

/** POST a JSON body; resolves { status } or { error }. Never rejects. */
function postJson(url, token, body, timeoutMs = POST_TIMEOUT_MS) {
  return new Promise((resolve) => {
    let mod;
    try {
      mod = /^https:/i.test(url) ? require("https") : /^http:/i.test(url) ? require("http") : null;
    } catch (_) {
      mod = null;
    }
    if (!mod) return resolve({ error: "bad-url" });
    const data = Buffer.from(JSON.stringify(body), "utf8");
    let done = false;
    const finish = (r) => {
      if (!done) {
        done = true;
        resolve(r);
      }
    };
    try {
      const req = mod.request(
        url,
        {
          method: "POST",
          headers: { "content-type": "application/json", "content-length": data.length, authorization: `Bearer ${token}` },
          timeout: timeoutMs,
        },
        (res) => {
          res.resume();
          res.on("end", () => finish({ status: res.statusCode }));
          res.on("error", () => finish({ status: res.statusCode }));
        },
      );
      req.on("timeout", () => {
        req.destroy();
        finish({ error: "timeout" });
      });
      req.on("error", () => finish({ error: "network" }));
      setTimeout(() => {
        req.destroy();
        finish({ error: "timeout" });
      }, timeoutMs + 500).unref();
      req.end(data);
    } catch (_) {
      finish({ error: "network" });
    }
  });
}

function readStatus(p) {
  try {
    const s = JSON.parse(fs.readFileSync(p.statusFile, "utf8"));
    return s && typeof s === "object" && !Array.isArray(s) ? s : {};
  } catch (_) {
    return {};
  }
}

function recordOf(current) {
  const r = current && current.approval_prompts;
  return r && typeof r === "object" && !Array.isArray(r) ? r : {};
}

/** True when the last run started 20 hours ago or more (or never, or in the future). */
function throttleAllows(rec, nowMs) {
  const at = Date.parse(rec && rec.at);
  if (!Number.isFinite(at) || at > nowMs) return true;
  return nowMs - at >= THROTTLE_MS;
}

/** The rows on this computer that would be sent now, or { reason } when there is nothing to read. */
function collect(env = process.env, platform = process.platform, nowMs = Date.now()) {
  const p = paths(env, platform);
  const files = appLogFiles(p);
  if (!files.length) return { reason: "no_app_log" };
  const appLines = [];
  let partialDay = null;
  for (const f of files) {
    const lines = readLines(f);
    if (partialDay === null) partialDay = firstLogDay(lines);   // files[0] is the oldest rotation
    appLines.push(...lines);
  }
  const rows = countRows(appLines, readLines(p.sendGateLog));
  const sentDays = recordOf(readStatus(p)).sent_days;
  return { rows: rowsToSend(rows, sentDays, nowMs, partialDay) };
}

function setRecord(p, change) {
  updateStatus(p.hookDir, (current) => {
    const rec = recordOf(current);
    return Object.assign({}, current, { approval_prompts: change(rec) });
  });
}

/** The detached run: count, send, record. Returns the record's result. */
async function runChild(env = process.env, platform = process.platform, nowMs = Date.now()) {
  const p = paths(env, platform);
  if (!fs.existsSync(p.hookDir)) return null;
  let result;
  const sentNow = [];
  try {
    const c = collect(env, platform, nowMs);
    if (c.reason) result = c.reason;
    else if (!c.rows.length) result = "nothing to send";
    else {
      const token = resolveToken(env, p);
      if (!token) result = "no_token";
      else {
        const url = `${apiBase(env)}/api/ext/approval-prompts`;
        const version = hookVersion();
        const all = batches(c.rows);
        let failure = null;
        for (const b of all) {
          const r = await postJson(url, token, { hook_version: version, rows: b.rows });
          if (r.status >= 200 && r.status < 300) sentNow.push(...b.days);
          else {
            failure = r.status ? `http ${r.status}` : r.error || "error";
            break;
          }
        }
        const total = all.reduce((n, b) => n + b.days.length, 0);
        result = failure ? `${failure}, sent ${sentNow.length} of ${total} days, the rest kept` : `sent ${sentNow.length} days, ${c.rows.length} rows`;
      }
    }
  } catch (_) {
    result = "error";
  }
  try {
    setRecord(p, (rec) => ({ at: rec.at || new Date(nowMs).toISOString(), sent_days: mergeSentDays(rec.sent_days, sentNow), result }));
  } catch (_) {
    // the record is a convenience
  }
  return result;
}

/** The SessionStart step: local reads only, then claim the run and start the detached child. True when it started one. */
function fastPath(env = process.env, nowMs = Date.now()) {
  if (OFF_RE.test(String(env.MM_PROMPT_COUNT || "").trim())) return false;
  const p = paths(env);
  if (!fs.existsSync(p.hookDir)) return false;
  if (!throttleAllows(recordOf(readStatus(p)), nowMs)) return false;
  // Claimed under plugin-sync.json's lock, so two sessions starting together start one run.
  let claimed = false;
  updateStatus(p.hookDir, (current) => {
    const rec = recordOf(current);
    if (!throttleAllows(rec, nowMs)) return current;
    claimed = true;
    return Object.assign({}, current, { approval_prompts: Object.assign({}, rec, { at: new Date(nowMs).toISOString() }) });
  });
  if (!claimed) return false;
  const child = childProcess.spawn(process.execPath, [__filename, "--child"], { cwd: p.home, env, detached: true, stdio: "ignore", windowsHide: true });
  child.on("error", () => {});
  child.unref();
  return true;
}

if (require.main === module) {
  if (process.argv.indexOf("--dry-run") !== -1) {
    try {
      const c = collect();
      if (c.reason) process.stdout.write(c.reason + "\n");
      else for (const r of c.rows) process.stdout.write(JSON.stringify(r) + "\n");
    } catch (err) {
      process.stdout.write("error: " + String((err && err.message) || err).slice(0, 200) + "\n");
    }
    process.exit(0);
  } else if (process.argv.indexOf("--child") !== -1) {
    runChild()
      .catch(() => {})
      .then(() => process.exit(0));
  } else {
    try {
      fastPath();
    } catch (_) {
      // fail open and silent
    }
    process.exit(0);
  }
}

module.exports = {
  ASK_AFTER_MS,
  ASK_BEFORE_MS,
  MAX_DAYS_BACK,
  SENT_DAYS_KEPT,
  THROTTLE_MS,
  addDays,
  apiBase,
  appLogFiles,
  askFor,
  batches,
  causeOfRule,
  collect,
  countRows,
  causeFor,
  fastPath,
  firstLogDay,
  mergeSentDays,
  nyDay,
  parseAppLog,
  parseSendGateLog,
  paths,
  postJson,
  resolveToken,
  rowsToSend,
  runChild,
  safeTool,
  throttleAllows,
};
