import React from 'react';
import {
  BookOpen,
  Globe,
  Home,
  Lock,
  MoreHorizontal,
  Package,
  ReceiptText,
  Store,
} from 'lucide-react';
import { APP_COPY, LANG_LABELS, UiLang } from '../lib/i18n';
import { AppScreen } from '../types';

interface AppShellProps {
  activeScreen: AppScreen;
  shopName: string;
  lang: UiLang;
  onChangeLang: (l: UiLang) => void;
  onNavigate: (screen: AppScreen) => void;
  onLogout: () => void;
  children: React.ReactNode;
}

const SECONDARY_MORE_SCREENS: AppScreen[] = [
  'more',
  'sales',
  'shift',
  'coupons',
  'community',
  'storefront',
  'audit',
  'settings',
];

export const AppShell: React.FC<AppShellProps> = ({
  activeScreen,
  shopName,
  lang,
  onChangeLang,
  onNavigate,
  onLogout,
  children,
}) => {
  const t = APP_COPY[lang];
  const isMoreActive = SECONDARY_MORE_SCREENS.includes(activeScreen);

  const navItems: {
    id: AppScreen;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    isActive: boolean;
  }[] = [
    { id: 'dashboard', label: t.nav.home, icon: Home, isActive: activeScreen === 'dashboard' },
    { id: 'pos', label: t.nav.billing, icon: ReceiptText, isActive: activeScreen === 'pos' },
    { id: 'products', label: t.nav.stock, icon: Package, isActive: activeScreen === 'products' },
    { id: 'customers', label: t.nav.khata, icon: BookOpen, isActive: activeScreen === 'customers' },
    { id: 'more', label: t.nav.more, icon: MoreHorizontal, isActive: isMoreActive },
  ];

  return (
    <div className="min-h-screen bg-[#F6F7F8] text-[#111827] flex">
      {/* Desktop Left Navigation Rail */}
      <aside className="hidden md:flex w-60 shrink-0 flex-col justify-between border-r border-neutral-200 bg-white px-4 py-5 sticky top-0 h-screen">
        <div>
          <div className="flex items-center gap-2.5 px-2 pb-5 border-b border-neutral-100">
            <img
              src="/vyapro-logo.jpg"
              alt="Vyapro"
              className="h-9 w-9 shrink-0 rounded-lg object-cover border border-neutral-200 bg-white"
            />
            <div className="min-w-0">
              <p className="text-sm font-bold tracking-tight text-[#111827]">Vyapro</p>
              <p className="truncate text-[11px] font-medium text-neutral-500">{shopName}</p>
            </div>
          </div>

          <nav className="mt-5 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                    item.isActive
                      ? 'bg-[#14532D] text-white shadow-sm'
                      : 'text-neutral-600 hover:bg-neutral-100 hover:text-[#111827]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-neutral-100 pt-4">
          <div className="flex items-center gap-2 rounded-xl border border-neutral-200 bg-[#F9FAFB] px-3 py-2">
            <Globe className="h-4 w-4 shrink-0 text-neutral-500" />
            <select
              value={lang}
              onChange={(e) => onChangeLang(e.target.value as UiLang)}
              aria-label="Language"
              className="w-full bg-transparent text-xs font-semibold text-[#111827] focus:outline-none cursor-pointer"
            >
              {LANG_LABELS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={onLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-neutral-600 hover:bg-red-50 hover:text-red-700 transition"
          >
            <Lock className="h-4 w-4" />
            <span>{t.more.signOut}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 pb-20 md:pb-8">{children}</div>

      {/* Mobile Bottom Navigation (5 Primary Destinations) */}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-neutral-200 bg-white/95 backdrop-blur-md px-1 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] md:hidden">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex min-h-[46px] flex-col items-center justify-center rounded-xl px-1 py-1 transition ${
                item.isActive ? 'text-[#14532D]' : 'text-neutral-500 hover:text-[#111827]'
              }`}
            >
              <div
                className={`flex h-7 w-11 items-center justify-center rounded-full transition ${
                  item.isActive ? 'bg-[#ECFDF5]' : ''
                }`}
              >
                <Icon className="h-[18px] w-[18px]" />
              </div>
              <span className={`mt-0.5 text-[11px] leading-none ${item.isActive ? 'font-bold' : 'font-medium'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
