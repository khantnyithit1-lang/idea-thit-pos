// Universal POS Terminal — Adapts to Active Industry Modules + Pro Checkout Modal
import { db } from '../core/db.js';
import { PAYMENT_METHODS } from '../core/config.js';
import { state, setState, openModal, closeModal, toast } from '../core/state.js';
import { t } from '../core/i18n.js';
import { formatMoney, esc } from '../utils/format.js';
import { buildReceiptHTML, printReceipt } from '../utils/printer.js';

export function renderPOS(root, shop) {
  const lang = state.lang;
  const mods = shop.modules || {};
  const q = state.searchQuery.trim().toLowerCase();

  const items = shop.items.filter((item) => {
    if (state.activeCategory !== 'all' && item.categoryId !== state.activeCategory) return false;
    if (!q) return true;
    return (
      item.nameEn.toLowerCase().includes(q) ||
      (item.nameMy || '').toLowerCase().includes(q) ||
      (item.sku || '').toLowerCase().includes(q) ||
      (item.barcode || '').includes(q)
    );
  });

  const subtotal = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
  const grandTotal = Math.max(0, subtotal - Number(state.discount || 0));

  root.innerHTML = `
    <div class="pos-layout">
      <section>
        <div class="toolbar">
          <input class="input" id="pos-search" style="max-width:340px" placeholder="${esc(t('search_items', lang))}" value="${esc(state.searchQuery)}" />
          ${
            mods.wholesale_credit
              ? `
            <div class="pill-tabs">
              <button class="pill-tab ${state.priceTier === 'retail' ? 'active' : ''}" data-tier="retail">Retail Price</button>
              <button class="pill-tab ${state.priceTier === 'wholesale' ? 'active' : ''}" data-tier="wholesale">Wholesale Tier</button>
            </div>`
              : ''
          }
          ${
            shop.heldBills?.length
              ? `<button class="btn btn-sm" id="btn-held-bills">${esc(t('held_bills', lang))} <span class="badge badge-brand">${shop.heldBills.length}</span></button>`
              : ''
          }
        </div>

        <div class="pill-tabs" style="margin-bottom:14px">
          <button class="pill-tab ${state.activeCategory === 'all' ? 'active' : ''}" data-cat="all">${esc(t('all', lang))}</button>
          ${shop.categories
            .map(
              (c) => `
              <button class="pill-tab ${state.activeCategory === c.id ? 'active' : ''}" data-cat="${c.id}">
                ${esc(lang === 'my' ? c.nameMy || c.nameEn : c.nameEn)}
              </button>`
            )
            .join('')}
        </div>

        <div class="catalog-grid">
          ${items
            .map((item) => {
              const cat = shop.categories.find((c) => c.id === item.categoryId);
              const unitPrice = mods.wholesale_credit && state.priceTier === 'wholesale' && item.wholesalePrice ? item.wholesalePrice : item.price;
              const stockBadge = item.trackStock
                ? `<span class="badge ${item.stock <= (item.lowStock || 5) ? 'badge-danger' : 'badge-success'} num">${item.stock}</span>`
                : `<span class="badge badge-info">Service / Fresh</span>`;
              return `
                <article class="product-card" style="--card-accent:${cat?.color || 'var(--brand-primary)'}" data-item-id="${item.id}">
                  <div class="product-card-top">
                    <span class="badge">${esc(item.sku || 'ITEM')}</span>
                    ${stockBadge}
                  </div>
                  <div class="product-title">${esc(lang === 'my' ? item.nameMy || item.nameEn : item.nameEn)}</div>
                  <div class="product-sub">
                    ${item.warrantyMonths ? `Warranty ${item.warrantyMonths}m` : item.commissionPct ? `Comm. ${item.commissionPct}%` : esc(lang === 'my' ? item.nameEn : item.nameMy || '')}
                  </div>
                  <div class="product-price num">${formatMoney(unitPrice, shop.currency)}</div>
                </article>`;
            })
            .join('')}
        </div>
      </section>

      <aside class="cart-panel">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <h3 style="margin:0;font-size:1rem">${esc(t('cart_title', lang))}</h3>
          <div style="display:flex;gap:6px">
            <button class="btn btn-sm" id="btn-hold" ${state.cart.length === 0 ? 'disabled' : ''}>${esc(t('hold_bill', lang))}</button>
            <button class="btn btn-sm btn-ghost" id="btn-clear" ${state.cart.length === 0 ? 'disabled' : ''}>Clear</button>
          </div>
        </div>

        ${
          mods.tables_kot
            ? `
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <select class="select" id="pos-order-type">
              <option value="dine_in" ${state.orderType === 'dine_in' ? 'selected' : ''}>Dine-In</option>
              <option value="takeaway" ${state.orderType === 'takeaway' ? 'selected' : ''}>Takeaway</option>
              <option value="delivery" ${state.orderType === 'delivery' ? 'selected' : ''}>Delivery</option>
            </select>
            <select class="select" id="pos-table">
              ${['T1', 'T2', 'T3', 'T4', 'P1', 'Counter'].map((tb) => `<option value="${tb}" ${state.tableCode === tb ? 'selected' : ''}>Table ${tb}</option>`).join('')}
            </select>
          </div>`
            : ''
        }

        <div class="cart-list">
          ${
            state.cart.length === 0
              ? `<div style="padding:28px 12px;text-align:center;color:var(--text-muted);font-size:0.86rem">${esc(t('cart_empty', lang))}</div>`
              : state.cart
                  .map(
                    (ci, idx) => `
                  <div class="cart-item">
                    <div style="min-width:0">
                      <div style="font-weight:700;font-size:0.86rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(ci.name)}</div>
                      <div class="num" style="font-size:0.78rem;color:var(--text-secondary)">${formatMoney(ci.price, shop.currency)}</div>
                      ${ci.metaLabel ? `<div style="font-size:0.72rem;color:var(--brand-primary)">${esc(ci.metaLabel)}</div>` : ''}
                    </div>
                    <div class="qty-pill">
                      <button data-dec="${idx}">-</button>
                      <span class="num">${ci.qty}</span>
                      <button data-inc="${idx}">+</button>
                    </div>
                  </div>`
                  )
                  .join('')
          }
        </div>

        <div style="border-top:1px solid var(--border-subtle);padding-top:10px;display:flex;flex-direction:column;gap:6px">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
            <span style="font-size:0.82rem;color:var(--text-secondary)">${esc(t('discount', lang))}</span>
            <input class="input num" type="number" min="0" id="pos-discount" style="max-width:130px;padding:5px 8px;text-align:right" value="${state.discount}" />
          </div>
          <div style="display:flex;justify-content:space-between;font-size:0.86rem;color:var(--text-secondary)">
            <span>${esc(t('subtotal', lang))}</span><span class="num">${formatMoney(subtotal, shop.currency)}</span>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:1.15rem;font-weight:800">
            <span>${esc(t('total', lang))}</span><span class="num" style="color:var(--brand-primary)">${formatMoney(grandTotal, shop.currency)}</span>
          </div>
        </div>

        <button class="btn btn-primary btn-lg" id="btn-open-checkout" ${state.cart.length === 0 ? 'disabled' : ''}>
          ${esc(t('checkout', lang))} · <span class="num">${formatMoney(grandTotal, shop.currency)}</span>
        </button>
      </aside>
    </div>
  `;

  // Search & Barcode Enter-to-Add
  const searchEl = root.querySelector('#pos-search');
  searchEl?.addEventListener('input', (e) => setState({ searchQuery: e.target.value }));
  searchEl?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && searchEl.value.trim()) {
      const hit = shop.items.find((x) => x.barcode === searchEl.value.trim() || x.sku?.toLowerCase() === searchEl.value.trim().toLowerCase());
      if (hit) {
        handleAddItem(hit, shop);
        setState({ searchQuery: '' });
      }
    }
  });

  root.querySelectorAll('[data-cat]').forEach((b) => (b.onclick = () => setState({ activeCategory: b.dataset.cat })));
  root.querySelectorAll('[data-tier]').forEach((b) => (b.onclick = () => setState({ priceTier: b.dataset.tier })));
  root.querySelector('#pos-order-type')?.addEventListener('change', (e) => setState({ orderType: e.target.value }));
  root.querySelector('#pos-table')?.addEventListener('change', (e) => setState({ tableCode: e.target.value }));

  root.querySelectorAll('[data-item-id]').forEach((card) =>
    card.addEventListener('click', () => {
      const item = shop.items.find((x) => x.id === card.dataset.itemId);
      if (item) handleAddItem(item, shop);
    })
  );

  root.querySelectorAll('[data-inc]').forEach((b) =>
    b.addEventListener('click', () => {
      const idx = Number(b.dataset.inc);
      setState({ cart: state.cart.map((c, i) => (i === idx ? { ...c, qty: c.qty + 1 } : c)) });
    })
  );
  root.querySelectorAll('[data-dec]').forEach((b) =>
    b.addEventListener('click', () => {
      const idx = Number(b.dataset.dec);
      setState({ cart: state.cart.map((c, i) => (i === idx ? { ...c, qty: c.qty - 1 } : c)).filter((c) => c.qty > 0) });
    })
  );

  root.querySelector('#pos-discount')?.addEventListener('change', (e) => setState({ discount: Math.max(0, Number(e.target.value) || 0) }));
  root.querySelector('#btn-clear')?.addEventListener('click', () => setState({ cart: [], discount: 0 }));

  root.querySelector('#btn-hold')?.addEventListener('click', () => {
    db.update((data) => {
      const s = data.tenants.find((x) => x.id === shop.id);
      s.heldBills.unshift({ id: `hb-${Date.now()}`, label: mods.tables_kot ? `Table ${state.tableCode}` : `Hold #${s.heldBills.length + 1}`, cart: [...state.cart], discount: state.discount, createdAt: new Date().toISOString() });
    });
    setState({ cart: [], discount: 0 });
    toast('Bill parked to Hold');
  });

  root.querySelector('#btn-held-bills')?.addEventListener('click', () => openHeldBillsModal(shop));
  root.querySelector('#btn-open-checkout')?.addEventListener('click', () => openCheckoutModal(shop, subtotal, grandTotal));
}

function handleAddItem(item, shop) {
  const mods = shop.modules || {};
  const unitPrice = mods.wholesale_credit && state.priceTier === 'wholesale' && item.wholesalePrice ? item.wholesalePrice : item.price;
  const displayName = state.lang === 'my' ? item.nameMy || item.nameEn : item.nameEn;

  // Dynamic Item Option Modal for Cafe Modifiers / Phone IMEI / Salon Staff Commission
  if ((mods.modifiers && item.modifiers?.length) || mods.imei_warranty || mods.appointments_commission) {
    openModal(
      `
      <div class="modal-header">
        <h3>${esc(displayName)}</h3>
        <button class="btn btn-sm btn-ghost" id="m-close">✕</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:12px">
        ${
          mods.modifiers && item.modifiers?.length
            ? `<div class="field"><label>Modifiers</label><div class="module-grid">${item.modifiers
                .map((m) => `<label class="module-toggle"><input type="checkbox" name="mod" value="${esc(m)}" /> <span>${esc(m)}</span></label>`)
                .join('')}</div></div>`
            : ''
        }
        ${
          mods.imei_warranty
            ? `<div class="field"><label>IMEI / Serial Number (Warranty: ${item.warrantyMonths || 12}m)</label><input class="input" id="opt-imei" placeholder="Scan or type 15-digit IMEI..." /></div>`
            : ''
        }
        ${
          mods.appointments_commission
            ? `<div class="field"><label>Assigned Staff (Commission ${item.commissionPct || 10}%)</label><select class="select" id="opt-staff">${(shop.staff || [])
                .map((s) => `<option value="${esc(s.name)}">${esc(s.name)} (${esc(s.role)})</option>`)
                .join('')}</select></div>`
            : ''
        }
        <button class="btn btn-primary" id="opt-add">Add to Cart · ${formatMoney(unitPrice, shop.currency)}</button>
      </div>
      `,
      (dialog) => {
        dialog.querySelector('#m-close').onclick = closeModal;
        dialog.querySelector('#opt-add').onclick = () => {
          const selectedMods = [...dialog.querySelectorAll('input[name="mod"]:checked')].map((i) => i.value);
          const imei = dialog.querySelector('#opt-imei')?.value.trim() || '';
          const staffName = dialog.querySelector('#opt-staff')?.value || '';
          const meta = {
            modifiers: selectedMods,
            imei,
            warrantyMonths: mods.imei_warranty ? item.warrantyMonths || 12 : null,
            staffName,
          };
          const metaLabel = [selectedMods.join(', '), imei ? `IMEI ${imei}` : '', staffName ? `Staff: ${staffName}` : ''].filter(Boolean).join(' · ');
          setState({ cart: [...state.cart, { id: item.id, name: displayName, price: unitPrice, qty: 1, meta, metaLabel }] });
          closeModal();
        };
      }
    );
    return;
  }

  const existingIdx = state.cart.findIndex((c) => c.id === item.id && !c.metaLabel);
  const nextCart =
    existingIdx >= 0
      ? state.cart.map((c, i) => (i === existingIdx ? { ...c, qty: c.qty + 1 } : c))
      : [...state.cart, { id: item.id, name: displayName, price: unitPrice, qty: 1, meta: {}, metaLabel: '' }];
  setState({ cart: nextCart });
}

function openHeldBillsModal(shop) {
  openModal(
    `
    <div class="modal-header"><h3>Held Bills</h3><button class="btn btn-sm btn-ghost" id="m-close">✕</button></div>
    <div style="display:flex;flex-direction:column;gap:8px">
      ${shop.heldBills
        .map(
          (hb) => `
          <div class="cart-item">
            <div><strong>${esc(hb.label)}</strong><br><small style="color:var(--text-secondary)">${hb.cart.length} items</small></div>
            <button class="btn btn-sm btn-primary" data-resume="${hb.id}">Resume</button>
          </div>`
        )
        .join('')}
    </div>
    `,
    (dialog) => {
      dialog.querySelector('#m-close').onclick = closeModal;
      dialog.querySelectorAll('[data-resume]').forEach((b) =>
        b.addEventListener('click', () => {
          let resumed = null;
          db.update((data) => {
            const s = data.tenants.find((x) => x.id === shop.id);
            resumed = s.heldBills.find((h) => h.id === b.dataset.resume);
            s.heldBills = s.heldBills.filter((h) => h.id !== b.dataset.resume);
          });
          if (resumed) setState({ cart: resumed.cart, discount: resumed.discount });
          closeModal();
        })
      );
    }
  );
}

function openCheckoutModal(shop, subtotal, grandTotal) {
  let primaryMethod = 'cash';
  let tendered = grandTotal;
  let splitEnabled = false;
  let splitMethod = 'kbzpay';
  let splitAmount = 0;

  const quickTenders = [grandTotal, 5000, 10000, 20000, 50000, 100000];

  openModal(
    `
    <div class="modal-header">
      <h3>Checkout &amp; Live Receipt</h3>
      <button class="btn btn-sm btn-ghost" id="m-close">✕</button>
    </div>
    <div class="checkout-grid">
      <div style="display:flex;flex-direction:column;gap:12px">
        <div class="field">
          <label>Payment Method</label>
          <div class="pill-tabs" id="ck-methods">
            ${PAYMENT_METHODS.map((m) => `<button type="button" class="pill-tab ${m.id === primaryMethod ? 'active' : ''}" data-pm="${m.id}">${esc(m.labelEn)}</button>`).join('')}
          </div>
        </div>

        <div class="field">
          <label>Cash / Amount Received (${shop.currency})</label>
          <input class="input num" type="number" id="ck-tendered" value="${tendered}" />
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:4px">
            ${quickTenders.map((v, i) => `<button type="button" class="btn btn-sm num" data-qt="${v}">${i === 0 ? 'Exact' : v.toLocaleString()}</button>`).join('')}
          </div>
        </div>

        <label class="module-toggle"><input type="checkbox" id="ck-split" /> <span>Enable Split Payment (e.g. Cash + KBZPay)</span></label>
        <div id="ck-split-box" style="display:none;grid-template-columns:1fr 1fr;gap:8px">
          <select class="select" id="ck-split-method">
            ${PAYMENT_METHODS.filter((m) => m.id !== 'cash').map((m) => `<option value="${m.id}">${esc(m.labelEn)}</option>`).join('')}
          </select>
          <input class="input num" type="number" id="ck-split-amt" placeholder="2nd amount" value="0" />
        </div>

        <div class="card" style="padding:12px;background:var(--bg-elevated)">
          <div style="display:flex;justify-content:space-between"><span>Grand Total</span><strong class="num">${formatMoney(grandTotal, shop.currency)}</strong></div>
          <div style="display:flex;justify-content:space-between;color:var(--success);font-weight:800;font-size:1.05rem;margin-top:4px">
            <span>Change (ပြန်အမ်းငွေ)</span><span class="num" id="ck-change">0 MMK</span>
          </div>
        </div>

        <button class="btn btn-primary btn-lg" id="ck-confirm">Complete Sale &amp; Print Receipt</button>
      </div>

      <div>
        <div style="font-size:0.78rem;font-weight:700;color:var(--text-secondary);margin-bottom:6px">80mm Thermal Preview</div>
        <div class="receipt-preview" id="ck-preview"></div>
      </div>
    </div>
    `,
    (dialog) => {
      const renderPreview = () => {
        const totalPaid = Number(tendered || 0) + (splitEnabled ? Number(splitAmount || 0) : 0);
        const change = Math.max(0, totalPaid - grandTotal);
        dialog.querySelector('#ck-change').textContent = formatMoney(change, shop.currency);
        const payments = [{ method: primaryMethod, amount: Number(tendered || 0) }];
        if (splitEnabled && splitAmount > 0) payments.push({ method: splitMethod, amount: Number(splitAmount) });
        dialog.querySelector('#ck-preview').innerHTML = buildReceiptHTML(
          {
            items: state.cart,
            subtotal,
            discount: Number(state.discount || 0),
            grandTotal,
            payments,
            changeGiven: change,
            staffName: state.activeStaff.name,
            tableCode: shop.modules?.tables_kot ? state.tableCode : null,
            orderType: state.orderType,
          },
          shop
        );
      };

      dialog.querySelector('#m-close').onclick = closeModal;
      dialog.querySelectorAll('[data-pm]').forEach((b) =>
        b.addEventListener('click', () => {
          primaryMethod = b.dataset.pm;
          dialog.querySelectorAll('[data-pm]').forEach((x) => x.classList.toggle('active', x.dataset.pm === primaryMethod));
          renderPreview();
        })
      );
      dialog.querySelector('#ck-tendered').oninput = (e) => {
        tendered = Number(e.target.value || 0);
        renderPreview();
      };
      dialog.querySelectorAll('[data-qt]').forEach((b) =>
        b.addEventListener('click', () => {
          tendered = Number(b.dataset.qt);
          dialog.querySelector('#ck-tendered').value = tendered;
          renderPreview();
        })
      );
      dialog.querySelector('#ck-split').onchange = (e) => {
        splitEnabled = e.target.checked;
        dialog.querySelector('#ck-split-box').style.display = splitEnabled ? 'grid' : 'none';
        renderPreview();
      };
      dialog.querySelector('#ck-split-method').onchange = (e) => {
        splitMethod = e.target.value;
        renderPreview();
      };
      dialog.querySelector('#ck-split-amt').oninput = (e) => {
        splitAmount = Number(e.target.value || 0);
        renderPreview();
      };

      dialog.querySelector('#ck-confirm').onclick = () => {
        const totalPaid = Number(tendered || 0) + (splitEnabled ? Number(splitAmount || 0) : 0);
        const changeGiven = Math.max(0, totalPaid - grandTotal);
        const payments = [{ method: primaryMethod, amount: Number(tendered || 0) }];
        if (splitEnabled && splitAmount > 0) payments.push({ method: splitMethod, amount: Number(splitAmount) });

        const order = db.recordOrder(shop.id, {
          items: state.cart,
          subtotal,
          discount: Number(state.discount || 0),
          grandTotal,
          payments,
          changeGiven,
          staffName: state.activeStaff.name,
          tableCode: shop.modules?.tables_kot ? state.tableCode : null,
          orderType: shop.modules?.tables_kot ? state.orderType : 'counter',
        });

        closeModal();
        setState({ cart: [], discount: 0 });
        toast(`Completed ${order.invoiceNo}`);
        printReceipt(order, shop);
      };

      renderPreview();
    }
  );
}
