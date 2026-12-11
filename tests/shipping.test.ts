import assert from 'node:assert/strict';
import test from 'node:test';
import { boxDimensions, boxPacking, dimensionalWeight, palletLoad, volumeIn } from '../src/lib/shipping.ts';

test('shipment and individual box volumes convert consistently', () => {
  assert.ok(Math.abs(volumeIn([60, 40, 50], 'cm', 'm', 10) - 1.2) < 1e-12);
  assert.equal(volumeIn([24, 12, 18], 'in', 'ft'), 3);
  assert.ok(Math.abs(volumeIn([24, 12, 18], 'in', 'in') - 5184) < 1e-9);
});

test('dimensional weight uses the selected rounding and the greater weight', () => {
  assert.deepEqual(dimensionalWeight([20, 15, 10], 139, 12), { dimensional: 3000 / 139, billable: 22 });
  assert.equal(dimensionalWeight([20, 15, 10], 139, 30.1).billable, 31);
  assert.equal(dimensionalWeight([20.1, 15, 10], 139, undefined, 'up').dimensional, 3150 / 139);
  assert.equal(dimensionalWeight([20.1, 15, 10], 139, undefined, 'nearest').dimensional, 3000 / 139);
});

test('box dimensions apply padding and walls on both sides', () => {
  assert.deepEqual(boxDimensions([10, 6, 4], 1, 0.125), { inside: [12, 8, 6], outside: [12.25, 8.25, 6.25] });
});

test('box packing finds a uniform rotation and applies a payload limit', () => {
  assert.equal(boxPacking([12, 10, 8], [4, 3, 2], true).packed, 36);
  assert.equal(boxPacking([12, 10, 8], [4, 3, 2], true, { each: 0.5, capacity: 15 }).packed, 30);
  assert.equal(boxPacking([4, 2, 2], [2, 2, 4], true).packed, 0);
  assert.equal(boxPacking([4, 2, 2], [2, 2, 4], false).packed, 1);
  assert.equal(boxPacking([0.3, 1, 1], [0.1, 1, 1], true).packed, 3);
});

test('pallet uses total height, limits payload, and supports partial layers', () => {
  const full = palletLoad([48, 40], [12, 10, 10], 5, 55);
  assert.equal(full.perLayer, 16);
  assert.equal(full.cases, 80);
  const capped = palletLoad([48, 40], [12, 10, 10], 5, 55, { each: 10, capacity: 730 }, 150);
  assert.equal(capped.cases, 73);
  assert.equal(capped.layers, 5);
  assert.equal(capped.payload, 730);
  assert.equal(capped.pallets, 3);
  const noFit = palletLoad([48, 40], [60, 60, 10], 5, 55, undefined, 150);
  assert.equal(noFit.cases, 0);
  assert.equal(noFit.pallets, null);
});
