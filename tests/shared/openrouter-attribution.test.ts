// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from 'bun:test';
import { openRouterAttributionHeaders } from '../../src/shared/openrouter-attribution.js';

// Attribution credits an app on OpenRouter's public ranking, so nothing is
// sent unless the user names an app of their own.
describe('openRouterAttributionHeaders', () => {
  it.each([[undefined, undefined], ['', '']])('sends nothing for %p and %p', (siteUrl, appName) => {
    expect(openRouterAttributionHeaders(siteUrl, appName)).toEqual({});
  });

  it('sends the site and app name the user set', () => {
    expect(openRouterAttributionHeaders('https://example.com', 'My App')).toEqual({
      'HTTP-Referer': 'https://example.com',
      'X-OpenRouter-Title': 'My App',
    });
  });
});
