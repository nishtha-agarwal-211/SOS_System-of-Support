import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);
const { copyBackupToClipboard } = require('../node_modules/.tmp/test-dist/components/clipboardBackup.js');
const backup = Buffer.from(JSON.stringify({ syntheticBackup: 'sample'.repeat(30) })).toString('base64');

test('clipboard success is reported only after the pending write resolves', async () => {
  let resolveWrite;
  const pendingWrite = new Promise(resolve => { resolveWrite = resolve; });
  let written;
  let settled = false;
  const resultPromise = copyBackupToClipboard(backup, {
    writeText(text) {
      written = text;
      return pendingWrite;
    },
  }).then(result => {
    settled = true;
    return result;
  });

  // A pending clipboard operation must not produce a success result yet.
  assert.equal(written, backup);
  await Promise.resolve();
  assert.equal(settled, false);

  resolveWrite();
  const result = await resultPromise;
  assert.equal(result.copied, true);
  assert.ok(result.lines.includes('Backup configuration copied to system clipboard.'));
  assert.ok(result.lines.includes(`Data block: ${backup.substring(0, 45)}...`));
});

test('clipboard denial reports failure and returns the complete backup code', async () => {
  const result = await copyBackupToClipboard(backup, {
    writeText: async () => { throw new DOMException('Permission denied', 'NotAllowedError'); },
  });
  assert.equal(result.copied, false);
  assert.ok(result.lines.some(line => line.startsWith('Error:')));
  assert.ok(result.lines.includes(backup));
  assert.ok(!result.lines.some(line => line.includes('copied to system clipboard.')));
});

test('unavailable clipboard and synchronous write failures use the same manual fallback', async () => {
  const withoutClipboard = await copyBackupToClipboard(backup, undefined);
  const synchronousFailure = await copyBackupToClipboard(backup, {
    writeText() { throw new Error('Clipboard inaccessible'); },
  });
  assert.equal(withoutClipboard.copied, false);
  assert.ok(withoutClipboard.lines.includes(backup));
  assert.deepEqual(synchronousFailure, withoutClipboard);
});
