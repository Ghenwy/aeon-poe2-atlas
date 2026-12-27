/* Cómo aguantas tú: la vida y las defensas que dan la ropa y el árbol a cada nivel, y qué tipo de ropa resiste más con cada árbol.
   Fórmulas del juego, según Path of Building. Vida: 16, 12 por nivel y 2 por punto de Fuerza. Maná: 30, 4 por nivel y 2 por punto de Inteligencia.
   De un golpe físico, la armadura quita A / (A + 10 veces el golpe). La evasión libra de 0,95 E / (E + 4 veces la precisión) de los golpes. El caos quita el doble de escudo de energía */
const fs = require('fs'), path = require('path'), L = require('./lua.cjs'), { MD } = require('./dps.cjs'), O = require('./objetos.cjs'), { DATOS, suma, grafoFijo } = require('./arbol.cjs'), { toca } = require('./lista-equipo.cjs'), { puntos } = require('./subida.cjs'), { TROPAS } = require('./tropas.cjs'), { ASISTENCIAS } = require('./asistencias.cjs'), nom = require('./nombres.cjs');
const misc = fs.readFileSync(path.join(__dirname, 'datos/pob/Misc.lua'), 'utf8'), PRECISION = L(misc, misc.indexOf('data.monsterAccuracyTable = ') + 28).v;
// Los seis tipos de ropa: su clase en los datos, la etiqueta de sus modificadores y los dos que la refuerzan, el fijo y el de porcentaje
const TIPOS = {
  E: { es: 'escudo de energía', clase: 'Energy Shield', tag: 'int_armour', mods: ['LocalEnergyShield', 'LocalEnergyShieldPercent'] }, V: { es: 'evasión', clase: 'Evasion', tag: 'dex_armour', mods: ['LocalEvasionRating', 'LocalEvasionRatingIncreasePercent'] },
  A: { es: 'armadura', clase: 'Armour', tag: 'str_armour', mods: ['LocalPhysicalDamageReductionRating', 'LocalPhysicalDamageReductionRatingPercent'] }, AV: { es: 'armadura y evasión', clase: 'Armour/Evasion', tag: 'str_dex_armour', mods: ['LocalBaseArmourAndEvasionRating', 'LocalArmourAndEvasion'] },
  AE: { es: 'armadura y escudo de energía', clase: 'Armour/Energy Shield', tag: 'str_int_armour', mods: ['LocalBaseArmourAndEnergyShield', 'LocalArmourAndEnergyShield'] }, VE: { es: 'evasión y escudo de energía', clase: 'Evasion/Energy Shield', tag: 'dex_int_armour', mods: ['LocalBaseEvasionRatingAndEnergyShield', 'LocalEvasionAndEnergyShield'] }
};
const SITIO = { Helm1: ['Helmet', 'helmet'], BodyArmour1: ['Body Armour', 'body_armour'], Gloves1: ['Gloves', 'gloves'], Boots1: ['Boots', 'boots'] }, K = ['A', 'V', 'E'], CALIDAD = 1.2;
const media = s => { const [a, b = a] = s ? s.match(/\d+/g).map(Number) : [0]; return (a + b) / 2; }; // a nivel bajo aún no sale ninguno
// La mejor tirada de un modificador que puede salir a ese nivel, a la mitad de su recorrido
const tirada = (inv, tag, grupo, nivel) => { const m = O.MODS.filter(m => m.group === grupo && m.level <= nivel && O.pesa(m, `${SITIO[inv][1]} ${tag}`)).sort((a, b) => a.level - b.level).at(-1); return m ? [m[1], m[2]].filter(x => typeof x === 'string') : []; };
/* Lo que protege una pieza: un único, con lo que trae a media tirada, o la mejor base de ese tipo que se puede llevar a ese nivel.
   Si a ese nivel aún no hay ninguna, no protege. buena: con los dos modificadores de defensa y un 20 % de calidad. Una armadura normal no admite modificadores */
function pieza(inv, o, tipo, nivel, buena) {
  const u = o.u && O.unico(o.u), { clase, tag, mods: [fijo, pct] } = TIPOS[tipo], b = u ? O.BASES[u.base].protege : Object.entries(O.BASES).filter(([n, x]) => x.tipo === SITIO[inv][0] && x.clase === clase && x.nivel <= nivel && !x.deUnico && !/^Runeforged /.test(n)).map(([, x]) => x.protege).sort((x, y) => K.reduce((s, k) => s + y[k] - x[k], 0))[0], d = { A: 0, V: 0, E: 0, ...b }; let por = 1 + (u ? u.refuerza : 0) / 100;
  if (buena && !u && !o.normal) { for (const t of tirada(inv, tag, fijo, nivel)) d[/Energy Shield/.test(t) ? 'E' : /Evasion/.test(t) ? 'V' : 'A'] += media(t); por = 1 + media(tirada(inv, tag, pct, nivel)[0]) / 100; }
  for (const k of K) d[k] *= por * (buena ? CALIDAD : 1); return d;
}
/* Lo que pone la ascendencia cuando la tienes entera: vida, cuánta más; plana, armadura; deEscudo, qué parte del escudo de energía cuenta también como armadura */
const ASCENDENCIA = { Warrior1: { vida: 1.15 }, Warrior3: { vida: 1.15, plana: 600 }, Sorceress3: { deEscudo: .6 }, };
/* b: una build ya montada. Vida, maná, armadura, evasión y escudo de energía a un nivel, con ropa de ese tipo. Con compañeros, cuenta lo que dan las pasivas que piden tenerlos cerca */
const LLENO = 87, pasivas = (b, nivel) => b.ev.seq.slice(0, nivel >= LLENO ? undefined : puntos(nivel) + (nivel >= 45 ? b.ev.N1 - 60 : 0));
function defensas(b, nivel, tipo, buena) {
  const { clase, op } = b.ev, G = grafoFijo(clase, { ...op, ...(nivel < 38 ? { titan: 0 } : {}) }), ids = pasivas(b, nivel), S = ids.reduce((s, i) => suma(s, G.st[G.ix[String(i)]]), {}), c = DATOS.classes.find(x => x.name === clase), nodos = k => 5 * ids.filter(i => b.elegir[i] === k).length, a = nivel >= LLENO && ASCENDENCIA[b.t.asc] || {}, t = { A: a.plana || 0, V: 7, E: 0 };
  for (const inv in SITIO) { const o = b.t.equipo.find(x => x.inv === inv), p = pieza(inv, toca(o, nivel) || o, tipo, nivel, buena); for (const k of K) t[k] += p[k]; }
  const sube = { A: S.Ha, V: S.Hv, E: S.He }, por = k => 1 + ((sube[k] || 0) + (b.ev.tipo === 'companeros' ? S.Hk || 0 : 0)) / 100;
  return { vida: (16 + 12 * nivel + 2 * (c.base_str + (S.Fu || 0) + nodos('F'))) * (1 + (S.Vi || 0) / 100) * (a.vida || 1), mana: 30 + 4 * nivel + 2 * (c.base_int + nodos('I')), por: Object.fromEntries(K.map(k => [k, por(k)])), ...Object.fromEntries(K.map(k => [k, t[k] * por(k)])) };
}
/* Cuántos golpes de un jefe corriente aguantas y cuál es el mayor golpe físico que sobrevives, con las resistencias al tope. El golpe corriente es el que supone Path of Building: daño físico y de los tres elementos a partes iguales, y un cuarto de caos.
   La vida de la ropa y las joyas es la misma con cualquier tipo: se suponen 500 a nivel 87, y menos cuanto más abajo */
const GOLPE = 1.5 * 4 / 4.4, ENEMIGO = { 45: 45, 65: 68, 87: 80 };
function resiste(b, nivel, tipo, buena = 1) {
  const d = defensas(b, nivel, tipo, buena), a = ASCENDENCIA[b.t.asc] || {}, n = ENEMIGO[nivel], g = GOLPE * MD[n], A = d.A + (a.deEscudo || 0) * d.E, todo = d.vida + 500 * nivel / LLENO + d.E, quita = (x, golpe) => 1 - Math.min(.9, x / (x + 10 * golpe));
  const entra = 1 - Math.min(.95, .95 * d.V / (d.V + 4 * PRECISION[n])), golpe = g * quita(A, g) + .75 * g + .25 * g * (1 + d.E / todo);
  return { golpes: todo / (golpe * entra), mayor: (todo + Math.sqrt(todo ** 2 + .4 * todo * A)) / 2 };
}
/* Lo que te cuesta en ejército cada forma de protegerte, en % de su nota.
   gema: reservar Espíritu para una gema tuya. pide: cuánto; deja: la tropa que le cede el hueco. cabe: con lo que te sobra tienes bastante
   rara: en campaña, una armadura rara de nivel de objeto 45 en lugar de Amanecer envolvente. rompe: también en campaña, un Rompecostillas además de tu tropa */
function cuesta(b, { pide = 30, deja } = {}) {
  const pierde = (e, q) => (1 - b.ev.notaEn(e, q) / b.ev.notaEn(e, b.equipo[e])) * 100, { campana, final } = b.equipo, por = 1 + ((b.ev.S.final.Sp || 0) + (final.pctEspiritu || []).reduce((s, x) => s + x.n, 0)) / 100, op = (hueco, re) => { const x = b.ev.huecos.find(x => x.hueco === hueco), o = x && x.op.find(o => re.test(o.n)); return o ? -o.v : null; };
  const cabe = !deja && b.ev.ejercito.final.libre >= pide;
  return { cabe, rompe: pierde('campana', { ...campana, plan: [{ t: 'rompecostillas', n: 1, sop: [] }, ...campana.plan] }), gema: cabe ? 0 : pierde('final', { ...final, plan: final.plan.filter(g => g.t !== deja), espiritu: [...final.espiritu, { de: 'gema tuya', n: -pide / por }] }),
    rara: pierde('campana', { ...campana, espiritu: campana.espiritu.map(x => x.de === 'Amanecer envolvente' ? { ...x, n: O.mejor('BodyArmour1', 'espiritu', 45).a } : x) }), prisma: op('Pareja del cetro', /Prism Guardian/), foco: op('Pareja del cetro', /^Foco raro/), anillo: op('Anillo', /^Raro del Génesis/) };
}
// Lo que protege una pieza suelta a un nivel, ya con lo que sube el árbol: { A, V, E }
const suelta = (b, inv, o, tipo, nivel, buena) => { const p = pieza(inv, o, tipo, nivel, buena), { por } = defensas(b, nivel, tipo, buena); return Object.fromEntries(K.map(k => [k, p[k] * por[k]])); };
/* La sección «Cómo aguantas tú» de una clase. d: su texto, en textos/. bs: sus builds ya montadas; la tabla es la de la primera. rango: cómo se escribe lo que cambia de un ejército a otro.
   d: { ropa: qué tipo, frente: con cuál se compara, gema: { pide, deja } o una por build, intro, bastante: cuánto lleva la gente, orden: [[qué, texto, enlace si lo hay]] } y no, lo que no hay que coger. Entre llaves:
   {por:nivel} o {por:nivel:build}, por cuánto multiplica el árbol la defensa principal; {golpes} y {mayor}, lo que cambia frente al otro tipo de ropa; {gema}, {rara}, {prisma}, {foco}, {anillo} y {rompe}, lo que pierde el ejército; {lealtad}, dónde va y cuánto cuesta;
   {raraD}, lo que protege una armadura rara de más a nivel 45; {prismaD}, el escudo de energía que da un Guardián prismático; {mana}, el tuyo a nivel 87; {velo}, lo que devuelve un velo fantasmal; {lejos:pasiva}, a cuántos puntos de la ruta queda */
const NIVELES = [22, 34, 45, 65, LLENO], num = n => Math.round(n).toLocaleString('es-ES', { useGrouping: 'always' }), coma = n => String(Math.round(n * 10) / 10).replace('.', ','), NOMBRE = { A: 'Armadura', V: 'Evasión', E: 'Escudo de energía' }, May = s => s[0].toUpperCase() + s.slice(1), enumera = l => l.join(', ').replace(/, ([^,]*)$/, ' y $1');
function seccion(d, bs, rango) {
  const b0 = bs[0], con = K.filter(k => d.ropa.includes(k)), [k0] = d.ropa, gastos = bs.map(b => [b, cuesta(b, d.gema && (d.gema[b.id] || d.gema))]), pct = k => rango(x => x[1][k], gastos.filter(x => x[1][k] !== null)), frente = d.frente && [d.ropa, d.frente].map(t => resiste(b0, LLENO, t)), razon = k => frente[0][k] / frente[1][k], cambia = k => Math.round(Math.abs(razon(k) - 1) * 100);
  const gema = () => { const caben = gastos.filter(x => x[1].cabe), resto = gastos.filter(x => !x[1].cabe), n = l => enumera(l.map(x => x[0].t.nombre)); if (!resto.length) return 'Te cabe con el Espíritu que te sobra.'; const p = 'el ejército pierde ' + rango(x => Math.max(1, x[1].gema), resto); return caben.length ? `En ${n(caben)} te cabe con el Espíritu que te sobra; en ${resto.length > 1 ? 'los demás' : n(resto)}, ${p}.` : May(p) + '.'; };
  const raraD = () => { const o = b0.t.equipo.find(x => x.inv === 'BodyArmour1').antes, [a, z] = [0, 1].map(q => suelta(b0, 'BodyArmour1', {}, d.ropa, 45, q)[k0] - suelta(b0, 'BodyArmour1', o, d.ropa, 45, q)[k0]); return `de ${num(a)} a ${num(z)}`; };
  const anillo = () => { const v = gastos.map(x => x[1].anillo), z = Math.round(Math.max(...v)); return z > 0 ? `el ejército pierde un ${z} % como mucho.` : `el ejército gana ${rango(x => -x[1].anillo, gastos)}.`; };
  // Dónde va la Lealtad: en el compañero con más vida de los que casi no lo notan, porque los golpes se los lleva él, y en lugar de su asistencia que menos duele
  const lealtad = () => {
    const l = bs.map(b => { const { final } = b.equipo, base = b.ev.notaEn('final', final), sin = (g, s) => (1 - b.ev.notaEn('final', { ...final, plan: final.plan.map(x => x === g ? { ...x, sop: x.sop.filter(y => y !== s) } : x) }) / base) * 100; const l = final.plan.filter(g => TROPAS[g.t].comp && !TROPAS[g.t].intocable).flatMap(g => { const f = b.ev.ejercito.final.filas.find(x => x.t === g.t); return g.sop.filter(s => ASISTENCIAS[s]).map(s => ({ donde: `en ${TROPAS[g.t].es}, en lugar de ${nom(s)}`, vida: f.vida * f.uds, v: sin(g, s) })); }).sort((x, y) => x.v - y.v); return { b, ...l.filter(x => x.v < l[0].v + 1).sort((x, y) => y.vida - x.vida || x.v - y.v)[0] }; });
    const pierde = de => `el ejército pierde ${de.every(x => x.v < .5) ? 'menos de un 1 %' : rango(x => Math.max(1, x.v), de)}`; return new Set(l.map(x => x.donde)).size === 1 ? `Ponla ${l[0].donde}: ${pierde(l)}.` : l.map(x => `En ${x.b.t.nombre}, ponla ${x.donde}: ${pierde([x])}.`).join(' ');
  };
  const lejos = id => { const G = b0.G, meta = G.ix[id], dist = new Map(b0.ev.seq.map(i => [G.ix[String(i)], 0])), q = [...dist.keys()]; for (let i = 0; i < q.length; i++) for (const j of G.adj[q[i]]) if (!dist.has(j)) { dist.set(j, dist.get(q[i]) + 1); q.push(j); } if (!dist.get(meta)) throw Error(`La pasiva ${id} no queda a mano de la ruta de ${b0.id}`); return dist.get(meta); };
  const pon = s => s.replace(/\{por:(\d+)(?::([\w-]+))?\}/g, (_, n, id) => coma(defensas(id ? bs.find(b => b.id === id) : b0, +n, d.ropa, 0).por[k0])).replace('{golpes}', () => razon('golpes') >= 2 ? `más del ${razon('golpes') >= 3 ? 'triple' : 'doble'} de` : `un ${cambia('golpes')} % ${razon('golpes') < 1 ? 'menos' : 'más'} de`).replace('{mayor}', () => razon('mayor') >= 2 ? `${coma(razon('mayor'))} veces mayor` : `un ${cambia('mayor')} % ${razon('mayor') < 1 ? 'menor' : 'mayor'}`)
    .replace('{gema}', gema).replace('{rompe}', () => `un ${Math.round(Math.max(...gastos.map(x => x[1].rompe)))} % como mucho`).replace('{raraD}', raraD).replace('{lealtad}', lealtad).replace('{anillo}', anillo).replace(/\{(rara|prisma|foco)\}/g, (_, k) => pct(k)).replace('{prismaD}', () => num(suelta(b0, 'Offhand1', { u: 'Prism Guardian' }, d.ropa, LLENO, 1).E)).replace('{mana}', () => num(defensas(b0, LLENO, d.ropa, 0).mana)).replace('{velo}', () => num(defensas(b0, LLENO, d.ropa, 1).V * .08)).replace(/\{lejos:(\d+)\}/g, (_, n) => lejos(n));
  return { intro: pon(d.intro), bastante: pon(d.bastante), columnas: con.map(k => NOMBRE[k]), filas: NIVELES.map(n => { const [a, z] = [0, 1].map(q => defensas(b0, n, d.ropa, q)); return [n, num(a.vida), con.map(k => `${num(a[k])} a ${num(z[k])}`)]; }), orden: d.orden.map(([t, x, u]) => [t, pon(x), u]), no: d.no && pon(d.no) };
}
module.exports = { TIPOS, NOMBRE, pasivas, defensas, resiste, cuesta, seccion };
