import { useEffect, useId, useState, type SubmitEvent } from 'react';
import { poolShapes, poolVolume, type PoolShape } from '../lib/pool';
import type { Unit } from '../lib/math';

const quantity = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const tinyQuantity = new Intl.NumberFormat('en-US', { notation: 'scientific', maximumSignificantDigits: 4 });
function format(value: number) {
  return value < 0.01 || value >= 1e12 ? tinyQuantity.format(value) : quantity.format(value);
}
const measurementUnits = { ft: 'Feet', in: 'Inches', m: 'Meters', cm: 'Centimeters' } as const;

export default function PoolCalculator() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [shape, setShape] = useState<PoolShape>('rectangle');
  const [unit, setUnit] = useState<Unit>('ft');
  const [sloped, setSloped] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof poolVolume>>(null);
  const [error, setError] = useState('');
  const diagramId = useId();
  const hintId = useId();

  function calculate(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const length = Number(data.get('length'));
    const width = Number(data.get('width'));
    const shallow = Number(data.get('depth'));
    const deep = sloped ? Number(data.get('deep')) : shallow;
    const estimate = poolVolume(shape, unit, length, width, shallow, deep);
    setResult(estimate);
    setError(estimate ? '' : deep < shallow
      ? 'Enter a deep-end depth at least as large as the shallow-end depth.'
      : 'Enter positive dimensions within the supported range.');
  }

  return <div className="calculator-grid">
    <form className="surface form-panel" aria-describedby={hintId} onSubmit={calculate} onChange={() => { setResult(null); setError(''); }}>
      <h2>Pool measurements</h2>
      <p className="muted" id={hintId}>Measure the inside of the pool at the waterline. Use water depth for the depth fields.</p>
      <noscript><p className="error">Enable JavaScript to calculate. The formulas and example below work without JavaScript.</p></noscript>
      <fieldset className="measurement-fields" disabled={!ready} aria-label="Pool calculator controls">
        <div className="field-grid">
          <label className="field">Pool shape
            <select value={shape} onChange={event => setShape(event.target.value as PoolShape)}>
              {Object.entries(poolShapes).map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}
            </select>
          </label>
          <label className="field">Measurement unit
            <select value={unit} onChange={event => setUnit(event.target.value as Unit)}>
              {Object.entries(measurementUnits).map(([key, value]) => <option key={key} value={key}>{value}</option>)}
            </select>
          </label>
        </div>
        <div className="field-grid" key={shape + unit}>
          <label className="field">{shape === 'round' ? 'Diameter' : 'Length'} ({unit})
            <input name="length" type="number" step="any" min="0" max="1000000" inputMode="decimal" required />
          </label>
          {shape !== 'round' && <label className="field">Width ({unit})
            <input name="width" type="number" step="any" min="0" max="1000000" inputMode="decimal" required />
          </label>}
        </div>
        <label className="field">Pool floor
          <select value={sloped ? 'sloped' : 'flat'} onChange={event => setSloped(event.target.value === 'sloped')}>
            <option value="flat">Flat bottom or known average depth</option>
            <option value="sloped">Shallow and deep ends</option>
          </select>
        </label>
        <div className="field-grid" key={String(sloped) + unit}>
          <label className="field">{sloped ? 'Shallow-end depth' : 'Water depth'} ({unit})
            <input name="depth" type="number" step="any" min="0" max="1000000" inputMode="decimal" required />
          </label>
          {sloped && <label className="field">Deep-end depth ({unit})
            <input name="deep" type="number" step="any" min="0" max="1000000" inputMode="decimal" required />
          </label>}
        </div>
        <p role="alert" className="error">{error}</p>
        <button className="primary" type="submit">Calculate pool volume</button>
      </fieldset>
    </form>
    <aside className="surface result-panel" aria-label="Pool diagram and results">
      <div className="technical">
        <svg viewBox="0 0 260 155" role="img" aria-labelledby={diagramId} className="diagram">
          <title id={diagramId}>{poolShapes[shape].label} pool, top view</title>
          <path d={poolShapes[shape].outline} fill="#b9d8d1" stroke="currentColor" strokeWidth="2" />
          <path d={shape === 'round' ? 'M78 78h104' : 'M53 78h154 M130 39v78'}
            fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" />
        </svg>
      </div>
      <p className="formula">Water surface = {poolShapes[shape].formula}</p>
      <h2>Estimated water volume</h2>
      <div role="status" aria-atomic="true">
        {result ? <dl>
          <div><dt>US gallons</dt><dd>{format(result.gallons)} US gal</dd></div>
          <div><dt>Liters</dt><dd>{format(result.liters)} L</dd></div>
          <div><dt>Cubic feet</dt><dd>{format(result.cubicFeet)} ft³</dd></div>
          <div><dt>Average water depth</dt><dd>{format(result.averageDepth)} {unit}</dd></div>
        </dl> : <p className="muted">Enter your pool measurements to see the estimate.</p>}
      </div>
    </aside>
  </div>;
}
