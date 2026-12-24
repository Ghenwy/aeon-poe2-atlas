# De dónde sale el arte

Todo se genera con Blender desde Python (`pip install bpy`, versión 5.3). No hace falta abrir el programa.

Si tienes la carpeta `taller-3d`, salta al paso 3: el esqueleto ya viene preparado en `norm.blend`.

1. Descarga los huesos de BodyParts3D (los `FMA*.stl` y `parts_list_e.txt`) y ajusta la ruta en `base.py`.
2. `base.py` y `t1.py` importan los huesos. `rig.py` monta el esqueleto articulado y lo guarda.
3. Cada figura tiene su script: `python piro.py <pose 0-5> <muestras> <escala>`. Igual con `crane.py`, `constructo.py`, `sabueso.py` y `bruja.py` (este sin número de pose). Los constructos se guardan como `arana0` a `arana2`.
   - `sabueso.py` y `constructo.py` se han modelado mirando capturas del juego como referencia de silueta y materiales. No contienen mallas, texturas ni imágenes de GGG.
4. `nave.py <muestras> <ancho>` hace la catedral, `llama.py <fotogramas> 0 1` el fuego, y `ui.py` y `botas.py` los marcos, el orbe y el objeto.
5. `empaqueta.py` recorta, pasa a WebP y escribe `js/datos-renders.js`.

Cada figura sale en dos tomas, `_f` con luz fría y `_h` solo con fuego. La web las suma.

`rutas.py` dice dónde está todo: la variable `TALLER` es la carpeta de trabajo (por defecto `/tmp/taller`) y la web se localiza sola. `vista.py` suma las dos tomas para verlas juntas. Cómo añadir una criatura: [AMPLIAR.md](../../AMPLIAR.md).
