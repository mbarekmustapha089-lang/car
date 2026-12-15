import React from 'react';
import { Product } from '../types/shop';

interface ScentCraftSectionProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
}

export const ScentCraftSection: React.FC<ScentCraftSectionProps> = ({
  products,
  onSelectProduct,
}) => {
  const [selectedMood, setSelectedMood] = useState<DrivingMood>('souveraen');

  const currentMood = MOOD_OPTIONS.find((m) => m.id === selectedMood) ?? MOOD_OPTIONS[0];
  const recommendedProduct =
    products.find((p) => p.id === currentMood.recommendedId) ?? products[0];

  return (
    <>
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
