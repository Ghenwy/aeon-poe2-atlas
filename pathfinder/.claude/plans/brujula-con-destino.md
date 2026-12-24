# Brújula con destino

- **Estado:** 24-12-2026. Aprobado por el jugador y hechos los siete pasos en local, sin probar en partida. [Resultados](../../docs/motor-v64.md#motor-nuevo-en-alpha4) y [lista de misiones](../../docs/escritorio.md#lista-de-misiones-con-f9). El recorrido completo mejora menos de lo previsto en el paso 2. El jugador solo quiere publicar las láminas si son precisas y [no se ha podido demostrar](../../docs/motor-v64.md#precisión-de-las-láminas). No entran en Git.
- **Objetivo:** que la flecha lleve al objetivo de la zona y que F9 mantenga la guía al día.
- **Causa que resuelve:** [contraste del 24-12-2026](../../docs/motor-v64.md#contraste-del-24-12-2026).
- **Partida:** 23 % de cruces acerca al destino, 9 % en sentido opuesto, 63 % sin flecha, recorrido × 3,30.

## Decisiones previas

| Decisión | Recomendación | Pasos que bloquea |
|---|---|---|
| Incluir contornos derivados de Exile-UI (MIT, `9685d01`) en el repositorio público, con su aviso de licencia | Sí | 4, 5, 6 y 7 |
| Permitir `Windows.Media.Ocr` en F9, solo sobre el panel de misiones, sin conexión y con la imagen descartada | Sí. Ajustar la regla «motor sin IA» de AGENTS.md | 3 |

## Pasos

Cada paso cierra con `node --test`, las pruebas de Rust, los recorridos afectados, una copia en `local/play/` y un commit local.

1. **Medir aciertos.** Llevar la simulación de `local/banco-brujula/` a `tools/`, sin capturas del jugador.
   - Validación: un comando reproduce la partida en menos de un minuto y falla si baja el acierto.
2. **Explorar mejor.** En `src/tab-route.js`, ordenar las aberturas por alejamiento de la entrada en lugar de cercanía. Si falta la cruz, usar el centro del mapa TAB (1279, 699 en 2560 × 1440). Presentarlo como «Explorar».
   - Validación: recorrido × 2,5 o menos y sentido opuesto en 9 % o menos.
3. **Misiones con F9.** Leer el panel de la misma captura en `desktop/src/vision/`, comparar con textos de misión ES/EN y entregar solo identificadores a `src/progress.js`.
   - Validación: cero marcas falsas en las capturas, menos de 100 ms, una lectura por pulsación, imagen descartada.
4. **Ejemplos enteros.** Sustituir los porcentajes de `src/tab-pattern-data.js` por contorno, entrada, puertas, puntos y jefes en vectores.
   - Validación: desviación máxima de 2 px frente a la lámina y menos de 1 MB en total.
5. **Elegir variante.** Al entrar en la zona, mostrar sus láminas y sus espejos en el panel. La elección pertenece a la visita.
   - Validación: todas las zonas con láminas de los actos I a IV, a 340 px y a 1035 px, sin F9.
6. **Flecha al destino.** Situar al personaje sobre la variante con la entrada o el transportador y seguir el camino hasta el objetivo pendiente. Mantener las comprobaciones de pared.
   - Validación: 70 % o más de cruces acerca al destino y menos de 5 % en sentido opuesto en la simulación.
7. **Proponer variante.** F9 ordena las láminas por encaje y solo propone si supera a los controles de otras zonas.
   - Validación: ninguna propuesta en las cinco zonas con capturas, que no coinciden con ninguna lámina, y acierto en la simulación cuando la lámina está.

## Cierre

Diez cruces reales con F9. Con menos de siete aciertos, detener el ajuste y replantear.

## Fuera de alcance

Lectura automática sin pulsación, memoria del juego, entradas automáticas, actos V y VI sin láminas y cambios de identidad visual.
