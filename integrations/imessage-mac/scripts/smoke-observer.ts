/** Test the compiled executable in an empty home using a synthetic Messages database and a stub worker. */
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { FakeChatDb } from '../../../tests/fixtures/imessage/fake-chat-db';

const binary = resolve(process.argv[2]);
const home = mkdtempSync(join(tmpdir(), 'claude-mem-observer-'));
const data = join(home, '.claude-mem');
mkdirSync(data);
const server = Bun.serve({
  hostname: '127.0.0.1', port: 0,
  fetch(request) {
    if (new URL(request.url).pathname === '/api/health') return Response.json({ status: 'ok' });
    return new Response(null, { status: 404 });
  },
});
const env = {
  HOME: home, PATH: '/usr/bin:/bin', CLAUDE_MEM_DATA_DIR: data,
  CLAUDE_MEM_WORKER_URL: server.url.origin,
};

async function run(args: string[], input = '', status = 0) {
  const child = Bun.spawn([binary, 'imessage', ...args], { cwd: home, env, stdin: new Blob([input]), stdout: 'pipe', stderr: 'pipe' });
  const timeout = setTimeout(() => child.kill(), 10_000);
  try {
    const [out, err, code] = await Promise.all([new Response(child.stdout).text(), new Response(child.stderr).text(), child.exited]);
    assert.equal(code, status, err + out);
    return out.trim().split('\n').filter(Boolean).map(line => JSON.parse(line));
  } finally { clearTimeout(timeout); }
}

try {
  const dbPath = join(home, 'chat.db');
  const fixture = new FakeChatDb(dbPath);
  const guid = 'any;+;fixture';
  fixture.chat(guid, { name: 'Test group', group: true, members: ['fixture@example.invalid'] });
  fixture.close();
  assert.equal((await run(['mac', 'check', '--db', dbPath, '--json']))[0].messages.ok, true);
  const pick = (await run(['mac', 'pick', guid, '--on', '--json']))[0].choice;
  assert.ok(pick.selectionId);
  assert.equal((await run(['mac', 'pick', guid, '--focus', 'Test focus', '--json']))[0].choice.selectionId, pick.selectionId);
  await run(['mac', 'pick', guid, '--off', '--json']);
  assert.notEqual((await run(['mac', 'pick', guid, '--on', '--json']))[0].choice.selectionId, pick.selectionId);
  assert.equal((await run(['mac', 'chats', '--db', dbPath, '--json']))[0].chats[0].observed, true);
  const child = spawn(binary, ['imessage', 'mac', 'observe', '--db', dbPath, '--json', '--dry-run'], { env, cwd: home });
  const closed = once(child, 'close');
  const timeout = setTimeout(() => child.kill('SIGKILL'), 10_000);
  const seen: string[] = [];
  try {
    for await (const line of createInterface({ input: child.stdout })) {
      const event = JSON.parse(line);
      seen.push(event.type);
      if (event.type === 'started') child.stdin.end();
    }
    assert.equal((await closed)[0], 0);
    assert.ok(seen.includes('started'));
    assert.ok(seen.includes('stopped'));
  } finally {
    clearTimeout(timeout);
    if (child.exitCode === null && child.signalCode === null) child.kill();
  }
  console.log('Compiled observer passed selected Mac chats, start and stop.');
} finally {
  server.stop(true);
  rmSync(home, { recursive: true, force: true });
}
