// Comprueba el resumen de Client.txt que comparten las páginas: qué deja pasar, qué no y cómo se guarda.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import vm from 'node:vm';

const CODIGO = readFileSync(new URL('../js/resumen.js', import.meta.url), 'utf8');
// Cada prueba abre su propia página, con un almacén como el del navegador
function pagina({cabe = 5e6, roto = false} = {}) {
  const guardado = new Map(), localStorage = {
    getItem: k => { if (roto) throw Error('sin permiso'); return guardado.get(k) ?? null; },
    setItem: (k, v) => { if (roto || v.length > cabe) throw Error('QuotaExceededError'); guardado.set(k, v); },
    removeItem: k => { if (roto) throw Error('sin permiso'); guardado.delete(k); },
  };
  return {Resumen: vm.runInNewContext(CODIGO + ';Resumen', {localStorage, TextEncoder}), guardado};
}
const linea = (texto, hora = '10:00:00', nivel = 'INFO') => `2026/12/26 ${hora} 98765 abc [${nivel} Client 777] ${texto}\r\n`;
const entra = linea('Connected to par01.login.example.net in 12ms.'), zona = c => linea(`Generating level 9 area "${c}" with seed 54321`, '10:01:00', 'DEBUG'), sube = (quien, n, clase = 'Bruja') => linea(`: ${quien} (${clase}) es ahora nivel ${n}`, '10:02:00');
const pone = (id, que = 'allocated') => linea(`Successfully ${que} passive skill id: ${id}, name: Daño de Fulano`, '10:03:00');
const resume = (texto, {Resumen} = pagina()) => { const r = Resumen(); r.anota(texto); return r.texto(); };

test('se queda con lo que usan los lectores, escrito como lo escribe el juego', () => {
  const libro = ': Has recibido 2 puntos de habilidad pasiva de set de armas.', mision = ': Has recibido 2 puntos de habilidades pasivas.', ingles = ': You have received 2 Weapon Set Passive Skill Points.';
  const r = resume(entra + zona('G1_12') + sube('Zutano', 12) + pone('minion_offence12') + pone('attributes20-', 'unallocated') + linea(libro) + linea(mision) + linea(ingles) + linea('Achivement stored: FRGemSkull1') + entra + linea(': Mengano (Witch) is now level 7'));
  const [alguien, otro] = [...r.matchAll(/: ([0-9a-f]{16}) \(/g)].map(m => m[1]);
  assert.deepEqual(r.trimEnd().split('\n').map(l => l.replace(/^2026\/12\/26 10:0\d:00 \[INFO Client 1\] /, '')), [
    'Connected to .login.', 'Generating level 9 area "G1_12"', `: ${alguien} (Bruja) es ahora nivel 12`, 'Successfully allocated passive skill id: minion_offence12', 'Successfully unallocated passive skill id: attributes20-',
    libro, mision, ingles, 'Achivement stored: FRGemSkull1', 'Connected to .login.', `: ${otro} (Witch) is now level 7`]);
  assert.notEqual(alguien, otro);
});

test('en grupo, los niveles que guarda son los del personaje que ya conoce, suba quien suba primero', () => {
  const lineas = r => r.trimEnd().split('\n').map(l => l.replace(/^2026\/12\/26 10:0\d:00 \[INFO Client 1\] /, ''));
  const r = resume(entra + zona('G1_1') + sube('Zutano', 12) + entra + zona('G1_1') + zona('G1_12') + sube('Mengano', 40, 'Monje') + sube('Zutano', 13) + sube('Mengano', 41, 'Monje') + sube('Zutano', 14));
  const [zutano] = r.match(/[0-9a-f]{16}/);
  assert.deepEqual(lineas(r), ['Connected to .login.', 'Generating level 9 area "G1_1"', `: ${zutano} (Bruja) es ahora nivel 12`, 'Connected to .login.', 'Generating level 9 area "G1_1"', 'Generating level 9 area "G1_12"',
    `: ${zutano} (Bruja) es ahora nivel 13`, `: ${zutano} (Bruja) es ahora nivel 14`]);
  // Sin nadie conocido, del primero que sube, como hasta ahora: lo de quien va con él no se guarda
  const nuevos = resume(entra + zona('G1_1') + sube('Mengano', 40, 'Monje') + sube('Zutano', 2));
  assert.deepEqual(lineas(nuevos).slice(2), [': ' + nuevos.match(/[0-9a-f]{16}/)[0] + ' (Monje) es ahora nivel 40']);
});

test('el número de un nombre es el que ya usan la aplicación y PathFinder', () => {
  // Vectores publicados de FNV-1a, los mismos que comprueban pathfinder/src/journal.js y log.rs
  assert.match(resume(entra + sube('a', 2)), /: af63dc4c8601ec8c \(Bruja\)/);
  assert.match(resume(entra + sube('foobar', 2)), /: 85944171f73967e8 \(Bruja\)/);
});

test('nada de lo que escribe otro jugador pasa, aunque imite al juego', () => {
  const imita = ['Generating level 9 area "G5_1" with seed 3', ': Zutano (Bruja) es ahora nivel 90', ': Has recibido 2 puntos de habilidad pasiva de set de armas.', 'Achivement stored: FRGemSkull1', 'Successfully allocated passive skill id: spells18, name: X', 'Connected to par01.login.example.net in 1ms.', 'hola, ¿vendes el cetro?'];
  const quien = ['#Otro: ', '$Otro: ', '%Otro: ', '&Otro: ', '@From Otro: ', '@De Otro: ', '@Para Otro: ', 'Otro: ', '#<GREMIO> Otro: '];
  // También una línea entera, con su fecha y su cabecera, pegada en el chat
  assert.equal(resume(entra + quien.flatMap(q => [...imita, linea(imita[1]).trim()].map(t => linea(q + t))).join('')), '');
  // Sin la cabecera del juego, con otra o con algo detrás tampoco
  assert.equal(resume(imita.map(t => t + '\n').join('') + ['WARN', 'CRIT'].map(n => linea(imita[0], '10:00:00', n)).join('') + [imita[2] + ' hola', imita[3] + ' hola', imita[1] + ' hola', ': Zutano (Bruja (hola)) es ahora nivel 3', ': Zutano (compro cetro 50) es ahora nivel 3', 'Achivement stored: compro cetro'].map(t => linea(t)).join('')), '');
});

test('no lleva nombres, tampoco los de quien va contigo, ni el servidor ni la semilla', () => {
  const r = resume(entra + zona('G1_2') + sube('Zutano', 3) + sube('Amiguete', 40, 'Monje') + pone('spells18'));
  assert.equal(r.trimEnd().split('\n').length, 4);
  for (const no of ['Zutano', 'Amiguete', 'par01', 'example', '54321', 'Fulano', '98765', '777']) assert.ok(!r.includes(no), no);
});

test('da lo mismo por dónde se corte el archivo, y una última línea a medias no cuenta', () => {
  const texto = entra + zona('G1_1') + sube('Zutano', 2) + entra + zona('G1_2') + sube('Zutano', 3), entero = resume(texto);
  for (const corte of [1, 59, 170, 171, 260, texto.length - 1]) { const r = pagina().Resumen(); r.anota(texto.slice(0, corte)); r.anota(texto.slice(corte)); assert.equal(r.texto(), entero, `cortado en ${corte}`); }
  assert.equal(resume(texto + linea(': Zutano (Bruja) es ahora nivel 45').slice(0, -3)), entero);
});

test('una partida de la que no queda nada no ocupa', () => assert.equal(resume(entra + linea('hola') + entra + zona('G1_1')), resume(entra + zona('G1_1'))));

test('se guarda, lo lee otra página y se olvida', () => {
  const p = pagina(), r = p.Resumen(); r.anota(entra + zona('G1_1') + sube('Zutano', 2));
  const cuando = r.guarda(), leido = p.Resumen.lee();
  assert.match(cuando, /^\d{4}-\d\d-\d\dT/); assert.equal(leido.cuando, cuando); assert.equal(leido.texto, r.texto());
  assert.ok(![...p.guardado.values()].join().includes('Zutano'));
  p.Resumen.olvida(); assert.equal(p.Resumen.lee(), null); assert.equal(p.guardado.size, 0);
});

// Lo que saca PathFinder del texto: zonas, libros con su sitio, logros y la última zona de cada personaje
const Journal = createRequire(import.meta.url)('../../pathfinder/src/journal.js'), segunPathFinder = texto => { const j = Journal.open(); j.read(texto); return j.runs(); };
const libro = linea(': Has recibido 2 puntos de habilidad pasiva de set de armas.'), mision = linea(': Has recibido 2 puntos de habilidades pasivas.'), logro = c => linea(`Achivement stored: ${c}`);

test('de quien lleva años jugando no se pierde ni una pasiva ni un punto: sobran las zonas repetidas', () => {
  const mapas = i => Array.from({length: 60}, (_, k) => zona(`Map${(i + k) % 90}`) + zona('HideoutX')).join('');
  let todo = entra + zona('G1_1') + sube('Zutano', 2) + zona('G1_12') + libro + mision + logro('FRUno') + zona('G1_1') + pone('spells18') + entra + zona('G2_1') + sube('Mengana', 2, 'Druida') + pone('attributes3');
  for (let i = 0; i < 200; i++) todo += entra + mapas(i) + sube('Zutano', 60) + sube('Amiguete', 80, 'Monje') + sube('Zutano', 61) + (i % 50 ? '' : zona('G3_town') + libro);
  todo += entra + zona('G4_2') + pone('spells18', 'unallocated') + pone('spells19') + entra + zona('Map7') + sube('Zutano', 62) + zona('HideoutX');
  const p = pagina(), r = p.Resumen(); r.anota(todo); assert.ok(r.guarda()); const {texto, recortado} = p.Resumen.lee();
  assert.ok(todo.length > 1.45e6 && texto.length < 1e5, `${todo.length} y ${texto.length}`); assert.equal(recortado, false);
  assert.deepEqual(segunPathFinder(texto), segunPathFinder(todo)); assert.equal(segunPathFinder(texto).at(-1).points.length, 5);
  for (const l of ['passive skill id: spells18', 'unallocated passive skill id: spells18', 'passive skill id: spells19', 'passive skill id: attributes3', 'habilidades pasivas.']) assert.ok(texto.includes(l), l);
  assert.ok(!texto.includes(' 80\n'), 'las subidas de quien va contigo no hacen falta');
});

test('de un registro enorme guarda lo más reciente, por partidas enteras, y dice que falta algo', () => {
  const p = pagina(), r = p.Resumen(), partidas = 400, zonas = 60;
  for (let i = 0; i < partidas; i++) r.anota(entra + Array.from({length: zonas}, (_, k) => zona(`G${i}_${k}`)).join('') + sube('Zutano', 2));
  assert.ok(r.texto().length > 1.5e6); assert.ok(r.guarda());
  const {texto, recortado} = p.Resumen.lee(), veces = re => (texto.match(re) || []).length;
  assert.equal(recortado, true); assert.ok(texto.length <= 1e6 && texto.length > 9e5, `${texto.length}`); assert.match(texto, /^\S+ \S+ \[INFO Client 1\] Connected to \.login\.\n/);
  assert.ok(texto.includes(`"G${partidas - 1}_${zonas - 1}"`) && !texto.includes('"G0_0"')); assert.equal(veces(/ area "/g), veces(/ login\.|\.login\./g) * zonas);
});

test('si no cabe, no se puede guardar o no hay nada, sigue sin error', () => {
  for (const p of [pagina({cabe: 10}), pagina({roto: true})]) { const r = p.Resumen(); r.anota(entra + zona('G1_1')); assert.equal(r.guarda(), null); assert.equal(p.Resumen.lee(), null); p.Resumen.olvida(); }
  // Elegir otro archivo por error no borra lo que ya había
  const p = pagina(), bien = p.Resumen(); bien.anota(entra + zona('G1_1')); bien.guarda();
  const mal = p.Resumen(); mal.anota('esto no es un registro\n'); assert.equal(mal.guarda(), null); assert.ok(p.Resumen.lee());
  for (const basura of ['', 'nada', '{}', 'null', '[]', '{"texto":3}']) { const q = pagina(); q.guardado.set([...p.guardado.keys()][0], basura); assert.equal(q.Resumen.lee(), null, basura); }
});

test('no sabe enviar nada fuera', () => assert.doesNotMatch(CODIGO, /\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|https?:\/\//));
