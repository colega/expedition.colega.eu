import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { iniciar } from './oc_node.js';
import { construir } from './camion.js';

test('el despiece solo contiene tableros que siguen en el modelo', async () => {
  await iniciar();
  const modelo = construir();
  assert.ok(modelo.despiece.some((p) => p.pieza === 'mesa_tablero'));
  assert.ok(!modelo.despiece.some((p) => p.pieza.startsWith('plato_ducha')));
  assert.ok(!modelo.despiece.some((p) => p.pieza === 'plataforma_wc_cerco_x1'));
  for (const pieza of modelo.despiece) {
    assert.ok(modelo.componentes.get(pieza.ruta)?.cuerpo(pieza.pieza), pieza.pieza);
  }
});
