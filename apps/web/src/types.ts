import { BaseUnit, GstScheme, Language, PaymentMode, SaleUnit } from '@kiranaos/shared';

export type IndustryType = 'kirana' | 'medical' | 'electronics' | 'garments' | 'general';

export interface Product {
  id: string;
  name: string;
  nameLocal: string;
  categoryId: string;
  brand: string;
  barcode: string;
  hsnCode: string;
  gstRatePercent: number;
  mrpPaise: number;
  salePricePaise: number;
  costPricePaise: number;
  isLoose: boolean;
  baseUnit: BaseUnit;
  saleUnit: SaleUnit;
  stockBaseUnit: number;
  reorderLevelBaseUnit: number;
  variants: string[];
  emoji: string;
  bgColor: string;
  trending?: boolean;
  newest?: boolean;
  batchNo?: string;
  expiryDate?: string;
  trackExpiry?: boolean;
  packSizePcs?: number;
  warrantyMonths?: number;
}

export interface Category {
  id: string;
  name: string;
  nameLocal: string;
  emoji: string;
  accent: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address?: string;
  gstin?: string;
  creditLimitPaise: number;
  khataBalancePaise: number;
  purchasesCount: number;
  loyaltyPoints: number;
  reliability?: 'on_time' | 'late' | 'new';
  dueDateLabel?: string; // e.g. "15 Jan" or "After Rabi Harvest"
}

export interface KhataEntry {
  id: string;
  customerId: string;
  type: 'credit_sale' | 'payment' | 'adjustment';
  amountPaise: number;
  mode: PaymentMode;
  note: string;
  invoiceNo?: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  action: 'BILL_CREATED' | 'DISCOUNT_APPLIED' | 'SETTINGS_CHANGED' | 'STOCK_ADDED' | 'KHATA_PAYMENT' | 'VOICE_BILL';
  summary: string;
  severity: 'info' | 'warn';
  createdAt: string;
}

export interface CartItem {
  id: string;
  productId: string;
  qtyBaseUnit: number;
  variant?: string;
  discountPaise: number;
}

export interface InvoiceRecord {
  id: string;
  invoiceNo: string;
  seq: number;
  createdAt: string;
  customerId: string | null;
  customerName: string;
  customerPhone: string;
  cashierName: string;
  gstScheme: GstScheme;
  items: {
    productId: string;
    name: string;
    emoji: string;
    bgColor: string;
    hsnCode: string;
    qtyBaseUnit: number;
    baseUnit: BaseUnit;
    saleUnit: SaleUnit;
    mrpPaise: number;
    unitPricePaise: number;
    costPricePaise: number;
    gstRatePercent: number;
    taxPerUnitPaise: number;
    taxablePaise: number;
    cgstPaise: number;
    sgstPaise: number;
    lineTotalPaise: number;
  }[];
  subtotalPaise: number;
  discountPaise: number;
  taxablePaise: number;
  cgstPaise: number;
  sgstPaise: number;
  roundOffPaise: number;
  grandTotalPaise: number;
  receivedPaise: number;
  balancePaise: number;
  payments: { mode: PaymentMode; amountPaise: number }[];
  status: 'finalized' | 'cancelled';
  synced: boolean;
}

export interface StoreCustomization {
  accentColor: string; // e.g. #F25533, #4F6D5F, #4227A8, #0284C7
  invoiceColor: string; // e.g. #4227A8, #4F6D5F, #F25533, #1E293B
  simpleMode: boolean; // Big touch buttons + 3 core numbers for rural/busy counters
  scanSoundEnabled?: boolean; // Mall-style POS beep on barcode scan
  showHsnOnInvoice: boolean;
  showBankOnInvoice: boolean;
  showQrOnInvoice: boolean;
  showTermsOnInvoice: boolean;
  storefrontTagline: string;
  deliveryEnabled: boolean;
  minOrderPaise: number;
}

export interface StoreProfile {
  name: string;
  ownerName: string;
  industry: IndustryType;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  gstin: string;
  gstScheme: GstScheme;
  upiVpa: string;
  upiPayeeName: string;
  bankAccountHolder: string;
  bankAccountNumber: string;
  bankName: string;
  bankBranch: string;
  bankIfsc: string;
  terms: string[];
  paperSize: 'A4' | '80mm' | '58mm';
  language: Language;
  planName: string;
  trialDaysLeft: number;
  subscriptionStatus: SubscriptionStatus;
  subscriptionExpiresAt?: string;
  communityEnabled: boolean;
  communitySuspended: boolean;
  registrationCompleted: boolean;
  ownerPin: string;
  cashierPin: string;
  customization: StoreCustomization;
}

export type AppScreen =
  | 'pos'
  | 'dashboard'
  | 'invoice'
  | 'products'
  | 'customers'
  | 'suppliers'
  | 'more'
  | 'sales'
  | 'shift'
  | 'settings'
  | 'audit'
  | 'storefront'
  | 'coupons'
  | 'community'
  | 'admin';

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  businessName: string;
  address: string;
  balancePaise: number;
  totalPurchasesPaise: number;
  createdAt: string;
}

export interface PurchaseLine {
  id: string;
  productId: string;
  productName: string;
  qty: number;
  unit: 'pcs' | 'pkt' | 'box' | 'kg' | 'g' | 'l' | 'ml';
  packSize?: number;
  baseQtyAdded: number;
  purchasePricePaise: number;
  lineTotalPaise: number;
  batchNo?: string;
  expiryDate?: string;
}

export interface PurchaseRecord {
  id: string;
  purchaseNo: string;
  supplierInvoiceNo?: string;
  purchaseDate?: string;
  supplierId: string;
  supplierName: string;
  items: PurchaseLine[];
  totalPaise: number;
  paidPaise: number;
  balancePaise: number;
  paymentMode: 'cash' | 'upi' | 'credit';
  status?: 'active' | 'cancelled';
  idempotencyKey: string;
  createdAt: string;
  synced?: boolean;
}

export interface InventoryBatch {
  id: string;
  productId: string;
  batchNo: string;
  expiryDate?: string;
  qtyBaseUnit: number;
  purchasePricePaise: number;
  purchaseId?: string;
  createdAt: string;
}

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  type: 'sale' | 'purchase' | 'adjustment' | 'damaged' | 'expired' | 'reversal';
  qtyDelta: number;
  note: string;
  createdAt: string;
}

export type SyncStatus = 'synced' | 'offline' | 'pending' | 'failed';

export interface SupplierLedgerEntry {
  id: string;
  supplierId: string;
  type: 'purchase' | 'payment';
  amountPaise: number;
  mode: 'cash' | 'upi' | 'credit';
  note: string;
  purchaseId?: string;
  createdAt: string;
}

export type ActiveRole = 'app_owner' | 'shop_owner' | 'cashier';
export type SubscriptionStatus = 'free' | 'active' | 'expired' | 'pending' | 'failed' | 'cancelled';

export interface CommunityGroup {
  id: string;
  name: string;
  description: string;
  industry: IndustryType;
  isPrivate: boolean;
  isAnnouncementOnly: boolean;
  unreadCount: number;
  adminName: string;
}

export interface CommunityMember {
  id: string;
  groupId: string;
  shopId: string;
  name: string;
  shopName: string;
  role: 'member' | 'moderator' | 'admin';
  suspended: boolean;
}

export interface CommunityPollOption {
  id: string;
  label: string;
  votes: number;
}

export interface CommunityMessage {
  id: string;
  groupId: string;
  senderName: string;
  senderShopName: string;
  type: 'text' | 'image' | 'document' | 'poll' | 'dm';
  body: string;
  mediaName?: string;
  replyToText?: string;
  reactions: Record<string, number>;
  pollOptions?: CommunityPollOption[];
  isPinned?: boolean;
  createdAt: string;
}

export interface CommunityAccessAudit {
  id: string;
  shopId: string;
  shopName: string;
  actor: string;
  action: string;
  reason: string;
  createdAt: string;
}

export interface ShopCoupon {
  id: string;
  code: string;
  label: string;
  percentOff: number;
  flatPaise: number;
  active: boolean;
  usedCount: number;
}

export interface RegisteredShop {
  id: string;
  shopName: string;
  ownerName: string;
  phone: string;
  email: string;
  address: string;
  industry: IndustryType;
  monthlyFeeRupees: number; // ₹300 or ₹400 offline payment
  approved: boolean; // App Owner toggles this ON after receiving offline payment
  subscriptionStatus: SubscriptionStatus;
  subscriptionExpiresAt?: string;
  communityEnabled: boolean;
  communitySuspended: boolean;
  paymentNote: string;
  createdAt: string;
}
