// iDea Thit POS — Phase 2 Main Bootstrap & Role-Aware Router
import { db } from './core/db.js';
import { BUSINESS_PRESETS } from './core/config.js';
import { state, subscribe, setState } from './core/state.js';
import { t } from './core/i18n.js';
import { ICONS, esc } from './utils/format.js';
import { renderAuthScreen, openPinLockModal } from './modules/auth.js';
import { renderSuperAdmin } from './modules/superadmin.js';
import { renderPOS } from './modules/pos.js';
import { renderInventory } from './modules/inventory.js';
import { renderCustomers } from './modules/customers.js';
import { renderReports } from './modules/reports.js';
import { renderSales, renderSettings, renderLockedScreen } from './modules/views.js';

function applyTheme(theme) {
  const resolved = theme === 'auto' ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : theme;
  document.documentElement.setAttribute('data-theme', resolved);
}

function render() {
  document.documentElement.lang = state.lang;
  applyTheme(state.theme);
  const appRoot = document.getElementById('app-root');

  if (!state.session) {
    renderAuthScreen(appRoot);
    return;
  }

  const isAdmin = state.session.role === 'super_admin';
  const shop = isAdmin ? null : db.getTenant(state.session.tenantId);

  if (!isAdmin && (!shop || shop.status === 'locked')) {
    if (shop) renderLockedScreen(appRoot, shop, !!state.session.impersonating);
    else setState({ session: null });
    return;
  }

  const staffRole = state.activeStaff?.role || 'owner';
  const isOwnerOrMgr = staffRole === 'owner' || staffRole === 'manager';

  const navItems = isAdmin
    ? [{ id: 'admin_shops', icon: ICONS.shield, label: t('nav_admin_shops', state.lang) }]
    : [
        { id: 'pos', icon: ICONS.pos, label: t('nav_pos', state.lang) },
        { id: 'sales', icon: ICONS.sales, label: t('nav_sales', state.lang) },
        { id: 'inventory', icon: ICONS.inv, label: t('nav_inventory', state.lang) },
        { id: 'customers', icon: ICONS.customers, label: t('nav_customers', state.lang) },
        ...(isOwnerOrMgr ? [{ id: 'reports', icon: ICONS.reports, label: t('nav_reports', state.lang) }] : []),
        ...(isOwnerOrMgr ? [{ id: 'settings', icon: ICONS.settings, label: t('nav_settings', state.lang) }] : []),
      ];

  const activeNav = navItems.find((n) => n.id === state.route) || navItems[0];

  appRoot.innerHTML = `
    ${
      state.session.impersonating
        ? `<div class="impersonate-bar">
            <span>Super Admin Support View — ${esc(shop.name)}</span>
            <button class="btn btn-sm" id="btn-exit-imp" style="background:#fff;color:#0f172a;border:none">Back to Super Admin</button>
          </div>`
        : ''
    }
    <div class="app-shell">
      <aside class="sidebar" id="sidebar">
        <div class="brand-lockup">
          ${ICONS.logo}
          <div class="brand-text">
            <span class="brand-name"><span class="brand-orange">iDe</span><span>a Thit</span></span>
            <span class="brand-sub">${isAdmin ? 'SUPER ADMIN' : 'POS SYSTEM'}</span>
          </div>
        </div>

        ${
          shop
            ? `<div class="shop-pill-card">
                <div class="shop-pill-name">${esc(shop.name)}</div>
                <div class="shop-pill-meta">
                  <span>${esc(BUSINESS_PRESETS[shop.businessPreset]?.labelEn || shop.businessPreset)}</span>
                  <span class="badge badge-brand">${esc(shop.plan.toUpperCase())}</span>
                </div>
              </div>`
            : ''
        }

        <nav class="side-nav">
          ${navItems
            .map((n) => `<button class="nav-item ${activeNav.id === n.id ? 'active' : ''}" data-route="${n.id}">${n.icon}<span>${esc(n.label)}</span></button>`)
            .join('')}
        </nav>

        <div class="sidebar-footer">
          ${shop ? `<button class="btn btn-sm" id="btn-pin-switch">${esc(t('pin_lock', state.lang))}</button>` : ''}
          <button class="btn btn-sm btn-ghost" id="btn-logout">${esc(t('logout', state.lang))}</button>
        </div>
      </aside>

      <div class="main-area">
        <header class="topbar">
          <div class="topbar-left">
            <button class="btn btn-sm mobile-only" id="btn-menu">☰</button>
            <h1 class="page-title">${esc(activeNav.label)}</h1>
          </div>
          <div class="topbar-right">
            <button class="btn btn-sm" id="btn-lang">${state.lang === 'en' ? 'EN / မြန်မာ' : 'မြန်မာ / EN'}</button>
            <button class="btn btn-sm" id="btn-theme">${state.theme.toUpperCase()}</button>
            <span class="badge badge-brand">${isAdmin ? 'Super Admin' : `${esc(state.activeStaff.name)} · ${esc(state.activeStaff.role)}`}</span>
          </div>
        </header>
        <main class="view-root" id="view-root"></main>
      </div>
    </div>
  `;

  appRoot.querySelector('#btn-exit-imp')?.addEventListener('click', () => setState({ session: { role: 'super_admin' }, route: 'admin_shops' }));
  appRoot.querySelector('#btn-menu')?.addEventListener('click', () => appRoot.querySelector('#sidebar')?.classList.toggle('open'));
  appRoot.querySelector('#btn-lang')?.addEventListener('click', () => setState({ lang: state.lang === 'en' ? 'my' : 'en' }));
  appRoot.querySelector('#btn-theme')?.addEventListener('click', () => {
    const order = ['dark', 'light', 'auto'];
    setState({ theme: order[(order.indexOf(state.theme) + 1) % order.length] });
  });
  appRoot.querySelector('#btn-pin-switch')?.addEventListener('click', () => openPinLockModal(shop));
  appRoot.querySelector('#btn-logout')?.addEventListener('click', () => setState({ session: null, cart: [], discount: 0 }));

  appRoot.querySelectorAll('[data-route]').forEach((b) =>
    b.addEventListener('click', () => setState({ route: b.dataset.route }))
  );

  const viewRoot = appRoot.querySelector('#view-root');
  if (isAdmin) renderSuperAdmin(viewRoot);
  else if (activeNav.id === 'pos') renderPOS(viewRoot, shop);
  else if (activeNav.id === 'sales') renderSales(viewRoot, shop);
  else if (activeNav.id === 'inventory') renderInventory(viewRoot, shop);
  else if (activeNav.id === 'customers') renderCustomers(viewRoot, shop);
  else if (activeNav.id === 'reports') renderReports(viewRoot, shop);
  else if (activeNav.id === 'settings') renderSettings(viewRoot, shop);
}

subscribe(render);
render();
