(function () {
  'use strict';

  const VERSION = 3;
  const DB_NAME = 'lal_tienda';
  const STORE_NAME = 'kv';
  const DB_KEY = 'estado';
  const LS_DB = 'lal_db_v3';
  const LS_CART = 'lal_carrito_v1';
  const LS_SESSION = 'lal_sesion_v1';
  const LS_FAV = 'lal_favoritos_v1';
  const ADMIN_USUARIO = 'Lau101298';
  const ADMIN_CONTRASENA_HASH = 'f64e3c4a';
  const STAFF_PASS_HASH = 'f16c6509';
  const STAFF_USERS = ['US1','US2','US3','US4','US5'];
  const CATEGORIAS = ['CHAQUETAS', 'SUDADERAS', 'CAMISETAS', 'PANTALONES', 'GORRAS', 'TOPS', 'CONJUNTOS', 'ACCESORIOS', 'ZAPATILLAS', 'ROPA INTERIOR', 'CALCETINES', 'MOCHILAS', 'BOLSOS', 'VESTIDOS', 'FALDAS', 'SHORTS', 'LEGGINGS', 'BIKINIS', 'CALZONCILLOS', 'BRAGUITAS', 'TANGAS', 'BAÑADORES', 'PAÑUELOS PEQUEÑOS', 'PAÑUELOS PARA EL PELO', 'PAÑUELOS GRANDES', 'BANDANAS', 'PAÑUELOS TIPO FOULARD'];
  const PRECIOS_CATEGORIA = { CAMISETAS: 16.99, SUDADERAS: 29.99, PANTALONES: 24.99, GORRAS: 12.99, CHAQUETAS: 39.99, ACCESORIOS: 9.99, ZAPATILLAS: 34.99, 'ROPA INTERIOR': 12.99, CALCETINES: 6.99, MOCHILAS: 24.99, BOLSOS: 9.99, VESTIDOS: 29.99, FALDAS: 19.99, SHORTS: 19.99, LEGGINGS: 19.99, BIKINIS: 19.99, CALZONCILLOS: 7.99, BRAGUITAS: 7.99, TANGAS: 7.99, 'BAÑADORES': 19.99, 'PAÑUELOS PEQUEÑOS': 6.99, 'PAÑUELOS PARA EL PELO': 8.99, 'PAÑUELOS GRANDES': 12.99, BANDANAS: 7.99, 'PAÑUELOS TIPO FOULARD': 14.99 };
  function precioPorCategoria(categoria) {
    const cat = String(categoria || '').toUpperCase();
    return Object.prototype.hasOwnProperty.call(PRECIOS_CATEGORIA, cat) ? PRECIOS_CATEGORIA[cat] : null;
  }
  const TALLAS_ROPA = ['XS', 'S', 'M', 'L', 'XL'];
  const TALLAS_CALZADO = ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45'];
  const TALLAS = ['XS', 'S', 'M', 'L', 'XL', 'ÚNICA', '36', '37', '38', '39', '40', '41', '42', '43', '44', '45'];

  function tallasPorCategoria(categoria) {
    const cat = String(categoria || '').toUpperCase();
    if (cat === 'ZAPATILLAS') return TALLAS_CALZADO.slice();
    if (cat === 'ACCESORIOS' || cat === 'GORRAS' || cat === 'MOCHILAS' || cat === 'BOLSOS' || cat.indexOf('PAÑUELO') !== -1 || cat === 'BANDANAS') return ['ÚNICA'];
    return TALLAS_ROPA.slice();
  }
  const COLORES = [
    { nombre: 'Negro', hex: '#111111' },
    { nombre: 'Plata', hex: '#dfe6ed' },
    { nombre: 'Blanco', hex: '#f8fafc' },
    { nombre: 'Rojo', hex: '#ff263f' },
    { nombre: 'Gris', hex: '#69737f' },
    { nombre: 'Azul', hex: '#27364d' },
    { nombre: 'Beige', hex: '#c9b79f' }
  ];

  let memoria = null;
  const api = window.LAL = {};

  function uid(prefijo) {
    const parte = window.crypto && crypto.randomUUID ? crypto.randomUUID().slice(0, 8) : Math.random().toString(36).slice(2, 10);
    return prefijo + '_' + parte;
  }

  function hashPass(texto) {
    let hash = 2166136261;
    for (let i = 0; i < texto.length; i += 1) {
      hash ^= texto.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(16);
  }

  function escapaSvg(texto) {
    return String(texto).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c];
    });
  }

  function imagenProducto(producto, variante, color) {
    const hex = (color && color.hex) || '#dfe6ed';
    const nombre = String(producto.nombre || 'LAL').slice(0, 22).toUpperCase();
    const categoria = producto.categoria || 'ACCESORIOS';
    const angulo = (variante || 0) * 9;
    const fondo = variante % 2 === 0 ? '#0b0c10' : '#12151b';
    let prenda = '';
    if (categoria === 'PANTALONES') {
      prenda = '<path d="M210 190h180l24 380h-78l-36-226-36 226h-78z" fill="url(#tela)" stroke="#f4f7fa" stroke-opacity=".35" stroke-width="3"/><path d="M300 190v210" stroke="#050506" stroke-opacity=".5" stroke-width="3"/>';
    } else if (categoria === 'ZAPATILLAS') {
      prenda = '<path d="M130 500c30-90 76-164 118-198 18 48 42 76 78 96l84 32c34 13 52 34 52 70z" fill="url(#tela)" stroke="#f4f7fa" stroke-opacity=".4" stroke-width="3"/><path d="M130 500h340v24H130z" fill="#050506"/><path d="m210 420 120 42m-96-78 120 44" stroke="#050506" stroke-opacity=".55" stroke-width="6"/>';
    } else if (categoria === 'ACCESORIOS') {
      prenda = '<rect x="205" y="205" width="190" height="250" rx="26" fill="url(#tela)" stroke="#f4f7fa" stroke-opacity=".4" stroke-width="3"/><path d="M245 205c0-72 110-72 110 0" fill="none" stroke="url(#brillo)" stroke-width="14"/><circle cx="300" cy="330" r="34" fill="#050506" fill-opacity=".55" stroke="#fff" stroke-opacity=".35"/>';
    } else if (categoria === 'TOPS') {
      prenda = '<path d="M220 205h160l34 90-38 20-14 205H238l-14-205-38-20z" fill="url(#tela)" stroke="#f4f7fa" stroke-opacity=".4" stroke-width="3"/><path d="M238 205c18-40 106-40 124 0" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="5"/>';
    } else if (categoria === 'CONJUNTOS') {
      prenda = '<path d="M205 190h190l34 96-48 24-10 124H229l-10-124-48-24z" fill="url(#tela)" stroke="#f4f7fa" stroke-opacity=".35" stroke-width="3"/><path d="M229 434h142l28 146h-66l-20-100-20 100h-66z" fill="url(#tela)" stroke="#f4f7fa" stroke-opacity=".35" stroke-width="3"/>';
    } else if (categoria === 'SUDADERAS') {
      prenda = '<path d="M214 190h172l54 62-36 52-26-18v228H222V286l-26 18-36-52z" fill="url(#tela)" stroke="#f4f7fa" stroke-opacity=".38" stroke-width="3"/><path d="M262 190c0 42 76 42 76 0" fill="none" stroke="#050506" stroke-opacity=".6" stroke-width="8"/><rect x="250" y="370" width="100" height="52" fill="#050506" fill-opacity=".35"/>';
    } else {
      prenda = '<path d="M214 190h172l62 74-48 48-30-24v242H230V288l-30 24-48-48z" fill="url(#tela)" stroke="#f4f7fa" stroke-opacity=".4" stroke-width="3"/><path d="M300 190v300M248 226l52 70 52-70" fill="none" stroke="#050506" stroke-opacity=".55" stroke-width="4"/>';
    }
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">' +
      '<defs>' +
      '<radialGradient id="fondo" cx="50%" cy="18%" r="85%"><stop offset="0" stop-color="#2a2f38"/><stop offset=".55" stop-color="' + fondo + '"/><stop offset="1" stop-color="#030304"/></radialGradient>' +
      '<linearGradient id="tela" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + hex + '"/><stop offset=".35" stop-color="#7e8995"/><stop offset=".55" stop-color="' + hex + '"/><stop offset=".78" stop-color="#2b3139"/><stop offset="1" stop-color="#dfe6ed"/></linearGradient>' +
      '<linearGradient id="brillo" x1="0" x2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="' + hex + '"/><stop offset="1" stop-color="#ff263f"/></linearGradient>' +
      '<filter id="sombra"><feDropShadow dx="0" dy="24" stdDeviation="28" flood-color="#000" flood-opacity=".75"/></filter>' +
      '</defs>' +
      '<rect width="600" height="800" fill="url(#fondo)"/>' +
      '<g opacity=".18" transform="rotate(' + angulo + ' 300 400)"><rect x="-80" y="250" width="760" height="46" fill="#fff"/><rect x="-80" y="330" width="760" height="8" fill="#ff263f"/></g>' +
      '<circle cx="300" cy="360" r="230" fill="none" stroke="#fff" stroke-opacity=".1"/>' +
      '<g filter="url(#sombra)">' + prenda + '</g>' +
      '<text x="34" y="742" fill="#fff" fill-opacity=".75" font-family="Arial,sans-serif" font-size="18" font-weight="700" letter-spacing="4">' + escapaSvg(nombre) + '</text>' +
      '<text x="34" y="770" fill="#ff263f" font-family="Arial,sans-serif" font-size="15" font-weight="700" letter-spacing="5">' + escapaSvg(categoria) + ' / LAL</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function colores(texto) {
    return texto.split('|').map(function (par) {
      const partes = par.split('#');
      return { nombre: partes[0], hex: '#' + (partes[1] || 'dfe6ed') };
    });
  }

  function seedProducts() {
    return [];
  }

  function seedDrops() {
    return [];
  }

  function seedLooks() {
    return [];
  }

  function seedOrders() {
    return [];
  }

  function seedStores() {
    return [
      { id: 't1', nombre: 'LaL Madrid', direccion: 'Gran Vía 12', ciudad: 'Madrid', postal: '28001', horario: '10:00–21:00', stock: { p04: { S: 2, M: 3, L: 1 }, p07: { S: 4, M: 6 }, p20: { M: 2, L: 2 } } },
      { id: 't2', nombre: 'LaL Barcelona', direccion: 'Rambla Catalunya 28', ciudad: 'Barcelona', postal: '08007', horario: '10:00–21:00', stock: { p01: { M: 1, L: 2 }, p10: { M: 3, L: 2 }, p17: { 'ÚNICA': 8 } } },
      { id: 't3', nombre: 'LaL San Sebastián de los Reyes', direccion: 'Calle Real 18', ciudad: 'San Sebastián de los Reyes', postal: '28701', horario: '10:00–20:30', stock: { p13: { XS: 2, S: 3 }, p18: { 'ÚNICA': 2 }, p04: { L: 2 } } }
    ];
  }

  function seedStaffUsers() {
    return STAFF_USERS.map(function (nombre) {
      return {
        id: 'u_staff_' + nombre.toLowerCase(),
        nombre: 'Trabajador ' + nombre,
        usuario: nombre,
        email: nombre.toLowerCase() + '@lal.staff',
        passHash: STAFF_PASS_HASH,
        privacidad: { marketing: false, analitica: false },
        vip: false,
        role: 'staff',
        coins: 0,
        coinMovimientos: [],
        bienvenidaCoinsEntregada: true,
        emailVerificado: true,
        direcciones: []
      };
    });
  }

  function seedShipments() {
    return [];
  }

  function defaultDb() {
    const productos = seedProducts();
    return {
      version: VERSION,
      migraciones: { precioP25: true, fotosAngelVenom: true, limpiezaPedidosTiendas20261208: true },
      categories: CATEGORIAS.slice(),
      products: productos,
      drops: seedDrops(),
      looks: seedLooks(productos),
      promos: [
        { codigo: 'LAL10', tipo: 'porcentaje', valor: 10, min: 0, vip: false, activo: true },
        { codigo: 'VIP20', tipo: 'porcentaje', valor: 20, min: 100, vip: true, activo: true },
        { codigo: 'ENVIOGRATIS', tipo: 'envio', valor: 0, min: 0, vip: false, activo: true }
      ],
      giftCards: [{ codigo: 'REGALO50', saldo: 50, activo: true }],
      users: [
        { id: 'u_admin', nombre: 'Admin LaL', usuario: ADMIN_USUARIO, email: ADMIN_USUARIO, passHash: ADMIN_CONTRASENA_HASH, privacidad: { marketing: false, analitica: false }, vip: true, role: 'admin', coins: 5, coinMovimientos: [{ id: 'cm_admin_bienvenida', tipo: 'bienvenida', cantidad: 5, fecha: new Date().toISOString(), descripcion: 'Regalo de bienvenida por registro' }], bienvenidaCoinsEntregada: true, direcciones: [] },
        { id: 'u_demo', nombre: 'Cliente Demo', email: 'cliente@lal.com', passHash: hashPass('lal2026'), privacidad: { marketing: false, analitica: false }, vip: false, role: 'cliente', coins: 125, coinMovimientos: [{ id: 'cm_demo_1', tipo: 'bienvenida', cantidad: 5, fecha: new Date(Date.now() - 12 * 86400000).toISOString(), descripcion: 'Regalo de bienvenida por registro' }], bienvenidaCoinsEntregada: true, direcciones: [{ id: 'a1', nombre: 'Casa', direccion: 'Calle Gran Vía 12', ciudad: 'Madrid', postal: '28001' }] }
      ].concat(seedStaffUsers()),
      orders: seedOrders(),
      reviews: [],
      notifications: [
        { id: uid('nt'), texto: 'Bienvenido a LaL.', fecha: new Date().toISOString(), leida: false }
      ],
      outbox: [],
      fulfillment: [],
      shipments: seedShipments(),
      stores: seedStores(),
      reservas: [],
      devoluciones: [],
      integrationQueue: [],
      audit: [],
      config: {
        pedidos: { endpoint: '', activo: false },
        stock: { endpoint: '', activo: false },
        notificaciones: { endpoint: '', activo: false },
        tiendas: { endpoint: '', activo: false },
        pagos: { endpoint: '', activo: false },
        email: { endpoint: '', activo: false },
        privacidad: { marketing: false, analitica: false },
        inventario: { ultimaSync: null, origen: 'demo' }
      },
      pagosSesiones: [],
      checkout: { entrega: 'domicilio', tiendaId: 't1' },
      newsletter: [],
      restocks: [],
      cart: [],
      favorites: {},
      session: null,
      promoAplicada: null,
      giftAplicada: null,
      usarCoins: false,
      emailPendiente: null,
      deletedProductIds: [],
      staffSession: null,
      staffFichajes: [],
      contadorPedido: 1001,
      contadorDevolucion: 1
    };
  }

  function normalizarTallasProducto(productoItem) {
    if (!productoItem || typeof productoItem !== 'object') return productoItem;
    const categoria = String(productoItem.categoria || '').toUpperCase();
    const tallas = Array.isArray(productoItem.tallas) ? productoItem.tallas.slice() : [];
    const stock = productoItem.stock && typeof productoItem.stock === 'object' ? productoItem.stock : {};
    if (categoria === 'ZAPATILLAS') {
      const tieneRopa = tallas.some(function (t) { return ['XS','S','M','L','XL'].indexOf(String(t)) !== -1; });
      const tieneNumerica = tallas.some(function (t) { return /^\d{2}$/.test(String(t)); });
      if (tieneRopa && !tieneNumerica) {
        const mapa = { XS: ['36','37'], S: ['38','39','40'], M: ['41','42'], L: ['43','44'], XL: ['45'] };
        const nuevoStock = {};
        const nuevasTallas = TALLAS_CALZADO.slice();
        nuevasTallas.forEach(function (t) { nuevoStock[t] = 0; });
        tallas.forEach(function (t) {
          const destino = mapa[String(t)] || [];
          const cantidad = Math.max(0, Number(stock[t] || 0));
          if (!destino.length) return;
          const baseNum = Math.floor(cantidad / destino.length);
          let resto = cantidad - (baseNum * destino.length);
          destino.forEach(function (d) {
            nuevoStock[d] = Number(nuevoStock[d] || 0) + baseNum + (resto > 0 ? 1 : 0);
            if (resto > 0) resto -= 1;
          });
        });
        productoItem.tallas = nuevasTallas;
        productoItem.stock = nuevoStock;
      } else if (!tallas.length) {
        productoItem.tallas = TALLAS_CALZADO.slice();
      }
    } else if (categoria === 'ACCESORIOS' || categoria === 'GORRAS') {
      if (!productoItem.tallas || !productoItem.tallas.length) productoItem.tallas = ['ÚNICA'];
    } else {
      const numeros = tallas.filter(function (t) { return /^\d{2}$/.test(String(t)); });
      if (numeros.length && numeros.length === tallas.length) {
        productoItem.tallas = TALLAS_ROPA.slice();
        const nuevoStock = {};
        productoItem.tallas.forEach(function (t) { nuevoStock[t] = Math.max(0, Number(stock[t] || 0)); });
        productoItem.stock = nuevoStock;
      }
      if (!Array.isArray(productoItem.tallas) || !productoItem.tallas.length) productoItem.tallas = TALLAS_ROPA.slice();
    }
    return productoItem;
  }

  function normaliza(datos) {
    const base = defaultDb();
    if (!datos || typeof datos !== 'object' || datos.version !== VERSION) return base;
    const salida = Object.assign({}, base, datos);
    salida.version = VERSION;
    salida.categories = Array.isArray(datos.categories) && datos.categories.length ? datos.categories : base.categories;
    salida.products = Array.isArray(datos.products) ? datos.products : base.products;
    salida.deletedProductIds = Array.isArray(datos.deletedProductIds) ? datos.deletedProductIds.slice() : [];
    salida.products = salida.products.map(function (productoItem) { return normalizarTallasProducto(productoItem); });

    const migraciones = datos.migraciones && typeof datos.migraciones === 'object' ? Object.assign({}, datos.migraciones) : {};
    if (!migraciones.precioP25) { migraciones.precioP25 = true; }
    if (!migraciones.preciosCategoria20261209) {
      salida.products.forEach(function (producto) {
        const precio = precioPorCategoria(producto.categoria);
        if (precio !== null) {
          producto.precio = precio;
          producto.precioAnterior = 0;
        }
      });
      if (salida.categories.indexOf('GORRAS') === -1) salida.categories.push('GORRAS');
      migraciones.preciosCategoria20261209 = true;
    }
    if (!migraciones.preciosCalzado20261209) {
      salida.products.forEach(function (producto) {
        const precio = precioPorCategoria(producto.categoria);
        if (precio !== null) {
          producto.precio = precio;
          producto.precioAnterior = 0;
        }
      });

      migraciones.preciosCalzado20261209 = true;
    }
    if (!migraciones.preciosCategorias20261209b) {
      salida.products.forEach(function (producto) {
        const precio = precioPorCategoria(producto.categoria);
        if (precio !== null) {
          producto.precio = precio;
          producto.precioAnterior = 0;
        }
      });
      ['ROPA INTERIOR','CALCETINES','MOCHILAS','BOLSOS','VESTIDOS','FALDAS','SHORTS','LEGGINGS'].forEach(function (c) { if (salida.categories.indexOf(c) === -1) salida.categories.push(c); });
      migraciones.preciosCategorias20261209b = true;
    }
    if (!migraciones.preciosCategorias20261209c) {
      salida.products.forEach(function (producto) {
        const precio = precioPorCategoria(producto.categoria);
        if (precio !== null) {
          producto.precio = precio;
          producto.precioAnterior = 0;
        }
      });
      ['BIKINIS','CALZONCILLOS','BRAGUITAS','TANGAS','BAÑADORES'].forEach(function (c) { if (salida.categories.indexOf(c) === -1) salida.categories.push(c); });
      migraciones.preciosCategorias20261209c = true;
    }
    if (!migraciones.preciosCategorias20261209d) {
      salida.products.forEach(function (producto) {
        const precio = precioPorCategoria(producto.categoria);
        if (precio !== null) {
          producto.precio = precio;
          producto.precioAnterior = 0;
        }
      });
      ['PAÑUELOS PEQUEÑOS','PAÑUELOS PARA EL PELO','PAÑUELOS GRANDES','BANDANAS','PAÑUELOS TIPO FOULARD'].forEach(function (c) { if (salida.categories.indexOf(c) === -1) salida.categories.push(c); });
      migraciones.preciosCategorias20261209d = true;
    }
    if (!migraciones.fotosAngelVenom) { migraciones.fotosAngelVenom = true; }
    if (!migraciones.categoriaGorraP17) { migraciones.categoriaGorraP17 = true; }
    if (!migraciones.limpiezaPedidosTiendas20261208) {
      salida.orders = [];
      salida.fulfillment = [];
      salida.shipments = [];
      salida.reservas = [];
      salida.devoluciones = [];
      salida.pagosSesiones = [];
      salida.contadorPedido = 1001;
      salida.stores = base.stores;
      salida.checkout = Object.assign({}, salida.checkout, { tiendaId: 't1' });
      migraciones.limpiezaPedidosTiendas20261208 = true;
    }

    salida.categories = (salida.categories || []).filter(function (c) { return c !== 'BOTINES' && c !== 'BOTAS ALTAS'; });
    if (!migraciones.soloProductosAdmin20261208) {
      const idsDemo = ['p00','p01','p02','p03','p04','p05','p06','p07','p08','p09','p10','p11','p12','p13','p14','p15','p16','p17','p18','p19','p20','p21','p22','p23','p24','p25','p26','p27','p28','p29','p30','p31','p32','p33','p34','p35','p36','p37','p38'];
      salida.products = (salida.products || []).filter(function (p) { return idsDemo.indexOf(p.id) === -1; });
      salida.drops = (salida.drops || []).filter(function (d) { return ['d01','d02','d03'].indexOf(d.id) === -1; });
      salida.looks = (salida.looks || []).filter(function (l) { return ['lk1','lk2','lk3','lk4'].indexOf(l.id) === -1; });
      salida.reviews = (salida.reviews || []).filter(function (r) { return idsDemo.indexOf(r.productoId) === -1 && ['rv1','rv2'].indexOf(r.id) === -1; });
      salida.restocks = (salida.restocks || []).filter(function (r) { return idsDemo.indexOf(r.productoId) === -1; });
      salida.cart = (salida.cart || []).filter(function (it) { return idsDemo.indexOf(it.productoId) === -1; });
      const favs = {};
      Object.keys(salida.favorites || {}).forEach(function (k) { if (idsDemo.indexOf(k) === -1 && salida.favorites[k]) favs[k] = true; });
      salida.favorites = favs;
      salida.deletedProductIds = Array.from(new Set((salida.deletedProductIds || []).concat(idsDemo)));
      migraciones.soloProductosAdmin20261208 = true;
    }
    salida.migraciones = Object.assign({}, base.migraciones, migraciones);
    salida.drops = Array.isArray(datos.drops) ? datos.drops : base.drops;
    salida.looks = Array.isArray(datos.looks) ? datos.looks : base.looks;
    salida.promos = Array.isArray(datos.promos) ? datos.promos : base.promos;
    salida.giftCards = Array.isArray(datos.giftCards) ? datos.giftCards : base.giftCards;
    salida.users = Array.isArray(datos.users) ? datos.users : base.users;
    salida.users.forEach(function (usuario) {
      if (usuario.id === 'u_admin') {
        usuario.usuario = ADMIN_USUARIO;
        usuario.email = ADMIN_USUARIO;
        usuario.passHash = ADMIN_CONTRASENA_HASH;
        if (Number(usuario.coins) === 800 && (!Array.isArray(usuario.coinMovimientos) || usuario.coinMovimientos.length === 0)) {
          usuario.coins = 5;
          usuario.coinMovimientos = [{ id: 'cm_admin_bienvenida', tipo: 'bienvenida', cantidad: 5, fecha: new Date().toISOString(), descripcion: 'Regalo de bienvenida por registro' }];
          usuario.bienvenidaCoinsEntregada = true;
        }
      }
      if (!usuario.passHash) usuario.passHash = hashPass('lal2026');
      if (!usuario.privacidad) usuario.privacidad = { marketing: false, analitica: false };
      if (!Array.isArray(usuario.coinMovimientos)) usuario.coinMovimientos = [];
      if (typeof usuario.coins !== 'number') usuario.coins = Number(usuario.coins || 0);
      if (usuario.bienvenidaCoinsEntregada === undefined) usuario.bienvenidaCoinsEntregada = true;
      if (usuario.emailVerificado === undefined) usuario.emailVerificado = usuario.role === 'admin' || usuario.role === 'staff' || usuario.id === 'u_demo' || Boolean(usuario.telefonoVerificado) || Boolean(usuario.passHash);
      delete usuario.telefono;
      delete usuario.telefonoVerificado;
      delete usuario.telefonoVerificadoEn;
    });
    salida.emailPendiente = (!salida.emailPendiente || typeof salida.emailPendiente !== 'object') ? null : salida.emailPendiente;
    if (salida.emailPendiente && (!salida.emailPendiente.email || !salida.emailPendiente.token)) salida.emailPendiente = null;
    delete salida.smsPendiente;
    salida.pagosSesiones = Array.isArray(datos.pagosSesiones) ? datos.pagosSesiones : base.pagosSesiones;
    salida.orders = Array.isArray(datos.orders) ? datos.orders : base.orders;
    salida.orders.forEach(function (pedido) {
      if (!pedido.canal) pedido.canal = 'online';
      if (!pedido.entrega) pedido.entrega = 'domicilio';
      if (pedido.coinsRecompensaAplicada === undefined) {
        pedido.coinsRecompensaAplicada = true;
        if (pedido.coinsGanadosPendientes === undefined) pedido.coinsGanadosPendientes = Number(pedido.coinsGanados || 0);
      }
    });
    salida.reviews = Array.isArray(datos.reviews) ? datos.reviews : base.reviews;
    salida.notifications = Array.isArray(datos.notifications) ? datos.notifications : base.notifications;
    salida.outbox = Array.isArray(datos.outbox) ? datos.outbox : base.outbox;
    salida.fulfillment = Array.isArray(datos.fulfillment) ? datos.fulfillment : base.fulfillment;
    salida.shipments = Array.isArray(datos.shipments) ? datos.shipments : base.shipments;
    salida.stores = Array.isArray(datos.stores) && datos.stores.length ? datos.stores : base.stores;
    salida.reservas = Array.isArray(datos.reservas) ? datos.reservas : base.reservas;
    salida.devoluciones = Array.isArray(datos.devoluciones) ? datos.devoluciones : base.devoluciones;
    salida.integrationQueue = Array.isArray(datos.integrationQueue) ? datos.integrationQueue : base.integrationQueue;
    salida.audit = Array.isArray(datos.audit) ? datos.audit : base.audit;
    salida.config = Object.assign({}, base.config, datos.config && typeof datos.config === 'object' ? datos.config : {});
    Object.keys(base.config).forEach(function (clave) {
      salida.config[clave] = Object.assign({}, base.config[clave], salida.config[clave] && typeof salida.config[clave] === 'object' ? salida.config[clave] : {});
    });
    salida.checkout = Object.assign({}, base.checkout, datos.checkout && typeof datos.checkout === 'object' ? datos.checkout : {});
    salida.newsletter = Array.isArray(datos.newsletter) ? datos.newsletter : base.newsletter;
    salida.restocks = Array.isArray(datos.restocks) ? datos.restocks : base.restocks;
    salida.cart = Array.isArray(datos.cart) ? datos.cart : [];
    salida.favorites = datos.favorites && typeof datos.favorites === 'object' ? datos.favorites : {};
    salida.contadorPedido = Number(datos.contadorPedido) || 1001;
    salida.contadorDevolucion = Number(datos.contadorDevolucion) || 1;
    const ids = {};
    salida.users.forEach(function (u) { ids[String(u.usuario || u.email || '').toLowerCase()] = true; });
    seedStaffUsers().forEach(function (u) {
      const k = String(u.usuario || '').toLowerCase();
      if (!ids[k]) { salida.users.push(u); ids[k] = true; }
    });
    salida.staffSession = datos.staffSession && typeof datos.staffSession === 'object' ? datos.staffSession : null;
    if (salida.staffSession) {
      if (!salida.staffSession.userId || !salida.staffSession.tiendaId) salida.staffSession = null;
      if (salida.staffSession && ['tienda', 'almacen'].indexOf(salida.staffSession.modo) === -1) salida.staffSession.modo = 'tienda';
    }
    salida.staffFichajes = Array.isArray(datos.staffFichajes) ? datos.staffFichajes.slice(0, 200) : [];
    return salida;
  }

  function abrirIDB() {
    return new Promise(function (resolver, rechazar) {
      if (!window.indexedDB) return rechazar(new Error('IndexedDB no disponible'));
      const peticion = indexedDB.open(DB_NAME, 1);
      peticion.onupgradeneeded = function () {
        const base = peticion.result;
        if (!base.objectStoreNames.contains(STORE_NAME)) base.createObjectStore(STORE_NAME);
      };
      peticion.onsuccess = function () { resolver(peticion.result); };
      peticion.onerror = function () { rechazar(peticion.error); };
    });
  }

  function idbLeer() {
    return abrirIDB().then(function (base) {
      return new Promise(function (resolver, rechazar) {
        const tx = base.transaction(STORE_NAME, 'readonly');
        const peticion = tx.objectStore(STORE_NAME).get(DB_KEY);
        peticion.onsuccess = function () { resolver(peticion.result); };
        peticion.onerror = function () { rechazar(peticion.error); };
      });
    });
  }

  function idbGuardar(valor) {
    return abrirIDB().then(function (base) {
      return new Promise(function (resolver, rechazar) {
        const tx = base.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(valor, DB_KEY);
        tx.oncomplete = function () { resolver(true); };
        tx.onerror = function () { rechazar(tx.error); };
      });
    });
  }

  function persistirLocal(datos) {
    try {
      localStorage.setItem(LS_DB, JSON.stringify(datos));
    } catch (error) {
      const recortado = JSON.parse(JSON.stringify(datos));
      recortado.products.forEach(function (producto) {
        producto.fotos = producto.fotos.map(function (foto, indice) {
          return String(foto).indexOf('data:') === 0 ? imagenProducto(producto, indice, producto.colores[0]) : foto;
        });
      });
      try {
        localStorage.setItem(LS_DB, JSON.stringify(recortado));
      } catch (error2) {
        localStorage.removeItem(LS_DB);
      }
      if (api.onStorageError) api.onStorageError();
    }
    try { localStorage.setItem(LS_CART, JSON.stringify(datos.cart)); } catch (error) {}
    try { localStorage.setItem(LS_SESSION, JSON.stringify(datos.session)); } catch (error) {}
    try { localStorage.setItem(LS_FAV, JSON.stringify(datos.favorites)); } catch (error) {}
  }

  function db() {
    if (!memoria) memoria = defaultDb();
    return memoria;
  }

  function guardar() {
    const datos = db();
    datos.version = VERSION;
    persistirLocal(datos);
    return idbGuardar(datos).catch(function () { return false; });
  }

  function init() {
    return idbLeer().catch(function () { return null; }).then(function (desdeIdb) {
      let datos = desdeIdb;
      try {
        const desdeLs = localStorage.getItem(LS_DB);
        if (desdeLs) datos = JSON.parse(desdeLs);
      } catch (error) {}
      memoria = normaliza(datos);
      try {
        const carrito = JSON.parse(localStorage.getItem(LS_CART) || 'null');
        if (Array.isArray(carrito) && carrito.length && !memoria.cart.length) memoria.cart = carrito;
      } catch (error) {}
      return guardar();
    }).then(function () { return memoria; });
  }

  function productos() { return db().products; }
  function categorias() { return db().categories; }
  function drops() { return db().drops; }
  function looks() { return db().looks; }
  function pedidos() { return db().orders; }
  function usuarios() { return db().users; }
  function promociones() { return db().promos; }
  function notificaciones() { return db().notifications; }
  function bandeja() { return db().outbox; }
  function cumplimiento() { return db().fulfillment; }

  function producto(id) { return productos().find(function (p) { return p.id === id; }) || null; }
  function stockTotal(productoActual) {
    return Object.keys(productoActual.stock || {}).reduce(function (suma, talla) { return suma + Number(productoActual.stock[talla] || 0); }, 0);
  }

  function usuarioActual() {
    const sesion = db().session;
    if (!sesion) return null;
    const u = usuarios().find(function (u) { return u.id === sesion.userId; }) || null;
    if (u) asegurarCoinsUsuario(u, { persistir: false });
    return u;
  }

  function esAdmin() {
    const usuario = usuarioActual();
    return Boolean(usuario && usuario.role === 'admin');
  }

  function claveFavoritos() {
    const usuario = usuarioActual();
    return usuario ? usuario.id : 'invitado';
  }

  function favoritos() { return db().favorites[claveFavoritos()] || []; }

  function esFavorito(id) { return favoritos().indexOf(id) !== -1; }

  function alternarFavorito(id) {
    if (!producto(id)) return false;
    const clave = claveFavoritos();
    const lista = db().favorites[clave] || (db().favorites[clave] = []);
    const indice = lista.indexOf(id);
    if (indice === -1) lista.push(id); else lista.splice(indice, 1);
    guardar();
    return indice === -1;
  }

  async function login(identificador, pass) {
    const limpio = String(identificador || '').trim();
    const email = normalizarEmail(limpio);
    const clave = String(pass || '');
    const usuarioLocal = usuarios().find(function (u) {
      return String(u.usuario || u.email || '').toLowerCase() === limpio.toLowerCase();
    });

    if (firebaseDisponible() && /^\S+@\S+\.\S+$/.test(email) && !(usuarioLocal && usuarioLocal.role === 'admin')) {
      try {
        const fbUser = await window.LALFirebase.iniciarSesion(email, clave);
        if (!fbUser.emailVerified) {
          db().emailPendiente = {
            id: uid('em'),
            nombre: (fbUser.displayName || email.split('@')[0] || 'Cliente LaL'),
            email: normalizarEmail(fbUser.email || email),
            passHash: hashPass(clave),
            token: tokenVerificacion(),
            createdAt: new Date().toISOString(),
            expiresAt: Date.now() + 24 * 60 * 60 * 1000,
            reenvios: 0,
            maxReenvios: 5,
            ultimoEnvio: Date.now(),
            metodo: 'firebase',
            uidFirebase: fbUser.uid,
            enviado: true
          };
          db().session = null;
          guardar();
          throw new Error('Debes verificar tu correo antes de entrar. Puedes reenviar el correo desde aquí.');
        }
        let usuario = usuarios().find(function (u) { return normalizarEmail(u.email) === normalizarEmail(fbUser.email || email); });
        if (!usuario) {
          usuario = {
            id: uid('u'),
            nombre: (fbUser.displayName || email.split('@')[0] || 'Cliente LaL'),
            email: normalizarEmail(fbUser.email || email),
            passHash: hashPass(clave),
            emailVerificado: true,
            emailVerificadoEn: new Date().toISOString(),
            vip: false,
            role: 'cliente',
            coins: 0,
            coinMovimientos: [],
            bienvenidaCoinsEntregada: false,
            direcciones: [],
            uidFirebase: fbUser.uid
          };
          usuarios().push(usuario);
          asegurarCoinsUsuario(usuario, { registroNuevo: true, persistir: false });
        } else {
          usuario.emailVerificado = true;
          usuario.uidFirebase = fbUser.uid || usuario.uidFirebase || '';
          if (!usuario.passHash) usuario.passHash = hashPass(clave);
          asegurarCoinsUsuario(usuario, { persistir: false });
        }
        db().session = { userId: usuario.id };
        guardar();
        return usuario;
      } catch (e) {
        if (e && e.message && e.message.indexOf('Debes verificar tu correo') !== -1) throw e;
        if (usuarioLocal && usuarioLocal.passHash === hashPass(clave)) {
          if (usuarioLocal.role === 'staff') throw new Error('Usa el acceso de Personal para iniciar sesión.');
          if (usuarioLocal.emailVerificado === false) throw new Error('Debes verificar tu correo antes de entrar.');
          asegurarCoinsUsuario(usuarioLocal, { persistir: false });
          db().session = { userId: usuarioLocal.id };
          guardar();
          return usuarioLocal;
        }
        const codigo = e && e.code ? String(e.code) : '';
        if (codigo === 'auth/invalid-credential' || codigo === 'auth/wrong-password' || codigo === 'auth/user-not-found' || codigo === 'auth/invalid-email') throw new Error('Correo o contraseña incorrectos.');
        throw new Error((e && e.message) || 'No se pudo iniciar sesión.');
      }
    }

    if (!usuarioLocal || usuarioLocal.passHash !== hashPass(clave)) throw new Error('Correo o contraseña incorrectos.');
    if (usuarioLocal.role === 'staff') throw new Error('Usa el acceso de Personal para iniciar sesión.');
    if (usuarioLocal.emailVerificado === false) throw new Error('Debes verificar tu correo antes de entrar.');
    asegurarCoinsUsuario(usuarioLocal, { persistir: false });
    db().session = { userId: usuarioLocal.id };
    guardar();
    return usuarioLocal;
  }

  function staffActual() {
    const sesion = db().staffSession;
    if (!sesion) return null;
    return usuarios().find(function (u) { return u.id === sesion.userId && u.role === 'staff'; }) || null;
  }

  function staffSesion() { return db().staffSession || null; }

  function loginStaff(usuarioNombre, pass, tiendaId, modo) {
    const limpio = String(usuarioNombre || '').trim().toLowerCase();
    const usuario = usuarios().find(function (u) { return u.role === 'staff' && String(u.usuario || '').toLowerCase() === limpio; });
    if (!usuario || usuario.passHash !== hashPass(String(pass || ''))) throw new Error('Usuario o contraseña incorrectos.');
    const tiendaSel = tienda(tiendaId);
    if (!tiendaSel) throw new Error('Selecciona una tienda.');
    const modoLimpio = modo === 'almacen' ? 'almacen' : 'tienda';
    const ahora = new Date().toISOString();
    db().staffSession = { userId: usuario.id, tiendaId: tiendaSel.id, modo: modoLimpio, inicio: ahora };
    db().staffFichajes = Array.isArray(db().staffFichajes) ? db().staffFichajes : [];
    db().staffFichajes.unshift({ id: uid('fh'), userId: usuario.id, usuario: usuario.usuario, tiendaId: tiendaSel.id, tienda: tiendaSel.nombre, modo: modoLimpio, entrada: ahora, salida: null });
    registrarAuditoria('staff', 'Fichaje entrada ' + usuario.usuario + ' · ' + tiendaSel.nombre + ' · ' + modoLimpio);
    guardar();
    return db().staffSession;
  }

  function cambiarModoStaff(modo) {
    const sesion = db().staffSession;
    if (!sesion) throw new Error('Inicia sesión de personal.');
    sesion.modo = modo === 'almacen' ? 'almacen' : 'tienda';
    registrarAuditoria('staff', 'Cambio modo ' + (staffActual() ? staffActual().usuario : '') + ' · ' + sesion.modo);
    guardar();
    return sesion;
  }

  function logoutStaff() {
    const sesion = db().staffSession;
    if (!sesion) return;
    const fichaje = (db().staffFichajes || []).find(function (f) { return f.userId === sesion.userId && !f.salida; });
    if (fichaje) fichaje.salida = new Date().toISOString();
    registrarAuditoria('staff', 'Fichaje salida ' + (staffActual() ? staffActual().usuario : ''));
    db().staffSession = null;
    guardar();
  }

  function asegurarCoinsUsuario(usuario, opciones) {
    if (!usuario) return null;
    opciones = opciones || {};
    let cambiado = false;
    if (!Array.isArray(usuario.coinMovimientos)) { usuario.coinMovimientos = []; cambiado = true; }
    if (typeof usuario.coins !== 'number') { usuario.coins = Number(usuario.coins || 0); cambiado = true; }
    if (usuario.bienvenidaCoinsEntregada === undefined) {
      usuario.bienvenidaCoinsEntregada = opciones.registroNuevo ? false : true;
      cambiado = true;
    }
    if (usuario.emailVerificado === undefined) {
      usuario.emailVerificado = usuario.role === 'admin' || usuario.role === 'staff' ? true : Boolean(usuario.emailVerificado);
      cambiado = true;
    }
    if (!usuario.bienvenidaCoinsEntregada) {
      if (opciones.registroNuevo && !usuario.emailVerificado) {
        return usuario;
      }
      const yaTiene = usuario.coinMovimientos.some(function (m) { return m.tipo === 'bienvenida'; });
      if (!yaTiene) {
        usuario.bienvenidaCoinsEntregada = true;
        usuario.coins = Number(usuario.coins || 0) + 5;
        usuario.coinMovimientos.unshift({
          id: uid('cm'),
          tipo: 'bienvenida',
          cantidad: 5,
          fecha: new Date().toISOString(),
          descripcion: 'Regalo de bienvenida por registro'
        });
        cambiado = true;
      } else {
        usuario.bienvenidaCoinsEntregada = true;
        cambiado = true;
      }
    }
    if (cambiado && opciones.persistir) guardar();
    return usuario;
  }

  function registrarMovimientoCoins(usuario, movimiento) {
    if (!usuario) return;
    asegurarCoinsUsuario(usuario);
    const existe = movimiento.ref ? usuario.coinMovimientos.some(function (m) { return m.ref === movimiento.ref && m.tipo === movimiento.tipo; }) : false;
    if (existe) return false;
    usuario.coinMovimientos.unshift(Object.assign({
      id: uid('cm'),
      fecha: new Date().toISOString()
    }, movimiento));
    usuario.coins = Math.max(0, Number(usuario.coins || 0) + Number(movimiento.cantidad || 0));
    return true;
  }

  function normalizarEmail(email) {
    return String(email || '').trim().toLowerCase();
  }

  function emailOcupado(email, excluirId) {
    const limpio = normalizarEmail(email);
    return usuarios().some(function (u) { return normalizarEmail(u.email) === limpio && u.id !== excluirId; });
  }

  function crearCuentaPendiente(datos) {
    const correo = normalizarEmail(datos.email);
    const nombre = String(datos.nombre || '').trim() || correo.split('@')[0] || 'Cliente LaL';
    const pass = String(datos.pass || '');
    if (!/^\S+@\S+\.\S+$/.test(correo) || pass.length < 4) {
      throw new Error('Correo válido y contraseña de 4 caracteres como mínimo.');
    }
    if (!correo.endsWith('@gmail.com')) {
      throw new Error('Usa un correo Gmail para registrarte.');
    }
    if (emailOcupado(correo)) {
      throw new Error('Ya existe una cuenta con ese correo.');
    }
    return { nombre: nombre, email: correo, passHash: hashPass(pass) };
  }

  function tokenVerificacion() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID().replace(/-/g, '') + crypto.randomUUID().replace(/-/g, '').slice(0, 8);
    return Math.random().toString(36).slice(2) + Date.now().toString(36) + Math.random().toString(36).slice(2);
  }

  function obtenerConfigEmail() {
    const cfg = (db().config && db().config.email) ? db().config.email : {};
    return { endpoint: String(cfg.endpoint || '').trim(), activo: Boolean(cfg.activo) };
  }

  function construirEnlaceVerificacion(token) {
    const base = (window.location && window.location.origin && window.location.origin !== 'null') ? window.location.origin : '';
    const path = (window.location && window.location.pathname) ? window.location.pathname : '/index.html';
    return base + path + '#verificar=' + encodeURIComponent(token);
  }

  async function enviarVerificacionEmailReal(pendiente, enlace) {
    const cfg = obtenerConfigEmail();
    if (!cfg.activo || !cfg.endpoint) return { enviado: false, motivo: 'sin_config' };
    const resp = await fetch(cfg.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'verify_email', email: pendiente.email, nombre: pendiente.nombre, enlace: enlace, token: pendiente.token })
    });
    const datos = await resp.json().catch(function () { return {}; });
    if (!resp.ok || datos.ok === false) throw new Error(datos.error || 'No se pudo enviar el correo de verificación.');
    return { enviado: true };
  }

  function firebaseDisponible() {
    return !!(window.LALFirebase && window.LALFirebase.configurada());
  }

  async function iniciarRegistroEmail(datos) {
    const cuenta = crearCuentaPendiente(datos);
    const ahora = Date.now();
    const pendiente = {
      id: uid('em'),
      nombre: cuenta.nombre,
      email: cuenta.email,
      passHash: cuenta.passHash,
      token: tokenVerificacion(),
      createdAt: new Date(ahora).toISOString(),
      expiresAt: ahora + 24 * 60 * 60 * 1000,
      reenvios: 0,
      maxReenvios: 5,
      ultimoEnvio: ahora
    };

    if (firebaseDisponible()) {
      try {
        const user = await window.LALFirebase.registrar(cuenta.email, String(datos.pass || ''));
        pendiente.uidFirebase = user ? user.uid : '';
        pendiente.metodo = 'firebase';
        pendiente.enviado = true;
        pendiente.enlace = '';
        pendiente.envioError = '';
      } catch (e) {
        if (window.LALFirebase && window.LALFirebase.actual()) {
          try { await window.LALFirebase.cerrarSesion(); } catch (err) {}
        }
        const codigo = e && e.code ? String(e.code) : '';
        if (codigo === 'auth/email-already-in-use') throw new Error('Ya existe una cuenta con ese correo.');
        if (codigo === 'auth/invalid-email') throw new Error('El correo no es válido.');
        if (codigo === 'auth/weak-password') throw new Error('La contraseña debe tener al menos 6 caracteres.');
        if (codigo === 'auth/invalid-api-key') throw new Error('La configuración de Firebase no es válida. Revisa la apiKey.');
        throw new Error((e && e.message) || 'No se pudo enviar el correo de verificación.');
      }
      db().emailPendiente = pendiente;
      registrarAuditoria('email_verificacion', pendiente.email);
      guardar();
      return pendiente;
    }

    // Sin Firebase configurado: no se puede enviar un correo real desde el dominio.
    throw new Error('Falta la apiKey de Firebase en js/lal-firebase.js para poder enviar el correo de verificación.');

    const enlace = construirEnlaceVerificacion(pendiente.token);
    let envio = { enviado: false, motivo: 'sin_config' };
    try { envio = await enviarVerificacionEmailReal(pendiente, enlace); } catch (e) { envio = { enviado: false, motivo: 'error', error: e.message }; }
    pendiente.enlace = enlace;
    pendiente.enviado = Boolean(envio.enviado);
    pendiente.envioError = envio.error || '';
    pendiente.metodo = 'local';
    db().emailPendiente = pendiente;
    notificarCorreo(pendiente.email, 'Verifica tu cuenta LaL', 'Hola ' + pendiente.nombre + '. Verifica tu cuenta abriendo este enlace: ' + enlace, 'verificacion.email');
    registrarAuditoria('email_verificacion', pendiente.email);
    guardar();
    return pendiente;
  }

  async function reenviarRegistroEmail() {
    const p = db().emailPendiente;
    if (!p) throw new Error('No hay ninguna verificación pendiente.');
    if (Date.now() > Number(p.expiresAt || 0)) throw new Error('El enlace ha caducado. Vuelve a registrarte.');
    if (Number(p.reenvios || 0) >= Number(p.maxReenvios || 5)) throw new Error('Has alcanzado el límite de reenvíos.');
    if (emailOcupado(p.email)) { db().emailPendiente = null; guardar(); throw new Error('Ya existe una cuenta con ese correo.'); }

    if (firebaseDisponible() && p.metodo === 'firebase') {
      const actual = window.LALFirebase.actual();
      if (!actual) throw new Error('Inicia sesión para reenviar el correo de verificación.');
      await actual.reload();
      if (actual.emailVerified) {
        return finalizarVerificacionFirebase(actual);
      }
      await window.LALFirebase.reenviarVerificacion();
      p.reenvios = Number(p.reenvios || 0) + 1;
      p.ultimoEnvio = Date.now();
      p.enviado = true;
      p.envioError = '';
      registrarAuditoria('email_verificacion_reenvio', p.email);
      guardar();
      return p;
    }

    const enlace = construirEnlaceVerificacion(p.token);
    let envio = { enviado: false, motivo: 'sin_config' };
    try { envio = await enviarVerificacionEmailReal(p, enlace); } catch (e) { envio = { enviado: false, motivo: 'error', error: e.message }; }
    p.reenvios = Number(p.reenvios || 0) + 1;
    p.ultimoEnvio = Date.now();
    p.enlace = enlace;
    p.enviado = Boolean(envio.enviado);
    p.envioError = envio.error || '';
    notificarCorreo(p.email, 'Verifica tu cuenta LaL', 'Hola ' + p.nombre + '. Verifica tu cuenta abriendo este enlace: ' + enlace, 'verificacion.email');
    registrarAuditoria('email_verificacion_reenvio', p.email);
    guardar();
    return p;
  }

  function crearUsuarioLocalDesdePendiente(p) {
    const usuario = {
      id: uid('u'),
      nombre: p.nombre || (p.email || '').split('@')[0] || 'Cliente LaL',
      email: normalizarEmail(p.email),
      passHash: p.passHash || '',
      emailVerificado: true,
      emailVerificadoEn: new Date().toISOString(),
      vip: false,
      role: 'cliente',
      coins: 0,
      coinMovimientos: [],
      bienvenidaCoinsEntregada: false,
      direcciones: [],
      uidFirebase: p.uidFirebase || ''
    };
    usuarios().push(usuario);
    asegurarCoinsUsuario(usuario, { registroNuevo: true });
    db().session = { userId: usuario.id };
    db().emailPendiente = null;
    notificar('Cuenta LaL creada y correo verificado. Has recibido 5 coins de bienvenida.');
    registrarAuditoria('email_verificado', 'usuario:' + usuario.id);
    guardar();
    return usuario;
  }

  async function finalizarVerificacionFirebase(userFirebase) {
    const p = db().emailPendiente;
    const actual = userFirebase || (window.LALFirebase && window.LALFirebase.actual ? window.LALFirebase.actual() : null);
    if (!actual) throw new Error('No se encontró la sesión de verificación. Inicia sesión.');
    await actual.reload();
    if (!actual.emailVerified) throw new Error('Tu correo todavía no está verificado. Abre el enlace que te hemos enviado.');
    if (p && normalizarEmail(p.email) === normalizarEmail(actual.email)) {
      if (emailOcupado(actual.email)) { db().emailPendiente = null; guardar(); throw new Error('Ya existe una cuenta con ese correo.'); }
      return crearUsuarioLocalDesdePendiente(Object.assign({}, p, { uidFirebase: actual.uid, email: actual.email }));
    }
    const usuario = usuarios().find(function (u) { return normalizarEmail(u.email) === normalizarEmail(actual.email); });
    if (usuario) {
      usuario.emailVerificado = true;
      usuario.emailVerificadoEn = usuario.emailVerificadoEn || new Date().toISOString();
      usuario.uidFirebase = actual.uid || usuario.uidFirebase || '';
      asegurarCoinsUsuario(usuario, { registroNuevo: true, persistir: false });
      db().session = { userId: usuario.id };
      db().emailPendiente = null;
      guardar();
      return usuario;
    }
    if (emailOcupado(actual.email)) { db().emailPendiente = null; guardar(); throw new Error('Ya existe una cuenta con ese correo.'); }
    return crearUsuarioLocalDesdePendiente({
      nombre: (actual.displayName || (actual.email || '').split('@')[0] || 'Cliente LaL'),
      email: actual.email,
      passHash: '',
      uidFirebase: actual.uid
    });
  }

  async function verificarRegistroEmail(tokenOob) {
    const limpio = String(tokenOob || '').trim();
    if (!limpio) throw new Error('Falta el enlace de verificación.');
    const p = db().emailPendiente;

    if (firebaseDisponible() && p && p.metodo === 'firebase') {
      const actual = window.LALFirebase.actual();
      if (actual) {
        await actual.reload();
        if (actual.emailVerified) return finalizarVerificacionFirebase(actual);
      }
      throw new Error('Tu correo todavía no está verificado. Abre el enlace que te hemos enviado y luego vuelve a entrar.');
    }

    if (!p || p.token !== limpio) throw new Error('El enlace de verificación no es válido o ya se usó.');
    if (Date.now() > Number(p.expiresAt || 0)) { db().emailPendiente = null; guardar(); throw new Error('El enlace ha caducado. Vuelve a registrarte.'); }
    if (emailOcupado(p.email)) { db().emailPendiente = null; guardar(); throw new Error('Ya existe una cuenta con ese correo.'); }
    return crearUsuarioLocalDesdePendiente(p);
  }

  async function confirmarVerificacionFirebaseDesdeEnlace(oobCode) {
    if (!firebaseDisponible()) throw new Error('La verificación por correo no está configurada.');
    const resultado = await window.LALFirebase.aplicarCodigo(oobCode);
    const actual = (resultado && resultado.user) ? resultado.user : (window.LALFirebase.actual ? window.LALFirebase.actual() : null);
    if (actual) {
      try { return await finalizarVerificacionFirebase(actual); } catch (e) {
        // Si el código ya se aplicó pero no hay sesión local, el login quedará desbloqueado igualmente.
        if (String(e && e.message || '').indexOf('No se encontró la sesión') === -1) throw e;
      }
    }
    const email = resultado && resultado.info && resultado.info.data ? normalizarEmail(resultado.info.data.email) : '';
    const p = db().emailPendiente;
    if (email && p && normalizarEmail(p.email) === email) {
      // Correo ya verificado en Firebase; si este navegador no tiene sesión Firebase, al iniciar sesión se completará.
      p.emailVerificadoEnFirebase = true;
      guardar();
    }
    return { verificadoSinSesion: true, email: email };
  }

  async function sincronizarVerificacionFirebase() {
    if (!firebaseDisponible()) return null;
    const actual = window.LALFirebase.actual();
    if (!actual) return null;
    await actual.reload();
    if (!actual.emailVerified) return null;
    const p = db().emailPendiente;
    if (p && p.metodo === 'firebase' && normalizarEmail(p.email) === normalizarEmail(actual.email)) {
      return finalizarVerificacionFirebase(actual);
    }
    const usuario = usuarios().find(function (u) { return normalizarEmail(u.email) === normalizarEmail(actual.email); });
    if (usuario && !usuario.emailVerificado) {
      usuario.emailVerificado = true;
      usuario.emailVerificadoEn = new Date().toISOString();
      usuario.uidFirebase = actual.uid || usuario.uidFirebase || '';
      asegurarCoinsUsuario(usuario, { registroNuevo: true, persistir: false });
      guardar();
      return usuario;
    }
    return usuario || null;
  }

  function cancelarRegistroEmail() {
    db().emailPendiente = null;
    guardar();
  }

  function registrar(nombre, correo, pass) {
    throw new Error('Verifica tu correo para completar el registro.');
  }

  function logout() {
    db().session = null;
    guardar();
    if (window.LALFirebase && window.LALFirebase.configurada()) {
      window.LALFirebase.cerrarSesion().catch(function () {});
    }
  }

  function exportarDatosUsuario() {
    const usuario = usuarioActual();
    if (!usuario) throw new Error('Inicia sesión para descargar tus datos.');
    const contenido = {
      perfil: { nombre: usuario.nombre, email: usuario.email, vip: usuario.vip, coins: usuario.coins },
      direcciones: usuario.direcciones,
      privacidad: usuario.privacidad,
      pedidos: db().orders.filter(function (p) { return p.userId === usuario.id; }),
      favoritos: db().favorites[usuario.id] || [],
      opiniones: db().reviews.filter(function (r) { return UNormalizar(r.usuario) === UNormalizar(usuario.nombre); })
    };
    registrarAuditoria('privacidad', 'Exportación de datos de ' + usuario.id);
    guardar();
    return JSON.stringify(contenido, null, 2);
  }

  function UNormalizar(texto) {
    return String(texto || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function borrarDatosUsuario() {
    const usuario = usuarioActual();
    if (!usuario) throw new Error('Inicia sesión para eliminar tus datos.');
    db().orders.forEach(function (pedido) {
      if (pedido.userId !== usuario.id) return;
      pedido.userId = null;
      pedido.envioDatos = { nombre: 'Cliente eliminado', email: '', direccion: '', postal: '', ciudad: '' };
    });
    db().reviews = db().reviews.filter(function (r) { return UNormalizar(r.usuario) !== UNormalizar(usuario.nombre); });
    delete db().favorites[usuario.id];
    db().users = db().users.filter(function (u) { return u.id !== usuario.id; });
    db().session = null;
    db().newsletter = db().newsletter.filter(function (correo) { return String(correo).toLowerCase() !== usuario.email.toLowerCase(); });
    notificar('Datos personales eliminados de este dispositivo.');
    registrarAuditoria('privacidad', 'Eliminación de datos de ' + usuario.id);
    guardar();
  }

  function actualizarPrivacidad(datos) {
    const usuario = usuarioActual();
    if (!usuario) throw new Error('Inicia sesión para guardar tus preferencias.');
    usuario.privacidad = {
      marketing: Boolean(datos.marketing),
      analitica: Boolean(datos.analitica)
    };
    notificar('Preferencias de privacidad actualizadas.');
    registrarAuditoria('privacidad', 'Consentimiento actualizado de ' + usuario.id);
    guardar();
  }

  function cambiarContrasena(actual, nueva) {
    const usuario = usuarioActual();
    if (!usuario) throw new Error('Inicia sesión para cambiar la contraseña.');
    if (usuario.passHash !== hashPass(actual)) throw new Error('La contraseña actual no es correcta.');
    if (String(nueva).length < 4) throw new Error('La nueva contraseña necesita 4 caracteres como mínimo.');
    usuario.passHash = hashPass(nueva);
    notificar('Contraseña actualizada en este dispositivo.');
    registrarAuditoria('seguridad', 'Contraseña actualizada de ' + usuario.id);
    guardar();
  }

  function notificar(texto) {
    db().notifications.unshift({ id: uid('nt'), texto: texto, fecha: new Date().toISOString(), leida: false });
  }

  function lineasCarrito() {
    return db().cart.map(function (linea) {
      const productoLinea = producto(linea.productoId);
      return productoLinea ? Object.assign({ producto: productoLinea }, linea) : null;
    }).filter(Boolean);
  }

  function coinsGanadosPorCompra(usuario) {
    return usuario && usuario.vip ? 2 : 1;
  }

  function cartTotals() {
    const usuario = usuarioActual();
    const lineas = lineasCarrito();
    const subtotal = lineas.reduce(function (suma, linea) { return suma + linea.producto.precio * linea.cantidad; }, 0);
    let descuento = 0;
    let envioGratis = false;
    const promo = db().promos.find(function (p) { return p.codigo === db().promoAplicada && p.activo; }) || null;
    if (promo && subtotal >= Number(promo.min || 0) && (!promo.vip || (usuario && usuario.vip))) {
      if (promo.tipo === 'porcentaje') descuento = subtotal * Number(promo.valor) / 100;
      if (promo.tipo === 'fijo') descuento = Number(promo.valor);
      if (promo.tipo === 'envio') envioGratis = true;
    }
    const giftCard = db().giftCards.find(function (c) { return c.codigo === db().giftAplicada && c.activo; }) || null;
    const gift = giftCard ? Math.min(Number(giftCard.saldo), Math.max(0, subtotal - descuento)) : 0;
    const baseCanje = Math.max(0, subtotal);
    const maxCoins = Math.floor(baseCanje * 0.2);
    const coins = db().usarCoins && usuario ? Math.min(Number(usuario.coins || 0), maxCoins, Math.max(0, subtotal - descuento - gift + ((!lineas.length || (db().checkout && db().checkout.entrega === 'tienda') || envioGratis || subtotal >= 50 || (usuario && usuario.vip)) ? 0 : 9.9))) : 0;
    const entregaTienda = db().checkout && db().checkout.entrega === 'tienda';
    const envio = !lineas.length || entregaTienda || envioGratis || subtotal >= 50 || (usuario && usuario.vip) ? 0 : 9.9;
    const total = Math.max(0, subtotal - descuento - gift - coins + envio);
    const coinsGanados = lineas.length ? coinsGanadosPorCompra(usuario) : 0;
    return {
      lineas: lineas, subtotal: subtotal, descuento: descuento, gift: gift, coins: coins,
      envio: envio, total: total, coinsGanados: coinsGanados, promo: promo, giftCard: giftCard, maxCoins: maxCoins
    };
  }

  function aplicarPromo(codigo) {
    const promo = db().promos.find(function (p) { return p.codigo === String(codigo).trim().toUpperCase() && p.activo; });
    if (!promo) throw new Error('Ese código promocional no existe o no está activo.');
    const subtotal = cartTotals().subtotal;
    if (promo.vip && !(usuarioActual() && usuarioActual().vip)) throw new Error('Ese código es exclusivo para miembros VIP.');
    if (subtotal < Number(promo.min || 0)) throw new Error('Añade productos por valor de ' + promo.min + ' € para usar este código.');
    db().promoAplicada = promo.codigo;
    guardar();
    return promo;
  }

  function aplicarGift(codigo) {
    const tarjeta = db().giftCards.find(function (c) { return c.codigo === String(codigo).trim().toUpperCase() && c.activo && c.saldo > 0; });
    if (!tarjeta) throw new Error('Tarjeta regalo no válida o sin saldo.');
    db().giftAplicada = tarjeta.codigo;
    guardar();
    return tarjeta;
  }

  function usarCoins(valor) {
    db().usarCoins = Boolean(valor);
    guardar();
  }

  function agregarCarrito(productoId, talla, color, cantidad) {
    const productoCarrito = producto(productoId);
    if (!productoCarrito) throw new Error('Producto no disponible.');
    if (!productoCarrito.tallas.includes(talla)) throw new Error('Elige una talla válida.');
    const unidades = Math.max(1, Number(cantidad) || 1);
    const disponible = Number(productoCarrito.stock[talla] || 0);
    const existente = db().cart.find(function (linea) {
      return linea.productoId === productoId && linea.talla === talla && linea.color === color;
    });
    const deseadas = (existente ? existente.cantidad : 0) + unidades;
    if (deseadas > disponible) throw new Error(disponible ? 'Solo quedan ' + disponible + ' unidades en esa talla.' : 'Talla agotada.');
    if (existente) existente.cantidad = deseadas;
    else db().cart.push({ id: uid('ln'), productoId: productoId, talla: talla, color: color, cantidad: unidades });
    guardar();
    return true;
  }

  function cambiarCantidad(lineaId, delta) {
    const linea = db().cart.find(function (l) { return l.id === lineaId; });
    if (!linea) return;
    const productoLinea = producto(linea.productoId);
    const nueva = linea.cantidad + delta;
    if (nueva <= 0) return quitarLinea(lineaId);
    if (productoLinea && nueva > Number(productoLinea.stock[linea.talla] || 0)) throw new Error('No hay más stock de esa talla.');
    linea.cantidad = nueva;
    guardar();
  }

  function quitarLinea(lineaId) {
    db().cart = db().cart.filter(function (l) { return l.id !== lineaId; });
    guardar();
  }

  function vaciarCarrito() {
    db().cart = [];
    db().promoAplicada = null;
    db().giftAplicada = null;
    db().usarCoins = false;
    guardar();
  }

  function confirmarPedido(datos) {
    const totales = cartTotals();
    if (!totales.lineas.length) throw new Error('Tu cesta está vacía.');
    const entrega = datos.entrega === 'tienda' ? 'tienda' : 'domicilio';
    const tiendaSeleccion = entrega === 'tienda' ? tienda(datos.tiendaId || (db().checkout && db().checkout.tiendaId)) : null;
    if (entrega === 'tienda' && !tiendaSeleccion) throw new Error('Selecciona una tienda para recoger.');
    totales.lineas.forEach(function (linea) {
      if (Number(linea.producto.stock[linea.talla] || 0) < linea.cantidad) {
        throw new Error('Una prenda de tu cesta se ha agotado. Revisa las unidades.');
      }
    });
    if (tiendaSeleccion) {
      reservarStockTienda(tiendaSeleccion.id, totales.lineas.map(function (linea) {
        return { productoId: linea.productoId, talla: linea.talla, cantidad: linea.cantidad };
      }));
    }
    const usuario = usuarioActual();
    const id = 'LAL-' + db().contadorPedido;
    db().contadorPedido += 1;
    const pedido = {
      id: id,
      userId: usuario ? usuario.id : null,
      canal: 'online',
      entrega: entrega,
      tiendaId: tiendaSeleccion ? tiendaSeleccion.id : '',
      items: totales.lineas.map(function (linea) {
        return {
          productoId: linea.productoId, nombre: linea.producto.nombre, imagen: linea.producto.fotos[0],
          talla: linea.talla, color: linea.color, cantidad: linea.cantidad, precio: linea.producto.precio
        };
      }),
      subtotal: totales.subtotal,
      descuento: totales.descuento,
      gift: totales.gift,
      coinsUsados: totales.coins,
      envio: totales.envio,
      total: totales.total,
      coinsGanados: totales.coinsGanados,
      estado: 'confirmado',
      timeline: ['confirmado'],
      fecha: new Date().toISOString(),
      envioDatos: datos,
      pago: datos.pago || 'Demo'
    };
    db().orders.unshift(pedido);
    if (!tiendaSeleccion) {
      totales.lineas.forEach(function (linea) {
        linea.producto.stock[linea.talla] = Number(linea.producto.stock[linea.talla] || 0) - linea.cantidad;
      });
      const envio = {
        id: uid('sh'), pedido: id, transportista: 'LaL Express Demo',
        codigo: LAL_CODIGO_TRACKING(id), url: '', estado: 'preparando',
        fecha: new Date().toISOString(), historial: [{ estado: 'preparando', fecha: new Date().toISOString() }]
      };
      shipments().unshift(envio);
      pedido.tracking = { transportista: envio.transportista, codigo: envio.codigo, url: envio.url };
    } else {
      const codigo = 'REC-' + String(db().contadorPedido - 1).padStart(4, '0');
      pedido.recogida = { codigo: codigo, tienda: tiendaSeleccion.nombre };
      crearReserva(id, tiendaSeleccion.id, codigo);
    }
    if (usuario) {
      asegurarCoinsUsuario(usuario);
      const coinsUsar = Math.min(Number(totales.coins || 0), Number(usuario.coins || 0), Number(totales.maxCoins || 0));
      if (coinsUsar > 0) {
        registrarMovimientoCoins(usuario, {
          tipo: 'canje',
          ref: 'uso:' + pedido.id,
          cantidad: -Math.abs(coinsUsar),
          pedidoId: pedido.id,
          descripcion: 'Coins usados en el pedido ' + pedido.id
        });
        pedido.coinsUsados = coinsUsar;
      } else {
        pedido.coinsUsados = 0;
      }
      pedido.coinsGanadosPendientes = totales.coinsGanados;
      pedido.coinsRecompensaAplicada = false;
      pedido.coinsGanados = 0;
    }
    if (totales.giftCard) totales.giftCard.saldo = Math.max(0, Number(totales.giftCard.saldo) - totales.gift);
    vaciarCarrito();
    db().fulfillment.unshift({ id: uid('ff'), pedido: id, estado: entrega === 'tienda' ? 'pendiente_recogida' : 'confirmado', destino: datos.nombre, actualizado: new Date().toISOString() });
    crearSesionPago(pedido);
    notificarCorreo(datos.email, 'Confirmación de pedido ' + id, 'Hemos recibido tu pedido ' + id + ' por ' + totales.total.toFixed(2) + ' €. Estado: confirmado.', 'pedido.confirmado');
    encolarEvento('pedido.nuevo', 'pedidos', pedido);
    notificar('Pedido ' + id + ' confirmado. Te avisaremos en cada paso.');
    registrarAuditoria('pedido', id + ' · ' + entrega);
    if (db().config.pedidos.activo || db().config.notificaciones.activo || db().config.tiendas.activo) {
      Promise.resolve(procesarCola()).catch(function () {});
    }
    guardar();
    return pedido;
  }

  function pedidoPorId(id) { return pedidos().find(function (p) { return p.id === id; }) || null; }

  function aplicarRecompensaPedido(pedido) {
    if (!pedido || !pedido.userId) return false;
    const usuario = usuarios().find(function (u) { return u.id === pedido.userId; });
    if (!usuario) return false;
    asegurarCoinsUsuario(usuario);
    if (pedido.coinsRecompensaAplicada) return false;
    const cantidad = coinsGanadosPorCompra(usuario);
    if (!cantidad) { pedido.coinsRecompensaAplicada = true; return false; }
    const aplicada = registrarMovimientoCoins(usuario, {
      tipo: 'compra',
      ref: 'compra:' + pedido.id,
      cantidad: Math.abs(cantidad),
      pedidoId: pedido.id,
      descripcion: 'Coins por compra completada ' + pedido.id + (usuario.vip ? ' (VIP x2)' : '')
    });
    if (aplicada) {
      pedido.coinsGanados = Math.abs(cantidad);
      pedido.coinsGanadosPendientes = Math.abs(cantidad);
      pedido.coinsRecompensaAplicada = true;
      return true;
    }
    pedido.coinsRecompensaAplicada = true;
    return false;
  }

  function cambiarEstadoPedido(id, estado) {
    const pedido = pedidoPorId(id);
    if (!pedido) return;
    pedido.estado = estado;
    if (pedido.timeline.indexOf(estado) === -1) pedido.timeline.push(estado);
    const entrega = db().fulfillment.find(function (f) { return f.pedido === id; });
    if (entrega) {
      entrega.estado = estado;
      entrega.actualizado = new Date().toISOString();
    }
    const envio = shipments().find(function (s) { return s.pedido === id; });
    if (envio && (estado === 'enviado' || estado === 'entregado')) {
      envio.estado = estado;
      envio.historial = (envio.historial || []).concat([{ estado: estado, fecha: new Date().toISOString() }]);
    }
    if (estado === 'entregado') aplicarRecompensaPedido(pedido);
    encolarEvento('pedido.estado', 'pedidos', { pedido: id, estado: estado });
    if (estado === 'enviado') {
      notificarCorreo(pedido.envioDatos.email, 'Tu pedido ' + id + ' está en camino', 'Estado actual: enviado.', 'envio.estado');
    }
    notificar('El pedido ' + id + ' pasa a estado ' + estado + '.');
    guardar();
    return pedido;
  }

  function solicitarDevolucion(id, motivo, tipo, tiendaId) {
    return abrirDevolucion(id, motivo, tipo, tiendaId);
  }

  function agregarOpinion(productoId, estrellas, texto, usuario) {
    const p = producto(productoId);
    if (!p || !texto.trim()) throw new Error('Escribe una opinión.');
    db().reviews.unshift({
      id: uid('rv'), productoId: productoId, usuario: usuario || 'INVITADO',
      texto: String(texto).trim().slice(0, 600), estrellas: Math.max(1, Math.min(5, Number(estrellas) || 5)),
      fecha: new Date().toISOString()
    });
    notificar('Gracias. Tu opinión ya está publicada.');
    guardar();
  }

  function unirseNewsletter(correo) {
    const valido = /^\S+@\S+\.\S+$/.test(String(correo).trim());
    if (!valido) throw new Error('Introduce un correo válido.');
    const limpio = String(correo).trim().toLowerCase();
    if (!db().newsletter.includes(limpio)) db().newsletter.push(limpio);
    db().outbox.unshift({ id: uid('ob'), para: limpio, asunto: 'Bienvenido a LaL', cuerpo: 'Te avisaremos antes que nadie de los próximos drops.', estado: 'pendiente', fecha: new Date().toISOString() });
    notificar('Te has unido a la lista privada LaL.');
    guardar();
  }

  function avisoRestock(productoId, talla, correo) {
    if (!/^\S+@\S+\.\S+$/.test(String(correo).trim())) throw new Error('Introduce un correo válido.');
    db().restocks.unshift({ id: uid('rs'), productoId: productoId, talla: talla, email: String(correo).trim().toLowerCase(), fecha: new Date().toISOString() });
    notificar('Te avisaremos cuando vuelva a haber stock.');
    guardar();
  }

  function guardarProducto(datos) {
    const id = datos.id || uid('p');
    let productoGuardado = producto(id);
    if (!productoGuardado) {
      productoGuardado = { id: id, opiniones: [], rating: 5, createdAt: new Date().toISOString() };
      db().products.unshift(productoGuardado);
    }
    const fotos = Array.isArray(datos.fotos) ? datos.fotos.filter(Boolean) : [];
    const categoria = String(datos.categoria || 'CHAQUETAS').toUpperCase();
    let tallas = Array.isArray(datos.tallas) && datos.tallas.length ? datos.tallas.slice() : tallasPorCategoria(categoria);
    if (categoria === 'ZAPATILLAS') {
      const tieneRopa = tallas.some(function (t) { return ['XS','S','M','L','XL'].indexOf(String(t)) !== -1; });
      if (tieneRopa) tallas = TALLAS_CALZADO.slice();
    } else if (categoria === 'ACCESORIOS' || categoria === 'GORRAS' || categoria === 'MOCHILAS' || categoria === 'BOLSOS' || categoria.indexOf('PAÑUELO') !== -1 || categoria === 'BANDANAS') {
      tallas = ['ÚNICA'];
    } else {
      const soloNumeros = tallas.length && tallas.every(function (t) { return /^\d{2}$/.test(String(t)); });
      if (soloNumeros) tallas = TALLAS_ROPA.slice();
    }
    const stockEntrada = datos.stock && typeof datos.stock === 'object' ? datos.stock : {};
    const stock = {};
    tallas.forEach(function (t) { stock[t] = Math.max(0, Number(stockEntrada[t] || 0)); });
    Object.assign(productoGuardado, {
      nombre: String(datos.nombre || '').trim(),
      precio: Number(datos.precio) || 0,
      precioAnterior: Number(datos.precioAnterior) || 0,
      categoria: categoria,
      descripcion: String(datos.descripcion || '').trim(),
      tallas: tallas,
      colores: Array.isArray(datos.colores) && datos.colores.length ? datos.colores : COLORES.slice(0, 2),
      stock: stock,
      fotos: fotos.length ? fotos : [],
      nuevo: Boolean(datos.nuevo),
      bestseller: Boolean(datos.bestseller),
      vip: Boolean(datos.vip),
      publicado: Boolean(datos.publicado),
      destacado: Number(datos.destacado) || 1,
      dropId: datos.dropId || ''
    });
    if (!productoGuardado.fotos.length) {
      productoGuardado.fotos = [0, 1, 2].map(function (v) { return imagenProducto(productoGuardado, v, productoGuardado.colores[0]); });
    }
    if (db().categories.indexOf(productoGuardado.categoria) === -1) db().categories.push(productoGuardado.categoria);
    db().deletedProductIds = Array.isArray(db().deletedProductIds) ? db().deletedProductIds.filter(function (pid) { return pid !== id; }) : [];
    guardar();
    return productoGuardado;
  }

  function eliminarProducto(id) {
    db().products = db().products.filter(function (p) { return p.id !== id; });
    db().cart = db().cart.filter(function (l) { return l.productoId !== id; });
    db().deletedProductIds = Array.isArray(db().deletedProductIds) ? db().deletedProductIds : [];
    if (id && db().deletedProductIds.indexOf(id) === -1) db().deletedProductIds.push(id);
    guardar();
  }

  function agregarCategoria(nombre) {
    const limpio = String(nombre).trim().toUpperCase();
    if (!limpio) throw new Error('Escribe un nombre de categoría.');
    if (db().categories.includes(limpio)) throw new Error('Esa categoría ya existe.');
    db().categories.push(limpio);
    guardar();
  }

  function eliminarCategoria(nombre) {
    if (db().products.some(function (p) { return p.categoria === nombre; })) throw new Error('Hay productos usando esa categoría.');
    db().categories = db().categories.filter(function (c) { return c !== nombre; });
    guardar();
  }

  function editarCategoria(nombreAnterior, nombreNuevo) {
    const limpio = String(nombreNuevo || '').trim().toUpperCase();
    if (!limpio) throw new Error('Escribe un nombre de categoría.');
    if (limpio === nombreAnterior) return;
    if (db().categories.includes(limpio)) throw new Error('Esa categoría ya existe.');
    db().categories = db().categories.map(function (categoria) { return categoria === nombreAnterior ? limpio : categoria; });
    db().products.forEach(function (producto) { if (producto.categoria === nombreAnterior) producto.categoria = limpio; });
    guardar();
  }

  function alternarVip(userId) {
    const usuario = usuarios().find(function (u) { return u.id === userId; });
    if (!usuario) return;
    usuario.vip = !usuario.vip;
    notificar((usuario.vip ? 'VIP activado para ' : 'VIP retirado a ') + usuario.nombre + '.');
    guardar();
  }

  function agregarPromo(codigo, tipo, valor, min, vip) {
    const limpio = String(codigo).trim().toUpperCase();
    if (!limpio) throw new Error('Escribe un código.');
    if (db().promos.some(function (p) { return p.codigo === limpio; })) throw new Error('Ese código ya existe.');
    db().promos.push({ codigo: limpio, tipo: tipo, valor: Number(valor) || 0, min: Number(min) || 0, vip: Boolean(vip), activo: true });
    guardar();
  }

  function agregarGift(codigo, saldo) {
    const limpio = String(codigo).trim().toUpperCase();
    if (!limpio) throw new Error('Escribe un código.');
    if (db().giftCards.some(function (c) { return c.codigo === limpio; })) throw new Error('Esa tarjeta ya existe.');
    db().giftCards.push({ codigo: limpio, saldo: Number(saldo) || 0, activo: true });
    guardar();
  }

  function reiniciarDemo() {
    memoria = defaultDb();
    guardar();
    return memoria;
  }

  function pagosSesiones() { return db().pagosSesiones; }

  function configurarPasarela(datos) {
    db().config.pagos = {
      endpoint: String((datos && datos.endpoint) || '').trim(),
      activo: Boolean(datos && datos.activo)
    };
    registrarAuditoria('pago', db().config.pagos.activo ? 'Pasarela configurada' : 'Pasarela en modo demo');
    guardar();
  }

  function crearSesionPago(pedido) {
    const sesion = {
      id: uid('pay'),
      pedido: pedido.id,
      importe: Number(pedido.total || 0),
      moneda: 'EUR',
      estado: 'demo',
      creada: new Date().toISOString()
    };
    pagosSesiones().unshift(sesion);
    pedido.pagoSesion = sesion.id;
    encolarEvento('pago.sesion', 'pagos', { sesion: sesion.id, pedido: pedido.id, importe: sesion.importe });
    registrarAuditoria('pago', sesion.id + ' · ' + pedido.id);
    return sesion;
  }

  function registrarSincronizacion(origen) {
    db().config.inventario.ultimaSync = new Date().toISOString();
    db().config.inventario.origen = origen || 'demo';
  }

  function estadoInventario() {
    const tiendasLista = tiendas();
    let unidadesTienda = 0;
    tiendasLista.forEach(function (tiendaItem) {
      Object.keys(tiendaItem.stock || {}).forEach(function (productoId) {
        Object.keys(tiendaItem.stock[productoId]).forEach(function (talla) {
          unidadesTienda += Number(tiendaItem.stock[productoId][talla] || 0);
        });
      });
    });
    const unidadesOnline = productos().reduce(function (suma, productoItem) { return suma + stockTotal(productoItem); }, 0);
    const pendientes = cola().filter(function (evento) { return (evento.destino === 'stock' || evento.destino === 'tiendas') && (evento.estado === 'pendiente' || evento.estado === 'error'); }).length;
    return {
      productos: productos().length,
      tiendas: tiendasLista.length,
      unidadesOnline: unidadesOnline,
      unidadesTienda: unidadesTienda,
      pendientes: pendientes,
      ultimaSync: db().config.inventario.ultimaSync,
      origen: db().config.inventario.origen
    };
  }

  function resumenVentas() {
    const pedidos = db().orders;
    const online = pedidos.filter(function (pedido) { return pedido.canal !== 'tienda'; });
    const tiendaVentas = pedidos.filter(function (pedido) { return pedido.canal === 'tienda'; });
    function grupo(lista) {
      return {
        pedidos: lista.length,
        ingresos: lista.reduce(function (suma, pedido) { return suma + Number(pedido.total || 0); }, 0)
      };
    }
    return {
      online: grupo(online),
      tienda: grupo(tiendaVentas),
      total: grupo(pedidos),
      porTienda: tiendas().map(function (tiendaItem) {
        const lista = pedidos.filter(function (pedido) { return pedido.tiendaId === tiendaItem.id || (pedido.envioDatos && pedido.envioDatos.tiendaId === tiendaItem.id); });
        return Object.assign({ nombre: tiendaItem.nombre }, grupo(lista));
      })
    };
  }

  function tiendas() { return db().stores; }

  function tienda(id) { return tiendas().find(function (t) { return t.id === id; }) || null; }

  function shipments() { return db().shipments; }

  function reservas() { return db().reservas; }

  function devoluciones() { return db().devoluciones; }

  function cola() { return db().integrationQueue; }

  function auditoria() { return db().audit; }

  function registrarAuditoria(accion, detalle) {
    db().audit.unshift({ id: uid('au'), accion: accion, detalle: detalle, fecha: new Date().toISOString() });
  }

  function encolarEvento(tipo, destino, payload) {
    const evento = {
      id: uid('ev'), tipo: tipo, destino: destino, payload: payload,
      estado: 'pendiente', intentos: 0, fecha: new Date().toISOString(), respuesta: ''
    };
    db().integrationQueue.unshift(evento);
    return evento;
  }

  function notificarCorreo(para, asunto, cuerpo, tipo) {
    const mensaje = { id: uid('ob'), para: para, asunto: asunto, cuerpo: cuerpo, estado: 'pendiente', fecha: new Date().toISOString() };
    db().outbox.unshift(mensaje);
    encolarEvento(tipo || 'notificacion.correo', 'notificaciones', mensaje);
    return mensaje;
  }

  function urlDestino(destino) {
    const configuracion = db().config[destino];
    return configuracion && configuracion.activo && configuracion.endpoint ? String(configuracion.endpoint).trim() : '';
  }

  function configurarIntegracion(clave, datos) {
    if (!db().config[clave]) throw new Error('Integración desconocida.');

    db().config[clave].endpoint = String(datos.endpoint || '').trim();
    db().config[clave].activo = Boolean(datos.activo);
    registrarAuditoria('config', clave + (db().config[clave].activo ? ' activada' : ' desactivada'));
    guardar();
  }

  function procesarCola() {
    const pendientes = cola().filter(function (evento) { return evento.estado === 'pendiente' || evento.estado === 'error'; });
    let enviados = 0;
    let simulados = 0;
    let errores = 0;
    return pendientes.reduce(function (promesa, evento) {
      return promesa.then(function () {
        const url = urlDestino(evento.destino);
        evento.intentos = Number(evento.intentos || 0) + 1;
        evento.procesado = new Date().toISOString();
        if (!url) {
          evento.estado = 'simulado';
          evento.respuesta = 'Sin endpoint configurado: pendiente de conexión real.';
          simulados += 1;
          return;
        }
        if (!window.fetch) throw new Error('fetch no disponible en este entorno.');
        return window.fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tipo: evento.tipo, fecha: evento.fecha, datos: evento.payload })
        }).then(function (respuesta) {
          if (!respuesta.ok) throw new Error('HTTP ' + respuesta.status);
          evento.estado = 'enviado';
          evento.respuesta = 'HTTP ' + respuesta.status;
          enviados += 1;
        }).catch(function (error) {
          evento.estado = 'error';
          evento.respuesta = String(error && error.message ? error.message : error);
          errores += 1;
        });
      });
    }, Promise.resolve()).then(function () {
      registrarAuditoria('cola', 'Enviados ' + enviados + ', simulados ' + simulados + ', errores ' + errores);
      guardar();
      const pendientes = cola().filter(function (evento) { return evento.estado === 'pendiente' || evento.estado === 'error'; }).length;
      return { enviados: enviados, simulados: simulados, errores: errores, pendientes: pendientes };
    });
  }

  function aplicarStock(datos) {
    const lista = Array.isArray(datos) ? datos : (datos && Array.isArray(datos.productos) ? datos.productos : []);
    let actualizados = 0;
    let tiendasActualizadas = 0;
    lista.forEach(function (item) {
      if (!item) return;
      const productoStock = producto(item.id || item.productoId);
      if (!productoStock) return;
      if (item.stock && typeof item.stock === 'object') {
        Object.keys(item.stock).forEach(function (talla) {
          if (productoStock.tallas.indexOf(talla) !== -1) {
            productoStock.stock[talla] = Math.max(0, Number(item.stock[talla]) || 0);
            actualizados += 1;
          }
        });
      }
      if (item.tiendas && typeof item.tiendas === 'object') {
        Object.keys(item.tiendas).forEach(function (tiendaId) {
          const tiendaDestino = tienda(tiendaId);
          if (!tiendaDestino || !item.tiendas[tiendaId] || typeof item.tiendas[tiendaId] !== 'object') return;
          tiendaDestino.stock[productoStock.id] = tiendaDestino.stock[productoStock.id] || {};
          Object.keys(item.tiendas[tiendaId]).forEach(function (talla) {
            tiendaDestino.stock[productoStock.id][talla] = Math.max(0, Number(item.tiendas[tiendaId][talla]) || 0);
            tiendasActualizadas += 1;
          });
        });
      }
    });
    registrarSincronizacion('importacion');
    encolarEvento('stock.actualizado', 'stock', { productos: actualizados, tiendas: tiendasActualizadas });
    notificar('Stock actualizado: ' + actualizados + ' tallas online y ' + tiendasActualizadas + ' en tienda.');
    registrarAuditoria('stock', actualizados + ' tallas online, ' + tiendasActualizadas + ' en tiendas');
    guardar();
    return { productos: actualizados, tiendas: tiendasActualizadas };
  }

  function importarStock(texto) {
    let datos;
    try {
      datos = JSON.parse(String(texto || ''));
    } catch (error) {
      throw new Error('El stock debe ser JSON válido.');
    }
    return aplicarStock(datos);
  }

  function sincronizarStock() {
    const url = urlDestino('stock');
    if (!url) {
      registrarAuditoria('stock', 'Sin endpoint de stock: no se han modificado existencias.');
      guardar();
      return Promise.resolve({ productos: 0, tiendas: 0, modo: 'demo' });
    }
    if (!window.fetch) return Promise.reject(new Error('fetch no disponible en este entorno.'));
    return window.fetch(url, { method: 'GET' }).then(function (respuesta) {
      if (!respuesta.ok) throw new Error('HTTP ' + respuesta.status);
      return respuesta.json();
    }).then(function (datos) {
      registrarSincronizacion('endpoint');
      const resultado = aplicarStock(datos);
      resultado.modo = 'remoto';
      return resultado;
    });
  }

  function actualizarTracking(pedidoId, transportista, codigo, url) {
    const pedido = pedidoPorId(pedidoId);
    if (!pedido) throw new Error('Pedido no encontrado.');
    let envio = shipments().find(function (s) { return s.pedido === pedidoId; });
    if (!envio) {
      envio = { id: uid('sh'), pedido: pedidoId, historial: [] };
      shipments().unshift(envio);
    }
    const ahora = new Date().toISOString();
    envio.transportista = String(transportista || 'Transportista demo').trim();
    envio.codigo = String(codigo || LAL_CODIGO_TRACKING(pedidoId)).trim();
    envio.url = String(url || '').trim();
    envio.estado = 'enviado';
    envio.fecha = ahora;
    envio.historial = (envio.historial || []).concat([{ estado: 'enviado', fecha: ahora }]);
    pedido.tracking = { transportista: envio.transportista, codigo: envio.codigo, url: envio.url };
    pedido.estado = 'enviado';
    if (pedido.timeline.indexOf('enviado') === -1) pedido.timeline.push('enviado');
    const entrega = db().fulfillment.find(function (f) { return f.pedido === pedidoId; });
    if (entrega) { entrega.estado = 'enviado'; entrega.actualizado = ahora; }
    encolarEvento('envio.tracking', 'notificaciones', { pedido: pedidoId, tracking: pedido.tracking });
    notificarCorreo(pedido.envioDatos.email, 'Tu pedido ' + pedidoId + ' está en camino', 'Transportista: ' + envio.transportista + '. Código de seguimiento: ' + envio.codigo + '.', 'envio.tracking');
    notificar('Seguimiento añadido al pedido ' + pedidoId + '.');
    registrarAuditoria('tracking', pedidoId + ' · ' + envio.codigo);
    guardar();
    return envio;
  }

  function LAL_CODIGO_TRACKING(pedidoId) {
    return 'TRK-' + String(pedidoId).replace(/[^0-9]/g, '') + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
  }

  function crearTienda(datos) {
    const tiendaNueva = {
      id: uid('t'),
      nombre: String(datos.nombre || '').trim(),
      direccion: String(datos.direccion || '').trim(),
      ciudad: String(datos.ciudad || '').trim(),
      postal: String(datos.postal || '').trim(),
      horario: String(datos.horario || '').trim(),
      stock: {}
    };
    if (!tiendaNueva.nombre) throw new Error('La tienda necesita un nombre.');
    tiendas().push(tiendaNueva);
    encolarEvento('tienda.creada', 'tiendas', tiendaNueva);
    notificar('Tienda ' + tiendaNueva.nombre + ' añadida a la red.');
    guardar();
    return tiendaNueva;
  }

  function actualizarStockTienda(tiendaId, productoId, talla, cantidad) {
    const tiendaDestino = tienda(tiendaId);
    const productoStock = producto(productoId);
    if (!tiendaDestino || !productoStock) throw new Error('Tienda o producto no encontrado.');
    if (productoStock.tallas.indexOf(talla) === -1) throw new Error('Talla no válida para esa prenda.');
    tiendaDestino.stock[productoId] = tiendaDestino.stock[productoId] || {};
    tiendaDestino.stock[productoId][talla] = Math.max(0, Number(cantidad) || 0);
    encolarEvento('stock.tienda', 'tiendas', { tienda: tiendaId, producto: productoId, talla: talla, cantidad: tiendaDestino.stock[productoId][talla] });
    registrarAuditoria('tienda', tiendaDestino.nombre + ' · ' + productoStock.nombre + ' ' + talla);
    guardar();
  }

  function reservarStockTienda(tiendaId, lineas) {
    const tiendaDestino = tienda(tiendaId);
    if (!tiendaDestino) throw new Error('Selecciona una tienda válida.');
    lineas.forEach(function (linea) {
      const disponible = Number((tiendaDestino.stock[linea.productoId] || {})[linea.talla] || 0);
      if (disponible < linea.cantidad) {
        const nombre = producto(linea.productoId) ? producto(linea.productoId).nombre : linea.productoId;
        throw new Error('Sin stock en ' + tiendaDestino.nombre + ' para ' + nombre + ' talla ' + linea.talla + '.');
      }
    });
    lineas.forEach(function (linea) {
      tiendaDestino.stock[linea.productoId][linea.talla] -= linea.cantidad;
    });
  }

  function crearReserva(pedidoId, tiendaId, codigo) {
    const reserva = {
      id: uid('rsv'), pedido: pedidoId, tienda: tiendaId, codigo: codigo,
      estado: 'pendiente', fecha: new Date().toISOString()
    };
    reservas().unshift(reserva);
    encolarEvento('reserva.nueva', 'tiendas', reserva);
    notificarCorreo(pedidoPorId(pedidoId).envioDatos.email, 'Reserva lista para recoger', 'Tu código de recogida es ' + codigo + '.', 'reserva.nueva');
    return reserva;
  }

  function cambiarEstadoReserva(id, estado) {
    const reserva = reservas().find(function (r) { return r.id === id; });
    if (!reserva) return;
    reserva.estado = estado;
    reserva.actualizado = new Date().toISOString();
    const pedido = pedidoPorId(reserva.pedido);
    if (pedido && estado === 'entregada') {
      pedido.estado = 'entregado';
      if (pedido.timeline.indexOf('entregado') === -1) pedido.timeline.push('entregado');
      aplicarRecompensaPedido(pedido);
    }
    encolarEvento('reserva.estado', 'tiendas', reserva);
    notificar('Reserva ' + reserva.codigo + ': ' + estado + '.');
    guardar();
  }

  function configurarCheckout(datos, tiendaId) {
    const entrada = typeof datos === 'string' ? { entrega: datos, tiendaId: tiendaId } : (datos || {});
    db().checkout = {
      entrega: entrada.entrega === 'tienda' ? 'tienda' : 'domicilio',
      tiendaId: entrada.tiendaId || (tiendas()[0] ? tiendas()[0].id : '')
    };
    guardar();
  }

  function abrirDevolucion(pedidoId, motivo, tipo, tiendaId) {
    const pedido = pedidoPorId(pedidoId);
    if (!pedido) throw new Error('Pedido no encontrado.');
    const devolucion = {
      id: 'DEV-' + db().contadorDevolucion,
      pedido: pedidoId,
      tipo: tipo === 'cambio' ? 'cambio' : 'devolucion',
      motivo: motivo || 'Sin especificar',
      estado: 'solicitada',
      tienda: tiendaId || '',
      items: pedido.items.slice(),
      fecha: new Date().toISOString()
    };
    db().contadorDevolucion += 1;
    devoluciones().unshift(devolucion);
    pedido.estado = devolucion.tipo;
    if (pedido.timeline.indexOf(devolucion.tipo) === -1) pedido.timeline.push(devolucion.tipo);
    notificarCorreo(pedido.envioDatos.email, 'Solicitud de ' + devolucion.tipo + ' ' + pedidoId, 'Hemos registrado tu solicitud. Motivo: ' + devolucion.motivo + '.', 'devolucion.nueva');
    encolarEvento('devolucion.nueva', 'pedidos', devolucion);
    notificar('Solicitud de ' + devolucion.tipo + ' registrada para ' + pedidoId + '.');
    registrarAuditoria('devolucion', devolucion.id + ' · ' + pedidoId);
    guardar();
    return devolucion;
  }

  function cambiarEstadoDevolucion(id, estado) {
    const devolucion = devoluciones().find(function (d) { return d.id === id; });
    if (!devolucion) return;
    devolucion.estado = estado;
    devolucion.actualizado = new Date().toISOString();
    encolarEvento('devolucion.estado', 'pedidos', devolucion);
    notificar(devolucion.id + ' pasa a estado ' + estado + '.');
    registrarAuditoria('devolucion', devolucion.id + ' · ' + estado);
    guardar();
  }

  function registrarVentaTienda(datos) {
    const tiendaOrigen = tienda(datos.tiendaId);
    const productoVenta = producto(datos.productoId);
    if (!tiendaOrigen || !productoVenta) throw new Error('Tienda o producto no encontrado.');
    const talla = String(datos.talla || '').toUpperCase();
    const cantidad = Math.max(1, Number(datos.cantidad) || 1);
    const disponible = Number((tiendaOrigen.stock[datos.productoId] || {})[talla] || 0);
    if (disponible < cantidad) throw new Error('Stock insuficiente en ' + tiendaOrigen.nombre + '.');
    tiendaOrigen.stock[datos.productoId][talla] = disponible - cantidad;
    const id = 'LAL-' + db().contadorPedido;
    db().contadorPedido += 1;
    const pedido = {
      id: id, userId: null, canal: 'tienda', entrega: 'tienda', tiendaId: tiendaOrigen.id,
      items: [{ productoId: productoVenta.id, nombre: productoVenta.nombre, imagen: productoVenta.fotos[0], talla: talla, color: datos.color || (productoVenta.colores[0] || {}).nombre || 'ÚNICA', cantidad: cantidad, precio: productoVenta.precio }],
      subtotal: productoVenta.precio * cantidad, descuento: 0, gift: 0, coinsUsados: 0, envio: 0,
      total: productoVenta.precio * cantidad, coinsGanados: 0, estado: 'entregado',
      timeline: ['confirmado', 'entregado'], fecha: new Date().toISOString(),
      envioDatos: { nombre: 'Venta tienda ' + tiendaOrigen.nombre, email: '', direccion: tiendaOrigen.direccion, ciudad: tiendaOrigen.ciudad, postal: tiendaOrigen.postal },
      pago: datos.pago || 'TPV tienda'
    };
    db().orders.unshift(pedido);
    encolarEvento('pos.venta', 'tiendas', pedido);
    notificar('Venta en tienda ' + tiendaOrigen.nombre + ' registrada como ' + id + '.');
    registrarAuditoria('tienda', 'Venta POS ' + id);
    guardar();
    return pedido;
  }

  function analizarCSV(texto) {
    const limpio = String(texto || '').replace(/^\uFEFF/, '');
    const filas = [];
    let fila = [];
    let campo = '';
    let dentroComillas = false;
    for (let i = 0; i < limpio.length; i += 1) {
      const caracter = limpio.charAt(i);
      if (dentroComillas) {
        if (caracter === '"') {
          if (limpio.charAt(i + 1) === '"') { campo += '"'; i += 1; }
          else dentroComillas = false;
        } else campo += caracter;
      } else if (caracter === '"') dentroComillas = true;
      else if (caracter === ',') { fila.push(campo); campo = ''; }
      else if (caracter === '\n') { fila.push(campo); filas.push(fila); fila = []; campo = ''; }
      else if (caracter !== '\r') campo += caracter;
    }
    if (campo.length || fila.length) { fila.push(campo); filas.push(fila); }
    return filas.map(function (f) { return f.map(function (c) { return String(c).trim(); }); })
      .filter(function (f) { return f.some(function (c) { return c; }); });
  }

  function claveCSV(texto) {
    return String(texto || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '');
  }

  function verdaderoCSV(texto) {
    return ['1', 'si', 'true', 'yes'].indexOf(String(texto || '').trim().toLowerCase()) !== -1;
  }

  function listaCSV(texto, valorPorDefecto) {
    const partes = String(texto || '').split('|').map(function (p) { return p.trim(); }).filter(Boolean);
    return partes.length ? partes : valorPorDefecto;
  }

  function stockCSV(texto) {
    const stock = {};
    listaCSV(texto, []).forEach(function (par) {
      const partes = par.split(':');
      if (partes[0] && partes[0].trim()) stock[partes[0].trim().toUpperCase()] = Math.max(0, Number(partes[1]) || 0);
    });
    return stock;
  }

  function coloresCSV(texto) {
    return listaCSV(texto, COLORES.slice(0, 2)).map(function (par) {
      const partes = par.split('#');
      return { nombre: (partes[0] || 'ÚNICA').trim(), hex: '#' + String(partes[1] || 'dfe6ed').replace(/^#/, '') };
    });
  }

  function importarProductosCSV(texto) {
    const filas = analizarCSV(texto);
    if (filas.length < 2) throw new Error('El CSV necesita una cabecera y al menos una prenda.');
    const cabeceras = filas[0].map(claveCSV);
    if (cabeceras.indexOf('nombre') < 0 || cabeceras.indexOf('precio') < 0) throw new Error('La cabecera debe incluir nombre y precio.');
    const guardados = filas.slice(1).map(function (fila) {
      const registro = {};
      cabeceras.forEach(function (cabecera, indice) { registro[cabecera] = fila[indice] || ''; });
      return guardarProducto({
        nombre: registro.nombre,
        precio: registro.precio,
        precioAnterior: registro.precioanterior,
        categoria: registro.categoria || CATEGORIAS[0],
        descripcion: registro.descripcion || 'Prenda importada.',
        tallas: listaCSV(registro.tallas, ['ÚNICA']),
        colores: coloresCSV(registro.colores),
        stock: stockCSV(registro.stock),
        fotos: listaCSV(registro.fotos, []),
        nuevo: verdaderoCSV(registro.nuevo),
        bestseller: verdaderoCSV(registro.bestseller),
        vip: verdaderoCSV(registro.vip),
        publicado: true,
        destacado: Number(registro.destacado) || 5,
        dropId: registro.dropid || ''
      });
    });
    encolarEvento('productos.importacion', 'catalogo', { cantidad: guardados.length });
    notificar(guardados.length + ' prendas importadas por CSV.');
    guardar();
    return guardados;
  }

  api.VERSION = VERSION;
  api.CATEGORIAS = CATEGORIAS;
  api.TALLAS = TALLAS;
  api.TALLAS_ROPA = TALLAS_ROPA;
  api.TALLAS_CALZADO = TALLAS_CALZADO;
  api.tallasPorCategoria = tallasPorCategoria;
  api.COLORES = COLORES;
  api.init = init;
  api.guardar = guardar;
  api.db = db;
  api.uid = uid;
  api.imagenProducto = imagenProducto;
  api.productos = productos;
  api.producto = producto;
  api.categorias = categorias;
  api.drops = drops;
  api.looks = looks;
  api.pedidos = pedidos;
  api.pedidoPorId = pedidoPorId;
  api.usuarios = usuarios;
  api.promociones = promociones;
  api.notificaciones = notificaciones;
  api.bandeja = bandeja;
  api.cumplimiento = cumplimiento;
  api.stockTotal = stockTotal;
  api.usuarioActual = usuarioActual;
  api.esAdmin = esAdmin;
  api.favoritos = favoritos;
  api.esFavorito = esFavorito;
  api.alternarFavorito = alternarFavorito;
  api.login = login;
  api.staffActual = staffActual;
  api.staffSesion = staffSesion;
  api.loginStaff = loginStaff;
  api.cambiarModoStaff = cambiarModoStaff;
  api.logoutStaff = logoutStaff;
  api.registrar = registrar;
  api.iniciarRegistroEmail = iniciarRegistroEmail;
  api.reenviarRegistroEmail = reenviarRegistroEmail;

  api.verificarRegistroEmail = verificarRegistroEmail;
  api.cancelarRegistroEmail = cancelarRegistroEmail;
  api.obtenerConfigEmail = obtenerConfigEmail;

  api.logout = logout;
  api.lineasCarrito = lineasCarrito;
  api.cartTotals = cartTotals;
  api.aplicarPromo = aplicarPromo;
  api.aplicarGift = aplicarGift;
  api.usarCoins = usarCoins;
  api.agregarCarrito = agregarCarrito;
  api.cambiarCantidad = cambiarCantidad;
  api.quitarLinea = quitarLinea;
  api.vaciarCarrito = vaciarCarrito;
  api.confirmarPedido = confirmarPedido;
  api.cambiarEstadoPedido = cambiarEstadoPedido;
  api.solicitarDevolucion = solicitarDevolucion;
  api.agregarOpinion = agregarOpinion;
  api.unirseNewsletter = unirseNewsletter;
  api.avisoRestock = avisoRestock;
  api.guardarProducto = guardarProducto;
  api.importarProductosCSV = importarProductosCSV;
  api.eliminarProducto = eliminarProducto;
  api.agregarCategoria = agregarCategoria;
  api.editarCategoria = editarCategoria;
  api.eliminarCategoria = eliminarCategoria;
  api.alternarVip = alternarVip;
  api.agregarPromo = agregarPromo;
  api.agregarGift = agregarGift;
  api.reiniciarDemo = reiniciarDemo;
  api.exportarDatosUsuario = exportarDatosUsuario;
  api.borrarDatosUsuario = borrarDatosUsuario;
  api.actualizarPrivacidad = actualizarPrivacidad;
  api.cambiarContrasena = cambiarContrasena;
  api.pagosSesiones = pagosSesiones;
  api.configurarPasarela = configurarPasarela;
  api.crearSesionPago = crearSesionPago;
  api.registrarSincronizacion = registrarSincronizacion;
  api.estadoInventario = estadoInventario;
  api.resumenVentas = resumenVentas;
  api.tiendas = tiendas;
  api.tienda = tienda;
  api.shipments = shipments;
  api.reservas = reservas;
  api.devoluciones = devoluciones;
  api.cola = cola;
  api.auditoria = auditoria;
  api.encolarEvento = encolarEvento;
  api.notificarCorreo = notificarCorreo;
  api.configurarIntegracion = configurarIntegracion;
  api.procesarCola = procesarCola;
  api.importarStock = importarStock;
  api.sincronizarStock = sincronizarStock;
  api.actualizarTracking = actualizarTracking;
  api.crearTienda = crearTienda;
  api.actualizarStockTienda = actualizarStockTienda;
  api.cambiarEstadoReserva = cambiarEstadoReserva;
  api.configurarCheckout = configurarCheckout;
  api.abrirDevolucion = abrirDevolucion;
  api.cambiarEstadoDevolucion = cambiarEstadoDevolucion;
  api.registrarVentaTienda = registrarVentaTienda;
})();
