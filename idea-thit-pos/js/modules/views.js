// Phase 2 — Sales & Shifts (Z-Report), Void/Refund, Settings + Staff Manager & Lock Screen
import { db } from '../core/db.js';
import { state, setState, openModal, closeModal, toast } from '../core/state.js';
import { formatMoney, formatDateTime, esc } from '../utils/format.js';
import { printReceipt } from '../utils/printer.js';

export function renderSales(root, shop) {
  const activeShift = (shop.shifts || []).find((s) => s.status === 'open');
  const shiftOrders = activeShift ? shop.orders.filter((o) => o.shiftId === activeShift.id && o.status !== 'voided') : [];
  const shiftCashSales = shiftOrders.reduce(
    (s, o) => s + (o.payments || []).filter((p) => p.method === 'cash').reduce((ps, p) => ps + Number(p.amount || 0), 0) - Number(o.changeGiven || 0),
    0
  );
  const expectedCash = activeShift ? Number(activeShift.openingCash || 0) + shiftCashSales : 0;

  root.innerHTML = `
    <div class="card" style="margin-bottom:18px">
      <div class="toolbar" style="justify-content:space-between;margin-bottom:0">
        <div>
          <h3 style="margin:0">Cash Drawer &amp; Shift (Z-Report)</h3>
          ${
            activeShift
              ? `<small style="color:var(--text-secondary)">Opened ${formatDateTime(activeShift.openedAt)} by <strong>${esc(activeShift.openedBy)}</strong> · Opening: <span class="num">${formatMoney(activeShift.openingCash, shop.currency)}</span> · Expected Cash: <strong class="num" style="color:var(--brand-primary)">${formatMoney(expectedCash, shop.currency)}</strong></small>`
              : `<small style="color:var(--text-secondary)">No open shift right now. Open a shift to track daily cash drawer balance.</small>`
          }
        </div>
        ${
          activeShift
            ? `<button class="btn btn-danger" id="btn-close-shift">Close Shift (Z-Report)</button>`
            : `<button class="btn btn-primary" id="btn-open-shift">Open Shift</button>`
        }
      </div>
    </div>

    <div class="card" style="margin-bottom:18px">
      <h3 style="margin:0 0 12px">Sales &amp; Invoices (${shop.orders.length})</h3>
      ${
        shop.orders.length === 0
          ? `<p style="color:var(--text-muted)">No completed sales yet.</p>`
          : `<div class="table-wrap"><table class="data-table">
              <thead><tr><th>Invoice</th><th>Time</th><th>Staff</th><th>Payment</th><th>Status</th><th>Total</th><th>Actions</th></tr></thead>
              <tbody>
                ${shop.orders
                  .map(
                    (o) => `
                  <tr>
                    <td><strong>${esc(o.invoiceNo)}</strong></td>
                    <td>${formatDateTime(o.createdAt)}</td>
                    <td>${esc(o.staffName)}</td>
                    <td>${(o.payments || []).map((p) => `<span class="badge">${esc(p.method.toUpperCase())}</span>`).join(' ')}</td>
                    <td><span class="badge ${o.status === 'voided' ? 'badge-danger' : 'badge-success'}">${esc(o.status.toUpperCase())}</span></td>
                    <td class="num"><strong>${formatMoney(o.grandTotal, shop.currency)}</strong></td>
                    <td>
                      <div style="display:flex;gap:6px">
                        <button class="btn btn-sm" data-reprint="${o.id}">Print</button>
                        ${o.status !== 'voided' ? `<button class="btn btn-sm btn-danger" data-void="${o.id}">Void</button>` : ''}
                      </div>
                    </td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table></div>`
      }
    </div>

    ${
      shop.shifts?.filter((s) => s.status === 'closed').length
        ? `<div class="card">
            <h3 style="margin:0 0 10px">Closed Shift History (Z-Reports)</h3>
            <div class="table-wrap"><table class="data-table">
              <thead><tr><th>Closed At</th><th>Opened By</th><th>Expected</th><th>Actual</th><th>Diff</th></tr></thead>
              <tbody>
                ${shop.shifts
                  .filter((s) => s.status === 'closed')
                  .slice(0, 6)
                  .map(
                    (sh) => `
                  <tr>
                    <td>${formatDateTime(sh.closedAt)}</td>
                    <td>${esc(sh.openedBy)}</td>
                    <td class="num">${formatMoney(sh.expectedCash, shop.currency)}</td>
                    <td class="num">${formatMoney(sh.actualCash, shop.currency)}</td>
                    <td class="num"><span class="badge ${sh.diff === 0 ? 'badge-success' : sh.diff > 0 ? 'badge-info' : 'badge-danger'}">${sh.diff >= 0 ? '+' : ''}${formatMoney(sh.diff, shop.currency)}</span></td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table></div>
          </div>`
        : ''
    }
  `;

  root.querySelector('#btn-open-shift')?.addEventListener('click', () => {
    openModal(
      `
      <div class="modal-header"><h3>Open Cash Shift</h3><button class="btn btn-sm btn-ghost" id="m-close">✕</button></div>
      <div style="display:flex;flex-direction:column;gap:12px">
        <div class="field"><label>Opening Cash in Drawer (${shop.currency})</label><input class="input num" type="number" id="sh-open" value="50000" /></div>
        <button class="btn btn-primary" id="sh-confirm">Open Shift</button>
      </div>`,
      (dialog) => {
        dialog.querySelector('#m-close').onclick = closeModal;
        dialog.querySelector('#sh-confirm').onclick = () => {
          db.openShift(shop.id, { openingCash: Number(dialog.querySelector('#sh-open').value || 0), staffName: state.activeStaff.name });
          closeModal();
          toast('Shift opened');
          setState({});
        };
      }
    );
  });

  root.querySelector('#btn-close-shift')?.addEventListener('click', () => {
    openModal(
      `
      <div class="modal-header"><h3>Close Shift (Z-Report)</h3><button class="btn btn-sm btn-ghost" id="m-close">✕</button></div>
      <p style="margin:0 0 12px;color:var(--text-secondary)">Expected cash in drawer: <strong class="num">${formatMoney(expectedCash, shop.currency)}</strong></p>
      <div style="display:flex;flex-direction:column;gap:12px">
        <div class="field"><label>Actual Cash Counted (${shop.currency})</label><input class="input num" type="number" id="sh-act" value="${expectedCash}" /></div>
        <div class="field"><label>Closing Note</label><input class="input" id="sh-note" placeholder="Optional note..." /></div>
        <button class="btn btn-danger" id="sh-close-btn">Confirm Close Shift</button>
      </div>`,
      (dialog) => {
        dialog.querySelector('#m-close').onclick = closeModal;
        dialog.querySelector('#sh-close-btn').onclick = () => {
          db.closeShift(shop.id, activeShift.id, {
            expectedCash,
            actualCash: Number(dialog.querySelector('#sh-act').value || 0),
            note: dialog.querySelector('#sh-note').value.trim(),
          });
          closeModal();
          toast('Shift closed & Z-Report saved');
          setState({});
        };
      }
    );
  });

  root.querySelectorAll('[data-reprint]').forEach((b) =>
    b.addEventListener('click', () => {
      const order = shop.orders.find((o) => o.id === b.dataset.reprint);
      if (order) printReceipt(order, shop);
    })
  );

  root.querySelectorAll('[data-void]').forEach((b) =>
    b.addEventListener('click', () => {
      if (!confirm('Void this invoice and restore stock?')) return;
      db.voidOrder(shop.id, b.dataset.void);
      toast('Invoice voided & stock restored');
      setState({});
    })
  );
}

export function renderSettings(root, shop) {
  root.innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:18px;align-items:start">
      <div class="card" style="display:flex;flex-direction:column;gap:14px">
        <h3 style="margin:0">Shop Branding &amp; Receipt</h3>
        <div class="field"><label>Shop Name</label><input class="input" id="st-name" value="${esc(shop.name)}" /></div>
        <div class="field"><label>Phone</label><input class="input" id="st-phone" value="${esc(shop.phone || '')}" /></div>
        <div class="field"><label>Address</label><input class="input" id="st-addr" value="${esc(shop.address || '')}" /></div>
        <div class="field"><label>Receipt Footer</label><input class="input" id="st-footer" value="${esc(shop.receiptFooter || '')}" /></div>
        <div style="display:flex;gap:10px">
          <button class="btn btn-primary" id="st-save">Save Changes</button>
          <button class="btn btn-danger" id="st-reset">Reset Demo Data</button>
        </div>
      </div>

      <div class="card" style="display:flex;flex-direction:column;gap:12px">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <h3 style="margin:0">Staff &amp; PINs</h3>
          <button class="btn btn-sm btn-primary" id="btn-add-staff">+ Add Staff</button>
        </div>
        ${(shop.staff || [])
          .map(
            (st) => `
          <div class="cart-item">
            <div><strong>${esc(st.name)}</strong> · <span class="badge badge-brand">${esc(st.role.toUpperCase())}</span><br><small style="color:var(--text-secondary)">PIN: ${esc(st.pin)}</small></div>
            ${st.role !== 'owner' ? `<button class="btn btn-sm btn-danger" data-del-st="${st.id}">✕</button>` : ''}
          </div>`
          )
          .join('')}
      </div>
    </div>
  `;

  root.querySelector('#st-save').onclick = () => {
    db.update((data) => {
      const s = data.tenants.find((x) => x.id === shop.id);
      s.name = root.querySelector('#st-name').value.trim() || s.name;
      s.phone = root.querySelector('#st-phone').value.trim();
      s.address = root.querySelector('#st-addr').value.trim();
      s.receiptFooter = root.querySelector('#st-footer').value.trim();
    });
    toast('Settings saved');
    setState({});
  };

  root.querySelector('#st-reset').onclick = () => {
    db.resetAll();
    toast('Demo database reset');
    setState({ session: null, cart: [], discount: 0 });
  };

  root.querySelector('#btn-add-staff').onclick = () => {
    openModal(
      `
      <div class="modal-header"><h3>Add Staff Member</h3><button class="btn btn-sm btn-ghost" id="m-close">✕</button></div>
      <form id="st-form" style="display:flex;flex-direction:column;gap:12px">
        <div class="field"><label>Name</label><input class="input" id="ns-name" required /></div>
        <div class="field"><label>Role</label><select class="select" id="ns-role"><option value="cashier">Cashier</option><option value="manager">Manager</option><option value="kitchen">Kitchen</option><option value="staff">Staff</option></select></div>
        <div class="field"><label>4-Digit PIN</label><input class="input num" id="ns-pin" maxlength="4" pattern="\d{4}" placeholder="4444" required /></div>
        <button type="submit" class="btn btn-primary">Add Staff</button>
      </form>`,
      (dialog) => {
        dialog.querySelector('#m-close').onclick = closeModal;
        dialog.querySelector('#st-form').onsubmit = (e) => {
          e.preventDefault();
          db.update((data) => {
            const s = data.tenants.find((x) => x.id === shop.id);
            s.staff.push({ id: `st-${Date.now()}`, name: dialog.querySelector('#ns-name').value.trim(), role: dialog.querySelector('#ns-role').value, pin: dialog.querySelector('#ns-pin').value.trim() });
          });
          closeModal();
          toast('Staff added');
          setState({});
        };
      }
    );
  };

  root.querySelectorAll('[data-del-st]').forEach((b) =>
    b.addEventListener('click', () => {
      db.update((data) => {
        const s = data.tenants.find((x) => x.id === shop.id);
        s.staff = s.staff.filter((x) => x.id !== b.dataset.delSt);
      });
      toast('Staff removed');
      setState({});
    })
  );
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
