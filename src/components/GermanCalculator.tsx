import { useEffect, useId, useState, type SubmitEvent } from 'react';
import { material, shapeVolume, type Shape } from '../lib/math';
import { geometryVolume } from '../lib/geometry';
import { poolShapes, poolVolume, type PoolShape } from '../lib/pool';
import Diagram from './Diagram';

type Kind = 'area' | 'volume' | 'cylinder' | 'pool';
type MetricUnit = 'm' | 'cm';
type Result = { label: string; value: string };
const format = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 4 });
const tiny = new Intl.NumberFormat('de-DE', { notation: 'scientific', maximumSignificantDigits: 4 });
const euros = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });
const shapes = {
  prism: { name: 'Quader', fields: ['Länge', 'Breite', 'Höhe'], formula: 'Länge × Breite × Höhe' },
  cube: { name: 'Würfel', fields: ['Kantenlänge'], formula: 'Kantenlänge³' },
  cylinder: { name: 'Zylinder', fields: ['Radius', 'Höhe'], formula: 'π × Radius² × Höhe' },
  sphere: { name: 'Kugel', fields: ['Radius'], formula: '4/3 × π × Radius³' },
  cone: { name: 'Kegel', fields: ['Radius', 'Senkrechte Höhe'], formula: 'π × Radius² × Höhe ÷ 3' },
  pyramid: { name: 'Pyramide mit rechteckiger Grundfläche', fields: ['Grundlänge', 'Grundbreite', 'Senkrechte Höhe'], formula: 'Grundlänge × Grundbreite × Höhe ÷ 3' },
} as const;
const pools = { rectangle: 'Rechteckig', round: 'Rund', oval: 'Oval (Ellipse)' };
const poolFormulas = { rectangle: 'Länge × Breite', round: 'π × (Durchmesser ÷ 2)²', oval: 'π × Länge × Breite ÷ 4' };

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
  return <select name={name} defaultValue={initial}><option value="m">Meter (m)</option><option value="cm">Zentimeter (cm)</option></select>;
}

export default function GermanCalculator({ kind }: { kind: Kind }) {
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
  const fields = kind === 'cylinder' ? [diameter ? 'Durchmesser' : 'Radius', 'Höhe'] : shapes[shape].fields;
  const volumeRows = (m3: number, includeCm = true): Result[] => [
    { label: kind === 'pool' ? 'Wassermenge' : 'Volumen in Litern', value: show(m3 * 1000, 'l') },
    { label: 'Volumen in Kubikmetern', value: show(m3, 'm³') },
    ...(includeCm ? [{ label: 'Volumen in Kubikzentimetern', value: show(m3 * 1_000_000, 'cm³') }] : []),
  ];

  function clear() { setError(''); setResult([]); }

  function calculate(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    clear();
    const data = new FormData(event.currentTarget);
    const positive = (value: number) => Number.isFinite(value) && value > 0;
    const fail = (message = 'Gib für alle Maße eine Zahl größer als null ein.') => setError(message);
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
      if (![allowance, coverage, price].every(value => Number.isFinite(value) && value >= 0)) return fail('Gib für Verschnitt, Paketfläche und Preis eine Zahl ab null ein.');
      if (String(data.get('price') ?? '').trim() && coverage <= 0) return fail('Gib die Fläche pro Paket ein, um die Kosten zu berechnen.');
      const { adjusted, packs } = material(area, allowance, coverage);
      if (!positive(area) || !positive(adjusted) || (packs !== null && (!Number.isSafeInteger(packs) || !Number.isFinite(packs * price)))) return fail('Die eingegebenen Werte liegen außerhalb des Rechenbereichs.');
      rows = [{ label: 'Gesamtfläche', value: show(area, 'm²') }, { label: 'Materialbedarf mit Verschnitt', value: show(adjusted, 'm²') }];
      if (packs !== null) rows.push({ label: 'Benötigte Pakete', value: format.format(packs) });
      if (packs !== null && String(data.get('price') ?? '').trim()) rows.push({ label: 'Geschätzte Materialkosten', value: euros.format(packs * price) });
    } else if (kind === 'pool') {
      const depth = decimal(data, 'depth');
      const deep = sloped ? decimal(data, 'deep') : depth;
      if (positive(depth) && positive(deep) && deep < depth) return fail('Die Tiefe am tiefen Ende muss mindestens so groß sein wie am flachen Ende.');
      const estimate = poolVolume(pool, unit, decimal(data, 'size'), decimal(data, 'width'), depth, deep);
      if (!estimate) return fail();
      rows = volumeRows(estimate.liters / 1000, false);
      if (sloped) rows.push({ label: 'Mittlere Wassertiefe', value: show(estimate.averageDepth, unit) });
    } else {
      const values = fields.map((_, index) => decimal(data, 'size' + index));
      if (!values.every(positive)) return fail();
      const m3 = kind === 'cylinder'
        ? geometryVolume('cylinder', values.map((value, index) => ({ value, unit: data.get('unit' + index) === 'cm' ? 'cm' : 'm' })), diameter, 'm')?.converted
        : shapeVolume(shape, values.map(value => unit === 'cm' ? value / 100 : value));
      if (m3 === undefined || !positive(m3) || !Number.isFinite(m3 * 1_000_000)) return fail('Die eingegebenen Maße liegen außerhalb des Rechenbereichs.');
      rows = volumeRows(m3);
    }
    setResult(rows);
  }

  return <div className="calculator-grid">
    <form className="surface form-panel" aria-describedby={id + '-hint'} onSubmit={calculate} onChange={clear}>
      <h2>Maße eingeben</h2>
      <p className="muted" id={id + '-hint'}>Dezimalzahlen kannst du mit Komma oder Punkt eingeben.</p>
      <noscript><p>Aktiviere JavaScript, um den Rechner zu verwenden. Die Rechenbeispiele findest du unter dem Rechner.</p></noscript>
      {kind !== 'cylinder' && <label className="field">Maßeinheit
        <select value={unit} onChange={event => setUnit(event.target.value === 'cm' ? 'cm' : 'm')}>
          <option value="m">Meter (m)</option><option value="cm">Zentimeter (cm)</option>
        </select>
      </label>}
      {kind === 'area' && <>
        {rooms.map((room, index) => <fieldset key={room}>
          <legend>Teilfläche {index + 1}</legend>
          <div className="field-grid">
            <Field name={'length' + room} label={'Länge (' + unit + ')'} />
            <Field name={'width' + room} label={'Breite (' + unit + ')'} />
          </div>
          {rooms.length > 1 && <button className="secondary" type="button" onClick={() => { setRooms(rooms.filter(item => item !== room)); clear(); }}>Teilfläche {index + 1} entfernen</button>}
        </fieldset>)}
        <button className="secondary" type="button" onClick={() => { setRooms([...rooms, nextRoom]); setNextRoom(nextRoom + 1); clear(); }}>Weitere Teilfläche hinzufügen</button>
        <fieldset><legend>Bodenbelag (optional)</legend>
          <div className="field-grid">
            <Field name="allowance" label="Verschnitt (%)" optional />
            <Field name="coverage" label="Fläche pro Paket (m²)" optional />
            <Field name="price" label="Preis pro Paket (€)" optional />
          </div>
        </fieldset>
      </>}
      {kind === 'volume' && <label className="field">Körper
        <select value={shape} onChange={event => setShape(event.target.value as Shape)}>
          {Object.entries(shapes).map(([key, item]) => <option key={key} value={key}>{item.name}</option>)}
        </select>
      </label>}
      {kind === 'cylinder' && <label className="field">Kreisgröße
        <select value={diameter ? 'diameter' : 'radius'} onChange={event => setDiameter(event.target.value === 'diameter')}>
          <option value="diameter">Durchmesser</option><option value="radius">Radius</option>
        </select>
      </label>}
      {kind === 'volume' && <div className="field-grid">
        {fields.map((field, index) => <Field key={shape + index} name={'size' + index} label={field + ' (' + unit + ')'} />)}
      </div>}
      {kind === 'cylinder' && fields.map((field, index) => <div className="field-grid" key={index}>
        <Field name={'size' + index} label={field} />
        <label className="field">Einheit für {field}<Units name={'unit' + index} initial="cm" /></label>
      </div>)}
      {kind === 'pool' && <>
        <label className="field">Beckenform<select value={pool} onChange={event => setPool(event.target.value as PoolShape)}>
          {Object.entries(pools).map(([key, title]) => <option key={key} value={key}>{title}</option>)}
        </select></label>
        <div className="field-grid">
          <Field name="size" label={(pool === 'round' ? 'Innendurchmesser' : 'Innenlänge') + ' (' + unit + ')'} />
          {pool !== 'round' && <Field name="width" label={'Innenbreite (' + unit + ')'} />}
        </div>
        <label className="field">Beckenboden<select value={sloped ? 'sloped' : 'flat'} onChange={event => setSloped(event.target.value === 'sloped')}>
          <option value="flat">Eben</option><option value="sloped">Gleichmäßig abfallend</option>
        </select></label>
        <div className="field-grid">
          <Field name="depth" label={(sloped ? 'Tiefe am flachen Ende' : 'Wassertiefe') + ' (' + unit + ')'} />
          {sloped && <Field name="deep" label={'Tiefe am tiefen Ende (' + unit + ')'} />}
        </div>
      </>}
      <button className="primary" type="submit" disabled={!ready}>{kind === 'area' ? 'Fläche berechnen' : kind === 'pool' ? 'Wassermenge berechnen' : 'Volumen berechnen'}</button>
      <p className="error" role="alert">{error}</p>
    </form>
    <aside className="surface result-panel" aria-label="Skizze und Ergebnis">
      <div className="technical">
        {kind === 'pool' ? <svg viewBox="0 0 260 155" role="img" aria-label={'Draufsicht: ' + pools[pool]} className="diagram">
          <path d={poolShapes[pool].outline} stroke="currentColor" strokeWidth="2" fill="none" />
        </svg> : <Diagram shape={kind === 'volume' ? shape : kind} diameter={kind === 'cylinder' && diameter}
          localized={kind === 'area' ? { title: 'Rechteckige Teilfläche', description: 'Die Länge und die Breite liegen an benachbarten Seiten.' } :
            { title: kind === 'cylinder' ? 'Zylinder' : shapes[shape].name, description: kind === 'cylinder' ? 'Die Höhe verbindet die Grundflächen. ' + (diameter ? 'Der Durchmesser verläuft durch den Kreismittelpunkt.' : 'Der Radius reicht vom Kreismittelpunkt zum Rand.') : 'Skizze des gewählten Körpers.' }} />}
      </div>
      <p className="formula">{kind === 'area' ? 'Teilfläche = Länge × Breite' : kind === 'pool' ? 'Wasserfläche = ' + poolFormulas[pool] :
        kind === 'cylinder' && diameter ? 'Volumen = π × (Durchmesser ÷ 2)² × Höhe' : 'Volumen = ' + shapes[kind === 'cylinder' ? 'cylinder' : shape].formula}</p>
      <h2>Ergebnis</h2>
      <div role="status" aria-atomic="true">
        {result.length ? <dl>{result.map(row => <div key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl> : <p className="muted">Gib deine Maße ein und starte die Berechnung.</p>}
      </div>
    </aside>
  </div>;
}
