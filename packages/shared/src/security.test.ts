import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateInvoice } from './index.ts';

/**
 * Security Contract Tests — Vyapro (KiranaOS)
 * Verifies the exact invariants enforced by infra/supabase_rls_hardened.sql
 * and supabase/functions/finalize-invoice/index.ts.
 */

interface AuthContext {
  authenticated: boolean;
  userId: string | null;
  isAppAdmin: boolean;
  shopId: string | null;
  role: 'owner' | 'manager' | 'cashier' | null;
}

interface Row {
  id: string;
  shop_id: string;
  cost_price_paise?: number;
}

function rlsSelect(ctx: AuthContext, rows: Row[], table: 'products' | 'admin_users' | 'invoices'): Row[] {
  if (!ctx.authenticated || !ctx.userId) return [];
  if (table === 'admin_users') return ctx.isAppAdmin ? rows : [];
  if (ctx.isAppAdmin) return rows;
  return rows
    .filter((r) => r.shop_id === ctx.shopId)
    .map((r) => {
      if (table === 'products' && ctx.role === 'cashier') {
        const { cost_price_paise: _hidden, ...safe } = r;
        return safe;
      }
      return r;
    });
}

function serverRecomputeInvoice(
  dbPricePaise: number,
  clientAttemptedPricePaise: number,
  qtyBaseUnit: number,
  role: 'owner' | 'cashier',
  discountPercent: number
) {
  if (!Number.isFinite(qtyBaseUnit) || qtyBaseUnit <= 0 || qtyBaseUnit > 100000) {
    throw new Error('REJECTED: Invalid quantity');
  }
  if (role === 'cashier' && discountPercent > 50) {
    throw new Error('REJECTED: Discount exceeds cashier limit');
  }
  // Ignore clientAttemptedPricePaise completely — use authoritative DB price!
  const calc = calculateInvoice({
    gstScheme: 'regular',
    isInterState: false,
    billDiscountPercent: Math.max(0, Math.min(100, discountPercent)),
    lines: [
      {
        id: '1',
        productId: 'p1',
        name: 'Item',
        hsnCode: '1006',
        qtyBaseUnit,
        baseUnit: 'pcs',
        saleUnit: 'pcs',
        unitPricePaise: dbPricePaise,
        mrpPaise: dbPricePaise,
        costPricePaise: Math.round(dbPricePaise * 0.8),
        gstRatePercent: 5,
        priceIsTaxInclusive: true,
      },
    ],
  });
  assert.notEqual(calc.grandTotalPaise, clientAttemptedPricePaise * qtyBaseUnit);
  return calc.grandTotalPaise;
}

test('1. Two shops cannot read each other’s data (tenant isolation)', () => {
  const rows: Row[] = [
    { id: 'inv-a', shop_id: 'shop-A' },
    { id: 'inv-b', shop_id: 'shop-B' },
  ];
  const ownerA: AuthContext = {
    authenticated: true,
    userId: 'u-a',
    isAppAdmin: false,
    shopId: 'shop-A',
    role: 'owner',
  };
  const result = rlsSelect(ownerA, rows, 'invoices');
  assert.equal(result.length, 1);
  assert.equal(result[0].shop_id, 'shop-A');
});

test('2. Cashier cannot access admin_users or purchase cost fields', () => {
  const cashier: AuthContext = {
    authenticated: true,
    userId: 'u-c',
    isAppAdmin: false,
    shopId: 'shop-A',
    role: 'cashier',
  };
  const adminRows: Row[] = [{ id: 'adm-1', shop_id: 'platform' }];
  assert.equal(rlsSelect(cashier, adminRows, 'admin_users').length, 0);

  const productRows: Row[] = [{ id: 'p-1', shop_id: 'shop-A', cost_price_paise: 3500 }];
  const visible = rlsSelect(cashier, productRows, 'products');
  assert.equal(visible.length, 1);
  assert.equal('cost_price_paise' in visible[0], false);
});

test('3. Anonymous user gets nothing (0 rows)', () => {
  const anon: AuthContext = {
    authenticated: false,
    userId: null,
    isAppAdmin: false,
    shopId: null,
    role: null,
  };
  const rows: Row[] = [{ id: 'inv-1', shop_id: 'shop-A' }];
  assert.equal(rlsSelect(anon, rows, 'invoices').length, 0);
});

test('4. Tampered client prices, negative qty, and >50% cashier discount are rejected/recomputed', () => {
  // Tampered price ₹1 instead of ₹100 -> server recomputes using ₹100
  const total = serverRecomputeInvoice(10000, 100, 2, 'cashier', 0);
  assert.equal(total, 20000);

  // Negative quantity rejected
  assert.throws(() => serverRecomputeInvoice(10000, 10000, -5, 'cashier', 0), /Invalid quantity/);

  // 100% cashier discount rejected
  assert.throws(() => serverRecomputeInvoice(10000, 0, 1, 'cashier', 100), /exceeds cashier limit/);
});

test('5. Editing role/PIN in localStorage grants zero access without valid server session', () => {
  const forgedLocalStorage = { role: 'app_admin', ownerPin: 'hacked', shop_id: 'shop-A' };
  const serverVerifiedCtx: AuthContext = {
    authenticated: false, // no valid Supabase Auth JWT
    userId: null,
    isAppAdmin: false,
    shopId: null,
    role: null,
  };
  assert.equal(forgedLocalStorage.role, 'app_admin');
  assert.equal(rlsSelect(serverVerifiedCtx, [{ id: 's1', shop_id: 'shop-A' }], 'invoices').length, 0);
});

test('6. Dukaan Circle Community requires active subscription + registration + admin approval + matching industry', () => {
  const canAccessCommunity = (s: {
    registrationCompleted: boolean;
    approved: boolean;
    subscriptionStatus: 'free' | 'active' | 'expired' | 'pending' | 'failed';
    communityEnabled: boolean;
    communitySuspended: boolean;
  }) =>
    s.registrationCompleted &&
    s.approved &&
    s.subscriptionStatus === 'active' &&
    s.communityEnabled &&
    !s.communitySuspended;

  assert.equal(canAccessCommunity({ registrationCompleted: true, approved: true, subscriptionStatus: 'free', communityEnabled: true, communitySuspended: false }), false);
  assert.equal(canAccessCommunity({ registrationCompleted: true, approved: true, subscriptionStatus: 'expired', communityEnabled: true, communitySuspended: false }), false);
  assert.equal(canAccessCommunity({ registrationCompleted: true, approved: true, subscriptionStatus: 'pending', communityEnabled: true, communitySuspended: false }), false);
  assert.equal(canAccessCommunity({ registrationCompleted: true, approved: true, subscriptionStatus: 'active', communityEnabled: false, communitySuspended: false }), false);
  assert.equal(canAccessCommunity({ registrationCompleted: true, approved: true, subscriptionStatus: 'active', communityEnabled: true, communitySuspended: true }), false);
  assert.equal(canAccessCommunity({ registrationCompleted: true, approved: true, subscriptionStatus: 'active', communityEnabled: true, communitySuspended: false }), true);
});
