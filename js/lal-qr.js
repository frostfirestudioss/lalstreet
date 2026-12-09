(function () {
  'use strict';

  const ECC = [
    [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
    [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
    [-1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
    [-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30]
  ];
  const BLOQUES = [
    [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
    [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
    [-1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
    [-1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81]
  ];
  const NIVEL = 1;
  const api = window.LALQR = {};

  function rawModules(version) {
    let total = (16 * version + 128) * version + 64;
    if (version >= 2) {
      const alineaciones = Math.floor(version / 7) + 2;
      total -= (25 * alineaciones - 10) * alineaciones - 55;
      if (version >= 7) total -= 36;
    }
    return total;
  }

  function datosPorBloque(version) {
    return Math.floor(rawModules(version) / 8) - ECC[NIVEL][version] * BLOQUES[NIVEL][version];
  }

  function multiplicar(x, y) {
    let z = 0;
    for (let i = 7; i >= 0; i -= 1) {
      z = (z << 1) ^ ((z >>> 7) * 0x11D);
      z ^= ((y >>> i) & 1) * x;
    }
    return z & 0xFF;
  }

  function divisorRs(grado) {
    const resultado = new Uint8Array(grado - 1);
    resultado[grado - 1] = 1;
    let raiz = 1;
    for (let i = 0; i < grado; i += 1) {
      for (let j = 0; j < resultado.length; j += 1) {
        resultado[j] = multiplicar(resultado[j], raiz);
        if (j + 1 < resultado.length) resultado[j] ^= resultado[j + 1];
      }
      raiz = multiplicar(raiz, 0x02);
    }
    return resultado;
  }

  function restoRs(datos, divisor) {
    const resultado = new Uint8Array(divisor.length);
    datos.forEach(function (byte) {
      const factor = byte ^ resultado[0];
      resultado.copyWithin(0, 1);
      resultado[resultado.length - 1] = 0;
      divisor.forEach(function (valor, indice) { resultado[indice] ^= multiplicar(valor, factor); });
    });
    return resultado;
  }

  function codewords(texto) {
    const bytes = new TextEncoder().encode(String(texto || ''));
    let version = 0;
    for (let intento = 1; intento <= 40; intento += 1) {
      const bits = intento < 10 ? 8 : 16;
      if (4 + bits + bytes.length * 8 <= datosPorBloque(intento) * 8) {
        version = intento;
        break;
      }
    }
    if (!version) throw new Error('El contenido es demasiado largo para un QR.');
    const total = Math.floor(rawModules(version) / 8);
    const ecc = ECC[NIVEL][version];
    const bloques = BLOQUES[NIVEL][version];
    const capacidad = datosPorBloque(version);
    const datos = new Uint8Array(capacidad);
    let cursor = 0;
    function anadir(valor, longitud) {
      for (let i = longitud - 1; i >= 0; i -= 1) {
        if (cursor >= datos.length * 8) return;
        if ((valor >>> i) & 1) datos[cursor >>> 3] |= 0x80 >>> (cursor & 7);
        cursor += 1;
      }
    }
    anadir(4, 4);
    anadir(bytes.length, version < 10 ? 8 : 16);
    bytes.forEach(function (byte) { anadir(byte, 8); });
    anadir(0, Math.min(4, datos.length * 8 - cursor));
    while (cursor % 8) anadir(0, 1);
    let relleno = 0xEC;
    while (cursor < datos.length * 8) {
      anadir(relleno, 8);
      relleno = relleno === 0xEC ? 0x11 : 0xEC;
    }
    const divisor = divisorRs(ecc);
    const cortos = bloques - (capacidad % bloques);
    const longitudCorta = Math.floor(capacidad / bloques);
    const longitudLarga = longitudCorta + 1;
    const bloquesDatos = [];
    const bloquesEcc = [];
    let posicion = 0;
    for (let bloque = 0; bloque < bloques; bloque += 1) {
      const longitud = bloque < cortos ? longitudCorta : longitudLarga;
      const parte = datos.slice(posicion, posicion + longitud);
      posicion += longitud;
      bloquesDatos.push(parte);
      bloquesEcc.push(restoRs(parte, divisor));
    }
    const salida = new Uint8Array(total);
    let indice = 0;
    for (let i = 0; i < longitudLarga; i += 1) {
      for (let bloque = 0; bloque < bloques; bloque += 1) {
        if (i !== longitudCorta || bloque >= cortos) {
          salida[indice] = bloquesDatos[bloque][i];
          indice += 1;
        }
      }
    }
    for (let i = 0; i < ecc; i += 1) {
      for (let bloque = 0; bloque < bloques; bloque += 1) {
        salida[indice] = bloquesEcc[bloque][i];
        indice += 1;
      }
    }
    return { version: version, bytes: salida };
  }

  function posicionesAlineacion(version, tamano) {
    if (version === 1) return [];
    const cantidad = Math.floor(version / 7) + 2;
    const paso = version === 32 ? 26 : Math.ceil((version * 4 + 4) / (cantidad * 2 - 2)) * 2;
    const posiciones = [6];
    for (let pos = tamano - 7; posiciones.length < cantidad; pos -= paso) posiciones.splice(1, 0, pos);
    return posiciones;
  }

  function generar(texto) {
    const info = codewords(texto);
    const version = info.version;
    const tamano = version * 4 + 17;
    const matriz = Array.from({ length: tamano }, function () { return new Uint8Array(tamano); });
    const funcion = Array.from({ length: tamano }, function () { return new Uint8Array(tamano); });

    function fijar(x, y, oscuro) {
      if (x < 0 || y < 0 || x >= tamano || y >= tamano) return;
      matriz[y][x] = oscuro ? 1 : 0;
      funcion[y][x] = 1;
    }

    function finder(cx, cy) {
      for (let dy = -4; dy <= 4; dy += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          const distancia = Math.max(Math.abs(dx), Math.abs(dy));
          fijar(cx + dx, cy + dy, distancia !== 2 && distancia !== 4);
        }
      }
    }

    function alineacion(cx, cy) {
      for (let dy = -2; dy <= 2; dy += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          fijar(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
        }
      }
    }

    function formato(mascara) {
      const datos = (0 << 3) | mascara;
      let resto = datos;
      for (let i = 0; i < 10; i += 1) resto = (resto << 1) ^ ((resto >>> 9) * 0x537);
      const bits = ((datos << 10) | resto) ^ 0x5412;
      function bit(i) { return ((bits >>> i) & 1) !== 0; }
      for (let i = 0; i <= 5; i += 1) fijar(8, i, bit(i));
      fijar(8, 7, bit(6));
      fijar(8, 8, bit(7));
      fijar(7, 8, bit(8));
      for (let i = 9; i < 15; i += 1) fijar(14 - i, 8, bit(i));
      for (let i = 0; i < 8; i += 1) fijar(tamano - 1 - i, 8, bit(i));
      for (let i = 8; i < 15; i += 1) fijar(8, tamano - 15 + i, bit(i));
      fijar(8, tamano - 8, true);
    }

    function dibujarVersion() {
      if (version < 7) return;
      let resto = version;
      for (let i = 0; i < 12; i += 1) resto = (resto << 1) ^ ((resto >>> 11) * 0x1F25);
      const bits = (version << 12) | resto;
      for (let i = 0; i < 18; i += 1) {
        const a = tamano - 11 + (i % 3);
        const b = Math.floor(i / 3);
        fijar(a, b, ((bits >>> i) & 1) !== 0);
        fijar(b, a, ((bits >>> i) & 1) !== 0);
      }
    }

    for (let i = 0; i < tamano; i += 1) {
      fijar(6, i, i % 2 === 0);
      fijar(i, 6, i % 2 === 0);
    }
    finder(3, 3);
    finder(tamano - 4, 3);
    finder(3, tamano - 4);
    const posiciones = posicionesAlineacion(version, tamano);
    for (let i = 0; i < posiciones.length; i += 1) {
      for (let j = 0; j < posiciones.length; j += 1) {
        const esquina = (i === 0 && j === 0) || (i === 0 && j === posiciones.length - 1) || (i === posiciones.length - 1 && j === 0);
        if (!esquina) alineacion(posiciones[i], posiciones[j]);
      }
    }
    formato(0);
    dibujarVersion();

    let cursor = 0;
    for (let derecha = tamano - 1; derecha >= 1; derecha -= 2) {
      if (derecha === 6) derecha = 5;
      for (let vert = 0; vert < tamano; vert += 1) {
        for (let j = 0; j < 2; j += 1) {
          const x = derecha - j;
          const arriba = ((derecha + 1) & 2) === 0;
          const y = arriba ? tamano - 1 - vert : vert;
          if (!funcion[y][x] && cursor < info.bytes.length * 8) {
            matriz[y][x] = (info.bytes[cursor >>> 3] >>> (7 - (cursor & 7))) & 1;
            cursor += 1;
          }
        }
      }
    }
    for (let y = 0; y < tamano; y += 1) {
      for (let x = 0; x < tamano; x += 1) {
        if (!funcion[y][x] && (x + y) % 2 === 0) matriz[y][x] = matriz[y][x] ? 0 : 1;
      }
    }
    return matriz;
  }

  function urlProducto(id) {
    const base = window.location ? String(window.location.href).split('#')[0].split('?')[0] : '';
    return base + '#producto=' + encodeURIComponent(id);
  }

  function svg(texto, opciones) {
    const matriz = generar(texto);
    const borde = 4;
    const tamano = matriz.length + borde * 2;
    const trazos = [];
    for (let y = 0; y < matriz.length; y += 1) {
      for (let x = 0; x < matriz.length; x += 1) {
        if (matriz[y][x]) trazos.push('M' + (x + borde) + ' ' + (y + borde) + 'h1v1h-1z');
      }
    }
    return '<svg class="qr-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + tamano + ' ' + tamano + '" role="img" aria-label="Código QR">' +
      '<rect width="' + tamano + '" height="' + tamano + '" fill="#ffffff"/><path d="' + trazos.join('') + '" fill="#050506"/></svg>';
  }

  api.generar = generar;
  api.urlProducto = urlProducto;
  api.svg = svg;
})();
