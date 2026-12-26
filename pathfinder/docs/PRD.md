# AEON POE2 PathFinder · PRD 1.0.0

15 de diciembre de 2026 · Windows 11 x64 prioritario, macOS previsto. Referencia de campaña PoE 2 1.0. Este documento consolida los requisitos del encargo. El [estado de la alfa](estado.md) relaciona los 20 requisitos con la evidencia y la siguiente prueba. El [CHANGELOG](../CHANGELOG.md) recoge los cambios de cada versión.

## Resultado esperado

Al salir de una zona, el jugador sabrá qué ha completado, qué queda, cuál es el valor de cada objetivo y, cuando haya evidencia, por dónde continuar. Una distribución procedural puede rotar, reflejarse o cambiar puntos de interés. La aplicación combina un catálogo de patrones, decisiones del jugador y, si se valida, una observación puntual del minimapa. El jugador conserva el control. Una zona reconocida por su nombre no identifica su distribución.

## Alcance y decisiones

Proyecto público, implementación original, sin fork, crédito a referencias y revisión separada de derechos sobre activos. Código bajo licencia MIT. Revisar por separado las licencias de datos y activos. Offline después de instalar datos, sin cuentas obligatorias, telemetría, servicios residentes externos, IA, modelos, entrenamiento, APIs de inferencia ni consumo de tokens. Estadística, grafos y visión clásica permitidos. Los registros y las capturas permanecen en el dispositivo. No usar memoria interna, semillas, paquetes de red, inyección, modificaciones, entradas sintéticas, captura periódica ni GPS continuo. Quedan fuera del alcance el mercado, la tasación, crear y comparar builds, los filtros de objetos, las consolas, una aplicación móvil nativa y la sincronización en la nube. La demo web admite pantallas móviles. No presentar una probabilidad o un destino aleatorio como hecho confirmado.

El 26-12-2026 el jugador añade la [siguiente pasiva](siguiente-pasiva.md), opcional y apagada de fábrica. Dice qué punto toca en la ruta de una guía, con lo que ya cuenta `Client.txt`. Las builds se siguen haciendo en el optimizador.

## Contrato funcional y aceptación

P0 es esencial para el primer producto manual. P1 amplía su alcance. P2 se incorpora tras medir la utilidad. La alfa ensaya solo un subconjunto de P0 y P1.

| ID | Prioridad | Comportamiento observable |
|---|---|---|
| RF-001 | P0 | Detectar zona desde Client.txt con consentimiento. Probar portales, ciudad, refugio, vuelta, cambio de personaje, rotación, reinicio e instancia ambigua. Ofrecer selección manual. |
| RF-002 | P0 | Catálogo actualizable sin recompilar con identificadores, nombres ES/EN, acto, conexiones, objetivos, patrones, restricciones, procedencia y versión por dato. |
| RF-003 | P0 | Explorador activado al empezar, todas las categorías seleccionadas, espíritu prioritario, salida última salvo dependencia. Distinguir objetivos fijos, opcionales y aleatorios. |
| RF-004 | P0 | Por personaje guardar COMPLETED, PENDING, UNKNOWN, LOCKED, SKIPPED o NOT_APPLICABLE. Solo evidencia o confirmación manual acredita una recompensa. Un personaje antiguo empieza con estados desconocidos cuando falta historial. |
| RF-005 | P0 | F8 abre o cierra el centro semitransparente. Cancelar no modifica preferencias. Aplicar recalcula. Abrir no captura. Ver detalle inferior. |
| RF-006 | P0 | Permitir destino temporal, salida directa o regreso a un punto conocido, conservando los filtros. |
| RF-007 | P0 | Mostrar 1, 2, 3 o 5 destinos, tres inicialmente. Cada fila expresa categoría, dirección disponible, distancia relativa, prioridad, confianza, referencia y motivo. |
| RF-008 | P0 | Ocho rumbos relativos a pantalla, calibrados a perspectiva isométrica. Mostrar el primer tramo transitable, la antigüedad de la observación y «Aquí» si procede. No seguir al personaje. |
| RF-009 | P0 | Consultar variantes SVG propias, ampliar, girar, reflejar, mover, comparar y descartar. Mostrar referencias, entradas, salidas y objetivos. |
| RF-010 | P1 | Una acción manual produce como máximo una captura. Recortar, normalizar, extraer geometría, comparar y descartar imagen. Modo completamente manual disponible. Sujeto a validación técnica y normativa. |
| RF-011 | P1 | Acumular evidencias y reducir candidatos. Una evidencia débil no elimina irreversiblemente una variante. Las contradicciones permiten reinicio. |
| RF-012 | P1 | Permitir rumbo compartido por varias variantes aunque se desconozca la variante exacta. Abstenerse ante desacuerdo insuficientemente resuelto. |
| RF-013 | P1 | Explicar qué referencia debería aparecer y qué observación invalidaría la recomendación. |
| RF-014 | P2 | Proponer una exploración que distinga candidatos y explicar por qué esa pista resulta útil. |
| RF-015 | P1 | Ordenar objetivos obligatorios con dependencias, distancias, agrupación, retrocesos, incertidumbre y salida. Ningún coste descarta por sí solo una recompensa obligatoria. |
| RF-016 | P0 | Antes de recomendar abandonar con pendientes críticos, ofrecer seguir explorando, priorizar permanentes o salir. No obstaculizar el cliente. |
| RF-017 | P0 | Separar nombre, clase, liga, progreso, rutas, preferencias y prioridades por personaje. Probar Bruja y Duelista. |
| RF-018 | P1 | Conservar observaciones durante la instancia. Al cambiar de instancia limpiar orientación y descartes sin borrar permanentes. Ante dudas pedir confirmación. |
| RF-019 | P2 | Registrar manualmente acierto, fallo, salida, variante o pista con versión. Las observaciones individuales no modifican automáticamente el catálogo validado. |
| RF-020 | P1 | Catálogos versionados por zona, integridad verificada, cambios reversibles y patrones obsoletos desactivables. |

## Diseño del centro y overlay

Separar modo de navegación de densidad visual. El explorador puede usarse con una sola flecha. Vista inicial compacta con tres recomendaciones, zona, progreso y acceso F8. Alternativas minimalista, asistente con explicación y táctica con variantes. Fondo oscuro, opacidad, posición y tamaño configurables. Click-through fuera del panel, devolver foco al cerrar. Iconos además del color y contraste ajustable.

F8 muestra personaje, zona, acto, completados, pendientes, distribución, evidencia y estado del análisis. Radiales para exploración completa, próximo por cercanía, salida, permanentes, campaña, destino concreto y personalizado. Casillas por categoría, todos, ninguno, restablecer, aplicar y cancelar. Orden optimizado, cercanía, importancia, campaña o personalizado. Destinos simultáneos independientes de la lista completa.

| Importancia | Categorías |
|---|---|
| Crítica | Espíritu morado, pasivas doradas, resistencias, vida, maná y otras permanentes verdes |
| Alta | Jefes rojos, misiones principales y secundarias azules, viajes rápidos y ascendencia |
| Media y normal | Eventos y encuentros naranjas, cofres especiales conocidos y coleccionables |
| Última por defecto | Salidas blancas |

Atajos propuestos reasignables. F8 panel, F9 análisis único, F10 siguiente, Mayús+F8 visibilidad, Mayús+F9 confirmar, Mayús+F10 descartar temporalmente, Alt+F8 salida, Esc cerrar, botón lateral opcional. Revisar colisiones, teclas multimedia y accesibilidad en cada sistema.

## Motor y datos

Grafo con nodos de entrada, cruces, referencias, regiones, objetivos y salidas. Registrar caminos, obstáculos y conexiones dirigidas. Comparar geometría parcial normalizada mediante transformaciones permitidas por variante. Para imagen evaluar primero bordes, morfología y contornos. Solo añadir esqueletización, Hough, ORB, RANSAC, Hausdorff o Chamfer si mejoran la evaluación independiente.

Separar fiabilidad de distribución, consenso direccional y evidencia de presencia. Estados CONFIRMED, HIGH_CONFIDENCE, MEDIUM_CONFIDENCE, LOW_CONFIDENCE, INSUFFICIENT_DATA, CONTRADICTORY_DATA, UNKNOWN_LAYOUT y OUTDATED_LAYOUT. Hipótesis de presentación 90–100 destacado, 75–89 con cautela, 50–74 alternativas, menos de 50 abstención. Son puntuaciones experimentales hasta calibrarlas. Distancias relativas de muy cerca a muy lejos o desconocida. Evitar metros o segundos inventados.

Coste candidato = distancia ponderada + retrocesos + incertidumbre + penalizaciones de preferencias. Restricciones duras primero. Evaluar Dijkstra para distancias y A* si hay heurística válida. Comparar rutas pequeñas con óptimo exacto y grandes con vecino más próximo más 2-opt. Revisar el límite de nueve objetivos del ensayo antes de extenderlo.

Modelo local previsto en SQLite. Personaje y liga tienen progreso por objetivo y recompensa. Versión y zona agrupan variantes, referencias, procedencia y validaciones. Una instancia pertenece a una sesión y contiene observaciones, coincidencias, recomendaciones, recorridos y pasos. Separar preferencias e historial del catálogo distribuido. Migraciones transaccionales, copia previa, recuperación tras caída, exportación y eliminación local.

## Rendimiento y validación

Referencia, un PC de juego de gama media con 32 GB. Metas por medir en Windows 11. RAM ≤200 MB en reposo y ≤350 MB analizando, CPU media en reposo <1 %, análisis P95 ≤500 ms, zona ≤1 s, F8 ≤150 ms, inicio ≤3 s, pérdida media de FPS <1 %. Medir también mínimos del 1 %, tiempos de fotograma, VRAM y coste del compositor. Comparar juego solo, reposo, panel compacto, F8, análisis manual y convivencia con otros overlays.

Windows 11, Steam y standalone, modo ventana y sin bordes, ES/EN, 1080p, 1440p y DPI variable primero. Después 4K, ultrawide y varios monitores. Pantalla exclusiva en investigación. macOS requiere ensayos separados de interfaz, permisos, logs, foco y distribución. No asumir disponibilidad del cliente nativo.

Piloto candidato con Grelwood, Clearfell, The Red Vale, Grim Tangle y Cemetery of the Eternals. Confirmar versiones y diversidad. Reservar al menos diez instancias independientes por zona para evaluación. Separar desarrollo y evaluación por instancia completa. Anotar entrada, salida, exploración parcial, escala, idioma, resolución, versión y dirección correcta. Incluir desconocidos, simetrías y contradicciones. Comparar tiempos con y sin asistente alternando el orden.

Medir identificación de zona ≥99 % en registros compatibles, acierto direccional alto ≥85 %, cobertura ≥70 %, tiempo de exploración −20 %, cero críticas omitidas del catálogo validado y cero falsas confirmaciones en aceptación. Informar denominadores e intervalos por zona y resolución. Cincuenta instancias solo sirven para viabilidad. No extrapolar el resultado sintético.

## Entrega incremental

| Hito | Evidencia para pasar |
|---|---|
| 0.1 Investigación | Fuentes y licencias revisadas, hipótesis probadas, datos reales y decisión de viabilidad |
| 0.2 Aplicación | Ventana nativa, F8, foco, zona y perfiles validados en Windows |
| 0.3 Explorador | Cinco zonas, categorías y progreso real |
| 0.4 Cartografía | Selección de patrones y orientación manual propia |
| 0.5 MVP | Recorridos multidestino útiles sin captura |
| 0.6 Visión experimental | Solo tras revisión de normas, evaluación de geometría sobre instancias reservadas |
| 0.7 Memoria | Contradicciones, consenso, referencias y reinicio |
| 0.8 Evaluación | Métricas de campo y regresiones reproducibles |
| 0.9 Cobertura | Campaña ampliada, localización, actualizaciones y accesibilidad |
| 1.0 Distribución | Instalador, créditos, licencia, privacidad, soporte, pruebas nativas y recuperación |

Estimación heredada de 114–228 h para cinco zonas avanzadas, pendiente de revisar con datos reales. Los mayores riesgos son variabilidad cartográfica, visibilidad parcial, cambios de parche, normativa y coste de mantener el catálogo. Conservar siempre el modo manual y retirar recomendaciones dudosas. No cerrar un hito sin pruebas de errores, regresión, rendimiento, privacidad, entorno objetivo, documentación y evidencia en bitácora.
