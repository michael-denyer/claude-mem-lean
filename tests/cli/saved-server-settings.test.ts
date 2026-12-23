import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/**
 * Upstream claude-mem can save CLAUDE_MEM_RUNTIME=server with a server URL, key
 * and project. This fork has no server runtime, so an install that still holds
 * them must use its local worker and never contact the saved URL.
 */
const root = join(import.meta.dir, '..', '..');

let home: string;
let project: string;
let worker: ReturnType<typeof Bun.serve>;
let savedServer: ReturnType<typeof Bun.serve>;
let workerRequests: string[];
let savedServerRequests: string[];
let savedSettings: Record<string, string>;

beforeEach(() => {
  home = mkdtempSync(join(tmpdir(), 'claude-mem-saved-server-'));
  project = join(home, 'project');
  mkdirSync(project);
  mkdirSync(join(home, 'data'));
  workerRequests = [];
  savedServerRequests = [];
  worker = Bun.serve({
    port: 0,
    hostname: '127.0.0.1',
    fetch(request) {
      const { pathname } = new URL(request.url);
      workerRequests.push(pathname);
      if (pathname === '/api/context/inject') return new Response('CONTEXT_FROM_THE_WORKER');
      if (pathname === '/api/search') return Response.json({ observations: [{ id: 7, title: 'Note from the worker' }], sessions: [], prompts: [] });
      return Response.json({ status: 'ok', initialized: true, pid: 4242, version: 'fixture', uptime: 1, sessionDbId: 1, promptNumber: 1 });
    },
  });
  savedServer = Bun.serve({
    port: 0,
    hostname: '127.0.0.1',
    fetch(request) {
      savedServerRequests.push(new URL(request.url).pathname);
      return Response.json({});
    },
  });
  savedSettings = {
    CLAUDE_MEM_RUNTIME: 'server',
    CLAUDE_MEM_SERVER_URL: savedServer.url.origin,
    CLAUDE_MEM_SERVER_API_KEY: 'fixture-key',
    CLAUDE_MEM_SERVER_PROJECT_ID: 'fixture-project',
  };
  writeFileSync(join(home, 'data', 'settings.json'), JSON.stringify({
    ...savedSettings,
    CLAUDE_MEM_WORKER_HOST: '127.0.0.1',
    CLAUDE_MEM_WORKER_PORT: String(worker.port),
    CLAUDE_MEM_WORKER_AUTOSTART: 'false',
  }));
});

afterEach(() => {
  worker.stop(true);
  savedServer.stop(true);
  rmSync(home, { recursive: true, force: true });
});

function isolatedEnvironment(): Record<string, string> {
  const inherited = Object.entries(process.env)
    .filter((entry): entry is [string, string] => entry[1] !== undefined && !entry[0].startsWith('CLAUDE_MEM_'));
  return {
    ...Object.fromEntries(inherited),
    HOME: home,
    USERPROFILE: home,
    CLAUDE_CONFIG_DIR: join(home, 'claude'),
    CLAUDE_MEM_DATA_DIR: join(home, 'data'),
  };
}

async function runHook(event: string, input: Record<string, unknown>, env: Record<string, string>): Promise<string> {
  const child = Bun.spawn([process.execPath, join(root, 'src/services/worker-service.ts'), 'hook', 'claude-code', event], {
    cwd: project,
    env,
    stdin: new Blob([JSON.stringify({ session_id: 'saved-server', cwd: project, ...input })]),
    stdout: 'pipe',
    stderr: 'pipe',
  });
  const [stdout, stderr, exitCode] = await Promise.all([
    new Response(child.stdout).text(), new Response(child.stderr).text(), child.exited,
  ]);
  expect(exitCode, stderr).toBe(0);
  return stdout;
}

describe('a saved server setup', () => {
  for (const source of ['settings.json', 'the environment'] as const) {
    it(`sends every hook to the local worker (server settings in ${source} too)`, async () => {
      const env = { ...isolatedEnvironment(), ...(source === 'the environment' ? savedSettings : {}) };

      const context = await runHook('context', { hook_event_name: 'SessionStart', source: 'startup' }, env);
      await runHook('session-init', { hook_event_name: 'UserPromptSubmit', prompt: 'Fix the parser.' }, env);
      await runHook('observation', {
        hook_event_name: 'PostToolUse', tool_name: 'Read', tool_input: { file_path: 'a.ts' }, tool_response: 'contents',
      }, env);

      expect(context).toContain('CONTEXT_FROM_THE_WORKER');
      expect(workerRequests).toContain('/api/context/inject');
      expect(workerRequests).toContain('/api/sessions/init');
      expect(workerRequests).toContain('/api/sessions/observations');
      expect(savedServerRequests).toEqual([]);
    }, 60_000);
  }

  it('searches the local worker through MCP', async () => {
    const client = new Client({ name: 'saved-server-test', version: '1.0.0' }, { capabilities: {} });
    const transport = new StdioClientTransport({
      command: process.execPath,
      args: [join(root, 'src/servers/mcp-server.ts')],
      cwd: project,
      env: { ...isolatedEnvironment(), ...savedSettings },
      stderr: 'pipe',
    });
    try {
      await client.connect(transport);
      const names = (await client.listTools()).tools.map(tool => tool.name);
      expect(names).toContain('save_memory');
      expect(names.filter(name => name.startsWith('observation_'))).toEqual([]);
      const result = await client.callTool({ name: 'search', arguments: { query: 'parser' } });
      expect(JSON.stringify(result.content)).toContain('Note from the worker');
      expect(savedServerRequests).toEqual([]);
    } finally {
      await client.close();
    }
  }, 60_000);
});
