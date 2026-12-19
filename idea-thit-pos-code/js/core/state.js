// Central Reactive Store
const listeners = new Set();

export const state = {
  route: 'pos',
  businessMode: localStorage.getItem('it_pos_mode') || 'retail', // 'retail' | 'fnb'
  lang: localStorage.getItem('it_pos_lang') || 'en',             // 'en' | 'my'
  theme: localStorage.getItem('it_pos_theme') || 'dark',         // 'dark' | 'light' | 'auto'
  orderType: 'dine_in',                                          // 'dine_in' | 'takeaway' | 'delivery'
  selectedTableId: null,
  activeCategory: 'all',
  searchQuery: '',
  cart: [],
  discount: 0,
  paymentMethod: 'cash',
  currentStaff: { id: 'st-1', name: 'Owner', role: 'owner' },
};

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function setState(patch) {
  Object.assign(state, patch);
  if (patch.businessMode) localStorage.setItem('it_pos_mode', patch.businessMode);
  if (patch.lang) localStorage.setItem('it_pos_lang', patch.lang);
  if (patch.theme) localStorage.setItem('it_pos_theme', patch.theme);
  listeners.forEach((fn) => fn(state));
}

export function toast(message) {
  const stack = document.getElementById('toast-stack');
  if (!stack) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  stack.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}
