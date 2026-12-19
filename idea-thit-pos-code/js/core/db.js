// Dual-Mode Data Adapter (Demo localStorage + Supabase Live Placeholder)
import { CONFIG } from './config.js';

const STORAGE_KEY = 'idea_thit_pos_db_v1';

function createSeedData() {
  return {
    shop: {
      name: 'iDea Thit Demo Store & Cafe',
      phone: '09-777-000-111',
      address: 'Yangon, Myanmar',
      currency: 'MMK',
      taxRate: 0,
      receiptFooter: 'Thank you! Powered by iDea Thit POS',
    },
    categories: [
      { id: 'cat-drinks', nameEn: 'Beverages', nameMy: 'အအေးမျိုးစုံ', scope: 'retail' },
      { id: 'cat-snacks', nameEn: 'Snacks', nameMy: 'မုန့်မျိုးစုံ', scope: 'retail' },
      { id: 'cat-daily', nameEn: 'Daily Goods', nameMy: 'လူသုံးကုန်', scope: 'retail' },
      { id: 'cat-coffee', nameEn: 'Coffee & Tea', nameMy: 'ကော်ဖီနှင့်လက်ဖက်ရည်', scope: 'fnb' },
      { id: 'cat-food', nameEn: 'Kitchen & Food', nameMy: 'အစားအစာ', scope: 'fnb' },
      { id: 'cat-bakery', nameEn: 'Bakery', nameMy: 'ကိတ်နှင့်မုန့်', scope: 'fnb' },
    ],
    products: [
      { id: 'p-1', sku: 'RT-101', barcode: '8850001', categoryId: 'cat-drinks', itemType: 'retail', nameEn: 'Mineral Water 1L', nameMy: 'ရေသန့် ၁ လီတာ', cost: 450, price: 700, trackStock: true, stock: 48, lowStock: 10, sendToKitchen: false },
      { id: 'p-2', sku: 'RT-102', barcode: '8850002', categoryId: 'cat-snacks', itemType: 'retail', nameEn: 'Potato Chips Original', nameMy: 'အာလူးကြော်', cost: 1600, price: 2200, trackStock: true, stock: 18, lowStock: 5, sendToKitchen: false },
      { id: 'p-3', sku: 'RT-103', barcode: '8850003', categoryId: 'cat-daily', itemType: 'retail', nameEn: 'Pocket Tissue Pack', nameMy: 'တစ်ရှူးထုပ်', cost: 900, price: 1400, trackStock: true, stock: 4, lowStock: 5, sendToKitchen: false },
      { id: 'p-4', sku: 'RT-104', barcode: '8850004', categoryId: 'cat-drinks', itemType: 'retail', nameEn: 'Energy Drink Can', nameMy: 'အားဖြည့်အချိုရည်', cost: 1200, price: 1800, trackStock: true, stock: 26, lowStock: 6, sendToKitchen: false },
      { id: 'p-5', sku: 'CF-201', barcode: '', categoryId: 'cat-coffee', itemType: 'fnb', nameEn: 'Iced Americano', nameMy: 'အမေရိကန်နိုအေး', cost: 1500, price: 4500, trackStock: false, stock: 999, lowStock: 0, sendToKitchen: true, modifiers: ['Less Ice', 'No Sugar', 'Extra Shot'] },
      { id: 'p-6', sku: 'CF-202', barcode: '', categoryId: 'cat-coffee', itemType: 'fnb', nameEn: 'Caramel Latte', nameMy: 'ကာရာမယ်လ်လာတေး', cost: 2000, price: 5800, trackStock: false, stock: 999, lowStock: 0, sendToKitchen: true, modifiers: ['Hot', 'Iced', '50% Sugar'] },
      { id: 'p-7', sku: 'CF-203', barcode: '', categoryId: 'cat-food', itemType: 'fnb', nameEn: 'Chicken Teriyaki Bowl', nameMy: 'ကြက်သားတီရီယာကီထမင်း', cost: 4200, price: 8500, trackStock: false, stock: 999, lowStock: 0, sendToKitchen: true, modifiers: ['Spicy', 'Extra Egg'] },
      { id: 'p-8', sku: 'CF-204', barcode: '', categoryId: 'cat-bakery', itemType: 'fnb', nameEn: 'Butter Croissant', nameMy: 'ထောပတ်ကရွိုင်ဆန့်', cost: 1800, price: 4200, trackStock: true, stock: 9, lowStock: 3, sendToKitchen: true },
    ],
    tables: [
      { id: 't-1', code: 'T1', zone: 'Indoor', seats: 2, status: 'available' },
      { id: 't-2', code: 'T2', zone: 'Indoor', seats: 4, status: 'occupied' },
      { id: 't-3', code: 'T3', zone: 'Indoor', seats: 4, status: 'available' },
      { id: 't-4', code: 'T4', zone: 'Window', seats: 6, status: 'available' },
      { id: 't-5', code: 'P1', zone: 'Patio', seats: 4, status: 'available' },
    ],
    customers: [
      { id: 'c-1', name: 'Walk-in Customer', phone: '-', points: 0, credit: 0 },
      { id: 'c-2', name: 'Su Myat Noe', phone: '09-421001234', points: 140, credit: 0 },
      { id: 'c-3', name: 'Ko Aung Min', phone: '09-798112233', points: 85, credit: 15000 },
    ],
    staff: [
      { id: 'st-1', name: 'Ko Khant Nyi', role: 'owner', pin: '1111', active: true },
      { id: 'st-2', name: 'May Thu', role: 'cashier', pin: '2222', active: true },
      { id: 'st-3', name: 'Chef Kyaw', role: 'kitchen', pin: '3333', active: true },
    ],
    sales: [],
    kotQueue: [],
  };
}

function loadLocal() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const seed = createSeedData();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }
  return JSON.parse(raw);
}

function saveLocal(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export const db = {
  getMode() {
    return CONFIG.storageMode;
  },
  getAll() {
    return loadLocal();
  },
  update(mutator) {
    const data = loadLocal();
    const result = mutator(data);
    saveLocal(data);
    return result;
  },
  resetDemo() {
    const seed = createSeedData();
    saveLocal(seed);
    return seed;
  },
  recordSale({ items, subtotal, discount, total, paymentMethod, orderType, tableId, staffName }) {
    return this.update((data) => {
      const invoiceNo = `INV-${Date.now().toString().slice(-6)}`;
      const sale = {
        id: `s-${Date.now()}`,
        invoiceNo,
        createdAt: new Date().toISOString(),
        orderType,
        tableId,
        staffName,
        paymentMethod,
        subtotal,
        discount,
        total,
        status: 'completed',
        items: items.map((i) => ({ ...i })),
      };
      data.sales.unshift(sale);

      // Deduct stock for tracked products
      items.forEach((item) => {
        const prod = data.products.find((p) => p.id === item.id);
        if (prod && prod.trackStock) {
          prod.stock = Math.max(0, prod.stock - item.qty);
        }
      });

      // Push to KOT queue if any F&B kitchen items exist
      const kitchenItems = items.filter((i) => i.sendToKitchen);
      if (kitchenItems.length > 0) {
        data.kotQueue.unshift({
          id: `kot-${Date.now()}`,
          invoiceNo,
          tableId,
          orderType,
          status: 'pending',
          createdAt: sale.createdAt,
          items: kitchenItems,
        });
      }
      return sale;
    });
  },
};
