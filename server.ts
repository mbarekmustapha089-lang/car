import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  PRODUCTS,
  FREE_SHIPPING_THRESHOLD_EUR,
  STANDARD_SHIPPING_EUR,
} from './src/data/products.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const PAYPAL_ENV = process.env.PAYPAL_ENV === 'live' ? 'live' : 'sandbox';
const PAYPAL_API_BASE =
  PAYPAL_ENV === 'live'
    ? 'https://api-m.paypal.com'
    : 'https://api-m.sandbox.paypal.com';

interface CheckoutItemInput {
  productId: string;
  variantId: string;
  finish: string;
  quantity: number;
}

interface CustomerInput {
  customerName: string;
  email: string;
  street: string;
  postalCity: string;
}

interface ResolvedOrderItem {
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

// Server-side pending order map to verify captured PayPal amounts
const pendingOrders = new Map<
  string,
  {
    items: ResolvedOrderItem[];
    subtotalEur: number;
    shippingEur: number;
    totalEur: number;
    customer: CustomerInput | null;
    createdAt: number;
  }
>();

function isPayPalConfigured(): boolean {
  const clientId = process.env.PAYPAL_CLIENT_ID?.trim();
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET?.trim();
  return Boolean(clientId && clientSecret);
}

function validateCustomer(raw: unknown): CustomerInput | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const customerName = typeof obj.customerName === 'string' ? obj.customerName.trim() : '';
  const email = typeof obj.email === 'string' ? obj.email.trim() : '';
  const street = typeof obj.street === 'string' ? obj.street.trim() : '';
  const postalCity = typeof obj.postalCity === 'string' ? obj.postalCity.trim() : '';

  if (
    customerName.length < 2 ||
    customerName.length > 120 ||
    email.length < 5 ||
    email.length > 150 ||
    !email.includes('@') ||
    street.length < 3 ||
    street.length > 160 ||
    postalCity.length < 3 ||
    postalCity.length > 120
  ) {
    return null;
  }

  return { customerName, email, street, postalCity };
}

function calculateServerOrder(rawItems: unknown): {
  items: ResolvedOrderItem[];
  subtotalEur: number;
  shippingEur: number;
  totalEur: number;
} | null {
  if (!Array.isArray(rawItems) || rawItems.length === 0 || rawItems.length > 30) {
    return null;
  }

  const resolved: ResolvedOrderItem[] = [];

  for (const entry of rawItems) {
    if (!entry || typeof entry !== 'object') return null;
    const item = entry as Partial<CheckoutItemInput>;
    if (
      typeof item.productId !== 'string' ||
      typeof item.variantId !== 'string' ||
      typeof item.finish !== 'string' ||
      typeof item.quantity !== 'number' ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 20
    ) {
      return null;
    }

    const product = PRODUCTS.find((p) => p.id === item.productId);
    if (!product) return null;

    const variant = product.variants.find((v) => v.id === item.variantId);
    if (!variant || !variant.inStock) return null;

    const cleanFinish = item.finish.trim().slice(0, 80) || product.finishes[0] || 'Standard';

    resolved.push({
      cartKey: `${product.id}__${variant.id}__${cleanFinish}`,
      productId: product.id,
      productName: product.name,
      productCode: product.code,
      variantId: variant.id,
      variantLabel: variant.label,
      finish: cleanFinish,
      priceEur: variant.priceEur,
      quantity: item.quantity,
      image: product.image,
    });
  }

  const subtotalEur = Number(
    resolved.reduce((sum, item) => sum + item.priceEur * item.quantity, 0).toFixed(2)
  );
  const shippingEur = subtotalEur >= FREE_SHIPPING_THRESHOLD_EUR ? 0 : STANDARD_SHIPPING_EUR;
  const totalEur = Number((subtotalEur + shippingEur).toFixed(2));

  return { items: resolved, subtotalEur, shippingEur, totalEur };
}

async function getPayPalAccessToken(): Promise<string> {
  const clientId = process.env.PAYPAL_CLIENT_ID?.trim() || '';
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET?.trim() || '';
  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

  const response = await fetch(`${PAYPAL_API_BASE}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${credentials}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });

  if (!response.ok) {
    throw new Error('PayPal-Authentifizierung fehlgeschlagen');
  }

  const data = (await response.json()) as { access_token?: string };
  if (!data.access_token) {
    throw new Error('Kein PayPal-Access-Token erhalten');
  }
  return data.access_token;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/paypal/config', (_req, res) => {
    const configured = isPayPalConfigured();
    if (!configured) {
      res.json({ configured: false, environment: PAYPAL_ENV });
      return;
    }
    res.json({
      configured: true,
      clientId: process.env.PAYPAL_CLIENT_ID?.trim(),
      environment: PAYPAL_ENV,
      currency: 'EUR',
    });
  });

  app.post('/api/paypal/create-order', async (req, res) => {
    try {
      if (!isPayPalConfigured()) {
        res.status(503).json({
          error: 'PayPal-Zugangsdaten sind noch nicht auf dem Server hinterlegt.',
        });
        return;
      }

      const customer = req.body?.customer ? validateCustomer(req.body.customer) : null;
      if (req.body?.customer && !customer) {
        res.status(400).json({ error: 'Ungültige Lieferdaten.' });
        return;
      }

      const calculated = calculateServerOrder(req.body?.items);
      if (!calculated) {
        res.status(400).json({ error: 'Ungültige Artikel im Warenkorb.' });
        return;
      }

      const accessToken = await getPayPalAccessToken();

      const paypalPayload = {
        intent: 'CAPTURE',
        application_context: {
          brand_name: 'VELORIS Manufaktur',
          locale: 'de-DE',
          shipping_preference: customer ? 'NO_SHIPPING' : 'GET_FROM_FILE',
          user_action: 'PAY_NOW',
        },
        purchase_units: [
          {
            description: 'VELORIS Manufaktur — Automobildüfte',
            amount: {
              currency_code: 'EUR',
              value: calculated.totalEur.toFixed(2),
              breakdown: {
                item_total: {
                  currency_code: 'EUR',
                  value: calculated.subtotalEur.toFixed(2),
                },
                shipping: {
                  currency_code: 'EUR',
                  value: calculated.shippingEur.toFixed(2),
                },
              },
            },
            items: calculated.items.map((item) => ({
              name: `${item.productCode} ${item.productName}`.slice(0, 120),
              description: `${item.variantLabel} · ${item.finish}`.slice(0, 120),
              unit_amount: {
                currency_code: 'EUR',
                value: item.priceEur.toFixed(2),
              },
              quantity: String(item.quantity),
              category: 'PHYSICAL_GOODS',
            })),
          },
        ],
      };

      const ppResponse = await fetch(`${PAYPAL_API_BASE}/v2/checkout/orders`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(paypalPayload),
      });

      const ppData = (await ppResponse.json()) as { id?: string; message?: string };
      if (!ppResponse.ok || !ppData.id) {
        res.status(502).json({ error: 'PayPal-Bestellung konnte nicht erstellt werden.' });
        return;
      }

      // Prune stale pending orders older than 1 hour
      const cutoff = Date.now() - 60 * 60 * 1000;
      for (const [key, val] of pendingOrders.entries()) {
        if (val.createdAt < cutoff) pendingOrders.delete(key);
      }

      pendingOrders.set(ppData.id, {
        ...calculated,
        customer,
        createdAt: Date.now(),
      });

      res.json({ id: ppData.id });
    } catch (error) {
      console.error('PayPal create-order error:', error);
      res.status(500).json({ error: 'Interner Fehler bei der PayPal-Initialisierung.' });
    }
  });

  app.post('/api/paypal/capture-order', async (req, res) => {
    try {
      if (!isPayPalConfigured()) {
        res.status(503).json({
          error: 'PayPal-Zugangsdaten sind noch nicht auf dem Server hinterlegt.',
        });
        return;
      }

      const paypalOrderId =
        typeof req.body?.orderID === 'string' ? req.body.orderID.trim() : '';

      if (!/^[A-Z0-9]{10,32}$/.test(paypalOrderId)) {
        res.status(400).json({ error: 'Ungültige PayPal-Transaktions-ID.' });
        return;
      }

      const pending = pendingOrders.get(paypalOrderId);
      if (!pending) {
        res.status(404).json({ error: 'Bestellung nicht gefunden oder abgelaufen.' });
        return;
      }

      const accessToken = await getPayPalAccessToken();
      const captureResp = await fetch(
        `${PAYPAL_API_BASE}/v2/checkout/orders/${paypalOrderId}/capture`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const captureData = (await captureResp.json()) as {
        status?: string;
        id?: string;
        payer?: {
          email_address?: string;
          name?: { given_name?: string; surname?: string };
        };
        purchase_units?: Array<{
          shipping?: {
            name?: { full_name?: string };
            address?: {
              address_line_1?: string;
              postal_code?: string;
              admin_area_2?: string;
            };
          };
          payments?: {
            captures?: Array<{
              id?: string;
              status?: string;
              amount?: { currency_code?: string; value?: string };
            }>;
          };
        }>;
      };

      const unit = captureData.purchase_units?.[0];
      const capture = unit?.payments?.captures?.[0];
      const capturedValue = Number(capture?.amount?.value ?? 0);

      if (
        !captureResp.ok ||
        captureData.status !== 'COMPLETED' ||
        capture?.status !== 'COMPLETED' ||
        capture?.amount?.currency_code !== 'EUR' ||
        Math.abs(capturedValue - pending.totalEur) > 0.01
      ) {
        res.status(402).json({ error: 'PayPal-Zahlung wurde nicht abgeschlossen.' });
        return;
      }

      pendingOrders.delete(paypalOrderId);

      const ppName =
        unit?.shipping?.name?.full_name ||
        [captureData.payer?.name?.given_name, captureData.payer?.name?.surname]
          .filter(Boolean)
          .join(' ') ||
        'PayPal-Kunde';
      const ppEmail = captureData.payer?.email_address || 'PayPal-Konto';
      const ppStreet = unit?.shipping?.address?.address_line_1 || 'Gemäß PayPal-Konto';
      const ppPostalCity =
        [unit?.shipping?.address?.postal_code, unit?.shipping?.address?.admin_area_2]
          .filter(Boolean)
          .join(' ') || 'Deutschland';

      const finalCustomer = pending.customer ?? {
        customerName: ppName,
        email: ppEmail,
        street: ppStreet,
        postalCity: ppPostalCity,
      };

      const orderNumber = `VL-${Math.floor(1000 + Math.random() * 9000)}`;
      res.json({
        orderNumber,
        createdAt: new Date().toLocaleDateString('de-DE', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
        }),
        customerName: finalCustomer.customerName,
        email: finalCustomer.email,
        street: finalCustomer.street,
        postalCity: finalCustomer.postalCity,
        paymentMethod: 'paypal',
        paypalTransactionId: capture.id || paypalOrderId,
        items: pending.items,
        subtotalEur: pending.subtotalEur,
        shippingEur: pending.shippingEur,
        totalEur: pending.totalEur,
      });
    } catch (error) {
      console.error('PayPal capture-order error:', error);
      res.status(500).json({ error: 'Fehler beim Abschließen der PayPal-Zahlung.' });
    }
  });

  // Server-verified Sandbox Preview Checkout when PayPal secrets are not yet configured
  app.post('/api/paypal/demo-checkout', (req, res) => {
    if (isPayPalConfigured()) {
      res.status(403).json({
        error: 'Live-PayPal-Modus aktiv. Bitte verwenden Sie den regulären PayPal-Button.',
      });
      return;
    }

    const customer = req.body?.customer ? validateCustomer(req.body.customer) : null;
    if (req.body?.customer && !customer) {
      res.status(400).json({ error: 'Ungültige Lieferdaten.' });
      return;
    }

    const calculated = calculateServerOrder(req.body?.items);
    if (!calculated) {
      res.status(400).json({ error: 'Ungültige Artikel im Warenkorb.' });
      return;
    }

    const resolvedCustomer = customer ?? {
      customerName: 'PayPal Express-Kunde (Sandbox)',
      email: 'sandbox-buyer@paypal.example',
      street: 'Lieferadresse aus PayPal-Konto',
      postalCity: '70173 Stuttgart',
    };

    const orderNumber = `VL-${Math.floor(1000 + Math.random() * 9000)}`;
    const demoTxId = `SANDBOX-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;

    res.json({
      orderNumber,
      createdAt: new Date().toLocaleDateString('de-DE', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }),
      customerName: resolvedCustomer.customerName,
      email: resolvedCustomer.email,
      street: resolvedCustomer.street,
      postalCity: resolvedCustomer.postalCity,
      paymentMethod: 'paypal',
      paypalTransactionId: demoTxId,
      items: calculated.items,
      subtotalEur: calculated.subtotalEur,
      shippingEur: calculated.shippingEur,
      totalEur: calculated.totalEur,
    });
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VELORIS server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
