# Hoja de ruta viva a 1.0 · EN DESARROLLO

**22-12-2026 · [Candidato local v6.4](motor-v64.md).** Avance de 0.4, 0.6 y 0.8. Comparación de formas, control de retrocesos y giro corto verificado. La prioridad en campo es medir por separado disponibilidad, paso practicable, elección correcta de ramal y primer giro posterior. Los hitos siguen abiertos.

16-12-2026 · La entrega es una aplicación de escritorio para jugar toda la campaña de PoE 2. Windows 11 es prioritario. macOS exige validación nativa propia. La interfaz web compartida sirve de demostrador y de banco de pruebas. Alpha.3 identifica la iteración, ningún hito está aceptado. Ver [PRD](PRD.md), [matriz de riesgos](../tests/MATRIZ.md) y [relevo](../HANDOFF.md).

| Hito | Situación | Depende de | Evidencia exigida para aceptar |
|---|---|---|---|
| 0.1 Investigación | Parcial. 331 archivos, 80 grupos, tres series estudiadas en detalle y muestras de diseño | Parche e instancias reservadas | Revisar fuentes y licencias, contrastar hipótesis y documentar decisión de viabilidad con datos |
| 0.2 Aplicación | Parcial. Ventana, F8 local, mensaje de menú I–VI y perfiles en este PC. Fijación y cambio al Cementerio observados en partida. Visor pasivo probado fuera de pantalla | 0.1, cliente, foco | Registro ES/EN, portal, vuelta, recuperación, DPI, F8 global sin interferencia y persistencia de personajes en Windows |
| 0.3 Explorador | Parcial. Grafo editorial del acto I | 0.2 y catálogo contrastado | Cinco zonas recorridas, categorías y permanentes verificados, cero omisiones críticas o confirmaciones falsas |
| 0.4 Cartografía | Parcial. Atlas manual, brújula en la guía y esquema exterior del Cementerio | 0.3 e instancias de diseño | Variantes SVG propias, elección y orientación manual, descarte y abstención comprobados |
| 0.5 MVP | Parcial. Rutas simuladas | 0.3–0.4 | Multidestino útil sin capturas, costes y requisitos contrastados con recorridos y observación humana |
| 0.6 Visión | [F9 local](vision-puntual.md) experimental con autorización del jugador. Primer ensayo en partida sin rumbo. Fallo de v2 en la Tumba entera. v3 falló en el cruce de la Tumba. v5 resuelve ese primer tramo en laboratorio. Falta contraste ciego. Sin autorización de distribución | 0.5 para aceptación y revisión de admisibilidad antes de distribuir | Solo si procede, análisis puntual consentido con geometría independiente, descarte, privacidad y P95. Mantener alternativa manual |
| 0.7 Memoria | Parcial. Referencias en Vastiri y recuperación del origen por muros en laboratorio | 0.4–0.5, evidencia manual disponible | Contradicciones, reinicio, pistas reversibles, primer tramo compartido y conservación de recompensas con pruebas de campo |
| 0.8 Evaluación | Pendiente | 0.5 y 0.7, instrumentación y muestra reservada | Reproducir regresiones, medir precisión, cobertura, utilidad y rendimiento según PRD. Separar versión manual y experimento si lo hay |
| 0.9 Cobertura | Pendiente salvo piloto | Inventario por versión, RF-002/020 y 0.8 | Todos los actos, enlaces entre ellos, ES/EN, actualizaciones reversibles, parches, accesibilidad y regresiones por acto |
| 1.0 Distribución | Pendiente | Hitos anteriores, decisión documentada sobre 0.6 y autorización de entrega | Instalación, actualización y recuperación probadas, créditos, soporte, privacidad, licencias y pruebas nativas en sistemas anunciados |

## Prioridad de producto · Orientarse en el primer cruce

La [brújula](brujula.md) precede ahora a la ampliación de contenido. Mantener el contrato de los diez hitos. Ninguna prueba con una imagen ya elegida habilita captura, acredita utilidad en partida ni cierra el MVP manual.

**Revisión del 22-12-2026.** La v5 sigue ofreciendo poca ayuda en partida según el jugador. [Análisis de Villafrey, visor y F9](analisis-overlay.md). Primer cambio propuesto, mostrar el esquema desde la entrada y conservar la misma indicación vigente en micro, compacta y normal, con el permiso de lectura separado de la presentación. Verificar el foco y el recorte por escala de Windows. Mantener independiente la evaluación del acierto en el primer cruce. Portapapeles, susurros y tasación quedan fuera de este bloque.

1. RF-001, 006, 007, 008 y 018. La v5 comparte la búsqueda de tramos entre 38 escenas. Comparar [orientación antes del primer cruce y continuidad](../tests/last-user/README.md#evaluación-independiente-de-la-brújula) en instancias reservadas. Reproducir la pérdida de rumbo de la décima posición con contornos que se amplían al avanzar. Si se repite por familia, corregir el cálculo común antes de añadir reglas por zona. Conservar la escena consentida y comprobar posición, entrada, contorno parcial y primer tramo sin pedir una dirección al jugador. El ensayo del Cementerio tiene tres alineaciones de una misma visita y ningún recorrido independiente. Verificar otra instancia y escala. Ante una escena desconocida o un paso incompatible retirar el rumbo.
2. RF-009, 011–014. [Rueda y retorno](brujula.md#rueda-del-mausoleo-y-retorno) probados con imágenes de una visita posterior al jefe. Comparar la rueda del Mausoleo y un recorrido lateral **antes** de descubrir la sala. Preparar esquemas propios, contraste de orientación, caso ambiguo y recuperación ante contradicción. Comprobar qué primer giro comparten las variantes. Evaluar por separado anticipación y camino a un marcador ya visible.
3. RF-005, 015–017. Repetir con tres propuestas, comprobar prioridades y advertencia de salida. Verificar el visor pasivo en el juego y la vuelta a los controles. El ensayo Win32 ya distingue la ventana inferior del visor. Al jugador le corresponde decidir si resulta útil mientras juega. Comprobar el modo F9 solo por decisión del jugador y mantener la vía manual operativa.
4. Si el primer tramo supera el contraste, extender por familias de referencias, con procedencia y parche. Medir cobertura y errores por acto. Aceptar la campaña completa solo al cumplir el inventario y los criterios de 0.9.

## Extensión a toda la campaña

- Acto I parcial. 16 zonas, 23 objetivos, cinco permanentes, 12 referencias en cinco zonas y rumbos hacia salidas en tres. Los cinco mapas con pistas difieren de los cinco candidatos del PRD. Acordar la muestra antes de medir. No extrapolar al resto del acto.
- El [Atlas](patrones.md) cubre I–VI con 7, 5, 4, 4, 5 y 5 fichas. Hay hipótesis direccionales en Mausoleo, granjas, Vastiri, Ciénaga, Ruinas e Isla del clan. V y VI tienen decisiones de ruta sin flecha. Las escenas ES/EN de estas zonas y sus conexiones internas tienen pruebas sintéticas. Pendientes el inventario por parche, enlaces entre actos, lectura real y progreso II–VI. Las series p de Act Decoder quedan en investigación.
- Próximo bloque local, contrastar la rueda y las alternativas laterales con observaciones previas a la decisión, verificar en partida la reconexión al reiniciar sin abrir el selector. Comparar después las referencias en Valle de los titanes y Ruinas de la jungla. No conceder recompensas por observar un rótulo.
- Antes de duplicar código, separar catálogo y progreso con identificadores estables, migración de la alfa y copia recuperable. Verificar cada cambio con nombres ES/EN, enlaces de ida y vuelta, puertas, desvíos, recompensas, fin de acto y selección manual. Probar también el retorno a un acto anterior con otro personaje. Repetir campo por parche sin mezclar instancias.
- Reservar al menos diez instancias por zona de evaluación, sin reutilizar las de diseño. Registrar denominadores e intervalos. Objetivos del PRD de identificación ≥99 %, rumbo de confianza alta ≥85 %, cobertura ≥70 % y reducción de tiempo ≥20 %. Cincuenta instancias solo orientan viabilidad.
- Comparar juego solo, normal, compacto y F8 en intervalos iguales alternados, al menos tres veces. Medir inicio ≤3 s, F8 ≤150 ms, zona ≤1 s, CPU en reposo <1 %, RAM ≤200 MB y pérdida media de FPS <1 %. Separar build debug de optimizada. Anotar 1 % bajo, tiempos de fotograma y VRAM. Si el ruido impide decidir, mantener abierto.

**Control previo de 0.5 y 0.8.** [Pruebas de sectores, giros y estabilidad](brujula.md#estabilidad-de-la-proyección) superadas en banco local. Falta contrastar la transitabilidad del primer paso con el jugador y medir cobertura por instancia. La repetición de una imagen no amplía la muestra independiente.

## Entregas por PR

1. Correcciones de progreso, selector y preferencias con sus regresiones. Segundo bloque de pruebas de integración y escritorio, documentación y matriz. Revisión local antes de publicar.
2. Tras completar el simulador automático, validar en partida en el sobremesa y aislar cada defecto con su prueba. Prioridad a falsas confirmaciones, pérdida de progreso, interferencia y flechas incorrectas.
3. Preparar catálogo versionado y migraciones tras contrastar el piloto, después entregas independientes por acto. Mantener la app operativa offline y sin IA en ejecución.
4. En futuras entregas autorizadas, revisar el diff contra main, consumo y disponibilidad gratuita de Actions antes de activar la matriz. Revisar resultados por sistema y autorizar el merge por separado. Una compilación ARM64 no prueba la experiencia en Mac. Pages sirve exclusivamente el demostrador. Confirmar fuente de publicación y verificar recursos tras un despliegue autorizado. No incluir ejecutables, registros ni datos locales en Pages.
