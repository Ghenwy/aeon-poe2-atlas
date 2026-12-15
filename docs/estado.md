# AEON POE2 PathFinder · Punto de reanudación

**15 de diciembre de 2026 · 0.1.0-alpha.3 · EN DESARROLLO.** Primera validación local en Windows 11 x64. Próximo paso, uso manual con el cliente real. [Relevo](../HANDOFF.md) · [Plan hasta 1.0](ROADMAP.md) · [Pruebas por requisito](../tests/MATRIZ.md).

La aplicación de escritorio debe acompañar al jugador durante todos los actos. La web es un demostrador. La tabla describe el corte de partida y la matriz añade los resultados locales. El EXE debug ha superado arranque, tamaño, F8 local con foco, persistencia entre procesos y selección de un registro ficticio con cinco pasos. Sin veredicto humano, medición de rendimiento ni prueba con el cliente.

[Demo del acto I](https://ghenwy.github.io/aeon-poe2-pathfinder/) · [Laboratorio](https://ghenwy.github.io/aeon-poe2-pathfinder/lab.html#variants) · [Requisitos](PRD.md) · [Historial](../bitacora.md) · [Versiones](../CHANGELOG.md)

## Qué problema intentamos resolver

Que el jugador sepa qué deja atrás, qué conviene visitar primero y qué pista buscar aunque cambie la distribución. Explorador comienza con todas las categorías, tres propuestas y preferencia por espíritu. El jugador puede cambiar el plan en F8, escoger una sola meta o priorizar la salida. La confirmación de una mejora corresponde al jugador.

La aplicación es independiente y local. Se revisaron otros proyectos como referencia funcional. El código y los esquemas de prueba son propios. No hay IA en ejecución, captura de pantalla, lectura de memoria, reconocimiento de semillas, tráfico del cliente ni control de entradas del juego. El lector de escenas es opcional. No hay integración con el mercado, builds ni tasación de objetos.

## Cómo se ha llegado aquí

| Etapa | Entrega | Alcance de la evidencia |
|---|---|---|
| alpha.1 | PRD, investigación, licencia, laboratorio del Valle del eco, simulación de caminos y perfiles | Datos ficticios. Pruebas del motor sin cliente |
| alpha.2 | Guía del acto I, ficha de permanentes, 12 pistas, web pública, lector de escenas, ventana Tauri y atajo opcional | Navegador, registros de ensayo y arranque nativo. La distribución real sigue sin comprobar |
| alpha.3 | Aviso público, brújula, orden por transiciones, búsqueda de todo el acto, ventana compacta, cuaderno de campo, laboratorio de variantes y paquete Windows | Simulación de rutas, navegador, lector y cambio de tamaño de WebView2. Precisión y rendimiento en partida pendientes |

## Las tres superficies

- **Campaña.** 16 zonas, 23 objetivos seleccionados y cinco recompensas permanentes. Las conexiones forman un grafo parcial. La lista se ajusta a requisitos de historia, preferencias y estados. Una ruta lejana puede empezar con un desvío. Los números de proximidad cuentan cambios de zona hasta el siguiente paso posible.
- **Laboratorio.** El Valle del eco prueba caminos entre cruces. El vado de los espejos prueba hasta ocho orientaciones de un único esquema, con rotación y reflejo. Ambos son ficticios. No suministran posiciones a la campaña.
- **Escritorio.** Ventana Tauri 2 que comparte la guía. En Windows se ha probado la carga en WebView2, el ajuste de tamaño y la restauración. La ventana sigue siendo interactiva. Falta validar foco, permisos y convivencia con el cliente. En Mac se ha compilado el binario de desarrollo para Apple Silicon.

## Revisión de los veinte requisitos

Esta tabla describe el alcance demostrado. Un requisito con prototipo conserva los criterios pendientes del [PRD 1.0](PRD.md).

| RF | Estado y evidencia actual | Qué falta |
|---|---|---|
| 001 | Manual y escenas sintéticas ES/EN. Lector optativo | Registros reales, portal, ciudad, regreso, refugio y cambio de personaje |
| 002 | Catálogo estático del acto I | Datos externos versionados, procedencia por objetivo, actualización independiente |
| 003 | Explorador prioriza espíritu, incluye filtros y tres filas iniciales | Completar catálogo, eventos variables y revisión por parche |
| 004 | Seis estados manuales, desconocido por defecto y progreso local | Recuperación y persistencia nativa a largo plazo |
| 005 | F8 local, aplicar, cancelar y restablecer. Atajo global optativo | Foco, conflictos y uso real en ventanas de juego |
| 006 | Un destino permanece activo al seguir su ruta. Salida directa con aviso | Retorno a puntos seleccionados y rutas con portales |
| 007 | 1, 2, 3 o 5 sugerencias con detalle y cambios de zona | Cercanía dentro del mapa, confianza y referencias por fila |
| 008 | Tres zonas con rumbo aproximado hacia una salida concreta | Calibración en pantalla, antigüedad, primer tramo y llegada |
| 009 | Ocho esquemas SVG del vado con zoom, giro y reflejo | Variantes originales verificadas de zonas reales |
| 010 | Aplazado. Ninguna captura | Revisión normativa y técnica independiente antes de valorar captura manual |
| 011 | Combinación de dos referencias en el laboratorio | Evidencia parcial acumulada y reversible en campaña |
| 012 | Consenso de primer tramo, incluida abstención en el laboratorio | Validar contra instancias reservadas y desconocidas |
| 013 | Pista con destino visible y descarte manual recuperable | Explicar qué observaciones invalidan cada hipótesis |
| 014 | El vado pide una segunda referencia cuando hay ambigüedad | Elegir las pistas más útiles en mapas reales |
| 015 | Dependencias, desvíos y orden por transiciones. Caminos exactos en el laboratorio pequeño | Optimización en grafos verificados con retrocesos y costes relativos |
| 016 | Aviso manual ante permanentes al avanzar, incluso con filtros | Comprobar todos los accesos al salir del acto en una partida |
| 017 | Perfiles separados, alias, preferencias y progreso | Clase y liga como campos propios, migraciones y copia de seguridad |
| 018 | Pistas y descartes se limpian al cambiar de visita o reiniciar | Distinguir una vuelta de una instancia nueva del mismo nombre |
| 019 | Pruebas locales voluntarias separadas por zona y parche | Muestreo independiente, resolución, idioma y revisión de calidad |
| 020 | Versiones de aplicación y comprobación del sitio estático | Integridad, reversión y desactivación por versión de catálogo |

## Qué se ha comprobado

- [Núcleo y navegador](https://github.com/Ghenwy/aeon-poe2-pathfinder/actions/runs/49572247652). 32 pruebas de Node por sistema en Windows, Linux y macOS, entre ellas una que recorre 16 × 23 combinaciones de origen y objetivo confirmando cada paso en una simulación. Chromium comprueba los dos demostradores, F8, cambios de perfil, avisos, descartes, guardado y corrección de pruebas, anchuras de 320 a 1024 px en compacto y ausencia de peticiones HTTP durante el uso local.
- [Escritorio](https://github.com/Ghenwy/aeon-poe2-pathfinder/actions/runs/49572247606). Pruebas de extracción y continuidad del registro sintético, compilación Windows x64 y cambio de tamaño real de la ventana en CI. [Paquete de ensayo](https://github.com/Ghenwy/aeon-poe2-pathfinder/actions/runs/49572247606/artifacts/16893614608) para Windows x64 con guía de prueba y simulador.
- En [macOS ARM64](https://github.com/Ghenwy/aeon-poe2-pathfinder/actions/runs/49572247606/job/152640642263) se han superado las dos pruebas del lector y la compilación. Quedan pendientes el arranque de la interfaz en Mac y la sesión en un equipo real.
- [GitHub Pages](https://github.com/Ghenwy/aeon-poe2-pathfinder/actions/runs/49573117173/job/152643740975). Los 15 archivos servidos coinciden byte a byte con el paquete de la guía.
- Cero instancias reales evaluadas. La prueba de 368 recorridos comprueba el grafo escrito a mano. No demuestra el acierto de las flechas, la cobertura de una liga ni la existencia de todas las rutas en el cliente actual.

## Decisiones para la siguiente sesión

1. **Arranque y simulador.** Repetir [pruebas locales](../tests/README.md) al cambiar el ejecutable. El selector automatizado usa un fichero temporal propio. El intento manual del simulador se adelantó a la conexión y no cuenta como evidencia.
2. **Cliente real.** Con el lector desconectado, probar el panel manual. Activar después el lector, la fijación y el atajo de uno en uno. Comprobar ES/EN, portal y retorno sin confirmar recompensas por accidente. Si cambia el progreso por observar una escena, detener la prueba y priorizar la corrección.
3. **Orientación.** Probar primero El enredo sombrío. Registrar la entrada y hacia dónde se encontró la salida, incluidos los fallos y las visitas sin pista. Medir por separado qué tan útiles son las referencias descriptivas. Ver el [protocolo del atlas](atlas.md).
4. **Rendimiento.** Comparar la misma escena sin aplicación, con ventana normal, compacta y con F8 abierto. Alternar el orden, repetir al menos tres veces y conservar FPS medios, mínimos del 1 %, tiempos de fotograma, CPU, RAM y VRAM. Metas del PRD por comprobar en Windows, entre ellas F8 ≤150 ms, zona ≤1 s y pérdida media de FPS inferior al 1 %.
5. **Priorizar con datos.** Corregir primero errores de detección, foco y falsas recomendaciones. Después decidir si hay evidencia suficiente para dibujar variantes propias. Separar las instancias de desarrollo de las reservadas para evaluación. No convertir resultados del laboratorio en promesas de precisión.

Los hitos 0.1 a 1.0 del PRD son puertas de aceptación. Se han adelantado piezas de varios hitos. Sigue abierta la viabilidad con datos reales. Quedan por abordar persistencia robusta, calibración, accesibilidad, más actos, distribución firmada y soporte. No se ha fijado fecha de publicación estable.
