import assert from 'node:assert/strict';
import test from 'node:test';
import { poolVolume } from '../src/lib/pool.ts';

test('rectangular pool uses average depth and exact US gallon conversion', () => {
  const result = poolVolume('rectangle', 'ft', 24, 12, 3, 5);
  assert.ok(result);
  assert.equal(result.averageDepth, 4);
  assert.equal(result.cubicFeet, 1152);
  assert.equal(result.gallons, 1152 * 1728 / 231);
});

test('round pool takes its diameter and can use inches', () => {
  const result = poolVolume('round', 'in', 144, 0, 36);
  assert.ok(result);
  assert.ok(Math.abs(result.cubicFeet - 108 * Math.PI) < 1e-10);
  assert.equal(result.averageDepth, 36);
});

test('oval pool uses its full waterline dimensions and converts meters to liters', () => {
  const result = poolVolume('oval', 'm', 8, 4, 1.5);
  assert.ok(result);
  assert.ok(Math.abs(result.liters - 12000 * Math.PI) < 1e-8);
  assert.equal(result.averageDepth, 1.5);
});

test('rejects reversed depths and invalid required measurements', () => {
  assert.equal(poolVolume('rectangle', 'ft', 20, 10, 5, 3), null);
  assert.equal(poolVolume('oval', 'ft', 20, 0, 3), null);
  assert.equal(poolVolume('round', 'ft', 20, 0, Infinity), null);
  assert.equal(poolVolume('rectangle', 'ft', 20, 10, 0), null);
});
