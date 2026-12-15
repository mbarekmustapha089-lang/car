import { Product } from '../types/shop';

export const HERO_IMAGE_PATH = '/src/assets/images/hero_cockpit_diffuser_1797331227537.jpg';

export const FREE_SHIPPING_THRESHOLD_EUR = 49;
export const STANDARD_SHIPPING_EUR = 4.9;

export const PRODUCTS: Product[] = [
  {
    id: 'no-01-cedar-noir',
    code: 'No. 01',
    name: 'Atlas Zeder & Rauch',
    category: 'Holzig & Leder',
    mood: 'souveraen',
    tagline: 'Trockenes Zedernholz, geräucherter Vetiver und ein Hauch schwarzer Pfeffer.',
    description:
      'Komponiert für lange Autobahn-Etappen bei Dämmerung. Das trockene marokkanische Zedernholz verbindet sich mit erdigem Vetiver zu einer ruhigen, architektonischen Präsenz ohne aufdringliche Süße.',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_16.18.41_532b37ef.jpeg',
    imageAlt: 'Deutschland Boss Trikot-Duftanhänger für Atlas Zeder & Rauch',
    imageFit: 'contain',
    durationDays: 45,
    intensity: 4,
    notes: {
      top: 'Schwarzer Pfeffer · Wacholderbeere',
      heart: 'Atlas-Zeder · Zypressenharz',
      base: 'Rauchiger Vetiver · Eichenmoos',
    },
    finishes: ['Mattschwarz Eloxiert', 'Graphit Gebürstet', 'Silber Matt'],
    featuredTag: 'Bestseller',
    variants: [
      {
        id: 'starter',
        label: 'Starter-Set (Diffusor + 15 ml)',
        subtitle: 'Inklusive magnetischem Lüftungsclip & Keramikkern',
        priceEur: 44.0,
        inStock: true,
      },
      {
        id: 'refill-duo',
        label: 'Nachfüll-Duo (2 × 15 ml)',
        subtitle: 'Reicht für bis zu 90 Tage gleichmäßige Beduftung',
        priceEur: 32.0,
        inStock: true,
      },
      {
        id: 'gift-box',
        label: 'Geschenk-Edition',
        subtitle: 'Diffusor, 2 Flakons und Mikrofasertuch im Karton',
        priceEur: 64.0,
        inStock: true,
      },
    ],
  },
  {
    id: 'no-02-bergamot-air',
    code: 'No. 02',
    name: 'Kalabrische Bergamotte',
    category: 'Frisch & Zitrisch',
    mood: 'sportlich',
    tagline: 'Kaltgepresste Bergamotte, weißer Tee und kühle Meeresbrise.',
    description:
      'Entwickelt für maximale Klarheit im Stadtverkehr und auf Serpentinen. Spritzige Zitrusöle aus Süditalien treffen auf herbe Teeblätter und mineralischen Moschus.',
    image: '/src/assets/images/product_bergamot_air_1797331231483.jpg',
    imageAlt: 'VELORIS No. 02 gebürsteter Edelstahl-Diffusor neben mattiertem Glasflakon auf hellem Stein',
    durationDays: 40,
    intensity: 3,
    notes: {
      top: 'Kalabrische Bergamotte · Bitterorange',
      heart: 'Weißer Tee · Neroli',
      base: 'Treibholz · Weißer Moschus',
    },
    finishes: ['Silber Gebürstet', 'Mattschwarz Eloxiert', 'Graphit Gebürstet'],
    variants: [
      {
        id: 'starter',
        label: 'Starter-Set (Diffusor + 15 ml)',
        subtitle: 'Inklusive magnetischem Lüftungsclip & Keramikkern',
        priceEur: 42.0,
        inStock: true,
      },
      {
        id: 'refill-duo',
        label: 'Nachfüll-Duo (2 × 15 ml)',
        subtitle: 'Reicht für bis zu 80 Tage gleichmäßige Beduftung',
        priceEur: 30.0,
        inStock: true,
      },
      {
        id: 'gift-box',
        label: 'Geschenk-Edition',
        subtitle: 'Diffusor, 2 Flakons und Mikrofasertuch im Karton',
        priceEur: 62.0,
        inStock: true,
      },
    ],
  },
  {
    id: 'no-03-saddle-leather',
    code: 'No. 03',
    name: 'Sattelleder & Kardamom',
    category: 'Holzig & Leder',
    mood: 'souveraen',
    tagline: 'Geschmeidiges Nappaleder, grüner Kardamom und warmes Sandelholz.',
    description:
      'Eine Hommage an klassische Grand-Tourer-Interieurs. Feine Gewürznoten heben den authentischen Charakter von unbehandeltem Sattelleder hervor und neutralisieren unerwünschte Gerüche.',
    image: '/src/assets/images/product_saddle_leather_1797331229676.jpg',
    imageAlt: 'VELORIS No. 03 bronze eloxierter Zerstäuber und Apothekerflakon auf Travertin',
    durationDays: 50,
    intensity: 4,
    notes: {
      top: 'Grüner Kardamom · Safran',
      heart: 'Cognac-Leder · Veilchenblatt',
      base: 'Indisches Sandelholz · Labdanum',
    },
    finishes: ['Bronze Eloxiert', 'Mattschwarz Eloxiert', 'Graphit Gebürstet'],
    featuredTag: 'Manufaktur-Favorit',
    variants: [
      {
        id: 'starter',
        label: 'Starter-Set (Diffusor + 15 ml)',
        subtitle: 'Inklusive magnetischem Lüftungsclip & Keramikkern',
        priceEur: 48.0,
        inStock: true,
      },
      {
        id: 'refill-duo',
        label: 'Nachfüll-Duo (2 × 15 ml)',
        subtitle: 'Reicht für bis zu 100 Tage gleichmäßige Beduftung',
        priceEur: 35.0,
        inStock: true,
      },
      {
        id: 'gift-box',
        label: 'Geschenk-Edition',
        subtitle: 'Diffusor, 2 Flakons und Mikrofasertuch im Karton',
        priceEur: 69.0,
        inStock: true,
      },
    ],
  },
  {
    id: 'no-04-alpine-pine',
    code: 'No. 04',
    name: 'Alpenkiefer & Wacholder',
    category: 'Frisch & Zitrisch',
    mood: 'botanisch',
    tagline: 'Frische Zirbelkiefer, zerstoßener Wacholder und kühles Moos.',
    description:
      'Wie eine frühe Passfahrt nach dem Sommerregen. Harzige Nadelhölzer aus dem Alpenraum sorgen für ein tiefes, erfrischendes Raumklima ganz ohne synthetische Kaugummi-Süße.',
    image: '/src/assets/images/product_alpine_pine_1797331229934.jpg',
    imageAlt: 'VELORIS No. 04 tannengrüner Diffusor und Olivglas-Flakon auf hellem Beton',
    durationDays: 45,
    intensity: 3,
    notes: {
      top: 'Wacholder · Zitronenschale',
      heart: 'Zirbelkiefer · Salbei',
      base: 'Tannenbalsam · Waldmoos',
    },
    finishes: ['Tannengrün Eloxiert', 'Mattschwarz Eloxiert', 'Silber Gebürstet'],
    variants: [
      {
        id: 'starter',
        label: 'Starter-Set (Diffusor + 15 ml)',
        subtitle: 'Inklusive magnetischem Lüftungsclip & Keramikkern',
        priceEur: 44.0,
        inStock: true,
      },
      {
        id: 'refill-duo',
        label: 'Nachfüll-Duo (2 × 15 ml)',
        subtitle: 'Reicht für bis zu 90 Tage gleichmäßige Beduftung',
        priceEur: 32.0,
        inStock: true,
      },
      {
        id: 'gift-box',
        label: 'Geschenk-Edition',
        subtitle: 'Diffusor, 2 Flakons und Mikrofasertuch im Karton',
        priceEur: 64.0,
        inStock: true,
      },
    ],
  },
  {
    id: 'no-05-amber-velvet',
    code: 'No. 05',
    name: 'Goldener Amber & Kaschmir',
    category: 'Gewürz & Amber',
    mood: 'abend',
    tagline: 'Warmer Bernstein, geröstete Tonkabohne und weiches Kaschmirholz.',
    description:
      'Samtig, ruhig und umhüllend für Fahrten durch die Nacht. Hochkonzentrierter Amber trifft auf trockene Tonkabohne und schafft eine wohnliche Akustik für lange Distanzen.',
    image: '/src/assets/images/product_amber_velvet_1797331230543.jpg',
    imageAlt: 'VELORIS No. 05 Graphit-Messing-Diffusor mit zwei Nachfüllkartuschen auf Travertinblock',
    durationDays: 50,
    intensity: 5,
    notes: {
      top: 'Pinker Pfeffer · Mandarine',
      heart: 'Goldener Amber · Kaschmirholz',
      base: 'Geröstete Tonkabohne · Benzoe',
    },
    finishes: ['Graphit & Messing', 'Mattschwarz Eloxiert', 'Bronze Eloxiert'],
    featuredTag: 'Limitierte Auflage',
    variants: [
      {
        id: 'starter',
        label: 'Starter-Set (Diffusor + 15 ml)',
        subtitle: 'Inklusive magnetischem Lüftungsclip & Keramikkern',
        priceEur: 49.0,
        inStock: true,
      },
      {
        id: 'refill-duo',
        label: 'Nachfüll-Duo (2 × 15 ml)',
        subtitle: 'Reicht für bis zu 100 Tage gleichmäßige Beduftung',
        priceEur: 36.0,
        inStock: true,
      },
      {
        id: 'gift-box',
        label: 'Geschenk-Edition',
        subtitle: 'Diffusor, 2 Flakons und Mikrofasertuch im Karton',
        priceEur: 72.0,
        inStock: true,
      },
    ],
  },
  {
    id: 'set-discovery-04',
    code: 'Kollektion',
    name: 'Atelier Kennenlern-Set',
    category: 'Sets & Nachfüllung',
    mood: 'souveraen',
    tagline: 'Vier Duftkompositionen à 10 ml inklusive eloxiertem Basis-Diffusor.',
    description:
      'Für Unentschlossene und Sammler: Testen Sie No. 01 bis No. 04 jeweils über mehrere Wochen im eigenen Fahrzeug. Jede Kartusche lässt sich magnetisch in unter fünf Sekunden wechseln.',
    image: null,
    imageAlt: 'VELORIS Atelier Kennenlern-Set mit vier 10-ml-Flakons',
    durationDays: 120,
    intensity: 3,
    notes: {
      top: 'Bergamotte · Wacholder · Kardamom',
      heart: 'Atlas-Zeder · Weißer Tee · Nappaleder',
      base: 'Vetiver · Sandelholz · Moos',
    },
    finishes: ['Mattschwarz Eloxiert', 'Silber Gebürstet'],
    featuredTag: 'Preisvorteil',
    variants: [
      {
        id: 'complete-set',
        label: 'Komplett-Set (Diffusor + 4 × 10 ml)',
        subtitle: 'Alle vier Signature-Düfte mit 4 Keramikkernen',
        priceEur: 78.0,
        inStock: true,
      },
      {
        id: 'refill-quartett',
        label: 'Nur Duft-Quartett (4 × 10 ml)',
        subtitle: 'Ideal für bestehende VELORIS Diffusor-Besitzer',
        priceEur: 54.0,
        inStock: true,
      },
    ],
  },
];

export const FORMAT_EUR = (value: number): string => {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
  }).format(value);
};
