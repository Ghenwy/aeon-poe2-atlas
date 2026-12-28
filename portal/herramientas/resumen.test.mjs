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
// Lo que saca PathFinder del texto: zonas, libros con su sitio, logros y la última zona de cada personaje
const Journal = createRequire(import.meta.url)('../../pathfinder/src/journal.js'), segunPathFinder = texto => { const j = Journal.open(); j.read(texto); return j.runs(); };

test('se queda con lo que usan los lectores, escrito como lo escribe el juego', () => {
  const libro = ': Has recibido 2 puntos de habilidad pasiva de set de armas.', mision = ': Has recibido 2 puntos de habilidades pasivas.', ingles = ': You have received 2 Weapon Set Passive Skill Points.';
  const r = resume(entra + zona('G1_12') + sube('Zutano', 12) + pone('minion_offence12') + pone('attributes20-', 'unallocated') + linea(libro) + linea(mision) + linea(ingles) + linea('Achivement stored: FRGemSkull1') + entra + linea(': Mengano (Witch) is now level 7'));
  const [alguien, otro] = [...r.matchAll(/: ([0-9a-f]{16}) \(/g)].map(m => m[1]);
  assert.deepEqual(r.trimEnd().split('\n').map(l => l.replace(/^2026\/12\/26 10:0\d:00 \[INFO Client 1\] /, '')), [
    'Connected to .login.', 'Generating level 9 area "G1_12"', `: ${alguien} (Bruja) es ahora nivel 12`, 'Successfully allocated passive skill id: minion_offence12', 'Successfully unallocated passive skill id: attributes20-',
    libro, mision, ingles, 'Achivement stored: FRGemSkull1', 'Connected to .login.', `: ${otro} (Witch) is now level 7`]);
  assert.notEqual(alguien, otro);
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

test('un aviso de puntos se reconoce igual que en el programa: una cifra del 1 al 9', () => {
  const mision = n => linea(`: Has recibido ${n} puntos de habilidades pasivas.`), armas = n => linea(`: You have received ${n} Weapon Set Passive Skill Points.`);
  for (const n of ['1', '2', '9']) { assert.ok(resume(entra + mision(n)).includes(` ${n} puntos`), n); assert.ok(resume(entra + armas(n)).includes(` ${n} Weapon`), n); }
  for (const n of ['0', '10', '05', '+', '']) { assert.equal(resume(entra + mision(n)), '', n); assert.equal(resume(entra + armas(n)), '', n); }
});

test('no lleva nombres, tampoco los de quien va contigo, ni el servidor ni la semilla', () => {
  const r = resume(entra + zona('G1_1') + sube('Zutano', 2) + sube('Amiguete', 40, 'Monje') + pone('spells18'));
  assert.equal(r.trimEnd().split('\n').length, 4);
  for (const no of ['Zutano', 'Amiguete', 'par01', 'example', '54321', 'Fulano', '98765', '777']) assert.ok(!r.includes(no), no);
});

test('da lo mismo por dónde se corte el archivo, y una última línea a medias no cuenta', () => {
  const texto = entra + zona('G1_1') + sube('Zutano', 2) + entra + zona('G1_2') + sube('Zutano', 3), entero = resume(texto);
  for (const corte of [1, 59, 170, 171, 260, texto.length - 1]) { const r = pagina().Resumen(); r.anota(texto.slice(0, corte)); r.anota(texto.slice(corte)); assert.equal(r.texto(), entero, `cortado en ${corte}`); }
  assert.equal(resume(texto + linea(': Zutano (Bruja) es ahora nivel 45').slice(0, -3)), entero);
  // Quien mira el resumen a medias y sigue leyendo acaba con lo mismo
  const r = pagina().Resumen(); r.anota(texto.slice(0, 171)); assert.notEqual(r.texto(), entero); r.anota(texto.slice(171)); assert.equal(r.texto(), entero);
});

test('de las zonas repetidas de una partida quedan la que había en cada aviso y la última, que son las que usa el lector', () => {
  // Vuelve a una zona ya pisada, recibe allí unos puntos y acaba en otra que también había pisado. La partida siguiente empieza donde acabó
  const vuelta = entra + zona('G1_1') + sube('Zutano', 2) + zona('G1_town') + zona('G1_5') + zona('G1_town') + linea(': Has recibido 2 puntos de habilidad pasiva de set de armas.') + zona('G1_5');
  const sigue = entra + zona('G1_5') + zona('G1_7') + linea('Achivement stored: FRUno') + entra;
  const lee = texto => { const j = Journal.open(); j.read(texto); return j.runs().map(({points, last, feats, now}) => ({points, last, feats, now})); };
  assert.deepEqual(lee(resume(vuelta + sigue)), [{points: ['G1_town'], last: 'G1_7', feats: ['FRUno@G1_7'], now: true}]);
});

test('una partida de la que no queda nada no ocupa', () => assert.equal(resume(entra + linea('hola') + entra + zona('G1_1')), resume(entra + zona('G1_1'))));

test('se guarda, lo lee otra página y se olvida', () => {
  const p = pagina(), r = p.Resumen(); r.anota(entra + zona('G1_1') + sube('Zutano', 2));
  const cuando = r.guarda(), leido = p.Resumen.lee();
  assert.match(cuando, /^\d{4}-\d\d-\d\dT/); assert.equal(leido.cuando, cuando); assert.equal(leido.texto, r.texto());
  assert.ok(![...p.guardado.values()].join().includes('Zutano'));
  p.Resumen.olvida(); assert.equal(p.Resumen.lee(), null); assert.equal(p.guardado.size, 0);
});

const libro = linea(': Has recibido 2 puntos de habilidad pasiva de set de armas.'), mision = linea(': Has recibido 2 puntos de habilidades pasivas.'), logro = c => linea(`Achivement stored: ${c}`);

/* Partidas inventadas para jugar en grupo: dónde empieza y dónde acaba y lo que pasa, en orden: quién sube y a qué nivel, o una línea tal cual.
   Al final, lo que hace el jugador con sus pasivas: los puntos de misión que recibe, las que devuelve y las que pone, cada una distinta.
   El juego nombra a todo el que sube cerca, y nunca dice cuál de ellos es el jugador */
const YO = 'Zutano', OTRO = 'Mengana', AMIGO = 'Amiguete', AJENOS = [AMIGO, 'Fulanito', 'Perengano'];
const partida = (de, a, pasos, {pasivas = 0, devueltas = 0, libros = 0} = {}) => entra + zona(de) + pasos.map(p => typeof p === 'string' ? p : sube(...p)).join('') + mision.repeat(libros)
  + pone('spells19', 'unallocated').repeat(devueltas) + Array.from({length: pasivas}, (_, i) => pone(`spells${20 + i}`)).join('') + zona(a);
// De quién dice PathFinder que es la última partida, con el resumen de las que van hasta ella
const dueños = partidas => partidas.map((_, i) => { const ahora = segunPathFinder(resume(partidas.slice(0, i + 1).join(''))).find(r => r.now); return ahora ? [YO, OTRO, ...AJENOS].find(n => Journal.id(n) === ahora.id) : null; });
const empieza = partida('G1_1', 'G1_town', [[YO, 2], [YO, 3]], {pasivas: 2});
// Cada partida, con el personaje que tiene que salir. null: de nadie
const comprueba = casos => { for (const [caso, l] of Object.entries(casos)) assert.deepEqual(dueños(l.map(([texto]) => texto)), l.map(([, quien]) => quien), caso); };

test('jugando en grupo, cada partida es del personaje del jugador y no de quien sube con él', () => {
  const casos = {
    'solo': [[empieza, YO], [partida('G1_town', 'G1_5', [[YO, 4]], {pasivas: 1}), YO], [partida('G1_5', 'G1_town', []), YO]],
    'quien va con él sube antes': [[empieza, YO], [partida('G1_town', 'G1_5', [[AMIGO, 4], [YO, 4]], {pasivas: 1}), YO]],
    'solo sube el otro': [[empieza, YO], [partida('G1_town', 'G1_5', [[AMIGO, 2], [AMIGO, 3], [AMIGO, 4]]), YO]],
    'solo sube el otro, dos partidas seguidas': [[empieza, YO], [partida('G1_town', 'G1_5', [[AMIGO, 4]]), YO], [partida('G1_5', 'G1_town', [[AMIGO, 5]]), YO], [partida('G1_town', 'G2_1', [[YO, 4]], {pasivas: 1}), YO]],
    'dos amigos desde el primer día': [[partida('G1_1', 'G1_4', [[YO, 2], [YO, 3], [AMIGO, 4], [YO, 4]], {pasivas: 3}), YO], [partida('G1_4', 'G1_town', [[AMIGO, 5], [YO, 5]], {pasivas: 1}), YO],
      [partida('G1_town', 'G1_7', [[AMIGO, 6]]), YO], [partida('G1_7', 'G1_11', [[YO, 6]], {pasivas: 1}), YO]],
    'un personaje nuevo con el amigo de siempre': [[empieza, YO], [partida('G1_town', 'G1_5', [[AMIGO, 4], [YO, 4]], {pasivas: 1}), YO], [partida('G1_1', 'G1_town', [[OTRO, 2], [AMIGO, 3], [OTRO, 3]], {pasivas: 2}), OTRO],
      [partida('G1_town', 'G1_7', [[OTRO, 4]], {pasivas: 1}), OTRO]],
    // Solo subió el otro, y después el jugador empieza un personaje nuevo con él al lado
    'un personaje nuevo después de ayudar al amigo': [[empieza, YO], [partida('G1_town', 'G1_5', [[AMIGO, 30]]), YO], [partida('G1_1', 'G1_4', [[OTRO, 2], [AMIGO, 31], [OTRO, 3]], {pasivas: 2}), OTRO]],
    'un grupo de desconocidos': [[empieza, YO], [partida('G1_town', 'Map1', [['Fulanito', 70], ['Perengano', 72], ['Fulanito', 71]]), YO]],
    'solo sube el otro y el jugador gasta los puntos de un libro': [[empieza, YO], [partida('G1_town', 'G1_5', [[AMIGO, 4]], {pasivas: 2, libros: 1}), YO]],
    'solo sube el otro y el jugador cambia una pasiva por otra': [[empieza, YO], [partida('G1_town', 'G1_5', [[AMIGO, 4]], {pasivas: 1, devueltas: 1}), YO]],
    'un registro empezado a medias, en grupo': [[partida('G2_1', 'G2_town', [[AMIGO, 20], [YO, 22]], {pasivas: 1}), null], [partida('G2_town', 'G2_4', [[YO, 23]], {pasivas: 1}), YO]],
    'un registro empezado a medias, y luego solo sube el otro': [[partida('G2_1', 'G2_town', [[YO, 22]], {pasivas: 1}), YO], [partida('G2_town', 'G2_4', [[AMIGO, 20]]), null], [partida('G2_4', 'G2_7', [[YO, 23]], {pasivas: 1}), YO]],
  };
  comprueba(casos);
  // Y de quien va con él no queda ni el número
  for (const [caso, l] of Object.entries(casos)) { const r = resume(l.map(([texto]) => texto).join('')); for (const ajeno of AJENOS) assert.ok(!r.includes(Journal.id(ajeno)), `${caso}: ${ajeno}`); }
});

test('un personaje del jugador que el registro no ha visto nacer se reconoce por las pasivas que pone', () => comprueba({
  'creado en otro PC, aparece donde hay otro': [[empieza, YO], [partida('G1_town', 'G1_5', [[OTRO, 20], [OTRO, 21]], {pasivas: 2}), OTRO], [partida('G1_5', 'G1_7', [[OTRO, 22]], {pasivas: 1}), OTRO], [partida('G1_town', 'G1_2', [[YO, 4]], {pasivas: 1}), YO]],
  // Sin pasivas no se distingue de un acompañante: esa partida va al que estaba allí, y la siguiente ya sale bien
  'lo mismo, sin poner pasivas el primer día': [[empieza, YO], [partida('G1_town', 'G1_5', [[OTRO, 20]]), YO], [partida('G1_5', 'G1_7', [[OTRO, 21]], {pasivas: 1}), OTRO], [partida('G1_town', 'G1_2', [[YO, 4]], {pasivas: 1}), YO]],
  'probado un rato sin subir, y sigue otro día': [[empieza, YO], [partida('G1_1', 'G1_town', []), null], [partida('G1_town', 'G1_2', [[OTRO, 2]], {pasivas: 1}), OTRO]],
  'donde no hay ningún otro, basta con que suba': [[empieza, YO], [partida('G3_1', 'G3_2', [[OTRO, 40]]), OTRO]],
}));

test('lo que el registro no deja saber no es de nadie', () => comprueba({
  // Quien ya subió al lado de un personaje no pasa a ser otro personaje, ponga el jugador las pasivas que ponga
  'el acompañante sube solo, lejos de donde se quedó el personaje': [[empieza, YO], [partida('G1_town', 'G1_5', [[AMIGO, 4], [YO, 4]], {pasivas: 1}), YO], [partida('G3_1', 'G3_2', [[AMIGO, 5]], {pasivas: 1}), null]],
  'en la playa sube alguien que no empieza de cero, y allí se había quedado un personaje': [[partida('G1_1', 'G1_1', [[YO, 2]], {pasivas: 1}), YO], [partida('G1_1', 'G1_2', [[AMIGO, 30]]), null]],
  'suben dos personajes conocidos que se quedaron en el mismo sitio': [[empieza, YO], [partida('G1_1', 'G1_town', [[OTRO, 2]], {pasivas: 1}), OTRO], [partida('G1_town', 'G1_5', [[OTRO, 3], [YO, 4]], {pasivas: 1}), null]],
}));

test('si suben dos personajes conocidos, la partida es del que se había quedado allí', () => comprueba({
  'el otro sube antes': [[empieza, YO], [partida('G1_1', 'G1_4', [[OTRO, 2]], {pasivas: 1}), OTRO], [partida('G1_town', 'G1_5', [[OTRO, 3], [YO, 4]], {pasivas: 1}), YO]],
}));

// Las pasivas, una a una y en orden: lo que pone el jugador sale de sus subidas, de los puntos que recibe y de lo que devuelve
const pon = id => pone(id), devuelve = id => pone(id, 'unallocated');

test('dos amigos que empiezan a la vez en la playa: de nadie hasta que a uno le salen las cuentas, y entonces suya', () => {
  const playa = partida('G1_1', 'G1_2', [[AMIGO, 2], [YO, 2], pon('a')]), casos = {
    'el amigo llega antes al 2, y luego el jugador juega solo': [[playa, null], [partida('G1_2', 'G1_town', [[YO, 3], pon('b')]), YO], [partida('G1_town', 'G1_5', [[YO, 4], pon('c')]), YO]],
    'el amigo llega antes al 2, y siguen juntos': [[playa, null], [partida('G1_2', 'G1_town', [[AMIGO, 3], [YO, 3], pon('b')]), null], [partida('G1_town', 'G1_5', [[YO, 4], pon('c'), [AMIGO, 4]]), YO],
      [partida('G1_5', 'G1_7', [[AMIGO, 5], [YO, 5], pon('d')]), YO], [partida('G1_7', 'G1_11', [[AMIGO, 6]]), YO]],
    'el jugador llega antes al 2 y gasta el punto antes de que suba el amigo': [[partida('G1_1', 'G1_2', [[YO, 2], pon('a'), [AMIGO, 2]]), YO], [partida('G1_2', 'G1_town', [[AMIGO, 3]]), YO], [partida('G1_town', 'G1_5', [[AMIGO, 4], [YO, 3], pon('b')]), YO]],
    'el jugador llega antes al 2, pero gasta el punto cuando ya han subido los dos': [[partida('G1_1', 'G1_2', [[YO, 2], [AMIGO, 2], pon('a')]), null], [partida('G1_2', 'G1_town', [[YO, 3], pon('b')]), YO]],
    // Tampoco se queda el amigo con el sitio por subir él solo en la partida siguiente
    'tras una playa de nadie, el amigo sube solo': [[playa, null], [partida('G1_2', 'G1_town', [[AMIGO, 3]]), null], [partida('G1_town', 'G1_5', [[YO, 3], pon('b')]), YO]],
  };
  comprueba(casos);
  for (const [caso, l] of Object.entries(casos)) assert.ok(!resume(l.map(([texto]) => texto).join('')).includes(Journal.id(AMIGO)), caso);
});

test('un personaje que el registro no vio nacer sale por sus cuentas, aunque reciba puntos de misión o devuelva pasivas', () => comprueba({
  'tres días seguidos con puntos de misión': [[empieza, YO], [partida('G1_town', 'G1_5', [[OTRO, 20], mision, pon('a'), pon('b'), pon('c')]), OTRO],
    [partida('G1_5', 'G1_7', [mision, pon('d'), pon('e'), [OTRO, 21], pon('f')]), OTRO], [partida('G1_7', 'G1_11', [[OTRO, 22], pon('g'), mision, pon('h'), pon('i')]), OTRO]],
  'devuelve una pasiva y pone otras dos': [[empieza, YO], [partida('G1_town', 'G1_5', [[OTRO, 20], devuelve('v'), pon('a'), pon('b')]), OTRO]],
  // El juego repite líneas: la misma pasiva puesta dos veces seguidas es una
  'el juego repite la línea de una pasiva': [[empieza, YO], [partida('G1_town', 'G1_5', [[OTRO, 20], pon('a'), pon('a')]), OTRO]],
  'prueba una pasiva, la cancela y pone otra': [[empieza, YO], [partida('G1_town', 'G1_5', [[OTRO, 20], pon('a'), devuelve('a'), pon('b')]), OTRO]],
  // Las de ascendencia no gastan de estos puntos
  'asciende en la misma partida': [[empieza, YO], [partida('G1_town', 'G1_5', [[OTRO, 20], pon('a'), pon('AscendancyWitch1Small1'), pon('AscendancyWitch1Notable1')]), OTRO]],
}));

test('las cuentas no le dan la partida a quien sube al lado', () => comprueba({
  'el jugador gasta puntos de set de armas, que valen por dos': [[empieza, YO], [partida('G1_town', 'G1_5', [[AMIGO, 4], libro, pon('a'), pon('b'), pon('c')]), YO]],
  'el jugador asciende, y una pasiva de ascendencia puede regalar puntos': [[empieza, YO], [partida('G1_town', 'G1_5', [[AMIGO, 4], pon('AscendancyWitch2Notable1'), pon('a')]), YO]],
  'el jugador devuelve una pasiva, que el juego apunta dos veces, y gasta además dos puntos guardados': [[empieza, YO], [partida('G1_town', 'G1_5', [devuelve('v'), devuelve('v'), [AMIGO, 4], pon('a'), pon('b'), pon('c')]), YO]],
  // Quien ya subió al lado del jugador no sale ni cuando las cuentas le saldrían: el jugador gasta un punto guardado justo después
  'el acompañante de siempre sube y el jugador gasta un punto guardado': [[empieza, YO], [partida('G1_town', 'G1_5', [[AMIGO, 4], [YO, 4]], {pasivas: 1}), YO], [partida('G1_5', 'G1_7', [[AMIGO, 5], pon('a')]), YO]],
}));

test('lo que las cuentas no dejan saber va al que estaba allí o no es de nadie', () => comprueba({
  // Gasta también un punto que guardaba de antes: con una subida no salen dos pasivas
  'el personaje nuevo gasta un punto que guardaba': [[empieza, YO], [partida('G1_town', 'G1_5', [[OTRO, 20], pon('a'), pon('b')]), YO], [partida('G1_5', 'G1_7', [[OTRO, 21], pon('c')]), OTRO]],
  'en la playa suben dos que no empiezan de cero': [[partida('G1_1', 'G1_2', [[AMIGO, 30], [YO, 5]]), null]],
  'en la playa, donde se quedó un personaje y acabó una partida de nadie, sube alguien que no empieza de cero': [[partida('G1_1', 'G1_1', [[YO, 2]], {pasivas: 1}), YO], [partida('G1_1', 'G1_1', []), null], [partida('G1_1', 'G1_2', [[AMIGO, 30]]), null]],
}));

test('en cuanto el registro enseña un grupo, un nombre nuevo solo nace por sus cuentas o por llegar al nivel 2 en la playa', () => comprueba({
  'un registro empezado a medias, en grupo, y luego sube solo el amigo': [[partida('G2_1', 'G2_town', [[AMIGO, 20], [YO, 22]]), null], [partida('G2_town', 'G2_4', [[AMIGO, 21]]), null], [partida('G2_4', 'G2_7', [[YO, 23], pon('a')]), YO]],
  'después de un grupo, un personaje nuevo que empieza en la playa': [[empieza, YO], [partida('G1_town', 'Map1', [['Fulanito', 70], ['Perengano', 72]]), YO], [partida('G1_1', 'G1_2', [[OTRO, 2]]), OTRO]],
}));

test('a nadie se le apunta de acompañante por una suposición', () => comprueba({
  // El registro empieza a medias y el primero que sube es el amigo: se le toma por el jugador, y aun así el jugador sale en cuanto le salen las cuentas
  'el amigo sube antes de que el registro sepa nada': [[partida('G2_1', 'G2_town', [[AMIGO, 20]]), AMIGO], [partida('G2_town', 'G2_4', [[AMIGO, 21], [YO, 22], pon('a')]), AMIGO], [partida('G2_4', 'G2_7', [[YO, 23], pon('b')]), YO],
    [partida('G2_7', 'G2_9', [[AMIGO, 22], [YO, 24], pon('c')]), YO]],
}));

// De quién deja escrita cada partida el resumen del registro entero: el nombre cuyas subidas quedan en ella
const escritas = partidas => resume(partidas.join('')).split(/^.*Connected to \.login\.\n/m).slice(1).map(b => { const [n] = b.match(/(?<=: )[0-9a-f]{16}(?= \()/) ?? []; return n ? [YO, OTRO, ...AJENOS].find(q => Journal.id(q) === n) : null; });

test('cuando a un personaje le salen las cuentas en dos partidas, las de nadie en las que subía vuelven a ser suyas', () => {
  // Dos amigos empiezan a la vez y suben a la par, y el jugador gasta cada punto cuando ya han subido los dos. Luego juega solo
  const tarde = [partida('G1_1', 'G1_2', [[AMIGO, 2], [YO, 2], pon('a')]), partida('G1_2', 'G1_town', [[YO, 3], [AMIGO, 3], pon('b')])];
  const solo = [partida('G1_town', 'G1_5', [[YO, 4], pon('c')]), partida('G1_5', 'G1_7', [[YO, 5], pon('d')])];
  assert.deepEqual(escritas(tarde), [null, null]);
  // Una sola vez puede ser casualidad: lo anterior espera
  assert.deepEqual(escritas([...tarde, solo[0]]), [null, null, YO]);
  assert.deepEqual(escritas([...tarde, ...solo]), [YO, YO, YO, YO]);
  // PathFinder ve entonces todo lo que pisó, también la primera tarde, y del amigo no queda nada
  const todo = resume([...tarde, ...solo].join('')), [suyo, ...mas] = segunPathFinder(todo);
  assert.deepEqual([suyo.level, suyo.areas, mas.length], [5, ['G1_1', 'G1_2', 'G1_town', 'G1_5', 'G1_7'], 0]);
  assert.ok(!todo.includes(Journal.id(AMIGO)));
  // En un registro empezado a medias no hay playa, y en la primera partida nadie gasta nada: tampoco se pierde
  const medias = [partida('G2_1', 'G2_town', [[AMIGO, 20], [YO, 22]]), partida('G2_town', 'G2_4', [[YO, 23], pon('a')]), partida('G2_4', 'G2_7', [[YO, 24], pon('b')])];
  assert.deepEqual([escritas(medias.slice(0, 2)), escritas(medias)], [[null, YO], [YO, YO, YO]]);
});

test('quien sube alguna vez junto a un personaje seguro no sale en ninguna partida, tampoco en las de antes', () => {
  // El registro empieza a medias y lo primero que ve es al amigo subiendo solo: lo toma por el personaje
  const l = [partida('G2_1', 'G2_town', [[AMIGO, 20]]), partida('G2_town', 'G2_4', [[AMIGO, 21], [YO, 22], pon('a')]), partida('G2_4', 'G2_7', [[YO, 23], pon('b')])];
  assert.deepEqual(escritas(l), [AMIGO, AMIGO, YO]);
  const todo = [...l, partida('G2_7', 'G2_9', [[YO, 24], pon('c')])];
  assert.deepEqual(escritas(todo), [null, YO, YO, YO]);
  assert.ok(!resume(todo.join('')).includes(Journal.id(AMIGO)));
  // Ni en la playa, llegando al nivel 2 él solo donde no se había quedado nadie
  const playa = [partida('G1_1', 'G1_2', [[AMIGO, 2]]), partida('G2_1', 'G2_4', [[YO, 22], pon('a'), [AMIGO, 3]]), partida('G2_4', 'G2_7', [[YO, 23], pon('b')])];
  assert.deepEqual([escritas(playa.slice(0, 2)), escritas(playa)], [[AMIGO, YO], [null, YO, YO]]);
  // Ni deja pasar a un nombre nuevo que suba con él: siguen siendo dos los que suben
  assert.deepEqual(escritas([partida('G5_1', 'G5_2', [[AMIGO, 40], [OTRO, 7]]), empieza, partida('G1_town', 'G1_5', [[YO, 4], pon('a'), [AMIGO, 41]])]), [null, YO, YO]);
});

test('las pruebas se cuentan en el registro entero antes de decidir: la que le sale al compañero por casualidad no deja fuera al jugador', () => {
  // El registro empieza a medias. El compañero sube, el jugador gasta un punto que guardaba y después sube él: esa prueba es del compañero
  const l = [partida('G2_1', 'G2_town', [[AMIGO, 20], pon('a'), [YO, 22]]), partida('G2_town', 'G2_4', [[YO, 23], pon('b')]), partida('G2_4', 'G2_7', [[YO, 24], pon('c')])];
  assert.deepEqual([escritas(l.slice(0, 1)), escritas(l.slice(0, 2))], [[AMIGO], [AMIGO, null]]);
  // Al jugador le salen después dos, y al compañero solo aquella: es su acompañante desde el principio
  assert.deepEqual(escritas(l), [YO, YO, YO]);
  assert.ok(!resume(l.join('')).includes(Journal.id(AMIGO)));
});

test('de dos seguros que suben en la misma partida solo uno es del jugador: se queda el que tiene más pruebas', () => {
  // El jugador guarda un punto y lo gasta, dos veces, justo cuando sube su compañero. A él le salen las cuentas tres veces
  const l = [empieza, partida('G1_town', 'G1_5', [[YO, 4]]), partida('G1_5', 'G1_7', [[AMIGO, 9], pon('a')]), partida('G1_7', 'G1_9', [[YO, 5], pon('b')]), partida('G1_9', 'G1_11', [[YO, 6]]),
    partida('G1_11', 'G1_12', [[AMIGO, 10], pon('c')]), partida('G1_12', 'G1_13', [[YO, 7], pon('d')])];
  // Mientras no suban en la misma partida pueden ser dos personajes del jugador, y lo son
  assert.deepEqual(escritas(l), [YO, YO, AMIGO, YO, YO, AMIGO, YO]);
  // En cuanto suben juntos, el compañero deja de salir: sus partidas son del jugador, que era quien estaba allí
  const todo = [...l, partida('G1_13', 'G1_15', [[AMIGO, 11], [YO, 8], pon('e')])], r = resume(todo.join(''));
  assert.deepEqual(escritas(todo), [YO, YO, null, YO, YO, null, YO, YO]);
  assert.ok(!r.includes(Journal.id(AMIGO)));
  assert.deepEqual(segunPathFinder(r).map(x => [x.id, x.level, x.now, x.areas.at(-1)]), [[Journal.id(YO), 8, true, 'G1_15']]);
});

test('si dos de los que suben tienen sus dos pruebas, ninguna vale más que la otra y la partida se decide como siempre', () => {
  // Los dos personajes son del jugador, que es lo normal. Suben juntos en la última, cosa que no puede pasar: se queda el que estaba allí
  comprueba({'dos personajes seguros en la misma partida': [[empieza, YO], [partida('G1_town', 'G1_5', [[YO, 4], pon('a')]), YO], [partida('G1_1', 'G1_2', [[OTRO, 2], pon('b')]), OTRO],
    [partida('G1_2', 'G1_4', [[OTRO, 3], pon('c')]), OTRO], [partida('G1_5', 'G1_7', [[OTRO, 4], [YO, 5]]), YO]]});
  const suyas = [partida('G2_4', 'G2_7', [[YO, 21], pon('a')]), partida('G2_7', 'G2_9', [[YO, 22], pon('b')]), partida('G3_1', 'G3_2', [[OTRO, 32], pon('c')]), partida('G3_2', 'G3_3', [[OTRO, 33], pon('d')])];
  // De una partida así no se aprende nada: el tercero que subía en ella no queda de acompañante de nadie
  assert.deepEqual(escritas([partida('G2_1', 'G2_4', [[YO, 20], [OTRO, 31], [AMIGO, 5]]), ...suyas, partida('G4_1', 'G4_2', [[AMIGO, 6], pon('e')])]), [null, YO, YO, OTRO, OTRO, AMIGO]);
  // Si la partida de los dos tiene dueño, sí: los demás que suben en ella son sus acompañantes, por seguro que fuera alguno. Uno de los dos
  // no es del jugador, y no vale más el que llegó después. Cuenta aunque al dueño aún no le hayan salido las cuentas en lo leído
  assert.deepEqual(escritas([partida('G3_0', 'G3_1', [[OTRO, 30]]), partida('G3_1', 'G2_4', [[YO, 20], [OTRO, 31], [AMIGO, 5]]), ...suyas, partida('G4_1', 'G4_2', [[AMIGO, 6], pon('e')])]),
    [OTRO, OTRO, null, null, OTRO, OTRO, null]);
});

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
