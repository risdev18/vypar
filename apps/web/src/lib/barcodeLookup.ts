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

/** Built-in fast Indian FMCG + Home Care MRP fallback (works even offline before DB sync!) */
const BUILTIN_INDIAN_FMCG: Record<string, Omit<GlobalBarcodeMatch, 'barcode' | 'source'>> = {
  '8901719134852': { name: 'Parle-G (90g)', brand: 'Parle', hsnCode: '1905', gstRatePercent: 18, pricePaise: 1000 },
  '8901719101014': { name: 'Parle-G Gold Biscuits (100g)', brand: 'Parle', hsnCode: '1905', gstRatePercent: 18, pricePaise: 1000 },
  '8901058851290': { name: 'Maggi 2-Min Noodles (70g)', brand: 'Nestle', hsnCode: '1902', gstRatePercent: 18, pricePaise: 1400 },
  '8901725121112': { name: 'Aashirvaad Shudh Atta (5kg)', brand: 'Aashirvaad', hsnCode: '1101', gstRatePercent: 0, pricePaise: 24500 },
  '8906007280115': { name: 'Fortune Mustard Oil (1L)', brand: 'Fortune', hsnCode: '1514', gstRatePercent: 5, pricePaise: 16500 },
  '8901262150112': { name: 'Amul Taaza Milk (500ml)', brand: 'Amul', hsnCode: '0401', gstRatePercent: 0, pricePaise: 2800 },
  '8901262010010': { name: 'Amul Butter (100g)', brand: 'Amul', hsnCode: '0405', gstRatePercent: 12, pricePaise: 6000 },
  '8904043900018': { name: 'Tata Iodized Salt (1kg)', brand: 'Tata', hsnCode: '2501', gstRatePercent: 0, pricePaise: 2800 },
  '8901052000106': { name: 'Tata Tea Gold (250g)', brand: 'Tata Tea', hsnCode: '0902', gstRatePercent: 5, pricePaise: 16000 },
  '5449000000996': { name: 'Coca-Cola (750ml)', brand: 'Coca-Cola', hsnCode: '2202', gstRatePercent: 28, pricePaise: 4000 },
  '8901396311003': { name: 'Dettol Original Soap (125g)', brand: 'Dettol', hsnCode: '3401', gstRatePercent: 18, pricePaise: 4200 },
  '8901030702105': { name: 'Surf Excel Easy Wash (1kg)', brand: 'HUL', hsnCode: '3402', gstRatePercent: 18, pricePaise: 14500 },
  '8901314010018': { name: 'Colgate Strong Teeth (150g)', brand: 'Colgate', hsnCode: '3306', gstRatePercent: 18, pricePaise: 9900 },
  '8904063200105': { name: 'Haldiram Aloo Bhujia (200g)', brand: 'Haldiram', hsnCode: '2106', gstRatePercent: 12, pricePaise: 5500 },
  '8901030764738': { name: 'Vim Dishwash Bar', brand: 'HUL', hsnCode: '3401', gstRatePercent: 18, pricePaise: 1000 },
  '8901030764752': { name: 'Vim Dishwash Liquid Gel', brand: 'HUL', hsnCode: '3402', gstRatePercent: 18, pricePaise: 11500 },
};

async function queryOpenFactsHost(
  host: string,
  code: string,
  defaultGst: number
): Promise<GlobalBarcodeMatch | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(
      `https://${host}/api/v2/product/${encodeURIComponent(code)}?fields=product_name,brands,quantity`,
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
        hsnCode: defaultGst === 18 ? '3402' : '2106',
        gstRatePercent: defaultGst,
        source: 'open_food_facts',
      };
    }
  } catch {
    // ignore timeout / network error
  }
  return null;
}

async function queryUpcItemDb(code: string): Promise<GlobalBarcodeMatch | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(
      `https://api.upcitemdb.com/prod/trial/lookup?upc=${encodeURIComponent(code)}`,
      { signal: controller.signal }
    );
    clearTimeout(timer);
    if (!res.ok) return null;
    const json = await res.json();
    const first = json?.items?.[0];
    if (first?.title) {
      return {
        barcode: code,
        name: String(first.title).trim(),
        brand: String(first.brand ?? ''),
        hsnCode: '2106',
        gstRatePercent: 5,
        source: 'open_food_facts',
      };
    }
  } catch {
    // ignore timeout / rate limit
  }
  return null;
}

/**
 * Multi-Database Barcode Lookup:
 * Layer 2: Shared Supabase `global_barcodes` (crowdsourced across Vyapro shops — includes price!)
 * Layer 2b: Built-in Indian FMCG + Home Care cache
 * Layer 3: Parallel lookup across Open Food Facts + Open Products Facts (Vim/cleaning) + Open Beauty Facts (soaps/personal care) + UPCitemdb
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
          pricePaise: Number(data.price_paise ?? 0) || BUILTIN_INDIAN_FMCG[code]?.pricePaise,
          source: 'global_db',
        };
      }
    } catch {
      // fall through
    }
  }

  // Layer 2b: Built-in Indian FMCG MRP cache
  if (BUILTIN_INDIAN_FMCG[code]) {
    return {
      barcode: code,
      ...BUILTIN_INDIAN_FMCG[code],
      source: 'global_db',
    };
  }

  // Layer 3: Parallel lookup across Food, Home Care (Products), Personal Care (Beauty), and General Retail (UPCitemdb)
  const candidates = await Promise.all([
    queryOpenFactsHost('world.openfoodfacts.org', code, 5),
    queryOpenFactsHost('world.openproductsfacts.org', code, 18),
    queryOpenFactsHost('world.openbeautyfacts.org', code, 18),
    queryUpcItemDb(code),
  ]);

  return candidates.find((c) => c !== null) ?? null;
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
