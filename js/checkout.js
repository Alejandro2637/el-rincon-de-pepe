/** Checkout: datos de entrega, municipio, pago y creación del pedido. */

import { getRestaurant, getZone, getZones, createOrder, ZONE_GROUP_ORDER } from "./db.js";
import { detailCart, clearCart } from "./cart.js";
import { renderHeader, renderFooter, escapeHtml, qs, money } from "./ui.js";

renderHeader("home");
renderFooter();

const root = qs("#checkout-root");
const detail = detailCart();

// Clave de idempotencia: si el usuario reintenta el envío, no se duplica el pedido.
const idempotencyKey =
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `idem-${Date.now()}-${Math.random().toString(36).slice(2)}`;

if (!detail) {
  root.innerHTML = `
    <div class="empty">
      <div class="empty-emoji" aria-hidden="true">🛒</div>
      <h3>Tu pedido está vacío</h3>
      <p>Agrega ofertas del menú para poder finalizar tu pedido.</p>
      <a class="btn btn-primary" href="index.html#menu">Ver el menú</a>
    </div>`;
} else {
  init();
}

function init() {
  const zones = getZones();
  const restaurant = getRestaurant();

  root.innerHTML = `
    <a class="crumbs" href="index.html#menu">← Seguir eligiendo</a>
    <div class="panel-head">
      <div>
        <h1>Finaliza tu pedido</h1>
        <p>${restaurant.emoji} ${escapeHtml(restaurant.name)} · Domicilio gratis en La Habana, Matanzas y Mayabeque</p>
      </div>
    </div>

    <div class="checkout-layout">
      <form class="card" id="checkout-form" novalidate>
        <h2>Datos de entrega</h2>
        <p class="card-sub">Usamos estos datos solo para entregar tu pedido.</p>

        <div class="form-grid">
          <div class="field">
            <label for="name">Nombre completo</label>
            <input class="input" id="name" name="name" autocomplete="name" placeholder="Ej.: María Pérez" required />
          </div>
          <div class="field">
            <label for="phone">Teléfono</label>
            <input class="input" id="phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="Ej.: 5 555 5555" required />
          </div>
          <div class="field full">
            <label for="address">Dirección de entrega</label>
            <input class="input" id="address" name="address" autocomplete="street-address" placeholder="Calle, número, entre calles, edificio, apto…" required />
          </div>
          <div class="field">
            <label for="zone">Municipio o zona de entrega</label>
            <select class="select" id="zone" name="zone" required>
              <option value="">Elige tu municipio o zona</option>
              ${ZONE_GROUP_ORDER.map((group) => {
                const items = zones.filter((zone) => zone.group === group);
                if (items.length === 0) return "";
                return `<optgroup label="${escapeHtml(group)}">${items
                  .map(
                    (zone) =>
                      `<option value="${zone.id}">${escapeHtml(zone.name)} — ${
                        zone.fee === 0 ? "Gratis" : `+${money(zone.fee)}`
                      }</option>`
                  )
                  .join("")}</optgroup>`;
              }).join("")}
            </select>
            <span class="hint" id="zone-eta"></span>
          </div>
          <div class="field">
            <label for="notes">Indicaciones (opcional)</label>
            <input class="input" id="notes" name="notes" maxlength="200" placeholder="Ej.: edificio B, dejar en la casa de abajo" />
          </div>
        </div>

        <h2 style="margin-top: 26px">Método de pago</h2>
        <div class="pay-options">
          <label class="pay-option">
            <input type="radio" name="payment" value="online" checked />
            <span class="po-icon" aria-hidden="true">💳</span>
            <span>
              <strong>Pago en línea</strong>
              <small>Transferencia o billetera digital (simulado).</small>
            </span>
          </label>
          <label class="pay-option">
            <input type="radio" name="payment" value="cash" />
            <span class="po-icon" aria-hidden="true">💵</span>
            <span>
              <strong>Efectivo al recibir</strong>
              <small>Pagas cuando recibes tu pedido.</small>
            </span>
          </label>
        </div>

        <div class="form-error hidden" id="checkout-error" role="alert"></div>

        <button type="submit" class="btn btn-primary btn-block btn-lg" id="submit-order" style="margin-top: 20px">
          Confirmar pedido · ${money(detail.subtotal)}
        </button>
        <p class="cart-note" style="text-align: center; margin-top: 10px">
          Al confirmar aceptas los términos del servicio. Demo sin cobros reales.
        </p>
      </form>

      <aside class="checkout-aside">
        <div class="card">
          <h2>Resumen del pedido</h2>
          <p class="card-sub">${restaurant.emoji} ${escapeHtml(restaurant.name)}</p>

          <div class="summary-items">
            ${detail.items
              .map(
                (item) => `
                <div class="summary-item">
                  <span class="si-name"><strong>${item.qty} ×</strong> ${escapeHtml(item.product.name)}</span>
                  <span class="si-amount">${money(item.lineTotal)}</span>
                </div>`
              )
              .join("")}
          </div>

          <div class="cart-summary">
            <div class="summary-row"><span>Subtotal</span><strong>${money(detail.subtotal)}</strong></div>
            <div class="summary-row"><span>Domicilio</span><strong id="sum-delivery">Elige tu zona</strong></div>
            <div class="summary-row total"><span>Total</span><strong id="sum-total">${money(detail.subtotal)}</strong></div>
          </div>

          <div class="secure-note">🔒 Pago simulado: no se cobra dinero real en esta demo.</div>
        </div>
      </aside>
    </div>`;

  const form = qs("#checkout-form");
  const zoneSelect = qs("#zone");
  const errorBox = qs("#checkout-error");
  const submitBtn = qs("#submit-order");
  let submitting = false;

  function refreshTotals() {
    const zone = getZone(zoneSelect.value);
    const deliveryFee = zone ? zone.fee : 0;
    const total = detail.subtotal + deliveryFee;
    qs("#sum-delivery").textContent = zone
      ? deliveryFee === 0
        ? "Gratis"
        : money(deliveryFee)
      : "Elige tu zona";
    qs("#sum-total").textContent = money(total);
    qs("#zone-eta").textContent = zone
      ? `🚕 Llegada estimada: ${zone.eta}${deliveryFee > 0 ? ` · Envío con costo adicional: ${money(deliveryFee)}` : " · Sin costo de envío"}`
      : "";
    if (!submitting) submitBtn.textContent = `Confirmar pedido · ${money(total)}`;
  }

  function showError(message) {
    errorBox.textContent = message;
    errorBox.classList.remove("hidden");
    errorBox.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  zoneSelect.addEventListener("change", () => {
    errorBox.classList.add("hidden");
    refreshTotals();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (submitting) return;
    errorBox.classList.add("hidden");

    const customer = {
      name: qs("#name").value.trim(),
      phone: qs("#phone").value.trim(),
      address: qs("#address").value.trim(),
      zoneId: zoneSelect.value,
      notes: qs("#notes").value.trim(),
    };
    const paymentMethod = form.querySelector('input[name="payment"]:checked')?.value || "online";

    let problem = "";
    if (customer.name.length < 2) problem = "Escribe tu nombre completo.";
    else if (customer.phone.replace(/\D/g, "").length < 7) problem = "Escribe un teléfono válido (mínimo 7 dígitos).";
    else if (customer.address.length < 6) problem = "Escribe una dirección completa.";
    else if (!customer.zoneId) problem = "Selecciona tu municipio o zona de entrega.";
    if (problem) {
      showError(problem);
      return;
    }

    submitting = true;
    submitBtn.disabled = true;
    submitBtn.textContent = "Procesando pedido…";

    try {
      const order = createOrder({
        items: detail.items.map((item) => ({ productId: item.product.id, qty: item.qty })),
        customer,
        paymentMethod,
        idempotencyKey,
      });
      clearCart();
      window.location.href = `pedido.html?code=${encodeURIComponent(order.code)}`;
    } catch (error) {
      submitting = false;
      submitBtn.disabled = false;
      refreshTotals();
      showError(error.message || "No pudimos crear tu pedido. Inténtalo de nuevo.");
    }
  });
}
