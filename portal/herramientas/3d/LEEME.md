# De dónde sale el arte

Las imágenes listas para la web están en [img/legion](../../img/legion). Para verlas basta con abrir el [bestiario](../../bestiario.html). Para fabricarlas usamos Blender en segundo plano.

## Bestiario y objetos

Probado con Blender 4.5.14 LTS y Python con Pillow. Blender aporta su propio Python, NumPy y `bpy`. En PowerShell, desde la raíz del repositorio, prepara un entorno con Pillow y configura una carpeta de trabajo fuera de la web. El ejemplo usa `atlas/`, que se queda fuera de Git.

```powershell
$env:TALLER = Join-Path $PWD 'atlas/taller-3d'
$d = 'portal/herramientas/3d'
python -B "$d/prepara_huesos.py"
python -B "$d/coleccion.py" escarcha
```

Si Blender no está en el PATH, añade `--blender` y la ruta al ejecutable al comando de `coleccion.py`. Por defecto usa seis hilos y procesa las poses en serie. Se puede ajustar con `--hilos`. Con `--grafica OPTIX` calcula la tarjeta de vídeo, y una pose tarda alrededor de medio minuto. Vale también `CUDA`, `HIP` o `METAL`, según la tarjeta. No lo lances mientras juegas.

- Omite `prepara_huesos.py` si ya tienes `norm.blend` o `huesos.blend`, o si solo vas a producir animales, insectos, gemas o joyas. Es el único paso que requiere red. Recupera el índice y las piezas necesarias de [BodyParts3D, revisión fijada](https://github.com/Kevin-Mattheus-Moerman/BodyParts3D/tree/2c83c698788cff57f6317bddcf712e7acfbea7d8/assets/BodyParts3D_data). Hay 248 mallas entre 302 nombres anatómicos. Algunos corresponden a grupos sin STL individual. Mantén el crédito del pie de página.
- En el primer render con huesos, `t1.py` importa las mallas y `rig.py` guarda la versión normalizada. Las dos tomas de cada pose y sus puntos de luz se guardan en `out/s/`. La toma `_f` recoge la luz fría y `_h` la luz propia de la familia.
- Elige una o varias claves de `recetas`, en `coleccion.py`. La opción `todas` las genera todas. La ficha del pirómano no está ahí: reutiliza las seis poses originales.
- Para repetir solo el empaquetado usa `python -B "$d/empaqueta.py" --coleccion escarcha`. Sin claves tras `--coleccion` hacen falta todas las fichas renderizadas. El empaquetador comprueba tamaños, margen y anclajes, y conserva las demás entradas de `js/datos-renders.js`. Para el enjambre compone además `vuelo.webp` con doce cuadros de 160 × 160.
- Para que una ficha se pueda girar hacen falta sus 36 lados. Se hacen aparte, con `VUELTA` y `hoja.py`: está en el paso 7 de [AMPLIAR.md](../../AMPLIAR.md#una-criatura-nueva).

## Referencias de las fichas

La postura, los materiales y la iluminación son interpretaciones del taller. Para distinguir variantes se consultaron el [mago de escarcha](https://poe2db.tw/es/Skeletal_Frost_Mage), el [guerrero](https://poe2db.tw/es/Skeletal_Warrior), el [guardia vaal](https://poe2db.tw/es/Vaal_Guard), la [manada](https://poe2db.tw/es/Wolf_Pack), la [avispa ninfa](https://poe2db.tw/es/Nymph_Wasp) y el [enjambre](https://poe2db.tw/us/Ravenous_Swarm). Para los esqueletos, la serie [Minion Compendium](https://www.youtube.com/@truditoru619/search?query=Minion%20Compendium). Para las hormigas, la hiena centauro, el jabalí, el gorila, el cosechador, el fanático, el orok, la arquera y el cangrejo, la [wiki de espectros](https://poe2spectrewiki.com/) y la de [Gaming with Daopa](https://gamingwithdaopa.ellatha.com/poe2/wiki/monsters/sun-clan-scavenger/). Para el Druida, [la web del juego](https://pathofexile2.com/classes/druid). Para [Kelari](https://poe2db.tw/us/Kelari%2C_the_Tainted_Sands), su ficha, y para el elemental de sangre, [la suya](https://poe2spectrewiki.com/blood-elemental-details/). Para el [subordinado](https://poe2spectrewiki.com/subservant-details/), el [rompecostillas](https://poe2spectrewiki.com/ribrattle-freythorn-details/), el [portaestandarte](https://poe2spectrewiki.com/bannerbearing-zealot-details/) y el [enjambre de plaga](https://poe2spectrewiki.com/plague-swarm-details/), sus fichas en la wiki de espectros. Para el [especialista filocortante](https://gamingwithdaopa.ellatha.com/poe2/wiki/monsters/bladelash-transcendent/), la [avispa ninfa](https://gamingwithdaopa.ellatha.com/poe2/wiki/monsters/nymph-wasp/), el [Tirador maraketh](https://gamingwithdaopa.ellatha.com/poe2/wiki/monsters/maraketh-marksman/) y el [Guardia eterno](https://gamingwithdaopa.ellatha.com/poe2/wiki/monsters/eternal-guard/), las de Gaming with Daopa. Para el Monje, la [Máscara hueca](https://poe2db.tw/us/The_Hollow_Mask). El [recipiente de espíritu](https://poe2db.tw/us/Spirit_Vessel), el [Protector de la Llama](https://poe2db.tw/us/Keeper_of_the_Flame) y el estandarte son interpretación nuestra a partir de lo que dice su gema. Las capturas de referencia y el arte del juego se quedan fuera del portal.

## Escena original

La receta anterior usa Python 3.13 con `bpy==5.3.1`, Pillow y NumPy. Para regenerar la escena completa conserva sus originales en el taller.

1. Define `TALLER` como en el ejemplo anterior.
2. Usa el esqueleto preparado.
3. Cada figura tiene su script: `python piro.py <pose 0-5> <muestras> <escala>`. Igual con `crane.py`, `constructo.py`, `sabueso.py` y `bruja.py` (este sin número de pose). Los constructos se guardan como `arana0` a `arana2`.
   - `sabueso.py` y `constructo.py` se han modelado mirando capturas del juego como referencia de silueta y materiales. No contienen mallas, texturas ni imágenes de GGG.
4. `nave.py <muestras> <ancho>` hace la catedral, `llama.py <fotogramas> 0 1` el fuego, y `ui.py` y `botas.py` los marcos, el orbe y el objeto.
5. `empaqueta.py` sin opciones procesa la escena original. Para las láminas con fuego necesita también los fotogramas de `out/ll/`.

`rutas.py` dice dónde está todo: la variable `TALLER` es la carpeta de trabajo (por defecto `/tmp/taller`) y la web se localiza sola. `vista.py` suma las dos tomas para verlas juntas. Cómo añadir una criatura: [AMPLIAR.md](../../AMPLIAR.md).
