// La cocina: encimera con sus altos, fregadero, vitro y frigorifico (R28).
import * as R from '../reglas.js';
import {
  prisma as prismaForma, ord, COCINA,
} from '../../modelo/geo.js';
import {
  componente, bloque, cilindro, restar, panel, frente, altoDePared, anillo, cortarMuro, COTA_ENCIMERA, ALTO, ESPESOR, SUELO, TRASERA, COSTADO_COCINA, VUELO,
} from './utiles.js';
import { BANO } from './bano.js';
import { resumen } from './contexto.js';

// ----------------------------------------------------------------- cocina
// Los módulos laterales llevan un frente de cajón arriba y una puerta debajo (R26).
function frentesDeEncimera(comp, nombre, c, basePuerta) {
  const { junta, alto_cajon } = R.FRENTE;
  const x = [c.x[0] + junta / 2, c.x[1] - junta / 2];
  const alto = c.z[1] - ESPESOR;
  const baseCajon = alto - alto_cajon;
  frente(comp, 'encimera_cajon_' + nombre, c, 'y', 0, x, [baseCajon, alto]);
  frente(comp, 'encimera_puerta_' + nombre, c, 'y', 0, x, [basePuerta, baseCajon - junta]);
}

// El remate superior comparte el plano de los frentes. La balda soporta el aparato
// y por debajo quedan la caja extraíble del cajón y el juego para sus guías.
function frigorificoDeCocina(comp, c) {
  const r = R.FRIGORIFICO;
  const t = ESPESOR, junta = R.FRENTE.junta;
  const centro = (c.x[0] + c.x[1]) / 2;
  const aLoAncho = (ancho) => [centro - ancho / 2, centro + ancho / 2];
  const paso = aLoAncho(r.hueco.ancho);
  const dentro = [c.y[0], c.y[1] - t];
  const caraFrente = c.y[0] - VUELO;
  const centroZ = c.z[1] - r.marco.alto / 2;
  const apoyo = centroZ - r.alto / 2;
  const sueloCajon = c.z[0] + t;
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
  const altoRemate = (r.marco.alto - r.alto - 2) / 2;
  bloque(frigo, 'vitrifrigo_marco_arriba', aLoAncho(r.marco.ancho),
    [caraFrente, c.y[0]], [c.z[1] - altoRemate, c.z[1]]);

  const cajon = componente('cajon_frigorifico', COCINA);
  const cajaX = [paso[0] + r.cajon.guia, paso[1] - r.cajon.guia];
  const cajaY = [dentro[0], dentro[0] + r.cajon.fondo];
  const cajaZ = [sueloCajon + junta, balda[0] - r.soporte.espesor - junta];
  if (cajaZ[1] <= cajaZ[0] + r.cajon.tablero) throw new Error('No hay altura para el cajón del frigorífico.');
  frente(cajon, 'encimera_cajon_frigo', c, 'y', 0, aLoAncho(r.hueco.ancho - 2 * junta),
    [sueloCajon + junta / 2, c.z[1] - r.marco.alto - junta]);
  const tc = r.cajon.tablero;
  panel(cajon, 'cajon_frigo_fondo', cajaX, cajaY, [cajaZ[0], cajaZ[0] + tc]);
  const paredZ = [cajaZ[0] + tc, cajaZ[1]];
  panel(cajon, 'cajon_frigo_costado1', [cajaX[0], cajaX[0] + tc], cajaY, paredZ);
  panel(cajon, 'cajon_frigo_costado2', [cajaX[1] - tc, cajaX[1]], cajaY, paredZ);
  const entre = [cajaX[0] + tc, cajaX[1] - tc];
  panel(cajon, 'cajon_frigo_frontal', entre, [cajaY[0], cajaY[0] + tc], paredZ);
  panel(cajon, 'cajon_frigo_trasera', entre, [cajaY[1] - tc, cajaY[1]], paredZ);
}

// El compartimento remoto lleva un registro por el pasillo y ventila por el costado.
function unidadFrigorifico(comp, c, entre) {
  const { unidad: u, rejilla: r } = R.FRIGORIFICO;
  const t = ESPESOR, junta = R.FRENTE.junta;
  const base = c.z[0] + t;
  const alto = base + u.alto_compartimento;
  const centro = TRASERA + u.centro_desde_trasera;
  const trasera = c.y[1] - t;
  panel(comp, 'encimera_frigo_remoto_balda', entre, [c.y[0], trasera], [alto, alto + t]);
  frente(comp, 'encimera_puerta_registro_frigo', c, 'y', 0,
    [c.x[0] + junta / 2, c.x[1] - junta / 2], [base, alto + t - junta / 2]);

  const motor = componente('unidad_frigorifico', COCINA);
  const fondo = trasera - u.holgura_pared;
  bloque(motor, 'vitrifrigo_unidad_remota', [centro - u.ancho / 2, centro + u.ancho / 2],
    [fondo - u.fondo, fondo], [base, base + u.alto]);

  const rejillas = componente('rejillas_frigorifico', COCINA);
  const exterior = c.y[1] + R.MURO.panel + R.MURO.aislamiento;
  const pasoCamisa = r.paso + 2 * r.camisa;
  const pasoLamas = r.paso / (r.lamas + 1);
  for (const [k, altura] of r.centros_z.entries()) {
    const cx = centro + (k === 0 ? -r.separacion_x : r.separacion_x);
    const cz = base + altura;
    const x = [cx - pasoCamisa / 2, cx + pasoCamisa / 2];
    const z = [cz - pasoCamisa / 2, cz + pasoCamisa / 2];
    const nombre = k === 0 ? 'rejilla_frigo_entrada' : 'rejilla_frigo_salida';
    cortarMuro(x, [c.y[1] - 1, exterior + 1], z);
    const tapa = comp.cuerpo('encimera_vitro_trasera');
    restar(comp, tapa, bloque(comp, 'corte_rejilla', x, [trasera - 1, c.y[1] + 1], z));
    const centroRejilla = [cx, cz];
    const paso = [r.paso, r.paso];
    const camisa = [pasoCamisa, pasoCamisa];
    const marco = [pasoCamisa + 2 * r.borde, pasoCamisa + 2 * r.borde];
    anillo(rejillas, nombre + '_camisa', 'y', 'x', centroRejilla, camisa, paso, [trasera, exterior]);
    anillo(rejillas, nombre + '_marco', 'y', 'x', centroRejilla, marco, paso, [exterior, exterior + r.grueso]);
    for (let lama = 0; lama < r.lamas; lama++) {
      const abajo = cz - r.paso / 2 + (lama + 1) * pasoLamas - r.grueso / 2;
      bloque(rejillas, nombre + '_lama_' + (lama + 1), [cx - r.paso / 2, cx + r.paso / 2],
        [exterior, exterior + r.grueso], [abajo, abajo + r.grueso]);
    }
    // Malla de protección en dos planos, detrás de las lamas (manual Vitrifrigo).
    const { luz, hilo } = r.malla;
    const intervalos = Math.ceil((r.paso + hilo) / (luz + hilo));
    const pasoMalla = r.paso / intervalos;
    for (let i = 1; i < intervalos; i++) {
      const dx = cx - r.paso / 2 + i * pasoMalla;
      const dz = cz - r.paso / 2 + i * pasoMalla;
      bloque(rejillas, `${nombre}_malla_vertical_${i}`, [dx - hilo / 2, dx + hilo / 2],
        [exterior - 2 * hilo, exterior - hilo], [cz - r.paso / 2, cz + r.paso / 2]);
      bloque(rejillas, `${nombre}_malla_horizontal_${i}`, [cx - r.paso / 2, cx + r.paso / 2],
        [exterior - hilo, exterior], [dz - hilo / 2, dz + hilo / 2]);
    }
  }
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
  const pared = m.y[1] - ESPESOR;
  const base = m.z[0] + ESPESOR + r.sobre_suelo;
  const finReactor = m.x[1] - ESPESOR - r.margen_costado;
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
  const x = [m.x[0] + ESPESOR + h.separacion_costado,
    m.x[0] + ESPESOR + h.separacion_costado + h.ancho];
  const y = [m.y[0] + h.separacion_frente, m.y[0] + h.separacion_frente + h.fondo];
  const z = m.z[0] + ESPESOR;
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
  const finHueco = limiteAnterior + ESPESOR - tabique;
  const inicioHueco = finHueco - R.FRIGORIFICO.hueco.ancho;
  const centroFrigo = (inicioHueco + finHueco) / 2;
  const mFrigo = { x: [centroFrigo - anchoFrigo / 2, centroFrigo + anchoFrigo / 2], y, z };
  // Los frentes laterales cubren íntegramente los cantos de los tabiques.
  const mediaJunta = R.FRENTE.junta / 2;
  const mVitro = { x: [TRASERA, inicioHueco + mediaJunta], y, z };
  const mFregadero = { x: [finHueco - mediaJunta, fin], y, z };
  const comp = componente('encimera', COCINA);
  const dentro = [y[0], y[1] - ESPESOR];
  const entre = [TRASERA + ESPESOR, fin - ESPESOR];
  panel(comp, 'encimera_vitro_trasera', [TRASERA, fin], [dentro[1], y[1]], z);
  panel(comp, 'encimera_costado1', [TRASERA, entre[0]], dentro, z);
  panel(comp, 'encimera_costado2', [entre[1], fin], dentro, z);
  panel(comp, 'encimera_suelo', entre, dentro, [z[0], z[0] + ESPESOR]);
  panel(comp, 'encimera_tabique_vitro', [inicioHueco - tabique, inicioHueco], dentro, [z[0] + ESPESOR, z[1]]);
  panel(comp, 'encimera_tabique_fregadero', [finHueco, finHueco + tabique], dentro, [z[0] + ESPESOR, z[1]]);
  const tablero = panel(comp, 'encimera_tablero', [TRASERA, fin], [y[0] - enc.vuelo, y[1]],
    [z[1], COTA_ENCIMERA]);
  fregaderoDeCocina(componente('fregadero', COCINA), comp,
    [fin - f.margen - f.ancho, fin - f.margen], COSTADO_COCINA, -1.0, COTA_ENCIMERA, tablero);
  vitroceramica(componente('vitroceramica', COCINA), comp,
    TRASERA, COSTADO_COCINA, -1.0, COTA_ENCIMERA, tablero);
  frigorificoDeCocina(comp, mFrigo);
  const basePuertaVitro = unidadFrigorifico(comp, mVitro, [entre[0], inicioHueco - tabique]);
  frentesDeEncimera(comp, 'vitro', mVitro, basePuertaVitro);
  frentesDeEncimera(comp, 'fregadero', mFregadero, SUELO + ESPESOR);
  const interiorFregadero = { ...mFregadero, x: [limiteAnterior, fin] };
  tratamientoAguaCocina(interiorFregadero);
  residuosCocina(interiorFregadero);
  resumen.encimera = comp.cuerpos.length;

  // R86: los altos, de la trasera al baño, de tablero de 20 por el horno
  altoDePared('altos_cocina', COCINA,
    { x: [TRASERA, fin], y: [COSTADO_COCINA - R.ALTO_COCINA_FONDO, COSTADO_COCINA],
      z: [R.ALTOS_BAJO_COCINA, ALTO] },
    { trasera: ['y', 1], t: R.ALTO_COCINA.espesor });
}
