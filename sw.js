const CACHE = 'lal-cache-v89';
const ARCHIVOS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './robots.txt',
  './css/estilos.css?v=88',
  './js/lal-intl.js?v=88',
  './js/lal-qr.js?v=88',
  './js/lal-firebase.js?v=88',
  './js/lal-data.js?v=88',
  './js/lal-ui.js?v=88',
  './js/lal-pages.js?v=88',
  './js/app.js?v=88',
  './imagenes/logo.png',
  './imagenes/portada-lal.svg',
  './imagenes/favicon.png',
  './imagenes/icono-192.png',
  './imagenes/icono-512.png',
  './imagenes/apple-touch-icon.png',
  './adjuntos/188718.png',
  './adjuntos/188720.png',
  './adjuntos/188722.png',
  './adjuntos/188725.png',
  './adjuntos/188727.png',
  './adjuntos/188729.png',
  './adjuntos/188740.png',
  './adjuntos/188742.png',
  './adjuntos/188744.png',
  './adjuntos/188750.png',
  './adjuntos/188752.png',
  './adjuntos/188754.png',
  './adjuntos/188756.png',
  './adjuntos/188783.png'
];

self.addEventListener('install', function (evento) {
  evento.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return Promise.all(ARCHIVOS.map(function (archivo) {
        return cache.add(archivo).catch(function () { return null; });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (evento) {
  evento.waitUntil(
    caches.keys().then(function (claves) {
      return Promise.all(claves.filter(function (clave) { return clave !== CACHE; }).map(function (clave) {
        return caches.delete(clave);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (evento) {
  const solicitud = evento.request;
  if (solicitud.method !== 'GET') return;
  const url = new URL(solicitud.url);
  if (url.origin !== self.location.origin) return;

  if (solicitud.mode === 'navigate') {
    evento.respondWith(
      fetch(solicitud).then(function (respuesta) {
        if (respuesta.ok) {
          const copia = respuesta.clone();
          caches.open(CACHE).then(function (cache) { cache.put('./index.html', copia); });
        }
        return respuesta;
      }).catch(function () {
        return caches.match('./index.html').then(function (guardada) {
          return guardada || new Response('Sin conexión', { status: 503, statusText: 'Offline' });
        });
      })
    );
    return;
  }

  evento.respondWith(
    fetch(solicitud).then(function (respuesta) {
      if (respuesta.ok && url.protocol.indexOf('http') === 0) {
        const copia = respuesta.clone();
        caches.open(CACHE).then(function (cache) { cache.put(solicitud, copia); });
      }
      return respuesta;
    }).catch(function () {
      return caches.match(solicitud).then(function (guardada) {
        return guardada || new Response('Sin conexión', { status: 503, statusText: 'Offline' });
      });
    })
  );
});
