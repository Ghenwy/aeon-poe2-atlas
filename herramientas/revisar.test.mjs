// Los datos de ejemplo se montan por trozos para que el propio control no los señale.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync, mkdirSync, writeFileSync, copyFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {revisarTexto, revisarArchivo, revisarPrograma} from './revisar.mjs';

const C = 'C' + ':';
const reglas = (texto, identidad = []) => revisarTexto(texto, identidad).map(h => h.regla);
const señala = (texto, regla, identidad) => assert.deepEqual(reglas(texto, identidad), [regla], texto);
const deja = (texto, identidad) => assert.deepEqual(reglas(texto, identidad), [], texto);

test('señala rutas absolutas de un PC', () => {
  señala(C + '\\Users\\pepa\\Desktop\\nota.txt', 'ruta de un PC');
  señala(JSON.stringify(C + '\\Users\\pepa'), 'ruta de un PC');
  señala(JSON.stringify('uno\n' + C + '\\Users\\pepa'), 'ruta de un PC');
  señala('`' + C + '/projects/algo/`', 'ruta de un PC');
  señala('cd /home' + '/pepa/poe', 'ruta de un PC');
  señala('cd /c/Users' + '/pepa', 'ruta de un PC');
});

test('deja pasar rutas genéricas y direcciones web', () => {
  deja(C + '\\Users\\<usuario>\\Documents');
  deja('%USERPROFILE%\\Documents\\My Games');
  deja(C + '\\Program Files (x86)\\Steam');
  deja('https://ejemplo.org/home/pepa y https://github.com/Ghenwy/repo');
  deja('guias/herramientas/arbol.cjs');
  deja(String.raw`/^\d\d:\d\d \w+/`);
  deja('const r = a ? b:/x+/.test(c)');
});

test('señala correos salvo los públicos de servicio', () => {
  señala('escribe a pepa' + '@correo.es', 'correo');
  deja('Co-Authored-By: Claude <noreply@anthropic.com>');
  deja('74212524+Ghenwy@users.noreply.github.com');
  deja('hueso = G@Matrix.Rotation(0.3, 4, "X")');
});

test('señala credenciales', () => {
  señala('ghp_' + 'a1B2'.repeat(9), 'credencial');
  señala('sk-ant-' + 'a1B2'.repeat(9), 'credencial');
  señala('-----BEGIN RSA ' + 'PRIVATE KEY-----', 'credencial');
  señala('password' + ' = "' + 'correcto-caballo"', 'credencial');
  señala('POESESS' + 'ID=' + '0a1b2c3d'.repeat(4), 'credencial');
  señala('https://pepa:' + 'clave123' + '@servidor.es/x', 'credencial');
});

test('no confunde código normal con credenciales', () => {
  deja('const token=++epoch; if(token===epoch) return;');
  deja('GH_TOKEN: ${{ github.token }}');
  deja('password: process.env.CLAVE');
});

test('señala el usuario y el nombre del equipo como palabra entera', () => {
  señala('Probado en Marca ayer', 'nombre de este equipo o usuario', ['marca']);
  deja('una comarca del norte', ['marca']);
});

test('señala identificadores de jugador, de Windows y de red', () => {
  señala('7656119' + '8000000000', 'identificador personal');
  señala('S-1-5-21-' + '111-222-333-1001', 'identificador personal');
  señala('cuenta Pepa' + '#1234', 'identificador personal');
  señala('IP 95.' + '12.13.14', 'identificador personal');
  deja('SDK 10.0.26100.0, http://127.0.0.1:8080 y color #1234');
});

test('señala líneas reales de Client.txt y admite las ficticias de las pruebas', () => {
  señala('2026/12/24 10:49:06 10495' + '6093 cffb0716 [INFO Client 23708] : Pepa', 'registro del juego');
  // También a trozos, dentro del código de una prueba
  señala('`2026/12/26 ${hora} 1234567' + '89 0a1b2c3d [${nivel} Client 12345] ${texto}`', 'registro del juego');
  señala('Generating level 9 area "G1_2" with seed 1234' + '5678', 'registro del juego');
  deja('2026/12/15 12:00:00 123 abc [INFO Client 42] [SCENE] Set Source [Freythorn]');
  deja('`2026/12/26 ${hora} 98765 abc [${nivel} Client 777] ${texto}`');
  deja('Generating level 9 area "G1_2" with seed 54321');
});

test('da la línea y no repite el dato encontrado', () => {
  const secreto = 'ghp_' + 'a1B2'.repeat(9);
  const [h] = revisarTexto('uno\ndos ' + secreto, []);
  assert.equal(h.linea, 2);
  assert.ok(!JSON.stringify(h).includes(secreto));
});

test('señala dentro de un programa las carpetas y el nombre de quien lo compila', () => {
  const ve = (texto, codigo, identidad = []) => revisarPrograma(Buffer.from('\0\x01' + texto + '\0', codigo), identidad).map(h => h.regla);
  for (const codigo of ['latin1', 'utf16le']) {
    for (const ruta of ['\\juegos\\aeon\\registry\\src\\lib.rs', '\\juegos\\2\\a.rs', '/juegos/2/a.rs']) assert.deepEqual(ve(C + ruta, codigo), ['ruta de un PC'], codigo + ruta);
    assert.deepEqual(ve('hecho por Pepa', codigo, ['pepa']), ['nombre de este equipo o usuario'], codigo);
    assert.deepEqual(ve('cargo\\registry\\src\\lib.rs https://tauri.localhost/ q' + ':\\4', codigo, ['pepa']), [], codigo);
  }
  const impar = Buffer.concat([Buffer.from([7]), Buffer.from(C + '\\juegos\\aeon\\a.rs', 'utf16le')]);
  assert.equal(revisarPrograma(impar, []).length, 1);
});

test('señala archivos que nunca deben subirse', () => {
  for (const ruta of ['pathfinder/local/play/app.exe', 'Client.txt', 'a/.env', 'a/.env.local', 'x/captures/a.jpg', 'aeon.pdb', 'copia.bundle'])
    assert.equal(revisarArchivo(ruta, Buffer.from(''), [])[0]?.regla, 'archivo privado o generado', ruta);
  for (const ruta of ['filtros/1.0.1a/a.filter', '.github/workflows/desktop.yml', 'pathfinder/desktop/src/main.rs'])
    assert.deepEqual(revisarArchivo(ruta, Buffer.from(''), []), [], ruta);
});

const jpeg = (...trozos) => Buffer.concat([Buffer.from([0xff, 0xd8]), ...trozos, Buffer.from([0xff, 0xda])]);
const trozo = (marca, texto) => {
  const cuerpo = Buffer.from(texto, 'latin1'), cabeza = Buffer.from([0xff, marca, 0, 0]);
  cabeza.writeUInt16BE(cuerpo.length + 2, 2);
  return Buffer.concat([cabeza, cuerpo]);
};
const png = (tipo, texto) => {
  const n = Buffer.alloc(4); n.writeUInt32BE(texto.length);
  return Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), n, Buffer.from(tipo + texto), Buffer.alloc(4)]);
};
const webp = (tipo, texto) => {
  const n = Buffer.alloc(4); n.writeUInt32LE(texto.length);
  return Buffer.concat([Buffer.from('RIFF\0\0\0\0WEBP'), Buffer.from(tipo), n, Buffer.from(texto)]);
};

test('señala imágenes fuera de su carpeta y con metadatos', () => {
  assert.deepEqual(revisarArchivo('portal/img/a.jpg', jpeg(trozo(0xe0, 'JFIF\0')), []), []);
  assert.equal(revisarArchivo('guias/pantalla.png', png('IDAT', 'xxxx'), [])[0].regla, 'imagen fuera de su carpeta');
  assert.equal(revisarArchivo('portal/img/a.jpg', jpeg(trozo(0xe1, 'Exif\0\0')), [])[0].regla, 'imagen con metadatos');
  assert.equal(revisarArchivo('portal/img/a.png', png('tEXt', 'File\0escena'), [])[0].regla, 'imagen con metadatos');
  assert.equal(revisarArchivo('portal/img/a.webp', webp('EXIF', 'abcd'), [])[0].regla, 'imagen con metadatos');
});

// Repositorio de usar y tirar con el control y su gancho puestos.
const control = fileURLToPath(new URL('./revisar.mjs', import.meta.url));
const gancho = fileURLToPath(new URL('../.githooks/pre-push', import.meta.url));
function repo(t) {
  const base = mkdtempSync(join(tmpdir(), 'revisar-')), dir = join(base, 'copia');
  t.after(() => rmSync(base, {recursive: true, force: true}));
  mkdirSync(join(dir, 'herramientas'), {recursive: true}); mkdirSync(join(dir, '.githooks'));
  const git = (...a) => spawnSync('git', ['-C', dir, ...a], {encoding: 'utf8'});
  git('init', '-q', '-b', 'main'); git('init', '-q', '--bare', join(base, 'remoto.git'));
  git('remote', 'add', 'origin', join(base, 'remoto.git'));
  git('config', 'user.name', 'Prueba'); git('config', 'user.email', 'prueba@users.noreply.github.com');
  git('config', 'core.hooksPath', '.githooks'); git('config', 'core.autocrlf', 'false');
  copyFileSync(control, join(dir, 'herramientas/revisar.mjs')); copyFileSync(gancho, join(dir, '.githooks/pre-push'));
  const guarda = (nombre, texto, mensaje) => { writeFileSync(join(dir, nombre), texto); git('add', '-A'); git('update-index', '--chmod=+x', '.githooks/pre-push'); git('commit', '-q', '-m', mensaje); };
  const revisa = (...a) => spawnSync(process.execPath, [join(dir, 'herramientas/revisar.mjs'), ...a], {cwd: dir, encoding: 'utf8'});
  return {dir, git, guarda, revisa};
}

test('el historial guarda lo que un commit posterior borró', t => {
  const {guarda, revisa} = repo(t);
  guarda('nota.md', 'todo bien', 'docs: primera nota');
  guarda('nota.md', 'en ' + C + '\\Users\\pepa', 'docs: segunda nota');
  assert.equal(revisa().status, 1);
  guarda('nota.md', 'todo bien', 'docs: tercera nota');
  assert.equal(revisa().status, 0);
  const historial = revisa('--historial');
  assert.equal(historial.status, 1);
  assert.match(historial.stdout, /nota\.md:1/);
});

test('el historial mira también el mensaje y el correo del autor', t => {
  const {git, guarda, revisa} = repo(t);
  guarda('a.md', 'a', 'docs: visto en ' + C + '/projects/a');
  assert.match(revisa('--historial').stdout, /mensaje/);
  git('config', 'user.email', 'pepa' + '@correo.es');
  guarda('b.md', 'b', 'docs: b');
  assert.match(revisa('--historial').stdout, /correo/);
});

test('una subida con datos privados no llega al remoto', t => {
  const {git, guarda} = repo(t);
  guarda('nota.md', 'todo bien', 'docs: primera nota');
  assert.equal(git('push', '-q', 'origin', 'main').status, 0);
  const antes = git('ls-remote', 'origin', 'main').stdout;
  guarda('nota.md', 'en ' + C + '\\Users\\pepa', 'docs: segunda nota');
  const subida = git('push', 'origin', 'main');
  assert.notEqual(subida.status, 0);
  assert.match(subida.stdout + subida.stderr, /ruta de un PC/);
  assert.equal(git('ls-remote', 'origin', 'main').stdout, antes);
});
