# Añadir criaturas y clases

La identidad visual se cerró el 24-12-2026. Esto explica cómo ampliarla sin que se note la costura.

## Antes de modelar, mira la criatura del juego

Los primeros sabuesos y constructos se inventaron y hubo que rehacerlos. Busca capturas y apunta silueta, postura, material y de dónde sale la luz. Sirven las fichas de PoE2DB, la serie «Minion Compendium» de YouTube, que dedica un vídeo a cada esbirro, y la [base de datos de Gaming with DaOpa](https://gamingwithdaopa.ellatha.com/poe2/wiki/monsters/), que enseña el modelo de cada monstruo. Con el nombre no basta: el Tirador maraketh es una arquera con un tocado altísimo.

Se imita la silueta y el tono. No se copian mallas, texturas, iconos ni ilustraciones de GGG, y las capturas de referencia no se guardan en el repositorio.

## Una criatura nueva

**1. Prepara el taller.** Sigue [el arranque del taller](herramientas/3d/LEEME.md). Para el bestiario basta con Blender 4.5 LTS en segundo plano, Python y Pillow. La carpeta de trabajo `TALLER` guarda las mallas, el esqueleto preparado y los renders originales fuera de Git. Si partes de cero, el taller reconstruye el esqueleto a partir de BodyParts3D.

Desde la raíz, `node portal/herramientas/cobertura.cjs` cuenta qué tropas de las guías tienen lámina y retrato, y en cuántas builds aparecen. Escoge primero una que falte y se repita. Para los objetos y enemigos ajenos al ejército, revisa las fichas de `js/coleccion.js`.

**2. Parte del script que más se parezca** (`herramientas/3d/`):

| Criatura | Copia de | Qué trae |
|---|---|---|
| Esqueleto humano | `rodelero.py`, `bruto.py`, `tirador.py` o `clerigo.py` | `esbirro.py` lleva las manos y los pies a donde digas. `piezas.py` trae armas, vendas, correas, cadenas y ropa. En `rodelero.py`, `chapa()` hace placas curvas con su reborde |
| Montaje de huesos | `constructo.py` | Cadenas de vértebras, patas, hojas y ataduras |
| Bestia de carne o pelo | `oso.py`, `gorila.py` o `colmillo.py` | `bestia.py` funde esferas en una piel y siembra el pelo, los cuernos, las garras y los ojos |
| La misma bestia, domada y de espectro | `hormiga.py` o `saqueador.py` | Una pose más con la luz verde de los compañeros |
| Enemigo, bestia y espectro de la misma especie | `avispa.py` | Una anatomía con tres posturas y materiales |
| Algo líquido, de arena o translúcido | `elemental.py`, `genio.py` o `recipiente.py` | El material, los goterones, los granos y la parte que se deshace |
| Persona de carne con oro y plumas | `vaal.py` | Penachos pluma a pluma, collar y faldar de placas que se ajustan al cuerpo, paño con cenefa y flecos |
| Guerrero pintado o desollado | `orok.py` o `fanatico.py`, que también es el portaestandarte | `atleta()`, de `carne.py`, pone el cuerpo. `piel_pintada()` cuartea el barro donde diga `pinta()`, y `fibras()` peina el músculo a lo largo de cada haz |
| Alguien con máscara y arco | `cultista.py` | Un cráneo de ciervo con su cornamenta, manto de plumas sobre los hombros, polainas de pelo y las vainas del suelo |
| Alguien con armadura de discos y ropa bordada | `maraketh.py` | `monedas()` cose los discos uno a uno, `pliega()` hace fajas y velos, y `borda()` pone el dibujo sobre la tela. Trae el arco, el carcaj y los torbellinos de arena |
| Encapuchado con jirones y garras | `carcelero.py` | `Jirones` cuelga las tiras de tela por capas. Trae la capucha con su hebilla, las uñas largas, el manojo de llaves y la onda del suelo |
| Insecto grande o cangrejo | `cosechador.py` o `cangrejo.py` | Caparazón con manchas y surcos, ojos de celdillas, alas con nervios y púas por miles. Las patas, las placas y las hoces con dientes son de `bestia.py` |
| Insecto con alas que vuela | `avispon.py` | Cola en anillos con la luz entre uno y otro, pelusa y cuatro alas con `ala()`, de `bestia.py`, que también valen rotas |
| Alguien consumido, con saco y harapos | `subordinado.py` | Un saco cosido por cabeza, vendas, calzón de arpillera y garras |
| Espantajo de huesos atados | `rompecostillas.py` | Huesos sueltos del esqueleto unidos con soga: un yugo de fémures, brazos colgando y un sonajero |
| Alguien con cuchillas por brazos y piernas | `filocortante.py` | `hoja()` hace hojas largas con lomo, mesa, filo y mellas. La capucha de oro en punta y las hombreras son chapas curvas con su greca. Trae también el muslo desollado y el espinazo de acero |
| Una estatua o algo de barro | `terracota.py` | Barro agrietado con la luz dentro, láminas cosidas, casco, escudo y hoz |
| Varios iguales en formación | `artilleria.py` | Un soldado vestido una vez y copiado, con su fuego |
| Un arma suelta | `viviente.py` | Hierro al rojo, cadenas y chispas. Flota por encima de la tropa |
| Un paño con dibujo | `estandarte.py` | El emblema se calcula en el material, y las ondas no hace falta simularlas |
| Grupo de insectos | `enjambre.py` | Dos formaciones y un ciclo de aleteo de 12 fotogramas |
| Gema, joya o cetro | `relicario.py` | Facetas, engastes y metales |
| Algo que flota | `crane.py` | Pieza suelta con luz propia |
| Personaje de una clase | `cazadora.py`, `mercenario.py`, `monje.py` o `titan.py`, que es el Guerrero | Figura grande que preside la escena. `carne.py` funde los músculos sobre el esqueleto, hace la cara y siembra el pelo y las pieles |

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

- Añade la ficha a `js/coleccion.js` con su nombre, descripción alternativa, uso, luz y poses. Reutiliza la clave de la tropa en las guías siempre que exista. Enlázala con `bestiario.html?ficha=escarcha#coleccion`, cambiando la clave.
- Para una tropa, registra `MODELOS` y `FAMILIA` en `js/legion.js` y, si los necesita, `PUESTOS` y `TALLA`. Si pelea delante va también en `CERCA`; si es un animal, en `ANIMALES`; si es ancha, en `ANCHOS`, y si vuela, en `ALADAS`: baja del aire y cada una se queda a su altura. Inclúyela también en `FAMILIAS` de `js/guia.js` para comparar siluetas.
- En `js/ejercito.js`, ponle `lamina: true` y, si su clave en la escena es otra, `escena`. Si comparte escena con otra pero no aspecto, `cara` dice cuál es su retrato. Desde ese momento sale con su figura y su retrato en vez de la llama, también en las guías.
- Si está en la lista de espectros y ninguna guía la lleva, pon su clave en `figura`, en `guias/herramientas/mejores-espectros.cjs`.
- Los costes y las unidades no se tocan aquí. Vienen de las guías.

**7. Dale la vuelta.** En el bestiario, la primera pose de cada ficha se gira con el dedo. Con `VUELTA`, el script de la criatura hace todos sus lados en vez de las dos tomas. `hoja.py` los junta en `img/legion/gira/` y apunta sus medidas en `js/datos-gira.js`. Hazlo con la pose ya empaquetada, porque se mide sobre ella.

```powershell
$env:VUELTA = 36
$env:GRAFICA = 'OPTIX'
blender --background --factory-startup --python-exit-code 1 --python "$d/escarcha.py" -- 0 32 1
Remove-Item env:VUELTA, env:GRAFICA
python -B "$d/hoja.py" escarcha0
```

Son de dos a seis minutos con la tarjeta de vídeo. Los ojos y el fuego siguen brillando mientras gira, y desaparecen cuando la figura los tapa. Si `hoja.py` dice que se sale del encuadre, sube `HOLGURA` en `lib.py` y repítela. Si cambias la pose, repite también la vuelta: `npm test` avisa si los ojos ya no caen en su sitio.

## Magos de hielo y otras luces

La toma `_h` admite cualquier color. El mago de escarcha usa azul `#71baff`. Despliega «Ver las invocaciones juntas» para compararlo con el alma de la Bruja `#7fe8d0`, la bestia y el espectro `#b9a0ff`. `Legion.iluminar` sitúa las partículas, el halo y los ojos en los puntos que proyectó Blender. El nombre histórico `fuego` sirve también para el báculo y la mano del mago.

## Una clase nueva

La página de la clase la escribe el [generador de guías](../guias/LEEME.md#cambiar-algo). En la portada, el selector, la tabla «¿Quién pega más?» y la lista de clases se rellenan solos con los ejércitos que traigan las tres medidas. Queda a mano:

1. Dar nombre y luz a sus tropas en `TROPAS`, de `js/ejercito.js`. Cada familia lleva el color de lo que invoca. El color luminoso no decora.
2. Ponerla en las dos listas de clases, la de `index.html` y la de `filtros.html`. `npm test` falla y dice cuál falta. Los ejércitos de cada una se cuentan solos.
3. Modelar su personaje, con el nombre de la clase y sin número, como `bruja` o `druida`. En cuanto está en `js/datos-renders.js` encabeza la entrada de su guía. Su luz se elige en `LIDERES`, de `js/legion.js`, y su sitio junto a los demás, en `JUNTOS`. Su lámina sale sola en la página donde se elige clase. Hasta entonces, su guía enseña la tropa sin nadie delante.

Los sellos no hay que dibujarlos: `Arbol.sello` los saca del árbol y ya están las 26 ascendencias.

## Cuándo está terminada

- Al lado de la referencia, un jugador la reconoce sin leer el nombre.
- A tamaño de escena, unos 200 px, la silueta se distingue de las demás.
- Se ven volumen, material y luz. Nada plano ni contornos de dibujo.
- `python -B portal/herramientas/comprobar-coleccion.py` recorre las páginas, los ejércitos, las fichas y las poses en Chromium, a tres anchos y con el movimiento reducido. Añade las variantes nuevas a esa prueba. Revisa también la silueta a mano.
- `node herramientas/revisar.mjs`, desde la raíz del repositorio, no encuentra nada.
