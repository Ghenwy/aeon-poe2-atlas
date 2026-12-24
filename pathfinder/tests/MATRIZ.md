# Matriz de riesgos · campaña completa

## 24-12-2026 · v6.5 local

| Riesgo | Comprobación | Límite |
|---|---|---|
| El mapa del mundo borra la zona, F9 o los altares | Reproducido en v6.4. PASA en Rust, Chromium y WebView2. 229 de 229 cambios de zona correctos en un registro real | Un solo registro, en español |
| Se marca un paso sin prueba o por el chat | PASA con chat, susurros, muestra inicial de otro personaje y pasos descartados por el jugador | En directo se atribuye al perfil activo. Actos III a VI con pocas zonas de paso obligado |
| La flecha elige mal el ramal | FALLA. [Medición](../docs/motor-v64.md#contraste-del-24-12-2026) | Simulación con lectura perfecta del mapa |

## 22-12-2026 · [v6.4 local](../docs/motor-v64.md)

| Riesgo | Comprobación | Límite |
|---|---|---|
| Retroceso | Cruce sintético con cuatro orientaciones, dos sentidos, cambio de zona, caducidad y regreso explícito | Falta una partida con decisiones observadas |
| Muro o esquina recortada | 13 tramos y 26 bloqueos, ocho controles adicionales de esquina | Una pared ausente de la máscara puede pasar inadvertida |
| Patrón invertido | Prueba por exclusión con giro, reflejo y pérdida de tinta | Datos de diseño relacionados, sin inferir acierto de juego |

## 22-12-2026 · [v6.3 local](../docs/v6.md#evidencia-y-límites)

| Riesgo | Resultado local | Pendiente |
|---|---|---|
| El panel exige minimizar o duplica la lectura | PASA en Chromium con puente simulado y tres anchuras. Cancelar, redimensionar, parar, abrir ajustes y cambiar de zona no disparan una lectura | F9 físico con el panel y el cliente de Windows visibles |
| La ventana de AEON se confunde con un pasillo | PASA en mapas de bits privados con recorte, coordenadas negativas y máscara de exclusión. Mina y Cantera mantienen o retiran la previsión según el lado cubierto | Escala, superposición de capas y movimiento real de ventanas |
| Se adelanta una diagonal a través de una esquina | PASA el control de esquina recta, el de cruce dividido, el de inversión y las rotaciones. Cinco de 16 lecturas proponen al menos un giro posterior | Validar primer giro y continuación en instancias sin usar para ajustar el motor |
| Se confunde una mancha de color con la cruz | PASA en 15 de 16 alteraciones de doble punta y se rechazan 32 alteraciones sin centro. Las 16 cruces originales ya se detectaban | Confirmar la disponibilidad real y medir falsos positivos en otras escalas |

## 22-12-2026 · [v6.2.1 local](../docs/v6.md#evidencia-y-límites)

| Riesgo | Resultado local | Pendiente |
|---|---|---|
| Una sugerencia del esquema se confunde con un paso visto en TAB | PASA. 125 zonas, tres anchos, aguja vacía al entrar. La lectura requiere activación expresa | Orientación útil antes del primer cruce en instancias reservadas |
| Se pierde la cruz o se exige siempre el transportador | FALLA en campo en v6.1 según el jugador. PASA en la repetición de v6.2.1 con cruz desplazada y cuatro controles. En regreso se exige el icono medido | No se conservaron las 33 lecturas anteriores. Probar en partida otra vez cuando surja la ocasión |
| El recodo queda sin rumbo o atraviesa el borde | PASA en dos posiciones de una muestra de la Mina con cinco vetos en cada una. La Tumba conserva el veto de la décima posición | Ampliación del contorno con el desplazamiento real y contraste del siguiente giro |
| Vista pasiva toma el foco o el panel solicita otra lectura | PASA en Win32 aislado y puente simulado. Tres tamaños, cambio de escena, vuelta al panel y caducidad | DPI, otros visores, F8/F9 físicos, renderizador, macOS |

## Historial anterior

15-12-2026 · 0.1.0-alpha.3 · base e856305 y candidato local de [bitácora](../bitacora.md). Resultado solo del escenario indicado. La columna final mantiene abierta la aceptación del RF. [Contrato](../docs/PRD.md) y [ejecución](README.md).

U = Node en Windows 11 (ficheros *.test.js). I = integración replay.py con Rust y Chromium. R = regression/campaign.py. F = funcional guide_smoke.py o browser_smoke.py en Chromium. E = e2e/windows.py en Windows 11 x64 debug. L = Last User en partida. Evidencia por proceso salvo indicación.

| RF | Riesgo y acción | Oráculo | Suite, entorno y evidencia | Resultado | Próxima condición |
|---|---|---|---|---|---|
| 001 | Interpretar chat o historial previo como escena | Inicio en orilla, caza dos veces, Villafrey, desconocida sin ruta, enredo. Siempre 0/5 | I + Rust log.rs + E selector.py | PASA | Reinicio en partida, rotación, portal, ciudad, refugio y retorno ES/EN |
| 002 | Catálogo roto o nombres ambiguos | 16 zonas ES/EN accesibles, 23 claves y enlaces válidos | U campaign | PASA | Externalizar, versionar cada dato y validar cada acto |
| 003 | Omitir espíritu al iniciar | Tres filas, altares antes del cráneo | U campaign + F guía | PASA | Clasificar variables y verificar contenido real |
| 004 | Otra ventana o perfil incompatible borra progreso | Tras cambio obsoleto sigue 1/5, copia ilegible intacta | R stale_tab e incompatible_progress, E reinicio | PASA | Migración, caída y escrituras concurrentes reales |
| 005 | Guardar opciones inactivas o canceladas | F8 local, cancelar conserva prioridad, aplicar cambia filas, restablecer devuelve tres | E + R disabled_preferences | PASA | Foco global, DPI, transparencia y conflictos en partida |
| 006 | Desvío pierde destino | Rey de las nieblas sigue seleccionado hasta valle rojo y árbol | F guía | PASA | Retorno a puntos conocidos y portales |
| 007 | Orden engañoso en empate | Dos locales, cuervo antes de ritual | U campaign + E | PASA | Calibrar proximidad y confianza en mapa |
| 008 | Mostrar flecha inaplicable | Inferior da N al cementerio, Ervig retira flecha | F guía | PASA | Pantalla real, antigüedad y llegada |
| 009 | Giro altera modelo | Ocho orientaciones, zoom y reflejo del vado sin mutar origen | U patterns + F laboratorio | PASA | Variantes propias, desplazamiento y descarte reales |
| 010 | Captura indebida o repetida | F9 local optativo. Una lectura máxima, recorte, descarte, cancelación y negativa | Rust, Node y WebView2 aislado | PARCIAL | Prueba del jugador con cliente en primer plano y evaluación independiente. Distribución bloqueada |
| 011 | Descartar hipótesis irreversiblemente | Contradicción sin flecha, limpiar devuelve ocho | F laboratorio | PASA | Acumular evidencias débiles por visita real |
| 012 | Inventar dirección ante ambigüedad | Puente S sin flecha, río E solo con dos candidatos y flecha E | U patterns + F laboratorio | PASA | Instancias reservadas y desconocidos |
| 013 | Pista sin referente | Identifica cementerio y explica salida distinta | F guía | PASA | Explicitar invalidación para cada referencia |
| 014 | Pista siguiente inútil | Medir reducción de candidatos y utilidad percibida | L en campaña | NO EJECUTADA | Definir discriminantes tras cartografía |
| 015 | Saltar una puerta | Asinia, Draven y Lachlann antes de caza, sin premio automático | U campaign | PASA | Secuencias reales, orden alterno y costes de regreso |
| 016 | Ocultar permanentes sin filtros | Aviso incluye espíritu y pasivas, volver no cambia estado | R exit_without_filters | PASA | Probar todos los accesos y la transición entre actos |
| 017 | Consulta anterior invade otro personaje | Duelista en caza a 0/5, sin sondeo tardío y Bruja conserva 1/5 | R pending_web_read y late_selection con IPC simulado + E | PASA | Interrumpir selección nativa, clase y liga independientes |
| 018 | Conservar pista tras escena desconocida | Se retiran flecha y rutas, manual restaura controles y conserva 1/5 | R unknown_scene_then_manual + F guía | PASA | Vuelta a instancia ambigua del mismo nombre |
| 019 | Contar ausencia como acierto o fingir guardado | Separar parche, sin alias, deshacer, impedir doble alta y avisar al fallar | U field + F guía + R field_storage_failure | PASA | Muestreo independiente y cambios de esquema |
| 020 | Activar actualizaciones dañadas | Rechazo de paquete alterado, reversión sin perder progreso | Integración de catálogo pendiente | BLOQUEADA | Esquema externo, integridad, copia y reversión |

## Brújula y primer cruce real · 16-12-2026

| RF | Entrada | Resultado y entorno | Falta |
|---|---|---|---|
| 001, 005 | Sesión real con la revisión anterior 8a0ef03 | L, el jugador confirma zona inicial sin precisar nombre, un paso al Cementerio y visibilidad al volver al juego | Reconexión, portal, foco al interactuar, tiempo y variación por parche |
| 008, 012 | Rueda del Mausoleo, ocho posiciones de entrada con paso abierto y un cierre | PASA atlas.py, Chromium y WebView2 oculto. Ocho rumbos esperados y retirada ante bloqueo. La versión anterior carecía del selector | Calibración isométrica y acierto real |
| 006, 018 | Atlas de otra zona, conexiones abiertas, proyección en granjas y reinicio | PASA atlas.py. Sin traslado a otro mapa ni doble indicador | Cambio de instancia sin señal de escena |
| 001, 011, 018 | Tumba, Cementerio, Mausoleo con ↗, Vastiri con salida NE y borde NO | PASA live.py. Escenas sintéticas, flecha retirada, sin nueva propuesta ante desacuerdo y contador 0/5 | Contrastar instancias independientes |

## Evidencia incremental del Atlas · 16-12-2026

| RF | Escenario | Resultado local | Pendiente |
|---|---|---|---|
| 002, 020 | Inventario, referencias y enumeración de estados por zona | PASA Node, 331 referencias verificadas y 14 fichas consultables | Parche, integridad del futuro paquete y migración |
| 008, 011–014 | Rueda con entrada SO y paso abierto sugiere NE. Al cerrar el paso no hay flecha. Vastiri exige dos referencias compatibles | PASA Node, Chromium y WebView2 oculto | Rumbo verdadero y utilidad de cada pista antes de revelar el mapa |
| 009, 018 | Cementerio con control aislado, acceso rotulado, esquema y descarte | PASA en prueba de interfaz, sin flecha automática | Variantes y reentradas reales |
| 004, 017 | Consultar I–VI, cerrar, recargar y cambiar a Duelista | PASA en ambas interfaces, almacenamiento intacto | Uso prolongado en partida |

## Arranque y ampliación I–VI · 16-12-2026

| RF | Esperado | Resultado local | Pendiente |
|---|---|---|---|
| 001, 018 | La primera conexión autorizada recupera una escena completa. El siguiente inicio reconecta. Olvidar desactiva la lectura | PASA Rust, puente y live.py con instalación ficticia. Se ignoran fragmentos, chat y archivo antiguo. Escena desconocida sin ruta | Portal y reentrada en una partida real, historial reciente de otro personaje, formatos por parche |
| 004, 005 | Fijación inicial activada y elección persistente | PASA estilo nativo WS_EX_TOPMOST en tres procesos ocultos. PASA contador intacto | Uso real con ventana sin bordes y foco al interactuar. No se ensayó F8 global |
| 002, 008, 015 | 30 nombres ES/EN, rechazo de duplicados, 126 pares de conexión, laúd interrumpe el rumbo | PASA Node, consulta en Chromium y WebView2. Seis actos con eventos sintéticos | Completar aristas, puertas, actos y calibración con evidencia independiente |

## Brújula sobre un mapa parcial · 16-12-2026

[Reproducción](README.md) · [Resultados de cada imagen](../docs/brujula.md). PASA se refiere a la conducta de la interfaz o del cálculo en el caso indicado. El corte inicial no incluye captura. Ver el ensayo separado de F9 al final.

| RF | Riesgo y prueba | Resultado | Pendiente |
|---|---|---|---|
| 001, 008 | Aceptar cualquier imagen. Cinco PNG de diseño, dos sin TAB, cabecera inválida, interior con exterior activo, cruz duplicada | PASA Node, Chromium y WebView2. Se rechazan los casos incompatibles | Idiomas, interfaz, muestras sin entrada visible y escalas no usadas para ajustar |
| 006–008 | Al dirigir a Draven dejar la flecha de Asinia. Sugerir atravesar una esquina o pared | PASA. El acceso dudoso queda sin rumbo. Las rejillas sintéticas fuerzan rodeo o abstención. «Aquí» junto a la Tumba | Comprobar el primer paso transitable y la llegada en el juego |
| 011, 012, 018 | Dar por válida otra forma, forzar rumbo ante discrepancia o heredar la visita | PASA. Tres alineaciones de una misma visita frente a traslaciones de control. Una forma sintética incompatible veta el giro. Nueva escena del mismo nombre o desconocida y Quitar borran la referencia | Segunda instancia de la misma zona, giros, reflejos, escala, consenso entre variantes |
| 014 | Confundir una frontera con un objetivo | PASA. Dos salidas de exploración del exterior sin nombre de tumba | Medir ganancia y errores de exploración antes de revelar las puertas |
| 004, 017 | Alterar el diario o trasladar la flecha de personaje | PASA. Almacenamiento sin cambios por el análisis, contador 0/5 y retirada al cambiar de perfil | Uso de larga duración |
| 005, 008, 010 | Brújula útil durante una partida y sin perder foco. Activación única de análisis visual | NO EJECUTADA en partida. Ensayo PNG sin lectura de pantalla | Revisar normativa y arquitectura, escala, acceso y costes antes de decidir |

## Primer paso · 16-12-2026

| RF | Riesgo y prueba | Resultado | Pendiente |
|---|---|---|---|
| 008 | Empate por orden de visita, puerta cercana, obstáculo al redondear. Barrido en suelo libre y ocho desvíos | PASA Node. 360/360 a 250 px y 11 520/11 520 a radios de 21 a 120 px. Pruebas independientes del cálculo del sector | Primer giro observado por el jugador |
| 008, 010 | Inestabilidad de proyección o brillo. Repetir imágenes sin escribir archivos | PASA Chromium. 85/85 traslaciones y 105/105 niveles, incluidos 30 negativos. Núcleo de cálculo P95 184 ms, máximo 234 ms en 165 ejecuciones con las cinco vistas de diseño | Variantes independientes, resolución, gamma, tiempos completos en Windows y coste durante el juego |

## Rueda y regreso · 16-12-2026

| RF | Riesgo y prueba | Resultado | Pendiente |
|---|---|---|---|
| 008, 010, 013, 014 | Confundir pilares con rueda, salida con giro o falta de título con otra zona | PASA Node en 24 proyecciones y controles de geometría, Chromium y WebView2 en los dos recortes de una sola visita de diseño. ← hacia la salida SO en la segunda vista. En Chromium se repite ocultando el desenlace | Repetir a ciegas antes de Draven y contrastar el desvío lateral. Sin evaluación independiente |
| 004, 015, 018 | El portal completa un paso o traslada un rumbo a otro perfil | PASA sin cambios de progreso por análisis. La confirmación explícita de un fragmento orienta hacia el otro. Cambio de personaje y título contradictorio borran la flecha | Otras instancias y portal usado en el cliente |
| 008, 012 | Cuatro rejillas aceptan un falso atajo por el exterior | Detectado en diseño. Añadida exclusión del exterior. Se retira el rumbo a la entrada, se conserva ← al portal. Sin consenso de variantes probado | Huecos en paredes interiores, distancias, otras escalas y geometrías |

## Visor pasivo · 16-12-2026

| RF | Riesgo y prueba | Resultado | Pendiente |
|---|---|---|---|
| 005, 008 | Interceptar el ratón o el foco con Solo brújula | PASA WebView2 y consulta de destino Win32 fuera de pantalla en ventanas de prueba. Control negativo con y sin transparencia, sin inyección de eventos | Minimización, restauración por barra y F8 global, foco y clics con el juego. DPI variable y macOS |
| 005, 008, 018 | Error de registro, sesión cruzada o rumbo antiguo | PASA Chromium con rechazo simulado de F8 y dos sesiones. WebView2 retira el giro tras 30 s simulados o cambio de zona. Segundo visor se cierra con la guía | Atajo global real con otro programa, tiempo de reacción con la ventana minimizada y utilidad de la caducidad |

## Ensayo local de F9 · 16-12-2026

| RF | Riesgo y prueba | Resultado | Pendiente |
|---|---|---|---|
| 005, 010 | Pulsación mantenida, repetida, sustituida, retrasada, revocada o sin permiso | PASA Rust con reloj de prueba. WebView2 de ensayo rechaza activación y petición directa. El puente simulado respeta cancelar, fallo y retorno | Reserva y liberación física de F9, foco real y colisión en cliente |
| 008, 010 | Filtración de píxeles o rumbo sin observación | PASA transferencia GDI entre dos superficies de memoria, exclusión, máscara, descarte también ante excepción e imagen negra sin reintento | GPU real, HDR, área visible, encuadre del chat según configuración y coste completo |
| 008, 010, 012, 018 | La exclusión borra parte del portal en la segunda vista. Comparación de rótulos incompletos y cambio de zona | PASA reproducción del adaptador de Rust y Chromium en 7 vistas de diseño y 2 negativas. Mismos giros y abstenciones para los destinos probados. Un resultado retrasado se elimina | La prueba no mide precisión poblacional ni el trayecto real. Otros interiores, escalas e instancias nuevas |
| 010, 020 | Activar la vía de ensayo en un paquete habitual | PASA preparación sin F9 en web y escritorio habitual. Edición experimental con característica de Cargo separada | Revisar paquetes y permisos antes de cualquier distribución |

| 007, 010, 012 | Falta la entrada en una observación posterior. Riesgo de aceptar un pasillo similar o arrastrar una puerta | PASA Node en geometrías trasladadas, reflejadas, repetidas y ampliadas. Cuatro pares compatibles y 17 rechazos al ocultar referencias en los datos de diseño. Se conserva solo la referencia medida | Otras instancias, oclusiones, escala y zoom de juego |

| 005, 008, 010 | F9 parece no responder en partida. F8 tampoco fue útil | FALLA 0358a21 en el Cementerio. Visor y zona visibles. El rótulo junto al estado permite inferir rechazo por señal insuficiente. PASA v2 en memoria con posición desplazada, control de solapamientos, contador y motivos diferenciados | F9 v2 en la partida, confirmar visor, flecha, tiempo, movimiento y retorno. Aislar F8 |
| 007, 010, 012 | Rótulo de punto de control tapa la puerta | PASA detección de cuatro marcas en recortes colocados en 2560 × 1440. Dos primeros giros y dos abstenciones por falta de consenso. Cuatro rechazos al retirar la banda, filtro y caso sintético con partes ausentes | Precisión y seguridad del primer paso en instancias reservadas |

| 005, 008, 012 | F8 sin respuesta fuera del acto I y riesgo de confundir la posición de una puerta con el giro inicial | PASA WebView2 oculto con el mensaje interno de menú en siete escenas conocidas y una desconocida. Chromium comprueba la marca NO sin aguja y su expiración | Comprobar tecla física, colisiones y restauración en juego. Legibilidad de marca frente a ruta |

## F9 · Exploración en seis actos y regreso al transportador

| RF | Riesgo y prueba | Resultado | Pendiente |
|---|---|---|---|
| 006, 008, 010, 012 | Regreso a un texto, una dirección arbitraria o una escena distinta | PASA ocho sectores en tres posiciones, exclusiones, etiquetas sin símbolos, activación voluntaria, seis escenas sintéticas, cambio de visita y progreso intacto | Comprobar el primer tramo en juego y las escalas no representadas |
| 008, 010, 018 | Contrastar lectura, foco y utilidad durante el recorrido | FALLA v2 en la Tumba entera según el jugador. Hubo detección de zona y pulsaciones, rechazo de foco en el Cementerio y fallos de alineación en la Tumba. La v2 no planificaba avanzar dentro de la Tumba hacia Asinia | Contrastar con la siguiente versión y usar una prueba reservada |
| 006, 007, 008, 012 | Interior con botín ante los rótulos y Asinia pendiente | PASA v3 en dos vistas de diseño, 14 vetos, ocho sectores por tres desplazamientos y reinicio tras desalineación. PASA el rechazo si falla una rejilla | FALLA la utilidad en una vista más extensa de la Tumba con F9 ×19. Falta navegar entre cruces y validar en partida |

## 16-12-2026 · Primer giro y continuidad en v5

| Requisitos | Comprobación | Resultado | Pendiente |
|---|---|---|---|
| RF-006, 008 y 012 | 38 escenas, 232 solicitudes sintéticas de principio, continuidad, ambigüedad y bloqueo. Visor y motor | PASA en Chromium | Utilidad antes del cruce en otras instancias |
| RF-009 y 011 | Cruce de la Tumba, una posición observada, nueve proyectadas y cuatro negativas. Misma geometría en cuatro orientaciones sintéticas | PASA en banco. En la décima posición se retira la orientación | Nuevos contornos durante el desplazamiento real |
| RF-010 y 018 | Un permiso, descarte, foco, caducidad y perfil de prueba aislado. P95 parcial del cruce 136,6 ms | PARCIAL | Latencia completa, exclusión de interferencias, condiciones y decisión de distribución |
| RF-007, 013 y 014 | Separar exploración, puerta y elección del ramal | INCONCLUSO | [Revisión independiente](last-user/README.md#evaluación-independiente-de-la-brújula), cero instancias reservadas evaluadas |
