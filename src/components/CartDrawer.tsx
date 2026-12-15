import React, { useEffect, useRef, useState } from 'react';
import { X, Minus, Plus, Trash2, CheckCircle2, ArrowLeft, Lock } from 'lucide-react';
import { CartItem, OrderReceipt, PaymentMethod } from '../types/shop';
import {
  FORMAT_EUR,
  FREE_SHIPPING_THRESHOLD_EUR,
  STANDARD_SHIPPING_EUR,
} from '../data/products';

interface CartDrawerProps {
  isOpen: boolean;
  initialView: 'cart' | 'receipt';
  items: CartItem[];
  lastOrder: OrderReceipt | null;
  onClose: () => void;
  onUpdateQuantity: (cartKey: string, delta: number) => void;
  onRemoveItem: (cartKey: string) => void;
  onCompleteOrder: (receipt: OrderReceipt) => void;
}

interface PayPalConfigResponse {
  configured: boolean;
  clientId?: string;
  environment?: 'sandbox' | 'live';
}

declare global {
  interface Window {
    paypal?: {
      Buttons: (options: {
        style?: Record<string, string | boolean | number>;
        onClick?: (
          data: unknown,
          actions: { resolve: () => Promise<void>; reject: () => Promise<void> }
        ) => Promise<void>;
        createOrder: () => Promise<string>;
        onApprove: (data: { orderID: string }) => Promise<void>;
        onError: (err: unknown) => void;
      }) => {
        render: (el: HTMLElement) => Promise<void>;
        close: () => Promise<void>;
      };
    };
  }
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  initialView,
  items,
  lastOrder,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onCompleteOrder,
}) => {
  const [view, setView] = useState<'cart' | 'checkout' | 'receipt'>('cart');
  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [street, setStreet] = useState('');
  const [postalCity, setPostalCity] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('paypal');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paypalConfig, setPaypalConfig] = useState<PayPalConfigResponse | null>(null);
  const [sdkReady, setSdkReady] = useState(false);

  const paypalContainerRef = useRef<HTMLDivElement | null>(null);
  const formSnapshotRef = useRef({
    view: 'cart' as 'cart' | 'checkout' | 'receipt',
    customerName: '',
    email: '',
    street: '',
    postalCity: '',
    items: [] as CartItem[],
  });

  formSnapshotRef.current = {
    view,
    customerName,
    email,
    street,
    postalCity,
    items,
  };

  useEffect(() => {
    if (isOpen) {
      setView(initialView === 'receipt' && lastOrder ? 'receipt' : 'cart');
      setFormError('');
    }
  }, [isOpen, initialView, lastOrder]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  // Fetch PayPal configuration as soon as drawer opens so Express pushbutton is ready in cart view
  useEffect(() => {
    if (!isOpen || paypalConfig !== null) return;
    let cancelled = false;
    fetch('/api/paypal/config')
      .then((res) => res.json())
      .then((data: PayPalConfigResponse) => {
        if (!cancelled) setPaypalConfig(data);
      })
      .catch(() => {
        if (!cancelled) setPaypalConfig({ configured: false });
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, paypalConfig]);

  // Dynamically load PayPal JS SDK when backend provides a Client ID
  useEffect(() => {
    if (!paypalConfig?.configured || !paypalConfig.clientId) return;
    if (window.paypal) {
      setSdkReady(true);
      return;
    }

    const existing = document.getElementById('paypal-js-sdk') as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener('load', () => setSdkReady(true));
      return;
    }

    const script = document.createElement('script');
    script.id = 'paypal-js-sdk';
    script.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(
      paypalConfig.clientId
    )}&currency=EUR&intent=capture&locale=de_DE`;
    script.async = true;
    script.onload = () => setSdkReady(true);
    script.onerror = () => {
      setFormError('PayPal-SDK konnte nicht geladen werden. Bitte prüfen Sie Ihre Verbindung.');
    };
    document.body.appendChild(script);
  }, [paypalConfig]);

  const validateCustomerFields = (snap: typeof formSnapshotRef.current): boolean => {
    if (
      !snap.customerName.trim() ||
      !snap.email.trim() ||
      !snap.email.includes('@') ||
      !snap.street.trim() ||
      !snap.postalCity.trim()
    ) {
      setFormError('Bitte füllen Sie zuerst alle Liefer- und Kontaktdaten vollständig aus.');
      return false;
    }
    setFormError('');
    return true;
  };

  // Render official PayPal Smart Pushbutton in cart view (Express) or checkout view
  useEffect(() => {
    const shouldShowPayPal =
      isOpen &&
      items.length > 0 &&
      ((view === 'cart') || (view === 'checkout' && paymentMethod === 'paypal'));

    if (
      !shouldShowPayPal ||
      !sdkReady ||
      !paypalConfig?.configured ||
      !window.paypal ||
      !paypalContainerRef.current
    ) {
      return;
    }

    const container = paypalContainerRef.current;
    container.innerHTML = '';

    const buttons = window.paypal.Buttons({
      style: {
        layout: 'vertical',
        color: 'gold',
        shape: 'rect',
        label: 'paypal',
        height: 44,
      },
      onClick: async (_data, actions) => {
        const snap = formSnapshotRef.current;
        if (snap.items.length === 0) {
          return actions.reject();
        }
        // In checkout view, validate manual address form; in cart view, use PayPal Express directly
        if (snap.view === 'checkout' && !validateCustomerFields(snap)) {
          return actions.reject();
        }
        setFormError('');
        return actions.resolve();
      },
      createOrder: async () => {
        const snap = formSnapshotRef.current;
        const payload: Record<string, unknown> = {
          items: snap.items.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            finish: i.finish,
            quantity: i.quantity,
          })),
        };
        if (snap.view === 'checkout') {
          payload.customer = {
            customerName: snap.customerName,
            email: snap.email,
            street: snap.street,
            postalCity: snap.postalCity,
          };
        }

        const response = await fetch('/api/paypal/create-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = (await response.json()) as { id?: string; error?: string };
        if (!response.ok || !data.id) {
          throw new Error(data.error || 'PayPal-Bestellung fehlgeschlagen');
        }
        return data.id;
      },
      onApprove: async (data) => {
        setIsSubmitting(true);
        try {
          const response = await fetch('/api/paypal/capture-order', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ orderID: data.orderID }),
          });
          const receipt = (await response.json()) as OrderReceipt & { error?: string };
          if (!response.ok || !receipt.orderNumber) {
            throw new Error(receipt.error || 'Zahlung konnte nicht bestätigt werden.');
          }
          onCompleteOrder(receipt);
          setView('receipt');
        } catch (err) {
          setFormError(
            err instanceof Error ? err.message : 'Fehler bei der PayPal-Zahlungsbestätigung.'
          );
        } finally {
          setIsSubmitting(false);
        }
      },
      onError: () => {
        setFormError('Die PayPal-Zahlung konnte nicht abgeschlossen werden.');
      },
    });

    buttons.render(container).catch(() => {
      // Ignore unmount cancellation errors
    });

    return () => {
      buttons.close().catch(() => {});
    };
  }, [isOpen, view, items.length, paymentMethod, sdkReady, paypalConfig, onCompleteOrder]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.priceEur * item.quantity, 0);
  const qualifiesForFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD_EUR || subtotal === 0;
  const shipping = qualifiesForFreeShipping ? 0 : STANDARD_SHIPPING_EUR;
  const total = subtotal + shipping;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD_EUR - subtotal);
  const shippingProgress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD_EUR) * 100);

  const handlePayPalDemoCheckout = async (expressFromCart: boolean) => {
    if (!expressFromCart && !validateCustomerFields(formSnapshotRef.current)) return;
    setFormError('');
    setIsSubmitting(true);
    try {
      const payload: Record<string, unknown> = {
        items: items.map((i) => ({
          productId: i.productId,
          variantId: i.variantId,
          finish: i.finish,
          quantity: i.quantity,
        })),
      };
      if (!expressFromCart) {
        payload.customer = {
          customerName: customerName.trim(),
          email: email.trim(),
          street: street.trim(),
          postalCity: postalCity.trim(),
        };
      }

      const response = await fetch('/api/paypal/demo-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const receipt = (await response.json()) as OrderReceipt & { error?: string };
      if (!response.ok || !receipt.orderNumber) {
        setFormError(receipt.error || 'PayPal-Testzahlung fehlgeschlagen.');
        return;
      }
      onCompleteOrder(receipt);
      setView('receipt');
    } catch {
      setFormError('Verbindung zum Zahlungsserver fehlgeschlagen.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStandardCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentMethod === 'paypal') {
      if (!paypalConfig?.configured) {
        void handlePayPalDemoCheckout(false);
      }
      return;
    }

    if (!validateCustomerFields(formSnapshotRef.current)) return;

    const orderNum = `VL-${Math.floor(1000 + Math.random() * 9000)}`;
    const receipt: OrderReceipt = {
      orderNumber: orderNum,
      createdAt: new Date().toLocaleDateString('de-DE', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }),
      customerName: customerName.trim(),
      email: email.trim(),
      street: street.trim(),
      postalCity: postalCity.trim(),
      paymentMethod,
      items: [...items],
      subtotalEur: subtotal,
      shippingEur: shipping,
      totalEur: total,
    };

    onCompleteOrder(receipt);
    setView('receipt');
  };

  const paymentLabel = (method: PaymentMethod) => {
    if (method === 'paypal') return 'PayPal (Sofortzahlung mit Käuferschutz)';
    if (method === 'rechnung') return 'Kauf auf Rechnung (14 Tage)';
    if (method === 'karte') return 'Kreditkarte (Visa / Mastercard)';
    return 'Nachnahme (Barzahlung bei Zustellung)';
  };

  const renderPayPalPushbutton = (expressFromCart: boolean) => {
    if (paypalConfig?.configured) {
      return (
        <div className="space-y-1.5">
          <div ref={paypalContainerRef} className="min-h-[46px]" />
          {!sdkReady && (
            <p className="text-xs text-center text-[#5A5955]">
              PayPal-Button wird geladen…
            </p>
          )}
        </div>
      );
    }

    return (
      <button
        type="button"
        disabled={isSubmitting}
        onClick={() => void handlePayPalDemoCheckout(expressFromCart)}
        className="w-full h-11 px-5 inline-flex items-center justify-center gap-2 text-sm font-semibold text-[#003087] bg-[#FFC439] hover:bg-[#F5BA2E] disabled:opacity-60 rounded-md transition-colors cursor-pointer"
      >
        <Lock className="w-4 h-4 shrink-0" />
        <span>
          {isSubmitting ? 'PayPal wird verarbeitet…' : 'Direkt mit'}
        </span>
        {!isSubmitting && (
          <span className="font-bold tracking-tight">
            <span className="text-[#003087]">Pay</span>
            <span className="text-[#0079C1]">Pal</span>
          </span>
        )}
      </button>
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Warenkorb und Kasse"
      className="fixed inset-0 z-50 flex justify-end bg-[#141413]/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-full bg-[#FAFAF8] border-l border-[#E3E2DD] shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-[#E3E2DD] flex items-center justify-between bg-white">
          <div className="flex items-center gap-2">
            {view === 'checkout' && (
              <button
                type="button"
                onClick={() => {
                  setFormError('');
                  setView('cart');
                }}
                aria-label="Zurück zum Warenkorb"
                className="p-1.5 -ml-1.5 text-[#5A5955] hover:text-[#141413] rounded-md cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-display text-2xl font-semibold text-[#141413]">
              {view === 'cart' && 'Ihr Warenkorb'}
              {view === 'checkout' && 'Lieferadresse & Zahlung'}
              {view === 'receipt' && 'Bestellbestätigung'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Warenkorb schließen"
            className="w-9 h-9 flex items-center justify-center rounded-md text-[#141413] hover:bg-[#F1F1EE] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {view === 'cart' && (
            <>
              {items.length === 0 ? (
                <div className="py-16 text-center">
                  <p className="font-display text-2xl text-[#141413] mb-2">
                    Ihr Warenkorb ist leer
                  </p>
                  <p className="text-sm text-[#5A5955] mb-6">
                    Entdecken Sie unsere Signature-Autodüfte und Nachfüllsets.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-2.5 text-sm font-medium text-white bg-[#193228] hover:bg-[#224336] rounded-md transition-colors cursor-pointer"
                  >
                    Zur Kollektion
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {formError && (
                    <div className="p-3 text-xs text-[#8C1D18] bg-[#FDF2F2] border border-[#E5B8B7] rounded-md">
                      {formError}
                    </div>
                  )}

                  {/* Free shipping indicator */}
                  <div className="p-3.5 bg-[#F1F1EE] border border-[#E3E2DD] rounded-md">
                    <p className="text-xs text-[#141413] mb-2">
                      {qualifiesForFreeShipping ? (
                        <span className="font-medium text-[#193228]">
                          Versandkostenfreie Lieferung freigeschaltet.
                        </span>
                      ) : (
                        <span>
                          Noch{' '}
                          <strong className="tabular-nums">
                            {FORMAT_EUR(remainingForFreeShipping)}
                          </strong>{' '}
                          bis zum kostenlosen Versand.
                        </span>
                      )}
                    </p>
                    <div className="w-full h-1.5 bg-[#E3E2DD] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#193228] transition-all duration-200"
                        style={{ width: `${shippingProgress}%` }}
                      />
                    </div>
                  </div>

                  {/* Cart items */}
                  <ul className="divide-y divide-[#E3E2DD]">
                    {items.map((item) => (
                      <li key={item.cartKey} className="py-4 flex gap-4">
                        <div className="w-20 h-20 rounded-md bg-[#F1F1EE] border border-[#E3E2DD] overflow-hidden shrink-0 flex items-center justify-center">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.productName}
                              referrerPolicy="no-referrer"
                              className={`w-full h-full ${
                                item.productId === 'no-01-cedar-noir'
                                  ? 'object-contain bg-white p-1'
                                  : 'object-cover'
                              }`}
                            />
                          ) : (
                            <span className="font-display text-xs text-[#5A5955] text-center px-1">
                              {item.productCode}
                            </span>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="text-sm font-semibold text-[#141413] truncate">
                                {item.productCode} · {item.productName}
                              </h3>
                              <p className="text-xs text-[#5A5955] mt-0.5">
                                {item.variantLabel}
                              </p>
                              <p className="text-xs text-[#5A5955]">{item.finish}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.cartKey)}
                              aria-label={`${item.productName} entfernen`}
                              className="text-[#5A5955] hover:text-[#141413] p-1 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="flex items-center justify-between mt-3">
                            <div className="inline-flex items-center border border-[#E3E2DD] bg-white rounded-md">
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.cartKey, -1)}
                                aria-label="Menge verringern"
                                className="w-7 h-7 flex items-center justify-center text-[#141413] hover:bg-[#F1F1EE] cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-7 text-center text-xs font-medium tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.cartKey, 1)}
                                aria-label="Menge erhöhen"
                                className="w-7 h-7 flex items-center justify-center text-[#141413] hover:bg-[#F1F1EE] cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>

                            <span className="text-sm font-semibold text-[#141413] tabular-nums">
                              {FORMAT_EUR(item.priceEur * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}

          {view === 'checkout' && (
            <form
              id="checkout-form"
              onSubmit={handleStandardCheckoutSubmit}
              className="space-y-4"
            >
              {formError && (
                <div className="p-3 text-xs text-[#8C1D18] bg-[#FDF2F2] border border-[#E5B8B7] rounded-md">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#141413] mb-1">
                  Vor- und Nachname
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Max Mustermann"
                  className="w-full px-3 py-2.5 text-sm bg-white border border-[#E3E2DD] rounded-md text-[#141413] focus:outline-none focus:border-[#193228]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#141413] mb-1">
                  E-Mail-Adresse (für Versandbestätigung)
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@beispiel.de"
                  className="w-full px-3 py-2.5 text-sm bg-white border border-[#E3E2DD] rounded-md text-[#141413] focus:outline-none focus:border-[#193228]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#141413] mb-1">
                  Straße &amp; Hausnummer
                </label>
                <input
                  type="text"
                  required
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="Königstraße 42"
                  className="w-full px-3 py-2.5 text-sm bg-white border border-[#E3E2DD] rounded-md text-[#141413] focus:outline-none focus:border-[#193228]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#141413] mb-1">
                  PLZ &amp; Ort
                </label>
                <input
                  type="text"
                  required
                  value={postalCity}
                  onChange={(e) => setPostalCity(e.target.value)}
                  placeholder="70173 Stuttgart"
                  className="w-full px-3 py-2.5 text-sm bg-white border border-[#E3E2DD] rounded-md text-[#141413] focus:outline-none focus:border-[#193228]"
                />
              </div>

              <div className="pt-2">
                <span className="block text-xs font-medium text-[#141413] mb-2">
                  Zahlungsart wählen
                </span>
                <div className="space-y-2">
                  {(
                    [
                      {
                        id: 'paypal',
                        title: 'PayPal (Direkt bezahlen · Käuferschutz)',
                      },
                      {
                        id: 'rechnung',
                        title: 'Kauf auf Rechnung (14 Tage Zahlungsziel)',
                      },
                      {
                        id: 'karte',
                        title: 'Kreditkarte (Visa / Mastercard)',
                      },
                      {
                        id: 'nachnahme',
                        title: 'Nachnahme (Bar bei Lieferung)',
                      },
                    ] as { id: PaymentMethod; title: string }[]
                  ).map((opt) => (
                    <label
                      key={opt.id}
                      className={`flex items-center justify-between gap-3 p-3 rounded-md border cursor-pointer text-xs ${
                        paymentMethod === opt.id
                          ? 'border-[#193228] bg-white font-medium text-[#141413]'
                          : 'border-[#E3E2DD] bg-white/60 text-[#5A5955]'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={opt.id}
                          checked={paymentMethod === opt.id}
                          onChange={() => {
                            setPaymentMethod(opt.id);
                            setFormError('');
                          }}
                          className="accent-[#193228]"
                        />
                        <span>{opt.title}</span>
                      </span>
                      {opt.id === 'paypal' && (
                        <span className="font-bold tracking-tight text-[#003087]">
                          Pay<span className="text-[#0079C1]">Pal</span>
                        </span>
                      )}
                    </label>
                  ))}
                </div>
              </div>
            </form>
          )}

          {view === 'receipt' && lastOrder && (
            <div className="space-y-6">
              <div className="p-5 bg-white border border-[#193228]/30 rounded-lg">
                <div className="flex items-center gap-2.5 text-[#193228] mb-2">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span className="text-sm font-semibold">
                    Bestellung #{lastOrder.orderNumber} bestätigt
                  </span>
                </div>
                <p className="text-xs text-[#5A5955] leading-relaxed">
                  Vielen Dank, {lastOrder.customerName}. Ihr Paket wird in unserer
                  Stuttgarter Manufaktur verpackt und an {lastOrder.street},{' '}
                  {lastOrder.postalCity} versandt.
                </p>
              </div>

              <div className="space-y-2 text-xs border-b border-[#E3E2DD] pb-4">
                <div className="flex justify-between">
                  <span className="text-[#5A5955]">Bestelldatum</span>
                  <span className="text-[#141413] tabular-nums">{lastOrder.createdAt}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5A5955]">Zahlungsart</span>
                  <span className="text-[#141413]">
                    {paymentLabel(lastOrder.paymentMethod)}
                  </span>
                </div>
                {lastOrder.paypalTransactionId && (
                  <div className="flex justify-between">
                    <span className="text-[#5A5955]">PayPal-Referenz</span>
                    <span className="text-[#141413] font-mono tabular-nums">
                      {lastOrder.paypalTransactionId}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#5A5955]">Kontakt</span>
                  <span className="text-[#141413]">{lastOrder.email}</span>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-medium uppercase tracking-wider text-[#5A5955] mb-3">
                  Bestellte Artikel
                </h3>
                <ul className="space-y-3">
                  {lastOrder.items.map((item) => (
                    <li
                      key={item.cartKey}
                      className="flex items-start justify-between gap-3 text-xs"
                    >
                      <div>
                        <span className="font-medium text-[#141413] block">
                          {item.quantity} × {item.productCode} {item.productName}
                        </span>
                        <span className="text-[#5A5955]">
                          {item.variantLabel} · {item.finish}
                        </span>
                      </div>
                      <span className="font-semibold text-[#141413] tabular-nums shrink-0">
                        {FORMAT_EUR(item.priceEur * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-[#E3E2DD] space-y-1.5 text-sm">
                <div className="flex justify-between text-xs text-[#5A5955]">
                  <span>Zwischensumme</span>
                  <span className="tabular-nums">{FORMAT_EUR(lastOrder.subtotalEur)}</span>
                </div>
                <div className="flex justify-between text-xs text-[#5A5955]">
                  <span>Versandkosten</span>
                  <span className="tabular-nums">
                    {lastOrder.shippingEur === 0
                      ? 'Kostenlos'
                      : FORMAT_EUR(lastOrder.shippingEur)}
                  </span>
                </div>
                <div className="flex justify-between font-semibold text-[#141413] pt-2 border-t border-[#E3E2DD]">
                  <span>Gesamtbetrag (inkl. MwSt.)</span>
                  <span className="tabular-nums">{FORMAT_EUR(lastOrder.totalEur)}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        {view === 'cart' && items.length > 0 && (
          <div className="p-6 border-t border-[#E3E2DD] bg-white space-y-3">
            <div className="space-y-1.5 text-sm pb-2">
              <div className="flex justify-between text-xs text-[#5A5955]">
                <span>Zwischensumme</span>
                <span className="tabular-nums">{FORMAT_EUR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-xs text-[#5A5955]">
                <span>Versand</span>
                <span className="tabular-nums">
                  {shipping === 0 ? 'Kostenlos' : FORMAT_EUR(shipping)}
                </span>
              </div>
              <div className="flex justify-between font-semibold text-[#141413] pt-2 border-t border-[#E3E2DD]">
                <span>Gesamtsumme (inkl. MwSt.)</span>
                <span className="tabular-nums">{FORMAT_EUR(total)}</span>
              </div>
            </div>

            {/* Direct PayPal Express Pushbutton right inside the cart */}
            {renderPayPalPushbutton(true)}

            <button
              type="button"
              onClick={() => {
                setFormError('');
                setView('checkout');
              }}
              className="w-full py-3 px-6 text-sm font-medium text-[#141413] bg-[#F1F1EE] hover:bg-[#E5E4DF] border border-[#E3E2DD] rounded-md transition-colors cursor-pointer"
            >
              Zur Kasse (Adresse &amp; andere Zahlarten)
            </button>
          </div>
        )}

        {view === 'checkout' && (
          <div className="p-6 border-t border-[#E3E2DD] bg-white space-y-3">
            <div className="flex justify-between text-sm font-semibold text-[#141413]">
              <span>Zu zahlender Gesamtbetrag</span>
              <span className="tabular-nums">{FORMAT_EUR(total)}</span>
            </div>

            {paymentMethod === 'paypal' ? (
              renderPayPalPushbutton(false)
            ) : (
              <button
                type="submit"
                form="checkout-form"
                className="w-full py-3.5 px-6 text-sm font-medium text-white bg-[#193228] hover:bg-[#224336] rounded-md transition-colors cursor-pointer"
              >
                Bestellung verbindlich abschließen
              </button>
            )}
          </div>
        )}

        {view === 'receipt' && (
          <div className="p-6 border-t border-[#E3E2DD] bg-white">
            <button
              type="button"
              onClick={onClose}
              className="w-full py-3 px-6 text-sm font-medium text-white bg-[#193228] hover:bg-[#224336] rounded-md transition-colors cursor-pointer"
            >
              Weiter einkaufen
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
