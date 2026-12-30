import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculatePolygonAreaSqM,
  calculatePolylineLengthMeters,
  createDefaultPlan,
  exportPlanAsGeoJson,
  formatArea,
  formatCoords,
  formatDistance,
  haversineDistanceMeters,
} from './tacticalMapMath';

test('haversineDistanceMeters computes accurate urban distances', () => {
  const zero = haversineDistanceMeters({ lat: 13.7563, lng: 100.5018 }, { lat: 13.7563, lng: 100.5018 });
  assert.equal(zero, 0);

  // ~0.001 deg latitude is roughly 111.2 m
  const north111 = haversineDistanceMeters({ lat: 13.756, lng: 100.501 }, { lat: 13.757, lng: 100.501 });
  assert.ok(north111 > 105 && north111 < 118, `expected ~111m, got ${north111}`);
});

test('calculatePolylineLengthMeters sums segments cleanly', () => {
  assert.equal(calculatePolylineLengthMeters([]), 0);
  assert.equal(calculatePolylineLengthMeters([{ lat: 13.75, lng: 100.5 }]), 0);

  const length = calculatePolylineLengthMeters([
    { lat: 13.756, lng: 100.501 },
    { lat: 13.757, lng: 100.501 },
    { lat: 13.758, lng: 100.501 },
  ]);
  assert.ok(length > 215 && length < 230, `expected ~222m, got ${length}`);
});

test('calculatePolygonAreaSqM computes positive area for closed tactical box', () => {
  assert.equal(calculatePolygonAreaSqM([]), 0);
  assert.equal(
    calculatePolygonAreaSqM([
      { lat: 13.756, lng: 100.501 },
      { lat: 13.757, lng: 100.501 },
    ]),
    0
  );

  // Approx 111m x 108m square in Bangkok (~12,000 sq.m.)
  const area = calculatePolygonAreaSqM([
    { lat: 13.756, lng: 100.501 },
    { lat: 13.757, lng: 100.501 },
    { lat: 13.757, lng: 100.502 },
    { lat: 13.756, lng: 100.502 },
  ]);
  assert.ok(area > 10500 && area < 13500, `expected ~12000 sqm, got ${area}`);
});

test('formatDistance, formatArea, and formatCoords format Thai tactical readouts', () => {
  assert.equal(formatDistance(0), '0 ม.');
  assert.equal(formatDistance(148.6), '149 ม.');
  assert.equal(formatDistance(1250), '1.25 กม.');

  assert.equal(formatArea(450.2), '450 ตร.ม.');
  assert.equal(formatArea(3200), '2.00 ไร่');

  assert.equal(formatCoords({ lat: 13.756331, lng: 100.501765 }), '13.756331, 100.501765');
});

test('exportPlanAsGeoJson outputs valid GeoJSON FeatureCollection', () => {
  const plan = createDefaultPlan('Operation Test');
  plan.markers.push({
    id: 'm1',
    type: 'CMD',
    label: 'จุดรวมพล A',
    notes: 'ประตูฝั่งเหนือ',
    position: { lat: 13.7563, lng: 100.5018 },
    createdAt: '2026-12-30T00:00:00Z',
  });
  plan.paths.push({
    id: 'p1',
    label: 'แนวเข้าตี 1',
    kind: 'route',
    points: [
      { lat: 13.756, lng: 100.501 },
      { lat: 13.757, lng: 100.502 },
    ],
  });
  plan.zones.push({
    id: 'z1',
    label: 'โซนควบคุม',
    points: [
      { lat: 13.756, lng: 100.501 },
      { lat: 13.757, lng: 100.501 },
      { lat: 13.757, lng: 100.502 },
    ],
  });
  plan.circles.push({
    id: 'c1',
    label: 'รัศมี 100 ม.',
    center: { lat: 13.7563, lng: 100.5018 },
    radiusMeters: 100,
    kind: 'inner',
  });

  const parsed = JSON.parse(exportPlanAsGeoJson(plan)) as {
    type: string;
    name: string;
    features: { geometry: { type: string } }[];
  };

  assert.equal(parsed.type, 'FeatureCollection');
  assert.equal(parsed.name, 'Operation Test');
  assert.equal(parsed.features.length, 4);
  assert.deepEqual(
    parsed.features.map((f) => f.geometry.type),
    ['Point', 'LineString', 'Polygon', 'Point']
  );
});
