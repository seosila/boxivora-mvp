import { feetPerUnit, type Unit } from './math.ts';

export const poolShapes = {
  rectangle: { label: 'Rectangular', formula: 'length × width', outline: 'M53 39h154v78H53z' },
  round: { label: 'Round', formula: 'π × (diameter ÷ 2)²', outline: 'M78 78a52 52 0 1 0 104 0a52 52 0 1 0-104 0' },
  oval: { label: 'Oval (ellipse)', formula: 'π × length × width ÷ 4', outline: 'M53 78a77 42 0 1 0 154 0a77 42 0 1 0-154 0' },
} as const;
export type PoolShape = keyof typeof poolShapes;

export function poolVolume(shape: PoolShape, unit: Unit, length: number, width: number, shallow: number, deep = shallow) {
  const dimensions = shape === 'round' ? [length, shallow, deep] : [length, width, shallow, deep];
  if (dimensions.some(value => !Number.isFinite(value) || value <= 0) || deep < shallow) return null;
  const averageDepth = (shallow / 2 + deep / 2) * feetPerUnit[unit];
  const lengthInFeet = length * feetPerUnit[unit];
  const widthInFeet = (shape === 'round' ? length : width) * feetPerUnit[unit];
  const surfaceArea = lengthInFeet * widthInFeet * (shape === 'rectangle' ? 1 : Math.PI / 4);
  const cubicFeet = surfaceArea * averageDepth;
  const gallons = cubicFeet * 1728 / 231;
  const liters = cubicFeet * 30.48 ** 3 / 1000;
  if ([cubicFeet, gallons, liters].some(value => !Number.isFinite(value) || value <= 0)) return null;
  return { cubicFeet, gallons, liters, averageDepth: averageDepth / feetPerUnit[unit] };
}
