# Guías de invocaciones

Ejércitos de esbirros para Path of Exile 2, estudiados clase a clase. Se abre con doble clic en `index.html`: no necesita servidor ni instalación.

Ocho clases están hechas a fondo, con cada ascendencia comparada: la **Bruja**, con once; el **Druida**, con tres de animales; la **Cazadora**, con dos de bestias domadas; la **Exploradora**, con uno de hormigas y lobos y otro de arqueros; la **Hechicera**, con dos que acompañan a un genio de arena; el **Mercenario**, con dos de granaderos, uno por ascendencia, y otro de arqueros; el **Guerrero**, con dos de Guardias eternos, también uno por ascendencia, y el **Monje**, con uno de granaderos y otro de arqueros que arden con las llamas que él recoge. El **Duelista** tiene una guía. Si queda una clase por estudiar, se apunta en `estudio`, dentro de `herramientas/contenido.cjs`, y sale en el índice.

## Criterio

- Lo que manda es lo que matan los esbirros mientras solo caminas. Después, lo que hacen contra un jefe.
- Cada clase va por su propio camino. Un druida no acaba con los esqueletos de la Bruja.
- La ascendencia se calcula, no se elige de memoria.
- Una clase que no sirve para llevar un ejército no se publica.
- Las páginas no dicen si una guía está probada o sin probar: las cuentas se presentan como cuentas, y cada supuesto, con lo que cambia si no se cumple. Una prueba lo vigila. Lo que falta por mirar en el juego se apunta en [COMBOS](COMBOS.md#qué-mirar-en-el-juego) y en la bitácora.

## Qué hay

| Ruta | Qué es |
|---|---|
| `index.html`, `clases/` | Índice y una página por clase. Con varios ejércitos, primero sale la lista y después solo el que eliges |
| `manual.html` | «Cómo se hace»: lo que vale para cualquier ejército, contado una sola vez. Las guías enlazan aquí en lugar de repetirlo |
| `objetos.html`, `espectros.html`, `metodo.html` | Objetos comparados, los mejores espectros con su sitio, bestias para domar, y cómo se calcula todo |
| `builds/*.build` | Un archivo por build para el planificador del juego. Formato oficial de GGG, experimental |
| `datos/*.js` | Árbol de pasivas y ruta de cada build, listos para el navegador. `atlas.js` es el resumen que lee la portada de la web. `equipo.js`, qué objetos pide cada ejército en cada etapa: de ahí salen los filtros |
| `web/` | Estilo, visor del árbol y letras |
| `herramientas/` | Con qué se calcula y se genera todo lo anterior |
| `COMBOS.md` | Invocaciones que sacan, alimentan o potencian a otras |
| `PoE 2 - *.html` | Las tres primeras guías, sueltas. Se escribieron para una partida concreta y no salen en la web |

`index.html`, `manual.html`, `objetos.html`, `espectros.html`, `metodo.html`, `clases/`, `builds/` y `datos/` son **generados**. No se editan a mano: se cambia la herramienta y se vuelven a generar.

## Cambiar algo

| Quieres cambiar | Toca, dentro de `herramientas/` |
|---|---|
| Qué tropas y asistencias lleva un ejército, o su ascendencia | Su clase en `clases/`, y vuelve a resolver el árbol |
| Lo que cuenta su guía | Su clase en `textos/` |
| Qué da cada modificador de una bestia domada | `bestias.cjs` |
| Las demás builds | `plan-calculo.cjs` para el cálculo y `contenido.cjs` para los textos |
| El equipo de referencia, y qué asistencias se llevan mientras subes | `equipo.cjs`. `TRAMOS` dice en qué nivel cae cada gema sin tallar y cuántos engarces hay |
| Qué objetos se recomiendan | Las piezas de `equipo` en `textos/` y `contenido.cjs`. El orden, los modificadores, los precios y el filtro salen solos: `lista-equipo.cjs` junta esas piezas con el equipo de referencia, y falla si no llevan lo mismo |
| Qué se compra con cada bolsa | Las piezas y las dos bolsas, en `presupuesto.cjs`. El reparto y los precios salen solos. Lo propio de una clase va en `presupuesto-clases.cjs`. Lo llevan las ocho clases hechas a fondo |
| Los precios | Ninguno se escribe a mano. `precios.cjs` los baja de poe.ninja. En un texto, `{cuesta:Trenchtimbre}` y `{hoy}` |
| Cómo se reparten los atributos | `atributos.cjs` |
| Qué ejército cabe a cada nivel hasta mapas: desde cuándo pelea cada tropa, cuál hace su papel hasta entonces y cuándo da su Espíritu cada jefe. Y hasta qué nivel no cuenta la cuarta ascendencia, en `CUARTA`. De ahí salen «¿Vas bien?» y «A tu nivel» | `subida.cjs` |
| La ficha «A tu nivel», con las gemas de cada nivel | `a-tu-nivel.cjs` junta los datos, `paginas-nivel.cjs` la escribe y `../web/guia.js` la mueve. El nivel de cada paso es su clave en `campana`, en `textos/` |
| «Si te matan», «Cuánta defensa llevar» y «Forjar tu ropa» | El bloque `defensa` de su clase en `textos/`. Las cuentas, y lo que significa cada campo, en `defensa.cjs` |
| De dónde sale el Espíritu | `ESPIRITU` para las fichas y `FUENTES` para la página de objetos, en `textos/comun.cjs` |
| Qué espectros se recomiendan, dónde está cada uno y cuáles no son lo que parecen | `mejores-espectros.cjs`. El orden sale solo de `espectros.cjs`, y el nombre, el acto y el nivel de cada zona, de PathFinder, por `lugares.cjs`. La página es `paginas-espectros.cjs` |
| Qué criatura y en qué zona avisa PathFinder | Nada: `capturas()`, en `a-tu-nivel.cjs`, escribe `datos/capturas.js` con las tropas de cada guía |
| Los datos de una tropa, una asistencia o el enemigo | `tropas.cjs`, `asistencias.cjs` o `enemigo.cjs` |
| La medida «Contra grupos» | `grupo.cjs`: el área y el ritmo de cada tropa, y los supuestos. Una tropa nueva necesita la suya en `FORMA`. De ahí salen también la gema y el cinturón de daño colateral que recomienda cada guía. `node grupo.cjs` enseña qué pasa si cambian los supuestos |
| Qué va plegado, y con qué título, emblema y resumen | `tema()`, en `temas.cjs`. Lo que explique algo que sirve a más de un ejército va en `manual()`, dentro de `paginas.cjs`, y se enlaza |
| Cuántos ejércitos salen en la lista de una clase, y quién es especialista | `elegir()`, en `paginas.cjs`. La nota es la media de las cuatro medidas |
| El aspecto de las páginas | `paginas.cjs` y `../web/estilo.css`, que solo coloca lo propio de una guía. Colores, letra y piezas son los de [`portal/css/aeon.css`](../portal/LEEME.md#un-solo-estilo-para-todo). La figura y la luz de cada tropa las pone `retratos.cjs` |

Para una clase nueva, haz como con esas tres: un archivo en `clases/` con el cálculo y otro en `textos/`. El primero exporta `builds` y `conOtra(id, ascendencia)`; el segundo, `clase`, con su `nucleo`, sus `ascendencias` y lo que se queda `fuera`, y `builds`. Añádelos a `plan-calculo.cjs` y a `contenido.cjs`. Después, [lo que queda por hacer en la portada](../portal/AMPLIAR.md#una-clase-nueva).

```sh
cd guias/herramientas
node datos-del-juego.mjs                                 # trae los datos del juego que no están en Git: sin ellos, las pruebas del cálculo se saltan
node resuelve-build.cjs bruja-arbol-infernalista 110 1   # árbol común y unción: árbol o build, segundos, semilla
node evalua.cjs bruja-tormenta                           # ejército, mejoras y objetos en cifras
node precios.cjs                                         # precios de hoy de lo que nombran las guías
node genera-web.cjs                                      # escribe todas las páginas. Después, node ../../herramientas/genera-filtros.mjs
node combos.cjs                                          # cuentas de COMBOS.md
node legion-de-fuego.cjs                                 # archivo del juego de la guía suelta Legión de fuego
curl -fsS --compressed -A Mozilla/5.0 -o datos/es/p_Idol.html https://poe2db.tw/es/Idol   # guarda una página de poe2db, para la orden de abajo
curl -fsS --compressed -A Mozilla/5.0 -o datos/es/arbol_sp.json https://poe2db.tw/data/passive-skill-tree/1.0/data_sp.json   # el árbol en español, también para ella
node deriva-es.cjs                                       # rehace las tablas en español con lo descargado de poe2db
echo Idol_of_Maxarius | sh titulos.sh                    # añade el nombre en español de un objeto
sh criaturas.sh                                          # añade el de las criaturas de la página de espectros que no lo tienen
```

Los textos llevan cifras entre llaves, como `{uds:guardia}` o `{sin:zekoa}`, que se rellenan con el cálculo. La lista está en `rellena()`, dentro de `genera-web.cjs`. La generación falla, en vez de publicar un dato falso, si la ruta deja de pasar por una pasiva citada, si una asistencia ya no se consigue en el juego, si no sirve para la tropa que la lleva o si una pieza da Espíritu y nadie ha explicado de dónde sale.

### Qué dice una pieza del equipo

`h`, su hueco; `inv`, el del inventario; `u`, el nombre en inglés si es un único; `es`, el español; `t`, cómo se usa; `desde`, a qué nivel se lleva, y `antes`, qué se lleva hasta entonces. Con eso basta. Lo demás solo hace falta a veces:

| Campo | Para qué |
|---|---|
| `base` | Las bases de una pieza rara, una joya o un regalo del Génesis, en inglés |
| `mejora` | Otra base que al final rinde más, y la variante del cálculo que lo mide |
| `engarces` | Lo que lleva engarzado y el equipo de referencia no cuenta. Por etapa, si cambia |
| `alt` | Otros únicos que también valen |
| `con` | El hueco de la pieza sin la que no sirve |
| `viales` | Huecos de vial que se dejan vacíos |
| `mods` | De qué hueco son sus modificadores, si no es el suyo |
| `clave` | Por qué hace falta, si no se ve en el daño |

## Datos

En `herramientas/datos/` están en Git las rutas del árbol que usan las guías y lo que las herramientas leen en español. Un árbol resuelto de nuevo se guarda en el mismo commit que las guías que salen de él.

| En Git | Qué es | Quién lo escribe |
|---|---|---|
| `res/` | Las rutas del árbol | `resuelve-build.cjs` |
| `es/titulos.tsv` | Nombres en español de los objetos | `titulos.sh` |
| `es/nombres.tsv` | Nombre en español de cada gema, objeto o pasiva, por su nombre en inglés | `deriva-es.cjs` |
| `es/arbol.json` | Nombre y textos en español de cada pasiva, y nombres de clases y ascendencias | `deriva-es.cjs` |
| `es/monstruos.tsv` | Nombres en español de las criaturas | `criaturas.sh` |

Son textos del juego, de Grinding Gear Games, consultados en [poe2db](https://poe2db.tw/es/). `deriva-es.cjs` los saca de lo descargado de allí, que no está en Git: las páginas `es/p_*.html` y el árbol `es/arbol_sp.json`. Si una guía nombra algo que no está en `nombres.tsv`, guarda en `es/` la página de poe2db que lo lista, pasa `deriva-es.cjs` y sube la tabla con la guía. Las herramientas no leen nada más de `es/`: una prueba lo vigila.

Lo demás son 28 MB de datos del juego que tampoco están en Git. Los trae `datos-del-juego.mjs`, cada archivo de su revisión y comprobado con su huella:

| Carpeta | Fuente |
|---|---|
| `arbol/1.0.1.json` | `data.json` de [grindinggear/poe2-skilltree-export](https://github.com/grindinggear/poe2-skilltree-export), revisión `1a72b08b` |
| `pob/` | 76 archivos de `src/Data` y `src/Modules` de [PathOfBuilding-PoE2](https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2), revisión `e149e23a`, exportada del 1.0.1, y dos tablas que se preparan con ellos. La lista está en `herramientas/datos-del-juego.tsv` |

Sin ellos, las pruebas del cálculo se saltan. GitHub los trae en el flujo «Datos del juego», que no deja saltarse ninguna.

## Límites

Los números son cálculos nuestros. Lo que damos por hecho está en [Método](metodo.html#medidas). Cada ficha dice si la build ya la juega gente o es diseño propio.
