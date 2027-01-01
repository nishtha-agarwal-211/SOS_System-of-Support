import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const publicFile = (path) => new URL(`public${path}`, root);

const manifest = JSON.parse(readFileSync(publicFile('/manifest.json'), 'utf8'));

// Runs the real service worker's install handler and returns the URLs it pre-caches.
async function getPrecachedUrls() {
  const listeners = {};
  let urls = [];
  let installed;
  vm.runInNewContext(readFileSync(publicFile('/sw.js'), 'utf8'), {
    self: {
      addEventListener: (type, listener) => { listeners[type] = listener; },
      skipWaiting: () => {},
    },
    caches: {
      open: async () => ({ addAll: async (list) => { urls = [...list]; } }),
    },
  });
  listeners.install({ waitUntil: (promise) => { installed = promise; } });
  await installed;
  return urls;
}

// Width and height are stored at fixed offsets in a PNG's IHDR chunk.
function getPngSize(path) {
  const png = readFileSync(publicFile(path));
  assert.equal(png.toString('latin1', 1, 4), 'PNG', `${path} is not a PNG file`);
  return `${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`;
}

test('manifest provides 192x192 and 512x512 PNG icons that match their declared size', () => {
  const pngIcons = manifest.icons.filter((icon) => icon.type === 'image/png');
  for (const icon of pngIcons) {
    assert.equal(getPngSize(icon.src), icon.sizes, `${icon.src}: wrong size in manifest`);
  }
  const sizes = pngIcons.map((icon) => icon.sizes);
  assert.ok(sizes.includes('192x192'), 'missing 192x192 PNG icon');
  assert.ok(sizes.includes('512x512'), 'missing 512x512 PNG icon');
});

test('service worker pre-caches every manifest icon', async () => {
  const precached = await getPrecachedUrls();
  for (const icon of manifest.icons) {
    assert.ok(precached.includes(icon.src), `${icon.src} is not pre-cached`);
  }
});

// cache.addAll() rejects if any request fails, which would stop the service worker from installing.
test('every pre-cached URL exists', async () => {
  for (const url of await getPrecachedUrls()) {
    const isPage = url === '/' || url === '/index.html';
    assert.ok(existsSync(isPage ? new URL('index.html', root) : publicFile(url)), `${url} does not exist`);
  }
});
