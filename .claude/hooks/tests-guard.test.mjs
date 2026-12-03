// Run with: node --test .claude/hooks/tests-guard.test.mjs
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const hook = fileURLToPath(new URL('./tests-guard.mjs', import.meta.url));
const projectDir = mkdtempSync(path.join(tmpdir(), 'tests-guard-'));

function run(stdin) {
  return spawnSync('node', [hook], {
    input: typeof stdin === 'string' ? stdin : JSON.stringify(stdin),
    env: { ...process.env, CLAUDE_PROJECT_DIR: projectDir },
  }).status;
}

const edit = (file, oldString, newString) => ({
  tool_name: 'Edit',
  tool_input: { file_path: file, old_string: oldString, new_string: newString },
});
const write = (file, content) => ({
  tool_name: 'Write',
  tool_input: { file_path: file, content },
});

const twoTests = "test('a', () => {});\ntest('b', () => {});\n";

test('lets non-test files through, even with skip-like text', () => {
  assert.equal(run(write('apps/web/src/app/page.tsx', "test.skip('x')")), 0);
  assert.equal(run(edit('README.md', 'a', 'it.only(')), 0);
});

test('allows adding and changing tests', () => {
  assert.equal(run(write('apps/web/src/app/x.e2e-spec.ts', twoTests)), 0);
  assert.equal(
    run(edit('apps/api/src/a.spec.ts', "it('a', () => {})", "it('a', () => { expect(1).toBe(1) })")),
    0,
  );
  assert.equal(run(edit('apps/api/src/a.spec.ts', "it('a')", "it('a')\nit('b')")), 0);
});

test('blocks skip, only, fixme and fail', () => {
  for (const call of ['test.skip(', 'it.only(', 'test.fixme(', 'test.fail(', 'describe.only(', 'test.describe.skip(', 'xit(', 'fdescribe(']) {
    assert.equal(run(write('apps/web/src/app/x.e2e-spec.ts', `${call}'x', () => {});`)), 2, call);
  }
  assert.equal(run(edit('apps/api/src/a.spec.ts', "it('a'", "it.skip('a'")), 2);
});

test('blocks an Edit that removes tests', () => {
  assert.equal(run(edit('apps/api/src/a.spec.ts', twoTests, "test('a', () => {});\n")), 2);
  assert.equal(run(edit('apps/api/src/a.spec.ts', "it('a', () => {})", '')), 2);
});

test('blocks a Write that has fewer tests than the file on disk', () => {
  const file = 'existing.spec.ts';
  writeFileSync(path.join(projectDir, file), twoTests);
  assert.equal(run(write(file, "test('a', () => {});\n")), 2);
  assert.equal(run(write(file, `${twoTests}test('c', () => {});\n`)), 0);
});

test('ignores the hooks own tests', () => {
  assert.equal(run(write('.claude/hooks/x.test.mjs', "test.skip('data')")), 0);
});

test('fails closed on bad input', () => {
  assert.equal(run('not json'), 2);
  assert.equal(run({ tool_name: 'Edit', tool_input: { file_path: 'a.spec.ts' } }), 2);
});
