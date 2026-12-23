import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'fs';
import { isMaxCompletionTokensCompatibilityError } from '../../src/shared/openrouter-token-compatibility.js';

const issueReport = readFileSync(new URL('../fixtures/claude-mem-issue-3712.md', import.meta.url), 'utf8');
const compatibilityError = issueReport.match(/Unsupported parameter:[\s\S]*?instead\./)?.[0] ?? '';

describe('OpenRouter token compatibility', () => {
  it('matches only the exact 400 replacement error', () => {
    expect(isMaxCompletionTokensCompatibilityError(400, compatibilityError)).toBe(true);
    expect(isMaxCompletionTokensCompatibilityError(400, "Unsupported parameter: 'max_tokens'\nUse 'max_completion_tokens' instead.")).toBe(true);
    expect(isMaxCompletionTokensCompatibilityError(400, JSON.stringify({ error: { code: 'unsupported_parameter', param: 'max_tokens', message: "Use 'max_completion_tokens' instead." } }))).toBe(true);
    expect(isMaxCompletionTokensCompatibilityError(500, compatibilityError)).toBe(false);
    expect(isMaxCompletionTokensCompatibilityError(400, "Unsupported parameter: 'max_tokens' is not supported with this model.")).toBe(false);
  });

  it('matches a structured replacement error returned inside a 200 response', () => {
    const structured = JSON.stringify({ error: { code: 'unsupported_parameter', param: 'max_tokens', message: "Use 'max_completion_tokens' instead." } });
    expect(isMaxCompletionTokensCompatibilityError(200, structured)).toBe(true);
    expect(isMaxCompletionTokensCompatibilityError(200, compatibilityError)).toBe(false);
  });
});
