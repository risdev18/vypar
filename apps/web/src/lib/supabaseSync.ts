import { supabase } from './supabase';
import {
  AuditLogEntry,
  Customer,
  IndustryType,
  InvoiceRecord,
  KhataEntry,
  Product,
  PurchaseRecord,
  RegisteredShop,
  ShopCoupon,
  Supplier,
  SupplierLedgerEntry,
} from '../types';

/* ----------------------------------------------------------
   1. SHOPS (App Owner Admin + Shop Registration)
---------------------------------------------------------- */
interface ShopRow {
  id: string;
  shop_name: string;
  owner_name: string;
  phone: string;
  email: string | null;
  address: string | null;
  industry: string;
  monthly_fee_rupees: number;
  approved: boolean;
  subscription_status?: string;
  community_enabled?: boolean;
  community_suspended?: boolean;
  payment_note: string | null;
  created_at: string;
}

export async function fetchRegisteredShops(): Promise<RegisteredShop[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('shops')
    .select('*')
    .order('created_at', { ascending: false });
  if (error || !data) return null;
  return (data as ShopRow[]).map((r) => ({
    id: r.id,
    shopName: r.shop_name,
    ownerName: r.owner_name,
    phone: r.phone,
    email: r.email ?? '',
    address: r.address ?? '',
    industry: (r.industry as IndustryType) || 'kirana',
    monthlyFeeRupees: r.monthly_fee_rupees ?? 400,
    approved: Boolean(r.approved),
    subscriptionStatus: (r.subscription_status as RegisteredShop['subscriptionStatus']) || 'free',
    communityEnabled: Boolean(r.community_enabled),
    communitySuspended: Boolean(r.community_suspended),
    paymentNote: r.payment_note ?? 'Pending offline payment',
    createdAt: r.created_at,
  }));
}

export async function insertRegisteredShop(shop: RegisteredShop): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.from('shops').upsert({
    id: shop.id,
    shop_name: shop.shopName,
    owner_name: shop.ownerName,
    phone: shop.phone,
    email: shop.email,
    address: shop.address,
    industry: shop.industry,
    monthly_fee_rupees: shop.monthlyFeeRupees,
    approved: shop.approved,
    payment_note: shop.paymentNote,
  });
  return !error;
}

export async function updateShopApproval(
  shopId: string,
  approved: boolean,
  paymentNote: string
): Promise<boolean> {
  if (!supabase) return false;
  // Prefer server-side Edge Function (activates both shops.approved & profiles.active!)
  const { data: fnData, error: fnErr } = await supabase.functions.invoke('admin-grant-access', {
    body: { shopId, approved, paymentNote },
  });
  if (!fnErr && fnData?.ok) return true;

  // Fallback for open MVP DB before Edge Function is deployed
  const { error } = await supabase
    .from('shops')
    .update({ approved, payment_note: paymentNote })
    .eq('id', shopId);
  return !error;
}

/** Automatically register new shop + Auth user + inactive profile via Edge Function */
export async function registerShopAutomatic(payload: {
  shopName: string;
  ownerName: string;
  phone: string;
  email: string;
  password: string;
  address: string;
  industry: IndustryType;
}): Promise<{ ok: boolean; shopId?: string; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase not configured' };
  const { data, error } = await supabase.functions.invoke('register-shop', {
    body: payload,
  });
  if (error) {
    // Extract exact server error body when Edge Function returns non-2xx
    const ctx = (error as unknown as { context?: Response }).context;
    if (ctx && typeof ctx.json === 'function') {
      try {
        const body = await ctx.json();
        if (body?.error) return { ok: false, error: String(body.error) };
      } catch {
        // ignore parse error
      }
    }
    return { ok: false, error: error.message };
  }
  if (data?.error) {
    return { ok: false, error: String(data.error) };
  }
  return { ok: Boolean(data?.ok), shopId: data?.shopId };
}

/* ----------------------------------------------------------
   2. HYDRATE ALL SHOP DATA (products, customers, invoices,
      khata_entries, shop_coupons, audit_logs)
---------------------------------------------------------- */
export async function fetchAllShopData(shopId: string): Promise<{
  products: Product[];
  customers: Customer[];
  invoices: InvoiceRecord[];
  khataEntries: KhataEntry[];
  coupons: ShopCoupon[];
  auditLogs: AuditLogEntry[];
} | null> {
  if (!supabase || !shopId) return null;

  const [pRes, cRes, iRes, kRes, cpRes, aRes] = await Promise.all([
    supabase.from('products').select('*').eq('shop_id', shopId),
    supabase.from('customers').select('*').eq('shop_id', shopId),
    supabase.from('invoices').select('*').eq('shop_id', shopId).order('created_at', { ascending: false }),
    supabase.from('khata_entries').select('*').eq('shop_id', shopId).order('created_at', { ascending: false }),
    supabase.from('shop_coupons').select('*').eq('shop_id', shopId).order('created_at', { ascending: false }),
    supabase.from('audit_logs').select('*').eq('shop_id', shopId).order('created_at', { ascending: false }).limit(100),
  ]);

  if (pRes.error || cRes.error || iRes.error) return null;

  return {
    products: (pRes.data ?? []).map((r) => ({
      id: r.id,
      name: r.name,
      nameLocal: r.name_local ?? '',
      categoryId: r.category_id ?? 'staples',
      brand: '',
      barcode: r.barcode ?? '',
      hsnCode: r.hsn_code ?? '',
      gstRatePercent: Number(r.gst_rate_percent ?? 0),
      mrpPaise: Number(r.mrp_paise ?? 0),
      salePricePaise: Number(r.sale_price_paise ?? 0),
      costPricePaise: Number(r.cost_price_paise ?? 0),
      isLoose: Boolean(r.is_loose),
      baseUnit: r.base_unit ?? 'pcs',
      saleUnit: r.sale_unit ?? 'pcs',
      stockBaseUnit: Number(r.stock_base_unit ?? 0),
      reorderLevelBaseUnit: Number(r.reorder_level_base_unit ?? 5),
      variants: [],
      emoji: r.emoji ?? '📦',
      bgColor: r.bg_color ?? '#F4F4F6',
      batchNo: r.batch_no ?? undefined,
      expiryDate: r.expiry_date ?? undefined,
    })),
    customers: (cRes.data ?? []).map((r) => ({
      id: r.id,
      name: r.name,
      phone: r.phone,
      address: r.address ?? '',
      creditLimitPaise: Number(r.credit_limit_paise ?? 300000),
      khataBalancePaise: Number(r.khata_balance_paise ?? 0),
      purchasesCount: Number(r.purchases_count ?? 0),
      loyaltyPoints: Number(r.loyalty_points ?? 0),
      reliability: r.reliability ?? 'new',
      dueDateLabel: r.due_date_label ?? 'Not set',
    })),
    invoices: (iRes.data ?? []).map((r) => ({
      id: r.id,
      invoiceNo: r.invoice_no,
      seq: Number(r.seq ?? 1),
      createdAt: r.created_at,
      customerId: r.customer_id ?? null,
      customerName: r.customer_name,
      customerPhone: r.customer_phone ?? '',
      cashierName: r.cashier_name ?? 'Cashier Desk',
      gstScheme: r.gst_scheme ?? 'regular',
      items: r.items ?? [],
      subtotalPaise: Number(r.subtotal_paise ?? 0),
      discountPaise: Number(r.discount_paise ?? 0),
      taxablePaise: Number(r.taxable_paise ?? 0),
      cgstPaise: Number(r.cgst_paise ?? 0),
      sgstPaise: Number(r.sgst_paise ?? 0),
      roundOffPaise: Number(r.round_off_paise ?? 0),
      grandTotalPaise: Number(r.grand_total_paise ?? 0),
      receivedPaise: Number(r.received_paise ?? 0),
      balancePaise: Number(r.balance_paise ?? 0),
      payments: r.payments ?? [],
      status: 'finalized',
      synced: true,
    })),
    khataEntries: (kRes.data ?? []).map((r) => ({
      id: r.id,
      customerId: r.customer_id,
      type: r.type,
      amountPaise: Number(r.amount_paise ?? 0),
      mode: r.mode ?? 'cash',
      note: r.note ?? '',
      invoiceNo: r.invoice_no ?? undefined,
      createdAt: r.created_at,
    })),
    coupons: (cpRes.data ?? []).map((r) => ({
      id: r.id,
      code: r.code,
      label: r.label ?? '',
      percentOff: Number(r.percent_off ?? 0),
      flatPaise: Number(r.flat_paise ?? 0),
      active: Boolean(r.active),
      usedCount: Number(r.used_count ?? 0),
    })),
    auditLogs: (aRes.data ?? []).map((r) => ({
      id: r.id,
      actor: r.actor,
      action: r.action,
      summary: r.summary,
      severity: r.severity ?? 'info',
      createdAt: r.created_at,
    })),
  };
}

/* ----------------------------------------------------------
   3. WRITE HELPERS (Offline-safe: fire-and-forget)
---------------------------------------------------------- */
export async function syncProduct(shopId: string, p: Product): Promise<void> {
  if (!supabase || !shopId) return;
  await supabase.from('products').upsert({
    id: p.id,
    shop_id: shopId,
    name: p.name,
    name_local: p.nameLocal,
    category_id: p.categoryId,
    barcode: p.barcode,
    hsn_code: p.hsnCode,
    gst_rate_percent: p.gstRatePercent,
    mrp_paise: p.mrpPaise,
    sale_price_paise: p.salePricePaise,
    cost_price_paise: p.costPricePaise,
    is_loose: p.isLoose,
    base_unit: p.baseUnit,
    sale_unit: p.saleUnit,
    stock_base_unit: p.stockBaseUnit,
    reorder_level_base_unit: p.reorderLevelBaseUnit,
    batch_no: p.batchNo ?? null,
    expiry_date: p.expiryDate ?? null,
    emoji: p.emoji,
    bg_color: p.bgColor,
  });
}

export async function syncCustomer(shopId: string, c: Customer): Promise<void> {
  if (!supabase || !shopId) return;
  await supabase.from('customers').upsert({
    id: c.id,
    shop_id: shopId,
    name: c.name,
    phone: c.phone,
    address: c.address ?? '',
    credit_limit_paise: c.creditLimitPaise,
    khata_balance_paise: c.khataBalancePaise,
    purchases_count: c.purchasesCount,
    loyalty_points: c.loyaltyPoints,
    reliability: c.reliability ?? 'new',
    due_date_label: c.dueDateLabel ?? 'Not set',
  });
}

export async function syncInvoice(shopId: string, inv: InvoiceRecord): Promise<void> {
  if (!supabase || !shopId) return;
  await supabase.from('invoices').upsert({
    id: inv.id,
    shop_id: shopId,
    invoice_no: inv.invoiceNo,
    seq: inv.seq,
    customer_id: inv.customerId,
    customer_name: inv.customerName,
    customer_phone: inv.customerPhone,
    cashier_name: inv.cashierName,
    gst_scheme: inv.gstScheme,
    items: inv.items,
    subtotal_paise: inv.subtotalPaise,
    discount_paise: inv.discountPaise,
    taxable_paise: inv.taxablePaise,
    cgst_paise: inv.cgstPaise,
    sgst_paise: inv.sgstPaise,
    round_off_paise: inv.roundOffPaise,
    grand_total_paise: inv.grandTotalPaise,
    received_paise: inv.receivedPaise,
    balance_paise: inv.balancePaise,
    payments: inv.payments,
  });
}

export async function syncKhataEntry(shopId: string, e: KhataEntry): Promise<void> {
  if (!supabase || !shopId) return;
  await supabase.from('khata_entries').upsert({
    id: e.id,
    shop_id: shopId,
    customer_id: e.customerId,
    type: e.type,
    amount_paise: e.amountPaise,
    mode: e.mode,
    note: e.note,
    invoice_no: e.invoiceNo ?? null,
  });
}

export async function syncCoupon(shopId: string, c: ShopCoupon): Promise<void> {
  if (!supabase || !shopId) return;
  await supabase.from('shop_coupons').upsert({
    id: c.id,
    shop_id: shopId,
    code: c.code,
    label: c.label,
    percent_off: c.percentOff,
    flat_paise: c.flatPaise,
    active: c.active,
    used_count: c.usedCount,
  });
}

export async function removeCouponRemote(id: string): Promise<void> {
  if (!supabase) return;
  await supabase.from('shop_coupons').delete().eq('id', id);
}

export async function syncAuditLog(shopId: string, log: AuditLogEntry): Promise<void> {
  if (!supabase || !shopId) return;
  await supabase.from('audit_logs').insert({
    id: log.id,
    shop_id: shopId,
    actor: log.actor,
    action: log.action,
    summary: log.summary,
    severity: log.severity,
  });
}

/** Upload shop logo or supplier bill photo to Supabase Storage bucket `vyapro-uploads` */
export async function uploadShopFile(shopId: string, file: File): Promise<string | null> {
  if (!supabase || !shopId) return null;
  const path = `${shopId}/${Date.now()}_${file.name.replace(/\s+/g, '_')}`;
  const { error } = await supabase.storage.from('vyapro-uploads').upload(path, file);
  if (error) return null;
  const { data } = supabase.storage.from('vyapro-uploads').getPublicUrl(path);
  return data?.publicUrl ?? null;
}

/* ----------------------------------------------------------
   4. PHASE 2: SUPPLIERS, PURCHASES & SUPPLIER LEDGER
---------------------------------------------------------- */
export async function fetchSupplierData(shopId: string): Promise<{
  suppliers: Supplier[];
  purchases: PurchaseRecord[];
  supplierLedger: SupplierLedgerEntry[];
} | null> {
  if (!supabase || !shopId) return null;
  const [sRes, pRes, lRes] = await Promise.all([
    supabase.from('suppliers').select('*').eq('shop_id', shopId).order('created_at', { ascending: false }),
    supabase.from('purchases').select('*').eq('shop_id', shopId).order('created_at', { ascending: false }),
    supabase.from('supplier_ledger').select('*').eq('shop_id', shopId).order('created_at', { ascending: false }),
  ]);
  if (sRes.error && pRes.error && lRes.error) return null;
  return {
    suppliers: (sRes.data ?? []).map((r) => ({
      id: r.id,
      name: r.name,
      phone: r.phone ?? '',
      businessName: r.business_name ?? '',
      address: r.address ?? '',
      balancePaise: Number(r.balance_paise ?? 0),
      totalPurchasesPaise: Number(r.total_purchases_paise ?? 0),
      createdAt: r.created_at,
    })),
    purchases: (pRes.data ?? []).map((r) => ({
      id: r.id,
      purchaseNo: r.purchase_no,
      supplierId: r.supplier_id,
      supplierName: r.supplier_name,
      items: r.items ?? [],
      totalPaise: Number(r.total_paise ?? 0),
      paidPaise: Number(r.paid_paise ?? 0),
      balancePaise: Number(r.balance_paise ?? 0),
      paymentMode: r.payment_mode ?? 'credit',
      idempotencyKey: r.idempotency_key ?? r.id,
      createdAt: r.created_at,
      synced: true,
    })),
    supplierLedger: (lRes.data ?? []).map((r) => ({
      id: r.id,
      supplierId: r.supplier_id,
      type: r.type,
      amountPaise: Number(r.amount_paise ?? 0),
      mode: r.mode ?? 'cash',
      note: r.note ?? '',
      purchaseId: r.purchase_id ?? undefined,
      createdAt: r.created_at,
    })),
  };
}

export async function syncSupplier(shopId: string, s: Supplier): Promise<void> {
  if (!supabase || !shopId) return;
  await supabase.from('suppliers').upsert({
    id: s.id,
    shop_id: shopId,
    name: s.name,
    phone: s.phone,
    business_name: s.businessName,
    address: s.address,
    balance_paise: s.balancePaise,
    total_purchases_paise: s.totalPurchasesPaise,
  });
}

export async function syncPurchase(shopId: string, p: PurchaseRecord): Promise<void> {
  if (!supabase || !shopId) return;
  await supabase.from('purchases').upsert(
    {
      id: p.id,
      shop_id: shopId,
      supplier_id: p.supplierId,
      supplier_name: p.supplierName,
      purchase_no: p.purchaseNo,
      items: p.items,
      total_paise: p.totalPaise,
      paid_paise: p.paidPaise,
      balance_paise: p.balancePaise,
      payment_mode: p.paymentMode,
      idempotency_key: p.idempotencyKey,
    },
    { onConflict: 'idempotency_key' }
  );
}

export async function syncSupplierLedger(shopId: string, e: SupplierLedgerEntry): Promise<void> {
  if (!supabase || !shopId) return;
  await supabase.from('supplier_ledger').upsert({
    id: e.id,
    shop_id: shopId,
    supplier_id: e.supplierId,
    type: e.type,
    amount_paise: e.amountPaise,
    mode: e.mode,
    note: e.note,
    purchase_id: e.purchaseId ?? null,
  });
}
