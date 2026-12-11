import assert from 'node:assert/strict';
import test from 'node:test';
import { aquariumVolume } from '../src/lib/aquarium.ts';
import { tankVolumeUnits } from '../src/lib/tank.ts';

test('rectangular fish tank separates full capacity, waterline, and substrate displacement', () => {
  const result = aquariumVolume('rectangle', 'in', [20, 10, 12], 11, 1, 100, 0, 'gal');
  assert.ok(result);
  assert.ok(Math.abs(tankVolumeUnits(result.capacity).gallons - 2400 / 231) < 1e-10);
  assert.ok(Math.abs(tankVolumeUnits(result.waterlineVolume).gallons - 2200 / 231) < 1e-10);
  assert.ok(Math.abs(tankVolumeUnits(result.water).gallons - 2000 / 231) < 1e-10);
});

test('substrate voids retain water and submerged decor is deducted in the chosen unit', () => {
  const result = aquariumVolume('rectangle', 'cm', [100, 50, 50], 40, 4, 60, 3, 'L');
  assert.ok(result);
  assert.ok(Math.abs(tankVolumeUnits(result.water).liters - 185) < 1e-8);
  const gallon = aquariumVolume('rectangle', 'ft', [2, 1, 1], 1, 0, 100, 1, 'gal');
  assert.ok(gallon);
  assert.ok(Math.abs(tankVolumeUnits(gallon.water).gallons - (2 * 1728 / 231 - 1)) < 1e-10);
});

test('cylindrical aquarium uses diameter and defaults blank water depth to a full tank', () => {
  const result = aquariumVolume('vertical', 'm', [1, 1], undefined, 0, 100, 0, 'L');
  assert.ok(result);
  assert.equal(result.capacity, result.water);
  assert.ok(Math.abs(tankVolumeUnits(result.water).liters - 250 * Math.PI) < 1e-8);
});

test('rejects invalid waterline and displacement while allowing an empty tank', () => {
  assert.equal(aquariumVolume('rectangle', 'in', [20, 10, 12], 13, 0, 100, 0, 'gal'), null);
  assert.equal(aquariumVolume('rectangle', 'in', [20, 10, 12], 6, 7, 100, 0, 'gal'), null);
  assert.equal(aquariumVolume('rectangle', 'in', [20, 10, 12], 6, 0, 101, 0, 'gal'), null);
  assert.equal(aquariumVolume('rectangle', 'in', [20, 10, 12], 6, 0, 100, 8, 'gal'), null);
  assert.equal(aquariumVolume('rectangle', 'in', [20, 10, 12], 0, 0, 100, 0, 'gal')?.water, 0);
});
