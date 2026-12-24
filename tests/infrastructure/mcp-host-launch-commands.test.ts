// Orca and CC Switch start the MCP server with a command written into a manifest
// and a docs link, not by the installer. It has to find the installed plugin in
// the same folder the installer uses, CLAUDE_CONFIG_DIR included.
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { spawnSync } from 'child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { dirname, join } from 'path';

const REPO_ROOT = join(import.meta.dir, '..', '..');
const SERVER = 'plugins/marketplaces/michael-denyer/plugin/scripts/mcp-server.cjs';

interface Launch { command: string; args: string[] }

function read(file: string): string {
  return readFileSync(join(REPO_ROOT, file), 'utf-8');
}

function ccSwitchLaunches(): Launch[] {
  const links = [...read('docs/public/cc-switch-integration.mdx').matchAll(/ccswitch:\/\/\S*?config=([A-Za-z0-9+/=_-]+)/g)];
  return links.map(link => JSON.parse(Buffer.from(link[1], 'base64').toString('utf-8')).mcpServers['claude-mem']);
}

const LAUNCHES: Array<[host: string, launch: Launch]> = [
  ['the Orca plugin', JSON.parse(read('integrations/orca-plugin/orca-plugin.json')).contributes.mcpServers[0]],
  ['the Orca host settings', JSON.parse(read('integrations/orca-plugin/mcp-host-config.json'))],
  ...ccSwitchLaunches().map((launch, i): [string, Launch] => [`CC Switch link ${i + 1}`, launch]),
];

describe.skipIf(process.platform === 'win32')('MCP launch commands outside the installer', () => {
  let root: string;

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'claude-mem-launch-'));
    for (const folder of ['home/.claude', 'custom']) {
      const server = join(root, folder, SERVER);
      mkdirSync(dirname(server), { recursive: true });
      writeFileSync(server, `console.log(${JSON.stringify(folder)});`);
    }
  });

  afterEach(() => rmSync(root, { recursive: true, force: true }));

  function run({ command, args }: Launch, env: Record<string, string>): string {
    const result = spawnSync(command, args, {
      env: { PATH: process.env.PATH ?? '', HOME: join(root, 'home'), ...env },
      encoding: 'utf-8',
    });
    return result.stdout.trim() || result.stderr;
  }

  it('finds both CC Switch links', () => {
    expect(ccSwitchLaunches()).toHaveLength(2);
  });

  it.each(LAUNCHES)('%s starts the installed server', (_host, launch) => {
    expect(run(launch, {})).toBe('home/.claude');
    expect(run(launch, { CLAUDE_CONFIG_DIR: join(root, 'custom') })).toBe('custom');
  });
});
