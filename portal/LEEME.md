# Portal AEON · Guía visual y mockups

**Identidad visual aprobada y cerrada el 24-12-2026.** Las páginas son maquetas navegables con datos de ejemplo. Abre `index.html` con doble clic.

Para añadir criaturas o clases, lee [AMPLIAR.md](AMPLIAR.md).

| Página | Qué enseña |
|---|---|
| `index.html` | Portada con el ejército, índice de clases sobre el árbol y entrada a PathFinder |
| `bruja.html` | Plantilla de página de clase |
| `legion-de-fuego.html` | Plantilla de build: ruta, calculadora, objeto y combate |
| [`guia-visual.html`](guia-visual.html#coleccion) | Bestiario y objetos, color, tipografía, ilustraciones, sellos, piezas, movimiento y reglas de arte |

HTML, CSS y JavaScript escritos a mano, sin dependencias ni compilación. Sirve tal cual en GitHub Pages.

## Bestiario y objetos

En la guía visual pulsa «Ver bestiario y objetos». Elige uno de los doce retratos, cambia de pose, pausa la luz o abre la lámina. «Ver las invocaciones juntas» carga la escena de prueba con la Bruja. Legión de fuego enlaza al pirómano y al cetro. Se puede abrir una ficha directamente, por ejemplo [el enjambre](guia-visual.html?ficha=enjambre#coleccion).

La escena de prueba muestra cantidades ilustrativas. La calculadora conserva sus datos. Los retratos y las láminas quedan disponibles para incorporarlos al generador de guías.

Desde la raíz del repositorio, `node portal/herramientas/cobertura.cjs` cuenta tropas ilustradas y usos en los planes. Para probar las cuatro páginas usa `python -B portal/herramientas/comprobar-coleccion.py` con Playwright para Python y Chromium instalados. Recorre 360, 820 y 1440 px, con movimiento normal y reducido.

## Archivos

- `css/portal.css`: colores, tipografía y componentes.
- `img/legion/`: renders de la nave, la tropa, la invocadora y el fuego. `img/ui/`: marcos, orbe, engastes y texturas.
- `js/datos-renders.js`: medidas de cada render. Lo escribe `herramientas/3d/empaqueta.py`.
- [Taller de Blender](herramientas/3d/LEEME.md) con recetas por ficha.
- `js/coleccion.js` y `css/coleccion.css` contienen los perfiles, poses, efectos y controles.
- `js/legion.js`: la escena. `Legion.montar(caja, opciones)` y `escena.poner({ piromanos, espiritus, constructos, sabuesos })`.
  Para cargar solo las familias que necesitas usa, por ejemplo, `Legion.montar(caja, { familias: ["escarcha","lobos"] })` y después `escena.poner({ escarcha: 2, lobos: 2 })`.
- `js/arbol.js`: `Arbol.mapa` (interactivo), `Arbol.sello` (SVG de una ruta o ascendencia).
- `js/mando.js`: reparto de Espíritu y orbe.
- `js/datos-arbol.js`: generado con `python herramientas/generar-arbol.py data.json js/datos-arbol.js` a partir del `data.json` de [poe2-skilltree-export](https://github.com/grindinggear/poe2-skilltree-export). El script descarta las pasivas que exigen otra ascendencia (`unlockConstraint`).
- `js/datos-legion.js`: datos de ejemplo de la build.

## Datos provisionales

- La ruta de Legión de fuego se corta en el punto 43. Los puntos 44 a 71 dependen de la auditoría de `guias/`.
- Costes, topes de tropas, Huesos de Ullr y teclas vienen de la guía sin auditar.
- «Séquito gigante» y «Sed de sacrificio» son fichas de muestra. No son builds.
- Los recuentos (4.290 pasivas, 141 de esbirros, 68 de compañeros y los de 15 pasos) salen del árbol 1.0.0. Cuentan las pasivas cuyo texto nombra a esbirros, no muertos, espectros o compañeros. Los de 15 pasos están escritos a mano en `js/portada.js`.

## Antes de publicar

1. Sustituir `js/datos-legion.js` por los datos corregidos y quitar los avisos de mockup.
2. Regenerar el árbol con la versión del parche vigente y volver a contar.
3. Mantener el aviso de no afiliación en todas las páginas. Sin arte de GGG, anuncios ni zonas de pago.
4. Mantener el crédito de BodyParts3D en el pie: los huesos de los renders salen de ahí y su licencia lo exige.
