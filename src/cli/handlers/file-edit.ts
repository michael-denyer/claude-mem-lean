
import type { EventHandler, NormalizedHookInput, HookResult } from '../types.js';
import { spoolHookEvent } from '../spool-hook-event.js';
import { logger } from '../../utils/logger.js';
import { HOOK_EXIT_CODES } from '../../shared/hook-constants.js';
import { normalizePlatformSource } from '../../shared/platform-source.js';
import { shouldTrackProject } from '../../shared/should-track-project.js';
import { isObserverCaptureEnabled } from '../../shared/observer-capture.js';
import { observerConfigDirForHook } from '../../shared/observer-account.js';
import { SettingsDefaultsManager } from '../../shared/SettingsDefaultsManager.js';
import { USER_SETTINGS_PATH } from '../../shared/paths.js';
import { gitHeadFields } from '../../utils/git-head.js';

/** The tool name a file edit is captured under. */
const FILE_EDIT_TOOL_NAME = 'write_file';

export const fileEditHandler: EventHandler = {
  async execute(input: NormalizedHookInput): Promise<HookResult> {
    const { sessionId, cwd, filePath, edits } = input;
    const platformSource = normalizePlatformSource(input.platform);

    // Read fresh, not loadFromFileOnce: the long-lived transcript watcher calls
    // this handler too, and its cached settings would miss a change to the toggle.
    const settings = SettingsDefaultsManager.loadFromFile(USER_SETTINGS_PATH);
    if (!isObserverCaptureEnabled(settings)) {
      logger.debug('HOOK', 'Observer capture disabled, skipping file edit', { filePath });
      return { continue: true, suppressOutput: true, exitCode: HOOK_EXIT_CODES.SUCCESS };
    }
    const observerClaudeConfigDir = observerConfigDirForHook(settings);

    if (!filePath) {
      throw new Error('fileEditHandler requires filePath');
    }

    logger.dataIn('HOOK', `FileEdit: ${filePath}`, {
      editCount: edits?.length ?? 0
    });

    if (!cwd) {
      throw new Error(`Missing cwd in FileEdit hook input for session ${sessionId}, file ${filePath}`);
    }

    if (!shouldTrackProject(cwd)) {
      logger.debug('HOOK', 'Project excluded from tracking, skipping file edit observation', { cwd, filePath });
      return { continue: true, suppressOutput: true, exitCode: HOOK_EXIT_CODES.SUCCESS };
    }

    const toolInput = { filePath, edits };
    const toolResponse = { success: true };

    spoolHookEvent('file_edit', {
      contentSessionId: sessionId,
      platformSource,
      toolName: FILE_EDIT_TOOL_NAME,
      toolInput,
      toolResponse,
      cwd,
      ...(observerClaudeConfigDir !== undefined ? { observerClaudeConfigDir } : {}),
      // A live hook's edit happens now; the transcript watcher passes its line's time.
      eventOccurredAtEpochMs: input.eventOccurredAtEpochMs === undefined ? Date.now() : input.eventOccurredAtEpochMs,
      // Branch-scoped memory: stamp the checkout this edit happened in. Only a
      // live hook knows that; the transcript watcher can replay an earlier edit
      // after the checkout moved, so its edits stay unstamped (visible everywhere).
      ...(input.eventOccurredAtEpochMs === undefined ? gitHeadFields(cwd) : {}),
    });

    logger.debug('HOOK', 'File edit observation spooled', { filePath });
    return { continue: true, suppressOutput: true };
  },
};
