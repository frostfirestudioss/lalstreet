(function () {
  'use strict';

  const L = window.LAL;
  const U = window.LALUI;
  const P = window.LALPAGES;
  let accionConfirmada = null;

  function accion(fn) {
    return function (evento) {
      Promise.resolve().then(function () { return fn(evento); }).catch(function (error) {
        U.toast(error && error.message ? error.message : 'No se pudo completar la acción.');
      });
    };
  }

  function confirmar(texto, callback) {
    accionConfirmada = callback;
    U.abrirModal('<h2>CONFIRMAR</h2><p>' + U.esc(texto) + '</p><div class="detalle-acciones"><button class="boton secundario" type="button" data-modal-close>CANCELAR</button><button class="boton rojo" type="button" data-confirm-yes>CONFIRMAR</button></div>');
  }

  function actualizarBotonesIntl() {
    const idioma = document.getElementById('idiomaBtn');
    const moneda = document.getElementById('monedaBtn');
    if (idioma && window.LALI18N) idioma.textContent = window.LALI18N.idioma().toUpperCase();
    if (moneda && window.LALI18N) moneda.textContent = window.LALI18N.moneda();
  }

  let audioCoin = null;
  function sonarCoin() {
    try {
      if (!audioCoin) {
        audioCoin = new Audio('adjuntos/freesound_community-badge-coin-win-14675.mp3');
        audioCoin.preload = 'auto';
      }
      audioCoin.currentTime = 0;
      const p = audioCoin.play();
      if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }

  function abrirCoins() {
    sonarCoin();
    const btn = document.getElementById('coinsBtn');
    const origen = btn ? btn.querySelector('.moneda img') : null;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (btn) btn.classList.add('lanzando');
    if (origen && !reduce) {
      const rect = origen.getBoundingClientRect();
      const vuelo = origen.cloneNode(true);
      vuelo.className = 'coin-vuelo';
      vuelo.style.left = rect.left + 'px';
      vuelo.style.top = rect.top + 'px';
      vuelo.style.width = rect.width + 'px';
      vuelo.style.height = rect.height + 'px';
      document.body.appendChild(vuelo);
      const dx = window.innerWidth / 2 - (rect.left + rect.width / 2);
      const dy = window.innerHeight * 0.38 - (rect.top + rect.height / 2);
      const anim = vuelo.animate([
        { transform: 'translate(0,0) scale(1) rotateY(0deg)', opacity: 1, filter: 'brightness(1) drop-shadow(0 0 0 rgba(255,225,140,0))', offset: 0 },
        { transform: 'translate(' + (dx * 0.35) + 'px,' + (dy * 0.25) + 'px) scale(2.8) rotateY(360deg)', opacity: 1, filter: 'brightness(1.18) drop-shadow(0 0 18px rgba(255,225,140,.95))', offset: 0.18 },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(5.6) rotateY(720deg)', opacity: 1, filter: 'brightness(1.3) drop-shadow(0 0 36px rgba(255,225,140,1))', offset: 0.38 },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(5.4) rotateY(1080deg)', opacity: 1, filter: 'brightness(1.28) drop-shadow(0 0 34px rgba(255,225,140,1))', offset: 0.62 },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(5.2) rotateY(1440deg)', opacity: 1, filter: 'brightness(1.24) drop-shadow(0 0 30px rgba(255,225,140,.95))', offset: 0.82 },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(0.3) rotateY(1620deg)', opacity: 0, filter: 'brightness(1) blur(2px)', offset: 1 }
      ], { duration: 3000, easing: 'linear', fill: 'forwards' });
      anim.onfinish = function () { vuelo.remove(); };
    }
    window.setTimeout(function () {
      if (btn) btn.classList.remove('lanzando');
      U.navegar('perfil', { perfilTab: 'coins' });
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    }, reduce ? 0 : 2400);
  }

  function descargarTexto(nombre, texto) {
    const contenido = new Blob([texto], { type: 'application/json;charset=utf-8' });
    const enlace = document.createElement('a');
    enlace.href = URL.createObjectURL(contenido);
    enlace.download = nombre;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    window.setTimeout(function () { URL.revokeObjectURL(enlace.href); }, 1000);
  }

  function abrirQR(productoId) {
    const producto = L.producto(productoId);
    if (!producto) return;
    const enlace = window.LALQR ? window.LALQR.urlProducto(productoId) : '#producto=' + encodeURIComponent(productoId);
    const qr = window.LALQR ? window.LALQR.svg(enlace) : '';
    U.abrirModal('<h2>' + U.t('QR DE PRODUCTO') + '</h2><p>' + U.esc(producto.nombre) + '</p>' +
      '<div class="qr-caja">' + qr + '<span class="qr-codigo">' + U.esc(enlace) + '</span></div>' +
      '<div class="qr-acciones"><a class="boton principal" href="' + U.esc(enlace) + '" target="_blank" rel="noopener">' + U.t('ABRIR FICHA') + '</a>' +
      '<button class="boton fantasma" type="button" data-qr-copiar="' + U.esc(enlace) + '">' + U.t('COPIAR ENLACE') + '</button></div>' +
      '<p class="nota-demo">' + U.t('Escanea este código para abrir la ficha del producto.') + '</p>');
  }

  function abrirZoom(productoId, indice) {
    const producto = L.producto(productoId);
    if (!producto || !producto.fotos.length) return;
    const total = producto.fotos.length;
    const actual = ((Number(indice) || 0) % total + total) % total;
    U.estado.zoomProductoId = productoId;
    U.estado.zoomFoto = actual;
    const etiqueta = U.fotoEtiqueta(producto, actual);
    U.abrirModal('<div class="zoom-modal"><p class="eyebrow">' + U.esc(producto.nombre) + '</p><h2>' + U.esc(etiqueta) + '</h2>' +
      '<img class="zoom-img" src="' + U.esc(producto.fotos[actual]) + '" alt="' + U.esc(producto.nombre + ' · ' + etiqueta) + '">' +
      (total > 1 ? '<div class="zoom-controles"><button class="boton fantasma" type="button" data-zoom-nav="-1" aria-label="' + U.t('FOTO ANTERIOR') + '">‹</button><span>' + (actual + 1) + ' / ' + total + '</span><button class="boton fantasma" type="button" data-zoom-nav="1" aria-label="' + U.t('FOTO SIGUIENTE') + '">›</button></div>' +
        '<div class="zoom-vistas">' + producto.fotos.map(function (foto, indiceFoto) {
          return '<button type="button" class="' + (indiceFoto === actual ? 'activo' : '') + '" data-zoom-vista="' + indiceFoto + '" aria-label="' + U.esc(U.fotoEtiqueta(producto, indiceFoto)) + '">' + U.esc(U.fotoEtiqueta(producto, indiceFoto)) + '</button>';
        }).join('') + '</div>' : '') + '</div>');
  }

  function abrirProducto(id) {
    U.navegar('producto', { producto: id });
  }

  function añadirRapido(id) {
    const producto = L.producto(id);
    if (!producto) return;
    if (producto.dropId) {
      const drop = L.drops().find(function (d) { return d.id === producto.dropId; });
      if (drop && new Date(drop.fecha).getTime() > Date.now()) { U.toast('Este producto se desbloquea cuando termine la cuenta atrás.'); abrirProducto(id); return; }
    } else {
      const pendiente = L.drops().find(function (d) { return new Date(d.fecha).getTime() > Date.now(); });
      if (pendiente) { U.toast('La tienda se revelará cuando termine la cuenta atrás.'); return; }
    }
    const usuario = L.usuarioActual();
    if (producto.vip && !(usuario && usuario.vip)) {
      U.toast('Esta prenda es exclusiva VIP.');
      abrirProducto(id);
      return;
    }
    const talla = producto.tallas.find(function (t) { return Number(producto.stock[t] || 0) > 0; });
    if (!talla) throw new Error('Prenda agotada. Puedes pedir un aviso de restock.');
    const color = (producto.colores[0] || {}).nombre || 'ÚNICA';
    L.agregarCarrito(id, talla, color, 1);
    U.renderCart();
    U.renderTop();
    U.abrirDrawer('cart');
    U.toast(producto.nombre + ' añadido a tu cesta.');
  }

  function comprarLook(id) {
    const pendiente = L.drops().find(function (d) { return new Date(d.fecha).getTime() > Date.now(); });
    if (pendiente) { U.toast('La tienda se revelará cuando termine la cuenta atrás.'); return; }
    const look = L.looks().find(function (l) { return l.id === id; });
    if (!look) return;
    const usuario = L.usuarioActual();
    let añadidos = 0;
    look.ids.forEach(function (productoId) {
      const producto = L.producto(productoId);
      if (!producto || (producto.vip && !(usuario && usuario.vip))) return;
      const talla = producto.tallas.find(function (t) { return Number(producto.stock[t] || 0) > 0; });
      if (!talla) return;
      try {
        L.agregarCarrito(productoId, talla, (producto.colores[0] || {}).nombre || 'ÚNICA', 1);
        añadidos += 1;
      } catch (error) {}
    });
    U.renderCart();
    U.renderTop();
    U.abrirDrawer('cart');
    U.toast(añadidos ? 'Look añadido a tu cesta.' : 'No hay piezas disponibles de este look.');
  }

  function abrirCheckout() {
    if (!L.cartTotals().lineas.length) throw new Error('Tu cesta está vacía.');
    const usuario = L.usuarioActual();
    const direccion = usuario && usuario.direcciones[0];
    const tiendas = L.tiendas();
    const entregaActual = L.db().checkout && L.db().checkout.entrega === 'tienda' && tiendas.length ? 'tienda' : 'domicilio';
    const tiendaActual = L.db().checkout && L.db().checkout.tiendaId && L.tienda(L.db().checkout.tiendaId) ? L.db().checkout.tiendaId : (tiendas[0] || {}).id;
    L.configurarCheckout(entregaActual, tiendaActual);
    const totales = L.cartTotals();
    U.abrirModal('<h2>FINALIZAR COMPRA</h2><p class="nota-demo">Revisa tus datos de entrega antes de confirmar el pedido.</p>' +
      '<form class="formulario" data-checkout-form>' +
      '<label>Nombre y apellidos<input name="nombre" required value="' + U.esc(usuario ? usuario.nombre : '') + '"></label>' +
      '<label>Correo<input name="email" type="email" required value="' + U.esc(usuario ? usuario.email : '') + '"></label>' +
      '<div class="selector-tallas"><label class="check"><input type="radio" name="entrega" value="domicilio"' + (entregaActual === 'domicilio' ? ' checked' : '') + '> ENVÍO A DOMICILIO</label>' +
      '<label class="check"><input type="radio" name="entrega" value="tienda"' + (entregaActual === 'tienda' ? ' checked' : '') + '> RECOGER EN TIENDA</label></div>' +
      '<div data-checkout-direccion style="' + (entregaActual === 'tienda' ? 'display:none' : '') + '">' +
      '<label>Dirección<input name="direccion" required value="' + U.esc(direccion ? direccion.direccion : '') + '"></label>' +
      '<div class="form-grid"><label>Código postal<input name="postal" required value="' + U.esc(direccion ? direccion.postal : '') + '"></label><label>Ciudad<input name="ciudad" required value="' + U.esc(direccion ? direccion.ciudad : '') + '"></label></div></div>' +
      '<label data-checkout-tienda style="' + (entregaActual === 'tienda' ? '' : 'display:none') + '">Tienda de recogida<select name="tiendaId">' +
      tiendas.map(function (t) { return '<option value="' + U.esc(t.id) + '"' + (tiendaActual === t.id ? ' selected' : '') + '>' + U.esc(t.nombre) + ' · ' + U.esc(t.ciudad) + '</option>'; }).join('') + '</select></label>' +
      '<label>Método de pago<select name="pago"><option>Tarjeta</option><option>Bizum</option><option>Contrarreembolso</option></select></label>' +
      '<p class="nota-demo">' + U.t('Tus datos se usan solo para gestionar tu pedido.') + '</p>' +
      '<div class="totales" data-checkout-totales><div class="linea"><span>Envío</span><span data-checkout-envio>' + U.money(totales.envio) + '</span></div><div class="total"><span>Total a pagar</span><span data-checkout-total>' + U.money(totales.total) + '</span></div></div>' +
      '<button class="boton principal" type="submit">CONFIRMAR PEDIDO</button></form>');
  }

  function actualizarCheckoutEntrega() {
    const formulario = document.querySelector('[data-checkout-form]');
    if (!formulario) return;
    const entrega = formulario.querySelector('[name="entrega"]:checked');
    if (!entrega) return;
    const direccion = formulario.querySelector('[data-checkout-direccion]');
    const tienda = formulario.querySelector('[data-checkout-tienda]');
    const camposDireccion = direccion ? Array.prototype.slice.call(direccion.querySelectorAll('input')) : [];
    if (direccion) direccion.style.display = entrega.value === 'tienda' ? 'none' : '';
    if (tienda) tienda.style.display = entrega.value === 'tienda' ? '' : 'none';
    camposDireccion.forEach(function (campo) { campo.required = entrega.value !== 'tienda'; });
    const tiendaId = tienda ? (formulario.querySelector('[name="tiendaId"]') || {}).value : '';
    L.configurarCheckout(entrega.value, tiendaId);
    const totales = L.cartTotals();
    const envio = formulario.querySelector('[data-checkout-envio]');
    const total = formulario.querySelector('[data-checkout-total]');
    if (envio) envio.textContent = U.money(totales.envio);
    if (total) total.textContent = U.money(totales.total);
  }

  function confirmacionPedido(pedido) {
    U.abrirModal('<div class="confirmacion"><div class="check-verde">✓</div><h2>PEDIDO CONFIRMADO</h2>' +
      '<p>Tu pedido <b>' + U.esc(pedido.id) + '</b> se ha registrado correctamente.</p>' +
      '<p>Has ganado <b>' + Number(pedido.coinsGanados || 0) + ' LAL Coins</b>.</p>' +
      '<div class="detalle-acciones"><button class="boton principal" type="button" data-order="' + U.esc(pedido.id) + '">VER PEDIDO</button>' +
      '<button class="boton secundario" type="button" data-modal-close>SEGUIR COMPRANDO</button></div></div>');
  }

  function leerArchivo(archivo) {
    return new Promise(function (resolver, rechazar) {
      const lector = new FileReader();
      lector.onload = function () { resolver(String(lector.result)); };
     lector.onerror = function () { rechazar(new Error('No se pudo leer una imagen.')); };
      lector.readAsDataURL(archivo);
    });
  }

  function leerTexto(archivo) {
    return new Promise(function (resolver, rechazar) {
      const lector = new FileReader();
      lector.onload = function () { resolver(String(lector.result)); };
      lector.onerror = function () { rechazar(new Error('No se pudo leer el CSV.')); };
      lector.readAsText(archivo);
    });
  }

  document.addEventListener('keydown', function (evento) {
    const raiz = document.getElementById('modalRoot');
    if (!raiz || raiz.hidden) return;
    const modal = raiz.querySelector('.modal');
    if (!modal || !modal.querySelector('.zoom-modal')) return;
    const actual = Number(U.estado.zoomFoto || 0);
    const producto = U.estado.zoomProductoId ? L.producto(U.estado.zoomProductoId) : null;
    if (!producto || !producto.fotos.length) return;
    const total = producto.fotos.length;
    const siguiente = evento.key === 'ArrowLeft' ? (actual - 1 + total) % total : evento.key === 'ArrowRight' ? (actual + 1) % total : -1;
    if (siguiente >= 0) {
      evento.preventDefault();
      abrirZoom(U.estado.zoomProductoId, siguiente);
    }
  });

  document.addEventListener('click', accion(async function (evento) {
    const objetivo = evento.target;

    if (objetivo.closest('[data-modal-close]') || objetivo.matches('[data-modal]')) {
      accionConfirmada = null;
      U.cerrarModal();
      return;
    }
    if (objetivo.closest('[data-confirm-yes]')) {
      const accionPendiente = accionConfirmada;
      accionConfirmada = null;
      U.cerrarModal();
      if (accionPendiente) accionPendiente();
      return;
    }
    if (objetivo.id === 'menuOverlay' || objetivo.id === 'cartOverlay' || objetivo.closest('[data-close]')) {
      U.cerrarDrawers();
      return;
    }
    if (objetivo.closest('#menuBtn')) {
      U.abrirDrawer('menu');
      return;
    }
    if (objetivo.closest('#cartBtn')) {
      U.abrirDrawer('cart');
      return;
    }
    if (objetivo.closest('#searchBtn')) {
      U.alternarBuscador();
      return;
    }
    if (objetivo.closest('#searchClose')) {
      U.alternarBuscador(false);
      return;
    }

    const control = objetivo.closest('button, [role="button"]');
    if (!control) return;

    if (control.matches('[data-coins-open]') || control.closest('[data-coins-open]')) {
      abrirCoins();
      return;
    }

    if (control.dataset.togglePass !== undefined) {
      const campo = control.parentElement ? control.parentElement.querySelector('input') : null;
      if (campo) {
        const visible = campo.type === 'text';
        campo.type = visible ? 'password' : 'text';
        control.textContent = visible ? 'VER' : 'OCULTAR';
        control.setAttribute('aria-label', visible ? 'Mostrar contraseña' : 'Ocultar contraseña');
      }
      return;
    }

    if (control.dataset.loadMore !== undefined) {
      U.estado.pagina += 1;
      U.renderStore();
      return;
    }
    if (control.dataset.legalTab) {
      U.estado.legalTab = control.dataset.legalTab;
      P.renderLegal();
      return;
    }
    if (control.dataset.nav) {
      U.navegar(control.dataset.nav, {
        perfilTab: control.dataset.perfilTab,
        adminTab: control.dataset.adminTab,
        scroll: control.dataset.scroll
      });
      return;
    }
    if (control.dataset.cat) {
      U.navegar('tienda', { categoria: control.dataset.cat });
      return;
    }
    if (control.dataset.filtroHome) {
      U.navegar('tienda', { filtroHome: control.dataset.filtroHome });
      return;
    }
    if (control.dataset.dropShop) {
      const drop = L.drops().find(function (d) { return d.id === control.dataset.dropShop; });
      if (drop && new Date(drop.fecha).getTime() > Date.now()) {
        U.toast('La colección se abrirá cuando termine la cuenta atrás.');
        return;
      }
      U.navegar('tienda', { dropId: control.dataset.dropShop });
      return;
    }
    if (control.dataset.look) {
      comprarLook(control.dataset.look);
      return;
    }
    if (control.dataset.fav) {
      L.alternarFavorito(control.dataset.fav);
      U.renderAll();
      U.toast(L.esFavorito(control.dataset.fav) ? 'Guardado en favoritos.' : 'Quitado de favoritos.');
      return;
    }
    if (control.dataset.add) {
      añadirRapido(control.dataset.add);
      return;
    }
    if (control.dataset.addDetail) {
      const seleccion = U.estado.seleccion;
      if (!seleccion.talla) throw new Error('Elige una talla.');
      const producto = L.producto(control.dataset.addDetail);
      if (producto && producto.dropId) {
        const drop = L.drops().find(function (d) { return d.id === producto.dropId; });
        if (drop && new Date(drop.fecha).getTime() > Date.now()) { U.toast('Este producto se desbloquea cuando termine la cuenta atrás.'); return; }
      } else {
        const pendiente = L.drops().find(function (d) { return new Date(d.fecha).getTime() > Date.now(); });
        if (pendiente) { U.toast('La tienda se revelará cuando termine la cuenta atrás.'); return; }
      }
      L.agregarCarrito(control.dataset.addDetail, seleccion.talla, seleccion.color, seleccion.cantidad);
      U.renderCart();
      U.renderTop();
      U.abrirDrawer('cart');
      U.toast('Añadido a tu cesta.');
      return;
    }
    if (control.dataset.producto) {
      abrirProducto(control.dataset.producto);
      return;
    }
    if (control.dataset.galeria !== undefined) {
      U.estado.seleccion.foto = Number(control.dataset.galeria);
      U.renderProduct();
      return;
    }
    if (control.dataset.zoomNav !== undefined) {
      abrirZoom(U.estado.zoomProductoId, U.estado.zoomFoto + Number(control.dataset.zoomNav));
      return;
    }
    if (control.dataset.zoomVista !== undefined) {
      abrirZoom(U.estado.zoomProductoId, Number(control.dataset.zoomVista));
      return;
    }
    if (control.dataset.zoom) {
      abrirZoom(control.dataset.zoomProducto || U.estado.productoId, control.dataset.zoomFoto || 0);
      return;
    }
    if (control.dataset.seleccionTalla) {
      U.estado.seleccion.talla = control.dataset.seleccionTalla;
      U.renderProduct();
      return;
    }
    if (control.dataset.seleccionColor) {
      U.estado.seleccion.color = control.dataset.seleccionColor;
      U.renderProduct();
      return;
    }
    if (control.dataset.cantidad) {
      const producto = L.producto(U.estado.productoId);
      const delta = Number(control.dataset.cantidad);
      const maximo = producto ? Number(producto.stock[U.estado.seleccion.talla] || 0) : 1;
      U.estado.seleccion.cantidad = Math.max(1, Math.min(maximo || 1, U.estado.seleccion.cantidad + delta));
      U.renderProduct();
      return;
    }
    if (control.dataset.guiaTallas !== undefined) {
      const producto = L.producto(U.estado.productoId);
      if (producto && producto.categoria === 'ZAPATILLAS') {
        U.abrirModal('<h2>GUÍA DE TALLAS</h2><p class="eyebrow">CALZADO · NUMERACIÓN EUROPEA</p><div class="tabla-contenedor"><table class="tabla"><thead><tr><th>EU</th><th>CM PIE (aprox.)</th></tr></thead><tbody>' +
          [['36','23.0'],['37','23.6'],['38','24.3'],['39','25.0'],['40','25.6'],['41','26.3'],['42','27.0'],['43','27.6'],['44','28.3'],['45','29.0']].map(function (fila) { return '<tr><td>' + fila[0] + '</td><td>' + fila[1] + '</td></tr>'; }).join('') +
          '</tbody></table></div>');
      } else {
        U.abrirModal('<h2>GUÍA DE TALLAS</h2><div class="tabla-contenedor"><table class="tabla"><thead><tr><th>TALLA</th><th>PECHO</th><th>CINTURA</th><th>CADERA</th></tr></thead><tbody>' +
          [['XS', '82 cm', '64 cm', '88 cm'], ['S', '88 cm', '70 cm', '94 cm'], ['M', '94 cm', '76 cm', '100 cm'], ['L', '100 cm', '82 cm', '106 cm'], ['XL', '108 cm', '90 cm', '114 cm']].map(function (fila) { return '<tr><td>' + fila[0] + '</td><td>' + fila[1] + '</td><td>' + fila[2] + '</td><td>' + fila[3] + '</td></tr>'; }).join('') + '</tbody></table></div>');
      }
      return;
    }
    if (control.dataset.cartQty) {
      L.cambiarCantidad(control.dataset.cartQty, Number(control.dataset.delta));
      U.renderCart();
      U.renderTop();
      return;
    }
    if (control.dataset.cartRemove) {
      L.quitarLinea(control.dataset.cartRemove);
      U.renderCart();
      U.renderTop();
      return;
    }
    if (control.dataset.quitarPromo !== undefined) {
      L.db().promoAplicada = null;
      L.guardar();
      U.renderCart();
      return;
    }
    if (control.dataset.quitarGift !== undefined) {
      L.db().giftAplicada = null;
      L.guardar();
      U.renderCart();
      return;
    }
    if (control.dataset.checkout !== undefined) {
      abrirCheckout();
      return;
    }
    if (control.dataset.authMode) {
      U.estado.authMode = control.dataset.authMode;
      P.renderProfile();
      return;
    }
    if (control.matches('[data-email-resend]')) {
      control.disabled = true;
      try {
        await L.reenviarRegistroEmail();
        P.renderProfile();
        U.toast('Correo de verificación reenviado.');
      } catch (e) {
        control.disabled = false;
        throw e;
      }
      return;
    }
    if (control.matches('[data-email-cancel]')) {
      L.cancelarRegistroEmail();
      U.estado.authMode = 'registro';
      P.renderProfile();
      U.toast('Registro cancelado. Puedes corregir tus datos.');
      return;
    }
    if (control.dataset.logout !== undefined) {
      L.logout();
      U.estado.perfilTab = 'resumen';
      U.renderAll();
      U.toast('Sesión cerrada.');
      return;
    }
    if (control.dataset.perfilTab) {
      U.estado.perfilTab = control.dataset.perfilTab;
      P.renderProfile();
      return;
    }
    if (control.dataset.adminTab) {
      U.estado.adminTab = control.dataset.adminTab;
      P.renderAdmin();
      return;
    }
    if (control.dataset.staffMode) {
      L.cambiarModoStaff(control.dataset.staffMode);
      P.renderStaff();
      return;
    }
    if (control.dataset.staffLogout !== undefined) {
      L.logoutStaff();
      P.renderStaff();
      U.toast('Fichaje cerrado.');
      return;
    }
    if (control.dataset.adminTienda) {
      U.estado.adminTiendaId = control.dataset.adminTienda;
      U.estado.adminTab = 'jornada';
      P.renderAdmin();
      U.toast('Tienda seleccionada.');
      return;
    }
    if (control.dataset.adminCambiarTienda !== undefined) {
      U.estado.adminTiendaId = '';
      U.estado.adminTab = 'jornada';
      P.renderAdmin();
      return;
    }
    if (control.dataset.order) {
      U.estado.orderId = control.dataset.order;
      U.navegar('pedido');
      return;
    }
    if (control.dataset.orderEstado) {
      L.cambiarEstadoPedido(control.dataset.orderEstado, control.dataset.estado);
      P.renderOrder();
      U.toast('Estado actualizado.');
      return;
    }
    if (control.dataset.vipToggle) {
      L.alternarVip(control.dataset.vipToggle);
      P.renderAdmin();
      U.toast('Acceso VIP actualizado.');
      return;
    }
    if (control.dataset.vipRequest !== undefined) {
      const usuario = L.usuarioActual();
      if (!usuario) return;
      L.db().outbox.unshift({ id: L.uid('ob'), para: usuario.email, asunto: 'Solicitud VIP', cuerpo: usuario.nombre + ' solicita acceso VIP.', estado: 'pendiente', fecha: new Date().toISOString() });
      L.db().notifications.unshift({ id: L.uid('nt'), texto: 'Solicitud VIP registrada. Te avisaremos pronto.', fecha: new Date().toISOString(), leida: false });
      L.guardar();
      P.renderProfile();
      U.toast('Solicitud enviada.');
      return;
    }
    if (control.dataset.fotoEliminar !== undefined) {
      const indiceFoto = Number(control.dataset.fotoEliminar);
      const areaFotos = document.querySelector('[name="fotosTexto"]');
      const fotosAdmin = P.lineasFoto(areaFotos ? areaFotos.value : '');
      fotosAdmin.splice(Math.max(0, indiceFoto), 1);
      if (areaFotos) areaFotos.value = fotosAdmin.join('\n');
      P.actualizarPortades();
      return;
    }
    if (control.dataset.adminAction === 'nuevo-producto') {
      P.abrirProductoForm();
      return;
    }
    if (control.dataset.adminAction === 'importar-csv') {
      U.abrirModal('<h2>IMPORTAR PRODUCTOS CSV</h2>' +
        '<p class="nota-demo">Columnas: nombre, precio, precioAnterior, categoria, descripcion, tallas, colores, stock, fotos, nuevo, bestseller, vip, destacado, dropId. Separa varios valores con |.</p>' +
        '<form class="form-grid" data-csv-form><label class="ancho">Pega el CSV<textarea name="csv" rows="8" required placeholder="nombre,precio,categoria,tallas,colores,stock,fotos&#10;CHAQUETA CHROME,129,CHAQUETAS,S|M|L,Negro#111111|Plata#dfe6ed,S:5|M:3,imagenes/prenda.jpg"></textarea></label>' +
        '<label class="ancho">O elige un archivo .csv<input type="file" accept=".csv,text/csv" data-csv-archivo></label>' +
        '<button class="boton principal ancho" type="submit">IMPORTAR PRENDAS</button></form>');
      return;
    }
    if (control.dataset.adminAction === 'guardar-productos') {
      L.guardar();
      P.renderAdmin();
      U.renderAll();
      U.toast('Productos guardados.');
      return;
    }
    if (control.dataset.editProduct) {
      P.abrirProductoForm(control.dataset.editProduct);
      return;
    }
    if (control.dataset.deleteProduct) {
      confirmar('¿Borrar esta prenda del catálogo?', function () {
        L.eliminarProducto(control.dataset.deleteProduct);
        U.renderAll();
        U.toast('Prenda eliminada.');
      });
      return;
    }
    if (control.dataset.editCat) {
      P.abrirCategoriaEdit(control.dataset.editCat);
      return;
    }
    if (control.dataset.deleteCat) {
      confirmar('¿Eliminar la categoría ' + control.dataset.deleteCat + '?', function () {
        L.eliminarCategoria(control.dataset.deleteCat);
        U.estado.filtros.categoria = 'TODO';
        U.renderAll();
      });
      return;
    }
    if (control.matches('[data-qr-producto]')) {
      abrirQR(control.dataset.qrProducto);
      return;
    }
    if (control.matches('[data-qr-copiar]')) {
      const enlace = control.dataset.qrCopiar;
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(enlace);
      U.toast(U.t('Enlace listo para copiar.'));
      return;
    }
    if (control.id === 'idiomaBtn') {
      const idiomas = window.LALI18N.idiomas();
      const actual = window.LALI18N.idioma();
      const indice = idiomas.findIndex(function (item) { return item.codigo === actual; });
      window.LALI18N.establecer(idiomas[(indice + 1) % idiomas.length].codigo);
      return;
    }
    if (control.id === 'monedaBtn') {
      const monedas = window.LALI18N.monedas();
      const indice = monedas.indexOf(window.LALI18N.moneda());
      window.LALI18N.establecerMoneda(monedas[(indice + 1) % monedas.length]);
      return;
    }
    if (control.matches('[data-exportar-datos]')) {
      descargarTexto('lal-mis-datos.json', L.exportarDatosUsuario());
      U.toast(U.t('Datos descargados.'));
      return;
    }
    if (control.matches('[data-borrar-datos]')) {
      confirmar(U.t('¿Borrar tus datos personales de este dispositivo?'), function () {
        L.borrarDatosUsuario();
        U.renderAll();
        U.toast(U.t('Datos eliminados.'));
      });
      return;
    }
    if (control.matches('[data-procesar-cola]')) {
      L.procesarCola().then(function (resultado) {
        P.renderAdmin();
        U.toast(resultado.enviados + ' evento(s) procesados, ' + resultado.pendientes + ' pendiente(s).');
      });
      return;
    }
    if (control.matches('[data-sincronizar-stock]')) {
      L.sincronizarStock().then(function (resultado) {
        P.renderAdmin();
        U.renderStore();
        U.toast(resultado.modo === 'demo' ? 'Sin endpoint configurado: no se modificaron existencias.' : 'Stock sincronizado.');
      });
      return;
    }
    if (control.matches('[data-reserva-estado]')) {
      L.cambiarEstadoReserva(control.dataset.reservaEstado, control.dataset.estado);
      P.renderAdmin();
      U.toast('Reserva actualizada.');
      return;
    }
    if (control.matches('[data-devolucion-estado]')) {
      L.cambiarEstadoDevolucion(control.dataset.devolucionEstado, control.dataset.estado);
      P.renderAdmin();
      U.toast('Devolución actualizada.');
      return;
    }
    if (control.dataset.resetDemo !== undefined) {
      confirmar('Esto borrará los cambios locales guardados en este dispositivo y restaurará los datos iniciales.', function () {
        L.reiniciarDemo();
        U.estado.filtros = { categoria: 'TODO', talla: 'TODO', color: 'TODO', precio: 'TODO', orden: 'destacados', vip: false, stock: false, q: '', dropId: 'TODO' };
        U.renderAll();
        U.toast('Datos restaurados.');
      });
    }
  }));

  document.addEventListener('change', accion(async function (evento) {
    const control = evento.target;
    if (control.matches('[data-product-categoria]')) {
      const productoId = (control.form && control.form.dataset.productForm) || '';
      window.LALPAGES.renderTallasForm(productoId ? L.producto(productoId) : null, control.value);
      return;
    }
    if (control.matches('[data-stock-producto]')) {
      const form = control.closest('form');
      const talla = form ? form.querySelector('[data-stock-talla]') : null;
      if (talla) { const p = L.producto(control.value); talla.innerHTML = (p ? p.tallas : L.TALLAS).map(function (t) { return '<option value="' + U.esc(t) + '">' + U.esc(t) + '</option>'; }).join(''); }
      return;
    }
    if (control.matches('[data-pos-producto]')) {
      const form = control.closest('form');
      const talla = form ? form.querySelector('[data-pos-talla]') : null;
      if (talla) { const p = L.producto(control.value); talla.innerHTML = (p ? p.tallas : L.TALLAS).map(function (t) { return '<option value="' + U.esc(t) + '">' + U.esc(t) + '</option>'; }).join(''); }
      return;
    }
    if (control.id === 'filtroCategoria') U.estado.filtros.categoria = control.value;
    else if (control.id === 'filtroTalla') U.estado.filtros.talla = control.value;
    else if (control.id === 'filtroColor') U.estado.filtros.color = control.value;
    else if (control.id === 'filtroPrecio') U.estado.filtros.precio = control.value;
    else if (control.id === 'filtroOrden') U.estado.filtros.orden = control.value;
    else if (control.id === 'filtroVip') U.estado.filtros.vip = control.checked;
    else if (control.id === 'filtroStock') U.estado.filtros.stock = control.checked;
    else if (control.matches('[data-csv-archivo]')) {
      const archivo = (control.files || [])[0];
      if (!archivo) return;
      const area = document.querySelector('[data-csv-form] [name="csv"]');
      if (area) area.value = await leerTexto(archivo);
      U.toast('CSV cargado. Revisa el texto antes de importar.');
      return;
    } else if (control.matches('[data-use-coins]')) {
      L.usarCoins(control.checked);
      U.renderCart();
      U.renderTop();
      return;
    } else if (control.matches('[data-order-status]')) {
      L.cambiarEstadoPedido(control.dataset.orderStatus, control.value);
      P.renderAdmin();
      U.toast('Estado del pedido actualizado.');
      return;
    } else if (control.matches('[data-portadas] input')) {
      P.actualizarPortadas();
      return;
    } else if (control.matches('[data-fotos-archivo]')) {
      const area = document.querySelector('[name="fotosTexto"]');
      if (!area) return;
      const archivos = Array.from(control.files || []).slice(0, 8);
      for (let i = 0; i < archivos.length; i += 1) {
        const contenido = await leerArchivo(archivos[i]);
        area.value += (area.value.trim() ? '\n' : '') + contenido;
      }
      P.actualizarPortadas();
      U.toast(archivos.length + ' imagen(es) añadidas.');
      return;
    } else return;
    if (String(control.id || '').indexOf('filtro') === 0) U.estado.pagina = 1;
    U.renderStore();
  }));

  document.addEventListener('input', accion(function (evento) {
    if (evento.target && evento.target.name === 'fotosTexto') P.actualizarPortadas();
  }));

  document.addEventListener('change', accion(function (evento) {
    if (!evento.target) return;
    if (evento.target.name === 'entrega' || evento.target.name === 'tiendaId') actualizarCheckoutEntrega();
  }));

  document.addEventListener('submit', accion(async function (evento) {
    const formulario = evento.target;
    evento.preventDefault();
    const datos = new FormData(formulario);

    if (formulario.id === 'searchBar') {
      U.estado.filtros.q = String(datos.get('buscar') || document.getElementById('buscarInput').value || '').trim();
      U.navegar('tienda');
      return;
    }
    if (formulario.id === 'newsletterForm') {
      L.unirseNewsletter(String(datos.get('newsEmail') || ''));
      formulario.reset();
      U.toast('Te has unido a la lista privada.');
      return;
    }
    if (formulario.matches('[data-promo-form]')) {
      L.aplicarPromo(String(datos.get('codigo') || ''));
      U.renderCart();
      U.toast('Promoción aplicada.');
      return;
    }
    if (formulario.matches('[data-gift-form]')) {
      L.aplicarGift(String(datos.get('codigo') || ''));
      U.renderCart();
      U.toast('Tarjeta regalo aplicada.');
      return;
    }
    if (formulario.matches('[data-checkout-form]')) {
      const envio = {
        nombre: String(datos.get('nombre') || '').trim(),
        email: String(datos.get('email') || '').trim(),
        direccion: String(datos.get('direccion') || '').trim(),
        postal: String(datos.get('postal') || '').trim(),
        ciudad: String(datos.get('ciudad') || '').trim(),
        entrega: String(datos.get('entrega') || 'domicilio'),
        tiendaId: String(datos.get('tiendaId') || ''),
        pago: String(datos.get('pago') || 'Demo')
      };
      const pedido = L.confirmarPedido(envio);
      U.renderAll();
      confirmacionPedido(pedido);
      return;
    }
    if (formulario.matches('[data-auth-form]')) {
      const modo = formulario.dataset.authForm;
      if (modo === 'registro') {
        await L.iniciarRegistroEmail({
          nombre: datos.get('nombre'),
          email: datos.get('email'),
          pass: datos.get('pass')
        });
        U.estado.authMode = 'registro';
        P.renderProfile();
        U.toast(window.LALFirebase && window.LALFirebase.configurada() ? 'Te hemos enviado un correo de verificación. Revisa tu bandeja y spam.' : 'Falta configurar Firebase para enviar el correo de verificación.');
        return;
      } else if (modo === 'admin') {
        await L.login(datos.get('usuario'), datos.get('pass'));
        U.estado.adminTab = 'jornada';
        U.estado.adminTiendaId = '';
        U.navegar('admin');
        U.toast('Acceso administrador concedido.');
        return;
      } else {
        await L.login(datos.get('email'), datos.get('pass'));
        U.renderAll();
        U.toast('Bienvenido a LaL.');
        return;
      }
    }
    if (formulario.matches('[data-address-form]')) {
      const usuario = L.usuarioActual();
      if (!usuario) return;
      usuario.direcciones.push({
        id: L.uid('dir'),
        nombre: String(datos.get('nombre') || '').trim(),
        direccion: String(datos.get('direccion') || '').trim(),
        postal: String(datos.get('postal') || '').trim(),
        ciudad: String(datos.get('ciudad') || '').trim()
      });
      L.guardar();
      P.renderProfile();
      U.toast('Dirección guardada.');
      return;
    }
    if (formulario.matches('[data-review-form]')) {
      const usuario = L.usuarioActual();
      L.agregarOpinion(formulario.dataset.reviewForm, datos.get('estrellas'), datos.get('texto'), usuario ? usuario.nombre : 'INVITADO');
      U.renderProduct();
      U.toast('Opinión publicada.');
      return;
    }
    if (formulario.matches('[data-restock-form]')) {
      L.avisoRestock(formulario.dataset.restockForm, U.estado.seleccion.talla, datos.get('email'));
      formulario.reset();
      return;
    }
    if (formulario.matches('[data-return-form]')) {
      L.solicitarDevolucion(formulario.dataset.returnForm, datos.get('motivo'), datos.get('tipo'), datos.get('tienda'));
      P.renderOrder();
      U.toast('Devolución solicitada.');
      return;
    }
    if (formulario.matches('[data-privacy-form]')) {
      L.actualizarPrivacidad({ marketing: datos.has('marketing'), analitica: datos.has('analitica') });
      P.renderProfile();
      U.toast(U.t('Preferencias guardadas.'));
      return;
    }
    if (formulario.matches('[data-password-form]')) {
      L.cambiarContrasena(datos.get('actual'), datos.get('nueva'));
      formulario.reset();
      U.toast(U.t('Contraseña actualizada.'));
      return;
    }
    if (formulario.matches('[data-integration-form]')) {
      ['pedidos', 'stock', 'notificaciones', 'tiendas'].forEach(function (clave) {
        L.configurarIntegracion(clave, {
          endpoint: datos.get(clave),
          activo: datos.has('activo_' + clave)
        });
      });
      L.configurarPasarela({ endpoint: datos.get('pagos'), activo: datos.has('activo_pagos') });
      P.renderAdmin();
      U.toast('Integraciones guardadas.');
      return;
    }
    if (formulario.matches('[data-email-config-form]')) {
      const cfg = L.db().config;
      cfg.email = {
        endpoint: String(datos.get('endpoint') || '').trim(),
        activo: datos.has('activo')
      };
      L.registrarAuditoria('config', 'Configuración email actualizada');
      L.guardar();
      P.renderAdmin();
      U.toast('Configuración de email guardada.');
      return;
    }
    if (formulario.matches('[data-stock-import-form]')) {
      const resultadoStock = L.importarStock(datos.get('json'));
      P.renderAdmin();
      U.renderStore();
      U.toast(resultadoStock.productos + ' tallas online y ' + resultadoStock.tiendas + ' en tienda actualizadas.');
      return;
    }
    if (formulario.matches('[data-tracking-form]')) {
      L.actualizarTracking(datos.get('pedido'), datos.get('transportista'), datos.get('codigo'), datos.get('url'));
      P.renderAdmin();
      U.toast('Seguimiento guardado y notificación encolada.');
      return;
    }
    if (formulario.matches('[data-store-form]')) {
      L.crearTienda({
        nombre: datos.get('nombre'), ciudad: datos.get('ciudad'), direccion: datos.get('direccion'),
        postal: datos.get('postal'), horario: datos.get('horario')
      });
      P.renderAdmin();
      U.toast('Tienda añadida.');
      return;
    }
    if (formulario.matches('[data-store-stock-form]')) {
      L.actualizarStockTienda(datos.get('tienda'), datos.get('producto'), datos.get('talla'), datos.get('cantidad'));
      P.renderAdmin();
      U.toast('Stock de tienda actualizado.');
      return;
    }
    if (formulario.matches('[data-pos-form]')) {
      L.registrarVentaTienda({
        tiendaId: datos.get('tienda'), productoId: datos.get('producto'),
        talla: datos.get('talla'), cantidad: datos.get('cantidad'), pago: datos.get('pago')
      });
      P.renderAdmin();
      U.toast('Venta presencial registrada.');
      return;
    }
    if (formulario.matches('[data-staff-login-form]')) {
      L.loginStaff(datos.get('usuario'), datos.get('pass'), datos.get('tienda'), datos.get('modo'));
      P.renderStaff();
      U.toast('Fichaje de entrada registrado.');
      return;
    }
    if (formulario.matches('[data-staff-scan-form]')) {
      const raw = String(datos.get('codigo') || '').trim();
      let id = raw;
      const m = raw.match(/producto=([^&\s]+)/i);
      if (m) id = decodeURIComponent(m[1]);
      const m2 = raw.match(/LAL:([A-Za-z0-9_-]+)/i);
      if (m2) id = m2[1];
      const p = L.producto(id);
      if (!p) throw new Error('No se encontró esa prenda. Escanea un QR de LaL.');
      abrirQR(p.id);
      formulario.reset();
      return;
    }
    if (formulario.matches('[data-staff-stock-form]')) {
      const sesion = L.staffSesion ? L.staffSesion() : null;
      if (!sesion) throw new Error('Inicia sesión de personal.');
      L.actualizarStockTienda(sesion.tiendaId, datos.get('producto'), String(datos.get('talla') || '').toUpperCase(), datos.get('cantidad'));
      P.renderStaff();
      U.toast('Stock de almacén actualizado.');
      return;
    }
    if (formulario.matches('[data-csv-form]')) {
      const importados = L.importarProductosCSV(datos.get('csv'));
      U.cerrarModal();
      U.estado.pagina = 1;
      P.renderAdmin();
      U.renderStore();
      U.toast(importados.length + ' prenda(s) importada(s).');
      return;
    }
    if (formulario.matches('[data-product-form]')) {
      const fotos = P.lineasFoto(datos.get('fotosTexto'));
      const indicePrincipal = Math.max(0, Number(datos.get('portada') || 0));
      if (indicePrincipal > 0 && fotos[indicePrincipal]) {
        const principal = fotos.splice(indicePrincipal, 1)[0];
        fotos.unshift(principal);
      }
      L.guardarProducto({
        id: formulario.dataset.productForm || undefined,
        nombre: datos.get('nombre'),
        precio: datos.get('precio'),
        precioAnterior: datos.get('precioAnterior'),
        categoria: datos.get('categoria'),
        descripcion: datos.get('descripcion'),
        tallas: datos.getAll('tallas'),
        colores: P.parsearColores(datos.get('colores')),
        stock: P.parsearStock(datos.get('stock')),
        fotos: fotos,
        nuevo: datos.has('nuevo'),
        bestseller: datos.has('bestseller'),
        vip: datos.has('vip'),
        publicado: datos.has('publicado'),
        destacado: datos.get('destacado'),
        dropId: datos.get('dropId')
      });
      U.cerrarModal();
      U.renderAll();
      U.toast('Prenda guardada.');
      return;
    }
    if (formulario.matches('[data-edit-category-form]')) {
      const anterior = String(datos.get('anterior') || '');
      const nuevo = String(datos.get('categoria') || '');
      L.editarCategoria(anterior, nuevo);
      U.cerrarModal();
      U.renderAll();
      U.toast('Categoría editada.');
      return;
    }
    if (formulario.matches('[data-category-form]')) {
      L.agregarCategoria(datos.get('nombre'));
      P.renderAdmin();
      U.toast('Categoría creada.');
      return;
    }
    if (formulario.matches('[data-promo-admin-form]')) {
      L.agregarPromo(datos.get('codigo'), datos.get('tipo'), datos.get('valor'), datos.get('min'), datos.has('vip'));
      P.renderAdmin();
      U.toast('Promoción creada.');
      return;
    }
    if (formulario.matches('[data-gift-admin-form]')) {
      L.agregarGift(datos.get('codigo'), datos.get('saldo'));
      P.renderAdmin();
      U.toast('Tarjeta regalo creada.');
      return;
    }
    if (formulario.matches('[data-drop-admin-form]')) {
      const fecha = String(datos.get('fecha') || '');
      L.db().drops.push({
        id: L.uid('drop'),
        nombre: String(datos.get('nombre') || '').trim(),
        fecha: new Date(fecha).toISOString(),
        descripcion: String(datos.get('descripcion') || '').trim(),
        vipEarly: datos.has('vipEarly'),
        estilo: 'cromo'
      });
      L.guardar();
      P.renderAdmin();
      U.renderAll();
      U.toast('Drop creado.');
      return;
    }
    if (formulario.matches('[data-drop-edit-form]')) {
      const id = formulario.dataset.dropId || formulario.getAttribute('data-drop-id');
      const drop = L.drops().find(function (d) { return d.id === id; });
      if (!drop) return;
      drop.nombre = String(datos.get('nombre') || '').trim();
      drop.fecha = new Date(String(datos.get('fecha') || '')).toISOString();
      drop.descripcion = String(datos.get('descripcion') || '').trim();
      drop.vipEarly = datos.has('vipEarly');
      L.guardar();
      P.renderAdmin();
      U.renderAll();
      U.toast('Drop actualizado.');
    }
  }));



  async function procesarVerificacionEmail() {
    const url = new URL(window.location.href);
    const hash = String(window.location.hash || '');
    const mHash = hash.match(/^#verificar=([^&]+)/);
    const modo = url.searchParams.get('mode');
    const oobCode = url.searchParams.get('oobCode');

    if (modo === 'verifyEmail' && oobCode) {
      try {
        let resultado = null;
        if (window.LALFirebase && window.LALFirebase.configurada()) {
          resultado = await L.confirmarVerificacionFirebaseDesdeEnlace(oobCode);
        } else {
          resultado = await L.verificarRegistroEmail(oobCode);
        }
        url.searchParams.delete('mode');
        url.searchParams.delete('oobCode');
        url.searchParams.delete('apiKey');
        url.searchParams.delete('lang');
        url.searchParams.delete('continueUrl');
        const limpia = url.pathname + (url.searchParams.toString() ? '?' + url.searchParams.toString() : '') + '#perfil';
        history.replaceState(null, '', limpia);
        U.estado.authMode = 'login';
        U.estado.perfilTab = 'resumen';
        U.renderAll();
        if (resultado && resultado.verificadoSinSesion) {
          U.toast('Correo verificado. Ahora inicia sesión con tu cuenta.');
        } else {
          U.toast('Correo verificado. Ya puedes entrar en tu cuenta.');
        }
        return;
      } catch (e) {
        url.searchParams.delete('mode');
        url.searchParams.delete('oobCode');
        url.searchParams.delete('apiKey');
        url.searchParams.delete('lang');
        const limpia = url.pathname + (url.searchParams.toString() ? '?' + url.searchParams.toString() : '') + '#perfil';
        history.replaceState(null, '', limpia);
        U.estado.authMode = 'registro';
        U.renderAll();
        U.toast(e && e.message ? e.message : 'No se pudo verificar el correo.');
        return;
      }
    }

    if (mHash) {
      const token = decodeURIComponent(mHash[1] || '');
      try {
        await L.verificarRegistroEmail(token);
        history.replaceState(null, '', window.location.pathname + window.location.search + '#perfil');
        U.estado.authMode = 'login';
        U.estado.perfilTab = 'resumen';
        U.renderAll();
        U.toast('Correo verificado. Ya puedes entrar en tu cuenta.');
      } catch (e) {
        history.replaceState(null, '', window.location.pathname + window.location.search + '#perfil');
        U.estado.authMode = 'registro';
        U.renderAll();
        U.toast(e && e.message ? e.message : 'No se pudo verificar el correo.');
      }
      return;
    }

    if (window.LALFirebase && window.LALFirebase.configurada()) {
      try {
        await window.LALFirebase.esperarAuth();
        const usuario = await L.sincronizarVerificacionFirebase();
        if (usuario && window.location.hash.indexOf('#perfil') === 0) {
          U.renderAll();
        }
      } catch (e) {}
    }
  }

  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('hashchange', accion(async function () {
    await procesarVerificacionEmail();
    await U.aplicarHash();
  }));

  if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('DOMContentLoaded', accion(async function () {
    L.onStorageError = function () {
      U.toast('Almacenamiento lleno: se guardó una copia reducida de las fotos.');
    };
    await L.init();
    window.LALI18N.onCambio = function () { U.renderAll(); actualizarBotonesIntl(); };
    window.LALI18N.onCambioMoneda = function () { U.renderAll(); actualizarBotonesIntl(); };
    actualizarBotonesIntl();
    U.renderAll();
    if (window.LALMotion && window.LALMotion.init) window.LALMotion.init();
    await procesarVerificacionEmail();
    const permitidos = ['inicio', 'tienda', 'producto', 'drops', 'favoritos', 'perfil', 'pedido', 'admin', 'staff', 'legal'];
    const hash = window.location.hash.replace('#', '');
    if (hash.indexOf('producto=') === 0) {
      const productoId = decodeURIComponent(hash.slice('producto='.length));
      U.navegar(L.producto(productoId) ? 'producto' : 'inicio', L.producto(productoId) ? { producto: productoId } : {});
    } else if (hash.indexOf('verificar=') !== 0) {
      U.navegar(permitidos.includes(hash) ? hash : 'inicio');
    }
    window.setInterval(function () { U.actualizarCuentas(); }, 1000);
    if ('serviceWorker' in navigator && /^https?:$/.test(window.location.protocol)) {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    }
  }));
})();
