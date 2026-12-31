import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);
const { clearStoredData, decodeBackup, encodeBackup } = require('../node_modules/.tmp/test-dist-hooks/storageHelpers.js');

const base64 = (text) => btoa(encodeURIComponent(text));

test('a backup comes back exactly as it was saved', () => {
  const data = {
    favorites: ['mum-food-1'],
    userResources: [{ id: 'u1', name: 'रात का आश्रय · Night shelter 🛏️', phone: '+91 98765 43210' }],
    hasConsented: true,
    analytics: { searches: 2, views: 5, favorites: 1, emergency: 0 },
    reports: [{ resource: 'x', issue: 'closed', timestamp: '2027-01-01T00:00:00.000Z' }],
  };
  assert.deepEqual(decodeBackup(encodeBackup(data)), data);
  assert.deepEqual(decodeBackup(`  ${encodeBackup(data)}\n`), data, 'spaces around a pasted backup are fine');
});

test('a damaged backup is refused', () => {
  assert.throws(() => decodeBackup('not base64 at all!'));
  assert.throws(() => decodeBackup(base64('{"favorites": [')));
  assert.throws(() => decodeBackup(btoa('%E0%A4%A')));
});

test('a backup that is not an object is refused', () => {
  for (const json of ['null', '42', '"text"', 'true', '[1,2]']) {
    assert.equal(decodeBackup(base64(json)), null, json);
  }
});

test('turning storage off clears the stored data and nothing else', () => {
  const stored = new Map(
    ['crf_favorites', 'crf_analytics', 'crf_reports', 'crf_user_resources', 'crf_consent', 'other'].map((k) => [k, 'x']),
  );
  clearStoredData({ removeItem: (key) => stored.delete(key) });
  assert.deepEqual([...stored.keys()], ['crf_consent', 'other']);
});
