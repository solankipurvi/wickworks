import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';

test('production service binds assigned PORT, serves app and health, protects secrets, and shuts down', async () => {
  const child = spawn(process.execPath, ['backend/server.js'], {
    env: { ...process.env, PORT: '0', NODE_ENV: 'production', GROQ_API_KEY: '' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const startup = new Promise((resolve, reject) => {
    let output = '';
    child.stdout.on('data', chunk => {
      output += chunk;
      const match = output.match(/http:\/\/localhost:(\d+)/);
      if (match) resolve(`http://127.0.0.1:${match[1]}`);
    });
    child.once('error', reject);
    child.once('exit', code => reject(new Error(`Server exited before readiness: ${code}`)));
  });
  const timeout = setTimeout(() => child.kill('SIGKILL'), 15000);
  try {
    const base = await startup;
    const health = await fetch(`${base}/healthz`);
    assert.equal(health.status, 200);
    assert.deepEqual(await health.json(), { status: 'ok', service: 'wickworks' });
    const head = await fetch(`${base}/healthz`, { method: 'HEAD' });
    assert.equal(head.status, 200);
    assert.equal(await head.text(), '');
    assert.equal(head.headers.get('cache-control'), 'no-store');
    assert.equal((await fetch(`${base}/`)).status, 200);
    assert.match(await (await fetch(`${base}/app.js`)).text(), /from "\.\/shared\/catalog\.js"/);
    assert.match(await (await fetch(`${base}/shared/catalog.js`)).text(), /APPLIANCES/);
    assert.equal((await fetch(`${base}/assets/lantern.svg`)).status, 200);
    assert.equal((await fetch(`${base}/backend/server.js`)).status, 404);
    assert.equal((await fetch(`${base}/.env`)).status, 404);
    assert.equal((await fetch(`${base}/render.yaml`)).status, 404);
    assert.deepEqual(await (await fetch(`${base}/api/models`)).json(), { configured: false, models: [] });
    const exited = once(child, 'exit');
    child.kill('SIGTERM');
    assert.equal((await exited)[0], 0);
  } finally {
    clearTimeout(timeout);
    if (child.exitCode === null) child.kill('SIGKILL');
  }
});
