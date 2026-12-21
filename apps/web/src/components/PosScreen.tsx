import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  Bell,
  Cloud,
  CloudOff,
  Grid2x2,
  List,
  Lock,
  Mic,
  Minus,
  Plus,
  Printer,
  ScanBarcode,
  Search,
  Settings,
  ShoppingBag,
  Sparkles,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import {
  amountPaiseToBaseQty,
  calculateInvoice,
  formatINR,
} from '@kiranaos/shared';
import { formatQtyDisplay } from '../data/seedData';
import {
  AppScreen,
  CartItem,
  Category,
  Customer,
  Product,
  ShopCoupon,
  StoreProfile,
} from '../types';
import { BarcodeScanStrip, playScanBeep } from './BarcodeScanStrip';
import { VoiceBillingModal } from './VoiceBillingModal';
import { lookupBarcodeOnline, teachGlobalBarcode } from '../lib/barcodeLookup';

interface PosScreenProps {
  store: StoreProfile;
  categories: Category[];
  products: Product[];
  customers: Customer[];
  coupons: ShopCoupon[];
  cart: CartItem[];
  selectedCustomerId: string;
  nextSeq: number;
  isOffline: boolean;
  pendingSyncCount: number;
  onToggleOffline: () => void;
  onSelectCustomer: (id: string) => void;
  onAddCustomer: (c: { name: string; phone: string }) => void;
  onAddToCart: (product: Product, qtyBaseUnit?: number) => void;
  onQuickCreateAndAdd?: (product: Omit<Product, 'id'>) => void;
  onUpdateProductPrice?: (productId: string, newPricePaise: number) => void;
  onUpdateCartQty: (cartItemId: string, deltaOrExact: number, exact?: boolean) => void;
  onRemoveCartItem: (cartItemId: string) => void;
  onClearCart: () => void;
  onReplaceCart?: (items: CartItem[]) => void;
  onPlaceOrder: (params: {
    mode: 'cash' | 'upi' | 'card' | 'udhaar';
    discountPaise: number;
    openReceipt: boolean;
    customerPhoneOverride?: string;
    sendWhatsApp?: boolean;
  }) => void;
  onNavigate: (screen: AppScreen) => void;
  onLock: () => void;
}

type FilterTab = 'all' | 'trending' | 'newest' | 'loose' | 'low';

export const PosScreen: React.FC<PosScreenProps> = ({
  store,
  categories,
  products,
  customers,
  coupons,
  cart,
  selectedCustomerId,
  nextSeq,
  isOffline,
  pendingSyncCount,
  onToggleOffline,
  onSelectCustomer,
  onAddCustomer,
  onAddToCart,
  onQuickCreateAndAdd,
  onUpdateProductPrice,
  onUpdateCartQty,
  onRemoveCartItem,
  onClearCart,
  onReplaceCart,
  onPlaceOrder,
  onNavigate,
  onLock,
}) => {
  interface BillSlot {
    id: string;
    label: string;
    items: CartItem[];
    phone: string;
    mode: 'card' | 'upi' | 'cash' | 'udhaar';
  }
  const [billSlots, setBillSlots] = useState<BillSlot[]>([
    { id: 'slot-1', label: 'Person 1', items: cart, phone: '', mode: 'cash' },
  ]);
  const [activeSlotId, setActiveSlotId] = useState<string>('slot-1');
  const [slotCounter, setSlotCounter] = useState<number>(2);
  const [showCouponBox, setShowCouponBox] = useState(false);

  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [activeFilter, setActiveFilter] = useState<FilterTab>('trending');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [paymentMode, setPaymentMode] = useState<'card' | 'upi' | 'cash' | 'udhaar'>('cash');
  const [couponCode, setCouponCode] = useState('DIWALI20');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Modals & Scanner
  const [scannerOpen, setScannerOpen] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [mobileCartOpen, setMobileCartOpen] = useState(false);
  const [quickPhone, setQuickPhone] = useState('');

  // Keep active person slot synced with current cart, phone, and payment mode
  useEffect(() => {
    setBillSlots((prev) =>
      prev.map((s) =>
        s.id === activeSlotId ? { ...s, items: cart, phone: quickPhone, mode: paymentMode } : s
      )
    );
  }, [cart, quickPhone, paymentMode, activeSlotId]);

  const switchPerson = (targetId: string) => {
    if (targetId === activeSlotId) return;
    const target = billSlots.find((s) => s.id === targetId);
    if (!target) return;
    setBillSlots((prev) =>
      prev.map((s) =>
        s.id === activeSlotId ? { ...s, items: cart, phone: quickPhone, mode: paymentMode } : s
      )
    );
    setActiveSlotId(target.id);
    onReplaceCart?.(target.items);
    setQuickPhone(target.phone);
    setPaymentMode(target.mode);
    setAppliedCoupon(null);
  };

  const startNewPerson = () => {
    if (cart.length === 0) {
      showToast('Already on an empty bill — scan or tap items!');
      return;
    }
    const newId = `slot-${Date.now()}`;
    const label = `Person ${slotCounter}`;
    setSlotCounter((n) => n + 1);
    setBillSlots((prev) => [
      ...prev.map((s) =>
        s.id === activeSlotId ? { ...s, items: cart, phone: quickPhone, mode: paymentMode } : s
      ),
      { id: newId, label, items: [], phone: '', mode: 'cash' },
    ]);
    setActiveSlotId(newId);
    onReplaceCart?.([]);
    setQuickPhone('');
    setPaymentMode('cash');
    setAppliedCoupon(null);
    showToast(`New bill ready for ${label}!`);
  };

  const finishCurrentBillAndNext = (opts: { openReceipt: boolean; sendWhatsApp?: boolean }) => {
    if (cart.length === 0) return;
    const totalStr = formatINR(billCalc.grandTotalPaise, { hideZeroDecimals: true });
    onPlaceOrder({
      mode: paymentMode,
      discountPaise: billCalc.totalDiscountPaise,
      openReceipt: opts.openReceipt,
      customerPhoneOverride: quickPhone,
      sendWhatsApp: opts.sendWhatsApp,
    });

    const remaining = billSlots.filter((s) => s.id !== activeSlotId);
    if (remaining.length > 0) {
      const next = remaining[0];
      setBillSlots(remaining);
      setActiveSlotId(next.id);
      onReplaceCart?.(next.items);
      setQuickPhone(next.phone);
      setPaymentMode(next.mode);
      showToast(`Bill #${nextSeq} Done (${totalStr})! Switched to ${next.label}`);
    } else {
      const fresh: BillSlot = { id: 'slot-1', label: 'Person 1', items: [], phone: '', mode: 'cash' };
      setBillSlots([fresh]);
      setActiveSlotId('slot-1');
      setSlotCounter(2);
      onReplaceCart?.([]);
      setQuickPhone('');
      setPaymentMode('cash');
      showToast(
        opts.sendWhatsApp
          ? `Bill #${nextSeq} sent on WhatsApp! Ready for Next Person →`
          : `Bill #${nextSeq} Done (${totalStr})! Ready for Next Person →`
      );
    }
    setAppliedCoupon(null);
    setMobileCartOpen(false);
  };
  const [unknownCode, setUnknownCode] = useState<string | null>(null);
  const accent = store.customization.accentColor || '#F25533';
  const [quickProdName, setQuickProdName] = useState('');
  const [quickProdPrice, setQuickProdPrice] = useState('40');
  const [quickProdGst, setQuickProdGst] = useState('5');
  const [quickLookupState, setQuickLookupState] = useState<'idle' | 'loading' | 'global_db' | 'open_food_facts'>('idle');
  const [looseProduct, setLooseProduct] = useState<Product | null>(null);
  const [looseAmountInput, setLooseAmountInput] = useState('20');
  const [showNewCustomer, setShowNewCustomer] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const scanBufferRef = useRef<{ buf: string; lastTs: number }>({ buf: '', lastTs: 0 });

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  const handleBarcodeLookup = (rawCode: string) => {
    const code = rawCode.trim();
    if (!code) return;
    if (code.toLowerCase().startsWith('upi://')) {
      showToast('This is a UPI payment QR, not a product.');
      return;
    }
    const found = products.find((p) => p.barcode.toLowerCase() === code.toLowerCase());
    if (found) {
      if (found.isLoose) {
        setLooseProduct(found);
        setLooseAmountInput('20');
      } else {
        onAddToCart(found, 1);
        showToast(`Scanned: ${found.name}`);
      }
    } else {
      setUnknownCode(code);
      setQuickProdName('');
      setQuickProdPrice('');
      setQuickProdGst('5');
      setQuickLookupState('loading');
      void lookupBarcodeOnline(code).then((match) => {
        if (!match) {
          setQuickLookupState('idle');
          return;
        }
        setQuickProdName(match.name);
        setQuickProdGst(String(match.gstRatePercent));
        if (match.pricePaise && match.pricePaise > 0) {
          setQuickProdPrice(String(match.pricePaise / 100));
        }
        setQuickLookupState(match.source);
      });
    }
  };

  // Global USB / Bluetooth keyboard-wedge scanner listener (burst < 50ms ending in Enter)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT');
      if (inInput) return;

      const now = Date.now();
      if (e.key === 'Enter') {
        if (scanBufferRef.current.buf.length >= 4) {
          const code = scanBufferRef.current.buf;
          scanBufferRef.current = { buf: '', lastTs: 0 };
          playScanBeep('ok');
          handleBarcodeLookup(code);
        }
        return;
      }
      if (e.key.length === 1) {
        if (now - scanBufferRef.current.lastTs > 80) {
          scanBufferRef.current.buf = e.key;
        } else {
          scanBufferRef.current.buf += e.key;
        }
        scanBufferRef.current.lastTs = now;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products]);

  const filteredProducts = useMemo(() => {
    let list = products;
    if (activeCategory !== 'all') {
      list = list.filter((p) => p.categoryId === activeCategory);
    }
    if (activeFilter === 'trending') {
      list = list.filter((p) => p.trending || true).sort((a, b) => Number(!!b.trending) - Number(!!a.trending));
    } else if (activeFilter === 'newest') {
      list = list.filter((p) => p.newest);
    } else if (activeFilter === 'loose') {
      list = list.filter((p) => p.isLoose);
    } else if (activeFilter === 'low') {
      list = list.filter((p) => p.stockBaseUnit <= p.reorderLevelBaseUnit);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.nameLocal.toLowerCase().includes(q) ||
          p.barcode.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q)
      );
    }
    return list;
  }, [products, activeCategory, activeFilter, searchQuery]);

  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId) ?? customers[0];

  // Shared integer-paise GST calculation using Shop Owner's live coupons
  const billCalc = useMemo(() => {
    const coupon = appliedCoupon
      ? coupons.find((c) => c.code.toUpperCase() === appliedCoupon.toUpperCase() && c.active)
      : null;
    const lines = cart
      .map((ci) => {
        const p = products.find((prod) => prod.id === ci.productId);
        if (!p) return null;
        return {
          id: ci.id,
          productId: p.id,
          name: p.name,
          hsnCode: p.hsnCode,
          qtyBaseUnit: ci.qtyBaseUnit,
          baseUnit: p.baseUnit,
          saleUnit: p.saleUnit,
          unitPricePaise: p.salePricePaise,
          mrpPaise: p.mrpPaise,
          costPricePaise: p.costPricePaise,
          gstRatePercent: p.gstRatePercent,
          priceIsTaxInclusive: true,
          discountPaise: ci.discountPaise,
          isLoose: p.isLoose,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    return calculateInvoice({
      lines,
      gstScheme: store.gstScheme,
      isInterState: false,
      billDiscountPercent: coupon?.percentOff || 0,
      billDiscountPaise: coupon?.flatPaise || 0,
      enableRoundOff: true,
    });
  }, [cart, products, store.gstScheme, appliedCoupon, coupons]);

  const handleProductClick = (product: Product) => {
    if (product.isLoose) {
      setLooseProduct(product);
      setLooseAmountInput('20');
      return;
    }
    onAddToCart(product, 1);
    showToast(`Added ${product.name}`);
  };

  const handleBarcodeEnter = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter' || !searchQuery.trim()) return;
    const q = searchQuery.trim().toLowerCase();
    const match = products.find(
      (p) => p.barcode.toLowerCase() === q || p.name.toLowerCase() === q
    );
    if (match) {
      handleProductClick(match);
      setSearchQuery('');
    } else if (filteredProducts.length === 1) {
      handleProductClick(filteredProducts[0]);
      setSearchQuery('');
    } else {
      showToast(`Not found: ${searchQuery}`);
    }
  };

  const handleApplyDiscount = () => {
    const code = couponCode.trim().toUpperCase();
    if (appliedCoupon === code) {
      setAppliedCoupon(null);
      showToast('Discount removed');
      return;
    }
    const found = coupons.find((c) => c.code.toUpperCase() === code && c.active);
    if (found) {
      setAppliedCoupon(code);
      showToast(`Applied ${found.label}`);
    } else {
      showToast('Invalid or paused coupon code');
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#F4F4F6] text-[#141414]">
      {/* LEFT DARK CATEGORY SIDEBAR (Inspired by Image 1 - KASSO) */}
      <aside className="dark-scroll hidden md:flex w-[124px] shrink-0 flex-col bg-[#141414] px-3 py-4 text-white overflow-y-auto">
        <button
          onClick={() => onNavigate('dashboard')}
          className="mb-5 flex items-center justify-center gap-2 rounded-xl py-1 hover:opacity-90"
          title="Go to Owner Dashboard"
        >
          <span
            style={{ backgroundColor: accent }}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-white font-black text-sm shadow"
          >
            V
          </span>
          <span className="text-sm font-extrabold tracking-tight">VYAPRO</span>
        </button>

        <p className="mb-2.5 px-1 text-[11px] font-semibold text-neutral-400">Categories</p>

        <div className="flex flex-col gap-2.5">
          <button
            onClick={() => setActiveCategory('all')}
            className={`flex flex-col items-center justify-center rounded-2xl p-2.5 text-center transition ${
              activeCategory === 'all'
                ? 'bg-white text-[#141414] shadow-lg ring-2 ring-white/40'
                : 'bg-[#212121] text-neutral-300 hover:bg-[#2A2A2A]'
            }`}
          >
            <div className="mb-1.5 flex h-11 w-11 items-center justify-center rounded-xl bg-neutral-100/10 text-2xl">
              🛒
            </div>
            <span className="text-[10px] font-bold leading-tight">All Items</span>
          </button>

          {categories.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex flex-col items-center justify-center rounded-2xl p-2.5 text-center transition ${
                  active
                    ? 'bg-white text-[#141414] shadow-lg ring-2 ring-white/40'
                    : 'bg-[#212121] text-neutral-300 hover:bg-[#2A2A2A]'
                }`}
              >
                <div
                  style={{ backgroundColor: active ? cat.accent : 'rgba(255,255,255,0.08)' }}
                  className="mb-1.5 flex h-11 w-11 items-center justify-center rounded-xl text-2xl"
                >
                  {cat.emoji}
                </div>
                <span className="text-[10px] font-bold leading-tight">{cat.name}</span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* CENTER: TOP BAR + PRODUCT GRID */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Spacious, Zero-Overlap Top Bar (2 clean rows on mobile, 1 row on desktop) */}
        <header className="border-b border-neutral-200/80 bg-white px-4 py-3 md:px-5 space-y-2.5 md:space-y-0 md:flex md:items-center md:justify-between md:gap-3">
          {/* Mobile Row 1: Brand + Bill # + Profit + Bills (no squished icons!) */}
          <div className="flex items-center justify-between gap-2 md:hidden">
            <div className="flex items-center gap-2">
              <span
                style={{ backgroundColor: accent }}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-white font-black text-xs"
              >
                V
              </span>
              <div>
                <p className="text-sm font-extrabold leading-none text-[#141414]">Bill #{nextSeq}</p>
                <p className="text-[10px] font-semibold text-neutral-400">
                  {isOffline ? `Offline (${pendingSyncCount})` : 'Online · Synced'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => onNavigate('sales')}
                className="rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs font-bold text-[#141414]"
              >
                📄 Bills
              </button>
              <button
                onClick={() => onNavigate('dashboard')}
                className="rounded-full bg-[#4F6D5F] px-3 py-1.5 text-xs font-bold text-white"
              >
                📊 Profit
              </button>
              <button
                onClick={onLock}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 text-neutral-600"
                title="Switch Account / Lock"
              >
                <Lock className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Search + Scan + Voice (Full-width & clear on mobile, compact row on desktop) */}
          <div className="flex flex-col gap-2 md:flex-row md:flex-1 md:items-center md:max-w-xl">
            <div className="relative flex-1 min-w-[140px]">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleBarcodeEnter}
                placeholder="Search item name..."
                className="w-full rounded-full border border-neutral-200 bg-[#F7F7F8] py-2.5 pl-10 pr-4 text-xs font-medium text-[#141414] focus:border-[#141414] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 md:flex md:items-center md:gap-2">
              <button
                onClick={() => setScannerOpen((o) => !o)}
                style={scannerOpen ? { backgroundColor: accent } : undefined}
                className={`inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold shadow-sm transition ${
                  scannerOpen
                    ? 'text-white'
                    : 'bg-[#141414] text-white hover:bg-neutral-800'
                }`}
              >
                <ScanBarcode className="h-4 w-4" />
                <span>{scannerOpen ? 'Close Scan' : 'Scan Barcode'}</span>
              </button>
              <button
                onClick={() => setVoiceOpen(true)}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-neutral-200 bg-white px-4 py-2.5 text-xs font-bold text-[#141414] shadow-sm transition hover:bg-neutral-50"
              >
                <Mic className="h-4 w-4" style={{ color: accent }} />
                <span>Voice Bill</span>
              </button>
            </div>
          </div>

          {/* Desktop Right Controls */}
          <div className="hidden md:flex items-center gap-2">
            <button
              onClick={onToggleOffline}
              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-bold transition ${
                isOffline
                  ? 'bg-amber-100 text-amber-800 border border-amber-300'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              }`}
              title="Toggle offline simulation"
            >
              {isOffline ? <CloudOff className="h-3.5 w-3.5" /> : <Cloud className="h-3.5 w-3.5" />}
              <span className="hidden xl:inline">
                {isOffline ? `Offline (${pendingSyncCount})` : 'Synced'}
              </span>
            </button>

            <button
              onClick={() => onNavigate('sales')}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-[11px] font-bold text-[#141414] hover:bg-neutral-100"
              title="View All Past Bills"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Bills</span>
            </button>
            <button
              onClick={() => onNavigate('dashboard')}
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#4F6D5F] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#3F594D]"
              title="Revenue, Profit & Insights"
            >
              <BarChart3 className="h-3.5 w-3.5" />
              <span>Profit</span>
            </button>
            <button
              onClick={onLock}
              className="hidden lg:flex shrink-0 items-center gap-2 rounded-full border border-neutral-200 py-1 pl-1 pr-2.5 hover:bg-neutral-50"
              title="Lock / Switch Staff"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#141414] text-[10px] font-bold text-white">
                C
              </span>
              <span className="text-left leading-tight">
                <span className="block text-[10px] font-bold text-[#141414]">Cashier Desk</span>
                <span className="block text-[9px] text-neutral-500">Billing Only</span>
              </span>
              <Lock className="h-3 w-3 text-neutral-400" />
            </button>
          </div>
        </header>

        {/* 1-Tap Person Billing Switcher (Easy switching between customers!) */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-neutral-200/70 bg-[#FAFAFC] px-4 py-2 md:px-6">
          {billSlots.map((slot) => {
            const active = slot.id === activeSlotId;
            const count = active ? cart.length : slot.items.length;
            return (
              <button
                key={slot.id}
                onClick={() => switchPerson(slot.id)}
                style={active ? { backgroundColor: '#141414' } : undefined}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold transition ${
                  active
                    ? 'text-white shadow-sm'
                    : 'border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                <span>👤 {slot.label}</span>
                {count > 0 && (
                  <span
                    style={active ? { backgroundColor: accent } : undefined}
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-black ${
                      active ? 'text-white' : 'bg-neutral-200 text-neutral-800'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}

          <button
            onClick={startNewPerson}
            style={{ color: accent, borderColor: accent }}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border bg-white px-3 py-1.5 text-xs font-extrabold transition hover:bg-neutral-50"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Next Person</span>
          </button>

          {cart.length > 0 && (
            <button
              onClick={() => {
                onClearCart();
                showToast('Bill cleared — ready for new items');
              }}
              className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] font-bold text-red-600 hover:bg-red-100"
            >
              <Trash2 className="h-3 w-3" />
              <span>Clear</span>
            </button>
          )}
        </div>

        {/* Mobile Category Strip (hidden on desktop where left sidebar is shown) */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-neutral-100 bg-white px-4 py-2 md:hidden">
          <button
            onClick={() => setActiveCategory('all')}
            className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold transition ${
              activeCategory === 'all'
                ? 'bg-[#141414] text-white'
                : 'bg-neutral-100 text-neutral-600'
            }`}
          >
            🛒 All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold transition ${
                activeCategory === cat.id
                  ? 'bg-[#141414] text-white'
                  : 'bg-neutral-100 text-neutral-600'
              }`}
            >
              {cat.emoji} {cat.name}
            </button>
          ))}
        </div>

        {/* Continuous Barcode / QR Scan Strip (Full-screen on mobile!) */}
        {scannerOpen && (
          <BarcodeScanStrip
            products={products}
            cartCount={cart.length}
            onBarcodeDetected={handleBarcodeLookup}
            onClose={() => setScannerOpen(false)}
          />
        )}

        {/* Filter pills */}
        <div className="flex items-center justify-between gap-2 px-4 py-3 md:px-6">
          <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'trending', label: 'Trending' },
                { id: 'newest', label: 'Newest' },
                { id: 'loose', label: 'Loose Items' },
                { id: 'low', label: 'Low Stock' },
              ] as { id: FilterTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveFilter(tab.id)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  activeFilter === tab.id
                    ? 'bg-[#F25533] text-white shadow-sm'
                    : 'bg-white text-neutral-600 hover:bg-neutral-100 border border-neutral-200/70'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="hidden sm:flex items-center gap-1 rounded-full bg-white p-1 border border-neutral-200/70">
            <button
              onClick={() => setViewMode('grid')}
              className={`rounded-full p-1.5 ${viewMode === 'grid' ? 'bg-[#141414] text-white' : 'text-neutral-500'}`}
            >
              <Grid2x2 className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`rounded-full p-1.5 ${viewMode === 'list' ? 'bg-[#141414] text-white' : 'text-neutral-500'}`}
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Product Grid */}
        <main className="flex-1 overflow-y-auto px-3 pb-28 md:px-6 lg:pb-6">
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 xl:grid-cols-3">
              {filteredProducts.map((product) => {
                const isLow = product.stockBaseUnit <= product.reorderLevelBaseUnit;
                const stockLabel = product.isLoose
                  ? formatQtyDisplay(product.stockBaseUnit, product.baseUnit, product.saleUnit)
                  : `${product.stockBaseUnit} left`;

                return (
                  <div
                    key={product.id}
                    className="group flex flex-col rounded-2xl sm:rounded-3xl bg-white p-2.5 sm:p-3.5 shadow-card border border-neutral-100 transition hover:shadow-soft"
                  >
                    {/* Image well */}
                    <div
                      style={{ backgroundColor: product.bgColor }}
                      onClick={() => handleProductClick(product)}
                      className="relative mb-2 sm:mb-3 flex h-24 sm:h-36 cursor-pointer items-center justify-center rounded-xl sm:rounded-2xl transition group-hover:scale-[1.01]"
                    >
                      <span
                        className={`absolute left-1.5 top-1.5 sm:left-2.5 sm:top-2.5 rounded-full px-2 py-0.5 text-[9px] sm:text-[10px] font-bold shadow-sm ${
                          isLow ? 'bg-amber-100 text-amber-800' : 'bg-white text-neutral-700'
                        }`}
                      >
                        {stockLabel}
                      </span>
                      {product.isLoose && (
                        <span className="absolute right-1.5 top-1.5 sm:right-2.5 sm:top-2.5 rounded-full bg-[#141414] px-1.5 py-0.5 text-[8px] sm:text-[9px] font-bold text-white">
                          LOOSE
                        </span>
                      )}
                      <span className="text-4xl sm:text-6xl select-none drop-shadow-sm">{product.emoji}</span>
                    </div>

                    <div className="flex-1">
                      <h3 className="truncate text-xs sm:text-sm font-extrabold text-[#141414]">
                        {product.name}
                      </h3>
                      <p className="truncate text-[10px] sm:text-[11px] font-medium text-neutral-400">
                        {product.nameLocal}
                      </p>

                      {/* Variant / GST chips (desktop) */}
                      <div className="mt-1.5 hidden sm:flex items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-1">
                          {product.variants.slice(0, 2).map((v) => (
                            <span
                              key={v}
                              className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-bold text-neutral-600"
                            >
                              {v}
                            </span>
                          ))}
                        </div>
                        <span className="shrink-0 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-[#4227A8]">
                          GST {product.gstRatePercent}%
                        </span>
                      </div>
                    </div>

                    {/* Price + Add CTA */}
                    <div className="mt-2 sm:mt-3 flex items-center justify-between gap-1.5 pt-2 border-t border-neutral-100">
                      <div>
                        <span className="text-sm sm:text-base font-extrabold text-[#141414]">
                          {formatINR(product.salePricePaise, { hideZeroDecimals: true })}
                        </span>
                        {product.isLoose && (
                          <span className="text-[9px] sm:text-[10px] font-semibold text-neutral-400"> /kg</span>
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleProductClick(product)}
                          style={{ backgroundColor: accent }}
                          className="rounded-full px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-[11px] font-bold text-white shadow-sm transition hover:brightness-95 active:scale-95"
                        >
                          <span className="sm:hidden">+ Add</span>
                          <span className="hidden sm:inline">Add to Cart</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-2">
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between rounded-2xl bg-white px-4 py-3 shadow-card"
                >
                  <div className="flex items-center gap-3">
                    <div
                      style={{ backgroundColor: product.bgColor }}
                      className="flex h-11 w-11 items-center justify-center rounded-xl text-2xl"
                    >
                      {product.emoji}
                    </div>
                    <div>
                      <p className="text-sm font-bold">{product.name}</p>
                      <p className="text-[11px] text-neutral-500">
                        {product.nameLocal} · GST {product.gstRatePercent}%
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-extrabold">
                      {formatINR(product.salePricePaise)}
                    </span>
                    <button
                      onClick={() => handleProductClick(product)}
                      className="rounded-full bg-[#F25533] px-4 py-1.5 text-xs font-bold text-white"
                    >
                      + Add
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* RIGHT FIXED ORDER DETAILS PANEL (Inspired by Image 1 - KASSO) */}
      <aside className="hidden lg:flex w-[360px] shrink-0 flex-col border-l border-neutral-200 bg-white">
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <h2 className="text-base font-extrabold text-[#141414]">Order Details</h2>
          <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-[10px] font-bold text-neutral-600">
            OID #{nextSeq}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto px-5 pb-3 space-y-4">
          {/* Customer card */}
          <div className="rounded-2xl bg-[#EEF2F6] p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#141414]">Customer</span>
              <button
                onClick={() => setShowNewCustomer(true)}
                className="inline-flex items-center gap-1 rounded-full bg-[#141414] px-2.5 py-1 text-[10px] font-bold text-white hover:bg-neutral-800"
              >
                <UserPlus className="h-3 w-3" /> Add New
              </button>
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-2">
              <select
                value={selectedCustomerId}
                onChange={(e) => onSelectCustomer(e.target.value)}
                className="flex-1 rounded-xl bg-white px-2.5 py-1.5 text-xs font-bold text-[#141414] focus:outline-none"
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.phone})
                  </option>
                ))}
              </select>
              <div className="text-right shrink-0">
                <p className="text-sm font-extrabold text-[#141414]">
                  {selectedCustomer?.purchasesCount ?? 0}
                </p>
                <p className="text-[9px] font-semibold text-neutral-500">Purchases</p>
              </div>
            </div>
            {selectedCustomer && selectedCustomer.khataBalancePaise > 0 && (
              <p className="mt-2 text-[10px] font-bold text-amber-700">
                Khata Due: {formatINR(selectedCustomer.khataBalancePaise)}
              </p>
            )}
            <input
              type="tel"
              maxLength={10}
              value={quickPhone}
              onChange={(e) => setQuickPhone(e.target.value.replace(/\D/g, ''))}
              placeholder="📱 WhatsApp number (10 digits)"
              className="mt-2 w-full rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-[#141414] focus:outline-none"
            />
          </div>

          {/* Cart Items */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#141414]">
                Cart ({cart.length})
              </span>
              {cart.length > 0 && (
                <button
                  onClick={onClearCart}
                  className="rounded-full border border-neutral-200 px-2.5 py-0.5 text-[10px] font-bold text-neutral-500 hover:bg-neutral-100"
                >
                  Clear Cart
                </button>
              )}
            </div>

            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-200 py-10 text-center">
                <ShoppingBag className="h-8 w-8 text-neutral-300 mb-2" />
                <p className="text-xs font-bold text-neutral-500">Cart is empty</p>
                <p className="text-[11px] text-neutral-400 mt-0.5">
                  Tap any product or scan barcode
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {cart.map((ci) => {
                  const p = products.find((prod) => prod.id === ci.productId);
                  if (!p) return null;
                  const computed = billCalc.lines.find((l) => l.id === ci.id);
                  const step = p.isLoose ? 250 : 1;
                  return (
                    <div
                      key={ci.id}
                      className="flex items-center gap-3 rounded-2xl border border-neutral-100 bg-[#FAFAFB] p-2.5"
                    >
                      <div
                        style={{ backgroundColor: p.bgColor }}
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl"
                      >
                        {p.emoji}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-1">
                          <p className="truncate text-xs font-extrabold text-[#141414]">
                            {p.name}
                          </p>
                          <button
                            onClick={() => onRemoveCartItem(ci.id)}
                            className="text-neutral-300 hover:text-red-500"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="text-[10px] font-semibold text-neutral-400">
                          {formatQtyDisplay(ci.qtyBaseUnit, p.baseUnit, p.saleUnit)} · GST{' '}
                          {p.gstRatePercent}%
                        </p>
                        <div className="mt-1.5 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1">
                            <span className="text-xs font-extrabold text-[#141414]">
                              {formatINR(computed?.lineTotalPaise ?? 0)}
                            </span>
                            {onUpdateProductPrice && (
                              <button
                                type="button"
                                onClick={() => {
                                  const entered = window.prompt(
                                    `New price (₹) for ${p.name}:`,
                                    String(Math.round(p.salePricePaise / 100))
                                  );
                                  if (entered !== null) {
                                    const paise = Math.round(Number(entered) * 100);
                                    if (paise > 0) {
                                      onUpdateProductPrice(p.id, paise);
                                      showToast(`Updated ${p.name} to ₹${entered}`);
                                    }
                                  }
                                }}
                                className="rounded-full bg-neutral-200/70 px-1.5 py-0.5 text-[9px] font-bold text-neutral-600 hover:bg-neutral-300"
                                title="Edit price manually"
                              >
                                Edit ₹
                              </button>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 rounded-full bg-white px-1.5 py-0.5 border border-neutral-200">
                            <button
                              onClick={() => onUpdateCartQty(ci.id, -step)}
                              className="flex h-5 w-5 items-center justify-center rounded-full hover:bg-neutral-100"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="min-w-[28px] text-center text-[11px] font-extrabold">
                              {p.isLoose
                                ? ci.qtyBaseUnit >= 1000
                                  ? `${ci.qtyBaseUnit % 1000 === 0 ? ci.qtyBaseUnit / 1000 : (ci.qtyBaseUnit / 1000).toFixed(1)}kg`
                                  : `${ci.qtyBaseUnit}g`
                                : ci.qtyBaseUnit}
                            </span>
                            <button
                              onClick={() => onUpdateCartQty(ci.id, step)}
                              className="flex h-5 w-5 items-center justify-center rounded-full hover:bg-neutral-100"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Payment Details Footer */}
        <div className="border-t border-neutral-200 bg-white px-5 py-4 space-y-3">
          {/* Optional Coupon Toggle */}
          {!showCouponBox && !appliedCoupon ? (
            <button
              type="button"
              onClick={() => setShowCouponBox(true)}
              className="flex items-center gap-1.5 text-[11px] font-bold text-indigo-600 hover:underline"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Have a discount coupon?</span>
            </button>
          ) : (
            <div className="flex items-center justify-between gap-2 rounded-full border border-neutral-200 bg-[#F7F8FA] py-1.5 pl-3 pr-1.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
                <input
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="COUPON"
                  className="w-24 bg-transparent text-[11px] font-bold text-[#141414] focus:outline-none uppercase"
                />
              </div>
              <button
                onClick={handleApplyDiscount}
                className="shrink-0 rounded-full bg-[#141414] px-3 py-1.5 text-[10px] font-bold text-white hover:bg-neutral-800"
              >
                {appliedCoupon ? 'Remove' : 'Apply'}
              </button>
            </div>
          )}

          <div className="space-y-1 text-xs">
            <div className="flex justify-between text-neutral-500">
              <span>Subtotal</span>
              <span className="font-bold text-[#141414]">
                {formatINR(billCalc.subtotalPaise)}
              </span>
            </div>
            {billCalc.totalDiscountPaise > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>Discount</span>
                <span className="font-bold">- {formatINR(billCalc.totalDiscountPaise)}</span>
              </div>
            )}
            <div className="flex justify-between text-neutral-500">
              <span>GST (CGST + SGST)</span>
              <span className="font-bold text-[#141414]">
                {formatINR(billCalc.totalTaxPaise)}
              </span>
            </div>
            <div className="flex justify-between pt-1.5 border-t border-neutral-100 text-sm font-extrabold text-[#141414]">
              <span>Total</span>
              <span>{formatINR(billCalc.grandTotalPaise)}</span>
            </div>
          </div>

          {/* Payment Method pills */}
          <div>
            <p className="mb-1.5 text-[10px] font-bold text-neutral-400">Payment Method</p>
            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  { id: 'card', label: 'Card' },
                  { id: 'upi', label: 'UPI QR' },
                  { id: 'cash', label: 'Cash' },
                  { id: 'udhaar', label: 'Udhaar' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  onClick={() => setPaymentMode(m.id)}
                  className={`rounded-full border py-1.5 text-[10px] font-bold transition ${
                    paymentMode === m.id
                      ? 'border-[#141414] bg-[#141414] text-white'
                      : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Dual CTA buttons — Crystal clear "Print Bill" & "Done · Next Person" */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              disabled={cart.length === 0}
              onClick={() => finishCurrentBillAndNext({ openReceipt: true })}
              className="rounded-full bg-[#141414] py-3 text-[11px] font-bold text-white shadow-sm transition hover:bg-neutral-800 disabled:opacity-40"
            >
              🖨️ Print Bill
            </button>
            <button
              disabled={cart.length === 0}
              onClick={() =>
                finishCurrentBillAndNext({
                  openReceipt: false,
                  sendWhatsApp: quickPhone.length >= 10,
                })
              }
              style={{ backgroundColor: accent }}
              className="rounded-full py-3 text-[11px] font-bold text-white shadow-sm transition hover:brightness-95 disabled:opacity-40"
            >
              {quickPhone.length >= 10 ? '💬 WhatsApp & Next' : '✅ Done · Next'}
            </button>
          </div>
        </div>
      </aside>

      {/* Loose item quick weight / rupee entry modal */}
      {looseProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-[#141414]">{looseProduct.name}</h3>
                <p className="text-xs font-semibold text-neutral-500">
                  Rate: {formatINR(looseProduct.salePricePaise)} / kg
                </p>
              </div>
              <button
                onClick={() => setLooseProduct(null)}
                className="rounded-full p-1 hover:bg-neutral-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-4 mb-2 text-xs font-bold text-neutral-600">Quick Weight</p>
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: '100 g', g: 100 },
                { label: '250 g', g: 250 },
                { label: '500 g', g: 500 },
                { label: '1 kg', g: 1000 },
              ].map((opt) => (
                <button
                  key={opt.g}
                  onClick={() => {
                    onAddToCart(looseProduct, opt.g);
                    showToast(`Added ${opt.label} ${looseProduct.name}`);
                    setLooseProduct(null);
                  }}
                  className="rounded-2xl border border-neutral-200 bg-neutral-50 py-2.5 text-xs font-extrabold hover:border-[#F25533] hover:bg-orange-50"
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <p className="mt-5 mb-2 text-xs font-bold text-neutral-600">
              Or Enter Rupee Amount (“₹20 ka sugar”)
            </p>
            <div className="flex gap-2">
              <input
                type="number"
                value={looseAmountInput}
                onChange={(e) => setLooseAmountInput(e.target.value)}
                className="flex-1 rounded-xl border border-neutral-200 px-3 py-2 text-sm font-extrabold"
                placeholder="₹ Amount"
              />
              <button
                onClick={() => {
                  const paise = Math.round(Number(looseAmountInput) * 100);
                  const grams = amountPaiseToBaseQty(paise, looseProduct.salePricePaise);
                  if (grams > 0) {
                    onAddToCart(looseProduct, grams);
                    showToast(`Added ₹${looseAmountInput} (${grams}g)`);
                  }
                  setLooseProduct(null);
                }}
                className="rounded-xl bg-[#F25533] px-4 py-2 text-xs font-bold text-white"
              >
                Add ₹{looseAmountInput || 0}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Customer modal */}
      {showNewCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-extrabold text-[#141414]">Add Customer</h3>
            <div className="mt-4 space-y-3">
              <input
                value={newCustName}
                onChange={(e) => setNewCustName(e.target.value)}
                placeholder="Customer Name"
                className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm font-semibold"
              />
              <input
                value={newCustPhone}
                onChange={(e) => setNewCustPhone(e.target.value)}
                placeholder="Phone Number"
                maxLength={10}
                className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm font-semibold"
              />
            </div>
            <div className="mt-5 flex gap-2">
              <button
                onClick={() => setShowNewCustomer(false)}
                className="flex-1 rounded-xl border border-neutral-200 py-2.5 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (!newCustName.trim()) return;
                  onAddCustomer({
                    name: newCustName.trim(),
                    phone: newCustPhone.trim() || '9800000000',
                  });
                  setNewCustName('');
                  setNewCustPhone('');
                  setShowNewCustomer(false);
                  showToast('Customer added');
                }}
                className="flex-1 rounded-xl bg-[#141414] py-2.5 text-xs font-bold text-white"
              >
                Save Customer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Unknown barcode quick sheet — 3-Layer Auto-Lookup + 1-Tap Save & Add to Bill */}
      {unknownCode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                {quickLookupState === 'loading' ? (
                  <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700">
                    Searching Global Catalog...
                  </span>
                ) : quickLookupState === 'global_db' ? (
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                    ✓ Found in Vyapro Global Catalog
                  </span>
                ) : quickLookupState === 'open_food_facts' ? (
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                    ✓ Auto-filled via Open Food Facts
                  </span>
                ) : (
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                    New Barcode — Save Once Forever
                  </span>
                )}
                <h3 className="mt-1.5 text-lg font-extrabold font-mono text-[#141414]">
                  {unknownCode}
                </h3>
                <p className="text-xs text-neutral-500">
                  Enter name & price to save and add straight to this bill.
                </p>
              </div>
              <button
                onClick={() => setUnknownCode(null)}
                className="rounded-full p-1 hover:bg-neutral-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-2.5">
              <input
                value={quickProdName}
                onChange={(e) => setQuickProdName(e.target.value)}
                placeholder="Product name (e.g. Maggi 70g)"
                className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-xs font-semibold"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  autoFocus
                  value={quickProdPrice}
                  onChange={(e) => setQuickProdPrice(e.target.value)}
                  placeholder="Price (₹)"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-xs font-extrabold"
                />
                <select
                  value={quickProdGst}
                  onChange={(e) => setQuickProdGst(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-xs font-bold"
                >
                  <option value="0">GST 0%</option>
                  <option value="5">GST 5%</option>
                  <option value="12">GST 12%</option>
                  <option value="18">GST 18%</option>
                </select>
              </div>
              {/* 1-Tap Quick-Price Chips for instant entry */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-bold text-neutral-400">Quick ₹:</span>
                {['5', '10', '20', '30', '50', '100'].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setQuickProdPrice(amt)}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-extrabold transition ${
                      quickProdPrice === amt
                        ? 'border-[#141414] bg-[#141414] text-white'
                        : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    ₹{amt}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-5 flex gap-2">
              <button
                onClick={() => setUnknownCode(null)}
                className="flex-1 rounded-xl border border-neutral-200 py-2.5 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                disabled={!quickProdName.trim() || !quickProdPrice}
                onClick={() => {
                  const paise = Math.round(Number(quickProdPrice) * 100);
                  if (paise <= 0) return;
                  const newProd: Omit<Product, 'id'> = {
                    name: quickProdName.trim(),
                    nameLocal: quickProdName.trim(),
                    categoryId: categories[0]?.id ?? 'staples',
                    brand: '',
                    barcode: unknownCode,
                    hsnCode: '2106',
                    gstRatePercent: Number(quickProdGst) || 0,
                    mrpPaise: paise,
                    salePricePaise: paise,
                    costPricePaise: Math.round(paise * 0.85),
                    isLoose: false,
                    baseUnit: 'pcs',
                    saleUnit: 'pkt',
                    stockBaseUnit: 20,
                    reorderLevelBaseUnit: 5,
                    variants: ['1 pkt'],
                    emoji: '📦',
                    bgColor: '#E4ECE7',
                    newest: true,
                  };
                  onQuickCreateAndAdd?.(newProd);
                  void teachGlobalBarcode({
                    barcode: unknownCode,
                    name: newProd.name,
                    hsnCode: newProd.hsnCode,
                    gstRatePercent: newProd.gstRatePercent,
                    pricePaise: newProd.salePricePaise,
                  });
                  showToast(`Saved & added ${newProd.name}`);
                  setUnknownCode(null);
                }}
                style={{ backgroundColor: accent }}
                className="flex-1 rounded-xl py-2.5 text-xs font-bold text-white disabled:opacity-40"
              >
                Save & Add to Bill
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Voice Billing Modal */}
      {voiceOpen && (
        <VoiceBillingModal
          products={products}
          accentColor={accent}
          onConfirmAdd={(items, transcript) => {
            items.forEach(({ product, name, qtyBaseUnit, isLoose, unitPricePaise }) => {
              if (product) {
                onAddToCart(product, qtyBaseUnit);
              } else {
                const newProd: Omit<Product, 'id'> = {
                  name,
                  nameLocal: name,
                  categoryId: categories[0]?.id ?? 'staples',
                  brand: '',
                  barcode: `V${Date.now().toString().slice(-5)}`,
                  hsnCode: '2106',
                  gstRatePercent: 0,
                  mrpPaise: unitPricePaise,
                  salePricePaise: unitPricePaise,
                  costPricePaise: Math.round(unitPricePaise * 0.85),
                  isLoose,
                  baseUnit: isLoose ? 'g' : 'pcs',
                  saleUnit: isLoose ? 'kg' : 'pkt',
                  stockBaseUnit: isLoose ? 20000 : 20,
                  reorderLevelBaseUnit: isLoose ? 5000 : 5,
                  variants: [isLoose ? '1kg' : '1 pkt'],
                  emoji: isLoose ? '⚖️' : '📦',
                  bgColor: '#E4ECE7',
                };
                onQuickCreateAndAdd?.(newProd);
              }
            });
            showToast(`Voice added ${items.length} item(s): "${transcript}"`);
          }}
          onClose={() => setVoiceOpen(false)}
        />
      )}

      {/* MOBILE STICKY BOTTOM BILL BAR (Previously cart was hidden on mobile!) */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-neutral-200 bg-white px-4 py-3 shadow-[0_-8px_24px_rgba(0,0,0,0.08)] lg:hidden">
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={() => setMobileCartOpen(true)}
            className="flex flex-1 items-center gap-2.5 text-left"
          >
            <div
              style={{ backgroundColor: accent }}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white font-extrabold text-xs"
            >
              {cart.length}
            </div>
            <div>
              <p className="text-xs font-extrabold text-[#141414]">
                Bill #{nextSeq} · {formatINR(billCalc.grandTotalPaise, { hideZeroDecimals: true })}
              </p>
              <p className="text-[10px] font-semibold text-neutral-500">
                {cart.length === 0 ? 'Scan or tap items to start' : 'Tap to view, edit or remove'}
              </p>
            </div>
          </button>

          {cart.length > 0 && (
            <button
              onClick={() => finishCurrentBillAndNext({ openReceipt: false })}
              style={{ backgroundColor: accent }}
              className="shrink-0 rounded-full px-4 py-2.5 text-xs font-extrabold text-white shadow"
            >
              ✅ Done · Next
            </button>
          )}
        </div>
      </div>

      {/* MOBILE FULL BILL DRAWER (View / Remove / Edit Price / Print / Clear) */}
      {mobileCartOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/50 backdrop-blur-sm lg:hidden">
          <div className="flex max-h-[88vh] flex-col rounded-t-[28px] bg-white p-5 shadow-2xl">
            <div className="mb-3 flex items-center justify-between border-b border-neutral-100 pb-3">
              <div>
                <h3 className="text-base font-extrabold">Current Bill #{nextSeq}</h3>
                <p className="text-[11px] text-neutral-500">
                  {cart.length} item(s) · Total {formatINR(billCalc.grandTotalPaise)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {cart.length > 0 && (
                  <button
                    onClick={() => {
                      onClearCart();
                      setMobileCartOpen(false);
                    }}
                    className="rounded-full border border-red-200 px-3 py-1 text-[11px] font-bold text-red-600"
                  >
                    Clear
                  </button>
                )}
                <button
                  onClick={() => setMobileCartOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2.5 py-1">
              {cart.length === 0 ? (
                <p className="py-10 text-center text-xs font-semibold text-neutral-400">
                  Bill is empty. Scan a barcode or tap any product!
                </p>
              ) : (
                cart.map((ci) => {
                  const p = products.find((prod) => prod.id === ci.productId);
                  if (!p) return null;
                  const computed = billCalc.lines.find((l) => l.id === ci.id);
                  const step = p.isLoose ? 250 : 1;
                  return (
                    <div
                      key={ci.id}
                      className="flex items-center justify-between gap-2 rounded-2xl bg-[#F7F7F8] p-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-extrabold">{p.name}</p>
                        <div className="mt-1 flex items-center gap-2">
                          <span className="text-xs font-bold text-[#141414]">
                            {formatINR(computed?.lineTotalPaise ?? 0)}
                          </span>
                          {onUpdateProductPrice && (
                            <button
                              onClick={() => {
                                const entered = window.prompt(
                                  `New price (₹) for ${p.name}:`,
                                  String(Math.round(p.salePricePaise / 100))
                                );
                                if (entered !== null && Number(entered) > 0) {
                                  onUpdateProductPrice(p.id, Math.round(Number(entered) * 100));
                                }
                              }}
                              className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-neutral-600 border border-neutral-200"
                            >
                              Edit ₹
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => onUpdateCartQty(ci.id, -step)}
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-white border border-neutral-200"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[26px] text-center text-xs font-extrabold">
                          {p.isLoose ? `${ci.qtyBaseUnit}g` : ci.qtyBaseUnit}
                        </span>
                        <button
                          onClick={() => onUpdateCartQty(ci.id, step)}
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-white border border-neutral-200"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => onRemoveCartItem(ci.id)}
                          className="ml-1 flex h-7 w-7 items-center justify-center rounded-full bg-red-50 text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Customer WhatsApp Number + Payment Mode + Print / WhatsApp / Next Customer */}
            <div className="mt-3 border-t border-neutral-100 pt-3 space-y-2.5">
              <input
                type="tel"
                maxLength={10}
                value={quickPhone}
                onChange={(e) => setQuickPhone(e.target.value.replace(/\D/g, ''))}
                placeholder="📱 Customer WhatsApp no. (10 digits, optional)"
                className="w-full rounded-xl border border-neutral-200 bg-[#F7F7F8] px-3.5 py-2.5 text-xs font-semibold text-[#141414] focus:border-[#141414] focus:bg-white focus:outline-none"
              />
              <div className="grid grid-cols-4 gap-1.5">
                {(['cash', 'upi', 'card', 'udhaar'] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setPaymentMode(m)}
                    className={`rounded-full border py-1.5 text-[11px] font-bold uppercase ${
                      paymentMode === m
                        ? 'border-[#141414] bg-[#141414] text-white'
                        : 'border-neutral-200 text-neutral-600'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  disabled={cart.length === 0}
                  onClick={() => finishCurrentBillAndNext({ openReceipt: true })}
                  className="rounded-full bg-[#141414] py-3 text-[11px] font-bold text-white disabled:opacity-40"
                >
                  🖨️ Print
                </button>
                <button
                  disabled={cart.length === 0}
                  onClick={() => finishCurrentBillAndNext({ openReceipt: false, sendWhatsApp: true })}
                  className="rounded-full bg-emerald-600 py-3 text-[11px] font-bold text-white disabled:opacity-40"
                >
                  💬 WhatsApp
                </button>
                <button
                  disabled={cart.length === 0}
                  onClick={() => finishCurrentBillAndNext({ openReceipt: false })}
                  style={{ backgroundColor: accent }}
                  className="rounded-full py-3 text-[11px] font-bold text-white disabled:opacity-40"
                >
                  ✅ Done · Next
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#141414] px-5 py-2.5 text-xs font-bold text-white shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
};
