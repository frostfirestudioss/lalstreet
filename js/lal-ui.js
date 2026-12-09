(function () {
  'use strict';

  const L = window.LAL;
  const estado = {
    panel: 'inicio',
    filtros: { categoria: 'TODO', talla: 'TODO', color: 'TODO', precio: 'TODO', orden: 'destacados', vip: false, stock: false, q: '', dropId: 'TODO' },
    productoId: null,
    seleccion: { talla: '', color: '', cantidad: 1, foto: 0 },
    perfilTab: 'resumen',
    adminTab: 'resumen',
    adminTiendaId: '',
    legalTab: 'aviso',
    pagina: 1,
    tamanoPagina: 12,
    zoomProductoId: null,
    zoomFoto: 0
  };
  const ui = window.LALUI = {};

  function esc(valor) {
    return String(valor == null ? '' : valor).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function idioma() { return window.LALI18N ? window.LALI18N.idioma() : 'es'; }

  function t(texto) { return window.LALI18N ? window.LALI18N.t(texto) : texto; }

  function money(valor) {
    if (window.LALI18N && window.LALI18N.formato) return window.LALI18N.formato(valor);
    return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(Number(valor) || 0);
  }

  function fecha(valor) {
    if (!valor) return '';
    return new Date(valor).toLocaleDateString(idioma() === 'en' ? 'en-GB' : 'es-ES', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function aplicarIdioma() {
    if (window.LALI18N) window.LALI18N.aplicar(document);
  }

  function normalizar(texto) {
    return String(texto || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function estrellas(valor) {
    const numero = Math.max(0, Math.min(5, Math.round(Number(valor) || 0)));
    return '★★★★★'.slice(0, numero) + '☆☆☆☆☆'.slice(0, 5 - numero);
  }

  function fotoEtiqueta(producto, indice) {
    const etiquetas = producto && producto.fotosEtiquetas;
    return etiquetas && etiquetas[indice] ? t(etiquetas[indice]) : t('VISTA') + ' ' + (indice + 1);
  }

  function totalStock(producto) { return L.stockTotal(producto); }

  function dropPendiente() {
    return L.drops().find(function (d) { return new Date(d.fecha).getTime() > Date.now(); }) || null;
  }

  function dropBloqueado(dropId) {
    if (!dropId) return false;
    const drop = L.drops().find(function (d) { return d.id === dropId; });
    return !!(drop && new Date(drop.fecha).getTime() > Date.now());
  }

  function productoBloqueado(producto) {
    if (!producto) return false;
    if (producto.dropId) return dropBloqueado(producto.dropId);
    const pendiente = dropPendiente();
    return !!pendiente;
  }

  function precioVisible(producto) {
    return productoBloqueado(producto) ? t('DISPONIBLE AL TERMINAR DROP') : money(producto.precio);
  }

  function etiquetas(producto) {
    const lista = [];
    if (producto.nuevo) lista.push('<span class="etiqueta rojo">NEW</span>');
    if (producto.vip) lista.push('<span class="etiqueta">VIP</span>');
    if (producto.bestseller) lista.push('<span class="etiqueta">TOP</span>');
    if (producto.dropId) lista.push('<span class="etiqueta">DROP</span>');
    if (totalStock(producto) > 0 && totalStock(producto) <= 4) lista.push('<span class="etiqueta rojo">ÚLTIMAS</span>');
    return lista.join('');
  }

  function iconoCategoria(nombre) {
    const imgs = { 'CAMISETAS': 'adjuntos/188718.png', 'SUDADERAS': 'adjuntos/188720.png', 'CHAQUETAS': 'adjuntos/188722.png', 'PANTALONES': 'adjuntos/188725.png', 'GORRAS': 'adjuntos/188727.png', 'TOPS': 'adjuntos/188729.png', 'CONJUNTOS': 'adjuntos/188740.png', 'ACCESORIOS': 'adjuntos/188742.png', 'ZAPATILLAS': 'adjuntos/188744.png', 'ROPA INTERIOR': 'adjuntos/188750.png', 'CALCETINES': 'adjuntos/188752.png', 'MOCHILAS': 'adjuntos/188754.png', 'BOLSOS': 'adjuntos/188756.png' };
    if (imgs[nombre]) {
      return '<span class="cat-icono cat-icono-3d cat-icono-img"><img class="cat-img" src="' + imgs[nombre] + '" alt="" loading="lazy" decoding="async"></span>';
    }
    const base = 'viewBox="0 0 24 24" aria-hidden="true" focusable="false" class="cat-svg"';
    const c = 'fill="url(#lalChrome)" stroke="url(#lalChromeDeep)" stroke-width=".55"';
    const d = 'fill="url(#lalChromeDark)" stroke="url(#lalChrome)" stroke-width=".45"';
    const r = 'fill="none" stroke="#ff2a43" stroke-width=".9" stroke-linecap="round" stroke-linejoin="round" opacity=".95"';
    const g = 'fill="url(#lalChromeGlow)" opacity=".7"';
    const iconos = {
      'CHAQUETAS': '<svg '+base+'><g filter="url(#lalIcon3d)"><path '+c+' d="M8.2 4.2 12 6.8l3.8-2.6L19.3 7.6 16.8 10v9.8H7.2V10L4.7 7.6l3.5-3.4z"/><path '+d+' d="M10 5.5 12 8.3 14 5.5 12 6.8 10 5.5z"/><path '+c+' d="M7.2 10.2 5.3 8.6 7 6.9l1.8 2.4-1.6.9zm9.6 0 1.9-1.6-1.7-1.7-1.8 2.4 1.6.9z"/><rect x="11.4" y="8.2" width="1.2" height="11.2" rx=".4" fill="#1a1d22" opacity=".75"/></g><path '+r+' d="M8.4 4.8 12 7.2l3.6-2.4M7.7 12.4h1.1M15.2 12.4h1.1"/><ellipse '+g+' cx="9.2" cy="8.2" rx="2.2" ry="1.2"/></svg>',
      'SUDADERAS': '<svg '+base+'><g filter="url(#lalIcon3d)"><path '+c+' d="M8 4.3 12 6.5l4-2.2L19.4 8 17 9.7V19H7V9.7L4.6 8 8 4.3z"/><path '+d+' d="M9.1 5 12 9.1 14.9 5 12 6.5 9.1 5z"/><path '+d+' d="M9.2 14.2h5.6v3.2a.8.8 0 0 1-.8.8H10a.8.8 0 0 1-.8-.8v-3.2z"/><path '+c+' d="M8.2 9.2 6.6 8.1l1.7-2 1.2 2.1-1.3 1zm7.6 0 1.6-1.1-1.7-2-1.2 2.1 1.3 1z"/></g><path '+r+' d="M9.2 5.2 12 8.8l2.8-3.6M9.8 15h4.4"/><ellipse '+g+' cx="9.4" cy="8.6" rx="2.1" ry="1.1"/></svg>',
      'CAMISETAS': '<svg '+base+'><g filter="url(#lalIcon3d)"><path '+c+' d="M8.2 4 12 6.2 15.8 4 19.5 7.2 17 9.2V19.5H7V9.2L4.5 7.2 8.2 4z"/><path '+d+' d="M9.4 4.6A2.8 2.8 0 0 0 12 7.4a2.8 2.8 0 0 0 2.6-2.8L12 6.2 9.4 4.6z"/><path '+c+' d="M7 9.4 5.1 7.8 7.6 5.8 9 7.8 7 9.4zm10 0 1.9-1.6-2.5-2-1.4 2 2 1.6z"/></g><path '+r+' d="M9.6 4.8A2.6 2.6 0 0 0 12 7a2.6 2.6 0 0 0 2.4-2.2M7.5 14.8h9"/><ellipse '+g+' cx="9.5" cy="8.5" rx="2" ry="1.1"/></svg>',
      'PANTALONES': '<svg '+base+'><g filter="url(#lalIcon3d)"><path '+c+' d="M7 3.5h10l-1 16.8h-3.4L12 11.8l-.6 8.5H8L7 3.5z"/><path '+d+' d="M8 3.5h8l-.2 3.2H8.2L8 3.5z"/><path '+d+' d="M11.3 6.7h1.4v6.2l-.7 2-.7-2V6.7z"/></g><path '+r+' d="M8.4 6.8h7.2M9.2 3.8 9 6.8M14.8 3.8 15 6.8"/><ellipse '+g+' cx="10.2" cy="6.2" rx="1.8" ry="1"/></svg>',
      'GORRAS': '<svg '+base+'><g filter="url(#lalIcon3d)"><path '+c+' d="M4.2 15.2c0-4.2 3.3-7.4 7.8-7.4s7.8 3.2 7.8 7.4v1.1H4.2v-1.1z"/><path '+d+' d="M3 16.1h18v2.1a.8.8 0 0 1-.8.8H3.8a.8.8 0 0 1-.8-.8v-2.1z"/><path '+d+' d="M11.2 7.9 12 5.4l.8 2.5-.8.5-.8-.5z"/><path '+c+' d="M12 7.8v7.5" opacity=".35"/></g><path '+r+' d="M5.2 15.2c.6-3.5 3.2-5.8 6.8-5.8s6.2 2.3 6.8 5.8M10.8 7.7 12 5.8l1.2 1.9"/><ellipse '+g+' cx="9.2" cy="11.2" rx="2.2" ry="1.2"/></svg>',
      'TOPS': '<svg '+base+'><g filter="url(#lalIcon3d)"><path '+c+' d="M8.6 4.5h6.8l-1 3.8 2.1 2.2-1.4 8.8H8.9L7.5 10.5l2.1-2.2-1-3.8z"/><path '+d+' d="M9.8 4.5c.2 1.4 1 2.2 2.2 2.2s2-.8 2.2-2.2H9.8z"/><path '+d+' d="M9 10.2h6l-.3 1.8H9.3L9 10.2z"/></g><path '+r+' d="M9.2 8.4h5.6M10 4.8c.3 1.1 1 1.7 2 1.7s1.7-.6 2-1.7"/><ellipse '+g+' cx="10.4" cy="9.2" rx="1.8" ry="1"/></svg>',
      'CONJUNTOS': '<svg '+base+'><g filter="url(#lalIcon3d)"><path '+c+' d="M5.8 4h4l.8 1.8-1 1.4v2.5l.8.8-.8 1.8H6.1L5.3 10.5l.8-.8V7.2l-1-1.4L5.8 4z"/><path '+c+' d="M14.2 4h4l.8 1.8-1 1.4v2.5l.8.8-.8 1.8h-3.5l-.8-1.8.8-.8V7.2l-1-1.4.8-1.8z"/><path '+d+' d="M6.6 13.1h3.4l-.5 7.2H7.1l-.5-7.2zM14 13.1h3.4l-.5 7.2h-2.4l-.5-7.2z"/></g><path '+r+' d="M6.8 6.2h1.8M15.2 6.2H17M7.2 15.2h2.1M14.6 15.2h2.1"/><ellipse '+g+' cx="8.2" cy="7.4" rx="1.1" ry=".8"/></svg>',
      'ACCESORIOS': '<svg '+base+'><g filter="url(#lalIcon3d)"><path '+c+' d="M8.2 8.2 9.7 5.2h4.6l1.5 3H8.2z"/><rect x="5.2" y="8.2" width="13.6" height="10.8" rx="2.4" '+c+'/><circle cx="12" cy="13.6" r="2.7" fill="url(#lalChromeDark)" stroke="url(#lalChrome)" stroke-width=".7"/><circle cx="12" cy="13.6" r="1.2" fill="#111318" stroke="#ff2a43" stroke-width=".5"/></g><path '+r+' d="M8.8 8.1 10 5.7h4l1.2 2.4M12 10.9v.9"/><ellipse '+g+' cx="9.2" cy="10.8" rx="2.1" ry="1.1"/></svg>',
      'ZAPATILLAS': '<svg '+base+'><g filter="url(#lalIcon3d)"><path '+c+' d="M3.4 14.7 8 12.1l2.6-4.8 3.2.9-.8 3.6 5 2.2c1.2.5 1.8 1.4 1.8 2.7V18H3.4v-3.3z"/><path '+d+' d="M3.4 16.2h16.4V18H3.4v-1.8z"/><path '+d+' d="M10.2 8.2 12.8 9l-.5 2-2.2-.8.1-2z"/></g><path '+r+' d="M8 12.2l2.2 1M10.1 10l2 .8M4.2 16.2h14.8"/><ellipse '+g+' cx="10.5" cy="11" rx="2.2" ry="1.1"/></svg>',

      'ROPA INTERIOR': '<svg '+base+'><g filter="url(#lalIcon3d)"><path '+c+' d="M5 8h14l-1.2 8.2H6.2L5 8z"/><path '+d+' d="M7.2 8c.2 2.2 1.9 3.8 4.8 3.8s4.6-1.6 4.8-3.8H7.2z"/></g><path '+r+' d="M5.5 8.4h13M7.8 9c.5 1.8 1.9 2.8 4.2 2.8s3.7-1 4.2-2.8"/><ellipse '+g+' cx="10" cy="10.2" rx="2.1" ry="1"/></svg>',
      'CALCETINES': '<svg '+base+'><g filter="url(#lalIcon3d)"><path '+c+' d="M8 4.8h4.2v7l4 2.5A2.8 2.8 0 0 1 14.8 19H8V4.8z"/><path '+d+' d="M8 4.8h4.2v2.6H8V4.8z"/><path '+d+' d="M8 8.2h4.2v1H8z" opacity=".7"/></g><path '+r+' d="M8.4 7.4h3.4M8.4 11.6l3.4.2"/><ellipse '+g+' cx="9.4" cy="6.8" rx="1.2" ry=".8"/></svg>',
      'MOCHILAS': '<svg '+base+'><g filter="url(#lalIcon3d)"><path '+c+' d="M7.8 9a4.2 4.2 0 0 1 8.4 0v9.2H7.8V9z"/><path '+d+' d="M9 10.2h6v3.2H9v-3.2z"/><path '+d+' d="M10 5.8a2 2 0 0 1 4 0" fill="none" stroke="url(#lalChrome)" stroke-width="1"/><rect x="10.8" y="14.6" width="2.4" height="1.8" rx=".5" fill="#15171c" stroke="#ff2a43" stroke-width=".35"/></g><path '+r+' d="M9.4 10.4h5.2M10.2 5.8a1.8 1.8 0 0 1 3.6 0"/><ellipse '+g+' cx="10.2" cy="9.4" rx="1.6" ry="1"/></svg>',
      'BOLSOS': '<svg '+base+'><g filter="url(#lalIcon3d)"><path '+d+' d="M9 9.2a3 3 0 0 1 6 0" fill="none" stroke="url(#lalChrome)" stroke-width="1"/><rect x="5.6" y="9" width="12.8" height="9.2" rx="2.1" '+c+'/><path '+d+' d="M5.8 12h12.4v1.2H5.8z" opacity=".7"/></g><path '+r+' d="M9.2 9.2a2.8 2.8 0 0 1 5.6 0M8 13.4h8"/><ellipse '+g+' cx="9.2" cy="11.2" rx="1.8" ry="1"/></svg>',
      'VESTIDOS': '<svg '+base+'><g filter="url(#lalIcon3d)"><path '+c+' d="M9 4h6l1 4 2.2 10.2H5.8L8 8l1-4z"/><path '+d+' d="M9.8 4c.1 1.3 1 2.1 2.2 2.1s2.1-.8 2.2-2.1H9.8z"/><path '+d+' d="M8.8 8.2h6.4l.3 1.6H8.5l.3-1.6z"/></g><path '+r+' d="M10 4.6c.2 1 .9 1.5 2 1.5s1.8-.5 2-1.5M9.1 11h5.8"/><ellipse '+g+' cx="10.5" cy="8.8" rx="1.8" ry="1"/></svg>',
      'FALDAS': '<svg '+base+'><g filter="url(#lalIcon3d)"><path '+c+' d="M8 5h8l1.1 4-2.1 9.2H9L6.9 9 8 5z"/><path '+d+' d="M8 5h8l.5 2H7.5L8 5z"/><path '+d+' d="M12 7v10.6" opacity=".22"/></g><path '+r+' d="M8.2 7h7.6M9.8 10.2l-.8 5.2M14.2 10.2l.8 5.2"/><ellipse '+g+' cx="10.3" cy="7.8" rx="1.8" ry=".9"/></svg>',
      'SHORTS': '<svg '+base+'><g filter="url(#lalIcon3d)"><path '+c+' d="M7 5.8h10l-1 10.2h-3.2L12 11l-.8 5H8L7 5.8z"/><path '+d+' d="M7.2 5.8h9.6l-.2 2.2H7.4l-.2-2.2z"/></g><path '+r+' d="M8 8h8M9.8 8.2 9 10.5M14.2 8.2 15 10.5"/><ellipse '+g+' cx="10.2" cy="7.8" rx="1.8" ry=".9"/></svg>',
      'LEGGINGS': '<svg '+base+'><g filter="url(#lalIcon3d)"><path '+c+' d="M8.8 4h6.4l1 14.4h-3.4L12 10.8l-.8 7.6H7.8L8.8 4z"/><path '+d+' d="M8.9 4h6.2l.2 2.4H8.7L8.9 4z"/></g><path '+r+' d="M9.4 6.4h5.2M10.2 10.2 9.8 15M13.8 10.2l.4 4.8"/><ellipse '+g+' cx="10.6" cy="6.3" rx="1.7" ry=".9"/></svg>',
      'BIKINIS': '<svg '+base+'><g filter="url(#lalIcon3d)"><path '+c+' d="M7.4 6.8h2.2L12 9.2l2.4-2.4h2.2l-1 4.4H8.4l-1-4.4z"/><path '+c+' d="M8.2 13.2h2.8l1 2 1-2h2.8l-1.2 4.2H9.4l-1.2-4.2z"/><path '+d+' d="M11.5 8.8h1v2.2h-1z"/></g><path '+r+' d="M8.1 7.2h1.5M14.4 7.2h1.5M9 13.6h1.8M13.2 13.6H15"/><ellipse '+g+' cx="10.2" cy="9.2" rx="1.6" ry=".8"/></svg>',
      'CALZONCILLOS': '<svg '+base+'><g filter="url(#lalIcon3d)"><path '+c+' d="M5 7.8h14l-1.2 8.5H6.2L5 7.8z"/><path '+d+' d="M8.8 7.8v3.8c0 .8.6 1.4 1.4 1.4h3.6c.8 0 1.4-.6 1.4-1.4V7.8H8.8z"/></g><path '+r+' d="M5.6 8.2h12.8M9.2 8.4v3.1c0 .6.4 1 1 1h3.6c.6 0 1-.4 1-1V8.4"/><ellipse '+g+' cx="9.8" cy="10.1" rx="2.1" ry="1"/></svg>',
      'BRAGUITAS': '<svg '+base+'><g filter="url(#lalIcon3d)"><path '+c+' d="M6 7.8h12l-2.2 8.6H8.2L6 7.8z"/><path '+d+' d="M9 7.8c.1 1.9 1.4 3.2 3 3.2s2.9-1.3 3-3.2H9z"/></g><path '+r+' d="M6.7 8.2h10.6M9.3 8.6c.4 1.4 1.4 2.2 2.7 2.2s2.3-.8 2.7-2.2"/><ellipse '+g+' cx="10.3" cy="10.2" rx="1.8" ry="1"/></svg>',
      'TANGAS': '<svg '+base+'><g filter="url(#lalIcon3d)"><path '+c+' d="M6.8 7.8h10.4l-3 4.1 1 4.4h-2.2l-1-3-1 3H8.8l1-4.4-3-4.1z"/><path '+d+' d="M9.2 7.8c.3 1.5 1.3 2.4 2.8 2.4s2.5-.9 2.8-2.4H9.2z"/></g><path '+r+' d="M7.4 8.2h9.2M10 11.8l-1 3.8M14 11.8l1 3.8"/><ellipse '+g+' cx="10.5" cy="9.4" rx="1.5" ry=".8"/></svg>',
      'BAÑADORES': '<svg '+base+'><g filter="url(#lalIcon3d)"><path '+c+' d="M9 4.2h6l1 5-1.2 9H9.2L8 9.2l1-5z"/><path '+d+' d="M9.6 6.3h4.8l.4 2H9.2l.4-2z"/><path '+d+' d="M10 11.2h4l-.2 1.6H10.2l-.2-1.6z"/></g><path '+r+' d="M10 4.7c.2 1 .9 1.6 2 1.6s1.8-.6 2-1.6M9.6 9.2h4.8"/><ellipse '+g+' cx="11" cy="8.2" rx="1.6" ry=".9"/></svg>',
      'PAÑUELOS PEQUEÑOS': '<svg '+base+'><g filter="url(#lalIcon3d)"><path '+c+' d="M7 6.2h10v7.3l-5 4.3-5-4.3V6.2z"/><path '+d+' d="M7 6.2h10v2H7z"/></g><path '+r+' d="M8.2 8.8h7.6M10 11.2l2 1.6 2-1.6"/><ellipse '+g+' cx="10.2" cy="8.1" rx="2" ry=".8"/></svg>',
      'PAÑUELOS PARA EL PELO': '<svg '+base+'><g filter="url(#lalIcon3d)"><path '+c+' d="M7 10.2c0-2.8 2.2-5 5-5s5 2.2 5 5v1l-2 4H9l-2-4v-1z"/><path '+d+' d="M9.3 15.2h5.4l.8 3.2-1.4.4-.9-2.2H10.8l-.9 2.2-1.4-.4.8-3.2z"/></g><path '+r+' d="M8 10.5c.3-2.2 1.9-3.8 4-3.8s3.7 1.6 4 3.8M10 15.4l-1 3M14 15.4l1 3"/><ellipse '+g+' cx="10.2" cy="8.6" rx="2" ry="1"/></svg>',
      'PAÑUELOS GRANDES': '<svg '+base+'><g filter="url(#lalIcon3d)"><path '+c+' d="M5 5h14v10l-7 5.2L5 15V5z"/><path '+d+' d="M5 5h14v2.2H5z"/></g><path '+r+' d="M7.4 8h9.2M9 11.2l3 2.2 3-2.2"/><ellipse '+g+' cx="9.8" cy="7.1" rx="2.6" ry="1"/></svg>',
      'BANDANAS': '<svg '+base+'><g filter="url(#lalIcon3d)"><path '+c+' d="M5.8 7.2 12 11.4l6.2-4.2-2 7.2L12 17.2l-4.2-2.8-2-7.2z"/><path '+d+' d="M7.2 8.2 12 11.4l4.8-3.2-.6 2.1-4.2 2.8-4.2-2.8-.6-2.1z"/></g><path '+r+' d="M7.2 7.8 12 11l4.8-3.2M9.2 12.2h5.6"/><ellipse '+g+' cx="10.2" cy="9.6" rx="1.8" ry=".9"/></svg>',
      'PAÑUELOS TIPO FOULARD': '<svg '+base+'><g filter="url(#lalIcon3d)"><path '+c+' d="M6 5.8h12v7.2l-6 6.2-6-6.2V5.8z"/><path '+d+' d="M6 5.8h12v2.1H6z"/><path '+d+' d="M8.6 11.2c.8 1 1.9 1.6 3.4 1.6s2.6-.6 3.4-1.6" fill="none" stroke="url(#lalChromeDark)" stroke-width=".8"/></g><path '+r+' d="M8 8.2h8M9 10.8c.8.9 1.8 1.3 3 1.3s2.2-.4 3-1.3"/><ellipse '+g+' cx="10.3" cy="7.8" rx="2.2" ry=".9"/></svg>'
    };
    return '<span class="cat-icono cat-icono-3d">' + (iconos[nombre] || '<svg '+base+'><g filter="url(#lalIcon3d)"><circle cx="12" cy="12" r="7" '+c+'/><path d="M12 9v6M9 12h6" fill="none" stroke="#111318" stroke-width="1.2"/></g><circle cx="12" cy="12" r="6.8" '+r+'/></svg>') + '</span>';
  }
  function coloresHtml(colores) {
    return (colores || []).slice(0, 5).map(function (color) {
      return '<i class="punto-color" title="' + esc(color.nombre) + '" style="background:' + esc(color.hex) + '"></i>';
    }).join('');
  }

  function coraz(activo) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"' + (activo ? ' style="fill:currentColor"' : '') + '><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z"/></svg>';
  }

  function productCard(producto) {
    if (!producto) return '';
    const bloqueado = productoBloqueado(producto);
    const agotado = totalStock(producto) === 0;
    const favorito = L.esFavorito(producto.id);
    const fotos = (producto.fotos || []).filter(Boolean);
    const principal = bloqueado ? 'imagenes/hero.svg' : (fotos[0] || '');
    const secundaria = bloqueado ? '' : (fotos[1] || '');
    return '<article class="tarjeta-producto' + (bloqueado ? ' drop-bloqueada' : '') + '" data-producto="' + esc(producto.id) + '" tabindex="0" role="button" aria-label="Ver ' + esc(producto.nombre) + '">' +
      '<div class="tarjeta-media"' + (secundaria ? ' data-fotos="' + esc(fotos.join('|')) + '"' : '') + '>' +
      '<img class="foto-principal" src="' + esc(principal) + '" alt="' + (bloqueado ? esc(t('Próximamente')) : esc(producto.nombre)) + '" loading="lazy" decoding="async" width="600" height="750">' +
      (secundaria ? '<img class="foto-hover" src="' + esc(secundaria) + '" alt="" aria-hidden="true" loading="lazy" decoding="async" width="600" height="750">' : '') +
      '<div class="etiquetas">' + etiquetas(producto) + (bloqueado ? '<span class="etiqueta rojo">PRONTO</span>' : '') + '</div>' +
      '<button class="fav-btn' + (favorito ? ' activo' : '') + '" type="button" data-fav="' + esc(producto.id) + '" aria-label="' + (favorito ? 'Quitar de favoritos' : 'Añadir a favoritos') + '">' + coraz(favorito) + '</button>' +
      (bloqueado ? '<div class="drop-velo"><span>' + esc(t('SE REVELA AL TERMINAR LA CUENTA ATRÁS')) + '</span></div>' : '') +
      '</div>' +
      '<div class="tarjeta-cuerpo">' +
      '<p class="tarjeta-categoria">' + esc(producto.categoria) + '</p>' +
      '<h3 class="tarjeta-nombre">' + esc(producto.nombre) + '</h3>' +
      '<div class="precio-linea"><span class="precio">' + (bloqueado ? esc(t('PRÓXIMAMENTE')) : money(producto.precio)) + '</span>' + (!bloqueado && producto.precioAnterior ? '<span class="precio-ant">' + money(producto.precioAnterior) + '</span>' : '') + '</div>' +
      '<div class="colores">' + (bloqueado ? '' : coloresHtml(producto.colores)) + '</div>' +
      '<button class="agregar" type="button" data-add="' + esc(producto.id) + '"' + ((agotado || bloqueado) ? ' disabled' : '') + '>' + (bloqueado ? t('DISPONIBLE AL TERMINAR') : (agotado ? 'AGOTADO' : 'AÑADIR A CESTA')) + '</button>' +
      (!bloqueado && agotado ? '<p class="stock-aviso">AVÍSAME CUANDO VUELVA</p>' : (!bloqueado && totalStock(producto) <= 4 ? '<p class="stock-aviso">QUEDAN ' + totalStock(producto) + ' UNIDADES</p>' : '')) +
      '</div></article>';
  }

  function animarCartBadge() {
    const numero = document.getElementById('cartCount');
    if (!numero) return;
    numero.classList.remove('pop');
    void numero.offsetWidth;
    numero.classList.add('pop');
  }

  function renderTop() {
    const totales = L.cartTotals();
    const numero = document.getElementById('cartCount');
    const coins = document.getElementById('headerCoins');
    const total = totales.lineas.reduce(function (s, l) { return s + l.cantidad; }, 0);
    if (numero) {
      numero.textContent = String(total);
      if (estado.cartTotalAnterior !== total) {
        numero.classList.remove('pop');
        void numero.offsetWidth;
        numero.classList.add('pop');
      }
    }
    estado.cartTotalAnterior = total;
    if (coins) coins.textContent = String(L.usuarioActual() ? L.usuarioActual().coins : 0);
    document.querySelectorAll('[data-anio]').forEach(function (n) { n.textContent = String(new Date().getFullYear()); });
    document.querySelectorAll('.bottom-nav [data-nav]').forEach(function (boton) {
      boton.classList.toggle('activo', boton.dataset.nav === estado.panel);
    });
    document.querySelectorAll('.bottom-nav [data-nav="admin"]').forEach(function (boton) {
      boton.hidden = !L.esAdmin();
    });
  }

  function renderPortada() {
    const drop = L.drops()[0];
    const sec = document.getElementById('homeDropSection');
    const destinoDrop = document.getElementById('portadaDrop');
    const destinoDestacados = document.getElementById('portadaDestacados');
    if (!drop) {
      if (sec) sec.hidden = true;
      if (destinoDrop) destinoDrop.innerHTML = '';
      if (destinoDestacados) destinoDestacados.innerHTML = '';
      return;
    }
    if (sec) sec.hidden = false;
    if (destinoDrop) {
      const bloqueado = new Date(drop.fecha).getTime() > Date.now();
      destinoDrop.innerHTML = '<div class="portada-drop-humo" aria-hidden="true"></div>' +
        '<div class="portada-drop-top"><p class="eyebrow portada-drop-eyebrow">' + t('PRÓXIMO DROP') + '</p><span class="vip-sello portada-drop-vip">' + (drop.vipEarly ? t('VIP 48 H ANTES') : t('DROP PÚBLICO')) + '</span></div>' +
        '<h2 class="portada-drop-titulo"><span class="portada-drop-titulo-metal">' + esc(drop.nombre) + '</span></h2>' +
        '<p class="portada-drop-desc">' + esc(drop.descripcion) + '</p>' +
        '<div class="portada-cuenta cuenta-moderna" data-cuenta="' + esc(drop.id) + '">' + cuentaRegresiva(drop.fecha).map(function (parte) {
          return '<div class="cuenta-bloque" data-unidad="' + parte.clave + '"><b>' + String(parte.valor).padStart(2, '0') + '</b><span>' + t(parte.etiqueta) + '</span></div>';
        }).join('') + '</div>' +
        '<button class="boton principal portada-drop-boton" type="button" data-drop-shop="' + esc(drop.id) + '" data-drop-gate="' + esc(drop.id) + '"' + (bloqueado ? ' disabled aria-disabled="true"' : '') + '>' + (bloqueado ? t('DISPONIBLE AL TERMINAR') : t('VER COLECCIÓN')) + '</button>';
    }
    const destacados = L.productos().filter(function (producto) { return producto.dropId === drop.id; }).slice(0, 2);
    if (destinoDestacados) {
      destinoDestacados.innerHTML = destacados.map(function (producto) {
        const bloqueado = productoBloqueado(producto);
        return '<button class="portada-mini" type="button" data-producto="' + esc(producto.id) + '">' +
          '<img src="' + esc(bloqueado ? 'imagenes/hero.svg' : producto.fotos[0]) + '" alt="" loading="lazy" decoding="async" width="54" height="68">' +
          '<span><b>' + esc(producto.nombre) + '</b><span>' + (bloqueado ? esc(t('PRÓXIMAMENTE')) : money(producto.precio)) + '</span></span></button>';
      }).join('');
    }
  }

  function renderHome() {
    const productos = L.productos().slice();
    renderPortada();
    const categories = document.getElementById('homeCategories');
    if (categories) {
      categories.innerHTML = L.categorias().map(function (categoria) {
        return '<button class="chip-cat" type="button" data-cat="' + esc(categoria) + '" aria-label="' + esc(categoria) + '" title="' + esc(categoria) + '">' + iconoCategoria(categoria) + '</button>';
      }).join('');
    }

    function pintar(id, lista) {
      const contenedor = document.getElementById(id);
      if (contenedor) contenedor.innerHTML = lista.map(productCard).join('');
    }
    pintar('homeNew', productos.filter(function (p) { return p.nuevo; }).slice(0, 4));
    pintar('homeBest', productos.filter(function (p) { return p.bestseller; }).sort(function (a, b) { return b.destacado - a.destacado; }).slice(0, 4));
    pintar('homeLast', productos.filter(function (p) { return totalStock(p) > 0 && totalStock(p) <= 4; }).slice(0, 4));


    actualizarCuentas();
  }

  function configurarFiltros() {
    const colores = L.COLORES.map(function (c) { return c.nombre; });
    const precios = [50, 100, 150, 200, 300, 500];
    function llenar(id, valores, seleccionado) {
      const nodo = document.getElementById(id);
      if (!nodo) return;
      const actual = seleccionado || 'TODO';
      nodo.innerHTML = '<option value="TODO">TODO</option>' + valores.map(function (valor) {
        return '<option value="' + esc(valor) + '">' + esc(valor) + '</option>';
      }).join('');
      nodo.value = actual;
    }
    llenar('filtroCategoria', L.categorias(), estado.filtros.categoria);
    llenar('filtroTalla', L.TALLAS, estado.filtros.talla);
    llenar('filtroColor', colores, estado.filtros.color);
    llenar('filtroPrecio', precios, estado.filtros.precio);
    const orden = document.getElementById('filtroOrden');
    if (orden) orden.value = estado.filtros.orden;
    const vip = document.getElementById('filtroVip');
    const stock = document.getElementById('filtroStock');
    if (vip) vip.checked = estado.filtros.vip;
    if (stock) stock.checked = estado.filtros.stock;
  }

  function filtrarProductos() {
    const f = estado.filtros;
    let lista = L.productos().slice();
    if (f.q) lista = lista.filter(function (p) { return normalizar(p.nombre + ' ' + p.categoria + ' ' + p.descripcion).includes(normalizar(f.q)); });
    if (f.categoria !== 'TODO') lista = lista.filter(function (p) { return p.categoria === f.categoria; });
    if (f.talla !== 'TODO') lista = lista.filter(function (p) { return p.tallas.includes(f.talla) && Number(p.stock[f.talla] || 0) > 0; });
    if (f.color !== 'TODO') lista = lista.filter(function (p) { return (p.colores || []).some(function (c) { return c.nombre === f.color; }); });
    if (f.precio !== 'TODO') lista = lista.filter(function (p) { return p.precio <= Number(f.precio); });
    if (f.vip) lista = lista.filter(function (p) { return p.vip; });
    if (f.stock) lista = lista.filter(function (p) { return totalStock(p) > 0; });
    if (f.dropId !== 'TODO') lista = lista.filter(function (p) { return p.dropId === f.dropId; });
    if (f.orden === 'nuevos') lista.sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); });
    else if (f.orden === 'precio-asc') lista.sort(function (a, b) { return a.precio - b.precio; });
    else if (f.orden === 'precio-desc') lista.sort(function (a, b) { return b.precio - a.precio; });
    else if (f.orden === 'vendidos') lista.sort(function (a, b) { return Number(b.destacado) - Number(a.destacado); });
    else lista.sort(function (a, b) { return Number(b.destacado) - Number(a.destacado); });
    return lista.filter(function (producto) { return producto.publicado !== false; });
  }

  function renderStore() {
    configurarFiltros();
    const lista = filtrarProductos();
    const categoria = document.getElementById('catalogCategoria');
    const conteo = document.getElementById('catalogCount');
    const vacio = document.getElementById('catalogoVacio');
    if (categoria) categoria.textContent = estado.filtros.dropId !== 'TODO' ? 'DROP' : estado.filtros.categoria;
    if (conteo) conteo.textContent = lista.length + (lista.length === 1 ? ' prenda encontrada' : ' prendas encontradas');
    const visibles = lista.slice(0, estado.pagina * estado.tamanoPagina);
    const grid = document.getElementById('productGrid');
    if (grid) grid.innerHTML = visibles.map(productCard).join('');
    const paginacion = document.getElementById('catalogoPaginacion');
    if (paginacion) {
      paginacion.hidden = visibles.length >= lista.length;
      paginacion.innerHTML = '<p>' + visibles.length + ' / ' + lista.length + '</p>' +
        '<button class="boton fantasma" type="button" data-load-more>' + t('CARGAR MÁS') + '</button>';
    }
    if (vacio) vacio.hidden = lista.length > 0;
    const chips = document.getElementById('tiendaCategorias');
    if (chips) {
      chips.innerHTML = L.categorias().map(function (c) {
        return '<button class="chip-cat' + (estado.filtros.categoria === c ? ' activo' : '') + '" type="button" data-cat="' + esc(c) + '" aria-label="' + esc(c) + '" title="' + esc(c) + '">' + iconoCategoria(c) + '</button>';
      }).join('');
    }
  }

  function renderProduct() {
    const destino = document.getElementById('productDetail');
    if (!destino) return;
    const producto = L.producto(estado.productoId);
    if (!producto) {
      destino.innerHTML = '<div class="vacio"><h3>Producto no encontrado</h3><button class="boton principal" type="button" data-nav="tienda">VOLVER A LA TIENDA</button></div>';
      return;
    }
    const seleccion = estado.seleccion;
    if (!seleccion.talla || !producto.tallas.includes(seleccion.talla)) seleccion.talla = producto.tallas.find(function (t) { return Number(producto.stock[t] || 0) > 0; }) || producto.tallas[0] || '';
    if (!seleccion.color) seleccion.color = (producto.colores[0] || {}).nombre || '';
    if (!producto.fotos[seleccion.foto]) seleccion.foto = 0;
    const usuario = L.usuarioActual();
    const bloqueadoVip = producto.vip && !(usuario && usuario.vip);
    const sinStock = Number(producto.stock[seleccion.talla] || 0) < 1;
    const opiniones = L.db().reviews.filter(function (r) { return r.productoId === producto.id; });
    const relacionados = L.productos().filter(function (p) { return p.categoria === producto.categoria && p.id !== producto.id; }).slice(0, 4);
    destino.innerHTML = '<div class="detalle">' +
      '<div class="detalle-galeria">' +
      (function () {
        const bloqueado = productoBloqueado(producto);
        if (bloqueado) {
          return '<div class="galeria-principal drop-bloqueada-media"><img id="imagenPrincipal" src="imagenes/hero.svg" alt="' + esc(t('Próximamente')) + '" decoding="async"><span class="zoom-pista">' + esc(t('SE REVELA AL TERMINAR LA CUENTA ATRÁS')) + '</span></div>' +
            '<p class="nota-demo">' + esc(t('Las fotos y el precio de este producto se mostrarán cuando termine la cuenta atrás del drop.')) + '</p>';
        }
        return '<div class="galeria-principal"><img id="imagenPrincipal" src="' + esc(producto.fotos[seleccion.foto]) + '" alt="' + esc(producto.nombre) + ' · ' + esc(fotoEtiqueta(producto, seleccion.foto)) + '" decoding="async" role="button" tabindex="0" data-zoom="' + esc(producto.fotos[seleccion.foto]) + '" data-zoom-producto="' + esc(producto.id) + '" data-zoom-foto="' + seleccion.foto + '"><span class="zoom-pista">' + esc(fotoEtiqueta(producto, seleccion.foto)) + ' · ' + t('TOCAR PARA AMPLIAR') + '</span></div>' +
          '<div class="miniaturas">' + producto.fotos.map(function (foto, indice) {
            return '<button class="thumb' + (indice === seleccion.foto ? ' activo' : '') + '" type="button" data-galeria="' + indice + '" aria-label="' + esc(fotoEtiqueta(producto, indice)) + '"><img src="' + esc(foto) + '" alt=""><span class="mini-etiqueta">' + esc(fotoEtiqueta(producto, indice)) + '</span></button>';
          }).join('') + '</div>';
      })() + '</div>' +
      '<div class="detalle-info">' +
      '<p class="eyebrow">' + esc(producto.categoria) + (producto.dropId ? ' / DROP' : '') + '</p>' +
      '<h1>' + esc(producto.nombre) + '</h1>' +
      '<small>' + estrellas(producto.rating) + ' · ' + opiniones.length + ' opiniones</small>' +
      (function () { const bloqueado = productoBloqueado(producto); return '<div class="detalle-precio"><span class="precio">' + (bloqueado ? esc(t('PRÓXIMAMENTE')) : money(producto.precio)) + '</span>' + (!bloqueado && producto.precioAnterior ? '<span class="precio-ant">' + money(producto.precioAnterior) + '</span>' : '') + '</div>'; })() +
      '<p class="detalle-descripcion">' + esc(producto.descripcion) + '</p>' +
      (productoBloqueado(producto) ? '<p class="nota-demo">' + esc(t('Este producto estará disponible cuando termine la cuenta atrás del drop.')) + '</p>' : '') +
      (bloqueadoVip ? '<p class="nota-demo">Prenda exclusiva VIP. Activa tu acceso VIP desde la sección de perfil o solicítalo al equipo LaL.</p>' : '') +
      '<div class="opcion-titulo"><span>TALLA</span><button class="enlace" type="button" data-guia-tallas>GUÍA DE TALLAS</button></div>' +
      '<div class="selector-tallas">' + producto.tallas.map(function (talla) {
        const agotada = Number(producto.stock[talla] || 0) < 1;
        return '<button type="button" class="talla' + (seleccion.talla === talla ? ' activo' : '') + (agotada ? ' agotada' : '') + '" data-seleccion-talla="' + esc(talla) + '"' + (agotada ? ' disabled' : '') + '>' + esc(talla) + '</button>';
      }).join('') + '</div>' +
      '<div class="opcion-titulo"><span>COLOR · ' + esc(seleccion.color) + '</span></div>' +
      '<div class="selector-colores">' + producto.colores.map(function (color) {
        return '<button type="button" class="color-opcion' + (seleccion.color === color.nombre ? ' activo' : '') + '" data-seleccion-color="' + esc(color.nombre) + '" aria-label="' + esc(color.nombre) + '"><i style="background:' + esc(color.hex) + '"></i></button>';
      }).join('') + '</div>' +
      '<div class="opcion-titulo"><span>CANTIDAD</span><span>' + (Number(producto.stock[seleccion.talla] || 0) ? Number(producto.stock[seleccion.talla]) + ' disponibles' : 'Sin stock') + '</span></div>' +
      '<div class="selector-cantidad"><div class="cantidad-control"><button type="button" data-cantidad="-1" aria-label="Restar">−</button><span>' + seleccion.cantidad + '</span><button type="button" data-cantidad="1" aria-label="Sumar">+</button></div></div>' +
      '<div class="detalle-acciones">' +
      (function(){ const bloqueado = productoBloqueado(producto); return '<button class="boton principal" type="button" data-add-detail="' + esc(producto.id) + '"' + (sinStock || bloqueadoVip || bloqueado ? ' disabled' : '') + '>' + (bloqueado ? t('DISPONIBLE AL TERMINAR') : ('AÑADIR A CESTA · ' + money(producto.precio * seleccion.cantidad))) + '</button>'; })() +
      '<button class="boton secundario" type="button" data-fav="' + esc(producto.id) + '">' + (L.esFavorito(producto.id) ? t('QUITAR DE FAVORITOS') : t('GUARDAR EN FAVORITOS')) + '</button>' +
      '<button class="boton fantasma" type="button" data-qr-producto="' + esc(producto.id) + '">' + t('VER QR') + '</button>' +
      (sinStock ? '<form class="formulario-inline" data-restock-form="' + esc(producto.id) + '"><input type="email" name="email" placeholder="tu@email.com" required><button class="boton fantasma" type="submit">AVISARME</button></form>' : '') +
      '</div>' +
      '<div class="garantias"><span><b>ENVÍO</b> gratis desde 50 € · VIP siempre gratis</span><span><b>DEVOLUCIONES</b> en 14 días desde la entrega</span><span><b>PAGO</b> seguro con pasarela conectada</span></div>' +
      '<details class="acordeon"><summary>DESCRIPCIÓN Y CUIDADOS</summary><p>' + esc(producto.descripcion) + ' Limpieza en seco. No usar lejía. Guardar en lugar seco.</p></details>' +
      '<details class="acordeon"><summary>OPINIONES (' + opiniones.length + ')</summary><div class="resenas">' + (opiniones.length ? opiniones.map(function (opinion) {
        return '<div class="resena"><small>' + estrellas(opinion.estrellas) + ' · ' + esc(opinion.usuario) + ' · ' + fecha(opinion.fecha) + '</small>' + esc(opinion.texto) + '</div>';
      }).join('') : '<p class="detalle-descripcion">Sé el primero en opinar.</p>') + '</div>' +
      '<form class="formulario" data-review-form="' + esc(producto.id) + '" style="margin-top:12px"><label>Valoración<select name="estrellas"><option value="5">5 ★</option><option value="4">4 ★</option><option value="3">3 ★</option><option value="2">2 ★</option><option value="1">1 ★</option></select></label><label>Tu opinión<textarea name="texto" required placeholder="Cuéntanos qué te ha parecido"></textarea></label><button class="boton fantasma" type="submit">PUBLICAR OPINIÓN</button></form></details>' +
      '</div></div>' +
      (relacionados.length ? '<section class="seccion" style="padding-inline:16px"><div class="cabecera-seccion"><h2>TAMBIÉN TE PUEDE GUSTAR</h2></div><div class="rejilla-productos">' + relacionados.map(productCard).join('') + '</div></section>' : '');
  }

  function cuentaRegresiva(fechaTexto) {
    const restante = Math.max(0, new Date(fechaTexto).getTime() - Date.now());
    const dias = Math.floor(restante / 86400000);
    const horas = Math.floor(restante / 3600000) % 24;
    const minutos = Math.floor(restante / 60000) % 60;
    const segundos = Math.floor(restante / 1000) % 60;
    return [
      { clave: 'dias', valor: dias, etiqueta: 'DÍAS' },
      { clave: 'horas', valor: horas, etiqueta: 'HORAS' },
      { clave: 'min', valor: minutos, etiqueta: 'MIN' },
      { clave: 'seg', valor: segundos, etiqueta: 'SEG' }
    ];
  }

  function dropCard(drop) {
    const productos = L.productos().filter(function (p) { return p.dropId === drop.id; });
    const imagen = productos.length && productos[0].fotos[0] ? productos[0].fotos[0] : 'imagenes/hero.svg';
    const usuario = L.usuarioActual();
    const vipAbierto = drop.vipEarly && usuario && usuario.vip;
    const bloqueado = new Date(drop.fecha).getTime() > Date.now();
    return '<article class="drop-card' + (vipAbierto ? ' activo' : '') + '">' +
      '<div class="drop-visual"><img src="' + esc(imagen) + '" alt="' + esc(drop.nombre) + '" loading="lazy">' +
      '<div class="drop-overlay-top"><span class="drop-live"><i></i>' + (bloqueado ? 'CUENTA ATRÁS EN VIVO' : 'DROP DISPONIBLE') + '</span><span class="drop-fecha">' + fecha(drop.fecha) + '</span></div>' +
      '<div class="cuenta cuenta-moderna" data-cuenta="' + esc(drop.id) + '">' + cuentaRegresiva(drop.fecha).map(function (parte) {
        return '<div class="cuenta-item" data-unidad="' + parte.clave + '"><b>' + String(parte.valor).padStart(2, '0') + '</b><span>' + parte.etiqueta + '</span><i class="cuenta-pulso" aria-hidden="true"></i></div>';
      }).join('<span class="cuenta-sep" aria-hidden="true">:</span>') + '</div></div>' +
      '<div class="drop-cuerpo">' +
      '<span class="drop-estado">' + (vipAbierto ? 'ACCESO VIP ABIERTO' : (drop.vipEarly ? 'VIP 48 H ANTES' : 'DROP PÚBLICO')) + '</span>' +
      '<h3>' + esc(drop.nombre) + '</h3><p>' + esc(drop.descripcion) + '</p>' +
      '<div class="drop-productos">' + productos.slice(0, 5).map(function (p) { const b = productoBloqueado(p); return '<img src="' + esc(b ? 'imagenes/hero.svg' : p.fotos[0]) + '" alt="' + esc(b ? t('Próximamente') : p.nombre) + '" loading="lazy">'; }).join('') + '</div>' +
      '<p class="eyebrow">' + productos.length + ' PIEZAS · EDICIÓN LIMITADA</p>' +
      '<button class="boton principal" type="button" data-drop-shop="' + esc(drop.id) + '" data-drop-gate="' + esc(drop.id) + '"' + (bloqueado ? ' disabled aria-disabled="true"' : '') + '>' + (bloqueado ? 'DISPONIBLE AL TERMINAR' : 'VER COLECCIÓN') + '</button>' +
      '</div></article>';
  }

  function renderDrops() {
    const destino = document.getElementById('dropList');
    if (destino) destino.innerHTML = L.drops().map(dropCard).join('');
    actualizarCuentas();
  }

  function renderFavorites() {
    const favoritos = L.favoritos().map(L.producto).filter(Boolean);
    const grid = document.getElementById('favoritesGrid');
    const vacio = document.getElementById('favoritesVacio');
    if (grid) grid.innerHTML = favoritos.map(productCard).join('');
    if (vacio) vacio.hidden = favoritos.length > 0;
  }

  function renderCart() {
    const destino = document.getElementById('cartContent');
    if (!destino) return;
    const totales = L.cartTotals();
    if (!totales.lineas.length) {
      destino.innerHTML = '<div class="cart-vacio"><h3>Tu cesta está vacía</h3><p>Las piezas que elijas aparecerán aquí.</p><button class="boton principal" type="button" data-nav="tienda">EXPLORAR TIENDA</button></div>';
      return;
    }
    destino.innerHTML = totales.lineas.map(function (linea) {
      return '<div class="linea-carrito">' +
        '<img src="' + esc(linea.producto.fotos[0]) + '" alt="' + esc(linea.producto.nombre) + '">' +
        '<div><h4>' + esc(linea.producto.nombre) + '</h4><p>' + esc(linea.talla) + ' / ' + esc(linea.color) + '</p><span class="precio">' + money(linea.producto.precio * linea.cantidad) + '</span>' +
        '<div class="linea-acciones"><div class="mini-cantidad"><button type="button" data-cart-qty="' + esc(linea.id) + '" data-delta="-1">−</button><span>' + linea.cantidad + '</span><button type="button" data-cart-qty="' + esc(linea.id) + '" data-delta="1">+</button></div><button class="quitar" type="button" data-cart-remove="' + esc(linea.id) + '">QUITAR</button></div>' +
        '</div></div>';
    }).join('') +
      '<form class="promo-fila" data-promo-form><input name="codigo" placeholder="Código promocional" value="' + esc(L.db().promoAplicada || '') + '" required><button type="submit">APLICAR</button></form>' +
      (totales.promo ? '<p class="eyebrow">PROMO ' + esc(totales.promo.codigo) + ' APLICADA <button class="enlace" type="button" data-quitar-promo>QUITAR</button></p>' : '') +
      '<form class="promo-fila" data-gift-form><input name="codigo" placeholder="Tarjeta regalo" value="' + esc(L.db().giftAplicada || '') + '" required><button type="submit">USAR</button></form>' +
      (totales.giftCard ? '<p class="eyebrow">REGALO ' + esc(totales.giftCard.codigo) + ' APLICADO <button class="enlace" type="button" data-quitar-gift>QUITAR</button></p>' : '') +
      '<label class="coins-usar"><span>USAR LAL COINS (hasta 20%)</span><input type="checkbox" data-use-coins' + (L.db().usarCoins ? ' checked' : '') + '></label>' +
      '<p class="eyebrow" style="margin:0 0 8px">Saldo: ' + Number((L.usuarioActual() && L.usuarioActual().coins) || 0) + ' coins · Máx. en esta cesta: ' + Number(totales.maxCoins || 0) + '</p>' +
      '<div class="cart-fijo"><div class="totales">' +
      '<div><span>Subtotal</span><span>' + money(totales.subtotal) + '</span></div>' +
      (totales.descuento ? '<div><span>Promoción</span><span>−' + money(totales.descuento) + '</span></div>' : '') +
      (totales.gift ? '<div><span>Tarjeta regalo</span><span>−' + money(totales.gift) + '</span></div>' : '') +
      (totales.coins ? '<div><span>LAL Coins</span><span>−' + money(totales.coins) + '</span></div>' : '') +
      '<div><span>Envío</span><span>' + (totales.envio ? money(totales.envio) : 'GRATIS') + '</span></div>' +
      '<div class="total"><span>TOTAL</span><span>' + money(totales.total) + '</span></div>' +
      '</div><button class="boton principal" type="button" data-checkout>FINALIZAR COMPRA</button><p class="eyebrow" style="margin:8px 0 0;text-align:center">GANARÁS ' + totales.coinsGanados + ' LAL COINS AL COMPLETAR LA COMPRA</p></div>';
  }

  function actualizarCuentas() {
    document.querySelectorAll('[data-cuenta]').forEach(function (nodo) {
      const drop = L.drops().find(function (d) { return d.id === nodo.dataset.cuenta; });
      if (!drop) return;
      const partes = cuentaRegresiva(drop.fecha);
      const valores = nodo.querySelectorAll('.cuenta-item b, .cuenta-bloque b');
      valores.forEach(function (b, indice) {
        if (!partes[indice]) return;
        const siguiente = String(partes[indice].valor).padStart(2, '0');
        if (b.textContent !== siguiente) {
          b.textContent = siguiente;
          const caja = b.closest('.cuenta-item, .cuenta-bloque');
          if (caja) {
            caja.classList.remove('tick');
            void caja.offsetWidth;
            caja.classList.add('tick');
          }
        }
      });
      const terminado = new Date(drop.fecha).getTime() <= Date.now();
      document.querySelectorAll('[data-drop-gate="' + drop.id + '"]').forEach(function (boton) {
        boton.disabled = !terminado;
        boton.setAttribute('aria-disabled', terminado ? 'false' : 'true');
        boton.textContent = terminado ? t('VER COLECCIÓN') : t('DISPONIBLE AL TERMINAR');
      });
      const live = nodo.closest('.drop-visual');
      if (live) {
        const badge = live.querySelector('.drop-live');
        if (badge) badge.innerHTML = '<i></i>' + (terminado ? 'DROP DISPONIBLE' : 'CUENTA ATRÁS EN VIVO');
      }
    });
  }

  function abrirDrawer(tipo) {
    cerrarDrawers();
    const drawer = document.getElementById(tipo === 'menu' ? 'menuDrawer' : 'cartDrawer');
    const overlay = document.getElementById(tipo === 'menu' ? 'menuOverlay' : 'cartOverlay');
    if (drawer) drawer.hidden = false;
    if (overlay) overlay.hidden = false;
    document.body.style.overflow = 'hidden';
    if (tipo === 'menu') {
      const boton = document.getElementById('menuBtn');
      if (boton) boton.setAttribute('aria-expanded', 'true');
    }
  }

  function cerrarDrawers() {
    ['menuDrawer', 'cartDrawer'].forEach(function (id) { const n = document.getElementById(id); if (n) n.hidden = true; });
    ['menuOverlay', 'cartOverlay'].forEach(function (id) { const n = document.getElementById(id); if (n) n.hidden = true; });
    const boton = document.getElementById('menuBtn');
    if (boton) boton.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  function alternarBuscador(forzar) {
    const barra = document.getElementById('searchBar');
    const boton = document.getElementById('searchBtn');
    if (!barra) return;
    const abrir = typeof forzar === 'boolean' ? forzar : barra.hidden;
    barra.hidden = !abrir;
    if (boton) boton.setAttribute('aria-expanded', String(abrir));
    if (abrir) {
      const campo = document.getElementById('buscarInput');
      if (campo) campo.focus();
    }
  }

  function abrirModal(contenido) {
    const raiz = document.getElementById('modalRoot');
    if (!raiz) return;
    raiz.hidden = false;
    raiz.innerHTML = '<div class="modal" data-modal><div class="modal-contenido"><button class="cerrar" type="button" data-modal-close aria-label="Cerrar">×</button>' + contenido + '</div></div>';
    aplicarIdioma();
  }

  function cerrarModal() {
    const raiz = document.getElementById('modalRoot');
    if (!raiz) return;
    raiz.hidden = true;
    raiz.innerHTML = '';
  }

  function toast(texto) {
    const raiz = document.getElementById('toastRoot');
    if (!raiz) return;
    const nodo = document.createElement('div');
    nodo.className = 'toast';
    nodo.textContent = texto;
    raiz.appendChild(nodo);
    window.setTimeout(function () { nodo.remove(); }, 3600);
  }

  function renderPanel(panel) {
    if (panel === 'inicio') renderHome();
    else if (panel === 'tienda') renderStore();
    else if (panel === 'producto') renderProduct();
    else if (panel === 'drops') renderDrops();
    else if (panel === 'favoritos') renderFavorites();
    else if (window.LALPAGES) {
      if (panel === 'perfil') window.LALPAGES.renderProfile();
      else if (panel === 'pedido') window.LALPAGES.renderOrder();
      else if (panel === 'admin') window.LALPAGES.renderAdmin();
      else if (panel === 'staff') window.LALPAGES.renderStaff();
      else if (panel === 'legal') window.LALPAGES.renderLegal();
    }
    renderTop();
    aplicarIdioma();
    if (window.LALI18N && window.LALI18N.seo) window.LALI18N.seo(estado.panel, L.producto(estado.productoId));
  }

  function navegar(panel, opciones) {
    const vista = document.querySelector('[data-panel="' + panel + '"]');
    if (!vista) return;
    opciones = opciones || {};
    document.querySelectorAll('.vista').forEach(function (seccion) {
      const activa = seccion.dataset.panel === panel;
      seccion.hidden = !activa;
      if (activa) {
        seccion.classList.remove('vista-entrando');
        void seccion.offsetWidth;
        seccion.classList.add('vista-entrando');
      }
    });
    estado.panel = panel;
    if (opciones.categoria) {
      estado.filtros.categoria = opciones.categoria;
      estado.filtros.dropId = 'TODO';
    }
    if (opciones.dropId) estado.filtros.dropId = opciones.dropId;
    if (opciones.filtroHome) {
      estado.filtros.categoria = 'TODO';
      estado.filtros.dropId = 'TODO';
      estado.filtros.vip = opciones.filtroHome === 'vip';
      estado.filtros.stock = opciones.filtroHome === 'last';
      estado.filtros.orden = opciones.filtroHome === 'bestsellers' ? 'vendidos' : 'nuevos';
    }
    if (opciones.producto) {
      estado.productoId = opciones.producto;
      estado.seleccion = { talla: '', color: '', cantidad: 1, foto: 0 };
    }
    if (opciones.perfilTab) estado.perfilTab = opciones.perfilTab;
    if (opciones.adminTab) estado.adminTab = opciones.adminTab;
    estado.pagina = 1;
    cerrarModal();
    cerrarDrawers();
    alternarBuscador(false);
    renderPanel(panel);
    if (window.LALMotion && window.LALMotion.observar) window.LALMotion.observar(document.getElementById('view-' + panel) || document);
    if (opciones.scroll) {
      window.requestAnimationFrame(function () {
        const destino = document.getElementById(opciones.scroll);
        if (destino && typeof destino.scrollIntoView === 'function') destino.scrollIntoView({ behavior: 'smooth', block: 'start' });
        else window.scrollTo({ top: 0, behavior: 'auto' });
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    if (window.location.hash !== '#' + panel) window.history.replaceState(null, '', '#' + panel);
  }

  function renderAll() {
    renderTop();
    renderHome();
    renderStore();
    renderProduct();
    renderDrops();
    renderFavorites();
    renderCart();
    if (window.LALPAGES) {
      window.LALPAGES.renderProfile();
      window.LALPAGES.renderOrder();
      window.LALPAGES.renderAdmin();
      if (window.LALPAGES.renderStaff) window.LALPAGES.renderStaff();
      window.LALPAGES.renderLegal();
    }
    aplicarIdioma();
    if (window.LALI18N && window.LALI18N.seo) window.LALI18N.seo(estado.panel, L.producto(estado.productoId));
    if (window.LALMotion && window.LALMotion.observar) window.LALMotion.observar(document);
  }

  ui.estado = estado;
  ui.esc = esc;
  ui.t = t;
  ui.idioma = idioma;
  ui.money = money;
  ui.fecha = fecha;
  ui.normalizar = normalizar;
  ui.estrellas = estrellas;
  ui.corazon = coraz;
  ui.productCard = productCard;
  ui.renderTop = renderTop;
  ui.renderHome = renderHome;
  ui.renderStore = renderStore;
  ui.renderProduct = renderProduct;
  ui.renderDrops = renderDrops;
  ui.renderFavorites = renderFavorites;
  ui.renderCart = renderCart;
  ui.renderPanel = renderPanel;
  ui.renderAll = renderAll;
  ui.filtrarProductos = filtrarProductos;
  ui.actualizarCuentas = actualizarCuentas;
  ui.abrirDrawer = abrirDrawer;
  ui.cerrarDrawers = cerrarDrawers;
  ui.alternarBuscador = alternarBuscador;
  ui.abrirModal = abrirModal;
  ui.cerrarModal = cerrarModal;
  ui.fotoEtiqueta = fotoEtiqueta;
  ui.toast = toast;
  ui.navegar = navegar;
})();
