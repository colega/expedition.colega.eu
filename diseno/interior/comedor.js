// El comedor: sofa en L, mesa, aparador, altos y el circuito de agua (R19).
import * as R from '../reglas.js';
import {
  caja as cajaForma, cilindro as cilindroForma, prisma as prismaForma, cilindroEntre, ord, redondear, COMEDOR,
} from '../../modelo/geo.js';
import {
  componente, bloque, cilindro, restar, prisma, panel, placa, otroEje, frente, mueble, altoDePared, COTA_ENCIMERA, ALTO, ESPESOR, SUELO, TRASERA, COSTADO_PUERTA,
} from './utiles.js';
import { M, resumen } from './contexto.js';

const T = R.ESPESOR_MUEBLE; // R147: tableros de los muebles del comedor de 15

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

const bajoTapaSofa = (suelo) => suelo + R.ASIENTO - R.COJIN_ASIENTO - T;

// Modulo de sofa: fondo, lados, tapa, cojin corrido y respaldos.
//
// paredes es una lista de [eje, lado, rango] con las paredes que llevan
// respaldo. Los lados interiores del hueco del deposito quedan como largueros.
function moduloSofa(comp, nombre, c, paredes, largueros = []) {
  const t = T;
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
  const base = tramo.z[0] + T;
  const radio = r.diametro / 2;
  const centroY = tramo.y[1] - T - r.margen_pasillo - radio;
  const ejeZ = base + r.alto - radio;
  const cola = tramo.x[0] + T + r.margen_trasera;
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
  const pared = tramo.y[0] + T;
  const y = pared + r.eje_desde_costado;
  const z = bajoTapaSofa(tramo.z[0]) - r.margen_tapa;
  const entrada = tramo.x[0] + T + r.margen_trasera;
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
  const base = suelo + T;
  const retranqueo = T + margen / 2;
  const x = [retorno.x[0] + retranqueo, aparador.x[1] - retranqueo];
  const y = [aparador.y[0] + retranqueo, aparador.y[1] - retranqueo];
  const z = [base + margen_inferior, bajoTapaSofa(suelo) - (margen - margen_inferior)];
  const [ix, iy, iz] = [x, y, z].map(([inicio, fin]) => [inicio + pared, fin - pared]);
  // El desague queda alineado con la tapa, entre travesaños del falso suelo.
  const centro = [retorno.x[0] + (retorno.x[1] - retorno.x[0]) * tapa.fraccion_x,
    (retorno.y[0] + retorno.y[1]) / 2];
  const fondoDesague = SUELO - ESPESOR - desague.bajo_tablero; // ESPESOR: el tablero del suelo elevado (R3)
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
export function comedor() {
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
  const cabinaArcon = tramo.x[1] - T;
  const costadoArcon = tramo.y[0] + T;
  bombaAgua(cabinaArcon, costadoArcon, SUELO + T, presion.bomba);
  vasoExpansion(cabinaArcon, costadoArcon, SUELO + T, presion.vaso);

  const m = R.MESA;
  const comp = componente('mesa', COMEDOR);
  mesa(comp, 'mesa', { x: [...m.x], y: [...m.y], z: [SUELO, SUELO + m.alto] });
  resumen.mesa = comp.cuerpos.length;

  // R66: el alto, de la trasera al final del comedor
  altoDePared('altos_comedor', COMEDOR,
    { x: [TRASERA, R.FIN_COMEDOR], y: [COSTADO_PUERTA, COSTADO_PUERTA + R.ALTO_COMEDOR_FONDO],
      z: [R.ALTOS_BAJO_COMEDOR, ALTO] },
    { trasera: ['y', 0], t: T });

  // R36: el aparador, del final del sofa al del comedor y hasta cubrir el
  // retorno, a la altura de la encimera
  const a = R.APARADOR;
  const aparador = { x: [fin, R.FIN_COMEDOR], y: [COSTADO_PUERTA, retorno.y[1]], z: [SUELO, COTA_ENCIMERA] };
  mueble('aparador', COMEDOR, aparador, { trasera: ['y', 0], puertas: true, t: T, bahias: a.bahias,
    estantes: a.estantes, reborde: R.APARADOR_REBORDE, inicioCostados: [bajoTapaSofa(SUELO)] });
  return depositoAgua(sofa, retorno, aparador);
}
