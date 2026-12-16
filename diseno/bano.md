# Construcción del baño

Todas las cotas son de proyecto, en mm. X crece hacia la cabina, Y hacia
la cocina y Z desde el suelo de la caja. El piso habitable queda en Z 50.

## Decisiones de diseño

- R32, R70, R132 y R141. Contorno exterior 1485 × 767, dos esquinas
  rectas. HPL compacto macizo blanco mate a dos caras de 12, también en
  ambas pieles de cocina, con cámara libre de 30. Interior de X −546 a 873
  y de Y 430 a 1185, **1419 × 755** entre paramentos. Armario de 15 y
  plataforma de 18. El eje de la ventana del WC queda en X −189,5 (R93).
- R103 y R103c. Plato rectangular **700 × 750** de canto plano, sin
  reborde en el recorrido, X 173 a 873 e Y 430 a 1185. Base 110 y plato
  40, cara en Z 200 y plataforma en Z 300. El canto del plato queda a 5 del tabique del pasillo. Hay un alojamiento Ø130 en la base bajo el sumidero
  Ø90. Comprobar el sifón, la pendiente de evacuación y la forma de los
  bordes del plato comercial antes de comprarlo.
- R10 y R133. Puerta exteriormente enrasada. Hueco CNC **540 × 1800 R33**
  entre Z 220 y 2020, hoja del recorte **534 × 1794 R30**. Luz nominal
  3. Con 12 de solape sobre la hoja quedan **510 × 1770** entre galces
  rectos, con esquinas R18. El borde efectivo inferior del galce queda
  35 sobre el plato. Con la puerta
  abierta el asa interior proyecta el paso a unos **470** a su altura
  si se prolonga la línea de la jamba opuesta por el pasillo.
- R103 y R103b. Mampara de **52 = 6 + 40 + 6**. Las caras se pueden
  ocultar por separado en `ducha_revestimientos`. Los soportes del lavabo
  se atornillan al travesaño a Z 858 mediante casquillos pasantes. Los
  travesaños de grifo, espejo y ducha se centran en 1010, 1290, 1830 y
  2010. El mezclador de ducha va en la cara de la alcachofa, centrado
  bajo ella en el travesaño de Z 1010. Se representa con un mando compacto
  de 40 de vuelo, pendiente de elegir modelo comercial. El borde del lavabo
  queda a 770 sobre el plato. El giro de 90°
  orienta el lavabo hacia el WC. La piel comienza a 45 del plato y se
  detiene a 5 del canto de la plataforma. Este canto queda 11 hacia el WC
  desde el lado del plato para dejar paso a la hoja.

## Despiece y masa en seco

Contar una sola posición de cada hoja. Rectángulos de partida antes de
mecanizar, incluido el rebaje de las cantoneras.

| Pieza | Cantidad | Ancho × alto × espesor |
|---|---:|---:|
| Frente al pasillo | 1 | 1461 × 2050 × 12 |
| Cama y piel exterior de cocina | 2 | 763 × 2050 × 12 |
| Piel interior de cocina | 1 | 755 × 2050 × 12 |
| Cierre de ducha y costado del armario | 1 | 176 × 2050 × 6 |
| Caras anchas de la columna junto a la cama | 2 | 80 × 1860 × 6 |
| Cara ancha del montante hacia la ducha | 1 | 120 × 1820 × 6 |
| Laterales del perfil de techo sobre la columna | 2 | 660 × 40 × 6 |
| Laterales largos del perfil de techo transversal | 2 | 579 × 40 × 6 |
| Lateral corto del perfil de techo transversal | 1 | 124 × 40 × 6 |
| Acceso, aprovechando el frente | 1 | 534 × 1794 × 12 |
| Caras de mampara | 2 | 565 × 1810 × 6 |

Aluxprofile 4040 en la mampara, representado por la envolvente del perfil
como en R124. Dos montantes de **1810**, dos travesaños de extremo y
cinco interiores de **485**. Total 7,015 m, **9,79 kg** a 1,395 kg/m.
No usar la densidad del aluminio macizo con esas envolventes.

Con los litros netos de `referencia.jsonl` y 1,35 kg/L, los cuatro
tabiques principales pesan **110,0 kg** y el cierre de HPL que hace de costado del armario **2,9 kg**.
El HPL del acceso pesa **15,5 kg**. Estimar **17 kg** con piezas móviles
de inox, canaleta y goma. Las dos caras de la mampara pesan **16,6 kg**,
**26,4 kg** con bastidor. Presupuestar hasta **40 kg** equipada contando unos
0,7 de soportes, 3 de espejo de vidrio, 4 de lavabo ligero y 3 de
grifería, fijaciones y flexibles. Son estimaciones sin agua. Faltan los
pesos comerciales, el marco fijo y los anclajes a la célula.

## Herrajes provisionales y circulación

Cantoneras L de aluminio blanco de 25 × 25 × 2 sobre 2 de elastómero.
Prever un punto fijo por panel, taladros oblongos en las demás fijaciones
y juntas elásticas en techo y suelo. Definir juego, casquillos y apriete
según dilatación del HPL, vibración y torsión de la caja. Confirmar formato
de plancha y fresa que permita recuperar la hoja con 3 de luz.

- Eje exterior en X 781, Y 408. Cuatro bisagras inox con alas de 36 × 40
  y bulón Ø8. Limitar a **91°** con tope integrado por seleccionar.
  Las bisagras quedan del lado de la cama. La entrada exterior abre fuera
  de esta zona. Se comprueba su geometría de catálogo
  en posición cerrada. Validar el cruce de personas y la evacuación.
- Leva positiva contra cerradero encastrado en el galce de 2 mm,
  mariposa de privacidad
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
- El perfil vertical de 40 × 5 bajo el travesaño del techo apoya la junta
  junto al tabique del pasillo. Quedan 5 hasta la hoja desplegada.
- Tres [articulaciones Aluxprofile de 40 × 40](https://www.aluxprofile.es/articulacion-giratoria-40/a3751?m=4365)
  a Z 400, 1150 y 1900, con eje común en X 193, Y 1035. La separación
  en posición desplegada es 60 entre montante y hoja, con 5 hasta el
  borde del plato: 750 - 120 - 60 - 5 = 565. El modelo usa envolventes
  simplificadas. Confirmar con el fabricante la carga admisible y
  dimensionar los anclajes a la célula y el bloqueo para la marcha.
  La carga del marco debe llegar a la estructura sin cargar el plato.
- La hoja conserva los pasamuros Ø28 para desagüe flexible Ø26 y dos
  Ø16 para agua Ø14. Queda por definir el recorrido hasta las conexiones
  fijas, la reserva de longitud y la pendiente del desagüe.

## Agua y comprobaciones

Galce de aluminio blanco y EPDM reemplazable de 4 comprimido a 3 en el
modelo cerrado. Canaleta en U desmontable de 480 × 10 × 18 con pared de
2, faldón con 1 de vuelo adicional, subida de 6 hacia el tirador y salida
Ø6 por el fondo junto a las bisagras. Prever clips y labio contra la hoja
que se puedan soltar para limpiar. [Referencia de montaje de
Coastal](https://www.coastalshowerdoors.com/wp-content/uploads/2018/07/Gridscape-1-Swing-Door.pdf).

El receptor de 49 × 82, abierto hacia el plato, recoge la descarga y
la devuelve al plato con 7 de caída. La proyección de la boca conserva al
menos 5,3 respecto a las paredes interiores del receptor a nivel. Redondear y proteger el saliente antes de fabricar.
Ensayar con agua, puerta en movimiento y vehículo inclinado. Revisar
escorrentía sobre el galce al cruzarlo, retorno, salpicaduras, rebose,
goteo por capilaridad y presión uniforme en todo el perímetro. Comprobar
también el paso de agua junto al pivote y bajo la mampara hacia el WC.

`npm run construir` cruza sólidos de las cuatro combinaciones extremas.
`npm run prueba` recorre la mampara cada 0,5° con la puerta de acceso
completamente abierta. Con la mampara recogida o desplegada, recorre la
puerta de acceso cada 0,5°. El barrido usa cajas orientadas de los sólidos
y comprueba la descarga cada 0,1°. El canto de la puerta deja 2,55 de
reserva en la jamba. La mampara pasa a 5,27 mm del galce durante el
muestreo. Los apoyos, topes y juntas tienen contacto intencionado.

Verificar las tolerancias con los herrajes reales y una maqueta a escala
natural antes del mecanizado. La ausencia de choques no certifica el
cierre hidráulico ni la resistencia estructural.
