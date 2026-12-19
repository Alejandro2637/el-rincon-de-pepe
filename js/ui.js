/** Utilidades compartidas de interfaz para todas las páginas. */

import { getSession, logout, STATUS_META } from "./db.js";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function money(value) {
  return currency.format(Number(value) || 0);
}

export function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => {
    const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return map[char];
  });
}

export function qs(selector, root = document) {
  return root.querySelector(selector);
}

export function qsa(selector, root = document) {
  return Array.from(root.querySelectorAll(selector));
}

export function timeHM(iso) {
  return new Intl.DateTimeFormat("es-CO", { hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
}

export function dateTime(iso) {
  return new Intl.DateTimeFormat("es-CO", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

/** Muestra un aviso breve en la esquina inferior. */
export function toast(message, type = "success") {
  let root = qs("#toast-root");
  if (!root) {
    root = document.createElement("div");
    root.id = "toast-root";
    root.setAttribute("aria-live", "polite");
    document.body.appendChild(root);
  }
  const node = document.createElement("div");
  node.className = `toast toast-${type}`;
  node.setAttribute("role", "status");
  node.innerHTML = `<span aria-hidden="true">${type === "error" ? "⚠️" : "✅"}</span><span>${escapeHtml(message)}</span>`;
  root.appendChild(node);
  window.setTimeout(() => {
    node.classList.add("toast-out");
    window.setTimeout(() => node.remove(), 250);
  }, 3200);
}

/** Pinta el encabezado con enlaces según la sesión activa. */
export function renderHeader(active = "") {
  const host = qs("#app-header");
  if (!host) return;
  const session = getSession();

  const sessionLinks = session
    ? `<a href="panel.html" class="${active === "panel" ? "active" : ""}">Mi panel</a>`
    : "";

  const actions = session
    ? `<span class="session-chip" title="Sesión iniciada">👤 <span>${escapeHtml(session.name)}</span></span>
       <button type="button" class="btn btn-ghost btn-sm" id="logout-btn">Salir</button>`
    : `<a class="btn btn-ghost btn-sm" href="login.html">Ingresar</a>
       <a class="btn btn-primary btn-sm header-cta" href="index.html#menu">Pedir ahora</a>`;

  host.className = "site-header";
  host.innerHTML = `
    <div class="container header-inner">
      <a class="logo" href="index.html" aria-label="El Rincón de Pepe, ir al inicio">
        <span class="logo-mark" aria-hidden="true">🍖</span>
        <span class="logo-text">El Rincón de Pepe<span class="logo-dot">.</span></span>
      </a>
      <nav class="header-nav" aria-label="Navegación principal">
        <a href="index.html#menu" class="${active === "home" ? "active" : ""}">Menú</a>
        <a href="index.html#como-funciona">Cómo funciona</a>
        <a href="index.html#cobertura">Cobertura</a>
        ${sessionLinks}
      </nav>
      <div class="header-actions">${actions}</div>
    </div>`;

  const logoutBtn = qs("#logout-btn", host);
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      logout();
      window.location.href = "index.html";
    });
  }
}

export function renderFooter() {
  const host = qs("#app-footer");
  if (!host) return;
  host.className = "site-footer";
  host.innerHTML = `
    <div class="container footer-inner">
      <div class="footer-brand">
        <span class="logo-text">El Rincón de Pepe<span class="logo-dot">.</span></span>
        <p class="small muted">Comida criolla a domicilio en La Habana, Matanzas y Mayabeque. Demo funcional: los datos viven en tu navegador.</p>
      </div>
      <div class="footer-links">
        <a href="index.html#menu">Menú</a>
        <a href="index.html#como-funciona">Cómo funciona</a>
        <a href="index.html#cobertura">Cobertura</a>
        <a href="login.html">Acceso del dueño</a>
      </div>
    </div>`;
}

/**
 * Protege una página de panel. Redirige al login si no hay sesión con el rol.
 * @param {"restaurant"} role
 */
export function requireRole(role) {
  const session = getSession();
  if (!session || session.role !== role) {
    window.location.replace("login.html");
    return null;
  }
  return session;
}

export function statusBadge(status) {
  const meta = STATUS_META[status] || { label: status, badge: "gray" };
  return `<span class="badge badge-${meta.badge}">${escapeHtml(meta.label)}</span>`;
}

export function paymentBadge(order) {
  if (order.paymentStatus === "paid") {
    return `<span class="badge badge-green">Pagado</span>`;
  }
  if (order.paymentStatus === "refunded") {
    return `<span class="badge badge-blue">Reembolsado</span>`;
  }
  return `<span class="badge badge-amber">Pago al recibir</span>`;
}

export function paymentMethodLabel(order) {
  return order.paymentMethod === "online" ? "Pago en línea (transferencia)" : "Efectivo al recibir";
}

/** Devuelve el valor de un parámetro de la URL. */
export function param(name) {
  return new URLSearchParams(window.location.search).get(name);
}
