// Phase 2 — Customers, Loyalty Points & Credit Repayment Tracker
import { db } from '../core/db.js';
import { PAYMENT_METHODS } from '../core/config.js';
import { setState, openModal, closeModal, toast } from '../core/state.js';
import { formatMoney, formatDateTime, esc } from '../utils/format.js';

export function renderCustomers(root, shop) {
  const customers = shop.customers || [];
  const totalCredit = customers.reduce((s, c) => s + Number(c.creditBalance || 0), 0);
  const totalPoints = customers.reduce((s, c) => s + Number(c.points || 0), 0);

  root.innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-card"><span class="kpi-label">Total Customers</span><span class="kpi-value num">${customers.length}</span></div>
      <div class="kpi-card"><span class="kpi-label">Outstanding Credit (အကြွေးကျန်)</span><span class="kpi-value num" style="color:${totalCredit ? 'var(--warning)' : 'var(--success)'}">${formatMoney(totalCredit, shop.currency)}</span></div>
      <div class="kpi-card"><span class="kpi-label">Loyalty Points Issued</span><span class="kpi-value num" style="color:var(--brand-primary)">${totalPoints.toLocaleString()} pts</span></div>
    </div>

    <div class="card" style="margin-bottom:18px">
      <div class="toolbar" style="justify-content:space-between">
        <h3 style="margin:0">Customer Directory</h3>
        <button class="btn btn-primary" id="btn-add-cust">+ Add Customer</button>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Name</th><th>Phone</th><th>Points</th><th>Credit Limit</th><th>Credit Balance</th><th>Actions</th></tr></thead>
          <tbody>
            ${customers
              .map(
                (c) => `
              <tr>
                <td><strong>${esc(c.name)}</strong>${c.notes ? `<br><small style="color:var(--text-secondary)">${esc(c.notes)}</small>` : ''}</td>
                <td>${esc(c.phone || '-')}</td>
                <td><span class="badge badge-brand num">${c.points || 0} pts</span></td>
                <td class="num">${formatMoney(c.creditLimit || 0, shop.currency)}</td>
                <td class="num"><span class="badge ${c.creditBalance > 0 ? 'badge-warn' : 'badge-success'}">${formatMoney(c.creditBalance || 0, shop.currency)}</span></td>
                <td>
                  <div style="display:flex;gap:6px">
                    <button class="btn btn-sm" data-edit-cu="${c.id}">Edit</button>
                    ${c.creditBalance > 0 ? `<button class="btn btn-sm btn-primary" data-pay-cu="${c.id}">Record Payment</button>` : ''}
                  </div>
                </td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </div>

    ${
      shop.creditLogs?.length
        ? `<div class="card">
            <h3 style="margin:0 0 10px">Recent Credit Repayments</h3>
            ${shop.creditLogs
              .slice(0, 8)
              .map((l) => `<div class="cart-item"><div><strong>${esc(l.customerName)}</strong> · <span class="badge">${esc(l.method.toUpperCase())}</span><br><small style="color:var(--text-muted)">${formatDateTime(l.createdAt)}</small></div><strong class="num" style="color:var(--success)">+${formatMoney(l.amount, shop.currency)}</strong></div>`)
              .join('')}
          </div>`
        : ''
    }
  `;

  root.querySelector('#btn-add-cust').onclick = () => openCustomerModal(shop, null);
  root.querySelectorAll('[data-edit-cu]').forEach((b) =>
    b.addEventListener('click', () => {
      const cu = customers.find((x) => x.id === b.dataset.editCu);
      if (cu) openCustomerModal(shop, cu);
    })
  );
  root.querySelectorAll('[data-pay-cu]').forEach((b) =>
    b.addEventListener('click', () => {
      const cu = customers.find((x) => x.id === b.dataset.payCu);
      if (cu) openRepayModal(shop, cu);
    })
  );
}

function openCustomerModal(shop, existing) {
  const c = existing || { name: '', phone: '', points: 0, creditLimit: 0, creditBalance: 0, notes: '' };
  openModal(
    `
    <div class="modal-header"><h3>${existing ? 'Edit Customer' : 'Add Customer'}</h3><button class="btn btn-sm btn-ghost" id="m-close">✕</button></div>
    <form id="cu-form" style="display:flex;flex-direction:column;gap:12px">
      <div class="field"><label>Full Name</label><input class="input" id="cu-name" value="${esc(c.name)}" required /></div>
      <div class="field"><label>Phone</label><input class="input" id="cu-phone" value="${esc(c.phone || '')}" /></div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px">
        <div class="field"><label>Loyalty Points</label><input class="input num" type="number" id="cu-pts" value="${c.points || 0}" /></div>
        <div class="field"><label>Credit Limit</label><input class="input num" type="number" id="cu-lim" value="${c.creditLimit || 0}" /></div>
        <div class="field"><label>Credit Balance</label><input class="input num" type="number" id="cu-bal" value="${c.creditBalance || 0}" /></div>
      </div>
      <div class="field"><label>Notes</label><input class="input" id="cu-notes" value="${esc(c.notes || '')}" /></div>
      <button type="submit" class="btn btn-primary">Save Customer</button>
    </form>
    `,
    (dialog) => {
      dialog.querySelector('#m-close').onclick = closeModal;
      dialog.querySelector('#cu-form').onsubmit = (e) => {
        e.preventDefault();
        db.saveCustomer(shop.id, {
          id: existing?.id,
          name: dialog.querySelector('#cu-name').value.trim(),
          phone: dialog.querySelector('#cu-phone').value.trim(),
          points: Number(dialog.querySelector('#cu-pts').value || 0),
          creditLimit: Number(dialog.querySelector('#cu-lim').value || 0),
          creditBalance: Number(dialog.querySelector('#cu-bal').value || 0),
          notes: dialog.querySelector('#cu-notes').value.trim(),
        });
        closeModal();
        toast('Customer saved');
        setState({});
      };
    }
  );
}

function openRepayModal(shop, cu) {
  openModal(
    `
    <div class="modal-header"><h3>Credit Repayment — ${esc(cu.name)}</h3><button class="btn btn-sm btn-ghost" id="m-close">✕</button></div>
    <p style="margin:0 0 12px;color:var(--text-secondary)">Balance due: <strong class="num">${formatMoney(cu.creditBalance, shop.currency)}</strong></p>
    <div style="display:flex;flex-direction:column;gap:10px">
      <div class="field"><label>Amount Paid (${shop.currency})</label><input class="input num" type="number" id="rp-amt" value="${cu.creditBalance}" /></div>
      <div class="field"><label>Payment Method</label><select class="select" id="rp-method">${PAYMENT_METHODS.filter((m) => m.id !== 'credit').map((m) => `<option value="${m.id}">${esc(m.labelEn)}</option>`).join('')}</select></div>
      <button class="btn btn-primary" id="rp-save">Confirm Repayment</button>
    </div>
    `,
    (dialog) => {
      dialog.querySelector('#m-close').onclick = closeModal;
      dialog.querySelector('#rp-save').onclick = () => {
        db.recordCreditPayment(shop.id, cu.id, Number(dialog.querySelector('#rp-amt').value || 0), dialog.querySelector('#rp-method').value);
        closeModal();
        toast('Credit repayment recorded');
        setState({});
      };
    }
  );
}
