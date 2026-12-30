import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const cli = fileURLToPath(new URL('./review.mjs', import.meta.url));
const pixel = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

function setup(t) {
  const dir = mkdtempSync(join(tmpdir(), 'game-review-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return {
    dir,
    run: (...args) => spawnSync(process.execPath, [cli, ...args], { cwd: dir, encoding: 'utf8' })
  };
}

test('packs local captures into a standalone sheet without exposing source paths', t => {
  const { dir, run } = setup(t);
  const path = join(dir, "cloud & fox's.png");
  writeFileSync(path, Buffer.from(pixel, 'base64'));
  const result = run(path, path, '--out', 'shots.html');
  assert.equal(result.status, 0, result.stderr);
  const html = readFileSync(join(dir, 'shots.html'), 'utf8');
  assert.equal(html.split('data:image/png;base64,' + pixel).length, 3);
  assert.ok(!html.includes(dir));
  assert.ok(html.includes('cloud &#38; fox&#39;s.png'));
});

test('preserves existing output and abandons the sheet if any input is invalid', t => {
  const { dir, run } = setup(t);
  writeFileSync(join(dir, 'good.png'), Buffer.from(pixel, 'base64'));
  writeFileSync(join(dir, 'bad.png'), '<svg/>');
  assert.equal(run('good.png', 'bad.png').status, 1);
  assert.equal(run('good.png').status, 0);
  const path = join(dir, 'review.html');
  const before = readFileSync(path, 'utf8');
  assert.equal(run('good.png', 'good.png').status, 1);
  assert.equal(readFileSync(path, 'utf8'), before);
});
