# Camión de expedición sobre Mercedes Atego

Diseño de la caja habitable de un camión de expedición. El modelo **se
construye ejecutando código**, no dibujando a mano: las cotas viven en el
`diseno/reglas.js`, los sólidos los hace OpenCascade a través de
[replicad](https://replicad.xyz) y se miran en un visor propio hecho con
three.js.

El proyecto se lleva enteramente en castellano, código y comentarios incluidos.

## Cómo se trabaja

Hace falta Node (probado con la 24). Una vez por máquina:

```bash
npm install
```

Uso diario:

```bash
npm run dev          # el visor, en http://localhost:5173
npm run construir    # construye en Node, escribe el despiece y comprueba
npm run visor        # deja el visor en dist/, como página estática
npm run prueba       # las pruebas del visor y del paquete de mallas
npm run captura -- '/visor/?solo=Caja/Interior/Garaje/estructura_cama' # captura con Chrome headless
```

`dist/` se sirve tal cual desde cualquier servidor de ficheros.

Cada push a `main` lo publica en GitHub Pages
(`.github/workflows/pages.yml`). Antes pasa las pruebas y construye el modelo
con `--estricto`: si algo queda fuera de sitio, si el informe da algún aviso o
si la geometría no coincide con `diseno/referencia.jsonl`, no publica nada.
Tampoco publica si el `ventanas.json` que escribe la construcción no coincide
con el que hay en git.

Con `npm run dev`, el visor construye el modelo él mismo, en un hilo aparte,
con el mismo código que `npm run construir`: lo que se ve es lo que se
comprueba. Tarda unos cinco segundos, más OpenCascade, que pesa 23 MB (7 MB
comprimido). Al guardar un cambio en `modelo/` o en `diseno/` la página se
recarga sola y el camión se vuelve a levantar.

La página publicada no construye nada: CI deja las mallas hechas en
`dist/modelo-<hash>.malla`, de 1,2 MB (`construir.js --mallas dist`,
`modelo/mallas.js`), y el visor solo las descarga y las pinta. Si no las
encuentra, como en un `npm run visor` sin `--mallas`, construye
el modelo en el navegador como en `npm run dev`.
El nombre de las mallas incluye el hash completo del commit para separar
la caché de cada versión. Al pie del panel aparece el enlace al commit
y su fecha en la hora local del navegador.

En el visor:

- A la izquierda, el árbol de componentes. Arranca oculto y plegado: el botón
  **Componentes** lo muestra. Cada casilla muestra u oculta un componente con
  todo lo que lleva dentro, o un cuerpo suelto. Lo oculto se recuerda entre
  recargas. Los botones de **Mostrar** van en dos filas: **Todo** e **Interior**
  arriba y las zonas debajo.   **Todo** enciende todo, con paisaje; **Interior**
  hace lo mismo salvo las paredes —menos el suelo de contrachapado, suelo de
  la casa y del garaje—, el techo y el panel ciego de la rampa;
  **Dormitorio**, **Garaje**, **Baño**, **Cocina** y **Comedor** dejan
  únicamente esa zona del interior y apagan el paisaje. El garaje va de la
  `base_colchon` hacia abajo y el dormitorio de ahí hacia arriba (R118); las
  trampillas no salen en **Garaje**, que son del muro.
- El selector de **vista** tiene los encuadres fijos, con nombre y agrupados en
  exterior e interior, los mismos de siempre para comparar de una pasada a
  otra. Derecha e izquierda son las del conductor.
- Con el ratón se gira (botón izquierdo), se desplaza (derecho) y se acerca
  (rueda).
- Un clic sobre una pieza la elige: en la primera sección del panel salen su nombre, su material, su ruta en el
  árbol y sus cotas en el marco del modelo. Desde ahí, o con la tecla de
  borrar, se puede ocultar. El botón de opacidad alterna esa pieza entre su
  material original y una opacidad del 50 % durante la sesión.
- **Medir entre aristas**: con el botón de la regla encendido en el panel flotante (que
  intensifica las aristas si estaban atenuadas), la arista bajo el ratón se
  resalta; un clic elige la primera y otro la segunda. La medida es la
  distancia mínima entre las dos, con su Δx, Δy y Δz, y se queda dibujada con
  una etiqueta hasta que se borra con su × o con la regla tachada para borrar todas. Caben las que se quiera, salen
  también en la lista del panel y se recuerdan. Solo se elige una
  arista que se vea: la que tapa otra pieza, no. Esc suelta la primera arista
  y, si no hay, apaga el modo.
- **Puerta del baño** y **Mampara de ducha** son independientes. Arrancan
  cerrada y recogida. En cada posición de la mampara se pueden apagar
  `hpl_ducha` y `hpl_lavabo` en `ducha_revestimientos` para examinar
  `ducha_bastidor`. El marco y las bases fijas de las articulaciones quedan en `ducha_marco`. **Rampa** arranca
  abierta (R111), con la tapa horizontal de visera. **Todo** restablece
  las tres posiciones iniciales.
- **Cajones escalón** alterna los tres cajones entre recogidos y extraídos
  500 mm hacia el pasillo. El desplazamiento es visual y arranca recogido.
- **Color**: el selector cambia el color de la caja y la cabina (el verde
  militar de R29) en vivo, sin reconstruir. Se recuerda entre recargas y
  **Original** vuelve al de las reglas. Para dejar uno de forma definitiva se
  cambia `VERDE_MILITAR` en `diseno/reglas.js`.
- **Paisaje**: prado con manchas y textura de hierba, matas a rodales, flores,
  las roderas por donde ha entrado el camión, bosquetes de frondosos y pinos,
  colinas en el horizonte, nubes y el cielo con el resplandor del sol. El sol
  echa la sombra del camión en el prado. Todo se pinta en `visor/paisaje.js`,
  sin ficheros de textura. Sale encendido, con la niebla fundiendo el prado con
  las colinas, y
  con las aristas atenuadas al 10 % y la rejilla del suelo apagada, que el prado
  la sustituye. El interruptor **Paisaje** lo apaga y entonces intensifica las
  aristas y enciende el suelo; los
  otros dos se pueden mover aparte.
- **Una parte sola**: `?solo=` con ramas del árbol separadas por comas malla y
  pinta solo esas, sin paisaje, encuadradas y sin tocar lo oculto que guarda
  el navegador. `?vista=` elige el encuadre por su clave de `VISTAS`
  (`visor/visor.js`). Por ejemplo
  `/visor/?solo=Camion/ruedas,Caja/Interior/Bano&vista=lateral`. El modelo se
  construye entero igual, que los cortes de unas piezas dependen de otras.
  **Todo** sale de ese filtro y vuelve a cargar y encuadrar el camión completo.
- La URL guarda la posición de la cámara, la visibilidad de los componentes,
  el paisaje, las aristas y el suelo. Se actualiza al cambiar la vista y permite
  recuperarla al recargar o compartir el enlace. Las piezas que ya no existen
  se ignoran.
- En el móvil, el modelo va arriba y el panel debajo, con el árbol dentro;
  **Panel** lo pliega para ver el modelo a pantalla completa. Las vistas fijas
  no salen: con el dedo se gira mejor.

La captura necesita el servidor `npm run dev` en marcha y Chrome instalado.
Espera a que termine la construcción y guarda `tmp/ai/visor.png`. Acepta una
ruta de salida como segundo argumento. En macOS usa Google Chrome de
`/Applications`; en otra ubicación, indica el ejecutable con `CHROME_PATH`.

## El diseño

Hay un solo diseño, en `diseno/`. Lleva lo que es suyo:

```
diseno/
  README.md         su diseño y lo que tiene pendiente
  electricidad.md   la instalación eléctrica: equipos, cargas y pendientes
  reglas.js         sus reglas, R1 en adelante
  interior.js       sus muebles, su baño y sus ventanas, en orden
  interior/         interior.js por zonas:
                    utiles.js (primitivas y cotas compartidas), dormitorio.js,
                    cocina.js, comedor.js, bano.js y ventanas.js
  electrico.js      la mampara, los equipos y el cableado del garaje
  referencia.jsonl  su inventario, para comparar (ver más abajo)
  ventanas.json     sus ventanas, que escribe npm run construir
```

El resto, la caja, el camión, la puerta lateral, las trampillas, el acabado, las
comprobaciones y el visor, está en `modelo/` y `visor/` y lee las reglas de
`diseno/`. No se guardan versiones viejas: están en el historial de git.

## Construir y comprobar

```bash
npm run construir
```

Levanta el camión en unos cinco segundos. Sale en este orden: caja,
interior, chasis, cabina, exterior, puerta lateral, trampillas, electricidad y
acabado
(`modelo/camion.js`). El orden importa: el interior corta las ventanas en las
paredes de la caja, la puerta lateral recorta los muebles y el zócalo, las
trampillas cortan el muro y el garaje que ya existen, y el acabado va el último
porque redondea y pinta cuerpos que ya existen.

Escribe en `diseno/` el `ventanas.json`, con las ventanas tal como han quedado.
Y saca un informe con las comprobaciones, que hay que mirar siempre después de tocar
algo:

- **verificar**: nada fuera de su zona. Debe dar 0 fuera de sitio; si no, el
  guion sale con error.
- **huecos**: holguras raras contra las paredes. Debe salir vacío. Salta lo
  que se separa de la pared a propósito, con su regla al lado en
  `comprobaciones.js`: la puerta de la ducha, que se mueve, el fregadero y la
  vitro, embutidos en la encimera, los equipos que van dentro de los muebles y
  lo del garaje.
- **choques**: interferencias entre muebles, midiendo el volumen común de
  verdad de los sólidos. Debe salir vacío. Se cruzan los cuatro estados del baño.
  La prueba de despiece comprueba también los recorridos intermedios.
- **sin_color**: cuerpos sin material o con uno que el visor no conoce. Debe
  salir vacío.
- **deposito_agua**: medidas exteriores e interiores del depósito y su
  capacidad en litros (R127).
- **contra_referencia**: lo que cambia respecto a su `referencia.jsonl`.

Sin más, el guion solo sale con error si algo queda fuera de sitio, que al
trabajar la referencia cambia a propósito. Con `--estricto`, como en CI, sale
con error ante cualquier aviso o diferencia:

```bash
npm run construir -- --estricto
```

### La referencia

El `diseno/referencia.jsonl` es el inventario de todos sus cuerpos: ruta, nombre,
caja envolvente, volumen, área, material y caras. Sirve para los cambios que no
deben mover geometría: el informe empareja por nombre y, lo que no case, por
geometría, porque dos trozos de un mismo corte pueden salir con los nombres
cruzados.

Contra la que hay, el informe no debe sacar nada. Cuando un cambio de diseño
mueve geometría a propósito, se mira que lo que cambia es lo que tenía que
cambiar y se guarda la nueva con:

```bash
node modelo/construir.js --referencia
```

## Los ficheros

```
modelo/
  geo.js              árbol de componentes y primitivas: cajas, cilindros,
                      prismas, placas, cortes, uniones y redondeos
  caja.js             la envolvente y la plataforma de suelo (R34)
  chasis.js           bastidor, falso chasis, ejes y ruedas
  cabina.js           la cabina
  exterior.js         rampa, techo, bajos y accesorios
  puerta_lateral.js   la puerta de la caja y el paso libre delante de ella
  trampilla.js        las trampillas del garaje, una por costado (R116, R117)
  acabado.js          redondeos y el material de cada cuerpo
  materiales.js       el color de cada material, para el visor
  camion.js           el camión entero, en orden
  comprobaciones.js   verificar, huecos y choques
  barrido.js          barridos del baño en la prueba de despiece
  inventario.js       el inventario y la comparación con la referencia
  mallas.js           las mallas para el visor y su paquete, con su prueba
                      en mallas.test.js
  construir.js        lo que corre npm run construir
  oc_node.js          arranca OpenCascade en Node
diseno/               reglas e interior del diseño (ver «El diseño»)
visor/
  index.html, visor.js   el visor: dibuja solo cuando algo cambia
  medir.js               medir entre aristas, con su prueba en medir.test.js
  paisaje.js             el prado, los árboles, las colinas y el cielo
  trabajador.js          construye el modelo en un hilo aparte
vite.config.js        el visor, para npm run dev y npm run visor
AGENTS.md             las instrucciones para los agentes
.github/workflows/    la publicación en GitHub Pages
```

## Marco de coordenadas

Todo en milímetros.

- Origen en el **centro del suelo interior de la caja**.
- **X** hacia la cabina, **Y** hacia el costado izquierdo, el de la cocina, y
  **Z** arriba. El costado derecho, el de la puerta de entrada, es Y negativa.
- El suelo firme está 1360 mm más abajo, en z -1360 (`ALTURA_PISO`, R108).
  Ahí va la rejilla del visor.
- Las paredes por dentro: trasera en x -2285, cabina en 2285, costado de la
  puerta en y -1185 y de la cocina en 1185 (`TRASERA`, `FRONTAL`,
  `COSTADO_PUERTA` y `COSTADO_COCINA` en las reglas).

Lo que dice una regla es lo que mide el visor al elegir una pieza.

## Árbol de componentes

Lo crea `modelo/geo.js` y lo respeta cada guion. Cada componente es una lista
de cuerpos con nombre, y cada guion rehace los suyos de cero con
`modelo.nuevo()`.

```
Caja
  paredes            panel sándwich y aislamiento agrupados por pared:
                     pared_suelo, pared_frontal, pared_costado_izq y der (R34)
  techo              tapa de arriba, 4 placas solares y sus 6 travesaños y
                     claraboya del baño
  Interior
    Dormitorio       froli y cama (base_colchon, colchon, colchoneta_perros,
                     almohadas), alto_pies, alto_almohadas, alto_cabina,
                     ventana_perros, ventana_almohadas
    Garaje           garaje (frontal, trasera y costados), bajo la
                     base_colchon; estructura_cama (R138); zapatero, armario_abrigos y
                     armarios_ropa tras el frontal (R134); lavadora
                     tras el baño (R135); mesa_plegable y
                     sillas_plegables (R136); bandeja_bicis
                     (R137); mampara,
                     electrico (los equipos de
                     Victron, su bastidor y el cuadro de 230) y cableado
                     (R119 a R125)
    Cocina           encimera, altos_cocina, fregadero, vitroceramica,
                     frigorifico, cajon_escalon_vitro, cajon_escalon_frigo,
                     cajon_escalon_fregadero, tratamiento_agua_cocina,
                     ventana_cocina
    Comedor          sofa (3 módulos), calefactor_agua, prefiltrado_agua,
                     bomba_agua, vaso_expansion_agua, mesa, aparador,
                     deposito_agua, altos_comedor, ventana_comedor
    Bano             tabiques_y_puerta, instalaciones_bano, armario_wc,
                     plataforma_wc, ducha_cerrada, ducha_abierta,
                     acceso_bano (abierta y cerrada), marco_acceso, ducha_marco,
                     ventana_bano, toallero, doble_tabique_bano, planta_bano,
                     portarrollos_wc, cuadro_bano
    suelo_elevado
  rampa              cerrada, oculta de serie (R111)
  rampa_abierta      la misma, de terraza; cada una con la rueda de repuesto
                     colgada (R113)
  puerta_lateral
  trampilla_garaje   hoja, brida, junta, bisagra y cerradura (R116)
  trampilla_garaje_izq  la misma, en el costado de la cocina (R117)
Camion
  chasis, ruedas, cabina, bajos
```

Para trabajar solo en la caja, se oculta `Camion`. Las ventanas van en su
estancia: el hueco es un corte en el cuerpo del panel, así que ocultar una
ventana no cierra el hueco.

## Las reglas del proyecto

El `diseno/reglas.js` guarda sus decisiones, numeradas, y los
guiones las leen. **No son documentación: son las cotas que se usan.** Si cambia una
regla, cambia una línea y el modelo se recalcula. Los números no van seguidos:
cada regla conserva el número con el que se decidió. Una regla puede tener una
nota con letra, cuando la completa sin sustituirla, como R103b.

Las cotas de catálogo van con la letra que usa el fabricante en su hoja de
medidas: las ventanas, las persianas y la puerta de Outbound (R90, R96, R99) y
el Separett Tiny (R104).

Las paredes y el techo llevan `panel_*` por fuera y `aisl_*` por dentro (R34).
El suelo es una plataforma continua de contrachapado de carrocero (R1).
No hay trasera: ese plano lo
cubren la rampa y su tapa ciega (`pared_trasera` en `FUERA`). Se ocultan de
uno en uno desde el árbol. Un hueco que cruza una pared de lado a lado la parte
en dos, y el segundo trozo se llama como el primero con `_1`.

Las dos piezas de arriba no viven con las demás: van en el componente `techo`,
con las placas y la claraboya (R37), para que ocultar el techo oculte todo el techo.
Por eso los huecos de techo buscan a quién cortar en los dos componentes.

Al final está la lista de lo descartado o sustituido (R21), en `FUERA`, cada
cosa con su motivo. Es la única lista: no se copia aquí.

## Trampas de la geometría

- **Un corte solo toca lo que se le pide.** Para abrir un hueco en la pared
  hay que decir a qué cuerpos llega: `geo.muros()` los busca por su caja
  envolvente.
- **Un corte puede partir un cuerpo.** `Componente.restar()` devuelve los
  trozos: el primero conserva el nombre y los demás llevan `_1`, `_2`... Quien
  necesite otro nombre, como el zócalo que parte la puerta, los renombra a
  mano.
- **Un redondeo que no cabe lanza.** OpenCascade no da un redondeo a medias:
  si el radio no cabe en la cara de al lado, falla la operación entera. Por eso
  las aristas se eligen con cuidado y, donde puede no caber, de una en una.
- Las aristas se eligen por geometría, con la función que recibe
  `redondear()`. La costura de un cilindro también es una arista: cuenta en
  `faces` y `edges` aunque no se vea.

## Estado y cabos sueltos

Al día, el modelo da 0 fuera de sitio y el informe sale limpio: 900 cuerpos,
679 en el interior.

Contar los cuerpos no es una formalidad: `caja()` devuelve `null` cuando el
rango que le llega mide cero, sin quejarse, y la pieza desaparece sin aviso.

`caraTrasera()` decide contra qué pared va la trasera de un mueble por la
distancia, y cuando dos caras están a la misma el desempate lo da el orden de
la lista, que no tiene por qué ser el que interesa. Pasa con todo lo que toca
dos paredes, como los altos del fondo. Se fuerza con `trasera`, que llega hasta
`carcasa`, `estante` y `frentes`.

Ojo con los cuerpos que no encajan en ninguna regla de material: heredan el del
componente, y si el componente tampoco tiene, salen en magenta en el visor y en
`sin_color` en el informe. Y ojo con el caso contrario, que no avisa: las
reglas `POR_CONTIENE` de `acabado.js` buscan el trozo en cualquier parte del
nombre, así que un mueble nuevo puede caer en una regla que no era para él. Por
eso las almohadas se buscan por prefijo: `alto_almohadas` lleva "almohada"
dentro.

`caja()` solo sabe de rectángulos. Para una pieza en planta con una esquina
cortada, como el tablero de la mesa (R69), está `placa()`, que extruye un
contorno cualquiera y la apunta en el despiece por su rectángulo envolvente,
que es la plancha de la que sale.

Un mueble puede quedarse sin manera de abrirse y nada avisa: ninguna
comprobación mira si la cara abierta de una carcasa da a algo. Al añadir un
mueble, comprobar por dónde se entra a él.

Lo pendiente del diseño está en `diseno/README.md`, en «Pendiente».
