// Mete las fotos de las escenas dentro de js/datos-escenas.js. Solo se usa al abrir la web con doble clic:
// el navegador no deja que WebGL lea imágenes sueltas del disco. Publicada, la web carga las imágenes normales.
//   node portal/herramientas/datos-escenas.mjs
import {readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const PORTAL = new URL('../', import.meta.url), FOTOS = ['img/legion/nave_f.webp', 'img/legion/nave_h.webp', 'img/pathfinder.jpg', 'img/portada.webp'];
export const datosEscenas = () => '// Generado con herramientas/datos-escenas.mjs. No editar a mano.\nwindow.FOTOS = ' +
  JSON.stringify(Object.fromEntries(FOTOS.map(f => [f, `data:image/${f.endsWith('jpg') ? 'jpeg' : 'webp'};base64,` + readFileSync(new URL(f, PORTAL)).toString('base64')]))) + ';\n';
if (process.argv[1] === fileURLToPath(import.meta.url)) writeFileSync(new URL('js/datos-escenas.js', PORTAL), datosEscenas());
