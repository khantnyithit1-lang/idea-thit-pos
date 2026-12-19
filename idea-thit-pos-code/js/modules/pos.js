// POS Terminal Module (Retail Barcode + Cafe/F&B Tables & Modifiers)
import { db } from '../core/db.js';
import { CONFIG } from '../core/config.js';
import { state, setState, toast } from '../core/state.js';
import { t } from '../core/i18n.js';
import { formatMoney, esc } from '../utils/format.js';
import { printReceipt } from '../utils/printer.js';

export function renderPOS(root) {
  const data = db.getAll();
  const mode = state.businessMode;
  const lang = state.lang;

  const categories = data.categories.filter((c) => c.scope === mode);
  const products = data.products.filter((p) => {
    if (p.itemType !== mode) return false;
    if (state.activeCategory !== 'all' && p.categoryId !== state.activeCategory) return false;
    if (state.searchQuery) {
      const q = state.searchQuery.toLowerCase();
      return (
        p.nameEn.toLowerCase().includes(q) ||
        (p.nameMy || '').toLowerCase().includes(q) ||
        (p.barcode || '').includes(q) ||
        (p.sku || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  const subtotal = state.cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const grandTotal = Math.max(0, subtotal - Number(state.discount || 0));

  root.innerHTML = `
    <div class="pos-grid">
      <section>
        <div class="toolbar">
          <input class="input" id="pos-search" style="max-width:320px" placeholder="${esc(t('search_placeholder', lang))}" value="${esc(state.searchQuery)}" />
          <button class="pill-btn ${state.activeCategory === 'all' ? 'btn-primary' : ''}" data-cat="all">${esc(t('all_categories', lang))}</button>
          ${categories
            .map(
              (c) => `
              <button class="pill-btn ${state.activeCategory === c.id ? 'btn-primary' : ''}" data-cat="${c.id}">
                ${esc(lang === 'my' ? c.nameMy || c.nameEn : c.nameEn)}
              </button>`
            )
            .join('')}
        </div>

        <div class="catalog-grid">
          ${products
            .map(
              (p) => `
              <article class="product-card" data-add="${p.id}">
                <div style="display:flex;justify-content:space-between;align-items:center">
                  <span class="badge">${esc(p.sku)}</span>
                  ${p.trackStock ? `<span class="badge ${p.stock <= p.lowStock ? 'badge-danger' : 'badge-success'}">${p.stock}</span>` : `<span class="badge badge-brand">F&amp;B</span>`}
                </div>
                <strong>${esc(lang === 'my' ? p.nameMy || p.nameEn : p.nameEn)}</strong>
                <div class="product-price">${formatMoney(p.price, data.shop.currency)}</div>
              </article>`
            )
            .join('')}
        </div>
      </section>

      <aside class="card cart-panel">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <h3 style="margin:0">${esc(t('cart_title', lang))}</h3>
          <button class="pill-btn" id="btn-clear-cart">${esc(t('clear_cart', lang))}</button>
        </div>

        ${
          mode === 'fnb'
            ? `
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <select class="select" id="fnb-order-type">
              <option value="dine_in" ${state.orderType === 'dine_in' ? 'selected' : ''}>Dine-In</option>
              <option value="takeaway" ${state.orderType === 'takeaway' ? 'selected' : ''}>Takeaway</option>
              <option value="delivery" ${state.orderType === 'delivery' ? 'selected' : ''}>Delivery</option>
            </select>
            <select class="select" id="fnb-table">
              <option value="">No Table</option>
              ${data.tables.map((tb) => `<option value="${tb.id}" ${state.selectedTableId === tb.id ? 'selected' : ''}>${esc(tb.code)} (${esc(tb.zone)})</option>`).join('')}
            </select>
          </div>`
            : ''
        }

        <div id="cart-items">
          ${
            state.cart.length === 0
              ? `<p style="color:var(--text-muted)">${esc(t('cart_empty', lang))}</p>`
              : state.cart
                  .map(
                    (i) => `
                  <div class="cart-row">
                    <div>
                      <div style="font-weight:600">${esc(i.name)}</div>
                      <small style="color:var(--text-secondary)">${formatMoney(i.price, data.shop.currency)}</small>
                    </div>
                    <div class="qty-controls">
                      <button class="pill-btn" data-qty-dec="${i.id}">-</button>
                      <span>${i.qty}</span>
                      <button class="pill-btn" data-qty-inc="${i.id}">+</button>
                    </div>
                  </div>`
                  )
                  .join('')
          }
        </div>

        <div>
          <label style="font-size:0.82rem;color:var(--text-secondary)">${esc(t('discount', lang))} (${data.shop.currency})</label>
          <input class="input" type="number" min="0" id="cart-discount" value="${state.discount}" />
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:6px">
          ${CONFIG.paymentMethods
            .map(
              (m) => `
              <button class="pill-btn ${state.paymentMethod === m.id ? 'btn-primary' : ''}" data-pay="${m.id}">
                ${esc(lang === 'my' ? m.labelMy : m.labelEn)}
              </button>`
            )
            .join('')}
        </div>

        <div style="border-top:1px solid var(--border-subtle);padding-top:10px;display:flex;flex-direction:column;gap:4px">
          <div style="display:flex;justify-content:space-between"><span>${esc(t('subtotal', lang))}</span><span>${formatMoney(subtotal, data.shop.currency)}</span></div>
          <div style="display:flex;justify-content:space-between;font-size:1.1rem;font-weight:800"><span>${esc(t('total', lang))}</span><span style="color:var(--brand-primary)">${formatMoney(grandTotal, data.shop.currency)}</span></div>
        </div>

        <button class="btn btn-primary" id="btn-checkout" ${state.cart.length === 0 ? 'disabled' : ''}>
          ${esc(t('checkout', lang))}
        </button>
      </aside>
    </div>
  `;

  // Bind events
  root.querySelector('#pos-search')?.addEventListener('input', (e) => setState({ searchQuery: e.target.value }));
  root.querySelectorAll('[data-cat]').forEach((btn) =>
    btn.addEventListener('click', () => setState({ activeCategory: btn.dataset.cat }))
  );
  root.querySelectorAll('[data-add]').forEach((card) =>
    card.addEventListener('click', () => {
      const p = data.products.find((x) => x.id === card.dataset.add);
      if (!p) return;
      const existing = state.cart.find((c) => c.id === p.id);
      const nextCart = existing
        ? state.cart.map((c) => (c.id === p.id ? { ...c, qty: c.qty + 1 } : c))
        : [...state.cart, { id: p.id, name: lang === 'my' ? p.nameMy || p.nameEn : p.nameEn, price: p.price, qty: 1, sendToKitchen: p.sendToKitchen }];
      setState({ cart: nextCart });
    })
  );
  root.querySelectorAll('[data-qty-inc]').forEach((b) =>
    b.addEventListener('click', () => setState({ cart: state.cart.map((c) => (c.id === b.dataset.qtyInc ? { ...c, qty: c.qty + 1 } : c)) }))
  );
  root.querySelectorAll('[data-qty-dec]').forEach((b) =>
    b.addEventListener('click', () =>
      setState({ cart: state.cart.map((c) => (c.id === b.dataset.qtyDec ? { ...c, qty: c.qty - 1 } : c)).filter((c) => c.qty > 0) })
    )
  );
  root.querySelector('#cart-discount')?.addEventListener('change', (e) => setState({ discount: Math.max(0, Number(e.target.value) || 0) }));
  root.querySelectorAll('[data-pay]').forEach((b) => b.addEventListener('click', () => setState({ paymentMethod: b.dataset.pay })));
  root.querySelector('#fnb-order-type')?.addEventListener('change', (e) => setState({ orderType: e.target.value }));
  root.querySelector('#fnb-table')?.addEventListener('change', (e) => setState({ selectedTableId: e.target.value || null }));
  root.querySelector('#btn-clear-cart')?.addEventListener('click', () => setState({ cart: [], discount: 0 }));

  root.querySelector('#btn-checkout')?.addEventListener('click', () => {
    if (!state.cart.length) return;
    const sale = db.recordSale({
      items: state.cart,
      subtotal,
      discount: Number(state.discount || 0),
      total: grandTotal,
      paymentMethod: state.paymentMethod,
      orderType: mode === 'retail' ? 'retail' : state.orderType,
      tableId: state.selectedTableId,
      staffName: state.currentStaff.name,
    });
    setState({ cart: [], discount: 0 });
    toast(`Saved ${sale.invoiceNo}`);
    printReceipt(sale, data.shop);
  });
}
