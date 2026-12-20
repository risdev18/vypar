import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  LogOut,
  Plus,
  ShieldCheck,
  Store,
  Tag,
  Trash2,
} from 'lucide-react';
import { formatINR } from '@kiranaos/shared';
import { INDUSTRY_META } from '../data/seedData';
import { AppScreen, RegisteredShop, ShopCoupon } from '../types';

/* ---------------- APP OWNER (PLATFORM ADMIN — YOU) ---------------- */
export const AppOwnerAdminView: React.FC<{
  shops: RegisteredShop[];
  onToggleApproval: (shopId: string) => void;
  onEnterShopAsOwner: (shop: RegisteredShop) => void;
  onLogout: () => void;
}> = ({ shops, onToggleApproval, onEnterShopAsOwner, onLogout }) => {
  const approvedCount = shops.filter((s) => s.approved).length;
  const pendingCount = shops.length - approvedCount;
  const monthlyRevenue = shops
    .filter((s) => s.approved)
    .reduce((sum, s) => sum + s.monthlyFeeRupees, 0);

  return (
    <div className="min-h-screen bg-[#0F1115] text-white">
      {/* Admin top bar */}
      <header className="border-b border-white/10 bg-[#15181E] px-4 py-4 md:px-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-[#0F1115] shadow">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-extrabold tracking-tight">Vyapro App Owner Panel</h1>
                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                  PLATFORM ADMIN
                </span>
              </div>
              <p className="text-[11px] text-neutral-400">
                Approve registered shops after collecting offline payment (₹300 / ₹400)
              </p>
            </div>
          </div>

          <button
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-neutral-200 hover:bg-white/10"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl p-4 md:p-8 space-y-6">
        {/* KPI cards */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-[#181B22] p-5">
            <p className="text-xs font-medium text-neutral-400">Registered Shops</p>
            <p className="mt-1.5 text-3xl font-extrabold">{shops.length}</p>
          </div>
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5">
            <p className="text-xs font-medium text-emerald-300">Approved (Active)</p>
            <p className="mt-1.5 text-3xl font-extrabold text-emerald-400">{approvedCount}</p>
          </div>
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5">
            <p className="text-xs font-medium text-amber-300">Pending Payment</p>
            <p className="mt-1.5 text-3xl font-extrabold text-amber-400">{pendingCount}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#181B22] p-5">
            <p className="text-xs font-medium text-neutral-400">Monthly Collected</p>
            <p className="mt-1.5 text-3xl font-extrabold text-white">
              ₹{monthlyRevenue.toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        {/* Registered Shops Table with One-Click Permission Toggle */}
        <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#181B22]">
          <div className="border-b border-white/10 px-6 py-4">
            <h2 className="text-base font-extrabold">Shop Registrations & Access Control</h2>
            <p className="text-xs text-neutral-400">
              Toggle permission ON after verifying offline cash/UPI payment to unlock that shop's dashboard & cashier POS.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-neutral-400">
                  <th className="px-6 py-3.5">Shop & Owner</th>
                  <th className="px-4 py-3.5">Contact & Address</th>
                  <th className="px-4 py-3.5">Type</th>
                  <th className="px-4 py-3.5">Offline Fee</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">App Access Permission</th>
                </tr>
              </thead>
              <tbody>
                {shops.map((shop) => {
                  const meta = INDUSTRY_META[shop.industry] ?? INDUSTRY_META.general;
                  return (
                    <tr key={shop.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]">
                      <td className="px-6 py-4">
                        <p className="text-sm font-extrabold text-white">{shop.shopName}</p>
                        <p className="text-[11px] text-neutral-400">Owner: {shop.ownerName}</p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-semibold text-neutral-200">+91 {shop.phone}</p>
                        <p className="text-[11px] text-neutral-400">{shop.email}</p>
                        <p className="text-[10px] text-neutral-500">{shop.address}</p>
                      </td>
                      <td className="px-4 py-4">
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold">
                          {meta.emoji} {meta.label}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-extrabold text-white">₹{shop.monthlyFeeRupees}/mo</p>
                        <p className="text-[10px] text-neutral-400">{shop.paymentNote}</p>
                      </td>
                      <td className="px-4 py-4">
                        {shop.approved ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-1 text-[10px] font-bold text-emerald-300">
                            <CheckCircle2 className="h-3 w-3" /> Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-1 text-[10px] font-bold text-amber-300">
                            <Clock className="h-3 w-3" /> Waiting Payment
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-3">
                          <button
                            onClick={() => onToggleApproval(shop.id)}
                            className={`relative inline-flex h-7 w-14 items-center rounded-full transition-colors ${
                              shop.approved ? 'bg-emerald-500' : 'bg-neutral-600'
                            }`}
                            title={shop.approved ? 'Click to revoke access' : 'Click to grant access'}
                          >
                            <span
                              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                                shop.approved ? 'translate-x-8' : 'translate-x-1'
                              }`}
                            />
                          </button>
                          <button
                            onClick={() => onEnterShopAsOwner(shop)}
                            className="rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-bold text-white hover:bg-white/20"
                          >
                            Open Shop →
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};

/* ---------------- SHOP OWNER COUPON MANAGER ---------------- */
export const ShopCouponsView: React.FC<{
  coupons: ShopCoupon[];
  onAddCoupon: (c: Omit<ShopCoupon, 'id' | 'usedCount'>) => void;
  onToggleCoupon: (id: string) => void;
  onDeleteCoupon: (id: string) => void;
  onNavigate: (s: AppScreen) => void;
}> = ({ coupons, onAddCoupon, onToggleCoupon, onDeleteCoupon, onNavigate }) => {
  const [code, setCode] = useState('');
  const [label, setLabel] = useState('');
  const [kind, setKind] = useState<'percent' | 'flat'>('percent');
  const [value, setValue] = useState('10');

  const handleCreate = () => {
    const clean = code.trim().toUpperCase().replace(/\s+/g, '');
    if (!clean) return;
    onAddCoupon({
      code: clean,
      label: label.trim() || (kind === 'percent' ? `${value}% Off Offer` : `₹${value} Off Offer`),
      percentOff: kind === 'percent' ? Math.min(90, Number(value) || 0) : 0,
      flatPaise: kind === 'flat' ? Math.round((Number(value) || 0) * 100) : 0,
      active: true,
    });
    setCode('');
    setLabel('');
    setValue('10');
  };

  return (
    <div className="min-h-screen bg-[#EEEDE8] p-4 md:p-8 text-[#1A1C1A]">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate('dashboard')}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-card"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <h1 className="text-2xl font-extrabold">Shop Coupon Codes</h1>
              <p className="text-xs text-neutral-500">
                Create customer discounts here — active codes work instantly on your Cashier's POS
              </p>
            </div>
          </div>
          <span className="rounded-full bg-[#4F6D5F] px-3.5 py-1.5 text-xs font-bold text-white">
            Shop Owner Only
          </span>
        </div>

        {/* Create Coupon Card */}
        <div className="rounded-[28px] bg-white p-6 shadow-soft space-y-4">
          <h2 className="text-base font-extrabold flex items-center gap-2">
            <Tag className="h-4 w-4 text-[#4F6D5F]" /> Create New Coupon
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="CODE (e.g. SAVE15)"
              className="rounded-xl border border-neutral-200 px-3 py-2 text-xs font-bold uppercase"
            />
            <input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Offer title"
              className="rounded-xl border border-neutral-200 px-3 py-2 text-xs font-semibold sm:col-span-1"
            />
            <select
              value={kind}
              onChange={(e) => setKind(e.target.value as 'percent' | 'flat')}
              className="rounded-xl border border-neutral-200 px-3 py-2 text-xs font-bold"
            >
              <option value="percent">% Percent Off</option>
              <option value="flat">₹ Flat Off</option>
            </select>
            <input
              type="number"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={kind === 'percent' ? '%' : '₹'}
              className="rounded-xl border border-neutral-200 px-3 py-2 text-xs font-extrabold"
            />
            <button
              onClick={handleCreate}
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#141414] px-4 py-2 text-xs font-bold text-white hover:bg-neutral-800"
            >
              <Plus className="h-4 w-4" /> Create
            </button>
          </div>
        </div>

        {/* Coupon List */}
        <div className="space-y-3">
          {coupons.map((c) => (
            <div
              key={c.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-card"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-[#141414] px-2.5 py-1 font-mono text-xs font-extrabold text-white">
                    {c.code}
                  </span>
                  <span className="text-sm font-extrabold">
                    {c.percentOff > 0 ? `${c.percentOff}% OFF` : `${formatINR(c.flatPaise, { hideZeroDecimals: true })} OFF`}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      c.active ? 'bg-emerald-100 text-emerald-700' : 'bg-neutral-200 text-neutral-600'
                    }`}
                  >
                    {c.active ? 'Active' : 'Paused'}
                  </span>
                </div>
                <p className="mt-1 text-xs text-neutral-500">
                  {c.label} · Used {c.usedCount} times
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onToggleCoupon(c.id)}
                  className="rounded-full border border-neutral-200 px-3 py-1.5 text-xs font-bold hover:bg-neutral-50"
                >
                  {c.active ? 'Pause' : 'Activate'}
                </button>
                <button
                  onClick={() => onDeleteCoupon(c.id)}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-400 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ---------------- PENDING OFFLINE PAYMENT SCREEN ---------------- */
export const PendingApprovalScreen: React.FC<{
  shopName: string;
  feeRupees: number;
  onOpenAppOwner: () => void;
  onBack: () => void;
}> = ({ shopName, feeRupees, onOpenAppOwner, onBack }) => (
  <div className="min-h-screen bg-[#FCE8D5] flex items-center justify-center p-4">
    <div className="w-full max-w-md rounded-[36px] border-2 border-white bg-white p-8 text-center shadow-float">
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
        <Store className="h-8 w-8" />
      </div>
      <span className="rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold text-amber-800">
        Waiting for App Owner Approval
      </span>
      <h2 className="mt-3 text-2xl font-extrabold text-[#141414]">{shopName}</h2>
      <p className="mt-2 text-xs text-neutral-500 leading-relaxed">
        Your registration is saved! Please complete your offline activation payment of{' '}
        <span className="font-extrabold text-[#141414]">₹{feeRupees}/month</span> to the Vyapro App Owner.
        As soon as they turn your permission toggle <strong>ON</strong>, your Shop Owner & Cashier portals unlock.
      </p>
      <div className="mt-6 space-y-2.5">
        <button
          onClick={onOpenAppOwner}
          className="w-full rounded-2xl bg-[#141414] py-3 text-xs font-bold text-white hover:bg-neutral-800"
        >
          Open App Owner Panel (Approve This Shop) →
        </button>
        <button
          onClick={onBack}
          className="w-full rounded-2xl border border-neutral-200 py-3 text-xs font-bold text-neutral-700 hover:bg-neutral-50"
        >
          Back to Login
        </button>
      </div>
    </div>
  </div>
);
