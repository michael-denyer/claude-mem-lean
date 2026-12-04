import { describe, it, expect } from 'bun:test';
import { readFileSync } from 'fs';
import { join } from 'path';
import { antigravityCliAdapter } from '../../../src/cli/adapters/antigravity-cli.js';

// Real agy 1.4.9 PostToolUse payloads (#5093): an MCP call arrives as
// `call_mcp_tool` with { ServerName, ToolName, Arguments }, and no payload
// carries a tool-call id.
const fixture = JSON.parse(readFileSync(join(import.meta.dir, '../../fixtures/hosts/antigravity-cli-1.4.9-post-tool-use.json'), 'utf8'));
const CONVERSATION = fixture.callMcpTool.conversationId as string;

/** The captured call_mcp_tool envelope, calling another claude-mem tool. */
function agyMcpCall(toolName: string, args: Record<string, unknown>, overrides: Record<string, unknown> = {}) {
  const payload = structuredClone(fixture.callMcpTool);
  payload.toolCall.args.ToolName = toolName;
  payload.toolCall.args.Arguments = args;
  return { ...payload, ...overrides };
}

describe('antigravityCliAdapter - MCP calls and tool-call identity (agy 1.4.9 payloads)', () => {
  it('names a call_mcp_tool step after the MCP tool it called, with that tool\'s own arguments', () => {
    const result = antigravityCliAdapter.normalizeInput(fixture.callMcpTool);
    expect(result.toolName).toBe('mcp__claude-mem__smart_outline');
    expect(result.toolInput).toEqual({ file_path: '/home/user/project/dump.sh' });
    expect(result.toolResponse).toEqual({ status: 'completed' });
  });

  it('gives every PostToolUse a stable tool-use id from the conversation and step', () => {
    expect(antigravityCliAdapter.normalizeInput(fixture.callMcpTool).toolUseId).toBe(`${CONVERSATION}-step-4`);
    const command = antigravityCliAdapter.normalizeInput(fixture.runCommand);
    expect(command.toolUseId).toBe(`${CONVERSATION}-step-2`);
    expect(command.toolName).toBe('run_command');
  });

  it('gives no id when agy sends no step index, and none to invocation events', () => {
    const { stepIdx: _drop, ...noStep } = fixture.runCommand;
    expect(antigravityCliAdapter.normalizeInput(noStep).toolUseId).toBeUndefined();
    const invocation = antigravityCliAdapter.normalizeInput({
      conversationId: CONVERSATION, workspacePaths: ['/home/user/project'], invocationNum: 1, initialNumSteps: 0,
    });
    expect(invocation.toolUseId).toBeUndefined();
  });

  it('keeps an unrecognised call_mcp_tool shape as agy sent it', () => {
    const odd = { ...fixture.callMcpTool, toolCall: { name: 'call_mcp_tool', args: { Something: 'else' } } };
    const result = antigravityCliAdapter.normalizeInput(odd);
    expect(result.toolName).toBe('call_mcp_tool');
    expect(result.toolInput).toEqual({ Something: 'else' });
  });
});
