# Estrategia incremental · EN DESARROLLO

El producto es la aplicación nativa para acompañar al jugador durante toda la campaña de PoE 2. La guía estática permite aislar fallos de interfaz. La aceptación de escritorio se hace sobre el ejecutable y la de campo requiere jugador. Ver [matriz](MATRIZ.md), [ejecución](README.md) y [hitos](../docs/ROADMAP.md).

| Suite | Cuándo y qué debe detectar | Evidencia actual y límite |
|---|---|---|
| Unitaria | En cada cambio de reglas. Una observación opuesta debe retirar la flecha y dos variantes con primer tramo común deben conservarla | Node, incluidos patterns.test.js y campaign.test.js. Geometría ficticia y pruebas sintéticas de lectura TAB con y sin pared, segunda cruz, traslación y contradicción. Rust junto a log.rs |
| Integración | Al cambiar registro, escena, perfiles o vista. Un chat o una escena desconocida jamás acredita una recompensa | integration/replay.py usa el fichero de replay.mjs y Tail real. Sustituye el selector y transporte Tauri con un puente de pruebas |
| Regresión | Reproducir primero cada defecto en una copia limpia, conservar un negativo cercano, repetir tras el arreglo | regression/campaign.py, desvío de campaña en guide_smoke.py, chat en Rust y Node. Una implementación por riesgo y superficie |
| Funcional | Al cambiar F8, orden, avisos, brújula o cuaderno. Ver resultado visible, cancelar, recargar y cambiar perfil | guide_smoke.py y browser_smoke.py en Chromium. Comprobar de nuevo en el host correspondiente |
| E2E | Antes de aceptar escritorio. Arranque limpio, ruta, confirmación, cierre, reinicio y cambio de personaje | e2e/windows.py en el EXE. desktop_smoke.py comprueba IPC y tamaño. selector.py prueba el diálogo y el lector con datos sintéticos. La observación real del inicio y un cruce no cubre el recorrido completo |
| Last User | Antes de afirmar utilidad. Observar decisiones, errores y necesidad de ayuda en dos objetivos distintos | [Protocolo](last-user/README.md). Separar ensayo guiado de uso espontáneo |

## Reglas de decisión

- Para el [laboratorio de brújula](../docs/brujula.md) empezar con la prueba sintética sin imágenes privadas. Reproducir después las observaciones locales en orden sin consultar imágenes futuras. Alternar puerta presente, frontera, marcador ambiguo, zona incorrecta y reentrada. Separar la coincidencia entre contornos de la precisión del rumbo. Ninguna observación de calibración ni recorte de su misma instancia sirve como evaluación independiente. Registrar también los rechazos y los fallos por escala.
- Para RF-008 comparar rumbos de pantalla con una tabla independiente, probar paso cerrado, referencias contradictorias, destino ajeno y cambio de escena. La precisión se mide aparte, registrando la propuesta antes de descubrir la sala y conservando las abstenciones.
- Para cada riesgo definir entrada controlada, acción, resultado independiente, fallo contrario y entorno. Registrar fecha, revisión, primer fallo y repetición. Usar PASA, FALLA, BLOQUEADA o NO EJECUTADA. La incertidumbre de una medición se explica aparte.
- Cada caso nuevo debe distinguir un fallo concreto. Probarlo sobre la versión rota o una alteración aislada cuando proceda. Una espera usa una señal observable y un límite. No contabilizar reintentos como éxitos independientes.
- Las 368 combinaciones recorren un grafo que acepta sus propios pasos. Pueden pasar aunque una puerta sea imposible en el cliente. Mantener secuencias independientes para las tumbas, obeliscos y altares. Reservar instancias completas para evaluar rutas reales.
- No mover pruebas heredadas sin necesidad. Mantener rutas, descubrimiento y CI. Reservar fixtures/ para datos ficticios reutilizados. Evitar datos personales, logs y capturas reales. Las capturas del demostrador se generan con perfiles aislados.
- Detener el ensayo afectado si hay una falsa confirmación, cruce de perfiles, movimiento no solicitado o interferencia. Desactivar atajo y lector. Volver a manual. Registrar solo zona, estado y demora.
- Al incorporar otro acto, repetir la batería transversal más puertas, regreso, historia, permanentes y fin de acto propios. Para rendimiento y campo rigen los umbrales y denominadores del [PRD](../docs/PRD.md).
