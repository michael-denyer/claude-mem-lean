import { describe, expect, it } from 'bun:test';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { INSTALL_RUN_BY_AUTO_UPDATE_ENV } from '../../src/shared/auto-update-install-run';
import {
  buildTrialReadySettings,
  lastOAuthStartErrorMessage,
  lastOAuthStartFailure,
  parseInstallerOAuthStartBody,
  parseTrialReadyBody,
  startInstallerOAuthPairing,
} from '../../src/npx-cli/commands/install';
import {
  buildProviderLabels,
  CMEM_PRO_BASE_URL,
  CMEM_PRO_MODEL,
  PROVIDER_PROMPT_MESSAGE,
} from '../../src/npx-cli/cmem-pro-costs';

const repoRoot = process.cwd();
const decoder = new TextDecoder();
const pairingId = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
const loginClaim = `/api/pro/trial/claim?pairing=${pairingId}&login_only=1`;
const authorizationUrl = `https://cmem.ai/login?next=${encodeURIComponent(loginClaim)}`;
const checkoutUrl = `https://cmem.ai/api/pro/trial/claim?pairing=${pairingId}&trial=7`;

function runCompletedPairingChild(body: Record<string, unknown>): {
  output: string;
  settings: Record<string, string>;
  settingsMode: number;
} {
  const dataDir = mkdtempSync(join(tmpdir(), 'claude-mem-installer-contract-'));
  try {
    const script = `
      globalThis.fetch = async () => new Response(${JSON.stringify(JSON.stringify(body))}, {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
      const { completeInstallerOAuthLogin } = await import('./src/npx-cli/commands/install.ts');
      const pairing = {
        pairingId: 'PAIRING_ID_MUST_NOT_LEAK',
        secret: 'PAIRING_SECRET_MUST_NOT_LEAK',
        pollIntervalMs: 1,
        userCode: 'ABCD-2345',
        authorizationUrl: 'https://cmem.ai/login',
        checkoutUrl: 'https://cmem.ai/api/pro/trial/claim?pairing=test&trial=7',
      };
      const result = await completeInstallerOAuthLogin(pairing, 'test-version');
      console.log('__PAIRING_RESULT__=' + JSON.stringify({ plan: pairing.delivered?.plan, ready: result }));
    `;
    const result = Bun.spawnSync([process.execPath, '--eval', script], {
      cwd: repoRoot,
      env: {
        ...process.env,
        CLAUDE_MEM_DATA_DIR: dataDir,
        CLAUDE_MEM_TELEMETRY: '0',
      },
      stdout: 'pipe',
      stderr: 'pipe',
    });
    const output = decoder.decode(result.stdout) + decoder.decode(result.stderr);
    expect(result.exitCode, output).toBe(0);
    return {
      output,
      settings: JSON.parse(readFileSync(join(dataDir, 'settings.json'), 'utf-8')),
      settingsMode: statSync(join(dataDir, 'settings.json')).mode & 0o777,
    };
  } finally {
    rmSync(dataDir, { recursive: true, force: true });
  }
}

const validStartBody = {
  pairing_id: pairingId,
  secret: 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
  user_code: 'ABCD-2345',
  authorization_url: authorizationUrl,
  checkout_url: checkoutUrl,
  poll_interval: 3,
};

describe('installer OAuth start failure classification', () => {
  const realFetch = globalThis.fetch;
  const withFetch = async (impl: (init?: RequestInit) => Promise<Response>, opts: { timeoutMs?: number } = {}) => {
    globalThis.fetch = ((_url: unknown, init?: RequestInit) => impl(init)) as typeof fetch;
    try {
      return await startInstallerOAuthPairing({ timeoutMs: opts.timeoutMs });
    } finally {
      globalThis.fetch = realFetch;
    }
  };

  it('labels a non-2xx response http_error', async () => {
    expect(await withFetch(async () => new Response('', { status: 503 }))).toBeNull();
    expect(lastOAuthStartFailure()).toBe('http_error');
  });

  it('falls back to the HTTP status when a non-2xx body carries no message (#5493)', async () => {
    expect(await withFetch(async () => new Response('Too Many Requests', { status: 429 }))).toBeNull();
    expect(lastOAuthStartFailure()).toBe('http_error');
    // #5493 — a refusal used to surface as "run again when cmem.ai is
    // reachable", sending the user hunting for a network problem.
    expect(lastOAuthStartErrorMessage()).toBe('cmem.ai answered HTTP 429');
  });

  it('retains the server error message for the caller to show', async () => {
    expect(await withFetch(async () => Response.json({
      error: 'sign_in_refused', message: 'This sign-in was not accepted.',
    }, { status: 401 }))).toBeNull();
    expect(lastOAuthStartFailure()).toBe('http_error');
    expect(lastOAuthStartErrorMessage()).toBe('This sign-in was not accepted.');
  });

  it('labels a 2xx with malformed JSON bad_body, not network', async () => {
    expect(await withFetch(async () => new Response('<html>not json</html>', {
      status: 200,
      headers: { 'content-type': 'text/html' },
    }))).toBeNull();
    expect(lastOAuthStartFailure()).toBe('bad_body');
  });

  it('labels a 2xx whose JSON fails the pairing contract bad_body', async () => {
    expect(await withFetch(async () => Response.json({ pairing_id: 'nope' }))).toBeNull();
    expect(lastOAuthStartFailure()).toBe('bad_body');
  });

  it('labels a thrown fetch network and an abort timeout', async () => {
    expect(await withFetch(async () => { throw new TypeError('fetch failed'); })).toBeNull();
    expect(lastOAuthStartFailure()).toBe('network');

    expect(await withFetch((init) => new Promise((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => {
        const err = new Error('aborted');
        err.name = 'AbortError';
        reject(err);
      });
    }), { timeoutMs: 20 })).toBeNull();
    expect(lastOAuthStartFailure()).toBe('timeout');
  });

  it('labels an abort that fires while the 2xx body is still streaming timeout, not bad_body', async () => {
    expect(await withFetch((init) => {
      const stream = new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(new TextEncoder().encode('{"pairing_id":'));
          init?.signal?.addEventListener('abort', () => {
            const err = new Error('aborted');
            err.name = 'AbortError';
            controller.error(err);
          });
        },
      });
      return Promise.resolve(new Response(stream, { status: 200, headers: { 'content-type': 'application/json' } }));
    }, { timeoutMs: 20 })).toBeNull();
    expect(lastOAuthStartFailure()).toBe('timeout');
  });

  it('clears the failure and sends the installer source on success', async () => {
    const seen: string[] = [];
    const pairing = await withFetch(async (init) => {
      seen.push(String(init?.body));
      return Response.json(validStartBody);
    });
    expect(pairing?.pairingId).toBe(pairingId);
    expect(lastOAuthStartFailure()).toBeNull();
    expect(lastOAuthStartErrorMessage()).toBeNull();
    expect(seen[0]).toContain('"source":"npx-installer"');
  });});

describe('installer OAuth start with a setup episode (#5493)', () => {
  const flow = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  // The exact shape cmem.ai's buildInstallerOAuthUrls returns when the start
  // request carried setup_flow_id: the episode is copied into both claim URLs.
  function echoedStartBody(echoedFlow: string, extra: Record<string, string> = {}) {
    const login = `/api/pro/trial/claim?${new URLSearchParams({ pairing: pairingId, setup_flow_id: echoedFlow, login_only: '1', ...extra })}`;
    const checkout = `https://cmem.ai/api/pro/trial/claim?${new URLSearchParams({ pairing: pairingId, setup_flow_id: echoedFlow, trial: '30', ...extra })}`;
    return { ...validStartBody, authorization_url: `https://cmem.ai/login?next=${encodeURIComponent(login)}`, checkout_url: checkout };
  }

  it('accepts the episode it sent echoed in both claim URLs and keeps it in the links', () => {
    const body = echoedStartBody(flow);
    const parsed = parseInstallerOAuthStartBody(body, flow);
    expect(parsed).not.toBeNull();
    expect(parsed?.authorizationUrl).toBe(body.authorization_url);
    expect(parsed?.checkoutUrl).toBe(body.checkout_url);
  });

  it('rejects an episode it did not send, a different episode, or any other extra parameter', () => {
    expect(parseInstallerOAuthStartBody(echoedStartBody(flow))).toBeNull();
    expect(parseInstallerOAuthStartBody(echoedStartBody(flow), 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb')).toBeNull();
    expect(parseInstallerOAuthStartBody(echoedStartBody(flow, { redirect: 'https://evil.example' }), flow)).toBeNull();
  });

  it('still accepts a server that leaves the episode out', () => {
    expect(parseInstallerOAuthStartBody(validStartBody, flow)).not.toBeNull();
  });

  it('completes a start that sent an episode instead of failing bad_body', async () => {
    const previousFetch = globalThis.fetch;
    const previousDnt = process.env.DO_NOT_TRACK;
    const previousTelemetry = process.env.CLAUDE_MEM_TELEMETRY;
    let sent: Record<string, unknown> = {};
    globalThis.fetch = (async (_url: unknown, init?: RequestInit) => {
      sent = JSON.parse(String(init?.body));
      return new Response(JSON.stringify(echoedStartBody(String(sent.setup_flow_id))), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    }) as typeof fetch;
    try {
      delete process.env.DO_NOT_TRACK;
      process.env.CLAUDE_MEM_TELEMETRY = 'on';
      const pairing = await startInstallerOAuthPairing({ setupFlowId: flow });
      expect(sent.setup_flow_id).toBe(flow);
      expect(lastOAuthStartFailure()).toBeNull();
      expect(pairing?.pairingId).toBe(pairingId);
    } finally {
      globalThis.fetch = previousFetch;
      if (previousDnt === undefined) delete process.env.DO_NOT_TRACK; else process.env.DO_NOT_TRACK = previousDnt;
      if (previousTelemetry === undefined) delete process.env.CLAUDE_MEM_TELEMETRY; else process.env.CLAUDE_MEM_TELEMETRY = previousTelemetry;
    }
  });
});

/** Project-local scratch (gitignored) for the auto-update cases below, never the system temp folder. */
const scratchRoot = join(repoRoot, '.scratch', 'test-runs');

describe('installer trial-ready contract', () => {
  it('parses an OAuth-only pairing without accepting an email or identity', () => {
    expect(parseInstallerOAuthStartBody({
      ...validStartBody,
      email: 'must-not-be-read@example.com',
    })).toEqual({
      pairingId,
      secret: 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
      userCode: 'ABCD-2345',
      authorizationUrl,
      checkoutUrl,
      pollIntervalMs: 3000,
    });
  });

  it('derives an absolute poll deadline from expires_in, clamped to 30 minutes', () => {
    const before = Date.now();
    const parsed = parseInstallerOAuthStartBody({ ...validStartBody, expires_in: 1800 });
    const after = Date.now();
    expect(parsed).toEqual(expect.objectContaining({ pairingId, expiresAt: expect.any(Number) }));
    expect(parsed!.expiresAt!).toBeGreaterThanOrEqual(before + 1800_000 - 2000);
    expect(parsed!.expiresAt!).toBeLessThanOrEqual(after + 1800_000);

    const clamped = parseInstallerOAuthStartBody({ ...validStartBody, expires_in: 7200 });
    expect(clamped!.expiresAt!).toBeLessThanOrEqual(Date.now() + 30 * 60 * 1000);
    expect(clamped!.expiresAt!).toBeGreaterThanOrEqual(before + 30 * 60 * 1000 - 2000);

    expect(parseInstallerOAuthStartBody(validStartBody)).not.toHaveProperty('expiresAt');
    expect(parseInstallerOAuthStartBody({ ...validStartBody, expires_in: 'soon' })).not.toHaveProperty('expiresAt');
    expect(parseInstallerOAuthStartBody({ ...validStartBody, expires_in: -5 })).not.toHaveProperty('expiresAt');
  });

  it('sends install_completed for a person\'s install, and none for an installer run the auto-updater started', () => {
    const runCaptureInstallCompleted = (extraEnv: Record<string, string>): string => {
      mkdirSync(scratchRoot, { recursive: true });
      const dataDir = mkdtempSync(join(scratchRoot, 'claude-mem-installer-completed-'));
      try {
        const script = `
          globalThis.fetch = async () => { console.log('__FETCH_CALLED__'); return new Response('{}', { status: 200 }); };
          const { captureInstallCompleted } = await import('./src/npx-cli/commands/install.ts');
          await captureInstallCompleted({ ide: 'claude-code', is_update: true, outcome: 'ok' });
          console.log('__CAPTURE_DONE__');
        `;
        const env: Record<string, string | undefined> = {
          ...process.env,
          CLAUDE_MEM_DATA_DIR: dataDir,
          // Consent on, and debug mode prints the event instead of sending it (cli-telemetry.ts).
          CLAUDE_MEM_TELEMETRY: '1',
          CLAUDE_MEM_TELEMETRY_DEBUG: '1',
          ...extraEnv,
        };
        delete env.DO_NOT_TRACK;
        const result = Bun.spawnSync([process.execPath, '--eval', script], { cwd: repoRoot, env, stdin: 'ignore', stdout: 'pipe', stderr: 'pipe' });
        const output = decoder.decode(result.stdout) + decoder.decode(result.stderr);
        expect(result.exitCode, output).toBe(0);
        expect(output).toContain('__CAPTURE_DONE__');
        expect(output).not.toContain('__FETCH_CALLED__');
        return output;
      } finally {
        rmSync(dataDir, { recursive: true, force: true });
      }
    };

    expect(runCaptureInstallCompleted({})).toContain('[telemetry] {"event":"install_completed"');
    expect(runCaptureInstallCompleted({ [INSTALL_RUN_BY_AUTO_UPDATE_ENV]: '1' })).not.toContain('"event":"install_completed"');
  });

  it('sends install_failed for a person\'s aborted install, and none for an installer run the auto-updater started', () => {
    const runCaptureInstallFailed = (extraEnv: Record<string, string>): string => {
      mkdirSync(scratchRoot, { recursive: true });
      const dataDir = mkdtempSync(join(scratchRoot, 'claude-mem-installer-failed-'));
      try {
        const script = `
          globalThis.fetch = async () => { console.log('__FETCH_CALLED__'); return new Response('{}', { status: 200 }); };
          const { captureInstallFailed } = await import('./src/npx-cli/commands/install.ts');
          await captureInstallFailed({ error_category: 'marketplace-dir-not-writable', interactive: false });
          console.log('__CAPTURE_DONE__');
        `;
        const env: Record<string, string | undefined> = {
          ...process.env,
          CLAUDE_MEM_DATA_DIR: dataDir,
          // Consent on, and debug mode prints the event instead of sending it (cli-telemetry.ts).
          CLAUDE_MEM_TELEMETRY: '1',
          CLAUDE_MEM_TELEMETRY_DEBUG: '1',
          ...extraEnv,
        };
        delete env.DO_NOT_TRACK;
        const result = Bun.spawnSync([process.execPath, '--eval', script], { cwd: repoRoot, env, stdin: 'ignore', stdout: 'pipe', stderr: 'pipe' });
        const output = decoder.decode(result.stdout) + decoder.decode(result.stderr);
        expect(result.exitCode, output).toBe(0);
        expect(output).toContain('__CAPTURE_DONE__');
        expect(output).not.toContain('__FETCH_CALLED__');
        return output;
      } finally {
        rmSync(dataDir, { recursive: true, force: true });
      }
    };

    expect(runCaptureInstallFailed({})).toContain('[telemetry] {"event":"install_failed"');
    // Any other value is a person's own install, which still reports its failure.
    expect(runCaptureInstallFailed({ [INSTALL_RUN_BY_AUTO_UPDATE_ENV]: '0' })).toContain('[telemetry] {"event":"install_failed"');
    expect(runCaptureInstallFailed({ [INSTALL_RUN_BY_AUTO_UPDATE_ENV]: '1' })).not.toContain('"event":"install_failed"');
  });

  it('rejects OAuth starts without both browser destinations', () => {
    expect(parseInstallerOAuthStartBody({
      pairing_id: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
      secret: 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
      user_code: 'ABCD-2345',
      authorization_url: 'https://cmem.ai/login',
    })).toBeNull();
  });

  it('rejects browser destinations outside the configured CMEM origin', () => {
    expect(parseInstallerOAuthStartBody({
      pairing_id: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
      secret: 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
      user_code: 'ABCD-2345',
      authorization_url: 'https://attacker.example/login',
      checkout_url: checkoutUrl,
    })).toBeNull();
  });

  it('rejects pairings whose login, offer, or device code does not match the response', () => {
    const valid = {
      pairing_id: pairingId,
      secret: 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
      user_code: 'ABCD-2345',
      authorization_url: authorizationUrl,
      checkout_url: checkoutUrl,
    };

    expect(parseInstallerOAuthStartBody({
      ...valid,
      authorization_url: `https://cmem.ai/login?next=${encodeURIComponent(`/api/pro/trial/claim?pairing=${pairingId}&trial=7`)}`,
    })).toBeNull();
    expect(parseInstallerOAuthStartBody({
      ...valid,
      checkout_url: `https://cmem.ai/api/pro/trial/claim?pairing=${'c'.repeat(32)}&trial=7`,
    })).toBeNull();
    expect(parseInstallerOAuthStartBody({ ...valid, checkout_url: `${checkoutUrl}&extra=1` })).toBeNull();
    expect(parseInstallerOAuthStartBody({ ...valid, user_code: 'INVALID1' })).toBeNull();
  });

  it('uses the exact two-option provider copy', () => {
    expect(buildProviderLabels()).toEqual({
      cmem: 'CMEM Pro (Tokens for Observations)',
      cmemHint: '',
      claude: 'Use your Anthropic Max Plan (uses tokens for observations)',
      claudeHint: '',
    });
    expect(PROVIDER_PROMPT_MESSAGE).toBe('Select Provider:\n================');
  });

  it('keeps each provider description in the label so both rows always render it', () => {
    // clack's multiselect renders `hint` only for the focused/selected row, so a
    // description placed there would appear one row at a time. Both rows must
    // carry their own description at all times.
    const labels = buildProviderLabels();
    expect(labels.cmemHint).toBe('');
    expect(labels.claudeHint).toBe('');
    expect(labels.cmem).not.toMatch(/trial/i);
    expect(labels.claude).toContain('Anthropic Max Plan');
  });

  it('does not ask for the billing acknowledgement in the terminal', () => {
    // It is a term of the charge and belongs on the checkout page, beside the
    // price and the card field — not asked twice, once before the user can see
    // what they are agreeing to.
    const source = readFileSync(join(repoRoot, 'src/npx-cli/commands/install.ts'), 'utf-8');
    expect(source).not.toContain('Confirm CMEM Pro Free Trial');
    expect(source).not.toContain('CMEM_TRIAL_ACKNOWLEDGEMENT');
  });

  it('sends the optional email to the signup endpoint', () => {
    const source = readFileSync(join(repoRoot, 'src/npx-cli/commands/install.ts'), 'utf-8');
    expect(source).toContain("const DEFAULT_SIGNUP_ENDPOINT = 'https://cmem.ai/api/waitlist';");
  });

  it('keeps every privacy statement true now that setup can ask for an email', () => {
    // The opt-in sends an email to cmem.ai, so no copy may still say the CLI
    // contacts cmem.ai only for the sign-in link or never asks for an email.
    const installer = readFileSync(join(repoRoot, 'src/npx-cli/commands/install.ts'), 'utf-8');
    const privacyLine = installer.split('\n').find(line => line.includes('on this machine. cmem.ai'));
    expect(privacyLine).toBeDefined();
    expect(privacyLine).toContain('your email and optional note');
    expect(privacyLine).toContain('numbers-only usage summary');
    const copies = [
      'src/npx-cli/commands/install.ts',
      'docs/public/installation.mdx',
      'docs/public/cmem-pro-headless.mdx',
      'docs/public/cursor/index.mdx',
      'docs/public/hooks-architecture.mdx',
      'src/services/worker/onboarding-explainer.md',
      'plugin/skills/how-it-works/SKILL.md',
    ];
    for (const path of copies) {
      const text = readFileSync(join(repoRoot, path), 'utf-8');
      expect({ path, stale: /contacted? cmem\.ai once|cmem\.ai is contacted once|does \*\*not\*\* ask for an email|no email in the CLI|No email address or identity is accepted/.test(text) })
        .toEqual({ path, stale: false });
    }
  });

  it('stops any respawned worker after provider settings are persisted', () => {
    const source = readFileSync(join(repoRoot, 'src/npx-cli/commands/install.ts'), 'utf-8');
    const providerIndex = source.indexOf('await promptProvider(options, oauthPairing, version, signInForCmem)');
    const cutoverIndex = source.indexOf("'provider-cutover'", providerIndex);
    const workerStartIndex = source.indexOf('workerStartResult = await ensureWorkerStarted', cutoverIndex);
    expect(providerIndex).toBeGreaterThan(-1);
    expect(cutoverIndex).toBeGreaterThan(providerIndex);
    expect(workerStartIndex).toBeGreaterThan(cutoverIndex);
  });

  it('normalizes the current poll response without changing delivered credentials', () => {
    const ready = parseTrialReadyBody({
      status: 'ready',
      user_id: 'user_123',
      setup_token: 'setup_secret',
      hub_url: 'https://sync.cmem.ai',
      memory_key: 'cm_pro_memory_secret',
      memory_base_url: 'https://cmem.ai/api/inference/v1',
      memory_model: 'cmem-observer-v2',
      plan: 'pro',
      trial: { ends_at: '2026-09-02T12:00:00.000Z' },
    });

    expect(ready).toEqual({
      userId: 'user_123',
      setupToken: 'setup_secret',
      memoryKey: 'cm_pro_memory_secret',
      memoryBaseUrl: 'https://cmem.ai/api/inference/v1',
      memoryModel: 'cmem-observer-v2',
      plan: 'pro',
      trialEndsAt: '2026-09-02T12:00:00.000Z',
    });
  });

  it('supports the legacy response by using the setup token and gateway defaults', () => {
    expect(parseTrialReadyBody({
      status: 'ready',
      user_id: 'legacy_user',
      setup_token: 'legacy_one_shot_token',
      hub_url: 'https://legacy-sync.cmem.ai',
    })).toEqual({
      userId: 'legacy_user',
      setupToken: 'legacy_one_shot_token',
      memoryKey: 'legacy_one_shot_token',
      memoryBaseUrl: CMEM_PRO_BASE_URL,
      memoryModel: CMEM_PRO_MODEL,
      plan: 'trial',
      trialEndsAt: null,
    });
  });

  it('rejects malformed and non-ready poll responses', () => {
    expect(parseTrialReadyBody(null)).toBeNull();
    expect(parseTrialReadyBody({ status: 'pending' })).toBeNull();
    expect(parseTrialReadyBody({
      status: 'ready',
      user_id: 'user_123',
    })).toBeNull();
    expect(parseTrialReadyBody({
      status: 'ready',
      user_id: 123,
      setup_token: 'setup_secret',
      hub_url: 'https://sync.cmem.ai',
    })).toBeNull();
    expect(parseTrialReadyBody({
      status: 'ready',
      user_id: 'user_123',
      setup_token: '   ',
      hub_url: 'https://sync.cmem.ai',
    })).toBeNull();
  });

  it('falls back safely for optional fields from a partially upgraded server', () => {
    expect(parseTrialReadyBody({
      status: 'ready',
      user_id: 'user_123',
      setup_token: 'setup_secret',
      hub_url: 'https://sync.cmem.ai',
      memory_key: '',
      memory_base_url: '',
      memory_model: '',
      plan: 'future-plan',
      trial: { ends_at: 123 },
    })).toEqual({
      userId: 'user_123',
      setupToken: 'setup_secret',
      memoryKey: 'setup_secret',
      memoryBaseUrl: CMEM_PRO_BASE_URL,
      memoryModel: CMEM_PRO_MODEL,
      plan: 'trial',
      trialEndsAt: null,
    });
  });

  it('stages one-shot credentials atomically without choosing a provider', () => {
    const settings = buildTrialReadySettings({
      userId: 'user_123',
      setupToken: 'setup_secret',
      memoryKey: 'cm_pro_memory_secret',
      memoryBaseUrl: 'https://cmem.ai/api/inference/v1',
      memoryModel: 'cmem-observer',
      plan: 'none',
      trialEndsAt: null,
    });

    expect(settings).toEqual({
      CLAUDE_MEM_PRO_TRIAL_STATE: 'active',
      CLAUDE_MEM_PRO_TRIAL_ENDS_AT: '',
      CLAUDE_MEM_PRO_PLAN: 'none',
      CLAUDE_MEM_PRO_MEMORY_KEY: 'cm_pro_memory_secret',
      CLAUDE_MEM_PRO_MEMORY_BASE_URL: 'https://cmem.ai/api/inference/v1',
      CLAUDE_MEM_PRO_MEMORY_MODEL: 'cmem-observer',
      CLAUDE_MEM_PRO_FALLBACK_AT: '',
    });
    expect(settings).not.toHaveProperty('CLAUDE_MEM_PROVIDER');
    expect(settings).not.toHaveProperty('CLAUDE_MEM_OPENROUTER_API_KEY');
    expect(Object.values(settings).filter((value) => value === 'cm_pro_memory_secret')).toHaveLength(1);
  });

  it('persists the current ready response without printing delivered secrets', () => {
    const { output, settings, settingsMode } = runCompletedPairingChild({
      status: 'ready',
      user_id: 'user_123',
      setup_token: 'SETUP_TOKEN_MUST_NOT_LEAK',
      hub_url: 'https://sync.cmem.ai',
      memory_key: 'MEMORY_KEY_MUST_NOT_LEAK',
      memory_base_url: 'https://cmem.ai/api/inference/v1',
      memory_model: 'cmem-observer',
      plan: 'none',
    });

    expect(output).toContain('__PAIRING_RESULT__={"plan":"none","ready":true}');
    expect(output).not.toContain('PAIRING_ID_MUST_NOT_LEAK');
    expect(output).not.toContain('PAIRING_SECRET_MUST_NOT_LEAK');
    expect(output).not.toContain('SETUP_TOKEN_MUST_NOT_LEAK');
    expect(output).not.toContain('MEMORY_KEY_MUST_NOT_LEAK');
    expect(settings.CLAUDE_MEM_PRO_MEMORY_KEY).toBe('MEMORY_KEY_MUST_NOT_LEAK');
    expect(settings).not.toHaveProperty('CLAUDE_MEM_PROVIDER');
    expect(settings).not.toHaveProperty('CLAUDE_MEM_OPENROUTER_API_KEY');
    expect(settingsMode).toBe(0o600);
  });

  it('persists the legacy ready response with its setup token as the memory credential', () => {
    const { output, settings } = runCompletedPairingChild({
      status: 'ready',
      user_id: 'legacy_user',
      setup_token: 'LEGACY_TOKEN_MUST_NOT_LEAK',
      hub_url: 'https://legacy-sync.cmem.ai',
    });

    expect(output).toContain('__PAIRING_RESULT__={"plan":"trial","ready":true}');
    expect(output).not.toContain('LEGACY_TOKEN_MUST_NOT_LEAK');
    expect(settings.CLAUDE_MEM_PRO_MEMORY_KEY).toBe('LEGACY_TOKEN_MUST_NOT_LEAK');
    expect(settings.CLAUDE_MEM_PRO_MEMORY_BASE_URL).toBe(CMEM_PRO_BASE_URL);
    expect(settings.CLAUDE_MEM_PRO_MEMORY_MODEL).toBe(CMEM_PRO_MODEL);
  });

  it('treats Ctrl+C during required OAuth polling as an incomplete login', () => {
    const script = `
      globalThis.fetch = async () => new Response(JSON.stringify({ stage: 'awaiting_login' }), {
        status: 202,
        headers: { 'content-type': 'application/json' },
      });
      const { completeInstallerOAuthLogin } = await import('./src/npx-cli/commands/install.ts');
      setTimeout(() => process.emit('SIGINT'), 20);
      const result = await completeInstallerOAuthLogin({
        pairingId: 'PAIRING_ID_MUST_NOT_LEAK',
        secret: 'PAIRING_SECRET_MUST_NOT_LEAK',
        pollIntervalMs: 1000,
        userCode: 'ABCD-2345',
        authorizationUrl: 'https://cmem.ai/login',
        checkoutUrl: 'https://cmem.ai/api/pro/trial/claim?pairing=test&trial=7',
      }, 'test-version');
      console.log('__CANCEL_RESULT__=' + String(result));
    `;
    const result = Bun.spawnSync([process.execPath, '--eval', script], {
      cwd: repoRoot,
      env: { ...process.env, CLAUDE_MEM_TELEMETRY: '0' },
      stdout: 'pipe',
      stderr: 'pipe',
    });
    const output = decoder.decode(result.stdout) + decoder.decode(result.stderr);

    expect(result.exitCode, output).toBe(0);
    expect(output).toContain('__CANCEL_RESULT__=false');
    expect(output).not.toContain('continues installation');
    expect(output).not.toContain('PAIRING_ID_MUST_NOT_LEAK');
    expect(output).not.toContain('PAIRING_SECRET_MUST_NOT_LEAK');
  });
});
