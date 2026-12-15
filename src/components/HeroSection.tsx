import React, { useState } from 'react';
import { HERO_IMAGE_PATH } from '../data/products';

export const HeroSection: React.FC = () => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section id="top" className="border-b border-[#E3E2DD] bg-[#FAFAF8]">
      <div className="max-w-[1280px] mx-auto px-6 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left editorial column */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <p className="text-xs font-medium tracking-widest uppercase text-[#5A5955] mb-4">
              Automobildüfte
            </p>
            <h1
              className="font-display font-semibold text-[#141413] tracking-tight leading-[1.06] mb-6"
              style={{
                fontSize: 'clamp(2.5rem, 4.2vw, 3.85rem)',
                textWrap: 'balance',
              }}
            >
              Feine Parfümerie für das Interieur.
            </h1>

            <div className="max-w-xl space-y-4 text-sm sm:text-base leading-relaxed text-[#5A5955]">
              <p>
                Gestalte individuelle Duftanhänger für Deutschland, Türkei, Albanien,
                Italien, Griechenland, Bosnien oder Bulgarien – oder entdecke unsere
                edlen Flaschendüfte!
              </p>
              <p>
                <strong className="text-[#141413]">Auch für Vereine und Firmen:</strong>{' '}
                Wir gestalten Duftanhänger ganz nach euren Wünschen – mit Vereinswappen,
                Firmenlogo, eigenem Design oder individueller Grafik. Perfekt als
                Werbeartikel, Fanartikel oder persönliches Geschenk.
              </p>
              <p className="font-semibold text-[#141413]">
                Dein Design. Dein Logo. Dein Duft!
              </p>
            </div>
          </div>

          {/* Right studio photograph */}
          <div className="lg:col-span-7">
            <div className="relative w-full h-full min-h-[300px] lg:min-h-[460px] bg-[#F1F1EE] border border-[#E3E2DD] rounded-lg overflow-hidden">
              {!imgFailed ? (
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Autoduft Aluminium-Diffusor an der Lüftungsdüse eines dunklen Leder-Cockpits im Sonnenlicht"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full lg:h-full object-cover object-center"
                />
              ) : (
                <div className="w-full h-full min-h-[360px] flex flex-col items-center justify-center p-10 text-center bg-gradient-to-br from-[#EAE9E4] to-[#DCDAD3]">
                  <span className="font-display text-3xl text-[#141413] mb-2">Autoduft Cockpit-System</span>
                  <span className="text-sm text-[#5A5955]">
                    Eloxierter Aluminium-Diffusor für Fahrzeug-Lüftungslamellen
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Shipping information */}
      <div className="border-t border-[#E3E2DD] bg-[#F1F1EE]/60">
        <div className="max-w-[1280px] mx-auto px-6 py-6">
          <div>
            <p className="font-display text-xl font-semibold text-[#141413] tabular-nums">
              Ab 49,00 €
            </p>
            <p className="text-xs text-[#5A5955] mt-1">
              Versandkostenfrei in Deutschland & Österreich
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
