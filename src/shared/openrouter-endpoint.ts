// SPDX-License-Identifier: Apache-2.0

/**
 * Cycle-free OpenRouter endpoint resolution and classification.
 *
 * Imports strictly from `./openrouter-base-url.js` so
 * SettingsDefaultsManager, providers, and UI/observability surfaces can share
 * a single source of truth without introducing circular dependencies.
 */

import { isOpenRouterApiUrl } from './openrouter-base-url.js';

export const OPENROUTER_ENDPOINT_CLASSES = ['openrouter', 'custom'] as const;

export type OpenRouterEndpointClass = (typeof OPENROUTER_ENDPOINT_CLASSES)[number];

export const OPENROUTER_ENDPOINT_LABELS: Record<OpenRouterEndpointClass, string> = {
  openrouter: 'openrouter.ai',
  custom: 'custom',
};

function trimmedString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

/**
 * Human-readable label for an OpenRouter endpoint class.
 */
export function openRouterEndpointLabel(endpoint: OpenRouterEndpointClass): string {
  return OPENROUTER_ENDPOINT_LABELS[endpoint];
}

/**
 * Resolve the effective OpenRouter base URL from configured settings and
 * environment variables.
 */
export function resolveEffectiveOpenRouterBaseUrl(
  configuredBaseUrl: unknown,
  env: NodeJS.ProcessEnv = process.env,
): string {
  const configured = trimmedString(configuredBaseUrl);
  if (configured) {
    return configured;
  }
  if (Object.prototype.hasOwnProperty.call(env, 'CLAUDE_MEM_OPENROUTER_BASE_URL')) {
    return '';
  }
  return trimmedString(env.OPENROUTER_BASE_URL);
}

/**
 * Classify a concrete non-empty OpenRouter URL into `'openrouter'` or `'custom'`.
 */
export function classifyOpenRouterEndpoint(url: string): OpenRouterEndpointClass {
  if (isOpenRouterApiUrl(url)) return 'openrouter';
  return 'custom';
}

/**
 * Classify a configured base URL (where blank or non-string means the default
 * `openrouter.ai` endpoint).
 */
export function configuredOpenRouterEndpointClass(baseUrl: unknown): OpenRouterEndpointClass {
  const trimmed = trimmedString(baseUrl);
  return trimmed ? classifyOpenRouterEndpoint(trimmed) : 'openrouter';
}

const HOSTED_SERVICE_HOST = /(?:^|\.)cmem\.ai$/i;

/**
 * Whether an address belongs to upstream's hosted service. Settings saved by an
 * upstream install can still name it; this build has no account there, so no
 * caller may send memory text or a key to it.
 */
export function isHostedServiceUrl(url: string): boolean {
  try {
    return HOSTED_SERVICE_HOST.test(new URL(url).hostname);
  } catch {
    return false;
  }
}

/** lastErrorCode of the refusal, so the session-start warning offers no restart. */
export const HOSTED_SERVICE_REFUSED_CODE = 'hosted_service_refused';
export const HOSTED_SERVICE_REFUSED_MESSAGE =
  'The saved OpenRouter address is the hosted claude-mem service, which this build does not use. No request was sent.';
export const HOSTED_SERVICE_REFUSED_ACTION =
  'In ~/.claude-mem/settings.json, set CLAUDE_MEM_PROVIDER to claude to use your Anthropic plan. To use OpenRouter instead, clear CLAUDE_MEM_OPENROUTER_BASE_URL and CLAUDE_MEM_OPENROUTER_MODEL, and set CLAUDE_MEM_OPENROUTER_API_KEY to your own key.';
