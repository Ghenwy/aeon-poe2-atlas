# Investigación de patrones de campaña · 16-12-2026

**22-12-2026.** [Fuentes por acto y contraste de los cinco ejemplos de Mawdun](v6.md#de-los-ejemplos-a-una-indicación) · [Villafrey y visores](analisis-overlay.md). Los 125 esquemas de tareas y las 331 láminas inventariadas cuentan unidades distintas.

**Actualización**. La [auditoría posterior](patrones.md) amplía el inventario inicial con verificación de los 331 archivos, lectura visual por grupos, examen individual de tres series completas y 30 fichas de consulta. Los límites de lectura descritos más abajo corresponden al primer corte.

Antes de pedir recorridos, buscar qué referencia predice el siguiente paso, rastrear su origen y anotar qué la refutaría. El jugador contrasta hipótesis concretas mientras juega. La campaña debe funcionar con exploración parcial. Ver [PRD](PRD.md), [antecedentes](investigacion.md) y [atlas](atlas.md).

## Act Decoder de Exile-UI

En Lailloken/Exile-UI, revisión 9685d0110fa518f7a38b09dee959810c57f9d43a, cruzar los [identificadores](https://github.com/Lailloken/Exile-UI/blob/9685d0110fa518f7a38b09dee959810c57f9d43a/data/english/%5Bleveltracker%5D%20areas%202.json) con el [manifiesto de PoE 2](https://github.com/Lailloken/Exile-UI/blob/9685d0110fa518f7a38b09dee959810c57f9d43a/img/GUI/act-decoder/file-list%202.json). El [módulo](https://github.com/Lailloken/Exile-UI/blob/9685d0110fa518f7a38b09dee959810c57f9d43a/modules/act-decoder.ahk) consulta además [layouts_2](https://github.com/Lailloken/Exile-UI/tree/layouts_2). El subárbol zones 2 tiene la misma huella Git 0e47ba9789263be58fcd59ee18e5df4b97e3ddcc en ambos cortes. Es una sola colección.

Reproducción sin descargar imágenes. Enumerar claves JPG del manifiesto salvo explanation.jpg. Agrupar por el identificador anterior al primer espacio y por el prefijo anterior al primer guion bajo. Contrastar con los nombres del árbol recursivo de layouts_2, raíz 299465000cdca442856a623f04b2c362aa9005e0, sin truncar. El número de láminas incluye pistas, ejemplos y detalles. No equivale al número de variantes ni demuestra vigencia para el parche del jugador.

| Grupo | Identificadores | Láminas |
|---|---:|---:|
| g1 | 14 | 109 |
| g2 | 17 | 83 |
| g3 | 15 | 62 |
| g4 | 15 | 47 |
| p1, p2, p3 | 6 + 6 + 7 | 10 + 9 + 11 |
| Total | 80 | 331 |

No hay series g5 o g6 en este corte. Evitar asignar las series p a actos nuevos por semejanza. En el acto I faltan láminas para g1_1, g1_town y g1_10. Este último, Root Hollow, tampoco figura en el piloto de AEON. Verificar su vigencia antes de añadirlo.

| ID | Zona | Archivos |
|---|---|---:|
| g1_2 | Sierraclara | 8 |
| g1_3 | Lodazal | 2 |
| g1_4 | El bosque singular | 3 |
| g1_5 | El valle rojo | 17 |
| g1_6 | El enredo sombrío | 7 |
| g1_7 | Cementerio de los eternos | 3 |
| g1_8 | Mausoleo del pretor | 15 |
| g1_9 | Tumba de la consorte | 4 |
| g1_11 | Terrenos de caza | 2 |
| g1_12 | Villafrey | 2 |
| g1_13_1 | Tierras de cultivo de Ogham | 14 |
| g1_13_2 | Pueblo de Ogham | 11 |
| g1_14 | Murallas | 8 |
| g1_15 | Mansión | 13 |

Revisión visual focal del cementerio, [ejemplo 1](https://github.com/Lailloken/Exile-UI/blob/9685d0110fa518f7a38b09dee959810c57f9d43a/img/GUI/act-decoder/zones%202/g1_7%201.jpg), [2](https://github.com/Lailloken/Exile-UI/blob/9685d0110fa518f7a38b09dee959810c57f9d43a/img/GUI/act-decoder/zones%202/g1_7%202.jpg) y [3](https://github.com/Lailloken/Exile-UI/blob/9685d0110fa518f7a38b09dee959810c57f9d43a/img/GUI/act-decoder/zones%202/g1_7%203.jpg). Los tres tienen borde naranja. El [manual](https://github.com/Lailloken/Exile-UI/wiki/Act%E2%80%90Decoder) los clasifica como ejemplos no concluyentes. También se inspeccionó la primera pista de g1_8 y g1_9, ambas de borde blanco. El resto del índice es inventario de metadatos, no inspección visual exhaustiva.

## Hipótesis útiles para el recorrido actual

| Lugar y decisión | Fuentes contrastadas | Criterio para AEON y prueba adversa |
|---|---|---|
| Cementerio, encontrar los accesos | [Mobalytics, acto I](https://mobalytics.gg/poe-2/guides/campaign-layout-act-1) atribuye a Haddoq una observación de 30 distribuciones, sin relación determinista con la entrada. [Definitiv Guide](https://www.definitivguide.com/docs/PoE2/Act%201/Cemetery%20of%20the%20Eternals) describe puntos de control, iconos de libro y posibles entrantes en el borde, además de una alternativa interior para la Tumba junto a un recinto vallado | Sugerir referencias visuales y revisar el perímetro. Un punto de control aislado también existe junto al inicio. Exigir rótulo para identificar el acceso. No asignar una tumba a un lado fijo ni deducir la otra por simetría |
| Tumba, localizar a Asinia una vez dentro | [Definitiv Guide](https://www.definitivguide.com/docs/PoE2/Act%201/Tomb%20of%20the%20Consort) distingue cuatro familias, contempla salas interiores y propone seguir el lado del pequeño entrante inicial. Mobalytics declara baja confianza y menciona corredores centrales hacia arriba | Comparar en la misma visita qué habría sugerido cada criterio al entrar y dónde apareció la sala. Si el entrante es ambiguo o las pistas discrepan, abstenerse. La entrada exterior no revela la disposición interior |
| Mausoleo, localizar a Draven una vez dentro | [Definitiv Guide](https://www.definitivguide.com/docs/PoE2/Act%201/Mausoleum%20of%20the%20Praetor) y Mobalytics coinciden en la sala central circular de cuatro salidas y la relación con la entrada. Sus estimaciones difieren y contemplan alternativas | Priorizar como primer ensayo con referencia reconocible. Registrar entrada y rueda, comprobar continuación hacia el lado opuesto y contorno de la sala. Si no encaja, conservar alternativa lateral. No inferir el primer paso transitable de una línea recta |

Campo de diseño, sin imágenes guardadas. En la vista aportada se leen Tumba de la consorte, Proclamación de Asinia y un punto de control cercano. La entrada aparece a la derecha y algo por debajo del transportador en la proyección TAB de esta visita. Es comprobación retrospectiva del destino. No acredita que se pudiera predecir antes, que se haya derrotado a Asinia ni que el Mausoleo esté al otro lado. Las vistas de esta visita no se reservan para evaluación independiente.

## Otras fuentes y procedencia

[Uso en la v6.4](motor-v64.md#qué-otras-referencias-influyen). Se conservan las fuentes distintas de un dato y se evita duplicar una muestra por aparecer en varias guías.

- [PoE2DB ES](https://poe2db.tw/sp/Cemetery_of_the_Eternals) y [EN](https://poe2db.tw/us/Cemetery_of_the_Eternals), nombres y cuatro conexiones. [Exiles Base](https://exilesbase.com/blog/poe2-act-1-walkthrough), secuencias de campaña. [BuffForge](https://buffforge.com/path-of-exile-2/campaign-checklist/) y [Mobalytics permanentes](https://mobalytics.gg/poe-2/guides/permanent-buff), recompensas. Ninguna conexión por sí sola demuestra un rumbo.
- [ExileCompass](https://github.com/juddisjudd/exilecompass/tree/78c5392073fdb085d288b9d01e60ccfd8792154c/src/lib/data/campaign) separa actos 1–6, escenas y objetivos. Su [widget de mapas](https://github.com/juddisjudd/exilecompass/blob/78c5392073fdb085d288b9d01e60ccfd8792154c/src/lib/components/ActDecoderWidget.svelte) usa el manifiesto poe1. No contar esos mapas como PoE 2.
- [PoE2Overlay](https://github.com/maluramichael/poe2overlay/blob/07b241f30f0c0b3b47959030e08c314731f3cc2e/ui/guide.json) aporta pasos, fragmentos y puerta. Datos rotulados 0.5.5. Su lector se estudia por separado. [poe2-helper](https://github.com/nicolasbagatello/poe2-helper/blob/1da5c1bc919c1ef50084acab40c9349c58b718a2/data/zones.json) repite la estimación del cementerio de Mobalytics. No sumar otra muestra.
- [Lechkolion](https://github.com/Lechkolion/poe2-leveling-overlay/tree/8a9fbfad2747176faa6cf91e08fc6a560736f117) declara 301 imágenes en 61 zonas de Exile-UI, consistente con g1–g4. [poe2campain](https://github.com/ovestokke/poe2campain/blob/2bd959f005248ab977d453b43a0ac5eb35496049/data/sources/sources.json) combina Exile-UI y [domistae](https://github.com/domistae/poe2-leveling/tree/58eb4c93f71f4c76a064c2f5e52aa67a5caf53e5). [CobraWeed](https://github.com/CobraWeed/POE2LevelingGuides/tree/0bc1f50ecd34b84c2313b91aff51f18113dbee6a) adapta guías. [Path of Leveling](https://github.com/CanOrhan/pathofleveling.com/tree/adcd1be53471b5e158d10c257e574ba3b94d746d) reconoce aportes de Campaign Codex, también citado por Mobalytics. Revisión de procedencia, sin auditar todos los itinerarios ni acceder al Discord.
- Índice para ampliar el contraste de Mobalytics por [acto II](https://mobalytics.gg/poe-2/guides/campaign-layout-act-2), [III](https://mobalytics.gg/poe-2/guides/campaign-layout-act-3) y [IV](https://mobalytics.gg/poe-2/guides/campaign-layout-act-4). Revisar compatibilidad de cada pista con el parche objetivo. Sigue pendiente evidencia geométrica de V y VI.

## Entrada al catálogo

Registrar zona, parche, procedencia original y derivados, pista visible antes de decidir, hipótesis alternativa, criterio de descarte, tramo sugerido y resultado. Distinguir ejemplo, regla propuesta y regla validada. Mantener el modo manual y la posibilidad de contradicción. No convertir porcentajes ajenos en confianza de AEON. Crear esquemas propios, revisar derechos por activo y conservar créditos. No se han importado imágenes, código ni tablas cartográficas externas al producto.

## Revisión para la brújula · 16-12-2026

Se revisaron las referencias del PRD compartido, el PRD consolidado y los enlaces de investigación del proyecto. La revisión de los nueve proyectos citados arriba abarca sus módulos o documentación pertinentes. No se ejecutó software de terceros. La comprobación de ilustraciones se detalla en [patrones](patrones.md). Un espejo, un port y una guía que repiten la misma observación cuentan una sola vez.

- [ExileCompass](https://exilecompass.com/) presenta progreso y recompensas. En su página atribuye Act-Decoder al modo PoE 1. [PoE Overlay II](https://www.poeoverlay.com/) presenta pasos de campaña en el juego. Distinguir este producto del repositorio de maluramichael. Sirven para pensar qué dejar a la vista. Mercado, tasación y [Path of Building](https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2/releases) quedan fuera del PRD.
- La [Wiki del Cementerio](https://www.poe2wiki.net/wiki/Cemetery_of_the_Eternals) permite comprobar las conexiones y distinguir la inscripción de Asinia de la de Draven. Hay otros textos en las ruinas. En la [Tumba](https://www.poe2wiki.net/wiki/Tomb_of_the_Consort) interesa la forma del recinto final para contrastar la llegada. Las referencias de llegada no prueban una predicción de partida. La lectura de la Wiki se obtuvo por sus resultados indexados.
- La sugerencia de buscar en el lado opuesto al transportador de [Exiles Base](https://exilesbase.com/blog/poe2-act-1-walkthrough) se debilita al contrastarla con [Mobalytics](https://mobalytics.gg/poe-2/guides/campaign-layout-act-1), los ejemplos naranjas y el caso de recinto interior de [Definitiv Guide](https://www.definitivguide.com/docs/PoE2/Act%201/Cemetery%20of%20the%20Eternals). Por ello el motor no asigna un lado fijo al Mausoleo o a la Tumba.
- [P4wny Companion](https://github.com/P4wnyhof/p4wny-poe2-companion) y [ExilePact2](https://github.com/S-Borkowski/ExilePact2/blob/main/docs/quest-tracker/README.md) sugieren separar una vista pasiva de la edición y ofrecer una tecla clara para recuperar los controles. [Sin’s Guide](https://github.com/jay9297/SinsGuide) interesa por el foco y por su relación con Exile-UI. [EasyExile](https://github.com/guilhermesoaresdata-cpu/EasyExile) permite contrastar la experiencia buscada. Su acceso a datos internos queda excluido. Estas cuatro referencias adicionales se revisaron a nivel de documentación.
- Para escritorio revisar la [API de ventanas de Tauri](https://v2.tauri.app/reference/javascript/api/namespacewindow/) y ensayar retorno al modo interactivo incluso con el atajo ocupado. La referencia puntual de docs.rs no se pudo abrir. El árbol gráfico de GitHub se contrastó por manifiesto y archivos individuales. No se obtuvo contenido fiable de [Path of Exile 2 Guide VI](https://www.pathofexile2guide.com/map/act-6/). Mantener sin rumbo los actos V y VI hasta contrastar la geometría.
- La [política de aplicaciones de GGG](https://www.pathofexile.com/developer/docs) y los [términos](https://www.pathofexile.com/legal/terms-of-use-and-privacy-policy) requieren revisión antes de cualquier integración visual. El límite de una lectura por acción manual no acredita la aceptación del producto. En este corte se excluyen la captura y el portapapeles. La [prueba con PNG](brujula.md) solo procesa un fichero local ofrecido expresamente.
