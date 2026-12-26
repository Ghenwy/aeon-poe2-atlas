// Busca credenciales, rutas de un PC y datos personales antes de publicar. Sin dependencias.
//   node herramientas/revisar.mjs                    lo que hay ahora en la carpeta y no está ignorado
//   node herramientas/revisar.mjs --historial [rango] cada commit: mensaje, autor y archivos
//   node herramientas/revisar.mjs --carpeta _web      una carpeta ya preparada para publicar
//   node herramientas/revisar.mjs --programa a.exe    un ejecutable antes de repartirlo
// El gancho .githooks/pre-push lo llama solo en cada subida. Política completa en docs/privacidad.md.
import {spawnSync} from 'node:child_process';
import {readFileSync, readdirSync, realpathSync} from 'node:fs';
import {hostname, userInfo} from 'node:os';
import {basename, join, relative} from 'node:path';
import {fileURLToPath} from 'node:url';

const RUTA_USUARIO = /[A-Za-z]:(?:\\\\|[\\/])Users(?:\\\\|[\\/])[\p{L}\p{N}_-][^\s"'`<>|*?]*/giu;
const RUTA_WINDOWS = /(?<![\p{L}\p{N}_\\])(?:[A-Za-z]:(?:\\\\|\\)|[A-Z]:\/)(?!(?:Program Files|ProgramData|Windows|Users)(?![\p{L}\p{N}_]))[\p{L}\p{N}_.][^\s"'`<>|*?]*/gu;
const RUTA_UNIX = /(?<![\p{L}\p{N}_.~-])\/(?:home|Users|(?:mnt\/)?[a-z]\/Users)\/(?![<%$.…])[\p{L}\p{N}_.-]+/gu;
const RUTA_EN_BINARIO = /[A-Za-z]:[\\/]Users[\\/][\w.-]+/g;
const RUTA_EN_PROGRAMA = /(?<![A-Za-z0-9])[A-Za-z]:[\\/](?:[\w. -]+[\\/]){2,}[\w. -]+/g; // dos carpetas: con menos saltan bytes sueltos
const CORREO_PUBLICO = /^(?:noreply@(?:github|anthropic)\.com|git@github\.com|.+@users\.noreply\.github\.com|.+@example\.(?:com|org|net))$/i;
const ip = m => m.split('.').every(n => +n < 256) && !/^(?:127\.|0\.0\.0\.0)/.test(m);

// Cada coincidencia se tacha antes de probar la regla siguiente, así un dato se cuenta una vez.
const REGLAS = [
  ['credencial', /(?<!\w)(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_\w{40,}|glpat-[\w-]{20,}|npm_[A-Za-z0-9]{36}|sk-(?:ant-|proj-)?[\w-]{20,}|AKIA[0-9A-Z]{16}|AIza[\w-]{35}|xox[abposr]-[\w-]{10,}|eyJ[\w-]{10,}\.eyJ[\w-]{10,}\.[\w-]{10,})/g],
  ['credencial', /-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----/g],
  ['credencial', /POESESSID\W{1,4}[0-9a-f]{32}/gi], // sesión de pathofexile.com: da acceso a la cuenta
  ['credencial', /https?:\/\/[^\s/:@"'`]+:[^\s/@"'`]+@[\w.-]+/g],
  ['credencial', /(?<![\p{L}\p{N}])(?:password|passwd|contraseña|secret|token|api[_-]?key|client[_-]?secret)["']?\s*[:=]\s*["'`][^"'`\s]{8,}["'`]/giu],
  ['ruta de un PC', RUTA_USUARIO],
  ['ruta de un PC', RUTA_WINDOWS],
  ['ruta de un PC', RUTA_UNIX],
  // Sin pedir la fecha: dentro de una prueba la línea va a trozos, y la cabecera sigue siendo la de una partida real
  ['registro del juego', /(?<!\w)\d{5,} [0-9a-f]{6,} \[\S+ Client \d{3,}\]|(?<!\w)with seed \d{6,}/g],
  ['correo', /[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[A-Za-z]{2,}(?![\w(])/g, m => !CORREO_PUBLICO.test(m)],
  ['identificador personal', /(?<!\d)7656119\d{10}(?!\d)|S-1-5-21(?:-\d+){3,}/g],
  ['identificador personal', /(?<![\p{L}\p{N}_#&/.-])\p{L}[\p{L}\p{N}_]{2,22}#\d{4}(?![\p{L}\p{N}])/gu],
  ['identificador personal', /(?<![\d.])\d{1,3}(?:\.\d{1,3}){3}(?![\d.])/g, ip],
];

const PRIVADO = /(?:^|\/)(?:local|captures|capturas|node_modules|target|dist|site|_web|__pycache__)\/|(?:^|\/)(?:Client[^/]*\.txt|\.env(?:\.[^/]*)?|id_(?:rsa|ed25519|ecdsa)[^/]*|Thumbs\.db|\.DS_Store|desktop\.ini)$|\.(?:exe|dll|pdb|msi|bundle|zip|7z|rar|sqlite\w*|db|log|pem|key|pfx|p12|kdbx|dmp|lnk)$/i;
const IMAGEN = /\.(?:jpe?g|png|webp|gif|avif|bmp|tiff?)$/i;
const CARPETAS_DE_IMAGEN = /^(?:pathfinder\/(?:assets|docs\/previews)|portal\/img|guias\/img|docs\/img)\//;

const escapa = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const palabra = n => new RegExp('(?<![\\p{L}\\p{N}_])' + escapa(n) + '(?![\\p{L}\\p{N}_])', 'giu');
const muestra = m => m.slice(0, 3) + '… (' + m.length + ' caracteres)';

export function revisarTexto(texto, identidad) {
  const reglas = [...REGLAS, ...identidad.filter(n => n.length > 3).map(n =>
    ['nombre de este equipo o usuario', palabra(n)])];
  const hallazgos = [];
  for (const [regla, patron, vale = () => true] of reglas)
    texto = texto.replace(patron, (m, ...resto) => {
      if (!vale(m)) return m;
      const posicion = resto.find(x => typeof x === 'number');
      hallazgos.push({regla, linea: texto.slice(0, posicion).split('\n').length, muestra: muestra(m)});
      return ' '.repeat(m.length);
    });
  return hallazgos;
}

// Bloques donde una cámara, un editor o un programa de render dejan fecha, lugar, usuario o ruta.
function metadatos(b) {
  if (b[0] === 0xff && b[1] === 0xd8) {
    for (let i = 2; i + 4 <= b.length && b[i] === 0xff && b[i + 1] !== 0xda; i += 2 + b.readUInt16BE(i + 2))
      if ([0xe1, 0xed, 0xfe].includes(b[i + 1])) return true;
  } else if (b.subarray(1, 4).toString('latin1') === 'PNG') {
    for (let i = 8; i + 8 <= b.length; i += 12 + b.readUInt32BE(i))
      if (/^(?:tEXt|iTXt|zTXt|eXIf)$/.test(b.toString('latin1', i + 4, i + 8))) return true;
  } else if (b.subarray(8, 12).toString('latin1') === 'WEBP') {
    for (let i = 12; i + 8 <= b.length;) {
      if (/^(?:EXIF|XMP )$/.test(b.toString('latin1', i, i + 4))) return true;
      const n = b.readUInt32LE(i + 4); i += 8 + n + n % 2;
    }
  }
  return false;
}

export function revisarArchivo(ruta, datos, identidad, {publicada = false} = {}) {
  const solo = regla => [{regla, linea: 0, muestra: ''}];
  if (PRIVADO.test(ruta)) return solo('archivo privado o generado');
  if (IMAGEN.test(ruta)) {
    if (!publicada && !CARPETAS_DE_IMAGEN.test(ruta)) return solo('imagen fuera de su carpeta');
    if (metadatos(datos)) return solo('imagen con metadatos');
  }
  if (datos.subarray(0, 8000).includes(0))
    return (datos.toString('latin1').match(RUTA_EN_BINARIO) ?? []).map(m => ({regla: 'ruta de un PC', linea: 0, muestra: muestra(m)}));
  return revisarTexto(datos.toString('utf8'), identidad);
}

// Un compilador deja dentro del programa las carpetas donde trabajó, con el nombre de quien compila.
// Windows guarda parte de los textos en dos bytes por letra, y pueden empezar en posición impar.
export function revisarPrograma(datos, identidad) {
  const textos = [datos.toString('latin1'), datos.toString('utf16le'), datos.subarray(1).toString('utf16le')];
  const reglas = [['ruta de un PC', RUTA_EN_PROGRAMA], ...identidad.filter(n => n.length > 3).map(n => ['nombre de este equipo o usuario', palabra(n)])];
  return reglas.flatMap(([regla, patron]) => textos.flatMap(t => t.match(patron) ?? []).map(m => ({regla, linea: 0, muestra: muestra(m)})));
}

const git = (args, input) => {
  const r = spawnSync('git', args, {input, maxBuffer: 1 << 30});
  if (r.status) throw new Error('git ' + args[0] + ': ' + r.stderr);
  return r.stdout;
};

function revisarCopia(identidad) {
  const raiz = git(['rev-parse', '--show-toplevel']).toString().trim();
  const borrados = new Set(git(['-C', raiz, 'ls-files', '-z', '--deleted']).toString().split('\0'));
  const rutas = git(['-C', raiz, 'ls-files', '-z', '--cached', '--others', '--exclude-standard']).toString().split('\0').filter(r => r && !borrados.has(r));
  return {total: rutas.length + ' archivos', hallazgos: rutas.flatMap(ruta =>
    revisarArchivo(ruta, readFileSync(join(raiz, ruta)), identidad).map(h => ({...h, donde: ruta})))};
}

function revisarCarpeta(carpeta, identidad) {
  const archivos = readdirSync(carpeta, {recursive: true, withFileTypes: true}).filter(f => f.isFile()).map(f => join(f.parentPath, f.name));
  return {total: archivos.length + ' archivos', hallazgos: archivos.flatMap(a => {
    const ruta = relative(carpeta, a).replaceAll('\\', '/');
    return revisarArchivo(ruta, readFileSync(a), identidad, {publicada: true}).map(h => ({...h, donde: ruta}));
  })};
}

function revisarHistorial(rango, identidad) {
  const objetos = git(['rev-list', '--objects', ...rango]).toString().split('\n').filter(Boolean)
    .map(l => [l.slice(0, 40), l.slice(41)]);
  const rutas = new Map(objetos), hallazgos = [];
  let commits = 0;
  const b = objetos.length ? git(['cat-file', '--batch'], objetos.map(o => o[0]).join('\n') + '\n') : Buffer.alloc(0);
  for (let i = 0; i < b.length;) {
    const fin = b.indexOf(10, i), [id, tipo, n] = b.toString('latin1', i, fin).split(' ');
    const datos = b.subarray(fin + 1, fin + 1 + +n); i = fin + 2 + +n;
    if (tipo === 'commit') {
      commits++;
      const corte = datos.indexOf('\n\n'), firma = datos.toString('utf8', 0, corte);
      for (const [parte, texto] of [['autor', firma], ['mensaje', datos.toString('utf8', corte + 2)]])
        hallazgos.push(...revisarTexto(texto, identidad).map(h => ({...h, donde: parte + ' del commit ' + id.slice(0, 7)})));
    } else if (tipo === 'blob') {
      const encontrados = revisarArchivo(rutas.get(id), datos, identidad);
      if (!encontrados.length) continue;
      const commit = git(['log', '--format=%h', '--find-object=' + id, ...rango]).toString().trim().split('\n').pop();
      hallazgos.push(...encontrados.map(h => ({...h, donde: rutas.get(id), commit})));
    }
  }
  return {total: commits + ' commits', hallazgos, historial: true};
}

function principal([modo, ...resto]) {
  // En GitHub Actions el usuario y el equipo son los del servidor y no dicen nada de nadie.
  const identidad = process.env.CI ? [] : [userInfo().username, hostname()];
  let r;
  if (modo === '--carpeta') r = revisarCarpeta(resto[0], identidad);
  else if (modo === '--programa') r = {total: '1 programa', hallazgos: revisarPrograma(readFileSync(resto[0]), identidad).map(h => ({...h, donde: basename(resto[0])}))};
  else if (modo === '--historial') r = revisarHistorial(resto.length ? resto : ['HEAD'], identidad);
  else if (modo === '--pre-push') {
    const nuevos = readFileSync(0, 'utf8').split('\n').map(l => l.split(' ')[1]).filter(id => id && !/^0+$/.test(id));
    if (!nuevos.length) return 0;
    r = revisarHistorial([...nuevos, '--not', '--remotes=' + resto[0]], identidad);
  } else r = revisarCopia(identidad);

  if (!r.hallazgos.length) { console.log('Sin hallazgos en ' + r.total + '.'); return 0; }
  console.log('NO SUBIR. ' + r.hallazgos.length + ' hallazgos en ' + r.total + ':');
  for (const h of r.hallazgos)
    console.log('  ' + [h.regla, h.donde + (h.linea ? ':' + h.linea : ''), h.commit && 'commit ' + h.commit, h.muestra].filter(Boolean).join(' · '));
  console.log(r.historial
    ? 'Borrarlo en un commit nuevo no basta: hay que rehacer los commits indicados antes de subir. Ver docs/privacidad.md.'
    : 'Corrígelo antes de guardar el commit. Ver docs/privacidad.md.');
  return 1;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = principal(process.argv.slice(2));
