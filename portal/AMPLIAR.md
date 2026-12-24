# Añadir criaturas y clases

La identidad visual se cerró el 24-12-2026. Esto explica cómo ampliarla sin que se note la costura.

## Antes de modelar, mira la criatura del juego

Los primeros sabuesos y constructos se inventaron y hubo que rehacerlos. Busca capturas y apunta silueta, postura, material y de dónde sale la luz. Sirven las fichas de PoE2DB y la serie «Minion Compendium» de YouTube, que dedica un vídeo a cada esbirro.

Se imita la silueta y el tono. No se copian mallas, texturas, iconos ni ilustraciones de GGG, y las capturas de referencia no se guardan en el repositorio.

## Una criatura nueva

**1. Prepara el taller.** Hace falta Python 3.13 y `pip install bpy==5.3.1 pillow numpy`. La carpeta `taller-3d` guarda el esqueleto preparado (`norm.blend`), el árbol y los renders originales. No está en Git por su peso. Cópiala a un disco local y apunta la variable `TALLER` a esa copia.

**2. Parte del script que más se parezca** (`herramientas/3d/`):

| Criatura | Copia de | Qué trae |
|---|---|---|
| Esqueleto humano: magos, guerreros, arqueros | `piro.py` | Esqueleto articulado con poses y ropa simulada |
| Montaje de huesos | `constructo.py` | Cadenas de vértebras, patas, hojas y ataduras |
| Bestia de carne o pelo | `sabueso.py` | Cuerpo por volúmenes y 46.000 mechones |
| Algo que flota | `crane.py` | Pieza suelta con luz propia |
| Personaje de una clase | `bruja.py` | Figura grande con manto y arma |

**3. Itera en borrador.** `python piro.py 0 10 .5` y luego `python vista.py $TALLER/out/s vista.jpg piro0`, que suma las dos luces. Tarda alrededor de un minuto con cuatro núcleos. La versión final va con 26 a 40 muestras y cuesta de 2 a 5 minutos por figura. No lances más de dos a la vez.

**4. Respeta lo que espera la web.** Cada figura deja en `out/s/`:

- `nombre0_f.png`, solo luz fría. `nombre0_h.png`, solo su luz propia. Mismo tamaño y sin tocar los bordes.
- `nombre0.json`, con los puntos `ojos` y `fuego`. La lista de ojos puede ir vacía, y solo se ponen los que se ven.
- De dos a seis variantes, para que un grupo no parezca clonado.

**5. Empaqueta.** En `empaqueta.py` añade el nombre a `ALTO`, con el mismo `alto` que usa `plato()`, y sus líneas de `lamina()`. Al ejecutarlo escribe los WebP y `js/datos-renders.js`.

**6. Conéctala a la escena.**

- `js/legion.js`: `MODELOS` (variantes), `PUESTOS` (fila y posición; el número de puestos es el tope visible), `TALLA`, `cuenta` y su rama de dibujo si tiene efectos propios.
- `js/mando.js`: `TROPAS`, con nombre, color y tope. El coste solo está pensado para pirómanos y espíritus.
- `js/guia.js`: `FAMILIAS`, para que salga en la guía visual.

## Magos de hielo y otras luces

La toma `_h` admite cualquier color: basta con cambiar las luces del grupo `f` del script. El resplandor, los ojos y la llama de `js/legion.js` son siempre naranjas, así que antes hay que darles un color por familia.

Falta elegir el color del hielo. No debe confundirse con alma `#7fe8d0` ni con espectro `#b9a0ff`. Decídelo viendo los tres juntos y añádelo a `css/portal.css` y a la guía visual.

## Una clase nueva

1. Copia `bruja.html` y `js/clase.js`. Cambia los textos, `ASC` (ascendencias) y `BUILDS`.
2. Los sellos no hay que dibujarlos: `Arbol.sello` los saca del árbol y ya están las 26 ascendencias.
3. La figura central es siempre la Bruja, porque `js/legion.js` pide el modelo `bruja` por su nombre. Para otra clase hay que convertirlo en una opción de `Legion.montar` y modelar su personaje.
4. Cada clase tiene el color de lo que invoca. El color luminoso no decora.

## Cuándo está terminada

- Al lado de la referencia, un jugador la reconoce sin leer el nombre.
- A tamaño de escena, unos 200 px, la silueta se distingue de las demás.
- Se ven volumen, material y luz. Nada plano ni contornos de dibujo.
- Las cuatro páginas abren sin errores a 360, 820 y 1440 px, y con el movimiento reducido.
- `node herramientas/revisar.mjs`, desde la raíz del repositorio, no encuentra nada.
