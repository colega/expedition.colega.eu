// El modelo sobre el que se trabaja y lo que se apunta de cada mueble.
//
// M y resumen son let exportados: las zonas los leen como binding vivo, y
// fijar() los rellena al empezar a levantar el interior.
export let M = null;
export let resumen = {};

export function fijar(modelo) {
  M = modelo;
  resumen = {};
}
