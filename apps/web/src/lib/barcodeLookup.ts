import { supabase } from './supabase';

export interface GlobalBarcodeMatch {
  barcode: string;
  name: string;
  brand: string;
  hsnCode: string;
  gstRatePercent: number;
  pricePaise?: number;
  source: 'global_db' | 'open_food_facts';
}

/**
 * 3-Layer Barcode Lookup (Layer 1 is local shop products checked synchronously in POS):
 * Layer 2: Shared Supabase `global_barcodes` table (crowdsourced across Vyapro shops)
 * Layer 3: Open Food Facts API v2 (free global packaged food/grocery database)
 */
export async function lookupBarcodeOnline(barcode: string): Promise<GlobalBarcodeMatch | null> {
  const code = barcode.trim();
  if (!code) return null;

  // Layer 2: Supabase global_barcodes
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('global_barcodes')
        .select('barcode, name, brand, hsn_code, gst_rate_percent, price_paise')
        .eq('barcode', code)
        .maybeSingle();

      if (!error && data) {
        return {
          barcode: data.barcode,
          name: data.name,
          brand: data.brand ?? '',
          hsnCode: data.hsn_code ?? '2106',
          gstRatePercent: Number(data.gst_rate_percent ?? 5),
          pricePaise: Number(data.price_paise ?? 0) || undefined,
          source: 'global_db',
        };
      }
    } catch {
      // fall through to Layer 3
    }
  }

  // Layer 3: Open Food Facts API v2
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(
      `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}?fields=product_name,brands,quantity`,
      { signal: controller.signal }
    );
    clearTimeout(timer);
    if (!res.ok) return null;
    const json = await res.json();
    if (json?.status === 1 && json?.product?.product_name) {
      const qty = json.product.quantity ? ` (${json.product.quantity})` : '';
      return {
        barcode: code,
        name: `${json.product.product_name}${qty}`.trim(),
        brand: json.product.brands ?? '',
        hsnCode: '2106',
        gstRatePercent: 5,
        source: 'open_food_facts',
      };
    }
  } catch {
    // offline or timeout — fail gracefully
  }

  return null;
}

/** Teach the shared global_barcodes library when a shopkeeper adds a new barcode */
export async function teachGlobalBarcode(entry: {
  barcode: string;
  name: string;
  brand?: string;
  hsnCode?: string;
  gstRatePercent?: number;
  pricePaise?: number;
}): Promise<void> {
  if (!supabase) return;
  try {
    await supabase.from('global_barcodes').insert({
      barcode: entry.barcode.trim(),
      name: entry.name.trim(),
      brand: (entry.brand ?? '').trim(),
      hsn_code: entry.hsnCode ?? '2106',
      gst_rate_percent: entry.gstRatePercent ?? 5,
      price_paise: entry.pricePaise ?? 0,
    });
  } catch {
    // ignore duplicate key conflicts
  }
}
