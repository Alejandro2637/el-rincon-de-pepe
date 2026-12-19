/** Login de demostración del dueño de El Rincón de Pepe. */

import { login, getUsers, getSession, getRestaurant } from "./db.js";
import { renderHeader, renderFooter, escapeHtml, qs } from "./ui.js";

renderHeader("login");
renderFooter();

// Si ya hay una sesión activa, entra directo al panel.
if (getSession()) {
  window.location.replace("panel.html");
}

const form = qs("#login-form");
const emailInput = qs("#email");
const passwordInput = qs("#password");
const errorBox = qs("#login-error");
const accountsHost = qs("#demo-accounts");

function renderDemoAccounts() {
  const restaurant = getRestaurant();
  accountsHost.innerHTML = getUsers()
    .map(
      (user) => `
        <button
          type="button"
          class="demo-account"
          data-email="${escapeHtml(user.email)}"
          data-password="${escapeHtml(user.password)}"
        >
          <span class="da-emoji" aria-hidden="true">${restaurant.emoji}</span>
          <span class="da-body">
            <strong>${escapeHtml(user.name)} · Dueño del restaurante</strong>
            <small>${escapeHtml(user.email)} · ${escapeHtml(user.password)}</small>
          </span>
          <span class="da-go">Usar →</span>
        </button>`
    )
    .join("");
}

accountsHost.addEventListener("click", (event) => {
  const button = event.target.closest(".demo-account");
  if (!button) return;
  emailInput.value = button.dataset.email;
  passwordInput.value = button.dataset.password;
  errorBox.classList.add("hidden");
  passwordInput.focus();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  errorBox.classList.add("hidden");

  const email = emailInput.value.trim();
  const password = passwordInput.value;
  if (!email || !password) {
    errorBox.textContent = "Escribe tu correo y contraseña.";
    errorBox.classList.remove("hidden");
    return;
  }

  try {
    login(email, password);
    window.location.href = "panel.html";
  } catch (error) {
    errorBox.textContent = error.message || "No pudimos iniciar sesión.";
    errorBox.classList.remove("hidden");
  }
});

renderDemoAccounts();
