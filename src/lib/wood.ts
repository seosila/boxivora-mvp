export type WoodUnit = 'mm' | 'cm' | 'm' | 'in' | 'ft';
export const meterPerWoodUnit: Record<WoodUnit, number> = { mm: 0.001, cm: 0.01, m: 1, in: 0.0254, ft: 0.3048 };
export const boardFootM3 = 144 * 0.0254 ** 3;
export const cordM3 = 128 * 0.3048 ** 3;
export type WoodKind = 'boards' | 'logs' | 'firewood' | 'conversion' | 'yield';
export type WoodMeasure = 'solid' | 'stacked' | 'loose' | 'cord' | 'bf';
const positive = (n: number) => Number.isFinite(n) && n > 0;
const count = (n: number) => Number.isSafeInteger(n) && n > 0;
export function boardVolume(thickness: number, width: number, length: number, qty: number, unit: WoodUnit) {
  if (![thickness, width, length].every(positive) || !count(qty)) return null;
  const m3 = thickness * width * length * meterPerWoodUnit[unit] ** 3 * qty;
  return positive(m3) && positive(m3 / boardFootM3) ? { m3, bf: m3 / boardFootM3 } : null;
}
export function logVolume(diameter: number, length: number, qty: number, diameterUnit: WoodUnit, lengthUnit: WoodUnit) {
  if (![diameter, length].every(positive) || !count(qty)) return null;
  const m3 = Math.PI * (diameter * meterPerWoodUnit[diameterUnit] / 2) ** 2 * length * meterPerWoodUnit[lengthUnit] * qty;
  return positive(m3) && positive(m3 / 0.3048 ** 3) ? { m3, ft3: m3 / 0.3048 ** 3 } : null;
}
export function stackVolume(length: number, height: number, depth: number, unit: WoodUnit, factor: number) {
  if (![length, height, depth].every(positive) || !positive(factor) || factor > 1) return null;
  const stacked = length * height * depth * meterPerWoodUnit[unit] ** 3;
  return positive(stacked) && positive(stacked / cordM3) ? { stacked, cord: stacked / cordM3, solid: stacked * factor } : null;
}
export function convertWood(value: number, from: WoodMeasure, stackedFactor: number, looseFactor: number) {
  if (!positive(value) || !positive(stackedFactor) || stackedFactor > 1 || !positive(looseFactor) || looseFactor > stackedFactor) return null;
  const solid = value * ({ solid: 1, stacked: stackedFactor, loose: looseFactor, cord: cordM3 * stackedFactor, bf: boardFootM3 }[from]);
  const result = { solid, stacked: solid / stackedFactor, loose: solid / looseFactor, cord: solid / stackedFactor / cordM3, bf: solid / boardFootM3 };
  return Object.values(result).every(positive) ? result : null;
}
// Doyle/Scribner: UF IFAS FR426. International: USDA Forest Service FSH 2409.11,
// section 70 (4-foot sections with 0.5-inch taper); prorate a final partial section.
// Restrict to practical log sizes; not official mill tally tables or grades.
export function logYield(diameter: number, length: number, qty: number, diameterUnit: WoodUnit, lengthUnit: WoodUnit) {
  if (![diameter, length].every(positive) || !count(qty)) return null;
  const d = diameter * meterPerWoodUnit[diameterUnit] / 0.0254;
  const l = length * meterPerWoodUnit[lengthUnit] / 0.3048;
  if (d < 6 || d > 60 || l < 8 || l > 32) return null;
  const doyle = (d - 4) ** 2 * l / 16 * qty;
  const scribner = (0.79 * d ** 2 - 2 * d - 4) * l / 16 * qty;
  let international = 0;
  for (let offset=0;offset<l;offset+=4) {
    const sectionDiameter = d + offset / 8;
    international += (0.22 * sectionDiameter ** 2 - 0.71 * sectionDiameter) * (19 / 21) * Math.min(4,l-offset)/4 * qty;
  }
  return [doyle, scribner, international].every(positive) ? { doyle, scribner, international } : null;
}
