import { afterAll } from 'bun:test';
import { Database } from 'bun:sqlite';
import { appendFileSync, mkdtempSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { releaseOnnxRuntimeForExit } from './helpers/onnxruntime-exit-guard.js';

/**
 * Data-dir tripwire (Phase 6, worker-restart plan): no test may ever touch the
 * real ~/.claude-mem. src/shared/paths.ts freezes DATA_DIR at first evaluation
 * (env CLAUDE_MEM_DATA_DIR wins), and module-level consts like ProcessManager's
 * PID_FILE inherit that frozen value — so the env var must point at a safe
 * directory BEFORE any application module loads. The runner preload clears
 * the inherited setting before importing this module. Fixture subprocesses
 * can also preload this module directly with their own data directory.
 * Only the process that creates a temporary directory removes it on exit.
 */
if (!process.env.CLAUDE_MEM_DATA_DIR) {
  const dataDir = mkdtempSync(join(tmpdir(), 'claude-mem-test-run-'));
  process.env.CLAUDE_MEM_DATA_DIR = dataDir;
  process.on('exit', () => {
    try {
      rmSync(dataDir, { recursive: true, force: true });
    } catch (error) {
      console.warn(`Could not remove test data directory ${dataDir}:`, error);
    }
  });
}

// Unit and worker fixture tests opt into vector search only with injected
// embeddings. A fixture that saves memory must never download model weights.
process.env.CLAUDE_MEM_SEARCH_BY_MEANING ??= 'false';

// A run that loaded the embedding model ended, on macOS, in "panic: A C++
// exception occurred" (Abort trap: 6, exit 134) after every test had passed,
// so the run failed. See tests/helpers/onnxruntime-exit-guard.ts. A preload's
// afterAll runs once, after the last test file. When
// CLAUDE_MEM_ORT_EXIT_GUARD_REPORT names a file, the result is added to it,
// so tests/infrastructure/onnxruntime-exit-guard.test.ts can check this hook.
try {
  afterAll(() => {
    const result = releaseOnnxRuntimeForExit();
    const report = process.env.CLAUDE_MEM_ORT_EXIT_GUARD_REPORT;
    if (report) appendFileSync(report, `guard ${result}\n`);
  });
} catch {
  // not under `bun test`
}

/**
 * The provider fallback defaults to the Anthropic plan and is used only when a
 * Claude login or key exists (src/shared/claude-fallback-readiness.ts). That
 * check reads the developer's real ~/.claude.json and Claude credentials, so
 * pin it to "no Claude login" for every test: a suite must not pass or fail
 * depending on whether the machine running it is signed in to Claude. Tests
 * that exercise the Claude fallback opt in with setClaudeFallbackReadinessForTesting
 * (imported from the import-free override module so nothing else loads early).
 */
const { setClaudeFallbackReadinessForTesting } = await import('../src/shared/claude-fallback-readiness-override.js');
setClaudeFallbackReadinessForTesting(() => false);

// SQLite 3.37 rejects .get() on RETURNING statements. Catch prepared-variable
// reads too, which the source scanner cannot associate with their SQL.
for (const method of ['prepare', 'query'] as const) {
  const original = Database.prototype[method];
  Database.prototype[method] = function (this: Database, sql: string, ...args: unknown[]) {
    const statement = Reflect.apply(original, this, [sql, ...args]);
    if (/\bRETURNING\b/i.test(sql)) {
      statement.get = () => { throw new Error('Read SQLite RETURNING statements with .all(), not .get()'); };
    }
    return statement;
  } as typeof original;
}
