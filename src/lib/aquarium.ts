import type { Unit } from './math.ts';
import { tankVolume, tankVolumeUnits } from './tank.ts';

export type AquariumShape = 'rectangle' | 'vertical';

export function aquariumVolume(
  shape: AquariumShape,
  unit: Unit,
  dimensions: number[],
  waterDepth: number | undefined,
  substrateDepth: number,
  substrateSolidPercent: number,
  decor: number,
  decorUnit: 'gal' | 'L',
) {
  const tank = tankVolume(shape, unit, dimensions, waterDepth);
  const height = dimensions[dimensions.length - 1];
  if (!tank || !Number.isFinite(substrateDepth) || substrateDepth < 0 || substrateDepth > (waterDepth ?? height) ||
      !Number.isFinite(substrateSolidPercent) || substrateSolidPercent < 0 || substrateSolidPercent > 100 ||
      !Number.isFinite(decor) || decor < 0) return null;

  const substrate = tank.capacity * (substrateDepth / height) * (substrateSolidPercent / 100);
  const decorCubicFeet = decor / (decorUnit === 'gal' ? tankVolumeUnits(1).gallons : tankVolumeUnits(1).liters);
  const net = tank.liquid - (substrate + decorCubicFeet);
  // Treat a small negative at exact equality as floating-point rounding.
  if (net < -4 * Number.EPSILON * tank.liquid) return null;

  return {
    capacity: tank.capacity,
    waterlineVolume: tank.liquid,
    water: Math.max(0, net),
    depthFraction: tank.depthFraction,
    substrateFraction: substrateDepth / height,
  };
}
