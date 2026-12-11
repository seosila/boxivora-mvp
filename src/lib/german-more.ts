export const germanMoreTools = {
  'kubikfuss-berechnen': {
    kind: 'cubic', english: '/cubic-feet-calculator/', title: 'Kubikfuß berechnen',
    description: 'Berechne das Gesamtvolumen mehrerer Kisten in Kubikfuß (ft³), Kubikmetern und Litern. Gib Maße und Stückzahl je Kistengröße ein.',
    sections: [
      ['Volumen mehrerer Kisten berechnen', 'Lege für jede Kistengröße eine Zeile an. Drei Kisten mit je 2 × 1 × 1 ft und zwei Kisten mit je 1,5 × 1 × 1 ft ergeben zusammen 9 ft³, also rund 255 Liter. Der Platzbedarf beim Stapeln kann durch Zwischenräume größer ausfallen.'],
    ],
    related: ['kartonvolumen-berechnen', 'cbm-rechner'],
  },
  'tankinhalt-berechnen': {
    kind: 'tank', english: '/tank-volume-calculator/', title: 'Tankinhalt berechnen',
    description: 'Berechne Tankvolumen und Füllmenge in Litern für liegende und stehende Zylinder sowie rechteckige Tanks.',
    sections: [
      ['Wie viel Flüssigkeit ist im Tank?', 'Miss die Innenmaße und die Füllhöhe senkrecht vom tiefsten Punkt aus. Ein liegender Zylinder mit 1 m Innendurchmesser und 2 m Innenlänge fasst rund 1.571 Liter. Bei 25 cm Füllhöhe enthält er rund 307 Liter.'],
      ['Wann gilt die Berechnung?', 'Das Modell setzt einen waagerecht ausgerichteten Tank mit flachen Stirnseiten voraus. Bei gewölbten Enden, Neigung oder Einbauten hilft die Peiltabelle des Herstellers.'],
    ],
    related: ['zylindervolumen-berechnen', 'aquarium-liter-berechnen'],
  },
  'aquarium-liter-berechnen': {
    kind: 'aquarium', english: '/aquarium-volume-calculator/', title: 'Aquarium: Liter berechnen',
    description: 'Berechne Fassungsvermögen und Wasservolumen deines Aquariums. Berücksichtige Wasserstand, Bodengrund und Dekoration.',
    sections: [
      ['Fassungsvermögen und tatsächliche Wassermenge', 'Ein Becken mit 60 × 30 × 40 cm Innenmaß fasst bis zum Rand 72 Liter. Bei 35 cm Wasserstand, vom Beckenboden gemessen, sind es zunächst 63 Liter. Eine 5 cm hohe Bodenschicht mit 60 % Feststoffanteil verdrängt 5,4 Liter. Bei weiteren 2 Litern durch Dekoration bleiben rund 55,6 Liter Wasser.'],
      ['Bodengrund richtig berücksichtigen', 'Wasser füllt die Zwischenräume im Kies. Gib den geschätzten Feststoffanteil an. Bei 100 % behandelt der Rechner den Bodengrund als geschlossene Schicht.'],
    ],
    related: ['tankinhalt-berechnen', 'quadervolumen-berechnen'],
  },
  'betonrechner': {
    kind: 'concrete', english: '/concrete-volume-calculator/', title: 'Betonrechner: Betonmenge berechnen',
    description: 'Berechne den Betonbedarf für Bodenplatte, Fundament oder Pfostenloch in m³ und Litern. Plane Zugabe und Sackzahl ein.',
    sections: [
      ['Wie viel Beton brauche ich für eine Bodenplatte?', 'Eine Platte von 3 × 2 m bei 10 cm Stärke benötigt 0,60 m³ Beton. Mit 10 % Zugabe sind es 660 Liter. Ergibt ein Sack laut Verpackung 20 Liter Frischbeton, brauchst du 33 Säcke.'],
      ['Ergiebigkeit je Sack berücksichtigen', 'Entscheidend ist die Menge Frischbeton in Litern je Sack. Miss die fertige Schalung oder das Loch. Für die Bestellung von Transportbeton nutze die Menge in m³ und kläre die Liefermenge mit dem Anbieter.'],
    ],
    related: ['quadratmeter-berechnen', 'zylindervolumen-berechnen'],
  },
  'kugelvolumen-berechnen': {
    kind: 'sphere', english: '/sphere-volume-calculator/', title: 'Kugelvolumen berechnen',
    description: 'Berechne das Volumen einer Kugel aus Radius oder Durchmesser in Litern, Kubikzentimetern oder Kubikmetern.',
    sections: [
      ['Formel und Beispiel für das Kugelvolumen', 'Für eine Kugel gilt V = 4/3 × π × r³. Bei 20 cm Durchmesser ist der Radius 10 cm. Das ergibt rund 4.188,79 cm³ oder 4,19 Liter. Ein doppelter Durchmesser ergibt das achtfache Volumen.'],
    ],
    related: ['volumen-berechnen', 'zylindervolumen-berechnen'],
  },
  'kegelvolumen-berechnen': {
    kind: 'cone', english: '/cone-volume-calculator/', title: 'Kegelvolumen berechnen',
    description: 'Berechne das Volumen eines geraden Kegels aus Radius oder Durchmesser der Grundfläche und senkrechter Höhe.',
    sections: [
      ['Kegelvolumen aus Durchmesser und Höhe', 'Ein Kegel mit 20 cm Grunddurchmesser und 30 cm senkrechter Höhe hat das Volumen π × 10² × 30 ÷ 3 ≈ 3.141,59 cm³. Das sind rund 3,14 Liter. Ein Zylinder mit gleicher Grundfläche und Höhe hat das dreifache Volumen.'],
      ['Senkrechte Höhe aus der Mantellinie bestimmen', 'Kennst du bei einem geraden Kegel nur die Mantellinie s und den Radius r, kannst du die Höhe mit h = √(s² − r²) berechnen.'],
    ],
    related: ['zylindervolumen-berechnen', 'volumen-berechnen'],
  },
  'quadervolumen-berechnen': {
    kind: 'prism', english: '/rectangular-prism-volume-calculator/', title: 'Quadervolumen berechnen',
    description: 'Berechne das Volumen eines Quaders aus Länge, Breite und Höhe. Das Ergebnis erscheint in Litern, m³ und cm³.',
    sections: [
      ['Volumen eines Quaders in Litern', 'Ein Quader mit 80 cm Länge, 0,50 m Breite und 25 cm Höhe hat ein Volumen von 0,8 × 0,5 × 0,25 = 0,1 m³. Das sind 100 Liter. Der Rechner gleicht unterschiedliche Maßeinheiten an.'],
    ],
    related: ['kartonvolumen-berechnen', 'kubikfuss-berechnen'],
  },
  'cbm-rechner': {
    kind: 'cbm', english: '/cbm-calculator/', title: 'CBM-Rechner für Versand und Fracht',
    description: 'Berechne das Versandvolumen aus den Außenmaßen und der Anzahl der Kartons. Sieh das Gesamtvolumen in Kubikmetern (CBM).',
    sections: [
      ['Versandvolumen in Kubikmetern berechnen', 'Multipliziere Länge, Breite und Höhe in Metern. Ein Karton mit 60 × 40 × 50 cm beansprucht 0,12 m³. Zehn gleich große Kartons ergeben 1,2 m³. Berechne Kartons anderer Größen separat und addiere die Zwischenergebnisse.'],
      ['CBM für eine beladene Palette', 'Wenn der Frachtführer die Ladeeinheit nach Außenmaßen abrechnet, miss die gesamte beladene Palette einschließlich ihrer Höhe und möglicher Zwischenräume.'],
    ],
    related: ['palettenrechner', 'kartonvolumen-berechnen', 'volumengewicht-berechnen'],
  },
  'volumengewicht-berechnen': {
    kind: 'dimensional', english: '/dimensional-weight-calculator/', title: 'Volumengewicht berechnen',
    description: 'Berechne das Volumengewicht eines Pakets in kg. Vergleiche es mit dem tatsächlichen Gewicht für eine Schätzung des Abrechnungsgewichts.',
    sections: [
      ['Volumengewicht eines Pakets berechnen', 'Multipliziere die Außenmaße in Zentimetern und teile das Ergebnis durch den Faktor deines Versanddienstes. Bei 50 × 40 × 30 cm und einem Faktor von 5.000 ergibt sich ein Volumengewicht von 12 kg. Wiegt das Paket tatsächlich 8 kg, ist das geschätzte Abrechnungsgewicht 12 kg.'],
      ['Faktor und Rundung beim Versand', 'Übernimm den Faktor und die Rundung der Abmessungen aus den Vorgaben für deinen Tarif. Die Anzeige des Abrechnungsgewichts rundet für diese Schätzung auf ganze Kilogramm auf.'],
    ],
    related: ['kartongroesse-berechnen', 'cbm-rechner'],
  },
  'kartonvolumen-berechnen': {
    kind: 'box-volume', english: '/box-volume-calculator/', title: 'Kartonvolumen berechnen',
    description: 'Berechne das Volumen eines Kartons in Litern, Kubikzentimetern und Kubikmetern. Nutze Innenmaße für den Inhalt und Außenmaße für den Platzbedarf.',
    sections: [
      ['Volumen eines Kartons berechnen', 'Ein Karton mit 50 × 40 × 30 cm Außenmaß beansprucht 60 Liter Raum. Bei 48 × 38 × 28 cm Innenmaß stehen rund 51,07 Liter zur Verfügung. Miss für den Versand am geschlossenen Karton außen.'],
    ],
    related: ['kartongroesse-berechnen', 'cbm-rechner', 'quadervolumen-berechnen'],
  },
  'palettenrechner': {
    kind: 'pallet', english: '/pallet-calculator/', title: 'Palettenrechner: Kartons pro Palette',
    description: 'Berechne Kartons pro Lage, mögliche Lagen und Stückzahl auf einer Palette. Berücksichtige Ladehöhe und optional die Nutzlast.',
    sections: [
      ['Wie viele Kartons passen auf eine Palette?', 'Auf einer Palette mit 120 × 80 cm Nutzfläche passen 8 Kartons mit 40 × 30 cm Grundfläche in eine einheitlich ausgerichtete Lage. Sind die Kartons 25 cm hoch, die Palette 15 cm und die maximale Gesamthöhe 140 cm, passen 5 Lagen mit insgesamt 40 Kartons.'],
      ['Nutzlast und Ausrichtung', 'Die maximale Ladehöhe schließt die Palette ein. Gib als Nutzlast das erlaubte Gewicht der Kartons ein. Der Rechner vergleicht zwei einheitliche Ausrichtungen ohne Überstand. Prüfe für den Transport auch Stabilität und Stapelfestigkeit.'],
    ],
    related: ['cbm-rechner', 'karton-packrechner'],
  },
  'kartongroesse-berechnen': {
    kind: 'box-size', english: '/box-size-calculator/', title: 'Kartongröße berechnen',
    description: 'Finde die Mindest-Innenmaße eines Versandkartons für dein Produkt einschließlich Polsterung und schätze die Außenmaße.',
    sections: [
      ['Welche Kartongröße brauche ich?', 'Ein Produkt von 24 × 16 × 8 cm braucht bei 2 cm Polsterung auf jeder Seite mindestens 28 × 20 × 12 cm Innenmaß. Bei 0,4 cm Wandstärke ergibt sich ein geschätztes Außenmaß von 28,8 × 20,8 × 12,8 cm.'],
      ['Innenmaß beim Kauf prüfen', 'Vergleiche die Mindestmaße mit den angegebenen Innenmaßen des Verkäufers. Miss für die Versandberechnung anschließend die tatsächlichen Außenmaße des verschlossenen Kartons.'],
    ],
    related: ['volumengewicht-berechnen', 'karton-packrechner'],
  },
  'karton-packrechner': {
    kind: 'packing', english: '/box-packing-calculator/', title: 'Packrechner: Stückzahl pro Karton',
    description: 'Berechne, wie viele gleich große Produkte in einen Karton passen. Vergleiche Ausrichtungen und berücksichtige eine optionale Gewichtsgrenze.',
    sections: [
      ['Wie viele Produkte passen in einen Karton?', 'In einen Karton mit 60 × 40 × 30 cm nutzbarem Innenmaß passen 36 Produkte von 20 × 10 × 10 cm bei einheitlicher Ausrichtung: 3 × 4 × 3. Bei 0,5 kg je Stück und 15 kg Nutzlast bleiben 30 Stück.'],
      ['Maße mit Verpackung eingeben', 'Miss jedes Produkt einschließlich seiner Einzelverpackung und ziehe Polsterung von den nutzbaren Kartonmaßen ab. Pro Durchlauf haben alle Produkte dieselbe Ausrichtung.'],
    ],
    related: ['kartongroesse-berechnen', 'palettenrechner'],
  },
} as const;

export type GermanMoreKind = (typeof germanMoreTools)[keyof typeof germanMoreTools]['kind'];
