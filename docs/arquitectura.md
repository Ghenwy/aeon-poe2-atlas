# Cómo encaja todo

AEON PoE2 · Atlas son cinco piezas en un repositorio. El portal es la entrada y lee los datos de las otras. Las guías, el optimizador y PathFinder toman de él los estilos y las imágenes. De las guías salen los filtros y el motor del optimizador.

```mermaid
flowchart LR
  guias["guias/"] -- "ejércitos y medidas" --> portal["portal/"]
  guias -- "motor, rutas y ejércitos" --> optimizador["optimizador/"]
  registro["Client.txt del jugador"] -- "sin salir del navegador" --> optimizador
  optimizador -- "archivo .build" --> planificador["Planificador del juego"]
  demo["pathfinder/ · demo"] -- "mejoras y progreso" --> portal
  portal --> web["GitHub Pages"]
  guias --> web
  guias -- "qué objetos pide cada clase" --> filtros
  optimizador --> web
  demo --> web
  filtros --> web
  app["pathfinder/ · escritorio"] --> win["Programa de Windows, en las versiones de GitHub"]
  filtros["filtros/"] --> juego["Carpeta de filtros del juego"]
```

| Carpeta | Tecnología | Se prueba con |
|---|---|---|
| `guias/` | HTML generado con Node.js, sin dependencias | `node --test "guias/herramientas/*.test.mjs"` y abrir `guias/index.html` |
| `filtros/` | Texto con las reglas de filtro del juego | `node --test herramientas/genera-filtros.test.mjs` |
| `optimizador/` | HTML, CSS y JavaScript sin dependencias, con el motor de las guías dentro | `node --test "optimizador/herramientas/*.test.mjs"` y [en el navegador](../optimizador/LEEME.md#pruebas) |
| `portal/` | HTML, CSS y JavaScript sin dependencias | `node --test "portal/herramientas/*.test.mjs"` y [en el navegador](../portal/LEEME.md#pruebas) |
| `pathfinder/` | JavaScript y Tauri 2 (Rust) | `pathfinder/tests/README.md` |
| `herramientas/` | Node.js sin dependencias | `node --test "herramientas/*.test.mjs"` |

`npm test` pasa a la vez las pruebas de herramientas, guías, portal, optimizador y PathFinder.

## El aspecto

Todo se ve igual porque sale del mismo sitio: [`portal/css/aeon.css`](../portal/LEEME.md#un-solo-estilo-para-todo) para colores, letra y piezas, y `portal/js/aeon.js` para la luz. Cada carpeta lo enlaza como `../portal/…`, así que también funciona con doble clic.

PathFinder tiene que poder ir solo, porque es una aplicación. Al empaquetarlo, `pathfinder/tools/prepare.mjs` mete dentro una copia de lo común y ajusta los enlaces. En la aplicación, la luz solo se mueve mientras miras la ventana, y el modo compacto va sin ella, para dejarle la gráfica al juego. Al montar la web, esa copia sobra y se usa la de la raíz.

## La web

`herramientas/componer-web.mjs` monta la carpeta `_web/`, que es lo único que se publica:

| Dirección | Sale de |
|---|---|
| `/` | `portal/`: la portada, el bestiario y la guía visual |
| `/guias/` | `guias/`, menos sus herramientas y la guía del Duelista de sangrado, que no es de invocaciones |
| `/optimizador/` | `optimizador/`, menos sus herramientas |
| `/pathfinder/` | La demo y el laboratorio que empaqueta `pathfinder/tools/prepare.mjs` |
| `/filtros/` | Los filtros de invocador de `filtros/<versión>/invocador/` |

Cada pieza enlaza a las demás por su carpeta del repositorio, como `../portal/index.html`. Así todo se abre con doble clic, sin servidor. Como `portal/` pasa a ser la raíz de la web, el montaje quita ese tramo de los enlaces.

Las páginas de las clases que se retiraron hasta estudiarlas llevan al índice de guías. Cuando una clase vuelve a tener página, su redirección desaparece sola.

El montaje se detiene si un enlace interno no existe o si una página usa la dirección completa de la propia web. Así la web funciona igual aunque el repositorio cambie de nombre.

La demo guarda el progreso en el navegador, asociado al dominio `ghenwy.github.io`, y la portada lo lee para recordarte qué mejora te falta. Cambiar el nombre del repositorio o la carpeta no lo borra. Cambiar de dominio sí.

El registro del juego se pide una vez. La página que lee `Client.txt` deja en el navegador un resumen sin nombres ni chat, y las demás lo recogen al abrirse. Lo escribe [`portal/js/resumen.js`](../portal/js/resumen.js).

## Lo que no está en el repositorio

Las herramientas de compilación, las copias antiguas, los ejecutables de ensayo y las muestras de partida se quedan en el PC, en `atlas/` y en `pathfinder/local/`. El motivo está en [Privacidad](privacidad.md).
