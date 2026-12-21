import React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from 'recharts';
import {
  BarChart3,
  Bell,
  Building2,
  Calendar,
  CreditCard,
  Fingerprint,
  LayoutGrid,
  LogOut,
  MessageSquare,
  Search,
  Settings,
  Users,
  Wallet,
} from 'lucide-react';
import { formatINR } from '@kiranaos/shared';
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
  onNavigate: (screen: AppScreen) => void;
  onViewInvoice: (inv: InvoiceRecord) => void;
  onToggleSimpleMode: () => void;
  onOpenPhotoStock: () => void;
  onLogout: () => void;
}

export const OwnerDashboard: React.FC<OwnerDashboardProps> = ({
  store,
  invoices,
  products,
  customers,
  onNavigate,
  onViewInvoice,
  onToggleSimpleMode,
  onOpenPhotoStock,
  onLogout,
}) => {
  const totalSalesPaise = invoices.reduce((s, inv) => s + inv.grandTotalPaise, 0);
  const totalCostPaise = invoices.reduce(
    (s, inv) =>
      s +
      inv.items.reduce(
        (is, it) =>
          is +
          Math.round(
            (it.costPricePaise * it.qtyBaseUnit) / (it.baseUnit === 'pcs' ? 1 : 1000)
          ),
        0
      ),
    0
  );
  const estProfitPaise = Math.max(0, totalSalesPaise - totalCostPaise);
  const totalKhataDuePaise = customers.reduce((s, c) => s + c.khataBalancePaise, 0);
  const marginPct = totalSalesPaise > 0 ? Math.round((estProfitPaise / totalSalesPaise) * 100) : 0;

  // Real 7-day sales & profit trend computed from actual invoices
  const salesTrend = Array.from({ length: 7 }, (_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - idx));
    const key = d.toISOString().slice(0, 10);
    const dayLabel = d.toLocaleDateString('en-IN', { weekday: 'short' });
    const dayInvs = invoices.filter((inv) => inv.createdAt.slice(0, 10) === key);
    const salesRupees = Math.round(
      dayInvs.reduce((s, inv) => s + inv.grandTotalPaise, 0) / 100
    );
    return { day: dayLabel, sales: salesRupees };
  });

  const miniBars =
    invoices.length > 0
      ? invoices
          .slice(0, 5)
          .reverse()
          .map((inv) => ({ v: Math.max(1, Math.round(inv.grandTotalPaise / 100)) }))
      : [{ v: 0 }, { v: 0 }, { v: 0 }, { v: 0 }, { v: 0 }];

  const thisMonthPrefix = new Date().toISOString().slice(0, 7);
  const thisMonthPaise = invoices
    .filter((inv) => inv.createdAt.startsWith(thisMonthPrefix))
    .reduce((s, inv) => s + inv.grandTotalPaise, 0);

  // Live Most Sold & Least Sold product analytics for Shop Owner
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
  const topSellers = [...rankedProducts].sort((a, b) => b.sold - a.sold).slice(0, 3);
  const leastSellers = [...rankedProducts].sort((a, b) => a.sold - b.sold).slice(0, 3);
  const expiringOrLow = products
    .filter((p) => p.expiryDate || p.stockBaseUnit <= p.reorderLevelBaseUnit)
    .slice(0, 4);

  // Best Day & Least Day computed live from actual invoices (fallback to '-' when empty)
  const dayMap = new Map<string, number>();
  for (const inv of invoices) {
    const dayLabel = new Date(inv.createdAt).toLocaleDateString('en-IN', {
      weekday: 'long',
      day: '2-digit',
      month: 'short',
    });
    dayMap.set(dayLabel, (dayMap.get(dayLabel) ?? 0) + inv.grandTotalPaise);
  }
  const dayEntries = Array.from(dayMap.entries()).sort((a, b) => b[1] - a[1]);
  const bestDay = dayEntries[0] ?? null;
  const leastDay = dayEntries.length > 0 ? dayEntries[dayEntries.length - 1] : null;
  const bestProduct = topSellers[0] ?? null;
  const leastProduct = leastSellers[0] ?? null;

  const railItems: { id: AppScreen; icon: React.ReactNode; label: string }[] = [
    { id: 'dashboard', icon: <LayoutGrid className="h-4 w-4" />, label: 'Dashboard' },
    { id: 'pos', icon: <CreditCard className="h-4 w-4" />, label: 'POS Billing' },
    { id: 'sales', icon: <BarChart3 className="h-4 w-4" />, label: 'Invoices' },
    { id: 'products', icon: <Building2 className="h-4 w-4" />, label: 'Products' },
    { id: 'customers', icon: <Users className="h-4 w-4" />, label: 'Khata' },
    { id: 'community', icon: <MessageSquare className="h-4 w-4" />, label: 'Dukaan Circle' },
    { id: 'shift', icon: <Calendar className="h-4 w-4" />, label: 'Day-End Shift' },
  ];

  return (
    <div className="min-h-screen bg-[#EEEDE8] p-4 pb-24 md:p-6 md:pb-6 text-[#1A1C1A]">
      <div className="mx-auto flex max-w-[1380px] gap-5">
        {/* FLOATING LEFT ICON RAIL (Image 2 signature) */}
        <nav className="hidden md:flex w-[64px] shrink-0 flex-col items-center justify-between rounded-[32px] bg-white py-6 shadow-soft">
          <div className="flex flex-col items-center gap-3">
            {railItems.map((item) => {
              const active = item.id === 'dashboard';
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  title={item.label}
                  className={`flex h-11 w-11 items-center justify-center rounded-full transition ${
                    active
                      ? 'bg-[#141414] text-white shadow-md'
                      : 'text-neutral-500 hover:bg-[#EEEDE8] hover:text-[#141414]'
                  }`}
                >
                  {item.icon}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col items-center gap-3">
            <button
              onClick={() => onNavigate('settings')}
              title="Settings"
              className="flex h-10 w-10 items-center justify-center rounded-full text-neutral-500 hover:bg-[#EEEDE8]"
            >
              <Settings className="h-4 w-4" />
            </button>
            <button
              onClick={onLogout}
              title="Sign Out"
              className="flex h-10 w-10 items-center justify-center rounded-full text-neutral-500 hover:bg-red-50 hover:text-red-600"
            >
              <LogOut className="h-4 w-4" />
            </button>
            <div className="mt-1 flex h-10 w-10 items-center justify-center rounded-full bg-[#141414] text-xs font-extrabold text-white">
              {store.ownerName.slice(0, 1)}
            </div>
          </div>
        </nav>

        {/* MAIN DASHBOARD AREA */}
        <div className="flex-1 space-y-5">
          {/* Header */}
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {/* Sunburst geometric mark matching Image 2 */}
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E4ECE7]">
                <svg viewBox="0 0 40 40" className="h-8 w-8 text-[#4F6D5F]">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <rect
                      key={i}
                      x="18.5"
                      y="3"
                      width="3"
                      height="10"
                      rx="1.5"
                      fill="currentColor"
                      transform={`rotate(${i * 30} 20 20)`}
                    />
                  ))}
                </svg>
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl md:text-[28px] font-bold tracking-tight text-[#1A1C1A]">
                    Hello, {store.ownerName.split(' ')[0]}!
                  </h1>
                  <span className="rounded-full bg-[#4F6D5F] px-2.5 py-0.5 text-[10px] font-bold text-white">
                    SHOP OWNER
                  </span>
                </div>
                <p className="text-xs font-medium text-neutral-500">
                  Manage sales, top/least products, expiry, coupons & staff for {store.name}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <button
                onClick={() => onNavigate('pos')}
                className="flex-1 sm:flex-initial rounded-full bg-[#141414] px-4 py-2.5 text-xs font-extrabold text-white shadow-card hover:bg-neutral-800"
              >
                🧾 Open Cashier (Billing) →
              </button>
              <button
                onClick={onToggleSimpleMode}
                className="rounded-full bg-white px-3.5 py-2.5 text-xs font-bold text-[#1A1C1A] shadow-card hover:bg-neutral-50 border border-neutral-200/70"
              >
                {store.customization.simpleMode ? '📊 Pro' : '✨ Simple'}
              </button>
              <button
                onClick={() => onNavigate('coupons')}
                className="hidden sm:inline-flex rounded-full bg-white px-3.5 py-2 text-xs font-bold text-[#1A1C1A] shadow-card hover:bg-neutral-50 border border-neutral-200/70"
              >
                🎟️ Coupons
              </button>
              <button
                onClick={() => onNavigate('community')}
                className="hidden sm:inline-flex rounded-full bg-white px-3.5 py-2 text-xs font-bold text-[#1A1C1A] shadow-card hover:bg-neutral-50 border border-neutral-200/70"
              >
                💬 Dukaan Circle
              </button>
              <button
                onClick={() => onNavigate('storefront')}
                className="hidden sm:inline-flex rounded-full bg-[#4F6D5F] px-3.5 py-2 text-xs font-bold text-white shadow-card hover:bg-[#3F594D]"
              >
                🛍️ Shop Link
              </button>
              <div className="hidden md:flex relative items-center rounded-full bg-white pl-4 pr-1.5 py-1.5 shadow-card">
                <input
                  placeholder="Search bills, items..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') onNavigate('pos');
                  }}
                  className="w-36 bg-transparent text-xs font-medium text-[#1A1C1A] focus:outline-none"
                />
                <button
                  onClick={() => onNavigate('pos')}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#141414] text-white"
                >
                  <Search className="h-3.5 w-3.5" />
                </button>
              </div>
              <button
                onClick={() => onNavigate('audit')}
                className="relative flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-card hover:bg-neutral-50"
                title="Anti-Leakage Audit Log"
              >
                <MessageSquare className="h-4 w-4 text-neutral-700" />
                <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[#F25533]" />
              </button>
              <button
                onClick={() => onNavigate('pos')}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-card hover:bg-neutral-50"
                title="Open POS Billing"
              >
                <Bell className="h-4 w-4 text-neutral-700" />
              </button>
            </div>
          </header>

          {/* SIMPLE MODE HOME SCREEN — Huge touch-friendly numbers & buttons for rural/busy counters */}
          {store.customization.simpleMode ? (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-[28px] bg-white p-7 shadow-soft text-center">
                  <p className="text-sm font-bold text-neutral-500">Aaj ki bikri</p>
                  <p className="mt-2 text-4xl font-extrabold text-[#1A1C1A]">
                    {formatINR(totalSalesPaise, { hideZeroDecimals: true })}
                  </p>
                </div>
                <div className="rounded-[28px] bg-[#E4ECE7] p-7 shadow-soft text-center">
                  <p className="text-sm font-bold text-[#4F6D5F]">Aaj ka munafa</p>
                  <p className="mt-2 text-4xl font-extrabold text-[#4F6D5F]">
                    {formatINR(estProfitPaise, { hideZeroDecimals: true })}
                  </p>
                </div>
                <div
                  onClick={() => onNavigate('customers')}
                  className="cursor-pointer rounded-[28px] bg-[#435B50] p-7 text-white shadow-soft text-center"
                >
                  <p className="text-sm font-bold text-white/80">Baaki udhaar</p>
                  <p className="mt-2 text-4xl font-extrabold">
                    {formatINR(totalKhataDuePaise, { hideZeroDecimals: true })}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                {[
                  { emoji: '🧾', title: 'Naya Bill (POS)', sub: 'Scan · Voice · Print', action: () => onNavigate('pos') },
                  { emoji: '📒', title: 'Udhaar Khata', sub: 'Baaki paise dekhein', action: () => onNavigate('customers') },
                  { emoji: '💬', title: 'Dukaan Circle', sub: 'Verified shop community', action: () => onNavigate('community') },
                  { emoji: '📦', title: 'Samaan (Stock)', sub: 'Items jodein ya dekhein', action: () => onNavigate('products') },
                  { emoji: '🎟️', title: 'Coupon Banayein', sub: 'Offer / Discount code', action: () => onNavigate('coupons') },
                  { emoji: '⚙️', title: 'Password & Settings', sub: 'Owner/Cashier lock & theme', action: () => onNavigate('settings') },
                ].map((tile) => (
                  <button
                    key={tile.title}
                    onClick={tile.action}
                    className="flex flex-col items-center justify-center rounded-[28px] bg-white p-7 text-center shadow-soft transition hover:-translate-y-0.5 hover:shadow-float"
                  >
                    <span className="text-5xl mb-3">{tile.emoji}</span>
                    <span className="text-base font-extrabold text-[#1A1C1A]">{tile.title}</span>
                    <span className="text-xs font-medium text-neutral-500 mt-1">{tile.sub}</span>
                  </button>
                ))}
              </div>

              {/* SUPER SIMPLE HINGLISH INSIGHTS — Anyone can read in 2 seconds! */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-[24px] bg-white p-5 shadow-soft">
                  <p className="text-xs font-bold text-emerald-700">🏆 Sabse Achha Product</p>
                  <p className="mt-2 text-lg font-extrabold text-[#1A1C1A] truncate">
                    {bestProduct ? `${bestProduct.product.emoji} ${bestProduct.product.name}` : 'Abhi koi bill nahi'}
                  </p>
                  <p className="text-[11px] font-semibold text-neutral-500 mt-0.5">
                    {bestProduct ? `${bestProduct.sold} bika` : 'Pehla bill banayein'}
                  </p>
                </div>

                <div className="rounded-[24px] bg-white p-5 shadow-soft">
                  <p className="text-xs font-bold text-amber-700">🐢 Sabse Kharab / Kam Bika</p>
                  <p className="mt-2 text-lg font-extrabold text-[#1A1C1A] truncate">
                    {leastProduct ? `${leastProduct.product.emoji} ${leastProduct.product.name}` : 'Abhi koi bill nahi'}
                  </p>
                  <p className="text-[11px] font-semibold text-neutral-500 mt-0.5">
                    {leastProduct ? `Sirf ${leastProduct.sold} bika` : 'Pehla bill banayein'}
                  </p>
                </div>

                <div className="rounded-[24px] bg-white p-5 shadow-soft">
                  <p className="text-xs font-bold text-[#4F6D5F]">🔥 Sabse Zyada Bikri Din</p>
                  <p className="mt-2 text-lg font-extrabold text-[#1A1C1A] truncate">
                    {bestDay ? bestDay[0] : 'Abhi data nahi'}
                  </p>
                  <p className="text-[11px] font-semibold text-emerald-700 mt-0.5">
                    {bestDay ? formatINR(bestDay[1], { hideZeroDecimals: true }) : '—'}
                  </p>
                </div>

                <div className="rounded-[24px] bg-white p-5 shadow-soft">
                  <p className="text-xs font-bold text-red-600">📉 Sabse Kam Bikri Din</p>
                  <p className="mt-2 text-lg font-extrabold text-[#1A1C1A] truncate">
                    {leastDay ? leastDay[0] : 'Abhi data nahi'}
                  </p>
                  <p className="text-[11px] font-semibold text-red-600 mt-0.5">
                    {leastDay ? formatINR(leastDay[1], { hideZeroDecimals: true }) : '—'}
                  </p>
                </div>
              </div>

              {/* SIMPLE VISUAL: KAMAI (REVENUE) VS KHARCH (EXPENDITURE) */}
              <div className="rounded-[28px] bg-white p-6 shadow-soft">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div>
                    <h3 className="text-base font-extrabold text-[#1A1C1A]">
                      💰 Kamai vs Kharch (Revenue vs Expenditure)
                    </h3>
                    <p className="text-xs text-neutral-500">
                      Kul bikri mein se kharch nikal kar aapka asli munafa
                    </p>
                  </div>
                  <span className="rounded-full bg-[#E4ECE7] px-3.5 py-1 text-xs font-extrabold text-[#4F6D5F]">
                    Asli Munafa: {formatINR(estProfitPaise, { hideZeroDecimals: true })}
                  </span>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span className="text-emerald-700">Kul Kamai (Revenue)</span>
                      <span>{formatINR(totalSalesPaise, { hideZeroDecimals: true })}</span>
                    </div>
                    <div className="h-4 w-full overflow-hidden rounded-full bg-neutral-100">
                      <div
                        className="h-full rounded-full bg-[#4F6D5F]"
                        style={{ width: totalSalesPaise > 0 ? '100%' : '0%' }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span className="text-amber-700">Samaan Kharch (Expenditure)</span>
                      <span>{formatINR(totalCostPaise, { hideZeroDecimals: true })}</span>
                    </div>
                    <div className="h-4 w-full overflow-hidden rounded-full bg-neutral-100">
                      <div
                        className="h-full rounded-full bg-amber-500"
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
            </div>
          ) : (
            <>

          {/* Top 4 KPI Cards (Image 2 signature layout) */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Card 1: Sales with mini vertical bar chart */}
            <div className="flex items-center justify-between rounded-[24px] bg-white p-5 shadow-soft">
              <div>
                <p className="text-xs font-medium text-neutral-500">Total billed</p>
                <p className="mt-1.5 text-2xl font-extrabold text-[#1A1C1A]">
                  {formatINR(totalSalesPaise, { hideZeroDecimals: true })}
                </p>
              </div>
              <div className="h-12 w-20">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={miniBars}>
                    <Bar dataKey="v" fill="#4F6D5F" radius={[4, 4, 4, 4]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Card 2: Customers / Bills */}
            <div className="flex items-center gap-3.5 rounded-[24px] bg-white p-5 shadow-soft">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#E4ECE7] text-[#4F6D5F]">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-neutral-500">Active customers</p>
                <p className="mt-1 text-2xl font-extrabold text-[#1A1C1A]">{customers.length}</p>
              </div>
            </div>

            {/* Card 3: Earnings / Profit */}
            <div className="flex items-center gap-3.5 rounded-[24px] bg-white p-5 shadow-soft">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F5EFE0] text-amber-700">
                <Wallet className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-neutral-500">Est. profit</p>
                <p className="mt-1 text-2xl font-extrabold text-[#1A1C1A]">
                  {formatINR(estProfitPaise, { hideZeroDecimals: true })}
                </p>
              </div>
            </div>

            {/* Card 4: Highlighted Deep Sage Gradient card (Image 2 signature) */}
            <div
              onClick={() => onNavigate('customers')}
              className="flex cursor-pointer items-center justify-between rounded-[24px] bg-gradient-to-br from-[#648374] to-[#435B50] p-5 text-white shadow-soft transition hover:brightness-105"
            >
              <div>
                <p className="text-xs font-medium text-white/80">Khata pending</p>
                <p className="mt-1.5 text-2xl font-extrabold">
                  {formatINR(totalKhataDuePaise, { hideZeroDecimals: true })}
                </p>
              </div>
              <svg viewBox="0 0 60 32" className="h-9 w-16 text-white/90">
                <path
                  d="M2 24 C10 24, 12 8, 22 12 C32 16, 36 28, 46 14 C52 6, 56 12, 58 8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          {/* Middle Bento Row */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Balance / Sales Trend Area Chart */}
            <div className="rounded-[28px] bg-white p-6 shadow-soft lg:col-span-6">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-extrabold text-[#1A1C1A]">Balance</h2>
                  <span className="rounded-full bg-[#E4ECE7] px-2.5 py-0.5 text-[10px] font-bold text-[#4F6D5F]">
                    ● On track
                  </span>
                </div>
                <span className="text-xs font-semibold text-neutral-400">Weekly</span>
              </div>

              <div className="mb-3 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-[#F7F7F5] px-4 py-3">
                  <p className="text-[10px] font-semibold text-neutral-500">Profit Margin</p>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="text-lg font-extrabold">{marginPct}%</span>
                  </div>
                </div>
                <div className="rounded-2xl bg-[#F7F7F5] px-4 py-3">
                  <p className="text-[10px] font-semibold text-neutral-500">This Month</p>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="text-lg font-extrabold">
                      {formatINR(thisMonthPaise, { hideZeroDecimals: true })}
                    </span>
                  </div>
                </div>
              </div>

              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={salesTrend}>
                    <defs>
                      <linearGradient id="sageFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4F6D5F" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#4F6D5F" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <XAxis
                      dataKey="day"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11, fill: '#888' }}
                    />
                    <Tooltip
                      formatter={(val: number) => [`₹${val.toLocaleString('en-IN')}`, 'Sales']}
                      contentStyle={{
                        borderRadius: '14px',
                        border: 'none',
                        boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="sales"
                      stroke="#4F6D5F"
                      strokeWidth={2.5}
                      fill="url(#sageFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Earnings Gauge Card (Image 2 signature) */}
            <div className="flex flex-col justify-between rounded-[28px] bg-white p-6 shadow-soft lg:col-span-3">
              <div>
                <h2 className="text-base font-extrabold text-[#1A1C1A]">Earnings</h2>
                <p className="mt-0.5 text-[11px] font-medium text-neutral-400">
                  Total Revenue Tracked
                </p>
                <p className="mt-2 text-2xl font-extrabold text-[#4F6D5F]">
                  {formatINR(totalSalesPaise)}
                </p>
                <p className="mt-1 text-[11px] text-neutral-500">
                  {invoices.length > 0
                    ? `Across ${invoices.length} real bill(s)`
                    : 'No bills recorded yet'}
                </p>
              </div>

              <div className="relative mx-auto mt-4 flex flex-col items-center">
                <svg viewBox="0 0 180 100" className="w-44">
                  <path
                    d="M 18 90 A 72 72 0 0 1 162 90"
                    fill="none"
                    stroke="#E4ECE7"
                    strokeWidth="18"
                    strokeLinecap="round"
                  />
                  {marginPct > 0 && (
                    <path
                      d="M 18 90 A 72 72 0 0 1 142 42"
                      fill="none"
                      stroke="#4F6D5F"
                      strokeWidth="18"
                      strokeLinecap="round"
                    />
                  )}
                </svg>
                <span className="-mt-7 text-xl font-extrabold text-[#1A1C1A]">{marginPct}%</span>
              </div>
            </div>

            {/* Profile Card (Image 2 signature) */}
            <div className="flex flex-col items-center justify-center rounded-[28px] bg-white p-6 text-center shadow-soft lg:col-span-3">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#F5EFE0] text-4xl shadow-inner">
                🧑‍💼
              </div>
              <h3 className="mt-3 text-base font-extrabold text-[#1A1C1A]">{store.ownerName}</h3>
              <p className="text-[11px] font-medium text-neutral-400">{store.email}</p>

              <div className="mt-5 grid w-full grid-cols-3 gap-2 border-t border-neutral-100 pt-4">
                <div>
                  <p className="text-[10px] font-medium text-neutral-400">Bills</p>
                  <p className="text-lg font-extrabold text-[#1A1C1A]">{invoices.length}</p>
                </div>
                <div>
                  <p className="text-[10px] font-medium text-neutral-400">SKUs</p>
                  <p className="text-lg font-extrabold text-[#1A1C1A]">{products.length}</p>
                </div>
                <div>
                  <p className="text-[10px] font-medium text-neutral-400">Clients</p>
                  <p className="text-lg font-extrabold text-[#1A1C1A]">{customers.length}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Bento Row */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Quick POS & UPI Card */}
            <div className="flex flex-col justify-between gap-4 rounded-[28px] bg-white p-6 shadow-soft sm:flex-row sm:items-center lg:col-span-5">
              <div className="max-w-[210px]">
                <h3 className="text-lg font-extrabold leading-snug text-[#1A1C1A]">
                  Ready to bill in 10 seconds
                </h3>
                <p className="mt-1.5 text-xs text-neutral-500">
                  UPI ID: <span className="font-bold text-[#1A1C1A]">{store.upiVpa}</span>
                </p>
                <button
                  onClick={() => onNavigate('pos')}
                  className="mt-4 rounded-xl bg-[#4F6D5F] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#3F594D]"
                >
                  Open Retail POS +
                </button>
              </div>

              <div className="relative flex h-32 w-52 items-end justify-end">
                <div className="absolute right-4 top-0 h-24 w-40 rotate-[-12deg] rounded-2xl bg-gradient-to-br from-[#648374] to-[#4F6D5F] p-3 text-white shadow-lg opacity-80" />
                <div className="relative h-24 w-40 rotate-[-3deg] rounded-2xl bg-[#1A1C1A] p-3.5 text-white shadow-xl flex flex-col justify-between">
                  <div className="flex items-center justify-between text-[9px] text-white/70">
                    <span>Vyapro Pay</span>
                    <span>UPI</span>
                  </div>
                  <div className="text-xs font-bold tracking-wider truncate">
                    {store.upiVpa || 'UPI Ready'}
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Bills / Transfers (Image 2 signature) */}
            <div className="rounded-[28px] bg-white p-6 shadow-soft lg:col-span-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-base font-extrabold text-[#1A1C1A]">Recent Bills</h3>
                <button
                  onClick={() => onNavigate('sales')}
                  className="text-xs font-bold text-[#4F6D5F] hover:underline"
                >
                  View all
                </button>
              </div>
              <div className="space-y-3">
                {invoices.slice(0, 3).map((inv) => (
                  <button
                    key={inv.id}
                    onClick={() => onViewInvoice(inv)}
                    className="flex w-full items-center justify-between border-l-[3px] border-[#4F6D5F] pl-3 py-0.5 text-left transition hover:bg-[#F7F7F5] rounded-r-lg"
                  >
                    <div>
                      <p className="text-xs font-extrabold text-[#1A1C1A]">
                        Bill #{inv.invoiceNo} · {inv.customerName}
                      </p>
                      <p className="text-[10px] text-neutral-400">
                        {new Date(inv.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                        })}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                        inv.balancePaise > 0
                          ? 'bg-red-50 text-red-600'
                          : 'bg-[#E4ECE7] text-[#4F6D5F]'
                      }`}
                    >
                      {formatINR(inv.grandTotalPaise, { hideZeroDecimals: true })}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Security Card (Image 2 signature) */}
            <div className="flex flex-col items-center justify-center rounded-[28px] bg-white p-6 text-center shadow-soft lg:col-span-3">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#E4ECE7] text-[#4F6D5F]">
                <Fingerprint className="h-8 w-8" />
              </div>
              <h3 className="text-base font-extrabold text-[#1A1C1A]">Keep you safe!</h3>
              <p className="mt-1 text-[11px] text-neutral-500">
                Quick staff PIN & offline backup
              </p>
              <button
                onClick={() => onNavigate('settings')}
                className="mt-4 rounded-xl bg-[#4F6D5F] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#3F594D]"
              >
                Customize & Security
              </button>
            </div>
          </div>

          {/* Shop Owner Product Intelligence: Most Sold, Least Sold & Expiry Alerts */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <div className="rounded-[28px] bg-white p-6 shadow-soft">
              <h3 className="text-base font-extrabold text-[#1A1C1A] mb-3">
                🏆 Most Sold Products
              </h3>
              <div className="space-y-2.5">
                {topSellers.map(({ product, sold }) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between rounded-2xl bg-[#F7F7F5] px-3.5 py-2.5 text-xs"
                  >
                    <span className="font-bold truncate pr-2">
                      {product.emoji} {product.name}
                    </span>
                    <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                      {sold} sold
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[28px] bg-white p-6 shadow-soft">
              <h3 className="text-base font-extrabold text-[#1A1C1A] mb-3">
                📉 Least Sold / Slow Stock
              </h3>
              <div className="space-y-2.5">
                {leastSellers.map(({ product, sold }) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between rounded-2xl bg-[#F7F7F5] px-3.5 py-2.5 text-xs"
                  >
                    <span className="font-bold truncate pr-2">
                      {product.emoji} {product.name}
                    </span>
                    <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                      {sold} sold
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[28px] bg-white p-6 shadow-soft">
              <h3 className="text-base font-extrabold text-[#1A1C1A] mb-3">
                ⏳ Expiry & Low Stock Alerts
              </h3>
              <div className="space-y-2.5">
                {expiringOrLow.length === 0 ? (
                  <p className="text-xs text-neutral-400">
                    All items have healthy stock & expiry dates.
                  </p>
                ) : (
                  expiringOrLow.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between rounded-2xl bg-red-50/70 px-3.5 py-2.5 text-xs"
                    >
                      <span className="font-bold truncate pr-2">
                        {p.emoji} {p.name}
                      </span>
                      <span className="shrink-0 rounded-full bg-red-100 px-2.5 py-0.5 text-[10px] font-bold text-red-700">
                        {p.expiryDate ? `Exp: ${p.expiryDate}` : 'Low stock'}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
          </>
          )}
        </div>
      </div>
    </div>
  );
};
