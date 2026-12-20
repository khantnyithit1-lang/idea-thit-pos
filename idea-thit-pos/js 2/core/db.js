// Dual-Mode Multi-Tenant Store (Phase 2 — Inventory CRUD, Shifts, Customers/Credit, P&L)
import { BUSINESS_PRESETS } from './config.js';

const STORAGE_KEY = 'idea_thit_pos_saas_v1';

function addDays(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

function defaultCustomers() {
  return [
    { id: 'cu-1', name: 'Walk-in Customer', phone: '-', points: 0, creditLimit: 0, creditBalance: 0, notes: '' },
    { id: 'cu-2', name: 'Ma Su Myat', phone: '09-421001234', points: 180, creditLimit: 100000, creditBalance: 0, notes: 'VIP Regular' },
    { id: 'cu-3', name: 'Ko Aung Min', phone: '09-798112233', points: 95, creditLimit: 300000, creditBalance: 45000, notes: 'Net 14 days' },
  ];
}

function ensureTenantShape(shop) {
  if (!shop.customers) shop.customers = defaultCustomers();
  if (!shop.shifts) shop.shifts = [];
  if (!shop.creditLogs) shop.creditLogs = [];
  if (!shop.stockLogs) shop.stockLogs = [];
  if (!shop.heldBills) shop.heldBills = [];
  if (!shop.orders) shop.orders = [];
  return shop;
}

function buildSeed() {
  return {
    tenants: [
      ensureTenantShape({
        id: 'tn-retail',
        name: 'Shwe Pyi Mini-Mart',
        businessPreset: 'retail',
        status: 'active',
        plan: 'pro',
        expiresAt: addDays(45),
        modules: { ...BUSINESS_PRESETS.retail.modules },
        currency: 'MMK',
        phone: '09-771-223-344',
        address: 'Hledan, Yangon',
        receiptFooter: 'Thank you for shopping at Shwe Pyi!',
        ownerEmail: 'owner@shwepyi.mm',
        branches: ['Main Store (Hledan)'],
        staff: [
          { id: 'st-1', name: 'U Kyaw Min', role: 'owner', pin: '1111' },
          { id: 'st-2', name: 'Su Su', role: 'cashier', pin: '2222' },
        ],
        categories: [
          { id: 'c-bev', nameEn: 'Beverages', nameMy: 'အအေးမျိုးစုံ', color: '#38bdf8' },
          { id: 'c-snk', nameEn: 'Snacks', nameMy: 'မုန့်မျိုးစုံ', color: '#f59e0b' },
          { id: 'c-hh', nameEn: 'Household', nameMy: 'အိမ်သုံးကုန်', color: '#10b981' },
        ],
        items: [
          { id: 'i-1', categoryId: 'c-bev', sku: 'RT-101', barcode: '885001', nameEn: 'Alpine Water 1L', nameMy: 'ရေသန့် ၁ လီတာ', cost: 450, price: 700, stock: 64, lowStock: 10, trackStock: true },
          { id: 'i-2', categoryId: 'c-bev', sku: 'RT-102', barcode: '885002', nameEn: 'Shark Energy Can', nameMy: 'အားဖြည့်အချိုရည်', cost: 1300, price: 1800, stock: 28, lowStock: 8, trackStock: true },
          { id: 'i-3', categoryId: 'c-snk', sku: 'RT-103', barcode: '885003', nameEn: 'Lays Classic Chips', nameMy: 'အာလူးကြော်', cost: 1700, price: 2400, stock: 19, lowStock: 5, trackStock: true },
          { id: 'i-4', categoryId: 'c-hh', sku: 'RT-104', barcode: '885004', nameEn: 'Facial Tissue Box', nameMy: 'တစ်ရှူးဘူး', cost: 1800, price: 2600, stock: 4, lowStock: 6, trackStock: true },
          { id: 'i-5', categoryId: 'c-snk', sku: 'RT-105', barcode: '885005', nameEn: 'Instant Coffee 3-in-1', nameMy: 'ကော်ဖီမစ်ထုပ်', cost: 3200, price: 4200, stock: 15, lowStock: 5, trackStock: true },
        ],
      }),
      ensureTenantShape({
        id: 'tn-fnb',
        name: 'iDea Roast Cafe & Bistro',
        businessPreset: 'fnb',
        status: 'active',
        plan: 'pro',
        expiresAt: addDays(120),
        modules: { ...BUSINESS_PRESETS.fnb.modules },
        currency: 'MMK',
        phone: '09-799-888-111',
        address: 'Bahan, Yangon',
        receiptFooter: 'Freshly brewed every cup · Powered by iDea Thit POS',
        ownerEmail: 'cafe@ideathit.com',
        branches: ['Bahan Flagship', 'Sanchaung Express'],
        staff: [
          { id: 'st-1', name: 'Ko Khant Nyi', role: 'owner', pin: '1111' },
          { id: 'st-2', name: 'May Thu', role: 'cashier', pin: '2222' },
          { id: 'st-3', name: 'Barista Lin', role: 'kitchen', pin: '3333' },
        ],
        categories: [
          { id: 'c-cof', nameEn: 'Specialty Coffee', nameMy: 'ကော်ဖီမျိုးစုံ', color: '#ff5a1f' },
          { id: 'c-food', nameEn: 'Kitchen & Bowls', nameMy: 'အစားအစာ', color: '#f59e0b' },
          { id: 'c-bak', nameEn: 'Bakery', nameMy: 'ကိတ်နှင့်မုန့်', color: '#ec4899' },
        ],
        items: [
          { id: 'f-1', categoryId: 'c-cof', sku: 'CF-01', nameEn: 'Iced Americano', nameMy: 'အမေရိကန်နိုအေး', cost: 1500, price: 4500, trackStock: false, stock: 999, modifiers: ['Less Ice', 'No Sugar', 'Extra Shot (+1,500)'] },
          { id: 'f-2', categoryId: 'c-cof', sku: 'CF-02', nameEn: 'Salted Caramel Latte', nameMy: 'ကာရာမယ်လ်လာတေး', cost: 2100, price: 5800, trackStock: false, stock: 999, modifiers: ['Hot', 'Iced', '50% Sugar', 'Oat Milk'] },
          { id: 'f-3', categoryId: 'c-food', sku: 'CF-03', nameEn: 'Chicken Teriyaki Rice', nameMy: 'ကြက်သားတီရီယာကီထမင်း', cost: 4200, price: 8800, trackStock: false, stock: 999, modifiers: ['Spicy', 'Extra Egg', 'No Onion'] },
          { id: 'f-4', categoryId: 'c-bak', sku: 'CF-04', nameEn: 'French Butter Croissant', nameMy: 'ထောပတ်ကရွိုင်ဆန့်', cost: 1900, price: 4200, trackStock: true, stock: 12, lowStock: 4, modifiers: ['Warm Up'] },
        ],
      }),
      ensureTenantShape({
        id: 'tn-electronics',
        name: 'Apex Mobile & Gadget Hub',
        businessPreset: 'electronics',
        status: 'active',
        plan: 'pro',
        expiresAt: addDays(90),
        modules: { ...BUSINESS_PRESETS.electronics.modules },
        currency: 'MMK',
        phone: '09-421-555-900',
        address: 'Pansodan, Yangon',
        receiptFooter: 'Keep this receipt for official IMEI Warranty claims.',
        ownerEmail: 'sales@apexmobile.mm',
        branches: ['Pansodan Showroom'],
        staff: [
          { id: 'st-1', name: 'Ko Zaw', role: 'owner', pin: '1111' },
          { id: 'st-2', name: 'Nyi Nyi', role: 'cashier', pin: '2222' },
        ],
        categories: [
          { id: 'c-ph', nameEn: 'Smartphones', nameMy: 'စမတ်ဖုန်းများ', color: '#38bdf8' },
          { id: 'c-acc', nameEn: 'Accessories', nameMy: 'အပိုပစ္စည်းများ', color: '#8b5cf6' },
        ],
        items: [
          { id: 'e-1', categoryId: 'c-ph', sku: 'MB-16P', barcode: '359001', nameEn: 'iPhone 16 Pro 256GB', nameMy: 'iPhone 16 Pro 256GB', cost: 4100000, price: 4450000, trackStock: true, stock: 5, lowStock: 2, warrantyMonths: 12 },
          { id: 'e-2', categoryId: 'c-ph', sku: 'MB-S25', barcode: '359002', nameEn: 'Galaxy S25 Ultra 256GB', nameMy: 'Galaxy S25 Ultra 256GB', cost: 3900000, price: 4250000, trackStock: true, stock: 4, lowStock: 2, warrantyMonths: 12 },
          { id: 'e-3', categoryId: 'c-acc', sku: 'AC-65W', barcode: '359003', nameEn: 'Anker 65W GaN Charger', nameMy: 'Anker 65W အားသွင်းခေါင်း', cost: 85000, price: 115000, trackStock: true, stock: 16, lowStock: 4, warrantyMonths: 6 },
        ],
      }),
      ensureTenantShape({
        id: 'tn-salon',
        name: 'Velvet Studio Salon & Spa',
        businessPreset: 'salon',
        status: 'trial',
        plan: 'starter',
        expiresAt: addDays(5),
        modules: { ...BUSINESS_PRESETS.salon.modules },
        currency: 'MMK',
        phone: '09-450-332-100',
        address: 'Yankin, Yangon',
        receiptFooter: 'See you at your next glow session!',
        ownerEmail: 'hello@velvetspa.mm',
        branches: ['Yankin Studio'],
        staff: [
          { id: 'st-1', name: 'Ma Hnin', role: 'owner', pin: '1111' },
          { id: 'st-2', name: 'Stylist Poe', role: 'staff', pin: '2222' },
          { id: 'st-3', name: 'Therapist Nyein', role: 'staff', pin: '3333' },
        ],
        categories: [
          { id: 'c-hair', nameEn: 'Hair Styling', nameMy: 'ဆံပင်ပြုပြင်မှု', color: '#ec4899' },
          { id: 'c-spa', nameEn: 'Facial & Spa', nameMy: 'မျက်နှာနှင့် Spa', color: '#a855f7' },
        ],
        items: [
          { id: 'sv-1', categoryId: 'c-hair', sku: 'SL-01', nameEn: 'Signature Haircut & Wash', nameMy: 'ဆံပင်ညှပ် + ခေါင်းလျှော်', cost: 3000, price: 18000, trackStock: false, stock: 999, commissionPct: 15 },
          { id: 'sv-2', categoryId: 'c-hair', sku: 'SL-02', nameEn: 'Keratin Smooth Treatment', nameMy: 'Keratin ဆံသားပျော့ဆေး', cost: 25000, price: 85000, trackStock: false, stock: 999, commissionPct: 12 },
          { id: 'sv-3', categoryId: 'c-spa', sku: 'SL-03', nameEn: '60m Aroma Oil Massage', nameMy: 'မိနစ် ၆၀ Aroma နှိပ်နယ်မှု', cost: 8000, price: 38000, trackStock: false, stock: 999, commissionPct: 20 },
        ],
      }),
      ensureTenantShape({
        id: 'tn-wholesale',
        name: 'Golden Delta B2B Trading',
        businessPreset: 'wholesale',
        status: 'active',
        plan: 'enterprise',
        expiresAt: addDays(180),
        modules: { ...BUSINESS_PRESETS.wholesale.modules },
        currency: 'MMK',
        phone: '09-250-900-777',
        address: 'Bayintnaung, Yangon',
        receiptFooter: 'Wholesale Credit Terms: Net 14 Days.',
        ownerEmail: 'orders@goldendelta.mm',
        branches: ['Bayintnaung Warehouse', 'Mandalay Hub'],
        staff: [
          { id: 'st-1', name: 'U Min Thant', role: 'owner', pin: '1111' },
          { id: 'st-2', name: 'Sales Ko Htet', role: 'cashier', pin: '2222' },
        ],
        categories: [
          { id: 'c-oil', nameEn: 'Cooking Oil & Rice', nameMy: 'ဆန်နှင့်စားဆီ', color: '#10b981' },
          { id: 'c-case', nameEn: 'Beverage Cases', nameMy: 'အအေးဖာများ', color: '#38bdf8' },
        ],
        items: [
          { id: 'w-1', categoryId: 'c-oil', sku: 'WS-01', barcode: '991001', nameEn: 'Shwe Bo Pawsan Rice (24 Pyi)', nameMy: 'ရွှေဘိုပေါ်ဆန်း ၂၄ ပြည်အိတ်', cost: 112000, price: 132000, wholesalePrice: 124000, trackStock: true, stock: 85, lowStock: 15 },
          { id: 'w-2', categoryId: 'c-oil', sku: 'WS-02', barcode: '991002', nameEn: 'Peanut Oil 5L Jug', nameMy: 'မြေပဲဆီ ၅ လီတာဘူး', cost: 42000, price: 52000, wholesalePrice: 47500, trackStock: true, stock: 42, lowStock: 10 },
          { id: 'w-3', categoryId: 'c-case', sku: 'WS-03', barcode: '991003', nameEn: 'Mineral Water Case (24x500ml)', nameMy: 'ရေသန့် ၂၄ ဘူးဖာ', cost: 6800, price: 9500, wholesalePrice: 8200, trackStock: true, stock: 120, lowStock: 20 },
        ],
      }),
    ],
  };
}

function load() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const seed = buildSeed();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }
  const parsed = JSON.parse(raw);
  parsed.tenants = (parsed.tenants || []).map(ensureTenantShape);
  return parsed;
}

function save(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export const db = {
  getAll() { return load(); },
  getTenant(id) { return load().tenants.find((t) => t.id === id) || null; },
  update(mutator) {
    const data = load();
    const res = mutator(data);
    save(data);
    return res;
  },
  resetAll() {
    const seed = buildSeed();
    save(seed);
    return seed;
  },
  createTenant({ name, businessPreset, plan, days, ownerEmail, modules }) {
    return this.update((data) => {
      const id = `tn-${Date.now()}`;
      const preset = BUSINESS_PRESETS[businessPreset] || BUSINESS_PRESETS.retail;
      const newShop = ensureTenantShape({
        id,
        name,
        businessPreset,
        status: days <= 14 ? 'trial' : 'active',
        plan,
        expiresAt: addDays(days),
        modules: { ...preset.modules, ...modules },
        currency: 'MMK',
        phone: '09-000-000-000',
        address: 'Yangon, Myanmar',
        receiptFooter: `Thank you! · ${name}`,
        ownerEmail,
        branches: ['Main Branch'],
        staff: [
          { id: 'st-1', name: 'Shop Owner', role: 'owner', pin: '1111' },
          { id: 'st-2', name: 'Cashier 1', role: 'cashier', pin: '2222' },
        ],
        categories: [{ id: 'c-gen', nameEn: 'General', nameMy: 'အထွေထွေ', color: preset.accent }],
        items: [
          { id: `item-${Date.now()}`, categoryId: 'c-gen', sku: 'SKU-001', barcode: '100001', nameEn: 'Sample Item 1', nameMy: 'နမူနာပစ္စည်း ၁', cost: 2000, price: 3500, wholesalePrice: 3000, stock: 25, lowStock: 5, trackStock: true },
        ],
      });
      data.tenants.unshift(newShop);
      return newShop;
    });
  },
  recordOrder(tenantId, payload) {
    return this.update((data) => {
      const shop = data.tenants.find((t) => t.id === tenantId);
      if (!shop) return null;
      const activeShift = (shop.shifts || []).find((sh) => sh.status === 'open');
      const enrichedItems = payload.items.map((ci) => {
        const prod = shop.items.find((p) => p.id === ci.id);
        return { ...ci, cost: Number(prod?.cost || 0), commissionPct: Number(prod?.commissionPct || 0) };
      });
      const order = {
        id: `ord-${Date.now()}`,
        invoiceNo: `INV-${Date.now().toString().slice(-6)}`,
        createdAt: new Date().toISOString(),
        status: 'completed',
        shiftId: activeShift?.id || null,
        ...payload,
        items: enrichedItems,
      };
      shop.orders.unshift(order);
      enrichedItems.forEach((ci) => {
        const prod = shop.items.find((p) => p.id === ci.id);
        if (prod && prod.trackStock) prod.stock = Math.max(0, prod.stock - ci.qty);
      });
      return order;
    });
  },
  voidOrder(tenantId, orderId) {
    return this.update((data) => {
      const shop = data.tenants.find((t) => t.id === tenantId);
      const order = shop?.orders.find((o) => o.id === orderId);
      if (!order || order.status === 'voided') return false;
      order.status = 'voided';
      order.items.forEach((ci) => {
        const prod = shop.items.find((p) => p.id === ci.id);
        if (prod && prod.trackStock) prod.stock += ci.qty;
      });
      return true;
    });
  },
  saveItem(tenantId, item) {
    return this.update((data) => {
      const shop = data.tenants.find((t) => t.id === tenantId);
      if (!shop) return null;
      const idx = shop.items.findIndex((x) => x.id === item.id);
      if (idx >= 0) shop.items[idx] = { ...shop.items[idx], ...item };
      else shop.items.unshift({ ...item, id: `it-${Date.now()}` });
      return true;
    });
  },
  deleteItem(tenantId, itemId) {
    return this.update((data) => {
      const shop = data.tenants.find((t) => t.id === tenantId);
      if (shop) shop.items = shop.items.filter((x) => x.id !== itemId);
    });
  },
  adjustStock(tenantId, itemId, delta, reason) {
    return this.update((data) => {
      const shop = data.tenants.find((t) => t.id === tenantId);
      const prod = shop?.items.find((x) => x.id === itemId);
      if (!prod) return;
      prod.stock = Math.max(0, Number(prod.stock || 0) + Number(delta));
      shop.stockLogs.unshift({ id: `sl-${Date.now()}`, itemId, itemName: prod.nameEn, delta: Number(delta), reason, createdAt: new Date().toISOString() });
    });
  },
  addCategory(tenantId, { nameEn, nameMy, color }) {
    return this.update((data) => {
      const shop = data.tenants.find((t) => t.id === tenantId);
      if (!shop) return null;
      const cat = { id: `cat-${Date.now()}`, nameEn, nameMy, color: color || '#ff5a1f' };
      shop.categories.push(cat);
      return cat;
    });
  },
  openShift(tenantId, { openingCash, staffName }) {
    return this.update((data) => {
      const shop = data.tenants.find((t) => t.id === tenantId);
      if (!shop) return null;
      const sh = {
        id: `sh-${Date.now()}`,
        openedAt: new Date().toISOString(),
        closedAt: null,
        openedBy: staffName,
        openingCash: Number(openingCash || 0),
        expectedCash: Number(openingCash || 0),
        actualCash: null,
        diff: 0,
        status: 'open',
      };
      shop.shifts.unshift(sh);
      return sh;
    });
  },
  closeShift(tenantId, shiftId, { expectedCash, actualCash, note }) {
    return this.update((data) => {
      const shop = data.tenants.find((t) => t.id === tenantId);
      const sh = shop?.shifts.find((x) => x.id === shiftId);
      if (!sh) return null;
      sh.status = 'closed';
      sh.closedAt = new Date().toISOString();
      sh.expectedCash = Number(expectedCash || 0);
      sh.actualCash = Number(actualCash || 0);
      sh.diff = sh.actualCash - sh.expectedCash;
      sh.note = note || '';
      return sh;
    });
  },
  saveCustomer(tenantId, customer) {
    return this.update((data) => {
      const shop = data.tenants.find((t) => t.id === tenantId);
      if (!shop) return;
      const idx = shop.customers.findIndex((c) => c.id === customer.id);
      if (idx >= 0) shop.customers[idx] = { ...shop.customers[idx], ...customer };
      else shop.customers.unshift({ ...customer, id: `cu-${Date.now()}` });
    });
  },
  recordCreditPayment(tenantId, customerId, amount, method) {
    return this.update((data) => {
      const shop = data.tenants.find((t) => t.id === tenantId);
      const cu = shop?.customers.find((c) => c.id === customerId);
      if (!cu) return;
      const paid = Math.min(Number(cu.creditBalance || 0), Number(amount || 0));
      cu.creditBalance = Math.max(0, Number(cu.creditBalance || 0) - paid);
      shop.creditLogs.unshift({ id: `cl-${Date.now()}`, customerName: cu.name, amount: paid, method, createdAt: new Date().toISOString() });
    });
  },
};
