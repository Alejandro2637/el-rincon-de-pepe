/** Portada y menú de El Rincón de Pepe: ofertas, carrito y barra móvil. */

import { getRestaurant, getProducts, getZones, subscribe } from "./db.js";
import { cartQty, detailCart, addToCart, setQty, subscribeCart } from "./cart.js";
import { renderHeader, renderFooter, escapeHtml, qs, money, toast } from "./ui.js";

renderHeader("home");
renderFooter();

const restaurant = getRestaurant();
const root = qs("#restaurant-root");
const tabsHost = qs("#menu-tabs");
const groupsHost = qs("#menu-groups");
const cartRoot = qs("#cart-root");
const mobileBar = qs("#mobile-cart-bar");
const zoneHost = qs("#zone-list");
const zoneCostHost = qs("#zone-cost-list");
const openBadge = qs("#open-badge");

let products = getProducts();
let activeCategory = "__all__";

function renderHero() {
  if (openBadge) {
    openBadge.innerHTML = restaurant.open
      ? `<span class="dot"></span> Abierto ahora · Domicilio gratis en La Habana, Matanzas y Mayabeque`
      : `<span class="dot" style="background:#ef4444; box-shadow:0 0 0 4px rgba(239,68,68,.18)"></span> Cerrado por ahora`;
  }
  root.innerHTML = restaurant.open
    ? ""
    : `<div class="closed-banner">🔒 Estamos cerrados por ahora. Puedes ver el menú, pero no recibir pedidos.</div>`;

  const zones = getZones();
  if (zoneHost) {
    zoneHost.innerHTML = zones
      .filter((zone) => zone.fee === 0)
      .map((zone) => `<li class="chip">📍 ${escapeHtml(zone.name)}</li>`)
      .join("");
  }
  if (zoneCostHost) {
    zoneCostHost.innerHTML = zones
      .filter((zone) => zone.fee > 0)
      .map((zone) => `<li class="chip">📍 ${escapeHtml(zone.name)} · <strong>${money(zone.fee)}</strong></li>`)
      .join("");
  }
}

function renderTabs() {
  const categories = [...new Set(products.map((product) => product.category))];
  const tabs = [
    { key: "__all__", label: "Todo el menú" },
    ...categories.map((category) => ({ key: category, label: category })),
  ];
  tabsHost.innerHTML = tabs
    .map(
      (tab) => `
      <button
        type="button"
        class="tab ${activeCategory === tab.key ? "active" : ""}"
        role="tab"
        aria-selected="${activeCategory === tab.key}"
        data-cat="${escapeHtml(tab.key)}"
      >${escapeHtml(tab.label)}</button>`
    )
    .join("");
}

function productAction(product) {
  if (!product.available) {
    return `<span class="badge badge-gray">No disponible hoy</span>`;
  }
  const qty = cartQty(product.id);
  if (qty > 0) {
    return `
      <div class="qty" role="group" aria-label="Cantidad de ${escapeHtml(product.name)}">
        <button type="button" data-dec="${product.id}" aria-label="Quitar uno de ${escapeHtml(product.name)}">−</button>
        <span class="qty-value">${qty}</span>
        <button type="button" data-inc="${product.id}" aria-label="Agregar uno de ${escapeHtml(product.name)}">+</button>
      </div>`;
  }
  return `<button type="button" class="btn btn-primary btn-sm" data-add="${product.id}">Agregar +</button>`;
}

function productCard(product) {
  return `
    <article class="product ${product.available ? "" : "product-unavailable"}" data-product="${product.id}">
      <div class="product-emoji" aria-hidden="true">${product.emoji}</div>
      <div class="product-info">
        <h3>${escapeHtml(product.name)} ${product.popular ? '<span class="tag-popular">Más pedido</span>' : ""}</h3>
        <p>${escapeHtml(product.description)}</p>
        <div class="product-price">${money(product.price)}</div>
      </div>
      <div class="product-action">${productAction(product)}</div>
    </article>`;
}

function renderMenu() {
  products = getProducts();
  const categories = [...new Set(products.map((product) => product.category))];
  if (activeCategory !== "__all__" && !categories.includes(activeCategory)) activeCategory = "__all__";
  renderTabs();

  const groups =
    activeCategory === "__all__"
      ? categories.map((category) => ({ category, items: products.filter((item) => item.category === category) }))
      : [{ category: activeCategory, items: products.filter((item) => item.category === activeCategory) }];

  if (groups.every((group) => group.items.length === 0)) {
    groupsHost.innerHTML = `<div class="empty"><div class="empty-emoji" aria-hidden="true">🍽️</div><h3>Menú en preparación</h3><p>Pepe está actualizando las ofertas. Vuelve en un momento.</p></div>`;
    return;
  }

  groupsHost.innerHTML = groups
    .map(
      (group) => `
      <h2 class="menu-group-title">${escapeHtml(group.category)}</h2>
      <div class="product-list">${group.items.map(productCard).join("")}</div>`
    )
    .join("");
}

/** Actualiza solo los botones de cantidad del menú sin volver a pintar todo. */
function refreshMenuQuantities() {
  document.querySelectorAll(".product[data-product]").forEach((node) => {
    const product = products.find((item) => item.id === node.dataset.product);
    if (!product) return;
    const host = node.querySelector(".product-action");
    if (host) host.innerHTML = productAction(product);
  });
}

function renderCart() {
  const detail = detailCart();

  if (!detail) {
    cartRoot.innerHTML = `
      <div class="cart-card">
        <h2>Tu pedido</h2>
        <div class="cart-empty">
          <span class="big" aria-hidden="true">🛒</span>
          Tu pedido está vacío.<br />Agrega una oferta del menú para empezar.
        </div>
      </div>`;
    return;
  }

  const items = detail.items
    .map(
      (item) => `
      <div class="cart-item">
        <span class="ci-emoji" aria-hidden="true">${item.product.emoji}</span>
        <div class="ci-body">
          <div class="ci-name">${escapeHtml(item.product.name)}</div>
          <div class="ci-price">${money(item.product.price)} c/u</div>
          <div class="qty qty-sm" style="margin-top: 6px" role="group" aria-label="Cantidad de ${escapeHtml(item.product.name)}">
            <button type="button" data-dec="${item.product.id}" aria-label="Quitar uno">−</button>
            <span class="qty-value">${item.qty}</span>
            <button type="button" data-inc="${item.product.id}" aria-label="Agregar uno">+</button>
          </div>
        </div>
        <div class="ci-right">
          <span class="ci-total">${money(item.lineTotal)}</span>
        </div>
      </div>`
    )
    .join("");

  const checkoutButton = restaurant.open
    ? `<a class="btn btn-primary btn-block btn-lg" href="checkout.html">Ir a pagar →</a>`
    : `<button type="button" class="btn btn-primary btn-block btn-lg" disabled>Cerrado por ahora</button>`;

  cartRoot.innerHTML = `
    <div class="cart-card">
      <h2>Tu pedido <span class="count-pill">${detail.count}</span></h2>
      <div class="cart-items">${items}</div>
      <div class="cart-summary">
        <div class="summary-row"><span>Subtotal</span><strong>${money(detail.subtotal)}</strong></div>
      </div>
      ${checkoutButton}
      <p class="cart-note">Domicilio gratis en Ciudad de La Habana, Ciudad de Matanzas y Norte y Centro de Mayabeque. Consulta las zonas con costo adicional en Cobertura.</p>
    </div>`;
}

function renderMobileBar() {
  const detail = detailCart();
  if (!detail || !restaurant.open) {
    mobileBar.classList.remove("show");
    mobileBar.innerHTML = "";
    return;
  }
  mobileBar.innerHTML = `
    <div class="mc-info">
      <span>${detail.count} artículo${detail.count === 1 ? "" : "s"}</span>
      <strong>${money(detail.subtotal)}</strong>
    </div>
    <a class="btn btn-primary btn-sm" href="checkout.html">Ir a pagar →</a>`;
  mobileBar.classList.add("show");
}

function renderAll() {
  renderMenu();
  renderCart();
  renderMobileBar();
}

// Delegación de eventos: sirve para el menú, el carrito y la barra móvil.
document.addEventListener("click", (event) => {
  const addBtn = event.target.closest("[data-add]");
  if (addBtn) {
    addToCart(addBtn.dataset.add);
    refreshMenuQuantities();
    renderCart();
    renderMobileBar();
    return;
  }
  const incBtn = event.target.closest("[data-inc]");
  if (incBtn) {
    setQty(incBtn.dataset.inc, cartQty(incBtn.dataset.inc) + 1);
    refreshMenuQuantities();
    renderCart();
    renderMobileBar();
    return;
  }
  const decBtn = event.target.closest("[data-dec]");
  if (decBtn) {
    setQty(decBtn.dataset.dec, cartQty(decBtn.dataset.dec) - 1);
    refreshMenuQuantities();
    renderCart();
    renderMobileBar();
    return;
  }
  const tabBtn = event.target.closest("[data-cat]");
  if (tabBtn && tabsHost.contains(tabBtn)) {
    activeCategory = tabBtn.dataset.cat;
    renderMenu();
  }
});

// Cambios del carrito hechos en otra pestaña.
subscribeCart(() => {
  refreshMenuQuantities();
  renderCart();
  renderMobileBar();
});

// Si Pepe pausa una oferta desde su panel, se refleja aquí.
subscribe(() => {
  renderHero();
  renderAll();
});

renderHero();
renderAll();
