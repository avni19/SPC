# SPC Ledger — Shiv Pneumatic Company (SPC)

A GST-compliant retail and wholesale operations dashboard, POS billing system, inventory manager, and owner control centre built for **Shiv Pneumatic Company (SPC)**, Bengaluru.

---

## Modules & Features

1. **Control Centre** — Real-time KPI summary across selectable date ranges, pending owner approval queue, daily cash closing snapshot, revenue/profit trend chart, payment mode breakdown, category-wise inventory valuation, employee sales table, top-selling/slow-moving SKUs, and live audit feed.
2. **Sales & Billing (POS)** — Fast SKU/barcode/HSN search, quick-tap product catalog, editable quantities/rates/discounts with negative-stock and discount-override guardrails, B2B/B2C customer picker with quick-add, split/multi-mode payment capture (UPI, Cash, Bank NEFT, Credit), sales return workflow, and instant invoice generation.
3. **Product Master & Inventory** — Searchable SKU catalogue with table/grid view toggle, stock health filters, duplicate SKU/barcode validation, add-product modal, bulk CSV import with validation, per-SKU ledger drill-down, and CSV export.
4. **Purchase & Stock Inward** — Three-tab workflow covering Goods Receipt Notes (GRN) with weighted-average cost (WAC) recalculation and Input GST tracking, Open Purchase Orders (create PO & load into GRN), and Supplier Returns / Debit Notes.
5. **Stock Ledger** — SKU-level movement balance register (`Opening + Inward + Returns − Sales − Damaged ± Approved Adjustments`), recent stock movement log, adjustment request submission to the Owner Approval Queue, and CSV export.
6. **Customers & Suppliers** — Separate B2B/B2C customer receivable and supplier payable ledgers with GSTIN profiles, payment recording modal, add-party forms, and statement CSV exports.
7. **Financials & Daily Closing** — Physical cash note/coin denomination counter with variance calculation and shift lock, quick-add petty cash expense vouchers (live-deducted from expected drawer cash), closing history register, and monthly Trading / P&L view.
8. **Reports & GST Exports** — Filing-ready GSTR-1 outward supplies summary, HSN-wise Table 12 summary, and downloadable CSV reports for WAC stock valuation, slow-moving stock, customer receivables aging, and purchase/GRN register.
9. **Employees, Roles & Audit Log** — Employee shift status toggles, configurable Role-Based Access Control (RBAC) permission matrix, owner approval queue (approve/reject write-offs, discount overrides, voids), and searchable/exportable immutable audit trail.
10. **GST Tax Invoice Preview** — Printable A4 B2B/B2C tax invoice with copy selector (Original / Duplicate / Triplicate), dynamic HSN tax breakup, amount in Indian words, bank/UPI QR payment block, and dedicated `@media print` styling.

---

## Tech Stack

- **React 19** + **TypeScript**
- **Vite 8**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Lucide React** icons
- **Fonts**: Schibsted Grotesk, Commissioner, Spline Sans Mono

---

## Getting Started

### Prerequisites
- Node.js 18+ (or Bun)

### Installation

```bash
npm install
