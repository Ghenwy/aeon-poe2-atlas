# Bitácora de AEON PoE2 · Atlas

Decisiones y sesiones del proyecto completo, en orden cronológico. Los bloqueos se conservan y su solución se anota en una entrada posterior. El detalle técnico de la aplicación está en la [bitácora de PathFinder](pathfinder/bitacora.md).

## 24-12-2026 · Una sola carpeta

**Decisión.** Reunir en una carpeta la aplicación, las guías y los filtros, que estaban repartidos. Una carpeta por pieza y las copias antiguas aparte.

**Comprobado.** 114 pruebas del motor de PathFinder y 827 casos del filtro de Bruja, sin fallos tras el traslado.

## 24-12-2026 · Guías y portal

**Decisión.** El proyecto se especializa en builds de invocaciones, de cualquier clase. El portal será la entrada a las guías y a PathFinder.

**Avances.** Las rutas de Bruja pasaban por pasivas exclusivas del Oráculo. Se recalculan desde el punto 44 con el árbol 1.0.1. Primer mockup del portal, con renders propios.

**Pendiente.** Recorrer las rutas en partida y sustituir los datos de ejemplo del portal.

## 24-12-2026 · Preparar el repositorio central

**Objetivo.** Que el repositorio público, que solo contenía PathFinder, pase a ser el centro del proyecto sin publicar nada privado.

**Punto de partida.** GitHub se quedó en la alpha.3 del 16-12-2026. La demo ocupa la raíz de la web. No hay etiquetas, versiones publicadas ni protección en `main`. El trabajo de la v6 a la v6.5, las guías, los filtros y el portal solo existían en local.

**Decisiones.**

- El proyecto se llama **AEON PoE2 · Atlas** y el repositorio, `aeon-poe2-atlas`. PathFinder queda dentro como una de sus piezas.
- El historial de PathFinder se conserva y la aplicación pasa a `pathfinder/`. Las guías, los filtros y el portal entran con sus propios commits.
- Cada pieza lleva su versión. La siguiente de PathFinder es la 0.1.0-alpha.4, porque su hoja de ruta reserva el 0.2 para cuando se acepte el primer hito. Los números v1 a v6.5 son ensayos internos de la brújula.
- La web se monta con un script y se publica con GitHub Actions. Hasta que el portal esté listo, la raíz es una portada sencilla con dos entradas, Guías y PathFinder.
- Control de privacidad antes de cada subida. Lee los commits enteros, porque borrar un dato en otro commit no lo saca del historial.

**Comprobado.**

- Los 44 commits públicos no contienen credenciales, rutas ni correos. Dos documentos de PathFinder citan el modelo del equipo de pruebas y se corrigen en la próxima versión.
- Ensayo de la unión en una copia aparte. Las carpetas quedan idénticas a las originales y pasan las 114 pruebas del motor y los 827 casos del filtro. La web montada, incluido el sitio de guías por clases que aún se está escribiendo, abre sus 23 páginas sin errores, enlaces rotos ni peticiones externas.
- Sin `.gitattributes`, un clon en Windows cambiaba los filtros y su huella SHA-256 dejaba de coincidir. Corregido y repetido.

**Sin comprobar.** Los flujos de GitHub Actions con la nueva estructura. Se verán en la propuesta de cambios.
