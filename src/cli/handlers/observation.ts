// IO discipline (see src/shared/hook-io.ts): this handler is PURE. It returns a
// HookResult and MUST NOT call process.stderr.write / process.stdout.write /
// console.* / process.exit. logger.* calls are DIAGNOSTIC; thrown errors are
// caught by hookCommand, logged, and answered with a no-op (never exit 2).
import type { EventHandler, NormalizedHookInput, HookResult } from '../types.js';
import { spoolHookEvent } from '../spool-hook-event.js';
import { logger } from '../../utils/logger.js';
import { logSafeToolSummary } from '../../utils/tag-stripping.js';
import { HOOK_EXIT_CODES } from '../../shared/hook-constants.js';
import { shouldTrackProject } from '../../shared/should-track-project.js';
import { shouldSkipAgentObservation } from '../../shared/should-skip-agent-observation.js';
import { loadFromFileOnce } from '../../shared/hook-settings.js';
import { observerConfigDirForHook } from '../../shared/observer-account.js';
import { normalizePlatformSource } from '../../shared/platform-source.js';
import { isRecursiveMemoryTool } from '../../shared/memory-retrieval-tools.js';
import { boundObservationDispatch, scanMediaFields } from '../../shared/media-ingress.js';
import { gitHeadFields } from '../../utils/git-head.js';

function spoolObservation(input: NormalizedHookInput, platformSource: string): HookResult {
  // Image bodies survive for worker-side capture unless they would push the
  // event past the JSON cap.
  const bounded = boundObservationDispatch({ tool_input: input.toolInput, tool_response: input.toolResponse });
  // #6996: only the opt-in changes the shape; undefined keeps the old payload.
  const observerClaudeConfigDir = observerConfigDirForHook(loadFromFileOnce());
  spoolHookEvent('observation', {
    contentSessionId: input.sessionId,
    platformSource,
    toolName: input.toolName!,
    nativeToolName: input.nativeToolName,
    mcpToolName: input.mcpToolName,
    toolInput: bounded.tool_input,
    toolResponse: bounded.tool_response,
    cwd: input.cwd,
    agentId: input.agentId,
    agentType: input.agentType,
    toolUseId: input.toolUseId,
    ...(observerClaudeConfigDir !== undefined ? { observerClaudeConfigDir } : {}),
    // The hook's own clock: this tool use is happening now.
    eventOccurredAtEpochMs: Date.now(),
    // Branch-scoped memory: stamp the checkout this tool use happened in.
    ...(input.toolTargetIsRemote ? {} : gitHeadFields(input.cwd)),
  }, input.hookDeadlineAt);
  return { continue: true, suppressOutput: true };
}

export const observationHandler: EventHandler = {
  async execute(input: NormalizedHookInput): Promise<HookResult> {
    const { sessionId, cwd, toolName, toolInput } = input;
    const platformSource = normalizePlatformSource(input.platform);

    if (!toolName) {
      return { continue: true, suppressOutput: true, exitCode: HOOK_EXIT_CODES.SUCCESS };
    }

    if (isRecursiveMemoryTool(toolName)) {
      return { continue: true, suppressOutput: true, exitCode: HOOK_EXIT_CODES.SUCCESS };
    }

    // A Bash command line or URL can carry a secret; logs get the log-safe
    // form: redacted, then stripped of memory tags.
    const toolStr = logSafeToolSummary(toolName, scanMediaFields(toolInput, undefined, 'disabled').toolInput);

    logger.dataIn('HOOK', `PostToolUse: ${toolStr}`, {});

    if (!cwd) {
      throw new Error(`Missing cwd in PostToolUse hook input for session ${sessionId}, tool ${toolName}`);
    }

    if (!shouldTrackProject(cwd)) {
      logger.debug('HOOK', 'Project excluded from tracking, skipping observation', { cwd, toolName });
      return { continue: true, suppressOutput: true };
    }

    // #2736 — drop subagent observations BEFORE any worker HTTP call or provider
    // request. Saves the round-trip and the provider tokens, and prevents
    // Dynamic Workflows fan-out from exhausting provider quota.
    const skip = shouldSkipAgentObservation(input.agentId, input.agentType, loadFromFileOnce());
    if (skip.skip) {
      logger.debug('HOOK', `Skipping observation: ${skip.reason}`, {
        toolName,
        agentId: input.agentId,
        agentType: input.agentType,
      });
      return { continue: true, suppressOutput: true, exitCode: HOOK_EXIT_CODES.SUCCESS };
    }

    // Save echoes go through the worker spool too: ingest retains a write
    // receipt without generating a second observation of the explicit note.
    return spoolObservation(input, platformSource);
  },
};
