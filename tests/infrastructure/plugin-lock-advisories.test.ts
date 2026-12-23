import { describe, it, expect } from 'bun:test';
import { readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '../..');

function read(relativePath: string): string {
  return readFileSync(path.join(projectRoot, relativePath), 'utf-8');
}

// Every resolved copy, nested ones (`"some-package/zod": ["zod@..."`) included.
function resolvedVersions(lock: string, name: string): string[] {
  return [...lock.matchAll(new RegExp(`": \\["${name}@([^"]+)"`, 'g'))].map((m) => m[1]);
}

function allResolvedSatisfy(name: string, range: string): void {
  const versions = resolvedVersions(read('plugin/bun.lock'), name);
  expect(versions.length).toBeGreaterThan(0);
  for (const version of versions) {
    expect(Bun.semver.satisfies(version, range), `${name}@${version}`).toBe(true);
  }
}

// #6211: plugin/bun.lock resolved zod 4.4.3, which has a High advisory.
// build-hooks.js writes plugin/package.json and the lockfile is regenerated
// from it, so the zod floor must live there too or the next build brings it back.
describe('plugin runtime closure advisories', () => {
  it('resolves zod at 4.6.6 or later', () => {
    allResolvedSatisfy('zod', '>=4.6.6');
  });

  it('sees nested copies, not only the top-level entry', () => {
    const lock = [
      '"zod": ["zod@4.6.7", "", {}, "sha512-a"],',
      '"some-package/zod": ["zod@4.4.3", "", {}, "sha512-b"],',
    ].join('\n');
    expect(resolvedVersions(lock, 'zod')).toEqual(['4.6.7', '4.4.3']);
  });

  it('keeps the zod floor in the generated manifest and its generator', () => {
    const manifest = JSON.parse(read('plugin/package.json'));
    expect(manifest.dependencies?.zod).toBe('^4.6.6');

    const generator = read('scripts/build-hooks.js');
    expect(generator).toContain("'zod': '^4.6.6'");
  });
});
