// Phase 4 capability qualification: frozen capability.json fixtures, the
// shared context-window catalogue cache (TTL 3600 s ok / 60 s fail, one
// in-flight request) and alias cases.
import { afterEach, beforeEach, describe, expect, it, mock, spyOn } from 'bun:test';
import { readFileSync } from 'node:fs';
import { SettingsDefaultsManager } from '../../src/shared/SettingsDefaultsManager.js';
import { __resetContextWindowCacheForTests, resolveContextWindowTokens } from '../../src/services/worker/context-window.js';
import {
  localImageTurnParameters,
  qualifyCatalogModels,
  resolveObserverImageCapability,
} from '../../src/services/worker/media-capability.js';

const fixture = JSON.parse(readFileSync(new URL('../fixtures/media-v1/inference/capability.json', import.meta.url), 'utf8'));
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const caseNamed = (name: string) => fixture.qualification_cases.find((entry: { name: string }) => entry.name === name);

let inferenceFlag = 'true';
let settingsSpy: ReturnType<typeof spyOn>;
let originalFetch: typeof fetch;
let fetchCalls: string[];

function mockFetch(handler: (url: string) => Response | Promise<Response>) {
  globalThis.fetch = mock(async (input: string | URL | Request) => {
    const url = String(input instanceof Request ? input.url : input);
    fetchCalls.push(url);
    return handler(url);
  }) as unknown as typeof fetch;
}

function catalogResponse(models: unknown[]) {
  return new Response(JSON.stringify({ data: models }), { status: 200 });
}

beforeEach(() => {
  __resetContextWindowCacheForTests();
  inferenceFlag = 'true';
  fetchCalls = [];
  originalFetch = globalThis.fetch;
  settingsSpy = spyOn(SettingsDefaultsManager, 'loadFromFile').mockImplementation(() => ({
    ...SettingsDefaultsManager.getAllDefaults(),
    CLAUDE_MEM_MEDIA_INFERENCE_ENABLED: inferenceFlag,
  }));
});

afterEach(() => {
  globalThis.fetch = originalFetch;
  settingsSpy.mockRestore();
  mock.restore();
});

describe('qualification_cases (capability.json)', () => {
  for (const qualification of fixture.qualification_cases) {
    it(qualification.name, () => {
      const result = qualifyCatalogModels(
        qualification.catalog.map((entry: Record<string, unknown>) => ({
          id: entry.id,
          canonical_slug: entry.canonical_slug ?? null,
          alias_target: entry.alias_target ?? null,
          context_length: null,
          architecture: entry.architecture ?? null,
          supported_parameters: entry.supported_parameters ?? null,
        })),
        qualification.requested,
        qualification.required_parameters,
      );
      expect(result).toEqual(qualification.expected);
    });
  }

  it('the worker requires reasoning only when it sends the typed effort to openrouter.ai', () => {
    expect(localImageTurnParameters({ apiUrl: OPENROUTER_URL })).toEqual(['max_tokens', 'temperature']);
    expect(localImageTurnParameters({ apiUrl: OPENROUTER_URL, reasoningEffort: 'low' })).toEqual(['max_tokens', 'temperature', 'reasoning']);
  });

  it('requires every model parameter CLAUDE_MEM_OPENROUTER_EXTRA_BODY sends, but not request options', () => {
    const extraBody = { top_p: 0.9, provider: { sort: 'price' }, reasoning: { effort: 'low' }, usage: { include: true }, max_tokens: 1, seed: 7 };
    expect(localImageTurnParameters({ apiUrl: OPENROUTER_URL, extraBody })).toEqual(['max_tokens', 'temperature', 'top_p', 'reasoning', 'seed']);
    expect(localImageTurnParameters({ apiUrl: OPENROUTER_URL, reasoningEffort: 'low', extraBody })).toEqual(['max_tokens', 'temperature', 'reasoning', 'top_p', 'seed']);
  });

  it('an extra-body parameter the model does not list disqualifies it', async () => {
    mockFetch(() => catalogResponse(caseNamed('alias_to_image_capable').catalog));
    const config = { apiUrl: OPENROUTER_URL, apiKey: 'k', model: '~deepseek/deepseek-flash-latest', fallbackModels: [] as string[] };
    expect(await resolveObserverImageCapability({ ...config, extraBody: { top_p: 0.9 } })).toEqual({ supported: false, reason: 'missing_parameters' });
    expect(await resolveObserverImageCapability({ ...config, extraBody: { provider: { sort: 'price' } } })).toMatchObject({ supported: true });
  });
});

describe('direct OpenRouter qualification through the shared catalogue cache', () => {
  const imageCase = caseNamed('alias_to_image_capable');
  const config = (overrides: Record<string, unknown> = {}) => ({
    apiUrl: OPENROUTER_URL, apiKey: 'sk-or-test', model: imageCase.requested, fallbackModels: [] as string[], ...overrides,
  });

  it('qualifies an alias that resolves to an image-capable model', async () => {
    mockFetch(() => catalogResponse(imageCase.catalog));
    expect(await resolveObserverImageCapability(config())).toMatchObject({ supported: true });
  });

  it('follows an alias moved to a text-only model', async () => {
    mockFetch(() => catalogResponse(caseNamed('alias_to_text_only').catalog));
    expect(await resolveObserverImageCapability(config())).toEqual({ supported: false, reason: 'model_not_image_capable' });
  });

  it('fails closed on a missing alias target and on an alias cycle', async () => {
    mockFetch(() => catalogResponse(caseNamed('alias_missing_target').catalog));
    expect(await resolveObserverImageCapability(config({ model: '~example/latest' }))).toEqual({ supported: false, reason: 'model_unresolved' });
    __resetContextWindowCacheForTests();
    mockFetch(() => catalogResponse(caseNamed('alias_cycle').catalog));
    expect(await resolveObserverImageCapability(config({ model: '~example/a' }))).toEqual({ supported: false, reason: 'model_unresolved' });
  });

  it('requires reasoning support when the typed effort is sent', async () => {
    const catalog = [{ ...imageCase.catalog[1], supported_parameters: ['max_tokens', 'temperature'] }, imageCase.catalog[0]];
    mockFetch(() => catalogResponse(catalog));
    expect(await resolveObserverImageCapability(config({ reasoningEffort: 'low' }))).toEqual({ supported: false, reason: 'missing_parameters' });
    expect(await resolveObserverImageCapability(config())).toMatchObject({ supported: true });
  });

  it('requires every configured fallback model to qualify', async () => {
    mockFetch(() => catalogResponse(caseNamed('local_fallback_list_requires_every_model').catalog));
    expect(await resolveObserverImageCapability(config({ model: 'example/vision', fallbackModels: ['example/text-only'] })))
      .toEqual({ supported: false, reason: 'model_not_image_capable' });
    expect(await resolveObserverImageCapability(config({ model: 'example/vision', fallbackModels: [] })))
      .toMatchObject({ supported: true });
  });

  it('one catalogue GET serves context windows and qualification, with one request in flight', async () => {
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    mockFetch(async () => {
      await gate;
      return catalogResponse([...imageCase.catalog.map((entry: object) => ({ ...entry, context_length: 131072 }))]);
    });
    const pending = Promise.all([
      resolveObserverImageCapability(config()),
      resolveObserverImageCapability(config()),
      resolveContextWindowTokens('openrouter', 'deepseek/deepseek-v4.1-flash', OPENROUTER_URL),
    ]);
    release();
    const [first, second, window] = await pending;
    expect(first).toMatchObject({ supported: true });
    expect(second).toMatchObject({ supported: true });
    expect(window).toBe(131072);
    expect(fetchCalls).toEqual(['https://openrouter.ai/api/v1/models']);
  });

  it('caches a success for 3600 s and an outage for 60 s', async () => {
    let now = 1_000_000;
    const clock = spyOn(Date, 'now').mockImplementation(() => now);
    try {
      mockFetch(() => catalogResponse(imageCase.catalog));
      await resolveObserverImageCapability(config());
      now += 3_599_000;
      await resolveObserverImageCapability(config());
      expect(fetchCalls).toHaveLength(1);
      now += 2_000;
      mockFetch(() => new Response('down', { status: 503 }));
      expect(await resolveObserverImageCapability(config())).toEqual({ supported: false, reason: 'catalog_unavailable' });
      expect(fetchCalls).toHaveLength(2);
      now += 59_000;
      expect(await resolveObserverImageCapability(config())).toEqual({ supported: false, reason: 'catalog_unavailable' });
      expect(fetchCalls).toHaveLength(2);
      now += 2_000;
      mockFetch(() => catalogResponse(imageCase.catalog));
      expect(await resolveObserverImageCapability(config())).toMatchObject({ supported: true });
      expect(fetchCalls).toHaveLength(3);
    } finally {
      clock.mockRestore();
    }
  });

  it('treats a network failure as catalog_unavailable, never as an error', async () => {
    mockFetch(() => { throw new Error('offline'); });
    expect(await resolveObserverImageCapability(config())).toEqual({ supported: false, reason: 'catalog_unavailable' });
  });

  it('is off by default and independent of the capture flag', async () => {
    inferenceFlag = SettingsDefaultsManager.getAllDefaults().CLAUDE_MEM_MEDIA_INFERENCE_ENABLED;
    expect(inferenceFlag).toBe('false');
    settingsSpy.mockImplementation(() => ({
      ...SettingsDefaultsManager.getAllDefaults(),
      CLAUDE_MEM_MEDIA_CAPTURE_ENABLED: 'true',
    }));
    mockFetch(() => catalogResponse(imageCase.catalog));
    expect(await resolveObserverImageCapability(config())).toEqual({ supported: false, reason: 'inference_disabled' });
    expect(fetchCalls).toHaveLength(0);
  });

  it('never qualifies an arbitrary OpenAI-compatible base URL', async () => {
    mockFetch(() => catalogResponse(imageCase.catalog));
    for (const apiUrl of ['https://api.deepseek.com/chat/completions', 'http://localhost:1234/v1/chat/completions']) {
      expect(await resolveObserverImageCapability(config({ apiUrl }))).toEqual({ supported: false, reason: 'endpoint_unsupported' });
    }
    expect(fetchCalls).toHaveLength(0);
  });
});
