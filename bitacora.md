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
