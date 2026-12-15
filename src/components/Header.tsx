import React, { useState } from 'react';
import { ShoppingBag, Menu, X } from 'lucide-react';

interface HeaderProps {
  cartCount: number;
  hasLastOrder: boolean;
  onOpenCart: () => void;
  onOpenLastOrder: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  cartCount,
  hasLastOrder,
  onOpenCart,
  onOpenLastOrder,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleOrderClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    if (hasLastOrder) {
      onOpenLastOrder();
    } else {
      onOpenCart();
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAFAF8]/95 backdrop-blur-sm border-b border-[#E3E2DD]">
      <div className="max-w-[1280px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text wordmark */}
        <a
          href="#top"
          className="font-display text-2xl font-semibold tracking-wider text-[#141413] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#193228] rounded-sm"
        >
          VELORIS
        </a>

        {/* Zone 2: 4 single-line navigation links */}
        <nav
          aria-label="Hauptnavigation"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#5A5955]"
        >
          <a
            href="#kollektion"
            className="hover:text-[#141413] transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#141413]"
          >
            Kollektion
          </a>
          <a
            href="#duftfinder"
            className="hover:text-[#141413] transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#141413]"
          >
            Duftfinder
          </a>
          <a
            href="#manufaktur"
            className="hover:text-[#141413] transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#141413]"
          >
            Manufaktur
          </a>
          <button
            type="button"
            onClick={handleOrderClick}
            className="hover:text-[#141413] transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#141413] cursor-pointer"
          >
            Bestellung
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Warenkorb öffnen, ${cartCount} Artikel`}
            className="inline-flex items-center gap-2.5 px-4 py-2 text-sm font-medium text-white bg-[#193228] hover:bg-[#224336] transition-colors duration-150 rounded-md whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#193228] focus-visible:ring-offset-2"
          >
            <ShoppingBag className="w-4 h-4" strokeWidth={1.75} />
            <span>Warenkorb</span>
            <span className="tabular-nums text-white/90">({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Menü schließen' : 'Menü öffnen'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-[#141413] hover:bg-[#F1F1EE] rounded-md transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden border-t border-[#E3E2DD] bg-[#FAFAF8] px-6 py-4 flex flex-col gap-3 text-sm font-medium text-[#141413]"
        >
          <a
            href="#kollektion"
            onClick={() => setMobileMenuOpen(false)}
            className="py-2 border-b border-[#E3E2DD]/60"
          >
            Kollektion
          </a>
          <a
            href="#duftfinder"
            onClick={() => setMobileMenuOpen(false)}
            className="py-2 border-b border-[#E3E2DD]/60"
          >
            Duftfinder
          </a>
          <a
            href="#manufaktur"
            onClick={() => setMobileMenuOpen(false)}
            className="py-2 border-b border-[#E3E2DD]/60"
          >
            Manufaktur
          </a>
          <button
            type="button"
            onClick={handleOrderClick}
            className="py-2 text-left cursor-pointer"
          >
            Bestellung
          </button>
        </nav>
      )}
    </header>
  );
};
