import { describe, expect, it } from 'bun:test';
import {
  ANTIGRAVITY_HOOK_TIMEOUT_MS,
  GEMINI_HOOK_TIMEOUT_MS,
} from '../../src/shared/host-hook-limits.js';
import { buildAntigravityHooksConfig } from '../../src/services/integrations/AntigravityCliHooksInstaller.js';
import { buildGeminiHooks } from '../../src/services/integrations/GeminiHooksInstaller.js';

describe('SessionStart hook timeouts', () => {
  it('registers the Antigravity timeout in seconds', () => {
    // agy reads `timeout` in seconds (#4196); the SessionStart hook runs `context` (#4911).
    const agyHooks = buildAntigravityHooksConfig('/usr/local/bin/bun', '/opt/plugin/scripts/worker-service.cjs') as Record<string, any>;
    const contextHook = agyHooks['claude-mem'].SessionStart[0];
    expect(contextHook.command).toEndWith('hook antigravity-cli context');
    expect(contextHook.timeout).toBe(ANTIGRAVITY_HOOK_TIMEOUT_MS / 1000);
  });

  it('registers the Gemini CLI timeout in milliseconds', () => {
    // Gemini CLI reads `timeout` in milliseconds; its SessionStart hook runs `context`.
    const geminiHooks = buildGeminiHooks('/usr/local/bin/bun', '/opt/plugin/scripts/worker-service.cjs');
    const contextHook = geminiHooks.SessionStart[0].hooks![0];
    expect(contextHook.command).toEndWith('hook gemini context');
    for (const rules of Object.values(geminiHooks)) expect(rules[0].hooks![0].timeout).toBe(GEMINI_HOOK_TIMEOUT_MS);
  });
});
