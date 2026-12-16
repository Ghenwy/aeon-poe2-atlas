# Atlas manual I–VI · revisión 1 · 16-12-2026

[Catálogo](../src/catalog.js) · [Motor](../src/navigation.js) · [Panel](../src/atlas-panel.js) · [Investigación anterior y procedencia](fuentes-cartografia.md) · [Inventario por archivo](act-decoder-audit.csv)

## Qué se ha podido comprobar

El [manifiesto](https://github.com/Lailloken/Exile-UI/blob/9685d0110fa518f7a38b09dee959810c57f9d43a/img/GUI/act-decoder/file-list%202.json) y el árbol recursivo de Exile-UI en 9685d0110fa518f7a38b09dee959810c57f9d43a coinciden. Se excluye explanation.jpg. Se verificó el identificador Git de cada JPEG y se decodificaron las 331 láminas de 600 × 600 en memoria. Hay 330 contenidos distintos. g3_3 1_1 y 2_1 son una misma pista bajo dos ramas distintas. Conservar ambas relaciones. Ninguna equivale a una partida observada.

El [script de investigación](../tools/audit_decoder.py) requiere red y Pillow (ensayo con 13.0.0). Se ejecuta por separado del producto, del empaquetado y de las pruebas normales. Para repetir, ejecutar `python tools/audit_decoder.py` y comparar el CSV en salida estándar con el inventario. La validación de nombres y hashes cubre el corte fijado. El borde se estima con 99 muestras por lado, mayoría mínima del 80 %. Se obtiene lo siguiente.

| Lectura | Total | Interpretación |
|---|---:|---|
| Blanco | 91 | El [manual](https://github.com/Lailloken/Exile-UI/wiki/Act%E2%80%90Decoder) pide identificar pistas. No da precisión medida. |
| Naranja | 109 | Ejemplos no concluyentes. No fijar una flecha por parecido. |
| Oscuro | 131 | Sin atribución automática. Incluye continuaciones, detalles y leyendas. |
| Raíces numéricas | 147 | Primera parte de la jerarquía de nombres |
| Descendientes numéricos | 157 | La columna parent indica la relación de nombre dentro de la misma zona |
| Especiales x | 27 | Seis carecen del prefijo inmediatamente anterior. Se dejan fuera del árbol numérico |

Las tres primeras filas y las tres últimas son dos clasificaciones de los mismos archivos. Revisión visual en siete grupos de miniaturas, 48 × 6 + 43. Revisión individual a mayor detalle limitada a los ejemplos exteriores y las pistas iniciales de ambos interiores citados en [fuentes](fuentes-cartografia.md). No se han transcrito todos los caminos, probado las variantes ni importado dibujos, código, rutas o tablas de terceros al programa.

## Clasificación visual para investigar

Identificadores agrupados por decisión observable. En cada fila el prefijo g o p se conserva para todos los sufijos. El [índice de áreas](https://github.com/Lailloken/Exile-UI/blob/9685d0110fa518f7a38b09dee959810c57f9d43a/data/english/%5Bleveltracker%5D%20areas%202.json) ya enumera áreas g5 y g6. No hay láminas correspondientes en este corte. Hay diferencias de granularidad en g2_12 frente a g2_12_1 y g2_12_2. No asociar nombres por aproximación.

| Serie | Sufijos examinados | Señal que interesa y posible error |
|---|---|---|
| g1 | 2, 3, 4, 11, 12 | El puente y el sentido de apertura pueden distinguir Sierraclara. En ejemplos con plantas y objetivos dispersos, un símbolo de jefe no fija el lado de salida. |
| g1 | 5, 6 | Contrastar borde, transportador y anchura inicial. En el Valle rojo una misma apertura admite varios recorridos. En el Enredo hay desvíos con retroceso. |
| g1 | 7, 8, 9 | Tres ejemplos exteriores, rueda con alternativas, interior de pasillos y salas. Separar las tres zonas. |
| g1 | 13_1, 13_2, 14, 15 | Cruces de caminos y cabaña, lado del transportador, huecos de muralla, cambio de planta. Reiniciar orientación entre pisos. |
| g2 | 1, 2, 3, 10_1, 10_2, 12_1, 12_2 | Distinguir cañón o tramo estrecho de una rama sin salida. Los ejemplos de cantera y mina exigen referencias distintas. |
| g2 | 4_1, 4_2, 4_3, 5_1, 5_2 | Forma de esquina, puente, ejes de pasillos y acceso entre paredes. La orientación de la primera sala no localiza todos los objetivos. |
| g2 | 6 | Treinta recursos. Primero posición del control respecto a la entrada, luego lado y apertura. No saltar del primer icono a la ubicación de un sello. |
| g2 | 7, 8, 9_1, 9_2 | Áreas de búsqueda amplias y sucesión de cámaras. Una bifurcación puede ser un desvío de objeto. |
| g3 | 1, 2_1, 3 | Borde lejano y salidas múltiples. En la jungla se distingue mapa del mundo de plano local. La pista inicial duplicada impide inferir la rama solo con ella. |
| g3 | 4, 5, 6_1, 6_2, 7, 9, 14, 17 | Muestras de ramales y objetivos en extremos o interiores. Mantener sin rumbo específico hasta obtener referencias discriminantes. |
| g3 | 8, 11, 12, 16 | Cambios de sección y planta, rutas alternativas, conexiones opcionales. Un corte en la zona revelada no confirma un muro. |
| g4 | 1_1, 1_2, 2_1, 2_2, 3_1, 3_2, 7, 10 | Costa, cuevas y terminales en ejemplos rotados. Modelar el acceso de cada subzona por separado. |
| g4 | 4_1, 4_2, 5_1, 5_2 | Salas con pruebas, desembarco, rejas y prisión. Distinguir puerta cerrada de corredor transitable. |
| g4 | 8b, 11_1b, 11_2 | Fases hostiles y secciones sucesivas. El transportador y el borde inicial ofrecen un posible discriminante. |
| p1, p2, p3 | 1–6, 1–3 y 5–7, 1–7 respectivamente | 30 recursos auxiliares o históricos en 19 grupos. Separados del catálogo actual. |

## Decisiones que sí llegan al ejecutable

Todos los registros son hipótesis editoriales de revisión 1. Parche de la partida sin confirmar. El catálogo no acredita compatibilidad del parche. Se contrastaron los enlaces de [procedencia](fuentes-cartografia.md), sin contar los derivados de Exile-UI, Campaign Codex o Mobalytics como mediciones independientes. Las guías de recompensas sirven para comprobar objetivos. No demuestran la geometría. No se ha revisado línea por línea cada repositorio, vídeo, Discord ni cada itinerario derivado.

| Acto | Cobertura de esta revisión | Evidencia y descarte |
|---|---|---|
| I | Cementerio, Mausoleo y Tumba | [Contraste de las tres zonas](fuentes-cartografia.md). En la rueda se propone explorar el lado opuesto a la entrada **de la zona**, solo si se ve paso. [Definitiv Guide](https://www.definitivguide.com/docs/PoE2/Act%201/Mausoleum%20of%20the%20Praetor) admite una alternativa lateral. El rumbo indica una exploración tentativa, nunca la localización de Draven. |
| II | [Vastiri](https://poe2db.tw/sp/Vastiri_Outskirts), [Cantera](https://poe2db.tw/sp/Mawdun_Quarry), [Valle](https://poe2db.tw/sp/Valley_of_the_Titans) | [Mobalytics II](https://mobalytics.gg/poe-2/guides/campaign-layout-act-2) propone seguir una pared. [Definitiv Guide](https://www.definitivguide.com/docs/PoE2/Act%202/Vastiri%20Outskirts) distingue tres familias sin poder clasificarlas de entrada. Exigir acuerdo entre salida y apertura del borde del transportador, más paso abierto. En la cantera comprobar segunda explanada y puente. Para un sello ausente revisar el borde interior. |
| III | [Ciénaga](https://poe2db.tw/sp/Sandswept_Marsh) y [Ruinas](https://poe2db.tw/sp/Jungle_Ruins) | [Mobalytics III](https://mobalytics.gg/poe-2/guides/campaign-layout-act-3) sugiere el borde lejano. En las Ruinas se refiere al Yermo infestado. No aplicar a las criptas ni a los canales. |
| IV | [Isla del clan](https://poe2db.tw/sp/Isle_of_Kin) y [Madrigueras](https://poe2db.tw/sp/Volcanic_Warrens) | [Mobalytics IV](https://mobalytics.gg/poe-2/guides/campaign-layout-act-4) propone alejarse del muelle. En el interior los túneles serpentean. Sin flecha. Se excluye una recompensa antigua que la misma guía corrige. |
| V | [Plaza](https://poe2db.tw/sp/Plaza_of_Patrons) y [Panteón](https://poe2db.tw/sp/Eternal_Pantheon) | [RaidDEx](https://raiddex.com/en/path-of-exile-2/guides/act-5) distingue el desvío a la arena y el círculo opcional de ocho estatuas. Seguir rótulos y objetivo. Sin geometría de pasos. |
| VI | [Terreno corrupto](https://poe2db.tw/sp/Corrupted_Expanse) y [Sueño de Oriana](https://poe2db.tw/sp/Orianas_Dream) | [PoE2 Forge](https://poe2forge.com/guides/path-of-exile-2-act-6-walkthrough/) documenta un recorrido y los retornos. Mostrar rescates pendientes de comprobar, sin imponer orden ni conceder recompensas. No se pudo reabrir [otra guía](https://www.pathofexile2guide.com/map/act-6/) en la última comprobación. |

## Dos observaciones de diseño aportadas en partida

- Cementerio exterior. En la visita completa el Mausoleo queda arriba y algo a la derecha del transportador, la Tumba a la derecha y un poco abajo. Hay controles sin acceso. Esquema propio sin escala en la consulta del Cementerio. No se refleja ni extrapola a otra instancia.
- Tumba interior. Dos rótulos del Cementerio con símbolos distintos, el inferior izquierdo junto al transportador y otro arriba a la derecha. Hay controles adicionales. Ambas misiones indican regresar. El lector está desconectado y la guía manual sigue mostrando dos propuestas. El rótulo solo no basta para decidir qué extremo fue la entrada. No inferir fragmentos, combate, orden de visitas ni localización inicial de Asinia.

Ambas observaciones quedan excluidas de la evaluación. No se guardan las capturas, el chat ni identificadores. No se exige explorar el mapa completo. Próximo ensayo útil en el Mausoleo, anotar antes de decidir el lado de entrada respecto a la rueda, el primer paso abierto y la predicción. Contrastar después con la sala encontrada, incluyendo alternativas, abstenciones y parche.

## Contrato de la revisión 1

La consulta empieza vacía si la zona activa carece de ficha. Se conserva el diario del acto I. No hay escritura de observaciones del Atlas, sincronización entre actos ni reconocimiento automático del mapa. Una entrada nueva borra el paso confirmado. Cambiar de ficha, cerrar, recibir una escena o reiniciar descarta la consulta. La edad mide la observación manual más antigua de la consulta desde la última selección de orientación. El motor filtra hipótesis de primer tramo, no calcula caminos sobre terreno oculto. Los ocho sectores son relativos a la pantalla. No hay calibración isométrica comprobada. Un tramo abierto exige confirmación explícita. El rechazo manual retira la flecha. El campo disabled permite retirar una ficha en una nueva compilación. Queda pendiente la migración y verificación de paquetes externos.

## Brújula de la visita · RF-008, 011, 012 y 018

El panel usa las hipótesis de Navigation.evaluate. En el Mausoleo se activa cuando la guía recomienda a Draven. En Vastiri, Ciénaga de arena, Ruinas de la jungla e Isla del clan se activa con la escena correspondiente. El selector sitúa la referencia en pantalla. El centro representa el origen de la comparación, por ejemplo la rueda. Elegir SO indica dónde queda la entrada respecto a la rueda. Si las hipótesis restantes comparten NE y se confirma que el primer paso está abierto, aparece ↗. El rumbo de prueba parte de la rueda y su antigüedad cuenta desde la observación. En Vastiri hacen falta dos referencias concordantes. Una contradicción o un paso cerrado dejan la brújula sin flecha.

La consulta del Atlas ofrece **Mostrar flecha en la guía** solo con una propuesta compatible, fuera de las conexiones y para la zona activa. En las granjas se conserva el selector anterior y la proyección lo sustituye temporalmente para impedir dos indicaciones. Reiniciar, abrir otra consulta, cambiar de personaje o recibir otra escena retira la proyección. No se guarda en el diario. Cerrar el Atlas sin trasladarla descarta la consulta.

No se extrapola la orientación exterior de las tumbas a partir de la entrada del Cementerio. El siguiente paso cartográfico es contrastar grafos parciales propios con referencias independientes y comparar el primer enlace transitable de cada hipótesis. Mantener la abstención si los enlaces difieren. El comparador geométrico del vado sigue siendo un ensayo del laboratorio. No hay lectura de imagen ni cálculo de la posición del personaje.

## Ampliación del 16-12-2026 · 30 fichas y conexiones

El lector de escritorio compara nombres ES/EN completos. Rechaza coincidencias ambiguas. En las zonas II–VI muestra la ficha, sin adjudicar tareas o progreso del acto I. Se admiten tildes omitidas, apóstrofo tipográfico y artículo inglés opcional. Se identifican nombres de zona, no distribuciones. Ver [consentimiento y límites de la primera lectura](escritorio.md).

La consulta «Conexiones del acto» recorre un grafo parcial por número de cambios de zona. Las 30 fichas permiten 126 pares dirigidos entre fichas distintas del mismo acto. Se incluyen cuatro nodos de paso sin ficha propia. Se muestran avisos para la puerta del Cementerio, los viajes de caravana, el puerto y los rescates de Oriana. La secuencia indica conexiones físicas de referencia. No se conoce el desbloqueo efectivo, la instancia ni el coste del portal. Consultar otro destino oculta la sugerencia direccional local. No se traslada la flecha a un objetivo distinto.

### Revisión focal de Act Decoder

Sobre el [inventario anterior](act-decoder-audit.csv) se cotejaron a tamaño completo diez láminas más del [mismo corte](https://github.com/Lailloken/Exile-UI/tree/9685d0110fa518f7a38b09dee959810c57f9d43a/img/GUI/act-decoder/zones%202). Los 20 grupos I–IV con alguna ficha reúnen 144 archivos. Esa cifra mide la extensión de las series relacionadas, no el número de variantes implementadas. Quedan 41 grupos g sin ficha y las 19 series p fuera del catálogo activo.

| Láminas | Observación y regla propia que se prueba |
|---|---|
| g1_5 1, 1_7 y 1_7_1 | El perfil de la orilla junto al transportador y la apertura del camino aportan más que un icono aislado. Una sola continuación no permite fijar tres posiciones. Si tras la vuelta faltan altares, revisar el río interior. |
| g1_11 1 | Objetivos separados en el borde y referencias interiores. Distinguir poste, sangre y desvío de Villafrey. |
| g1_13_1 2_2 y 2_3 | Cruces parecidos con distinta prolongación del camino. La intersección por sí sola no identifica la cabaña. Si se ven casa larga y carros, suspender la flecha de avance y comprobar el laúd. Al retomar, pedir paso abierto de nuevo. |
| g2_4_2 1_1 | Dos recintos con alternativas de conexión. Contrastar el puente en V y la silueta de alas antes de recomendar inspeccionar una puerta. |
| g3_2_1 2 | Varios ramales antiguos. La [ficha de zona](https://poe2db.tw/sp/Infested_Barrens) y la guía de campaña no enumeran las mismas salidas. Se excluyen del grafo las conexiones dudosas con Azak y Matlan. |
| g4_4_1 1 y g4_4_2 1 | Las pruebas, el desvío y el final de cada zona deben distinguirse. Contar salas y reconocer el cruce antes de elegir. No inferir el lado de la salida por la forma global. |

### Contraste por acto

- I, siete fichas. [Mobalytics I](https://mobalytics.gg/poe-2/guides/campaign-layout-act-1), [bosque](https://poe2db.tw/sp/The_Grelwood), [Cementerio](https://poe2db.tw/sp/Cemetery_of_the_Eternals) y [Terrenos](https://poe2db.tw/sp/Hunting_Grounds). Se añaden bosque, Valle rojo, Terrenos y granjas. La guía incluye el Enredo como paso sin ficha de Atlas.
- II, cinco. [Mobalytics II](https://mobalytics.gg/poe-2/guides/campaign-layout-act-2), [caravana](https://poe2db.tw/sp/The_Ardura_Caravan), [Keth](https://poe2db.tw/sp/Keth) y [ciudad perdida](https://poe2db.tw/sp/The_Lost_City). Los controles junto a edificios curvos son una pista de búsqueda, no una confirmación.
- III, cuatro. [Mobalytics III](https://mobalytics.gg/poe-2/guides/campaign-layout-act-3), [Ruinas](https://poe2db.tw/sp/Jungle_Ruins) y [Humedales](https://poe2db.tw/sp/Chimeral_Wetlands). El ángulo de una puerta no determina el muro que se debe seguir desde el inicio.
- IV, cuatro. [Mobalytics IV](https://mobalytics.gg/poe-2/guides/campaign-layout-act-4), [puerto](https://poe2db.tw/sp/Kingsmarch), [Ojo](https://poe2db.tw/sp/Eye_of_Hinekora) y [Salones](https://poe2db.tw/sp/Halls_of_the_Dead). Confirmar en campo las tres salas, la bifurcación y los tótems.
- V, cinco. [RaidDEx](https://raiddex.com/en/path-of-exile-2/guides/act-5), [barriadas](https://poe2db.tw/sp/Slums_of_Theopolis), [cisternas](https://poe2db.tw/sp/The_Cisterns) y [tumbas](https://poe2db.tw/sp/The_Hallowed_Tombs). Añadidos el control de la rueda y el desvío de la cripta.
- VI, cinco. [PoE2 Forge](https://poe2forge.com/guides/path-of-exile-2-act-6-walkthrough/) y [Terreno corrupto](https://poe2db.tw/sp/Corrupted_Expanse). Se añaden los tres sueños de rescate con referencias de entorno. No se deduce el estado de la misión de una visita.

Próximos contrastes con mayor variedad de pistas aún sin ficha, Pueblo de Ogham, Murallas, Pasaje de la traidora, Santuarios enterrados y Prisión abandonada. Comprobar el parche y reunir contraejemplos antes de convertir trazados en rumbos.
