(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var obs = null;
  var parallaxItems = [];
  var ticking = false;

  function preparar(root) {
    var ctx = root || document;
    var selectores = [
      '.cabecera-seccion',
      '.cabecera-seccion > *',
      '.chips-categorias',
      '.banner-vip',
      '.banner-vip > *',
      '.newsletter',
      '.newsletter > *',
      '.look-card',
      '.drop-card',
      '.tarjeta-producto',
      '.portada-drop',
      '.portada-destacados .portada-mini',
      '.portada-sellos span',
      '.portada-acciones .boton',
      '.detalle-galeria',
      '.detalle-info > *',
      '.panel',
      '.stat',
      '.orden-card',
      '.perfil-tabs',
      '.admin-tabs',
      '.filtros > *',
      '.cabecera-vista > *',
      '.legal-contenido > *',
      '.pie-marca',
      '.pie > p',
      '.pie-enlaces',
      '.pie-legal',
      '.pie-contacto',
      '.pie-grid > *',
      '.pie-bottom',
      '.manifiesto-contenido > *',
      '.manifiesto-media',
      '.editorial-cabecera > *',
      '.comunidad-card',
      '.plugin-hero',
      '.plugin-bloque',
      '#productGrid > *',
      '#dropList > *',
      '#favoritesGrid > *',
      '#homeLooks > *',
      '#homeDrops > *',
      '#homeNew > *',
      '#homeBest > *',
      '#homeLast > *'
    ];
    selectores.forEach(function (sel) {
      ctx.querySelectorAll(sel).forEach(function (el) {
        if (el.classList.contains('revela') || el.classList.contains('sin-revela') || el.closest('.topbar') || el.closest('.bottom-nav') || el.closest('.drawer')) return;
        el.classList.add('revela');
      });
    });

    ctx.querySelectorAll('.rejilla-productos, .rejilla-drops, .rejilla-looks, .portada-destacados, .chips-categorias, .stat-grid, .admin-productos-grid, .portada-sellos, .portada-acciones').forEach(function (contenedor) {
      var hijos = Array.prototype.slice.call(contenedor.children);
      hijos.forEach(function (hijo, i) {
        if (!hijo.style.getPropertyValue('--d')) hijo.style.setProperty('--d', Math.min(i, 12) * 70 + 'ms');
      });
    });

    ctx.querySelectorAll('.tarjeta-producto').forEach(function (el) { el.classList.add('revela-subir'); });
    ctx.querySelectorAll('.look-card').forEach(function (el, i) { el.classList.add(i % 2 ? 'revela-der' : 'revela-izq'); });
    ctx.querySelectorAll('.drop-card').forEach(function (el) { el.classList.add('revela-zoom'); });
    ctx.querySelectorAll('.banner-vip').forEach(function (el) { el.classList.add('revela-zoom'); });
    ctx.querySelectorAll('.newsletter').forEach(function (el) { el.classList.add('revela-subir'); });
    ctx.querySelectorAll('.stat').forEach(function (el) { el.classList.add('revela-subir'); });
    ctx.querySelectorAll('.detalle-galeria').forEach(function (el) { el.classList.add('revela-izq'); });
    ctx.querySelectorAll('.detalle-info > *').forEach(function (el, i) { if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', Math.min(i, 8) * 60 + 'ms'); });
    ctx.querySelectorAll('.cabecera-vista > *').forEach(function (el, i) { if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', i * 90 + 'ms'); el.classList.add('revela-subir'); });

    if (reduce) {
      ctx.querySelectorAll('.revela').forEach(function (el) { el.classList.add('visible'); });
      return;
    }

    if (!obs) {
      obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    }
    ctx.querySelectorAll('.revela:not(.visible)').forEach(function (el) { obs.observe(el); });
  }

  function marcarHero() {
    var portada = document.querySelector('.portada');
    if (!portada) return;
    portada.classList.add('hero-lista');
  }

  function recogerParallax() {
    parallaxItems = [];
    if (reduce) return;
    document.querySelectorAll('[data-parallax]').forEach(function (el) {
      var velocidad = parseFloat(el.getAttribute('data-parallax')) || 0.2;
      parallaxItems.push({ el: el, velocidad: velocidad, padre: el.parentElement });
    });
  }

  function aplicarParallax() {
    ticking = false;
    if (reduce) return;
    var y = window.scrollY || window.pageYOffset || 0;
    var vh = window.innerHeight || 800;
    parallaxItems.forEach(function (item) {
      var rect = (item.padre || item.el).getBoundingClientRect();
      var offset = (rect.top + rect.height / 2 - vh / 2) * item.velocidad;
      item.el.style.transform = 'translate3d(0,' + offset.toFixed(2) + 'px,0) scale(1.08)';
    });
    var hero = document.querySelector('.portada-visuales');
    if (hero) {
      var lim = Math.min(y, vh);
      hero.style.setProperty('--hero-y', (lim * 0.22).toFixed(1) + 'px');
      hero.style.setProperty('--hero-op', String(Math.max(0.35, 1 - lim / (vh * 1.2))));
      var contenido = document.querySelector('.portada-contenido');
      if (contenido) contenido.style.transform = 'translate3d(0,' + (lim * -0.08).toFixed(1) + 'px,0)';
    }
  }

  function pedirParallax() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(aplicarParallax);
  }

  function iniciar() {
    if (reduce) { document.documentElement.classList.add('reducir-movimiento'); return; }
    document.documentElement.classList.add('motion-on');
    marcarHero();
    preparar(document);
    recogerParallax();
    aplicarParallax();
    window.addEventListener('scroll', pedirParallax, { passive: true });
    window.addEventListener('resize', function () { recogerParallax(); pedirParallax(); }, { passive: true });
  }

  function observar(root) {
    preparar(root || document);
    recogerParallax();
    pedirParallax();
  }

  window.LALMotion = { init: iniciar, observar: observar, reduce: reduce };
})();
