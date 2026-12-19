// 80mm Thermal Receipt & Kitchen KOT Printer
import { formatMoney, formatDateTime, esc } from './format.js';

export function printReceipt(sale, shop) {
  const area = document.getElementById('print-area');
  if (!area) return;
  const rows = sale.items
    .map(
      (i) => `
      <div class="receipt-row">
        <span>${esc(i.name)} x${i.qty}</span>
        <span>${formatMoney(i.price * i.qty, shop.currency)}</span>
      </div>`
    )
    .join('');

  area.innerHTML = `
    <div class="receipt-center receipt-bold">${esc(shop.name)}</div>
    <div class="receipt-center">${esc(shop.address)} · ${esc(shop.phone)}</div>
    <div class="receipt-line"></div>
    <div class="receipt-row"><span>Invoice:</span><span>${esc(sale.invoiceNo)}</span></div>
    <div class="receipt-row"><span>Date:</span><span>${formatDateTime(sale.createdAt)}</span></div>
    <div class="receipt-row"><span>Payment:</span><span>${esc(sale.paymentMethod.toUpperCase())}</span></div>
    <div class="receipt-line"></div>
    ${rows}
    <div class="receipt-line"></div>
    <div class="receipt-row"><span>Subtotal</span><span>${formatMoney(sale.subtotal, shop.currency)}</span></div>
    <div class="receipt-row"><span>Discount</span><span>-${formatMoney(sale.discount, shop.currency)}</span></div>
    <div class="receipt-row receipt-bold"><span>TOTAL</span><span>${formatMoney(sale.total, shop.currency)}</span></div>
    <div class="receipt-line"></div>
    <div class="receipt-center">${esc(shop.receiptFooter)}</div>
  `;
  window.print();
}
