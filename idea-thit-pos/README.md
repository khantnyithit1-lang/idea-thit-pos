# iDea Thit POS — Phase 1 (Universal Multi-Tenant SaaS)

Universal POS System with **Super Admin Command Center**, **Plug-and-Play Industry Modules**, **4-Digit Staff PIN Lock**, **Hold/Resume Bills**, **Split Payment & Change Calculator**, and **80mm Thermal Receipt Preview**.

## Included in Phase 1
- **Auth & Demo Entry (`js/modules/auth.js`)**: Email/Password login + 1-click Demo entry for Super Admin and 5 Business Presets (Retail, Cafe/F&B, Electronics/IMEI, Salon/Service, Wholesale/B2B).
- **Super Admin Portal (`js/modules/superadmin.js`)**: Create Client Shops, toggle Industry Modules, extend subscriptions, Lock/Unlock shops, and **View-as-Shop (Impersonate)**.
- **Universal POS Terminal (`js/modules/pos.js`)**: Dynamically adapts to enabled modules (Barcode, Tables/Modifiers, IMEI/Warranty, Staff Commission, Wholesale Tier) + Hold/Resume Bill + Pro Checkout Modal with Cash Quick-Tender, Change calculation, Split Payment, and Live 80mm Receipt Preview.
- **Staff PIN Lock**: 4-digit PIN switcher (`1111` Owner, `2222` Cashier, `3333` Staff/Kitchen).
- **Supabase Multi-Tenant Schema (`sql/schema.sql`)**: Platform + Core + Extension tables with `tenant_id`, `branch_id`, and RLS helpers.

## Deploy to Cloudflare Pages
1. Push all files inside `idea-thit-pos/` to your GitHub repository root.
2. In Cloudflare Dashboard -> **Workers & Pages** -> **Pages** -> **Connect to Git**.
3. Framework preset: `None`, Build command: *(empty)*, Output directory: `/`.
4. Add Custom Domain: `pos.ideathit.com`.
