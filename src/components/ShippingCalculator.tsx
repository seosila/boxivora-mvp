import { useEffect, useId, useState, type SubmitEvent } from 'react';
import { boxDimensions, boxPacking, dimensionalWeight, palletLoad, volumeIn, type Dimensions, type DimensionRounding } from '../lib/shipping';
import type { ShippingKind } from '../lib/shipping-content';
import { unitNames, type Unit } from '../lib/math';
import Diagram from './Diagram';

type Field = { key: string; label: string; initial?: number; optional?: boolean; zero?: boolean; whole?: boolean };
type Readout = { label: string; value: string };
type Grid = { columns: number; rows: number; label: string };
const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 6 });
const scientific = new Intl.NumberFormat('en-US', { notation: 'scientific', maximumSignificantDigits: 5 });
const format = (value: number) => value !== 0 && (value < 0.000001 || value >= 1e12) ? scientific.format(value) : number.format(value);
const axes = ['length', 'width', 'height'] as const;

function dimensions(prefix: string, label: string, unit: Unit, defaults?: number[]): Field[] {
  return axes.map((axis, i) => ({
    key: prefix + axis,
    label: label + axis + ' (' + unit + ')',
    initial: defaults?.[i],
  }));
}

function MeasurementGrid({ columns, rows, label }: Grid) {
  const id = useId();
  return <svg viewBox="0 0 260 155" role="img" aria-labelledby={id + '-title'} aria-describedby={id + '-desc'} className="diagram">
    <title id={id + '-title'}>{label}</title>
    <desc id={id + '-desc'}>{columns} columns by {rows} rows. This schematic shows the geometric layer before any weight limit.</desc>
    <defs>
      <pattern id={id + '-cells'} x="46" y="24" width={168 / columns} height={107 / rows} patternUnits="userSpaceOnUse">
        <rect width={168 / columns} height={107 / rows} fill="#b9d8d1" stroke="currentColor" strokeWidth="1.5" />
      </pattern>
    </defs>
    <rect x="46" y="24" width="168" height="107" fill={'url(#' + id + '-cells)'} stroke="currentColor" strokeWidth="2" />
  </svg>;
}

export default function ShippingCalculator({ kind }: { kind: ShippingKind }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [unit, setUnit] = useState<Unit>(kind === 'cbm' ? 'cm' : 'in');
  const [readouts, setReadouts] = useState<Readout[]>([]);
  const [grid, setGrid] = useState<Grid>();
  const [error, setError] = useState('');
  const hint = useId();
  const isDim = kind === 'dimensional';
  const isPallet = kind === 'pallet';
  const isPacking = kind === 'packing';
  const weightUnit = unit === 'cm' ? 'kg' : 'lb';
  const fields: Field[] = kind === 'cbm'
    ? [...dimensions('box-', 'Outside carton ', unit), { key: 'quantity', label: 'Number of cartons', initial: 1, whole: true }]
    : isDim
      ? [...dimensions('box-', 'Outside package ', unit),
        { key: 'divisor', label: 'DIM divisor (' + unit + '³ per ' + weightUnit + ')', initial: unit === 'in' ? 139 : 5000 },
        { key: 'actual', label: 'Actual package weight (' + weightUnit + ', optional)', optional: true }]
      : kind === 'box-size'
        ? [...dimensions('item-', 'Product ', unit),
          { key: 'padding', label: 'Padding per side (' + unit + ')', initial: 0, zero: true },
          { key: 'wall', label: 'Wall thickness (' + unit + ')', initial: 0, zero: true }]
        : isPacking
          ? [...dimensions('box-', 'Inside box ', unit), ...dimensions('item-', 'Product ', unit),
            { key: 'weight', label: 'Weight per item (' + weightUnit + ', optional)', optional: true },
            { key: 'payload', label: 'Box payload limit (' + weightUnit + ', optional)', optional: true, zero: true }]
          : isPallet
            ? [{ key: 'deck-length', label: 'Pallet deck length (' + unit + ')', initial: unit === 'in' ? 48 : 121.92 },
              { key: 'deck-width', label: 'Pallet deck width (' + unit + ')', initial: unit === 'in' ? 40 : 101.6 },
              { key: 'deck-height', label: 'Empty pallet height (' + unit + ')' },
              { key: 'gross-height', label: 'Maximum loaded height (' + unit + ')' },
              ...dimensions('item-', 'Outside carton ', unit),
              { key: 'weight', label: 'Weight per carton (' + weightUnit + ', optional)', optional: true },
              { key: 'payload', label: 'Pallet payload limit (' + weightUnit + ', optional)', optional: true, zero: true },
              { key: 'quantity', label: 'Cartons in order (optional)', optional: true, whole: true }]
            : dimensions('box-', 'Box ', unit);

  function resetResult() {
    setReadouts([]);
    setGrid(undefined);
    setError('');
  }

  function calculate(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    resetResult();
    const data = new FormData(event.currentTarget);
    for (const field of fields) {
      const raw = data.get(field.key);
      if (field.optional && raw === '') continue;
      const value = Number(raw);
      if (!Number.isFinite(value) || (field.zero ? value < 0 : value <= 0) || (field.whole && !Number.isSafeInteger(value))) {
        setError(field.label + ' must be ' + (field.zero ? 'zero or greater.' : field.whole ? 'a positive whole number.' : 'greater than zero.'));
        return;
      }
    }

    const read = (key: string) => Number(data.get(key));
    const readOptional = (key: string) => data.get(key) === '' ? undefined : read(key);
    const measure = (prefix: string): Dimensions => [read(prefix + 'length'), read(prefix + 'width'), read(prefix + 'height')];
    const messages: Readout[] = [];
    function add(label: string, value: number, suffix = '') {
      if (!Number.isFinite(value) || value < 0) throw new RangeError();
      messages.push({ label, value: format(value) + (suffix ? ' ' + suffix : '') });
    }
    function addCount(label: string, value: number) {
      if (!Number.isSafeInteger(value)) throw new RangeError();
      add(label, value);
    }
    function volume(label: string, value: number, suffix: string) {
      if (value <= 0) throw new RangeError();
      add(label, value, suffix);
    }
    function size(label: string, values: number[]) {
      messages.push({ label, value: values.map(format).join(' × ') + ' ' + unit });
    }

    try {
      if (kind === 'cbm') {
        const box = measure('box-');
        const quantity = read('quantity');
        volume('Total shipment volume', volumeIn(box, unit, 'm', quantity), 'm³');
        volume('Volume per carton', volumeIn(box, unit, 'm'), 'm³');
        volume('Total in cubic feet', volumeIn(box, unit, 'ft', quantity), 'ft³');
      } else if (isDim) {
        const actual = readOptional('actual');
        const { dimensional, billable } = dimensionalWeight(measure('box-'), read('divisor'), actual, data.get('round') as DimensionRounding);
        volume('Dimensional weight', dimensional, weightUnit);
        add(actual === undefined ? 'Rounded dimensional weight' : 'Estimated billable weight', billable, weightUnit);
        if (actual !== undefined) add('Actual package weight', actual, weightUnit);
      } else if (kind === 'box-size') {
        const { inside, outside } = boxDimensions(measure('item-'), read('padding'), read('wall'));
        size('Minimum inside size', inside);
        size('Estimated outside size', outside);
      } else if (isPacking || isPallet) {
        const each = readOptional('weight');
        const capacity = readOptional('payload');
        if ((each === undefined) !== (capacity === undefined)) {
          setError('Enter both weight fields to apply a payload limit, or leave both blank.');
          return;
        }
        const weight = each !== undefined && capacity !== undefined ? { each, capacity } : undefined;
        if (isPacking) {
          const fit = boxPacking(measure('box-'), measure('item-'), data.has('upright'), weight);
          addCount('Estimated items per box', fit.packed);
          if (weight) addCount('Items before weight limit', fit.geometry);
          if (fit.geometry > 0) {
            messages.push({ label: 'Grid before weight limit', value: [fit.columns, fit.rows, fit.layers].map(format).join(' × ') });
            size('Item orientation', fit.orientation);
            setGrid({ columns: fit.columns, rows: fit.rows, label: 'Box packing top-view grid' });
          }
        } else {
          const height = read('deck-height');
          const maxHeight = read('gross-height');
          if (maxHeight < height) {
            setError('Maximum loaded height cannot be less than the empty pallet height.');
            return;
          }
          const order = readOptional('quantity');
          const fit = palletLoad([read('deck-length'), read('deck-width')], measure('item-'), height, maxHeight, weight, order);
          addCount('Estimated cartons per pallet', fit.cases);
          addCount('Cartons per full layer', fit.perLayer);
          addCount('Layers used', fit.layers);
          add('Loaded height', fit.stackHeight, unit);
          if (fit.payload !== null) add('Carton payload', fit.payload, weightUnit);
          if (fit.pallets !== null) addCount('Pallets for this order', fit.pallets);
          else if (order) messages.push({ label: 'Pallets for this order', value: 'No cartons fit under the current limits.' });
          if (fit.perLayer > 0) setGrid({ columns: fit.columns, rows: fit.rows, label: 'Pallet layer top-view grid' });
        }
      } else {
        const box = measure('box-');
        volume('Cubic feet', volumeIn(box, unit, 'ft'), 'ft³');
        volume('Cubic inches', volumeIn(box, unit, 'in'), 'in³');
        volume('Cubic yards', volumeIn(box, unit, 'yd'), 'yd³');
        volume('Cubic meters', volumeIn(box, unit, 'm'), 'm³');
        volume('Liters', volumeIn(box, unit, 'm') * 1000, 'L');
      }
    } catch (failure) {
      if (!(failure instanceof RangeError)) throw failure;
      setGrid(undefined);
      setError('The result is outside the supported numeric range. Check your measurements.');
      return;
    }
    setReadouts(messages);
  }

  const prompt = kind === 'pallet' ? 'Use one unit throughout. Loaded height includes the pallet. The payload limit applies to cartons only.'
    : isDim ? 'Pick the measurement system and confirm the divisor for your service. Defaults are editable examples.'
    : 'Use the selected unit for every dimension. Changing it clears the measurement fields.';

  return <div className="calculator-grid">
    <form className="surface form-panel" aria-describedby={hint} onSubmit={calculate} onChange={resetResult}>
      <h2>{isPallet ? 'Pallet and carton measurements' : 'Package measurements'}</h2>
      <p className="muted" id={hint}>{prompt}</p>
      <noscript><p className="error">Enable JavaScript to calculate. Formulas and examples are below.</p></noscript>
      <fieldset className="measurement-fields" disabled={!ready} aria-label="Shipping calculator controls">
        <label className="field">{isDim ? 'Measurement system' : 'Measurement unit'}
          <select value={unit} onChange={event => setUnit(event.target.value as Unit)}>
            {(isDim || isPallet || isPacking ? ['in', 'cm'] as const : ['in', 'ft', 'cm', 'm'] as const).map(key =>
              <option key={key} value={key}>{isDim ? (key === 'in' ? 'Inches and pounds' : 'Centimeters and kilograms') : unitNames[key]}</option>)}
          </select>
        </label>
        <div className="field-grid" key={unit}>
          {fields.map(field => <label className="field" key={field.key}>{field.label}
            <input name={field.key} type="number" step={field.whole ? '1' : 'any'} min={field.whole ? '1' : '0'}
              max="1000000" inputMode={field.whole ? 'numeric' : 'decimal'} defaultValue={field.initial} required={!field.optional} />
          </label>)}
          {isDim && <label className="field">Dimension rounding
            <select name="round" defaultValue="entered">
              <option value="entered">As entered</option>
              <option value="nearest">Nearest whole unit (minimum 1)</option>
              <option value="up">Round up to a whole unit</option>
            </select>
          </label>}
          {isPacking && <label className="field shipping-check"><input name="upright" type="checkbox" defaultChecked /> Keep items upright</label>}
        </div>
        <p role="alert" className="error">{error}</p>
        <button className="primary" type="submit">Calculate</button>
      </fieldset>
    </form>
    <aside className="surface result-panel" aria-label="Shipping diagram and results">
      <div className="technical">{grid && grid.columns <= 40 && grid.rows <= 40
        ? <MeasurementGrid {...grid} />
        : <Diagram shape={isPallet ? 'pallet' : 'prism'} />}</div>
      <h2>Results</h2>
      <div role="status" aria-atomic="true">
        {readouts.length > 0 ? <dl>{readouts.map(item => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>
          : <p className="muted">Enter the measurements to see the estimate.</p>}
      </div>
    </aside>
  </div>;
}
