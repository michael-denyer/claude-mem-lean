/**
 * Every skill this fork ships: the ones whose job is to find or read back
 * stored memories. An upstream merge brings its other skills back without a
 * conflict, so tests/shared/shipped-skills.test.ts fails when plugin/skills
 * holds anything else.
 *
 * No imports: the SessionStart hook bundle and the worker both load this.
 */
export const SHIPPED_SKILLS = ['knowledge-agent', 'mem-search'] as const;

/**
 * Bundled skills that claude-mem itself reads from the installed plugin at
 * runtime, so CLAUDE_MEM_SKILLS_DISABLED must never move them out of skills/.
 * Every runtime reader of plugin/skills/<name> takes its name from here.
 *
 * - mem-search: /api/instructions (Server.ts) and the Codex marketplace's
 *   required files (CodexCliInstaller.ts).
 */
export const RUNTIME_SKILLS = {
  memSearch: 'mem-search',
} as const satisfies Record<string, (typeof SHIPPED_SKILLS)[number]>;

export const RUNTIME_REQUIRED_SKILLS: ReadonlySet<string> = new Set(Object.values(RUNTIME_SKILLS));
