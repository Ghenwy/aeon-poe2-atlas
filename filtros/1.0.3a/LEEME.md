# Filtros sobre NeverSink 1.0.3a

Para el parche 1.0.1 del juego, con su último arreglo del 25-12-2026. Si alguno te diera error, los de `../1.0.1a/` siguen funcionando.

| Archivo | Para quién |
|---|---|
| `invocador/AEON - Bruja.filter` | Todos los ejércitos de la Bruja |
| `invocador/AEON - Druida.filter` | Todos los del Druida |
| `invocador/AEON - Cazadora.filter` | Los dos de bestias domadas |
| `invocador/AEON - Exploradora.filter` | La marabunta y La escolta de Asala |
| `invocador/AEON - Hechicera.filter` | La plaga, y Arena y sangre |
| `invocador/AEON - Mercenario.filter` | La cohorte, La compañía y Arqueros a sueldo |
| `invocador/AEON - Guerrero.filter` | La vieja guardia y La guardia de hierro |
| `invocador/AEON - Monje.filter` | La llama morada y Arqueros del sueño |
| `invocador/AEON - Duelista.filter` | El Escudero |
| `bruja/Bruja - Esbirros, 2 engarces y comercio.filter` | El filtro personal de Bruja: sin equipo blanco ni azul, con los dos engarces y lo que se vende a la vista |
| `nuevos/Duelista - Solo raros y unicos.filter` | El filtro personal de Duelista |
| `originales/` | NeverSink 1.0.3a Semi-Strict sin tocar. No se edita |

## Se hacen solos

Nadie escribe a mano qué señala cada filtro. Las bases, las runas y los niveles salen de `guias/datos/equipo.js`, que a su vez sale de las guías. Al cambiar una guía:

```sh
node guias/herramientas/genera-web.cjs
node herramientas/genera-filtros.mjs
node --test herramientas/genera-filtros.test.mjs
```

| Señal | Qué es |
|---|---|
| Naranja con estrella | La base de un único que piden las guías de esa clase. Sin identificar no se sabe cuál es |
| Morado con rombo | Niveles de esbirros en una pieza identificada, su cetro con dos engarces o blanco para fabricar, y las piezas raras de nivel 3 o más sin identificar |
| Turquesa con hexágono | Una runa, un ídolo, una joya, una gema de linaje o un regalo del Génesis que usan las guías |
| Lavanda | Sin identificar. Puede traer niveles de esbirros |

El mismo archivo vale de principio a fin: en campaña enseña los cetros, cascos y amuletos sin identificar, y desde la zona 65 solo los que merecen la pena. Debajo va NeverSink entero.

Lo que prueba el simulador:

- Todo lo que pide cada guía, en cada etapa, cae en su regla.
- Ninguna regla nuestra esconde ni deja sin sonido algo que NeverSink anuncia, y lo que él señala como caro suena igual.
- Con NeverSink 1.0.3 salen, byte a byte, los dos filtros personales que ya había, y las reglas de la clase no enseñan nada que ellos escondan.

Un nombre de base que el juego no conoce impide cargar el archivo entero, así que la prueba exige que cada uno aparezca en el filtro de NeverSink.

## Cuando salga otra versión de NeverSink

1. Guarda su Semi-Strict en `filtros/<versión>/originales/`, sin tocarlo.
2. Cambia `VERSION` en `herramientas/genera-filtros.mjs` y la versión de `filtros` en `guias/herramientas/contenido.cjs`.
3. Repite los tres comandos de arriba. Si NeverSink ha cambiado de sitio algo que usan los personales, el programa se para y lo dice.

NeverSink se distribuye con licencia MIT. El aviso va dentro de cada archivo.
