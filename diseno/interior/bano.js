// El baño: tabiques, puerta, ducha giratoria e inodoro (R32, R103, R104).
import * as R from '../reglas.js';
import {
  caja as cajaForma, cilindro as cilindroForma, placa as placaForma, prisma as prismaForma, cilindroEntre, ord, redondear, BANO as RUTA_BANO,
} from '../../modelo/geo.js';
import {
  componente, bloque, cilindro, restar, unir, prisma, apuntar, panel, placa, cara, otroEje, frente, plataforma, ALTO, SUELO,
} from './utiles.js';
import { M, resumen } from './contexto.js';

// Cotas locales del baño (R32). Al montarlo, x se refleja alrededor del
// centro del baño para situar la ducha junto a la cama. HACIA va de la pared
// de la caja al pasillo, y s mide esa distancia desde la pared.
export const BANO = R.BANO;
const BANO_T = BANO.espesor;
const BANO_CARA_PASILLO = R.TABIQUE_PASILLO.exterior;
const HACIA = -1;
export const BANO_DENTRO = {
  x: [BANO.x[0] + BANO_T, BANO.x[1] - BANO_T - R.DOBLE_TABIQUE_BANO.perfil - R.DOBLE_TABIQUE_BANO.tablero],
  y: [BANO_CARA_PASILLO + R.TABIQUE_PASILLO.tablero, BANO.y_fondo],
};
const BANO_ANCHO = BANO.y_fondo - BANO_DENTRO.y[0];
const A = R.ACCESO;
const AX = BANO.x[0] + A.desde_cama;
const AY = BANO_CARA_PASILLO - A.bisagra.vuelo;

// La y a s de la pared de la caja, hacia el pasillo.
const banoY = (s) => BANO.y_fondo + HACIA * s;
const banoYs = (a, b) => ord(banoY(a), banoY(b));

// R103: la puerta giratoria de la ducha
const DG = R.DUCHA_GIRATORIA;
const DG_EJE_S = DG.marco.montante + DG.pivote.inicio;              // eje de la puerta
const DG_LINEA = DG_EJE_S + DG.grueso / 2;                     // su cara del baño
export const DG_PLATO_X = [BANO_DENTRO.x[0], BANO_DENTRO.x[0] + DG.ancho];
const DG_S_MAX = DG.fondo;
const DG_BISAGRA_X = DG_PLATO_X[1] - DG.marco.perfil / 2;
const DG_LARGO = DG_S_MAX - DG_EJE_S - DG.holgura;
const DG_PLATO_Z = SUELO + DG.plato_base + DG.plato;
const DG_PLATAFORMA_Z = DG_PLATO_Z + DG.plataforma_sobre_plato;
const DG_REBAJE = DG.marco.perfil + DG.marco.holgura_vertical;
const DG_TECHO_HOJA = ALTO - DG_REBAJE;
// Ejes en el sistema definitivo, tras la reflexión de montaje.
const reflejar = x => BANO.x[0] + BANO.x[1] - x;
export const EJES_BANO = {
  acceso: [reflejar(AX), AY, 0],
  ducha: [reflejar(DG_BISAGRA_X), banoY(DG_EJE_S), 0],
};
// R103c: el inodoro, de espaldas a la cocina, desplazado hacia la ventana
const INODORO = R.INODORO;
const S_WC = (DG_LINEA + BANO_ANCHO) / 2.0 - INODORO.ancho / 2.0 - INODORO.hacia_ventana;
const BANO_INODORO = { x: [BANO_DENTRO.x[1] - INODORO.fondo, BANO_DENTRO.x[1]],
  y: banoYs(S_WC, S_WC + INODORO.ancho), z: [DG_PLATAFORMA_Z, DG_PLATAFORMA_Z + INODORO.alto] };
// ------------------------------------------------------------------- baño
// R32 y R133. Las cuatro esquinas del hueco y del recorte son concéntricas.
function tabiquesYPuerta(fijo) {
  const [x0, x1] = BANO.x, [y, fondo] = BANO_DENTRO.y;
  const t = BANO_T, frente = BANO_CARA_PASILLO, z = [SUELO, ALTO];
  const cama = panel(fijo, 'tabique_cama', [x0, x0 + t], [frente, fondo], z);
  const cocina = panel(fijo, 'tabique_lado_cocina', [x1 - t, x1], [frente, fondo], z);
  const frontal = panel(fijo, 'tabique_pasillo_fuera', [x0 + t, x1 - t], [frente, y], z);
  const marco = componente('marco_acceso', RUTA_BANO);
  const { ala, chapa, elastico } = BANO.esquina;
  for (const [lado, pared, origen, signo] of [['cama', cama, x0, 1], ['cocina', cocina, x1, -1]]) {
    const esquina = e => placaForma([[0, 0], [ala, 0], [ala, e], [e, e], [e, ala], [0, ala]]
      .map(([u, v]) => [origen + signo * u, frente + v]), z);
    const asiento = esquina(chapa + elastico);
    for (const pieza of [pared, frontal]) fijo.restar(pieza, asiento);
    marco.poner('perfil_esquina_' + lado, esquina(chapa));
    marco.poner('epdm_esquina_' + lado, asiento.cut(esquina(chapa)));
  }

  const a = AX, b = a + A.hueco, bajo = DG_PLATO_Z + A.sobre_plato, alto = ALTO - A.dintel;
  const recorte = (m, ys) => {
    const pieza = { forma: cajaForma([a + m, b - m], ys, [bajo + m, alto - m]) };
    redondear(pieza, A.radio + A.luz - m, e => Math.abs(e.startPoint.y - e.endPoint.y) > 0.1);
    return pieza.forma;
  };
  fijo.restar(frontal, recorte(0, [frente - 1, y + 1]));
  const g = A.galce, j = g.junta - g.compresion, labio = A.luz + g.solape;
  const aro = (nombre, m, n, ys) => marco.poner(nombre,
    recorte(m, ys).cut(recorte(n, [ys[0] - 1, ys[1] + 1])));
  const asientoGalce = aro('perfil_asiento', -g.ala, 0, [y, y + j]);
  const topeGalce = aro('perfil_galce', -g.ala, labio, [y + j, y + j + g.chapa]);
  aro('epdm_perimetral', A.luz + 2, labio, [y, y + j]);

  // Bandeja de retorno encastrada en el tabique, con salida sobre el plato.
  const canal = A.canal, fin = banoY(DG_S_MAX);
  const [r0, r1] = canal.receptor.map(u => a + u);
  const inicio = frente - canal.vuelo_receptor;
  const suelo = bajo - 12;
  const cajaRetorno = cajaForma([r0, r1], [inicio, fin], [suelo, bajo]);
  fijo.restar(frontal, cajaRetorno);
  const vaciado = prismaForma('x', (r0 + r1) / 2, r1 - r0 - 4,
    [[inicio + 2, bajo - 5], [fin + 1, suelo + 2], [fin + 1, bajo + 1], [inicio + 2, bajo + 1]]);
  for (const pieza of [asientoGalce, topeGalce]) marco.restar(pieza, cajaRetorno);
  marco.poner('receptor_vierteaguas', cajaRetorno.cut(vaciado));

  const bis = A.bisagra, tir = A.tirador;
  const nudo = (grupo, i, tramo) => {
    grupo.poner('inox_nudo_' + i, cilindroForma([a, AY], tramo, bis.radio)
      .cut(cilindroForma([a, AY], [tramo[0] - 1, tramo[1] + 1], bis.bulon / 2 + 0.1)));
  };
  for (const [i, h] of bis.alturas.entries()) {
    const c = bajo + h;
    cilindro(marco, 'inox_eje_' + i, [a, AY], [c - bis.alto / 2, c + bis.alto / 2], bis.bulon / 2);
    nudo(marco, i, [c - bis.alto / 2, c]);
    bloque(marco, 'inox_placa_fija_' + i, [a - bis.ala, a], [frente - bis.placa, frente], [c - bis.alto / 2, c]);
  }
  const dorso = y + j + g.chapa;
  const cerradero = bloque(marco, 'inox_cerradero', [b - labio, b],
    [dorso - g.chapa, dorso], [tir.z - 25, tir.z + 25]);
  marco.restar(topeGalce, cerradero.forma);
  for (const abierta of [false, true]) {
    const hoja = componente(abierta ? 'abierta' : 'cerrada', [...RUTA_BANO, 'acceso_bano']);
    const herraje = componente('herrajes', hoja.ruta);
    hoja.poner('hpl_acceso', recorte(A.luz, [frente, y]));
    if (!abierta) apuntar(hoja, 'hpl_acceso', t, A.hueco - 2 * A.luz, alto - bajo - 2 * A.luz);
    for (const [i, h] of bis.alturas.entries()) {
      nudo(herraje, i, [bajo + h, bajo + h + bis.alto / 2]);
      bloque(herraje, 'inox_placa_movil_' + i, [a, a + bis.ala], [frente - bis.placa, frente],
        [bajo + h, bajo + h + bis.alto / 2]);
    }
    const tz = tir.z;
    for (const [nombre, base, signo] of [['interior', y, 1], ['exterior', frente, -1]]) {
      const tx = b - (signo > 0 ? tir.margen_interior : tir.margen);
      const cy = base + signo * (tir.vuelo - tir.radio);
      const extremos = [tz - tir.alto / 2, tz + tir.alto / 2];
      cilindro(herraje, 'inox_asa_' + nombre, [tx, cy], extremos, tir.radio);
      for (const h of extremos)
        herraje.poner('inox_pie_' + nombre + h, cilindroEntre('y', [tx, h], ord(base, cy), tir.radio));
    }
    // Leva de compresión sobre el cerradero. Al liberar se recoge hacia arriba.
    const cx = b - 35;
    bloque(herraje, 'inox_caja_cierre', [cx - 12, cx + 12], [y, dorso + 4], [tz - 20, tz + 20]);
    bloque(herraje, 'inox_leva', abierta ? [cx - 6, cx + 6] : [cx - 6, b - 5],
      [dorso, dorso + 6], abierta ? [tz - 6, tz + 30] : [tz - 6, tz + 6]);
    bloque(herraje, 'inox_mariposa_privacidad', [cx - 4, cx + 4], [dorso + 10, dorso + 20], [tz - 15, tz + 15]);
    const emergencia = cilindroEntre('y', [cx, tz], [frente - 6, frente], 14);
    herraje.poner('inox_desbloqueo_moneda', emergencia.cut(cajaForma([cx - 9, cx + 9],
      [frente - 7, frente - 3], [tz - 1.5, tz + 1.5])));

    // U desmontable con testeros y desagüe de fondo. La pendiente afecta
    // a toda la sección y al taladro, no solo al borde visible.
    const vierte = componente('vierteaguas', hoja.ruta);
    const l = a + canal.margen, d = b - canal.margen, w = canal.chapa;
    const h = bajo + canal.sobre_hueco, f = y + canal.fondo;
    const u = cajaForma([l, d], [y, f], [h, h + canal.alto])
      .cut(cajaForma([l + w, d - w], [y + w, f - w], [h + w, h + canal.alto + 1]))
      .cut(cilindroForma([l + canal.salida, (y + f) / 2], [h - 1, h + w + 1], canal.salida / 2));
    vierte.poner('perfil_canaleta', u.rotate(-Math.atan2(canal.subida, d - l) * 180 / Math.PI, [l, y, h], [0, 1, 0]));
    const inicioFaldon = l + 2 * canal.salida;
    prisma(vierte, 'epdm_faldon', 'x', (inicioFaldon + d) / 2, d - inicioFaldon,
      [[y, h - 2], [y, h - 6], [f + canal.vuelo_faldon, bajo + labio + 2], [f + canal.vuelo_faldon, bajo + labio + 5]]);
    if (abierta) for (const grupo of [hoja, herraje, vierte])
      for (const p of grupo.cuerpos) p.forma = p.forma.rotate(-A.giro, [a, AY, 0], [0, 0, 1]);
  }
}

// R103. Se construye en posición recogida y se gira el conjunto completo.
function duchaGiratoria(fijo, equipo) {
  const [x0, xd] = DG_PLATO_X, xb = DG_BISAGRA_X, yb = banoY(DG_EJE_S);
  const p = DG.pivote, z = DG_PLATO_Z, g = DG.grueso / 2, t = R.HPL.cara;
  const f = R.BASTIDOR.perfil, z0 = z + DG_REBAJE, z1 = DG_TECHO_HOJA;
  const largo = DG_LARGO, inicio = p.inicio;
  const eje = [xb, yb, 0];
  const soporte = componente('ducha_marco', RUTA_BANO);
  const m = DG.marco, mitad = m.perfil / 2;
  const perfilY = [yb - mitad, yb + mitad], techo = [ALTO - m.perfil, ALTO];
  bloque(soporte, 'columna_ducha_izq_cierre', [x0, x0 + m.cierre], perfilY, [z, techo[0]]);
  panel(soporte, 'hpl_columna_izq_ducha', [x0, x0 + m.cierre], [perfilY[1], perfilY[1] + t], [z, techo[0]]);
  panel(soporte, 'hpl_columna_izq_lavabo', [x0, x0 + m.cierre], [perfilY[0] - t, perfilY[0]], [z, techo[0]]);
  bloque(soporte, 'perfil_4040_techo_cierre', [x0, xb - mitad], perfilY, techo);
  panel(fijo, 'columna_ducha_der_cierre', [xd, xd + t], banoYs(0, DG_LINEA), [SUELO, ALTO]);
  // R140: cestas entre el tabique de la cama, el cierre y la pared exterior.
  const cestas = componente('cestas_ducha', RUTA_BANO);
  const c = R.CESTAS_DUCHA;
  const cx = [x0 + c.margen, x0 + m.cierre - c.margen];
  const cy = [perfilY[1] + t + c.margen, BANO.y_fondo];
  for (const [i, altura] of c.alturas.entries()) {
    const nombre = `inox_cesta_${i + 1}`;
    for (let x = cx[0]; x <= cx[1] - c.varilla; x += c.paso)
      bloque(cestas, `${nombre}_fondo_${x}`, [x, x + c.varilla], cy, [altura, altura + c.varilla]);
    for (let y = cy[0]; y <= cy[1] - c.varilla; y += c.paso)
      bloque(cestas, `${nombre}_travesano_${y}`, cx, [y, y + c.varilla], [altura + c.varilla, altura + 2 * c.varilla]);
    for (let h = altura + 2 * c.varilla; h <= altura + c.pared - c.varilla; h += c.paso)
      bloque(cestas, `${nombre}_frente_${h}`, [cx[1] - c.varilla, cx[1]], cy, [h, h + c.varilla]);
    for (let y = cy[0]; y <= cy[1] - c.varilla; y += c.paso)
      bloque(cestas, `${nombre}_montante_${y}`, [cx[1] - 2 * c.varilla, cx[1] - c.varilla],
        [y, y + c.varilla], [altura + 2 * c.varilla, altura + c.pared]);
  }
  const servicio = DG.servicio;

  const fondo = banoYs(0, DG_S_MAX);
  const base = bloque(equipo, 'plato_ducha_base', DG_PLATO_X, fondo, [SUELO, z - DG.plato]);
  const plato = bloque(equipo, 'plato_ducha', DG_PLATO_X, fondo, [z - DG.plato, z]);
  const sumidero = [x0 + DG.ancho / 2, banoY(DG.fondo / 2)];
  equipo.restar(base, cilindroForma(sumidero, [SUELO - 1, z], 65));
  equipo.restar(plato, cilindroForma(sumidero, [SUELO, z + 1], 45));
  cilindro(equipo, 'desague', sumidero, [z - 8, z + 1], 45);

  const perfilX = [xb - mitad, xb + mitad];
  for (const [nombre, tramo] of [['techo', techo], ['plato', [z, z + m.perfil]]])
    bloque(soporte, 'perfil_4040_' + nombre, perfilX, nombre === 'techo' ? banoYs(0, BANO_ANCHO) : fondo, tramo);
  const [ladoCama, ladoWc] = perfilX;
  panel(soporte, 'hpl_techo_lado_wc', [ladoWc, ladoWc + t], banoYs(DG_LINEA, BANO_ANCHO), techo);
  panel(soporte, 'hpl_techo_lado_ducha_pared', [ladoCama - t, ladoCama], [perfilY[1] + t, BANO.y_fondo], techo);
  panel(soporte, 'hpl_techo_lado_ducha_pasillo', [ladoCama - t, ladoCama], [BANO_DENTRO.y[0], perfilY[0] - t], techo);
  panel(soporte, 'hpl_techo_cierre_ducha', [x0, ladoCama], [perfilY[1], perfilY[1] + t], techo);
  panel(soporte, 'hpl_techo_cierre_lavabo', [x0, ladoCama], [perfilY[0] - t, perfilY[0]], techo);
  bloque(soporte, 'perfil_apoyo_junta_ducha', perfilX, [BANO_DENTRO.y[0], fondo[0]], [z, techo[0]]);
  bloque(soporte, 'perfil_40120_pared', perfilX, banoYs(0, m.montante), [z + m.perfil, ALTO - m.perfil]);
  panel(soporte, 'hpl_montante_pared_ducha', [perfilX[0] - t, perfilX[0]],
    banoYs(0, m.montante), [z + m.perfil, techo[0]]);
  const hombro = p.inicio - mitad;
  for (const [i, h] of p.alturas.entries()) {
    bloque(soporte, 'articulacion_base_fija_' + i, perfilX,
      banoYs(m.montante, m.montante + hombro), [h - mitad, h + mitad]);
    bloque(soporte, 'articulacion_fija_' + i, perfilX,
      banoYs(m.montante + hombro, DG_EJE_S), [h - mitad, h]);
  }

  const lav = DG.lavabo, esp = DG.espejo, alc = DG.alcachofa;
  for (const abierta of [false, true]) {
    const comp = componente(abierta ? 'ducha_abierta' : 'ducha_cerrada', RUTA_BANO);
    const marco = componente('ducha_bastidor', comp.ruta);
    const pieles = componente('ducha_revestimientos', comp.ruta);
    const pieza = (destino, nombre, u, v, altura) => {
      const hacer = destino === pieles && !abierta ? panel : bloque;
      return hacer(destino, nombre, [xb - u[1], xb - u[0]], v.map(n => yb + n), altura);
    };
    const ancho = [-f / 2, f / 2];
    for (const [nombre, v] of [['lavabo', [-g, ancho[0]]], ['ducha', [ancho[1], g]]])
      pieza(pieles, 'hpl_' + nombre, [inicio, largo], v, [z0, z1]);
    const montante = pieza(marco, 'perfil_4040_eje', [inicio, inicio + f], ancho, [z0, z1]);
    pieza(marco, 'perfil_4040_libre', [largo - f, largo], ancho, [z0, z1]);
    const travesanos = { base: z0 + f / 2, cabeza: z1 - f / 2, ...DG.refuerzos };
    for (const [nombre, centro] of Object.entries(travesanos)) {
      const travesano = pieza(marco, 'perfil_4040_' + nombre, [inicio + f, largo - f], ancho,
        [centro - f / 2, centro + f / 2]);
      // Subidas de fría/caliente en la calle central, separadas de las
      // ménsulas. El travesaño de cabeza queda intacto.
      if (nombre !== 'base' && nombre !== 'cabeza') {
        for (const lado of [-1, 1]) marco.restar(travesano,
          cilindroForma([xb - lav.centro + lado * f, yb], [centro - f, centro + f], servicio.agua / 2 + 1));
      }
    }
    pieles.restar(pieles.cuerpo('hpl_lavabo'), cilindroEntre('y', [xb - lav.centro, servicio.z[0] + 16],
      [yb - g - 1, yb], servicio.tubo / 2 + 1));
    // Ventanas para pasamuros aislados. Dos alimentaciones sobre el desagüe.
    for (const [v, altura, diam] of [[0, servicio.z[0] + 16, servicio.tubo],
      [-servicio.separacion / 2, servicio.z[1] - 10, servicio.agua],
      [servicio.separacion / 2, servicio.z[1] - 10, servicio.agua]]) {
      marco.restar(montante, cilindroEntre('x', [yb + v, altura], [xb - inicio - f - 1, xb - inicio + 1], diam / 2 + 1));
    }
    for (const [i, h] of p.alturas.entries()) {
      pieza(marco, 'articulacion_base_movil_' + i, [mitad, inicio], ancho, [h - mitad, h + mitad]);
      pieza(marco, 'articulacion_movil_' + i, [0, mitad], ancho, [h, h + mitad]);
    }
    const cu = lav.centro, mu = lav.ancho / 2;
    const lavabo = pieza(comp, 'lavabo', [cu - mu, cu + mu], [-g - lav.vuelo, -g], [lav.borde - lav.alto, lav.borde]);
    const seno = pieza(comp, 'lavabo_seno', [cu - mu + 25, cu + mu - 25], [-g - lav.vuelo + 25, -g - 40],
      [lav.borde - lav.alto + 25, lav.borde + 5]);
    restar(comp, lavabo, seno);
    for (const u of [cu - mu + 25, cu + mu - 25]) {
      const banda = [u - 10, u + 10];
      pieza(marco, 'inox_mensula_' + u, banda, [-g - lav.vuelo + 20, -g], [lav.borde - lav.alto - 6, lav.borde - lav.alto]);
      pieza(marco, 'inox_anclaje_' + u, banda, [-g - 6, -g], [lav.borde - lav.alto - 60, lav.borde - lav.alto - 6]);
    }
    pieza(comp, 'grifo_cuerpo', [cu - 15, cu + 15], [-g - 30, -g], [lav.borde, lav.borde + 70]);
    pieza(comp, 'grifo_cano', [cu - 12, cu + 12], [-g - 90, -g - 30], [lav.borde + 45, lav.borde + 70]);
    pieza(comp, 'espejo_lavabo', [cu - esp.ancho / 2, cu + esp.ancho / 2], [-g - esp.grueso, -g], esp.z);
    const ca = alc.centro;
    const mezcla = DG.mezclador, centroMezcla = [xb - ca, DG.refuerzos.grifo];
    comp.poner('ducha_mezclador_base', cilindroEntre('y', centroMezcla,
      [yb + g, yb + g + mezcla.base], mezcla.diametro / 2));
    comp.poner('ducha_mezclador_mando', cilindroEntre('y', centroMezcla,
      [yb + g + mezcla.base, yb + g + mezcla.vuelo], mezcla.mando / 2));
    pieza(comp, 'ducha_brazo', [ca - 12, ca + 12], [g, alc.vuelo], [alc.z + 20, alc.z + 40]);
    cilindro(comp, 'ducha_alcachofa', [xb - ca, yb + alc.vuelo], [alc.z, alc.z + 20], alc.diametro / 2);
    if (abierta) for (const grupo of [comp, marco, pieles])
      for (const p of grupo.cuerpos) p.forma = p.forma.rotate(90, eje, [0, 0, 1]);
    resumen[comp.nombre] = comp.cuerpos.length;
  }
}

// El Separett Tiny con su forma: una D en planta, de espaldas a la pared
// (R104).
//
// Las piezas se describen en (u, w): u desde la pared hacia el frente y w a lo
// ancho desde el centro. suelo es la cota hasta la que baja el tubo de
// ventilacion, y plataforma_ el componente cuyo tablero atraviesa.
function wcTiny(comp, c, pared, suelo, plataforma_) {
  const m = INODORO;
  const [eje] = pared;
  const otro = otroEje(eje);
  const [muro, dentro] = cara(c, pared);
  const centro = (c[otro][0] + c[otro][1]) / 2.0;
  const z0 = c.z[0];

  const aXY = (u, w) => {
    const q = { [eje]: muro + dentro * u, [otro]: centro + w };
    return [q.x, q.y];
  };

  const cajaUW = (nombre, u, w, z) => {
    const q = { [eje]: ord(muro + dentro * u[0], muro + dentro * u[1]), [otro]: [centro + w[0], centro + w[1]] };
    return bloque(comp, nombre, q.x, q.y, z);
  };

  // La D: recta de u[0] hasta el semicirculo, que acaba en u[1].
  const forma = (nombre, u, ancho, z, radio = 0.0) => {
    const r = ancho / 2.0;
    const recta = u[1] - r;
    const cuerpo = cajaUW(nombre, [u[0], recta], [-r, r], z);
    const frente_ = cilindro(comp, nombre + '_frente', aXY(recta, 0.0), z, r);
    unir(comp, cuerpo, frente_);
    if (radio) {
      // las dos esquinas de la espalda, que son las aristas verticales de u[0]
      const esquinas = [aXY(u[0], -r), aXY(u[0], r)];
      redondear(cuerpo, radio, (e) => {
        const p = e.startPoint, q = e.endPoint;
        if (Math.abs(p.x - q.x) > 1e-3 || Math.abs(p.y - q.y) > 1e-3) return false;
        return esquinas.some(([ex, ey]) => Math.abs(p.x - ex) < 1e-2 && Math.abs(p.y - ey) < 1e-2);
      });
    }
    return cuerpo;
  };

  const a = m.ancho, f = m.fondo;
  const asiento = z0 + m.asiento_alto;
  // zocalo metido, con el hueco del ventilador por detras
  const dz = m.zocalo_dentro;
  forma('wc_zocalo', [m.hueco_ventilador, f - dz], a - 2 * dz, [z0, z0 + m.zocalo]);
  forma('wc_cuerpo', [0.0, f], a, [z0 + m.zocalo, asiento - m.aro], m.radio_espalda);
  const v = m.aro_vuelo;
  forma('wc_aro', [0.0, f + v], a + 2 * v, [asiento - m.aro, asiento], m.radio_espalda);
  forma('wc_tapa', [m.regleta, f], a, [asiento, z0 + m.alto]);
  cajaUW('wc_regleta', [0.0, m.regleta], [-a / 2.0 + 20, a / 2.0 - 20], [asiento, z0 + m.alto - 4]);

  // el tubo de ventilacion, por debajo de la espalda hasta el suelo
  const radio = m.ventilacion / 2.0;
  const punto = aXY(m.salida_ventilacion, 0.0);
  cilindro(comp, 'wc_ventilacion', punto, [suelo, z0 + m.zocalo], radio);
  const tablero = plataforma_.cuerpo(plataforma_.nombre + '_tablero');
  const hueco = cilindro(plataforma_, plataforma_.nombre + '_paso_tubo', punto, [suelo, z0 + 1], radio + 1);
  restar(plataforma_, tablero, hueco);
}

// El baño: plataforma, armario, tabiques, puerta, ducha e inodoro.
export function bano() {
  // R103: la plataforma del inodoro, de la bisagra al tabique de la cocina
  const plat = componente('plataforma_wc', RUTA_BANO);
  plataforma(plat, 'plataforma_wc',
    { x: [DG_BISAGRA_X + DG.grueso / 2 + DG.holgura_plataforma, BANO_DENTRO.x[1]], y: banoYs(DG_LINEA, BANO_ANCHO), z: [SUELO, DG_PLATAFORMA_Z] });
  // solo el cerco de la ducha: los otros lados son los tabiques y el armario
  for (const lado of ['x1', 'y0', 'y1']) plat.quitar(plat.cuerpo(`plataforma_wc_cerco_${lado}`));
  resumen.plataforma_wc = plat.cuerpos.length;
  // y el armario contra la pared, que remata con la tapa del inodoro. Con las
  // puertas tiene el fondo de la linea de la puerta, y lo de debajo de la
  // plataforma se cierra con un estante. La columna de ducha hace de costado.
  const techoWc = BANO_INODORO.z[1];
  const armario = componente('armario_wc', RUTA_BANO);
  const grueso = R.ARMARIO_WC.tablero;
  const ax = [DG_PLATO_X[1], BANO_DENTRO.x[1]];
  const fondo = banoYs(0, DG_LINEA - grueso);
  const completo = banoYs(0, DG_LINEA);
  const dentro = [ax[0] + R.HPL.cara, ax[1]];
  panel(armario, 'armario_wc_suelo', dentro, fondo, [SUELO, SUELO + grueso]);
  panel(armario, 'armario_wc_estante1', dentro, fondo, [DG_PLATAFORMA_Z - grueso, DG_PLATAFORMA_Z]);
  panel(armario, 'armario_wc_techo', dentro, completo, [techoWc - grueso, techoWc]);
  const paso = (dentro[1] - dentro[0]) / 2;
  for (let k = 0; k < 2; k++) {
    const rango = [dentro[0] + k * paso + R.FRENTE.junta / 2,
      dentro[0] + (k + 1) * paso - R.FRENTE.junta / 2];
    panel(armario, k === 0 ? 'armario_wc_puerta_1' : 'armario_wc_frente_fijo', rango, banoYs(DG_LINEA - grueso, DG_LINEA),
      [DG_PLATAFORMA_Z + 2, techoWc - grueso]);
  }
  resumen.armario_wc = armario.cuerpos.length;

  const portarrollos = componente('portarrollos_wc', RUTA_BANO);
  const rollo = R.PORTARROLLO_WC;
  const centroRollo = [dentro[0] + rollo.espacio, banoY(DG_LINEA / 2)];
  cilindro(portarrollos, 'soporte_rollo', centroRollo, [techoWc, techoWc + rollo.alto], rollo.diametro / 2);
  const papel = cilindroForma(centroRollo, [techoWc, techoWc + rollo.rollo_alto], rollo.rollo_diametro / 2);
  const huecoRollo = cilindroForma(centroRollo, [techoWc - 1, techoWc + rollo.rollo_alto + 1], rollo.rollo_hueco / 2);
  portarrollos.poner('rollo_papel', papel.cut(huecoRollo));

  const planta = componente('planta_bano', RUTA_BANO);
  const p = R.PLANTA_BANO;
  const radio = p.diametro / 2;
  const cx = ax[1] - DG_LINEA / 2;
  const cy = banoY(DG_LINEA / 2);
  const cima = techoWc + p.maceta_alto;
  cilindro(planta, 'maceta_bano', [cx, cy], [techoWc, cima], radio);
  cilindro(planta, 'tierra_maceta', [cx, cy], [cima, cima + 1], radio - p.margen);
  for (const [k, dx] of [-24, -12, 0, 12, 24].entries()) {
    const base = cx + dx;
    const altura = p.hojas_alto * (1 - Math.abs(dx) / 100);
    prisma(planta, `planta_bano_hoja_${k + 1}`, 'y', cy + (k % 2 ? 10 : -10), 4,
      [[base - 5, cima + 1], [base + 5, cima + 1], [base + 12, cima + altura * 0.3],
        [base + 10, cima + altura * 0.75], [base + dx / 3, cima + altura],
        [base - 10, cima + altura * 0.75], [base - 12, cima + altura * 0.3]]);
  }

  const fijo = componente('tabiques_y_puerta', RUTA_BANO);
  tabiquesYPuerta(fijo);
  const toallero = componente('toallero', RUTA_BANO);
  const t = R.TOALLERO;
  const centro = (DG_PLATO_X[1] + BANO.x[1] - BANO_T) / 2;
  const x = [centro - t.ancho / 2, centro + t.ancho / 2];
  const y = banoYs(BANO_ANCHO - t.separacion - t.grueso, BANO_ANCHO - t.separacion);
  const z = [SUELO + t.base, SUELO + t.base + t.alto];
  for (const extremo of [x[0], x[1] - t.montante])
    bloque(toallero, `toallero_montante_${extremo === x[0] ? 1 : 2}`, [extremo, extremo + t.montante], y, z);
  for (let k = 0; k < t.barras; k++) {
    const altura = z[0] + (k + 1) * t.alto / (t.barras + 1);
    bloque(toallero, `toallero_barra_${k + 1}`, [x[0] + t.montante, x[1] - t.montante], y,
      [altura - t.grueso / 2, altura + t.grueso / 2]);
  }
  for (const [i, extremo] of [x[0], x[1] - t.montante].entries()) {
    for (const [j, altura] of [z[0] + t.alto / 5, z[1] - t.alto / 5].entries()) {
      bloque(toallero, `toallero_soporte_${i + 1}_${j + 1}`, [extremo, extremo + t.montante],
        banoYs(BANO_ANCHO - t.separacion, BANO_ANCHO), [altura - t.grueso / 2, altura + t.grueso / 2]);
    }
  }
  const equipo = componente('instalaciones_bano', RUTA_BANO);
  duchaGiratoria(fijo, equipo);
  // el tubo del inodoro baja por la plataforma hasta el suelo de la casa
  wcTiny(equipo, BANO_INODORO, ['x', 1], SUELO, plat);
  resumen.instalaciones_bano = equipo.cuerpos.length;

  const cuadro = componente('cuadro_bano', RUTA_BANO);
  const q = R.CUADRO_BANO;
  const pared = BANO_DENTRO.x[1];
  const centroCuadro = (BANO_INODORO.y[0] + BANO_INODORO.y[1]) / 2;
  const yCuadro = [centroCuadro - q.ancho / 2, centroCuadro + q.ancho / 2];
  const zCuadro = [SUELO + q.base, SUELO + q.base + q.alto];
  bloque(cuadro, 'cuadro_marco', [pared - q.fondo, pared], yCuadro, zCuadro);
  bloque(cuadro, 'cuadro_lienzo', [pared - q.fondo - 2, pared - q.fondo],
    [yCuadro[0] + q.marco, yCuadro[1] - q.marco], [zCuadro[0] + q.marco, zCuadro[1] - q.marco]);
  const figura = (nombre, puntos) => prisma(cuadro, nombre, 'x', pared - q.fondo - 2.5, 1,
    puntos.map(([y, z]) => [yCuadro[0] + q.ancho * y, zCuadro[0] + q.alto * z]));
  figura('cuadro_figura_verde', [[0.12, 0.12], [0.48, 0.12], [0.26, 0.65]]);
  figura('cuadro_figura_azul', [[0.55, 0.15], [0.85, 0.15], [0.85, 0.52], [0.55, 0.52]]);
  figura('cuadro_figura_tierra', [[0.32, 0.74], [0.50, 0.57], [0.72, 0.74], [0.54, 0.90]]);

  const doble = componente('doble_tabique_bano', RUTA_BANO);
  const c = R.DOBLE_TABIQUE_BANO;
  const xc = BANO.x[1] - BANO_T;
  bloque(doble, 'perfil_doble_tabique', [xc - c.perfil, xc],
    banoYs(BANO_ANCHO - c.perfil, BANO_ANCHO), [SUELO, ALTO]);
  panel(doble, 'tabique_cocina_interior', [xc - c.perfil - c.tablero, xc - c.perfil],
    banoYs(0, BANO_ANCHO), [SUELO, ALTO]);

  const centroX = (BANO.x[0] + BANO.x[1]) / 2;
  for (const comp of M.dentroDe(RUTA_BANO)) {
    for (const cuerpo of comp.cuerpos) cuerpo.forma = cuerpo.forma.mirror('YZ', [centroX, 0, 0]);
  }
  resumen.tabiques_y_puerta = fijo.cuerpos.length;
}

