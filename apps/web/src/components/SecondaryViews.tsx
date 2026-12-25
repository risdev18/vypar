import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  MessageCircle,
  Minus,
  Package,
  Plus,
  Printer,
  Save,
  Search,
  UserPlus,
  Wallet,
} from 'lucide-react';
import { formatINR } from '@kiranaos/shared';
import { ACCENT_PRESETS, formatQtyDisplay, INDUSTRY_META, INDUSTRY_PRODUCTS } from '../data/seedData';
import { APP_COPY, UiLang } from '../lib/i18n';
import { hashSecret } from '../lib/security';
import {
  AppScreen,
  Customer,
  IndustryType,
  InventoryBatch,
  InvoiceRecord,
  KhataEntry,
  Product,
  StockMovement,
  StoreProfile,
} from '../types';

interface ShellProps {
  title: string;
  subtitle: string;
  onNavigate: (s: AppScreen) => void;
  children: React.ReactNode;
}

const PageShell: React.FC<ShellProps> = ({ title, subtitle, onNavigate, children }) => (
  <div className="mx-auto max-w-5xl p-4 md:p-8 text-[#111827]">
    <div className="mb-5 flex items-center gap-3">
      <button
        onClick={() => onNavigate('more')}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-neutral-200 bg-white text-[#111827] shadow-sm hover:bg-neutral-50"
        aria-label="Back"
      >
        <ArrowLeft className="h-4 w-4" />
      </button>
      <div className="min-w-0">
        <h1 className="truncate text-xl font-bold tracking-tight">{title}</h1>
        <p className="truncate text-xs font-medium text-neutral-500">{subtitle}</p>
      </div>
    </div>
    {children}
  </div>
);

/* ---------------- PRODUCTS ---------------- */
export const ProductsView: React.FC<{
  products: Product[];
  batches?: InventoryBatch[];
  stockMovements?: StockMovement[];
  industry?: IndustryType;
  lang?: UiLang;
  onAddProduct: (p: Omit<Product, 'id'>) => void;
  onRecordLoss?: (productId: string, qtyBase: number, kind: 'damaged' | 'expired', note: string) => void;
  onUpdateStock?: (productId: string, delta: number) => void;
  onSetStock?: (productId: string, exactQty: number) => void;
  onLoadStarterPack?: (items: Product[]) => void;
  onNavigate: (s: AppScreen) => void;
}> = ({
  products,
  batches = [],
  stockMovements = [],
  industry = 'kirana',
  lang = 'hinglish',
  onAddProduct,
  onRecordLoss,
  onUpdateStock,
  onSetStock,
  onLoadStarterPack,
  onNavigate,
}) => {
  const t = APP_COPY[lang];
  const [q, setQ] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [editingStockId, setEditingStockId] = useState<string | null>(null);
  const [editingStockVal, setEditingStockVal] = useState('');
  const [name, setName] = useState('');
  const [barcode, setBarcode] = useState('');
  const [price, setPrice] = useState('50');
  const [gst, setGst] = useState('5');
  const [hsn, setHsn] = useState('2106');
  const [stock, setStock] = useState('20');
  const [isLoose, setIsLoose] = useState(false);
  const [lossTarget, setLossTarget] = useState<Product | null>(null);
  const [lossQty, setLossQty] = useState('1');
  const [lossKind, setLossKind] = useState<'damaged' | 'expired'>('damaged');
  const [lossNote, setLossNote] = useState('');
  const [showMovements, setShowMovements] = useState(false);

  const todayMs = Date.now();
  const expiryWarnings = batches.filter((b) => {
    if (b.qtyBaseUnit <= 0 || !b.expiryDate) return false;
    const diffDays = (new Date(b.expiryDate).getTime() - todayMs) / (1000 * 60 * 60 * 24);
    return diffDays <= 30;
  });

  const filtered = products
    .filter(
      (p) =>
        p.name.toLowerCase().includes(q.toLowerCase()) ||
        p.barcode.toLowerCase().includes(q.toLowerCase())
    )
    .sort((a, b) => {
      const rank = (x: Product) =>
        x.stockBaseUnit <= 0 ? 0 : x.stockBaseUnit <= x.reorderLevelBaseUnit ? 1 : 2;
      return rank(a) - rank(b);
    });

  const totalStockValuePaise = products.reduce(
    (s, p) => s + Math.round((p.salePricePaise * Math.max(0, p.stockBaseUnit)) / (p.isLoose ? 1000 : 1)),
    0
  );

  const getStockBadge = (p: Product) => {
    if (p.stockBaseUnit <= 0) {
      return { label: 'Stock Khatam', cls: 'bg-red-50 text-red-700' };
    }
    if (p.stockBaseUnit <= p.reorderLevelBaseUnit) {
      return { label: 'Kam Samaan', cls: 'bg-[#FFF7ED] text-[#C2410C]' };
    }
    return { label: 'Available', cls: 'bg-[#ECFDF5] text-[#14532D]' };
  };

  return (
    <PageShell
      title={t.stock.title}
      subtitle={`${products.length} items · Stock Value ${formatINR(totalStockValuePaise, { hideZeroDecimals: true })}`}
      onNavigate={onNavigate}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t.stock.searchPlaceholder}
            className="w-full rounded-xl border border-neutral-200 bg-white py-2.5 pl-10 pr-4 text-xs font-medium shadow-sm focus:border-[#14532D] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {onLoadStarterPack && (
            <button
              onClick={() => onLoadStarterPack(INDUSTRY_PRODUCTS[industry] ?? INDUSTRY_PRODUCTS.kirana)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#14532D]/30 bg-[#ECFDF5] px-4 py-2.5 text-xs font-bold text-[#14532D] hover:bg-[#D1FAE5]"
            >
              {t.stock.loadCommon}
            </button>
          )}
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#14532D] px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#166534]"
          >
            <Plus className="h-4 w-4" /> {t.stock.addProduct}
          </button>
        </div>
      </div>

      {showAdd && (
        <div className="mb-5 grid grid-cols-1 gap-3 rounded-3xl bg-white p-5 shadow-soft sm:grid-cols-6">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Product name (e.g. Cheeni / Maggi)"
            className="rounded-xl border border-neutral-200 px-3 py-2 text-xs font-semibold sm:col-span-2"
          />
          <input
            value={barcode}
            onChange={(e) => setBarcode(e.target.value)}
            placeholder="Barcode / QR (optional)"
            className="rounded-xl border border-neutral-200 px-3 py-2 text-xs font-semibold"
          />
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder={isLoose ? '₹ per kg' : 'Price ₹'}
            className="rounded-xl border border-neutral-200 px-3 py-2 text-xs font-semibold"
          />
          <select
            value={gst}
            onChange={(e) => setGst(e.target.value)}
            className="rounded-xl border border-neutral-200 px-3 py-2 text-xs font-semibold"
          >
            <option value="0">GST 0%</option>
            <option value="5">GST 5%</option>
            <option value="12">GST 12%</option>
            <option value="18">GST 18%</option>
            <option value="28">GST 28%</option>
          </select>
          <button
            onClick={() => {
              if (!name.trim()) return;
              const paise = Math.round(Number(price) * 100);
              onAddProduct({
                name: name.trim(),
                nameLocal: name.trim(),
                categoryId: 'staples',
                brand: 'Store Brand',
                barcode: barcode.trim() || `KOS${Date.now().toString().slice(-4)}`,
                hsnCode: hsn || '2106',
                gstRatePercent: Number(gst),
                mrpPaise: paise,
                salePricePaise: paise,
                costPricePaise: Math.round(paise * 0.85),
                isLoose,
                baseUnit: isLoose ? 'g' : 'pcs',
                saleUnit: isLoose ? 'kg' : 'pkt',
                stockBaseUnit: isLoose ? (Number(stock) || 20) * 1000 : Number(stock) || 10,
                reorderLevelBaseUnit: isLoose ? 5000 : 5,
                variants: [isLoose ? '1kg' : '1 pkt'],
                emoji: isLoose ? '⚖️' : '📦',
                bgColor: '#E4ECE7',
                newest: true,
              });
              setName('');
              setBarcode('');
              setShowAdd(false);
            }}
            className="rounded-xl bg-[#4F6D5F] px-4 py-2 text-xs font-bold text-white"
          >
            Save Item
          </button>
          <label className="sm:col-span-6 inline-flex items-center gap-2 text-xs font-bold text-neutral-600 cursor-pointer">
            <input
              type="checkbox"
              checked={isLoose}
              onChange={(e) => setIsLoose(e.target.checked)}
              className="h-4 w-4 accent-[#141414]"
            />
            Loose / Weight Item (sold by KG / grams, no barcode needed)
          </label>
        </div>
      )}

      {/* Mobile Card List (no horizontal scroll on Android!) */}
      <div className="space-y-2.5 md:hidden">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-200 bg-white p-8 text-center">
            <Package className="h-8 w-8 text-neutral-300 mb-2" />
            <p className="text-sm font-bold text-[#111827]">Abhi koi samaan nahi hai</p>
            <p className="mt-1 text-xs text-neutral-500">Apna pehla samaan jodein ya common items load karein.</p>
            <button
              onClick={() => setShowAdd(true)}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#14532D] px-4 py-2.5 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" /> {t.stock.addProduct}
            </button>
          </div>
        ) : (
          filtered.map((p) => {
            const badge = getStockBadge(p);
            const step = p.isLoose ? 500 : 1;
            return (
              <div
                key={p.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-white p-3.5 shadow-sm"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-bold text-[#111827]">{p.name}</p>
                    <span className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-bold ${badge.cls}`}>
                      {badge.label}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    {formatINR(p.salePricePaise, { hideZeroDecimals: true })} · {formatQtyDisplay(p.stockBaseUnit, p.baseUnit, p.saleUnit)}
                  </p>
                </div>
                {(onUpdateStock || onSetStock) && (
                  <div className="flex items-center gap-1 shrink-0">
                    {editingStockId === p.id && onSetStock ? (
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          value={editingStockVal}
                          onChange={(e) => setEditingStockVal(e.target.value)}
                          className="w-14 rounded-lg border border-[#14532D] px-2 py-1 text-xs font-bold text-center"
                          autoFocus
                        />
                        <button
                          onClick={() => {
                            const val = Math.max(0, Math.round(Number(editingStockVal) || 0));
                            onSetStock(p.id, val);
                            setEditingStockId(null);
                          }}
                          className="rounded-lg bg-[#14532D] px-2.5 py-1.5 text-[11px] font-bold text-white"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <>
                        {onUpdateStock && (
                          <>
                            <button
                              onClick={() => onUpdateStock(p.id, -step)}
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-200 bg-[#F9FAFB] text-[#111827]"
                              aria-label="Decrease stock"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => onUpdateStock(p.id, step)}
                              className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#14532D] text-white"
                              aria-label="Increase stock"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                        {onSetStock && (
                          <button
                            onClick={() => {
                              setEditingStockId(p.id);
                              setEditingStockVal(String(p.stockBaseUnit));
                            }}
                            className="rounded-lg border border-neutral-200 bg-white px-2.5 py-2 text-[11px] font-bold text-[#111827]"
                          >
                            Edit
                          </button>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-neutral-200 text-neutral-400">
              <th className="py-3 px-3">Product</th>
              <th className="py-3 px-3">Price</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 px-3 text-right">Stock</th>
              {(onUpdateStock || onSetStock || onRecordLoss) && <th className="py-3 px-3 text-right">Update</th>}
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => {
              const badge = getStockBadge(p);
              const step = p.isLoose ? 500 : 1;
              return (
                <tr key={p.id} className="border-b border-neutral-100 last:border-0">
                  <td className="py-3 px-3">
                    <p className="font-bold text-[#111827]">{p.name}</p>
                    <p className="text-[11px] text-neutral-400">
                      {p.barcode} · GST {p.gstRatePercent}%
                    </p>
                  </td>
                  <td className="py-3 px-3 font-bold text-[#111827]">
                    {formatINR(p.salePricePaise, { hideZeroDecimals: true })}
                  </td>
                  <td className="py-3 px-3">
                    <span className={`rounded-md px-2.5 py-1 text-[11px] font-bold ${badge.cls}`}>
                      {badge.label}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right font-semibold text-[#111827]">
                    {formatQtyDisplay(p.stockBaseUnit, p.baseUnit, p.saleUnit)}
                  </td>
                  {(onUpdateStock || onSetStock || onRecordLoss) && (
                    <td className="py-3 px-3 text-right">
                      {editingStockId === p.id && onSetStock ? (
                        <div className="inline-flex items-center gap-1">
                          <input
                            type="number"
                            value={editingStockVal}
                            onChange={(e) => setEditingStockVal(e.target.value)}
                            className="w-16 rounded-lg border border-[#14532D] px-2 py-1 text-xs font-bold text-center"
                            autoFocus
                          />
                          <button
                            onClick={() => {
                              const val = Math.max(0, Math.round(Number(editingStockVal) || 0));
                              onSetStock(p.id, val);
                              setEditingStockId(null);
                            }}
                            className="rounded-lg bg-[#14532D] px-2.5 py-1 text-[11px] font-bold text-white"
                          >
                            Save
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1">
                          {onUpdateStock && (
                            <>
                              <button
                                onClick={() => onUpdateStock(p.id, -step)}
                                className="flex h-7 w-7 items-center justify-center rounded-lg border border-neutral-200 hover:bg-neutral-100"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => onUpdateStock(p.id, step)}
                                className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#14532D] text-white hover:bg-[#166534]"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </>
                          )}
                          {onSetStock && (
                            <button
                              onClick={() => {
                                setEditingStockId(p.id);
                                setEditingStockVal(String(p.stockBaseUnit));
                              }}
                              className="rounded-lg border border-neutral-200 px-2 py-1 text-[11px] font-semibold text-neutral-700 hover:bg-neutral-50"
                            >
                              Edit
                            </button>
                          )}
                          {onRecordLoss && (
                            <button
                              onClick={() => {
                                setLossTarget(p);
                                setLossQty('1');
                                setLossNote('');
                              }}
                              className="rounded-lg border border-red-200 bg-red-50 px-2 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-100"
                            >
                              Loss
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Expiry Warnings */}
      {expiryWarnings.length > 0 && (
        <div className="mt-4 rounded-2xl border border-[#EA580C]/30 bg-[#FFF7ED] p-4 space-y-2">
          <p className="text-xs font-bold text-[#C2410C]">
            Expiry Alerts ({expiryWarnings.length} batch{expiryWarnings.length > 1 ? 'es' : ''})
          </p>
          <div className="space-y-1">
            {expiryWarnings.slice(0, 5).map((b) => {
              const prod = products.find((x) => x.id === b.productId);
              const isExpired = b.expiryDate && new Date(b.expiryDate).getTime() < todayMs;
              return (
                <div key={b.id} className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#111827]">
                    {prod?.name || 'Item'} {b.batchNo ? `(${b.batchNo})` : ''}
                  </span>
                  <span className={`font-bold ${isExpired ? 'text-red-700' : 'text-[#C2410C]'}`}>
                    {isExpired ? 'Expired' : 'Near Expiry'}: {b.expiryDate} · {b.qtyBaseUnit} left
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Damaged / Expired Quick Form */}
      {lossTarget && onRecordLoss && (
        <div className="mt-4 rounded-2xl border border-red-200 bg-white p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-[#111827]">Record Damaged / Expired: {lossTarget.name}</p>
            <button onClick={() => setLossTarget(null)} className="text-xs font-semibold text-neutral-500">
              Cancel
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
            <select
              value={lossKind}
              onChange={(e) => setLossKind(e.target.value as 'damaged' | 'expired')}
              className="rounded-xl border border-neutral-200 px-3 py-2 text-xs font-bold"
            >
              <option value="damaged">Damaged</option>
              <option value="expired">Expired</option>
            </select>
            <input
              type="number"
              value={lossQty}
              onChange={(e) => setLossQty(e.target.value)}
              placeholder={`Qty (${lossTarget.baseUnit})`}
              className="rounded-xl border border-neutral-200 px-3 py-2 text-xs font-bold"
            />
            <input
              value={lossNote}
              onChange={(e) => setLossNote(e.target.value)}
              placeholder="Reason / Note"
              className="rounded-xl border border-neutral-200 px-3 py-2 text-xs font-semibold"
            />
            <button
              onClick={() => {
                const qty = Math.max(1, Math.round(Number(lossQty) || 0));
                onRecordLoss(lossTarget.id, qty, lossKind, lossNote || lossKind);
                setLossTarget(null);
              }}
              className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white"
            >
              Deduct Loss
            </button>
          </div>
        </div>
      )}

      {/* Collapsible Stock Movement History */}
      {stockMovements.length > 0 && (
        <div className="mt-4 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
          <button
            type="button"
            onClick={() => setShowMovements((v) => !v)}
            className="flex w-full items-center justify-between text-xs font-bold text-[#111827]"
          >
            <span>Stock Movement History ({stockMovements.length})</span>
            <span className="text-[#14532D]">{showMovements ? 'Hide' : 'Show'}</span>
          </button>
          {showMovements && (
            <div className="mt-3 divide-y divide-neutral-100 max-h-64 overflow-y-auto">
              {stockMovements.slice(0, 30).map((m) => (
                <div key={m.id} className="flex items-center justify-between py-2 text-xs">
                  <div>
                    <p className="font-semibold text-[#111827]">
                      {m.productName} · <span className="uppercase text-[10px] text-neutral-500">{m.type}</span>
                    </p>
                    <p className="text-[11px] text-neutral-400">
                      {m.note} · {new Date(m.createdAt).toLocaleString('en-IN')}
                    </p>
                  </div>
                  <span className={`font-bold ${m.qtyDelta >= 0 ? 'text-[#14532D]' : 'text-red-600'}`}>
                    {m.qtyDelta >= 0 ? '+' : ''}
                    {m.qtyDelta}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </PageShell>
  );
};

/* ---------------- CUSTOMERS / KHATA ---------------- */
export const CustomersView: React.FC<{
  customers: Customer[];
  khataEntries: KhataEntry[];
  store: StoreProfile;
  lang?: UiLang;
  onReceivePayment: (customerId: string, amountPaise: number, mode?: 'cash' | 'upi') => void;
  onAddCredit?: (customerId: string, amountPaise: number, note?: string) => void;
  onCorrectKhata?: (customerId: string, deltaPaise: number, reason: string) => void;
  onAddCustomer?: (c: { name: string; phone: string; initialBalancePaise?: number }) => string | void;
  onNavigate: (s: AppScreen) => void;
}> = ({ customers, khataEntries, store, lang = 'hinglish', onReceivePayment, onAddCredit, onCorrectKhata, onAddCustomer, onNavigate }) => {
  const t = APP_COPY[lang];
  const [selectedId, setSelectedId] = useState(customers[0]?.id ?? '');
  const [payAmount, setPayAmount] = useState('');
  const [payMode, setPayMode] = useState<'cash' | 'upi'>('cash');
  const [historyFilter, setHistoryFilter] = useState<'all' | 'month'>('all');
  const [showCorrect, setShowCorrect] = useState(false);
  const [correctDelta, setCorrectDelta] = useState('');
  const [correctReason, setCorrectReason] = useState('');
  const [showAddCust, setShowAddCust] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newPending, setNewPending] = useState('');
  const [autoMsg, setAutoMsg] = useState<{ customerId: string; text: string; phone: string } | null>(null);

  const sorted = [...customers].sort((a, b) => b.khataBalancePaise - a.khataBalancePaise);
  const active = customers.find((c) => c.id === selectedId) ?? sorted[0];
  const monthPrefix = new Date().toISOString().slice(0, 7);
  const entries = khataEntries.filter(
    (e) => e.customerId === active?.id && (historyFilter === 'all' || e.createdAt.startsWith(monthPrefix))
  );
  const totalPendingPaise = customers.reduce((s, c) => s + c.khataBalancePaise, 0);

  const openWhatsAppMessage = (phone: string, text: string) => {
    const cleanPhone = phone.replace(/\D/g, '');
    const url =
      cleanPhone.length >= 10
        ? `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(text)}`
        : `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <PageShell
      title={t.khata.title}
      subtitle={t.khata.subtitle}
      onNavigate={onNavigate}
    >
      {/* Top Pending Summary + Add Customer */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
        <div>
          <p className="text-xs font-semibold text-neutral-500">{t.khata.pendingTotal}</p>
          <p className={`text-2xl font-bold ${totalPendingPaise > 0 ? 'text-[#EA580C]' : 'text-[#14532D]'}`}>
            {formatINR(totalPendingPaise, { hideZeroDecimals: true })}
          </p>
        </div>
        {onAddCustomer && (
          <button
            onClick={() => setShowAddCust((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#14532D] px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#166534]"
          >
            <UserPlus className="h-4 w-4" />
            <span>+ Grahak Jodein</span>
          </button>
        )}
      </div>

      {showAddCust && onAddCustomer && (
        <div className="mb-5 grid grid-cols-1 gap-3 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm sm:grid-cols-4">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Customer Name (e.g. Ramesh)"
            className="rounded-xl border border-neutral-200 px-3 py-2.5 text-xs font-semibold focus:border-[#14532D] focus:outline-none"
          />
          <input
            type="tel"
            maxLength={10}
            value={newPhone}
            onChange={(e) => setNewPhone(e.target.value.replace(/\D/g, ''))}
            placeholder="10-digit mobile number"
            className="rounded-xl border border-neutral-200 px-3 py-2.5 text-xs font-semibold focus:border-[#14532D] focus:outline-none"
          />
          <input
            type="number"
            value={newPending}
            onChange={(e) => setNewPending(e.target.value)}
            placeholder="Pending Udhaar ₹ (e.g. 500)"
            className="rounded-xl border border-neutral-200 px-3 py-2.5 text-xs font-semibold focus:border-[#14532D] focus:outline-none"
          />
          <button
            onClick={() => {
              if (!newName.trim() || newPhone.length < 10) return;
              const initialPaise = Math.max(0, Math.round(Number(newPending || 0) * 100));
              const createdId = onAddCustomer({
                name: newName.trim(),
                phone: newPhone,
                initialBalancePaise: initialPaise,
              });
              if (typeof createdId === 'string') {
                setSelectedId(createdId);
              }
              if (initialPaise > 0) {
                setAutoMsg({
                  customerId: typeof createdId === 'string' ? createdId : '',
                  phone: newPhone,
                  text: `Namaste ${newName.trim()}, ${store.name} par aapka ${formatINR(initialPaise, { hideZeroDecimals: true })} udhaar likha gaya hai.${store.upiVpa ? ` UPI: ${store.upiVpa}` : ''}`,
                });
              }
              setNewName('');
              setNewPhone('');
              setNewPending('');
              setShowAddCust(false);
            }}
            className="rounded-xl bg-[#14532D] py-2.5 text-xs font-bold text-white hover:bg-[#166534]"
          >
            Save Customer
          </button>
        </div>
      )}

      {sorted.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-200 bg-white p-10 text-center">
          <BookOpen className="h-9 w-9 text-neutral-300 mb-2" />
          <p className="text-sm font-bold text-[#111827]">Abhi koi udhaar nahi hai.</p>
          <p className="mt-1 text-xs text-neutral-500">Apna pehla grahak jodein.</p>
          {onAddCustomer && (
            <button
              onClick={() => setShowAddCust(true)}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#14532D] px-4 py-2.5 text-xs font-bold text-white"
            >
              <UserPlus className="h-4 w-4" /> + Grahak Jodein
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-2.5 lg:col-span-5">
            {sorted.map((c) => (
              <button
                key={c.id}
                onClick={() => {
                  setSelectedId(c.id);
                  setAutoMsg(null);
                }}
                className={`flex w-full items-center justify-between rounded-xl border bg-white p-4 text-left shadow-sm transition ${
                  active?.id === c.id ? 'border-[#14532D] ring-1 ring-[#14532D]' : 'border-neutral-200 hover:bg-neutral-50'
                }`}
              >
                <div className="min-w-0 pr-2">
                  <p className="truncate text-sm font-bold text-[#111827]">{c.name}</p>
                  <p className="text-xs text-neutral-500">
                    {c.phone} {c.dueDateLabel && c.dueDateLabel !== 'Not set' ? `· Due ${c.dueDateLabel}` : ''}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p
                    className={`text-sm font-bold ${
                      c.khataBalancePaise > 0 ? 'text-[#EA580C]' : 'text-[#14532D]'
                    }`}
                  >
                    {formatINR(c.khataBalancePaise, { hideZeroDecimals: true })}
                  </p>
                  <p className="text-[11px] font-medium text-neutral-400">
                    {c.khataBalancePaise > 0 ? t.khata.due : t.khata.settled}
                  </p>
                </div>
              </button>
            ))}
          </div>

          {active && (
            <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm lg:col-span-7">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-neutral-100 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-[#111827]">{active.name}</h2>
                  <p className="text-xs text-neutral-500">{active.phone}</p>
                </div>
                <button
                  onClick={() => {
                    const msg = `Namaste ${active.name}, ${store.name} par aapka ${formatINR(active.khataBalancePaise, { hideZeroDecimals: true })} baaki hai.${store.upiVpa ? ` UPI se pay karein: ${store.upiVpa}` : ''}`;
                    openWhatsAppMessage(active.phone, msg);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#14532D]/30 bg-[#ECFDF5] px-3.5 py-2 text-xs font-bold text-[#14532D] hover:bg-[#D1FAE5]"
                >
                  <MessageCircle className="h-4 w-4" /> {t.khata.sendReminder}
                </button>
              </div>

              <div className="mt-4 rounded-xl bg-[#F9FAFB] border border-neutral-200 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-neutral-500">{t.khata.due}</p>
                    <p className={`text-2xl font-bold ${active.khataBalancePaise > 0 ? 'text-[#EA580C]' : 'text-[#14532D]'}`}>
                      {formatINR(active.khataBalancePaise, { hideZeroDecimals: true })}
                    </p>
                  </div>
                  <input
                    type="number"
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    className="w-32 rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm font-bold focus:border-[#14532D] focus:outline-none"
                    placeholder="₹ Amount"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {(['cash', 'upi'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setPayMode(m)}
                        className={`rounded-lg border px-3 py-1 text-[11px] font-bold uppercase ${
                          payMode === m
                            ? 'border-[#14532D] bg-[#14532D] text-white'
                            : 'border-neutral-200 bg-white text-neutral-600'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                  {Number(payAmount) > 0 && (
                    <span className="text-xs font-bold text-[#14532D]">
                      {formatINR(active.khataBalancePaise, { hideZeroDecimals: true })} →{' '}
                      {formatINR(Math.max(0, active.khataBalancePaise - Math.round(Number(payAmount) * 100)), { hideZeroDecimals: true })} baaki
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      const paise = Math.round(Number(payAmount) * 100);
                      if (paise <= 0) return;
                      const remainingPaise = Math.max(0, active.khataBalancePaise - paise);
                      onReceivePayment(active.id, paise, payMode);
                      setAutoMsg({
                        customerId: active.id,
                        phone: active.phone,
                        text: `Namaste ${active.name}, ${store.name} par aapka ${formatINR(paise, { hideZeroDecimals: true })} (${payMode.toUpperCase()}) jama hua. Ab ${formatINR(remainingPaise, { hideZeroDecimals: true })} baaki hai.${remainingPaise > 0 && store.upiVpa ? ` UPI: ${store.upiVpa}` : ''}`,
                      });
                      setPayAmount('');
                    }}
                    className="rounded-xl bg-[#14532D] py-2.5 text-xs font-bold text-white hover:bg-[#166534]"
                  >
                    - {t.khata.receivePayment}
                  </button>
                  {onAddCredit && (
                    <button
                      onClick={() => {
                        const paise = Math.round(Number(payAmount) * 100);
                        if (paise <= 0) return;
                        const nextBal = active.khataBalancePaise + paise;
                        onAddCredit(active.id, paise);
                        setAutoMsg({
                          customerId: active.id,
                          phone: active.phone,
                          text: `Namaste ${active.name}, ${store.name} par ${formatINR(paise, { hideZeroDecimals: true })} udhaar likha gaya. Kul baaki: ${formatINR(nextBal, { hideZeroDecimals: true })}.${store.upiVpa ? ` UPI: ${store.upiVpa}` : ''}`,
                        });
                        setPayAmount('');
                      }}
                      className="rounded-xl border border-[#EA580C]/40 bg-[#FFF7ED] py-2.5 text-xs font-bold text-[#C2410C] hover:bg-[#FFEDD5]"
                    >
                      + Add Udhaar
                    </button>
                  )}
                </div>

                {onCorrectKhata && (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => setShowCorrect((v) => !v)}
                      className="text-[11px] font-bold text-neutral-500 underline"
                    >
                      {showCorrect ? 'Close Correction' : 'Correct Balance (Audit Entry)'}
                    </button>
                    {showCorrect && (
                      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                        <input
                          type="number"
                          value={correctDelta}
                          onChange={(e) => setCorrectDelta(e.target.value)}
                          placeholder="+/- ₹ (e.g. -50)"
                          className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs font-bold"
                        />
                        <input
                          value={correctReason}
                          onChange={(e) => setCorrectReason(e.target.value)}
                          placeholder="Reason for correction"
                          className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const deltaPaise = Math.round(Number(correctDelta) * 100);
                            if (!deltaPaise || !correctReason.trim()) return;
                            onCorrectKhata(active.id, deltaPaise, correctReason.trim());
                            setCorrectDelta('');
                            setCorrectReason('');
                            setShowCorrect(false);
                          }}
                          className="rounded-xl bg-neutral-900 px-3 py-2 text-xs font-bold text-white"
                        >
                          Save Audit Entry
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Automatic Message Preview right below after any Khata update */}
              {autoMsg && (autoMsg.customerId === active.id || !autoMsg.customerId) && (
                <div className="mt-3 rounded-xl border border-[#14532D]/30 bg-[#ECFDF5] p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#14532D]">Auto Update Message Ready</span>
                    <button
                      onClick={() => openWhatsAppMessage(autoMsg.phone, autoMsg.text)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#14532D] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#166534]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" /> Send WhatsApp
                    </button>
                  </div>
                  <p className="text-xs text-[#111827] bg-white/80 rounded-lg px-3 py-2 border border-[#14532D]/15">
                    {autoMsg.text}
                  </p>
                </div>
              )}

              <div className="mt-5 mb-2 flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
                  Hisaab History
                </h3>
                <div className="flex gap-1">
                  {(['all', 'month'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setHistoryFilter(f)}
                      className={`rounded-lg px-2.5 py-1 text-[10px] font-bold ${
                        historyFilter === f
                          ? 'bg-[#14532D] text-white'
                          : 'bg-neutral-100 text-neutral-600'
                      }`}
                    >
                      {f === 'all' ? 'All' : 'This Month'}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                {entries.length === 0 ? (
                  <p className="py-4 text-center text-xs text-neutral-400">No entries yet.</p>
                ) : (
                  entries.map((e) => (
                    <div
                      key={e.id}
                      className="flex items-center justify-between rounded-xl border border-neutral-100 px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#111827]">{e.note}</p>
                        <p className="text-[11px] text-neutral-400">
                          {new Date(e.createdAt).toLocaleString('en-IN')} · {e.mode.toUpperCase()}
                        </p>
                      </div>
                      <span
                        className={`font-bold ${
                          e.type === 'payment' ? 'text-[#14532D]' : 'text-[#EA580C]'
                        }`}
                      >
                        {e.type === 'payment' ? '-' : '+'} {formatINR(e.amountPaise)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </PageShell>
  );
};

/* ---------------- SALES / MY SALES HUB (Sales | Udhaar | Top Items) ---------------- */
export const SalesView: React.FC<{
  invoices: InvoiceRecord[];
  products?: Product[];
  customers?: Customer[];
  khataEntries?: KhataEntry[];
  store?: StoreProfile;
  lang?: UiLang;
  onReceivePayment?: (customerId: string, amountPaise: number, mode?: 'cash' | 'upi') => void;
  onAddCredit?: (customerId: string, amountPaise: number, note?: string) => void;
  onCorrectKhata?: (customerId: string, deltaPaise: number, reason: string) => void;
  onAddCustomer?: (c: { name: string; phone: string; initialBalancePaise?: number }) => string | void;
  onViewInvoice: (inv: InvoiceRecord) => void;
  onNavigate: (s: AppScreen) => void;
}> = ({
  invoices,
  products = [],
  customers = [],
  khataEntries = [],
  store,
  lang = 'hinglish',
  onReceivePayment,
  onAddCredit,
  onCorrectKhata,
  onAddCustomer,
  onViewInvoice,
  onNavigate,
}) => {
  const t = APP_COPY[lang];
  const [activeTab, setActiveTab] = useState<'sales' | 'udhaar' | 'top'>('sales');
  const todayKey = new Date().toISOString().slice(0, 10);
  const todayInvoices = invoices.filter((inv) => inv.createdAt.slice(0, 10) === todayKey);
  const todaySalesPaise = todayInvoices.reduce((s, inv) => s + inv.grandTotalPaise, 0);
  const totalStockValuePaise = products.reduce(
    (s, p) => s + Math.round((p.salePricePaise * Math.max(0, p.stockBaseUnit)) / (p.isLoose ? 1000 : 1)),
    0
  );

  // Last 6 days bar chart
  const days = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (5 - i));
    const key = d.toISOString().slice(0, 10);
    const totalPaise = invoices
      .filter((inv) => inv.createdAt.slice(0, 10) === key)
      .reduce((s, inv) => s + inv.grandTotalPaise, 0);
    return {
      key,
      label: i === 5 ? 'Today' : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
      totalPaise,
    };
  });
  const maxDayPaise = Math.max(1, ...days.map((d) => d.totalPaise));

  // Top & Slow Selling Products
  const soldQtyMap = new Map<string, number>();
  for (const inv of invoices) {
    for (const it of inv.items) {
      const units = it.baseUnit === 'pcs' ? it.qtyBaseUnit : it.qtyBaseUnit / 1000;
      soldQtyMap.set(it.productId, (soldQtyMap.get(it.productId) ?? 0) + units);
    }
  }
  const ranked = products
    .map((p) => ({ product: p, sold: Number((soldQtyMap.get(p.id) ?? 0).toFixed(2)) }))
    .sort((a, b) => b.sold - a.sold);

  return (
    <PageShell
      title={t.more.billsHistory}
      subtitle={`${todayInvoices.length} bills today · ${formatINR(todaySalesPaise, { hideZeroDecimals: true })}`}
      onNavigate={onNavigate}
    >
      {/* Clean 3-Tab Switcher: Sales | Udhaar | Top Items */}
      <div className="mb-4 grid grid-cols-3 gap-1.5 rounded-2xl border border-neutral-200 bg-white p-1.5 shadow-sm">
        <button
          onClick={() => setActiveTab('sales')}
          className={`rounded-xl py-2.5 text-xs font-bold transition ${
            activeTab === 'sales' ? 'bg-[#14532D] text-white shadow-sm' : 'text-neutral-600 hover:bg-neutral-50'
          }`}
        >
          Sales
        </button>
        <button
          onClick={() => setActiveTab('udhaar')}
          className={`rounded-xl py-2.5 text-xs font-bold transition ${
            activeTab === 'udhaar' ? 'bg-[#14532D] text-white shadow-sm' : 'text-neutral-600 hover:bg-neutral-50'
          }`}
        >
          Udhaar
        </button>
        <button
          onClick={() => setActiveTab('top')}
          className={`rounded-xl py-2.5 text-xs font-bold transition ${
            activeTab === 'top' ? 'bg-[#14532D] text-white shadow-sm' : 'text-neutral-600 hover:bg-neutral-50'
          }`}
        >
          Top Items
        </button>
      </div>

      {/* TAB 1: SALES */}
      {activeTab === 'sales' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-neutral-500">Sales of day</p>
                <p className="mt-1 text-3xl font-extrabold text-[#111827]">
                  {formatINR(todaySalesPaise, { hideZeroDecimals: true })}
                </p>
              </div>
              <div className="rounded-xl border border-neutral-200 bg-[#F9FAFB] px-3 py-2 text-right">
                <p className="text-[10px] font-semibold text-neutral-500">Stock Value</p>
                <p className="text-xs font-bold text-[#14532D]">
                  {formatINR(totalStockValuePaise, { hideZeroDecimals: true })}
                </p>
              </div>
            </div>

            {/* Clean 6-Day Bar Chart */}
            <div className="grid grid-cols-6 items-end gap-2 pt-3 border-t border-neutral-100 h-32">
              {days.map((d) => {
                const pct = d.totalPaise > 0 ? Math.max(14, Math.round((d.totalPaise / maxDayPaise) * 100)) : 6;
                return (
                  <div key={d.key} className="flex flex-col items-center justify-end h-full gap-1">
                    <span className="text-[10px] font-bold text-neutral-500">
                      {d.totalPaise > 0 ? formatINR(d.totalPaise, { hideZeroDecimals: true }) : '₹0'}
                    </span>
                    <div
                      className={`w-full max-w-[34px] rounded-t-lg transition-all ${
                        d.totalPaise > 0 ? 'bg-[#14532D]' : 'bg-neutral-200'
                      }`}
                      style={{ height: `${pct}%` }}
                    />
                    <span className="text-[10px] font-medium text-neutral-500 truncate">{d.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bills of the day */}
          <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
            <h3 className="mb-3 text-sm font-bold text-[#111827]">Bills of the day</h3>
            {invoices.length === 0 ? (
              <p className="py-6 text-center text-xs text-neutral-400">No bills yet.</p>
            ) : (
              <div className="divide-y divide-neutral-100">
                {invoices.slice(0, 20).map((inv) => (
                  <div key={inv.id} className="flex items-center justify-between gap-2 py-2.5 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-bold text-neutral-500 shrink-0">
                        {new Date(inv.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false })}
                      </span>
                      <span className="rounded-md bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-bold text-[#14532D] shrink-0">
                        {inv.payments[0]?.mode?.toUpperCase() || 'CASH'}
                      </span>
                      <span className="truncate font-semibold text-[#111827]">
                        {inv.items.length} item{inv.items.length > 1 ? 's' : ''} · {inv.customerName}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-extrabold text-[#111827]">
                        {formatINR(inv.grandTotalPaise, { hideZeroDecimals: true })}
                      </span>
                      <button
                        onClick={() => onViewInvoice(inv)}
                        className="rounded-lg border border-neutral-200 bg-[#F9FAFB] px-2.5 py-1.5 text-[11px] font-bold text-[#14532D]"
                      >
                        <Printer className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: UDHAAR */}
      {activeTab === 'udhaar' && store && onReceivePayment && (
        <div className="-m-4 md:-m-8">
          <CustomersView
            customers={customers}
            khataEntries={khataEntries}
            store={store}
            lang={lang}
            onReceivePayment={onReceivePayment}
            onAddCredit={onAddCredit}
            onCorrectKhata={onCorrectKhata}
            onAddCustomer={onAddCustomer}
            onNavigate={onNavigate}
          />
        </div>
      )}

      {/* TAB 3: TOP ITEMS (Most & Least Selling) */}
      {activeTab === 'top' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
            <h3 className="mb-3 text-sm font-bold text-[#14532D]">Most Selling Products</h3>
            <div className="divide-y divide-neutral-100">
              {ranked.slice(0, 6).map(({ product, sold }) => (
                <div key={product.id} className="flex items-center justify-between py-2.5 text-xs">
                  <span className="font-semibold text-[#111827] truncate pr-2">{product.name}</span>
                  <span className="rounded-md bg-[#ECFDF5] px-2.5 py-1 font-bold text-[#14532D] shrink-0">
                    {sold} sold
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
            <h3 className="mb-3 text-sm font-bold text-[#EA580C]">Slow Moving Products</h3>
            <div className="divide-y divide-neutral-100">
              {[...ranked].reverse().slice(0, 6).map(({ product, sold }) => (
                <div key={product.id} className="flex items-center justify-between py-2.5 text-xs">
                  <span className="font-semibold text-[#111827] truncate pr-2">{product.name}</span>
                  <span className="rounded-md bg-[#FFF7ED] px-2.5 py-1 font-bold text-[#C2410C] shrink-0">
                    {sold} sold
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
};

/* ---------------- SHIFT / DAY END ---------------- */
export const ShiftView: React.FC<{
  invoices: InvoiceRecord[];
  onNavigate: (s: AppScreen) => void;
}> = ({ invoices, onNavigate }) => {
  const [openingCash, setOpeningCash] = useState('2000');
  const [countedCash, setCountedCash] = useState('');
  const cashSalesPaise = invoices.reduce(
    (s, inv) =>
      s +
      inv.payments
        .filter((p) => p.mode === 'cash')
        .reduce((ps, p) => ps + p.amountPaise, 0),
    0
  );
  const upiSalesPaise = invoices.reduce(
    (s, inv) =>
      s +
      inv.payments
        .filter((p) => p.mode === 'upi')
        .reduce((ps, p) => ps + p.amountPaise, 0),
    0
  );
  const expectedPaise = Math.round(Number(openingCash || 0) * 100) + cashSalesPaise;
  const diffPaise =
    countedCash !== '' ? Math.round(Number(countedCash) * 100) - expectedPaise : 0;

  return (
    <PageShell
      title="Cash Shift & Day-End"
      subtitle="Drawer reconciliation & daily payment mode summary"
      onNavigate={onNavigate}
    >
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="rounded-[28px] bg-white p-6 shadow-soft space-y-4">
          <div className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-[#4F6D5F]" />
            <h2 className="text-lg font-extrabold">Drawer Reconciliation</h2>
          </div>
          <div>
            <label className="text-xs font-bold text-neutral-500">Opening Cash (₹)</label>
            <input
              type="number"
              value={openingCash}
              onChange={(e) => setOpeningCash(e.target.value)}
              className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm font-extrabold"
            />
          </div>
          <div className="flex justify-between rounded-xl bg-[#F7F7F5] p-3 text-xs">
            <span className="font-semibold text-neutral-600">+ Cash Sales</span>
            <span className="font-extrabold">{formatINR(cashSalesPaise)}</span>
          </div>
          <div className="flex justify-between rounded-xl bg-[#E4ECE7] p-3 text-sm font-extrabold text-[#4F6D5F]">
            <span>Expected Cash in Drawer</span>
            <span>{formatINR(expectedPaise)}</span>
          </div>
          <div>
            <label className="text-xs font-bold text-neutral-500">Counted Cash (₹)</label>
            <input
              type="number"
              value={countedCash}
              onChange={(e) => setCountedCash(e.target.value)}
              placeholder="Enter physical cash counted"
              className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm font-extrabold"
            />
          </div>
          {countedCash !== '' && (
            <div
              className={`rounded-xl p-3 text-xs font-extrabold ${
                diffPaise === 0
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-amber-50 text-amber-800'
              }`}
            >
              Difference: {formatINR(diffPaise)}{' '}
              {diffPaise === 0 ? '— Drawer Balanced ✓' : '— Note required'}
            </div>
          )}
        </div>

        <div className="rounded-[28px] bg-white p-6 shadow-soft space-y-3">
          <h2 className="text-lg font-extrabold">Today's Mode Breakup</h2>
          <div className="flex justify-between border-b border-neutral-100 py-3 text-sm">
            <span>Cash Collected</span>
            <span className="font-extrabold">{formatINR(cashSalesPaise)}</span>
          </div>
          <div className="flex justify-between border-b border-neutral-100 py-3 text-sm">
            <span>UPI QR Collected</span>
            <span className="font-extrabold">{formatINR(upiSalesPaise)}</span>
          </div>
          <div className="flex justify-between py-3 text-sm">
            <span>Total Bills</span>
            <span className="font-extrabold">{invoices.length}</span>
          </div>
        </div>
      </div>
    </PageShell>
  );
};

/* ---------------- SETTINGS & OWNER CUSTOMIZATION STUDIO ---------------- */
export const SettingsView: React.FC<{
  store: StoreProfile;
  onSaveStore: (next: StoreProfile) => void;
  onSwitchIndustry: (industry: IndustryType) => void;
  onNavigate: (s: AppScreen) => void;
}> = ({ store, onSaveStore, onSwitchIndustry, onNavigate }) => {
  const [draft, setDraft] = useState<StoreProfile>({ ...store, ownerPin: '', cashierPin: '' });
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    const ownerPinHash = draft.ownerPin
      ? await hashSecret(draft.ownerPin)
      : store.ownerPin;
    const cashierPinHash = draft.cashierPin
      ? await hashSecret(draft.cashierPin)
      : store.cashierPin;
    onSaveStore({ ...draft, ownerPin: ownerPinHash, cashierPin: cashierPinHash });
    if (draft.industry !== store.industry) {
      onSwitchIndustry(draft.industry);
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const updateCust = (patch: Partial<StoreProfile['customization']>) =>
    setDraft({ ...draft, customization: { ...draft.customization, ...patch } });

  return (
    <PageShell
      title="Vyapro Customization Studio"
      subtitle="Choose your shop industry, colors, GST/Non-GST billing, invoice fields & online shop"
      onNavigate={onNavigate}
    >
      <div className="space-y-5">
        {/* 1. Industry / Shop Type Switcher */}
        <div className="rounded-[28px] bg-white p-6 shadow-soft">
          <h2 className="text-base font-extrabold mb-1">1. Business / Shop Type</h2>
          <p className="text-xs text-neutral-500 mb-4">
            Vyapro works for any retail business. Switching loads matching sample categories & items.
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {(Object.keys(INDUSTRY_META) as IndustryType[]).map((key) => {
              const meta = INDUSTRY_META[key];
              const active = draft.industry === key;
              return (
                <button
                  key={key}
                  onClick={() => setDraft({ ...draft, industry: key })}
                  className={`flex flex-col items-start rounded-2xl border-2 p-3.5 text-left transition ${
                    active
                      ? 'border-[#141414] bg-neutral-50'
                      : 'border-neutral-200 hover:border-neutral-300'
                  }`}
                >
                  <span className="text-2xl mb-1.5">{meta.emoji}</span>
                  <span className="text-xs font-extrabold">{meta.label}</span>
                  <span className="text-[10px] text-neutral-500 mt-0.5 leading-snug">{meta.desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Brand Colors & Simple Mode */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="rounded-[28px] bg-white p-6 shadow-soft space-y-4">
            <h2 className="text-base font-extrabold">2. App & Invoice Theme</h2>
            <div>
              <p className="text-xs font-bold text-neutral-500 mb-2">POS & Storefront Brand Color</p>
              <div className="flex flex-wrap gap-2">
                {ACCENT_PRESETS.map((c) => (
                  <button
                    key={c.value}
                    onClick={() => updateCust({ accentColor: c.value })}
                    title={c.name}
                    style={{ backgroundColor: c.value }}
                    className={`h-9 w-9 rounded-full transition ${
                      draft.customization.accentColor === c.value
                        ? 'ring-4 ring-offset-2 ring-neutral-900 scale-105'
                        : 'opacity-80 hover:opacity-100'
                    }`}
                  />
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-bold text-neutral-500 mb-2">Invoice / Receipt Header Color</p>
              <div className="flex flex-wrap gap-2">
                {ACCENT_PRESETS.map((c) => (
                  <button
                    key={c.value}
                    onClick={() => updateCust({ invoiceColor: c.value })}
                    title={c.name}
                    style={{ backgroundColor: c.value }}
                    className={`h-9 w-9 rounded-full transition ${
                      draft.customization.invoiceColor === c.value
                        ? 'ring-4 ring-offset-2 ring-neutral-900 scale-105'
                        : 'opacity-80 hover:opacity-100'
                    }`}
                  />
                ))}
              </div>
            </div>
            <label className="flex items-center justify-between rounded-2xl bg-[#F7F7F5] p-3.5 cursor-pointer">
              <div>
                <p className="text-xs font-extrabold">Simple Mode (Rural / Busy Counter)</p>
                <p className="text-[10px] text-neutral-500">Big 3-number dashboard & touch buttons</p>
              </div>
              <input
                type="checkbox"
                checked={draft.customization.simpleMode}
                onChange={(e) => updateCust({ simpleMode: e.target.checked })}
                className="h-5 w-5 accent-[#141414]"
              />
            </label>
            <label className="flex items-center justify-between rounded-2xl bg-[#F7F7F5] p-3.5 cursor-pointer">
              <div>
                <p className="text-xs font-extrabold">Scan Sound (Mall-style Beep)</p>
                <p className="text-[10px] text-neutral-500">Play beep when barcode is scanned</p>
              </div>
              <input
                type="checkbox"
                checked={draft.customization.scanSoundEnabled !== false}
                onChange={(e) => updateCust({ scanSoundEnabled: e.target.checked })}
                className="h-5 w-5 accent-[#14532D]"
              />
            </label>
          </div>

          <div className="rounded-[28px] bg-white p-6 shadow-soft space-y-3">
            <h2 className="text-base font-extrabold">3. Billing & Invoice Fields</h2>
            <div>
              <label className="text-xs font-bold text-neutral-500">Tax Scheme</label>
              <select
                value={draft.gstScheme}
                onChange={(e) =>
                  setDraft({ ...draft, gstScheme: e.target.value as StoreProfile['gstScheme'] })
                }
                className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs font-bold"
              >
                <option value="regular">Regular GST (Tax Invoice with CGST/SGST)</option>
                <option value="composition">Composition (Bill of Supply — No Tax Columns)</option>
                <option value="unregistered">Unregistered / Non-GST Retail Bill</option>
              </select>
            </div>
            {(
              [
                { key: 'showHsnOnInvoice', label: 'Show HSN column' },
                { key: 'showBankOnInvoice', label: 'Show Bank Details box' },
                { key: 'showQrOnInvoice', label: 'Show live UPI QR code' },
                { key: 'showTermsOnInvoice', label: 'Show Terms & Conditions' },
              ] as const
            ).map((opt) => (
              <label
                key={opt.key}
                className="flex items-center justify-between rounded-xl border border-neutral-100 px-3 py-2 text-xs font-bold cursor-pointer"
              >
                <span>{opt.label}</span>
                <input
                  type="checkbox"
                  checked={draft.customization[opt.key]}
                  onChange={(e) => updateCust({ [opt.key]: e.target.checked })}
                  className="h-4 w-4 accent-[#141414]"
                />
              </label>
            ))}
          </div>
        </div>

        {/* 4. Store, Bank & Online Shop Details */}
        <div className="rounded-[28px] bg-white p-6 shadow-soft space-y-4">
          <h2 className="text-base font-extrabold">4. Shop Profile, Bank & Customer Shop Page</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="text-xs font-bold text-neutral-500">Owner Name (Invoice Header)</label>
              <input
                value={draft.ownerName}
                onChange={(e) => setDraft({ ...draft, ownerName: e.target.value })}
                className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-neutral-500">Shop Name</label>
              <input
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-neutral-500">Phone</label>
              <input
                value={draft.phone}
                onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-neutral-500">UPI ID (Live QR)</label>
              <input
                value={draft.upiVpa}
                onChange={(e) => setDraft({ ...draft, upiVpa: e.target.value })}
                className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-neutral-500">GSTIN</label>
              <input
                value={draft.gstin}
                onChange={(e) => setDraft({ ...draft, gstin: e.target.value.toUpperCase() })}
                className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm font-semibold uppercase"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-neutral-500">Online Shop Tagline</label>
              <input
                value={draft.customization.storefrontTagline}
                onChange={(e) => updateCust({ storefrontTagline: e.target.value })}
                className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-neutral-500">
                Shop Owner Password (blank = no password)
              </label>
              <input
                type="password"
                value={draft.ownerPin}
                onChange={(e) => setDraft({ ...draft, ownerPin: e.target.value })}
                placeholder="Set your own owner password"
                className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-neutral-500">
                Cashier Password (blank = no password)
              </label>
              <input
                type="password"
                value={draft.cashierPin}
                onChange={(e) => setDraft({ ...draft, cashierPin: e.target.value })}
                placeholder="Set your own cashier password"
                className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm font-semibold"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-neutral-100">
            <button
              onClick={() => onNavigate('storefront')}
              className="rounded-full bg-[#E4ECE7] px-4 py-2 text-xs font-bold text-[#4F6D5F] hover:brightness-95"
            >
              Preview My Customer Online Shop →
            </button>
            <button
              onClick={handleSave}
              style={{ backgroundColor: draft.customization.accentColor }}
              className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-bold text-white shadow-sm hover:brightness-95"
            >
              <Save className="h-4 w-4" />
              {saved ? 'Saved & Applied ✓' : 'Save Customization'}
            </button>
          </div>
        </div>
      </div>
    </PageShell>
  );
};
