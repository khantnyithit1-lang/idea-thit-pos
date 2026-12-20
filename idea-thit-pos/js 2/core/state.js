// Reactive App State & Modal / Toast Helpers
const listeners = new Set();

export const state = {
  // Auth & Tenant Context
  session: null, // { role: 'super_admin' | 'tenant', tenantId?: string, impersonating?: boolean }
  activeStaff: { id: 'st-1', name: 'Owner', role: 'owner' },
  route: 'pos',

  // UI Preferences
  lang: localStorage.getItem('it_pos_lang') || 'en',
  theme: localStorage.getItem('it_pos_theme') || 'dark',

  // POS Session State
  activeCategory: 'all',
  searchQuery: '',
  orderType: 'dine_in',
  tableCode: 'T1',
  priceTier: 'retail', // 'retail' | 'wholesale'
  cart: [],
  discount: 0,
};

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function setState(patch) {
  Object.assign(state, patch);
  if (patch.lang) localStorage.setItem('it_pos_lang', patch.lang);
  if (patch.theme) localStorage.setItem('it_pos_theme', patch.theme);
  listeners.forEach((fn) => fn(state));
}

export function openModal(html, onMount) {
  const backdrop = document.getElementById('modal-backdrop');
  const dialog = document.getElementById('modal-dialog');
  dialog.innerHTML = html;
  backdrop.classList.remove('hidden');
  backdrop.onclick = (e) => {
    if (e.target === backdrop) closeModal();
  };
  if (onMount) onMount(dialog);
}

export function closeModal() {
  document.getElementById('modal-backdrop')?.classList.add('hidden');
}

export function toast(msg) {
  const stack = document.getElementById('toast-stack');
  if (!stack) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  stack.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}
