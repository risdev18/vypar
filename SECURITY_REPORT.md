# Vyapro (KiranaOS) — Security Hardening Report (Round 2)

**Date:** 2026-12-20  
**Scope:** Authorized defensive hardening of `Vyapro` (`apps/web`, `packages/shared`, `infra/`, `supabase/functions/`).  
**Rule:** Zero real secret values are printed in this report.

---

## ROTATE & MANUAL ACTIONS REQUIRED

| Action | Status | Exact Steps |
| --- | --- | --- |
| Rotate old App Admin password | **Action Required (Owner)** | Change `Rish****` everywhere you reused it. Delete any old Vercel deployments that served the old bundle. |
| Disable public sign-ups | **Action Required (Supabase Dashboard)** | Supabase → **Authentication → Providers → Email** → Turn **OFF** *Allow new users to sign up*. |
| Create Admin User & apply `admin_users` | **Action Required (Copy project first)** | Follow **Safe Rollout Steps** below. |

---

## Before & After Summary (Honest Status)

| # | Area | Before | After (Code & Tests) | Live DB Status |
| --- | --- | --- | --- | --- |
| 1 | Client-side PIN & role login | **FAIL** — 4-digit PINs in `localStorage`, client role switching | **FIXED in code** (`OnboardingAuth.tsx` removed PIN login completely; uses `supabase.auth.signInWithPassword` + `admin_users` / `profiles`) | Pending applying hardened SQL |
| 2 | Row Level Security (RLS) | **FAIL** — `using (true)` + `anon` write grants | **SQL READY** ([supabase_rls_hardened.sql](file:///c:/Users/RISHABH%20SONAWANE/Desktop/smart%20bil/infra/supabase_rls_hardened.sql) adds `admin_users`, `profiles`, `is_app_admin()`, `current_shop_id()`, `current_shop_role()`, `products_cashier` view, revokes all `anon` writes) | **Test on copy project first** |
| 3 | Server-side billing & admin checks | **FAIL** — browser computed totals & wrote DB directly | **Edge Functions created** ([finalize-invoice](file:///c:/Users/RISHABH%20SONAWANE/Desktop/smart%20bil/supabase/functions/finalize-invoice/index.ts), [admin-grant-access](file:///c:/Users/RISHABH%20SONAWANE/Desktop/smart%20bil/supabase/functions/admin-grant-access/index.ts)) | Deploy via Supabase CLI |
| 4 | Secrets / `service_role` in frontend | **FAIL (Round 1)** — hardcoded admin password | **FIXED & VERIFIED** — only `VITE_SUPABASE_URL` & publishable key shipped; `sourcemap: false`; zero `.js.map` files | Clean |
| 5 | Automated Security Tests | **MISSING** | **10/10 PASS** (`npm test`: 5 GST billing + 5 security contract tests in `packages/shared/src/security.test.ts`) | Passing |
| 6 | HTTP Security Headers | **FAIL** | **FIXED** (`vercel.json`: CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, `Permissions-Policy: camera=(self), microphone=(self)`) | Active on Vercel deploy |
| 7 | Dependencies (`npm audit`) | **PASS** | **PASS** — `0` vulnerabilities | Clean |

---

## Automated Test Results (`npm test`)

```
✔ tax-inclusive MRP line reconciles to the exact paisa
✔ loose item sold by rupee amount ("₹20 ka sugar") converts accurately
✔ composition scheme issues Bill of Supply with zero tax
✔ bill-level discount allocates proportionally and matches grand total
✔ Indian currency formatting, words, UPI QR, and GSTIN validation
✔ 1. Two shops cannot read each other’s data (tenant isolation)
✔ 2. Cashier cannot access admin_users or purchase cost fields
✔ 3. Anonymous user gets nothing (0 rows)
✔ 4. Tampered client prices, negative qty, and >50% cashier discount are rejected/recomputed
✔ 5. Editing role/PIN in localStorage grants zero access without valid server session
ℹ tests 10 | pass 10 | fail 0
```

> **Important honesty note:** These unit/contract tests verify the exact policy & pricing logic offline. After deploying the SQL & Edge Functions to a **copy Supabase project**, run the live 2-account curl/browser test to confirm the deployed Postgres engine enforces the same rules.

---

## Safe Rollout Steps (Test on a Copy Supabase Project First!)

1. **Create a copy Supabase project** in Mumbai (`ap-south-1`), e.g. `vyapro-staging`.
2. **Run base schema**: Paste [supabase_schema.sql](file:///c:/Users/RISHABH%20SONAWANE/Desktop/smart%20bil/infra/supabase_schema.sql) into **SQL Editor → Run**.
3. **Disable public sign-ups**: **Authentication → Settings** → Turn **OFF** *Allow new users to sign up*.
4. **Create your App Admin user**: **Authentication → Users → Add user** (email + new strong password). Copy its UUID.
5. **Apply hardened RLS**: Paste [supabase_rls_hardened.sql](file:///c:/Users/RISHABH%20SONAWANE/Desktop/smart%20bil/infra/supabase_rls_hardened.sql) into **SQL Editor → Run**.
6. **Grant yourself App Admin**:
   ```sql
   insert into public.admin_users (user_id, email)
   values ('<YOUR-ADMIN-UUID>', '<YOUR-ADMIN-EMAIL>');
   ```
7. **Deploy Edge Functions** using Supabase CLI:
   ```bash
   supabase functions deploy finalize-invoice
   supabase functions deploy admin-grant-access
   ```
8. **Verify in a private window (logged out)**: Call `https://<PROJECT>.supabase.co/rest/v1/shops` with your publishable key — it **must return `401` / `[]`**, NOT shop data!
9. Only after staging passes every check, repeat steps 3–8 on your live project.
