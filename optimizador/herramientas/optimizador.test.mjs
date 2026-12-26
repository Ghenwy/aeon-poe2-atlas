// Comprueba el optimizador sin navegador: el motor es el de las guías, el registro se lee bien y el plan se puede comprar.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
import {deflateSync} from 'node:zlib';

const AQUI = dirname(fileURLToPath(import.meta.url)), RAIZ = join(AQUI, '../..'), lee = f => readFileSync(join(RAIZ, f), 'utf8'), pide = createRequire(import.meta.url);
const REGENERA = 'Ejecuta: node optimizador/herramientas/genera.cjs';
const ventana = {};
for (const f of ['guias/datos/arbol.js', 'guias/datos/atlas.js', 'optimizador/datos/arbol.js', 'optimizador/datos/ejercitos.js']) new Function('window', lee(f))(ventana);
const [Arbol, Motor, Plan, Registro, deCodigo] = ['datos', 'motor', 'plan', 'registro', 'codigo'].map(m => pide(`../js/${m}.js`)), {textoMotor} = pide('./genera.cjs');
const {ARBOL, ATLAS, PASIVAS, EJERCITOS} = ventana, A = Arbol(ARBOL, PASIVAS), M = Motor(A.motor, EJERCITOS.tablas), plan = Plan(M, A, EJERCITOS), rapido = {segs: .15};
const builds = Object.entries(EJERCITOS.builds), WITCH = 'bruja-tormenta', ruta = EJERCITOS.builds[WITCH].ruta;

/* Un registro como los del juego. Solo lleva líneas del sistema, salvo el chat que se le añade a propósito */
const linea = (() => { let n = 0; return texto => { n++; return `2026/12/26 ${String(Math.floor(n / 60) % 24).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}:00 ${1e6 + n} ab12cd34 [INFO Client 42] ${texto}\r\n`; }; })();
const entra = () => linea('Connected to par01.login.example.net in 12ms.'), sube = (quien, clase, n) => linea(`: ${quien} (${clase}) es ahora nivel ${n}`), pone = id => linea(`Successfully allocated passive skill id: ${A.motor.nodes[id]?.id ?? id}, name: Daño, a veces con coma`), quita = id => linea(`Successfully unallocated passive skill id: ${A.motor.nodes[id].id}, name: Daño`);
const personajes = (texto, trozo = 700) => { const r = Registro(A); for (let i = 0; i < texto.length; i += trozo) r.lee(texto.slice(i, i + trozo)); return r.personajes(); };

test('el motor es el de las guías, letra a letra', () => {
  assert.ok(textoMotor() === lee('optimizador/js/motor.js').replaceAll('\r\n', '\n'), 'El motor de las guías ha cambiado. ' + REGENERA);
});

test('están todos los ejércitos de las guías, con su misma ruta', () => {
  const guias = {}; for (const id of Object.keys(ATLAS.builds)) new Function('window', lee(`guias/datos/${id}.js`))(guias);
  assert.deepEqual(builds.map(([id]) => id).sort(), Object.keys(ATLAS.builds).sort(), REGENERA);
  for (const [id, b] of builds) assert.deepEqual(b.ruta, guias.BUILDS[id].ruta, `${id}. ${REGENERA}`);
});

// Con los datos descargados se compara con el original: mismas pasivas, mismas conexiones, mismas notas
test('el motor del navegador da las mismas cuentas que el original', {skip: !existsSync(join(RAIZ, 'guias/herramientas/datos/pob')) && 'faltan los datos del juego'}, () => {
  const O = pide('../../guias/herramientas/motor.cjs'), plan = pide('../../guias/herramientas/plan-calculo.cjs').builds, vistos = {};
  // Una línea por pasiva: lo que da y con quién se une
  const retrato = (X, ids) => ids.map(i => `${i} ${JSON.stringify(X.st[X.ix[i]])} ${X.adj[X.ix[i]].map(j => +X.ids[j]).sort((a, b) => a - b)}`);
  for (const [id, b] of builds) {
    const [G, P] = vistos[b.clase + JSON.stringify(b.op || {})] ??= (() => { const g = M.grafo(b.clase, b.op || {}), p = O.grafo(plan[id].clase, plan[id].op || {}), r = [retrato(g, g.ids), retrato(p, g.ids)], mal = r[0].findIndex((x, i) => x !== r[1][i]); assert.ok(mal < 0, `${b.clase}: ${r[0][mal]} no es ${r[1][mal]}`); return [g, p]; })();
    for (const e of ['campana', 'final']) for (const n of [0, 40, b.ruta.length]) {
      const suma = X => b.ruta.slice(0, n).reduce((s, i) => M.suma(s, X.st[X.ix[i]]), {});
      assert.ok(Math.abs(M.utilidad(b.equipo[e], b.perfil, b.clase)(suma(G)) - O.utilidad(plan[id].equipo[e], plan[id].perfil, plan[id].clase)(suma(P))) < 1e-6, `${id}, ${e}, ${n} puntos. ${REGENERA}`);
    }
  }
});

// Cada punto tiene que tocar otro ya comprado, sin repetir ninguno. La Rastreadora empieza también por el inicio de otra clase
function seCompra(clase, lista, texto, raices = []) {
  const tiene = new Set([clase, ...raices].map(c => A.clase(c).inicio));
  lista.forEach((id, i) => { assert.ok(!tiene.has(id), `${texto}: el punto ${i + 1} se repite`); assert.ok(A.vecinos[id].some(v => tiene.has(v)), `${texto}: el punto ${i + 1} no toca nada comprado`); tiene.add(id); });
}

test('cada ruta se puede comprar punto a punto desde los inicios de su ejército, y con más nivel no se acaba', () => {
  for (const [id, b] of builds) {
    const raices = b.op?.raices, tope = 123 + b.N1 - 60, {tal} = plan({ejercito: id, pasivas: b.ruta, puntos: tope, ...rapido});
    seCompra(b.clase, b.ruta, id, raices); seCompra(b.clase, tal.ruta, `${id}, hasta el final`, raices); assert.equal(tal.ruta.length, tope, id);
  }
});

test('quien sigue la guía recibe el resto de la guía, sin recalcular nada', () => {
  for (const [id, b] of builds) for (const n of [0, 1, 37, 60, 61, b.ruta.length - 1]) {
    const r = plan({ejercito: id, pasivas: b.ruta.slice(0, n), ...rapido});
    assert.deepEqual(r.tal.ruta.slice(0, b.ruta.length), b.ruta, `${id} con ${n} puntos`); assert.equal(r.devolver, null); assert.equal(r.tal.nota.final, 100); assert.ok(r.enGuia);
    assert.equal(r.tal.tramos[0]?.de, n + 1); assert.equal(r.tal.tramos.at(-1).a, r.tal.ruta.length);
  }
});

test('los atributos salen como en la guía si no se sabe nada más', () => {
  const NOMBRE = {F: 'Fuerza', D: 'Destreza', I: 'Inteligencia'}, guias = {};
  for (const [id, b] of builds) {
    new Function('window', lee(`guias/datos/${id}.js`))(guias);
    // También a mitad de camino: lo que eligió en una etapa que ya pasó cuenta para lo que falta
    for (const n of [20, 64, 90]) {
      const {tal} = plan({ejercito: id, pasivas: b.ruta.slice(0, n), ...rapido}), deLaGuia = Object.entries(tal.elegir).filter(([i]) => b.ruta.includes(+i));
      assert.deepEqual(Object.fromEntries(deLaGuia.map(([i, k]) => [i, NOMBRE[k]])), guias.BUILDS[id].elegir, `${id} con ${n} puntos`);
    }
  }
});

// El fallo que hubo en la Bruja: aconsejar Inteligencia en todo sin contar lo que piden las asistencias
test('con la ficha del personaje, los nodos van primero a la Fuerza y la Destreza que faltan', () => {
  const nodos = (ficha) => { const {tal} = plan({ejercito: WITCH, pasivas: ruta.slice(0, 53), ficha, ...rapido}); return {tal, nuevos: tal.ruta.slice(53).filter(i => tal.elegir[i]).map(i => tal.elegir[i])}; };
  const pobre = nodos({F: 7, D: 7, I: 400}), sobrada = nodos({F: 200, D: 200, I: 50});
  assert.ok(pobre.nuevos.slice(0, 4).every(k => k !== 'I'), pobre.nuevos.join()); assert.ok(sobrada.nuevos.every(k => k === 'I'), sobrada.nuevos.join());
  for (const [e, a] of Object.entries(pobre.tal.atributos)) for (const k of 'FDI') assert.equal(a.equipo[k], Math.max(0, a.pide[k] - a.tiene[k] - 5 * a.nodos[k]), `${e}, ${k}`);
});

// Los tres números se copian un día, y después se sigue subiendo
test('lo que se pone después de copiar la ficha cuenta como dice la página, y no se vuelve a pedir', () => {
  const con = ruta.slice(0, 20), ficha = {F: 7, D: 7, I: 400, con}, al = n => plan({ejercito: WITCH, pasivas: ruta.slice(0, n), ficha, ...rapido}).tal, primero = al(20);
  for (const n of [21, 30, 45, 60]) assert.deepEqual(al(n).elegir, primero.elegir, `con ${n} puntos`);
  // Sin saber cuándo se copió, se toma como recién copiada
  const {con: _, ...suelta} = ficha; assert.deepEqual(plan({ejercito: WITCH, pasivas: con, ficha: suelta, ...rapido}).tal.elegir, primero.elegir);
});

// Quien se salió de la ruta: un rodeo por el árbol desde el inicio de su clase
function rodeo(clase, cuantas, semilla) {
  const G = M.grafo(clase), dentro = new Set([G.raiz]), l = []; let s = semilla;
  while (l.length < cuantas) { const borde = [...dentro].flatMap(i => G.adj[i]).filter(j => !dentro.has(j)); s = (s * 1664525 + 1013904223) % 4294967296; const j = borde[s % borde.length]; dentro.add(j); l.push(+G.ids[j]); }
  return l;
}
test('fuera de la ruta, los dos planes se pueden comprar y devolver nunca acaba peor', () => {
  for (const [id, clase, n, semilla] of [[WITCH, 'Witch', 30, 3], ['druida-hormiguero', 'Druid', 45, 5], ['cazadora-zoo', 'Huntress', 70, 7], ['duelista-escudero', 'Duelist', 20, 9]]) {
    const pasivas = rodeo(clase, n, semilla), r = plan({ejercito: id, pasivas, puntos: n + 2, ...rapido}), {tal, devolver: d} = r;
    assert.equal(r.libres, 2); assert.equal(r.supuestas.length, 0); assert.deepEqual(new Set(tal.ruta.slice(0, n)), new Set(pasivas), id); seCompra(clase, tal.ruta, id);
    assert.ok(d && d.quita.length, id); seCompra(clase, d.ruta, id + ', devolviendo'); assert.ok(d.nota.final >= tal.nota.final - 1, `${id}: ${d.nota.final} y ${tal.nota.final}`);
    assert.equal(d.quita.length + d.desde, n); assert.ok(d.ruta.slice(0, d.desde).every(i => pasivas.includes(i)));
    // Se devuelven por las puntas: lo que queda sigue unido en cada paso
    let queda = pasivas.slice(); for (const q of d.quita) { queda = queda.filter(i => i !== q); const tiene = new Set([A.clase(clase).inicio]); let antes; do { antes = tiene.size; for (const i of queda) if (A.vecinos[i].some(v => tiene.has(v))) tiene.add(i); } while (tiene.size > antes); assert.equal(tiene.size, queda.length + 1, `${id}: al devolver ${q} se corta el árbol`); }
  }
});

test('si al registro le falta un trozo, las pasivas sueltas se unen', () => {
  const r = plan({ejercito: WITCH, pasivas: ruta.slice(20, 40), ...rapido}); assert.ok(r.supuestas.length > 0); seCompra('Witch', r.tal.ruta, 'con huecos'); for (const i of ruta.slice(20, 40)) assert.ok(r.tal.ruta.includes(i));
  assert.deepEqual(plan({ejercito: WITCH, pasivas: [5571, ...ruta.slice(0, 5)], ...rapido}).fuera, [5571], 'una pasiva de otra ascendencia se aparta');
});

test('del registro salen clase, nivel, puntos y pasivas, aunque llegue a trozos', () => {
  const texto = entra() + [2, 3, 4, 5].map(n => sube('Uno', 'Bruja', n)).join('') + ruta.slice(0, 5).map(pone).join('') + linea(': Has recibido 2 puntos de habilidades pasivas.') + linea(': Has recibido 2 puntos de habilidad pasiva de set de armas.') + quita(ruta[4]) + sube('Uno', 'Infernalista', 6) + pone('AscendancyWitch1Notable10');
  for (const trozo of [1, 37, 1e6]) {
    const [p, ...mas] = personajes(texto, trozo); assert.equal(mas.length, 0);
    assert.deepEqual([p.clase, p.asc, p.nivel, p.puntos, p.pasivas, p.ascendencia, p.entero], ['Witch', 'Witch1', 6, 7, ruta.slice(0, 4), ['AscendancyWitch1Notable10'], true]);
  }
  assert.equal(PASIVAS.deAscendencia.AscendancyWitch1Notable10, 'Cancerbero leal');
});

test('los puntos que da la ascendencia cuentan como suyos', () => {
  const b = EJERCITOS.builds['exploradora-marabunta'], suyas = b.ascendencia.slice(0, 4).map(x => x[0]), alguien = (n, asc) => personajes(entra() + sube('Uno', 'Ranger', 2) + sube('Uno', 'Rastreadora', 30) + b.ruta.slice(0, n).map(pone).join('') + asc.map(pone).join(''))[0];
  assert.deepEqual([alguien(20, suyas).puntos, alguien(20, suyas).concedidos], [35, 6]); assert.deepEqual([alguien(20, []).puntos, alguien(20, []).concedidos], [29, 0]);
});

test('el chat no puede poner pasivas ni subir niveles', () => {
  const dice = t => linea(t), falso = 'Successfully allocated passive skill id: spells18, name: x';
  const [p] = personajes(entra() + sube('Uno', 'Bruja', 2) + pone(ruta[0]) + dice(`#Otro: ${falso}`) + dice(`Otro: ${falso}`) + dice('@From Otro: : Uno (Bruja) es ahora nivel 90') + dice('%Otro: : Has recibido 2 puntos de habilidades pasivas.') + dice('Otro: ] [INFO Client 1] ' + falso));
  assert.deepEqual([p.nivel, p.puntos, p.pasivas], [2, 1, [ruta[0]]]);
});

test('cada partida va a su personaje, también si solo entró a recolocar puntos', () => {
  const duelista = EJERCITOS.builds['duelista-escudero'].ruta;
  const l = personajes(entra() + sube('Uno', 'Bruja', 2) + sube('Uno', 'Bruja', 3) + ruta.slice(0, 2).map(pone).join('') + sube('Vecino', 'Monje', 80) + entra() + sube('Dos', 'Duelist', 2) + pone(duelista[0]) + entra() + quita(ruta[1]) + pone(ruta[1]) + pone(ruta[2]));
  assert.deepEqual(l.map(p => [p.clase, p.nivel, p.pasivas]), [['Witch', 3, ruta.slice(0, 3)], ['Duelist', 2, [duelista[0]]]]);
  assert.ok(!JSON.stringify(l).includes('Uno'), 'el nombre del personaje no sale del lector');
});

test('a través del resumen común sale lo mismo, y cada personaje con su número', () => {
  const Resumen = vm.runInNewContext(lee('portal/js/resumen.js') + ';Resumen', {TextEncoder}), pasa = texto => { const r = Resumen(); r.anota(texto); return personajes(r.texto()); };
  const texto = entra() + sube('Uno', 'Bruja', 2) + ruta.slice(0, 9).map(pone).join('') + quita(ruta[8]) + linea(': Has recibido 2 puntos de habilidades pasivas.') + pone('AscendancyWitch1Notable10') + linea('#Otro: hola') + entra() + sube('Dos', 'Duelist', 7) + pone(EJERCITOS.builds['duelista-escudero'].ruta[0]) + entra() + pone(ruta[8]) + entra() + sube('Uno', 'Infernalista', 9);
  const directo = personajes(texto), resumido = pasa(texto);
  assert.deepEqual(resumido.map(({id, ...p}) => p), directo.map(({id, ...p}) => p)); assert.equal(directo.length, 2);
  assert.deepEqual(directo.map(p => p.id), [null, null], 'leído sin resumir, el nombre no se da ni cambiado'); assert.ok(resumido.every(p => /^[0-9a-f]{16}$/.test(p.id))); assert.notEqual(resumido[0].id, resumido[1].id);
  // Con años de mapas en medio, tampoco se pierde lo que puso al principio
  const zona = c => linea(`Generating level 80 area "${c}" with seed 54321`), mapas = Array.from({length: 9000}, (_, k) => zona(`Map${k % 90}`) + (k % 60 ? '' : entra() + sube('Uno', 'Infernalista', 9))).join('');
  assert.deepEqual(pasa(texto + mapas).map(({id, cuando, ...p}) => p), personajes(texto + mapas).map(({id, cuando, ...p}) => p));
  // El número es siempre el mismo: así se reconoce a cada uno al volver a leer
  assert.equal(pasa(texto + entra() + sube('Uno', 'Infernalista', 10) + sube('Vecino', 'Monje', 80))[0].id, resumido[0].id);
});

test('un registro que empieza tarde lo dice', () => { assert.equal(personajes(entra() + sube('Uno', 'Witch', 40) + pone(ruta[0]))[0].entero, false); });

test('un código de Path of Building trae el personaje y su ficha', async () => {
  const xml = (spec, extra = '') => `<?xml version="1.0"?><PathOfBuilding2><Build level="44" className="Witch" ascendClassName="Infernalist"><PlayerStat stat="Str" value="52"/><PlayerStat stat="Dex" value="33.4"/><PlayerStat stat="Int" value="170"/></Build><Tree activeSpec="2"><Spec title="otro" nodes="1,2,3" treeVersion="1_0"></Spec><Spec title="a &gt; b" ${spec}>${extra}</Spec></Tree></PathOfBuilding2>`;
  const codigo = t => deflateSync(t).toString('base64').replaceAll('+', '-').replaceAll('/', '_'), nodos = [A.clase('Witch').inicio, ...ruta.slice(0, 6)].join();
  const p = await deCodigo(codigo(xml(`treeVersion="1_0" nodes="${nodos}"`, `<WeaponSet2 nodes="${ruta[5]}"/>`)), A);
  assert.deepEqual([p.clase, p.asc, p.nivel, p.pasivas, p.ficha], ['Witch', 'Witch1', 44, ruta.slice(0, 5), {F: 52, D: 33, I: 170}]);
  await assert.rejects(deCodigo('https://pobb.in/abc', A), /enlace/); await assert.rejects(deCodigo('hola', A), /no es un código/); await assert.rejects(deCodigo(codigo('<PathOfBuilding/>'), A), /no es de Path of Exile 2/); await assert.rejects(deCodigo(codigo(xml('treeVersion="0_4" nodes="1"')), A), /anterior/);
});

test('cada ejército tiene su archivo para el juego, sin las pasivas del árbol y con las de su ascendencia', () => {
  const claves = new Set(PASIVAS.claves.split(' ')); new Function('window', builds.map(([id]) => lee(`optimizador/datos/juego/${id}.js`)).join('\n'))(ventana);
  for (const [id] of builds) { const f = ventana.JUEGO[id]; assert.ok(f.passives.length >= 8 && f.passives.every(p => p.id.startsWith('Ascendancy')), id); assert.ok(f.skills.length && f.ascendancy, id); assert.ok(!f.passives.some(p => claves.has(p.id))); }
  // El juego llama a cada pasiva por la clave del árbol base, y así van en los archivos de las guías
  const guia = JSON.parse(lee(`guias/builds/${WITCH}.build`)).passives.slice(0, ruta.length).map(p => p.id); assert.deepEqual(ruta.map(i => A.clave(i)), guia);
});

test('la página lleva la cabecera, los avisos y el pie del portal, y no puede enviar nada', () => {
  const h = lee('optimizador/index.html'), portada = lee('portal/index.html'), menu = (t, desde) => [...t.match(/<header class="cabecera">[\s\S]*?<\/header>/)[0].matchAll(/href="([^"]+)"[^>]*>([^<]*)/g)].map(([, d, x]) => [x, join(desde, d)]);
  assert.deepEqual(menu(h, 'optimizador'), menu(portada, 'portal'));
  const pie = t => t.match(/<footer class="pie">[\s\S]*?<\/footer>/)[0].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '); assert.equal(pie(h), pie(portada));
  assert.match(h, /<span class="fase">En desarrollo<\/span>/); assert.match(h, /Content-Security-Policy" content="connect-src 'none'; form-action 'none'"/);
  for (const [, id] of lee('optimizador/js/pagina.js').matchAll(/\$\("([\w-]+)"\)/g)) if (!id.endsWith('-')) assert.ok(h.includes(` id="${id}"`), `falta #${id}`);
  for (const f of ['pagina', 'mapa', 'calculo', 'registro', 'codigo', 'plan', 'datos']) assert.doesNotMatch(lee(`optimizador/js/${f}.js`), /\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|https?:\/\/(?!\S*pobb)/, f);
});
