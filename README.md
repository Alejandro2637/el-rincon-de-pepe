# El Rincón de Pepe — Tienda de comidas a domicilio (HTML5, CSS y JavaScript)

Sitio de un solo restaurante: **El Rincón de Pepe**, comida criolla cubana a domicilio en La Habana.
Hecho solo con HTML5, CSS y JavaScript puro (módulos ES). No necesita instalación ni build.
Los datos se guardan en `localStorage` del navegador.

## Cómo ejecutarlo

Los módulos ES necesitan un servidor local (no abras los archivos con `file://`):

```bash
python3 -m http.server 3003 --bind 0.0.0.0
```

Luego abre `http://localhost:3003`.

## Qué incluye

- **Portada (`index.html`)**: presentación de Pepe, cobertura (zonas gratis y zonas con costo adicional) y el menú completo con pestañas por categoría, carrito lateral y barra de pago en móvil.
- **Checkout (`checkout.html`)**: datos de entrega, municipio o zona (con su costo de mensajería), pago en línea simulado o efectivo al recibir. Recalcula los precios desde el catálogo y evita pedidos duplicados con una clave de idempotencia.
- **Seguimiento (`pedido.html?code=...`)**: barra de progreso, totales, entrega e historial. Se actualiza en vivo entre pestañas.
- **Login (`login.html`)**: sesión de demostración del dueño.
- **Panel de Pepe (`panel.html`)**: pedidos activos e históricos, cambio de estados (aceptar, preparar, listo, iniciar entrega, entregado, cancelar), pausar ofertas del menú, ventas, ticket promedio y botón para reiniciar la demo.

## Cuenta de demostración

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Dueño (Pepe) | `pepe@rinconpepe.cu` | `pepe123` |

### Recorrido de prueba

1. En la portada agrega ofertas al pedido y ve a pagar.
2. Completa los datos, elige tu municipio y confirma. Llegarás al seguimiento con un código `RP-...`.
3. En otra pestaña entra como Pepe y avanza el pedido.
4. Vuelve a la pestaña del seguimiento: el estado cambió sin recargar.

## Estructura

```
index.html, checkout.html, pedido.html, login.html, panel.html
css/styles.css            Estilos (variables, componentes, responsive)
js/db.js                  "Backend" local: menú, municipios, pedidos, estados, sesión
js/cart.js                Carrito persistente
js/ui.js                  Encabezado, pie, formato de moneda (USD), avisos, sesión
js/order-card.js          Tarjeta de pedido del panel
js/store.js, checkout.js, order.js, login.js, panel.js
favicon.svg
```

## Reglas de negocio implementadas

- **Precios en USD**: total = subtotal del menú + envío de la zona.
- **Zonas de entrega (mensajería de cerdos enteros)**: transporte gratis a Ciudad de La Habana (excepto las zonas con costo), Ciudad de Matanzas y Norte y Centro de Mayabeque. Costo adicional: Jaimanitas $30, Santa Fe $30, San Antonio de las Vegas $30, Marianao (de 114 en adelante) $20, La Lisa $20, Bejucal $20, Calabazar $20 y Boyeros $20.
- **Estados**: `pending → accepted → preparing → ready → on_the_way → delivered`. Cancelación permitida hasta `ready`.
- **Pago**: en línea se marca pagado al instante (simulado); en efectivo queda pendiente hasta `delivered`. Si se cancela un pedido pagado, pasa a reembolsado.

## Menú (tomado del anuncio de Pepe)

- **Pollo asado al carbón** (arroz moro, vianda, ensalada, tostones y refresco): 5 lb / 5 pers. $55 · 10 lb / 10 pers. $71 · 15 lb / 15 pers. $87.
- **Cocote, chuletas, costillas y cordero asado**: 5 pers. $62 · 10 pers. $86.
- **Pierna o paleta asada**: 12 pers. $100 · 15 pers. $110 · 20 pers. $125 · 25 pers. $138.
- **Cerdo asado** (arroz congris, yuca con mojo, ensalada de estación y 1 pomo de aliño): de 50 lb / 20 pers. ($260) a 140 lb / 70 pers. ($470).

## Límites de esta demo (siguientes pasos)

- Los datos y el login viven en el navegador: no hay backend real ni contraseñas seguras. El siguiente paso es mover `js/db.js` a una API con base de datos real.
- El pago en línea es simulado. Falta integrar una pasarela de pago con webhooks firmados.
- No hay número de teléfono ni WhatsApp configurado: cuando lo tengas, ponlo en `restaurant.phone` dentro de `js/db.js` y se puede mostrar en la portada.
- No hay mapas, rastreo GPS ni notificaciones todavía.
