import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'fs';
import { join } from 'path';

function readSource(...parts: string[]): string {
  return readFileSync(join(import.meta.dir, '..', '..', ...parts), 'utf-8');
}

function expectWindowsHideNear(source: string, pattern: RegExp): void {
  expect(source).toMatch(pattern);
}

describe('windowsHide regression coverage (#2900)', () => {
  it('keeps windowsHide on the remaining live spawn sites', () => {
    expectWindowsHideNear(
      readSource('src', 'services', 'infrastructure', 'ProcessManager.ts'),
      /spawnSync\('git',\s*\['-C',\s*cwd,\s*\.\.\.args\],\s*\{[\s\S]*?timeout:\s*5000,[\s\S]*?windowsHide:\s*true/s
    );
    expectWindowsHideNear(
      readSource('src', 'services', 'infrastructure', 'WorktreeAdoption.ts'),
      /spawn\('git',\s*\['-C',\s*cwd,\s*\.\.\.args\],\s*\{[\s\S]*?windowsHide:\s*true[^}]*\}/s
    );
  });
});
