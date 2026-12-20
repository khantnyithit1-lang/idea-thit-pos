// Phase 1 Companion Views: Sales History, Inventory Preview, Settings & Subscription Lock
import { db } from '../core/db.js';
import { setState, toast } from '../core/state.js';
import { formatMoney, formatDateTime, esc } from '../utils/format.js';
import { printReceipt } from '../utils/printer.js';

export function renderSales(root, shop) {
  root.innerHTML = `
    <div class="card">
      <h3 style="margin:0 0 12px">Sales &amp; Invoices (${shop.orders.length})</h3>
      ${
        shop.orders.length === 0
          ? `<p style="color:var(--text-muted)">No completed sales yet. Complete a checkout in POS Terminal.</p>`
          : `<div class="table-wrap"><table class="data-table">
              <thead><tr><th>Invoice</th><th>Time</th><th>Staff</th><th>Payment</th><th>Total</th><th></th></tr></thead>
              <tbody>
                ${shop.orders
                  .map(
                    (o) => `
                  <tr>
                    <td><strong>${esc(o.invoiceNo)}</strong></td>
                    <td>${formatDateTime(o.createdAt)}</td>
                    <td>${esc(o.staffName)}</td>
                    <td>${(o.payments || []).map((p) => `<span class="badge">${esc(p.method.toUpperCase())}</span>`).join(' ')}</td>
                    <td class="num"><strong>${formatMoney(o.grandTotal, shop.currency)}</strong></td>
                    <td><button class="btn btn-sm" data-reprint="${o.id}">Reprint</button></td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table></div>`
      }
    </div>
  `;
  root.querySelectorAll('[data-reprint]').forEach((b) =>
    b.addEventListener('click', () => {
      const order = shop.orders.find((o) => o.id === b.dataset.reprint);
      if (order) printReceipt(order, shop);
    })
  );
}

export function renderInventory(root, shop) {
  root.innerHTML = `
    <div class="card">
      <div class="toolbar" style="justify-content:space-between">
        <div>
          <h3 style="margin:0">Catalog &amp; Stock (${shop.items.length})</h3>
          <small style="color:var(--text-secondary)">Full Add/Edit CRUD &amp; Multi-Branch Transfers arrive in Phase 2.</small>
        </div>
        <button class="btn btn-sm btn-primary" id="btn-restock">+5 Restock Low Items</button>
      </div>
      <div class="table-wrap"><table class="data-table">
        <thead><tr><th>SKU</th><th>Item</th><th>Cost</th><th>Sell Price</th><th>Stock</th></tr></thead>
        <tbody>
          ${shop.items
            .map(
              (i) => `
            <tr>
              <td>${esc(i.sku || '-')}</td>
              <td><strong>${esc(i.nameEn)}</strong><br><small style="color:var(--text-secondary)">${esc(i.nameMy || '')}</small></td>
              <td class="num">${formatMoney(i.cost, shop.currency)}</td>
              <td class="num"><strong>${formatMoney(i.price, shop.currency)}</strong></td>
              <td>${i.trackStock ? `<span class="badge ${i.stock <= (i.lowStock || 5) ? 'badge-danger' : 'badge-success'} num">${i.stock}</span>` : '<span class="badge badge-info">Service</span>'}</td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table></div>
    </div>
  `;
  root.querySelector('#btn-restock')?.addEventListener('click', () => {
    db.update((data) => {
      const s = data.tenants.find((x) => x.id === shop.id);
      s.items.forEach((i) => {
        if (i.trackStock && i.stock <= (i.lowStock || 5)) i.stock += 5;
      });
    });
    toast('Restocked low-stock items (+5)');
    setState({});
  });
}

export function renderSettings(root, shop) {
  root.innerHTML = `
    <div class="card" style="max-width:560px;display:flex;flex-direction:column;gap:14px">
      <h3 style="margin:0">Shop Branding &amp; Settings</h3>
      <div class="field"><label>Shop Name</label><input class="input" id="st-name" value="${esc(shop.name)}" /></div>
      <div class="field"><label>Receipt Footer</label><input class="input" id="st-footer" value="${esc(shop.receiptFooter || '')}" /></div>
      <div style="display:flex;gap:10px">
        <button class="btn btn-primary" id="st-save">Save Changes</button>
        <button class="btn btn-danger" id="st-reset">Reset All Demo Data</button>
      </div>
    </div>
  `;
  root.querySelector('#st-save').onclick = () => {
    db.update((data) => {
      const s = data.tenants.find((x) => x.id === shop.id);
      s.name = root.querySelector('#st-name').value.trim() || s.name;
      s.receiptFooter = root.querySelector('#st-footer').value.trim();
    });
    toast('Shop settings saved');
    setState({});
  };
  root.querySelector('#st-reset').onclick = () => {
    db.resetAll();
    toast('Demo database reset');
    setState({ session: null, cart: [], discount: 0 });
  };
}

export function renderLockedScreen(root, shop, isImpersonating) {
  root.innerHTML = `
    <div style="min-height:100vh;display:grid;place-items:center;padding:24px">
      <div class="card" style="max-width:440px;text-align:center;padding:32px">
        <span class="badge badge-danger" style="margin-bottom:12px">Subscription Locked</span>
        <h2 style="margin:0 0 8px">${esc(shop.name)}</h2>
        <p style="color:var(--text-secondary);margin:0 0 20px">
          Your POS subscription is currently paused or expired. Your business data is safely preserved. Please contact <strong>iDea Thit Digital Solution</strong> to reactivate immediately.
        </p>
        <div style="display:flex;justify-content:center;gap:10px">
          ${isImpersonating ? `<button class="btn btn-primary" id="lk-back">Back to Super Admin</button>` : ''}
          <button class="btn" id="lk-logout">Sign Out</button>
        </div>
      </div>
    </div>
  `;
  root.querySelector('#lk-back')?.addEventListener('click', () => setState({ session: { role: 'super_admin' }, route: 'admin_shops' }));
  root.querySelector('#lk-logout')?.addEventListener('click', () => setState({ session: null }));
}
