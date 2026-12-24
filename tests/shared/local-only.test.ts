// This fork runs on one machine: no account, hosted service, cloud sync, paid
// plan, usage analytics or promotion, and no runtime but the local worker (see
// "Local only" in AGENTS.md). An upstream merge brings those back in new files
// without a conflict, so this test reads what ships and fails when one returns.
import { describe, expect, it } from 'bun:test';
import { spawnSync } from 'child_process';
import { existsSync, readFileSync, readdirSync } from 'fs';
import { join } from 'path';

const REPO_ROOT = join(import.meta.dir, '..', '..');

// What a person installs, runs or reads. Source maps repeat the source.
const SHIPPED = [
  'src', 'plugin', 'integrations', 'dsh', 'ods', 'omp', 'hermes', 'examples', 'docker', 'scripts',
  'docs/public', 'README.md', 'package.json',
  '.claude-plugin', '.codex-plugin', '.qoder-plugin', '.agents/plugins', ':!*.map',
];

const REMOVED: ReadonlyArray<[what: string, pattern: RegExp]> = [
  ['the hosted service', /cmem\.ai|\bCMEM Pro\b|TeamBrain/i],
  ["the vendor's site", /\b(?:claude|grok)-mem\.ai\b/i],
  ['the paid gateway', /PRO_FALLBACK|cmem[-_ ]gateway/i],
  ['usage analytics', /posthog/i],
  ['social links', /(?:x|twitter)\.com\/claude_memory|discord\.gg\/|star-history\.com/i],
  ['a hosted integration', /api\.telegram\.org|api\.notion\.com|\bnace\.ai\b|\bphoton\.codes\b/i],
  ['a server runtime setting', /CLAUDE_MEM_(?:RUNTIME|SERVER_(?:URL|API_KEY|PROJECT_ID|BETA|PORT)|QUEUE_ENGINE|REDIS_|AUTH_MODE)/],
  ['a server MCP tool', /\bobservation_(?:add|record_event|search|context|generation_status)\b/],
  ['the server API', /\/v1\/(?:events|sessions\/start|memories)\b/],
  ['a server dependency', /better-auth|bullmq|ioredis|pgvector|["']pg["']/],
];

const REMOVED_FOLDERS = [
  '.github/workflows/deploy-install-scripts.yml', 'claude-mem-cloud', 'claude-mem-cursor', 'claude-mem-grok-bot', 'cowork', 'docs/i18n', 'install', 'integrations/cloud-work-view', 'integrations/eve',
  'openclaw', 'packages', 'plugin/ui/work-view', 'services', 'src/services/auto-update', 'src/services/setup',
  'docker-compose.yml', 'docker/e2e', 'docker/postgres', 'plugin/scripts/server-service.cjs', 'plugin/server-runtime', 'src/server', 'src/storage',
  'src/services/teambrain', 'src/services/telemetry', 'src/services/top-of-mind', 'src/ui/my-work',
];

const UPSTREAM_COMMANDS = [
  'npx (-y )?claude-mem', '"-y", ?"claude-mem"', 'npm (install|i) -g claude-mem',
  'plugin marketplace add (https://github\\.com/)?thedotmack/', 'plugin install claude-mem([^-]|$)',
  'git clone https://github\\.com/thedotmack/', 'marketplaces/thedotmack',
];

// The launcher on PATH runs the worker script, which has none of these.
const CLI_ONLY_COMMANDS = [
  "claude-mem (gbrain|hermes|connection|work-state|repo-index|imessage) ?[a-z|<-]",
  'claude-mem install --',
  'claude-mem import( |`)', '`claude-mem (doctor|update|repair|uninstall)\\\\?`',
];

// Messages, commands and pages that tell someone what to run.
const INSTRUCTIONS = [
  'src', 'plugin/scripts/*.js', 'plugin/skills', 'integrations', 'omp', 'hermes', 'examples', 'docs', '.github',
  'README.md', ':!docs/CHANGELOG.md',
];

function shippedFiles(): string[] {
  const result = spawnSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', ...SHIPPED], {
    cwd: REPO_ROOT,
    encoding: 'utf-8',
  });
  expect(result.status, result.stderr).toBe(0);
  return result.stdout.split('\0').filter(file => file !== '' && existsSync(join(REPO_ROOT, file)));
}

describe('local only', () => {
  it('ships no hosted service, server runtime, analytics or promotion', () => {
    const files = shippedFiles();
    expect(files.length).toBeGreaterThan(300);
    const hits: string[] = [];
    for (const file of files) {
      const text = readFileSync(join(REPO_ROOT, file), 'utf-8');
      for (const [what, pattern] of REMOVED) {
        const match = pattern.exec(text);
        if (match) hits.push(`${file}: ${what} ("${match[0]}")`);
      }
    }
    expect(hits).toEqual([]);
  });

  // Upstream's package and marketplace still have the hosted service. This fork
  // is not on npm, so its commands are `claude-mem` (the launcher on PATH) and
  // `node dist/npx-cli/index.js` in a built checkout. Source comments, and a
  // line that says "upstream" to explain this, may name the package.
  it('never sends a person or an agent to the upstream package or marketplace', () => {
    const run = spawnSync('git', ['grep', '-nE', UPSTREAM_COMMANDS.join('|'), '--', ...INSTRUCTIONS], { cwd: REPO_ROOT, encoding: 'utf-8' });
    expect(run.status, run.stderr).toBeLessThan(2);
    const messages = run.stdout.split('\n').filter(line => line !== ''
      && !/^[^:]+\.(?:tsx?|m?js|py|sh):\d+:\s*(?:\*|\/\/|\/\*|#)/.test(line)
      && !/upstream/i.test(line));
    expect(messages).toEqual([]);
  });

  it('gives no `claude-mem` command that only the CLI in a built checkout has', () => {
    const run = spawnSync('git', ['grep', '-nE', CLI_ONLY_COMMANDS.join('|'), '--', ...INSTRUCTIONS], { cwd: REPO_ROOT, encoding: 'utf-8' });
    expect(run.status, run.stderr).toBeLessThan(2);
    const messages = run.stdout.split('\n').filter(line => line !== ''
      && !/^[^:]+\.(?:tsx?|m?js|py|sh|swift):\d+:\s*(?:\*|\/\/|\/\*|#)/.test(line)
      && !line.includes('npx claude-mem'));
    expect(messages).toEqual([]);
  });

  it('leaves the removed product areas out of the tree', () => {
    const tracked = spawnSync('git', ['ls-files', '--', ...REMOVED_FOLDERS], { cwd: REPO_ROOT, encoding: 'utf-8' });
    expect(tracked.status, tracked.stderr).toBe(0);
    expect(tracked.stdout).toBe('');
  });

  it('keeps cloud sync out of src/services/sync', () => {
    expect(readdirSync(join(REPO_ROOT, 'src/services/sync'))).toEqual(['string-list-field.ts']);
  });
});
