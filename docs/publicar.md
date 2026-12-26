# Cómo se publica

`main` es lo que ve todo el mundo. El trabajo diario se guarda en la rama local `trabajo` y no sale del PC hasta que Ghenwy lo pide.

## Subir un cambio

1. Guarda el trabajo en commits con una idea cada uno y el mensaje en inglés: `type(scope): description`.
2. Pasa las pruebas de la pieza que has tocado y el [control de privacidad](privacidad.md#antes-de-subir).
3. Actualiza [Cambios](../CHANGELOG.md) si lo nota quien usa AEON, y la [bitácora](../bitacora.md) si has tomado una decisión.
4. Sube la rama y abre una propuesta de cambios hacia `main`. Lee la lista de archivos completa en GitHub.
5. Con las comprobaciones en verde, únela con un commit de unión y vuelve a poner `trabajo` a la altura de `main`.

## Desplegar la web

Al llegar a `main` un cambio del portal, las guías, los filtros de invocador o la demo, el flujo **GitHub Pages** monta `_web/`, la revisa y la publica. Después se compara con lo que sirve GitHub:

```sh
node herramientas/componer-web.mjs
node herramientas/comprobar-web.mjs https://ghenwy.github.io/aeon-poe2-atlas/
```

## Publicar el programa de Windows

La descarga de la web es siempre la última versión publicada en GitHub. Primero va la versión y después la web: si el archivo no existe, el flujo **GitHub Pages** se para antes de publicar.

1. Une a `main` el código con el número nuevo en todos sus sitios.
2. Pon la etiqueta y súbela. El flujo **Programa de Windows** compila, comprueba que arranca y deja el ZIP en un borrador que solo ve quien administra el repositorio.

   ```sh
   git tag pathfinder-v0.1.0-alpha.8
   git push origin pathfinder-v0.1.0-alpha.8
   ```

3. Descarga ese ZIP del borrador con el navegador y ábrelo como lo haría un jugador. Mira que el aviso de Windows diga lo mismo que la web, que arranque y que lea un registro.
4. Publícala: `gh release edit pathfinder-v0.1.0-alpha.8 --draft=false --latest`.

Para ensayar en este PC, `node pathfinder/tools/package.mjs` monta el mismo ZIP en `pathfinder/desktop/target/descarga/`. Es solo para probar: el que se reparte lo compila GitHub.

- **Qué lleva.** El programa, `LEEME.txt` y `LICENCIAS.txt`. El montaje se para si encuentra el lector de pantalla, láminas o precios, o si el programa nombra una carpeta del PC donde se compiló.
- **Solo PathFinder tiene versiones de GitHub.** La de otra pieza pasaría a ser la última y rompería la descarga. Tampoco se marcan como preliminares, porque GitHub no las cuenta como la última.
- **No va firmado.** Windows avisa a quien lo abre. [SignPath](https://signpath.org/terms) firma gratis proyectos de código abierto, pero pide que ya tengan versiones publicadas y cierta reputación.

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
