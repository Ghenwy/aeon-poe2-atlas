# Cómo se publica

`main` es lo que ve todo el mundo. El trabajo diario se guarda en la rama local `trabajo` y no sale del PC hasta que Ghenwy lo pide.

## Subir un cambio

1. Guarda el trabajo en commits con una idea cada uno y el mensaje en inglés: `type(scope): description`.
2. Pasa las pruebas de la pieza que has tocado y el [control de privacidad](privacidad.md#antes-de-subir).
3. Actualiza [Cambios](../CHANGELOG.md) si lo nota quien usa AEON, y la [bitácora](../bitacora.md) si has tomado una decisión.
4. Sube la rama y abre una propuesta de cambios hacia `main`. Lee la lista de archivos completa en GitHub.
5. Con las comprobaciones en verde, únela con un commit de unión y vuelve a poner `trabajo` a la altura de `main`.

## Desplegar la web

Al llegar a `main` un cambio del portal, las guías o la demo, el flujo **GitHub Pages** monta `_web/`, la revisa y la publica. Después se compara con lo que sirve GitHub:

```sh
node herramientas/componer-web.mjs
node herramientas/comprobar-web.mjs https://ghenwy.github.io/aeon-poe2-atlas/
```

El portal sustituye a la portada provisional al añadir `--con-portal` en `.github/workflows/pages.yml` y en el primer comando. Antes tiene que cumplir la [lista previa a publicar](../portal/LEEME.md#antes-de-publicar).

## Versiones

Cada pieza lleva la suya. La tabla del [README](../README.md#qué-hay-y-en-qué-punto-está) dice siempre cuál es la vigente y con qué parche del juego se ha revisado.

| Pieza | Cómo se numera | Etiqueta en Git |
|---|---|---|
| PathFinder | SemVer. Sigue en `0.1.0-alpha.N` hasta que se acepte el primer hito de su [hoja de ruta](../pathfinder/docs/ROADMAP.md). Los ensayos de la brújula (v1 a v6.5) son un contador interno | `pathfinder-v0.1.0-alpha.4` |
| Guías | Fecha de revisión y parche del juego | No lleva |
| Filtros | La versión de NeverSink de la que parten, que da nombre a la carpeta | No lleva |
| Portal | `0.1.0` al publicarse por primera vez | `portal-v0.1.0` |

La versión de PathFinder aparece en `package.json`, `desktop/Cargo.toml`, `index.html`, `lab.html`, sus dos README y el del proyecto. Cámbiala en todos a la vez.
