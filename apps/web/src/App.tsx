import React, { useEffect, useState } from 'react';
import { calculateInvoice, deductBatchesFefo, formatINR } from '@kiranaos/shared';
import {
  enqueueSyncOp,
  flushSyncQueue,
  getSyncQueue,
  hydrateSyncQueue,
} from './lib/offlineQueue';
import {
  INDUSTRY_CATEGORIES,
  INDUSTRY_COMMUNITY_GROUPS,
  INDUSTRY_META,
  INDUSTRY_PRODUCTS,
  SEED_STORE,
} from './data/seedData';
import {
  ActiveRole,
  AppScreen,
  AuditLogEntry,
  CartItem,
  CommunityAccessAudit,
  CommunityGroup,
  CommunityMember,
  CommunityMessage,
  Customer,
  IndustryType,
  InventoryBatch,
  InvoiceRecord,
  KhataEntry,
  Product,
  PurchaseRecord,
  RegisteredShop,
  ShopCoupon,
  StockMovement,
  StoreProfile,
  SubscriptionStatus,
  Supplier,
  SupplierLedgerEntry,
} from './types';
import { OnboardingAuth } from './components/OnboardingAuth';
import { LandingPage } from './components/LandingPage';
import { UiLang } from './lib/i18n';
import { DukaanCircle } from './components/DukaanCircle';
import { PosScreen } from './components/PosScreen';
import { OwnerDashboard } from './components/OwnerDashboard';
import { AppShell } from './components/AppShell';
import { MoreHub } from './components/MoreHub';
import { SuppliersView } from './components/SuppliersView';
import { InvoiceReceipt } from './components/InvoiceReceipt';
import {
  CustomersView,
  ProductsView,
  SalesView,
  SettingsView,
  ShiftView,
} from './components/SecondaryViews';
import {
  AuditLogView,
  PhotoStockModal,
  StorefrontView,
} from './components/StorefrontAndAudit';
import {
  AppOwnerAdminView,
  PendingApprovalScreen,
  ShopCouponsView,
} from './components/AppOwnerAdmin';
import {
  fetchAllShopData,
  fetchRegisteredShops,
  fetchSupplierData,
  insertRegisteredShop,
  removeCouponRemote,
  syncAuditLog,
  syncCoupon,
  syncCustomer,
  syncInvoice,
  syncKhataEntry,
  syncProduct,
  syncPurchase,
  syncSupplier,
  syncSupplierLedger,
  updateShopApproval,
} from './lib/supabaseSync';

const STORAGE_KEY = 'vyapro_prod_v1';

export function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showLanding, setShowLanding] = useState(true);
  const [authInitialTab, setAuthInitialTab] = useState<'login' | 'register'>('login');
  const [uiLang, setUiLang] = useState<UiLang>('hinglish');
  const [activeShopId, setActiveShopId] = useState<string>('default-shop');
  const [pendingShop, setPendingShop] = useState<RegisteredShop | null>(null);
  const [screen, setScreen] = useState<AppScreen>('dashboard');
  const [store, setStore] = useState<StoreProfile>(SEED_STORE);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [khataEntries, setKhataEntries] = useState<KhataEntry[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [coupons, setCoupons] = useState<ShopCoupon[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [purchases, setPurchases] = useState<PurchaseRecord[]>([]);
  const [supplierLedger, setSupplierLedger] = useState<SupplierLedgerEntry[]>([]);
  const [batches, setBatches] = useState<InventoryBatch[]>([]);
  const [stockMovements, setStockMovements] = useState<StockMovement[]>([]);
  const [registeredShops, setRegisteredShops] = useState<RegisteredShop[]>([]);
  const [communityGroups, setCommunityGroups] = useState<CommunityGroup[]>(() =>
    Object.values(INDUSTRY_COMMUNITY_GROUPS).flat()
  );
  const [communityMembers] = useState<CommunityMember[]>([]);
  const [communityMessages, setCommunityMessages] = useState<CommunityMessage[]>([]);
  const [communityAudit, setCommunityAudit] = useState<CommunityAccessAudit[]>([]);
  const [activeInvoiceId, setActiveInvoiceId] = useState<string>('');
  const [photoStockOpen, setPhotoStockOpen] = useState(false);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [isOffline, setIsOffline] = useState(false);
  const [pendingSyncCount, setPendingSyncCount] = useState(0);

  const pushAudit = (
    action: AuditLogEntry['action'],
    summary: string,
    severity: 'info' | 'warn' = 'info'
  ) => {
    const entry: AuditLogEntry = {
      id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      actor: `${store.ownerName} (Shop Owner)`,
      action,
      summary,
      severity,
      createdAt: new Date().toISOString(),
    };
    setAuditLogs((prev) => [entry, ...prev]);
    if (!isOffline) void syncAuditLog(activeShopId, entry);
  };

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.store) setStore({ ...SEED_STORE, ...parsed.store });
        if (parsed.products) setProducts(parsed.products);
        if (parsed.customers) setCustomers(parsed.customers);
        if (parsed.invoices) setInvoices(parsed.invoices);
        if (parsed.khataEntries) setKhataEntries(parsed.khataEntries);
        if (parsed.auditLogs) setAuditLogs(parsed.auditLogs);
        if (parsed.coupons) setCoupons(parsed.coupons);
        if (parsed.suppliers) setSuppliers(parsed.suppliers);
        if (parsed.purchases) setPurchases(parsed.purchases);
        if (parsed.supplierLedger) setSupplierLedger(parsed.supplierLedger);
        if (parsed.batches) setBatches(parsed.batches);
        if (parsed.stockMovements) setStockMovements(parsed.stockMovements);
        if (parsed.registeredShops) setRegisteredShops(parsed.registeredShops);
      }
      setPendingSyncCount(getSyncQueue().length);
      void hydrateSyncQueue().then((q) => {
        setPendingSyncCount(q.length);
        if (q.length > 0 && typeof navigator !== 'undefined' && navigator.onLine) {
          onOnline();
        }
      });
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setIsOffline(true);
      }
    } catch {
      // ignore corrupted storage
    }

    const onOnline = () => {
      setIsOffline(false);
      void flushSyncQueue(async (op) => {
        if (op.kind === 'invoice') await syncInvoice(op.shopId, op.payload as InvoiceRecord);
        else if (op.kind === 'product') await syncProduct(op.shopId, op.payload as Product);
        else if (op.kind === 'customer') await syncCustomer(op.shopId, op.payload as Customer);
        else if (op.kind === 'khata') await syncKhataEntry(op.shopId, op.payload as KhataEntry);
        else if (op.kind === 'supplier') await syncSupplier(op.shopId, op.payload as Supplier);
        else if (op.kind === 'purchase') await syncPurchase(op.shopId, op.payload as PurchaseRecord);
        else if (op.kind === 'supplier_ledger') await syncSupplierLedger(op.shopId, op.payload as SupplierLedgerEntry);
        return true;
      }).then((res) => {
        setPendingSyncCount(res.remaining.length);
        if (res.syncedCount > 0) {
          setInvoices((invs) => invs.map((i) => ({ ...i, synced: true })));
        }
      });
    };
    const onOffline = () => setIsOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    // Hydrate live Registered Shops from Mumbai Supabase when online
    fetchRegisteredShops().then((remoteShops) => {
      if (remoteShops !== null) {
        setRegisteredShops(remoteShops);
      }
    });

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          store,
          products,
          customers,
          invoices,
          khataEntries,
          auditLogs,
          coupons,
          suppliers,
          purchases,
          supplierLedger,
          batches,
          stockMovements,
          registeredShops,
        })
      );
    } catch {
      // ignore quota errors
    }
  }, [store, products, customers, invoices, khataEntries, auditLogs, coupons, suppliers, purchases, supplierLedger, batches, stockMovements, registeredShops]);

  const categories = INDUSTRY_CATEGORIES[store.industry] ?? INDUSTRY_CATEGORIES.kirana;
  const nextSeq = invoices.length > 0 ? Math.max(...invoices.map((i) => i.seq)) + 1 : 1;

  const handleAuthenticated = (
    updatedStore?: Partial<StoreProfile>,
    role: ActiveRole = 'shop_owner',
    isNewRegistration = false
  ) => {
    if (updatedStore) setStore((s) => ({ ...s, ...updatedStore }));

    // If a brand-new shop registers, require App Owner offline-payment approval first!
    if (isNewRegistration && updatedStore) {
      const newShop: RegisteredShop = {
        id: `shop-${Date.now()}`,
        shopName: updatedStore.name || 'New Retail Shop',
        ownerName: updatedStore.ownerName || 'Shop Owner',
        phone: updatedStore.phone || '9800000000',
        email: updatedStore.email || 'owner@vyapro.in',
        address: updatedStore.city || 'India',
        industry: updatedStore.industry || 'kirana',
        monthlyFeeRupees: 400,
        approved: false,
        subscriptionStatus: 'free',
        communityEnabled: false,
        communitySuspended: false,
        paymentNote: 'Pending ₹400 offline payment',
        createdAt: new Date().toISOString(),
      };
      setRegisteredShops((prev) => [newShop, ...prev]);
      void insertRegisteredShop(newShop);
      setPendingShop(newShop);
      setIsAuthenticated(false);
      return;
    }

    setPendingShop(null);
    setIsAuthenticated(true);
    if (role === 'app_owner') {
      setScreen('admin');
    } else if (role === 'cashier') {
      setScreen('pos');
    } else {
      // Shop Owner lands on Shop Owner Dashboard (NOT Cashier POS!)
      setScreen('dashboard');
    }
  };

  const handleSwitchIndustry = (industry: IndustryType) => {
    const nextProds = INDUSTRY_PRODUCTS[industry] ?? INDUSTRY_PRODUCTS.kirana;
    setProducts(nextProds);
    setCart([]);
    setStore((prev) => ({
      ...prev,
      industry,
      name: INDUSTRY_META[industry].sampleShop,
    }));
    pushAudit('SETTINGS_CHANGED', `Switched shop mode to ${INDUSTRY_META[industry].label}`);
  };

  const handleAddToCart = (product: Product, qtyBaseUnit = 1) => {
    setCart((prev) => {
      const existing = prev.find((ci) => ci.productId === product.id);
      if (existing) {
        return prev.map((ci) =>
          ci.productId === product.id
            ? { ...ci, qtyBaseUnit: ci.qtyBaseUnit + qtyBaseUnit }
            : ci
        );
      }
      return [
        ...prev,
        {
          id: `ci-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          productId: product.id,
          qtyBaseUnit,
          discountPaise: 0,
        },
      ];
    });
  };

  const handleUpdateCartQty = (cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((ci) =>
          ci.id === cartItemId ? { ...ci, qtyBaseUnit: ci.qtyBaseUnit + delta } : ci
        )
        .filter((ci) => ci.qtyBaseUnit > 0)
    );
  };

  const handleRemoveCartItem = (cartItemId: string) => {
    setCart((prev) => prev.filter((ci) => ci.id !== cartItemId));
  };

  const handleAddCustomer = (data: { name: string; phone: string; initialBalancePaise?: number }) => {
    const initialBal = Math.max(0, Math.round(data.initialBalancePaise ?? 0));
    const newCust: Customer = {
      id: `c-${Date.now()}`,
      name: data.name,
      phone: data.phone,
      creditLimitPaise: 300000,
      khataBalancePaise: initialBal,
      purchasesCount: 0,
      loyaltyPoints: 0,
      reliability: 'new',
      dueDateLabel: 'Not set',
    };
    setCustomers((prev) => [newCust, ...prev]);
    setSelectedCustomerId(newCust.id);
    if (!isOffline) void syncCustomer(activeShopId, newCust);
    if (initialBal > 0) {
      const entry: KhataEntry = {
        id: `k-${Date.now()}`,
        customerId: newCust.id,
        type: 'credit_sale',
        amountPaise: initialBal,
        mode: 'udhaar',
        note: 'Opening udhaar balance',
        createdAt: new Date().toISOString(),
      };
      setKhataEntries((prev) => [entry, ...prev]);
      if (!isOffline) void syncKhataEntry(activeShopId, entry);
    }
    return newCust.id;
  };

  const handleAddKhataCredit = (customerId: string, amountPaise: number, note = 'Udhaar added') => {
    if (amountPaise <= 0) return;
    setCustomers((prev) =>
      prev.map((c) =>
        c.id === customerId
          ? { ...c, khataBalancePaise: c.khataBalancePaise + amountPaise }
          : c
      )
    );
    const entry: KhataEntry = {
      id: `k-${Date.now()}`,
      customerId,
      type: 'credit_sale',
      amountPaise,
      mode: 'udhaar',
      note,
      createdAt: new Date().toISOString(),
    };
    setKhataEntries((prev) => [entry, ...prev]);
    if (!isOffline) void syncKhataEntry(activeShopId, entry);
  };

  const handlePlaceOrder = (params: {
    mode: 'cash' | 'upi' | 'card' | 'udhaar';
    discountPaise: number;
    openReceipt: boolean;
    customerPhoneOverride?: string;
    sendWhatsApp?: boolean;
  }) => {
    if (cart.length === 0) return;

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

    const calc = calculateInvoice({
      lines,
      gstScheme: store.gstScheme,
      isInterState: false,
      billDiscountPaise: params.discountPaise,
      enableRoundOff: true,
    });

    const customer = customers.find((c) => c.id === selectedCustomerId) ?? customers[0];
    const phoneToUse = params.customerPhoneOverride?.trim() || customer?.phone || '';
    const isUdhaar = params.mode === 'udhaar';

    const newInvoice: InvoiceRecord = {
      id: `inv-${Date.now()}`,
      invoiceNo: String(nextSeq),
      seq: nextSeq,
      createdAt: new Date().toISOString(),
      customerId: customer?.id ?? null,
      customerName: customer?.name ?? 'Walk-in Customer',
      customerPhone: phoneToUse,
      cashierName: 'Cashier Desk',
      gstScheme: store.gstScheme,
      items: calc.lines.map((l) => {
        const p = products.find((prod) => prod.id === l.productId)!;
        return {
          productId: p.id,
          name: p.name,
          emoji: p.emoji,
          bgColor: p.bgColor,
          hsnCode: p.hsnCode,
          qtyBaseUnit: l.qtyBaseUnit,
          baseUnit: p.baseUnit,
          saleUnit: p.saleUnit,
          mrpPaise: p.mrpPaise,
          unitPricePaise: p.salePricePaise,
          costPricePaise: p.costPricePaise,
          gstRatePercent: p.gstRatePercent,
          taxPerUnitPaise: Math.round(l.totalTaxPaise / Math.max(1, l.displayQty)),
          taxablePaise: l.taxablePaise,
          cgstPaise: l.cgstPaise,
          sgstPaise: l.sgstPaise,
          lineTotalPaise: l.lineTotalPaise,
        };
      }),
      subtotalPaise: calc.subtotalPaise,
      discountPaise: calc.totalDiscountPaise,
      taxablePaise: calc.taxablePaise,
      cgstPaise: calc.cgstPaise,
      sgstPaise: calc.sgstPaise,
      roundOffPaise: calc.roundOffPaise,
      grandTotalPaise: calc.grandTotalPaise,
      receivedPaise: isUdhaar ? 0 : calc.grandTotalPaise,
      balancePaise: isUdhaar ? calc.grandTotalPaise : 0,
      payments: [{ mode: params.mode, amountPaise: calc.grandTotalPaise }],
      status: 'finalized',
      synced: !isOffline,
    };

    setProducts((prev) =>
      prev.map((p) => {
        const ci = cart.find((c) => c.productId === p.id);
        return ci ? { ...p, stockBaseUnit: p.stockBaseUnit - ci.qtyBaseUnit } : p;
      })
    );

    // FEFO batch deduction + stock movement trail
    setBatches((prev) => {
      let next = prev;
      for (const ci of cart) {
        const prodBatches = next.filter((b) => b.productId === ci.productId);
        if (prodBatches.length > 0) {
          const updatedProdBatches = deductBatchesFefo(prodBatches, ci.qtyBaseUnit);
          next = next.map((b) => updatedProdBatches.find((u) => u.id === b.id) ?? b);
        }
      }
      return next;
    });
    const saleMovements: StockMovement[] = calc.lines.map((l, i) => ({
      id: `sm-sale-${Date.now()}-${i}`,
      productId: l.productId,
      productName: l.name,
      type: 'sale',
      qtyDelta: -l.qtyBaseUnit,
      note: `Bill #${newInvoice.invoiceNo}`,
      createdAt: newInvoice.createdAt,
    }));
    setStockMovements((prev) => [...saleMovements, ...prev]);

    if (isOffline) {
      const q = enqueueSyncOp({ id: newInvoice.id, kind: 'invoice', shopId: activeShopId, payload: newInvoice });
      setPendingSyncCount(q.length);
    }

    if (customer) {
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === customer.id
            ? {
                ...c,
                purchasesCount: c.purchasesCount + 1,
                khataBalancePaise: isUdhaar
                  ? c.khataBalancePaise + calc.grandTotalPaise
                  : c.khataBalancePaise,
              }
            : c
        )
      );
      if (isUdhaar) {
        setKhataEntries((prev) => [
          {
            id: `k-${Date.now()}`,
            customerId: customer.id,
            type: 'credit_sale',
            amountPaise: calc.grandTotalPaise,
            mode: 'udhaar',
            note: `Invoice #${newInvoice.invoiceNo}`,
            invoiceNo: newInvoice.invoiceNo,
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ]);
      }
    }

    pushAudit(
      'BILL_CREATED',
      `Cashier created Bill #${newInvoice.invoiceNo} for ${formatINR(calc.grandTotalPaise)} (${params.mode.toUpperCase()})`,
      params.discountPaise > 0 ? 'warn' : 'info'
    );

    setInvoices((prev) => [newInvoice, ...prev]);
    if (!isOffline) void syncInvoice(activeShopId, newInvoice);
    setActiveInvoiceId(newInvoice.id);
    if (isOffline) setPendingSyncCount((c) => c + 1);
    setCart([]);

    // Sync supplier data lazily if online
    if (!isOffline && suppliers.length === 0) {
      void fetchSupplierData(activeShopId).then((res) => {
        if (res) {
          if (res.suppliers.length) setSuppliers(res.suppliers);
          if (res.purchases.length) setPurchases(res.purchases);
          if (res.supplierLedger.length) setSupplierLedger(res.supplierLedger);
        }
      });
    }

    if (params.sendWhatsApp) {
      const msg = [
        `*${store.name}* — Bill #${newInvoice.invoiceNo}`,
        ...newInvoice.items.map((it) => `• ${it.name} × ${it.qtyBaseUnit} = ${formatINR(it.lineTotalPaise)}`),
        `*Total: ${formatINR(newInvoice.grandTotalPaise)}*`,
        store.upiVpa ? `UPI: ${store.upiVpa}` : '',
        `Thank you! 🙏`,
      ]
        .filter(Boolean)
        .join('\n');
      const targetUrl = phoneToUse.length >= 10
        ? `https://wa.me/91${phoneToUse}?text=${encodeURIComponent(msg)}`
        : `https://wa.me/?text=${encodeURIComponent(msg)}`;
      window.open(targetUrl, '_blank');
    }

    if (params.openReceipt) {
      setScreen('invoice');
    }
  };

  const handleReceiveKhataPayment = (customerId: string, amountPaise: number, mode: 'cash' | 'upi' = 'upi') => {
    const cust = customers.find((c) => c.id === customerId);
    setCustomers((prev) =>
      prev.map((c) =>
        c.id === customerId
          ? { ...c, khataBalancePaise: Math.max(0, c.khataBalancePaise - amountPaise) }
          : c
      )
    );
    const entry: KhataEntry = {
      id: `k-${Date.now()}`,
      customerId,
      type: 'payment',
      amountPaise,
      mode,
      note: `Khata payment received (${mode.toUpperCase()})`,
      createdAt: new Date().toISOString(),
    };
    setKhataEntries((prev) => [entry, ...prev]);
    if (!isOffline) void syncKhataEntry(activeShopId, entry);
    pushAudit('KHATA_PAYMENT', `Received ${formatINR(amountPaise)} from ${cust?.name ?? 'Customer'}`);
  };

  const handleAddSupplier = (data: {
    name: string;
    phone: string;
    businessName: string;
    address: string;
  }) => {
    const newSup: Supplier = {
      id: `sup-${Date.now()}`,
      name: data.name,
      phone: data.phone,
      businessName: data.businessName,
      address: data.address,
      balancePaise: 0,
      totalPurchasesPaise: 0,
      createdAt: new Date().toISOString(),
    };
    setSuppliers((prev) => [newSup, ...prev]);
    if (!isOffline) void syncSupplier(activeShopId, newSup);
    return newSup.id;
  };

  const handleConfirmPurchase = (purchase: PurchaseRecord): boolean => {
    // Idempotency guard: prevent duplicate stock updates if submitted twice
    if (
      purchases.some(
        (p) => p.id === purchase.id || (p.idempotencyKey && p.idempotencyKey === purchase.idempotencyKey)
      )
    ) {
      return false;
    }

    setPurchases((prev) => [{ ...purchase, synced: !isOffline }, ...prev]);
    if (!isOffline) void syncPurchase(activeShopId, purchase);
    else setPendingSyncCount((c) => c + 1);

    // Increase inventory automatically in base units & update cost price
    setProducts((prev) =>
      prev.map((prod) => {
        const line = purchase.items.find((it) => it.productId === prod.id);
        if (!line) return prod;
        const updated: Product = {
          ...prod,
          stockBaseUnit: prod.stockBaseUnit + line.baseQtyAdded,
          costPricePaise: line.purchasePricePaise > 0 ? line.purchasePricePaise : prod.costPricePaise,
        };
        if (!isOffline) void syncProduct(activeShopId, updated);
        return updated;
      })
    );

    // Update supplier balance & ledger
    setSuppliers((prev) =>
      prev.map((sup) => {
        if (sup.id !== purchase.supplierId) return sup;
        const updated: Supplier = {
          ...sup,
          totalPurchasesPaise: sup.totalPurchasesPaise + purchase.totalPaise,
          balancePaise: sup.balancePaise + purchase.balancePaise,
        };
        if (!isOffline) void syncSupplier(activeShopId, updated);
        return updated;
      })
    );

    const newLedgerEntries: SupplierLedgerEntry[] = [
      {
        id: `sl-pur-${Date.now()}`,
        supplierId: purchase.supplierId,
        type: 'purchase',
        amountPaise: purchase.totalPaise,
        mode: purchase.paymentMode,
        note: `Purchase ${purchase.purchaseNo} (${purchase.items.length} items)`,
        purchaseId: purchase.id,
        createdAt: purchase.createdAt,
      },
    ];
    if (purchase.paidPaise > 0) {
      newLedgerEntries.unshift({
        id: `sl-pay-${Date.now() + 1}`,
        supplierId: purchase.supplierId,
        type: 'payment',
        amountPaise: purchase.paidPaise,
        mode: purchase.paymentMode,
        note: `Paid at purchase ${purchase.purchaseNo}`,
        purchaseId: purchase.id,
        createdAt: purchase.createdAt,
      });
    }
    setSupplierLedger((prev) => [...newLedgerEntries, ...prev]);
    if (!isOffline) newLedgerEntries.forEach((e) => void syncSupplierLedger(activeShopId, e));

    if (purchase.items.some((it) => it.batchNo || it.expiryDate)) {
      const newBatches: InventoryBatch[] = purchase.items
        .filter((it) => it.batchNo || it.expiryDate)
        .map((it, idx) => ({
          id: `bat-${Date.now()}-${idx}`,
          productId: it.productId,
          batchNo: it.batchNo || purchase.purchaseNo,
          expiryDate: it.expiryDate,
          qtyBaseUnit: it.baseQtyAdded,
          purchasePricePaise: it.purchasePricePaise,
          purchaseId: purchase.id,
          createdAt: purchase.createdAt,
        }));
      setBatches((prev) => [...newBatches, ...prev]);
    }
    const purMovements: StockMovement[] = purchase.items.map((it, idx) => ({
      id: `sm-pur-${Date.now()}-${idx}`,
      productId: it.productId,
      productName: it.productName,
      type: 'purchase',
      qtyDelta: it.baseQtyAdded,
      note: `Purchase ${purchase.purchaseNo} (${purchase.supplierName})`,
      createdAt: purchase.createdAt,
    }));
    setStockMovements((prev) => [...purMovements, ...prev]);

    pushAudit(
      'STOCK_ADDED',
      `Purchase ${purchase.purchaseNo} from ${purchase.supplierName}: ${formatINR(purchase.totalPaise)}`
    );
    return true;
  };

  const handleCancelPurchase = (purchaseId: string) => {
    const target = purchases.find((p) => p.id === purchaseId);
    if (!target || target.status === 'cancelled') return;

    // Mark purchase cancelled (never silently delete financial history)
    setPurchases((prev) =>
      prev.map((p) => (p.id === purchaseId ? { ...p, status: 'cancelled' } : p))
    );

    // Reverse stock added by this purchase
    setProducts((prev) =>
      prev.map((prod) => {
        const line = target.items.find((it) => it.productId === prod.id);
        if (!line) return prod;
        const updated = { ...prod, stockBaseUnit: Math.max(0, prod.stockBaseUnit - line.baseQtyAdded) };
        if (!isOffline) void syncProduct(activeShopId, updated);
        return updated;
      })
    );

    // Reverse batch quantities created by this purchase
    setBatches((prev) =>
      prev.map((b) => (b.purchaseId === purchaseId ? { ...b, qtyBaseUnit: 0 } : b))
    );

    // Reverse supplier balance & total purchases
    setSuppliers((prev) =>
      prev.map((sup) => {
        if (sup.id !== target.supplierId) return sup;
        const updated = {
          ...sup,
          totalPurchasesPaise: Math.max(0, sup.totalPurchasesPaise - target.totalPaise),
          balancePaise: Math.max(0, sup.balancePaise - target.balancePaise),
        };
        if (!isOffline) void syncSupplier(activeShopId, updated);
        return updated;
      })
    );

    const revEntry: SupplierLedgerEntry = {
      id: `sl-rev-${Date.now()}`,
      supplierId: target.supplierId,
      type: 'payment',
      amountPaise: target.balancePaise,
      mode: 'credit',
      note: `Cancelled ${target.purchaseNo} (Stock & balance reversed)`,
      purchaseId: target.id,
      createdAt: new Date().toISOString(),
    };
    setSupplierLedger((prev) => [revEntry, ...prev]);

    const revMovements: StockMovement[] = target.items.map((it, idx) => ({
      id: `sm-rev-${Date.now()}-${idx}`,
      productId: it.productId,
      productName: it.productName,
      type: 'reversal',
      qtyDelta: -it.baseQtyAdded,
      note: `Cancelled ${target.purchaseNo}`,
      createdAt: new Date().toISOString(),
    }));
    setStockMovements((prev) => [...revMovements, ...prev]);
    pushAudit('STOCK_ADDED', `Cancelled purchase ${target.purchaseNo} & reversed stock/ledger`, 'warn');
  };

  const handleRecordStockLoss = (
    productId: string,
    qtyBase: number,
    kind: 'damaged' | 'expired',
    note: string
  ) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod || qtyBase <= 0) return;
    const updated = { ...prod, stockBaseUnit: Math.max(0, prod.stockBaseUnit - qtyBase) };
    setProducts((prev) => prev.map((p) => (p.id === productId ? updated : p)));
    if (!isOffline) void syncProduct(activeShopId, updated);
    setStockMovements((prev) => [
      {
        id: `sm-${kind}-${Date.now()}`,
        productId,
        productName: prod.name,
        type: kind,
        qtyDelta: -qtyBase,
        note: note || `${kind.toUpperCase()} stock removed`,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    pushAudit('STOCK_ADDED', `Marked ${qtyBase} ${prod.baseUnit} of ${prod.name} as ${kind}`, 'warn');
  };

  const handleCorrectKhata = (customerId: string, deltaPaise: number, reason: string) => {
    const cust = customers.find((c) => c.id === customerId);
    if (!cust || deltaPaise === 0) return;
    setCustomers((prev) =>
      prev.map((c) =>
        c.id === customerId
          ? { ...c, khataBalancePaise: Math.max(0, c.khataBalancePaise + deltaPaise) }
          : c
      )
    );
    const entry: KhataEntry = {
      id: `k-adj-${Date.now()}`,
      customerId,
      type: 'adjustment',
      amountPaise: Math.abs(deltaPaise),
      mode: 'cash',
      note: `Correction (${deltaPaise > 0 ? '+' : '-'}${formatINR(Math.abs(deltaPaise))}): ${reason || 'Manual adjustment'}`,
      createdAt: new Date().toISOString(),
    };
    setKhataEntries((prev) => [entry, ...prev]);
    if (!isOffline) void syncKhataEntry(activeShopId, entry);
    pushAudit('KHATA_PAYMENT', `Audited Khata correction for ${cust.name}: ${entry.note}`, 'warn');
  };

  const handlePaySupplier = (supplierId: string, amountPaise: number, mode: 'cash' | 'upi') => {
    const sup = suppliers.find((s) => s.id === supplierId);
    if (!sup || amountPaise <= 0) return;
    setSuppliers((prev) =>
      prev.map((s) => {
        if (s.id !== supplierId) return s;
        const updated = { ...s, balancePaise: Math.max(0, s.balancePaise - amountPaise) };
        if (!isOffline) void syncSupplier(activeShopId, updated);
        return updated;
      })
    );
    const entry: SupplierLedgerEntry = {
      id: `sl-pay-${Date.now()}`,
      supplierId,
      type: 'payment',
      amountPaise,
      mode,
      note: `Supplier payment (${mode.toUpperCase()})`,
      createdAt: new Date().toISOString(),
    };
    setSupplierLedger((prev) => [entry, ...prev]);
    if (!isOffline) void syncSupplierLedger(activeShopId, entry);
  };

  const handleToggleOffline = () => {
    setIsOffline((prev) => {
      const next = !prev;
      if (!next) {
        setPendingSyncCount(0);
        setInvoices((invs) => invs.map((i) => ({ ...i, synced: true })));
      }
      return next;
    });
  };

  const handleCommitPhotoStock = (updates: { productId: string; addQty: number }[]) => {
    setProducts((prev) =>
      prev.map((p) => {
        const hit = updates.find((u) => u.productId === p.id);
        return hit ? { ...p, stockBaseUnit: p.stockBaseUnit + hit.addQty } : p;
      })
    );
    pushAudit('STOCK_ADDED', `Photo-to-Stock updated ${updates.length} products after owner confirmation`);
  };

  const activeInvoice = invoices.find((i) => i.id === activeInvoiceId) ?? invoices[0];

  if (pendingShop) {
    return (
      <PendingApprovalScreen
        shopName={pendingShop.shopName}
        feeRupees={pendingShop.monthlyFeeRupees}
        onOpenAppOwner={() => {
          setPendingShop(null);
          setIsAuthenticated(true);
          setScreen('admin');
        }}
        onBack={() => setPendingShop(null)}
      />
    );
  }

  if (!isAuthenticated) {
    if (showLanding) {
      return (
        <LandingPage
          lang={uiLang}
          onChangeLang={setUiLang}
          onGoLogin={() => {
            setAuthInitialTab('login');
            setShowLanding(false);
          }}
          onGoNewShop={() => {
            setAuthInitialTab('register');
            setShowLanding(false);
          }}
        />
      );
    }
    return (
      <OnboardingAuth
        store={store}
        initialTab={authInitialTab}
        lang={uiLang}
        onChangeLang={setUiLang}
        onBackHome={() => setShowLanding(true)}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  return (
    <>
      {screen === 'admin' ? (
        <AppOwnerAdminView
          shops={registeredShops}
          groups={communityGroups}
          communityAudit={communityAudit}
          onToggleApproval={(shopId) =>
            setRegisteredShops((prev) =>
              prev.map((s) => {
                if (s.id !== shopId) return s;
                const nextApproved = !s.approved;
                const nextNote = nextApproved
                  ? `₹${s.monthlyFeeRupees} offline verified`
                  : 'Access paused by App Owner';
                void updateShopApproval(shopId, nextApproved, nextNote);
                return { ...s, approved: nextApproved, paymentNote: nextNote };
              })
            )
          }
          onUpdateSubscription={(shopId, status: SubscriptionStatus) => {
            setRegisteredShops((prev) =>
              prev.map((s) => (s.id === shopId ? { ...s, subscriptionStatus: status } : s))
            );
            if (activeShopId === shopId) {
              setStore((st) => ({ ...st, subscriptionStatus: status }));
            }
            const target = registeredShops.find((s) => s.id === shopId);
            setCommunityAudit((prev) => [
              {
                id: `ca-${Date.now()}`,
                shopId,
                shopName: target?.shopName ?? shopId,
                actor: 'App Admin',
                action: `SUBSCRIPTION_${status.toUpperCase()}`,
                reason: `Subscription status updated to ${status}`,
                createdAt: new Date().toISOString(),
              },
              ...prev,
            ]);
          }}
          onToggleCommunityAccess={(shopId) => {
            const target = registeredShops.find((s) => s.id === shopId);
            const nextVal = !target?.communityEnabled;
            setRegisteredShops((prev) =>
              prev.map((s) => (s.id === shopId ? { ...s, communityEnabled: nextVal } : s))
            );
            if (activeShopId === shopId) {
              setStore((st) => ({ ...st, communityEnabled: nextVal }));
            }
            setCommunityAudit((prev) => [
              {
                id: `ca-${Date.now()}`,
                shopId,
                shopName: target?.shopName ?? shopId,
                actor: 'App Admin',
                action: nextVal ? 'COMMUNITY_APPROVED' : 'COMMUNITY_REVOKED',
                reason: nextVal ? 'Admin granted Dukaan Circle access' : 'Admin revoked access',
                createdAt: new Date().toISOString(),
              },
              ...prev,
            ]);
          }}
          onToggleCommunitySuspend={(shopId) => {
            const target = registeredShops.find((s) => s.id === shopId);
            const nextVal = !target?.communitySuspended;
            setRegisteredShops((prev) =>
              prev.map((s) => (s.id === shopId ? { ...s, communitySuspended: nextVal } : s))
            );
            if (activeShopId === shopId) {
              setStore((st) => ({ ...st, communitySuspended: nextVal }));
            }
            setCommunityAudit((prev) => [
              {
                id: `ca-${Date.now()}`,
                shopId,
                shopName: target?.shopName ?? shopId,
                actor: 'App Admin',
                action: nextVal ? 'COMMUNITY_SUSPENDED' : 'COMMUNITY_RESTORED',
                reason: nextVal ? 'Suspended by Super Admin' : 'Suspension lifted',
                createdAt: new Date().toISOString(),
              },
              ...prev,
            ]);
          }}
          onCreateGroup={(g) =>
            setCommunityGroups((prev) => [
              { ...g, id: `cg-${Date.now()}`, unreadCount: 0 },
              ...prev,
            ])
          }
          onDeleteGroup={(gid) =>
            setCommunityGroups((prev) => prev.filter((g) => g.id !== gid))
          }
          onEnterShopAsOwner={(shop) => {
            setActiveShopId(shop.id);
            setStore((prev) => ({
              ...prev,
              name: shop.shopName,
              ownerName: shop.ownerName,
              phone: shop.phone,
              email: shop.email,
              industry: shop.industry,
              subscriptionStatus: shop.subscriptionStatus,
              communityEnabled: shop.communityEnabled,
              communitySuspended: shop.communitySuspended,
              registrationCompleted: true,
            }));
            void fetchAllShopData(shop.id).then((remote) => {
              if (!remote) return;
              setProducts(remote.products);
              setCustomers(remote.customers);
              setInvoices(remote.invoices);
              setKhataEntries(remote.khataEntries);
              setCoupons(remote.coupons);
              setAuditLogs(remote.auditLogs);
            });
            setScreen('dashboard');
          }}
          onLogout={() => setIsAuthenticated(false)}
        />
      ) : screen === 'invoice' && activeInvoice ? (
        <InvoiceReceipt
          invoice={activeInvoice}
          store={store}
          onBackToPos={() => setScreen('pos')}
          onNewBill={() => setScreen('pos')}
        />
      ) : screen === 'pos' ? (
        <PosScreen
          store={store}
          categories={categories}
          products={products}
          customers={customers}
          coupons={coupons}
          cart={cart}
          selectedCustomerId={selectedCustomerId}
          nextSeq={nextSeq}
          isOffline={isOffline}
          pendingSyncCount={pendingSyncCount}
          lang={uiLang}
          onToggleOffline={handleToggleOffline}
          onSelectCustomer={setSelectedCustomerId}
          onAddCustomer={handleAddCustomer}
          onAddToCart={handleAddToCart}
          onQuickCreateAndAdd={(p) => {
            const created: Product = { ...p, id: `p-${Date.now()}` };
            setProducts((prev) => [created, ...prev]);
            if (!isOffline) void syncProduct(activeShopId, created);
            handleAddToCart(created, 1);
            pushAudit('STOCK_ADDED', `Quick-scanned & saved new item: ${created.name}`);
          }}
          onUpdateProductPrice={(productId, newPricePaise) => {
            setProducts((prev) =>
              prev.map((p) => {
                if (p.id !== productId) return p;
                const updated = { ...p, salePricePaise: newPricePaise, mrpPaise: newPricePaise };
                if (!isOffline) void syncProduct(activeShopId, updated);
                return updated;
              })
            );
            pushAudit('SETTINGS_CHANGED', `Manual price override to ${formatINR(newPricePaise)}`);
          }}
          onUpdateCartQty={handleUpdateCartQty}
          onRemoveCartItem={handleRemoveCartItem}
          onClearCart={() => setCart([])}
          onReplaceCart={(items) => setCart(items)}
          onPlaceOrder={handlePlaceOrder}
          onNavigate={setScreen}
          onLock={() => setIsAuthenticated(false)}
        />
      ) : (
        <AppShell
          activeScreen={screen}
          shopName={store.name}
          lang={uiLang}
          onChangeLang={setUiLang}
          onNavigate={setScreen}
          onLogout={() => setIsAuthenticated(false)}
        >
          {screen === 'more' ? (
            <MoreHub
              store={store}
              invoices={invoices}
              products={products}
              lang={uiLang}
              onChangeLang={setUiLang}
              onNavigate={setScreen}
              onOpenPhotoStock={() => setPhotoStockOpen(true)}
              onLogout={() => setIsAuthenticated(false)}
            />
          ) : screen === 'community' ? (
            <DukaanCircle
              store={store}
              groups={communityGroups}
              members={communityMembers}
              messages={communityMessages}
              onSendMessage={(msg) =>
                setCommunityMessages((prev) => [
                  ...prev,
                  {
                    ...msg,
                    id: `cmsg-${Date.now()}`,
                    reactions: {},
                    createdAt: new Date().toISOString(),
                  },
                ])
              }
              onReactMessage={(msgId, emoji) =>
                setCommunityMessages((prev) =>
                  prev.map((m) =>
                    m.id === msgId
                      ? { ...m, reactions: { ...m.reactions, [emoji]: (m.reactions[emoji] ?? 0) + 1 } }
                      : m
                  )
                )
              }
              onVotePoll={(msgId, optId) =>
                setCommunityMessages((prev) =>
                  prev.map((m) =>
                    m.id === msgId && m.pollOptions
                      ? {
                          ...m,
                          pollOptions: m.pollOptions.map((o) =>
                            o.id === optId ? { ...o, votes: o.votes + 1 } : o
                          ),
                        }
                      : m
                  )
                )
              }
              onTogglePin={(msgId) =>
                setCommunityMessages((prev) =>
                  prev.map((m) => (m.id === msgId ? { ...m, isPinned: !m.isPinned } : m))
                )
              }
              onNavigate={setScreen}
            />
          ) : screen === 'coupons' ? (
            <ShopCouponsView
              coupons={coupons}
              onAddCoupon={(c) => {
                const newCp = { ...c, id: `cp-${Date.now()}`, usedCount: 0 };
                setCoupons((prev) => [newCp, ...prev]);
                if (!isOffline) void syncCoupon(activeShopId, newCp);
                pushAudit('DISCOUNT_APPLIED', `Shop Owner created coupon ${c.code}`);
              }}
              onToggleCoupon={(id) =>
                setCoupons((prev) =>
                  prev.map((c) => {
                    if (c.id !== id) return c;
                    const next = { ...c, active: !c.active };
                    if (!isOffline) void syncCoupon(activeShopId, next);
                    return next;
                  })
                )
              }
              onDeleteCoupon={(id) => {
                setCoupons((prev) => prev.filter((c) => c.id !== id));
                if (!isOffline) void removeCouponRemote(id);
              }}
              onNavigate={setScreen}
            />
          ) : screen === 'storefront' ? (
            <StorefrontView store={store} products={products} onNavigate={setScreen} />
          ) : screen === 'audit' ? (
            <AuditLogView logs={auditLogs} onNavigate={setScreen} />
          ) : screen === 'products' ? (
            <ProductsView
              products={products}
              batches={batches}
              stockMovements={stockMovements}
              industry={store.industry}
              lang={uiLang}
              onAddProduct={(p) => {
                const newProd = { ...p, id: `p-${Date.now()}` };
                setProducts((prev) => [newProd, ...prev]);
                if (!isOffline) void syncProduct(activeShopId, newProd);
                pushAudit('STOCK_ADDED', `Added new product: ${p.name}`);
              }}
              onRecordLoss={handleRecordStockLoss}
              onUpdateStock={(productId, delta) => {
                setProducts((prev) =>
                  prev.map((p) => {
                    if (p.id !== productId) return p;
                    const updated = { ...p, stockBaseUnit: Math.max(0, p.stockBaseUnit + delta) };
                    if (!isOffline) void syncProduct(activeShopId, updated);
                    return updated;
                  })
                );
              }}
              onSetStock={(productId, exactQty) => {
                setProducts((prev) =>
                  prev.map((p) => {
                    if (p.id !== productId) return p;
                    const updated = { ...p, stockBaseUnit: Math.max(0, exactQty) };
                    if (!isOffline) void syncProduct(activeShopId, updated);
                    return updated;
                  })
                );
              }}
              onLoadStarterPack={(items) => {
                setProducts((prev) => {
                  const existingBarcodes = new Set(prev.map((x) => x.barcode));
                  const fresh = items.filter((i) => !existingBarcodes.has(i.barcode));
                  fresh.forEach((f) => {
                    if (!isOffline) void syncProduct(activeShopId, f);
                  });
                  return [...fresh, ...prev];
                });
                pushAudit('STOCK_ADDED', `Loaded starter catalog for ${store.industry}`);
              }}
              onNavigate={setScreen}
            />
          ) : screen === 'customers' ? (
            <CustomersView
              customers={customers}
              khataEntries={khataEntries}
              store={store}
              lang={uiLang}
              onReceivePayment={handleReceiveKhataPayment}
              onAddCredit={handleAddKhataCredit}
              onCorrectKhata={handleCorrectKhata}
              onAddCustomer={handleAddCustomer}
              onNavigate={setScreen}
            />
          ) : screen === 'suppliers' ? (
            <SuppliersView
              suppliers={suppliers}
              purchases={purchases}
              supplierLedger={supplierLedger}
              products={products}
              lang={uiLang}
              onAddSupplier={handleAddSupplier}
              onConfirmPurchase={handleConfirmPurchase}
              onCancelPurchase={handleCancelPurchase}
              onPaySupplier={handlePaySupplier}
              onNavigate={setScreen}
            />
          ) : screen === 'sales' ? (
            <SalesView
              invoices={invoices}
              products={products}
              customers={customers}
              khataEntries={khataEntries}
              store={store}
              lang={uiLang}
              onReceivePayment={handleReceiveKhataPayment}
              onAddCredit={handleAddKhataCredit}
              onCorrectKhata={handleCorrectKhata}
              onAddCustomer={handleAddCustomer}
              onViewInvoice={(inv) => {
                setActiveInvoiceId(inv.id);
                setScreen('invoice');
              }}
              onNavigate={setScreen}
            />
          ) : screen === 'shift' ? (
            <ShiftView invoices={invoices} onNavigate={setScreen} />
          ) : screen === 'settings' ? (
            <SettingsView
              store={store}
              onSaveStore={(next) => {
                setStore(next);
                pushAudit('SETTINGS_CHANGED', 'Updated Vyapro theme, billing or shop customization');
              }}
              onSwitchIndustry={handleSwitchIndustry}
              onNavigate={setScreen}
            />
          ) : (
            <OwnerDashboard
              store={store}
              invoices={invoices}
              products={products}
              customers={customers}
              pendingSupplierPaise={suppliers.reduce((s, sup) => s + sup.balancePaise, 0)}
              lang={uiLang}
              onChangeLang={setUiLang}
              onNavigate={setScreen}
              onViewInvoice={(inv) => {
                setActiveInvoiceId(inv.id);
                setScreen('invoice');
              }}
              onUpdateProductDetails={(productId, updates) => {
                setProducts((prev) =>
                  prev.map((p) => {
                    if (p.id !== productId) return p;
                    const updated = { ...p, ...updates };
                    if (!isOffline) void syncProduct(activeShopId, updated);
                    return updated;
                  })
                );
                pushAudit('STOCK_ADDED', 'Updated buy/sell price and stock from Pending tab');
              }}
              onAddProductFromCatalog={(prod) => {
                setProducts((prev) => {
                  if (prev.some((x) => x.barcode === prod.barcode)) return prev;
                  const created: Product = { ...prod, id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 5)}` };
                  if (!isOffline) void syncProduct(activeShopId, created);
                  return [created, ...prev];
                });
                pushAudit('STOCK_ADDED', `Added ${prod.name} from catalog`);
              }}
              onToggleSimpleMode={() =>
                setStore((prev) => ({
                  ...prev,
                  customization: { ...prev.customization, simpleMode: !prev.customization.simpleMode },
                }))
              }
              onOpenPhotoStock={() => setPhotoStockOpen(true)}
              onLogout={() => setIsAuthenticated(false)}
            />
          )}
        </AppShell>
      )}

      {photoStockOpen && (
        <PhotoStockModal
          products={products}
          onCommitStock={handleCommitPhotoStock}
          onClose={() => setPhotoStockOpen(false)}
        />
      )}
    </>
  );
}

export default App;
