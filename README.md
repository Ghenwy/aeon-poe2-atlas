> [!WARNING]
> **EN DESARROLLO**
>
> Ya puedes usar la web, las guías, los filtros y PathFinder, pero siguen cambiando y casi nada se ha probado jugando. **El programa de Windows es un ensayo: no está validado con Path of Exile 2 ni va firmado.** Mira [en qué punto está cada pieza](#qué-hay-y-en-qué-punto-está).

<div align="center">

<a href="https://ghenwy.github.io/aeon-poe2-atlas/"><img src="docs/img/portada.jpg" alt="Portada de la web, «No juegues a ciegas». Un ejército de esqueletos junto a una hoguera, un camino iluminado y una brújula sobre un mapa. Debajo, seis puertas: guías, optimizador, filtros, PathFinder, Companion y brújula. Abrir la web" width="100%"></a>

# AEON PoE2 · Atlas

**No juegues a ciegas**

Tu compañero para *Path of Exile 2*. Qué ejército llevar, dónde gastar cada punto, qué recoger del suelo y hacia dónde seguir. En la web y encima del juego, en español y sin cuenta.

[**🧭 Abrir la web**](https://ghenwy.github.io/aeon-poe2-atlas/)　·　[**Descargar PathFinder para Windows**](https://github.com/Ghenwy/aeon-poe2-atlas/releases/latest)　·　[Guías](#guías)　·　[Filtros](#filtros)　·　[PathFinder](pathfinder/README.md)　·　[Documentación](docs/README.md)　·　[English](pathfinder/docs/english.md)

![Estado](https://img.shields.io/badge/estado-en_desarrollo-a87c39) ![Juego](https://img.shields.io/badge/PoE_2-parche_1.0.1-553872) ![PathFinder](https://img.shields.io/badge/PathFinder-0.1.0--alpha.14-20534e) [![MIT](https://img.shields.io/badge/licencia-MIT-354246)](LICENSE)

</div>

Con una invocadora, el Espíritu decide el tamaño del ejército. La guía te dice en qué gastarlo, el filtro te enciende el cetro que sube el nivel de tus esbirros y PathFinder te avisa si vas a salir del acto I sin los **+30 de Villafrey**.

## Qué hay y en qué punto está

| Pieza | Para qué te sirve | Versión | Parche del juego | Estado |
|---|---|---|---|---|
| [**Portal**](https://ghenwy.github.io/aeon-poe2-atlas/) | La entrada a todo lo demás, con una puerta para cada herramienta y cómo se usa en tres pasos. Dile si empiezas, si estás en la campaña o en mapas, y te enseña por dónde seguir. También levanta cualquiera de los veinticinco ejércitos | 0.24.2 | 1.0.1 | Publicado, con los datos de las guías. Todos los personajes y toda la tropa tienen figura 3D propia, y en el [bestiario](https://ghenwy.github.io/aeon-poe2-atlas/bestiario.html#coleccion) las giras con el dedo |
| [**Guías**](#guías) | Once ejércitos de Bruja, cuatro de Druida, dos de Cazadora, uno de Exploradora, dos de Hechicera, dos de Mercenario, dos de Guerrero, uno de Monje y una guía de Duelista | 27-12-2026 | 1.0.1 | Son cálculos sobre los datos oficiales. Ninguna ruta se ha jugado entera |
| [**Optimizador**](https://ghenwy.github.io/aeon-poe2-atlas/optimizador/) | Lee tu personaje y te dice dónde va el siguiente punto del árbol, qué atributo elegir y si te compensa devolver alguno | 0.3.0 | 1.0.1 | Reparte puntos para las nueve clases con guía. Ningún reparto suyo se ha jugado todavía |
| [**Filtros**](#filtros) | Señalan el botín que busca cada personaje | NeverSink 1.0.3a | 1.0.1 | Uno por clase, generado desde las guías y sin cargar todavía en el juego. Los de la base 1.0.1a sí cargan |
| [**PathFinder**](pathfinder/README.md) | Qué te dejas atrás en los seis actos, mejoras permanentes y esquemas de zona | 0.1.0-alpha.14 | 1.0.1 | Se puede usar en la web y [en Windows](https://github.com/Ghenwy/aeon-poe2-atlas/releases/latest). La brújula está en pruebas y no viene en la descarga |

Lo que cambia entre versiones está en [Cambios](CHANGELOG.md). El porqué de cada decisión, en la [bitácora](bitacora.md).

<table>
<tr>
<td width="50%" valign="top">

### Guías

Ejércitos que matan mientras tú solo caminas, estudiados clase a clase. La Bruja ya tiene once; el Druida, cuatro de animales; la Cazadora, dos de bestias domadas; la Exploradora, uno de hormigas y lobos; la Hechicera, dos con un genio de arena; el Mercenario, dos de granaderos; el Guerrero, dos de soldados de barro, y el Monje, uno que arde con las llamas que él va dejando. Todos se comparan en campaña, andando, contra grupos y contra jefes, con cada una de sus ascendencias. Cada guía trae el árbol punto a punto, los objetos y un archivo `.build` para el planificador del juego. Y cada una de esas clases te dice cuánta defensa deberías llevar a cada nivel y qué hacer si te matan.

<a href="https://ghenwy.github.io/aeon-poe2-atlas/guias/"><img src="docs/img/guias.jpg" alt="Página donde se elige clase. Cazadora, Hechicera, Mercenario, Bruja, Druida, Guerrero y Exploradora, juntos delante de una nave en ruinas"></a>

- [**Elegir ejército de Bruja**](https://ghenwy.github.io/aeon-poe2-atlas/guias/clases/bruja.html) · [**De Druida**](https://ghenwy.github.io/aeon-poe2-atlas/guias/clases/druida.html) · [**De Cazadora**](https://ghenwy.github.io/aeon-poe2-atlas/guias/clases/cazadora.html) · [**De Exploradora**](https://ghenwy.github.io/aeon-poe2-atlas/guias/clases/exploradora.html) · [**De Hechicera**](https://ghenwy.github.io/aeon-poe2-atlas/guias/clases/hechicera.html) · [**De Mercenario**](https://ghenwy.github.io/aeon-poe2-atlas/guias/clases/mercenario.html) · [**De Guerrero**](https://ghenwy.github.io/aeon-poe2-atlas/guias/clases/guerrero.html) · [**De Monje**](https://ghenwy.github.io/aeon-poe2-atlas/guias/clases/monje.html) · [Todas las clases](https://ghenwy.github.io/aeon-poe2-atlas/guias/)
- [Los mejores espectros y dónde encontrarlos](https://ghenwy.github.io/aeon-poe2-atlas/guias/espectros.html) · [Objetos comparados](https://ghenwy.github.io/aeon-poe2-atlas/guias/objetos.html)
- [Cómo se calcula y qué falta por probar](https://ghenwy.github.io/aeon-poe2-atlas/guias/metodo.html)

</td>
<td width="50%" valign="top">

### PathFinder

Elige tu zona y confirma las mejoras que ya tienes. Antes de cambiar de mapa verás lo que dejas atrás.

<a href="https://ghenwy.github.io/aeon-poe2-atlas/pathfinder/"><img src="pathfinder/docs/previews/campaign.jpg" alt="PathFinder en Terrenos de caza. El siguiente paso, el esquema de la zona y los cinco permanentes del acto I"></a>

- [Probar la demo](https://ghenwy.github.io/aeon-poe2-atlas/pathfinder/) en el navegador o en el móvil
- [Descargar para Windows](https://github.com/Ghenwy/aeon-poe2-atlas/releases/latest) y llevarlo encima del juego. [Cómo funciona](pathfinder/docs/escritorio.md)
- [Hoja de ruta hasta la 1.0](pathfinder/docs/ROADMAP.md)

</td>
</tr>
</table>

### Filtros

1. Descarga [desde la web](https://ghenwy.github.io/aeon-poe2-atlas/filtros.html) el [filtro de tu clase](filtros/1.0.3a/LEEME.md): **Bruja**, **Druida**, **Cazadora**, **Exploradora**, **Hechicera**, **Mercenario**, **Guerrero**, **Monje** o **Duelista**. Señala lo que piden sus guías en cada zona: los niveles de esbirros, las bases de sus únicos y las runas que usa. Cada guía enlaza el suyo.
2. Cópialo en `Documentos/My Games/Path of Exile 2/`.
3. En el juego, abre **Opciones → Juego → Filtro de objetos**, elígelo y pulsa la flecha de recarga.

Todos parten del filtro de [NeverSink](https://github.com/NeverSinkDev/NeverSink-Filter-for-PoE2). Si uno nuevo no carga, los [anteriores](filtros/1.0.1a/) de Bruja y Duelista [están probados en el juego](filtros/1.0.1a/bruja/verificacion.md).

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
| `optimizador/` | La página que reparte los puntos de tu personaje, con el motor de las guías |
| `pathfinder/` | Demo web y aplicación de Windows (Tauri 2) |
| `herramientas/` | Control previo a cada subida y montaje de la web |
| `docs/` | [Cómo encaja todo](docs/arquitectura.md), [cómo se publica](docs/publicar.md) y [qué no se publica nunca](docs/privacidad.md) |

Con Node.js 22.16 o superior, desde la raíz del repositorio:

```sh
git config core.hooksPath .githooks    # una vez por copia: activa el control de subidas
npm test                               # pruebas de las herramientas, las guías, el portal y PathFinder
npm run revisar                        # busca credenciales, rutas y datos personales
npm run web                            # monta la web en _web/
```

</details>

Proyecto independiente de la comunidad. Path of Exile 2 pertenece a Grinding Gear Games. *This product isn't affiliated with or endorsed by Grinding Gear Games in any way.* Código bajo [licencia MIT](LICENSE). [Créditos y licencias de terceros](AVISOS-DE-TERCEROS.md).
