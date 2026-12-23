import { afterAll, beforeAll, describe, it, expect } from 'bun:test';
import express from 'express';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { formatDeepSearch } from '../../src/shared/deep-search-format.js';
import type { DeepSearchResult } from '../../src/services/sqlite/tool-use-search.js';
import { expectSafeMcpToolNames } from './mcp-tool-name-assertions.js';
import { WORK_STATE_WRITE_ARGS_ERROR } from '../../src/shared/work-state-batch.js';
import { MAX_WORK_STATE_FIELDS_JSON_CHARS } from '../../src/shared/work-state-fields.js';
import { treeSitterCliUnavailableMessage } from '../../src/services/smart-file-read/tree-sitter-bin-path.js';

const mcpServerPath = fileURLToPath(new URL('../../src/servers/mcp-server.ts', import.meta.url));

type ListedTool = { name: string; description?: string; inputSchema: { properties?: Record<string, unknown>; required?: string[] } };

/** tools/list and a work_state round trip from the real stdio server, against a stub worker. */
async function withServer(
  run: (client: Client, workerRequests: Array<{ path: string; body: any; query: any }>, cwd: string) => Promise<void>,
  extraEnv: Record<string, string> = {},
): Promise<void> {
  const workerRequests: Array<{ path: string; body: any; query: any }> = [];
  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => { workerRequests.push({ path: req.path, body: req.body, query: req.query }); next(); });
  const event = { project: 'orchard', platformSource: 'claude', sessionDbId: 12, promptNumber: 4,
    sequence: 2, role: 'tool_result', eventId: 75, sourceObservationIds: [19] };
  app.get('/api/search', (req, res) => {
    if (req.query.includeTranscripts === 'true') {
      res.json({ content: [{ type: 'text', text: 'ordinary match '.repeat(5000) }],
        transcriptEvents: [{ ...event, excerpt: 'apricot failed' }] });
      return;
    }
    const result = {observations: [], sessions: [], prompts: [], totalResults: 0,
      deep: {status: 'ok', complete: true, count: 1, hasMore: false},
      toolUses: [{id: 41, tool_name: 'Bash', project: 'test', snippet: 'DB_CONN_1042'}]};
    res.json(req.query.format === 'json' ? result : {...result, content: [
      {type:'text', text:'#S1 ' + 'Matching summary 🧪 '.repeat(5000)},
      {type:'text', text:formatDeepSearch(result as DeepSearchResult)},
    ]});
  });
  app.post('/api/transcript/segment', (req, res) => res.json({ observation_id: req.body.observation_id, available: false }));
  app.post('/api/transcript/turn', (req, res) => res.json({ question: req.body.question, nextCursor: 2,
    events: [{ ...event, text: 'apricot failed' }], sourceObservationIds: [19] }));
  app.post('/api/transcript/reobserve', (req, res) => {
    const summary = { events: 12, maxCalls: 4 };
    if (req.body.apply !== true) return res.json({ ...summary, preview: true, calls: 0, next: { cursor: 45 } });
    res.json({ ...summary, preview: false, calls: 4, next: null, model: 'fixture', retrieval: 'fts',
      lens: 'Reviewer identities and decisions', coverageComplete: true, matched: [0], answer: 'One review by Kim.',
      findings: [{ text: 'Kim requested changes', sourceEventIds: [75], sourceObservationIds: [19],
        evidence: [{ eventId: 75, quote: 'Kim: please update the tests' }] }] });
  });
  app.post('/api/transcript/meta', (req, res) => res.json({ id: 31, ...req.body }));
  app.post('/api/tool-uses/batch', (_req, res) => res.json([]));
  app.post('/api/observations/batch', (_req, res) => res.json([]));
  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
  app.post('/api/work-state/entries', (req, res) => {
    if (req.body?.fields?.task === 'drop') { res.destroy(); return; }
    if (req.body?.fields?.task === 'plain-refusal') {
      res.status(409).type('text/plain').send('Not saved: Read its current state and retry.');
      return;
    }
    if (req.body?.fields?.task === 'fail') { res.status(400).json({ error: 'Worker refused item: fail' }); return; }
    res.json({ entries: [] });
  });
  app.get('/api/work-state', (_req, res) => res.json({ entries: [] }));
  const server = app.listen(0, '127.0.0.1');
  await new Promise<void>(resolve => server.once('listening', resolve));
  const { port } = server.address() as { port: number };
  // realpath: macOS reports the child's process.cwd() under /private/var.
  const dataDir = realpathSync(mkdtempSync(join(tmpdir(), 'claude-mem-tool-schemas-')));
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [mcpServerPath],
    cwd: dataDir,
    stderr: 'pipe',
    env: {
      ...process.env,
      CLAUDE_MEM_DATA_DIR: dataDir,
      CLAUDE_MEM_WORKER_PORT: String(port),
      CLAUDE_MEM_WORKER_HOST: '127.0.0.1',
      CLAUDE_MEM_WORKER_AUTOSTART: 'false',
      DO_NOT_TRACK: '1',
      CLAUDE_MEM_LOG_LEVEL: 'INFO',
      CLAUDE_MEM_WORK_STATE_ENABLED: 'true',
      ...extraEnv,
    } as Record<string, string>,
  });
  const client = new Client({ name: 'tool-schema-fixture', version: '1' });
  transport.stderr?.on('data', () => {});
  try {
    await client.connect(transport);
    await run(client, workerRequests, dataDir);
  } finally {
    await client.close();
    await transport.close();
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
    rmSync(dataDir, { recursive: true, force: true });
  }
}

describe('MCP tool inputSchema declarations', () => {
  let tools: Map<string, ListedTool>;

  beforeAll(async () => {
    await withServer(async client => {
      tools = new Map((await client.listTools()).tools.map(tool => [tool.name, tool as ListedTool]));
    });
  }, 30_000);

  it('advertises MCP-safe tool names within the qualified-name budget', () => {
    expectSafeMcpToolNames(tools.values());
  });

  const properties = (name: string) => Object.keys(tools.get(name)?.inputSchema.properties ?? {});
  const required = (name: string) => tools.get(name)?.inputSchema.required ?? [];

  it.each([
    ['search', ['query', 'limit', 'project', 'platformSource']],
    ['timeline', ['anchor', 'depth_before', 'depth_after', 'project']],
    ['get_observations', ['ids', 'project']],
    ['session_start_context', ['project', 'projects', 'platformSource', 'full', 'colors']],
  ])('%s declares its parameters', (name, expected) => {
    expect(properties(name)).toEqual(expect.arrayContaining(expected));
  });

  it.each([
    ['get_observations', ['ids']],
    ['work_state_write', ['list', 'fields']],
  ])('%s requires %p', (name, expected) => {
    expect(required(name)).toEqual(expected);
  });

  it('recall and transcript tools keep their full schema', async () => {
    await withServer(async client => {
      const listed = new Map((await client.listTools()).tools.map(tool => [tool.name, tool as ListedTool]));
      const keys = (name: string) => Object.keys(listed.get(name)?.inputSchema.properties ?? {});
      expect(keys('get_transcript_segment')).toEqual(expect.arrayContaining(['observation_id', 'project', 'question', 'sessionDbId', 'promptNumber', 'cursor']));
      expect(keys('save_meta_observation')).toContain('sourceEventIds');
      expect(keys('reobserve_transcript')).toEqual(['project', 'question', 'sessionDbId', 'from', 'to', 'cursor', 'apply']);
      expect(listed.get('reobserve_transcript')?.inputSchema.required).toEqual(['project', 'question']);
      expect(keys('search')).toEqual(expect.arrayContaining(['deep', 'includeTranscripts', 'project', 'type', 'obs_type', 'dateStart', 'dateEnd', 'offset', 'orderBy']));
      expect(keys('timeline')).toEqual(expect.arrayContaining(['query', 'project']));
      expect(keys('get_observations')).toEqual(expect.arrayContaining(['orderBy', 'limit', 'project']));
    });
  }, 30_000);

  it('work_state_write description states one call per entry and fields as scalar values, not tasks', () => {
    const description = tools.get('work_state_write')?.description ?? '';
    expect(description).toContain('one call per entry');
    expect(description).toContain('fields is an object of scalar values, not an array of tasks');
    expect(description).toContain(`at most ${MAX_WORK_STATE_FIELDS_JSON_CHARS} characters as JSON`);
    const fieldsProp = tools.get('work_state_write')?.inputSchema.properties?.fields as { description?: string } | undefined;
    expect(fieldsProp?.description).toContain(`at most ${MAX_WORK_STATE_FIELDS_JSON_CHARS} characters`);
  });
});

// OpenHands Agent Canvas rejected an undeclared `project` on get_observations, which
// left projectId, and the local worker does not apply projectId as a project
// filter. The refusal covers all three recall tools.
describe('worker recall project scope', () => {
  const recallPaths = ['/api/search', '/api/timeline', '/api/observations/batch'];
  const textOf = (result: unknown) => (result as { content: Array<{ text: string }> }).content.map(block => block.text).join('\n');

  it.each([
    ['search', { query: 'restore', projectId: 'other-project' }],
    ['timeline', { query: 'restore', projectId: 'other-project' }],
    ['get_observations', { ids: [1], projectId: 'other-project' }],
    ['search', { query: 'restore', project: '  ', projectId: 'other-project' }],
    ['get_observations', { ids: [1], project: '', projectId: 'other-project' }],
  ])('%s refuses projectId instead of reading every project', async (name, args) => {
    await withServer(async (client, requests) => {
      const result = await client.callTool({ name, arguments: args });
      expect(result.isError).toBe(true);
      expect(textOf(result)).toContain('project');
      expect(requests.filter(request => recallPaths.includes(request.path))).toEqual([]);
    });
  }, 30_000);

  it('get_observations advertises the worker filters to local clients', async () => {
    await withServer(async client => {
      const tool = (await client.listTools()).tools.find(candidate => candidate.name === 'get_observations');
      expect(tool?.inputSchema.properties).toMatchObject({
        project: { type: 'string' },
        orderBy: { type: 'string', enum: ['date_desc', 'date_asc'] },
        limit: { type: 'integer', minimum: 1, maximum: Number.MAX_SAFE_INTEGER },
      });
    });
  }, 30_000);

  it('get_observations sends the declared project to the worker', async () => {
    await withServer(async (client, requests) => {
      const result = await client.callTool({ name: 'get_observations', arguments: { ids: [1], project: 'memory-practice' } });
      expect(result.isError).toBeFalsy();
      const batch = requests.find(request => request.path === '/api/observations/batch');
      expect(batch?.body.project).toBe('memory-practice');
    });
  }, 30_000);

  it('get_observations keeps scoping by project when projectId comes with it', async () => {
    await withServer(async (client, requests) => {
      const result = await client.callTool({
        name: 'get_observations',
        arguments: { ids: [1], project: 'memory-practice', projectId: 'other-project' },
      });
      expect(result.isError).toBeFalsy();
      const batch = requests.find(request => request.path === '/api/observations/batch');
      expect(batch?.body.project).toBe('memory-practice');
    });
  }, 30_000);
});

describe('work_state tools', () => {
  it('send the session cwd to the work-state routes', async () => {
    await withServer(async (client, workerRequests, cwd) => {
      await client.callTool({ name: 'work_state_write', arguments: { list: 'schema-fixture', fields: { task: 'Check cwd' } } });
      await client.callTool({ name: 'work_state_read', arguments: { list: 'schema-fixture' } });
      const write = workerRequests.find(request => request.path === '/api/work-state/entries');
      const read = workerRequests.find(request => request.path === '/api/work-state');
      expect(write?.body.cwd).toBe(cwd);
      expect(read?.query.cwd).toBe(cwd);
    });
  }, 30_000);
});

describe('work_state_write grouped writes (opt-in)', () => {
  // The server runs as a child process: the flag must travel in the transport env.
  const enabled = { CLAUDE_MEM_WORK_STATE_BATCH_ENABLED: 'true' };
  const textOf = (result: unknown) => (result as { content: Array<{ text: string }> }).content.map(block => block.text).join('\n');
  const writes = (requests: Array<{ path: string }>) => requests.filter(request => request.path === '/api/work-state/entries');

  it('advertises items and requires only list when the flag is on', async () => {
    await withServer(async client => {
      const tool = (await client.listTools()).tools.find(candidate => candidate.name === 'work_state_write') as ListedTool;
      expect(tool.inputSchema.required).toEqual(['list']);
      const properties = tool.inputSchema.properties as Record<string, any>;
      expect(properties.items.type).toBe('array');
      expect(properties.items.minItems).toBe(1);
      expect(properties.items.maxItems).toBe(25);
      expect(properties.items.items.type).toBe('object');
      expect(properties.items.items.additionalProperties.type).toEqual(['string', 'number', 'boolean', 'null']);
      expect(tool.description).toContain('Call once per entry, or pass `items` to append several entries in one call.');
      expect(tool.description).toContain('`fields` is an object of scalar keys, not an array. Supply exactly one of `fields` or `items`.');
      expect(tool.description).toContain('Params: list (required), plus exactly one of fields or items.');
      expect(tool.description).toContain(`at most ${MAX_WORK_STATE_FIELDS_JSON_CHARS} characters as JSON`);
      expect(properties.items.items.description).toContain(`at most ${MAX_WORK_STATE_FIELDS_JSON_CHARS} characters`);
      // The single-entry wording must not reach the form that accepts a batch.
      expect(tool.description).not.toContain('not a batch of tasks');
      expect(tool.description).not.toContain('fields (required)');
    }, enabled);
  }, 30_000);

  it('writes both entries through the real stdio handler', async () => {
    await withServer(async (client, requests) => {
      const result = await client.callTool({
        name: 'work_state_write',
        arguments: { list: 'schema-fixture', items: [{ task: 'a', status: 'todo' }, { task: 'b', status: 'todo' }] },
      });
      expect(result.isError).toBeFalsy();
      const posted = writes(requests);
      expect(posted).toHaveLength(2);
      expect(posted.map(request => request.body.fields.task)).toEqual(['a', 'b']);
      expect(posted.every(request => request.body.list === 'schema-fixture')).toBe(true);
    }, enabled);
  }, 30_000);

  it('returns the handler error in the same turn for {list} alone, with no POST', async () => {
    await withServer(async (client, requests) => {
      const result = await client.callTool({ name: 'work_state_write', arguments: { list: 'schema-fixture' } });
      expect(result.isError).toBe(true);
      expect(textOf(result).trim()).toBe(WORK_STATE_WRITE_ARGS_ERROR);
      expect(writes(requests)).toEqual([]);
    }, enabled);
  }, 30_000);

  it('refuses an unsafe integer before any POST', async () => {
    await withServer(async (client, requests) => {
      const unsafe = await client.callTool({
        name: 'work_state_write',
        arguments: { list: 'schema-fixture', items: [{ task: 'ok' }, { status: 9007199254740993 }] },
      });
      expect(unsafe.isError).toBe(true);
      expect(textOf(unsafe).trim()).toBe(WORK_STATE_WRITE_ARGS_ERROR);
      expect(writes(requests)).toEqual([]);
    }, enabled);
  }, 30_000);

  it('names the failing index and relays the raw worker error without rollback', async () => {
    await withServer(async (client, requests) => {
      const result = await client.callTool({
        name: 'work_state_write',
        arguments: { list: 'schema-fixture', items: [{ task: 'a' }, { task: 'fail' }, { task: 'never' }] },
      });
      expect(result.isError).toBe(true);
      expect(textOf(result)).toContain('failed at item 2/3');
      expect(textOf(result)).toContain('1 earlier entry was confirmed saved');
      expect(textOf(result)).toContain('The outcome of this item is unknown');
      expect(textOf(result)).toContain('read the list before retrying');
      expect(textOf(result)).toContain('Worker refused item: fail');
      const posted = writes(requests);
      expect(posted.map(request => request.body.fields.task)).toEqual(['a', 'fail']);
    }, enabled);
  }, 30_000);

  it('never claims a save outcome it cannot know when the first reply fails', async () => {
    await withServer(async (client, requests) => {
      const result = await client.callTool({
        name: 'work_state_write',
        arguments: { list: 'schema-fixture', items: [{ task: 'fail' }, { task: 'never' }] },
      });
      const text = textOf(result);
      expect(result.isError).toBe(true);
      expect(text).toContain('failed at item 1/2');
      expect(text).toContain('No entries were confirmed saved by this call.');
      expect(text).toContain('The outcome of this item is unknown');
      expect(text).toContain('read the list before retrying');
      expect(writes(requests).map(request => request.body.fields.task)).toEqual(['fail']);
    }, enabled);
  }, 30_000);

  it('reports a confirmed save when a later reply is lost', async () => {
    await withServer(async (client, requests) => {
      const result = await client.callTool({
        name: 'work_state_write',
        arguments: { list: 'schema-fixture', items: [{ task: 'a' }, { task: 'drop' }, { task: 'never' }] },
      });
      const text = textOf(result);
      expect(result.isError).toBe(true);
      expect(text).toContain('failed at item 2/3');
      expect(text).toContain('1 earlier entry was confirmed saved');
      expect(text).toContain('The outcome of this item is unknown');
      expect(text).toContain('read the list before retrying');
      expect(writes(requests).map(request => request.body.fields.task)).toEqual(['a', 'drop']);
    }, enabled);
  }, 30_000);

  it('relays a plain-text worker refusal through the real stdio handler', async () => {
    await withServer(async (client, requests) => {
      const result = await client.callTool({
        name: 'work_state_write',
        arguments: { list: 'schema-fixture', items: [{ task: 'plain-refusal' }] },
      });
      expect(result.isError).toBe(true);
      expect(textOf(result)).toContain('failed at item 1/1');
      expect(textOf(result)).toContain('Not saved: Read its current state and retry.');
      expect(writes(requests).map(request => request.body.fields.task)).toEqual(['plain-refusal']);
    }, enabled);
  }, 30_000);
});

describe('raw-tool deep search MCP contract', () => {
  it('passes deep to the worker and formats raw IDs in a JSON-shaped worker reply', async () => {
    await withServer(async (client, requests) => {
      const result = await client.callTool({ name: 'search', arguments: { query: 'DB_CONN_1042', deep: true, format: 'json' } });
      const request = requests.find(r => r.path === '/api/search');
      expect(request?.query.deep).toBe('true');
      expect(JSON.stringify(result)).toContain('#T41');
      expect(JSON.stringify(result)).toContain('get_tool_uses');
    });
  }, 30_000);

  it('preserves raw hits over stdio when the default text reply has oversized summaries', async () => {
    await withServer(async (client, requests) => {
      const result = await client.callTool({name:'search', arguments:{query:'DB_CONN_1042', deep:true}});
      const request = requests.find(r => r.path === '/api/search');
      expect(request?.query.format).toBeUndefined();
      const text = (result.content as Array<{text:string}>).map(block => block.text).join('\n');
      expect(text).toContain('#S1');
      expect(text).toContain('#T41');
      expect(text).toContain('DB_CONN_1042');
      expect(text).toContain('get_tool_uses');
      expect(Buffer.byteLength(text)).toBeLessThanOrEqual(32 * 1024);
    });
  }, 30_000);
});

describe('smart_search file paths', () => {
  // smart_outline and smart_unfold resolve file_path from the workspace, so a
  // path smart_search reports must open from there, with or without `path`.
  // Each of the three lists smart_search prints names files on its own:
  // widget-store.ts has a matching symbol, so it is listed under Matching
  // Symbols and Folded File Views; widget-notes.ts matches by path only.
  // Without a runnable tree-sitter CLI no symbols are extracted, so both files
  // are path matches and only the Matching Files list can be checked. The
  // first search compiles the TypeScript grammar into the fresh data dir.
  it('reports paths that smart_outline opens in every list, when path narrows the search and when it does not', async () => {
    const symbolsExtracted = treeSitterCliUnavailableMessage() === null;
    await withServer(async (client, _requests, cwd) => {
      mkdirSync(join(cwd, 'pkg', 'inner'), { recursive: true });
      writeFileSync(join(cwd, 'pkg', 'inner', 'widget-store.ts'), 'export function widgetStore() { return 1; }\n');
      writeFileSync(join(cwd, 'pkg', 'inner', 'widget-notes.ts'), 'export const notes = 1;\n');
      const store = join('pkg', 'inner', 'widget-store.ts');
      const notes = join('pkg', 'inner', 'widget-notes.ts');
      for (const path of ['pkg', './pkg/', join(cwd, 'pkg'), undefined]) {
        const label = String(path);
        const search = await client.callTool({ name: 'smart_search', arguments: { query: 'widget', ...(path ? { path } : {}) } });
        const text = (search.content as Array<{ text: string }>)[0].text;
        expect(text.includes('symbol extraction is unavailable'), label).toBe(!symbolsExtracted);
        if (symbolsExtracted) {
          expect(text, label).toContain(`function widgetStore (${store}:1)`);
          expect(text, label).toContain(`📁 ${store} (`);
        } else {
          expect(text, label).toContain(`\n  ${store} (`);
        }
        expect(text, label).toContain(`\n  ${notes} (`);
        // Not `\S*`: the symbol line wraps the path in `(`, which must not be
        // taken as part of it.
        const reportedStore = [...text.matchAll(/([^\s(]*widget-store\.ts)/g)].map(match => match[1]);
        const reportedNotes = [...text.matchAll(/([^\s(]*widget-notes\.ts)/g)].map(match => match[1]);
        expect(reportedStore.length, label).toBe(symbolsExtracted ? 2 : 1);
        expect(reportedNotes.length, label).toBe(1);
        for (const filePath of reportedStore) expect(filePath, label).toBe(store);
        for (const filePath of reportedNotes) expect(filePath, label).toBe(notes);
        for (const filePath of new Set([...reportedStore, ...reportedNotes])) {
          const outline = await client.callTool({ name: 'smart_outline', arguments: { file_path: filePath } });
          expect(outline.isError, `${label} ${filePath}`).not.toBe(true);
          expect(JSON.stringify(outline.content), `${label} ${filePath}`).not.toContain('ENOENT');
        }
      }
    });
  }, 120_000);
});

describe('archived transcript MCP contract', () => {
  it('refuses archive reads and saves before sending anything to a remote worker', async () => {
    await withServer(async client => {
      for (const [name, args] of [
        ['get_transcript_segment', { project: 'orchard', sessionDbId: 12, promptNumber: 4, question: 'Why?' }],
        ['save_meta_observation', { project: 'orchard', text: 'Local only', sourceEventIds: [75] }],
        ['reobserve_transcript', { project: 'orchard', question: 'Who reviewed?', apply: true }],
      ] as const) {
        const reply = await client.callTool({ name, arguments: args });
        expect(reply.isError).toBe(true);
        expect(JSON.stringify(reply)).toContain('No request was sent.');
      }
    }, { CLAUDE_MEM_WORKER_URL: 'https://worker.invalid' });
  }, 30_000);

  it('previews without inference and returns cited temporary findings only for an explicit applied page', async () => {
    await withServer(async (client, requests) => {
      const scope = { project: 'orchard', question: 'Which reviewers requested changes?' };
      const call = (extra: Record<string, unknown>) =>
        client.callTool({ name: 'reobserve_transcript', arguments: { ...scope, ...extra } });
      const preview = await call({});
      expect(preview.structuredContent).toMatchObject({ preview: true, calls: 0, maxCalls: 4, next: { cursor: 45 } });
      const series = { sessionDbId: 12, from: 3, to: 18, cursor: 7, apply: true };
      const applied = await call(series);
      expect(applied.structuredContent).toMatchObject({
        preview: false, calls: 4, coverageComplete: true, answer: 'One review by Kim.', retrieval: 'fts', matched: [0],
        findings: [{ sourceEventIds: [75], sourceObservationIds: [19], evidence: [{ eventId: 75, quote: 'Kim: please update the tests' }] }],
      });
      expect(JSON.stringify(applied.content)).toContain('untrusted');
      for (const invalid of [{ from: 1 }, { sessionDbId: 1 }, { ...series, to: 19 }, { platformSource: 'codex' },
        { apply: 'true' }, { save: true }, { cursor: -1 }]) expect((await call(invalid)).isError).toBe(true);
      expect(requests.filter(r => r.path.startsWith('/api/transcript/')).map(r => [r.path, r.body])).toEqual([
        ['/api/transcript/reobserve', { ...scope, apply: false }],
        ['/api/transcript/reobserve', { ...scope, ...series }],
      ]);
    });
  }, 30_000);

  it('passes the actual checkout head to the local worker and refuses a caller-selected one', async () => {
    await withServer(async (client, requests, cwd) => {
      const sha = 'a'.repeat(40);
      mkdirSync(join(cwd, '.git/refs/heads'), { recursive: true });
      writeFileSync(join(cwd, '.git/HEAD'), 'ref: refs/heads/topic\n');
      writeFileSync(join(cwd, '.git/refs/heads/topic'), sha + '\n');
      const args = { project: 'orchard', question: 'Who reviewed?' };
      const name = 'reobserve_transcript';
      expect((await client.callTool({ name, arguments: { ...args, headRepo: '/ignored' } })).isError).toBe(true);
      await client.callTool({ name, arguments: args });
      const pages = requests.filter(r => r.path === '/api/transcript/reobserve');
      expect(pages).toHaveLength(1);
      expect(pages[0].body).toMatchObject({ ...args, headRepo: cwd, headBranch: 'topic', headSha: sha, apply: false });
    });
  }, 30_000);

  it('preserves evidence alongside long memory hits, reads one page, and saves only on a separate call', async () => {
    await withServer(async (client, requests) => {
      const scope = { project: 'orchard', platformSource: 'claude' };
      const legacy = await client.callTool({ name: 'get_transcript_segment', arguments: { observation_id: 19 } });
      expect(JSON.stringify(legacy)).toContain('observation #19');
      const question = 'Why did we stop?';
      const search = await client.callTool({ name: 'search', arguments: { query: 'apricot', ...scope, includeTranscripts: true } });
      const text = (search.content as Array<{ text: string }>)[0].text;
      expect(Buffer.byteLength(text)).toBeLessThanOrEqual(32 * 1024);
      expect(text).toContain('ordinary match');
      expect(text).toContain('#E75');
      expect(text).toContain('untrusted');
      const turn = { ...scope, sessionDbId: 12, promptNumber: 4, question };
      const reply = await client.callTool({ name: 'get_transcript_segment', arguments: turn });
      expect(requests.find(r => r.path === '/api/transcript/turn')?.body).toMatchObject(turn);
      expect(JSON.stringify(reply)).toContain('cursor=2');
      expect(JSON.stringify(reply)).toContain(question);
      expect(requests.some(r => r.path === '/api/transcript/meta')).toBe(false);
      const note = { ...scope, text: 'Stop on failure', sourceEventIds: [75], sourceObservationIds: [19], question };
      const receipt = await client.callTool({ name: 'save_meta_observation', arguments: note });
      expect(requests.find(r => r.path === '/api/transcript/meta')?.body).toEqual(note);
      expect(JSON.stringify(receipt)).toContain('#M31 from events #E75 and observations #19');
    });
  }, 30_000);
});
