// Supabase Edge Function: finalize-invoice
// Deploy with: supabase functions deploy finalize-invoice
// Computes authoritative prices, GST, discounts & totals strictly on the SERVER.
// Never trusts client prices, discounts, totals, or role flags.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

interface CartRequestItem {
  productId: string;
  qtyBaseUnit: number;
}

interface FinalizeInvoicePayload {
  items: CartRequestItem[];
  customerId?: string | null;
  paymentMode: 'cash' | 'upi' | 'card' | 'udhaar';
  couponCode?: string | null;
}

function roundHalfUp(n: number): number {
  return n >= 0 ? Math.floor(n + 0.5) : Math.ceil(n - 0.5);
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
  }

  const authHeader = req.headers.get('Authorization');
  if (!authHeader) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;

  // 1. Verify caller identity using their JWT
  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: userData, error: userErr } = await userClient.auth.getUser();
  if (userErr || !userData?.user) {
    return new Response(JSON.stringify({ error: 'Invalid session' }), { status: 401 });
  }

  // 2. Load server-side profile & shop status using service_role
  const adminClient = createClient(supabaseUrl, serviceKey);
  const { data: profile } = await adminClient
    .from('profiles')
    .select('shop_id, role, active')
    .eq('user_id', userData.user.id)
    .single();

  if (!profile || !profile.active) {
    return new Response(JSON.stringify({ error: 'No active shop profile' }), { status: 403 });
  }

  const { data: shop } = await adminClient
    .from('shops')
    .select('id, approved, gst_scheme')
    .eq('id', profile.shop_id)
    .single();

  if (!shop || !shop.approved) {
    return new Response(JSON.stringify({ error: 'Shop is suspended or awaiting approval' }), { status: 403 });
  }

  // 3. Validate request body
  const body = (await req.json()) as FinalizeInvoicePayload;
  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 200) {
    return new Response(JSON.stringify({ error: 'Invalid items list' }), { status: 400 });
  }

  const productIds = body.items.map((i) => i.productId);
  const { data: dbProducts, error: prodErr } = await adminClient
    .from('products')
    .select('*')
    .eq('shop_id', shop.id)
    .in('id', productIds);

  if (prodErr || !dbProducts || dbProducts.length === 0) {
    return new Response(JSON.stringify({ error: 'Products not found in shop' }), { status: 400 });
  }

  // 4. Reject negative / zero / absurd quantities & recompute strictly from DB prices
  let subtotalPaise = 0;
  const computedLines = [];
  for (const reqItem of body.items) {
    const qty = Math.floor(Number(reqItem.qtyBaseUnit));
    if (!Number.isFinite(qty) || qty <= 0 || qty > 100000) {
      return new Response(JSON.stringify({ error: 'Invalid quantity detected' }), { status: 400 });
    }
    const dbProd = dbProducts.find((p) => p.id === reqItem.productId);
    if (!dbProd) {
      return new Response(JSON.stringify({ error: 'Unauthorized product reference' }), { status: 403 });
    }
    const divisor = dbProd.base_unit === 'pcs' ? 1 : 1000;
    const grossPaise = roundHalfUp((Number(dbProd.sale_price_paise) * qty) / divisor);
    subtotalPaise += grossPaise;
    computedLines.push({
      productId: dbProd.id,
      name: dbProd.name,
      qtyBaseUnit: qty,
      unitPricePaise: Number(dbProd.sale_price_paise),
      gstRatePercent: shop.gst_scheme === 'regular' ? Number(dbProd.gst_rate_percent) : 0,
      lineTotalPaise: grossPaise,
    });
  }

  // 5. Server-side coupon validation (never trust client discount!)
  let discountPaise = 0;
  if (body.couponCode) {
    const code = body.couponCode.trim().toUpperCase();
    const { data: coupon } = await adminClient
      .from('shop_coupons')
      .select('*')
      .eq('shop_id', shop.id)
      .eq('code', code)
      .eq('active', true)
      .single();

    if (!coupon) {
      return new Response(JSON.stringify({ error: 'Coupon invalid or inactive' }), { status: 400 });
    }
    discountPaise = coupon.percent_off > 0
      ? roundHalfUp((subtotalPaise * Number(coupon.percent_off)) / 100)
      : Math.min(Number(coupon.flat_paise), subtotalPaise);

    // Prevent cashiers from giving > 50% discount without owner role
    if (profile.role === 'cashier' && discountPaise > subtotalPaise * 0.5) {
      return new Response(JSON.stringify({ error: 'Discount exceeds cashier limit' }), { status: 403 });
    }

    await adminClient
      .from('shop_coupons')
      .update({ used_count: Number(coupon.used_count) + 1 })
      .eq('id', coupon.id);
  }

  const grandTotalPaise = Math.max(0, subtotalPaise - discountPaise);
  const invoiceId = `inv-${crypto.randomUUID()}`;
  const seq = Date.now() % 1000000;

  const { error: invErr } = await adminClient.from('invoices').insert({
    id: invoiceId,
    shop_id: shop.id,
    invoice_no: String(seq),
    seq,
    customer_id: body.customerId ?? null,
    customer_name: 'Verified Customer',
    cashier_name: userData.user.email ?? 'Staff',
    gst_scheme: shop.gst_scheme,
    items: computedLines,
    subtotal_paise: subtotalPaise,
    discount_paise: discountPaise,
    grand_total_paise: grandTotalPaise,
    received_paise: body.paymentMode === 'udhaar' ? 0 : grandTotalPaise,
    balance_paise: body.paymentMode === 'udhaar' ? grandTotalPaise : 0,
    payments: [{ mode: body.paymentMode, amountPaise: grandTotalPaise }],
  });

  if (invErr) {
    return new Response(JSON.stringify({ error: 'Failed to finalize invoice' }), { status: 500 });
  }

  await adminClient.from('audit_logs').insert({
    id: `aud-${crypto.randomUUID()}`,
    shop_id: shop.id,
    actor: userData.user.email ?? 'Staff',
    action: 'BILL_CREATED',
    summary: `Server finalized invoice ${invoiceId} for ${grandTotalPaise} paise`,
    severity: discountPaise > 0 ? 'warn' : 'info',
  });

  return new Response(
    JSON.stringify({ id: invoiceId, subtotalPaise, discountPaise, grandTotalPaise }),
    { status: 200, headers: { 'Content-Type': 'application/json' } }
  );
});
