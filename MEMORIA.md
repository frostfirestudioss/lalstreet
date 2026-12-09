# MEMORIA

## 2026-11-19 — Arquitectura web/PWA
- La tienda es estática: `index.html`, `css/estilos.css`, `js/lal-data.js`, `js/lal-ui.js`, `js/lal-pages.js`, `js/app.js`. No hay backend ni APK.
- La persistencia es local: IndexedDB con espejo en `localStorage`. `VERSION = 3` y `LS_DB = 'lal_db_v3'`; `reiniciarDemo()` restaura los datos de ejemplo.
- Pagos, correos, logística y TPV son demostrativos. No guardar tokens ni claves en el navegador; las integraciones guardan solo URLs configurables y una cola de eventos.

## 2026-11-19 — Logística y tienda física
- El checkout permite envío a domicilio o recogida en tienda. Recogida desactiva gastos de envío, descuenta stock de la tienda, crea reserva y código `REC-`.
- Los pedidos de domicilio generan shipment con tracking `TRK-`, notificación en `outbox` y evento en `integrationQueue`.
- Devoluciones y cambios quedan en `devoluciones`, con estados `solicitada`, `recibida`, `revisada` y `resuelta`.
- Panel admin añade pestañas `LOGÍSTICA`, `TIENDAS` y `DEVOLUCIONES`: endpoints, cola, importación de stock, tracking, reservas, stock por tienda y ventas POS.

## 2026-11-19 — Idiomas, monedas, QR y seguridad
- `js/lal-intl.js` gestiona ES/EN con registro preparado para más idiomas, selector arriba, monedas EUR/USD/GBP y metadatos SEO (título, descripción, canonical y JSON-LD).
- `js/lal-qr.js` genera QR localmente sin librerías ni servicios externos; los QR de producto abren `#producto=<id>` y están en ficha de producto y admin.
- La privacidad añade consentimiento, exportación y borrado de datos, cambio de contraseña con huella local y aviso claro de límites demo.
- La pasarela es configurable por URL pero no guarda datos bancarios: solo crea una sesión `pay_` y un evento en la cola.
- Admin añade `VENTAS` con separación online/tienda, ventas por establecimiento y sesiones de pago; resumen muestra stock online/tiendas y última sincronización.

## 2026-11-19 — Portada visual
- La portada usa `imagenes/portada-lal.svg` (negro, plata y rojo), tipografía cromada, halo/borrones, viñeta, esquinas de encuadre y un módulo dinámico con próximo drop, cuenta atrás y dos prendas destacadas.
- El módulo se genera en `renderPortada()` dentro de `js/lal-ui.js`; mantiene los contadores con `actualizarCuentas()` y respeta ES/EN y el selector de moneda.

## 2026-11-19 — Icono web
- El favicon, el icono PWA y el apple-touch-icon se generan desde `adjuntos/182157.png` (fondo claro y logo centrado): `imagenes/favicon.ico`, `favicon.png`, `icono-192.png`, `icono-512.png` y `apple-touch-icon.png`.

## 2026-11-19 — Verificación
- `node --check` pasa en los seis archivos JS.
- Smoke tests con DOM falso: paneles generales, flujo logístico, extras (idioma, moneda, QR, privacidad, ventas) y portada dinámica OK.
- `revisar_web` no está disponible en este entorno; ejecutarlo cuando exista antes de dar por cerrado el cambio.

## 2026-11-21 — Contacto, escalado y PWA
- Correo de contacto clicable: `laloficial01@gmail.com` en pie y menú; panel `LEGAL` con aviso legal, privacidad, términos, devoluciones y contacto.
- Catálogo con paginación de 12 prendas (`estado.pagina`, `estado.tamanoPagina`) y botón `CARGAR MÁS`; se reinicia al cambiar filtros o navegar.
- Admin → `PRODUCTOS` → `IMPORTAR CSV` usa `L.importarProductosCSV(texto)`: columnas `nombre,precio,...` y valores multiples separados por `|` en tallas, colores, stock y fotos.
- `sw.js` da cache offline de la shell y fallback a `index.html`; solo se registra en http/https. `robots.txt` está en la raíz y el workflow de Pages genera `sitemap.xml` con la URL real del repositorio.
- Pruebas en el repo: `npm test` ejecuta `tests/smoke.js`. CI en `.github/workflows/test.yml` y publicación en `.github/workflows/deploy.yml` (sin dominio propio todavía).
- Backend real, auth real, pagos reales, correos y DB remota siguen pendientes: requieren elegir tipo de proyecto o crear uno aparte y credenciales; esta web sigue siendo estática.
- Verificación 2026-11-21: `node --check` en siete JS + `npm test` OK; 18 recursos sin faltas, CSS 398/398, SVG/manifest/sitemap OK; `revisar_web` sigue sin estar disponible.

## 2026-11-21 — Primer producto real del primer drop
- `p00` LaL VOLTAGE PUFFER: 89,99 €, drop `d01` (Chrome Noir 01), descripción exacta del usuario, colores turquesa/fucsia/cromado y stock demo S:4 M:6 L:4 XL:2.
- Fotos optimizadas desde `adjuntos/183727.png` y `adjuntos/183726.png` a `imagenes/productos/lal-voltage-puffer-delantera.png` y `...-trasera.png` (1200x900, ~326/343 KB). Corregido el 2026-11-21: `183726` es la delantera y `183727` la trasera.
- La ficha etiqueta `DELANTERA`/`TRASERA`, permite tocar la foto para ampliar y alternar entre vistas con flechas y botones; `normaliza()` inyecta `p00` en guardados antiguos sin borrar cambios.
- Verificación 2026-11-21: `npm test` incluye p00, fotos, etiquetas y zoom; CSS 406/406.

## 2026-11-21 — Segundo producto real
- `p25` LaL 11:11: 49,99 €, drop `d01`, descripción exacta del usuario, colores negro/gris/plata y stock demo XS:6 S:10 M:8 L:5 XL:3.
- Fotos optimizadas desde `adjuntos/183728.png` y `adjuntos/183729.png` a `imagenes/productos/lal-11-11-vista-1.png` y `...-vista-2.png` (1200x1097, ~358/371 KB).
- Etiquetas `VISTA 1`/`VISTA 2` neutras hasta que el usuario diga cuál es delantera y cuál trasera; la ficha ya permite zoom y alternar entre ambas.
- `normaliza()` inyecta `p00`, `p25`, `p26` y `p27` en guardados antiguos sin borrar cambios.

## 2026-11-21 — Tercer producto real
- `p26` LAL Voltage Storm: 79,99 €, drop `d01`, descripción exacta del usuario, colores verde/blanco/negro/cromado y stock demo S:4 M:6 L:4 XL:2.
- Fotos optimizadas desde `adjuntos/183742.png` y `adjuntos/183741.png` a `imagenes/productos/lal-voltage-storm-vista-1.png` (1200x1097, ~435 KB) y `...-vista-2.png` (1097x1200, ~468 KB).
- Etiquetas `VISTA 1`/`VISTA 2` neutras hasta que el usuario diga cuál es delantera y cuál trasera; la ficha ya permite zoom y alternar entre ambas.

## 2026-11-21 — Cuarto producto real
- `p27` LaL Black Chrome Puffer: 99,99 €, drop `d01`, descripción exacta del usuario, colores negro/cromado/gris y stock demo S:3 M:5 L:4 XL:2.
- Fotos optimizadas desde `adjuntos/183756.png` y `adjuntos/183755.png` a `imagenes/productos/lal-black-chrome-puffer-vista-1.png` (1200x1097, ~488 KB) y `...-vista-2.png` (1156x1200, ~387 KB).
- Etiquetas `VISTA 1`/`VISTA 2` neutras hasta que el usuario diga cuál es delantera y cuál trasera; la ficha ya permite zoom y alternar entre ambas.
- Verificación 2026-11-21: `node --check` y `npm test` OK para `p00`, `p25`, `p26` y `p27`; CSS 406/406, recursos 12/12, `revisar_web` sigue sin estar disponible.

## 2026-11-21 — Quinto producto real
- `p28` LaL – Midnight Chain Bag: 34,99 €, drop `d01`, descripción completa del usuario con viñetas convertidas en texto, categoría `ACCESORIOS`, colores negro/plata/cromado y stock demo `ÚNICA:12`.
- Foto optimizada desde `adjuntos/183762.png` a `imagenes/productos/lal-midnight-chain-bag.png` (1200x800, ~181 KB); una sola imagen, sin etiquetas delanteras/traseras.
- Verificación 2026-11-21: `node --check` y `npm test` OK para `p00`, `p25`, `p26`, `p27` y `p28`.

## 2026-11-21 — Sexto producto real
- `p29` LaL — PINK VENOM BAGGY: 49,90 €, drop `d01`, descripción exacta del usuario, categoría `PANTALONES`, colores azul lavado/fucsia/negro y stock demo XS:4 S:8 M:10 L:6 XL:3.
- Fotos optimizadas desde `adjuntos/183768.png` y `adjuntos/183763.png` a `imagenes/productos/lal-pink-venom-baggy-vista-1.png` (1000x1200, ~534 KB) y `...-vista-2.png` (1000x1200, ~516 KB).
- Etiquetas `VISTA 1`/`VISTA 2` neutras hasta que el usuario diga cuál es delantera y cuál trasera; la ficha ya permite zoom y alternar entre ambas.

## 2026-11-21 — Séptimo y octavo productos reales
- `p30` LaL — PINK ANGEL SET: 79,90 €, drop `d01`, descripción exacta del usuario, categoría `CONJUNTOS`, colores rosa/negro/blanco y stock demo XS:3 S:6 M:8 L:5 XL:2.
- Cuatro fotos optimizadas desde `adjuntos/183776.png`, `183771.png`, `183774.png` y `183777.png` a `imagenes/productos/lal-pink-angel-set-vista-1..4.png` (579/236/452/244 KB); etiquetas `VISTA 1` a `VISTA 4` hasta que el usuario indique el orden.
- `p31` Cinturón LaL Silver: 19,99 €, drop `d01`, descripción exacta del usuario, categoría `ACCESORIOS`, colores negro/plata y stock demo `ÚNICA:20`.
- Foto optimizada desde `adjuntos/183780.png` a `imagenes/productos/cinturon-lal-silver.png` (1200x400, ~162 KB); una sola imagen sin etiquetas delanteras/traseras.

## 2026-11-21 — Noveno producto real
- `p32` Ice Flame Hoodie: 119,99 €, drop `d01`, descripción exacta del usuario, categoría `SUDADERAS`, colores negro/plata/blanco y stock demo XS:3 S:6 M:8 L:5 XL:2.
- Fotos optimizadas desde `adjuntos/183783.png` y `adjuntos/183784.png` a `imagenes/productos/ice-flame-hoodie-vista-1.png` (1150x1200, ~734 KB) y `...-vista-2.png` (1045x1200, ~755 KB).
- Etiquetas `VISTA 1`/`VISTA 2` neutras hasta que el usuario diga cuál es delantera y cuál trasera; la ficha ya permite zoom y alternar entre ambas.

## 2026-11-21 — Décimo producto real
- `p33` Shadow Vision LaL: 39,99 €, drop `d01`, descripción exacta del usuario, categoría `ACCESORIOS`, colores negro/plata y stock demo `ÚNICA:25`.
- Foto optimizada desde `adjuntos/183790.png` a `imagenes/productos/shadow-vision-lal.png` (1200x800, ~227 KB); una sola imagen sin etiquetas delanteras/traseras.

## 2026-11-21 — Undécimo producto real
- `p34` LaL DIAMOND TOP: 29,95 €, drop `d01`, descripción exacta del usuario, categoría `TOPS`, colores negro/plata y stock demo XS:4 S:8 M:6 L:3.
- Foto optimizada desde `adjuntos/183814.png` a `imagenes/productos/lal-diamond-top.png` (1200x800, ~134 KB); una sola imagen sin etiquetas delanteras/traseras.

## 2026-11-21 — Duodécimo producto real
- `p35` LaL CHROME BAG: 24,95 €, drop `d01`, descripción exacta del usuario, categoría `ACCESORIOS`, colores negro/cromado y stock demo `ÚNICA:18`.
- Foto optimizada desde `adjuntos/183819.png` a `imagenes/productos/lal-chrome-bag.png` (1200x1097, ~414 KB); una sola imagen sin etiquetas delanteras/traseras.

## 2026-11-21 — Productos trece, catorce y quince
- `p36` LaL ICE: 69,99 €, drop `d01`, descripción exacta del usuario, categoría `ZAPATILLAS`, colores blanco/plata y stock demo S:4 M:8 L:6 XL:3.
- `p37` LaL Angel y `p38` LaL Venom: 69,99 € cada una, drop `d01`, descripción del usuario, categoría `ZAPATILLAS`, colores blanco/negro y negro/plata respectivamente, stock demo S:4 M:7 L:5 XL:2.
- Fotos optimizadas: ICE desde `adjuntos/183806.png` y `183805.png` a `imagenes/productos/lal-ice-vista-1.png` (1200x800, ~305 KB) y `...-vista-2.png` (~252 KB); Angel/Venom desde `adjuntos/183794.png` y `183795.png` a `imagenes/productos/lal-angel-venom-vista-1.png` (~266 KB) y `...-vista-2.png` (~420 KB).
- Etiquetas `VISTA 1`/`VISTA 2` neutras en los tres productos; las dos fotos de Angel/Venom se comparten hasta que el usuario indique cuál corresponde a cada color.

## 2026-11-21 — Ajuste de precio
- `p25` LaL 11:11: precio cambiado de 49,99 € a 12,20 € en la semilla; `normaliza()` actualiza guardados antiguos mediante la migración única `precioP25`.
- Prueba añadida para verificar el precio nuevo y la migración en datos guardados.

## 2026-11-21 — Catálogo visible tras actualizar caché
- La vista previa servía JS antiguo desde `lal-cache-v1`; los datos ya tenían 39 productos, incluidos todos los reales.
- `sw.js` pasa a `lal-cache-v2`, usa network-first para assets y `index.html` carga CSS/JS con `?v=2` para forzar la versión nueva.

## 2026-11-21 — Foto de LaL Angel
- «La otra foto» se interpretó como la segunda: `p37` LaL Angel usa `lal-angel-venom-vista-2.png` y `p38` LaL Venom usa `lal-angel-venom-vista-1.png`, una vista cada una.
- `normaliza()` migra guardados antiguos con `fotosAngelVenom`; caché PWA y assets suben a v3.
- Este modelo no puede ver imágenes: si el usuario corrige la asignación, cambiar las dos rutas en `js/lal-data.js`.

## 2026-11-21 — Apartado Plugins LaL
- Añadido apartado «Plugins La L» en la home con la descripción de `LA L STUDIO – VOCAL PROCESSOR`, CTA y `39,99 €`.
- Prueba añadida para verificar el apartado.
- CTA del apartado Plugins LaL enlaza a la compra de LA L STUDIO: `https://buy.stripe.com/5kQ00iairerZ0fh9ON63K0o`.
- El botón del apartado enlaza a `#homePlugins` para localizarlo fácilmente.
- Se añadió navegación con teclado para el zoom: `ArrowLeft` y `ArrowRight` cambian la foto.
- 2026-12-08: El botón de menú (3 rayas) no abría al tocar el SVG; el handler de clicks usa `closest('#menuBtn/#cartBtn/#searchBtn/#searchClose')` para capturar clics en hijos.
- 2026-12-08: Botón ADMIN visible en el menú lateral (3 rayas); se ocultó solo en navegación inferior para no exponerlo a clientes.
- 2026-12-08: Campos de contraseña con botón VER/OCULTAR (login, admin y cambio de contraseña); hash admin verificado para `Soylanuevaz1098*` (`f64e3c4a`).
- 2026-12-08: Admin productos rediseñado en tarjetas con imagen lateral y estado; se retiraron textos visibles de demo/simulación en checkout, legal, privacidad y ajustes.
- 2026-12-08: Menú lateral (3 rayas) incluye acceso a PLUGINS que navega a inicio y hace scroll a `#homePlugins`.
- 2026-12-08: Icono de LAL Coins en cabecera cambiado a imagen `imagenes/coin-lal.png` (origen `adjuntos/188641.png`).
- 2026-12-08: Icono de coin con animación CSS de giro y brillo en cabecera.
- 2026-12-08: Portada con foto adjunta a pantalla grande como fondo de inicio (`imagenes/fondo-inicio.jpg`, optimizada desde `adjuntos/188646.png`); titular cambiado a `NO ES MODA. ES IDENTIDAD.`
- 2026-12-08: Portada aclarada (más brillo/menos velo) y retirada la frase de copy bajo el titular.
- 2026-12-08: Foto de portada más clara y menos encuadrada (sin zoom, brightness 1.12, velo suavizado).
- 2026-12-08: Portada aún más clara y menos cerca (brightness 1.32, sin zoom/animación, velo mínimo); caché/asset v4.
- 2026-12-08: Titular de portada más pequeño y alineado a la izquierda.
- 2026-12-08: Botones cromados (`.boton.principal`) con reflejo/brillo animado.
- 2026-12-08: Apartado Plugins movido a vista propia (`data-panel="plugins"`) accesible solo desde el menú de 3 rayas; quitado de la home; caché/assets v5.
- 2026-12-08: Titular de portada en tono rosa neón (menos blanco); caché/assets v6.
- 2026-12-08: Sellos inferiores de portada más blancos/legibles; caché/assets v7.
- 2026-12-08: Titular de portada con borde negro fino en letras; caché/assets v8.
- 2026-12-08: Sellos con rombo rojo con borde negro más marcado en texto; caché/assets v9.
- 2026-12-08: Sello redondo de portada reemplazado por logo (`imagenes/sello-lal.png`, origen `adjuntos/188617.png`); caché/assets v10.
- 2026-12-08: Sello de portada con reflejo tipo destello diagonal y brillo de cristal; caché/assets v11.
- 2026-12-08: Sello redondo de portada eliminado por decisión visual; caché/assets v12.
- 2026-12-08: Datos iniciales sin pedidos/envíos/fulfillment (sin ingresos demo) y tiendas ajustadas a Madrid, Barcelona y San Sebastián de los Reyes (quitada Valencia); migración `limpiezaPedidosTiendas20261208`; caché/assets v13.
- 2026-12-08: Admin pide seleccionar tienda al entrar (Madrid/Barcelona/San Sebastián de los Reyes) y muestra panel/jornada por tienda con actividad diaria; caché/assets v14.
- 2026-12-08: Envío gratis a partir de 50 € (antes 150 €) en cálculo y textos visibles; caché/assets v15.
- 2026-12-08: Apartado Próximo Drop rediseñado más moderno (cuenta atrás con estilo vivo, pulso en segundos y animación al cambiar); caché/assets v16.
- 2026-12-08: Categorías con iconos SVG por tipo en home/tienda y estilo de chips más moderno; caché/assets v17.
- 2026-12-08: Iconos de categorías redibujados más modernos (SVG más limpio) y badge con acabado más premium; caché/assets v18.
- 2026-12-08: Admin puede editar cada drop (nombre/fecha-hora/descripción/VIP) con calendario datetime-local; la cuenta atrás usa esa fecha; caché/assets v19.
- 2026-12-08: Módulo “Próximo drop” de portada rediseñado premium (negro/humo rojo, borde cromo-rojo, título metálico, contador compacto 4 bloques, botón cromado) sin cambiar su tamaño/posición; caché/assets v20.
- 2026-12-08: Botón “Ver colección” de drops bloqueado hasta que termine la cuenta atrás (portada/listado/admin) y se desbloquea al llegar a cero; caché/assets v21.
- 2026-12-08: Refresh visual global más moderno (fondo con glow, topbar/drawers glass, tarjetas/productos/banners/forms redondeados, bottom nav flotante, sombras suaves) sin cambiar estructura/funciones; caché/assets v22.
- 2026-12-08: Capa de animación cinematográfica (js/lal-motion.js): hero con entrada escalonada/parallax, reveal al hacer scroll (IntersectionObserver), stagger en grids, hover premium en cards/botones y soporte prefers-reduced-motion; caché/assets v23.
- 2026-12-08: Motion ampliado en toda la web (hero parallax+contenido, reveal por sección con stagger en productos/drops/lookbook/filtros/admin/perfil/footer, zoom/hover profundo en cards y looks, transiciones premium de botones/paneles) manteniendo funciones; caché/assets v24.
- 2026-12-08: Home con narrativa editorial añadida (manifiesto visual + bloque comunidad/identidad) y footer premium reorganizado; motion aplicado también a esas secciones; caché/assets v25.
- 2026-12-08: Ajuste móvil UX (drops en carrusel horizontal swipe, look cards más altas, manifiesto/editorial/comunidad responsive) sin tocar lógica de tienda; caché/assets v26.
- 2026-12-08: Motion seguro por clase `.motion-on` (sin ocultar contenido si JS falla), transición suave al cambiar de vista y footer con ADMIN/contacto conservado; caché/assets v27.
- 2026-12-08: Pulido motion/UX: transición de vista conectada, crossfade foto secundaria en tarjetas producto, pop badge carrito al cambiar cantidad, hover suave galería detalle; caché/assets v28.
- 2026-12-08: Moneda cabecera al pulsar: animación grande con giros/zoom y apertura de Perfil > LaL Coins con hero de saldo; caché/assets v29.
- 2026-12-08: Sonido al pulsar la moneda cabecera (`adjuntos/freesound_community-badge-coin-win-14675.mp3`) precacheado en SW; caché/assets v30.
- 2026-12-08: Animación de moneda al pulsar más lenta (1.9s, menos giros) y navegación a Coins retrasada; caché/assets v31.
- 2026-12-08: Animación moneda aún más visible/lenta (3s, mantiene tamaño grande girando antes de desaparecer); caché/assets v32.
- 2026-12-08: Tallas por categoría: calzado (ZAPATILLAS) usa numeración EU 36–45 y ropa XS–XL; stock/carrito/pedido/admin/guía de tallas y migración de datos antiguos de zapatillas adaptados; caché/assets v33.
- 2026-12-08: Fidelización coins: +5 bienvenida al registrarse (1 sola vez), +1 coin por compra completada (VIP +2) al marcar entregada, canje hasta 20% de la cesta, saldo/movimientos (fecha/desc) en perfil, sin duplicar por refs; caché/assets v34.
- 2026-12-08: Ajuste coins: recompensa se aplica al completar/entregar (1 normal / 2 VIP) una sola vez por pedido (ref), canje limitado al 20% de la cesta; caché/assets v35.
- 2026-12-08: Admin por defecto con 5 coins (no 800) y migración del admin antiguo 800->5 si no tenía historial; caché/assets v36.

## 2026-12-08 — Admin panel autenticado
- Back office privado con login admin (`Lau101298`) y hash FNV-1a (`f64e3c4a`) para `Soylanuevaz1098*`; sesión admin y render protegido.
- Admin puede publicar/ocultar productos (`publicado`) y el catálogo respeta ese estado.
- Admin puede crear/editar categorías; eliminar sigue sin productos asociados.
- 2026-12-08: Registro con verificación SMS real obligatoria (teléfono + prefijo, código 6 dígitos, caduca 5 min, 5 intentos, reenvío limitado/rate limit, sin mostrar código). Cuenta/coins de bienvenida (+5) solo tras verificar; bloquea teléfono verificado duplicado. Proveedor configurable en Admin>Ajustes: Firebase Phone Auth o endpoint propio Twilio/backend (sin simular). Caché/assets v37.
- 2026-12-08: Fix admin productos: al borrar se guarda `deletedProductIds` y la normalización no vuelve a resembrar prendas eliminadas; botón GUARDAR en Administración>Productos fuerza persistencia/refresh. Caché/assets v38.
- 2026-12-08: Personal/fichaje: 5 usuarios staff US1-US5 (pass US*) para 3 tiendas, login con tienda+modo (Tienda/Caja con lector QR o Almacén para stock), fichajes guardados y cambio de modo/cierre. Acceso desde menú/pie como "Personal / Fichaje". Caché/assets v39.
- 2026-12-08: Precios base por categoría aplicados (camisetas 16,99; sudaderas 29,99; pantalones 24,99; gorras 12,99; chaquetas 39,99; accesorios 9,99) con migración `preciosCategoria20261209` para datos guardados; p17 movida a GORRAS (+icono). Caché/assets v40.
- 2026-12-08: Precios calzado por categoría (ZAPATILLAS 34,99; BOTINES 39,99; BOTAS ALTAS 49,99) con migración `preciosCalzado20261209`; añadidas categorías BOTINES/BOTAS ALTAS (+iconos, tallas numéricas). Caché/assets v41.
- 2026-12-08: Precios base categorías nuevas (Ropa interior 12,99; Calcetines 6,99; Mochilas 24,99; Bolsos 9,99; Vestidos 29,99; Faldas 19,99; Shorts 19,99; Leggings 19,99) + categorías/iconos/tallas ÚNICA para mochilas/bolsos; migración `preciosCategorias20261209b`. Caché/assets v42.
- 2026-12-08: Precios/categorías nuevas (Bikinis 19,99; Calzoncillos 7,99; Braguitas 7,99; Tangas 7,99; Bañadores 19,99) + iconos y migración `preciosCategorias20261209c`. Caché/assets v43.
- 2026-12-08: Precios/categorías pañuelos (Pequeños 6,99; Pelo 8,99; Grandes 12,99; Bandanas 7,99; Foulard 14,99) + iconos, talla ÚNICA y migración `preciosCategorias20261209d`. Caché/assets v44.
- 2026-12-08: Iconos de categorías rediseñados a estilo 3D cromado con glow rojo (SVG con gradientes/filtro `#lalIcon3d` en `index.html`, iconos por categoría en `js/lal-ui.js`, tarjetas negras premium en `css/estilos.css`). Caché/assets v45.
- 2026-12-08: Icono de categoría CAMISETAS usa la imagen adjunta `adjuntos/188718.png` (precached en SW); resto de categorías mantienen SVG cromado 3D. Caché/assets v46.
- 2026-12-08: Icono de categoría SUDADERAS usa imagen adjunta `adjuntos/188720.png` (precached en SW); CAMISETAS mantiene `188718.png`. Caché/assets v47.
- 2026-12-08: Iconos-imagen de CAMISETAS/SUDADERAS agrandados para llenar el botón (cover, aspecto cuadrado, sin padding). Caché/assets v49.
- 2026-12-08: Ajuste iconos-imagen CAMISETAS/SUDADERAS: rellenan el cuadrado (cover) pero mantienen tamaño normal del botón (48px, 30px en compacto). Caché/assets v50.
- 2026-12-08: Icono de categoría CHAQUETAS usa imagen adjunta `adjuntos/188722.png` (precached en SW). Caché/assets v51.
- 2026-12-08: Icono de categoría PANTALONES usa imagen adjunta `adjuntos/188725.png` (precached en SW). Caché/assets v52.
- 2026-12-08: Icono de categoría GORRAS usa imagen adjunta `adjuntos/188727.png` (precached en SW). Caché/assets v53.
- 2026-12-08: Icono de categoría TOPS usa imagen adjunta `adjuntos/188729.png` (precached en SW). Caché/assets v54.
- 2026-12-08: Icono de categoría CONJUNTOS usa imagen adjunta `adjuntos/188740.png` (precached en SW). Caché/assets v55.
- 2026-12-08: Icono de categoría ACCESORIOS usa imagen adjunta `adjuntos/188741.png` (precached en SW). Caché/assets v56.
- 2026-12-08: Icono de ACCESORIOS corregido a `adjuntos/188742.png` (reemplaza 188741). Caché/assets v57.
- 2026-12-08: Icono de categoría ZAPATILLAS usa imagen adjunta `adjuntos/188744.png` (precached en SW). Caché/assets v58.
- 2026-12-08: Icono de categoría ROPA INTERIOR usa imagen adjunta `adjuntos/188750.png` (precached en SW). Caché/assets v59.
- 2026-12-08: Icono de categoría CALCETINES usa imagen adjunta `adjuntos/188752.png` (precached en SW). Caché/assets v60.
- 2026-12-08: Icono de categoría MOCHILAS usa imagen adjunta `adjuntos/188754.png` (precached en SW). Caché/assets v61.
- 2026-12-08: Icono de categoría BOLSOS usa imagen adjunta `adjuntos/188756.png` (precached en SW). Caché/assets v62.
- 2026-12-08: Botones de categorías sin texto (solo icono/imagen) y más grandes (132px en inicio, 72px en compacto); icono rellena el botón. Caché/assets v63.
- 2026-12-08: Catálogo sin productos demo/inventados por defecto (seedProducts/drops/looks/reviews vacíos); migración `soloProductosAdmin20261208` limpia semillas antiguas y las marca en deletedProductIds para que no reaparezcan. Admin sigue pudiendo crear productos. Caché/assets v64.
- 2026-12-08: Quitadas categorías/botones BOTINES y BOTAS ALTAS (lista, precios, tallas, iconos, filtro en normalización). Caché/assets v65.
- 2026-12-08: Imagen `adjuntos/188783.png` colocada debajo de la sección manifiesto en `index.html` (precached en SW). Caché/assets v66.
- 2026-12-08: `adjuntos/188783.png` usada como fondo del manifiesto (detrás del texto) con opacidad/velo para legibilidad. Caché/assets v67.
- 2026-12-08: Fondo manifiesto `188783.png` más visible (opacidad/velo suavizados). Caché/assets v68.
- 2026-12-08: Fondo manifiesto `188783.png` un poco más visible aún. Caché/assets v69.
- 2026-12-08: Fondo manifiesto `188783.png` más visible todavía. Caché/assets v70.
- 2026-12-08: Texto manifiesto sustituido por «EL DISEÑO HABLA POR SÍ SOLO. / UNA MARCA. UNA IDENTIDAD.» (quitado texto anterior). Caché/assets v71.
- 2026-12-08: `imagenes/coin-lal-original.png` optimizada (1254px->1024px, PNG8) de 1.5MB a ~257KB para carga móvil.
- 2026-12-08: Quitado el título hero «NO ES MODA. ES IDENTIDAD.» de la portada. Caché/assets v72.
- 2026-12-08: Quitado el eyebrow de portada «LAL / COLECCIÓN 01 · CHROME NOIR». Caché/assets v73.
- 2026-12-08: Quitado también el índice de portada «01 / 03». Caché/assets v74.
- 2026-12-08: Barra `.barra` (progreso) rediseñada como fuego rosa animado. Caché/assets v75.
- 2026-12-08: Quitado pie de portada «SCROLL / CHROME · NOIR / 2026». Caché/assets v76.
- 2026-12-08: Ticker superior cambiado de «NUEVO DROP · CHROME NOIR» a «NUEVO DROP · ORIGIN 01». Caché/assets v78.

## 2026-12-09 — Registro solo con correo Gmail (sin móvil) + verificación por enlace (v79)
- Pedido: quitar el móvil del registro; registro solo con usuario/correo Gmail y contraseña; al registrarse enviar mensaje al correo para verificar la cuenta.
- `js/lal-data.js`: `defaultDb` pasa de `smsPendiente/config.sms` a `emailPendiente/config.email {endpoint,activo}`; `normaliza()` limpia campos teléfono/SMS antiguos y marca `emailVerificado` en usuarios existentes/admin/staff/demo para no bloquear cuentas previas.
- Flujo nuevo: `iniciarRegistroEmail({email,pass})` valida Gmail + contraseña (>=4), crea pendiente con token (24h, máx 3 reenvíos), guarda enlace `#verificar=<token>` y manda notificación a outbox; si hay endpoint real (`config.email.endpoint` + activo) hace POST `action:"verify_email"`.
- Verificación: `verificarRegistroEmail(token)` crea la cuenta, marca `emailVerificado`, inicia sesión y entrega 5 coins de bienvenida; `reenviarRegistroEmail()` y `cancelarRegistroEmail()` gestionan el pendiente. `registrar()` antiguo queda bloqueado.
- `js/lal-pages.js`/`js/app.js`: formulario registro sin nombre/teléfono/prefijo (solo correo Gmail + contraseña), pantalla “VERIFICA TU CORREO” con enlace local/demo y reenvío/cancelar; `app.js` procesa `#verificar=` al cargar/hashchange; ajustes admin cambian de SMS a configuración de endpoint email.
- Cache/assets `lal-cache-v79` / `?v=79` (`sw.js`, `index.html`, `tests/smoke.js`). Verificación: `node --check js/lal-data.js js/lal-pages.js js/app.js js/lal-ui.js` y `npm test` OK (SMOKE OK).
- Límite real: no hay backend de correo en el proyecto; sin endpoint el envío es local/demo (enlace/outbox en este navegador), no un email real entregado por Gmail.

## 2026-12-09 — Dominio personalizado lalstreet.es
- Añadido `CNAME` con `lalstreet.es`.
- `/.github/workflows/deploy.yml` copia `CNAME` al despliegue y genera `sitemap.xml`/`robots.txt` apuntando a `https://lalstreet.es`.
- `robots.txt` actualizado con sitemap de `https://lalstreet.es`.
- Falta fuera del código: configurar DNS del dominio a GitHub Pages y activar el dominio personalizado/HTTPS en el repo.

## 2026-12-09 — Ocultar fotos/precio hasta fin de cuenta atrás del drop (v80)
- Pedido: en la web no se debe ver ninguna foto de producto ni precio hasta que termine la cuenta atrás del drop.
- `js/lal-ui.js`: cuando hay un drop pendiente (`dropPendiente()`), las tarjetas/listas/ficha/looks ocultan foto real y precio (placeholder + “PRÓXIMAMENTE”/“DISPONIBLE AL TERMINAR”), bloquean botón de añadir; al terminar la cuenta atrás se revela normal.
- `js/app.js`: bloqueo también en lógica de añadir rápido/detalle/look para evitar compra antes del fin de la cuenta atrás.
- `css/estilos.css`: velo/oscurecido para media bloqueada.
- Cache/assets v80 (`sw.js`, `index.html`, `tests/smoke.js`). Verificación: `node --check` + `npm test` OK.

## 2026-12-09 — Cuenta atrás (v81-v83)
- v81-v82: se añadió por error una cuenta atrás extra bajo categorías; se retiró.
- v83: queda solo la cuenta atrás de la portada (arriba del todo, `#portadaDrop` en hero). Eliminadas la sección extra bajo categorías y el bloque “LOS PRÓXIMOS DROP” de la home. Cache/assets v83. `npm test` OK.
- Nota: si no hay drops creados en datos, la cuenta atrás no aparece (drops vacíos por defecto).

## 2026-12-09 — Ajuste posición cuenta atrás hero (v84)
- Bajada la cuenta atrás de portada (`.portada-modulo`) para que no tape la foto del hero (móvil/tablet/escritorio). Cache/assets v84. `npm test` OK.

## 2026-12-09 — Bloque próximo drop movido bajo categorías (v85)
- El recuadro del próximo drop/cuenta atrás (`#portadaDrop`) se movió fuera del hero y ahora va en una sección debajo de CATEGORÍAS; la portada queda sin tapar la foto. `js/lal-ui.js` oculta la sección si no hay drops. Cache/assets v85. `npm test` OK.

## 2026-12-09 — Quitada sección lookbook editorial (v86)
- Eliminada la sección "EDITORIAL / LOOKBOOK / LOOKS COMPLETOS" y su texto de la home (`index.html`), y quitado el render de `homeLooks` en `js/lal-ui.js`. Cache/assets v86. `npm test` OK.

## 2026-12-09 — Verificación email Firebase Auth (v88)
- `js/lal-firebase.js` (compat, sin mezclar modular): config real proyecto `la-l-cff2e` completa (incluida apiKey), init única, `actionCodeSettings` -> `https://lalstreet.es/`, `sendEmailVerification`, `applyActionCode`+`checkActionCode`, `reload`, reenvío, sync y signOut.
- Flujo: registro crea usuario Firebase y envía verificación; login bloqueado si `emailVerified` es false; enlace `mode=verifyEmail&oobCode` vuelve a `https://lalstreet.es/`, aplica código y actualiza estado local (o deja verificado para login si no hay sesión en ese navegador); reenvío disponible; admin/staff local intactos.
- `index.html` carga Firebase compat + `js/lal-firebase.js?v=88`; `sw.js` precache v88 (incluye `lal-firebase.js`).
- Checks: `node --check js/lal-firebase.js js/lal-data.js js/app.js js/lal-pages.js js/lal-ui.js` y `npm test` OK.
- Pendiente fuera del código (Firebase Console): activar proveedor Email/Password; autorizar dominio `lalstreet.es` (y dominios de prueba necesarios) en Authentication > Settings > Authorized domains; configurar plantilla/remitente SMTP para `noreply@lalstreet.es` en Authentication > Templates/SMTP. Sin eso el envío/remitente real puede fallar o usar remitente por defecto.

## 2026-12-09 — Nuevo favicon/iconos desde adjuntos/189098.png (v89)
- Imagen origen: `adjuntos/189098.png` (1512x1512 PNG RGBA). Generados con ImageMagick: `imagenes/favicon.ico` (16/32/48/64), `imagenes/favicon.png` (64x64), `imagenes/icono-192.png`, `imagenes/icono-512.png`, `imagenes/apple-touch-icon.png` (180x180).
- `index.html` ya apuntaba a favicon.ico/png/apple-touch-icon; se mantuvo correcto y se subió cache a v89. `manifest.webmanifest` ya usa icono-192/512. `sw.js` precachea los iconos y cache v89.
- `revisar_web` no disponible en este entorno; `npm test` OK.

## 2026-12-09 — Botón compra plugin bloqueado (v90)
- En `index.html` sección plugins/CONSIGUE LA TUYA: botón “COMPRAR LA L STUDIO” desactivado (plugin en pruebas) y nota visible; eliminado enlace Stripe activo. Cache/assets v90. `npm test` OK.




