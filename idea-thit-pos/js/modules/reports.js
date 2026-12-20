// Phase 2 — P&L Analytics, Payment Breakdown, Top Items, Commission & CSV Export
import { formatMoney, esc } from '../utils/format.js';
import { toast } from '../core/state.js';

let range = 'all'; // 'today' | '7d' | '30d' | 'all'

export function renderReports(root, shop) {
  const now = Date.now();
  const validOrders = (shop.orders || []).filter((o) => {
    if (o.status === 'voided') return false;
    if (range === 'all') return true;
    const age = now - new Date(o.createdAt).getTime();
    if (range === 'today') return new Date(o.createdAt).toDateString() === new Date().toDateString();
    if (range === '7d') return age <= 7 * 86400000;
    if (range === '30d') return age <= 30 * 86400000;
    return true;
  });

  const revenue = validOrders.reduce((s, o) => s + Number(o.grandTotal || 0), 0);
  const cogs = validOrders.reduce(
    (s, o) => s + (o.items || []).reduce((is, i) => is + Number(i.cost || 0) * Number(i.qty || 1), 0),
    0
  );
  const netProfit = revenue - cogs;
  const marginPct = revenue > 0 ? Math.round((netProfit / revenue) * 100) : 0;

  // Payment breakdown
  const payMap = {};
  validOrders.forEach((o) =>
    (o.payments || []).forEach((p) => {
      payMap[p.method] = (payMap[p.method] || 0) + Number(p.amount || 0);
    })
  );
  const payEntries = Object.entries(payMap).sort((a, b) => b[1] - a[1]);
  const maxPay = Math.max(1, ...payEntries.map(([, v]) => v));

  // Top items & Staff commissions
  const itemMap = {};
  const commMap = {};
  validOrders.forEach((o) =>
    (o.items || []).forEach((i) => {
      const k = i.name;
      if (!itemMap[k]) itemMap[k] = { name: k, qty: 0, rev: 0, profit: 0 };
      const lineRev = Number(i.price || 0) * Number(i.qty || 1);
      const lineCost = Number(i.cost || 0) * Number(i.qty || 1);
      itemMap[k].qty += Number(i.qty || 1);
      itemMap[k].rev += lineRev;
      itemMap[k].profit += lineRev - lineCost;

      if (i.meta?.staffName && i.commissionPct) {
        const sn = i.meta.staffName;
        commMap[sn] = (commMap[sn] || 0) + (lineRev * Number(i.commissionPct)) / 100;
      }
    })
  );
  const topItems = Object.values(itemMap).sort((a, b) => b.rev - a.rev).slice(0, 8);
  const commEntries = Object.entries(commMap);

  root.innerHTML = `
    <div class="toolbar" style="justify-content:space-between">
      <div class="pill-tabs">
        ${[
          ['today', 'Today'],
          ['7d', 'Last 7 Days'],
          ['30d', 'Last 30 Days'],
          ['all', 'All Time'],
        ]
          .map(([k, lbl]) => `<button class="pill-tab ${range === k ? 'active' : ''}" data-range="${k}">${lbl}</button>`)
          .join('')}
      </div>
      <button class="btn btn-primary" id="btn-export-csv">Export Sales CSV</button>
    </div>

    <div class="kpi-grid">
      <div class="kpi-card"><span class="kpi-label">Gross Revenue</span><span class="kpi-value num" style="color:var(--brand-primary)">${formatMoney(revenue, shop.currency)}</span></div>
      <div class="kpi-card"><span class="kpi-label">COGS (အရင်း)</span><span class="kpi-value num">${formatMoney(cogs, shop.currency)}</span></div>
      <div class="kpi-card"><span class="kpi-label">Net Profit (${marginPct}%)</span><span class="kpi-value num" style="color:var(--success)">${formatMoney(netProfit, shop.currency)}</span></div>
      <div class="kpi-card"><span class="kpi-label">Orders · Avg Ticket</span><span class="kpi-value num">${validOrders.length} · ${formatMoney(validOrders.length ? revenue / validOrders.length : 0, shop.currency)}</span></div>
    </div>

    <div style="display:grid;grid-template-columns:1fr 1.2fr;gap:18px;margin-bottom:18px">
      <div class="card">
        <h3 style="margin:0 0 14px">Payment Breakdown</h3>
        ${
          payEntries.length === 0
            ? `<p style="color:var(--text-muted)">No completed payments in this period.</p>`
            : payEntries
                .map(
                  ([method, amt]) => `
                <div style="margin-bottom:12px">
                  <div style="display:flex;justify-content:space-between;font-size:0.84rem;margin-bottom:4px">
                    <strong>${esc(method.toUpperCase())}</strong>
                    <span class="num">${formatMoney(amt, shop.currency)}</span>
                  </div>
                  <div style="height:8px;border-radius:999px;background:var(--bg-elevated);overflow:hidden">
                    <div style="height:100%;width:${Math.round((amt / maxPay) * 100)}%;background:var(--brand-primary);border-radius:999px"></div>
                  </div>
                </div>`
                )
                .join('')
        }
      </div>

      <div class="card">
        <h3 style="margin:0 0 12px">Top Selling Items</h3>
        ${
          topItems.length === 0
            ? `<p style="color:var(--text-muted)">No item sales recorded yet.</p>`
            : `<div class="table-wrap"><table class="data-table">
                <thead><tr><th>Item</th><th>Qty</th><th>Revenue</th><th>Profit</th></tr></thead>
                <tbody>
                  ${topItems
                    .map(
                      (i) => `
                    <tr>
                      <td><strong>${esc(i.name)}</strong></td>
                      <td class="num">${i.qty}</td>
                      <td class="num">${formatMoney(i.rev, shop.currency)}</td>
                      <td class="num" style="color:var(--success)">${formatMoney(i.profit, shop.currency)}</td>
                    </tr>`
                    )
                    .join('')}
                </tbody>
              </table></div>`
        }
      </div>
    </div>

    ${
      shop.modules?.appointments_commission && commEntries.length
        ? `<div class="card">
            <h3 style="margin:0 0 10px">Staff Commission Earned</h3>
            ${commEntries
              .map(([sn, amt]) => `<div class="cart-item"><strong>${esc(sn)}</strong><strong class="num" style="color:var(--success)">${formatMoney(amt, shop.currency)}</strong></div>`)
              .join('')}
          </div>`
        : ''
    }
  `;

  root.querySelectorAll('[data-range]').forEach((b) =>
    b.addEventListener('click', () => {
      range = b.dataset.range;
      renderReports(root, shop);
    })
  );

  root.querySelector('#btn-export-csv').onclick = () => {
    const header = ['Invoice', 'Date', 'Staff', 'Status', 'Subtotal', 'Discount', 'GrandTotal'];
    const rows = validOrders.map((o) => [o.invoiceNo, o.createdAt, o.staffName, o.status, o.subtotal, o.discount, o.grandTotal]);
    const csv = '\uFEFF' + [header, ...rows].map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${shop.name.replace(/\s+/g, '_')}_sales_report.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast('CSV exported');
  };
}
