import { HPL } from '../diseno/reglas.js';
// Redondeos y materiales: es lo que separa una maqueta de un camion.
//
// Las cajas de expedicion llevan las esquinas verticales redondeadas y el borde
// del techo tambien. La cabina, igual. Aqui se buscan esas aristas por geometria
// y se les aplica un radio, y despues se asigna un material a cada cuerpo. Los
// colores de cada material estan en materiales.js.
import { PAREDES, redondear } from './geo.js';
import { C } from './cabina.js';

const RADIOS = { cabina_vertical: 150.0, cabina_techo: 90.0 };

// El material de cada componente, para los cuerpos que no tienen uno propio.
const MATERIALES = {
  paredes: 'Verde militar',
  cabina: 'Verde militar',
  chasis: 'Negro chasis',
  ruedas: 'Goma',
  remates: 'Aluminio anodizado',
  bajos: 'Negro chasis',
  techo: 'Aluminio anodizado',
  puerta_lateral: 'Aluminio',

  instalaciones_bano: 'Esmalte blanco',
  // R27: la carpinteria es de plastico blanco lacado
  cama: 'Blanco lacado',
  garaje: 'Blanco lacado',
  estructura_cama: 'Aluminio',       // R138
  // R134: los muebles bajo la cama
  zapatero: 'Blanco lacado',
  armarios_ropa: 'Blanco lacado',
  armario_abrigos: 'Blanco lacado',
  lavadora: 'Gris lacado',          // R135
  mesa_plegable: 'Negro mate',      // R136
  sillas_plegables: 'Tela gris',
  bandeja_bicis: 'Aluminio',        // R137
  // R119 a R123: la mampara, los equipos de Victron y sus cables
  mampara: 'Metacrilato',
  electrico: 'Azul Victron',
  cableado: 'Negro mate',
  alto_pies: 'Blanco lacado',
  rampa: 'Acero',
  rampa_abierta: 'Acero',
  alto_cabina: 'Blanco lacado',
  encimera: 'Blanco lacado',
  frigorifico: 'Negro mate',
  microondas: 'Blanco lacado',                // R152
  cajon_frigorifico: 'Blanco lacado',
  cajon_escalon_vitro: 'Blanco lacado',
  cajon_escalon_frigo: 'Blanco lacado',
  cajon_escalon_fregadero: 'Blanco lacado',
  unidad_frigorifico: 'Negro mate',
  rejillas_frigorifico: 'Aluminio anodizado',
  altos_cocina: 'Blanco lacado',
  sofa: 'Blanco lacado',
  calefactor_agua: 'Inox',
  prefiltrado_agua: 'Negro mate',
  tratamiento_agua_cocina: 'Inox',              // R131
  residuos_hallbar: 'Gris lacado',
  bomba_agua: 'Negro mate',
  vaso_expansion_agua: 'Verde lacado',
  deposito_agua: 'Polietileno blanco',
  mesa: 'Blanco lacado',
  altos_comedor: 'Blanco lacado',
  alto_almohadas: 'Blanco lacado',
  aparador: 'Blanco lacado',
  // R103: la ducha giratoria, la plataforma del inodoro y su armario
  ducha_marco: 'Aluminio anodizado',
  ducha_cerrada: 'Blanco lacado',
  ducha_abierta: 'Blanco lacado',
  plataforma_wc: 'Roble',
  armario_wc: 'Blanco lacado',
  alto_bano: 'Blanco lacado',              // R107
  toallero: 'Esmalte blanco',          // R106
  doble_tabique_bano: HPL.material,       // R141
  planta_bano: 'Verde garrafa',              // R142
  portarrollos_wc: 'Roble',                  // R143
  cuadro_bano: 'Negro mate',                  // R144
  tabiques_y_puerta: HPL.material,
  marco_acceso: 'Aluminio blanco', vierteaguas: 'Aluminio blanco',
  fregadero: 'Inox',
  vitroceramica: 'Esmalte negro',
  suelo_elevado: 'Roble',
};

// El de un cuerpo con nombre propio, que manda sobre todo lo demas.
const CUERPO_MATERIAL = {
  contrachapado_suelo: 'Contrachapado de carrocero',
  armario_wc_frente_fijo: 'Gris lacado',
  maceta_bano: 'Gris lacado',
  rollo_papel: 'Blanco mate',
  cuadro_marco: 'Negro mate',
  cuadro_lienzo: 'Blanco mate',
  cuadro_figura_verde: 'Verde garrafa',
  cuadro_figura_azul: 'Azul Victron',
  cuadro_figura_tierra: 'Terracota',
  tierra_maceta: 'Roble',
  uv8_filtro_carbon: 'Polietileno blanco',
  vitrifrigo_puerta: 'Gris lacado',
  parabrisas: 'Vidrio',
  calandra: 'Negro mate',
  parachoques: 'Negro mate',
  faro_izq: 'Cromo',
  faro_der: 'Cromo',
  llanta_trasero_izq: 'Negro chasis',
  llanta_trasero_der: 'Negro chasis',
  llanta_delantero_izq: 'Negro chasis',
  llanta_delantero_der: 'Negro chasis',
  buje_trasero_izq: 'Acero',
  buje_trasero_der: 'Acero',
  buje_delantero_izq: 'Acero',
  buje_delantero_der: 'Acero',
  rueda_repuesto: 'Goma',               // R113
  llanta_repuesto: 'Negro chasis',
  buje_repuesto: 'Acero',
  zocalo_izq: 'Aluminio',
  zocalo_der: 'Aluminio',
  zocalo_izq_delante: 'Aluminio',     // partido por la puerta (R99)
  espejo_lavabo: 'Cromo',                    // R103
  remate_techo_izq: 'Aluminio',
  remate_techo_der: 'Aluminio',
  paragolpes_trasero: 'Acero',
  piloto_trasero_izq: 'Piloto rojo',
  piloto_trasero_der: 'Piloto rojo',
  hoja: 'Verde militar',
  garrafa_1: 'Verde garrafa',
  garrafa_2: 'Verde garrafa',
  // antes que la regla por 'colchon', que si no la base sale forrada de tela
  base_colchon: 'Blanco lacado',
  colchon: 'Tela clara',
  parasol: 'Negro mate',
};

// Por el principio del nombre, que manda sobre el del componente.
const POR_PREFIJO = [
  ['froli_', 'Elastómero azul'],
  ['rueda_escalon_', 'Goma'],
  ['vidrio', 'Vidrio'],
  ['perfil_doble_tabique', 'Aluminio'],
  ['perfil_frigo_apoyo', 'Aluminio'],
  ['hpl_', HPL.material], ['inox_', 'Inox'], ['epdm_', 'Goma'],
  ['perfil_apoyo_junta_ducha', 'Aluminio anodizado'],
  ['articulacion_', 'Aluminio anodizado'], ['columna_ducha_izq_cierre', 'Aluminio anodizado'],
  ['perfil_4040_', 'Aluminio anodizado'], ['perfil_esquina_', 'Aluminio blanco'],
  ['ventanilla', 'Vidrio'],
  // guardabarros y faldillas, delante y detras, en plastico negro
  ['guardabarros', 'Negro mate'],
  ['faldilla', 'Negro mate'],
  // los peldaños de la cabina y los focos del techo (R108)
  ['peldano', 'Aluminio'],
  ['foco_soporte', 'Negro mate'],
  ['foco_', 'Cromo'],
  // la cabina: retrovisores negros con la luna de espejo, la rejilla de la
  // calandra en gris sobre su fondo negro y la estrella cromada
  ['espejo_', 'Negro mate'],
  ['luna_', 'Cromo'],
  ['calandra_', 'Aluminio anodizado'],
  ['estrella', 'Cromo'],
  ['limpiaparabrisas', 'Negro mate'],
  ['tirador_', 'Negro mate'],
  ['antiniebla', 'Vidrio'],
  // R114: los marcos de Outbound van pintados del color de la caja por fuera,
  // con la junta negra alrededor; por dentro siguen negros, como la persiana
  // (R96), y la cerradura y las bisagras de la puerta tambien
  ['ra_junta', 'Negro mate'], ['de_junta', 'Negro mate'],
  ['ra_interior', 'Negro mate'], ['de_interior', 'Negro mate'],
  ['de_cerradura', 'Negro mate'], ['de_bisagra', 'Negro mate'],
  ['ch_', 'Negro mate'],
  // la trampilla del garaje (R116) va como la puerta: hoja y brida del color
  // de la caja, y junta, bisagra y cerradura en negro
  ['tg_junta', 'Negro mate'], ['tg_bisagra', 'Negro mate'], ['tg_cerradura', 'Negro mate'],
  ['ra_', 'Verde militar'], ['de_', 'Verde militar'], ['tg_', 'Verde militar'],
  // R49: las almohadas van por prefijo y no por contenido, que
  // 'alto_almohadas' tambien lleva la palabra dentro y el armario salia
  // forrado de tela
  ['almohada', 'Tela clara'],
  // R27 y R34: por dentro se ve el aislamiento, que va en seis piezas
  ['aisl_', 'Blanco lacado'],
  // R54: los listones de la rampa son madera vista
  ['rampa_liston', 'Roble'],
  // R37: la tapa de arriba esta en el componente 'techo', que es de aluminio,
  // pero el panel de la caja sigue siendo verde
  ['panel_', 'Verde militar'],
  // R10: los carriles de la corredera del baño
  ['carril_', 'Aluminio'],
  // R3: cerco y perfiles de junta del suelo elevado son de aluminio
  ['suelo_elevado_cerco_', 'Aluminio'], ['suelo_elevado_perfil_', 'Aluminio'],
  // R134: la barra, la corredera y las perchas del armario de los abrigos
  ['armario_abrigos_barra', 'Cromo'], ['armario_abrigos_corredera', 'Aluminio'], ['percha_', 'Roble'],
  // R135: la lavadora, con su placa de multiplex, el aro cromado y la puerta de cristal
  ['lavadora_placa', 'Roble'], ['lavadora_aro', 'Cromo'], ['lavadora_puerta', 'Vidrio oscuro'],
  ['lavadora_pantalla', 'Negro mate'],
  ['grifo', 'Cromo'], ['ducha_', 'Cromo'], ['desague', 'Cromo'],
  // R120 a R123: bornes de cobre, el cuadro blanco con sus automaticos grises, y
  // los cables rojos el positivo, negros el negativo y gris la manguera de 230
  ['borne_', 'Cobre'], ['balda_', 'Aluminio'], ['bastidor_', 'Aluminio'],
  // R125: los desconectadores, negros con el mando rojo
  ['mando_desconectador', 'Piloto rojo'], ['desconectador_', 'Negro mate'],
  ['cuadro_automatico', 'Gris lacado'], ['cuadro_diferencial', 'Gris lacado'], ['cuadro', 'Blanco mate'],
  ['cable_pos', 'Cable rojo'], ['cable_neg', 'Negro mate'], ['cable_ac', 'Cable gris'],
  // R126 y R128: conexiones, tapas y vasos de los equipos de agua.
  ['calefactor_tapa_', 'Negro mate'],
  ['calefactor_sanitaria_', 'Latón'],
  ['prefiltro_vaso_malla', 'PET transparente'], ['prefiltro_vaso_pp_', 'Polipropileno azul'],
  ['prefiltro_malla_inox_', 'Inox'], ['prefiltro_union_', 'Latón'],
  ['prefiltro_soporte_', 'Acero'],
  // R129: base elástica, filtro de aspiración y soporte del vaso.
  ['bomba_apoyo_', 'Goma'], ['bomba_filtro_aspiracion_vaso', 'Nailon transparente'],
  ['bomba_filtro_aspiracion_malla_', 'Inox'],
  ['vaso_expansion_toma', 'Inox'], ['vaso_expansion_tapon_', 'Negro mate'],
  ['vaso_expansion_soporte', 'Acero'],
  // R110: la claraboya es cristal tintado
  ['claraboya', 'Vidrio oscuro'],
];

// Por un trozo del nombre en cualquier sitio, si no hay prefijo que valga.
const POR_CONTIENE = [
  ['cojin', 'Tela gris'], ['respaldo', 'Tela gris'],
  // antes que 'colchon', que si no la colchoneta cae en esa
  ['colchoneta', 'Tela gris'], ['colchon', 'Tela clara'],
  ['placa_solar', 'Fotovoltaico'], ['travesano_solar', 'Aluminio'],
  ['_cajon_', 'Gris lacado'], ['_puerta_', 'Gris lacado'], ['_tapa_ciega_', 'Gris lacado'],
  ['_pared_', 'Contrachapado HPL blanco'],
];

const cerca = (a, b, tol = 1.0) => Math.abs(a - b) < tol;

// La direccion de una arista recta: 'x', 'y', 'z' u otra.
function direccion(e, tolerancia = 0.02) {
  if (e.geomType !== 'LINE') return null;
  const d = e.endPoint.sub(e.startPoint).normalized();
  if (Math.abs(Math.abs(d.z) - 1.0) < tolerancia) return 'z';
  if (Math.abs(d.z) > tolerancia) return null;
  if (Math.abs(Math.abs(d.x) - 1.0) < tolerancia) return 'x';
  if (Math.abs(Math.abs(d.y) - 1.0) < tolerancia) return 'y';
  return null;
}
const esHorizontal = (e) => direccion(e) === 'x' || direccion(e) === 'y';

function redondeos(modelo) {
  // R34: la envolvente va partida en piezas y agrupada por pared, asi que cada
  // una se redondea por su cuenta, buscandola en el arbol de 'paredes'; la
  // tapa de arriba vive en el componente 'techo'. Las esquinas verticales las
  // tienen el techo y los dos costados, que son los que envuelven
  // la esquina; el borde de arriba lo tiene solo el techo.
  const techo = modelo.buscar('techo');
  const pieza = (nombre) => {
    for (const comp of modelo.dentroDe(PAREDES)) {
      const cuerpo = comp.cuerpo(nombre);
      if (cuerpo) return cuerpo;
    }
    return techo.cuerpo(nombre);
  };
  for (const nombre of ['panel_techo', 'panel_costado_izq', 'panel_costado_der']) {
    redondear(pieza(nombre), modelo.reglas.RADIO_CAJA, (e) => direccion(e) === 'z'
      && cerca(Math.abs(e.startPoint.x), 2350) && cerca(Math.abs(e.startPoint.y), 1250));
  }
  // la cara de fuera del techo, de la regla (R1)
  redondear(pieza('panel_techo'), modelo.reglas.RADIO_CAJA, (e) => esHorizontal(e)
    && cerca(e.startPoint.z, modelo.reglas.TECHO_EXT)
    && (cerca(Math.abs(e.startPoint.y), 1250) || cerca(Math.abs(e.startPoint.x), 2350)));

  // esquinas de la cabina
  const cabina = modelo.buscar('cabina').cuerpo('cabina');
  redondear(cabina, RADIOS.cabina_vertical, (e) => direccion(e) === 'z'
    && cerca(e.startPoint.x, C.frontal) && cerca(Math.abs(e.startPoint.y), C.ancho / 2));
  // las dos aristas del techo, la de detras y la de encima del parabrisas, que
  // cruzan la cabina entera. Van de una en una, y la que no cabe se apunta.
  const techoCabina = cabina.forma.edges.filter((e) => esHorizontal(e) && cerca(e.startPoint.z, C.techo)
    && e.endPoint.sub(e.startPoint).Length > C.ancho - 1).map((e) => [e.startPoint, e.endPoint]);
  modelo.notas.redondeos_fallidos = [];
  for (const [a, b] of techoCabina) {
    try {
      redondear(cabina, RADIOS.cabina_techo, (e) => cerca(e.startPoint.x, a.x, 1e-3) && cerca(e.endPoint.x, b.x, 1e-3)
        && cerca(e.startPoint.z, a.z, 1e-3) && cerca(e.endPoint.z, b.z, 1e-3) && esHorizontal(e));
    } catch {
      modelo.notas.redondeos_fallidos.push(`cabina: techo en x ${a.x}, radio ${RADIOS.cabina_techo}`);
    }
  }
}

export function materialDe(comp, cuerpo) {
  const especifico = CUERPO_MATERIAL[cuerpo.nombre];
  if (especifico) return especifico;
  const prefijo = POR_PREFIJO.find(([p]) => cuerpo.nombre.startsWith(p));
  if (prefijo) return prefijo[1];
  const trozo = POR_CONTIENE.find(([t]) => cuerpo.nombre.includes(t));
  if (trozo) return trozo[1];
  return MATERIALES[comp.nombre] || null;
}

export function acabado(modelo) {
  redondeos(modelo);
  for (const { comp, cuerpo } of modelo.todos()) cuerpo.material = materialDe(comp, cuerpo);
}
