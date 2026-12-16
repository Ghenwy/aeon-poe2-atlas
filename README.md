> [!WARNING]
> **EN DESARROLLO · 0.1.0-alpha.3**
>
> Puedes probar el demostrador del acto I. Tú eliges la zona y confirmas las recompensas. **Todavía no hay una versión de escritorio validada con Path of Exile 2 ni un instalador estable.** Las pistas pueden fallar en tu instancia.

<div align="center">

<a href="https://ghenwy.github.io/aeon-poe2-pathfinder/"><img src="assets/atlas.jpg" alt="Un exiliado ante el paso hacia Ogham. Abrir la guía del acto I" width="100%"></a>

# AEON POE2 PathFinder

**¿Vas camino de Ogham y aún te faltan los 30 de espíritu?**

Aplicación de navegación de escritorio para completar la campaña de *Path of Exile 2*. Su objetivo es señalar el primer tramo con el mapa parcial, priorizar las mejoras de tu personaje y avisarte de lo que queda al salir. Piloto parcial del acto I · Español con nombres de zona en inglés

[Qué hace la brújula](docs/brujula.md) · [Escritorio Windows](docs/escritorio.md) · [Hoja de ruta de toda la campaña](docs/ROADMAP.md) · [Pruebas locales](tests/README.md)

[**🧭 Probar la demo**](https://ghenwy.github.io/aeon-poe2-pathfinder/)　·　[**Laboratorio ficticio**](https://ghenwy.github.io/aeon-poe2-pathfinder/lab.html)　·　[Estado y plan](docs/estado.md)　·　[English](docs/english.md)　·　[Reportar una ruta](https://github.com/Ghenwy/aeon-poe2-pathfinder/issues/new?template=mapa.yml)

![Versión](https://img.shields.io/badge/alpha-0.1.0--alpha.3-553872) ![Cobertura](https://img.shields.io/badge/Acto_I-16_zonas-20534e) ![Objetivos](https://img.shields.io/badge/23_objetivos-5_permanentes-a87c39) [![MIT](https://img.shields.io/badge/licencia-MIT-354246)](LICENSE)

</div>

El cartel de los **Terrenos de caza** te lleva a las granjas. Si vas con una bruja de esbirros, antes te interesa el otro camino. Desvíate a **Villafrey**, limpia los tres altares menores y vuelve al grande. Cuando derrotes al rey de las nieblas, **consume el cráneo**. Ese último paso es el que debes confirmar en la guía.

PathFinder recuerda las mejoras de cada personaje y te ayuda a decidir qué visitar antes de salir. Puedes usar la guía en el móvil mientras juegas, sin cuenta ni instalación.

**¿Vienes a probar la versión de Windows?** Empieza por la [prueba guiada](docs/prueba-windows.md). El [estado del proyecto](docs/estado.md) separa lo que está implementado de lo que falta validar en una partida.

## Al abrir el ejecutable local

**Siempre visible** está activado de inicio. Lo puedes cambiar en la cabecera. Para seguir tu zona pulsa **Usar Client.txt de Steam** una vez. Si el juego está en otro sitio, abre el panel del registro y selecciona **Elegir otro Client.txt y recordar**. En los arranques siguientes AEON consulta la última escena del registro activo y sigue los cambios. Revisa el personaje y confirma que la última escena coincide con la partida. **Desactivar automático** olvida la ruta. [Detalles y límites](docs/escritorio.md).

## Atlas I–VI y brújula de escritorio

**Brújula F9 · Solo edición experimental local de Windows.** Pulsa **Brújula F9 → Activar F9 y minimizar** y en PoE 2 abre TAB y pulsa F9. El visor muestra F9 ×1 al recibir la primera pulsación. Lee una vez la región central visible del juego en el monitor y descarta la imagen. Deja libre el mapa. Recupera el panel desde la barra de tareas para detenerla. La [v5](docs/vision-puntual.md#cruce-de-la-tumba-y-v5) puede señalar el tramo común de varios ramales. Sigue primero la flecha grande. Si aparece «Después», la pequeña anticipa el giro siguiente. Vuelve a pulsar F9 si cambia el mapa. Un rombo sin flecha indica que falta una dirección fiable. También puedes solicitar el [regreso al transportador visible](docs/brujula.md#exploración-y-regreso-temporal-por-f9).

La prueba usa el mismo cruce sintético en 38 escenas de seis actos. El Atlas aporta 30 fichas y la guía de objetivos sigue limitada al acto I. Aún falta medir la utilidad en instancias nuevas. El ensayo no está en la demo ni en los ejecutables estándar de Actions. [Cobertura, consentimiento y límites](docs/vision-puntual.md).

**Solo brújula · Windows local.** Con el rumbo a la vista pulsa **Solo brújula**. La guía se minimiza y el visor deja pasar los clics. Recupera el panel desde la barra de tareas o con **F8 global** si lo activaste. El visor retira la flecha a los 30 s o al cambiar de zona. [Cómo probarlo](docs/escritorio.md#solo-brújula-en-windows).

**Brújula con mapa parcial · Ensayo local de Windows.** La [compilación experimental](docs/brujula.md) permite elegir **Analizar PNG** en el Cementerio, la Tumba de la consorte y el Mausoleo del pretor. Usa una imagen ya guardada con TAB en español. Estima el primer giro en ocho direcciones, distingue la llegada y conserva el acceso sin flecha si hay dudas. El selector solo lee el fichero elegido. La indicación corresponde a la imagen. Precisión en otras instancias sin medir.

En la compilación habitual, el **Mausoleo del pretor** muestra una brújula cuando toca buscar a Draven. En la rueda, toca el sector donde queda la entrada de la zona. Si el primer paso propuesto está libre, pulsa **Abierto**. La flecha indica un tramo de prueba relativo a la pantalla. **Reiniciar** lo retira. No necesitas abrir el Atlas. En el Cementerio exterior aún no hay un rumbo fiable hacia cada tumba.

Abre **Atlas I–VI** en la cabecera, también en compacto. Elige un acto y una de las [30 zonas de prueba](docs/patrones.md). Por ejemplo, en el Mausoleo sitúa la entrada de la zona respecto a la rueda de cuatro salidas. Solo confirma el primer paso si lo ves abierto. Si se corta, cambia a «Está cerrado». Para otra visita pulsa **Nueva instancia**. Cerrar borra estas pistas. Si la zona y el objetivo son compatibles, **Mostrar flecha en la guía** traslada expresamente el rumbo de prueba al panel de juego. La consulta deja intactos el personaje, la zona activa y las recompensas.

## Haz la primera ruta en un minuto

1. [Entra en la guía](https://ghenwy.github.io/aeon-poe2-pathfinder/). El perfil **Bruja** empieza en Terrenos de caza.
2. Pulsa **Siguiente mapa**. Si quedan mejoras sin confirmar, verás cuáles. Elige **Ver permanentes** para revisar el desvío.
3. Pulsa **Ver Villafrey**. Marca los altares cuando los hayas limpiado. Después confirma la mejora de espíritu.
4. Cambia a **Duelista**. Su lista sigue intacta. Puedes crear un perfil por personaje y liga.

<a href="https://ghenwy.github.io/aeon-poe2-pathfinder/"><img src="docs/previews/campaign.jpg" width="100%" alt="Guía de Terrenos de caza. Tres recomendaciones a la izquierda y los cinco permanentes a la derecha"></a>

## Antes de dejar el acto I

| Mejora | Dónde buscar | Qué comprobar |
|---|---|---|
| **+30 de espíritu** | Villafrey · Freythorn | Consumiste el cráneo del rey de las nieblas |
| +10 % de resistencia al frío | Sierraclara · Clearfell | Usaste la recompensa de Beira |
| +2 pasivas de conjunto de armas | Terrenos de caza · Hunting Grounds | Leíste el libro del cuervo repicador |
| +2 pasivas de conjunto de armas | Tierras de cultivo de Ogham · Ogham Farmlands | Devolviste el laúd a Una |
| +20 de vida máxima | Mansión de Ogham · Ogham Manor | Revisaste la mejora de Cirio antes de bajar al conde |

¿Ya venías con un personaje del acceso anticipado? Deja **Sin confirmar** en lo que no recuerdes. En el **Cuaderno de zona** puedes corregir cualquier marca. El progreso es local, sin sincronización con tu cuenta de juego. Usa una sola ventana para editarlo. Si aparece un aviso de conflicto, apunta tus cambios antes de recargar la última copia. Si la copia es ilegible, la aplicación la conserva y los cambios nuevos solo duran esa sesión.

## ¿En qué dirección voy?

<table>
<tr>
<td width="50%" valign="top">

**Elige lo que quieres encontrar**

Pulsa <kbd>F8</kbd> o **Navegación**. Elige Explorador, permanentes, un destino o el siguiente mapa. Puedes filtrar categorías y ver 1, 2, 3 o 5 sugerencias.

En **Todo el acto I** puedes recuperar objetivos que dejaste atrás. Con **Menos cambios de zona** se ordenan por los pasos entre mapas. Si dos están en la misma zona, se mantiene la prioridad de la guía.

<a href="docs/previews/navigation.jpg"><img src="docs/previews/navigation.jpg" alt="Menú F8 con casillas de espíritu, pasivas, historia y jefes"></a>

</td>
<td width="50%" valign="top">

**Prueba una pista de orientación**

Selecciona **El enredo sombrío** e indica por qué borde entraste. Si llegaste por abajo, la guía te propondrá explorar al norte. Pulsa **No coincide** si la pista falla. **Nueva instancia** borra las pistas de la visita y conserva tus recompensas.

<a href="docs/previews/bearing.jpg"><img src="docs/previews/compact.jpg" width="320" alt="Panel compacto con brújula. Una entrada por el borde inferior sugiere buscar el paso al cementerio al norte"></a>

</td>
</tr>
</table>

Hay pistas interactivas en cinco zonas. En tres de ellas se propone una dirección a partir de tu observación. Si buscas flechas para varios destinos y caminos calculados entre cruces, prueba el [Valle del eco](https://ghenwy.github.io/aeon-poe2-pathfinder/lab.html). **Ese mapa es ficticio**. La campaña usa referencias de la comunidad y no calcula tu posición exacta.

## ¿Qué pasa si el mapa se ha girado?

[Entra en el vado de los espejos](https://ghenwy.github.io/aeon-poe2-pathfinder/lab.html#variants). Marca **Puente → Sur**. Quedan dos mapas con salidas distintas y la guía espera otra pista. Añade **Río → Este** para identificar un mapa. Quita ahora la pista del puente. Siguen siendo posibles dos mapas, pero en ambos el primer tramo va al este.

<a href="https://ghenwy.github.io/aeon-poe2-pathfinder/lab.html#variants"><img src="docs/previews/variants.jpg" width="100%" alt="Dos variantes ficticias que comparten el primer tramo hacia el río, aunque la salida final cambia de lado"></a>

Este ejercicio usa ocho orientaciones de un dibujo inventado. Falta comprobar con mapas reales si hay referencias suficientes para aplicar esta técnica durante la campaña.

## Qué puedes probar en esta alfa

| | Qué puedes hacer hoy |
|---|---|
| [Web y móvil](https://ghenwy.github.io/aeon-poe2-pathfinder/) | Seleccionar zona, consultar pistas, llevar la lista y leer una vez el último tramo de un registro que tú elijas. [Vista móvil](docs/previews/mobile.jpg). |
| [Descarga web sin conexión](https://github.com/Ghenwy/aeon-poe2-pathfinder/archive/refs/heads/gh-pages.zip) | Descomprimir la carpeta completa y abrir `index.html`. El almacenamiento local depende del navegador. |
| [Escritorio experimental](docs/escritorio.md) | Ventana Tauri, modo compacto, opción de mantenerla visible, F8 global opcional y seguimiento de nuevas escenas de `Client.txt`. Windows es la prioridad. macOS está en pruebas. |

> [!IMPORTANT]
> En escritorio se han ensayado registros simulados. El seguimiento de escenas no confirma recompensas ni interpreta el minimapa. No hay lectura de memoria, captura continua, automatización de acciones ni IA en ejecución.

## ¿Tu mapa salió distinto?

En las cinco zonas con pistas puedes abrir **Pruebas de campo** y anotar la salida que viste, si la referencia te sirvió o si no la encontraste. Los resultados se quedan en este dispositivo. [Cómo comprobar una pista](docs/atlas.md).

Las instancias cambian y los parches también. [Cuéntanos qué encontraste](https://github.com/Ghenwy/aeon-poe2-pathfinder/issues/new?template=mapa.yml) indicando zona, parche, referencia visible y resultado. **No adjuntes tu Client.txt**. Si añades una captura, recorta el chat y los nombres.

<details>
<summary><strong>Desarrollo, fuentes y pruebas</strong></summary>

Con Node.js 22.16 o superior, ejecuta estos comandos desde la raíz del repositorio.

```sh
node --test
node tools/prepare.mjs
```

Abre `site/index.html`. Para probar en Chromium instala Playwright para Python y su navegador. Ejecuta `python tests/browser_smoke.py` y `python tests/guide_smoke.py`.

- [Estado de los veinte requisitos](docs/estado.md) · [Primera prueba en Windows](docs/prueba-windows.md)
- [Cómo se comprueban las rutas y las recompensas](docs/atlas.md)
- [Compilación y pruebas de escritorio](docs/escritorio.md) · [Publicación web](docs/publicacion.md)
- [PRD](docs/PRD.md) · [Investigación](docs/investigacion.md) · [Bitácora](bitacora.md) · [Cambios](CHANGELOG.md)
- [Pruebas del núcleo y navegador](https://github.com/Ghenwy/aeon-poe2-pathfinder/actions/workflows/core.yml) · [Escritorio](https://github.com/Ghenwy/aeon-poe2-pathfinder/actions/workflows/desktop.yml) · [Web](https://github.com/Ghenwy/aeon-poe2-pathfinder/actions/workflows/pages.yml)

</details>

Proyecto independiente de la comunidad. Path of Exile 2 pertenece a Grinding Gear Games. Sin afiliación ni aprobación oficial. Código bajo [licencia MIT](LICENSE). Ilustración de portada original generada para este proyecto. Las capturas proceden del demostrador en Chromium.
