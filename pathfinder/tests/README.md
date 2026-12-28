# Repetir la verificación

## La descarga de Windows

`node --test tests/package.test.js` comprueba qué se queda fuera, qué licencias entran y que los textos dicen lo mismo. `node tools/package.mjs` monta el instalador y el ZIP, y se para si encuentra algo que no se reparte o rutas del PC.

La compilación definitiva no conoce `--test-hidden` y guarda sus datos donde el programa de verdad. En un PC donde ya se use AEON, dale antes otro identificador:

```powershell
$env:TAURI_CONFIG = '{"identifier":"dev.ghenwy.aeonpathfinder.ensayo"}'
node tools/package.mjs
python tests/desktop_smoke.py "desktop/target/descarga/zip/AEON PathFinder.exe"
python tests/single_instance.py "desktop/target/descarga/zip/AEON PathFinder.exe"
python tests/installer.py desktop/target/descarga/AEON-PathFinder-Instalador.exe
```

`single_instance.py` abre el programa dos veces y comprueba que vuelve la primera ventana. `installer.py` lo instala sin preguntar, lo abre y lo desinstala. Mira los accesos directos, los enlaces al repositorio y que el progreso se conserva. Los dos se niegan a usar el perfil de quien juega en ese PC. GitHub los pasa con cada etiqueta.

El enlace a GitHub del programa se prueba con `python tests/e2e/repo.py`, con `site/` y con `dist/` preparado con `--native`.

## Siguiente pasiva

`node --test tests/next.test.js` pregunta por todas las guías con registros inventados. `python tests/e2e/next.py` comprueba que viene apagada, el aviso al subir de nivel, el punto gastado, quien se sale de la guía, la clase sin guía y tres anchuras. Sirve `dist/`, preparado con `--native`, por HTTP, porque una página abierta como archivo no puede crear un hilo. Con la ruta del ejecutable usa el lector nativo con un `Client.txt` inventado. En Rust, `trees_keep_passives_and_levels_without_names_or_chat` cubre lo que sale del registro.

## Mejoras permanentes

`node --test tests/permanents.test.js` comprueba los totales, que cada mejora diga dónde, cómo y con qué fuente, y que esté en el esquema de su zona. `python tests/e2e/permanents.py` abre la ventana en la web y en la aplicación, a tres anchuras. Necesita `site/` y `dist/`, este preparado con `--native`. Las cantidades se contrastan [con el árbol de GGG](../docs/mejoras.md#tras-un-parche).

## ¿Qué me dejo atrás?

`node --test tests/left.test.js tests/journal.test.js tests/areas.test.js tests/progress.test.js` cubre el orden, el lector de la web, los códigos de zona y qué demuestra cada línea. `python tests/e2e/left.py` necesita `dist/` (preparado con `--native --tab-lab --f9`) y `site/`. Recorre la aplicación con un lector simulado y la web con un `Client.txt` inventado, a dos anchuras. El lector nativo se prueba suelto, sin compilar la aplicación:

```bash
rustc --edition 2021 --test desktop/src/log.rs -A dead_code -o local/log_test.exe && local/log_test.exe
```

## alpha.5 · Lista de misiones con F9

`node --test tests/quests.test.js` comprueba las reglas y que ninguna frase se confunda con otra. `python tests/e2e/missions.py` recorre la marca, la flecha, el fallo de lectura y la corrección del jugador con un lector simulado. En Rust, `a_drawn_list_is_copied_and_read_by_windows` dibuja una lista en memoria y la pasa por la copia, el filtro y el lector de Windows. Si el PC no tiene el idioma español, esa prueba no comprueba la lectura.

Repetición privada con capturas propias. `AEON_LISTS` es una carpeta de recortes `nombre_ANCHOxALTO.bgra` y `AEON_PHRASES`, las frases separadas por `|`. Imprime posiciones, nunca el texto.

```bash
cargo test --offline --manifest-path desktop/Cargo.toml --features local-f9 --target-dir local/bearing -- --ignored --nocapture replay
```

En 23 capturas lee todos los títulos visibles, no marca nada de más y tarda 30 ms de mediana y 45 como mucho.

## alpha.5 · Medir aciertos, no flechas

`node tools/measure.mjs` dice en cuántos cruces la flecha acerca al destino, cuántas veces reconoce el mapa y cuántas se equivoca. Necesita las láminas locales de `python tools/sheets.py`. Ejecutarlo antes y después de tocar `src/tab-explore.js`, `src/tab-route.js` o `src/tab-sheet.js`. [Última medida](../docs/motor-v64.md#correcciones-de-alpha5).

## alpha.4 · Explorador y mapas de referencia

`node --test tests/explore.test.js tests/sheet.test.js` usa rejillas y mapas inventados. `python tests/e2e/junction.py --synthetic` recorre 119 escenas por la interfaz. `python tests/e2e/sheets.py` necesita las láminas locales de `python tools/sheets.py` y la edición preparada con `--sheets`. Dibuja la lectura a partir de una lámina, sin capturas. Las repeticiones privadas de `f9.py --dist` y de los cruces de Tumba, Mina y Cantera describen el motor anterior y ya no valen para F9.

## v6.5 · Progreso desde el registro

Con la edición F9 preparada, `python tests/e2e/progress.py` recorre la oferta, la marca en directo, el descarte y el aviso de guardado con un lector simulado en Chromium a dos anchuras. Con la ruta del ejecutable como argumento usa el lector real sobre un registro ficticio en un perfil temporal, abre y cierra el mapa del mundo con dos altares marcados y reinicia la aplicación. `node --test tests/progress.test.js` cubre las reglas por zona.

`python tests/e2e/saved.py` abre la web preparada con `node tools/prepare.mjs` y siete progresos guardados. Uno con una zona que ya no existe se repara y conserva lo marcado. Una marca en un estado que esta versión no conoce no se da por conservada. Medio archivo no se toca hasta pulsar **Empezar de cero**, y el botón se va si otro aviso ocupa el sitio del suyo. Cada copia se guarda con su propia clave y ninguna pisa a otra. Si lo que falla es la página, y no lo guardado, no se ofrece empezar de cero. Y un progreso sano no se copia. `node --test tests/campaign.test.js` cubre la reparación campo a campo. Los progresos estropeados se prueban siempre en un navegador de prueba o con el identificador de ensayo, nunca con el del programa instalado.

## v6.4 · Motor y contornos

Ejecutar `node --test` y `node tools/validate-patterns.mjs` sin conexión. El segundo comando deja fuera cada lámina evaluada y comprueba 48 ejemplos con punto y dos series de 384 perturbaciones. La fila pointDimmed es un subconjunto. Las medidas se refieren a sectores de dibujos. [Interpretación y límites](../docs/motor-v64.md).

Para reproducir el proceso de investigación con red y Pillow 13, ejecutar `python tools/decoder_patterns.py --check`. Sin el argumento se regenera el archivo de estadísticas. Ninguna de las dos operaciones forma parte del ejecutable. La repetición de las 16 vistas privadas comprueba ahora el primer tramo con la máscara original y corta cada dirección con una pared y una exclusión por separado.

## Panel interactivo, giros, misiones y Mawdun

En una copia aislada de trabajo con los requisitos indicados abajo. Preparar sustituye `site` o `dist`. El bloque siguiente usa datos sintéticos. Comprobar cada código de salida antes de continuar.

```powershell
node --test
node tools/prepare.mjs
python tests/browser_smoke.py
python tests/guide_smoke.py
python tests/e2e/atlas.py
python tests/regression/campaign.py
node tools/prepare.mjs --native --tab-lab --f9
python tests/e2e/play.py
python tests/e2e/companion.py
python tests/e2e/panel.py
python tests/e2e/junction.py --synthetic
```

En Windows, con el ejecutable y codificador del [ensayo local F9](#ensayo-local-f9), ejecutar también `python tests/e2e/companion.py local/bearing/release/aeon-pathfinder.exe`. Las repeticiones siguientes son opcionales y privadas. Requieren los dos recortes de diseño originales de Cantera y Mina, respectivamente, suministrados fuera de Git. Sustituir solo las rutas de ejemplo. Añadir la ruta al ejecutable como último argumento para verificar la geometría en WebView2 aislado.

```powershell
python tests/e2e/quarry.py local/tab-mask.exe cantera.png
python tests/e2e/mine.py local/tab-mask.exe mina.png
```

Para comprobar la cruz con oclusiones controladas, usar `python tests/e2e/cross.py local/tab-mask.exe @muestras`. La lista privada `$muestras` contiene en orden las nueve imágenes de F9 descritas más abajo, el cruce de la Tumba, los dos casos de avance en la Tumba, los cuatro accesos tapados, la Cantera y la Mina. Se retiran solo rasgos de las máscaras temporales. En la primera muestra ya faltan los extremos inferiores y el lector debe abstenerse al debilitar la parte superior.

El caso de la Mina coloca un único recorte en dos posiciones, una con transportador excluido y otra con el icono visible. Comprueba el giro, los rechazos, la separación entre regreso y exploración y el descarte de los datos. Tanto en Mina como en Cantera se comprueban tres posiciones de ventana simuladas sobre la máscara. El ensayo de cruces ahora reproduce también las 16 secuencias originales sin historial, las dos puntas superiores ausentes a la vez y dos controles sin centro por muestra. [Resultados y límites](../docs/v6.md#evidencia-y-límites).

La prueba del panel reproduce la vista de Halani desplazada hasta la esfera. Verifica cancelación, atajo ocupado, activación voluntaria sin abrir otra ventana, un giro y dos giros posteriores, cambio de tamaño, caducidad, fallo de recorte, transición, revocación en plena lectura, F8 y totales. Usa eventos simulados en Chromium. El anfitrión oculto de Windows debe rechazar ambos botones de activación. En partida queda probar una sola pulsación física en un cruce natural con TAB, panel a un lado y regreso desmarcado. Comprobar si el contador avanza una unidad, si el primer paso es transitable y si la previsión concuerda con el siguiente recodo.

## Entorno y pruebas generales

Desde la raíz de un clon limpio con Node ≥22.16, Python y Playwright 1.55.0 con Chromium, Rust estable x64 MSVC, Build Tools C++, SDK y WebView2 para Windows. Revisar site/ y dist/ antes de generar porque prepare.mjs sustituye su contenido. Usar datos ficticios y ejecutar cada paso comprobando su código de salida.

```powershell
node --test
node tools/prepare.mjs
python tests/browser_smoke.py
python tests/guide_smoke.py
python tests/e2e/atlas.py
python tests/regression/campaign.py
python tests/integration/replay.py
node tools/prepare.mjs --native
cargo test --locked --manifest-path desktop/Cargo.toml
cargo build --locked --manifest-path desktop/Cargo.toml
python tests/desktop_smoke.py
python tests/e2e/atlas.py desktop/target/debug/aeon-pathfinder.exe
python tests/e2e/live.py desktop/target/debug/aeon-pathfinder.exe
python tests/e2e/windows.py
python tests/e2e/selector.py
```

El ensayo de integración requiere también rustc. Crea un registro sintético y compila un puente temporal que importa el lector de producción. Espera una lectura nueva incluso cuando el título debe mantenerse. No utiliza Client.txt del juego. En caso de bloqueo interrumpir solo los procesos del ensayo.

El Atlas se comprueba en Chromium sin argumentos y en WebView2 con la ruta del ejecutable debug propio de esta revisión. La compilación debug y la variante local F9 reconocen `--test-hidden`. El ensayo verifica la ventana principal oculta antes y después, descarta el perfil temporal y prueba las 30 fichas, cambios de entrada, paso cerrado, contradicción, F8, recarga y cambio de personaje. Si el binario ordinario está ocupado, añadir `--target-dir local/live` a la compilación y pasar `local/live/debug/aeon-pathfinder.exe` al ensayo. No se requieren los JPEG, Pillow ni conexión al repositorio externo.

Para el candidato de brújula se usó `--target-dir local/field` y `local/field/debug/aeon-pathfinder.exe` en los dos ensayos ocultos. atlas.py recorre además las ocho orientaciones de la rueda, el rechazo, el traslado a la guía y la exclusión de una segunda brújula en granjas. live.py pasa de Tumba a Cementerio, confirma SO en la rueda del Mausoleo, espera ↗ y comprueba su retirada al pasar a Vastiri, incluso si se dan dos referencias contradictorias.

El ensayo live.py para Windows crea un perfil temporal con una instalación ficticia y tres procesos ocultos sucesivos. Comprueba el estilo de ventana Win32, el consentimiento por botón de Steam, lectura inicial, cambios de los seis actos, zona desconocida, reconexión, cambio de preferencia y olvido. El modo oculto de desarrollo busca Steam dentro del directorio temporal del ensayo. No se debe ejecutar con un binario antiguo o ajeno.

El E2E de windows.py usa dos procesos consecutivos de la compilación debug con el mismo perfil temporal y un puerto de depuración local efímero de WebView2. Ejecutar en un escritorio interactivo, sin juego ni datos personales. No interferir con el foco. El puerto solo se solicita para esos procesos. El ensayo pulsa F8 dentro de la guía, comprueba los resultados visibles y cierra por PID y título. El smoke de tamaño tiene límite de 45 s. Mantener la prueba humana del [selector, simulador y partida](../docs/prueba-windows.md) separada.

selector.py usa el mismo aislamiento. Envía el nombre de un archivo temporal a la única caja de edición del diálogo de selección del PID de prueba y lo verifica antes de aceptar. No usa teclado global. Comprueba los cinco pasos equivalentes al simulador con el lector y el transporte Tauri reales. Para chat observa 1,5 s sin cambio. La integración con replay.mjs controla además que haya una nueva lectura. No abrir el cliente durante estos ensayos.

Para comprobar sensibilidad, copiar únicamente regression/campaign.py bajo tests/regression/ en una copia limpia de e856305, generar site/ y ejecutar el script. Se esperan cuatro fallos descritos en [la bitácora](../bitacora.md). GitHub pasa los dos guiones en cada propuesta que toca `pathfinder/` o alguno de los archivos de fuera que lleva dentro, junto con `play.py`, `missions.py`, `permanents.py`, `progress.py`, `saved.py`, `left.py` y `next.py`. En Windows pasa también las pruebas de Rust de la característica `local-f9`.

## Brújula de ensayo con TAB · Solo bajo demanda

La batería portable `node --test tests/tab-map.test.js` construye sus píxeles y rejillas sin activos privados. Incluye geometría desplazada, pasillo libre y cerrado, esquina, frontera, pasos incompatibles, doble cruz y ausencia de transportador. El modo normal de escritorio se genera con `--native`. Para el ensayo en Windows, con las dependencias ya disponibles, comprobar antes que dist/ sea regenerable y usar un destino propio.

```powershell
node tools/prepare.mjs --native --tab-lab
cargo test --locked --offline --manifest-path desktop/Cargo.toml --target-dir local/tab
cargo build --locked --offline --manifest-path desktop/Cargo.toml --target-dir local/tab
python tests/e2e/atlas.py local/tab/debug/aeon-pathfinder.exe
python tests/e2e/live.py local/tab/debug/aeon-pathfinder.exe
```

La reproducción opcional de diseño requiere cinco PNG locales ya aportados, en orden de inicio del Cementerio, avance parcial, acceso a Tumba, exterior con ambas puertas e interior de la Tumba. Opcionalmente añadir dos imágenes sin TAB. Los nombres siguientes son ilustrativos. No hay ficheros del jugador en Git. No usar con el cliente ni con su registro. Si no están disponibles las imágenes de diseño, marcar esta reproducción como no ejecutada. Una visita nueva requiere su propia referencia de evaluación.

```powershell
$casos = @('inicio.png','parcial.png','acceso.png','exterior.png','interior.png','sin-tab-1.png','sin-tab-2.png')
python tests/e2e/tab_map.py --dist @casos
python tests/e2e/tab_map.py local/tab/debug/aeon-pathfinder.exe @casos
```

Chromium a 340 px observa los recuentos agregados de comparación sin cambiar el resultado. WebView2 oculto usa el binario debug de esta revisión con perfil temporal, sin instrumentación del algoritmo. El segundo flujo simula una escena repetida y otra desconocida. El selector se alimenta directamente en la prueba. El diálogo del sistema con una persona, el foco y el desplazamiento del jugador no se evalúan. [Resultados y límites](../docs/brujula.md).

Para salir del ensayo pulsar Quitar y cerrar el ejecutable experimental. Regenerar con `node tools/prepare.mjs --native` antes de compilar el escritorio habitual. Confirmar que dist/src no contiene tab-map.js, tab-panel.js ni tab-route.js. La generación web omite estos módulos incluso si se le pasa solo `--tab-lab`.

## Control de estabilidad TAB

Con la compilación local de ensayo y los mismos siete archivos de diseño, ejecutar `python tests/e2e/tab_map.py --stability @casos`. Primero exige el resultado esperado de cada caso. Después compara la decisión completa con la original en 17 posiciones del contenido central y 15 niveles de brillo. El interior se prueba también solicitando el regreso al Cementerio. Incluir dos negativos sin TAB. Los cambios se aplican a búferes temporales y se descartan. No se escribe ninguna imagen ni se usa el cliente del juego.

El P95 por rango más próximo mide únicamente `TabRoute.analyze` en Chromium sobre las cinco vistas positivas y sus variaciones. Excluye selector, lectura, decodificación, interfaz y compositor. Para repetir la geometría sin imágenes basta con `node --test tests/compass.test.js tests/tab-map.test.js`.

## Ensayo de la rueda

Generar el ensayo nativo con `node tools/prepare.mjs --native --tab-lab` y compilar en un destino local aparte. Con las dos imágenes de la misma visita al Mausoleo y una de la Tumba obtenidas voluntariamente y fuera del repositorio, ejecutar en este orden

```powershell
$rueda = @('recorte.png','rueda.png','tumba.png')
python tests/e2e/mausoleum.py --dist @rueda
python tests/e2e/mausoleum.py local/bearing/debug/aeon-pathfinder.exe @rueda
```

Conservar como evidencia los recuentos, la abstención de la primera vista, el primer giro y la ausencia de cambios en el diario. El segundo flujo usa un perfil temporal. Solo el primero oculta regiones del mapa en memoria. Los ensayos de `tests/interior.test.js` y `tests/wheel.test.js` no necesitan imágenes privadas.

## Visor pasivo

Con la edición de ensayo TAB preparada y su ejecutable debug de Windows ejecutar

```powershell
python tests/e2e/play.py
python tests/e2e/hud.py local/bearing/debug/aeon-pathfinder.exe rueda.png
```

El primer recorrido usa un puente de prueba en Chromium para simular una colisión al activar o liberar F8, el fallo al crear el visor y dos sesiones con rumbos diferentes. No registra teclas reales. El segundo usa las ventanas del proceso de ensayo en WebView2 y una escena sintética. Solo sobre ese proceso se solapan fuera del escritorio sus dos ventanas. Se comprueban los estilos Win32 y el destinatario del punto al retirar y reponer la transparencia a los clics. La prueba falla si cambia la ventana activa durante la consulta. A continuación avanza el reloj de la vista, comprueba cambio de escena, reapertura y salida sin proceso huérfano. No simula pulsaciones de sistema ni requiere abrir el juego. Sin los PNG privados dejar esta parte sin ejecutar.

## Ensayo local F9

Solo en Windows con autorización para el ensayo. La prueba automática no registra F9 ni requiere abrir PoE 2. Usa la caché local de Rust, Playwright y Pillow para decodificar los PNG voluntarios en el adaptador de prueba. Ni Python ni Pillow se usan en la aplicación. Los nombres de archivo de ejemplo son ficticios.

```powershell
node --test
node tools/prepare.mjs --native --tab-lab --f9
cargo test --locked --offline --manifest-path desktop/Cargo.toml --features local-f9 --target-dir local/bearing
cargo build --release --locked --offline --manifest-path desktop/Cargo.toml --features local-f9 --target-dir local/bearing
rustc --edition 2021 -O tests/integration/tab_mask.rs -o local/tab-mask.exe
$imagenes = @('inicio.png','parcial.png','acceso.png','exterior.png','interior.png','recorte.png','rueda.png','sin-tab-1.png','sin-tab-2.png')
python tests/e2e/f9.py --dist local/tab-mask.exe @imagenes
python tests/e2e/f9.py local/bearing/release/aeon-pathfinder.exe
python tests/e2e/hud.py local/bearing/release/aeon-pathfinder.exe rueda.png
```

El primer recorrido de F9 inyecta por un puente local simulado las máscaras generadas con Rust a partir del mismo orden de imágenes de las pruebas anteriores. Comprueba el consentimiento, rechazo de reserva, controles sin TAB, entrada retrasada, cambio de escena, descarte, vuelta y mismo progreso. El segundo comprueba que la interfaz y la negativa a capturar en el perfil de ensayo llegan al ejecutable. El visor se evalúa aparte con la ventana de AEON. Ver [revisión y límites](../docs/vision-puntual.md).

Para recuperar el paquete habitual, preparar con `node tools/prepare.mjs --native` y compilar sin la característica local-f9. Comprobar la ausencia de f9.js, tab-map.js y el botón en dist. La demo se prepara sin --native. Verificar que en site tampoco aparezcan el visor, f9.js ni el lector de mapas. Ninguna prueba automática sustituye la decisión y prueba de una pulsación física por el jugador.

### Referencia parcial

Ejecutar `node --test tests/align.test.js tests/compass.test.js` y la reproducción F9 anterior. Esta última reemplaza por exclusiones un cuadrado de radio 115 píxeles alrededor de cada entrada de diseño, sin modificar los originales. Requiere siete abstenciones sin referencia, cuatro correspondencias con vistas previas útiles y 17 rechazos. Se fuerza el identificador de zona incluso para contornos ajenos. El contorno de referencia debe seguir siendo el medido originalmente.

### Tumba parcialmente cubierta en el Cementerio

Partir de la compilación local con `--f9` y volver a compilar el adaptador de pruebas. Usar los cuatro recortes del incidente en orden. Los nombres se dan como ejemplo.

```powershell
python tests/e2e/covered_door.py local/compass-audit/tab-mask.exe entrada.png visor1.png visor2.png panel.png
```

La prueba no necesita abrir el juego. Coloca las muestras aportadas en el formato de prueba de 2560 × 1440 sin interpolar píxeles. Las zonas restantes carecen de señal. Se exigen cuatro rutas, dos con el mismo paso corto ↓ seguido de ↘ y retorno a marca al bloquear cualquiera de los tramos, ausencia de promoción con destino distinto y rechazo al retirar el rótulo solapado. Los cuatro recortes no son instancias independientes. El caso sintético de `tests/tab-map.test.js` es portable sin ficheros privados.

### Menú y marca

En la edición de laboratorio, repetir `tests/e2e/live.py` con un WebView2 oculto de desarrollo. Verificar el mensaje interno de menú en los seis actos, zona desconocida, abrir y cerrar sin cambiar progreso. El perfil aislado no registra atajos globales. En `tests/e2e/f9.py --dist` la consulta exclusiva del Mausoleo en el Cementerio completo debe producir «Marca NO · Sin ruta» sin aguja. Comprobar el retiro con el reloj de prueba. En `tests/e2e/hud.py` se mantiene la separación entre ventanas y el cierre del visor.

### Exploración general y transportador

Ejecutar `node --test tests/survey.test.js`. Los datos sintéticos de `tests/e2e/survey_case.js` no dibujan glifos reales. Se contrastan ocho rumbos en tres posiciones, paredes, exclusiones, ambigüedad, recortes e iconos ocultos. La reproducción F9 con nueve imágenes también recorre seis escenas simuladas, restauración de destino, contador, menú y medidas a 340 × 580. La prueba de puerta cubierta admite un quinto recorte opcional posterior con el visor de la v2. La observación añadida mide la geometría por separado del rechazo de foco. Sin los ficheros privados ejecutar las pruebas sintéticas e identificar la limitación.

### Tumba con Asinia pendiente

Preparar la edición F9 y el adaptador Rust según las instrucciones anteriores. Los nombres de los ficheros son ejemplos. Los dos recortes de diseño muestran el mismo tramo con rótulos de botín distintos. El último argumento del segundo ensayo abre WebView2 de prueba fuera de pantalla.

```powershell
node --test tests/passage.test.js
python tests/e2e/tomb_progress.py local/tab-mask.exe vista1.png vista2.png
python tests/e2e/tomb_progress.py local/tab-mask.exe vista1.png vista2.png local/bearing/release/aeon-pathfinder.exe
```

El ensayo con el visor simulado exige ↗ y ↑, 14 vetos y el cambio manual de objetivo. La reproducción general F9 comprueba también que se borre una referencia perdida, se solicite una nueva pulsación y no quede un aviso de alineación permanente. WebView2 mide el consumo del paquete en dos muestras alternas y 20 repeticiones posteriores a las dos primeras. No incluye tecla, captura, transporte ni pintura. La utilidad durante la exploración requiere una evaluación distinta.

## Cruces reproducibles sin el juego

Con Node 22, Playwright y Chromium, desde la raíz y con la aplicación cerrada. La preparación reemplaza `dist/`. Usar la prueba sintética sin imágenes privadas ni permisos del escritorio.

```powershell
node --test tests/junction.test.js tests/survey.test.js
node tools/prepare.mjs --native --tab-lab --f9
python tests/e2e/junction.py --synthetic
node tools/prepare.mjs --native
```

El tercer comando usa una máscara artificial y el adaptador simulado con el visor real en Chromium. Para cada una de las 119 escenas hay dos consultas al principio, un tramo común, un cruce con dos opciones y dos controles cerrando lados opuestos. Se desplaza el dibujo para mantener el transportador visible en el cruce. Las cuatro negativas adicionales cubren muro, franja excluida, referencia ausente y escena incompatible. Una zona desconocida no debe pedir otra lectura. Total de 718 peticiones de prueba. Se comprueban contador, descarte, ausencia de escrituras de progreso y retirada de la flecha. CI solo ejecuta datos sintéticos.

Si ya se dispone del recorte de desarrollo de F9 ×19, con la interfaz de ensayo preparada y el adaptador compilado según [Ensayo local F9](#ensayo-local-f9), ejecutar `python tests/e2e/junction.py local/tab-mask.exe cruce.png`. Añadir la ruta de un ejecutable de ensayo como argumento final para la medición en WebView2 aislado. El recorte no forma parte del repositorio. La reproducción mide una posición observada y nueve virtuales sobre el mismo dibujo. [Protocolo de revisión independiente](last-user/README.md#evaluación-independiente-de-la-brújula).
