import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { barridoBano } from './barrido.js';
import { iniciar } from './oc_node.js';
import { construir } from './camion.js';
import { envolvente } from './geo.js';
import { measureVolume } from 'replicad';

test('el despiece y las cotas del baño corresponden al modelo', async () => {
  await iniciar();
  const modelo = construir();
  const sueloCaja = modelo.componentes.get('Caja/paredes/pared_suelo').cuerpo('contrachapado_suelo').forma;
  const limitesSuelo = envolvente(sueloCaja);
  assert.ok(limitesSuelo.x[0] <= modelo.reglas.TRASERA && limitesSuelo.x[1] >= modelo.reglas.FRONTAL);
  assert.ok(limitesSuelo.y[0] <= modelo.reglas.COSTADO_PUERTA && limitesSuelo.y[1] >= modelo.reglas.COSTADO_COCINA);
  for (const lado of ['pared_costado_izq', 'pared_costado_der', 'pared_frontal']) {
    const panel = modelo.componentes.get(`Caja/paredes/${lado}`).cuerpos.find(p => p.nombre.startsWith('panel_'));
    assert.equal(envolvente(panel.forma).z[0], limitesSuelo.z[0] - modelo.reglas.MURO.faldon);
    for (const pared of modelo.componentes.get(`Caja/paredes/${lado}`).cuerpos) {
      assert.ok(measureVolume(sueloCaja.clone().intersect(pared.forma.clone())) < 1, `suelo / ${pared.nombre}`);
    }
  }
  const garaje = modelo.componentes.get('Caja/Interior/Garaje/garaje');
  assert.equal(garaje.cuerpo('garaje_fondo'), null);
  for (const [componente, nombre] of [['estructura_cama', 'montante_pies_1'],
    ['mesa_plegable', 'mesa_plegable'], ['sillas_plegables', 'silla_plegable_1'],
    ['bandeja_bicis', 'carril_bandeja_1'], ['electrico', 'bateria1'],
    ['mampara', 'carril_mampara_abajo_1']]) {
    const pieza = modelo.componentes.get(`Caja/Interior/Garaje/${componente}`).cuerpo(nombre);
    assert.equal(envolvente(pieza.forma).z[0], 0, nombre);
  }
  assert.equal(envolvente(modelo.componentes.get('Caja/Interior/Dormitorio/cama').cuerpo('base_colchon').forma).z[1], modelo.reglas.CAMA.somier);
  const bandeja = modelo.componentes.get('Caja/Interior/Garaje/bandeja_bicis').cuerpo('bandeja_bicis');
  assert.ok(envolvente(bandeja.forma).z[0] >= modelo.reglas.TRAMPILLA_GARAJE.z[0]);
  const frontal = ['garaje_faldon', 'garaje_tabique_bano', 'garaje_borde_cama'].map(n => garaje.cuerpo(n));
  assert.ok(frontal.every(Boolean));
  assert.equal(garaje.cuerpo('garaje_frontal'), null);
  const v = modelo.reglas.BAJO_CAMA.ventilacion;
  const ancho = envolvente(frontal[2].forma).y;
  const cuantos = Math.floor((ancho[1] - ancho[0] - 2 * v.margen - v.diametro) / (v.diametro + v.separacion)) + 1;
  assert.equal(cuantos, 38);
  assert.ok((ancho[1] - ancho[0] - (cuantos - 1) * (v.diametro + v.separacion) - v.diametro) / 2 >= v.margen);
  const R = modelo.reglas;
  const finArmarios = R.TABIQUE_PASILLO.exterior - R.BAJO_CAMA.separacion_bano;
  const volumenFrontal = R.ESPESOR * (R.INTERIOR.ancho * R.PISO
    + (R.COSTADO_COCINA - finArmarios) * (R.CAMA.pies - R.PISO)
    + (finArmarios - R.COSTADO_PUERTA) * (R.CAMA.pies - (R.CAMA.somier - R.ESPESOR - R.BAJO_CAMA.fijo)));
  const volumenTaladros = cuantos * Math.PI * (v.diametro / 2) ** 2 * modelo.reglas.ESPESOR;
  assert.ok(Math.abs(frontal.reduce((s, pieza) => s + measureVolume(pieza.forma), 0) - volumenFrontal + volumenTaladros) < 500);
  const cama = modelo.componentes.get('Caja/Interior/Dormitorio/cama');
  const baseCama = envolvente(cama.cuerpo('base_colchon').forma);
  const colchon = envolvente(cama.cuerpo('colchon').forma);
  const perros = envolvente(cama.cuerpo('colchoneta_perros').forma);
  const muelles = modelo.componentes.get('Caja/Interior/Dormitorio/froli').cuerpos;
  assert.equal(muelles.length, modelo.reglas.FROLI.filas_x * modelo.reglas.FROLI.filas_y);
  assert.ok(!modelo.despiece.some((p) => p.pieza.startsWith('froli_')));
  for (const muelle of muelles) {
    const b = envolvente(muelle.forma);
    assert.ok(Math.abs(b.z[0] - baseCama.z[1]) < 0.01 && Math.abs(b.z[1] - colchon.z[0]) < 0.01);
    assert.ok(b.x[0] >= baseCama.x[0] && b.x[1] <= baseCama.x[1]);
    assert.ok(b.y[0] >= baseCama.y[0] && b.y[1] <= baseCama.y[1]);
  }
  assert.equal(colchon.z[1], 1057);
  assert.equal(colchon.z[1] - colchon.z[0], 150);
  assert.deepEqual(perros.z, colchon.z);
  const ropa = modelo.componentes.get('Caja/Interior/Garaje/armarios_ropa');
  for (const n of [1, 2, 3]) {
    const b = envolvente(ropa.cuerpo(`armarios_ropa_puerta_${n}`).forma);
    assert.ok(Math.abs(b.y[1] - b.y[0] - 400) < 0.01);
    assert.ok(b.y[1] <= modelo.reglas.TABIQUE_PASILLO.exterior - modelo.reglas.BAJO_CAMA.separacion_bano);
  }
  assert.ok(modelo.despiece.some((p) => p.pieza === 'mesa_tablero'));
  assert.ok(!modelo.despiece.some((p) => p.pieza.startsWith('plato_ducha')));
  assert.ok(!modelo.despiece.some((p) => p.pieza === 'plataforma_wc_cerco_x1'));
  const cuerpo = (ruta, nombre) => envolvente(modelo.componentes.get(`Caja/Interior/Bano/${ruta}`).cuerpo(nombre).forma);
  const plataforma = cuerpo('plataforma_wc', 'plataforma_wc_tablero');
  const plato = cuerpo('instalaciones_bano', 'plato_ducha');
  const fuera = cuerpo('tabiques_y_puerta', 'tabique_pasillo_fuera');
  const cocina = cuerpo('tabiques_y_puerta', 'tabique_lado_cocina');
  const wc = cuerpo('instalaciones_bano', 'wc_cuerpo');
  const cuadro = cuerpo('cuadro_bano', 'cuadro_marco');
  assert.equal(modelo.componentes.get('Caja/Interior/Bano/cuadro_bano').cuerpo('cuadro_marco').material, 'Negro mate');
  assert.ok(Math.abs(cuadro.y[1] - cuadro.y[0] - 300) < 0.01);
  assert.ok(Math.abs(cuadro.z[1] - cuadro.z[0] - 400) < 0.01);
  assert.ok(Math.abs((cuadro.y[0] + cuadro.y[1] - wc.y[0] - wc.y[1]) / 2) < 0.01);
  const toallero = cuerpo('toallero', 'toallero_montante_1');
  const armario = modelo.componentes.get('Caja/Interior/Bano/armario_wc');
  const techo = cuerpo('armario_wc', 'armario_wc_techo');
  const maceta = cuerpo('planta_bano', 'maceta_bano');
  const soporte = cuerpo('portarrollos_wc', 'soporte_rollo');
  const papel = cuerpo('portarrollos_wc', 'rollo_papel');
  assert.ok(Math.abs(papel.z[0] - techo.z[1]) < 0.01);
  assert.ok(Math.abs(papel.z[1] - papel.z[0] - 100) < 0.01);
  assert.ok(Math.abs(papel.x[1] - papel.x[0] - 110) < 0.01);
  assert.ok(Math.abs((papel.x[0] + papel.x[1] - soporte.x[0] - soporte.x[1]) / 2) < 0.01);
  assert.ok(Math.abs(soporte.z[0] - techo.z[1]) < 0.01);
  assert.ok(Math.abs(soporte.z[1] - soporte.z[0] - 150) < 0.01);
  assert.ok(Math.abs(soporte.x[1] - soporte.x[0] - 20) < 0.01);
  assert.ok(Math.abs(soporte.y[1] - soporte.y[0] - 20) < 0.01);
  assert.ok(Math.abs(maceta.z[0] - techo.z[1]) < 0.01);
  assert.ok(maceta.x[0] >= techo.x[0] && maceta.x[1] <= techo.x[1]);
  assert.ok(maceta.y[0] >= techo.y[0] && maceta.y[1] <= techo.y[1]);
  assert.ok(Math.abs((maceta.x[0] - techo.x[0]) - (maceta.y[0] - techo.y[0])) < 0.01);
  assert.ok(Math.abs((maceta.y[0] - techo.y[0]) - (techo.y[1] - maceta.y[1])) < 0.01);
  assert.equal(modelo.componentes.get('Caja/Interior/Bano/planta_bano').cuerpo('maceta_bano').material, 'Gris lacado');
  assert.equal(armario.cuerpo('armario_wc_trasera'), null);
  assert.equal(armario.cuerpo('armario_wc_costado2'), null);
  const tableros = modelo.despiece.filter((p) => p.ruta === armario.clave);
  assert.equal(tableros.length, 5);
  assert.ok(tableros.every((p) => p.espesor === 15));
  for (const nombre of ['armario_wc_puerta_1', 'armario_wc_frente_fijo']) {
    const puerta = cuerpo('armario_wc', nombre);
    assert.ok(Math.abs(puerta.z[1] - techo.z[0]) < 0.01);
    assert.ok(puerta.y[0] >= techo.y[0] - 0.01 && puerta.y[1] <= techo.y[1] + 0.01);
  }
  const perfil = cuerpo('doble_tabique_bano', 'perfil_doble_tabique');
  const lateral = cuerpo('doble_tabique_bano', 'tabique_cocina_interior');
  const cierre = cuerpo('tabiques_y_puerta', 'columna_ducha_der_cierre');
  assert.ok(Math.abs(cierre.x[0] - (soporte.x[0] + soporte.x[1]) / 2 - 110) < 0.01);
  assert.ok(!modelo.componentes.get('Caja/Interior/Bano/tabiques_y_puerta').cuerpos.some((c) => c.nombre.startsWith('columna_ducha_der_balda')));
  const ventana = cuerpo('ventana_bano', 'vidrio');
  assert.ok(Math.abs((ventana.x[0] + ventana.x[1]) / 2 - (lateral.x[1] + cierre.x[0]) / 2) < 0.01);
  assert.ok(Math.abs(plataforma.z[1] - plato.z[1] - 100) < 0.01);
  assert.ok(Math.abs(plataforma.y[0] - fuera.y[1]) < 0.01);
  assert.equal(modelo.componentes.get('Caja/Interior/Bano/tabiques_y_puerta').cuerpo('tabique_pasillo_dentro'), null);
  assert.ok(Math.abs(fuera.y[1] - fuera.y[0] - 12) < 0.01);
  assert.ok(Math.abs(cocina.x[1] - cocina.x[0] - 12) < 0.01);
  assert.ok(Math.abs((wc.y[0] + wc.y[1]) / 2 - 769.5) < 0.01);
  assert.ok(Math.abs(toallero.z[1] - toallero.z[0] - 800) < 0.01);
  assert.ok(Math.abs(toallero.y[0] - fuera.y[1] - 50) < 0.01);
  assert.ok(Math.abs(toallero.y[1] - toallero.y[0] - 30) < 0.01);
  assert.ok(Math.abs(perfil.x[1] - perfil.x[0] - 30) < 0.01);
  assert.ok(Math.abs(perfil.y[1] - perfil.y[0] - 30) < 0.01);
  assert.ok(Math.abs(lateral.x[0] - cocina.x[1] - 30) < 0.01);
  assert.ok(Math.abs(wc.x[0] - lateral.x[1]) < 0.01);
  assert.ok(Math.abs(wc.x[0] + 546) < 0.01);
  assert.ok(Math.abs(lateral.y[0] - fuera.y[1]) < 0.01);
  assert.ok(Math.abs(lateral.y[1] - 1185) < 0.01);
  assert.ok(Math.abs(cocina.x[0] + 600) < 0.01);
  assert.ok(Math.abs(cocina.x[1] - fuera.x[0]) < 0.01);
  const cantonera = cuerpo('marco_acceso', 'perfil_esquina_cocina');
  assert.ok(Math.abs(cantonera.y[0] - fuera.y[0]) < 0.01);
  const { chapa, elastico } = modelo.reglas.BANO.esquina;
  assert.ok(Math.abs(cocina.y[0] - fuera.y[0] - chapa - elastico) < 0.01);
  assert.equal(modelo.componentes.get('Caja/Interior/Bano/tabiques_y_puerta').cuerpo('tabique_chaflan'), null);
  assert.ok(!modelo.componentes.has('Caja/Interior/Bano/aire_conductos'));
  const medir = (b, eje) => Math.round(b[eje][1] - b[eje][0]);
  assert.deepEqual(['x', 'y', 'z'].map(e => medir(plato, e)), [700, 750, 40]);
  const hoja = cuerpo('acceso_bano/cerrada', 'hpl_acceso');
  assert.deepEqual(['x', 'y', 'z'].map(e => medir(hoja, e)), [534, 12, 1786]);
  assert.ok(Math.abs(hoja.y[0] - fuera.y[0]) < 0.01);
  const hpl = modelo.despiece.filter(p => modelo.componentes.get(p.ruta).cuerpo(p.pieza).material === modelo.reglas.HPL.material);
  assert.deepEqual(hpl.map(p => p.espesor).sort((a, b) => a - b), [6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 12, 12, 12, 12, 12]);
  for (const estado of ['abierta', 'cerrada']) {
    const rama = 'ducha_' + estado;
    const pieles = modelo.componentes.get('Caja/Interior/Bano/' + rama + '/ducha_revestimientos');
    assert.equal(pieles.cuerpos.length, 2);
    const bastidor = modelo.componentes.get('Caja/Interior/Bano/' + rama + '/ducha_bastidor');
    assert.equal(bastidor.cuerpos.filter(p => p.nombre.startsWith('perfil_4040')).length, 9);
    const dimension = estado === 'abierta' ? 'x' : 'y';
    const caras = pieles.cuerpos.map(p => envolvente(p.forma)[dimension]);
    assert.equal(Math.round(Math.max(...caras.flat()) - Math.min(...caras.flat())), 52);
  }
  const desplegada = cuerpo('ducha_abierta/ducha_revestimientos', 'hpl_lavabo');
  const montante = cuerpo('ducha_marco', 'perfil_40120_pared');
  assert.equal(medir(desplegada, 'y'), 565);
  assert.equal(medir(desplegada, 'z'), 1802);
  assert.equal(Math.round(montante.y[0] - desplegada.y[1]), 60);
  const apoyoJunta = cuerpo('ducha_marco', 'perfil_apoyo_junta_ducha');
  assert.equal(medir(apoyoJunta, 'y'), 5);
  assert.equal(Math.round(apoyoJunta.y[0] - fuera.y[1]), 0);
  assert.equal(Math.round(desplegada.y[0] - apoyoJunta.y[1]), 5);
  const recogida = cuerpo('ducha_cerrada/ducha_bastidor', 'perfil_4040_libre');
  const columna = cuerpo('ducha_marco', 'columna_ducha_izq_cierre');
  const travesano = cuerpo('ducha_marco', 'perfil_4040_plato');
  assert.ok(columna.y.every((y, i) => Math.abs(y - recogida.y[i]) < 0.01));
  assert.equal(Math.round(columna.x[0] - recogida.x[1]), 5);
  assert.equal(Math.round(travesano.x[0] - cierre.x[1]), 0);
  assert.equal(Math.round(techo.x[1] - cierre.x[0]), 0);
  const cierreSolido = modelo.componentes.get('Caja/Interior/Bano/tabiques_y_puerta').cuerpo('columna_ducha_der_cierre');
  assert.equal(cierreSolido.forma.faces.length, 6);
  assert.ok(cierre.z[0] < travesano.z[0] && cierre.z[1] >= montante.z[1]);
  assert.equal(modelo.componentes.get('Caja/Interior/Bano/armario_wc').cuerpo('armario_wc_costado1'), null);
  const barrido = barridoBano(modelo);
  console.log('Barrido del baño (mm y grados)', JSON.stringify(barrido));
  assert.ok(barrido.minimos.entre_hojas.mm >= 5);
  assert.ok(barrido.minimos.canaleta.mm >= 10);
  assert.ok(barrido.minimos.plataforma.mm >= 5);
  assert.ok(barrido.jamba >= 2.5);
  assert.equal(modelo.componentes.get('Caja/Interior/Bano/marco_acceso').cuerpo('receptor_vierteaguas'), null);
  for (const pieza of modelo.despiece) {
    assert.ok(modelo.componentes.get(pieza.ruta)?.cuerpo(pieza.pieza), pieza.pieza);
  }
});
