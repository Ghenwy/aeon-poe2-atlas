# Cómo encaja todo

AEON PoE2 · Atlas son cuatro piezas independientes en un repositorio. PathFinder es una de ellas. Ninguna necesita a las demás para funcionar.

```mermaid
flowchart LR
  guias["guias/"] --> web["GitHub Pages"]
  portal["portal/"] --> web
  demo["pathfinder/ · demo"] --> web
  app["pathfinder/ · escritorio"] --> win["Aplicación de Windows"]
  filtros["filtros/"] --> juego["Carpeta de filtros del juego"]
```

| Carpeta | Tecnología | Se prueba con |
|---|---|---|
| `guias/` | HTML generado con Node.js, sin dependencias | `node --test "guias/herramientas/*.test.mjs"` y abrir `guias/index.html` |
| `filtros/` | Texto con las reglas de filtro del juego | `node filtros/1.0.3/bruja/pruebas.cjs` y `herramientas/genera-filtros.test.mjs` |
| `portal/` | HTML, CSS y JavaScript sin dependencias | Abrir `portal/index.html` |
| `pathfinder/` | JavaScript y Tauri 2 (Rust) | `pathfinder/tests/README.md` |
| `herramientas/` | Node.js sin dependencias | `node --test "herramientas/*.test.mjs"` |

`npm test` pasa a la vez las pruebas de herramientas, guías y PathFinder.

## La web

`herramientas/componer-web.mjs` monta la carpeta `_web/`, que es lo único que se publica:

| Dirección | Sale de |
|---|---|
| `/` | `portal/`. Mientras sea un mockup, `herramientas/portada-provisional.html`, con dos entradas: Guías y PathFinder |
| `/guias/` | `guias/`, menos sus herramientas y la guía del Duelista de sangrado, que no es de invocaciones |
| `/pathfinder/` | La demo y el laboratorio que empaqueta `pathfinder/tools/prepare.mjs` |

El montaje se detiene si un enlace interno no existe o si una página usa la dirección completa de la propia web. Así la web funciona igual aunque el repositorio cambie de nombre.

La demo guarda el progreso en el navegador, asociado al dominio `ghenwy.github.io`. Cambiar el nombre del repositorio o la carpeta no lo borra. Cambiar de dominio sí.

## Lo que no está en el repositorio

Las herramientas de compilación, las copias antiguas, los ejecutables de ensayo y las muestras de partida se quedan en el PC, en `atlas/` y en `pathfinder/local/`. El motivo está en [Privacidad](privacidad.md).
