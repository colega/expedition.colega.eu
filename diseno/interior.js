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
// R133: del lado de la cama, el tabique y la guia de la persiana
const BANO_DENTRO = { x: [BANO.x[0] + BANO.espesor_esquina + R.PERSIANA_BANO.guia.ancho, BANO.x[1] - BANO_T],
  y: ord(BANO.y_fondo, BANO.y_muro) };
const HACIA = BANO.y_fondo > BANO.y_muro ? -1.0 : 1.0;
const BANO_ANCHO = Math.abs(BANO.y_muro - BANO.y_fondo);
// R10: el tabique de la puerta se enrasa con la cara del
// pasillo del tabique doble (R132), y la ducha gana por dentro lo que crece
const BANO_CARA_PASILLO = BANO.y_muro
  + HACIA * (2 * R.AIRE_CONDUCTOS.tabique.tablero + R.AIRE_CONDUCTOS.tabique.camara);
const BANO_ANCHO_DUCHA = Math.abs(BANO_CARA_PASILLO - HACIA * BANO.espesor_esquina - BANO.y_fondo);

// R133: la guia de la persiana, en (u, v): u desde la
// cara de fuera del tabique de la cama hacia el baño y v desde la del
// pasillo hacia la pared de la caja. s mide por su eje desde esa pared: recta
// por el tabique de la cama, un cuarto de circulo y recta por el del pasillo.
const PB = R.PERSIANA_BANO;
const PB_V_FONDO = -HACIA * (BANO.y_fondo - BANO_CARA_PASILLO);
const PB_C = [BANO.espesor_esquina + PB.guia.ancho / 2 + PB.radio, BANO.espesor_esquina + PB.guia.ancho / 2 + PB.radio];
const PB_RECTA = PB_V_FONDO - PB_C[1];
const PB_CURVA = Math.PI / 2 * PB.radio;
const esquinaXY = (u, v) => [BANO.x[0] + u, BANO_CARA_PASILLO - HACIA * v];
// el punto del eje en s y la normal hacia los tabiques
function guiaPersiana(s) {
  if (s <= PB_RECTA) return [PB_C[0] - PB.radio, PB_V_FONDO - s, -1, 0];
  if (s <= PB_RECTA + PB_CURVA) {
    const a = (s - PB_RECTA) / PB.radio;
    const n = [-Math.cos(a), -Math.sin(a)];
    return [PB_C[0] + PB.radio * n[0], PB_C[1] + PB.radio * n[1], ...n];
  }
  return [PB_C[0] + s - PB_RECTA - PB_CURVA, PB_C[1] - PB.radio, 0, -1];
}
// la planta de una banda de w a cada lado del eje, de s0 a s1, en (x, y)
function bandaPersiana(s0, s1, w) {
  const ss = [s0, s1];
  for (let k = 0; k <= 24; k++) {
    const s = PB_RECTA + PB_CURVA * k / 24;
    if (s > s0 && s < s1) ss.push(s);
  }
  ss.sort((a, b) => a - b);
  const lado = (f) => ss.map((s) => {
    const [u, v, nu, nv] = guiaPersiana(s);
    return esquinaXY(u + f * w * nu, v + f * w * nv);
  });
  return [...lado(1), ...lado(-1).reverse()];
}

// La y a s de la pared de la caja, hacia el pasillo.
const banoY = (s) => BANO.y_fondo + HACIA * s;
const banoYs = (a, b) => ord(banoY(a), banoY(b));

// R103: la puerta giratoria de la ducha
const DG = R.DUCHA_GIRATORIA;
const DG_EJE_S = DG.hueco_pared + DG.grueso / 2.0;              // eje de la puerta
const DG_LINEA = DG.hueco_pared + DG.grueso;                     // su cara del baño
const DG_LARGO = BANO_ANCHO_DUCHA - PB.guia.ancho - DG_LINEA - DG.holgura;
const DG_BISAGRA_X = BANO_DENTRO.x[0] + DG.columna_izq + DG.holgura + DG_LARGO + DG.grueso / 2.0;
const DG_PLATO_X = [BANO_DENTRO.x[0], DG_BISAGRA_X + DG.grueso / 2.0];
const DG_PLATAFORMA_Z = SUELO + DG.plataforma;
const DG_PLATO_Z = SUELO + DG.plato_base + DG.plato;
// el plato llega a las guias de la persiana (R133)
const DG_S_MAX = BANO_ANCHO_DUCHA - R.PERSIANA_BANO.guia.ancho;
const DG_TECHO_HOJA = ALTO - DG.holgura;
// R103c: el inodoro, de espaldas a la cocina y centrado entre el armario y el
// tabique del pasillo
const INODORO = R.INODORO;
const S_WC = (DG_LINEA + BANO_ANCHO) / 2.0 - INODORO.ancho / 2.0;
const BANO_INODORO = { x: [BANO_DENTRO.x[1] - INODORO.fondo - INODORO.adelanto, BANO_DENTRO.x[1] - INODORO.adelanto],
  y: banoYs(S_WC, S_WC + INODORO.ancho), z: [DG_PLATAFORMA_Z, DG_PLATAFORMA_Z + INODORO.alto] };

// R132: la camara del tabique doble del pasillo, entre sus dos tableros
const TABIQUE_CAMARA = ord(BANO.y_muro + HACIA * R.AIRE_CONDUCTOS.tabique.tablero,
  BANO.y_muro + HACIA * (R.AIRE_CONDUCTOS.tabique.tablero + R.AIRE_CONDUCTOS.tabique.camara));

// R93: las ventanas, cada una centrada en lo suyo y rematando con las de su
// costado
const DINTEL = { 'ancho+': R.dintelVentanas(R.ALTOS_BAJO_COCINA),
  'ancho-': R.dintelVentanas(R.ALTOS_BAJO_COMEDOR) };
const CENTRO_VENTANA = {
  ventana_cocina: (TRASERA + BANO.x[0]) / 2.0,
  // R93: junto al inodoro, medida desde la cara interior del tabique de la cocina
  ventana_bano: BANO.x[0] + BANO_T + R.SEPARACION_VENTANA_BANO + R.persianaCh('RA-03').fuera[1] / 2.0,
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
  M.despiece.push({ mueble: comp.nombre, pieza: nombre, espesor: r1(espesor),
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
// que sale; con una pieza que dobla, como la esquina del baño (R70), hay que
// darle el desarrollo a mano.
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
  estantes = [], bandas = null, reborde = null, delantera = false, inicioCostados = [], conTecho = true } = {}) {
  const comp = componente(nombre, ruta);
  carcasa(comp, nombre, c, { trasera, reborde: reborde ? reborde.alto : 0.0, delantera, inicioCostados, conTecho });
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
// R32: tres tabiques y la persiana de paso; el fondo es la pared de la caja.
function tabiquesYPuerta(bano_) {
  const t = BANO_T;
  const tc = BANO.espesor_esquina;
  const z = [SUELO, ALTO];
  const pz = [DG_PLATO_Z, z[0] + BANO.puerta_alto];  // R10: a ras del plato
  // R133: la esquina junto a la cama es recta por fuera y sigue por dentro
  // la curva de la guia. El tabique llega hasta el inicio de la plataforma.
  const vFondo = PB_V_FONDO;
  const uPlato = DG_PLATO_X[1] - BANO.x[0];
  const ro = PB.radio + PB.guia.ancho / 2;
  const curva = [];
  for (let k = 0; k <= 24; k++) {             // los mismos puntos que la guia
    const a = Math.PI / 2 * (1 - k / 24);
    curva.push([PB_C[0] - ro * Math.cos(a), PB_C[1] - ro * Math.sin(a)]);
  }
  const uv = [[0.0, vFondo], [0.0, 0.0], [uPlato, 0.0], [uPlato, tc],
    ...curva, [tc, vFondo]];
  const entrada = placa(bano_, 'tabique_entrada', uv.map(([u, v]) => esquinaXY(u, v)), z,
    [tc, vFondo + uPlato, z[1] - z[0]]);
  // R10: el hueco queda entero en la cara del pasillo, pasada la curva.
  const uHueco = BANO.hueco_desde_cama;
  const xHueco = BANO.x[0] + uHueco;
  restar(bano_, entrada, bloque(bano_, 'corte_persiana', [xHueco, xHueco + BANO.hueco],
    ord(BANO_CARA_PASILLO + HACIA, BANO_CARA_PASILLO - HACIA * (tc + 1.0)), pz));

  // R132: de la plataforma a la cocina, el tabique doble.
  const doble = R.AIRE_CONDUCTOS.tabique;
  const xDoble = [DG_PLATO_X[1], BANO.x[1] - t];
  panel(bano_, 'tabique_pasillo_dentro', xDoble, ord(BANO.y_muro, BANO.y_muro + HACIA * doble.tablero), z);
  const camara = TABIQUE_CAMARA;
  panel(bano_, 'tabique_pasillo_fuera', xDoble,
    ord(camara[HACIA < 0 ? 0 : 1], camara[HACIA < 0 ? 0 : 1] + HACIA * doble.tablero), z);
  const cierre = panel(bano_, 'tabique_pasillo_cierre', [xDoble[0], xDoble[0] + doble.tablero], camara, z);
  panel(bano_, 'tabique_lado_cocina', [xDoble[1], BANO.x[1]], ord(BANO_CARA_PASILLO, BANO.y_fondo), z);

  // R133: las guias llegan desde la pared de la caja hasta pasado el hueco.
  // La persiana solapa detras de los dos cantos y se cuenta por lamas enteras.
  const persiana = componente('persiana_bano', RUTA_BANO);
  const sHueco = PB_RECTA + PB_CURVA + (uHueco - PB_C[0]);
  const sFin = sHueco + BANO.hueco;
  const largo = Math.ceil((sFin - sHueco + 2 * PB.solape) / PB.lama.ancho) * PB.lama.ancho;
  const g = PB.guia;
  const zLamas = [pz[0] + g.alto, pz[1] - g.alto];
  for (const [estado, extremo] of [['cerrada', sFin + PB.solape], ['abierta', largo]]) {
    const lamas = componente(estado, persiana.ruta);
    lamas.poner('persiana_bano_lamas', placaForma(bandaPersiana(extremo - largo, extremo, PB.lama.grueso / 2), zLamas));
  }
  const guia = bandaPersiana(0.0, sFin + PB.solape + g.alto, g.ancho / 2);
  // El solape y las guias entran en la camara del tabique doble.
  bano_.restar(cierre, placaForma(guia, z));
  persiana.poner('persiana_bano_guia_inferior', placaForma(guia, [SUELO, pz[0] + g.alto]));
  persiana.poner('persiana_bano_guia_superior', placaForma(guia, [pz[1] - g.alto, ALTO]));
  resumen.persiana_bano = persiana.cuerpos.length;
}

// R70: el chaflan se corta en coordenadas del camion, en el lado de la cocina.
function chaflanBano(fijo) {
  const z = [SUELO, ALTO];
  const ch = BANO.chaflan_exterior;
  const t = BANO_T;
  const g = R.AIRE_CONDUCTOS.tabique.tablero;
  const tc = BANO.espesor_esquina;
  const d = ch + tc * Math.SQRT2;
  const cuna = placaForma([[0, 0], [ch, 0], [0, ch]].map(([u, v]) => esquinaXY(u, v)), z);
  for (const nombre of ['tabique_lado_cocina', 'tabique_pasillo_fuera']) {
    fijo.restar(fijo.cuerpo(nombre), cuna);
  }
  // Cierra la camara entre el tabique de la cocina y el tablero del pasillo.
  const uv = [[t, ch - t], [ch - g, g], [d - g, g], [t, d - t]];
  placa(fijo, 'tabique_chaflan', uv.map(([u, v]) => esquinaXY(u, v)), z,
    [tc, (d - g - t) * Math.SQRT2, z[1] - z[0]]);
}

// La puerta giratoria de la ducha, cerrada y abierta (R103).
//
// En fijo van las columnas y la bisagra, en equipo el plato. La puerta, con el
// lavabo, el grifo, el espejo y la alcachofa, se hace dos veces, una por
// posicion, cada una en su componente. Se describe en (u, v): u a lo largo de
// la hoja desde el eje de la bisagra y v hacia la pared de la caja.
function duchaGiratoria(fijo, equipo) {
  const g = DG.grueso, h = DG.holgura;
  const x0 = BANO_DENTRO.x[0];
  const xb = DG_BISAGRA_X, sb = DG_EJE_S;
  const platoZ = DG_PLATO_Z;

  // R103b: columnas de baldas, de la pared a la cara de la puerta, cerradas
  // por un lado con un tablero
  const t = ESPESOR;
  const fondo = [0.0, DG_LINEA];
  const baldas = (nombre, x, s, base) => {
    for (let z = base + DG.balda_paso, k = 1; z + t < ALTO - 100.0; z += DG.balda_paso, k++) {
      panel(fijo, `${nombre}_balda${k}`, x, banoYs(...s), [z, z + t]);
    }
  };
  // la de la cama se cierra por delante y abre hacia detras de la puerta
  const xi = [x0, x0 + DG.columna_izq];
  panel(fijo, 'columna_ducha_izq_cierre', xi, banoYs(DG.hueco_pared, DG_LINEA), [platoZ, ALTO]);  // del grueso de la puerta
  // la de la plataforma arranca en el armario y se cierra del lado de la ducha
  const xd = [xb + g / 2.0, xb + g / 2.0 + DG.columna_der];
  const techoArmario = BANO_INODORO.z[1];
  panel(fijo, 'columna_ducha_der_cierre', [xd[0], xd[0] + t], banoYs(...fondo), [techoArmario, ALTO]);
  baldas('columna_ducha_der', [xd[0] + t, xd[1]], fondo, techoArmario);
  cilindro(fijo, 'bisagra_ducha', [xb, banoY(sb)], [platoZ, ALTO], g / 2.0);

  // plato plano, hasta las guias de la persiana y con la esquina siguiendo
  // su curva (R133)
  const contorno = [[x0, 0.0], [DG_PLATO_X[1], 0.0], [DG_PLATO_X[1], DG_S_MAX]];
  const rp = PB.radio - PB.guia.ancho / 2;
  for (let k = 0; k <= 12; k++) {
    const a = Math.PI / 2 * (1 - k / 12);
    const [x, y] = esquinaXY(PB_C[0] - rp * Math.cos(a), PB_C[1] - rp * Math.sin(a));
    contorno.push([x, (y - BANO.y_fondo) / HACIA]);
  }
  const planta = contorno.map(([x, s]) => [x, banoY(s)]);
  placa(equipo, 'plato_ducha_base', planta, [SUELO, platoZ - DG.plato]);
  placa(equipo, 'plato_ducha', planta, [platoZ - DG.plato, platoZ]);
  cilindro(equipo, 'desague', [(x0 + xb - g / 2.0) / 2.0, banoY(BANO_ANCHO / 2.0)], [platoZ - 8, platoZ + 1], 45.0);

  const lav = DG.lavabo, esp = DG.espejo, alc = DG.alcachofa;
  for (const estado of ['cerrada', 'abierta']) {
    const comp = componente('ducha_' + estado, RUTA_BANO);

    // cerrada la hoja va hacia la x menor y v hacia la pared; abierta va
    // hacia el pasillo y v mira al plato
    const xs = (u, v) => (estado === 'cerrada'
      ? [[xb - u[1], xb - u[0]], [sb - v[1], sb - v[0]]]
      : [[xb - v[1], xb - v[0]], [sb + u[0], sb + u[1]]]);

    const pieza = (nombre, u, v, z, contar = false) => {
      const [x, s] = xs(u, v);
      const hacer = contar && estado === 'cerrada' ? panel : bloque;
      return hacer(comp, nombre, x, banoYs(...s), z);
    };

    // el punto [x, y] de un (u, v)
    const punto = (u, v) => {
      const [x, s] = xs([u, u], [v, v]);
      return [x[0], banoY(s[0])];
    };

    pieza('puerta_ducha', [g / 2.0, g / 2.0 + DG_LARGO], [-g / 2.0, g / 2.0], [platoZ + h, DG_TECHO_HOJA], true);
    // lavabo con su seno, grifo encima y espejo, por la cara del baño
    const cu = lav.centro, mu = lav.ancho / 2.0;
    const caraV = -g / 2.0;
    const lavabo = pieza('lavabo', [cu - mu, cu + mu], [caraV - lav.vuelo, caraV],
      [lav.borde - lav.alto, lav.borde]);
    const seno = pieza('lavabo_seno', [cu - mu + 25, cu + mu - 25], [caraV - lav.vuelo + 25, caraV - 40],
      [lav.borde - lav.alto + 25, lav.borde + 5]);
    restar(comp, lavabo, seno);
    pieza('grifo_cuerpo', [cu - 15, cu + 15], [caraV - 30, caraV], [lav.borde, lav.borde + 70]);
    pieza('grifo_cano', [cu - 12, cu + 12], [caraV - 90, caraV - 30], [lav.borde + 45, lav.borde + 70]);
    pieza('espejo_lavabo', [cu - esp.ancho / 2.0, cu + esp.ancho / 2.0], [caraV - esp.grueso, caraV], [...esp.z]);
    // alcachofa por la cara de la pared, con su brazo
    const ca = alc.centro;
    pieza('ducha_brazo', [ca - 12, ca + 12], [g / 2.0, alc.vuelo], [alc.z + 20, alc.z + 40]);
    cilindro(comp, 'ducha_alcachofa', punto(ca, alc.vuelo), [alc.z, alc.z + 20], alc.diametro / 2.0);
    resumen['ducha_' + estado] = comp.cuerpos.length;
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

// R132: el aire bajo la plataforma, con su aislamiento, la trampilla del
// pasillo y los tubos que suben por la camara del tabique. Corta lo que
// atraviesa en la plataforma, el armario y el tabique.
function aireConductos(plat, armario, fijo) {
  const comp = componente('aire_conductos', RUTA_BANO);
  const a = R.AIRE_CONDUCTOS;
  const t = a.aislamiento;
  // del cerco de la ducha hacia la cama, y del tabique del pasillo hacia la pared
  const x0 = DG_PLATO_X[1] + ESPESOR;
  const caja = {
    x: [x0, x0 + a.ancho + 2 * t],
    y: banoYs(BANO_ANCHO, BANO_ANCHO - a.largo - 2 * t),
    z: [SUELO, SUELO + a.alto + 2 * t],
  };
  if (Math.abs(caja.y[HACIA < 0 ? 1 : 0] - BANO.y_fondo) < ESPESOR) throw new Error('R132: el aire no cabe bajo el armario');
  const equipo = { x: [caja.x[0] + t, caja.x[1] - t], y: [caja.y[0] + t, caja.y[1] - t], z: [caja.z[0] + t, caja.z[1] - t] };
  bloque(comp, 'saphir_comfort_rc', equipo.x, equipo.y, equipo.z);
  const frente = HACIA < 0 ? 0 : 1;           // la cara del pasillo
  const caras = {
    suelo: [caja.x, caja.y, [caja.z[0], equipo.z[0]]],
    techo: [caja.x, caja.y, [equipo.z[1], caja.z[1]]],
    trasera: [[caja.x[0], equipo.x[0]], equipo.y, equipo.z],
    cama: [[equipo.x[1], caja.x[1]], equipo.y, equipo.z],
    registro: [caja.x, frente ? [equipo.y[1], caja.y[1]] : [caja.y[0], equipo.y[0]], equipo.z],
    pared: [caja.x, frente ? [caja.y[0], equipo.y[0]] : [equipo.y[1], caja.y[1]], equipo.z],
  };
  for (const [cara_, [x, y, z]] of Object.entries(caras)) bloque(comp, `saphir_aislamiento_${cara_}`, x, y, z);

  // lo que la caja pisa: los travesaños de la plataforma y el suelo del armario
  for (const cuerpo of [...plat.cuerpos]) {
    if (cuerpo.nombre.endsWith('_tablero')) continue;
    restar(plat, cuerpo, bloque(plat, 'corte_aire', caja.x, caja.y, caja.z));
  }
  restar(armario, armario.cuerpo('armario_wc_suelo'), bloque(armario, 'corte_aire', caja.x, caja.y, caja.z));

  // el conducto impreso: junta las tres bocas de arriba de la cara del pasillo
  // en un tubo de tres canales, que entra en la camara, sube por ella y sale
  // al pasillo cerca del techo. Los tramos que cruzan tienen el alto de las
  // bocas mas su pared.
  const c = a.conducto;
  const cam = TABIQUE_CAMARA;
  const pasillo = cam[HACIA < 0 ? 0 : 1] + HACIA * a.tabique.tablero;
  const tableroPasillo = ord(pasillo, pasillo - HACIA * a.tabique.tablero);
  const yCamara = (cam[0] + cam[1]) / 2.0;
  const zTubos = equipo.z[1] - a.tubos.desde_arriba;
  const zBoca = a.boca.z;
  const hz = a.tubo / 2.0 + c.pared;
  const xc = equipo.x[1] - a.tubos.desde_lado - a.tubos.paso;
  // cada canal con la seccion de una boca, en el fondo que deja la camara
  const canal = Math.PI * (a.tubo / 2.0) ** 2 / (a.tabique.camara - 2 * c.pared);
  const anchoConducto = 3 * canal + 2 * c.tabique + 2 * c.pared;
  // los tres tramos, metidos m hacia dentro; los huecos se abren 1 por los
  // dos extremos y van hasta el centro de la camara
  const tramos = (x, m) => {
    const e = m ? 1.0 : 0.0;
    return [
      [x, [cam[0] + m, cam[1] - m], [zTubos - hz + m, zBoca + hz - m]],
      [x, ord(m ? yCamara : cam[1 - frente], equipo.y[frente] - HACIA * e), [zTubos - hz + m, zTubos + hz - m]],
      [x, ord(m ? yCamara : cam[frente], pasillo + HACIA * e), [zBoca - hz + m, zBoca + hz - m]],
    ];
  };
  const pieza_ = (c_, nombre, cajas) => {
    const [primera, ...resto] = cajas.map((q) => bloque(c_, nombre, ...q));
    for (const otra of resto) unir(c_, primera, otra);
    return primera;
  };
  const xFuera = [xc - anchoConducto / 2.0, xc + anchoConducto / 2.0];
  const conducto = pieza_(comp, 'saphir_conducto', tramos(xFuera, 0.0));
  restar(comp, conducto, pieza_(comp, 'corte_conducto', tramos([xFuera[0] + c.pared, xFuera[1] - c.pared], c.pared)));
  for (let k = 1; k <= 2; k++) {
    const x0 = xFuera[0] + c.pared + k * canal + (k - 1) * c.tabique;
    pieza_(comp, `saphir_conducto_tabique_${k}`, tramos([x0, x0 + c.tabique], c.pared).map(([x, y, z], j) =>
      [x, j ? ord(yCamara, j === 1 ? equipo.y[frente] : pasillo) : y, z]));
  }
  // los pasos del conducto por el aislamiento y por los tableros
  const pasar = (c_, nombre, y, z) => restar(c_, c_.cuerpo(nombre), bloque(c_, 'corte_conducto', xFuera, y, z));
  pasar(comp, 'saphir_aislamiento_registro', [caja.y[frente], equipo.y[frente]].sort((p, q) => p - q), [zTubos - hz, zTubos + hz]);
  pasar(fijo, 'tabique_pasillo_dentro', ord(BANO.y_muro, cam[1 - frente]), [zTubos - hz, zTubos + hz]);
  pasar(fijo, 'tabique_pasillo_fuera', tableroPasillo, [zBoca - hz, zBoca + hz]);

  // la trampilla: el hueco de la rejilla, del ancho del equipo y hasta debajo
  // del conducto, en los dos tableros
  const hueco = { x: equipo.x, z: [equipo.z[0], zTubos - hz - a.trampilla_bajo_tubos] };
  for (const nombre of ['tabique_pasillo_dentro', 'tabique_pasillo_fuera']) {
    restar(fijo, fijo.cuerpo(nombre), bloque(fijo, 'corte_trampilla', hueco.x, ord(pasillo, BANO.y_muro), hueco.z));
  }
  const h = a.trampilla_holgura;
  bloque(comp, 'saphir_trampilla', [hueco.x[0] + h, hueco.x[1] - h], tableroPasillo, [hueco.z[0] + h, hueco.z[1] - h]);
  resumen.aire_conductos = comp.cuerpos.length;
}

// El baño: plataforma, armario, tabiques, puerta, ducha e inodoro.
function bano() {
  // R103: la plataforma del inodoro, de la bisagra al tabique de la cocina
  const plat = componente('plataforma_wc', RUTA_BANO);
  plataforma(plat, 'plataforma_wc',
    { x: [DG_PLATO_X[1], BANO_DENTRO.x[1]], y: banoYs(DG_LINEA, BANO_ANCHO), z: [SUELO, DG_PLATAFORMA_Z] });
  // solo el cerco de la ducha: los otros lados son los tabiques y el armario
  for (const lado of ['x1', 'y0', 'y1']) plat.quitar(plat.cuerpo(`plataforma_wc_cerco_${lado}`));
  const extension = R.EXTENSION_WC;
  const ejeX = DG_PLATO_X[1] + extension.eje_retranqueo;
  const ejeZ = DG_PLATAFORMA_Z - extension.espesor;
  const centroY = (BANO_INODORO.y[0] + BANO_INODORO.y[1]) / 2;
  const tramoY = [centroY - extension.ancho / 2, centroY + extension.ancho / 2];
  const cajeraY = [tramoY[0] - extension.holgura_lateral, tramoY[1] + extension.holgura_lateral];
  // La parte superior llega hasta el eje de la hoja. Debajo se deja sitio
  // para el eje y el movimiento de la hoja plegada.
  const tablero = plat.cuerpo('plataforma_wc_tablero');
  restar(plat, tablero, bloque(plat, 'corte_extension_superior',
    [DG_PLATO_X[1] - 1, ejeX], cajeraY,
    [ejeZ + extension.radio_eje, DG_PLATAFORMA_Z + 1]));
  for (const nombre of ['plataforma_wc_tablero', 'plataforma_wc_cerco_x0']) {
    const pieza = plat.cuerpo(nombre);
    restar(plat, pieza, bloque(plat, 'corte_extension_inferior',
      [DG_PLATO_X[1] - 1, ejeX + extension.radio_eje + 1], cajeraY,
      [ejeZ - extension.fondo - 1, ejeZ + extension.radio_eje]));
  }
  const eje = componente('extension_wc_bisagra', RUTA_BANO);
  eje.poner('extension_wc_eje', cilindroEntre('y', [ejeX, ejeZ], tramoY, extension.radio_eje));
  for (const estado of ['horizontal', 'plegada']) {
    const comp = componente('extension_wc_' + estado, RUTA_BANO);
    const hoja = bloque(comp, 'extension_wc_hoja', [ejeX - extension.fondo, ejeX],
      tramoY, [ejeZ, DG_PLATAFORMA_Z]);
    comp.restar(hoja, cilindroEntre('y', [ejeX, ejeZ], tramoY, extension.radio_eje));
    if (estado === 'plegada') hoja.forma = hoja.forma.rotate(-90, [ejeX, 0, ejeZ], [0, 1, 0]);
    // Cierre y apoyo provisional: se coloca bajo la hoja cuando esta abierta.
    // Su montaje movil y sus anclajes estan pendientes de definir.
    if (estado === 'horizontal') {
      bloque(comp, 'extension_wc_apoyo_provisional',
        [DG_PLATO_X[1], ejeX - extension.espesor], cajeraY,
        [ejeZ - extension.fondo - 1, ejeZ]);
    }
  }
  resumen.plataforma_wc = plat.cuerpos.length;
  // El armario de la ventana y el frente tras el WC comparten una tapa en L.
  const techoWc = BANO_INODORO.z[1];
  const bajoTapa = techoWc - ESPESOR;
  const armario = mueble('armario_wc', RUTA_BANO,
    { x: [DG_PLATO_X[1], BANO_DENTRO.x[1]], y: banoYs(0.0, DG_LINEA - ESPESOR), z: [SUELO, bajoTapa] },
    { trasera: ['y', HACIA < 0 ? 1 : 0], puertas: true, bahias: 2, conTecho: false,
      estantes: [(DG.plataforma - ESPESOR) / (bajoTapa - SUELO)],
      bandas: [[DG_PLATAFORMA_Z + 2.0, bajoTapa]] });

  // Detras del WC, el frente y el suelo apoyan en los tabiques y el armario.
  const muebleTrasWc = componente('mueble_tras_wc', RUTA_BANO);
  const fondoTrasWc = BANO_DENTRO.x[1] - R.MUEBLE_TRAS_WC.profundidad;
  const yTrasWc = banoYs(DG_LINEA, BANO_ANCHO);
  panel(muebleTrasWc, 'mueble_tras_wc_delantera',
    [fondoTrasWc, fondoTrasWc + ESPESOR], yTrasWc, [DG_PLATAFORMA_Z, bajoTapa]);
  panel(muebleTrasWc, 'mueble_tras_wc_suelo',
    [fondoTrasWc + ESPESOR, BANO_DENTRO.x[1]], yTrasWc, [DG_PLATAFORMA_Z, DG_PLATAFORMA_Z + ESPESOR]);
  placa(armario, 'armario_wc_tapa_continua', [
    [DG_PLATO_X[1], banoY(DG_LINEA)], [fondoTrasWc, banoY(DG_LINEA)],
    [fondoTrasWc, banoY(BANO_ANCHO)], [BANO_DENTRO.x[1], banoY(BANO_ANCHO)],
    [BANO_DENTRO.x[1], banoY(0)], [DG_PLATO_X[1], banoY(0)],
  ], [bajoTapa, techoWc]);
  resumen.mueble_tras_wc = muebleTrasWc.cuerpos.length;

  const fijo = componente('tabiques_y_puerta', RUTA_BANO);
  tabiquesYPuerta(fijo);
  const equipo = componente('instalaciones_bano', RUTA_BANO);
  duchaGiratoria(fijo, equipo);
  aireConductos(plat, armario, fijo);
  // el tubo del inodoro baja por la plataforma hasta el suelo de la casa
  wcTiny(equipo, BANO_INODORO, ['x', 1], SUELO, plat);
  const secatoallas = R.SECATOALLAS;
  const centroWcY = (BANO_INODORO.y[0] + BANO_INODORO.y[1]) / 2;
  const toallero = componente('toallero', RUTA_BANO);
  const radioMontante = secatoallas.montante_diametro / 2;
  const ejeToalleroX = BANO_DENTRO.x[1] - secatoallas.fondo + radioMontante;
  const ysToallero = [centroWcY - secatoallas.ancho / 2 + radioMontante,
    centroWcY + secatoallas.ancho / 2 - radioMontante];
  for (const [k, y] of ysToallero.entries()) {
    cilindro(toallero, `secatoallas_montante_${k + 1}`, [ejeToalleroX, y],
      [secatoallas.z, secatoallas.z + secatoallas.alto], radioMontante);
    for (const [j, z] of [secatoallas.z + radioMontante,
      secatoallas.z + secatoallas.alto - radioMontante].entries()) {
      toallero.poner(`secatoallas_soporte_${k + 1}_${j + 1}`,
        cilindroEntre('x', [y, z], [ejeToalleroX, BANO_DENTRO.x[1]], secatoallas.soporte_diametro / 2));
    }
  }
  for (let k = 0; k < secatoallas.tubos; k++) {
    const z = secatoallas.z + radioMontante
      + (secatoallas.alto - secatoallas.montante_diametro) * k / (secatoallas.tubos - 1);
    toallero.poner(`secatoallas_tubo_${k + 1}`,
      cilindroEntre('y', [ejeToalleroX, z], ysToallero, secatoallas.tubo_diametro / 2));
  }
  resumen.instalaciones_bano = equipo.cuerpos.length;

  const centroX = (BANO.x[0] + BANO.x[1]) / 2;
  for (const comp of M.dentroDe(RUTA_BANO)) {
    for (const cuerpo of comp.cuerpos) cuerpo.forma = cuerpo.forma.mirror('YZ', [centroX, 0, 0]);
  }
  chaflanBano(fijo);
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
