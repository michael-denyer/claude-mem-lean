// SPDX-License-Identifier: Apache-2.0

import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { mkdirSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import {
  isOpenRouterAvailable,
  resolveOpenRouterConfig,
} from '../../src/services/worker/OpenRouterProvider.js';
import { DEFAULT_OPENROUTER_API_URL } from '../../src/shared/openrouter-base-url.js';

const PERSISTED_BASE = 'https://persisted.example/v1';
const ENV_KEYS = [
  'CLAUDE_MEM_OPENROUTER_API_KEY',
  'CLAUDE_MEM_OPENROUTER_BASE_URL',
  'CLAUDE_MEM_OPENROUTER_MODEL',
  'OPENROUTER_BASE_URL',
  'CLAUDE_MEM_ENV_FILE',
] as const;

describe('OpenRouter credential tuple source coherence', () => {
  let tempDir: string;
  let settingsPath: string;
  let savedEnv: Record<string, string | undefined>;

  beforeEach(() => {
    tempDir = join(tmpdir(), `openrouter-config-test-${Date.now()}-${Math.random().toString(36).slice(2)}`);
    mkdirSync(tempDir, { recursive: true });
    settingsPath = join(tempDir, 'settings.json');
    savedEnv = {};
    for (const key of ENV_KEYS) {
      savedEnv[key] = process.env[key];
      delete process.env[key];
    }
    process.env.CLAUDE_MEM_ENV_FILE = join(tempDir, '.env');
  });

  afterEach(() => {
    for (const key of ENV_KEYS) {
      if (savedEnv[key] === undefined) delete process.env[key];
      else process.env[key] = savedEnv[key];
    }
    rmSync(tempDir, { recursive: true, force: true });
  });

  function writeSettings(overrides: Record<string, unknown> = {}): void {
    writeFileSync(settingsPath, JSON.stringify({
      CLAUDE_MEM_PROVIDER: 'openrouter',
      CLAUDE_MEM_OPENROUTER_API_KEY: 'persisted-key',
      CLAUDE_MEM_OPENROUTER_BASE_URL: PERSISTED_BASE,
      CLAUDE_MEM_OPENROUTER_MODEL: 'persisted-model',
      ...overrides,
    }));
  }

  it('lets an environment key replace the saved one and keeps the saved endpoint', () => {
    writeSettings();
    process.env.CLAUDE_MEM_OPENROUTER_API_KEY = 'env-key';

    expect(resolveOpenRouterConfig(settingsPath)).toMatchObject({
      apiKey: 'env-key',
      apiUrl: `${PERSISTED_BASE}/chat/completions`,
      model: 'persisted-model',
    });
    expect(isOpenRouterAvailable(settingsPath)).toBe(true);
  });

  it('is unavailable with no key anywhere', () => {
    writeSettings({ CLAUDE_MEM_OPENROUTER_API_KEY: '' });

    expect(resolveOpenRouterConfig(settingsPath).apiKey).toBe('');
    expect(isOpenRouterAvailable(settingsPath)).toBe(false);
  });

  it('accepts an explicit replacement tuple, including a custom model', () => {
    writeSettings();
    process.env.CLAUDE_MEM_OPENROUTER_API_KEY = 'custom-key';
    process.env.CLAUDE_MEM_OPENROUTER_BASE_URL = 'https://gateway.example/v1';
    process.env.CLAUDE_MEM_OPENROUTER_MODEL = 'custom-model';

    expect(resolveOpenRouterConfig(settingsPath)).toMatchObject({
      apiKey: 'custom-key',
      apiUrl: 'https://gateway.example/v1/chat/completions',
      model: 'custom-model',
    });
  });

  it('resolves DEFAULT_OPENROUTER_API_URL when the saved endpoint is cleared with a blank CLAUDE_MEM_OPENROUTER_BASE_URL despite ambient OPENROUTER_BASE_URL', () => {
    writeSettings();
    process.env.CLAUDE_MEM_OPENROUTER_BASE_URL = '';
    process.env.OPENROUTER_BASE_URL = 'https://ambient.example/v1';

    expect(resolveOpenRouterConfig(settingsPath).apiUrl).toBe(DEFAULT_OPENROUTER_API_URL);
  });
});
