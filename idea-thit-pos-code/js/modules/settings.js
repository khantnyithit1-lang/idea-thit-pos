// Settings, Shop Profile & Demo Reset Module
import { db } from '../core/db.js';
import { state, setState, toast } from '../core/state.js';
import { t } from '../core/i18n.js';
import { esc } from '../utils/format.js';

export function renderSettings(root) {
  const data = db.getAll();
  root.innerHTML = `
    <div class="card" style="max-width:560px;display:flex;flex-direction:column;gap:14px">
      <h3 style="margin:0">Shop Settings</h3>
      <div>
        <label style="font-size:0.84rem;color:var(--text-secondary)">Shop Name</label>
        <input class="input" id="set-shop-name" value="${esc(data.shop.name)}" />
      </div>
      <div>
        <label style="font-size:0.84rem;color:var(--text-secondary)">Receipt Footer</label>
        <input class="input" id="set-shop-footer" value="${esc(data.shop.receiptFooter)}" />
      </div>
      <div style="display:flex;gap:10px">
        <button class="btn btn-primary" id="btn-save-settings">Save Settings</button>
        <button class="btn btn-danger" id="btn-reset-demo">${esc(t('reset_demo', state.lang))}</button>
      </div>
    </div>
  `;

  root.querySelector('#btn-save-settings')?.addEventListener('click', () => {
    const name = root.querySelector('#set-shop-name').value.trim();
    const footer = root.querySelector('#set-shop-footer').value.trim();
    db.update((d) => {
      if (name) d.shop.name = name;
      d.shop.receiptFooter = footer;
    });
    toast('Settings saved');
  });

  root.querySelector('#btn-reset-demo')?.addEventListener('click', () => {
    db.resetDemo();
    setState({ cart: [], discount: 0 });
    toast('Demo data reset');
  });
}
