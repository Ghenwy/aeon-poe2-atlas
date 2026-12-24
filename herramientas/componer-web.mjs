// Reúne en _web/ lo que se publica: portada en la raíz, PathFinder en pathfinder/, guías en guias/ y los filtros que enlazan en filtros/.
//   node herramientas/componer-web.mjs               la raíz es una portada sencilla con dos entradas, Guías y PathFinder
//   node herramientas/componer-web.mjs --con-portal  la raíz es la del portal
import {spawnSync} from 'node:child_process';
import {cpSync, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, writeFileSync} from 'node:fs';
import {dirname, join, relative} from 'node:path';
import {fileURLToPath} from 'node:url';

const PORTADA_PROVISIONAL = fileURLToPath(new URL('portada-provisional.html', import.meta.url));

// Están en el repositorio, pero no en la web. La del Duelista de sangrado no es una build de invocaciones.
const FUERA_DE_LA_WEB = ['herramientas', 'PoE 2 - Duelista de sangrado - Mapa de pasivas.html'];

export function enlacesRotos(web) {
  const rotos = [];
  for (const f of readdirSync(web, {recursive: true, withFileTypes: true})) {
    if (!f.isFile() || !/\.(?:html|css)$/.test(f.name)) continue;
    const archivo = join(f.parentPath, f.name), texto = readFileSync(archivo, 'utf8'), desde = relative(web, archivo).replaceAll('\\', '/');
    const destinos = f.name.endsWith('.css') ? [...texto.matchAll(/url\(["']?([^"')]+)["']?\)/g)] : [...texto.matchAll(/\s(?:href|src)="([^"]+)"/g)];
    for (const [, destino] of destinos) {
      if (/^https:\/\/ghenwy\.github\.io/i.test(destino)) rotos.push(desde + ' enlaza a la propia web con la dirección completa: ' + destino);
      if (/^(?:[a-z]+:|#|\/\/)/i.test(destino)) continue;
      let ruta = join(dirname(archivo), decodeURIComponent(destino.replace(/[?#].*$/, '')));
      if (existsSync(ruta) && statSync(ruta).isDirectory()) ruta = join(ruta, 'index.html');
      if (!existsSync(ruta)) rotos.push(desde + ' enlaza a algo que no existe: ' + destino);
    }
  }
  return rotos;
}

export function componer(raiz, {conPortal}) {
  const web = join(raiz, '_web'), portal = join(raiz, 'portal'), guias = join(raiz, 'guias'), pathfinder = join(raiz, 'pathfinder'), filtros = join(raiz, 'filtros');
  rmSync(web, {recursive: true, force: true});
  mkdirSync(join(web, 'guias'), {recursive: true});
  writeFileSync(join(web, '.nojekyll'), '');

  if (conPortal) for (const nombre of readdirSync(portal))
    if (nombre.endsWith('.html') || ['css', 'js', 'fonts', 'img'].includes(nombre)) cpSync(join(portal, nombre), join(web, nombre), {recursive: true});
  if (!conPortal) cpSync(PORTADA_PROVISIONAL, join(web, 'index.html'));

  for (const nombre of readdirSync(guias))
    if (!FUERA_DE_LA_WEB.includes(nombre) && !nombre.endsWith('.md')) cpSync(join(guias, nombre), join(web, 'guias', nombre), {recursive: true});

  for (const version of existsSync(filtros) ? readdirSync(filtros) : []) {
    const invocador = join(filtros, version, 'invocador');
    if (existsSync(invocador)) cpSync(invocador, join(web, 'filtros', version, 'invocador'), {recursive: true});
  }

  const paquete = spawnSync(process.execPath, [join(pathfinder, 'tools/prepare.mjs')], {stdio: 'inherit'});
  if (paquete.status) throw new Error('PathFinder no se ha podido empaquetar.');
  cpSync(join(pathfinder, 'site'), join(web, 'pathfinder'), {recursive: true});

  const rotos = enlacesRotos(web);
  if (rotos.length) throw new Error('Web sin publicar:\n  ' + rotos.join('\n  '));
  return web;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const web = componer(fileURLToPath(new URL('..', import.meta.url)), {conPortal: process.argv.includes('--con-portal')});
  console.log('Web lista en ' + relative(process.cwd(), web) + ' · ' + readdirSync(web, {recursive: true, withFileTypes: true}).filter(f => f.isFile()).length + ' archivos');
}
