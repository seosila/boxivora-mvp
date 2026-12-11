import { useEffect, useId, useRef, useState, type SubmitEvent } from 'react';
import Diagram from './Diagram';
import { feetPerUnit, unitNames, inCubicUnit, material, mixedFeet, numberOf, shapes, shapeVolume, sum, type Shape, type Unit } from '../lib/math';

export type Mode = 'area' | 'volume' | 'cubic';
type Reading = { value: string; unit: Unit };
type Row = { id: number; dimensions: string[]; readings: Reading[]; quantity: string };
type Result = { label: string; value: number; suffix?: string }[];
const units = Object.keys(feetPerUnit) as Unit[];
const makeRow = (id: number): Row => ({
  id, dimensions: ['', '', '', ''],
  readings: Array.from({ length: 3 }, () => ({ value: '', unit: 'ft' })),
  quantity: '1',
});
const decimal = new Intl.NumberFormat('en-US', { maximumFractionDigits: 4 });
const scientific = new Intl.NumberFormat('en-US', { notation: 'scientific', maximumSignificantDigits: 5 });
function format(value: number) {
  return value !== 0 && (value < 0.0001 || value >= 1e12) ? scientific.format(value) : decimal.format(value);
}
function NumberField({ label, value, change, required = false, integer = false, max = 1e9 }: {
  label: string; value: string; change: (value: string) => void; required?: boolean; integer?: boolean; max?: number;
}) {
  return <label className="field">{label}
    <input type="number" value={value} onChange={event => change(event.target.value)} min={integer ? 1 : 0}
      max={max} step={integer ? 1 : 'any'} required={required} inputMode={integer ? 'numeric' : 'decimal'} />
  </label>;
}
function UnitField({ label, value, change }: { label: string; value: Unit; change: (unit: Unit) => void }) {
  return <label className="field">{label}
    <select value={value} onChange={event => change(event.target.value as Unit)}>
      {units.map(unit => <option key={unit} value={unit}>{unitNames[unit]}</option>)}
    </select>
  </label>;
}

export default function Calculator({ mode }: { mode: Mode }) {
  const area = mode === 'area';
  const volume = mode === 'volume';
  const id = useId();
  const nextId = useRef(2);
  const form = useRef<HTMLFormElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [rows, setRows] = useState([makeRow(1)]);
  const [shape, setShape] = useState<Shape>('prism');
  const [inputUnit, setInputUnit] = useState<Unit>('ft');
  const [outputUnit, setOutputUnit] = useState<Unit>('ft');
  const [values, setValues] = useState(['', '', '']);
  const [allowance, setAllowance] = useState('10');
  const [coverage, setCoverage] = useState('');
  const [cost, setCost] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState('');
  const rowName = area ? 'Room' : 'Item';

  function invalidate() {
    setResult(null);
    setError('');
  }

  function updateRow(rowId: number, patch: Partial<Row>) {
    setRows(current => current.map(row => row.id === rowId ? { ...row, ...patch } : row));
  }

  function addRow() {
    const row = makeRow(nextId.current++);
    setRows(current => [...current, row]);
    invalidate();
    requestAnimationFrame(() => form.current?.querySelector<HTMLInputElement>('[data-row="' + row.id + '"] input')?.focus());
  }

  function removeRow(rowId: number) {
    setRows(current => current.filter(row => row.id !== rowId));
    invalidate();
    requestAnimationFrame(() => form.current?.querySelector<HTMLButtonElement>('[data-add]')?.focus());
  }

  function calculate(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    invalidate();
    if (area) {
      const roomSizes = rows.map(row => [mixedFeet(row.dimensions[0], row.dimensions[1]), mixedFeet(row.dimensions[2], row.dimensions[3])]);
      const invalid = roomSizes.findIndex(size => size.some(value => value <= 0));
      if (invalid >= 0) return setError('Enter a length and width greater than zero for room ' + (invalid + 1) + '.');
      const roomAreas = roomSizes.map(([length, width]) => length * width);
      const total = sum(roomAreas);
      const { adjusted, packs } = material(total, numberOf(allowance), numberOf(coverage));
      if (coverage !== '' && numberOf(coverage) <= 0) return setError('Enter pack coverage greater than zero, or leave it blank.');
      if (cost !== '' && packs === null) return setError('Enter pack coverage to estimate material cost.');
      const estimatedCost = packs === null || cost === '' ? null : packs * numberOf(cost);
      if ((packs !== null && !Number.isSafeInteger(packs)) ||
          (estimatedCost !== null && (!Number.isFinite(estimatedCost) || estimatedCost > Number.MAX_SAFE_INTEGER / 100))) {
        return setError('The pack count or cost is too large to report accurately. Check your measurements and coverage.');
      }
      return setResult([
        { label: 'Total floor area', value: total, suffix: 'sq ft' },
        { label: 'Area including allowance', value: adjusted, suffix: 'sq ft' },
        ...(packs === null ? [] : [{ label: 'Whole packs to buy', value: packs }]),
        ...(estimatedCost === null ? [] : [{ label: 'Estimated material cost', value: estimatedCost, suffix: 'USD' }]),
        ...(rows.length > 1 ? roomAreas.map((value, index) => ({ label: 'Room ' + (index + 1), value, suffix: 'sq ft' })) : []),
      ]);
    }
    const dimensions = values.slice(0, shapes[shape].dimensions.length).map(value => numberOf(value) * feetPerUnit[inputUnit]);
    const itemSizes = rows.map(row => row.readings.map(reading => numberOf(reading.value) * feetPerUnit[reading.unit]));
    const invalid = itemSizes.findIndex(size => size.some(value => value <= 0));
    if (volume && dimensions.some(value => value <= 0)) return setError('Enter each dimension as a number greater than zero.');
    if (!volume && invalid >= 0) return setError('Enter a length, width, and height greater than zero for item ' + (invalid + 1) + '.');
    const itemVolumes = itemSizes.map((size, index) => shapeVolume('prism', size) * numberOf(rows[index].quantity));
    const total = volume ? shapeVolume(shape, dimensions) : sum(itemVolumes);
    const primaryUnit = volume ? outputUnit : 'ft';
    const converted = [primaryUnit, ...units.filter(unit => unit !== primaryUnit)].map(unit => ({
      label: unit === primaryUnit ? 'Total volume' : 'Cubic ' + unitNames[unit].toLowerCase(),
      value: inCubicUnit(total, unit), suffix: unit + '³',
    }));
    if (converted.some(({ value }) => !Number.isFinite(value) || value <= 0)) {
      return setError('The volume is outside the supported numeric range. Check your measurements.');
    }
    setResult([
      ...converted,
      ...(!volume && rows.length > 1 ? itemVolumes.map((value, index) => ({ label: 'Item ' + (index + 1) + ' subtotal', value, suffix: 'ft³' })) : []),
    ]);
  }

  return <div className="calculator-grid">
    <form className="surface form-panel" ref={form} onSubmit={calculate} onChange={invalidate} aria-describedby={id + '-hint'}>
      <h2>Measurements</h2>
      <p className="muted" id={id + '-hint'}>{area ? 'Use feet, inches, or both for each side. Decimals are accepted.' : volume ? 'Use one input unit for the shape. Enter decimals where needed.' : 'Choose units for each side. Quantity counts identical items.'}</p>
      <noscript><p className="error">Enable JavaScript to calculate. Formulas and examples are available below.</p></noscript>
      <fieldset className="measurement-fields" disabled={!ready} aria-label="Calculator controls">
        {volume ? <>
          <label className="field">Shape
            <select value={shape} onChange={event => { setShape(event.target.value as Shape); setValues(['', '', '']); }}>
              {Object.entries(shapes).map(([key, data]) => <option key={key} value={key}>{data.name}</option>)}
            </select>
          </label>
          <div className="field-grid">
            <UnitField label="Input unit" value={inputUnit} change={setInputUnit} />
            <UnitField label="Result unit" value={outputUnit} change={setOutputUnit} />
          </div>
          <div className="field-grid">
            {shapes[shape].dimensions.map((dimension, index) => <NumberField key={dimension} label={dimension} value={values[index]} required
              change={value => setValues(current => current.map((entry, i) => i === index ? value : entry))} />)}
          </div>
        </> : <>
          {rows.map((row, index) => <fieldset key={row.id} data-row={row.id}>
            <legend>{rowName} {index + 1}</legend>
            {area ? <div className="field-grid">{['Length (ft)', 'Length (in)', 'Width (ft)', 'Width (in)'].map((label, i) =>
              <NumberField key={label} label={label} value={row.dimensions[i]}
                change={value => updateRow(row.id, { dimensions: row.dimensions.map((entry, j) => j === i ? value : entry) })} />)}</div>
            : <>
              {row.readings.map((reading, i) => {
                const dimension = ['Length', 'Width', 'Height'][i];
                const change = (patch: Partial<Reading>) => updateRow(row.id, {
                  readings: row.readings.map((entry, j) => j === i ? { ...entry, ...patch } : entry),
                });
                return <div key={dimension} className="field-grid">
                  <NumberField label={dimension} value={reading.value} required change={value => change({ value })} />
                  <UnitField label={dimension + ' unit'} value={reading.unit} change={unit => change({ unit })} />
                </div>;
              })}
              <NumberField label="Quantity" value={row.quantity} change={quantity => updateRow(row.id, { quantity })} required integer max={1e6} />
            </>}
            {rows.length > 1 && <button className="quiet" type="button" onClick={() => removeRow(row.id)}>Remove {rowName.toLowerCase()} {index + 1}</button>}
          </fieldset>)}
          <button className="secondary" type="button" data-add onClick={addRow}>+ Add {rowName.toLowerCase()}</button>
        </>}
        {area && <fieldset>
          <legend>Materials</legend>
          <div className="field-grid">
            <NumberField label="Allowance (%)" value={allowance} change={setAllowance} max={1000} />
            <NumberField label="Coverage per pack (sq ft)" value={coverage} change={setCoverage} />
            <NumberField label="Price per pack (USD, optional)" value={cost} change={setCost} />
          </div>
        </fieldset>}
        <p role="alert" className="error">{error}</p>
        <button className="primary" type="submit">Calculate {area ? 'area' : 'volume'}</button>
      </fieldset>
    </form>
    <aside className="surface result-panel" aria-label="Diagram and results">
      <div className="technical"><Diagram shape={area ? 'area' : volume ? shape : 'prism'} /></div>
      <p className="formula">{area ? 'Area = length × width' : 'Volume = ' + shapes[volume ? shape : 'prism'].formula}</p>
      <h2>Results</h2>
      <div role="status" aria-atomic="true">
        {result ? <dl>{result.map(({ label, value, suffix }) => <div key={label}>
          <dt>{label}</dt>
          <dd>{suffix === 'USD' ? value.toLocaleString('en-US', { style: 'currency', currency: 'USD' }) : format(value)} {suffix === 'USD' ? '' : suffix}</dd>
        </div>)}</dl> : <p className="muted">Enter measurements to see your results here.</p>}
      </div>
    </aside>
  </div>;
}
