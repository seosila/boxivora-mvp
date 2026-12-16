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
const de = new Intl.NumberFormat('ro-RO', { maximumFractionDigits: 4 });
const scientific = new Intl.NumberFormat('ro-RO', { notation: 'scientific', maximumSignificantDigits: 4 });
const format = (value: number, unit = '') => (value > 0 && value < 0.0001 ? scientific : de).format(value) + (unit ? ' ' + unit : '');
const liters = (ft3: number) => tankVolumeUnits(ft3).liters;
const field = (key: string, label: string, options: Partial<Field> = {}): Field => ({ key, label, ...options });
const optional = { optional: true, zero: true };
const bounds = ['Lungime', 'Lățime', 'Înălțime'];
const dimensions = (prefix: string, names: readonly string[], unit?: string) =>
  names.map((label, index) => field(prefix + index, label + (unit ? ' (' + unit + ')' : '')));
const volume = (m3: number): Result[] => [
  ['Volum în litri', format(m3 * 1000, 'l')], ['Volum în metri cubi', format(m3, 'm³')], ['Volum în centimetri cubi', format(m3 * 1_000_000, 'cm³')],
];
const tankLabels = {
  horizontal: ['Cilindru orizontal', 'Diametru interior', 'Lungime interioară'],
  vertical: ['Cilindru vertical', 'Diametru interior', 'Înălțime interioară'],
  rectangle: ['Dreptunghiular', 'Lungime interioară', 'Lățime interioară', 'Înălțime interioară'],
} as const;
const concreteLabels = {
  slab: ['Placă de beton', 'Lungime', 'Lățime', 'Grosime'],
  footing: ['Fundație dreptunghiulară', 'Lungime', 'Lățime', 'Adâncime'],
  column: ['Coloană rotundă sau gaură pentru stâlp', 'Diametru', 'Înălțime sau adâncime'],
} as const;
const geometryNames = { sphere: 'Sferă', cone: 'Con', prism: 'Paralelipiped dreptunghic' };
const weightFields = (noun: string) => [
  field('weight', 'Greutate per ' + noun + ' (kg)', { optional: true }),
  field('payload', 'Sarcină utilă maximă (kg)', optional),
];
const quantity = field('quantity', 'Număr de bucăți', { initial: '1' });
const invalid = 'Verifică dimensiunile și introdu valori valide. Poți introduce numere zecimale cu virgulă sau punct.';
const outOfRange = 'Valorile introduse depășesc domeniul de calcul.';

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
      {units && <label className="field">Unitate pentru {input.label}
        <select name={input.key + 'unit'}>{units.map(unit => <option key={unit}>{unit}</option>)}</select>
      </label>}
    </div>
  ))}</div>;
}

export default function RomanianMoreCalculator({ kind }: { kind: GermanMoreKind }) {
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
  const geoNames = geometry === 'prism' ? bounds : [diameter ? 'Diametru' : 'Rază', ...(geometry === 'cone' ? ['Înălțime perpendiculară'] : [])];
  const mainFields = tankMode ? dimensions('size', tankLabels[tank].slice(1), unit)
    : kind === 'concrete' ? dimensions('size', concreteLabels[concrete].slice(1))
    : geometry ? dimensions('size', geoNames)
    : kind === 'cubic' ? []
    : kind === 'pallet' ? [
      field('deckLength', 'Lungime utilă palet (' + unit + ')'), field('deckWidth', 'Lățime utilă palet (' + unit + ')'),
      field('palletHeight', 'Înălțime palet gol (' + unit + ')'), field('maxHeight', 'Înălțime totală maximă (' + unit + ')'),
    ] : dimensions('size', bounds.map(label =>
      kind === 'box-size' ? 'Produs: ' + label : kind === 'packing' ? 'Interior cutie: ' + label :
      kind === 'box-volume' ? label : 'Dimensiune exterioară: ' + label), measureUnit);
  const depth = field('depth', 'Nivel de umplere de la bază (' + unit + ', opțional)', optional);
  const extraFields = kind === 'tank' ? [depth]
    : kind === 'aquarium' ? [depth, field('substrate', 'Grosimea substratului (' + unit + ', opțional)', optional), field('solid', 'Proporție solidă (%)', { initial: '100', zero: true }), field('decor', 'Volum dislocat de decorațiuni (l, opțional)', optional)]
    : kind === 'concrete' ? [quantity, field('allowance', 'Rezervă (%, opțional)', optional), field('yield', 'Beton proaspăt per sac (l, opțional)', { optional: true })]
    : kind === 'cbm' ? [quantity]
    : kind === 'dimensional' ? [field('divisor', 'Factor greutate volumetrică (cm³/kg)', { initial: '5000' }), field('actual', 'Greutatea reală a coletului (kg, opțional)', { optional: true })]
    : kind === 'box-size' ? [field('padding', 'Protecție pe fiecare latură (' + unit + ')', { initial: '0', zero: true }), field('wall', 'Grosimea peretelui cutiei (' + unit + ', opțional)', optional)]
    : kind === 'packing' ? [...dimensions('item', bounds.map(label => 'Produs: ' + label), unit), ...weightFields('produs')]
    : kind === 'pallet' ? [...dimensions('item', bounds.map(label => 'Cutie: ' + label), unit), ...weightFields('cutie'), field('order', 'Număr total de cutii (opțional)', { optional: true })] : [];
  const diagramShape = geometry ?? (kind === 'cubic' ? 'prism' : tankMode ? tank === 'horizontal' ? 'tank' : tank === 'vertical' ? 'cylinder' : 'prism' :
    kind === 'concrete' ? concrete === 'column' ? 'column' : 'slab' : kind === 'pallet' ? 'pallet' : 'prism');
  const diagramLabel = tankMode ? tankLabels[tank][0] : kind === 'concrete' ? concreteLabels[concrete][0] :
    geometry ? geometryNames[geometry] : kind === 'pallet' ? 'Palet' : 'cutie';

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
      if (!Number.isSafeInteger(value) || value < 1) throw new Error('Introdu un număr întreg pozitiv de bucăți.');
      return value;
    };
    const size = mainFields.map(input => input.key).filter(key => key.startsWith('size'));


    const triple = (prefix: string): Dimensions => [required(prefix + '0'), required(prefix + '1'), required(prefix + '2')];
    const weight = () => {
      const each = number('weight');
      const capacity = number('payload');
      if (each === undefined && capacity === undefined) return undefined;
      if (each === undefined || capacity === undefined) throw new Error('Introdu atât greutatea, cât și sarcina utilă sau lasă ambele câmpuri necompletate.');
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
            rows = [add('Volum total', total, 'ft³'), add('Volum total în metri cubi', liters(total) / 1000, 'm³'), add('Volum total în litri', liters(total), 'l')];
            break;
          }
          case 'tank': {
            const value = tankVolume(tank, unit, measured, number('depth'));
            if (!value) throw new Error('Verifică dimensiunile interioare și nivelul de umplere. Nivelul de umplere nu poate depăși înălțimea interioară.');
            rows = [add('Volum lichid', liters(value.liquid), 'l'), add('Capacitate', liters(value.capacity), 'l'),
              add('Volum liber', liters(value.remaining), 'l'), add('Grad de umplere', value.percentFull, '%')];
            break;
          }
          case 'aquarium': {
            if (tank === 'horizontal') throw new Error(invalid);
            const value = aquariumVolume(tank, unit, measured, number('depth'), required('substrate'), required('solid'), required('decor'), 'L');
            if (!value) throw new Error('Verifică nivelul apei, substratul și volumul dislocat. Proporția solidă trebuie să fie între 0 și 100%.');
            rows = [add('Cantitate estimată de apă', liters(value.water), 'l'), add('Volum până la nivelul apei', liters(value.waterlineVolume), 'l'),
              add('Capacitate până la margine', liters(value.capacity), 'l')];
            break;
          }
          case 'concrete': {
            const yieldLiters = number('yield');
            const value = concreteVolume(concrete, perUnit, integer(required('quantity')), required('allowance'), yieldLiters === undefined ? undefined : yieldLiters / liters(1));
            if (!value) throw new Error(invalid);
            rows = [add('Necesar beton cu rezervă', liters(value.adjusted) / 1000, 'm³'),
              add('Necesar beton cu rezervă în litri', liters(value.adjusted), 'l'), add('Necesar beton fără rezervă', liters(value.cubicFeet) / 1000, 'm³')];
            if (value.bags !== null) rows.push(add('Saci necesari', value.bags));
            break;
          }
          case 'cbm':
          case 'box-volume': {
            const box = triple('size');
            const m3 = volumeIn(box, unit, 'm');
            rows = kind === 'cbm'
              ? [add('Volum total de transport', m3 * integer(required('quantity')), 'm³'), add('Volum per cutie', m3, 'm³')]
              : volume(m3);
            break;
          }
          case 'dimensional': {
            const rounding = String(data.get('rounding')) as DimensionRounding;
            const actual = number('actual');
            const value = dimensionalWeight(triple('size'), required('divisor'), actual, rounding);
            rows = [add('Greutate volumetrică', value.dimensional, 'kg'), add(actual === undefined ? 'Greutate volumetrică rotunjită' : 'Greutate taxabilă estimată', value.billable, 'kg')];
            if (actual !== undefined) rows.push(add('Greutate reală', actual, 'kg'));
            break;
          }
          case 'box-size': {
            const value = boxDimensions(triple('size'), required('padding'), required('wall'));
            if (!value.outside.every(Number.isFinite)) throw new Error(outOfRange);
            rows = [['Dimensiuni interioare minime (L × l × h)', value.inside.map(value => format(value)).join(' × ') + ' ' + unit]];
            if (number('wall') !== undefined) rows.push(['Dimensiuni exterioare estimate (L × l × h)', value.outside.map(value => format(value)).join(' × ') + ' ' + unit]);
            break;
          }
          case 'packing': {
            const fit = boxPacking(triple('size'), triple('item'), data.has('upright'), weight());
            if (!Number.isSafeInteger(fit.geometry)) throw new Error(outOfRange);
            rows = [add('Bucăți per cutie', fit.packed), add('Bucăți după dimensiuni', fit.geometry)];
            if (fit.geometry) rows.push(['Aranjament (lungime × lățime × straturi)', [fit.columns, fit.rows, fit.layers].map(value => format(value)).join(' × ')]);
            break;
          }
          case 'pallet': {
            const height = required('palletHeight');
            const maximum = required('maxHeight');
            if (maximum < height) throw new Error('Înălțimea totală maximă nu poate fi mai mică decât înălțimea paletului.');
            const order = number('order');
            const fit = palletLoad([required('deckLength'), required('deckWidth')], triple('item'), height, maximum, weight(), order === undefined ? undefined : integer(order));
            if (![fit.cases, fit.perLayer, fit.layers].every(Number.isSafeInteger)) throw new Error(outOfRange);
            rows = [add('Cutii per palet', fit.cases), add('Cutii per strat complet', fit.perLayer), add('Straturi', fit.layers), add('Înălțime totală', fit.stackHeight, unit)];
            if (fit.pallets !== null) rows.push(add('Paleți necesari', fit.pallets));
            if (fit.payload !== null) rows.push(add('Greutate totală cutii', fit.payload, 'kg'));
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
      <h2>Introdu dimensiunile</h2>
      <p className="muted">Poți introduce numere zecimale cu virgulă sau punct.{kind === 'dimensional' && ' Introdu toate dimensiunile în centimetri.'}</p>
      <noscript><p>Activează JavaScript pentru a folosi calculatorul. Exemplele sunt mai jos.</p></noscript>
      {tankMode && <label className="field">{kind === 'aquarium' ? 'Forma bazinului' : 'Forma rezervorului'}
        <select value={tank} onChange={event => setTank(event.target.value as TankShape)}>
          {Object.entries(tankLabels).filter(([key]) => kind === 'tank' || key !== 'horizontal')
            .map(([key, labels]) => <option key={key} value={key}>{labels[0]}</option>)}
        </select>
      </label>}
      {kind === 'concrete' && <label className="field">Element constructiv
        <select value={concrete} onChange={event => setConcrete(event.target.value as ConcreteShape)}>
          {Object.entries(concreteLabels).map(([key, labels]) => <option key={key} value={key}>{labels[0]}</option>)}
        </select>
      </label>}
      {(geometry === 'sphere' || geometry === 'cone') && <label className="field">Dimensiune cerc
        <select value={diameter ? 'diameter' : 'radius'} onChange={event => setDiameter(event.target.value === 'diameter')}>
          <option value="diameter">Diametru</option><option value="radius">Rază</option>
        </select>
      </label>}
      {commonUnits && <label className="field">Unitate de măsură
        <select value={unit} onChange={event => setUnit(event.target.value as Unit)}>{meter.map(item => <option key={item}>{item}</option>)}</select>
      </label>}
      {mainFields.length > 0 && <InputGroup key={tank + concrete + String(diameter) + unit} inputs={mainFields} units={independentUnits ? meter : undefined} />}
      {kind === 'cubic' && <>
        {items.map((item, index) => <fieldset key={item}>
          <legend>Dimensiune cutie {index + 1}</legend>
          <InputGroup inputs={dimensions('row' + item + '-', bounds)} units={mixed} />
          <InputGroup inputs={[{ ...quantity, key: 'count' + item }]} />
          {items.length > 1 && <button className="quiet" type="button" onClick={() => { setItems(items.filter(id => id !== item)); clear(); }}>Dimensiune cutie {index + 1} elimină</button>}
        </fieldset>)}
        <button className="secondary" type="button" onClick={() => { setItems([...items, nextItem]); setNextItem(nextItem + 1); clear(); }}>Adaugă o dimensiune de cutie</button>
      </>}
      {extraFields.length > 0 && <InputGroup key={unit} inputs={extraFields} />}
      {kind === 'packing' && <label className="shipping-check"><input type="checkbox" name="upright" /> Păstrează produsele verticale</label>}
      {kind === 'dimensional' && <label className="field">Rotunjire dimensiuni
        <select name="rounding"><option value="entered">Folosește valorile introduse</option><option value="nearest">La cel mai apropiat centimetru întreg</option><option value="up">Rotunjește în sus la centimetri întregi</option></select>
      </label>}
      <button className="primary" type="submit" disabled={!ready}>Calculează</button>
      <p className="error" role="alert">{error}</p>
    </form>
    <aside className="surface result-panel" aria-label="Schiță și rezultat">
      <div className="technical"><Diagram shape={diagramShape} diameter={Boolean(geometry) && diameter}
        localized={{ title: diagramLabel, description: 'Reprezentarea schematică a formei introduse.' }} /></div>
      <h2>Rezultat</h2>
      <div role="status" aria-atomic="true">
        {result.length ? <dl>{result.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl> : <p className="muted">Introdu dimensiunile și pornește calculul.</p>}
      </div>
    </aside>
  </div>;
}
