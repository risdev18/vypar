import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  IndianRupee,
  Package,
  Plus,
  ReceiptText,
  Search,
  TrendingUp,
} from 'lucide-react';
import { formatINR } from '@kiranaos/shared';
import { INDUSTRY_PRODUCTS } from '../data/seedData';
import { APP_COPY, LANG_LABELS, UiLang } from '../lib/i18n';
import {
  AppScreen,
  Customer,
  InvoiceRecord,
  Product,
  StoreProfile,
} from '../types';

interface OwnerDashboardProps {
  store: StoreProfile;
  invoices: InvoiceRecord[];
  products: Product[];
  customers: Customer[];
  pendingSupplierPaise?: number;
  lang?: UiLang;
  onChangeLang?: (l: UiLang) => void;
  onNavigate: (screen: AppScreen) => void;
  onViewInvoice: (inv: InvoiceRecord) => void;
  onAddProductFromCatalog?: (prod: Product) => void;
  onUpdateProductDetails?: (productId: string, updates: { costPricePaise: number; salePricePaise: number; stockBaseUnit: number }) => void;
  onToggleSimpleMode: () => void;
  onOpenPhotoStock: () => void;
  onLogout: () => void;
}

export const OwnerDashboard: React.FC<OwnerDashboardProps> = ({
  store,
  invoices,
  products,
  customers,
  pendingSupplierPaise = 0,
  lang = 'hinglish',
  onChangeLang,
  onNavigate,
  onViewInvoice,
  onAddProductFromCatalog,
  onUpdateProductDetails,
}) => {
  const t = APP_COPY[lang];
  const [homeTab, setHomeTab] = useState<'shop' | 'pending'>('shop');
  const [catalogSearch, setCatalogSearch] = useState('');
  const [pendingBuy, setPendingBuy] = useState<Record<string, string>>({});
  const [pendingSell, setPendingSell] = useState<Record<string, string>>({});
  const [pendingQty, setPendingQty] = useState<Record<string, string>>({});
  const pendingProducts = products.filter((p) => p.costPricePaise <= 0 || p.stockBaseUnit <= 0);
  const catalogList = (INDUSTRY_PRODUCTS[store.industry] ?? INDUSTRY_PRODUCTS.kirana).filter(
    (item) =>
      !catalogSearch.trim() ||
      item.name.toLowerCase().includes(catalogSearch.toLowerCase()) ||
      item.nameLocal.toLowerCase().includes(catalogSearch.toLowerCase())
  );
  const todayKey = new Date().toISOString().slice(0, 10);

  const todayInvoices = invoices.filter((inv) => inv.createdAt.slice(0, 10) === todayKey);
  const todaySalesPaise = todayInvoices.reduce((s, inv) => s + inv.grandTotalPaise, 0);
  const todayCashPaise = todayInvoices.reduce(
    (s, inv) => s + inv.payments.filter((p) => p.mode === 'cash').reduce((ps, p) => ps + p.amountPaise, 0),
    0
  );
  const todayUpiPaise = todayInvoices.reduce(
    (s, inv) => s + inv.payments.filter((p) => p.mode === 'upi').reduce((ps, p) => ps + p.amountPaise, 0),
    0
  );
  const todayCostPaise = todayInvoices.reduce(
    (s, inv) =>
      s +
      inv.items.reduce(
        (is, it) =>
          is +
          Math.round((it.costPricePaise * it.qtyBaseUnit) / (it.baseUnit === 'pcs' ? 1 : 1000)),
        0
      ),
    0
  );
  const todayProfitPaise = Math.max(0, todaySalesPaise - todayCostPaise);
  const totalKhataDuePaise = customers.reduce((s, c) => s + c.khataBalancePaise, 0);
  const lowStockProducts = products.filter((p) => p.stockBaseUnit <= p.reorderLevelBaseUnit);

  return (
    <div className="mx-auto max-w-5xl p-4 md:p-8 space-y-5">
      {/* Clean Header (Desktop only — mobile uses AppShell minimal top bar) */}
      <header className="hidden md:flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#14532D] uppercase tracking-wider">
            {store.name}
          </p>
          <h1 className="truncate text-xl md:text-2xl font-bold text-[#111827]">
            {store.ownerName.split(' ')[0]}
          </h1>
        </div>

        {onChangeLang && (
          <select
            value={lang}
            onChange={(e) => onChangeLang(e.target.value as UiLang)}
            aria-label="Language"
            className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold text-[#111827] shadow-sm focus:border-[#14532D] focus:outline-none md:hidden"
          >
            {LANG_LABELS.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label}
              </option>
            ))}
          </select>
        )}
      </header>

      {/* Clean 2-Tab Switcher: Shop Items | Pending Setup */}
      <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-neutral-200 bg-white p-1.5 shadow-sm">
        <button
          onClick={() => setHomeTab('shop')}
          className={`rounded-xl py-2.5 text-xs font-bold transition ${
            homeTab === 'shop' ? 'bg-[#14532D] text-white shadow-sm' : 'text-neutral-600 hover:bg-neutral-50'
          }`}
        >
          Shop Items ({products.length})
        </button>
        <button
          onClick={() => setHomeTab('pending')}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition ${
            homeTab === 'pending' ? 'bg-[#14532D] text-white shadow-sm' : 'text-neutral-600 hover:bg-neutral-50'
          }`}
        >
          <span>Pending</span>
          <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-extrabold ${
            homeTab === 'pending' ? 'bg-white/20 text-white' : pendingProducts.length > 0 ? 'bg-[#FFF7ED] text-[#EA580C]' : 'bg-neutral-100 text-neutral-500'
          }`}>
            {pendingProducts.length}
          </span>
        </button>
      </div>

      {homeTab === 'pending' ? (
        <div className="space-y-3">
          {pendingProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-neutral-200 bg-white p-8 text-center">
              <Check className="mx-auto h-8 w-8 text-[#14532D] mb-2" />
              <p className="text-sm font-bold text-[#111827]">All shop items have price &amp; stock set!</p>
            </div>
          ) : (
            pendingProducts.map((p) => {
              const buyVal = pendingBuy[p.id] ?? (p.costPricePaise > 0 ? String(Math.round(p.costPricePaise / 100)) : '');
              const sellVal = pendingSell[p.id] ?? String(Math.round(p.salePricePaise / 100));
              const qtyVal = pendingQty[p.id] ?? String(p.isLoose ? p.stockBaseUnit / 1000 : p.stockBaseUnit);
              return (
                <div key={p.id} className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-[#111827]">{p.name}</p>
                      <p className="text-[11px] text-neutral-400">{p.barcode || 'No barcode'}</p>
                    </div>
                    <span className="rounded-md bg-[#FFF7ED] px-2 py-0.5 text-[10px] font-bold text-[#C2410C]">
                      Setup Needed
                    </span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-medium text-neutral-600">Buying price (1 {p.saleUnit})</span>
                      <input
                        type="number"
                        value={buyVal}
                        onChange={(e) => setPendingBuy((m) => ({ ...m, [p.id]: e.target.value }))}
                        placeholder="₹"
                        className="w-28 rounded-xl border border-neutral-200 px-3 py-2 text-center text-sm font-bold"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-medium text-neutral-600">Selling price (1 {p.saleUnit})</span>
                      <input
                        type="number"
                        value={sellVal}
                        onChange={(e) => setPendingSell((m) => ({ ...m, [p.id]: e.target.value }))}
                        placeholder="₹"
                        className="w-28 rounded-xl border border-neutral-200 px-3 py-2 text-center text-sm font-bold"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-medium text-neutral-600">Current {p.isLoose ? 'kilos/L' : 'stock'} in shop</span>
                      <input
                        type="number"
                        value={qtyVal}
                        onChange={(e) => setPendingQty((m) => ({ ...m, [p.id]: e.target.value }))}
                        placeholder="0"
                        className="w-28 rounded-xl border border-neutral-200 px-3 py-2 text-center text-sm font-bold"
                      />
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      if (!onUpdateProductDetails) return;
                      onUpdateProductDetails(p.id, {
                        costPricePaise: Math.max(0, Math.round((Number(buyVal) || 0) * 100)),
                        salePricePaise: Math.max(100, Math.round((Number(sellVal) || 0) * 100)),
                        stockBaseUnit: Math.max(0, Math.round((Number(qtyVal) || 0) * (p.isLoose ? 1000 : 1))),
                      });
                    }}
                    className="w-full rounded-xl bg-[#14532D] py-3 text-sm font-bold text-white shadow-sm hover:bg-[#166534]"
                  >
                    Save
                  </button>
                </div>
              );
            })
          )}
        </div>
      ) : (
      <>
      {/* Primary Action: Start New Bill */}
      <button
        onClick={() => onNavigate('pos')}
        className="flex w-full items-center justify-between gap-4 rounded-2xl bg-[#14532D] p-5 text-left text-white shadow-sm transition hover:bg-[#166534] active:scale-[0.99]"
      >
        <div className="flex items-center gap-4 min-w-0">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15">
            <ReceiptText className="h-6 w-6 text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-lg font-bold leading-tight">{t.home.startNewBill}</p>
            <p className="mt-0.5 truncate text-xs text-white/80">{t.home.startNewBillSub}</p>
          </div>
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EA580C] text-white">
          <ArrowRight className="h-5 w-5" />
        </div>
      </button>

      {/* 4 Core Business Metrics */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-500">{t.home.todaySales}</span>
            <IndianRupee className="h-4 w-4 text-[#14532D]" />
          </div>
          <p className="mt-2 text-xl md:text-2xl font-bold text-[#111827]">
            {formatINR(todaySalesPaise, { hideZeroDecimals: true })}
          </p>
          <p className="mt-1 text-[11px] text-neutral-500 truncate">
            Cash {formatINR(todayCashPaise, { hideZeroDecimals: true })} · UPI {formatINR(todayUpiPaise, { hideZeroDecimals: true })}
          </p>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-500">{t.home.todayProfit}</span>
            <TrendingUp className="h-4 w-4 text-[#14532D]" />
          </div>
          <p className="mt-2 text-xl md:text-2xl font-bold text-[#14532D]">
            {formatINR(todayProfitPaise, { hideZeroDecimals: true })}
          </p>
          <p className="mt-1 text-[11px] text-neutral-400">{store.name}</p>
        </div>

        <button
          onClick={() => onNavigate('customers')}
          className="rounded-2xl border border-neutral-200 bg-white p-4 text-left shadow-sm transition hover:border-[#14532D]/40"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-500">{t.home.pendingPayments}</span>
            <BookOpen className="h-4 w-4 text-[#EA580C]" />
          </div>
          <p
            className={`mt-2 text-xl md:text-2xl font-bold ${
              totalKhataDuePaise > 0 ? 'text-[#EA580C]' : 'text-[#111827]'
            }`}
          >
            {formatINR(totalKhataDuePaise, { hideZeroDecimals: true })}
          </p>
          <p className="mt-1 text-[11px] text-neutral-400">
            {customers.filter((c) => c.khataBalancePaise > 0).length} customers
          </p>
        </button>

        <button
          onClick={() => onNavigate('products')}
          className={`rounded-2xl border p-4 text-left shadow-sm transition ${
            lowStockProducts.length > 0
              ? 'border-[#EA580C]/40 bg-[#FFF7ED]'
              : 'border-neutral-200 bg-white hover:border-[#14532D]/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-600">{t.home.lowStock}</span>
            <AlertTriangle
              className={`h-4 w-4 ${
                lowStockProducts.length > 0 ? 'text-[#EA580C]' : 'text-neutral-400'
              }`}
            />
          </div>
          <p
            className={`mt-2 text-xl md:text-2xl font-bold ${
              lowStockProducts.length > 0 ? 'text-[#EA580C]' : 'text-[#111827]'
            }`}
          >
            {lowStockProducts.length}
          </p>
          <p className="mt-1 text-[11px] text-neutral-500 truncate">
            {lowStockProducts.length > 0 ? t.home.lowStockItems : t.home.allStockOk}
          </p>
        </button>
      </div>

      {/* Minimal Secondary Actions */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => onNavigate('products')}
          className="flex items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-3 text-xs font-bold text-[#111827] shadow-sm transition hover:bg-neutral-50"
        >
          <Plus className="h-4 w-4 text-[#14532D]" />
          <span>{t.home.addProduct}</span>
        </button>
        <button
          onClick={() => onNavigate('customers')}
          className="flex items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-3 text-xs font-bold text-[#111827] shadow-sm transition hover:bg-neutral-50"
        >
          <BookOpen className="h-4 w-4 text-[#14532D]" />
          <span>{t.home.collectUdhaar}</span>
        </button>
      </div>

      {/* Top Pending Khata (Quick Collect) */}
      {customers.some((c) => c.khataBalancePaise > 0) && (
        <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
          <div className="mb-2.5 flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#111827]">Top {t.home.pendingPayments}</h2>
            <button
              onClick={() => onNavigate('customers')}
              className="text-xs font-semibold text-[#14532D] hover:underline"
            >
              {t.home.viewAll}
            </button>
          </div>
          <div className="divide-y divide-neutral-100">
            {[...customers]
              .filter((c) => c.khataBalancePaise > 0)
              .sort((a, b) => b.khataBalancePaise - a.khataBalancePaise)
              .slice(0, 3)
              .map((c) => (
                <div key={c.id} className="flex items-center justify-between gap-2 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[#111827]">{c.name}</p>
                    <p className="text-[11px] text-neutral-400">{c.phone}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-bold text-[#EA580C]">
                      {formatINR(c.khataBalancePaise, { hideZeroDecimals: true })}
                    </span>
                    <button
                      onClick={() => onNavigate('customers')}
                      className="rounded-lg bg-[#ECFDF5] px-2.5 py-1.5 text-[11px] font-bold text-[#14532D] hover:bg-[#D1FAE5]"
                    >
                      Receive
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Pending Supplier Payments Strip */}
      {pendingSupplierPaise > 0 && (
        <button
          onClick={() => onNavigate('suppliers')}
          className="flex w-full items-center justify-between rounded-2xl border border-[#EA580C]/30 bg-[#FFF7ED] px-4 py-3 text-left shadow-sm"
        >
          <span className="text-xs font-bold text-[#C2410C]">Pending Supplier Payments</span>
          <span className="text-sm font-bold text-[#EA580C]">
            {formatINR(pendingSupplierPaise, { hideZeroDecimals: true })} →
          </span>
        </button>
      )}

      {/* Low Stock Alert Strip (only if items are low) */}
      {lowStockProducts.length > 0 && (
        <div className="rounded-2xl border border-[#EA580C]/30 bg-white p-4 shadow-sm">
          <div className="mb-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-[#EA580C]" />
              <h2 className="text-sm font-bold text-[#111827]">{t.home.lowStock}</h2>
            </div>
            <button
              onClick={() => onNavigate('products')}
              className="text-xs font-semibold text-[#14532D] hover:underline"
            >
              {t.home.viewAll}
            </button>
          </div>
          <div className="divide-y divide-neutral-100">
            {lowStockProducts.slice(0, 3).map((p) => (
              <div key={p.id} className="flex items-center justify-between py-2 text-xs">
                <span className="font-semibold text-[#111827] truncate pr-3">{p.name}</span>
                <span className="shrink-0 rounded-md bg-[#FFF7ED] px-2 py-0.5 font-bold text-[#C2410C]">
                  {p.stockBaseUnit} {p.baseUnit}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Catalog — Add Products Without Scanning */}
      {onAddProductFromCatalog && (
        <div className="rounded-2xl border border-neutral-200 bg-white p-4 md:p-5 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[#111827]">Quick Catalog (Add Without Scanning)</h2>
              <p className="text-[11px] text-neutral-500">Tap + Add to add items directly to your shop</p>
            </div>
            <div className="relative w-full sm:w-56">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
              <input
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
                placeholder="Search catalog..."
                className="w-full rounded-xl border border-neutral-200 bg-[#F9FAFB] py-2 pl-8 pr-3 text-xs font-medium focus:border-[#14532D] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {catalogList.slice(0, 6).map((item) => {
              const alreadyAdded = products.some((p) => p.barcode === item.barcode);
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-neutral-200 bg-[#F9FAFB] p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[#111827]">{item.name}</p>
                    <p className="text-[11px] text-neutral-500">
                      {formatINR(item.salePricePaise, { hideZeroDecimals: true })} · {item.nameLocal}
                    </p>
                  </div>
                  <button
                    disabled={alreadyAdded}
                    onClick={() => onAddProductFromCatalog(item)}
                    className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                      alreadyAdded
                        ? 'bg-[#ECFDF5] text-[#14532D]'
                        : 'bg-[#14532D] text-white hover:bg-[#166534]'
                    }`}
                  >
                    {alreadyAdded ? (
                      <>
                        <Check className="h-3 w-3" /> Added
                      </>
                    ) : (
                      <>
                        <Plus className="h-3 w-3" /> Add
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recent Bills */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-4 md:p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#111827]">{t.home.recentBills}</h2>
          <button
            onClick={() => onNavigate('sales')}
            className="text-xs font-semibold text-[#14532D] hover:underline"
          >
            {t.home.viewAll}
          </button>
        </div>

        {invoices.length === 0 ? (
          <p className="py-6 text-center text-xs text-neutral-400">{t.home.noBillsYet}</p>
        ) : (
          <div className="divide-y divide-neutral-100">
            {invoices.slice(0, 4).map((inv) => (
              <button
                key={inv.id}
                onClick={() => onViewInvoice(inv)}
                className="flex w-full items-center justify-between gap-3 py-3 text-left transition hover:bg-neutral-50 rounded-lg px-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#111827] truncate">
                    #{inv.invoiceNo} · {inv.customerName}
                  </p>
                  <p className="text-[11px] text-neutral-400">
                    {new Date(inv.createdAt).toLocaleString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                      inv.balancePaise > 0
                        ? 'bg-[#FFF7ED] text-[#C2410C]'
                        : 'bg-[#ECFDF5] text-[#14532D]'
                    }`}
                  >
                    {formatINR(inv.grandTotalPaise, { hideZeroDecimals: true })}
                  </span>
                  <ChevronRight className="h-4 w-4 text-neutral-300" />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
      </>
      )}
    </div>
  );
};
