// Primitivas y carpinteria del interior, compartidas por las zonas.
// Las cotas que todas las zonas comparten van aqui, derivadas de reglas.js.
import * as R from '../reglas.js';
import {
  caja as cajaForma, cilindro as cilindroForma, cilindroEntre, placa as placaForma, prisma as prismaForma, envolvente, muros, ord, redondear,
} from '../../modelo/geo.js';
import { M, resumen } from './contexto.js';

export const ALTO = R.ALTO_INTERIOR;
export const ESPESOR = R.ESPESOR;
export const SUELO = R.PISO;               // R3: donde posan los muebles
export const { TRASERA, FRONTAL, COSTADO_PUERTA, COSTADO_COCINA } = R;
export const VUELO = R.FRENTE.vuelo;

// ------------------------------------------------------------------- planta
// R84: la carcasa de la encimera acaba donde empieza su tablero
export const COTA_ENCIMERA = SUELO + R.ENCIMERA.hueco + R.ENCIMERA.tablero;
export const CAMA_PIES = R.CAMA_PIES;
// --------------------------------------------------------------- primitivas
export const componente = (nombre, ruta) => M.nuevo(ruta, nombre);

export function bloque(comp, nombre, x, y, z) {
  const forma = cajaForma(x, y, z);
  return forma ? comp.poner(nombre, forma) : null;
}

// Cilindro vertical. centro es [x, y] y la base va en z = alto[0].
export function cilindro(comp, nombre, centro, alto, radio) {
  return comp.poner(nombre, cilindroForma(centro, alto, radio));
}

// Corta un cuerpo con otro del mismo componente, que se gasta en el corte.
export function restar(comp, objetivo, herramienta) {
  comp.quitar(herramienta);
  return comp.restar(objetivo, herramienta.forma);
}

// Une un cuerpo con otro del mismo componente, que desaparece en la union.
export function unir(comp, objetivo, herramienta) {
  comp.quitar(herramienta);
  return comp.unir(objetivo, herramienta.forma);
}

// Extruye una seccion [[a, z], ...] por un eje horizontal, centrada en centro.
// Sirve para piezas que no son cajas, como el respaldo trapezoidal del sofa.
export function prisma(comp, nombre, eje, centro, longitud, seccion) {
  return comp.poner(nombre, prismaForma(eje, centro, longitud, seccion));
}

export function apuntar(comp, nombre, espesor, ancho, largo) {
  const r1 = (v) => Math.round(v * 10) / 10;
  M.despiece.push({ ruta: comp.clave, mueble: comp.nombre, pieza: nombre, espesor: r1(espesor),
    largo: r1(largo), ancho: r1(ancho), area_m2: Math.round(largo * ancho / 1e3) / 1e3 });
}

export const tres = (x, y, z) => [x[1] - x[0], y[1] - y[0], z[1] - z[0]].sort((a, b) => a - b);

// Un tablero: un bloque que ademas va al despiece.
export function panel(comp, nombre, x, y, z) {
  const cuerpo = bloque(comp, nombre, x, y, z);
  if (cuerpo) apuntar(comp, nombre, ...tres(x, y, z));
  return cuerpo;
}

// Extruye un contorno en planta entre dos cotas (R69).
//
// El despiece la cuenta por su rectangulo envolvente, que es la plancha de la
// que sale. Si se pliega, hay que darle el desarrollo a mano.
export function placa(comp, nombre, contorno, z, despiece = null) {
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

export function envolventeDe(cajas) {
  const salida = {};
  for (const eje of ['x', 'y', 'z']) {
    salida[eje] = [Math.min(...cajas.map((c) => c[eje][0])), Math.max(...cajas.map((c) => c[eje][1]))];
  }
  return salida;
}

// Cota de una pared del mueble y el sentido que apunta hacia dentro.
export function cara(c, [eje, lado]) {
  return [c[eje][lado], lado === 1 ? -1.0 : 1.0];
}

// Cara que da a la pared mas cercana: ahi va la trasera del mueble.
//
// Cuando dos caras estan a la misma distancia gana la primera de la lista,
// que no tiene por que ser la que interesa. Con forzada se dice cual es la
// trasera y se acaba la discusion.
export function caraTrasera(c, forzada = null) {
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

export const otroEje = (eje) => (eje === 'x' ? 'y' : 'x');

// Arma {x, y, z} a partir de los tramos de un eje, del otro horizontal y de z.
export const ejes = (eje, a, otro, b, z) => ({ [eje]: a, [otro]: b, z });

// ------------------------------------------------------------ carpinteria
// Caja de paneles con el frente abierto, la trasera contra la pared.
//
// reborde es lo que los costados suben por encima del techo (R100). Con
// delantera el frente se cierra con una tapa como la trasera (R101).
// inicioCostados da la cota inferior de los costados que se acortan (R127).
// Con sueloEncima el suelo ocupa el ancho entero y los costados arrancan
// sobre el; con techoEncima el techo ocupa el ancho entero y los costados
// se cortan bajo el (R148). Sin ninguna de las dos, suelo y techo van
// entre los costados, que llegan de abajo arriba. Con sinTrasera no hay
// panel trasero y el suelo, el techo y los costados llegan hasta la
// pared (R150).
export function carcasa(comp, nombre, c, { t = ESPESOR, trasera = null, reborde = 0.0,
  delantera = false, inicioCostados = [], conTecho = true, recorteTrasera = [0, 0],
  sueloEncima = false, techoEncima = false, sinTrasera = false } = {}) {
  const [eje, lado] = caraTrasera(c, trasera);
  const otro = otroEje(eje);
  let tras, dentro;
  if (lado === 0) {
    tras = [c[eje][0], c[eje][0] + t]; dentro = [c[eje][0] + t, c[eje][1]];
  } else {
    tras = [c[eje][1] - t, c[eje][1]]; dentro = [c[eje][0], c[eje][1] - t];
  }
  if (sinTrasera) dentro = c[eje];
  let e;
  if (!sinTrasera) {
    e = ejes(eje, tras, otro, [c[otro][0] + recorteTrasera[0], c[otro][1] - recorteTrasera[1]], c.z);
    panel(comp, nombre + '_trasera', e.x, e.y, e.z);
  }
  if (delantera) {
    const delante = lado === 0 ? [dentro[1] - t, dentro[1]] : [dentro[0], dentro[0] + t];
    dentro = lado === 0 ? [dentro[0], dentro[1] - t] : [dentro[0] + t, dentro[1]];
    e = ejes(eje, delante, otro, c[otro], c.z);
    panel(comp, nombre + '_delantera', e.x, e.y, e.z);
  }
  [c[otro][0], c[otro][1] - t].forEach((extremo, k) => {
    const fondoCostado = recorteTrasera[k] ? [dentro[0] + R.PERFIL_CAMA, dentro[1] - (R.PERFIL_CAMA - t)] : dentro;
    const zCostado = [
      sueloEncima ? Math.max(inicioCostados[k] ?? c.z[0], c.z[0] + t) : (inicioCostados[k] ?? c.z[0]),
      techoEncima ? c.z[1] - t + reborde : c.z[1] + reborde];
    e = ejes(eje, fondoCostado, otro, [extremo, extremo + t], zCostado);
    panel(comp, `${nombre}_costado${k + 1}`, e.x, e.y, e.z);
  });
  const entre = [c[otro][0] + t, c[otro][1] - t];
  e = ejes(eje, dentro, otro, sueloEncima ? c[otro] : entre, [c.z[0], c.z[0] + t]);
  panel(comp, nombre + '_suelo', e.x, e.y, e.z);
  if (conTecho) {
    e = ejes(eje, dentro, otro, techoEncima ? c[otro] : entre, [c.z[1] - t, c.z[1]]);
    panel(comp, nombre + '_techo', e.x, e.y, e.z);
  }
}

export const cerca = (a, b, tol = 1e-3) => Math.abs(a - b) < tol;
export const mismoPunto = (p, q) => cerca(p.x, q.x) && cerca(p.y, q.y) && cerca(p.z, q.z);
export const esArista = (e, [p, q]) => (mismoPunto(e.startPoint, p) && mismoPunto(e.endPoint, q))
  || (mismoPunto(e.startPoint, q) && mismoPunto(e.endPoint, p));

// Redondea el canto de arriba de la punta de cada costado (R100).
//
// La punta es la que queda mas lejos de la trasera, o sea la del paso.
export function redondearPunta(comp, nombre, radio) {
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

export function estante(comp, nombre, c, cotas, trasera = null, t = ESPESOR) {
  const [eje, lado] = caraTrasera(c, trasera);
  const otro = otroEje(eje);
  const dentro = lado === 0 ? [c[eje][0] + t, c[eje][1]] : [c[eje][0], c[eje][1] - t];
  const entre = [c[otro][0] + t, c[otro][1] - t];
  cotas.forEach((z, k) => {
    const e = ejes(eje, dentro, otro, entre, [z, z + t]);
    panel(comp, `${nombre}_estante${k + 1}`, e.x, e.y, e.z);
  });
}

// El garaje bajo la cama (R7): cuatro paredes sobre el contrachapado. La tapa es la base del
// colchon, que es del dormitorio (R118).
//
// La pared de los pies, la frontal, sube hasta `pies`. c.z[1] es la cara de
// arriba de la base del colchon. Las otras tres paredes llegan hasta la estructura.
export function cajaGaraje(comp, nombre, c, pies, t = ESPESOR) {
  const dentroZ = [c.z[0], R.BAJO_ESTRUCTURA_CAMA];
  const frontalX = [c.x[0], c.x[0] + t];
  const finArmarios = R.TABIQUE_PASILLO.exterior - R.BAJO_CAMA.separacion_bano;
  const altoArmarios = c.z[1] - t - R.BAJO_CAMA.fijo;
  panel(comp, nombre + '_faldon', frontalX, c.y, [dentroZ[0], SUELO]);
  panel(comp, nombre + '_tabique_bano', frontalX, [finArmarios, c.y[1]], [SUELO, pies]);
  const borde = panel(comp, nombre + '_borde_cama', frontalX, [c.y[0], finArmarios], [altoArmarios, pies]);
  const { diametro, separacion, margen } = R.BAJO_CAMA.ventilacion;
  const paso = diametro + separacion;
  const cuantos = Math.floor((finArmarios - c.y[0] - 2 * margen - diametro) / paso) + 1;
  const centro = (c.y[0] + finArmarios) / 2;
  for (let i = 0; i < cuantos; i++) {
    const y = centro + (i - (cuantos - 1) / 2) * paso;
    comp.restar(borde, cilindroEntre('x', [y, c.z[1] + R.FROLI.alto / 2],
      [frontalX[0] - 1, frontalX[1] + 1], diametro / 2));
  }
  panel(comp, nombre + '_trasera', [c.x[1] - t, c.x[1]], c.y, dentroZ);
  const dentroX = [c.x[0] + t, c.x[1] - t];
  panel(comp, nombre + '_costado1', dentroX, [c.y[0], c.y[0] + t], dentroZ);
  panel(comp, nombre + '_costado2', dentroX, [c.y[1] - t, c.y[1]], dentroZ);
}

// Puerta o cajon: panel que sobresale del frente del mueble.
export function frente(comp, nombre, c, eje, lado, rango, z) {
  const cara_ = lado === 1 ? c[eje][1] : c[eje][0];
  const signo = lado === 1 ? 1 : -1;
  const e = ejes(eje, ord(cara_, cara_ + signo * VUELO), otroEje(eje), rango, z);
  return panel(comp, nombre, e.x, e.y, e.z);
}

// Tapas y puertas de un mueble, en la cara que da a la habitacion (R26).
//
// La cara de servicio es la contraria a la trasera, que es la que toca la
// pared. bahias parte el frente a lo ancho y bandas a lo alto; anchos da
// el ancho de cada bahia en orden, si no son iguales. Las bahias
// de ciegas son la misma pieza, con nombre de tapa_ciega: no abren (R149).
export function frentes(comp, nombre, c, { bahias = 1, bandas = null, t = ESPESOR, trasera = null,
  ciegas = [], anchos = null } = {}) {
  const [eje, ladoTrasera] = caraTrasera(c, trasera);
  const lado = ladoTrasera === 1 ? 0 : 1;
  const otro = otroEje(eje);
  const junta = R.FRENTE.junta;
  bandas = bandas || [[c.z[0] + t, c.z[1] - t]];
  const paso = (c[otro][1] - c[otro][0]) / bahias;
  const tramos = [];
  if (anchos) {
    let desde = c[otro][0];
    for (const ancho of anchos) { tramos.push([desde, desde + ancho]); desde += ancho; }
  }
  bandas.forEach((banda, i) => {
    for (let k = 0; k < bahias; k++) {
      const tramo = anchos ? tramos[k] : [c[otro][0] + paso * k, c[otro][0] + paso * (k + 1)];
      const rango = [tramo[0] + junta / 2, tramo[1] - junta / 2];
      const etiqueta = ciegas.includes(k + 1) ? `${nombre}_tapa_ciega_${k + 1}`
        : bandas.length === 1 ? `${nombre}_puerta_${k + 1}` : `${nombre}_tapa_${i + 1}_${k + 1}`;
      frente(comp, etiqueta, c, eje, lado, rango, banda);
    }
  });
}

// Un mueble de una pieza: carcasa, estantes y puertas.
export function mueble(nombre, ruta, c, { trasera = null, puertas = false, bahias = null,
  estantes = [], bandas = null, reborde = null, delantera = false, inicioCostados = [], t = ESPESOR } = {}) {
  const comp = componente(nombre, ruta);
  carcasa(comp, nombre, c, { t, trasera, reborde: reborde ? reborde.alto : 0.0, delantera, inicioCostados });
  if (reborde) redondearPunta(comp, nombre, reborde.radio);
  const alto = c.z[1] - c.z[0];
  const cotas = estantes.map((f) => c.z[0] + alto * f);
  if (cotas.length) estante(comp, nombre, c, cotas, trasera, t);
  if (puertas) {
    frentes(comp, nombre, c, { t, trasera, bandas, bahias: Math.trunc(bahias || R.FRENTE.bahias_altos) });
  }
  resumen[nombre] = comp.cuerpos.length;
  return comp;
}

// Un alto contra la pared, con sus puertas (R80), sin trasera (R150). El
// suelo solapa por fuera de los costados y el techo va entre ellos (R148).
export function altoDePared(nombre, ruta, c, { trasera = null, t = ESPESOR, ciegas = [],
  conParedes = true, anchos = null } = {}) {
  const comp = componente(nombre, ruta);
  carcasa(comp, nombre, c, { t, trasera, sueloEncima: true, sinTrasera: true });
  // Entre dos puertas contiguas, una pared de contrachapado HPL blanco de 10 (R151).
  // conParedes puede ser la lista de juntas que llevan pared: el numero
  // de la bahia anterior a cada junta.
  if (conParedes) {
    const [eje] = caraTrasera(c, trasera);
    const otro = otroEje(eje);
    const bahias = Math.trunc(R.FRENTE.bahias_altos);
    const paso = (c[otro][1] - c[otro][0]) / bahias;
    const g = R.PARED_ENTRE_PUERTAS;
    const juntas = Array.isArray(conParedes) ? conParedes
      : Array.from({ length: bahias - 1 }, (_, i) => i + 1);
    for (const k of juntas) {
      const centro = c[otro][0] + (anchos ? anchos.slice(0, k).reduce((a, b) => a + b, 0) : paso * k);
      const e = ejes(eje, c[eje], otro, [centro - g / 2, centro + g / 2], [c.z[0] + t, c.z[1] - t]);
      panel(comp, nombre + '_pared_' + k, e.x, e.y, e.z);
    }
  }
  // La puerta cubre el suelo y el techo: solo deja media junta por borde (R26).
  const m = R.FRENTE.junta / 2;
  frentes(comp, nombre, c, { trasera, t, bahias: Math.trunc(R.FRENTE.bahias_altos),
    bandas: [[c.z[0] + m, c.z[1] - m]], ciegas, anchos });
  resumen[nombre] = comp.cuerpos.length;
  return comp;
}

// Suelo elevado: tablero, cerco perimetral y perfiles interiores (R3). Con
// perfil, el cerco y los perfiles son de esa sección, sin despiece. Con
// apoyos, los perfiles interiores son los dados y no travesaños espaciados.
export function plataforma(comp, nombre, c, perfil = 0, tableros = null, apoyos = null) {
  const t = ESPESOR;
  const borde = perfil || t;
  const pieza = perfil ? bloque : panel;
  const tablero = [c.z[1] - t, c.z[1]];
  const cerco = [c.z[0], tablero[0]];
  if (tableros) {
    for (const [sufijo, x, y] of tableros) panel(comp, `${nombre}_${sufijo}`, x, y, tablero);
  } else {
    panel(comp, nombre + '_tablero', c.x, c.y, tablero);
  }
  pieza(comp, nombre + '_cerco_x0', [c.x[0], c.x[0] + borde], c.y, cerco);
  pieza(comp, nombre + '_cerco_x1', [c.x[1] - borde, c.x[1]], c.y, cerco);
  for (const [lado, banda] of [[0, [c.y[0], c.y[0] + borde]], [1, [c.y[1] - borde, c.y[1]]]]) {
    pieza(comp, `${nombre}_cerco_y${lado}`, [c.x[0] + borde, c.x[1] - borde], banda, cerco);
  }
  if (apoyos) {
    for (const [sufijo, x, y] of apoyos) pieza(comp, `${nombre}_${sufijo}`, x, y, cerco);
  } else {
    const largo = c.x[1] - c.x[0] - 2 * borde;
    const huecos = Math.max(1, Math.trunc(largo / R.SUELO_ELEVADO.travesanos + 0.999));
  for (let k = 1; k < huecos; k++) {
      const centro = c.x[0] + borde + (largo / huecos) * k;
      pieza(comp, `${nombre}_travesano${k}`, [centro - borde / 2, centro + borde / 2],
        [c.y[0] + borde, c.y[1] - borde], cerco);
    }
  }
}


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

// Corta un hueco en las piezas de las paredes a las que llega.
export function cortarMuro(x, y, z) {
  const paredes = M.buscar('paredes');
  const herramienta = cajaForma(x, y, z);
  for (const muro of M.dentroDe(paredes.ruta)) {
    for (const cuerpo of muros(muro, herramienta)) muro.restar(cuerpo, herramienta);
  }
}
