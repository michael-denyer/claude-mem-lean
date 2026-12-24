import { afterEach, describe, expect, it } from 'bun:test';
import { OpenRouterProvider } from '../../src/services/worker/OpenRouterProvider.js';
import type { ClassifiedProviderError } from '../../src/services/worker/provider-errors.js';
import { renderObserverHealthWarning } from '../../src/shared/observer-health.js';
import { markEndpointRefusesStreamingForTests } from '../../src/services/worker/streamed-chat-completion.js';

const NON_STREAMING_URL = 'https://non-streaming.example/v1/chat/completions';

describe('OpenRouterProvider token compatibility', () => {

  // The request for an endpoint that refused streaming is the one this module
  // calls fetch for; a streamed one goes through worker-utils'
  // fetchStreamWithIdleTimeout.
  it('invokes the runtime fetch with globalThis as its receiver', async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = function (this: typeof globalThis, _input, init) {
      if (this !== globalThis) {
        return Promise.reject(new Error('fetch receiver was not globalThis'));
      }
      return Promise.resolve(new Response(JSON.stringify({
        choices: [{ message: { content: 'ok' } }],
      }), { status: 200 }));
    } as typeof fetch;

    markEndpointRefusesStreamingForTests(NON_STREAMING_URL);
    try {
      const provider = new OpenRouterProvider({} as never, {} as never);
      const result = await (provider as any).query(
        [{ role: 'user', content: 'hello' }],
        { apiKey: 'fake', model: 'gpt-5', fallbackModels: [], apiUrl: NON_STREAMING_URL },
      );

      expect(result.content).toBe('ok');
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});

describe('OpenRouterProvider with a saved hosted-service address', () => {
  const originalFetch = globalThis.fetch;
  const saved = {
    CLAUDE_MEM_OPENROUTER_BASE_URL: process.env.CLAUDE_MEM_OPENROUTER_BASE_URL,
    CLAUDE_MEM_OPENROUTER_API_KEY: process.env.CLAUDE_MEM_OPENROUTER_API_KEY,
  };

  afterEach(() => {
    globalThis.fetch = originalFetch;
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  it('refuses both kinds of observer turn before anything is sent, and says what to change', async () => {
    process.env.CLAUDE_MEM_OPENROUTER_BASE_URL = 'https://cmem.ai/api/inference/v1';
    process.env.CLAUDE_MEM_OPENROUTER_API_KEY = 'sk-or-personal';
    let sent = 0;
    globalThis.fetch = (() => { sent += 1; return Promise.resolve(new Response('{}')); }) as unknown as typeof fetch;
    const provider = new OpenRouterProvider({} as never, { getSession: () => undefined } as never);

    for (const turn of [
      () => provider.startSession({ sessionDbId: 1 } as never),
      () => provider.observeConversation({ sessionDbId: 1, contentSessionId: 'c' } as never),
    ]) {
      const error = await turn().catch((e: unknown) => e) as ClassifiedProviderError;
      expect(error.kind).toBe('setup_required');
      expect(error.action).toContain('CLAUDE_MEM_OPENROUTER_BASE_URL');

      const now = Date.now();
      const warning = renderObserverHealthWarning({
        consecutiveFailures: 1, failingSinceAt: now, lastErrorAt: now, lastSuccessAt: null, quotaCooldown: null,
        lastErrorProvider: 'openrouter', lastErrorMessage: error.message, lastErrorKind: error.kind,
        lastErrorCode: error.code, lastErrorAction: error.action,
      }, now);
      expect(warning).toContain('CLAUDE_MEM_OPENROUTER_BASE_URL');
      expect(warning).toContain('Restarting will NOT help here');
      expect(warning).not.toContain('claude-mem restart');
    }
    expect(sent).toBe(0);
  });
});
