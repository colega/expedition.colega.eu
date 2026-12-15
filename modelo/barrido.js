// R103 y R133. Las cajas de los sólidos giran con sus ejes, no se vuelven
// a encuadrar en cada paso. La separación proyectada es una cota inferior.
import { EJES_BANO } from '../diseno/interior.js';
import { envolvente } from './geo.js';

function caja({ cuerpo, comp }) {
  const { x, y, z } = envolvente(cuerpo.forma);
  return { nombre: cuerpo.nombre, ruta: comp.clave, x: (x[0] + x[1]) / 2, y: (y[0] + y[1]) / 2,
    a: (x[1] - x[0]) / 2, b: (y[1] - y[0]) / 2, z, c: 1, s: 0 };
}

function giro(piezas, [x, y], grados) {
  const t = grados * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
  return piezas.map(p => ({ ...p, c, s,
    x: x + c * (p.x - x) - s * (p.y - y),
    y: y + s * (p.x - x) + c * (p.y - y) }));
}

function separar(p, q) {
  const dx = p.x - q.x, dy = p.y - q.y;
  const c = Math.abs(p.c * q.c + p.s * q.s), s = Math.abs(p.s * q.c - p.c * q.s);
  return Math.max(p.z[0] - q.z[1], q.z[0] - p.z[1],
    Math.abs(dx * p.c + dy * p.s) - p.a - c * q.a - s * q.b,
    Math.abs(dy * p.c - dx * p.s) - p.b - c * q.b - s * q.a,
    Math.abs(dx * q.c + dy * q.s) - q.a - c * p.a - s * p.b,
    Math.abs(dy * q.c - dx * q.s) - q.b - c * p.b - s * p.a);
}

export function barridoBano(modelo) {
  const { ACCESO: A, DUCHA_GIRATORIA: D } = modelo.reglas;
  const piezas = [...modelo.todos()].filter(({ comp }) =>
    comp.clave.startsWith('Caja/Interior/') || comp.nombre === 'puerta_lateral').map(caja);
  const dentro = (ruta) => piezas.filter(p => p.ruta.includes('/Bano/' + ruta));
  const ducha = dentro('ducha_cerrada');
  const acceso = dentro('acceso_bano/cerrada');
  const fijas = piezas.filter(p => !/Bano\/(ducha_(abierta|cerrada)|acceso_bano)/.test(p.ruta));
  const minimos = {};
  // Pasador retraído por encima del apoyo antes de girar.
  const pasador = ducha.find(p => p.nombre === 'inox_indexador');
  pasador.z = pasador.z.map(h => h + D.pivote.apoyo);
  function comprobar(grupo, p, q, angulo) {
    const d = separar(p, q);
    if (d < -0.001) throw Error(`${angulo}°: ${p.nombre} / ${q.nombre} (${d.toFixed(2)} mm)`);
    if (!minimos[grupo] || d < minimos[grupo].mm)
      minimos[grupo] = { mm: d, piezas: [p.nombre, q.nombre], angulo };
  }

  // El hueco redondeado y los asientos del eje no son cajas macizas.
  // El canto libre describe su arco más largo por la cara interior.
  const hoja = acceso.find(p => p.nombre === 'hpl_acceso');
  const [x, y] = EJES_BANO.acceso;
  const radio = Math.hypot(x - hoja.x + hoja.a, hoja.y + hoja.b - y);
  if (radio >= A.hueco) throw Error('El canto de la puerta no libra la jamba');
  const pasillo = fijas.filter(p => !p.ruta.includes('/Bano/') || /tabique_cama|plataforma_wc|umbral|receptor_|toallero/.test(p.nombre));
  const obstaculos = fijas.filter(p => !p.ruta.endsWith('/ducha_pivote'));
  const pasos = [];
  for (let i = 0; i <= 2 * A.giro; i++) {
    const angulo = i / 2;
    const moviles = giro(acceso, EJES_BANO.acceso, angulo);
    pasos.push(moviles);
    for (const p of moviles) for (const q of pasillo)
      comprobar(q.ruta.endsWith('/puerta_lateral') ? 'entrada'
        : q.ruta.includes('/Bano/') ? 'acceso' : 'muebles', p, q, angulo);
  }
  for (let i = 0; i <= 180; i++) {
    const angulo = i / 2;
    for (const p of giro(ducha, EJES_BANO.ducha, -angulo)) {
      for (const q of obstaculos) {
        const grupo = q.nombre === 'umbral' ? 'umbral' : q.nombre.startsWith('plataforma_wc') ? 'plataforma'
          : q.ruta.endsWith('/marco_acceso') ? 'galce' : 'resto';
        comprobar(grupo, p, q, angulo);
      }
      for (let k = 0; k < pasos.length; k++) for (const q of pasos[k]) {
        // Descartar en Z antes de proyectar. La leva extendida envuelve
        // su alcance máximo hacia el cerradero.
        if (p.z[1] + 30 < q.z[0] || q.z[1] + 30 < p.z[0]) continue;
        const grupo = q.nombre === 'perfil_canaleta' ? 'canaleta' : 'entre_hojas';
        comprobar(grupo, p, q, [angulo, k / 2]);
      }
    }
  }
  // Proyección vertical de toda la boca sobre la bandeja (descontar paredes).
  const receptor = fijas.find(p => p.nombre === 'receptor_vierteaguas');
  const canal = acceso.find(p => p.nombre === 'perfil_canaleta');
  const r = A.canal.salida / 2;
  const pendiente = Math.atan2(A.canal.subida, A.hueco - 2 * A.canal.margen);
  const salida = { x: x - A.canal.margen - 2 * r * Math.cos(pendiente), y: canal.y };
  let margen = Infinity;
  for (let i = 0; i <= A.giro * 10; i++) {
    const [p] = giro([salida], EJES_BANO.acceso, i / 10);
    margen = Math.min(margen, receptor.a - Math.abs(p.x - receptor.x) - r - 2,
      receptor.b - Math.abs(p.y - receptor.y) - r - 2);
  }
  if (margen <= 0) throw Error('La descarga sale del receptor');
  return { minimos, jamba: A.hueco - radio, margen, servicio: pasoFlexible(D) };
}

// Reserva local hasta el registro del WC. Desde el canto del montante
// salen tres arcos concéntricos tangentes al tramo fijo. Se comprueba
// la envolvente transversal incluida la pared exterior de cada tubo.
function pasoFlexible({ servicio: s, pivote, grueso }) {
  const bajo = -grueso / 2 + 2;
  const alto = s.radio - pivote.inicio + Math.max(s.tubo, s.separacion + s.agua) / 2 + 5;
  let margen = Infinity;
  for (let i = 0; i <= 180; i++) {
    const t = i * Math.PI / 360;
    const fin = s.radio * (1 - Math.cos(t)) - pivote.inicio * Math.sin(t);
    const inicio = -pivote.inicio * Math.sin(t);
    for (const v of [-s.separacion / 2, 0, s.separacion / 2]) {
      const r = (v ? s.agua : s.tubo) / 2;
      if (s.radio + v <= r) throw Error('Curva inviable en el registro');
      // Al cruzar el plano del cierre la línea ya ha ganado altura en Y.
      // Solo cuentan puntos que alcanzan el plano, incluso por su radio.
      for (let k = 0; k <= i; k++) {
        const a = k * Math.PI / 360;
        const x = -pivote.inicio * Math.cos(t) + s.radio * Math.sin(t) - (s.radio + v) * Math.sin(a);
        if (x + r < grueso / 2 + pivote.margen_plataforma) continue;
        const y = inicio - s.radio * Math.cos(t) + (s.radio + v) * Math.cos(a);
        margen = Math.min(margen, y - r - bajo, alto - y - r);
      }
      margen = Math.min(margen, fin + v - r - bajo, alto - fin - v - r);
    }
  }
  if (margen <= 0) throw Error('El flexible no libra el cierre');
  return margen;
}
