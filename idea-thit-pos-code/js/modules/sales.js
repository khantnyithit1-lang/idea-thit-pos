// Sales History & Receipt Reprint Module
import { db } from '../core/db.js';
import { formatMoney, formatDateTime, esc } from '../utils/format.js';
import { printReceipt } from '../utils/printer.js';

export function renderSales(root) {
  const data = db.getAll();
  root.innerHTML = `
    <div class="card">
      <h3 style="margin-top:0">Recent Invoices (${data.sales.length})</h3>
      ${
        data.sales.length === 0
          ? `<p style="color:var(--text-muted)">No sales recorded yet. Complete an order in POS Terminal.</p>`
          : `
        <div style="overflow-x:auto">
          <table class="data-table">
            <thead>
              <tr><th>Invoice</th><th>Date</th><th>Type</th><th>Payment</th><th>Total</th><th></th></tr>
            </thead>
            <tbody>
              ${data.sales
                .map(
                  (s) => `
                <tr>
                  <td><strong>${esc(s.invoiceNo)}</strong></td>
                  <td>${formatDateTime(s.createdAt)}</td>
                  <td><span class="badge">${esc(s.orderType)}</span></td>
                  <td>${esc(s.paymentMethod.toUpperCase())}</td>
                  <td>${formatMoney(s.total, data.shop.currency)}</td>
                  <td><button class="pill-btn" data-reprint="${s.id}">Print</button></td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>`
      }
    </div>
  `;

  root.querySelectorAll('[data-reprint]').forEach((b) =>
    b.addEventListener('click', () => {
      const sale = data.sales.find((s) => s.id === b.dataset.reprint);
      if (sale) printReceipt(sale, data.shop);
    })
  );
}
