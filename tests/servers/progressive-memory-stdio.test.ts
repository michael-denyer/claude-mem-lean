import { describe, expect, it } from 'bun:test';
import { Database } from 'bun:sqlite';
import express from 'express';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { SessionStore } from '../../src/services/sqlite/SessionStore.js';
import { SessionSearch } from '../../src/services/sqlite/SessionSearch.js';
import { SearchManager } from '../../src/services/worker/SearchManager.js';
import { FormattingService } from '../../src/services/worker/FormattingService.js';
import { TimelineService } from '../../src/services/worker/TimelineService.js';
import { ModeManager } from '../../src/services/domain/ModeManager.js';
import { SearchRoutes } from '../../src/services/worker/http/routes/SearchRoutes.js';
import { MemoryRoutes } from '../../src/services/worker/http/routes/MemoryRoutes.js';
import { WorkStateRoutes } from '../../src/services/worker/http/routes/WorkStateRoutes.js';
import type { DatabaseManager } from '../../src/services/worker/DatabaseManager.js';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { join } from 'node:path';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';

function modelText(result: CallToolResult): string {
  expect(result.structuredContent).toBeUndefined();
  const text = result.content.filter(block => block.type === 'text').map(block => block.text).join('\n');
  expect(() => JSON.parse(text)).toThrow();
  return text;
}

describe('built local MCP Dumb search stdio integration', () => {
  it('advertises Dumb search, restores the layered tools and delivers curated text through the real stdio transport', async () => {
    ModeManager.getInstance().loadMode('code');
    const db = new Database(':memory:');
    const store = new SessionStore(db);
    const project = 'stdio-progressive-fixture';
    const memory = store.getOrCreateManualSession(project);
    const saved = store.storeObservation(memory, project, {
      type: 'decision', title: 'Authentication token expiry', subtitle: null, narrative: 'PRIVATE_STDIO_BODY',
      facts: [], concepts: [], files_read: [], files_modified: [],
    }, 1, 0, Date.now());
    const summary = store.storeSummary(memory, project, {
      request: 'Authentication session summary', investigated: '', learned: '', completed: '', next_steps: '', notes: null,
    }, 1, 0, Date.now());
    const promptSession = store.createSDKSession('stdio-prompt-content', project, 'Authentication prompt');
    const promptId = store.saveUserPrompt('stdio-prompt-content', 1, 'Authentication prompt', promptSession);
    expect(summary.id).toBe(saved.id);
    expect(promptId).toBe(saved.id);
    const literals = [
      { project: 'stdio-json-object', title: 'Configuration timeout example', body: '{"timeoutSeconds":30}' },
      { project: 'stdio-json-array', title: 'Staging environment example', body: '["use staging"]' },
    ].map(fixture => ({ ...fixture, id: store.storeObservation(store.getOrCreateManualSession(fixture.project), fixture.project, {
      type: 'decision', title: fixture.title, subtitle: null, narrative: fixture.body,
      facts: [], concepts: [], files_read: [], files_modified: [],
    }, 1, 0, Date.now()).id }));
    const manager = new SearchManager(new SessionSearch(db), store, null, new FormattingService(), new TimelineService());
    const app = express();
    app.use(express.json());
    app.get('/api/health', (_req, res) => res.json({ status: 'ok', version: '13.34.2' }));
    new SearchRoutes(manager).setupRoutes(app);
    const databaseManager = { getSessionStore: () => store } as unknown as DatabaseManager;
    new MemoryRoutes(databaseManager, project).setupRoutes(app);
    new WorkStateRoutes(databaseManager).setupRoutes(app);
    app.post('/api/observations/batch', (req, res) => res.json(store.getObservationsByIds(req.body.ids)));
    app.post('/api/tool-uses/batch', (_req, res) => res.json([{ id: 7, tool_name: 'Read', tool_input: '{"file_path":"src/auth.ts"}', tool_response: '{"content":"Selected raw evidence"}', metadata: 'PRIVATE_TOOL_METADATA' }]));
    const corpus = { name: 'fixture', stats: { observation_count: 1, token_estimate: 42 }, session_id: null, system_prompt: 'PRIVATE_CORPUS_PROMPT', observations: [saved] };
    app.get('/api/corpus', (_req, res) => res.json({ content: [{ type: 'text', text: JSON.stringify([corpus]) }] }));
    app.post('/api/corpus', (_req, res) => res.json(corpus));
    app.post('/api/corpus/:name/prime', (_req, res) => res.json({ name: 'fixture', session_id: 'PRIVATE_CORPUS_SESSION' }));
    app.post('/api/corpus/:name/reprime', (_req, res) => res.json({ name: 'fixture', session_id: 'PRIVATE_CORPUS_SESSION' }));
    app.post('/api/corpus/:name/rebuild', (_req, res) => res.json(corpus));
    app.post('/api/corpus/:name/query', (_req, res) => res.json({ answer: 'A selected corpus answer.', session_id: 'PRIVATE_CORPUS_SESSION' }));
    const server = app.listen(0, '127.0.0.1');
    await new Promise<void>(resolve => server.once('listening', resolve));
    const address = server.address() as { port: number };
    const dataDir = mkdtempSync(join(tmpdir(), 'progressive-memory-stdio-'));
    const transport = new StdioClientTransport({
      command: 'node', args: [join(process.cwd(), 'plugin/scripts/mcp-server.cjs')], cwd: process.cwd(), stderr: 'pipe',
      env: { ...process.env, CLAUDE_MEM_DATA_DIR: dataDir, CLAUDE_MEM_WORKER_PORT: String(address.port), CLAUDE_MEM_WORKER_HOST: '127.0.0.1', CLAUDE_MEM_WORKER_AUTOSTART: 'false' } as Record<string, string>,
    });
    const client = new Client({ name: 'progressive-stdio-fixture', version: '1' });
    transport.stderr?.on('data', () => {});
    try {
      await client.connect(transport);
      const listing = await client.listTools();
      expect(listing.tools.find(tool => tool.name === 'dumb_search')?.annotations?.readOnlyHint).toBe(true);
      expect(listing.tools.some(tool => tool.name === 'mem_search' || tool.name === 'flash_search')).toBe(false);
      expect(listing.tools.find(tool => tool.name === 'dumb_search')?.description).toContain('Doesn’t reason about the results. Fast, but shallow. Use Smart for reliable recall.');
      expect(listing.tools.find(tool => tool.name === 'search')?.description).toStartWith('Smart search (default), step 1:');
      expect(listing.tools.some(tool => tool.name === 'save_memory')).toBe(true);
      for (const format of [undefined, 'json']) {
        const index = modelText(await client.callTool({ name: 'search', arguments: {
          query: 'authentication', project, ...(format ? { format } : {}),
        } }) as CallToolResult);
        expect(index).toContain(`#${saved.id}`);
        expect(index).toContain(`#S${summary.id}`);
        expect(index).toContain(`#P${promptId}`);
        expect(index).not.toContain('PRIVATE_STDIO_BODY');
        if (format === 'json') expect(index).toContain('never pass S/P IDs');
      }
      const flash = modelText(await client.callTool({ name: 'dumb_search', arguments: { query: 'authentication', project } }) as CallToolResult);
      expect(flash).toStartWith('dumb-search — selected details');
      expect(flash).toContain('PRIVATE_STDIO_BODY');
      for (const fixture of literals) {
        const automatic = modelText(await client.callTool({ name: 'dumb_search', arguments: { query: fixture.title, project: fixture.project } }) as CallToolResult);
        expect(automatic).toContain(fixture.body);
        expect(automatic).not.toContain('No readable memory details');
      }
      const bad = await client.callTool({ name: 'dumb_search', arguments: { query: 'authentication', limit: 1000 } }) as CallToolResult;
      expect(bad.isError).toBe(true);
      expect(modelText(bad)).toContain('limit must be an integer');
      const note = modelText(await client.callTool({ name: 'save_memory', arguments: { text: 'A durable SQLite fixture note.', title: 'Saved fixture note', project } }) as CallToolResult);
      expect(note).toStartWith('Saved memory #');
      expect(note).not.toContain('A durable SQLite fixture note.');
      expect(store.getObservationById(Number(/#(\d+):/.exec(note)?.[1]))?.narrative).toBe('A durable SQLite fixture note.');
      const details = modelText(await client.callTool({ name: 'get_observations', arguments: { ids: [saved.id] } }) as CallToolResult);
      expect(details).toContain('PRIVATE_STDIO_BODY');
      expect(details).not.toContain('sdk_session_id');
      const raw = modelText(await client.callTool({ name: 'get_tool_uses', arguments: { ids: [7] } }) as CallToolResult);
      expect(raw).toContain('file_path: src/auth.ts');
      expect(raw).not.toContain('PRIVATE_TOOL_METADATA');
      for (const name of ['list_corpora', 'build_corpus', 'prime_corpus', 'reprime_corpus', 'rebuild_corpus', 'query_corpus']) {
        const args = name === 'list_corpora' ? {} : name === 'query_corpus' ? { name: 'fixture', question: 'What happened?' } : { name: 'fixture' };
        const output = modelText(await client.callTool({ name, arguments: args }) as CallToolResult);
        expect(output).not.toContain('PRIVATE_CORPUS_');
        expect(output).not.toContain('system_prompt');
      }
      const work = modelText(await client.callTool({ name: 'work_state_write', arguments: { list: 'stdio-fixture', fields: { task: 'Verify readable output', status: 'doing' } } }) as CallToolResult);
      expect(work).toContain('Verify readable output');
      const read = modelText(await client.callTool({ name: 'work_state_read', arguments: { list: 'stdio-fixture' } }) as CallToolResult);
      expect(read).toContain('Verify readable output');
    } finally {
      await client.close();
      await transport.close();
      await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
      db.close();
      rmSync(dataDir, { recursive: true, force: true });
    }
  }, 15_000);
});
