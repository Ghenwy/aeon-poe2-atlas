# Bitácora de AEON PoE2 · Atlas

Decisiones y sesiones del proyecto completo, en orden cronológico. Los bloqueos se conservan y su solución se anota en una entrada posterior. El detalle técnico de la aplicación está en la [bitácora de PathFinder](pathfinder/bitacora.md).

## 24-12-2026 · Una sola carpeta

**Decisión.** Reunir en una carpeta la aplicación, las guías y los filtros, que estaban repartidos. Una carpeta por pieza y las copias antiguas aparte.

**Comprobado.** 114 pruebas del motor de PathFinder y 827 casos del filtro de Bruja, sin fallos tras el traslado.

## 24-12-2026 · Guías y portal

**Decisión.** El proyecto se especializa en builds de invocaciones, de cualquier clase. El portal será la entrada a las guías y a PathFinder.

**Avances.** Las rutas de Bruja pasaban por pasivas exclusivas del Oráculo. Se recalculan desde el punto 44 con el árbol 1.0.1. Primer mockup del portal, con renders propios.

**Pendiente.** Recorrer las rutas en partida y sustituir los datos de ejemplo del portal.

## 24-12-2026 · Preparar el repositorio central

**Objetivo.** Que el repositorio público, que solo contenía PathFinder, pase a ser el centro del proyecto sin publicar nada privado.

**Punto de partida.** GitHub se quedó en la alpha.3 del 16-12-2026. La demo ocupa la raíz de la web. No hay etiquetas, versiones publicadas ni protección en `main`. El trabajo de la v6 a la v6.5, las guías, los filtros y el portal solo existían en local.

**Decisiones.**

- El proyecto se llama **AEON PoE2 · Atlas** y el repositorio, `aeon-poe2-atlas`. PathFinder queda dentro como una de sus piezas.
- El historial de PathFinder se conserva y la aplicación pasa a `pathfinder/`. Las guías, los filtros y el portal entran con sus propios commits.
- Cada pieza lleva su versión. La siguiente de PathFinder es la 0.1.0-alpha.4, porque su hoja de ruta reserva el 0.2 para cuando se acepte el primer hito. Los números v1 a v6.5 son ensayos internos de la brújula.
- La web se monta con un script y se publica con GitHub Actions. Hasta que el portal esté listo, la raíz es una portada sencilla con dos entradas, Guías y PathFinder.
- Control de privacidad antes de cada subida. Lee los commits enteros, porque borrar un dato en otro commit no lo saca del historial.

**Comprobado.**

- Los 44 commits públicos no contienen credenciales, rutas ni correos. Dos documentos de PathFinder citan el modelo del equipo de pruebas y se corrigen en la próxima versión.
- Ensayo de la unión en una copia aparte. Las carpetas quedan idénticas a las originales y pasan las 114 pruebas del motor y los 827 casos del filtro. La web montada, incluido el sitio de guías por clases que aún se está escribiendo, abre sus 23 páginas sin errores, enlaces rotos ni peticiones externas.
- Sin `.gitattributes`, un clon en Windows cambiaba los filtros y su huella SHA-256 dejaba de coincidir. Corregido y repetido.

**Sin comprobar.** Los flujos de GitHub Actions con la nueva estructura. Se verán en la propuesta de cambios.

## 24-12-2026 · El proyecto se publica

**Decisión.** Ghenwy aprueba el nombre y la publicación, con la condición de que no salga nada privado. El repositorio `aeon-poe2-pathfinder` pasa a ser `aeon-poe2-atlas`. La dirección antigua del repositorio redirige. La de la web deja de abrir.

**Comprobado antes de subir.**

- Cero hallazgos del control en todos los archivos y en cada commit. Segunda búsqueda con otras reglas y lectura a ojo de la lista completa y de los textos nuevos.
- El control aprende a reconocer la cookie de sesión del juego.
- 195 pruebas de Node, 827 casos del filtro, seis recorridos de navegador de PathFinder, 426 enlaces de la documentación y todas las páginas de la web.

**Comprobado después de subir.**

- Los 79 archivos de la web publicada son idénticos a los preparados.
- `main` rechaza una subida directa. Exige propuesta de cambios y el control de privacidad en verde.
- Se borran las cinco ramas ya unidas. `gh-pages` se conserva, aunque la web ya no sale de ella.
- PathFinder estrena etiquetas: `pathfinder-v0.1.0-alpha.3` y `pathfinder-v0.1.0-alpha.4`.

**Se queda fuera.** Las láminas de Exile-UI, las capturas, los ejecutables y los datos descargados. La guía del Duelista de sangrado está en el repositorio, pero no en la web.

**Lo que ya era público.** Dos documentos citaban el modelo del equipo de pruebas. Se han corregido, aunque siguen en el historial desde el 16-12-2026. No permite identificar a nadie y no compensa rehacer el historial.

**Siguiente paso.** Encender el portal cuando tenga los datos definitivos, pasar los filtros a NeverSink 1.0.3 y probar en partida la brújula nueva.

## 24-12-2026 · Runas por su daño y filtros para invocadores

**Decisión.** Las runas, los ídolos y los núcleos se recomiendan por lo que suben el daño del ejército en el simulador, no por su texto. Se prueba una copia de cada uno sobre el equipo final sin engarzar.

**Qué ha cambiado.**

- Los ídolos de daño con órdenes salen de los consejos: rinden menos de un tercio que el Ídolo del primate.
- A los compañeros les conviene el Ídolo del adulador. El Chamán lo aprovecha con todo su ejército y sube al tercer puesto del índice.
- Los filtros parten de NeverSink 1.0.3. Hay tres nuevos, uno por tipo de build, y un script los genera desde el original para que la próxima versión sea cambiar una carpeta.

**Comprobado.** Pasan las pruebas del proyecto, los casos del filtro de Bruja y el control de privacidad. Las reglas propias de Bruja y Duelista son las mismas que en la 1.0.1a.

**Sin comprobar.** Nadie ha cargado todavía estos filtros ni los archivos `.build` en el juego.

**Siguiente paso.** Las guías repiten demasiado el mismo ejército de no muertos. Toca una build por cada tipo de invocación: bestias, manadas, espíritus, enjambres, genios y verisium.

## 24-12-2026 · Bestiario y objetos del portal

La [guía visual](portal/guia-visual.html#coleccion) añade doce fichas. Once estrenan arte y el pirómano aprovecha sus seis poses. En total son 55 WebP nuevos, con dos tomas de luz por modelo, retratos, láminas y una tira de aleteo. El [taller](portal/herramientas/3d/LEEME.md) puede recuperar el esqueleto y repetir una sola ficha.

**Comprobado.** En una copia se reconstruyó el cetro desde las mallas. Al comparar los 97 WebP de la legión y el índice de medidas, todos coincidieron byte a byte. También coincidieron tras empaquetar el conjunto desde los renders. Chromium pasó las cuatro páginas a tres anchos con movimiento normal y reducido. El inventario de las 14 builds cuenta 11 de 28 tropas con lámina y retrato, antes había 4.

**Pendiente.** Contrastar las siluetas jugando, medir la fluidez en un equipo con gráfica y conectar los retratos al generador de guías. El portal sigue en maqueta y las cantidades del grupo son ilustrativas.

**Siguiente tanda de arte.** Bruto, Clérigo, Tirador y Mago de tormentas. Cada uno aparece en diez planes. Para actualizar el orden, ejecuta `node portal/herramientas/cobertura.cjs`.

## 24-12-2026 · La Bruja a fondo

**Decisión.** Se va clase a clase, cada una por su propio camino, y manda lo que matan los esbirros mientras solo caminas. Una clase que no sirve para llevar un ejército no se publica. Empieza la Bruja.

**Qué ha cambiado.**

- El simulador mide el ejército entero en dos situaciones: andando contra un raro y usándolo todo contra un jefe. Cuenta lo que unas tropas le hacen al enemigo para otras: armadura rota, electrocución, fuego, maldiciones y golpe de gracia.
- Nueve ejércitos. Ocho comparten árbol: frente a uno a medida pierden menos de un 1 % en la nota que junta daño y aguante.
- Cada ejército se ha calculado con cinco formas de ascender. La mejor Infernalista lleva un sabueso y la Voluntad de Beidat, no dos pactos. Con espectros, el Liche empata.
- El hilo de los combos aportó los zombis que no mueren y dos fallos del modelo: las calaveras que nadie sacaba y el aumento de Domar bestia. Está en [COMBOS](guias/COMBOS.md).
- Salen nueve builds de clases sin estudiar. Casi todas repetían sus esqueletos y espectros.

**Comprobado.** Pasan 209 pruebas, los casos del filtro y el control de privacidad. Diez búsquedas del árbol llegan prácticamente a la misma nota. Al mover nuestras estimaciones, los espectros siguen en cabeza y los esqueletos se barajan entre ellos: una diferencia de menos de 10 puntos es un empate. Las páginas se han visto en PC y en móvil.

**Sin comprobar.** Nada de esto se ha jugado. Lo que más conviene mirar en partida: si los zombis siguen al cambiar de zona, cuántas calaveras mantiene el Magus y si un Mago de tormentas electrocuta a un jefe final.

**Siguiente paso.** El Druida, con lobos, hombres lobo y hienas. Después, el Caminante espiritual y la Exploradora.

## 24-12-2026 · El portal abre la web

**Decisión.** La portada responde a siete preguntas, desde qué personaje jugar hasta qué te dejas atrás, y dice cuáles se pueden resolver ya. Las páginas de clase y de ejército son las de las guías, con el aspecto del portal. Las maquetas de la Bruja y de Legión de fuego se retiran, porque repetían con datos de ejemplo lo que las guías ya calculan.

**Qué ha cambiado.**

- La portada lee los ejércitos de `guias/datos/atlas.js`. Nadie copia cifras a mano, y una prueba falla si el portal y las guías dejan de coincidir.
- Se puede pasar revista a los nueve ejércitos, mover el Espíritu, compararlos por daño, ver el árbol 1.0.1 por clases, descargar los filtros y leer lo que falta por recoger en PathFinder.
- El bestiario tiene página propia. Las direcciones que ya no existen llevan a la portada o al índice de guías.
- Cada pieza enlaza a las demás por su carpeta del repositorio. Todo abre con doble clic y el montaje lo adapta al publicar. Desaparecen `--con-portal` y la portada provisional.
- Corregida la ficha del pirómano: el Muro de fuego lo lanza el Magus demonio.
- A los archivos `.build` de Bruja les faltaba la gema del espectro y al de la Cazadora, Domar bestia. El generador descartaba sin avisar una gema que no encontraba. Ahora se detiene, y una prueba compara cada ficha con su archivo.
- La revisión automática de la propuesta de cambios encontró dos cuentas mal. Una tropa que no cabía sumaba al bono de Congregación de las demás: «Los que no mueren» baja un 5 % en campaña y sigue primero, pero Hueste impía queda a 9 puntos, un empate. El Ídolo del adulador contaba como caos en vez de como un elemento, que los jefes resisten: el Ídolo del primate pasa delante.

**Comprobado.** Pasan 219 pruebas de Node, los casos del filtro de Bruja y los seis recorridos de navegador de PathFinder. El panel da los mismos esbirros que las guías en los nueve ejércitos y sus tres etapas. Chromium abre el portal, las guías y PathFinder a tres anchos, con y sin movimiento, sin errores ni desbordes. Con gráfica, la escena va a 60 fotogramas por segundo en PC y a tamaño de móvil.

**Sin comprobar.** La fluidez en un móvil de verdad. El juego ha cargado `bruja-tormenta.build` sin dar error, en la versión que aún no llevaba el espectro, y falta ver cómo queda en pantalla. Los filtros nuevos siguen sin cargarse.

**Comprobado después de subir.** Los 207 archivos publicados son idénticos a los preparados. En la web ya publicada, una mejora marcada en PathFinder aparece en la portada, los filtros se descargan, y las direcciones antiguas y las que no existen llevan a donde deben. El portal estrena la etiqueta `portal-v0.1.0` y PathFinder, `pathfinder-v0.1.0-alpha.5`.

**Siguiente paso.** Dar figura a las seis tropas que salen como llamas. Bruto, Clérigo y Mago de tormentas aparecen en nueve builds cada uno. Después, Desgarrador, Tirador y zombi.

## 24-12-2026 · El Druida a fondo

**Decisión.** El Druida va solo con animales, aunque las guías publicadas de Chamán lleven esqueletos y Guardias vaal. Los animales se capturan como espectros, sin límite, y los acompaña la Manada de lobos. La Ofrenda de dolor pide un esqueleto: queda como truco opcional y no entra en sus números.

**Qué ha cambiado.**

- Lo que hace bueno al Druida es el Chamán: cinco huecos de vial vacíos son 200 de Espíritu, un 27 % del daño del Hormiguero. Su furia, repartida con la unción Furia dominante, otro 15 %.
- La primera elección fue el Emboscador del risco, el animal que más pega por Espíritu según los datos. La wiki de espectros de Truditoru avisa de que pasa demasiado tiempo esquivando. Lo sustituyen las dos Hormigas picadoras.
- Un ejército con una especie de cada habría ganado gracias a Congregación. Se descartó: el juego cuenta todos los espectros como un solo tipo, según dos hilos del foro oficial y Path of Building.
- El Oráculo se calculó con el radio de Realidades entrelazadas del 1.0.1, muy grande. El texto en español todavía dice mediano. Queda un 15 % por detrás del Chamán.
- La electrocución dejó de contarse como permanente, también en la Bruja. La probabilidad depende del daño de rayo total frente al umbral de un monstruo de su nivel.
- Los costes de los espectros son los que ha medido en el juego la wiki de espectros. Los índices de campaña se miden ya sobre el mejor de todas las clases, como los otros dos.

**Comprobado.** El daño base de 28 de los 36 espectros que alguien midió en el juego en la 0.5 coincide con el nuestro a menos de un 3 %. Seis búsquedas del árbol del Chamán llegan a la misma nota.

**Sin comprobar.** Nada se ha jugado. Lo que más conviene mirar: si las hormigas del acto 6 se pueden capturar sin problema, cómo se mueven alrededor de un jefe y si la furia sube el daño en la ficha al ungir Furia dominante.

**Siguiente paso.** El Caminante espiritual, con la Cazadora. Después, la Exploradora. En el portal faltan las figuras de la hormiga, la hiena centauro y el jabalí.

## 24-12-2026 · Asistencias, Espíritu y atributos

**Por qué.** Ghenwy, jugando Legión vaal, vio cosas que no cuadraban: Golpe de gracia II en campaña y mucho Espíritu sin decir de dónde sale. Tenía razón en las dos, y el repaso sacó una tercera: nadie había contado los atributos.

**Qué ha cambiado.**

- La etapa de campaña se paraba en el nivel 45, pero usaba asistencias de nivel 4 y 5, gemas de nivel 14, que piden nivel 58, y 70 de Espíritu de misiones, cuando ahí son 60. Ahora cada etapa usa solo lo que cae hasta ahí, y el archivo del juego marca cada asistencia por niveles.
- Cada asistencia engarzada pide 5 de su atributo, y se suman todas. Con el consejo anterior, todo a Inteligencia, solo cabía una roja y una verde. Las listas se han vuelto a optimizar con ese coste: al final cada ejército pega lo mismo que antes, 4 puntos arriba o abajo, y Legión vaal pide 45 de Fuerza en lugar de 95.
- Chober Chaber a una mano triplica su requisito: 300 de Inteligencia. Se queda para el final, con el Timbre de trinchera como alternativa.
- Electrocución dobla el tiempo que el Mago de tormentas tiene electrocutado al enemigo. La lleva el 91 % de quien juega con él y no estaba en nuestras listas.

**Una lección.** El 76 % de los Infernalistas con enjambre le pone Frenesí voraz, y por eso estuvo a punto de volver a la guía. El historial de la gema en poe2db lo descarta: funcionaba por un fallo que arregló el 1.0.1. Que lo lleve mucha gente no prueba que sirva.

**Comprobado.** Las pruebas miran que ninguna asistencia salga antes de poder tallarse, que nunca haya más de las que caben y que las fuentes de Espíritu sumen el total.

**Sin comprobar.** Si el juego marca bien las asistencias por niveles en el planificador, y si deja poner Deliberación a la Guardia vaal: los datos dicen que sí, pero no hemos visto a nadie que la lleve.

**Siguiente paso.** La Cazadora, con El gorila y El zoo ya calculados en una rama aparte. Falta adaptarla a estas etapas y rehacer su página de espectros, los objetos y el filtro de bestias.

## 24-12-2026 · Cierre del día: la web al día

**Decisión.** Ghenwy pide arreglar lo que haya, subirlo y sacar versión nueva de la web. Sale el Druida junto con la corrección de asistencias, Espíritu y atributos. La Cazadora nueva se queda en su rama local hasta terminarla, y en la web sigue la anterior con las correcciones generales.

**Qué ha cambiado además.**

- La portada dice de qué clase es cada ejército. Con dos clases ya no se deducía del nombre.
- La figura de la Bruja salía en la cabecera del Druida, porque la regla valía para cualquier clase con tabla de ejércitos. Ahora es solo suya.
- Cuatro comprobaciones salían en rojo en las etiquetas de versión. No fallaba el código: cada etiqueta repetía todas las pruebas y GitHub canceló las de macOS por falta de máquina. Las etiquetas ya no las lanzan.

**Pendiente.** Terminar la Cazadora, dar figura a las nueve tropas que salen como llamas y al Druida, y probar en partida ejércitos, filtros y brújula.

## 26-12-2026 · La Cazadora a fondo

**Decisión.** Su camino son las bestias domadas, con el Caminante espiritual. Son dos ejércitos y no más: hemos probado en cada sitio todas las bestias que se pueden domar, y siempre gana el mismo gorila. Lo que cambia es si va con una escolta corta o con todas las clases de compañero a la vez.

**Qué ha cambiado.**

- El cálculo aprende tres cosas: el golpe crítico de los esbirros, las auras que conserva una bestia al domarla y que, desde la 1.0, quien más pega aprovecha mejor el daño de tu maza.
- El gorila acierta un 15 % de críticos cuando casi todos aciertan un 5 %. Con Críticos adicionales y la gema Supercrítico, más de la mitad de sus golpes son críticos.
- Las tres clases de gorila son el mismo animal. El Sargento cuadrila, jefe de la Ciudad vaal, reserva menos que Zekoa, que es el que lleva el 84 % de los jugadores.
- Mientras subes, el Enjambre voraz y las hormigas van sin asistencias de Fuerza. Domar pide 74 de Destreza y el enjambre, 74 de Inteligencia: no quedaba de dónde sacar más. Cuesta un 4 % de daño.
- Corregido un fallo que ya estaba publicado: la tabla de bestias daba a los gorilas el doble de daño, por sumar dos veces el mismo golpe, y a varios que lanzan hechizos, también alrededor del doble.

**Comprobado.** Cuatro búsquedas del árbol, cada una desde un punto distinto, llegan a la misma nota. Las cifras de los textos se han vuelto a calcular una a una con las etapas del 24.

**Sin comprobar.** Nada se ha jugado. Lo que más conviene mirar: cuánto tiempo pasa disparando el recipiente de espíritu, si las bestias grandes se estorban alrededor de un jefe y si el planificador del juego entiende varias bestias con la misma gema.

**Siguiente paso.** La Exploradora. En el portal faltan las figuras del gorila, el oso y la hiena centauro.

## 26-12-2026 · Tu próximo punto

**Decisión.** Una página que responda a «¿cómo distribuyo mis puntos?» con el personaje de quien pregunta, y con lo mínimo que hacer a mano. No es otro árbol para planear: de eso ya hay. Esta sabe lo que llevas puesto y da un paso cada vez.

**Qué hemos descubierto.** El cliente 1.0 escribe en `Client.txt` cada pasiva que se pone o se quita, con el identificador de los datos oficiales, y cada subida de nivel. De un personaje real salieron todas sus pasivas, sin escribir nada. PathFinder ya lee ese archivo, así que puede seguir el árbol en directo con el mismo lector.

**Cómo está hecho.**

- Usa el motor de las guías tal cual, empaquetado para el navegador. Quien sigue la ruta de la guía recibe la misma ruta. Solo se busca otra para quien se salió.
- Devolver puntos se propone si cada uno rinde al menos un 0,5 % al final. En cuatro personajes de prueba, buscar siete veces más tiempo mejoró como mucho un 2 % lo que la página encuentra en unos segundos.
- La página no puede enviar nada: se lo impide su propia política, y las pruebas lo vigilan.
- El archivo hay que elegirlo cada vez. Chrome y Edge no dejan guardar el permiso para `Archivos de programa`, donde Steam instala el juego. Lo automático del todo tiene que venir de PathFinder.

**Comprobado.** El motor da las mismas cuentas en el navegador que en las guías, con todos los ejércitos. Cada reparto se puede comprar punto a punto. La página entera, usada a 360, 820 y 1440 píxeles en Chromium.

**Sin comprobar.** Ningún reparto se ha jugado, ni se ha cargado en el juego un archivo personalizado. Tampoco en Firefox, en Safari ni en un teléfono de verdad.

**Siguiente paso.** Que PathFinder use el lector y siga el árbol sin tocar nada.

## 26-12-2026 · Una sola cara

**Decisión.** Ghenwy ve cada parte bien por separado y el conjunto como una chaqueta de retales. Pide una guía visual común de verdad, una sola herramienta y excelencia en luces, partículas, sombras y capas. La identidad aprobada el 24 es la base y no se rediseña: se extiende.

**Qué ha cambiado.**

- Colores, letra y piezas salen de un archivo, `portal/css/aeon.css`. Las hojas de las guías y de PathFinder solo colocan lo suyo. Había tres copias de la cabecera, cuatro paletas parecidas y dos juegos de fuentes.
- La luz la pone `portal/js/aeon.js`. El muro lleva tallado el árbol oficial y la profundidad de la nave se calcula con las mismas medidas del taller de Blender, sin renders nuevos ni descargas.
- La aguja de la brújula se recorta de la ilustración y gira sobre una esfera limpia. El primer intento giraba el disco entero y emborronaba el borde.
- Encima del juego manda la lectura: sin texturas, luces ni animación. La aplicación arranca con las luces apagadas.

**Comprobado.** Las 15 páginas a 320, 360 y 768 px, sin desbordes. Cinco de ellas, a ojo, con las luces apagadas o sin movimiento. Las pruebas de Node, las del portal a tres anchos y siete recorridos de PathFinder en navegador. Unas 60 imágenes por segundo en el PC de desarrollo, con el juego abierto.

**Sin comprobar.** La aplicación de Windows compilada con el aspecto nuevo, un equipo con gráfica modesta y un móvil de verdad.

**Siguiente paso.** Dar figura al resto de tropas y a los personajes de cada clase. Cada una aparece sola en las guías en cuanto tiene render.

**Después de publicarlo.** Ghenwy prefiere las luces encendidas de fábrica. En la web ya lo estaban. En la aplicación las habíamos apagado para no quitarle gráfica al juego: ahora abre encendida, pero solo dibuja mientras la ventana tiene el foco, y el modo compacto va sin luces.

## 26-12-2026 · Un cetro que hace acertar más

**De dónde sale.** Estudiando a la Exploradora. Una de sus ascendencias, la Tiradora, marca sola y cada marca gastada deja al enemigo con debilidad crítica: todo el que le pega acierta más críticos, esbirros incluidos. Buscando quién más la da apareció Malicia, el aura del Cetro de augurio, que no aparece con ningún coste de Espíritu.

**Qué ha cambiado.**

- El cálculo suma un 1 % de crítico por cada acumulación: ocho en campaña, nueve en mapas y diez al final, que es el tope del juego. Cuenta con Duración prolongada en el aura.
- Los cuatro ejércitos del Druida y El gorila cambian el Cetro temporal por el de augurio. El zoo solo lo lleva en campaña, porque después va con la Efigie de Sylvan.
- La Bruja no cambia. Al final gana entre un 4 y un 8 % andando, pero pierde los dos guerreros y le falta un hueco de gema para tallarlos: queda como mejora opcional.
- El truco para jefes ya no pide otro cetro. Un esqueleto tallado cuesta entre 13 y 22 de Espíritu, y con la Ofrenda de dolor son alrededor de un 40 % más contra jefes.
- El árbol del Druida se ha buscado otra vez y coge pasivas de daño crítico. El de la Cazadora, tras tres búsquedas nuevas, sigue siendo el mejor.
- Los `.build` nombran cada pasiva con el identificador del árbol base. Antes, las que cambian según la clase llevaban el suyo propio: el juego lo acepta, pero no es el del nodo.

**Comprobado.** Los textos de Malicia y de la debilidad crítica, en poe2db y en los datos de Path of Building. Ahí consta también que un crítico de esbirro pega el doble.

**Sin comprobar.** En partida, que la debilidad se mantiene en diez acumulaciones contra un jefe. Y que el planificador marca ahora las primeras pasivas de la Bruja.

## 26-12-2026 · Qué objetos necesito

**Decisión.** Una sola fuente para todo lo que tiene que ver con objetos. Las piezas de cada guía y el equipo de referencia del cálculo se juntan en `guias/herramientas/lista-equipo.cjs`, y de ahí salen la lista de cada guía, el texto que enseña el juego en el inventario y el filtro de cada clase. Antes iban por separado y a mano, y se contradecían.

**Qué ha cambiado.**

- Las piezas de una guía van en orden de lo que se nota no llevarlas. El porcentaje sale de quitar esa pieza y volver a calcular el ejército en esa etapa. Lo que el equipo de referencia no cuenta todavía, como el casco en campaña, se mide con el modificador que ya puede salir a ese nivel.
- El nivel de objeto de cada modificador, la base de cada único y lo que hace cada engarce salen de Path of Building. Los precios, de poe.ninja, con su liga y su fecha.
- Un filtro por clase sustituye a los tres de invocador. Se basa en NeverSink 1.0.3a, la versión que corresponde al último arreglo del 1.0.1.
- Los dos filtros personales también se generan. Con NeverSink 1.0.3 salen idénticos a los que había, byte a byte, así que se pueden pasar a cualquier versión nueva sin rehacerlos.
- El Cetro de augurio del Druida y de la Cazadora entra solo: su lista descuenta Malicia si no lo llevas, y los filtros lo señalan.

**Fallos encontrados.** El filtro del Escudero buscaba Restricción de hierro en su base anterior a la 1.0. Los tres filtros tapaban el aviso de NeverSink en runas de hasta 17 orbes divinos. El Druida contaba dos Runas de liderazgo en mapas, en un arma con un engarce. Y un `datos/res/` atrasado devolvía el Druida a su árbol anterior sin avisar: ahora `genera-web.cjs` lo dice.

**Comprobado.** Un simulador del filtro completo: todo lo que pide cada guía cae en su regla, y ninguna regla nuestra esconde ni apaga algo que NeverSink enseña. Cada hueco del inventario tiene texto en todos los niveles, sin saltos. Las páginas, en escritorio y en móvil.

**Sin comprobar.** Ningún filtro nuevo se ha cargado en el juego. Tampoco se ha visto cómo enseña el planificador varias piezas en el mismo hueco según el nivel.

**Siguiente paso.** Cargar un filtro en el juego. Después, si conviene, publicarlos en la web oficial de Path of Exile 2, donde se siguen y se actualizan solos.

## 26-12-2026 · La Exploradora

**Decisión.** Tiene guía, con un solo ejército y sin arco. Su invocación propia sí es de arco: Periferia saca enjambres azmerianos, y con los guantes Atadura solemne la cadena se alimenta sola. Se midió con cariño y no llega: el mejor ejército con arco hace un 40 % de lo que hace con cetro y mazo. Lo que la distingue de verdad es la Rastreadora, que compra también desde el inicio de la Hechicera, tiene seis puntos de más y no se frena con nada.

**Qué se probó.** Trece ejércitos: con Periferia, con Granizo de viuda y Lluvia de espinas, con hormigas, avispas, hienas, lobos, rhoa y bestias domadas, con las dos ascendencias y los dos caminos de la Rastreadora.

| Ejército | Comparado con La marabunta |
|---|---|
| La marabunta por el Camino del guerrero | 96 |
| La marabunta con la Tiradora | 78 |
| Lobos, saqueador domado y hormigas | 85 |
| Lobos y avispas | 73 |
| Granizo de viuda y Lluvia de espinas | 39 |
| Periferia, con o sin La calamidad en camino | entre 20 y 30 |

**A tener en cuenta.** Hasta la primera ascendencia no se puede comprar en la zona de la Hechicera, que es por donde empieza la ruta. La guía manda subir con el arco y devolver los puntos ese día. Los puntos de cada etapa son 66, 91 y 116, porque los seis de la ascendencia ya se tienen en campaña.

**Sin comprobar.** Nada se ha jugado. El ejército es el del Hormiguero del Druida, así que lo que se vea en uno vale para el otro.

**Siguiente paso.** La Hechicera y sus tres genios.

## 26-12-2026 · La Hechicera

**Decisión.** Tiene guía, con dos ejércitos y una sola ascendencia, la Discípula de Varashta. Es la única de la clase que trae invocaciones suyas: tres genios que no gastan Espíritu, no pueden morir y solo actúan cuando se lo mandas. De los tres se queda Kelari. Su Engaño, encadenado, hace por dos puntos más del doble que la mejor orden de los otros dos. Al lado van los insectos del enjambre, La plaga, o los elementales, Arena y sangre.

**Qué se probó.** Doce ejércitos, con uno y con tres genios. Los que siguen llevan ya el árbol y el equipo definitivos.

| Ejército | Comparado con La plaga |
|---|---|
| Guardias vaal | 120 |
| Arena y sangre | 97 |
| La plaga sin genio, que es lo que tienen las otras dos ascendencias | 85 |
| Chamanes serpiente | 65 |
| Escarabajos adornados | 56 |
| Serpientes del clan | 54 |

Las Guardias vaal ganan y no entran: son el ejército de la Bruja. La guía lo dice y explica cómo ponérselas.

**Lo que casi nadie juega.** Las botas Picada de escarabajo, rehechas en la 1.0, sacan escarabajos solas y se alimentan de los cadáveres. Pierden contra los Huesos de Ullr, así que son una opción con su precio puesto.

**Cambios en el simulador.** Una tropa que solo obedece órdenes suma la parte de ellas que le das: en campaña, la mitad, porque la cadena se corta. Destrucción controlada deja sin críticos a quien la lleva, y antes no se descontaba. Cada tropa puede traer su propio daño crítico.

**A tener en cuenta.** Casi nueve de cada diez que mandan a Kelari llevan Inoculación al caos. La ruta no pasa por ella: la guía dice a cuántos puntos queda y qué cuesta. Los porcentajes de uso de esta clase son del 26-12-2026; los de las demás, del 24.

**Sin comprobar.** Nada se ha jugado. Lo primero que hay que mirar es si la cadena de Engaño aguanta con las pasivas de recuperación, y si el Elemental de sangre se puede capturar como cuenta la wiki de espectros.

**Siguiente paso.** El Guerrero, con piedras vivientes y espíritus ancestrales.

## 26-12-2026 · La joya perdida en el tiempo

**Decisión.** Un Zafiro perdido en el tiempo entra en las guías donde gana a una joya rara por más de punto y medio. Son catorce. En el hueco pegado a los nodos de esbirros de la Bruja abarca tres notables y siete pequeñas: por eso rinde de un 4 a un 11 %, según el ejército. En la Cazadora no compensa, porque sus ocho huecos abarcan poco y sus joyas llevan daño crítico.

**Cómo se cuenta.** Con lo mejor que puede traer: 2 % de daño por cada pasiva pequeña, y 2 % de velocidad y 12 % de daño crítico por cada notable. Los nodos de atributo no cuentan. La 1.0 recortó los radios un 30 %, y el cálculo ya lo lleva. El radio grande quita un 25 % a las pequeñas que abarca, así que solo compensa en el segundo hueco.

**No entra en el equipo de referencia.** Las notas sobre 100 no cambian: es una mejora aparte, como la Exigencia del Soberano pálido.

**Sin comprobar.** El precio. Son joyas raras y poe.ninja no las tasa.

## 26-12-2026 · Cada tropa con su cuerpo

**Decisión.** Las once tropas que salían como llamas y el Druida tienen figura propia, con el estilo aprobado el 24-12-2026. En la portada manda la clase del ejército si ya tiene personaje, y si no, la Bruja.

**Qué ha cambiado.**

- El taller tiene dos piezas nuevas. `esbirro.py` lleva las manos y los pies del esqueleto a donde se le diga, y `bestia.py` hace la piel, el pelo y los cuernos de un animal. Con ellas, cada receta ocupa unas cien líneas.
- `rig.py` pone la articulación de la cadera junto a la rodilla. No se ha tocado, porque movería las figuras ya publicadas: `esbirro.py` la recoloca.
- `coleccion.py --grafica` calcula con la tarjeta de vídeo. Una pose pasa de varios minutos a medio.
- Una tropa numerosa dejaba sin sitio en la escena a las que van solas: el texto decía «1 clérigo» y no se veía. Ahora cogen sitio antes de que la primera llene la nave.
- Cada etapa se forma con la tropa que la encabeza. En la campaña del Muro de brutos salen delante los desgarradores.

**Comprobado.** Los dieciocho ejércitos en sus tres etapas, las veintitrés fichas con todas sus poses, y 60 cuadros por segundo a 1080p con tarjeta de vídeo.

**Sin comprobar.** Un teléfono de verdad.

**Queda.** Tres llamas: el recipiente de espíritu, el elemental de sangre y el genio de arena. Y los personajes de las demás clases.

## 26-12-2026 · La calidad que solo tiene el Legionario gemita

**Qué estaba mal.** Dos guías de la Bruja contaban efectos de calidad que una Bruja no puede tener: las tres bombas del Pirómano y los cuatro zombis de más. En poe2db salen junto a los normales, pero llevan la marca «Alternate quality: Advanced Thaumaturgy», una pasiva del Legionario gemita. Path of Building los guarda aparte, en `altQualityStats`. El hilo de los combos ya tenía apuntado el límite bueno, 10 zombis.

**Cuánto cambia.** Legión de fuego pierde un 26 % andando y un 16 % contra jefes; El aquelarre, un 15 y un 9 %; Los que no mueren, un 14 y un 16 %. En campaña los zombis siguen por delante de cualquier ejército de esqueletos, pero ya no de las Guardias vaal. El árbol común de la Bruja no cambia.

**Lo que compensa.** Con Disparo múltiple II, el Pirómano sí tira tres bombas. Entra como quinta asistencia, en lugar de Armamento elemental II.

**Para que no se repita.** Una prueba compara lo que contamos por la calidad de cada tropa con los datos del juego.

## 26-12-2026 · Firefox, Safari y el móvil

**De dónde sale.** Nadie había abierto la web fuera de Chrome. Ghenwy autorizó descargar Firefox 141 y WebKit 26, el motor de Safari, en la carpeta de herramientas.

**Qué se encontró.**

- En Safari, los retratos de la tabla de ejércitos crecían hasta tapar el texto. La imagen ya no cuenta para el alto de su marco.
- En Firefox la portada iba a 15 fotogramas por segundo. Tardaba 38 milisegundos en dibujar el ejército con el procesador, y la máscara que funde la escena con el muro obligaba a recomponerlo todo cada vez.
- En una pantalla de 180 Hz se dibujaba 180 veces por segundo.

**Decisión.** El ejército se dibuja con WebGL. Son las mismas órdenes que en 2D, así que quien añada una figura no nota la diferencia, y sin gráfica se vuelve al 2D. Cada lienzo se funde solo. Ningún bucle pasa de 60 dibujos por segundo, y en reposo van a 30. Un equipo lento baja la resolución y luego deja la luz quieta en unos ocho segundos.

**Figuras medianas.** `img/legion/media` guarda cada figura a mitad de tamaño. Las usan el móvil y las pantallas de hasta 1080p. Las escribe `empaqueta.py`.

**Comprobado.** Las posiciones de todos los elementos de nueve páginas en los dos motores, comparadas con Chrome a 390 y 1440 píxeles. Y todos los botones de esas páginas en Firefox.

**Comprobado después.** El optimizador entero en los dos motores y a tres anchos, con personajes inventados. PathFinder: el Atlas, «¿Qué me dejo atrás?» y las mejoras.

**La memoria.** Al pasar de una página a otra, el navegador guarda las anteriores con su gráfica: 24 páginas ocupaban 1,8 GB. Ahora cada una la suelta al salir y se vuelve a cargar si regresas. Se queda en 0,2.

**Sin comprobar.** Un iPhone de verdad, y Firefox con la gráfica del equipo. Sin ventana, Firefox 141 se cierra de vez en cuando al cambiar de página muy deprisa con las luces encendidas, unas decenas de páginas después. Con las luces apagadas no ha pasado.

## 26-12-2026 · El optimizador, recorrido como un jugador nuevo

**Qué se ha mirado.** Los veinte ejércitos, con la Hechicera que aún no está publicada, del primer punto al último: 2.466 situaciones. Y 147 personajes que no siguen la guía: quien va a por el notable más cercano, quien reparte al azar y quien llevaba otro ejército de su clase.

**Qué se ha encontrado.** Todo lo que aconseja se puede comprar en ese momento, salvo a la Exploradora antes de ascender. Pero en 92 de los 147 mandaba devolver pasivas que luego hacía poner otra vez: las daba por perdidas en cuanto se quedaban sin camino.

**Decisión.** El cambio se da en orden: devolver lo que sobra, poner el camino nuevo, devolver el viejo y poner el resto. Con 20 puntos o menos no siempre llega para el camino nuevo, y entonces sale mejor empezar otra vez: a ese nivel cuesta poco oro.

**Sin comprobar.** El precio en oro de cada punto devuelto y si el juego deja encadenar los cuatro pasos sin cerrar el árbol.

## 26-12-2026 · El Mercenario, con dos ascendencias

**Decisión.** Granaderos para las dos. Las Guardias vaal ya eran de la Bruja, pero sus dos granadas son gemas del Mercenario y piden ballesta en los datos: aquí son lo suyo. Tres de cada cuatro Legionarios gemita lanzan Granada de aceite con sus manos.

**Lo que salió al medir.** Íbamos a por el Estratega, la compañía de un capitán, y ganó el Legionario gemita. Con el mismo ejército:

| Ascendencia | Sobre 100 |
|---|---|
| Legionario gemita | 100 |
| Estratega | 85 |
| Cazador de brujas | 63 |

Dos niveles más para lo que pide Inteligencia y un 26 % de eficiencia de reserva para el espectro valen más que el estandarte y la artillería, que solo cuentan contra jefes. Los dos ejércitos comparten árbol: el que se buscó para el Legionario le sienta mejor al Estratega que los suyos.

**Otros soldados, comparados con los granaderos.** Degolladores azak, 65; Soldados de terracota, 55; Cazadores orok, 52; Lanceros azak, 51; Soldados desenterrados, 49; Arbalesteros levantados y Soldados del crepúsculo, 40; Lanzadoras de jabalina faridun, 38; Guerreros ancestrales, 37; Ejecutores vaal, 35; Oficiales del crepúsculo, 31. La Manada de lobos no mueve la cuenta más de un 3 %.

**Cambios en el simulador.** El Estandarte de guerra cuenta el tiempo que está plantado, con lo que alargan sus asistencias y sus pasivas. No es una habilidad de esbirros, así que la eficiencia de reserva de esbirros no le llega. La escuadra de artillería entra como tropa que solo obedece órdenes.

**A tener en cuenta.** El inicio del Mercenario está a 31 nodos de atributo de la primera pasiva de esbirros. Por eso la guía manda subir con la ballesta hasta la segunda ascendencia. El estandarte se deja a nivel 4, porque lo que da no crece con el nivel. Los porcentajes de uso son del 26-12-2026.

**Sin comprobar.** Nada se ha jugado. Lo primero que hay que mirar: cuántas granadas dan de verdad al mismo enemigo.

**Siguiente paso.** El Guerrero. Primer vistazo: su arma viviente sola pega muy poco, y sus piedras y espíritus ancestrales piden atacar o plantar tótems sin parar. Hay que buscarle tropa.

## 26-12-2026 · Las últimas llamas

**Qué se ha hecho.** Kelari, el elemental de sangre, el recipiente de espíritu y el estandarte de guerra tienen figura. De las tropas que usan las guías solo falta la escuadra de artillería del Mercenario.

**Decisiones.** El elemental parte del esqueleto de siempre con sangre por encima, porque el primer intento, hecho solo de bolas, parecía de plástico. Del recipiente no hay una forma única en el juego: toma la del guiverno, que es lo que engarza nuestra guía, y lleva dentro la vasija que le da nombre. El estandarte lleva el astro de AEON, no un escudo del juego.

**A tener en cuenta.** El recipiente es translúcido y todo vetas. Con la calidad de los demás pesaría seis veces más, así que `empaqueta.py` lo comprime más.

**Queda.** Quién manda los ejércitos de las demás clases: hoy, salvo el Druida, los encabeza la Bruja.

## 26-12-2026 · La Hechicera y el Mercenario

**Qué se ha hecho.** Los dos encabezan ya sus ejércitos. `carne.py` funde los músculos sobre el esqueleto de siempre y sirve para cualquier personaje. La arena del genio está ahora en `arena.py`, porque la usan dos figuras.

**Decisiones.** Cada uno lleva a la vista de dónde sale su ejército. La Hechicera, la arena de la Discípula de Varashta, que le sube en espiral hasta un disco encendido. El Mercenario, una ristra de granadas con una mecha prendida, que es lo que lanzan sus soldados. Los dos con luz de brasa, para que no se confundan con el alma de la Bruja.

**Queda.** La Cazadora y la Exploradora. Hasta entonces, en la portada las sustituye la Bruja.

## 26-12-2026 · Descargar PathFinder

**Decisión.** El programa de Windows se reparte como versión de GitHub, en un ZIP sin instalador, y la web enlaza siempre la última. Lo compila GitHub desde `main`, porque un ejecutable hecho en casa lleva dentro las carpetas de ese PC.

**Qué se queda fuera de la primera versión.**

- La brújula. Copia la pantalla al pulsar una tecla, el permiso del jugador era para probarla en su PC y el motor nuevo no se ha visto acertar en una partida.
- El precio de un objeto. poe.ninja pide que los programas de escritorio consulten sus datos a través de un servidor propio. Los cambios de monedas salen de una API pública de GGG que funciona sin cuenta, así que esa parte podría entrar antes.
- Los dibujos de mapas de Exile-UI, como hasta ahora.

**Qué ha cambiado.** `pathfinder/tools/package.mjs` prepara, compila y monta el ZIP con las licencias de todo lo que lleva dentro. Se para si se cuela una de esas tres cosas o si el programa nombra una carpeta del PC. El flujo **Programa de Windows** hace lo mismo con cada etiqueta y deja un borrador. El botón **Solo brújula** ya no sale donde no hay brújula.

**Comprobado.** En un PC con Windows 11, con el ZIP recién extraído y un registro inventado: arranca, sigue las zonas, marca lo que demuestra, dice la siguiente pasiva y se acuerda al volver a abrir. No abre conexiones a internet, no necesita librerías aparte y Microsoft Defender no encuentra nada. Al abrirlo como recién descargado, Windows dice que «protegió su PC» y deja seguir con «Más información» y «Ejecutar de todas formas».

**Sin comprobar.** Windows 10, el Control inteligente de aplicaciones encendido y, jugando, casi todo.

**Siguiente paso.** La brújula, cuando se la vea acertar en una partida.

## 26-12-2026 · El Guerrero, de barro

**Decisión.** Soldados de terracota para las dos guías. Son de piedra, lentos y duros, como el propio Titán, y se capturan en el acto 2. Es la única clase en la que contamos que el jugador pega: contra jefes, un golpe cada dos segundos en mapas y uno cada cuatro al final.

**Lo que salió al medir.** El mismo ejército, el mismo árbol y las tres ascendencias:

| Ascendencia | Sobre 100 |
|---|---|
| Titán | 100 |
| Herrero de Kitava | 91 |
| Adalid de guerra | 81 |

El árbol que se buscó para el Adalid les sienta igual o mejor a los otros dos que los suyos. El Herrero se queda con guía propia porque se equipa de otra manera: armadura normal, 30 % más de Espíritu y resistencias en la ascendencia. Conserva el identificador de la guía vieja, `guerrero-herrero`, para no romper enlaces ni filtros.

**Otras tropas, comparadas con los soldados de terracota.** Kinarhas y Gólems de pantano, un 5 % menos; Gólems escurridizos, un 8; Soldados desenterrados, un 12; Gárgolas, un 25; Guerreros ancestrales, un 31; Caballeros de la muerte, un 32; Goliats, un 37. Los Elementales de sangre hacen un 19 % más y las Hormigas del acto 6, un 38, pero son de la Hechicera y del Druida.

**Cambios en el simulador.** El arma viviente ya no usa la tabla de daño de los monstruos: copia tu maza, y al final suma alrededor de un 1 %. El Estandarte de guerra admite más gloria por el equipo y pedir menos. Las pasivas que exigen haber golpeado hace poco solo cuentan contra jefes. Forma descomunal no sube los nodos de atributo. La tabla de ascendencias mezclaba las que comparten árbol: solo afectaba a esta clase y no llegó a publicarse.

**A tener en cuenta.** La primera pasiva de esbirros está a 13 puntos del inicio. El estandarte y el grito se dejan a nivel bajo, porque lo que dan no crece con el nivel.

**Sin comprobar.** Nada se ha jugado. El coste del soldado, 36 de Espíritu, es una estimación.

## 26-12-2026 · El estandarte para todos, y las marcas de sangre

**De dónde sale.** Al calcular el estandarte del Guerrero se vio que casi todas las guías llevan una maza en la mano, así que cualquiera puede cargarlo.

**Decisión.** Entra en cada clase como truco opcional, con su cifra, y no en los índices. Las guías siguen midiendo lo mismo: lo que hacen los esbirros y lo que tú lanzas con las gemas recomendadas. En las del Guerrero y en La compañía sí cuenta, porque es parte del ejército. El método lo dice.

**Cómo se calcula.** `conEstandarte`, en `equipo.cjs`, lo añade al ejército final. Cuatro aciertos cada diez segundos contra un único, 50 de gloria con Pasión de Daresso. `deja` dice qué dos gemas quita la Bruja, que no tiene huecos libres.

**Marcas de sangre.** Solo dos mueven la cuenta: la del anillo, de 5 a 10 % de eficiencia de reserva, y la del cinturón, un hueco de vial para el Chamán. La del cetro no cambia nada en nuestros ejércitos. La de la maza, que levanta rocas, compite con Chober Chaber y pierde.

**Sin comprobar.** Cuántas Explosiones fundidas acierta un personaje sin precisión, y qué cuestan los viales de sangre: poe.ninja no los lista.

## 26-12-2026 · Repaso de las guías publicadas

**Qué se ha mirado.** Los supuestos de los veintidós ejércitos, uno al lado de otro. Desde qué nivel se puede llevar cada gema y dónde vive cada monstruo, contra los datos del juego. Y si los atributos del árbol llegan a tiempo para cada paso de la campaña.

**Los supuestos son los mismos en todas.** Cambia lo que tiene que cambiar: el cetro, la ascendencia, la maldición y si llevan ofrenda, orden o estandarte.

**El fallo.** El reparto de los nodos de atributo cubría primero toda la Fuerza que piden las asistencias del acto 4. A los 26 puntos, hacia el nivel 22, el Guerrero tenía 75 de Fuerza y 17 de Inteligencia, y Vincular espectro pide 41. La Exploradora y la Cazadora también se quedaban cortas. Con la guía en la mano, el ejército no se podía montar el día que decía.

**Decisión.** `atributos.cjs` cubre antes los días que aprietan: el Enjambre voraz a nivel 10 y, el día del cambio de oficio, el Timbre, el cetro y las gemas que ya se pueden llevar. Cada clase dice cuándo cambia y si ese día devuelve sus puntos. El total de cada etapa no se mueve. El optimizador usa la misma cuenta.

**Una prueba nueva** comprueba que el día del cambio el árbol cubre el Timbre y Vincular espectro.

**Después, la campaña nivel a nivel.** `subida.cjs` repite la cuenta de campaña a los niveles 12, 16, 22, 26, 34, 38 y 45, con los puntos, las gemas, los engarces y el Espíritu que se tienen entonces. Un animal cuenta desde el nivel de la zona donde vive, según poe2db. Salieron cuatro cosas que las guías no decían:

- La Cazadora coge Relación de confianza en el punto 16. Desde ahí el enjambre reserva 38 y no cabe en los 30 del rey de las nieblas. Con Amanecer envolvente, sí.
- También le sobraban más de 140 de Espíritu entre el nivel 22 y el 34. El Emboscador del risco, el soldado de terracota y el Enjambre de plaga rinden parecido en ese hueco. Va el primero porque sale en la misma zona que su bestia. Sus nodos de atributo dan ahora los 41 de Inteligencia hacia el nivel 34, y no nunca.
- La Guardia vaal vive en zonas de nivel 43. Hasta entonces, tres guías de la Bruja van con Tiradores.
- Con Seguimiento gigantesco caben menos esbirros ese día. En la Bruja es el punto 40; en la Hechicera, el 39; en el Druida, el 52.

Cada guía enseña esa cuenta en la tabla «¿Vas bien?», y una prueba comprueba que acaba en el ejército de campaña.

**Y el precio.** La suma de la etapa final salía a 16 divinos, y 14 eran dos piezas: el Ídolo de Ralakesh, que da entre un 0 y un 6 % de daño, y la Mirada de Amanamu, que solo hace correr más. La Cazadora llevaba además en mapas la Majestad grabada: 17 divinos por un 5 %. Ahora es un lujo lo que cuesta un divino o más y medio, como poco, por cada 1 % de daño. Los lujos van aparte, no entran en la suma y ninguno sale antes del final. Sin ellos, un ejército terminado cuesta entre 1,4 y 2,2 divinos.

**Y el mazo del final.** La etapa terminada llevaba Chober Chaber a una mano, con Dedos de árbol. Así pide 300 de Inteligencia, y entre 214 y 238 tenían que salir del equipo. Un casco, una armadura, un amuleto, un anillo y el cetro, todos con la mejor tirada, dan unos 170. Y los Dedos de árbol gastan el sitio de unos guantes raros: no quedaban huecos para las resistencias.

- Lo que lleva la gente el 26-12-2026, según poe.ninja: 685 personajes con el Timbre y 240 con Chober. Entre los Infernalistas, 80 y 53.
- El Núcleo de alma de Atmohua, que pasa un 40 % de los requisitos a Fuerza, no lo arregla. Según los foros, la Inteligencia de Chober viene de un modificador y no se convierte.
- El vértice, un casco único que quita los requisitos del equipo, tampoco: cuesta los dos niveles del casco raro, y el ejército hace entre un 6 y un 12 % menos que con el Timbre.

**Decisión.** La referencia es el Timbre, con una Runa de liderazgo. Chober es la última mejora: entre un 9 y un 20 % más andando y entre un 4 y un 17 % contra jefes. Solo lo cuenta el Mercenario, que cruza más de treinta nodos de atributo y necesita unos 120 en el equipo. Con el Timbre y una sola runa, un ejército terminado cuesta entre 1,3 y 2,1 divinos. Los árboles no cambian: cinco búsquedas nuevas con ese equipo dan la misma nota.

**Sin comprobar.** Cuántos puntos de pasivas se tienen de verdad a cada nivel: contamos 26 en el 22 y 49 en el 38. Y si el juego apaga una gema o la deja entrar cuando una pasiva encarece la reserva.

## 26-12-2026 · Cada personaje, al frente de su ejército

**Qué se ha hecho.** La Cazadora, la Exploradora y el Guerrero tienen figura y encabezan sus ejércitos. También el soldado de terracota y la maza viviente. Como llama queda solo la escuadra de artillería del Mercenario.

**Decisiones.**

- Cada uno en el gesto por el que se le reconoce, aunque nuestras guías les pidan otra arma: la Cazadora alza la lanza y la Exploradora tensa el arco. El Guerrero grita con el mazo en las manos, que es lo que hace en su guía.
- La luz es la de su ejército: bestia, espectro y brasa.
- Los soldados de barro están huecos, con la luz del espectro dentro. Así se distinguen de cualquier otro a tamaño de escena.
- La maza viviente flota por encima de los soldados. A su altura no se veía.

**A tener en cuenta.** `guerrero` ya era el esqueleto. La receta del personaje es `titan.py` y su lámina, `lamina-titan.webp`, pero el modelo se llama `guerrero`, sin número, porque es lo que busca la escena. En `carne.py`, `rostro()` hace las caras: con `recio` pasan de finas a curtidas, y si se abre la mandíbula, gritan.

**Después, la artillería.** Tres arqueros, porque la gema dice que son una escuadra que dispara a la vez. Se viste uno y se copia. Van a la derecha y algo más grandes, para que se vean las flechas por encima de los granaderos.

**Y la página donde se elige clase.** Era la única entrada sin nadie, y sus tarjetas tenían media anchura vacía. Ahora salen los siete juntos (`data-lider="todos"`) y cada tarjeta enseña a su personaje. El texto de la entrada enumeraba las clases: sobra, están justo debajo.

## 26-12-2026 · Las dos figuras más antiguas y la entrada del bestiario

**Qué se ha hecho.** La Guardia vaal y el Guerrero esqueleto eran de la primera tanda, con cascos y hombreras a facetas, y son las que más salen: el Guerrero, en casi toda la Bruja; la Guardia, en los ejércitos más fuertes. Las dos tienen receta nueva, `vaal.py` y `rodelero.py`. `centinelas.py` se retira.

**Decisiones.**

- La Guardia vestía una coraza que no lleva en el juego. Allí va a pecho descubierto, con casco dorado en forma de fiera, penacho verdeazulado y paño con flecos. Se imita la silueta y el tono; las piezas y los dibujos son propios.
- Pinta de violeta solo su carga y los ojos. Con más luz violeta la piel se veía rosa.
- El Guerrero enseña las costillas por el lado de la espada. El otro lo tapa el escudo, así que ahí va el peto. En la rodela lleva la estrella de AEON.
- **La tropa principal se ve siempre delante**, aunque pelee de lejos. En un móvil solo caben los dos sitios junto a quien manda, y los ocupaban las de apoyo. Si hay sabueso, uno es suyo.
- Un Bruto que va solo y lejos del centro lleva la maza hacia dentro. Hacia fuera se salía de la pantalla.
- La entrada del bestiario era la última vacía. Ahora salen seis criaturas (`data-lider="tropa"`, en `GRUPOS`, de `legion.js`). Las reglas de las entradas con gente pasan de `guias/web/estilo.css` a `aeon.css`, porque ya las usan dos sitios.

**A tener en cuenta.** Las plumas son pelo: un cañón y unas ciento cincuenta barbas por pluma larga. El faldar busca con rayos el borde de los muslos, y por eso vale para cualquier postura. Las capturas con la gráfica simulada necesitan unos 25 segundos: antes, la tropa aún está saliendo del suelo.

## 26-12-2026 · Cómo aguantas tú

**De dónde sale.** Las guías decían cuánto mata tu ejército, y de por qué te mueres tú, casi nada.

**Lo que lleva la gente**, según poe.ninja el 26-12-2026, entre los que acaban de llegar al nivel 90. Mediana de vida y de escudo de energía: Infernalistas con guerreros, 2.039 y 5.000; Liches con guerreros, 1.452 y 5.772; Caminantes con Protector salvaje, 1.576 y 988. Los Titanes, Herreros, Gemita y Estrategas viven de la vida, entre 2.200 y 2.500. Convalecencia la llevan entre el 42 y el 75 % de quienes juegan Enjambre voraz con escudo.

**El fallo.** El buscador de árboles guarda una parte de la nota para tu defensa. En el Guerrero, el Mercenario y la Exploradora contaba armadura y evasión, que es lo que pide su inicio. Pero las pasivas de esbirros están al lado de las de escudo: la ruta ya pasaba junto a ellas y no las cogía.

**Decisión.** En `motor.cjs`, `DEFENSA` cuenta escudo de energía en todas las clases estudiadas menos en la Cazadora. Lo que cambia, con la ropa que se recomendaba antes y con la de ahora:

| | Ejército al final, andando y jefes | Mayor golpe físico que sobrevives a nivel 87 |
|---|---|---|
| Titán | Igual y −8 % | De 2.800 a 7.600 |
| Herrero | Igual y −7 % | De 2.600 a 5.200 |
| Mercenario | Igual | De 2.100 a 4.100 |
| Exploradora | −4 % | De 1.700 a 7.400 |
| Druida | Igual, y un 16 % más en campaña | De 5.800 a 6.600 |

- Varias semillas acaban en el mismo árbol en las cuatro clases. También se han vuelto a buscar los de las ascendencias con las que se comparan. El de la Hechicera da la misma nota y se queda.
- El de la Bruja ya contaba escudo. No se ha tocado: hay quien lo está siguiendo.
- La Cazadora se queda con su evasión. Con escudo, el ejército gana un 5 % al final, pero la ruta cruza unas veinte pasivas de atributos y entra en mapas un 20 % más floja.

**Cómo se monta.** `defensa.cjs` calcula la vida, el maná, lo que protege la ropa de cada nivel y lo que cuesta cada remedio. El texto es el bloque `defensa` de cada clase, en `textos/`. Los remedios van de lo que no quita ejército a lo que más quita.

**Comprobado.** A la Infernalista de nivel 87 le salen 4.900 de escudo con buena ropa, y la mediana a nivel 90 es de 5.000. Una prueba vigila esa cuenta, y que la ropa recomendada sea la que más aguanta con el árbol de cada clase.

**Sin comprobar.** El golpe corriente de un jefe es el que supone Path of Building. Los 500 de vida que contamos en el equipo son una suposición, la misma para cualquier ropa.

**A tener en cuenta.** En el Druida, la Exploradora, la Hechicera y el Guerrero, un segundo anillo raro del Génesis rinde un 2 o un 3 % más que el Anillo del agarre eterno, y no da daño a tus enemigos. La referencia sigue siendo el único, porque se compra hecho y es barato. Cada guía lo dice.

## 26-12-2026 · La web, en el móvil

**De dónde sale.** Se recorrieron enteras, a 390 píxeles, la portada, las clases, los objetos, el bestiario y el optimizador. En el PC no se notaba nada de esto.

**Decisiones.**

- El índice de las páginas largas va detrás de un botón, abajo y a mano del pulgar. Sale al pasar la entrada, para no tapar la escena.
- En la portada, las tres listas de «¿Quién pega más?» eran cuatro pantallas. Hasta 1.000 píxeles sale una, con el mismo selector que usa el panel. Se abre por Andando, que es el criterio de las guías.
- En el optimizador, el árbol se queda fijo arriba, pero al bajar se recogen los 104 píxeles donde estaba la cabecera, que ahí no baja contigo.

**Y dos posturas más.** `vaal.py` y `rodelero.py` admiten la 2. En `empaqueta.py`, `variantes` acepta ya varias por ficha.

**Pendiente.** En la página de objetos, las tablas de cuatro columnas quedan muy estrechas en el móvil.

## 26-12-2026 · A tu nivel

**De dónde sale.** Una guía ocupa más de veinte pantallas en el móvil, y quien está jugando solo necesita una: la de su nivel. Casi todo estaba ya calculado, pero repartido.

**Qué junta.** `a-tu-nivel.cjs` monta los datos y `paginas-nivel.cjs` la ficha. `web/guia.js` enseña lo que toca.

| En la ficha | De dónde sale |
|---|---|
| Qué toca | Los pasos de la campaña. En `textos/`, `porNivel` guarda ahora con cada uno el nivel en que toca. Se ven los dos últimos y el siguiente |
| Tu ejército | La cuenta de «¿Vas bien?», en los 64 niveles hasta mapas en lugar de siete, y las de mapas y del final. Solo sale una fila donde cambia algo |
| Tú | `defensa.cjs`, nivel a nivel, y el punto de la ruta |
| Qué llevar | La lista de objetos de cada etapa: las cuatro piezas que más daño dan de las que ya puedes ponerte, y la próxima |
| Tus gemas | Las gemas de la guía. Cuándo se lleva cada una sale de «Tu ejército»; cuántas asistencias caben y hasta de qué nivel caen, de `TRAMOS`, en `equipo.cjs` |

**Decisiones.**

- Tu nivel sale de lo que guardó el optimizador en tu navegador al leer el registro, si es de esa clase. Si después lo cambias a mano, manda lo tuyo. Nada sale del navegador.
- Hasta el día en que montas el ejército vas con tu arma y tus puntos: la ficha no enseña piezas ni defensa que todavía no te sirven.
- Sin JavaScript la ficha no sale. Todo lo que dice está también más abajo.
- La tropa lleva su retrato, menos la que solo hace el papel de otra hasta que llega la buena: saldría con la cara equivocada.
- Con el nivel se guarda también la guía. Quien vuelve a la portada se encuentra su ejército en la escena y «Seguir a nivel 22» donde antes ponía «Elegir ejército».

**Del 1 al 11 y del 46 al 64.** La primera versión empezaba en el 12 y saltaba del 45 al 65. A nivel 1 enseñaba un Enjambre voraz que aún no se puede tener, y en el 52 seguía con la tropa del acto 3 mientras el paso de al lado decía otra cosa. Desde el 52, `subida.cjs` suma al ejército de campaña lo que ya se puede llevar del de mapas, con la cuarta asistencia: está en `LUEGO`. Una prueba comprueba que ninguna tropa sale antes de tiempo y que todas llegan el mismo día que el paso que lo dice.

**El Espíritu de los jefes.** «¿Vas bien?» contaba los 30 de Ignagduk desde el 37, y su pantano es de nivel 40: en el 38 salían uno o dos esbirros de más. Los 40 del Corazón de la plaga llegan en el 58, no en el 55. Otra prueba compara esos niveles con las zonas de PathFinder.

**El Mago de tormentas, también en campaña.** Se puede tallar desde el 41 y lo decía el paso, pero la etapa de campaña de la Bruja no lo contaba. Contra un monstruo de nivel 45, uno solo electrocuta el 55 % del tiempo, y con la asistencia Electrocución, ocho de cada diez segundos. Los nueve ejércitos suben entre un 4 y un 14 %: el que menos, Legión vaal; los que más, los dos de Pirómanos. El que manda en campaña es el del Liche, así que el índice de las demás clases baja entre dos y cinco puntos sin que su daño cambie.

**La gema del espectro en el archivo del juego.** Es la misma para todas las criaturas de una guía. El `.build` llevaba siempre las asistencias de la última, también en los niveles de la primera. Ahora las coge de «Tus gemas», y una prueba compara las dos cosas nivel a nivel. La tropa que solo sirve hasta que llega la tuya sale en el juego justo esos niveles, y no hasta el 44.

**Del 1 al 21.** Seis clases empiezan sin ejército y la guía no decía con qué subir. Las habilidades salen de las guías de subida de la 1.0 de Maxroll y, para la Hechicera, de All Things How: la de Maxroll es de 2025. Lo que hace cada una y desde qué nivel se talla, de los datos del 1.0.1. Una prueba comprueba que ningún paso nombra una habilidad antes de tiempo.

**Sin comprobar.** Cuántos puntos de pasivas se tienen entre el 45 y el 87. Contamos los 24 de las misiones repartidos hasta el 87.

## 26-12-2026 · Que la web responda antes

**De dónde sale.** Medida como la primera visita de un móvil: 390 píxeles, procesador cuatro veces más lento y 4G corriente, con un navegador recién abierto cada vez. La guía de la Bruja pasaba 3,9 segundos sin responder.

| Página | Tiempo ocupada, antes | Ahora | Sale la escena, antes | Ahora |
|---|---|---|---|---|
| Portada | 2,1 s | 1,0 s | 4,5 s | 3,5 s |
| Bruja | 3,9 s | 1,9 s | 5,4 s | 4,2 s |
| Druida | 2,8 s | 0,8 s | 4,1 s | 2,7 s |
| Bestiario | 1,5 s | 0,5 s | 3,2 s | 2,1 s |

**Qué era.**

- La página colocaba los nueve ejércitos de la Bruja y `guia.js` escondía ocho al final. Ahora los esconde un guion de una línea justo detrás de ellos, en `paginas.cjs`.
- Preparar los programas de la gráfica paraba la página hasta un segundo. Se encargan todos y se pregunta si están, con `KHR_parallel_shader_compile`. El Firefox con el que se prueba, en Windows, no lo tiene y espera como antes.
- La letra se pide a la vez que los estilos. Lo añade `componer-web.mjs` a lo que se publica.

**Safari sin movimiento.** Con «Reducir movimiento», la escena se dibuja una sola vez. En la portada del móvil, más alta que la pantalla, WebKit perdía ese fotograma y quedaba el fondo negro. Ahora se guarda (`preserveDrawingBuffer`) cuando la escena está quieta.

**Sin comprobar.** Un teléfono de verdad. El fallo de Safari se ha visto y arreglado en el WebKit de Playwright para Windows, no en un iPhone.

## 26-12-2026 · Los mejores espectros y dónde encontrarlos

Ghenwy miró la web en su móvil: se ve muy bien, pero no encontraba qué monstruos convertir en espectros, cuáles son los mejores ni dónde están. Estaba en una tabla con los sitios en inglés, a la que no llevaba ninguna guía, y en una frase a mitad de cada ficha.

**De dónde sale cada cosa.**

| Qué | De dónde |
|---|---|
| El orden | Nuestro: daño base por punto de Espíritu, con 100 para la Guardia vaal. `espectros.cjs` |
| Los sitios | Los datos del juego que exporta Path of Building y la hoja de la wiki de espectros de Truditoru, que los ha capturado. Solo recomendamos los que salen en las dos |
| Nombre, acto y nivel de cada zona | La tabla del juego que usa PathFinder. Una prueba los compara |
| Cuánta gente lo lleva | poe.ninja, 124.032 personajes el 26-12-2026 |
| Cómo se comporta en partida | Las notas de quienes los han probado, en esa misma hoja. Resumidas, no copiadas |

**Decisiones.**

- Los que tienen un ataque sin datos, o cuyo daño depende de cuántos proyectiles acierten, van aparte y sin número. Son cinco, y entre ellos está el más usado: el Cosechador de plaga, con 1.455 personajes. Con lo que sí sabemos de él daría 15 sobre 100, y publicarlo sería engañar.
- Por qué lo llevan: Maxroll cambia la Guardia por el Cosechador desde el nivel 92, con un cinturón del Génesis que hace que los golpes salpiquen. Hasta entonces recomienda la Guardia, como nosotros.
- La Avispa robasangre, 879 personajes, y casi todos los 348 del Elemental de sangre no son de ejércitos: el 95 % los sacrifica para lanzar hechizos.
- El Excavador fervoroso salía el décimo y se inmola. El Emboscador del risco saldría el segundo y pasa más tiempo saltando que pegando. Están en «No te fíes de estos».
- Path of Building no trae los monstruos nuevos de los actos 5 y 6. Con los datos de la wiki, los 55 que faltaban no superan a los de la lista por su ataque normal. El Subordinado entra porque sus probadores lo tienen entre los diez mejores.
- Tu nivel lo pone `web/guia.js`: el último que diste en una guía o el del registro que leyó el optimizador. La página lo lee y no lo cambia.

**Sin comprobar.** Ninguna de estas capturas la hemos hecho nosotros. Los costes de la 1.0 de los espectros pequeños los ha medido la wiki, no hay lista oficial.

## 26-12-2026 · El Prisma de creencia y la cuarta ascendencia

**Prisma de creencia.** Lo llevan ejércitos de la clasificación y no estaba en las guías. Da de 1 a 3 niveles a una habilidad al azar, y solo cabe uno. `evalua.cjs` le da 2 a la tropa que más los agradece y le quita al ejército un zafiro raro, que es el hueco que ocupa.

| Ejércitos | Con +2 |
|---|---|
| De espectros | Entre un 11 y un 19 % más de daño |
| De zombis | Un 16 % |
| De brutos, desgarradores o tiradores | Entre un 6 y un 8 %: su daño se reparte más |
| De bestias domadas | Nada: el zafiro les da crítico a todas |

- La lista de habilidades que puede dar está en poe2db. Las que se tallan están todas; los Guerreros del cetro y lo que da una ascendencia, no. La primera cuenta se los daba también a los Guerreros.
- Con +3, los de espectros suben entre un 19 y un 30 %. Las guías dicen la cifra de +2.
- No sabemos lo que cuesta el que lleva los niveles que tú quieres. El precio que da poe.ninja es el del más barato de todos, así que no lo ponemos.

**La cuarta ascendencia.** La etapa de mapas cuenta con las cuatro, y «A tu nivel» la enseñaba desde el 65. La cuarta pide una barya de genio de nivel 75. De lo que cambia el tamaño del ejército, solo sale de ella Voluntad de Beidat, con unos 70 de Espíritu. `deMapas`, en `subida.cjs`, hace la misma cuenta sin ella hasta el 75. Las notas del ejército no cambian: salen de la campaña y del final.

**Sin comprobar.** El Prisma no lo hemos llevado. Que sus niveles se sumen a los del cetro y el amuleto lo dice su texto, y así lo cuenta Path of Building.

## 26-12-2026 · Espectros que ayudan

La lista solo ordenaba por daño. Se han buscado en los datos del juego todos los espectros que maldicen o dan algo a sus aliados, y en la hoja de la wiki los que sus probadores llaman de apoyo.

| Espectro | Qué hace | Decisión |
|---|---|---|
| Rompecostillas, de Villafrey | Un aura con una de tres maldiciones, al azar en cada zona. Sus datos: 60 % menos de daño, 30 % más lento, 30 % menos de resistencia al caos | Entra. 27 de Espíritu, una Guardia vaal |
| Entusiasta portaestandarte | Cura un 5 % de la vida por segundo. Lo dice la wiki: en los datos no sale. Lo llevan 95 personajes, más que ningún otro de apoyo | Entra, con su pega: el estandarte dura poco |
| Portador embalsamado vaal | Lo mismo con un 1 %, sin hacer nada | Se nombra en la ficha del anterior |
| Chamán serpiente | Un 30 % más de daño físico durante 4 de cada 6 segundos | Fuera: 84 de Espíritu, y contra un jefe la maldición hace la mitad |
| Oficial de la Orden del Crepúsculo | Da daño de rayo a los aliados cercanos | Fuera hasta saber cuánto: su efecto no está en los datos |

- Llevar un Rompecostillas cuesta entre un 2 y un 8 % del daño en campaña y en mapas, y hasta un 5 % al final. Sale de repetir las cuentas de los 22 ejércitos con uno puesto.
- En las cuentas, dos especies de espectro valen ahora por un solo tipo de esbirro, como en el juego. No cambia ningún ejército: ninguno llevaba dos.
- El consejo está solo en la Bruja. Un esqueleto no pega con los animales del Druida ni de la Cazadora.

**Sin comprobar.** No lo hemos llevado. Sus datos admiten tres maldiciones de más, y quien lo probó dice que varios juntos las suman; si convive con la del Magus, no lo sabemos.

## 26-12-2026 · Las guías, leídas como un jugador nuevo

Repaso de la guía de Legión vaal de principio a fin, buscando respuestas que no están donde uno las busca.

- Cada guía decía qué pasiva de ascendencia coger y no dónde se hace la prueba. Lo cuenta PathFinder, en sus mejoras permanentes. Ahora lo dice también la guía, y enlaza allí. Cada paso de «A tu nivel» que habla de una ascendencia lleva a esa sección.
- La etapa de mapas de la Bruja ponía «hacia el nivel 65» y contaba la cuarta ascendencia. Ahora dice las dos cosas.
- El cinturón del Árbol del Génesis es la segunda o la tercera pieza que más vale en mapas. De dónde sale lo decía una nota al pie de una tabla de Objetos. Ahora tiene su sección, con los pasos de la misión del juego y los nodos que publica poe2db, y cada guía enlaza a ella. De lo que vale, el +2 a esbirros es casi todo: sin él se pierde un 20 %, y sin la eficiencia, entre un 2 y un 6 %.
- El otro modificador que solo da Toque del pastor, daño colateral en los golpes, lo pide Maxroll para el final en sus cinco guías de ejércitos y no estaba en las nuestras. Va en el texto del cinturón de las clases cuerpo a cuerpo. No entra en las cuentas: miden el daño a un enemigo, y este no lo sube.
- La unción pide El sauce marchito, que se abre en mapas. Las cuentas ya lo tenían en cuenta: en campaña no la llevan. El texto no lo decía, y la ficha del amuleto de campaña mandaba llevarla.
- Al Druida se le pedía no ungir Furia dominante hasta la cuarta ascendencia, sin decirle qué ungir mientras. Señor de la guerra líder le da un 9 %.
- La página de espectros tenía la tabla de bestias para domar y no cómo se doma.

**Sin comprobar.** Ni el monasterio ni el sauce los hemos visto en partida. Los pasos son los textos de las dos misiones en los datos del juego. Dónde caen en el Atlas lo cuentan RaidDex y Game8.

## 27-12-2026 · Figuras para los espectros de la lista

Seis de las quince criaturas de la lista salían con una llama. Ya tienen figura cinco: Cosechador de plaga, Fanático de caos, Asesino orok, Arquera cultista y Cangrejo tropical, con dos poses cada una.

- Se miraron en la wiki de espectros, para la silueta y el color. La máscara de ciervo de la Arquera es interpretación nuestra: en las capturas no se le ve la cara.
- Siguen con la llama el Subordinado y los dos que ayudan, el Rompecostillas y el Entusiasta portaestandarte.
- Las recetas nuevas necesitaban el cuerpo, las plumas y la cenefa de la Guardia vaal. Han pasado de `vaal.py` a `carne.py` y `piezas.py`. La Guardia no cambia: los volúmenes de su cuerpo son los mismos en las tres poses, y en las dos que se han vuelto a renderizar la imagen se aparta 2 niveles de 255 como mucho, que es ruido de la gráfica.
- Un espectro que ninguna guía lleva dice su figura con `figura`, en `mejores-espectros.cjs`. Una tropa con la misma escena que otra y otro aspecto dice la de su retrato con `cara`, en `portal/js/ejercito.js`. Es el caso de la hormiga del acto 3.
- El recorrido del portal en Chromium se pasaba solo en el PC de desarrollo. Ahora lo pasa también GitHub en cada propuesta, a tres anchos.

**Sin comprobar.** Ninguna de las cinco se ha comparado con la criatura en partida, solo con capturas.

## 27-12-2026 · Escenas más ligeras

La entrada de la lista de espectros enseña nueve criaturas, una de cada, y bajaba las diecinueve poses que tienen entre todas. `traer()`, en `legion.js`, pide ahora tantas poses como unidades caben en la escena. Lo que se ve no cambia: con una unidad siempre salía la primera pose.

| Figuras y fondo de la escena, en un móvil de 390 px | Antes | Ahora |
|---|---|---|
| Lista de espectros | 1.253 KB | 662 KB |
| Portada | 1.095 KB | 797 KB |
| Bestiario | 865 KB | 688 KB |
| Guía de la Bruja | 645 KB | 553 KB |

El lanzador de las figuras se niega a arrancar en Windows con el juego abierto. Un render se lleva la gráfica entera, y se había colado uno durante una partida.

La portada carga uno a uno los guiones de PathFinder que usa. `left.js` empezó a necesitar `itineraries.js` para ordenar por acto, la portada no lo cargaba y perdía el aviso de lo que te dejas atrás. Lo cazó el recorrido en Chromium antes de publicarlo. Ahora hay además una prueba que lo mira sin navegador.

## 27-12-2026 · De qué gema sale cada habilidad

Las guías decían desde qué nivel se talla cada esbirro y no con qué. Hay dos gemas para las habilidades, la de habilidad y la de espíritu, y la que hace falta no se deduce: un espectro gasta Espíritu y sale de la de habilidad.

- poe2db reparte 291 gemas entre las dos. La regla que sale de ahí es exacta: las de grado 4, 8 y 14 son de la de espíritu, y las de grado impar, de la de habilidad. Lo calcula `sinTallar`, en `atributos.cjs`. La pestaña del panel no está en los datos y va escrita: si una guía usa una gema nueva, el generador pide la suya.
- El panel tiene diez pestañas, tantas como clases. Que se abre por la tuya, y que el Enjambre voraz está en la de la Bruja, lo cuenta Maxroll en sus guías del Druida y de la Hechicera.
- Las tres gemas de espíritu seguras de la campaña salen de las páginas de secretos de Maxroll, revisadas para la 1.0: el Rey de las nieblas, la Tumba dorada e Ignagduk. La Bruja necesita la primera a nivel 10, para el Enjambre voraz, y otra con la primera ascendencia, para los Espíritus encolerizados.
- Desde la 1.0, el Encapuchado devuelve sin tallar una gema ya tallada, a cambio de oro. Se pierden la calidad y los engarces abiertos.

Buscando más respuestas que faltaran, han salido otras dos.

- **La calidad de las gemas.** Las cuentas la ponen al 20 % y solo lo decía el método. En un espectro es un 20 % más de daño, y para el ejército entero, entre un 10 y un 15 %. `evalua.cjs` lo mide ahora por tropa, y la ficha lo dice si pasa de un 5 %. Los Desgarradores se quedan en un 4 %.
- **Dónde se compra.** Las guías daban precios sin decir el sitio. Los únicos, las raras y las joyas van al mercado; las runas, los ídolos, los orbes, las gemas y las asistencias de linaje, al intercambio de divisas. La lista del intercambio es la del 1.0 en poe2db. Ange y sus fechas los cuentan Maxroll y MGN.
- Cuatro piezas de las guías solo las suelta un jefe, según sus fichas: el Prisma de creencia, la Exigencia del Soberano pálido, la Efigie de Sylvan y el Guardián olvidado.

**Sin comprobar.** No hemos visto el panel de tallado en el juego: el nombre en español de cada pestaña es el que da poe2db. Las fuentes no coinciden en si el intercambio se abre antes del acto 4 en alguna ciudad, así que la guía dice lo seguro. Tampoco decimos cuánta calidad da cada prisma: en 2024 pasó de un 1 a un 5 %, y no hay nada escrito sobre la 1.0.

## 27-12-2026 · El Monje, que arde por los demás

**Decisión.** El Monje estaba descartado: solo invoca a su Protector. Pero el Acólito de Chayula deja llamas que dan daño, y en la 1.0 hay dos maneras de que les lleguen a los aliados: la Máscara hueca y Remanentes altruistas. Eso sí es un ejército, y es suyo. Lleva Guardias vaal, que entre lo que sabemos medir es lo que mejor las aprovecha.

**Lo que salió al medir.** El mismo ejército con las tres ascendencias:

| Ascendencia | Sobre 100 |
|---|---|
| Acólito de Chayula | 100 |
| Artista marcial | 52 |
| Invocador | 52 |

Cinco búsquedas del árbol, desde puntos distintos, llegan a la misma ruta. Las hormigas del acto 6 hacen algo más de una cuarta parte menos. Los demonios de la fisura, que solo salen en mapas, no llegan a la cuarta parte de una Guardia por el mismo Espíritu. Los Fanáticos de caos, los que pone Maxroll, se quedan sin número: su daño depende de cuántas chispas acierten.

**La máscara.** Las guías publicadas esperan a la asistencia del acto 5. Con el casco, el ejército arde desde la primera ascendencia. De los 16.356 Acólitos de la clasificación lo llevan 232, y ninguno con ejército.

**Cómo se cuentan las llamas.** Sale una cada 1,2 o 1,3 segundos, dura ocho y se acumulan hasta diez. Llegan al azar, así que las que hay encendidas de media salen de una distribución de Poisson cortada en diez. Recoger dos de cada tres, o tres de cada cuatro con más alcance, es una estimación. Es también lo que más mueve el resultado: recoger la mitad quita una cuarta parte del daño.

**Tensión de Hyrri.** Salió al mirar qué llevan los 561 personajes con Guardias vaal: tres de cada cuatro, Disparo múltiple II, y uno de cada cinco, esta. Lanza las mismas tres granadas y no les quita fuerza. Está ahora en los cinco ejércitos de granaderos y en «Qué mejora sube más».

**Fallos encontrados por el camino.**

- `elige`, en `equipo.cjs`, trataba como asistencias las habilidades que se engarzan dentro de otra. «A tu nivel» de la Cazadora se dejaba Aluvión de aceite.
- Todas las fichas de criaturas decían «Desde nivel 22», que es lo que pide Vincular espectro. Ahora dicen el nivel de la zona donde se captura.

**Descartado.** Desintegración marchitante hace que el marchitamiento suba también el daño de caos de los golpes. Con Presencia marchitante cuesta siete puntos y 30 de Espíritu: solo compensaría con las diez acumulaciones siempre puestas, y la gema mantiene unas siete.

**Sin comprobar.** Nada se ha jugado. No sabemos cuántas llamas se recogen de verdad, ni si las tropas que lanzan de lejos están siempre dentro de la presencia. Al Protector le ponemos los dos golpes de bastón que sabemos medir. La mitad de la gente le pone otros.

**Falta.** Las figuras del Monje y de su Protector.

## 27-12-2026 · Medidas de la web publicada

- El árbol de pasivas pesa 116 KB comprimido en la portada y 177 en cada guía. Se pensó en pedirlo solo al llegar a él. Medido en la web publicada con un móvil simulado, 4G y el procesador cuatro veces más lento, la primera figura se pide igual de pronto con él que sin él: 905 y 899 milisegundos en la portada. Se queda como está. En local salía medio segundo de diferencia porque el servidor de pruebas no comprime.
- La tira de la llama estaba a calidad 82. A 60, con 70 en la transparencia, se aparta un nivel de 255 de media y pesa casi la mitad.

## 27-12-2026 · Dónde está de verdad la Guardia vaal

Fuimos a buscarla en partida, con la lista delante, y no hubo manera de encontrarla. Tres fallos nuestros:

- **El sitio no era un camino.** «Utzaal, acto 3, nivel 43» no dice que Utzaal es el pasado de La ciudad sumergida, ni que se entra por el portal del tiempo que se abre tras el Templo de Kopec. Ahora cada zona lleva el suyo, en `CAMINO`, de `lugares.cjs`. Una prueba comprueba que nombra una puerta que PathFinder conoce.
- **La Biblioteca de Kamasa no se puede pisar.** Tiene monstruos en los datos del juego, y de ahí la sacamos. No está entre las zonas del acto 3 en poe2db, ni en las guías de campaña de Maxroll y de Overgear, ni en la tabla de PathFinder. Esa tabla decide ahora: una zona de la campaña que no esté en ella no se recomienda. La Bóveda Cuachic, que la wiki de espectros da como segundo sitio, era de los interludios, y la 1.0 los quitó.
- **El pasado se cierra.** Al derrotar a Doryani, el portal del campamento se apaga y el mapa solo enseña el presente. Se ha visto en partida. Epic Carry y PoE2 Atlas cuentan que el acceso vuelve al entrar en el acto 4, y Maxroll manda volver a Utzaal desde el acto 5.

**Sin comprobar.** Que el punto de ruta del acto 4 enseñe otra vez Utzaal, en la 1.0.1. En qué mapas sale la Guardia: los datos solo dicen que sale en mapas.

## 27-12-2026 · Barrido de gemas y objetos que no habíamos medido

Tensión de Hyrri se nos había pasado porque buscábamos la palabra «esbirro», y su texto no la trae. Repasamos lo demás sin ese filtro:

- **Gemas de linaje, las 87.** Solo queda una que compense: Lujuria de Arakaali, con un 8 % más por veneno y tope del 40 %. Con cinco venenos sube los 23 ejércitos entre un 5 y un 23 %; con uno se queda entre un 5 % menos y un 1 % más. El tope de venenos del juego habla de «tus» venenos, y no hemos encontrado si cada esbirro lleva el suyo. Está en `evalua.cjs`, en la gema y el hueco donde más cambia la cuenta. El Asedio de Vorana y el Deseo de Dialla también suben, y cuestan 35 y 125 orbes divinos.
- **Asistencias normales.** Las de granada, como Granadas adhesivas o Mecha larga, piden un tipo que Vincular espectro no tiene, y ninguno de los 560 personajes con Guardias vaal las lleva. Recuperación de enfriamiento no vale para esbirros. Explotar debilidad gasta la armadura rota con cada golpe: el enjambre tarda entre 0,6 y 1,2 segundos en volver a romper la de un jefe, y con varias Guardias pegando solo le llegaría a una de cada cuatro o de cada diez granadas.
- **Objetos únicos, 99 que no usábamos.** Medidos el Prototipo de Doryani, Matsya, Lluvia de espinas, la Máscara de tormenta de arena, tres joyas Gran espectro y El vigilante de la oscuridad. Ninguno mejora lo que hay. La Exigencia del Soberano pálido, que llevan cuatro de cada diez, ya estaba.
- **Defensa.** De esos 560, el 44 % lleva Sanguis Heroum, el 40 % Esperanza naciente y el 35 % Regalo de Arakaali. La ayuda del juego dice que el sangrado y el veneno se saltan el escudo de energía, y no lo contábamos en ninguna guía.

**De paso, dos fallos nuestros.** Al leer Legión vaal nivel a nivel, como quien la juega, a nivel 52 bajaba de seis Guardias a tres: llegaban a la vez el Clérigo y el Bruto, que en las demás guías de la Bruja compensan. En esta, con unidades que cuestan tanto, sin el Bruto son cinco y mata andando un 20 % más hasta el 57. Ahora lo espera a mapas, con `LUEGO` de `subida.cjs`. Quitando de uno en uno a cada acompañante, a quince niveles de las 23 guías, no sobra ningún otro. Y el oso de El gorila seguía cobrando empalamientos de cuando las hormigas no lo hacían: con Empalar, un 8,9 % más en mapas y un 5,2 % al final.

**Hormigas mientras tanto.** Quien termina el acto 3 sin capturar una Guardia se queda sin ella hasta volver a Utzaal, y la guía le decía que siguiera con Tiradores. La hormiga del acto 3 sale en el presente, cuesta 24 de Espíritu, tiene un 27 % más de vida que un Tirador y, según las cuentas, sube Legión vaal entre un 36 y un 52 % y Hueste impía entre un 58 y un 93. Es ahora la tropa de espera de las dos, con `HORMIGAS` de `subida.cjs`. El Emboscador del risco sale todavía mejor en el papel desde el nivel 22, y no se pone: en partida pasa más tiempo saltando que pegando.

**Y uno caro.** La Exigencia del Soberano pálido era la primera mejora de casi todas las guías, y se daba por hecho que llevabas las siete piezas con mejoras de esbirros que piden los esbirros gigantes. Path of Building cuenta una pieza si uno de sus modificadores lleva la etiqueta «minion», y ni los Huesos de Ullr ni el Anillo del agarre eterno la llevan: salen seis en las 23. Con seis da entre un 1 y un 5 %. La cuenta cambia ahora ese anillo por otro del Génesis. Una prueba cuenta las piezas de cada guía.

**Lealtad.** Cinco guías de esbirros de Maxroll la llevan en la Manada de lobos, y aquí solo salía en el Magus y en el Protector. Un 10 % de cada golpe que recibes lo pierde antes el compañero que la lleva. La guía de Maxroll para la Caminante dice que suma con cada compañero, y ya no: las notas de la 1.0 lo corrigen como un fallo, y ahora se reparten el mismo 10 %. `{lealtad}`, en `defensa.cjs`, elige al compañero con más vida entre los que casi no lo notan.

**Sin haber cruzado.** `subida()` admite ahora `sinCruzar`: la misma cuenta para quien no ha capturado la suya en Utzaal o en Aggorat, y sigue con la de espera hasta mapas. La hormiga que hace de Guardia lleva Frenesí voraz, Furia, Brutalidad y Congregación: de las 495 combinaciones de cuatro, es la mejor en Hueste impía y se queda a un 2 % de la mejor en Legión vaal.

**Dónde ponerse.** La ficha del Enjambre voraz dice que los insectos salen de tu cuerpo y solo atacan a enemigos a 4 metros de ti, y su calidad suma uno. Nuestras cuentas dan por hecho que siempre pica, y cuatro textos decían que iba por delante. Si no llega, los 23 ejércitos pierden entre un 24 y un 49 %: más que sin él, porque sigue reservando su Espíritu, y la primera cuenta lo gastaba en más tropa. Y hay otra distancia: lo que dan el cetro, el Anillo del agarre eterno, «Señor de la guerra líder» y dos nodos de ascendencia dice «aliados en tu presencia», que son 4 metros (`base_presence_radius`) más lo que la agranda el árbol. Fuera de ahí, casi todos pierden alrededor de un 30 %; el Monje, un 67, porque sus llamas también van por presencia. Lo calcula `lejos`, en `evalua.cjs`. Está al empezar «Cómo se juega», en el núcleo de cada clase y en el método.

**A qué paso va cada uno.** El personaje tiene 37 de velocidad base en los datos (`base_speed`), en las mismas unidades que los monstruos. La Guardia vaal lleva la etiqueta «muy lenta» por su 11, pero su ficha de poe2db trae además un 236 % más en su otra postura: 37, lo mismo que tú. No sabemos cuál usa cuando te sigue. De nuestras tropas principales, lentas de verdad son dos: el Soldado de terracota, con 16, y el zombi, con 20 si está potenciado, como los de «Los que no mueren». La cuenta de «andando» no mira el paso.

**Cuatro monstruos que otras listas ponen primeros.** Corriente, Escupefuego, Degolladora krell y Demoledor corteza negra tienen un tiempo de ataque de 0 en los datos del juego, y Path of Building los sube a su tope de 30 ataques por segundo. Nosotros les suponemos uno.

**Sin comprobar.** Con qué marcha te siguen las Guardias vaal. Cuántos venenos junta un enemigo con el Enjambre voraz encima: lo dice el número del icono. La Fundición de Uruk cuenta sus cuatro roturas desde el principio contra un jefe, y en la pelea tardan unos 45 segundos.

## 27-12-2026 · Seis figuras más, y por qué se caía Safari

Con esto, todos los personajes, toda la tropa y las quince criaturas de la lista de espectros tienen figura propia: el Monje, su Protector de la Llama, la Avispa abrumadora con el Enjambre de plaga, el Subordinado, el Rompecostillas y el Entusiasta portaestandarte.

- El fuego del Monje son tres capas translúcidas, una dentro de otra. Con mucha fuerza salía lila casi blanco: el revelado quita color a lo que brilla. Para que sea morado hace falta poca luz y el color muy saturado.
- Las chispas que pasan por delante del cuerpo parecen ruido de la imagen. Solo van por detrás y por los lados.
- El ala del Cosechador y el caparazón han pasado a `bestia.py`, para la avispa. El Cosechador sale igual, píxel a píxel.
- El Protector y la cara del Monje bajo la máscara son interpretación nuestra: no hemos encontrado imagen del Protector.

**Safari.** La comprobación de la portada en WebKit fallaba de vez en cuando, y subir la espera de 9 a 30 segundos no lo arregló. Repitiendo el paseo por los 23 ejércitos en GitHub se vio que el proceso del navegador se caía solo, siempre en el mismo sitio de su propio código, con memoria de sobra. Sin la escena no se cayó en 100 paseos; con ella, 10 de 401. En cada cambio rehacíamos todas las figuras, también las que seguían en pie. Ahora se quedan: 119 lienzos al abrir en lugar de 323, los mismos píxeles, y una caída en 270 paseos.

**Sin comprobar.** Ninguna de las seis se ha comparado con la criatura en partida. Las caídas se han visto en el WebKit de pruebas para Linux, no en un iPhone.

## 27-12-2026 · Fuera las versiones viejas

**Decisión.** Quedarse solo con lo actual. De PathFinder se guardan la versión en uso y la anterior, y cada hilo borra su compilación y su worktree cuando su trabajo está integrado. La norma está en [AGENTS.md](AGENTS.md).

**Hecho.** La carpeta de trabajo ha pasado de 24 GB a 9. Casi todo eran restos de compilar. También han salido 21 programas de ensayo, dos copias antiguas del proyecto, cinco worktrees y 49 ramas locales ya publicadas o superadas.

**Comprobado.** Las 15 ramas que no estaban enteras en GitHub se guardaron antes en un archivo local y se recuperaron todas en un repositorio vacío.

**Se queda.** El código de la v6.2.1 y la v6.3 que no llegó a Git, y los filtros 1.0.1a y 1.0.3, que usan las pruebas.

## 27-12-2026 · La forja de runas, y qué hacer con la barrera

La guía de ejércitos de Maxroll cambió hoy, y al leerla entera salieron cuatro cosas que no teníamos.

**La forja.** Desde la 0.5 se puede añadir barrera rúnica a la ropa y mejorar los únicos de nivel bajo. Lo sabíamos desde que los precios salían torcidos: `precios.cjs` aparta las copias forjadas. Y no lo contábamos en ninguna guía. Amanecer envolvente pasa de 25 de armadura y 16 de escudo de base a 202 y 60, con 55 de barrera.

- Qué gana cada base sale de Path of Building y coincide con poe2db. Hasta el nivel 53, ninguna pierde defensa. En el 54, la mitad pierde un poco. Desde el 55, todas menos dos, y algunas la cambian casi entera por barrera: una Túnica vil pasa de 171 de escudo a 66, y suma 387.
- La barrera se cuenta como vida, sin lo que se recarga. No la suben ni el árbol ni los modificadores de la pieza; la calidad, sí.
- Con el yunque abierto, `defensas()` ya no coge la base de más defensa, sino la que más golpes corrientes aguanta con lo demás puesto. Por debajo del 53 no ha cambiado ninguna cifra.
- Para comparar un tipo de ropa con otro van los dos forjados donde les compensa. El escudo de energía sigue ganando en las siete clases que lo llevan, con menos ventaja que antes.
- El yunque se abre en el acto 4, no en el 1: lo cambió la 0.5.5. Lo dicen las notas del parche, la ficha de la misión en poe2db y las guías de Game8, Odealo y DadsOfExile.

**La Runa protectora de guardaespaldas.** Fervor para los esbirros mientras tu barrera esté al 35 % o menos. A quien pega con golpes o hechizos le suma entre un 9 y un 13 %, y entre un 4 y un 7 si le quita el sitio a un Ídolo del primate. A los granaderos no, porque sus granadas esperan a su recarga. Solo el Infernalista tiene quien le gaste la barrera sin tocar nada: el Magus, con Cascada trisqueliana, que lanza a mitad de precio. De ahí el 70 %: la mitad del coste no puede pasar del 35 % de la barrera. En las demás clases habría que lanzar algo cada siete segundos, y no va.

**Descartado.** El fragmento que deja ungir también el casco costaba 177 orbes divinos. El Vial de sangre de Komaki en el cetro da furia a las tropas, pero pide que tú la ganes cada poco, bebiendo un frasco. Forjar las mazas: a los compañeros les da igual, porque Marohi Erqi no se forja y Chober Chaber forjado solo la empata; al Estratega le suma un 3 %.

**Sin comprobar.** Que el yunque forje únicos en cuanto se abre. Lo dice la guía de únicos de CFNBoost, puesta al día para la 1.0 el 26-12-2026; otras, escritas para la 0.5, lo ponen en el Refugio de los místicos, en el acto 3. Que una armadura normal siga contando como normal después de forjarla, que es lo que necesita el Herrero. Si no tener barrera cuenta como tenerla baja: entonces la runa valdría para cualquiera. Cada cuánto lanza el Magus la Cascada.

### 27-12-2026 · Lo que otras guías nombran y las nuestras no

Leídas enteras las cinco guías de invocador de Maxroll y sacados los nombres que no salían en ninguna de las nuestras. Cada uno se ha medido con nuestro cálculo antes de entrar.

**Manto de corvus.** Su modificador de serie, 1 o 2 al límite de esbirros temporales, lleva la etiqueta de esbirros, y Path of Building cuenta también los de serie para las afinidades. Es la séptima pieza sin soltar el Anillo del agarre eterno. `evalua.cjs` calcula las dos opciones, `exigencia.anillo` y `exigencia.corvus`, y recomienda la armadura si gana por más de un punto. Donde gana el anillo (Druida, Exploradora, Hechicera y Guerrero) es por poco: entre 2 y 4 puntos.

- Lo que se aguanta de menos: un 11 % la Bruja, un 9 el Mercenario y un 10 el Monje, con la ropa sin forjar.
- Sacrosanto, el único de esa base, también cuenta, pero no puede llevar ni Espíritu ni vida.

**Epifanía de Cadigan.** Cambia todos los engarces de los guantes por uno de joya. Suma entre un 1,7 y un 3,5 %. A la Cazadora no, que ya lleva ocho joyas, el tope del cálculo; ni a quien acaba con unos guantes únicos o necesita ahí una runa.

**Descartado.** Esquirla tocada por el cuervo, que deja ungir también el casco: 177 orbes divinos. Vulnerabilidad: el enjambre ya rompe la armadura. Ídolo de Egrin: un 2,5 % y solo con maldiciones.

## 27-12-2026 · Frost Thunder, y cómo se mide un grupo

La pidió Ghenwy: todo esqueletos de hielo y de rayo, el Magus con Cometa, un sabueso y, si lo hubiera, un espectro que hiciera lo mismo a lo bestia. Para mapas, congelando y paralizando mucho.

**Otra medida.** «Andando» cuenta lo que se le quita a un raro suelto, y ahí Frost Thunder es la última de las veinticuatro. Contra un grupo cambia el orden, porque sus golpes llegan al instante y saltan de uno a otro. `grupo.cjs` lo simula: doce monstruos en tres metros, nueve normales, dos mágicos y un raro, con el área y el ritmo de cada tropa. Suma los segundos que pasa cada uno vivo y sin congelar.

- La vida y el umbral de cada nivel salen de Path of Building; lo que suben con la rareza, de poe2db. Congelar pide acumular 2,1 veces el daño de hielo sobre el umbral, y un Mago de escarcha cuenta el doble. Dura 4 segundos, y durante los 14 siguientes cuesta seis veces más.
- Son supuestos nuestros que quien pelea de cerca tarda seis décimas en llegar, que nadie elige a quién le conviene pegar y que un grupo mide tres metros. Lo del segundo y medio de las granadas de la Guardia vaal es de las guías de espectros.
- El primero no cambia con grupos de dos o de cinco metros, de veinte monstruos, con tres raros o con el doble de vida. Sí cambia si nadie tarda en llegar (gana Legión de fuego) o si las granadas estallan al caer (gana Legión vaal).
- Solo está en la Bruja. En las demás clases falta el área de varias tropas.
- La portada la enseña en el panel de esos diez ejércitos, y avisa de que sus tres listas miden a un enemigo suelto. Sin ella, Frost Thunder salía ahí la última y sin explicación.

**Dos Magos de tormentas, y el resto de escarcha.** Con Electrocución, dos mantienen electrocutado al enemigo más de nueve de cada diez segundos. De dos a cuatro, el ejército gana menos de un 2 % de daño, y el raro pasa de congelarse casi siempre a hacerlo cuatro de cada cinco veces.

**Descartado.**

- Paralizar. Aunque todos los magos fueran de tormentas y llevaran la asistencia, a un raro de mapa habría que quitarle entre una y casi dos veces su vida. Congelarlo pide dos veces y media menos daño.
- Un espectro de hielo o de rayo como tropa: de veintisiete, ninguno rinde por su Espíritu más que un mago. El Fanático de caos entra solo por ser un tipo más para Congregación, un 3 % contra jefes.
- Mano de la muerte, que hace que todo el daño congele: no trae niveles, y se pierde entre un 40 y un 54 %.
- Cometa se queda porque es lo que se pidió, y suma entre un 1 y un 4 %. El Magus vale por la maldición y la exposición: entre las dos, alrededor de una quinta parte del daño.

**Sin comprobar.** Nada de esto se ha visto en partida. Si Fulminación, la del Cetro de ira, reacciona a los golpes de los esbirros: su texto dice «cualquier habilidad», y entonces cada grupo caería entre un 10 y un 25 % antes. Qué hechizo lanza el Magus y cada cuánto. A cuántos llega de verdad cada salto.

**Las dudas, en contra.** Lo que un grupo pasa vivo y sin congelar suma 4,1 segundos, y con la segunda, Lluvia de flechas, 7,2. Si Encadenamiento III no hiciera nada serían 6,5, y si saltara sin estallar en los siguientes, 4,7: sigue la primera. Solo la perdería, con 8,1, si la esquirla tampoco estallara, y eso lo dicen los datos del juego. El juego recomienda para este mago Encadenamiento II, Perforar III y Esquirlas salvajes II. Perforar, contado como una línea recta detrás del primero, deja entre 4,7 y 5,8: se queda Encadenamiento III.

**Quién la juega ya.** El 27-12-2026 había en poe.ninja 278 Infernalistas con los dos magos. El 98 % lleva también Clérigo; el 79 %, Tiradores; el 76 %, Guerreros, y el 69 %, Segadores. Parece uno de cada tipo para Congregación. Ninguna asistencia de encadenar o perforar aparece entre las del Mago de escarcha, y Esquirlas salvajes II, en el 24 %.

### 27-12-2026 · Daño colateral, y «Contra grupos» en todas las clases

Repasando los nombres que usan otras guías y las nuestras no, salió Daño colateral de esbirros (Minion Splash). Las cinco guías de ejércitos de Maxroll lo llevan, cuatro de ellas desde el acto 2: primero en gema y al final en el cinturón del Árbol del Génesis. Nosotros solo nombrábamos el cinturón, y sin cifras: nuestras medidas miraban a un enemigo solo, y contra uno solo no hace nada.

- Vale para lo que el juego llama golpe (Strike). Lo son los de todas nuestras tropas cuerpo a cuerpo menos los del enjambre, que ya es de área, y los del Protector de la Llama. El radio, metro y medio, es el de la ayuda del juego, que no habla de rebaja de daño: contamos que los de al lado reciben el golpe entero.
- `frenteAGrupos()`, en `grupo.cjs`, prueba la gema en cada tropa, en el sitio de la asistencia que menos se nota. La recomienda si a los grupos les quita al menos un 5 % de tiempo y tres puntos más de lo que cuesta. No sale en Frost Thunder, en Lluvia de flechas ni en las Guardias vaal del Mercenario y del Monje, que no golpean; ni en Marea de huesos, El aquelarre y Legión de fuego, donde no compensa.
- La medida cuenta con la gema puesta, con el área que da el árbol y con el paso de cada tropa: un zombi o un soldado de terracota tarda más del doble en llegar que un esqueleto.
- El radio del pisotón de los gorilas es suposición nuestra. El ataque del enjambre es de área, pero los datos no dicen de cuánta: cuenta como un solo golpe.

**Entre Legión vaal y Frost Thunder.** Las mezclas salen bien, porque los magos llenan el segundo y medio que tardan las granadas. Con dos de escarcha, Legión vaal pierde un 8 % andando y un 6 contra jefes, y los grupos un 26 % de tiempo; con seis y seis Guardias, un tercio y una cuarta parte, y ellos la mitad. Las guías recomiendan los dos. En campaña no: hasta el nivel 58, cada Guardia es una parte demasiado grande del ejército.

**Resistencia al caos.** Con un 30 % se aguantan entre un 5 y un 8 % más de golpes corrientes, según la clase. El Núcleo de alma de Tacati costaba 6 orbes de caos.

**Sin comprobar.** Si los de al lado reciben el golpe entero, y si el cinturón vale también para los espectros: su texto dice «los golpes de los esbirros».

## 27-12-2026 · Cada cosa en su tema (portal 0.22.0)

Plegar no bastaba: abierto, el tema de las gemas de Legión vaal medía nueve pantallas de móvil, y «Cómo aguantas tú», seis. Mezclaban preguntas distintas.

| Tema de Legión vaal, abierto | Antes | Ahora |
|---|---:|---:|
| Gemas | 8,9 | 4,6 |
| Cómo aguantas tú | 6,2 | 3,8, 1,0 y 1,4, en tres temas |
| Tu ejército y tu Espíritu | 5,7 | 3,4 y 2,3, en dos |
| Cómo se juega | 3,7 | 2,0 |

- **Un tema contesta a una pregunta.** «Si te matan» se busca con prisa, y estaba detrás de una tabla y de la forja.
- **Las gemas, por tramos.** Cada una llevaba sus asistencias de antes y de después del acto 3, y siempre sobra una lista. Se abre por el nivel que pusiste en la guía.
- **Las tablas se salían de su tema en el móvil.** Su texto medía el ancho de la pantalla, y dentro de un tema hay menos. La página recorta lo que sobra, así que medir solo su ancho no lo veía. El recorrido con navegador abre ahora todos los temas y mira que nada pase de su borde.

## 27-12-2026 · Una portada para saber por dónde empezar (portal 0.21.0)

**Lo que pidió Ghenwy.** Una guía de navegación más visual y una portada que reparta mejor lo que hay. Costaba ver cómo se usan PathFinder y su Companion, y el optimizador casi ni se nombraba.

**Cómo queda.** La primera pantalla es la de siempre. Debajo hay tres maneras de entrar: por el momento de la partida, por la clase y por la herramienta.

- **«¿Por dónde vas?»** sustituye a las siete preguntas. Eran ciertas, pero salían las siete a la vez y a nadie le tocan las siete. Ahora son tres caminos de cuatro paradas, y si AEON sabe tu nivel se abre por el tuyo. Las paradas son pasivas del árbol, con el engaste y la línea de siempre.
- **Las fotos de las herramientas son de verdad.** Las hace `ventanas.py` abriendo cada una con un navegador vacío. La del Companion va sobre una escena nuestra, no sobre el juego.
- **Los filtros tienen página.** Ocupaban pantalla y media de una portada que casi nadie recorría entera.
- **Se quitó de la portada el árbol por clases.** Enseñaba cuántas pasivas quedan cerca de cada inicio, que no ayuda a elegir. Sin él, la portada pide 350 KB menos.
- Los guiones de PathFinder solo bajan si hay progreso guardado.

**Lo medido.** De 10,5 a 8,8 pantallas en un móvil de 390 px, con las cuatro fotos y sus pasos dentro.

**Sin comprobar.** Un teléfono de verdad, y si quien llega nuevo encuentra antes lo suyo.

## 27-12-2026 · Guías que no abruman (portal 0.20.0)

**Lo que pidió Ghenwy.** Las guías son buenas, pero abruman: páginas enormes, conceptos mezclados y mucha curva para quien llega nuevo. Quiere cada concepto en un solo sitio, plegables con nuestro estilo y una web más fácil de recorrer.

**Lo medido.** En un móvil de 390 px, la página de la Bruja ocupaba 49 pantallas y las demás clases, entre 37 y 45. De cada diez palabras, seis estaban repetidas en otra parte de la web.

| Página | Antes | Ahora |
|---|---:|---:|
| Bruja | 49,4 | 4,5 |
| Un ejército suyo | — | 5,5 |
| Las demás clases | de 37 a 45 | de 2,7 a 5,3 |
| Índice de guías | 16,3 | 5,0 |
| Objetos | 26,6 | 4,1 |
| Espectros | 19,7 | 6,6 |
| Método | 15,6 | 2,3 |

**Cómo queda.**

- **Una página de clase tiene dos vistas**, según la dirección: elegir ejército, o el elegido. Es la misma página, así que cambiar de uno a otro no descarga nada y los enlaces de siempre valen. Lo decide un guion en línea antes de pintar, para que no parpadee.
- **Lo largo va en temas**, plegados. El título dice de qué va y la línea de debajo, qué hay dentro. No se anima la altura: con un enlace a algo de dentro, el salto caía en otro sitio.
- **«Cómo se hace» (`manual.html`)** recoge lo que sirve a cualquier ejército. Las guías enlazan. Las direcciones viejas, como `objetos.html#comprar`, llevan allí.
- **La nota es la media de las cuatro medidas**, y la lista enseña diez como mucho. Lo pidió Ghenwy. Quien no entra pero tiene un 100 sale aparte, como especialista.
- El árbol se monta al abrir su tema, no al cargar la página.

**Descartado.** Una página por ejército: serían veinticuatro más, con todo lo común repetido otra vez.

**Sin comprobar.** Que se entienda mejor. Está medido lo que ocupa, no cuánto tarda alguien nuevo en encontrar lo suyo.

## 27-12-2026 · Las criaturas se giran con el dedo (portal 0.20.0)

**Cómo va.** Cada ficha del bestiario tiene una hoja con los 36 lados de su primera pose, y el lienzo de siempre pinta el que toca. Son 41 hojas, 23 MB en total, la mayor de 926 KB. Solo baja la que alguien gira. Llevar los modelos 3D al navegador no compensa: cada uno son decenas de megas de malla, y los materiales son de Cycles.

- **El color cambiaba al girar.** De frente se suman dos tomas, la luz fría y la propia de la criatura. La vuelta las hacía juntas, y el revelado les quitaba color: el morado de la hormiga salía casi blanco. Ahora un solo render separa las dos con grupos de luces, y cada una se limpia y se revela por su cuenta. En nueve criaturas medidas, el brillo se separa del de frente entre un 1 y un 3 %.
- **Los ojos y el fuego se apagaban al girar.** Blender apunta dónde caen en cada lado y si la propia figura los tapa. Con eso la web los sigue encendiendo.
- **Medir sobre el recorte de frente** evita el salto al empezar. Y la figura se encoge lo justo para que quepan todos los lados.
- **Nadie había visto las espaldas.** Al Bruto y al Clérigo les asomaba el cráneo por la capucha, al portaestandarte el sol le atravesaba el pendón, la capucha del Protector estaba abierta por la nuca, el carcaj del Saqueador flotaba y al Pirómano le salía un hueso por el faldón. Están arregladas en sus recetas.

**El Especialista filocortante.** Era el único de la lista de espectros sin figura. Se modeló mirando su ficha en la [wiki de Gaming with Daopa](https://gamingwithdaopa.ellatha.com/poe2/wiki/monsters/bladelash-transcendent/): capucha de oro en punta, penacho, calavera al cinto y hojas de acero por brazos y piernas. Los datos lo llaman constructo, y por eso lleva también el espinazo de acero, que es cosa nuestra.

**La avispa ninfa.** Era de los primeros modelos: bolas, púas sueltas y los ojos naranjas en sus tres estados. Se ha rehecho mirando su ficha en la [wiki de Gaming with Daopa](https://gamingwithdaopa.ellatha.com/poe2/wiki/monsters/nymph-wasp/), con las patas, las placas y las hoces del Cosechador. Esas piezas viven ahora en `bestia.py`, y el Cosechador sale igual que antes.

**Medido.** La web publicada, en un móvil modesto con 4G: todas las páginas se ven en alrededor de un segundo. PathFinder daba un salto de 0,28 al cargar, y su hilo ya lo ha corregido.

**Sin comprobar.** Un teléfono de verdad. El dedo está probado con los gestos táctiles de Chromium: en horizontal gira y en vertical desplaza la página.

## 27-12-2026 · Cerrar la Bruja: la pieza que faltaba

**Lo que pidió Ghenwy.** Antes de pasar a otra clase, buscar por nuestra cuenta dos o tres builds de esbirros que nadie esté contando: una para jefes, una para mapas y farmear, y una mixta. Con una versión de inicio, de 30 exaltados por la build entera, y otra cara, de 20 divinos, 60 orbes de caos y 100 exaltados. Y mirar a fondo los cuatro ejércitos que perdían en todo.

**La pieza.** La Mano de lágrimas negras levanta zombis sin Espíritu, sin cadáver y sin fecha de caducidad, pero es un cetro sin Espíritu ni niveles. Hasta ahora la guía peleaba con ella puesta y pagaba ese precio siempre. En el segundo set de armas solo se paga mientras levantas.

- **¿Siguen vivos al volver al primero?** Ninguna guía lo cuenta. Lo hacen pensar los personajes: el 27-12-2026 había en poe.ninja 86 de nivel 80 o más con la Mano, 46 la llevaban en el segundo set y 40 de ellos tenían otro cetro delante. De los 46, 37 llevan Levantar zombi, con un nivel de gema mediano de 28 y 347 de Espíritu; quienes pelean con ella se quedan en 124.
- **En qué set va la gema.** En los dos. La guía llegó a decir que solo en el segundo, y era un mal consejo: con los lobos de Acometida, varios hilos del foro oficial, de antes de la 1.0, cuentan que se van al cambiar si su gema está en uno solo ([uno](https://www.pathofexile.com/forum/view-thread/3895719), [otro](https://www.pathofexile.com/forum/view-thread/3897951)). Con zombis no lo cuenta nadie, y la guía lo dice. No cambia ninguna cuenta: ocupa el mismo hueco, pide los mismos atributos y sigue sin gastar Espíritu.
- **Lo que no sabemos, en contra.** Si los zombis suben de nivel al volver al cetro bueno: contamos que no, y se quedan sin los que da el cetro que lleves. El plan solo dice qué pieza no les llega (`sin`), y el motor hace la resta: escrita a mano falló cuatro veces, en la bolsa de inicio, en el prisma, en la subida y al medir cuánto vale el cetro, que en los tres ejércitos de zombis parecía dar entre 5 y 15 puntos más. Pegan ocho de cada diez segundos. Con las dos cosas, y aunque pegaran uno de cada cinco, Los que no mueren sigue por delante de Legión vaal contra un jefe.
- El mazo se puede fijar en los dos sets, así que sus niveles sí cuentan. Lo explica Maxroll para el cetro.

**Qué ha salido.** Dos builds y media, no tres. Las tres llevan los zombis, y la mixta gana también en mapas.

| Ejército | Campaña | Andando | Grupos | Jefes | Nota |
|---|---:|---:|---:|---:|---:|
| Hueste impía, rehecha (Liche) | 100 | 100 | 29 | 100 | 82 |
| Cortejo fúnebre, nueva | 91 | 68 | 86 | 67 | 78 |
| Los que no mueren, rehecha | 91 | 98 | 35 | 89 | 78 |
| Legión vaal, la mejor hasta hoy | 67 | 69 | 36 | 68 | 60 |

- Cortejo fúnebre junta los magos de Frost Thunder, los zombis y unas pocas Guardias. En poe.ninja nadie manda un ejército de Magos de escarcha con la Mano; cuatro la juntan con Guardias vaal.
- Se probó a cambiar cada acompañante por otro, uno a uno: ninguno da más. El árbol común de la Infernalista vale para las dos.
- El 100 de las medidas ha cambiado de dueño, así que bajan las cifras de todas las clases. El orden entre ellas, no.

**Los cuatro que perdían en todo.**

- **Hueste impía** pasa de última a primera.
- **El aquelarre** sube un 14 % andando con dos Guardias en el hueco del Bruto, y deja a los grupos un 19 % menos de tiempo.
- **Furia de huesos y Legión de fuego** no tienen arreglo siendo ellas mismas. De unas 10.000 combinaciones, la mejor siempre acaba quitándoles la tropa y convirtiéndose en Cortejo fúnebre. Con la mitad del Espíritu en lo suyo ganan alrededor de un 10 %. Lo que las salva son los zombis: un 48 y un 74 % más. Sale como la primera de sus mejoras.
- Una Guardia suelta también en mapas da entre un 13 y un 19 % andando a los ejércitos de esqueletos. Las guías avisan de capturarla al pasar por Utzaal.

**Presupuestos.** `presupuesto.cjs` prueba todas las combinaciones de piezas baratas que caben en 30 exaltados, y para la cara compra por lo que sube cada orbe. Las raras no tienen precio publicado y van aparte. Con 20 divinos, para mapas gana Cortejo fúnebre y para jefes, Hueste impía. Con 30 exaltados mandan Los que no mueren y Hueste impía, empatados andando y contra grupos; contra jefes gana Hueste impía por 11 puntos. La primera cuenta decía otra cosa: Codex vio, al revisar la propuesta, que esa bolsa llevaba puesta la Voluntad de Beidat, que es de la cuarta ascendencia y pide nivel 75, y que a los zombis les quitaba los tres niveles del cetro de mapas en lugar de los dos del de campaña. Sin la Voluntad, los ejércitos de Infernalista pierden unos 72 de Espíritu ese día, y el Liche se queda igual. En la segunda vuelta encontró otra: el Prisma de creencia daba a los zombis seis niveles en lugar de dos, porque les devolvía los del cetro. Prometía entre un 39 y un 56 % más, y da entre un 10 y un 12. De la rareza salió algo útil: hasta un 181 % cuesta un 15 % del daño, y cada grupo dura una décima más.

**Los espectros, contra un grupo.** Los datos no traen el área de sus ataques, así que se calculó al revés: a cuántos de los doce monstruos tendría que alcanzar cada golpe para igualar a la Guardia vaal con el mismo Espíritu. De 549 criaturas, 516 pedirían más de doce. De las demás, solo tres piden menos de ocho, y son de golpe suelto.

**Descartado, con su cifra.**

- **Pacto de K'Tash**, en lugar de la Voluntad de Beidat: un 8 % más de daño para todos, que es más o menos lo que dan los 80 de Espíritu.
- **El cinturón que da Arconte de los no muertos**: entre un 8 y un 12 % contra jefes de media, a cambio de lanzar ofrendas sin parar.
- **Sacrificio con Ritual profano**: tus propios esqueletos sirven de cadáver y salen tres zombis cada dos segundos. Un 29 % contra jefes, con las manos ocupadas. La Mano da más y no pide nada.
- **Exhumar lanzado por otra gema**, al esquivar o con un tótem: gasta 100 de Espíritu y sale lo mismo que a mano.
- **Legión infernal III**: no se consigue. No la lleva ninguno de los 248.395 personajes de poe.ninja, y tampoco Sobreabundancia III. Aquí decía que su quemadura no compensa el hueco, y no era ese el motivo.
- **Ruptura del alma**, para que los monstruos estallen al morir: a un grupo le quita entre nada y un 9 % del tiempo.

**Sin comprobar.** Nada de esto se ha jugado. En el juego hay que mirar si los zombis siguen al cambiar de zona, si suben de nivel al volver al cetro bueno y si las tropas del primer set vuelven solas al cambiar.

**Para las clases que quedan.** El Cronomante lleva 21 de los 46 personajes que hacen el cambio de arma, y al Legionario gemita la calidad de Levantar zombi le da más zombis. Son las dos primeras pistas.

## 27-12-2026 · Una portada que no parece solo de builds (portal 0.23.0)

**Lo que pidió Ghenwy.** Le gusta cómo se ve, pero la portada se abría con el ejército que se levanta y daba la impresión de que todo esto es una guía de builds. «Es MUCHO más», con el Companion y la brújula.

**Qué ha cambiado.**

- Lo primero son seis puertas del mismo tamaño, en dos grupos: antes de jugar y mientras juegas. Al tocar una sale debajo su foto, sus tres pasos y su botón. Sustituye a la sección de herramientas, que estaba a cinco pantallas de móvil de la entrada.
- El ejército baja a la mitad de la página, con sus mandos intactos. Su escena no se descarga hasta que te acercas.
- «Los que más matan» sale de la portada. Estaba también en el índice de guías.
- En el móvil, la página pasa de 9,2 pantallas a 6.

**La ilustración.** La nave con la tropa decía «ejércitos», pusiera lo que pusiera el título. La del camino de PathFinder ya tenía la brújula y el mapa, y le faltaba el ejército: `portada.py` coloca nueve de nuestros renders junto a la hoguera, los apaga y les pone la luz del fuego en el lado que mira hacia ella. La escena con profundidad es la misma, así que la aguja sigue al puntero.

**Decidido.** La brújula tiene puerta, con el sello «En pruebas», sin botón y diciendo que no viene en la descarga. Su foto es la de la ilustración, porque todavía no hay una de verdad que enseñar.

**Descartado.** Un menú con el Companion en lugar del Bestiario: el Companion no tiene página propia, y su sitio es la de PathFinder. Y abrir cada herramienta con un solo toque: quien llega nuevo no sabe todavía qué es, y quien ya la conoce la tiene en el menú.

**Safari en GitHub, otra vez.** La comprobación de la portada se para de vez en cuando al pasar de ejército. Contado aparte: 2 de 96 paseos con esta portada y 3 de 96 con la anterior. Es la caída de su motor en Linux que ya conocíamos, y no ha ido a más. Cuando salga, se repite el trabajo.

**La prueba de las puertas.** Con el equipo muy cargado fallaba a veces: tocaba la puerta siguiente con la página aún en marcha, y entonces es Playwright quien la mueve al reintentar. Ahora espera a que se pare. A la página no le pasaba nada.

**Sin comprobar.** Un teléfono de verdad, y si a alguien que llega nuevo le quita la impresión.

## 27-12-2026 · Cerrar el Druida: una señal desde el segundo set de armas

**Lo que pidió Ghenwy.** El mismo ejercicio que con la Bruja, clase a clase: una joya para jefes, otra para mapas y una mixta, con su versión de 30 exaltados y su versión cara. Y cada clase por su camino: aquí, animales, plantas, piedra, lobos y tormentas.

**La pieza.** Acometida, una gema de talismán. Señala al enemigo más raro que golpee, y durante 8 segundos recibe un 3 % más de daño por cada uno de los tuyos que tenga a menos de seis metros, hasta un 45 %. Lo que muere señalado deja un lobo que no gasta Espíritu ni caduca. La llevan 7.598 personajes de poe.ninja, casi todos por la señal. Con un Enjambre voraz al lado, 218, y con asistencias para los lobos, 37.

- **Cómo se lleva.** Pide un talismán, que es de dos manos, así que va en el segundo set. Mientras lo llevas te faltan el Espíritu y los niveles del cetro y del mazo. Por eso contamos un 36 de los 45, y a los lobos, los niveles con los que salen: ni los del cetro ni los del mazo, y sí los de cuerpo a cuerpo del talismán y los guantes.
- **Lo que no sabemos.** Que los lobos se quedan al volver, si la gema está activada en los dos sets, lo cuentan varios hilos del foro oficial, de antes de la 1.0. Que la tropa que no cabe se va y vuelve al instante, también. Nadie lo ha contado en la 1.0.1.
- **Si falla.** Sin lobos ni señal, El hormiguero hace un 12 % menos andando y un 17 % menos contra jefes, y no queda peor que el que había. Con la señal a la mitad pierde un 10 % contra jefes; con los lobos cinco niveles por debajo, un 5 o un 6 %.

**Qué ha salido.** Una joya, no tres. Entre paréntesis, lo que había.

| Ejército | Campaña | Andando | Grupos | Jefes | Nota |
|---|---:|---:|---:|---:|---:|
| El hormiguero | 64 (55) | 74 (62) | 51 (49) | 54 (43) | 61 (52) |
| La nube | 50 (43) | 57 (46) | 58 (56) | 49 (32) | 54 (44) |
| La jauría del sol | 47 (42) | 59 (47) | 43 (39) | 50 (33) | 50 (40) |
| La estampida | 44 (39) | 55 (43) | 42 (39) | 44 (30) | 46 (38) |

El hormiguero es el de jefes y el mixto. Para mapas no ha salido uno propio: La nube solo le gana contra grupos. El motivo es de todas las tropas que muerden: tardan en llegar, y por mucho que peguen no bajan de ahí. Solo se libran las que disparan o congelan, y entre los animales, las plantas y las criaturas de piedra que se pueden capturar no hay ninguna que lo haga bien. El Cangrejo tropical, que dispara, se queda en una cuarta parte de las hormigas.

**Lo demás que ha subido.**

- Hasta el del Génesis, el cinturón no da nada más, así que se elige con tres huecos de vial en lugar de dos: hasta un 10 % más, y nada si a ese Espíritu no le llega para otro animal. Algunos únicos que daban huecos de más ya no los dan en la 1.0.
- Área concentrada en el Enjambre voraz, en lugar de Escisión o de Sobreabundancia: entre un 1 y un 3,5 %. No se separa de su presa, así que un área más corta no le hace fallar.
- El árbol, buscado otra vez: once búsquedas llegan al mismo. Entra Ejército prescindible.

**Los 30 exaltados.** Lo que más se nota no se compra: el cinturón de tres huecos y un talismán cualquiera, un 20 % cada uno. Después, Amanecer envolvente. La Runa de liberación, a 15 exaltados, le deja el sitio a los Huesos de Ullr, que costaban lo mismo. La cuenta va sin la furia, que llega con la cuarta ascendencia; sin la Runa de liderazgo, y por tanto sin electrocutar, y con cuatro huecos de vial.

**Para las demás clases.** La señal no depende del nivel de la gema ni de la clase. Está en «Lo que llevan todos» de las otras siete como truco opcional, sin contarla en sus números. Con la Mano de lágrimas negras no cabe, porque ocupa el mismo set.

**Descartado, con el Hormiguero delante.**

- **Aullido ártico**: solo suma con el enemigo congelado, y aun así entre un 10 y un 25 %.
- **Bendición lunar**: da frío a los lobos y gasta toda tu furia. Queda en un 3 o un 4 %.
- **Barbarie**: un 6 %, y te cuesta un 4,3 % de vida por segundo.
- **Fugacidad**: un 8 % de velocidad, en el hueco de algo mejor.
- **Señor de la naturaleza**: deja llevar talismán y cetro a la vez, y te quita la mitad del Espíritu.
- **Venganza de Tecrod**, Garra de Hysseg y Aullido del alfa: ya estaban medidos, y siguen por detrás.
- **Mezclar hormigas y avispas**: entre un 5 y un 6 % contra jefes, a cambio de llevar dos gemas de espectro.
- **Más sitio para lobos**: un Manto de corvus en la armadura o el efecto chamánico del Ídolo del fariseo cuestan más Espíritu del que valen uno o dos lobos.
- **Venado olvidado, Avispa gigante y Buitre vil**: no pasan de 4,9 veces el daño de un monstruo de su nivel por cada 100 de Espíritu. Las hormigas dan 5,7.

**Sin comprobar.** Nada de esto se ha jugado. Lo primero que hay que mirar está en el final de [COMBOS](guias/COMBOS.md#qué-mirar-en-el-juego): si los lobos siguen al volver al primer set, si la tropa vuelve entera y cuánto más deprisa baja la vida de un jefe señalado.

**Para después.**

- La estampida perdía en todo frente a La jauría. **Retirada el 27-12-2026**, por decisión de Ghenwy: ni página, ni archivo para el juego, ni sitio en el optimizador.
- La Cazadora marcaba al jefe con Marca de congelación. **Hecho el 28-12-2026**: la señal suma más de un 30 %.
- **Señor de la guerra berserker**, ungido, repartiría 5 de furia por segundo a las tropas que disparan, si la Bruja tuviera de dónde sacar furia cada ocho segundos.
- Área concentrada en el enjambre de las demás clases: entre nada y un 6 %.

## 27-12-2026 · Dos dudas de quien lee las guías

**Quién saca a cada tropa.** En Cortejo fúnebre se veían los Espíritus encolerizados y no quién los invoca. Lo decían las gemas y la ascendencia, pero no «Tu ejército». Ahora cada ejército lleva «Cómo sale cada uno», con una frase por tropa que no te sigue siempre o que no tallas tú. Las frases están en `COMO_SALE`, en `textos/comun.cjs`, y una prueba avisa si falta la de una tropa nueva.

**Cuál es la mejor ascendencia.** El dato estaba en una tabla de la clase, plegada y con 100 para el mejor de toda la tabla, así que no se leía cuánto se pierde. Ahora el veredicto va en la cabecera de cada ejército. Detrás de «A tu nivel», a la vista, los pasos y cuánto cambia con las demás. La cuenta es la de siempre, `ascendencias()` en `evalua.cjs`: la misma tropa, terminada, con el árbol buscado para esa ascendencia.

- Las 24 guías llevan la que más rinde con su tropa, menos tres, que existen para enseñar otra: Los que no mueren (con Liche, un 5 % más: es Hueste impía), La compañía (con Legionario gemita, un 14 % más: es La cohorte) y La forja de terracota (con Titán, un 12 % más: es Guerreros de terracota). Las tres lo dicen y enlazan la otra.
- Menos de un 3 % de diferencia se escribe como empate. Legión vaal y Frost Thunder empatan con Liche.
- El árbol del Oráculo se ha buscado otra vez, con Acometida puesta, para que la comparación con el Chamán sea justa: pasa de quedarse entre un 10 y un 15 % por detrás a entre un 9 y un 12 %.

## 28-12-2026 · Cerrar la Cazadora: el arma la pegan las bestias

**Lo que pidió Ghenwy.** El tercer ejercicio, después de la Bruja y el Druida: buscar lo que nadie cuenta, con su versión de 30 exaltados y la cara, y tratar de tumbarlo antes de darlo por bueno.

**La pieza.** El Equilibrio de Mórrigan suma a cada golpe de cada compañero un 60 % del daño de tu arma. La guía lo dejaba para mapas, con Marohi Erqi. Se puede coger en la segunda prueba, en el acto 3, y vale cualquier arma marcial. Desde ese día lo que manda es el daño por golpe de lo que llevas en la mano, y ahí las armas baratas de dos manos y las forjadas valen mucho más de lo que cuestan.

- Comparadas las 76 únicas de la 1.0.1, y las que se pueden forjar, forjadas. La tabla por nivel está en [COMBOS](guias/COMBOS.md#cazadora-cada-bestia-mejora-a-las-demás).
- Garras de la tiranía, una lanza que cuesta un exaltado, hace 35 de daño medio sin forjar, 155 con una forja y 365 con dos. Es la mitad que Marohi Erqi, a una mano y con 31 de Fuerza. Ya forjada cuesta 132 exaltados; hacerla, 29 comprando todo el verisium.
- El daño de frío prestado rinde la mitad que el físico, porque no lo suben ni la armadura rota ni el empalamiento ni las Runas de liderazgo. Por eso Corriente traicionera, con 223, va por detrás de la lanza con una sola forja.

**Qué ha salido.** Entre paréntesis, lo que había.

| Ejército | Campaña | Andando | Grupos | Jefes | Nota |
|---|---:|---:|---:|---:|---:|
| El gorila | 33 (25) | 92 (83) | 42 (41) | 80 (60) | 62 (52) |
| El zoo | 33 (25) | 68 (62) | 56 (55) | 68 (52) | 56 (49) |

Una joya, El gorila: matajefes y el que más mata andando de los que no son de Bruja. El zoo es el de grupos. No hay un tercero: todo lo que muerde llega andando, como en el Druida.

**De dónde sale cada parte.**

- **Acometida**, desde un talismán en el segundo set, en lugar de Marca de congelación: entre un 33 y un 37 % más contra jefes, contando los lobos, y un 10 % más andando.
- **Una bestia más en El zoo.** En mapas le sobraba un 30 % del Espíritu. Con el Saqueador y la hormiga juntos hace un 18 % más. Al final, el jabalí gana a la hormiga por un 3 %.
- **Dos anillos de crítico** en lugar de uno de crítico y otro de velocidad: un 3 % en El zoo y un 6 % en El gorila.
- **Las asistencias, con la Fuerza a precio.** Las listas que más pegaban pedían 145 de Fuerza. Las de ahora, 86, y el ejército pierde menos de un 3 %.
- **El árbol**, buscado doce veces: entre la mejor y la peor hay un 0,4 %. La de más nota dejaba fuera a la hormiga en mapas, porque el buscador cuenta bestias a medias y a esa le faltaba eficiencia de reserva. Va la segunda. Con tropas que reservan un porcentaje hay que mirar siempre las unidades enteras.

**Intento de tumbarlas.** Sobre 100, andando y contra jefes:

| Si falla | El gorila | El zoo |
|---|---:|---:|
| Nada | 91 y 80 | 68 y 68 |
| Los lobos de Acometida | 79 y 69 | 62 y 63 |
| Acometida entera, y vuelves a Marca de congelación | 79 y 56 | 62 y 52 |
| Los modificadores de las bestias | 63 y 56 | 46 y 48 |
| La maza, y te quedas con la lanza | 74 y 65 | 50 y 51 |
| Lobos, señal, modificadores y recipiente a la vez | 54 y 36 | 37 y 24 |

**El dinero.** Con 30 exaltados gana la lanza con una forja en los dos. Lo que más sube después es la segunda forja, un 45 y un 59 %, y después Marohi Erqi con los Dedos de árbol. El zoo tiene un pero: casi todas las Efigies de Sylvan que se venden piden nivel 78. Por eso su guía manda empezar por El gorila, que lleva el mismo árbol.

**Descartado.**

- **Las demás bestias, hasta 182.** Las mejores de las pequeñas reservan más de la mitad que un Saqueador y pegan menos de la mitad. Morvak, en el sitio del gorila, quita entre un 19 y un 24 %; Rathbreaker y Caedron, entre un 22 y un 31.
- **El orden natural en la segunda prueba**, para domar a Puñoplateado en el acto 3: entre un 3 y un 13 % menos hasta los mapas, con el Timbre. Con un arma mejor, más.
- **La Ritualista con hormigas** y tres Anillos del agarre eterno: 41 andando y 29 contra jefes. Lo mismo que La marabunta y que la propia Ritualista con El gorila.
- **Marea creciente**, un talismán de dos manos que presta 367 y ahorra el cambio de set: sin cetro solo gana entre los niveles 52 y 59.
- **Una gema de Domar bestia corrompida a nivel 21**: subiría entre un 4 y un 6 %. No hemos encontrado a nadie que cuente si deja domar, así que no está en la versión cara.

**Sin comprobar.** Nada de esto se ha jugado. Lo que hay que mirar está en [COMBOS](guias/COMBOS.md#qué-mirar-en-el-juego): el daño en la gema de una bestia al cambiar de arma, el cambio de set con Acometida y si la forja vuelve a tirar el daño físico.

**Para después.** Lujuria de Arakaali, que cuesta 3 exaltados, daría al gorila un 10 % más si el enemigo junta cinco venenos. Falta saber si el enjambre los pone.

## 28-12-2026 · Las guías ya no llevan avisos de «sin probar»

Lo pidió Ghenwy: la web no dice que una build esté probada, así que avisar de que no lo está solo quita confianza.

**Qué cambia.** Se van el sello «Propia, sin probar», «Falta probarlo en partida» de los combos, «Son cálculos, no pruebas en partida» y el primer punto débil de siete guías. El sello queda en «Diseño propio». También cambia la descripción de los archivos `.build`, que se lee dentro del juego.

**Qué se queda.** Que las cifras son cálculos nuestros, y cada supuesto con lo que pasa si no se cumple: cinco venenos para Lujuria de Arakaali, zombis que no suben de nivel, 36 de Espíritu por soldado. En Método, «Qué no sabemos» pasa a ser «Qué puede mover estos números». Donde ponía «Lo que probamos y no entra» dice «Lo que no entra, y por qué»: sin los avisos, «probamos» se podía leer como jugado.

**Para que no vuelva.** Una prueba lee todas las páginas y los `.build`, y falla si encuentra un aviso de esos o la frase contraria.

## 28-12-2026 · Una portada igual para todos, y sin restarnos crédito (portal 0.26.0)

**Lo que pidió Ghenwy.** Que «Seguir a nivel…» no salga en la portada, porque no le dice nada a quien llega. Y quitar todas las referencias a que una build está sin probar: no decimos que lo esté, y ponerlo quita toda la credibilidad.

**Qué ha cambiado.**

- El botón de la portada llevaba a tu guía si la habías abierto antes, y también cambiaban el ejército, el camino y el paso de las mejoras. Todo eso se va. Lo que se recuerda se queda donde se usa: en la guía, en el optimizador y en PathFinder.
- Fuera de las guías, los pies, el README, la lista de cambios, el optimizador y la página de PathFinder ya no hay avisos de ese tipo. Una prueba lo vigila.

**La norma, desde hoy.** En lo que lee un jugador no se dice que algo está sin probar, y tampoco que esté probado. Las cifras son «nuestras cuentas», con un enlace a cómo se hacen. Lo que falta por mirar en partida se apunta aquí y en [COMBOS](guias/COMBOS.md#qué-mirar-en-el-juego). Se quedan el aviso «En desarrollo» y lo que hace falta para decidir: que la brújula no viene en la descarga y que el programa no va firmado.

**Una figura que a veces no salía.** La revisión de esta versión falló una vez en Firefox, en el bestiario. Con el equipo ocupado, el navegador junta en un solo aviso que la figura ha salido de la pantalla y que ha vuelto. Leíamos el primero de los dos y creíamos que seguía fuera, así que no se dibujaba hasta el siguiente movimiento. Forzando el caso, 16 de 16 veces en Firefox y 15 de 16 en Chromium; leyendo el último, ninguna. Estaba en siete sitios: el bestiario, el árbol, las escenas, el panel, la portada y el mapa del optimizador.

## 28-12-2026 · Cerrar la Exploradora: el mismo hormiguero, con presa y sin maldición

**Lo que pidió Ghenwy.** El cuarto ejercicio: buscar lo que nadie cuenta, con su versión de 30 exaltados y la cara, y tratar de tumbarlo.

**Qué ha salido.** No hay una segunda joya. La marabunta mejora en todo, y gana una opción para mapas.

| La marabunta | Campaña | Andando | Grupos | Jefes | Nota |
|---|---:|---:|---:|---:|---:|
| Antes | 39 | 39 | 45 | 27 | 38 |
| Ahora | 48 | 52 | 46 | 43 | 47 |

**De dónde sale cada parte.**

- **Acometida**, desde un talismán en el segundo set, con Área concentrada en el enjambre: un 22 % más andando y un 51 % más contra jefes. Es lo mismo que ya lleva el Druida.
- **Dos anillos raros del Génesis**, uno con probabilidad de crítico y otro con daño crítico, los dos con velocidad, en lugar del Anillo del agarre eterno y uno sin crítico: un 10 % más andando y un 9 % más contra jefes. Con Malicia los animales pasan del 5 al 15 % de crítico, y ahí el daño crítico rinde. De paso los enemigos dejan de ganar daño y las siete piezas de la Exigencia del Soberano pálido salen solas. Vale para casi todas las clases.
- **Fuera Desesperación.** Sin el anillo único apenas queda daño de caos: daba un 1 %. Una gema y un lanzamiento menos.
- **El árbol**, buscado diez veces: menos de un 0,3 % entre la mejor y la peor. Los seis puntos de Buscador de caminos cuentan ahora desde que se tienen, cinco en la primera prueba y uno en la segunda. La tabla por niveles los olvidaba.

**Las arqueras.** Probadas las 586 criaturas como grueso, con la misma vara. Contra uno solo, nadie pasa a las hormigas. En grupos ganan las que disparan, porque no tienen que llegar. La Arquera cultista es la que encaja: humana, de bosque, del acto 1, y una de las diez de la wiki. A nuestra cuenta le faltaban su disparo que atraviesa y las vainas de su lluvia, que Path of Building no trae. Va como opción y no como otro ejército porque de media hace menos: 42 contra 47.

**Intento de tumbarla.** Sobre 100, andando y contra jefes:

| Si falla | |
|---|---:|
| Nada | 52 y 43 |
| Los lobos de Acometida | 42 y 35 |
| La mitad de la señal | 52 y 39 |
| La mitad de la electrocución | 49 y 41 |
| La mitad de Malicia | 47 y 40 |
| El crítico de los anillos | 48 y 41 |
| Los empalamientos | 47 y 40 |
| Todo a la vez | 31 y 24 |

**El dinero.** Con 30 exaltados salen 28, la mitad en los Huesos de Ullr. Con el ejército terminado cabe un 113 % de rareza en guantes, casco y amuleto por un 3 % del daño.

**Descartado.**

- **Lanceros azak y Cazadores orok**, los mejores de la cuenta en grupos: 76 y 75. Los datos los tienen por cuerpo a cuerpo, y de los lanceros la wiki dice que su lanzamiento hace poco daño.
- **Arponeros y Tiradores de Searot**: 74 en grupos, pero son marineros ahogados que van a un tercio de tu paso. No es el camino de esta clase. Apuntados para la Bruja: los Tiradores congelan.
- **Una bestia domada con aura** en lugar de hormigas: entre un 3 y un 8 % más al final y nada en mapas, a cambio de una gema más y de cazar el modificador bueno.
- **La Efigie de Sylvan**: el lobo azmeriano no paga los cuatro niveles del cetro.
- **Heraldos con Atadura solemne**, para que los grupos estallen en cadena: piden que mates tú. Están en [COMBOS](guias/COMBOS.md#descartados).

**Para después.** En el Mercenario, el Cazador de brujas sí hace estallar lo que matan sus esbirros si lleva esos guantes. Está en [COMBOS](guias/COMBOS.md#semillas-para-las-demás-clases).

**Sin comprobar.** El cambio de set con Acometida, como en el Druida, y a qué distancia tiran las arqueras: [COMBOS](guias/COMBOS.md#qué-mirar-en-el-juego).

## 28-12-2026 · Los anillos del ejército terminado llevan crítico

**De dónde sale.** De cerrar la Exploradora. Todas las guías menos las de la Cazadora terminaban con el Anillo del agarre eterno y un raro del Génesis con daño y velocidad. Con Malicia los esbirros pasan del 5 al 15 % de crítico, y nadie lo había aprovechado en los anillos.

**Qué cambia.** Lo que gana cada una, andando y contra jefes:

| Clase | Anillos | Gana |
|---|---|---|
| Bruja | El único, y al raro se le suma probabilidad de crítico | De un 2 a un 4 % |
| Druida, Exploradora y Hechicera | Dos raros: daño, velocidad y, uno, probabilidad de crítico; el otro, daño crítico | De un 9 a un 10 % |
| Guerrero | El de la Inteligencia se queda, y el otro, con daño crítico | De un 5 a un 7 % |
| Monje | El de los atributos se queda, y el otro, con probabilidad y daño crítico | De un 3 a un 4 % |
| Mercenario | Ninguno: uno le da la Inteligencia de Chober Chaber, y al otro no le gana ningún raro | · |

Quien suelta el único deja de dar daño a los enemigos cercanos, y ya lleva las siete piezas que pide la Exigencia del Soberano pálido. La Bruja se queda con él porque un segundo raro solo le daría entre un 0 y un 3 % más.

**Las rutas no se tocan.** Buscadas otra vez seis, cuatro son las mismas y dos mejoran menos de un 0,3 %: no compensa mover a quien ya la sigue.

**En las guías.** El único sigue siendo la compra barata hasta que salen los raros, y cada una dice cuánto pierdes si te quedas con él.

## 28-12-2026 · Las flechas de los Tiradores saltan

**De dónde sale.** De las arqueras de la Exploradora. La cuenta de grupos trataba cada flecha de un Tirador esqueleto como un golpe a uno solo, y la gema acepta Encadenamiento III y Perforar III.

**Qué cambia.** Encadenamiento III, en el sitio de Brutalidad II. Notas de la web:

| Ejército | Grupos | Andando | Jefes |
|---|---|---|---|
| Lluvia de flechas | de 58 a 90 | de 37 a 34 | de 48 a 45 |
| Marea de huesos | de 50 a 64 | de 40 a 38 | de 46 a 44 |

Lluvia de flechas pasa a ser la segunda contra grupos, detrás de Frost Thunder, y su texto la presenta ya para mapas. Para jefes, la guía dice que vuelvas a Brutalidad II.

**Las dudas, en contra.** Con el grupo más junto, 71; con veinte monstruos, 79; con el doble de vida, 63; si solo saltara a uno, 72. Sin saltar se quedaba en 51 con esa misma gema.

**Descartado.** Tiradores en lugar de los Magos de escarcha de Cortejo fúnebre, o de parte de las Guardias en Hueste impía, Los que no mueren y Legión vaal: lo que ganan en grupos lo pierden andando y contra jefes, y la media no se mueve más de dos puntos.

## 28-12-2026 · La Hechicera, cerrada

**De dónde sale.** El encargo de cerrar las clases una a una: buscar ejércitos propios, mejorar los dominados y decir qué se descarta.

**Qué cambia.** Notas de la web:

| Ejército | Campaña | Andando | Grupos | Jefes | Nota |
|---|---|---|---|---|---|
| La plaga | de 31 a 36 | de 37 a 46 | de 47 a 48 | de 36 a 51 | de 38 a 45 |
| Arena y sangre | de 28 a 33 | de 36 a 43 | de 33 a 35 | de 35 a 67 | de 33 a 45 |

- **Acometida desde el segundo set**, con su señal y sus lobos, como en el Druida y la Exploradora. Desesperación sale: daba menos de un 2 %.
- **Arena y sangre es ahora la de los jefes.** Perdía en todo con La plaga. Lleva de serie dos Clérigos esqueleto y la Ofrenda de dolor, desde el nivel 52. Contra jefes empata con El zoo, y fuera de la Bruja solo le gana El gorila.
- **Fractura de Navira, con un Cangrejo tropical.** Es lo que más se nota en campaña, y la guía lo descartaba porque «ese suelo casi siempre lo tienes que poner tú». Lo pone el cangrejo. Entra en lugar de Maldición de Kelari, que nadie contaba, y con la segunda ascendencia.
- **Presupuestos**, los mismos que en las demás: la de inicio sale por 28 exaltados.

**Si fallan los supuestos.** Todos a la vez: La plaga se queda en 30 andando y 27 contra jefes; Arena y sangre, en 23 y 26. El que más pesa es que los lobos de Acometida no se queden al cambiar de arma.

**El árbol, igual.** Cinco búsquedas con los ejércitos nuevos llegan al que ya había. La ruta de comparación, la de las otras dos ascendencias, sube un poco.

**Descartado.**

- **Las 586 criaturas** con su árbol. Por delante de las hormigas solo salen lanceros y ballesteros del acto 3 y del 4, que ya se descartaron en la Exploradora, el Emboscador del risco, que en partida esquiva más que pega, y la Guardia vaal, que es de la Bruja: pega un 27 % más andando y un 18 % más contra jefes, pero limpia los grupos más despacio. Los magos y espectros de hielo, fuego y rayo no llegan ni a la mitad.
- **Líneas ley baryánicas**, **Rayo viviente** y **una bestia con rastro de hielo**: [COMBOS](guias/COMBOS.md#descartados).
- **Los genios solos.** Kelari y Navira, sin ejército, hacen una cuarta parte del daño contra jefes.

**Corregido de paso, y es de seis clases.** El truco para jefes mandaba tallar dos Guerreros esqueleto para clavar en ellos la Ofrenda de dolor. No se puede desde la 0.2.0: los dan siete bases de cetro, y el de augurio no es una. Lo avisó Codex en la propuesta 49, porque en `hechicera-arena.build` no salía ningún esqueleto. Ahora son dos Clérigos, que cuestan lo mismo y se tallan desde el nivel 52. Tienen que ser dos: la estaca dura seis segundos y quien cae en ella tarda hasta ocho en volver solo, pero el otro lo levanta cada cinco. A la Cazadora le decíamos que con uno bastaba. Danza macabra pide dos esqueletos por estaca, así que Arena y sangre no la lleva. Dos pruebas lo vigilan: quien lleva una ofrenda tiene a la vez un esqueleto, y ninguna página manda tallar lo que no se talla.

**Para mirar en partida.** Cuántas púas lanza el cangrejo y si dos charcos cuentan dos veces: [COMBOS](guias/COMBOS.md#qué-mirar-en-el-juego).

## 28-12-2026 · Arqueros para mapas en la Exploradora y el Mercenario

**De dónde sale.** El mismo encargo, con el Mercenario. Al buscarle tropa salió que a Path of Building le faltan unas 110 criaturas de la 1.0, casi todas de los actos 5 y 6. Están medidas aparte, con sus fichas de poe2db. Por daño ninguna pasa de la Hormiga picadora pálida. Contra los grupos destaca una, el Tirador maraketh.

**Qué cambia.** Notas de la web:

| Ejército | Campaña | Andando | Grupos | Jefes | Nota |
|---|---|---|---|---|---|
| La escolta de Asala, nuevo | 48 | 26 | 78 | 21 | 43 |
| La marabunta | 48 | 51 | 47 | 42 | 47 |
| Arqueros a sueldo, nuevo | 64 | 22 | 88 | 15 | 47 |
| La cohorte | 64 | 74 | 22 | 49 | 52 |
| La compañía | 58 | 57 | 21 | 50 | 47 |

- **Son el mismo personaje con otra gema.** No cambian ni el árbol ni el equipo. Las guías dicen qué gema llevar a un mapa y cuál a un jefe, y desde cuándo: con el equipo de mapas, no antes.
- **La partida, con Arqueras cultistas, sale de la Exploradora.** Tardan un tercio más que los Tiradores.
- **La artillería del Estratega**, contada también contra un grupo: [COMBOS](guias/COMBOS.md#exploradora-y-mercenario-arqueros-que-vacían-mapas).
- **Pasión de Daresso desde el nivel 65**, en lugar de la Runa de renombre. Hace lo mismo por 6 exaltados, cuando la runa costaba 56.
- **Presupuestos del Mercenario.** Sus guantes con rareza le cuestan el mazo: Chober Chaber a una mano pide los Dedos de árbol.
- **Cada ascendencia, también contra los grupos**, en la tabla de todas las guías. La de un ejército que solo es para mapas se elige por esa columna.

**Descartado.** Soldados gemita, ballesteros, lanceros, las auras de los tótems y las explosiones del Cazador de brujas: [COMBOS](guias/COMBOS.md#descartados).

**Para mirar en partida.** Los puntos 10, 13 y 14 de [COMBOS](guias/COMBOS.md#qué-mirar-en-el-juego).

## 28-12-2026 · La primera tanda de la auditoría: el control y las comprobaciones

**De dónde sale.** De una auditoría de deuda técnica de todo el repositorio, hecha el 27-12. Dio 54 hallazgos, y Ghenwy pidió arreglar los altos y los medios. Esta tanda lleva los que no tocan archivos que otro hilo tenga abiertos.

**Qué cambia.**

- **El control de privacidad ve diez casos más.** De 18 casos de prueba veía 5, y ahora ve 15: rutas como las escriben Git Bash y WSL, con la unidad en minúscula y de red; texto de dos bytes por letra; credenciales sin comillas, cabeceras `Bearer`, claves con guion bajo y direcciones de aviso de Discord; el usuario y el equipo pegados a un guion bajo o una cifra; modelos de procesador y de gráfica; imágenes incrustadas en una página, y credenciales de contenido que nombran a alguien.
- **macOS tiene su propio flujo.** Tres o cuatro ejecuciones de cada diez de «Offline core» y «Desktop» acababan en rojo porque la máquina de macOS no llegaba.
- **GitHub pasa ocho guiones de PathFinder más** y, en Windows, las pruebas de Rust de la lectura de pantalla. Solo corrían en el PC de desarrollo.
- **`core` y `navegadores` informan en todas las propuestas**, y así se pueden exigir para unir.
- **ESLint y Clippy cuentan sus avisos** y los comparan con `herramientas/linea-base.json`. No arreglan ninguno: avisan si crecen.
- **Cada semana se pregunta a OSV** por los componentes que se compilan para Windows.
- **`SECURITY.md`** dice cómo avisar de un fallo en privado. `docs/publicar.md` dice qué comprueba GitHub en cada propuesta y qué exige para unir.

**Decisiones.**

- El control deja fuera a propósito `~/` y `%USERPROFILE%`, que no nombran a nadie, y los usuarios de tres letras o menos, que no se pueden buscar sin falsas alarmas.
- La credencial C2PA de los renders se admite mientras no nombre a nadie. El control la lee en WebP, PNG y JPEG.
- Al subir a un segundo remoto, el gancho no repasa lo que ya está en el repositorio público. A ese lo reconoce por su dirección y no por llamarse `origin`, y solo si el remoto baja de él y sube a él. Lo que solo está en otro remoto se sigue revisando al ir al público.
- El control no lee como texto los bytes de una imagen incrustada. En base64, cualquier regla acaba saltando por azar.
- ESLint no mira `no-undef`: las páginas comparten nombres entre archivos por el orden de carga. Tampoco reglas de estilo, que empeorarían con cada cambio normal.
- «Desktop» no se exige para unir. Sus compilaciones por rama son los kits de desarrollo, y hacerlo informar en cada propuesta doblaría la compilación de Windows.
- No hay `dependabot.yml`: nadie pidió propuestas automáticas de actualización.

**El repaso.** Antes de sacarla de borrador, un revisor con contexto nuevo leyó la rama entera. Lo más serio: la regla nueva de rutas de Git Bash saltaba dentro del base64 de las imágenes incrustadas, más de una vez por cada mega. `portal/js/datos-escenas.js` lleva casi un mega, así que lo normal era que cortara su siguiente regeneración. Además, el gancho se fiaba de cualquier remoto llamado `origin`, y la revisión automática de GitHub vio después que tampoco bastaba con mirar de dónde baja un remoto: puede subir a otro sitio. Un archivo movido fuera de su carpeta, o con tilde en el nombre, hacía que `core` y `navegadores` se saltaran las pruebas. Un Clippy que no llegaba a compilar contaba como una mejora. Un binario que parece texto de dos bytes dejaba de pasar por la búsqueda de rutas. Y los trabajos de las comprobaciones exigidas no tenían límite de tiempo. Está corregido, y cada arreglo tiene una prueba que falló antes de escribirlo.

**Falsas alarmas que pueden llegar.** Las reglas nuevas saltan con una división encadenada entre variables de una letra, con una dirección que empiece por una carpeta de una sola letra, con un nombre largo con cifras asignado a `token` o a `secret`, y con una frase que cite un modelo de gráfica. Hoy no hay ninguna en el repositorio. Si aparece una, se añade el caso a las pruebas y se ajusta la regla, como dice `docs/privacidad.md`.

**Comprobado.** `npm test`, 499 pruebas y ningún fallo; 36 son nuevas, y las que piden un comportamiento nuevo fallaron antes de escribirlo. El control, sin hallazgos en el repositorio, en la web montada ni en los commits sin publicar de las demás ramas del PC de desarrollo. Con las 563 imágenes del repositorio incrustadas una a una en una página, ninguna hace saltar nada; antes del repaso saltaban 75. En GitHub, los ocho guiones pasan en Linux, las pruebas de la lectura de pantalla en su Windows, y el flujo de macOS arranca y pasa. Una infracción añadida a propósito pone el análisis en rojo. OSV: 453 componentes, ninguno con fallos que afecten a Windows.

**Lo que enseñó el propio control.** Cortó la primera subida de esta rama: un flujo llevaba escrita la carpeta de inicio del servidor de GitHub. Se quitó la ruta fija y se rehicieron los dos commits, que no habían salido del PC.

**Sin comprobar.** Que una propuesta que solo toque documentos reciba `core` y `navegadores` con lo demás saltado: esta toca los flujos, y lo ejecuta todo.

**Para después.** La redacción nueva de las reglas de la casa, en `AGENTS.md` y al principio de `docs/publicar.md`: son de Ghenwy y esperan su visto bueno, así que van en su propia propuesta. Y la segunda tanda: el progreso guardado que deja de valer, el lector jugando en grupo, las páginas que faltan en el recorrido, los nombres para lectores de pantalla, el generador de guías y la tabla de nombres en español.

## 28-12-2026 · El Guerrero cambia de tropa

**De dónde sale.** El encargo de cerrar las clases de esbirros, con el Guerrero. Era la más floja, con 28 y 25 de nota.

**Qué cambia.** Notas de la web, antes y ahora:

| Ejército | Campaña | Andando | Grupos | Jefes | Nota |
|---|---|---|---|---|---|
| La vieja guardia, antes Guerreros de terracota | 32 → 36 | 28 → 36 | 23 → 43 | 30 → 37 | 28 → 38 |
| La guardia de hierro, antes La forja de terracota | 24 → 27 | 25 → 32 | 22 → 49 | 28 → 34 | 25 → 36 |

- **Tres capturas en lugar de una.** Soldados de terracota en el acto 2, Asesinos orok en el 3 y Guardias eternos desde el 4. Las direcciones de las guías no cambian: siguen siendo `guerrero-terracota` y `guerrero-herrero`.
- **El estandarte, con Pasión de Daresso** en lugar de la Runa de renombre, como ya hizo el Mercenario. Contra un jefe final contamos un golpe cada dos segundos y medio, y no cada cuatro.
- **Presupuestos del Guerrero.** En la bolsa del Herrero no entra ninguna armadura: la suya tiene que ser normal.
- **Un error.** La guía decía que el Adalid no da nada a los soldados. Los espíritus de sus tótems sí ayudan, y mucho; plantarlos sin parar es lo que cuesta.
- **La lista de espectros.** El Guardia eterno entra el tercero. Y a la Guardia vaal le sumábamos su golpe normal también mientras lanza la granada: parecía un 25 % mejor de lo que es, y las demás, peores. Las notas de los ejércitos no lo notan, porque salen de otra cuenta.
- **poe2db pasa sus páginas en español de `/sp/` a `/es/`.** La dirección vieja da error. Cambiadas todas las nuestras.

**De dónde salió la tropa.** A 417 de las 586 criaturas de Path of Building les falta alguna habilidad: está en su lista y no en sus datos. Miradas sus fichas de poe2db, que son 310 porque varias comparten nombre, solo una cambia de puesto entre las que recomendamos. El Guardia eterno pasa de no destacar a ser el mejor soldado después de la Guardia vaal, por un golpe en área de un 250 % cada tres segundos.

**Un fallo de medida, antes de publicar.** Repartíamos ese golpe entre todos los que da, y entonces cada uno mataba también a los de al lado: contra los grupos salía 50. Contado aparte, como lo que es, son 43. Lo hace `fuerte`, en `grupo.cjs`.

**Descartado.** Gritar para reventar cadáveres, el arma viviente con un mazo grande, los tótems y los demás soldados: [COMBOS](guias/COMBOS.md#descartados) y la propia página de la clase.

**Para mirar en partida.** Los puntos 15 y 16 de [COMBOS](guias/COMBOS.md#qué-mirar-en-el-juego).

## 28-12-2026 · El Monje, y se acaban las clases

**De dónde sale.** El encargo de cerrar las clases de esbirros. Era la última, con un solo ejército y 59 de nota.

**Qué cambia.** Notas de la web, antes y ahora:

| Ejército | Campaña | Andando | Grupos | Jefes | Nota |
|---|---|---|---|---|---|
| La llama morada | 73 → 86 | 81 → 94 | 25 → 41 | 56 → 84 | 59 → 76 |
| Arqueros del sueño, nuevo | 86 | 41 | 85 | 38 | 63 |

- **La llama morada, cuarta de todas** y la primera que no es de la Bruja. Lo que le faltaba no eran tropas, sino cuerpos sin Espíritu: los lobos de Acometida también arden.
- **Arqueros del sueño, para mapas.** El mismo personaje con otra gema. Los Tiradores maraketh salen en El sueño de Asala, y quien los captura es quien sueña despierto. Tiran desde tu lado, que es donde llegan las llamas.
- **Árbol nuevo para los dos**, buscado desde seis puntos: cuatro acaban en la misma ruta, y las otras dos se quedan casi igual. El del Guerrero, vuelto a buscar con sus Guardias eternos desde cinco, no mejora: era ya el mejor. Gana Ejército prescindible, por los lobos, y más alcance para recoger.
- **Presupuestos**, que eran los que faltaban. Las ocho clases los tienen ya.

**Lo que se ha intentado tumbar.** Notas de andando, grupos y jefes de La llama morada si falla cada supuesto: con la mitad de llamas, 74, 32 y 63; sin lobos ni señal, 83, 29 y 58; con la mitad de lobos, 89, 31 y 80. La guía de antes hacía 82, 25 y 57. Si cada Guardia acertara una granada de tres, y no dos, 60, 34 y 54. Los arqueros, si las flechas no saltan, pasan de 85 a 54 contra grupos.

**Precios del 28-12-2026.** En la Cazadora, la segunda forja de Garras de la tiranía cabe ya en la bolsa de 30, y la guía mandaba comprarla otra vez por 0 exaltados. El texto lo tiene en cuenta. poe.ninja ha movido los flujos de forja a la lista de Expedición.

**Un fallo de la ficha.** En la guía de arqueros, la hormiga de mientras subes salía con las asistencias de la Guardia vaal y «para los jefes». Ninguna otra guía juntaba las dos cosas.

**Descartado.** Rejuvenecimiento de Khatal fuera del Monje, Área concentrada en las granadas y los anillos de remanentes: [COMBOS](guias/COMBOS.md#descartados). Más tropas, en la página de la clase.

**Para mirar en partida.** El punto 17 de [COMBOS](guias/COMBOS.md#qué-mirar-en-el-juego).

## 28-12-2026 · Cuerpo para el Tirador maraketh y el Guardia eterno (portal 0.31.0)

**De dónde sale.** Eran las dos tropas que salían como una llama. El primero lo llevan ya tres guías, y el segundo es la tropa entera del Guerrero.

**Qué cambia.**

- **Dos figuras**, con dos poses cada una, su ficha y su vuelta para girarlas con el dedo. El bestiario pasa de 41 a 43, y toda la tropa de las guías tiene ya la suya.
- **La portada levanta los dos ejércitos del Monje.** Ya son veintisiete, y la guía de Duelista.
- En los puntos débiles del Monje, «lo menos seguro es cuántas llamas recoges» dice ahora «depende de las llamas que recojas». La cuenta es la misma.
- `cobertura.cjs` daba por pendiente el jabalí domado, que ya usa el retrato del otro.

**Mirar antes de modelar.** El primer Tirador maraketh se escribió con turbante y barba, por el nombre y una captura borrosa. Es una arquera con un tocado altísimo, y hubo que rehacerla entera. La web de Gaming with Daopa enseña el modelo de cada monstruo: la dirección está en [AMPLIAR](portal/AMPLIAR.md#antes-de-modelar-mira-la-criatura-del-juego).

## 28-12-2026 · La segunda tanda de la auditoría: lo que tocaba archivos de otros hilos

**De dónde sale.** De la misma auditoría del 27-12. Esta tanda lleva los arreglos que tocan archivos del portal, de las guías y de PathFinder, avisando antes a cada hilo. En la web sale como portal 0.31.1.

**Qué cambia.**

- **El progreso guardado de PathFinder ya no se pierde por un dato que deja de existir.** Una zona o un tipo de paso que desaparecía en una versión nueva dejaba todo el progreso sin leer, y la página no volvía a guardar. Ahora cada perfil conserva lo que sigue valiendo y toma el valor de fábrica en lo demás. Lo que no se puede leer de ninguna manera se queda como está hasta pulsar «Empezar de cero». En los dos casos queda copia de lo anterior.
- **El recorrido de la web abre las ocho páginas que no abría**: siete clases y la de «no encontrado».
- **Los enlaces del índice lateral y dos botones del bestiario dicen su nombre a un lector de pantalla.** En pantallas anchas eran 165 enlaces sin nombre. A los dos botones les faltaba la palabra que se ve escrita.
- **Una prueba compara el árbol que publica cada guía con las rutas resueltas que están en Git.** Corre en GitHub, sin los datos del juego.
- **Las pruebas de PathFinder corren también cuando cambia un archivo del portal, de las guías o del optimizador que lleva dentro.**

**Decisiones.**

- El lector de `Client.txt` jugando en grupo sale de esta tanda. La regla que se probó daba la partida al personaje que el registro ya conocía, y fallaba al empezar un personaje nuevo junto a alguien a quien el registro ya había tomado por un personaje propio. Los lectores quedan como estaban y el arreglo va en su propia propuesta.
- Un perfil guardado al que le falta casi todo se repara y se vuelve a guardar. Antes se rechazaba entero para no pisarlo; ahora se guarda copia de lo que había.
- La prueba de las rutas no compara la unción. La que publica cada guía se calcula para su ejército, y la del archivo de rutas es la del árbol. El generador de guías no se ha tocado: ya se paraba si falta una ruta.
- La página de «no encontrado» parte sus enlaces de la raíz del sitio y abierta como archivo no carga nada: el recorrido le sirve la carpeta del portal desde un servidor local.
- El filtro de `core` está escrito dos veces, para las propuestas y para las subidas, y nombra uno a uno los archivos que copia `pathfinder/tools/prepare.mjs`. Una prueba ata las dos listas a esa.

**Tras el repaso.** Un revisor con contexto nuevo leyó la tanda entera. Nada crítico, y esto, arreglado con su prueba antes:

- «Empezar de cero» solo sale cuando lo guardado no se puede leer. Salía con cualquier fallo al leerlo, también si fallaba la página, y un progreso sano podía acabar sustituido por uno vacío.
- Cada copia de lo anterior se guarda con su propia clave. Con una sola, la segunda reparación pisaba la copia de la primera.
- El aviso de reparación ya no dice «lo marcado se conserva» cuando alguna marca no se ha podido conservar.
- Después de empezar de cero, la página vuelve a enseñar sus avisos, y el botón se quita si otro aviso ocupa el sitio del suyo.
- En la página de «no encontrado», que se sirve por HTTP, el recorrido no veía un archivo que faltara. Ahora mira también las respuestas.
- Dos fichas del bestiario decían dos veces la palabra visible: se añade delante solo cuando el nombre no la llevaba.
- El filtro de `core` no puede escribirse con algo que solo entienda JavaScript, y la prueba avisa si `prepare.mjs` copia de fuera de otra manera.

**Comprobado.** `npm test`, 525 pruebas y ningún fallo. Las 193 pruebas de PathFinder y sus 16 guiones de navegador. Cada arreglo tiene una prueba que falló antes de escribirlo. El recorrido, 22 páginas a tres anchos. Con axe-core, a dos anchos, de 165 enlaces sin nombre a ninguno, y los dos botones del bestiario que no decían la palabra visible, tampoco.

**Sin comprobar.** Nada de esto se ha visto en partida. El programa de Windows no se ha compilado en el PC de desarrollo con estos cambios; lo compila GitHub.

**Para después.** El lector jugando en grupo y los datos del juego en GitHub, para que no se salte ninguna prueba, cada uno en su propia propuesta. La página de laboratorio de PathFinder tiene nueve botones con el mismo fallo de nombre: avisado a su hilo.

## 28-12-2026 · Cada ascendencia, con la unción que le toca

**De dónde sale.** De la auditoría, y en la web sale como portal 0.31.2: `ascendencias()` usaba la unción guardada junto al árbol, y no la que recomienda la guía. El árbol lo comparten varios ejércitos, y la mejor unción cambia de uno a otro.

**Qué cambia.**

- **El Liche salía peor de lo que es** en la tabla «¿Y con otra?» de la Bruja, hasta 7 puntos en una columna. Con zombis gana a la Infernalista por un 6 %, y no por un 4 %. Con los demás ejércitos se queda más cerca. Ninguna guía cambia de ascendencia.
- **En el Mercenario**, la columna de grupos de sus arqueros se mueve entre 3 y 7 puntos.
- Una prueba compara la columna de cada ejército con su propia guía, en los que no llevan la unción de su árbol. Con la cuenta de antes, falla.

## 28-12-2026 · Jugar en grupo: de quién es cada partida

**De dónde sale.** De la auditoría del 27-12. Salió de la segunda tanda porque la primera regla que se probó fallaba en un caso. La segunda, del hilo de Mission Companion, la leyó el hilo del portal antes de unirla y encontró otro: dos amigos que empiezan a la vez en la playa. Si el amigo llegaba antes al nivel 2 se quedaba con la partida, el jugador pasaba a ser su acompañante y ya no salía nunca, que es peor que lo que había. La tercera dejaba sin dueño lo dudoso, y el portal vio lo que costaba: a quien empieza con un amigo se le perdía la primera tarde. La de ahora mira el registro entero antes de decidir ninguna partida, y sale de medir muchas con un simulador.

**Qué cambia.**

- **Quien sube de nivel a tu lado ya no pasa por un personaje tuyo.** El juego nombra a todo el que sube cerca y no dice cuál es el jugador, y los lectores se quedaban con el primero. Con que un compañero subiera antes en una partida, el optimizador lo guardaba como personaje, la guía de su clase tomaba su nivel por el tuyo y PathFinder le abría un perfil y marcaba en él tus pasos.
- **Las cuentas de las pasivas.** El juego apunta las pasivas que pone y devuelve el jugador, y las de nadie más. Recorriendo la partida en orden, a un nombre le salen las cuentas si con sus subidas, los puntos que avisa el juego y lo devuelto nunca se pone una pasiva sin tener punto.
- **Antes de decidir, el registro entero.** Una prueba es una partida en la que algo no sale sin contar ninguna subida y le salen las cuentas a uno solo de los que suben. Con dos pruebas, un personaje es seguro. De dos seguros que suben en la misma partida solo uno puede ser del jugador, y se queda el que tiene más. Y todo el que sube alguna vez en la misma partida que un seguro es su acompañante. Así vuelven al jugador las partidas que eran de nadie, y el compañero al que el registro tomó por personaje antes de saber nada deja de salir.
- **Cada partida, por orden.** Un personaje seguro, si es el único de ellos que sube. Aquel al que le salen las cuentas, si es uno solo. Un personaje que ya se conoce. En la primera playa, quien sube al nivel 2, si es uno solo. Un nombre nuevo que sube solo, si donde empieza no se había quedado nadie o si allí acabó una partida de nadie, y solo mientras el registro no haya enseñado dos nombres en una partida. Un acompañante no cuenta en ninguna. En lo demás decide el sitio, como cuando no sube nadie.
- **A nadie se le apunta de acompañante por una suposición.** Solo a quien sube en la partida de un personaje al que alguna vez le han salido las cuentas.
- **Está en dos sitios que deciden igual:** el resumen que comparten las páginas, `portal/js/resumen.js`, y el lector del programa, `pathfinder/desktop/src/log.rs`. Los lectores de PathFinder y del optimizador no cambian: les llega un solo nombre por partida.
- **El resumen decide al final**, con el archivo leído entero. Guarda cada partida con las zonas justas y en copia, para que el archivo no se quede en la memoria. El lector del programa guarda cada zona una vez por partida.
- **El optimizador** decía «sube a nivel 2» a quien aún no tenía personaje. Ahora dice que suba un nivel, gaste el punto y vuelva a leerlo, y que en grupo es mejor a solas.

**Decisiones.**

- Las cuentas se llevan con saldo. La primera versión usaba una señal estricta (se pone alguna pasiva, no se devuelve ninguna y no llega ningún punto), que fallaba cada día que el personaje recibía puntos de misión o cambiaba una pasiva. Lo que hacía desconfiar de contar se resuelve así: cada pasiva cuenta una vez mientras no cambie de estado, porque el juego repite líneas; un punto de set de armas vale por dos; y desde que se pone una pasiva de ascendencia la partida no prueba nada más, porque no gastan de estos puntos y alguna los regala.
- Las pruebas se cuentan en el registro entero, sin saber aún de quién es cada partida. Contarlas a la vez que se decide dejaba fuera al jugador: si una casualidad le daba pronto una prueba a su compañero, el jugador pasaba a ser su acompañante y ya no juntaba ninguna.
- Para dar por seguro a un personaje hacen falta dos pruebas. Con una, en los registros cortos el compañero se queda más veces con todo. Con tres se tarda más en recuperar lo que quedó sin dueño.
- De dos seguros que suben juntos se queda el de más pruebas, y con las mismas ninguno vale más. Dos nombres que suben en la misma partida no pueden ser los dos del jugador: el juego escribe una línea de entrada cada vez que se entra con un personaje, también al cambiar sin cerrarlo. Comprobado con un registro real.
- Las cuentas van por delante del nombre conocido. Es lo único que saca al jugador de un mal comienzo, cuando el registro ha tomado a su compañero por un personaje.
- Una playa con dos que llegan al nivel 2 no es de nadie. Y en cuanto el registro enseña un grupo, un nombre nuevo solo nace por sus cuentas o por llegar al 2 en la playa.
- Una partida que no se puede atribuir no es de nadie. Quedarse con un compañero es peor: desde entonces se le dan todas las partidas en las que sube.
- La regla se decide en el resumen y no en cada lector de la web. Así el resumen tampoco guarda nada de quien va contigo.
- Los avisos de puntos se leen igual en los tres lectores: una cifra del 1 al 9. El resumen admitía dos, y con las cuentas esa diferencia podía cambiar de quién era una partida.
- Probado y descartado, con cifras: pedir dos pasivas sin explicar en vez de una, dar la partida al que mejor explica las pasivas aunque no le salgan todas, quitar de personaje al conocido que sube junto a uno probado, y cuatro retoques que salían del repaso y no movían nada.

**Medido.** Con un simulador que inventa registros y sabe de quién es cada partida. No está en el repositorio. El primero repetía registros por un fallo en su generador de azar, y sus cifras salían de poco más de cien registros distintos; estas son de 3.000 distintos por forma de jugar. Partidas dadas a quien no es del jugador, con los lectores de antes y con la regla nueva: dos que empiezan juntos y siguen juntos, del 40,9 % al 1,5 %; siempre con un amigo, del 39,8 % al 3,3 %; a veces con un amigo, del 15,9 % al 0,8 %. Sin dueño se quedan el 11,0 %, el 12,5 % y el 7,9 %, frente al 3,0 %, el 6,0 % y el 7,6 % de antes. Con registros largos, de 20 a 60 partidas, que es lo que tiene quien lleva tiempo jugando, a quien no es van el 0,0 %, el 0,1 % y el 0,0 %, y sin dueño se quedan el 0,0 %, el 3,9 % y el 7,2 %. Jugando solo no sale ningún personaje que no sea del jugador. En 5 de 3.000 registros cortos la última partida va a otro personaje suyo; antes, en 4. En los largos, en ninguno.

**Donde es peor que antes.** Se ha contado también en cuántos registros el jugador no sale nunca y sí alguien que no es él. Los lectores de antes le quitaban muchas partidas, pero en un registro largo casi siempre le daban alguna. Con la regla nueva y registros largos, quien ayuda a tres amigos casi sin subir de nivel no sale en 124 de 600; antes, en 11. Quien juega en grupo y guarda puntos, en 10; quien juega siempre con un amigo, en 1, y en 2 si su registro empieza a medias; antes, en ninguno. Con registros cortos pasa menos que antes en todas las formas de jugar en grupo menos una: el registro que empieza a medias y siempre con un amigo, 217 de 3.000 frente a 185. Ayudando a tres, además, va a quien no es el 21,5 % de las partidas de los registros largos: antes era el 70,4 %, pero ahí el jugador casi nunca prueba nada, y el simulador le hace gastar puntos guardados a deshora, que es justo lo que engaña a las cuentas. De todo ello se sale subiendo de nivel a solas y gastando el punto, hasta juntar más pruebas que el compañero.

**Si el punto se gasta más tarde.** Las cifras de arriba suponen que el jugador gasta el punto nada más subir, antes de que suba quien va con él: así la partida prueba de quién es. Lo vio el hilo de Mission Companion. Con los mismos registros, pero gastándolo cuando ya han subido todos, se quedan sin dueño más partidas: empezando juntos y siguiendo juntos, el 26,5 % en lugar del 11,0 %, y siempre con un amigo, el 19,2 % en lugar del 12,5 %. A quien no es van el 3,4 % y el 5,0 %, que con los lectores de antes eran el 40,9 % y el 39,8 %. Y el jugador no sale nunca en más registros: con los cortos y siempre con un amigo, en 155 de 3.000, que antes eran 135; con los largos, en 9 de 600, y ayudando a tres, en 212.

**Comprobado.** `npm test`, 544 pruebas y ningún fallo. Los casos con nombre se escribieron antes que el código, en JavaScript y en Rust, y fallaban con la regla anterior. Cada pieza de la regla, cambiada a propósito, hace fallar alguna prueba: 73 cambios, 38 en JavaScript y 35 en Rust. La regla escrita aparte, el resumen de la web y el lector del programa dan lo mismo en 12.000 registros inventados, todos distintos, con ascendencias, líneas repetidas y registros empezados a medias. Con un registro real, el resumen y el lector del programa dan lo mismo que antes. Con un registro inventado de 192 MB y 14.000 partidas, el resumen de la web tarda 1,6 s en vez de 1,2 y se queda con 66 MB de memoria en vez de 208; el lector del programa, 1,4 s en vez de 1,3, con 38 MB de máximo en vez de 10. El optimizador, una guía y la demo de PathFinder, abiertos con registros de grupo: dicen algo en todos los casos, también cuando ninguna partida es de nadie.

**Sin comprobar.** Nada de esto se ha visto en partida: los casos de grupo son registros inventados, y el simulador reparte las costumbres de los jugadores como ha parecido razonable, no como se han medido. El programa de Windows compila en el PC de desarrollo, pero sus pruebas completas y Clippy los pasa GitHub.

**Lo que sigue sin saberse.** Está en [los límites](pathfinder/docs/companion.md#límites): los puntos guardados de una partida para otra, el personaje que el registro no vio nacer y el registro que empieza a medias con el compañero por delante.

**Para después.** Los datos del juego en GitHub, para que no se salte ninguna prueba. Dos pistas sin medir con esta regla: llevar la cuenta de los puntos de misión que se guardan de una partida para otra, que es lo que más engaña a las cuentas, y mirar los niveles que se saltan, porque a un personaje del jugador el registro le ve todas las subidas y a un compañero que también juega por su cuenta, no. Y en PathFinder, decir algo cuando el registro aún no deja saber quién es el jugador, como hace el optimizador.

## 28-12-2026 · PathFinder dice qué hacer mientras no sabe quién eres

**De dónde sale.** De lo que quedaba apuntado al acabar con las partidas en grupo, y de mirar qué había marcado el Companion después de una partida de verdad.

**Qué cambia.**

- **El aviso.** Con un registro que aún no deja saber qué personaje se lleva, la web decía que el archivo no tenía personajes, y el programa dejaba de marcar sin explicarlo. Ahora los dos piden lo mismo: subir un nivel y gastar el punto, a solas si se juega en grupo. Un archivo que no es el registro del juego sigue teniendo su propio aviso.
- **El nivel.** El programa solo lo ponía al día al entrar en el juego, y el panel lo usa para decir que una zona ya te queda baja. Ahora cambia en cada subida.
- **El personaje recién creado.** Si se abría AEON después de entrar con él y antes de su primer nivel, no se le reconocía hasta la siguiente entrada, y se quedaba sin su clase, sin su nivel y sin lo hecho antes de abrir AEON. Ahora basta con que suba.

**Decisiones.**

- El lector avisa de que alguien ha subido, no de quién. Por eso la guía vuelve a preguntarle al registro 0,7 segundos después y solo cambia el nivel si es el personaje del perfil abierto. Así no hay una segunda regla que decida quién es el jugador.
- En cada subida cambia el nivel y nada más. Volver a leer todo lo que demuestra el registro pisaría lo que el jugador ha corregido a mano desde que entró.
- A quien ha dicho «Deshacer» no se le vuelve a preguntar en cada nivel.

**Comprobado.** Los casos nuevos fallaban antes de escribir el código. `npm test`, 544 pruebas y ningún fallo. Quince guiones, catorce de navegador y el del lector. El programa de Windows, compilado con el lector de pantalla local, pasa cinco guiones con registros inventados, y en él se han visto los dos comienzos: con AEON abierto antes de entrar y después.

**Comprobado en partida.** Con la edición local, sobre una copia del progreso y del registro de una partida recién acabada. Estaba marcado todo lo que el registro demuestra y nada de más, y lo primero del panel era siempre del acto en curso. De ahí salió el fallo del nivel.

**Sin comprobar.** El aviso y el nivel, mientras se juega. En grupo, solo registros inventados.

## 28-12-2026 · Los datos del juego, en GitHub: ninguna prueba se salta

**De dónde sale.** De la auditoría del 27-12. Las pruebas del cálculo, 29 entonces, se saltaban en GitHub y en cualquier equipo recién clonado, porque les faltan datos del juego que no están en Git. Lo que comprobaba que una cifra publicada salía de la cuenta solo corría en el PC de desarrollo. Lo ha repasado el hilo de guías, que es dueño de las herramientas, y de mirarlo han salido dos arreglos suyos en los datos.

**Qué cambia.**

- **`guias/herramientas/datos-del-juego.mjs` trae los datos del juego.** Son 77 archivos de dos repositorios públicos: el árbol de pasivas que publica GGG y las tablas de Path of Building. Cada uno se pide por su revisión entera y se comprueba con su huella de Git, que está en `datos-del-juego.tsv` junto a su origen. Con ellos prepara las dos tablas que salen de esas, `skills.json` y `minions.json`. Lo que ya está bien no se vuelve a pedir.
- **Lo que las herramientas leen en español está en Git.** Leían páginas guardadas de poe2db, que no se suben. Ahora leen tres tablas de `guias/herramientas/datos/es/`: los nombres, el nombre y los textos de cada pasiva, y las criaturas. Las dos primeras las escribe `deriva-es.cjs`, que es la única herramienta que lee lo descargado, y las criaturas, `criaturas.sh`.
- **Sin la tabla de criaturas, la página de espectros falla.** Salía con los nombres en inglés y nada avisaba.
- **El flujo «Datos del juego»**, en cada propuesta y al llegar a `main`: trae los datos, con caché, pasa `npm test` entero y falla si alguna prueba se salta. No se exige para unir.
- **Del hilo de guías: los textos del árbol en español, al día.** El árbol era el de la 1.0.1 y sus textos, los de la 1.0.0. De las 4.473 pasivas del árbol publicado cambian 60. 34 decían otra cifra. 23 salían en inglés: 15 enteras, que son las que se ven de las 36 que no tenían nombre en la tabla, y 8 con el nombre en español y el texto, o parte de él, en inglés. Dos decían el efecto de antes con la misma cifra, y a una solo le cambia la redacción. Ninguna está en una ruta publicada: ningún ejército cambia.
- **Del hilo de guías: trece criaturas de la página de espectros salían en inglés.** Todas tienen nombre en español, y ya lo llevan.

**Decisiones.**

- Cada archivo se pide suelto, por su revisión. El plan decía clonar Path of Building a medias, pero pesa casi 2 GB y hacen falta 76 archivos.
- Las herramientas leen siempre las tablas de Git, no solo cuando faltan las páginas. Con dos caminos, el PC de desarrollo y GitHub podían dar guías distintas sin que nadie lo viera.
- `deriva-es.cjs` calcula las dos tablas antes de escribir ninguna y se para si se fuera a perder un nombre: es que falta alguna página de las de antes.
- La prueba que compara las tablas con las páginas guardadas no se salta donde faltan: pasa sin mirar nada, y su nombre lo dice. Las páginas no se pueden traer en GitHub, y una prueba saltada rompería la regla del flujo.
- Los datos del juego siguen fuera de Git. Entran 0,93 MB de textos del juego en español. Unas cuatro quintas partes ya estaban en el repositorio, dentro del árbol y de las guías publicados. El resto, unos 190 KB, no lo enseñaba ninguna página: unos 1.850 de los 2.793 nombres, de gemas y objetos que las guías aún no usan, y los textos de las pasivas de ascendencia y de las maestrías, que el árbol de la web no dibuja. El plan decía que todo eran textos «que las guías ya enseñan», y no era exacto.

**Comprobado.** Sin descargar nada, los 76 archivos de Path of Building y el árbol del PC de desarrollo coinciden por su huella de Git con los de las dos revisiones, y las dos tablas preparadas salen idénticas. Antes de los arreglos del hilo de guías, las tablas en español daban los mismos pares, en el mismo orden, y los mismos nombres y textos que lo descargado, y regenerar las guías y el optimizador no cambiaba ni un archivo. Después tampoco cambia nada al regenerar, con las páginas guardadas y sin ellas. `npm test`, con los datos y sin las páginas, 559 pruebas, ninguna saltada y ningún fallo. Las pruebas nuevas se escribieron antes que el código, y cada pieza de la herramienta y del flujo, cambiada a propósito, hace fallar alguna. En GitHub, el flujo nuevo trajo los 77 archivos en su primera ejecución y pasó las 559 pruebas sin saltarse ninguna: las del cálculo corrían por primera vez en Linux. En la segunda, con la caché, no trajo ninguno y pasaron las mismas 559. Comparadas una a una las 4.473 pasivas del árbol publicado con el árbol oficial: antes, 34 decían otra cifra y 23 llevaban alguna línea en inglés; ahora, ninguna.

**Sin comprobar.** Nada de lo que cambia en la web se ha visto en partida.
