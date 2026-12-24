import React, { useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Building2,
  Camera,
  ChevronRight,
  Clock,
  Globe,
  Lock,
  MessageSquare,
  ReceiptText,
  Settings,
  ShieldCheck,
  Store,
  Tag,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { formatINR } from '@kiranaos/shared';
import { APP_COPY, LANG_LABELS, UiLang } from '../lib/i18n';
import { AppScreen, InvoiceRecord, Product, StoreProfile } from '../types';

interface MoreHubProps {
  store: StoreProfile;
  invoices: InvoiceRecord[];
  products: Product[];
  lang: UiLang;
  onChangeLang: (l: UiLang) => void;
  onNavigate: (screen: AppScreen) => void;
  onOpenPhotoStock: () => void;
  onLogout: () => void;
}

export const MoreHub: React.FC<MoreHubProps> = ({
  store,
  invoices,
  products,
  lang,
  onChangeLang,
  onNavigate,
  onOpenPhotoStock,
  onLogout,
}) => {
  const t = APP_COPY[lang];
  const [showInsights, setShowInsights] = useState(false);

  // Real analytics computed from invoices & products
  const totalSalesPaise = invoices.reduce((s, inv) => s + inv.grandTotalPaise, 0);
  const totalCostPaise = invoices.reduce(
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
  const estProfitPaise = Math.max(0, totalSalesPaise - totalCostPaise);

  const productSalesMap = new Map<string, number>();
  for (const inv of invoices) {
    for (const it of inv.items) {
      const units = it.baseUnit === 'pcs' ? it.qtyBaseUnit : it.qtyBaseUnit / 1000;
      productSalesMap.set(it.productId, (productSalesMap.get(it.productId) ?? 0) + units);
    }
  }
  const rankedProducts = [...products].map((p) => ({
    product: p,
    sold: Number((productSalesMap.get(p.id) ?? 0).toFixed(2)),
  }));
  const topSellers = [...rankedProducts].sort((a, b) => b.sold - a.sold).slice(0, 4);
  const slowMovers = [...rankedProducts].sort((a, b) => a.sold - b.sold).slice(0, 4);

  if (showInsights) {
    return (
      <div className="mx-auto max-w-4xl p-4 md:p-8 space-y-5">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowInsights(false)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 bg-white text-[#111827] hover:bg-neutral-50"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-[#111827]">{t.more.insights}</h1>
            <p className="text-xs text-neutral-500">{t.more.insightsDesc}</p>
          </div>
        </div>

        {/* Revenue vs Expenditure */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#111827]">Revenue vs Cost</h2>
            <span className="rounded-lg bg-[#ECFDF5] px-3 py-1 text-xs font-bold text-[#14532D]">
              Profit: {formatINR(estProfitPaise, { hideZeroDecimals: true })}
            </span>
          </div>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-neutral-600">Total Sales</span>
                <span className="text-[#14532D]">{formatINR(totalSalesPaise)}</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-neutral-100 overflow-hidden">
                <div className="h-full rounded-full bg-[#14532D]" style={{ width: totalSalesPaise > 0 ? '100%' : '0%' }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-neutral-600">Cost / Expenditure</span>
                <span className="text-neutral-700">{formatINR(totalCostPaise)}</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-neutral-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#EA580C]"
                  style={{
                    width:
                      totalSalesPaise > 0
                        ? `${Math.min(100, Math.round((totalCostPaise / totalSalesPaise) * 100))}%`
                        : '0%',
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Best & Slow Selling Products */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[#14532D]" />
              <h3 className="text-sm font-bold text-[#111827]">Best-Selling Products</h3>
            </div>
            <div className="space-y-2">
              {topSellers.length === 0 ? (
                <p className="text-xs text-neutral-400">No sales recorded yet.</p>
              ) : (
                topSellers.map((row) => (
                  <div
                    key={row.product.id}
                    className="flex items-center justify-between rounded-xl bg-[#F9FAFB] px-3 py-2.5"
                  >
                    <span className="truncate text-xs font-semibold text-[#111827]">
                      {row.product.name}
                    </span>
                    <span className="shrink-0 rounded-md bg-[#ECFDF5] px-2 py-0.5 text-[11px] font-bold text-[#14532D]">
                      {row.sold} sold
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center gap-2">
              <TrendingDown className="h-4 w-4 text-[#EA580C]" />
              <h3 className="text-sm font-bold text-[#111827]">Slow-Moving Products</h3>
            </div>
            <div className="space-y-2">
              {slowMovers.length === 0 ? (
                <p className="text-xs text-neutral-400">No products added yet.</p>
              ) : (
                slowMovers.map((row) => (
                  <div
                    key={row.product.id}
                    className="flex items-center justify-between rounded-xl bg-[#F9FAFB] px-3 py-2.5"
                  >
                    <span className="truncate text-xs font-semibold text-[#111827]">
                      {row.product.name}
                    </span>
                    <span className="shrink-0 rounded-md bg-[#FFF7ED] px-2 py-0.5 text-[11px] font-bold text-[#C2410C]">
                      {row.sold} sold
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const sections = [
    {
      heading: 'Reports & Billing History',
      items: [
        {
          icon: ReceiptText,
          title: t.more.billsHistory,
          desc: t.more.billsHistoryDesc,
          onClick: () => onNavigate('sales'),
        },
        {
          icon: BarChart3,
          title: t.more.insights,
          desc: t.more.insightsDesc,
          onClick: () => setShowInsights(true),
        },
        {
          icon: Clock,
          title: t.more.dayEnd,
          desc: t.more.dayEndDesc,
          onClick: () => onNavigate('shift'),
        },
        {
          icon: ShieldCheck,
          title: t.more.audit,
          desc: t.more.auditDesc,
          onClick: () => onNavigate('audit'),
        },
      ],
    },
    {
      heading: 'Shop Growth & Tools',
      items: [
        {
          icon: Building2,
          title: t.more.suppliers,
          desc: t.more.suppliersDesc,
          onClick: () => onNavigate('suppliers'),
        },
        {
          icon: Camera,
          title: t.more.photoStock,
          desc: t.more.photoStockDesc,
          onClick: onOpenPhotoStock,
        },
        {
          icon: Tag,
          title: t.more.coupons,
          desc: t.more.couponsDesc,
          onClick: () => onNavigate('coupons'),
        },
        {
          icon: MessageSquare,
          title: t.more.community,
          desc: t.more.communityDesc,
          onClick: () => onNavigate('community'),
        },
        {
          icon: Store,
          title: t.more.storefront,
          desc: t.more.storefrontDesc,
          onClick: () => onNavigate('storefront'),
        },
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-3xl p-4 md:p-8 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#111827]">{t.more.title}</h1>
        <p className="text-xs text-neutral-500 mt-0.5">
          {store.name} · {t.more.subtitle}
        </p>
      </div>

      {/* Language Switcher Card */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#14532D]">
              <Globe className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#111827]">{t.home.language}</p>
              <p className="text-xs text-neutral-500">Hindi · Hinglish · Marathi · English</p>
            </div>
          </div>
          <select
            value={lang}
            onChange={(e) => onChangeLang(e.target.value as UiLang)}
            className="rounded-xl border border-neutral-200 bg-[#F9FAFB] px-3 py-2 text-xs font-bold text-[#111827] focus:border-[#14532D] focus:outline-none"
          >
            {LANG_LABELS.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {sections.map((sec) => (
        <div key={sec.heading} className="space-y-2">
          <p className="px-1 text-xs font-bold uppercase tracking-wider text-neutral-400">
            {sec.heading}
          </p>
          <div className="divide-y divide-neutral-100 rounded-2xl border border-neutral-200 bg-white shadow-sm overflow-hidden">
            {sec.items.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.title}
                  onClick={item.onClick}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition hover:bg-neutral-50"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F3F4F6] text-[#14532D]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#111827]">{item.title}</p>
                      <p className="truncate text-xs text-neutral-500">{item.desc}</p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-neutral-400" />
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {/* Settings & Account Lock */}
      <div className="divide-y divide-neutral-100 rounded-2xl border border-neutral-200 bg-white shadow-sm overflow-hidden">
        <button
          onClick={() => onNavigate('settings')}
          className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition hover:bg-neutral-50"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F3F4F6] text-[#14532D]">
              <Settings className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#111827]">{t.more.settings}</p>
              <p className="truncate text-xs text-neutral-500">{t.more.settingsDesc}</p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-neutral-400" />
        </button>

        <button
          onClick={onLogout}
          className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition hover:bg-red-50"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Lock className="h-5 w-5" />
            </div>
            <p className="text-sm font-semibold text-red-600">{t.more.signOut}</p>
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-red-400" />
        </button>
      </div>
    </div>
  );
};
