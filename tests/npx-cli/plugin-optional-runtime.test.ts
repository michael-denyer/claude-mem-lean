import { afterEach, describe, expect, it } from 'bun:test';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { installPluginDependencies } from '../../src/npx-cli/install/setup-runtime';
import { tarOf } from '../helpers/fake-conda-package';

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

function packageArchive(root: string, file: string, name: string, source: string, extra: object = {}): string {
  const path = join(root, file);
  writeFileSync(path, gzipSync(tarOf({
    'package/package.json': Buffer.from(JSON.stringify({ name, version: '1.0.0', main: 'index.cjs', ...extra })),
    'package/index.cjs': Buffer.from(source),
  })));
  return `file:${path.replaceAll('\\', '/')}`;
}

function fixture(): string {
  const root = mkdtempSync(join(tmpdir(), 'plugin-optional-runtime-'));
  roots.push(root);
  const platform = packageArchive(root, 'platform.tgz', 'fixture-platform', 'module.exports = "platform module loaded";');
  const decoder = packageArchive(root, 'decoder.tgz', 'fixture-decoder', 'module.exports = require("fixture-platform");', {
    optionalDependencies: { 'fixture-platform': platform },
    scripts: { install: 'node -e "require(\'fs\').writeFileSync(\'install-script-ran\', \'unexpected\')"' },
  });
  const plugin = JSON.parse(readFileSync(new URL('../../plugin/package.json', import.meta.url), 'utf8'));
  writeFileSync(join(root, 'package.json'), JSON.stringify({
    name: plugin.name, private: true,
    dependencies: { 'fixture-decoder': decoder },
  }));
  writeFileSync(join(root, 'bunfig.toml'), readFileSync(new URL('../../plugin/bunfig.toml', import.meta.url)));
  const lock = spawnSync(process.execPath, ['install', '--lockfile-only', '--ignore-scripts'], {
    cwd: root, encoding: 'utf8', timeout: 20_000,
  });
  expect({ status: lock.status, error: lock.error, stderr: lock.stderr }).toMatchObject({ status: 0, error: undefined });
  return root;
}

function loadModule(root: string, name: string): string {
  // A new Node process prevents the module cache or the development checkout
  // from hiding a missing native/transitive runtime dependency after repair.
  const probe = spawnSync('node', ['-e', `process.stdout.write(require(${JSON.stringify(name)}))`], {
    cwd: root, encoding: 'utf8', timeout: 10_000, env: { ...process.env, NODE_PATH: '' },
  });
  expect({ status: probe.status, error: probe.error, stderr: probe.stderr }).toMatchObject({ status: 0, error: undefined });
  return probe.stdout;
}

describe('plugin dependency install', () => {
  it('keeps transitive optional runtime modules during install and repair', async () => {
    const root = fixture();
    const lock = readFileSync(join(root, 'bun.lock'), 'utf8');
    await installPluginDependencies(root, process.execPath);
    expect(loadModule(root, 'fixture-decoder')).toBe('platform module loaded');
    expect(existsSync(join(root, 'node_modules', 'fixture-decoder', 'install-script-ran'))).toBe(false);

    rmSync(join(root, 'node_modules', 'fixture-platform'), { recursive: true });
    await installPluginDependencies(root, process.execPath);
    expect(loadModule(root, 'fixture-decoder')).toBe('platform module loaded');
    expect(readFileSync(join(root, 'bun.lock'), 'utf8')).toBe(lock);
  });
});
