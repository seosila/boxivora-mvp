import { useEffect, useId, useState, type SubmitEvent } from 'react';
import { aquariumVolume, type AquariumShape } from '../lib/aquarium';
import { unitNames } from '../lib/math';
import { tankShapes, tankVolumeUnits } from '../lib/tank';

const units = ['in', 'cm', 'ft', 'm'] as const;
const decimal = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const scientific = new Intl.NumberFormat('en-US', { notation: 'scientific', maximumSignificantDigits: 4 });
function format(value: number) {
  return value !== 0 && (value < 0.01 || value >= 1e12) ? scientific.format(value) : decimal.format(value);
}
const shapes = { rectangle: 'Rectangular fish tank', vertical: 'Cylindrical fish tank' } as const;

export default function AquariumCalculator() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [shape, setShape] = useState<AquariumShape>('rectangle');
  const [unit, setUnit] = useState<(typeof units)[number]>('in');
  const [decorUnit, setDecorUnit] = useState<'gal' | 'L'>('gal');
  const [result, setResult] = useState<ReturnType<typeof aquariumVolume>>(null);
  const [error, setError] = useState('');
  const hint = useId();
  const substrateHint = useId();
  const diagram = useId();
  const bottom = 123;
  const waterHeight = 91 * (result?.depthFraction ?? 0);
  const substrateHeight = 91 * (result?.substrateFraction ?? 0);

  function calculate(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const dimensions = tankShapes[shape].dimensions.map((_, index) => Number(data.get('dimension-' + index)));
    const waterDepth = data.get('water') === '' ? undefined : Number(data.get('water'));
    const substrateDepth = Number(data.get('substrate'));
    const solidPercent = Number(data.get('solids') || '100');
    const decor = Number(data.get('decor'));
    const height = dimensions[dimensions.length - 1];
    const estimate = aquariumVolume(shape, unit, dimensions, waterDepth, substrateDepth, solidPercent, decor, decorUnit);

    setResult(estimate);
    if (estimate) return setError('');
    if (dimensions.some(value => value <= 0)) return setError('Enter inside dimensions greater than zero.');
    if (waterDepth !== undefined && waterDepth > height) return setError('Water depth cannot exceed the inside tank height.');
    if (substrateDepth > (waterDepth ?? height)) return setError('Substrate depth cannot exceed the water depth.');
    setError('Check that substrate and decor displacement together fit below the waterline.');
  }

  return <div className="calculator-grid">
    <form className="surface form-panel" aria-describedby={hint} onSubmit={calculate} onChange={() => { setResult(null); setError(''); }}>
      <h2>Fish tank measurements</h2>
      <p className="muted" id={hint}>Use inside dimensions. Measure water depth from the tank bottom, including the substrate layer. Leave it blank for the full inside height.</p>
      <noscript><p className="error">Enable JavaScript to calculate. Formulas and examples are below.</p></noscript>
      <fieldset className="measurement-fields" disabled={!ready} aria-label="Aquarium calculator controls">
        <div className="field-grid">
          <label className="field">Tank shape
            <select value={shape} onChange={event => setShape(event.target.value as AquariumShape)}>
              {Object.entries(shapes).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
          </label>
          <label className="field">Measurement unit
            <select value={unit} onChange={event => setUnit(event.target.value as (typeof units)[number])}>
              {units.map(key => <option key={key} value={key}>{unitNames[key]}</option>)}
            </select>
          </label>
        </div>
        <div className="field-grid" key={shape + unit}>
          {tankShapes[shape].dimensions.map((label, index) => <label className="field" key={label}>{label} ({unit})
            <input name={'dimension-' + index} type="number" step="any" min="0" max="1000000" inputMode="decimal" required />
          </label>)}
          <label className="field">Water depth ({unit}, optional)
            <input name="water" type="number" step="any" min="0" max="1000000" inputMode="decimal" />
          </label>
          <label className="field">Average substrate depth ({unit}, optional)
            <input name="substrate" type="number" step="any" min="0" max="1000000" inputMode="decimal" aria-describedby={substrateHint} />
          </label>
          <label className="field">Solid share of substrate (%)
            <input name="solids" type="number" step="any" min="0" max="100" inputMode="decimal" defaultValue="100" aria-describedby={substrateHint} />
          </label>
        </div>
        <p className="muted" id={substrateHint}>The default subtracts the whole substrate layer. Enter a lower solid share if you can estimate the space occupied by the grains. Water can fill the gaps.</p>
        <div className="field-grid">
          <label className="field" key={decorUnit}>Submerged decor displacement (optional)
            <input name="decor" type="number" step="any" min="0" max="1000000" inputMode="decimal" />
          </label>
          <label className="field">Decor volume unit
            <select value={decorUnit} onChange={event => setDecorUnit(event.target.value as 'gal' | 'L')}>
              <option value="gal">US gallons</option>
              <option value="L">Liters</option>
            </select>
          </label>
        </div>
        <p role="alert" className="error">{error}</p>
        <button className="primary" type="submit">Calculate aquarium volume</button>
      </fieldset>
    </form>
    <aside className="surface result-panel" aria-label="Aquarium diagram and results">
      <div className="technical">
        <svg viewBox="0 0 260 155" role="img" aria-labelledby={diagram + '-title'} aria-describedby={diagram + '-desc'} className="diagram">
          <title id={diagram + '-title'}>{shapes[shape]} side view</title>
          <desc id={diagram + '-desc'}>{result
            ? 'The waterline is at ' + format(result.depthFraction * 100) + '% of the inside height. The substrate covers ' + format(result.substrateFraction * 100) + '% of the inside height.'
            : 'Enter tank dimensions, water depth, and substrate depth to see a side view.'}</desc>
          <rect x="57" y={bottom - waterHeight} width="146" height={waterHeight} fill="#b9d8d1" />
          <rect x="57" y={bottom - substrateHeight} width="146" height={substrateHeight} fill="#b48b56" />
          <path d="M56 32v92h148V32" fill="none" stroke="currentColor" strokeWidth="2" />
          {shape === 'vertical' && <ellipse cx="130" cy="32" rx="74" ry="11" fill="none" stroke="currentColor" strokeWidth="2" />}
        </svg>
      </div>
      <h2>Aquarium volume</h2>
      <div role="status" aria-atomic="true">
        {result ? <dl>
          {([
            ['Estimated water volume', result.water],
            ['Volume to the waterline', result.waterlineVolume],
            ['Full tank capacity', result.capacity],
          ] as const).map(([label, cubicFeet]) => {
            const { gallons, liters } = tankVolumeUnits(cubicFeet);
            return <div key={label}>
              <dt>{label}</dt>
              <dd>{format(gallons)} US gal</dd>
              <dd className="muted">{format(liters)} L</dd>
            </div>;
          })}
        </dl> : <p className="muted">Enter the aquarium measurements to see the estimate.</p>}
      </div>
    </aside>
  </div>;
}
