// La lista de la compra: lo que dice datos/equipo.js, lo que enseñan las guías y lo que sale dentro del juego. No necesita los datos del juego.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';

const lee = f => readFileSync(fileURLToPath(new URL('../' + f, import.meta.url)), 'utf8'), ventana = {}; for (const f of ['datos/equipo.js', 'datos/atlas.js']) new Function('window', lee(f))(ventana);
const {EQUIPO, ATLAS} = ventana, {cuesta} = createRequire(import.meta.url)('./precios.cjs'), PRECIOS = JSON.parse(lee('herramientas/precios.json'));
const etapas = Object.entries(EQUIPO.builds).flatMap(([id, x]) => Object.entries(x).map(([e, l]) => [`${id}, ${e}`, l, EQUIPO.etapas[e], id, e]));

test('cada ejército tiene su lista en campaña, en mapas y al final, y en orden', () => {
  assert.deepEqual(Object.keys(EQUIPO.builds).sort(), Object.keys(ATLAS.builds).sort());
  for (const [donde, {filas}] of etapas) { const v = filas.map(f => f.pierde ?? -1); assert.ok(filas.length > 4, donde); assert.deepEqual(v, v.toSorted((a, b) => b - a), donde); assert.ok(v.every(x => x < 100), donde); }
  for (const [id, b] of Object.entries(ATLAS.builds)) if (b.andando !== null) for (const x of Object.values(EQUIPO.builds[id])) assert.ok(x.filas[0].pierde >= 20, id);
});
test('nadie pide en una etapa algo que todavía no puede llevar o que no cae ahí', () => {
  for (const [donde, {filas, luego}, {nivel, a}, , e] of etapas) {
    for (const f of filas) {
      const o = EQUIPO.objetos[f.en], tope = e === 'final' ? 82 : a; if (f.en) assert.ok(o && o.es && o.nivel <= nivel, `${donde}: ${f.en}`); else assert.ok(f.es, donde); if (f.clase === 'unico') assert.ok(o.base.en && o.base.es, f.en); if (f.clase === 'engarce') assert.ok(f.efecto, `${donde}: ${f.en || f.es}`);
      for (const x of f.otras || []) assert.ok(!(EQUIPO.objetos[x.en]?.nivel > nivel) && !(x.nivel > nivel), `${donde}: ${x.es}, desde ${x.nivel}`);
      for (const [texto, objeto] of f.busca || []) assert.ok(objeto <= tope, `${donde}: ${texto} sale desde ${objeto}`);
    }
    for (const x of luego) assert.ok(x.nivel > nivel && x.nivel <= a, `${donde}: ${x.es}`);
  }
});
test('cada guía enseña su lista, y el filtro de su clase es el que se descarga', () => {
  for (const {id: cl, builds} of ATLAS.clases) { const html = lee(`clases/${cl}.html`); for (const id of builds) {
    const ficha = html.slice(html.indexOf(`<article class="build" id="${id}"`)), seccion = ficha.slice(ficha.indexOf('data-equipo'), ficha.indexOf('</section>', ficha.indexOf('data-equipo')));
    for (const e of Object.keys(EQUIPO.etapas)) { const i = seccion.indexOf(`data-panel="${e}"`), panel = seccion.slice(i, seccion.indexOf('data-panel', i + 12) < 0 ? undefined : seccion.indexOf('data-panel', i + 12)), f = EQUIPO.builds[id][e].filas; assert.ok(i > 0, `${id}, ${e}`); assert.equal((panel.match(/<article class="pieza"/g) || []).length, f.filter(x => x.clase !== 'engarce').length, `${id}, ${e}`); assert.equal((panel.match(/class="engarce"/g) || []).length, f.filter(x => x.clase === 'engarce').length, `${id}, ${e}: un engarce sin la pieza que lo lleva`); }
    assert.ok(seccion.includes(encodeURIComponent(EQUIPO.clases[cl].filtro) + '.filter'), id); assert.doesNotMatch(seccion, /undefined|NaN|\[object/, id);
  } }
});
test('dentro del juego, cada hueco del inventario tiene algo que decir en todos los niveles', () => {
  for (const id of Object.keys(EQUIPO.builds)) {
    const huecos = Object.groupBy(JSON.parse(lee(`builds/${id}.build`)).inventory_slots, s => s.inventory_id); assert.ok(Object.keys(huecos).length >= 9, id);
    for (const [h, l] of Object.entries(huecos)) { let sigue = 1; for (const {level_interval: [de, a], additional_text: t} of l) { assert.equal(de, sigue, `${id}, ${h}`); assert.ok(a >= de && /^<gold>\{[^}]+\}\n/.test(t) && !/undefined|\{\w+:/.test(t), `${id}, ${h}: ${t}`); sigue = a + 1; } assert.equal(sigue, 101, `${id}, ${h}`); }
  }
});
test('sin el cetro que trae a los guerreros esqueleto, quien los lleva de tropa pierde mucho más', () => {
  const cetro = id => EQUIPO.builds[id].campana.filas.find(f => f.inv === 'Offhand1' && f.clase === 'raro').pierde; assert.ok(cetro('bruja-guerreros') > cetro('bruja-tormenta') + 15, `${cetro('bruja-guerreros')} y ${cetro('bruja-tormenta')}`);
});
test('la tabla de modificadores no pone en un anillo lo que solo sale en un cinturón', () => {
  const filas = [...lee('objetos.html').matchAll(/<tr><td[^>]*>([^<]+)<\/td><td[^>]*>([^<]+)<\/td><td[^>]*>(?:prefijo|sufijo)<\/td>/g)].map(m => [m[1], m[2]]); assert.ok(filas.length > 12, `${filas.length} filas`);
  assert.deepEqual(filas.filter(x => x[1] === 'Daño con órdenes'), [['Cinturón del Génesis', 'Daño con órdenes']]);
});
test('los precios llevan fuente, liga y fecha, y salen en la moneda en que se pagan', () => {
  assert.equal(PRECIOS.fuente, 'poe.ninja'); assert.ok(PRECIOS.liga); assert.match(PRECIOS.fecha, /^\d\d-\d\d-20\d\d$/); assert.deepEqual(EQUIPO.precios, {fuente: PRECIOS.fuente, liga: PRECIOS.liga, fecha: PRECIOS.fecha});
  for (const [en, o] of Object.entries(EQUIPO.objetos)) if (PRECIOS.objetos[en]) assert.equal(o.precio.texto, cuesta(PRECIOS.objetos[en]), en); else assert.ok(!o.precio, en);
  const con = Object.values(EQUIPO.objetos).filter(o => o.precio).length; assert.ok(con >= Object.keys(EQUIPO.objetos).length * .9, `solo ${con} con precio`);
  for (const [v, t] of [[{div: 17.2, caos: 423, ex: 5900}, '17 orbes divinos'], [{div: 5.66, caos: 139, ex: 1942}, '5,7 orbes divinos'], [{div: 1.02, caos: 25, ex: 350}, 'un orbe divino'], [{div: .36, caos: 8.9, ex: 123}, '9 orbes de caos'], [{div: .04, caos: 1.1, ex: 14}, 'un orbe de caos'], [{div: .02, caos: .5, ex: 7}, '7 orbes exaltados'], [{div: .002, caos: .05, ex: .7}, 'un orbe exaltado o menos']]) assert.equal(cuesta(v), t);
});
// Pasó: en mapas, la Cazadora llevaba una runa de 17 divinos por un 5 % de daño. Y la suma del final contaba dos lujos como si hicieran falta
test('lo que pide cada etapa se puede pagar: los lujos van aparte y no salen antes del final', () => {
  for (const [donde, {filas, total}, , id, e] of etapas) {
    if (ATLAS.builds[id].andando === null) continue;
    for (const f of filas) { const div = (EQUIPO.objetos[f.en]?.precio?.div || 0) * (f.n || 1); assert.equal(!!f.lujo, div >= 1 && div >= .5 * (f.pierde || 0), `${donde}: ${f.en}`); assert.ok(e === 'final' || !f.lujo, `${donde}: ${f.en} es un lujo`); }
    assert.ok(total.div < 4, `${donde}: ${total.texto}`);
  }
});
