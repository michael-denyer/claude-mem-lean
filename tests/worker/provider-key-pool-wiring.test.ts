import { describe, it, expect, beforeEach, afterEach } from 'bun:test';
import { resolveOpenRouterConfig, isOpenRouterAvailable } from '../../src/services/worker/OpenRouterProvider.js';
import { isGeminiAvailable } from '../../src/services/worker/GeminiProvider.js';

const ENV_KEYS = [
  'CLAUDE_MEM_PROVIDER',
  'CLAUDE_MEM_OPENROUTER_API_KEY',
  'CLAUDE_MEM_OPENROUTER_API_KEYS',
  'CLAUDE_MEM_OPENROUTER_BASE_URL',
  'CLAUDE_MEM_OPENROUTER_MODEL',
  'CLAUDE_MEM_GEMINI_API_KEY',
  'CLAUDE_MEM_GEMINI_API_KEYS',
  'OPENROUTER_BASE_URL',
] as const;

describe('key pool wiring', () => {
  let savedEnv: Record<string, string | undefined>;

  beforeEach(() => {
    savedEnv = {};
    for (const key of ENV_KEYS) {
      savedEnv[key] = process.env[key];
      delete process.env[key];
    }
    process.env.CLAUDE_MEM_OPENROUTER_API_KEYS = '';
    process.env.CLAUDE_MEM_GEMINI_API_KEYS = '';
  });

  afterEach(() => {
    for (const key of ENV_KEYS) {
      if (savedEnv[key] === undefined) delete process.env[key];
      else process.env[key] = savedEnv[key];
    }
  });

  describe('OpenRouter', () => {
    it('is a single-entry pool when only the legacy key is set', () => {
      process.env.CLAUDE_MEM_OPENROUTER_API_KEY = 'sk-or-one';
      process.env.CLAUDE_MEM_OPENROUTER_BASE_URL = '';

      const config = resolveOpenRouterConfig();
      expect(config.apiKey).toBe('sk-or-one');
      expect(config.apiKeys).toEqual(['sk-or-one']);
    });

    it('appends the list behind the legacy key', () => {
      process.env.CLAUDE_MEM_OPENROUTER_API_KEY = 'sk-or-one';
      process.env.CLAUDE_MEM_OPENROUTER_API_KEYS = 'sk-or-two\nsk-or-three';
      process.env.CLAUDE_MEM_OPENROUTER_BASE_URL = '';

      expect(resolveOpenRouterConfig().apiKeys).toEqual(['sk-or-one', 'sk-or-two', 'sk-or-three']);
      expect(resolveOpenRouterConfig().apiKeys).toHaveLength(3);
    });

    it('stays available when keys come only from the list', () => {
      process.env.CLAUDE_MEM_OPENROUTER_API_KEY = '';
      process.env.CLAUDE_MEM_OPENROUTER_API_KEYS = 'sk-or-listed';
      process.env.CLAUDE_MEM_OPENROUTER_BASE_URL = '';

      expect(resolveOpenRouterConfig().apiKey).toBe('sk-or-listed');
      expect(isOpenRouterAvailable()).toBe(true);
    });

    it('pools normally against a user-owned custom base URL', () => {
      process.env.CLAUDE_MEM_OPENROUTER_API_KEY = 'sk-own-1';
      process.env.CLAUDE_MEM_OPENROUTER_API_KEYS = 'sk-own-2';
      process.env.CLAUDE_MEM_OPENROUTER_BASE_URL = 'https://api.deepseek.com/v1';

      expect(resolveOpenRouterConfig().apiKeys).toEqual(['sk-own-1', 'sk-own-2']);
    });

    it('does not report availability with no keys anywhere', () => {
      process.env.CLAUDE_MEM_OPENROUTER_API_KEY = '';
      process.env.CLAUDE_MEM_OPENROUTER_API_KEYS = '';
      process.env.CLAUDE_MEM_OPENROUTER_BASE_URL = '';

      expect(isOpenRouterAvailable()).toBe(false);
      expect(resolveOpenRouterConfig().apiKeys).toHaveLength(0);
    });
  });

  describe('Gemini', () => {
    it.each([
      ['AIza-one', '', true],
      ['', 'AIza-a,AIza-b', true],
      ['', '', false],
    ])('availability with key %p and list %p is %p', (key, list, expected) => {
      process.env.CLAUDE_MEM_GEMINI_API_KEY = key;
      process.env.CLAUDE_MEM_GEMINI_API_KEYS = list;
      expect(isGeminiAvailable()).toBe(expected);
    });
  });
});
