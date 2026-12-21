import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { measureVolume } from 'replicad';
import { iniciar } from './oc_node.js';
import { construir } from './camion.js';
import { envolvente, caja as cajaForma } from './geo.js';

const tol = 0.01;
const solapan = (a, b) => ['x', 'y', 'z'].every(e => a[e][0] < b[e][1] - tol && b[e][0] < a[e][1] - tol);
const caja = b => ({ x: (b.x[0] + b.x[1]) / 2, y: (b.y[0] + b.y[1]) / 2,
  a: (b.x[1] - b.x[0]) / 2, b: (b.y[1] - b.y[0]) / 2, z: b.z, c: 1, s: 0 });
function girar(p, eje, grados) {
  const t = grados * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
  return { ...p, c, s, x: eje[0] + c * (p.x - eje[0]) - s * (p.y - eje[1]),
    y: eje[1] + s * (p.x - eje[0]) + c * (p.y - eje[1]) };
}
function separacion(p, q) {
  const dx = p.x - q.x, dy = p.y - q.y;
  const c = Math.abs(p.c * q.c + p.s * q.s), s = Math.abs(p.s * q.c - p.c * q.s);
  return Math.max(p.z[0] - q.z[1], q.z[0] - p.z[1],
    Math.abs(dx * p.c + dy * p.s) - p.a - c * q.a - s * q.b,
    Math.abs(dy * p.c - dx * p.s) - p.b - c * q.b - s * q.a,
    Math.abs(dx * q.c + dy * q.s) - q.a - c * p.a - s * p.b,
    Math.abs(dy * q.c - dx * q.s) - q.b - c * p.b - s * p.a);
}

test('la cocina conserva huecos, apoyos y recorridos geométricos', async () => {
  await iniciar();
  const m = construir(), R = m.reglas;
  const bajos = m.componentes.get('Camion/bajos');
  assert.ok(!bajos.cuerpo('deposito_gasoil'));
  const unidad = bajos.cuerpo('vitrifrigo_unidad_remota');
  assert.ok(unidad);
  const ub = envolvente(unidad.forma);
  assert.ok(ub.x[0] >= -2030 && ub.x[1] <= -1390 && ub.y[0] >= 720 && ub.y[1] <= 1180
    && ub.z[0] >= -520 && ub.z[1] <= -150);
  for (const q of bajos.cuerpos.filter(q => q !== unidad)) {
    if (solapan(ub, envolvente(q.forma)))
      assert.ok(measureVolume(unidad.forma.clone().intersect(q.forma.clone())) < 1, `unidad remota / ${q.nombre}`);
  }
  const todos = [...m.todos()].filter(({ comp }) => comp.clave.startsWith('Caja/Interior/'))
    .map(({ comp, cuerpo }) => ({ ruta: comp.clave, nombre: cuerpo.nombre, forma: cuerpo.forma, b: envolvente(cuerpo.forma) }));
  const cocina = todos.filter(p => p.ruta === 'Caja/Interior/Cocina/encimera');
  const uno = nombre => { const p = todos.find(q => q.nombre === nombre); assert.ok(p, nombre); return p.b; };
  const longitud = (b, e) => b[e][1] - b[e][0];
  const cerca = (a, b) => assert.ok(Math.abs(a - b) < tol, `${a} != ${b}`);
  const izq = uno('encimera_tabique_vitro'), der = uno('encimera_tabique_fregadero');
  assert.ok(!todos.some(p => p.nombre === 'encimera_suelo'));
  cerca(izq.z[0], R.PISO); cerca(der.z[0], R.PISO);
  const balda = uno('encimera_frigo_balda'), cuerpo = uno('vitrifrigo_cuerpo');
  for (const n of ['vitrifrigo_marco_izq', 'vitrifrigo_marco_der', 'vitrifrigo_marco_abajo', 'vitrifrigo_marco_arriba'])
    assert.ok(!todos.some(p => p.nombre === n), n);
  cerca(longitud(izq, 'x'), R.TABIQUE_COCINA); cerca(longitud(der, 'x'), R.TABIQUE_COCINA);
  cerca(der.x[0] - izq.x[1], R.FRIGORIFICO.hueco.ancho);
  for (const n of ['encimera_cajon_vitro', 'encimera_cajon_fregadero'])
    cerca(uno(n).z[1], cuerpo.z[1]);
  cerca(cuerpo.x[1] - cuerpo.x[0], R.FRIGORIFICO.ancho);
  assert.ok(cuerpo.x[0] > izq.x[1] && cuerpo.x[1] < der.x[0]);
  cerca(balda.z[1], cuerpo.z[0]);
  // Los frentes cubren todo el canto de cada tabique y dejan junta al cajón.
  for (const nombre of ['encimera_cajon_vitro', 'encimera_puerta_vitro', 'encimera_puerta_registro_frigo'])
    cerca(uno(nombre).x[1], izq.x[1]);
  for (const nombre of ['encimera_cajon_fregadero', 'encimera_puerta_fregadero'])
    cerca(uno(nombre).x[0], der.x[0]);
  const frenteFrigo = uno('encimera_cajon_frigo');
  cerca(frenteFrigo.x[0] - izq.x[1], R.FRENTE.junta);
  cerca(der.x[0] - frenteFrigo.x[1], R.FRENTE.junta);
  for (const n of ['perfil_frigo_apoyo1', 'perfil_frigo_apoyo2']) {
    const apoyo = todos.find(p => p.nombre === n);
    assert.ok(apoyo);
    cerca(apoyo.b.z[1], balda.z[0]); cerca(longitud(apoyo.b, 'y'), longitud(balda, 'y'));
    cerca(longitud(apoyo.b, 'x'), R.FRIGORIFICO.soporte.ala);
    cerca(longitud(apoyo.b, 'z'), R.FRIGORIFICO.soporte.ala);
    const { ala, espesor } = R.FRIGORIFICO.soporte;
    cerca(measureVolume(apoyo.forma), (2 * ala * espesor - espesor ** 2) * longitud(balda, 'y'));
    assert.equal(m.componentes.get(apoyo.ruta).cuerpo(n).material, 'Aluminio');
  }
  // El informe general no compara piezas del mismo componente.
  for (let i = 0; i < cocina.length; i++) for (let j = i + 1; j < cocina.length; j++) {
    const a = cocina[i], b = cocina[j];
    if (solapan(a.b, b.b)) assert.ok(measureVolume(a.forma.intersect(b.forma)) < 1,
      `${a.nombre} intersecta ${b.nombre}`);
  }
  // Barrido conservador de las cajas envolventes. La puerta del fregadero
  // se considera abierta antes de extraer HÅLLBAR; no se incluye su herraje.
  for (const [grupo, recorrido] of [['cajon_escalon_frigo', R.FRIGORIFICO.cajon.fondo],
    ['cajon_escalon_vitro', R.FRIGORIFICO.cajon.fondo],
    ['cajon_escalon_fregadero', R.FRIGORIFICO.cajon.fondo],
    ['residuos_hallbar', R.HALLBAR.fondo + R.HALLBAR.separacion_frente + R.FRENTE.vuelo + R.FRENTE.junta]]) {
    const moviles = todos.filter(p => p.ruta.endsWith('/' + grupo));
    assert.ok(moviles.length);
    const fijas = todos.filter(p => !p.ruta.endsWith('/' + grupo)
      && !(grupo === 'residuos_hallbar' && p.nombre === 'encimera_puerta_fregadero'));
    for (const p of moviles) {
      const barrida = { ...p.b, y: [p.b.y[0] - recorrido, p.b.y[1]] };
      for (const q of fijas) {
        if (!solapan(barrida, q.b)) continue;
        // El angular en L no llena su caja envolvente.
        if (q.nombre.startsWith('perfil_frigo_apoyo')) {
          const barrido = cajaForma(barrida.x, barrida.y, barrida.z);
          assert.ok(measureVolume(barrido.intersect(q.forma.clone())) < 1, `${p.nombre} al extraer / ${q.nombre}`);
        } else assert.fail(`${p.nombre} al extraer / ${q.nombre}`);
      }
    }
    if (grupo === 'residuos_hallbar') {
      const cubo = uno('hallbar_cubo_2'), frente = uno('encimera_puerta_fregadero');
      assert.ok(cubo.y[1] - recorrido < frente.y[0], 'el cubo trasero no sale por completo');
      const puertaAbierta = girar(caja(frente), [frente.x[1], frente.y[0]], 90);
      for (const p of moviles) {
        const barrida = { ...p.b, y: [p.b.y[0] - recorrido, p.b.y[1]] };
        assert.ok(separacion(caja(barrida), puertaAbierta) >= -tol, `${p.nombre} / puerta abierta`);
      }
    }
  }
  for (const nombre of ['vitro', 'frigo', 'fregadero']) {
    const tapa = uno(`escalon_${nombre}_tapa`);
    cerca(tapa.z[1], uno('escalon_frigo_tapa').z[1]);
    for (let i = 1; i <= 2; i++) for (let j = 1; j <= 2; j++)
      cerca(uno(`rueda_escalon_${nombre}_${i}_${j}`).z[0], R.PISO);
  }
  // Los cajones laterales solo tienen frente en el modelo; se verifica la
  // envolvente de ese frente, no una caja ni sus guías aún no diseñadas.
  for (const nombre of ['encimera_cajon_vitro', 'encimera_cajon_fregadero']) {
    const p = todos.find(q => q.nombre === nombre);
    const recorrido = R.FRIGORIFICO.cajon.fondo;
    const barrida = { ...p.b, y: [p.b.y[0] - recorrido, p.b.y[1]] };
    for (const q of todos.filter(q => q !== p))
      assert.ok(!solapan(barrida, q.b), `${nombre} al extraer / ${q.nombre}`);
  }
  // Barrido de las hojas como cajas rígidas con eje ideal en su canto frontal.
  // Comprueba la geometría, no sustituye el plano de una bisagra comercial.
  for (const [nombre, lado, signo] of [
    ['encimera_puerta_vitro', 0, -1], ['encimera_puerta_registro_frigo', 0, -1],
    ['encimera_puerta_fregadero', 1, 1], ['vitrifrigo_puerta', 0, -1],
  ]) {
    const hoja = todos.find(p => p.nombre === nombre), p = caja(hoja.b);
    const eje = [hoja.b.x[lado], hoja.b.y[0]];
    const fijas = todos.filter(q => q !== hoja && q.nombre !== 'vitrifrigo_tirador');
    // La puerta del frigorífico alcanza la mesa antes de 90° con este eje ideal.
    const limite = nombre === 'vitrifrigo_puerta' ? 75 : 90;
    for (let angulo = 0; angulo <= limite; angulo += 0.5) {
      const movida = girar(p, eje, signo * angulo);
      for (const q of fijas) assert.ok(separacion(movida, caja(q.b)) >= -tol,
        `${nombre} a ${angulo}° / ${q.nombre}`);
    }
  }
});

test.todo('comprobar apertura completa del Vitrifrigo con la bisagra real y la mesa');
