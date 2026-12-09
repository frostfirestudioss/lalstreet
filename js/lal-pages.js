(function () {
  'use strict';

  const L = window.LAL;
  const U = window.LALUI;
  const paginas = window.LALPAGES = {};

  function esc(valor) { return U.esc(valor); }
  function money(valor) { return U.money(valor); }

  function claseEstado(estado) {
    if (estado === 'enviado' || estado === 'entregado') return 'estado ' + estado;
    if (estado === 'devolucion') return 'estado devolucion';
    return 'estado';
  }

  function listaPedidos(pedidos) {
    if (!pedidos.length) return '<div class="vacio"><h3>Sin pedidos</h3><p>Cuando compres, podrás seguirlo todo desde aquí.</p></div>';
    return pedidos.map(function (pedido) {
      return '<article class="orden-card"><header><b>' + esc(pedido.id) + '</b><span class="' + claseEstado(pedido.estado) + '">' + esc(pedido.estado.toUpperCase()) + '</span></header>' +
        '<p>' + U.fecha(pedido.fecha) + ' · ' + pedido.items.length + ' prenda(s)</p>' +
        '<div class="miniaturas-look">' + pedido.items.slice(0, 4).map(function (item) { return '<img src="' + esc(item.imagen) + '" alt="' + esc(item.nombre) + '">'; }).join('') + '</div>' +
        '<div class="totales"><div class="total"><span>Total</span><span>' + money(pedido.total) + '</span></div></div>' +
        '<button class="boton fantasma" type="button" data-order="' + esc(pedido.id) + '">VER PEDIDO</button></article>';
    }).join('');
  }

  function renderProfile() {
    const destino = document.getElementById('profileContent');
    if (!destino) return;
    const usuario = L.usuarioActual();
    const tabs = [
      ['resumen', 'RESUMEN'], ['pedidos', 'PEDIDOS'], ['direcciones', 'DIRECCIONES'],
      ['coins', 'LAL COINS'], ['vip', 'VIP'], ['opiniones', 'OPINIONES'],
      ['privacidad', U.t('PRIVACIDAD')], ['seguridad', U.t('SEGURIDAD')]
    ];
    let contenido = '';
    if (!usuario) {
      const modo = U.estado.authMode || 'login';
      const pendiente = L.db().emailPendiente;
      if (modo === 'registro' && pendiente && pendiente.email) {
        const firebaseActivo = !!(window.LALFirebase && window.LALFirebase.configurada());
        contenido = '<div class="profile-card"><h3>VERIFICA TU CORREO</h3>' +
          '<p>Hemos enviado un enlace de verificación a <b>' + esc(pendiente.email) + '</b>.</p>' +
          '<p class="nota-demo">Abre el enlace de tu correo para activar la cuenta. Cuando vuelvas a esta web, tu estado se actualizará.</p>' +
          (!firebaseActivo && pendiente.enlace ? '<p class="nota-demo">Enlace de verificación (modo local):<br><a class="enlace" href="' + esc(pendiente.enlace) + '">' + esc(pendiente.enlace) + '</a></p>' : '') +
          (!firebaseActivo ? '<p class="nota-demo">Firebase no está configurado en este proyecto: hasta añadir la configuración, el envío real no puede salir desde lalstreet.es.</p>' : '') +
          '<div class="detalle-acciones" style="margin-top:12px">' +
          '<button class="boton secundario" type="button" data-email-resend ' + (Number(pendiente.reenvios || 0) >= Number(pendiente.maxReenvios || 5) ? 'disabled' : '') + '>REENVIAR CORREO</button>' +
          '<button class="boton fantasma" type="button" data-email-cancel>CAMBIAR DATOS</button>' +
          '</div>' +
          '<p class="nota-demo">Si ya verificaste, vuelve aquí y pulsa entrar o recarga la página.</p></div>';
      } else {
        contenido = '<div class="profile-card"><h3>' + (modo === 'login' ? 'INICIAR SESIÓN' : 'CREAR CUENTA') + '</h3>' +
          '<p>Guarda tus pedidos, favoritos y LaL Coins en este dispositivo.</p>' +
          '<div class="perfil-tabs"><button type="button" data-auth-mode="login" class="' + (modo === 'login' ? 'activo' : '') + '">ENTRAR</button><button type="button" data-auth-mode="registro" class="' + (modo === 'registro' ? 'activo' : '') + '">REGISTRARME</button></div>' +
          '<form class="formulario" data-auth-form="' + modo + '" style="margin-top:14px">' +
          '<label>' + (modo === 'registro' ? 'Correo (Gmail)' : 'Correo') + '<input name="email" type="email" required autocomplete="email" placeholder="tucuenta@gmail.com"></label>' +
          '<label>Contraseña<div class="campo-pass"><input name="pass" type="password" required autocomplete="' + (modo === 'registro' ? 'new-password' : 'current-password') + '"><button class="ver-pass" type="button" data-toggle-pass aria-label="Mostrar contraseña">VER</button></div></label>' +
          (modo === 'registro' ? '<p class="nota-demo">Te enviaremos un correo con un enlace para verificar tu cuenta. Los 5 coins de bienvenida se activan cuando verifiques el correo.</p>' : '') +
          '<button class="boton principal" type="submit">' + (modo === 'login' ? 'ENTRAR' : 'CREAR CUENTA') + '</button>' +
          '</form></div>';
      }
    } else {
      const pedidos = L.pedidos().filter(function (p) { return p.userId === usuario.id; });
      const opiniones = L.db().reviews.filter(function (r) { return U.normalizar(r.usuario) === U.normalizar(usuario.nombre); });
      contenido = '<div class="profile-card"><p class="eyebrow">CUENTA LAL</p><h3>HOLA, ' + esc(usuario.nombre.toUpperCase()) + '</h3><p>' + esc(usuario.email) + ' · ' + (usuario.vip ? '<span class="vip-sello">VIP</span>' : 'MIEMBRO STANDARD') + '</p><button class="boton fantasma" type="button" data-logout>CERRAR SESIÓN</button></div>' +
        '<div class="saldo-coins"><div><p class="eyebrow">SALDO</p><b>' + Number(usuario.coins || 0) + '</b><span> LAL COINS</span></div></div>';
      if (U.estado.perfilTab === 'resumen') {
        contenido += '<div class="panel"><h3>RESUMEN</h3><p>Pedidos: <b>' + pedidos.length + '</b> · Favoritos: <b>' + L.favoritos().length + '</b> · Avisos: <b>' + L.notificaciones().length + '</b></p>' +
          (pedidos.length ? listaPedidos(pedidos.slice(0, 2)) : '<p>Todavía no hay pedidos.</p>') + '</div>';
      } else if (U.estado.perfilTab === 'pedidos') {
        contenido += '<div class="panel"><h3>MIS PEDIDOS</h3>' + listaPedidos(pedidos) + '</div>';
      } else if (U.estado.perfilTab === 'direcciones') {
        contenido += '<div class="panel"><h3>DIRECCIONES</h3>' + (usuario.direcciones.length ? usuario.direcciones.map(function (dir) {
          return '<div class="orden-card"><b>' + esc(dir.nombre) + '</b><p>' + esc(dir.direccion) + '<br>' + esc(dir.postal) + ' ' + esc(dir.ciudad) + '</p></div>';
        }).join('') : '<p>Aún no has guardado direcciones.</p>') +
          '<form class="formulario" data-address-form><label>Etiqueta<input name="nombre" placeholder="Casa" required></label><label>Dirección<input name="direccion" required></label><div class="form-grid"><label>Código postal<input name="postal" required></label><label>Ciudad<input name="ciudad" required></label></div><button class="boton fantasma" type="submit">GUARDAR DIRECCIÓN</button></form></div>';
      } else if (U.estado.perfilTab === 'coins') {
        const movimientos = Array.isArray(usuario.coinMovimientos) ? usuario.coinMovimientos.slice() : [];
        movimientos.sort(function (a, b) { return new Date(b.fecha || 0) - new Date(a.fecha || 0); });
        const obtenidos = movimientos.filter(function (m) { return Number(m.cantidad || 0) > 0; }).reduce(function (s, m) { return s + Number(m.cantidad || 0); }, 0);
        const usados = movimientos.filter(function (m) { return Number(m.cantidad || 0) < 0; }).reduce(function (s, m) { return s + Math.abs(Number(m.cantidad || 0)); }, 0);
        const bienvenida = movimientos.find(function (m) { return m.tipo === 'bienvenida'; });
        contenido += '<div class="panel coins-panel-hero"><div class="coins-hero"><div class="coins-hero-moneda"><img src="imagenes/coin-lal.png" alt="LaL Coin"></div><div><p class="eyebrow">SALDO ACTUAL</p><h3 class="coins-hero-saldo">' + Number(usuario.coins || 0) + ' <span>LAL COINS</span></h3><p>Tu saldo crece con cada compra y puedes usarlo en el checkout.</p></div></div></div>' +
          '<div class="panel"><h3>RESUMEN</h3><p>Obtenidos: <b>' + obtenidos + '</b> · Usados: <b>' + usados + '</b> · Saldo: <b>' + Number(usuario.coins || 0) + '</b></p>' +
          '<p class="eyebrow">Regalo de bienvenida: ' + (bienvenida ? 'recibido (+' + Number(bienvenida.cantidad || 0) + ')' : 'pendiente') + '</p></div>' +
          '<div class="panel"><h3>CÓMO FUNCIONAN LOS COINS</h3><p>Recibes 5 coins al registrarte (una sola vez). Cliente normal: 1 coin por compra completada. Cliente VIP: 2 coins por compra completada. Puedes usar hasta el 20% del importe de la cesta. Los coins no caducan.</p>' +
          '<div class="timeline"><span class="actual">REGISTRO +5</span><span>NORMAL +1/COMPRA</span><span>VIP +2/COMPRA</span><span>HASTA 20%</span><span>NO CADUCAN</span></div></div>' +
          '<div class="panel"><h3>HISTORIAL DE MOVIMIENTOS</h3>' + (movimientos.length ? movimientos.map(function (m) {
            const cantidad = Number(m.cantidad || 0);
            const signo = cantidad > 0 ? '+' : '';
            return '<div class="orden-card"><header><b>' + esc(m.descripcion || 'Movimiento de coins') + '</b><span>' + signo + cantidad + ' coins</span></header><p>' + U.fecha(m.fecha) + (m.pedidoId ? ' · Pedido ' + esc(m.pedidoId) : '') + '</p></div>';
          }).join('') : '<p>Todavía no hay movimientos de coins.</p>') + '</div>';
      } else if (U.estado.perfilTab === 'vip') {
        contenido += '<div class="panel"><h3>INNER CIRCLE</h3><p>Acceso anticipado a drops, productos exclusivos, envío gratis, coins multiplicados y atención prioritaria.</p>' +
          (usuario.vip ? '<span class="vip-sello">VIP ACTIVO</span>' : '<button class="boton principal" type="button" data-vip-request>SOLICITAR ACCESO VIP</button>') + '</div>' +
          '<div class="panel"><h3>PRIVILEGIOS</h3><div class="timeline"><span class="actual">48 H ANTES</span><span>ENVÍO GRATIS</span><span>CODIGOS VIP</span><span>DROPS PRIVADOS</span></div></div>';
      } else if (U.estado.perfilTab === 'opiniones') {
        contenido += '<div class="panel"><h3>MIS OPINIONES</h3>' + (opiniones.length ? opiniones.map(function (r) {
          return '<div class="resena"><small>' + U.estrellas(r.estrellas) + ' · ' + esc(L.producto(r.productoId) ? L.producto(r.productoId).nombre : r.productoId) + '</small>' + esc(r.texto) + '</div>';
        }).join('') : '<p>Todavía no has publicado opiniones.</p>') + '</div>';
      } else if (U.estado.perfilTab === 'privacidad') {
        const privacidad = usuario.privacidad || {};
        contenido += '<div class="panel"><h3>' + U.t('PRIVACIDAD') + '</h3>' +
          '<p class="nota-demo">' + U.t('Gestiona tus preferencias de privacidad desde aquí.') + '</p>' +
          '<form class="formulario" data-privacy-form>' +
          '<label class="check"><input type="checkbox" name="marketing"' + (privacidad.marketing ? ' checked' : '') + '> ' + U.t('Recibir novedades y campañas') + '</label>' +
          '<label class="check"><input type="checkbox" name="analitica"' + (privacidad.analitica ? ' checked' : '') + '> ' + U.t('Permitir analítica anónima') + '</label>' +
          '<button class="boton fantasma" type="submit">' + U.t('GUARDAR PREFERENCIAS') + '</button></form>' +
          '<div class="detalle-acciones" style="margin-top:14px"><button class="boton secundario" type="button" data-exportar-datos>' + U.t('DESCARGAR MIS DATOS') + '</button>' +
          '<button class="boton rojo" type="button" data-borrar-datos>' + U.t('BORRAR MIS DATOS') + '</button></div></div>';
      } else if (U.estado.perfilTab === 'seguridad') {
        contenido += '<div class="panel"><h3>' + U.t('SEGURIDAD') + '</h3>' +
          '<p>' + U.t('Cambia tu contraseña cuando lo necesites.') + '</p>' +
          '<form class="formulario" data-password-form>' +
          '<label>' + U.t('Contraseña actual') + '<div class="campo-pass"><input name="actual" type="password" required autocomplete="current-password"><button class="ver-pass" type="button" data-toggle-pass aria-label="Mostrar contraseña">VER</button></div></label>' +
          '<label>' + U.t('Nueva contraseña') + '<div class="campo-pass"><input name="nueva" type="password" required autocomplete="new-password" minlength="4"><button class="ver-pass" type="button" data-toggle-pass aria-label="Mostrar contraseña">VER</button></div></label>' +
          '<button class="boton principal" type="submit">' + U.t('CAMBIAR CONTRASEÑA') + '</button></form>' +
          '<p class="nota-demo">' + U.t('Por seguridad, revisa tu contraseña con regularidad.') + '</p></div>';
      }
    }
    destino.innerHTML = '<div class="perfil-tabs">' + tabs.map(function (tab) {
      return '<button type="button" data-perfil-tab="' + esc(tab[0]) + '" class="' + (U.estado.perfilTab === tab[0] ? 'activo' : '') + '">' + esc(tab[1]) + '</button>';
    }).join('') + '</div><div class="perfil-contenido">' + contenido + '</div>';
  }

  function renderStaff() {
    const destino = document.getElementById('staffContent');
    if (!destino) return;
    const sesion = L.staffSesion ? L.staffSesion() : null;
    const usuario = L.staffActual ? L.staffActual() : null;
    if (!sesion || !usuario) {
      destino.innerHTML = '<div class="cabecera-vista"><p class="eyebrow">EQUIPO LA L</p><h1>PERSONAL</h1><p>Fichaje para tienda física. Inicia sesión al entrar en la tienda.</p></div>' +
        '<div class="perfil-contenido"><div class="profile-card"><h3>ACCESO PERSONAL</h3><p>Usa tu usuario de trabajador (US1–US5). Válido para las 3 tiendas.</p>' +
        '<form class="formulario" data-staff-login-form style="margin-top:14px">' +
        '<label>Usuario<select name="usuario" required>' + ['US1','US2','US3','US4','US5'].map(function (u) { return '<option value="' + u + '">' + u + '</option>'; }).join('') + '</select></label>' +
        '<label>Contraseña<div class="campo-pass"><input name="pass" type="password" required autocomplete="current-password"><button class="ver-pass" type="button" data-toggle-pass aria-label="Mostrar contraseña">VER</button></div></label>' +
        '<label>Tienda<select name="tienda" required>' + L.tiendas().map(function (t) { return '<option value="' + esc(t.id) + '">' + esc(t.nombre) + '</option>'; }).join('') + '</select></label>' +
        '<label>Zona de trabajo<select name="modo" required><option value="tienda">Tienda / Caja (pistola QR)</option><option value="almacen">Almacén (organizar prendas)</option></select></label>' +
        '<button class="boton principal" type="submit">FICHAR ENTRADA</button></form>' +
        '<p class="nota-demo">Debes iniciar sesión al llegar a la tienda física. Al terminar, cierra fichaje.</p></div></div>';
      return;
    }
    const tienda = L.tienda(sesion.tiendaId);
    const modo = sesion.modo === 'almacen' ? 'almacen' : 'tienda';
    const fichajes = (L.db().staffFichajes || []).filter(function (f) { return f.userId === usuario.id; }).slice(0, 8);
    let zona = '';
    if (modo === 'tienda') {
      zona = '<div class="panel"><h3>CAJA · PISTOLA QR</h3><p>Escanea el QR de una prenda o introduce su enlace/código para abrirla rápido.</p>' +
        '<form class="formulario" data-staff-scan-form><label>Código / enlace QR<input name="codigo" placeholder="LAL:... o enlace de producto" required></label><button class="boton principal" type="submit">ABRIR PRENDA</button></form>' +
        '<p class="nota-demo">También puedes usar el botón QR de cada producto en Administración para identificar la prenda.</p></div>' +
        '<div class="panel"><h3>ACCESO RÁPIDO A PRENDAS</h3><div class="selector-tallas" style="flex-wrap:wrap">' + L.productos().slice(0, 12).map(function (p) {
          return '<button type="button" class="talla" data-qr-producto="' + esc(p.id) + '">' + esc(p.nombre) + '</button>';
        }).join('') + '</div></div>';
    } else {
      const tiendaObj = tienda || L.tiendas()[0];
      const stock = tiendaObj && tiendaObj.stock ? tiendaObj.stock : {};
      const filas = [];
      Object.keys(stock).forEach(function (pid) {
        const p = L.producto(pid);
        Object.keys(stock[pid] || {}).forEach(function (talla) {
          filas.push('<tr><td>' + esc(p ? p.nombre : pid) + '</td><td>' + esc(talla) + '</td><td>' + Number(stock[pid][talla] || 0) + '</td></tr>');
        });
      });
      zona = '<div class="panel"><h3>ALMACÉN · ORGANIZAR PRENDAS</h3><p>Consulta y actualiza el stock de la tienda seleccionada.</p>' +
        '<form class="form-grid" data-staff-stock-form style="margin-top:10px">' +
        '<label>Producto<select name="producto">' + L.productos().map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.nombre) + '</option>'; }).join('') + '</select></label>' +
        '<label>Talla<input name="talla" placeholder="M / 42 / ÚNICA" required></label>' +
        '<label>Unidades<input name="cantidad" type="number" min="0" value="0" required></label>' +
        '<button class="boton principal ancho" type="submit">ACTUALIZAR STOCK</button></form></div>' +
        '<div class="panel"><h3>STOCK EN TIENDA</h3><div class="tabla-contenedor"><table class="tabla"><thead><tr><th>PRENDA</th><th>TALLA</th><th>UDS</th></tr></thead><tbody>' +
        (filas.length ? filas.join('') : '<tr><td colspan="3">Sin stock asignado.</td></tr>') + '</tbody></table></div></div>';
    }
    destino.innerHTML = '<div class="cabecera-vista"><p class="eyebrow">EQUIPO LA L</p><h1>PERSONAL</h1><p>Sesión activa: <b>' + esc(usuario.usuario) + '</b> · ' + esc(tienda ? tienda.nombre : 'Tienda') + '</p></div>' +
      '<div class="perfil-contenido">' +
      '<div class="panel"><div class="detalle-acciones"><button class="boton ' + (modo === 'tienda' ? 'principal' : 'fantasma') + '" type="button" data-staff-mode="tienda">TIENDA / CAJA</button><button class="boton ' + (modo === 'almacen' ? 'principal' : 'fantasma') + '" type="button" data-staff-mode="almacen">ALMACÉN</button><button class="boton secundario" type="button" data-staff-logout>CERRAR FICHAJE</button></div>' +
      '<p class="eyebrow" style="margin-top:12px">ENTRADA: ' + U.fecha(sesion.inicio) + '</p></div>' +
      zona +
      '<div class="panel"><h3>MIS FICHAJES</h3>' + (fichajes.length ? fichajes.map(function (f) {
        return '<p>· ' + esc(f.tienda) + ' · ' + esc((f.modo || 'tienda').toUpperCase()) + ' · ' + U.fecha(f.entrada) + (f.salida ? ' → ' + U.fecha(f.salida) : ' · en curso') + '</p>';
      }).join('') : '<p>Sin fichajes.</p>') + '</div></div>';
  }

  function renderOrder() {
    const destino = document.getElementById('orderDetail');
    if (!destino) return;
    const pedido = L.pedidoPorId(U.estado.orderId);
    if (!pedido) {
      destino.innerHTML = '<div class="vacio"><h3>Pedido no encontrado</h3><button class="boton principal" type="button" data-nav="perfil" data-perfil-tab="pedidos">MIS PEDIDOS</button></div>';
      return;
    }
    const pasos = ['confirmado', 'preparando', 'enviado', 'entregado'];
    const usuario = L.usuarioActual();
    const esAdmin = usuario && usuario.role === 'admin';
    const tiendaPedido = pedido.tiendaId ? L.tienda(pedido.tiendaId) : null;
    const envioPedido = L.shipments().find(function (s) { return s.pedido === pedido.id; });
    const devolucionPedido = L.devoluciones().find(function (d) { return d.pedido === pedido.id; });
    destino.innerHTML = '<div class="cabecera-vista"><p class="eyebrow">SEGUIMIENTO / ' + esc(pedido.id) + '</p><h1>TU PEDIDO</h1><p>Realizado el ' + U.fecha(pedido.fecha) + '</p></div>' +
      '<div class="perfil-contenido"><div class="profile-card"><span class="' + claseEstado(pedido.estado) + '">' + esc(pedido.estado.toUpperCase()) + '</span>' +
      '<div class="timeline" style="margin-top:14px">' + pasos.map(function (paso) {
        return '<span class="' + (pedido.timeline.includes(paso) ? 'actual' : '') + '">' + esc(paso.toUpperCase()) + '</span>';
      }).join('') + (pedido.estado === 'devolucion' ? '<span class="actual">DEVOLUCIÓN</span>' : '') + '</div></div>' +
      '<div class="panel"><h3>PREINDAS</h3>' + pedido.items.map(function (item) {
        return '<div class="linea-carrito"><img src="' + esc(item.imagen) + '" alt="' + esc(item.nombre) + '"><div><h4>' + esc(item.nombre) + '</h4><p>' + esc(item.talla) + ' / ' + esc(item.color) + ' · ' + item.cantidad + ' uds.</p><span class="precio">' + money(item.precio * item.cantidad) + '</span></div></div>';
      }).join('') + '<div class="totales"><div><span>Subtotal</span><span>' + money(pedido.subtotal) + '</span></div>' +
      (pedido.descuento ? '<div><span>Promoción</span><span>−' + money(pedido.descuento) + '</span></div>' : '') +
      (pedido.gift ? '<div><span>Regalo</span><span>−' + money(pedido.gift) + '</span></div>' : '') +
      (pedido.coinsUsados ? '<div><span>Coins</span><span>−' + money(pedido.coinsUsados) + '</span></div>' : '') +
      '<div><span>Envío</span><span>' + (pedido.envio ? money(pedido.envio) : 'GRATIS') + '</span></div><div class="total"><span>TOTAL</span><span>' + money(pedido.total) + '</span></div></div></div>' +
      '<div class="panel"><h3>ENTREGA</h3><p>' + esc(pedido.envioDatos.nombre) + '<br>' + esc(pedido.envioDatos.direccion) + '<br>' + esc(pedido.envioDatos.postal) + ' ' + esc(pedido.envioDatos.ciudad) + '<br>' + esc(pedido.envioDatos.email) + '</p>' +
      '<p class="eyebrow">CANAL: ' + esc((pedido.canal || 'online').toUpperCase()) + ' · ' + esc((pedido.entrega || 'domicilio').toUpperCase()) + '</p>' +
      (tiendaPedido ? '<p><b>Recogida:</b> ' + esc(tiendaPedido.nombre) + (pedido.recogida ? ' · Código ' + esc(pedido.recogida.codigo) : '') + '</p>' : '') +
      (envioPedido ? '<p><b>Seguimiento:</b> ' + esc(envioPedido.transportista) + ' · ' + esc(envioPedido.codigo) + (envioPedido.url ? ' <a href="' + esc(envioPedido.url) + '" target="_blank" rel="noopener">Ver envío</a>' : '') + '</p>' : '') +
      (devolucionPedido ? '<p class="nota-demo">' + esc(devolucionPedido.id) + ' · ' + esc(devolucionPedido.tipo) + ' · ' + esc(devolucionPedido.estado) + '</p>' : '') +
      '<p class="eyebrow">PAGO: ' + esc(pedido.pago) + ' · DEMO' + (pedido.pagoSesion ? ' · ' + esc(pedido.pagoSesion) : '') + '</p></div>' +
      (esAdmin ? '<div class="panel"><h3>GESTIÓN ADMIN</h3><div class="selector-tallas">' + pasos.concat(['devolucion']).map(function (paso) { return '<button class="talla" type="button" data-order-estado="' + esc(pedido.id) + '" data-estado="' + esc(paso) + '">' + esc(paso.toUpperCase()) + '</button>'; }).join('') + '</div></div>' : '') +
      (pedido.estado !== 'devolucion' ? '<form class="formulario" data-return-form="' + esc(pedido.id) + '"><label>Tipo<select name="tipo"><option value="devolucion">Devolución</option><option value="cambio">Cambio de talla</option></select></label><label>Tienda para entrega (opcional)<select name="tienda"><option value="">——</option>' + L.tiendas().map(function (t) { return '<option value="' + esc(t.id) + '">' + esc(t.nombre) + '</option>'; }).join('') + '</select></label><label>Motivo<textarea name="motivo" required placeholder="Cuéntanos qué ha pasado"></textarea></label><button class="boton fantasma" type="submit">SOLICITAR DEVOLUCIÓN</button></form>' : '<p class="nota-demo">Devolución solicitada' + (pedido.devolucionMotivo ? ': ' + esc(pedido.devolucionMotivo) : '') + '.</p>') +
      '</div>';
  }

  function stat(titulo, valor) { return '<div class="stat"><span>' + esc(titulo) + '</span><b>' + esc(valor) + '</b></div>'; }

  function tiendaAdmin() {
    return L.tienda(U.estado.adminTiendaId) || null;
  }

  function pedidosTienda(tiendaId) {
    return L.pedidos().filter(function (p) { return p.tiendaId === tiendaId || (p.envioDatos && p.envioDatos.tiendaId === tiendaId); });
  }

  function reservasTienda(tiendaId) {
    return L.reservas().filter(function (r) { return r.tienda === tiendaId; });
  }

  function devolucionesTienda(tiendaId) {
    const ids = {};
    pedidosTienda(tiendaId).forEach(function (p) { ids[p.id] = true; });
    return L.devoluciones().filter(function (d) { return ids[d.pedido] || d.tienda === tiendaId; });
  }

  function claveDia(fecha) {
    const d = fecha ? new Date(fecha) : new Date();
    if (isNaN(d.getTime())) return 'Sin fecha';
    return d.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  function adminJornada() {
    const tienda = tiendaAdmin();
    if (!tienda) return '<div class="vacio"><h3>Selecciona una tienda</h3></div>';
    const pedidos = pedidosTienda(tienda.id).slice().sort(function (a, b) { return new Date(b.fecha) - new Date(a.fecha); });
    const reservas = reservasTienda(tienda.id).slice().sort(function (a, b) { return new Date(b.creada || 0) - new Date(a.creada || 0); });
    const devoluciones = devolucionesTienda(tienda.id);
    const hoy = claveDia(new Date());
    const pedidosHoy = pedidos.filter(function (p) { return claveDia(p.fecha) === hoy; });
    const ingresosHoy = pedidosHoy.reduce(function (s, p) { return s + Number(p.total || 0); }, 0);
    const ingresosTotal = pedidos.reduce(function (s, p) { return s + Number(p.total || 0); }, 0);

    const porDia = {};
    pedidos.forEach(function (p) {
      const dia = claveDia(p.fecha);
      porDia[dia] = porDia[dia] || { pedidos: [], ingresos: 0 };
      porDia[dia].pedidos.push(p);
      porDia[dia].ingresos += Number(p.total || 0);
    });
    const dias = Object.keys(porDia);

    return '<div class="stat-grid">' + stat('Tienda', tienda.nombre) + stat('Pedidos hoy', pedidosHoy.length) + stat('Ingresos hoy', money(ingresosHoy)) + stat('Pedidos totales', pedidos.length) + stat('Ingresos totales', money(ingresosTotal)) + stat('Reservas', reservas.length) + '</div>' +
      '<div class="panel"><h3>JORNADA DE HOY · ' + esc(hoy) + '</h3>' +
      (pedidosHoy.length ? listaPedidos(pedidosHoy) : '<p>No hay movimientos registrados hoy en esta tienda.</p>') + '</div>' +
      '<div class="panel"><h3>ACTIVIDAD POR DÍA</h3>' +
      (dias.length ? dias.map(function (dia) {
        const grupo = porDia[dia];
        return '<div class="orden-card"><header><b>' + esc(dia) + '</b><span>' + grupo.pedidos.length + ' pedido(s) · ' + money(grupo.ingresos) + '</span></header>' +
          grupo.pedidos.map(function (p) {
            return '<p><button type="button" class="enlace" data-order="' + esc(p.id) + '">' + esc(p.id) + '</button> · ' + esc((p.canal || 'online').toUpperCase()) + ' · ' + esc(p.estado) + ' · ' + money(p.total) + '</p>';
          }).join('') + '</div>';
      }).join('') : '<p>Todavía no hay actividad registrada en esta tienda.</p>') + '</div>' +
      '<div class="panel"><h3>RESERVAS / CLICK &amp; COLLECT</h3>' + (reservas.length ? reservas.slice(0, 10).map(function (reserva) {
        return '<div class="orden-card"><header><b>' + esc(reserva.codigo) + '</b><span>' + esc(reserva.estado) + '</span></header><p>Pedido ' + esc(reserva.pedido) + ' · ' + U.fecha(reserva.creada) + '</p></div>';
      }).join('') : '<p>Sin reservas en esta tienda.</p>') + '</div>' +
      '<div class="panel"><h3>DEVOLUCIONES</h3>' + (devoluciones.length ? devoluciones.slice(0, 10).map(function (d) {
        return '<p>' + esc(d.id) + ' · Pedido ' + esc(d.pedido) + ' · ' + esc(d.estado) + ' · ' + esc(d.tipo) + '</p>';
      }).join('') : '<p>Sin devoluciones en esta tienda.</p>') + '</div>';
  }

  function adminResumen() {
    const tienda = tiendaAdmin();
    const productos = L.productos();
    const pedidos = tienda ? pedidosTienda(tienda.id) : L.pedidos();
    const ingresos = pedidos.reduce(function (s, p) { return s + Number(p.total || 0); }, 0);
    const stockBajo = productos.filter(function (p) { return L.stockTotal(p) > 0 && L.stockTotal(p) <= 4; });
    const mejor = productos.slice().sort(function (a, b) { return Number(b.destacado) - Number(a.destacado); })[0];
    const inventario = L.estadoInventario();
    const reservas = tienda ? reservasTienda(tienda.id) : L.reservas();
    return '<div class="stat-grid">' + stat('Ingresos tienda', money(ingresos)) + stat('Pedidos', pedidos.length) + stat('Reservas', reservas.length) + stat('Stock online', inventario.unidadesOnline) + stat('Stock tiendas', inventario.unidadesTienda) + '</div>' +
      '<div class="panel"><h3>RESUMEN · ' + esc(tienda ? tienda.nombre : 'LAL') + '</h3><p>Pedidos registrados en esta tienda: <b>' + pedidos.length + '</b></p>' +
      (pedidos.length ? listaPedidos(pedidos.slice(0, 5)) : '<p>Todavía no hay pedidos en esta tienda.</p>') + '</div>' +
      '<div class="panel"><h3>MAYOR VENTA</h3><p>' + (mejor ? esc(mejor.nombre) + ' · ' + L.stockTotal(mejor) + ' unidades' : 'Sin datos') + '</p></div>' +
      '<div class="panel"><h3>STOCK CRÍTICO</h3>' + (stockBajo.length ? stockBajo.slice(0, 6).map(function (p) { return '<p>' + esc(p.nombre) + ' · <b>' + L.stockTotal(p) + '</b> uds.</p>'; }).join('') : '<p>Todo con stock saludable.</p>') + '</div>';
  }

  function adminProductos() {
    return '<div class="panel"><div class="cabecera-seccion"><h3>PRODUCTOS</h3><div class="detalle-acciones"><button class="boton principal" type="button" data-admin-action="nuevo-producto">NUEVA PRENDA</button><button class="boton fantasma" type="button" data-admin-action="importar-csv">IMPORTAR CSV</button><button class="boton secundario" type="button" data-admin-action="guardar-productos">GUARDAR</button></div></div>' +
      '<p class="nota-demo">' + U.t('Gestiona el catálogo desde aquí. Puedes importar varias prendas con CSV usando | para separar valores.') + '</p>' +
      '<div class="admin-productos-grid">' +
      L.productos().map(function (p) {
        const estadoStock = L.stockTotal(p);
        return '<article class="admin-producto-card">' +
          '<div class="admin-producto-media"><img src="' + esc(p.fotos[0]) + '" alt="' + esc(p.nombre) + '" loading="lazy"></div>' +
          '<div class="admin-producto-cuerpo">' +
          '<div class="admin-producto-top"><div><p class="eyebrow">' + esc(p.categoria) + '</p><h4>' + esc(p.nombre) + '</h4></div><span class="admin-precio">' + money(p.precio) + '</span></div>' +
          '<div class="admin-producto-meta">' + (p.nuevo ? '<span class="etiqueta-chica">NEW</span> ' : '') + (p.vip ? '<span class="etiqueta-chica">VIP</span> ' : '') + (p.bestseller ? '<span class="etiqueta-chica">TOP</span> ' : '') + (p.publicado === false ? '<span class="etiqueta-chica">OCULTO</span> ' : '<span class="etiqueta-chica">PUBLICADO</span> ') + '<span class="etiqueta-chica">STOCK ' + estadoStock + '</span></div>' +
          '<div class="admin-producto-acciones"><button type="button" class="boton fantasma" data-qr-producto="' + esc(p.id) + '">QR</button><button type="button" class="boton secundario" data-edit-product="' + esc(p.id) + '">EDITAR</button><button class="boton rojo" type="button" data-delete-product="' + esc(p.id) + '">BORRAR</button></div>' +
          '</div></article>';
      }).join('') + '</div></div>';
  }

  function adminCategorias() {
    return       '<div class="panel"><h3>CATEGORÍAS</h3><div class="selector-tallas">' + L.categorias().map(function (c) {
      return '<span class="etiqueta-chica">' + esc(c) + ' <button type="button" data-edit-cat="' + esc(c) + '">EDITAR</button> <button class="peligro" type="button" data-delete-cat="' + esc(c) + '">×</button></span>';
    }).join('') + '</div><form class="formulario" data-category-form style="margin-top:14px"><label>Nueva categoría<input name="nombre" placeholder="EJ. ABRIGOS" required></label><button class="boton fantasma" type="submit">AÑADIR CATEGORÍA</button></form></div>';
  }

  function adminPedidos() {
    const tienda = tiendaAdmin();
    const pedidos = tienda ? pedidosTienda(tienda.id) : L.pedidos();
    const estados = ['confirmado', 'preparando', 'enviado', 'entregado', 'devolucion'];
    return '<div class="panel"><h3>PEDIDOS · ' + esc(tienda ? tienda.nombre : 'LAL') + '</h3><div class="tabla-contenedor"><table class="tabla"><thead><tr><th>ID</th><th>CLIENTE</th><th>ENTREGA</th><th>FECHA</th><th>TOTAL</th><th>ESTADO</th><th></th></tr></thead><tbody>' +
      (pedidos.length ? pedidos.map(function (p) {
        return '<tr><td>' + esc(p.id) + '</td><td>' + esc(p.envioDatos.nombre) + '</td><td>' + esc((p.entrega || 'domicilio').toUpperCase()) + '</td><td>' + U.fecha(p.fecha) + '</td><td>' + money(p.total) + '</td><td><select data-order-status="' + esc(p.id) + '">' + estados.map(function (e) { return '<option value="' + e + '"' + (p.estado === e ? ' selected' : '') + '>' + e + '</option>'; }).join('') + '</select></td><td><button type="button" data-order="' + esc(p.id) + '">VER</button></td></tr>';
      }).join('') : '<tr><td colspan="7">Sin pedidos en esta tienda.</td></tr>') + '</tbody></table></div></div>';
  }

  function adminClientes() {
    return '<div class="panel"><h3>CLIENTES</h3><div class="tabla-contenedor"><table class="tabla"><thead><tr><th>NOMBRE</th><th>EMAIL</th><th>COINS</th><th>ROL</th><th>VIP</th></tr></thead><tbody>' +
      L.usuarios().map(function (u) {
        return '<tr><td>' + esc(u.nombre) + '</td><td>' + esc(u.email) + '</td><td>' + Number(u.coins || 0) + '</td><td>' + esc(u.role) + '</td><td><button type="button" data-vip-toggle="' + esc(u.id) + '">' + (u.vip ? 'QUITAR VIP' : 'HACER VIP') + '</button></td></tr>';
      }).join('') + '</tbody></table></div></div>';
  }

  function adminPromos() {
    return '<div class="panel"><h3>CÓDIGOS PROMOCIONALES</h3><div class="tabla-contenedor"><table class="tabla"><thead><tr><th>CÓDIGO</th><th>TIPO</th><th>VALOR</th><th>MÍNIMO</th><th>VIP</th></tr></thead><tbody>' +
      L.promociones().map(function (p) { return '<tr><td>' + esc(p.codigo) + '</td><td>' + esc(p.tipo) + '</td><td>' + esc(p.valor) + '</td><td>' + esc(p.min) + ' €</td><td>' + (p.vip ? 'SÍ' : 'NO') + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      '<form class="form-grid" data-promo-admin-form style="margin-top:14px"><label>Código<input name="codigo" required></label><label>Tipo<select name="tipo"><option value="porcentaje">Porcentaje</option><option value="fijo">Importe fijo</option><option value="envio">Envío gratis</option></select></label><label>Valor<input name="valor" type="number" value="10"></label><label>Mínimo €<input name="min" type="number" value="0"></label><label class="ancho check"><input type="checkbox" name="vip"> Solo VIP</label><button class="boton fantasma ancho" type="submit">CREAR PROMO</button></form></div>' +
      '<div class="panel"><h3>TARJETAS REGALO</h3><div class="tabla-contenedor"><table class="tabla"><thead><tr><th>CÓDIGO</th><th>SALDO</th></tr></thead><tbody>' +
      L.db().giftCards.map(function (c) { return '<tr><td>' + esc(c.codigo) + '</td><td>' + money(c.saldo) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      '<form class="form-grid" data-gift-admin-form style="margin-top:14px"><label>Código<input name="codigo" required></label><label>Saldo €<input name="saldo" type="number" value="50"></label><button class="boton fantasma ancho" type="submit">CREAR TARJETA</button></form></div>';
  }

  function valorFechaLocal(iso) {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    function p(n) { return String(n).padStart(2, '0'); }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  function adminDrops() {
    return '<div class="panel"><h3>DROPS Y COLECCIONES</h3><p class="eyebrow" style="margin-bottom:12px">El primer drop de la lista es el que aparece como “Próximo drop” en la portada.</p>' + L.drops().map(function (drop, indice) {
      const productos = L.productos().filter(function (p) { return p.dropId === drop.id; });
      return '<div class="orden-card"><header><b>' + esc(drop.nombre) + '</b><span>' + (indice === 0 ? 'PORTADA · ' : '') + U.fecha(drop.fecha) + '</span></header>' +
        '<p>' + esc(drop.descripcion) + '</p><p class="eyebrow">' + productos.length + ' PIEZAS · ' + (drop.vipEarly ? 'VIP 48 H' : 'PÚBLICO') + '</p>' +
        '<form class="form-grid" data-drop-edit-form data-drop-id="' + esc(drop.id) + '" style="margin-top:12px">' +
        '<label>Nombre<input name="nombre" value="' + esc(drop.nombre) + '" required></label>' +
        '<label>Fecha y hora<input name="fecha" type="datetime-local" value="' + esc(valorFechaLocal(drop.fecha)) + '" required></label>' +
        '<label class="ancho">Descripción<textarea name="descripcion" required>' + esc(drop.descripcion) + '</textarea></label>' +
        '<label class="ancho check"><input type="checkbox" name="vipEarly"' + (drop.vipEarly ? ' checked' : '') + '> Acceso VIP anticipado</label>' +
        '<div class="acciones-formulario ancho"><button class="boton fantasma" type="submit">GUARDAR DROP</button><button class="boton fantasma" type="button" data-drop-shop="' + esc(drop.id) + '">VER</button></div>' +
        '</form></div>';
    }).join('') +
      '<form class="form-grid" data-drop-admin-form style="margin-top:14px"><p class="ancho eyebrow">CREAR NUEVO DROP</p><label>Nombre<input name="nombre" required></label><label>Fecha y hora<input name="fecha" type="datetime-local" required></label><label class="ancho">Descripción<textarea name="descripcion" required></textarea></label><label class="ancho check"><input type="checkbox" name="vipEarly"> Acceso VIP anticipado</label><button class="boton fantasma ancho" type="submit">CREAR DROP</button></form></div>';
  }

  function adminAvisos() {
    return '<div class="panel"><h3>NOTIFICACIONES</h3>' + (L.notificaciones().slice(0, 12).map(function (n) { return '<p>· ' + esc(n.texto) + ' <small>' + U.fecha(n.fecha) + '</small></p>'; }).join('') || '<p>Sin notificaciones.</p>') + '</div>' +
      '<div class="panel"><h3>OUTBOX / CORREOS PENDIENTES</h3><p class="nota-demo">Los correos se encolan localmente. No se envían sin un servicio de email real.</p>' + (L.bandeja().slice(0, 12).map(function (m) { return '<div class="orden-card"><header><b>' + esc(m.asunto) + '</b><span>' + esc(m.estado) + '</span></header><p>' + esc(m.para) + '<br>' + esc(m.cuerpo) + '</p></div>'; }).join('') || '<p>Bandeja vacía.</p>') + '</div>' +
      '<div class="panel"><h3>AVISOS DE RESTOCK</h3>' + (L.db().restocks.slice(0, 12).map(function (r) { return '<p>' + esc(r.email) + ' · ' + esc(r.talla) + ' · ' + esc(L.producto(r.productoId) ? L.producto(r.productoId).nombre : r.productoId) + '</p>'; }).join('') || '<p>Sin solicitudes.</p>') + '</div>' +
      '<div class="panel"><h3>LISTA PRIVADA</h3>' + (L.db().newsletter.length ? L.db().newsletter.map(function (c) { return '<p>' + esc(c) + '</p>'; }).join('') : '<p>Sin suscriptores.</p>') + '</div>';
  }

  function adminAjustes() {
    return '<div class="panel"><h3>ALMACENAMIENTO</h3><p>Los datos se guardan en este navegador. Para operación en producción se recomienda conectar una base de datos y un backend.</p>' +
      '<p class="eyebrow">VERSIÓN ' + L.VERSION + ' · ' + L.productos().length + ' PRODUCTOS · ' + L.pedidos().length + ' PEDIDOS</p>' +
      '<button class="boton rojo" type="button" data-reset-demo>RESTABLECER DATOS LOCALES</button></div>' +
      '<div class="panel"><h3>VERIFICACIÓN POR CORREO</h3>' +
      '<p class="nota-demo">El registro crea la cuenta solo después de verificar el correo. Sin endpoint configurado, el enlace de verificación se guarda localmente (modo demo) y aparece en pantalla/outbox.</p>' +
      '<form class="form-grid" data-email-config-form>' +
      '<label class="check"><input type="checkbox" name="activo"' + ((L.obtenerConfigEmail ? L.obtenerConfigEmail().activo : false) ? ' checked' : '') + '> Activar envío real por endpoint</label>' +
      '<label class="ancho">Endpoint email (backend propio)<input name="endpoint" type="url" placeholder="https://tu-servidor.com/api/email" value="' + esc((L.obtenerConfigEmail ? L.obtenerConfigEmail().endpoint : '') || '') + '"></label>' +
      '<p class="nota-demo ancho">El endpoint debe aceptar <code>{"action":"verify_email","email","nombre","enlace","token"}</code> y devolver <code>{"ok":true}</code>. El secreto del proveedor de correo queda en tu servidor.</p>' +
      '<button class="boton principal ancho" type="submit">GUARDAR CONFIGURACIÓN EMAIL</button></form></div>' +
      '<div class="panel"><h3>INTEGRACIONES</h3><p class="nota-demo">Configura aquí los endpoints cuando conectes pago, email, logística o back office remoto.</p></div>';
  }

  function adminLogistica() {
    const config = L.db().config;
    const areas = [['pedidos', U.t('Pedidos')], ['stock', U.t('Stock')], ['notificaciones', U.t('Notificaciones')], ['tiendas', U.t('Tiendas')], ['pagos', U.t('Pasarela de pago')]];
    const inventario = L.estadoInventario();
    const ejemplo = JSON.stringify([{ id: 'p04', stock: { M: 8 }, tiendas: { t1: { M: 2 } } }], null, 2);
    return '<div class="panel"><h3>ENDPOINTS DE INTEGRACIÓN</h3>' +
      '<p class="nota-demo">Se guarda solo la URL. No introduzcas tokens ni claves: la autenticación debe ir en tu backend.</p>' +
      '<form class="form-grid" data-integration-form>' + areas.map(function (area) {
        const actual = config[area[0]] || {};
        return '<label class="ancho">' + esc(area[1]) + '<input name="' + area[0] + '" type="url" placeholder="https://tu-backend/..." value="' + esc(actual.endpoint || '') + '"></label>' +
          '<label class="ancho check"><input type="checkbox" name="activo_' + area[0] + '"' + (actual.activo ? ' checked' : '') + '> Activar envío automático de ' + esc(area[1].toLowerCase()) + '</label>';
      }).join('') + '<button class="boton principal ancho" type="submit">GUARDAR INTEGRACIONES</button></form></div>' +
      '<div class="panel"><h3>' + U.t('INVENTARIO SINCRONIZADO') + '</h3><p>' + U.t('ÚLTIMA SINCRONIZACIÓN') + ': ' + (inventario.ultimaSync ? U.fecha(inventario.ultimaSync) : U.t('Aún no')) + ' · ' + U.t('Origen') + ': ' + esc(inventario.origen || 'demo') + '</p>' +
      '<p>' + U.t('Stock online') + ': <b>' + inventario.unidadesOnline + '</b> · ' + U.t('Stock tiendas') + ': <b>' + inventario.unidadesTienda + '</b> · ' + U.t('Pendientes') + ': <b>' + inventario.pendientes + '</b></p></div>' +
      '<div class="panel"><div class="cabecera-seccion"><h3>COLA DE EVENTOS</h3><button class="boton fantasma" type="button" data-procesar-cola>PROCESAR COLA</button></div>' +
      '<div class="tabla-contenedor"><table class="tabla"><thead><tr><th>TIPO</th><th>DESTINO</th><th>ESTADO</th><th>INTENTOS</th><th>RESPUESTA</th></tr></thead><tbody>' +
      (L.cola().slice(0, 20).map(function (evento) {
        return '<tr><td>' + esc(evento.tipo) + '</td><td>' + esc(evento.destino) + '</td><td>' + esc(evento.estado) + '</td><td>' + Number(evento.intentos || 0) + '</td><td>' + esc(evento.respuesta || '—') + '</td></tr>';
      }).join('') || '<tr><td colspan="5">Sin eventos.</td></tr>') + '</tbody></table></div></div>' +
      '<div class="panel"><h3>SINCRONIZACIÓN DE STOCK</h3><p>Formato admitido: array de productos con <b>id</b>, <b>stock</b> por talla y, opcionalmente, <b>tiendas</b> con su stock.</p>' +
      '<form class="formulario" data-stock-import-form><textarea name="json" rows="6">' + esc(ejemplo) + '</textarea><div class="detalle-acciones"><button class="boton principal" type="submit">APLICAR STOCK</button><button class="boton secundario" type="button" data-sincronizar-stock>DESCARGAR DEL ENDPOINT</button></div></form></div>' +
      '<div class="panel"><h3>GENERAR SEGUIMIENTO</h3><form class="form-grid" data-tracking-form>' +
      '<label class="ancho">Pedido<select name="pedido">' + L.pedidos().filter(function (p) { return p.entrega !== 'tienda'; }).map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.id) + '</option>'; }).join('') + '</select></label>' +
      '<label>Transportista<input name="transportista" value="LaL Express Demo" required></label><label>Código<input name="codigo" placeholder="Se genera automáticamente"></label>' +
      '<label class="ancho">URL de seguimiento<input name="url" type="url" placeholder="https://..."></label><button class="boton fantasma ancho" type="submit">GUARDAR SEGUIMIENTO</button></form>' +
      '<div class="tabla-contenedor" style="margin-top:14px"><table class="tabla"><thead><tr><th>PEDIDO</th><th>TRANSPORTISTA</th><th>CÓDIGO</th><th>ESTADO</th></tr></thead><tbody>' +
      (L.shipments().slice(0, 12).map(function (envio) { return '<tr><td>' + esc(envio.pedido) + '</td><td>' + esc(envio.transportista) + '</td><td>' + esc(envio.codigo) + '</td><td>' + esc(envio.estado) + '</td></tr>'; }).join('') || '<tr><td colspan="4">Sin envíos.</td></tr>') + '</tbody></table></div></div>' +
      '<div class="panel"><h3>AUDITORÍA</h3>' + (L.auditoria().slice(0, 15).map(function (a) { return '<p>' + esc(a.accion) + ' · ' + esc(a.detalle) + ' · ' + U.fecha(a.fecha) + '</p>'; }).join('') || '<p>Sin movimientos.</p>') + '</div>';
  }

  function resumenStockTienda(tienda) {
    return Object.keys(tienda.stock || {}).map(function (productoId) {
      const productoItem = L.producto(productoId);
      if (!productoItem) return '';
      const tallas = Object.keys(tienda.stock[productoId]).map(function (talla) {
        return talla + ':' + tienda.stock[productoId][talla];
      }).join(' ');
      return '<p>' + esc(productoItem.nombre) + ' · ' + esc(tallas) + '</p>';
    }).join('') || '<p>Sin stock asignado.</p>';
  }

  function opcionesTallaProducto(productoId) {
    const p = L.producto(productoId) || L.productos()[0];
    const tallas = p && Array.isArray(p.tallas) ? p.tallas : (L.TALLAS || []);
    return tallas.map(function (t) { return '<option value="' + esc(t) + '">' + esc(t) + '</option>'; }).join('');
  }

  function adminTiendas() {
    const tienda = tiendaAdmin();
    const reservas = tienda ? reservasTienda(tienda.id) : L.reservas();
    const primerProducto = L.productos()[0] ? L.productos()[0].id : '';
    return '<div class="panel"><h3>TIENDA ACTIVA</h3>' + (tienda ? '<div class="orden-card"><header><b>' + esc(tienda.nombre) + '</b><span>' + esc(tienda.ciudad) + '</span></header><p>' + esc(tienda.direccion) + ' · ' + esc(tienda.horario) + '</p>' + resumenStockTienda(tienda) + '</div>' : '<p>Selecciona una tienda.</p>') + '</div>' +
      '<div class="panel"><h3>ACTUALIZAR STOCK EN TIENDA</h3><form class="form-grid" data-store-stock-form>' +
      '<label>Tienda<select name="tienda">' + L.tiendas().map(function (t) { return '<option value="' + esc(t.id) + '"' + (U.estado.adminTiendaId === t.id ? ' selected' : '') + '>' + esc(t.nombre) + '</option>'; }).join('') + '</select></label>' +
      '<label>Producto<select name="producto" data-stock-producto>' + L.productos().map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.nombre) + '</option>'; }).join('') + '</select></label>' +
      '<label>Talla<select name="talla" data-stock-talla>' + opcionesTallaProducto(primerProducto) + '</select></label><label>Unidades<input name="cantidad" type="number" min="0" value="1" required></label>' +
      '<button class="boton fantasma ancho" type="submit">ACTUALIZAR UNIDADES</button></form></div>' +
      '<div class="panel"><h3>RESERVAS / CLICK &amp; COLLECT</h3>' + (reservas.length ? reservas.slice(0, 12).map(function (reserva) {
        return '<div class="orden-card"><header><b>' + esc(reserva.codigo) + '</b><span>' + esc(reserva.estado) + '</span></header><p>Pedido ' + esc(reserva.pedido) + ' · ' + esc(L.tienda(reserva.tienda) ? L.tienda(reserva.tienda).nombre : reserva.tienda) + '</p><div class="selector-tallas"><button class="talla" type="button" data-reserva-estado="' + esc(reserva.id) + '" data-estado="lista">LISTA</button><button class="talla" type="button" data-reserva-estado="' + esc(reserva.id) + '" data-estado="entregada">ENTREGADA</button></div></div>';
      }).join('') : '<p>Sin reservas activas en esta tienda.</p>') + '</div>' +
      '<div class="panel"><h3>VENTA PRESENCIAL / POS</h3><p class="nota-demo">Registra una venta de tienda para mantener el stock unificado con la web.</p>' +
      '<form class="form-grid" data-pos-form><label>Tienda<select name="tienda">' + L.tiendas().map(function (t) { return '<option value="' + esc(t.id) + '"' + (U.estado.adminTiendaId === t.id ? ' selected' : '') + '>' + esc(t.nombre) + '</option>'; }).join('') + '</select></label>' +
      '<label>Producto<select name="producto" data-pos-producto>' + L.productos().map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.nombre) + '</option>'; }).join('') + '</select></label>' +
      '<label>Talla<select name="talla" data-pos-talla>' + opcionesTallaProducto(primerProducto) + '</select></label><label>Unidades<input name="cantidad" type="number" min="1" value="1" required></label>' +
      '<label class="ancho">Pago<select name="pago"><option>TPV tienda</option><option>Efectivo</option><option>Bizum tienda</option></select></label><button class="boton principal ancho" type="submit">REGISTRAR VENTA</button></form></div>';
  }

  function adminDevoluciones() {
    return '<div class="panel"><h3>DEVOLUCIONES Y CAMBIOS</h3>' + (L.devoluciones().slice(0, 20).map(function (devolucion) {
      return '<div class="orden-card"><header><b>' + esc(devolucion.id) + '</b><span class="estado">' + esc(devolucion.estado) + '</span></header>' +
        '<p>Pedido ' + esc(devolucion.pedido) + ' · ' + esc(devolucion.tipo) + (devolucion.tienda ? ' · ' + esc(L.tienda(devolucion.tienda) ? L.tienda(devolucion.tienda).nombre : devolucion.tienda) : '') + '</p>' +
        '<p>' + esc(devolucion.motivo) + '</p><div class="selector-tallas">' +
        ['recibida', 'revisada', 'resuelta'].map(function (estado) { return '<button class="talla" type="button" data-devolucion-estado="' + esc(devolucion.id) + '" data-estado="' + estado + '">' + esc(estado.toUpperCase()) + '</button>'; }).join('') + '</div></div>';
    }).join('') || '<p>No hay solicitudes todavía.</p>') + '</div>';
  }

  function adminVentas() {
    const tienda = tiendaAdmin();
    const ventas = L.resumenVentas();
    const tiendaActual = ventas.porTienda.find(function (item) {
      const ref = L.tienda(tienda ? tienda.id : '');
      return ref && item.nombre === ref.nombre;
    }) || { nombre: tienda ? tienda.nombre : 'Tienda', pedidos: 0, ingresos: 0 };
    return '<div class="stat-grid">' + stat(U.t('VENTAS TIENDA'), money(tiendaActual.ingresos)) + stat(U.t('PEDIDOS TIENDA'), tiendaActual.pedidos) + stat(U.t('VENTAS ONLINE'), money(ventas.online.ingresos)) + stat(U.t('PEDIDOS ONLINE'), ventas.online.pedidos) + '</div>' +
      '<div class="panel"><h3>' + esc(tiendaActual.nombre) + '</h3><p>Ingresos: <b>' + money(tiendaActual.ingresos) + '</b> · Pedidos: <b>' + tiendaActual.pedidos + '</b></p></div>' +
      '<div class="panel"><h3>' + U.t('CONTROL POR ESTABLECIMIENTO') + '</h3><div class="tabla-contenedor"><table class="tabla"><thead><tr><th>' + U.t('ESTABLECIMIENTO') + '</th><th>' + U.t('PEDIDOS') + '</th><th>' + U.t('INGRESOS') + '</th></tr></thead><tbody>' +
      ventas.porTienda.map(function (t) { return '<tr><td>' + esc(t.nombre) + '</td><td>' + t.pedidos + '</td><td>' + money(t.ingresos) + '</td></tr>'; }).join('') +
      '<tr><td><b>' + U.t('ONLINE') + '</b></td><td>' + ventas.online.pedidos + '</td><td>' + money(ventas.online.ingresos) + '</td></tr>' +
      '<tr><td><b>' + U.t('TOTAL') + '</b></td><td>' + ventas.total.pedidos + '</td><td>' + money(ventas.total.ingresos) + '</td></tr></tbody></table></div></div>' +
      '<div class="panel"><h3>' + U.t('SESIONES DE PAGO') + '</h3>' + (L.pagosSesiones().slice(0, 12).map(function (sesion) {
        return '<p>' + esc(sesion.id) + ' · ' + esc(sesion.pedido) + ' · ' + money(sesion.importe) + ' · ' + esc(sesion.estado) + '</p>';
      }).join('') || '<p>' + U.t('Sin sesiones todavía.') + '</p>') + '</div>';
  }

  function renderAdmin() {
    const destino = document.getElementById('adminContent');
    if (!destino) return;
    const usuario = L.usuarioActual();
    if (!usuario || usuario.role !== 'admin') {
      destino.innerHTML = '<div class="cabecera-vista"><p class="eyebrow">BACK OFFICE</p><h1>ADMINISTRACIÓN</h1><p>Acceso restringido al equipo LaL.</p></div><div class="perfil-contenido"><div class="profile-card"><h3>ACCESO ADMINISTRADOR</h3><p>Acceso restringido al equipo LaL.</p><form class="formulario" data-auth-form="admin" style="margin-top:14px">' +
        '<label>Usuario<input name="usuario" autocomplete="username" required></label>' +
        '<label>Contraseña<div class="campo-pass"><input name="pass" type="password" required autocomplete="current-password"><button class="ver-pass" type="button" data-toggle-pass aria-label="Mostrar contraseña">VER</button></div></label>' +
        '<button class="boton principal" type="submit">ENTRAR AL BACK OFFICE</button></form>' +
        '<p class="nota-demo">Acceso restringido al equipo LaL.</p></div></div>';
      return;
    }
    const tienda = tiendaAdmin();
    if (!tienda) {
      destino.innerHTML = '<div class="admin-shell"><div class="admin-hero"><p class="eyebrow">LAL / CONTROL</p><h1>BACK OFFICE</h1><p>Selecciona la tienda en la que vas a trabajar.</p></div>' +
        '<div class="panel"><h3>¿EN QUÉ TIENDA ESTÁS TRABAJANDO?</h3><p>Elige un establecimiento para ver su actividad y llevar el orden del día.</p>' +
        '<div class="detalle-acciones" style="margin-top:14px">' +
        L.tiendas().map(function (t) {
          return '<button class="boton principal" type="button" data-admin-tienda="' + esc(t.id) + '">' + esc(t.nombre) + '</button>';
        }).join('') + '</div></div></div>';
      return;
    }
    const tabs = [
      ['jornada', 'JORNADA'], ['resumen', 'RESUMEN'], ['pedidos', 'PEDIDOS'], ['ventas', U.t('VENTAS')],
      ['tiendas', 'TIENDA'], ['productos', 'PRODUCTOS'], ['categorias', 'CATEGORÍAS'],
      ['logistica', 'LOGÍSTICA'], ['devoluciones', 'DEVOLUCIONES'], ['clientes', 'CLIENTES'],
      ['promos', 'PROMOS'], ['drops', 'DROPS'], ['avisos', 'AVISOS'], ['ajustes', 'AJUSTES']
    ];
    const vistas = {
      jornada: adminJornada, resumen: adminResumen, productos: adminProductos, categorias: adminCategorias,
      pedidos: adminPedidos, ventas: adminVentas, logistica: adminLogistica, tiendas: adminTiendas,
      devoluciones: adminDevoluciones, clientes: adminClientes, promos: adminPromos,
      drops: adminDrops, avisos: adminAvisos, ajustes: adminAjustes
    };
    const actual = vistas[U.estado.adminTab] ? U.estado.adminTab : 'jornada';
    destino.innerHTML = '<div class="admin-shell"><div class="admin-hero"><p class="eyebrow">LAL / CONTROL</p><h1>BACK OFFICE</h1><p>Trabajando en: <b>' + esc(tienda.nombre) + '</b></p>' +
      '<div class="detalle-acciones" style="margin-top:12px"><button class="boton fantasma" type="button" data-admin-cambiar-tienda>CAMBIAR TIENDA</button></div></div>' +
      '<div class="admin-tabs">' + tabs.map(function (tab) { return '<button type="button" data-admin-tab="' + esc(tab[0]) + '" class="' + (actual === tab[0] ? 'activo' : '') + '">' + esc(tab[1]) + '</button>'; }).join('') + '</div>' +
      '<div class="admin-contenido">' + vistas[actual]() + '</div></div>';
  }

  function abrirCategoriaEdit(nombre) {
    U.abrirModal('<h2>EDITAR CATEGORÍA</h2><form class="formulario" data-edit-category-form><input type="hidden" name="anterior" value="' + esc(nombre) + '"><label>Nueva categoría<input name="categoria" value="' + esc(nombre) + '" required></label><button class="boton principal" type="submit">GUARDAR CATEGORÍA</button></form>');
  }

  function parsearColores(texto) {
    return String(texto || '').split('|').map(function (par) {
      const partes = par.split('#');
      if (!partes[0].trim()) return null;
      return { nombre: partes[0].trim(), hex: '#' + (partes[1] || 'dfe6ed').replace(/^#/, '') };
    }).filter(Boolean);
  }

  function parsearStock(texto) {
    const stock = {};
    String(texto || '').split(',').forEach(function (par) {
      const partes = par.split(':');
      if (partes[0] && partes[0].trim()) stock[partes[0].trim().toUpperCase()] = Math.max(0, Number(partes[1]) || 0);
    });
    return stock;
  }

  function lineasFoto(texto) {
    return String(texto || '').split('\n').map(function (linea) { return linea.trim(); }).filter(Boolean);
  }

  function actualizarPortadas() {
    const area = document.querySelector('[name="fotosTexto"]');
    const contenedor = document.querySelector('[data-portadas]');
    if (!area || !contenedor) return;
    const seleccionada = contenedor.querySelector('input:checked');
    const valor = seleccionada ? seleccionada.value : '0';
    const fotos = lineasFoto(area.value);
    contenedor.innerHTML = fotos.length ? fotos.map(function (foto, indice) {
      return '<div class="mini-image' + (String(indice) === valor ? ' principal' : '') + '"><img src="' + esc(foto) + '" alt="Foto ' + (indice + 1) + '"><input type="radio" name="portada" value="' + indice + '"' + (String(indice) === valor ? ' checked' : '') + '><button type="button" data-foto-eliminar="' + indice + '" aria-label="Eliminar foto">×</button></div>';
    }).join('') : '<p class="eyebrow">Añade imágenes para elegir la portada.</p>';
  }

  function tallasParaCategoria(categoria) {
    return L.tallasPorCategoria ? L.tallasPorCategoria(categoria) : (String(categoria || '').toUpperCase() === 'ZAPATILLAS' ? ['36','37','38','39','40','41','42','43','44','45'] : (String(categoria || '').toUpperCase() === 'ACCESORIOS' ? ['ÚNICA'] : ['XS','S','M','L','XL']));
  }

  function renderTallasForm(producto, categoria) {
    const cont = document.querySelector('[data-tallas-form]');
    if (!cont) return;
    const lista = tallasParaCategoria(categoria);
    const actuales = producto && Array.isArray(producto.tallas) ? producto.tallas : [];
    cont.innerHTML = lista.map(function (t) {
      const checked = actuales.indexOf(t) !== -1 || (!producto && (t === 'S' || t === 'M' || t === 'L' || t === '39' || t === '40' || t === '41'));
      return '<label class="etiqueta-chica"><input type="checkbox" name="tallas" value="' + esc(t) + '"' + (checked ? ' checked' : '') + '> ' + esc(t) + '</label>';
    }).join('');
  }

  function abrirProductoForm(productoId) {
    const producto = productoId ? L.producto(productoId) : null;
    const fotos = producto ? producto.fotos : [];
    const categoria = producto ? producto.categoria : (L.categorias()[0] || 'CHAQUETAS');
    const colores = producto ? producto.colores.map(function (c) { return c.nombre + '#' + c.hex.replace('#', ''); }).join('|') : 'Negro#111111|Plata#dfe6ed';
    const stock = producto ? Object.keys(producto.stock).map(function (t) { return t + ':' + producto.stock[t]; }).join(', ') : (String(categoria).toUpperCase() === 'ZAPATILLAS' ? '39:2, 40:4, 41:4, 42:3' : 'S:5, M:5, L:5');
    U.abrirModal('<h2>' + (producto ? 'EDITAR PRENDA' : 'NUEVA PRENDA') + '</h2>' +
      '<form class="form-grid" data-product-form="' + esc(producto ? producto.id : '') + '">' +
      '<label class="ancho">Nombre<input name="nombre" required value="' + esc(producto ? producto.nombre : '') + '"></label>' +
      '<label>Precio €<input name="precio" type="number" step="0.01" required value="' + esc(producto ? producto.precio : '') + '"></label>' +
      '<label>Precio anterior €<input name="precioAnterior" type="number" step="0.01" value="' + esc(producto ? producto.precioAnterior : '') + '"></label>' +
      '<label>Categoría<select name="categoria" data-product-categoria>' + L.categorias().map(function (c) { return '<option' + (categoria === c ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select></label>' +
      '<label>Drop<select name="dropId"><option value="">Sin drop</option>' + L.drops().map(function (d) { return '<option value="' + esc(d.id) + '"' + (producto && producto.dropId === d.id ? ' selected' : '') + '>' + esc(d.nombre) + '</option>'; }).join('') + '</select></label>' +
      '<label class="ancho">Descripción<textarea name="descripcion" required>' + esc(producto ? producto.descripcion : '') + '</textarea></label>' +
      '<div class="ancho"><p class="eyebrow">TALLAS</p><p class="nota-admin">Ropa: XS–XL. Zapatillas: 36–45. Accesorios: ÚNICA.</p><div class="selector-tallas" data-tallas-form></div></div>' +
      '<label class="ancho">Colores (Nombre#hex separados por |)<input name="colores" value="' + esc(colores) + '" required></label>' +
      '<label class="ancho">Stock por talla (S:5, M:2 o 40:3, 41:2)<input name="stock" value="' + esc(stock) + '" required></label>' +
      '<label class="ancho">Fotos (una URL o dato por línea)<textarea name="fotosTexto" rows="3">' + esc(fotos.join('\n')) + '</textarea></label>' +
      '<label class="ancho">Subir fotos<input type="file" accept="image/*" multiple data-fotos-archivo></label>' +
      '<div class="ancho"><p class="eyebrow">FOTO PRINCIPAL</p><div class="galeria-admin" data-portadas></div></div>' +
      '<label class="ancho check"><input type="checkbox" name="nuevo"' + (producto && producto.nuevo ? ' checked' : '') + '> Novedad</label>' +
      '<label class="ancho check"><input type="checkbox" name="bestseller"' + (producto && producto.bestseller ? ' checked' : '') + '> Más vendido</label>' +
      '<label class="ancho check"><input type="checkbox" name="vip"' + (producto && producto.vip ? ' checked' : '') + '> Exclusivo VIP</label>' +
      '<label class="ancho check"><input type="checkbox" name="publicado"' + (producto && producto.publicado === false ? '' : ' checked') + '> Publicado</label>' +
      '<label class="ancho">Destacado (1-10)<input name="destacado" type="number" min="1" max="10" value="' + esc(producto ? producto.destacado : 5) + '"></label>' +
      '<button class="boton principal ancho" type="submit">GUARDAR PRENDA</button></form>');
    renderTallasForm(producto, categoria);
    actualizarPortadas();
  }

  function renderLegal() {
    const destino = document.getElementById('legalContent');
    if (!destino) return;
    const correo = 'laloficial01@gmail.com';
    const tabs = [
      ['aviso', 'AVISO LEGAL'], ['privacidad', 'PRIVACIDAD'], ['terminos', 'TÉRMINOS'],
      ['devoluciones', 'DEVOLUCIONES'], ['contacto', 'CONTACTO']
    ];
    const contenido = {
      aviso: '<h3>TITULAR</h3><p>Este sitio es la tienda oficial de LaL. La identidad jurídica, el domicilio y los datos registrales definitivos deben completarse antes de la apertura comercial.</p>' +
        '<h3>CONTENIDO</h3><p>Las prendas, imágenes, precios, drops y textos mostrados corresponden al catálogo de LaL.</p>' +
        '<h3>PAGOS</h3><p>No se recogen datos bancarios en el navegador. El proceso de pago y el envío deben conectarse a servicios reales antes de operar en producción.</p>',
      privacidad: '<h3>DATOS QUE SE GUARDAN</h3><p>Cuenta, cesta, pedidos, favoritos, direcciones, opiniones y preferencias de privacidad.</p>' +
        '<h3>TUS OPCIONES</h3><p>Desde MI CUENTA → PRIVACIDAD puedes exportar o borrar tus datos. También puedes solicitar aclaraciones escribiendo a <a href="mailto:' + correo + '">' + correo + '</a>.</p>' +
        '<h3>LÍMITES</h3><p>Esta web no instala analítica externa ni envía correos reales. Si se activan integraciones, solo se guardan URLs configurables y eventos pendientes.</p>',
      terminos: '<h3>COMPRAS</h3><p>Los pedidos, códigos promocionales, coins, reservas y tarjetas regalo se gestionan desde la plataforma. Antes de operar en producción deben conectarse el backend y la pasarela de pago.</p>' +
        '<h3>DISPONIBILIDAD</h3><p>El catálogo y el stock pueden cambiar sin aviso. Las prendas VIP y los drops pueden tener acceso restringido según las reglas de la tienda.</p>' +
        '<h3>CONTACTO</h3><p>Para cualquier incidencia relacionada con un pedido o una prenda, escribe a <a href="mailto:' + correo + '">' + correo + '</a>.</p>',
      devoluciones: '<h3>PLAZO</h3><p>La política prevista es de 14 días desde la entrega. Solicita el cambio o la devolución desde el detalle de tu pedido.</p>' +
        '<h3>PROCESO</h3><p>La solicitud queda registrada con estado «solicitada» y pasa a «recibida», «revisada» y «resuelta» a medida que el equipo gestiona la prenda.</p>' +
        '<h3>RECOGIDA</h3><p>Si la entrega fue en tienda, puedes indicar el establecimiento de entrega en la solicitud.</p>',
      contacto: '<h3>ESCRÍBENOS</h3><p>Para preguntas sobre productos, pedidos, colaboraciones o acceso VIP: <a href="mailto:' + correo + '">' + correo + '</a>.</p>' +
        '<h3>RESPUESTA</h3><p>El correo se abre en tu aplicación de correo. No hay formulario remoto en esta versión y no se guarda una copia del mensaje en la web.</p>'
    };
    const actual = contenido[U.estado.legalTab] ? U.estado.legalTab : 'aviso';
    destino.innerHTML = '<div class="legal-shell"><div class="cabecera-vista"><p class="eyebrow">LAL / INFORMACIÓN</p><h1>' + U.t('LEGAL') + '</h1><p>' + U.t('Información de la tienda, privacidad, compras y contacto.') + '</p></div>' +
      '<div class="perfil-tabs">' + tabs.map(function (tab) {
        return '<button type="button" data-legal-tab="' + esc(tab[0]) + '" class="' + (actual === tab[0] ? 'activo' : '') + '">' + U.t(tab[1]) + '</button>';
      }).join('') + '</div><div class="legal-contenido">' + contenido[actual] + '</div>' +
      '<p class="nota-demo">Completa la identidad legal, la política fiscal y los términos definitivos antes de publicar la tienda en producción.</p></div>';
  }

  paginas.renderProfile = renderProfile;
  paginas.renderOrder = renderOrder;
  paginas.renderAdmin = renderAdmin;
  paginas.renderStaff = renderStaff;
  paginas.renderLegal = renderLegal;
  paginas.abrirProductoForm = abrirProductoForm;
  paginas.abrirCategoriaEdit = abrirCategoriaEdit;
  paginas.actualizarPortadas = actualizarPortadas;
  paginas.parsearStock = parsearStock;
  paginas.renderTallasForm = renderTallasForm;
  paginas.lineasFoto = lineasFoto;
})();
