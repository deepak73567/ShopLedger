# Repository Guidelines

## Stack

- Node.js CommonJS application using Express 4 and body-parser (see `package.json`).
- Browser UI uses HTML, CSS, and JavaScript in `public/`; persistent data is stored in `data/db.json`.

## Module map

- `routes/customers.js` — customer and Khata settlement endpoints.
- `routes/orders.js` — order listing, placement, and cancellation endpoints.
- `routes/products.js` — product catalog and coupon endpoints.
- `routes/reports.js` — dashboard, GST reconciliation, pricing preview, and admin export endpoints.
- `lib/coupons.js` — coupon normalization, validation, discount calculation, and listing.
- `lib/dates.js` — current date, normalized date keys, and fiscal year.
- `lib/inventory.js` — product lookup, sellable stock, stock checks, deductions, releases, and summary.
- `lib/invoice.js` — invoice figures and printable HTML rendering.
- `lib/ledger.js` — customer balances, Khata charges/reversals, and settlements.
- `lib/orders.js` — order creation, lookup, cancellation, and filtered listing.
- `lib/pricing.js` — subtotal, discounts, item taxes, and order totals.
- `lib/reports.js` — dashboard summary and GST reconciliation.
- `lib/store.js` — read/write `data/db.json` and append audit entries.
- `lib/tax.js` — item GST rate/slab and CGST/SGST split.

## Commands

- `npm start` — starts the app with `node server.js` (port 3000 unless `PORT` is set).
- `node --test` — runs Node's built-in test discovery. No test files or test framework are currently present.
- `npm test` is currently a placeholder that exits with failure; it does not run tests.

## Rules

1. Write characterization tests before changing behaviour.
2. Change only the module(s) the ticket is about.
3. Tests must never read or write `data/db.json`; use in-memory data.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket

Invoice total and GST breakdown do not match what the customer was billed. Allowed files: `lib/invoice.js` (`lib/tax.js` only if truly needed).
