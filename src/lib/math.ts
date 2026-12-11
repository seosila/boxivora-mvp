export const feetPerUnit = { ft: 1, in: 1 / 12, yd: 3, cm: 0.01 / 0.3048, m: 1 / 0.3048 } as const;
export type Unit = keyof typeof feetPerUnit;
export const unitNames: Record<Unit, string> = { ft: 'Feet', in: 'Inches', yd: 'Yards', cm: 'Centimeters', m: 'Meters' };

export const shapes = {
  prism: { name: 'Rectangular prism', dimensions: ['Length', 'Width', 'Height'], formula: 'length × width × height' },
  cube: { name: 'Cube', dimensions: ['Side'], formula: 'side³' },
  cylinder: { name: 'Cylinder', dimensions: ['Radius', 'Height'], formula: 'π × radius² × height' },
  sphere: { name: 'Sphere', dimensions: ['Radius'], formula: '4/3 × π × radius³' },
  cone: { name: 'Cone', dimensions: ['Radius', 'Height'], formula: '1/3 × π × radius² × height' },
  pyramid: { name: 'Rectangular pyramid', dimensions: ['Base length', 'Base width', 'Height'], formula: '1/3 × base length × base width × height' },
} as const;
export type Shape = keyof typeof shapes;

export function numberOf(value: string) {
  return value.trim() === '' ? 0 : Number(value);
}

export function mixedFeet(feet: string, inches: string) {
  return numberOf(feet) + numberOf(inches) / 12;
}

export function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0);
}

export function material(area: number, allowance: number, coverage: number) {
  const adjusted = area * (1 + allowance / 100);
  const quotient = adjusted / coverage;
  const nearest = Math.round(quotient);
  const isWhole = nearest >= 1 && Math.abs(quotient - nearest) <= 4 * Number.EPSILON * quotient;
  return { adjusted, packs: coverage > 0 ? (isWhole ? nearest : Math.ceil(quotient)) : null };
}

export function shapeVolume(shape: Shape, dimensions: number[]) {
  const [a, b, c] = dimensions;
  switch (shape) {
    case 'prism': return a * b * c;
    case 'cube': return a ** 3;
    case 'cylinder': return Math.PI * a ** 2 * b;
    case 'sphere': return (4 / 3) * Math.PI * a ** 3;
    case 'cone': return Math.PI * a ** 2 * b / 3;
    case 'pyramid': return a * b * c / 3;
  }
}

export function inCubicUnit(cubicFeet: number, unit: Unit) {
  return cubicFeet / feetPerUnit[unit] ** 3;
}
