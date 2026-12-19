// Formatting & Escaping Utilities
export function formatMoney(amount, currency = 'MMK') {
  const num = Number(amount || 0);
  if (currency === 'USD') return `$${num.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
  return `${Math.round(num).toLocaleString('en-US')} MMK`;
}

export function formatDateTime(iso) {
  return new Date(iso).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
