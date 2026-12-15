# Repetir la verificación

Desde la raíz de un clon limpio con Node ≥22.16, Python y Playwright 1.55.0 con Chromium, Rust estable x64 MSVC, Build Tools C++, SDK y WebView2 para Windows. Revisar site/ y dist/ antes de generar porque prepare.mjs sustituye su contenido. Usar datos ficticios y ejecutar cada paso comprobando su código de salida.

```powershell
node --test
node tools/prepare.mjs
python tests/browser_smoke.py
python tests/guide_smoke.py
python tests/regression/campaign.py
python tests/integration/replay.py
node tools/prepare.mjs --native
cargo test --locked --manifest-path desktop/Cargo.toml
cargo build --locked --manifest-path desktop/Cargo.toml
python tests/desktop_smoke.py
python tests/e2e/windows.py
python tests/e2e/selector.py
```

El ensayo de integración requiere también rustc. Crea un registro sintético y compila un puente temporal que importa el lector de producción. Espera una lectura nueva incluso cuando el título debe mantenerse. No utiliza Client.txt del juego. En caso de bloqueo interrumpir solo los procesos del ensayo.

El E2E usa dos procesos consecutivos de la compilación debug con el mismo perfil temporal y un puerto de depuración local efímero de WebView2. Ejecutar en un escritorio interactivo, sin juego ni datos personales. No interferir con el foco. El puerto solo se solicita para esos procesos. El ensayo pulsa F8 dentro de la guía, comprueba los resultados visibles y cierra por PID y título. El smoke de tamaño tiene límite de 45 s. Mantener la prueba humana del [selector, simulador y partida](../docs/prueba-windows.md) separada.

selector.py usa el mismo aislamiento. Envía el nombre de un archivo temporal a la única caja de edición del diálogo de selección del PID de prueba y lo verifica antes de aceptar. No usa teclado global. Comprueba los cinco pasos equivalentes al simulador con el lector y el transporte Tauri reales. Para chat observa 1,5 s sin cambio. La integración con replay.mjs controla además que haya una nueva lectura. No abrir el cliente durante estos ensayos.

Para comprobar sensibilidad, copiar únicamente regression/campaign.py bajo tests/regression/ en una copia limpia de e856305, generar site/ y ejecutar el script. Se esperan cuatro fallos descritos en [la bitácora](../bitacora.md). Los comandos nuevos son locales y aún no están integrados en CI.
