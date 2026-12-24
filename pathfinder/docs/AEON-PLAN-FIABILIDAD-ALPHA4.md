# AEON POE2 PathFinder · Fiabilidad de la brújula

**Plan de intervención y relevo para Codex Desktop · 16 de diciembre de 2026**  
**Rama de trabajo** · [fix/alpha4-fiabilidad-brujula](https://github.com/Ghenwy/aeon-poe2-pathfinder/tree/fix/alpha4-fiabilidad-brujula)  
**Base revisada** · [da3e196](https://github.com/Ghenwy/aeon-poe2-pathfinder/commit/da3e1968332658e22c2f4aa79f47167fa3b28f05) · [PR #1](https://github.com/Ghenwy/aeon-poe2-pathfinder/pull/1)  
**Estado** · En desarrollo. Alpha.4 es el nombre de la iteración propuesta. Este documento no certifica una versión ni ordena cambiar el versionado.

## 0. Encargo directo para Codex Desktop

Lee este documento entero y contrástalo con la rama, el entorno Windows y las pruebas disponibles antes de cambiar el producto. El jugador informa de fallos frecuentes. Averigua en qué fase se pierde la utilidad. Reconsidera incluso el diagnóstico de esta propuesta. Si encaja, aplícalo por incrementos. Si una idea falla, conserva las mejoras demostrables, explica el descarte y ejecuta la alternativa más sencilla respaldada por evidencia. No esperes una aprobación intermedia para cada tarea local reversible. No te quedes en la planificación.

**Primera pregunta de producto.** Cuando el jugador llega a un cruce sin haber descubierto la meta, ¿le aporta AEON una decisión correcta que todavía le sirve en ese momento? Distingue llegar al siguiente cruce, elegir un ramal y alcanzar el objetivo deseado. Se pueden acertar las dos primeras y fallar la tercera.

**Resultado mínimo de la sesión.** Entrega una reproducción verificable del mayor fallo que encuentres, una comparación antes/después si consigues corregirlo y un protocolo para la siguiente incógnita. Si el fallo no se reproduce, documenta las condiciones exactas ensayadas, reduce la incertidumbre con controles discriminantes y evita tocar umbrales a ciegas. Deja los experimentos fallidos fuera del comportamiento por defecto.

### Límites del encargo

- Windows 11 x64 primero. Conserva macOS, web y funcionamiento local. Sin costes adicionales. No activar servicios de pago, Actions manuales, despliegues, publicaciones, push, merge ni cambios de facturación por este documento. Trabaja localmente en la rama indicada. No cambies main ni gh-pages.
- Mantén el programa sin IA en ejecución. Sin automatizar el juego, enviar entradas, leer memoria, semillas, paquetes o datos ocultos. Sin captura de fondo ni portapapeles. El jugador controla PoE 2. La única observación experimental contemplada es la lectura local puntual ya autorizada, una por pulsación humana de F9 con TAB visible. Confirma su vigencia, la edición y las condiciones documentadas antes de usarla. Si hay dudas, trabaja con simulaciones y modo manual. Ninguna aprobación de GGG se presupone.
- Conserva F9 como variante experimental local. No distribuir el binario, el lector visual ni material de partida. Las capturas privadas preexistentes solo pueden usarse localmente con permiso. No pedir Client.txt, compartir rutas personales o registrar imágenes, conversaciones o identificadores. Mantén muestras y diagnósticos fuera de Git. No reutilices datos personales en pruebas públicas.
- Mantén Explorador predeterminado, tres propuestas, prioridad de espíritu, F8, perfiles separados, elección de destino y confirmación humana de recompensas. No convertir una visita, puerta, portal, derrota aparente o ausencia de marcador en progreso. No degradar la guía manual por mejorar el ensayo.
- Congela la ampliación de catálogo y el rediseño general mientras se aísla el problema. Excepciones justificadas si una referencia incorrecta o una etiqueta engañosa es precisamente el defecto. Evita introducir una dependencia o reescritura sin necesidad demostrada.

## 1. Foto inicial y calidad de la evidencia

En la revisión de GitHub pasaron [núcleo e interfaz](https://github.com/Ghenwy/aeon-poe2-pathfinder/actions/runs/49719354067), [escritorio](https://github.com/Ghenwy/aeon-poe2-pathfinder/actions/runs/49719354087) y [Pages](https://github.com/Ghenwy/aeon-poe2-pathfinder/actions/runs/49719354101). La entrega integra Atlas editorial en seis actos, visor independiente, panel, lectura de escenas, laboratorio geométrico y estrategia de pruebas. Tres zonas tienen tratamiento visual especializado en el ensayo F9. La cobertura de contenido, la detección de zona y la capacidad de guiar dentro de ella son métricas diferentes.

La [bitácora](../bitacora.md) recoge 89 pruebas Node, 10 de Rust de ensayo y 3 ordinarias, Chromium, registro ficticio, ocho regresiones de campaña y WebView2 aislado. La prueba sintética evalúa 38 escenas y 232 solicitudes. Reutiliza geometría entre escenas. No son 232 mapas independientes. CI prepara el adaptador simulado en Chromium. Una ejecución verde no confirma la lectura física de F9, la experiencia del visor durante el juego ni que la flecha alcance a Asinia.

| Revisión | Evidencia previa | Lo que sigue abierto |
|---|---|---|
| V1 | Falló en el Cementerio | Aislar el tipo de error antes de atribuirlo a la ruta |
| V2 | Contador y escena operativos, fallo en la Tumba de la consorte | Obtener orientación temprana útil |
| V3 | Se localizó al jugador pero seguía faltando un paso claro. La vista F9 ×19 mostraba terreno ya descubierto | El contador no permite clasificar las 18 pulsaciones anteriores |
| V4 | Ensayo del tramo común entre alternativas | Comportamiento al aparecer terreno nuevo |
| V5 | En la reconstrucción de diseño propone ↑ y después ↗. Sobre el mismo dibujo se obtuvo ↑ ↗ ↗ ↗ ↑ ↑ ↖ ↖ ↖ y abstención | Solo la posición inicial procedía del jugador. La décima tenía tres rejillas a favor de ↖ y una de ↑. Falta demostrar llegada al jefe y utilidad en otras instancias |

La reconstrucción utilizó una superficie aproximada de 2560 × 1440. El registro previo de 136,6 ms P95 en 20 repeticiones mide una parte del proceso. No incluye toda la adquisición, comunicación y presentación. No atribuyas el último informe de fallo a V5 hasta identificar qué ejecutable se probó. La referencia de campo permanece negativa y V5 sigue inconclusa.

Fuentes para leer en el clon, incluso si este documento se entrega suelto. Empieza por [AGENTS.md](../AGENTS.md), [PRD](PRD.md), [investigación](investigacion.md) y [bitácora](../bitacora.md). Continúa con [relevo](../HANDOFF.md), [diseño](brujula.md), [visión puntual](vision-puntual.md), [cartografía](fuentes-cartografia.md), [patrones](patrones.md), [estado](estado.md), [hoja de ruta](ROADMAP.md), [pruebas](../tests/README.md), [estrategia](../tests/TEST_STRATEGY.md), [matriz](../tests/MATRIZ.md) y [Last User](../tests/last-user/README.md). Contrasta también README, CHANGELOG, docs/escritorio.md y docs/prueba-windows.md. Si las notas históricas se contradicen, comprueba fecha, código, edición y evidencia antes de actuar. Usa New Wave 2.1.0 si está disponible según AGENTS.md, relevos secuenciales y máximo dos subagentes. Si falta, continúa en una sesión y registra el límite.

## 2. Diagnóstico de revisión que hay que intentar refutar

Los enlaces de código apuntan al corte revisado. Las líneas pueden moverse. Busca las funciones por nombre.

| Prioridad | Hallazgo o sospecha | Prueba decisiva |
|---|---|---|
| P0 | [once y visit](https://github.com/Ghenwy/aeon-poe2-pathfinder/blob/da3e196/src/tab-panel.js#L143-L193) distinguen Cementerio, Tumba y Mausoleo. Fuera del piloto, la consulta general usa frontera o transportador. El modo y la lista de objetivos no siempre llegan al cálculo | Misma geometría y posición, cambiar solo el objetivo. Si no hay evidencia diferenciadora, exigir una propuesta identificada como exploración o abstención. Si hay dos puertas identificadas, comprobar que el destino sí cambia la elección |
| P0 | [survey](https://github.com/Ghenwy/aeon-poe2-pathfinder/blob/da3e196/src/tab-route.js#L679-L725) es deliberadamente puntual. Fuera del piloto carece de continuidad de contorno entre lecturas | Dos observaciones compatibles, luego una ajena. Medir repetición de ramal y error por arrastrar memoria. Decidir si recordar algo ayuda realmente |
| P0 | [render](https://github.com/Ghenwy/aeon-poe2-pathfinder/blob/da3e196/src/guide.js#L160-L185) invoca visit y este llama a clear, que por defecto borra previous. Puede perderse una referencia válida al repintar. El reinicio podría ser correcto si cambia la intención o visita | Reproducir con el panel real, una referencia y un repintado inocuo. Comparar con cambio de objetivo, perfil e instancia. No declarar bug solo por leer el código |
| P0 | El paso común de [junction y advance](https://github.com/Ghenwy/aeon-poe2-pathfinder/blob/da3e196/src/tab-route.js#L551-L582) puede permitir acercarse al cruce sin distinguir el ramal correcto | Mostrar partes progresivas de mapas distintos y comparar la primera decisión antes de revelar la meta con la ruta real posterior |
| P1 | Los vetos entre rejillas pueden producir silencios excesivos. Una discrepancia también puede indicar un muro real | Mantener el décimo punto como control. Comparar bloqueo, incertidumbre y falta de referencia. Prohibido sustituir consenso por mayoría sin evidencia independiente |
| P1 | El HUD puede ocultar el sentido de una indicación, conservarla demasiado tiempo o confundir giro próximo y actual | Reproducir el ciclo de solicitud, respuesta, cambio de escena, rechazo y caducidad en src/hud.js y src/play.js. Comprobar qué entiende una persona antes de modificar el diseño |

**Hipótesis alternativas que deben quedar abiertas.** Versión equivocada, captura incompleta, idioma, zoom, escala DPI, selección de ventana, máscara, detección de cruz, escena no reconocida, alineación, mapa anterior, perfil, objetivo, orden de respuestas o demora del visor. Identificar dónde se produce el primer resultado incorrecto. Si la cruz no está bien situada, corregir la entrada antes de optimizar el algoritmo de caminos.

## 3. Fase A · Asegurar la rama y reconstruir la línea base

### A1. Trabajo seguro

Inspecciona la copia ya existente. Si falta, clona el repositorio oficial en una ruta nueva. Abre PowerShell desde su raíz. Verifica primero el origen sin exponer tokens. Conserva cualquier cambio local y las carpetas privadas ignoradas. Nunca uses reset destructivo, clean, force, borrado de muestras ni stash automático.

```powershell
git status --short --branch
git worktree list
git fetch origin main fix/alpha4-fiabilidad-brujula
git branch -avv
git rev-parse origin/main
git rev-parse origin/fix/alpha4-fiabilidad-brujula
git log -5 --oneline origin/fix/alpha4-fiabilidad-brujula
git diff --stat origin/main...origin/fix/alpha4-fiabilidad-brujula
```

Si la rama no existe en local y el árbol está limpio, usa `git switch --track origin/fix/alpha4-fiabilidad-brujula`. Si ya existe, comprueba su divergencia y usa `git switch fix/alpha4-fiabilidad-brujula` cuando sea seguro. Si hay trabajo local previo crea un worktree separado en una ruta libre, por ejemplo `git worktree add --track -b fix/alpha4-fiabilidad-brujula ../aeon-alpha4 origin/fix/alpha4-fiabilidad-brujula` solo si esa rama local aún no existe. Respeta cualquier worktree que ya la tenga abierta. Los archivos ignorados de la instalación anterior no se copian al crear un worktree. No muevas los originales ni des por hecho que se han perdido.

Comprueba la relación con da3e196 y si main ha avanzado. Si hay divergencia, registra los cambios relevantes y adapta la propuesta. No sobrescribas trabajo ajeno. Si el fichero ya está en docs/, usa esa copia y evita duplicarlo. Sin acceso a GitHub conserva el trabajo en la copia disponible y declara qué revisión pudiste verificar.

### A2. Identificar qué se está ejecutando

1. Confirma versión y arquitectura de Windows, idioma, monitor, DPI, resolución, modo de pantalla, instalación del cliente, parche y zoom TAB que el jugador usa normalmente. No cambies estos ajustes para hacer pasar el ensayo.
2. Distingue web, aplicación ordinaria, laboratorio PNG y F9 local. Verifica ejecutable, revisión y hash con `Get-FileHash -Algorithm SHA256`. El SHA-256 histórico de la copia local V5 es `B40C84456043DE412680F65BE64F0C0186D54BE46675939859160FA9157B47F1`. Otra huella requiere identificar la compilación, no implica por sí sola un fallo. Evita dos procesos sobre el mismo perfil.
3. Comprueba `Get-Command git,node,python,py,cargo,rustc -ErrorAction SilentlyContinue`, Node ≥22.16, Python y Playwright, Chromium, Rust MSVC x64, SDK y WebView2. Respeta el entorno existente y Cargo.lock. Si faltan herramientas, sigue por las capas disponibles sin instalar software global o activar servicios.
4. Si necesitas aclarar el síntoma, pregunta una sola vez por zona, edición y qué ocurrió tras F9. Ofrece opciones simples como sin lectura, posición incorrecta, sin flecha, giro equivocado, indicación tardía o repetición. No pidas reconstruir todo el mapa.

### A3. Ejecutar controles existentes antes de tocar lógica

Inspecciona scripts y requisitos reales de tests/README.md antes de ejecutar. Cierra la aplicación de prueba con el usuario y protege cualquier contenido previo de site/ y dist/, que se regeneran. Usa una copia limpia para los ensayos. Registra el código de salida de cada comando, detén la cadena dependiente ante un error y conserva la causa. Desde la raíz:

```powershell
node --test
node --test tests/junction.test.js tests/survey.test.js tests/passage.test.js
node tools/prepare.mjs
python tests/browser_smoke.py
python tests/guide_smoke.py
python tests/e2e/atlas.py
python tests/regression/campaign.py
node tools/prepare.mjs --native --tab-lab --f9
python tests/e2e/junction.py --synthetic
node tools/prepare.mjs --native
cargo test --locked --offline --manifest-path desktop/Cargo.toml
cargo build --locked --offline --manifest-path desktop/Cargo.toml
python tests/desktop_smoke.py
```

Restaura la preparación ordinaria incluso si falla el ensayo sintético mediante try/finally o una copia separada. Si faltan dependencias en caché, clasifica el bloqueo técnico. Revisa antes de usar la red. Ejecuta integración del registro, selector y visor solo según sus prerrequisitos. Conserva la V5 y sus datos originales. Para una variante experimental utiliza un directorio diferente e ignorado. No copies material de ensayo al paquete normal.

**Salida de A.** Tabla breve de versión real, diferencias, fallos observados y estado de cada hipótesis. Decide para cada propuesta aplicar, ajustar, posponer o descartar con una razón y una comprobación. Continúa automáticamente con la primera tarea viable.

## 4. Fase B · Localizar el fallo y preparar una comparación honesta

### B1. Seguir una solicitud de principio a fin

1. Dibuja el recorrido real del evento desde el atajo voluntario hasta el visor. Inspecciona desktop/src/main.rs, desktop/src/vision/, src/f9.js, tab-map.js, tab-align.js, tab-panel.js, tab-route.js, tab-frontier.js, tab-wheel.js, guide.js, play.js y hud.js. Contrasta el ciclo de escena con desktop/src/log.rs. No dupliques módulos si ya existe un punto de observación.
2. En la copia local habilita, solo si hace falta, un diagnóstico en memoria con identificador efímero de petición y visita. Registra modo, objetivo efectivo, estado de lectura, detección de posición, referencia válida, número de candidatos, votos por resolución, veto, decisión final, tiempo por etapa y estado visible. No registrar imágenes, coordenadas privadas, rutas del sistema ni líneas del cliente. Mantén el diagnóstico apagado por defecto.
3. Distingue lectura rechazada, falta de posición, falta de referencia, alineación fallida, ruta bloqueada, desacuerdo legítimo, meta desconocida y respuesta caducada. Si el cálculo devuelve una flecha y el visor no la muestra, investiga primero el transporte y ciclo de vida del HUD.
4. Recoge una traza de éxito y una de fallo del mismo tipo de prueba. Verifica que una pulsación válida provoca como máximo una lectura y que una segunda pulsación no rescata una respuesta antigua.

### B2. Crear el banco de comparación antes de modificar la decisión

- Reutiliza tests/e2e/junction_case.js, survey_case.js y pruebas existentes. Conserva los 38 escenarios como regresión. Identifica cuánta diversidad geométrica real aportan.
- Añade solo los casos necesarios para distinguir las hipótesis. Empieza por dos familias que exijan decisiones distintas, por ejemplo una T con desvío sin salida y un anillo con dos entradas. Después prueba un pasillo oblicuo y un espacio abierto si descubren fallos diferentes.
- Construye por familia una secuencia progresiva. Vista inicial con referencia parcial, aproximación, cruce con ramas ambiguas, nueva pista discriminante, pared recién descubierta, retorno a un cruce y meta visible. Cambia el contorno revelado entre observaciones. Desplazar solo la cruz por el mismo dibujo sigue siendo un control de estabilidad.
- Separa el mapa completo que conoce el evaluador de la máscara parcial que recibe el algoritmo. El evaluador declara independientemente las salidas transitables y primeros pasos válidos, incluidos empates. No uses la función bajo prueba para producir el resultado esperado.
- Incluye un par de mapas con prefijo visible idéntico y metas opuestas ocultas. Antes de revelar una pista, ambos deben recibir una decisión compatible con la misma evidencia. Una etiqueta que prometa haber identificado al jefe falla aunque acierte por azar.
- Congela los casos y configura ejecución determinista con semilla de prueba propia si procede. Divide desarrollo y evaluación por instancia completa. Una rotación, recorte o reflejo del mismo caso pertenece al mismo grupo. Ninguna semilla procede del juego.
- Si existen muestras privadas de diseño y el usuario permite usarlas, aplica el procedimiento de tests/README.md. Para el cruce previo usa el adaptador local ya validado y `python tests/e2e/junction.py local/tab-mask.exe cruce.png` sustituyendo la ruta por la local autorizada. Distingue el recorte de una captura completa. No descartes resultados adversos. Si faltan imágenes, continúa con sintéticos y marca el campo bloqueado.

**Salida de B.** Una tabla por escenario con el resultado esperado definido antes del cambio, V5, revisión candidata, motivo de la diferencia y evidencia. Si no puedes ejecutar la V5 exacta, llama al control «base recompilada» e indica el SHA. No mezcles sus cifras con las de una edición histórica.

## 5. Fase C · Primer bloque de correcciones, en orden de riesgo

### C1. Separar repintado, destino e instancia

1. Crea una prueba que establezca una referencia aceptada, active un repintado real sin abandonar la zona y envíe una segunda observación que necesite la anterior. Comprueba el resultado de alineación y el rumbo visible. Inspeccionar una variable interna no basta.
2. Repite con apertura y cancelación de F8, aplicación de ajustes sin cambios, progreso de una tarea ajena y cambio de límite. Identifica qué acciones invocan efectivamente render. Si la referencia se conserva, cierra la hipótesis con esa evidencia.
3. Contrasta con cambio de objetivo, perfil, zona desconocida, retorno a zona del mismo nombre, reinicio explícito, desconexión y lectura tardía. Inyecta en pruebas una respuesta A después de B sin capturar el juego.
4. Si el defecto se confirma, separa actualización de presentación, cambio de intención y cambio de visita. Conserva geometría solo en una visita compatible. Cambiar de objetivo invalida instrucciones previas y exige recalcular con evidencia válida. Cambiar de visita o perfil elimina geometría y descartes. Si la identidad es dudosa, abstente o solicita reinicio.
5. Separa la validez de la geometría y la caducidad de una dirección. Al repintar no rejuvenecer una indicación. Tras una respuesta inválida, un cambio de escena o una lectura rechazada, verificar que desaparecen la flecha grande y el giro posterior. Respeta las protecciones existentes frente a pérdida de alineación.

**Aceptación.** La misma visita conserva solo evidencia compatible. Ninguna respuesta obsoleta modifica el HUD ni el progreso. La prueba falla en la versión defectuosa y pasa tras la corrección. Si la causa era otra, documenta cuál y evita introducir una capa extra de estado.

### C2. Respetar la intención del jugador

1. Traza el paso desde F8 y Campaign.suggest hasta los targets efectivos. Compara Explorador, permanentes, destino concreto, salida y regreso temporal al transportador. Verifica zonas piloto, zonas generales, ciudad y escenas desconocidas.
2. Identifica las distintas metas. Para espíritu en Villafrey, desde Terrenos de caza el paso relevante es el desvío. En Villafrey puede ser el requisito de los altares. En la Tumba, un corredor practicable no demuestra la localización de Asinia.
3. Define un resultado interno mínimo cuando sea necesario. Incluye intención, subobjetivo inmediato, tipo de evidencia, primer paso, giro posterior opcional, motivo de abstención y validez de visita. Aprovecha los tipos existentes. Mantén separados un marcador visible, una ruta alcanzable y una propuesta de exploración.
4. Orden de decisión propuesto. Validar escena y posición. Aplicar vetos de muro, exclusión, portal y objetivo incompatible. Si hay una referencia inequívoca y alcanzable del objetivo, calcular el primer tramo. Si solo se ve una marca, decirlo. En exploración, permitir un tramo común seguro entre hipótesis. Si faltan datos sobre el destino concreto, explicar qué falta sin sustituirlo silenciosamente por la frontera.
5. Prueba la misma posición con puerta izquierda, puerta derecha, regreso y meta invisible. Las elecciones deben cambiar cuando cambie la evidencia relevante. Repetir tapando un acceso. No conservar una dirección anterior por inercia.

**Aceptación.** Una sugerencia exploratoria se identifica como tal en el panel y el visor. El usuario distingue «avanza al cruce» de «camino al jefe». Ni explorar ni regresar sobrescribe su progreso o su selección permanente.

### C3. Continuidad y recuperación entre observaciones

1. Mide primero cuántas repeticiones, giros opuestos injustificados y pérdidas de referencia quedan tras C1 y C2. Solo añade memoria si mejora un caso real o reproducible.
2. Ensaya un estado efímero y acotado por visita. Conserva referencias compatibles, última decisión, ramales explícitamente descartados y motivos. Una sugerencia emitida no demuestra que el jugador la haya seguido. Una lectura aislada no demuestra visita completa a un ramal.
3. Alinea solo cuando existan referencias suficientes. Con zoom nuevo, desplazamiento incompatible o contorno ambiguo, invalida la parte incierta. No acumules mapas completos, imágenes ni rutas personales. Evalúa el coste de memoria y limpieza.
4. Compara A→B→A en un bucle, dos capturas iguales, una barrera recién revelada y un retorno intencionado. Una observación idéntica no debe sumar evidencia. Un muro nuevo siempre prevalece sobre la memoria.
5. Si un ramal queda descartado permite deshacerlo y recuperarlo al reiniciar. No descartes permanentemente por una pista débil. Si el único regreso legítimo exige retroceder, evita penalizarlo como oscilación.

**Aceptación.** Menos retornos erróneos en las secuencias congeladas sin arrastrar información a otras instancias ni cruzar obstáculos. La revisión sin memoria sigue disponible como control.

## 6. Fase D · Hipótesis cartográficas y decisión en cruces

Es un experimento posterior a C, condicionado por los resultados. No conviertas una hipótesis en un mapa real por similitud visual.

1. Revisa src/catalog.js, navigation.js, patterns.js, atlas-panel.js y las fuentes auditadas. Diferencia descripciones editoriales, caminos comprobados, ejemplos sintéticos y datos con permisos de reutilización. No importes activos ajenos. Elige dos familias de geometría con señales observables distintas. Conserva una tercera como control negativo si está disponible.
2. Para cada patrón candidato especifica zona, parche, procedencia, entrada, referencias discriminantes, transformaciones admisibles, conexiones y objetivos cuya presencia sea conocida. Marca incertidumbre y limitaciones. Inhabilita patrones obsoletos. No asumas ocho orientaciones válidas en todas las zonas.
3. Contrasta observaciones parciales con candidatos compatibles. Un muro observado invalida un paso que lo cruza. Una referencia todavía oculta aporta desconocimiento. Evita atribuir peso múltiple a la misma señal o a varias guías que copian una fuente.
4. Para cada candidato calcula únicamente el primer tramo sustentado por geometría visible. Evalúa si los caminos hacia la meta comparten un prefijo. Si coinciden solo hasta el cruce, limita la instrucción hasta allí. Si discrepan, busca una referencia que ayude a resolver la ambigüedad. No transformes una dirección hacia un icono en camino transitable sin comprobar conectividad.
5. Reproduce el décimo punto de la Tumba. Registra por rejilla el paso propuesto, obstáculos y primer desacuerdo. Prueba después una observación que revele terreno adicional. Si el conflicto persiste y no hay tramo común, retirar la flecha es un resultado correcto.
6. Compara separadamente V5, corrección de ciclo de vida, intención, memoria y patrones. Retira cada componente por turno para comprobar qué mejora aporta. Descarta complejidad que no cambie decisiones útiles. No relajes vetos ni ajustes umbrales sobre la muestra de evaluación.

### Presentación que debe validarse con un jugador

| Evidencia | Candidato de presentación | Evitar |
|---|---|---|
| Ruta respaldada a la marca | Flecha sólida y nombre del próximo paso | Prometer llegada final |
| Tramo común provisional | Flecha diferenciada y «Hasta el cruce» | Confundirlo con la ruta al jefe |
| Giro posterior inequívoco | «Después» claramente subordinado | Dos órdenes simultáneas |
| Dos ramales plausibles | Alternativas en el panel y referencia discriminante | Forzar uno por mayoría |
| Falta de señal o datos caducados | Retirar flecha y decir qué comprobar | Repetir mensajes genéricos sin acción |
| Contradicción o muro | Invalidar el paso y ofrecer reinicio | Conservar la flecha anterior |

Usa texto y forma además del color. No mostrar porcentajes de confianza sin calibración. Comprueba el visor compacto y la lectura durante movimiento. Evita que la persona tenga que reconstruir manualmente la instancia.

## 7. Fase E · Medir utilidad y decidir con datos

### Protocolo A/B reproducible

1. Antes de ejecutar la candidata fija los puntos de decisión admisibles, el objetivo, los movimientos aceptables, los vetos y el criterio de llegada. Cada cruce se cuenta una vez por visita aunque haya varias pulsaciones. Separa observaciones repetidas, fallos de lectura y resultados sin resolver. No elimines a posteriori los casos difíciles.
2. En la reproducción usa las mismas secuencias para ambas versiones. Para pruebas humanas alterna el orden entre recorridos comparables y reserva instancias nuevas para evitar el aprendizaje del mapa. Separa una prueba asistida de una espontánea.
3. Etiqueta por separado terreno sintético, recorte de diseño, posición virtual, reproducción local y partida independiente. Registra zona, familia, parche, modo, revisión, escala y fase de exploración, evitando identificadores personales. No mezcles esos grupos en un único porcentaje.
4. Si el primer paso era físicamente posible pero se alejaba del objetivo, clasifica éxito de transitabilidad y fallo de orientación al objetivo. Si no puede establecerse la verdad de referencia, marca inconcluyente y cuantifica cuántos casos quedaron así.
5. Presenta siempre numerador, denominador y diferencia frente a la base por familia. Para proporciones independientes calcula un intervalo del 95 % apropiado. Los fotogramas de una misma instancia están correlacionados. Agrupa por instancia al estimar incertidumbre y evita conclusiones si la muestra es pequeña.

| Métrica | Cálculo o evidencia | Criterio |
|---|---|---|
| Acierto de indicaciones de confianza alta | Direcciones correctas hacia el objetivo entre indicaciones altas evaluables, clase fijada antes de observar resultados | Meta PRD ≥85 %. Sin indicaciones altas, no evaluable |
| Cobertura temprana | Decisiones con instrucción accionable antes de descubrir la meta entre oportunidades tempranas predefinidas | Meta de cobertura ≥70 %. Informar también cobertura total y separar exploración de destino |
| Utilidad conjunta | Decisiones tempranas correctas sobre todas las oportunidades tempranas, incluidas abstenciones | Comparar con V5 para detectar mejoras artificiales por callar más |
| Continuidad | Cruces consecutivos correctamente orientados, pérdidas por visita y retornos erróneos | Mejorar sin ocultar retrocesos legítimos |
| Llegada | Instancias con llegada comprobada al objetivo entre intentos iniciados | Separar abandonos, errores y casos sin verdad de referencia |
| Tiempo de exploración | Comparar medianas en recorridos equivalentes, con y sin asistente. Reducción relativa respecto al control | Meta ≥20 %. Separar tiempos de combate y diálogo de forma consistente |
| Seguridad y progreso | Falsas confirmaciones, flechas que atraviesan obstáculos conocidos, lecturas adicionales o contaminación entre visitas | Cualquier caso observado bloquea promoción |
| Latencia | Medir desde la solicitud humana hasta el resultado visible, además de adquisición, transferencia, cálculo y presentación. Separar frío y caliente | PRD P95 de análisis ≤500 ms. Informar extremo a extremo por separado |
| Rendimiento | Misma escena y configuración, al menos tres repeticiones alternando juego solo, reposo, compacto y F8. CPU, RAM, VRAM, FPS, mínimos del 1 % y tiempos de fotograma | Pérdida media de FPS <1 %. Si el ruido impide medirla, inconcluyente |

Registrar también las metas de inicio ≤3 s, zona ≤1 s y F8 ≤150 ms cuando haya instrumentación adecuada. No comparar debug con release. Reservar al menos diez instancias independientes por zona piloto para la evaluación prevista en el PRD. Esa cifra orienta la viabilidad y por sí sola no prueba precisión. No exigir esa campaña completa al jugador esta tarde.

### Seis suites, sin objetivos de recuento

Mantén la organización que ya existe en tests/. Amplía tests/MATRIZ.md con evidencia y dependencia por requisito. Cada caso debe detectar un fallo distinto y mostrar qué observación lo delata.

| Suite | Caso mínimo de valor | Criterio |
|---|---|---|
| Unitarios | Dos candidatos con prefijo común y bifurcación posterior. Contracaso con muro | Solo el prefijo es aconsejable. El muro veta el paso |
| Integración | Escena, panel, render, petición, respuesta tardía y HUD | Sin mezcla de visitas, sin progreso inferido |
| Regresión | Defecto reproducido de la sesión, más controles previos del Cementerio, portal y Tumba | Demostrar fallo en la base cuando se trate de un defecto y éxito tras el cambio. Mantener la abstención legítima |
| Funcionales | F8, cambiar objetivo, cancelar, explorar, regresar y recuperar perfil | La intención visible coincide con la usada por el motor |
| E2E | Mapa que se revela por etapas hasta el cruce, elección y llegada, con adaptador sintético y luego host local si disponible | Separar prueba simulada de captura humana. Comprobar la salida visible |
| Last User | Jugador frente a un mapa nuevo con objetivo concreto y sin instrucciones de camino | Medir primera decisión, comprensión, utilidad, fricción y llegada |

Para validar sensibilidad, ensaya una alteración mínima y reversible en copia aislada cuando sea útil, por ejemplo omitir el rechazo de respuesta tardía. La prueba debe fallar por ese motivo. Nunca introduzcas el fallo en la partida. Si una prueba existente ya distingue los comportamientos, mejórala solo cuando aporte una señal adicional.

### Primera sesión humana, breve y solo cuando aporte información

- Antes de pedir participación, agota las reproducciones disponibles. Explica qué incógnita va a resolver el jugador. Si el error ya es reproducible, corrígelo y vuelve a comprobarlo antes de solicitar otra ronda.
- Verifica la edición y que el lector y el atajo sean voluntarios. El jugador abre el juego, elige el perfil y controla cada lectura. Si no acepta F9, limita el ensayo a la guía manual y marca el resto bloqueado.
- Consigna neutral sugerida para una instancia nueva accesible. «Intenta llegar a Asinia como jugarías normalmente. Dime qué entiendes que propone el visor al primer cruce y cuándo deja de ayudarte». No anticipar el ramal, el resultado esperado ni pedirle revelar el mapa entero.
- Recoge la primera indicación antes de ver la meta, la decisión en el cruce y la confirmación posterior. Pregunta si entendió la diferencia entre explorar y dirigirse al jefe. Si no hay acceso a la Tumba, elige una zona comparable y justifica el cambio. Detén el ensayo si hay interferencia, pérdida de foco persistente, lectura adicional o modificación de progreso.
- Al acabar, desconecta las opciones de prueba y restaura el estado anterior del entorno. No cierres el juego del usuario. Mantén separados el registro local privado y el resumen publicable.

## 8. Secuencia de entrega y decisión de avance

| Bloque | Trabajo autorizado por este plan | Condición para seguir |
|---|---|---|
| Primero esta tarde | A y B. Verificar edición, reproducir sin juego y comparar fallos por capa | Evidencia causal o hipótesis con control discriminante |
| Segundo | C1 y C2 por separado, con prioridad para la causa reproducida | Preservar el control anterior, retirar rutas obsoletas, mostrar intención correcta |
| Tercero | C3 y D solo si el diagnóstico lo justifica | Ganancia observable sobre la variante más simple, sin regresión crítica |
| Cuarto | E, una comprobación humana breve cuando se necesite | Evidencia independiente o pendiente explícito |
| Siguiente iteración | Aumentar diversidad de instancias y repetir comparación | Solo proponer promoción con métricas y límites documentados |

Si se agota el tiempo, deja el último incremento estable, conserva la evidencia del intento y documenta el comando exacto para continuar. Si una candidata empeora la situación, desactívala o retira únicamente los cambios propios de ese incremento. Evita perder cambios previos del usuario. Mantén disponible el control V5. No ocultes resultados negativos en un promedio.

### Cierre técnico

1. Restaura la preparación habitual con node tools/prepare.mjs --native y genera la web con node tools/prepare.mjs en la copia segura. Comprueba en ambos paquetes la ausencia de funciones F9, lector visual y controles experimentales según tests/README.md. Repite pruebas de núcleo, ventana, navegador, regresión y recorrido manual del README que correspondan a lo tocado. Verifica git diff --check, git status --short y archivos nuevos.
2. Registra fecha, versión de base, rama, objetivo, evidencia, decisiones aceptadas y descartadas, errores, bloqueos y próximo paso en bitacora.md y HANDOFF.md. Actualiza docs/estado.md, docs/ROADMAP.md, docs/brujula.md, docs/vision-puntual.md y tests/MATRIZ.md solo donde cambie la realidad. Conserva el contrato del PRD. Si cambia comportamiento visible, actualiza README y CHANGELOG. Mantén EN DESARROLLO.
3. Mantén las modificaciones locales. No publicar logs, datos de prueba privados, ejecutables, capturas, tokens ni archivos de usuario. No confundir la autorización de una integración anterior con una nueva publicación.
4. Entrega al usuario un diagnóstico breve, la tabla inferior cumplimentada, archivos tocados, pruebas ejecutadas con entorno, riesgos abiertos, qué sigue fallando y el próximo paso exacto. Usa PASA, FALLA, BLOQUEADA, NO EJECUTADA o INCONCLUSA. Una tarea bloqueada no equivale a un éxito.

| Hipótesis o caso | Evidencia y entorno | Resultado base | Resultado candidato | Decisión y motivo | Próximo paso |
|---|---|---|---|---|---|
| Edición y captura puntual | Pendiente | — | — | — | Identificar versión |
| Repintado y continuidad | Pendiente | — | — | — | Reproducir C1 |
| Intención y primer giro | Pendiente | — | — | — | Comparar metas |
| Bifurcación y décimo punto | Pendiente | — | — | — | Mantener control |
| Experiencia del jugador | Pendiente | — | — | — | Primera instancia nueva |
| Rendimiento y distribución | Pendiente | — | — | — | Medir y verificar paquetes |

**Criterio final.** La mejora que merece conservarse ayuda al jugador a tomar antes una decisión correcta, explica la incertidumbre y mantiene el control en sus manos. Si la evidencia solo acredita que se dibujan más flechas, la mejora sigue sin demostrar.
