import assert from 'node:assert/strict';
import test from 'node:test';
import { concreteVolume } from '../src/lib/concrete.ts';
import { inCubicUnit } from '../src/lib/math.ts';

test('slab converts mixed dimensions, adds allowance, and rounds whole bags up', () => {
  const result = concreteVolume('slab', [{ value: 10, unit: 'ft' }, { value: 10, unit: 'ft' }, { value: 4, unit: 'in' }], 1, 10, 0.6);
  assert.ok(result);
  assert.ok(Math.abs(inCubicUnit(result.cubicFeet, 'yd') - 100 / 81) < 1e-12);
  assert.ok(Math.abs(inCubicUnit(result.adjusted, 'yd') - 110 / 81) < 1e-12);
  assert.equal(result.bags, 62);
});

test('round pours take a diameter and multiply by the number of forms', () => {
  const result = concreteVolume('column', [{ value: 12, unit: 'in' }, { value: 2, unit: 'ft' }], 3, 0);
  assert.ok(result);
  assert.equal(result.cubicFeet, 1.5 * Math.PI);
  assert.equal(result.bags, null);
});

test('footing supports metric dimensions and does not round an exact bag multiple up', () => {
  const result = concreteVolume('footing', [{ value: 1, unit: 'yd' }, { value: 36, unit: 'in' }, { value: 91.44, unit: 'cm' }], 1, 0, 0.6);
  assert.ok(result);
  assert.ok(Math.abs(result.cubicFeet - 27) < 1e-12);
  assert.equal(result.bags, 45);
});

test('rejects invalid quantities, dimensions, and bag yields', () => {
  const dimensions = [{ value: 12, unit: 'in' }, { value: 2, unit: 'ft' }] as const;
  assert.equal(concreteVolume('column', [...dimensions], 1.5, 0), null);
  assert.equal(concreteVolume('column', [...dimensions], 1, 0, 0), null);
  assert.equal(concreteVolume('column', [...dimensions], 1, -1), null);
  assert.equal(concreteVolume('column', [{ value: 0, unit: 'ft' }, dimensions[1]], 1, 0), null);
});
