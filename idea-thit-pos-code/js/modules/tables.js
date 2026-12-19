// Cafe / F&B Tables Floor Plan & KOT Kitchen Board
import { db } from '../core/db.js';
import { state, setState, toast } from '../core/state.js';
import { t } from '../core/i18n.js';
import { esc, formatDateTime } from '../utils/format.js';

export function renderTables(root) {
  const data = db.getAll();
  const lang = state.lang;

  root.innerHTML = `
    <section style="margin-bottom:24px">
      <h3 style="margin-top:0">Floor Plan</h3>
      <div class="tables-grid">
        ${data.tables
          .map(
            (tb) => `
          <div class="card" style="display:flex;flex-direction:column;gap:8px">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <strong>${esc(tb.code)}</strong>
              <span class="badge ${tb.status === 'available' ? 'badge-success' : 'badge-warn'}">${esc(t(tb.status, lang))}</span>
            </div>
            <small style="color:var(--text-secondary)">${esc(tb.zone)} · ${tb.seats} seats</small>
            <div style="display:flex;gap:6px;margin-top:4px">
              <button class="btn btn-primary" data-open-table="${tb.id}" style="flex:1">Order</button>
              <button class="btn" data-toggle-table="${tb.id}">Toggle</button>
            </div>
          </div>`
          )
          .join('')}
      </div>
    </section>

    <section class="card">
      <h3 style="margin-top:0">Kitchen Order Tickets (KOT)</h3>
      ${
        data.kotQueue.length === 0
          ? `<p style="color:var(--text-muted)">No active kitchen tickets.</p>`
          : data.kotQueue
              .map(
                (k) => `
              <div class="cart-row">
                <div>
                  <strong>${esc(k.invoiceNo)}</strong> · <span class="badge badge-brand">${esc(k.orderType)}</span>
                  <div style="font-size:0.85rem;color:var(--text-secondary)">
                    ${k.items.map((i) => `${esc(i.name)} x${i.qty}`).join(', ')}
                  </div>
                  <small style="color:var(--text-muted)">${formatDateTime(k.createdAt)}</small>
                </div>
                <button class="btn" data-kot-next="${k.id}">${esc(k.status.toUpperCase())}</button>
              </div>`
              )
              .join('')
      }
    </section>
  `;

  root.querySelectorAll('[data-open-table]').forEach((b) =>
    b.addEventListener('click', () => setState({ businessMode: 'fnb', selectedTableId: b.dataset.openTable, route: 'pos' }))
  );
  root.querySelectorAll('[data-toggle-table]').forEach((b) =>
    b.addEventListener('click', () => {
      db.update((d) => {
        const tb = d.tables.find((x) => x.id === b.dataset.toggleTable);
        if (tb) tb.status = tb.status === 'available' ? 'occupied' : 'available';
      });
      setState({});
    })
  );
  root.querySelectorAll('[data-kot-next]').forEach((b) =>
    b.addEventListener('click', () => {
      const flow = ['pending', 'preparing', 'ready', 'served'];
      db.update((d) => {
        const k = d.kotQueue.find((x) => x.id === b.dataset.kotNext);
        if (k) k.status = flow[(flow.indexOf(k.status) + 1) % flow.length];
      });
      toast('KOT status updated');
      setState({});
    })
  );
}
