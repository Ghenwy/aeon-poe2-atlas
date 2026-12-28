# Qué no se publica y cómo se comprueba

El repositorio es público. Un commit subido lo puede leer cualquiera, y borrar el archivo después no lo quita del historial. La revisión va siempre **antes** de subir.

## Se queda en el PC

| Dato | Por ejemplo |
|---|---|
| Credenciales | Contraseñas, tokens, claves, archivos `.env`, la cookie `POESESSID` de la cuenta del juego |
| Datos del equipo | Rutas absolutas, usuario de Windows, nombre del equipo, detalle del hardware |
| Datos de una persona | Nombre, correo, cuenta del juego o de Steam, dirección IP |
| Datos de una partida | `Client.txt`, chat, capturas del juego |
| Ejecutables compilados en casa | El `.exe` de PathFinder v6.5 lleva dentro 167 rutas de la carpeta donde se compiló. Los que se distribuyan salen de GitHub Actions, y `revisar.mjs --programa` busca esas rutas antes de empaquetarlos |
| Arte del juego | Ilustraciones, iconos y logotipos de Grinding Gear Games |

En los documentos se escribe «Ghenwy» o «el jugador». Las carpetas se citan desde la raíz del repositorio.

## Los tres controles

1. **`.gitignore`** deja fuera las carpetas y los tipos de archivo privados. Lo que solo sirve en un PC va en una carpeta `local/`.
2. **`herramientas/revisar.mjs`** busca credenciales, rutas, el usuario y el nombre de este equipo, correos, identificadores de jugador, direcciones IP, líneas de `Client.txt`, modelos de procesador y de gráfica, ejecutables e imágenes con metadatos, también las incrustadas en una página. Las rutas las reconoce como las escriben Windows, Git Bash y WSL, y las de red. Lee igual los archivos de texto de dos bytes por letra, como los que deja PowerShell. Con el gancho activado se ejecuta en cada `git push`, lee los commits que salen y corta la subida si encuentra algo. Al subir a un segundo remoto no repite lo que ya está en el repositorio público. A ese lo reconoce por su dirección y no por llamarse `origin`, y solo si el remoto baja de él y sube a él. No reconoce nombres de personas, memoria, discos ni arte del juego, ni un usuario de tres letras o menos, ni una ruta de Git Bash o WSL con una sola carpeta. Eso se mira a ojo.
3. **GitHub** rechaza los tokens que reconoce y repite el control en cada subida y en cada propuesta de cambios. Llega tarde para evitar una fuga: cuando avisa, los archivos ya son públicos.

El gancho se activa una vez en cada copia del repositorio:

```sh
git config core.hooksPath .githooks
```

## Antes de subir

```sh
node herramientas/revisar.mjs                                  # los archivos de ahora
node herramientas/revisar.mjs --historial HEAD --not origin/main  # los commits que van a salir
git diff --stat origin/main...HEAD                             # la lista, para leerla entera
```

Las imágenes solo se admiten en `docs/img/`, `guias/img/`, `portal/img/`, `pathfinder/assets/` y `pathfinder/docs/previews/`, y sin metadatos de cámara, editor o programa de render. Los renders del portal llevan una credencial C2PA que se queda: solo dice que Claude entregó el archivo. El control la lee y la señala si lleva una etiqueta de autor, un correo, una ruta o el nombre de este equipo. No sabe ver una fecha ni un lugar dentro de ella. Mira cada captura nueva antes de añadirla: el control no sabe leer un nombre dentro de una imagen.

## Si el control señala algo

- **En un archivo sin guardar.** Corrígelo y repite.
- **En un commit que aún no se ha subido.** Hay que rehacer ese commit. Otro commit que lo borre deja el dato en el historial.
- **Es una falsa alarma.** Añade el caso a `herramientas/revisar.test.mjs` y ajusta la regla. No uses `git push --no-verify`.

## Si algo ya está subido

1. Si es una credencial, anúlala primero en el servicio que la emitió. Dala por robada.
2. Quita el dato de la rama y rehaz el historial afectado. Forzar esa subida necesita el visto bueno de Ghenwy.
3. Pide a GitHub que borre las copias en caché y las referencias de las propuestas de cambios.
4. Anota en la bitácora qué pasó y qué regla faltaba, sin repetir el dato.
