/**
 * `claude-mem imessage …` — the iMessage group chat observer.
 *
 *   imessage chats     List the chats being observed and their projects
 *   imessage mac …     Read the chats you pick straight from Messages on this Mac
 *
 * See docs/imessage-mac-app.md.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DATA_DIR } from '../../shared/paths.js';

const USAGE = `Usage:
  node dist/npx-cli/index.js imessage chats
  node dist/npx-cli/index.js imessage mac <check|chats|pick|observe>   (read Messages on this Mac; see docs/imessage-mac-app.md)`;

const statePath = () => join(DATA_DIR, 'imessage-observer', 'chats.json');

function readJson<T>(path: string, fallback: T): T {
  try {
    return JSON.parse(readFileSync(path, 'utf8')) as T;
  } catch {
    return fallback;
  }
}

function listChats(): number {
  const state = readJson<{ chats?: Record<string, { project: string; name: string }> }>(statePath(), {});
  const rows = Object.entries(state.chats ?? {});
  if (rows.length === 0) {
    console.log('No chats observed yet.');
    return 0;
  }
  for (const [guid, chat] of rows) console.log(`${chat.name}\n  project: ${chat.project}\n  chat: ${guid}`);
  return 0;
}

export async function runImessageCommand(action: string | undefined, args: string[]): Promise<number> {
  try {
    if (action === 'chats') return listChats();
    if (action === 'mac') {
      const { runImessageMacCommand } = await import('./imessage-mac.js');
      return await runImessageMacCommand(args[0]?.toLowerCase(), args.slice(1));
    }
    console.log(USAGE);
    return action === undefined || action === 'help' ? 0 : 1;
  } catch (error) {
    console.error(`iMessage observer: ${error instanceof Error ? error.message : String(error)}`);
    return 1;
  }
}
