import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const require = createRequire(import.meta.url);
const { useLocalStorage } = require('../node_modules/.tmp/test-dist/hooks/useLocalStorage.js');

function createStorage(initialEntries = {}) {
  const store = new Map(Object.entries(initialEntries));
  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, String(value));
    },
    removeItem(key) {
      store.delete(key);
    },
    clear() {
      store.clear();
    },
  };
}

function runExportWithStorage(initialEntries) {
  const previousDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    value: createStorage(initialEntries),
    configurable: true,
    writable: true,
  });
  try {
    let encoded = '';
    function Harness() {
      const { exportBackup } = useLocalStorage();
      encoded = exportBackup();
      return null;
    }
    renderToStaticMarkup(createElement(Harness));
    return encoded;
  } finally {
    if (previousDescriptor) {
      Object.defineProperty(globalThis, 'localStorage', previousDescriptor);
    } else {
      delete globalThis.localStorage;
    }
  }
}

function decodeBackup(encoded) {
  assert.ok(encoded.length > 0, 'Expected non-empty base64 backup string');
  return JSON.parse(decodeURIComponent(atob(encoded)));
}

test('exportBackup preserves valid favorites, userResources, analytics, and reports', () => {
  const userResource = { id: 'local-1', name: 'Community Pantry', city: 'Mumbai' };
  const analytics = { searches: 3, views: 7, favorites: 1, emergency: 0 };
  const reports = [{ resource: 'Seva Food Point', issue: 'Updated hours', timestamp: '2027-01-02T00:00:00.000Z' }];

  const encoded = runExportWithStorage({
    crf_consent: 'true',
    crf_favorites: JSON.stringify(['m-f-1']),
    crf_user_resources: JSON.stringify([userResource]),
    crf_analytics: JSON.stringify(analytics),
    crf_reports: JSON.stringify(reports),
  });

  assert.deepEqual(decodeBackup(encoded), {
    favorites: ['m-f-1'],
    userResources: [userResource],
    hasConsented: true,
    analytics,
    reports,
  });
});

test('exportBackup falls back to {} when crf_analytics contains malformed JSON', () => {
  const reports = [{ resource: 'Asha Shelter Trust', issue: 'Closed', timestamp: '2027-01-02T00:00:00.000Z' }];
  const encoded = runExportWithStorage({
    crf_consent: 'true',
    crf_favorites: JSON.stringify(['m-f-1', 'm-s-1']),
    crf_user_resources: JSON.stringify([{ id: 'local-2', name: 'Local Kitchen' }]),
    crf_analytics: '{bad-json',
    crf_reports: JSON.stringify(reports),
  });

  assert.deepEqual(decodeBackup(encoded), {
    favorites: ['m-f-1', 'm-s-1'],
    userResources: [{ id: 'local-2', name: 'Local Kitchen' }],
    hasConsented: true,
    analytics: {},
    reports,
  });
});

test('exportBackup falls back to [] when crf_reports contains malformed JSON', () => {
  const analytics = { searches: 2, views: 4, favorites: 0, emergency: 1 };
  const encoded = runExportWithStorage({
    crf_consent: 'true',
    crf_favorites: JSON.stringify(['m-f-1']),
    crf_user_resources: JSON.stringify([]),
    crf_analytics: JSON.stringify(analytics),
    crf_reports: '[bad-json',
  });

  assert.deepEqual(decodeBackup(encoded), {
    favorites: ['m-f-1'],
    userResources: [],
    hasConsented: true,
    analytics,
    reports: [],
  });
});

test('exportBackup falls back cleanly when stored analytics or reports have unexpected JSON types', () => {
  const encoded = runExportWithStorage({
    crf_consent: 'true',
    crf_favorites: JSON.stringify(['m-f-2']),
    crf_user_resources: JSON.stringify([{ id: 'local-3', name: 'Water Booth' }]),
    crf_analytics: JSON.stringify(['not', 'an', 'object']),
    crf_reports: JSON.stringify({ not: 'an array' }),
  });

  assert.deepEqual(decodeBackup(encoded), {
    favorites: ['m-f-2'],
    userResources: [{ id: 'local-3', name: 'Water Booth' }],
    hasConsented: true,
    analytics: {},
    reports: [],
  });
});
