export type ScentCategory =
  | 'Alle'
  | 'Holzig & Leder'
  | 'Frisch & Zitrisch'
  | 'Gewürz & Amber'
  | 'Sets & Nachfüllung';

export type DrivingMood =
  | 'sportlich'
  | 'souveraen'
  | 'botanisch'
  | 'abend';

export interface ProductVariant {
  id: string;
  label: string;
  subtitle: string;
  priceEur: number;
  inStock: boolean;
}

export interface ScentNotes {
  top: string;
  heart: string;
  base: string;
}

export interface Product {
  id: string;
  code: string;
  name: string;
  category: Exclude<ScentCategory, 'Alle'>;
  mood: DrivingMood;
  tagline: string;
  description: string;
  image: string | null;
  imageAlt: string;
  imageFit?: 'cover' | 'contain';
  durationDays: number;
  intensity: 1 | 2 | 3 | 4 | 5;
  notes: ScentNotes;
  finishes: string[];
  variants: ProductVariant[];
  featuredTag?: string;
}

export interface CartItem {
  cartKey: string;
  productId: string;
  productName: string;
  productCode: string;
  variantId: string;
  variantLabel: string;
  finish: string;
  priceEur: number;
  quantity: number;
  image: string | null;
}

export type PaymentMethod = 'paypal' | 'rechnung' | 'karte' | 'nachnahme';

export interface OrderReceipt {
  orderNumber: string;
  createdAt: string;
  customerName: string;
  email: string;
  street: string;
  postalCity: string;
  paymentMethod: PaymentMethod;
  paypalTransactionId?: string;
  items: CartItem[];
  subtotalEur: number;
  shippingEur: number;
  totalEur: number;
}
