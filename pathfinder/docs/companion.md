# ¿Qué me dejo atrás?

El panel que abre el lateral de PathFinder. Dice qué mejoras permanentes has dejado por el camino, en cuál te conviene ir primero, cómo llegar y por qué. Vale para los seis actos.

## Cómo se pone al día

| Dónde | Qué haces tú | Qué pasa después |
|---|---|---|
| Aplicación de Windows | Conectar `Client.txt` una vez | Marca lo que ya demuestra el registro, con **Deshacer** por si no es tu personaje, y los pasos mientras juegas. Al abrirla otro día reconoce al personaje y recoge lo que hiciste sin ella |
| Web | Pulsar **Leer mi Client.txt** y elegir el archivo, aquí o en el optimizador | Lee el registro entero en tu navegador y marca lo que demuestra, también con **Deshacer**. Para ponerlo al día, vuelve a elegirlo |
| Sin registro | Elegir tu zona | Supone que has pasado por las anteriores y lista sus mejoras para que las confirmes |

Al avanzar a un tramo nuevo de la campaña, un aviso dice lo que se queda en el anterior. Sale una sola vez y no al volver al campamento a vender. En modo compacto queda una línea con cuántas te dejas en este acto y cuál es la siguiente.

**Solo afirma lo que sabe.** «Te dejas» sale con lo que falta seguro: lo que has dicho tú, un libro sin su aviso o algo de una zona en la que nunca has entrado. Lo que el registro no puede saber lo pregunta en modo compacto, de una en una y solo del acto en el que estás: **¿La tienes ya?**, con Sí y No.

## Qué demuestra el registro

| Línea del juego | Qué marca |
|---|---|
| Entrada en una zona | Los pasos obligatorios que la abren, hasta el final del acto VI |
| Aviso de 2 puntos de pasiva de set de armas | El libro de esa zona o el que se cobra en ese campamento |
| `Achivement stored: FRGemSkull1`, `2` y `3` | El espíritu de Villafrey, del Pantano de los azak y de la Cripta infestada |
| `FRAct1Complete` a `FRAct6Complete` | El final de cada acto |
| `FRAscend1` y siguientes | La Prueba de las sekhemas o la de Caos, según dónde se escribió |

**Arastas y Ngakanu tienen dos versiones.** Ir en barco a la tranquila antes de tiempo no demuestra nada, ni deja atrás lo del acto IV.

**Si una versión anterior se equivocó, se corrige sola.** Con el registro del personaje desde la primera zona, AEON quita al leerlo las marcas que salieron de él y ya no demuestra. Las tuyas se quedan.

**Los logros salen una vez en la vida de la cuenta.** Con el primer personaje el espíritu se marca solo. Con el segundo hay que confirmarlo. Los dos primeros cráneos se han visto en un registro propio. El tercero lo documenta [otro rastreador](https://github.com/Endre-Tonnessen/Exiled-Exchange-2-Expedition-Checker/pull/97) con un registro 1.0.

**Resistencias, vida, maná y elecciones no dejan rastro.** Salen como «Sin confirmar» y con un clic se quedan como recogidas. Los libros sí dejan rastro siempre. Si el registro sigue al personaje desde la primera zona y falta el aviso de uno, el panel lo da por pendiente.

**No hay otra vía hoy.** El registro no guarda los diálogos. GGG da la lista exacta en su API, pero no admite aplicaciones nuevas.

**Confirmar de un vistazo.** En el árbol oficial de GGG, las mejoras de campaña que no son libros están en un anillo alrededor del centro, ordenadas por acto. El panel dibuja ese mismo anillo con el número de cada parada. Se abre el árbol en el juego y se compara. Las que faltan salen con una interrogación, según [un vídeo de la 1.0](https://www.youtube.com/watch?v=J7gWiWPJEG4). Si no hay ninguna, **Tengo las 6**, o las que sean, las confirma de una vez. Las posiciones salen del árbol 1.0.1. Falta ver la interrogación en partida.

**Un libro usado en otra zona** se marca solo si no puede ser otro. Con dos posibles no se marca ninguno, para no dar por cobrado el que falta.

Cada mejora recogida dice de dónde sale la marca: el registro, la lista de misiones de F9 o tú.

## En qué orden

1. Lo que está en tu zona y lo que se abre desde ella.
2. Los viajes dentro del acto en el que estás, por lo que dan: espíritu, pasivas, resistencias, vida, maná, viales, elecciones y ascendencia. Es el orden del [PRD](PRD.md#diseño-del-centro-y-overlay). La ascendencia va al final porque su prueba es lo que más tarda.
3. A igualdad, el camino más corto desde un punto de ruta. Dos mejoras que se alcanzan desde el mismo punto cuentan como un viaje.

Lo de otros actos va plegado aparte, en **En otros actos**, con el mismo orden, y no sale en modo compacto. En una zona sin acto conocido, como un refugio, cuenta el acto al que has llegado. En la primera prueba en partida, en el acto III, lo primero que salía era una resistencia del acto I que el registro no sabe si está recogida.

Una mejora solo se considera atrás cuando la misión principal ya va por un tramo posterior. Keth y el Valle de los titanes se abren a la vez, así que ir primero a uno no deja atrás el otro.

## Qué se lee y qué no

Las zonas, tu clase y nivel, los avisos de puntos y los logros. El chat se descarta sin guardarlo. El nombre del personaje se usa para juntar sus partidas y se convierte en un número: ni la página ni el progreso guardado lo contienen. Nada sale del equipo.

En la web queda guardado el [resumen común](../../portal/js/resumen.js) de las páginas de AEON, sin nombres ni chat. Si lo escribe el optimizador, PathFinder lo mira al abrirse. Lo que ya has contestado no se vuelve a preguntar. **Olvidarlo** borra el resumen y deja las marcas.

La pantalla no interviene. La única lectura de pantalla sigue siendo F9, una por pulsación.

## De dónde salen los datos

| Dato | Fuente | Dónde está |
|---|---|---|
| Mejoras, pasos y opciones | PoE2DB, contrastado con el árbol de GGG. [Fuentes y dudas](mejoras.md) | [permanents.js](../src/permanents.js) |
| Posición de cada mejora en el anillo | Árbol de pasivas de GGG, 1.0.1 | [left.js](../src/left.js) |
| Código, nivel, punto de ruta y conexiones de cada zona | Tabla de zonas del juego publicada por [RePoE](https://repoe-fork.github.io/poe2/) | [areas.js](../src/areas.js), generado |
| Pasos obligatorios | Estados de misión de [PoE2DB](https://poe2db.tw/us/Quest), leídos el 26-12-2026 | [progress.js](../src/progress.js) |
| Nombres de los logros | [Estadísticas públicas de Steam](https://api.steampowered.com/ISteamUserStats/GetGlobalAchievementPercentagesForApp/v0002/?gameid=2694490) y un registro real | [progress.js](../src/progress.js) |

Tras un parche, repite la tabla de zonas y lee qué ha cambiado:

```sh
curl -Lo local/world_areas.json https://repoe-fork.github.io/poe2/world_areas.min.json
node tools/areas.mjs local/world_areas.json
```

## Límites

- El juego no dice con qué personaje entras. AEON lo deduce de la zona donde lo dejaste, y solo si el registro ha visto empezar a todos tus personajes y no le falta ninguna visita. Con dos en la misma zona, al empezar uno nuevo o si al registro le falta algo, espera a que suba de nivel. Mientras espera no marca nada y te dice qué hacer. Cuando lo sabe, marca también lo de antes.
- El juego nombra a todo el que sube de nivel cerca de ti y no dice cuál eres tú. AEON mira antes el registro entero. Una prueba es una sesión en la que solo a uno de los que suben le salen las cuentas de las pasivas. Un personaje con dos pruebas es seguro; si dos seguros suben en la misma sesión, solo uno puede ser tuyo y se queda el que tiene más. Y quien sube alguna vez en la misma sesión que un seguro es su acompañante. Después da cada sesión, por este orden: a un personaje seguro, si es el único de ellos que sube; a quien le salen las cuentas, si es uno solo; a un personaje que ya conoce; en la primera playa, a quien sube al nivel 2, si es uno solo; y a un nombre nuevo que sube solo donde no se había quedado ningún personaje tuyo o donde acabó una sesión sin dueño, mientras el registro no haya enseñado nunca a dos subiendo en la misma sesión. Un acompañante no cuenta en ninguna. En lo demás decide la zona, como cuando no sube nadie.
- Las cuentas de las pasivas. El juego solo apunta las pasivas que pones y devuelves tú. Si en la sesión pones alguna que no sale de los puntos de misión ni de lo que devuelves, tiene que salir de las subidas de alguien. Si solo le salen a uno de los que suben, ese eres tú. Cada pasiva cuenta una vez aunque el juego repita la línea, un punto de set de armas vale por dos y, desde que pones una pasiva de ascendencia, la sesión ya no prueba nada, porque alguna regala puntos. Quien ha subido al lado de un personaje al que le salieron las cuentas no pasa a ser un personaje.
- Lo que el registro no deja saber. Quién es quién mientras dos que suben juntos no se distingan por sus cuentas: esas sesiones no son de nadie, y cuando a tu personaje le salen las cuentas en dos, vuelven a ser suyas aquellas en las que subía. Le salen en cuanto subes y gastas el punto antes de que suba el otro, o a solas. Un personaje tuyo que no ha visto nacer y que aparece donde hay otro: cuenta para el otro hasta la sesión en que le salen las cuentas, y no le salen el día que gasta también puntos que guardaba. Si guardas puntos de una sesión para otra y los gastas justo después de que suba tu compañero, sin haber subido tú antes, las cuentas le salen a él: AEON le da esa sesión y las siguientes en que subáis los dos sin distinguiros, hasta que tú juntas dos pruebas y más que él. Si es él quien junta dos y más que tú, lo toma por tu personaje y al tuyo por su acompañante, y el tuyo deja de salir: se arregla subiendo de nivel a solas y gastando el punto, hasta pasarle. Si el registro empieza a medias y lo primero que ve es a tu compañero subiendo solo, lo toma por un personaje tuyo hasta que el tuyo es seguro y el compañero sube alguna vez en su misma sesión. Y un perfil que ya se hubiera abierto para un compañero no se quita solo.
- El viaje cuenta puertas entre zonas, no metros. Da por activados los puntos de ruta de las zonas que has pisado.
- **En partida.** Comprobado el 28-12-2026 al terminar una de verdad: estaba marcado todo lo que demostraba el registro y nada de más. En grupo solo se ha probado con registros inventados.
