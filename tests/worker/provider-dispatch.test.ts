
import { describe, it, expect, beforeEach, afterEach, afterAll, setSystemTime, spyOn } from 'bun:test';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';
import {
  getSelectedProvider,
  quotaFallbackTarget,
  quotaServingProvider,
  resetProviderBySourceWarningForTesting,
  routeAroundUnservableProvider,
  resetQuotaFallbackStateForTesting,
  selectProviderForGenerator,
} from '../../src/services/worker/provider-dispatch.js';
import {
  QUOTA_COOLDOWN_FILENAME,
  QUOTA_EXHAUSTED_RECHECK_COOLDOWN_MS,
  QUOTA_PROBE_STALE_MS,
  RATE_LIMIT_RECHECK_COOLDOWN_MS,
  clearQuotaCooldown,
  recordAuthCooldown,
  recordQuotaExhausted,
  resetQuotaCooldownsForTesting,
  tryAdmitQuotaProbe,
} from '../../src/shared/quota-cooldown.js';
import { setClaudeFallbackReadinessForTesting } from '../../src/shared/claude-fallback-readiness.js';
import { paths } from '../../src/shared/paths.js';
import { logger } from '../../src/utils/logger.js';
import {
  OBSERVER_HEALTH_FILENAME,
  readObserverHealth,
  renderObserverQuotaCooldownNotice,
} from '../../src/shared/observer-health.js';

const PERSONAL_KEY = 'sk-or-test-key';

/**
 * The dispatch predicates read settings via SettingsDefaultsManager, which
 * applies process.env overrides LAST — so pinning env vars (empty string
 * included) fully controls the outcome regardless of the temp data dir's
 * settings file. Preload (tests/preload.ts) already pins CLAUDE_MEM_DATA_DIR
 * to a per-run temp dir, so no real ~/.claude-mem I/O happens here.
 */
const ENV_KEYS = [
  'CLAUDE_MEM_PROVIDER',
  'CLAUDE_MEM_PROVIDER_BY_SOURCE',
  'CLAUDE_MEM_OPENROUTER_API_KEY',
  'CLAUDE_MEM_OPENROUTER_BASE_URL',
  'OPENROUTER_BASE_URL',
  'CLAUDE_MEM_GEMINI_API_KEY',
  'CODEX_HOME',
  'CLAUDE_MEM_QUOTA_FALLBACK_PROVIDER',
  'CLAUDE_MEM_QUOTA_FALLBACK_MODEL',
  'CLAUDE_MEM_OPENAI_COMPAT_PRESET',
  'CLAUDE_MEM_OPENAI_COMPAT_BASE_URL',
  'CLAUDE_MEM_OPENAI_COMPAT_MODEL',
  'CLAUDE_MEM_OPENAI_COMPAT_API_KEY',
  'CLAUDE_MEM_OPENAI_COMPAT_API_KEYS',
  'CLAUDE_MEM_OPENAI_COMPAT_MODEL_FROM_SESSION',
] as const;

describe('provider-dispatch', () => {
  let savedEnv: Record<string, string | undefined>;

  beforeEach(() => {
    savedEnv = {};
    for (const key of ENV_KEYS) {
      savedEnv[key] = process.env[key];
      delete process.env[key];
    }
  });

  afterEach(() => {
    for (const key of ENV_KEYS) {
      if (savedEnv[key] === undefined) delete process.env[key];
      else process.env[key] = savedEnv[key];
    }
  });

  function pinOpenRouterEnv(overrides: Record<string, string> = {}): void {
    process.env.CLAUDE_MEM_PROVIDER = 'openrouter';
    process.env.CLAUDE_MEM_OPENROUTER_BASE_URL = '';
    process.env.CLAUDE_MEM_OPENROUTER_API_KEY = PERSONAL_KEY;
    for (const [key, value] of Object.entries(overrides)) {
      process.env[key] = value;
    }
  }

  describe('getSelectedProvider', () => {
    it('returns openrouter when selected, keyed, and no fallback is recorded', () => {
      pinOpenRouterEnv();
      expect(getSelectedProvider()).toBe('openrouter');
    });

    it('does not move a saved hosted-service setup to the Anthropic plan', () => {
      pinOpenRouterEnv({ CLAUDE_MEM_OPENROUTER_BASE_URL: 'https://cmem.ai/api/inference/v1' });
      expect(getSelectedProvider()).toBe('openrouter');
    });

    it('falls through to claude when openrouter is selected but has no key', () => {
      pinOpenRouterEnv({ CLAUDE_MEM_OPENROUTER_API_KEY: '' });
      expect(getSelectedProvider()).toBe('claude');
    });

    it('returns claude for the default provider selection', () => {
      process.env.CLAUDE_MEM_PROVIDER = 'claude';
      process.env.CLAUDE_MEM_GEMINI_API_KEY = '';
      process.env.CLAUDE_MEM_OPENROUTER_API_KEY = '';
      expect(getSelectedProvider()).toBe('claude');
    });
  });

  describe('a session-selected model in provider dispatch', () => {
    // A bare `custom` endpoint has no default model: only the opted-in session
    // id can make it a primary. Without one, dispatch must keep falling through
    // to Claude exactly as before.
    const pinBareCustomEndpoint = (gate: string) => {
      resetQuotaCooldownsForTesting();
      process.env.CLAUDE_MEM_PROVIDER = 'openai-compatible';
      process.env.CLAUDE_MEM_OPENAI_COMPAT_PRESET = 'custom';
      process.env.CLAUDE_MEM_OPENAI_COMPAT_BASE_URL = 'https://custom.example.com/v1';
      process.env.CLAUDE_MEM_OPENAI_COMPAT_API_KEY = 'fixture-key';
      process.env.CLAUDE_MEM_OPENAI_COMPAT_API_KEYS = '';
      process.env.CLAUDE_MEM_OPENAI_COMPAT_MODEL = '';
      process.env.CLAUDE_MEM_OPENAI_COMPAT_MODEL_FROM_SESSION = gate;
      process.env.CLAUDE_MEM_OPENROUTER_API_KEY = '';
      process.env.CLAUDE_MEM_GEMINI_API_KEY = '';
    };

    it('keeps openai-compatible for a saved preset that is no longer offered', () => {
      process.env.CLAUDE_MEM_PROVIDER = 'openai-compatible';
      process.env.CLAUDE_MEM_OPENAI_COMPAT_PRESET = 'orcarouter';
      process.env.CLAUDE_MEM_OPENAI_COMPAT_BASE_URL = '';
      process.env.CLAUDE_MEM_OPENAI_COMPAT_MODEL = '';
      process.env.CLAUDE_MEM_OPENAI_COMPAT_API_KEY = 'fixture-key';
      expect(getSelectedProvider()).toBe('openai-compatible');
    });

    it('selects openai-compatible when a session model is threaded and the opt-in is on', () => {
      pinBareCustomEndpoint('true');
      expect(getSelectedProvider(undefined, 'session-model')).toBe('openai-compatible');
      expect(selectProviderForGenerator(undefined, 'session-model').provider).toBe('openai-compatible');
    });

    it('keeps the strict claude fall-through with no id or with the opt-in off', () => {
      pinBareCustomEndpoint('true');
      expect(getSelectedProvider()).toBe('claude');
      expect(selectProviderForGenerator().provider).toBe('claude');

      pinBareCustomEndpoint('false');
      expect(getSelectedProvider(undefined, 'session-model')).toBe('claude');
      expect(selectProviderForGenerator(undefined, 'session-model').provider).toBe('claude');
    });
  });

  describe('selectProviderForGenerator: per-source provider', () => {
    const BY_SOURCE = '{"codex":"codex","claude":"claude"}';
    let warnSpy: ReturnType<typeof spyOn>;

    beforeEach(() => {
      resetQuotaCooldownsForTesting();
      resetQuotaFallbackStateForTesting();
      resetProviderBySourceWarningForTesting();
      warnSpy = spyOn(logger, 'warn').mockImplementation(() => {});
      process.env.CLAUDE_MEM_OPENROUTER_API_KEY = '';
      process.env.CLAUDE_MEM_GEMINI_API_KEY = '';
    });

    afterEach(() => {
      warnSpy.mockRestore();
      resetQuotaCooldownsForTesting();
      resetQuotaFallbackStateForTesting();
    });

    it('is unchanged when the setting is unset', () => {
      process.env.CLAUDE_MEM_PROVIDER = 'claude';
      expect(selectProviderForGenerator('codex')).toEqual({ provider: 'claude' });
    });

    it('uses the mapped provider for a mapped source, whatever the global one is', () => {
      process.env.CLAUDE_MEM_PROVIDER = 'claude';
      process.env.CLAUDE_MEM_PROVIDER_BY_SOURCE = BY_SOURCE;
      expect(selectProviderForGenerator('codex').provider).toBe('codex');
      expect(selectProviderForGenerator('Codex CLI').provider).toBe('codex');

      process.env.CLAUDE_MEM_PROVIDER = 'codex';
      expect(selectProviderForGenerator('claude').provider).toBe('claude');
    });

    it('uses the global chain for an unmapped source or no source', () => {
      process.env.CLAUDE_MEM_PROVIDER = 'claude';
      process.env.CLAUDE_MEM_PROVIDER_BY_SOURCE = '{"codex":"codex"}';
      expect(selectProviderForGenerator('cursor').provider).toBe('claude');
      expect(selectProviderForGenerator().provider).toBe('claude');
    });

    it('falls through to the global chain when the mapped provider is not configured', () => {
      process.env.CLAUDE_MEM_PROVIDER = 'claude';
      process.env.CLAUDE_MEM_PROVIDER_BY_SOURCE = '{"codex":"gemini"}';
      expect(selectProviderForGenerator('codex').provider).toBe('claude');

      process.env.CLAUDE_MEM_GEMINI_API_KEY = 'gemini-test-key';
      expect(selectProviderForGenerator('codex').provider).toBe('gemini');
    });

    it('routes a held mapped provider to the quota fallback, naming it', () => {
      process.env.CLAUDE_MEM_PROVIDER = 'claude';
      process.env.CLAUDE_MEM_PROVIDER_BY_SOURCE = BY_SOURCE;
      process.env.CLAUDE_MEM_QUOTA_FALLBACK_PROVIDER = 'claude';
      const previous = setClaudeFallbackReadinessForTesting(() => true);
      try {
        recordQuotaExhausted('codex', 'Allowance spent');
        expect(selectProviderForGenerator('codex')).toEqual({ provider: 'claude', fallbackFrom: 'codex' });
        expect(getSelectedProvider('codex')).toBe('claude');
      } finally {
        setClaudeFallbackReadinessForTesting(previous);
      }
    });

    it('names the serving provider from the held provider own routing', () => {
      const previous = setClaudeFallbackReadinessForTesting(() => true);
      try {
        process.env.CLAUDE_MEM_PROVIDER = 'codex';
        process.env.CLAUDE_MEM_PROVIDER_BY_SOURCE = '{"claude":"claude"}';
        process.env.CLAUDE_MEM_QUOTA_FALLBACK_PROVIDER = 'claude';
        // Claude is a mapped primary and its fallback is itself: nothing else serves.
        recordQuotaExhausted('claude', 'Weekly limit reached', 'seven_day');
        expect(quotaServingProvider('claude')).toBeNull();

        // The held provider is the global primary: unchanged, the fallback serves.
        resetQuotaCooldownsForTesting();
        recordQuotaExhausted('codex', 'Allowance spent');
        expect(quotaServingProvider('codex')).toBe('claude');
      } finally {
        setClaudeFallbackReadinessForTesting(previous);
      }
    });

    it('does not say capture continues while a mapped route that counted on the held fallback waits', () => {
      const previous = setClaudeFallbackReadinessForTesting(() => true);
      try {
        process.env.CLAUDE_MEM_PROVIDER = 'gemini';
        process.env.CLAUDE_MEM_GEMINI_API_KEY = 'gemini-test-key';
        process.env.CLAUDE_MEM_PROVIDER_BY_SOURCE = '{"codex":"codex"}';
        process.env.CLAUDE_MEM_QUOTA_FALLBACK_PROVIDER = 'claude';

        // Only the fallback is held: every route still has its own provider.
        recordQuotaExhausted('claude', 'Weekly limit reached', 'seven_day');
        expect(quotaServingProvider('claude')).toBe('gemini');

        // Codex is held too, so Codex sessions have nothing serving them.
        recordQuotaExhausted('codex', 'Allowance spent');
        expect(selectProviderForGenerator('codex').provider).toBe('codex');
        expect(quotaServingProvider('claude')).toBeNull();
      } finally {
        setClaudeFallbackReadinessForTesting(previous);
      }
    });

    it('accepts the map as a plain JSON object in settings.json', () => {
      process.env.CLAUDE_MEM_PROVIDER = 'claude';
      const settingsPath = paths.settings();
      writeFileSync(settingsPath, JSON.stringify({ CLAUDE_MEM_PROVIDER_BY_SOURCE: { codex: 'codex' } }));
      try {
        expect(selectProviderForGenerator('codex').provider).toBe('codex');
        expect(warnSpy).not.toHaveBeenCalled();
      } finally {
        rmSync(settingsPath, { force: true });
      }
    });

    it('ignores empty and colliding source names', () => {
      process.env.CLAUDE_MEM_PROVIDER = 'claude';
      for (const bad of ['{"":"codex"}', '{"codex":"codex","Codex CLI":"claude"}']) {
        process.env.CLAUDE_MEM_PROVIDER_BY_SOURCE = bad;
        expect(selectProviderForGenerator('claude').provider).toBe('claude');
        expect(selectProviderForGenerator('codex').provider).toBe('claude');
      }
    });

    it('logs quota-fallback transitions per primary without flapping', () => {
      process.env.CLAUDE_MEM_PROVIDER = 'claude';
      process.env.CLAUDE_MEM_PROVIDER_BY_SOURCE = BY_SOURCE;
      process.env.CLAUDE_MEM_QUOTA_FALLBACK_PROVIDER = 'claude';
      const previous = setClaudeFallbackReadinessForTesting(() => true);
      const infoSpy = spyOn(logger, 'info').mockImplementation(() => {});
      try {
        recordQuotaExhausted('codex', 'Allowance spent');
        selectProviderForGenerator('codex');
        warnSpy.mockClear();
        selectProviderForGenerator('claude');
        selectProviderForGenerator('codex');
        expect(warnSpy).not.toHaveBeenCalled();
      } finally {
        infoSpy.mockRestore();
        setClaudeFallbackReadinessForTesting(previous);
      }
    });

    it('ignores a malformed value without throwing, and warns once', () => {
      process.env.CLAUDE_MEM_PROVIDER = 'claude';
      for (const bad of ['{not json', '["codex"]', '{"codex":"nope"}']) {
        process.env.CLAUDE_MEM_PROVIDER_BY_SOURCE = bad;
        resetProviderBySourceWarningForTesting();
        warnSpy.mockClear();
        expect(selectProviderForGenerator('codex').provider).toBe('claude');
        expect(selectProviderForGenerator('codex').provider).toBe('claude');
        expect(warnSpy).toHaveBeenCalledTimes(1);
      }
    });
  });
  describe('quota fallback dispatch', () => {
    const expired = (): number => Date.now() - QUOTA_EXHAUSTED_RECHECK_COOLDOWN_MS - 1;
    let lines: string[];
    let spies: Array<ReturnType<typeof spyOn>>;

    function pinGeminiPrimary(fallback: string, overrides: Record<string, string> = {}): void {
      process.env.CLAUDE_MEM_PROVIDER = 'gemini';
      process.env.CLAUDE_MEM_GEMINI_API_KEY = 'gemini-test-key';
      process.env.CLAUDE_MEM_OPENROUTER_API_KEY = '';
      process.env.CLAUDE_MEM_QUOTA_FALLBACK_PROVIDER = fallback;
      for (const [key, value] of Object.entries(overrides)) {
        process.env[key] = value;
      }
    }

    /** Only the quota-fallback transition lines, in the order they were logged. */
    function quotaFallbackLines(): string[] {
      return lines.filter(message => message.startsWith('Primary '));
    }

    let previousClaudeReadiness: (() => boolean) | null;

    beforeEach(() => {
      resetQuotaCooldownsForTesting();
      resetQuotaFallbackStateForTesting();
      // A Claude login exists, so Claude can take fallback work.
      previousClaudeReadiness = setClaudeFallbackReadinessForTesting(() => true);
      lines = [];
      spies = [
        spyOn(logger, 'warn').mockImplementation((_component: string, message: string) => { lines.push(message); }),
        spyOn(logger, 'info').mockImplementation((_component: string, message: string) => { lines.push(message); }),
      ];
    });

    afterEach(() => {
      setClaudeFallbackReadinessForTesting(previousClaudeReadiness);
      spies.forEach(spy => spy.mockRestore());
      resetQuotaCooldownsForTesting();
      resetQuotaFallbackStateForTesting();
    });

    // The breaker is process-global; a window left armed here would gate
    // generator starts in every later file of the same bun process.
    afterAll(() => {
      resetQuotaCooldownsForTesting();
    });

    it('with the fallback turned off, every primary is unchanged', () => {
      const primaries = [
        ['gemini', { CLAUDE_MEM_PROVIDER: 'gemini', CLAUDE_MEM_GEMINI_API_KEY: 'gemini-test-key', CLAUDE_MEM_OPENROUTER_API_KEY: '' }],
        ['openrouter', { CLAUDE_MEM_PROVIDER: 'openrouter', CLAUDE_MEM_OPENROUTER_API_KEY: PERSONAL_KEY, CLAUDE_MEM_OPENROUTER_BASE_URL: '' }],
        ['claude', { CLAUDE_MEM_PROVIDER: 'claude', CLAUDE_MEM_GEMINI_API_KEY: '', CLAUDE_MEM_OPENROUTER_API_KEY: '' }],
      ] as const;
      for (const [provider, env] of primaries) {
        Object.assign(process.env, env, { CLAUDE_MEM_QUOTA_FALLBACK_PROVIDER: 'off' });
        recordQuotaExhausted(provider, 'Allowance spent');
        expect(selectProviderForGenerator()).toEqual({ provider });
        expect(getSelectedProvider()).toBe(provider);
      }
      expect(quotaFallbackLines()).toEqual([]);
    });

    it('uses ChatGPT Codex only while Claude is held and the backup can serve', () => {
      const codexHome = mkdtempSync(join(tmpdir(), 'codex-fallback-test-'));
      process.env.CODEX_HOME = codexHome;
      process.env.CLAUDE_MEM_PROVIDER = 'claude';
      process.env.CLAUDE_MEM_PROVIDER_BY_SOURCE = '';
      process.env.CLAUDE_MEM_QUOTA_FALLBACK_PROVIDER = 'codex';
      const authPath = join(codexHome, 'auth.json');
      try {
        expect(getSelectedProvider()).toBe('claude');
        recordQuotaExhausted('claude', 'Weekly limit reached', 'seven_day');
        expect(quotaFallbackTarget('claude')).toBeNull();

        writeFileSync(authPath, JSON.stringify({ auth_mode: 'apikey' }), { mode: 0o600 });
        expect(quotaFallbackTarget('claude')).toBeNull();

        writeFileSync(authPath, JSON.stringify({ auth_mode: 'chatgpt', tokens: {} }), { mode: 0o600 });
        expect(selectProviderForGenerator()).toEqual({
          provider: 'codex', fallbackFrom: 'claude',
        });
        expect(quotaFallbackTarget('codex')).toBeNull();

        recordQuotaExhausted('codex', 'ChatGPT limit reached');
        expect(quotaFallbackTarget('claude')).toBeNull();
        expect(getSelectedProvider()).toBe('claude');

        clearQuotaCooldown('codex');
        expect(getSelectedProvider()).toBe('codex');
        clearQuotaCooldown('claude');
        expect(getSelectedProvider()).toBe('claude');
      } finally {
        rmSync(codexHome, { recursive: true, force: true });
      }
    });

    it('routes a holding primary to the fallback, naming what it stands in for', () => {
      pinGeminiPrimary('claude');
      recordQuotaExhausted('gemini', 'Daily limit reached');
      expect(selectProviderForGenerator()).toEqual({ provider: 'claude', fallbackFrom: 'gemini' });
      expect(getSelectedProvider()).toBe('claude');
    });

    it('holds a rate-limit window only for the short throttle cooldown', () => {
      pinGeminiPrimary('claude');
      const armedAt = Date.now() - RATE_LIMIT_RECHECK_COOLDOWN_MS - 1;
      recordQuotaExhausted('gemini', 'Provider rate limited the request', 'rate_limit', armedAt);
      expect(selectProviderForGenerator().provider).toBe('gemini');
    });

    it('does not route around a refused credential: the key is the problem, not the quota', () => {
      pinGeminiPrimary('claude');
      recordAuthCooldown('gemini', 'API key not valid');
      expect(selectProviderForGenerator()).toEqual({ provider: 'gemini' });
      expect(quotaFallbackLines()).toEqual([]);
    });

    it('skips a fallback whose own key was refused', () => {
      pinGeminiPrimary('openrouter', { CLAUDE_MEM_OPENROUTER_API_KEY: PERSONAL_KEY, CLAUDE_MEM_OPENROUTER_BASE_URL: '' });
      recordAuthCooldown('openrouter', 'User not found');
      recordQuotaExhausted('gemini', 'Daily limit reached');
      expect(selectProviderForGenerator().provider).toBe('gemini');
    });

    it('returns the primary once its window elapses with no probe in flight, so it can claim the probe', () => {
      pinGeminiPrimary('claude');
      recordQuotaExhausted('gemini', 'Daily limit reached', undefined, expired());
      expect(selectProviderForGenerator().provider).toBe('gemini');
    });

    it('keeps using the fallback while the primary probe is in flight', () => {
      pinGeminiPrimary('claude');
      recordQuotaExhausted('gemini', 'Daily limit reached', undefined, expired());
      expect(tryAdmitQuotaProbe('gemini').admitted).toBe(true);
      expect(selectProviderForGenerator().provider).toBe('claude');
    });

    it('returns the primary once that probe goes stale', () => {
      pinGeminiPrimary('claude');
      recordQuotaExhausted('gemini', 'Daily limit reached', undefined, expired() - QUOTA_PROBE_STALE_MS);
      expect(tryAdmitQuotaProbe('gemini', Date.now() - QUOTA_PROBE_STALE_MS - 1).admitted).toBe(true);
      expect(selectProviderForGenerator().provider).toBe('gemini');
    });

    it('stays on the primary when the fallback has no credentials', () => {
      pinGeminiPrimary('openrouter', { CLAUDE_MEM_OPENROUTER_API_KEY: '' });
      recordQuotaExhausted('gemini', 'Daily limit reached');
      expect(selectProviderForGenerator().provider).toBe('gemini');
    });

    it('stays on the primary when the fallback is itself holding (both exhausted)', () => {
      pinGeminiPrimary('claude');
      recordQuotaExhausted('claude', 'Weekly limit reached', 'seven_day');
      recordQuotaExhausted('gemini', 'Daily limit reached');
      expect(selectProviderForGenerator()).toEqual({ provider: 'gemini' });
    });

    it('ignores a fallback equal to the primary', () => {
      pinGeminiPrimary('gemini');
      recordQuotaExhausted('gemini', 'Daily limit reached');
      expect(selectProviderForGenerator().provider).toBe('gemini');
    });

    it('treats an unrecognised fallback value as off, and tolerates surrounding spaces', () => {
      pinGeminiPrimary('anthropic');
      recordQuotaExhausted('gemini', 'Daily limit reached');
      expect(selectProviderForGenerator().provider).toBe('gemini');
      process.env.CLAUDE_MEM_QUOTA_FALLBACK_PROVIDER = ' claude ';
      expect(selectProviderForGenerator().provider).toBe('claude');
    });

    it('routes to the fallback on the first dispatch after a worker restart', () => {
      pinGeminiPrimary('claude');
      mkdirSync(paths.dataDir(), { recursive: true });
      writeFileSync(
        join(paths.dataDir(), QUOTA_COOLDOWN_FILENAME),
        JSON.stringify([{ provider: 'gemini', message: 'armed before the restart', armedAtMs: Date.now() - 60_000 }]),
      );
      expect(selectProviderForGenerator().provider).toBe('claude');
    });

    it('getSelectedProvider agrees with selectProviderForGenerator in every case', () => {
      pinGeminiPrimary('claude');
      const arrangements: Array<() => void> = [
        () => {},
        () => { recordQuotaExhausted('gemini', 'Daily limit reached'); },
        () => { recordQuotaExhausted('gemini', 'Daily limit reached', undefined, expired()); },
        () => {
          recordQuotaExhausted('gemini', 'Daily limit reached', undefined, expired());
          tryAdmitQuotaProbe('gemini');
        },
        () => {
          recordQuotaExhausted('claude', 'Weekly limit reached');
          recordQuotaExhausted('gemini', 'Daily limit reached');
        },
      ];
      for (const arrange of arrangements) {
        resetQuotaCooldownsForTesting();
        arrange();
        expect(getSelectedProvider()).toBe(selectProviderForGenerator().provider);
      }
    });

    it('logs each quota-fallback state change once, not per dispatch', () => {
      pinGeminiPrimary('claude');
      selectProviderForGenerator(); // healthy: silent
      recordQuotaExhausted('gemini', 'Daily limit reached');
      selectProviderForGenerator();
      selectProviderForGenerator(); // still on the fallback: silent
      recordQuotaExhausted('gemini', 'Daily limit reached', undefined, expired());
      selectProviderForGenerator(); // window elapsed: probing
      clearQuotaCooldown('gemini');
      selectProviderForGenerator(); // the probe succeeded and cleared the breaker
      expect(quotaFallbackLines()).toEqual([
        'Primary (Gemini) cannot serve right now; memory runs on the Anthropic plan (Claude), which spends your Anthropic account, until it recovers. To stop this, set CLAUDE_MEM_QUOTA_FALLBACK_PROVIDER=off',
        'Primary quota cooldown elapsed; probing primary',
        'Primary recovered from quota cooldown',
      ]);
    });

    it('names the primary and the provider actually used when the backup is not Claude', () => {
      pinGeminiPrimary('openrouter', { CLAUDE_MEM_OPENROUTER_API_KEY: PERSONAL_KEY, CLAUDE_MEM_OPENROUTER_BASE_URL: '' });
      recordQuotaExhausted('gemini', 'Daily limit reached');
      selectProviderForGenerator();
      expect(quotaFallbackLines()).toEqual([
        'Primary (Gemini) cannot serve right now; memory runs on OpenRouter until it recovers. To stop this, set CLAUDE_MEM_QUOTA_FALLBACK_PROVIDER=off',
      ]);
    });

    it('says the default Anthropic backup spends that account', () => {
      pinOpenRouterEnv();
      process.env.CLAUDE_MEM_QUOTA_FALLBACK_PROVIDER = ''; // nothing chosen: the default Anthropic plan backup
      expect(routeAroundUnservableProvider('openrouter', 'Upstream over capacity', 'rate_limit')).toBe('claude');
      expect(selectProviderForGenerator()).toEqual({ provider: 'claude', fallbackFrom: 'openrouter' });
      expect(quotaFallbackLines()).toEqual([
        'Primary (OpenRouter) cannot serve right now; memory runs on the Anthropic plan (Claude), which spends your Anthropic account, until it recovers. To stop this, set CLAUDE_MEM_QUOTA_FALLBACK_PROVIDER=off',
      ]);
    });

    it('names the both-exhausted state instead of calling it a probe', () => {
      pinGeminiPrimary('claude');
      recordQuotaExhausted('claude', 'Weekly limit reached');
      recordQuotaExhausted('gemini', 'Daily limit reached');
      selectProviderForGenerator();
      selectProviderForGenerator();
      expect(quotaFallbackLines()).toEqual(['Primary and fallback both in quota cooldown; capture waits until one clears']);
    });

    it('does not claim both are exhausted when the fallback simply cannot serve', () => {
      pinGeminiPrimary('openrouter', { CLAUDE_MEM_OPENROUTER_API_KEY: '' });
      recordQuotaExhausted('gemini', 'Daily limit reached');
      selectProviderForGenerator();
      expect(quotaFallbackLines()).toEqual(['Primary in quota cooldown and the quota fallback cannot serve; capture waits until it clears']);
    });

    it('mirrors the serving fallback for the session-start notice', () => {
      pinGeminiPrimary('claude');
      recordQuotaExhausted('gemini', 'Daily limit reached');
      const mirrored = readObserverHealth(join(paths.dataDir(), OBSERVER_HEALTH_FILENAME))!.quotaCooldown!;
      expect(mirrored.servingProvider).toBe('claude');
    });

    it('mirrors no serving provider when the fallback is turned off', () => {
      pinGeminiPrimary('off');
      recordQuotaExhausted('gemini', 'Daily limit reached');
      const mirrored = readObserverHealth(join(paths.dataDir(), OBSERVER_HEALTH_FILENAME))!.quotaCooldown!;
      expect(mirrored.servingProvider).toBeUndefined();
    });

    it('names the recovered primary once the fallback holds and the primary clears', () => {
      // The mirror shows the longest pause. Once the fallback has armed its
      // own and the primary's probe then succeeds, the held provider IS the
      // fallback and capture is back on the primary: no "paused" notice.
      const healthFile = join(paths.dataDir(), OBSERVER_HEALTH_FILENAME);
      pinGeminiPrimary('claude');
      recordQuotaExhausted('gemini', 'Daily limit reached', undefined, Date.now() - 1000);
      recordQuotaExhausted('claude', 'Weekly limit reached');
      expect(readObserverHealth(healthFile)!.quotaCooldown!.servingProvider).toBeUndefined(); // both held
      clearQuotaCooldown('gemini');
      const mirrored = readObserverHealth(healthFile)!.quotaCooldown!;
      expect(mirrored.provider).toBe('claude');
      expect(mirrored.servingProvider).toBe('gemini');
      expect(renderObserverQuotaCooldownNotice(readObserverHealth(healthFile)!)).not.toMatch(/paused|restart/i);
    });

    it('never offers a provider as its own fallback', () => {
      pinGeminiPrimary('claude');
      expect(quotaFallbackTarget('gemini')).toBe('claude');
      expect(quotaFallbackTarget('claude')).toBeNull();
    });

    it('does not route an iceman session around openai-compatible when only the beam session scope is in quota cooldown', () => {
      const saved = {
        CLAUDE_MEM_PROVIDER: process.env.CLAUDE_MEM_PROVIDER,
        CLAUDE_MEM_OPENAI_COMPAT_BASE_URL: process.env.CLAUDE_MEM_OPENAI_COMPAT_BASE_URL,
        CLAUDE_MEM_OPENAI_COMPAT_API_KEY: process.env.CLAUDE_MEM_OPENAI_COMPAT_API_KEY,
        CLAUDE_MEM_OPENAI_COMPAT_MODEL: process.env.CLAUDE_MEM_OPENAI_COMPAT_MODEL,
        CLAUDE_MEM_OPENAI_COMPAT_MODEL_FROM_SESSION: process.env.CLAUDE_MEM_OPENAI_COMPAT_MODEL_FROM_SESSION,
        CLAUDE_MEM_QUOTA_FALLBACK_PROVIDER: process.env.CLAUDE_MEM_QUOTA_FALLBACK_PROVIDER,
      };
      try {
        process.env.CLAUDE_MEM_PROVIDER = 'openai-compatible';
        process.env.CLAUDE_MEM_OPENAI_COMPAT_BASE_URL = 'https://go.example/v1';
        process.env.CLAUDE_MEM_OPENAI_COMPAT_API_KEY = 'sk-test-1234';
        process.env.CLAUDE_MEM_OPENAI_COMPAT_MODEL = 'beam';
        process.env.CLAUDE_MEM_OPENAI_COMPAT_MODEL_FROM_SESSION = 'true';
        process.env.CLAUDE_MEM_QUOTA_FALLBACK_PROVIDER = 'claude';
        recordQuotaExhausted('openai-compatible', 'beam 429', 'rate_limit', Date.now(), undefined, undefined, undefined, { sessionModel: 'beam' });
        expect(selectProviderForGenerator('opencode', 'iceman').provider).toBe('openai-compatible');
      } finally {
        for (const [k, v] of Object.entries(saved)) {
          if (v === undefined) delete process.env[k];
          else process.env[k] = v;
        }
      }
    });
  });
});
