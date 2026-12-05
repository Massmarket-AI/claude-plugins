#!/usr/bin/env node
// mm-hooks: hands each PreToolUse call to the installed worklog hook, which runs the required-skill check.
//
// Why (Rob, 2026-11-05): "A lot of my teammates probably are also not loading the skills." In his own six weeks the
// skill that held the rule was not loaded in 434 of 1,002 corrections: quotes without build-hour-estimator, voice
// notes without elevenlabs-production, lead rooms without the sourcing skill, client replies without
// client-reply-prep. The worklog hook (0.12.0 and later) stops Claude, not the person, before those actions until the
// owning skill is loaded, and names it. It starts in observe mode: OW records what it would have stopped.
//
// The check lives in the worklog hook, which knows the session's loaded skills, its tracked-folder consent and its
// token. This file only makes Claude Code run it on PreToolUse (and UserPromptSubmit), which the installer never
// registered: a plugin's hooks reach every machine with the next release, with nothing for the person to do.
//
// ⛔ THE FIRST LOOK (2026-12-05, the bridge speed pass). Loading the 690 KB hook cost about 13 ms of every Bash, Edit,
// Write and MCP call, and on almost every call no rule could match. So a PreToolUse call is looked at first, here:
// PRECHECK names, for each rule in the hook's SKILL_CHECK_RULES, the words without which that rule cannot match (a
// rule's segment text is the command's own characters, so a word its pattern needs is in the command). When no rule's
// word is in the call, the hook is not loaded and the call goes on; otherwise the hook runs exactly as before.
// It can only skip what the hook would not have checked:
//   - it is used only while the hook's PreToolUse path is the one PRECHECK was written against: RULES_SHA is the
//     sha256 of four regions of the hook (REGIONS): its rules (from `const SKILL_CHECK_READERS` to
//     `function skillBaseName`), skillCheckApplies(), handlePreToolUse() and main()'s event switch, which today does
//     nothing for PreToolUse but the check (review of 2026-12-05: a release could add PreToolUse work outside the
//     rules). A hook that differs in any byte of them gets the full check on every call until this table is updated
//     and skill-check.test.js passes against it. The region's sha is kept per hook file size and mtime in
//     state/skill-check-precheck.json, so the hook is read once per update, not once per call;
//   - words are matched lowercase (runsScript lowercases the script name), and a doubt (an unreadable input, an
//     unknown tool shape, any error) is a full check;
//   - skill-check.test.js runs the real rules from the bundled hook over a corpus of commands and writes and fails if
//     the first look would skip any call a rule matches.
//
// What it never does:
//   - run a hook that is not installed, or the two-line stub `setup.js --uninstall` leaves (exit 0, nothing printed);
//   - print anything itself. Only the worklog hook writes, and only its PreToolUse JSON;
//   - fail the tool call. Any error here is exit 0, which Claude Code reads as "no objection".
// A hook older than 0.12.0 ignores PreToolUse and exits 0, so this is safe before the hook updates.
"use strict";
const crypto = require("crypto");
const fs = require("fs");
const os = require("os");
const path = require("path");

const HOOK_DIR = path.join(process.env.MM_HOOK_HOME || os.homedir(), ".claude", "mm-hooks");
const TARGET = path.join(HOOK_DIR, "worklog-hook.js");
const PRECHECK_CACHE = path.join(HOOK_DIR, "state", "skill-check-precheck.json");
// The first line of the stub the installer's --uninstall writes (UNINSTALLED_HOOK_STUB in OW's
// src/lib/ext/hook-setup-source.ts), as sync-hook.js reads it.
const UNINSTALLED_MARK = "// Massmarket worklog hook: uninstalled.";

/** The hook's PreToolUse path PRECHECK was written against (worklog hook 0.16.2): the sha of REGIONS. */
const RULES_SHA = "a7d02d37c1c6c1c3baebe4c0bcaa65a54669cd8da8184f8cb32e63a46094c894";
const REGION_START = "const SKILL_CHECK_READERS = new Set([";
const REGION_END = "function skillBaseName(";
/** [start, end] of each region, the end searched from the start; "\n}\n" is the end of a top-level function. */
const REGIONS = [
  [REGION_START, REGION_END],
  ["function skillCheckApplies(", "\n}\n"],
  ["async function handlePreToolUse(", "\n}\n"],
  ['const event = payload.hook_event_name || "";', "} catch (err) {"],
];

/**
 * For each rule id in the hook's SKILL_CHECK_RULES, the words (lowercase) one of which must be in the call for that
 * rule to match: `bash` in a Bash or PowerShell command, `path` in a Write/Edit/MultiEdit/NotebookEdit file path,
 * `content` in a Write's content (the hook tests content on Write only), `mcp` in an MCP tool's name.
 */
const PRECHECK = {
  "reply.send_package": { bash: ["send_package.py"] },
  "reply.send_client_email": { bash: ["send-client-email.py"] },
  "reply.ow_route": { bash: ["reply-draft/", "reply-package/", "reply-followup/"] },
  "reply.rq_write": { bash: ["client_reply_"] },
  "reply.inline_image": { bash: ["stage_inline_image.py"] },
  "reply.gmail_draft": { bash: ["gmail.googleapis.com/"] },
  "reply.hl_message": { bash: ["/conversations/messages"] },
  "reply.mcp_send": { mcp: ["send-a-new-message", "create_draft", "update_draft", "send_message", "reply", "forward"] },
  "reply.message_file": { content: ["subject: "] },
  "quote.hl_invoice": { bash: ["/invoices"] },
  "quote.schema": { bash: ["mm.quote.v1", "mm.invoice.v1"], content: ["mm.quote.v1", "mm.invoice.v1"] },
  "quote.ow_scope": { bash: ["scope-proposal", "scope-line"] },
  "quote.pdf_build": { bash: ["mkdoc", "--convert-to"] },
  "quote.bridge_propose": { mcp: ["mcp__mm-bridge__mm"] },
  "voice.elevenlabs_api": { bash: ["elevenlabs"] },
  "voice.scripts": { bash: ["followup-linkedin.ts", "gen_voice.py", "fandi-voice-on-accept.ts"] },
  "voice.mcp_audio": { mcp: ["higgsfield", "elevenlabs"] },
  "lead_room.sample_room": { bash: ["sample_room.py"] },
  "lead_room.room_scripts": { bash: ["create-room.mjs", "load-leads.mjs", "_room/install.mjs"] },
  "lead_room.apollo_sample": { bash: ["apollo_pool.py"] },
  "lead_room.files": { path: ["sample-spec", ".massmarket-", "shortlist.json"] },
};

/** The words of one kind, across every rule. */
function words(kind) {
  const out = [];
  for (const id of Object.keys(PRECHECK)) for (const w of PRECHECK[id][kind] || []) if (out.indexOf(w) === -1) out.push(w);
  return out;
}

const hasAny = (text, list) => list.some((w) => text.indexOf(w) !== -1);

/**
 * Could any rule match this PreToolUse call? false only when none can; true for every doubt. Mirrors the shapes
 * skillCheckRulesFor reads (tool name, then command / file path / content / MCP name). Pure; never throws.
 */
function couldMatch(payload) {
  try {
    const name = typeof payload.tool_name === "string" ? payload.tool_name : "";
    const input = payload.tool_input && typeof payload.tool_input === "object" && !Array.isArray(payload.tool_input) ? payload.tool_input : {};
    if (name === "Bash" || name === "PowerShell") {
      const command = typeof input.command === "string" ? input.command : typeof input.cmd === "string" ? input.cmd : "";
      // skillCheckRulesFor matches nothing for an empty command or one over 200,000 characters.
      if (!command || command.length > 200000) return false;
      return hasAny(command.toLowerCase(), words("bash"));
    }
    if (name === "Write" || name === "Edit" || name === "MultiEdit" || name === "NotebookEdit") {
      const file = typeof input.file_path === "string" ? input.file_path : typeof input.notebook_path === "string" ? input.notebook_path : "";
      if (hasAny(file.toLowerCase(), words("path"))) return true;
      if (name !== "Write") return false;
      const content = typeof input.content === "string" ? input.content : "";
      return hasAny(content.toLowerCase(), words("content"));
    }
    if (/^mcp__/.test(name)) return hasAny(name.toLowerCase(), words("mcp"));
    // Any other tool: skillCheckRulesFor has no branch for it.
    return false;
  } catch (_) {
    return true;
  }
}

/** The sha256 of the hook's rules region, or null when the region cannot be found. */
function rulesRegionSha(text) {
  const h = crypto.createHash("sha256");
  for (const [start, end] of REGIONS) {
    const a = text.indexOf(start);
    const b = a === -1 ? -1 : text.indexOf(end, a + start.length);
    if (a === -1 || b === -1) return null;
    h.update(text.slice(a, b), "utf8");
    h.update("\n\u0000\n", "utf8");
  }
  return h.digest("hex");
}

/** Is the installed hook's rules region the one PRECHECK was written against? Cached per file size and mtime. */
function precheckValid(file, st) {
  try {
    try {
      const c = JSON.parse(fs.readFileSync(PRECHECK_CACHE, "utf8"));
      // Keyed on RULES_SHA too: a cache written by a build that hashed other regions says nothing about this one.
      if (c && c.rules === RULES_SHA && c.size === st.size && c.mtime_ms === st.mtimeMs && typeof c.sha === "string") return c.sha === RULES_SHA;
    } catch (_) {
      // no cache yet
    }
    const sha = rulesRegionSha(fs.readFileSync(file, "utf8"));
    try {
      const tmp = `${PRECHECK_CACHE}.${process.pid}.tmp`;
      fs.mkdirSync(path.dirname(PRECHECK_CACHE), { recursive: true });
      fs.writeFileSync(tmp, JSON.stringify({ rules: RULES_SHA, size: st.size, mtime_ms: st.mtimeMs, sha: sha || "none" }));
      fs.renameSync(tmp, PRECHECK_CACHE);
    } catch (_) {
      // the cache is a convenience
    }
    return sha === RULES_SHA;
  } catch (_) {
    return false;
  }
}

/** The installed hook and its stat, or null for none / the uninstall stub. */
function installedHook() {
  try {
    const st = fs.statSync(TARGET);
    if (!st.isFile() || st.size < 64) return null;
    const fd = fs.openSync(TARGET, "r");
    try {
      const head = Buffer.alloc(128);
      const n = fs.readSync(fd, head, 0, head.length, 0);
      if (head.slice(0, n).toString("utf8").replace(/^﻿/, "").startsWith(UNINSTALLED_MARK)) return null;
    } finally {
      fs.closeSync(fd);
    }
    return { file: TARGET, st };
  } catch (_) {
    return null;
  }
}

function main() {
  process.on("uncaughtException", () => process.exit(0));
  process.on("unhandledRejection", () => process.exit(0));
  const hook = installedHook();
  if (!hook) process.exit(0);
  let raw;
  try {
    raw = fs.readFileSync(0);
  } catch (_) {
    raw = Buffer.alloc(0);
  }
  let payload = null;
  try {
    payload = JSON.parse(raw.toString("utf8"));
  } catch (_) {
    payload = null;
  }
  if (payload && typeof payload === "object" && payload.hook_event_name === "PreToolUse" && !couldMatch(payload) && precheckValid(hook.file, hook.st)) {
    process.exit(0);
  }
  // The hook reads the event from fd 0, which this file has read: it gets the same bytes there and on process.stdin.
  try {
    const { Readable } = require("stream");
    const stdin = new Readable({ read() {} });
    stdin.push(raw);
    stdin.push(null);
    Object.defineProperty(process, "stdin", { configurable: true, enumerable: true, get: () => stdin });
  } catch (_) {
    // the worklog hook reads fd 0 anyway
  }
  const realReadFileSync = fs.readFileSync;
  fs.readFileSync = function readFileSync(p, options) {
    if (p === 0 || p === "/dev/stdin") {
      const enc = typeof options === "string" ? options : options && options.encoding;
      return enc ? raw.toString(enc) : Buffer.from(raw);
    }
    return realReadFileSync.apply(fs, arguments);
  };
  try {
    // The hook exits on its own; it is the same file Claude Code runs for the other events.
    require(hook.file);
  } catch (_) {
    process.exit(0);
  }
}

if (require.main === module) {
  main();
} else {
  module.exports = { PRECHECK, RULES_SHA, REGION_START, REGION_END, couldMatch, rulesRegionSha, precheckValid, words };
}
