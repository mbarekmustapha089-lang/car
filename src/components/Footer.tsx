import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[#E3E2DD] bg-[#F1F1EE]">
      <div className="max-w-[1280px] mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-5">
          <span className="font-display text-2xl font-semibold tracking-wider text-[#141413] block mb-2">
            VELORIS
          </span>
          <p className="text-xs text-[#5A5955] max-w-sm leading-relaxed">
            Manufaktur für Automobildüfte in Stuttgart. Entwickelt für natürliche
            Innenraummaterialien und langanhaltende, saubere Kaltvernebelung.
          </p>
        </div>

        <div className="md:col-span-3 space-y-2 text-xs text-[#5A5955]">
          <p className="font-semibold text-[#141413] uppercase tracking-wider mb-2">
            Sortiment
          </p>
          <a href="#kollektion" className="block hover:text-[#141413] transition-colors">
            Signature Düfte
          </a>
          <a href="#duftfinder" className="block hover:text-[#141413] transition-colors">
            Duftberater
          </a>
          <a href="#manufaktur" className="block hover:text-[#141413] transition-colors">
            Nachfüllsystem
          </a>
        </div>

        <div className="md:col-span-4 space-y-2 text-xs text-[#5A5955]">
          <p className="font-semibold text-[#141413] uppercase tracking-wider mb-2">
            Versand & Service
          </p>
          <p>Versandkostenfrei ab 49,00 € innerhalb D-A-CH</p>
          <p>Zahlungsarten: PayPal, Rechnung, Kreditkarte, Nachnahme</p>
          <p>Alle Preise inkl. gesetzlicher MwSt.</p>
        </div>
      </div>

      <div className="border-t border-[#E3E2DD]">
        <div className="max-w-[1280px] mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#5A5955]">
          <span>© 2026 VELORIS Manufaktur GmbH</span>
          <span>IFRA-konforme Parfumöle · Eloxiertes Aluminium</span>
        </div>
      </div>
    </footer>
  );
};
