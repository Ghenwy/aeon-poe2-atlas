# Verificación del filtro de Bruja

**LISTO_PARA_REVISION** · Path of Exile 2 en Steam, 1.0.0c · NeverSink 1.0.1a Semi-Strict personalizado.

## Comprobación en la partida

Seleccioné «Bruja - Esbirros, 2 engarces y comercio» en Opciones → Juego, pulsé Guardar y volví a cargarlo con la flecha circular. En ambas cargas apareció «Filtro de objetos cargado satisfactoriamente». La configuración del cliente guardó estos valores.

```ini
item_filter_loaded_successfully=Bruja - Esbirros, 2 engarces y comercio.filter
item_filter=Bruja - Esbirros, 2 engarces y comercio.filter
hide_all_filtered_ground_items=true
```

La copia de trabajo y la instalada coinciden en SHA-256 `B4C4D926FA338F97499EDF5294BC31BA1B290F50A58B47C75DD722090B1692E2`. Se conservan los filtros anteriores. Para volver al ajuste previo, elige «Duelista - Solo raros y unicos» en el mismo menú y pulsa Guardar.

## Pruebas que se pueden repetir

Ejecuta `node pruebas.cjs` en la carpeta de este documento. El script compara la variante nueva con la copia de Duelista en la carpeta «nuevos». Usa un modelo local de las condiciones de estos dos archivos. Las comprobaciones de equipo y materiales combinan datos de ejemplo en zonas de nivel 19, 67 y 82. Las combinaciones sintéticas pueden incluir objetos que no caen a esos niveles.

| Objetivo actual | Cumplido por Duelista | Cumplido por Bruja |
| --- | ---: | ---: |
| 47 ejemplos de equipo, engarces, afijos, misiones, gemas y materiales | 30 | 47 |
| 30 clases × 2 rarezas × 3 niveles de zona | 180 | 180 |
| 125 nombres de mejoras y 75 de la lista de moneda × 3 niveles de zona | 586 | 600 |

Las pruebas comprueban también que se conservan las acciones de los ejemplos que ya cumplían el objetivo y que los indicadores de esbirros y engarces son distintos. Los 827 casos son simulaciones. El cliente confirmó la carga y el guardado. No se tiraron objetos del inventario ni se observaron todas esas caídas reales.

## Qué recoger

- **Rombo morado y sonido.** El filtro reconoce en un objeto identificado un nombre de afijo asociado al nivel de esbirros. Comprueba el valor en el objeto.
- **Cuadrado turquesa.** Dos o más engarces en equipo blanco o azul. Si coincide también la primera regla, gana el rombo morado.
- **Borde lavanda.** Cetros azules sin identificar desde nivel de objeto 2, cascos y amuletos azules sin identificar desde nivel de objeto 5 y algunos casos especiales de corrupción o de Amanamu. Merecen revisión. El filtro no puede anticipar el resultado de identificar una pieza.
- **Raros y únicos.** Se mantienen visibles. Los frascos siguen las reglas de progresión de NeverSink.

El siguiente paso es comprobar si el volumen de candidatos lavanda durante la campaña resulta cómodo. Los nombres de afijos, los implícitos y los objetos nuevos pueden requerir revisión tras un parche. Véanse la [referencia del filtro de GGG](https://www.pathofexile.com/item-filter/about), los [afijos de nivel de esbirros](https://exilenexus.com/poe2/mods/to-level-of-all-minion-skills) y las [versiones de NeverSink](https://github.com/NeverSinkDev/NeverSink-Filter-for-PoE2/releases).
