// Run with: node --test .claude/hooks/test-writer-write.test.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const hook = fileURLToPath(new URL('./test-writer-write.mjs', import.meta.url));
const projectDir = path.resolve(path.dirname(hook), '../..');
const spec = 'apps/web/src/app/(public)/sign-in/sign-in.e2e-spec.ts';

function run(stdin) {
  const result = spawnSync('node', [hook], {
    input: typeof stdin === 'string' ? stdin : JSON.stringify(stdin),
    env: { ...process.env, CLAUDE_PROJECT_DIR: projectDir },
  });
  return result.status;
}

const write = (filePath, content = "test('x', async () => {});") => ({
  tool_name: 'Write',
  tool_input: { file_path: filePath, content },
});

test('allows a spec next to a page (relative and absolute path)', () => {
  assert.equal(run(write(spec)), 0);
  assert.equal(run(write(path.join(projectDir, spec))), 0);
});

test('allows an Edit of a spec', () => {
  const edit = {
    tool_name: 'Edit',
    tool_input: { file_path: spec, old_string: 'a', new_string: 'b' },
  };
  assert.equal(run(edit), 0);
});

test('allows a spec inside a worktree', () => {
  const inWorktree = `.claude/worktrees/some-branch/${spec}`;
  assert.equal(run(write(inWorktree)), 0);
  assert.equal(run(write(path.join(projectDir, inWorktree))), 0);
});

test('blocks app code inside a worktree', () => {
  assert.equal(
    run(write('.claude/worktrees/some-branch/apps/web/src/app/(public)/sign-in/form.tsx')),
    2,
  );
  assert.equal(run(write('.claude/worktrees/a/b/apps/web/src/app/x.e2e-spec.ts')), 2);
});

test('blocks app code', () => {
  assert.equal(run(write('apps/web/src/app/(public)/sign-in/form.tsx')), 2);
});

test('blocks a spec outside apps/web/src/app', () => {
  assert.equal(run(write('apps/api/src/sign-in.e2e-spec.ts')), 2);
  assert.equal(run(write('apps/web/tests/e2e/x.e2e-spec.ts')), 2);
});

test('blocks path traversal', () => {
  assert.equal(
    run(write('apps/web/src/app/../../../api/src/x.e2e-spec.ts')),
    2,
  );
  assert.equal(run(write('/tmp/apps/web/src/app/x.e2e-spec.ts')), 2);
});

test('blocks skip, only and fixme', () => {
  for (const call of ['test.skip(', 'test.only(', 'test.fixme(', 'test.describe.only (']) {
    assert.equal(run(write(spec, `${call}'x', async () => {});`)), 2, call);
  }
  const edit = {
    tool_name: 'Edit',
    tool_input: { file_path: spec, old_string: 'a', new_string: 'test.skip(' },
  };
  assert.equal(run(edit), 2);
});

test('fails closed on bad input', () => {
  assert.equal(run('not json'), 2);
  assert.equal(run({ tool_name: 'Write', tool_input: {} }), 2);
});
