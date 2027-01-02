import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const require = createRequire(import.meta.url);
const { resources: builtInResources } = require('../node_modules/.tmp/test-dist/data/resources.js');
const { ResourceDetail } = require('../node_modules/.tmp/test-dist/components/views/ResourceDetail.js');

const noop = () => {};

function renderDetailMarkup(resource, resourcesProp) {
  const props = {
    resource,
    isFav: false,
    emergencyMode: false,
    onBack: noop,
    onToggleFavorite: noop,
    onShare: noop,
    onReport: noop,
    showNotification: noop,
  };
  if (resourcesProp !== undefined) {
    props.resources = resourcesProp;
  }
  return renderToStaticMarkup(createElement(ResourceDetail, props));
}

function extractMapInfo(html) {
  const labelMatch = html.match(/role="img"\s+aria-label="([^"]+)"/);
  assert.ok(labelMatch, 'Expected AsciiMap with role="img" and aria-label');
  const ariaLabel = labelMatch[1];

  const rows = [];
  const rowRegex = /<div aria-hidden="true" class="flex">([\s\S]*?)<\/div>/g;
  let rowMatch;
  while ((rowMatch = rowRegex.exec(html)) !== null) {
    const cells = [];
    const cellRegex = /<span[^>]*>([^<]*)<\/span>/g;
    let cellMatch;
    while ((cellMatch = cellRegex.exec(rowMatch[1])) !== null) {
      cells.push(cellMatch[1]);
    }
    rows.push(cells);
  }
  assert.equal(rows.length, 10, 'Expected 10-row AsciiMap grid');

  const selectedCells = [];
  const otherCells = [];
  rows.forEach((row, y) => {
    row.forEach((cell, x) => {
      if (cell === '●') selectedCells.push({ x, y });
      if (cell === '▣') otherCells.push({ x, y });
    });
  });

  return { ariaLabel, rows, selectedCells, otherCells };
}

test('user-added resource with coordinates is highlighted and selected on AsciiMap', () => {
  const userResource = {
    id: 'local-1700000000001',
    name: 'Neighborhood Relief Kitchen',
    city: 'Bangalore',
    type: 'food',
    address: 'Indiranagar 100ft Rd, Bangalore',
    phone: '+91 80 1234 5678',
    hours: '24 Hours',
    services: ['Community Submission'],
    languages: ['English', 'Kannada'],
    last_updated: '2027-01-02',
    coordinates: { x: 6, y: 6 },
  };

  const combined = [userResource, ...builtInResources];
  const bangaloreBuiltInCount = builtInResources.filter(r => r.city === 'Bangalore').length;
  const { ariaLabel, selectedCells } = extractMapInfo(renderDetailMarkup(userResource, combined));

  assert.equal(
    ariaLabel,
    `Area scan: ${bangaloreBuiltInCount + 1} resources. Selected: ${userResource.name}.`,
  );
  assert.equal(selectedCells.length, 1, 'Expected selected ● marker to render on the map');
  // Bangalore built-in coordinates are within [4..5] x [4..5], so (6, 6) is the max corner (19, 9).
  assert.deepEqual(selectedCells[0], { x: 19, y: 9 });
});

test('user-added resource without coordinates is selected in AsciiMap aria-label', () => {
  const submittedResource = {
    id: 'local-1700000000002',
    name: 'Community Night Shelter',
    city: 'Mumbai',
    type: 'shelter',
    address: 'Near Dadar West, Mumbai',
    phone: '022-5555-1234',
    hours: 'Check with contact',
    services: ['Community Submission'],
    languages: ['Local'],
    last_updated: '2027-01-02',
  };

  const nonDemoBuiltIn = builtInResources.filter(r => !r.name.startsWith('[Demo]'));
  const mumbaiCount = nonDemoBuiltIn.filter(r => r.city === 'Mumbai').length;
  const { ariaLabel } = extractMapInfo(
    renderDetailMarkup(submittedResource, [submittedResource, ...nonDemoBuiltIn]),
  );

  assert.equal(
    ariaLabel,
    `Area scan: ${mumbaiCount + 1} resources. Selected: ${submittedResource.name}.`,
  );
});

test('AsciiMap filters out other cities so their coordinates do not stretch the active city bounding box', () => {
  const activeResource = {
    id: 'b-test-selected',
    name: 'Active Bangalore Clinic',
    city: 'Bangalore',
    type: 'hospital',
    address: 'MG Road, Bangalore',
    phone: '080-1111',
    hours: '24 Hours',
    services: ['Emergency'],
    languages: ['English'],
    last_updated: '2027-01-02',
    coordinates: { x: 5, y: 5 },
  };
  const sameCityPeer = {
    ...activeResource,
    id: 'b-test-peer',
    name: 'Peer Bangalore Clinic',
    coordinates: { x: 4, y: 4 },
  };
  const otherCityMin = {
    ...activeResource,
    id: 'd-test-min',
    name: 'Far Delhi Corner Min',
    city: 'Delhi',
    coordinates: { x: 0, y: 0 },
  };
  const otherCityMax = {
    ...activeResource,
    id: 'd-test-max',
    name: 'Far Delhi Corner Max',
    city: 'Delhi',
    coordinates: { x: 10, y: 10 },
  };

  const { ariaLabel, selectedCells, otherCells } = extractMapInfo(
    renderDetailMarkup(activeResource, [activeResource, sameCityPeer, otherCityMin, otherCityMax]),
  );

  assert.equal(ariaLabel, `Area scan: 2 resources. Selected: ${activeResource.name}.`);
  // With Delhi's (0,0) and (10,10) excluded, Bangalore spans [4..5] x [4..5], so (5,5) maps to (19,9)
  // and (4,4) maps to (0,0). If Delhi leaked in, (5,5) would be near the center (9,4).
  assert.deepEqual(selectedCells, [{ x: 19, y: 9 }]);
  assert.deepEqual(otherCells, [{ x: 0, y: 0 }]);
});

test('viewing a built-in resource includes same-city userResources and excludes other-city userResources', () => {
  const builtInBangalore = builtInResources.find(r => r.city === 'Bangalore' && r.coordinates);
  assert.ok(builtInBangalore, 'Expected a built-in Bangalore resource with coordinates');

  const sameCityUser = {
    id: 'local-blr-1',
    name: 'Local Bangalore Pantry',
    city: 'Bangalore',
    type: 'food',
    address: 'Koramangala, Bangalore',
    phone: '080-2222',
    hours: '9:00 AM - 5:00 PM',
    services: ['Meals'],
    languages: ['English'],
    last_updated: '2027-01-02',
    coordinates: { x: 8, y: 8 },
  };
  const otherCityUser = {
    ...sameCityUser,
    id: 'local-del-1',
    name: 'Local Delhi Pantry',
    city: 'Delhi',
    coordinates: { x: 0, y: 0 },
  };

  const bangaloreCount = builtInResources.filter(r => r.city === 'Bangalore').length;
  const { ariaLabel, selectedCells, otherCells } = extractMapInfo(
    renderDetailMarkup(builtInBangalore, [sameCityUser, otherCityUser, ...builtInResources]),
  );

  assert.equal(
    ariaLabel,
    `Area scan: ${bangaloreCount + 1} resources. Selected: ${builtInBangalore.name}.`,
  );
  assert.equal(selectedCells.length, 1);
  // Same-city user resource at (8, 8) is the max coordinate in Bangalore, rendered at (19, 9).
  assert.ok(otherCells.some(cell => cell.x === 19 && cell.y === 9));
});

test('ResourceDetail still filters to active city and keeps the selected user resource when resources prop is omitted', () => {
  const userResource = {
    id: 'local-fallback-1',
    name: 'Standalone Local Resource',
    city: 'Hyderabad',
    type: 'food',
    address: 'Banjara Hills, Hyderabad',
    phone: '040-3333',
    hours: '24 Hours',
    services: ['Meals'],
    languages: ['Telugu', 'English'],
    last_updated: '2027-01-02',
    coordinates: { x: 8, y: 8 },
  };

  const hyderabadCount = builtInResources.filter(r => r.city === 'Hyderabad').length;
  const { ariaLabel, selectedCells } = extractMapInfo(renderDetailMarkup(userResource));

  assert.equal(
    ariaLabel,
    `Area scan: ${hyderabadCount + 1} resources. Selected: ${userResource.name}.`,
  );
  assert.deepEqual(selectedCells, [{ x: 19, y: 9 }]);
});
