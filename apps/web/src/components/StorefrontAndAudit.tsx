import React, { useState } from 'react';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  X,
} from 'lucide-react';
import { formatINR } from '@kiranaos/shared';
import { AppScreen, AuditLogEntry, Product, StoreProfile } from '../types';

/* ---------------- CUSTOMER-FACING STOREFRONT (CUSTOMIZED BY OWNER) ---------------- */
export const StorefrontView: React.FC<{
  store: StoreProfile;
  products: Product[];
  onNavigate: (s: AppScreen) => void;
}> = ({ store, products, onNavigate }) => {
  const accent = store.customization.accentColor;
  const [bag, setBag] = useState<Record<string, number>>({});
  const [fulfillment, setFulfillment] = useState<'delivery' | 'pickup'>('delivery');

  const bagItems = Object.entries(bag)
    .filter(([, q]) => q > 0)
    .map(([id, qty]) => ({ product: products.find((p) => p.id === id)!, qty }))
    .filter((x) => x.product);

  const totalPaise = bagItems.reduce((s, item) => s + item.product.salePricePaise * item.qty, 0);

  const placeWhatsAppOrder = () => {
    const lines = [
      `Hello *${store.name}*! I'd like to place an order via Vyapro:`,
      `Mode: ${fulfillment === 'delivery' ? 'Home Delivery' : 'Store Pickup'}`,
      `---`,
      ...bagItems.map(
        (b) => `${b.product.name} × ${b.qty} = ${formatINR(b.product.salePricePaise * b.qty)}`
      ),
      `---`,
      `*Total: ${formatINR(totalPaise)}*`,
    ].join('\n');
    window.open(`https://wa.me/91${store.phone}?text=${encodeURIComponent(lines)}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#141414]">
      {/* Owner-customized storefront banner */}
      <div style={{ backgroundColor: accent }} className="text-white px-4 py-6 md:px-8">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate('dashboard')}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 hover:bg-white/30"
              title="Back to Owner Dashboard"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold mb-1">
                <Store className="h-3 w-3" /> Customer Shop Page Preview · Live Inventory
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight">{store.name}</h1>
              <p className="text-xs text-white/85">{store.customization.storefrontTagline}</p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('settings')}
            className="hidden sm:inline-flex rounded-full bg-white px-4 py-2 text-xs font-bold text-[#141414] shadow"
          >
            Customize Page
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-4xl p-4 md:p-8">
        {/* Pickup vs Delivery toggle */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-full bg-white p-1 shadow-card">
            <button
              onClick={() => setFulfillment('delivery')}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                fulfillment === 'delivery' ? 'bg-[#141414] text-white' : 'text-neutral-600'
              }`}
            >
              🛵 Home Delivery
            </button>
            <button
              onClick={() => setFulfillment('pickup')}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                fulfillment === 'pickup' ? 'bg-[#141414] text-white' : 'text-neutral-600'
              }`}
            >
              🏪 Store Pickup
            </button>
          </div>
          <span className="text-xs font-semibold text-neutral-500">
            Min. order: {formatINR(store.customization.minOrderPaise, { hideZeroDecimals: true })} · UPI: {store.upiVpa}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {products.map((p) => {
            const qty = bag[p.id] ?? 0;
            return (
              <div key={p.id} className="flex flex-col rounded-3xl bg-white p-4 shadow-card">
                <div
                  style={{ backgroundColor: p.bgColor }}
                  className="mb-3 flex h-28 items-center justify-center rounded-2xl text-5xl"
                >
                  {p.emoji}
                </div>
                <h3 className="text-sm font-extrabold">{p.name}</h3>
                <p className="text-[11px] text-neutral-400">{p.nameLocal}</p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-base font-extrabold">
                    {formatINR(p.salePricePaise, { hideZeroDecimals: true })}
                  </span>
                  {qty === 0 ? (
                    <button
                      onClick={() => setBag((b) => ({ ...b, [p.id]: 1 }))}
                      style={{ backgroundColor: accent }}
                      className="rounded-full px-4 py-1.5 text-xs font-bold text-white"
                    >
                      + Add
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 rounded-full bg-neutral-100 px-2 py-1">
                      <button onClick={() => setBag((b) => ({ ...b, [p.id]: Math.max(0, qty - 1) }))}>
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="text-xs font-extrabold">{qty}</span>
                      <button onClick={() => setBag((b) => ({ ...b, [p.id]: qty + 1 }))}>
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Floating WhatsApp Order Bar */}
      {bagItems.length > 0 && (
        <div className="fixed bottom-5 left-1/2 z-40 flex w-[92%] max-w-md -translate-x-1/2 items-center justify-between rounded-full bg-[#141414] px-5 py-3 text-white shadow-2xl">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-emerald-400" />
            <div>
              <p className="text-xs font-extrabold">{bagItems.length} items</p>
              <p className="text-[11px] text-neutral-300">{formatINR(totalPaise)}</p>
            </div>
          </div>
          <button
            onClick={placeWhatsAppOrder}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-600"
          >
            <MessageCircle className="h-4 w-4" /> Order on WhatsApp
          </button>
        </div>
      )}
    </div>
  );
};

/* ---------------- ANTI-LEAKAGE AUDIT LOG ---------------- */
export const AuditLogView: React.FC<{
  logs: AuditLogEntry[];
  onNavigate: (s: AppScreen) => void;
}> = ({ logs, onNavigate }) => (
  <div className="min-h-screen bg-[#EEEDE8] p-4 md:p-8 text-[#1A1C1A]">
    <div className="mx-auto max-w-4xl">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('dashboard')}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-card"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-2xl font-extrabold">Anti-Leakage Audit Log</h1>
            <p className="text-xs text-neutral-500">
              Every bill, discount, voice order & settings change tracked per staff
            </p>
          </div>
        </div>
        <button
          onClick={() => onNavigate('pos')}
          className="rounded-full bg-[#141414] px-4 py-2 text-xs font-bold text-white"
        >
          Back to POS
        </button>
      </div>

      <div className="space-y-2.5">
        {logs.map((log) => (
          <div
            key={log.id}
            className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-card"
          >
            <div className="flex items-center gap-3">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full ${
                  log.severity === 'warn'
                    ? 'bg-amber-100 text-amber-700'
                    : 'bg-[#E4ECE7] text-[#4F6D5F]'
                }`}
              >
                {log.severity === 'warn' ? (
                  <ShieldAlert className="h-5 w-5" />
                ) : (
                  <ShieldCheck className="h-5 w-5" />
                )}
              </div>
              <div>
                <p className="text-sm font-bold">{log.summary}</p>
                <p className="text-[11px] text-neutral-400">
                  {log.actor} · {new Date(log.createdAt).toLocaleString('en-IN')}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-[10px] font-bold text-neutral-600">
              {log.action.replace('_', ' ')}
            </span>
          </div>
        ))}
      </div>
    </div>
  </div>
);

/* ---------------- AI PHOTO-TO-STOCK SCANNER MODAL ---------------- */
export const PhotoStockModal: React.FC<{
  products: Product[];
  onCommitStock: (updates: { productId: string; addQty: number }[]) => void;
  onClose: () => void;
}> = ({ products, onCommitStock, onClose }) => {
  const [scanned, setScanned] = useState(false);
  const [fileName, setFileName] = useState('');

  const previewItems = products.slice(0, 3).map((p, i) => ({
    product: p,
    addQty: p.isLoose ? 10000 : (i + 1) * 12,
    costPaise: p.costPricePaise,
  }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold text-[#4227A8]">
              <Sparkles className="h-3 w-3" /> AI Photo-to-Stock (Parchi OCR)
            </span>
            <h3 className="mt-1.5 text-lg font-extrabold">Scan Supplier Bill</h3>
            <p className="text-xs text-neutral-500">
              Take a photo of a distributor bill to preview & update stock safely.
            </p>
          </div>
          <button onClick={onClose} className="rounded-full p-1 hover:bg-neutral-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-neutral-300 bg-neutral-50 p-6 text-center hover:border-[#4F6D5F]">
          <Camera className="mb-2 h-8 w-8 text-neutral-400" />
          <span className="text-xs font-bold text-[#141414]">
            {fileName || 'Upload / Capture Distributor Invoice Photo'}
          </span>
          <span className="mt-0.5 text-[10px] text-neutral-400">JPG, PNG · Always asks approval before updating</span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                setFileName(f.name);
                setScanned(true);
              }
            }}
          />
        </label>

        {!scanned && (
          <button
            onClick={() => {
              setFileName('sample_distributor_bill.jpg');
              setScanned(true);
            }}
            className="mt-3 w-full rounded-full border border-neutral-200 py-2 text-xs font-bold text-neutral-700 hover:bg-neutral-50"
          >
            Simulate Demo Bill Scan →
          </button>
        )}

        {scanned && (
          <div className="mt-4 space-y-2 rounded-2xl bg-[#E4ECE7]/60 p-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#4F6D5F]">
              <CheckCircle2 className="h-4 w-4" /> Extracted {previewItems.length} items — Please Confirm:
            </div>
            {previewItems.map((it) => (
              <div
                key={it.product.id}
                className="flex items-center justify-between rounded-xl bg-white px-3 py-2 text-xs"
              >
                <span className="font-bold">
                  {it.product.emoji} {it.product.name}
                </span>
                <span className="font-extrabold text-emerald-700">
                  +{it.product.isLoose ? `${it.addQty / 1000} kg` : `${it.addQty} ${it.product.saleUnit}`}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="mt-5 flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 rounded-full border border-neutral-200 py-2.5 text-xs font-bold"
          >
            Cancel
          </button>
          <button
            disabled={!scanned}
            onClick={() => {
              onCommitStock(
                previewItems.map((i) => ({ productId: i.product.id, addQty: i.addQty }))
              );
              onClose();
            }}
            className="flex-1 rounded-full bg-[#4F6D5F] py-2.5 text-xs font-bold text-white disabled:opacity-40"
          >
            Confirm & Add Stock
          </button>
        </div>
      </div>
    </div>
  );
};
