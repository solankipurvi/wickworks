import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';

const root = new URL('../', import.meta.url);
test('Pages build ships a public allowlist with project-relative paths', () => {
  execFileSync(process.execPath, ['scripts/build-pages.js'], {
    cwd: root, env: { ...process.env, API_BASE_URL: '' },
  });
  const read = path => readFileSync(new URL(`../dist/${path}`, import.meta.url), 'utf8');
  for (const file of ['.env', 'backend/server.js', 'backend/decisions.js', 'decisions.test.js', '.kiro', 'README.md']) {
    assert.equal(existsSync(new URL(`../dist/${file}`, import.meta.url)), false, file);
  }
  assert.match(read('runtime-config.js'), /API_BASE_URL = null/);
  assert.equal(existsSync(new URL('../dist/shared/catalog.js', import.meta.url)), true);
  assert.doesNotMatch(read('index.html'), /(?:src|href)="\/(?!\/)/);
  const manifest = JSON.parse(read('manifest.json'));
  assert.equal(manifest.scope, './');
  assert.equal(manifest.start_url, './');
  assert.match(read('sw.js'), /new URL\("index.html", SCOPE\)/);
});
test('Pages build rejects credential-bearing or unsafe API URLs', () => {
  for (const API_BASE_URL of ['http://example.com', 'https://user:password@example.com', 'https://example.com?key=secret']) {
    assert.throws(() => execFileSync(process.execPath, ['scripts/build-pages.js'], {
      cwd: root, env: { ...process.env, API_BASE_URL }, stdio: 'pipe',
    }));
  }
});
