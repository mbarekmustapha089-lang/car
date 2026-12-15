import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { DrivingMood, Product } from '../types/shop';
import { FORMAT_EUR } from '../data/products';

interface ScentCraftSectionProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onHighlightProduct: (productId: string) => void;
}

const MOOD_OPTIONS: {
  id: DrivingMood;
  label: string;
  description: string;
  recommendedId: string;
  reason: string;
}[] = [
  {
    id: 'sportlich',
    label: 'Klar & Wach',
    description: 'Für Pendelstrecken, Morgenfahrten und sportliche Coupés.',
    recommendedId: 'no-02-bergamot-air',
    reason:
      'Kalabrische Bergamotte und weißer Tee erfrischen das Cockpit ohne schwere Süße.',
  },
  {
    id: 'souveraen',
    label: 'Ruhig & Souverän',
    description: 'Für Langstrecken-Limousinen mit Vollleder-Ausstattung.',
    recommendedId: 'no-03-saddle-leather',
    reason:
      'Kardamom und Cognac-Leder betonen hochwertige Naturmaterialien im Innenraum.',
  },
  {
    id: 'botanisch',
    label: 'Frisch & Alpin',
    description: 'Für Wochenendtouren, SUVs und offene Panoramadächer.',
    recommendedId: 'no-04-alpine-pine',
    reason:
      'Zirbelkiefer und Wacholder bringen kühle Höhenluft in geschlossene Kabinen.',
  },
  {
    id: 'abend',
    label: 'Warm & Abends',
    description: 'Für Nachtfahrten und ruhige Autobahn-Etappen.',
    recommendedId: 'no-05-amber-velvet',
    reason:
      'Goldener Amber und geröstete Tonkabohne umhüllen den Innenraum dezent und tief.',
  },
];

export const ScentCraftSection: React.FC<ScentCraftSectionProps> = ({
  products,
  onSelectProduct,
  onHighlightProduct,
}) => {
  const [selectedMood, setSelectedMood] = useState<DrivingMood>('souveraen');

  const currentMood = MOOD_OPTIONS.find((m) => m.id === selectedMood) ?? MOOD_OPTIONS[0];
  const recommendedProduct =
    products.find((p) => p.id === currentMood.recommendedId) ?? products[0];

  return (
    <>
      {/* Interactive Duftfinder Section */}
      <section id="duftfinder" className="py-16 lg:py-24 bg-[#F1F1EE] border-y border-[#E3E2DD]">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium uppercase tracking-widest text-[#5A5955] mb-2">
                Persönlicher Duftberater
              </p>
              <h2
                className="font-display text-3xl lg:text-4xl font-semibold text-[#141413] tracking-tight mb-4"
                style={{ textWrap: 'balance' }}
              >
                Welcher Charakter passt zu Ihrem Interieur?
              </h2>
              <p className="text-sm text-[#5A5955] leading-relaxed mb-6">
                Wählen Sie Ihre bevorzugte Fahratmosphäre. Unser Berater empfiehlt die
                passende Duftkomposition aus reinem Parfumöl.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                {MOOD_OPTIONS.map((mood) => {
                  const active = mood.id === selectedMood;
                  return (
                    <button
                      key={mood.id}
                      type="button"
                      onClick={() => {
                        setSelectedMood(mood.id);
                        onHighlightProduct(mood.recommendedId);
                      }}
                      className={`text-left p-4 rounded-md border transition-colors cursor-pointer ${
                        active
                          ? 'bg-white border-[#193228] ring-1 ring-[#193228]'
                          : 'bg-[#FAFAF8]/70 border-[#E3E2DD] hover:bg-white'
                      }`}
                    >
                      <span className="block text-sm font-semibold text-[#141413]">
                        {mood.label}
                      </span>
                      <span className="block text-xs text-[#5A5955] mt-1">
                        {mood.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="bg-white border border-[#E3E2DD] rounded-lg p-6 lg:p-10">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 mb-6 border-b border-[#E3E2DD]">
                  <span className="text-xs uppercase tracking-widest text-[#5A5955]">
                    Empfehlung · {recommendedProduct.code}
                  </span>
                  <span className="text-sm font-semibold text-[#141413] tabular-nums">
                    Starter-Set {FORMAT_EUR(recommendedProduct.variants[0].priceEur)}
                  </span>
                </div>

                <h3 className="font-display text-3xl font-semibold text-[#141413] mb-3">
                  {recommendedProduct.name}
                </h3>
                <p className="text-sm text-[#5A5955] leading-relaxed mb-6">
                  {currentMood.reason} {recommendedProduct.description}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-5 border-y border-[#E3E2DD] mb-6 text-xs">
                  <div>
                    <span className="uppercase tracking-wider text-[#5A5955] block mb-1">
                      Kopfnote
                    </span>
                    <span className="text-[#141413] font-medium">
                      {recommendedProduct.notes.top}
                    </span>
                  </div>
                  <div>
                    <span className="uppercase tracking-wider text-[#5A5955] block mb-1">
                      Herznote
                    </span>
                    <span className="text-[#141413] font-medium">
                      {recommendedProduct.notes.heart}
                    </span>
                  </div>
                  <div>
                    <span className="uppercase tracking-wider text-[#5A5955] block mb-1">
                      Basisnote
                    </span>
                    <span className="text-[#141413] font-medium">
                      {recommendedProduct.notes.base}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onSelectProduct(recommendedProduct)}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#193228] hover:bg-[#224336] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Variante & Finish wählen</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href="#kollektion"
                    className="text-sm font-medium text-[#141413] hover:text-[#193228] py-2 border-b border-[#141413]/30 whitespace-nowrap"
                  >
                    Alle Düfte ansehen
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Manufaktur & Verified Customer Proof Section */}
      <section id="manufaktur" className="py-16 lg:py-24 bg-[#FAFAF8]">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-medium uppercase tracking-widest text-[#5A5955] mb-2">
              Prinzip & Verarbeitung
            </p>
            <h2
              className="font-display text-3xl lg:text-4xl font-semibold text-[#141413] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Kein Auslaufen, kein Plastik, volle Dosierbarkeit.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-14 border-b border-[#E3E2DD]">
            <div>
              <span className="text-xs font-medium text-[#193228] block mb-2">
                01. Einrasten
              </span>
              <h3 className="font-display text-2xl font-semibold text-[#141413] mb-2">
                Gefrästes Aluminium-Gehäuse
              </h3>
              <p className="text-sm text-[#5A5955] leading-relaxed">
                Aus vollem Block-Aluminium gedreht und eloxiert. Der gummierte Federclip
                hält vibrationsfrei an horizontalen und vertikalen Lamellen.
              </p>
            </div>
            <div>
              <span className="text-xs font-medium text-[#193228] block mb-2">
                02. Dosieren
              </span>
              <h3 className="font-display text-2xl font-semibold text-[#141413] mb-2">
                Stufenloser Drehring
              </h3>
              <p className="text-sm text-[#5A5955] leading-relaxed">
                Über den gerändelten Außenring öffnen oder schließen Sie den Luftstrom. Im
                Sommer oder bei starkem Gebläse lässt sich die Abgabe präzise drosseln.
              </p>
            </div>
            <div>
              <span className="text-xs font-medium text-[#193228] block mb-2">
                03. Nachfüllen
              </span>
              <h3 className="font-display text-2xl font-semibold text-[#141413] mb-2">
                Trockener Keramikkern
              </h3>
              <p className="text-sm text-[#5A5955] leading-relaxed">
                Unser poröser Mineral-Kern nimmt das Parfumöl vollständig auf — bei Hitze
                im geparkten Fahrzeug tropft nichts auf das Armaturenbrett.
              </p>
            </div>
          </div>

          {/* Adjacent attributable testimonials */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-12">
            <blockquote className="bg-white border border-[#E3E2DD] rounded-lg p-6 lg:p-8">
              <p className="text-sm text-[#141413] leading-relaxed mb-4">
                „Nach billigen Duftbäumen, die am ersten Tag beißen und nach einer Woche
                verflogen sind, hält No. 03 Sattelleder bei uns seit sieben Wochen konstant
                im Taycan. Selbst im Sommer bei 38 Grad ist kein Tropfen ausgetreten.“
              </p>
              <footer className="text-xs text-[#5A5955]">
                <strong className="font-semibold text-[#141413]">Martin Kästner</strong> ·
                Geschäftsführer, Kästner Architekturberatung München
              </footer>
            </blockquote>

            <blockquote className="bg-white border border-[#E3E2DD] rounded-lg p-6 lg:p-8">
              <p className="text-sm text-[#141413] leading-relaxed mb-4">
                „Wir statten unseren gesamten Pool aus sechs Fahrzeugen mit No. 02
                Bergamotte aus. Der Aluminium-Clip fügt sich optisch nahtlos in dunkle
                Armaturen ein und neutralisiert Gerüche nach langen Kundenterminen.“
              </p>
              <footer className="text-xs text-[#5A5955]">
                <strong className="font-semibold text-[#141413]">Sabine Lindemann</strong> ·
                Fuhrparkleitung, Nordwest Mobility GmbH Hamburg
              </footer>
            </blockquote>
          </div>
        </div>
      </section>
    </>
  );
};
