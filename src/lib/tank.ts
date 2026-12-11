import { feetPerUnit, shapeVolume, type Unit } from './math.ts';

export const tankShapes = {
  horizontal: { label: 'Horizontal cylinder', dimensions: ['Inside diameter', 'Inside length'] },
  vertical: { label: 'Vertical cylinder', dimensions: ['Inside diameter', 'Inside height'] },
  rectangle: { label: 'Rectangular tank', dimensions: ['Inside length', 'Inside width', 'Inside height'] },
} as const;
export type TankShape = keyof typeof tankShapes;

function horizontalFillFraction(depthFraction: number): number {
  if (depthFraction === 0 || depthFraction === 0.5 || depthFraction === 1) return depthFraction;
  const aboveCenter = depthFraction > 0.5;
  const smallerDepth = aboveCenter ? 1 - depthFraction : depthFraction;
  const angle = 2 * Math.asin(Math.sqrt(smallerDepth));
  // The Taylor expansion avoids subtracting nearly equal numbers for shallow fills.
  const segment = angle < 0.01
    ? (2 / 3) * angle ** 3 * (1 - angle ** 2 / 5 + 2 * angle ** 4 / 105)
    : angle - Math.sin(angle) * Math.cos(angle);
  const fraction = segment / Math.PI;
  return aboveCenter ? 1 - fraction : fraction;
}

export function tankVolume(shape: TankShape, unit: Unit, dimensions: number[], liquidDepth?: number) {
  if (dimensions.length !== tankShapes[shape].dimensions.length ||
      dimensions.some(value => !Number.isFinite(value) || value <= 0)) return null;

  const height = shape === 'horizontal' ? dimensions[0] : dimensions[dimensions.length - 1];
  const depth = liquidDepth ?? height;
  if (!Number.isFinite(depth) || depth < 0 || depth > height) return null;

  const [a, b, c] = dimensions.map(value => value * feetPerUnit[unit]);
  const capacity = shape === 'rectangle' ? shapeVolume('prism', [a, b, c]) : shapeVolume('cylinder', [a / 2, b]);
  const depthFraction = depth / height;
  const filled = shape === 'horizontal' ? horizontalFillFraction(depthFraction) : depthFraction;
  const liquid = capacity * filled;
  if (!Number.isFinite(capacity * 30.48 ** 3 / 1000) || capacity <= 0 || (depth > 0 && liquid === 0)) return null;

  return { capacity, liquid, remaining: capacity * (1 - filled), percentFull: filled * 100, depthFraction };
}

export function tankVolumeUnits(cubicFeet: number) {
  return { gallons: cubicFeet * 1728 / 231, liters: cubicFeet * 0.3048 ** 3 * 1000 };
}
