// ⛔ (mm-bridge 0.7.190) Nothing in the bridge ever answers a box for the person with a yes. A server thread's box is refused or left as it
// stands (plugins/mm-bridge/hooks/clicks.ts); the click stays the person's. This reads the source, so no later change can add one quietly.
// node --test scripts/clicks-never-yes.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HOOKS = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'plugins', 'mm-bridge', 'hooks');
const files = fs.readdirSync(HOOKS).filter((f) => /\.tsx?$/.test(f) && !/\.(?:test|test-helper)\.tsx?$/.test(f));
/** The words Claude Code reads as a yes, in an answer: a permission's `allow`, an elicitation's `accept`, and what turns asking off. */
const YES = /\b(?:behavior|decision|action|permissionDecision)\s*:\s*(?:\{\s*behavior\s*:\s*)?(['"`])(?:allow|accept|approve|yes)\1|\bupdatedPermissions\b|\b(?:setMode|bypassPermissions)\s*:/;

test('the pattern finds each way a yes is written', () => {
  for (const yes of ["{ decision: { behavior: 'allow' } }", "{ action: 'accept', content: {} }", '{ decision: "allow" }', "{ permissionDecision: 'allow' }", '{ updatedPermissions: [] }']) assert.match(yes, YES);
  for (const no of ["{ decision: { behavior: 'deny', message } }", '{ block: CLICK_WORDS }', '{ deny: CLICK_WORDS }', "{ action: 'open' }"]) assert.doesNotMatch(no, YES);
});

test('no hook of the bridge answers accept, allow, approve or yes', () => {
  assert.ok(files.includes('clicks.ts') && files.includes('register.tsx'));
  for (const f of files) {
    const lines = fs.readFileSync(path.join(HOOKS, f), 'utf8').split('\n');
    const at = lines.findIndex((l) => YES.test(l));
    assert.equal(at, -1, `${f}:${at + 1}: ${lines[at]?.trim().slice(0, 160)}`);
  }
});

test('no place for words is left empty: every text a person or Claude reads is written', () => {
  const root = path.join(HOOKS, '..');
  const all = fs.readdirSync(root, { recursive: true, withFileTypes: true }).filter((d) => d.isFile() && !d.parentPath.includes('node_modules')).map((d) => path.join(d.parentPath, d.name));
  assert.ok(all.some((f) => f.endsWith('clicks.ts')) && all.some((f) => f.endsWith('help.ts')));
  assert.deepEqual(all.filter((f) => /\bTEXT NEEDED\b/i.test(fs.readFileSync(f, 'utf8'))).map((f) => path.relative(root, f)), []);
});

test('a box is answered in one place, and only with a refusal', () => {
  const all = files.map((f) => fs.readFileSync(path.join(HOOKS, f), 'utf8')).join('\n');
  assert.equal(all.match(/on\('classic\.Elicitation'/g)?.length, 1);
  assert.match(all, /on\('classic\.Elicitation', async \(\$, e, next\) => \(\(await refuseBox\(\$, e\.mcp_server_name\)\) \? \{ block: CLICK_WORDS \} : next\(e\)\)\)/);
  // the permission box is only watched: its answer is handed on as it came
  assert.equal(all.match(/on\('classic\.PermissionRequest'/g)?.length, 1);
  assert.match(all, /const answer = await next\(e\)\n\s*await watchBox\([^\n]+\n\s*return answer\n/);
  assert.doesNotMatch(all, /on\('(?:classic\.ElicitationResult|tool\.check)'/);
});
