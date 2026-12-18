// R103 y R133. Las cajas de los sólidos giran con sus ejes, no se vuelven
// a encuadrar en cada paso. La separación proyectada es una cota inferior.
import { EJES_BANO } from '../diseno/interior/bano.js';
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
  const { ACCESO: A } = modelo.reglas;
  const piezas = [...modelo.todos()].filter(({ comp }) =>
    comp.clave.startsWith('Caja/Interior/') || comp.nombre === 'puerta_lateral').map(caja);
  const dentro = (ruta) => piezas.filter(p => p.ruta.includes('/Bano/' + ruta));
  const ducha = dentro('ducha_cerrada');
  const acceso = dentro('acceso_bano/cerrada');
  const fijas = piezas.filter(p => !/Bano\/(ducha_(abierta|cerrada)|acceso_bano)/.test(p.ruta));
  const minimos = {};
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
  const pasillo = fijas.filter(p => !p.ruta.includes('/Bano/') || /tabique_cama|plataforma_wc|receptor_|toallero/.test(p.nombre));
  const obstaculos = fijas;
  // Proyección vertical de toda la boca sobre la bandeja (descontar paredes).
  const receptor = fijas.find(p => p.nombre === 'receptor_vierteaguas');
  const canal = acceso.find(p => p.nombre === 'perfil_canaleta');
  const r = A.canal.salida / 2;
  const pendiente = Math.atan2(A.canal.subida, A.hueco - 2 * A.canal.margen);
  const salida = { x: x - A.canal.margen - 2 * r * Math.cos(pendiente), y: canal.y };
  let margen = Infinity;
  const bordePlato = receptor.y + receptor.b;
  for (let i = 0; i <= A.giro * 10; i++) {
    const [p] = giro([salida], EJES_BANO.acceso, i / 10);
    // Por el lado del plato el receptor queda abierto.
    if (p.y - r >= bordePlato) continue;
    margen = Math.min(margen, receptor.a - Math.abs(p.x - receptor.x) - r - 2,
      p.y - (receptor.y - receptor.b) - r - 2);
  }
  if (margen <= 0) throw Error('La descarga sale del receptor');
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
    // La mampara se acciona con el acceso abierto. En sus extremos, el acceso puede girar.
    const primerPaso = i === 0 || i === 180 ? 0 : pasos.length - 1;
    for (const p of giro(ducha, EJES_BANO.ducha, -angulo)) {
      for (const q of obstaculos) {
        const grupo = q.nombre.startsWith('plataforma_wc') ? 'plataforma'
          : q.ruta.endsWith('/marco_acceso') ? 'galce' : 'resto';
        comprobar(grupo, p, q, angulo);
      }
      for (let k = primerPaso; k < pasos.length; k++) for (const q of pasos[k]) {
        // Descartar en Z antes de proyectar. La leva extendida envuelve
        // su alcance máximo hacia el cerradero.
        if (p.z[1] + 30 < q.z[0] || q.z[1] + 30 < p.z[0]) continue;
        const grupo = q.nombre === 'perfil_canaleta' ? 'canaleta' : 'entre_hojas';
        comprobar(grupo, p, q, [angulo, k / 2]);
      }
    }
  }
  return { minimos, jamba: A.hueco - radio, margen };
}
