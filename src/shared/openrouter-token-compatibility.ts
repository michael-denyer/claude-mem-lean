export function isMaxCompletionTokensCompatibilityError(status: number, bodyText: string): boolean {
  let error: Record<string, unknown> | undefined;
  try {
    const parsed = JSON.parse(bodyText) as { error?: unknown };
    if (parsed.error && typeof parsed.error === 'object' && !Array.isArray(parsed.error)) {
      error = parsed.error as Record<string, unknown>;
    }
  } catch {
    // Fall through to the bounded text check for non-JSON 400 responses.
  }

  const message = typeof error?.message === 'string' ? error.message : bodyText;
  const mentionsReplacement = /unsupported\s+parameter[\s\S]*max_tokens[\s\S]*(?:use|replace)[\s\S]*max_completion_tokens/i.test(message);
  const hasStructuredFields = error?.param === 'max_tokens'
    && /max_completion_tokens/i.test(bodyText)
    && (error.code === 'unsupported_parameter' || error.code === 400 || error.code === '400');

  if (status === 400) {
    return mentionsReplacement || hasStructuredFields;
  }

  return status >= 200 && status < 300 && !!error && (mentionsReplacement || hasStructuredFields);
}
