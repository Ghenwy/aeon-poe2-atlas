# Mejoras permanentes

Lo que tu personaje gana para siempre en la campaña y después: qué es, dónde está, cómo se consigue y qué da. Revisado el 26-12-2026 con el juego 1.0.1.

En PathFinder se abre con **Ver todas las mejoras**, en el panel lateral. Añadir `#mejoras` a la dirección de la guía la abre directamente. La lista está solo en [permanents.js](../src/permanents.js). De ahí leen la ventana, el panel [¿Qué me dejo atrás?](companion.md) y los esquemas de zona.

| Acto | Mejoras | Espíritu | Pasivas de set | Lo demás |
|---|---|---|---|---|
| I | 5 | 30 | 4 | +10 % al hielo y +20 de vida |
| II | 5 | | 4 | Un espacio para viales, +10 % al rayo, la ascendencia y sus 2 primeros puntos |
| III | 6 | 30 | 4 | +10 % al fuego, un elixir a elegir y 2 puntos de ascendencia |
| IV | 8 | | 4 | 5 % de maná, una lección de defensa, tres tatuajes y los frascos |
| V | 4 | 40 | 4 | 5 % de vida |
| VI | 2 | | 4 | |
| **Campaña** | **30** | **100** | **24** | |
| Después | 7 | 10 | 1 | 4 puntos de ascendencia, 1 pasiva, +5 % a las tres resistencias y 5 % de vida y maná |

Cada libro da dos pasivas de set de armas y otras dos normales. El registro del juego lo apunta en dos líneas.

No entran los servicios, como los bancos de fabricación, ni lo que se gasta, como las gemas sin tallar.

## De dónde sale cada dato

| Fuente | Qué demuestra | Qué no dice |
|---|---|---|
| [Árbol de pasivas de GGG](https://github.com/grindinggear/poe2-skilltree-export), 1.0.1 del 23-12-2026 | Cuánto dan 19 de las mejoras y cuáles dejan elegir. Las 19 coinciden con la lista | Dónde se consiguen. No trae los libros ni los puntos de ascendencia |
| [PoE2DB](https://poe2db.tw/sp/Quest), leído el 26-12-2026 | Nombre en español, zona, pasos y a quién se le entrega. Lo extrae de los archivos del juego | Qué enemigos sueltan algunos objetos de misión |
| [Avance de la 1.0 de GGG](https://outputlag.com/guides/path-of-exile-2-permanent-campaign-buffs-rewards-checklist/), en dos fotogramas que publica OutputLag | Que el centro del árbol enseña todas las mejoras de campaña, y que lo elegido se puede cambiar ahí | Los libros, que no salen en ese anillo |
| Un registro real del juego | Qué apunta cada libro | Las resistencias, la vida, el maná y las elecciones no dejan línea |
| Guías de la 1.0, como [OutputLag](https://outputlag.com/guides/path-of-exile-2-permanent-campaign-buffs-rewards-checklist/), [Overgear](https://overgear.com/guides/poe-2/act-4-walkthrough/), [PoE2 Forge](https://poe2forge.com/guides/path-of-exile-2-permanent-bonuses/), [RaidDex](https://raiddex.com/en/path-of-exile-2/guides/passive-points-from-quests), [Game8](https://game8.co/games/Path-of-Exile-2/archives/603933) y [games.gg](https://games.gg/path-of-exile-2/guides/path-of-exile-2-permanent-buffs/) | Cómo se hace en la práctica. Cada paso se ha contrastado con varias | En algunos puntos se contradicen. Están abajo |

Las [notas de la 1.0.1](https://exilesbase.com/poe2/patch-notes/1.0.1) no cambian ninguna recompensa de campaña. Se leyeron en copias de terceros porque la web oficial no se pudo abrir.

## Resuelto, para no volver a añadirlo

**La Bestia ciega no da resistencia.** GGG cambió lo que suelta en la 0.4.0: [«now drops a Blank Greater Rune»](https://maxroll.gg/poe2/news/0-4-0-patch-notes-the-last-of-the-druids). Dannig la cambia por una runa mayor. La [ficha de la isla](https://poe2db.tw/sp/Isle_of_Kin) en PoE2DB dice lo mismo, y ni el árbol 1.0.1 ni el avance de GGG tienen un hueco para esa mejora. La confusión viene de la [tabla de misiones](https://poe2db.tw/sp/Quest) de PoE2DB, que conserva una poción de sulfito con +10 % al rayo. Cinco guías la repiten.

**Lo que elegiste se puede cambiar.** Vale para las siete mejoras con opciones. El avance de GGG enseña la ventana en la que se cambia la lección de Kaimana, con sus dos opciones y el botón de aplicar. [Recoil Mojo](https://www.youtube.com/watch?v=J7gWiWPJEG4) da los pasos: hablar con el Encapuchado, devolver pasivas, pulsar la mejora en el anillo y aplicar. Game8 y Overgear dicen que no se puede, aunque un lector de Game8 ya lo corrige. No sabemos si cuesta oro.

**Una interrogación es una mejora que te falta.** Al pasar por encima, el juego da una pista. También lo cuenta Recoil Mojo.

## En desacuerdo

**Sacrificio de Aggorat.** No todas las guías aclaran si se puede volver después de Doryani. Por eso el paso dice que lo hagas antes de Las cámaras negras.

**El punto del mártir.** RaidDex, [GameRiv](https://gameriv.com/path-of-exile-2-first-level-100-martyr-free-passive-point/) y games.gg dicen que es una pasiva normal. Game8 dice que es de set de armas.

## Después de la campaña

Son siete y van en una lista aparte, `Permanents.after`. No cuentan en los totales ni salen como olvidadas, y no tienen esquema de zona.

- **Tercera y cuarta prueba de ascendencia.** [games.gg](https://games.gg/path-of-exile-2/guides/path-of-exile-2-ascendancy-trials-all-8-points/) y RaidDex coinciden en los requisitos.
- **Cuatro bendiciones de la expedición.** Cada una pide su propia [combinación de diez runas](https://poe2db.tw/sp/Runeshape_Combinations) en un remanente de verisium y nivel 78 o más. La de Olroth no sale en el árbol. Las otras tres, sí.
- **El punto del mártir.** Hace falta que alguien de tu liga y modo haya sacrificado un personaje de nivel 100. El 16-12-2026 solo había ocurrido en la liga normal con comercio, según [EZG](https://www.ezg.com/blog/path-of-exile-2-first-martyr-free-passive-point).

## Tras un parche

Desde la carpeta de PathFinder:

```sh
curl -Lo local/arbol.json https://raw.githubusercontent.com/grindinggear/poe2-skilltree-export/main/data.json
node tools/check-permanents.mjs local/arbol.json
```

Dice qué cantidad ha cambiado, qué mejora ha desaparecido y cuál es nueva. No ve los libros, los sitios ni los pasos, que hay que releer en PoE2DB. Al terminar, cambia `patch` en [permanents.js](../src/permanents.js) y la fecha al pie de la ventana, en [index.html](../index.html).
