// Las reglas del diseño: cotas y decisiones, en un solo sitio.
//
// Todas las cotas van en mm, en el marco del modelo:
//   - x a lo largo de la caja, hacia la cabina
//   - y a lo ancho, hacia el costado izquierdo, el de la cocina; el derecho, el
//     de la puerta de entrada, es el de la acera
//   - z hacia arriba, desde el suelo interior de la caja
// El origen es el centro del suelo interior. El suelo firme queda 1360 mm mas
// abajo (R108).
//
// Las reglas se numeran para poder referirse a ellas al hablar del proyecto. No
// van seguidas: cada una conserva el numero con el que se decidio.

// --- caja y estructura ---------------------------------------------------
// R1  Paredes y techo de panel sandwich de 50 con 15 de aislamiento. El suelo
//     es contrachapado de carrocero de 20, sin aislamiento, continuo entre las
//     caras interiores de los paneles exteriores. Por dentro quedan 4570 x
//     2370 x 2100. Los paneles de las paredes bajan 100 por debajo de la cara
//     inferior del contrachapado y forman un faldon.
export const MURO = { panel: 50.0, aislamiento: 15.0, faldon: 100.0 };
export const SUELO_CAJA = { grueso: 20.0, material: 'Contrachapado de carrocero' };
export const ALTO_INTERIOR = 2100.0;
export const INTERIOR = { largo: 4570.0, ancho: 2370.0, alto: ALTO_INTERIOR };
// altura exterior desde el borde inferior de las paredes hasta el techo
export const CAJA_ALTO_EXT = ALTO_INTERIOR + MURO.panel + MURO.aislamiento + SUELO_CAJA.grueso + MURO.faldon;
// cara de fuera del techo, en el marco del modelo
export const TECHO_EXT = ALTO_INTERIOR + MURO.panel + MURO.aislamiento;
// las cuatro paredes por dentro
export const TRASERA = -INTERIOR.largo / 2.0;           // la de la rampa
export const FRONTAL = INTERIOR.largo / 2.0;            // la de la cabina
export const COSTADO_PUERTA = -INTERIOR.ancho / 2.0;    // el derecho
export const COSTADO_COCINA = INTERIOR.ancho / 2.0;     // el izquierdo

// R108 El camion es un Mercedes Atego de cabina L, 4x2. Las cotas del chasis
//      salen de sus fotos de perfil, escaladas con la caja de R1, asi que
//      valen con unos 50 mm de margen:
//        - el suelo interior de la caja queda a 1360 del suelo firme, y la cara
//          de abajo del contrachapado a 1340 y el borde de las paredes a 1240:
//          el eje queda 795 por encima del suelo,
//          bajo el bastidor, y el resto lo pone el radio de la rueda
//        - el eje delantero va 970 por delante de la caja, en x 3320, y el
//          trasero en x -690, bajo la esquina del sofa: 4010 de batalla y
//          1660 de voladizo de la caja por detras
//        - ruedas sencillas de 1130, Continental HCS 365/85 R20, con 1900 de via
export const ALTURA_PISO = 1360.0;
export const ATEGO = { eje_delantero: 3320.0, eje_trasero: -690.0, rueda_diam: 1130.0,
  rueda_ancho: 365.0, llanta_diam: 560.0, via: 1900.0 };

// R34 La envolvente sale partida en piezas, una por capa y pared: los dos
//     costados, el frontal y el techo, y el suelo de contrachapado, agrupados por
//     pared, para poder ocultarla de una pieza y mirar dentro de la caja de
//     una vez. Sin pared trasera: su plano lo cubren la rampa y su tapa ciega
//     (R21, R54).
//     Los costados corren de punta a punta y envuelven 200 mm sobre la cara
//     frontal y la trasera, y el techo es la tapa entera. El frontal
//     va entre los retornos. Las esquinas verticales y el borde superior tienen
//     un radio aproximado de 10 mm.
//     Los huecos de ventana y de puerta se cortan contra las piezas a las que
//     llegan: geo.muros() las busca.
export const RADIO_CAJA = 10.0;
// R37 El panel y el aislamiento de arriba van al componente 'techo', con el
//     equipo que se monta encima. Asi ocultar el techo oculta todo lo de arriba
//     y se ve dentro de la caja de una vez.

// R54 En la trasera va una rampa elevadora que hace de terraza: 1800 desde el
//     suelo, metalica por fuera y forrada por dentro de listones de madera
//     horizontales. De la rampa al techo, un panel ciego. No hay margen trasero:
//     los muebles llegan al paramento.
export const RAMPA = { alto: 1800.0, ancho: [-1105.0, 1105.0], hoja: 55.0,
  liston: 18.0, listones: 11, junta: 10.0, margen: 40.0 };

// R111 La rampa se puede ver abierta: la misma hoja, girada 90 grados sobre
//      su canto de abajo, el de dentro, y queda horizontal a la altura del
//      suelo de la caja, haciendo de terraza: los listones de la cara de
//      dentro quedan hacia arriba y hacen el suelo. La tapa ciega que hay
//      encima abre con ella: girada sobre su canto de arriba, el de fuera,
//      queda horizontal bajo ese nivel, de visera. El visor la enseña
//      abierta de serie, y da un boton para cambiar de una a otra.
export const RAMPA_ABIERTA = true;

// R113 En el centro de la rampa, por fuera, cuelga una rueda de repuesto del
//      mismo tamaño que las del camion (R108), con su eje perpendicular a la
//      hoja y el centro de la rueda en el de la hoja. Va a 40 de la hoja, en un
//      soporte de 90 de radio. Cerrada la rampa, queda detras de la hoja;
//      abierta (R111), la hoja la lleva colgada bajo la terraza.
export const REPUESTO = { separacion: 40.0, soporte: 90.0 };

// R114 Los marcos de las ventanas (R90) y de la puerta (R99) van pintados del
//      color de la caja por fuera: la brida, la hoja y el cuerpo. Alrededor de
//      la brida, sobre el panel, una junta de silicona negra de 5 de ancho y 2
//      de grueso. Por dentro siguen negros, igual que las persianas (R96).
export const JUNTA = { ancho: 5.0, grueso: 2.0 };

// R115 Las Continental HCS llevan tacos grandes de todo terreno: dos filas de
//      tacos de lado a lado, que se cruzan un poco en el centro y van
//      alternadas medio paso. 20 pasos en la vuelta, tacos de 95 de ancho y 22
//      de alto sobre la goma. Las cotas salen de las fotos de la rueda.
export const TACOS = { pasos: 20, ancho: 95.0, alto: 22.0, cruce: 0.08 };

// R3  Toda la casa va sobre un suelo elevado: tablero de 18 sobre perfiles
//     de aluminio, con 40 de luz por debajo: de 40 x 40 en todo el perimetro
//     y de 40 de alto por 80 de ancho bajo las juntas entre tableros, como
//     perfiles individuales recortados en los cruces, para que cada tablero
//     apoya en su lado de 40 y se pueda atornillar por el suyo (R146). Llega
//     de la trasera a los pies de la cama; la cama posa en el suelo de la
//     caja. PISO es la cota donde posan los muebles.
//     El tablero va partido en siete piezas rectangulares (sofa tramo,
//     centro, cocina, deposito, pasillo, baño y entrada), definidas por la
//     planta de los muebles que cubren: si cambia el tamaño de un mueble de
//     referencia, hay que revisar los tableros que se apoyan en el.
export const SUELO_ELEVADO = { perfil: 40.0, junta: 80.0, travesanos: 600.0 };

// R146 Construccion con piezas sencillas y comprables: cada perfil, tablero
//     y demas pieza se modela tal como se compraria, se cortaria y se
//     montaria en la realidad (piezas individuales, con sus cortes y sus
//     uniones), y no como un solido unico de forma compleja que no existe
//     como pieza real. Ante la duda, se prefiere la pieza sencilla y
//     repetible a la pieza fantastica ajustada al conjunto.

// R147 Los altos y los muebles de la cocina y el comedor van con tableros
//     de 15 en vez de 18. Los frentes mantienen su grueso de 18 (R26) y el
//     resto de la casa sigue a 18.

// R26 Los tableros de la carpinteria son de 18, salvo los de R147. Puertas y
//     cajones vuelan 18 sobre la cara del mueble, con 3 de junta, y van en
//     gris lacado. La cocina lleva frentes de cajón de 220 arriba, salvo el
//     del frigorífico (R130). Los altos llevan cuatro puertas, que cubren
//     el suelo y el techo de su carcasa dejando 1,5 en cada borde, salvo
//     las tapas ciegas de R149.
export const ESPESOR = 18.0;
export const PISO = ESPESOR + SUELO_ELEVADO.perfil;                  // R3: 58
export const ESPESOR_MUEBLE = 15.0;                                  // R147
export const FRENTE = { grueso: 18.0, vuelo: 18.0, junta: 3.0,
  alto_cajon: 220.0, bahias_altos: 4 };

// R27 Paramentos, tabiques y carpinteria en plastico blanco lacado. El suelo
//     es de madera.
// R29 Por fuera, caja y cabina en verde militar, y bastidor, bajos, defensa y
//     faldones en negro. La perfileria de aluminio se queda vista.
export const VERDE_MILITAR = [116, 130, 85];
export const NEGRO_CHASIS = [28, 28, 30];

// R80 Los altos cuelgan del techo y son cajas rectas, sin cortes:
//       - en el costado de la cocina arrancan a 1700: los de la cocina miden
//         400 por el horno (R86) y el de los pies de la cama coge esa misma
//         cota (R97)
//       - el del comedor mide 350 y arranca a 1750
//       - los dos de la cama que quedan, el de las almohadas y el de la cabina,
//         miden 250 y arrancan a 1850: sobre el colchon quedan 793
export const ALTOS_BAJO_COMEDOR = ALTO_INTERIOR - 350.0;                  // 1750
export const ALTOS_BAJO_CAMA = ALTO_INTERIOR - 250.0;                     // 1850
// R148 En los altos, el suelo solapa por fuera de los costados y el techo
//     va entre ellos: el suelo ocupa el ancho entero y los costados
//     arrancan sobre el, sin llegar a la cara de abajo; arriba los
//     costados llegan a la cara de arriba y tapan el canto del techo, que
//     queda entre ambos. Asi no se ve el canto inferior de los costados
//     desde abajo ni el del techo desde arriba. El hueco interior y las
//     cotas exteriores de cada alto no cambian.
// R149 En el alto de los pies y en el de las almohadas, la cuarta puerta
//     —la que queda contra el alto de la cabina— es una tapa ciega (R65):
//     misma forma y posicion que las demas puertas, pero fija, porque el
//     alto de la cabina impediria abrirla.
// R150 Los altos no llevan panel de trasera: el suelo, el techo y los
//     costados llegan a la pared de la caja y el mueble se ancla a ella
//     con perfiles de aluminio en L. Los perfiles (y su tornilleria) estan
//     por dimensionar y no se modelan todavia.
// R151 Entre dos puertas contiguas de un alto va una pared de contrachapado
//     HPL blanco de 10, centrada en la junta entre las dos bahias, de la pared
//     al frente y entre el suelo y el techo del mueble, tambien en los
//     altos de la cocina.
export const PARED_ENTRE_PUERTAS = 10.0;                              // R151
// R86 Los altos de la cocina se acotan por dentro, que ahi va un horno
//     encastrado: 370 de hueco libre en vertical, con tablero de 15 arriba y
//     abajo (R147). Son 400 de fuera y arrancan en 1700, para darles margen
//     sobre las ventanas de su costado (R93). Cada bahia lleva su pared
//     (R151) y la cuarta, junto al baño, es la del microondas (R152); el
//     hueco del horno tendra que salir de una sola bahia cuando se elija.
export const HORNO = { modelo: 'horno encastrable compacto (por elegir)', hueco_alto: 370.0 };
export const ALTO_COCINA = { espesor: ESPESOR_MUEBLE, interior: HORNO.hueco_alto };
export const ALTO_COCINA_ALTO = ALTO_COCINA.interior + 2 * ALTO_COCINA.espesor;  // 400
export const ALTOS_BAJO_COCINA = ALTO_INTERIOR - ALTO_COCINA_ALTO;               // 1700
// Las ventanas del costado de la cocina no suben con los altos: su dintel
// sigue saliendo del arranque anterior, 1688, para que el alto les deje
// 16,5 de margen en vez de 4,5 (R86, R93).
export const ARRANQUE_VENTANAS_COCINA = 1688.0;
// R152 Dentro del alto de la cocina, junto al baño, va un microondas LG
//     MH6535GIS suelto (no empotrable) de 272 x 476 x 389 (alto x ancho x
//     fondo), apoyado en el suelo del alto, con el frente a 20 de las
//     puertas del alto. Su seccion, entre el costado del baño y una pared
//     de HPL (R151), deja 504 libres:
//     14 de margen a cada lado del aparato. Las otras tres puertas de ese
//     alto son iguales entre si, con pared entre cada dos (R151).
export const MICROONDAS = { modelo: 'LG MH6535GIS', alto: 272.0, ancho: 476.0, fondo: 389.0, margen: 14.0, puerta: 20.0 };

// --- dormitorio ----------------------------------------------------------
// R71 La cama va atravesada contra la pared de la cabina, de costado a
//     costado: 1400 a lo largo de la caja, asi que los pies quedan en x 885.
// R7  Debajo hay un garaje cuyo suelo es el contrachapado de la caja, sin
//     tablero adicional. El acceso son las trampillas de los costados (R116, R117).
// R4  El colchon tiene 150 de grueso: apoya sobre Froli Travel y su cara de
//     arriba queda a 1057 sin carga.
// R6  La base del colchon queda a 870. Sobre el colchon quedan
//     1043 hasta el techo, mas de los 900 que pide R5.
//     Si se sube el colchon, las almohadas
//     taparian la ventana del dormitorio (R49, R93).
// R118 La pared del garaje del lado de los pies, la frontal, sube hasta 952, 82
//      por encima de la base del colchon, y la base y el colchon no apoyan
//      encima de ella: empiezan en su cara de dentro, en x 903, y miden 1382 en
//      vez de 1400. La trasera y los dos costados del garaje llegan solo hasta
//      la estructura de la cama. La base va de pared a pared de la caja. De la base hacia arriba todo
//      es dormitorio, y de la base hacia abajo, garaje.
// R145 Froli Travel: muelles encajables de 138 x 138 y altura 37 sin carga,
//      sobre el tablero y bajo el colchón y la colchoneta de perros. La retícula
//      es esquemática; montaje, medios elementos y zonas blandas por verificar.
export const FROLI = { modelo: 'Froli Travel', alto: 37, elemento: 138, paso: 156, filas_x: 8, filas_y: 15 };
export const CAMA = { ancho: 1400.0, somier: 870.0, colchon: 150.0, pies: 952.0 };
export const CAMA_PIES = FRONTAL - CAMA.ancho;                            // 885
export const CAMA_LECHO_X = [CAMA_PIES + ESPESOR, FRONTAL];               // R118: tapa y colchon
// R138 La base del colchon apoya en perfiles de aluminio de 30 x 30
//      bajo su perimetro y dos transversales sobre las traseras de los muebles
//      y la mampara. Tres perfiles longitudinales unen los perfiles de los
//      pies y la cabina sobre los montantes, y dividen los transversales en
//      cuatro tramos. La estructura pertenece al garaje.
export const PERFIL_CAMA = 30.0;
export const BAJO_ESTRUCTURA_CAMA = CAMA.somier - ESPESOR - PERFIL_CAMA;
export const HOLGURA_CAMA_TECHO = 900.0;                                  // R5
// R53 En el costado de la cocina, la colchoneta de los perros: 553 de ancho,
//     del costado a y 632, a ras del colchon y distinta de color. El colchon se
//     queda con el resto.
export const CAMA_PERROS = [632.0, COSTADO_COCINA];
// R49 Dos almohadas en el extremo del costado de la puerta, que es lo que deja
//     claro por donde se duerme.
export const ALMOHADA = { fondo: 400.0, alto: 120.0, margen: 60.0, junta: 40.0 };

// R65 La cama lleva altos en U: uno en cada costado y otro en la pared de la
//     cabina. Los dos de los costados corren de los pies a la cabina, cierran
//     contra la pared del camion y abren por la cara larga, la que da al centro
//     de la caja (R67). El del fondo se queda con lo que hay entre las caras
//     de sus puertas.
//       - el de los pies, sobre la colchoneta de los perros, con su mismo ancho
//         y de 400, como los de la cocina (R97)
//       - el de las almohadas, con el fondo del alto del comedor, 341.5: con
//         mas, la cabeza se da con el al incorporarse (R68). De 250 (R80)
//       - el de la cabina, 303.2 de fondo desde la pared de la cabina, de 250.
//         En la esquina de las almohadas queda a ras del de las almohadas; en
//         la de los pies hay escalon
export const ALTO_FONDO_CAMA = 303.2;

// R101 Por ahora no hay escalon a los pies de la cama: el tabique del baño
//     ocupa el paso. Del suelo al
//      colchon quedan 999.

// R116 La trampilla es la puerta del garaje (R7), en el costado de la puerta, el
//      derecho. El hueco libre mide 810 de ancho y 804 de alto, arranca a 300 de
//      la pared frontal y queda 18 por encima del contrachapado: de x 1175 a
//      1985 y de z 18 a 822. Atraviesa el muro de
//      la caja y el costado del garaje. La hoja llena el hueco de fuera a dentro
//      del muro y lleva alrededor una brida de 30 y la junta de silicona de R114,
//      del color de la caja. Las bisagras van en el canto de la cabina, como las
//      de la puerta (R99), y la cerradura en el otro.
// R117 En el costado de la cocina, el izquierdo, otra trampilla al garaje, mas
//      pequena: 600 x 600, tambien a 300 de la pared frontal y a 18 del
//      contrachapado, de x 1385 a 1985 y de z 18 a 618. Es como la de R116: hoja,
//      brida, junta, bisagras en el canto de la cabina y cerradura en el otro.

// Cotas de una trampilla del garaje: de la pared frontal hacia atras, y del
// umbral de las trampillas hacia arriba.
const trampillaGaraje = (desde_frontal, ancho, alto) => ({ desde_frontal, ancho, alto,
  brida: 30.0, x: [FRONTAL - desde_frontal - ancho, FRONTAL - desde_frontal],
  z: [ESPESOR, ESPESOR + alto] });
export const TRAMPILLA_GARAJE = trampillaGaraje(300.0, 810.0, BAJO_ESTRUCTURA_CAMA - ESPESOR);      // R116, la derecha
export const TRAMPILLA_GARAJE_IZQ = trampillaGaraje(300.0, 600.0, 600.0);  // R117, la izquierda

// --- garaje: muebles bajo la cama ------------------------------------------
// R134 Bajo la cama, detras del frontal del garaje (R118), tres muebles que se
//      abren al pasillo. Del costado de la puerta al tabique del baño:
//        - un zapatero de 500 de ancho, con 4 estantes
//        - el armario extraible de los abrigos, entre el zapatero y los de ropa:
//          la puerta, un larguero arriba que corre en una corredera bajo el
//          techo del mueble y un montante al fondo. La barra va a lo largo
//          de la caja, entre la puerta y el montante, y las perchas, atravesadas
//        - un modulo de 403 con frentes de 400 y 47 libres hasta el tabique
//          del baño, con tres compartimentos superpuestos: abajo la
//          ropa sucia, con una puerta de 300 de alto, y arriba dos puertas
//          iguales para los compartimentos de usos varios
//      Todos tienen 290 de fondo desde la cara del frontal y llegan al canto
//      de la trampilla grande (R116), en x 1175, como el costado del garaje: al
//      abrir la trampilla, a la izquierda se ve una pared lisa. Los tres van
//      del fondo del garaje a 50 por debajo de la base del colchon. Las puertas
//      son trozos del propio frontal, a ras de el y sin vuelo: se corta del
//      suelo elevado a lo alto de los muebles, con la junta de R26 entre puerta
//      y puerta. Por encima, el frontal se queda como panel fijo y aguanta la
//      base del colchon.
//      El frontal fijo se divide en faldón bajo el piso, tabique junto al baño
//      y borde sobre los armarios. El borde lleva agujeros de ventilación de
//      20 mm, con 20 mm libres entre ellos y al menos 20 a los extremos,
//      centrados en la altura del Froli.
export const BAJO_CAMA = { zapatero: 500.0, armarios: 403.0, separacion_bano: 47.0, estantes_zapatero: 4, fijo: 50.0,
  ventilacion: { diametro: 20.0, separacion: 20.0, margen: 20.0 },
  alto_puerta_ropa_inferior: 300.0,
  barra: 25.0, perchas: 5, percha: { ancho: 420.0, alto: 150.0, grueso: 10.0 } };

// R135 Detras del baño, dentro del garaje y centrada entre los armarios de
//      ropa y el costado del garaje, una lavadora secadora tinyWASH WT-1-EU
//      (hoja de tinywash.de de 2024): 582 de ancho, 621 de alto y 352 de fondo,
//      17 kg, 230 V y 1500 W.
//      Solo se monta colgada y en vertical: va atornillada con 4 M10 a una placa
//      de multiplex de 500 x 500 y 20, que va en la cara de dentro del frontal
//      del garaje. La puerta mira a la cabina. No tiene bomba de desague, asi
//      que va lo mas alta que cabe, a 10 del perfil de los pies, para desaguar
//      por gravedad. El agua le llega del baño, al otro lado del frontal.
export const LAVADORA = { modelo: 'tinyWASH WT-1-EU', ancho: 582.0, alto: 621.0, fondo: 352.0,
  peso: 17.0, placa: { lado: 500.0, grueso: 20.0 }, bajo_estructura: 10.0,
  puerta: { diametro: 470.0, vuelo: 32.0 } };

// R136 Detras de los muebles bajo la cama, a 35 del costado de la trampilla
//      grande, la mesa y las dos sillas plegables, de canto y
//      con el lado largo a lo ancho de la caja: primero la mesa, que es la
//      mas plana, pegada a los muebles, y luego las sillas, con 10 entre una
//      pieza y otra. Posan en el fondo del garaje y salen por la trampilla
//      grande (R116). Plegadas, segun crespocomfort.com:
//        - silla Crespo AA/213 Air-Elite Compact: 915 x 660 x 60
//        - mesa Crespo AP/248 negra de 90 x 60: 900 x 610 x 38
export const PLEGABLES = { separacion: 10.0, holgura_costado: 35.0,
  silla: { modelo: 'Crespo AA/213 Air-Elite Compact', largo: 915.0, ancho: 660.0, grueso: 60.0, cuantas: 2 },
  mesa: { modelo: 'Crespo AP/248 negra 90 x 60', largo: 900.0, ancho: 610.0, grueso: 38.0 } };

// R137 En el hueco central del garaje, entre las sillas plegables y el carril de
//      la mampara (R119), una bandeja extraible de 550 de ancho y 2000 de
//      largo, sobre dos carriles de aluminio apoyados en el contrachapado. Los
//      carriles tienen 18 de alto para que la bandeja salve el umbral (R116).
//      Arranca en el costado de la puerta y se orienta hacia la trampilla grande.
export const BANDEJA_BICIS = { ancho: 550.0, largo: 2000.0, carril: { alto: ESPESOR, ancho: 40.0 },
  grueso: 10.0 };

// --- garaje: electricidad -------------------------------------------------
// R119 A 270 de la pared frontal, la de la cabina, una mampara de metacrilato
//      de 6 cierra el hueco de los equipos electricos, de costado a costado del
//      garaje y del fondo hasta el perfil transversal de la cama (R138). Va
//      metida en un carril inferior de aluminio. Del tablero del garaje a la
//      mampara quedan 252 de fondo.
export const MAMPARA = { desde_frontal: 270.0, grueso: 6.0, carril: 20.0 };

// R120 Los equipos son de Victron, con las cotas de sus hojas de datos y de sus
//      planos (victronenergy.com), en mm: alto, ancho y fondo tal como van
//      montados. La bateria lleva sus dos bornes M8 arriba, a 75.8 de cada
//      extremo y a 28.6 del canto largo. El BatteryProtect se cuelga con los
//      bornes M6 hacia fuera, 47 entre ellos.
export const VICTRON = {
  bateria: { modelo: 'Lithium NG 25,6 V / 300 Ah', alto: 206.0, ancho: 841.0, fondo: 205.0,
    peso: 52.0, borne_extremo: 75.8, borne_canto: 28.6 },
  multiplus: { modelo: 'MultiPlus-II 24/5000/120-50', alto: 607.0, ancho: 330.0, fondo: 149.0, peso: 30.0 },
  mppt: { modelo: 'SmartSolar MPPT 150/35', alto: 130.0, ancho: 186.0, fondo: 70.0 },
  orion_xs: { modelo: 'Orion XS 1400', alto: 138.1, ancho: 124.4, fondo: 53.0 },
  orion_tr: { modelo: 'Orion-Tr 24/12-30A', alto: 131.0, ancho: 187.0, fondo: 86.0 },
  // Victron da 279 x 169 x 97 con el lado largo primero, como en todos los
  // Lynx; montado, ese lado va a lo ancho. Lleva dos fusibles Class-T (R123)
  lynx_entrada: { modelo: 'Lynx Class-T Power In M10', alto: 169.0, ancho: 279.0, fondo: 97.0 },
  lynx_bms: { modelo: 'Lynx Smart BMS NG 500 A M10', alto: 166.5, ancho: 152.4, fondo: 80.9 },
  lynx_distribuidor: { modelo: 'Lynx Distributor M10', alto: 168.9, ancho: 252.3, fondo: 80.0 },
  cerbo: { modelo: 'Cerbo GX MK2', alto: 78.0, ancho: 154.0, fondo: 48.0 },
  protector: { modelo: 'Smart BatteryProtect 12/24V-65A', alto: 55.0, ancho: 106.0, fondo: 40.0,
    bornes: 47.0, borne_alto: 8.0 },
};

// R121 Las dos baterias van en torre, centradas en el ancho de la caja, que es
//      donde mejor reparte su peso el chasis: la de abajo en el suelo y la de
//      arriba en una balda de aluminio de 8, en el bastidor de R124. Entre una
//      bateria y lo de encima quedan 100 para los bornes y los cables. Alrededor,
//      los 20 libres que pide Victron a los lados y 23.5 delante y detras.
//      Encima de la torre, la cadena Lynx: Class-T Power In, BMS y los dos
//      distribuidores, montada derecha, con las baterias entrando por el
//      costado de la cocina. Lo demas se cuelga del tablero del garaje, fuera
//      de la vertical de las baterias, como pide Victron:
//        - del lado de la puerta, el MultiPlus junto a la torre, colgado 100
//          sobre el suelo para que los cables le entren por abajo, y el cuadro
//          de 230 a continuacion: se llega a los dos por la trampilla grande
//          (R116). Los bornes de continua del MultiPlus van abajo a la derecha,
//          en el extremo lejos de la torre, y la salida AC-OUT 1 en el cercano
//        - del lado de la cocina, el BatteryProtect junto a la torre, a menos
//          de los 50 que pide de la bateria; la columna de los dos MPPT y el
//          Orion XS, con 100 libres alrededor; y la del Orion-Tr y el Cerbo
//      Entre la torre y lo de los lados queda un paso de 40 para los cables que
//      suben.
export const ELECTRICO = { lado_multiplus: 'puerta', holgura_bateria: 20.0, hueco_bornes: 100.0, balda: 8.0,
  paso_cables: 40.0, bajo_multiplus: 100.0, holgura_cargador: 100.0, columna_cargadores_y: -790.0,
  orion_tr_z: 382.0, cerbo_z: 632.0, cuadro_z: 432.0 };

// R124 La torre de baterias va en un bastidor de perfil de aluminio ranurado
//      4040 de Aluxprofile (ranura de 8, 1.395 kg/m, Ix = Iy = 7.56 cm4), que
//      lleva el peso al suelo de la caja y no a la pared:
//        - cuatro montantes en las esquinas, en los costados de la torre y fuera
//          de los 20 libres de las baterias: el fondo del hueco no deja meterlos
//          delante y detras. Los de delante, 8 detras de la mampara para no
//          tocar su carril, y los de detras contra el tablero del garaje
//        - dos largueros a lo ancho, delante y detras, bajo los cantos de la
//          bateria de arriba, con la balda encima
//        - en cada costado, tres travesaños a lo largo: en el suelo, bajo la
//          balda y arriba, cerrando el marco
//      Se ancla al suelo de la caja por los travesaños de abajo, y cada bateria
//      va sujeta con las escuadras que trae.
export const BASTIDOR = { modelo: 'Aluxprofile perfil ranurado 4040', perfil: 40.0, kg_m: 1.395,
  holgura_mampara: 15.0, alto_sobre_torre: 40.0 };

// R125 Cada bateria tiene su desconectador manual en el positivo, entre ella y
//      el Class-T Power In, para aislarla al guardar el camion o al trabajar en
//      la instalacion. Es un Blue Sea 9003e: 350 A continuos (la bateria da 300),
//      600 A durante 5 minutos, hasta 48 V, esparragos M10. Mide 97.8 x 97.8 de
//      brida y 78.7 de fondo con el mando. Van colgados uno encima de otro,
//      encima del BatteryProtect, a 282 y a 442, con el mando rojo hacia la
//      mampara. No cortan con carga: antes se apagan el MultiPlus y los
//      cargadores, y el dia a dia se apaga con el remote on/off del BMS.
export const DESCONECTADOR = { modelo: 'Blue Sea 9003e', lado: 97.8, fondo: 78.7, mando: 20.0,
  radio_mando: 30.0, continuo: 350.0, z: [282.0, 442.0] };

// R122 El cuadro de 230 es un Schneider Resi9 MP MIP11108T de superficie, de una
//      fila de 8 modulos: un diferencial de 2 modulos y 5 automaticos. Le llega
//      la salida AC-OUT 1 del MultiPlus por abajo.
export const CUADRO_230 = { modelo: 'Schneider Resi9 MP MIP11108T', alto: 198.0, ancho: 196.0,
  fondo: 101.5, modulo: 18.0, automaticos: 5, diferencial: 2, maneta: 45.0 };

// R123 El cableado principal, con lo que piden los manuales de Victron:
//        - de cada bateria al Lynx Class-T Power In, 95 mm2 por polo (300 A),
//          con un fusible Class-T de 350 A en el positivo de cada una, como en
//          el esquema de Victron para dos Lithium NG con el Smart BMS NG
//        - del distribuidor al MultiPlus, 2 x 50 mm2 por polo y fusible de 400 A
//        - a los MPPT (fusible de 40 A) y al Orion XS (60 A), 16 mm2
//        - al Orion-Tr, 10 mm2 y 30 A, y al BatteryProtect, 16 mm2
//        - del MultiPlus al cuadro, manguera de 3 x 6 mm2
//      Se dibujan con el diametro de fuera y van por el plano de la pared o por
//      delante de los equipos, sin pisar ninguno.
export const CABLES = { bateria: 19.0, multiplus: 14.0, cargador: 9.0, orion_tr: 7.5, alterna: 13.0 };

// --- cocina --------------------------------------------------------------
// R79 La cocina va en el costado izquierdo y corre de la trasera al baño,
//     con módulos para la vitro, el frigorífico y el fregadero (R130).
// R95 La encimera tiene 620 de fondo, medidos en el tablero, del costado al
//     canto. El tablero vuela 22 sobre la carcasa: tapa los frentes de 18 y
//     deja 4 de goteron.
// R84 Del suelo a la cara inferior de la encimera hay 900. Con el tablero
//     de 38 la encimera queda a 996.
export const ENCIMERA = { fondo: 620.0, vuelo: 22.0, hueco: 900.0, tablero: 38.0 };
// R28 Mirando de frente a la encimera, el fregadero va a la izquierda, junto
//     al baño, y la vitro de dos fuegos a la derecha, junto a la trasera, con
//     la encimera libre en medio. La vitro va atravesada: su lado largo cruza
//     la encimera y los fuegos quedan uno detras del otro vista desde el
//     pasillo. Las dos son medidas genericas; los modelos estan por elegir.
//     La placa sera de induccion.
// R73 El fregadero es de 400 x 450, 80 separado de la pared. Su aro de 8 se
//     apoya sobre la encimera y la cuba cuelga de el dentro del hueco.
export const FREGADERO = { ancho: 400.0, fondo: 450.0, cuba: 150.0, margen: 30.0,
  pared: 80.0, aro: 8.0 };
export const VITRO = { largo: 520.0, ancho: 300.0, grueso: 8.0, holgura_hueco: 30.0,
  fuegos: 2, margen: 40.0, retranqueo: 40.0 };
// R130 Vitrifrigo C130L CHR HP gris de 130 L, entre la vitro y el fregadero.
//      El mueble inferior comparte dos tabiques de 15 mm; el espacio recuperado
//      se destina a la vitro, conservando el hueco útil del fregadero. Los
//      frentes laterales cubren los tabiques y llegan a la altura de la nevera,
//      con el mismo hueco superior. El aparato se fija por sus puntos previstos.
//      Los tabiques apoyan directamente en el falso suelo, sin tablero inferior.
//      La balda fija del frigorífico apoya en dos perfiles de aluminio en L
//      de 15 x 15 x 2 mm. Bajo los tres módulos hay cajones-escalón con
//      tapa y cuatro ruedas; sus elementos de carga y bloqueo están por validar.
//      La unidad remota ocupa provisionalmente el lugar del depósito de gasóleo
//      dibujado en los bajos; su montaje exterior queda por definir.
export const TABIQUE_COCINA = 15.0;
export const FRIGORIFICO = { modelo: 'Vitrifrigo C130L CHR HP', volumen_l: 130,
  ancho: 525.0, alto: 767.0, fondo: 565.0, puerta: 42.0,
  hueco: { ancho: 542.0, alto: 771.0, fondo: 567.0 },
  marco: { ancho: 588.0, alto: 779.0 },
  cajon: { fondo: 500.0, tablero: 12.0, holgura: 12.5, rueda_diametro: 25.0, rueda_ancho: 10.0, rueda_margen: 40.0 },
  soporte: { ala: 15.0, espesor: 2.0 },
  unidad: { ancho: 294.0, fondo: 170.0, alto: 180.0, centro_y: 950.0, centro_z: -335.0,
    alto_compartimento: 400.0 } };
// R131 Tratamiento del agua de la cocina bajo el fregadero: WM aquatec UV-8
//      steel KLW, un filtro de carbon activo seguido de un reactor UV-C LED,
//      solo en la derivacion fria de la cocina. Se dibujan provisionalmente
//      de pie contra la trasera del modulo, el reactor junto al costado del
//      baño y el filtro a su lado. Su posicion definitiva se decidira cuando
//      este resuelta la distribucion bajo el fregadero. El reactor mide 192 x 142 x 105 (alto x
//      ancho x fondo) segun su ficha. El filtro, de 64 x 280, es provisional
//      hasta tener el plano del conjunto KLW.
export const TRATAMIENTO_AGUA_COCINA = { modelo: 'WM aquatec UV-8 steel KLW',
  reactor: { alto: 192.0, ancho: 142.0, fondo: 105.0 },
  filtro: { diametro: 64.0, alto: 280.0 },
  sobre_suelo: 250.0, margen_costado: 40.0, separacion: 40.0 };
// R140 HÅLLBAR 204.228.53 con dos cubos 803.980.58 de 10 litros, en fila,
// sobre guias en una balda del modulo del fregadero, hacia el pasillo. El
// montaje muestra los cubos apoyados dentro de la bandeja. La base de 20 y
// la altura total resultante de 346 son una estimacion a medir en el producto.
export const HALLBAR = { ancho: 265.0, fondo: 450.0, alto: 315.0,
  separacion_costado: 20.0, separacion_frente: 10.0, base: 20.0, perfil: 3.0,
  cubo: { boca: [263.0, 212.0], base: [201.0, 147.0], alto: 326.0, tapa: 8.0 } };
// Los altos de la cocina corren de la trasera al baño con 472.4 de fondo.
export const ALTO_COCINA_FONDO = 472.4;

// --- comedor -------------------------------------------------------------
// R20 El sofa es una L de tres modulos contra el costado de la puerta: el
//     tramo largo, la esquina y el retorno, cada uno un arcon con su tapa. La
//     esquina va al extremo del lado de la puerta, contra el aparador (R77),
//     asi que la mesa queda junto a la trasera y la rampa se puede abrir.
// R74 Los dos tramos tienen el mismo fondo, 591.4, y la esquina sale cuadrada.
// R82 El retorno mide 500 desde la esquina.
export const SOFA = { fin_x: -422.3, fondo: 591.4, retorno: 500.0 };
// R12 El asiento queda a 490 sobre el piso: arcon con la tapa a 440 y cojin
//     de 50. El respaldo acaba en 880 (R94).
// R19 El cojin de asiento ocupa toda la tapa y se mete por debajo del
//     respaldo. El respaldo es trapezoidal, de 150 abajo y 90 arriba, con la
//     cara de la pared vertical.
export const ASIENTO = 490.0;
export const COJIN_ASIENTO = 50.0;
export const RESPALDO = { abajo: 150.0, arriba: 90.0, alto: 880.0 };
// R126 Isotemp Slim 20 (602031S000003), un serpentín, mezcladora y resistencia
//      de 230 V / 750 W. Horizontal hacia la trasera, del lado del pasillo.
//      Fig. 13 del manual de 2022: 645 × 285 × 295 mm, fijaciones longitudinales
//      a 450 mm. Las bocas simplificadas siguen la fig. 5 y dan al centro.
//      El serpentín pertenece al circuito hidrónico de la célula.
export const CALEFACTOR_AGUA = {
  largo: 645.0, diametro: 285.0, alto: 295.0,
  margen_trasera: 15.0, margen_pasillo: 15.0, frente: 80.0,
  apoyo: { primero_desde_frente: 130.0, distancia: 450.0, fondo: 39.0, alto: 48.0,
    hombro: 87.0, entre_taladros: 245.0, agujero: 8.5 },
  tapa: { vuelo: 16.0, semiancho: 60.0, abajo: -60.0, arriba: 98.0, chaflan: 19.0 },
  racor: { radio: 12.0, paso: 7.5 },
  mezcladora: { y: 77.0, z: 43.0, fondo: 36.0, semiancho: 19.0, alto: 35.0 },
  seguridad: { y: -76.0, z: -78.0, avance: 48.0, ancho: 74.0, fondo: 31.0, alto: 24.0, desague: 22.0 },
  bocas: [
    ['hidronico_ida', -75.0, -29.0, 36.0],
    ['hidronico_retorno', 75.0, -29.0, 36.0],
    ['sanitaria_entrada_fria', -38.0, -78.0, 62.0],
    ['sanitaria_salida_mezclada', 77.0, 43.0, 80.0],
  ],
};
// R128 Prefiltrado de llenado, en el extremo de la trasera del arcón:
//      Hydra Mini PM RAH (RA6412223) de 90 µm, seguido de un DP BIG 10 DUO
//      opaco (RA1702712) con cartuchos BIG SX de PP de 5 y 1 µm. Las
//      dimensiones generales son las de Atlas Filtri. El soporte se fija
//      al costado exterior y se extrae por arriba con el respaldo retirado.
export const PREFILTRADO_AGUA = {
  margen_trasera: 45.0, margen_tapa: 12.0, eje_desde_costado: 107.5,
  malla: { largo: 103.0, ancho: 84.0, alto: 272.0, cabecera: 44.0,
    pared: 3.0, descarga: 65.0, radio_descarga: 16.0, radio_malla: 23.0, paso_descarga: 10.0 },
  duo: { largo: 390.0, ancho: 185.0, alto: 375.0, cabecera: 44.0, cartuchos: [5, 1] },
  union: { largo: 42.0, radio: 18.0, paso: 10.0 },
  soporte: { grueso: 4.0, ala: 30.0, alto: 100.0 },
};
// R129 Shurflo Aqua King II Supreme 5.0 (4158-163-E75, 24 V) en el tabique
//      del extremo de cabina, con motor arriba y filtro de aspiración
//      orientado hacia abajo. El plano Pentair acota cuerpo, bocas y apoyos.
//      Refix DD 2 al lado, vertical y en derivación por una T de impulsión.
export const PRESURIZACION_AGUA = {
  bomba: { eje_desde_costado: 331.0, frente_sobre_fondo: 65.0,
    largo: 254.48, alto: 121.16, radio_motor: 38.0, eje_motor: 74.5,
    cabezal: { desde_frente: 40.0, hasta: 95.0, ancho: 94.0, base: 26.0, chaflan: 8.0 },
    tapa: { largo: 42.0, ancho: 55.0, base: 53.0, alto: 48.0 },
    bocas: { desde_frente: 47.12, alto: 94.49, ancho: 124.97, radio: 10.5, paso: 7.0 },
    base: { ancho: 127.0, alto: 36.5, largo: 22.0, desde_bocas: 76.05,
      entre_ejes: 101.6, agujero: 4.76 },
    filtro: { largo: 75.0, eje_vaso: 48.0, tuerca: 20.0, rosca: 13.0, radio_cabezal: 24.0, alto_cabezal: 26.0,
      radio_cuerpo: 12.0, radio_vaso: 24.0, alto: 28.0, pared: 2.0, radio_malla: 14.0 },
    adaptador: { tuerca: 16.0, radio_tuerca: 16.0, espiga: 21.0, radio_espiga: 7.5, paso: 5.5 },
  },
  vaso: { desde_cabina: 85.0, eje_desde_costado: 112.0, diametro: 132.0, alto: 269.0, hueco_inferior: 50.0,
    radio_fondos: 35.0, toma: 24.0, radio_toma: 14.0, paso_toma: 10.0,
    alto_tapon: 14.0, radio_tapon: 10.0,
    te: { largo: 60.0, alto: 21.0, radio: 15.0 },
    soporte: { ancho: 80.0, alto: 180.0, fondo: 16.0, ala: 36.0, grueso: 4.0,
      abrazadera_alto: 20.0, abrazadera_grueso: 3.0 },
  },
};
// R13 La mesa es de altura ajustable, con tablero de 20 y la cara de arriba a
//     770 sobre el piso: 260 de rodillas sobre el cojin (R94).
// R69 Lleva cortada a 45 grados la esquina que da al paso de la cocina, 100
//     por lado: es la que se lleva los golpes de cadera.
export const MESA = { x: [-1945.4, -1043.6], y: [-547.5, 53.8], alto: 770.0,
  tablero: 20.0, chaflan: 100.0 };
// R36 Entre el sofa y la puerta de la caja va un aparador, del final del sofa
//     a x 200 (R58). Crece hacia el centro hasta cubrir el respaldo del
//     retorno, esquina incluida (R76), y acaba a la altura de la encimera. Abre
//     por la cara del centro, con dos puertas y un estante a media altura.
export const APARADOR = { bahias: 2, estantes: [0.5] };
export const FIN_COMEDOR = 200.0;      // hasta aqui llegan el aparador y su alto
// R127 Deposito de agua de polietileno blanco bajo la esquina y el retorno
//      del sofa y el aparador. Del hueco entre tableros se descuentan 25 mm
//      en cada cota total: en planta se centra, en altura se dejan 5 mm
//      debajo y el resto arriba para los largueros y la tapa de inspeccion.
//      La tapa queda bajo el asiento del retorno y el desague acaba en el
//      falso suelo, sin tuberias.
export const DEPOSITO_AGUA = { margen: 25.0, margen_inferior: 5.0, pared: 10.0,
  tapa: { diametro: 200.0, paso: 180.0, alto: 8.0, fraccion_x: 1 / 3 },
  desague: { diametro: 32.0, paso: 20.0, bajo_tablero: 20.0, holgura: 2.0 } };
// R100 Los dos costados del aparador, los que van de la pared al centro, suben
//      50 por encima del tablero: hacen de reborde para que no se caiga lo que
//      se deja encima. En la punta del paso el canto de arriba se redondea con
//      radio 50, asi que la curva muere en el tablero y esa esquina no es un
//      pico.
export const APARADOR_REBORDE = { alto: 50.0, radio: 50.0 };
// R66 El alto del comedor corre de la trasera a x 200, por encima del
//     aparador, con 341.5 de fondo.
export const ALTO_COMEDOR_FONDO = 341.5;

// --- puerta de la caja ---------------------------------------------------
// R99 La puerta de la caja es la Outbound DE-20, la grande de su serie, de
//     poliester con fibra de vidrio y nucleo de espuma. Las cotas son las de su
//     hoja de medidas (outbound.eu, "Doors dimensions and weights"), en mm y
//     con la letra del fabricante. A es el alto y B el ancho:
//       marco      A x B    la brida de fuera, de 4 (G), sobre el panel
//       hoja       D x E    la hoja, casi a ras de la pared
//       cuerpo     K x M    el escalon de fuera, 42 de fondo (H), que entra en
//                           el rebaje del hueco
//       interior   J x L    el escalon de dentro, que llega al paramento
//     El hueco es escalonado, como el de las ventanas (R90): un rebaje de
//     1937 x 691 y 42 de fondo desde fuera, y de ahi a dentro un paso de
//     1877 x 631, de la tabla de corte del fabricante. El paso libre no sale en
//     la hoja: con una pared de 4, como la brida, queda en 1853 x 607, que es
//     tambien lo que deja libre su mosquitera HO-PL-20.
//     El muro de 65 entra en lo que pide el fabricante, de 60 a 85.
//     El umbral va a ras del piso, y a lo largo va centrada en el hueco que
//     dejan los altos de ese costado, el del comedor, que acaba en x 200, y el
//     de las almohadas, que empieza en los pies de la cama: el paso va de
//     x 227 a 858, a 27 del aparador y a 27 del frente de la cama. La brida baja 17.5 por
//     debajo del suelo de la caja, sobre el canto del panel del suelo, y el
//     zocalo se corta en su ancho. Las bisagras van hacia la cabina, como pide
//     el manual, y la cerradura en el otro canto. Es la de serie, ciega: la
//     ventana con persiana y la mosquitera son opciones.
export const PUERTA_DE = {
  // modelo: marco (A, B), hoja (D, E), interior (J, L), cuerpo (K, M),
  //         rebaje (B, A) y paso (C, D) de la tabla de corte, peso en kg
  'DE-10': [[1822, 669], [1735, 582], [1695, 542], [1757, 604], [1771, 618], [1711, 558], 20.1],
  'DE-15': [[1822, 742], [1735, 655], [1695, 615], [1757, 677], [1771, 691], [1711, 631], 22.1],
  'DE-20': [[1988, 742], [1901, 655], [1861, 615], [1923, 677], [1937, 691], [1877, 631], 23.3],
};
export const PUERTA_DE_COMUN = { brida: 4.0, fondo_cuerpo: 42.0, fondo_rebaje: 42.0,
  pared: 4.0 };
export const PUERTA_OUTBOUND = 'DE-20';

// Las cotas de una puerta de Outbound, con nombre, como [alto, ancho].
export function puertaDe(modelo) {
  const [marco, hoja, interior, cuerpo, rebaje, paso, peso] = PUERTA_DE[modelo];
  const pared = PUERTA_DE_COMUN.pared;
  return { ...PUERTA_DE_COMUN, modelo, marco, hoja, interior, cuerpo, rebaje, paso,
    libre: [interior[0] - 2 * pared, interior[1] - 2 * pared], peso };
}

// el paso del muro, de lo que la puerta pide, centrado entre los altos
const PASO_PUERTA = puertaDe(PUERTA_OUTBOUND).paso[1];
const CENTRO_PUERTA = (FIN_COMEDOR + CAMA_PIES) / 2.0;
export const PUERTA_CAJA_X = [CENTRO_PUERTA - PASO_PUERTA / 2.0,
  CENTRO_PUERTA + PASO_PUERTA / 2.0];

// --- baño ----------------------------------------------------------------
// R32 Compacto macizo blanco mate a dos caras. Contorno exterior fijo.
// R70 Esquinas rectas con cantonera enrasada y cama elástica.
// R132 Frente continuo, incluida la zona del WC.
// R141 Dos pieles independientes en cocina con cámara técnica de 30.
export const HPL = { material: 'HPL fenólico blanco mate', fijo: 12, cara: 6, kg_m3: 1350 };
export const TABIQUE_PASILLO = { exterior: 418, tablero: HPL.fijo };
export const DOBLE_TABIQUE_BANO = { perfil: 30, tablero: HPL.fijo };
export const BANO = {
  x: [-600, CAMA_PIES], y_fondo: COSTADO_COCINA, espesor: HPL.fijo,
  esquina: { ala: 25, chapa: 2, elastico: 2 },
};
// R10 Hueco CNC en el pasillo. El retorno de agua de la canaleta está por resolver.
// R133 Hoja del recorte, giro exterior hacia la cama. Herrajes de estudio.
// El solape se mide sobre la hoja. La junta de 4 trabaja a 3 en el cierre.
export const ACCESO = {
  hueco: 540, desde_cama: 104, dintel: 80, luz: 3, radio: 30, giro: 91,
  bisagra: { vuelo: 10, radio: 7, bulon: 8, ala: 36, placa: 3, alto: 80, alturas: [150, 650, 1150, 1650] },
  galce: { solape: 12, ala: 15, chapa: 2, junta: 4, compresion: 1 },
  sobre_plato: 20, tirador: { margen: 70, margen_interior: 170, z: 1100, vuelo: 42, alto: 160, radio: 8 },
  canal: { margen: 30, fondo: 10, vuelo_faldon: 1, alto: 18, chapa: 2, subida: 6, sobre_hueco: 34,
    salida: 6 },
};
// R142 Una planta de hojas verticales en maceta gris sobre el armario del WC,
//      junto al tabique de la cocina, a igual distancia de los tres bordes
//      mas cercanos del techo del armario.
export const PLANTA_BANO = { diametro: 90.0, maceta_alto: 100.0, hojas_alto: 260.0, margen: 5.0 };
// R143 Soporte vertical de madera para el rollo de papel sobre el armario:
//      diametro 20 y altura 150, con espacio de 110 al cierre de la ducha.
//      El rollo mide 110 de diametro y 100 de alto, con un hueco de 22.
export const PORTARROLLO_WC = { diametro: 20.0, alto: 150.0, espacio: 110.0,
  rollo_diametro: 110.0, rollo_alto: 100.0, rollo_hueco: 22.0 };
// R144 Cuadro abstracto vertical de 300 x 400 con marco negro, centrado sobre el inodoro
//      en el tabique de la cocina, con el borde inferior a 1100 del suelo.
export const CUADRO_BANO = { ancho: 300.0, alto: 400.0, base: 1100.0, marco: 15.0, fondo: 12.0 };
// R102 La ventilacion del baño sigue saliendo por su ventana, que abre; la luz
//      de arriba llega por la claraboya del techo (R110).

// R103 Plato rectangular sin reborde en el barrido. Dos caras desmontables
// sobre 4040. El lavabo gira al WC y la alcachofa queda sobre el plato.
// R103b Marco fijo de aluminio y tres articulaciones 40x40 para una hoja de hasta 40 kg.
// R103c Tiny de espaldas a cocina, desplazado hacia la ventana. Armario
// de 15 con el cierre fijo de la ducha como costado.
export const ARMARIO_WC = { tablero: 15 };
export const DUCHA_GIRATORIA = {
  grueso: BASTIDOR.perfil + 2 * HPL.cara,
  holgura: 5, ancho: 700, fondo: 750, plato: 40, plato_base: 110,
  marco: { perfil: 40, montante: 120, cierre: 80, holgura_vertical: 5 },
  pivote: { inicio: 30, alturas: [400, 1150, 1900] },
  refuerzos: { lavabo: 858, grifo: 1010, espejo_inferior: 1290, espejo_superior: 1830, ducha: 2010 },
  servicio: { tubo: 26, agua: 14, separacion: 18, z: [780, 835] },
  // R103: 100 por encima de la cara del plato
  plataforma_sobre_plato: 100.0, holgura_plataforma: 5,
  // en la puerta, contado desde el eje de la bisagra
  lavabo: { centro: 320.0, ancho: 400.0, vuelo: 150.0, alto: 100.0, borde: 970.0 },  // 762 sobre el plato
  espejo: { ancho: 400.0, z: [1260.0, 1860.0], grueso: 5.0 },
  mezclador: { diametro: 60, mando: 38, base: 8, vuelo: 40 },
  // La alcachofa queda a 6 del costado y el brazo pasa a 5 bajo el perfil de techo.
  alcachofa: { centro: 340.0, vuelo: 75.0, diametro: 90.0, z: 2015.0 },
};

// R88 El inodoro es un Separett Tiny 1270-03, separador de orina con bidon y
//     tapa de intimidad: polipropileno blanco, 8,5 kg, aguanta 150 kg. Bidon de
//     orina de 7,5 l y cubo de solidos de 14,5 l. Ventilador de 12 V y 1,6 W,
//     con tubo de 50 que hay que sacar afuera.
// R104 Se dibuja con su forma, con las cotas del catalogo: 398 de ancho y 497
//      de fondo, de la pared al frente, con 470 de alto con la tapa cerrada y
//      el asiento a 443. En planta es una D: la espalda recta contra la pared,
//      con las esquinas redondeadas, y el frente en semicirculo del ancho
//      entero. De abajo arriba, como en las fotos del manual de instalacion:
//        - un zocalo de 40, metido 20, que por detras deja un hueco de 100 para
//          la salida del ventilador
//        - el cuerpo, hasta el aro del asiento
//        - el aro, de 23, que vuela 4
//        - la tapa, de 27, con la bisagra en una regleta de 30 a lo ancho de la
//          espalda
//        - el tubo de ventilacion, de 50, que sale por debajo de la espalda y
//          baja por la plataforma hasta el suelo de la casa
export const INODORO = { modelo: 'Separett Tiny 1270-03',
  ancho: 398.0, fondo: 497.0, alto: 470.0,
  asiento_alto: 443.0, tapa: 27.0, ventilacion: 50.0,
  radio_espalda: 40.0, zocalo: 40.0, zocalo_dentro: 20.0,
  hueco_ventilador: 100.0, aro: 23.0, aro_vuelo: 4.0,
  regleta: 30.0, salida_ventilacion: 50.0,
  orina_litros: 7.5, solidos_litros: 14.5, hacia_ventana: 50.0 };

// R106 Toallero electrico blanco en el tabique del pasillo, por dentro.
//      Su borde inferior queda a 1000 sobre el suelo.
export const TOALLERO = { alto: 800.0, ancho: 500.0, grueso: 30.0, separacion: 50.0,
  base: 1000.0, montante: 40.0, barras: 6 };

// --- ventanas ------------------------------------------------------------
// R90 Las ventanas son de Outbound, serie RA: abatibles, con el marco pintado
//     (R114) y doble acristalamiento de acrilico. Las cotas son las de su hoja de
//     medidas (outbound.eu, "Window dimensions and weights"), en mm y con la
//     letra que usa el fabricante. A es el alto y B el ancho.
//       marco      A x B    la brida de fuera, de 4 (G), que monta sobre el panel
//       hoja       D x E    la hoja abatible, con 20 de canto (F) alrededor del
//                           cristal
//       cuerpo     K x M    el escalon de fuera del cuerpo, 40 de fondo (H), que
//                           entra en el rebaje del hueco
//       interior   J x L    el escalon de dentro, el que se ve desde la casa
//     El hueco en la pared es escalonado: un rebaje de A x B y 42 de fondo desde
//     fuera, y de ahi a dentro un paso de 30 menos por lado. Estan en la tabla
//     de corte del fabricante como 'rebaje' y 'paso'.
export const OUTBOUND = {
  // modelo: (marco A, B), (hoja D, E), (interior J, L), (cuerpo K, M),
  //         (rebaje A, B), (paso D, C), peso en kg
  'RA-03': [[453, 583], [368, 498], [325, 455], [385, 515], [395, 525], [335, 465], 6.1],
  'RA-03V': [[583, 453], [498, 368], [455, 325], [515, 385], [525, 395], [465, 335], 6.1],
  'RA-05': [[375, 780], [287, 697], [256, 659], [316, 719], [326, 729], [266, 669], 6.8],
  'RA-05V': [[780, 375], [697, 287], [659, 256], [719, 316], [729, 326], [669, 266], 6.8],
  'RA-10': [[452, 780], [367, 697], [336, 659], [396, 719], [406, 729], [346, 669], 7.9],
  'RA-20': [[525, 771], [437, 687], [400, 649], [460, 709], [470, 719], [410, 659], 9.0],
  'RA-30': [[622, 722], [537, 637], [500, 603], [560, 663], [570, 673], [510, 613], 9.7],
  'RA-35': [[525, 1113], [437, 1027], [395, 985], [455, 1045], [465, 1055], [405, 995], 12.8],
  'RA-40': [[722, 1113], [637, 1027], [600, 993], [660, 1053], [670, 1063], [610, 1003], 17.5],
  'RA-42': [[620, 1310], [533, 1227], [495, 1185], [555, 1245], [565, 1255], [505, 1195], 17.7],
  'RA-50': [[671, 1825], [587, 1737], [551, 1705], [611, 1765], [621, 1775], [561, 1715], 26.9],
};
export const OUTBOUND_COMUN = { brida: 4.0, canto_hoja: 20.0, fondo_cuerpo: 40.0,
  fondo_rebaje: 42.0 };

// Las cotas de un modelo de Outbound, con nombre, como [alto, ancho].
export function ventanaRa(modelo) {
  const [marco, hoja, interior, cuerpo, rebaje, paso, peso] = OUTBOUND[modelo];
  return { ...OUTBOUND_COMUN, modelo, marco, hoja, interior, cuerpo, rebaje, paso, peso };
}

// R96 Todas las ventanas llevan persiana de Outbound, serie CH. Es combinada:
//     oscurecedor que baja de arriba y mosquitera que sube de abajo, cada uno
//     en su cajon. Va por dentro, atornillada al paramento y centrada sobre el
//     escalon de dentro de la ventana, y cada RA lleva la CH de su numero. Las
//     cotas son las de su hoja de medidas (outbound.eu, "Roller blind
//     dimensions and weights"), en mm y con la letra del fabricante:
//       A x B   alto y ancho de fuera
//       C       fondo, lo que vuela desde el paramento
//       D       alto del cajon de arriba. El de abajo se toma igual, como sale
//               en el dibujo
//       E       ancho de las guias de los lados
//     El manual pide un muro de 55 a 70 con persiana, y el nuestro es de 65.
//     Sobre el hueco de paso la persiana sobra 73.5 por arriba y por abajo en
//     la RA-42 y la RA-35, y 76.5 en la RA-03.
export const PERSIANA_CH = {
  // modelo: alto A, ancho B, peso en kg
  'CH-03': [488, 509, 3.2], 'CH-05': [408, 711, 3.4],
  'CH-10': [488, 707, 3.5], 'CH-20': [552, 697, 3.6],
  'CH-30': [652, 651, 3.4], 'CH-35': [552, 1041, 4.8],
  'CH-40': [752, 1041, 5.2], 'CH-42': [652, 1238, 5.7],
  'CH-48': [1120, 1220, 6.0], 'CH-50': [703, 1753, 7.8],
};
export const PERSIANA_COMUN = { fondo: 48.0, cajon: 95.0, guia: 47.0 };
export const HOLGURA_PERSIANA = 5.0;

// La persiana CH que va con una ventana RA, con nombre (R96).
export function persianaCh(modeloVentana) {
  const modelo = modeloVentana.replace('RA-', 'CH-');
  const [alto, ancho, peso] = PERSIANA_CH[modelo];
  return { ...PERSIANA_COMUN, modelo, fuera: [alto, ancho], peso };
}

// Lo que la persiana sobresale por encima y por debajo del paso (R96).
export function sobraPersiana(modeloVentana) {
  return (persianaCh(modeloVentana).fuera[0] - ventanaRa(modeloVentana).paso[0]) / 2.0;
}

// R93 Cada ventana coge el modelo que le va por tamaño y por sitio, y todas
//     las de un costado rematan a la misma cota: la persiana de las grandes
//     queda 4.5 por debajo de donde arrancan los altos del comedor y 16.5
//     por debajo de los de la cocina, que arrancan 12 mas arriba que sus
//     ventanas para darles margen (R86). Asi el paso acaba en 1600 en
//     el de la cocina y en 1672 en el de la puerta. Lo que manda es el hueco
//     de paso, y a lo ancho cada ventana va situada así:
//       cocina      RA-35, con el borde de su persiana a 50 del borde de la
//                   vitro en sentido longitudinal y 127.5 sobre ella (R96b)
//       baño        RA-03, centrada entre el tabique interior de cocina y
//                   el cierre de la columna de la ducha. Remata con las de
//                   su pared (R98)
//       perros      RA-35, en el largo de la cama, sobre la colchoneta
//       comedor     RA-42, en el largo del sofa (R60)
//       almohadas   RA-35, centrada en x 1546.1, con el alfeizar 210 sobre el
//                   colchon y la persiana por encima de las almohadas
//     La rampa no lleva ventana (R54).
export const HOLGURA_PERSIANA_ALTO = 4.5;
export const SEPARACION_PERSIANA_VITRO = 50;
export const VENTANAS = [
  // nombre, componente, pared, modelo
  ['ventana de la cocina', 'ventana_cocina', 'ancho+', 'RA-35'],
  ['ventana del baño', 'ventana_bano', 'ancho+', 'RA-03'],
  ['ventana de los perros', 'ventana_perros', 'ancho+', 'RA-35'],
  ['ventana del comedor', 'ventana_comedor', 'ancho-', 'RA-42'],
  ['ventana de las almohadas', 'ventana_almohadas', 'ancho-', 'RA-35'],
];
export const VENTANA_ALMOHADAS_X = 1546.1;

// El dintel de las ventanas de un costado, desde el arranque de referencia
// de sus altos (en la cocina, el de las ventanas: ARRANQUE_VENTANAS_COCINA).
export function dintelVentanas(arranqueAltos) {
  return arranqueAltos - HOLGURA_PERSIANA_ALTO - sobraPersiana('RA-35');
}

// --- techo ---------------------------------------------------------------
// R22 Cuatro placas solares LONGi Hi-MO X10 LR7-54HVH-490M de 490 W, de
//     1800 x 1134 x 30 mm, monofaciales, montadas en horizontal sobre el
//     techo, dos delante y dos detras, con el lado largo en el sentido de la
//     marcha: 1960 Wp en dos strings de dos placas en serie. Van a 75 de los
//     testeros y con 30 entre las dos placas de cada pareja.
//     Las placas apoyan en seis travesaños de aluminio Sunfer G1 de 2350, tres
//     por pareja y comunes a las dos placas de la pareja, centrados en el
//     ancho de la caja y a 300, 900 y 1500 de un extremo de la placa. La
//     seccion de 40 x 40 es provisional, sin ficha del G1: con ella el montaje
//     queda a 70 del techo. Falta validar con LONGi las tres lineas de grapas y
//     dimensionar perfiles y anclajes.
export const PLACA = { modelo: 'LONGi Hi-MO X10 LR7-54HVH-490M', largo: 1800.0, ancho: 1134.0,
  grueso: 30.0, potencia_w: 490.0, unidades: 4, borde: 75.0 };
export const TRAVESANO_SOLAR = { modelo: 'Sunfer G1 2350', largo: 2350.0, ancho: 40.0, alto: 40.0,
  desde_extremo_placa: [300.0, 900.0, 1500.0] };
// R23 Sin aire en el techo. La
//     banda central entre las placas queda libre, salvo la claraboya (R110).

// R110 Sobre el baño, centrada en el largo de la caja, una claraboya Carbest Panorama 70x50:
//      doble cristal de seguridad tintado, con oscurecedor y mosquitera, LED y
//      apertura a 60 grados con muelles de gas. El corte en el techo es de
//      700 x 500 y la unidad, casi todo ella vidrio, mide 702 x 502 de fuera
//      con 98 de altura. Centro transversal fijo, independiente del baño.
export const CLARABOYA = { modelo: 'Carbest Panorama 70x50', corte: [700.0, 500.0],
  fuera: [702.0, 502.0], alto: 98.0, x_centro: 0.0,
  y_centro: 743.0 };

// --- fuera del proyecto --------------------------------------------------
// R21 Descartados, o para mas adelante.
export const FUERA = {
  aire_de_techo: 'descartado',
  escalon_cama: 'quitado por ahora',
  trampilla_elevadora: 'descartada',
  escalera_puerta_lateral: 'descartada',
  toldo_lateral: 'descartado',
  cofre_de_gas: 'descartado',
  ducha_exterior: 'descartada',
  escalera_al_techo: 'descartada',
  boca_de_agua: 'descartada',
  toma_220: 'descartada',
  portezuela_de_servicio: 'descartada',
  baca: 'descartada',
  remates: 'descartados',
  pared_trasera: 'sin pared: el plano lo cubren la rampa y su tapa ciega',
  climatizador: 'descartado',
  ventilador_de_techo: 'descartado',
  deposito_de_agua_limpia: 'descartado en los bajos (R127)',
  deposito_de_aguas_grises: 'descartado',
  cupula_de_satelite: 'descartada',
  antena: 'descartada',
  focos_de_baca: 'descartados',
  escalerilla_de_arena: 'descartada',
  luces_de_gabarito: 'descartadas',
  asidero_de_la_puerta: 'descartado',
};

// R139 Montantes de 30 x 30 bajo los perfiles de los pies y los travesaños, alineados con las uniones
//      de los muebles y el extremo del armario de ropa.
export function montantesCamaY() {
  const cara = TABIQUE_PASILLO.exterior;
  const fin = cara - BAJO_CAMA.separacion_bano;
  return [COSTADO_PUERTA + ESPESOR + BAJO_CAMA.zapatero, fin - BAJO_CAMA.armarios, fin];
}

// R140 Tres cestas de ducha de acero inoxidable, con fondo drenante y frente
//      de rejilla de 120 mm para retener los envases durante la marcha.
export const CESTAS_DUCHA = { alturas: [800, 1150, 1500], pared: 120, varilla: 4, paso: 25, margen: 5 };
