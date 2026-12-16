import { useEffect, useId, useState, type SubmitEvent } from 'react';
import { material, shapeVolume, type Shape } from '../lib/math';
import { geometryVolume } from '../lib/geometry';
import { poolShapes, poolVolume, type PoolShape } from '../lib/pool';
import Diagram from './Diagram';

type Kind = 'area' | 'volume' | 'cylinder' | 'pool';
type MetricUnit = 'm' | 'cm';
type Result = { label: string; value: string };
const format = new Intl.NumberFormat('ro-RO', { maximumFractionDigits: 4 });
const tiny = new Intl.NumberFormat('ro-RO', { notation: 'scientific', maximumSignificantDigits: 4 });
const lei = new Intl.NumberFormat('ro-RO', { style: 'currency', currency: 'RON' });
const shapes = {
  prism: { name: 'Paralelipiped dreptunghic', fields: ['Lungime', 'Lățime', 'Înălțime'], formula: 'Lungime × Lățime × Înălțime' },
  cube: { name: 'Cub', fields: ['Latura'], formula: 'Latura³' },
  cylinder: { name: 'Cilindru', fields: ['Rază', 'Înălțime'], formula: 'π × Rază² × Înălțime' },
  sphere: { name: 'Sferă', fields: ['Rază'], formula: '4/3 × π × Rază³' },
  cone: { name: 'Con', fields: ['Rază', 'Înălțime perpendiculară'], formula: 'π × Rază² × Înălțime ÷ 3' },
  pyramid: { name: 'Piramidă cu bază dreptunghiulară', fields: ['Lungimea bazei', 'Lățimea bazei', 'Înălțime perpendiculară'], formula: 'Lungimea bazei × Lățimea bazei × Înălțime ÷ 3' },
} as const;
const pools = { rectangle: 'Dreptunghiular', round: 'Rotund', oval: 'Oval (elipsă)' };
const poolFormulas = { rectangle: 'Lungime × Lățime', round: 'π × (Diametru ÷ 2)²', oval: 'π × Lungime × Lățime ÷ 4' };

function show(value: number, unit: string) {
  return (value > 0 && value < 0.0001 ? tiny : format).format(value) + ' ' + unit;
}

function decimal(data: FormData, name: string) {
  const raw = String(data.get(name) ?? '').trim();
  return /^[+]?(?:\d+(?:[,.]\d*)?|[,.]\d+)$/.test(raw) ? Number(raw.replace(',', '.')) : NaN;
}

function Field({ name, label, optional = false }: { name: string; label: string; optional?: boolean }) {
  return <label className="field">{label}
    <input name={name} inputMode="decimal" required={!optional} />
  </label>;
}

function Units({ name, initial = 'm' }: { name: string; initial?: MetricUnit }) {
  return <select name={name} defaultValue={initial}><option value="m">Metri (m)</option><option value="cm">Centimetri (cm)</option></select>;
}

export default function RomanianCalculator({ kind }: { kind: Kind }) {
  const [rooms, setRooms] = useState([0]);
  const [nextRoom, setNextRoom] = useState(1);
  const [shape, setShape] = useState<Shape>('prism');
  const [pool, setPool] = useState<PoolShape>('rectangle');
  const [unit, setUnit] = useState<MetricUnit>('m');
  const [diameter, setDiameter] = useState(kind === 'cylinder');
  const [sloped, setSloped] = useState(false);
  const [result, setResult] = useState<Result[]>([]);
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const id = useId();
  const fields = kind === 'cylinder' ? [diameter ? 'Diametru' : 'Rază', 'Înălțime'] : shapes[shape].fields;
  const volumeRows = (m3: number, includeCm = true): Result[] => [
    { label: kind === 'pool' ? 'Cantitatea de apă' : 'Volum în litri', value: show(m3 * 1000, 'l') },
    { label: 'Volum în metri cubi', value: show(m3, 'm³') },
    ...(includeCm ? [{ label: 'Volum în centimetri cubi', value: show(m3 * 1_000_000, 'cm³') }] : []),
  ];

  function clear() { setError(''); setResult([]); }

  function calculate(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    clear();
    const data = new FormData(event.currentTarget);
    const positive = (value: number) => Number.isFinite(value) && value > 0;
    const fail = (message = 'Introdu o valoare mai mare decât zero pentru fiecare dimensiune.') => setError(message);
    let rows: Result[];
    if (kind === 'area') {
      const lengths = rooms.flatMap(room => ['length', 'width'].map(key => decimal(data, key + room)));
      if (!lengths.every(positive)) return fail();
      const factor = unit === 'cm' ? 0.01 : 1;
      const area = rooms.reduce((total, _, index) => total + lengths[2 * index] * factor * lengths[2 * index + 1] * factor, 0);
      const optionalNumber = (name: string) => String(data.get(name) ?? '').trim() ? decimal(data, name) : 0;
      const allowance = optionalNumber('allowance');
      const coverage = optionalNumber('coverage');
      const price = optionalNumber('price');
      if (![allowance, coverage, price].every(value => Number.isFinite(value) && value >= 0)) return fail('Introdu valori nenegative pentru pierderi, suprafața pachetului și preț.');
      if (String(data.get('price') ?? '').trim() && coverage <= 0) return fail('Introdu suprafața per pachet pentru a calcula costul.');
      const { adjusted, packs } = material(area, allowance, coverage);
      if (!positive(area) || !positive(adjusted) || (packs !== null && (!Number.isSafeInteger(packs) || !Number.isFinite(packs * price)))) return fail('Valorile introduse depășesc domeniul de calcul.');
      rows = [{ label: 'Suprafață totală', value: show(area, 'm²') }, { label: 'Necesar material cu pierderi', value: show(adjusted, 'm²') }];
      if (packs !== null) rows.push({ label: 'Pachete necesare', value: format.format(packs) });
      if (packs !== null && String(data.get('price') ?? '').trim()) rows.push({ label: 'Cost estimat material', value: lei.format(packs * price) });
    } else if (kind === 'pool') {
      const depth = decimal(data, 'depth');
      const deep = sloped ? decimal(data, 'deep') : depth;
      if (positive(depth) && positive(deep) && deep < depth) return fail('Adâncimea maximă trebuie să fie cel puțin egală cu cea minimă.');
      const estimate = poolVolume(pool, unit, decimal(data, 'size'), decimal(data, 'width'), depth, deep);
      if (!estimate) return fail();
      rows = volumeRows(estimate.liters / 1000, false);
      if (sloped) rows.push({ label: 'Adâncime medie a apei', value: show(estimate.averageDepth, unit) });
    } else {
      const values = fields.map((_, index) => decimal(data, 'size' + index));
      if (!values.every(positive)) return fail();
      const m3 = kind === 'cylinder'
        ? geometryVolume('cylinder', values.map((value, index) => ({ value, unit: data.get('unit' + index) === 'cm' ? 'cm' : 'm' })), diameter, 'm')?.converted
        : shapeVolume(shape, values.map(value => unit === 'cm' ? value / 100 : value));
      if (m3 === undefined || !positive(m3) || !Number.isFinite(m3 * 1_000_000)) return fail('Dimensiunile introduse depășesc domeniul de calcul.');
      rows = volumeRows(m3);
    }
    setResult(rows);
  }

  return <div className="calculator-grid">
    <form className="surface form-panel" aria-describedby={id + '-hint'} onSubmit={calculate} onChange={clear}>
      <h2>Introdu dimensiunile</h2>
      <p className="muted" id={id + '-hint'}>Poți introduce numere zecimale cu virgulă sau punct.</p>
      <noscript><p>Activează JavaScript pentru a folosi calculatorul. Exemplele sunt sub calculator.</p></noscript>
      {kind !== 'cylinder' && <label className="field">Unitate de măsură
        <select value={unit} onChange={event => setUnit(event.target.value === 'cm' ? 'cm' : 'm')}>
          <option value="m">Metri (m)</option><option value="cm">Centimetri (cm)</option>
        </select>
      </label>}
      {kind === 'area' && <>
        {rooms.map((room, index) => <fieldset key={room}>
          <legend>Suprafață {index + 1}</legend>
          <div className="field-grid">
            <Field name={'length' + room} label={'Lungime (' + unit + ')'} />
            <Field name={'width' + room} label={'Lățime (' + unit + ')'} />
          </div>
          {rooms.length > 1 && <button className="secondary" type="button" onClick={() => { setRooms(rooms.filter(item => item !== room)); clear(); }}>Suprafață {index + 1} elimină</button>}
        </fieldset>)}
        <button className="secondary" type="button" onClick={() => { setRooms([...rooms, nextRoom]); setNextRoom(nextRoom + 1); clear(); }}>Adaugă o suprafață</button>
        <fieldset><legend>Pardoseală (opțional)</legend>
          <div className="field-grid">
            <Field name="allowance" label="Pierderi (%)" optional />
            <Field name="coverage" label="Suprafață per pachet (m²)" optional />
            <Field name="price" label="Preț per pachet (lei)" optional />
          </div>
        </fieldset>
      </>}
      {kind === 'volume' && <label className="field">Corp geometric
        <select value={shape} onChange={event => setShape(event.target.value as Shape)}>
          {Object.entries(shapes).map(([key, item]) => <option key={key} value={key}>{item.name}</option>)}
        </select>
      </label>}
      {kind === 'cylinder' && <label className="field">Dimensiune cerc
        <select value={diameter ? 'diameter' : 'radius'} onChange={event => setDiameter(event.target.value === 'diameter')}>
          <option value="diameter">Diametru</option><option value="radius">Rază</option>
        </select>
      </label>}
      {kind === 'volume' && <div className="field-grid">
        {fields.map((field, index) => <Field key={shape + index} name={'size' + index} label={field + ' (' + unit + ')'} />)}
      </div>}
      {kind === 'cylinder' && fields.map((field, index) => <div className="field-grid" key={index}>
        <Field name={'size' + index} label={field} />
        <label className="field">Unitate pentru {field}<Units name={'unit' + index} initial="cm" /></label>
      </div>)}
      {kind === 'pool' && <>
        <label className="field">Forma bazinului<select value={pool} onChange={event => setPool(event.target.value as PoolShape)}>
          {Object.entries(pools).map(([key, title]) => <option key={key} value={key}>{title}</option>)}
        </select></label>
        <div className="field-grid">
          <Field name="size" label={(pool === 'round' ? 'Diametru interior' : 'Lungime interioară') + ' (' + unit + ')'} />
          {pool !== 'round' && <Field name="width" label={'Lățime interioară (' + unit + ')'} />}
        </div>
        <label className="field">Fundul bazinului<select value={sloped ? 'sloped' : 'flat'} onChange={event => setSloped(event.target.value === 'sloped')}>
          <option value="flat">Plat</option><option value="sloped">Pantă uniformă</option>
        </select></label>
        <div className="field-grid">
          <Field name="depth" label={(sloped ? 'Adâncime la capătul cel mai puțin adânc' : 'Adâncimea apei') + ' (' + unit + ')'} />
          {sloped && <Field name="deep" label={'Adâncime la capătul cel mai adânc (' + unit + ')'} />}
        </div>
      </>}
      <button className="primary" type="submit" disabled={!ready}>{kind === 'area' ? 'Calculează suprafața' : kind === 'pool' ? 'Calculează cantitatea de apă' : 'Calculează volumul'}</button>
      <p className="error" role="alert">{error}</p>
    </form>
    <aside className="surface result-panel" aria-label="Schiță și rezultat">
      <div className="technical">
        {kind === 'pool' ? <svg viewBox="0 0 260 155" role="img" aria-label={'Vedere de sus: ' + pools[pool]} className="diagram">
          <path d={poolShapes[pool].outline} stroke="currentColor" strokeWidth="2" fill="none" />
        </svg> : <Diagram shape={kind === 'volume' ? shape : kind} diameter={kind === 'cylinder' && diameter}
          localized={kind === 'area' ? { title: 'Suprafață dreptunghiulară', description: 'Lungimea și lățimea sunt pe laturi alăturate.' } :
            { title: kind === 'cylinder' ? 'Cilindru' : shapes[shape].name, description: kind === 'cylinder' ? 'Înălțimea unește bazele. ' + (diameter ? 'Diametrul trece prin centrul cercului.' : 'Raza leagă centrul cercului de margine.') : 'Schița corpului ales.' }} />}
      </div>
      <p className="formula">{kind === 'area' ? 'Suprafață = Lungime × Lățime' : kind === 'pool' ? 'Suprafața apei = ' + poolFormulas[pool] :
        kind === 'cylinder' && diameter ? 'Volum = π × (Diametru ÷ 2)² × Înălțime' : 'Volum = ' + shapes[kind === 'cylinder' ? 'cylinder' : shape].formula}</p>
      <h2>Rezultat</h2>
      <div role="status" aria-atomic="true">
        {result.length ? <dl>{result.map(row => <div key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl> : <p className="muted">Introdu dimensiunile și pornește calculul.</p>}
      </div>
    </aside>
  </div>;
}
