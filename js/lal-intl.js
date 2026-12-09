(function () {
  'use strict';

  const LS_IDIOMA = 'lal_idioma_v1';
  const LS_MONEDA = 'lal_moneda_v1';
  const idiomas = {
    es: {
      nombre: 'Español',
      mapa: {}
    },
    en: {
      nombre: 'English',
      mapa: {
        'ABRIR MENÚ': 'Open menu', 'CERRAR MENÚ': 'Close menu', 'BUSCAR PRODUCTOS': 'Search products', 'CERRAR BÚSQUEDA': 'Close search', 'ABRIR CARRITO': 'Open cart', 'CERRAR CARRITO': 'Close cart', 'CERRAR': 'Close', 'Cambiar idioma': 'Change language', 'Cambiar moneda': 'Change currency',
        'INICIO': 'HOME', 'TIENDA': 'SHOP', 'DROPS': 'DROPS', 'FAVORITOS': 'FAVORITES', 'PERFIL': 'PROFILE', 'MI CUENTA': 'MY ACCOUNT', 'ADMINISTRACIÓN': 'ADMIN', 'CUENTA': 'ACCOUNT', 'CATÁLOGO /': 'CATALOG /', 'LA TIENDA': 'THE STORE',
        'COLECCIÓN 01 / CHROME NOIR': 'COLLECTION 01 / CHROME NOIR', 'MORE THAN CLOTHES.': 'MORE THAN CLOTHES.', 'A LIFESTYLE.': 'A LIFESTYLE.', 'Sastrería de calle, reflejos líquidos y una silueta que no pide permiso.': 'Street tailoring, liquid reflections and a silhouette that asks no permission.', 'SHOP NOW': 'SHOP NOW', 'VER DROPS': 'VIEW DROPS', 'CATEGORÍAS': 'CATEGORIES', 'NOVEDADES': 'NEW ARRIVALS', 'MÁS VENDIDOS': 'BEST SELLERS', 'ÚLTIMAS UNIDADES': 'LAST PIECES', 'LOOKS COMPLETOS': 'COMPLETE LOOKS', 'LOS PRÓXIMOS DROP': 'UPCOMING DROPS', 'EXPLORA': 'EXPLORE', 'RECIÉN LLEGADO': 'JUST LANDED', 'ELEGIDOS POR LA CALLE': 'STREET APPROVED', 'NO VOLVERÁN': 'THEY WON’T RETURN', 'EDITORIAL / LOOKBOOK': 'EDITORIAL / LOOKBOOK', 'PRÓXIMAMENTE': 'COMING SOON', 'VER TODO →': 'VIEW ALL →', 'VER MÁS →': 'VIEW MORE →', 'TODOS LOS DROPS →': 'ALL DROPS →', 'CATEGORÍAS': 'CATEGORIES', 'DROP ACCESS': 'DROP ACCESS', 'COINS': 'COINS',
        'LAL INNER CIRCLE': 'LAL INNER CIRCLE', 'ACCESO ANTES QUE EL MUNDO.': 'ACCESS BEFORE THE WORLD.', 'Miembros VIP: drops privados, coins multiplicados, envíos prioritarios y prendas que nunca llegan a la tienda pública.': 'VIP members: private drops, multiplied coins, priority shipping and pieces that never reach the public store.', 'DESCUBRIR VIP': 'DISCOVER VIP',
        'LA LISTA PRIVADA': 'THE PRIVATE LIST', 'ENTÉRATE PRIMERO.': 'KNOW FIRST.', 'Drops, restocks y acceso VIP antes que nadie. Sin ruido.': 'Drops, restocks and VIP access before anyone else. No noise.', 'Tu correo electrónico': 'Your email address', 'UNIRME': 'JOIN', 'Busca chaquetas, plata, edición limitada…': 'Search jackets, chrome, limited edition…',
        'Categoría': 'Category', 'Talla': 'Size', 'Color': 'Color', 'Precio máx.': 'Max price', 'Orden': 'Sort', 'Destacados': 'Featured', 'Novedades': 'Newest', 'Precio: menor a mayor': 'Price: low to high', 'Precio: mayor a menor': 'Price: high to low', 'Más vendidos': 'Best selling', 'Solo VIP': 'VIP only', 'Con stock': 'In stock', 'LIMPIAR': 'CLEAR', 'TODO': 'ALL', 'Sin resultados': 'No results', 'Prueba con otros filtros o escribe otro nombre.': 'Try other filters or search another name.', 'Cargando prendas…': 'Loading pieces…', ' prenda encontrada': ' piece found', ' prendas encontradas': ' pieces found', 'DROP': 'DROP',
        'AGOTADO': 'SOLD OUT', 'AÑADIR A CESTA': 'ADD TO CART', 'AVÍSAME CUANDO VUELVA': 'NOTIFY ME', 'QUEDAN': 'ONLY', 'UNIDADES': 'LEFT', 'COMPRAR LOOK': 'BUY THE LOOK', 'ACCESO VIP ABIERTO': 'VIP ACCESS OPEN', 'VIP 48 H ANTES': 'VIP 48 H EARLY', 'DROP PÚBLICO': 'PUBLIC DROP', 'VER COLECCIÓN': 'VIEW COLLECTION', 'DÍAS': 'DAYS', 'HORAS': 'HOURS', 'MIN': 'MIN', 'SEC': 'SEC', 'HOLA,': 'HELLO,',
        'Producto no encontrado': 'Product not found', 'VOLVER A LA TIENDA': 'BACK TO SHOP', 'GUÍA DE TALLAS': 'SIZE GUIDE', 'CANTIDAD': 'QUANTITY', 'disponibles': 'available', 'Sin stock': 'Out of stock', 'QUITAR DE FAVORITOS': 'REMOVE FROM FAVORITES', 'GUARDAR EN FAVORITOS': 'SAVE TO FAVORITES', 'AÑADIR A CESTA ·': 'ADD TO CART ·', 'ENVIÓ': 'SHIPPING', 'ENVÍO': 'SHIPPING', 'DEVOLUCIONES': 'RETURNS', 'PAGO': 'PAYMENT', 'gratis desde 150 €': 'free over €150', '· VIP siempre gratis': '· always free for VIP', 'en 14 días desde la entrega': 'within 14 days of delivery', 'seguro · demostración sin datos reales': 'secure · demo without real data', 'DESCRIPCIÓN Y CUIDADOS': 'DESCRIPTION & CARE', 'Valoración': 'Rating', 'Tu opinión': 'Your review', 'PUBLICAR OPINIÓN': 'POST REVIEW', 'Sé el primero en opinar.': 'Be the first to review.', 'TAMBIÉN TE PUEDE GUSTAR': 'YOU MAY ALSO LIKE', 'opciones': 'reviews',
        'TU CESTA': 'YOUR CART', 'Tu cesta está vacía': 'Your cart is empty', 'Las piezas que elijas aparecerán aquí.': 'The pieces you choose will appear here.', 'EXPLORAR TIENDA': 'EXPLORE SHOP', 'QUITAR': 'REMOVE', 'Código promocional': 'Promo code', 'APLICAR': 'APPLY', 'Tarjeta regalo': 'Gift card', 'USAR': 'USE', 'PROMO': 'PROMO', 'REGALO': 'GIFT', 'USAR LAL COINS': 'USE LAL COINS', 'Subtotal': 'Subtotal', 'Promoción': 'Discount', 'Tarjeta regalo': 'Gift card', 'LAL Coins': 'LAL Coins', 'Envío': 'Shipping', 'GRATIS': 'FREE', 'TOTAL': 'TOTAL', 'FINALIZAR COMPRA': 'CHECKOUT', 'GANARÁS': 'YOU WILL EARN',
        'Pago simulado y logística de demostración. No introduzcas datos bancarios reales.': 'Simulated payment and demo logistics. Do not enter real bank details.', 'Pago simulado. No introduzcas datos bancarios reales.': 'Simulated payment. Do not enter real bank details.', 'Nombre y apellidos': 'Full name', 'Correo': 'Email', 'Dirección': 'Address', 'Código postal': 'Postal code', 'Ciudad': 'City', 'Método de pago': 'Payment method', 'Tarjeta demo': 'Demo card', 'Bizum demo': 'Demo Bizum', 'Contrarreembolso': 'Cash on delivery', 'ENVÍO A DOMICILIO': 'SHIP TO HOME', 'RECOGER EN TIENDA': 'STORE PICKUP', 'Tienda de recogida': 'Pickup store', 'CONFIRMAR PEDIDO': 'PLACE ORDER', 'Total a pagar': 'Total due', 'Pasarela segura · sin datos bancarios en este dispositivo': 'Secure gateway · no bank data on this device',
        'PEDIDO CONFIRMADO': 'ORDER CONFIRMED', 'Tu pedido': 'Your order', 'se ha registrado correctamente.': 'has been registered.', 'Has ganado': 'You earned', 'VER PEDIDO': 'VIEW ORDER', 'SEGUIR COMPRANDO': 'KEEP SHOPPING', 'CONFIRMAR': 'CONFIRM', 'CANCELAR': 'CANCEL', '¿Borrar esta prenda del catálogo?': 'Delete this piece from the catalog?', 'Esto borrará todos los cambios locales y restaurará la demo.': 'This will erase local changes and restore the demo.',
        'ENTRAR': 'SIGN IN', 'REGISTRARME': 'REGISTER', 'CREAR CUENTA': 'CREATE ACCOUNT', 'Contraseña': 'Password', 'Demo: cliente@lal.com / lal2026 · admin@lal.com / lal2026': 'Demo: cliente@lal.com / lal2026 · admin@lal.com / lal2026', 'CUENTA LAL': 'LAL ACCOUNT', 'HOLA,': 'HELLO,', 'MIEMBRO STANDARD': 'STANDARD MEMBER', 'CERRAR SESIÓN': 'SIGN OUT', 'SALDO': 'BALANCE', 'LAL COINS': 'LAL COINS', 'RESUMEN': 'OVERVIEW', 'MIS PEDIDOS': 'MY ORDERS', 'DIRECCIONES': 'ADDRESSES', 'CÓMO FUNCIONAN LOS COINS': 'HOW COINS WORK', 'INNER CIRCLE': 'INNER CIRCLE', 'MIS OPINIONES': 'MY REVIEWS', 'PRIVACIDAD': 'PRIVACY', 'SEGURIDAD': 'SECURITY', 'Pedidos:': 'Orders:', 'Favoritos:': 'Favorites:', 'Avisos:': 'Notifications:', 'Todavía no hay pedidos.': 'No orders yet.', 'Aún no has guardado direcciones.': 'No saved addresses yet.', 'Etiqueta': 'Label', 'Casa': 'Home', 'GUARDAR DIRECCIÓN': 'SAVE ADDRESS', 'Ganas coins con cada compra (el doble si eres VIP). Puedes usar hasta el 20% del importe de la cesta en el checkout.': 'Earn coins on every purchase (double for VIP). Use up to 20% of your cart at checkout.', 'HISTORIAL': 'HISTORY', 'Completa tu primera compra para empezar a acumular.': 'Place your first order to start earning.', 'Acceso anticipado a drops, productos exclusivos, envío gratis, coins multiplicados y atención prioritaria.': 'Early drop access, exclusive products, free shipping, multiplied coins and priority support.', 'VIP ACTIVO': 'VIP ACTIVE', 'SOLICITAR ACCESO VIP': 'REQUEST VIP ACCESS', 'PRIVILEGIOS': 'PERKS', '48 H ANTES': '48 H EARLY', 'ENVÍO GRATIS': 'FREE SHIPPING', 'CODIGOS VIP': 'VIP CODES', 'DROPS PRIVADOS': 'PRIVATE DROPS', 'Todavía no has publicado opiniones.': 'No reviews yet.',
        'SEGUIMIENTO /': 'TRACKING /', 'TU PEDIDO': 'YOUR ORDER', 'Realizado el': 'Placed on', 'PREINDAS': 'ITEMS', 'uds.': 'units', 'Promoción': 'Discount', 'Regalo': 'Gift', 'ENTREGA': 'DELIVERY', 'CANAL:': 'CHANNEL:', 'Recogida:': 'Pickup:', 'Seguimiento:': 'Tracking:', 'Ver envío': 'View shipment', 'GESTIÓN ADMIN': 'ADMIN ACTIONS', 'Tipo': 'Type', 'Devolución': 'Return', 'Cambio de talla': 'Size exchange', 'Tienda para entrega (opcional)': 'Drop-off store (optional)', 'Motivo': 'Reason', 'SOLICITAR DEVOLUCIÓN': 'REQUEST RETURN', 'Devolución solicitada': 'Return requested', 'CONFIRMADO': 'CONFIRMED', 'PREPARANDO': 'PREPARING', 'ENVIADO': 'SHIPPED', 'ENTREGADO': 'DELIVERED', 'DEVOLUCIÓN': 'RETURN', 'PENDIENTE_RECogida': 'PICKUP PENDING',
        'BACK OFFICE': 'BACK OFFICE', 'Acceso restringido al equipo LaL.': 'Restricted to the LaL team.', 'Entra con admin@lal.com / lal2026 para gestionar la tienda en modo demo.': 'Sign in with admin@lal.com / lal2026 to manage the demo store.', 'IR A MI CUENTA': 'GO TO MY ACCOUNT', 'Gestiona productos, stock, pedidos, campañas y avisos.': 'Manage products, stock, orders, campaigns and alerts.', 'RESUMEN': 'OVERVIEW', 'PRODUCTOS': 'PRODUCTS', 'CATEGORÍAS': 'CATEGORIES', 'PEDIDOS': 'ORDERS', 'LOGÍSTICA': 'LOGISTICS', 'TIENDAS': 'STORES', 'DEVOLUCIONES': 'RETURNS', 'CLIENTES': 'CUSTOMERS', 'PROMOS': 'PROMOS', 'DROPS': 'DROPS', 'AVISOS': 'ALERTS', 'AJUSTES': 'SETTINGS', 'Ingresos': 'Revenue', 'Pedidos': 'Orders', 'Productos': 'Products', 'Clientes': 'Customers', 'Cola integración': 'Integration queue', 'Tiendas': 'Stores', 'MAYOR VENTA': 'TOP SELLER', 'Sin datos': 'No data', 'STOCK CRÍTICO': 'LOW STOCK', 'Todo con stock saludable.': 'All stock levels are healthy.', 'SYNC / CUMPLIMIENTO': 'SYNC / FULFILLMENT', 'Sin envíos pendientes.': 'No pending shipments.', 'La cola admite endpoints reales configurables; sin endpoint queda en modo simulado.': 'The queue accepts configurable real endpoints; without one it runs in simulated mode.', 'AVISOS RECIENTES': 'RECENT ALERTS', 'Sin avisos.': 'No alerts.', 'NUEVA PRENDA': 'NEW PIECE', 'Nombre': 'Name', 'Precio': 'Price', 'Precio anterior': 'Old price', 'Descripción': 'Description', 'Tallas': 'Sizes', 'Colores': 'Colors', 'Stock': 'Stock', 'Fotos': 'Photos', 'Nuevo': 'New', 'Bestseller': 'Bestseller', 'VIP': 'VIP', 'Destacado': 'Featured', 'Drop': 'Drop', 'GUARDAR PRENDA': 'SAVE PIECE', 'Borrar': 'Delete', 'Editar': 'Edit', 'Nueva categoría': 'New category', 'AÑADIR CATEGORÍA': 'ADD CATEGORY', 'ESTADO': 'STATUS', 'ENTREGA': 'DELIVERY', 'CLIENTE': 'CUSTOMER', 'FECHA': 'DATE', 'IMPORTACIÓN DE STOCK': 'STOCK IMPORT', 'SINCRONIZACIÓN DE STOCK': 'STOCK SYNC', 'APLICAR STOCK': 'APPLY STOCK', 'DESCARGAR DEL ENDPOINT': 'FETCH FROM ENDPOINT', 'ENDPOINTS DE INTEGRACIÓN': 'INTEGRATION ENDPOINTS', 'COLA DE EVENTOS': 'EVENT QUEUE', 'PROCESAR COLA': 'PROCESS QUEUE', 'GENERAR SEGUIMIENTO': 'CREATE TRACKING', 'Transportista': 'Carrier', 'Código': 'Code', 'URL de seguimiento': 'Tracking URL', 'GUARDAR SEGUIMIENTO': 'SAVE TRACKING', 'AUDITORÍA': 'AUDIT', 'Sin movimientos.': 'No activity.', 'Sin eventos.': 'No events.', 'Sin envíos.': 'No shipments.', 'RED DE TIENDAS': 'STORE NETWORK', 'NUEVA TIENDA': 'NEW STORE', 'AÑADIR TIENDA': 'ADD STORE', 'Dirección': 'Address', 'Ciudad': 'City', 'Código postal': 'Postal code', 'Horario': 'Opening hours', 'ACTUALIZAR STOCK EN TIENDA': 'UPDATE STORE STOCK', 'Tienda': 'Store', 'Producto': 'Product', 'Unidades': 'Units', 'ACTUALIZAR UNIDADES': 'UPDATE UNITS', 'RESERVAS / CLICK & COLLECT': 'RESERVATIONS / CLICK & COLLECT', 'Sin reservas activas.': 'No active reservations.', 'LISTA': 'READY', 'ENTREGADA': 'PICKED UP', 'VENTA PRESENCIAL / POS': 'IN-STORE / POS SALE', 'Registra una venta de tienda para mantener el stock unificado con la web.': 'Record an in-store sale to keep stock unified with the web.', 'Pago': 'Payment', 'TPV tienda': 'Store POS', 'Efectivo': 'Cash', 'Bizum tienda': 'Store Bizum', 'REGISTRAR VENTA': 'RECORD SALE', 'DEVOLUCIONES Y CAMBIOS': 'RETURNS & EXCHANGES', 'recibida': 'received', 'revisada': 'reviewed', 'resuelta': 'resolved', 'solicitada': 'requested', 'REVISADA': 'REVIEWED', 'RESUELTA': 'RESOLVED', 'No hay solicitudes todavía.': 'No requests yet.', 'CREAR PROMO': 'CREATE PROMO', 'Porcentaje': 'Percentage', 'Importe fijo': 'Fixed amount', 'Envío gratis': 'Free shipping', 'Valor': 'Value', 'Mínimo €': 'Minimum €', 'Solo VIP': 'VIP only', 'CREAR TARJETA': 'CREATE CARD', 'Saldo €': 'Balance €', 'CREAR DROP': 'CREATE DROP', 'Fecha': 'Date', 'Acceso VIP anticipado': 'Early VIP access', 'CREAR CATEGORÍA': 'CREATE CATEGORY', 'GUARDAR INTEGRACIONES': 'SAVE INTEGRATIONS', 'Sin endpoint configurado: no se modificaron existencias.': 'No endpoint configured: stock was not changed.', 'Stock sincronizado.': 'Stock synced.', 'Integraciones guardadas.': 'Integrations saved.', 'Seguimiento guardado y notificación encolada.': 'Tracking saved and notification queued.', 'Venta presencial registrada.': 'In-store sale recorded.', 'Reserva actualizada.': 'Reservation updated.', 'Devolución actualizada.': 'Return updated.', 'tiendas': 'stores', 'estado': 'status', 'pedidos': 'orders', 'stock': 'stock', 'notificaciones': 'notifications', 'VER QR': 'VIEW QR', 'QR DE PRODUCTO': 'PRODUCT QR', 'ABRIR FICHA': 'OPEN PRODUCT', 'COPIAR ENLACE': 'COPY LINK', 'Escanea este código desde la tienda física para ver la ficha actualizada.': 'Scan this code in the physical store to see the updated product page.', 'Enlace listo para copiar.': 'Link ready to copy.', 'Tus datos se guardan solo en este dispositivo en la demo. Una tienda real debe usar un backend con cifrado y políticas claras.': 'In the demo your data is stored only on this device. A real store must use a backend with encryption and clear policies.', 'Recibir novedades y campañas': 'Receive news and campaigns', 'Permitir analítica anónima': 'Allow anonymous analytics', 'GUARDAR PREFERENCIAS': 'SAVE PREFERENCES', 'DESCARGAR MIS DATOS': 'DOWNLOAD MY DATA', 'BORRAR MIS DATOS': 'DELETE MY DATA', '¿Borrar tus datos personales de este dispositivo?': 'Delete your personal data from this device?', 'Datos descargados.': 'Data downloaded.', 'Datos eliminados.': 'Data deleted.', 'La contraseña se guarda como huella local en la demo. No reutilices contraseñas reales.': 'The password is stored as a local hash in the demo. Do not reuse real passwords.', 'Contraseña actual': 'Current password', 'Nueva contraseña': 'New password', 'CAMBIAR CONTRASEÑA': 'CHANGE PASSWORD', 'Sesiones activas: solo este dispositivo.': 'Active sessions: this device only.', 'Preferencias guardadas.': 'Preferences saved.', 'Contraseña actualizada.': 'Password updated.', 'INVENTARIO SINCRONIZADO': 'SYNCED INVENTORY', 'Pendientes': 'Pending', 'ÚLTIMA SINCRONIZACIÓN': 'LAST SYNC', 'Aún no': 'Not yet', 'Origen': 'Source', 'Stock online': 'Online stock', 'Stock tiendas': 'Store stock', 'VENTAS': 'SALES', 'VENTAS ONLINE': 'ONLINE SALES', 'VENTAS TIENDA': 'STORE SALES', 'PEDIDOS ONLINE': 'ONLINE ORDERS', 'PEDIDOS TIENDA': 'STORE ORDERS', 'CONTROL POR ESTABLECIMIENTO': 'SALES BY LOCATION', 'ESTABLECIMIENTO': 'LOCATION', 'ONLINE': 'ONLINE', 'SESIONES DE PAGO': 'PAYMENT SESSIONS', 'Sin sesiones todavía.': 'No sessions yet.', 'Solo se guarda un identificador de sesión; nunca datos bancarios.': 'Only a session identifier is stored; never bank details.', 'Pasarela de pago': 'Payment gateway', 'LAL / COLECCIÓN 01 · CHROME NOIR': 'LAL / COLLECTION 01 · CHROME NOIR', 'MORE THAN': 'MORE THAN', 'CLOTHES.': 'CLOTHES.', 'ENVÍO GRATIS · 150 €': 'FREE SHIPPING · €150', 'DROPS 24/7': '24/7 DROPS', 'CHROME / NOIR / 2026': 'CHROME / NOIR / 2026', 'SCROLL': 'SCROLL', 'PRÓXIMO DROP': 'NEXT DROP'
      }
    }
  };

  Object.assign(idiomas.en.mapa, {
    'CARGAR MÁS': 'LOAD MORE', 'LEGAL': 'LEGAL', 'AVISO LEGAL': 'LEGAL NOTICE',
    'TÉRMINOS': 'TERMS', 'CONTACTO': 'CONTACT', 'IMPORTAR CSV': 'IMPORT CSV',
    'AVISO LEGAL Y CONTACTO': 'LEGAL & CONTACT', '¿Hablamos?': 'Get in touch?',
    'DELANTERA': 'FRONT', 'TRASERA': 'BACK', 'VISTA': 'VIEW',
    'TOCAR PARA AMPLIAR': 'TAP TO ZOOM', 'FOTO ANTERIOR': 'PREVIOUS PHOTO', 'FOTO SIGUIENTE': 'NEXT PHOTO',
    'Información de la tienda, privacidad, compras y contacto.': 'Store information, privacy, purchases and contact.',
    'Para cargar muchas prendas a la vez, exporta un CSV con columnas nombre, precio, categoria, descripcion, tallas, colores, stock, fotos y usa | para separar valores dentro de una celda.': 'To upload many pieces at once, export a CSV with name, price, category, description, sizes, colors, stock and photos columns; use | to separate values inside a cell.'
  });

  let idiomaActual = 'es';
  let monedaActual = 'EUR';
  const tasas = { EUR: 1, USD: 1.09, GBP: 0.85 };
  const api = window.LALI18N = {};

  try { idiomaActual = localStorage.getItem(LS_IDIOMA) || 'es'; } catch (error) {}
  try { monedaActual = localStorage.getItem(LS_MONEDA) || 'EUR'; } catch (error) {}
  if (!idiomas[idiomaActual]) idiomaActual = 'es';
  if (!tasas[monedaActual]) monedaActual = 'EUR';

  function t(texto) {
    const clave = String(texto == null ? '' : texto);
    const entrada = idiomas[idiomaActual];
    return entrada && idiomaActual !== 'es' && Object.prototype.hasOwnProperty.call(entrada.mapa, clave) ? entrada.mapa[clave] : clave;
  }

  function aplicarNodo(nodo) {
    if (!nodo || nodo.nodeType !== 1) return;
    if (nodo.hasAttribute('data-no-i18n')) return;
    ['aria-label', 'placeholder', 'title', 'alt'].forEach(function (atributo) {
      const valor = nodo.getAttribute(atributo);
      if (valor && Object.prototype.hasOwnProperty.call(idiomas[idiomaActual].mapa, valor)) {
        nodo.setAttribute(atributo, t(valor));
      }
    });
  }

  function aplicar(raiz) {
    const contenedor = raiz || document;
    const propiedad = 'textContent';
    const aceptados = ['#text', '#comment'];
    function caminar(nodo) {
      if (!nodo) return;
      if (nodo.nodeType === 1 && (nodo.tagName === 'SCRIPT' || nodo.tagName === 'STYLE')) return;
      aplicarNodo(nodo);
      if (nodo.nodeType === 3 && aceptados.indexOf(nodo.nodeName) !== -1) {
        const limpio = String(nodo.nodeValue || '').trim();
        if (limpio && Object.prototype.hasOwnProperty.call(idiomas[idiomaActual].mapa, limpio) && nodo[propiedad] !== t(limpio)) {
          nodo.nodeValue = nodo.nodeValue.replace(limpio, t(limpio));
        }
        return;
      }
      Array.prototype.forEach.call(nodo.childNodes || [], caminar);
    }
    caminar(contenedor);
    if (document.documentElement) document.documentElement.lang = idiomaActual;
    return contenedor;
  }

  function registrar(codigo, nombre, mapa) {
    idiomas[codigo] = { nombre: nombre, mapa: mapa || {} };
  }

  function establecer(codigo) {
    if (!idiomas[codigo]) return false;
    idiomaActual = codigo;
    try { localStorage.setItem(LS_IDIOMA, codigo); } catch (error) {}
    aplicar(document);
    if (api.onCambio) api.onCambio();
    return true;
  }

  function formato(valorEur) {
    const valor = (Number(valorEur) || 0) * tasas[monedaActual];
    return new Intl.NumberFormat(idiomaActual === 'en' ? 'en-GB' : 'es-ES', {
      style: 'currency', currency: monedaActual,
      minimumFractionDigits: monedaActual === 'EUR' ? 2 : 2
    }).format(valor);
  }

  function establecerMoneda(codigo) {
    if (!tasas[codigo]) return false;
    monedaActual = codigo;
    try { localStorage.setItem(LS_MONEDA, codigo); } catch (error) {}
    if (api.onCambioMoneda) api.onCambioMoneda();
    return true;
  }

  function SEO(panel, producto) {
    if (!document.head) return;
    const tituloBase = idiomaActual === 'en' ? 'LaL — More than clothes. A lifestyle.' : 'LaL — Más que ropa. Un estilo de vida.';
    const descripciones = {
      inicio: t('Moda urbana premium: colecciones, drops y una experiencia de lujo cromado.'),
      tienda: t('Catálogo LaL de moda urbana premium: chaquetas, sudaderas, drops y accesorios.'),
      producto: producto ? producto.nombre + ' — LaL' : tituloBase,
      drops: t('Drops limitados, acceso VIP anticipado y colecciones exclusivas LaL.'),
      favoritos: t('Tus prendas guardadas en LaL.'),
      perfil: t('Tu cuenta LaL: pedidos, coins, direcciones y privacidad.'),
      pedido: t('Sigue tu pedido LaL y consulta su estado de entrega.'),
      admin: t('Panel de gestión LaL: productos, inventario, tiendas y logística.')
    };
    const titulo = panel === 'producto' && producto ? producto.nombre + ' — LaL' : tituloBase;
    document.title = titulo;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'description');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', descripciones[panel] || descripciones.inicio);
    let canonica = document.querySelector('link[rel="canonical"]');
    if (!canonica) {
      canonica = document.createElement('link');
      canonica.setAttribute('rel', 'canonical');
      document.head.appendChild(canonica);
    }
    canonica.setAttribute('href', String(window.location.href).split('#')[0]);
    let ld = document.getElementById('lal-jsonld');
    if (!ld) {
      ld = document.createElement('script');
      ld.type = 'application/ld+json';
      ld.id = 'lal-jsonld';
      document.head.appendChild(ld);
    }
    const datos = {
      '@context': 'https://schema.org',
      '@type': 'Store',
      name: 'LaL',
      description: descripciones.inicio,
      image: 'imagenes/logo.png',
      url: String(window.location.href).split('#')[0]
    };
    if (panel === 'producto' && producto) {
      datos['@type'] = 'Product';
      datos.name = producto.nombre;
      datos.description = producto.descripcion;
      datos.image = producto.fotos;
      datos.brand = { '@type': 'Brand', name: 'LaL' };
      datos.offers = {
        '@type': 'Offer', price: Number(producto.precio).toFixed(2), priceCurrency: 'EUR',
        availability: producto.stock && Object.values(producto.stock).some(function (n) { return Number(n) > 0; }) ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock'
      };
    }
    try { ld.textContent = JSON.stringify(datos); } catch (error) {}
  }

  api.t = t;
  api.aplicar = aplicar;
  api.registrar = registrar;
  api.idioma = function () { return idiomaActual; };
  api.idiomas = function () { return Object.keys(idiomas).map(function (codigo) { return { codigo: codigo, nombre: idiomas[codigo].nombre }; }); };
  api.establecer = establecer;
  api.moneda = function () { return monedaActual; };
  api.monedas = function () { return Object.keys(tasas); };
  api.formato = formato;
  api.establecerMoneda = establecerMoneda;
  api.seo = SEO;
})();
