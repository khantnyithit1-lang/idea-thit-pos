# iDea Thit POS — Retail + Cafe/F&B Hybrid System

Modular, zero-build ES Modules POS application for **iDea Thit Digital Solution** (`pos.ideathit.com`).
Supports both **Retail / Mini-Mart** and **Cafe / Restaurant (F&B)** workflows with a single switchable architecture, **Dark / Light / Auto** theming, **EN / မြန်မာ** bilingual UI, and **Demo (`localStorage`) + Live (`Supabase PostgreSQL`)** dual-mode storage.

## Folder Structure

```text
idea-thit-pos/
├── index.html                  # Main App Shell (Sidebar + Topbar + View Container)
├── manifest.json               # PWA Manifest
├── css/
│   ├── tokens.css              # Brand Colors, Spacing & Myanmar Unicode Typography
│   ├── themes.css              # Dark / Light / Auto Theme Variables
│   ├── layout.css              # Responsive Desktop / Tablet / Mobile Grid
│   ├── components.css          # Cards, Buttons, Tables, Modals, Badges, Toasts
│   └── receipt-print.css       # 58mm / 80mm Thermal Receipt & KOT Print Styles
├── js/
│   ├── app.js                  # Bootstrap, Router, Theme, Language & Mode Switcher
│   ├── core/
│   │   ├── config.js           # Supabase Credentials & Runtime Mode Config
│   │   ├── state.js            # Central Reactive Store
│   │   ├── i18n.js             # Bilingual EN / မြန်မာ Dictionary
│   │   └── db.js               # Data Adapter (Demo localStorage + Live Supabase)
│   ├── modules/
│   │   ├── pos.js              # Counter Terminal (Retail Barcode + Cafe Modifiers/Tables)
│   │   ├── tables.js           # Cafe/F&B Floor Plan & KOT Kitchen Board
│   │   ├── inventory.js        # Products, Categories, Stock & Low-Stock Alerts
│   │   ├── sales.js            # Invoices, Void/Refund, Reprint & Shift Z-Report
│   │   ├── customers.js        # Customer Profiles, Points & Credit (အကြွေး)
│   │   ├── reports.js          # Revenue, Profit, Payment Breakdown & CSV Export
│   │   ├── staff.js            # Owner / Manager / Cashier / Kitchen PIN Roles
│   │   └── settings.js         # Shop Profile, Mode Default, Tax, Receipt & Backup
│   └── utils/
│       ├── format.js           # MMK/USD Currency, Date & Escaping Helpers
│       └── printer.js          # 80mm Customer Receipt & Kitchen KOT Generator
└── sql/
    └── schema.sql              # Multi-Tenant Supabase PostgreSQL Schema + RLS
```

## Quick Start

1. **Local Preview (Zero Build):**
   Serve the folder with any static server (ES Modules require HTTP, not `file://`):
   ```bash
   npx serve .
   # or
   python3 -m http.server 8080
   ```
2. **Supabase Setup (Live Mode):**
   - Open your Supabase project -> **SQL Editor** -> run `sql/schema.sql`.
   - Update `SUPABASE_URL` and `SUPABASE_ANON_KEY` in `js/core/config.js` and switch `storageMode` to `'supabase'`.
3. **Deploy (`pos.ideathit.com`):**
   - Push to GitHub and connect directly to **Cloudflare Pages** or **Vercel** (Build command: none, Output directory: `.`).
