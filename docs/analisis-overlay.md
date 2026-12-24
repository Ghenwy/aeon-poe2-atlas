# Villafrey desde la entrada y brújula en las tres vistas

22-12-2026 · Revisión local sobre [da3e196](https://github.com/Ghenwy/aeon-poe2-pathfinder/commit/da3e1968332658e22c2f4aa79f47167fa3b28f05) y la v5 de Windows identificada en el [relevo](../HANDOFF.md). Propuesta para RF-001, 003–005, 007–014 y 016–018 del [PRD](PRD.md). El ejecutable y los permisos siguen intactos.

**Objetivo del jugador.** Al entrar, ver qué merece la pena buscar y cómo se relacionan los objetivos. Al llegar al primer cruce, ver el próximo paso transitable si hay evidencia. Poder cambiar de tamaño y seguir jugando sin tener que pulsar de nuevo F9 para recuperar un resultado vigente.

## Qué adoptar de las referencias

| Referencia | Qué aporta | Decisión propuesta |
|---|---|---|
| [ExileHUD 3.3 en Nexus Mods](https://www.nexusmods.com/pathofexile2/mods/57) | El autor anuncia 91 esquemas, 38 avisos, lectura de objetos y visor pasivo. La ilustración de Freythorn propone un bucle horario. | Mostrar un esquema propio al identificar la zona y mantener la recompensa en pantalla hasta confirmarla. Tratar el bucle como sugerencia de exploración. |
| [PoE Overlay II en Overwolf](https://www.overwolf.com/app/kyusung4698-poe_overlay_ii) y [guía de campaña del autor](https://www.poeoverlay.com/changelog/poe-overlay-ii/1.38.0) | Enlaces entre zonas, vista previa, guía automática en campaña y filtros por recompensa. | Resaltar el siguiente paso y el desvío que habilita una recompensa. Mantener el filtro por personaje. Ofrecer el detalle con F8. |
| [Act Decoder](https://github.com/Lailloken/Exile-UI/wiki/Act%E2%80%90Decoder) | Ejemplos, pistas de selección, reflejo y rotación. El borde naranja identifica ejemplos sin conclusión única. | Comparar referencias parciales. Si varias opciones comparten el primer tramo, evaluar ese tramo. Si discrepan, conservar el esquema sin prometer un giro concreto. |
| [Mobalytics, acto I](https://mobalytics.gg/poe-2/guides/campaign-layout-act-1) | Atribuye baja confianza al patrón de Villafrey, sugiere explorar en bucle y describe el enjambre tras un ritual. | Probar si la señal ayuda al jugador en el parche vigente. Una pista del escenario 3D puede quedar fuera de la geometría que AEON extrae de TAB. |

De Nexus se consultaron la descripción indexada y la imagen facilitada. El [README público localizado](https://github.com/Aa8601213213/exilehud-lite-2) se identifica como Lite 2 v3.1. No se auditó el paquete 3.3, su consumo, la procedencia de precios ni la exactitud de sus mapas. Se consultó la documentación de PoE Overlay II, sin instalar ninguno de los dos productos. Las cifras de los autores describen sus ofertas. No equivalen a instancias comprobadas. Mantener código y esquemas propios.

## Ejemplo operativo de Villafrey

1. **Desde Terrenos de caza.** Con espíritu prioritario y sin confirmar, destacar el desvío a Villafrey. Al detectar la entrada, mostrar los tres rituales, el gran altar y el Rey de las Nieblas, y recordar que hay que usar el cráneo para obtener +30 de espíritu. Fuentes de contraste, [misión](https://poe2db.tw/us/Ominous_Altars) y [recompensa](https://poe2db.tw/us/Freythorn).
2. **Al empezar.** Mantener el orden de los tres altares libre. Separar «0 confirmados» de «quedan 3». En un personaje antiguo, mostrar el estado desconocido. [El acto I](../src/act1.js) ya representa los tres altares como un único requisito y la mejora como otro objetivo. La cuenta individual es una propuesta. Requiere distinguir la visita de los permanentes del personaje y conservar las confirmaciones antiguas al migrar.
3. **Al comparar TAB.** Inspección individual de las dos láminas de Villafrey contra los identificadores del [inventario](act-decoder-audit.csv). En [g1_12 1](https://github.com/Lailloken/Exile-UI/blob/9685d0110fa518f7a38b09dee959810c57f9d43a/img/GUI/act-decoder/zones%202/g1_12%201.jpg) se ve una estructura central con cuatro lóbulos, el símbolo de calavera a la izquierda y las marcas numeradas repartidas en altura. En [g1_12 2](https://github.com/Lailloken/Exile-UI/blob/9685d0110fa518f7a38b09dee959810c57f9d43a/img/GUI/act-decoder/zones%202/g1_12%202.jpg) se repite la estructura, con la calavera a la derecha y dos marcas próximas en ese lado. Ambos bordes son naranjas. Los lados pertenecen al dibujo. Falta alinear entrada, escala, orientación y al menos otra referencia en una instancia independiente. La forma central por sí sola resulta ambigua. Las marcas como posibles altares son una hipótesis.
4. **En un cruce.** Un paso común hacia dos fronteras se rotula «Explorar». Una ruta a un altar necesita identificarlo o justificar el destino por patrones compatibles y comprobar el primer tramo sin cortar paredes. Si solo se ve una marca, mantener «Marca sin ruta». Retirar la flecha ante conflicto o caducidad. El objetivo permanece visible.
5. **Al salir.** Mostrar el regreso a Terrenos de caza y avisar de la mejora si sigue sin confirmar. Cambiar de escena, acercarse, copiar el objeto o derrotar al jefe no acredita haber usado el cráneo.

Esta distinción es reutilizable. Para el Cementerio, dibujar dos ramales independientes hacia la Tumba y el Mausoleo que convergen en la puerta. Para un pasillo como la Tumba, medir la continuidad del tramo hacia la siguiente bifurcación y evaluar aparte la llegada a Asinia. El [Atlas](../src/catalog.js) tiene 30 fichas y carece de ficha propia de Villafrey. El [inventario de Act Decoder](patrones.md) tiene 331 archivos en 80 grupos. Conviene reutilizar los datos de campaña y el mismo dibujante para cada familia con procedencia y parche, reservando las reglas espaciales para casos contrastados.

## Diagnóstico de la v5

| Componente | Comportamiento observado o leído en el código | Consecuencia |
|---|---|---|
| [Registro](../desktop/src/log.rs) | Solo lectura. La consulta entrega la última escena válida del lote y una señal de reinicio. Descarta el chat. | Identifica zona y, por catálogo, acto. Varias transiciones pueden quedar resumidas en una. Estar en una zona no revela coordenadas ni prueba haberla completado. |
| [Visor de Windows](../desktop/src/hud.rs) | La ventana pasiva queda encima y la principal se minimiza en juego. Al abrir el menú o restaurar el panel se libera F9 y se destruye el visor. [El lector](../desktop/src/vision/mod.rs) exige que exista la ventana de brújula. | La edición y la captura ya tienen una separación útil. El permiso ha quedado ligado al tamaño micro. |
| [Enlace entre vistas](../src/play.js) y [panel TAB](../src/tab-panel.js) | El visor toma el resultado de elementos de la interfaz. Al editar tras una lectura, se llama a `tabCompass.clear()`. Entrar en una visita también limpia el estado. | La última indicación se pierde incluso cuando el usuario solo quiere ver el panel. Fuera de las tres zonas piloto, el bloque vuelve a estar oculto. |
| [Motor](../src/tab-route.js) | Cementerio, Tumba y Mausoleo tienen tratamiento específico. En Villafrey y otras escenas compatibles, F9 busca exploración o regreso al transportador. | La etiqueta «Tres altares de ritual» del itinerario y un paso de exploración tienen orígenes diferentes. La v5 carece de un detector específico que sitúe esos tres altares. |

**Interacción.** Se comprobó en la v5 la combinación `WS_EX_LAYERED`, `WS_EX_TRANSPARENT`, `WS_EX_NOACTIVATE` y `WS_EX_TOPMOST`. [Microsoft explica el paso de ratón en ventanas por capas](https://learn.microsoft.com/en-us/windows/win32/winmsg/window-features#layered-windows) y [la activación de ventana](https://learn.microsoft.com/en-us/windows/win32/winmsg/extended-window-styles). Reutilizar Tauri y la ventana pasiva existente. Los controles que se pulsan con el ratón corresponden al panel de edición.

**Posible interferencia con F9.** El ratón puede atravesar el visor mientras sus píxeles ocultan el mapa. [El recorte](../desktop/src/vision/mask.rs) reserva aproximadamente un 17 % de margen por lado. [El control de solapamiento](../desktop/src/vision/window.rs) puede vetar una ventana que lo invada. La excepción de capa pasiva exige cubrir el cliente completo y otras condiciones que el visor pequeño no satisface.

Cálculo para el visor de 316 unidades y un desplazamiento de 18, con el mismo origen izquierdo de juego y área de trabajo, a la altura habitual del visor, fuera de la exclusión del chat. Valores en píxeles físicos.

| Cliente y escala | Inicio del recorte | Borde derecho del visor | Invasión geométrica |
|---|---:|---:|---:|
| 1920 × 1080 al 100 % | 326 | 334 | 8 |
| 1920 × 1080 al 125 % | 326 | 418 | 92 |
| 2560 × 1440 al 100 % | 435 | 334 | 0 |
| 2560 × 1440 al 150 % | 435 | 501 | 66 |

Es un riesgo calculado. Falta observarlo en el cliente real. No explica por sí solo el fallo de la Tumba. Medir el rectángulo real al cambiar de monitor o escala. Reservar un margen compatible con el recorte, usar una franja estrecha de juego si hace falta y conservar el rechazo ante superposición ajena. Evitar ocultar y volver a capturar en una misma pulsación.

## Diseño propuesto

- **Tamaño.** Micro muestra esfera, estado, acción y zona. Compacta añade el esquema de objetivos y la recompensa. Normal añade las variantes y el progreso por personaje. Las tres consultan el mismo resultado temporal con personaje, visita, objetivo, tipo de indicación, primer tramo, origen y hora. Conservar su antigüedad original al cambiar de vista. La [caducidad actual](../src/hud.js) es de 30 segundos. Retirar antes el rumbo ante cambio de contexto, duda de instancia o contradicción. Descartar respuestas tardías.
- **Foco.** En juego, el visor deja pasar clics. F8 abre los controles interactivos, detiene la lectura y revoca cualquier permiso pendiente. El panel puede conservar el último resultado vigente. Volver a jugar de forma deliberada. Abrir F8, cambiar tamaño o recibir una zona jamás dispara otra captura.
- **Observación.** En una sesión experimental activada expresamente, TAB visible y una pulsación de F9 permiten como máximo una lectura del recorte del juego. Mantener [el permiso de un uso](../desktop/src/vision/gate.rs), el control de foco, la exclusión de chat y el descarte de píxeles. La brújula puede mostrar un esquema o una referencia manual con F9 apagado.

## Límites de los canales externos

Las [directrices de GGG para ejecutables independientes](https://www.pathofexile.com/developer/docs) requieren que el usuario sepa qué información se utiliza y para qué. Limitan la lectura de pantalla o portapapeles a una vez por pulsación manual. También aplican los [términos de uso, apartado 7](https://www.pathofexile.com/legal/terms-of-use-and-privacy-policy). Solo lectura describe una técnica. No certifica una aplicación ni ofrece permiso general. El alcance vigente de AEON excluye portapapeles y captura continua. No automatizar entradas, consultar memoria ni instalar ganchos en el juego.

| Posibilidad | Qué se podría obtener | Límite y prioridad |
|---|---|---|
| Cronómetro por zona | Tiempo observado entre transiciones si se conservan los eventos necesarios | Separar portal, vuelta, interrupción y arranque con registro antiguo. Mostrar «Tiempo en zona». Para declarar limpieza se necesita otro evento fiable. |
| Susurros | Aviso si el mensaje figura en el registro y se reconoce su formato | Finalidad distinta con datos de terceros. Mantener descartado el chat. Cualquier futuro ensayo exige consentimiento separado, formatos ES/EN y mensajes ficticios. |
| Texto de objeto | Propiedades copiables, daño del arma por segundo y comparación con una referencia aportada | Ctrl+C aporta texto del objeto. Carece de geometría TAB y de una comparación automática con el equipo puesto. Un aumento de DPS del arma puede ser irrelevante para una invocadora. |
| Precios | Historial de intercambios para pares admitidos o comparables si existe una fuente legítima | Fuera del PRD. Separar tasación del cálculo de atributos. Exigir liga, fecha, fuente, muestra y dispersión. Las ofertas baratas por sí solas no prueban manipulación. |

Si se reconsidera el portapapeles, empezar por **pegado explícito** en un campo local, con pruebas sobre texto ficticio y sin historial. [WM_CLIPBOARDUPDATE](https://learn.microsoft.com/en-us/windows/win32/dataxchg/wm-clipboardupdate) solo notifica un cambio. No demuestra qué copió el jugador ni una pulsación voluntaria. Evitar escuchar todos los cambios o apropiarse de Ctrl+C en el sistema. No combinar lectura de pantalla y portapapeles en una pulsación. Ninguna lectura del portapapeles se ha habilitado aquí.

[GGG publica agregados históricos por hora](https://www.pathofexile.com/developer/docs/reference#currencyexchange) del intercambio para PoE 2, sin la hora en curso. El flujo público de alijos en esa referencia se limita a PoE 1. Esos agregados no tasan un arma rara. [PoE Overlay II](https://www.poeoverlay.com/poe2) describe un modelo aprendido para sus estimaciones y Nexus anuncia un tasador opcional en nube. Ambos enfoques quedan fuera de las restricciones de AEON. La presentación de un intervalo y su fiabilidad sí es una referencia útil para una eventual herramienta independiente.

## Pruebas y siguiente decisión

Repetición local en copia aislada de la revisión indicada. Sin juego, registro personal, portapapeles ni capturas de escritorio.

1. Ejecutar `node --test`. Preparar la guía con `node tools/prepare.mjs` y ejecutar `python tests/guide_smoke.py`. Resultado de esta revisión, 89 pruebas de Node y recorrido automatizado de la guía correctos. La prueba manual en juego queda pendiente.
2. En la copia de laboratorio, preparar `node tools/prepare.mjs --native --tab-lab --f9` y ejecutar `python tests/e2e/junction.py --synthetic`. Pasan 232 solicitudes en 38 escenas de seis actos. Se reutiliza una geometría. No mide la precisión de 38 mapas.
3. Con el adaptador simulado de [f9.py](../tests/e2e/f9.py) y el [cruce sintético](../tests/e2e/junction_case.js), seleccionar `frey`. Antes de activar la prueba, enviar el evento simulado de lectura y comprobar cero solicitudes. Activar el visor de ensayo y proyectar `junctionCase({entry:false})` como en [junction.py](../tests/e2e/junction.py). Resultado observado, ↑ y «Tramo común · 2 ramales». Despachar `aeon-edit` y repetir el evento. El panel pasa a `idle` y se oculta. El contador de lecturas se mantiene en una. Esta es la regresión que debe cubrir la integración.
4. En WebView2 oculto con la v5 y un perfil temporal, conectar un registro ficticio de Freythorn. Normal y compacta muestran el objetivo y +30, con `tabCompass` y `gameCompass` ocultos. Micro muestra el objetivo y la esfera. Añadir Cementerio cambia la escena y mantiene 0/5. El [ensayo Win32](../tests/e2e/hud.py) sobre dos ventanas de prueba fuera de pantalla identifica la inferior, la superior al retirar la transparencia y de nuevo la inferior al restaurarla. Foco intacto. Sin clics reales ni tecla física.

**Criterio para el próximo cambio.** Con la misma escena, cambiar las tres densidades conserva objetivo, indicación vigente y hora con cero lecturas extra. F8 bloquea nuevos análisis durante edición. Caducidad, reentrada, cambio de perfil, cambio de destino y observaciones contradictorias retiran el rumbo anterior. Probar los casos de solapamiento y la recuperación del foco a 1080p y 1440p con diferentes escalas. Mantener la navegación sin captura.

En campo, comparar v5, esquema solo y esquema más brújula con [instancias reservadas](../tests/last-user/README.md#evaluación-independiente-de-la-brújula). Separar tiempo hasta la primera indicación útil, acierto antes del cruce, cobertura, abstenciones, retrocesos y llegada al objetivo. Contar una flecha de exploración únicamente en su categoría. Conservar los umbrales de la [hoja de ruta](ROADMAP.md). El jugador informa de utilidad todavía baja en v5. Falta una muestra independiente para cuantificarla.
