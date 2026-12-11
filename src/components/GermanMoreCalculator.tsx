import { useEffect, useState, type SubmitEvent } from 'react';
import { aquariumVolume } from '../lib/aquarium';
import { concreteVolume, type ConcreteShape } from '../lib/concrete';
import { geometryVolume } from '../lib/geometry';
import type { GermanMoreKind } from '../lib/german-more';
import { feetPerUnit, type Unit } from '../lib/math';
import { boxDimensions, boxPacking, dimensionalWeight, palletLoad, volumeIn, type Dimensions, type DimensionRounding } from '../lib/shipping';
import { tankVolume, tankVolumeUnits, type TankShape } from '../lib/tank';
import Diagram from './Diagram';

type Field = { key: string; label: string; initial?: string; optional?: boolean; zero?: boolean };
type Result = [string, string];
const meter = ['cm', 'm'] as const;
const mixed = ['cm', 'm', 'ft', 'in', 'yd'] as const;
const de = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 4 });
const scientific = new Intl.NumberFormat('de-DE', { notation: 'scientific', maximumSignificantDigits: 4 });
const format = (value: number, unit = '') => (value > 0 && value < 0.0001 ? scientific : de).format(value) + (unit ? ' ' + unit : '');
const liters = (ft3: number) => tankVolumeUnits(ft3).liters;
const field = (key: string, label: string, options: Partial<Field> = {}): Field => ({ key, label, ...options });
const optional = { optional: true, zero: true };
const bounds = ['Länge', 'Breite', 'Höhe'];
const dimensions = (prefix: string, names: readonly string[], unit?: string) =>
  names.map((label, index) => field(prefix + index, label + (unit ? ' (' + unit + ')' : '')));
const volume = (m3: number): Result[] => [
  ['Volumen in Litern', format(m3 * 1000, 'l')], ['Volumen in Kubikmetern', format(m3, 'm³')], ['Volumen in Kubikzentimetern', format(m3 * 1_000_000, 'cm³')],
];
const tankLabels = {
  horizontal: ['Liegender Zylinder', 'Innendurchmesser', 'Innenlänge'],
  vertical: ['Stehender Zylinder', 'Innendurchmesser', 'Innenhöhe'],
  rectangle: ['Rechteckig', 'Innenlänge', 'Innenbreite', 'Innenhöhe'],
} as const;
const concreteLabels = {
  slab: ['Bodenplatte', 'Länge', 'Breite', 'Stärke'],
  footing: ['Rechteckiges Fundament', 'Länge', 'Breite', 'Tiefe'],
  column: ['Runde Säule oder Pfostenloch', 'Durchmesser', 'Höhe oder Tiefe'],
} as const;
const geometryNames = { sphere: 'Kugel', cone: 'Kegel', prism: 'Quader' };
const weightFields = (noun: string) => [
  field('weight', 'Gewicht pro ' + noun + ' (kg)', { optional: true }),
  field('payload', 'Maximale Nutzlast (kg)', optional),
];
const quantity = field('quantity', 'Stückzahl', { initial: '1' });
const invalid = 'Prüfe die Maße und gib gültige Zahlen ein. Dezimalzahlen kannst du mit Komma oder Punkt eingeben.';
const outOfRange = 'Die eingegebenen Werte liegen außerhalb des Rechenbereichs.';

function read(data: FormData, input: Field): number | undefined {
  const raw = String(data.get(input.key) ?? '').trim();
  if (input.optional && !raw) return undefined;
  const number = /^[+]?(?:\d+(?:[,.]\d*)?|[,.]\d+)$/.test(raw) ? Number(raw.replace(',', '.')) : NaN;
  if (!Number.isFinite(number) || number < 0 || (!input.zero && number === 0)) throw new Error(invalid);
  return number;
}

function readUnit(data: FormData, key: string): Unit {
  const unit = String(data.get(key));
  return mixed.find(value => value === unit) ?? 'cm';
}

function InputGroup({ inputs, units }: { inputs: Field[]; units?: readonly Unit[] }) {
  return <div className="field-grid">{inputs.map(input => (
    <div key={input.key}>
      <label className="field">{input.label}
        <input name={input.key} inputMode="decimal" defaultValue={input.initial} required={!input.optional} />
      </label>
      {units && <label className="field">Einheit für {input.label}
        <select name={input.key + 'unit'}>{units.map(unit => <option key={unit}>{unit}</option>)}</select>
      </label>}
    </div>
  ))}</div>;
}

export default function GermanMoreCalculator({ kind }: { kind: GermanMoreKind }) {
  const [unit, setUnit] = useState<Unit>('cm');
  const [tank, setTank] = useState<TankShape>(kind === 'tank' ? 'horizontal' : 'rectangle');
  const [concrete, setConcrete] = useState<ConcreteShape>('slab');
  const [diameter, setDiameter] = useState(true);
  const [items, setItems] = useState([0]);
  const [nextItem, setNextItem] = useState(1);
  const [result, setResult] = useState<Result[]>([]);
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  const tankMode = kind === 'tank' || kind === 'aquarium';
  const geometry = kind === 'prism' || kind === 'sphere' || kind === 'cone' ? kind : null;
  const independentUnits = Boolean(geometry) || kind === 'concrete';
  const commonUnits = tankMode || kind === 'cbm' || kind === 'box-volume' || kind === 'box-size' || kind === 'packing' || kind === 'pallet';
  const measureUnit = kind === 'dimensional' ? 'cm' : unit;
  const geoNames = geometry === 'prism' ? bounds : [diameter ? 'Durchmesser' : 'Radius', ...(geometry === 'cone' ? ['Senkrechte Höhe'] : [])];
  const mainFields = tankMode ? dimensions('size', tankLabels[tank].slice(1), unit)
    : kind === 'concrete' ? dimensions('size', concreteLabels[concrete].slice(1))
    : geometry ? dimensions('size', geoNames)
    : kind === 'cubic' ? []
    : kind === 'pallet' ? [
      field('deckLength', 'Nutzlänge der Palette (' + unit + ')'), field('deckWidth', 'Nutzbreite der Palette (' + unit + ')'),
      field('palletHeight', 'Höhe der leeren Palette (' + unit + ')'), field('maxHeight', 'Maximale Gesamthöhe (' + unit + ')'),
    ] : dimensions('size', bounds.map(label =>
      kind === 'box-size' ? 'Produkt: ' + label : kind === 'packing' ? 'Karton innen: ' + label :
      kind === 'box-volume' ? label : 'Außenmaß: ' + label), measureUnit);
  const depth = field('depth', 'Füllhöhe ab Boden (' + unit + ', optional)', optional);
  const extraFields = kind === 'tank' ? [depth]
    : kind === 'aquarium' ? [depth, field('substrate', 'Höhe des Bodengrunds (' + unit + ', optional)', optional), field('solid', 'Feststoffanteil (%)', { initial: '100', zero: true }), field('decor', 'Verdrängung durch Dekoration (l, optional)', optional)]
    : kind === 'concrete' ? [quantity, field('allowance', 'Zugabe (%, optional)', optional), field('yield', 'Frischbeton je Sack (l, optional)', { optional: true })]
    : kind === 'cbm' ? [quantity]
    : kind === 'dimensional' ? [field('divisor', 'Volumengewichtsfaktor (cm³/kg)', { initial: '5000' }), field('actual', 'Tatsächliches Paketgewicht (kg, optional)', { optional: true })]
    : kind === 'box-size' ? [field('padding', 'Polsterung pro Seite (' + unit + ')', { initial: '0', zero: true }), field('wall', 'Kartonwandstärke (' + unit + ', optional)', optional)]
    : kind === 'packing' ? [...dimensions('item', bounds.map(label => 'Produkt: ' + label), unit), ...weightFields('Produkt')]
    : kind === 'pallet' ? [...dimensions('item', bounds.map(label => 'Karton: ' + label), unit), ...weightFields('Karton'), field('order', 'Gesamtzahl der Kartons (optional)', { optional: true })] : [];
  const diagramShape = geometry ?? (kind === 'cubic' ? 'prism' : tankMode ? tank === 'horizontal' ? 'tank' : tank === 'vertical' ? 'cylinder' : 'prism' :
    kind === 'concrete' ? concrete === 'column' ? 'column' : 'slab' : kind === 'pallet' ? 'pallet' : 'prism');
  const diagramLabel = tankMode ? tankLabels[tank][0] : kind === 'concrete' ? concreteLabels[concrete][0] :
    geometry ? geometryNames[geometry] : kind === 'pallet' ? 'Palette' : 'Karton';

  function clear() { setError(''); setResult([]); }

  function calculate(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    clear();
    const data = new FormData(event.currentTarget);
    const add = (label: string, value: number, unitLabel = ''): Result => {
      if (!Number.isFinite(value) || value < 0) throw new Error(outOfRange);
      return [label, format(value, unitLabel)];
    };
    const number = (key: string) => {
      const match = [...mainFields, ...extraFields].find(input => input.key === key);
      if (!match) throw new Error(invalid);
      return read(data, match);
    };
    const required = (key: string) => number(key) ?? 0;
    const integer = (value: number) => {
      if (!Number.isSafeInteger(value) || value < 1) throw new Error('Gib für die Stückzahl eine positive ganze Zahl ein.');
      return value;
    };
    const size = mainFields.map(input => input.key).filter(key => key.startsWith('size'));


    const triple = (prefix: string): Dimensions => [required(prefix + '0'), required(prefix + '1'), required(prefix + '2')];
    const weight = () => {
      const each = number('weight');
      const capacity = number('payload');
      if (each === undefined && capacity === undefined) return undefined;
      if (each === undefined || capacity === undefined) throw new Error('Gib Gewicht und Nutzlast gemeinsam ein oder lass beide Felder frei.');
      return { each, capacity };
    };

    try {
      const measured = size.map(required);
      const perUnit = size.map(key => ({ value: required(key), unit: readUnit(data, key + 'unit') }));
      let rows: Result[];
      if (geometry) {
        const value = geometryVolume(geometry, perUnit, diameter, 'm');
        if (!value) throw new Error(invalid);
        rows = volume(value.converted);
      } else {
        switch (kind) {
          case 'cubic': {
            const total = items.reduce((sum, item) => {
              const fields = dimensions('row' + item + '-', bounds);
              const feet = fields.map(input => read(data, input)! * feetPerUnit[readUnit(data, input.key + 'unit')]);
              const count = integer(read(data, { ...quantity, key: 'count' + item })!);
              return sum + volumeIn([feet[0], feet[1], feet[2]], 'ft', 'ft', count);
            }, 0);
            rows = [add('Gesamtvolumen', total, 'ft³'), add('Gesamtvolumen in Kubikmetern', liters(total) / 1000, 'm³'), add('Gesamtvolumen in Litern', liters(total), 'l')];
            break;
          }
          case 'tank': {
            const value = tankVolume(tank, unit, measured, number('depth'));
            if (!value) throw new Error('Prüfe die Innenmaße und die Füllhöhe. Die Füllhöhe darf die Innenhöhe nicht überschreiten.');
            rows = [add('Füllmenge', liters(value.liquid), 'l'), add('Fassungsvermögen', liters(value.capacity), 'l'),
              add('Freies Volumen', liters(value.remaining), 'l'), add('Füllgrad', value.percentFull, '%')];
            break;
          }
          case 'aquarium': {
            if (tank === 'horizontal') throw new Error(invalid);
            const value = aquariumVolume(tank, unit, measured, number('depth'), required('substrate'), required('solid'), required('decor'), 'L');
            if (!value) throw new Error('Prüfe Wasserstand, Bodengrund und Verdrängung. Der Feststoffanteil muss zwischen 0 und 100 % liegen.');
            rows = [add('Geschätzte Wassermenge', liters(value.water), 'l'), add('Volumen bis zur Wasserlinie', liters(value.waterlineVolume), 'l'),
              add('Fassungsvermögen bis zum Rand', liters(value.capacity), 'l')];
            break;
          }
          case 'concrete': {
            const yieldLiters = number('yield');
            const value = concreteVolume(concrete, perUnit, integer(required('quantity')), required('allowance'), yieldLiters === undefined ? undefined : yieldLiters / liters(1));
            if (!value) throw new Error(invalid);
            rows = [add('Betonbedarf mit Zugabe', liters(value.adjusted) / 1000, 'm³'),
              add('Betonbedarf mit Zugabe in Litern', liters(value.adjusted), 'l'), add('Betonbedarf ohne Zugabe', liters(value.cubicFeet) / 1000, 'm³')];
            if (value.bags !== null) rows.push(add('Benötigte Säcke', value.bags));
            break;
          }
          case 'cbm':
          case 'box-volume': {
            const box = triple('size');
            const m3 = volumeIn(box, unit, 'm');
            rows = kind === 'cbm'
              ? [add('Versandvolumen gesamt', m3 * integer(required('quantity')), 'm³'), add('Volumen pro Karton', m3, 'm³')]
              : volume(m3);
            break;
          }
          case 'dimensional': {
            const rounding = String(data.get('rounding')) as DimensionRounding;
            const actual = number('actual');
            const value = dimensionalWeight(triple('size'), required('divisor'), actual, rounding);
            rows = [add('Volumengewicht', value.dimensional, 'kg'), add(actual === undefined ? 'Aufgerundetes Volumengewicht' : 'Geschätztes Abrechnungsgewicht', value.billable, 'kg')];
            if (actual !== undefined) rows.push(add('Tatsächliches Gewicht', actual, 'kg'));
            break;
          }
          case 'box-size': {
            const value = boxDimensions(triple('size'), required('padding'), required('wall'));
            if (!value.outside.every(Number.isFinite)) throw new Error(outOfRange);
            rows = [['Mindest-Innenmaß (L × B × H)', value.inside.map(value => format(value)).join(' × ') + ' ' + unit]];
            if (number('wall') !== undefined) rows.push(['Geschätztes Außenmaß (L × B × H)', value.outside.map(value => format(value)).join(' × ') + ' ' + unit]);
            break;
          }
          case 'packing': {
            const fit = boxPacking(triple('size'), triple('item'), data.has('upright'), weight());
            if (!Number.isSafeInteger(fit.geometry)) throw new Error(outOfRange);
            rows = [add('Stückzahl pro Karton', fit.packed), add('Stückzahl nach Abmessungen', fit.geometry)];
            if (fit.geometry) rows.push(['Anordnung (Länge × Breite × Lagen)', [fit.columns, fit.rows, fit.layers].map(value => format(value)).join(' × ')]);
            break;
          }
          case 'pallet': {
            const height = required('palletHeight');
            const maximum = required('maxHeight');
            if (maximum < height) throw new Error('Die maximale Gesamthöhe darf nicht kleiner als die Palettenhöhe sein.');
            const order = number('order');
            const fit = palletLoad([required('deckLength'), required('deckWidth')], triple('item'), height, maximum, weight(), order === undefined ? undefined : integer(order));
            if (![fit.cases, fit.perLayer, fit.layers].every(Number.isSafeInteger)) throw new Error(outOfRange);
            rows = [add('Kartons pro Palette', fit.cases), add('Kartons pro voller Lage', fit.perLayer), add('Lagen', fit.layers), add('Gesamthöhe', fit.stackHeight, unit)];
            if (fit.pallets !== null) rows.push(add('Benötigte Paletten', fit.pallets));
            if (fit.payload !== null) rows.push(add('Gesamtgewicht der Kartons', fit.payload, 'kg'));
            break;
          }
          default: throw new Error(invalid);
        }
      }
      if (rows.some(([, value]) => value.includes('∞') || value.includes('NaN'))) throw new Error(outOfRange);
      setResult(rows);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : invalid);
    }
  }

  return <div className="calculator-grid">
    <form className="surface form-panel" onSubmit={calculate} onChange={clear}>
      <h2>Maße eingeben</h2>
      <p className="muted">Dezimalzahlen kannst du mit Komma oder Punkt eingeben.{kind === 'dimensional' && ' Gib alle Maße in Zentimetern ein.'}</p>
      <noscript><p>Aktiviere JavaScript, um den Rechner zu verwenden. Die Rechenbeispiele stehen darunter.</p></noscript>
      {tankMode && <label className="field">{kind === 'aquarium' ? 'Beckenform' : 'Tankform'}
        <select value={tank} onChange={event => setTank(event.target.value as TankShape)}>
          {Object.entries(tankLabels).filter(([key]) => kind === 'tank' || key !== 'horizontal')
            .map(([key, labels]) => <option key={key} value={key}>{labels[0]}</option>)}
        </select>
      </label>}
      {kind === 'concrete' && <label className="field">Bauteil
        <select value={concrete} onChange={event => setConcrete(event.target.value as ConcreteShape)}>
          {Object.entries(concreteLabels).map(([key, labels]) => <option key={key} value={key}>{labels[0]}</option>)}
        </select>
      </label>}
      {(geometry === 'sphere' || geometry === 'cone') && <label className="field">Kreisgröße
        <select value={diameter ? 'diameter' : 'radius'} onChange={event => setDiameter(event.target.value === 'diameter')}>
          <option value="diameter">Durchmesser</option><option value="radius">Radius</option>
        </select>
      </label>}
      {commonUnits && <label className="field">Maßeinheit
        <select value={unit} onChange={event => setUnit(event.target.value as Unit)}>{meter.map(item => <option key={item}>{item}</option>)}</select>
      </label>}
      {mainFields.length > 0 && <InputGroup key={tank + concrete + String(diameter) + unit} inputs={mainFields} units={independentUnits ? meter : undefined} />}
      {kind === 'cubic' && <>
        {items.map((item, index) => <fieldset key={item}>
          <legend>Kistengröße {index + 1}</legend>
          <InputGroup inputs={dimensions('row' + item + '-', bounds)} units={mixed} />
          <InputGroup inputs={[{ ...quantity, key: 'count' + item }]} />
          {items.length > 1 && <button className="quiet" type="button" onClick={() => { setItems(items.filter(id => id !== item)); clear(); }}>Kistengröße {index + 1} entfernen</button>}
        </fieldset>)}
        <button className="secondary" type="button" onClick={() => { setItems([...items, nextItem]); setNextItem(nextItem + 1); clear(); }}>Weitere Kistengröße hinzufügen</button>
      </>}
      {extraFields.length > 0 && <InputGroup key={unit} inputs={extraFields} />}
      {kind === 'packing' && <label className="shipping-check"><input type="checkbox" name="upright" /> Produkte aufrecht lassen</label>}
      {kind === 'dimensional' && <label className="field">Abmessungen runden
        <select name="rounding"><option value="entered">Eingegebene Werte verwenden</option><option value="nearest">Auf den nächsten ganzen Zentimeter</option><option value="up">Auf ganze Zentimeter aufrunden</option></select>
      </label>}
      <button className="primary" type="submit" disabled={!ready}>Berechnen</button>
      <p className="error" role="alert">{error}</p>
    </form>
    <aside className="surface result-panel" aria-label="Skizze und Ergebnis">
      <div className="technical"><Diagram shape={diagramShape} diameter={Boolean(geometry) && diameter}
        localized={{ title: diagramLabel, description: 'Schematische Darstellung der eingegebenen Form.' }} /></div>
      <h2>Ergebnis</h2>
      <div role="status" aria-atomic="true">
        {result.length ? <dl>{result.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl> : <p className="muted">Gib deine Maße ein und starte die Berechnung.</p>}
      </div>
    </aside>
  </div>;
}
