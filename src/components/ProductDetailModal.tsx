import React, { useEffect, useState } from 'react';
import { X, Minus, Plus, Check } from 'lucide-react';
import { Product } from '../types/shop';
import { FORMAT_EUR } from '../data/products';
import { ProductVisual } from './ProductVisual';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (
    product: Product,
    variantId: string,
    finish: string,
    quantity: number
  ) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
}) => {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [selectedFinish, setSelectedFinish] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedVariantId(product.variants[0]?.id ?? '');
      setSelectedFinish(product.finishes[0] ?? '');
      setQuantity(1);
      setAddedFeedback(false);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const needsFinishSelection = activeVariant.id !== 'refill-duo' && activeVariant.id !== 'refill-quartett';

  const handleConfirmAdd = () => {
    const finishLabel = needsFinishSelection ? selectedFinish : 'Ohne Diffusor (Nachfüllung)';
    onAddToCart(product, activeVariant.id, finishLabel, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => {
      setAddedFeedback(false);
    }, 1500);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#141413]/50 backdrop-blur-[2px] p-0 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-[#FAFAF8] border border-[#E3E2DD] rounded-t-xl sm:rounded-lg shadow-2xl grid grid-cols-1 lg:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Produktansicht schließen"
          className="absolute top-4 right-4 z-10 w-10 h-10 flex items-center justify-center rounded-md bg-white/90 border border-[#E3E2DD] text-[#141413] hover:bg-[#F1F1EE] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left Column: Product Imagery & Scent Architecture */}
        <div className="lg:col-span-6 bg-[#F1F1EE] p-6 lg:p-8 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#E3E2DD]">
          <div className="aspect-[4/3] w-full rounded-md overflow-hidden bg-white border border-[#E3E2DD] mb-6">
            <ProductVisual product={product} />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-[#5A5955] border-b border-[#E3E2DD] pb-3">
              <span>Duftdauer: ca. {product.durationDays} Tage</span>
              <div className="flex items-center gap-2">
                <span>Intensität</span>
                <div className="flex items-center gap-1" aria-label={`Intensität ${product.intensity} von 5`}>
                  {[1, 2, 3, 4, 5].map((level) => (
                    <span
                      key={level}
                      className={`w-3.5 h-1.5 rounded-xs ${
                        level <= product.intensity ? 'bg-[#193228]' : 'bg-[#D6D5CE]'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 text-sm">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-[#5A5955] block">
                  Kopfnote
                </span>
                <span className="text-[#141413] font-medium">{product.notes.top}</span>
              </div>
              <div>
                <span className="text-[11px] uppercase tracking-wider text-[#5A5955] block">
                  Herznote
                </span>
                <span className="text-[#141413] font-medium">{product.notes.heart}</span>
              </div>
              <div>
                <span className="text-[11px] uppercase tracking-wider text-[#5A5955] block">
                  Basisnote
                </span>
                <span className="text-[#141413] font-medium">{product.notes.base}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Contiguous Purchase Module */}
        <div className="lg:col-span-6 p-6 lg:p-8 flex flex-col justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#5A5955] mb-2">
              {product.code} · {product.category}
            </p>
            <h2
              id="pdp-title"
              className="font-display text-3xl font-semibold text-[#141413] leading-tight mb-3"
            >
              {product.name}
            </h2>
            <p className="text-sm text-[#5A5955] leading-relaxed mb-6">
              {product.description}
            </p>

            {/* Variant Selection */}
            <div className="mb-6">
              <span className="block text-xs font-medium uppercase tracking-wider text-[#141413] mb-2.5">
                Ausführung wählen
              </span>
              <div className="space-y-2">
                {product.variants.map((variant) => {
                  const active = variant.id === activeVariant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`w-full text-left p-3.5 rounded-md border transition-colors cursor-pointer flex items-center justify-between gap-4 ${
                        active
                          ? 'border-[#193228] bg-white ring-1 ring-[#193228]'
                          : 'border-[#E3E2DD] bg-white/60 hover:border-[#141413]/40'
                      }`}
                    >
                      <div>
                        <span className="block text-sm font-medium text-[#141413]">
                          {variant.label}
                        </span>
                        <span className="block text-xs text-[#5A5955] mt-0.5">
                          {variant.subtitle}
                        </span>
                      </div>
                      <span className="text-sm font-semibold text-[#141413] tabular-nums shrink-0">
                        {FORMAT_EUR(variant.priceEur)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Finish Selection */}
            {needsFinishSelection && (
              <div className="mb-6">
                <span className="block text-xs font-medium uppercase tracking-wider text-[#141413] mb-2.5">
                  Gehäuse-Finish
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.finishes.map((finish) => {
                    const active = finish === selectedFinish;
                    return (
                      <button
                        key={finish}
                        type="button"
                        onClick={() => setSelectedFinish(finish)}
                        className={`px-3 py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          active
                            ? 'border-[#193228] bg-[#193228] text-white'
                            : 'border-[#E3E2DD] bg-white text-[#141413] hover:border-[#141413]/50'
                        }`}
                      >
                        {finish}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Sticky-style bottom action module */}
          <div className="pt-5 border-t border-[#E3E2DD] space-y-4">
            <div className="flex items-center justify-between text-xs text-[#5A5955]">
              <span>Sofort versandfertig · Lieferung in 1–2 Werktagen</span>
              <span className="font-semibold text-[#141413] text-lg tabular-nums">
                {FORMAT_EUR(activeVariant.priceEur * quantity)}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[#E3E2DD] bg-white rounded-md">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Menge verringern"
                  className="w-10 h-11 flex items-center justify-center text-[#141413] hover:bg-[#F1F1EE] transition-colors cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-medium text-[#141413] tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="Menge erhöhen"
                  className="w-10 h-11 flex items-center justify-center text-[#141413] hover:bg-[#F1F1EE] transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleConfirmAdd}
                className="flex-1 h-11 px-6 inline-flex items-center justify-center gap-2 text-sm font-medium text-white bg-[#193228] hover:bg-[#224336] transition-colors rounded-md cursor-pointer whitespace-nowrap"
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Zum Warenkorb hinzugefügt</span>
                  </>
                ) : (
                  <span>In den Warenkorb</span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
