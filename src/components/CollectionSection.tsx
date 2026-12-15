import React, { useMemo, useState } from 'react';
import { Search, Plus, Check } from 'lucide-react';
import { Product, ScentCategory } from '../types/shop';
import { FORMAT_EUR } from '../data/products';
import { ProductVisual } from './ProductVisual';

interface CollectionSectionProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  highlightedProductId: string | null;
}

const CATEGORIES: ScentCategory[] = [
  'Alle',
  'Holzig & Leder',
  'Frisch & Zitrisch',
  'Gewürz & Amber',
  'Sets & Nachfüllung',
];

type SortOption = 'featured' | 'price-asc' | 'price-desc';

export const CollectionSection: React.FC<CollectionSectionProps> = ({
  products,
  onSelectProduct,
  onQuickAdd,
  highlightedProductId,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ScentCategory>('Alle');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'Alle' || product.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        product.name.toLowerCase().includes(query) ||
        product.code.toLowerCase().includes(query) ||
        product.tagline.toLowerCase().includes(query) ||
        product.notes.top.toLowerCase().includes(query) ||
        product.notes.heart.toLowerCase().includes(query) ||
        product.notes.base.toLowerCase().includes(query)
      );
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.variants[0].priceEur - b.variants[0].priceEur);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.variants[0].priceEur - a.variants[0].priceEur);
    }
    return list;
  }, [products, selectedCategory, searchQuery, sortBy]);

  const handleQuickAddClick = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    onQuickAdd(product);
    setRecentlyAddedId(product.id);
    window.setTimeout(() => {
      setRecentlyAddedId((current) => (current === product.id ? null : current));
    }, 1400);
  };

  return (
    <section id="kollektion" className="py-16 lg:py-24 bg-[#FAFAF8]">
      <div className="max-w-[1280px] mx-auto px-6">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-[#5A5955] mb-2">
              Signature Kollektion
            </p>
            <h2
              className="font-display text-3xl lg:text-4xl font-semibold text-[#141413] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Automobildüfte nach Duftfamilie
            </h2>
          </div>
          <p className="text-sm text-[#5A5955] max-w-md">
            Jeder Duft ist als komplettes Starter-Set mit Aluminium-Diffusor oder als
            nachhaltiger Nachfüll-Flakon erhältlich.
          </p>
        </div>

        {/* Interactive Filter, Search & Sort Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8 mb-10 border-b border-[#E3E2DD]">
          <div
            role="tablist"
            aria-label="Duftkategorien filtern"
            className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F1F1EE] rounded-lg"
          >
            {CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#141413] shadow-sm'
                      : 'text-[#5A5955] hover:text-[#141413]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search
                className="w-4 h-4 text-[#5A5955] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.75}
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Duft oder Note suchen…"
                aria-label="Duft oder Note suchen"
                className="w-full sm:w-56 pl-9 pr-3 py-2 text-sm bg-white border border-[#E3E2DD] rounded-md text-[#141413] placeholder:text-[#5A5955]/70 focus:outline-none focus:border-[#193228]"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sortierung"
              className="px-3 py-2 text-sm bg-white border border-[#E3E2DD] rounded-md text-[#141413] focus:outline-none focus:border-[#193228] cursor-pointer"
            >
              <option value="featured">Sortierung: Empfohlen</option>
              <option value="price-asc">Preis: Aufsteigend</option>
              <option value="price-desc">Preis: Absteigend</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center bg-[#F1F1EE]/60 border border-[#E3E2DD] rounded-lg">
            <p className="font-display text-2xl text-[#141413] mb-2">
              Kein passender Duft gefunden
            </p>
            <p className="text-sm text-[#5A5955] mb-6">
              Passen Sie Ihren Suchbegriff oder die gewählte Duftfamilie an.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('Alle');
                setSearchQuery('');
              }}
              className="px-4 py-2 text-sm font-medium text-white bg-[#193228] hover:bg-[#224336] rounded-md transition-colors cursor-pointer"
            >
              Filter zurücksetzen
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProducts.map((product) => {
              const starterVariant = product.variants[0];
              const isJustAdded = recentlyAddedId === product.id;
              const isHighlighted = highlightedProductId === product.id;

              return (
                <article
                  key={product.id}
                  onClick={() => onSelectProduct(product)}
                  className={`group flex flex-col bg-white border rounded-lg overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md cursor-pointer ${
                    isHighlighted
                      ? 'border-[#193228] ring-1 ring-[#193228]'
                      : 'border-[#E3E2DD]'
                  }`}
                >
                  {/* Image frame (65-75% visual focus) */}
                  <div className="aspect-[4/3] w-full bg-[#F1F1EE] overflow-hidden relative">
                    <ProductVisual
                      product={product}
                      className="transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </div>

                  {/* Clean Metadata & Actions */}
                  <div className="p-6 flex flex-col flex-1 justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-[#5A5955] mb-2">
                        <span className="uppercase tracking-wider">
                          {product.code} · {product.category}
                        </span>
                        {product.featuredTag && (
                          <span className="text-[#193228] font-medium">
                            {product.featuredTag}
                          </span>
                        )}
                      </div>

                      <h3 className="font-display text-2xl font-semibold text-[#141413] leading-snug mb-2">
                        {product.name}
                      </h3>

                      <p className="text-sm text-[#5A5955] leading-relaxed line-clamp-2 mb-5">
                        {product.tagline}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#E3E2DD] flex items-center justify-between gap-4">
                      <div>
                        <span className="block text-[11px] uppercase tracking-wider text-[#5A5955]">
                          Ab
                        </span>
                        <span className="text-base font-semibold text-[#141413] tabular-nums">
                          {FORMAT_EUR(starterVariant.priceEur)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectProduct(product);
                          }}
                          className="px-3 py-2 text-xs font-medium text-[#141413] hover:bg-[#F1F1EE] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Details
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleQuickAddClick(e, product)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            isJustAdded
                              ? 'bg-[#141413] text-white'
                              : 'bg-[#193228] text-white hover:bg-[#224336]'
                          }`}
                        >
                          {isJustAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" strokeWidth={2} />
                              <span>Hinzugefügt</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" strokeWidth={2} />
                              <span>In den Korb</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
