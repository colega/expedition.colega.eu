// El paquete de mallas: npm run prueba
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { empaquetar, desempaquetar, dentro } from './mallas.js';

test('el paquete devuelve el mismo mensaje, con sus arrays tipados', () => {
  const mensaje = {
    tipo: 'modelo',
    // cabecera de largo impar, para probar el relleno hasta multiplo de 4
    notas: { texto: 'cañón', lista: [1, 2.5, null] },
    componentes: [{ ruta: ['Caja', 'paredes'], cuerpos: [
      { nombre: 'a', vertices: new Float32Array([0, 1.5, -2]), triangulos: new Uint32Array([0, 1, 2]) },
      { nombre: 'b', vertices: new Float32Array([]), triangulos: new Uint32Array([7]) },
    ] }],
  };
  const paquete = empaquetar(mensaje);
  const vuelta = desempaquetar(paquete.buffer);
  assert.deepEqual(vuelta, mensaje);
  assert.ok(vuelta.componentes[0].cuerpos[0].vertices instanceof Float32Array);
  assert.ok(vuelta.componentes[0].cuerpos[1].triangulos instanceof Uint32Array);
});

test('empaquetar rechaza un array tipado que no sabe leer', () => {
  assert.throws(() => empaquetar({ x: new Float64Array([1]) }), /Float64Array/);
});

test('dentro de las ramas pedidas, sin confundir prefijos', () => {
  assert.ok(dentro('Caja/Interior/Bano', null));
  assert.ok(dentro('Caja/Interior/Bano', ['Caja/Interior']));
  assert.ok(dentro('Caja/Interior', ['Caja/Interior']));
  assert.ok(!dentro('Caja/InteriorX', ['Caja/Interior']));
});
