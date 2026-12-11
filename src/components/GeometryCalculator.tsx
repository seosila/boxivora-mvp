import { useEffect, useId, useState, type SubmitEvent } from 'react';
import { shapes, unitNames, type Unit } from '../lib/math';
import { geometryUnits, geometryVolume, type GeometryShape } from '../lib/geometry';
import Diagram from './Diagram';

const decimal = new Intl.NumberFormat('en-US', { maximumFractionDigits: 4 });
const scientific = new Intl.NumberFormat('en-US', { notation: 'scientific', maximumSignificantDigits: 5 });

export default function GeometryCalculator({ shape }: { shape: GeometryShape }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [diameter, setDiameter] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof geometryVolume>>(null);
  const [error, setError] = useState('');
  const hint = useId();
  const defaultUnit = shape === 'sphere' ? 'in' : shape === 'cone' ? 'cm' : 'ft';
  const dimensions = diameter ? ['Diameter', ...shapes[shape].dimensions.slice(1)] : shapes[shape].dimensions;
  const formula = diameter ? shapes[shape].formula.replace('radius', '(diameter ÷ 2)') : shapes[shape].formula;

  function calculate(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const entries = dimensions.map((_, index) => ({
      value: Number(data.get('dimension-' + index)),
      unit: data.get('unit-' + index) as Unit,
    }));
    const computed = geometryVolume(shape, entries, diameter, data.get('output') as Unit);
    setResult(computed);
    setError(computed ? '' : 'Enter each dimension as a number greater than zero within the supported range.');
  }

  return <div className="calculator-grid">
    <form className="surface form-panel" aria-describedby={hint} onSubmit={calculate} onChange={() => { setResult(null); setError(''); }}>
      <h2>{shapes[shape].name} measurements</h2>
      <p className="muted" id={hint}>Choose the unit for each measurement and the cubic unit for your result.</p>
      <noscript><p className="error">Enable JavaScript to calculate. The formula and worked example are below.</p></noscript>
      <fieldset className="measurement-fields" disabled={!ready} aria-label="Volume calculator controls">
        {shape !== 'prism' && <label className="field">Circular measurement
          <select value={diameter ? 'diameter' : 'radius'} onChange={event => setDiameter(event.target.value === 'diameter')}>
            <option value="radius">Radius</option>
            <option value="diameter">Diameter</option>
          </select>
        </label>}
        {dimensions.map((label, index) => <div className="field-grid" key={label}>
          <label className="field">{label}
            <input name={'dimension-' + index} type="number" step="any" min="0" max="1000000" inputMode="decimal" required />
          </label>
          <label className="field">{label} unit
            <select name={'unit-' + index} defaultValue={defaultUnit}>
              {geometryUnits.map(unit => <option key={unit} value={unit}>{unitNames[unit]}</option>)}
            </select>
          </label>
        </div>)}
        <label className="field">Result unit
          <select name="output" defaultValue={defaultUnit}>
            {geometryUnits.map(unit => <option key={unit} value={unit}>Cubic {unitNames[unit].toLowerCase()}</option>)}
          </select>
        </label>
        <p role="alert" className="error">{error}</p>
        <button className="primary" type="submit">Calculate volume</button>
      </fieldset>
    </form>
    <aside className="surface result-panel" aria-label="Geometry diagram and result">
      <div className="technical"><Diagram shape={shape} diameter={diameter} /></div>
      <p className="formula">Volume = {formula}</p>
      <h2>Calculated volume</h2>
      <div role="status" aria-atomic="true">
        {result ? <dl><div>
          <dt>Cubic {unitNames[result.unit].toLowerCase()}</dt>
          <dd>{(result.converted < 0.0001 || result.converted >= 1e12 ? scientific : decimal).format(result.converted)} {result.unit}³</dd>
        </div></dl> : <p className="muted">Enter the measurements to see the volume.</p>}
      </div>
    </aside>
  </div>;
}
