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

  // `npx claude-mem` downloads upstream's package, which still has the hosted
  // service. The opt-in repo-index commands exist only in the installer.
  it('never sends a person or an agent to the npm package at run time', () => {
    const run = spawnSync('git', ['grep', '-n', 'npx claude-mem', '--', 'src/shared', 'src/cli', 'src/launcher', 'src/integrations', 'src/services', 'plugin/scripts/*.js', ':!src/services/integrations'], { cwd: REPO_ROOT, encoding: 'utf-8' });
    expect(run.status, run.stderr).toBe(0);
    const messages = run.stdout.split('\n').filter(line => line !== '' && !/^[^:]+:\d+:\s*(?:\*|\/\/|\/\*)/.test(line) && !line.includes('repo-index'));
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
