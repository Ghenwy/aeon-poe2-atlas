# Portal AEON

La portada de la web, con los filtros, el bestiario y la guía visual. Abre `index.html` con doble clic. **La identidad visual se aprobó el 24-12-2026 y desde el 26-12-2026 es la de todo AEON.**

HTML, CSS y JavaScript escritos a mano, sin dependencias ni compilación. Para añadir criaturas o clases, lee [AMPLIAR.md](AMPLIAR.md).

| Página | Qué enseña |
|---|---|
| `index.html` | Seis puertas, una por herramienta, con su foto y sus tres pasos. Después, un camino según por dónde vas, un ejército para levantar y las nueve clases |
| `filtros.html` | El filtro de cada clase, cómo se pone y qué significa cada color |
| `bestiario.html` | Cuarenta y tres fichas de esbirros, bestias y objetos. Una se abre directamente con su clave: [el enjambre](bestiario.html?ficha=enjambre#coleccion) |
| `guia-visual.html` | Todas las piezas dibujadas, con la clase que lleva cada una. Color, luz, letra, superficies, datos, lo que va encima del juego y reglas de arte |
| `404.html` | La que sirve GitHub cuando una dirección no existe |

Las páginas de clase y de ejército son las de [`guias/`](../guias/LEEME.md).

## Un solo estilo para todo

`css/aeon.css` es el único sitio donde se define cómo se ve AEON. Lo enlazan el portal, las guías, PathFinder y cada herramienta nueva, antes que su propia hoja, que solo coloca cosas. Los colores se piden por su variable.

1. Busca la pieza en `guia-visual.html` y usa su clase. Si no existe y va a hacer falta en más de un sitio, añádela a `aeon.css` y dibújala ahí.
2. Copia la cabecera y el pie de otra página. El menú es el mismo en todas.
3. Al final, enlaza `js/aeon.js`. Pone el muro con relieve, las sombras y el botón de luces. Con `js/escena.js`, la entrada gana profundidad.
4. Lo que va encima del juego lleva `sobre-juego` y `<html data-luces="apagadas">`.

Sin JavaScript o sin WebGL2 todo se ve y se usa igual, con imágenes fijas.

## De dónde sale cada dato

El portal no guarda cifras propias. Si cambia la fuente, cambia la portada.

| Dato | Fuente |
|---|---|
| Ejércitos, costes, unidades, medidas de daño y clases con guía | `guias/datos/atlas.js`, que escribe el generador de guías |
| Árbol, pasivas de esbirros y cercanía de cada clase | `js/datos-arbol.js`, generado con el árbol oficial |
| Mejoras permanentes de los seis actos | `pathfinder/src/permanents.js` |
| Qué ha quedado atrás | `pathfinder/src/left.js`, con las zonas de `areas.js` |
| Lo que ya has recogido, tu ejército y tu nivel | El navegador del jugador, donde lo guardan PathFinder, el optimizador y las guías. No sale de ahí |
| Colores del botín | Los filtros de `filtros/1.0.3a/invocador/` |

Cuántos ejércitos tiene cada clase lo escribe `js/portada.js` con esos datos. Lo poco que va escrito a mano en `index.html`, como «Nueve clases», lo vigila `npm test`.

## Archivos

- `css/aeon.css`: el estilo común. `css/portal.css`: solo la portada. `css/coleccion.css`: solo el bestiario. `css/guia-visual.css`: solo el catálogo.
- `js/aeon.js`: luces, muro, cabecera, el índice de las páginas largas y los temas plegados: un enlace a algo de dentro abre el suyo. `js/escena.js`: la nave y el camino con profundidad. El de la portada es el mismo, con nuestra tropa.
- Todo lo que se anima pregunta a `Aeon.toca` si le toca dibujar: 60 veces por segundo como mucho y 30 en reposo. Y todo lienzo WebGL se pide con `Aeon.lienzo`, que lo suelta al salir de la página. Sin eso, 24 páginas seguidas ocupaban 1,8 GB de gráfica.
- Un programa de la gráfica no se puede usar hasta que se cumple su `lista`. La primera visita tarda en prepararlos, y esperarlos ahí mismo dejaba la página sin responder.
- `js/talla.js`: el árbol que va tallado en el muro. `js/datos-escenas.js`: las imágenes de las escenas, porque con doble clic el navegador no deja leerlas sueltas.
- `js/ejercito.js`: nombre, luz y retrato de cada tropa, y el reparto del Espíritu. Es el mismo reparto de `guias/herramientas/ejercito.cjs`.
- `js/mando.js`: el panel y el orbe. `js/portada.js`: el resto de la portada. Cada puerta enseña debajo su herramienta, y un enlace como `index.html#companion` también la abre. El ejército se prepara al acercarse a él. Los tres caminos de «¿Por dónde vas?» están escritos en `index.html`; aquí se elige cuál se ve y se dibuja la línea. Con `?e=bruja-zombis` empieza por ese ejército. Sin nada, por el tuyo: el último que miraste al poner tu nivel en una guía o al leer tu registro en el optimizador. El botón te lleva a su ficha «A tu nivel».
- `js/legion.js`: la escena. Se monta con `Legion.montar(caja, { plan })`, se cambia con `escena.formar(plan)` y se cuenta con `escena.poner({ piromanos: 5 })`. Una tropa sin figura sale como una llama con el color de su familia. La luz de cada líder está en `LIDERES`, y el sitio de cada uno cuando salen juntos, en `JUNTOS`. Dibuja con la gráfica, a través de un pincel que entiende las órdenes 2D que usa la escena: `drawImage`, giros, escalas y recortes rectos.
- `js/coleccion.js`: fichas, poses y efectos del bestiario, y el giro. Cada criatura tiene en `img/legion/gira/` una hoja con sus 36 lados, que solo se descarga al girarla.
- `js/arbol.js`: el árbol de la portada y los sellos de ascendencia.
- `js/resumen.js`: el resumen de `Client.txt` que comparten las páginas, para que el jugador elija el archivo una sola vez. Vuelve a escribir solo las líneas que reconoce, así que el chat no pasa, y cambia los nombres por un número. Quita las zonas y los niveles que se repiten, y no pierde ninguna pasiva ni ningún punto. Jugando en grupo decide cuál de los que suben es el jugador, al final y con el registro entero a la vista, y de los demás no deja nada. Guarda hasta 1 MB: si no cabe, deja fuera las partidas más viejas y lo dice en `recortado`, para que nadie cambie un personaje entero por uno a medias. La página que lo use tiene que decirlo y dejar borrarlo.
- `js/datos-renders.js`: medidas de cada render. Lo escribe `herramientas/3d/empaqueta.py`. `js/datos-gira.js`: las de cada hoja, y dónde caen los ojos y el fuego en cada lado. Lo escribe `herramientas/3d/hoja.py`.
- `img/legion/media/`: las mismas figuras a mitad de tamaño, para móviles y pantallas de hasta 1080p. `python portal/herramientas/3d/mediana.py` las rehace.
- `img/legion/`: renders de la nave, la tropa, los personajes y el fuego. `img/ui/`: marcos, orbe, engastes y texturas. Se hacen en el [taller de Blender](herramientas/3d/LEEME.md).

Para actualizar el árbol tras un parche, desde la raíz del repositorio. Escribe también `js/talla.js`:

```sh
python portal/herramientas/generar-arbol.py guias/herramientas/datos/arbol/1.0.1.json portal/js/datos-arbol.js
```

El archivo de origen es el `data.json` de [poe2-skilltree-export](https://github.com/grindinggear/poe2-skilltree-export), con la versión como nombre. Se descartan las pasivas que exigen otra ascendencia. Cuentan como tuyas las que nombran a esbirros, no muertos, espectros o compañeros.

La entrada de la portada, `img/portada.webp`, es la ilustración de PathFinder con nuestros renders junto a la hoguera. `python portal/herramientas/portada.py` la rehace, con las fotos de las seis puertas.

Si cambia un render de la nave, la ilustración o la entrada, `node portal/herramientas/datos-escenas.mjs` rehace `js/datos-escenas.js`.

Los emblemas de los temas, `img/ui/tema-*.webp`, son recortes de nuestras figuras. `python portal/herramientas/emblemas.py` los rehace.

Si cambia el aspecto de las guías, del optimizador o de PathFinder, `python portal/herramientas/ventanas.py` rehace sus fotos de la portada, `img/ventanas/`. Usa un navegador vacío y ejemplos puestos a mano: nunca los datos de un jugador.

La foto de la brújula se hace aparte, con `python portal/herramientas/brujula.py`. Es su visor de verdad, que contesta a un mapa inventado. La de ahora salió de la alpha.15, un ensayo local. Con el código de `main` sale la misma flecha y cambian las palabras.

Si cambia el aspecto de una cabecera, `python -B portal/herramientas/tarjetas.py` rehace `img/tarjetas/`, la imagen que sale al pegar un enlace, y `img/icono.png`. Al montar la web, cada página recibe la que se llama como ella.

## Pruebas

- `npm test` comprueba, sin navegador, que cabeceras, avisos, tropas, cuentas y colores coinciden con las guías, los filtros y PathFinder.
- `python -B portal/herramientas/comprobar-coleccion.py` abre el portal, las guías y PathFinder como con doble clic, a 360, 820 y 1440 px, con y sin movimiento. Pasa revista a todos los ejércitos y a todas las fichas. Necesita Playwright para Python y Chromium. Con `MOTOR=firefox` o `MOTOR=webkit` usa ese navegador. En Windows, WebKit dibuja sin gráfica y va lento: pruébalo con `reduce`.
- `python -B portal/herramientas/comparar-navegadores.py` mide las imágenes, dibujos y campos de todas las páginas en Firefox y en WebKit, y falla si no miden lo mismo que en Chromium o si una página se sale. Antes, `node herramientas/componer-web.mjs`. Se pasa sola en cada propuesta.
- `node portal/herramientas/cobertura.cjs` cuenta qué tropas de las guías tienen lámina y retrato.

## Reglas

1. El aviso «En desarrollo» y el de no afiliación, en todas las páginas. Sin arte de GGG, anuncios ni zonas de pago.
2. El crédito de BodyParts3D se queda en el pie. Los huesos de los renders salen de ahí y su licencia lo exige.
3. Lo que no existe se dice. Una pregunta de la portada solo se enciende cuando el jugador ya puede resolverla.
4. Los enlaces a otra pieza van por su carpeta del repositorio, como `../guias/index.html`. Al publicar se adaptan solos.
