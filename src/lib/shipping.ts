import { feetPerUnit, inCubicUnit, shapeVolume, type Unit } from './math.ts';

export type Dimensions = [number, number, number];
export type Footprint = [number, number];

export function volumeIn(dimensions: Dimensions, input: Unit, output: Unit, quantity = 1) {
  const feet = dimensions.map(value => value * feetPerUnit[input]);
  return inCubicUnit(shapeVolume('prism', feet) * quantity, output);
}

export type DimensionRounding = 'entered' | 'nearest' | 'up';

export function dimensionalWeight(dimensions: Dimensions, divisor: number, actual?: number, rounding: DimensionRounding = 'entered') {
  const measured = rounding === 'up' ? dimensions.map(Math.ceil)
    : rounding === 'nearest' ? dimensions.map(value => Math.max(1, Math.round(value))) : dimensions;
  const dimensional = shapeVolume('prism', measured) / divisor;
  const weight = Math.max(dimensional, actual ?? 0);
  const nearest = Math.round(weight);
  const billable = nearest > 0 && Math.abs(weight - nearest) <= 4 * Number.EPSILON * weight ? nearest : Math.ceil(weight);
  return { dimensional, billable };
}

export function boxDimensions(item: Dimensions, clearance: number, wall: number) {
  const inside = item.map(value => value + 2 * clearance);
  return { inside, outside: inside.map(value => value + 2 * wall) };
}

function wholeFit(space: number, size: number) {
  const quotient = space / size;
  const nearest = Math.round(quotient);
  return Math.abs(quotient - nearest) <= 4 * Number.EPSILON * quotient ? nearest : Math.floor(quotient);
}

export function boxPacking(box: Dimensions, item: Dimensions, upright: boolean, weight?: { each: number; capacity: number }) {
  const [a, b, c] = item;
  const orientations: Dimensions[] = [[a, b, c], [b, a, c]];
  if (!upright) orientations.push([a, c, b], [c, a, b], [b, c, a], [c, b, a]);
  let best = { orientation: orientations[0], columns: 0, rows: 0, layers: 0, geometry: -1 };
  for (const orientation of orientations) {
    const [columns, rows, layers] = orientation.map((size, index) => wholeFit(box[index], size));
    const geometry = (columns === 0 || rows === 0 || layers === 0) ? 0 : columns * rows * layers;
    if (geometry > best.geometry) best = { orientation, columns, rows, layers, geometry };
  }
  const packed = weight ? Math.min(best.geometry, wholeFit(weight.capacity, weight.each)) : best.geometry;
  return { ...best, packed };
}

export function palletLoad(
  deck: Footprint, carton: Dimensions, palletHeight: number, grossHeight: number,
  weight?: { each: number; capacity: number }, orderQuantity?: number,
) {
  const [a, b, height] = carton;
  const best = boxPacking([deck[0], deck[1], height], [a, b, height], true);
  const perLayer = best.geometry;
  const heightLayers = wholeFit(Math.max(0, grossHeight - palletHeight), height);
  const heightCapacity = perLayer === 0 ? 0 : perLayer * heightLayers;
  const cases = weight ? Math.min(heightCapacity, wholeFit(weight.capacity, weight.each)) : heightCapacity;
  const layers = perLayer > 0 ? Math.ceil(cases / perLayer) : 0;
  return {
    perLayer, cases, layers, columns: best.columns, rows: best.rows,
    orientation: best.orientation, stackHeight: palletHeight + layers * height,
    pallets: orderQuantity && cases > 0 ? Math.ceil(orderQuantity / cases) : null,
    payload: weight ? weight.each * cases : null,
  };
}
