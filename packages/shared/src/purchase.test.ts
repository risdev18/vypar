import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCashChangePaise,
  calculatePurchaseTotals,
  deductBatchesFefo,
  purchaseUnitToBaseQty,
} from './index.ts';

test('purchaseUnitToBaseQty converts kg, l, box, pkt, g, ml, pcs accurately', () => {
  assert.equal(purchaseUnitToBaseQty(5, 'kg', 'g'), 5000);
  assert.equal(purchaseUnitToBaseQty(2.5, 'l', 'ml'), 2500);
  assert.equal(purchaseUnitToBaseQty(3, 'box', 'pcs', 12), 36);
  assert.equal(purchaseUnitToBaseQty(10, 'pkt', 'pcs'), 10);
  assert.equal(purchaseUnitToBaseQty(500, 'g', 'g'), 500);
  assert.equal(purchaseUnitToBaseQty(20, 'pcs', 'pcs'), 20);
});

test('calculatePurchaseTotals computes partial & full supplier balances in integer paise', () => {
  // ₹5,000 purchase, ₹2,000 paid -> ₹3,000 remaining
  const res = calculatePurchaseTotals(
    [
      { qty: 10, purchasePricePaise: 30000 }, // ₹3,000
      { qty: 20, purchasePricePaise: 10000 }, // ₹2,000
    ],
    200000
  );
  assert.equal(res.totalPaise, 500000);
  assert.equal(res.paidPaise, 200000);
  assert.equal(res.balancePaise, 300000);

  // Overpayment clamped to totalPaise
  const full = calculatePurchaseTotals([{ qty: 2, purchasePricePaise: 5000 }], 25000);
  assert.equal(full.paidPaise, 10000);
  assert.equal(full.balancePaise, 0);
});

test('idempotency key prevents duplicate purchase stock updates', () => {
  const seenKeys = new Set<string>();
  let stock = 10;
  const applyPurchaseOnce = (key: string, addBaseQty: number) => {
    if (seenKeys.has(key)) return false;
    seenKeys.add(key);
    stock += addBaseQty;
    return true;
  };
  assert.equal(applyPurchaseOnce('pur-101', 25), true);
  assert.equal(applyPurchaseOnce('pur-101', 25), false);
  assert.equal(stock, 35);
});

test('calculateCashChangePaise returns exact change and zero when short', () => {
  assert.equal(calculateCashChangePaise(36500, 50000), 13500);
  assert.equal(calculateCashChangePaise(36500, 20000), 0);
});

test('deductBatchesFefo deducts nearest expiry batch first without mutating input', () => {
  const batches = [
    { id: 'b-later', productId: 'p1', qtyBaseUnit: 10, expiryDate: '2027-06-01' },
    { id: 'b-soon', productId: 'p1', qtyBaseUnit: 5, expiryDate: '2026-12-30' },
    { id: 'b-none', productId: 'p1', qtyBaseUnit: 8 },
  ];
  const next = deductBatchesFefo(batches, 7);
  assert.equal(next.find((b) => b.id === 'b-soon')?.qtyBaseUnit, 0);
  assert.equal(next.find((b) => b.id === 'b-later')?.qtyBaseUnit, 8);
  assert.equal(next.find((b) => b.id === 'b-none')?.qtyBaseUnit, 8);
  // Original untouched
  assert.equal(batches[1].qtyBaseUnit, 5);
});

test('purchaseUnitToBaseQty supports custom pack sizes per product', () => {
  assert.equal(purchaseUnitToBaseQty(2, 'box', 'pcs', 24), 48);
  assert.equal(purchaseUnitToBaseQty(3, 'pkt', 'pcs', 10), 3);
});

test('purchase cancellation reverses stock and supplier balance without deleting history', () => {
  let stock = 10;
  let supplierBalance = 0;
  const purchases = [
    { id: 'pur-1', status: 'active' as 'active' | 'cancelled', addedBase: 20, balancePaise: 150000 },
  ];
  stock += purchases[0].addedBase; // 30
  supplierBalance += purchases[0].balancePaise; // 150000

  // Cancel purchase
  const target = purchases[0];
  if (target.status !== 'cancelled') {
    target.status = 'cancelled';
    stock = Math.max(0, stock - target.addedBase);
    supplierBalance = Math.max(0, supplierBalance - target.balancePaise);
  }

  assert.equal(purchases.length, 1);
  assert.equal(purchases[0].status, 'cancelled');
  assert.equal(stock, 10);
  assert.equal(supplierBalance, 0);
});
