# AEON POE2 PathFinder

**0.1.0-alpha.1 · Investigación y demostrador offline · Licencia MIT**

Asistente de exploración para Path of Exile 2. Windows 11 es la primera plataforma. El núcleo se mantiene independiente del sistema operativo para su futura integración en macOS.

## Probar el demostrador

Descomprime el proyecto completo y abre **index.html** en un navegador de escritorio moderno. No requiere instalar dependencias ni ejecutar PoE 2. El Valle del eco es una zona ficticia. F8 requiere el foco de la página. También hay un botón.

1. Selecciona Bruja. Hay tres destinos iniciales con espíritu primero. El trazo dorado muestra la primera ruta.
2. Selecciona Bifurcación para simular movimiento y observa los nuevos rumbos.
3. Abre F8, elige Siguiente mapa y aplica. Debe aparecer el aviso de permanentes. Cancela y cierra.
4. Marca Espíritu, cambia a Duelista y comprueba que su progreso sigue intacto.
5. Prueba Destino concreto → Encuentro variable. Se indica que falta ubicación y no se dibuja una flecha.

Los perfiles son de muestra. El progreso se guarda en el almacenamiento del navegador cuando lo permite. La demo no lee Client.txt, no captura pantalla y no instala un overlay. El ensayo de patrones se ejecuta por separado en las pruebas.

## Desarrollo

Con Node.js 22 o superior, desde la raíz, ejecuta `node --test`. No se requiere npm install. Prueba gráfica opcional en un entorno Python con Playwright y Chromium instalados mediante `python -m playwright install chromium`. Ejecutar `python tests/browser_smoke.py`. La matriz de GitHub Actions cubre el núcleo en Windows, macOS y Linux y el navegador en Linux. Una matriz configurada no implica que se haya ejecutado.

- [PRD y alcance](docs/PRD.md)
- [Investigación, experimentos y portabilidad](docs/investigacion.md)
- [Bitácora](bitacora.md)
- [Historial de cambios](CHANGELOG.md)

## Obtener el código

```sh
git clone https://github.com/Ghenwy/aeon-poe2-pathfinder.git
cd aeon-poe2-pathfinder
node --test
```

Versión SemVer en package.json. El catálogo de datos tendrá versión independiente. Consulta la [licencia MIT](LICENSE). Proyecto independiente sin afiliación con Grinding Gear Games.
