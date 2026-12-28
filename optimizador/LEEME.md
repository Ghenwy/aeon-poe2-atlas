# Optimizador del árbol

Responde a «¿dónde pongo el siguiente punto?» con el personaje del jugador delante. Lee sus pasivas, las compara con el ejército que quiere llevar y dice qué punto toca, qué atributo elegir y si compensa devolver alguno. Se abre con doble clic en `index.html`.

## Qué hace

1. **Lee el personaje.** De `Client.txt`, de un código de Path of Building o a mano, tocando el árbol.
2. **Calcula el reparto** con el motor de las [guías](../guias/LEEME.md). Quien sigue la ruta de la guía recibe la misma ruta. A quien se salió se le busca otra desde donde está, en unos segundos.
3. **Compara devolver puntos** con seguir igual. Pide que cada punto devuelto rinda al menos un 0,5 % al final. Lo que sirve no se devuelve: antes se pone el camino nuevo. Son cuatro pasos como mucho, y en todos el árbol sigue unido.
4. **Elige los atributos** según lo que piden las gemas de asistencia. Con los tres números de la ficha del personaje, la cuenta usa su equipo de verdad.
5. **Escribe un `.build`** con esa ruta para el planificador del juego.

## Client.txt

El cliente 1.0 escribe en su registro cada pasiva que se pone o se quita, con el mismo identificador que los datos de GGG, y cada subida de nivel. Con eso basta para rehacer el personaje entero: en uno real salieron todas sus pasivas.

- Se lee dentro del navegador. La página lleva una política que le impide enviar nada, y `npm test` lo vigila.
- La página lee a través del [resumen común](../portal/js/resumen.js), que deja fuera el chat y cambia cada nombre por un número. Ese resumen se queda en el navegador: si lo escribe otra página de AEON, esta se pone al día al abrirse. «Olvidar mi registro» lo borra.
- El número permite reconocer al personaje al volver a leer. Así conserva los tres atributos que copió el jugador, y lo que se puso después se cuenta como dice la página.
- Jugando en grupo, el juego nombra a todo el que sube de nivel cerca. El resumen común decide cuál es tu personaje, y de los demás no llega nada: no salen en la lista.
- Al rehacer el árbol, el juego repite líneas y también apunta lo que se prueba y luego se cancela. Por eso importa cómo queda cada pasiva, no cuántas veces sale. Si algo no cuadra, se corrige tocando el árbol.
- No dice qué atributo se eligió en cada nodo ni qué pasivas son del segundo set de armas.
- Hay que elegir el archivo cada vez. Chrome y Edge no dejan guardar el permiso para carpetas de `Archivos de programa`, que es donde Steam instala el juego.

## Archivos

| Ruta | Qué es |
|---|---|
| `js/registro.js`, `js/codigo.js` | Leen `Client.txt` y los códigos de Path of Building. Sin navegador, para que también le sirvan a PathFinder |
| `js/plan.js` | Reparte los puntos. Es lo único que decide algo |
| `js/datos.js` | Junta el árbol que dibujan las guías con lo que da cada pasiva |
| `js/calculo.js` | Hace las cuentas en un hilo aparte |
| `js/mapa.js`, `js/pagina.js` | El árbol que se toca y el resto de la página |
| `css/optimizador.css` | Solo lo propio. Lo común está en `../portal/css/aeon.css` |
| `js/motor.js`, `datos/` | **Generados.** No se editan a mano |

`js/motor.js` es el motor de `guias/herramientas` sin cambiar una coma. Si cambian el motor, las rutas o los ejércitos, `npm test` avisa y hay que regenerarlo. Necesita los datos descargados de las guías:

```sh
node optimizador/herramientas/genera.cjs
```

Se enlaza desde fuera con `optimizador/index.html?e=bruja-fuego` para abrirlo ya con un ejército.

## Pruebas

- `node --test "optimizador/herramientas/*.test.mjs"` compara el motor con el original, comprueba que cada plan se puede comprar punto a punto y prueba el lector con registros inventados. Va dentro de `npm test`.
- `python -B optimizador/herramientas/comprobar-pagina.py` usa la página entera a 360, 820 y 1440 px. Necesita Playwright para Python y Chromium.

## Límites

- Las cuentas usan el equipo de referencia de cada etapa de la guía, no el del jugador.
- Solo hay reparto para las clases con guía. Las demás ven su árbol y poco más.
