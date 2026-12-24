// Compara byte a byte la carpeta _web/ con lo que sirve la dirección publicada.
//   node herramientas/comprobar-web.mjs https://ghenwy.github.io/nombre-del-repositorio/
import {readFileSync, readdirSync, realpathSync} from 'node:fs';
import {join, relative} from 'node:path';
import {setTimeout as espera} from 'node:timers/promises';
import {fileURLToPath} from 'node:url';

export async function comprobar(web, direccion, {intentos = 4} = {}) {
  const rutas = readdirSync(web, {recursive: true, withFileTypes: true}).filter(f => f.isFile() && f.name !== '.nojekyll')
    .map(f => relative(web, join(f.parentPath, f.name)).replaceAll('\\', '/')).sort();
  const distintos = [];
  for (const ruta of rutas) {
    const url = new URL(ruta.replace(/(^|\/)index\.html$/, '$1'), direccion), esperado = readFileSync(join(web, ruta));
    for (let n = 1; ; n++) {
      const r = await fetch(url, {signal: AbortSignal.timeout(20000)}), cuerpo = Buffer.from(await r.arrayBuffer());
      if (r.ok && cuerpo.equals(esperado)) break;
      if (n === intentos) { distintos.push(ruta + (r.ok ? ' (contenido distinto)' : ' (HTTP ' + r.status + ')')); break; }
      await espera(5000);
    }
  }
  return {total: rutas.length, distintos};
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const {total, distintos} = await comprobar(fileURLToPath(new URL('../_web', import.meta.url)), process.argv[2]);
  console.log(distintos.length ? 'La web publicada no coincide:\n  ' + distintos.join('\n  ') : 'Coinciden los ' + total + ' archivos.');
  process.exitCode = distintos.length ? 1 : 0;
}
