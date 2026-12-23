/**
 * The per-hook timeout the Antigravity CLI installer registers for every
 * claude-mem hook. AntigravityCliHooksInstaller writes it to hooks.json in
 * seconds, the unit agy reads (#4196); 30 s is agy's own default.
 */
export const ANTIGRAVITY_HOOK_TIMEOUT_MS = 30_000;

/**
 * The per-hook timeout the Gemini CLI installer registers for every claude-mem
 * hook in ~/.gemini/settings.json (milliseconds, the unit Gemini CLI reads).
 * 60 s is Gemini CLI's own documented default (docs/hooks/reference.md,
 * "Execution timeout in milliseconds (default: 60000)"), so registering it
 * explicitly changes nothing about when Gemini kills a hook.
 */
export const GEMINI_HOOK_TIMEOUT_MS = 60_000;
