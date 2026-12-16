# Repetir la verificación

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

El Atlas se comprueba en Chromium sin argumentos y en WebView2 con la ruta del ejecutable debug propio de esta revisión. Solo esa compilación de pruebas reconoce `--test-hidden`. El ensayo verifica la ventana principal oculta antes y después, descarta el perfil temporal y prueba las 30 fichas, cambios de entrada, paso cerrado, contradicción, F8, recarga y cambio de personaje. Si el binario ordinario está ocupado, añadir `--target-dir local/live` a la compilación y pasar `local/live/debug/aeon-pathfinder.exe` al ensayo. No se requieren los JPEG, Pillow ni conexión al repositorio externo.

Para el candidato de brújula se usó `--target-dir local/field` y `local/field/debug/aeon-pathfinder.exe` en los dos ensayos ocultos. atlas.py recorre además las ocho orientaciones de la rueda, el rechazo, el traslado a la guía y la exclusión de una segunda brújula en granjas. live.py pasa de Tumba a Cementerio, confirma SO en la rueda del Mausoleo, espera ↗ y comprueba su retirada al pasar a Vastiri, incluso si se dan dos referencias contradictorias.

El ensayo live.py para Windows crea un perfil temporal con una instalación ficticia y tres procesos ocultos sucesivos. Comprueba el estilo de ventana Win32, el consentimiento por botón de Steam, lectura inicial, cambios de los seis actos, zona desconocida, reconexión, cambio de preferencia y olvido. El modo oculto de desarrollo busca Steam dentro del directorio temporal del ensayo. No se debe ejecutar con un binario antiguo o ajeno.

El E2E de windows.py usa dos procesos consecutivos de la compilación debug con el mismo perfil temporal y un puerto de depuración local efímero de WebView2. Ejecutar en un escritorio interactivo, sin juego ni datos personales. No interferir con el foco. El puerto solo se solicita para esos procesos. El ensayo pulsa F8 dentro de la guía, comprueba los resultados visibles y cierra por PID y título. El smoke de tamaño tiene límite de 45 s. Mantener la prueba humana del [selector, simulador y partida](../docs/prueba-windows.md) separada.

selector.py usa el mismo aislamiento. Envía el nombre de un archivo temporal a la única caja de edición del diálogo de selección del PID de prueba y lo verifica antes de aceptar. No usa teclado global. Comprueba los cinco pasos equivalentes al simulador con el lector y el transporte Tauri reales. Para chat observa 1,5 s sin cambio. La integración con replay.mjs controla además que haya una nueva lectura. No abrir el cliente durante estos ensayos.

Para comprobar sensibilidad, copiar únicamente regression/campaign.py bajo tests/regression/ en una copia limpia de e856305, generar site/ y ejecutar el script. Se esperan cuatro fallos descritos en [la bitácora](../bitacora.md). Los comandos nuevos son locales y aún no están integrados en CI.
