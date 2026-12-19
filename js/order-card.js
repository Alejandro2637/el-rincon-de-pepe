/** Tarjeta de pedido que usa el panel de El Rincón de Pepe. */

import { getActions } from "./db.js";
import {
  money,
  escapeHtml,
  statusBadge,
  paymentBadge,
  paymentMethodLabel,
  dateTime,
} from "./ui.js";

export function renderOrderCard(order) {
  const actions = getActions(order);
  const isNew = order.status === "pending";

  const items = order.items
    .map(
      (item) => `
      <li>
        <span>${item.qty} × ${escapeHtml(item.name)}</span>
        <span>${money(item.price * item.qty)}</span>
      </li>`
    )
    .join("");

  const actionButtons = actions
    .map(
      (action) => `
      <button
        type="button"
        class="btn btn-sm ${action.kind === "danger" ? "btn-danger" : "btn-primary"}"
        data-action="status"
        data-code="${order.code}"
        data-to="${action.to}"
        data-label="${escapeHtml(action.label)}"
        data-confirm="${action.confirm ? "1" : "0"}"
      >${escapeHtml(action.label)}</button>`
    )
    .join("");

  const totalQty = order.items.reduce((sum, item) => sum + item.qty, 0);

  return `
    <article class="order-card ${isNew ? "is-new" : ""}" data-order="${order.code}">
      <div class="order-head">
        <div>
          <div class="order-id">${escapeHtml(order.code)}</div>
          <div class="order-sub">${dateTime(order.createdAt)} · ${escapeHtml(order.customer.name)}</div>
        </div>
        <div class="order-badges">${statusBadge(order.status)}${paymentBadge(order)}</div>
      </div>

      <div class="order-grid">
        <div class="og-item"><span class="og-key">Cliente</span><span class="og-val">${escapeHtml(order.customer.name)}</span></div>
        <div class="og-item"><span class="og-key">Teléfono</span><span class="og-val">${escapeHtml(order.customer.phone)}</span></div>
        <div class="og-item"><span class="og-key">Dirección</span><span class="og-val">${escapeHtml(order.customer.address)}</span></div>
        <div class="og-item"><span class="og-key">Zona</span><span class="og-val">${escapeHtml(order.customer.zoneName)}</span></div>
        <div class="og-item"><span class="og-key">Pago</span><span class="og-val">${escapeHtml(paymentMethodLabel(order))}</span></div>
      </div>

      ${
        order.customer.notes
          ? `<div class="order-hint" style="background: var(--surface-2); color: var(--ink-2)">📝 ${escapeHtml(order.customer.notes)}</div>`
          : ""
      }

      <ul class="order-items">${items}</ul>

      <div class="order-totals">
        <span>Total <strong>${money(order.pricing.total)}</strong></span>
        <span class="small muted">${
          order.pricing.deliveryFee > 0 ? `Domicilio ${money(order.pricing.deliveryFee)}` : "Domicilio gratis"
        } · ${totalQty} artículo${totalQty === 1 ? "" : "s"}</span>
      </div>

      ${actions.length ? `<div class="order-actions">${actionButtons}</div>` : ""}
    </article>`;
}
