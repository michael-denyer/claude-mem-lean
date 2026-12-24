// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import {
  OPENROUTER_ENDPOINT_CLASSES,
  OPENROUTER_ENDPOINT_LABELS,
  classifyOpenRouterEndpoint,
  configuredOpenRouterEndpointClass,
  isHostedServiceUrl,
  openRouterEndpointLabel,
  resolveEffectiveOpenRouterBaseUrl,
} from '../../src/shared/openrouter-endpoint.js';

describe('classifyOpenRouterEndpoint', () => {
  it('classifies openrouter.ai URLs case-insensitively and ignores default port', () => {
    expect(classifyOpenRouterEndpoint('https://openrouter.ai/api/v1/chat/completions')).toBe('openrouter');
    expect(classifyOpenRouterEndpoint('https://OPENROUTER.AI:443/api/v1')).toBe('openrouter');
  });

  it('classifies lookalike, path-spoofed, custom, and malformed URLs as custom', () => {
    expect(classifyOpenRouterEndpoint('https://openrouter.ai.evil.example/v1')).toBe('custom');
    expect(classifyOpenRouterEndpoint('https://evil.example/openrouter.ai/v1')).toBe('custom');
    expect(classifyOpenRouterEndpoint('http://127.0.0.1:20128/v1')).toBe('custom');
    expect(classifyOpenRouterEndpoint('not a url')).toBe('custom');
  });
});

describe('isHostedServiceUrl', () => {
  it('matches the hosted service and its subdomains, and nothing that only looks like it', () => {
    expect(isHostedServiceUrl('https://cmem.ai/api/inference/v1/chat/completions')).toBe(true);
    expect(isHostedServiceUrl('https://API.CMEM.AI/v1')).toBe(true);
    expect(isHostedServiceUrl('https://notcmem.ai/v1')).toBe(false);
    expect(isHostedServiceUrl('https://cmem.ai.example/v1')).toBe(false);
    expect(isHostedServiceUrl('https://openrouter.ai/api/v1')).toBe(false);
    expect(isHostedServiceUrl('')).toBe(false);
  });
});

describe('configuredOpenRouterEndpointClass', () => {
  it.each([
    [''],
    ['   '],
    [undefined],
    [null],
    [42],
    [{}],
  ])('treats blank or non-string %p as openrouter', (input) => {
    expect(configuredOpenRouterEndpointClass(input)).toBe('openrouter');
  });

  it('delegates non-empty URLs to classifyOpenRouterEndpoint', () => {
    expect(configuredOpenRouterEndpointClass('https://openrouter.ai/api/v1')).toBe('openrouter');
    expect(configuredOpenRouterEndpointClass('http://127.0.0.1:20128/v1')).toBe('custom');
  });
});

describe('openRouterEndpointLabel', () => {
  it('maps every endpoint class to its human-readable label', () => {
    expect(OPENROUTER_ENDPOINT_CLASSES).toEqual(['openrouter', 'custom']);
    expect(OPENROUTER_ENDPOINT_LABELS).toEqual({
      openrouter: 'openrouter.ai',
      custom: 'custom',
    });
    expect(openRouterEndpointLabel('openrouter')).toBe('openrouter.ai');
    expect(openRouterEndpointLabel('custom')).toBe('custom');
  });
});

describe('resolveEffectiveOpenRouterBaseUrl', () => {
  it('falls back to OPENROUTER_BASE_URL only when persisted/configured are empty and CLAUDE_MEM_OPENROUTER_BASE_URL is absent', () => {
    expect(
      resolveEffectiveOpenRouterBaseUrl('', { OPENROUTER_BASE_URL: 'http://127.0.0.1:20128/v1' }),
    ).toBe('http://127.0.0.1:20128/v1');
  });

  it('prefers trimmed configuredBaseUrl over ambient OPENROUTER_BASE_URL', () => {
    expect(
      resolveEffectiveOpenRouterBaseUrl('  https://gateway.example/v1  ', { OPENROUTER_BASE_URL: 'http://other/v1' }),
    ).toBe('https://gateway.example/v1');
  });

  it('returns empty string when configured is empty and CLAUDE_MEM_OPENROUTER_BASE_URL is explicitly empty', () => {
    expect(
      resolveEffectiveOpenRouterBaseUrl('', {
        CLAUDE_MEM_OPENROUTER_BASE_URL: '',
        OPENROUTER_BASE_URL: 'http://other/v1',
      }),
    ).toBe('');
  });

  it('treats non-string inputs as empty string without throwing', () => {
    expect(resolveEffectiveOpenRouterBaseUrl(123, {}, {})).toBe('');
    expect(resolveEffectiveOpenRouterBaseUrl(null, 123, {})).toBe('');
  });
});

describe('acyclic dependency invariant', () => {
  const repoRoot = resolve(import.meta.dir, '../..');

  it.each([
    'src/shared/SettingsDefaultsManager.ts',
    'src/shared/openrouter-base-url.ts',
  ])('%s does not import openrouter-endpoint', (relativePath) => {
    const content = readFileSync(resolve(repoRoot, relativePath), 'utf-8');
    expect(content).not.toContain('openrouter-endpoint');
  });
});
