import assert from 'node:assert/strict';
import test from 'node:test';
import { tankVolume, tankVolumeUnits } from '../src/lib/tank.ts';

test('horizontal tank: full capacity, half-full symmetry, and quarter-depth segment', () => {
  const full = tankVolume('horizontal', 'ft', [4, 8]);
  const half = tankVolume('horizontal', 'ft', [4, 8], 2);
  const quarter = tankVolume('horizontal', 'ft', [4, 8], 1);
  const threeQuarters = tankVolume('horizontal', 'ft', [4, 8], 3);
  assert.ok(full && half && quarter && threeQuarters);
  assert.equal(full.capacity, 32 * Math.PI);
  assert.equal(full.remaining, 0);
  assert.equal(half.liquid, full.capacity / 2);
  assert.ok(Math.abs(tankVolumeUnits(half.liquid).gallons - 376.01192072056534) < 1e-10);
  assert.ok(Math.abs(quarter.percentFull - (1 / 3 - Math.sqrt(3) / (4 * Math.PI)) * 100) < 1e-10);
  assert.ok(Math.abs(quarter.liquid + threeQuarters.liquid - full.capacity) < 1e-10);
});

test('near-empty horizontal segment stays positive and behaves symmetrically', () => {
  const low = tankVolume('horizontal', 'ft', [2, 1], 0.000002);
  const high = tankVolume('horizontal', 'ft', [2, 1], 1.999998);
  assert.ok(low && high);
  assert.ok(low.liquid > 0);
  assert.ok(Math.abs(low.liquid - high.remaining) < 1e-14);
});

test('vertical and rectangular tanks use linear fill depth and convert metric volumes', () => {
  const vertical = tankVolume('vertical', 'm', [2, 2], 0.5);
  const rectangle = tankVolume('rectangle', 'm', [2, 1, 1], 0.5);
  assert.ok(vertical && rectangle);
  assert.equal(vertical.percentFull, 25);
  assert.ok(Math.abs(tankVolumeUnits(vertical.liquid).liters - 500 * Math.PI) < 1e-8);
  assert.ok(Math.abs(tankVolumeUnits(rectangle.capacity).liters - 2000) < 1e-8);
  assert.ok(Math.abs(tankVolumeUnits(rectangle.liquid).liters - 1000) < 1e-8);
});

test('zero depth represents an empty tank, with invalid inputs rejected', () => {
  const empty = tankVolume('horizontal', 'in', [48, 96], 0);
  assert.ok(empty);
  assert.equal(empty.liquid, 0);
  assert.equal(empty.remaining, empty.capacity);
  assert.equal(tankVolume('horizontal', 'ft', [4, 8], 5), null);
  assert.equal(tankVolume('vertical', 'ft', [4, 8], -1), null);
  assert.equal(tankVolume('rectangle', 'ft', [4, 0, 8]), null);
  assert.equal(tankVolume('rectangle', 'ft', [4, 8]), null);
});
