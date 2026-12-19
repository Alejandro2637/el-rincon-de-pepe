/** Carrito de compras de El Rincón de Pepe, persistido en localStorage. */

import { getProducts } from "./db.js";

const CART_KEY = "rinconpepe.cart.v1";
const MAX_QTY = 20;

export function readCart() {
  try {
    const cart = JSON.parse(localStorage.getItem(CART_KEY) || "null");
    if (!cart || !Array.isArray(cart.items)) return null;
    return cart;
  } catch {
    return null;
  }
}

function persist(cart) {
  if (!cart || cart.items.length === 0) {
    localStorage.removeItem(CART_KEY);
  } else {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }
  window.dispatchEvent(new CustomEvent("rinconpepe:cart"));
}

/** Agrega una unidad de una oferta del menú. */
export function addToCart(productId) {
  const cart = readCart() || { items: [] };
  const existing = cart.items.find((item) => item.productId === productId);
  if (existing) {
    existing.qty = Math.min(MAX_QTY, existing.qty + 1);
  } else {
    cart.items.push({ productId, qty: 1 });
  }
  persist(cart);
  return cart;
}

/** Fija la cantidad de una oferta. Si llega a 0, la quita del carrito. */
export function setQty(productId, qty) {
  const cart = readCart();
  if (!cart) return null;
  const item = cart.items.find((entry) => entry.productId === productId);
  if (!item) return cart;
  item.qty = Math.max(0, Math.min(MAX_QTY, Number(qty) || 0));
  cart.items = cart.items.filter((entry) => entry.qty > 0);
  if (cart.items.length === 0) {
    persist(null);
    return null;
  }
  persist(cart);
  return cart;
}

export function clearCart() {
  persist(null);
}

export function cartQty(productId) {
  const cart = readCart();
  const item = cart?.items.find((entry) => entry.productId === productId);
  return item ? item.qty : 0;
}

export function cartCount() {
  const cart = readCart();
  return cart ? cart.items.reduce((sum, item) => sum + item.qty, 0) : 0;
}

/**
 * Une el carrito con el catálogo actual: descarta ofertas borradas o pausadas.
 * Devuelve { items, subtotal, count } o null.
 */
export function detailCart() {
  const cart = readCart();
  if (!cart) return null;
  const products = getProducts();
  const items = [];
  for (const entry of cart.items) {
    const product = products.find((candidate) => candidate.id === entry.productId);
    if (!product || !product.available) continue;
    items.push({ product, qty: entry.qty, lineTotal: product.price * entry.qty });
  }
  if (items.length === 0) return null;
  return {
    items,
    subtotal: items.reduce((sum, item) => sum + item.lineTotal, 0),
    count: items.reduce((sum, item) => sum + item.qty, 0),
  };
}

/** Notifica cambios del carrito en esta pestaña y en otras. */
export function subscribeCart(callback) {
  const onChange = () => callback();
  const onStorage = (event) => {
    if (event.key === CART_KEY || event.key === null) callback();
  };
  window.addEventListener("rinconpepe:cart", onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener("rinconpepe:cart", onChange);
    window.removeEventListener("storage", onStorage);
  };
}
