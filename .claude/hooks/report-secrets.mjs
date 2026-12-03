// PreToolUse hook (SubagentHandback) for every subagent, set in .claude/settings.json.
// A subagent's final report arrives as tool_input.message. If it contains an
// unmasked secret, block the hand-back (exit 2) so the agent rewrites it masked.
let raw = '';

for await (const chunk of process.stdin) raw += chunk;

let input;

try {
  input = JSON.parse(raw);
} catch {
  console.error('Blocked: invalid hook input');
  process.exit(2);
}

const message = input?.tool_input?.message;

if (typeof message !== 'string' || !message) {
  process.exit(0);
}

// Known token shapes. Synthetic values used only in tests or examples are allowed below.
const tokenPatterns = [
  ['private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['AWS access key', /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/],
  ['OpenAI/Anthropic-style key', /\bsk-(?:ant-)?[A-Za-z0-9_-]{20,}/],
  ['GitHub token', /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{20,})/],
  ['Slack token', /\bxox[abprs]-[A-Za-z0-9-]{10,}/],
  ['NestJS Observe key', /\bobs_[A-Za-z0-9_]{12,}/],
];

// NAME=value / name: value where the name says it is a secret.
const assignment =
  /\b[A-Za-z_]*(?:secret|password|passwd|token|api[_-]?key|private[_-]?key)[A-Za-z_]*\b['"]?\s*[:=]\s*['"`]?([^\s'"`,;)]{8,})/gi;

const masked = /\*{3,}|…|\.\.\.$/;
const synthetic = /e2e|test|example|dummy|fake|placeholder|changeme|your[_-]|<[^>]*>|\$\{|process\.env/i;

const findings = [];

for (const [name, pattern] of tokenPatterns) {
  const match = message.match(pattern);
  if (match && !masked.test(match[0])) findings.push(name);
}

for (const match of message.matchAll(assignment)) {
  const value = match[1];
  if (!masked.test(value) && !synthetic.test(value)) {
    findings.push(`secret value in "${match[0].split(/[:=]/)[0].trim()}"`);
  }
}

if (findings.length > 0) {
  console.error(
    `Blocked: the report contains what looks like an unmasked secret (${[...new Set(findings)].join(', ')}). ` +
      'Rewrite it showing only the first 4 characters followed by **** (e.g. obs_****), in prose and in code snippets, then hand back again.',
  );
  process.exit(2);
}

process.exit(0);
