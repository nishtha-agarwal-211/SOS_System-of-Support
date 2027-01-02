import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);
const { parseStoredArray } = require('../node_modules/.tmp/test-dist/utils/parseStoredArray.js');

test('invalid or non-array stored values fall back to an empty array', () => {
  for (const value of [null, '', '{', 'null', '{}', '123', '"text"', 'true']) {
    assert.deepEqual(parseStoredArray(value), []);
  }
});

test('stored arrays are preserved', () => {
  assert.deepEqual(parseStoredArray('["a","b"]'), ['a', 'b']);
  assert.deepEqual(parseStoredArray('[{"id":"r1"}]'), [{ id: 'r1' }]);
});
