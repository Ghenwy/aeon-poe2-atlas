// Comprueba las guías ya generadas, sin los datos descargados: rutas comprables, unciones útiles, archivos .build y enlaces.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import comun from './textos/comun.cjs';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..'), lee = f => readFileSync(join(RAIZ, f), 'utf8');
const ventana = {}; for (const f of readdirSync(join(RAIZ, 'datos'))) new Function('window', lee('datos/' + f))(ventana);
const {ARBOL: A, BUILDS: B} = ventana, OCULTA = 7, NOMBRE = 3;
const vecinos = {}; for (let i = 0; i < A.e.length; i += 2) { const [a, b] = [A.e[i], A.e[i + 1]]; (vecinos[a] ??= []).push(b); (vecinos[b] ??= []).push(a); }
const paginas = ['index.html', 'objetos.html', 'espectros.html', 'metodo.html', ...readdirSync(join(RAIZ, 'clases')).map(f => 'clases/' + f)];

// El fallo que hubo: la Fuerza de las asistencias del acto 4 se llevaba los primeros nodos, y a nivel 22 no se podía llevar Vincular espectro
test('el día en que se monta el ejército, el árbol cubre el Timbre y Vincular espectro, o la guía dice cuánto falta', () => {
  const BASE = {druida: [11, 11], cazadora: [7, 7], exploradora: [7, 7], hechicera: [7, 15], mercenario: [11, 7], guerrero: [15, 7], monje: [7, 11]}, PUNTOS = {mercenario: 49};
  for (const [id, b] of Object.entries(B)) {
    const cl = id.split('-')[0]; if (!BASE[cl]) continue;
    const primeros = b.ruta.slice(0, PUNTOS[cl] || 26), con = a => primeros.filter(p => b.elegir[p] === a).length * 5, [f, i] = BASE[cl], html = lee(`clases/${cl}.html`), ficha = html.slice(html.indexOf(`<article class="build" id="${id}"`)), paso = ficha.match(/Hacen falta [^<]*?(?:ya los tienes|amuleto)\./)[0];
    assert.ok(f + con('Fuerza') >= 26, `${id}: ${f + con('Fuerza')} de Fuerza`);
    // Alguna pasiva de la ruta también da atributos: se deja un margen de uno o dos nodos
    if (/41 de Inteligencia/.test(paso)) assert.ok(i + con('Inteligencia') >= 31, `${id}: ${i + con('Inteligencia')} de Inteligencia. ${paso}`);
    // La Cazadora deja los espectros para el acto 3: ahí el árbol ya tiene que dar los 41
    if (cl === 'cazadora') assert.ok(i + 5 * b.ruta.slice(0, 45).filter(p => b.elegir[p] === 'Inteligencia').length >= 41, id);
  }
});

// La tabla de mientras subes y la etapa de campaña son la misma cuenta: la última línea tiene que llevar la misma tropa
const niveles = id => { const html = lee(`clases/${ventana.ATLAS.builds[id].clase}.html`), ficha = html.slice(html.indexOf(`<article class="build" id="${id}"`)); return [...ficha.match(/<table class="cuentas niveles">[\s\S]*?<\/table>/)[0].matchAll(/<tr><th scope="row">(\d+)<\/th><td><b>(\d+)<\/b>.*?<\/td><td>(.*?)<\/td><\/tr>/g)].map(m => ({nivel: +m[1], espiritu: +m[2], tropa: m[3]})); };
test('la tabla «¿Vas bien?» acaba en el ejército de campaña de cada guía', () => {
  for (const [id, b] of Object.entries(ventana.ATLAS.builds)) {
    if (!b.ejercito.campana.filas.length) continue;
    const filas = niveles(id);
    assert.ok(filas.length > 1 && filas.every((f, i) => !i || f.nivel > filas[i - 1].nivel), id);
    const {uds} = b.ejercito.campana.filas.findLast(f => f.uds && f.n === 'resto'), ultima = filas.at(-1).tropa.split('<span>')[0]; assert.ok(ultima.endsWith(`<b>${uds}</b> ${ultima.split('</b> ').at(-1)}`), `${id}: ${uds} en campaña y «${ultima}» en la tabla`);
  }
});

for (const [id, b] of Object.entries(B)) {
  test(`${id}: cada punto se puede comprar en su orden`, () => {
    const tiene = new Set(b.inicio); assert.ok(b.inicio.length >= 1);
    b.ruta.forEach((p, i) => {
      assert.ok(A.n[p], `el punto ${i + 1} no existe en el árbol`); assert.ok(!tiene.has(p), `el punto ${i + 1} está repetido`);
      assert.ok((vecinos[p] || []).some(v => tiene.has(v)), `el punto ${i + 1} no toca nada comprado`);
      assert.ok(!A.n[p][OCULTA] || b.oculto, `el punto ${i + 1} solo lo puede comprar un Oráculo`); tiene.add(p);
    });
  });
  test(`${id}: la unción no repite una pasiva de la ruta`, () => {
    assert.ok(b.uncion.es); assert.ok(!b.ruta.some(p => (b.nombres[p]?.[0] ?? A.n[p][NOMBRE]) === b.uncion.es), b.uncion.es);
  });
  test(`${id}: el archivo del juego lleva la misma ruta y ocho puntos de ascendencia`, () => {
    const f = JSON.parse(lee(`builds/${id}.build`)), asc = f.passives.length - b.ruta.length;
    assert.ok(asc >= 8 && asc <= 11, `${asc} pasivas de ascendencia`); // más de 8 si alguna pide elegir una opción, que no gasta punto
    assert.equal(new Set(f.passives.map(p => p.id)).size, f.passives.length); assert.ok(f.passives.every(p => p.id && p.additional_text)); assert.ok(f.ascendancy && f.name && f.skills.length);
  });
}

// Ocho de los nueve archivos de Bruja se publicaron sin la gema del espectro, que en dos es la tropa principal. Se talla como Vincular espectro y cambia de gema al capturar: van las dos
test('cada gema de la ficha que se talla está en el archivo del juego, y ninguna más', () => {
  // Dentro del recipiente de espíritu y del Protector de la Llama van dos habilidades que sí se tallan
  const DENTRO = {'Spirit Vessel': ['OilBarrage', 'WyvernDevour'], 'Keeper of the Flame': ['FallingThunder', 'StormWave'], Pounce: ['WolfPounce']}, llana = s => s.toLowerCase().replace(/[^a-z]/g, ''), seTalla = en => DENTRO[en] || (/^Spectre: /.test(en) ? ['BindSpectre', 'SummonSpectre'] : /^Companions?: /.test(en) ? ['TameBeast'] : [en]);
  let vistas = 0;
  for (const p of paginas) for (const [, id, ficha] of lee(p).matchAll(/<article class="build" id="([^"]+)"([\s\S]*?)<\/article>/g)) {
    const gemas = [...ficha.matchAll(/<div class="gema"[^>]*>[\s\S]*?class="en">([^<]*)/g)].map(x => x[1].replace(/&#39;/g, "'")).filter(en => DENTRO[en] || !comun.PROPIAS.includes(en)); vistas += gemas.length;
    const juego = JSON.parse(lee(`builds/${id}.build`)).skills.map(s => llana(s.id.split('SkillGem')[1]));
    assert.deepEqual(juego.sort(), [...new Set(gemas.flatMap(seTalla).map(llana))].sort(), id);
  }
  assert.ok(vistas >= 80, `solo ${vistas} gemas`);
});

// Los esqueletos y los espectros gastan Espíritu y salen de la gema de habilidad. Las guías no lo decían, y quien no lo sabe busca la de espíritu
test('las palabras que da por sabidas una guía están en el manual, en una línea cada una', () => {
  const manual = lee('manual.html'), l = [...manual.split('id="palabras"')[1].split('</section>')[0].matchAll(/<div><dt>(.*?)<\/dt><dd>(.*?)<\/dd><\/div>/g)]; assert.ok(l.length >= 15, `solo ${l.length}`);
  for (const [, dt, dd] of l) {
    assert.ok(dd.split(' ').length <= 24, dt); const u = dt.match(/href="([^"#]*)#([^"]+)"/); if (u) assert.ok(lee(u[1] || 'manual.html').includes(` id="${u[2]}"`), dt);
    const palabra = dt.replace(/<[^>]+>/g, ''), en = new RegExp(palabra.split(' ').map(x => x + '(?:e?s)?').join(' '), 'i'); assert.ok(paginas.some(p => p.startsWith('clases/') && en.test(lee(p))), `${palabra} no sale en ninguna guía`);
  }
});
test('las gemas se ven por tramos, y ningún tramo deja un grupo vacío', () => {
  let con = 0;
  for (const p of paginas) for (const [, id, atr, cuerpo] of lee(p).matchAll(/<section class="bloque" id="([^"]+)-gemas"([^>]*)>([\s\S]*?)<\/section>/g)) {
    if (!/data-gemas/.test(atr)) { assert.doesNotMatch(cuerpo, /data-tramo/, id); continue; }
    con++;
    for (const tramo of ['antes', 'despues']) for (const g of cuerpo.split(/<div(?: class="de-\d")?(?: data-tramo="\w+")?><h4 class="grupo">/).slice(1)) {
      const otro = tramo === 'antes' ? 'despues' : 'antes', cabeza = cuerpo.slice(0, cuerpo.indexOf(g)).match(/<div[^>]*><h4 class="grupo">$/)[0]; if (cabeza.includes(`data-tramo="${otro}"`)) continue;
      const fichas = [...g.matchAll(/<div class="gema"([^>]*)>/g)].filter(([, a]) => !a.includes(`data-tramo="${otro}"`)); assert.ok(fichas.length, `${id}, ${tramo}: ${g.slice(0, 20)}`);
    }
  }
  assert.ok(con > 20, `solo ${con}`);
});
test('cada habilidad que se talla dice de qué gema sale, y el archivo del juego también', () => {
  const DE = {'Enjambre voraz': 'Gema de espíritu de nivel 4, pestaña Ocultismo', 'Espíritus encolerizados': 'Gema de espíritu de nivel 4, pestaña Ocultismo', 'Manada de lobos': 'Gema de espíritu de nivel 8, pestaña Primalismo', 'Estandarte de guerra': 'Gema de espíritu de nivel 4, pestaña Espada o Ballesta', 'Tirador esqueleto': 'Gema de habilidad de nivel 1, pestaña Ocultismo', 'Clérigo esqueleto': 'Gema de habilidad de nivel 13, pestaña Ocultismo', 'Invocar magus demonio': 'Lo que le engarzas: gemas de habilidad, pestaña Elemental'};
  const vistas = {}, espera = es => /^Espectro: /.test(es) ? 'Vincular espectro: gema de habilidad de nivel 7, pestaña Ocultismo' : /^Compañeros?: /.test(es) ? 'Domar bestia: gema de habilidad de nivel 7, pestaña Lanza' : DE[es];
  for (const p of paginas) for (const [, es, en, coste] of lee(p).matchAll(/<div class="gema"[^>]*><h5><b>([^<]*)<\/b>(?: <span class="en">([^<]*)<\/span>)?<\/h5><p class="coste">([\s\S]*?)<\/p>/g)) {
    const dice = (coste.split('<br>')[1] || '').replace(/<[^>]+>/g, '');
    if (comun.PROPIAS.includes((en || '').replace(/&#39;/g, "'"))) assert.doesNotMatch(dice, / de nivel /, `${p}: ${es} no se talla`); else assert.match(dice, /[Gg]ema de (?:habilidad|espíritu) de nivel \d+, pestaña /, `${p}: ${es}`);
    if (espera(es)) { assert.equal(dice, espera(es), `${p}: ${es}`); vistas[es.split(':')[0]] = 1; }
  }
  assert.deepEqual(Object.keys(vistas).sort(), ['Compañero', 'Espectro', ...Object.keys(DE)].sort());
  for (const id of Object.keys(B)) for (const s of JSON.parse(lee(`builds/${id}.build`)).skills) assert.equal(/^Gema de (?:habilidad|espíritu) sin tallar de nivel \d+, pestaña /.test(s.additional_text), !/SummonSpectre$/.test(s.id), `${id}: ${s.id}`);
});

// Hasta que capturas la tuya, la gema del espectro la lleva otra criatura. El archivo del juego pedía sus asistencias sin decir de quién eran
test('el archivo del juego dice qué criatura va en la gema del espectro a cada nivel', () => {
  const w = {}; new Function('window', lee('datos/capturas.js'))(w); let vistas = 0;
  for (const [id, l] of Object.entries(w.CAPTURAS)) {
    const espectros = l.filter(c => !c.doma); if (espectros.length < 2) continue;
    for (const s of JSON.parse(lee(`builds/${id}.build`)).skills.filter(s => /(?:Bind|Summon)Spectre$/.test(s.id))) for (const {es, va} of espectros) { assert.match(s.additional_text, new RegExp(`(?:del|desde el) ${va.split('-')[0]}(?: al \\d+)?, ${es}`), `${id}: ${es}`); vistas++; }
  }
  assert.ok(vistas > 30, String(vistas));
});

// Las cuentas dan por hecho un 20 % de calidad, y ninguna guía mandaba subirla: en la gema de un espectro son más de la décima parte del daño
test('la calidad de la gema de la tropa sale en su ficha, y en «Cómo se hace» con las mismas cifras', () => {
  const v = []; for (const p of paginas) for (const [, es, t] of lee(p).matchAll(/<div class="gema"[^>]*><h5><b>([^<]*)<\/b>([\s\S]*?)<\/details><\/div>/g)) { const m = t.match(/Prismas del tallador de gemas: sin ella, tu ejército pierde un (\d+)\s% del daño/); if (m) v.push([es, +m[1]]); }
  const n = v.filter(([es]) => /^Espectro: /.test(es)).map(x => x[1]); assert.ok(n.length >= 13, `solo ${n.length}`); assert.ok(Math.min(...n) >= 5 && Math.max(...n) < 100 / 6, n.join());
  assert.match(lee('manual.html'), new RegExp(`si son espectros, vale entre un ${Math.min(...n)} y un ${Math.max(...n)}\\s% del daño`));
});
test('cada lista de objetos lleva a dónde se compran, y también el paso que manda comprar', () => {
  assert.ok(lee('manual.html').includes(' id="comprar"'));
  for (const {id, builds} of ventana.ATLAS.clases) {
    const h = lee(`clases/${id}.html`); assert.equal([...h.matchAll(/<section class="bloque lista-equipo"[\s\S]*?<\/section>/g)].filter(([s]) => s.includes('manual.html#comprar')).length, builds.length, id);
    for (const [, paso] of h.matchAll(/<li data-n="\d+">([\s\S]*?)<\/li>/g)) if (/\bcompra /i.test(paso)) assert.ok(paso.includes('manual.html#comprar'), `${id}: ${paso.slice(0, 80)}`);
  }
});

// Con 0 Guardias vaal, los zombis cobraban en campaña el bono de Congregación de llevarlas. Necesita los datos descargados, que no están en Git
// Algunos nodos cambian de nombre y de efecto según la clase, pero el juego los reconoce por el identificador del árbol base
test('los archivos del juego nombran cada nodo como el árbol base', {skip: !existsSync(join(RAIZ, 'herramientas/datos/arbol')) && 'faltan los datos del juego'}, () => {
  const nodos = new Set(Object.values(JSON.parse(lee('herramientas/datos/arbol/1.0.1.json')).nodes).map(n => n.id));
  for (const f of readdirSync(join(RAIZ, 'builds'))) assert.deepEqual(JSON.parse(lee('builds/' + f)).passives.map(p => p.id).filter(i => !nodos.has(i)), [], f);
});
// Pasó: el árbol era el de la 1.0.1 y sus textos en español, los de la 1.0.0. 34 pasivas decían otra cifra y 36 no tenían nombre
test('cada pasiva tiene nombre en español y dice las mismas cifras que en el árbol oficial', {skip: !existsSync(join(RAIZ, 'herramientas/datos/arbol')) && 'faltan los datos del juego'}, async () => {
  const {DATOS} = (await import('./arbol.cjs')).default, ES = JSON.parse(lee('herramientas/datos/es/arbol.json')); let vistas = 0;
  const cifras = l => ((l || []).join('\n').replace(/\[([^\]|]*)\|?([^\]]*)\]/g, (_, a, b) => b || a).match(/\d+(?:[.,]\d+)*/g) || []).map(x => x.replace(',', '.')).sort().join(' ');
  for (const k of ['nodes', 'skillOverrides']) for (const [id, n] of Object.entries(DATOS[k])) if (n.name) { vistas++; assert.ok(ES[k][id]?.name, `${id}: ${n.name}`); assert.equal(cifras(ES[k][id].stats), cifras(n.stats), `${id}: ${n.name}`); }
  assert.ok(vistas > 5000, String(vistas));
});
// El Pirómano tiraba tres bombas y cabían 14 zombis: son efectos de calidad que solo da Taumaturgia avanzada, del Legionario gemita. Path of Building los guarda aparte, en altQualityStats
test('lo que contamos por la calidad de una gema lo tiene cualquier clase', {skip: !existsSync(join(RAIZ, 'herramientas/datos/pob')) && 'faltan los datos del juego'}, async () => {
  const {TROPAS} = (await import('./tropas.cjs')).default, {S} = (await import('./dps.cjs')).default, gemas = Object.values(S).filter(g => g && !g.support && g.name), llana = s => s.replace(/ (Minion|Active Skill)$/, '').trim(); let vistas = 0;
  for (const [t, u] of Object.entries(TROPAS)) { if (!u.calidad) continue; const g = gemas.find(g => llana(g.name) === (/^Spectre: /.test(u.en) ? 'Spectre: {0}' : u.en)); assert.ok(g, t); vistas++;
    const sube = Object.values(g.qualityStats || {}).map(q => Object.values(q)).filter(([n]) => n === 'active_skill_minion_damage_+%_final').reduce((s, [, n]) => s + n * 20, 0); assert.equal(u.calidad, 1 + sube / 100, t); }
  const {constantStats} = Object.values(S.RaiseZombiePlayer.statSets)[0], tope = Object.values(constantStats).map(c => Object.values(c)).find(([n]) => n === 'base_number_of_zombies_allowed')[1]; for (const t of ['zombi', 'eterno']) assert.equal(TROPAS[t].unidades, tope, t);
  assert.ok(vistas > 8, `solo ${vistas} tropas`);
});
test('una tropa que no cabe no cambia el daño de las demás', {skip: !existsSync(join(RAIZ, 'herramientas/datos/pob')) && 'faltan los datos del juego'}, async () => {
  const {calcula} = (await import('./ejercito.cjs')).default, {builds} = (await import('./plan-calculo.cjs')).default; let vistas = 0;
  // Con un tercio del Espíritu de verdad siempre queda alguna fuera
  for (const b of Object.values(builds)) for (const x of Object.values(b.equipo)) { if (!x.plan.length) continue; const q = {...x, espiritu: x.espiritu.map(e => ({...e, n: e.n / 3}))}, r = calcula(q, {}, b.perfil), sobran = r.filas.filter(f => !f.uds).map(f => f.t); if (!sobran.length) continue; vistas++;
    const s = calcula({...q, plan: q.plan.filter(g => !sobran.includes(g.t))}, {}, b.perfil); assert.deepEqual([r.andando, r.jefe], [s.andando, s.jefe], sobran.join()); }
  assert.ok(vistas, 'ninguna etapa deja tropas fuera: esta prueba ya no prueba nada');
});
test('un estandarte que no se planta no da nada', {skip: !existsSync(join(RAIZ, 'herramientas/datos/pob')) && 'faltan los datos del juego'}, async () => {
  const {calcula} = (await import('./ejercito.cjs')).default, {builds} = (await import('./plan-calculo.cjs')).default; let vistas = 0;
  for (const b of Object.values(builds)) for (const x of Object.values(b.equipo)) { if (!x.estandarte) continue; vistas++;
    const sinEl = {...x, plan: x.plan.filter(g => g.t !== 'estandarte')}, nada = {...sinEl, estandarte: undefined}, jefe = q => calcula(q, {}, b.perfil).jefe;
    assert.equal(jefe(sinEl), jefe(nada)); assert.equal(jefe({...x, espiritu: []}), jefe({...nada, espiritu: []})); assert.ok(jefe(x) > jefe(nada)); }
  assert.ok(vistas, 'ninguna guía lleva estandarte');
});
// Pasó: para farmear, La compañía cambiaba Chober Chaber por el Timbre y seguía repartiendo la cuarta parte de la maza
test('quien cambia de arma para farmear reparte la nueva, y no la de antes', {skip: !existsSync(join(RAIZ, 'herramientas/datos/pob')) && 'faltan los datos del juego'}, async () => {
  const {DE_CLASE} = (await import('./presupuesto-clases.cjs')).default, {builds} = (await import('./clases/mercenario.cjs')).default, TIMBRE = 43;
  const alTimbre = DE_CLASE.Mercenary.pasos.find(p => p[4])[4], reparte = id => alTimbre(builds[id].equipo.final).arma.map(x => x.n);
  assert.deepEqual(reparte('mercenario-compania'), [TIMBRE / 4]); assert.deepEqual(reparte('mercenario-cohorte'), []);
});

test('el resumen para la portada cuadra con las guías y no deja marcas sin rellenar', () => {
  const T = ventana.ATLAS; assert.doesNotMatch(lee('datos/atlas.js'), /\{(?:p:|uds:|sin:|pierde:|quita:|va:|vj:|campana:|cuesta:|hoy|primera|joyas|timbre|foco|fuerza|inteligencia|dia\}|caben:|perdida|chicas)|undefined|NaN/);
  assert.deepEqual(T.clases.map(c => c.id).sort(), readdirSync(join(RAIZ, 'clases')).map(f => f.replace('.html', '')).sort()); assert.deepEqual(T.clases.flatMap(c => c.builds).sort(), Object.keys(B).sort());
  for (const [id, b] of Object.entries(T.builds)) for (const [e, x] of Object.entries(b.ejercito)) { const gasto = x.filas.reduce((t, f) => t + (f.uds ? f.unico ? f.coste : Math.max(0, f.uds - f.gratis) * f.coste : 0), 0); assert.ok(gasto <= x.espiritu, `${id}, ${e}: gasta ${gasto} de ${x.espiritu}`); }
});

// Si una herramienta no encuentra un nombre en español, en los datos sale vacío y nadie se entera
test('todo lo publicado con nombre lo lleva en español', () => {
  let vistos = 0; const mal = [], mira = (x, donde) => { if (!x || typeof x !== 'object') return; if ('es' in x) { vistos++; if (!x.es) mal.push(`${donde}: ${x.en}`); } for (const [k, y] of Object.entries(x)) mira(y, `${donde}.${k}`); };
  for (const k in ventana) mira(ventana[k], k); assert.ok(vistos > 1500, String(vistos)); assert.deepEqual(mal, []);
  // Las filas del equipo que solo llevan el nombre en inglés tienen su ficha aparte
  const {builds, objetos} = ventana.EQUIPO; for (const [id, b] of Object.entries(builds)) for (const f of Object.values(b).flatMap(x => x?.filas || [])) assert.ok(f.es || objetos[f.en]?.es, `${id}: ${f.en}`);
});
// Pasó: trece criaturas de las dos tablas salían en inglés, y todas tienen nombre en español
test('las criaturas y los mapas de las tablas de espectros y de bestias tienen nombre en español', {skip: !existsSync(join(RAIZ, 'herramientas/datos/pob')) && 'faltan los datos del juego'}, async () => {
  const P = (await import('./paginas-espectros.cjs')).default; assert.deepEqual(P.sinNombre(), [], 'pasa criaturas.sh'); assert.deepEqual(P.sinMapa(), []);
});

test('las páginas no dejan marcas sin rellenar y sus enlaces locales existen', () => {
  for (const p of paginas) {
    const h = lee(p); assert.doesNotMatch(h, /\{(?:p:|uds:|sin:|pierde:|quita:|va:|vj:|campana:|cuesta:|hoy|primera|joyas|timbre|foco|fuerza|inteligencia|dia\}|caben:|perdida|chicas)|undefined|NaN|\bnull\b/, p);
    for (const [, id] of h.matchAll(/href="#([^"]+)"/g)) assert.ok(h.includes(` id="${id}"`), `${p} → #${id}`);
    for (const [, u] of h.matchAll(/(?:href|src)="([^"]+)"/g)) { if (/^(?:https?:|#)/.test(u)) continue; const [r] = u.split(/[?#]/); if (r) assert.ok(existsSync(join(RAIZ, dirname(p), decodeURIComponent(r))), `${p} → ${u}`); }
  }
});

// El índice de la página y los enlaces a una parte de una guía, como bruja.html#bruja-liche-gemas
test('cada parte de una guía tiene su propia dirección', () => {
  for (const {id, builds} of ventana.ATLAS.clases) {
    const h = lee(`clases/${id}.html`), ids = [...h.matchAll(/ id="([^"]+)"/g)].map(m => m[1]); assert.equal(new Set(ids).size, ids.length, id);
    for (const b of builds) for (const parte of ['arbol', 'ascendencia', 'gemas', 'objetos', 'jugar', 'debil']) assert.ok(ids.includes(`${b}-${parte}`), `${b}-${parte}`);
  }
});

// La ficha «A tu nivel»
test('«A tu nivel» tiene las cuentas de los 90 niveles, no baja al subir y acaba en el ejército terminado', () => {
  const entidad = s => s.replace(/&quot;/g, '"');
  for (const {id} of ventana.ATLAS.clases.filter(c => ventana.ATLAS.ascendencias[c.id])) for (const [f, b] of lee(`clases/${id}.html`).matchAll(/<section class="bloque a-tu-nivel" id="([\w-]+)-nivel"[\s\S]*?<\/section>/g)) {
    const cifras = JSON.parse(entidad(f.match(/data-cifras="([^"]+)"/)[1])), puntos = +f.match(/data-puntos="(\d+)"/)[1], hay = cifras.filter(x => x.length);
    assert.equal(cifras.length, 90, b); assert.ok(hay.every(x => x.every(Number.isFinite)), b); assert.equal(hay.at(-1)[0], puntos, b); hay.forEach((x, i) => { if (i) assert.ok(x[0] >= hay[i - 1][0] && x[1] >= hay[i - 1][1], `${b}: ${x}`); });
    const pasos = [...f.matchAll(/<li data-n="(\d+)">([^<]+)</g)].filter(m => f.indexOf(m[0]) < f.indexOf('Tu ejército')).map(m => [+m[1], m[2]]); assert.ok(pasos.length > 4, b);
    for (const [n, t] of pasos) { const dice = t.match(/^Nivel (\d+)/); if (dice) assert.equal(+dice[1], n, `${b}: ${t}`); }
    const {filas} = ficha(b), {campana, final} = ventana.ATLAS.builds[b].ejercito;
    assert.deepEqual([filas.at(-1).n, filas.at(-1).espiritu], [87, final.espiritu], b); assert.equal(filas.findLast(x => x.n <= 45).espiritu, campana.espiritu, b);
  }
});
// Lo que enseña la ficha de un ejército: sus pasos y sus filas de «Tu ejército». La que sale a un nivel es la última que haya hasta él, como en web/guia.js
const ficha = id => {
  const f = lee(`clases/${ventana.ATLAS.builds[id].clase}.html`).split(`id="${id}-nivel"`)[1].split('</section>')[0], limpio = s => s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  const pasos = [...f.split('Tu ejército')[0].matchAll(/<li data-n="(\d+)">([^<]+)</g)].map(m => ({n: +m[1], t: m[2]}));
  const filas = [...f.matchAll(/<div class="tropa-de" data-n="(\d+)">([\s\S]*?)<\/div>/g)].map(([, n, x]) => ({n: +n, tropa: limpio(x.match(/<p>([\s\S]*?)<\/p>/)[1]), espiritu: +x.match(/<b>(\d+)<\/b> de Espíritu/)?.[1] || 0, jefes: +x.match(/jefes&nbsp;(\d+)/)?.[1] || 0, ascendencia: +x.match(/ascendencia&nbsp;(\d+)/)?.[1] || 0}));
  return {pasos, filas, a: n => filas.findLast(x => x.n <= n) ?? filas[0]};
};
const conFicha = Object.keys(ventana.ATLAS.builds).filter(id => ventana.ATLAS.builds[id].ejercito.campana.filas.length);
// Pasó: del 1 al 11 salía la fila del 12, con un Enjambre voraz que aún no se puede tener. Y del 46 al 64, la del 45: al lado, el paso decía «Nivel 52: Clérigo, y cambia todo el Espíritu a Brutos»
test('«Tu ejército» no enseña ninguna tropa antes de que la puedas tener, y cambia el mismo día que el paso que lo dice', () => {
  const DESDE = [[/Pirómano|Lobos de Acometida/, 6], [/Enjambre voraz|Estandarte de guerra/, 10], [/Espíritus encolerizados|Emboscador|Soldados? de terracota|Protector salvaje|Kelari/, 22], [/Serpiente/, 24], [/Manada de lobos|Zombis/, 26], [/Desgarrador/, 31], [/Hormigas? picadora/, 34], [/Jabalí/, 35], [/Sabueso infernal|Puñoplateado/, 38], [/Magos? de escarcha/, 14], [/Magos? de tormentas/, 41], [/Guardias? vaal/, 43], [/Elemental/, 44], [/Clérigo|Bruto|Avispa/, 52], [/Lobo azmeriano/, 62], [/del acto 6/, 64]];
  const PASOS = [[/Pirómanos/, /Pirómanos/], [/^Nivel 6: Acometida/, /Lobos de Acometida/], [/^Nivel 10: Enjambre voraz/, /Enjambre voraz/], [/, Estandarte de guerra|vuelve a poner el estandarte/, /Estandarte de guerra/], [/Espíritus encolerizados/, /Espíritus encolerizados/], [/captura (un )?Emboscador/i, /Emboscadores/], [/Soldado de terracota/, /Soldados de terracota/], [/Arma viviente/, /Arma viviente/], [/por una Serpiente/, /Serpientes/], [/zombis/, /Zombis/], [/Manada de lobos/, /Manada de lobos/], [/Desgarradores/, /Desgarrador/], [/captura una Hormiga/, /Hormigas picadoras/], [/captura un Jabalí/, /Jabalíes/], [/sabueso/, /Sabueso infernal/], [/Puñoplateado/, /Puñoplateado/], [/^Nivel 14: Magos de escarcha/, /Magos de escarcha/], [/Magos? de tormentas/, /Magos? de tormentas/], [/una Guardia vaal(?!.*aunque no te haga falta)/, /Guardias? vaal/], [/Elemental de sangre/, /Elementales/], [/Clérigo/, /Clérigo/], [/Brutos?\b(?! te cabe)/, /Bruto/], [/Avispa abrumadora/, /Avispas/], [/Efigie de Sylvan/, /Lobo azmeriano/], [/Nexo de pesadilla/, /del acto 6/]];
  let vistas = 0;
  for (const id of conFicha) {
    const {pasos, filas, a} = ficha(id), primera = filas.find(f => !/^Hasta el nivel/.test(f.tropa)); assert.equal(filas[0].n, 1, id);
    for (let n = 1; n < 65; n++) { const {tropa} = a(n); if (n < primera.n) { assert.match(tropa, new RegExp(`^Hasta el nivel ${primera.n} peleas tú\\. Entonces llegan? `), `${id}, nivel ${n}`); continue; } for (const [t, desde] of DESDE) if (n < desde) assert.doesNotMatch(tropa, t, `${id}, nivel ${n}`); }
    for (const p of pasos) if (p.n < 65) for (const [dice, tropa] of PASOS) if (dice.test(p.t)) { assert.match(a(p.n).tropa, tropa, `${id}, nivel ${p.n}: ${p.t}`); vistas++; }
  }
  assert.ok(vistas > 70, `solo ${vistas}`);
});
test('«A tu nivel» y «¿Vas bien?» dicen lo mismo en cada nivel de la tabla', () => {
  for (const id of conFicha) for (const f of niveles(id)) { const x = ficha(id).a(f.nivel); assert.deepEqual([x.espiritu, x.tropa], [f.espiritu, f.tropa.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()], `${id}, nivel ${f.nivel}`); }
});
test('ningún paso manda usar una habilidad que a ese nivel todavía no se puede tallar', {skip: !existsSync(join(RAIZ, 'herramientas/datos/pob')) && 'faltan los datos del juego'}, async () => {
  const [{desde}, gema, nom, {TROPAS}] = (await Promise.all(['./atributos.cjs', './fuente-gemas.cjs', './nombres.cjs', './tropas.cjs'].map(f => import(f)))).map(m => m.default), gemas = readFileSync(join(RAIZ, 'herramientas/datos/pob/Gems.lua'), 'utf8').matchAll(/\n\t\tname = "([^"]+)"/g), nivel = new Map(); let vistas = 0;
  for (const [, en] of gemas) { const g = gema(en); if (!g || g.tags.support || !g.Tier) continue; let es; try { es = nom(en); } catch { continue; } if (es && es !== en) nivel.set(es, desde(en)); }
  for (const id of conFicha) for (const p of ficha(id).pasos) for (const [es, n] of nivel) if (new RegExp(`(?<!\\p{L})${es}(?!\\p{L})`, 'u').test(p.t)) { assert.ok(n <= p.n, `${id}, nivel ${p.n}: ${es} es de nivel ${n}`); vistas++; }
  assert.ok(vistas > 100, `solo ${vistas}`);
});
// Pasó: la comparación entre ascendencias estaba en una tabla de la clase, plegada, y un lector no supo cuál era la buena para Cortejo fúnebre
test('cada ejército dice en su cabecera qué ascendencia coger y, sin desplegar nada, en qué orden y cuánto cambia con las demás', () => {
  const lados = {}; for (const id of conFicha) {
    const {clase, asc} = ventana.ATLAS.builds[id], html = lee(`clases/${clase}.html`).split(`id="${id}" data-build`)[1].split('</article>')[0], donde = html.indexOf(`id="${id}-ascendencia"`), s = html.slice(donde).split('</section>')[0], limpio = x => x.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').replace(/ ([.,])/g, '$1').trim();
    const cabecera = limpio(html.split('</header>')[0]); assert.ok(donde > 0 && donde < html.indexOf('<div class="temas"'), id); assert.ok(s.includes(`<h3>Tu ascendencia: ${asc}</h3>`), id);
    const dice = limpio(s.match(/<h3>[\s\S]*?<\/h3><p>([\s\S]*?)<\/p>/)[1]), pasos = [...s.split('<details>')[0].matchAll(/<li><h4>([^<]+)</g)]; assert.ok(pasos.length >= 3, id);
    const filas = [...s.matchAll(/<tr><th scope="row">([\s\S]*?)<\/th><td>([^<]+)<\/td><td>([^<]+)<\/td><td>([^<]+)<\/td>/g)].map(([, n, ...v]) => [limpio(n), ...v.map(x => x === 'Igual' ? 0 : +x.replace('−', '-').replace(/[^\d+-]/g, ''))]), {columnas, filas: tabla} = ventana.ATLAS.ascendencias[clase]; assert.equal(filas.length, columnas.length - 1, id); assert.ok(filas.every(f => f.slice(1).every(Number.isFinite)), id);
    // Quien dice ser la mejor no tiene otra ascendencia que la gane andando y contra jefes, y quien no lo es dice con cuál rinde más. A los arqueros, que son para mapas, no los puede ganar ninguna contra los grupos
    const ajenas = filas.filter(([n]) => !n.startsWith(asc)), gana = ajenas.filter(([, a, g, j]) => /-(?:asala|arqueros)$/.test(id) ? g > 3 : a >= 0 && j >= 0 && a + j > 6); if (/^Es la mejor para este ejército/.test(dice)) assert.deepEqual(gana, [], id); else { const m = dice.match(/^Con (.+?), la misma tropa rinde un \d+ % más/); assert.ok(m && ajenas.some(([n, a, , j]) => n === m[1] && a + j > 6), `${id}: ${dice}`); }
    assert.match(cabecera, new RegExp(`Tu ascendencia: ${asc}, ${/^Es la mejor/.test(dice) ? 'la mejor para este ejército' : 'aunque con .+ rinde un \\d+ % más'}\\. Qué coger, y cuánto pierdes con otra`), id);
    lados[/^Es la mejor/.test(dice)] = (lados[/^Es la mejor/.test(dice)] || 0) + 1;
    // En la tabla de la clase, la mejor de cada fila es 100
    for (const f of tabla) assert.equal(Math.max(...Object.values(f.v)), 100, f.id);
  }
  assert.ok(lados.true > 15 && lados.false > 1, JSON.stringify(lados));
});
// Pasó: se comparaba con la unción guardada junto al árbol, que comparten varios ejércitos, y no con la que recomienda la guía. El Liche salía hasta 7 puntos por debajo de lo que da
test('la comparación entre ascendencias parte del mismo ejército que la guía, con su misma unción', {skip: !existsSync(join(RAIZ, 'herramientas/datos/pob')) && 'faltan los datos del juego'}, async () => {
  const [{evalua, ascendencias}, {builds}] = (await Promise.all(['./evalua.cjs', './plan-calculo.cjs'].map(f => import(f)))).map(m => m.default);
  const distinta = conFicha.filter(id => B[id].uncion.es !== A.n[JSON.parse(lee(`herramientas/datos/res/${builds[id].arbol}.json`)).uncion][NOMBRE]); assert.ok(distinta.length > 1, String(distinta));
  for (const id of distinta) { const {asc} = builds[id].o, [{v}] = ascendencias(ventana.ATLAS.builds[id].clase, [id], [asc]), e = evalua(id); for (const m of ['andando', 'jefe']) assert.ok(Math.abs(v[asc][m] / e[m] - 1) < 1e-9, `${id}: ${m}, ${v[asc][m]} y ${e[m]}`); }
});
// Pasó: la lista ponía los Espíritus encolerizados y no decía que los saca el Magus, y un lector preguntó quién los invoca
test('«Cómo sale cada uno» dice quién saca a cada tropa que no te sigue siempre, y quién te la da si no la tallas', () => {
  const NO_SIGUEN = /^(Enjambre voraz|Espíritus encolerizados|Exhumar|Zombi|Acometida|Engaño de Kelari|Fuego de apoyo|Estandarte de guerra|Manifestar arma)$/; let vistas = 0, dadas = 0;
  for (const id of conFicha) {
    const html = lee(`clases/${ventana.ATLAS.builds[id].clase}.html`), trozo = s => html.split(`id="${id}-${s}"`)[1].split('</section>')[0], frases = [...trozo('ejercito').split('Cómo sale cada uno')[1].split('</ul>')[0].matchAll(/<li>([^<]+)/g)].map(m => m[1]);
    assert.deepEqual([...trozo('nivel').split('class="salen"')[1].split('</ul>')[0].matchAll(/<li data-va="[\d -]+">([^<]+)/g)].map(m => m[1]), frases, id); assert.match(frases.at(-1), /^Los demás te siguen siempre/, id);
    const tropas = new Set(Object.values(ventana.ATLAS.builds[id].ejercito).flatMap(x => x.filas.filter(f => f.uds).map(f => f.es)));
    for (const es of tropas) if (NO_SIGUEN.test(es)) { assert.ok(frases.some(f => f.includes(es)), `${id}: ${es}`); vistas++; }
    for (const [, es, quien] of trozo('gemas').matchAll(/<h5><b>([^<]+)<\/b> <span class="en">[^<]+<\/span><\/h5><p class="coste">Lo da (?:la|el) ([^,]+), sin Espíritu/g)) if (tropas.has(es)) { assert.ok(frases.some(f => f.includes(es) && f.includes(quien)), `${id}: ${es}, de ${quien}`); dadas++; }
  }
  assert.ok(vistas > 40 && dadas > 12, `solo ${vistas} y ${dadas}`);
});
// Pasó: contaba el Espíritu de Ignagduk desde el 37, y su zona es de nivel 40. Las zonas y lo que da cada jefe, de los datos de PathFinder. Se admite entrar un nivel antes
test('el Espíritu de cada jefe cuenta desde el nivel de su zona', () => {
  const modulo = (f, n) => new Function(`${readFileSync(join(RAIZ, '../pathfinder/src', f), 'utf8')};return ${n}`)(), Areas = modulo('areas.js', 'Areas'), jefes = [...readFileSync(join(RAIZ, '../pathfinder/src/permanents.js'), 'utf8').matchAll(/\{act:\d,zone:'(\w+)',[^}]*?type:'spirit',value:(\d+)/g)].map(m => [Areas.level(m[1]), +m[2]]), hasta = n => jefes.filter(x => x[0] <= n).reduce((s, x) => s + x[1], 0);
  assert.deepEqual(jefes.map(x => x[1]), [30, 30, 40]);
  for (const id of conFicha) { const {a} = ficha(id); for (let n = 1; n < 65; n++) { const f = a(n); if (f.espiritu) assert.ok(f.jefes >= hasta(n) && f.jefes <= hasta(n + 1), `${id}, nivel ${n}: ${f.jefes}`); } }
});

// Pasó: a la Bruja le salían desde el 65 los dos esbirros que caben con Voluntad de Beidat, que da la cuarta
test('«A tu nivel» no cuenta la cuarta ascendencia hasta el 75, y ese día lo dice un paso', () => {
  const conBeidat = conFicha.filter(id => lee(`clases/${ventana.ATLAS.builds[id].clase}.html`).split(`id="${id}-ascendencia"`)[1].split('</section>')[0].includes('Voluntad de Beidat')); assert.equal(conBeidat.length, 10);
  for (const id of conBeidat) { const {a} = ficha(id); assert.deepEqual([65, 74].map(n => a(n).ascendencia), [0, 0], id); assert.equal(a(75).espiritu - a(74).espiritu, a(75).ascendencia, id); assert.ok(a(75).ascendencia > 60, id); }
  for (const id of conFicha) assert.deepEqual(ficha(id).pasos.filter(p => /cuarta ascendencia/i.test(p.t)).map(p => p.n), [75], id);
  // Y cada paso de ascendencia lleva a dónde se hace la prueba. Está en «Cómo se hace», que abre los pasos de PathFinder
  for (const id of conFicha) { const h = lee(`clases/${ventana.ATLAS.builds[id].clase}.html`); assert.equal((h.split(`id="${id}-nivel"`)[1].split('</section>')[0].match(/>Dónde se hace la prueba</g) || []).length, 4, id); assert.match(h.split(`id="${id}-ascendencia"`)[1].split('</section>')[0], /manual\.html#pruebas/, id); }
  const pruebas = lee('manual.html').split('id="pruebas"')[1].split('</section>')[0]; assert.match(pruebas, /pathfinder\/index\.html#mejoras/); for (const n of ['Las sekhemas, en el acto 2', 'El templo de Caos, en el acto 3', 'La tercera', 'La cuarta']) assert.ok(pruebas.includes(n), n);
});

// «Tus gemas»: qué habilidades y qué asistencias hay puestas a un nivel
const va = (x, n) => x.va.split(' ').some(r => { const [a, z] = r.split('-'); return +a <= n && n <= +z; });
const gemasDe = id => { const f = lee(`clases/${ventana.ATLAS.builds[id].clase}.html`).split(`id="${id}-nivel"`)[1].split('</section>')[0]; return [...f.matchAll(/<li data-va="([^"]+)"><b data-en="([^"]+)">([^<]+)<\/b>(.*?)<\/li>/g)].map(([, v, en, es, l]) => ({va: v, en, es, sop: [...l.matchAll(/data-va="([^"]+)" data-en="([^"]+)"/g)].map(m => ({va: m[1], en: m[2].replace(/&#39;/g, "'")}))})); };
test('«Tus gemas» lleva las de tu ejército a cada nivel, con las asistencias que ya caben y se pueden tallar', () => {
  const DESDE = {1: 1, 2: 16, 3: 33, 4: 45, 5: 55}, huecos = n => n < 25 ? 2 : n < 45 ? 3 : n < 65 ? 4 : 5, IGUAL = {'Arma viviente': 'Manifestar arma', 'Lobos de Acometida': 'Acometida'}, SOLAS = ['Lobos de Acometida', 'Enjambre voraz', 'Espíritus encolerizados', 'Sabueso infernal', 'Mago de tormentas esqueleto', 'Clérigo esqueleto', 'Manada de lobos', 'Protector salvaje', 'Engaño de Kelari', 'Fuego de apoyo', 'Estandarte de guerra', 'Lobo azmeriano', 'Arma viviente'];
  const ESPECTRO = /\d (Emboscador|Hormigas? picadora|Guardias? vaal|Serpiente|Elemental|Jabalí|Saqueador|Enjambres de plaga|Avispa|Arbalestero|Soldados? de terracota|Asesinos? orok|Guardias? eternos?|Tirador(?:es)? maraketh)|Guardias? vaal|Fanático de caos/; let vistas = 0;
  for (const id of conFicha) {
    const gemas = gemasDe(id), {a} = ficha(id), html = lee(`clases/${ventana.ATLAS.builds[id].clase}.html`), nivelDe = Object.fromEntries([...html.matchAll(/data-en="([^"]+)">[^<]+<\/span><small>(\d)<\/small>/g)].map(m => [m[1], +m[2]])); assert.ok(gemas.length > 3, id);
    for (let n = 1; n <= 90; n++) {
      const {tropa} = a(n), puestas = gemas.filter(g => va(g, n)); if (/^Hasta el nivel/.test(tropa)) { assert.deepEqual(puestas, [], `${id}, nivel ${n}`); continue; }
      for (const x of SOLAS) assert.equal(puestas.some(g => g.es === (IGUAL[x] || x)), tropa.replace('Magos de tormentas', 'Mago de tormentas').replace('Clérigos', 'Clérigo').includes(x), `${id}, nivel ${n}: ${x}`);
      assert.equal(puestas.some(g => g.es === 'Vincular espectro'), ESPECTRO.test(tropa), `${id}, nivel ${n}: ${tropa}`);
      for (const g of puestas) { const l = g.sop.filter(x => va(x, n)); assert.ok(l.length && l.length <= huecos(n), `${id}, nivel ${n}: ${g.es} lleva ${l.length}`); for (const x of l) if (nivelDe[x.en]) { assert.ok(n >= DESDE[nivelDe[x.en]], `${id}, nivel ${n}: ${x.en}`); vistas++; } }
    }
  }
  assert.ok(vistas > 20000, `solo ${vistas}`);
});
// Pasó: a la Hechicera le salían gemas de una ascendencia antes de tenerla. Navira y su Fractura llegan con la segunda
test('«Tus gemas» no enseña lo que da una ascendencia hasta que la tienes', () => {
  for (const id of ['hechicera-plaga', 'hechicera-arena']) assert.deepEqual(gemasDe(id).filter(g => /^Navira/.test(g.en)).map(g => g.va), ['38-90', '38-90'], id);
});
/* Pasó: el truco para jefes de cinco clases mandaba tallar dos Guerreros esqueleto para clavar en ellos la Ofrenda de dolor, y en el archivo del juego de Arena y sangre no salía ningún esqueleto. Desde la 0.2.0 los Guerreros no se tallan: los dan siete bases de cetro, y de las nuestras, solo el traqueteante */
test('quien lleva una ofrenda tiene a la vez un esqueleto al que clavarla, en la guía y en el archivo del juego', () => {
  let vistas = 0;
  for (const id of conFicha) {
    const gemas = gemasDe(id), ofrendas = gemas.filter(g => / Offering$/.test(g.en)), juego = JSON.parse(lee(`builds/${id}.build`)).skills.map(s => s.id); assert.equal(juego.some(i => /Offering$/.test(i)), ofrendas.length > 0, id); if (!ofrendas.length) continue;
    assert.ok(juego.some(i => /SkillGemSkeletal/.test(i)), id); if (lee(`clases/${ventana.ATLAS.builds[id].clase}.html`).split(`id="${id}" data-build`)[1].split('</article>')[0].includes('Cetro traqueteante')) continue;
    for (const o of ofrendas) for (let n = 1; n <= 90; n++) if (va(o, n)) { assert.ok(gemas.some(g => /^Skeletal /.test(g.en) && va(g, n)), `${id}, nivel ${n}: ${o.es} sin esqueleto`); vistas++; }
  }
  assert.ok(vistas > 30, `solo ${vistas}`);
});
test('ninguna página manda tallar lo que solo da un cetro, un objeto o una ascendencia, y los Guerreros esqueleto solo los tiene quien lleva el cetro que los da', async () => {
  const nom = (await import('./nombres.cjs')).default, propias = comun.PROPIAS.map(en => nom(en)).filter(es => es !== 'Guerrero esqueleto'), web = readdirSync(RAIZ).filter(f => f.endsWith('.html')).concat(paginas.filter(p => p.startsWith('clases/'))), TALLAR = 'tall(?:a|as|ar|e|es|en|ado|ada|ados|adas)';
  for (const p of web) for (const frase of lee(p).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').split(/[.;]\s/)) { assert.doesNotMatch(frase, new RegExp(`\\b${TALLAR}\\b[^:]{0,25}\\bguerreros?\\b|\\bguerreros?(?: esqueletos?)? ${TALLAR}\\b`, 'i'), p); for (const es of propias) assert.ok(!new RegExp(`\\b${TALLAR} (?:el |la |un |una |tu )?${es}\\b`, 'i').test(frase), `${p}: ${frase}`); }
  for (const id of conFicha) if (Object.values(ventana.ATLAS.builds[id].ejercito).some(x => x.filas.some(f => f.t === 'guerrero' && f.uds))) assert.ok(lee(`clases/${ventana.ATLAS.builds[id].clase}.html`).split(`id="${id}" data-build`)[1].split('</article>')[0].includes('Cetro traqueteante'), id);
});
test('el archivo del juego y «Tus gemas» ponen las mismas asistencias a cada nivel', {skip: !existsSync(join(RAIZ, 'herramientas/datos/pob')) && 'faltan los datos del juego'}, async () => {
  const gema = (await import('./fuente-gemas.cjs')).default; let vistas = 0;
  for (const id of conFicha) { const {skills} = JSON.parse(lee(`builds/${id}.build`)); for (const g of gemasDe(id)) {
    const s = skills.find(x => x.id === (g.en === 'Bind Spectre' ? 'Metadata/Items/Gems/SkillGemBindSpectre' : gema(g.en.replace(/&#39;/g, "'"))?.gameId)); if (!s || /^Tame Beast/.test(g.en)) continue;
    for (let n = 1; n <= 90; n++) if (va(g, n)) { assert.deepEqual(s.support_skills.filter(x => x.level_interval[0] <= n && n <= x.level_interval[1]).map(x => x.id).sort(), g.sop.filter(x => va(x, n)).map(x => gema(x.en).gameId).sort(), `${id}, nivel ${n}: ${g.es}`); vistas++; } } }
  assert.ok(vistas > 5000, `solo ${vistas}`);
});

// Pasó: Aluvión de aceite es de grado 9, y «Tus gemas» lo descartaba como si fuera una asistencia que aún no se puede tallar. Es la habilidad con la que dispara el Recipiente
test('«Tus gemas» enseña las dos habilidades que van dentro del Recipiente y del Protector, y su ficha dice con qué se tallan', () => {
  for (const [id, en, dentro, pestaña] of [['cazadora-zoo', 'Spirit Vessel', ['Oil Barrage', 'Devour'], 'Primalismo'], ['monje-llama', 'Keeper of the Flame', ['Falling Thunder', 'Storm Wave'], 'Bastón']]) {
    const g = gemasDe(id).find(g => g.en === en), fichas = lee(`clases/${ventana.ATLAS.builds[id].clase}.html`).split(`id="${id}-gemas"`)[1].split('</section>')[0];
    assert.deepEqual(g.sop.filter(x => dentro.includes(x.en)), dentro.map(x => ({va: g.va, en: x})), id);
    assert.match(fichas, new RegExp(`class="en">${en}</span></h5><p class="coste">[^<]*<br>Lo que le engarzas: gemas de habilidad, pestaña ${pestaña}<`), id);
  }
});
// Hasta el 42 lleva animales que muerden, y «A tu nivel» les daba las gemas de la Guardia vaal
test('los animales de paso del Monje no llevan las asistencias de lanzar granadas', () => {
  const [guardia, paso] = gemasDe('monje-llama').filter(g => g.en === 'Bind Spectre'); assert.deepEqual([guardia.va, paso.va], ['43-90', '22-42']);
  assert.ok(guardia.sop.some(x => x.en === 'Multishot II')); assert.ok(paso.sop.length && !paso.sop.some(x => /Multishot|Projectile/.test(x.en)), JSON.stringify(paso.sop));
});
// Las llamas solo llegan al ejército por la Máscara hueca o por Remanentes altruistas, que no se talla hasta el 55
test('el Monje reparte sus llamas todos los días: hasta el 54, con la máscara, y desde el 55, con la asistencia', () => {
  const llamas = gemasDe('monje-llama').find(g => g.en === 'Into the Breach'), lleva = n => llamas.sop.filter(x => va(x, n)).some(x => x.en === 'Selfless Remnants'); assert.equal(llamas.va, '22-90'); assert.deepEqual([54, 55, 90].map(lleva), [false, true, true]);
  const mascara = JSON.parse(lee('builds/monje-llama.build')).inventory_slots.filter(s => s.unique_name === 'The Hollow Mask').map(s => s.level_interval); assert.ok(mascara[0][0] <= 22, String(mascara)); assert.equal(mascara.at(-1)[1], 54);
});
test('las pasivas de remanentes solo suben al ejército que reparte llamas, y nunca pasa de diez encendidas', {skip: !existsSync(join(RAIZ, 'herramientas/datos/pob')) && 'faltan los datos del juego'}, async () => {
  const [{prepara, calcula}, {builds}] = (await Promise.all(['./ejercito.cjs', './plan-calculo.cjs'].map(f => import(f)))).map(m => m.default), REMANENTES = {Rf: 40, Ro: 25, Rd: 15, Rr: 100};
  for (const [id, b] of Object.entries(builds)) { const q = b.equipo.final; if (!q.plan.length) continue; const cuenta = prepara({...q, fino: 1}, b.perfil), sube = cuenta(REMANENTES).andando / cuenta({}).andando; assert.ok(q.llamas ? sube > 1.2 : sube === 1, `${id}: ${sube}`); }
  const {perfil, equipo: {final}} = builds['monje-llama'], n = S => calcula(final, S, perfil).llamas.n, [sin, con, todas] = [{}, REMANENTES, {Rf: 0, Ro: 1e4, Rr: 1e4}].map(n); assert.ok(sin > 5 && con > sin && todas > con && todas <= 10, [sin, con, todas].join());
  // Sin ellas, el Monje pega lo mismo que las otras dos ascendencias
  const apagadas = calcula({...final, llamas: null}, {}, perfil), encendidas = calcula(final, {}, perfil); assert.ok(encendidas.andando / apagadas.andando > 1.5, String(encendidas.andando / apagadas.andando));
});

// Pasó: el cinturón del Génesis es la segunda o la tercera pieza que más vale en mapas, y solo una nota al pie de una tabla decía de dónde sale
test('el cinturón y el anillo del Génesis, y la unción, llevan a cómo se consiguen', () => {
  const manual = lee('manual.html'); for (const id of ['genesis', 'uncion']) assert.ok(manual.includes(`id="${id}"`), id); let piezas = 0;
  for (const id of conFicha) {
    const h = lee(`clases/${ventana.ATLAS.builds[id].clase}.html`), [arbol, equipo] = ['arbol', 'objetos'].map(s => h.split(`id="${id}-${s}"`)[1].split('</section>')[0]); assert.match(arbol, /manual\.html#uncion/, id);
    for (const [p] of equipo.matchAll(/<article class="pieza"[\s\S]*?<\/article>/g)) if (/Regalo del vientre/.test(p)) { assert.match(p, /manual\.html#genesis/, id); piezas++; }
  }
  assert.ok(piezas > 60, `solo ${piezas}`);
});
test('el Prisma de creencia sale en Objetos con las cifras de las guías, y la Cazadora no lo lleva', () => {
  const v = paginas.filter(p => p.startsWith('clases/')).flatMap(p => [...lee(p).matchAll(/Prisma de creencia con niveles para los espectros: con \+2, el daño sube un (\d+)\s%/g)].map(m => +m[1])), [, a, z] = lee('objetos.html').match(/Espectros<\/dt><dd>De un (\d+) a un (\d+)\s%/);
  assert.ok(v.length > 10); assert.deepEqual([Math.min(...v), Math.max(...v)], [+a, +z]); assert.doesNotMatch(lee('clases/cazadora.html'), /Prisma de creencia/);
  // Los Guerreros los da el cetro: no están entre lo que puede tocar
  for (const p of paginas) assert.doesNotMatch(lee(p), /Prisma de creencia con \+2 a Guerrero/, p);
});
// Los zombis se levantan con el otro set de armas y se quedan sin los niveles del cetro. El prisma se los devolvía además de dar los suyos, y prometía hasta un 56 %
test('el Prisma de creencia da dos niveles a los zombis, y no seis', () => {
  const h = lee('clases/bruja.html'); let n = 0;
  for (const id of ['bruja-zombis', 'bruja-liche', 'bruja-cortejo']) {
    const trozo = a => h.split(`id="${id}-${a}"`)[1].split('</section>')[0], uno = +trozo('dinero').match(/Levantar zombi, a nivel 21[\s\S]*?(\d+)\s%<\/td>/)[1], dos = trozo('mejoras').match(/Prisma de creencia con \+2 a Levantar zombi[\s\S]*?\+([\d,]+)\s%/);
    if (dos) { n++; assert.ok(+dos[1].replace(',', '.') < 4 * uno, `${id}: un nivel da un ${uno} %, y dos, un ${dos[1]} %`); }
  }
  assert.ok(n);
});

// Golpe de gracia II salía para campaña, y pide una gema sin tallar que no cae hasta el acto 5
test('cada asistencia sale en el archivo del juego cuando ya se puede tallar, y nunca hay más de las que caben', () => {
  const desde = {1: 1, 2: 16, 3: 33, 4: 45, 5: 55}, huecos = n => n < 25 ? 2 : n < 45 ? 3 : n < 65 ? 4 : 5; let vistas = 0;
  for (const id of Object.keys(B)) for (const {id: gema, support_skills: l = []} of JSON.parse(lee(`builds/${id}.build`)).skills) {
    for (const a of l) { const nivel = a.additional_text.match(/sin tallar de nivel (\d)/); assert.ok(a.level_interval[0] >= (nivel ? desde[nivel[1]] : 65), `${id}: ${a.id} desde nivel ${a.level_interval[0]}`); vistas++; }
    for (let n = 1; n <= 100; n++) { const lleva = l.filter(a => a.level_interval[0] <= n && n <= a.level_interval[1]).map(a => a.id); assert.ok(lleva.length <= huecos(n) && new Set(lleva).size === lleva.length, `${id}, ${gema}, nivel ${n}: ${lleva}`); }
  }
  assert.ok(vistas >= 800, `solo ${vistas} asistencias`);
});

test('lo que se engarza hasta el acto 3 ya se puede tallar en el acto 3', () => {
  for (const p of paginas.filter(p => p.startsWith('clases/'))) for (const [, l] of lee(p).matchAll(/Hasta el acto 3<\/p><ul class="aux">(.*?)<\/ul>/g)) for (const [, nombre, nivel] of l.matchAll(/<\/i>([^<]+)<small>(\d)<\/small>/g)) assert.ok(+nivel <= 3, `${p}: ${nombre} es de nivel ${nivel}`);
});
test('cada guía explica de dónde sale todo su Espíritu', () => {
  let vistas = 0;
  for (const p of paginas) for (const [, tabla] of lee(p).matchAll(/De dónde sale el Espíritu<\/h4>\s*(<table[\s\S]*?<\/table>)/g)) {
    const suma = t => [...t.matchAll(/<tr>[\s\S]*?<\/tr>/g)].map(([f]) => [...f.matchAll(/<td>([\d.·]+)<\/td>/g)].map(x => +x[1].replace('.', '').replace('·', 0))).filter(f => f.length).reduce((a, f) => a.map((x, i) => x + f[i]), [0, 0, 0]);
    assert.deepEqual(suma(tabla.match(/<tbody>[\s\S]*<\/tbody>/)[0]), suma(tabla.match(/<tfoot>[\s\S]*<\/tfoot>/)[0]), p); vistas++;
  }
  assert.equal(vistas, Object.values(ventana.ATLAS.builds).filter(b => b.andando).length);
});

// Frenesí voraz pide esbirros que puedan recibir daño y al Enjambre voraz nadie lo toca. Desde el 1.0.1 ya no lo cuenta ni por error
test('el Enjambre voraz no lleva Frenesí voraz en ninguna guía', () => {
  let vistos = 0; for (const p of paginas) for (const [, g] of lee(p).matchAll(/<div class="gema"[^>]*>([\s\S]*?)<\/details><\/div>/g)) { if (!g.includes('Ravenous Swarm')) continue; vistos++; assert.doesNotMatch(g.replace(/<p>[\s\S]*$/, ''), /Feeding Frenzy/, p); }
  assert.ok(vistos >= 10, `solo ${vistos} fichas del enjambre`);
});

test('a cada ejército se llega desde la lista de su clase o desde «Cambiar de ejército», y diez de la Bruja y los tres del Druida comparten árbol', () => {
  for (const [clase, comparten] of [['bruja', [1, 10]], ['druida', [3]]]) {
    const h = lee(`clases/${clase}.html`), ids = [...h.matchAll(/<article class="build" id="([^"]+)"/g)].map(x => x[1]), [filas, cambiar] = ['ejercitos', 'cambiar'].map(x => h.match(new RegExp(`<section class="bloque" id="${x}">[\\s\\S]*?</section>`))[0]);
    for (const id of ids) for (const donde of [cambiar, filas]) assert.ok(donde.includes(`href="#${id}"`), id); const lista = filas.match(/<ol class="candidatos">[\s\S]*?<\/ol>/)[0]; assert.equal(ids.filter(id => lista.includes(`href="#${id}"`)).length, Math.min(10, ids.length), clase);
    assert.deepEqual([...new Set(ids.map(id => B[id].ruta.join()))].map(r => ids.filter(id => B[id].ruta.join() === r).length).sort(), comparten);
  }
});

// Quien llega nuevo no sabe elegir entre once. Se le dice uno, el mismo en los tres sitios por los que entra
test('hay un solo ejército para empezar, y lo dicen su clase, el índice y la portada', () => {
  const [[id, b], ...mas] = Object.entries(ventana.ATLAS.builds).filter(([, b]) => b.empieza); assert.equal(mas.length, 0); assert.doesNotMatch(b.empieza, /\{/);
  for (const [f, href] of [[`clases/${b.clase}.html`, `#${id}`], ['index.html', `clases/${b.clase}.html#${id}`]]) assert.ok(lee(f).includes(`<p class="aviso primero"><span>¿No sabes cuál? Empieza por <a href="${href}">`), f);
  assert.equal((lee(`clases/${b.clase}.html`).match(/>Para empezar</g) || []).length, 1); assert.ok(lee('../portal/index.html').includes('id="primero"'));
});

// Como lo pidió Ghenwy: diez como mucho, por la media de las cuatro medidas, y quien es el mejor de todos en algo no se queda fuera aunque no entre en los diez
test('la lista de cada clase va por nota y no esconde a quien es el mejor en algo', () => {
  for (const {id, builds} of aFondo) {
    const h = lee(`clases/${id}.html`), nota = i => ventana.ATLAS.builds[i].nota, medidas = i => ['campana', 'andando', 'grupo', 'jefe'].map(k => ventana.ATLAS.builds[i][k]);
    for (const i of builds) assert.equal(nota(i), Math.round(medidas(i).reduce((s, v) => s + v) / 4), i);
    if (builds.length < 2) { assert.doesNotMatch(h, /id="ejercitos"/, id); continue; }
    const [diez, aparte = ''] = h.match(/<section class="bloque" id="ejercitos">[\s\S]*?<\/section>/)[0].split('<ul class="candidatos">'), ids = s => [...s.matchAll(/<li><a href="#([\w-]+)">/g)].map(m => m[1]), salen = ids(diez);
    assert.ok(salen.length <= 10, id); assert.deepEqual(salen, [...salen].sort((a, b) => nota(b) - nota(a)), id);
    for (const i of builds) if (medidas(i).includes(100)) assert.ok(salen.includes(i) || ids(aparte).includes(i), i);
  }
});
// Un tema plegado tiene que decir qué guarda sin abrirlo, y nada de una guía puede quedar fuera de los suyos
test('cada ejército enseña qué hacer a tu nivel y pliega lo demás en temas que dicen qué guardan', () => {
  for (const {id, builds} of ventana.ATLAS.clases) {
    const h = lee(`clases/${id}.html`), ids = [...h.matchAll(/ id="([^"]+)"/g)].map(m => m[1]); assert.equal(new Set(ids).size, ids.length, `${id}: ids repetidos`);
    for (const [, tema, titulo, dice] of h.matchAll(/<details class="tema" id="([^"]+)"[^>]*><summary><h3>([^<]+)<\/h3><span>([\s\S]*?)<\/span><\/summary>/g)) { assert.ok(titulo && dice.split(' ').length > 4, tema); assert.doesNotMatch(dice, /undefined|NaN|\{/, tema); }
    for (const b of builds) {
      const ficha = h.split(`<article class="build" id="${b}"`)[1].split('<article class="build"')[0], fuera = ficha.split('<div class="temas"')[0];
      for (const parte of ['jugar', 'gemas', 'equipo', 'arbol', 'fuentes']) assert.ok(ficha.includes(`id="tema-${b}-${parte}"`), `${b}: falta ${parte}`);
      // A la vista, solo la ficha, tu ascendencia y «A tu nivel»
      assert.ok((fuera.match(/<section /g) || []).length < 3, b); assert.ok(fuera.includes(`id="${b}-ascendencia"`), b); assert.match(fuera, /download>Descargar para el juego</, b);
    }
  }
});

// Cada clase va por su camino: el Druida no acaba con los esqueletos ni los demonios de la Bruja
test('los ejércitos del Druida son solo de animales', () => {
  const {clases, builds} = ventana.ATLAS;
  for (const id of clases.find(c => c.id === 'druida').builds) for (const {filas} of Object.values(builds[id].ejercito)) { assert.ok(filas.some(f => f.t === 'lobos'), id); for (const f of filas) assert.doesNotMatch(f.es, /esqueleto|zombi|sabueso|encolerizado|Guardia vaal/i, id); }
});
// Pasó: a nivel 12, la Bruja contaba los Huesos de Ullr y el Timbre, que piden 16, y le cabía un arquero de más
test('la tabla «¿Vas bien?» no cuenta en ninguna fila una pieza que todavía no se puede llevar', {skip: !existsSync(join(RAIZ, 'herramientas/datos/pob')) && 'faltan los datos del juego'}, async () => {
  const {subida} = (await import('./subida.cjs')).default; let vistas = 0;
  for (const [id, b] of Object.entries(B)) {
    if (!ventana.ATLAS.builds[id].ejercito.campana.filas.length) continue;
    for (const f of subida(id, b.ruta, [1, 2, 10, 12, 16, 22, 26, 34, 38, 45, 52, 58, 62, 64])) for (const en of f.piezas) { const o = ventana.EQUIPO.objetos[en]; assert.ok(o, en); assert.ok(o.nivel <= f.nivel, `${id}, nivel ${f.nivel}: ${en} pide ${o.nivel}`); vistas++; }
  }
  assert.ok(vistas > 300, `solo ${vistas}`);
});
// Pasó: al Herrero le faltaba el 38, donde cambia Amanecer envolvente por Tributo a Utula, porque le cabían los mismos soldados
test('la tabla «¿Vas bien?» solo se salta un nivel si el Espíritu sigue igual', {skip: !existsSync(join(RAIZ, 'herramientas/datos/pob')) && 'faltan los datos del juego'}, async () => {
  const {subida} = (await import('./subida.cjs')).default;
  for (const [id, b] of Object.entries(B)) {
    if (!ventana.ATLAS.builds[id].ejercito.campana.filas.length) continue;
    const filas = niveles(id); for (const f of subida(id, b.ruta)) assert.equal(filas.findLast(x => x.nivel <= f.nivel).espiritu, f.espiritu, `${id}, nivel ${f.nivel}`);
  }
});
// Pasó: el Chamán contaba desde el 22 la eficiencia de la Runa de la floración, que solo da Sabiduría de los maji, en el 38
test('antes de la segunda ascendencia, la Runa de la floración no abarata los animales del Druida', {skip: !existsSync(join(RAIZ, 'herramientas/datos/pob')) && 'faltan los datos del juego'}, async () => {
  const {subida} = (await import('./subida.cjs')).default, filas = subida('druida-hormiguero', B['druida-hormiguero'].ruta), hormiga = n => filas.find(f => f.nivel === n).filas.find(x => x.t === 'hormiga');
  assert.ok(hormiga(34).coste > hormiga(38).coste, `${hormiga(34).coste} a nivel 34 y ${hormiga(38).coste} a nivel 38`);
});
// Pasó: del 46 al 51 «A tu nivel» seguía con los Asesinos orok, y PathFinder no avisaba de los Guardias eternos hasta el 52. La campaña manda cambiar en el 46
test('quien llega antes del 52 releva a la tropa de antes el día que dice la campaña', {skip: !existsSync(join(RAIZ, 'herramientas/datos/pob')) && 'faltan los datos del juego'}, async () => {
  const {subida} = (await import('./subida.cjs')).default, w = {}; new Function('window', lee('datos/capturas.js'))(w);
  for (const id of ['guerrero-terracota', 'guerrero-herrero']) {
    const [antes, ...luego] = subida(id, B[id].ruta, [45, 46, 51, 52]).map(f => f.filas.findLast(x => x.grueso)); assert.equal(antes.t, 'orok', id);
    for (const x of luego) { assert.equal(x.t, 'carcelero', id); assert.ok(x.uds > 0, id); }
    const va = en => w.CAPTURAS[id].find(c => c.en === en).va; assert.match(va('Eternal Guard'), /^46-/, id); assert.match(va('Orok Throatcutter'), /-45$/, id);
  }
});
// La sección «Cómo aguantas tú» de las clases estudiadas a fondo. Los guantes con los que acaba el Mercenario no llevan escudo: por eso la defensa puede bajar hasta un 10 % en el último tramo
const aFondo = ventana.ATLAS.clases.filter(c => ventana.ATLAS.ascendencias[c.id]), cifra = s => +s.replace(/\./g, '');
test('cada clase dice cuánta defensa llevar y qué hacer si te matan, y a más nivel, más defensa. La barrera rúnica llega con el yunque', () => {
  for (const {id} of aFondo) {
    const s = lee(`clases/${id}.html`).match(/<section class="bloque" id="aguante">[\s\S]*?<\/section>/)?.[0]; assert.ok(s, id); assert.doesNotMatch(s, /\{\w/, id);
    // Con ropa mixta, Amanecer envolvente da escudo y la rara que la sustituye reparte: se mira la suma
    const filas = [...s.matchAll(/Nivel (\d+)<\/th><td>([\d.]+)<\/td>((?:<td>[\d.]+ a [\d.]+<\/td>)+)<td>(—|[\d.]+)<\/td>/g)].map(([, n, vida, v, barrera]) => { const p = [...v.matchAll(/([\d.]+) a ([\d.]+)/g)].map(m => [cifra(m[1]), cifra(m[2])]); for (const [a, z] of p) assert.ok(z >= a, `${id}, nivel ${n}: ${a} a ${z}`); return {n: +n, vida: cifra(vida), peor: p.reduce((s, x) => s + x[0], 0), mejor: p.reduce((s, x) => s + x[1], 0), barrera: barrera === '—' ? 0 : cifra(barrera)}; });
    assert.equal(filas.length, 6, id); filas.forEach((f, i) => { if (i) { const de = filas[i - 1]; assert.ok(f.n > de.n && f.vida >= de.vida && f.peor >= .9 * de.peor && f.mejor >= .9 * de.mejor, `${id}, nivel ${f.n}`); } if (f.n < 53) assert.equal(f.barrera, 0, id); else if (f.n < 87) assert.ok(f.barrera > 0, `${id}, nivel ${f.n}`); });
    assert.ok(lee(`clases/${id}.html`).split('id="si-te-matan"')[1].split('</section>')[0].match(/<li>/g).length >= 4, id);
  }
});
// Pasó: la 1.0 deja añadir barrera a la ropa y mejorar los únicos de nivel bajo, y ninguna guía lo contaba
test('cada clase dice qué forjar, qué gana, cuánto cuesta y dónde está cómo se abre el yunque', () => {
  assert.match(lee('manual.html').split('id="yunque"')[1].split('</section>')[0], /Farrow[\s\S]*Marca del rey[\s\S]*Bahía de las anclas[\s\S]*Dannig[\s\S]*Punta del botín[\s\S]*Puesto abandonado[\s\S]*300 de verisium/);
  for (const {id} of aFondo) {
    const h = lee(`clases/${id}.html`), s = h.match(/<section class="bloque" id="forja">[\s\S]*?<\/section>/)?.[0]; assert.ok(s, id); assert.doesNotMatch(s, /\{\w|Infinity|NaN|undefined/, id);
    // «Alrededor de una cuarta parte» es lo que promete el paso del nivel 53
    const [, mas] = s.match(/aguantas (.*?)\u00a0% más de golpes corrientes/); for (const n of mas.match(/\d+/g)) assert.ok(+n >= 20 && +n <= 33, `${id}: ${mas}`);
    const [, a, z] = s.match(/Pasa de ([\d.]+) a ([\d.]+) de escudo de energía/); assert.ok(cifra(z) / cifra(a) > 3.5 && cifra(z) / cifra(a) < 4, id);
    for (const re of [/Emblema del círculo de Medved, que costaba /, /manual\.html#yunque/]) assert.match(s, re, id);
    for (const f of h.split('<article class="build"').slice(1)) { const p = f.match(/<li data-n="53">[^<]*forja tu ropa[^<]*<a href="#forja">/); assert.ok(p, f.slice(0, 60)); assert.equal(/cuarta parte más de golpes/.test(p[0]), !/id="guerrero-herrero"/.test(f)); }
  }
});
test('hasta la ropa de nivel 53, forjar no quita defensa, y desde la de 55, casi siempre', {skip: !existsSync(join(RAIZ, 'herramientas/datos/pob')) && 'faltan los datos del juego'}, async () => {
  const {BASES, forja} = (await import('./objetos.cjs')).default, defiende = ({A, V, E}) => A + V + E, gratis = []; let n = 0;
  for (const [en, x] of Object.entries(BASES)) { const y = /^(Body Armour|Helmet|Gloves|Boots)$/.test(x.tipo) && BASES['Runeforged ' + en]; if (!y || x.deUnico) continue; n++; assert.ok(y.protege.B > 0, en); const igual = defiende(y.protege) === defiende(x.protege); if (x.nivel < 54) assert.ok(igual, `${en}, nivel ${x.nivel}`); else if (x.nivel > 54 && igual) gratis.push(en); }
  assert.deepEqual(gratis.sort(), ['Conqueror Plate', 'Grand Regalia']); assert.ok(n > 200, String(n)); for (const u of ['Enfolding Dawn', 'The Hollow Mask', 'Bones of Ullr']) assert.ok(forja(u).protege.B > 0 && forja(u).precio.div > 0, u);
});
// El sangrado y el veneno se saltan el escudo de energía, que es de lo que viven casi todas las clases. El Chamán no puede llevar viales: a él se le avisa
test('cada clase dice qué hacer con lo que atraviesa el escudo', () => {
  for (const f of readdirSync(join(RAIZ, 'clases'))) { const h = lee('clases/' + f); if (h.includes('id="aguante"')) assert.match(h, f === 'druida.html' ? /los dos últimos atraviesan el escudo/ : /Dos viales más[\s\S]{0,60}atraviesan el escudo de energía/, f); }
});

// Los lobos y las bestias pueden llevarse parte de tus golpes, y tres clases no lo decían. En el Magus y en el Protector ya venía puesta
test('la Lealtad dice en qué compañero va, en lugar de qué y cuánto cuesta', () => {
  const s = c => lee(`clases/${c}.html`).split('id="si-te-matan"')[1].split('</section>')[0];
  for (const c of ['druida', 'exploradora', 'cazadora']) assert.match(s(c), /onla en [A-ZÁ][^:]+, en lugar de [A-ZÁ][^:]+: el ejército pierde (?:un|entre un|menos de un) \d/, c);
  for (const c of ['druida', 'exploradora', 'cazadora', 'bruja', 'monje']) assert.match(s(c), /Lealtad[\s\S]*Compensación de Romira[^<]*costaba/, c);
});

// Pasó: la meta de todas las guías, una joya de 29 divinos, pide siete piezas con mejoras de esbirros. Se daba por hecho que las llevabas, y eran seis
test('la Exigencia del Soberano pálido dice cuántas piezas te faltan, y son las que faltan', {skip: !existsSync(join(RAIZ, 'herramientas/datos/pob')) && 'faltan los datos del juego'}, async () => {
  const [{deEsbirros}, C] = (await Promise.all(['./lista-equipo.cjs', './contenido.cjs'].map(f => import(f)))).map(m => m.default); let n = 0, todas = 0;
  for (const [id, b] of Object.entries(C.builds)) {
    const joya = b.equipo.find(o => /Exigencia/.test(o.t || '')); if (!joya) continue; const piezas = b.equipo.filter(o => o.inv && !/^(Weapon|Offhand)2$/.test(o.inv)); n++; // Lo del segundo set de armas no cuenta: no lo llevas puesto
    assert.match(joya.t, /Afinidad de liderazgo superior[\s\S]*pide siete piezas con mejoras de esbirros, y con esta lista llevas (?:seis|\{septima\})/, id);
    // Quien lleva dos anillos del Génesis en lugar del único ya tiene la séptima
    const siete = /\{septima\}/.test(joya.t) && !piezas.some(o => o.u === 'Evergrasping Ring'); if (siete) todas++; assert.equal(piezas.filter(deEsbirros).length, siete ? 7 : 6, id); if (!/\{septima\}/.test(joya.t)) assert.match(id, /^cazadora/);
  }
  // Ninguna guía decía que una armadura raras veces nombrada trae la séptima de serie, y en doce ejércitos rinde más que cambiar de anillo
  let con = 0;
  for (const {id} of aFondo) for (const [, corvus, otro, solo] of lee(`clases/${id}.html`).matchAll(/lista llevas seis\. (?:La séptima, una armadura rara con base Manto de corvus[^<]*? sube un (\d+)\u00a0%[^<]*? sube un (\d+)\u00a0%|La séptima es otro anillo raro del Génesis[^<]*? sube un (\d+)\u00a0%)/g)) { con++; if (corvus) assert.ok(+corvus > +otro, `${id}: ${corvus} y ${otro}`); else assert.ok(+solo > 5, `${id}: ${solo}`); }
  const yaSiete = aFondo.flatMap(({id}) => [...lee(`clases/${id}.html`).matchAll(/lista llevas las siete: el ejército sube un (\d+)\u00a0%/g)]); assert.ok(yaSiete.length >= todas, `${yaSiete.length} y ${todas}`); for (const [, v] of yaSiete) assert.ok(+v > 5, v);
  assert.ok(con + todas >= 22, `${con} y ${todas}`);
  assert.equal(n, 27); for (const o of [{u: 'Bones of Ullr'}, {u: 'Evergrasping Ring'}]) assert.equal(deEsbirros(o), false, o.u);
});

// Varias guías decían que el enjambre iba por delante, y sale de ti: quien juega de lejos pierde hasta la mitad del daño
test('cada guía dice a qué distancia pica el enjambre y cuánto pierdes desde más lejos', () => {
  let n = 0, juntos = 0;
  for (const {id} of aFondo) {
    const h = lee(`clases/${id}.html`), nucleo = h.match(/<section class="bloque" id="nucleo">[\s\S]*?<\/section>/)[0].match(/<h3><b>Enjambre voraz<\/b>[\s\S]*?<\/li>/)[0], dicen = [...h.matchAll(/<b>Dónde ponerte\.<\/b> (?:Entre los tuyos y a|A) 4 metros o menos[^<]*?si no llega, pierdes un (\d+)\u00a0%/g)].map(m => +m[1]);
    assert.match(nucleo, /a 4 metros/, id); assert.equal(dicen.length, (h.match(/<section class="bloque" id="[\w-]+-jugar"/g) || []).length, id); n += dicen.length;
    // Fuera de alcance se pierde más que sin él, porque sigue reservando su Espíritu. La ficha de la clase redondea un punto si sus ejércitos casi empatan
    const rango = nucleo.match(/Sin él pierdes ([^.]*?)\u00a0%/)[1].match(/\d+/g).map(Number); for (const de of [Math.min, Math.max]) { const mas = de(...dicen) - de(...rango); assert.ok(mas >= -1 && mas <= 7, `${id}: ${dicen} y ${rango}`); }
    // Solo el zoo no lleva nada que dependa de tener cerca a los suyos. Las dos pérdidas se multiplican: juntas son menos que la suma
    for (const [, e, v, j] of h.matchAll(/si no llega, pierdes un (\d+)[^<]*? si los dejas solos, pierden un (\d+)[^<]*? juntas son el (\d+)\u00a0%/g)) { juntos++; assert.ok(+j > Math.max(+e, +v) && +j < +e + +v, `${id}: ${e}, ${v} y ${j}`); }
    assert.doesNotMatch(h, /enjambre (?:va por delante|llega primero|y las hormigas van solos)/i, id);
  }
  assert.deepEqual([n, juntos], [27, 26]);
});
// La Guardia vaal salía como «lenta»: es su paso de andar, y tiene otro con el que corre como tú
test('cada criatura de la lista dice a qué paso va, y la Guardia vaal, sus dos marchas', () => {
  const fichas = lee('espectros.html').split('<li class="criatura"').slice(1), paso = id => fichas.find(f => f.includes(` id="${id}"`)).match(/(?:va|anda) al [^·<]*/)?.[0].replace(/\u00a0/g, ' ').trim();
  for (const f of fichas) assert.match(f, /(?:va|anda) al \d+\u00a0% de tu paso/, f.match(/id="([^"]+)"/)[1]);
  assert.equal(paso('guardia-vaal'), 'anda al 30 % de tu paso y corre al 100 %'); assert.equal(paso('hormiga-del-acto-3'), 'va al 105 % de tu paso'); assert.equal(paso('soldado-de-terracota'), 'va al 43 % de tu paso');
});

// Las cuentas se presentan como cuentas: ni avisos de que una guía está sin probar, ni lo contrario
test('ninguna guía dice que está sin probar, ni que la hayamos probado', () => {
  const NO = /sin (?:probar|jugar)|hemos (?:jugado|probado)|no (?:l[aeo]s? )?hemos visto|falta (?:por )?(?:probar|ver)|no (?:son |una )?pruebas? en partida|no sabemos|se ha jugado/i;
  const paginas = [...readdirSync(RAIZ), ...readdirSync(join(RAIZ, 'clases')).map(f => 'clases/' + f)].filter(f => /\.html$/.test(f)), builds = readdirSync(join(RAIZ, 'builds')).map(f => 'builds/' + f);
  assert.ok(paginas.length > 14 && builds.length > 20); for (const f of [...paginas, ...builds, 'datos/atlas.js']) assert.doesNotMatch(lee(f).replace(/<[^>]+>/g, ''), NO, f);
});

// Con qué cuenta la cifra de Lujuria de Arakaali, y cómo se comprueba en partida
test('Lujuria de Arakaali sale con su condición donde alguien envenena', () => {
  let n = 0; for (const f of readdirSync(join(RAIZ, 'clases'))) for (const s of lee('clases/' + f).match(/<section class="bloque" id="[\w-]+-mejoras">[\s\S]*?<\/section>/g) || []) if (s.includes('Lujuria de Arakaali')) { n++; assert.match(s, /si el enemigo junta cinco venenos/, f); assert.match(s, /Va en el hueco de [A-ZÁ]/, f); assert.match(s, /Su cifra cuenta con cinco venenos: <a href="\.\.\/objetos\.html#lujuria">cómo comprobarlo/, f); }
  assert.equal(n, 27); assert.match(lee('objetos.html').split('id="lujuria"')[1].split('</section>')[0], /por cada veneno[\s\S]*Compruébalo antes de comprarla[\s\S]*un 5 o más/);
});

// La runa sola no hace nada: hay que decir quién gasta la barrera. A los granaderos no les suma, porque sus granadas esperan a su recarga
test('Fervor para toda la tropa sale en los ocho ejércitos del Magus que ganan con él, y dice cómo se mantiene', () => {
  assert.match(lee('objetos.html').split('id="fervor"')[1].split('</section>')[0], /al 35\u00a0% o menos[\s\S]*Cascada trisqueliana en lugar de Lealtad[\s\S]*menos del 70\u00a0%/);
  const con = (lee('clases/bruja.html').match(/<section class="bloque" id="[\w-]+-mejoras">[\s\S]*?<\/section>/g) || []).filter(s => s.includes('Runa protectora de guardaespaldas'));
  for (const s of con) { assert.match(s, /Cascada trisqueliana en lugar de Lealtad[\s\S]*href="#forja"[\s\S]*objetos\.html#fervor/); assert.match(s, /Runa protectora de guardaespaldas[^<]*<small>Costaba /); }
  assert.deepEqual(con.map(s => s.match(/id="([\w-]+)-mejoras"/)[1]).sort(), ['brutos', 'cortejo', 'desgarradores', 'frost-thunder', 'fuego', 'guerreros', 'magos', 'tiradores'].map(x => 'bruja-' + x));
  for (const f of readdirSync(join(RAIZ, 'clases'))) { if (f !== 'bruja.html') assert.doesNotMatch(lee('clases/' + f), /Runa protectora de guardaespaldas/, f); assert.equal((lee('clases/' + f).match(/Forjar Chober Chaber/g) || []).length > 0, f === 'mercenario.html', f); }
});

// El Guerrero recomendaba armadura y su árbol casi no la subía: con escudo de energía aguanta el doble
test('la ropa que recomienda cada clase es la que más aguanta con su árbol, y la cuenta se parece a lo que lleva la gente', {skip: !existsSync(join(RAIZ, 'herramientas/datos/pob')) && 'faltan los datos del juego'}, async () => {
  const [D, C, {builds}] = (await Promise.all(['./defensa.cjs', './contenido.cjs', './plan-calculo.cjs'].map(f => import(f)))).map(m => m.default);
  const monta = id => { const p = builds[id]; return {id, t: C.builds[id], elegir: Object.fromEntries(Object.entries(B[id].elegir).map(([i, a]) => [i, a[0]])), ev: {clase: p.clase, op: p.op || {}, seq: B[id].ruta, N1: p.N1 || 60, tipo: p.perfil.comp ? 'companeros' : 'muertos'}}; };
  for (const {id: cl, builds: [id]} of aFondo) {
    const b = monta(id), nota = tipo => { const r = D.resiste(b, 87, tipo); return Math.sqrt(r.golpes * r.mayor); }, {ropa} = C.clases[cl].defensa, [mejor] = Object.keys(D.TIPOS).sort((x, y) => nota(y) - nota(x));
    assert.ok(nota(ropa) >= .95 * nota(mejor), `${cl}: recomienda ${D.TIPOS[ropa].es} y aguanta más con ${D.TIPOS[mejor].es}`);
  }
  // Los 100 Infernalistas con guerreros recién llegados al nivel 90 llevaban 5.000 de escudo de mediana, según poe.ninja
  const {E} = D.defensas(monta('bruja-guerreros'), 87, 'E', 1); assert.ok(Math.abs(E / 5000 - 1) < .15, `${Math.round(E)} de escudo de energía`);
});
// Los mejores espectros. Los sitios se leen de la página y se comparan con la tabla de zonas del juego, que es la de PathFinder
const criaturas = () => lee('espectros.html').split('<li class="criatura"').slice(1).map(x => { const n = r => x.match(r)?.[1]; return {id: n(/id="([^"]+)"/), desde: +n(/data-n="(\d+)"/), puesto: +n(/class="puesto">(\d+)</) || null, daño: +n(/Daño <b>(\d+)</) || null, zonas: [...x.matchAll(/<b>(?:<span data-en="([^"]+)">)?([^<]+)(?:<\/span>)?<\/b>, acto (\d), nivel (\d+)/g)].map(([, en, es, acto, nivel]) => ({en: en || es, es, acto: +acto, nivel: +nivel}))}; });
test('los espectros van de más a menos daño, y cada zona es la del juego: nombre, acto y nivel', async () => {
  const [zonas, niveles] = (await Promise.all(['itineraries', 'areas'].map(f => import(`../../pathfinder/src/${f}.js`)))).map(m => m.default), l = criaturas(), medidos = l.filter(x => x.puesto); let vistas = 0;
  assert.equal(l.length, 20); assert.deepEqual(medidos.map(x => x.puesto), medidos.map((_, i) => i + 1)); assert.equal(medidos[0].daño, 100); medidos.forEach((x, i) => assert.ok(!i || x.daño <= medidos[i - 1].daño, x.id));
  assert.ok(l.filter(x => !x.puesto).every(x => !x.daño), 'un espectro sin medir lleva número');
  // El Rompecostillas que maldice es solo el de Villafrey. Los que ayudan no salen como «el mejor que puedes capturar», que se elige por data-sitio
  assert.deepEqual(['rompecostillas', 'entusiasta-portaestandarte'].map(id => l.find(x => x.id === id).zonas.map(z => z.en)), [['Freythorn'], ['Aggorat']]); assert.equal((lee('espectros.html').match(/data-sitio=/g) || []).length, medidos.length);
  for (const x of l) { assert.ok(x.zonas.length, x.id); assert.ok(x.desde >= 22 && x.desde <= Math.max(22, ...x.zonas.map(z => z.nivel)), `${x.id}: desde el ${x.desde}`);
    for (const z of x.zonas) { const acto = zonas.findIndex(a => a.some(([, , en]) => en === z.en)), [id, es] = zonas[acto]?.find(([, , en]) => en === z.en) || []; assert.ok(id, `${x.id}: PathFinder no conoce ${z.en}`); assert.deepEqual([z.es, z.acto, z.nivel], [es, acto + 1, niveles.level(id)], x.id); vistas++; } }
  assert.ok(vistas >= 18, String(vistas));
});
// Dónde capturar la tropa solo salía en una frase, a mitad de la guía, y no se encontraba
test('cada ejército de criaturas dice en la cabecera y en «A tu nivel» dónde se capturan, y lleva a su ficha', () => {
  const fichas = new Set([...lee('espectros.html').matchAll(/ id="([^"]+)"/g)].map(m => m[1])); let vistos = 0;
  for (const [id, b] of Object.entries(ventana.ATLAS.builds)) {
    const ultima = b.ejercito.final.filas.findLast(f => f.uds && f.n === 'resto'), html = lee(`clases/${b.clase}.html`).split(`<article class="build" id="${id}"`)[1].split('</article>')[0];
    for (const [, f] of html.matchAll(/espectros\.html#([\w-]+)/g)) assert.ok(fichas.has(f), `${id}: #${f}`);
    if (!ultima || !/^Espectro: /.test(ultima.es)) continue; const es = ultima.es.slice(10); vistos++;
    assert.ok(html.split('</header>')[0].includes(`capturar tu ${es}</a>`) || !new RegExp(es.split(' ')[0]).test(b.tropa), `${id}: la cabecera no dice dónde capturar ${es}`);
    assert.match(html.split(`id="${id}-nivel"`)[1].split('</section>')[0], /Dónde se captura/, id);
  }
  assert.ok(vistos >= 9, String(vistos));
});
// Decía «Desde nivel 22» en todas, que es lo que pide la gema: la Guardia vaal no aparece hasta el 43
test('la ficha de una criatura dice desde qué nivel se captura, y no desde cuál se talla su gema', async () => {
  const [zonas, niveles] = (await Promise.all(['itineraries', 'areas'].map(f => import(`../../pathfinder/src/${f}.js`)))).map(m => m.default), nivel = en => niveles.level(zonas.flat().find(z => z[2] === en)[0]); let vistas = 0;
  for (const [id, l] of Object.entries(ventana.CAPTURAS)) {
    const fichas = lee(`clases/${ventana.ATLAS.builds[id].clase}.html`).split(`id="${id}-gemas"`)[1].split('</section>')[0].split(/<div class="gema"[^>]*>/);
    for (const c of l) for (const x of fichas.filter(x => x.includes(`${c.doma ? 'Companion' : 'Spectre'}: ${c.en}<`))) { assert.equal(+x.match(/Desde nivel (\d+)/)[1], Math.max(22, parseInt(c.va), c.zonas.length ? Math.min(...c.zonas.map(nivel)) : 65), `${id}: ${c.en}`); vistas++; }
  }
  assert.ok(vistas >= 20, String(vistas));
});
// El Bruto ponía «Desde nivel 52», que es lo que pide su gema, y en Legión vaal quita dos Guardias hasta el 65. El juego lo recomendaba en cuanto se podía tallar
test('la ficha de cada gema y el archivo del juego dicen el día en que entra en el plan', () => {
  let fichas = 0, archivos = 0; const letras = s => s.replace(/&#39;|[^a-z]/gi, '');
  for (const id of Object.keys(B)) {
    const h = lee(`clases/${ventana.ATLAS.builds[id].clase}.html`), nivel = h.split(`id="${id}-nivel"`)[1]?.split('</section>')[0], plan = {}; if (!nivel) continue;
    for (const [, va, en] of nivel.matchAll(/<li data-va="([^"]*)"><b data-en="([^":]*)/g)) { const k = letras(en), [a, z] = plan[k] || [100, 0]; plan[k] = [Math.min(a, parseInt(va)), Math.max(z, +va.match(/\d+$/)[0])]; }
    const dia = Math.min(...Object.values(plan).map(v => v[0]));
    for (const [, en, coste] of h.split(`id="${id}-gemas"`)[1].split('</section>')[0].matchAll(/<div class="gema"[^>]*><h5><b>[^<]*<\/b> <span class="en">([^<:]*)<\/span><\/h5><p class="coste">([\s\S]*?)<\/p>/g)) {
      const [entra] = plan[letras(en)] || [0]; if (entra <= dia) continue;
      assert.match(coste, new RegExp(`Desde nivel ${entra}\\b`), `${id}: ${en}`); fichas++;
    }
    for (const s of JSON.parse(lee(`builds/${id}.build`)).skills) {
      const [a, z] = plan[s.id.split('SkillGem')[1].replace('Summon', s.id.endsWith('Spectre') ? 'Bind' : 'Summon')] || []; if (!s.level_interval || !a) continue;
      assert.deepEqual(s.level_interval, [a, z === 90 ? 100 : z], `${id}: ${s.id}`); archivos++;
    }
  }
  assert.ok(fichas > 60 && archivos > 25, `${fichas} fichas y ${archivos} gemas del archivo`);
  const bruto = JSON.parse(lee('builds/bruja-tormenta.build')).skills.find(s => /SkeletalBrute$/.test(s.id)); assert.deepEqual(bruto.level_interval, [65, 100]); assert.match(bruto.additional_text, /Desde el nivel 65\./);
});
// La lista decía «Utzaal, acto 3» y nada más, y mandaba a una Biblioteca de Kamasa que no se puede pisar. Quien fue a buscarla no la encontró
test('cada criatura de la campaña dice cómo se llega a su zona, por una puerta que existe', async () => {
  const [{CAMINO, PASADO, ZONAS}, areas, zonas] = (await Promise.all(['./lugares.cjs', '../../pathfinder/src/areas.js', '../../pathfinder/src/itineraries.js'].map(f => import(f)))).map(m => m.default), es = Object.fromEntries(zonas.flat().map(([id, es]) => [id, es]));
  // La caravana y el zigurat se nombran sin su apellido
  const corto = n => ({'La caravana de los ardura': 'la caravana'})[n] || n;
  for (const [en, texto] of Object.entries(CAMINO)) { const {id, acto} = ZONAS[en], puertas = areas.near(id).map(x => corto(es[x])); assert.ok(/primera zona del acto/.test(texto) ? zonas[acto - 1][0][0] === id : puertas.some(p => texto.includes(p)), `${en}: «${texto}» no nombra ninguna de sus puertas: ${puertas}`); }
  const fichas = lee('espectros.html').split('<li class="criatura"').slice(1); for (const f of fichas) assert.match(f, /<p class="camino">/, f.match(/id="([^"]+)"/)[1]);
  // Al otro lado del portal del tiempo no se vuelve como a las demás
  for (const f of fichas) assert.equal(PASADO.zonas.some(z => f.split('</p>')[0].includes(`>${ZONAS[z].es}</`)), f.includes(PASADO.vuelta), f.match(/id="([^"]+)"/)[1]);
  for (const f of [...paginas, ...readdirSync(join(RAIZ, 'builds')).map(f => 'builds/' + f)]) assert.ok(!/Biblioteca de Kamasa|Library of Kamasa/.test(lee(f)), f);
});
// La hormiga que hace de Guardia vaal llevaba las asistencias de lanzar granadas. Lo que no está en asistencias.cjs no suma daño, y lo que no es una tropa no está en tropas.cjs: esos no se miran
test('«Tus gemas» no engarza a ninguna tropa una asistencia que no le vale, a ningún nivel', {skip: !existsSync(join(RAIZ, 'herramientas/datos/pob')) && 'faltan los datos del juego'}, async () => {
  const [{TROPAS}, {ASISTENCIAS}] = (await Promise.all(['./tropas.cjs', './asistencias.cjs'].map(f => import(f)))).map(m => m.default), limpia = s => s.replace(/&#39;/g, "'"), en = (va, n) => va.split(' ').some(r => { const [a, z] = r.split('-'); return +a <= n && n <= +z; }); let vistas = 0;
  // Las de paso no son una tropa de las cuentas. El Arbalestero dispara virotes, y la wiki de espectros le pone Disparo múltiple
  const porEn = {...Object.fromEntries(Object.values(TROPAS).map(u => [u.en.replace('Spectre: ', ''), u])), 'Crag Leaper': TROPAS.hormiga, 'Serpent Clan': TROPAS.sangre, 'Risen Arbalest': TROPAS.guardia};
  for (const id of conFicha) for (const li of lee(`clases/${ventana.ATLAS.builds[id].clase}.html`).split(`id="${id}-nivel"`)[1].match(/<ul class="engarces">[\s\S]*?<\/ul>/)[0].split('<li ').slice(1)) {
    const gema = limpia(li.match(/<b data-en="([^"]+)"/)[1]), sop = [...li.matchAll(/<span data-va="([^"]+)" data-en="([^"]+)"/g)].map(m => [m[1], ASISTENCIAS[limpia(m[2])], limpia(m[2])]).filter(([, a]) => a?.si);
    for (let n = 1; n <= 90; n++) { const u = porEn[gema === 'Bind Spectre' ? ventana.CAPTURAS[id]?.find(c => !c.doma && en(c.va, n))?.en : gema.replace('Tame Beast: ', '')]; if (!u || !en(li.match(/data-va="([^"]+)"/)[1], n)) continue; vistas++; for (const [va, a, q] of sop) assert.ok(!en(va, n) || a.si(u), `${id}, nivel ${n}: ${q} en ${u.es}`); }
  }
  assert.ok(vistas > 3000, String(vistas));
});
// Quien pasa de nivel sin haber capturado la suya leía «6 Guardias vaal» y las asistencias de lanzar granadas, que a una hormiga no le valen
test('«A tu nivel» dice cómo se cruza al pasado, y con quién seguir, cuántas y con qué en su gema hasta entonces', () => {
  let vistas = 0;
  for (const [id, l] of Object.entries(ventana.CAPTURAS)) { const pasado = l.find(c => !c.doma && ['Utzaal', 'Aggorat'].includes(c.zonas[0])); if (!pasado) continue;
    const filas = lee(`clases/${ventana.ATLAS.builds[id].clase}.html`).split(`id="${id}-nivel"`)[1].split('</section>')[0].split('<div class="tropa-de"').filter(x => x.includes(', en el pasado del acto 3')); if (!filas.length) continue; vistas++;
    assert.match(filas[0], /y cómo volver<\/a>/, id);
    for (const f of filas) { const antes = +f.match(/data-n="(\d+)"/)[1] < 65, dice = f.match(/<b>¿Aún no has podido\?<\/b> Sigue con tus ([A-Z][^:]+): a este nivel te caben (\d+)\.(?: En su gema, (.*?)\.<\/p>)?/); assert.equal(!!dice, antes, id); if (dice) assert.ok(+dice[2] > 0 && !/granad|Disparo múltiple/.test(dice[3] || '') && (!/Hormigas/.test(dice[1]) || dice[3].split('<b ').length > 3), `${id}: ${dice[0]}`); } }
  assert.ok(vistas >= 6, String(vistas));
});
// La fila de una criatura de paso lleva la clave de la que sustituye: a nivel 22, el Druida buscaba su Emboscador en el sitio de la hormiga
test('«A tu nivel» manda a cada criatura a su sitio, también a las de paso', () => {
  const SITIO = [[/Emboscador/, 'Alrededores del Vastiri'], [/Serpiente/, 'Keth'], [/Arbalestero/, 'El pasaje de la traidora'], [/Guardias? vaal/, 'Utzaal'], [/picadoras? del acto 6/, 'Nexo de pesadilla'], [/Hormigas? picadoras?/, 'Ruinas de la jungla'], [/Elemental/, 'Aggorat'], [/terracota/, 'La ciudad perdida'], [/Asesinos? orok/, 'Ciénaga de arena'], [/Guardias? eternos?/, 'Prisión abandonada'], [/Avispas? abrumadora/, 'Arastas'], [/Enjambres? de plaga/, 'Cantera Mawdun'], [/Saqueador/, 'Alrededores del Vastiri'], [/Jabalí/, 'Yermo infestado'], [/maraketh/, 'El sueño de Asala'], [/Sargento/, 'el mapa Ciudad vaal']], vistos = new Set();
  for (const id of conFicha) for (const [, fila] of lee(`clases/${ventana.ATLAS.builds[id].clase}.html`).split(`id="${id}-nivel"`)[1].split('</section>')[0].matchAll(/<div class="tropa-de"[^>]*>(.*?)<\/div>/g)) {
    const [tropa, ...lineas] = fila.split('<p').slice(1), sitios = lineas.filter(x => /Dónde se (captura|doma)/.test(x));
    for (const x of sitios) { const quien = x.match(/Dónde se (?:captura|doma) ([^:]+):/)?.[1] || tropa.split('<span>')[0], [que, donde] = SITIO.find(([r]) => r.test(quien)) || []; assert.ok(que, `${id}: ${quien}`); assert.ok(x.includes(`<b>${donde}`), `${id}: ${quien.replace(/<[^>]+>/g, '')} en ${x.match(/<b>([^<]+)/)[1]}`); vistos.add(donde + que); }
    if (!sitios.length) assert.ok(!SITIO.some(([r]) => r.test(tropa.split('<span>')[0])), `${id}: sin sitio, ${tropa}`);
  }
  assert.equal(vistos.size, SITIO.length);
});
// PathFinder avisa con esto al entrar en la zona de tu criatura: los nombres tienen que ser los de su tabla
test('las capturas de cada ejército nombran zonas de PathFinder y cubren los niveles en que se llevan', async () => {
  const zonas = new Set((await import('../../pathfinder/src/itineraries.js')).default.flatMap(a => a.map(([, , en]) => en))), {CAPTURAS} = ventana;
  assert.deepEqual(Object.keys(CAPTURAS).filter(id => !conFicha.includes(id)), []); assert.ok(Object.keys(CAPTURAS).length >= 13);
  for (const [id, l] of Object.entries(CAPTURAS)) for (const c of l) { assert.ok(c.es && c.en && /^\d+-\d+( \d+-\d+)*$/.test(c.va), `${id}: ${JSON.stringify(c)}`); for (const z of c.zonas) assert.ok(zonas.has(z), `${id}: ${z}`); assert.ok(c.zonas.length || c.en === 'Quadrilla Sergeant', `${id}: ${c.en} sin zona`); }
  const guardia = CAPTURAS['bruja-tormenta'].find(c => c.en === 'Vaal Guard'); assert.deepEqual([guardia.zonas[0], guardia.va], ['Utzaal', '43-90']);
});

// Frost Thunder la pidió Ghenwy para mapas: hielo y rayo, y un sabueso
test('Frost Thunder es la primera de todas contra grupos', () => {
  const l = aFondo.flatMap(c => c.builds).map(id => [id, ventana.ATLAS.builds[id].grupo]);
  assert.deepEqual(l.filter(([, v]) => v === 100).map(([id]) => id), ['bruja-frost-thunder']); assert.ok(l.every(([id, v]) => id === 'bruja-frost-thunder' || v <= 92), JSON.stringify(l));
  // Lo que promete su texto: al raro lo congela casi siempre. El Cortejo, que lleva sus magos, algo menos. Ni las flechas ni el que más mata andando congelan a nadie
  const filas = [...lee('clases/bruja.html').split('id="bruja-frost-thunder-grupos"')[1].split('</table>')[0].matchAll(/<tr><th scope="row">([\s\S]*?)<\/tr>/g)].map(m => m[1].replace(/<[^>]+>/g, ' ')); assert.equal(filas.length, 4); const hiela = x => (x.match(/(\d+)\u00a0%/g) || []).map(v => parseInt(v)); assert.match(filas[0], /Frost Thunder/); assert.match(filas[1], /Lluvia de flechas/); assert.match(filas[2], /Cortejo fúnebre/); assert.equal(hiela(filas[0]).length, 2); hiela(filas[0]).forEach((v, i) => assert.ok(v >= 90 && hiela(filas[2])[i] < v, filas.join())); for (const f of [filas[1], filas[3]]) assert.equal((f.match(/Nunca/g) || []).length, 2, f);
});
test('Frost Thunder no lleva más fuego que el del sabueso', () => {
  const gemas = lee('clases/bruja.html').split('id="bruja-frost-thunder-gemas"')[1].split('</section>')[0], nombres = [...gemas.matchAll(/data-en="([^"]+)"/g)].map(m => m[1]);
  assert.ok(nombres.length > 30, `${nombres.length}`); assert.deepEqual(nombres.filter(n => /Fire|Flame|Living Bomb|Immolate|Raging Spirits|Arsonist|Ignite/.test(n)), []);
});
// Pasó en El aquelarre: su texto decía que congelan, y su asistencia lo impide
test('una Fractura de Navira mata y congela lo que dice la guía', {skip: !existsSync(join(RAIZ, 'herramientas/datos/pob')) && 'faltan los datos del juego'}, async () => {
  const [campana, mapas, final] = (await import('./combos.cjs')).default.fractura(); assert.match(lee('clases/hechicera.html'), /Mata de una vez a los monstruos normales, y con el ejército terminado también a los mágicos; al raro lo deja congelado/);
  for (const f of [campana, mapas, final]) assert.ok(f.normal > 1.5 && f.raro < 1 && f.congela > 1.5, JSON.stringify(f)); assert.ok(final.magico > 1.5 && Math.abs(final.vuelve - 2.5) < .25, JSON.stringify(final));
});
// Se contaba solo contra jefes, donde es un 5 % del daño, y la guía decía que daba igual olvidarse de mandarla
test('la artillería del Estratega hace a un grupo lo que dice la guía', {skip: !existsSync(join(RAIZ, 'herramientas/datos/pob')) && 'faltan los datos del juego'}, async () => {
  const etapas = (await import('./combos.cjs')).default.andanada(), final = etapas.at(-1), h = lee('clases/mercenario.html');
  assert.match(h, /La primera mata a los monstruos normales y la tercera, a los mágicos; a un raro, entre las seis le quitan más de tres cuartas partes de la vida, y con el ejército terminado lo matan/); assert.match(h, /manda la artillería en cuanto lo veas, y le queda casi la mitad de tiempo para pegarte/);
  for (const f of etapas) { assert.ok(f.normal > 1 && 3 * f.magico > 1 && 6 * f.raro > .75, JSON.stringify(f)); const queda = f.conOrden / f.libres; assert.ok(queda > .5 && queda < .6, `${f.etapa}: ${queda}`); }
  assert.ok(6 * final.raro > 1 && Math.abs(final.vuelve - 5) < .3, JSON.stringify(final));
});
// La guía decía que al ejército no le daba nada. Es así si no plantas tótems
test('los espíritus del Adalid dan al ejército lo que dice la guía del Guerrero', {skip: !existsSync(join(RAIZ, 'herramientas/datos/pob')) && 'faltan los datos del juego'}, async () => {
  const {sin, con} = (await import('./combos.cjs')).default.cuerno(), dice = +lee('clases/guerrero.html').match(/se queda a un (\d+)\u00a0% del que manda el Titán, y los grupos caen antes/)[1];
  for (const k of ['andando', 'jefe']) { assert.ok(Math.abs(con[k] + dice) < 1, `${k}: ${con[k]}`); assert.ok(sin[k] < con[k] - 8, `${k}: ${sin[k]}`); } assert.ok(con.tiempo < -10, `${con.tiempo}`);
});
test('los Guardias eternos ganan a las otras tropas por lo que dice la guía del Guerrero', {skip: !existsSync(join(RAIZ, 'herramientas/datos/pob')) && 'faltan los datos del juego'}, async () => {
  const [{builds}, {evalua}, {atacantes, contra, NIVEL}, {calcula, prepara}] = (await Promise.all(['./plan-calculo.cjs', './evalua.cjs', './grupo.cjs', './ejercito.cjs'].map(f => import(f)))).map(m => m.default), b = builds['guerrero-terracota'], {S, etapa} = evalua('guerrero-terracota'), h = lee('clases/guerrero.html');
  const con = (t, sop) => { const q = {...b.equipo.final, plan: b.equipo.final.plan.map(g => g.t === 'carcelero' ? {...g, t, sop: sop || g.sop} : g)}, r = prepara({...q, fino: 1}, b.perfil)(etapa.final), g = contra(atacantes(calcula(q, S.final, b.perfil), q, S.final), NIVEL.final); return {...r, cae: g.cae, libres: g.libres}; }, suyo = con('carcelero'), cerca = (a, n, margen, que) => assert.ok(Math.abs(a / n - 1) < margen, `${que}: ${a}`);
  const barro = con('terracota'); assert.match(h, /hacen un 21\u00a0% menos, y un grupo les dura el doble/); cerca(1 - barro.andando / suyo.andando, .21, .08, 'barro'); cerca(barro.cae / suyo.cae, 2, .1, 'barro, un grupo'); assert.match(h, /hace una cuarta parte más que un soldado de barro/); cerca(suyo.andando / barro.andando, 1.25, .05, 'guardia');
  assert.match(h, /las Hormigas pálidas y las Guardias vaal hacen un 13\u00a0% más/); for (const [t, sop] of [['picadora'], ['guardia', ['Multishot II', 'Feeding Frenzy II', 'Deliberation', 'Brutality II', 'Heft']]]) cerca(con(t, sop).jefe / suyo.jefe, 1.13, .02, t);
  const arqueros = con('maraketh', ['Feeding Frenzy II', 'Chain III', 'Brutality II', 'Rapid Attacks II', 'Heft']); assert.ok(arqueros.libres < .5 * suyo.libres && Math.abs(arqueros.jefe / suyo.jefe - .5) < .05, JSON.stringify(arqueros));
});
test('los dos ejércitos del Monje arden, y lo que su guía dice en palabras sale de la cuenta', {skip: !existsSync(join(RAIZ, 'herramientas/datos/pob')) && 'faltan los datos del juego'}, async () => {
  const [{builds}, {evalua}, {atacantes, contra, NIVEL}, {calcula, prepara}] = (await Promise.all(['./plan-calculo.cjs', './evalua.cjs', './grupo.cjs', './ejercito.cjs'].map(f => import(f)))).map(m => m.default), h = lee('clases/monje.html'), cerca = (a, n, margen, que) => assert.ok(Math.abs(a - n) < margen, `${que}: ${a}`);
  const de = id => { const b = builds[id], {S, etapa} = evalua(id), r = q => prepara({...q, fino: 1}, b.perfil)(etapa.final); return {b, r, nota: q => Math.sqrt(r(q).andando * r(q).jefe), libres: f => Math.sqrt(['mapas', 'final'].reduce((p, e) => { const q = f(b.equipo[e], e); return p * contra(atacantes(calcula(q, S[e], b.perfil), q, S[e]), NIVEL[e]).libres; }, 1))}; };
  assert.match(h, /Con la mitad de llamas, el ejército haría entre un 20 y un 26\u00a0% menos/); assert.match(h, /Hacen el doble de daño que sin ellas/);
  for (const id of ['monje-llama', 'monje-arqueros']) {
    const {b, r} = de(id), q = b.equipo.final, todas = r(q), mitad = r({...q, llamas: {...q.llamas, cada: 2 * q.llamas.cada}}), ninguna = r({...q, llamas: null}); assert.ok(calcula(q, {}, b.perfil).filas.some(f => f.t === 'acometida' && f.uds), id);
    for (const k of ['andando', 'jefe']) { cerca((1 - mitad[k] / todas[k]) * 100, 23, 3.5, `${id}, ${k}`); assert.ok(todas[k] > 1.7 * ninguna[k], `${id}, ${k}: ${todas[k] / ninguna[k]}`); }
  }
  // Los del Guerrero, con sus llamas: ni pegan como las Guardias vaal ni limpian como los arqueros
  const {b, nota, libres} = de('monje-llama'), con = (t, sop) => (q, e) => ({...q, plan: q.plan.map(g => g.n === 'resto' ? {...g, t, sop: sop.slice(0, e === 'mapas' ? 4 : 5)} : g)}), arqueros = q => ({...q, plan: q.plan.map(g => g.n === 'resto' ? {...g, t: 'maraketh', sop: builds['monje-arqueros'].equipo.final.plan.at(-1).sop.slice(0, q === b.equipo.mapas ? 4 : 5)} : g)});
  assert.match(h, /con tus llamas hacen un tercio menos que las Guardias vaal, y a un grupo le dejan la mitad más de tiempo que los arqueros/);
  cerca(nota(con('carcelero', ['Feeding Frenzy II', 'Rage III', 'Brutality II', 'Heavy Swing', 'Minion Mastery'])(b.equipo.final)) / nota(b.equipo.final), 2 / 3, .04, 'Guardias eternos'); cerca(libres(con('carcelero', ['Feeding Frenzy II', 'Minion Splash II', 'Rage III', 'Brutality II', 'Heavy Swing'])) / libres(arqueros), 1.5, .1, 'Guardias eternos, un grupo');
  const suyo = de('monje-arqueros'); assert.ok(suyo.r(suyo.b.equipo.final).jefe < .5 * de('monje-llama').r(b.equipo.final).jefe);
});
// En la guía de los arqueros, la Hormiga picadora salía con Disparo múltiple y «para los jefes», que es cosa de las Guardias
test('la tropa que solo sirve mientras subes no lleva las asistencias de otra ni vuelve para los jefes', () => {
  const fichas = lee('clases/monje.html').split('id="monje-arqueros-gemas"')[1].split('</section>')[0].split(/<div class="gema"[^>]*>/), de = n => fichas.find(x => x.includes(`Espectro: ${n}`)), hormiga = de('Hormiga picadora'), guardia = de('Guardia vaal');
  assert.doesNotMatch(hormiga, /Disparo múltiple|para los jefes/); assert.match(guardia, /Después, para los jefes/); assert.match(guardia, /Disparo múltiple II/);
});
test('Rejuvenecimiento de Khatal sale con su condición, y solo donde alguien espera a su recarga', () => {
  const de = id => lee('clases/monje.html').split(`id="${id}-mejoras"`)[1].split('</section>')[0]; assert.match(de('monje-llama'), /Rejuvenecimiento de Khatal en Hacia la fisura, si les llega a tus tropas como las llamas[\s\S]*?Costaba \d+ orbes divinos/); assert.doesNotMatch(de('monje-arqueros'), /Khatal/);
});
// Con Obra maestra del herrero solo puede llevar una armadura normal, y en su bolsa entraba Amanecer envolvente
test('la bolsa del Herrero no le manda comprar una armadura', () => {
  const [titan, herrero] = ['guerrero-terracota', 'guerrero-herrero'].map(id => lee('clases/guerrero.html').split(`id="${id}-dinero"`)[1].split('</section>')[0]);
  assert.match(titan, /Amanecer envolvente/); assert.doesNotMatch(herrero, /Amanecer envolvente|Manto del desafío/); assert.match(herrero, /Huesos de Ullr/);
});
// La Guardia vaal salía un 25 % mejor de lo que es, y los demás espectros, peores
test('una criatura no da su golpe normal mientras da uno con espera', {skip: !existsSync(join(RAIZ, 'herramientas/datos/pob')) && 'faltan los datos del juego'}, async () => {
  const S = (await import('./espectros.cjs')).default, de = id => S.filas.find(f => f.id.endsWith(id)).d, guardia = de('/VaalGuardMortarLiving'), orok = de('/CannibalTribeDagger');
  assert.ok(S.pega(guardia) < .85 * guardia.total, `${S.pega(guardia) / guardia.total}`); assert.equal(S.pega(orok), orok.total); for (const f of S.filas) assert.ok(S.pega(f.d) <= f.d.total * 1.001, f.id);
});
// Con el equipo de entrar en mapas caben tres o cuatro, y un grupo dura lo mismo o más que con la tropa de antes. Las guías mandaban cambiarse a nivel 61
test('los arqueros ganan contra los grupos con el equipo de mapas, y no antes', {skip: !existsSync(join(RAIZ, 'herramientas/datos/pob')) && 'faltan los datos del juego'}, async () => {
  const [{builds}, {evalua}, {recien}, {atacantes, contra, NIVEL}, {calcula}] = (await Promise.all(['./plan-calculo.cjs', './evalua.cjs', './presupuesto.cjs', './grupo.cjs', './ejercito.cjs'].map(f => import(f)))).map(m => m.default);
  // veces: lo que tarda de más un grupo si las flechas no saltan, que la guía da en palabras
  for (const [id, antes, veces, dice] of [['mercenario-arqueros', 'granaderos', 2, 'el doble'], ['exploradora-asala', 'hormigas', 1.7, 'casi el doble'], ['monje-arqueros', 'granaderos', 1.5, 'la mitad más']]) {
    const b = builds[id], o = b.con(b.o.variantes[antes]), {S} = evalua(id), dura = (q, e) => contra(atacantes(calcula(q, S[e], b.perfil), q, S[e]), NIVEL[e]), sinSaltos = q => ({...q, plan: q.plan.map(g => ({...g, sop: g.sop.filter(s => s !== 'Chain III')}))});
    for (const e of ['mapas', 'final']) assert.ok(dura(b.equipo[e], e).libres < .75 * dura(o.equipo[e], e).libres, `${id}, ${e}`);
    const [suyo, otro] = [b, o].map(p => dura(recien(p.equipo.mapas), 'mapas')); assert.ok(suyo.cae > otro.cae && suyo.libres > .95 * otro.libres, `${id}: ${suyo.cae} y ${otro.cae}`);
    const v = Math.sqrt(['mapas', 'final'].reduce((p, e) => p * dura(sinSaltos(b.equipo[e]), e).libres / dura(b.equipo[e], e).libres, 1)), h = lee(`clases/${ventana.ATLAS.builds[id].clase}.html`); assert.ok(Math.abs(v - veces) < .1, `${id}: ${v}`); assert.ok(h.includes(`el grupo tarda ${dice} en caer`), id);
    // A nivel 61 los captura, pero no los lleva hasta mapas
    const {va, desde} = ventana.CAPTURAS[id].find(c => c.en === 'Maraketh Marksman'); assert.deepEqual([va, desde], ['65-90', 61], id);
  }
});
test('ningún Mago de escarcha lleva Concentración elemental, que no deja congelar', {skip: !existsSync(join(RAIZ, 'herramientas/datos/pob')) && 'faltan los datos del juego'}, async () => {
  const {builds} = (await import('./plan-calculo.cjs')).default; let n = 0;
  for (const [id, b] of Object.entries(builds)) for (const [e, q] of Object.entries(b.equipo)) for (const g of q.plan) if (g.t === 'escarcha') { n++; assert.ok(!(g.sop || []).includes('Elemental Focus'), `${id}, ${e}`); }
  assert.ok(n >= 5, `${n}`);
});
// Un escudo de energía se va dos veces más deprisa con el caos, y solo el Monje lo contaba
test('cada clase a fondo dice qué hacer con la resistencia al caos', () => {
  for (const {id} of aFondo) assert.match(lee(`clases/${id}.html`).split('id="si-te-matan"')[1].split('</section>')[0], /Resistencia al caos/, id);
});
// Con la gema de daño colateral cada golpe da también a los de al lado. Tiene que salir donde se busca: en la ficha de la gema, en «Mapas» y en el archivo del juego
test('quien pega cuerpo a cuerpo sabe qué gema cambiar para los grupos, y quien no golpea no la lleva', () => {
  let con = 0; const SIN = ['bruja-frost-thunder', 'bruja-tiradores', 'mercenario-cohorte', 'mercenario-compania'];
  for (const {id: clase, builds} of aFondo) for (const id of builds) {
    const h = lee(`clases/${clase}.html`), parte = n => h.split(`id="${id}-${n}"`)[1].split('</section>')[0], consejo = parte('jugar').match(/<b>Para los grupos<\/b>[\s\S]*?en la gema de ([^,]+), en lugar de ([^.]+)\.[\s\S]*?les queda un (\d+)\u00a0% menos/), nota = /cambia ([^.<]+?) por Daño colateral de esbirros II/;
    if (!consejo) { assert.doesNotMatch(parte('gemas'), nota, id); assert.doesNotMatch(lee(`builds/${id}.build`), nota, id); continue; }
    assert.ok(!SIN.includes(id), id); con++; const [, tropa, quita, tiempo] = consejo; assert.ok(+tiempo >= 5 && +tiempo < 50, `${id}: ${tiempo}`);
    const ficha = parte('gemas').split(/<div class="gema"[^>]*>/).find(x => x.includes(tropa) && nota.test(x)); assert.ok(ficha, `${id}: ${tropa}`); assert.equal(ficha.match(nota)[1], quita, id); assert.ok(ficha.includes(`>${quita}<`), `${id}: ${quita} no está en la ficha`);
    assert.equal(lee(`builds/${id}.build`).match(nota)[1], quita, id);
  }
  assert.ok(con >= 14, `${con}`);
});
test('de Legión vaal a Frost Thunder, cada mago de más gana contra grupos y pierde contra jefes, y los extremos son los de la tabla de la clase', () => {
  const h = lee('clases/bruja.html'), filas = [...h.split('id="bruja-frost-thunder-mezcla"')[1].split('</table>')[0].matchAll(/<tr><th scope="row">[\s\S]*?<\/tr>/g)].map(m => [...m[0].matchAll(/<td>(\d+)<\/td>/g)].map(x => +x[1])), {builds} = ventana.ATLAS;
  assert.ok(filas.length >= 5); for (const [i, k] of [[0, 'bruja-tormenta'], [filas.length - 1, 'bruja-frost-thunder']]) assert.deepEqual(filas[i], [builds[k].andando, builds[k].grupo, builds[k].jefe], k);
  filas.reduce((a, b) => { assert.ok(b[1] > a[1] && b[2] < a[2], `${a} y ${b}`); return b; });
});
// Lo pidió Ghenwy: la versión de inicio son 30 exaltados por la build entera, y la cara, 20 divinos, 60 de caos y 100 exaltados
const CON_DINERO = ['bruja', 'druida', 'cazadora', 'exploradora', 'hechicera', 'mercenario', 'guerrero', 'monje'];
for (const clase of CON_DINERO) test(`${clase}: cada ejército dice qué comprar con 30 exaltados, con rareza y con 20 divinos, y no se pasa de la bolsa`, () => {
  const h = lee(`clases/${clase}.html`), cifra = s => +s.replace(/<[^>]+>/g, '').replace(',', '.'), filas = t => [...t.matchAll(/<tr><th scope="row">([\s\S]*?)<\/th>([\s\S]*?)<\/tr>/g)].map(([, n, v]) => [n.replace(/<[^>]+>/g, ' ').trim(), ...[...v.matchAll(/<td>([\s\S]*?)<\/td>/g)].map(m => m[1])]);
  for (const id of aFondo.find(c => c.id === clase).builds) {
    const s = h.split(`<section class="bloque" id="${id}-dinero" data-dinero>`)[1].split('</section>')[0], [barata, rareza, cara] = [...s.matchAll(/<table[\s\S]*?<\/table>/g)].map(m => filas(m[0]));
    const suma = barata.reduce((t, f) => t + (f[1] === '·' ? 0 : cifra(f[1])), 0); assert.ok(suma > 14 && suma <= 30.5, `${id}: ${suma}`); assert.ok(barata.length >= (/forjada dos veces/.test(barata[0][0]) ? 4 : 5), id); assert.doesNotMatch(s, /undefined|NaN/, id);
    // Quien levanta zombis lleva las dos piezas que los hacen posibles, y nadie más
    const zombis = ventana.ATLAS.builds[id].ejercito.final.filas.some(f => f.t === 'eterno' && f.uds); for (const n of ['Mano de lágrimas negras', 'Umbilicus Immortalis']) assert.equal(barata.some(f => f[0].startsWith(n)), zombis, `${id}: ${n}`);
    const pc = rareza.map(f => f.slice(1, 3).map(parseFloat)); assert.equal(pc.length, clase === 'mercenario' ? 6 : 5, id); pc.reduce((a, b) => { assert.ok(b[0] > a[0] && b[1] <= a[1], `${id}: ${a} y ${b}`); return b; }); assert.deepEqual(pc[0], [0, 100], id);
    const [, div] = s.match(/Lo que tiene precio sumaba (\d+(?:,\d)?) orbes divinos/); assert.ok(cifra(div) > 5 && cifra(div) < 23, `${id}: ${div}`); assert.equal(cara.some(f => /Mirada de Amanamu[\s\S]*corres un \d+\s% más/.test(f[0])), clase !== 'cazadora', id); assert.ok(cara.some(f => f[1] === 'sin precio'), id); assert.match(s, /Ídolo de Ralakesh<span>En el casco\. Ya cuenta en el ejército final|Va sin el Ídolo de Ralakesh/, id);
  }
});
// A la Bruja le faltaba, y su tropa es la misma que la del Mercenario y la del Monje
test('la bolsa grande ofrece subir a nivel 21 la gema de espectros a todo ejército que los manda', {skip: !existsSync(join(RAIZ, 'herramientas/datos/pob')) && 'faltan los datos del juego'}, async () => {
  const [{builds}, {TROPAS}] = (await Promise.all(['./plan-calculo.cjs', './ejercito.cjs'].map(f => import(f)))).map(m => m.default); let con = 0;
  for (const {id: clase, builds: ids} of aFondo) for (const id of ids) { const manda = builds[id].equipo.final.plan.some(g => g.n === 'resto' && /^Spectre: /.test(TROPAS[g.t].en)); con += manda; assert.equal(lee(`clases/${clase}.html`).split(`id="${id}-dinero"`)[1].split('</section>')[0].includes('Vincular espectro, a nivel 21'), manda, id); }
  assert.ok(con >= 18, `${con}`);
});
// Su arma la pegan sus compañeros, así que manda sobre todo lo demás. Las cifras se cotejan con la tabla: la segunda forja no puede salir gratis ni la maza, en la bolsa de 30.
// Con los precios del 28-12-2026 la segunda forja cupo en la bolsa, y la guía mandaba comprarla otra vez, por 0 exaltados
test('la Cazadora gasta primero en el arma, y la Efigie va solo en El zoo', () => {
  for (const id of aFondo.find(c => c.id === 'cazadora').builds) {
    const s = lee('clases/cazadora.html').split(`<section class="bloque" id="${id}-dinero" data-dinero>`)[1].split('</section>')[0], [barata] = s.split('data-panel="rareza"'), t = barata.replace(/<[^>]+>/g, ' ');
    const [, veces] = barata.match(/<tbody><tr><th scope="row">Garras de la tiranía, forjada (una vez|dos veces)</); assert.equal(/Efigie de Sylvan\s+Mano secundaria/.test(t), id === 'cazadora-zoo', id); assert.equal(/href="#cazadora-gorila"/.test(barata), id === 'cazadora-zoo', id);
    const segunda = t.match(/segunda forja de Garras de la tiranía cuesta (\d+) exaltados más[^.]*hace un (\d+)\s% más\. Si prefieres ahorrar, /), [maza, mas] = t.match(/Marohi Erqi y Dedos de árbol costaban (\d+) entre los dos: con ellos hace un (\d+)\s% más/).slice(1).map(Number);
    assert.equal(!!segunda, veces === 'una vez', id); assert.ok(maza > 30 && mas > 20, `${id}: ${[maza, mas]}`); if (segunda) assert.ok(+segunda[1] > 5 && +segunda[2] > 20 && mas > +segunda[2], `${id}: ${segunda.slice(1)}`);
  }
});
test('quien empieza con 30 exaltados llega a mapas sin la cuarta ascendencia y con el cetro de campaña', {skip: !existsSync(join(RAIZ, 'herramientas/datos/pob')) && 'faltan los datos del juego'}, async () => {
  const [{recien}, {builds}, {CUARTA}, {E}] = (await Promise.all(['./presupuesto.cjs', './plan-calculo.cjs', './subida.cjs', './equipo.cjs'].map(f => import(f)))).map(m => m.default), pone = (q, de) => q.espiritu.some(x => x.de === de), {n} = E.muertos.campana.nivel.find(x => x.de === 'cetro'); let pactos = 0;
  for (const id of aFondo.find(c => c.id === 'bruja').builds) {
    const {mapas} = builds[id].equipo, q = recien(mapas); assert.equal(pone(q, CUARTA.de), false, id); assert.deepEqual(q.nivel.filter(x => x.de === 'cetro').map(x => x.n), [n], id); pactos += pone(mapas, CUARTA.de);
  }
  assert.equal(pactos, 10);
  // Al Chamán, además, le faltan la furia, que da su cuarta ascendencia, la runa que electrocuta y el ídolo que abre el quinto hueco de vial
  for (const id of aFondo.find(c => c.id === 'druida').builds) { const {mapas} = builds[id].equipo, q = recien(mapas); assert.ok(mapas.furia.length && mapas.enemigo.siempre.choque, id); assert.deepEqual([q.furia, q.enemigo.siempre.choque, q.viales], [[], 0, mapas.viales - 1], id); assert.deepEqual(q.nivel.filter(x => x.de === 'cetro').map(x => x.n), [n], id); }
});
// La cifra que se les restaba estaba escrita a mano, y no cambiaba con el cetro: al quitarlo para ver cuánto se pierde sin él, los zombis bajaban de nivel otra vez
test('los zombis y los lobos de Acometida salen con el otro set de armas: el cetro del primero sube a la tropa, y a ellos no', {skip: !existsSync(join(RAIZ, 'herramientas/datos/pob')) && 'faltan los datos del juego'}, async () => {
  const [{builds}, {calcula}] = (await Promise.all(['./plan-calculo.cjs', './ejercito.cjs'].map(f => import(f)))).map(m => m.default), DEL_OTRO = ['eterno', 'acometida']; let n = 0, lobos = 0;
  for (const [id, b] of Object.entries(builds)) for (const [e, q] of Object.entries(b.equipo)) {
    if (!q.plan.some(g => DEL_OTRO.includes(g.t)) || !q.nivel.some(x => x.de === 'cetro')) continue; n++;
    const vida = cetro => Object.fromEntries(calcula({...q, nivel: q.nivel.map(x => x.de === 'cetro' ? {...x, n: cetro} : x)}, {}, b.perfil).filas.map(f => [f.t, f.vida])), [sin, con] = [vida(0), vida(4)];
    for (const t in con) if (con[t]) assert.ok(DEL_OTRO.includes(t) ? con[t] === sin[t] : con[t] > sin[t] || t === 'enjambre', `${id}, ${e}: ${t}`);
    // A los lobos, a cambio, les llegan los niveles de cuerpo a cuerpo del talismán y de los guantes
    if (q.cuerpo) { lobos++; const lobo = cuerpo => calcula({...q, cuerpo}, {}, b.perfil).filas.find(f => f.t === 'acometida').vida; assert.ok(lobo(q.cuerpo) > lobo([]), id); }
  }
  assert.deepEqual([n, lobos], [40, 31]);
});
test('Método dice en qué clases hay presupuestos, y no se deja ninguna', () => { const dice = lee('metodo.html').match(/Por ahora están en ([^.]*)\./)[1]; for (const {id, n} of aFondo) assert.equal(dice.includes(n), CON_DINERO.includes(id), `${n}: ${dice}`); });
// Comparar un ejército consigo mismo no dice nada
test('«Cuál elegir según tu dinero» solo sale donde hay dos ejércitos o más', () => { for (const {id, builds} of aFondo) assert.equal(lee(`clases/${id}.html`).includes('<section class="bloque" id="dinero">'), CON_DINERO.includes(id) && builds.length > 1, id); });
for (const clase of CON_DINERO.filter(c => aFondo.find(({id}) => id === c).builds.length > 1)) test(`${clase}: «Cuál elegir según tu dinero» nombra a quien gana en sus propias tablas`, () => {
  const s = lee(`clases/${clase}.html`).split('id="tema-dinero"')[1].split('</details>')[0], dice = s.match(/<summary>[\s\S]*?<span>([\s\S]*?)<\/span><\/summary>/)[1], tablas = [...s.matchAll(/<table[\s\S]*?<\/table>/g)].map(m => [...m[0].matchAll(/<tr><th scope="row"><a href="#([\w-]+)">([^<]+)<\/a><\/th>([\s\S]*?)<\/tr>/g)].map(([, id, n, v]) => [n, ...[...v.matchAll(/<td>(?:<b>)?(\d+)/g)].map(x => +x[1])]));
  // Los de arqueros empiezan los mapas con la tropa de otro, así que con 30 exaltados no compiten
  const todos = aFondo.find(c => c.id === clase).builds.length, empiezan = todos - s.split('no compite todavía').length + 1;
  assert.deepEqual(tablas.map(t => t.length), [empiezan, todos].slice(empiezan > 1 ? 0 : 1)); for (const t of tablas) { for (const i of [1, 2, 3]) assert.equal(Math.max(...t.map(f => f[i])), 100); const gana = f => [...t].sort((a, b) => f(b) - f(a))[0][0]; for (const n of [gana(f => f[1] + f[2]), gana(f => f[3])]) assert.ok(dice.includes(n), `${n} no sale en: ${dice}`); }
});
// Villafrey se coló una vez como Freythorn
test('las guías nombran cada zona como el juego en español', async () => {
  const {ZONAS} = (await import('./lugares.cjs')).default, zonas = Object.values(ZONAS).filter(z => z.en !== z.es); assert.ok(zonas.length > 50);
  for (const {id} of aFondo) { const texto = lee(`clases/${id}.html`).replace(/<[^>]+>/g, ' '); for (const {en, es} of zonas) assert.ok(!texto.includes(` ${en}`), `${id}: ${en}, y es ${es}`); }
});
// La Guardia vaal enseñó que un «captura» sin su «dónde» no sirve
test('cada paso que manda capturar algo dice dónde está o lleva a su ficha', () => {
  // Lo dice el propio paso, o «Tu ejército», al lado, si es la tropa principal
  let n = 0; for (const id of conFicha) { const h = lee(`clases/${ventana.ATLAS.builds[id].clase}.html`).split(`id="${id}-nivel"`)[1].split('</section>')[0], aqui = n => h.split(`data-n="${n}"`).slice(1).some(x => /Dónde se (?:captura|doma)/.test(x.split('data-n=')[0])); for (const p of ficha(id).pasos) for (const [, quien, sigue] of p.t.matchAll(/\b(?:[Cc]aptura|[Dd]oma) una? ([A-ZÁÉÍÓÚ][^,.]*?)(?= en | y |[,.])(.{0,60})/g)) { n++; assert.ok(/^ en |Está en /.test(sigue) || aqui(p.n), `${id}, nivel ${p.n}: ${quien}, y no dice dónde`); } }
  assert.ok(n >= 10, `${n}`);
});

// El fallo que hubo: con una copia atrasada de las rutas, cuatro árboles del Druida volvieron atrás al regenerar y ninguna prueba lo vio.
// La ruta de cada build publicada tiene que ser, tal cual, una de las de herramientas/datos/res. No hacen falta los datos del juego
test('el árbol que publica cada build es una de las rutas resueltas que están en Git', () => {
  const rutas = new Set(readdirSync(join(RAIZ, 'herramientas/datos/res')).map(f => JSON.stringify(JSON.parse(lee('herramientas/datos/res/' + f)).seq)));
  assert.ok(Object.keys(B).length > 20);
  for (const [id, b] of Object.entries(B))
    assert.ok(rutas.has(JSON.stringify(b.ruta)), `El árbol publicado de ${id} no es ninguna de las rutas de herramientas/datos/res: se ha generado con otra copia de las rutas, o se ha resuelto un árbol sin volver a generar las guías`);
});
