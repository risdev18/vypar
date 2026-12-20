# KiranaOS Architectural Decisions

- **Integer Paise for Money**: All amounts in `@kiranaos/shared` and `@kiranaos/web` are stored and accumulated as integer paise (`1 INR = 100 paise`). No floating-point storage or rounding drift.
- **Shared Billing Engine**: GST calculation, Indian number formatting, amount-in-words, loose-weight conversion, and UPI QR payload building live strictly inside `packages/shared`.
- **NPM Workspaces**: Configured with npm workspaces so the project installs and runs out of the box on Node 20+/24 without requiring a global `pnpm` install.
- **Offline-First Local Persistence**: The web app persists store profile, catalog, customers, invoices, and khata entries in local storage with an online/offline toggle and pending-sync counter in the POS header.
- **Design Alignment**:
  - **Onboarding & Login** mirrors the pastel lavender/peach/yellow 3-card showcase with progress bars, language dropdown, black `Create account` button, white `Sign in` button, and 6-step coupon wizard.
  - **Retail POS** mirrors the dark category sidebar, crisp white top bar, filter pills (`All`, `Trending`, `Newest`), coral-orange `Add to Cart` + `+` cards, and right-hand `Order Details` panel.
  - **Owner Dashboard** mirrors the warm sage/cream (`#EEEDE8`) canvas, floating left icon rail, 4 top KPI cards (including deep sage gradient card), Recharts area chart, semi-circle earnings gauge, profile card, and recent bills.
  - **Invoice / Receipt** mirrors the centered `Invoice` title, hexagon `S|I` logo, indigo shop name (`#4227A8`), aqua invoice strip (`#CFF4F8`), indigo items table, bordered `Bank Details` box with live scannable UPI QR code, Terms & Conditions, tax breakdown, and Indian amount in words (plus an 80mm thermal receipt toggle).
