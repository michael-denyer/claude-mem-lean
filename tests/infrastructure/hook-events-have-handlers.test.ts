// A hook a host still runs for an event nobody handles starts a process on every
// such event and does nothing, so each registered event must reach a handler.
import { afterEach, describe, expect, it, spyOn } from 'bun:test';
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';
import { getEventHandler } from '../../src/cli/handlers/index.js';
import { logger } from '../../src/utils/logger.js';

const REPO_ROOT = join(import.meta.dir, '..', '..');
// hooks.json passes an argument list, codex-hooks.json a shell line and a JS array.
const REGISTRATION = /["'] ?hook(?:["'],\s*["']| )([a-z][a-z-]*)(?:["'],\s*["']| )([a-z][a-z-]*)(?=["'\\])/g;

function registeredEvents(folder: string, extension: string): Array<[file: string, event: string]> {
  return readdirSync(join(REPO_ROOT, folder))
    .filter(file => file.endsWith(extension))
    .flatMap(file => [...readFileSync(join(REPO_ROOT, folder, file), 'utf-8').matchAll(REGISTRATION)]
      .map(match => [`${folder}/${file}`, match[2]] as [string, string]));
}

describe('registered hook events', () => {
  const warn = spyOn(logger, 'warn');
  afterEach(() => { warn.mockClear(); });

  it.each([
    ['plugin/hooks', '.json', ['plugin/hooks/codex-hooks.json', 'plugin/hooks/hooks.json']],
    ['src/services/integrations', '.ts', ['src/services/integrations/MuseCodeHooksInstaller.ts', 'src/services/integrations/KimiHooksInstaller.ts']],
  ])('all have a handler in %s', (folder, extension, expectedFiles) => {
    const registered = registeredEvents(folder, extension);
    const files = new Set(registered.map(([file]) => file));
    for (const file of expectedFiles) expect(files).toContain(file);

    const unhandled = registered.filter(([, event]) => {
      warn.mockClear();
      getEventHandler(event);
      return warn.mock.calls.length > 0;
    });
    expect(unhandled).toEqual([]);
  });
});
