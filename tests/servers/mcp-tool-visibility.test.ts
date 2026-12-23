import { describe, it, expect } from 'bun:test';
import {
  REPO_INDEX_TOOL_NAMES,
  withoutDisabledWorkStateTools,
  WORK_STATE_TOOL_NAMES,
  withoutUnenrolledRepoIndexTools,
} from '../../src/servers/mcp-tool-visibility.js';

const allTools = [
  { name: 'search', description: '', inputSchema: {} },
  { name: 'smart_search', description: '', inputSchema: {} },
  { name: 'work_state_write', description: '', inputSchema: {} },
  { name: 'work_state_read', description: '', inputSchema: {} },
  { name: 'repo_index_trace', description: '', inputSchema: {} },
];

describe('optional MCP tools', () => {
  it('hides the work_state tools when CLAUDE_MEM_WORK_STATE_ENABLED=false (#4606)', () => {
    const names = new Set(withoutDisabledWorkStateTools(allTools, false).map(tool => tool.name));

    for (const toolName of WORK_STATE_TOOL_NAMES) {
      expect(names.has(toolName)).toBe(false);
    }
    expect(names.has('search')).toBe(true);
    expect(names.has('smart_search')).toBe(true);
  });

  it('keeps the work_state tools while work state is on', () => {
    const names = new Set(withoutDisabledWorkStateTools(allTools, true).map(tool => tool.name));

    for (const toolName of WORK_STATE_TOOL_NAMES) {
      expect(names.has(toolName)).toBe(true);
    }
  });

  it('hides opt-in repo_index_trace until the user enrolls a workspace with recall', () => {
    const hidden = new Set(withoutUnenrolledRepoIndexTools(allTools, false).map(tool => tool.name));
    for (const toolName of REPO_INDEX_TOOL_NAMES) {
      expect(hidden.has(toolName)).toBe(false);
    }
    const shown = new Set(withoutUnenrolledRepoIndexTools(allTools, true).map(tool => tool.name));
    for (const toolName of REPO_INDEX_TOOL_NAMES) {
      expect(shown.has(toolName)).toBe(true);
    }
  });
});
