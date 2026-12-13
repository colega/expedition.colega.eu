// El camion entero, de cero y en orden. Vale igual en Node y en el navegador:
// solo hace falta haber iniciado OpenCascade con setOC() antes.
//
// diseno/ trae las reglas y el interior; el resto del camion lee las reglas de
// modelo.reglas.
//
// El orden importa: interior.js corta las ventanas en las paredes de caja.js,
// puerta_lateral.js recorta los muebles y el zocalo de exterior.js,
// trampilla.js corta el muro y el garaje que ya existen, y
// acabado.js va el ultimo porque redondea y pinta cuerpos que ya existen.
import { Modelo } from './geo.js';
import { caja } from './caja.js';
import { chasis } from './chasis.js';
import { cabina } from './cabina.js';
import { exterior } from './exterior.js';
import { puertaLateral } from './puerta_lateral.js';
import { trampilla } from './trampilla.js';
import { acabado } from './acabado.js';
import * as reglas from '../diseno/reglas.js';
import { interior } from '../diseno/interior.js';
import { electrico } from '../diseno/electrico.js';

export const PASOS = [
  ['caja', 'caja y aislamiento', caja],
  ['interior', 'muebles por componente, baño y huecos de ventana', interior],
  ['chasis', 'bastidor, falso chasis, ejes y ruedas', chasis],
  ['cabina', 'cabina', cabina],
  ['exterior', 'rampa, techo, bajos y accesorios', exterior],
  ['puerta_lateral', 'puerta de acceso del costado derecho', puertaLateral],
  ['trampilla', 'trampillas del garaje, una por costado', trampilla],
  ['electrico', 'mampara, equipos y cableado del garaje', electrico],
  ['acabado', 'redondeos y materiales', acabado],
];

// aviso(nombre, descripcion) se llama antes de cada paso, para ir contando.
export function construir(aviso = () => {}) {
  const modelo = new Modelo();
  modelo.reglas = reglas;
  for (const [nombre, descripcion, paso] of PASOS) {
    aviso(nombre, descripcion);
    paso(modelo);
  }
  modelo.despiece = modelo.despiece.filter((p) => modelo.componentes.get(p.ruta)?.cuerpo(p.pieza));
  return modelo;
}
