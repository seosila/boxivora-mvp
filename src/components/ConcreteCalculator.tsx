import { useEffect, useId, useState, type SubmitEvent } from 'react';
import { concreteShapes, concreteVolume, type ConcreteShape } from '../lib/concrete';
import { inCubicUnit, unitNames, type Unit } from '../lib/math';
import Diagram from './Diagram';

const units = ['ft', 'in', 'yd', 'm', 'cm'] as const;
const decimal = new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 });
const scientific = new Intl.NumberFormat('en-US', { notation: 'scientific', maximumSignificantDigits: 4 });
function format(value: number) {
  return value !== 0 && (value < 0.001 || value >= 1e12) ? scientific.format(value) : decimal.format(value);
}

export default function ConcreteCalculator() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [shape, setShape] = useState<ConcreteShape>('slab');
  const [result, setResult] = useState<ReturnType<typeof concreteVolume>>(null);
  const [error, setError] = useState('');
  const hint = useId();
  const bagHint = useId();

  function calculate(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const dimensions = concreteShapes[shape].dimensions.map((_, index) => ({
      value: Number(data.get('dimension-' + index)),
      unit: data.get('unit-' + index) as Unit,
    }));
    const yieldValue = data.get('yield') === '' ? undefined : Number(data.get('yield'));
    const estimate = concreteVolume(shape, dimensions, Number(data.get('quantity')), Number(data.get('allowance')), yieldValue);
    setResult(estimate);
    if (estimate) return setError('');
    if (yieldValue === 0) return setError('Enter a bag yield greater than zero, or leave it blank.');
    setError('Enter positive dimensions and an estimate within the supported range.');
  }

  return <div className="calculator-grid">
    <form className="surface form-panel" aria-describedby={hint} onSubmit={calculate} onChange={() => { setResult(null); setError(''); }}>
      <h2>Concrete measurements</h2>
      <p className="muted" id={hint}>Enter inside form dimensions. You can mix units, such as feet for length and inches for thickness. Use quantity for identical pours.</p>
      <noscript><p className="error">Enable JavaScript to calculate. Formulas and examples are below.</p></noscript>
      <fieldset className="measurement-fields" disabled={!ready} aria-label="Concrete calculator controls">
        <label className="field">Pour shape
          <select value={shape} onChange={event => setShape(event.target.value as ConcreteShape)}>
            {Object.entries(concreteShapes).map(([key, info]) => <option key={key} value={key}>{info.label}</option>)}
          </select>
        </label>
        {concreteShapes[shape].dimensions.map((label, index) => <div className="field-grid" key={shape + label}>
          <label className="field">{label}
            <input name={'dimension-' + index} type="number" step="any" min="0" max="1000000" inputMode="decimal" required />
          </label>
          <label className="field">{label} unit
            <select name={'unit-' + index} defaultValue={label === 'Thickness' || label === 'Diameter' ? 'in' : 'ft'}>
              {units.map(unit => <option key={unit} value={unit}>{unitNames[unit]}</option>)}
            </select>
          </label>
        </div>)}
        <div className="field-grid">
          <label className="field">Quantity
            <input name="quantity" type="number" step="1" min="1" max="1000000" inputMode="numeric" defaultValue="1" required />
          </label>
          <label className="field">Extra allowance (%)
            <input name="allowance" type="number" step="any" min="0" max="1000" inputMode="decimal" defaultValue="0" />
          </label>
        </div>
        <label className="field">Yield per bag (cu ft, optional)
          <input name="yield" type="number" step="any" min="0" max="1000000" inputMode="decimal" aria-describedby={bagHint} />
        </label>
        <p className="muted" id={bagHint}>Use the mixed-concrete yield printed on your bag. Leave this blank for a volume estimate only.</p>
        <p role="alert" className="error">{error}</p>
        <button className="primary" type="submit">Calculate concrete volume</button>
      </fieldset>
    </form>
    <aside className="surface result-panel" aria-label="Concrete diagram and results">
      <div className="technical"><Diagram shape={concreteShapes[shape].diagram} /></div>
      <p className="formula">{shape === 'column' ? 'Volume per pour = π × (diameter ÷ 2)² × height' : 'Volume per pour = length × width × ' + concreteShapes[shape].dimensions[2].toLowerCase()}</p>
      <h2>Estimated concrete volume</h2>
      <div role="status" aria-atomic="true">
        {result ? <dl>
          <div><dt>Volume with allowance</dt><dd>{format(inCubicUnit(result.adjusted, 'yd'))} yd³</dd>
            <dd className="muted">{format(result.adjusted)} ft³ · {format(inCubicUnit(result.adjusted, 'm'))} m³</dd></div>
          <div><dt>Volume before allowance</dt><dd>{format(inCubicUnit(result.cubicFeet, 'yd'))} yd³</dd></div>
          {result.bags !== null && <div><dt>Whole bags to buy</dt><dd>{result.bags.toLocaleString('en-US')}</dd></div>}
        </dl> : <p className="muted">Enter the pour measurements to see how much concrete you need.</p>}
      </div>
    </aside>
  </div>;
}
