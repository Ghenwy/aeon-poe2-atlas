# CHANGELOG · AEON POE2 PathFinder

## Después de la alpha.14

Ya en la web. Al programa llega con la próxima versión.

### 28-12-2026 · Mientras no sabe quién eres, te dice qué hacer

- Si el registro aún no deja saber qué personaje llevas, PathFinder te lo dice y te pide que subas un nivel y gastes el punto, a solas si juegas en grupo. Antes, la web contestaba que ese archivo no tenía personajes y el programa dejaba de marcar sin explicarlo.
- En el programa, tu nivel se pone al día mientras juegas. Se quedaba en el que tenías al entrar.
- Si abres el programa con un personaje recién creado, lo reconoce en cuanto sube de nivel. Antes esperaba a que volvieras a entrar en el juego.

### 28-12-2026 · Jugando en grupo, la sesión es de tu personaje

- El juego nombra a todo el que sube de nivel cerca de ti. PathFinder se quedaba con el primero: si tu compañero subía antes que tú, acababa con un perfil a su nombre y con tus pasos marcados en él. Ahora reconoce cuál es el tuyo: aquel al que le salen las cuentas de las pasivas que pones, el que ya conoce o el que empieza de cero en la playa.
- Si de verdad no se puede saber, la sesión no es de nadie y no se marca nada, igual que cuando no sube nadie. Pasa, por ejemplo, cuando dos empezáis a la vez: se sabe en cuanto subes un nivel y gastas el punto antes de que suba el otro.
- Cuando a tu personaje le han salido las cuentas en dos sesiones, lo que se había quedado sin dueño vuelve a ser suyo, y quien sube con él deja de contar, también en lo ya leído.
- Lo que el registro no deja saber está en [los límites](docs/companion.md#límites).

### 28-12-2026 · El progreso guardado ya no se pierde por un dato que deja de existir

- Si una zona o un tipo de paso guardado deja de existir en una versión nueva, PathFinder pone ese dato al día y **conserva todo lo marcado**. Antes rechazaba el progreso entero y no volvía a guardar nada.
- Una marca en un estado que esa versión no conoce no se puede enseñar. Entonces el aviso lo dice, en lugar de dar por conservado lo que no se ve.
- Lo que había guardado antes del arreglo queda en una copia, en el mismo almacén del navegador o del programa. Cada copia va aparte: ninguna pisa a otra.
- Si el progreso no se puede leer de ninguna manera, sale el botón **Empezar de cero**. Guarda copia de lo anterior y no pierde lo que hayas marcado en esa sesión. Si lo que falla es la página y no lo guardado, el botón no sale.

### 28-12-2026 · Los enlaces de las mejoras permanentes vuelven a abrir

- poe2db cambió la dirección de sus páginas en español, y las fichas de las 34 mejoras daban error.

### 27-12-2026 · El Companion y cómo funciona, a la vista

- **Cómo funciona**, justo debajo del título, explica las dos formas de usar PathFinder: en la web o, en Windows, con el Companion encima del juego. La descarga estaba al final de la página.
- **Leer mi Client.txt** sale también en la portada. Si eliges otro archivo, como `LatestClient.txt`, o no tiene personajes, lo dice a la vista. Antes el aviso quedaba dentro de un apartado cerrado.
- El cuaderno de zona, las pruebas de campo y el registro del juego van plegados al final, con el aspecto del resto de la web. **Detectar zona desde Client.txt** se llama ahora **El registro del juego**.
- En el programa, el botón dice **Compactar (Companion)**.

## 0.1.0-alpha.14 · 27-12-2026

De la alpha.9 a la alpha.13 fueron ensayos locales, con la brújula. Esta sale sin ella.

### 27-12-2026 · Instalador para Windows

- La descarga pasa a ser un instalador en español. No pide permisos de administrador, deja AEON en el menú Inicio y, si quieres, en el escritorio. Se quita desde la lista de aplicaciones de Windows. El ZIP sigue, para quien prefiera no instalar nada.
- Tu progreso se conserva al pasar del ZIP al instalador, al cambiar de versión y al desinstalar. Solo se borra si lo marcas al desinstalar.
- **Código en GitHub**, en el menú del programa, abre el repositorio en tu navegador. El instalador y la lista de aplicaciones de Windows también lo enlazan.
- Si AEON ya está abierto, al abrirlo otra vez vuelve esa ventana. Antes se abría otra, y lo que marcabas en una de las dos no se guardaba.
- Sigue sin ir firmado: Windows avisa al abrir el instalador. [Por qué](../docs/publicar.md#publicar-el-programa-de-windows).

### 27-12-2026 · La página no salta al abrirse

- En el móvil, lo que hay debajo del nombre de la zona bajaba de golpe al terminar de cargar. Ahora su hueco está reservado desde el principio.

### 27-12-2026 · Ngakanu antes de tiempo no da la excavación por hecha

- Ir en barco a Ngakanu antes de tiempo marcaba La excavación como hecha y daba por dejadas atrás las mejoras del acto IV. Ahora AEON distingue esa versión de la isla, y también la de Arastas.
- Si ya te había pasado, se corrige solo la próxima vez que lea tu registro. Lo que marcas tú no se toca. [Cuándo](docs/companion.md#qué-demuestra-el-registro).

### 27-12-2026 · Lo que te dejas atrás, primero lo de tu acto

- Lo primero de la lista es siempre del acto en el que estás. En el acto III salía delante una mejora del I. Lo de otros actos queda plegado en **En otros actos** y no sale en la ventana compacta.
- AEON ya no dice que te dejas algo que puede que tengas. Las resistencias, la vida y las elecciones no quedan en el registro: en la ventana compacta pregunta **¿La tienes ya?**, con Sí y No.
- Lo de una zona en la que nunca has entrado sale como pendiente, no como dudoso. [Cómo decide](docs/companion.md#en-qué-orden).

## 0.1.0-alpha.8 · 26-12-2026

La alpha.6 y la alpha.7 fueron ensayos locales.

### 26-12-2026 · Descarga para Windows

- La primera versión que se puede descargar. Un ZIP con el programa, cómo abrirlo y las licencias. No se instala nada y no va firmado. [Qué lleva y qué no](docs/escritorio.md#descargar).
- Sin la brújula que lee el mapa ni los precios, que siguen en pruebas. Por eso el botón **Solo brújula** no sale: **Ver sin clics** abre el mismo visor.

### 26-12-2026 · Siguiente pasiva

- Una casilla nueva, apagada de fábrica, dice qué pasiva te toca al subir de nivel, según la guía del ejército que sigues. Con un trozo de tu árbol, lo que da y las tres siguientes. Solo en la aplicación de Windows. [Cómo decide y qué lee](docs/siguiente-pasiva.md).
- En modo compacto sale una línea mientras te quede un punto sin gastar.
- Si la ruta empieza en una zona del árbol que tu personaje aún no puede comprar, lo dice en lugar de mandarte allí.

### 26-12-2026 · Se marca solo

- Lo que demuestra tu registro se marca al leerlo, sin preguntar, en la web y en la aplicación. Una línea lo dice y se puede deshacer.
- AEON sabe con qué personaje entras por la zona donde lo dejaste. Si hay dos en la misma, o al registro le falta algo, no marca nada hasta que uno suba de nivel.
- **Confirmar de un vistazo** dice en qué fijarse: en el árbol del juego, lo que te falta sale con una interrogación. Si no hay ninguna, un botón las confirma todas.
- Los puntos de ese anillo vuelven a ser redondos. Con el aspecto nuevo salían alargados.

### 26-12-2026 · Una mejora que ya no existe

- **La Bestia ciega no da resistencia al rayo.** GGG cambió su recompensa por una runa en la 0.4.0. Las mejoras de campaña son 30, no 31. Si la tenías marcada, no pasa nada. [Por qué](docs/mejoras.md#resuelto-para-no-volver-a-añadirlo).
- **Todo lo que elegiste se puede cambiar.** También el elixir, la lección y los tatuajes. Antes decíamos que no estaba claro.

## 0.1.0-alpha.5 · 24-12-2026

### 26-12-2026 · ¿Dónde consigo las mejoras permanentes?

- **Ver todas las mejoras** abre una ventana con las 31 de los seis actos y las 7 que vienen después. Cada una dice qué da, en qué zona está, cómo se consigue, dónde se cobra y entre qué eliges. Una casilla la marca. [Fuentes y dudas](docs/mejoras.md).
- Antes había 19. Faltaban, entre otras, los +40 de espíritu de la Cripta infestada, el 5 % de maná de Navali, el +10 % al rayo de las Hermanas de Garukhan y tres libros.
- Los esquemas de zona dicen cuánto da cada mejora y separan al jefe de su recompensa. Los tres tatuajes de los Salones de los muertos se marcan por separado.
- El pantano de los azak se busca desde Los canales de Matlan, y los canales, desde las Ruinas de la jungla. Antes el esquema mandaba al Yermo.
- Beira da resistencia al hielo y los libros dan pasivas de set de armas, con las palabras del juego.

### 26-12-2026 · ¿Qué me dejo atrás?

- Un panel nuevo dice qué mejoras permanentes te has dejado en los seis actos, cuál conviene recoger primero, cómo llegar, los pasos y el porqué. [Cómo decide](docs/companion.md).
- Al avanzar sin recoger algo, avisa una vez. En modo compacto queda una línea con lo siguiente.
- Los pasos obligatorios se marcan solos hasta el final del acto VI. Antes se quedaba al entrar en el III.
- El espíritu se marca solo la primera vez que tu cuenta usa cada cráneo, porque el juego guarda un logro. También las dos primeras pruebas de ascendencia.
- Dices una vez qué perfil es tu personaje. Desde entonces AEON lo reconoce al abrir y recoge lo que hiciste sin él.
- **Confirmar de un vistazo** dibuja el anillo de mejoras de tu árbol de pasivas. Compáralo con el del juego y pulsa las que ya tengas.
- La web lee tu `Client.txt` entero, en tu navegador y sin enviarlo. Guarda un resumen sin nombres ni chat, el mismo que usa el optimizador, para no pedírtelo en cada página. **Olvidarlo** lo borra.
- El libro de Tujen, en el acto IV, marcaba el paso equivocado.

### 26-12-2026 · El mismo aspecto que el resto de AEON

- La guía, el laboratorio, la ventana de escritorio y el visor usan los estilos comunes de `portal/css/aeon.css`. Cambian los colores, las letras y los botones. No cambia qué hace cada cosa ni dónde está.
- En la web, la entrada tiene profundidad y la aguja de la brújula gira hacia el puntero.
- La aplicación de Windows abre con las luces encendidas. Solo se mueven mientras miras la ventana: al volver al juego se quedan quietas y no gastan gráfica. El modo compacto va sin ellas. Se apagan con la llama de la cabecera.
- Visor sobre el juego: fondo casi opaco, sin texturas ni sombras, y la flecha con el trazo entero.

### 24-12-2026 · Enlaces a la web

- La cabecera de la demo web lleva al portal y a las guías. En la aplicación de Windows no aparecen.

### 24-12-2026 · F9 lee también tus misiones · ensayo local

- La misma pulsación lee la lista de misiones y marca los pasos que el juego da por terminados, como los tres altares de Villafrey. La flecha va ya al siguiente. Un aviso dice qué se ha marcado y se puede corregir.
- Lo lee Windows en tu PC, sin conexión, y la imagen se descarta. Cubre 37 tareas de los actos I a V, con el juego en español o en inglés.

### 24-12-2026 · Menos vueltas atrás · ensayo local

- F9 ya no da por cerrada la salida que tienes delante cuando la línea azul tiene huecos. Eso hacía retroceder sin motivo.
- Ante un borde azul ancho la flecha va de frente. Antes iba al primer punto del borde, que podía quedar a un lado.
- Un destino a pocos pasos solo cuenta como alcanzado si no hay una pared en medio.
- Cada línea del registro justifica una sola recompensa. Al aceptar la recuperación, la misma línea podía ofrecer otra que no habías cobrado.
- La casilla **Ya crucé a la segunda explanada** de la Cantera Mawdun, en el Atlas, estaba siempre desactivada. Ya se puede marcar.

## 0.1.0-alpha.4 · 24-12-2026

### 24-12-2026 · Brújula que responde siempre · ensayo local

- F9 da una flecha en cuanto ve la posición del personaje. Ya no necesita un rótulo a la vista, una zona conocida ni que coincidan cuatro cálculos. Va al borde azul que más mapa abre por menos camino.
- Con el destino a la vista sigue el pasillo hasta él. Si se ve pero falta descubrir el paso, elige el borde que más acerca.
- Se acabó el vaivén entre dos salidas parecidas al volver a pulsar.
- **Mapas de esta zona** enseña las pistas y mapas de referencia, solo en una compilación local que los incluya. Si lo que hay en pantalla coincide con uno, F9 lo abre, sitúa al personaje y traza el camino hasta el siguiente objetivo.
- La numeración pasa a ser una sola, la de la aplicación. Las copias v6 a v6.5 fueron ensayos anteriores.

### 24-12-2026 · v6.5 de Windows · ensayo local

- Abrir el mapa del mundo ya no deja la zona sin identificar, no detiene F9 y no pone a cero los altares.
- Los avisos de puntos de pasiva de set de armas y las zonas a las que solo se llega tras un paso obligatorio marcan ese paso en el personaje activo. Un aviso dice qué se ha marcado y se puede corregir.
- Al conectar con el registro recordado se ofrecen los pasos ya superados por el último personaje jugado. Se aplican solo al pulsar **Marcar**.
- El espíritu, las resistencias y la vida no dejan línea en el registro del juego 1.0 y se siguen confirmando a mano.

### 22-12-2026 · [v6.4 de Windows](docs/motor-v64.md) · ensayo local

- El comparador usa 90 formas de 41 zonas con control de rotación, reflejo y ocultación. Se midieron 331 referencias y se conservaron los motivos de exclusión.
- La brújula comprueba el paso alrededor de una esquina, contrasta el regreso hacia el punto anterior y comprueba que los giros sugeridos puedan enlazarse. F9 separa las coincidencias de forma de las alternativas filtradas.
- De 11 a 13 lecturas con flecha por un cruce repetido en dos imágenes. Se retiraron las 26 direcciones bloqueadas artificialmente. Falta validar en partida.

### 22-12-2026 · [v6.3 de Windows](docs/v6.md) · ensayo local

- **Activar F9** junto a la brújula permite mantener abierto el panel normal o compacto. El panel sigue siendo interactivo y se excluye su superficie del análisis. La opción de minimizar abre el visor pasivo habitual.
- **Después** puede mostrar hasta tres giros posteriores a partir de la misma lectura. Se detiene la previsión ante trazados incompatibles, una esquina sin paso o el límite del tramo visible.
- Se reconoce otra variante de la cruz con los dos extremos superiores tapados. Los rótulos de control y transportador toleran daños leves si el icono y las demás filas concuerdan.
- El resumen de sesión cuenta cuántas lecturas anticiparon uno o varios giros. Falta contrastar los aciertos y el atajo físico en partida.

### 22-12-2026 · [Brújula v6.2.1 y guía de misiones](docs/v6.md) · ensayo local

- Brújula común a Micro, Compacto y Normal. El visor pasivo muestra el esquema de zona desde la entrada en los dos tamaños mayores. Volver a editar detiene F9 y conserva el giro vigente hasta su vencimiento original.
- 125 esquemas I–VI en español con identificación de nombres ES/EN. Pasos por personaje, requisitos locales, recuento de altares y recompensas separadas de los encuentros.
- v6.1 prioriza el acceso visible a la Mina desde la Cantera, admite continuidad por contornos y añade un recuento de motivos por sesión.
- v6.2 muestra las entradas posibles de Mina Mawdun, reconoce cruces desplazadas o parcialmente cubiertas y prueba un paso más corto en recodos con acuerdo de cuatro rejillas. El regreso indica cuándo centrar el transportador. La exploración admite puntos de control.
- v6.2.1 identifica también la cruz con una punta inferior naranja mediante el trazado de ambos brazos. Conserva la abstención si faltan el centro o los trazos de apoyo.
- Sigue pendiente verificar la utilidad en una partida nueva. El análisis F9 permanece solo en la edición de laboratorio de Windows.

- [F9 v5 de Windows](docs/vision-puntual.md#cruce-de-la-tumba-y-v5), solo en el ensayo local. Busca un primer tramo común hacia varias aperturas lejanas y anticipa un segundo giro cuando es inequívoco. Se detiene ante un cruce sin resolver y evita sugerir un nuevo ramal al llegar junto a una puerta.
- [Prueba reproducible de seis actos](tests/README.md#cruces-reproducibles-sin-el-juego) con 38 escenas y 232 solicitudes sintéticas en el visor. Se mantiene abierta la evaluación de campo.

- [F9 v3](docs/vision-puntual.md#avance-interior-con-v3) añade un primer movimiento de exploración hacia un pasillo cercano con Asinia pendiente. Distingue el paso corto, hace más visible el contador y descarta automáticamente la referencia que no encaja. La v3 falló al navegar desde un cruce hasta una apertura lejana.

- En el ensayo local de F9, búsqueda de bordes visibles en escenas conocidas de los seis actos y regreso temporal al transportador. Aviso de activación visible en modo compacto. [El recorrido de la Tumba con v2 falló](docs/vision-puntual.md#campo-con-v2).

- F8 ofrece el Atlas fuera de la guía del acto I. Un rombo azul sitúa una puerta visible cuando falta un primer tramo fiable. Se retira al caducar la lectura.

- [Ensayo F9 v2](docs/vision-puntual.md#incidencia-en-el-cementerio). Recorte del área visible del juego en el monitor, contador y motivos de rechazo. Se reconoce la puerta de la Tumba bajo un rótulo de punto de control, aunque la ruta puede seguir siendo incierta.

- Una vista parcial puede recuperar la referencia de entrada de la misma visita por coincidencia de muros. Los accesos y el suelo siempre se leen de la vista actual.

- [Brújula F9](docs/vision-puntual.md) en una compilación aparte para Windows. Consentimiento por apertura del visor, una sola lectura del mapa por pulsación, recorte con exclusión parcial del chat, máscara de rasgos local, descarte y desconexión al volver. Sin portapapeles ni capturas en los paquetes habituales.

- **Solo brújula** en Windows. Visor semitransparente sin foco con caducidad de la flecha. Se recupera el panel desde la barra de tareas. F8 global se muestra en la cabecera y recupera su estado al fallar el registro. Las preguntas manuales del Mausoleo son opcionales en la edición TAB.

- Brújula de ensayo para el Mausoleo. Busca la rueda en TAB, propone un primer giro de exploración y distingue el portal de vuelta de la entrada. Se filtran atajos por el exterior. Tras confirmar un fragmento, la guía retoma el paso del otro fragmento o la puerta del Cementerio.

- Brújula TAB con orientación corregida en campo abierto y al acercarse a una puerta. La rejilla se desplaza con la cruz. Se toleran pequeños desfases uniformes de brillo cuando dos colores de la interfaz los confirman.

- [Brújula experimental en Windows](docs/brujula.md) para imágenes TAB elegidas de una en una en Cementerio y Tumba. Reconoce referencias, compara contornos y distingue exploración, primer tramo estimado, llegada e incertidumbre. Se limpia al cambiar de visita. Solo en la compilación local de ensayo, sin captura de pantalla ni F9.

- Brújula de primer tramo en el panel de juego. Selector visual de referencias, confirmación de paso y antigüedad. Permite llevar un rumbo compatible del Atlas a la guía de la visita activa.
- Activada por defecto la fijación de escritorio con preferencia reversible. Conexión a Steam en un clic, reconexión al inicio y última escena del registro activo. El modo de una sesión conserva el comportamiento anterior.
- El Atlas crece a 30 fichas. Identificación de sus nombres ES/EN, consulta de conexiones por acto y descarte del rumbo hacia el pueblo al investigar el laúd.

- Atlas I–VI en la cabecera normal y compacta. Consulta manual de 14 zonas, hipótesis de rumbo en cinco, descarte, antigüedad y esquema de una visita al Cementerio. Las observaciones desaparecen al cerrar y no escriben en el diario.
- Inventario reproducible de Act Decoder, pruebas de consulta aislada en Chromium y WebView2 y comprobación de contradicciones. El lector y los objetivos de campaña siguen limitados al piloto del acto I.

- La guía conserva la copia local si no puede leerla o detecta cambios desde otra ventana. Avisa cuando las modificaciones quedan sin guardar.
- Cambiar de perfil o zona durante la selección del registro invalida la respuesta tardía. El lector se libera si se había abierto.
- Aplicar un destino temporal en F8 conserva las preferencias de exploración desactivadas.

## 0.1.0-alpha.3 · 2026-12-15

**Alfa en desarrollo. Pendiente de validación con el juego.** [Estado y siguientes pasos](docs/estado.md) · [Prueba de Windows](docs/prueba-windows.md)

- Aviso de desarrollo antes de la portada del README y en la guía, el laboratorio y la presentación en inglés. Nuevas capturas y matriz de los 20 requisitos.
- F8 permite buscar por zona y desvíos o en todo el acto, priorizar espíritu u ordenar por cambios de zona y restablecer ajustes. Se conservan los perfiles de alpha.2.
- Brújula con salida identificada, descarte recuperable de pistas y reinicio por visita. Se retiran rumbos de salida incompatibles con el destino concreto o el primer paso de permanentes.
- Panel compacto con detalles desplegables, tamaño nativo de 400 × 580 y restauración. El ensayo de Windows comprueba ambos tamaños.
- Cuaderno de campo opcional, separado del progreso y agrupado por zona y parche. Se distinguen aciertos de rumbo, referencias útiles y visitas sin pista.
- Laboratorio del vado con ocho orientaciones ficticias, zoom, rotación, reflejo, consenso y gestión de contradicciones.
- Corregidos pasos bloqueados, el estado del lector al seleccionar otra zona y la interpretación de una línea de chat cortada al principio de la muestra web.
- Paquete Windows temporal con simulador, guía, revisión y huella del ejecutable. La versión de desarrollo sigue sin firma ni instalador.

## 0.1.0-alpha.2 · 2026-12-15

- Nueva guía del acto I, con 16 zonas, 23 objetivos, cinco permanentes y orientación basada en 12 pistas. Publicación en GitHub Pages. Se mantiene el laboratorio independiente.
- Registro opcional de última escena en navegador y de escenas nuevas en escritorio. Estados manuales y perfiles locales. Se ignoran los mensajes de chat en las pruebas.
- Contenedor Tauri con F8 global y ventana siempre visible opcionales, compilación Windows y macOS, prueba de arranque WebView2 y ensayo de Client.txt sintético.
- Corregidos los avances desde el cementerio y el regreso de Villafrey. Nueva documentación para jugadores, capturas y formulario de correcciones.
- El destino concreto permanece seleccionado al recorrer las zonas intermedias y sus requisitos previos.
- Fijada la prueba de Chromium en Ubuntu 24.04 para mantener compatibilidad con Playwright 1.55.

Pendiente de partida real: comprobar formato de escenas, foco, rendimiento y pistas de orientación.

## 0.1.0-alpha.1 · 2026-12-15

- Incorporados PRD 1.0, bitácora y revisión focal de tres proyectos.
- Laboratorio offline con mapa ficticio, dos perfiles, F8, filtros, destinos, recorrido y aviso de salida.
- Motor determinista de rutas con abstención para objetivos sin ubicación.
- Ensayos aislados de escena y consenso entre rotaciones y reflejos.
- Pruebas Node y prueba de navegador. Configuración inicial de CI multiplataforma.
- Sin acceso al cliente, captura ni instalador. Código publicado bajo licencia MIT.
