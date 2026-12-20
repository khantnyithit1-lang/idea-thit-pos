// Login Screen, 1-Click Business Demo Launcher & 4-Digit PIN Switcher
import { db } from '../core/db.js';
import { BUSINESS_PRESETS } from '../core/config.js';
import { state, setState, openModal, closeModal, toast } from '../core/state.js';
import { ICONS, esc } from '../utils/format.js';

export function renderAuthScreen(root) {
  const tenants = db.getAll().tenants;
  root.innerHTML = `
    <div class="auth-screen">
      <section class="auth-hero">
        <div class="brand-lockup" style="padding:0">
          ${ICONS.logo}
          <div class="brand-text">
            <span class="brand-name" style="font-size:1.3rem"><span class="brand-orange">iDe</span><span>a Thit</span></span>
            <span class="brand-sub">UNIVERSAL POS PLATFORM</span>
          </div>
        </div>
        <div style="max-width:460px">
          <span class="badge badge-brand" style="margin-bottom:14px">Multi-Tenant SaaS · Phase 1</span>
          <h1 style="font-size:2.2rem;line-height:1.2;margin:0 0 14px">One POS Engine.<br><span style="color:var(--brand-primary)">Every Business Model.</span></h1>
          <p style="color:var(--text-secondary);font-size:0.96rem;margin:0">
            Retail, Cafe &amp; F&amp;B, Phone/IMEI, Salon &amp; Spa, and Wholesale B2B — provisioned and controlled centrally from the iDea Thit Super Admin portal.
          </p>
        </div>
        <div style="font-size:0.8rem;color:var(--text-muted)">pos.ideathit.com · Built by iDea Thit Digital Solution</div>
      </section>

      <section class="auth-form-pane">
        <div class="auth-card">
          <h2 style="margin:0 0 4px;font-size:1.35rem">Sign in to iDea Thit POS</h2>
          <p style="margin:0 0 20px;color:var(--text-secondary);font-size:0.86rem">Enter your account or launch an instant interactive demo.</p>

          <form id="login-form" style="display:flex;flex-direction:column;gap:12px">
            <div class="field">
              <label>Email</label>
              <input class="input" type="email" id="login-email" placeholder="admin@ideathit.com" value="admin@ideathit.com" required />
            </div>
            <div class="field">
              <label>Password</label>
              <input class="input" type="password" id="login-pass" placeholder="••••••••" value="demo1234" required />
            </div>
            <button type="submit" class="btn btn-primary btn-lg" style="margin-top:4px">Sign In</button>
          </form>

          <div style="margin-top:22px;padding-top:18px;border-top:1px solid var(--border-subtle)">
            <div style="font-size:0.78rem;font-weight:700;color:var(--text-secondary);text-transform:uppercase;letter-spacing:0.05em">Instant 1-Click Demo Access</div>
            <button class="btn btn-primary" id="demo-superadmin" style="width:100%;margin-top:10px">
              ${ICONS.shield} Launch Super Admin Portal (iDea Thit)
            </button>
            <div class="demo-grid">
              ${tenants
                .slice(0, 4)
                .map(
                  (shop) => `
                  <button class="btn btn-sm" data-demo-shop="${shop.id}" style="justify-content:flex-start;text-align:left">
                    <span style="width:8px;height:8px;border-radius:50%;background:${BUSINESS_PRESETS[shop.businessPreset]?.accent || '#ff5a1f'};flex-shrink:0"></span>
                    <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(BUSINESS_PRESETS[shop.businessPreset]?.labelEn || shop.name)}</span>
                  </button>`
                )
                .join('')}
              ${
                tenants[4]
                  ? `<button class="btn btn-sm" data-demo-shop="${tenants[4].id}" style="grid-column:1 / -1;justify-content:flex-start">
                      <span style="width:8px;height:8px;border-radius:50%;background:${BUSINESS_PRESETS[tenants[4].businessPreset]?.accent || '#10b981'}"></span>
                      ${esc(BUSINESS_PRESETS[tenants[4].businessPreset]?.labelEn || tenants[4].name)}
                    </button>`
                  : ''
              }
            </div>
          </div>
        </div>
      </section>
    </div>
  `;

  root.querySelector('#login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = root.querySelector('#login-email').value.trim().toLowerCase();
    if (email.includes('admin')) {
      setState({ session: { role: 'super_admin' }, route: 'admin_shops' });
      toast('Signed in as Super Admin');
    } else {
      const match = tenants.find((x) => (x.ownerEmail || '').toLowerCase() === email) || tenants[0];
      setState({ session: { role: 'tenant', tenantId: match.id }, activeStaff: match.staff[0], route: 'pos', cart: [] });
      toast(`Welcome to ${match.name}`);
    }
  });

  root.querySelector('#demo-superadmin').addEventListener('click', () => {
    setState({ session: { role: 'super_admin' }, route: 'admin_shops' });
  });

  root.querySelectorAll('[data-demo-shop]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const shop = db.getTenant(btn.dataset.demoShop);
      if (!shop) return;
      setState({
        session: { role: 'tenant', tenantId: shop.id },
        activeStaff: shop.staff[0] || { id: 'st-1', name: 'Owner', role: 'owner' },
        route: 'pos',
        activeCategory: 'all',
        cart: [],
        discount: 0,
      });
    })
  );
}

export function openPinLockModal(shop) {
  let pin = '';
  const hints = (shop.staff || []).map((s) => `${esc(s.name)} (${esc(s.role)}): <strong>${esc(s.pin)}</strong>`).join(' · ');

  openModal(
    `
    <div class="modal-header">
      <h3>Staff PIN Switch</h3>
      <button class="btn btn-sm btn-ghost" id="pin-close">✕</button>
    </div>
    <p style="margin:0;text-align:center;color:var(--text-secondary);font-size:0.8rem">Demo PINs: ${hints}</p>
    <div class="pin-dots" id="pin-dots">
      <span class="pin-dot"></span><span class="pin-dot"></span><span class="pin-dot"></span><span class="pin-dot"></span>
    </div>
    <div class="numpad">
      ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, '⌫'].map((k) => `<button class="btn" data-key="${k}">${k}</button>`).join('')}
    </div>
    `,
    (dialog) => {
      const updateDots = () => {
        dialog.querySelectorAll('.pin-dot').forEach((d, i) => d.classList.toggle('filled', i < pin.length));
      };
      dialog.querySelector('#pin-close').onclick = closeModal;
      dialog.querySelectorAll('[data-key]').forEach((btn) => {
        btn.onclick = () => {
          const k = btn.dataset.key;
          if (k === 'C') pin = '';
          else if (k === '⌫') pin = pin.slice(0, -1);
          else if (pin.length < 4) pin += k;
          updateDots();
          if (pin.length === 4) {
            const staff = (shop.staff || []).find((s) => s.pin === pin);
            if (staff) {
              closeModal();
              setState({ activeStaff: staff });
              toast(`Switched to ${staff.name} (${staff.role})`);
            } else {
              toast('Invalid PIN');
              pin = '';
              updateDots();
            }
          }
        };
      });
    }
  );
}
