# Guías de invocaciones

Builds de esbirros, compañeros, espectros y espíritus para las diez clases de Path of Exile 2. Se abre con doble clic en `index.html`: no necesita servidor ni instalación.

## Qué hay

| Ruta | Qué es |
|---|---|
| `index.html`, `clases/` | Índice y una página por clase, con sus builds |
| `objetos.html`, `espectros.html`, `metodo.html` | Objetos comparados, mejores espectros y bestias, y cómo se calcula todo |
| `builds/*.build` | Un archivo por build para el planificador del juego. Formato oficial de GGG, experimental |
| `datos/*.js` | Árbol de pasivas y ruta de cada build, listos para el navegador |
| `web/` | Estilo, visor del árbol y letras |
| `herramientas/` | Con qué se calcula y se genera todo lo anterior |
| `PoE 2 - *.html` | Las tres guías anteriores, sueltas e independientes |

`index.html`, `objetos.html`, `espectros.html`, `metodo.html`, `clases/`, `builds/` y `datos/` son **generados**. No se editan a mano: se cambia la herramienta y se vuelven a generar.

## Cambiar algo

| Quieres cambiar | Toca |
|---|---|
| Textos, gemas, objetos o ascendencia de una build | `herramientas/contenido.cjs` |
| Equipo de referencia, tropas o prioridades de una build | `herramientas/plan-calculo.cjs`, y vuelve a resolver esa build |
| Aspecto de las páginas | `herramientas/paginas.cjs` y `web/estilo.css` |

```sh
cd guias/herramientas
node resuelve-build.cjs bruja-tormenta 45 1   # busca árbol y unción: build, segundos, semilla
node evalua.cjs bruja-tormenta                # ejército, mejoras y objetos en cifras
node genera-web.cjs                           # escribe todas las páginas
node legion-de-fuego.cjs                      # archivo del juego de la guía suelta Legión de fuego
```

En los textos, `{p:Nombre}` se sustituye por el punto de la ruta en que llega esa pasiva, `{primera}` por el de la primera pasiva de esbirros, `{joyas}` por los huecos de joya y `{uds:tropa}` por cuántas lleva el ejército final. Si la ruta deja de pasar por ella, la generación falla en vez de publicar un dato falso.

El valor de cada runa e ídolo sale de `RUNAS`, en `evalua.cjs`: una copia de cada uno sobre el equipo final sin engarzar. Si una nueva entra en la recomendación, súmala también al equipo de referencia de `plan-calculo.cjs`.

## Datos

`herramientas/datos/` no está en Git. Son unos 50 MB descargados de estas fuentes:

| Carpeta | Fuente |
|---|---|
| `arbol/1.0.1.json` | `data.json` de [grindinggear/poe2-skilltree-export](https://github.com/grindinggear/poe2-skilltree-export), revisión `1a72b08b` |
| `pob/` | `src/Data` y `src/Modules` de [PathOfBuilding-PoE2](https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2), revisión `e149e23a`, exportada del 1.0.1 |
| `es/` | Árbol y nombres en español de [poe2db](https://poe2db.tw/sp/) |
| `res/` | Rutas ya resueltas por `resuelve-build.cjs` |

## Límites

Los números son cálculos. Ninguna ruta se ha jugado entera y los archivos `.build` no se han probado dentro del juego. Cada ficha dice si la build ya la juega gente o es propia.
