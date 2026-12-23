// La cocina: encimera con sus altos, fregadero, vitro y frigorifico (R28).
import * as R from '../reglas.js';
import {
  prisma as prismaForma, cilindroEntre, ord, COCINA,
} from '../../modelo/geo.js';
import {
  componente, bloque, cilindro, restar, panel, frente, altoDePared, COTA_ENCIMERA, ALTO, SUELO, TRASERA, COSTADO_COCINA, VUELO,
} from './utiles.js';
import { BANO } from './bano.js';
import { resumen } from './contexto.js';

const T = R.ESPESOR_MUEBLE; // R147: tableros del mueble de cocina de 15

// ----------------------------------------------------------------- cocina
// Los módulos laterales llevan un frente de cajón arriba y una puerta debajo (R26).
function frentesDeEncimera(comp, nombre, c, basePuerta) {
  const { junta, alto_cajon } = R.FRENTE;
  const x = [c.x[0] + junta / 2, c.x[1] - junta / 2];
  const alto = c.z[1] - (R.FRIGORIFICO.marco.alto - R.FRIGORIFICO.alto) / 2;
  const baseCajon = c.z[1] - T - alto_cajon;
  frente(comp, 'encimera_cajon_' + nombre, c, 'y', 0, x, [baseCajon, alto]);
  frente(comp, 'encimera_puerta_' + nombre, c, 'y', 0, x, [basePuerta, baseCajon - junta]);
}

// La balda soporta el aparato y por debajo quedan la caja extraíble del cajón
// y el juego para sus guías.
function frigorificoDeCocina(comp, c) {
  const r = R.FRIGORIFICO;
  const t = T, junta = R.FRENTE.junta;
  const centro = (c.x[0] + c.x[1]) / 2;
  const aLoAncho = (ancho) => [centro - ancho / 2, centro + ancho / 2];
  const paso = aLoAncho(r.hueco.ancho);
  const dentro = [c.y[0], c.y[1] - t];
  const caraFrente = c.y[0] - VUELO;
  const centroZ = c.z[1] - r.marco.alto / 2;
  const apoyo = centroZ - r.alto / 2;
  const balda = [apoyo - t, apoyo];
  if (c.z[1] - apoyo < r.hueco.alto || dentro[1] - caraFrente < r.hueco.fondo) {
    throw new Error('El hueco del Vitrifrigo no alcanza las cotas de empotramiento de R130.');
  }

  panel(comp, 'encimera_frigo_balda', paso, dentro, balda);
  // Angulares continuos: ala horizontal bajo la balda y vertical contra el tabique.
  const { ala, espesor } = r.soporte;
  for (const [k, x, signo] of [[1, paso[0], 1], [2, paso[1], -1]]) {
    const seccion = [[0, 0], [ala, 0], [ala, -espesor], [espesor, -espesor],
      [espesor, -ala], [0, -ala]].map(([dx, dz]) => [x + signo * dx, balda[0] + dz]);
    comp.poner(`perfil_frigo_apoyo${k}`, prismaForma('y', (dentro[0] + dentro[1]) / 2,
      dentro[1] - dentro[0], seccion));
  }

  const frigo = componente('frigorifico', COCINA);
  const x = aLoAncho(r.ancho), z = [apoyo, apoyo + r.alto];
  const trasPuerta = caraFrente + r.puerta;
  bloque(frigo, 'vitrifrigo_cuerpo', x, [trasPuerta, caraFrente + r.fondo], z);
  const puerta = bloque(frigo, 'vitrifrigo_puerta', x, [caraFrente, trasPuerta], z);
  // Tirador embutido en el lado del fregadero y bisagra hacia la vitro.
  const tiradorX = [x[1] - 139, x[1] - 19], tiradorZ = [z[1] - 51, z[1] - 19];
  restar(frigo, puerta, bloque(frigo, 'corte_tirador', tiradorX, [caraFrente - 1, caraFrente + 8], tiradorZ));
  bloque(frigo, 'vitrifrigo_tirador', tiradorX, [caraFrente + 5, caraFrente + 8], tiradorZ);
}

// Los tres cajones tienen la misma cota superior y ruedas sobre el falso suelo.
function cajonEscalon(nombre, c, paso, frenteX) {
  const r = R.FRIGORIFICO.cajon, junta = R.FRENTE.junta;
  const comp = componente('cajon_escalon_' + nombre, COCINA);
  const x = [paso[0] + r.holgura, paso[1] - r.holgura];
  const y = [c.y[0], c.y[0] + r.fondo];
  const abajo = SUELO + r.rueda_diametro;
  const arriba = c.z[1] - R.FRIGORIFICO.marco.alto - T + 1;
  const t = r.tablero;
  if (arriba - abajo <= 2 * t) throw new Error('No hay altura para los cajones-escalón.');
  frente(comp, 'encimera_cajon_' + (nombre === 'frigo' ? 'frigo' : 'escalon_' + nombre), c, 'y', 0,
    frenteX, [SUELO + T + junta / 2, c.z[1] - R.FRIGORIFICO.marco.alto - junta]);
  panel(comp, `escalon_${nombre}_fondo`, x, y, [abajo, abajo + t]);
  panel(comp, `escalon_${nombre}_tapa`, x, y, [arriba - t, arriba]);
  const z = [abajo + t, arriba - t];
  panel(comp, `escalon_${nombre}_costado1`, [x[0], x[0] + t], y, z);
  panel(comp, `escalon_${nombre}_costado2`, [x[1] - t, x[1]], y, z);
  for (const [k, yy] of [[1, y[0]], [2, y[1] - t]])
    panel(comp, `escalon_${nombre}_travesano${k}`, [x[0] + t, x[1] - t], [yy, yy + t], z);
  for (const [i, xx] of [x[0] + r.rueda_margen, x[1] - r.rueda_margen].entries())
    for (const [j, yy] of [y[0] + r.rueda_margen, y[1] - r.rueda_margen].entries())
      comp.poner(`rueda_escalon_${nombre}_${i + 1}_${j + 1}`, cilindroEntre('x', [yy, SUELO + r.rueda_diametro / 2],
        [xx - r.rueda_ancho / 2, xx + r.rueda_ancho / 2], r.rueda_diametro / 2));
}

// Balda y puerta del módulo de la vitro, sobre el cajón-escalón.
function moduloVitro(comp, c, entre) {
  const t = T, junta = R.FRENTE.junta;
  const alto = c.z[0] + t + R.FRIGORIFICO.unidad.alto_compartimento;
  panel(comp, 'encimera_vitro_balda', entre, [c.y[0], c.y[1] - t], [alto, alto + t]);
  frente(comp, 'encimera_puerta_registro_frigo', c, 'y', 0,
    [c.x[0] + junta / 2, c.x[1] - junta / 2],
    [c.z[1] - R.FRIGORIFICO.marco.alto + junta, alto + t - junta / 2]);
  return alto + t + junta / 2;
}

// Abre un hueco en la encimera para el fregadero o la vitro.
function huecoEnTablero(comp, tablero, x, y, z) {
  const herramienta = bloque(comp, 'corte_encimera', x, y, [z[0] - 5, z[1] + 5]);
  restar(comp, tablero, herramienta);
}

// Fregadero embutido: aro, cuba y grifo (R28, R73).
//
// El hueco se abre en el componente de la encimera. hacia va de la pared al
// pasillo.
function fregaderoDeCocina(comp, compEncimera, x, yPared, hacia, cota, tablero) {
  const conf = R.FREGADERO;
  const y = ord(yPared + hacia * conf.pared, yPared + hacia * (conf.pared + conf.fondo));
  huecoEnTablero(compEncimera, tablero, [x[0] + 25, x[1] - 25], [y[0] + 25, y[1] - 25], [cota - 40, cota]);
  bloque(comp, 'fregadero_aro', x, y, [cota, cota + conf.aro]);
  bloque(comp, 'fregadero_cuba', [x[0] + 40, x[1] - 40], [y[0] + 40, y[1] - 40],
    [cota - conf.cuba, cota]);
  const centroX = (x[0] + x[1]) / 2.0;
  // el grifo, del lado de la pared, y el caño hacia el pasillo
  const grifoY = hacia < 0 ? y[1] - 30 : y[0] + 30;
  cilindro(comp, 'fregadero_grifo', [centroX, grifoY], [cota, cota + 260], 18.0);
  bloque(comp, 'fregadero_cano', [centroX - 16, centroX + 16],
    ord(grifoY, grifoY + hacia * 170), [cota + 225, cota + 260]);
}

// Vitroceramica de dos fuegos, atravesada en la encimera (R28).
//
// El lado largo cruza el camion, asi que en el sentido de la marcha solo ocupa
// 300 mm y deja mas encimera libre. xBorde es el canto de la encimera desde
// el que se retranquea.
function vitroceramica(comp, compEncimera, xBorde, yPared, hacia, cota, tablero) {
  const conf = R.VITRO;
  const x = [xBorde + conf.margen, xBorde + conf.margen + conf.ancho];
  const y = ord(yPared + hacia * conf.retranqueo, yPared + hacia * (conf.retranqueo + conf.largo));
  const holgura = conf.holgura_hueco;
  huecoEnTablero(compEncimera, tablero, [x[0] + holgura / 2, x[1] - holgura / 2],
    [y[0] + holgura / 2, y[1] - holgura / 2], [cota - 40, cota]);
  bloque(comp, 'vitro_cristal', x, y, [cota, cota + conf.grueso]);
  const centroX = (x[0] + x[1]) / 2.0;
  for (let k = 0; k < Math.trunc(conf.fuegos); k++) {
    const centroY = yPared + hacia * (conf.retranqueo + conf.largo * (0.28 + 0.44 * k));
    cilindro(comp, `vitro_fuego_${k + 1}`, [centroX, centroY],
      [cota + conf.grueso, cota + conf.grueso + 2], 95.0);
  }
}

// R131: filtro de carbon y reactor UV-C de pie contra la trasera del modulo
// del fregadero, el reactor del lado del baño.
function tratamientoAguaCocina(m) {
  const comp = componente('tratamiento_agua_cocina', COCINA);
  const r = R.TRATAMIENTO_AGUA_COCINA;
  const { reactor, filtro } = r;
  const pared = m.y[1] - T;
  const base = m.z[0] + T + r.sobre_suelo;
  const finReactor = m.x[1] - T - r.margen_costado;
  const inicioReactor = finReactor - reactor.ancho;
  bloque(comp, 'uv8_reactor_steel', [inicioReactor, finReactor], [pared - reactor.fondo, pared],
    [base, base + reactor.alto]);
  const radio = filtro.diametro / 2;
  cilindro(comp, 'uv8_filtro_carbon', [inicioReactor - r.separacion - radio, pared - radio],
    [base, base + filtro.alto], radio);
}

// R140: bandeja HÅLLBAR en el suelo, con dos cubos con tapa en la direccion
// de extraccion. El montaje de IKEA apoya los cubos dentro de la bandeja.
function residuosCocina(m) {
  const h = R.HALLBAR, c = h.cubo;
  const comp = componente('residuos_hallbar', COCINA);
  const x = [m.x[0] + T + h.separacion_costado,
    m.x[0] + T + h.separacion_costado + h.ancho];
  const y = [m.y[0] + h.separacion_frente, m.y[0] + h.separacion_frente + h.fondo];
  const z = m.z[1] - R.FRIGORIFICO.marco.alto + R.FRENTE.junta + T;
  const p = h.perfil;
  bloque(comp, 'hallbar_bandeja', x, y, [z, z + h.base]);
  for (const [k, lado] of [[1, x[0]], [2, x[1] - p]]) {
    bloque(comp, `hallbar_lateral_${k}`, [lado, lado + p], y, [z + h.alto - 25, z + h.alto]);
    for (const [j, extremo] of [[1, y[0]], [2, y[1] - p]]) {
      bloque(comp, `hallbar_montante_${k}_${j}`, [lado, lado + p], [extremo, extremo + p], [z + h.base, z + h.alto]);
    }
    bloque(comp, `hallbar_guia_${k}`, [lado, lado + p], y, [z, z + 10]);
  }
  const cx = (x[0] + x[1]) / 2;
  const espacio = (h.fondo - 2 * c.boca[1]) / 3;
  const zb = z + h.base, zt = zb + c.alto - c.tapa;
  for (let k = 0; k < 2; k++) {
    const cy = y[0] + espacio * (k + 1) + c.boca[1] * (k + 0.5);
    const seccion = (centro, abajo, arriba) => [
      [centro - abajo / 2, zb], [centro + abajo / 2, zb],
      [centro + arriba / 2, zt], [centro - arriba / 2, zt],
    ];
    const ancho = prismaForma('y', cy, c.boca[1], seccion(cx, c.base[0], c.boca[0]));
    const fondo = prismaForma('x', cx, c.boca[0], seccion(cy, c.base[1], c.boca[1]));
    comp.poner(`hallbar_cubo_${k + 1}`, ancho.intersect(fondo));
    bloque(comp, `hallbar_tapa_${k + 1}`, [cx - c.boca[0] / 2, cx + c.boca[0] / 2],
      [cy - c.boca[1] / 2, cy + c.boca[1] / 2], [zt, zb + c.alto]);
  }
  resumen.residuos_hallbar = comp.cuerpos.length;
}

// Encimera de la trasera al baño, con el frigorífico entre la vitro y el fregadero.
//
// R79, R95 y R84: la carcasa va del suelo al tablero, con el fondo de la
// regla menos lo que vuela el tablero. El fregadero va junto al baño y la
// vitro junto a la trasera (R28).
export function cocina() {
  const enc = R.ENCIMERA;
  const fin = BANO.x[0];
  const y = [COSTADO_COCINA - (enc.fondo - enc.vuelo), COSTADO_COCINA];
  const z = [SUELO, COTA_ENCIMERA - enc.tablero];
  const f = R.FREGADERO;
  const centro = (TRASERA + fin) / 2;
  const anchoFrigo = R.FRIGORIFICO.marco.ancho + 2 * R.FRENTE.junta;
  // Se conserva la cara interior del antiguo costado del fregadero.
  const limiteAnterior = centro + anchoFrigo / 2;
  const tabique = R.TABIQUE_COCINA;
  const finHueco = limiteAnterior + T - tabique;
  const inicioHueco = finHueco - R.FRIGORIFICO.hueco.ancho;
  const centroFrigo = (inicioHueco + finHueco) / 2;
  const mFrigo = { x: [centroFrigo - anchoFrigo / 2, centroFrigo + anchoFrigo / 2], y, z };
  // Los frentes laterales cubren íntegramente los cantos de los tabiques.
  const mediaJunta = R.FRENTE.junta / 2;
  const mVitro = { x: [TRASERA, inicioHueco + mediaJunta], y, z };
  const mFregadero = { x: [finHueco - mediaJunta, fin], y, z };
  const comp = componente('encimera', COCINA);
  const dentro = [y[0], y[1] - T];
  const entre = [TRASERA + T, fin - T];
  panel(comp, 'encimera_vitro_trasera', [TRASERA, fin], [dentro[1], y[1]], z);
  panel(comp, 'encimera_costado1', [TRASERA, entre[0]], dentro, z);
  panel(comp, 'encimera_costado2', [entre[1], fin], dentro, z);
  panel(comp, 'encimera_tabique_vitro', [inicioHueco - tabique, inicioHueco], dentro, z);
  panel(comp, 'encimera_tabique_fregadero', [finHueco, finHueco + tabique], dentro, z);
  const tablero = panel(comp, 'encimera_tablero', [TRASERA, fin], [y[0] - enc.vuelo, y[1]],
    [z[1], COTA_ENCIMERA]);
  fregaderoDeCocina(componente('fregadero', COCINA), comp,
    [fin - f.margen - f.ancho, fin - f.margen], COSTADO_COCINA, -1.0, COTA_ENCIMERA, tablero);
  vitroceramica(componente('vitroceramica', COCINA), comp,
    TRASERA, COSTADO_COCINA, -1.0, COTA_ENCIMERA, tablero);
  frigorificoDeCocina(comp, mFrigo);
  const pasoVitro = [entre[0], inicioHueco - tabique];
  const pasoFrigo = [inicioHueco, finHueco];
  const pasoFregadero = [finHueco + tabique, entre[1]];
  const frenteLateral = m => [m.x[0] + mediaJunta, m.x[1] - mediaJunta];
  cajonEscalon('vitro', mVitro, pasoVitro, frenteLateral(mVitro));
  cajonEscalon('frigo', mFrigo, pasoFrigo, [inicioHueco + R.FRENTE.junta, finHueco - R.FRENTE.junta]);
  cajonEscalon('fregadero', mFregadero, pasoFregadero, frenteLateral(mFregadero));
  const baseFregadero = z[1] - R.FRIGORIFICO.marco.alto + R.FRENTE.junta;
  panel(comp, 'encimera_fregadero_balda_inferior', pasoFregadero, dentro,
    [baseFregadero, baseFregadero + T]);
  const basePuertaVitro = moduloVitro(comp, mVitro, [entre[0], inicioHueco - tabique]);
  frentesDeEncimera(comp, 'vitro', mVitro, basePuertaVitro);
  frentesDeEncimera(comp, 'fregadero', mFregadero, baseFregadero);
  const interiorFregadero = { ...mFregadero, x: [limiteAnterior, fin] };
  tratamientoAguaCocina(interiorFregadero);
  residuosCocina(interiorFregadero);
  resumen.encimera = comp.cuerpos.length;

  // R86: los altos, de la trasera al baño, de tablero de 20 por el horno.
  // La bahia del baño es la seccion del microondas (R152); las otras tres
  // son iguales entre si y llevan pared entre cada dos puertas (R151).
  const seccionMicro = R.ALTO_COCINA.espesor + R.MICROONDAS.ancho
    + 2 * R.MICROONDAS.margen + R.PARED_ENTRE_PUERTAS / 2;
  const restoAltos = (fin - TRASERA - seccionMicro) / (R.FRENTE.bahias_altos - 1);
  const anchosAltos = Array.from({ length: R.FRENTE.bahias_altos - 1 }, () => restoAltos);
  anchosAltos.push(seccionMicro);
  altoDePared('altos_cocina', COCINA,
    { x: [TRASERA, fin], y: [COSTADO_COCINA - R.ALTO_COCINA_FONDO, COSTADO_COCINA],
      z: [R.ALTOS_BAJO_COCINA, ALTO] },
    { trasera: ['y', 1], t: R.ALTO_COCINA.espesor, anchos: anchosAltos });

  // R152: el microondas va dentro de su seccion, junto al baño, sin empotrar.
  const micro = componente('microondas', COCINA);
  const zMicro = R.ALTOS_BAJO_COCINA + R.ALTO_COCINA.espesor;
  const xMicroFin = fin - R.ALTO_COCINA.espesor - R.MICROONDAS.margen;
  const yMicro = COSTADO_COCINA - R.ALTO_COCINA_FONDO + R.MICROONDAS.puerta;
  bloque(micro, 'microondas',
    [xMicroFin - R.MICROONDAS.ancho, xMicroFin],
    [yMicro, yMicro + R.MICROONDAS.fondo],
    [zMicro, zMicro + R.MICROONDAS.alto]);
  resumen.microondas = micro.cuerpos.length;
}
