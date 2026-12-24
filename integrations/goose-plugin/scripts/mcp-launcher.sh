#!/usr/bin/env sh
# Launches the Claude-Mem MCP stdio server for goose Open Plugins.
# Search talks to the same local worker the hooks write to.
# Resolution order:
#   1. Explicit CLAUDE_MEM_MCP_ENTRY environment variable
#   2. Local claude-mem plugin installation (mcp-server.cjs)
# There is no npm fallback: this fork is not on npm, where the name
# claude-mem is the upstream package.

set -eu

if [ -n "${CLAUDE_MEM_MCP_ENTRY:-}" ] && [ -f "${CLAUDE_MEM_MCP_ENTRY}" ]; then
  exec node "${CLAUDE_MEM_MCP_ENTRY}" "$@"
fi

for candidate in \
  "${CLAUDE_CONFIG_DIR:-${HOME}/.claude}/plugins/marketplaces/michael-denyer/plugin/scripts/mcp-server.cjs" \
  "${HOME}/.claude-mem/plugin/scripts/mcp-server.cjs" \
  "${HOME}/.agents/plugins/claude-mem/scripts/mcp-server.cjs"; do
  if [ -f "${candidate}" ]; then
    exec node "${candidate}" "$@"
  fi
done

echo "claude-mem: mcp-server.cjs not found. Install claude-mem-lean, or set CLAUDE_MEM_MCP_ENTRY to its plugin/scripts/mcp-server.cjs." >&2
exit 1
