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
  '8901595972111': { name: "Ching's Schezwan Fried Rice Masala (20g)", brand: "Ching's Secret", hsnCode: '2103', gstRatePercent: 12, pricePaise: 1000 },
  '8901595972548': { name: "Ching's Chowmein Hakka Noodles Masala (20g)", brand: "Ching's Secret", hsnCode: '2103', gstRatePercent: 12, pricePaise: 1000 },
  '8901595862962': { name: "Ching's Schezwan Chutney (250g)", brand: "Ching's Secret", hsnCode: '2103', gstRatePercent: 12, pricePaise: 9000 },
  '8901595862726': { name: "Ching's Dark Soy Sauce (210g)", brand: "Ching's Secret", hsnCode: '2103', gstRatePercent: 12, pricePaise: 6000 },
  '8901595862733': { name: "Ching's Green Chilli Sauce (190g)", brand: "Ching's Secret", hsnCode: '2103', gstRatePercent: 12, pricePaise: 6000 },
  '8901595862740': { name: "Ching's Red Chilli Sauce (200g)", brand: "Ching's Secret", hsnCode: '2103', gstRatePercent: 12, pricePaise: 6000 },
  '8901595852321': { name: "Ching's Chilli Vinegar (170ml)", brand: "Ching's Secret", hsnCode: '2209', gstRatePercent: 18, pricePaise: 5500 },
  '8901595851218': { name: "Ching's Veg Hakka Noodles (140g)", brand: "Ching's Secret", hsnCode: '1902', gstRatePercent: 18, pricePaise: 3000 },
  '8901595963348': { name: "Ching's Manchurian Instant Noodles (240g)", brand: "Ching's Secret", hsnCode: '1902', gstRatePercent: 18, pricePaise: 6000 },
  '8901595963355': { name: "Ching's Schezwan Instant Noodles (240g)", brand: "Ching's Secret", hsnCode: '1902', gstRatePercent: 18, pricePaise: 6000 },
  '8909106020719': { name: 'Vim Ultrapro Dishwash', brand: 'Vim', hsnCode: '3402', gstRatePercent: 18, pricePaise: 11500 },
  '8909106020504': { name: 'Vim Ultrapro Floor Cleaner', brand: 'Vim', hsnCode: '3402', gstRatePercent: 18, pricePaise: 12000 },
  '8909106057449': { name: 'Surf Excel Quick Wash', brand: 'Surf Excel', hsnCode: '3402', gstRatePercent: 18, pricePaise: 13500 },
  '8909106040670': { name: 'Surf Excel Detergent Bar', brand: 'Surf Excel', hsnCode: '3401', gstRatePercent: 18, pricePaise: 1000 },
  '8909106051102': { name: 'Surf Excel Matic Front Load Liquid', brand: 'Surf Excel', hsnCode: '3402', gstRatePercent: 18, pricePaise: 22000 },
  '8909106051096': { name: 'Surf Excel Matic Top Load Liquid', brand: 'Surf Excel', hsnCode: '3402', gstRatePercent: 18, pricePaise: 20000 },
  '8901030710803': { name: 'Surf Excel Matic Top Load Powder', brand: 'Surf Excel', hsnCode: '3402', gstRatePercent: 18, pricePaise: 24000 },
  '8909106006478': { name: 'Surf Excel Quick Wash Powder', brand: 'Surf Excel', hsnCode: '3402', gstRatePercent: 18, pricePaise: 13500 },
  '8901030695452': { name: 'Surf Excel Matic Liquid', brand: 'Surf Excel', hsnCode: '3402', gstRatePercent: 18, pricePaise: 20000 },
  '8901396389712': { name: 'Dettol Lime Soap (75g)', brand: 'Dettol', hsnCode: '3401', gstRatePercent: 18, pricePaise: 3800 },
  '8901396324584': { name: 'Dettol Liquid Handwash', brand: 'Dettol', hsnCode: '3401', gstRatePercent: 18, pricePaise: 9900 },
  '8901396602361': { name: 'Dettol Hand Sanitizer', brand: 'Dettol', hsnCode: '3808', gstRatePercent: 18, pricePaise: 5000 },
  '8901396389101': { name: 'Dettol Handwash Refill', brand: 'Dettol', hsnCode: '3401', gstRatePercent: 18, pricePaise: 9900 },
  '8901148251120': { name: 'Zedex Cough Syrup', brand: 'Zedex', hsnCode: '3004', gstRatePercent: 12, pricePaise: 14500 },
  '8901103165295': { name: 'Fem Soft & Safe Handwash', brand: 'Fem', hsnCode: '3401', gstRatePercent: 18, pricePaise: 9900 },
  '8901719128462': { name: 'Parle-G Glucose Biscuits (100g)', brand: 'Parle', hsnCode: '1905', gstRatePercent: 18, pricePaise: 1000 },
  '8901719101038': { name: 'Parle-G Glucose Biscuits (56g)', brand: 'Parle', hsnCode: '1905', gstRatePercent: 18, pricePaise: 500 },
  '8901058005578': { name: 'Maggi 2-Minute Masala Noodles', brand: 'Maggi', hsnCode: '1902', gstRatePercent: 18, pricePaise: 1400 },
  '8901088013026': { name: 'Amul Butter (100g)', brand: 'Amul', hsnCode: '0405', gstRatePercent: 12, pricePaise: 6000 },
  '8902579004545': { name: 'Frooti Mango Drink', brand: 'Parle Agro', hsnCode: '2202', gstRatePercent: 12, pricePaise: 1000 },
  '8901691010717': { name: 'Eveready AAA Batteries', brand: 'Eveready', hsnCode: '8506', gstRatePercent: 18, pricePaise: 6000 },
  '8901684621760': { name: 'Hari Darshan Herbal Dhoop Sticks', brand: 'Hari Darshan', hsnCode: '3307', gstRatePercent: 5, pricePaise: 2500 },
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
    const p = json?.product;
    if (json?.status === 1 && p) {
      const rawName = String(
        p.product_name || p.product_name_en || p.product_name_hi || p.generic_name || ''
      ).trim();
      const isOnlyDigits = /^[\d\s\-_./]+$/.test(rawName);
      if (rawName.length >= 2 && !isOnlyDigits) {
        const qty = p.quantity ? ` (${p.quantity})` : '';
        return {
          barcode: code,
          name: `${rawName}${qty}`.trim(),
          brand: p.brands ?? '',
          hsnCode: defaultGst === 18 ? '3402' : '2106',
          gstRatePercent: defaultGst,
          source: 'open_food_facts',
        };
      }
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
type BulkCatalogEntry = [string, string, string, number, number];
let bulkCatalogPromise: Promise<Record<string, BulkCatalogEntry> | null> | null = null;

function loadBulkIndianCatalog(): Promise<Record<string, BulkCatalogEntry> | null> {
  if (!bulkCatalogPromise) {
    bulkCatalogPromise = fetch('/indian_barcodes.json')
      .then((res) => (res.ok ? (res.json() as Promise<Record<string, BulkCatalogEntry>>) : null))
      .catch(() => null);
  }
  return bulkCatalogPromise;
}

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

  // Layer 2c: 6,620+ Indian retail barcode catalog (/indian_barcodes.json)
  const bulk = await loadBulkIndianCatalog();
  const bulkHit = bulk?.[code];
  if (bulkHit) {
    const [name, brand, hsnCode, gstRatePercent, pricePaise] = bulkHit;
    return {
      barcode: code,
      name,
      brand,
      hsnCode,
      gstRatePercent,
      pricePaise: pricePaise > 0 ? pricePaise : undefined,
      source: 'global_db',
    };
  }

  // Layer 3: Parallel lookup across Food, Home Care (Products), Personal Care (Beauty), Pet Food, and General Retail (UPCitemdb)
  const candidates = await Promise.all([
    queryOpenFactsHost('world.openfoodfacts.org', code, 5),
    queryOpenFactsHost('world.openproductsfacts.org', code, 18),
    queryOpenFactsHost('world.openbeautyfacts.org', code, 18),
    queryOpenFactsHost('world.openpetfoodfacts.org', code, 18),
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
