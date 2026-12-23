<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/public/claude-mem-logo-for-dark-mode.webp">
    <source media="(prefers-color-scheme: light)" srcset="docs/public/claude-mem-logo-for-light-mode.webp">
    <img src="docs/public/claude-mem-logo-for-light-mode.webp" alt="Claude-Mem" width="400">
  </picture>
</h1>

**claude-mem-lean** is a local-only fork of [claude-mem](https://github.com/thedotmack/claude-mem). Your coding agent forgets everything between sessions. A second agent runs beside it, takes notes while it works, and starts the next session with a short index of what matters.

## Local only

Everything runs on your machine and is stored in `~/.claude-mem`. This fork has:

- no account, sign-in, trial or paid plan
- no cloud sync and no hosted service
- no usage analytics and no self-update
- no promotion in the session context, the installer, the viewer or the docs

The observer still needs a model to write its notes. It uses your Claude plan by default. You can choose another provider, or a model on your own machine, in the settings. The prompts it sends go to that provider and nowhere else.

## Quick start

Add the fork's marketplace to Claude Code from your terminal.

```bash
claude plugin marketplace add michael-denyer/claude-mem-lean
claude plugin marketplace list
```

Check that `michael-denyer` shows `Source: GitHub (michael-denyer/claude-mem-lean)`, then install the plugin.

```bash
claude plugin install claude-mem-lean@michael-denyer
claude plugin list
```

The installed list should show `claude-mem-lean@michael-denyer` as enabled. If you previously installed `claude-mem@thedotmack`, disable it before restarting so only one set of memory hooks runs.

If Claude Code reports that it skipped the plugin's dependencies, make sure Bun is on your PATH. Run `claude plugin list --json`, copy the plugin's `installPath`, and substitute it for `<installPath>` in `node "<installPath>/scripts/version-check.js"`.

Restart Claude Code.

### Requirements

- Node.js 20.19 or later in the 20.x line, or 22.12 or later
- Bun
- Claude Code with plugin support, or another supported agent

### Other agents

This fork is not published to npm. `npx claude-mem …` downloads the upstream package, with its account and cloud features. To set up another agent from this fork, build a checkout and run its own CLI.

```bash
npm install
npm run build
node dist/npx-cli/index.js install --ide <agent>
```

`node dist/npx-cli/index.js --help` lists the `--ide` values. [Pi and DeepSeek Harness](docs/native-harness-integrations.md), [Antigravity](docs/public/antigravity-cli/setup.mdx), [Cursor](docs/public/cursor/index.mdx), [Gemini CLI](docs/public/gemini-cli/setup.mdx) and [T3 Code](docs/public/t3code-integration.mdx) have their own setup guides.

## What it does

- **Starts each session with context.** A compact index of past observations opens the session. The agent opens full details only when it needs them.
- **Finds past work.** The `mem-search` skill searches your project history in three steps: index, timeline, details.
- **Keeps secrets out of automatic capture.** `<private>` blocks in prompt text, tool inputs and tool results are removed before storage and search. Common secret formats are redacted. Explicit saves keep the text as sent.
- **Keeps screenshots.** Converted copies of tool screenshots stay under `~/.claude-mem/media-v1/`. They go to the observer model only when you turn image inference on. The **Keep images** switch in Settings turns this off.
- **Shows your memory.** The viewer lists sessions, observations and settings at `http://localhost:<port>/viewer`.

## Search tools

The `mem-search` skill drives three MCP tools. Each step narrows what the next one fetches.

1. `search` returns a compact index with IDs, about 50 to 100 tokens per result.
2. `timeline` returns what happened around a result.
3. `get_observations` returns full details for the IDs you pick, about 500 to 1,000 tokens each.

```typescript
search(query="authentication bug", type="bugfix", limit=10)
timeline(anchor=123)
get_observations(ids=[123, 456])
```

`save_memory` stores a note on purpose. See [Search tools](docs/public/usage/search-tools.mdx) for every tool and parameter.

## How it works

1. **Your agent works.** Hooks hand each tool call to a small local worker.
2. **The observer takes notes.** A second agent turns that activity into short observations, and writes a summary when the session ends.
3. **The next session starts with them.** The agent gets a compact index of the observations that matter for this project.

| Part | Where |
|------|-------|
| `claude-mem` command: install, repair, doctor, start, search | `src/npx-cli/` |
| Hooks, one adapter per agent | `src/cli/hook-command.ts`, `src/cli/adapters/` |
| Worker: a local HTTP service run by Bun | `src/services/worker-service.ts`, `src/services/worker/http/routes/` |
| Observer prompts and model providers | `src/sdk/`, `src/services/worker/*Provider.ts` |
| Storage: SQLite, with semantic and keyword indexes | `src/services/sqlite/`, `src/services/worker/search/` |
| Session-start context | `src/services/context/` |
| MCP server and skills | `src/servers/mcp-server.ts`, `plugin/skills/` |
| Viewer | `src/ui/viewer/` |
| Built plugin, written by `npm run build` | `plugin/` |

See the [architecture overview](docs/public/architecture/overview.mdx).

## Configuration

Settings live in `~/.claude-mem/settings.json`, created with defaults on the first run. The viewer's settings page edits the same file. The [configuration guide](docs/public/configuration.mdx) lists every setting.

`CLAUDE_MEM_MODE` sets both the workflow and the language of the notes.

| Mode | Description |
|------|-------------|
| `code` | Default, in English |
| `code--chill` | Records fewer observations: only what would be painful to rediscover |
| `code--[lang]` | Same as `code`, written in another language, for example `code--ko` |

The [modes guide](docs/public/modes.mdx) lists the languages and the other modes. Restart Claude Code after a change.

## Troubleshooting

See the [troubleshooting guide](docs/public/troubleshooting.mdx). The more specific guides are in [docs/public](docs/public).

## Development

```bash
npm run build
npm test
```

Build before testing: installed clients run the bundles in `plugin/`, and some tests check them. See the [development guide](docs/public/development.mdx) and [AGENTS.md](AGENTS.md).

Report problems with this fork in [its own issue tracker](https://github.com/michael-denyer/claude-mem-lean/issues).

## License

Apache License 2.0. Claude-Mem was created by Alex Newman. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
