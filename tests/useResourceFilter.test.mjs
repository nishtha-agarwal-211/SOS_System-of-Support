import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);
const { filterResources } = require('../node_modules/.tmp/test-dist/hooks/useResourceFilter.js');

const baseOptions = {
  selectedCity: 'Mumbai',
  selectedType: 'education',
  searchQuery: '',
  emergencyMode: false,
  filterOpenNow: false,
  filterLanguage: 'All',
  showSavedOnly: false,
  showDemoResources: false,
  transportMode: 'walking',
  favorites: [],
  userResources: [],
  isActive: true,
};

test('emergencyMode includes urgent/emergency resources across all categories sorted by priority and is_emergency', () => {
  const results = filterResources({
    ...baseOptions,
    selectedCity: 'Mumbai',
    selectedType: 'education',
    emergencyMode: true,
  });

  const ids = results.map(r => r.id);
  const types = new Set(results.map(r => r.type));

  assert.ok(types.has('hospital'), 'expected hospital resources in emergency mode');
  assert.ok(types.has('police'), 'expected police resources in emergency mode');
  assert.ok(types.has('food'), 'expected food resources in emergency mode');
  assert.ok(types.has('shelter'), 'expected shelter resources in emergency mode');

  // High priority items (m-h-1, m-p-1) appear before non-High emergency items (m-f-1, m-s-1)
  // which in turn appear before non-emergency items (m-f-2)
  assert.deepEqual(ids.slice(0, 2), ['m-h-1', 'm-p-1']);
  assert.ok(ids.indexOf('m-f-1') < ids.indexOf('m-f-2'));
  assert.ok(ids.indexOf('m-s-1') < ids.indexOf('m-f-2'));
  assert.ok(results.every(r => r.city === 'Mumbai'));
});

test('emergencyMode spans categories across volunteer selection and whitespace searchQuery', () => {
  const delhi = filterResources({
    ...baseOptions,
    selectedCity: 'Delhi',
    selectedType: 'volunteer',
    searchQuery: '   ',
    emergencyMode: true,
  });

  assert.equal(delhi[0].id, 'd-f-1');
  assert.ok(delhi.some(r => r.type === 'volunteer'));
  assert.ok(delhi.some(r => r.type === 'education'));
});

test('emergencyMode preserves explicit searchQuery filtering', () => {
  const results = filterResources({
    ...baseOptions,
    selectedCity: 'Mumbai',
    selectedType: 'education',
    searchQuery: 'food',
    emergencyMode: true,
  });

  assert.deepEqual(results.map(r => r.id), ['m-f-1', 'm-f-2']);
});

test('emergencyMode preserves showSavedOnly filtering while keeping urgency sort', () => {
  const results = filterResources({
    ...baseOptions,
    selectedCity: 'Mumbai',
    selectedType: 'education',
    emergencyMode: true,
    showSavedOnly: true,
    favorites: ['m-f-2', 'm-h-1'],
  });

  assert.deepEqual(results.map(r => r.id), ['m-h-1', 'm-f-2']);
});

test('normal mode still restricts to selectedType and ignores emergency sort', () => {
  const results = filterResources({
    ...baseOptions,
    selectedCity: 'Delhi',
    selectedType: 'education',
    emergencyMode: false,
  });

  assert.deepEqual(results.map(r => r.id), ['d-e-1']);
});

test('inactive filter returns empty list even in emergencyMode', () => {
  const results = filterResources({
    ...baseOptions,
    emergencyMode: true,
    isActive: false,
  });

  assert.deepEqual(results, []);
});

test('emergencyMode includes user-added urgent resources from other categories', () => {
  const results = filterResources({
    ...baseOptions,
    selectedCity: 'Delhi',
    selectedType: 'education',
    emergencyMode: true,
    userResources: [
      {
        id: 'user-hosp-1',
        name: 'Community Trauma Aid',
        city: 'Delhi',
        type: 'hospital',
        address: 'AIIMS Road, Delhi',
        phone: '108',
        hours: '24 Hours',
        services: ['Emergency'],
        languages: ['Hindi', 'English'],
        last_updated: '2026-12-30',
        is_emergency: true,
        priority: 'High',
      },
    ],
  });

  assert.equal(results[0].id, 'user-hosp-1');
  assert.equal(results[1].id, 'd-f-1');
});
