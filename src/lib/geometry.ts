import { feetPerUnit, inCubicUnit, shapeVolume, type Unit } from './math.ts';

export type GeometryShape = 'cylinder' | 'sphere' | 'cone' | 'prism';
export type GeometryDimension = { value: number; unit: Unit };

export const geometryUnits = ['ft', 'in', 'yd', 'm', 'cm'] as const;

export function geometryVolume(shape: GeometryShape, dimensions: GeometryDimension[], useDiameter: boolean, outputUnit: Unit) {
  const size = shape === 'prism' ? 3 : shape === 'sphere' ? 1 : 2;
  if (dimensions.length !== size) return null;
  const values = dimensions.map(({ value, unit }) => value * feetPerUnit[unit]);
  if (values.some(value => !Number.isFinite(value) || value <= 0)) return null;
  if (shape !== 'prism' && useDiameter) values[0] /= 2;
  const cubicFeet = shapeVolume(shape, values);
  const converted = inCubicUnit(cubicFeet, outputUnit);
  if (!Number.isFinite(converted) || converted <= 0) return null;
  return { cubicFeet, converted, unit: outputUnit };
}
