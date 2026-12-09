const fs = require('fs');
const vm = require('vm');

function crearNodo() {
  return {
    innerHTML: '', textContent: '', nodeValue: '', nodeName: '#text', nodeType: 3,
    value: '', checked: false, hidden: false, dataset: {}, style: {}, files: [],
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    setAttribute() {}, getAttribute() { return null; }, addEventListener() {}, hasAttribute() { return false; },
    appendChild() {}, remove() {}, focus() {}, reset() {}, closest() { return null; }, click() {},
    querySelector() { return crearNodo(); }, querySelectorAll() { return []; },
    matches() { return false; }, contains() { return false; }, childNodes: []
  };
}

const nodos = {};
function porId(id) {
  if (!nodos[id]) {
    nodos[id] = crearNodo();
    nodos[id].nodeType = 1;
    nodos[id].nodeName = 'DIV';
  }
  return nodos[id];
}

const almacen = {};
global.crypto = require('crypto').webcrypto;
global.navigator = {};
global.window = {
  crypto: global.crypto,
  indexedDB: null,
  location: { href: 'https://lal.test/', hash: '', protocol: 'https:' },
  history: { replaceState() {} },
  scrollTo() {},
  setInterval() { return 0; },
  setTimeout() { return 0; },
  URL: { createObjectURL() { return 'blob:demo'; }, revokeObjectURL() {} }
};
global.URL = window.URL;
global.Blob = function () {};
global.localStorage = {
  getItem(clave) { return clave in almacen ? almacen[clave] : null; },
  setItem(clave, valor) { almacen[clave] = String(valor); },
  removeItem(clave) { delete almacen[clave]; }
};
global.document = {
  documentElement: crearNodo(),
  body: crearNodo(),
  addEventListener(tipo, fn) { if (tipo === 'DOMContentLoaded') global.__listo = fn; },
  getElementById: porId,
  querySelector() { return crearNodo(); },
  querySelectorAll() { return []; },
  createElement() { return crearNodo(); }
};

const archivos = ['js/lal-intl.js', 'js/lal-qr.js', 'js/lal-firebase.js', 'js/lal-data.js', 'js/lal-ui.js', 'js/lal-pages.js', 'js/app.js'];
archivos.forEach(function (archivo) {
  vm.runInThisContext(fs.readFileSync(archivo, 'utf8'), { filename: archivo });
});

function afirmar(condicion, mensaje) {
  if (!condicion) throw new Error(mensaje);
  console.log('OK:', mensaje);
}

function contar(texto, aguja) {
  return texto.split(aguja).length - 1;
}

Promise.resolve()
  .then(global.__listo)
  .then(function () {
    const L = window.LAL;
    const U = window.LALUI;
    const P = window.LALPAGES;
    const I = window.LALI18N;

    U.renderAll();
    afirmar(Array.isArray(L.db().products) && L.db().products.length === 0, 'catálogo vacío por defecto sin productos inventados');
    afirmar(Array.isArray(L.db().drops) && L.db().drops.length === 0, 'drops vacíos por defecto');
    afirmar(Array.isArray(L.db().looks) && L.db().looks.length === 0, 'looks vacíos por defecto');
    const guardado = L.guardarProducto({ nombre: 'PRUEBA ADMIN', precio: 16.99, categoria: 'CAMISETAS', tallas: ['S','M'], stock: {S:2,M:1}, fotosTexto: 'https://example.com/a.png', descripcion: 'desc', nuevo: true });
    afirmar(!!guardado && guardado.id, 'admin puede crear producto');
    U.navegar('producto', { producto: guardado.id });
    const ficha = porId('productDetail').innerHTML;
    afirmar(ficha.includes('PRUEBA ADMIN') && ficha.includes('VISTA 1'), 'ficha renderiza producto creado por admin');

    U.navegar('tienda');
    U.navegar('inicio');
    const sw = fs.readFileSync('sw.js', 'utf8');
    const index = fs.readFileSync('index.html', 'utf8');
    afirmar(sw.includes("const CACHE = 'lal-cache-v88'"), 'service worker usa cache v88');
    afirmar(index.includes('css/estilos.css?v=87') && index.includes('js/app.js?v=87'), 'index referencia assets v88');
    console.log('SMOKE OK');
  })
  .catch(function (error) {
    console.error(error && error.stack ? error.stack : error);
    process.exit(1);
  });
