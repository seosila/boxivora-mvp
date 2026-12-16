import { useState, useEffect, type SubmitEvent } from 'react';
import { boardVolume, logVolume, stackVolume, convertWood, logYield, meterPerWoodUnit, type WoodKind, type WoodUnit, type WoodMeasure } from '../lib/wood';
import { woodTools, type Language } from '../lib/wood-content';
import Diagram from './Diagram';
const copy = {
  en: { input:'Enter measurements', hint:'Use a decimal point or comma. Measure actual sizes.', length:'Length', width:'Width', height:'Height', thickness:'Thickness', depth:'Depth', mid:'Mid-diameter', small:'Small-end diameter, inside bark', qty:'Quantity', add:'Add a size', remove:'Remove size', group:'Size', unit:'Unit', cross:'Cross-section unit', long:'Length unit', amount:'Amount to convert', from:'From unit', stackedFactor:'Solid wood in stacked wood (%)', looseFactor:'Solid wood in loose wood (%)', factors:'Adjust the example factors to your own wood and packing method.', price:'Price per unit (optional)', basis:'Price basis', calculate:'Calculate', result:'Result', empty:'Enter measurements and calculate.', invalid:'Check measurements, positive quantities, factors and price. Log yield requires 6–60 in diameter and 8–32 ft length.', solid:'Solid wood (m³ / FM)', stacked:'Stacked volume (m³ / RM / ster)', loose:'Loose volume (m³ / SRM)', cord:'Full cords (128 ft³ stacked)', bf:'Board feet (BF)', ft3:'Cubic feet (ft³)', cost:'Estimated cost', table:'Log volume table (m³ per log)', diameter:'Mid-diameter (cm)', tableHint:'Volumes at the listed lengths, using the midpoint diameter. Values are estimates. Scroll horizontally to see every length.', js:'Enable JavaScript to calculate. Worked examples are below.' },
  de: { input:'Maße eingeben', hint:'Dezimalzahlen mit Komma oder Punkt eingeben. Verwende tatsächliche Maße.', length:'Länge', width:'Breite', height:'Höhe', thickness:'Stärke', depth:'Tiefe', mid:'Mittendurchmesser', small:'Durchmesser am dünnen Ende ohne Rinde', qty:'Stückzahl', add:'Weitere Größe hinzufügen', remove:'Größe entfernen', group:'Größe', unit:'Einheit', cross:'Einheit des Querschnitts', long:'Längeneinheit', amount:'Umzurechnende Menge', from:'Ausgangseinheit', stackedFactor:'Festholzanteil geschichtet (%)', looseFactor:'Festholzanteil geschüttet (%)', factors:'Passe die beispielhaften Anteile an Holz und Schichtung an.', price:'Preis je Einheit (optional)', basis:'Preiseinheit', calculate:'Berechnen', result:'Ergebnis', empty:'Gib Maße ein und starte die Berechnung.', invalid:'Prüfe Maße, positive Stückzahlen, Anteile und Preis. Der Schnittholzertrag benötigt 6–60 Zoll Durchmesser und 8–32 Fuß Länge.', solid:'Festmeter (m³ / FM)', stacked:'Raummeter (m³ / RM / Ster)', loose:'Schüttraummeter (m³ / SRM)', cord:'Cord (128 ft³ geschichtet)', bf:'Board Feet (BF)', ft3:'Kubikfuß (ft³)', cost:'Geschätzte Kosten', table:'Rundholz-Kubiktabelle (m³ pro Stamm)', diameter:'Mittendurchmesser (cm)', tableHint:'Volumen für die angezeigten Stammlängen. Näherungswerte mit Mittendurchmesser. Scrolle horizontal, um alle Längen zu sehen.', js:'Aktiviere JavaScript zur Berechnung. Rechenbeispiele stehen darunter.' },
  ro: { input:'Introdu dimensiunile', hint:'Folosește virgula sau punctul pentru zecimale. Măsoară dimensiunile reale.', length:'Lungime', width:'Lățime', height:'Înălțime', thickness:'Grosime', depth:'Adâncime', mid:'Diametru la mijloc', small:'Diametru la capătul subțire, fără scoarță', qty:'Număr de bucăți', add:'Adaugă o dimensiune', remove:'Elimină dimensiunea', group:'Dimensiune', unit:'Unitate', cross:'Unitatea secțiunii', long:'Unitatea lungimii', amount:'Cantitate de convertit', from:'Unitate inițială', stackedFactor:'Proporție lemn solid în stivă (%)', looseFactor:'Proporție lemn solid în vrac (%)', factors:'Adaptează factorii orientativi la lemnul și modul tău de așezare.', price:'Preț pe unitate (opțional)', basis:'Unitatea de preț', calculate:'Calculează', result:'Rezultat', empty:'Introdu dimensiunile și pornește calculul.', invalid:'Verifică dimensiunile, cantitățile pozitive, factorii și prețul. Randamentul necesită diametrul de 6–60 inci și lungimea de 8–32 picioare.', solid:'Lemn solid (m³ / FM)', stacked:'Volum stivuit (m³ / metri steri)', loose:'Volum vrac (m³ / SRM)', cord:'Cord (128 ft³ stivuit)', bf:'Board feet (BF)', ft3:'Picioare cubice (ft³)', cost:'Cost estimat', table:'Tabel cubaj lemn rotund (m³/buștean)', diameter:'Diametru la mijloc (cm)', tableHint:'Volume pentru lungimile afișate, calculate din diametrul la mijloc. Valori estimative. Derulează orizontal pentru toate lungimile.', js:'Activează JavaScript pentru calcul. Exemplele sunt mai jos.' }
} as const;
const units = ['mm','cm','m','in','ft'] as const;
const measures = ['solid','stacked','loose','cord','bf'] as const;
const measureLabels = { en: {solid:'Solid m³',stacked:'Stacked m³',loose:'Loose m³',cord:'Cord',bf:'Board feet'}, de:{solid:'Festmeter (FM)',stacked:'Raummeter (RM)',loose:'Schüttraummeter (SRM)',cord:'Cord',bf:'Board Feet'}, ro:{solid:'m³ solid',stacked:'Metru ster',loose:'m³ vrac',cord:'Cord',bf:'Board feet'} } as const;
type Result = [string, number, string?];
export default function WoodCalculator({ kind, lang }: { kind: WoodKind; lang: Language }) {
  const t = copy[lang], locale = {en:'en-US',de:'de-DE',ro:'ro-RO'}[lang];
  const fmt = new Intl.NumberFormat(locale,{maximumFractionDigits:4});
  const money = new Intl.NumberFormat(locale,{style:'currency',currency:{en:'USD',de:'EUR',ro:'RON'}[lang]});
  const [rows,setRows] = useState([0]); const [next,setNext] = useState(1);
  const [results,setResults] = useState<Result[]>([]); const [error,setError] = useState(''); const [ready,setReady] = useState(false);
  const [tableLength,setTableLength] = useState(3);
  useEffect(()=>setReady(true),[]);
  const multi = kind === 'boards' || kind === 'logs' || kind === 'yield';
  const imperial = lang === 'en' && (kind === 'boards' || kind === 'yield' || kind === 'firewood');
  const clear = () => {setError('');setResults([]);};
  function field(name:string,label:string,initial?:string,optional=false){return <label className="field">{label}<input name={name} defaultValue={initial} required={!optional} inputMode="decimal" /></label>;}
  function unit(name:string,label:string,initial:WoodUnit){return <label className="field">{label}<select name={name} defaultValue={initial}>{units.map(u=><option key={u}>{u}</option>)}</select></label>;}
  function measure(name:string,label:string,options:readonly WoodMeasure[],initial:WoodMeasure){return <label className="field">{label}<select name={name} defaultValue={initial}>{options.map(m=><option key={m} value={m}>{measureLabels[lang][m]}</option>)}</select></label>;}
  function calculate(e:SubmitEvent<HTMLFormElement>){
    e.preventDefault();clear();const d=new FormData(e.currentTarget);
    const val=(k:string, optional=false)=>{const s=String(d.get(k)??'').trim();if(optional&&!s)return 0; if(!/^[+]?(?:\d+(?:[,.]\d*)?|[,.]\d+)$/.test(s)) return NaN; return Number(s.replace(',','.'));};
    const u=(k:string)=>String(d.get(k)) as WoodUnit;
    const out:Result[]=[];const add=(label:string,n:number,suffix?:string)=>out.push([label,n,suffix]);
    const price=val('price',true);let costBasis=0;let valid=true;
    if(kind==='boards'){
      let m3=0,bf=0;
      for(const row of rows){const a=boardVolume(val('t'+row)*meterPerWoodUnit[u('cross'+row)],val('w'+row)*meterPerWoodUnit[u('cross'+row)],val('l'+row)*meterPerWoodUnit[u('length'+row)],val('q'+row),'m');if(!a){valid=false;break;}m3+=a.m3;bf+=a.bf;}
      add(t.bf,bf,'BF');add(t.solid,m3,'m³');costBasis=d.get('basis')==='bf'?bf:m3;
    }else if(kind==='logs'){
      let m3=0,ft3=0;
      for(const row of rows){const a=logVolume(val('d'+row),val('l'+row),val('q'+row),u('cross'+row),u('length'+row));if(!a){valid=false;break;}m3+=a.m3;ft3+=a.ft3;}
      add(t.solid,m3,'m³');add(t.ft3,ft3,'ft³');costBasis=m3;
      const l=val('l'+rows[0])*meterPerWoodUnit[u('length'+rows[0])];if(valid&&Number.isFinite(l)&&l>0)setTableLength(l);
    }else if(kind==='yield'){
      let doyle=0,scribner=0,international=0;
      for(const row of rows){const a=logYield(val('d'+row),val('l'+row),val('q'+row),u('cross'+row),u('length'+row));if(!a){valid=false;break;}doyle+=a.doyle;scribner+=a.scribner;international+=a.international;}
      add('Doyle',doyle,'BF');add('Scribner',scribner,'BF');add('International ¼″',international,'BF');
    }else if(kind==='firewood'){
      const a=stackVolume(val('l'),val('h'),val('depth'),u('unit'),val('stack')/100);if(!a)valid=false;else{add(t.stacked,a.stacked,'m³');add(t.cord,a.cord,'cord');add(t.solid,a.solid,'m³');costBasis=d.get('basis')==='cord'?a.cord:a.stacked;}
    }else{
      const a=convertWood(val('amount'),String(d.get('from')) as WoodMeasure,val('stack')/100,val('loose')/100);
      if(!a)valid=false;else measures.forEach(m=>add(t[m],a[m],m==='cord'?'cord':m==='bf'?'BF':'m³'));
    }
    if(!valid||!Number.isFinite(price)||price<0||out.some(([,n])=>!Number.isFinite(n)||n<0)||!Number.isFinite(price*costBasis)){setError(t.invalid);return;}
    if(String(d.get('price')??'').trim())add(t.cost,price*costBasis,'currency');
    setResults(out);
  }
  const lengths=Array.from(new Set([2,3,4,5,tableLength])).sort((a,b)=>a-b);
  return <>
    <div className="calculator-grid">
      <form className="surface form-panel" onSubmit={calculate} onChange={clear}>
        <h2>{t.input}</h2><p className="muted">{t.hint}</p><noscript><p>{t.js}</p></noscript>
        {multi&&rows.map((row,index)=><fieldset key={row}><legend>{t.group} {index+1}</legend>
          <div className="field-grid">
            {unit('cross'+row,t.cross,imperial?'in':kind==='boards'?'mm':'cm')}
            {unit('length'+row,t.long,imperial?'ft':'m')}
            {kind==='boards'?<>{field('t'+row,t.thickness,imperial?'1':'25')}{field('w'+row,t.width,imperial?'6':'150')}</>:field('d'+row,kind==='yield'?t.small:t.mid,imperial?'16':'40')}
            {field('l'+row,t.length,imperial?(kind==='boards'?'8':'16'):'3')}{field('q'+row,t.qty,'1')}
          </div>{rows.length>1&&<button type="button" className="secondary" onClick={()=>{setRows(rows.filter(r=>r!==row));clear();}}>{t.remove} {index+1}</button>}
        </fieldset>)}
        {multi&&rows.length<100&&<button type="button" className="secondary" onClick={()=>{setRows([...rows,next]);setNext(next+1);clear();}}>{t.add}</button>}
        {kind==='firewood'&&<div className="field-grid">{unit('unit',t.unit,imperial?'ft':'m')}{field('l',t.length,imperial?'8':'2')}{field('h',t.height,imperial?'4':'1')}{field('depth',t.depth,imperial?'4':'0.5')}</div>}
        {kind==='conversion'&&<div className="field-grid">{field('amount',t.amount,'1')}{measure('from',t.from,measures,'solid')}</div>}
        {(kind==='firewood'||kind==='conversion')&&<><p className="muted">{t.factors}</p><div className="field-grid">{field('stack',t.stackedFactor,'70')}{kind==='conversion'&&field('loose',t.looseFactor,'40')}</div></>}
        {(kind==='boards'||kind==='logs'||kind==='firewood')&&<div className="field-grid">{field('price',t.price,undefined,true)}{measure('basis',t.basis,kind==='boards'?['bf','solid']:kind==='logs'?['solid']:['stacked','cord'],kind==='boards'&&imperial?'bf':kind==='firewood'&&imperial?'cord':kind==='firewood'?'stacked':'solid')}</div>}
        <button className="primary" type="submit" disabled={!ready}>{t.calculate}</button><p className="error" role="alert">{error}</p>
      </form>
      <aside className="surface result-panel" aria-label={t.result}><div className="technical"><Diagram shape={kind==='logs'||kind==='yield'?'cylinder':'prism'} diameter={kind==='logs'||kind==='yield'} localized={{title:woodTools.find(tool=>tool.kind===kind)![lang].title,description:woodTools.find(tool=>tool.kind===kind)![lang].description}}/></div><h2>{t.result}</h2><div role="status" aria-atomic="true">{results.length?<dl>{results.map(([label,n,suffix])=><div key={label}><dt>{label}</dt><dd>{suffix==='currency'?money.format(n):fmt.format(n)+(suffix?' '+suffix:'')}</dd></div>)}</dl>:<p className="muted">{t.empty}</p>}</div></aside>
    </div>
    {kind==='logs'&&<section className="reading wood-table"><h2>{t.table}</h2><p>{t.tableHint}</p><div style={{overflowX:'auto'}} tabIndex={0} role="region" aria-label={t.table}><table><thead><tr><th scope="col">{t.diameter}</th>{lengths.map(l=><th key={l} scope="col">{fmt.format(l)} m</th>)}</tr></thead><tbody>{Array.from({length:15},(_,i)=>10+i*5).map(d=><tr key={d}><th scope="row">{d}</th>{lengths.map(l=><td key={l}>{fmt.format(logVolume(d,l,1,'cm','m')!.m3)}</td>)}</tr>)}</tbody></table></div></section>}
  </>;
}
