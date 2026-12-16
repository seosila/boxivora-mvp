export type MaterialKind = 'yards' | 'tile' | 'flooring' | 'paint' | 'gravel';
export type System = 'metric' | 'imperial';
export type Row = { length:number; width:number; depth:number; deduction:number; edge:number; ceiling:boolean };
export type Options = { waste:number; tileL:number; tileW:number; gap:number; perBox:number; packCoverage:number; underlayCoverage:number; trimLength:number; coats:number; coverage:number; container:number; density:number; price:number; underlayPrice:number; trimPrice:number; labor:number; delivery:number };
export type Result = { key:string; value:number; unit:string };
const pos=(n:number)=>Number.isFinite(n)&&n>0;
const nonneg=(n:number)=>Number.isFinite(n)&&n>=0;
const whole=(n:number)=>Number.isSafeInteger(n)&&n>0;
const ceil=(n:number)=>Math.ceil(n- Math.min(1e-8, Math.abs(n)*Number.EPSILON*4));
export const CUBIC_YARD_M3=0.9144**3;
export const US_GALLON_L=3.785411784;
export function calculateMaterials(kind:MaterialKind,system:System,rows:Row[],o:Options):Result[]|null {
  const ft=system==='imperial', u=ft?'ft':'m', aunit=ft?'ft²':'m²', vunit=ft?'yd³':'m³', liquid=ft?'US gal':'L';
  if(!rows.length||rows.length>100||!nonneg(o.waste)||o.waste>100||![o.price,o.underlayPrice,o.trimPrice,o.labor,o.delivery].every(nonneg))return null;
  if(rows.some(r=>!pos(r.length)||!pos(r.width)||!nonneg(r.deduction)||!nonneg(r.edge)||((kind==='yards'||kind==='gravel'||kind==='paint')&&!pos(r.depth))))return null;
  const area=rows.reduce((s,r)=>s+r.length*r.width,0);
  const factor=1+o.waste/100;
  const results:Result[]=[]; const add=(key:string,value:number,unit='')=>results.push({key,value,unit});
  if(kind==='yards'||kind==='gravel'){
    const volume=rows.reduce((s,r)=>s+r.length*r.width*r.depth/(ft?12:100),0); // ft³ or m³
    const m3=volume*(ft?0.3048**3:1), yd3=m3/CUBIC_YARD_M3;
    const order=m3*factor, orderYd=order/CUBIC_YARD_M3;
    add('area',area,aunit); add('baseVolume',ft?yd3:m3,vunit);
    add('orderVolume',ft?orderYd:order,vunit); add('convertedVolume',ft?order:orderYd,ft?'m³':'yd³');
    if(kind==='gravel'){
      if(!pos(o.density))return null;
      const tonnes=order*o.density;
      add('mass',tonnes,'t');add('shortTons',tonnes*1000/907.18474,'US ton');
      add('totalCost',(ft?tonnes*1000/907.18474:tonnes)*o.price+o.delivery,'money');
    }else add('totalCost',(ft?orderYd:order)*o.price+o.delivery,'money');
  }else if(kind==='tile'){
    if(!pos(o.tileL)||!pos(o.tileW)||!nonneg(o.gap)||!whole(o.perBox))return null;
    const tileL=o.tileL/(ft?12:100),tileW=o.tileW/(ft?12:100),gap=o.gap/(ft?12:1000);
    // Conservative grid count, each rectangular surface independently; cuts not reused.
    const pieces=rows.reduce((s,r)=>s+ceil((r.length+gap)/(tileL+gap))*ceil((r.width+gap)/(tileW+gap)),0);
    const needed=ceil(pieces*factor), boxes=ceil(needed/o.perBox);
    add('area',area,aunit); add('tilesBase',pieces); add('tilesNeeded',needed); add('boxes',boxes);add('buyTiles',boxes*o.perBox);add('totalCost',boxes*o.price,'money');
  }else if(kind==='flooring'){
    if(!pos(o.packCoverage)||!nonneg(o.underlayCoverage)||!nonneg(o.trimLength)||rows.some(r=>r.deduction>=r.length*r.width||r.edge>2*(r.length+r.width)))return null;
    const net=rows.reduce((s,r)=>s+r.length*r.width-r.deduction,0), edge=rows.reduce((s,r)=>s+2*(r.length+r.width)-r.edge,0);
    const packs=ceil(net*factor/o.packCoverage), rolls=o.underlayCoverage?ceil(net*factor/o.underlayCoverage):0, trim=o.trimLength?ceil(edge*factor/o.trimLength):0;
    add('netArea',net,aunit);add('orderArea',net*factor,aunit);add('packs',packs);add('rolls',rolls);add('trimEdge',edge,u);add('trim',trim);add('totalCost',packs*o.price+rolls*o.underlayPrice+trim*o.trimPrice+net*o.labor,'money');
  }else if(kind==='paint'){
    if(!whole(o.coats)||!pos(o.coverage)||!pos(o.container)||rows.some(r=>r.deduction>=2*(r.length+r.width)*r.depth))return null;
    const net=rows.reduce((s,r)=>s+2*(r.length+r.width)*r.depth-r.deduction+(r.ceiling?r.length*r.width:0),0);
    const needed=net*o.coats/o.coverage*factor, cans=ceil(needed/o.container);
    add('netArea',net,aunit);add('paint',needed,liquid);add('paintConverted',ft?needed*US_GALLON_L:needed/US_GALLON_L,ft?'L':'US gal');add('containers',cans);add('purchasePaint',cans*o.container,liquid);add('totalCost',cans*o.price,'money');
  }
  return results.every(r=>nonneg(r.value)&&r.value<=Number.MAX_SAFE_INTEGER)?results:null;
}
