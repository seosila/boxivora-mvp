import { materialTools } from './material-content';
import { woodTools } from './wood-content';
import { calculatorCategories } from './categories';
import { germanMoreTools } from './german-more';

const germanFirstTools = {
  'quadratmeter-berechnen': {
    kind: 'area', english: '/square-footage-calculator/', title: 'Quadratmeter berechnen',
    description: 'Berechne die Bodenfläche mehrerer Räume in m². Plane Verschnitt ein und ermittle, wie viele Pakete Bodenbelag du brauchst.',
    sections: [
      ['So berechnest du die Bodenfläche', 'Multipliziere Länge und Breite jeder rechteckigen Teilfläche. Teile einen L-förmigen Raum in Rechtecke auf, die sich nicht überschneiden. Der Rechner addiert ihre Flächen.'],
      ['Rechenbeispiel für einen L-förmigen Raum', 'Eine Teilfläche misst 4,50 m × 3,20 m (14,4 m²), die andere 2 m × 1,80 m (3,6 m²). Zusammen sind das 18 m². Mit 10 % Verschnitt brauchst du 19,8 m² Bodenbelag. Bei 2,20 m² pro Paket sind das 9 Pakete. Kostet ein Paket 24,90 €, ergeben sich 224,10 € Materialkosten.'],
      ['Verschnitt und Packungsgröße', 'Die passende Zugabe hängt vom Verlegemuster und vom Raum ab. Gib die Fläche pro Paket von der Verpackung ein. Der Rechner rundet auf ganze Pakete auf. Er ermittelt die eingegebene Bodenfläche für die Materialplanung.'],
    ],
  },
  'volumen-berechnen': {
    kind: 'volume', english: '/volume-calculator/', title: 'Volumen berechnen',
    description: 'Berechne das Volumen von Quader, Würfel, Zylinder, Kugel, Kegel und Pyramide in Litern, Kubikmetern oder Kubikzentimetern.',
    sections: [
      ['Welche Maße brauche ich?', 'Wähle die Form aus und miss die angezeigten Strecken. Für das Fassungsvermögen eines Behälters brauchst du die Innenmaße. Bei Kegel und Pyramide ist die senkrechte Höhe gemeint.'],
      ['Rechenbeispiel für einen rechteckigen Behälter', 'Ein Behälter mit den Innenmaßen 60 × 40 × 30 cm fasst 72.000 cm³. Das sind 72 Liter oder 0,072 m³. Ein Liter entspricht 1.000 cm³, ein Kubikmeter 1.000 Litern.'],
    ],
  },
  'zylindervolumen-berechnen': {
    kind: 'cylinder', english: '/cylinder-volume-calculator/', title: 'Zylindervolumen berechnen',
    description: 'Berechne das Volumen eines Zylinders aus Radius oder Durchmesser und Höhe. Das Ergebnis erscheint in Litern und Kubikeinheiten.',
    sections: [
      ['Formel für das Zylindervolumen', 'Multipliziere die kreisförmige Grundfläche mit der senkrechten Höhe: V = π × r² × h. Der Radius r ist der halbe Durchmesser. Die Höhe h ist der Abstand zwischen den beiden Grundflächen.'],
      ['Rechenbeispiel mit Durchmesser und Höhe', 'Ein gerader zylindrischer Behälter misst innen 40 cm im Durchmesser und 50 cm in der Höhe. Mit 20 cm Radius ergibt sich π × 20² × 50 ≈ 62.832 cm³. Bis zum Rand fasst er rund 62,83 Liter.'],
    ],
  },
  'pool-rechner': {
    kind: 'pool', english: '/pool-volume-calculator/', title: 'Pool-Rechner: Wassermenge berechnen',
    description: 'Berechne die Wassermenge für einen rechteckigen, runden oder ovalen Pool in Litern und Kubikmetern. Nutze die tatsächliche Wassertiefe.',
    sections: [
      ['Wassertiefe richtig messen', 'Miss die Innenmaße auf Höhe der Wasserlinie. Die Wassertiefe ist der senkrechte Abstand von der Wasseroberfläche zum Boden. Bei gleichmäßig abfallendem Boden kannst du die Tiefe am flachen und am tiefen Ende eingeben. Bei Stufen oder unterschiedlich großen Tiefenzonen berechnest du die Bereiche am besten getrennt.'],
      ['Rechenbeispiele für Rechteck- und Rundpools', 'Ein rechteckiger Pool mit 5 × 3 m Innenmaß und 1,20 m Wassertiefe enthält 18 m³, also 18.000 Liter Wasser. Ein Rundpool mit 4 m Durchmesser und 1,10 m Wassertiefe enthält π × 2² × 1,10 m³, also rund 13.823 Liter.'],
      ['Wie wird ein ovaler Pool berechnet?', 'Die Einstellung „Oval“ behandelt die Wasserfläche als Ellipse. Die Fläche beträgt π × Länge × Breite ÷ 4. Hat dein Pool gerade Seiten und halbrunde Enden, kannst du das mittlere Rechteck und die beiden Halbkreise getrennt berechnen.'],
    ],
  },
} as const;

export const germanTools = { ...germanFirstTools, ...germanMoreTools };
export const germanRoutes = [
  ...Object.entries(germanTools).map(([slug, tool]) => ({ path: '/de/' + slug + '/', ...tool })),
  ...materialTools.map(t => ({path:'/de/'+t.de.slug+'/',english:'/'+t.en.slug+'/',kind:t.kind,title:t.de.title,description:t.de.description})),
  ...woodTools.map(t => ({ path: '/de/' + t.de.slug + '/', english: '/' + t.en.slug + '/', kind: t.kind, title: t.de.title, description: t.de.description })),
];
export const germanMethodologyPath = '/de/berechnungsmethoden/';
const languagePairs = [
  { path: '/de/', english: '/' },
  { path: germanMethodologyPath, english: '/methodology/' },
  { path: '/de/kontakt/', english: '/contact/' },
  { path: '/de/datenschutz/', english: '/privacy/' },
  { path: '/de/ueber-uns/', english: '/about/' },
  { path: '/de/nutzungsbedingungen/', english: '/terms/' },
  ...germanRoutes,
];

export function languagePair(path: string) {
  return languagePairs.find(pair => pair.path === path || pair.english === path);
}

const germanCategoryNames = ['Fläche & Maße', 'Volumen', 'Haus & Garten', 'Pools & Tanks', 'Versand & Verpackung', 'Einheiten', 'Holz & Brennholz'];

export const germanCategories = calculatorCategories.map((category, index) => ({
  id: category.id,
  title: germanCategoryNames[index],
  tools: germanRoutes.filter(route => category.tools.some(tool => route.english === '/' + tool.slug + '/')),
}));