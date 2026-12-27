# AEON POE2 PathFinder · Primera prueba en Windows

## Próxima partida · alpha.14

Basta una sesión normal de campaña. Esta versión no lleva la brújula con F9.

1. Cierra cualquier otra copia de AEON, porque comparten tu progreso, y abre el instalador. Con AEON abierto, vuelve a hacer doble clic en su icono: tiene que volver la misma ventana.
2. Conecta `Client.txt`. Debería marcar solo lo que demuestra el registro y decir cuántos pasos son. Si no es tu personaje, pulsa **Deshacer**.
3. Abre **Confirmar de un vistazo** y compáralo con el centro del árbol de pasivas. Las que te faltan deberían salir con una interrogación. Apunta si es así.
4. Marca la casilla de la siguiente pasiva. Al subir de nivel debería decir cuál toca, y callarse al ponerla.

## Ensayo de la brújula · alpha.5

Todo lo demás se ha comprobado sin el juego. Esto solo se puede ver jugando. Basta una sesión normal de campaña, sin rutas especiales.

1. Pon el juego en **Ventana sin bordes**. Abre la copia de ensayo que indica [HANDOFF.md](../HANDOFF.md).
2. **Activar F9 → Activar en este panel**, con AEON a la izquierda. No tapes el centro del mapa ni la lista de misiones.
3. En cada cruce, TAB y F9. Apunta si el primer giro tenía paso y si acercaba al objetivo. Bastan diez. Con menos de siete aciertos se replantea el motor.
4. Si sale «Mapa reconocido», mira si el dibujo es el de tu zona. Los dibujos son anteriores a la 0.5 y puede que no salga nunca. Si coincide, apunta la zona, porque esa lámina sí se podría publicar.
5. En Villafrey, pulsa F9 después del tercer altar. Debería marcarlos solo. Si no lo hace, guarda una captura de la lista de misiones, porque la frase habrá cambiado.

**Prueba adicional posterior · 16-12-2026.** Solo si el jugador decide usar la [edición local F9](vision-puntual.md), observar una vez en una de las tres zonas piloto. Anotar únicamente estado del visor, primer movimiento propuesto, si se podía dar ese paso y si el juego mantuvo el foco. Restaurar AEON desde la barra de tareas y comprobar que la tecla queda libre. Detener ante interferencia o si el indicador no se retira al cambiar de escena. El protocolo base siguiente conserva la vía sin captura.

**0.1.0-alpha.3 · En desarrollo · Validación parcial en partida.** Objetivo de esta sesión, comprobar qué pasa en tu PC antes de fiarnos de las recomendaciones. Reserva unos 15 minutos para los dos primeros bloques. La medición de rendimiento y las partidas de campo son sesiones independientes.

## 1. Abrir y cerrar la guía sin el juego

1. En [Desktop](https://github.com/Ghenwy/aeon-poe2-atlas/actions/workflows/desktop.yml), abre una ejecución correcta de la rama principal de esta versión y descarga el artefacto **pathfinder-dev-Windows-X64**. GitHub puede pedir iniciar sesión. Descomprime todo en una carpeta nueva. Comprueba la revisión en `revision.txt`.
2. El ejecutable de desarrollo es x64, sin firma ni instalador. Requiere WebView2. Ejecútalo como usuario normal. Si aparece una restricción de seguridad, detente y anota el mensaje. Puedes seguir con la [demo web](https://ghenwy.github.io/aeon-poe2-atlas/pathfinder/).
3. Abre PowerShell en la carpeta extraída. Este ensayo abre la guía, comprueba que puede reducir la ventana a 400 × 580 y devolverle el tamaño anterior y sale. El resultado esperado es 0. Si se queda abierto más de 45 segundos, ciérralo y anótalo.

```powershell
Get-FileHash .\aeon-pathfinder.exe -Algorithm SHA256
(Start-Process -FilePath .\aeon-pathfinder.exe -ArgumentList '--smoke-test' -Wait -PassThru).ExitCode
```

Compara el hash con el de `revision.txt`. Sirve para detectar una copia dañada. Descarga el paquete únicamente desde el repositorio del proyecto.

## 2. Ensayar con un registro ficticio

1. Abre `aeon-pathfinder.exe` sin argumentos. Crea el perfil **Ensayo**. Debe empezar en La orilla del río y mostrar 0/5.
2. Comprueba **Compactar → Expandir** con la ventana sin maximizar. Pulsa F8, cambia el orden y cancela. Al volver a abrirlo debe conservar el ajuste anterior. Aplica **Todo el acto I → Menos cambios de zona → 2**. Comprueba que **Restablecer → Aplicar** vuelve a **Zona y desvíos → Espíritu primero → 3**.
3. Para el simulador necesitas Node.js 22.16 o posterior. Desde la carpeta del paquete ejecuta lo siguiente. Desde el código fuente usa `node tools/replay.mjs`.

```powershell
node .\replay.mjs
```

4. En **El registro del juego** (en la alpha.14, **Detectar zona desde Client.txt**), pulsa **Solo cambios nuevos · Esta sesión** y elige el archivo **temporal** cuya ruta ha impreso el simulador. No selecciones el registro del juego en esta prueba. La escena anterior a la conexión se ignora. Pulsa Intro una vez por fila, dejando que la vista responda antes de continuar.

| Pulsación | Qué debe verse |
|---|---|
| 1 | Terrenos de caza |
| 2 | La misma zona. Se ignora un mensaje de chat simulado |
| 3 | Villafrey |
| 4 | Zona sin identificar, rutas retiradas y avance desactivado |
| 5 | El enredo sombrío. El contador sigue en 0/5 |

5. Desconecta en la aplicación. Pulsa Intro otra vez en la terminal para que el simulador retire su archivo temporal. Si no tienes Node, sigue con la prueba manual y deja la simulación pendiente.
6. En El enredo sombrío marca **Inferior**. Debe aparecer el norte para el paso al cementerio. Pulsa **No coincide**, comprueba que desaparece el rumbo y pulsa **Nueva instancia**. Comprueba que el progreso sigue intacto. Evita guardar estas simulaciones en las pruebas de campo.
7. Ensaya la ruta manual **Terrenos de caza → Siguiente mapa → Ver permanentes → Ver Villafrey**. Confirma los altares y la mejora solo en el perfil de ensayo. Al pasar a otro perfil su contador debe ser independiente.

## 3. Una sesión real y controlada

- Apunta versión del juego, idioma, Steam o independiente, resolución, escala de Windows y modo de pantalla. Empieza en ventana sin bordes. Crea un perfil separado para este personaje y liga.
- Con la guía manual, comprueba que puedes volver al juego y que nada mueve al personaje. Prueba **Siempre visible** y después **F8 global**, por separado. Apunta si el panel roba el foco o el atajo colisiona. Si interfiere, desactívalo. No cambies la seguridad del sistema.
- Prueba la fijación predeterminada al dar foco al juego. Si quieres comprobar el lector pulsa **Usar Client.txt de Steam** o selecciona manualmente el registro adecuado. Compara «Última escena» con la zona actual y vuelve a abrir AEON sin cambiar de zona para probar la reconexión. Recorre una zona, otra, un portal a ciudad y el retorno. Comprueba que el progreso solo cambia al marcarlo tú. Cambiar de perfil debe detener la lectura.
- Si el nombre de escena falla, vuelve al selector manual. Registra solo zona esperada, zona mostrada y contexto. No compartas registros, identificadores, rutas del disco ni capturas sin recortar.
- Para la brújula del Mausoleo, antes de descubrir la sala sitúa la entrada respecto a la rueda. Comprueba el paso propuesto y pulsa **Abierto** o **Cerrado**. Anota por separado la flecha que salió, el primer tramo que se pudo recorrer y dónde acabaste encontrando la sala. Si no reconoces la rueda, registra una abstención. No uses esta visita a la vez para diseño y evaluación.
- Si aparece una pista en una zona cubierta, comprueba la salida antes de cruzarla. En **Pruebas de campo** indica el parche y el resultado observado. Guarda también los fallos. Si descartaste la pista, recupérala para registrar la observación. Un cambio de zona cierra esa visita.
- Al terminar, desconecta el lector, desactiva el atajo y cierra la aplicación. Verifica que F8 vuelve a su comportamiento habitual.

## Qué anotar para retomar la sesión

| Dato | Resultado |
|---|---|
| Revisión de AEON y parche del juego | |
| Instalación, idioma, resolución, escala y pantalla | |
| Arranque, compacto, restauración y F8 | |
| Cinco pasos del simulador y contador final | |
| Zona real de partida, destino, portal y vuelta | |
| Zona que muestra AEON en cada paso y demora aproximada | |
| Pista y salida real o ausencia de pista | |
| ¿Cambió una recompensa sin confirmación? | |
| ¿Hubo conflicto de foco, bloqueo o bajada de rendimiento? | |

Una sesión satisfactoria solo acredita ese equipo y ese recorrido. La precisión por zona y el coste en FPS requieren más pruebas. [Plan de validación](https://github.com/Ghenwy/aeon-poe2-atlas/blob/main/docs/estado.md).
