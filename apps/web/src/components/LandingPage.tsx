import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  Globe,
  Mic,
  Package,
  Plus,
  ReceiptText,
  ScanBarcode,
  Shirt,
  ShoppingBag,
  Stethoscope,
  Store,
  WifiOff,
} from 'lucide-react';
import { LANDING_COPY, LANG_LABELS, UiLang } from '../lib/i18n';

interface LandingPageProps {
  lang: UiLang;
  onChangeLang: (l: UiLang) => void;
  onGoLogin: () => void;
  onGoNewShop: () => void;
}

const FEATURE_ICONS = {
  billing: ReceiptText,
  voice: Mic,
  khata: BookOpen,
  stock: Package,
  offline: WifiOff,
};

const SHOP_ICONS = {
  kirana: ShoppingBag,
  medical: Stethoscope,
  general: Store,
  electronics: Cpu,
  garments: Shirt,
};

export const LandingPage: React.FC<LandingPageProps> = ({
  lang,
  onChangeLang,
  onGoLogin,
  onGoNewShop,
}) => {
  const t = LANDING_COPY[lang];
  const [previewTab, setPreviewTab] = useState<'billing' | 'khata' | 'stock'>('billing');

  return (
    <div className="min-h-screen bg-white text-[#111827] antialiased">
      {/* 1. NAVIGATION BAR */}
      <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 md:px-8">
          <div className="flex items-center gap-2.5">
            <img
              src="/vyapro-logo.jpg"
              alt="Vyapro"
              className="h-9 w-9 rounded-lg object-cover border border-neutral-200 bg-white"
            />
            <span className="text-lg font-bold tracking-tight text-[#111827]">Vyapro</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-[#F9FAFB] px-2.5 py-1.5">
              <Globe className="h-3.5 w-3.5 text-neutral-500" />
              <select
                value={lang}
                onChange={(e) => onChangeLang(e.target.value as UiLang)}
                aria-label="Select Language"
                className="bg-transparent text-xs font-semibold text-[#111827] focus:outline-none cursor-pointer"
              >
                {LANG_LABELS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={onGoLogin}
              className="min-h-[38px] rounded-lg border border-neutral-200 bg-white px-4 py-1.5 text-xs font-bold text-[#111827] transition hover:bg-neutral-50"
            >
              {t.nav.login}
            </button>
          </div>
        </div>
      </header>

      {/* 2. SIMPLE, POWERFUL HERO SECTION */}
      <section className="mx-auto max-w-4xl px-4 pt-10 pb-10 text-center md:px-8 md:pt-16 md:pb-12">
        <h1 className="text-3xl font-bold tracking-tight text-[#111827] sm:text-4xl lg:text-5xl">
          {t.heroTitle}
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-neutral-600 sm:text-base">
          {t.heroSub}
        </p>

        <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
          <button
            onClick={onGoNewShop}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#14532D] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#166534]"
          >
            <span>{t.ctaPrimary}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            onClick={onGoLogin}
            className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-neutral-300 bg-white px-6 py-3 text-sm font-bold text-[#111827] transition hover:bg-neutral-50"
          >
            {t.ctaSecondary}
          </button>
        </div>
      </section>

      {/* 3. REAL PRODUCT INTERFACE PREVIEW */}
      <section className="mx-auto max-w-4xl px-4 pb-14 md:px-8 md:pb-20">
        <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-[#F6F7F8] shadow-sm">
          {/* App Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 bg-white px-4 py-3">
            <div className="flex items-center gap-2">
              <img
                src="/vyapro-logo.jpg"
                alt="Vyapro"
                className="h-6 w-6 rounded-md object-cover border border-neutral-200 bg-white"
              />
              <span className="text-xs font-bold text-[#111827]">{t.previewLabel}</span>
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-[#F3F4F6] p-1">
              {(
                [
                  { id: 'billing', label: 'Billing' },
                  { id: 'stock', label: 'Samaan' },
                  { id: 'khata', label: 'Khata' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setPreviewTab(tab.id)}
                  className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                    previewTab === tab.id
                      ? 'bg-white text-[#14532D] shadow-sm'
                      : 'text-neutral-600 hover:text-[#111827]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Realistic Screen Body */}
          <div className="p-4 sm:p-6">
            {previewTab === 'billing' && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                {/* Left: Search, Scan, Voice & Item Cards */}
                <div className="space-y-3 md:col-span-7">
                  <div className="flex gap-2">
                    <div className="flex-1 rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-400">
                      Search item or barcode...
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#14532D] px-3 py-2 text-xs font-semibold text-white">
                      <ScanBarcode className="h-3.5 w-3.5" /> Scan
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold text-[#111827]">
                      <Mic className="h-3.5 w-3.5 text-[#EA580C]" /> Voice
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      { name: 'Dolo 650 Strip (Medical)', price: '₹34', stock: 'Available' },
                      { name: 'Parle-G 90g (Kirana)', price: '₹10', stock: 'Available' },
                      { name: 'Cotton T-Shirt (Cloth)', price: '₹299', stock: 'Available' },
                      { name: 'USB-C Charger (Electronics)', price: '₹250', stock: 'Kam Samaan', low: true },
                    ].map((item) => (
                      <div
                        key={item.name}
                        className="rounded-xl border border-neutral-200 bg-white p-3"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                              item.low
                                ? 'bg-[#FFF7ED] text-[#C2410C]'
                                : 'bg-[#ECFDF5] text-[#14532D]'
                            }`}
                          >
                            {item.stock}
                          </span>
                        </div>
                        <p className="mt-2 truncate text-xs font-bold text-[#111827]">
                          {item.name}
                        </p>
                        <div className="mt-2 flex items-center justify-between">
                          <span className="text-sm font-bold text-[#111827]">{item.price}</span>
                          <span className="inline-flex items-center gap-0.5 rounded-lg bg-[#14532D] px-2.5 py-1 text-[11px] font-semibold text-white">
                            <Plus className="h-3 w-3" /> Add
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right: Current Bill */}
                <div className="flex flex-col justify-between rounded-xl border border-neutral-200 bg-white p-4 md:col-span-5">
                  <div>
                    <div className="flex items-center justify-between border-b border-neutral-100 pb-2.5">
                      <span className="text-xs font-bold text-[#111827]">Naya Bill</span>
                      <span className="rounded-md bg-[#ECFDF5] px-2 py-0.5 text-[11px] font-bold text-[#14532D]">
                        Cash · UPI · Udhaar
                      </span>
                    </div>
                    <div className="mt-3 space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span className="text-neutral-600">Dolo 650 Strip × 1</span>
                        <span className="font-semibold text-[#111827]">₹34</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-neutral-600">Parle-G (90g) × 2</span>
                        <span className="font-semibold text-[#111827]">₹20</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 border-t border-neutral-200 pt-3">
                    <div className="flex items-baseline justify-between">
                      <span className="text-xs font-bold text-neutral-500">Total</span>
                      <span className="text-xl font-bold text-[#14532D]">₹54</span>
                    </div>
                    <div className="mt-3 rounded-xl bg-[#14532D] py-2.5 text-center text-xs font-bold text-white">
                      Complete Bill
                    </div>
                  </div>
                </div>
              </div>
            )}

            {previewTab === 'stock' && (
              <div className="space-y-2.5">
                {[
                  { name: 'Aashirvaad Atta (5kg)', price: '₹245', qty: '18 pkt', status: 'Available', low: false },
                  { name: 'Fortune Mustard Oil (1L)', price: '₹165', qty: '4 pcs', status: 'Kam Samaan', low: true },
                  { name: 'Dettol Original Soap (125g)', price: '₹42', qty: '24 pcs', status: 'Available', low: false },
                ].map((row) => (
                  <div
                    key={row.name}
                    className="flex items-center justify-between rounded-xl border border-neutral-200 bg-white px-4 py-3"
                  >
                    <div>
                      <p className="text-xs sm:text-sm font-bold text-[#111827]">{row.name}</p>
                      <p className="text-[11px] text-neutral-500">{row.price} · {row.qty}</p>
                    </div>
                    <span
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        row.low
                          ? 'bg-[#FFF7ED] text-[#C2410C]'
                          : 'bg-[#ECFDF5] text-[#14532D]'
                      }`}
                    >
                      {row.status}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {previewTab === 'khata' && (
              <div className="space-y-2.5">
                {[
                  { name: 'Customer Account 1', phone: '98•••••210', due: '₹450', status: 'Baaki' },
                  { name: 'Customer Account 2', phone: '97•••••842', due: '₹0', status: 'Clear' },
                ].map((c) => (
                  <div
                    key={c.name}
                    className="flex items-center justify-between rounded-xl border border-neutral-200 bg-white px-4 py-3"
                  >
                    <div>
                      <p className="text-xs sm:text-sm font-bold text-[#111827]">{c.name}</p>
                      <p className="text-[11px] text-neutral-500">{c.phone}</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-bold ${c.due !== '₹0' ? 'text-[#EA580C]' : 'text-[#14532D]'}`}>
                        {c.due}
                      </p>
                      <p className="text-[10px] text-neutral-400">{c.status}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4. TRUSTWORTHY PRODUCT BENEFITS */}
      <section className="border-y border-neutral-200 bg-[#F6F7F8] py-12 md:py-16">
        <div className="mx-auto max-w-6xl px-4 md:px-8">
          <h2 className="text-center text-xl font-bold text-[#111827] sm:text-2xl">
            {t.benefitsTitle}
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            {t.benefits.map((b) => (
              <div
                key={b}
                className="flex items-start gap-3 rounded-xl border border-neutral-200 bg-white p-5"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#14532D]" />
                <p className="text-sm font-medium leading-relaxed text-neutral-700">{b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. IMPORTANT FEATURES */}
      <section className="mx-auto max-w-6xl px-4 py-14 md:px-8 md:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
            {t.featuresTitle}
          </h2>
          <p className="mt-2 text-sm text-neutral-600">{t.featuresSub}</p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {t.features.map((f) => {
            const Icon = FEATURE_ICONS[f.id];
            return (
              <div
                key={f.title}
                className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#ECFDF5] text-[#14532D]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-[#111827]">{f.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. SIMPLE 3-STEP EXPLANATION */}
      <section className="border-y border-neutral-200 bg-[#F6F7F8] py-14 md:py-16">
        <div className="mx-auto max-w-5xl px-4 md:px-8">
          <h2 className="text-center text-2xl font-bold text-[#111827] sm:text-3xl">
            {t.stepsTitle}
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            {t.steps.map((s) => (
              <div
                key={s.num}
                className="rounded-xl border border-neutral-200 bg-white p-6"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#14532D] text-xs font-bold text-white">
                  {s.num}
                </span>
                <h3 className="mt-4 text-base font-bold text-[#111827]">{s.title}</h3>
                <p className="mt-1.5 text-sm text-neutral-600 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. SUPPORTED SHOP CATEGORIES */}
      <section className="mx-auto max-w-5xl px-4 py-14 md:px-8">
        <h2 className="text-center text-xl font-bold text-[#111827] sm:text-2xl">
          {t.shopsTitle}
        </h2>
        {t.shopsSub && (
          <p className="mx-auto mt-2 max-w-2xl text-center text-xs sm:text-sm text-neutral-600">
            {t.shopsSub}
          </p>
        )}
        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {t.shops.map((shop) => {
            const Icon = SHOP_ICONS[shop.id];
            return (
              <div
                key={shop.id}
                className="flex flex-col items-center justify-center rounded-xl border border-neutral-200 bg-white p-4 text-center"
              >
                <Icon className="h-5 w-5 text-[#14532D]" />
                <span className="mt-2 text-xs font-bold text-[#111827]">{shop.label}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 8. FREQUENTLY ASKED QUESTIONS */}
      <section className="mx-auto max-w-3xl px-4 pb-14 md:px-8 md:pb-20">
        <h2 className="text-center text-2xl font-bold text-[#111827]">{t.faqTitle}</h2>
        <div className="mt-7 divide-y divide-neutral-200 rounded-2xl border border-neutral-200 bg-white">
          {t.faqs.map((item) => (
            <div key={item.q} className="p-5">
              <p className="text-sm font-bold text-[#111827]">{item.q}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 9. FINAL REGISTRATION CTA */}
      <section className="mx-auto max-w-5xl px-4 pb-14 md:px-8">
        <div className="rounded-2xl bg-[#14532D] px-6 py-10 text-center text-white md:px-12">
          <h2 className="text-2xl font-bold sm:text-3xl">{t.finalCtaTitle}</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-white/80">{t.finalCtaSub}</p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              onClick={onGoNewShop}
              className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#EA580C] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#C2410C]"
            >
              <span>{t.ctaPrimary}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={onGoLogin}
              className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/20"
            >
              {t.ctaSecondary}
            </button>
          </div>
        </div>
      </section>

      {/* 10. PROFESSIONAL FOOTER */}
      <footer className="border-t border-neutral-200 bg-[#F9FAFB] py-6 px-4 text-center text-xs font-medium text-neutral-500">
        {t.footerNote} · Hinglish · हिन्दी · मराठी · English
      </footer>
    </div>
  );
};
