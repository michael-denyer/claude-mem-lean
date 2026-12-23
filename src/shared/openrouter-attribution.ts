// SPDX-License-Identifier: Apache-2.0

/**
 * Attribution headers for an OpenRouter chat-completions request.
 *
 * OpenRouter builds its public app leaderboard from these, so nothing is sent
 * unless the user names their own app with CLAUDE_MEM_OPENROUTER_SITE_URL /
 * CLAUDE_MEM_OPENROUTER_APP_NAME.
 */
export function openRouterAttributionHeaders(siteUrl?: string, appName?: string): Record<string, string> {
  return {
    ...(siteUrl ? { 'HTTP-Referer': siteUrl } : {}),
    ...(appName ? { 'X-OpenRouter-Title': appName } : {}),
  };
}
