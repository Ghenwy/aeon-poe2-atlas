> [!WARNING]
> **EN DESARROLLO**
>
> Ya puedes usar las guías, los filtros y la demo de campaña, pero siguen cambiando. El portal de la imagen está en construcción. **Todavía no hay una versión de escritorio validada con Path of Exile 2 ni un instalador estable.** Mira [en qué punto está cada pieza](#qué-hay-y-en-qué-punto-está).

<div align="center">

<a href="https://ghenwy.github.io/aeon-poe2-atlas/"><img src="docs/img/portada.jpg" alt="Una invocadora levanta un ejército de esqueletos en llamas. Abrir la web de AEON PoE2 Atlas" width="100%"></a>

# AEON PoE2 · Atlas

**¿Cuántos esbirros te caben en el Espíritu?**

Guías de builds de invocaciones, filtros de objetos y una aplicación que te acompaña en la campaña de *Path of Exile 2*. En español y sin cuenta.

[**🧭 Abrir la web**](https://ghenwy.github.io/aeon-poe2-atlas/)　·　[Guías](#guías)　·　[Filtros](#filtros)　·　[PathFinder](pathfinder/README.md)　·　[Documentación](docs/README.md)　·　[English](pathfinder/docs/english.md)

![Estado](https://img.shields.io/badge/estado-en_desarrollo-a87c39) ![Juego](https://img.shields.io/badge/PoE_2-parche_1.0.1-553872) ![PathFinder](https://img.shields.io/badge/PathFinder-0.1.0--alpha.4-20534e) [![MIT](https://img.shields.io/badge/licencia-MIT-354246)](LICENSE)

</div>

Con una invocadora, el Espíritu decide el tamaño del ejército. La guía te dice en qué gastarlo, el filtro te enciende el cetro que sube el nivel de tus esbirros y PathFinder te avisa si vas a salir del acto I sin los **+30 de Villafrey**.

## Qué hay y en qué punto está

| Pieza | Para qué te sirve | Versión | Parche del juego | Estado |
|---|---|---|---|---|
| [**Guías**](#guías) | Catorce builds de invocaciones en diez clases | 24-12-2026 | 1.0.1 | Son cálculos sobre los datos oficiales. Ninguna ruta se ha jugado entera |
| [**Filtros**](#filtros) | Señalan el botín que busca cada personaje | NeverSink 1.0.1a | 1.0.0c | Cargan en el juego. Pendientes de la base 1.0.3, que añade los objetos del parche 1.0.1 |
| [**PathFinder**](pathfinder/README.md) | Desvíos, mejoras permanentes y esquemas de zona | 0.1.0-alpha.4 | 1.0 | La demo web se puede usar. La brújula de escritorio tiene motor nuevo y falta probarla jugando |
| [**Portal**](portal/LEEME.md) | La web que reunirá todo lo anterior | Mockup | 1.0.0 | En construcción, con datos de ejemplo |

Lo que cambia entre versiones está en [Cambios](CHANGELOG.md). El porqué de cada decisión, en la [bitácora](bitacora.md).

<table>
<tr>
<td width="50%" valign="top">

### Guías

Catorce builds de esbirros, espectros, bestias y genios, repartidas entre las diez clases. Cada una trae el árbol punto a punto, los objetos y un archivo `.build` para el planificador del juego.

<a href="https://ghenwy.github.io/aeon-poe2-atlas/guias/"><img src="docs/img/guias.jpg" alt="Portada de las guías. Las clases con sus builds, entre ellas Legión de tormenta, Hueste impía y Espíritu desbordado"></a>

- [**Elegir clase**](https://ghenwy.github.io/aeon-poe2-atlas/guias/)
- [Mejores espectros y bestias](https://ghenwy.github.io/aeon-poe2-atlas/guias/espectros.html) · [Objetos comparados](https://ghenwy.github.io/aeon-poe2-atlas/guias/objetos.html)
- [Cómo se calcula y qué falta por probar](https://ghenwy.github.io/aeon-poe2-atlas/guias/metodo.html)

</td>
<td width="50%" valign="top">

### PathFinder

Elige tu zona y confirma las mejoras que ya tienes. Antes de cambiar de mapa verás lo que dejas atrás.

<a href="https://ghenwy.github.io/aeon-poe2-atlas/pathfinder/"><img src="pathfinder/docs/previews/campaign.jpg" alt="PathFinder en Terrenos de caza, con tres recomendaciones y los cinco permanentes del acto I"></a>

- [Probar la demo](https://ghenwy.github.io/aeon-poe2-atlas/pathfinder/) en el navegador o en el móvil
- [Ensayo de Windows](pathfinder/docs/escritorio.md) para quien quiera ayudar a probarlo
- [Hoja de ruta hasta la 1.0](pathfinder/docs/ROADMAP.md)

</td>
</tr>
</table>

### Filtros

1. Descarga un archivo de [filtros/1.0.1a](filtros/1.0.1a/). El de **Bruja** marca en morado los cetros, cascos y amuletos con nivel de esbirros. El de **Duelista** oculta el equipo blanco y azul.
2. Cópialo en `Documentos/My Games/Path of Exile 2/`.
3. En el juego, abre **Opciones → Juego → Filtro de objetos**, elígelo y pulsa la flecha de recarga.

Los dos parten del filtro de [NeverSink](https://github.com/NeverSinkDev/NeverSink-Filter-for-PoE2). [Qué se ha comprobado](filtros/1.0.1a/bruja/verificacion.md).

## Tus datos se quedan contigo

Las guías y la demo no piden cuenta y no llaman a ningún otro servidor. Tu progreso se guarda en el navegador que uses. La aplicación de Windows solo lee `Client.txt` si se lo permites.

> [!IMPORTANT]
> Si nos cuentas un fallo, **no adjuntes tu Client.txt**. Lleva dentro tu chat. Si añades una captura, recorta los nombres.

[Contar que una ruta o una recompensa no coincide](https://github.com/Ghenwy/aeon-poe2-atlas/issues/new?template=mapa.yml)

<details>
<summary><strong>Desarrollo, documentación y pruebas</strong></summary>

| Carpeta | Contenido |
|---|---|
| `guias/` | Sitio de guías y las herramientas que lo calculan |
| `filtros/` | Una carpeta por versión de NeverSink |
| `portal/` | Fuente de la web, sin dependencias ni compilación |
| `pathfinder/` | Demo web y aplicación de Windows (Tauri 2) |
| `herramientas/` | Control previo a cada subida y montaje de la web |
| `docs/` | [Cómo encaja todo](docs/arquitectura.md), [cómo se publica](docs/publicar.md) y [qué no se publica nunca](docs/privacidad.md) |

Con Node.js 22.16 o superior, desde la raíz del repositorio:

```sh
git config core.hooksPath .githooks    # una vez por copia: activa el control de subidas
node --test                            # pruebas de las herramientas y del motor de PathFinder
node herramientas/revisar.mjs          # busca credenciales, rutas y datos personales
node herramientas/componer-web.mjs     # monta la web en _web/
```

</details>

Proyecto independiente de la comunidad. Path of Exile 2 pertenece a Grinding Gear Games. *This product isn't affiliated with or endorsed by Grinding Gear Games in any way.* Código bajo [licencia MIT](LICENSE). [Créditos y licencias de terceros](AVISOS-DE-TERCEROS.md).
