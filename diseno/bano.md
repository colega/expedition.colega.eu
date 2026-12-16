# Construcción del baño

Todas las cotas son de proyecto, en mm. X crece hacia la cabina, Y hacia
la cocina y Z desde el suelo de la caja. El piso habitable queda en Z 50.

## Decisiones de diseño

- R32, R70, R132 y R141. Contorno exterior 1485 × 790, dos esquinas
  rectas. HPL compacto macizo blanco mate a dos caras de 12, también en
  ambas pieles de cocina, con cámara libre de 30. Interior de X −546 a 873
  y de Y 407 a 1185, **1419 × 778** entre paramentos. Armario de 15 y
  plataforma de 18. El eje de la ventana del WC queda en X −192,5 (R93).
- R103 y R103c. Plato rectangular **700 × 750** de canto plano, sin
  reborde en el recorrido, X 173 a 873 e Y 435 a 1185. Base 110 y plato
  40, cara en Z 200 y plataforma en Z 300. Los 28 restantes de fondo
  alojan el umbral. Hay un alojamiento Ø130 en la base bajo el sumidero
  Ø90. Comprobar el sifón, la pendiente de evacuación y la forma de los
  bordes del plato comercial antes de comprarlo.
- R10 y R133. Puerta exteriormente enrasada. Hueco CNC **640 × 1800 R33**
  entre Z 220 y 2020, hoja del recorte **634 × 1794 R30**. Luz nominal
  3. Con 12 de solape sobre la hoja quedan **610 × 1770** entre galces
  rectos, con esquinas R18. El borde efectivo inferior del galce queda
  35 sobre el plato, aunque la cresta del umbral está a 20. Con la puerta
  abierta el asa interior proyecta el paso a unos **569** a su altura
  si se prolonga la línea de la jamba opuesta por el pasillo.
- R103 y R103b. Mampara de **52 = 6 + 40 + 6**. Las caras se pueden
  ocultar por separado en `ducha_revestimientos`. Los soportes del lavabo
  se atornillan al travesaño a Z 858 mediante casquillos pasantes. Los
  travesaños de grifo, espejo y ducha se centran en 1010, 1290, 1830 y
  2010. El borde del lavabo queda a 770 sobre el plato. El giro de 90°
  orienta el lavabo hacia el WC. La piel comienza a 45 del plato y se
  detiene a 5 del canto de la plataforma. Este canto queda 11 hacia el WC
  desde el lado del plato para dejar paso a la hoja.

## Despiece y masa en seco

Contar una sola posición de cada hoja. Rectángulos de partida antes de
mecanizar, incluido el rebaje de las cantoneras.

| Pieza | Cantidad | Ancho × alto × espesor |
|---|---:|---:|
| Frente al pasillo | 1 | 1461 × 2050 × 12 |
| Cama y piel exterior de cocina | 2 | 786 × 2050 × 12 |
| Piel interior de cocina | 1 | 778 × 2050 × 12 |
| Cierre sobre armario | 1 | 176 × 1330 × 12 |
| Acceso, aprovechando el frente | 1 | 634 × 1794 × 12 |
| Caras de mampara | 2 | 565 × 1810 × 6 |

Aluxprofile 4040 en la mampara, representado por la envolvente del perfil
como en R124. Dos montantes de **1810**, dos travesaños de extremo y
cinco interiores de **485**. Total 7,015 m, **9,79 kg** a 1,395 kg/m.
No usar la densidad del aluminio macizo con esas envolventes.

Con los litros netos de `referencia.jsonl` y 1,35 kg/L, los cuatro
tabiques principales pesan **107,1 kg** y el cierre de HPL sobre el armario **3,7 kg**.
El HPL del acceso pesa **18,4 kg**. Estimar **20 kg** con piezas móviles
de inox, canaleta y goma. Las dos caras de la mampara pesan **16,6 kg**,
**26,4 kg** con bastidor. Presupuestar hasta **40 kg** equipada contando unos
0,7 de soportes, 3 de espejo de vidrio, 4 de lavabo ligero y 3 de
grifería, fijaciones y flexibles. Son estimaciones sin agua. Faltan los
pesos comerciales, el marco fijo, el umbral y los anclajes a la célula.

## Herrajes provisionales y circulación

Cantoneras L de aluminio blanco de 25 × 25 × 2 sobre 2 de elastómero.
Prever un punto fijo por panel, taladros oblongos en las demás fijaciones
y juntas elásticas en techo y suelo. Definir juego, casquillos y apriete
según dilatación del HPL, vibración y torsión de la caja. Confirmar formato
de plancha y fresa que permita recuperar la hoja con 3 de luz.

- Eje exterior en X 831, Y 385. Cuatro bisagras inox con alas de 36 × 40
  y bulón Ø8. Limitar a **91°** con tope integrado por seleccionar. A unos
  94° el asa exterior alcanza el plano del colchón en X 903. Se prefiere
  el lado cama porque deja la hoja junto a los armarios. Hay que cerrarla
  para abrirlos. Con bisagras en la otra jamba, X 191, la hoja a 90°
  quedaría atravesada en el itinerario de la entrada al comedor. La entrada
  exterior abre fuera de esta zona. Se comprueba su geometría de catálogo
  en posición cerrada. Validar el cruce de personas y la evacuación.
- Leva positiva contra cerradero para la marcha, mariposa de privacidad
  y desbloqueo por moneda. Retractar la leva antes de girar. Definir el
  mecanismo interno, contraplacas pasantes y retención en apertura.
- Marco fijo en `ducha_marco`: perfiles ranurados de 40 × 40, uno
  de pared a tabique en el techo y otro sobre el plato. Un tercer perfil
  de 40 × 40 une el del techo con la cabeza de la columna junto a la cama.
  El brazo de la alcachofa pasa 5 por debajo del perfil durante el giro. Montante de
  40 × 120 contra la pared exterior, con 120 en el sentido de apertura.
  El travesaño inferior llega al costado del armario del WC. El perfil de
  40 × 80 junto a la cama prolonga el plano del bastidor recogido, con 5
  de holgura entre los cantos.
- Tres [articulaciones Aluxprofile de 40 × 40](https://www.aluxprofile.es/articulacion-giratoria-40/a3751?m=4365)
  a Z 400, 1150 y 1900, con eje común en X 193, Y 1035. La separación
  en posición desplegada es 60 entre montante y hoja, con 5 hasta el
  borde del plato: 750 - 120 - 60 - 5 = 565. El modelo usa envolventes
  simplificadas. Confirmar con el fabricante la carga admisible y
  dimensionar los anclajes a la célula y el bloqueo para la marcha.
  La carga del marco debe llegar a la estructura sin cargar el plato.
- Registro entre Z 780 y 835. Pasamuros Ø28 para desagüe flexible Ø26
  y dos Ø16 para agua Ø14. Curvas locales concéntricas de radio 55, 64
  y 73. Previsión de subidas por los travesaños y acceso bajo lavabo.
  El cálculo cubre el codo móvil hasta el registro. Quedan por trazar la
  reserva de longitud, las conexiones finales, la pendiente del desagüe,
  el mecanismo mezclador y la separación respecto al rollo. Ensayar
  radios reales, fatiga, sifonado y accesibilidad con los tres tubos.

## Agua y comprobaciones

Galce de aluminio blanco y EPDM reemplazable de 4 comprimido a 3 en el
modelo cerrado. Umbral con caída de 4 hacia el plato y faldón interior.
Canaleta en U desmontable de 580 × 20 × 18 con pared de 2, testeros,
subida de 6 hacia el tirador y salida Ø8 por el fondo junto a las bisagras.
Volumen interior geométrico de unos 147 ml hasta el borde, menor en uso
por pendiente, orificio e inclinación. Prever clips y labio contra la
hoja que se puedan soltar para limpiar. [Referencia de montaje de
Coastal](https://www.coastalshowerdoors.com/wp-content/uploads/2018/07/Gridscape-1-Swing-Door.pdf).

La salida pasa de (793, 417) a (800, 346) en planta. A 91° descarga
49 por fuera del frente. El receptor de 43 × 105 sobresale 65 hacia
el pasillo y devuelve al plato con 7 de caída. La proyección de la boca
completa conserva al menos 3,3 respecto a las paredes interiores del
receptor a nivel. Redondear y proteger el saliente antes de fabricar.
Ensayar con agua, puerta en movimiento y vehículo inclinado. Revisar
escorrentía sobre el galce al cruzarlo, retorno, salpicaduras, rebose,
goteo por capilaridad y presión uniforme en todo el perímetro. Comprobar
también el paso de agua junto al pivote y bajo la mampara hacia el WC.

`npm run construir` cruza sólidos de las cuatro combinaciones extremas.
`npm run prueba` recorre ambas hojas cada 0,5° (33 123 combinaciones)
con cajas orientadas de los sólidos y la descarga cada 0,1°. Son mínimos
muestreados, conservadores para piezas redondas. El barrido del acceso trata el hueco redondeado y los asientos del eje
por separado. El de la mampara incluye el marco fijo. El
radio exterior del canto da 2,62 de reserva en la jamba. Los apoyos,
topes y juntas tienen contacto intencionado.

| Par comprobado | Separación en mm |
|---|---:|
| Mampara y mariposa de privacidad a 90° | 7 |
| Mampara y canaleta | 13 |
| Mampara y umbral | 25 |
| Mampara y plataforma | 5 |
| Mampara y conjunto fijo del marco | 22,43 |
| Acceso y muebles cerrados | 29,9 |
| Acceso y puerta de la célula | 932,7 |

Verificar las tolerancias con los herrajes reales y una maqueta a escala
natural antes del mecanizado. La ausencia de choques no certifica el
cierre hidráulico ni la resistencia estructural.
