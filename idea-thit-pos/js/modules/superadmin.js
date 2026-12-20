// Super Admin Portal — Client Provisioning, Module Flags, Subscriptions & Impersonation
import { db } from '../core/db.js';
import { BUSINESS_PRESETS, MODULE_DEFS } from '../core/config.js';
import { setState, openModal, closeModal, toast } from '../core/state.js';
import { esc, formatDate, daysLeft } from '../utils/format.js';

export function renderSuperAdmin(root) {
  const { tenants } = db.getAll();
  const activeCount = tenants.filter((x) => x.status === 'active').length;
  const trialCount = tenants.filter((x) => x.status === 'trial').length;
  const expiringCount = tenants.filter((x) => daysLeft(x.expiresAt) <= 7 && x.status !== 'locked').length;
  const lockedCount = tenants.filter((x) => x.status === 'locked').length;

  root.innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-card"><span class="kpi-label">Total Client Shops</span><span class="kpi-value num">${tenants.length}</span></div>
      <div class="kpi-card"><span class="kpi-label">Active Subscriptions</span><span class="kpi-value num" style="color:var(--success)">${activeCount}</span></div>
      <div class="kpi-card"><span class="kpi-label">Trial / Expiring ≤7d</span><span class="kpi-value num" style="color:var(--warning)">${trialCount} / ${expiringCount}</span></div>
      <div class="kpi-card"><span class="kpi-label">Locked Shops</span><span class="kpi-value num" style="color:var(--danger)">${lockedCount}</span></div>
    </div>

    <div class="card">
      <div class="toolbar" style="justify-content:space-between">
        <div>
          <h3 style="margin:0">Client Tenants &amp; Module Control</h3>
          <small style="color:var(--text-secondary)">Create shops, toggle industry modules, control expiry locks, or open any shop directly.</small>
        </div>
        <button class="btn btn-primary" id="btn-create-shop">+ Create New Shop</button>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Shop &amp; Owner</th>
              <th>Business Preset</th>
              <th>Enabled Modules</th>
              <th>Status &amp; Expiry</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${tenants
              .map((shop) => {
                const preset = BUSINESS_PRESETS[shop.businessPreset];
                const left = daysLeft(shop.expiresAt);
                const enabledList = MODULE_DEFS.filter((m) => shop.modules?.[m.key]);
                const statusBadge =
                  shop.status === 'locked'
                    ? 'badge-danger'
                    : shop.status === 'trial'
                      ? 'badge-warn'
                      : 'badge-success';
                return `
                  <tr>
                    <td>
                      <strong>${esc(shop.name)}</strong><br>
                      <small style="color:var(--text-secondary)">${esc(shop.ownerEmail || '-')}</small>
                    </td>
                    <td><span class="badge badge-brand">${esc(preset?.labelEn || shop.businessPreset)}</span></td>
                    <td>
                      <div style="display:flex;flex-wrap:wrap;gap:4px;max-width:280px">
                        ${enabledList.map((m) => `<span class="badge">${esc(m.labelEn)}</span>`).join('') || '<span class="badge">Core Only</span>'}
                      </div>
                    </td>
                    <td>
                      <span class="badge ${statusBadge}">${esc(shop.status.toUpperCase())}</span><br>
                      <small class="num" style="color:var(--text-secondary)">${formatDate(shop.expiresAt)} (${left}d)</small>
                    </td>
                    <td>
                      <div style="display:flex;flex-wrap:wrap;gap:6px">
                        <button class="btn btn-sm btn-primary" data-view-shop="${shop.id}">Open Shop</button>
                        <button class="btn btn-sm" data-edit-mod="${shop.id}">Modules</button>
                        <button class="btn btn-sm" data-extend="${shop.id}">+30d</button>
                        <button class="btn btn-sm ${shop.status === 'locked' ? 'btn-success' : 'btn-danger'}" data-lock="${shop.id}">
                          ${shop.status === 'locked' ? 'Unlock' : 'Lock'}
                        </button>
                      </div>
                    </td>
                  </tr>`;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  root.querySelector('#btn-create-shop').onclick = openCreateShopModal;

  root.querySelectorAll('[data-view-shop]').forEach((b) =>
    b.addEventListener('click', () => {
      const shop = db.getTenant(b.dataset.viewShop);
      if (!shop) return;
      setState({
        session: { role: 'tenant', tenantId: shop.id, impersonating: true },
        activeStaff: shop.staff[0] || { id: 'st-1', name: 'Owner', role: 'owner' },
        route: 'pos',
        activeCategory: 'all',
        cart: [],
        discount: 0,
      });
    })
  );

  root.querySelectorAll('[data-edit-mod]').forEach((b) =>
    b.addEventListener('click', () => openModuleEditorModal(b.dataset.editMod))
  );

  root.querySelectorAll('[data-extend]').forEach((b) =>
    b.addEventListener('click', () => {
      db.update((data) => {
        const s = data.tenants.find((x) => x.id === b.dataset.extend);
        if (!s) return;
        const base = Math.max(Date.now(), new Date(s.expiresAt).getTime());
        s.expiresAt = new Date(base + 30 * 86400000).toISOString();
        if (s.status === 'locked') s.status = 'active';
      });
      toast('Extended subscription by 30 days');
      setState({});
    })
  );

  root.querySelectorAll('[data-lock]').forEach((b) =>
    b.addEventListener('click', () => {
      db.update((data) => {
        const s = data.tenants.find((x) => x.id === b.dataset.lock);
        if (!s) return;
        s.status = s.status === 'locked' ? 'active' : 'locked';
      });
      toast('Shop access status updated');
      setState({});
    })
  );
}

function openCreateShopModal() {
  openModal(
    `
    <div class="modal-header">
      <h3>Create New Client Shop</h3>
      <button class="btn btn-sm btn-ghost" id="m-close">✕</button>
    </div>
    <form id="create-shop-form" style="display:flex;flex-direction:column;gap:12px">
      <div class="field"><label>Shop Name</label><input class="input" id="cs-name" placeholder="e.g. Royal Coffee Yangon" required /></div>
      <div class="field"><label>Owner Email</label><input class="input" type="email" id="cs-email" placeholder="owner@shop.mm" required /></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <div class="field">
          <label>Business Preset</label>
          <select class="select" id="cs-preset">
            ${Object.entries(BUSINESS_PRESETS).map(([k, v]) => `<option value="${k}">${esc(v.labelEn)}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label>Subscription</label>
          <select class="select" id="cs-days">
            <option value="14">14-Day Trial</option>
            <option value="30" selected>1 Month (30 Days)</option>
            <option value="365">1 Year (365 Days)</option>
          </select>
        </div>
      </div>
      <div class="field">
        <label>Plug-and-Play Modules</label>
        <div class="module-grid" id="cs-modules">
          ${MODULE_DEFS.map((m) => `<label class="module-toggle"><input type="checkbox" value="${m.key}" /> <span>${esc(m.labelEn)}</span></label>`).join('')}
        </div>
      </div>
      <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px">
        <button type="button" class="btn" id="m-cancel">Cancel</button>
        <button type="submit" class="btn btn-primary">Provision Shop</button>
      </div>
    </form>
    `,
    (dialog) => {
      const syncPreset = () => {
        const preset = BUSINESS_PRESETS[dialog.querySelector('#cs-preset').value];
        dialog.querySelectorAll('#cs-modules input').forEach((cb) => {
          cb.checked = !!preset.modules[cb.value];
        });
      };
      syncPreset();
      dialog.querySelector('#cs-preset').onchange = syncPreset;
      dialog.querySelector('#m-close').onclick = closeModal;
      dialog.querySelector('#m-cancel').onclick = closeModal;
      dialog.querySelector('#create-shop-form').onsubmit = (e) => {
        e.preventDefault();
        const modules = {};
        dialog.querySelectorAll('#cs-modules input').forEach((cb) => (modules[cb.value] = cb.checked));
        const shop = db.createTenant({
          name: dialog.querySelector('#cs-name').value.trim(),
          ownerEmail: dialog.querySelector('#cs-email').value.trim(),
          businessPreset: dialog.querySelector('#cs-preset').value,
          plan: 'pro',
          days: Number(dialog.querySelector('#cs-days').value),
          modules,
        });
        closeModal();
        toast(`Created ${shop.name}`);
        setState({});
      };
    }
  );
}

function openModuleEditorModal(tenantId) {
  const shop = db.getTenant(tenantId);
  if (!shop) return;
  openModal(
    `
    <div class="modal-header">
      <h3>Modules — ${esc(shop.name)}</h3>
      <button class="btn btn-sm btn-ghost" id="m-close">✕</button>
    </div>
    <div class="module-grid" id="me-modules">
      ${MODULE_DEFS.map((m) => `<label class="module-toggle"><input type="checkbox" value="${m.key}" ${shop.modules?.[m.key] ? 'checked' : ''} /> <span>${esc(m.labelEn)}</span></label>`).join('')}
    </div>
    <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px">
      <button class="btn" id="m-cancel">Cancel</button>
      <button class="btn btn-primary" id="m-save">Save Modules</button>
    </div>
    `,
    (dialog) => {
      dialog.querySelector('#m-close').onclick = closeModal;
      dialog.querySelector('#m-cancel').onclick = closeModal;
      dialog.querySelector('#m-save').onclick = () => {
        db.update((data) => {
          const s = data.tenants.find((x) => x.id === tenantId);
          if (!s) return;
          dialog.querySelectorAll('#me-modules input').forEach((cb) => (s.modules[cb.value] = cb.checked));
        });
        closeModal();
        toast('Modules updated');
        setState({});
      };
    }
  );
}
