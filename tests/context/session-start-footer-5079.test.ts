import { describe, expect, it } from 'bun:test';
import { composeSessionStartSystemMessage } from '../../src/cli/handlers/context.js';
import { CONTEXT_OUTPUT_LIMIT, TERMINAL_BANNER_RESERVE_CHARS } from '../../src/services/context/ContextBudget.js';
import { fitContextForDelivery } from '../../src/services/context/ContextBuilder.js';
import type { ContextConfig, Observation } from '../../src/services/context/types.js';

// The SessionStart hook joins the worker-outage notice and the terminal preview
// into one `systemMessage`, which Claude Code caps at 10,000 characters (#5079).
describe('SessionStart systemMessage stays within the field cap (#5079)', () => {
  const fullPreview = () => {
    const observations = Array.from({ length: 200 }, (_, i) => ({ id: i }) as unknown as Observation);
    const config = { fullObservationCount: 0, showLastSummary: false, showLastMessage: false, sessionCount: 0 } as ContextConfig;
    const render = (items: Observation[]) => items.map(() => 'x'.repeat(80)).join('\n');
    return fitContextForDelivery(
      observations, [], config, '', render, CONTEXT_OUTPUT_LIMIT, false,
      (items) => items.map((_, i) => `  #${String(i).padStart(3, '0')}  ${'y'.repeat(112)}`).join('\n'),
    ).text;
  };
  const longOutageNotice = `claude-mem worker unreachable for 12 consecutive hooks — memory features are degraded, but your prompts are not blocked. ${'Port 37777 is held by an unreachable process that no PID file claims. '.repeat(6)}`;

  it('keeps a full preview whole when no notice is added', () => {
    const text = fullPreview();
    expect(text.length).toBeGreaterThan(CONTEXT_OUTPUT_LIMIT - TERMINAL_BANNER_RESERVE_CHARS - 200);
    const systemMessage = composeSessionStartSystemMessage(text, null)!;
    expect(systemMessage).toBe(text);
    expect(systemMessage.length).toBeLessThanOrEqual(CONTEXT_OUTPUT_LIMIT);
  });

  // The worker-outage notice is joined in front and has no length bound, so it
  // does not fit in the fixed reserve: the whole message is measured and the
  // preview cut at a line boundary, oldest first.
  it('keeps a full preview and a long outage notice within the limit, ending on the newest row', () => {
    const preview = fullPreview();
    expect(longOutageNotice.length + 2 + preview.length).toBeGreaterThan(CONTEXT_OUTPUT_LIMIT);
    const systemMessage = composeSessionStartSystemMessage(preview, longOutageNotice)!;
    expect(systemMessage.length).toBeLessThanOrEqual(CONTEXT_OUTPUT_LIMIT);
    expect(systemMessage.startsWith(`${longOutageNotice}\n\n`)).toBe(true);
    // Cut at a line boundary from the oldest end: the kept preview is a suffix
    // of whole lines, so the newest row stays last.
    const keptPreview = systemMessage.slice(longOutageNotice.length + 2);
    expect(preview.endsWith(`\n${keptPreview}`)).toBe(true);
    expect(keptPreview.split('\n').at(-1)).toBe(preview.split('\n').at(-1));
  });

  it('leaves a message that already fits whole, and sends the notice alone without a banner', () => {
    expect(composeSessionStartSystemMessage('short preview', 'notice')).toBe('notice\n\nshort preview');
    expect(composeSessionStartSystemMessage('\nshort preview\n', null)).toBe('short preview');
    expect(composeSessionStartSystemMessage(null, 'notice')).toBe('notice');
    expect(composeSessionStartSystemMessage(null, null)).toBeUndefined();
  });

  it('keeps every whole line that fits when the room starts exactly on a line boundary', () => {
    const preview = '  #1  oldest row\n  #2  middle row\n  #3  newest row';
    const top = 'notice\n\n';
    const roomForLastTwoLines = '  #2  middle row\n  #3  newest row'.length;
    const systemMessage = composeSessionStartSystemMessage(preview, 'notice', top.length + roomForLastTwoLines)!;
    expect(systemMessage).toBe(`${top}  #2  middle row\n  #3  newest row`);
    // One char less: the middle row no longer fits whole, so only the newest row is kept.
    const tighter = composeSessionStartSystemMessage(preview, 'notice', top.length + roomForLastTwoLines - 1)!;
    expect(tighter).toBe(`${top}  #3  newest row`);
  });
});
