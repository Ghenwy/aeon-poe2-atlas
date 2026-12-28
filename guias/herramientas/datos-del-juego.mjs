// Trae los datos del juego que no están en Git, cada uno de su revisión, y prepara las dos tablas que salen de ellos.
//   node guias/herramientas/datos-del-juego.mjs      los deja en guias/herramientas/datos/arbol y guias/herramientas/datos/pob
// Qué archivos son está en datos-del-juego.tsv. Cada uno se pide por la revisión entera y se comprueba con su huella de Git:
// lo que ya está bien no se vuelve a pedir. Los nombres en español no se traen: los que hacen falta están en Git, en datos/es.
import {createHash} from 'node:crypto';
import {existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {dirname, join} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url)), DATOS = join(AQUI, 'datos'), L = createRequire(import.meta.url)('./lua.cjs');
// Las mismas revisiones que cuenta guias/LEEME.md
export const FUENTES = {
  arbol: {repo: 'grindinggear/poe2-skilltree-export', rev: '1a72b08b75823aae3110523a81f164a99511e7e7'},
  pob: {repo: 'PathOfBuildingCommunity/PathOfBuilding-PoE2', rev: 'e149e23ace8f0af29a50b385d0703c28b3b74701'},
};
// Las dos tablas que se preparan: de qué archivos de Lua, en este orden, y cómo se llama la tabla dentro de ellos
const TABLAS = {'pob/skills.json': [['act_int', 'act_str', 'act_dex', 'sup_int', 'sup_str', 'sup_dex', 'other', 'minion'], 'skills'], 'pob/minions.json': [['Minions'], 'minions']};

// La huella que Git le da al contenido de un archivo
export const huella = bytes => createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');
export const lista = () => readFileSync(join(AQUI, 'datos-del-juego.tsv'), 'utf8').split('\n').filter(l => l && !l.startsWith('#'))
  .map(l => { const [destino, origen, de] = l.split('\t'); return {destino, fuente: destino.split('/')[0], origen, huella: de}; });

const bien = (carpeta, a) => existsSync(join(carpeta, a.destino)) && huella(readFileSync(join(carpeta, a.destino))) === a.huella;
const tabla = (carpeta, [archivos, nombre]) => JSON.stringify(Object.assign({}, ...archivos.map(f => L.all(readFileSync(join(carpeta, 'pob', f + '.lua'), 'utf8'), nombre))));

// Lo que no cuadra con la lista: lo que falta, lo que está cambiado y lo que sobra en las carpetas de las fuentes
export function comprueba(carpeta = DATOS, archivos = lista()) {
  const mal = archivos.filter(a => !bien(carpeta, a)).map(a => `${a.destino}: ${existsSync(join(carpeta, a.destino)) ? 'cambiado' : 'falta'}`), enteros = !mal.length;
  for (const [destino, receta] of Object.entries(TABLAS)) {
    if (!existsSync(join(carpeta, destino))) mal.push(`${destino}: falta`);
    else if (enteros && readFileSync(join(carpeta, destino), 'utf8') !== tabla(carpeta, receta)) mal.push(`${destino}: cambiado`);
  }
  const esperados = new Set([...archivos.map(a => a.destino), ...Object.keys(TABLAS)]);
  for (const fuente of new Set(archivos.map(a => a.fuente))) {
    if (!existsSync(join(carpeta, fuente))) continue;
    for (const x of readdirSync(join(carpeta, fuente), {recursive: true, withFileTypes: true})) {
      const suyo = join(x.parentPath, x.name).slice(carpeta.length + 1).replaceAll('\\', '/');
      if (x.isFile() && !esperados.has(suyo)) mal.push(`${suyo}: sobra`);
    }
  }
  return mal;
}

export async function trae({carpeta = DATOS, archivos = lista(), pide = fetch, avisa = console.log} = {}) {
  const faltan = archivos.filter(a => !bien(carpeta, a));
  for (const a of faltan) {
    const {repo, rev} = FUENTES[a.fuente], respuesta = await pide(`https://raw.githubusercontent.com/${repo}/${rev}/${a.origen}`);
    if (!respuesta.ok) throw new Error(`${a.destino}: el servidor responde ${respuesta.status}`);
    const bytes = Buffer.from(await respuesta.arrayBuffer());
    if (huella(bytes) !== a.huella) throw new Error(`${a.destino}: lo que llega no es lo de la lista`);
    mkdirSync(dirname(join(carpeta, a.destino)), {recursive: true});
    writeFileSync(join(carpeta, a.destino), bytes);
  }
  for (const [destino, receta] of Object.entries(TABLAS)) writeFileSync(join(carpeta, destino), tabla(carpeta, receta));
  avisa(`Datos del juego: ${archivos.length - faltan.length} archivos ya estaban, ${faltan.length} traídos, y las dos tablas preparadas.`);
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) await trae();
