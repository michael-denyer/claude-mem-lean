// SPDX-License-Identifier: Apache-2.0

import { afterEach, beforeEach, describe, expect, it, spyOn } from 'bun:test';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { dirname, join } from 'path';
import { USER_SETTINGS_PATH } from '../../src/shared/paths.js';
import { keepPersistedProvider, promptProvider, validateNonInteractiveProvider, type InstallOptions } from '../../src/npx-cli/commands/install.js';
import { createInstallSummary, InstallAbortError } from '../../src/npx-cli/install/error-reporter.js';

// `npx claude-mem update` runs the install command with no options, and an
// agent shell has no TTY (nor does bun test). These tests drive the provider
// step that update runs, validateNonInteractiveProvider then promptProvider,
// against a real settings.json.
//
// Wave 3 gate R4-1: openai-compatible (#3942) was missing from the keep-list,
// so update defaulted it to claude, and the claude branch rewrote settings.json
// with the account, gateway and sync settings blanked.
// R4-8: a rotation pool with the single key left empty (#3941, documented)
// aborted the update.

const ENDPOINT_SETTINGS = {
  CLAUDE_MEM_OPENROUTER_BASE_URL: 'https://gateway.example/v1',
  CLAUDE_MEM_OPENROUTER_API_KEY: 'saved-endpoint-key',
  CLAUDE_MEM_OPENROUTER_MODEL: 'saved-model',
};

const ENV_KEYS = [
  'CLAUDE_MEM_ENV_FILE',
  'CLAUDE_MEM_GEMINI_API_KEY', 'CLAUDE_MEM_GEMINI_API_KEYS',
  'CLAUDE_MEM_OPENROUTER_API_KEY', 'CLAUDE_MEM_OPENROUTER_API_KEYS', 'CLAUDE_MEM_OPENROUTER_BASE_URL',
];

/** The provider step of `npx claude-mem update`. */
async function runUpdateProviderStep(): Promise<{ provider: string; options: InstallOptions }> {
  const options: InstallOptions = {};
  validateNonInteractiveProvider(options, createInstallSummary());
  const provider = await promptProvider(options, null, '0.0.0-test');
  return { provider, options };
}

/** The provider step of `install` run again in a terminal, with no --provider. */
async function runReinstallProviderStep(options: InstallOptions = {}): Promise<string> {
  keepPersistedProvider(options, true);
  return promptProvider(options);
}

function writeSettings(settings: Record<string, unknown>): string {
  mkdirSync(dirname(USER_SETTINGS_PATH), { recursive: true });
  const text = JSON.stringify(settings, null, 2);
  writeFileSync(USER_SETTINGS_PATH, text);
  return text;
}

describe('npx claude-mem update keeps the configured provider', () => {
  let priorSettings: string | undefined;
  let savedEnv: Record<string, string | undefined>;
  let envDir: string;

  beforeEach(() => {
    priorSettings = existsSync(USER_SETTINGS_PATH) ? readFileSync(USER_SETTINGS_PATH, 'utf-8') : undefined;
    savedEnv = {};
    for (const key of ENV_KEYS) {
      savedEnv[key] = process.env[key];
      delete process.env[key];
    }
    envDir = mkdtempSync(join(tmpdir(), 'claude-mem-update-env-'));
    process.env.CLAUDE_MEM_ENV_FILE = join(envDir, '.env');
  });

  afterEach(() => {
    if (priorSettings === undefined) rmSync(USER_SETTINGS_PATH, { force: true });
    else writeFileSync(USER_SETTINGS_PATH, priorSettings, 'utf-8');
    for (const key of ENV_KEYS) {
      if (savedEnv[key] === undefined) delete process.env[key];
      else process.env[key] = savedEnv[key];
    }
    rmSync(envDir, { recursive: true, force: true });
  });

  it('keeps openai-compatible and leaves the account, gateway and sync settings untouched', async () => {
    const before = writeSettings({
      ...ENDPOINT_SETTINGS,
      CLAUDE_MEM_PROVIDER: 'openai-compatible',
      CLAUDE_MEM_OPENAI_COMPAT_PRESET: 'nvidia-nim',
      CLAUDE_MEM_OPENAI_COMPAT_API_KEY: 'nvapi-test',
    });

    const { provider, options } = await runUpdateProviderStep();

    expect(provider).toBe('openai-compatible');
    expect(options.providerSource).toBe('persisted');
    expect(readFileSync(USER_SETTINGS_PATH, 'utf-8')).toBe(before);
    expect(existsSync(process.env.CLAUDE_MEM_ENV_FILE!)).toBe(false);
  });

  it('keeps openai-compatible without a key: a local server may take none', async () => {
    const before = writeSettings({
      CLAUDE_MEM_PROVIDER: 'openai-compatible',
      CLAUDE_MEM_OPENAI_COMPAT_PRESET: 'ollama',
    });

    const { provider } = await runUpdateProviderStep();

    expect(provider).toBe('openai-compatible');
    expect(readFileSync(USER_SETTINGS_PATH, 'utf-8')).toBe(before);
  });

  it('keeps a gateway account untouched', async () => {
    const before = writeSettings({ ...ENDPOINT_SETTINGS, CLAUDE_MEM_PROVIDER: 'openrouter' });

    const { provider } = await runUpdateProviderStep();

    expect(provider).toBe('openrouter');
    expect(readFileSync(USER_SETTINGS_PATH, 'utf-8')).toBe(before);
  });

  it('keeps codex, which signs in with its own login', async () => {
    writeSettings({ ...ENDPOINT_SETTINGS, CLAUDE_MEM_PROVIDER: 'codex' });
    expect((await runUpdateProviderStep()).provider).toBe('codex');
  });

  for (const [provider, poolKey] of [
    ['gemini', 'CLAUDE_MEM_GEMINI_API_KEYS'],
    ['openrouter', 'CLAUDE_MEM_OPENROUTER_API_KEYS'],
  ] as const) {
    it(`keeps ${provider} whose keys are all in the rotation pool`, async () => {
      const before = writeSettings({ ...ENDPOINT_SETTINGS, CLAUDE_MEM_OPENROUTER_BASE_URL: '', CLAUDE_MEM_OPENROUTER_API_KEY: '', CLAUDE_MEM_PROVIDER: provider, [poolKey]: 'key-one\nkey-two' });

      const { provider: kept } = await runUpdateProviderStep();

      expect(kept).toBe(provider);
      expect(readFileSync(USER_SETTINGS_PATH, 'utf-8')).toBe(before);
    });
  }

  it('counts a pool kept in ~/.claude-mem/.env, as the worker does', async () => {
    writeFileSync(process.env.CLAUDE_MEM_ENV_FILE!, 'GEMINI_API_KEYS=key-one,key-two\n');
    writeSettings({ CLAUDE_MEM_PROVIDER: 'gemini' });

    expect((await runUpdateProviderStep()).provider).toBe('gemini');
  });

  it('counts a single key exported in the environment', async () => {
    process.env.CLAUDE_MEM_GEMINI_API_KEY = 'AIza-exported';
    writeSettings({ CLAUDE_MEM_PROVIDER: 'gemini' });

    expect((await runUpdateProviderStep()).provider).toBe('gemini');
  });

  it('still refuses a personal provider with no key anywhere', async () => {
    const before = writeSettings({ CLAUDE_MEM_PROVIDER: 'gemini' });

    await expect(runUpdateProviderStep()).rejects.toBeInstanceOf(InstallAbortError);
    expect(readFileSync(USER_SETTINGS_PATH, 'utf-8')).toBe(before);
  });

  it('counts an exported key beside an exported base URL', async () => {
    writeSettings({ ...ENDPOINT_SETTINGS, CLAUDE_MEM_PROVIDER: 'openrouter', CLAUDE_MEM_OPENROUTER_API_KEY: '' });
    process.env.CLAUDE_MEM_OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1';
    process.env.CLAUDE_MEM_OPENROUTER_API_KEY = 'sk-or-v1-exported';

    expect((await runUpdateProviderStep()).provider).toBe('openrouter');
  });

  describe('and so does running install again in a terminal', () => {
    const SAVED_ENV = 'ANTHROPIC_API_KEY=sk-ant-saved\nANTHROPIC_BASE_URL=https://gateway.example\n';

    it('keeps a saved provider that is not claude, and the saved Anthropic key', async () => {
      const before = writeSettings({ ...ENDPOINT_SETTINGS, CLAUDE_MEM_PROVIDER: 'openrouter' });
      writeFileSync(process.env.CLAUDE_MEM_ENV_FILE!, SAVED_ENV);

      expect(await runReinstallProviderStep()).toBe('openrouter');
      expect(readFileSync(USER_SETTINGS_PATH, 'utf-8')).toBe(before);
      expect(readFileSync(process.env.CLAUDE_MEM_ENV_FILE!, 'utf-8')).toBe(SAVED_ENV);
    });

    it('keeps claude on an API key or a gateway instead of moving it to the plan', async () => {
      const before = writeSettings({ CLAUDE_MEM_PROVIDER: 'claude', CLAUDE_MEM_CLAUDE_AUTH_METHOD: 'gateway' });
      writeFileSync(process.env.CLAUDE_MEM_ENV_FILE!, SAVED_ENV);

      expect(await runReinstallProviderStep()).toBe('claude');
      expect(readFileSync(USER_SETTINGS_PATH, 'utf-8')).toBe(before);
      expect(readFileSync(process.env.CLAUDE_MEM_ENV_FILE!, 'utf-8')).toBe(SAVED_ENV);
    });

    it('still sets up the Anthropic plan on a machine with no saved provider', async () => {
      rmSync(USER_SETTINGS_PATH, { force: true });

      expect(await runReinstallProviderStep()).toBe('claude');
      expect(JSON.parse(readFileSync(USER_SETTINGS_PATH, 'utf-8'))).toMatchObject({
        CLAUDE_MEM_PROVIDER: 'claude', CLAUDE_MEM_CLAUDE_AUTH_METHOD: 'subscription',
      });
    });

    it('applies --model to the codex provider it keeps', async () => {
      writeSettings({ CLAUDE_MEM_PROVIDER: 'codex', CLAUDE_MEM_CODEX_MODEL: 'old-model' });

      expect(await runReinstallProviderStep({ model: 'new-model' })).toBe('codex');
      expect(JSON.parse(readFileSync(USER_SETTINGS_PATH, 'utf-8'))).toEqual({
        CLAUDE_MEM_PROVIDER: 'codex', CLAUDE_MEM_CODEX_MODEL: 'new-model',
      });
    });

    it('says so when --model cannot set the provider it keeps', async () => {
      const before = writeSettings({ ...ENDPOINT_SETTINGS, CLAUDE_MEM_PROVIDER: 'openrouter' });
      const warn = spyOn(console, 'warn').mockImplementation(() => {});

      try {
        expect(await runReinstallProviderStep({ model: 'new-model' })).toBe('openrouter');
        expect(warn.mock.calls.flat().join(' ')).toContain('--model');
      } finally {
        warn.mockRestore();
      }
      expect(readFileSync(USER_SETTINGS_PATH, 'utf-8')).toBe(before);
    });

    it('still switches when --provider asks for it', async () => {
      writeSettings({ ...ENDPOINT_SETTINGS, CLAUDE_MEM_PROVIDER: 'openrouter' });

      expect(await runReinstallProviderStep({ provider: 'claude', providerSource: 'flag' })).toBe('claude');
      expect(JSON.parse(readFileSync(USER_SETTINGS_PATH, 'utf-8')).CLAUDE_MEM_PROVIDER).toBe('claude');
    });
  });

  it('does not take a key saved for the hosted service as a personal OpenRouter key', async () => {
    const before = writeSettings({
      CLAUDE_MEM_PROVIDER: 'claude',
      CLAUDE_MEM_OPENROUTER_BASE_URL: 'https://cmem.ai/api/inference/v1',
      CLAUDE_MEM_OPENROUTER_API_KEY: 'hosted-key',
    });

    // Before anything is installed, and naming the address: saving a key again would not help.
    const check = () => validateNonInteractiveProvider({ provider: 'openrouter', providerSource: 'flag' }, createInstallSummary());
    expect(check).toThrow(InstallAbortError);
    expect(check).toThrow('hosted claude-mem service');
    expect(readFileSync(USER_SETTINGS_PATH, 'utf-8')).toBe(before);
  });
});
