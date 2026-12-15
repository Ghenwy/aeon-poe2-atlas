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
