# Atlas del acto I · fuentes y límites

Revisión del 15-12-2026. Base de campaña 1.0. El catálogo editorial contiene 16 zonas y 23 objetivos seleccionados, incluidas cinco mejoras permanentes. No cubre todas las zonas de liga, cofres ni variaciones del juego. Nombres y localizaciones consultados en PoE2DB [ES](https://poe2db.tw/sp/Act_1) y [EN](https://poe2db.tw/us/Act_1). Ver [catálogo](../src/act1.js).

## Contraste

- [Recorrido de Exiles Base](https://exilesbase.com/blog/poe2-act-1-walkthrough) para las conexiones, objetivos, tumbas, retorno a Grelwood, entrega del laúd y primera planta de la mansión.
- [Bonificaciones de campaña](https://mobalytics.gg/poe-2/guides/permanent-buff) y [lista de seguimiento](https://buffforge.com/path-of-exile-2/campaign-checklist/) para comprobar las cinco recompensas. Se usa únicamente la sección del primer acto. Algunas guías todavía conservan texto de parches anteriores.
- [Guía de distribuciones](https://mobalytics.gg/poe-2/guides/campaign-layout-act-1) para hipótesis visuales. Se presentan como pistas, sin trasladar porcentajes comunitarios al motor ni distribuir mapas de terceros.
- [Normas de GGG](https://www.pathofexile.com/developer/docs) para aplicaciones externas. Volver a comprobarlas antes de ampliar la interacción con el juego. Ninguna funcionalidad implica aprobación de GGG.

| Zona | Referencia proporcionada por el jugador | Inferencia y limitación |
|---|---|---|
| El bosque singular | Río, raíces, setas | Desvío al valle, árbol o entrada al enredo. Sin rumbo cardinal. |
| El enredo sombrío | Entrada arriba o abajo | Explorar el borde opuesto. Puede haber galerías sin salida. |
| Terrenos de caza | Sangre, señal, ritual central | Pista para el cuervo, las granjas o Villafrey. Sin rumbo cardinal. |
| Tierras de cultivo | Entrada NE o SE | Probar el borde opuesto y buscar los carros. |
| Murallas | El paso SO continúa o se corta | Hipótesis de variante reflejada hacia NE o NO. |

Las doce opciones se pueden revisar en [landmarks.js](../src/landmarks.js). Al cambiar de zona se descarta la pista. La ruta entre zonas es la secuencia de conexiones con menos transiciones según el grafo parcial, sin medir metros, estimar tiempo ni contar portales. Las condiciones de historia pueden recomendar una tarea previa. El orden es orientativo y el selector manual permite saltar a cualquier zona. Los objetivos pendientes no se deducen a partir de una muerte ni de una línea de chat.

## Validación pendiente

Registrar manualmente la orientación de entrada y la salida real, pista elegida, parche e idioma. Anotar contradicciones aunque la ruta acabe siendo útil. No usar imágenes de la misma instancia en desarrollo y prueba. Reunir al menos diez instancias independientes de cada una de las cinco zonas antes de valorar precisión, con abstenciones separadas. Las cinco zonas con pistas y las cinco candidatas iniciales del PRD son conjuntos diferentes. Las primeras se escogieron por referencias identificables. Las candidatas originales siguen siendo útiles para comparar casos ambiguos.
