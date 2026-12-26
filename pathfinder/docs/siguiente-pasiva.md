# Siguiente pasiva

Un panel de la aplicación de Windows que dice qué punto te toca en el árbol de pasivas. Lo pidió el jugador el 26-12-2026, opcional y con una casilla. Viene apagado.

## Cómo se usa

1. Conecta `Client.txt` una vez, como para la zona automática.
2. Marca **Decírmela al subir de nivel**.

El panel enseña la pasiva que toca, lo que da, un trozo del árbol a su alrededor y las tres siguientes. Al subir de nivel, un aviso dice cuál es. En modo compacto sale una línea mientras te quede un punto sin gastar y se quita sola al ponerlo.

Lo dorado del dibujo es lo que ya tienes. Lo que toca va en verde claro y el camino que sigue, en puntos. No se puede tocar ni se mueve, porque comparte gráfica con el juego.

## Cómo decide

Todo sale del [optimizador](../../optimizador/LEEME.md): su lector del registro, su motor y las rutas de las [guías](../../guias/LEEME.md). [next.js](../src/next.js) solo le pregunta.

- **De quién.** Del personaje del perfil abierto, aunque no haya puesto ninguna pasiva. Si no se sabe con cuál has entrado, espera a que suba de nivel.
- **Qué ejército.** El de tu clase con el que más pasivas compartes. Si varios comparten árbol, el que más mata andando. Se puede cambiar y se acuerda para cada clase.
- **Qué punto.** Si vas por la ruta de la guía, el siguiente de la guía. Si te has salido, la busca desde donde estás y lo dice. Tarda un par de segundos.
- **Zona cerrada.** La Rastreadora empieza su ruta en la zona de la Hechicera, donde solo compra quien ya ha ascendido. Hasta entonces el panel lo dice en lugar de dar una pasiva.
- **Cuántos te quedan.** Los del nivel y los que dan los libros, menos los que ya has puesto.
- **Qué atributo.** El que piden las gemas de esa guía.

Repartir de otra manera, comparar ejércitos y devolver puntos se hace en el optimizador, no aquí.

## Qué se lee

Solo con la casilla marcada: qué pasivas pones y quitas, las subidas de nivel y los avisos de puntos. [log.rs](../desktop/src/log.rs) copia esas líneas y nada más. El nombre del personaje se convierte en un número. Nada sale del PC y no se toca el juego.

Las cuentas corren en un hilo aparte que se abre para contestar y se cierra después. Con un registro real de 5 MB, la respuesta tarda una décima de segundo.

## Límites

- Solo sirve para las clases que tienen guía. A las demás, el panel se lo dice.
- El registro no dice qué pasivas son del segundo set de armas ni qué atributo se eligió en cada nodo.
- Si el registro no llega al principio del personaje, faltarán pasivas. El panel avisa.
- La web no lleva este panel. Allí está el optimizador.
- **INCONCLUSO en partida.** Se ha probado con registros inventados y con uno real ya escrito. Falta ver el aviso al subir de nivel jugando.

## Probar

```sh
node --test tests/next.test.js
node tools/prepare.mjs --native
python tests/e2e/next.py
python tests/e2e/next.py <ruta del ejecutable>
```

Un cambio en las guías, el motor o los datos del optimizador entra solo al volver a preparar y compilar.
