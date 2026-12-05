import { describe, it, expect } from 'bun:test';
import { readFileSync } from 'fs';
import { join } from 'path';

describe('install help text (#4131)', () => {
  const help = readFileSync(join(__dirname, '..', '..', 'src', 'npx-cli', 'index.ts'), 'utf-8');
  const providerLine = help.split('\n').find((line) => line.includes('install --provider'));

  // A headless `--runtime server --provider openrouter` install blocked on a
  // browser login the help never mentioned. This build has no login.
  it('says no provider needs a claude-mem account', () => {
    expect(providerLine).toBeDefined();
    expect(providerLine).toContain('None of them needs a claude-mem account');
    expect(providerLine).not.toContain('cmem.ai sign-in');
  });
});
