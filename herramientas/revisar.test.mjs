// Los datos de ejemplo se montan por trozos para que el propio control no los señale.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync, mkdirSync, readFileSync, writeFileSync, copyFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {revisarTexto, revisarArchivo, revisarPrograma, esPublico} from './revisar.mjs';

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

test('señala rutas escritas como en Git Bash o WSL, sin pasar por la carpeta de usuarios', () => {
  señala('cd /c' + '/proyectos/juego/carpeta && ls', 'ruta de un PC');
  señala('abre /mnt/d' + '/datos/partidas/a.txt', 'ruta de un PC');
});

test('señala rutas con la unidad en minúscula y barra normal', () => {
  señala('abre c:' + '/proyectos/juego/carpeta', 'ruta de un PC');
  señala('"d:' + '/datos/media/x.json"', 'ruta de un PC');
});

test('señala rutas de red, tal cual y con las barras dobladas', () => {
  señala('copia a ' + '\\\\SERVIDOR-CASA' + '\\compartido\\a.txt', 'ruta de un PC');
  señala(JSON.stringify('\\\\servidor' + '\\compartido'), 'ruta de un PC');
});

test('no toma por una ruta una expresión regular, un fragmento de código ni una dirección web', () => {
  deja('const r = a ? b:/abc/.test(c)');
  deja('const s = x ? y:/abc/i.test(z)');
  deja('const o = {a:/abc/g, b:/def/giu};');
  deja('s.replace(/a/g, "b").split("/")');
  deja('https://ejemplo.org/a/b/c y guias/a/b/c');
  deja(String.raw`"\\d\\w" y "\\\\?\\C:" y \\.\pipe\LOCAL\x y \\Users\\pepa`);
  deja(String.raw`"usa local\\cosa\ny sigue en la línea de abajo"`);
});

// En base64 la barra y el más son letras como las demás: una barra, una letra y otra barra salen solas cada pocos miles de caracteres
test('no toma por una ruta un trozo de un texto en base64', () => {
  deja('const fuente = "d09GMgABAAAAA+/c/Zm9v/YmFyAAAA+/mnt/d/Zm9v/YmFyAAAA";');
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

test('señala una credencial escrita sin comillas, como en un archivo de entorno', () => {
  señala('TOKEN' + '=abcdefghijklmnop1234', 'credencial');
  señala('GH_TOKEN' + ': a1B2c3D4e5F6g7H8i9J0', 'credencial');
  señala('https://ejemplo.org/x?api_key' + '=0a1b2c3d4e5f6a7b8c9d', 'credencial');
});

test('no toma por una credencial sin comillas un nombre largo del código', () => {
  deja('const secret=calculaLaSumaDeControl2(datos);');
  deja('token=siguienteTokenDeLaLista.valor4;');
  deja('password: ${{ secrets.CLAVE_DE_PRUEBA_2 }}');
  deja('tokens=tokens.filter(t => t.length > 16)');
  deja('secreto=abcdefghijklmnopqrstuvwxyz');
});

test('señala la cabecera de autorización con su credencial', () => {
  señala('Authorization: Bearer' + ' abcdefghijklmnopqrstuvwxyz012345', 'credencial');
  deja('Authorization: Bearer ${token}');
  deja('se manda como Bearer y el servidor la comprueba');
});

test('señala claves con guion bajo y direcciones de aviso con su clave', () => {
  señala('clave sk_' + 'live_' + 'a1B2'.repeat(8), 'credencial');
  señala('https://discord' + '.com/api/webhooks/123456789012345678/' + 'aB3_'.repeat(15), 'credencial');
  deja('https://discord.com/api/webhooks/ es la dirección de los avisos');
});

test('señala el usuario y el nombre del equipo como palabra entera', () => {
  señala('Probado en Marca ayer', 'nombre de este equipo o usuario', ['marca']);
  deja('una comarca del norte', ['marca']);
});

test('señala el usuario y el equipo aunque vayan pegados a un guion, un guion bajo o una cifra', () => {
  señala('carpeta marca_pc', 'nombre de este equipo o usuario', ['marca']);
  señala('equipo marca-2', 'nombre de este equipo o usuario', ['marca']);
  señala('copias/marca2/a.txt', 'nombre de este equipo o usuario', ['marca']);
  deja('una comarca del norte y un marcador', ['marca']);
});

test('señala el procesador y la gráfica de un PC', () => {
  señala('Probado en un Ryzen' + ' 7 5800X', 'detalle de un PC');
  señala('con una RTX' + ' 5070 y 32 GB', 'detalle de un PC');
  señala('Intel Core' + ' i7-12700K', 'detalle de un PC');
  deja('la ruta RX-7 y el nivel 5070 no dicen nada de un equipo');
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

// Lo que escribe PowerShell al redirigir a un archivo: dos bytes por letra
test('lee los archivos de texto de dos bytes por letra, con marca de orden o sin ella', () => {
  const texto = 'password' + ' = "' + 'correcto-caballo"\nen ' + C + '\\Users\\pepa\ncorreo pepa' + '@correo.es\n';
  const le = Buffer.from(texto, 'utf16le'), be = Buffer.from(le).swap16();
  const casos = {'con marca, bajo primero': Buffer.concat([Buffer.from([0xff, 0xfe]), le]), 'con marca, alto primero': Buffer.concat([Buffer.from([0xfe, 0xff]), be]), 'sin marca': le};
  for (const [caso, datos] of Object.entries(casos))
    assert.deepEqual(revisarArchivo('notas.txt', datos, []).map(h => h.regla), ['credencial', 'ruta de un PC', 'correo'], caso);
});

// Un archivo que no es texto puede empezar como una marca de orden o estar hecho de números pequeños de dos bytes
test('un binario que parece texto de dos bytes pasa también por la búsqueda de rutas', () => {
  const ruta = Buffer.from('en ' + C + '\\Users\\pepa\\juego');
  const casos = {'empieza como una marca de orden': Buffer.concat([Buffer.from([0xff, 0xfe, 0, 1, 2, 3]), ruta]),
    'números pequeños de dos bytes': Buffer.concat([Buffer.from(new Uint16Array(4000).fill(7).buffer), ruta])};
  for (const [caso, datos] of Object.entries(casos))
    assert.deepEqual(revisarArchivo('guias/datos/tabla.dat', datos, []).map(h => h.regla), ['ruta de un PC'], caso);
});

test('mira las imágenes incrustadas en una página igual que las sueltas', () => {
  const pagina = imagen => Buffer.from('<p>uno</p>\n<img src="data:image/jpeg;base64,' + imagen.toString('base64') + '">');
  assert.deepEqual(revisarArchivo('portal/pagina.html', pagina(jpeg(trozo(0xe0, 'JFIF\0'))), []), []);
  assert.deepEqual(revisarArchivo('portal/pagina.html', pagina(jpeg(trozo(0xe1, 'Exif\0\0'))), []), [{regla: 'imagen con metadatos', linea: 2, muestra: ''}]);
});

test('no busca texto dentro de una imagen incrustada: sus letras son bytes de la imagen', () => {
  // Seis bytes puestos al final para que, en base64, la imagen lleve escrito un modelo de gráfica
  const modelo = '+RTX' + '4070', cabecera = jpeg(trozo(0xe0, 'JFIF\0'));
  const imagen = Buffer.concat([cabecera, Buffer.alloc((3 - cabecera.length % 3) % 3), Buffer.from(modelo, 'base64')]);
  const pagina = 'const escena = "data:image/jpeg;base64,' + imagen.toString('base64') + '";';
  assert.ok(pagina.includes(modelo));
  assert.deepEqual(revisarArchivo('portal/js/escenas.js', Buffer.from(pagina), []), []);
  // Lo que dice ser una imagen y no lo es se sigue leyendo como texto
  const falsa = 'const escena = "data:image/png;base64,' + modelo.slice(1) + '";';
  assert.deepEqual(revisarArchivo('portal/js/escenas.js', Buffer.from(falsa), []).map(h => h.regla), ['detalle de un PC']);
});

// La credencial de contenido dice con qué programa se hizo o se entregó la imagen. Va en un trozo propio de cada formato
const SELLO = '\0jumb\0c2pa.claim.v2\0Claude provided this file at the request of a user\0Anthropic Files\x001.0.0';
const selladas = sello => ({webp: webp('C2PA', sello), png: png('caBX', sello), jpg: jpeg(trozo(0xeb, sello))});

test('admite la credencial de contenido de una imagen mientras no diga de quién es', () => {
  for (const [formato, datos] of Object.entries(selladas(SELLO)))
    assert.deepEqual(revisarArchivo('portal/img/a.' + formato, datos, ['marca']), [], formato);
});

test('señala la credencial de contenido que nombra a una persona, su correo o este equipo', () => {
  const casos = {autoria: SELLO + '\0stds.schema-org' + '.CreativeWork\0author', correo: SELLO + '\0pepa' + '@correo.es', equipo: SELLO + '\0hecho en MARCA\0'};
  for (const [caso, sello] of Object.entries(casos))
    for (const [formato, datos] of Object.entries(selladas(sello)))
      assert.deepEqual(revisarArchivo('portal/img/a.' + formato, datos, ['marca']).map(h => h.regla), ['imagen con metadatos'], caso + ' en ' + formato);
});

// Repositorio de usar y tirar con el control y su gancho puestos.
const control = fileURLToPath(new URL('./revisar.mjs', import.meta.url));
const gancho = fileURLToPath(new URL('../.githooks/pre-push', import.meta.url));
function repo(t, {publico = false} = {}) {
  const base = mkdtempSync(join(tmpdir(), 'revisar-')), dir = join(base, 'copia');
  t.after(() => rmSync(base, {recursive: true, force: true}));
  mkdirSync(join(dir, 'herramientas'), {recursive: true}); mkdirSync(join(dir, '.githooks'));
  const git = (...a) => spawnSync('git', ['-C', dir, ...a], {encoding: 'utf8'});
  git('init', '-q', '-b', 'main'); git('init', '-q', '--bare', join(base, 'remoto.git'));
  git('remote', 'add', 'origin', join(base, 'remoto.git'));
  git('config', 'user.name', 'Prueba'); git('config', 'user.email', 'prueba@users.noreply.github.com');
  git('config', 'core.hooksPath', '.githooks'); git('config', 'core.autocrlf', 'false');
  // Con «publico», el repositorio público de la prueba es la carpeta de aquí: en la copia del control se cambia esa sola línea
  const fuente = readFileSync(control, 'utf8'), linea = /^const PUBLICO = .*$/m;
  assert.match(fuente, linea);
  writeFileSync(join(dir, 'herramientas/revisar.mjs'), publico ? fuente.replace(linea, 'const PUBLICO = /remoto\\.git$/;') : fuente); copyFileSync(gancho, join(dir, '.githooks/pre-push'));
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

// Una copia de seguridad en un segundo remoto. Lo que ya está en el repositorio público no enseña nada nuevo al volver a subirlo
const segundoRemoto = (dir, git) => { git('init', '-q', '--bare', join(dir, '../respaldo.git')); git('remote', 'add', 'respaldo', join(dir, '../respaldo.git')); };
const sinGancho = (dir, git, ...a) => git('-c', 'core.hooksPath=' + join(dir, 'sin-ganchos'), ...a);

test('al subir a un segundo remoto no vuelve a revisar lo que ya está en el repositorio público', t => {
  const {dir, git, guarda} = repo(t, {publico: true});
  // Un dato viejo que el control de entonces no veía y que ya está publicado
  guarda('nota.md', 'en ' + C + '\\Users\\pepa', 'docs: primera nota');
  assert.equal(sinGancho(dir, git, 'push', '-q', 'origin', 'main').status, 0);
  guarda('nota.md', 'todo bien', 'docs: segunda nota');
  segundoRemoto(dir, git);
  const subida = git('push', 'respaldo', 'main');
  assert.equal(subida.status, 0, subida.stdout + subida.stderr);
  assert.match(git('ls-remote', 'respaldo', 'main').stdout, /refs\/heads\/main/);
});

test('lo que solo está en el segundo remoto se sigue revisando al subirlo a origin', t => {
  const {dir, git, guarda} = repo(t);
  guarda('nota.md', 'todo bien', 'docs: primera nota');
  assert.equal(git('push', '-q', 'origin', 'main').status, 0);
  segundoRemoto(dir, git);
  guarda('nota.md', 'en ' + C + '\\Users\\pepa', 'docs: segunda nota');
  assert.equal(sinGancho(dir, git, 'push', '-q', 'respaldo', 'main').status, 0);
  const subida = git('push', 'origin', 'main');
  assert.notEqual(subida.status, 0);
  assert.match(subida.stdout + subida.stderr, /ruta de un PC/);
});

// Una copia sacada del repositorio de respaldo llama origin a un repositorio privado: lo que hay en él no lo ha visto nadie
test('si origin no es el repositorio público, lo que hay en él se revisa al subirlo a otro remoto', t => {
  const {dir, git, guarda} = repo(t);
  guarda('nota.md', 'en ' + C + '\\Users\\pepa', 'docs: primera nota');
  assert.equal(sinGancho(dir, git, 'push', '-q', 'origin', 'main').status, 0);
  guarda('nota.md', 'todo bien', 'docs: segunda nota');
  segundoRemoto(dir, git);
  const subida = git('push', 'respaldo', 'main');
  assert.notEqual(subida.status, 0);
  assert.match(subida.stdout + subida.stderr, /ruta de un PC/);
  assert.equal(git('ls-remote', 'respaldo', 'main').stdout, '');
});

// Un remoto puede bajar del repositorio público y subir a otro sitio. Lo que se le sube no lo ha visto nadie
test('un remoto que baja del repositorio público y sube a otro sitio no cuenta como público', t => {
  const {dir, git, guarda} = repo(t);
  git('remote', 'set-url', 'origin', 'https://github.com/Ghenwy/aeon-poe2-atlas.git'); git('remote', 'set-url', '--push', 'origin', join(dir, '../remoto.git'));
  guarda('nota.md', 'en ' + C + '\\Users\\pepa', 'docs: primera nota');
  assert.equal(sinGancho(dir, git, 'push', '-q', 'origin', 'main').status, 0);
  guarda('nota.md', 'todo bien', 'docs: segunda nota');
  segundoRemoto(dir, git);
  const subida = git('push', 'respaldo', 'main');
  assert.notEqual(subida.status, 0);
  assert.match(subida.stdout + subida.stderr, /ruta de un PC/);
});

test('solo toma por público el repositorio de GitHub, con cualquiera de sus direcciones', () => {
  const si = ['https://github.com/Ghenwy/aeon-poe2-atlas.git', 'https://github.com/ghenwy/aeon-poe2-atlas', 'https://usuario:clave' + '@github.com/Ghenwy/aeon-poe2-atlas.git/', 'git' + '@github.com:Ghenwy/aeon-poe2-atlas.git', 'ssh://git' + '@github.com/Ghenwy/aeon-poe2-atlas.git'];
  const no = ['https://github.com/Ghenwy/aeon-poe2-respaldo.git', 'https://github.com/otra/aeon-poe2-atlas.git', 'https://ejemplo.org/github.com/Ghenwy/aeon-poe2-atlas.git', 'https://github.com.ejemplo.org/Ghenwy/aeon-poe2-atlas.git', '/copias/github.com/Ghenwy/aeon-poe2-atlas.git', 'https://github.com/Ghenwy/aeon-poe2-atlas.git.otro', 'http://github.com/Ghenwy/aeon-poe2-atlas.git'];
  for (const d of si) assert.equal(esPublico(d), true, d);
  for (const d of no) assert.equal(esPublico(d), false, d);
});
