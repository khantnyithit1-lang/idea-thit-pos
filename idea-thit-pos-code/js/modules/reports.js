// Revenue, Profit & Payment Breakdown Module
import { db } from '../core/db.js';
import { formatMoney } from '../utils/format.js';

export function renderReports(root) {
  const data = db.getAll();
  const totalRevenue = data.sales.reduce((s, x) => s + Number(x.total || 0), 0);
  const totalOrders = data.sales.length;
  const avgOrder = totalOrders ? totalRevenue / totalOrders : 0;

  root.innerHTML = `
    <div class="kpi-grid">
      <div class="card"><small style="color:var(--text-secondary)">Total Revenue</small><h2 style="margin:6px 0 0;color:var(--brand-primary)">${formatMoney(totalRevenue, data.shop.currency)}</h2></div>
      <div class="card"><small style="color:var(--text-secondary)">Completed Orders</small><h2 style="margin:6px 0 0">${totalOrders}</h2></div>
      <div class="card"><small style="color:var(--text-secondary)">Average Ticket</small><h2 style="margin:6px 0 0">${formatMoney(avgOrder, data.shop.currency)}</h2></div>
    </div>
  `;
}
