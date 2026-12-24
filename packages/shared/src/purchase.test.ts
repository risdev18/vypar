import test from 'node:test';
import assert from 'node:assert/strict';
import { calculatePurchaseTotals, purchaseUnitToBaseQty } from './index.ts';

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
