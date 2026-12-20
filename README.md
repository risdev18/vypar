# KiranaOS — Smart Retail POS & Shop OS

Offline-first GST billing, inventory, udhaar (khata), and analytics application for Indian kirana stores.

## Quick Start

```bash
npm install
npm test        # runs @kiranaos/shared GST & billing unit tests
npm run dev     # starts KiranaOS web app at http://localhost:5173
```

## Build & Typecheck

```bash
npm run typecheck
npm run build
```

## Demo Credentials
- **Quick Enter**: Click `Quick Enter Demo →` on the onboarding screen.
- **OTP Login**: Any 10-digit mobile number + OTP `123456`.
- **Staff PIN**: `1234` (Owner) or `0000` (Cashier).
- **Coupon Codes**: `DIWALI20`, `KIRANA10`, `WELCOME50`.

## Project Structure
- `packages/shared/` — Pure TypeScript integer-paise GST & billing engine, UPI QR builder, Indian words formatter, and unit tests.
- `apps/web/` — React 18 + TypeScript + Vite + Tailwind CSS frontend (Onboarding/Login, Retail POS, Owner Dashboard, A4/80mm Invoice with live UPI QR, Products, Khata, Sales, Shift & Settings).
- `docs/DECISIONS.md` — Architectural & design decisions.
