/**
 * Capa de datos de "El Rincón de Pepe" (MVP).
 * Guarda todo en localStorage para que la demo funcione sin servidor.
 * En producción, reemplaza estas funciones por llamadas a una API real
 * manteniendo los mismos nombres.
 */

const DB_KEY = "rinconpepe.db.v2";
const SESSION_KEY = "rinconpepe.session.v1";

/** Identificador del único restaurante del sitio. */
export const RESTAURANT_ID = "pepe";

/** Estados del pedido y su texto para la interfaz. */
export const STATUS_META = {
  pending: {
    label: "Esperando confirmación",
    short: "Confirmado",
    desc: "Pepe revisará tu pedido en un momento.",
    badge: "amber",
    step: 0,
  },
  accepted: {
    label: "Pedido aceptado",
    short: "Confirmado",
    desc: "El Rincón de Pepe aceptó tu pedido.",
    badge: "blue",
    step: 0,
  },
  preparing: {
    label: "En preparación",
    short: "En preparación",
    desc: "Estamos preparando tu asado.",
    badge: "blue",
    step: 1,
  },
  ready: {
    label: "Listo para entregar",
    short: "Listo",
    desc: "Tu pedido está listo y saldrá pronto para tu casa.",
    badge: "blue",
    step: 2,
  },
  on_the_way: {
    label: "En camino",
    short: "En camino",
    desc: "Tu pedido va en camino a tu casa.",
    badge: "amber",
    step: 3,
  },
  delivered: {
    label: "Entregado",
    short: "Entregado",
    desc: "¡Buen provecho! Que lo disfrute en familia.",
    badge: "green",
    step: 4,
  },
  cancelled: {
    label: "Cancelado",
    short: "Cancelado",
    desc: "Este pedido fue cancelado.",
    badge: "red",
    step: -1,
  },
};

/** Pasos que se muestran en la barra de seguimiento del cliente. */
export const TRACKING_STEPS = [
  { key: "pending", label: "Confirmado" },
  { key: "preparing", label: "En preparación" },
  { key: "ready", label: "Listo" },
  { key: "on_the_way", label: "En camino" },
  { key: "delivered", label: "Entregado" },
];

/** Acciones permitidas desde cada estado (las usa el panel de Pepe). */
const ACTIONS = {
  pending: [
    { to: "accepted", label: "Aceptar pedido", kind: "primary" },
    { to: "cancelled", label: "Rechazar", kind: "danger", confirm: true },
  ],
  accepted: [
    { to: "preparing", label: "Empezar preparación", kind: "primary" },
    { to: "cancelled", label: "Cancelar", kind: "danger", confirm: true },
  ],
  preparing: [
    { to: "ready", label: "Marcar listo", kind: "primary" },
    { to: "cancelled", label: "Cancelar", kind: "danger", confirm: true },
  ],
  ready: [
    { to: "on_the_way", label: "Iniciar entrega", kind: "primary" },
    { to: "cancelled", label: "Cancelar", kind: "danger", confirm: true },
  ],
  on_the_way: [{ to: "delivered", label: "Marcar entregado", kind: "primary" }],
  delivered: [],
  cancelled: [],
};

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/* ------------------------------------------------------------------ */
/* Datos de la tienda (semilla)                                        */
/* ------------------------------------------------------------------ */

const INC_POLLO = "Incluye arroz moro, vianda, ensalada, tostones y refresco.";
const INC_CERDO = "Incluye arroz congris, yuca con mojo, ensalada de estación y 1 pomo de aliño.";

function item(id, category, name, price, emoji, description, popular = false) {
  return {
    id,
    restaurantId: RESTAURANT_ID,
    category,
    name,
    description,
    price,
    emoji,
    popular,
    available: true,
  };
}

const PRODUCTS = [
  // Pollo asado al carbón
  item("pollo-5", "Pollo asado al carbón", "Pollo asado al carbón · 5 lb (5 pers.)", 55, "🍗", INC_POLLO, true),
  item("pollo-10", "Pollo asado al carbón", "Pollo asado al carbón · 10 lb (10 pers.)", 71, "🍗", INC_POLLO),
  item("pollo-15", "Pollo asado al carbón", "Pollo asado al carbón · 15 lb (15 pers.)", 87, "🍗", INC_POLLO),

  // Cocote, chuletas, costillas y cordero asado
  item(
    "costillas-5",
    "Cocote, costillas y cordero",
    "Cocote, chuletas, costillas y cordero asado · 5 pers.",
    62,
    "🍖",
    "5 lb crudo, 4 lb de arroz congris, 2 lb de vianda con mojo, ensalada mixta de estación, 15 tostones y 1 pomo de refresco (1.5 L).",
    true
  ),
  item(
    "costillas-10",
    "Cocote, costillas y cordero",
    "Cocote, chuletas, costillas y cordero asado · 10 pers.",
    86,
    "🍖",
    "10 lb crudo, 8 lb de arroz congris, 4 lb de vianda con mojo, ensalada mixta de estación, 30 tostones y 2 pomos de refresco (1.5 L)."
  ),

  // Pierna o paleta asada
  item(
    "pierna-12",
    "Pierna o paleta asada",
    "Pierna o paleta asada · 12 pers.",
    100,
    "🍖",
    "12–13 lb crudo, 8 lb de arroz congris, 4 lb de vianda con mojo, ensalada mixta de estación y 60 tostones.",
    true
  ),
  item(
    "pierna-15",
    "Pierna o paleta asada",
    "Pierna o paleta asada · 15 pers.",
    110,
    "🍖",
    "15–17 lb crudo, 8 lb de arroz congris, 4 lb de vianda con mojo, ensalada mixta de estación y 60 tostones."
  ),
  item(
    "pierna-20",
    "Pierna o paleta asada",
    "Pierna o paleta asada · 20 pers.",
    125,
    "🍖",
    "18–20 lb crudo, 12 lb de arroz congris, 6 lb de vianda con mojo, ensalada mixta de estación y 60 tostones."
  ),
  item(
    "pierna-25",
    "Pierna o paleta asada",
    "Pierna o paleta asada · 25 pers.",
    138,
    "🍖",
    "21–23 lb crudo, 12 lb de arroz congris, 6 lb de vianda con mojo, ensalada mixta de estación, 60 tostones y 60 frituras de malanga."
  ),

  // Cerdo asado
  item("cerdo-50", "Cerdo asado", "Cerdo asado · 50 lb (20 pers.)", 260, "🐖", INC_CERDO, true),
  item("cerdo-55", "Cerdo asado", "Cerdo asado · 55 lb (23 pers.)", 270, "🐖", INC_CERDO),
  item("cerdo-60", "Cerdo asado", "Cerdo asado · 60 lb (25 pers.)", 280, "🐖", INC_CERDO),
  item("cerdo-65", "Cerdo asado", "Cerdo asado · 65 lb (27 pers.)", 300, "🐖", INC_CERDO),
  item("cerdo-70", "Cerdo asado", "Cerdo asado · 70 lb (30 pers.)", 320, "🐖", INC_CERDO),
  item("cerdo-75", "Cerdo asado", "Cerdo asado · 75 lb (35 pers.)", 330, "🐖", INC_CERDO),
  item("cerdo-80", "Cerdo asado", "Cerdo asado · 80 lb (40 pers.)", 340, "🐖", INC_CERDO),
  item("cerdo-85", "Cerdo asado", "Cerdo asado · 85 lb (43 pers.)", 350, "🐖", INC_CERDO),
  item("cerdo-90", "Cerdo asado", "Cerdo asado · 90 lb (45 pers.)", 370, "🐖", INC_CERDO),
  item("cerdo-100", "Cerdo asado", "Cerdo asado · 100 lb (50 pers.)", 390, "🐖", INC_CERDO),
  item("cerdo-110", "Cerdo asado", "Cerdo asado · 110 lb (55 pers.)", 410, "🐖", INC_CERDO),
  item("cerdo-120", "Cerdo asado", "Cerdo asado · 120 lb (60 pers.)", 430, "🐖", INC_CERDO),
  item("cerdo-130", "Cerdo asado", "Cerdo asado · 130 lb (65 pers.)", 450, "🐖", INC_CERDO),
  item("cerdo-140", "Cerdo asado", "Cerdo asado · 140 lb (70 pers.)", 470, "🐖", INC_CERDO),
];

// Zonas de entrega y su costo de mensajería (según el anuncio de Pepe).
// Las zonas con costo adicional son Jaimanitas, Santa Fe, San Antonio de las
// Vegas, Marianao (de 114 en adelante), La Lisa, Bejucal, Calabazar y Boyeros.
const ZONE_GROUPS = {
  hFree: "La Habana · domicilio gratis",
  hCost: "La Habana · costo adicional",
  mFree: "Matanzas y Mayabeque · domicilio gratis",
  mCost: "Matanzas y Mayabeque · costo adicional",
};

function zone(id, name, fee, group, eta) {
  return { id, name, fee, group, eta };
}

const HAVANA_ETA = "45–90 min";
const REGION_ETA = "1–2 h";

const ZONES = [
  // Ciudad de La Habana: domicilio gratis
  zone("z1", "Playa (excepto Jaimanitas y Santa Fe)", 0, ZONE_GROUPS.hFree, HAVANA_ETA),
  zone("z2", "Plaza de la Revolución", 0, ZONE_GROUPS.hFree, HAVANA_ETA),
  zone("z3", "Centro Habana", 0, ZONE_GROUPS.hFree, HAVANA_ETA),
  zone("z4", "La Habana Vieja", 0, ZONE_GROUPS.hFree, HAVANA_ETA),
  zone("z5", "Regla", 0, ZONE_GROUPS.hFree, HAVANA_ETA),
  zone("z6", "La Habana del Este", 0, ZONE_GROUPS.hFree, HAVANA_ETA),
  zone("z7", "Guanabacoa", 0, ZONE_GROUPS.hFree, HAVANA_ETA),
  zone("z8", "San Miguel del Padrón", 0, ZONE_GROUPS.hFree, HAVANA_ETA),
  zone("z9", "Diez de Octubre", 0, ZONE_GROUPS.hFree, HAVANA_ETA),
  zone("z10", "Cerro", 0, ZONE_GROUPS.hFree, HAVANA_ETA),
  zone("z11", "Marianao (hasta calle 113)", 0, ZONE_GROUPS.hFree, HAVANA_ETA),
  zone("z12", "Arroyo Naranjo", 0, ZONE_GROUPS.hFree, HAVANA_ETA),
  zone("z13", "Cotorro", 0, ZONE_GROUPS.hFree, HAVANA_ETA),

  // La Habana: costo adicional
  zone("z14", "Jaimanitas", 30, ZONE_GROUPS.hCost, HAVANA_ETA),
  zone("z15", "Santa Fe", 30, ZONE_GROUPS.hCost, HAVANA_ETA),
  zone("z16", "Marianao (de 114 en adelante)", 20, ZONE_GROUPS.hCost, HAVANA_ETA),
  zone("z17", "La Lisa", 20, ZONE_GROUPS.hCost, HAVANA_ETA),
  zone("z18", "Boyeros", 20, ZONE_GROUPS.hCost, HAVANA_ETA),

  // Matanzas y Mayabeque: domicilio gratis
  zone("z19", "Ciudad de Matanzas", 0, ZONE_GROUPS.mFree, REGION_ETA),
  zone("z20", "Norte y Centro de Mayabeque", 0, ZONE_GROUPS.mFree, REGION_ETA),

  // Matanzas y Mayabeque: costo adicional
  zone("z21", "San Antonio de las Vegas", 30, ZONE_GROUPS.mCost, REGION_ETA),
  zone("z22", "Bejucal", 20, ZONE_GROUPS.mCost, REGION_ETA),
  zone("z23", "Calabazar", 20, ZONE_GROUPS.mCost, REGION_ETA),
];

/** Grupos de zonas en el orden en que se muestran. */
export const ZONE_GROUP_ORDER = Object.values(ZONE_GROUPS);

const seed = {
  restaurant: {
    id: RESTAURANT_ID,
    name: "El Rincón de Pepe",
    tagline: "Con sabor y cubanía",
    cuisine: "Comida criolla cubana · Asados y pollo al carbón",
    emoji: "🍖",
    // Número de teléfono o WhatsApp para pedidos. Déjalo vacío hasta tener el número real.
    phone: "",
    eta: "45–90 min",
    description:
      "Pollo asado al carbón, cocote, chuletas, costillas, cordero, pierna, paleta y cerdo asado para disfrutar en familia. Domicilio gratis en Ciudad de La Habana, Ciudad de Matanzas y el Norte y Centro de Mayabeque.",
    open: true,
  },
  products: PRODUCTS,
  zones: ZONES,
  // Cuenta de demostración. En producción usa un backend con contraseñas cifradas.
  users: [
    { id: "u-pepe", name: "Pepe", email: "pepe@rinconpepe.cu", password: "pepe123", role: "restaurant" },
  ],
  orders: [],
};

/* ------------------------------------------------------------------ */
/* Almacenamiento                                                      */
/* ------------------------------------------------------------------ */

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function readDB() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) {
      const db = JSON.parse(raw);
      if (db && db.restaurant && Array.isArray(db.products) && Array.isArray(db.orders)) return db;
    }
  } catch (error) {
    console.warn("Datos locales dañados. Se reinicia la demo.", error);
  }
  const fresh = clone(seed);
  localStorage.setItem(DB_KEY, JSON.stringify(fresh));
  return fresh;
}

function writeDB(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
  window.dispatchEvent(new CustomEvent("rinconpepe:changed"));
}

/** Escucha cambios hechos en esta pestaña y en otras pestañas. */
export function subscribe(callback) {
  const onChange = () => callback();
  const onStorage = (event) => {
    if (event.key === DB_KEY || event.key === null) callback();
  };
  window.addEventListener("rinconpepe:changed", onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener("rinconpepe:changed", onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/** Borra pedidos y restaura la semilla. */
export function resetDemoData() {
  writeDB(clone(seed));
}

/* ------------------------------------------------------------------ */
/* Consultas                                                           */
/* ------------------------------------------------------------------ */

export function getRestaurant() {
  return readDB().restaurant;
}

export function getProducts() {
  return readDB().products;
}

export function getZones() {
  return readDB().zones;
}

export function getZone(id) {
  return readDB().zones.find((zone) => zone.id === id) || null;
}

export function getOrders() {
  return readDB()
    .orders.slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function getOrderByCode(code) {
  const normalized = String(code || "").trim().toUpperCase();
  return readDB().orders.find((order) => order.code === normalized) || null;
}

/* ------------------------------------------------------------------ */
/* Pedidos                                                             */
/* ------------------------------------------------------------------ */

function newOrderCode(existingOrders) {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    let suffix = "";
    for (let i = 0; i < 6; i += 1) {
      suffix += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
    }
    const code = `RP-${suffix}`;
    if (!existingOrders.some((order) => order.code === code)) return code;
  }
  return `RP-${Date.now().toString(36).toUpperCase()}`;
}

/**
 * Crea un pedido validando todo en el "servidor" (aquí, en el navegador).
 * El precio final siempre se recalcula desde el catálogo.
 */
export function createOrder(payload) {
  const db = readDB();
  const restaurant = db.restaurant;
  if (!restaurant) throw new Error("La tienda no está disponible.");
  if (!restaurant.open) throw new Error("El Rincón de Pepe está cerrado en este momento.");

  // Idempotencia: evita pedidos duplicados si el usuario hace doble clic.
  if (payload.idempotencyKey) {
    const previous = db.orders.find((order) => order.idempotencyKey === payload.idempotencyKey);
    if (previous) return previous;
  }

  const items = Array.isArray(payload.items) ? payload.items : [];
  if (items.length === 0) throw new Error("Tu pedido está vacío.");

  const snapshotItems = [];
  for (const item of items) {
    const product = db.products.find((candidate) => candidate.id === item.productId);
    if (!product) throw new Error("Una de las ofertas ya no existe.");
    if (!product.available) throw new Error(`"${product.name}" no está disponible ahora.`);
    const qty = Number(item.qty);
    if (!Number.isInteger(qty) || qty < 1 || qty > 20) {
      throw new Error("Cantidad de producto inválida.");
    }
    snapshotItems.push({
      productId: product.id,
      name: product.name,
      emoji: product.emoji,
      price: product.price,
      qty,
    });
  }

  const customer = payload.customer || {};
  const name = String(customer.name || "").trim();
  const phone = String(customer.phone || "").trim();
  const address = String(customer.address || "").trim();
  const notes = String(customer.notes || "").trim().slice(0, 200);

  if (name.length < 2) throw new Error("Escribe tu nombre completo.");
  if (phone.replace(/\D/g, "").length < 7) throw new Error("Escribe un teléfono válido.");
  if (address.length < 6) throw new Error("Escribe una dirección completa.");

  const zone = db.zones.find((item) => item.id === customer.zoneId);
  if (!zone) throw new Error("Selecciona tu municipio o zona de entrega.");

  const paymentMethod = payload.paymentMethod;
  if (!["online", "cash"].includes(paymentMethod)) {
    throw new Error("Selecciona un método de pago.");
  }

  const subtotal = snapshotItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const deliveryFee = zone.fee;
  const total = subtotal + deliveryFee;

  const now = new Date().toISOString();
  const order = {
    id: crypto.randomUUID ? crypto.randomUUID() : `order-${Date.now()}`,
    code: newOrderCode(db.orders),
    idempotencyKey: payload.idempotencyKey || null,
    customer: { name, phone, address, zoneId: zone.id, zoneName: zone.name, zoneEta: zone.eta, notes },
    items: snapshotItems,
    pricing: { subtotal, deliveryFee, total },
    paymentMethod,
    // Pago simulado: en línea se aprueba al instante; en efectivo queda pendiente.
    paymentStatus: paymentMethod === "online" ? "paid" : "pending",
    status: "pending",
    createdAt: now,
    updatedAt: now,
    timeline: [
      {
        at: now,
        status: "pending",
        label: "Pedido creado",
        by: "Cliente",
      },
    ],
  };

  db.orders.push(order);
  writeDB(db);
  return order;
}

/** Acciones disponibles para un pedido según su estado. */
export function getActions(order) {
  return (ACTIONS[order.status] || []).map((action) => ({ ...action }));
}

/** Cambia el estado de un pedido. Lanza un error si la transición no es válida. */
export function updateOrderStatus(code, nextStatus, actor) {
  const db = readDB();
  const order = db.orders.find((item) => item.code === String(code).toUpperCase());
  if (!order) throw new Error("Pedido no encontrado.");

  const allowed = (ACTIONS[order.status] || []).some((action) => action.to === nextStatus);
  if (!allowed) throw new Error("Ese cambio de estado no está permitido.");

  const now = new Date().toISOString();
  order.status = nextStatus;
  order.updatedAt = now;

  if (nextStatus === "delivered" && order.paymentMethod === "cash") {
    order.paymentStatus = "paid";
  }
  if (nextStatus === "cancelled" && order.paymentStatus === "paid") {
    order.paymentStatus = "refunded";
  }

  order.timeline.push({
    at: now,
    status: nextStatus,
    label: STATUS_META[nextStatus].label,
    by: actor?.name || "Sistema",
  });

  writeDB(db);
  return order;
}

/** Activa o desactiva una oferta del menú. */
export function setProductAvailability(productId, available) {
  const db = readDB();
  const product = db.products.find((item) => item.id === productId);
  if (!product) throw new Error("Producto no encontrado.");
  product.available = Boolean(available);
  writeDB(db);
  return product;
}

/* ------------------------------------------------------------------ */
/* Sesión (demostración)                                               */
/* ------------------------------------------------------------------ */

export function login(email, password) {
  const db = readDB();
  const user = db.users.find(
    (candidate) =>
      candidate.email.toLowerCase() === String(email || "").trim().toLowerCase() &&
      candidate.password === password
  );
  if (!user) throw new Error("Correo o contraseña incorrectos.");
  const session = {
    userId: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export function getUsers() {
  return readDB().users;
}

export function getSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
  } catch {
    return null;
  }
}

export function logout() {
  localStorage.removeItem(SESSION_KEY);
}
