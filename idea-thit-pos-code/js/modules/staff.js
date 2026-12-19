// Staff & Role Management Module
import { db } from '../core/db.js';
import { esc } from '../utils/format.js';

export function renderStaff(root) {
  const data = db.getAll();
  root.innerHTML = `
    <div class="card">
      <h3 style="margin-top:0">Staff & Permissions</h3>
      <table class="data-table">
        <thead><tr><th>Name</th><th>Role</th><th>Status</th></tr></thead>
        <tbody>
          ${data.staff
            .map(
              (s) => `
            <tr>
              <td><strong>${esc(s.name)}</strong></td>
              <td><span class="badge badge-brand">${esc(s.role.toUpperCase())}</span></td>
              <td><span class="badge badge-success">${s.active ? 'Active' : 'Inactive'}</span></td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>
    </div>
  `;
}
