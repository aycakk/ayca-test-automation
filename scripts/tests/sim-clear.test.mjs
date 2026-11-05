// node --test scripts/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DATA_FOLDERS, GROUP_FOLDERS, clearServer, emptyContainer } from '../lib/sim-clear.mjs';

const METADATA = '.com.apple.mobile_container_manager.metadata.plist';

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'sim-clear-'));
const write = (dir, file, text = 'x') => {
  fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  fs.writeFileSync(path.join(dir, file), text);
};
// Every path under dir, folders with a trailing slash.
const listing = dir =>
  fs
    .readdirSync(dir, { recursive: true, withFileTypes: true })
    .map(entry => path.relative(dir, path.join(entry.parentPath, entry.name)) + (entry.isDirectory() ? '/' : ''))
    .sort();

// The server on a free port, with the token "t0ken".
const serve = async clear => {
  const server = clearServer(clear, 't0ken');
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  return { server, base: `http://127.0.0.1:${server.address().port}` };
};

test("a used data container goes back to a new install's folders, its metadata kept", async () => {
  const dir = tempDir();
  write(dir, METADATA, 'metadata');
  write(dir, 'Documents/notes.txt');
  write(dir, 'Library/Application Support/com.medifinder.dev/RCTAsyncLocalStorage_V1/manifest.json');
  write(dir, 'Library/Preferences/com.medifinder.dev.plist');
  write(dir, 'Library/Caches/com.medifinder.dev/Cache.db');
  write(dir, 'Library/SplashBoard/Snapshots/a.ktx');
  write(dir, 'SystemData/x');
  write(dir, 'tmp/instrument/y');
  await emptyContainer(dir, DATA_FOLDERS);
  assert.deepEqual(listing(dir), [
    METADATA,
    'Documents/',
    'Library/',
    'Library/Caches/',
    'Library/Preferences/',
    'SystemData/',
    'tmp/',
  ]);
  assert.equal(fs.readFileSync(path.join(dir, METADATA), 'utf8'), 'metadata');
});

test("an app group's container keeps only its Library folders", async () => {
  const dir = tempDir();
  write(dir, METADATA);
  write(dir, 'Library/Preferences/group.com.medifinder.dev.onesignal.plist');
  await emptyContainer(dir, GROUP_FOLDERS);
  assert.deepEqual(listing(dir), [METADATA, 'Library/', 'Library/Caches/', 'Library/Preferences/']);
});

test('a POST with the token clears; another path, method or token does not', async () => {
  let clears = 0;
  const { server, base } = await serve(async () => {
    clears += 1;
  });
  try {
    const done = await fetch(`${base}/clear/t0ken`, { method: 'POST' });
    assert.equal(done.status, 200);
    assert.equal((await done.json()).ok, true);
    assert.equal((await fetch(`${base}/clear/other`, { method: 'POST' })).status, 404);
    assert.equal((await fetch(`${base}/clear/t0ken`)).status, 404);
    assert.equal((await fetch(`${base}/`, { method: 'POST' })).status, 404);
    assert.equal(clears, 1);
  } finally {
    server.close();
  }
});

test('a clear that fails answers 500 with the reason, and the next one still runs', async () => {
  let calls = 0;
  const { server, base } = await serve(async () => {
    calls += 1;
    if (calls === 1) throw new Error('com.medifinder.dev did not stop');
  });
  try {
    const failed = await fetch(`${base}/clear/t0ken`, { method: 'POST' });
    assert.equal(failed.status, 500);
    assert.deepEqual(await failed.json(), { ok: false, error: 'com.medifinder.dev did not stop' });
    assert.equal((await fetch(`${base}/clear/t0ken`, { method: 'POST' })).status, 200);
  } finally {
    server.close();
  }
});

test('requests at the same time clear one after the other', async () => {
  let active = 0;
  let most = 0;
  const { server, base } = await serve(async () => {
    active += 1;
    most = Math.max(most, active);
    await new Promise(resolve => setTimeout(resolve, 30));
    active -= 1;
  });
  try {
    const answers = await Promise.all([1, 2, 3].map(() => fetch(`${base}/clear/t0ken`, { method: 'POST' })));
    assert.deepEqual(
      answers.map(answer => answer.status),
      [200, 200, 200],
    );
    assert.equal(most, 1);
  } finally {
    server.close();
  }
});
