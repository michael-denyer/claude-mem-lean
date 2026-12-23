import { expect, test } from 'bun:test';

const read = (path) => Bun.file(new URL(path, import.meta.url));
const root = await read('../../package.json').json();
const plugin = await read('../../plugin/package.json').json();
const lock = Bun.JSONC.parse(await read('../../plugin/bun.lock').text());

test('the build and the installed plugin use the same patched shell-quote pin', () => {
  const pin = root.devDependencies['shell-quote'];
  expect(pin).toBe(plugin.dependencies['shell-quote']);
  expect(Bun.semver.satisfies(pin, '>=1.11.0')).toBe(true);
  expect(lock.packages['shell-quote'][0]).toBe('shell-quote@' + pin);
});

test('all locked copies of zod meet the upstream security floor', () => {
  const versions = Object.values(lock.packages).map(entry => entry[0]).filter(id => id.startsWith('zod@'));
  expect(versions.length).toBeGreaterThan(0);
  for (const id of versions) {
    expect(Bun.semver.satisfies(id.slice('zod@'.length), '>=4.6.6'), id).toBe(true);
  }
});
