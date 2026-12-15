// Las mallas del camion para el visor, y su paquete binario.
//
// trabajador.js las manda al visor por postMessage. En CI, construir.js
// --mallas las guarda empaquetadas en dist/modelo-<hash>.malla, y la pagina publicada
// las descarga ya hechas en vez de construir el camion en el navegador.

// tolerancia de la malla en mm y en radianes: de sobra para mirar
const MALLA = { tolerance: 0.5, angularTolerance: 0.25 };

// si la ruta esta dentro de alguna de las ramas pedidas (?solo); sin ramas, todo
export const dentro = (ruta, solo) => !solo || solo.some((r) => ruta === r || ruta.startsWith(r + '/'));

// Malla los cuerpos de las ramas pedidas. Da los componentes, con sus vertices,
// normales, triangulos y aristas en arrays tipados.
export function mallar(modelo, solo) {
  const componentes = [];
  for (const comp of modelo.componentes.values()) {
    if (!dentro(comp.ruta.join('/'), solo)) continue;
    const cuerpos = comp.cuerpos.map((cuerpo) => {
      const m = cuerpo.forma.mesh(MALLA);
      const bordes = cuerpo.forma.meshEdges(MALLA);
      return {
        nombre: cuerpo.nombre,
        material: cuerpo.material,
        vertices: new Float32Array(m.vertices),
        normales: new Float32Array(m.normals),
        triangulos: new Uint32Array(m.triangles),
        aristas: new Float32Array(bordes.lines),
        // cada arista, como [primer vertice, cuantos] dentro de aristas
        grupos: new Uint32Array(bordes.edgeGroups.flatMap((g) => [g.start, g.count])),
      };
    });
    componentes.push({ ruta: comp.ruta, cuerpos });
  }
  return componentes;
}

// los arrays tipados que lleva el mensaje, para pasarlos por postMessage sin copia
export const buffers = (componentes) => componentes.flatMap((c) => c.cuerpos.flatMap((m) =>
  [m.vertices, m.normales, m.triangulos, m.aristas, m.grupos].map((a) => a.buffer)));

const TIPOS = { Float32Array, Uint32Array };

// Paquete: 4 bytes con el largo de la cabecera, la cabecera en JSON, relleno
// hasta multiplo de 4 y los arrays seguidos. En la cabecera, cada array es
// {$: indice} y la lista arrays dice su tipo y su largo.
export function empaquetar(mensaje) {
  const arrays = [];
  const texto = JSON.stringify({ mensaje }, (k, v) => {
    if (!ArrayBuffer.isView(v)) return v;
    if (!TIPOS[v.constructor.name]) throw new Error(`empaquetar: ${v.constructor.name} sin soporte`);
    return { $: arrays.push(v) - 1 };
  });
  const cabecera = new TextEncoder().encode(JSON.stringify({
    arrays: arrays.map((a) => [a.constructor.name, a.length]), texto }));
  const inicio = 4 + Math.ceil(cabecera.length / 4) * 4;
  const total = arrays.reduce((s, a) => s + a.byteLength, inicio);
  const salida = new Uint8Array(total);
  new DataView(salida.buffer).setUint32(0, cabecera.length, true);
  salida.set(cabecera, 4);
  let pos = inicio;
  for (const a of arrays) {
    salida.set(new Uint8Array(a.buffer, a.byteOffset, a.byteLength), pos);
    pos += a.byteLength;
  }
  return salida;
}

export function desempaquetar(buffer) {
  const largo = new DataView(buffer).getUint32(0, true);
  const { arrays, texto } = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, largo)));
  let pos = 4 + Math.ceil(largo / 4) * 4;
  const vistas = arrays.map(([tipo, n]) => {
    const vista = new TIPOS[tipo](buffer, pos, n);
    pos += vista.byteLength;
    return vista;
  });
  if (pos !== buffer.byteLength) throw new Error(`desempaquetar: sobran ${buffer.byteLength - pos} bytes`);
  return JSON.parse(texto, (k, v) => (v && typeof v.$ === 'number' ? vistas[v.$] : v)).mensaje;
}
