// Runtime Configuration for iDea Thit POS
export const CONFIG = {
  appName: 'iDea Thit POS',
  version: '1.0.0',
  // Switch to 'supabase' after configuring URL & ANON KEY
  storageMode: 'demo', // 'demo' | 'supabase'
  defaultBusinessMode: 'retail', // 'retail' | 'fnb'
  defaultCurrency: 'MMK',
  supabase: {
    url: '',      // e.g. 'https://YOUR_PROJECT.supabase.co'
    anonKey: '',  // Supabase public anon key
    shopId: '',   // Active tenant UUID from public.shops
  },
  paymentMethods: [
    { id: 'cash', labelEn: 'Cash', labelMy: 'ငွေသား' },
    { id: 'kbzpay', labelEn: 'KBZPay', labelMy: 'KBZPay' },
    { id: 'wavepay', labelEn: 'WavePay', labelMy: 'WavePay' },
    { id: 'ayapay', labelEn: 'AYA Pay', labelMy: 'AYA Pay' },
    { id: 'credit', labelEn: 'Credit', labelMy: 'အကြွေး' },
  ],
};
