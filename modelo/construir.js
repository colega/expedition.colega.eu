// Construye el camion en Node, escribe sus ventanas y pasa las
// comprobaciones.
//
//   node modelo/construir.js                  construye y comprueba
//   node modelo/construir.js --referencia     ademas guarda su inventario como
//                                             referencia.jsonl
//   node modelo/construir.js --estricto       sale con error ante cualquier
//                                             aviso o diferencia con la
//                                             referencia, como en CI
//   node modelo/construir.js --mallas dist    ademas guarda las mallas del
//                                             visor en dist/modelo-<hash>.malla
//
// Lo que se escribe va a diseno/. Sale con error si algo queda fuera de sitio.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { version } from './version.js';
import { iniciar } from './oc_node.js';
import { construir } from './camion.js';
import { verificar, huecos, choques } from './comprobaciones.js';
import { inventario, leerReferencia, escribirReferencia, comparar } from './inventario.js';
import { materiales } from './materiales.js';
import { mallar, empaquetar } from './mallas.js';

const carpeta = new URL('../diseno/', import.meta.url);
const aqui = (fichero) => new URL(fichero, carpeta);
const guardarReferencia = process.argv.includes('--referencia');
const estricto = process.argv.includes('--estricto');
const carpetaMallas = process.argv.includes('--mallas') ? process.argv[process.argv.indexOf('--mallas') + 1] : null;
if (process.argv.includes('--mallas') && !carpetaMallas) throw new Error('--mallas necesita una carpeta');

await iniciar();
const inicio = Date.now();
const modelo = construir((paso, descripcion) => console.log(`== ${paso.padEnd(16)} ${descripcion}`));
const segundos = (Date.now() - inicio) / 1000;

const piezas = modelo.despiece;
writeFileSync(aqui('ventanas.json'), JSON.stringify({ ventanas: modelo.notas.ventanas }, null, 1) + '\n');

const filas = inventario(modelo);
const v = verificar(modelo);
const h = huecos(modelo);
const c = choques(modelo);
const colores = materiales(modelo.reglas);
const ref = existsSync(aqui('referencia.jsonl')) ? leerReferencia(readFileSync(aqui('referencia.jsonl'), 'utf8')) : [];
const { cambios, renombrados } = comparar(ref, filas);
if (guardarReferencia) {
  writeFileSync(aqui('referencia.jsonl'), escribirReferencia(filas));
}

// el mismo mensaje que manda trabajador.js, sin tiempos: se hizo en CI
let mallas = null;
if (carpetaMallas) {
  const paquete = gzipSync(empaquetar({ tipo: 'modelo', componentes: mallar(modelo, null), despiece: modelo.despiece, notas: modelo.notas,
    colores, altura_piso: modelo.reglas.ALTURA_PISO }), { level: 9 });
  const fichero = join(carpetaMallas, version.archivo);
  writeFileSync(fichero, paquete);
  mallas = { fichero, mb: Math.round(paquete.length / 1e5) / 10 };
}

const area = piezas.reduce((s, p) => s + p.area_m2, 0);
// cuerpos sin material o con uno que el visor no sabe pintar
const sinColor = filas.filter((f) => !colores[f.material]).map((f) => `${f.ruta}/${f.nombre}`);
console.log(JSON.stringify({
  segundos,
  cuerpos: filas.length,
  interior: filas.filter((f) => f.ruta.startsWith('Caja/Interior')).length,
  paneles: piezas.length,
  area_tablero_m2: Math.round(area * 100) / 100,
  tableros_2440x1220: Math.round(area / (2.44 * 1.22) * 10) / 10,
  deposito_agua: modelo.notas.deposito_agua,
  verificar: v,
  huecos: h.avisos,
  choques: c.interferencias,
  redondeos_fallidos: modelo.notas.redondeos_fallidos,
  sin_color: sinColor,
  contra_referencia: { cambios, renombrados },
  ...(mallas && { mallas }),
}, null, 1));
const avisos = [h.avisos, c.interferencias, modelo.notas.redondeos_fallidos, sinColor, cambios, renombrados];
const falla = v.fuera_de_sitio.length || (estricto && avisos.some((a) => a.length));
process.exit(falla ? 1 : 0);
