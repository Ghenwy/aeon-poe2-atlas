# Escritorio experimental · 0.1.0-alpha.2

[Guía en el navegador](https://ghenwy.github.io/aeon-poe2-pathfinder/) · [Volver al proyecto](../README.md)

## Qué se puede probar

La app abre una ventana independiente de Tauri 2 con la guía incorporada. Puedes estrecharla, compactar la vista y fijarla sobre otras ventanas. El panel se puede mover con la barra de título. Es interactivo y puede tomar el foco. No se ha probado todavía en pantalla completa, con cambios de DPI, en varios monitores ni junto al juego. No hay transparencia del escritorio ni paso de clics al juego.

En [compilaciones de desarrollo](https://github.com/Ghenwy/aeon-poe2-pathfinder/actions/workflows/desktop.yml) selecciona una ejecución de este repositorio para la revisión que quieras verificar. GitHub puede requerir sesión para descargar los artefactos temporales. Los ejecutables son de desarrollo sin firmar. El artefacto de Windows x64 contiene `target/debug/aeon-pathfinder.exe` y el archivo de dependencias. No es un instalador. WebView2 debe estar disponible. En Mac se compila un binario de prueba para Apple Silicon, sin paquete .app ni notarización.

### Primera prueba sin abrir el juego

1. Elige **+ Perfil** y crea un alias de prueba. Desde la raíz del código fuente, ejecuta `node tools/replay.mjs` en una terminal con Node 22.16 o posterior.
2. En la aplicación, abre **Detectar zona desde Client.txt** y selecciona el archivo temporal cuya ruta imprimió la terminal. La escena anterior a la selección debe ignorarse.
3. Pulsa Intro una vez por paso y deja que se actualice la pantalla. Comprueba Terrenos de caza, ningún cambio por el mensaje simulado, Villafrey, zona sin identificar y El enredo sombrío. El contador de recompensas debe seguir a cero.
4. Desconecta en la aplicación y pulsa Intro en la terminal para eliminar la prueba. El programa de prueba genera su propio directorio temporal y no acepta rutas de usuario.

### En una partida de prueba

- Activa la ventana sin bordes del juego. Empieza con el botón **Navegación** y comprueba que puedes devolver el foco al juego.
- Selecciona tu perfil manualmente. El lector no distingue qué personaje escribe en el archivo. No mezcles personajes ni ligas.
- Abre el panel de registro y selecciona el archivo del cliente que estás ejecutando, normalmente `logs/Client.txt` bajo la instalación. Al conectarse parte del final. Cambia de zona para probarlo. Si tu instalación utiliza otro formato, continúa en manual.
- **Siempre visible** y **F8 global** son optativos. F8 global solicita el foco de la ventana al pulsarlo. Desactívalo si entra en conflicto con otra aplicación. El botón siempre está disponible en una zona reconocida.
- Cambiar de perfil o seleccionar otra zona manualmente detiene el seguimiento. Cierra la aplicación al terminar. Los ajustes de lectura no se reactivan automáticamente.
- Ante un problema anota versión, idioma, zona de origen y destino, comportamiento esperado y observado. No envíes Client.txt ni identificadores de cuenta.

El lector observa nuevas líneas cada 600 ms, con un máximo de 256 KiB por lectura y 4 KiB por línea. Usa una pequeña muestra de continuidad en memoria para detectar rotaciones. Se entrega a la interfaz el último nombre de escena válido del lote. Las líneas parciales se completan en la siguiente lectura. Rotaciones con contenido idéntico en el punto de control o cambios en el formato del cliente pueden pasar inadvertidos. Ninguna visita da por cobrada una recompensa.

## Compilar desde código

Requisitos de [Tauri para cada plataforma](https://v2.tauri.app/start/prerequisites/), Rust estable, Node.js 22.16 o posterior y un checkout de esta revisión. La primera compilación requiere acceso a las dependencias de Cargo. La guía en ejecución funciona localmente.

```sh
node tools/prepare.mjs --native
cargo test --locked --manifest-path desktop/Cargo.toml
cargo build --locked --manifest-path desktop/Cargo.toml
cargo run --locked --manifest-path desktop/Cargo.toml
```

En Windows, `python tests/desktop_smoke.py` arranca el ejecutable con `--smoke-test`. El proceso debe recibir una confirmación del frontend tras cargar la zona, las recomendaciones y las cinco fichas. No prueba los permisos del juego, el foco global ni el selector de archivos.

## Qué medir al llegar a Windows

| Ensayo | Evidencia necesaria |
|---|---|
| Cliente Steam o standalone en ES e inglés | Cambios correctos por zona, retornos y portales. No inferir instancia por el nombre |
| Registro en uso | Desconexión, truncado, reemplazo, archivo ausente y recuperación |
| Foco | Abrir y cerrar F8, clics, cambio de ventana, DPI, monitor y conflictos de teclado |
| Rendimiento | Misma escena, tres repeticiones sin aplicación y con guía abierta y compacta. FPS, 1 % bajo, CPU, RAM, VRAM y tiempos de fotograma |
| Utilidad | Comparar tiempo de exploración y mejoras olvidadas, separando observaciones desconocidas de errores |
