// PreToolUse hook for the test-writer subagent (Edit and Write).
// Allows writes only to Playwright specs under apps/web/src/app and blocks
// skipped/focused tests. Fail closed: anything unexpected exits with code 2.
import path from 'node:path';

let raw = '';

for await (const chunk of process.stdin) raw += chunk;

function block(reason) {
  console.error(`Blocked for test-writer: ${reason}`);
  process.exit(2);
}

let input;

try {
  input = JSON.parse(raw);
} catch {
  block('invalid JSON input');
}

const toolInput = input?.tool_input ?? {};
const filePath = toolInput.file_path;

if (typeof filePath !== 'string' || !filePath.trim()) {
  block('missing file_path');
}

const projectDir = process.env.CLAUDE_PROJECT_DIR || input.cwd;

if (typeof projectDir !== 'string' || !projectDir) {
  block('unknown project directory');
}

const relative = path
  .relative(projectDir, path.resolve(projectDir, filePath))
  .split(path.sep)
  .join('/');

// Also allows the same path inside a Claude Code worktree (.claude/worktrees/<name>/apps/web/...).
const allowedPath =
  /^(?:\.claude\/worktrees\/[^/]+\/)?apps\/web\/src\/app\/(?:[^/]+\/)*[^/]+\.e2e-spec\.ts$/;

if (relative.split('/').includes('..') || !allowedPath.test(relative)) {
  block(
    `only apps/web/src/app/**/*.e2e-spec.ts can be changed (got ${relative}). Report app changes to the main session instead.`,
  );
}

const content = [toolInput.content, toolInput.new_string]
  .filter((value) => typeof value === 'string')
  .join('\n');

if (/\.(skip|only|fixme)\s*\(/.test(content)) {
  block(
    'tests must not use .skip(, .only( or .fixme(. Keep the failing test and report the app bug.',
  );
}

process.exit(0);
