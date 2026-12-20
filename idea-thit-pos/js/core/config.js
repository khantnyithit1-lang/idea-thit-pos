// iDea Thit POS — Core Configuration, Business Presets & Module Definitions
export const CONFIG = {
  appName: 'iDea Thit POS',
  storageMode: 'demo', // 'demo' | 'supabase'
  supabase: { url: '', anonKey: '' },
};

export const MODULE_DEFS = [
  { key: 'barcode', labelEn: 'Barcode & SKU', labelMy: 'Barcode နှင့် SKU' },
  { key: 'tables_kot', labelEn: 'Tables & Kitchen (KOT)', labelMy: 'စားပွဲနှင့် မီးဖိုချောင်' },
  { key: 'modifiers', labelEn: 'Drink/Food Modifiers', labelMy: 'အရသာ/အပိုရွေးချယ်မှု' },
  { key: 'imei_warranty', labelEn: 'IMEI & Warranty', labelMy: 'IMEI နှင့် အာမခံ' },
  { key: 'variants', labelEn: 'Size / Color Variants', labelMy: 'ဆိုဒ် / အရောင်ခွဲ' },
  { key: 'batch_expiry', labelEn: 'Batch & Expiry Date', labelMy: 'သက်တမ်းကုန်ရက်' },
  { key: 'appointments_commission', labelEn: 'Staff Commission', labelMy: 'ဝန်ထမ်းကော်မရှင်' },
  { key: 'wholesale_credit', labelEn: 'Wholesale Tier & Credit', labelMy: 'လက်ကားဈေးနှင့် အကြွေး' },
  { key: 'multi_branch', labelEn: 'Multi-Branch', labelMy: 'ဆိုင်ခွဲများ' },
];

export const BUSINESS_PRESETS = {
  retail: {
    labelEn: 'Retail / Mini-Mart',
    labelMy: 'လက်လီ / မီနီမတ်',
    accent: '#ff5a1f',
    modules: { barcode: true, batch_expiry: true, multi_branch: false, tables_kot: false, modifiers: false, imei_warranty: false, variants: false, appointments_commission: false, wholesale_credit: false },
  },
  fnb: {
    labelEn: 'Cafe & Restaurant (F&B)',
    labelMy: 'ကော်ဖီဆိုင် / စားသောက်ဆိုင်',
    accent: '#f59e0b',
    modules: { tables_kot: true, modifiers: true, barcode: false, batch_expiry: false, imei_warranty: false, variants: false, appointments_commission: false, wholesale_credit: false, multi_branch: true },
  },
  electronics: {
    labelEn: 'Phone & Electronics',
    labelMy: 'ဖုန်းနှင့် အီလက်ထရောနစ်',
    accent: '#38bdf8',
    modules: { barcode: true, imei_warranty: true, wholesale_credit: false, tables_kot: false, modifiers: false, variants: false, batch_expiry: false, appointments_commission: false, multi_branch: false },
  },
  salon: {
    labelEn: 'Salon, Spa & Service',
    labelMy: 'အလှပြင်ဆိုင် / ဝန်ဆောင်မှု',
    accent: '#ec4899',
    modules: { appointments_commission: true, barcode: false, tables_kot: false, modifiers: false, imei_warranty: false, variants: false, batch_expiry: false, wholesale_credit: false, multi_branch: false },
  },
  wholesale: {
    labelEn: 'Wholesale & B2B',
    labelMy: 'လက်ကားဖြန့်ချိရေး (B2B)',
    accent: '#10b981',
    modules: { barcode: true, wholesale_credit: true, multi_branch: true, tables_kot: false, modifiers: false, imei_warranty: false, variants: false, batch_expiry: false, appointments_commission: false },
  },
};

export const PAYMENT_METHODS = [
  { id: 'cash', labelEn: 'Cash', labelMy: 'ငွေသား' },
  { id: 'kbzpay', labelEn: 'KBZPay', labelMy: 'KBZPay' },
  { id: 'wavepay', labelEn: 'WavePay', labelMy: 'WavePay' },
  { id: 'ayapay', labelEn: 'AYA Pay', labelMy: 'AYA Pay' },
  { id: 'credit', labelEn: 'Credit', labelMy: 'အကြွေး' },
];
