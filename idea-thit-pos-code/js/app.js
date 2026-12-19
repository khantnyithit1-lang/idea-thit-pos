// iDea Thit POS — Application Bootstrap & Router
import { state, subscribe, setState } from './core/state.js';
import { t } from './core/i18n.js';
import { db } from './core/db.js';
import { renderPOS } from './modules/pos.js';
import { renderTables } from './modules/tables.js';
import { renderInventory } from './modules/inventory.js';
import { renderSales } from './modules/sales.js';
import { renderCustomers } from './modules/customers.js';
import { renderReports } from './modules/reports.js';
import { renderStaff } from './modules/staff.js';
import { renderSettings } from './modules/settings.js';

const ROUTES = [
  { id: 'pos', labelKey: 'nav_pos', render: renderPOS },
  { id: 'tables', labelKey: 'nav_tables', render: renderTables, fnbOnly: true },
  { id: 'inventory', labelKey: 'nav_inventory', render: renderInventory },
  { id: 'sales', labelKey: 'nav_sales', render: renderSales },
  { id: 'customers', labelKey: 'nav_customers', render: renderCustomers },
  { id: 'reports', labelKey: 'nav_reports', render: renderReports },
  { id: 'staff', labelKey: 'nav_staff', render: renderStaff },
  { id: 'settings', labelKey: 'nav_settings', render: renderSettings },
];

function applyTheme(theme) {
  const resolved =
    theme === 'auto'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
      : theme;
  document.documentElement.setAttribute('data-theme', resolved);
  const btn = document.getElementById('btn-theme');
  if (btn) btn.textContent = theme.charAt(0).toUpperCase() + theme.slice(1);
}

function renderShell() {
  document.documentElement.lang = state.lang;
  applyTheme(state.theme);

  // Storage pill
  const pill = document.getElementById('storage-pill');
  if (pill) pill.textContent = db.getMode() === 'supabase' ? 'Supabase Live' : 'Demo Mode (Local)';

  // Mode buttons
  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === state.businessMode);
  });

  // Fallback if leaving F&B while on tables route
  if (state.businessMode === 'retail' && state.route === 'tables') {
    state.route = 'pos';
  }

  // Sidebar links
  const nav = document.getElementById('side-nav');
  const visibleRoutes = ROUTES.filter((r) => !r.fnbOnly || state.businessMode === 'fnb');
  nav.innerHTML = visibleRoutes
    .map(
      (r) => `
      <button class="nav-item ${state.route === r.id ? 'active' : ''}" data-route="${r.id}">
        ${t(r.labelKey, state.lang)}
      </button>`
    )
    .join('');

  nav.querySelectorAll('[data-route]').forEach((btn) =>
    btn.addEventListener('click', () => {
      document.getElementById('sidebar')?.classList.remove('open');
      setState({ route: btn.dataset.route });
    })
  );

  // Page title & active view
  const active = visibleRoutes.find((r) => r.id === state.route) || visibleRoutes[0];
  document.getElementById('page-title').textContent = t(active.labelKey, state.lang);
  active.render(document.getElementById('view-root'));
}

function init() {
  document.querySelectorAll('.mode-btn').forEach((btn) =>
    btn.addEventListener('click', () => setState({ businessMode: btn.dataset.mode, activeCategory: 'all' }))
  );

  document.getElementById('btn-lang')?.addEventListener('click', () => {
    setState({ lang: state.lang === 'en' ? 'my' : 'en' });
  });

  document.getElementById('btn-theme')?.addEventListener('click', () => {
    const order = ['dark', 'light', 'auto'];
    const next = order[(order.indexOf(state.theme) + 1) % order.length];
    setState({ theme: next });
  });

  document.getElementById('btn-menu')?.addEventListener('click', () => {
    document.getElementById('sidebar')?.classList.toggle('open');
  });

  subscribe(renderShell);
  renderShell();
}

init();
