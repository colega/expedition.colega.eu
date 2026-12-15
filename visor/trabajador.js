// Construye el camion en un hilo aparte y manda las mallas al visor, con los
// colores de sus materiales.
//
// Es el mismo codigo que corre en Node con modelo/construir.js: lo que se ve es
// lo que se comprueba. La pagina publicada no lo usa si tiene modelo-<hash>.malla,
// las mismas mallas hechas en CI (modelo/mallas.js).
import opencascade from 'replicad-opencascadejs';
import wasmUrl from 'replicad-opencascadejs/wasm?url';
import { setOC } from 'replicad';
import { construir } from '../modelo/camion.js';
import { materiales } from '../modelo/materiales.js';
import { mallar, buffers } from '../modelo/mallas.js';

// OpenCascade arranca en cuanto se carga el hilo
const inicio = performance.now();
const listo = opencascade({ locateFile: () => wasmUrl }).then(setOC);

// el visor dice que ramas quiere ver (?solo): las demas no se mallan
const pedido = new Promise((resolver) => { onmessage = ({ data }) => resolver(data.solo); });

async function trabajar() {
  await listo;
  const arrancado = performance.now();
  const modelo = construir((paso) => postMessage({ tipo: 'paso', nombre: paso }));
  const construido = performance.now();
  const componentes = mallar(modelo, await pedido);
  postMessage({ tipo: 'modelo', componentes, despiece: modelo.despiece, notas: modelo.notas,
    colores: materiales(modelo.reglas), altura_piso: modelo.reglas.ALTURA_PISO,
    tiempos: { arrancar: arrancado - inicio, construir: construido - arrancado, mallar: performance.now() - construido } },
  buffers(componentes));
}

trabajar().catch((err) => postMessage({ tipo: 'error', mensaje: String(err && (err.stack || err)) }));
