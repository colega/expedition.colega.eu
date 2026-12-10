import { test } from 'node:test';
import assert from 'node:assert/strict';
import { codificarEstado, leerEstado } from './estado.js';

test('guarda y recupera la camara y las rutas ocultas', async () => {
  const estado = { c: [1, 2, 3, 4, 5, 6, 0, 0, 1], o: ['Caja/Interior/Bano//pared', 'ya/no/existe'],
    p: [false, true, true], v: 'bano' };
  const texto = await codificarEstado(estado);
  assert.match(texto, /^[\w-]+$/);
  assert.deepEqual(await leerEstado(texto), estado);
});

test('ignora estados invalidos', async () => {
  assert.equal(await leerEstado('no-es-un-estado'), null);
  assert.equal(await leerEstado(await codificarEstado({ c: [], o: [], p: [] })), null);
});
