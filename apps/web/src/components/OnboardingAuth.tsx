import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Globe, Lock, Mail, Store } from 'lucide-react';
import { ActiveRole, IndustryType, StoreProfile } from '../types';
import { INDUSTRY_META } from '../data/seedData';
import { supabase } from '../lib/supabase';
import { registerShopAutomatic } from '../lib/supabaseSync';
import { LANG_LABELS, UiLang } from '../lib/i18n';
import { PuppyMascot } from './PuppyMascot';

interface OnboardingAuthProps {
  store: StoreProfile;
  initialTab?: 'login' | 'register';
  lang: UiLang;
  onChangeLang: (l: UiLang) => void;
  onBackHome: () => void;
  onAuthenticated: (
    updatedStore?: Partial<StoreProfile>,
    role?: ActiveRole,
    isNewRegistration?: boolean
  ) => void;
}

type AuthTab = 'login' | 'register';

export const OnboardingAuth: React.FC<OnboardingAuthProps> = ({
  store,
  initialTab = 'login',
  lang,
  onChangeLang,
  onBackHome,
  onAuthenticated,
}) => {
  const [tab, setTab] = useState<AuthTab>(initialTab);
  const [isAdminMode, setIsAdminMode] = useState(false);

  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Mascot animation states
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const [isTypingText, setIsTypingText] = useState(false);

  // New shop registration form state
  const [shopName, setShopName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [address, setAddress] = useState('');
  const [industry, setIndustry] = useState<IndustryType>('kirana');

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleSupabaseLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!supabase) {
      setError('Supabase Auth is not configured.');
      return;
    }

    setBusy(true);
    try {
      const { data, error: authErr } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authErr || !data.user) {
        setError('Invalid email or password.');
        return;
      }

      const userId = data.user.id;

      // 1. Check server-side admin_users table
      const { data: adminRow } = await supabase
        .from('admin_users')
        .select('user_id')
        .eq('user_id', userId)
        .maybeSingle();

      if (adminRow) {
        onAuthenticated({}, 'app_owner');
        return;
      }

      if (isAdminMode) {
        await supabase.auth.signOut();
        setError('This account is not an App Admin.');
        return;
      }

      // 2. Check server-side profiles table (role & shop_id)
      const { data: profileRow } = await supabase
        .from('profiles')
        .select('shop_id, role, active, full_name')
        .eq('user_id', userId)
        .maybeSingle();

      if (!profileRow || !profileRow.active) {
        await supabase.auth.signOut();
        setError('No active shop profile found. Contact your Shop Owner or App Admin.');
        return;
      }

      const role: ActiveRole = profileRow.role === 'cashier' ? 'cashier' : 'shop_owner';
      onAuthenticated({ ownerName: profileRow.full_name || store.ownerName }, role);
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (
      !shopName.trim() ||
      !ownerName.trim() ||
      phone.replace(/\D/g, '').length < 10 ||
      !regEmail.trim() ||
      regPassword.length < 6
    ) {
      setError('Enter shop name, your name, 10-digit phone, email, and a 6+ character password.');
      return;
    }

    setBusy(true);
    try {
      const autoRes = await registerShopAutomatic({
        shopName: shopName.trim(),
        ownerName: ownerName.trim(),
        phone: phone.trim(),
        email: regEmail.trim(),
        password: regPassword,
        address: address.trim(),
        industry,
      });

      if (!autoRes.ok && autoRes.error && !autoRes.error.includes('Failed to send')) {
        setError(autoRes.error);
        return;
      }

      onAuthenticated(
        {
          name: shopName.trim(),
          ownerName: ownerName.trim(),
          phone: phone.trim(),
          email: regEmail.trim(),
          city: address.trim(),
          industry,
        },
        'shop_owner',
        true
      );
    } finally {
      setBusy(false);
    }
  };

  const activePasswordVisible = tab === 'login' ? showPassword : showRegPassword;

  return (
    <div className="min-h-screen w-full bg-[#F8F9FA] flex flex-col items-center justify-center p-4">
      <div className="mb-3 flex w-full max-w-[410px] items-center justify-between">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-neutral-600 shadow-sm border border-neutral-200 hover:text-[#141414]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Home
        </button>

        <div className="inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-white px-2.5 py-1 shadow-sm">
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
      </div>

      <div className="w-full max-w-[410px]">
        {/* Interactive Puppy Mascot peeking over the card */}
        <PuppyMascot
          isPasswordFocused={isPasswordFocused}
          isPasswordVisible={activePasswordVisible}
          isTypingText={isTypingText}
          hasError={Boolean(error)}
          isNewShopMode={tab === 'register'}
        />

        {/* Crisp White Card matching the reference video */}
        <div className="relative z-20 rounded-[28px] border border-neutral-200/80 bg-white px-7 pb-7 pt-8 shadow-[0_16px_40px_rgba(0,0,0,0.06)]">
          {/* Top Brand + Mode Switcher */}
          <div className="mb-4 flex items-center justify-between">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-2.5 py-1 text-[11px] font-bold text-neutral-700">
              <img
                src="/vyapro-logo.jpg"
                alt="Vyapro"
                className="h-5 w-5 rounded object-cover"
              />{' '}
              Vyapro
            </div>
            <div className="flex rounded-full bg-neutral-100 p-0.5 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => {
                  setTab('login');
                  setError('');
                }}
                className={`rounded-full px-3 py-1 transition ${
                  tab === 'login' ? 'bg-white text-[#141414] shadow-sm' : 'text-neutral-500'
                }`}
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('register');
                  setError('');
                }}
                className={`rounded-full px-3 py-1 transition ${
                  tab === 'register' ? 'bg-white text-[#141414] shadow-sm' : 'text-neutral-500'
                }`}
              >
                New Shop
              </button>
            </div>
          </div>

          {/* LOGIN TAB */}
          {tab === 'login' && (
            <form onSubmit={handleSupabaseLogin} className="space-y-4">
              <div className="text-center">
                <h1 className="text-[22px] font-extrabold tracking-tight text-[#141414]">
                  {isAdminMode ? 'App Admin Login.' : 'Welcome back, friend.'}
                </h1>
                <p className="mt-0.5 text-xs font-medium text-neutral-500">
                  {isAdminMode ? 'Sign in to approve shops & manage Vyapro.' : 'Sign in to continue.'}
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-neutral-700">Email</label>
                <div className="flex items-center gap-2.5 rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 transition focus-within:border-[#141414]">
                  <Mail className="h-4 w-4 text-neutral-400 shrink-0" />
                  <input
                    type="email"
                    required
                    value={email}
                    onFocus={() => {
                      setIsPasswordFocused(false);
                      setIsTypingText(true);
                    }}
                    onBlur={() => setIsTypingText(false)}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="owner@yourshop.com"
                    className="w-full bg-transparent text-sm font-medium text-[#141414] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-neutral-700">Password</label>
                <div className="flex items-center gap-2.5 rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 transition focus-within:border-[#141414]">
                  <Lock className="h-4 w-4 text-neutral-400 shrink-0" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onFocus={() => setIsPasswordFocused(true)}
                    onBlur={() => setIsPasswordFocused(false)}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-transparent text-sm font-medium text-[#141414] focus:outline-none"
                  />
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => setShowPassword((s) => !s)}
                    className="text-neutral-400 hover:text-[#141414]"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="inline-flex items-center gap-2 font-medium text-neutral-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-neutral-300 accent-[#141414]"
                  />
                  Remember me
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setIsAdminMode((m) => !m);
                    setError('');
                  }}
                  className="font-bold text-neutral-500 hover:text-[#141414]"
                >
                  {isAdminMode ? 'Shop Login' : 'App Admin?'}
                </button>
              </div>

              {error && (
                <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-xl bg-[#141414] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-neutral-800 disabled:opacity-50"
              >
                {busy ? 'Signing in...' : 'Sign in'}
              </button>
            </form>
          )}

          {/* NEW SHOP REGISTRATION TAB (Same Puppy Mascot!) */}
          {tab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3">
              <div className="text-center mb-1">
                <h1 className="text-[20px] font-extrabold tracking-tight text-[#141414]">
                  Create your shop, friend.
                </h1>
                <p className="mt-0.5 text-[11px] font-medium text-neutral-500">
                  Register now · Activates after App Owner approval
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <input
                  value={ownerName}
                  onFocus={() => {
                    setIsPasswordFocused(false);
                    setIsTypingText(true);
                  }}
                  onBlur={() => setIsTypingText(false)}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-xs font-semibold focus:border-[#141414] focus:outline-none"
                />
                <input
                  value={shopName}
                  onFocus={() => {
                    setIsPasswordFocused(false);
                    setIsTypingText(true);
                  }}
                  onBlur={() => setIsTypingText(false)}
                  onChange={(e) => setShopName(e.target.value)}
                  placeholder="Shop Name"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-xs font-semibold focus:border-[#141414] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <input
                  value={phone}
                  maxLength={10}
                  onFocus={() => {
                    setIsPasswordFocused(false);
                    setIsTypingText(true);
                  }}
                  onBlur={() => setIsTypingText(false)}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone (10 digits)"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-xs font-semibold focus:border-[#141414] focus:outline-none"
                />
                <select
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value as IndustryType)}
                  className="w-full rounded-xl border border-neutral-200 px-2.5 py-2.5 text-xs font-semibold focus:border-[#141414] focus:outline-none"
                >
                  {(Object.keys(INDUSTRY_META) as IndustryType[]).map((k) => (
                    <option key={k} value={k}>
                      {INDUSTRY_META[k].emoji} {INDUSTRY_META[k].label}
                    </option>
                  ))}
                </select>
              </div>

              <input
                type="email"
                required
                value={regEmail}
                onFocus={() => {
                  setIsPasswordFocused(false);
                  setIsTypingText(true);
                }}
                onBlur={() => setIsTypingText(false)}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="Email (required for login)"
                className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-xs font-semibold focus:border-[#141414] focus:outline-none"
              />

              <div className="flex items-center gap-2 rounded-xl border border-neutral-200 px-3 py-2.5 focus-within:border-[#141414]">
                <Lock className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
                <input
                  type={showRegPassword ? 'text' : 'password'}
                  value={regPassword}
                  onFocus={() => setIsPasswordFocused(true)}
                  onBlur={() => setIsPasswordFocused(false)}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Create password (for your shop)"
                  className="w-full bg-transparent text-xs font-semibold focus:outline-none"
                />
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setShowRegPassword((s) => !s)}
                  className="text-neutral-400 hover:text-[#141414]"
                  aria-label="Toggle registration password visibility"
                >
                  {showRegPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </button>
              </div>

              <input
                value={address}
                onFocus={() => {
                  setIsPasswordFocused(false);
                  setIsTypingText(true);
                }}
                onBlur={() => setIsTypingText(false)}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Shop Address / City"
                className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-xs font-semibold focus:border-[#141414] focus:outline-none"
              />

              {error && (
                <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full rounded-xl bg-[#4F6D5F] py-3 text-sm font-bold text-white shadow-sm transition hover:brightness-95"
              >
                Create Shop Account →
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
