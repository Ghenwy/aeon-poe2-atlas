# Cómo se publica

`main` es lo que ve todo el mundo y está protegida: solo entra una propuesta de cambios con sus comprobaciones en verde. Cada hilo trabaja en su rama y en su carpeta de trabajo, y un solo hilo une y publica. En la web entra sin preguntar lo que pasa las pruebas y el control de privacidad. Una versión nueva del programa de Windows se le enseña antes a Ghenwy.

## Subir un cambio

1. Guarda el trabajo en commits con una idea cada uno y el mensaje en inglés: `type(scope): description`.
2. Pasa `npm test` y el [control de privacidad](privacidad.md#antes-de-subir).
3. Actualiza [Cambios](../CHANGELOG.md) si lo nota quien usa AEON, y la [bitácora](../bitacora.md) si has tomado una decisión.
4. Sube tu rama y avisa a quien publica. Lo que va junto en una versión de la web se reúne en `trabajo` y sale de ahí en una propuesta de cambios hacia `main`. Un cambio que no depende de los demás puede ir en su propia propuesta.
5. Lee la lista de archivos completa en GitHub y espera a la revisión automática. Contesta cada comentario y márcalo como resuelto: `main` no deja unir con comentarios abiertos.
6. Con las comprobaciones en verde, únela con un commit de unión y vuelve a poner `trabajo` a la altura de `main`.

`gh pr` no sabe marcar un comentario de revisión como resuelto. Se hace así, con el número de la propuesta y el identificador que da la primera orden:

```sh
# Comentarios sin resolver de la propuesta 46: identificador, archivo y línea
gh api graphql -F n=46 -f query='query($n:Int!){repository(owner:"Ghenwy",name:"aeon-poe2-atlas"){pullRequest(number:$n){reviewThreads(first:100){nodes{id isResolved path line}}}}}' --jq '.data.repository.pullRequest.reviewThreads.nodes[] | select(.isResolved|not) | [.id, .path, .line] | @tsv'
# Marcar uno como resuelto, después de contestarlo
gh api graphql -f id=IDENTIFICADOR -f query='mutation($id:ID!){resolveReviewThread(input:{threadId:$id}){thread{isResolved}}}'
```

## Lo que comprueba GitHub

| Comprobación | Cuándo corre y qué hace | ¿Se exige para unir? |
|---|---|---|
| `privacidad`, del flujo Revisión | En cada subida y en cada propuesta. Pasa `npm test`, el control de privacidad y las pruebas de los filtros | Sí |
| `core`, del flujo Offline core | En cada propuesta. Si toca `pathfinder/`, pasa sus pruebas en Windows y Linux y recorre la aplicación en un navegador | Sí |
| `navegadores`, del flujo Navegadores | En cada propuesta. Si toca el portal, las guías, el optimizador o la demo, abre la web en Chromium, Firefox y WebKit | Sí |
| Desktop | Al subir cambios del programa. Lo compila en Windows, lo prueba y deja el kit de desarrollo. Dentro, Clippy cuenta sus avisos | No |
| macOS | Al llegar a `main` un cambio de PathFinder, cada semana y a mano | No |
| Análisis | En las propuestas que tocan JavaScript. ESLint cuenta sus avisos | No |
| Avisos de seguridad | Cada semana y cuando cambia `Cargo.lock`. Busca fallos conocidos en lo que se compila para Windows | No |

`core` y `navegadores` informan siempre. Si la propuesta no toca lo suyo, se saltan las pruebas y dan el visto bueno: por eso se pueden exigir.

ESLint y Clippy no bloquean. Salen en rojo cuando hay más avisos que los apuntados en `herramientas/linea-base.json`. Entonces se arreglan los nuevos o, si son queridos, se sube la cifra con `node herramientas/linea-base.mjs eslint <salida> --apunta`, y el cambio queda en la propuesta, a la vista de quien revisa.

## Desplegar la web

Al llegar a `main` un cambio del portal, las guías, los filtros de invocador o la demo, el flujo **GitHub Pages** monta `_web/`, la revisa y la publica. Después se compara con lo que sirve GitHub:

```sh
node herramientas/componer-web.mjs
node herramientas/comprobar-web.mjs https://ghenwy.github.io/aeon-poe2-atlas/
```

## Publicar el programa de Windows

La descarga de la web es siempre la última versión publicada en GitHub. Primero va la versión y después la web: si el archivo no existe, el flujo **GitHub Pages** se para antes de publicar.

1. Une a `main` el código con el número nuevo en todos sus sitios.
2. Pon la etiqueta y súbela. El flujo **Programa de Windows** compila el instalador y el ZIP, los abre, instala y desinstala, y los deja en un borrador que solo ve quien administra el repositorio.

   ```sh
   git tag pathfinder-v0.1.0-alpha.14
   git push origin pathfinder-v0.1.0-alpha.14
   ```

3. Descarga el instalador del borrador con el navegador y ábrelo como lo haría un jugador. Mira que el aviso de Windows diga lo mismo que la web, que se instale, que arranque y que lea un registro.
4. Publícala: `gh release edit pathfinder-v0.1.0-alpha.14 --draft=false --latest`.

Para ensayar en este PC, `node pathfinder/tools/package.mjs` monta los dos en `pathfinder/desktop/target/descarga/`, [con otro identificador](../pathfinder/tests/README.md#la-descarga-de-windows). Es solo para probar: lo que se reparte lo compila GitHub.

- **Qué lleva.** El instalador y el ZIP llevan el mismo programa y `LICENCIAS.txt`. El ZIP, además, `LEEME.txt`. El montaje se para si encuentra el lector de pantalla, láminas o precios, o si el programa nombra una carpeta del PC donde se compiló.
- **Solo PathFinder tiene versiones de GitHub.** La de otra pieza pasaría a ser la última y rompería la descarga. Tampoco se marcan como preliminares, porque GitHub no las cuenta como la última.
- **El instalador** lo hace Tauri con NSIS. Lo que tiene de propio está en [instalador.json](../pathfinder/desktop/instalador.json) y sus textos, en [instalador.nsh](../pathfinder/desktop/instalador.nsh). No cambies `productName` ni el identificador: Windows lo tomaría por otro programa y el progreso quedaría en otra carpeta. Tauri no admite versiones `alpha` en un `.msi`.
- **No va firmado.** Windows avisa a quien lo abre, y [cada versión sin firmar empieza de cero](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/smartscreen-reputation). Un certificado tampoco quita el aviso el primer día y enseña el nombre de su dueño. [SignPath](https://signpath.org/terms) firma gratis proyectos de código abierto con el suyo, pero pide cierta reputación y que no lleven nada propietario.

## Versiones

Cada pieza lleva la suya. La tabla del [README](../README.md#qué-hay-y-en-qué-punto-está) dice siempre cuál es la vigente y con qué parche del juego se ha revisado.

| Pieza | Cómo se numera | Etiqueta en Git |
|---|---|---|
| PathFinder | SemVer. Sigue en `0.1.0-alpha.N` hasta que se acepte el primer hito de su [hoja de ruta](../pathfinder/docs/ROADMAP.md). Los ensayos de la brújula (v1 a v6.5) son un contador interno | `pathfinder-v0.1.0-alpha.5` |
| Guías | Fecha de revisión y parche del juego | No lleva |
| Filtros | La versión de NeverSink de la que parten, que da nombre a la carpeta | No lleva |
| Portal | SemVer. La `0.1.0` es la primera publicada | `portal-v0.1.0` |
| Optimizador | SemVer. La `0.1.0` es la primera publicada | No lleva |

La versión de PathFinder aparece en `package.json`, `desktop/Cargo.toml`, `index.html`, `lab.html`, sus dos README y el del proyecto. Cámbiala en todos a la vez.
