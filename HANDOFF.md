# AEON POE2 PathFinder · Relevo local

**Candidato vigente, 16-12-2026.** Usar `local/live/debug/aeon-pathfinder.exe` en esta máquina. El corte local/atlas es anterior. Cabecera con fijación predeterminada y **Usar Client.txt de Steam**. La autorización se da en la aplicación una vez y es revocable. El Atlas tiene 30 fichas de los seis actos. El diario queda en el acto I. Consultar [arranque](docs/escritorio.md), [matriz](tests/MATRIZ.md) y [bitácora](bitacora.md). Próximo paso, contrastar en partida la fijación al recuperar el foco del juego, el nombre de la zona actual, el siguiente cruce y la reconexión sin compartir registros.

## Corte anterior

**Actualización del 16-12-2026.** [Atlas de 14 fichas I–VI](docs/patrones.md) en rama local. Ver [evidencia y límites](tests/MATRIZ.md). El candidato de Windows se compiló en `local/atlas/debug/aeon-pathfinder.exe` porque la versión previa seguía abierta. No confundir la ventana antigua con esta revisión. El jugador ya comprobó la fijación y la pérdida de foco al interactuar. El lector estaba desconectado. Las capturas del Cementerio y la Tumba son casos de diseño. Priorizar la prueba del Mausoleo con mapa parcial, el acceso a la fijación y la reducción de interrupciones. No pedir mapas enteros.

**EN DESARROLLO · 0.1.0-alpha.3 · 15-12-2026.** La meta es acompañar al jugador en escritorio durante todos los actos, hasta la 1.0. El primer acto es un piloto parcial. El MVP y la prueba de Windows son pasos intermedios.

1. Leer AGENTS.md, [PRD](docs/PRD.md), [investigación](docs/investigacion.md) y [bitácora](bitacora.md). Revisar git status, HEAD, diff y archivos nuevos antes de continuar. Origen de la sesión e856305 en main. Rama local test/windows-first-session. La referencia de transferencia queda intacta.
2. Consultar [plan por hitos](docs/ROADMAP.md), [estado](docs/estado.md), [matriz RF](tests/MATRIZ.md) y [pruebas](tests/README.md). La base y el candidato se distinguen en bitácora. Ningún resultado acredita la precisión en PoE 2.
3. **Siguiente observación**. Identificar parche, idioma, resolución y modo. Verificar legibilidad del Atlas manual y retorno de foco. Después probar F8 global por separado. Desactivar si interfiere. El jugador controla PoE 2 y decide si selecciona su Client.txt. Registrar solo zonas, tiempo aproximado y contador antes y después. Probar portal y vuelta según [protocolo](docs/prueba-windows.md). Detener ante falsa confirmación.
4. Si el primer ensayo falla, aislarlo antes de ampliar mapas. Si pasa, recoger pistas, contradicciones y costes comparables. Mantener sin captura, IA en ejecución, automatización del cliente, memoria, semillas, red del juego ni material cartográfico ajeno.
5. Presupuesto adicional 0 €. Esta sesión solo local. Preparar PR por bloque, con revisión de datos y prueba negativa. Actions gratuitas para compatibilidad futura, incluida compilación de macOS. Pages solo para la demo. Sin push, merge, despliegue ni activación de flujos en esta sesión. Documentar límites y próxima acción en cada relevo.

Antes de solicitar recorridos cartográficos, consultar [fuentes y patrones](docs/fuentes-cartografia.md). Empezar por las hipótesis documentadas, comprobar dependencias entre fuentes y usar la partida para refutar o validar cada pista. El cementerio exterior y cada interior requieren reglas distintas.
