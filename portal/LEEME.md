# Portal AEON

La portada de la web, con el bestiario y la guía visual. Abre `index.html` con doble clic. **La identidad visual se aprobó y se cerró el 24-12-2026.**

HTML, CSS y JavaScript escritos a mano, sin dependencias ni compilación. Para añadir criaturas o clases, lee [AMPLIAR.md](AMPLIAR.md).

| Página | Qué enseña |
|---|---|
| `index.html` | Siete preguntas del jugador, un ejército para levantar, los trece ordenados por daño, el árbol por clases, los filtros y PathFinder |
| `bestiario.html` | Doce fichas de esbirros, bestias y objetos. Una se abre directamente con su clave: [el enjambre](bestiario.html?ficha=enjambre#coleccion) |
| `guia-visual.html` | Color, tipografía, sellos, piezas, movimiento y reglas de arte |
| `404.html` | La que sirve GitHub cuando una dirección no existe |

Las páginas de clase y de ejército son las de [`guias/`](../guias/LEEME.md), que llevan la misma cabecera, los mismos títulos y la misma nave.

## De dónde sale cada dato

El portal no guarda cifras propias. Si cambia la fuente, cambia la portada.

| Dato | Fuente |
|---|---|
| Ejércitos, costes, unidades, medidas de daño y clases con guía | `guias/datos/atlas.js`, que escribe el generador de guías |
| Árbol, pasivas de esbirros y cercanía de cada clase | `js/datos-arbol.js`, generado con el árbol oficial |
| Mejoras del acto I y zonas | `pathfinder/src/act1.js` |
| Lo que ya has recogido | El navegador del jugador, donde lo guarda PathFinder. No sale de ahí |
| Colores del botín | Los filtros de `filtros/1.0.3a/invocador/` |

Unas pocas cuentas van escritas en `index.html`, como «Nueve ejércitos de Bruja». Si dejan de ser verdad, falla `npm test` y dice cuál.

## Archivos

- `css/portal.css`: colores, tipografía y componentes. `css/coleccion.css`: solo el bestiario.
- `js/ejercito.js`: nombre, luz y retrato de cada tropa, y el reparto del Espíritu. Es el mismo reparto de `guias/herramientas/ejercito.cjs`.
- `js/mando.js`: el panel y el orbe. `js/portada.js`: el resto de la portada. Con `?e=bruja-zombis` empieza por ese ejército.
- `js/legion.js`: la escena. Se monta con `Legion.montar(caja, { plan })`, se cambia con `escena.formar(plan)` y se cuenta con `escena.poner({ piromanos: 5 })`. Una tropa sin figura sale como una llama verde.
- `js/coleccion.js`: fichas, poses y efectos del bestiario.
- `js/arbol.js`: el árbol de la portada y los sellos de ascendencia.
- `js/resumen.js`: el resumen de `Client.txt` que comparten las páginas, para que el jugador elija el archivo una sola vez. Vuelve a escribir solo las líneas que reconoce, así que el chat no pasa, y cambia los nombres por un número. Guarda hasta 1 MB, lo más reciente. La página que lo use tiene que decirlo y dejar borrarlo.
- `js/datos-renders.js`: medidas de cada render. Lo escribe `herramientas/3d/empaqueta.py`.
- `img/legion/`: renders de la nave, la tropa, la invocadora y el fuego. `img/ui/`: marcos, orbe, engastes y texturas. Se hacen en el [taller de Blender](herramientas/3d/LEEME.md).

Para actualizar el árbol tras un parche, desde la raíz del repositorio:

```sh
python portal/herramientas/generar-arbol.py guias/herramientas/datos/arbol/1.0.1.json portal/js/datos-arbol.js
```

El archivo de origen es el `data.json` de [poe2-skilltree-export](https://github.com/grindinggear/poe2-skilltree-export), con la versión como nombre. Se descartan las pasivas que exigen otra ascendencia. Cuentan como tuyas las que nombran a esbirros, no muertos, espectros o compañeros.

## Pruebas

- `npm test` comprueba, sin navegador, que cabeceras, avisos, tropas, cuentas y colores coinciden con las guías, los filtros y PathFinder.
- `python -B portal/herramientas/comprobar-coleccion.py` abre el portal, las guías y PathFinder como con doble clic, a 360, 820 y 1440 px, con y sin movimiento. Pasa revista a todos los ejércitos y a las doce fichas. Necesita Playwright para Python y Chromium.
- `node portal/herramientas/cobertura.cjs` cuenta qué tropas de las guías tienen lámina y retrato.

## Reglas

1. El aviso «En desarrollo» y el de no afiliación, en todas las páginas. Sin arte de GGG, anuncios ni zonas de pago.
2. El crédito de BodyParts3D se queda en el pie. Los huesos de los renders salen de ahí y su licencia lo exige.
3. Lo que no existe se dice. Una pregunta de la portada solo se enciende cuando el jugador ya puede resolverla.
4. Los enlaces a otra pieza van por su carpeta del repositorio, como `../guias/index.html`. Al publicar se adaptan solos.
