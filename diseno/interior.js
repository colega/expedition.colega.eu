// Carpinteria del interior de la caja, agrupada por mueble.
//
// Cada mueble sale como un componente propio, asi que en el visor se puede
// ocultar como una unidad. Las cotas salen del reglas.js y van en el
// marco del modelo: x hacia la cabina, y hacia el costado de la cocina y z
// desde el suelo interior de la caja.
//
// El trabajo repartido en diseno/interior/:
//   - utiles.js     primitivas y carpinteria, y las cotas que comparten todos
//   - dormitorio.js cama, sus altos en U, el garaje y el suelo elevado
//   - cocina.js     encimera, altos, fregadero, vitro y frigorifico
//   - comedor.js    sofa en L, mesa, aparador y el circuito de agua
//   - bano.js       tabiques, puerta, ducha giratoria e inodoro
//   - ventanas.js   ventanas, marcos y persianas
// Este guion las llama en orden, de la trasera a la cabina.
import { fijar, resumen } from './interior/contexto.js';
import { COTA_ENCIMERA } from './interior/utiles.js';
import { dormitorio, sueloElevado } from './interior/dormitorio.js';
import { cocina } from './interior/cocina.js';
import { comedor } from './interior/comedor.js';
import { bano } from './interior/bano.js';
import { ventanas } from './interior/ventanas.js';

export function interior(modelo) {
  fijar(modelo);
  dormitorio();
  cocina();
  const pasoDesague = comedor();
  sueloElevado(pasoDesague);
  bano();
  const puestas = ventanas();
  modelo.notas.ventanas = puestas;
  modelo.notas.muebles = resumen;
  modelo.notas.cota_encimera = COTA_ENCIMERA;
}
