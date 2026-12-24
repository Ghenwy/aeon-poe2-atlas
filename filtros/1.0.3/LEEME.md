# Filtros sobre NeverSink 1.0.3

Para el parche 1.0.1 del juego. **Ninguno se ha cargado todavía en el juego.** Si alguno diera error, los de `../1.0.1a/` siguen funcionando.

| Archivo | Para quién |
|---|---|
| `invocador/Invocador - No muertos.filter` | Esqueletos, espectros, zombis y calaveras. También los animales del Druida, que son espectros |
| `invocador/Invocador - Bestias.filter` | Caminante espiritual |
| `invocador/Invocador - Escudero y arma viviente.filter` | Caballero con Escudero y Herrero de Kitava |
| `bruja/Bruja - Esbirros, 2 engarces y comercio.filter` | El filtro de Bruja de siempre, sobre la base nueva |
| `nuevos/Duelista - Solo raros y unicos.filter` | El de Duelista de siempre, sobre la base nueva |
| `originales/` | NeverSink 1.0.3 Semi-Strict sin tocar. No se edita |

## Los de invocador

Son generados. Se cambian en `herramientas/genera-filtros.mjs` y se vuelven a escribir:

```sh
node herramientas/genera-filtros.mjs
node --test herramientas/genera-filtros.test.mjs
```

| Señal | Qué es |
|---|---|
| Naranja con estrella | La base de un único de la build. Sin identificar no se sabe cuál es |
| Morado con rombo | Niveles de esbirros en una pieza identificada, o un Cetro traqueteante o temporal blanco para fabricar |
| Turquesa con hexágono | Una runa, un ídolo, una joya o un regalo del Génesis que usa la build |
| Lavanda | Sin identificar. Puede traer niveles de esbirros |

Un nombre de base que el juego no conoce impide cargar el archivo entero, así que la prueba exige que cada uno aparezca en el filtro de NeverSink.

NeverSink se distribuye con licencia MIT. El aviso va dentro de cada archivo.
