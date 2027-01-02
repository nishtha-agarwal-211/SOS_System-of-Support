import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const require = createRequire(import.meta.url);
const { resources } = require('../node_modules/.tmp/test-dist/data/resources.js');
const {
  getFreshnessIndicator,
  getVisibleResources,
  inferTypeFromQuery,
  isOpenNow,
  parseTransportMinutes,
  useResourceFilter,
} = require('../node_modules/.tmp/test-dist/hooks/useResourceFilter.js');

test('CLI and console start with local entries and respect the demo toggle', () => {
  const local = { ...resources[0], id: 'local', name: 'Test Kitchen' };
  const demo = { ...local, id: 'local-demo', name: '[Demo] Test Bakery' };
  const userResources = [local, demo];
  const ordinary = resources.filter(r => !r.name.startsWith('[Demo]'));

  assert.deepEqual(getVisibleResources(userResources, false), [local, ...ordinary]);
  assert.deepEqual(getVisibleResources(userResources, true), [local, demo, ...resources]);
  assert.deepEqual(getVisibleResources(userResources, false), [local, ...ordinary]);
  assert.deepEqual(userResources, [local, demo]);
});

test('natural-language keywords infer a resource type without matching case', () => {
  assert.equal(inferTypeFromQuery('I need FOOD near Dadar'), 'food');
  assert.equal(inferTypeFromQuery('Looking for a shelter'), 'shelter');
  assert.equal(inferTypeFromQuery('I would like to donate'), 'volunteer');
  assert.equal(inferTypeFromQuery('Dadar'), null);
  assert.equal(inferTypeFromQuery(''), null);
});

// Exercise the actual hook using React's server renderer. The filter runs
// synchronously in useMemo, so no browser or extra test dependency is needed.
function matchingIds(searchQuery, overrides = {}) {
  let ids;
  function SearchResults() {
    const { filteredResources } = useResourceFilter({
      selectedCity: 'Mumbai',
      selectedType: null,
      searchQuery,
      emergencyMode: false,
      filterOpenNow: false,
      filterLanguage: 'All',
      showSavedOnly: false,
      showDemoResources: false,
      transportMode: 'walking',
      favorites: [],
      userResources: [],
      isActive: true,
      ...overrides,
    });
    ids = filteredResources.map(resource => resource.id);
    return null;
  }
  renderToStaticMarkup(createElement(SearchResults));
  return ids;
}

test('address-only search matches a Mumbai resource case-insensitively', () => {
  assert.equal(inferTypeFromQuery('dAdAr'), null);
  const ids = matchingIds('dAdAr');
  assert.ok(ids.includes('m-f-1'));
  assert.ok(!ids.includes('m-f-2'));
  assert.ok(!matchingIds('dAdAr', { selectedCity: 'Delhi' }).includes('m-f-1'));
  assert.ok(!matchingIds('dAdAr', { selectedType: 'hospital' }).includes('m-f-1'));
});

test('address-only search includes matching user-added resources', () => {
  const resource = {
    id: 'user-test-address',
    name: 'Test Community Centre',
    city: 'Mumbai',
    type: 'food',
    address: 'Maple Junction, Mumbai',
    phone: '000',
    hours: 'By appointment',
    services: ['Meals'],
    languages: ['English'],
    last_updated: '2026-01-01',
  };
  const options = { userResources: [resource] };
  assert.equal(inferTypeFromQuery('Maple Junction'), null);
  assert.deepEqual(matchingIds('Maple Junction', options), [resource.id]);
  assert.deepEqual(matchingIds('no such location xyz', options), []);
});

function checkHours(t, hours, cases) {
  t.mock.timers.enable({ apis: ['Date'] });
  for (const [hour, minute, expected] of cases) {
    // Use local time, as the filter reads local hours rather than UTC hours.
    t.mock.timers.setTime(new Date(2026, 0, 15, hour, minute).getTime());
    assert.equal(isOpenNow(hours), expected, `${hours} at ${hour}:${minute}`);
  }
}

test('standard hours include opening and exclude closing, including noon', (t) => {
  checkHours(t, '9:30 AM - 12:00 PM', [
    [9, 29, false],
    [9, 30, true],
    [11, 59, true],
    [12, 0, false],
  ]);
});

test('split hours include both ranges but not the gap', (t) => {
  checkHours(t, '10:00 AM - 2:00 PM, 6:00 PM - 8:00 PM', [
    [11, 0, true],
    [15, 0, false],
    [18, 0, true],
  ]);
});

test('overnight hours stay open through midnight and end in the morning', (t) => {
  checkHours(t, '10:00 PM - 6:00 AM', [
    [21, 59, false],
    [22, 0, true],
    [0, 0, true],
    [5, 59, true],
    [6, 0, false],
  ]);
});

test('all-day hours are open but empty or unparseable hours are not', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date(2026, 0, 15, 3) });
  assert.equal(isOpenNow('24 Hours'), true);
  assert.equal(isOpenNow('By appointment'), false);
  assert.equal(isOpenNow('Morning - Evening'), false);
  assert.equal(isOpenNow(''), false);
});

test('freshness preserves inclusive 30- and 90-day boundaries', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-04-01T00:00:00Z') });
  assert.equal(getFreshnessIndicator('2026-03-02').emoji, '🟢'); // 30 days
  assert.equal(getFreshnessIndicator('2026-03-01').emoji, '🟡'); // 31 days
  assert.equal(getFreshnessIndicator('2026-01-01').emoji, '🟡'); // 90 days
  assert.equal(getFreshnessIndicator('2025-12-31').emoji, '🔴'); // 91 days
});

test('unknown transport durations sort after known minutes', () => {
  assert.equal(parseTransportMinutes('15 min'), 15);
  assert.equal(parseTransportMinutes('0 min'), 0);
  for (const unknown of ['N/A', 'Varies', '', undefined]) {
    assert.equal(parseTransportMinutes(unknown), 9999, String(unknown));
  }
});
