import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);
const { cities, resources } = require('../node_modules/.tmp/test-dist/data/resources.js');

const VALID_TYPES = new Set([
  'food',
  'shelter',
  'education',
  'hospital',
  'police',
  'phc',
  'ngo',
  'volunteer',
]);

const VALID_CITIES = new Set(cities);
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

test('resources list is non-empty and has unique IDs', () => {
  assert.ok(resources.length > 0, 'resources array should not be empty');
  const seenIds = new Set();
  for (const resource of resources) {
    assert.ok(resource.id.trim().length > 0, 'resource.id must be non-empty');
    assert.equal(seenIds.has(resource.id), false, `Duplicate resource id: ${resource.id}`);
    seenIds.add(resource.id);
  }
});

test('every resource has valid required fields, city, type, and ISO last_updated date', () => {
  for (const resource of resources) {
    assert.ok(resource.name.trim().length > 0, `${resource.id}: name must be non-empty`);
    assert.ok(VALID_CITIES.has(resource.city), `${resource.id}: invalid city "${resource.city}"`);
    assert.ok(VALID_TYPES.has(resource.type), `${resource.id}: invalid type "${resource.type}"`);
    assert.ok(resource.address.trim().length > 0, `${resource.id}: address must be non-empty`);
    assert.ok(resource.phone.trim().length > 0, `${resource.id}: phone must be non-empty`);
    assert.ok(resource.hours.trim().length > 0, `${resource.id}: hours must be non-empty`);
    assert.ok(
      Array.isArray(resource.services) && resource.services.length > 0,
      `${resource.id}: services must be a non-empty array`,
    );
    assert.ok(
      Array.isArray(resource.languages) && resource.languages.length > 0,
      `${resource.id}: languages must be a non-empty array`,
    );
    assert.match(
      resource.last_updated,
      ISO_DATE_RE,
      `${resource.id}: last_updated "${resource.last_updated}" must be YYYY-MM-DD`,
    );
    const parsedDate = new Date(`${resource.last_updated}T00:00:00Z`);
    assert.equal(
      Number.isNaN(parsedDate.getTime()),
      false,
      `${resource.id}: last_updated "${resource.last_updated}" is not a valid calendar date`,
    );
  }
});

test('optional coordinates stay within the 0-10 ASCII map bounds', () => {
  for (const resource of resources) {
    if (!resource.coordinates) continue;
    const { x, y } = resource.coordinates;
    assert.ok(x >= 0 && x <= 10, `${resource.id}: coordinates.x (${x}) out of 0-10 range`);
    assert.ok(y >= 0 && y <= 10, `${resource.id}: coordinates.y (${y}) out of 0-10 range`);
  }
});
