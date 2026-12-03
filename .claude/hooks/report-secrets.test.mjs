// Run with: node --test .claude/hooks/report-secrets.test.mjs
// Every "secret" below is synthetic and built at runtime, so gitleaks doesn't flag this file.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const hook = fileURLToPath(new URL('./report-secrets.mjs', import.meta.url));

function run(message) {
  const stdin =
    typeof message === 'string' && message.startsWith('RAW:')
      ? message.slice(4)
      : JSON.stringify({ tool_name: 'SubagentHandback', tool_input: { message } });
  return spawnSync('node', [hook], { input: stdin }).status;
}

const fill = (n) => 'a1B2c3D4e5'.repeat(5).slice(0, n);

test('lets a normal report through', () => {
  assert.equal(run('No issues found. `apps/api/src/infra/env/env.ts:11` reads CORS_ORIGIN.'), 0);
});

test('lets masked secrets through', () => {
  assert.equal(run('The default `obs_****` is a live key: remove it.'), 0);
  assert.equal(run('NESTJS_OBSERVE_APP_SECRET=obs_**** in env.ts'), 0);
  assert.equal(run('password: "abcd****"'), 0);
});

test('lets synthetic test values through', () => {
  assert.equal(run('NESTJS_OBSERVE_APP_SECRET: e2e-app-secret (CI)'), 0);
  assert.equal(run('POSTGRES_PASSWORD=financy_api_e2e'), 0);
  assert.equal(run('API_KEY=${API_KEY} or process.env.API_KEY'), 0);
});

test('blocks known token shapes', () => {
  const tokens = [
    `obs_sk_live_${fill(24)}`,
    `AKIA${'ABCDEFGHIJKLMNOP'}`,
    `sk-ant-${fill(30)}`,
    `ghp_${fill(36)}`,
    `xoxb-${fill(20)}`,
    ['-----BEGIN', 'RSA PRIVATE KEY-----'].join(' '),
  ];
  for (const token of tokens) {
    assert.equal(run(`Found \`${token}\` in the diff.`), 2, token.slice(0, 8));
  }
});

test('blocks a secret assignment, in prose or in a code block', () => {
  assert.equal(run(`DATABASE_PASSWORD=${fill(16)}`), 2);
  assert.equal(run(`\`\`\`ts\n.default('${fill(20)}')\nconst apiKey = '${fill(20)}'\n\`\`\``), 2);
});

test('handles bad input', () => {
  assert.equal(run('RAW:not json'), 2);
  assert.equal(run('RAW:{"tool_input":{}}'), 0);
});
