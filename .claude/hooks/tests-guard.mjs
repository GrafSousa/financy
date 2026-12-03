// PreToolUse hook (Edit|Write) for every agent, set in .claude/settings.json.
// On test files: blocks skipped/focused tests and edits that remove tests.
// Other files pass. On a test file, anything unexpected exits with code 2.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const testFile = /\.(?:spec|e2e-spec|test)\.[cm]?[jt]sx?$/;
// The hooks' own tests contain these patterns as test data.
const ignoredDir = /(?:^|\/)\.claude\/hooks\//;

const disabledTest =
  /\b(?:test|it|describe)(?:\.describe)?\.(?:skip|only|fixme|fail)\s*\(|\b(?:xit|fit|xtest|xdescribe|fdescribe)\s*\(/;
const testCall = /(?:^|[^.\w$])(?:test|it)\s*(?:\.each\s*\([^)]*\)\s*)?\(/gm;

function block(reason) {
  console.error(`Blocked: ${reason}`);
  process.exit(2);
}

function countTests(text) {
  return (text.match(testCall) ?? []).length;
}

let raw = '';

for await (const chunk of process.stdin) raw += chunk;

let input;

try {
  input = JSON.parse(raw);
} catch {
  block('invalid hook input');
}

const toolInput = input?.tool_input ?? {};
const filePath = toolInput.file_path;

if (typeof filePath !== 'string' || !filePath) {
  process.exit(0);
}

const normalized = filePath.split(path.sep).join('/');

if (!testFile.test(normalized) || ignoredDir.test(normalized)) {
  process.exit(0);
}

const projectDir = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
const absolute = path.resolve(projectDir, filePath);

let before;
let after;

if (input.tool_name === 'Write') {
  if (typeof toolInput.content !== 'string') block('missing content');
  before = existsSync(absolute) ? readFileSync(absolute, 'utf8') : '';
  after = toolInput.content;
} else if (input.tool_name === 'Edit') {
  if (
    typeof toolInput.old_string !== 'string' ||
    typeof toolInput.new_string !== 'string'
  ) {
    block('missing old_string/new_string');
  }
  before = toolInput.old_string;
  after = toolInput.new_string;
} else {
  process.exit(0);
}

if (disabledTest.test(after)) {
  block(
    `${normalized}: tests must not use skip, only, fixme or fail. Keep the failing test and report the bug.`,
  );
}

if (countTests(after) < countTests(before)) {
  block(
    `${normalized}: this edit removes tests (${countTests(before)} → ${countTests(after)}). The number of tests must not drop; ask the developer first.`,
  );
}

process.exit(0);
