import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  PackagePlus,
  Plus,
  Trash2,
  TrendingUp,
  UserPlus,
} from 'lucide-react';
import {
  calculatePurchaseTotals,
  formatINR,
  PurchaseUnit,
  purchaseUnitToBaseQty,
} from '@kiranaos/shared';
import { APP_COPY, UiLang } from '../lib/i18n';
import {
  AppScreen,
  Product,
  PurchaseLine,
  PurchaseRecord,
  Supplier,
  SupplierLedgerEntry,
} from '../types';

interface SuppliersViewProps {
  suppliers: Supplier[];
  purchases: PurchaseRecord[];
  supplierLedger: SupplierLedgerEntry[];
  products: Product[];
  lang?: UiLang;
  onAddSupplier: (s: { name: string; phone: string; businessName: string; address: string }) => string;
  onConfirmPurchase: (purchase: PurchaseRecord) => boolean;
  onCancelPurchase?: (purchaseId: string) => void;
  onPaySupplier: (supplierId: string, amountPaise: number, mode: 'cash' | 'upi') => void;
  onNavigate: (s: AppScreen) => void;
}

const UNITS: PurchaseUnit[] = ['pcs', 'pkt', 'box', 'kg', 'g', 'l', 'ml'];

export const SuppliersView: React.FC<SuppliersViewProps> = ({
  suppliers,
  purchases,
  supplierLedger,
  products,
  lang = 'hinglish',
  onAddSupplier,
  onConfirmPurchase,
  onCancelPurchase,
  onPaySupplier,
  onNavigate,
}) => {
  const t = APP_COPY[lang];
  const [tab, setTab] = useState<'purchase' | 'suppliers' | 'reports'>('purchase');

  // Add Supplier Form
  const [showAddSup, setShowAddSup] = useState(false);
  const [supName, setSupName] = useState('');
  const [supPhone, setSupPhone] = useState('');
  const [supBiz, setSupBiz] = useState('');
  const [supAddr, setSupAddr] = useState('');

  // Purchase Entry Form
  const [selectedSupId, setSelectedSupId] = useState(suppliers[0]?.id ?? '');
  const [supplierInvoiceNo, setSupplierInvoiceNo] = useState('');
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().slice(0, 10));
  const [draftLines, setDraftLines] = useState<
    { id: string; productId: string; qty: string; unit: PurchaseUnit; priceRupees: string; packSize?: number; batchNo?: string; expiryDate?: string }[]
  >([]);
  const [addProdId, setAddProdId] = useState(products[0]?.id ?? '');
  const [addQty, setAddQty] = useState('10');
  const [addUnit, setAddUnit] = useState<PurchaseUnit>('pcs');
  const [addPrice, setAddPrice] = useState('50');
  const [addPackSize, setAddPackSize] = useState('12');
  const [addBatchNo, setAddBatchNo] = useState('');
  const [addExpiryDate, setAddExpiryDate] = useState('');
  const [payMode, setPayMode] = useState<'cash' | 'upi' | 'credit'>('credit');
  const [paidNowRupees, setPaidNowRupees] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Supplier Khata Detail
  const [activeSupId, setActiveSupId] = useState(suppliers[0]?.id ?? '');
  const [supPayRupees, setSupPayRupees] = useState('');
  const [supPayMode, setSupPayMode] = useState<'cash' | 'upi'>('cash');

  const activeSupplier = suppliers.find((s) => s.id === activeSupId) ?? suppliers[0];
  const activeLedger = supplierLedger.filter((l) => l.supplierId === activeSupplier?.id);

  const purchaseCalc = useMemo(() => {
    const lineInputs = draftLines.map((l) => ({
      qty: Number(l.qty) || 0,
      purchasePricePaise: Math.round((Number(l.priceRupees) || 0) * 100),
    }));
    const paidPaise =
      payMode === 'credit'
        ? Math.round((Number(paidNowRupees) || 0) * 100)
        : lineInputs.reduce((s, l) => s + Math.round(l.qty * l.purchasePricePaise), 0);
    return calculatePurchaseTotals(lineInputs, paidPaise);
  }, [draftLines, payMode, paidNowRupees]);

  // Reports calculations
  const todayKey = new Date().toISOString().slice(0, 10);
  const monthKey = new Date().toISOString().slice(0, 7);
  const todayPurchasesPaise = purchases
    .filter((p) => p.createdAt.slice(0, 10) === todayKey)
    .reduce((s, p) => s + p.totalPaise, 0);
  const monthPurchasesPaise = purchases
    .filter((p) => p.createdAt.startsWith(monthKey))
    .reduce((s, p) => s + p.totalPaise, 0);
  const totalOutstandingPaise = suppliers.reduce((s, sup) => s + sup.balancePaise, 0);

  const handleAddLine = () => {
    const prod = products.find((p) => p.id === addProdId);
    if (!prod) return;
    const qtyNum = Number(addQty) || 0;
    const priceNum = Number(addPrice) || 0;
    if (qtyNum <= 0 || priceNum <= 0) return;

    setDraftLines((prev) => [
      ...prev,
      {
        id: `pl-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        productId: prod.id,
        qty: String(qtyNum),
        unit: addUnit,
        priceRupees: String(priceNum),
        packSize: addUnit === 'box' ? Math.max(1, Number(addPackSize) || 12) : undefined,
        batchNo: addBatchNo.trim() || undefined,
        expiryDate: addExpiryDate.trim() || undefined,
      },
    ]);
    setAddBatchNo('');
    setAddExpiryDate('');
  };

  const handleSubmitPurchase = () => {
    if (submitting || draftLines.length === 0) return;
    const supplier = suppliers.find((s) => s.id === selectedSupId) ?? suppliers[0];
    if (!supplier) {
      setFeedback('Please add and select a supplier first.');
      return;
    }
    setSubmitting(true);
    const idempotencyKey = `pur-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const items: PurchaseLine[] = draftLines.map((dl, idx) => {
      const prod = products.find((p) => p.id === dl.productId)!;
      const qty = Number(dl.qty) || 0;
      const pricePaise = Math.round((Number(dl.priceRupees) || 0) * 100);
      return {
        id: dl.id,
        productId: prod.id,
        productName: prod.name,
        qty,
        unit: dl.unit,
        packSize: dl.packSize,
        baseQtyAdded: purchaseUnitToBaseQty(qty, dl.unit, prod.baseUnit, dl.packSize),
        purchasePricePaise: pricePaise,
        lineTotalPaise: purchaseCalc.lineTotalsPaise[idx] ?? 0,
        batchNo: dl.batchNo,
        expiryDate: dl.expiryDate,
      };
    });

    const record: PurchaseRecord = {
      id: idempotencyKey,
      purchaseNo: `PUR-${purchases.length + 1}`,
      supplierInvoiceNo: supplierInvoiceNo.trim() || undefined,
      purchaseDate: purchaseDate || new Date().toISOString().slice(0, 10),
      status: 'active',
      supplierId: supplier.id,
      supplierName: supplier.businessName || supplier.name,
      items,
      totalPaise: purchaseCalc.totalPaise,
      paidPaise: purchaseCalc.paidPaise,
      balancePaise: purchaseCalc.balancePaise,
      paymentMode: payMode,
      idempotencyKey,
      createdAt: new Date().toISOString(),
    };

    const ok = onConfirmPurchase(record);
    if (ok) {
      setDraftLines([]);
      setPaidNowRupees('');
      setSupplierInvoiceNo('');
      setFeedback(`Purchase ${record.purchaseNo} saved & stock updated.`);
    }
    setSubmitting(false);
  };

  return (
    <div className="mx-auto max-w-5xl p-4 md:p-8 text-[#111827] space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('more')}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-neutral-200 bg-white shadow-sm hover:bg-neutral-50"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-xl font-bold tracking-tight">{t.more.suppliers}</h1>
            <p className="text-xs text-neutral-500">{t.more.suppliersDesc}</p>
          </div>
        </div>

        <button
          onClick={() => {
            setTab('suppliers');
            setShowAddSup(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#14532D] px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#166534]"
        >
          <UserPlus className="h-4 w-4" />
          <span>+ Add Supplier</span>
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-xl border border-neutral-200 bg-white p-3.5 shadow-sm">
          <p className="text-[11px] font-semibold text-neutral-500">Today Purchases</p>
          <p className="mt-1 text-base sm:text-lg font-bold text-[#111827]">
            {formatINR(todayPurchasesPaise, { hideZeroDecimals: true })}
          </p>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-3.5 shadow-sm">
          <p className="text-[11px] font-semibold text-neutral-500">This Month</p>
          <p className="mt-1 text-base sm:text-lg font-bold text-[#14532D]">
            {formatINR(monthPurchasesPaise, { hideZeroDecimals: true })}
          </p>
        </div>
        <div className="rounded-xl border border-[#EA580C]/30 bg-[#FFF7ED] p-3.5 shadow-sm">
          <p className="text-[11px] font-semibold text-[#C2410C]">Supplier Due</p>
          <p className="mt-1 text-base sm:text-lg font-bold text-[#EA580C]">
            {formatINR(totalOutstandingPaise, { hideZeroDecimals: true })}
          </p>
        </div>
      </div>

      {/* 3 Clean Tabs */}
      <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-neutral-200 bg-white p-1">
        {(
          [
            { id: 'purchase', label: '+ New Purchase' },
            { id: 'suppliers', label: 'Supplier Khata' },
            { id: 'reports', label: 'Reports' },
          ] as const
        ).map((tb) => (
          <button
            key={tb.id}
            onClick={() => setTab(tb.id)}
            className={`rounded-lg py-2.5 text-xs font-bold transition ${
              tab === tb.id ? 'bg-[#14532D] text-white' : 'text-neutral-600 hover:bg-neutral-50'
            }`}
          >
            {tb.label}
          </button>
        ))}
      </div>

      {feedback && (
        <div className="flex items-center justify-between rounded-xl border border-[#14532D]/30 bg-[#ECFDF5] px-4 py-3 text-xs font-bold text-[#14532D]">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" /> {feedback}
          </span>
          <button onClick={() => setFeedback(null)} className="text-[11px] underline">
            Dismiss
          </button>
        </div>
      )}

      {/* TAB 1: NEW PURCHASE ENTRY */}
      {tab === 'purchase' && (
        <div className="space-y-4">
          {suppliers.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-neutral-200 bg-white p-8 text-center">
              <Building2 className="mx-auto h-8 w-8 text-neutral-300 mb-2" />
              <p className="text-sm font-bold">No suppliers added yet.</p>
              <p className="mt-1 text-xs text-neutral-500">Add a wholesaler/supplier first to record purchases.</p>
              <button
                onClick={() => {
                  setTab('suppliers');
                  setShowAddSup(true);
                }}
                className="mt-4 rounded-xl bg-[#14532D] px-4 py-2.5 text-xs font-bold text-white"
              >
                + Add First Supplier
              </button>
            </div>
          ) : (
            <div className="rounded-2xl border border-neutral-200 bg-white p-4 md:p-5 shadow-sm space-y-4">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <div>
                  <label className="text-xs font-bold text-neutral-600">Select Supplier</label>
                  <select
                    value={selectedSupId || suppliers[0]?.id}
                    onChange={(e) => setSelectedSupId(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-neutral-200 bg-[#F9FAFB] px-3 py-2.5 text-xs font-bold focus:border-[#14532D] focus:outline-none"
                  >
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.businessName || s.name} ({s.phone})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-neutral-600">Supplier Bill / Invoice No</label>
                  <input
                    value={supplierInvoiceNo}
                    onChange={(e) => setSupplierInvoiceNo(e.target.value)}
                    placeholder="e.g. INV-204"
                    className="mt-1 w-full rounded-xl border border-neutral-200 bg-[#F9FAFB] px-3 py-2.5 text-xs font-bold focus:border-[#14532D] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-neutral-600">Purchase Date</label>
                  <input
                    type="date"
                    value={purchaseDate}
                    onChange={(e) => setPurchaseDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-neutral-200 bg-[#F9FAFB] px-3 py-2.5 text-xs font-bold focus:border-[#14532D] focus:outline-none"
                  />
                </div>
              </div>

              {/* Add Product Line */}
              <div className="rounded-xl border border-neutral-200 bg-[#F9FAFB] p-3.5 space-y-2.5">
                <p className="text-xs font-bold text-[#111827]">Add Purchased Item</p>
                {products.length === 0 ? (
                  <p className="text-xs text-neutral-500">
                    Add products in Stock first so purchase quantities can update your inventory.
                  </p>
                ) : (
                  <div className="space-y-2">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                      <select
                        value={addProdId || products[0]?.id}
                        onChange={(e) => {
                          setAddProdId(e.target.value);
                          const pr = products.find((x) => x.id === e.target.value);
                          if (pr) setAddPrice(String(Math.round((pr.costPricePaise || pr.salePricePaise) / 100)));
                        }}
                        className="sm:col-span-5 rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-xs font-semibold"
                      >
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        value={addQty}
                        onChange={(e) => setAddQty(e.target.value)}
                        placeholder="Qty"
                        className="sm:col-span-2 rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-xs font-bold"
                      />
                      <select
                        value={addUnit}
                        onChange={(e) => setAddUnit(e.target.value as PurchaseUnit)}
                        className="sm:col-span-2 rounded-xl border border-neutral-200 bg-white px-2.5 py-2.5 text-xs font-bold"
                      >
                        {UNITS.map((u) => (
                          <option key={u} value={u}>
                            {u}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        value={addPrice}
                        onChange={(e) => setAddPrice(e.target.value)}
                        placeholder="Buy ₹"
                        className="sm:col-span-2 rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-xs font-bold"
                      />
                      <button
                        type="button"
                        onClick={handleAddLine}
                        className="sm:col-span-1 flex items-center justify-center rounded-xl bg-[#14532D] py-2.5 text-xs font-bold text-white"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {addUnit === 'box' && (
                        <input
                          type="number"
                          value={addPackSize}
                          onChange={(e) => setAddPackSize(e.target.value)}
                          placeholder="Pcs per box (e.g. 12)"
                          className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold"
                        />
                      )}
                      <input
                        value={addBatchNo}
                        onChange={(e) => setAddBatchNo(e.target.value)}
                        placeholder="Batch No (optional)"
                        className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold"
                      />
                      <input
                        type="date"
                        value={addExpiryDate}
                        onChange={(e) => setAddExpiryDate(e.target.value)}
                        aria-label="Expiry Date"
                        className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Added Lines */}
              {draftLines.length > 0 && (
                <div className="divide-y divide-neutral-100 rounded-xl border border-neutral-200">
                  {draftLines.map((dl, idx) => {
                    const pr = products.find((p) => p.id === dl.productId);
                    return (
                      <div key={dl.id} className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs">
                        <div className="min-w-0">
                          <p className="truncate font-bold text-[#111827]">{pr?.name}</p>
                          <p className="text-[11px] text-neutral-500">
                            {dl.qty} {dl.unit} × ₹{dl.priceRupees}
                          </p>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="font-bold text-[#111827]">
                            {formatINR(purchaseCalc.lineTotalsPaise[idx] ?? 0, { hideZeroDecimals: true })}
                          </span>
                          <button
                            onClick={() => setDraftLines((prev) => prev.filter((x) => x.id !== dl.id))}
                            className="text-neutral-400 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Payment & Confirm */}
              <div className="rounded-xl border border-neutral-200 bg-[#F9FAFB] p-4 space-y-3">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-bold text-neutral-600">Total Purchase</span>
                  <span className="text-xl font-bold text-[#14532D]">
                    {formatINR(purchaseCalc.totalPaise, { hideZeroDecimals: true })}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {(['cash', 'upi', 'credit'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setPayMode(m)}
                      className={`rounded-lg border py-2 text-xs font-bold uppercase ${
                        payMode === m
                          ? 'border-[#14532D] bg-[#14532D] text-white'
                          : 'border-neutral-200 bg-white text-neutral-600'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>

                {payMode === 'credit' && (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <input
                      type="number"
                      value={paidNowRupees}
                      onChange={(e) => setPaidNowRupees(e.target.value)}
                      placeholder="Paid now ₹ (0 for full credit)"
                      className="flex-1 min-w-[180px] rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs font-bold"
                    />
                    <span className="text-xs font-bold text-[#EA580C]">
                      Remaining Due: {formatINR(purchaseCalc.balancePaise, { hideZeroDecimals: true })}
                    </span>
                  </div>
                )}

                <button
                  disabled={draftLines.length === 0 || submitting}
                  onClick={handleSubmitPurchase}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#14532D] py-3 text-xs font-bold text-white shadow-sm hover:bg-[#166534] disabled:opacity-40"
                >
                  <PackagePlus className="h-4 w-4" />
                  <span>Confirm Purchase &amp; Update Stock</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SUPPLIERS & SUPPLIER KHATA */}
      {tab === 'suppliers' && (
        <div className="space-y-4">
          {showAddSup && (
            <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm space-y-3">
              <p className="text-sm font-bold">Add New Supplier</p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <input
                  value={supName}
                  onChange={(e) => setSupName(e.target.value)}
                  placeholder="Supplier Name (e.g. Mahesh)"
                  className="rounded-xl border border-neutral-200 px-3 py-2.5 text-xs font-semibold"
                />
                <input
                  type="tel"
                  maxLength={10}
                  value={supPhone}
                  onChange={(e) => setSupPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="Phone Number (10 digits)"
                  className="rounded-xl border border-neutral-200 px-3 py-2.5 text-xs font-semibold"
                />
                <input
                  value={supBiz}
                  onChange={(e) => setSupBiz(e.target.value)}
                  placeholder="Business / Agency Name"
                  className="rounded-xl border border-neutral-200 px-3 py-2.5 text-xs font-semibold"
                />
                <input
                  value={supAddr}
                  onChange={(e) => setSupAddr(e.target.value)}
                  placeholder="Address / Market"
                  className="rounded-xl border border-neutral-200 px-3 py-2.5 text-xs font-semibold"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowAddSup(false)}
                  className="rounded-xl border border-neutral-200 px-4 py-2 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (!supName.trim()) return;
                    const id = onAddSupplier({
                      name: supName.trim(),
                      phone: supPhone.trim(),
                      businessName: supBiz.trim() || supName.trim(),
                      address: supAddr.trim(),
                    });
                    setActiveSupId(id);
                    setSelectedSupId(id);
                    setSupName('');
                    setSupPhone('');
                    setSupBiz('');
                    setSupAddr('');
                    setShowAddSup(false);
                  }}
                  className="rounded-xl bg-[#14532D] px-5 py-2 text-xs font-bold text-white"
                >
                  Save Supplier
                </button>
              </div>
            </div>
          )}

          {suppliers.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-neutral-200 bg-white p-8 text-center text-xs text-neutral-400">
              No suppliers added yet. Tap &quot;+ Add Supplier&quot; above.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="space-y-2 lg:col-span-5">
                {suppliers.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setActiveSupId(s.id)}
                    className={`flex w-full items-center justify-between rounded-xl border bg-white p-3.5 text-left transition ${
                      activeSupplier?.id === s.id
                        ? 'border-[#14532D] ring-1 ring-[#14532D]'
                        : 'border-neutral-200 hover:bg-neutral-50'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <p className="truncate text-sm font-bold text-[#111827]">{s.businessName || s.name}</p>
                      <p className="text-[11px] text-neutral-500">
                        {s.name} · {s.phone || 'No phone'}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className={`text-sm font-bold ${s.balancePaise > 0 ? 'text-[#EA580C]' : 'text-[#14532D]'}`}>
                        {formatINR(s.balancePaise, { hideZeroDecimals: true })}
                      </p>
                      <p className="text-[10px] text-neutral-400">Due</p>
                    </div>
                  </button>
                ))}
              </div>

              {activeSupplier && (
                <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm lg:col-span-7 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-neutral-100 pb-3">
                    <div>
                      <h2 className="text-base font-bold">{activeSupplier.businessName || activeSupplier.name}</h2>
                      <p className="text-xs text-neutral-500">
                        {activeSupplier.name} · {activeSupplier.phone} {activeSupplier.address ? `· ${activeSupplier.address}` : ''}
                      </p>
                    </div>
                    <span className="rounded-lg bg-[#F9FAFB] border border-neutral-200 px-2.5 py-1 text-xs font-bold">
                      Total Purchased: {formatINR(activeSupplier.totalPurchasesPaise, { hideZeroDecimals: true })}
                    </span>
                  </div>

                  {/* Pay Supplier */}
                  <div className="rounded-xl border border-neutral-200 bg-[#F9FAFB] p-4 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-neutral-500">Outstanding Balance</p>
                        <p className={`text-xl font-bold ${activeSupplier.balancePaise > 0 ? 'text-[#EA580C]' : 'text-[#14532D]'}`}>
                          {formatINR(activeSupplier.balancePaise, { hideZeroDecimals: true })}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        {(['cash', 'upi'] as const).map((m) => (
                          <button
                            key={m}
                            onClick={() => setSupPayMode(m)}
                            className={`rounded-lg border px-3 py-1 text-[11px] font-bold uppercase ${
                              supPayMode === m ? 'border-[#14532D] bg-[#14532D] text-white' : 'bg-white border-neutral-200'
                            }`}
                          >
                            {m}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="number"
                        value={supPayRupees}
                        onChange={(e) => setSupPayRupees(e.target.value)}
                        placeholder="Pay ₹ amount"
                        className="flex-1 rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs font-bold"
                      />
                      <button
                        onClick={() => {
                          const paise = Math.round((Number(supPayRupees) || 0) * 100);
                          if (paise <= 0) return;
                          onPaySupplier(activeSupplier.id, paise, supPayMode);
                          setSupPayRupees('');
                        }}
                        className="rounded-xl bg-[#14532D] px-4 py-2 text-xs font-bold text-white"
                      >
                        Pay Supplier
                      </button>
                    </div>
                  </div>

                  {/* Supplier Ledger */}
                  <div>
                    <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-neutral-500">
                      Supplier Ledger
                    </h3>
                    <div className="space-y-2">
                      {activeLedger.length === 0 ? (
                        <p className="text-xs text-neutral-400">No transactions yet.</p>
                      ) : (
                        activeLedger.map((entry) => (
                          <div
                            key={entry.id}
                            className="flex items-center justify-between rounded-xl border border-neutral-100 px-3.5 py-2.5 text-xs"
                          >
                            <div>
                              <p className="font-semibold">{entry.note}</p>
                              <p className="text-[11px] text-neutral-400">
                                {new Date(entry.createdAt).toLocaleString('en-IN')} · {entry.mode.toUpperCase()}
                              </p>
                            </div>
                            <span className={`font-bold ${entry.type === 'payment' ? 'text-[#14532D]' : 'text-[#EA580C]'}`}>
                              {entry.type === 'payment' ? '-' : '+'} {formatINR(entry.amountPaise, { hideZeroDecimals: true })}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SUPPLIER-WISE PURCHASE REPORTS */}
      {tab === 'reports' && (
        <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-[#14532D]" />
            <h2 className="text-sm font-bold">Supplier-Wise Purchase History</h2>
          </div>
          {purchases.length === 0 ? (
            <p className="py-6 text-center text-xs text-neutral-400">No purchases recorded yet.</p>
          ) : (
            <div className="divide-y divide-neutral-100">
              {purchases.map((p) => (
                <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className={`font-bold ${p.status === 'cancelled' ? 'line-through text-neutral-400' : 'text-[#111827]'}`}>
                        {p.purchaseNo} {p.supplierInvoiceNo ? `(${p.supplierInvoiceNo})` : ''} · {p.supplierName}
                      </p>
                      {p.status === 'cancelled' && (
                        <span className="rounded bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-700">
                          Cancelled
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-neutral-500">
                      {p.purchaseDate || new Date(p.createdAt).toLocaleDateString('en-IN')} · {p.items.length} item(s) · {p.paymentMode.toUpperCase()}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className={`font-bold ${p.status === 'cancelled' ? 'line-through text-neutral-400' : 'text-[#111827]'}`}>
                        {formatINR(p.totalPaise, { hideZeroDecimals: true })}
                      </p>
                      <p className={`text-[11px] font-semibold ${p.balancePaise > 0 && p.status !== 'cancelled' ? 'text-[#EA580C]' : 'text-[#14532D]'}`}>
                        {p.status === 'cancelled'
                          ? 'Reversed'
                          : p.balancePaise > 0
                            ? `Due ${formatINR(p.balancePaise, { hideZeroDecimals: true })}`
                            : 'Paid'}
                      </p>
                    </div>
                    {onCancelPurchase && p.status !== 'cancelled' && (
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Cancel ${p.purchaseNo}? Stock and supplier balance will be reversed.`)) {
                            onCancelPurchase(p.id);
                          }
                        }}
                        className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] font-bold text-red-700 hover:bg-red-100"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
