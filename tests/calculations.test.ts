import assert from 'node:assert/strict';
import test from 'node:test';
import { feetPerUnit, inCubicUnit, material, mixedFeet, shapeVolume, sum } from '../src/lib/math.ts';

test('adds mixed feet and inches and totals multiple rooms', () => {
  assert.equal(mixedFeet('12', '6'), 12.5);
  assert.equal(mixedFeet('', '24'), 2);
  assert.equal(mixedFeet('3.5', ''), 3.5);
  assert.equal(sum([mixedFeet('12', '6') * 10, 5 * 4]), 145);
});

test('applies allowance and rounds pack quantities up', () => {
  const result = material(145, 10, 23);
  assert.ok(Math.abs(result.adjusted - 159.5) < 1e-12);
  assert.equal(result.packs, 7);
  assert.equal(material(63, 10, 23.1).packs, 3);
  assert.equal(material(23.01, 0, 23).packs, 2);
  assert.equal(material(25, 0, 0).packs, null);
  assert.equal(material(1e-30, 0, 100).packs, 1);
});

test('calculates the volume of every supported shape', () => {
  assert.equal(shapeVolume('prism', [2, 3, 4]), 24);
  assert.equal(shapeVolume('cube', [3]), 27);
  assert.equal(shapeVolume('cylinder', [2, 3]), 12 * Math.PI);
  assert.ok(Math.abs(shapeVolume('sphere', [3]) - 36 * Math.PI) < 1e-12);
  assert.equal(shapeVolume('cone', [2, 3]), 4 * Math.PI);
  assert.equal(shapeVolume('pyramid', [2, 3, 4]), 8);
});

test('converts mixed item dimensions and applies quantity', () => {
  const volume = shapeVolume('prism', [24 * feetPerUnit.in, 1, 30.48 * feetPerUnit.cm]);
  assert.ok(Math.abs(volume * 3 - 6) < 1e-12);
});

test('cubes the linear unit factors', () => {
  assert.ok(Math.abs(inCubicUnit(1, 'in') - 1728) < 1e-10);
  assert.equal(inCubicUnit(27, 'yd'), 1);
  assert.ok(Math.abs(inCubicUnit(1, 'm') - 0.3048 ** 3) < 1e-12);
  assert.ok(Math.abs(inCubicUnit(1, 'cm') - 30.48 ** 3) < 1e-10);
});
