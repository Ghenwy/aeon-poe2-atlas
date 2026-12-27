# AEON POE2 PathFinder · Punto de reanudación

**27-12-2026 · 0.1.0-alpha.14 · LISTO_PARA_REVISION.** Se descarga con instalador, abre una sola ventana y enlaza el repositorio. La aplicación marca sola [lo que demuestra el registro](companion.md), dice la [siguiente pasiva](siguiente-pasiva.md) y abre con las luces encendidas. La brújula con F9 sigue en ensayo local y no entra en esta versión. [Qué mirar](prueba-windows.md#próxima-partida--alpha14). Falta la prueba en partida.

**24-12-2026 · 0.1.0-alpha.5 · LISTO_PARA_REVISION local.** F9 responde siempre que ve al personaje y va al borde que más mapa abre o al destino si ya se ve. No retrocede por los huecos de la línea azul. [Medición](motor-v64.md#motor-nuevo-en-alpha4). El [ejecutable de ensayo](../HANDOFF.md) pasa las pruebas aisladas. Falta la prueba en partida.

**24-12-2026 · v6.5 de Windows · LISTO_PARA_REVISION local.** La guía marca los pasos que [Client.txt demuestra](escritorio.md#progreso-desde-clienttxt) y conserva la zona y los altares al abrir el mapa del mundo. La brújula sigue como en la v6.4. [Se ha medido por qué falla](motor-v64.md#contraste-del-24-12-2026) y falta aprobar el siguiente bloque.

**22-12-2026 · [v6.4 de Windows](motor-v64.md) · LISTO_PARA_REVISION local.** F9 ordena ramales, contrasta la vuelta con una observación compatible y comprueba la continuidad de los giros. De 11 a 13 flechas en las mismas 16 imágenes. Dos recortes de un cruce recuperado. Hay 90 referencias geométricas en 41 zonas y se mantienen los 125 esquemas de I–VI. Falta medir aciertos, retrocesos y paredes en partida.

**16 de diciembre de 2026 · 0.1.0-alpha.3 · EN DESARROLLO.** [Relevo](../HANDOFF.md) · [Plan hasta 1.0](ROADMAP.md) · [Pruebas por requisito](../tests/MATRIZ.md).

En Windows con PoE 2, el jugador confirmó que AEON identificó la zona inicial y el cambio al Cementerio y que siguió visible al volver al juego. Sin datos de latencia ni prueba de reinicio en partida. El jugador confirmó en el corte anterior que la ventana fijada permite jugar y que hacer clic en ella quita el foco a PoE 2. La fijación resultó difícil de encontrar. El nuevo [Atlas I–VI](patrones.md) pasó pruebas con WebView2 oculto y perfil temporal. Su precisión y ergonomía en partida siguen sin medir. La guía de objetivos permanece en el acto I. La web es un demostrador.

[Demo del acto I](https://ghenwy.github.io/aeon-poe2-atlas/pathfinder/) · [Laboratorio](https://ghenwy.github.io/aeon-poe2-atlas/pathfinder/lab.html#variants) · [Requisitos](PRD.md) · [Historial](../bitacora.md) · [Versiones](../CHANGELOG.md)

**Visor de Windows.** [Solo brújula](escritorio.md#solo-brújula-en-windows) en el código local. Paso de clics comprobado por consulta de destino Win32 fuera de pantalla, con contraprueba. Sigue pendiente la experiencia con PoE 2 y la restauración desde la barra de tareas o F8 global.

[Marca sin ruta y menú F8](brujula.md#marca-de-un-acceso-sin-ruta) en el ensayo F9 v3. El mensaje de apertura ya se contrasta en los seis actos con registro sintético.

**Corte anterior de la brújula.** [v5 en Windows](vision-puntual.md#cruce-de-la-tumba-y-v5) señala ↑ y después ↗ al reproducir el cruce donde falló v3. Queda una interrupción en la décima posición de una simulación sobre la misma captura. La prueba automática compara el mismo escenario en 38 escenas de I a VI. Se desconoce el acierto en campo. Siguiente paso, [prueba independiente](../tests/last-user/README.md#evaluación-independiente-de-la-brújula) de orientación temprana y continuidad con mapa parcial.

**Antecedentes de campo.** [Brújula con mapa parcial](brujula.md), primer giro útil sin pedirle al jugador que resuelva la orientación. Ensayo aislado en Windows con siete PNG de diseño de tres zonas, cinco recortes de otro Cementerio y dos controles negativos. [Rueda y portal](brujula.md#rueda-del-mausoleo-y-retorno) observados en la misma visita después de encontrar a Draven. La estimación y la abstención se conservan al desplazar las cinco vistas de diseño y variar su brillo. [F9 puntual](vision-puntual.md) disponible solo en una edición local expresamente autorizada. En partida, visor y F9 recibida en el Cementerio, pero sin trazos suficientes en el primer binario. [Fallo de v2 en todo el recorrido de la Tumba](vision-puntual.md#campo-con-v2). [v3](vision-puntual.md#avance-interior-con-v3) propone un paso de exploración en dos recortes de la Tumba en laboratorio. En partida el jugador informó de falta de orientación y muestra el visor sin rumbo con F9 ×19. Falta guiar entre cruces hasta una zona aún pendiente. [Alineación por muros](brujula.md#referencia-por-contornos) en laboratorio. Cero recorridos reservados para medir el acierto.

## Qué problema intentamos resolver

Que el jugador vea hacia dónde empezar a moverse, qué conviene visitar primero y qué deja atrás aunque cambie la distribución. Explorador comienza con todas las categorías, tres propuestas y preferencia por espíritu. El jugador puede cambiar el plan en F8, escoger una sola meta o priorizar la salida. La confirmación de una mejora corresponde al jugador.

La aplicación es independiente y local. Se revisaron otros proyectos como referencia funcional. El código y los esquemas de prueba son propios. No hay IA en ejecución, captura continua, lectura de memoria del juego, reconocimiento de semillas, tráfico del cliente ni control de entradas del juego. El lector de escenas es opcional. No hay integración con el mercado ni tasación de objetos. La [siguiente pasiva](siguiente-pasiva.md) sigue una guía y no crea builds.

## Cómo se ha llegado aquí

| Etapa | Entrega | Alcance de la evidencia |
|---|---|---|
| alpha.1 | PRD, investigación, licencia, laboratorio del Valle del eco, simulación de caminos y perfiles | Datos ficticios. Pruebas del motor sin cliente |
| alpha.2 | Guía del acto I, ficha de permanentes, 12 pistas, web pública, lector de escenas, ventana Tauri y atajo opcional | Navegador, registros de ensayo y arranque nativo. La distribución real sigue sin comprobar |
| alpha.3 | Aviso público, brújula, orden por transiciones, búsqueda de todo el acto, ventana compacta, cuaderno de campo, laboratorio de variantes y paquete Windows | Simulación de rutas, navegador, lector y cambio de tamaño de WebView2. Precisión y rendimiento en partida pendientes |

## Las tres superficies

- **Campaña.** 16 zonas, 23 objetivos seleccionados y cinco recompensas permanentes. Las conexiones forman un grafo parcial. La lista se ajusta a requisitos de historia, preferencias y estados. Una ruta lejana puede empezar con un desvío. Los números de proximidad cuentan cambios de zona hasta el siguiente paso posible.
- **Laboratorio.** El Valle del eco prueba caminos entre cruces. El vado de los espejos prueba hasta ocho orientaciones de un único esquema, con rotación y reflejo. Ambos son ficticios. No suministran posiciones a la campaña.
- **Escritorio.** Ventana Tauri 2 que comparte la guía. En Windows se ha probado la carga en WebView2, el ajuste de tamaño y la restauración. La ventana sigue siendo interactiva. Falta validar la devolución del foco tras interactuar, permisos y convivencia prolongada con el cliente. En Mac se ha compilado el binario de desarrollo para Apple Silicon.

## Revisión de los veinte requisitos

Esta tabla describe el alcance demostrado. Un requisito con prototipo conserva los criterios pendientes del [PRD 1.0](PRD.md).

| RF | Estado y evidencia actual | Qué falta |
|---|---|---|
| 001 | Reconexión consentida, última escena y seguimiento con datos sintéticos I–VI. Una zona inicial y un cruce real al Cementerio | Reinicio en partida, portal, ciudad, regreso, refugio y cambio de personaje |
| 002 | Diario del acto I y 30 fichas de consulta I–VI | Datos externos versionados, procedencia por objetivo, actualización independiente |
| 003 | Explorador prioriza espíritu, incluye filtros y tres filas iniciales | Completar catálogo, eventos variables y revisión por parche |
| 004 | Seis estados manuales, desconocido por defecto y progreso local | Recuperación y persistencia nativa a largo plazo |
| 005 | F8 local, aplicar, cancelar y restablecer. Atajo global optativo | Foco, conflictos y uso real en ventanas de juego |
| 006 | Un destino permanece activo al seguir su ruta. Salida directa con aviso | Retorno a puntos seleccionados y rutas con portales |
| 007 | 1, 2, 3 o 5 sugerencias con detalle y cambios de zona | Cercanía dentro del mapa, confianza y referencias por fila |
| 008 | Señales manuales y primer tramo, marcador sin rumbo y llegada en PNG de diseño | Calibrar primer giro y llegada en instancias reservadas |
| 009 | Vado ficticio interactivo y esquema propio de una visita al Cementerio | Comparar e invalidar variantes reales |
| 010 | [Prueba de F9](vision-puntual.md) con consentimiento y recorte efímero. Pruebas separadas de autorización, GDI en memoria, PNG y visor. Una escala ES | Verificar F9 en primer plano, pérdida de foco, primer paso, cobertura y costes reales. Distribución bloqueada |
| 011 | Referencias reversibles y reinicio en consulta de campaña | Ampliar casos de ambigüedad y medir en campo |
| 012 | Desacuerdo en Vastiri. En PNG se exige estabilidad en cuatro rejillas | Comprobar consenso entre variantes de zona y primer paso en instancias reservadas |
| 013 | Pista con destino visible y descarte manual recuperable | Explicar qué observaciones invalidan cada hipótesis |
| 014 | El vado pide otra referencia. Exploración hacia el borde revelado en dos imágenes del Cementerio | Contrastar utilidad de explorar ese sector con otros posibles |
| 015 | Dependencias del acto I y rutas de conexión independientes en los seis actos | Optimización en grafos verificados con retrocesos y costes relativos |
| 016 | Aviso manual ante permanentes al avanzar, incluso con filtros | Comprobar todos los accesos al salir del acto en una partida |
| 017 | Perfiles separados, alias, preferencias y progreso | Clase y liga como campos propios, migraciones y copia de seguridad |
| 018 | Se limpia el rumbo al cambiar de visita. Ensayo de alineación de contornos sucesivos por la entrada | Diferenciar reentrada, nueva instancia, falta de ancla y cambio de escala |
| 019 | Pruebas locales voluntarias separadas por zona y parche | Muestreo independiente, resolución, idioma y revisión de calidad |
| 020 | Revisión y desactivación por ficha en código | Integridad, reversión y desactivación por paquete externo |

## Qué se ha comprobado

- [Núcleo y navegador](https://github.com/Ghenwy/aeon-poe2-atlas/actions/runs/49572247652). 32 pruebas de Node por sistema en Windows, Linux y macOS, entre ellas una que recorre 16 × 23 combinaciones de origen y objetivo confirmando cada paso en una simulación. Chromium comprueba los dos demostradores, F8, cambios de perfil, avisos, descartes, guardado y corrección de pruebas, anchuras de 320 a 1024 px en compacto y ausencia de peticiones HTTP durante el uso local.
- [Escritorio](https://github.com/Ghenwy/aeon-poe2-atlas/actions/runs/49572247606). Pruebas de extracción y continuidad del registro sintético, compilación Windows x64 y cambio de tamaño real de la ventana en CI. [Paquete de ensayo](https://github.com/Ghenwy/aeon-poe2-atlas/actions/runs/49572247606/artifacts/16893614608) para Windows x64 con guía de prueba y simulador.
- En [macOS ARM64](https://github.com/Ghenwy/aeon-poe2-atlas/actions/runs/49572247606/job/152640642263) se han superado las dos pruebas del lector y la compilación. Quedan pendientes el arranque de la interfaz en Mac y la sesión en un equipo real.
- [GitHub Pages](https://github.com/Ghenwy/aeon-poe2-atlas/actions/runs/49573117173/job/152643740975). Los 15 archivos servidos coinciden byte a byte con el paquete de la guía.
- Cero instancias reales evaluadas para precisión direccional. La prueba de 368 recorridos comprueba el grafo escrito a mano. No demuestra el acierto de las flechas, la cobertura de una liga ni la existencia de todas las rutas en el cliente actual.

## Decisiones para la siguiente sesión

Prioridad a la [prueba del primer cruce](ROADMAP.md). Los apartados siguientes son comprobaciones complementarias al trabajo de la brújula.

1. **Arranque y simulador.** Repetir [pruebas locales](../tests/README.md) al cambiar el ejecutable. El selector automatizado usa un fichero temporal propio. El intento manual del simulador se adelantó a la conexión y no cuenta como evidencia.
2. **Cliente real.** Verificar la reconexión al abrir y probar el atajo global por separado. Comprobar ES/EN, portal y retorno sin confirmar recompensas por accidente. Si cambia el progreso por observar una escena, detener la prueba y priorizar la corrección.
3. **Orientación.** Contrastar el primer tramo desde la rueda del Mausoleo y después la salida de El enredo sombrío. Registrar la entrada y hacia dónde se encontró la salida, incluidos los fallos y las visitas sin pista. Medir por separado qué tan útiles son las referencias descriptivas. Ver el [protocolo del atlas](atlas.md).
4. **Rendimiento.** Comparar la misma escena sin aplicación, con ventana normal, compacta y con F8 abierto. Alternar el orden, repetir al menos tres veces y conservar FPS medios, mínimos del 1 %, tiempos de fotograma, CPU, RAM y VRAM. Metas del PRD por comprobar en Windows, entre ellas F8 ≤150 ms, zona ≤1 s y pérdida media de FPS inferior al 1 %.
5. **Priorizar con datos.** Corregir primero errores de detección, foco y falsas recomendaciones. Después decidir si hay evidencia suficiente para dibujar variantes propias. Separar las instancias de desarrollo de las reservadas para evaluación. No convertir resultados del laboratorio en promesas de precisión.

Los hitos 0.1 a 1.0 del PRD son puertas de aceptación. Se han adelantado piezas de varios hitos. Sigue abierta la viabilidad con datos reales. Quedan por abordar persistencia robusta, calibración, accesibilidad, más actos, distribución firmada y soporte. No se ha fijado fecha de publicación estable.
