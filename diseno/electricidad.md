# Instalación eléctrica de la célula

**Estado:** propuesta preliminar, pendiente de cálculos, selección definitiva de protecciones y validación.  
**Actualizado:** 8 de diciembre de 2026.

Este documento recoge decisiones y candidatos para el sistema eléctrico de la célula del Mercedes-Benz Atego de expedición. **No implica que los componentes estén comprados o instalados.** No es un esquema de ejecución.

Las cotas, las posiciones y los modelos que ya están en el modelo viven en `reglas.js` (R119 a R125) y se dibujan en `electrico.js`. Si este documento y una regla no coinciden, manda la regla.

## Criterios de diseño

- Arquitectura principal a **24 V CC**, con cargas de **230 V CA** mediante inversor/cargador.
- Prioridad al ecosistema **Victron Energy** por compatibilidad y fiabilidad.
- **MultiPlus-II 24/5000** en lugar de Quattro 24/8000 para reducir el consumo en vacío.
- Cocina de **inducción de dos fuegos con limitador de potencia total** para evitar sobrecargar el inversor.
- Aire acondicionado previsto: **Truma Saphir comfort RC**, de conductos, bajo el inodoro (R132).
- Calefacción de la célula a **diésel**; agua caliente probablemente también a diésel. Aún sin equipo ni regla (ver «Pendientes»).

## Dónde va

Todo va en el garaje, en el extremo de la cabina, detrás de una mampara de metacrilato a 270 de la pared frontal (R119):

- Las dos baterías, en torre y centradas en el ancho, sobre un bastidor de perfil 4040 de Aluxprofile que lleva el peso al suelo de la caja (R121, R124). Encima, la cadena Lynx.
- Del lado de la puerta, el MultiPlus y el cuadro de 230, a mano desde la trampilla grande (R116, R121).
- Del lado de la cocina, el BatteryProtect con los dos desconectadores encima, la columna de los MPPT y el Orion XS, y la del Orion-Tr y el Cerbo (R121, R125).

## Componentes principales

| Función | Modelo | Unidades | Regla | Estado |
| --- | --- | ---: | --- | --- |
| Solar | LONGi Hi-MO X10 **LR7-54HVH-490M**, 490 Wp | 4 | R22 | Previsto; **1.960 Wp** total |
| Batería de servicio | Victron **Lithium NG 25,6 V / 300 Ah**, 52 kg | 2 | R120, R121 | Previsto; en paralelo, **600 Ah / 15,36 kWh nominales** |
| Desconectador por batería | Blue Sea **9003e**, 350 A continuos | 2 | R125 | En el modelo; en el positivo, antes del Class-T |
| Protección por batería | Victron **Lynx Class-T Power In M10** | 1 | R120, R123 | En el modelo; un fusible Class-T de **350 A** por batería |
| BMS | Victron **Lynx Smart BMS NG 500 A M10** | 1 | R120 | En el modelo |
| Distribución CC | Victron **Lynx Distributor M10** | 2 | R121 | En el modelo |
| Inversor/cargador | Victron **MultiPlus-II 24/5000/120-50**, 30 kg | 1 | R120, R121 | En el modelo; 5.000 VA nominales, no 5.000 W continuos |
| Cuadro de 230 V | Schneider **Resi9 MP MIP11108T**, 8 módulos | 1 | R122 | En el modelo; un diferencial y **5 automáticos** |
| Control solar | Victron **SmartSolar MPPT 150/35** | 2 | R120 | En el modelo; un controlador por cada pareja de paneles en serie |
| Carga desde alternador | Victron **Orion XS 1400** | 1, posible segundo | R120 | En el modelo; el segundo, condicionado a la capacidad del alternador |
| Conversión a 12 V | Victron **Orion-Tr 24/12-30A** | 1 | R120 | En el modelo |
| Cargas CC | Victron **Smart BatteryProtect 12/24V-65A** | 1 | R120 | En el modelo; fusibles por circuito por dimensionar |
| Monitorización | Victron **Cerbo GX MK2** | 1 | R120 | En el modelo |
| Pantalla | Victron **GX Touch 70** | 1 | | Opcional; no está en el modelo |
| Cocina | Placa de inducción de dos fuegos con limitación de potencia conjunta | 1 | R28 | Modelo por seleccionar |
| Aire acondicionado | Truma **Saphir comfort RC**, de conductos | 1 | R132 | Previsto; consumo y arranque por confirmar |

Las secciones del cableado principal están en R123: 95 mm² por polo de cada batería al Class-T, 2 × 50 mm² por polo y fusible de 400 A al MultiPlus, 16 mm² a los MPPT (40 A), al Orion XS (60 A) y al BatteryProtect, 10 mm² y 30 A al Orion-Tr, y manguera de 3 × 6 mm² del MultiPlus al cuadro.

## Cargas

Lo que se sabe de cada consumo. Lo que no tiene cifra está por confirmar con su hoja.

| Carga | Tensión | Potencia | Regla | Nota |
| --- | --- | ---: | --- | --- |
| Placa de inducción | 230 V | 1,8–2 kW con el aire en marcha | R28 | Hipótesis de diseño, no un límite validado |
| Truma Saphir comfort RC | 230 V | por confirmar | R132 | También el arranque |
| Lavadora secadora tinyWASH WT-1-EU | 230 V | 1.500 W | R135 | |
| Resistencia del Isotemp Slim 20 | 230 V | 750 W | R126 | |
| Horno encastrable compacto | 230 V | por elegir | R86 | |
| Enchufes | 230 V | | | |
| Frigorífico Vitrifrigo C130L CHR HP | 24 V | por confirmar | R130 | |
| Bomba Shurflo Aqua King II Supreme 5.0 | 24 V | fusible de 7,5 A | R129 | |
| Reactor UV-8 steel | 24 V | 5 W como máximo | R131 | |
| Ventilador del Separett Tiny | 12 V | 1,6 W | R104 | Por el Orion-Tr |

Con lo que ya tiene cifra, la lavadora, el Isotemp y la placa limitada suman unos 4,3 kW. Eso supera lo que el MultiPlus-II 24/5000 da de forma continua (unos 4.000 W a 25 °C según la hoja de Victron, y menos en un garaje caliente). Además hay seis circuitos de 230 V (placa, aire, lavadora, Isotemp, horno y enchufes) y el cuadro tiene cinco automáticos (R122).

## Diagrama funcional

```mermaid
flowchart TD
    PV["4 × LONGi 490 Wp<br/>2 strings de 2 paneles en serie"] --> MPPT["2 × MPPT 150/35"]
    ALT["Alternador 24 V / baterías de arranque"] --> ORION["1–2 × Orion XS 1400"]
    BAT["2 × Lithium NG 25,6 V / 300 Ah"] --> DESC["2 × Blue Sea 9003e"]
    DESC --> CLASS["Lynx Class-T Power In<br/>fusible de 350 A por batería"]
    CLASS --> BMS["Lynx Smart BMS NG 500 A"]
    BMS --> BUS["2 × Lynx Distributor / bus protegido 24 V"]
    MPPT --> BUS
    ORION --> BUS
    BUS --> INV["MultiPlus-II 24/5000/120-50"]
    BUS --> BP["Smart BatteryProtect<br/>cargas 24 V"]
    BUS --> TR["Orion-Tr 24/12-30A<br/>cargas 12 V"]
    GRID["Entrada exterior 230 V<br/>(por decidir, R21)"] -.-> INV
    INV --> AC["Cuadro Resi9 230 V<br/>inducción, Saphir, lavadora, Isotemp, horno y enchufes"]
```

El diagrama es **funcional**. Faltan conexiones de comunicación, seccionadores, fusibles de ramales, puesta a tierra y cableado de detalle.

### Campo fotovoltaico

Dos strings independientes de **2 paneles en serie**, cada uno de **980 Wp**, con un **SmartSolar MPPT 150/35** dedicado. Esta opción aporta redundancia y separa el comportamiento de las sombras sobre diferentes zonas del techo. Antes de cerrar el diseño, verificar **Voc máxima en frío**, corriente, tensión de trabajo, sombras y compatibilidad real según fichas técnicas.

### Inversor y consumo

El **MultiPlus-II 24/5000/120-50** es la opción elegida frente al Quattro 24/8000 por su menor consumo en vacío. La vitrocerámica inicial se sustituye en los planes por **inducción con límite de potencia total configurable**. Un ajuste de unos **1,8–2 kW** mientras funciona el aire acondicionado es una hipótesis de diseño, **no** un límite validado. Se debe comprobar potencia activa/aparente simultánea y margen térmico del inversor.

Siempre que resulte práctico, elegir frigorífico, iluminación, bombas y otros consumos esenciales directamente a **24 V** para evitar mantener encendido el inversor innecesariamente. El MultiPlus-II elegido dispone de **una entrada CA**.

### Baterías y carga desde el motor

Las dos baterías Lithium NG forman un banco en **paralelo de 25,6 V nominales y 600 Ah**. Cada una lleva su desconectador manual y su fusible Class-T de 350 A (R123, R125). Los desconectadores no cortan con carga: antes se apagan el MultiPlus y los cargadores, y el día a día se apaga con el remote on/off del BMS.

La carga desde el alternador del Atego se haría mediante uno o dos **Orion XS 1400** manteniendo separadas las baterías de arranque y servicio. Número de equipos y corriente **pendientes** de conocer el alternador y sus otras cargas.

## Pendientes para el esquema de ejecución

1. Confirmar **potencia y capacidad libre del alternador** de 24 V del Atego.
2. Elegir placa de inducción y comprobar los **escalones de limitación de potencia total**.
3. Completar la tabla de **cargas**: potencias que faltan, horas de uso y consumo diario a 24, 12 y 230 V, frente a la batería, el solar y el alternador.
4. Decidir qué cargas de 230 V pueden ir a la vez y cómo se reparten: hoy suman más de lo que da el MultiPlus de forma continua, y hay seis circuitos para cinco automáticos (R122). Valorar el control de cargas desde el Cerbo.
5. Decidir la **entrada de 230 V desde fuera**: el diagrama la tiene, pero `FUERA.toma_220` está descartada (R21). Si la hay, por dónde entra y con qué protección.
6. Elegir la **calefacción diésel** de la célula y su circuito hidrónico (el serpentín del Isotemp es para él, R126): equipo, toma de gasoil, escape, consumo a 24 V y sitio.
7. Definir la ventilación y la temperatura del hueco eléctrico, y el anclaje del bastidor al falso chasis (R124).
8. Comprobar disposición física y sombras de los cuatro paneles respecto a la claraboya.
9. Diseñar **unifilar completo**, con longitudes de cables, fusibles CC de ramales, seccionadores FV, protecciones de CA, tierra y coordinación neutro-tierra con el MultiPlus.
10. Definir configuración del **Lynx Smart BMS NG**, control de cargadores, comunicaciones, límites de carga y descarga y seguridad por baja temperatura.
11. Validar manuales y normativa aplicable antes de comprar, instalar u homologar.

## Historial de decisiones

- **11 de noviembre de 2026:** se plantea la instalación con cuatro paneles Trina de 455 Wp, dos Victron Lithium NG 25,6 V / 300 Ah, FreshJet FJZ7 2600 y climatización/calefacción diésel, priorizando Victron.
- **11 de noviembre de 2026:** preferencia por el **MultiPlus-II 24/5000** en lugar del Quattro 24/8000 debido al consumo en vacío; inducción de dos fuegos con limitador de potencia conjunta.
- **25 y 26 de noviembre de 2026:** los equipos entran en el modelo, en el garaje tras la mampara: baterías en torre sobre bastidor 4040, cadena Lynx con Class-T de 350 A y dos distribuidores, MultiPlus y cuadro Resi9 del lado de la puerta, Orion-Tr, BatteryProtect y desconectadores Blue Sea 9003e (R119 a R125).
- **27 de noviembre de 2026:** primeras especificaciones de la instalación recogidas en el repositorio.
- **1 de diciembre de 2026:** las cuatro Trina de 455 Wp se cambian por cuatro LONGi Hi-MO X10 de 490 Wp, monofaciales, sobre seis travesaños Sunfer G1.
- **4 de diciembre de 2026:** el FreshJet del techo se sustituye por un Truma Saphir comfort RC de conductos bajo el inodoro.
- **7 de diciembre de 2026:** la lavadora secadora tinyWASH WT-1-EU, de 1.500 W, entra en el garaje (R135).
- **8 de diciembre de 2026:** el documento pasa a `diseno/` y se pone al día con R119 a R125, con una tabla de cargas.

Fuentes de contexto: decisiones expuestas en la conversación de diseño eléctrico del proyecto y [memoria de decisiones del camión](https://app.notion.com/p/415d8fb877fc81108e9df0fc4e07130f).
