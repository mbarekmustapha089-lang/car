import { useEffect, useState } from 'react';
import { PRODUCTS } from './data/products';
import { CartItem, OrderReceipt, Product } from './types/shop';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { CollectionSection } from './components/CollectionSection';
import { ScentCraftSection } from './components/ScentCraftSection';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';

const CART_STORAGE_KEY = 'veloris_cart_v1';
const ORDER_STORAGE_KEY = 'veloris_last_order_v1';

export default function App() {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [lastOrder, setLastOrder] = useState<OrderReceipt | null>(() => {
    try {
      const saved = window.localStorage.getItem(ORDER_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as OrderReceipt) : null;
    } catch {
      return null;
    }
  });

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [highlightedProductId, setHighlightedProductId] = useState<string | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [drawerInitialView, setDrawerInitialView] = useState<'cart' | 'receipt'>('cart');

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    if (!lastOrder) return;
    try {
      window.localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(lastOrder));
    } catch {
      // Ignore storage quota errors
    }
  }, [lastOrder]);

  const addToCart = (
    product: Product,
    variantId: string,
    finish: string,
    quantity: number
  ) => {
    const variant =
      product.variants.find((v) => v.id === variantId) ?? product.variants[0];
    const cartKey = `${product.id}__${variant.id}__${finish}`;

    setCart((prev) => {
      const existing = prev.find((item) => item.cartKey === cartKey);
      if (existing) {
        return prev.map((item) =>
          item.cartKey === cartKey
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [
        ...prev,
        {
          cartKey,
          productId: product.id,
          productName: product.name,
          productCode: product.code,
          variantId: variant.id,
          variantLabel: variant.label,
          finish,
          priceEur: variant.priceEur,
          quantity,
          image: product.image,
        },
      ];
    });
  };

  const handleQuickAdd = (product: Product) => {
    const defaultVariant = product.variants[0];
    const defaultFinish = product.finishes[0] ?? 'Mattschwarz Eloxiert';
    addToCart(product, defaultVariant.id, defaultFinish, 1);
  };

  const handleUpdateQuantity = (cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (cartKey: string) => {
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
  };

  const handleCompleteOrder = (receipt: OrderReceipt) => {
    setLastOrder(receipt);
    setCart([]);
  };

  const totalItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#141413]">
      <Header
        cartCount={totalItemsCount}
        hasLastOrder={Boolean(lastOrder)}
        onOpenCart={() => {
          setDrawerInitialView('cart');
          setCartOpen(true);
        }}
        onOpenLastOrder={() => {
          setDrawerInitialView('receipt');
          setCartOpen(true);
        }}
      />

      <main className="flex-1">
        <HeroSection />

        <CollectionSection
          products={PRODUCTS}
          onSelectProduct={setSelectedProduct}
          onQuickAdd={handleQuickAdd}
          highlightedProductId={highlightedProductId}
        />

        <ScentCraftSection
          products={PRODUCTS}
          onSelectProduct={setSelectedProduct}
          onHighlightProduct={(id) => setHighlightedProductId(id)}
        />
      </main>

      <Footer />

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={(product, variantId, finish, quantity) => {
          addToCart(product, variantId, finish, quantity);
        }}
      />

      <CartDrawer
        isOpen={cartOpen}
        initialView={drawerInitialView}
        items={cart}
        lastOrder={lastOrder}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onCompleteOrder={handleCompleteOrder}
      />
    </div>
  );
}
