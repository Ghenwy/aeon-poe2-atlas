# Bitácora · AEON POE2 PathFinder

Entradas cronológicas. Conservar los bloqueos y añadir su resolución en una entrada posterior. Para cada sesión anotar fecha, versión o revisión, objetivo, avances, comprobaciones, decisiones, bloqueos y próximo paso.

## 2026-12-15 · 0.1.0-alpha.1 · Inicio

**Objetivo.** Preparar el repositorio, conservar la definición del producto y demostrar rutas y orientación sin juego.

**Avances.** Inicializado Git en main. Revisados los módulos enlazados en docs/investigacion.md. Creado el demostrador del Valle del eco con progreso manual y un ensayo independiente de geometría. Registrados los veinte requisitos, prioridades y criterios de aceptación.

**Decisiones.** Windows primero. Preservar macOS mediante adaptadores y pruebas de núcleo. Usar un demostrador web local antes de elegir la interfaz nativa. Priorizar espíritu en la ruta predeterminada. Abstenerse ante posiciones desconocidas y rumbos contradictorios.

**Evidencia.** Node 24 en Linux, 14 pruebas superadas con node --test. Se ha validado la lógica sintética y la sintaxis de los scripts. No se ha medido rendimiento ni precisión en el juego.

**Bloqueos abiertos.** El ejecutable local de Chromium está ausente y el navegador remoto no accedió al servidor de prueba. Prueba visual pendiente. Sin Windows, macOS, cliente, registros reales, Rust ni roles New Wave nativos en este entorno. Pendientes revisión de derechos cartográficos y confirmación de funciones visuales.

**Próximo paso.** Verificar la publicación, lanzar la matriz de CI, ejecutar la prueba de F8 y recopilar marcadores de escena anonimizados en Windows. Mantener RF-001 abierto hasta validar portales y retornos. Mantener el modo sin captura.

## 2026-12-15 · Preparación de la primera publicación pública

**Decisiones.** Integrar la alfa sobre el commit inicial del mantenedor y conservar su licencia MIT. El historial preliminar, las notas internas y la utilidad de creación de repositorios privados se mantienen fuera del árbol público.

**Validación.** Repetir la batería del núcleo sobre el árbol público y comprobar el estado de GitHub Actions tras publicar. La validación nativa requiere pruebas independientes.

## 2026-12-15 · Primera ejecución de CI

Verificados los 18 archivos publicados en main, revisión 729f937. Windows y Ubuntu superaron la batería del núcleo. La [prueba de interfaz](https://github.com/Ghenwy/aeon-poe2-pathfinder/actions/runs/49562599849) falló antes de abrir el navegador. Playwright 1.55 no admite Ubuntu 26.04. Se fija Ubuntu 24.04 solo para el trabajo de interfaz, se actualizan las acciones a v6 y se conserva la matriz del núcleo. Verificar los cuatro trabajos tras el cambio.

## 2026-12-15 · Ensayo de escritorio

**Objetivo.** Desacoplar el lector del registro del juego y compilar el contenedor Tauri en CI. El lector solo empieza tras seleccionar Client.txt y omite la sesión previa. Se ensayan UTF-8 dividido, rotación, truncado y rechazo de chat. El acceso a la ventana y el atajo F8 se activan a petición. Falta conectarlos a la vista de campaña y comprobarlos en el juego.

## 2026-12-15 · Guía del acto I

En c42563e se compilaron ambos ejecutables de desarrollo y pasaron los ensayos del lector sintético. El nuevo panel conecta la guía a las funciones nativas. Se mantienen separados el laboratorio geométrico y el recorrido documentado. La batería local de 20 pruebas detectó que se elegía una tumba como salida después de abrir la puerta del cementerio. Corregida la conexión y repetida la batería sin fallos. Pendiente la prueba de navegador de la guía y la verificación en partida.

## 2026-12-15 · Orientación manual

El recorrido tras Villafrey vuelve a Terrenos de caza y continúa hacia las granjas. Añadidas 12 opciones de pista en cinco zonas, con rumbo aproximado solo en tres de ellas. Se descartan las pistas al cambiar de visita. 22 pruebas del núcleo en local. La guía ya se ha probado en Chromium sobre un registro ficticio. Se añade un ensayo del arranque de WebView2 que necesita que la interfaz responda al proceso nativo.

## 2026-12-15 · 0.1.0-alpha.2 · Web y escritorio

**Web.** La primera consulta de Pages devolvió 404. Se publicó un árbol estático dedicado en gh-pages. [Despliegue correcto](https://github.com/Ghenwy/aeon-poe2-pathfinder/actions/runs/49566559860) y [11 archivos idénticos al paquete](https://github.com/Ghenwy/aeon-poe2-pathfinder/actions/runs/49566746364). En [Chromium](https://github.com/Ghenwy/aeon-poe2-pathfinder/actions/runs/49566432897) se probaron F8, permanentes, perfiles, consulta de escenas EN/ES, ausencia de datos, cambio de pista y anchura móvil. El README usa capturas de esa ejecución.

**Nativo.** En [190a81b](https://github.com/Ghenwy/aeon-poe2-pathfinder/actions/runs/49566432822) Windows x64 compiló con Cargo.lock, superó las pruebas de registro y arrancó el ejecutable hasta recibir confirmación de la vista de campaña por IPC en WebView2. macOS ARM64 compiló en [727f218](https://github.com/Ghenwy/aeon-poe2-pathfinder/actions/runs/49565881613). Validar cada revisión por separado. El núcleo pasó 22 pruebas en Windows y Linux. La versión del juego no se ejecutó en CI.

**Próxima sesión.** Empezar con tools/replay.mjs y el [protocolo de escritorio](docs/escritorio.md). Quedan pendientes las instancias reales, formato del registro español, atajo y foco durante juego, mediciones y revisión normativa antes de avanzar hacia visión. La guía no asigna coordenadas a los patrones reales.

## 2026-12-15 · Conservar el destino

Corregido el cambio de modo al seguir enlaces de una ruta de varias zonas. El botón de avanzar por la ruta conserva el objetivo y el encabezado lo identifica. Al confirmar la recompensa se recupera la exploración. El selector de zona sigue permitiendo abandonar la ruta. Caso de regresión en Chromium desde La orilla del río hasta el desvío por El valle rojo con el rey de las nieblas como destino.

## 2026-12-15 · Estado público de la alfa

El aviso de desarrollo encabeza las dos presentaciones del proyecto, antes del enlace a la demo. Verificados el enlace público, el README y las 22 pruebas del núcleo. Los ensayos sin cliente acreditan el comportamiento del prototipo en condiciones controladas. Siguen pendientes la partida real, la precisión por instancia y el instalador.

## 2026-12-15 · 0.1.0-alpha.3 · Brújula, visitas y cierre antes del PC

**Objetivo.** Comunicar el estado de desarrollo, probar la orientación y dejar preparada la primera sesión en Windows sin depender de una compilación local.

**Avances.** Aviso publicado en [1786ff0](https://github.com/Ghenwy/aeon-poe2-pathfinder/commit/1786ff01d81dc9ab3cba340754215f7d292fa7ae). Se añadió tamaño compacto reversible, F8 con alcance y orden, descarte de pistas por visita, cuaderno de campo local y ocho orientaciones del vado. El [estado](docs/estado.md) relaciona las pruebas y los pendientes con los veinte requisitos. El PRD conserva los criterios originales y aclara el límite de la web móvil.

**Decisiones.** Contar cambios de zona hasta el primer paso y mantener espíritu como prioridad inicial. Reservar el consenso geométrico para el laboratorio. El cuaderno distingue acierto direccional, utilidad de una referencia y falta de pista. Las anotaciones no modifican el catálogo. Limitar esta entrega a preparación y verificación sin cliente.

**Problemas encontrados.** La [primera comprobación del aviso](https://github.com/Ghenwy/aeon-poe2-pathfinder/actions/runs/49570544569) falló por las mayúsculas del tema. Se corrigió para comprobar visibilidad y texto sin depender del estilo. Al revisar las capturas se detectó el nombre de una consulta anterior tras cambiar manualmente de zona. Se limpia el estado y se ignoran las consultas tardías. Se añadió una regresión para una muestra que empezaba en medio de un mensaje simulado.

**Evidencia.** En [57aa3c4](https://github.com/Ghenwy/aeon-poe2-pathfinder/actions/runs/49571818201), 32 pruebas del núcleo en Linux y Windows, incluidas 368 rutas simuladas. Chromium superó los dos recorridos, la vista compacta y el cuaderno. Se revisaron las capturas de la interfaz con perfiles ficticios. El [trabajo de Windows](https://github.com/Ghenwy/aeon-poe2-pathfinder/actions/runs/49571818249/job/152639108120) compiló, probó el lector y verificó el ciclo de tamaño en WebView2. La [revisión inicial del compacto](https://github.com/Ghenwy/aeon-poe2-pathfinder/actions/runs/49569801982) compiló en macOS. La compilación de la revisión del paquete en macOS seguía en cola al preparar esta entrada.

**Paquete.** [Windows x64 de 09fdf1f](https://github.com/Ghenwy/aeon-poe2-pathfinder/actions/runs/49572247606/artifacts/16893614608). ZIP de seis archivos comprobado tras descargarlo de Actions. SHA-256 del ejecutable `169C3C89BAB4C3DF983B316D59E93E588D37B9E8AC18DD39F32AFDFCD860C6DA`. El simulador produjo los cinco pasos y eliminó el archivo y el directorio temporales al finalizar. La prueba conjunta con el selector del escritorio queda pendiente. [Pages](https://github.com/Ghenwy/aeon-poe2-pathfinder/actions/runs/49572319546) desplegó el árbol estático 9f1293d.

**Bloqueos y próxima sesión.** Sin datos de instancias reales, calibración, foco en juego ni mediciones de FPS. Seguir [prueba-windows.md](docs/prueba-windows.md) en orden. Empezar con el simulador, después probar manual, registro, F8 y portal. Corregir incidencias antes de ampliar mapas. Sin captura ni automatización.

## 2026-12-15 · Verificación final y pausa

Resuelta la cola de macOS para el paquete de ensayo. En la revisión 09fdf1f, [32 pruebas por plataforma y los dos recorridos de Chromium](https://github.com/Ghenwy/aeon-poe2-pathfinder/actions/runs/49572247652) superados. En [escritorio](https://github.com/Ghenwy/aeon-poe2-pathfinder/actions/runs/49572247606) se completaron las pruebas del lector en Linux, Windows y macOS y las compilaciones de Windows x64 y macOS ARM64. El ensayo de interfaz nativa se ejecutó solo en Windows. Los cambios posteriores al paquete son de documentación y capturas. En f8660ad la [comprobación de Pages](https://github.com/Ghenwy/aeon-poe2-pathfinder/actions/runs/49573117173/job/152643740975) comparó los 15 recursos públicos sin diferencias. Se pausa el desarrollo hasta la sesión de Windows. No hay resultados de partida.

## 2026-12-15 · Windows 11 local · 0.1.0-alpha.3 sin publicar

**Objetivo y procedencia.** Recuperar el proyecto, establecer la base y comprobar la aplicación de escritorio en el equipo objetivo. Las 60 huellas del relevo coinciden. Tras resolver el bloqueo DNS del entorno aislado se clonó main y se actualizó la referencia remota. HEAD y origen e856305040706e8ea6a98e26ee260b0a0fd213e1, árbol 42971b0bd788b92730948d4af278446ebf351aa0. Comparación de los 56 objetos con la referencia sin diferencias. Lectura de los cuatro anexos, contrato y documentación. Del chat compartido solo se acreditan inicio, índice y tramo final. Se recoge su propuesta de [relevo](HANDOFF.md). New Wave 2.1.0 no localizado en comandos, instalaciones y ubicaciones habituales. Trabajo individual con el método local.

**Base.** Windows 11 x64. Node 24.15, Python 3.13.13, Playwright 1.55.0, Chromium 140, Rust estable 1.100.1 MSVC x64, Build Tools 2022, SDK 10.0.26100.0 y WebView2 159.0.4402.55. Herramientas ausentes preparadas localmente sin cambiar PATH global. PASA Node 32/32, preparación web y nativa, dos recorridos Chromium, Rust 2/2, compilación bloqueada por Cargo.lock en modo offline y smoke del EXE debug con reducción a 400 × 580 y restauración. Sin medición de latencias.

**Fallos reproducidos en e856305 y cambios en guide.js.** Misma batería de ocho casos en copia de referencia y candidato, cuatro fallos frente a cero. El primer intento del test de dos ventanas necesitó un contexto compartido explícito en Playwright. Ese error de preparación no se contó como defecto.

| Impacto y reproducción | Antes | Candidato |
|---|---|---|
| Alto. Abrir dos pestañas, confirmar espíritu en la primera, cambiar perfil en la antigua y recargar | Bruja regresaba de 1/5 a 0/5 | Se compara la copia leída antes de escribir, se avisa y conserva 1/5. Sin garantía de escritura atómica simultánea |
| Alto. Cargar una copia incompatible y cambiar de zona | La primera escritura sustituía la copia | Bloquea guardado y conserva bytes. No repara el dato incompatible |
| Alto potencial. Resolver la selección después de cambiar perfil | La interfaz iniciaba poll_log con otro perfil | Descarta respuesta y libera lector. Orden forzado con IPC simulado, pendiente reproducibilidad humana |
| Medio. Desmarcar todo, elegir un destino temporal en F8, confirmar y recargar | Explorador perdía sus filtros y quedaba vacío | Conserva preferencias desactivadas y recupera sugerencias |

**Repetición.** PASA la base en el candidato y las ocho pruebas de regresión. [Integración](tests/integration/replay.py) con replay.mjs, fichero temporal, lector Rust real y transporte sustituido. El ensayo interactivo manual avanzó antes de conectar, sin resultado válido. [Selector nativo](tests/e2e/selector.py) con EXE, IPC real y otro fichero sintético. Primera automatización no habilitó Desconectar. Al verificar el nombre directamente en el control del diálogo antes de aceptar, pasó. Orilla inicial, Terrenos de caza, misma zona tras chat, Villafrey, desconocida sin rutas y El enredo sombrío, siempre 0/5. Desconexión, norte, descarte y nueva instancia sin premio. Temporales retirados.

**Experiencia.** [E2E Windows](tests/e2e/windows.py) automatizado sobre ejecutable local. El primer F8 sin asegurar foco no abrió el panel. El cierre y la limpieza requirieron desconectar Playwright y esperar el desbloqueo del perfil. Con foco comprobado pasaron F8 local, cancelación, orden, restablecer, recorrido del README, 0/5 tras altares, 1/5 tras confirmación, reinicio y Duelista independiente. Falta prueba manual de esa ruta. Sin veredicto Last User. No se validaron F8 global, rendimiento, cliente, cartografía o Mac.

**Continuidad.** [Matriz](tests/MATRIZ.md) y [hoja de ruta](docs/ROADMAP.md) hasta 1.0 para todos los actos. Siguiente paso, guía manual en Steam, foco y legibilidad antes de activar opciones. Sin incremento de versión, push, Actions ni publicación. Para volver a comparar, usar copia limpia de e856305 y el [protocolo](tests/README.md), sin borrar perfiles.

## 2026-12-15 · Primer contraste de campaña en español · d7fb41d

Fuente visual aportada por el jugador, sin conservar imagen ni chat. El cliente muestra Cementerio de los eternos, el enlace a El enredo sombrío y la misión Lamentos entre lápidas, que pide buscar la Tumba de la consorte y el Mausoleo. Steam figuraba en inglés en el manifiesto, pero la interfaz observada está en español. Modo de pantalla y parche sin confirmar.

Contraste independiente en Node con Campaign.resolve, defaults y suggest, sin historial. El nombre resuelve a cemetery y se ofrecen Asinia por tomb y Draven por mausoleum, sin rumbo cardinal ni cambios de progreso. Coinciden los dos destinos con el texto de misión. El orden, la ubicación de cada acceso y el estado del personaje no se deducen de la imagen. No acredita lectura automática ni superposición. Siguiente paso, comparar el panel manual en el EXE con el cliente y comprobar retorno del foco.

## 2026-12-16 · Fijación en Windows · d7fb41d

El jugador necesitó indicaciones para localizar Siempre visible dentro del desplegable del registro. La captura aportada muestra fijación marcada, F8 global apagado y lector desconectado. Consulta de solo lectura al sistema sobre AEON, WS_EX_TOPMOST activo, ventana sin minimizar y DPI 96. Falta observar visibilidad, obstrucción y foco al volver al cliente. Mejora propuesta para RF-005, mostrar un control de fijación con estado reconocible en la cabecera normal y compacta, independiente del registro. Verificar que se encuentra sin ayuda y que se puede desactivar.

## 2026-12-16 · Compacto sobre PoE 2 · d7fb41d

Observación del jugador mediante captura, sin archivar imagen ni chat. AEON visible a la izquierda en selección manual del Cementerio de los eternos. En esta escena deja libres personaje, minimapa, misiones y barras, pero oculta parte del terreno y el contenido inferior exige desplazamiento. Asinia y Draven concuerdan con los dos destinos de la misión. El contador 0/1 solo mide la tarea local de la puerta, mientras las filas muestran requisitos de otras zonas. El texto «Para obtener La puerta y Lachlann» confunde requisito y recompensa. Propuesta de aceptación del compacto, distinguir la puerta y sus dos requisitos de un vistazo, sin inferir su estado ni mostrar un rumbo inventado. Pendiente comprobar retorno de foco por observación del jugador antes de probar F8 global.

## 2026-12-16 · Foco en partida y límite de orientación · d7fb41d

RF-005 parcial. El jugador confirma que puede jugar con la guía fijada. Al pulsar AEON pierde el foco de PoE 2 y necesita otro clic en el cliente para recuperarlo. FALLA el criterio de uso pasivo. No equivale a una medición de FPS. El host solo fija la ventana y solicita foco al procesar F8 global. El cierre del diálogo no lo devuelve. F8 global todavía sin ensayo en partida.

RF-008 abierto. El jugador observa ausencia de flechas. Landmarks.guidance para cemetery devuelve null. No hay observaciones direccionales para las tumbas ni seguimiento de posición. Mantener la abstención y explicar que se conoce el destino pero falta el rumbo. Próximo control, modo pasivo reversible con paso de clics y vía segura de recuperación antes de probarlo con el juego. Separar el ensayo del foco de la investigación de referencias.

## 2026-12-16 · Cementerio con exploración parcial · RF-008/009/011–014/018

Dos vistas TAB facilitadas por el jugador, sin guardar imágenes ni chat. Al inicio se distinguen transportador, Lachlann, punto de control y conexión con El enredo sombrío. Tras explorar, esas referencias aparecen desplazadas juntas hacia abajo a la izquierda y se ve más trazado. Son dos momentos del recorrido, no dos muestras independientes. Comparar posiciones relativas al transportador y conexiones transitables. No interpretar el borde de exploración como pared ni una tumba aún invisible como ausente. Falta comprobar qué relaciones se mantienen o distinguen variantes entre instancias. No hay rumbo demostrado a ninguna tumba.

Criterio para el piloto manual, aceptar observaciones parciales, conservar alternativas y mostrar un primer tramo solo por acuerdo de candidatos respaldados. Si falta evidencia, pedir la siguiente referencia discriminante. Validar después con la primera entrada identificada y su cruce previo sin exigir mapa completo. La comparación automática de imágenes sigue aplazada.

## 2026-12-16 · Recuperación de patrones y fuentes

Corregido el orden del trabajo. Investigar y contrastar antes de solicitar ejemplos de campo. [Inventario](docs/fuentes-cartografia.md) de Act Decoder, manual, rama de actualización y proyectos relacionados. Las tres láminas exteriores del cementerio son ejemplos no concluyentes. Se contrastaron Mobalytics, Definitiv Guide, PoE2DB, guías y repositorios derivados. La nueva vista del jugador acredita la entrada a la Tumba de la consorte cerca de un punto de control y la Proclamación de Asinia. Misma visita de diseño, sin guardar captura ni chat. No demuestra el rumbo a Draven. Próximo paso cartográfico, contrastar las familias de la Tumba y la rueda del Mausoleo con datos de versión y criterios de descarte, sin importar material ajeno. Sigue pendiente el ensayo de foco. Sin cambios de aplicación.

## 2026-12-16 · Atlas manual I–VI · revisión 1

Base local 05a5032. Auditoría 43e63d3. Método del equipo, ruta FUNCIÓN. New Wave 2.1.0 no localizado. Hipótesis inicial, poder tomar una decisión útil con una fracción del mapa sin modificar recompensas. Antes había 32 pruebas de Node, ninguna ficha del Atlas ni consulta equivalente para el Cementerio en el panel compacto. Se mantiene la guía de progreso del acto I.

- [Auditoría](docs/patrones.md) de 331 JPEG, 330 contenidos, 80 grupos, incluidos 19 de las series p. Revisión por miniaturas y detalle focal. En V y VI se consultaron conexiones y guías de recorrido. El inventario no mide aciertos. La lectura de repositorios derivados sigue siendo focal.
- Dos mapas de diseño observados en la partida. El Cementerio tiene varios controles alejados de los accesos. En la Tumba se repite el nombre del Cementerio con dos símbolos diferentes. Referencia de entrada junto al transportador. Sin imágenes, identificadores ni registros del jugador en Git. La guía manual seguía proponiendo los dos interiores con lector apagado. El jugador confirma juego normal con la ventana fijada y pérdida de foco al interactuar. Queda abierta la fricción de uso.
- [Consulta](src/catalog.js) de 14 fichas, 5 con primer tramo tentativo. Se borra al salir, cambiar de ficha o recibir escena. V y VI sin flechas. La función se puede retirar por ficha con disabled y recompilación, o revirtiendo localmente el commit de aplicación y regenerando los paquetes. No requiere migrar perfiles.
- Windows rechazó sobrescribir el EXE abierto. Se compiló con Cargo offline y bloqueo de dependencias en local/atlas/debug/aeon-pathfinder.exe. SHA256 9A303D3D05CFCDA7FD56C50382AC30856B182489380F79E22889CBE2F1239083. Se dejó la instancia anterior intacta. El primer control de ventanas era demasiado amplio y hubo un cierre tardío de WebView2 (145). Se verifica la ventana de AEON por PID y título antes y después y se reintenta la limpieza temporal. Se comprobó que la carpeta temporal del fallo ya no existe.
- [Pruebas reproducibles](tests/README.md). PASA 39 Node, 2 Rust, 8 regresiones, integración sintética de cinco lecturas, guía y laboratorio Chromium. PASA Atlas Chromium a 320, 400 y 1280 px y WebView2 debug oculto, incluidos cambio de perfil, recarga, F8 local, contradicción y estado intacto. Archivos de aplicación cotejados con site y dist. Se añade la prueba estática al flujo existente para futura revisión. Sin disparar Actions.
- LISTO_PARA_REVISION para la consulta local. INCONCLUSO para orientación, rendimiento, foco del candidato y utilidad en juego. El recorrido del README se cubrió de forma automatizada, falta repetirlo manualmente en esta compilación. No se repitieron el selector nativo ni el F8 global. Sin validación nueva en macOS. Ningún hito cerrado.
- Siguiente bloque de mayor valor, comprobar una predicción antes de revelar la sala en el Mausoleo y contrastar el caso lateral, facilitar la fijación y reducir clics. Ampliar por actos con evidencia reservada. Preparación local en dos commits, sin push, PR remoto, merge, publicación ni gasto adicional.

## 2026-12-16 · Fijación, zona automática y conexiones I–VI

Base 46fa2d8, rama test/windows-first-session. Método local, defecto reproducido y ampliación de función. El jugador comunica que al volver a PoE pierde de vista la aplicación y que no carga la zona presente al abrir. Pide ambos comportamientos por defecto.

- Referencia aislada. El estilo Win32 de la ventana propia en WebView2 oculto pasó de desactivado a activado al marcar la opción y volvió a desactivado en el segundo proceso. La lectura inicial del puente con una escena completa de Tumba ya escrita produjo nombre vacío. El lector anterior comenzaba deliberadamente al final. No se atribuye el fallo a pantalla exclusiva ni a una traducción sin evidencia.
- Se lleva la fijación a la cabecera y se activa inicialmente, respetando la preferencia posterior. La zona automática ofrece la instalación estándar de Steam detectada. El primer clic del jugador selecciona el registro y autoriza conservar su ruta mediante Rust en el dispositivo. Reconexión al iniciar, consulta inicial acotada y seguimiento. Se puede pausar, olvidar o leer solo cambios nuevos. Solo se comprobó la presencia del archivo real. No se leyó su contenido en la sesión ni se modificó el juego.
- [Atlas](docs/patrones.md) con 30 fichas. Ampliación de 16 zonas, desvío del laúd sin flecha, cotejo individual de diez láminas más y contraste con fuentes por acto. 126 pares de conexión intraacto. Si se detecta una zona cubierta de II–VI la guía muestra la ficha correspondiente y no reutiliza la ruta del acto I.
- Candidato debug local/live/debug/aeon-pathfinder.exe, SHA256 1D8B479C1991CCCD9DBE8E12BEED309A30D534A6FD3206FEB686821C8D023E61. Directorio separado para respetar la ventana ya abierta. Cargo offline y locked. PASA Node 42, Rust 3, regresión 8, guía y laboratorio Chromium, integración sintética de lectura inicial y cinco cambios, Atlas a 320/400/1280 y WebView2 oculto. live.py verifica la conexión por botón, título de las seis etapas, control desconocido, contador, preferencia real de ventana, reconexión y olvido en tres procesos temporales. [Ejecución](tests/README.md).
- LISTO_PARA_REVISION local. INCONCLUSO en partida para la zona real, foco, precisión y costes. El flujo del README se cubrió de forma automatizada. Pendientes prueba manual, selector alternativo en este binario, prueba nativa de macOS y revisión del parche. Reversión, olvidar el registro desde la cabecera y volver al ejecutable de referencia. El diario conserva su formato. Sin publicación, GitHub remoto, acciones sobre el cliente ni coste adicional.
- Siguiente prueba con el jugador cuando esté a salvo, observar título de zona al conectar, cambio natural, foco al volver al juego y siguiente apertura. Si la escena real difiere, registrar únicamente resultado depurado. Mantener el plan hacia 1.0.

## 2026-12-16 · Primer cruce confirmado y brújula de visita

Base 8a0ef03 en test/windows-first-session. El jugador confirma con PoE 2 en su sobremesa la identificación de la zona presente (sin concretar el nombre), un cambio al Cementerio de los eternos y que AEON permanece encima al volver al juego. No se midieron tiempo, progreso, reconexión al reiniciar ni portal. Esta observación pertenece a la versión previa a la brújula.

El jugador precisa que necesita una flecha mientras juega. Se descartó la idea de ampliar el texto en compacto. Revisión del contrato RF-007 a 014 y 018, las referencias de campaña y el código. La consulta del Atlas borraba el rumbo al cerrarse. La prueba nueva ante la base falló al buscar el selector visual en el Mausoleo. Se añadió la [brújula de visita](docs/patrones.md) con selección por sectores, paso confirmado, edad y traslado explícito desde el Atlas. La captura puntual sigue aplazada. La rueda sirve para proponer un primer tramo de prueba hacia Draven, sin afirmar dónde está la sala. El exterior del Cementerio no aporta consenso para señalar una tumba.

- PASA en Windows 11 con Cargo offline y locked. 42 Node, 3 Rust, 8 regresiones, guía, laboratorio, integración con simulador y Atlas en Chromium 320/400/1280. Revisión visual a 340 px en Chromium, corregido el contraste de Abierto. PASA WebView2 oculto con perfil y registro sintéticos en atlas.py y live.py. Ocho orientaciones, paso cerrado, traslado y retirada, cambio de escena, Vastiri contradictorio y contador intacto. [Matriz](tests/MATRIZ.md) y [reproducción](tests/README.md).
- Candidato aislado local/field/debug/aeon-pathfinder.exe, SHA256 8F983BF354C45D594AC141CFA3FCD03277410F4C89FD37570B34E3FFAA5F468A. Volver a local/live para retirar el cambio. Sin alterar la ventana de juego, instalar, abrir registros del jugador, publicar, activar Actions ni incurrir en coste adicional.
- LISTO_PARA_REVISION local. INCONCLUSO para el acierto real y el esfuerzo de interacción. Pendientes recorrido manual del README en esta revisión (automatizado en Chromium), macOS, mediciones de foco y rendimiento, calibración geométrica, más variantes y contraste en instancias reservadas. Próxima evidencia, contrastar en la rueda una propuesta antes de descubrir la sala y anotar el primer tramo recorrido, incluyendo el caso lateral. Ningún hito cerrado.

## 2026-12-16 · Recuperación del diseño y brújula de mapa parcial

Base local e915050, rama test/windows-first-session. El origen consultado en GitHub continúa en e856305, corte de la transferencia de 56 archivos. Se revisaron los cuatro documentos de arranque, el PRD consolidado, sus veinte requisitos, pruebas, investigación, evolución y hoja de ruta. New Wave 2.1.0 no localizado. Trabajo individual según la metodología local, ruta de función. Sin cambios en la referencia ni en el PRD.

**Contexto recuperado.** Tras un acceso web fallido, la vista compartida de la conversación permitió recorrer los 55 turnos de su índice y recuperar los intercambios centrales de diseño, concepto v2, PRD visible, decisiones de publicación históricas, estrategia de pruebas y traspaso. Algunos turnos solo exponen la duración de procesamiento. No se presupone que todo adjunto histórico sea accesible. Las primeras ideas de fork y de usar F8 para analizar quedaron superadas por código propio, F8 para configurar y F9 solo propuesto bajo revisión. La prioridad es que AEON sitúe al jugador y proponga un giro con el mapa parcial. Debe conservar la opción manual y la salida con aviso, sin exigir que el jugador deduzca previamente el rumbo. [Definición y evidencia](docs/brujula.md).

**Investigación.** Nuevo contraste del manifiesto con las 331 entradas de la auditoría previa. 330 contenidos distintos y 80 grupos, de los que 22 tienen raíz blanca. Examen individual de las 22 láminas de g1_7, g1_8 y g1_9. Las fuentes discrepan sobre el Cementerio. Se conservan las puertas como referencias y se evita asignarles un lado fijo. [Proyectos y guías](docs/fuentes-cartografia.md) · [Selección por acto](docs/patrones.md). Sin importar ilustraciones o código ajeno. Las guías y derivados no acreditan partidas independientes.

**Cambio local.** La base manual falló la prueba nueva por ausencia del lector de mapas. Se añadió un laboratorio de escritorio opcional con selección de un PNG existente en dos zonas. Calcula cruz, entrada y accesos, registra contornos relativos entre dos observaciones y prueba el primer paso hacia un acceso o hacia la frontera. Separar exploración, puerta y llegada evita afirmar que se conoce una recompensa. La primera aproximación con un rayo aislado resultó sensible a la rejilla. Se exige una apertura con rayos vecinos y acuerdo de cuatro escalas de muestreo. El acceso al Mausoleo en el exterior revelado se queda sin rumbo por desacuerdo. La comparación de formas falló antes de incorporar el registro y después vetó una forma sintética incompatible. Los umbrales son experimentales.

**Evidencia.** Windows 11 x64, compilación debug con dependencias locales bloqueadas, local/tab/debug/aeon-pathfinder.exe, SHA256 27585FBC8CAF1EB2E3BEDFB53C330957F01E371B92B08122C9DB10F870A5EF4A. PASA Node 52, Rust 3, regresión 8, guía y laboratorio Chromium, integración del lector, Atlas a 320/400/1280 y pruebas ocultas de WebView2 con perfil y registro sintéticos. El recorrido del README se cubrió de forma automatizada. Se corrigió el contraste del botón y se inspeccionó la presentación de la brújula en compacto. Reproducción en Chromium a 340 px y WebView2 con cinco imágenes de diseño y dos sin TAB. Tres comparaciones continuas del mismo exterior, 113/119, 1896/2198 y 2493/2585 puntos frente a 23, 386 y 478 en el mejor control desplazado. Es coincidencia de contornos. Se comprobó retirada de la flecha al elegir solo Draven, retirar la imagen, cambiar de perfil, repetir la escena y recibir una desconocida. Contador 0/5. [Matriz](tests/MATRIZ.md) y [ejecución](tests/README.md).

**Límites y reversión.** LISTO_PARA_REVISION para el ensayo aislado. INCONCLUSO para orientación de campo. Cuatro vistas del mismo exterior y una del interior a una sola escala en español. Cero instancias de evaluación independientes. Quedan la prueba manual del nuevo recorrido, interferencia y foco, atajo global, geometría de variantes, mediciones de P95 y FPS, cliente real y macOS. Sin F9 ni captura del juego. Volver a local/field o compilar con --native sin --tab-lab. Se regeneró dist/ en modo ordinario y se verificó la ausencia de módulos de ensayo tanto allí como en site/. Sin procesos de prueba abiertos. Binarios, scripts auxiliares y vistas de la propia app quedan en local/ ignorado. Sin registros personales en la prueba, publicación, push, merge, Actions ni coste adicional.

**Siguiente paso.** Localizar la rueda del Mausoleo en un mapa parcial y enfrentar al menos dos recorridos con el mismo comienzo y distinto primer giro. Separar visitas de diseño y evaluación, incluir el paso bloqueado, registrar la predicción antes de ver la sala y contrastar el foco sin pedir mapas completos. Ningún hito cerrado. La [planificación hasta 1.0](docs/ROADMAP.md) conserva toda la campaña.

## 16-12-2026 · Primer giro, aproximación y estabilidad del TAB

Base 28500e6. Trabajo local en la rama de prueba. En terreno libre se reprodujeron 146 sectores erróneos en 360 rumbos por el orden de desempate. Al mover las mismas cinco vistas hasta 20 px, 14 de 85 proyecciones cambiaron la decisión. Con un incremento uniforme de dos niveles de brillo se perdió el título en las cinco.

Se corrige el rumbo en suelo libre, se comprueba la conexión del primer tramo redondeado y se mantiene el rodeo cuando hay obstáculo. Rejillas centradas en la cruz y compensación de brillo con dos tonos. [Método y resultados](docs/brujula.md#estabilidad-de-la-proyección). Node 60/60, Rust 3/3, Atlas, guía, navegador, reproducción del registro ficticio y ocho regresiones de campaña. WebView2 oculto con perfil temporal y Chromium a 340 px repitieron las siete imágenes, sin progreso inferido. Se verificó la invalidación en una escena repetida y desconocida. P95 de cálculo en Chromium 184 ms en 165 ejecuciones con variaciones, sin decodificación ni juego. [Repetir](tests/README.md#control-de-estabilidad-tab).

LISTO_PARA_REVISION del banco local. INCONCLUSO el giro real, foco, coste jugando, otras instancias y macOS. El ejecutable de prueba local/bearing queda separado de local/tab, al que se puede volver cerrando antes el otro. Sin cambios de perfil, cliente, publicaciones, Actions ni coste adicional. Próxima prueba con una observación recortada del Mausoleo posterior a Draven confirmada por el jugador. Es diseño, queda fuera de evaluación a ciegas. Resolver el cruce, entradas y límites sin usar la posición final como predicción.

## 16-12-2026 · Rueda, portal y primer giro con mapa parcial

Base 3b80640. El jugador confirmó que los dos recortes del Mausoleo proceden de una sola visita posterior a encontrar a Draven. [Detección, resultados y límites](docs/brujula.md#rueda-del-mausoleo-y-retorno). Se compararon las cinco vistas de Definitiv Guide, diferenciando una isla central con arcos de un cruce de pilares. No se incorporaron recursos de terceros.

Se amplió la búsqueda de la cruz, se separaron puerta y portal de vuelta y se adaptaron los umbrales de contorno a la opacidad. Las cuatro rejillas coincidían en un recorrido falso a la entrada por el exterior sin explorar. El nuevo filtro retira esa propuesta. En la primera vista no se detecta la rueda. En la segunda, las cuatro escalas proponen ← para alcanzar la salida SO, incluso usando solo los entornos de cruz y entrada. Ocultar también la entrada retira la flecha. La confirmación manual de un fragmento permite volver al Cementerio sin marcar el otro. No equiparar observación con premio.

67/67 Node, 3/3 Rust, 8/8 regresiones, guía, Atlas, navegador y reproducción simulada. Chromium y WebView2 oculto con perfil temporal, siete vistas de diseño y dos controles sin TAB. Mismo resultado en las 85 traslaciones y 105 niveles de la prueba de estabilidad de cinco vistas y dos controles, P95 de cálculo de 219 ms en 165 ejecuciones positivas. La ocultación del desenlace se probó solo en Chromium. [Instrucciones](tests/README.md#ensayo-de-la-rueda).

LISTO_PARA_REVISION local. INCONCLUSO el uso de campo, sin nueva instancia ciega ni prueba de movimiento. Próximo bloque de foco y presentación pasiva. Volver a la compilación habitual sin --tab-lab para desactivar el ensayo. No se tocó el juego ni el perfil real. Sin captura, F9, push, Actions, publicación o coste.

## 16-12-2026 · Solo brújula en Windows

Petición del jugador tras perder el foco al clicar en AEON. [Visor de juego](docs/brujula.md#visor-pasivo--windows) separado del panel con entrada. Cierre al recuperar el panel, zona y giro por canal efímero, retiro en 30 segundos y modo manual secundario en el ensayo. Se corrigió el error al fallar F8 global.

Corte local de Windows x64 con TAB, SHA-256 `8C9F51CFD0A72A9AC1D0E407D087655FD260D4368CFF7768A77CB1F7A4E248D1`. PASA Node 67, Rust 3, Chromium con ocho regresiones de campaña, Atlas, guía, laboratorio y simulador, WebView2 con perfil temporal, nueve PNG de diseño/controles, visor y consulta de punto Win32 con control negativo. Ver [matriz](tests/MATRIZ.md). LISTO_PARA_REVISION del banco local. INCONCLUSO en juego para foco, paso real de clics y primer movimiento. Próximo bloque, revisar la vía de análisis puntual autorizada por el jugador. Sin publicaciones.

## 16-12-2026 · F9 bajo demanda, solo Windows local

Se revisaron las reglas para aplicaciones de GGG y las condiciones de uso. Ante la pregunta expresa, el jugador autorizó F9 experimental con TAB abierto, una lectura de la región del mapa por pulsación y descarte inmediato. Sin portapapeles. La [decisión](docs/vision-puntual.md) no habilita publicación, automatización ni captura continua. F9 apagado al arrancar. La activación siempre corresponde al jugador.

Se separaron el permiso, el recorte de ventana, la máscara y el cálculo. El recorte ocultó parte del rótulo de vuelta en una vista. Se recuperó comparando el fragmento restante con la entrada completa y el símbolo, sin reducir la exclusión de privacidad. [Pruebas](tests/README.md#ensayo-local-f9) con nueve imágenes ya conocidas. El recorrido del visor propone ← en la rueda de diseño. Se retiran rumbos ante falta de permiso, datos tardíos y falta de referencias. Se mantiene la vía manual.

Ejecutable optimizado separado de los anteriores, SHA-256 `46B96D114A36B622709945DE3CAA37868F4586ED60EBC68D1B86A82B215EB0E7`. PASA Node 70, Rust 8 con característica experimental y 3 habitual, pruebas de Chromium y ocho regresiones de campaña. WebView2 en perfil de ensayo con denegación de F9, visor y consulta de destino, nueve PNG, fases de registro y Atlas. LISTO_PARA_REVISION del banco local. INCONCLUSO el uso con cliente de juego, la latencia completa, el primer movimiento y la precisión reservada. Siguiente paso, una pulsación voluntaria durante el juego y ampliar la localización con mapa parcial. Sin publicación, activación por el agente o gasto.

## 16-12-2026 · Alineación entre observaciones manuales

[Referencia por contornos](docs/brujula.md#referencia-por-contornos) sin encadenar posiciones estimadas. PASA Node 72, incluida la regresión que exigía rechazar referencias arbitrarias fuera de la imagen. Adaptador de Rust y Chromium en 7 vistas con TAB y 2 sin TAB. Cuatro alineaciones útiles, 17 rechazos y siete controles al ocultar la entrada. LISTO_PARA_REVISION en banco. No hubo captura de juego por el agente. Pendiente solucionar el fallo en partida del primer ejecutable F9, anterior a esta mejora. Sin publicación.

## 16-12-2026 · Primer fallo de campo F9 y segunda edición

[Incidencia](docs/vision-puntual.md#incidencia-en-el-cementerio). FALLA el corte 0358a21 en partida. El jugador confirma la ausencia de respuesta útil. Visor y zona correctos. La combinación de textos evidencia F9 recibida y señal insuficiente. La causa de la falta de señal queda abierta. F8 global también pendiente. El marcador de la Tumba estaba parcialmente cubierto por un rótulo.

Segundo ejecutable local optimizado para Windows, SHA-256 `6D7025B47AF0E15F73CB85C3601E5DD75A3D8CC319CD8431EB8D1AFB43C79425`. Una sola transferencia de la región visible con consentimiento actualizado, controles de monitor, foco y obstáculos, motivos de rechazo y contador. Se mantiene la edición anterior sin modificar. El agente no obtuvo imágenes de la partida. Se consultó geometría de ventanas para diagnosticar el problema. Ocho puntos de prueba sobre el cliente a 2560 × 1440.

PASA Node 73, Rust 10, Chromium, 8 regresiones de campaña, WebView2 oculto, visor y consulta de destino, controles de acceso, Atlas y cambios de escena. Cuatro nuevos recortes de diseño, con dos rumbos hacia la Tumba en simulación a resolución de juego y dos abstenciones con puerta visible. LISTO_PARA_REVISION del banco local. INCONCLUSO v2 en partida y precisión real. Siguiente paso, confirmar el resultado con una pulsación física del jugador, aislar el comportamiento del menú F8 y distinguir destino visible de primer tramo. Sin publicación ni gasto.

## 16-12-2026 · Marca y respuesta del menú

Corregida la salida silenciosa del menú fuera de la guía de campaña. El código desarma F9 al volver mediante F8 global y ante la destrucción del visor. El ensayo oculto rechaza el registro de F8 global. [Marca y aguja](docs/brujula.md#marca-de-un-acceso-sin-ruta) en estados separados. PASA Node 73, Chromium con cuatro recortes del incidente, nueve controles anteriores, marca NO, caducidad y regresiones. WebView2 debug aislado con menú en siete escenas y una desconocida, Atlas, visor y pruebas PNG. LISTO_PARA_REVISION local. INCONCLUSO el atajo físico y movimiento en juego. No se modificó la versión entregada para contraste de F9 v2. Próximo bloque, explorar con referencias comunes entre zonas.

## 16-12-2026 · Resultado de v2 y referencias comunes

FALLA en campo. El jugador recorrió toda la Tumba pulsando F9, sin una sola flecha. [Diagnóstico](docs/vision-puntual.md#campo-con-v2). No reducir este resultado a dos recortes de pantalla. La zona sí cambió, el contador avanzó y al menos hubo rechazos de foco y alineación. Falta un camino de código de avance para la Tumba. No guardar datos personales ni imágenes. Próximo paso prioritario, resolver ese recorrido parcial y recuperar el visor sin reiniciar.

En un corte distinto a la v2 se ensayó la identificación común de hitos. PASA Node 77, Rust 10 y 3 en edición ordinaria, WebView2 debug aislado con visor, escenas y controles de permiso, Chromium, regresión y cinco recortes del Cementerio ajustados a resolución de ensayo. Regreso al transportador en siete vistas previas y cinco recortes, ocho primeros tramos estimados y cuatro marcas. Exploración de frontera aislada con cinco sugerencias en doce vistas. Son repeticiones de desarrollo, no un porcentaje de acierto. LISTO_PARA_REVISION de laboratorio. INCONCLUSO fuera de estas muestras. No se ha reemplazado la v2 ni realizado publicaciones.

## 16-12-2026 · F9 v3 y límite de la exploración local

El itinerario transmite el destino interior. Se ensaya un primer movimiento hasta una apertura cercana, con [control de paredes y consenso](docs/brujula.md#pasillo-cercano-de-la-tumba). Mejoras en el contador, rechazo de foco y reinicio del contorno al perder la correspondencia. PASA Node 81, Rust 10, Chromium, regresiones, WebView2 oculto de Windows, visor y límites del permiso. Dos recortes de diseño de la Tumba con giro, 14 vetos y 24 proyecciones sintéticas de pasillo. Cinco recortes del Cementerio, tres flechas y dos marcas. Tiempo de consumo de paquete a decisión en la compilación optimizada, 194,3 ms inicial, P95 de 20 repeticiones posteriores al calentamiento 168,5 ms. No se ha medido la latencia completa.

FALLA la utilidad de la brújula en la Tumba. [Caso con F9 ×19](docs/vision-puntual.md#avance-interior-con-v3) sin giro, pese a la posición reconocida por el visor. La reproducción en frío no tiene la referencia histórica del jugador. La apertura superior queda fuera de los 200 píxeles de búsqueda. Prioridad, navegación temprana y continuidad entre bifurcaciones hasta un límite visible más lejano. Conservar la compilación v3 y contrastar el cambio sin reclamar otra ronda de exploración al jugador. Solo trabajo local.

## 16-12-2026 · Tramos entre cruces, v4 y v5

La v4 ensayó el primer tramo común y el giro siguiente con una captura de desarrollo de la Tumba. La [v5](docs/vision-puntual.md#cruce-de-la-tumba-y-v5) comparte el cálculo con las zonas conocidas de los seis actos en modo exploración. El visor separa paso inmediato y giro posterior. La puerta cercana veta una sugerencia lejana que apareció al generalizar el motor. Se conserva la retirada de la flecha ante falta de contorno o conflicto.

PASA en Windows. Node 89, Rust 10 de ensayo y 3 ordinarias, Chromium, integración del registro ficticio, ocho regresiones de campaña y WebView2 aislado. Reproducción del cruce ↑ después ↗, cuatro vetos y P95 parcial 136,6 ms en 20 repeticiones. Otras dos vistas de la Tumba con 14 vetos, cinco recortes de puerta y siete vistas de diseño más dos controles sin TAB. La prueba sintética de 38 escenas y 232 solicitudes distingue llegada al cruce con dos opciones de la pérdida de referencia. Mantiene el transportador visible y cierra por turno cada ramal. [Reproducción](tests/README.md#cruces-reproducibles-sin-el-juego).

LISTO_PARA_REVISION de laboratorio. INCONCLUSO en partida. La secuencia de nueve indicaciones termina en una abstención en el décimo punto. Una sola posición observada. Sigue abierto el resultado negativo de campo anterior hasta probar v5 con exploración temprana en instancias reservadas. No se ha medido el acierto hacia Asinia. Siguiente trabajo, [evaluación independiente](tests/last-user/README.md#evaluación-independiente-de-la-brújula) con mapas parciales y contornos nuevos por familia. Comprobar la latencia completa y el foco.

Cierre autorizado para el código mediante rama, PR, merge y demostrador estático por separado. Sin distribución de la variante F9 ni material privado. Comprobar la revisión y los resultados de Actions en GitHub al reanudar. Las validaciones locales anteriores son independientes de ese resultado.

## 22-12-2026 · Visor, navegación desde la entrada y alcance de Ctrl+C

LISTO_PARA_REVISION el [análisis de la v5 y las referencias](docs/analisis-overlay.md). La base local y GitHub coincidían en `da3e196`. Los flujos de la integración anterior, incluido [escritorio](https://github.com/Ghenwy/aeon-poe2-pathfinder/actions/runs/49719354087), terminaron correctamente. Revisadas las dos láminas de Villafrey, las fuentes de campaña y el alcance de las entradas externas. Solo documentación local. Sin cambios en ejecutables, permisos, PRD o publicaciones.

En Windows, 89 pruebas de Node, recorrido automatizado de la guía y 232 solicitudes sintéticas de cruce correctas. En la v5 aislada, el visor deja pasar el ratón sin alterar el foco entre ventanas de ensayo. En Villafrey, las vistas compacta y normal ocultan la brújula. Con el adaptador simulado, volver al panel borra el rumbo de exploración y revoca la lectura. Se detectó un posible solapamiento dependiente del tamaño y la escala. La maqueta separada se comprobó en Chromium entre 320 y 736 píxeles.

INCONCLUSO el acierto temprano en partida. El jugador informa de utilidad aún baja. Pendientes la prueba manual en juego, la medición por instancia y escala y la comprobación específica de macOS. Siguiente paso propuesto, separar el estado de navegación del permiso de F9 y del tamaño del visor, con un esquema inicial independiente de la captura. Conservar los controles negativos del cruce. Sin lectura del portapapeles ni análisis de susurros.

## 22-12-2026 · De la v6 a la v6.2 · Brújula, misiones y Mawdun

LISTO_PARA_REVISION local sobre `da3e196`. [Descripción y fuentes](docs/v6.md) · [Cómo repetir](tests/README.md). Candidato de Windows en `local/play/f9-v6.2/aeon-pathfinder.exe`, SHA-256 `369B698A193FE41159196786B53FD47502E3FD302F4B6096FEBC1FADD6A76F57`. Se preservan v5, v6 y v6.1. Sin publicación, acceso a la partida, captura de escritorio, portapapeles ni envío de datos.

- **v6.** La esfera y su tiempo de validez se comparten entre el panel y el visor de tres tamaños. Hay 125 esquemas de objetivos con identificación ES/EN y 145 claves de progreso. El esquema existe desde la entrada. Se corrige el borrado prematuro al volver a editar. El jugador vio el esquema y comunicó escasez de indicaciones, tres flechas en 46 pulsaciones.
- **v6.1.** Se estudian la Cantera y la Mina tras revisar cinco ejemplos de Act Decoder y contrastarlos con Mobalytics. La puerta de la Mina se reconoce desde la Cantera. Se añade continuidad por contorno y recuento en memoria. FALLA en partida según el jugador. En la Mina, 33 avisos de cruz ausente y más tarde falta de transportador.
- **v6.2.** Se reproduce en el recorte aportado una cruz desplazada con cuatro controles y, según la posición, un transportador dentro o fuera del recorte de privacidad. Antes se rechazaba el giro al redondear un tramo de prueba en el recodo. Se añade la prueba intermedia con unanimidad de caminos, se distinguen cruces ambiguas y se aclara el regreso opcional. Se añade el rombo orientativo de la Mina. PASA el paso corto ← en ambas posiciones y los vetos por pared, exclusión, borde ausente, cruz ausente y cruz duplicada. No se puede atribuir a una causa única el fallo de las 33 pulsaciones.
- **Verificación.** 97 pruebas de Node, 11 de Rust con F9, 4 sin esa característica, 8 regresiones de campaña, simulador de registro, guía, atlas, tres vistas Win32 en perfil aislado y pruebas de diseño con 18 imágenes privadas. Se comprueban 125 esquemas a tres anchuras y 718 solicitudes sobre un cruce sintético reutilizado en 119 zonas. P95 del cálculo en WebView2 de la Tumba de 213,5 ms sobre 20 repeticiones sin adquisición ni dibujo. Se conserva la abstención de la décima posición virtual.

INCONCLUSO el acierto en partida, incluidos el primer cruce, las cruces perdidas, la continuidad y el rendimiento completo. Pendientes otras escalas, idiomas TAB y macOS. El jugador ya tiene la ruta de prueba de v6.2. Próxima evidencia, una observación natural en zona de campo con el mapa parcial, sin pedir recorridos completos ni permitir otra lectura automática.

## 22-12-2026 · v6.2.1 · Segundo patrón de la cruz

La v6.2 recuperaba solo una de 16 posiciones en una prueba artificial que retira alternativamente cada punta superior y un punto de la fila central alta. La punta inferior derecha puede verse naranja. El lector comprueba los dos extremos inferiores, la cintura y el hueco entre brazos cuando falta esa señal dorada. La [regresión privada](tests/e2e/cross.py) recupera los dos casos de daño en 15 de 16 vistas. La primera carece también de puntas inferiores útiles y conserva la abstención. Con el centro retirado se rechazan 16 de 16. Las dos imágenes sin TAB se rechazan en el codificador. Las 16 vistas intactas ya pasaban antes. No atribuir estos porcentajes a las pulsaciones del jugador.

LISTO_PARA_REVISION local en `local/play/f9-v6.2.1/aeon-pathfinder.exe` · SHA-256 `203A4E2D26BE66ACBF47BD6E4030740F6E281B6A8D628D338F52A662BEFFBEB6`. Se preserva v6.2. Pasan 98 pruebas de Node, ambas configuraciones de Rust, Chromium, los 718 casos sintéticos y el visor Win32 aislado en las tres vistas. [Evidencia de v6.2.1](docs/v6.md#evidencia-y-límites). INCONCLUSO el resultado en PoE 2. Próxima comprobación, un cruce en el recorrido habitual.

## 22-12-2026 · v6.3 · Lectura en el panel y varios giros

- **Incidencia reproducida.** La confirmación de v6.2.1 solo activaba el visor con minimización. Recuperar la ventana de edición desactivaba F9. El panel ya dibujaba la brújula, pero no podía solicitar la lectura en esa vista.
- **Cambio.** Activación voluntaria junto a la brújula o en cabecera, normal y compacto sin minimizar. Se liga el permiso a la superficie activa y se excluye la ventana de AEON con margen antes de la copia única y en el cálculo. Parar, minimizar el panel o abrir ajustes revoca la sesión. Las pruebas usan datos privados efímeros y registros ficticios. El modo pasivo se mantiene.
- **Navegación.** Se reutilizan los caminos de cuatro rejillas para anticipar hasta tres giros adicionales con acuerdo. Un control de esquina cerrada reveló un falso atajo diagonal. Se exige un tramo continuo en cada dirección. Se admite la cruz con ambas puntas altas ocultas bajo comprobaciones adicionales y deterioro leve de la primera fila de rótulos. El resumen cuenta las previsiones de sesión sin registrar imágenes ni trayectos.
- **Evidencia.** 104 pruebas de Node, 14 de Rust con F9, 4 estándar, 8 regresiones de campaña, simulador de registro, guía, Atlas, Chromium, 718 casos sintéticos y WebView2 aislado. [Resultados](docs/v6.md#evidencia-y-límites). En 16 vistas con TAB, 11 primeras flechas en ambas ediciones. De una a cinco con giro posterior y de cero a cuatro con dos o más. 15 de 16 recuperaciones al retirar artificialmente ambas puntas superiores frente a cero antes. Los controles sin centro y sin TAB se rechazan.
- **LISTO_PARA_REVISION local.** `local/play/f9-v6.3/aeon-pathfinder.exe` · SHA-256 `FA807CAF4073BD912D6A745674AB5268AD6E47CC6D33950DCB27997DE190592E`. Se mantiene v6.2.1 para volver atrás. Sin publicación. **INCONCLUSO en partida.** Próximo paso, contrastar en un cruce natural el contador, el primer paso transitable y la previsión. Faltan otras escalas, idiomas, entornos de juego y macOS.

## 22-12-2026 · v6.4 · Dirección y paredes

- **Incidencia.** El jugador aprecia más flechas en v6.3, con retrocesos y choques frecuentes. Se reprodujo el punto de partida sobre la copia anterior con las mismas 16 vistas independientes del historial.
- **Motor.** Del [inventario de 331 referencias](docs/motor-v64.md) se derivaron 90 formas comparables en 41 zonas, 48 con punto distinguible. Regeneración idéntica por identificador y medición. La selección de un ramal considera contornos, reflejos, ocultaciones y la posición anterior compatible. El paso corto y las previsiones deben caber en las cuatro rejillas. Se conserva una lectura voluntaria y efímera por F9.
- **Evidencia.** 109 pruebas Node, 14 Rust con F9, 4 estándar, 8 regresiones de campaña, 718 peticiones sintéticas en 119 escenas, panel normal y compacto, tres densidades en Windows y repetición privada. WebView2 aislado en la Tumba dio 250,5 ms en frío y percentil 95 de 221,7 ms en 20 repeticiones del paquete a la decisión. No incluye captura. 13 de 16 lecturas dieron flecha frente a 11, con dos recortes de un único cruce recuperado. 7 dieron previsión y 4 anticiparon varios giros. Se retiraron las direcciones bloqueadas en 26 controles. El [ensayo por exclusión](docs/motor-v64.md#resultado-medido-y-límites) conserva por separado abstenciones, aciertos y errores angulares.
- **LISTO_PARA_REVISION local.** `local/play/f9-v6.4/aeon-pathfinder.exe` · SHA-256 `5199123B208F6A88740EAA76BF0EC95DAAAC85B6BBC72F18C7AB55FCE8213481`. V6.3 intacta. Sin publicación. **INCONCLUSO en partida.** Próxima comprobación en un cruce natural, con destino, primer paso, primer giro y causa de un posible error. No confundir aparición de flecha con acierto.

## 24-12-2026 · v6.5 · Progreso desde el registro y medida de la brújula

- **Incidencia.** El jugador indica que la brújula falla mucho, que los objetivos completados no se marcan y que F9 aporta poco.
- **Guía.** Nunca hubo marcado automático. El lector solo entregaba el nombre de escena. Además, abrir el mapa del mundo escribe «Acto N» como escena. Reproducido en v6.4, con pérdida de zona, parada de F9 y altares de 2/3 a 0/3. En un registro real ocurrió 178 veces.
- **Cambio.** Un nombre de zona por carga, códigos de área, avisos de puntos de set y recuperación del último personaje por confirmación. [Alcance](docs/escritorio.md#progreso-desde-clienttxt). El cliente 1.0 no registra espíritu, resistencias ni vida.
- **Brújula.** Sin cambios. [Medida de aciertos y causa](docs/motor-v64.md#contraste-del-24-12-2026). Desconoce el destino, sigue la abertura más cercana y las láminas quedaron reducidas a porcentajes. Se descarta seguir ajustando umbrales sobre ese criterio.
- **Evidencia.** 114 pruebas Node, 17 de Rust con F9, 7 estándar, simulador de registro, guía, Atlas, panel, 718 peticiones sintéticas y cinco recorridos en WebView2 aislado. 229 de 229 cambios de zona correctos y 6 de 6 avisos asociados a su recompensa en un registro real.
- **LISTO_PARA_REVISION local.** `local/play/f9-v6.5/aeon-pathfinder.exe` · SHA-256 `9DC59BCFFCC9AD8B2DB3472AC0B4BCB1EC9DA97E007103948969DE3190CD6E80`. V6.4 intacta. Sin publicación. **INCONCLUSO en partida.** Siguiente paso, decidir el bloque que da un destino a la brújula.

## 24-12-2026 · alpha.4 · Motor de exploración nuevo y mapas de referencia

- **Causa añadida.** El detector de salidas descartaba líneas azules de más de 155 px y pedía un transportador o punto de control rotulado. En zonas abiertas eso deja a F9 mudo.
- **Cambio.** Una rejilla, un coste y una elección por pulsación. El motor anterior queda solo para Analizar PNG. [Medida y criterio](docs/motor-v64.md#motor-nuevo-en-alpha4).
- **Descartado con datos.** Rumbo medio por zona, promedio de ejemplos y ponderación por tamaño de salida. No mejoran a alejarse de lo recorrido.
- **Corrección.** El encaje de la Mina Mawdun con una lámina era casual.
- **Mapas de referencia.** Panel, reconocimiento y camino completo, sin láminas en Git. Sin partida que confirme que las 22 zonas de diseño fijo repiten el dibujo.
- **Evidencia.** 129 pruebas Node y recorridos de interfaz en Chromium. **INCONCLUSO en partida.** Sin ejecutable nuevo. Siguiente paso, compilar y probar.

## 24-12-2026 · alpha.5 · Vueltas atrás y medida repetible

- **Medida.** `node tools/measure.mjs` recorre 88 láminas y juzga la flecha contra el mapa entero. Separa elegir mal la salida de dibujar mal la flecha.
- **Causa hallada.** La línea azul real tiene huecos y el suelo se cuela por ellos. Con suelo a ambos lados la salida se tomaba por cerrada. En las capturas, 82 de 86. La flecha hacía retroceder con la salida delante.
- **Cambio.** Una salida solo se cierra si detrás queda un hueco pequeño comprobado. Ante un borde ancho se apunta de frente. Un marcador a menos de 20 px no cuenta como alcanzado si hay pared.
- **Guía.** Una línea del registro podía acreditar dos recompensas si la recuperación se ofrecía dos veces. Ahora cada línea explica una. La casilla de la Cantera Mawdun en el Atlas compartía nombre con la pregunta del paso y nacía desactivada.
- **Avisos de la revisión de GitHub.** El visor a 1920 × 1080 queda fuera de la captura desde la v6. Se añade ese caso a la prueba de Rust.
- **Descartado con datos.** Puntuar cada punto del borde por separado. Mejora el cruce y no el recorrido completo.
- **Evidencia.** 78 % de los mismos 1.092 cruces, 83 % con pasillos de anchura real. 209 pruebas del proyecto, 17 de Rust con F9, diez recorridos de interfaz y cinco en WebView2 aislado con el ejecutable.
- **LISTO_PARA_REVISION local.** `local/play/f9-alpha.5/aeon-pathfinder.exe` · sustituido el mismo día por la copia de la entrada siguiente. **INCONCLUSO en partida.**

## 24-12-2026 · alpha.5 · Lista de misiones con F9

- **Decisión.** El jugador acepta el plan y pide seguir sin abrir el juego. Se permite el lector de texto de Windows en F9, solo sobre la lista de misiones. Las láminas de Exile-UI siguen fuera de Git hasta que confirme su publicación.
- **Mapa a medio descubrir.** En la medida nunca se ve entero. En el primer cruce tras la entrada, con el 6 % visto, acierta el 77 %. En los siguientes, entre el 81 y el 94 %.
- **Cambio.** La misma pulsación copia la lista si nada la tapa. Un filtro de color y un aumento de 1,5 dejan leer sobre cualquier fondo. De Rust solo salen posiciones de frases conocidas.
- **Descartado con pruebas.** «Entra al Mausoleo» no demuestra la Tumba. Estaba en pantalla a las 00:18 y la primera entrada a la Tumba fue a las 00:21. «Reconstruye el Cuerno» se pide antes de tener las piezas, no después.
- **Contraste.** Frases ES/EN de PoE2DB. 1.340 estados pasados por las reglas, sin marcas adelantadas.
- **Evidencia.** 92 de 92 frases en 16 capturas con la lista a la vista. Cero marcas falsas en 23. 63 de 74 tareas dibujadas sobre escenarios reales. **INCONCLUSO en partida**, ninguna de las 37 tareas se ha visto aún.
- **LISTO_PARA_REVISION local.** `local/play/f9-alpha.5/aeon-pathfinder.exe` · SHA-256 `007C00FA6767EEE57D247CB692D15F8C531D059EB1153DB8012DA7AF14D610F8`. 213 pruebas del proyecto, 20 de Rust con F9, once recorridos de interfaz y cinco en WebView2 aislado. Siguiente paso, [la próxima partida](docs/prueba-windows.md#ensayo-de-la-brújula--alpha5).

## 24-12-2026 · Precisión de las láminas de Exile-UI

- **Decisión del jugador.** Publicarlas «solo si son precisos». [No se ha podido demostrar](docs/motor-v64.md#precisión-de-las-láminas) y no entran en Git. El motor no las usa para elegir la flecha en un cruce. La medida sí las usa como terreno de prueba, así que ese terreno es anterior a la 0.5.
- **Evidencia.** Última edición del autor, 9-5-2026. La 0.5.0, del 29-5-2026, acortó áreas sin nombrarlas. En siete vistas de las cinco zonas capturadas, las láminas de otras zonas encajan igual o mejor que las propias.
- **Corrección.** Las 22 zonas que se daban por fijas tienen en realidad pistas para elegir entre variantes. Las láminas del Mausoleo son un esquema y no se pueden comparar con los muros.
- **Siguiente paso.** Si F9 reconoce una lámina en partida, esa sí se puede proponer.

## 26-12-2026 · Aspecto común de AEON

- **Decisión del jugador.** Todo AEON con una sola guía visual. PathFinder pasa a los estilos de `portal/css/aeon.css`. Mandan la lectura rápida y no quitarle gráfica al juego.
- **Cambio.** `guide.css`, `companion.css` y `hud.css` solo colocan lo propio. `lab.css` es nuevo. Los mapas del laboratorio ya no llevan colores escritos en el código. `prepare.mjs` mete en el paquete una copia de lo común y, en la aplicación, abre con las luces apagadas y sin la portada en relieve.
- **Política de seguridad.** Se añade `font-src 'self'` y se quita `'unsafe-inline'` del laboratorio. Sigue sin haber conexiones.
- **Evidencia.** 138 pruebas de Node. En Chromium: laboratorio, guía, Companion, panel F9, juego, Atlas y 119 escenas con 719 peticiones sintéticas. Visor a 316 × 108, 354 × 308 y 400 × 410; panel compacto a 340 y 400 px.
- **Pendiente.** Compilar y verla en WebView2 y en partida, con el juego en ventana sin bordes.
- **Cambio posterior, a petición del jugador.** La aplicación abre con las luces encendidas. Medido en Chromium con el paquete de escritorio: 30 fotogramas por segundo en reposo, 60 al mover el ratón, y ni un dibujo sin el foco o en compacto. Quien las apague a mano, así se quedan.

## 26-12-2026 · ¿Qué me dejo atrás?

- **Encargo del jugador.** Que el Companion marque pasos solo a partir del registro y diga la forma más óptima de hacer lo pendiente. Los datos de terceros, como PoE2DB, se siguen usando.
- **Por qué los objetivos no avanzaban.** La guía no recordaba qué zonas se habían pisado, el marcado acababa al entrar en el acto III y de los actos II a VI faltaban 16 mejoras.
- **Corrección.** El cliente 1.0 sí deja un rastro del espíritu. Guarda el logro `FRGemSkull1` al usar el cráneo de Villafrey, una vez en la vida de la cuenta. Resistencias, vida, maná y elecciones siguen sin dejar nada. Se comprobó también en las pasivas asignadas.
- **Anillo.** Las mejoras son nodos del árbol oficial de GGG, a la misma distancia del centro y ordenadas por acto. De ahí sale la confirmación de un vistazo.
- **Contraste con un registro real.** Los pasos y las mejoras que demuestra se marcan sin preguntar nada.
- **Descartado.** Leer con F9 otras pantallas del juego. La norma escrita solo admite la lista de misiones y el registro basta para casi todo.
- **La web, sin pedir el archivo dos veces.** PathFinder guarda y lee el [resumen común](../portal/js/resumen.js) del optimizador. Al abrirse mira lo que otra página haya leído después de tu última respuesta y se coloca en la última zona jugada.
- **Evidencia.** 166 pruebas del motor, siete del lector en Rust y diez recorridos de navegador. La aplicación compila. **INCONCLUSO en partida.** Falta un ejecutable nuevo y verlo mientras se juega.

## 26-12-2026 · Dónde se consiguen las mejoras permanentes

- **Encargo del jugador.** Completar los actos II a VI con qué mejora es, en qué zona, cómo se consigue y qué da, cada dato con su fuente y el parche actual. Lo que no se pueda confirmar se dice.
- **Decisión.** Una sola lista, [permanents.js](src/permanents.js). Antes las cantidades estaban repartidas entre `mission.js`, `itineraries.js` y `act1.js`, y un parche obligaba a cambiarlas en tres sitios.
- **Corrección.** De 19 mejoras a 31. El pantano de los azak y Los canales de Matlan estaban colgados del Yermo, que en la 1.0 no lleva a ninguno de los dos.
- **Contraste.** Las 19 mejoras que GGG publica en su árbol 1.0.1 dan lo mismo que la lista. Los nombres y las zonas salen de PoE2DB, y los pasos, de varias guías de la 1.0.
- **Sin confirmar.** El +10 % al rayo de la Bestia ciega, que GGG no incluye en su árbol. Y si el elixir, la lección y los tatuajes se pueden cambiar: las guías no coinciden. [Detalle](docs/mejoras.md).
- **Descartado.** Mezclar lo de después de la campaña con los seis actos. El jugador lo vería como olvidado antes de poder conseguirlo.
- **Evidencia.** 167 pruebas del motor y diez recorridos de navegador, uno nuevo para la ventana a tres anchuras. **INCONCLUSO en partida.**
- **Siguiente paso.** Ver la ventana en el ejecutable y resolver las dos dudas jugando.

## 26-12-2026 · Se marca solo lo que demuestra el registro

- **Causa.** El jugador tenía la mayoría de sus pasos demostrados a la espera de un botón que no encontraba.
- **Cambio.** Se marcan al leer el registro, con **Deshacer**. Un perfil sin nada marcado toma el nombre de la clase. Si el abierto es de otro personaje, se crea uno.
- **Quién juega.** El juego solo nombra al personaje cuando sube de nivel. Hasta entonces se deduce de la zona donde se dejó. Con dos en la misma, o en la primera zona, no se marca nada.
- **Descartado.** Los diálogos no están en el registro. La API de GGG trae la lista exacta, pero no admite aplicaciones nuevas.
- **Evidencia.** 169 pruebas del motor, ocho del lector en Rust y cuatro recorridos de navegador. **INCONCLUSO en partida.**

## 26-12-2026 · Siguiente pasiva

- **Encargo del jugador.** Que la aplicación diga qué pasiva toca, opcional y con una casilla.
- **Decisión.** Reutiliza el lector, el motor y las rutas del optimizador. Van en un hilo que solo existe mientras contesta. Así no gasta nada al lado del juego y el panel no se para.
- **Cambio de alcance.** El [PRD](docs/PRD.md) dejaba fuera las builds. Entra decir qué punto toca. Crearlas y compararlas sigue en el optimizador.
- **Medida.** Contesta en una décima de segundo con un registro real de 5 MB.
- **Sin comprobar.** El aviso al subir de nivel dentro del juego. **INCONCLUSO en partida.**

## 26-12-2026 · Las dos dudas de las mejoras, resueltas

- **Por qué.** El jugador no quiere datos inventados y la lista tenía dos sin confirmar.
- **Bestia ciega.** Fuera de la lista. Las notas de la 0.4.0 cambiaron su recompensa por una runa, y el avance de la 1.0 enseña un anillo con todas las mejoras donde no está. La tabla de misiones de PoE2DB conserva la poción antigua.
- **Elecciones.** Se pueden cambiar las siete. El mismo avance enseña cómo.
- **Lección.** Cinco guías repetían el dato antiguo. Que lo digan muchas no lo prueba. Antes de aceptar algo, mirar también las notas de los parches de acceso anticipado.
- **Evidencia.** 168 pruebas del motor, y la lista coincide con las 19 mejoras del árbol 1.0.1.

## 26-12-2026 · Dos fallos con más de un personaje

- **De dónde salen.** De la revisión automática de la propuesta 13, antes de publicar.
- **Entradas sin nombre.** Se daban a quien se había quedado en esa zona, aunque pudiera ser un personaje que el registro nunca ha nombrado. Ahora solo si el registro ha visto empezar a todos y nadie ha aparecido en otro sitio. Con un registro real sigue sabiendo quién juega.
- **Lo que queda sin cubrir.** Un registro nuevo en el que solo sale un personaje, y otro anterior a ese registro que se quedó en la misma zona y entra sin subir de nivel. No hay nada en el registro que los distinga.
- **Siguiente pasiva.** Contestaba por el personaje anterior si el nuevo no tenía ninguna puesta. Ahora sigue al perfil abierto, y calla si no se sabe quién ha entrado.
- **Resumen común.** Guarda también la primera zona de cada entrada. Sin ella, la web no podía saber quién entraba.
- **Evidencia.** 329 pruebas del proyecto, ocho del lector en Rust y los recorridos, también con el programa. Las pruebas nuevas fallan con el código anterior.

## 27-12-2026 · Instalador para Windows

- **Encargo del jugador.** Un instalador en la próxima versión pública, con referencias al repositorio de GitHub.
- **Decisión.** El de Tauri con NSIS, en español y solo para la cuenta de quien lo abre, así que Windows no pide administrador. El ZIP se queda, con el mismo programa. Va sin firmar: un certificado no quita el aviso el primer día y enseñaría el nombre de su dueño.
- **Descartado por ahora.** Que se actualice solo, porque el programa tendría que conectarse a internet. La Microsoft Store, porque Tauri no genera su formato y cada versión se revisa. El `.msi`, porque no admite versiones `alpha`.
- **Una sola ventana.** Abrirlo dos veces dejaba dos copias con el mismo progreso, y la que guardaba más tarde perdía lo suyo. La marca es el identificador: vale también entre la versión pública y una de ensayo, cuando las dos lo lleven.
- **Dónde está el repositorio.** En la primera y en la última página del instalador, al pie de las demás, en la lista de aplicaciones de Windows y en el menú del programa. AEON no sale de su página: lo abre el navegador del jugador.
- **Evidencia.** Instalado, abierto, actualizado con el programa en marcha y desinstalado con un identificador de ensayo. El progreso se conserva y no quedan restos.
- **Sin comprobar.** Windows 10, un PC sin WebView2 y el Control inteligente de aplicaciones encendido.
