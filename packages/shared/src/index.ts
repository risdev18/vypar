/**
 * KiranaOS Shared Types & Billing Engine
 * NON-NEGOTIABLE: All monetary amounts are integers in paise (1 INR = 100 paise).
 * Never use floats to store or accumulate money.
 */

export type GstScheme = 'regular' | 'composition' | 'unregistered';
export type InvoiceType = 'tax_invoice' | 'bill_of_supply' | 'retail_invoice';
export type PaymentMode = 'cash' | 'upi' | 'card' | 'wallet' | 'udhaar';
export type BaseUnit = 'pcs' | 'g' | 'ml';
export type SaleUnit = 'pcs' | 'kg' | 'g' | 'l' | 'ml' | 'pkt';
export type UserRole = 'owner' | 'manager' | 'cashier' | 'ca';
export type Language = 'en' | 'hinglish' | 'hi';

export interface LineItemInput {
  id: string;
  productId: string;
  name: string;
  hsnCode: string;
  /** Quantity in base unit (pcs, g, or ml). Integer. */
  qtyBaseUnit: number;
  baseUnit: BaseUnit;
  saleUnit: SaleUnit;
  /** Unit price in paise per 1 sale unit (e.g. per 1 kg, per 1 l, or per 1 pcs). */
  unitPricePaise: number;
  /** MRP in paise per 1 sale unit */
  mrpPaise: number;
  /** Cost price in paise per 1 sale unit (for profit calculation) */
  costPricePaise: number;
  /** GST rate percentage (e.g. 0, 5, 12, 18, 28, 40) */
  gstRatePercent: number;
  /** Cess rate percentage */
  cessPercent?: number;
  /** True for Indian MRP-inclusive pricing */
  priceIsTaxInclusive: boolean;
  /** Line discount in paise (integer) */
  discountPaise?: number;
  isLoose?: boolean;
}

export interface ComputedLineItem extends LineItemInput {
  /** Display quantity (e.g. 0.75 for 750g, 2 for 2 pcs) */
  displayQty: number;
  grossAmountPaise: number;
  discountPaise: number;
  netBeforeBillDiscountPaise: number;
  allocatedBillDiscountPaise: number;
  lineTotalPaise: number;
  taxablePaise: number;
  cgstPaise: number;
  sgstPaise: number;
  igstPaise: number;
  cessPaise: number;
  totalTaxPaise: number;
  costSnapshotPaise: number;
}

export interface InvoiceCalcInput {
  lines: LineItemInput[];
  gstScheme: GstScheme;
  isInterState: boolean;
  /** Bill-level flat discount in paise */
  billDiscountPaise?: number;
  /** Bill-level percent discount (0-100), applied if flat discount not given */
  billDiscountPercent?: number;
  enableRoundOff?: boolean;
}

export interface HsnSummaryRow {
  hsnCode: string;
  gstRatePercent: number;
  taxablePaise: number;
  cgstPaise: number;
  sgstPaise: number;
  igstPaise: number;
  cessPaise: number;
  totalTaxPaise: number;
}

export interface InvoiceCalcResult {
  invoiceType: InvoiceType;
  lines: ComputedLineItem[];
  subtotalPaise: number;
  lineDiscountTotalPaise: number;
  billDiscountPaise: number;
  totalDiscountPaise: number;
  taxablePaise: number;
  cgstPaise: number;
  sgstPaise: number;
  igstPaise: number;
  cessPaise: number;
  totalTaxPaise: number;
  preRoundTotalPaise: number;
  roundOffPaise: number;
  grandTotalPaise: number;
  totalCostPaise: number;
  estimatedProfitPaise: number;
  hsnSummary: HsnSummaryRow[];
}

/** Round half-up to nearest integer (paise) */
export function roundHalfUp(value: number): number {
  if (value >= 0) {
    return Math.floor(value + 0.5);
  }
  return Math.ceil(value - 0.5);
}

/** Convert quantity in base units to divisor-based multiplier (1000 for g/ml, 1 for pcs) */
export function baseUnitDivisor(baseUnit: BaseUnit): number {
  return baseUnit === 'pcs' ? 1 : 1000;
}

/**
 * Compute gross amount in integer paise for a line item.
 * Example: 750g of ₹40/kg sugar -> Math.round((4000 * 750) / 1000) = 3000 paise (₹30.00)
 */
export function computeGrossPaise(
  unitPricePaise: number,
  qtyBaseUnit: number,
  baseUnit: BaseUnit
): number {
  const divisor = baseUnitDivisor(baseUnit);
  return roundHalfUp((unitPricePaise * qtyBaseUnit) / divisor);
}

/**
 * For loose items sold by rupee amount ("₹20 ka sugar"):
 * Returns integer grams/ml rounded to nearest 1g/1ml.
 */
export function amountPaiseToBaseQty(
  amountPaise: number,
  pricePerKgOrLitrePaise: number
): number {
  if (pricePerKgOrLitrePaise <= 0 || amountPaise <= 0) return 0;
  return roundHalfUp((amountPaise * 1000) / pricePerKgOrLitrePaise);
}

/** Core billing & GST calculation engine — deterministic, zero floating-point storage */
export function calculateInvoice(input: InvoiceCalcInput): InvoiceCalcResult {
  const invoiceType: InvoiceType =
    input.gstScheme === 'composition'
      ? 'bill_of_supply'
      : input.gstScheme === 'unregistered'
        ? 'retail_invoice'
        : 'tax_invoice';

  const taxApplies = input.gstScheme === 'regular';

  const interim = input.lines.map((line) => {
    const grossAmountPaise = computeGrossPaise(
      line.unitPricePaise,
      line.qtyBaseUnit,
      line.baseUnit
    );
    const lineDiscount = Math.min(Math.max(0, line.discountPaise ?? 0), grossAmountPaise);
    const netBeforeBillDiscountPaise = grossAmountPaise - lineDiscount;
    const costSnapshotPaise = computeGrossPaise(
      line.costPricePaise,
      line.qtyBaseUnit,
      line.baseUnit
    );
    const displayQty = line.qtyBaseUnit / baseUnitDivisor(line.baseUnit);

    return {
      line,
      displayQty,
      grossAmountPaise,
      lineDiscount,
      netBeforeBillDiscountPaise,
      costSnapshotPaise,
    };
  });

  const subtotalPaise = interim.reduce((acc, r) => acc + r.grossAmountPaise, 0);
  const lineDiscountTotalPaise = interim.reduce((acc, r) => acc + r.lineDiscount, 0);
  const netAfterLineDiscounts = subtotalPaise - lineDiscountTotalPaise;

  let billDiscountPaise = 0;
  if (input.billDiscountPaise && input.billDiscountPaise > 0) {
    billDiscountPaise = Math.min(input.billDiscountPaise, netAfterLineDiscounts);
  } else if (input.billDiscountPercent && input.billDiscountPercent > 0) {
    const clampedPct = Math.min(input.billDiscountPercent, 100);
    billDiscountPaise = roundHalfUp((netAfterLineDiscounts * clampedPct) / 100);
  }

  // Allocate bill-level discount proportionally across lines so totals reconcile to the exact paisa
  let remainingBillDiscount = billDiscountPaise;
  const computedLines: ComputedLineItem[] = interim.map((item, idx) => {
    let allocatedBillDiscountPaise = 0;
    if (billDiscountPaise > 0 && netAfterLineDiscounts > 0) {
      if (idx === interim.length - 1) {
        allocatedBillDiscountPaise = remainingBillDiscount;
      } else {
        allocatedBillDiscountPaise = roundHalfUp(
          (billDiscountPaise * item.netBeforeBillDiscountPaise) / netAfterLineDiscounts
        );
        allocatedBillDiscountPaise = Math.min(allocatedBillDiscountPaise, remainingBillDiscount);
        remainingBillDiscount -= allocatedBillDiscountPaise;
      }
    }

    const netLineAmountPaise = item.netBeforeBillDiscountPaise - allocatedBillDiscountPaise;
    const gstRate = taxApplies ? item.line.gstRatePercent : 0;
    const cessRate = taxApplies ? (item.line.cessPercent ?? 0) : 0;
    const combinedRate = gstRate + cessRate;

    let taxablePaise = netLineAmountPaise;
    let totalTaxPaise = 0;
    let cessPaise = 0;
    let cgstPaise = 0;
    let sgstPaise = 0;
    let igstPaise = 0;
    let lineTotalPaise = netLineAmountPaise;

    if (taxApplies && combinedRate > 0) {
      if (item.line.priceIsTaxInclusive) {
        taxablePaise = roundHalfUp((netLineAmountPaise * 100) / (100 + combinedRate));
        totalTaxPaise = netLineAmountPaise - taxablePaise;
        lineTotalPaise = netLineAmountPaise;
      } else {
        taxablePaise = netLineAmountPaise;
        totalTaxPaise = roundHalfUp((taxablePaise * combinedRate) / 100);
        lineTotalPaise = taxablePaise + totalTaxPaise;
      }

      if (cessRate > 0) {
        cessPaise = roundHalfUp((totalTaxPaise * cessRate) / combinedRate);
      }
      const gstOnlyPaise = totalTaxPaise - cessPaise;
      if (input.isInterState) {
        igstPaise = gstOnlyPaise;
      } else {
        cgstPaise = Math.floor(gstOnlyPaise / 2);
        sgstPaise = gstOnlyPaise - cgstPaise;
      }
    }

    return {
      ...item.line,
      displayQty: item.displayQty,
      grossAmountPaise: item.grossAmountPaise,
      discountPaise: item.lineDiscount,
      netBeforeBillDiscountPaise: item.netBeforeBillDiscountPaise,
      allocatedBillDiscountPaise,
      lineTotalPaise,
      taxablePaise,
      cgstPaise,
      sgstPaise,
      igstPaise,
      cessPaise,
      totalTaxPaise,
      costSnapshotPaise: item.costSnapshotPaise,
    };
  });

  const taxablePaise = computedLines.reduce((a, l) => a + l.taxablePaise, 0);
  const cgstPaise = computedLines.reduce((a, l) => a + l.cgstPaise, 0);
  const sgstPaise = computedLines.reduce((a, l) => a + l.sgstPaise, 0);
  const igstPaise = computedLines.reduce((a, l) => a + l.igstPaise, 0);
  const cessPaise = computedLines.reduce((a, l) => a + l.cessPaise, 0);
  const totalTaxPaise = cgstPaise + sgstPaise + igstPaise + cessPaise;
  const preRoundTotalPaise = computedLines.reduce((a, l) => a + l.lineTotalPaise, 0);
  const totalCostPaise = computedLines.reduce((a, l) => a + l.costSnapshotPaise, 0);

  let roundOffPaise = 0;
  let grandTotalPaise = preRoundTotalPaise;
  if (input.enableRoundOff) {
    grandTotalPaise = roundHalfUp(preRoundTotalPaise / 100) * 100;
    roundOffPaise = grandTotalPaise - preRoundTotalPaise;
  }

  // Group HSN summary
  const hsnMap = new Map<string, HsnSummaryRow>();
  for (const l of computedLines) {
    const key = `${l.hsnCode || 'N/A'}__${l.gstRatePercent}`;
    const existing = hsnMap.get(key);
    if (existing) {
      existing.taxablePaise += l.taxablePaise;
      existing.cgstPaise += l.cgstPaise;
      existing.sgstPaise += l.sgstPaise;
      existing.igstPaise += l.igstPaise;
      existing.cessPaise += l.cessPaise;
      existing.totalTaxPaise += l.totalTaxPaise;
    } else {
      hsnMap.set(key, {
        hsnCode: l.hsnCode || 'N/A',
        gstRatePercent: taxApplies ? l.gstRatePercent : 0,
        taxablePaise: l.taxablePaise,
        cgstPaise: l.cgstPaise,
        sgstPaise: l.sgstPaise,
        igstPaise: l.igstPaise,
        cessPaise: l.cessPaise,
        totalTaxPaise: l.totalTaxPaise,
      });
    }
  }

  return {
    invoiceType,
    lines: computedLines,
    subtotalPaise,
    lineDiscountTotalPaise,
    billDiscountPaise,
    totalDiscountPaise: lineDiscountTotalPaise + billDiscountPaise,
    taxablePaise,
    cgstPaise,
    sgstPaise,
    igstPaise,
    cessPaise,
    totalTaxPaise,
    preRoundTotalPaise,
    roundOffPaise,
    grandTotalPaise,
    totalCostPaise,
    estimatedProfitPaise: taxablePaise - totalCostPaise,
    hsnSummary: Array.from(hsnMap.values()),
  };
}

/** Format paise as Indian Rupees string e.g. ₹1,23,456.00 */
export function formatINR(paise: number, options?: { showSymbol?: boolean; hideZeroDecimals?: boolean }): string {
  const showSymbol = options?.showSymbol ?? true;
  const isNegative = paise < 0;
  const absPaise = Math.abs(Math.round(paise));
  const rupees = Math.floor(absPaise / 100);
  const remPaise = absPaise % 100;

  const rupeeStr = rupees.toString();
  let formatted = rupeeStr;
  if (rupeeStr.length > 3) {
    const lastThree = rupeeStr.slice(-3);
    const rest = rupeeStr.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    formatted = `${rest},${lastThree}`;
  }

  const showDecimals = !(options?.hideZeroDecimals && remPaise === 0);
  const dec = showDecimals ? `.${remPaise.toString().padStart(2, '0')}` : '';
  return `${isNegative ? '-' : ''}${showSymbol ? '₹' : ''}${formatted}${dec}`;
}

const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
  'Seventeen', 'Eighteen', 'Nineteen',
];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function twoDigitsToWords(n: number): string {
  if (n < 20) return ONES[n];
  return `${TENS[Math.floor(n / 10)]}${n % 10 ? ` ${ONES[n % 10]}` : ''}`;
}

function threeDigitsToWords(n: number): string {
  if (n === 0) return '';
  if (n < 100) return twoDigitsToWords(n);
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  return `${ONES[hundreds]} Hundred${rest ? ` ${twoDigitsToWords(rest)}` : ''}`;
}

/** Convert paise to Indian words e.g. 10000 -> "One Hundred Only /-" */
export function paiseToIndianWords(paise: number): string {
  const absPaise = Math.abs(Math.round(paise));
  let rupees = Math.floor(absPaise / 100);
  const remPaise = absPaise % 100;

  if (rupees === 0 && remPaise === 0) return 'Zero Only /-';

  const parts: string[] = [];
  const crores = Math.floor(rupees / 10000000);
  rupees %= 10000000;
  const lakhs = Math.floor(rupees / 100000);
  rupees %= 100000;
  const thousands = Math.floor(rupees / 1000);
  rupees %= 1000;

  if (crores > 0) parts.push(`${twoDigitsToWords(crores)} Crore`);
  if (lakhs > 0) parts.push(`${twoDigitsToWords(lakhs)} Lakh`);
  if (thousands > 0) parts.push(`${twoDigitsToWords(thousands)} Thousand`);
  if (rupees > 0) parts.push(threeDigitsToWords(rupees));

  const rupeeWords = parts.join(' ');
  if (remPaise > 0) {
    return `${rupeeWords ? `${rupeeWords} and ` : ''}${twoDigitsToWords(remPaise)} Paise Only /-`;
  }
  return `${rupeeWords} Only /-`;
}

/** Build standard offline-ready UPI deep link payload */
export function buildUpiQrPayload(params: {
  vpa: string;
  payeeName: string;
  amountPaise: number;
  invoiceNo: string;
}): string {
  const amount = (params.amountPaise / 100).toFixed(2);
  const qp = new URLSearchParams({
    pa: params.vpa,
    pn: params.payeeName,
    am: amount,
    tr: params.invoiceNo,
    tn: `Bill ${params.invoiceNo}`,
    cu: 'INR',
  });
  return `upi://pay?${qp.toString()}`;
}

/** Validate Indian GSTIN format (15 alphanumeric chars) */
export function isValidGstin(gstin: string): boolean {
  const cleaned = gstin.trim().toUpperCase();
  if (!cleaned) return true; // optional
  return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(cleaned);
}

/** Generate per-store/device/FY invoice number: S1-D1-2627-000064 */
export function formatInvoiceNo(storeCode: string, deviceCode: string, seq: number): string {
  const fy = '2627';
  return `${storeCode}-${deviceCode}-${fy}-${seq.toString().padStart(6, '0')}`;
}

/* ============================================================
   PHASE 2: PURCHASE & SUPPLIER MATH HELPERS
   ============================================================ */

export type PurchaseUnit = 'pcs' | 'pkt' | 'box' | 'kg' | 'g' | 'l' | 'ml';

/** Convert a purchase quantity & unit into the product's base unit (pcs, g, or ml). */
export function purchaseUnitToBaseQty(
  qty: number,
  unit: PurchaseUnit,
  baseUnit: BaseUnit,
  packSize = 1
): number {
  const safeQty = Math.max(0, Number(qty) || 0);
  if (unit === 'kg') {
    return baseUnit === 'g' ? Math.round(safeQty * 1000) : Math.round(safeQty);
  }
  if (unit === 'l') {
    return baseUnit === 'ml' ? Math.round(safeQty * 1000) : Math.round(safeQty);
  }
  if (unit === 'box') {
    return Math.round(safeQty * Math.max(1, Math.round(packSize)));
  }
  return Math.round(safeQty);
}

/** Calculate purchase line totals, paid amount, and remaining supplier balance in paise. */
export function calculatePurchaseTotals(
  lines: { qty: number; purchasePricePaise: number }[],
  paidPaise: number
): { lineTotalsPaise: number[]; totalPaise: number; paidPaise: number; balancePaise: number } {
  const lineTotalsPaise = lines.map((l) =>
    Math.max(0, Math.round((Number(l.qty) || 0) * Math.max(0, Math.round(l.purchasePricePaise))))
  );
  const totalPaise = lineTotalsPaise.reduce((s, v) => s + v, 0);
  const safePaid = Math.min(totalPaise, Math.max(0, Math.round(paidPaise || 0)));
  return {
    lineTotalsPaise,
    totalPaise,
    paidPaise: safePaid,
    balancePaise: totalPaise - safePaid,
  };
}

/** Calculate cash change to return in paise (never negative). */
export function calculateCashChangePaise(grandTotalPaise: number, cashGivenPaise: number): number {
  return Math.max(0, Math.round(cashGivenPaise || 0) - Math.round(grandTotalPaise || 0));
}

export interface BatchItemLike {
  id: string;
  qtyBaseUnit: number;
  expiryDate?: string;
}

/** Deduct sold quantity from batches using FEFO (earliest expiry first). */
export function deductBatchesFefo<T extends BatchItemLike>(
  batches: T[],
  qtyToDeduct: number
): T[] {
  let remaining = Math.max(0, Math.round(qtyToDeduct));
  if (remaining === 0) return batches;

  const sortedIds = [...batches]
    .sort((a, b) => {
      if (!a.expiryDate && !b.expiryDate) return 0;
      if (!a.expiryDate) return 1;
      if (!b.expiryDate) return -1;
      return a.expiryDate.localeCompare(b.expiryDate);
    })
    .map((b) => b.id);

  const deductById = new Map<string, number>();
  for (const id of sortedIds) {
    if (remaining <= 0) break;
    const b = batches.find((x) => x.id === id);
    if (!b || b.qtyBaseUnit <= 0) continue;
    const take = Math.min(b.qtyBaseUnit, remaining);
    deductById.set(id, take);
    remaining -= take;
  }

  return batches.map((b) => {
    const taken = deductById.get(b.id) ?? 0;
    return taken > 0 ? { ...b, qtyBaseUnit: Math.max(0, b.qtyBaseUnit - taken) } : b;
  });
}
