# Añadir criaturas y clases

La identidad visual se cerró el 24-12-2026. Esto explica cómo ampliarla sin que se note la costura.

## Antes de modelar, mira la criatura del juego

Los primeros sabuesos y constructos se inventaron y hubo que rehacerlos. Busca capturas y apunta silueta, postura, material y de dónde sale la luz. Sirven las fichas de PoE2DB y la serie «Minion Compendium» de YouTube, que dedica un vídeo a cada esbirro.

Se imita la silueta y el tono. No se copian mallas, texturas, iconos ni ilustraciones de GGG, y las capturas de referencia no se guardan en el repositorio.

## Una criatura nueva

**1. Prepara el taller.** Sigue [el arranque del taller](herramientas/3d/LEEME.md). Para el bestiario basta con Blender 4.5 LTS en segundo plano, Python y Pillow. La carpeta de trabajo `TALLER` guarda las mallas, el esqueleto preparado y los renders originales fuera de Git. Si partes de cero, el taller reconstruye el esqueleto a partir de BodyParts3D.

Desde la raíz, `node portal/herramientas/cobertura.cjs` cuenta qué tropas de las guías tienen lámina y retrato, y en cuántas builds aparecen. Escoge primero una que falte y se repita. Para los objetos y enemigos ajenos al ejército, revisa las fichas de `js/coleccion.js`.

**2. Parte del script que más se parezca** (`herramientas/3d/`):

| Criatura | Copia de | Qué trae |
|---|---|---|
| Esqueleto humano | `escarcha.py`, `centinelas.py` o `piro.py` | Esqueleto articulado con poses, armas y ropa |
| Montaje de huesos | `constructo.py` | Cadenas de vértebras, patas, hojas y ataduras |
| Bestia de carne o pelo | `sabueso.py` | Cuerpo por volúmenes y 46.000 mechones |
| Enemigo, bestia y espectro de la misma especie | `avispa.py` | Una anatomía con tres posturas y materiales |
| Grupo de insectos | `enjambre.py` | Dos formaciones y un ciclo de aleteo de 12 fotogramas |
| Gema, joya o cetro | `relicario.py` | Facetas, engastes y metales |
| Algo que flota | `crane.py` | Pieza suelta con luz propia |
| Personaje de una clase | `bruja.py` | Figura grande con manto y arma |

**3. Itera en borrador.** Con `TALLER` y el esqueleto preparados, prueba una pose al 50 % y suma las luces. El borrador sustituye los PNG de esa pose en el taller. Vuelve a renderizar en calidad final antes de empaquetar.

```powershell
$d = 'portal/herramientas/3d'
blender --background --factory-startup --python-exit-code 1 --python "$d/escarcha.py" -- 0 10 0.5
python -B "$d/vista.py" "$env:TALLER/out/s" "$env:TALLER/vista.jpg" escarcha0
```

**4. Respeta lo que espera la web.** Cada figura deja en `out/s/`:

- `nombre0_f.png`, solo luz fría. `nombre0_h.png`, solo su luz propia. Mismo tamaño y sin tocar los bordes.
- `nombre0.json`, con los puntos `ojos` y `fuego`. La lista de ojos puede ir vacía, y solo se ponen los que se ven.
- Para una tropa que se repita, de dos a seis variantes. Una pieza de equipo puede llevar una sola.

**5. Empaqueta.** Registra el script y sus argumentos en `recetas` de `coleccion.py`. En `empaqueta.py` añade el nombre a `ALTO`, con el mismo `alto` que usa `plato()`. En `FICHAS` indica el modelo principal, el fondo, los ojos y el centro y alto del retrato en fracciones del encuadre. Registra la segunda pose en `variantes` cuando la haya. El lanzador renderiza y empaqueta solo las fichas que le pidas. Cada una aporta una lámina de 480 × 640, un retrato de 300 × 170 y las tomas de cada pose. Las medidas y los puntos de luz se incorporan a `js/datos-renders.js`.

**6. Conéctala a la escena.**

- Añade la ficha a `js/coleccion.js` con su nombre, descripción alternativa, uso, luz y poses. Reutiliza la clave de la tropa en las guías siempre que exista. Enlázala con `guia-visual.html?ficha=escarcha#coleccion`, cambiando la clave.
- Para una tropa, registra `MODELOS`, `PUESTOS`, `TALLA` y `FAMILIA` en `js/legion.js`. Las familias de cada escena se eligen al montarla. Inclúyela también en `FAMILIAS` de `js/guia.js` para comparar siluetas.
- El mando y los costes de una build se conectan por separado, con datos de las guías. El bestiario no cambia la reserva de Espíritu.

## Magos de hielo y otras luces

La toma `_h` admite cualquier color. El mago de escarcha usa azul `#71baff`. Despliega «Ver las invocaciones juntas» para compararlo con el alma de la Bruja `#7fe8d0`, la bestia y el espectro `#b9a0ff`. `Legion.iluminar` sitúa las partículas, el halo y los ojos en los puntos que proyectó Blender. El nombre histórico `fuego` sirve también para el báculo y la mano del mago.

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
- `python -B portal/herramientas/comprobar-coleccion.py` recorre las fichas y las poses en Chromium. Añade las variantes nuevas a esa prueba. Revisa también la silueta a mano.
- `node herramientas/revisar.mjs`, desde la raíz del repositorio, no encuentra nada.
