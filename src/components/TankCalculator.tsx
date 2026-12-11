import { useEffect, useId, useState, type SubmitEvent } from 'react';
import { unitNames, type Unit } from '../lib/math';
import { tankShapes, tankVolume, tankVolumeUnits, type TankShape } from '../lib/tank';

const units = ['ft', 'in', 'm', 'cm'] as const;
const decimal = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const scientific = new Intl.NumberFormat('en-US', { notation: 'scientific', maximumSignificantDigits: 4 });
function format(value: number) {
  return value !== 0 && (value < 0.01 || value >= 1e12) ? scientific.format(value) : decimal.format(value);
}

function TankDiagram({ shape, depthFraction }: { shape: TankShape; depthFraction: number | undefined }) {
  const id = useId();
  const outline = {
    horizontal: 'M80 77a50 50 0 1 0 100 0a50 50 0 1 0-100 0',
    vertical: 'M82 34a48 14 0 0 1 96 0v86a48 14 0 0 1-96 0Z',
    rectangle: 'M58 31h144v96H58Z',
  }[shape];
  const bottom = shape === 'vertical' ? 134 : 127;
  const top = shape === 'vertical' ? 20 : shape === 'horizontal' ? 27 : 31;
  const fillHeight = (bottom - top) * (depthFraction ?? 0);

  return <svg viewBox="0 0 260 155" role="img" aria-labelledby={id + '-title'} aria-describedby={id + '-description'} className="diagram">
    <title id={id + '-title'}>{tankShapes[shape].label} fill diagram</title>
    <desc id={id + '-description'}>{shape === 'horizontal' ? 'Circular end view.' : 'Tank elevation.'} {depthFraction === undefined
      ? 'Enter measurements to show the liquid level.'
      : 'The shaded area shows the liquid level at ' + format(depthFraction * 100) + ' percent of the inside height.'}</desc>
    <defs><clipPath id={id + '-clip'}><path d={outline} /></clipPath></defs>
    <rect x="50" y={bottom - fillHeight} width="160" height={fillHeight} fill="#b9d8d1" clipPath={'url(#' + id + '-clip)'} />
    <path d={outline} fill="none" stroke="currentColor" strokeWidth="2" />
    {shape === 'vertical' && <ellipse cx="130" cy="34" rx="48" ry="14" fill="none" stroke="currentColor" strokeWidth="1.5" />}
  </svg>;
}

export default function TankCalculator() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [shape, setShape] = useState<TankShape>('horizontal');
  const [unit, setUnit] = useState<Unit>('ft');
  const [result, setResult] = useState<ReturnType<typeof tankVolume>>(null);
  const [error, setError] = useState('');
  const hint = useId();

  function calculate(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const dimensions = tankShapes[shape].dimensions.map((_, index) => Number(data.get('dimension-' + index)));
    const depth = data.get('depth') === '' ? undefined : Number(data.get('depth'));
    const estimate = tankVolume(shape, unit, dimensions, depth);
    setResult(estimate);
    const maxDepth = shape === 'horizontal' ? dimensions[0] : dimensions[dimensions.length - 1];
    setError(estimate ? '' : depth !== undefined && depth > maxDepth
      ? 'Liquid depth cannot exceed the inside ' + (shape === 'horizontal' ? 'diameter.' : 'height.')
      : 'Enter positive tank dimensions and a liquid depth within the supported range.');
  }

  return <div className="calculator-grid">
    <form className="surface form-panel" aria-describedby={hint} onSubmit={calculate} onChange={() => { setResult(null); setError(''); }}>
      <h2>Tank measurements</h2>
      <p className="muted" id={hint}>Use inside dimensions and measure liquid depth vertically from the bottom. Leave depth blank for a full tank.</p>
      <noscript><p className="error">Enable JavaScript to calculate. See the worked example and formulas below.</p></noscript>
      <fieldset className="measurement-fields" disabled={!ready} aria-label="Tank calculator controls">
        <div className="field-grid">
          <label className="field">Tank shape
            <select value={shape} onChange={event => setShape(event.target.value as TankShape)}>
              {Object.entries(tankShapes).map(([key, tank]) => <option key={key} value={key}>{tank.label}</option>)}
            </select>
          </label>
          <label className="field">Measurement unit
            <select value={unit} onChange={event => setUnit(event.target.value as Unit)}>
              {units.map(key => <option key={key} value={key}>{unitNames[key]}</option>)}
            </select>
          </label>
        </div>
        <div className="field-grid" key={shape + unit}>
          {tankShapes[shape].dimensions.map((name, index) => <label className="field" key={name}>{name} ({unit})
            <input name={'dimension-' + index} type="number" step="any" min="0" max="1000000" inputMode="decimal" required />
          </label>)}
          <label className="field">Liquid depth ({unit}, optional)
            <input name="depth" type="number" step="any" min="0" max="1000000" inputMode="decimal" />
          </label>
        </div>
        <p role="alert" className="error">{error}</p>
        <button className="primary" type="submit">Calculate tank volume</button>
      </fieldset>
    </form>
    <aside className="surface result-panel" aria-label="Tank diagram and results">
      <div className="technical"><TankDiagram shape={shape} depthFraction={result?.depthFraction} /></div>
      <h2>Tank volume and capacity</h2>
      <div role="status" aria-atomic="true">
        {result ? <dl>
          {([
            ['Liquid volume', result.liquid],
            ['Total capacity', result.capacity],
            ['Remaining capacity', result.remaining],
          ] as const).map(([label, cubicFeet]) => {
            const { gallons, liters } = tankVolumeUnits(cubicFeet);
            return <div key={label}>
              <dt>{label}</dt>
              <dd>{format(gallons)} US gal</dd>
              <dd className="muted">{format(liters)} L · {format(cubicFeet)} ft³</dd>
            </div>;
          })}
          <div><dt>Tank filled by volume</dt><dd>{format(result.percentFull)}%</dd></div>
        </dl> : <p className="muted">Enter the tank measurements to see the estimate.</p>}
      </div>
    </aside>
  </div>;
}
