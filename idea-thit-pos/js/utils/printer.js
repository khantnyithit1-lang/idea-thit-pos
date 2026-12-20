// 80mm Thermal Receipt HTML Generator & Print Trigger
import { formatMoney, formatDateTime, esc } from './format.js';

export function buildReceiptHTML(order, shop) {
  const rows = order.items
    .map((i) => {
      const metaParts = [];
      if (i.meta?.modifiers?.length) metaParts.push(i.meta.modifiers.join(', '));
      if (i.meta?.imei) metaParts.push(`IMEI: ${i.meta.imei}`);
      if (i.meta?.warrantyMonths) metaParts.push(`Warranty: ${i.meta.warrantyMonths}m`);
      if (i.meta?.staffName) metaParts.push(`Staff: ${i.meta.staffName}`);
      const metaLine = metaParts.length ? `<div style="font-size:10px;opacity:0.75;padding-left:6px">${esc(metaParts.join(' · '))}</div>` : '';
      return `
        <div class="r-row"><span>${esc(i.name)} x${i.qty}</span><span class="num">${formatMoney(i.price * i.qty, shop.currency)}</span></div>
        ${metaLine}`;
    })
    .join('');

  const payRows = (order.payments || [])
    .map((p) => `<div class="r-row"><span>${esc(p.method.toUpperCase())}</span><span class="num">${formatMoney(p.amount, shop.currency)}</span></div>`)
    .join('');

  return `
    <div class="r-center r-bold" style="font-size:13px">${esc(shop.name)}</div>
    <div class="r-center">${esc(shop.address || '')} · ${esc(shop.phone || '')}</div>
    <div class="r-line"></div>
    <div class="r-row"><span>Invoice:</span><span>${esc(order.invoiceNo || 'PREVIEW')}</span></div>
    <div class="r-row"><span>Date:</span><span>${formatDateTime(order.createdAt || new Date().toISOString())}</span></div>
    <div class="r-row"><span>Staff:</span><span>${esc(order.staffName || 'Owner')}</span></div>
    ${order.tableCode ? `<div class="r-row"><span>Table:</span><span>${esc(order.tableCode)} (${esc(order.orderType)})</span></div>` : ''}
    <div class="r-line"></div>
    ${rows}
    <div class="r-line"></div>
    <div class="r-row"><span>Subtotal</span><span class="num">${formatMoney(order.subtotal, shop.currency)}</span></div>
    ${order.discount ? `<div class="r-row"><span>Discount</span><span class="num">-${formatMoney(order.discount, shop.currency)}</span></div>` : ''}
    <div class="r-row r-bold" style="font-size:13px"><span>TOTAL</span><span class="num">${formatMoney(order.grandTotal, shop.currency)}</span></div>
    <div class="r-line"></div>
    ${payRows}
    ${order.changeGiven > 0 ? `<div class="r-row r-bold"><span>Change</span><span class="num">${formatMoney(order.changeGiven, shop.currency)}</span></div>` : ''}
    <div class="r-line"></div>
    <div class="r-center">${esc(shop.receiptFooter || '')}</div>
  `;
}

export function printReceipt(order, shop) {
  const area = document.getElementById('print-area');
  if (!area) return;
  area.innerHTML = buildReceiptHTML(order, shop);
  window.print();
}
