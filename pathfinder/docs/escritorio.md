# Escritorio experimental

[Guía en el navegador](https://ghenwy.github.io/aeon-poe2-atlas/pathfinder/) · [Volver al proyecto](../README.md)

> [!WARNING]
> **En desarrollo.** Primer cruce y fijación observados en partida. Falta validar la orientación. [Lista para la primera sesión en Windows](prueba-windows.md) · [Estado del proyecto](estado.md)

## Descargar

[AEON-PathFinder-Instalador.exe](https://github.com/Ghenwy/aeon-poe2-atlas/releases/latest), para Windows 10 y 11. No pide permisos de administrador y deja **AEON POE2 PathFinder** en el menú Inicio. En esa misma página está el ZIP, para quien prefiera no instalar nada: se extrae y se abre **AEON PathFinder**. Es el mismo programa y comparten el progreso.

- **Windows avisa de que no lo conoce**, porque no va firmado. Pulsa **Más información** y después **Ejecutar de todas formas**. Si tienes encendido el Control inteligente de aplicaciones, no da esa opción: usa la web.
- **Qué lleva.** La lectura de `Client.txt` mientras juegas, [qué te dejas atrás](companion.md), la [siguiente pasiva](siguiente-pasiva.md) y el Atlas. No se conecta a internet ni mira la pantalla.
- **Qué no lleva.** La brújula que lee el mapa y los precios. Están en pruebas, y las secciones de F9 de esta página son de compilaciones locales.
- **Dónde guarda tus datos.** En `%LOCALAPPDATA%\dev.ghenwy.aeonpathfinder`. Se conservan al cambiar de versión. Para quitarlo todo, desinstálalo desde la lista de aplicaciones de Windows y marca **Eliminar los datos de aplicación**. Con el ZIP, borra el programa y esa carpeta.

## Brújula F9 · Edición local de ensayo

En la cabecera elige **Brújula F9** y pulsa **Activar F9 y minimizar**. En PoE 2 abre TAB y pulsa F9 una vez. Al recuperar el panel se desactiva el lector. [Qué se lee, cómo parar y limitaciones](vision-puntual.md).

## Solo brújula en Windows

Con una indicación activa, pulsa **Solo brújula** en la cabecera. En la descarga ese botón no sale: el mismo visor se abre con **Ver sin clics**. La guía se minimiza. El visor queda encima y deja pasar los clics sobre toda su superficie. Para editar, vuelve a abrir AEON desde la barra de tareas. También puedes usar **F8 global** si lo activaste y está disponible. Si cierras AEON se cierra el visor. El panel de edición sí recibe clics.

El tiempo junto a la flecha cuenta desde el análisis o la primera referencia manual. La dirección representa un primer paso desde aquella posición. El visor la retira al cambiar de escena y a los 30 segundos, un límite preventivo aún por validar. Una imagen antigua se puede analizar pero su fecha real es desconocida. Vuelve a observar tras moverte. El icono de rombo indica que no hay rumbo. Con una zona reconocida y un objetivo pendiente puede aparecer el nombre sin flecha.

## Ensayo aislado de la brújula

En la [compilación de ensayo con TAB](../tests/README.md) entra en **Cementerio de los eternos**, **Tumba de la consorte** o **Mausoleo del pretor**. Pulsa **Analizar PNG** y elige una imagen que ya tengas con el mapa abierto en español. Deja visibles el título de la zona, la cruz, el transportador y la entrada. El resultado representa esa imagen. En el Mausoleo puedes acudir a **Modo manual** si prefieres indicar la referencia de la rueda. Puedes elegir otra vista de la misma visita. Pulsa **Quitar** si has cambiado de instancia o escala. Solo se ha ensayado una escala. Ningún objetivo se completa al reconocerlo.

Este selector es de laboratorio, no forma parte de la demo ni del paquete habitual. Seleccionar un PNG no registra F9 ni captura el juego. Ver [resultados y límites](brujula.md).

## Qué se puede probar

La app abre una ventana independiente de Tauri 2 con la guía incorporada. Puedes estrecharla, compactar la vista y fijarla sobre otras ventanas. El panel se puede mover con la barra de título. Es interactivo y puede tomar el foco. Un jugador confirmó la zona presente, el cambio al Cementerio y la visibilidad al volver al juego. Faltan pruebas de reconexión en partida, pantalla exclusiva, DPI y varios monitores. El visor pasivo está en la revisión local de Windows. Falta probar que los clics llegan a PoE 2 y que se recupera el panel de forma cómoda en partida.

Para probar un cambio que aún no se ha publicado, elige su ejecución en las [compilaciones de desarrollo](https://github.com/Ghenwy/aeon-poe2-atlas/actions/workflows/desktop.yml) y descarga el artefacto pathfinder-dev-Windows-X64. Incluye el ejecutable, el simulador, la guía, la licencia, Cargo.lock y la revisión con el SHA-256. GitHub pide iniciar sesión y los borra pasado un tiempo. WebView2 debe estar disponible. En Mac se compila un binario de prueba para Apple Silicon, sin paquete .app ni notarización. Sale del [flujo de macOS](https://github.com/Ghenwy/aeon-poe2-atlas/actions/workflows/macos.yml), que corre cuando el cambio llega a `main`, cada semana y a mano.

**Compactar (Companion)** deja PathFinder en la ventana pequeña que se queda encima del juego. En la alpha.14 el botón dice solo **Compactar**. Solicita un área interior de 400 × 580 unidades lógicas y conserva el tamaño anterior para **Expandir**. En una ventana maximizada o en pantalla completa solo cambia el contenido. El botón **Pista** despliega el detalle de cada objetivo. **Objetivos de la zona** expande la guía y abre el cuaderno. El tamaño de la ventana y la escala del juego son independientes.

### Primera prueba sin abrir el juego

1. Elige **+ Perfil** y crea un alias de prueba. Desde el ZIP extraído, ejecuta `node replay.mjs` o, desde la raíz del código fuente, `node tools/replay.mjs` en una terminal con Node 22.16 o posterior.
2. En la aplicación, abre **El registro del juego** (en la alpha.14, **Detectar zona desde Client.txt**) y usa **Solo cambios nuevos · Esta sesión**. Selecciona el archivo temporal cuya ruta imprimió la terminal. La escena anterior a la selección debe ignorarse.
3. Pulsa Intro una vez por paso y deja que se actualice la pantalla. Comprueba Terrenos de caza, ningún cambio por el mensaje simulado, Villafrey, zona sin identificar y El enredo sombrío. El contador de recompensas debe seguir a cero.
4. Desconecta en la aplicación y pulsa Intro en la terminal para eliminar la prueba. El programa de prueba genera su propio directorio temporal y no acepta rutas de usuario.

### En una partida de prueba

- Activa la ventana sin bordes del juego. Empieza con el botón **Navegación** y comprueba que puedes devolver el foco al juego.
- Selecciona tu perfil manualmente. El lector no distingue qué personaje escribe en el archivo. No mezcles personajes ni ligas.
- **Siempre visible** viene activado. La preferencia se guarda en el dispositivo. F8 global sigue siendo optativo y solicita el foco. La fijación de una ventana no evita que reciba el foco al hacer clic.
- Si AEON encuentra el archivo en la biblioteca estándar de Steam de Windows, pulsa **Usar Client.txt de Steam**. Esa pulsación autoriza guardar la ruta y leer el registro. Si está en otra biblioteca o usas el cliente independiente, selecciona **Activar zona automática** o **Elegir otro Client.txt y recordar**. El selector sugiere la carpeta logs de Steam si existe. No hay búsqueda en otros discos.
- El modo automático conserva la ruta en `aeon-client.path` en los datos locales de la aplicación. La primera lectura busca una escena completa en los 256 KiB finales si se ha escrito en el archivo durante los últimos 15 minutos. La edad corresponde al archivo. La última escena puede ser anterior o de otro personaje. AEON la etiqueta como última escena y espera cambios. Sin escena reconocible no ofrece una ruta anterior como actual.
- Cambiar de perfil o seleccionar otra zona manualmente pausa el seguimiento. **Reconectar** o volver a abrir reanuda el modo automático. **Desactivar automático**, **Desconectar** u **Olvidar Client.txt** eliminan la preferencia. Para leer únicamente líneas futuras sin guardar la ruta, usa **Solo cambios nuevos · Esta sesión**.
- Las zonas reconocidas de los actos II–VI muestran la ficha del Atlas y sus conexiones. No activan tareas del acto I. Para recuperar el diario se puede volver al acto I o elegir una zona manualmente.
- Ante un problema anota versión, idioma, zona de origen y destino, comportamiento esperado y observado. No envíes Client.txt ni identificadores de cuenta.

El lector observa nuevas líneas cada 600 ms, con un máximo de 256 KiB por lectura y 4 KiB por línea. Usa una pequeña muestra de continuidad en memoria para detectar rotaciones. Se entregan a la interfaz el último nombre de zona del lote, los códigos de área, los avisos de puntos de pasiva de set y los logros guardados. Las líneas parciales se completan en la siguiente lectura. Rotaciones con contenido idéntico en el punto de control o cambios en el formato del cliente pueden pasar inadvertidos. Ninguna visita da por cobrada una recompensa.

### Progreso desde Client.txt

El juego escribe el título del mapa del mundo y repite la zona como si fueran escenas nuevas. AEON toma el primer nombre que sigue a cada `Generating level … area "código"` y descarta los demás hasta la carga siguiente.

| Qué aparece en el registro 1.0 | Qué hace AEON |
|---|---|
| Aviso de 2 puntos de pasiva de set de armas, ES/EN | Marca la recompensa de la zona donde se cobró. En el campamento, la primera del acto que siga pendiente |
| Entrada en una zona a la que solo se llega tras un paso obligatorio | Marca ese paso, por ejemplo el conde al llegar al acto II |
| Logro guardado, solo la primera vez en la cuenta | Marca el espíritu de los tres cráneos, el final de cada acto y las dos primeras pruebas de ascendencia |
| Pasiva puesta o quitada, solo con su casilla marcada | Dice la [siguiente pasiva](siguiente-pasiva.md) |
| Resistencias, vida, maná y jefes opcionales | Nada. El cliente 1.0 no los escribe y los confirmas tú |

Las [reglas](../src/progress.js) solo pasan pasos a «hecho» y respetan los descartados. En directo cuentan para el perfil activo. Con el registro recordado, AEON lo lee una vez entero, separa los personajes por inicio de sesión y marca los pasos del último que se jugó. Se puede deshacer. El perfil queda unido a ese personaje. El nombre se usa en memoria para agrupar. A la interfaz llega un número que lo distingue de los demás. El conteo de altares sigue siendo manual y empieza de cero si sales de Villafrey y vuelves.

Con esos datos, el panel [¿Qué me dejo atrás?](companion.md) dice qué mejoras quedan por recoger y en qué orden.

### Lista de misiones con F9

La misma pulsación que lee el mapa copia la lista de misiones de la esquina superior derecha, si ninguna ventana la tapa. La lee el lector de texto de Windows, en el PC y sin conexión. De [quests.rs](../desktop/src/vision/quests.rs) solo sale qué frases conocidas abren una línea. La imagen y el texto se descartan ahí mismo.

| La lista pide | AEON marca |
|---|---|
| Derrotar al Rey de las nieblas | Los tres altares |
| Hablar con Finn | Los altares y el Rey |
| Seguir a Lachlann | Asinia y Draven |
| Usar las estacas rúnicas | Los tres obeliscos |
| Recoger de Zarka el Cuerno de Vastiri | Las tres piezas y sus jefes |

Que la lista nombre un sitio no demuestra nada. «Entra al Mausoleo» aparece al descubrir su puerta, con las dos tumbas pendientes. Se comprobó cruzando una captura con el registro de esa partida. Por eso las [reglas](../src/quests.js) solo aceptan 37 tareas de los actos I a V que el juego pide después de terminar otra. Quedan fuera las que se repiten antes y después de un jefe y las recompensas sin cobrar.

Las frases, en español e inglés, se han contrastado con los [estados de misión de PoE2DB](https://poe2db.tw/es/Quest). Pasando sus 1.340 estados por las reglas, cada marca sale solo cuando el paso ya está hecho.

**Límites.** De las 37 tareas, en partida se ha visto una, y marcó el paso que era. En las capturas guardadas solo hay misiones sin novedades, y ahí no marca nada. Si el juego ha cambiado una frase, tampoco marcará nada. Con las tareas dibujadas sobre escenarios reales, con otra letra, lee 63 de 74.

## Compilar desde código

Requisitos de [Tauri para cada plataforma](https://v2.tauri.app/start/prerequisites/), Rust estable, Node.js 22.16 o posterior y un checkout de esta revisión. La primera compilación requiere acceso a las dependencias de Cargo. La guía en ejecución funciona localmente.

```sh
node tools/prepare.mjs --native
cargo test --locked --manifest-path desktop/Cargo.toml
cargo build --locked --manifest-path desktop/Cargo.toml
cargo run --locked --manifest-path desktop/Cargo.toml
```

`node tools/package.mjs` compila la versión que se reparte y deja el instalador y el ZIP en `desktop/target/descarga/`. [Cómo se publica](../../docs/publicar.md#publicar-el-programa-de-windows).

En Windows, `python tests/desktop_smoke.py` arranca el ejecutable con `--smoke-test`. El proceso debe recibir una confirmación del frontend tras cargar la zona, las recomendaciones y las cinco fichas. Debe reducir y restaurar el área interior, esperando a que WebView2 confirme las dimensiones de ambos estados. No prueba los permisos del juego, el foco global ni el selector de archivos.

## Qué medir al llegar a Windows

| Ensayo | Evidencia necesaria |
|---|---|
| Cliente Steam o standalone en ES e inglés | Cambios correctos por zona, retornos y portales. No inferir instancia por el nombre |
| Registro en uso | Desconexión, truncado, reemplazo, archivo ausente y recuperación |
| Foco | Abrir y cerrar F8, clics, cambio de ventana, DPI, monitor y conflictos de teclado |
| Rendimiento | Misma escena, tres repeticiones sin aplicación y con guía abierta y compacta. FPS, 1 % bajo, CPU, RAM, VRAM y tiempos de fotograma |
| Utilidad | Comparar tiempo de exploración y mejoras olvidadas, separando observaciones desconocidas de errores |
