# Publicación de la guía

La [web](https://ghenwy.github.io/aeon-poe2-pathfinder/) sirve la raíz de la rama gh-pages. El despliegue inicial se verificó con el [trabajo de publicación de GitHub](https://github.com/Ghenwy/aeon-poe2-pathfinder/actions/runs/49566559860) y la [comparación de los once archivos](https://github.com/Ghenwy/aeon-poe2-pathfinder/actions/runs/49566746364).

La [publicación de alpha.3](https://github.com/Ghenwy/aeon-poe2-pathfinder/actions/runs/49572319546) contiene 15 archivos de aplicación y el marcador de publicación .nojekyll. La [guía](https://ghenwy.github.io/aeon-poe2-pathfinder/index.html) y el [laboratorio de variantes](https://ghenwy.github.io/aeon-poe2-pathfinder/lab.html#variants) indican que están en desarrollo. Los paquetes de escritorio permanecen en los artefactos temporales de Actions. [Verificación pública de los 15 archivos](https://github.com/Ghenwy/aeon-poe2-pathfinder/actions/runs/49573117173/job/152643740975).

1. Ejecuta `node --test` y `node tools/prepare.mjs` desde la revisión que se va a publicar. La carpeta generada site/ solo contiene archivos estáticos permitidos.
2. Si la fuente configurada es la rama gh-pages, usa un árbol de trabajo separado de esa rama. Copia el contenido de site/ a su raíz, conserva .nojekyll y revisa el diff. Retira solo archivos obsoletos del sitio. Haz un commit y un push normal de esa rama desde una cuenta autorizada.
3. Comprueba el despliegue y ejecuta `node tools/check-pages.mjs` desde el checkout de desarrollo. Compara byte a byte el paquete con las URL públicas. El flujo de main verifica la fuente y no intenta activar Pages ni requiere un token personal.
4. Si se cambia deliberadamente la fuente a GitHub Actions, el flujo pages.yml despliega el paquete de main y comprueba las dos URL de entrada. No mezclar los dos mecanismos.

No publiques registros de juego, archivos personales ni binarios en el sitio. Las capturas del README proceden de las pruebas con perfiles ficticios y se guardan fuera del sitio. Para regenerarlas usa la batería de navegador del README y revisa el contenido antes de copiarlo a docs/previews.
