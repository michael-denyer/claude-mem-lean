import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { SessionStore } from '../../src/services/sqlite/SessionStore.js';

const T1 = Date.UTC(2026, 10, 10, 10, 0, 0);
const T2 = Date.UTC(2026, 10, 10, 11, 0, 0);

/**
 * user_prompts and tool_uses hold seconds on legacy rows and milliseconds on
 * current rows. Prompt boundaries answer "which turn was current at this
 * instant", so a legacy row must be compared by the instant it names rather
 * than by its smaller raw number.
 */
describe('prompt boundaries across mixed epoch units', () => {
  let store: SessionStore;

  beforeEach(() => {
    store = new SessionStore(':memory:');
  });

  afterEach(() => store.close());

  function legacyPrompt(
    contentSessionId: string,
    promptNumber: number,
    text: string,
    sessionDbId: number | undefined,
    epoch: number,
  ): number {
    const id = store.saveUserPrompt(contentSessionId, promptNumber, text, sessionDbId, undefined, undefined, epoch);
    store.db.prepare('UPDATE user_prompts SET created_at_epoch = ? WHERE id = ?').run(Math.floor(epoch / 1000), id);
    return id;
  }

  it('does not count a newer legacy prompt for an event that happened before it', () => {
    const session = store.createSDKSession('delayed-event', 'repo', 'first ask');
    store.saveUserPrompt('delayed-event', 1, 'first ask', session, undefined, undefined, T1);
    legacyPrompt('delayed-event', 2, 'later ask', session, T2);

    expect(store.getPromptNumberFromUserPrompts('delayed-event', session, T1 - 60_000)).toBe(0);
    expect(store.getPromptNumberFromUserPrompts('delayed-event', session, T1 + 30 * 60_000)).toBe(1);
    expect(store.getPromptNumberFromUserPrompts('delayed-event', session, T2 + 60_000)).toBe(2);
  });

  it('resolves a cutoff read from a legacy seconds row to the turn that was current then', () => {
    const session = store.createSDKSession('seconds-cutoff', 'repo', 'first ask');
    legacyPrompt('seconds-cutoff', 1, 'first ask', session, T1);
    store.savePrivatePromptTurn('seconds-cutoff', session, T2);

    expect(store.getPromptNumberFromUserPrompts('seconds-cutoff', session, (T1 - 60_000) / 1000)).toBe(0);
    expect(store.getPromptNumberFromUserPrompts('seconds-cutoff', session, (T1 + 60_000) / 1000)).toBe(1);
    expect(store.getPromptNumberFromUserPrompts('seconds-cutoff', session, (T2 + 60_000) / 1000)).toBe(2);
  });

  it('returns the latest prompt boundary as a milliseconds instant', () => {
    const session = store.createSDKSession('legacy-boundary', 'repo', 'ask');
    legacyPrompt('legacy-boundary', 1, 'ask', session, T2);

    expect(store.latestPromptTurnBoundaryAt(session)).toBe(T2);
  });

  it('picks the newest boundary by instant between a legacy prompt and an anchor', () => {
    const session = store.createSDKSession('mixed-boundary', 'repo', 'ask');
    legacyPrompt('mixed-boundary', 1, 'ask', session, T2);
    store.savePrivatePromptTurn('mixed-boundary', session, T1);

    expect(store.latestPromptTurnBoundaryAt(session)).toBe(T2);
  });
});
