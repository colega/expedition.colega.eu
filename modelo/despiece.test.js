import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { iniciar } from './oc_node.js';
import { construir } from './camion.js';
import { envolvente } from './geo.js';

test('el despiece y las cotas del baño corresponden al modelo', async () => {
  await iniciar();
  const modelo = construir();
  assert.ok(modelo.despiece.some((p) => p.pieza === 'mesa_tablero'));
  assert.ok(!modelo.despiece.some((p) => p.pieza.startsWith('plato_ducha')));
  assert.ok(!modelo.despiece.some((p) => p.pieza === 'plataforma_wc_cerco_x1'));
  const cuerpo = (ruta, nombre) => envolvente(modelo.componentes.get(`Caja/Interior/Bano/${ruta}`).cuerpo(nombre).forma);
  const plataforma = cuerpo('plataforma_wc', 'plataforma_wc_tablero');
  const plato = cuerpo('instalaciones_bano', 'plato_ducha');
  const fuera = cuerpo('tabiques_y_puerta', 'tabique_pasillo_fuera');
  const cocina = cuerpo('tabiques_y_puerta', 'tabique_lado_cocina');
  const wc = cuerpo('instalaciones_bano', 'wc_cuerpo');
  const toallero = cuerpo('toallero', 'toallero_montante_1');
  const armario = modelo.componentes.get('Caja/Interior/Bano/armario_wc');
  const techo = cuerpo('armario_wc', 'armario_wc_techo');
  const maceta = cuerpo('planta_bano', 'maceta_bano');
  assert.ok(Math.abs(maceta.z[0] - techo.z[1]) < 0.01);
  assert.ok(maceta.x[0] >= techo.x[0] && maceta.x[1] <= techo.x[1]);
  assert.ok(maceta.y[0] >= techo.y[0] && maceta.y[1] <= techo.y[1]);
  assert.ok(Math.abs((maceta.x[0] - techo.x[0]) - (maceta.y[0] - techo.y[0])) < 0.01);
  assert.ok(Math.abs((maceta.y[0] - techo.y[0]) - (techo.y[1] - maceta.y[1])) < 0.01);
  assert.equal(modelo.componentes.get('Caja/Interior/Bano/planta_bano').cuerpo('maceta_bano').material, 'Gris lacado');
  assert.equal(armario.cuerpo('armario_wc_trasera'), null);
  assert.equal(armario.cuerpo('armario_wc_costado2'), null);
  const tableros = modelo.despiece.filter((p) => p.ruta === armario.clave);
  assert.equal(tableros.length, 6);
  assert.ok(tableros.every((p) => p.espesor === 15));
  for (const nombre of ['armario_wc_puerta_1', 'armario_wc_frente_fijo']) {
    const puerta = cuerpo('armario_wc', nombre);
    assert.ok(Math.abs(puerta.z[1] - techo.z[0]) < 0.01);
    assert.ok(puerta.y[0] >= techo.y[0] - 0.01 && puerta.y[1] <= techo.y[1] + 0.01);
  }
  const perfil = cuerpo('doble_tabique_bano', 'perfil_doble_tabique');
  const lateral = cuerpo('doble_tabique_bano', 'tabique_cocina_interior');
  const cierre = cuerpo('tabiques_y_puerta', 'columna_ducha_der_cierre');
  assert.ok(!modelo.componentes.get('Caja/Interior/Bano/tabiques_y_puerta').cuerpos.some((c) => c.nombre.startsWith('columna_ducha_der_balda')));
  const ventana = cuerpo('ventana_bano', 'vidrio');
  assert.ok(Math.abs((ventana.x[0] + ventana.x[1]) / 2 - (lateral.x[1] + cierre.x[0]) / 2) < 0.01);
  assert.ok(Math.abs(plataforma.z[1] - plato.z[1] - 100) < 0.01);
  assert.ok(Math.abs(plataforma.y[0] - fuera.y[1]) < 0.01);
  assert.equal(modelo.componentes.get('Caja/Interior/Bano/tabiques_y_puerta').cuerpo('tabique_pasillo_dentro'), null);
  assert.ok(Math.abs(fuera.y[1] - fuera.y[0] - 15) < 0.01);
  assert.ok(Math.abs(cocina.x[1] - cocina.x[0] - 15) < 0.01);
  assert.ok(Math.abs((wc.y[0] + wc.y[1]) / 2 - 772.5) < 0.01);
  assert.ok(Math.abs(toallero.z[1] - toallero.z[0] - 800) < 0.01);
  assert.ok(Math.abs(toallero.y[0] - fuera.y[1] - 50) < 0.01);
  assert.ok(Math.abs(toallero.y[1] - toallero.y[0] - 30) < 0.01);
  assert.ok(Math.abs(perfil.x[1] - perfil.x[0] - 30) < 0.01);
  assert.ok(Math.abs(perfil.y[1] - perfil.y[0] - 30) < 0.01);
  assert.ok(Math.abs(lateral.x[0] - cocina.x[1] - 30) < 0.01);
  assert.ok(Math.abs(wc.x[0] - lateral.x[1]) < 0.01);
  assert.ok(Math.abs(wc.x[0] + 540) < 0.01);
  assert.ok(Math.abs(lateral.y[0] - fuera.y[1]) < 0.01);
  assert.ok(Math.abs(lateral.y[1] - 1185) < 0.01);
  assert.ok(Math.abs(cocina.x[0] + 600) < 0.01);
  assert.ok(Math.abs(cocina.x[1] - fuera.x[0]) < 0.01);
  assert.ok(Math.abs(cocina.y[0] - fuera.y[0]) < 0.01);
  assert.equal(modelo.componentes.get('Caja/Interior/Bano/tabiques_y_puerta').cuerpo('tabique_chaflan'), null);
  assert.ok(!modelo.componentes.has('Caja/Interior/Bano/aire_conductos'));
  for (const pieza of modelo.despiece) {
    assert.ok(modelo.componentes.get(pieza.ruta)?.cuerpo(pieza.pieza), pieza.pieza);
  }
});
