# AEON POE2 PathFinder · La brújula y el mapa parcial

**En desarrollo · 16-12-2026.** [PRD y veinte requisitos](PRD.md) · [Plan a 1.0](ROADMAP.md) · [Investigación de fuentes](fuentes-cartografia.md) · [Patrones por acto](patrones.md) · [Pruebas](../tests/MATRIZ.md).

## Qué debe conseguir el jugador

AEON es una aplicación de escritorio que te guía para completar la campaña de Path of Exile 2. Al entrar en una zona quiero saber qué merece la pena recoger con este personaje. En un cruce necesito ver por dónde empezar a moverme sin perder el control del juego. Al salir quiero distinguir lo confirmado de lo que queda por comprobar y decidir si compensa volver.

El concepto funcional v2 y el PRD de la conversación original coinciden en que **comparar el mapa y razonar el rumbo corresponde a AEON**. El jugador explora y decide. Clasificar una pista manualmente es una alternativa de uso y validación. El recorrido preferido evita pedir orientación al jugador para luego repetírsela. La aplicación debe funcionar localmente, sin IA en ejecución, telemetría, suscripción, cuenta obligatoria ni control de PoE 2.

## Experiencia que buscamos

1. **Entrar.** Tras la autorización revocable del lector, identificar la escena a partir de Client.txt. Cargar el perfil elegido, las conexiones y los objetivos de esa zona. Mantener la ventana visible por defecto. Un nombre de escena informa de la zona. La posición, la distribución y los premios requieren evidencia independiente.
2. **Priorizar.** Exploración completa como opción inicial. Primero espíritu, pasivas, resistencias, vida, maná y otras mejoras permanentes. Después jefes opcionales, historia, secundarias, viaje rápido y ascendencia. Incluir eventos, cofres especiales, encuentros únicos y coleccionables. Dejar la salida para el final salvo que sea necesaria para otro objetivo. Distinguir existencia garantizada, opcional y dependiente de la generación.
3. **Orientar.** Partir del mapa parcialmente revelado. Situar jugador, entrada, cruces, límites y símbolos. Normalizar referencias y contrastar variantes propias compatibles con el parche, incluidas las rotaciones o reflexiones justificadas. Conservar alternativas si faltan datos. Si coinciden en el primer tramo abierto, puede bastar para recomendarlo aun sin identificar toda la distribución.
4. **Guiar.** Por defecto tres propuestas, una flecha principal grande y dos secundarias discretas cuando haya evidencia. Iconos y color por categoría, ocho sectores de pantalla, vigencia de la observación, referencia que cabría encontrar y distancia relativa solo si se puede estimar. Una flecha de exploración se distingue de una dirigida a una puerta. Cuando un destino está pendiente y su posición se desconoce, conservarlo en el plan. Si aparece una contradicción, retirar la dirección.
5. **Recalcular bajo demanda.** Optimizar el conjunto teniendo en cuenta dependencias, agrupación, rodeos y coste de regresar. Separar el orden de objetivos de la geometría del siguiente movimiento. Un acceso al sureste puede exigir salir del cruce hacia abajo. Una observación antigua no se convierte en seguimiento en vivo.
6. **Mantener el control.** Vista pasiva durante el juego, clics que lleguen al juego y edición recuperable mediante F8. En el centro semitransparente elegir exploración, proximidad, salida, permanentes, campaña, objetivo concreto o ruta personalizada. Poder cambiar categorías, orden y número de destinos (1, 2, 3 o 5), aplicar, cancelar o restablecer. F9 se propone para un análisis visual puntual y F10 para cambiar de destino. Las combinaciones y reasignaciones figuran en el PRD. Abrir F8 nunca solicita una imagen.
7. **Salir con conocimiento.** Avisar de lo importante que falta y ofrecer seguir explorando, priorizar permanentes o salir. Cada personaje conserva su progreso y preferencias. A completado, pendiente, desconocido y bloqueado se suman omitido y no aplicable en RF-004. Un portal, un cambio de zona o estar junto a una puerta jamás acredita un premio.

## Qué funciona hoy

- **Jugador en Windows.** En el corte anterior confirmó zona de arranque, una transición al Cementerio y ventana encima al volver al juego. Al pulsar en AEON se pierde el foco de PoE. La ventana aún es interactiva. La campaña de objetivos es parcial del acto I y el [Atlas](patrones.md) tiene 30 fichas de consulta I–VI.
- **Compilación habitual.** La brújula manual del Mausoleo usa la posición de la entrada respecto a la rueda y un paso que el jugador ve abierto. Falta validar en partida el primer giro y la alternativa lateral. El cambio automático de escena y el cálculo de ruta editorial no localizan al personaje dentro del mapa.
- **Compilación local de ensayo.** En Cementerio de los eternos, Mausoleo del pretor o Tumba de la consorte, **Analizar PNG** abre un selector para una sola imagen existente con TAB en español. AEON extrae las referencias y calcula el resultado sin pedir que el usuario indique el lado correcto. Se pueden comparar vistas sucesivas de la visita. **Quitar** descarta la referencia. La edad mide tiempo desde el análisis, no desde que se tomó el PNG. El fichero elegido puede ser antiguo. Este recorrido prueba el motor. Seleccionar archivos mientras se juega sigue siendo una fricción.
- **Prueba separada de 0.6.** [Brújula F9](vision-puntual.md), solo en el ensayo local de Windows, tras revisión específica y autorización expresa. Una observación voluntaria como máximo por pulsación. Sin portapapeles, automatización, memoria del juego, semillas, inyección ni tráfico del cliente. La vía manual sigue disponible. No se distribuye esta función.

## Qué hace el ensayo con cada imagen

[Reconocimiento](../src/tab-map.js) local por colores, componentes y perfiles de ocupación de los rótulos. Comprueba el título, una única cruz ámbar y una entrada compatible con el transportador. Separa puertas naranjas de un portal de vuelta. Los perfiles se ajustaron a los ejemplos de diseño y dependen de la escala, idioma y colores. Si la entrada ya queda fuera del cuadro, el método actual pierde su ancla.

[Geometría](../src/tab-route.js) relativa a la entrada. Se comparan los contornos de dos vistas consecutivas en una rejilla de 3 px. Se omiten los 85 px más próximos a la entrada. Un punto coincide si en la vista posterior hay contorno a una celda o menos por eje. Se prueban cuatro traslaciones de control de 60 px en los ejes de pantalla con la misma región comparable. Umbrales de ensayo para el rechazo, pendientes de calibrar, de 80 puntos comunes en campo de visión, 60 % de coincidencias y 25 puntos de ventaja sobre el mejor control. Con escaso soporte solo se analiza la nueva vista. Si hay evidencia suficiente y las vistas discrepan, se retira la flecha. La comparación solo evalúa traslación a escala fija. No identifica una instancia de manera inequívoca.

En la [interfaz](../src/tab-panel.js) queda temporalmente un único conjunto de hasta 4096 puntos relativos de pared. No se conserva la imagen, ruta del fichero, texto del chat, identificador del jugador ni historial de posiciones. Se limpia al quitar, cambiar perfil, recalcular la guía, recibir otra escena, incluso del mismo nombre, o cerrar. Ningún destino se traslada desde una vista anterior.

Para puertas de la ruta visibles se estima el primer tramo con Dijkstra en rejillas de 3, 4, 5 y 6 px. Se penalizan zonas estrechas y se impiden atajos diagonales entre esquinas cerradas. Para exploración en el exterior se buscan aperturas hacia el límite revelado alejándose de la entrada. Si las cuatro escalas no coinciden en la acción y dirección, se retira el rumbo. Una puerta reconocida puede quedar como marcador. El acuerdo entre escalas de muestreo es una prueba de estabilidad y no satisface por sí solo el consenso entre variantes de RF-012. Las líneas detectadas son una aproximación. Un fondo, un hueco en el contorno o una oclusión pueden crear pasos falsos.

La rejilla queda centrada en la cruz en cada escala. En terreno directo se comprueba la línea a la puerta, el tramo inicial que se mostraría al redondear a ocho sectores y la conexión desde su final hasta la puerta. Un tramo de aproximación nunca exige caminar detrás de una puerta próxima. «Aquí» requiere visibilidad y como máximo 20 px. Para los rodeos se comprueban 25 px por eje activo. Si no caben, solo se admite el tramo de 12 px cuando queda una única alternativa. Ninguna decisión de llegada marca el diario.

El análisis puede compensar un desplazamiento aditivo común de los tres canales entre −12 y +12. Dos tonos de la cabecera deben dar el mismo valor único. Se usa una copia en memoria que se borra al salir. Esta prueba no cubre cambios de gamma, HDR, zoom ni resolución.

## Evidencia del piloto

Cinco imágenes aportadas para diseño, cuatro del mismo exterior y una del interior. Dos imágenes adicionales sin TAB como controles negativos. Sin imágenes de jugadores en el repositorio. Los controles desplazados miden solapamiento accidental y no constituyen otras instancias.

| Vista en orden de exploración | Resultado de la brújula | Contorno previo coincidente · mejor control |
|---|---|---|
| Inicio del Cementerio | ↑ Explorar el borde visible, sin identificar tumba | Primera vista |
| Exterior parcial | ↖ Exploración, sin destino oculto | 113/117 · 22/117 |
| Junto a la Tumba de la consorte | Aquí, sin flecha | 1878/2174 · 402/2174 |
| Exterior con ambos accesos | ↓ Primer tramo estimado a la Tumba. Mausoleo visible sin flecha | 2516/2606 · 493/2606 |
| Interior de la Tumba | Identifica posición y entrada al Cementerio. Sin localización de Asinia | Otra zona, se descarta la referencia |
| Dos imágenes sin TAB o título incompatible | Sin rumbo | Sin comparación |

El vector de la entrada exterior al acceso de la Tumba cambió de (623, 58) a (622, 58) px entre dos vistas. El resultado apoya el uso de referencias relativas en esta visita. Seleccionar únicamente a Draven retiró la propuesta de la Tumba. La incertidumbre del primer tramo al Mausoleo se conservó. Se validó la presentación en Chromium y WebView2 con perfil temporal. No se ha comprobado si las flechas se podían seguir en el terreno. **Cero instancias de evaluación independiente**.

### Estabilidad de la proyección

En la base 28500e6, 146 de 360 orientaciones de campo libre a 250 px caían en otro sector por el orden de desempate. Se corrigen las 146 y se cubren otros 11 520 casos a ocho radios en cuatro rejillas. Se prueban obstáculos, desvíos rotados y reflejados, giros cortos, puertas fuera de campo y esquinas. Oráculo de campo libre por pendientes, independiente de la función de rumbo.

[Repetición local](../tests/README.md) con 17 posiciones del contenido central por vista, incluyendo el control sin desplazamiento. Con la base variaba el resultado en 14 de 85 proyecciones. Con el cambio se conserva en las 85. En la Tumba se solicita expresamente el regreso al Cementerio para esta prueba. Se mantiene la decisión en 75 perturbaciones de brillo y se rechazan 30 controles sin TAB. Cada serie incluye el nivel original. Las variaciones se generan en memoria y comparten la misma geometría subyacente.

## Rueda del Mausoleo y retorno

Dos imágenes de **la misma visita, posteriores a encontrar a Draven**. Se usan para diseño. En la primera falta el título y en la segunda aparece truncado. Al faltar un título legible, un acceso al Cementerio emparejado con el transportador solo identifica un interior compatible. Se exige que la zona activa sea el Mausoleo o la Tumba y se indica «Zona de la guía» en pantalla. El título reconocido de otra zona siempre anula el análisis. Una sola cruz, la puerta y la marca del transportador siguen siendo obligatorias. Se distinguen la puerta de inicio y el portal redondo por forma, color y rótulo. El portal no acredita la muerte del jefe ni la recogida de la llave.

- La paleta de los contornos se estima aparte del brillo de la interfaz. La escala de rejilla sigue expresada en píxeles de la imagen. El resultado depende del zoom y de la proyección.
- La máscara de exterior se calcula con un relleno desde el borde tras ensanchar temporalmente los contornos unos 24 px. Conserva corredores entre dos paredes próximas y el entorno de la cruz. Solo retira suelo candidato. No abre muros ni restaura celdas desconocidas. El acuerdo entre cuatro rejillas había dejado pasar un rodeo por zonas negras en el primer recorte. Tras esta corrección la ruta a la entrada pierde el acuerdo y se retira. Sigue habiendo riesgo de huecos interiores u oclusiones.
- [Detector de rueda](../src/tab-wheel.js). Se buscan islas cerradas de pared con centro libre, se compensa la proyección vertical con un factor experimental de 0,8 y se contrastan cuatro arcos de radio parecido y sus aperturas diagonales. Se descartan los cuatro pilares, los arcos incompletos y dos ruedas rivales. Se exigen al menos tres bocas reconocibles y un paso abierto hacia la propuesta.
- Con Draven como objetivo, la hipótesis opuesta sirve para **explorar**. Cerca de un eje, con el jugador lejos del anillo o con el paso cerrado, se retira el rumbo. Se exige un primer tramo local común a las cuatro rejillas. Se limita la longitud del desvío. Los [ejemplos de Definitiv Guide](https://www.definitivguide.com/docs/PoE2/Act%201/Mausoleum%20of%20the%20Praetor) incluyen una alternativa lateral. El [catálogo](patrones.md) mantiene esa incertidumbre. No se asigna una probabilidad al jefe.
- En Exploración de zona, confirmar manualmente el fragmento propio propone el regreso hacia el otro fragmento o la puerta si ambos están completos. Se respetan los filtros y los destinos elegidos en F8. Si hay portal y entrada, se evalúan por separado. Una flecha manual previa se descarta al analizar para no ofrecer dos instrucciones incompatibles.

| Observación | Resultado |
|---|---|
| Primer recorte de la visita | Cruz, entrada y portal. Ninguna rueda reconocida. Sin flecha para Draven |
| Desde la rueda | Centro detectado, cuatro aperturas. **← primer giro** hacia la **salida suroeste**. El muro inferior impide salir directamente en diagonal desde la cruz |
| Solo entornos de cruz y entrada visibles en una copia de memoria | Misma propuesta, sin ver el portal ni el resto del recorrido. Si se retira la entrada, sin rumbo |
| Misma visita con fragmento confirmado en perfil ficticio | ← al portal. Entrada original sin rumbo. Asinia sigue pendiente |
| Comparación de contornos | 2364/2396 frente a 806/2396 del mejor control desplazado |

El análisis con información ocultada es retrospectivo. No cuenta como predicción ciega. Una sola visita de diseño, sin constatación de que el paso sea transitable en el cliente ni de que otras instancias tengan el mismo recorrido. [Prueba reproducible](../tests/README.md#ensayo-de-la-rueda).

## Qué probar a continuación

Contrastar la rueda en una nueva instancia antes de encontrar al jefe. Investigar un desvío lateral y comprobar el primer giro en el terreno. El algoritmo tiene que extraer la referencia sin conocer la respuesta. Aislar una variante de diseño y un contraejemplo, declarar qué primer tramo propone, revelar después el resultado y registrar acierto, error o abstención. Repetir con otra instancia y escala. No pedir al jugador que explore mapas completos ni usar una vista posterior para resolver retrospectivamente la anterior.

Para aceptar la función se debe comprobar por separado el éxito de la localización, la correspondencia de variantes, la transitabilidad del primer movimiento, la utilidad sin pérdida de foco y el rendimiento. Mantener separada por instancia completa la muestra reservada del PRD. Registrar únicamente resultados depurados y denominadores. La [hoja de ruta](ROADMAP.md) conserva los diez hitos hasta la distribución estable.

## Visor pasivo · Windows

[Uso y recuperación](escritorio.md#solo-brújula-en-windows). El visor de 316 × 108 unidades lógicas se crea sin bordes, sobre las demás ventanas y fuera de la barra de tareas. Solo se muestra tras configurar la exclusión de clics y foco. Se sitúa al lado izquierdo del monitor de AEON. La guía sigue recibiendo cambios de zona. Un canal distinto en cada arranque comunica solo rótulos, primer giro y antigüedad. La copia de juego retira el rumbo a los 30 s. La guía conserva la indicación del archivo para inspeccionarla como imagen estática.

La prueba en Windows con WebView2 y un perfil aislado verifica estilos de la ventana superior y a quién resuelve Windows el punto de la aguja. En las dos ventanas de prueba superpuestas fuera del escritorio la respuesta fue panel inferior, visor al retirar temporalmente el estilo transparente y panel inferior al reponerlo. No se envió entrada. La ventana en primer plano permaneció igual durante la consulta. Este ensayo no reproduce la restauración desde la barra de tareas ni un clic en el cliente real. [Reproducción](../tests/README.md#visor-pasivo).

## Referencia por contornos

En las lecturas sucesivas de la misma visita puede faltar la entrada o el transportador. La cruz del jugador sigue siendo imprescindible. La edición experimental busca una traslación de los muros observados respecto a la última vista que tenía ambas referencias. El visor muestra **Contornos** en ámbar si ese origen interviene en la flecha. Se estima el origen para razonar sobre la exploración o la rueda. Las puertas, el suelo y los obstáculos han de estar en la lectura actual.

[Algoritmo](../src/tab-align.js). Hasta 4096 puntos de muros de la visita, en memoria. Votos con una muestra y contraste final con los puntos disponibles. Umbrales de ensayo de 145 coincidencias, 24 % del contorno previo, 70 % de la región común y seis bloques espaciales como mínimo. Se descartan coincidencias próximas en fuerza, contradicción con una marca visible y fracaso frente a cuatro desplazamientos de control. Nunca se encadenan estimaciones ni se trasladan secciones supuestamente transitables. La falta de correspondencia retira la flecha. Reiniciar al cambiar de instancia o escala.

En siete vistas conocidas se ocultaron las referencias en memoria. Cuatro pares permitieron situarse, tres del Cementerio y uno del Mausoleo. Se rechazaron 17 pares, incluidos los tres que partían de la vista inicial demasiado pequeña. Un origen fuera de la imagen sin validar provocó una regresión de exploración, corregida sin modificar la prueba. Estos resultados no predicen la tasa de acierto en sesiones independientes.

## Marca de un acceso sin ruta

Cuando una puerta solicitada aparece en el mapa actual a más de 20 píxeles de la cruz y no hay acuerdo sobre el primer tramo, el visor muestra un rombo azul en su sector con «Sin ruta». La aguja queda oculta. El marcador es la dirección observada del destino en pantalla. El personaje puede estar separado de él por un muro. Se retira con la antigüedad, ante un cambio de visita y al reanalizar. Sin marca medida se conserva la abstención. La lógica de primer paso se mantiene independiente.

La pulsación F8 desde el visor desarma la lectura antes de intentar recuperar la ventana. Desde la guía, el menú abre la configuración de campaña en el acto I. Una zona detectada de los actos II–VI abre la ficha del Atlas. Una escena desconocida ofrece un selector sin zona elegida. F8 no realiza lecturas. El atajo de escritorio solo responde tras activar la casilla F8 global. Se puede volver desde la barra de tareas sin reservarlo.

## Exploración y regreso temporal por F9

En la rama local, el visor puede buscar una frontera azul reconocible en las escenas catalogadas de los seis actos en modo Exploración. No se ofrece en el campamento ni en escenas desconocidas. La Tumba, el Cementerio y el Mausoleo conservan su itinerario específico. La observación general exige la cruz única y un rótulo español con su símbolo azul de transportador o punto de control. Sin inferir jefes o entradas, compara arcos visibles, flancos del paso y el sector de pantalla. Rechaza bordes cortos o competidores y exige el mismo resultado a cuatro resoluciones. Las zonas del diario del acto I y las fichas del Atlas suman 38 contextos elegibles fuera del campamento. Esa cifra mide disponibilidad del ensayo. La utilidad en otros actos no se ha probado en partida.

En la confirmación de F9 se puede pedir el regreso al transportador visible. Se usa el centro de su símbolo y se separan la dirección de la marca y la del primer movimiento. Si falta el símbolo no se lo sustituye por un punto de control. La opción se desmarca al cancelar, cerrar el visor o cambiar de visita. No se modifica la campaña. Una zona manual equivocada puede resultar indistinguible si no hay rótulos incompatibles.

## Pasillo cercano de la Tumba

Con Asinia pendiente, el itinerario conserva el objetivo dentro de la propia zona. Con Draven pendiente se prioriza el cruce circular. En su ausencia puede ensayarse un pasillo. El modo de regreso y la presencia de un portal de vuelta inhiben este ensayo. El portal sigue sin confirmar progreso.

En la v3 se reúnen fragmentos del límite azul entre 42 y 200 píxeles de la cruz. Se comprueba que haya dos flancos, una anchura viable y separación del segundo candidato. Se favorece alejarse de la entrada medida. Un rótulo de acceso parcialmente oculto solo orienta esta vista si conserva cinco filas exactas, puerta completa y un transportador corroborable. No se convierte en ancla ni en destino. En cuatro rejillas se comprueba que un mismo movimiento hacia el lado cercano del límite reduce el coste de llegar, sin cortar esquinas. Solo se ensaya un paso corto cuando queda una única posibilidad común. Se conserva la prueba con un muro en una sola rejilla.

En la v3 una abertura situada más allá del recorte de búsqueda local podía quedar sin considerar aunque figurara en el mapa. Este límite bloqueaba la continuidad del recorrido. La [evidencia de v3](vision-puntual.md#avance-interior-con-v3) distingue los datos del juego de las reproducciones.

## Tramo común entre cruces

La v4 amplió la búsqueda al contorno disponible y la v5 comparte el cálculo en las escenas de los seis actos. La guía prioriza una puerta solicitada, la vuelta al transportador o el cruce conocido cuando proceden. En exploración, si falta el nombre de la entrada, pueden bastar la cruz, los muros y un transportador o punto de control compatible. Este cálculo sin entrada se limita a la vista actual. No corrige otra zona, un fallo de alineación o una orden de regreso. La posición de una puerta próxima y el portal de vuelta vetan la búsqueda lejana genérica.

1. [TabFrontier](../src/tab-frontier.js) agrupa fragmentos del límite azul sobre la rejilla de tres píxeles. Busca aberturas de 24 a 155 píxeles con muros en ambos extremos. Solo acepta una aproximación desde el lado alcanzable, unos 20 píxeles antes del límite. Si se puede acceder por ambos lados, descarta esa referencia.
2. [TabRoute](../src/tab-route.js) exige conectividad en rejillas de 3, 4, 5 y 6 píxeles. Calcula costes con Dijkstra y conserva hasta cinco alternativas a menos de un 30 % o 35 píxeles de coste adicional, lo que sea mayor. Con más candidatas se abstiene. No cruza diagonales bloqueadas. Son umbrales de desarrollo para la escala de ensayo.
3. Evalúa ocho direcciones. El tramo debe reducir el coste para **cada** alternativa y ser practicable en las cuatro rejillas. Comprueba 25 unidades por eje o, si hay una única salida corta, 12. Solo anticipa otro giro de 20 unidades si la continuación es única, mejora el recorrido y cabe en todas las rejillas. Las longitudes son de la proyección TAB.
4. **Tramo común** permite avanzar aunque todavía no se sepa qué ramal interesa. **Paso corto** y **Después** indican dos movimientos consecutivos calculados en la misma observación. En el cruce vuelven a hacer falta datos si dos sentidos incompatibles son igualmente razonables. El estado se retira al caducar, cambiar de escena o fallar una nueva lectura.

La lógica geométrica es común. El catálogo debe aportar objetivos, dependencias, referencias discriminantes, orientación y excepciones verificadas por familia. Una apertura a terreno sin explorar no demuestra dónde está el jefe. La [evaluación independiente](../tests/last-user/README.md#evaluación-independiente-de-la-brújula) separa estos resultados.
