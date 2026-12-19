// Inventory & Product Management Module
import { db } from '../core/db.js';
import { setState, toast } from '../core/state.js';
import { formatMoney, esc } from '../utils/format.js';

export function renderInventory(root) {
  const data = db.getAll();
  root.innerHTML = `
    <div class="card">
      <div class="toolbar" style="justify-content:space-between">
        <h3 style="margin:0">Products (${data.products.length})</h3>
        <button class="btn btn-primary" id="btn-quick-restock">+5 Restock Low Items</button>
      </div>
      <div style="overflow-x:auto">
        <table class="data-table">
          <thead>
            <tr>
              <th>SKU</th>
              <th>Item</th>
              <th>Type</th>
              <th>Cost</th>
              <th>Price</th>
              <th>Stock</th>
            </tr>
          </thead>
          <tbody>
            ${data.products
              .map(
                (p) => `
              <tr>
                <td>${esc(p.sku)}</td>
                <td><strong>${esc(p.nameEn)}</strong><br><small style="color:var(--text-secondary)">${esc(p.nameMy || '')}</small></td>
                <td><span class="badge">${esc(p.itemType.toUpperCase())}</span></td>
                <td>${formatMoney(p.cost, data.shop.currency)}</td>
                <td>${formatMoney(p.price, data.shop.currency)}</td>
                <td>
                  ${
                    p.trackStock
                      ? `<span class="badge ${p.stock <= p.lowStock ? 'badge-danger' : 'badge-success'}">${p.stock}</span>`
                      : `<span class="badge">Made to Order</span>`
                  }
                </td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  root.querySelector('#btn-quick-restock')?.addEventListener('click', () => {
    db.update((d) => {
      d.products.forEach((p) => {
        if (p.trackStock && p.stock <= p.lowStock) p.stock += 5;
      });
    });
    toast('Restocked low-stock items (+5)');
    setState({});
  });
}
