// Dual-Mode Multi-Tenant Store (Demo localStorage + Ready for Supabase)
import { BUSINESS_PRESETS } from './config.js';

const STORAGE_KEY = 'idea_thit_pos_saas_v1';

function addDays(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

function buildSeed() {
  return {
    tenants: [
      {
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
        heldBills: [],
        orders: [],
      },
      {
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
        heldBills: [],
        orders: [],
      },
      {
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
        heldBills: [],
        orders: [],
      },
      {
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
        heldBills: [],
        orders: [],
      },
      {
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
        heldBills: [],
        orders: [],
      },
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
  return JSON.parse(raw);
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
      const newShop = {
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
        heldBills: [],
        orders: [],
      };
      data.tenants.unshift(newShop);
      return newShop;
    });
  },
  recordOrder(tenantId, payload) {
    return this.update((data) => {
      const shop = data.tenants.find((t) => t.id === tenantId);
      if (!shop) return null;
      const order = {
        id: `ord-${Date.now()}`,
        invoiceNo: `INV-${Date.now().toString().slice(-6)}`,
        createdAt: new Date().toISOString(),
        status: 'completed',
        ...payload,
      };
      shop.orders.unshift(order);
      payload.items.forEach((ci) => {
        const prod = shop.items.find((p) => p.id === ci.id);
        if (prod && prod.trackStock) prod.stock = Math.max(0, prod.stock - ci.qty);
      });
      return order;
    });
  },
};
