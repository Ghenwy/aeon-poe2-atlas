# AEON PoE2 · Atlas · Carpeta principal

Aquí están todos los desarrollos de Path of Exile 2 de Ghenwy. Este archivo es el punto de entrada para cualquier agente: qué hay, dónde se trabaja y cómo se comprueba. Las rutas son relativas a esta carpeta. **El repositorio es público.**

## Mapa

| Carpeta | Qué es | Empieza por |
|---|---|---|
| `pathfinder/` | **AEON POE2 PathFinder**, el atlas con brújula. Demo web y aplicación de escritorio (Tauri 2 y JavaScript) que guían la campaña | `HANDOFF.md` y `AGENTS.md` de esa carpeta |
| `guias/` | Ejércitos de invocaciones, clase a clase, con las herramientas que los calculan y generan. Casi todo es generado | `guias/LEEME.md` |
| `optimizador/` | La página que lee tu personaje y te dice dónde va el siguiente punto del árbol. Usa el motor de las guías | `optimizador/LEEME.md` |
| `filtros/` | Filtros de objetos basados en NeverSink. Una carpeta por versión: `1.0.3a/` es la nueva y `1.0.1a/`, la instalada en el juego | `filtros/1.0.3a/LEEME.md` y `filtros/1.0.1a/bruja/verificacion.md` |
| `portal/` | Portada de la web, bestiario y guía visual. Lee los datos de las guías y de PathFinder | `LEEME.md` de esa carpeta |
| `docs/` | Cómo encaja todo, cómo se publica y qué no se publica nunca | `docs/README.md` |
| `herramientas/` | Control de privacidad, montaje de la web y lo que GitHub cuenta en cada propuesta | `docs/publicar.md` |
| `atlas/` | No es el Atlas que se publica. Solo en el PC de desarrollo, fuera de Git: herramientas aisladas de PathFinder y copias antiguas | `atlas/LEEME.md` |

## Reglas

1. Lee los documentos de «Empieza por» antes de tocar un desarrollo. Si sus reglas son más estrictas, mandan ellas.
2. Todo commit acabará siendo público. Nada de credenciales, correos, nombres de personas, rutas absolutas, detalles del PC, `local/`, capturas, `Client.txt` ni datos del jugador. Antes de cada commit, `node herramientas/revisar.mjs`. [Política completa](docs/privacidad.md).
3. Cada hilo trabaja en su carpeta de trabajo de Git, en `.claude/worktrees/`, y en su rama, que sale de `origin/main`. La carpeta principal no se toca: va por detrás y puede tener trabajo sin guardar. Une a `main` y publica un solo hilo. Los demás le dejan la rama lista, y avisan antes de tocar un archivo que esté editando otro. En la web entra sin preguntar lo que pasa las pruebas y el control de privacidad. Una versión nueva del programa de Windows se le enseña antes a Ghenwy. [Cómo se publica](docs/publicar.md).
4. No edites `atlas/historico/` ni `filtros/*/originales/`. Sirven para comparar y volver atrás.
5. El juego lee los filtros de `Documentos/My Games/Path of Exile 2/`. Un cambio hecho aquí no se nota hasta copiarlo allí, comparar su SHA-256 y recargarlo en Opciones → Juego.
6. Una guía nueva va en `guias/`. Una versión nueva de NeverSink va en `filtros/<versión>/`.
7. El aviso **EN DESARROLLO** y el de no afiliación a Grinding Gear Games se quedan en el README y en todas las páginas de la web.
8. De PathFinder se guardan la versión en uso y la anterior. Al sacar otra, las más viejas van a la Papelera. Cada hilo borra su compilación y su worktree cuando su trabajo está integrado. Para borrar ramas, haz antes la lista: una recién creada por otro hilo también consta como ya unida a `main`.
9. Los datos del juego de `guias/herramientas/datos/` no están en Git, y cada carpeta de trabajo tiene su copia. Antes de regenerar las guías, comprueba que hacerlo sin cambiar nada no cambia ningún archivo, y lee entera la salida del generador: si avisa de que cambia un árbol, tu copia de las rutas está atrasada. [De dónde sale cada dato](guias/LEEME.md#datos).

## Estado

La versión y el punto de cada pieza están en la tabla del [README](README.md#qué-hay-y-en-qué-punto-está). Lo pendiente, al final de la [bitácora](bitacora.md) y en `pathfinder/HANDOFF.md`. Actualízalos cuando cambien.

## Comprobaciones

| Qué | Comando desde esta carpeta |
|---|---|
| Herramientas, guías, portal, optimizador y motor de PathFinder | `npm test`. No uses `node --test` a secas: también ejecuta las copias antiguas de `atlas/` |
| Filtros | `node --test herramientas/genera-filtros.test.mjs`. Van también en `npm test` |
| Privacidad | `node herramientas/revisar.mjs` |
| Montaje de la web | `node herramientas/componer-web.mjs` |
| Avisos del analizador | `npx --yes eslint@9.39.5 --format json --output-file <salida> .` y `node herramientas/linea-base.mjs eslint <salida>`, con la salida fuera del repositorio. Falla si hay más avisos que en `herramientas/linea-base.json` |
| Fallos conocidos de los componentes del programa | `node herramientas/avisos-dependencias.mjs pathfinder/desktop/Cargo.lock`. Pregunta a OSV por nombre y versión |

El resto de pruebas de PathFinder (navegador, Rust y Windows) está en `pathfinder/tests/README.md`. GitHub lo repite todo en cada propuesta: [qué comprueba y qué exige para unir](docs/publicar.md#lo-que-comprueba-github).
