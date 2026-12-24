# Brújula v6.4 · Cómo elige un paso

22-12-2026 · Ensayo local de Windows · [Uso de F9](v6.md#cómo-usarlo) · [Pruebas reproducibles](../tests/README.md)

## Qué ha cambiado al jugar

La flecha grande indica el primer tramo observado. **Paso corto** avisa de un giro próximo o de poco margen recto. Por ejemplo, **↓ Paso corto · Después ↘** pide bajar un poco y girar abajo a la derecha al salvar la esquina. La secuencia queda fija sobre la lectura original. Si cambia el trazado o ya has hecho el giro, la siguiente pulsación voluntaria de F9 con TAB abierto permite volver a situarte. Una marca sin flecha indica que AEON ha identificado un acceso pero no ha podido verificar un paso.

Al abrir el resumen de F9, **Forma compatible** cuenta lecturas con coincidencia angular, **Patrón usado para elegir** cuenta las que han filtrado alternativas por el patrón y **Opción de vuelta descartada** cuenta las que han descartado algún candidato de retroceso. Pueden coincidir en la misma lectura. Ninguno mide aciertos. Son contadores locales borrables de la sesión. No almacenan posiciones ni imágenes.

## De 331 láminas a decisiones

El [generador](../tools/decoder_patterns.py) lee el [inventario](act-decoder-audit.csv) fijado en [Exile-UI](https://github.com/Lailloken/Exile-UI/tree/9685d0110fa518f7a38b09dee959810c57f9d43a/img/GUI/act-decoder). Verifica los 331 identificadores Git y dimensiones en memoria. Analiza las marcas de fondo violeta, el punto aislado y la tinta del contorno, excluyendo el marco y símbolos reconocidos. Mide el radio del percentil 97 y dos distribuciones de tinta en ocho sectores, una total y otra hasta el 45 % del radio. Sin marca única, conserva solo estadísticas centradas para revisión. El [resultado](../src/tab-pattern-data.js) ocupa 32 593 bytes en UTF-8 con LF. No conserva píxeles ni caminos. Una repetición con `--check` produjo el mismo archivo.

| Tratamiento excluyente | Láminas | Motivo |
|---|---:|---|
| Comparación en la brújula | 90 | 78 ejemplos naranjas y 12 detalles oscuros con padre y punto. Hay una marca vacía aislada y suficiente trazado. 48 del conjunto tienen un punto único diferenciado. |
| Contexto de revisión | 201 | Pistas, detalles, ausencia de ancla única, geometría insuficiente o símbolos ambiguos |
| Duplicado | 1 | Se mantienen los dos enlaces de la misma pista de g3_3 sin darle dos votos |
| Sin asociación inequívoca | 39 | 30 históricas p*, dos de g2_12 dividido y siete de las variantes hostiles g4_8b y g4_11_1b |

El [índice de escenas de la misma revisión](https://github.com/Lailloken/Exile-UI/blob/9685d0110fa518f7a38b09dee959810c57f9d43a/data/english/%5Bleveltracker%5D%20areas%202.json) permite asociar 57 grupos. En 41 zonas de I–IV hay material comparable. El [manual](https://github.com/Lailloken/Exile-UI/wiki/Act%E2%80%90Decoder) describe las imágenes de borde naranja como ejemplos y las blancas como pistas que requieren identificación. La marca vacía se trata como posible origen. Un punto es un sector de interés sin identidad de jefe. Los umbrales son experimentales. El catálogo no se incluye en la demo web.

## Qué otras referencias influyen

- [Mobalytics II](https://mobalytics.gg/poe-2/guides/campaign-layout-act-2) y los tres ejemplos de Mina Mawdun coinciden en el extremo superior. Con dos controles de TAB y sin discrepancia de eje, el motor favorece un extremo superior si hay dos opciones comparables y una va claramente al sur. Al aplicar la regla se compara la posición del extremo, aunque haga falta salir del cruce hacia la izquierda. En la Cantera tiene prioridad una puerta de la Mina observada y solicitada. No se aplica la orientación de la Mina a la Cantera.
- En Paso de la Traición, Keth, [Ciénaga de arena y Ruinas de la jungla](https://mobalytics.gg/poe-2/guides/campaign-layout-act-3) y [Madrigueras volcánicas](https://mobalytics.gg/poe-2/guides/campaign-layout-act-4) se puede favorecer alejarse de la entrada con forma compatible. Sin ejemplo comparable la regla queda inactiva. No se asigna un norte fijo.
- [Definitiv Guide sobre la Tumba](https://www.definitivguide.com/docs/PoE2/Act%201/Tomb%20of%20the%20Consort) distingue varias familias, con paredes regulares y excepciones locales. El [Mausoleo](https://www.definitivguide.com/docs/PoE2/Act%201/Mausoleum%20of%20the%20Praetor) requiere reconocer el cruce. Se conservan el análisis de pasillos y la prueba de la rueda. El [Cementerio](https://www.definitivguide.com/docs/PoE2/Act%201/Cemetery%20of%20the%20Eternals) admite varias posiciones de los recintos. Los rótulos medidos tienen prioridad sobre la orientación general.
- [Otras guías y repositorios](fuentes-cartografia.md#otras-fuentes-y-procedencia) aportan objetivos y relaciones. No se contabiliza de nuevo el material de Exile-UI que otros proyectos redistribuyen. Las referencias de interfaz se tratan en [análisis del visor](analisis-overlay.md). V y VI conservan los esquemas de misión y el análisis común de caminos visibles. No hay un banco de láminas equivalente para esos actos en esta revisión.

## Protección frente a rumbos invertidos y paredes

1. El [comparador](../src/tab-pattern.js) busca coincidencias de la zona usando distancias de variación total sobre ambas distribuciones. Comprueba giros de cuarto de vuelta y reflejos. El origen debe estar medido en esta vista. Una puerta aislada junto al icono de viaje puede servir como referencia de forma, nunca como destino sin identificar. Si compiten sectores, una ocultación parcial puede explicar otra orientación o la masa visible no respalda el eje, descarta el eje. Un patrón solo puede ordenar alternativas visibles.
2. Una observación anterior de exploración es útil si los contornos de la misma visita encajan mejor que los desplazamientos de control. Se compara cada extremo con la posición anterior trasladada al dibujo actual. Entre 45 y 450 píxeles TAB de desplazamiento se descartan opciones que regresan claramente hacia esa posición. Se permite que el primer paso se aparte del objetivo para rodear una pared. Las peticiones de regreso y las marcas visibles tienen su propio cálculo. El visor descarta la referencia al cambiar de contexto o caducar. No se guarda un historial de rumbos.
3. Ante una puerta identificada, si las rejillas solo proponen dos direcciones contiguas y discrepan al salir de una esquina, el [motor](../src/tab-route.js) prueba las dos órdenes. Exige una única secuencia viable en 3, 4, 5 y 6 píxeles por celda. Comprueba espacio para retrasar el giro, un segundo tramo de al menos 32 píxeles por eje recorrido y reducción de coste hasta esa puerta en ambas etapas. Sin camino en una rejilla, conserva solo la marca. Se respetan muros, regiones tapadas, bordes y diagonales cerradas.
4. La [previsión](../src/tab-trail.js) comprueba que las flechas redondeadas se puedan concatenar desde un mismo punto de giro en todas las rejillas. Se corta ante un tramo que no encaja. No se extrapola fuera del contorno ni se ejecutan entradas en el juego.

## Resultado medido y límites

| Mismas 16 imágenes con TAB, sin historial | v6.3 | v6.4 |
|---|---:|---:|
| Primer tramo con flecha | 11 | 13 |
| Con al menos un giro posterior | 5 | 7 |
| Con dos o tres posteriores | 4 | 4 |
| Llegada sin movimiento | 1 | 1 |
| Posición sin paso hacia el objetivo | 4 | 2 |

Las dos recuperaciones son **dos recortes del mismo cruce** del Cementerio. El cambio procede del análisis de la esquina, sin necesidad de usar una orientación aprendida. En las otras capturas con flecha se conserva el primer paso. La Tumba y el Mausoleo tienen una vista cada uno con portal sin un nuevo paso demostrado hacia el jefe. La presencia de un portal no marca una misión completada. Ninguna de las 16 vistas demuestra por sí misma una elección diferente por el catálogo. En una bifurcación sintética de la Mina con dos controles, el extremo superior gana al más cercano hacia abajo. El control de la Cantera conserva su propia elección.

Se comprobó el tramo inmediato contra la máscara original y se inyectaron por separado paredes y exclusiones en las 13 direcciones. En los 26 controles se retiró la dirección bloqueada. En los dos recortes de esquina se hicieron además ocho ensayos bloqueando la primera o segunda etapa. Se conserva solo la marca. Estas comprobaciones no detectan una pared que el extractor original no haya visto.

El [ensayo por exclusión](../tools/validate-patterns.mjs) retira cada lámina con un punto único antes de consultar el resto. Prueba el sector del punto desde la referencia, no la flecha que seguiría el personaje. La coincidencia exacta y el sector contiguo se cuentan por separado. Los sectores son de 45°.

| Diseño | Exacto | A 45° | A 90° o más | Sin eje |
|---|---:|---:|---:|---:|
| Lámina completa, 48 pruebas | 12 | 5 | 0 | 31 |
| Un sector con 80 % menos de tinta, 384 pruebas | 89 | 37 | 0 | 258 |
| Dos sectores vecinos con 60 % menos, 384 pruebas | 88 | 39 | 0 | 257 |

En el primer prototipo de esta revisión, al atenuar un sector se obtenían 102 coincidencias, 56 sectores contiguos, cinco desviaciones de 90°, una de 135° y 220 abstenciones. El filtro posterior penaliza ambigüedad por ocultación y comprueba la dirección del conjunto de paredes. Se eligió durante el desarrollo con estos datos. Las perturbaciones de una misma lámina están relacionadas. No son instancias reservadas ni una estimación de acierto en partida.

## Contraste del 24-12-2026

Las comprobaciones anteriores contaban lecturas con flecha. Estas miden si la flecha acerca al destino. La brújula de la v6.5 no ha cambiado.

**Capturas.** 30 vistas TAB de desarrollo. Cruz reconocida en 29, flecha en 19. En 11 de las 19 el destino ya se veía en el mapa. En las cinco vistas a pantalla completa anteriores a ver el destino no hubo ninguna. El catálogo reconoció la forma en 2 y no decidió ninguna.

**Simulación.** 1.092 cruces en 93 láminas de 39 zonas, con lectura perfecta de muros y el personaje siempre en el camino correcto.

| Respuesta de la v6.4 | Cruces | |
|---|---:|---:|
| Sin flecha | 688 | 63 % |
| Acerca al destino | 252 | 23 % |
| Se desvía | 47 | 4 % |
| Sentido opuesto | 103 | 9 % |
| Pared | 2 | 0 % |

**Recorrido completo.** En 62 láminas, distancia recorrida desde la entrada frente al camino más corto, en mediana.

| Criterio en cada cruce | Distancia |
|---|---:|
| Abertura sin explorar más cercana, el actual | × 3,30 |
| Abertura que más aleja de la entrada | × 2,38 |
| Destino conocido | × 1,40 |

**Causa.** Sin rótulo a la vista, el motor no tiene destino y sigue la abertura más cercana. De cada lámina se guardaron 16 proporciones de tinta y una distancia. Se perdieron el contorno, los caminos, las puertas y los jefes, que son lo que indica hacia dónde ir. Promediar la dirección de los otros ejemplos de la zona tampoco basta (× 3,44). El rumbo entre entrada y destino se repite dentro de 45° en 47 de 85 casos.

**Láminas y mapas reales.** Ningún mapa guardado del jugador coincide con una lámina de su zona. Cementerio, Tumba, Mausoleo, Cantera y Mina quedan entre 0,32 y 0,48 de muros explicados, igual que con láminas de zonas ajenas. Un mapa repetido daría más de 0,80. La coincidencia de la Mina Mawdun que se anotó aquí era casual.

## Motor nuevo en alpha.4

El [explorador](../src/tab-explore.js) trabaja con una sola rejilla de 3 px. Calcula lo que cuesta andar a cada tramo de la línea azul y elige el que más se aleja del terreno ya recorrido, con el camino contando el triple que la distancia ganada. Un peso menor hacía que dos salidas lejanas se turnaran y la flecha mandara de un lado al contrario. Los huecos cerrados quedan para el final. El centro de lo recorrido hace de entrada, porque en las láminas da el mismo resultado y no necesita rótulo.

| 1.092 cruces en 93 láminas | v6.5 | alpha.4 | alpha.5 |
|---|---:|---:|---:|
| Acerca al destino | 23 % | 76 % | 78 % |
| Se desvía | 4 % | 9 % | 9 % |
| Sentido opuesto | 9 % | 8 % | 6 % |
| Pared | 0 % | 3 % | 4 % |
| Sin flecha | 63 % | 3 % | 3 % |

En 30 capturas reales hay flecha en 28 y una más está ya en el destino. Antes, 19. Se descartó la línea azul de más de 155 px, que es la normal en zonas abiertas, y se exigía un rótulo a la vista.

### Correcciones de alpha.5

- **Salidas cerradas que no lo estaban.** La línea azul real tiene huecos y el terreno recorrido se cuela por ellos. Con suelo a ambos lados, el motor tomaba la salida por un hueco entre dos paseos y la dejaba para el final. En las capturas pasaba con 82 de las 86 marcadas así.
- **Borde ancho.** En terreno abierto el borde rodea al personaje a la misma distancia. Se elegía el primer punto de la rejilla, sin más motivo. Ahora, entre los que cuestan hasta 30 px más que el más cercano, gana el que más se aleja de lo recorrido.

**Repetir la medida.** `node tools/measure.mjs`, en medio minuto. Necesita las láminas locales de `python tools/sheets.py`. Recorre cada lámina por el camino bueno, la dibuja como TAB hasta ese punto y juzga la flecha contra el mapa entero. Usa pasillos de 29 px, la anchura habitual en las capturas, y con ellos alpha.5 acerca al destino en el 83 % de 1.269 cruces y se opone en el 6 %. Sabiendo de antemano la salida buena se quedaría en el 87 %, así que elegir mejor la salida ya da poco.

**Lo que no mejora.** El recorrido completo sigue en unas 2,8 veces el más corto, igual que alpha.4. Solo conocer el destino lo baja a 1,4.

**Láminas como mapa.** Usar los otros ejemplos de la zona para adivinar el destino no mejora la exploración. Solo sirven si el mapa es uno de ellos. [tab-sheet.js](../src/tab-sheet.js) busca espejo, escala y posición, y solo habla con el 80 % de los muros explicados y 15 puntos sobre el siguiente. Con recorridos simulados reconoce el mapa en el 48 % de los casos tras 300 px, el 74 % tras 500 y el 92 % tras 800. Sin la lámina correcta se equivoca en 5 de 72, 8 de 68 y 4 de 64, casi siempre con otra de la misma serie que comparte el principio. Con el mapa reconocido, el primer tramo es bueno en el 90 % de los casos y ninguno se opone. En 22 zonas la fuente da pistas para elegir entre variantes conocidas.

### Precisión de las láminas

Comprobación del 24-12-2026. El jugador solo acepta publicarlas si son precisas. **No se ha podido demostrar, así que no entran en el repositorio.**

- **Son anteriores a los últimos cambios.** Las de Path of Exile 2 no se tocan [desde el 9-5-2026](https://github.com/Lailloken/Exile-UI/commits/main/img/GUI/act-decoder/zones%202). La 0.5.0 salió el 29-5-2026 y sus [notas](https://www.pathofexile.com/forum/view-thread/3932540) dicen, en el apartado de la campaña, que algunas áreas se acortaron. No nombran cuáles. El [manual de Exile-UI](https://github.com/Lailloken/Exile-UI/wiki/Act%E2%80%90Decoder) avisa de que las ligas nuevas a veces traen diseños nuevos.
- **La mayoría son ejemplos.** De las 58 zonas que usa AEON, 34 solo tienen láminas naranjas, que el manual llama ejemplos no concluyentes.
- **No coinciden con las capturas.** Siete vistas de las cinco zonas capturadas, en las ocho orientaciones posibles. La mejor lámina de la zona explica entre el 42 y el 70 % de los muros. La mejor de otra zona, entre el 50 y el 79 %. La ajena gana en seis vistas y empata en la otra.
- **Mausoleo.** Sus láminas no son un contorno. Son una cuadrícula que relaciona la sala de entrada con la del jefe. La regla se cumple en la única partida capturada.

**Límite encontrado.** El manual dice que los mapas pueden salir girados. [tab-sheet.js](../src/tab-sheet.js) solo prueba espejos, y un giro de 90° en el juego no es un espejo en pantalla. Una lámina buena pero girada no se reconocería. No se ha ampliado porque aún no hay láminas demostradas.

**Efecto en la medida.** `tools/measure.mjs` simula los cruces sobre estas mismas láminas. El tipo de mapa es el del juego, pero el terreno es anterior a la 0.5. El porcentaje sirve para comparar versiones del motor. El de la partida solo lo dará la partida.

**Validación de campo pendiente.** En un cruce natural, observar la zona, el objetivo, si el primer giro tiene paso y si el siguiente lleva hacia la rama esperada. Separar pared, retroceso, giro anunciado demasiado tarde y falta de señal. El recuento de flechas mide disponibilidad. Solo el recorrido real contrasta su utilidad.
