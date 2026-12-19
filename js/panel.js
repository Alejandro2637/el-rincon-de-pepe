/** Panel de El Rincón de Pepe: pedidos, estados y disponibilidad del menú. */

import {
  getRestaurant,
  getOrders,
  getProducts,
  updateOrderStatus,
  setProductAvailability,
  resetDemoData,
  STATUS_META,
  subscribe,
  logout,
} from "./db.js";
import { renderHeader, renderFooter, requireRole, qs, toast, escapeHtml, money } from "./ui.js";
import { renderOrderCard } from "./order-card.js";

const session = requireRole("restaurant");
if (session) start();

function start() {
  const restaurant = getRestaurant();
  if (!restaurant) {
    logout();
    window.location.replace("login.html");
    return;
  }

  renderHeader("panel");
  renderFooter();

  const root = qs("#panel-root");
  const state = { filter: "active", signature: "" };

  const ACTIVE_STATUSES = ["pending", "accepted", "preparing", "ready", "on_the_way"];
  const isActive = (order) => ACTIVE_STATUSES.includes(order.status);

  const FILTERS = [
    { key: "active", label: "Activos" },
    { key: "all", label: "Todos" },
    { key: "done", label: "Entregados" },
    { key: "cancelled", label: "Cancelados" },
  ];

  function render(force = false) {
    const orders = getOrders();
    const products = getProducts();

    const signature = JSON.stringify([
      state.filter,
      orders.map((order) => [order.code, order.status, order.paymentStatus, order.updatedAt]),
      products.map((product) => [product.id, product.available]),
    ]);
    if (!force && signature === state.signature) return;
    state.signature = signature;

    const active = orders.filter(isActive);
    const delivered = orders.filter((order) => order.status === "delivered");
    const cancelled = orders.filter((order) => order.status === "cancelled");
    const valid = orders.filter((order) => order.status !== "cancelled");

    const sales = valid.reduce((sum, order) => sum + order.pricing.total, 0);
    const average = valid.length ? Math.round(sales / valid.length) : 0;

    const counts = { active: active.length, all: orders.length, done: delivered.length, cancelled: cancelled.length };
    const visible =
      state.filter === "active"
        ? active
        : state.filter === "done"
          ? delivered
          : state.filter === "cancelled"
            ? cancelled
            : orders;

    const emptyCopy = {
      active: { emoji: "📭", title: "No hay pedidos activos", text: "Cuando un cliente haga un pedido, aparecerá aquí automáticamente." },
      all: { emoji: "🧾", title: "Aún no hay pedidos", text: "Comparte el enlace de la tienda para recibir tus primeros pedidos." },
      done: { emoji: "✅", title: "Sin pedidos entregados", text: "Los pedidos completados se guardarán aquí." },
      cancelled: { emoji: "🚫", title: "Sin pedidos cancelados", text: "Eso es buena señal: no hay cancelaciones." },
    }[state.filter];

    const ordersHtml =
      visible.length > 0
        ? visible.map((order) => renderOrderCard(order)).join("")
        : `<div class="empty"><div class="empty-emoji" aria-hidden="true">${emptyCopy.emoji}</div><h3>${emptyCopy.title}</h3><p>${emptyCopy.text}</p></div>`;

    const menuHtml = products
      .map(
        (product) => `
        <div class="menu-manage-item">
          <span class="mm-emoji" aria-hidden="true">${product.emoji}</span>
          <div class="mm-body">
            <div class="mm-name">${escapeHtml(product.name)}</div>
            <div class="mm-meta">${escapeHtml(product.category)} · ${money(product.price)} · ${product.available ? "Disponible" : "Pausado"}</div>
          </div>
          <label class="switch" title="${product.available ? "Pausar oferta" : "Activar oferta"}">
            <input
              type="checkbox"
              data-toggle-product="${product.id}"
              aria-label="Disponibilidad de ${escapeHtml(product.name)}"
              ${product.available ? "checked" : ""}
            />
            <span class="slider"></span>
          </label>
        </div>`
      )
      .join("");

    root.innerHTML = `
      <div class="panel-head">
        <div>
          <h1>${restaurant.emoji} ${escapeHtml(restaurant.name)}</h1>
          <p>
            Panel del local · Domicilio en La Habana, Matanzas y Mayabeque
            <span class="badge ${restaurant.open ? "badge-green" : "badge-red"}" style="margin-left: 6px">${restaurant.open ? "Abierto" : "Cerrado"}</span>
          </p>
        </div>
        <div class="header-actions">
          <a class="btn btn-outline btn-sm" href="index.html#menu" target="_blank" rel="noopener">Ver la tienda ↗</a>
          <button type="button" class="btn btn-ghost btn-sm" data-action="reset" title="Borra todos los pedidos y restaura los datos de ejemplo">Reiniciar demo</button>
        </div>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">📦 Pedidos totales</div>
          <div class="stat-value">${orders.length}</div>
          <div class="stat-sub">${active.length} en curso ahora</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">✅ Entregados</div>
          <div class="stat-value">${delivered.length}</div>
          <div class="stat-sub">${cancelled.length} cancelados</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">💰 Ventas (no canceladas)</div>
          <div class="stat-value">${money(sales)}</div>
          <div class="stat-sub">Pedidos no cancelados, con domicilio</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">🧾 Ticket promedio</div>
          <div class="stat-value">${money(average)}</div>
          <div class="stat-sub">${valid.length} pedido${valid.length === 1 ? "" : "s"} válido${valid.length === 1 ? "" : "s"}</div>
        </div>
      </div>

      <div class="panel-grid">
        <section class="card">
          <div class="panel-toolbar">
            <h2>Pedidos</h2>
            <div class="filter-chips" role="group" aria-label="Filtrar pedidos">
              ${FILTERS.map(
                (filter) => `
                <button type="button" class="chip ${state.filter === filter.key ? "active" : ""}" data-filter="${filter.key}">
                  ${filter.label} (${counts[filter.key]})
                </button>`
              ).join("")}
            </div>
          </div>
          <div class="order-list" id="panel-orders">${ordersHtml}</div>
        </section>

        <div class="panel-side">
          <section class="card">
            <h2>Mi menú</h2>
            <p class="card-sub">Activa o pausa ofertas según disponibilidad. Los clientes lo ven al instante.</p>
            <div class="menu-manage">${menuHtml}</div>
          </section>
        </div>
      </div>`;
  }

  root.addEventListener("click", (event) => {
    const filterBtn = event.target.closest("[data-filter]");
    if (filterBtn) {
      state.filter = filterBtn.dataset.filter;
      render(true);
      return;
    }

    const resetBtn = event.target.closest('[data-action="reset"]');
    if (resetBtn) {
      const ok = window.confirm("¿Borrar todos los pedidos y restaurar los datos de ejemplo?");
      if (!ok) return;
      resetDemoData();
      toast("Datos de demostración reiniciados.");
      render(true);
      return;
    }

    const actionBtn = event.target.closest('[data-action="status"]');
    if (actionBtn) {
      const code = actionBtn.dataset.code;
      const to = actionBtn.dataset.to;
      const label = actionBtn.dataset.label;
      if (actionBtn.dataset.confirm === "1") {
        const ok = window.confirm(`¿${label} el pedido ${code}? Esta acción no se puede deshacer.`);
        if (!ok) return;
      }
      try {
        updateOrderStatus(code, to, { name: session.name, role: "restaurant" });
        toast(`Pedido ${code}: ${STATUS_META[to].label.toLowerCase()}.`);
      } catch (error) {
        toast(error.message || "No se pudo actualizar el pedido.", "error");
        render(true);
      }
    }
  });

  root.addEventListener("change", (event) => {
    const toggle = event.target.closest("[data-toggle-product]");
    if (!toggle) return;
    try {
      setProductAvailability(toggle.dataset.toggleProduct, toggle.checked);
      toast(toggle.checked ? "Oferta disponible para pedir." : "Oferta pausada. Los clientes ya no pueden pedirla.");
    } catch (error) {
      toast(error.message || "No se pudo actualizar la oferta.", "error");
      render(true);
    }
  });

  subscribe(() => render());
  // Respaldo: revisa cambios cada 4 segundos por si el navegador no emite storage.
  window.setInterval(() => render(), 4000);

  render(true);
}
