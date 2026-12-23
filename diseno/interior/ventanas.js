// Las ventanas: cada una en su hueco escalonado, con su marco y su persiana (R93).
import * as R from '../reglas.js';
import {
  ord, COCINA, COMEDOR, DORMITORIO, BANO as RUTA_BANO,
} from '../../modelo/geo.js';
import {
  componente, bloque, panel, cara, anillo, cortarMuro, TRASERA, FRONTAL, COSTADO_PUERTA, COSTADO_COCINA, CAMA_PIES,
} from './utiles.js';
import { BANO, BANO_DENTRO, DG_PLATO_X } from './bano.js';
import { resumen } from './contexto.js';

// R93: las ventanas rematan con las de su costado. En la cocina el dintel
// sale del arranque de las ventanas, no del de los altos (R86).
const DINTEL = { 'ancho+': R.dintelVentanas(R.ARRANQUE_VENTANAS_COCINA),
  'ancho-': R.dintelVentanas(R.ALTOS_BAJO_COMEDOR) };
const CENTRO_VENTANA = {
  ventana_cocina: TRASERA + R.VITRO.margen + R.VITRO.ancho + R.SEPARACION_PERSIANA_VITRO
    + R.persianaCh('RA-35').fuera[1] / 2,
  // R93: las caras interiores del tabique de cocina y el cierre de la ducha.
  ventana_bano: BANO.x[0] + BANO.x[1] - (BANO_DENTRO.x[1] + DG_PLATO_X[1] + R.HPL.cara) / 2,
  ventana_perros: (CAMA_PIES + FRONTAL) / 2.0,
  ventana_comedor: (TRASERA + R.SOFA.fin_x) / 2.0,
  ventana_almohadas: R.VENTANA_ALMOHADAS_X,
};
// --------------------------------------------------------------- ventanas
// Marco rectangular en el plano de una pared: cuatro tiras.
// La ventana de Outbound montada en su hueco (R90).
//
// Todo se mide desde la cara de fuera de la pared hacia dentro: la brida y la
// hoja vuelan 4 por fuera, el cuerpo entra 40 en el rebaje y el escalon de
// dentro llega hasta el paramento.
function ventanaOutbound(comp, c, clave, signo, m) {
  const lado = clave === 'x' ? 'y' : 'x';
  const fueraCara = signo === '+' ? c[clave][1] : c[clave][0];
  const dentroCara = signo === '+' ? c[clave][0] : c[clave][1];
  const hacia = signo === '+' ? -1.0 : 1.0;      // de fuera hacia dentro
  const muro = Math.abs(fueraCara - dentroCara);
  const fondo = (a, b) => ord(fueraCara + hacia * a, fueraCara + hacia * b);

  const centro = [(c[lado][0] + c[lado][1]) / 2.0, (c.z[0] + c.z[1]) / 2.0];
  const canto = m.canto_hoja;
  const cristal = [m.hoja[0] - 2 * canto, m.hoja[1] - 2 * canto];
  anillo(comp, 'ra_brida', clave, lado, centro, m.marco, m.hoja, fondo(-m.brida, 0.0));
  // R114: la junta de silicona alrededor de la brida, sobre el panel
  const J = R.JUNTA;
  anillo(comp, 'ra_junta', clave, lado, centro, [m.marco[0] + 2 * J.ancho, m.marco[1] + 2 * J.ancho], m.marco,
    fondo(-J.grueso, 0.0));
  anillo(comp, 'ra_hoja', clave, lado, centro, m.hoja, cristal, fondo(-m.brida, m.fondo_cuerpo));
  anillo(comp, 'ra_cuerpo', clave, lado, centro, m.cuerpo, m.hoja, fondo(0.0, m.fondo_cuerpo));
  // el escalon de dentro: un canto fino y el cristal de dentro a ras del
  // paramento
  const int = m.interior;
  anillo(comp, 'ra_interior', clave, lado, centro, int, [int[0] - 2 * 10.0, int[1] - 2 * 10.0],
    fondo(m.fondo_cuerpo, muro));
  for (const [nombre, tam, tramo] of [
    ['vidrio', cristal, fondo(-m.brida + 1, 3.0)],
    ['vidrio_interior', [int[0] - 20.0, int[1] - 20.0], fondo(muro - 4.0, muro)],
  ]) {
    const e = { [clave]: tramo, [lado]: [centro[0] - tam[1] / 2.0, centro[0] + tam[1] / 2.0],
      z: [centro[1] - tam[0] / 2.0, centro[1] + tam[0] / 2.0] };
    bloque(comp, nombre, e.x, e.y, e.z);
  }
}

// La persiana CH de la ventana (R96), por dentro sobre el paramento.
//
// Va centrada sobre el hueco de paso: un cajon arriba, otro abajo y una guia a
// cada lado, todo con el fondo de fuera del fabricante.
function persianaOutbound(comp, c, clave, signo, m) {
  const ch = R.persianaCh(m.modelo);
  const lado = clave === 'x' ? 'y' : 'x';
  const dentroCara = signo === '+' ? c[clave][0] : c[clave][1];
  const hacia = signo === '+' ? -1.0 : 1.0;      // de fuera hacia dentro
  const centro = [(c[lado][0] + c[lado][1]) / 2.0, (c.z[0] + c.z[1]) / 2.0];
  const [alto, ancho] = ch.fuera;
  anillo(comp, 'ch', clave, lado, centro, ch.fuera, [alto - 2 * ch.cajon, ancho - 2 * ch.guia],
    ord(dentroCara, dentroCara + hacia * ch.fondo));
  return ch;
}


const RUTA_VENTANA = { ventana_cocina: COCINA, ventana_bano: RUTA_BANO,
  ventana_perros: DORMITORIO, ventana_comedor: COMEDOR, ventana_almohadas: DORMITORIO };

// Cada ventana en su hueco escalonado, con su marco y su persiana (R93).
export function ventanas() {
  const muro = R.MURO.panel + R.MURO.aislamiento;
  const puestas = [];
  for (const [nombre, componente_, pared, modelo] of R.VENTANAS) {
    const m = R.ventanaRa(modelo);
    const [alto, ancho] = m.paso;
    const signo = pared[pared.length - 1];
    const y = signo === '+' ? [COSTADO_COCINA, COSTADO_COCINA + muro] : [COSTADO_PUERTA - muro, COSTADO_PUERTA];
    const xCentro = CENTRO_VENTANA[componente_], dintel = DINTEL[pared];
    const c = { x: [xCentro - ancho / 2.0, xCentro + ancho / 2.0], y, z: [dintel - alto, dintel] };
    // el paso, de lado a lado del muro, y el rebaje de fuera, de A x B del
    // fabricante y 42 de fondo
    cortarMuro(c.x, [y[0] - 10, y[1] + 10], c.z);
    const caraFuera = signo === '+' ? y[1] : y[0];
    const hacia = signo === '+' ? -1.0 : 1.0;
    const medio = [(c.x[0] + c.x[1]) / 2.0, (c.z[0] + c.z[1]) / 2.0];
    cortarMuro([medio[0] - m.rebaje[1] / 2.0, medio[0] + m.rebaje[1] / 2.0],
      ord(caraFuera - hacia * 10.0, caraFuera + hacia * m.fondo_rebaje),
      [medio[1] - m.rebaje[0] / 2.0, medio[1] + m.rebaje[0] / 2.0]);
    const comp = componente(componente_, RUTA_VENTANA[componente_]);
    ventanaOutbound(comp, c, 'y', signo, m);
    const ch = persianaOutbound(comp, c, 'y', signo, m);
    resumen[componente_] = comp.cuerpos.length;
    puestas.push({ nombre, componente: componente_, pared, modelo, persiana: ch.modelo, caja_mm: c });
  }
  return puestas;
}

