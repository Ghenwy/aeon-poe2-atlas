# Investigación inicial · 2026-12-15

> Estado histórico de alpha.1. Para los avances posteriores consulta el [estado actual](estado.md), el [atlas](atlas.md), [escritorio](escritorio.md) y [bitácora](../bitacora.md).

## Fuentes inspeccionadas

Revisión focal de los módulos enlazados, sin importar activos, dependencias ni código. No se han ejecutado los programas externos. Revisar los textos de licencia de nuevo antes de distribuir cualquier material ajeno.

| Proyecto | Observación en código | Decisión propia |
|---|---|---|
| [Exile-UI, act-decoder.ahk](https://github.com/Lailloken/Exile-UI/blob/9685d0110fa518f7a38b09dee959810c57f9d43a/modules/act-decoder.ahk) · MIT | Indexa variantes por zona y fichero, gestiona exclusiones, subzona y acciones de rotación e inversión. El [manual](https://github.com/Lailloken/Exile-UI/wiki/Act%E2%80%90Decoder) requiere comparar pistas. | Separar variantes de los dibujos. Evaluar primero si basta con dos referencias relativas a la entrada. No dar por libre la cartografía de terceros. |
| [PoE2Overlay, log.rs](https://github.com/maluramichael/poe2overlay/blob/07b241f30f0c0b3b47959030e08c314731f3cc2e/src/log.rs) · MIT | Distingue mensajes de escena y recompensa, conserva posición de lectura y fragmentos incompletos. | Probar primero el marcador SCENE. Ignorar líneas de generación. Validar con registros ES/EN antes de inferir objetivos. |
| [ExileCompass, campaignEdges.ts](https://github.com/juddisjudd/exilecompass/blob/78c5392073fdb085d288b9d01e60ccfd8792154c/src/lib/campaignEdges.ts) · AGPL-3.0 | Distingue escena y diálogo, normaliza entradas y limita retrocesos en núcleos de campaña. | Separar zona observada, avance permanente y visita temporal. Evitar almacenar diálogos y chat. Referencia funcional exclusivamente. |

[Política de aplicaciones de GGG](https://www.pathofexile.com/developer/docs) consultada el 15-12-2026. Requiere conocimiento del usuario al acceder a pantalla, portapapeles o registros. Lectura de pantalla o portapapeles limitada a una por pulsación manual. Esto no certifica las recomendaciones. Antes de distribuir funciones visuales confirmar el diseño con GGG, documentar respuesta y volver a revisar términos. El primer laboratorio de alpha.1 no leía registros. Desde alpha.2 el usuario puede seleccionar voluntariamente un registro local. La revisión del 16-12-2026 añade una [prueba local separada de F9](vision-puntual.md) con consentimiento, sin portapapeles y sin autorización de distribución.

## Experimento A · Ruta

Valle del eco es un grafo inventado, ocho posiciones y un encuentro sin coordenadas. La distancia es la suma de aristas en unidades de dibujo. Se aplica Dijkstra desde cada punto y enumeración con memoria para ordenar objetivos. El orden predeterminado fija espíritu primero y salida al final. La ruta resaltada corresponde al objetivo principal. Cada indicación parte de la posición simulada actual. El caso entrada → misión obliga a avanzar hacia el noreste aunque el objetivo quede al este. Se compara el coste con todas las permutaciones intermedias en la prueba.

## Experimento B · Ambigüedad

En tests/patterns.test.js un puente y un río se representan como vectores desde la entrada. Una pista conserva dos rumbos opuestos. Con la segunda queda una coincidencia reflejada. Si ambas variantes comparten el primer tramo, basta el consenso. El algoritmo experimental exige correspondencias conocidas y tolerancia de 0,1 unidades. No reconoce imágenes ni escala. En alpha.1 no estaba conectado al panel. En alpha.3 puede reproducirse en el vado de los espejos, dentro del laboratorio. No inferir precisión real de estas pruebas.

## Arquitectura y siguiente trabajo

El prototipo HTML, CSS y JS sin dependencias permite probar reglas antes de comprometerse con un motor nativo. src/engine.js y src/patterns.js no acceden al navegador. src/app.js adapta la interfaz. src/fixture.js contiene únicamente datos ficticios. No convertir estos datos en catálogo real.

1. Capturar localmente ejemplos consentidos y anonimizados de entrada, portal, retorno y reinicio en Windows 11 para Steam y standalone. Registrar solo los marcadores, idioma y versión. Sin muestras, RF-001 sigue abierto.
2. Diseñar adaptadores de registro, almacenamiento, ventana, foco, atajos y, en su caso, captura. El núcleo recibe eventos de dominio y grafos. Ninguna ruta absoluta o tecla física pasa al núcleo. Persistir en directorios de aplicación por sistema.
3. Evaluar Tauri 2, Rust y Svelte/TypeScript con una ventana sin bordes de prueba. Windows primero con WebView2 y escalado mixto. En macOS ensayar WKWebView, pantallas Retina, espacios, teclas multimedia y permisos. Botón alternativo siempre disponible. Sin un cliente compatible limitar la prueba de macOS al modo manual y reproducción de muestras.
4. Crear esquema JSON versionado, catálogo con origen por objetivo y progreso SQLite independiente de la instancia. Mantener regresiones de los experimentos al migrar. Evitar un servicio por responsabilidad.
5. Medir cinco zonas antes de elegir OpenCV o ampliar la cobertura. Si las pistas no permiten separar variantes mantener consulta manual. Falta inventariar cobertura de Act-Decoder 1.0 y revisar licencias por activo.

La primera validación se realizó en Linux con Node 24. La aplicación nativa, la prueba de campo, la certificación del método y la auditoría exhaustiva siguen abiertas.


## Resultado hasta alpha.3

Se eligió Tauri 2 y una interfaz local en JavaScript compartida con la web. El contenedor usa [WebviewWindow](https://docs.rs/tauri/2.13.1/tauri/webview/struct.WebviewWindow.html) para leer el tamaño interior, convertirlo a unidades lógicas y restaurarlo después de compactar. Quedan pendientes los cambios de monitor y escala en el equipo objetivo. No hay dependencia de visión ni de un servicio remoto.

La comparación de variantes se ensaya con [geometría sintética](../src/patterns.js) y [pruebas](../tests/patterns.test.js). El consenso solo se refiere al paso inmediato. Cuando el puente está al sur, dos reflejos ofrecen rumbos incompatibles. Cuando solo se sabe que el río queda al este, ambos dibujos permiten avanzar en esa dirección. Una pareja incompatible retira la sugerencia. Los ángulos y relaciones del vado son parte del ejercicio. La campaña utiliza sus propias [pistas editoriales](atlas.md).

## 16-12-2026 · Contraste de cartografía de campaña

[Inventario por zona, procedencia e hipótesis para el cementerio y sus dos interiores](fuentes-cartografia.md). Consultar antes de solicitar muestras. Separar pistas predictivas de ejemplos y conservar la referencia al autor original cuando varios proyectos deriven de la misma investigación.
