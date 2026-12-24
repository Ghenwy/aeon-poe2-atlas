# Portal AEON · Guía visual y mockups

**Identidad visual aprobada y cerrada el 24-12-2026.** Las páginas son maquetas navegables con datos de ejemplo. Abre `index.html` con doble clic.

Para añadir criaturas o clases, lee [AMPLIAR.md](AMPLIAR.md).

| Página | Qué enseña |
|---|---|
| `index.html` | Portada con el ejército, índice de clases sobre el árbol y entrada a PathFinder |
| `bruja.html` | Plantilla de página de clase |
| `legion-de-fuego.html` | Plantilla de build: ruta, calculadora, objeto y combate |
| `guia-visual.html` | Color, tipografía, ilustraciones, sellos, piezas, movimiento y reglas de arte |

HTML, CSS y JavaScript escritos a mano, sin dependencias ni compilación. Sirve tal cual en GitHub Pages.

## Archivos

- `css/portal.css`: colores, tipografía y componentes.
- `img/legion/`: renders de la nave, la tropa, la invocadora y el fuego. `img/ui/`: marcos, orbe, engastes y texturas.
- `js/datos-renders.js`: medidas de cada render. Lo escribe `herramientas/3d/empaqueta.py`.
- `herramientas/3d/`: scripts de Blender que generan todo el arte.
- `js/legion.js`: la escena. `Legion.montar(caja, opciones)` y `escena.poner({ piromanos, espiritus, constructos, sabuesos })`.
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
3. Mover la demo de PathFinder, que hoy ocupa la raíz de la web, y actualizar los enlaces.
4. Mantener el aviso de no afiliación en todas las páginas. Sin arte de GGG, anuncios ni zonas de pago.
5. Mantener el crédito de BodyParts3D en el pie: los huesos de los renders salen de ahí y su licencia lo exige.
