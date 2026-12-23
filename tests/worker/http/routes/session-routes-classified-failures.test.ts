import { afterAll, afterEach, beforeEach, describe, expect, it, jest, mock, spyOn } from 'bun:test';
import codeMode from '../../../../plugin/modes/code.json';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { join } from 'path';
import { SettingsDefaultsManager } from '../../../../src/shared/SettingsDefaultsManager.js';
import { paths } from '../../../../src/shared/paths.js';
import * as realHookSettings from '../../../../src/shared/hook-settings.js';
import * as realProjectName from '../../../../src/utils/project-name.js';
import * as realWorkerUtils from '../../../../src/shared/worker-utils.js';

/**
 * Classified provider failures through the worker, end to end.
 *
 * Since #3999 the provider pauses on a classified error by aborting the
 * session's controller BEFORE rethrowing, so SessionRoutes must book those
 * errors even though the controller is aborted. This suite drives the REAL
 * OpenRouterProvider (only fetch is faked) through the REAL SessionRoutes and
 * dispatch, so it pins the whole chain rather than a re-implementation of the
 * provider. A refused credential is booked with its detail and cooled down,
 * never hammered once per event.
 */

// Snapshot the real namespaces EAGERLY, before the mocks below re-point them,
// so afterAll can reinstall them for every later file in a full-suite run.
const realHookSettingsSnapshot = { ...realHookSettings };
const realProjectNameSnapshot = { ...realProjectName };
const realWorkerUtilsSnapshot = { ...realWorkerUtils };

// The SessionStart hook caches settings for its short-lived process; here it
// must read the file the worker just wrote, so every call loads it fresh.
mock.module('../../../../src/shared/hook-settings.js', () => ({
  ...realHookSettingsSnapshot,
  loadFromFileOnce: () => SettingsDefaultsManager.loadFromFile(paths.settings()),
}));
mock.module('../../../../src/utils/project-name.js', () => ({
  ...realProjectNameSnapshot,
  getProjectContext: () => ({
    primary: 'classified-failures-test',
    parent: null,
    isWorktree: false,
    allProjects: ['classified-failures-test'],
  }),
}));
mock.module('../../../../src/shared/worker-utils.js', () => ({
  ...realWorkerUtilsSnapshot,
  executeWithWorkerFallback: async () => 'context from worker',
  getWorkerPort: () => 37777,
  isWorkerFallback: () => false,
}));

afterAll(() => {
  mock.module('../../../../src/shared/hook-settings.js', () => realHookSettingsSnapshot);
  mock.module('../../../../src/utils/project-name.js', () => realProjectNameSnapshot);
  mock.module('../../../../src/shared/worker-utils.js', () => realWorkerUtilsSnapshot);
});

import { logger } from '../../../../src/utils/logger.js';
import { ModeManager } from '../../../../src/services/domain/ModeManager.js';
import { SessionRoutes } from '../../../../src/services/worker/http/routes/SessionRoutes.js';
import { OpenRouterProvider } from '../../../../src/services/worker/OpenRouterProvider.js';
import { ClassifiedProviderError } from '../../../../src/services/worker/provider-errors.js';
import {
  getQuotaCooldown,
  isQuotaCooldownActive,
  QUOTA_EXHAUSTED_RECHECK_COOLDOWN_MS,
  RATE_LIMIT_RECHECK_COOLDOWN_MS,
  recordQuotaExhausted,
  resetQuotaCooldownsForTesting,
} from '../../../../src/shared/quota-cooldown.js';
import { CLAUDE_KEYCHAIN_LOOKUP_FAILED_CODE, CLAUDE_LOGIN_UNREADABLE_CODE, OBSERVER_HEALTH_FILENAME, readObserverHealth } from '../../../../src/shared/observer-health.js';
import { RELAYED_TEXT_MAX_CHARS } from '../../../../src/shared/relayed-text.js';
import { observerHealthWarning } from '../../../../src/services/context/ContextBuilder.js';
import { setClaudeFallbackReadinessForTesting } from '../../../../src/shared/claude-fallback-readiness-override.js';
import { clearDependencyStatus } from '../../../../src/shared/dependency-health.js';
import { __resetContextWindowCacheForTests } from '../../../../src/services/worker/context-window.js';
import { getProcessRegistry, isSessionParkedForSlot, waitForSlot } from '../../../../src/supervisor/process-registry.js';
import { guardSharedQuotaCooldownSingleton } from '../../../shared/quota-cooldown-singleton-guard.js';
import { guardSharedProcessRegistrySingleton } from '../../../supervisor/process-registry-singleton-guard.js';
import type { ActiveSession } from '../../../../src/services/worker-types.js';

/** The OpenRouter model catalogue context-window.ts reads (#3625). */
const MODEL_CATALOGUE_URL = 'https://openrouter.ai/api/v1/models';

function openRouterError(status: number, message: string, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify({ error: { code: status, message } }), {
    status,
    headers: { 'content-type': 'application/json', ...headers },
  });
}

const ENV_KEYS = [
  'CLAUDE_MEM_PROVIDER',
  'CLAUDE_MEM_OPENROUTER_API_KEY',
  'CLAUDE_MEM_OPENROUTER_BASE_URL',
  'CLAUDE_MEM_OPENROUTER_MODEL',
  'CLAUDE_MEM_GEMINI_API_KEY',
  'CLAUDE_MEM_QUOTA_FALLBACK_PROVIDER',
  'OPENROUTER_BASE_URL',
  'CLAUDE_MEM_LLM_TIMEOUT_MS',
  'CLAUDE_MEM_OBSERVE_BARE_PROMPTS',
] as const;

const mockMode = {
  name: 'code',
  prompts: codeMode.prompts,
  observation_types: [{ id: 'discovery' }],
  observation_concepts: [],
};

const settingsPath = paths.settings();
const healthPath = join(paths.dataDir(), OBSERVER_HEALTH_FILENAME);

function seedSettings(overrides: Record<string, string> = {}): void {
  writeFileSync(settingsPath, JSON.stringify({
    CLAUDE_MEM_PROVIDER: 'openrouter',
    CLAUDE_MEM_OPENROUTER_BASE_URL: '',
    CLAUDE_MEM_OPENROUTER_MODEL: 'some/model',
    CLAUDE_MEM_OPENROUTER_API_KEY: 'sk-or-v1-personal-test-key',
    ...overrides,
  }, null, 2), 'utf-8');
}

function makeSession(sessionDbId: number): ActiveSession {
  return {
    sessionDbId,
    contentSessionId: `content-${sessionDbId}`,
    // Preset so the provider never needs the database for a synthetic id.
    memorySessionId: `openrouter-content-${sessionDbId}-1`,
    project: 'classified-failures-test',
    platformSource: 'claude-code',
    userPrompt: 'test prompt',
    abortController: new AbortController(),
    generatorPromise: null,
    lastPromptNumber: 1,
    startTime: Date.now(),
    cumulativeInputTokens: 0,
    cumulativeOutputTokens: 0,
    earliestPendingTimestamp: null,
    claimedMessageIds: [],
    conversationHistory: [],
    currentProvider: null,
    consecutiveRestarts: 0,
    consecutiveInvalidOutputs: 0,
    consecutiveContextOverflows: 0,
    lastGeneratorActivity: Date.now(),
  } as ActiveSession;
}

interface Harness {
  routes: SessionRoutes;
  sessions: Map<number, ActiveSession>;
  claudeAgent: { startSession: ReturnType<typeof mock> };
  geminiAgent: { startSession: ReturnType<typeof mock> };
  completionHandler: { finalizeSession: ReturnType<typeof mock> };
  /** Each quota/auth discard, with the batch's paid-send budget as it stood at that moment. */
  discards: Array<{ sessionDbId: number; paidSendBudget?: { batchHeadMessageId: number; spentPaidSends: number } }>;
  /** A new captured event after a discard: the session has live work again. */
  captureFreshWork: (sessionDbId: number) => void;
}

let harness: Harness | null = null;
/** Claude generators stay running (like a real one) until the test ends them. */
let claudeRuns: Array<() => void> = [];
/** Work the session manager hands each generator; empty unless a test queues some. */
let queuedObservations: Array<Record<string, unknown>> = [];

function makeHarness(
  sessionIds: number[],
  openRouterAgentOverride?: { startSession: ReturnType<typeof mock> },
): Harness {
  const sessions = new Map(sessionIds.map(id => [id, makeSession(id)] as const));
  // Every session starts with live work buffered. A quota/auth failure
  // discards it (SessionManager.discardBufferedWork); only a fresh capture
  // gives the session work again.
  const discardedSessionIds = new Set<number>();
  const discards: Harness['discards'] = [];
  const messageBuffer = {
    getPendingCount: mock((id: number) => (discardedSessionIds.has(id) ? 0 : 1)),
    peekTypes: mock(() => [] as Array<{ message_type: string; tool_name?: string }>),
  };
  const sessionManager = {
    getSession: mock((id: number) => sessions.get(id)),
    getMessageBuffer: mock(() => messageBuffer),
    removeSessionImmediate: mock(() => {}),
    resetProcessingToPending: mock((id: number) => {
      const current = sessions.get(id);
      if (current) current.claimedMessageIds = [];
      return 1;
    }),
    discardBufferedWork: mock((id: number) => {
      const budget = sessions.get(id)?.paidSendBudget;
      discards.push({
        sessionDbId: id,
        paidSendBudget: budget && { batchHeadMessageId: budget.batchHeadMessageId, spentPaidSends: budget.spentPaidSends },
      });
      discardedSessionIds.add(id);
      const claimingSession = sessions.get(id);
      if (claimingSession) claimingSession.claimedMessageIds = [];
      return 1;
    }),
    // With nothing queued, the separate init query settles every run
    // (CLAUDE_MEM_OBSERVE_BARE_PROMPTS=true). A queued observation is claimed
    // the way SessionManager claims it, then handed to the generator.
    getMessageIterator: async function* (sessionDbId: number) {
      if (discardedSessionIds.has(sessionDbId)) return;
      const claimingSession = sessions.get(sessionDbId);
      for (const message of queuedObservations) {
        if (claimingSession) claimingSession.claimedMessageIds = [message.id as number];
        yield message;
      }
    },
  };
  const completionHandler = { finalizeSession: mock(() => Promise.resolve()) };
  const claudeAgent = {
    startSession: mock(() => new Promise<void>(resolve => { claudeRuns.push(resolve); })),
  };
  const geminiAgent = { startSession: mock(() => Promise.resolve()) };
  const openRouterAgent = openRouterAgentOverride
    ?? new OpenRouterProvider({} as any, sessionManager as any);

  const routes = new SessionRoutes(
    sessionManager as any,
    {} as any, // dbManager — unused by ensureGeneratorRunning
    claudeAgent as any,
    geminiAgent as any,
    openRouterAgent as any,
    {} as any, // eventBroadcaster
    {} as any, // workerService
    completionHandler as any,
  );
  harness = {
    routes,
    sessions,
    claudeAgent,
    geminiAgent,
    completionHandler,
    discards,
    captureFreshWork: id => { discardedSessionIds.delete(id); },
  };
  return harness;
}

function session(id: number): ActiveSession {
  const found = harness?.sessions.get(id);
  if (!found) throw new Error(`no session ${id}`);
  return found;
}

/** Let a generator's .catch/.finally chain (handleGeneratorExit) finish. */
async function settle(sessionDbId: number): Promise<void> {
  const pending = session(sessionDbId).generatorPromise;
  if (pending) await pending;
  await new Promise(resolve => setTimeout(resolve, 0));
}

async function waitFor(condition: () => boolean, what: string): Promise<void> {
  for (let attempt = 0; attempt < 400 && !condition(); attempt++) {
    await new Promise(resolve => setTimeout(resolve, 5));
  }
  if (!condition()) throw new Error(`timed out waiting for ${what}`);
}

let requests: Array<{ url: string; authorization: string | null; body: string }> = [];
let respond: (url: string) => Promise<Response> = async () => {
  throw new Error('unexpected request');
};
let releaseHeldResponses: () => void = () => {};
const realFetch = globalThis.fetch;

function openRouterRequests(): Array<{ url: string; authorization: string | null; body: string }> {
  return requests.filter(request => request.url.startsWith('https://openrouter.ai/'));
}

let loggerSpies: ReturnType<typeof spyOn>[] = [];
let modeSpy: ReturnType<typeof spyOn> | null = null;
let savedEnv: Record<string, string | undefined> = {};
let savedSettings: string | null = null;
let savedHealth: string | null = null;

function restoreFile(filePath: string, content: string | null): void {
  if (content === null) rmSync(filePath, { force: true });
  else writeFileSync(filePath, content, 'utf-8');
}

const registry = getProcessRegistry();
const registeredIds: string[] = [];

/** Fill the (limit=1) observer pool so a waitForSlot call parks. */
function registerFakeOccupant(sessionId: string): void {
  const id = `sdk:classified-failures-${sessionId}:${Math.random().toString(36).slice(2)}`;
  registry.register(id, { pid: process.pid, type: 'sdk', sessionId, startedAt: new Date().toISOString() });
  registeredIds.push(id);
}

// True top level, outside every describe: bun runs afterEach hooks
// inner-first, so these checks run after the describe's own cleanup.
guardSharedQuotaCooldownSingleton('session-routes-classified-failures.test.ts');
guardSharedProcessRegistrySingleton('session-routes-classified-failures.test.ts');

describe('SessionRoutes — classified provider failures', () => {
  let previousReadiness: ReturnType<typeof setClaudeFallbackReadinessForTesting>;
  beforeEach(() => {
    previousReadiness = setClaudeFallbackReadinessForTesting(() => false);
    savedEnv = {};
    for (const key of ENV_KEYS) {
      savedEnv[key] = process.env[key];
      delete process.env[key];
    }
    // Every run here settles on the generator's separate init request.
    process.env.CLAUDE_MEM_OBSERVE_BARE_PROMPTS = 'true';
    savedSettings = existsSync(settingsPath) ? readFileSync(settingsPath, 'utf-8') : null;
    savedHealth = existsSync(healthPath) ? readFileSync(healthPath, 'utf-8') : null;
    rmSync(healthPath, { force: true });
    clearDependencyStatus('claude_cli');

    requests = [];
    claudeRuns = [];
    queuedObservations = [];
    respond = async () => { throw new Error('unexpected request'); };
    releaseHeldResponses = () => {};
    // Every test starts with a cold catalogue, not whatever an earlier one cached.
    __resetContextWindowCacheForTests();
    globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
      const url = input instanceof Request ? input.url : String(input);
      // A generator start first reads the model catalogue for its
      // context window (#3625). That lookup is not a request under test: it
      // must neither consume a test's scripted answer nor count as one.
      if (url === MODEL_CATALOGUE_URL) {
        return new Response(JSON.stringify({ data: [] }), { status: 200, headers: { 'content-type': 'application/json' } });
      }
      requests.push({
        url,
        authorization: new Headers(init?.headers).get('authorization'),
        body: typeof init?.body === 'string' ? init.body : '',
      });
      return respond(url);
    }) as unknown as typeof fetch;

    loggerSpies = [
      spyOn(logger, 'info').mockImplementation(() => {}),
      spyOn(logger, 'debug').mockImplementation(() => {}),
      spyOn(logger, 'warn').mockImplementation(() => {}),
      spyOn(logger, 'error').mockImplementation(() => {}),
      spyOn(logger, 'failure').mockImplementation(() => {}),
    ];
    modeSpy = spyOn(ModeManager, 'getInstance').mockReturnValue({
      getActiveMode: () => mockMode,
    } as unknown as ModeManager);
  });

  afterEach(async () => {
    setClaudeFallbackReadinessForTesting(previousReadiness);
    // End everything this test started — held answers, running Claude
    // generators, and any resume the routes scheduled on their own — before
    // restoring state, so nothing books into the next test.
    respond = async () => openRouterError(400, 'bad request');
    releaseHeldResponses();
    for (let round = 0, idleRounds = 0; round < 10 && idleRounds < 2; round++) {
      const finishing = claudeRuns.splice(0);
      finishing.forEach(finish => finish());
      const running = [...(harness?.sessions.values() ?? [])]
        .map(s => s.generatorPromise)
        .filter((pending): pending is Promise<void> => pending !== null);
      await Promise.allSettled(running);
      await new Promise(resolve => setTimeout(resolve, 5));
      idleRounds = finishing.length === 0 && running.length === 0 && claudeRuns.length === 0
        ? idleRounds + 1 : 0;
    }
    harness = null;
    while (registeredIds.length > 0) registry.unregister(registeredIds.pop()!);

    globalThis.fetch = realFetch;
    loggerSpies.forEach(spy => spy.mockRestore());
    modeSpy?.mockRestore();
    resetQuotaCooldownsForTesting();
    // The empty catalogue this file served must not reach another file.
    __resetContextWindowCacheForTests();
    clearDependencyStatus('claude_cli');
    restoreFile(settingsPath, savedSettings);
    restoreFile(healthPath, savedHealth);
    for (const key of ENV_KEYS) {
      if (savedEnv[key] === undefined) delete process.env[key];
      else process.env[key] = savedEnv[key];
    }
  });

  describe('other classified failures are booked once, with the provider\'s words', () => {
    it('a refused credential is booked with its detail, shown at the next SessionStart, and cooled down', async () => {
      const id = 923001;
      seedSettings({
        CLAUDE_MEM_OPENROUTER_BASE_URL: '',
        CLAUDE_MEM_OPENROUTER_MODEL: 'some/model',
        CLAUDE_MEM_OPENROUTER_API_KEY: 'sk-or-v1-revoked-test-key',
      });
      respond = async () => new Response(JSON.stringify({ error: { message: 'User not found.', code: 401 } }), { status: 401 });
      const { routes, discards, captureFreshWork } = makeHarness([id]);

      await routes.ensureGeneratorRunning(id, 'observation');
      await settle(id);
      // The refused work is discarded, not kept for a later login.
      expect(discards.map(d => d.sessionDbId)).toEqual([id]);

      const health = readObserverHealth();
      expect(health?.lastErrorKind).toBe('auth_invalid');
      expect(health?.lastErrorMessage).toContain('User not found.');

      // The very next SessionStart shows it, with the key remedy and no
      // restart advice — a restart cannot fix a refused key.
      const notice = observerHealthWarning();
      expect(notice).toContain('User not found.');
      expect(notice).toContain('~/.claude-mem/settings.json');
      expect(notice).not.toContain('npx claude-mem restart');

      // A cooldown, so the next captured event does not buy the same refusal
      // — and it is an auth cooldown, never presented as a quota one.
      expect(getQuotaCooldown('openrouter')).not.toBeNull();
      expect(readObserverHealth()?.quotaCooldown ?? null).toBeNull();
      captureFreshWork(id);
      await routes.ensureGeneratorRunning(id, 'observation');
      await settle(id);
      expect(openRouterRequests()).toHaveLength(1);
      // Withheld fresh work is skipped too, never held for the cooldown's end.
      expect(discards.map(d => d.sessionDbId)).toEqual([id, id]);
    });

    it('a moderation 403 on one flagged input is booked for that input only: no cooldown, no "credentials refused"', async () => {
      const id = 923007;
      seedSettings({
        CLAUDE_MEM_OPENROUTER_BASE_URL: '',
        CLAUDE_MEM_OPENROUTER_MODEL: 'openai/gpt-4o-mini',
        CLAUDE_MEM_OPENROUTER_API_KEY: 'sk-or-v1-personal-test-key',
      });
      respond = async () => new Response(JSON.stringify({ error: {
        code: 403,
        message: 'openai/gpt-4o-mini requires moderation on OpenAI. Your input was flagged for "harassment".',
        metadata: { reasons: ['harassment'], flagged_input: 'the observed tool output' },
      } }), { status: 403 });
      const { routes } = makeHarness([id]);

      await routes.ensureGeneratorRunning(id, 'observation');
      await settle(id);

      expect(readObserverHealth()?.lastErrorKind).toBe('unrecoverable');
      expect(observerHealthWarning()).not.toContain('refused');
      // Nothing withholds the next observation: it is a different input.
      expect(getQuotaCooldown('openrouter')).toBeNull();
    });

    // Our own per-request deadline is transient too, but #4278 gives it its own
    // accounting, so these pauses are network and upstream faults only.
    it('three transient pauses (a network fault, then a 5xx, twice) raise no banner', async () => {
      const id = 923003;
      seedSettings();
      const { routes, completionHandler } = makeHarness([id]);

      // The network is down for the first run...
      respond = async () => { throw new TypeError('fetch failed'); };
      await routes.ensureGeneratorRunning(id, 'observation');
      await settle(id);
      // ...then the upstream answers 503 for two more.
      respond = async () => openRouterError(503, 'The model is temporarily unavailable.');
      for (let pause = 0; pause < 2; pause++) {
        await routes.ensureGeneratorRunning(id, 'observation');
        await settle(id);
      }

      // Never pay twice (Phase 1): a 5xx is ambiguous, so those runs send once
      // and pause with their work kept. The streamed request that failed before
      // any output gets its single resend (retry.ts).
      expect(openRouterRequests()).toHaveLength(2 + 1 + 1);
      expect(completionHandler.finalizeSession).not.toHaveBeenCalled();
      expect(readObserverHealth()?.consecutiveFailures ?? 0).toBe(0);
      expect(observerHealthWarning()).not.toContain("can't save memories");
      expect(getQuotaCooldown('openrouter')).toBeNull();
    });

    it('a transient error that ended the run without a pause is still booked (Claude overloaded)', async () => {
      const id = 923006;
      seedSettings({ CLAUDE_MEM_PROVIDER: 'claude' });
      const { routes, claudeAgent } = makeHarness([id]);
      // ClaudeProvider classifies an overload as transient but does not pause
      // on it: the run is over, so it counts toward the outage banner.
      claudeAgent.startSession.mockImplementationOnce(() => Promise.reject(
        new ClassifiedProviderError('Anthropic overloaded', { kind: 'transient', cause: null }),
      ));

      await routes.ensureGeneratorRunning(id, 'observation');
      await settle(id);

      const health = readObserverHealth();
      expect(health?.consecutiveFailures).toBe(1);
      expect(health?.lastErrorKind).toBe('transient');
    });

    it('OpenRouter\'s daily free-model limit is a spent allowance: the quota breaker, never resumed', async () => {
      const id = 923004;
      seedSettings({
        CLAUDE_MEM_OPENROUTER_BASE_URL: '',
        CLAUDE_MEM_OPENROUTER_MODEL: 'some/model:free',
        CLAUDE_MEM_OPENROUTER_API_KEY: 'sk-or-v1-personal-test-key',
      });
      respond = async () => new Response(JSON.stringify({
        error: { message: 'Rate limit exceeded: free-models-per-day. Add 10 credits to unlock 1000 free model requests per day', code: 429 },
      }), { status: 429 });
      const { routes, discards, captureFreshWork } = makeHarness([id]);

      await routes.ensureGeneratorRunning(id, 'observation');
      await settle(id);
      expect(discards.map(d => d.sessionDbId)).toEqual([id]);

      // The limit names a day, so it lasts until the daily reset: no in-place
      // retries, and the full quota cooldown rather than the short throttle
      // window, which would probe every ninety seconds until midnight UTC.
      expect(openRouterRequests()).toHaveLength(1);
      const cooldown = getQuotaCooldown('openrouter');
      expect(cooldown?.window).toBeUndefined();
      expect(isQuotaCooldownActive('openrouter', cooldown!.armedAtMs + RATE_LIMIT_RECHECK_COOLDOWN_MS + 1)).toBe(true);
      expect(readObserverHealth()?.lastErrorKind).toBe('quota_exhausted');

      // Nothing resumes on its own and the next capture is withheld by the breaker.
      await new Promise(resolve => setTimeout(resolve, 50));
      expect(openRouterRequests()).toHaveLength(1);
      captureFreshWork(id);
      await routes.ensureGeneratorRunning(id, 'observation');
      await settle(id);
      expect(openRouterRequests()).toHaveLength(1);
    });

    it('OpenRouter\'s per-minute free-model limit holds only the short throttle window', async () => {
      const id = 923007;
      seedSettings({
        CLAUDE_MEM_OPENROUTER_BASE_URL: '',
        CLAUDE_MEM_OPENROUTER_MODEL: 'some/model:free',
        CLAUDE_MEM_OPENROUTER_API_KEY: 'sk-or-v1-personal-test-key',
      });
      respond = async () => new Response(JSON.stringify({
        error: { message: 'Rate limit exceeded: free-models-per-min.', code: 429 },
      }), { status: 429 });
      const { routes } = makeHarness([id]);

      jest.useFakeTimers();
      try {
        await routes.ensureGeneratorRunning(id, 'observation');
        let settled = false;
        const pending = settle(id).finally(() => { settled = true; });
        const deadline = process.hrtime.bigint() + 4_000_000_000n;
        while (!settled && process.hrtime.bigint() < deadline) {
          await new Promise<void>(resolve => setImmediate(resolve));
          if (openRouterRequests().length > 0) jest.advanceTimersByTime(100);
        }
        expect(settled).toBe(true);
        await pending;

        expect(openRouterRequests()).toHaveLength(3);
        const cooldown = getQuotaCooldown('openrouter');
        expect(cooldown?.window).toBe('rate_limit');
        expect(readObserverHealth()?.lastErrorKind).toBe('rate_limit');
        // A minute's throttle is not held for half an hour.
        expect(isQuotaCooldownActive('openrouter', cooldown!.armedAtMs + RATE_LIMIT_RECHECK_COOLDOWN_MS + 1)).toBe(false);
      } finally {
        jest.useRealTimers();
      }
    });

    it('caps consecutive Retry-After resumes, then arms the breaker', async () => {
      const id = 923005;
      seedSettings();
      respond = async () => openRouterError(429, 'Too many requests.', { 'retry-after': '0' });
      const { routes } = makeHarness([id]);

      await routes.ensureGeneratorRunning(id, 'observation');
      await waitFor(() => getQuotaCooldown('openrouter') !== null, 'the breaker after the last allowed resume');

      // The first run plus three resumes, three attempts each — then nothing.
      expect(openRouterRequests()).toHaveLength(12);
      expect(getQuotaCooldown('openrouter')?.window).toBe('rate_limit');
      await new Promise(resolve => setTimeout(resolve, 50));
      expect(openRouterRequests()).toHaveLength(12);
    });

    it('a rate limit that outlives the retries is never a spent allowance, and resumes after Retry-After', async () => {
      const id = 923002;
      seedSettings();
      let answered = 0;
      const held = new Promise<void>(resolve => { releaseHeldResponses = resolve; });
      respond = async () => {
        answered++;
        // The provider's own attempt plus its two in-place retries.
        if (answered <= 3) return openRouterError(429, 'Too many requests.', { 'retry-after': '0' });
        await held;
        return openRouterError(400, 'bad request');
      };
      const { routes } = makeHarness([id]);

      await routes.ensureGeneratorRunning(id, 'observation');
      await settle(id);

      // Retry-After 0: the resume may already be on the wire.
      expect(openRouterRequests().length).toBeGreaterThanOrEqual(3);
      expect(getQuotaCooldown('openrouter')).toBeNull();
      const health = readObserverHealth();
      expect(health?.lastErrorKind).toBe('rate_limit');

      // Retry-After has passed: the paused session tries again on its own.
      await waitFor(() => openRouterRequests().length === 4, 'the resumed request');
    });
  });

  describe('a signed-out Claude observer (#4150)', () => {
    /**
     * What ResponseProcessor does with the CLI's "Not logged in · Please run
     * /login": the batch goes back to pending and the run pauses without
     * throwing, so the catch never sees it.
     */
    function answerSignedOut(s: ActiveSession): Promise<void> {
      s.abortReason = 'auth:observer_text';
      s.abortController.abort();
      return Promise.resolve();
    }

    it('is booked as a refused credential with the /login remedy, shown at the next SessionStart', async () => {
      const id = 924001;
      seedSettings({ CLAUDE_MEM_PROVIDER: 'claude' });
      const { routes, claudeAgent, completionHandler, discards } = makeHarness([id]);
      claudeAgent.startSession.mockImplementationOnce(answerSignedOut);

      await routes.ensureGeneratorRunning(id, 'observation');
      await settle(id);

      const health = readObserverHealth();
      expect(health?.consecutiveFailures).toBe(1);
      expect(health?.lastErrorProvider).toBe('claude');
      expect(health?.lastErrorKind).toBe('auth_invalid');
      expect(health?.lastErrorAction).toContain('/login');
      // The session stays for fresh activity, but the refused batch is
      // discarded: a re-login never replays it.
      expect(completionHandler.finalizeSession).not.toHaveBeenCalled();
      expect(discards.map(d => d.sessionDbId)).toEqual([id]);
      expect(session(id).pausedReason).toBe('auth');

      // Shown at once, with the /login remedy first: a restart cannot sign the
      // CLI in. The credential-store check is second, for a worker that cannot
      // read a credential that exists (#5250).
      const notice = observerHealthWarning();
      expect(notice).toContain('What to do: Run /login in Claude Code');
      expect(notice).toContain('If you are already signed in, check the worker log for OAUTH credential-store lookup errors');
      expect(notice).toContain('credentials have been refused');
      expect(notice).not.toContain('npx claude-mem restart');
    });

    it('when claude-mem could not read the login, says so and names the item instead of sending the user to /login (#6319)', async () => {
      const id = 924006;
      const reason = 'The credential store holds no Claude Code login (no claudeAiOauth entry) (macOS keychain service "Claude Code-credentials", account=finn); No credentials file at ~/.claude/.credentials.json';
      seedSettings({ CLAUDE_MEM_PROVIDER: 'claude' });
      const { routes, claudeAgent, discards } = makeHarness([id]);
      claudeAgent.startSession.mockImplementationOnce((s: ActiveSession) => {
        // What ClaudeProvider keeps on the run when the spawn found no usable login.
        s.unusableClaudeLoginReason = reason;
        return answerSignedOut(s);
      });
      await routes.ensureGeneratorRunning(id, 'observation');
      await settle(id);

      const health = readObserverHealth();
      expect(health?.lastErrorKind).toBe('auth_invalid');
      expect(health?.lastErrorCode).toBe(CLAUDE_LOGIN_UNREADABLE_CODE);
      expect(discards.map(d => d.sessionDbId)).toEqual([id]);
      // The remedy is relayed whole, never cut at the relay bound.
      expect(Array.from(health?.lastErrorAction ?? '').length).toBeLessThanOrEqual(RELAYED_TEXT_MAX_CHARS);

      const notice = observerHealthWarning();
      expect(notice).toContain('claude-mem could not read your Claude Code login');
      expect(notice).toContain('service "Claude Code-credentials", account=finn');
      expect(notice).toContain('claude auth status');
      expect(notice).toContain('CLAUDE_SECURESTORAGE_CONFIG_DIR');
      expect(notice).toContain('`claude setup-token`');
      expect(notice).toContain('~/.claude-mem/.env as CLAUDE_CODE_OAUTH_TOKEN');
      expect(notice).not.toContain('credentials have been refused');
      expect(notice).not.toContain('Run /login in Claude Code');
      expect(notice).not.toContain('npx claude-mem restart');
    });

    it('when macOS keychain lookup failed, books keychain code and directs the user to restart the worker (#5250)', async () => {
      const id = 924007;
      const reason = 'macOS keychain lookup failed for service "Claude Code-credentials" (account=finn): Command failed: security find-generic-password; No credentials file at ~/.claude/.credentials.json';
      seedSettings({ CLAUDE_MEM_PROVIDER: 'claude' });
      const { routes, claudeAgent, discards } = makeHarness([id]);
      claudeAgent.startSession.mockImplementationOnce((s: ActiveSession) => {
        s.unusableClaudeLoginReason = reason;
        return answerSignedOut(s);
      });
      await routes.ensureGeneratorRunning(id, 'observation');
      await settle(id);

      const health = readObserverHealth();
      expect(health?.lastErrorKind).toBe('auth_invalid');
      expect(health?.lastErrorCode).toBe(CLAUDE_KEYCHAIN_LOOKUP_FAILED_CODE);
      expect(discards.map(d => d.sessionDbId)).toEqual([id]);
      expect(Array.from(health?.lastErrorAction ?? '').length).toBeLessThanOrEqual(RELAYED_TEXT_MAX_CHARS);

      const notice = observerHealthWarning();
      expect(notice).toContain('could not access the macOS keychain');
      expect(notice).toContain('npx claude-mem restart');
      expect(notice).not.toContain('Restarting will NOT help here');
    });

    it('an org that disabled subscription access is booked with the API-key / admin remedy, not /login (#4677)', async () => {
      const id = 924004;
      seedSettings({ CLAUDE_MEM_PROVIDER: 'claude' });
      const { routes, claudeAgent, completionHandler } = makeHarness([id]);
      claudeAgent.startSession.mockImplementationOnce((s: ActiveSession) => {
        s.abortReason = 'auth:observer_org_policy';
        s.abortController.abort();
        return Promise.resolve();
      });

      await routes.ensureGeneratorRunning(id, 'observation');
      await settle(id);

      const health = readObserverHealth();
      expect(health?.consecutiveFailures).toBe(1);
      expect(health?.lastErrorKind).toBe('auth_invalid');
      expect(health?.lastErrorMessage).toContain('organization has disabled Claude subscription access');
      expect(health?.lastErrorAction).toContain('ANTHROPIC_API_KEY');
      expect(health?.lastErrorAction).not.toContain('/login');
      expect(completionHandler.finalizeSession).not.toHaveBeenCalled();
    });

    it('a classified refusal that also paused on the prose is booked once, by the catch', async () => {
      const id = 924002;
      seedSettings({ CLAUDE_MEM_PROVIDER: 'claude' });
      const { routes, claudeAgent } = makeHarness([id]);
      claudeAgent.startSession.mockImplementationOnce((s: ActiveSession) => {
        s.abortReason = 'auth:observer_text';
        s.abortController.abort();
        return Promise.reject(new ClassifiedProviderError('The provider refused the credential', {
          kind: 'auth_invalid',
          cause: null,
          action: 'Run /login',
        }));
      });

      await routes.ensureGeneratorRunning(id, 'observation');
      await settle(id);

      // One failure, in the provider's own words — not re-booked as signed out.
      const health = readObserverHealth();
      expect(health?.consecutiveFailures).toBe(1);
      expect(health?.lastErrorMessage).toBe('The provider refused the credential');
    });

    it('signed-out prose from an OpenRouter session is never booked as a Claude /login outage', async () => {
      const id = 924003;
      seedSettings();
      const openRouterAgent = { startSession: mock(answerSignedOut) };
      const { routes } = makeHarness([id], openRouterAgent);

      await routes.ensureGeneratorRunning(id, 'observation');
      await settle(id);

      expect(openRouterAgent.startSession).toHaveBeenCalledTimes(1);
      expect(readObserverHealth()?.consecutiveFailures ?? 0).toBe(0);
    });
  });

  describe('claims never outlive a run that did not start', () => {
    it('releases the quota-probe claim when the start throws after admission', async () => {
      const id = 924001;
      seedSettings();
      // An elapsed openrouter breaker, so admission takes a probe claim.
      recordQuotaExhausted('openrouter', 'test breaker', undefined, Date.now() - QUOTA_EXHAUSTED_RECHECK_COOLDOWN_MS - 1_000);
      const { routes } = makeHarness([id]);
      (routes as any).applyTierRouting = async () => { throw new Error('tier routing failed'); };

      await expect(routes.ensureGeneratorRunning(id, 'observation')).rejects.toThrow('tier routing failed');

      expect(getQuotaCooldown('openrouter')?.probeClaimId).toBeNull();
    });

    it('releases the quota-probe claim when a parked switch\'s old generator fails to exit', async () => {
      const id = 924002;
      seedSettings();
      recordQuotaExhausted('openrouter', 'test breaker', undefined, Date.now() - QUOTA_EXHAUSTED_RECHECK_COOLDOWN_MS - 1_000);
      const { routes } = makeHarness([id]);
      const parkedSession = session(id);

      // A Claude generator parked in waitForSlot whose exit handling then fails.
      registerFakeOccupant(`occupant-for-${id}`);
      const parkedController = parkedSession.abortController;
      parkedSession.currentProvider = 'claude';
      const parkedGenerator = waitForSlot(1, parkedController.signal, id).then(
        () => { throw new Error('unexpected slot'); },
        () => { throw new Error('old generator exit handling failed'); },
      );
      // Handled here as well, so the cleanup abort below can never surface as
      // an unhandled rejection; the route still sees the rejection it awaits.
      parkedGenerator.catch(() => {});
      parkedSession.generatorPromise = parkedGenerator;
      try {
        expect(isSessionParkedForSlot(id)).toBe(true);

        // Dispatch claims the breaker's probe, sees the parked Claude generator,
        // and switches — then the old generator's exit throws.
        await expect(routes.ensureGeneratorRunning(id, 'observation')).rejects.toThrow('old generator exit handling failed');

        expect(getQuotaCooldown('openrouter')?.probeClaimId).toBeNull();
      } finally {
        // Never leave the parked waiter behind for a later test.
        parkedController.abort();
        parkedSession.generatorPromise = null;
      }
    });
  });

  describe('the default: the user prompt rides on the first observation (CLAUDE_MEM_OBSERVE_BARE_PROMPTS unset)', () => {
    // Every case above pins the separate init request, the opt-in path. By
    // default there is no such request: the provider sees the user's prompt and
    // the first observation together, and its answers must land exactly as
    // they do on the init request.
    const FIRST_OBSERVATION = {
      id: 4336,
      type: 'observation',
      tool_name: 'Read',
      tool_input: { file_path: 'src/router.ts' },
      tool_response: 'export const router = {};',
      prompt_number: 1,
    };

    beforeEach(() => {
      delete process.env.CLAUDE_MEM_OBSERVE_BARE_PROMPTS;
      queuedObservations = [FIRST_OBSERVATION];
    });

    function expectPromptAndObservationInOneRequest(sent: Array<{ body: string }>): void {
      expect(sent).toHaveLength(1);
      expect(sent[0].body).toContain('<user_request>test prompt</user_request>');
      expect(sent[0].body).toContain('<what_happened>Read</what_happened>');
    }

    it('a refused credential is still booked once, with its detail, and cooled down', async () => {
      const id = 926201;
      seedSettings({
        CLAUDE_MEM_OPENROUTER_BASE_URL: '',
        CLAUDE_MEM_OPENROUTER_MODEL: 'some/model',
        CLAUDE_MEM_OPENROUTER_API_KEY: 'sk-or-v1-revoked-test-key',
      });
      respond = async () => new Response(JSON.stringify({ error: { message: 'User not found.', code: 401 } }), { status: 401 });
      const { routes, discards, captureFreshWork } = makeHarness([id]);

      await routes.ensureGeneratorRunning(id, 'observation');
      await settle(id);
      expect(discards.map(d => d.sessionDbId)).toEqual([id]);

      expectPromptAndObservationInOneRequest(openRouterRequests());
      const health = readObserverHealth();
      expect(health?.lastErrorKind).toBe('auth_invalid');
      expect(health?.lastErrorMessage).toContain('User not found.');
      expect(getQuotaCooldown('openrouter')).not.toBeNull();

      // The cooldown holds: the next captured event does not buy the same refusal.
      captureFreshWork(id);
      await routes.ensureGeneratorRunning(id, 'observation');
      await settle(id);
      expect(openRouterRequests()).toHaveLength(1);
    });
  });
});
