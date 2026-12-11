import { feetPerUnit, material, shapeVolume, type Unit } from './math.ts';

export const concreteShapes = {
  slab: { label: 'Slab', dimensions: ['Length', 'Width', 'Thickness'], diagram: 'slab' },
  footing: { label: 'Rectangular footing', dimensions: ['Length', 'Width', 'Depth'], diagram: 'slab' },
  column: { label: 'Round column or post hole', dimensions: ['Diameter', 'Height or depth'], diagram: 'column' },
} as const;
export type ConcreteShape = keyof typeof concreteShapes;
type Dimension = { value: number; unit: Unit };

export function concreteVolume(shape: ConcreteShape, dimensions: Dimension[], quantity: number, allowance: number, bagYield?: number) {
  if (dimensions.length !== concreteShapes[shape].dimensions.length ||
      dimensions.some(({ value }) => !Number.isFinite(value) || value <= 0) ||
      !Number.isSafeInteger(quantity) || quantity <= 0 ||
      !Number.isFinite(allowance) || allowance < 0 ||
      (bagYield !== undefined && (!Number.isFinite(bagYield) || bagYield <= 0))) return null;

  const values = dimensions.map(({ value, unit }) => value * feetPerUnit[unit]);
  const each = shape === 'column' ? shapeVolume('cylinder', [values[0] / 2, values[1]]) : shapeVolume('prism', values);
  const cubicFeet = each * quantity;
  const { adjusted, packs } = material(cubicFeet, allowance, bagYield ?? 0);
  if (!Number.isFinite(adjusted) || cubicFeet <= 0 || (packs !== null && !Number.isSafeInteger(packs))) return null;

  return { cubicFeet, adjusted, bags: packs };
}
