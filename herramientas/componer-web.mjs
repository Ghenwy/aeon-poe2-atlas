// Reúne en _web/ lo que se publica: el portal en la raíz, PathFinder en pathfinder/, las guías en guias/, el optimizador en optimizador/ y los filtros en filtros/.
//   node herramientas/componer-web.mjs
// Cada pieza enlaza a las demás por su carpeta del repositorio, así todo se puede abrir con doble clic. Aquí se quita portal/ de esos enlaces.
import {spawnSync} from 'node:child_process';
import {cpSync, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, writeFileSync} from 'node:fs';
import {dirname, join, relative} from 'node:path';
import {fileURLToPath} from 'node:url';

// Están en el repositorio, pero no en la web. Las tres primeras guías se escribieron para una partida concreta, y la del Duelista de sangrado ni siquiera es de invocaciones.
const FUERA_DE_LA_WEB = ['herramientas', 'PoE 2 - Duelista de sangrado - Mapa de pasivas.html', 'PoE 2 - Bruja invocadora - Legion de fuego.html', 'PoE 2 - Bruja invocadora - Nivel 50.html'];

// Clases que tuvieron página y se retiraron hasta estudiarlas. Quien llegue con un enlace antiguo va al índice.
const RETIRADAS = ['monje', 'druida', 'exploradora', 'hechicera', 'mercenario', 'sombra'];
const REDIRIGE = '<!DOCTYPE html>\n<html lang="es"><head><meta charset="utf-8"><title>Clase sin guía</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=../index.html"></head>\n<body><p>Esta clase no tiene guía ahora mismo. <a href="../index.html">Ver las que hay</a></p><p>En desarrollo. Este producto no está afiliado a Grinding Gear Games ni cuenta con su respaldo.</p></body></html>\n';

function copiar(origen, destino, [busca, pone]) {
  cpSync(origen, destino, {recursive: true});
  const archivos = statSync(destino).isDirectory() ? readdirSync(destino, {recursive: true, withFileTypes: true}).filter(f => f.isFile()).map(f => join(f.parentPath, f.name)) : [destino];
  for (const archivo of archivos.filter(a => /\.(?:html|css|js)$/.test(a))) {
    const antes = readFileSync(archivo, 'utf8'), texto = antes.replaceAll(busca, pone);
    if (texto !== antes) writeFileSync(archivo, texto);
  }
}
const DESDE_EL_PORTAL = [/\.\.\/(?=(?:guias|optimizador|pathfinder|filtros)\/)/g, ''], HACIA_EL_PORTAL = ['../portal/', '../'];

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

// El icono de la pestaña y lo que enseñan Discord, Reddit o WhatsApp al pegar un enlace. Esos servicios piden direcciones completas.
// Cada página lleva la tarjeta que se llama como ella, o la de la portada si no tiene. Las hace portal/herramientas/tarjetas.py.
const PUBLICADA_EN = 'https://ghenwy.github.io/aeon-poe2-atlas/';
// Las letras que salen en todas las páginas se piden a la vez que los estilos. Si no, llegan con la página ya dibujada y mueven lo que estás leyendo
const LETRAS = ['grenze-gotisch', 'grenze-400-normal', 'grenze-600-normal'];
function presentar(web) {
  const tarjetas = join(web, 'img/tarjetas');
  if (!existsSync(tarjetas)) return;
  for (const f of readdirSync(web, {recursive: true, withFileTypes: true})) {
    if (!f.isFile() || !f.name.endsWith('.html') || f.name === '404.html') continue;
    const archivo = join(f.parentPath, f.name), texto = readFileSync(archivo, 'utf8'), titulo = texto.match(/<title>([^<]*)<\/title>/)?.[1];
    if (!titulo || texto.includes('http-equiv="refresh"')) continue;
    const ruta = relative(web, archivo).replaceAll('\\', '/'), raiz = '../'.repeat(ruta.split('/').length - 1);
    const nombre = f.name === 'index.html' ? ruta.split('/').at(-2) : f.name.slice(0, -5), tarjeta = existsSync(join(tarjetas, nombre + '.jpg')) ? nombre : 'portada';
    const datos = {type: 'website', site_name: 'AEON PoE2', locale: 'es_ES', title: titulo.replaceAll('"', '&quot;'), description: texto.match(/<meta name="description" content="([^"]*)"/)?.[1],
      url: PUBLICADA_EN + encodeURI(ruta.replace(/(^|\/)index\.html$/, '$1')), image: PUBLICADA_EN + 'img/tarjetas/' + tarjeta + '.jpg', 'image:width': 1200, 'image:height': 630};
    const etiquetas = '<link rel="icon" href="' + raiz + 'img/icono.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="' + raiz + 'img/icono.png"><meta name="theme-color" content="#080c0c"><meta name="twitter:card" content="summary_large_image">'
      + Object.entries(datos).filter(([, valor]) => valor).map(([clave, valor]) => '<meta property="og:' + clave + '" content="' + valor + '">').join('');
    const letras = texto.includes('css/aeon.css') ? LETRAS.map(f => '<link rel="preload" href="' + raiz + 'fonts/' + f + '.woff2" as="font" type="font/woff2" crossorigin>').join('') : '';
    writeFileSync(archivo, texto.replace('</title>', () => '</title>' + letras + etiquetas));
  }
}

export function componer(raiz) {
  const web = join(raiz, '_web'), portal = join(raiz, 'portal'), guias = join(raiz, 'guias'), optimizador = join(raiz, 'optimizador'), pathfinder = join(raiz, 'pathfinder'), filtros = join(raiz, 'filtros');
  rmSync(web, {recursive: true, force: true});
  mkdirSync(join(web, 'guias'), {recursive: true});
  writeFileSync(join(web, '.nojekyll'), '');

  for (const nombre of readdirSync(portal))
    if (nombre.endsWith('.html') || ['css', 'js', 'fonts', 'img'].includes(nombre)) copiar(join(portal, nombre), join(web, nombre), DESDE_EL_PORTAL);

  for (const nombre of readdirSync(guias))
    if (!FUERA_DE_LA_WEB.includes(nombre) && !nombre.endsWith('.md')) copiar(join(guias, nombre), join(web, 'guias', nombre), HACIA_EL_PORTAL);
  for (const nombre of existsSync(optimizador) ? ['index.html', 'css', 'js', 'datos'] : []) copiar(join(optimizador, nombre), join(web, 'optimizador', nombre), HACIA_EL_PORTAL);
  for (const clase of RETIRADAS) {
    const pagina = join(web, 'guias/clases', clase + '.html');
    if (!existsSync(pagina)) writeFileSync(pagina, REDIRIGE);
  }

  for (const version of existsSync(filtros) ? readdirSync(filtros) : []) {
    const invocador = join(filtros, version, 'invocador');
    if (existsSync(invocador)) cpSync(invocador, join(web, 'filtros', version, 'invocador'), {recursive: true});
  }

  const paquete = spawnSync(process.execPath, [join(pathfinder, 'tools/prepare.mjs')], {stdio: 'inherit'});
  if (paquete.status) throw new Error('PathFinder no se ha podido empaquetar.');
  // PathFinder lleva dentro su copia de lo común, para abrirse solo. En la web usa la de la raíz: así no se descarga dos veces.
  copiar(join(pathfinder, 'site'), join(web, 'pathfinder'), HACIA_EL_PORTAL);
  rmSync(join(web, 'pathfinder/portal'), {recursive: true, force: true});
  for (const nombre of readdirSync(join(web, 'pathfinder'), {recursive: true}).filter(f => /\.(?:html|css)$/.test(f))) {
    const archivo = join(web, 'pathfinder', nombre), subir = nombre.startsWith('src') ? '../../' : '../';
    writeFileSync(archivo, readFileSync(archivo, 'utf8').replace(/(["'(])(?:\.\.\/|portal\/)(css|js|img)\//g, (_, antes, carpeta) => antes + subir + carpeta + '/'));
  }

  presentar(web);
  const rotos = enlacesRotos(web);
  if (rotos.length) throw new Error('Web sin publicar:\n  ' + rotos.join('\n  '));
  return web;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const web = componer(fileURLToPath(new URL('..', import.meta.url)));
  console.log('Web lista en ' + relative(process.cwd(), web) + ' · ' + readdirSync(web, {recursive: true, withFileTypes: true}).filter(f => f.isFile()).length + ' archivos');
}
