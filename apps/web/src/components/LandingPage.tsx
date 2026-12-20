import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Globe,
  QrCode,
  ShieldCheck,
  Sparkles,
  Store,
  TrendingUp,
} from 'lucide-react';
import { LANDING_COPY, LANG_LABELS, UiLang } from '../lib/i18n';

interface LandingPageProps {
  lang: UiLang;
  onChangeLang: (l: UiLang) => void;
  onGoLogin: () => void;
  onGoNewShop: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  lang,
  onChangeLang,
  onGoLogin,
  onGoNewShop,
}) => {
  const t = LANDING_COPY[lang];

  return (
    <div className="min-h-screen bg-white text-[#141414]">
      {/* TOP NAVBAR — Clean white rounded bar inspired by your reference layout */}
      <header className="sticky top-0 z-30 border-b border-neutral-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 md:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#141414] text-white shadow-sm">
              <Store className="h-5 w-5" />
            </div>
            <span className="text-lg font-extrabold tracking-tight">Vyapro</span>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-xs font-bold text-neutral-600">
            <a href="#top" className="hover:text-[#141414]">{t.nav.home}</a>
            <a href="#features" className="hover:text-[#141414]">{t.nav.features}</a>
            <a href="#benefits" className="hover:text-[#141414]">{t.nav.benefits}</a>
            <a href="#faq" className="hover:text-[#141414]">{t.nav.faq}</a>
          </nav>

          <div className="flex items-center gap-2">
            {/* 4-Language Switcher (Hinglish / English / हिन्दी / मराठी) */}
            <div className="inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-[#F8F9FA] px-2.5 py-1">
              <Globe className="h-3.5 w-3.5 text-neutral-500" />
              <select
                value={lang}
                onChange={(e) => onChangeLang(e.target.value as UiLang)}
                aria-label="Select Language"
                className="bg-transparent text-xs font-bold text-[#141414] focus:outline-none cursor-pointer"
              >
                {LANG_LABELS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={onGoNewShop}
              className="hidden sm:inline-flex rounded-full border border-neutral-200 px-4 py-2 text-xs font-bold text-[#141414] hover:bg-neutral-50"
            >
              {t.nav.newShop}
            </button>
            <button
              onClick={onGoLogin}
              className="rounded-full bg-[#F5C542] px-5 py-2 text-xs font-extrabold text-[#141414] shadow-sm transition hover:brightness-95"
            >
              {t.nav.login}
            </button>
          </div>
        </div>
      </header>

      {/* HERO SECTION — Crisp white theme matching Puppy Login, layout matching reference */}
      <section id="top" className="mx-auto max-w-6xl px-4 pt-12 pb-16 md:px-8 md:pt-20 md:pb-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Hero Copy */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-[#F8F9FA] p-1 pr-4">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F5C542] text-xs font-bold text-[#141414]">
                <Sparkles className="h-3.5 w-3.5" />
              </span>
              <span className="text-xs font-bold text-neutral-700">{t.heroBadge}</span>
            </div>

            <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-[#141414] sm:text-5xl md:text-[54px]">
              <span className="block">{t.heroLine1}</span>
              <span className="mt-1 flex flex-wrap items-center gap-3">
                <span>{t.heroLine2}</span>
                <span className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-[#F8F9FA] px-3.5 py-1.5 text-xs font-bold text-neutral-700 shadow-sm align-middle">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#B8E635] text-[#141414]">
                    <TrendingUp className="h-3 w-3" />
                  </span>
                  {t.heroPill}
                </span>
              </span>
              <span className="block mt-1">{t.heroLine3}</span>
            </h1>

            <p className="max-w-lg text-sm leading-relaxed text-neutral-500 md:text-base">
              {t.heroSub}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={onGoNewShop}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#F5C542] px-6 py-3.5 text-sm font-extrabold text-[#141414] shadow-sm transition hover:brightness-95"
              >
                {t.ctaPrimary}
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={onGoLogin}
                className="inline-flex items-center gap-2 rounded-2xl border border-neutral-300 bg-white px-6 py-3.5 text-sm font-extrabold text-[#141414] transition hover:bg-neutral-50"
              >
                {t.ctaSecondary}
              </button>
            </div>
          </div>

          {/* Right Hero Visual — Crisp White Floating Shop Preview Card */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-md">
              <div className="absolute -inset-4 rounded-[40px] bg-gradient-to-tr from-[#F5C542]/20 via-[#E4ECE7]/40 to-[#F25533]/10 blur-2xl" />
              <div className="relative rounded-[32px] border border-neutral-200 bg-white p-6 shadow-[0_24px_60px_rgba(0,0,0,0.08)]">
                <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
                  <div>
                    <p className="text-[11px] font-bold text-neutral-400">LIVE COUNTER PREVIEW</p>
                    <p className="text-base font-extrabold">Vyapro Smart Billing</p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">
                    ● Offline Ready
                  </span>
                </div>

                <div className="my-5 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-[#F8F9FA] p-4">
                    <p className="text-[11px] font-semibold text-neutral-500">10-Sec Bill</p>
                    <p className="mt-1 text-xl font-extrabold">GST / Non-GST</p>
                  </div>
                  <div className="rounded-2xl bg-[#EEEDE8] p-4">
                    <p className="text-[11px] font-semibold text-neutral-500">All Shop Types</p>
                    <p className="mt-1 text-xl font-extrabold">5+ Industries</p>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-2xl bg-[#141414] p-4 text-white">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
                      <QrCode className="h-6 w-6 text-[#F5C542]" />
                    </div>
                    <div>
                      <p className="text-xs font-extrabold">Instant UPI QR & Print</p>
                      <p className="text-[11px] text-neutral-400">A4 · 80mm · WhatsApp Bill</p>
                    </div>
                  </div>
                  <ShieldCheck className="h-5 w-5 text-emerald-400" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="border-t border-neutral-100 bg-[#F8F9FA] py-16">
        <div className="mx-auto max-w-6xl px-4 md:px-8">
          <h2 className="text-center text-2xl font-extrabold tracking-tight md:text-3xl">
            {t.featuresTitle}
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {t.features.map((f) => (
              <div
                key={f.title}
                className="rounded-3xl border border-neutral-200/70 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F8F9FA] text-2xl">
                  {f.emoji}
                </span>
                <h3 className="mt-4 text-base font-extrabold">{f.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-neutral-500">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BENEFITS + FAQ */}
      <section id="benefits" className="mx-auto max-w-6xl px-4 py-16 md:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          <div className="rounded-[32px] border border-neutral-200 bg-[#F8F9FA] p-7 md:p-9">
            <h2 className="text-2xl font-extrabold">{t.benefitsTitle}</h2>
            <div className="mt-5 space-y-4">
              {t.benefits.map((b) => (
                <div key={b} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#4F6D5F]" />
                  <p className="text-sm font-medium text-neutral-700 leading-relaxed">{b}</p>
                </div>
              ))}
            </div>
          </div>

          <div id="faq" className="rounded-[32px] border border-neutral-200 bg-white p-7 md:p-9">
            <h2 className="text-2xl font-extrabold">{t.faqTitle}</h2>
            <div className="mt-5 space-y-4">
              {t.faqs.map((item) => (
                <div key={item.q} className="border-b border-neutral-100 pb-4 last:border-0 last:pb-0">
                  <p className="text-sm font-extrabold text-[#141414]">{item.q}</p>
                  <p className="mt-1 text-xs text-neutral-500 leading-relaxed">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-neutral-100 bg-white py-6 text-center text-xs font-semibold text-neutral-500">
        {t.footerNote} · English · हिन्दी · मराठी · Hinglish
      </footer>
    </div>
  );
};
