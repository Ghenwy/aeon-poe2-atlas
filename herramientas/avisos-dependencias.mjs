// Pregunta a OSV, la base pública de avisos que incluye RustSec, por cada componente de un Cargo.lock. Sin dependencias.
//   node herramientas/avisos-dependencias.mjs pathfinder/desktop/Cargo.lock [metadatos.json]
// metadatos.json es la salida de «cargo metadata --filter-platform x86_64-pc-windows-msvc»: dice qué se compila para Windows,
// que es para lo único que se reparte el programa. Sin él cuentan todos los componentes.
// Sale con error si alguno de esos tiene un fallo de seguridad. A OSV solo le llegan nombres y versiones, que ya son públicos.
import {readFileSync, realpathSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const OSV = 'https://api.osv.dev/v1';

export const paquetes = lock => [...lock.matchAll(/\[\[package\]\]\r?\nname = "([^"]+)"\r?\nversion = "([^"]+)"\r?\nsource = "registry\+/g)].map(([, name, version]) => ({name, version}));

// En «resolve» solo queda lo que se compila para la plataforma pedida. «packages» los trae siempre todos
export function deWindows(metadatos) {
  const {packages, resolve} = JSON.parse(metadatos), compilados = new Set(resolve.nodes.map(n => n.id));
  return new Set(packages.filter(p => compilados.has(p.id)).map(p => p.name + ' ' + p.version));
}

export async function consulta(lista, pide = fetch) {
  const lote = await pide(OSV + '/querybatch', {method: 'POST', headers: {'content-type': 'application/json'},
    body: JSON.stringify({queries: lista.map(({name, version}) => ({package: {name, ecosystem: 'crates.io'}, version}))})});
  if (!lote.ok) throw new Error('OSV contestó ' + lote.status + ': no se sabe si hay avisos');
  const avisos = [];
  for (const [i, {vulns = []}] of (await lote.json()).results.entries())
    for (const {id} of vulns) {
      const ficha = await (await pide(OSV + '/vulns/' + id)).json();
      // RustSec marca así lo que no es un fallo: un componente abandonado o un aviso sin riesgo conocido
      avisos.push({...lista[i], id, resumen: ficha.summary ?? '', informativo: ficha.affected?.[0]?.database_specific?.informational ?? null});
    }
  return avisos;
}

export function informe(lista, avisos, windows) {
  const linea = a => '  ' + [a.name + ' ' + a.version, a.id, a.informativo, a.resumen].filter(Boolean).join(' · ');
  const aqui = avisos.filter(a => !windows || windows.has(a.name + ' ' + a.version));
  const fallos = aqui.filter(a => !a.informativo), otros = aqui.filter(a => a.informativo), fuera = avisos.filter(a => !aqui.includes(a));
  const parte = (titulo, grupo) => grupo.length && titulo + ':\n' + grupo.map(linea).join('\n');
  return {codigo: fallos.length ? 1 : 0, texto: [
    `${lista.length} componentes consultados. ${fallos.length} con fallos de seguridad que afecten a Windows.`,
    parte('Fallos de seguridad', fallos), parte('Avisos que no son fallos de seguridad', otros), parte('No se compilan para Windows', fuera),
  ].filter(Boolean).join('\n')};
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [lock, metadatos] = process.argv.slice(2), lista = paquetes(readFileSync(lock, 'utf8'));
  const r = informe(lista, await consulta(lista), metadatos ? deWindows(readFileSync(metadatos, 'utf8')) : null);
  console.log(r.texto);
  process.exitCode = r.codigo;
}
