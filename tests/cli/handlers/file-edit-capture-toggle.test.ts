import { afterAll, afterEach, beforeEach, describe, expect, it, mock, spyOn } from 'bun:test';
import * as realHookSettings from '../../../src/shared/hook-settings.js';
import * as realWorkerUtils from '../../../src/shared/worker-utils.js';
const realHookSettingsSnapshot = { ...realHookSettings };
const realWorkerUtilsSnapshot = { ...realWorkerUtils };

mock.module('../../../src/shared/hook-settings.js', () => ({
  loadFromFileOnce: () => ({ CLAUDE_MEM_EXCLUDED_PROJECTS: '' }),
}));
mock.module('../../../src/shared/worker-utils.js', () => ({
  ...realWorkerUtilsSnapshot,
  workerHttpRequest: () => Promise.resolve(new Response('{"status":"draining"}', { status: 202 })),
}));

import { SettingsDefaultsManager } from '../../../src/shared/SettingsDefaultsManager.js';
import { spooledEntries, useTempHookSpoolDataDir } from '../../helpers/temp-hook-spool.js';

let tempSpool: ReturnType<typeof useTempHookSpoolDataDir>;
let settingsSpy: ReturnType<typeof spyOn>;

beforeEach(() => {
  tempSpool = useTempHookSpoolDataDir();
  settingsSpy = spyOn(SettingsDefaultsManager, 'loadFromFile').mockImplementation(() => ({
    ...SettingsDefaultsManager.getAllDefaults(),
    CLAUDE_MEM_OBSERVER_ENABLED: 'false',
  }));
});

afterEach(() => {
  settingsSpy.mockRestore();
  tempSpool.restore();
});

afterAll(() => {
  mock.module('../../../src/shared/hook-settings.js', () => realHookSettingsSnapshot);
  mock.module('../../../src/shared/worker-utils.js', () => realWorkerUtilsSnapshot);
});

describe('fileEditHandler with observer capture off', () => {
  it('sees the toggle change in a long-lived process such as the transcript watcher', async () => {
    const { fileEditHandler } = await import('../../../src/cli/handlers/file-edit.js');
    const edit = {
      sessionId: 'cursor-session-1',
      cwd: '/tmp/file-edit-toggle-project',
      platform: 'Cursor',
      filePath: '/tmp/file-edit-toggle-project/a.ts',
      edits: [{ oldText: 'before', newText: 'after' }],
    };

    await fileEditHandler.execute(edit);
    expect(await spooledEntries()).toEqual([]);

    settingsSpy.mockImplementation(() => SettingsDefaultsManager.getAllDefaults());
    await fileEditHandler.execute(edit);
    expect(await spooledEntries()).toHaveLength(1);
  });
});
