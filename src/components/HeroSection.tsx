import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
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
              Automobildüfte · Manufaktur Stuttgart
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
            <p className="text-base leading-relaxed text-[#5A5955] max-w-md mb-8">
              Gefräste Diffusoren aus eloxiertem Aluminium und reine, kaltgepresste Parfumöle.
              Ohne künstliche Süße, abgestimmt auf Leder, Alcantara und offenes Holz.
            </p>

            <div className="flex flex-wrap items-center gap-5">
              <a
                href="#kollektion"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-medium text-white bg-[#193228] hover:bg-[#224336] transition-colors duration-150 rounded-md whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#193228] focus-visible:ring-offset-2"
              >
                <span>Kollektion entdecken</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </a>
              <a
                href="#duftfinder"
                className="text-sm font-medium text-[#141413] hover:text-[#193228] transition-colors duration-150 py-2 border-b border-[#141413]/30 hover:border-[#193228] whitespace-nowrap shrink-0"
              >
                Duftberater starten
              </a>
            </div>
          </div>

          {/* Right studio photograph */}
          <div className="lg:col-span-7">
            <div className="relative w-full h-full min-h-[300px] lg:min-h-[460px] bg-[#F1F1EE] border border-[#E3E2DD] rounded-lg overflow-hidden">
              {!imgFailed ? (
                <img
                  src={HERO_IMAGE_PATH}
                  alt="VELORIS Aluminium-Diffusor an der Lüftungsdüse eines dunklen Leder-Cockpits im Sonnenlicht"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full lg:h-full object-cover object-center"
                />
              ) : (
                <div className="w-full h-full min-h-[360px] flex flex-col items-center justify-center p-10 text-center bg-gradient-to-br from-[#EAE9E4] to-[#DCDAD3]">
                  <span className="font-display text-3xl text-[#141413] mb-2">VELORIS Cockpit-System</span>
                  <span className="text-sm text-[#5A5955]">
                    Eloxierter Aluminium-Diffusor für Fahrzeug-Lüftungslamellen
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 4-column full-width trust and specification strip */}
      <div className="border-t border-[#E3E2DD] bg-[#F1F1EE]/60">
        <div className="max-w-[1280px] mx-auto px-6 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          <div>
            <p className="font-display text-xl font-semibold text-[#141413] tabular-nums">
              45–50 Tage
            </p>
            <p className="text-xs text-[#5A5955] mt-1">
              Konstante Duftabgabe pro 15-ml-Füllung
            </p>
          </div>
          <div>
            <p className="font-display text-xl font-semibold text-[#141413]">
              IFRA-zertifiziert
            </p>
            <p className="text-xs text-[#5A5955] mt-1">
              Reine Parfumöle ohne Phthalate & Alkohol
            </p>
          </div>
          <div>
            <p className="font-display text-xl font-semibold text-[#141413]">
              Eloxal-Aluminium
            </p>
            <p className="text-xs text-[#5A5955] mt-1">
              Silikongepolsterter Clip für jede Lamelle
            </p>
          </div>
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
