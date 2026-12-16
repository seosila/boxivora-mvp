import { materialTools } from './material-content';
import { calculatorCategories } from './categories';
import { germanRoutes, germanTools } from './german';
import { woodTools } from './wood-content';
type LegacyKind = (typeof germanTools)[keyof typeof germanTools]['kind'];
type Entry = { slug:string; title:string; description:string; example:string; english:string; kind:LegacyKind };
const info: Record<string,[string,string,string,string]> = {
  'square-footage-calculator':['calculator-metri-patrati','Calculator metri pătrați','Calculează suprafața mai multor încăperi și estimează necesarul de pardoseală, pachete și costuri.','O cameră de 4 × 3 m are 12 m². Cu 10% rezervă ai nevoie de 13,2 m²; la 2,2 m² per pachet rezultă 6 pachete. Împarte formele neregulate în dreptunghiuri care nu se suprapun.'],
  'volume-calculator':['calculator-volum','Calculator volum','Calculează volumul unui paralelipiped, cub, cilindru, sfere, con sau piramidă în litri și metri cubi.','Un recipient de 60 × 40 × 30 cm are 72.000 cm³ sau 72 l. Pentru capacitate folosește dimensiunile interioare; la con și piramidă măsoară înălțimea perpendiculară.'],
  'cylinder-volume-calculator':['calculator-volum-cilindru','Calculator volum cilindru','Calculează volumul cilindrului din rază sau diametru și înălțime.','Un cilindru cu diametrul de 40 cm și înălțimea de 50 cm are aproximativ 62,83 l. Formula este V = π × r² × h.'],
  'pool-volume-calculator':['calculator-volum-piscina','Calculator volum piscină','Află cantitatea de apă pentru piscine dreptunghiulare, rotunde sau ovale, inclusiv adâncimi variabile.','O piscină de 5 × 3 m și 1,2 m adâncime conține 18.000 l. Măsoară interiorul la nivelul apei; pentru o pantă uniformă folosește adâncimea medie.'],
  'cubic-feet-calculator':['calculator-picioare-cubice','Calculator picioare cubice','Calculează volumul mai multor cutii în picioare cubice, metri cubi și litri.','Trei cutii de 2 × 1 × 1 ft ocupă 6 ft³, aproximativ 170 l. Introdu dimensiunile și cantitatea separat pentru fiecare mărime.'],
  'tank-volume-calculator':['calculator-volum-rezervor','Calculator volum rezervor','Calculează capacitatea și volumul lichidului în rezervoare cilindrice sau dreptunghiulare.','Un cilindru orizontal cu diametru interior 1 m și lungime 2 m are aproximativ 1.571 l. La o înălțime a lichidului de 25 cm are aproximativ 307 l. Modelul presupune capete plate și poziție orizontală.'],
  'aquarium-volume-calculator':['calculator-volum-acvariu','Calculator volum acvariu','Calculează capacitatea acvariului și estimează apa după substrat și decorațiuni.','Un acvariu de 60 × 30 × 40 cm are 72 l până la margine. La 35 cm nivelul apei, înainte de substrat și decor, sunt 63 l. Folosește dimensiunile interioare.'],
  'concrete-volume-calculator':['calculator-beton','Calculator beton','Estimează volumul betonului pentru plăci, fundații și stâlpi, cu rezervă și număr de saci.','O placă de 3 × 2 m și 10 cm grosime necesită 0,6 m³; cu 10% rezervă și randament de 20 l/sac ai nevoie de 33 de saci.'],
  'sphere-volume-calculator':['calculator-volum-sfera','Calculator volum sferă','Calculează volumul sferei din rază sau diametru în litri și unități cubice.','O sferă cu diametrul de 20 cm are volumul 4/3 × π × 10³ ≈ 4.188,79 cm³, adică 4,19 l.'],
  'cone-volume-calculator':['calculator-volum-con','Calculator volum con','Calculează volumul conului din raza bazei și înălțimea perpendiculară.','Un con cu diametrul de 20 cm și înălțimea de 30 cm are aproximativ 3,14 l. Formula este π × r² × h / 3.'],
  'rectangular-prism-volume-calculator':['calculator-volum-paralelipiped','Calculator volum paralelipiped','Calculează volumul din lungime, lățime și înălțime cu unități de măsură mixte.','Un corp de 80 cm × 0,5 m × 25 cm are volumul de 0,1 m³ sau 100 l.'],
  'cbm-calculator':['calculator-cbm','Calculator CBM pentru transport','Calculează volumul de transport în metri cubi din dimensiunile exterioare și numărul cutiilor.','Zece cutii de 60 × 40 × 50 cm ocupă în total 1,2 m³, fără golurile dintre ele. Pentru paletul întreg, măsoară dimensiunile exterioare ale încărcăturii.'],
  'dimensional-weight-calculator':['calculator-greutate-volumetrica','Calculator greutate volumetrică','Estimează greutatea volumetrică și greutatea taxabilă a unui colet folosind factorul transportatorului.','Un colet de 50 × 40 × 30 cm cu divisor 5.000 are 12 kg greutate volumetrică. Verifică factorul și regulile de rotunjire ale transportatorului.'],
  'box-volume-calculator':['calculator-volum-cutie','Calculator volum cutie','Calculează volumul unei cutii în litri, centimetri și metri cubi.','O cutie de 50 × 40 × 30 cm ocupă 60 l. Dimensiunile interioare indică volumul util, cele exterioare indică spațiul ocupat.'],
  'pallet-calculator':['calculator-paleti','Calculator paleți','Estimează cutiile pe palet, straturile, înălțimea și limita de greutate.','Pe un palet de 120 × 80 cm încap 8 cutii de 40 × 30 cm pe strat. Cu cutii de 25 cm înălțime, palet de 15 cm și limită de 140 cm rezultă 5 straturi. Verifică stabilitatea încărcăturii.'],
  'box-size-calculator':['calculator-dimensiune-cutie','Calculator dimensiune cutie','Calculează dimensiunile interioare minime ale cutiei cu protecție și dimensiunile exterioare estimate.','Un produs de 24 × 16 × 8 cm cu protecție de 2 cm pe fiecare latură necesită cel puțin 28 × 20 × 12 cm în interior.'],
  'box-packing-calculator':['calculator-ambalare-cutii','Calculator ambalare cutii','Estimează câte produse identice încap într-o cutie, cu orientări diferite și limită de greutate.','Într-o cutie de 60 × 40 × 30 cm încap 36 de produse de 20 × 10 × 10 cm într-o orientare uniformă. La 0,5 kg fiecare și sarcină utilă de 15 kg limita devine 30.'],
};
export const romanianLegacy: Entry[] = Object.entries(germanTools).map(([,g])=>{
 const key=g.english.replace(/^\/|\/$/g,'');const [slug,title,description,example]=info[key];
 return {slug,title,description,example,english:g.english,kind:g.kind};
});
export const romanianRoutes = [
 ...romanianLegacy.map(t=>({...t,path:'/ro/'+t.slug+'/'})),
 ...materialTools.map(t=>({...t.ro,kind:t.kind,english:'/'+t.en.slug+'/',path:'/ro/'+t.ro.slug+'/'})),
 ...woodTools.map(t=>({...t.ro,kind:t.kind,english:'/'+t.en.slug+'/',path:'/ro/'+t.ro.slug+'/'})),
];
const names=['Suprafețe și dimensiuni','Volum și capacitate','Casă și grădină','Piscine și rezervoare','Transport și ambalare','Conversii de unități','Lemn și cherestea'];
export const romanianCategories=calculatorCategories.map((c,i)=>({id:c.id,title:names[i],tools:romanianRoutes.filter(r=>c.tools.some(t=>r.english==='/'+t.slug+'/'))}));
const extras=[{english:'/',path:'/ro/'},{english:'/about/',path:'/ro/despre/'},{english:'/methodology/',path:'/ro/metodologie/'},{english:'/terms/',path:'/ro/termeni/'},{english:'/privacy/',path:'/ro/confidentialitate/'},{english:'/contact/',path:'/ro/contact/'}];
const deExtras=[{english:'/',path:'/de/'},{english:'/about/',path:'/de/ueber-uns/'},{english:'/methodology/',path:'/de/berechnungsmethoden/'},{english:'/terms/',path:'/de/nutzungsbedingungen/'},{english:'/privacy/',path:'/de/datenschutz/'},{english:'/contact/',path:'/de/kontakt/'}];
export function languageTriplet(path:string){
 const ro=[...extras,...romanianRoutes],de=[...deExtras,...germanRoutes];
 const english=ro.find(r=>r.path===path)?.english??de.find(r=>r.path===path)?.english??path;
 const r=ro.find(r=>r.english===english),d=de.find(d=>d.english===english);
 return r&&d?{en:english,de:d.path,ro:r.path}:undefined;
}
