// Bilingual EN / မြန်မာ Dictionary
export const DICT = {
  en: {
    nav_admin_shops: 'Client Shops',
    nav_pos: 'POS Terminal',
    nav_sales: 'Sales & Invoices',
    nav_inventory: 'Inventory',
    nav_settings: 'Settings',
    search_items: 'Search item, SKU or scan barcode...',
    all: 'All',
    cart_title: 'Order Cart',
    cart_empty: 'Tap any item to start an order.',
    hold_bill: 'Hold',
    held_bills: 'Held',
    checkout: 'Checkout',
    subtotal: 'Subtotal',
    discount: 'Discount',
    total: 'Grand Total',
    pin_lock: 'Switch Staff (PIN)',
    logout: 'Sign Out',
    demo_badge: 'Demo Mode',
  },
  my: {
    nav_admin_shops: 'Client ဆိုင်များ',
    nav_pos: 'အရောင်းကောင်တာ',
    nav_sales: 'အရောင်းမှတ်တမ်း',
    nav_inventory: 'ပစ္စည်းစာရင်း',
    nav_settings: 'ဆက်တင်များ',
    search_items: 'ပစ္စည်းအမည်၊ SKU သို့မဟုတ် Barcode ရှာပါ...',
    all: 'အားလုံး',
    cart_title: 'အော်ဒါစာရင်း',
    cart_empty: 'ပစ္စည်းတစ်ခုခုကို နှိပ်ပြီး အရောင်းစတင်ပါ။',
    hold_bill: 'ခဏသိမ်း',
    held_bills: 'သိမ်းထား',
    checkout: 'ငွေရှင်းမယ်',
    subtotal: 'စုစုပေါင်း',
    discount: 'လျှော့ဈေး',
    total: 'ကျသင့်ငွေ',
    pin_lock: 'ဝန်ထမ်းပြောင်း (PIN)',
    logout: 'ထွက်မယ်',
    demo_badge: 'Demo စနစ်',
  },
};

export function t(key, lang = 'en') {
  return DICT[lang]?.[key] ?? DICT.en[key] ?? key;
}
