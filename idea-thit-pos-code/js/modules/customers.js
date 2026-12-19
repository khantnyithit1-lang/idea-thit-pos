// Customers, Loyalty Points & Credit Module
import { db } from '../core/db.js';
import { formatMoney, esc } from '../utils/format.js';

export function renderCustomers(root) {
  const data = db.getAll();
  root.innerHTML = `
    <div class="card">
      <h3 style="margin-top:0">Customers</h3>
      <table class="data-table">
        <thead><tr><th>Name</th><th>Phone</th><th>Points</th><th>Credit Balance</th></tr></thead>
        <tbody>
          ${data.customers
            .map(
              (c) => `
            <tr>
              <td><strong>${esc(c.name)}</strong></td>
              <td>${esc(c.phone)}</td>
              <td><span class="badge badge-brand">${c.points} pts</span></td>
              <td>${formatMoney(c.credit, data.shop.currency)}</td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>
    </div>
  `;
}
