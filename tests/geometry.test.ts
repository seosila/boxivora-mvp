import assert from 'node:assert/strict';
import test from 'node:test';
import { geometryVolume } from '../src/lib/geometry.ts';

test('cylinder radius and diameter agree across mixed units', () => {
  const diameter = geometryVolume('cylinder', [{ value: 12, unit: 'in' }, { value: 2, unit: 'ft' }], true, 'ft');
  const radius = geometryVolume('cylinder', [{ value: 0.5, unit: 'ft' }, { value: 24, unit: 'in' }], false, 'ft');
  assert.deepEqual(diameter, radius);
  assert.ok(diameter && Math.abs(diameter.converted - Math.PI / 2) < 1e-12);
});

test('sphere and cone respect the requested cubic unit', () => {
  const sphere = geometryVolume('sphere', [{ value: 6, unit: 'in' }], true, 'in');
  const cone = geometryVolume('cone', [{ value: 10, unit: 'cm' }, { value: 12, unit: 'cm' }], true, 'cm');
  assert.ok(sphere && Math.abs(sphere.converted - 36 * Math.PI) < 1e-10);
  assert.ok(cone && Math.abs(cone.converted - 100 * Math.PI) < 1e-10);
});

test('rectangular prism converts three mixed lengths before multiplying', () => {
  const prism = geometryVolume('prism', [{ value: 24, unit: 'in' }, { value: 1, unit: 'ft' }, { value: 18, unit: 'in' }], false, 'in');
  assert.ok(prism && Math.abs(prism.converted - 5184) < 1e-9);
  assert.equal(prism.cubicFeet, 3);
});

test('rejects invalid dimensions and out-of-range results', () => {
  assert.equal(geometryVolume('cylinder', [{ value: 1, unit: 'ft' }], false, 'ft'), null);
  assert.equal(geometryVolume('sphere', [{ value: 0, unit: 'ft' }], false, 'ft'), null);
  assert.equal(geometryVolume('sphere', [{ value: -1, unit: 'ft' }], false, 'ft'), null);
  assert.equal(geometryVolume('sphere', [{ value: Number.MAX_VALUE, unit: 'ft' }], false, 'ft'), null);
});
