# Publicación de la demo

La demo y el laboratorio se publican en `/pathfinder/` junto con el resto de la web. El procedimiento está en [Cómo se publica](../../docs/publicar.md).

`node tools/prepare.mjs` genera en `site/` solo los archivos estáticos permitidos. No publiques registros de juego, archivos personales ni binarios. Las capturas de `docs/previews` proceden de las pruebas con perfiles ficticios. Para regenerarlas, usa la batería de navegador de [las pruebas](../tests/README.md) y revisa cada imagen antes de copiarla.

Hasta la alpha.3 la web salía de la rama `gh-pages`. Las comprobaciones de aquellos despliegues están en la [bitácora](../bitacora.md).
