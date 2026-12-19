/** Seguimiento del pedido: estado, totales e historial. */

import {
  getOrderByCode,
  getRestaurant,
  getProducts,
  STATUS_META,
  TRACKING_STEPS,
  subscribe,
} from "./db.js";
import { addToCart, setQty } from "./cart.js";
import {
  renderHeader,
  renderFooter,
  escapeHtml,
  qs,
  money,
  param,
  toast,
  dateTime,
  statusBadge,
  paymentBadge,
  paymentMethodLabel,
} from "./ui.js";

renderHeader("home");
renderFooter();

const root = qs("#order-root");
const code = param("code");

const STATUS_EMOJI = {
  pending: "⏳",
  accepted: "✅",
  preparing: "👨‍🍳",
  ready: "🛍️",
  on_the_way: "🛵",
  delivered: "🎉",
  cancelled: "❌",
};

let lastSignature = "";
let currentOrder = null;

function renderNotFound() {
  document.title = "Pedido no encontrado — El Rincón de Pepe";
  root.innerHTML = `
    <div class="empty">
      <div class="empty-emoji" aria-hidden="true">🧾</div>
      <h3>No encontramos ese pedido</h3>
      <p>Revisa el código del pedido o vuelve al menú para hacer uno nuevo.</p>
      <a class="btn btn-primary" href="index.html#menu">Volver al menú</a>
    </div>`;
}

function render(force = false) {
  const order = getOrderByCode(code);
  if (!order) {
    renderNotFound();
    return;
  }

  const signature = JSON.stringify([
    order.status,
    order.paymentStatus,
    order.timeline.length,
    order.updatedAt,
  ]);
  if (!force && signature === lastSignature) return;
  lastSignature = signature;
  currentOrder = order;

  const restaurant = getRestaurant();
  const meta = STATUS_META[order.status];
  const eta = order.customer.zoneEta || "";
  const isCancelled = order.status === "cancelled";
  const isClosed = ["delivered", "cancelled"].includes(order.status);

  document.title = `Pedido ${order.code} — El Rincón de Pepe`;

  // Barra de progreso
  let stepper = "";
  if (!isCancelled) {
    const completed = order.status === "delivered" ? TRACKING_STEPS.length : meta.step;
    stepper = `
      <ol class="stepper" aria-label="Progreso del pedido">
        ${TRACKING_STEPS.map((step, index) => {
          const stateClass = index < completed ? "done" : index === completed ? "active" : "";
          const dot = index < completed ? "✓" : index + 1;
          const current = index === completed ? 'aria-current="step"' : "";
          return `
            <li class="stepper-step ${stateClass}" ${current}>
              <span class="ss-dot">${dot}</span>
              <span class="ss-label">${escapeHtml(step.label)}</span>
            </li>`;
        }).join("")}
      </ol>`;
  }

  const timeline = order.timeline
    .map(
      (event) => `
      <li>
        <div class="tl-label">${escapeHtml(event.label)}</div>
        <div class="tl-meta">${dateTime(event.at)} · ${escapeHtml(event.by)}</div>
      </li>`
    )
    .join("");

  const items = order.items
    .map(
      (item) => `
      <div class="summary-item">
        <span class="si-name"><strong>${item.qty} ×</strong> ${escapeHtml(item.emoji || "")} ${escapeHtml(item.name)}</span>
        <span class="si-amount">${money(item.price * item.qty)}</span>
      </div>`
    )
    .join("");

  const paymentNote =
    order.paymentMethod === "cash" && order.paymentStatus === "pending"
      ? "Pagas en efectivo cuando recibas tu pedido."
      : order.paymentStatus === "refunded"
        ? "El reembolso se hace al mismo medio de pago (simulado)."
        : "Pago confirmado (simulado). ¡Gracias!";

  const deliveryFee = order.pricing.deliveryFee;
  const deliveryLabel = deliveryFee === 0 ? "Gratis" : money(deliveryFee);

  root.innerHTML = `
    <div class="tracking-layout">
      <div class="status-hero">
        <div class="sh-emoji" aria-hidden="true">${STATUS_EMOJI[order.status] || "📦"}</div>
        <div class="sh-body">
          <div class="sh-code">Pedido ${escapeHtml(order.code)}</div>
          <h1>${escapeHtml(meta.label)}</h1>
          <p>${escapeHtml(meta.desc)}${!isClosed && eta ? ` · 🚕 Llegada estimada: ${escapeHtml(eta)}` : ""}</p>
        </div>
        <div class="order-badges">${statusBadge(order.status)}${paymentBadge(order)}</div>
      </div>

      ${
        isCancelled
          ? `<div class="closed-banner" style="margin-top: 0">❌ Este pedido fue cancelado.${
              order.paymentStatus === "refunded" ? " El pago fue reembolsado (simulado)." : ""
            }</div>`
          : `<section class="card">${stepper}</section>`
      }

      <div class="two-col">
        <section class="card">
          <h2>Tu pedido</h2>
          <p class="card-sub">${restaurant.emoji} ${escapeHtml(restaurant.name)}</p>
          <div class="summary-items" style="max-height: none">${items}</div>
          <div class="cart-summary">
            <div class="summary-row"><span>Subtotal</span><strong>${money(order.pricing.subtotal)}</strong></div>
            <div class="summary-row"><span>Domicilio</span><strong>${deliveryLabel}</strong></div>
            <div class="summary-row total"><span>Total</span><strong>${money(order.pricing.total)}</strong></div>
          </div>
        </section>

        <div style="display: flex; flex-direction: column; gap: 20px">
          <section class="card">
            <h2>Entrega</h2>
            <div class="kv-list">
              <div class="kv"><span class="k">Recibe</span><span class="v">${escapeHtml(order.customer.name)}</span></div>
              <div class="kv"><span class="k">Teléfono</span><span class="v">${escapeHtml(order.customer.phone)}</span></div>
              <div class="kv"><span class="k">Dirección</span><span class="v">${escapeHtml(order.customer.address)}</span></div>
              <div class="kv"><span class="k">Zona de entrega</span><span class="v">${escapeHtml(order.customer.zoneName)}${eta ? ` · ${escapeHtml(eta)}` : ""}</span></div>
              ${
                order.customer.notes
                  ? `<div class="kv"><span class="k">Indicaciones</span><span class="v">${escapeHtml(order.customer.notes)}</span></div>`
                  : ""
              }
            </div>
          </section>

          <section class="card">
            <h2>Pago</h2>
            <div class="kv-list">
              <div class="kv"><span class="k">Método</span><span class="v">${escapeHtml(paymentMethodLabel(order))}</span></div>
              <div class="kv"><span class="k">Estado</span><span class="v">${paymentBadge(order)}</span></div>
            </div>
            <p class="cart-note">${paymentNote}</p>
          </section>
        </div>
      </div>

      <section class="card">
        <h2>Historial del pedido</h2>
        <ul class="timeline">${timeline}</ul>
      </section>

      <div class="order-actions" style="justify-content: center; border: 0; padding-top: 0; margin-top: 0">
        <button type="button" class="btn btn-primary" id="reorder-btn">Pedir de nuevo</button>
        <a class="btn btn-outline" href="index.html#menu">Volver al menú</a>
      </div>
    </div>`;
}

/** Vuelve a llenar el carrito con las ofertas del pedido que sigan disponibles. */
function reorder(order) {
  if (!order) return;
  const products = getProducts();
  let added = false;
  for (const item of order.items) {
    const product = products.find((candidate) => candidate.id === item.productId);
    if (!product || !product.available) continue;
    addToCart(item.productId);
    setQty(item.productId, item.qty);
    added = true;
  }
  if (!added) {
    toast("Las ofertas de este pedido no están disponibles ahora.", "error");
    return;
  }
  window.location.href = "index.html#menu";
}

root.addEventListener("click", (event) => {
  if (event.target.closest("#reorder-btn")) {
    reorder(currentOrder);
  }
});

subscribe(() => render());
// Respaldo por si el navegador no emite el evento storage entre pestañas.
window.setInterval(() => render(), 3000);

render();
