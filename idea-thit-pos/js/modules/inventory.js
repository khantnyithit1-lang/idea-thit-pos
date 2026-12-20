// Phase 2 — Full Inventory CRUD, Price Management, Categories & Stock Adjustment
import { db } from '../core/db.js';
import { state, setState, openModal, closeModal, toast } from '../core/state.js';
import { t } from '../core/i18n.js';
import { formatMoney, esc } from '../utils/format.js';

let filterCat = 'all';
let filterLowOnly = false;
let searchInv = '';

export function renderInventory(root, shop) {
  const mods = shop.modules || {};
  const q = searchInv.trim().toLowerCase();
  const filtered = shop.items.filter((i) => {
    if (filterCat !== 'all' && i.categoryId !== filterCat) return false;
    if (filterLowOnly && (!i.trackStock || i.stock > (i.lowStock || 5))) return false;
    if (!q) return true;
    return (
      i.nameEn.toLowerCase().includes(q) ||
      (i.nameMy || '').toLowerCase().includes(q) ||
      (i.sku || '').toLowerCase().includes(q) ||
      (i.barcode || '').includes(q)
    );
  });

  const lowCount = shop.items.filter((i) => i.trackStock && i.stock <= (i.lowStock || 5)).length;
  const stockValue = shop.items.reduce((s, i) => s + (i.trackStock ? Number(i.cost || 0) * Number(i.stock || 0) : 0), 0);

  root.innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-card"><span class="kpi-label">Total Catalog Items</span><span class="kpi-value num">${shop.items.length}</span></div>
      <div class="kpi-card"><span class="kpi-label">Low Stock Alerts</span><span class="kpi-value num" style="color:${lowCount ? 'var(--danger)' : 'var(--success)'}">${lowCount}</span></div>
      <div class="kpi-card"><span class="kpi-label">Inventory Cost Value</span><span class="kpi-value num" style="color:var(--brand-primary)">${formatMoney(stockValue, shop.currency)}</span></div>
    </div>

    <div class="card">
      <div class="toolbar" style="justify-content:space-between">
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
          <input class="input" id="inv-search" style="width:240px" placeholder="Search SKU, barcode, name..." value="${esc(searchInv)}" />
          <select class="select" id="inv-cat" style="width:165px">
            <option value="all">All Categories</option>
            ${shop.categories.map((c) => `<option value="${c.id}" ${filterCat === c.id ? 'selected' : ''}>${esc(c.nameEn)}</option>`).join('')}
          </select>
          <button class="btn btn-sm ${filterLowOnly ? 'btn-danger' : ''}" id="inv-low-toggle">Low Stock (${lowCount})</button>
        </div>
        <div style="display:flex;gap:8px">
          <button class="btn btn-sm" id="btn-add-cat">${esc(t('add_category', state.lang))}</button>
          <button class="btn btn-primary" id="btn-add-item">${esc(t('add_product', state.lang))}</button>
        </div>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>SKU / Barcode</th>
              <th>Item Name</th>
              <th>Cost</th>
              <th>Sell Price</th>
              ${mods.wholesale_credit ? '<th>Wholesale</th>' : ''}
              <th>Margin</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${filtered
              .map((i) => {
                const margin = i.price > 0 ? Math.round(((i.price - (i.cost || 0)) / i.price) * 100) : 0;
                return `
                  <tr>
                    <td>
                      <strong>${esc(i.sku || '-')}</strong>
                      ${i.barcode ? `<br><small style="color:var(--text-muted)">${esc(i.barcode)}</small>` : ''}
                    </td>
                    <td>
                      <strong>${esc(i.nameEn)}</strong>
                      ${i.nameMy ? `<br><small style="color:var(--text-secondary)">${esc(i.nameMy)}</small>` : ''}
                    </td>
                    <td class="num">${formatMoney(i.cost, shop.currency)}</td>
                    <td class="num"><strong style="color:var(--brand-primary)">${formatMoney(i.price, shop.currency)}</strong></td>
                    ${mods.wholesale_credit ? `<td class="num">${formatMoney(i.wholesalePrice || i.price, shop.currency)}</td>` : ''}
                    <td><span class="badge ${margin >= 25 ? 'badge-success' : 'badge-warn'} num">${margin}%</span></td>
                    <td>
                      ${
                        i.trackStock
                          ? `<span class="badge ${i.stock <= (i.lowStock || 5) ? 'badge-danger' : 'badge-success'} num">${i.stock}</span>`
                          : `<span class="badge badge-info">Service</span>`
                      }
                    </td>
                    <td>
                      <div style="display:flex;gap:6px">
                        <button class="btn btn-sm" data-edit="${i.id}">Edit</button>
                        ${i.trackStock ? `<button class="btn btn-sm" data-stock="${i.id}">±Stock</button>` : ''}
                        <button class="btn btn-sm btn-danger" data-del="${i.id}">✕</button>
                      </div>
                    </td>
                  </tr>`;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  root.querySelector('#inv-search').oninput = (e) => { searchInv = e.target.value; renderInventory(root, shop); };
  root.querySelector('#inv-cat').onchange = (e) => { filterCat = e.target.value; renderInventory(root, shop); };
  root.querySelector('#inv-low-toggle').onclick = () => { filterLowOnly = !filterLowOnly; renderInventory(root, shop); };
  root.querySelector('#btn-add-item').onclick = () => openItemModal(shop, null);
  root.querySelector('#btn-add-cat').onclick = () => openCategoryModal(shop);

  root.querySelectorAll('[data-edit]').forEach((b) =>
    b.addEventListener('click', () => {
      const item = shop.items.find((x) => x.id === b.dataset.edit);
      if (item) openItemModal(shop, item);
    })
  );
  root.querySelectorAll('[data-stock]').forEach((b) =>
    b.addEventListener('click', () => {
      const item = shop.items.find((x) => x.id === b.dataset.stock);
      if (item) openStockModal(shop, item);
    })
  );
  root.querySelectorAll('[data-del]').forEach((b) =>
    b.addEventListener('click', () => {
      if (!confirm('Delete this item?')) return;
      db.deleteItem(shop.id, b.dataset.del);
      toast('Item deleted');
      setState({});
    })
  );
}

function openItemModal(shop, existing) {
  const mods = shop.modules || {};
  const it = existing || {
    categoryId: shop.categories[0]?.id || '',
    sku: '',
    barcode: '',
    nameEn: '',
    nameMy: '',
    cost: 0,
    price: 0,
    wholesalePrice: 0,
    trackStock: true,
    stock: 10,
    lowStock: 5,
    modifiers: [],
    warrantyMonths: 12,
    commissionPct: 10,
  };

  openModal(
    `
    <div class="modal-header">
      <h3>${existing ? 'Edit Item & Price' : 'Add New Product / Service'}</h3>
      <button class="btn btn-sm btn-ghost" id="m-close">✕</button>
    </div>
    <form id="item-form" style="display:flex;flex-direction:column;gap:12px">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <div class="field"><label>Name (English)</label><input class="input" id="f-name-en" value="${esc(it.nameEn)}" required /></div>
        <div class="field"><label>Name (မြန်မာ)</label><input class="input" id="f-name-my" value="${esc(it.nameMy || '')}" /></div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px">
        <div class="field">
          <label>Category</label>
          <select class="select" id="f-cat">
            ${shop.categories.map((c) => `<option value="${c.id}" ${it.categoryId === c.id ? 'selected' : ''}>${esc(c.nameEn)}</option>`).join('')}
          </select>
        </div>
        <div class="field"><label>SKU</label><input class="input" id="f-sku" value="${esc(it.sku || '')}" placeholder="RT-106" /></div>
        <div class="field"><label>Barcode</label><input class="input" id="f-barcode" value="${esc(it.barcode || '')}" placeholder="885..." /></div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr ${mods.wholesale_credit ? '1fr' : ''};gap:10px">
        <div class="field"><label>Cost Price (ဝယ်ဈေး)</label><input class="input num" type="number" min="0" id="f-cost" value="${it.cost || 0}" required /></div>
        <div class="field"><label>Sell Price (ရောင်းဈေး)</label><input class="input num" type="number" min="0" id="f-price" value="${it.price || 0}" required /></div>
        ${mods.wholesale_credit ? `<div class="field"><label>Wholesale Price</label><input class="input num" type="number" min="0" id="f-ws" value="${it.wholesalePrice || 0}" /></div>` : ''}
      </div>
      <label class="module-toggle"><input type="checkbox" id="f-track" ${it.trackStock ? 'checked' : ''} /> <span>Track Inventory Stock (uncheck for Made-to-Order / Services)</span></label>
      <div id="f-stock-row" style="display:${it.trackStock ? 'grid' : 'none'};grid-template-columns:1fr 1fr;gap:10px">
        <div class="field"><label>Current Stock</label><input class="input num" type="number" min="0" id="f-stock" value="${it.stock || 0}" /></div>
        <div class="field"><label>Low-Stock Alert Threshold</label><input class="input num" type="number" min="0" id="f-low" value="${it.lowStock || 5}" /></div>
      </div>
      ${mods.modifiers ? `<div class="field"><label>Cafe Modifiers (comma-separated)</label><input class="input" id="f-mods" value="${esc((it.modifiers || []).join(', '))}" placeholder="Less Ice, 50% Sugar, Extra Shot" /></div>` : ''}
      ${mods.imei_warranty ? `<div class="field"><label>Warranty (Months)</label><input class="input num" type="number" min="0" id="f-war" value="${it.warrantyMonths || 12}" /></div>` : ''}
      ${mods.appointments_commission ? `<div class="field"><label>Staff Commission (%)</label><input class="input num" type="number" min="0" max="100" id="f-comm" value="${it.commissionPct || 10}" /></div>` : ''}
      <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px">
        <button type="button" class="btn" id="m-cancel">Cancel</button>
        <button type="submit" class="btn btn-primary">${existing ? 'Save Changes' : 'Create Item'}</button>
      </div>
    </form>
    `,
    (dialog) => {
      dialog.querySelector('#m-close').onclick = closeModal;
      dialog.querySelector('#m-cancel').onclick = closeModal;
      dialog.querySelector('#f-track').onchange = (e) => {
        dialog.querySelector('#f-stock-row').style.display = e.target.checked ? 'grid' : 'none';
      };
      dialog.querySelector('#item-form').onsubmit = (e) => {
        e.preventDefault();
        const trackStock = dialog.querySelector('#f-track').checked;
        const payload = {
          id: existing?.id,
          categoryId: dialog.querySelector('#f-cat').value,
          sku: dialog.querySelector('#f-sku').value.trim(),
          barcode: dialog.querySelector('#f-barcode').value.trim(),
          nameEn: dialog.querySelector('#f-name-en').value.trim(),
          nameMy: dialog.querySelector('#f-name-my').value.trim(),
          cost: Number(dialog.querySelector('#f-cost').value || 0),
          price: Number(dialog.querySelector('#f-price').value || 0),
          wholesalePrice: mods.wholesale_credit ? Number(dialog.querySelector('#f-ws').value || 0) : undefined,
          trackStock,
          stock: trackStock ? Number(dialog.querySelector('#f-stock').value || 0) : 999,
          lowStock: Number(dialog.querySelector('#f-low')?.value || 5),
          modifiers: mods.modifiers ? dialog.querySelector('#f-mods').value.split(',').map((s) => s.trim()).filter(Boolean) : it.modifiers,
          warrantyMonths: mods.imei_warranty ? Number(dialog.querySelector('#f-war').value || 0) : it.warrantyMonths,
          commissionPct: mods.appointments_commission ? Number(dialog.querySelector('#f-comm').value || 0) : it.commissionPct,
        };
        db.saveItem(shop.id, payload);
        closeModal();
        toast(existing ? 'Item updated' : 'Item added');
        setState({});
      };
    }
  );
}

function openStockModal(shop, item) {
  openModal(
    `
    <div class="modal-header"><h3>Adjust Stock — ${esc(item.nameEn)}</h3><button class="btn btn-sm btn-ghost" id="m-close">✕</button></div>
    <p style="margin:0 0 12px;color:var(--text-secondary)">Current stock: <strong class="num">${item.stock}</strong></p>
    <div style="display:flex;flex-direction:column;gap:10px">
      <div class="field"><label>Quantity Change (+ for Restock, - for Waste/Out)</label><input class="input num" type="number" id="adj-qty" value="10" /></div>
      <div class="field"><label>Reason</label><input class="input" id="adj-reason" value="Restock / Purchase" /></div>
      <button class="btn btn-primary" id="adj-save">Apply Adjustment</button>
    </div>
    `,
    (dialog) => {
      dialog.querySelector('#m-close').onclick = closeModal;
      dialog.querySelector('#adj-save').onclick = () => {
        const delta = Number(dialog.querySelector('#adj-qty').value || 0);
        const reason = dialog.querySelector('#adj-reason').value.trim() || 'Adjustment';
        db.adjustStock(shop.id, item.id, delta, reason);
        closeModal();
        toast('Stock updated');
        setState({});
      };
    }
  );
}

function openCategoryModal(shop) {
  openModal(
    `
    <div class="modal-header"><h3>Add New Category</h3><button class="btn btn-sm btn-ghost" id="m-close">✕</button></div>
    <form id="cat-form" style="display:flex;flex-direction:column;gap:12px">
      <div class="field"><label>Category Name (EN)</label><input class="input" id="cat-en" required /></div>
      <div class="field"><label>Category Name (မြန်မာ)</label><input class="input" id="cat-my" /></div>
      <div class="field"><label>Accent Color</label><input class="input" type="color" id="cat-col" value="#ff5a1f" style="height:40px;padding:4px" /></div>
      <button type="submit" class="btn btn-primary">Create Category</button>
    </form>
    `,
    (dialog) => {
      dialog.querySelector('#m-close').onclick = closeModal;
      dialog.querySelector('#cat-form').onsubmit = (e) => {
        e.preventDefault();
        db.addCategory(shop.id, {
          nameEn: dialog.querySelector('#cat-en').value.trim(),
          nameMy: dialog.querySelector('#cat-my').value.trim(),
          color: dialog.querySelector('#cat-col').value,
        });
        closeModal();
        toast('Category created');
        setState({});
      };
    }
  );
}
