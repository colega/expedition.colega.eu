// Carpinteria del interior de la caja, agrupada por mueble.
//
// Cada mueble sale como un componente propio, asi que en el visor se puede
// ocultar como una unidad. Las cotas salen del reglas.js y van en el
// marco del modelo: x hacia la cabina, y hacia el costado de la cocina y z
// desde el suelo interior de la caja.
//
// De la trasera a la cabina:
//   - costado de la cocina: encimera con sus altos, baño y colchoneta de los
//     perros
//   - costado de la puerta: sofa en L con la mesa, aparador, puerta de la caja
//     y almohadas
//   - contra la cabina, la cama atravesada, con sus altos en U
import * as R from './reglas.js';
import {
  COCINA, COMEDOR, DORMITORIO, GARAJE, BANO as RUTA_BANO, INTERIOR,
  caja as cajaForma, cilindro as cilindroForma, placa as placaForma,
  cilindroEntre, prisma as prismaForma, envolvente, muros, ord, redondear,
} from '../modelo/geo.js';

const ALTO = R.ALTO_INTERIOR;
const ESPESOR = R.ESPESOR;
const SUELO = R.PISO;                      // R3: donde posan los muebles
const { TRASERA, FRONTAL, COSTADO_PUERTA, COSTADO_COCINA } = R;
const VUELO = R.FRENTE.vuelo;

// ------------------------------------------------------------------- planta
// R84: la carcasa de la encimera acaba donde empieza su tablero
export const COTA_ENCIMERA = SUELO + R.ENCIMERA.hueco + R.ENCIMERA.tablero;
const CAMA_PIES = R.CAMA_PIES;

// Cotas locales del baño (R32). Al montarlo, x se refleja alrededor del
// centro del baño para situar la ducha junto a la cama. HACIA va de la pared
// de la caja al pasillo, y s mide esa distancia desde la pared.
const BANO = R.BANO;
const BANO_T = BANO.espesor;
const BANO_CARA_PASILLO = R.TABIQUE_PASILLO.exterior;
const HACIA = -1;
const BANO_DENTRO = {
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
const DG_PLATO_X = [BANO_DENTRO.x[0], BANO_DENTRO.x[0] + DG.ancho];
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

// R93: las ventanas, cada una centrada en lo suyo y rematando con las de su
// costado
const DINTEL = { 'ancho+': R.dintelVentanas(R.ALTOS_BAJO_COCINA),
  'ancho-': R.dintelVentanas(R.ALTOS_BAJO_COMEDOR) };
const CENTRO_VENTANA = {
  ventana_cocina: (TRASERA + BANO.x[0]) / 2.0,
  // R93: las caras interiores del tabique de cocina y el cierre de la ducha.
  ventana_bano: BANO.x[0] + BANO.x[1] - (BANO_DENTRO.x[1] + DG_PLATO_X[1] + R.HPL.cara) / 2,
  ventana_perros: (CAMA_PIES + FRONTAL) / 2.0,
  ventana_comedor: (TRASERA + R.SOFA.fin_x) / 2.0,
  ventana_almohadas: R.VENTANA_ALMOHADAS_X,
};

// el modelo sobre el que se trabaja, y lo que se apunta de cada mueble
let M = null;
let resumen = {};

// --------------------------------------------------------------- primitivas
const componente = (nombre, ruta) => M.nuevo(ruta, nombre);

function bloque(comp, nombre, x, y, z) {
  const forma = cajaForma(x, y, z);
  return forma ? comp.poner(nombre, forma) : null;
}

// Cilindro vertical. centro es [x, y] y la base va en z = alto[0].
function cilindro(comp, nombre, centro, alto, radio) {
  return comp.poner(nombre, cilindroForma(centro, alto, radio));
}

// Corta un cuerpo con otro del mismo componente, que se gasta en el corte.
function restar(comp, objetivo, herramienta) {
  comp.quitar(herramienta);
  return comp.restar(objetivo, herramienta.forma);
}

// Une un cuerpo con otro del mismo componente, que desaparece en la union.
function unir(comp, objetivo, herramienta) {
  comp.quitar(herramienta);
  return comp.unir(objetivo, herramienta.forma);
}

// Extruye una seccion [[a, z], ...] por un eje horizontal, centrada en centro.
// Sirve para piezas que no son cajas, como el respaldo trapezoidal del sofa.
function prisma(comp, nombre, eje, centro, longitud, seccion) {
  return comp.poner(nombre, prismaForma(eje, centro, longitud, seccion));
}

function apuntar(comp, nombre, espesor, ancho, largo) {
  const r1 = (v) => Math.round(v * 10) / 10;
  M.despiece.push({ ruta: comp.clave, mueble: comp.nombre, pieza: nombre, espesor: r1(espesor),
    largo: r1(largo), ancho: r1(ancho), area_m2: Math.round(largo * ancho / 1e3) / 1e3 });
}

const tres = (x, y, z) => [x[1] - x[0], y[1] - y[0], z[1] - z[0]].sort((a, b) => a - b);

// Un tablero: un bloque que ademas va al despiece.
function panel(comp, nombre, x, y, z) {
  const cuerpo = bloque(comp, nombre, x, y, z);
  if (cuerpo) apuntar(comp, nombre, ...tres(x, y, z));
  return cuerpo;
}

// Extruye un contorno en planta entre dos cotas (R69).
//
// El despiece la cuenta por su rectangulo envolvente, que es la plancha de la
// que sale. Si se pliega, hay que darle el desarrollo a mano.
function placa(comp, nombre, contorno, z, despiece = null) {
  const cuerpo = comp.poner(nombre, placaForma(contorno, z));
  if (despiece === null) {
    const xs = contorno.map((p) => p[0]);
    const ys = contorno.map((p) => p[1]);
    apuntar(comp, nombre, ...tres([Math.min(...xs), Math.max(...xs)],
      [Math.min(...ys), Math.max(...ys)], z));
  } else {
    apuntar(comp, nombre, ...despiece);
  }
  return cuerpo;
}

function envolventeDe(cajas) {
  const salida = {};
  for (const eje of ['x', 'y', 'z']) {
    salida[eje] = [Math.min(...cajas.map((c) => c[eje][0])), Math.max(...cajas.map((c) => c[eje][1]))];
  }
  return salida;
}

// Cota de una pared del mueble y el sentido que apunta hacia dentro.
function cara(c, [eje, lado]) {
  return [c[eje][lado], lado === 1 ? -1.0 : 1.0];
}

// Cara que da a la pared mas cercana: ahi va la trasera del mueble.
//
// Cuando dos caras estan a la misma distancia gana la primera de la lista,
// que no tiene por que ser la que interesa. Con forzada se dice cual es la
// trasera y se acaba la discusion.
function caraTrasera(c, forzada = null) {
  if (forzada) return forzada;
  const distancias = [
    [['x', 0], c.x[0] - TRASERA],
    [['x', 1], FRONTAL - c.x[1]],
    [['y', 0], c.y[0] - COSTADO_PUERTA],
    [['y', 1], COSTADO_COCINA - c.y[1]],
  ];
  let mejor = distancias[0];
  for (const d of distancias) if (d[1] < mejor[1]) mejor = d;
  return mejor[0];
}

const otroEje = (eje) => (eje === 'x' ? 'y' : 'x');

// Arma {x, y, z} a partir de los tramos de un eje, del otro horizontal y de z.
const ejes = (eje, a, otro, b, z) => ({ [eje]: a, [otro]: b, z });

// ------------------------------------------------------------ carpinteria
// Caja de paneles con el frente abierto, la trasera contra la pared.
//
// reborde es lo que los costados suben por encima del techo (R100). Con
// delantera el frente se cierra con una tapa como la trasera (R101).
// inicioCostados da la cota inferior de los costados que se acortan (R127).
function carcasa(comp, nombre, c, { t = ESPESOR, trasera = null, reborde = 0.0,
  delantera = false, inicioCostados = [], conTecho = true, recorteTrasera = [0, 0] } = {}) {
  const [eje, lado] = caraTrasera(c, trasera);
  const otro = otroEje(eje);
  let tras, dentro;
  if (lado === 0) {
    tras = [c[eje][0], c[eje][0] + t]; dentro = [c[eje][0] + t, c[eje][1]];
  } else {
    tras = [c[eje][1] - t, c[eje][1]]; dentro = [c[eje][0], c[eje][1] - t];
  }
  let e = ejes(eje, tras, otro, [c[otro][0] + recorteTrasera[0], c[otro][1] - recorteTrasera[1]], c.z);
  panel(comp, nombre + '_trasera', e.x, e.y, e.z);
  if (delantera) {
    const delante = lado === 0 ? [dentro[1] - t, dentro[1]] : [dentro[0], dentro[0] + t];
    dentro = lado === 0 ? [dentro[0], dentro[1] - t] : [dentro[0] + t, dentro[1]];
    e = ejes(eje, delante, otro, c[otro], c.z);
    panel(comp, nombre + '_delantera', e.x, e.y, e.z);
  }
  [c[otro][0], c[otro][1] - t].forEach((extremo, k) => {
    const fondoCostado = recorteTrasera[k] ? [dentro[0] + R.PERFIL_CAMA, dentro[1] - (R.PERFIL_CAMA - t)] : dentro;
    e = ejes(eje, fondoCostado, otro, [extremo, extremo + t], [inicioCostados[k] ?? c.z[0], c.z[1] + reborde]);
    panel(comp, `${nombre}_costado${k + 1}`, e.x, e.y, e.z);
  });
  const entre = [c[otro][0] + t, c[otro][1] - t];
  e = ejes(eje, dentro, otro, entre, [c.z[0], c.z[0] + t]);
  panel(comp, nombre + '_suelo', e.x, e.y, e.z);
  if (conTecho) {
    e = ejes(eje, dentro, otro, entre, [c.z[1] - t, c.z[1]]);
    panel(comp, nombre + '_techo', e.x, e.y, e.z);
  }
}

const cerca = (a, b, tol = 1e-3) => Math.abs(a - b) < tol;
const mismoPunto = (p, q) => cerca(p.x, q.x) && cerca(p.y, q.y) && cerca(p.z, q.z);
const esArista = (e, [p, q]) => (mismoPunto(e.startPoint, p) && mismoPunto(e.endPoint, q))
  || (mismoPunto(e.startPoint, q) && mismoPunto(e.endPoint, p));

// Redondea el canto de arriba de la punta de cada costado (R100).
//
// La punta es la que queda mas lejos de la trasera, o sea la del paso.
function redondearPunta(comp, nombre, radio) {
  const tb = envolvente(comp.cuerpo(nombre + '_trasera').forma);
  for (const k of [1, 2]) {
    const cuerpo = comp.cuerpo(`${nombre}_costado${k}`);
    const bb = envolvente(cuerpo.forma);
    const luces = { x: bb.x[1] - bb.x[0], y: bb.y[1] - bb.y[0] };
    const largo = luces.x >= luces.y ? 'x' : 'y';  // el eje que va de la pared al paso
    const trasera = (tb[largo][0] + tb[largo][1]) / 2.0;
    const corta = Math.min(luces.x, luces.y);
    let mejor = null, lejos = -1.0;
    for (const arista of cuerpo.forma.edges) {
      const a = arista.startPoint, b = arista.endPoint;
      // solo los cantos cortos de la cara de arriba, los del espesor
      if (Math.abs(a.z - bb.z[1]) > 1e-3 || Math.abs(b.z - bb.z[1]) > 1e-3
          || a.sub(b).Length > corta + 1e-3) continue;
      const d = Math.abs((a[largo] + b[largo]) / 2.0 - trasera);
      if (d > lejos) { mejor = [a, b]; lejos = d; }
    }
    redondear(cuerpo, radio, (e) => esArista(e, mejor));
  }
}

function estante(comp, nombre, c, cotas, trasera = null) {
  const [eje, lado] = caraTrasera(c, trasera);
  const otro = otroEje(eje);
  const dentro = lado === 0 ? [c[eje][0] + ESPESOR, c[eje][1]] : [c[eje][0], c[eje][1] - ESPESOR];
  const entre = [c[otro][0] + ESPESOR, c[otro][1] - ESPESOR];
  cotas.forEach((z, k) => {
    const e = ejes(eje, dentro, otro, entre, [z, z + ESPESOR]);
    panel(comp, `${nombre}_estante${k + 1}`, e.x, e.y, e.z);
  });
}

// El garaje bajo la cama (R7): fondo y cuatro paredes. La tapa es la base del
// colchon, que es del dormitorio (R118).
//
// La pared de los pies, la frontal, sube hasta `pies`. c.z[1] es la cara de
// arriba de la base del colchon. Las otras tres paredes llegan hasta la estructura.
function cajaGaraje(comp, nombre, c, pies, t = ESPESOR) {
  panel(comp, nombre + '_fondo', c.x, c.y, [c.z[0], c.z[0] + t]);
  const dentroZ = [c.z[0] + t, R.BAJO_ESTRUCTURA_CAMA];
  panel(comp, nombre + '_frontal', [c.x[0], c.x[0] + t], c.y, [dentroZ[0], pies]);
  panel(comp, nombre + '_trasera', [c.x[1] - t, c.x[1]], c.y, dentroZ);
  const dentroX = [c.x[0] + t, c.x[1] - t];
  panel(comp, nombre + '_costado1', dentroX, [c.y[0], c.y[0] + t], dentroZ);
  panel(comp, nombre + '_costado2', dentroX, [c.y[1] - t, c.y[1]], dentroZ);
}

// Puerta o cajon: panel que sobresale del frente del mueble.
function frente(comp, nombre, c, eje, lado, rango, z) {
  const cara_ = lado === 1 ? c[eje][1] : c[eje][0];
  const signo = lado === 1 ? 1 : -1;
  const e = ejes(eje, ord(cara_, cara_ + signo * VUELO), otroEje(eje), rango, z);
  return panel(comp, nombre, e.x, e.y, e.z);
}

// Tapas y puertas de un mueble, en la cara que da a la habitacion (R26).
//
// La cara de servicio es la contraria a la trasera, que es la que toca la
// pared. bahias parte el frente a lo ancho y bandas a lo alto.
function frentes(comp, nombre, c, { bahias = 1, bandas = null, t = ESPESOR, trasera = null } = {}) {
  const [eje, ladoTrasera] = caraTrasera(c, trasera);
  const lado = ladoTrasera === 1 ? 0 : 1;
  const otro = otroEje(eje);
  const junta = R.FRENTE.junta;
  bandas = bandas || [[c.z[0] + t, c.z[1] - t]];
  const paso = (c[otro][1] - c[otro][0]) / bahias;
  bandas.forEach((banda, i) => {
    for (let k = 0; k < bahias; k++) {
      const rango = [c[otro][0] + paso * k + junta / 2, c[otro][0] + paso * (k + 1) - junta / 2];
      const etiqueta = bandas.length === 1 ? `${nombre}_puerta_${k + 1}` : `${nombre}_tapa_${i + 1}_${k + 1}`;
      frente(comp, etiqueta, c, eje, lado, rango, banda);
    }
  });
}

// Un mueble de una pieza: carcasa, estantes y puertas.
function mueble(nombre, ruta, c, { trasera = null, puertas = false, bahias = null,
  estantes = [], bandas = null, reborde = null, delantera = false, inicioCostados = [] } = {}) {
  const comp = componente(nombre, ruta);
  carcasa(comp, nombre, c, { trasera, reborde: reborde ? reborde.alto : 0.0, delantera, inicioCostados });
  if (reborde) redondearPunta(comp, nombre, reborde.radio);
  const alto = c.z[1] - c.z[0];
  const cotas = estantes.map((f) => c.z[0] + alto * f);
  if (cotas.length) estante(comp, nombre, c, cotas, trasera);
  if (puertas) {
    frentes(comp, nombre, c, { trasera, bandas, bahias: Math.trunc(bahias || R.FRENTE.bahias_altos) });
  }
  resumen[nombre] = comp.cuerpos.length;
  return comp;
}

// Un alto contra la pared, con sus puertas (R80).
function altoDePared(nombre, ruta, c, { trasera = null, t = ESPESOR } = {}) {
  const comp = componente(nombre, ruta);
  carcasa(comp, nombre, c, { t, trasera });
  frentes(comp, nombre, c, { trasera, t, bahias: Math.trunc(R.FRENTE.bahias_altos) });
  resumen[nombre] = comp.cuerpos.length;
  return comp;
}

// Suelo elevado: tablero, cerco perimetral y travesaños (R3).
function plataforma(comp, nombre, c) {
  const t = ESPESOR;
  const tablero = [c.z[1] - t, c.z[1]];
  const cerco = [c.z[0], tablero[0]];
  panel(comp, nombre + '_tablero', c.x, c.y, tablero);
  panel(comp, nombre + '_cerco_x0', [c.x[0], c.x[0] + t], c.y, cerco);
  panel(comp, nombre + '_cerco_x1', [c.x[1] - t, c.x[1]], c.y, cerco);
  for (const [lado, banda] of [[0, [c.y[0], c.y[0] + t]], [1, [c.y[1] - t, c.y[1]]]]) {
    panel(comp, `${nombre}_cerco_y${lado}`, [c.x[0] + t, c.x[1] - t], banda, cerco);
  }
  const largo = c.x[1] - c.x[0] - 2 * t;
  const huecos = Math.max(1, Math.trunc(largo / R.SUELO_ELEVADO.travesanos + 0.999));
  for (let k = 1; k < huecos; k++) {
    const centro = c.x[0] + t + (largo / huecos) * k;
    panel(comp, `${nombre}_travesano${k}`, [centro - t / 2, centro + t / 2],
      [c.y[0] + t, c.y[1] - t], cerco);
  }
}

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

// El marco comparte el plano de los frentes. La balda soporta el aparato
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

  panel(comp, 'encimera_frigo_trasera', c.x, [dentro[1], c.y[1]], c.z);
  panel(comp, 'encimera_frigo_costado1', [c.x[0], paso[0]], dentro, c.z);
  panel(comp, 'encimera_frigo_costado2', [paso[1], c.x[1]], dentro, c.z);
  panel(comp, 'encimera_frigo_suelo', paso, dentro, [c.z[0], sueloCajon]);
  panel(comp, 'encimera_frigo_balda', paso, dentro, balda);

  const frigo = componente('frigorifico', COCINA);
  const x = aLoAncho(r.ancho), z = [apoyo, apoyo + r.alto];
  const trasPuerta = caraFrente + r.puerta;
  bloque(frigo, 'vitrifrigo_cuerpo', x, [trasPuerta, caraFrente + r.fondo], z);
  const puerta = bloque(frigo, 'vitrifrigo_puerta', x, [caraFrente, trasPuerta], z);
  // Tirador embutido en el lado del fregadero y bisagra hacia la vitro.
  const tiradorX = [x[1] - 139, x[1] - 19], tiradorZ = [z[1] - 51, z[1] - 19];
  restar(frigo, puerta, bloque(frigo, 'corte_tirador', tiradorX, [caraFrente - 1, caraFrente + 8], tiradorZ));
  bloque(frigo, 'vitrifrigo_tirador', tiradorX, [caraFrente + 5, caraFrente + 8], tiradorZ);
  anillo(frigo, 'vitrifrigo_marco', 'y', 'x', [centro, centroZ],
    [r.marco.alto, r.marco.ancho], [r.alto + 2, r.ancho + 2], [caraFrente, c.y[0]]);

  const cajon = componente('cajon_frigorifico', COCINA);
  const cajaX = [paso[0] + r.cajon.guia, paso[1] - r.cajon.guia];
  const cajaY = [dentro[0], dentro[0] + r.cajon.fondo];
  const cajaZ = [sueloCajon + junta, balda[0] - junta];
  frente(cajon, 'encimera_cajon_frigo', c, 'y', 0, aLoAncho(r.marco.ancho),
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
function unidadFrigorifico(comp, c) {
  const { unidad: u, rejilla: r } = R.FRIGORIFICO;
  const t = ESPESOR, junta = R.FRENTE.junta;
  const base = c.z[0] + t;
  const alto = base + u.alto_compartimento;
  const entre = [c.x[0] + t, c.x[1] - t];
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
function cocina() {
  const enc = R.ENCIMERA;
  const fin = BANO.x[0];
  const y = [COSTADO_COCINA - (enc.fondo - enc.vuelo), COSTADO_COCINA];
  const z = [SUELO, COTA_ENCIMERA - enc.tablero];
  const f = R.FREGADERO;
  const trasera = ['y', 1];
  const centro = (TRASERA + fin) / 2;
  const anchoFrigo = R.FRIGORIFICO.marco.ancho + 2 * R.FRENTE.junta;
  const inicioFrigo = centro - anchoFrigo / 2;
  const inicioFregadero = centro + anchoFrigo / 2;
  const mVitro = { x: [TRASERA, inicioFrigo], y, z };
  const mFrigo = { x: [inicioFrigo, inicioFregadero], y, z };
  const mFregadero = { x: [inicioFregadero, fin], y, z };
  const comp = componente('encimera', COCINA);
  carcasa(comp, 'encimera_vitro', mVitro, { trasera });
  carcasa(comp, 'encimera_fregadero', mFregadero, { trasera, conTecho: false });
  const tablero = panel(comp, 'encimera_tablero', [TRASERA, fin], [y[0] - enc.vuelo, y[1]],
    [z[1], COTA_ENCIMERA]);
  fregaderoDeCocina(componente('fregadero', COCINA), comp,
    [fin - f.margen - f.ancho, fin - f.margen], COSTADO_COCINA, -1.0, COTA_ENCIMERA, tablero);
  vitroceramica(componente('vitroceramica', COCINA), comp,
    TRASERA, COSTADO_COCINA, -1.0, COTA_ENCIMERA, tablero);
  frigorificoDeCocina(comp, mFrigo);
  const basePuertaVitro = unidadFrigorifico(comp, mVitro);
  frentesDeEncimera(comp, 'vitro', mVitro, basePuertaVitro);
  frentesDeEncimera(comp, 'fregadero', mFregadero, SUELO + ESPESOR);
  tratamientoAguaCocina(mFregadero);
  residuosCocina(mFregadero);
  resumen.encimera = comp.cuerpos.length;

  // R86: los altos, de la trasera al baño, de tablero de 20 por el horno
  altoDePared('altos_cocina', COCINA,
    { x: [TRASERA, fin], y: [COSTADO_COCINA - R.ALTO_COCINA_FONDO, COSTADO_COCINA],
      z: [R.ALTOS_BAJO_COCINA, ALTO] },
    { trasera: ['y', 1], t: R.ALTO_COCINA.espesor });
}

// ---------------------------------------------------------------- comedor
// Respaldo trapezoidal contra una pared (R19).
//
// eje y lado dicen contra que cara va: la de la pared queda vertical y el
// trapecio engorda hacia la habitacion. rango es el tramo que cubre en el
// otro eje horizontal.
function respaldoTrapecio(comp, nombre, c, eje, lado, z0, z1, rango) {
  const pared = lado === 1 ? c[eje][1] : c[eje][0];
  const signo = lado === 1 ? -1 : 1;
  const r = R.RESPALDO;
  const seccion = [[pared, z0], [pared + signo * r.abajo, z0],
    [pared + signo * r.arriba, z1], [pared, z1]];
  const largo = rango[1] - rango[0];
  const centro = (rango[0] + rango[1]) / 2.0;
  return prisma(comp, nombre, otroEje(eje), centro, largo, seccion);
}

const bajoTapaSofa = (suelo) => suelo + R.ASIENTO - R.COJIN_ASIENTO - ESPESOR;

// Modulo de sofa: fondo, lados, tapa, cojin corrido y respaldos.
//
// paredes es una lista de [eje, lado, rango] con las paredes que llevan
// respaldo. Los lados interiores del hueco del deposito quedan como largueros.
function moduloSofa(comp, nombre, c, paredes, largueros = []) {
  const t = ESPESOR;
  const suelo = c.z[0];
  const tapaZ = [bajoTapaSofa(suelo), suelo + R.ASIENTO - R.COJIN_ASIENTO];
  panel(comp, nombre + '_fondo', c.x, c.y, [suelo, suelo + t]);
  const dentroZ = [suelo + t, tapaZ[0]];
  const zLado = (lado) => largueros.includes(lado) ? [tapaZ[0] - t, tapaZ[0]] : dentroZ;
  [[c.x[0], c.x[0] + t], [c.x[1] - t, c.x[1]]].forEach((x, k) => {
    const lado = `x${k + 1}`;
    panel(comp, `${nombre}_lado_${lado}`, x, c.y, zLado(lado));
  });
  [[c.y[0], c.y[0] + t], [c.y[1] - t, c.y[1]]].forEach((y, k) => {
    const lado = `y${k + 1}`;
    panel(comp, `${nombre}_lado_${lado}`, [c.x[0] + t, c.x[1] - t], y, zLado(lado));
  });
  panel(comp, nombre + '_tapa', c.x, c.y, tapaZ);

  const zCojin = [tapaZ[1], tapaZ[1] + R.COJIN_ASIENTO];
  bloque(comp, nombre + '_cojin', [c.x[0] + 15, c.x[1] - 15], [c.y[0] + 15, c.y[1] - 15], zCojin);

  paredes.forEach(([eje, lado, rango], k) => {
    respaldoTrapecio(comp, `${nombre}_respaldo${k + 1}`, c, eje, lado,
      zCojin[1], suelo + R.RESPALDO.alto, rango);
  });
}

function racorAgua(comp, nombre, eje, tramo, centro, radio, paso) {
  const exterior = cilindroEntre(eje, centro, tramo, radio);
  comp.poner(nombre, exterior.cut(cilindroEntre(eje, centro, tramo, paso)));
}

// R126: Isotemp Slim horizontal, con sus tomas hacia el centro del arcón.
function calefactorAgua(tramo) {
  const comp = componente('calefactor_agua', COMEDOR);
  const r = R.CALEFACTOR_AGUA;
  const base = tramo.z[0] + ESPESOR;
  const radio = r.diametro / 2;
  const centroY = tramo.y[1] - ESPESOR - r.margen_pasillo - radio;
  const ejeZ = base + r.alto - radio;
  const cola = tramo.x[0] + ESPESOR + r.margen_trasera;
  const extremo = cola + r.largo;
  const frente = extremo - r.frente;
  const acumulador = cilindroEntre('x', [centroY, ejeZ], [cola, frente], radio);
  comp.poner('isotemp_slim_20', acumulador);

  const { apoyo, tapa, racor } = r;
  const cuna = [[-radio, 0], [radio, 0], [apoyo.hombro, apoyo.alto], [-apoyo.hombro, apoyo.alto]]
    .map(([y, z]) => [centroY + y, base + z]);
  const primerApoyo = extremo - apoyo.primero_desde_frente - apoyo.distancia;
  [primerApoyo, primerApoyo + apoyo.distancia].forEach((x, i) => {
    let forma = prismaForma('x', x, apoyo.fondo, cuna).cut(acumulador);
    for (const y of [centroY - apoyo.entre_taladros / 2, centroY + apoyo.entre_taladros / 2]) {
      forma = forma.cut(cilindroForma([x, y], [base, base + apoyo.alto], apoyo.agujero / 2));
    }
    comp.poner(`calefactor_cuna_${i + 1}`, forma);
  });

  const { semiancho: a, abajo, arriba, chaflan: ch } = tapa;
  const contorno = [[-a + ch, abajo], [a - ch, abajo], [a, abajo + ch], [a, arriba - ch],
    [a - ch, arriba], [-a + ch, arriba], [-a, arriba - ch], [-a, abajo + ch]]
    .map(([y, z]) => [centroY + y, ejeZ + z]);
  prisma(comp, 'calefactor_tapa_resistencia', 'x', frente + tapa.vuelo / 2, tapa.vuelo, contorno);
  for (const [nombre, y, z, vuelo] of r.bocas) {
    racorAgua(comp, `calefactor_${nombre}`, 'x', [frente, frente + vuelo],
      [centroY + y, ejeZ + z], racor.radio, racor.paso);
  }

  const m = r.mezcladora;
  bloque(comp, 'calefactor_sanitaria_mezcladora', [extremo - m.fondo, extremo - racor.radio],
    [centroY + m.y - m.semiancho, centroY + m.y + m.semiancho],
    [ejeZ + m.z - racor.radio, ejeZ + m.z + m.alto]);
  const v = r.seguridad;
  const x = frente + v.avance, y = centroY + v.y, z = ejeZ + v.z;
  bloque(comp, 'calefactor_sanitaria_valvula_seguridad', [x - v.fondo / 2, x + v.fondo / 2],
    [y - racor.radio, y - racor.radio + v.ancho], [z - v.alto / 2, z + v.alto / 2]);
  racorAgua(comp, 'calefactor_sanitaria_vaciado', 'z', [z - v.alto / 2 - v.desague, z - v.alto / 2],
    [x, y], racor.radio, racor.paso);
}

// R128: la malla y el cabezal doble quedan unidos en serie en el mismo soporte.
function prefiltradoAgua(tramo) {
  const comp = componente('prefiltrado_agua', COMEDOR);
  const r = R.PREFILTRADO_AGUA;
  const { malla, duo, union, soporte } = r;
  const pared = tramo.y[0] + ESPESOR;
  const y = pared + r.eje_desde_costado;
  const z = bajoTapaSofa(tramo.z[0]) - r.margen_tapa;
  const entrada = tramo.x[0] + ESPESOR + r.margen_trasera;
  const finMalla = entrada + malla.largo;
  const inicioDuo = finMalla + union.largo;
  const salida = inicioDuo + duo.largo;

  const xMalla = (entrada + finMalla) / 2;
  const baseMalla = z - malla.alto;
  const fondoVaso = baseMalla + malla.descarga;
  const fondoCabezal = z - malla.cabecera;
  bloque(comp, 'prefiltro_cabezal_malla', [entrada, finMalla],
    [y - malla.ancho / 2, y + malla.ancho / 2], [fondoCabezal, z]);
  const vaso = cilindroForma([xMalla, y], [fondoVaso, fondoCabezal], malla.ancho / 2);
  const hueco = cilindroForma([xMalla, y], [fondoVaso + malla.pared, fondoCabezal], malla.ancho / 2 - malla.pared);
  const pasoDescarga = cilindroForma([xMalla, y], [baseMalla, fondoVaso + malla.pared], malla.paso_descarga);
  comp.poner('prefiltro_vaso_malla', vaso.cut(hueco).cut(pasoDescarga));
  cilindro(comp, 'prefiltro_malla_inox_90_um', [xMalla, y], [fondoVaso + malla.pared, fondoCabezal], malla.radio_malla);
  const descarga = cilindroForma([xMalla, y], [baseMalla, fondoVaso], malla.radio_descarga);
  comp.poner('prefiltro_descarga_malla', descarga.cut(pasoDescarga));

  const radioDuo = duo.ancho / 2;
  bloque(comp, 'prefiltro_cabezal_duo', [inicioDuo, salida],
    [y - radioDuo, y + radioDuo], [z - duo.cabecera, z]);
  const separacion = duo.largo / duo.cartuchos.length;
  duo.cartuchos.forEach((micras, i) => {
    const x = inicioDuo + (i + 0.5) * separacion;
    cilindro(comp, `prefiltro_vaso_pp_${micras}_um`, [x, y], [z - duo.alto, z - duo.cabecera], radioDuo);
  });
  racorAgua(comp, 'prefiltro_union_entre_cabezales', 'x', [finMalla, inicioDuo],
    [y, z - malla.cabecera / 2], union.radio, union.paso);

  // Ángulo sujeto al costado exterior y extraíble con el respaldo retirado.
  const ala = y + soporte.ala;
  const g = soporte.grueso;
  prisma(comp, 'prefiltro_soporte_extraible', 'x', (entrada + salida) / 2, salida - entrada,
    [[ala, z], [pared + g, z], [pared + g, z - soporte.alto], [pared, z - soporte.alto],
      [pared, z + g], [ala, z + g]]);
}

// R129: la bomba se dibuja en los ejes de su plano y se monta de pie.
function bombaAgua(cabina, costado, fondo, r) {
  const comp = componente('bomba_agua', COMEDOR);
  const c = r.cabezal;
  const motor = c.hasta;
  comp.poner('bomba_shurflo_4158_motor',
    cilindroEntre('x', [0, r.eje_motor], [motor, r.largo], r.radio_motor));
  const a = c.ancho / 2, bajo = c.base, alto = r.alto, ch = c.chaflan;
  const seccion = [[-a + ch, bajo], [a - ch, bajo], [a, bajo + ch], [a, alto - ch],
    [a - ch, alto], [-a + ch, alto], [-a, alto - ch], [-a, bajo + ch]];
  const inicioCabezal = c.desde_frente;
  prisma(comp, 'bomba_shurflo_4158_cabezal', 'x', (inicioCabezal + motor) / 2,
    motor - inicioCabezal, seccion);

  const bocasX = r.bocas.desde_frente;
  const bocasZ = r.bocas.alto;
  bloque(comp, 'bomba_tapa_presostato', [0, r.tapa.largo],
    [-r.tapa.ancho / 2, r.tapa.ancho / 2], [r.tapa.base, r.tapa.base + r.tapa.alto]);
  const [impulsion, aspiracion] = [-r.bocas.ancho / 2, r.bocas.ancho / 2];
  racorAgua(comp, 'bomba_boca_impulsion', 'y', [impulsion, -a],
    [bocasX, bocasZ], r.bocas.radio, r.bocas.paso);
  racorAgua(comp, 'bomba_boca_aspiracion', 'y', [a, aspiracion],
    [bocasX, bocasZ], r.bocas.radio, r.bocas.paso);

  const apoyo = r.base;
  const primerEje = bocasX + apoyo.desde_bocas;
  const apoyoZ = [0, apoyo.alto];
  [primerEje, primerEje + apoyo.entre_ejes].forEach((x, i) => {
    let forma = cajaForma([x - apoyo.largo / 2, x + apoyo.largo / 2],
      [-apoyo.ancho / 2, apoyo.ancho / 2], apoyoZ);
    for (const centro of [-apoyo.entre_ejes / 2, apoyo.entre_ejes / 2]) {
      const agujero = cilindroForma([x, centro], apoyoZ, apoyo.agujero / 2);
      forma = forma.cut(agujero);
    }
    comp.poner(`bomba_apoyo_elastico_${i + 1}`, forma);
  });

  // El cabezal del filtro gira alrededor de la aspiración para que el vaso
  // siga apuntando hacia el suelo cuando el motor quede arriba.
  const f = r.filtro;
  const extremo = aspiracion + f.largo;
  const ejeVaso = aspiracion + f.eje_vaso;
  const centroVaso = [bocasX, ejeVaso];
  const plano = bocasZ - f.radio_cuerpo;
  const ejeBocas = [bocasX, bocasZ];
  const finTuerca = aspiracion + f.tuerca;
  const cabezal = cilindroForma(centroVaso, [plano, plano + f.alto_cabezal], f.radio_cabezal);
  const cuello = cilindroEntre('y', ejeBocas, [finTuerca, ejeVaso], f.radio_cuerpo);
  const orientarVaso = (forma) => forma.rotate(90, [bocasX, 0, bocasZ], [0, 1, 0]);
  comp.poner('bomba_filtro_aspiracion_cabezal', orientarVaso(cabezal.fuse(cuello)));
  const adaptador = r.adaptador;
  racorAgua(comp, 'bomba_filtro_aspiracion_tuerca', 'y', [aspiracion, finTuerca],
    ejeBocas, adaptador.radio_tuerca, r.bocas.paso);
  racorAgua(comp, 'bomba_filtro_aspiracion_boca', 'y', [extremo - f.rosca, extremo],
    ejeBocas, r.bocas.radio, r.bocas.paso);
  const vaso = cilindroForma(centroVaso, [plano - f.alto, plano], f.radio_vaso);
  const hueco = cilindroForma(centroVaso, [plano - f.alto + f.pared, plano], f.radio_vaso - f.pared);
  comp.poner('bomba_filtro_aspiracion_vaso', orientarVaso(vaso.cut(hueco)));
  const malla = cilindroForma(centroVaso, [plano - f.alto + f.pared, plano], f.radio_malla);
  comp.poner('bomba_filtro_aspiracion_malla_50', orientarVaso(malla));

  for (const [nombre, boca, sentido] of [['aspiracion', extremo, 1], ['impulsion', impulsion, -1]]) {
    const union = boca + sentido * adaptador.tuerca;
    const espiga = union + sentido * adaptador.espiga;
    racorAgua(comp, `bomba_adaptador_${nombre}_tuerca`, 'y', ord(boca, union),
      ejeBocas, adaptador.radio_tuerca, r.bocas.paso);
    racorAgua(comp, `bomba_adaptador_${nombre}_espiga`, 'y', ord(union, espiga),
      ejeBocas, adaptador.radio_espiga, adaptador.paso);
  }
  const posicion = [cabina, costado + r.eje_desde_costado, fondo + r.frente_sobre_fondo];
  for (const pieza of comp.cuerpos) {
    pieza.forma = pieza.forma.rotate(-90, [0, 0, 0], [0, 1, 0]).translate(posicion);
  }
}

// R129: vaso vertical de la impulsión de agua fría, con acceso a su precarga.
function vasoExpansion(cabina, costado, base, r) {
  const comp = componente('vaso_expansion_agua', COMEDOR);
  const x = cabina - r.desde_cabina;
  const y = costado + r.eje_desde_costado;
  const centro = [x, y];
  const radio = r.diametro / 2;
  const toma = base + r.hueco_inferior;
  const cuerpo = [toma + r.toma, toma + r.alto - r.alto_tapon];
  const vaso = cilindro(comp, 'vaso_expansion_refix_dd_2', centro, cuerpo, radio);
  redondear(vaso, r.radio_fondos, (arista) => arista.geomType === 'CIRCLE');
  racorAgua(comp, 'vaso_expansion_toma', 'z', [toma, cuerpo[0]], centro, r.radio_toma, r.paso_toma);
  cilindro(comp, 'vaso_expansion_tapon_precarga', centro, [cuerpo[1], toma + r.alto], r.radio_tapon);

  const te = r.te;
  const ejeTe = toma - te.alto;
  const tramoTe = [x - te.largo / 2, x + te.largo / 2];
  const tronco = cilindroEntre('x', [y, ejeTe], tramoTe, te.radio);
  const rama = cilindroForma(centro, [ejeTe, toma], r.radio_toma);
  const pasoTronco = cilindroEntre('x', [y, ejeTe], tramoTe, r.paso_toma);
  const pasoRama = cilindroForma(centro, [ejeTe, toma], r.paso_toma);
  comp.poner('vaso_expansion_te_impulsion', tronco.fuse(rama).cut(pasoTronco.fuse(pasoRama)));

  const a = r.soporte;
  const z = base + a.alto;
  const zAbrazadera = [z - a.abrazadera_alto, z];
  const exterior = cilindroForma(centro, zAbrazadera, radio + a.abrazadera_grueso);
  const interior = cilindroForma(centro, zAbrazadera, radio);
  const yCuerpo = y - radio;
  const yAtras = yCuerpo - a.fondo;
  const ancho = [x - a.ancho / 2, x + a.ancho / 2];
  const ala = cajaForma(ancho, [yAtras, yAtras + a.ala], [base, base + a.grueso]);
  const montante = cajaForma(ancho, [yCuerpo - a.grueso, yCuerpo], [base + a.grueso, z]);
  comp.poner('vaso_expansion_soporte', ala.fuse(montante).fuse(exterior.cut(interior)));
}

// R127: carcasa hueca con boca de inspeccion y salida de desague por debajo.
function depositoAgua(sofa, retorno, aparador) {
  const { margen, margen_inferior, pared, tapa, desague } = R.DEPOSITO_AGUA;
  const suelo = retorno.z[0];
  const base = suelo + ESPESOR;
  const retranqueo = ESPESOR + margen / 2;
  const x = [retorno.x[0] + retranqueo, aparador.x[1] - retranqueo];
  const y = [aparador.y[0] + retranqueo, aparador.y[1] - retranqueo];
  const z = [base + margen_inferior, bajoTapaSofa(suelo) - (margen - margen_inferior)];
  const [ix, iy, iz] = [x, y, z].map(([inicio, fin]) => [inicio + pared, fin - pared]);
  // El desague queda alineado con la tapa, entre travesaños del falso suelo.
  const centro = [retorno.x[0] + (retorno.x[1] - retorno.x[0]) * tapa.fraccion_x,
    (retorno.y[0] + retorno.y[1]) / 2];
  const fondoDesague = SUELO - ESPESOR - desague.bajo_tablero;
  const bocaSuperior = cilindroForma(centro, [iz[1], z[1]], tapa.paso / 2);
  const bocaInferior = cilindroForma(centro, [fondoDesague, iz[0]], desague.paso / 2);

  const comp = componente('deposito_agua', COMEDOR);
  const cuerpo = cajaForma(x, y, z).cut(cajaForma(ix, iy, iz)).cut(bocaSuperior).cut(bocaInferior);
  comp.poner('deposito_cuerpo', cuerpo);
  cilindro(comp, 'deposito_tapa_inspeccion', centro, [z[1], z[1] + tapa.alto], tapa.diametro / 2);
  const racor = cilindroForma(centro, [fondoDesague, z[0]], desague.diametro / 2);
  comp.poner('deposito_desague', racor.cut(bocaInferior));

  // El paso atraviesa el fondo del sofa y el tablero del falso suelo.
  const paso = cilindroForma(centro, [fondoDesague, z[0]], desague.diametro / 2 + desague.holgura);
  sofa.restar(sofa.cuerpo('sofa_retorno_fondo'), paso);
  const medidas = (tramos) => tramos.map(([inicio, fin]) => fin - inicio);
  const interior = medidas([ix, iy, iz]);
  const redondearCota = (n) => Math.round(n * 10) / 10;
  M.notas.deposito_agua = { exterior_mm: medidas([x, y, z]).map(redondearCota),
    interior_mm: interior.map(redondearCota),
    capacidad_l: redondearCota(interior[0] * interior[1] * interior[2] / 1e6) };
  return paso;
}

// Mesa de altura ajustable: tablero, columna y base (R13).
//
// R69: la esquina del tablero que da al paso de la cocina, la de la x mayor y
// la y mayor, va cortada a 45 grados.
function mesa(comp, nombre, c) {
  const m = R.MESA;
  const tablero = [c.z[1] - m.tablero, c.z[1]];
  const ch = m.chaflan;
  const [x0, x1] = c.x;
  const [y0, y1] = c.y;
  placa(comp, nombre + '_tablero', [[x0, y1], [x1 - ch, y1], [x1, y1 - ch], [x1, y0], [x0, y0]], tablero);
  const cx = (x0 + x1) / 2.0;
  const cy = (y0 + y1) / 2.0;
  bloque(comp, nombre + '_columna', [cx - 45, cx + 45], [cy - 45, cy + 45], [c.z[0] + 20, tablero[0]]);
  bloque(comp, nombre + '_base', [cx - 200, cx + 200], [cy - 160, cy + 160], [c.z[0], c.z[0] + 20]);
}

// Sofa en L, mesa, aparador y alto, en el costado de la puerta.
//
// R20: el tramo largo va de la trasera al aparador y la esquina al extremo
// del lado de la puerta (R77), con el retorno hacia el centro (R82).
function comedor() {
  const s = R.SOFA;
  const fin = s.fin_x, fondo = s.fondo;
  const yLargo = [COSTADO_PUERTA, COSTADO_PUERTA + fondo];
  const tramo = { x: [TRASERA, fin - fondo], y: [...yLargo], z: [SUELO, SUELO] };
  const esquina = { x: [fin - fondo, fin], y: [...yLargo], z: [SUELO, SUELO] };
  const retorno = { x: [fin - fondo, fin], y: [yLargo[1], yLargo[1] + s.retorno], z: [SUELO, SUELO] };
  const abajo = R.RESPALDO.abajo;
  const sofa = componente('sofa', COMEDOR);
  // el respaldo del tramo se retranquea 15 del canto libre, el de la trasera
  moduloSofa(sofa, 'sofa_tramo', tramo, [['y', 0, [tramo.x[0] + 15, tramo.x[1]]]]);
  moduloSofa(sofa, 'sofa_esquina', esquina,
    [['y', 0, [...esquina.x]], ['x', 1, [esquina.y[0] + abajo, esquina.y[1] - 15]]], ['x2', 'y2']);
  moduloSofa(sofa, 'sofa_retorno', retorno, [['x', 1, [retorno.y[0], retorno.y[1] - 15]]], ['x2', 'y1']);
  resumen.sofa = sofa.cuerpos.length;
  calefactorAgua(tramo);
  prefiltradoAgua(tramo);
  const presion = R.PRESURIZACION_AGUA;
  const cabinaArcon = tramo.x[1] - ESPESOR;
  const costadoArcon = tramo.y[0] + ESPESOR;
  bombaAgua(cabinaArcon, costadoArcon, SUELO + ESPESOR, presion.bomba);
  vasoExpansion(cabinaArcon, costadoArcon, SUELO + ESPESOR, presion.vaso);

  const m = R.MESA;
  const comp = componente('mesa', COMEDOR);
  mesa(comp, 'mesa', { x: [...m.x], y: [...m.y], z: [SUELO, SUELO + m.alto] });
  resumen.mesa = comp.cuerpos.length;

  // R66: el alto, de la trasera al final del comedor
  altoDePared('altos_comedor', COMEDOR,
    { x: [TRASERA, R.FIN_COMEDOR], y: [COSTADO_PUERTA, COSTADO_PUERTA + R.ALTO_COMEDOR_FONDO],
      z: [R.ALTOS_BAJO_COMEDOR, ALTO] },
    { trasera: ['y', 0] });

  // R36: el aparador, del final del sofa al del comedor y hasta cubrir el
  // retorno, a la altura de la encimera
  const a = R.APARADOR;
  const aparador = { x: [fin, R.FIN_COMEDOR], y: [COSTADO_PUERTA, retorno.y[1]], z: [SUELO, COTA_ENCIMERA] };
  mueble('aparador', COMEDOR, aparador, { trasera: ['y', 0], puertas: true, bahias: a.bahias,
    estantes: a.estantes, reborde: R.APARADOR_REBORDE, inicioCostados: [bajoTapaSofa(SUELO)] });
  return depositoAgua(sofa, retorno, aparador);
}

// ------------------------------------------------------------- dormitorio
// Dos almohadas en el extremo del costado de la puerta (R49).
function almohadas(comp, nombre, c, z0) {
  const a = R.ALMOHADA;
  const y = [c.y[0], c.y[0] + a.fondo];
  const libre = c.x[1] - c.x[0] - 2 * a.margen - a.junta;
  const ancho = libre / 2.0;
  for (let k = 0; k < 2; k++) {
    const x0 = c.x[0] + a.margen + k * (ancho + a.junta);
    bloque(comp, `${nombre}${k + 1}`, [x0, x0 + ancho], y, [z0, z0 + a.alto]);
  }
}

// R134: zapatero, armario extraible de los abrigos y armarios de la ropa, detras
// del frontal del garaje. base es la cara de abajo de la base del colchon: sobre
// los muebles el frontal se queda fijo, de 50 por debajo de ella hacia arriba.
function bajoCama(garaje, base) {
  const B = R.BAJO_CAMA;
  const J = R.FRENTE.junta;
  const frontal = garaje.cuerpo('garaje_frontal');
  const detras = CAMA_PIES + ESPESOR;
  const x = [detras, R.TRAMPILLA_GARAJE.x[0]];
  const y0 = COSTADO_PUERTA + ESPESOR;
  const ys = [y0, y0 + B.zapatero, BANO_CARA_PASILLO - B.armarios, BANO_CARA_PASILLO];
  const z = [ESPESOR, base - B.fijo];
  const dentroZ = [z[0] + ESPESOR, z[1] - ESPESOR];
  const puertaZ = [SUELO + J, z[1] - J];
  // las puertas son trozos del propio frontal: se le quita toda la zona de los
  // muebles, del suelo elevado al panel fijo, y cada puerta la ocupa con su junta
  garaje.restar(frontal, cajaForma([CAMA_PIES - 1, detras + 1], [COSTADO_PUERTA - 1, ys[3]], [SUELO, z[1]]));
  const puerta = (comp, nombre, k, pz) => panel(comp, nombre, [CAMA_PIES, detras],
    [(k === 0 ? COSTADO_PUERTA : ys[k]) + J / 2, ys[k + 1] - J / 2], pz);

  // el zapatero, de alto entero
  let comp = componente('zapatero', GARAJE);
  let c = { x, y: [ys[0], ys[1]], z };
  carcasa(comp, 'zapatero', c, { trasera: ['x', 1], recorteTrasera: [0, R.PERFIL_CAMA / 2] });
  const paso = (dentroZ[1] - dentroZ[0] - B.estantes_zapatero * ESPESOR) / (B.estantes_zapatero + 1);
  estante(comp, 'zapatero', c, Array.from({ length: B.estantes_zapatero },
    (_, k) => dentroZ[0] + (k + 1) * paso + k * ESPESOR), ['x', 1]);
  puerta(comp, 'zapatero_puerta_1', 0, puertaZ);
  resumen.zapatero = comp.cuerpos.length;

  // el de los abrigos: carcasa fija y, dentro, lo que sale con la puerta
  comp = componente('armario_abrigos', GARAJE);
  c = { x, y: [ys[1], ys[2]], z };
  carcasa(comp, 'armario_abrigos', c, { trasera: ['x', 1], recorteTrasera: [R.PERFIL_CAMA / 2, R.PERFIL_CAMA / 2] });
  puerta(comp, 'armario_abrigos_puerta_1', 1, puertaZ);
  const yc = (c.y[0] + c.y[1]) / 2.0;
  const fondo = c.x[1] - ESPESOR;
  bloque(comp, 'armario_abrigos_corredera', [detras, fondo], [yc - 25, yc + 25], [dentroZ[1] - 20, dentroZ[1]]);
  const larguero = [dentroZ[1] - 20 - ESPESOR, dentroZ[1] - 20];
  const montante = [fondo - 2 * ESPESOR, fondo - ESPESOR];
  panel(comp, 'armario_abrigos_larguero', [detras, montante[0]], [yc - 40, yc + 40], larguero);
  panel(comp, 'armario_abrigos_montante', montante, [yc - 50, yc + 50], [dentroZ[0] + 20, larguero[0]]);
  const barraZ = larguero[0] - 40;
  const barraX = [detras, montante[0]];
  comp.poner('armario_abrigos_barra', cilindroEntre('x', [yc, barraZ], barraX, B.barra / 2));
  // las perchas, atravesadas bajo la barra
  const p = B.percha;
  const pz = barraZ - B.barra / 2 - 5;
  for (let k = 0; k < B.perchas; k++) {
    const px = barraX[0] + (barraX[1] - barraX[0]) * (k + 0.5) / B.perchas;
    prisma(comp, `percha_${k + 1}`, 'x', px, p.grueso,
      [[yc - p.ancho / 2, pz - p.alto], [yc + p.ancho / 2, pz - p.alto], [yc, pz]]);
  }
  resumen.armario_abrigos = comp.cuerpos.length;

  // El modulo de 450: ropa sucia abajo y dos compartimentos encima.
  comp = componente('armarios_ropa', GARAJE);
  c = { x, y: [ys[2], ys[3]], z };
  carcasa(comp, 'armarios_ropa', c, { trasera: ['x', 1], recorteTrasera: [R.PERFIL_CAMA / 2, R.PERFIL_CAMA / 2] });
  const juntaInferior = puertaZ[0] + B.alto_puerta_ropa_inferior + J / 2;
  const juntaSuperior = (juntaInferior + J / 2 + puertaZ[1]) / 2;
  estante(comp, 'armarios_ropa', c, [juntaInferior - ESPESOR / 2, juntaSuperior - ESPESOR / 2], ['x', 1]);
  puerta(comp, 'armarios_ropa_puerta_1', 2, [puertaZ[0], juntaInferior - J / 2]);
  puerta(comp, 'armarios_ropa_puerta_2', 2, [juntaInferior + J / 2, juntaSuperior - J / 2]);
  puerta(comp, 'armarios_ropa_puerta_3', 2, [juntaSuperior + J / 2, puertaZ[1]]);
  resumen.armarios_ropa = comp.cuerpos.length;
}

// R135: la lavadora, colgada de la cara de dentro del frontal, tras el baño. El
// cuerpo es un tambor de 582 con la base del panel debajo, hasta los 621.
function lavadora() {
  const L = R.LAVADORA;
  const comp = componente('lavadora', GARAJE);
  const yc = (BANO_CARA_PASILLO + COSTADO_COCINA - ESPESOR) / 2;   // en medio del hueco hasta el costado del garaje
  const z0 = R.BAJO_ESTRUCTURA_CAMA - L.bajo_estructura - L.alto;
  const x0 = CAMA_PIES + ESPESOR;
  const xp = x0 + L.placa.grueso;
  const xf = xp + L.fondo - L.puerta.vuelo;                // la cara de delante del cuerpo
  const zp = z0 + L.alto / 2;
  panel(comp, 'lavadora_placa', [x0, xp], [yc - L.placa.lado / 2, yc + L.placa.lado / 2],
    [zp - L.placa.lado / 2, zp + L.placa.lado / 2]);
  const r = L.ancho / 2;
  const zc = z0 + L.alto - r;
  const cuerpo = comp.poner('lavadora_cuerpo', cilindroEntre('x', [yc, zc], [xp, xf], r));
  unir(comp, cuerpo, bloque(comp, 'lavadora_pie', [xp, xf], [yc - 0.75 * r, yc + 0.75 * r], [z0, zc]));
  const rp = L.puerta.diametro / 2;
  const zd = z0 + L.alto - 60 - rp;
  comp.poner('lavadora_aro', cilindroEntre('x', [yc, zd], [xf, xf + L.puerta.vuelo / 2], rp));
  comp.poner('lavadora_puerta', cilindroEntre('x', [yc, zd], [xf + L.puerta.vuelo / 2, xf + L.puerta.vuelo], rp - 20));
  bloque(comp, 'lavadora_pantalla', [xf, xf + 5], [yc - 120, yc + 120], [zd - rp - 55, zd - rp - 5]);
  resumen.lavadora = comp.cuerpos.length;
}

// R136: la mesa y las sillas plegadas, de canto detras de los muebles bajo
// la cama y cerca de la trampilla grande.
function plegables() {
  const P = R.PLEGABLES;
  const yFin = COSTADO_PUERTA + ESPESOR + P.holgura_costado + P.silla.largo;
  let x = R.TRAMPILLA_GARAJE.x[0];
  const poner = (comp, nombre, p) => {
    bloque(comp, nombre, [x, x + p.grueso], [yFin - p.largo, yFin], [ESPESOR, ESPESOR + p.ancho]);
    x += p.grueso + P.separacion;
  };
  const mesa = componente('mesa_plegable', GARAJE);
  poner(mesa, 'mesa_plegable', P.mesa);
  const sillas = componente('sillas_plegables', GARAJE);
  for (let k = 0; k < P.silla.cuantas; k++) poner(sillas, `silla_plegable_${k + 1}`, P.silla);
  resumen.plegables = mesa.cuerpos.length + sillas.cuerpos.length;
  return x - P.separacion;
}

// R137: la bandeja de las bicis, centrada entre las sillas plegables (desde) y el
// carril de la mampara.
function bandejaBicis(desde) {
  const B = R.BANDEJA_BICIS;
  const M = R.MAMPARA;
  const hasta = FRONTAL - M.desde_frontal - M.grueso / 2 - M.carril / 2;
  const xc = (desde + hasta) / 2;
  const x = [xc - B.ancho / 2, xc + B.ancho / 2];
  const y0 = COSTADO_PUERTA + ESPESOR;
  const y = [y0, y0 + B.largo];
  const zc = ESPESOR + B.carril.alto;
  const zb = zc + B.grueso;
  const comp = componente('bandeja_bicis', GARAJE);
  bloque(comp, 'carril_bandeja_1', [x[0], x[0] + B.carril.ancho], y, [ESPESOR, zc]);
  bloque(comp, 'carril_bandeja_2', [x[1] - B.carril.ancho, x[1]], y, [ESPESOR, zc]);
  bloque(comp, 'bandeja_bicis', x, y, [zc, zb]);
  resumen.bandeja_bicis = comp.cuerpos.length;
}

// Cama atravesada contra la cabina y sus altos en U. Sin escalon (R101).
function dormitorio() {
  const cama = R.CAMA;
  const somier = cama.somier;
  const c = { x: [CAMA_PIES, FRONTAL], y: [COSTADO_PUERTA, COSTADO_COCINA], z: [0.0, somier] };
  const comp = componente('cama', DORMITORIO);
  // R7, R118: del fondo a la base del colchon es el garaje
  const garaje = componente('garaje', GARAJE);
  cajaGaraje(garaje, 'garaje', c, cama.pies);
  bajoCama(garaje, c.z[1] - ESPESOR);
  lavadora();
  bandejaBicis(plegables());
  resumen.garaje = garaje.cuerpos.length;
  const perros = [...R.CAMA_PERROS];                                // R53
  const colchonZ = [somier, somier + cama.colchon];
  const lecho = R.CAMA_LECHO_X;                                     // R118
  panel(comp, 'base_colchon', lecho, c.y, [somier - ESPESOR, somier]);
  const estructura = componente('estructura_cama', GARAJE);
  const perfil = R.PERFIL_CAMA;
  const z = [R.BAJO_ESTRUCTURA_CAMA, somier - ESPESOR];
  const [x0, x1] = lecho;
  const [y0, y1] = c.y;
  bloque(estructura, 'perfil_entrada', lecho, [y0, y0 + perfil], z);
  bloque(estructura, 'perfil_cocina', lecho, [y1 - perfil, y1], z);
  bloque(estructura, 'perfil_pies', [x0, x0 + perfil], [y0 + perfil, y1 - perfil], z);
  const xTraseras = R.TRAMPILLA_GARAJE.x[0];
  const xMampara = FRONTAL - R.MAMPARA.desde_frontal - R.MAMPARA.grueso / 2;
  const montantes = R.montantesCamaY();
  const limites = [y0 + perfil, ...montantes.flatMap(y => [y - perfil / 2, y + perfil / 2]), y1 - perfil];
  for (let k = 0; k < limites.length; k += 2) {
    const y = [limites[k], limites[k + 1]];
    bloque(estructura, `perfil_muebles_${k / 2 + 1}`, [xTraseras - perfil, xTraseras], y, z);
    bloque(estructura, `perfil_mampara_${k / 2 + 1}`, [xMampara - perfil / 2, xMampara + perfil / 2], y, z);
  }
  montantes.forEach((yc, k) => {
    const y = [yc - perfil / 2, yc + perfil / 2];
    const alto = [ESPESOR, R.BAJO_ESTRUCTURA_CAMA];
    bloque(estructura, `perfil_longitudinal_${k + 1}`, [x0 + perfil, x1 - perfil], y, z);
    bloque(estructura, `montante_pies_${k + 1}`, [x0, x0 + perfil], y, alto);
    bloque(estructura, `montante_muebles_${k + 1}`, [xTraseras - perfil, xTraseras], y, alto);
    bloque(estructura, `montante_mampara_${k + 1}`, [xMampara - perfil / 2, xMampara + perfil / 2], y, alto);
  });
  bloque(estructura, 'perfil_cabina', [x1 - perfil, x1], [y0 + perfil, y1 - perfil], z);
  bloque(comp, 'colchon', lecho, [c.y[0], perros[0]], colchonZ);
  bloque(comp, 'colchoneta_perros', lecho, perros, colchonZ);
  almohadas(comp, 'almohada', c, colchonZ[1]);
  resumen.cama = comp.cuerpos.length;

  // R65: los altos en U. El de los pies, sobre los perros, de 422 (R97)
  mueble('alto_pies', DORMITORIO,
    { x: [CAMA_PIES, FRONTAL], y: perros, z: [R.ALTOS_BAJO_COCINA, ALTO] },
    { trasera: ['y', 1], puertas: true });
  // el del fondo, entre las caras de las puertas de los dos de los costados
  const yAlmohadas = [COSTADO_PUERTA, COSTADO_PUERTA + R.ALTO_COMEDOR_FONDO];
  altoDePared('alto_cabina', DORMITORIO,
    { x: [FRONTAL - R.ALTO_FONDO_CAMA, FRONTAL], y: [yAlmohadas[1] + VUELO, perros[0] - VUELO],
      z: [R.ALTOS_BAJO_CAMA, ALTO] });
  // el de las almohadas, con el fondo del alto del comedor (R68)
  mueble('alto_almohadas', DORMITORIO,
    { x: [CAMA_PIES, FRONTAL], y: yAlmohadas, z: [R.ALTOS_BAJO_CAMA, ALTO] },
    { trasera: ['y', 0], puertas: true });
}

// R3: de la trasera a los pies de la cama y de costado a costado.
function sueloElevado(pasoDesague) {
  const comp = componente('suelo_elevado', INTERIOR);
  plataforma(comp, 'suelo_elevado',
    { x: [TRASERA, CAMA_PIES], y: [COSTADO_PUERTA, COSTADO_COCINA], z: [0.0, SUELO] });
  comp.restar(comp.cuerpo('suelo_elevado_tablero'), pasoDesague);
  resumen.suelo_elevado = comp.cuerpos.length;
}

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
function bano() {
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

// --------------------------------------------------------------- ventanas
// Marco rectangular en el plano de una pared: cuatro tiras.
//
// centro es [lado, z], fuera y dentro son [alto, ancho] y fondo el tramo en el
// eje de la pared.
export function anillo(comp, nombre, clave, lado, centro, fuera, dentro, fondo) {
  const [cl, cz] = centro;
  const fa = fuera[0] / 2.0, fb = fuera[1] / 2.0;
  const da = dentro[0] / 2.0, db = dentro[1] / 2.0;
  const tiras = [
    ['abajo', [cl - fb, cl + fb], [cz - fa, cz - da]],
    ['arriba', [cl - fb, cl + fb], [cz + da, cz + fa]],
    ['izq', [cl - fb, cl - db], [cz - da, cz + da]],
    ['der', [cl + db, cl + fb], [cz - da, cz + da]],
  ];
  for (const [sufijo, l, z] of tiras) {
    const e = { [clave]: [...fondo], [lado]: l, z };
    bloque(comp, `${nombre}_${sufijo}`, e.x, e.y, e.z);
  }
}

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

// Corta un hueco en las piezas de las paredes a las que llega.
function cortarMuro(x, y, z) {
  const paredes = M.buscar('paredes');
  const herramienta = cajaForma(x, y, z);
  for (const muro of M.dentroDe(paredes.ruta)) {
    for (const cuerpo of muros(muro, herramienta)) muro.restar(cuerpo, herramienta);
  }
}

const RUTA_VENTANA = { ventana_cocina: COCINA, ventana_bano: RUTA_BANO,
  ventana_perros: DORMITORIO, ventana_comedor: COMEDOR, ventana_almohadas: DORMITORIO };

// Cada ventana en su hueco escalonado, con su marco y su persiana (R93).
function ventanas() {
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

// -------------------------------------------------------------------- todo
export function interior(modelo) {
  M = modelo;
  resumen = {};
  dormitorio();
  cocina();
  const pasoDesague = comedor();
  sueloElevado(pasoDesague);
  bano();
  const puestas = ventanas();
  modelo.notas.ventanas = puestas;
  modelo.notas.muebles = resumen;
  modelo.notas.cota_encimera = COTA_ENCIMERA;
}
