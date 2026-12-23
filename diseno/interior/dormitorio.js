// El dormitorio: cama, sus altos en U, el garaje bajo la cama y el suelo elevado (R118).
import * as R from '../reglas.js';
import {
  caja as cajaForma, placa as placaForma, cilindroEntre, DORMITORIO, GARAJE, INTERIOR,
} from '../../modelo/geo.js';
import {
  componente, bloque, restar, unir, prisma, panel, placa, carcasa, estante, cajaGaraje, altoDePared, plataforma, ALTO, ESPESOR, SUELO, TRASERA, FRONTAL, COSTADO_PUERTA, COSTADO_COCINA, VUELO, CAMA_PIES,
} from './utiles.js';
import { M, resumen } from './contexto.js';

const BANO_CARA_PASILLO = R.TABIQUE_PASILLO.exterior;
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
function bajoCama(base) {
  const B = R.BAJO_CAMA;
  const J = R.FRENTE.junta;
  const detras = CAMA_PIES + ESPESOR;
  const x = [detras, R.TRAMPILLA_GARAJE.x[0]];
  const y0 = COSTADO_PUERTA + ESPESOR;
  const fin = BANO_CARA_PASILLO - B.separacion_bano;
  const ys = [y0, y0 + B.zapatero, fin - B.armarios, fin];
  const z = [0, base - B.fijo];
  const dentroZ = [z[0] + ESPESOR, z[1] - ESPESOR];
  const puertaZ = [SUELO + J, z[1] - J];
  // Las puertas van a ras de los paneles fijos y dejan la junta de R26.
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

  // El módulo de ropa: ropa sucia abajo y dos compartimentos encima.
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
    bloque(comp, nombre, [x, x + p.grueso], [yFin - p.largo, yFin], [0, p.ancho]);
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
  const zc = B.carril.alto;
  const zb = zc + B.grueso;
  const comp = componente('bandeja_bicis', GARAJE);
  bloque(comp, 'carril_bandeja_1', [x[0], x[0] + B.carril.ancho], y, [0, zc]);
  bloque(comp, 'carril_bandeja_2', [x[1] - B.carril.ancho, x[1]], y, [0, zc]);
  bloque(comp, 'bandeja_bicis', x, y, [zc, zb]);
  resumen.bandeja_bicis = comp.cuerpos.length;
}

// Cama atravesada contra la cabina y sus altos en U. Sin escalon (R101).
export function dormitorio() {
  const cama = R.CAMA;
  const somier = cama.somier;
  const c = { x: [CAMA_PIES, FRONTAL], y: [COSTADO_PUERTA, COSTADO_COCINA], z: [0.0, somier] };
  const comp = componente('cama', DORMITORIO);
  // R7, R118: del fondo a la base del colchon es el garaje
  const garaje = componente('garaje', GARAJE);
  cajaGaraje(garaje, 'garaje', c, cama.pies);
  bajoCama(c.z[1] - ESPESOR);
  lavadora();
  bandejaBicis(plegables());
  resumen.garaje = garaje.cuerpos.length;
  const perros = [...R.CAMA_PERROS];                                // R53
  const colchonZ = [somier + R.FROLI.alto, somier + R.FROLI.alto + cama.colchon];
  const lecho = R.CAMA_LECHO_X;                                     // R118
  panel(comp, 'base_colchon', lecho, c.y, [somier - ESPESOR, somier]);
  const f = R.FROLI, ancho = f.elemento / 2, brazo = f.elemento / 6;
  const froli = componente('froli', DORMITORIO);
  for (let i = 0; i < f.filas_x; i++) for (let j = 0; j < f.filas_y; j++) {
    const x = (lecho[0] + lecho[1] + (2 * i + 1 - f.filas_x) * f.paso) / 2;
    const y = (c.y[0] + c.y[1] + (2 * j + 1 - f.filas_y) * f.paso) / 2;
    const contorno = [[-brazo, -ancho], [brazo, -ancho], [brazo, -brazo], [ancho, -brazo],
      [ancho, brazo], [brazo, brazo], [brazo, ancho], [-brazo, ancho],
      [-brazo, brazo], [-ancho, brazo], [-ancho, -brazo], [-brazo, -brazo]]
      .map(([dx, dy]) => [x + dx, y + dy]);
    froli.poner(`froli_${i + 1}_${j + 1}`, placaForma(contorno, [somier, colchonZ[0]]));
  }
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
    const alto = [0, R.BAJO_ESTRUCTURA_CAMA];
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

  // R65: los altos en U. El de los pies, sobre los perros, de 400 (R97).
  // La cuarta puerta de los dos altos laterales es tapa ciega (R149).
  altoDePared('alto_pies', DORMITORIO,
    { x: [CAMA_PIES, FRONTAL], y: perros, z: [R.ALTOS_BAJO_COCINA, ALTO] },
    { trasera: ['y', 1], t: R.ESPESOR_MUEBLE, ciegas: [4] });
  // el del fondo, entre las caras de las puertas de los dos de los costados
  const yAlmohadas = [COSTADO_PUERTA, COSTADO_PUERTA + R.ALTO_COMEDOR_FONDO];
  altoDePared('alto_cabina', DORMITORIO,
    { x: [FRONTAL - R.ALTO_FONDO_CAMA, FRONTAL], y: [yAlmohadas[1] + VUELO, perros[0] - VUELO],
      z: [R.ALTOS_BAJO_CAMA, ALTO] }, { t: R.ESPESOR_MUEBLE });
  // el de las almohadas, con el fondo del alto del comedor (R68)
  altoDePared('alto_almohadas', DORMITORIO,
    { x: [CAMA_PIES, FRONTAL], y: yAlmohadas, z: [R.ALTOS_BAJO_CAMA, ALTO] },
    { trasera: ['y', 0], t: R.ESPESOR_MUEBLE, ciegas: [4] });
}

// R3: de la trasera a los pies de la cama y de costado a costado. El tablero
// va partido en siete piezas rectangulares definidas por la planta de los
// muebles que cubren, derivadas de sus reglas: bajo el sofa tramo, bajo la
// cocina hasta la esquina del baño, bajo el deposito (aparador y retorno),
// por el pasillo entre el baño y el frente del retorno y el aparador, bajo
// toda la planta del baño, enfrente de la puerta hasta el baño, y el centro
// del salon entre el tramo, la cocina, el deposito y el pasillo. Si cambia
// el tamaño de un mueble de referencia, hay que revisar los tableros que se
// apoyan en el.
export function sueloElevado(pasoDesague) {
  const comp = componente('suelo_elevado', INTERIOR);
  const s = R.SOFA;
  const xTramo = s.fin_x - s.fondo;              // fin del tramo; arranque del retorno
  const yTramo = COSTADO_PUERTA + s.fondo;       // frente del tramo y de la esquina
  const yRetorno = yTramo + s.retorno;           // frente del retorno y del aparador
  const yBano = R.TABIQUE_PASILLO.exterior;      // cara del baño que da al pasillo
  const tableros = [
    ['sofa_tramo', [TRASERA, xTramo], [COSTADO_PUERTA, yTramo]],
    ['centro', [TRASERA, xTramo], [yTramo, yBano]],
    ['cocina', [TRASERA, R.BANO.x[0]], [yBano, COSTADO_COCINA]],
    ['deposito', [xTramo, R.FIN_COMEDOR], [COSTADO_PUERTA, yRetorno]],
    ['pasillo', [xTramo, R.FIN_COMEDOR], [yRetorno, yBano]],
    ['bano', R.BANO.x, [yBano, COSTADO_COCINA]],
    ['entrada', [R.FIN_COMEDOR, CAMA_PIES], [COSTADO_PUERTA, yBano]],
  ];
  const borde = R.SUELO_ELEVADO.perfil;
  const mitad = R.SUELO_ELEVADO.junta / 2;
  const dentro = { x: [TRASERA + borde, CAMA_PIES - borde],
    y: [COSTADO_PUERTA + borde, COSTADO_COCINA - borde] };
  const banda = (c) => [c - mitad, c + mitad];
  // Perfiles de junta individuales de 40 x 80 bajo las juntas entre
  // tableros, como piezas que se compran y se cortan: los de x van
  // continuos y los de y recortados entre ellos. Cada tablero apoya en
  // su lado de 40 del perfil y atornilla a el (R3, R146).
  const apoyos = [
    ['perfil_x_tramo', banda(xTramo), [dentro.y[0], yBano + mitad]],
    ['perfil_x_bano', banda(R.BANO.x[0]), [yBano - mitad, dentro.y[1]]],
    ['perfil_x_entrada', banda(R.FIN_COMEDOR), [dentro.y[0], yBano + mitad]],
    ['perfil_y_tramo', [dentro.x[0], xTramo - mitad], banda(yTramo)],
    ['perfil_y_retorno', [xTramo + mitad, R.FIN_COMEDOR - mitad], banda(yRetorno)],
    ['perfil_y_bano_1', [dentro.x[0], xTramo - mitad], banda(yBano)],
    ['perfil_y_bano_2', [xTramo + mitad, R.BANO.x[0] - mitad], banda(yBano)],
    ['perfil_y_bano_3', [R.BANO.x[0] + mitad, R.FIN_COMEDOR - mitad], banda(yBano)],
    ['perfil_y_bano_4', [R.FIN_COMEDOR + mitad, dentro.x[1]], banda(yBano)],
  ];
  plataforma(comp, 'suelo_elevado',
    { x: [TRASERA, CAMA_PIES], y: [COSTADO_PUERTA, COSTADO_COCINA], z: [0.0, SUELO] },
    R.SUELO_ELEVADO.perfil, tableros, apoyos);
  comp.restar(comp.cuerpo('suelo_elevado_deposito'), pasoDesague);
  resumen.suelo_elevado = comp.cuerpos.length;
}
