// Cuentas de guias/COMBOS.md: qué gana un ejército cuando unas invocaciones alimentan a otras. Uso: node combos.cjs
// Usa el modelo de ejercito.cjs y las rutas ya resueltas, sin cambiarlos. Compara siempre con el mismo árbol y el mismo equipo. factor: lo que suman las asistencias, como multiplicador
const fs = require('fs'), path = require('path'), L = require('./lua.cjs'), D = require('./dps.cjs'), M = require('./motor.cjs'), A = require('./arbol.cjs');
const { TROPAS, calcula, tot } = require('./ejercito.cjs'), { builds, otras } = require('./plan-calculo.cjs'), { asistencias } = require('./asistencias.cjs'), { recibe } = require('./enemigo.cjs'), { NIVEL, VIDA, UMBRAL, RAREZA, MAS, HIELO, atacantes, contra } = require('./grupo.cjs');
const pob = f => L.all(fs.readFileSync(path.join(__dirname, 'datos/pob', f), 'utf8'), 'skills'), H = { ...pob('act_int.lua'), ...pob('act_dex.lua'), ...pob('act_str.lua'), ...pob('other.lua') };
// Valor de una estadística de la gema según su nivel. parte: la ficha de la gema que se lee, si tiene varias
const porNivel = (gema, st, parte = 0) => { const x = Object.values(H[gema].statSets)[parte], i = Object.keys(x.stats).find(i => x.stats[i] === st); return n => x.levels[Math.max(1, Math.min(40, Math.round(n)))][i]; };
const T = al => D.at(D.AD, al), k = n => Math.round(n / 1000) + 'k', pct = (a, b) => (a >= b ? '+' : '') + ((a / b - 1) * 100).toFixed(0) + ' %';
const nada = { auto: 0, autoCd: 0, golpes: 0, golpesCd: 0, ritmo: 0, ritmoCd: 0, ordenGolpe: 0, ordenDps: 0, vida: 0 };

/* Tropas que el modelo no tenía */
const cristal = porNivel('SoulCrystalPlayer', 'active_skill_minion_damage_+%_final');
Object.assign(TROPAS, {
  // Fichas de poe2db a nivel de esbirro 68: Ojo inmundo, 703 por segundo; Acechador oscuro, 2175 cada 2 s. Daño de tabla a ese nivel, 969
  ojo: { es: 'Ojo inmundo', coste: 0, unidades: 12, unico: 1, temporal: 1, hechizo: 1, dps: al => ({ ...nada, auto: .725 * T(al) }) },
  acechador: { es: 'Acechador oscuro', coste: 0, unidades: 1, unico: 1, hechizo: 1, dps: al => ({ ...nada, auto: 1.12 * T(al) }) },
  // Druida del círculo roto, el no muerto con más daño base (3,08 T), con 45 no muertos más en pantalla a un 5 % cada uno
  campeon: { es: 'Campeón del cristal', coste: 0, unidades: 1, unico: 1, muerto: 1, hechizo: 1, dps: al => ({ ...nada, auto: 3.08 * T(al) * (1 + cristal(al / 2) / 100) * (1 + .05 * 45) }) }
});
function caso(id, etapa, b = builds[id]) {
  const N1 = b.N1 || 60, r = JSON.parse(fs.readFileSync(path.join(__dirname, 'datos/res', (b.arbol || id) + '.json'), 'utf8')), G = M.grafo(b.clase, b.op || {}), S = {};
  r.seq.slice(0, { campana: N1, mapas: N1 + 25, final: r.seq.length }[etapa]).forEach(i => A.suma(S, G.st[G.ix[String(i)]])); if (etapa !== 'campana') A.suma(S, A.lee(G.N[r.uncion]));
  return { S, q: b.equipo[etapa], p: b.perfil };
}
const sin = (q, piezas) => Object.fromEntries(Object.entries(q).map(([c, v]) => [c, Array.isArray(v) && c !== 'plan' ? v.filter(x => !piezas.includes(x.de)) : v]));
const con = (q, mas) => { const o = { ...q }; for (const c in mas) o[c] = [...(q[c] || []), { de: 'pieza', n: mas[c] }]; return o; };

/* 1 y 2. Bruja: calaveras del Magus, zombis que no mueren y dos bastones descartados */
function bruja() {
  console.log('BRUJA. Legión vaal como referencia. Andando es lo que mata sin que lances nada');
  for (const etapa of ['campana', 'mapas', 'final']) {
    const { S, q, p } = caso('bruja-tormenta', etapa), z = caso('bruja-zombis', etapa), ref = calcula(q, S, p), fila = (t, c) => console.log('  ' + t.padEnd(50), 'andando', k(c.andando).padStart(6), pct(c.andando, ref.andando).padStart(6), '| jefe', k(c.jefe).padStart(6), pct(c.jefe, ref.jefe).padStart(6), '| nivel', c.nivel, 'Espíritu', c.espiritu);
    console.log(' ' + etapa); fila('Referencia', ref); fila('Sin calaveras', calcula({ ...q, plan: q.plan.filter(x => x.t !== 'espiritus') }, S, p)); fila('Zombis que no mueren', calcula(z.q, z.S, z.p));
    if (etapa === 'campana') continue;
    const b = sin(q, ['cetro', 'Trenchtimbre', 'Chober Chaber']), a = 1.35 * 1.3 * 1.15 * 1.1 * 1.08; // bastones de dos manos: se pierden el cetro y el mazo
    fila('El vigilante de la oscuridad: Acechador y Ojos', calcula({ ...con(b, { nivel: 1, espiritu: 125, inc: 100 }), plan: [{ t: 'ojo', factor: a }, { t: 'acechador', factor: a }, ...q.plan] }, S, p));
    fila('El liche nonato: campeón con 45 no muertos', calcula({ ...con(b, { espiritu: 47 }), plan: [{ t: 'campeon', factor: 1.35 * 1.35 * 1.25 * 1.1 }, ...q.plan] }, S, p));
  }
}

/* 3. Muro de fuego del Magus en las flechas del Tirador esqueleto, y lo que pegan los Espíritus de Solerai */
function magus() {
  const media = (gema, a, b, parte) => { const x = porNivel(gema, a, parte), y = porNivel(gema, b, parte); return n => (x(n) + y(n)) / 2; };
  const muro = media('FlameWallPlayer', 'flame_wall_minimum_added_fire_damage', 'flame_wall_maximum_added_fire_damage', 1), solerai = media('SpiritsOfSoleraiSpell', 'spell_minimum_base_fire_damage', 'spell_maximum_base_fire_damage'), cuantos = porNivel('SpiritsOfSoleraiPlayer', 'base_number_of_spirits_of_solerai_allowed');
  console.log('\nMAGUS\n Muro de fuego, daño que suma a cada flecha del Tirador esqueleto con las dos gemas al mismo nivel y sin asistencias:', [5, 10, 14, 20].map(n => n + ' → +' + (muro(n) / D.dano(D.M.RaisedSkeletonSniper, 2 * n).libre.hit * 100).toFixed(0) + ' %').join(', '));
  console.log(' Espíritus de Solerai a nivel 20 y sin aumentos de hechizo:', cuantos(20), 'espíritus,', Math.round(cuantos(20) * solerai(20)), 'de daño por segundo entre todos');
}

/* 4. Druida: la Furia del Chamán repartida a tres manadas */
function manada() {
  const lobos = porNivel('WolfPackPlayer', 'skill_wolf_pack_size'), hombres = n => n >= 25 ? 5 : n >= 15 ? 4 : n >= 6 ? 3 : 2, hienas = porNivel('HyenaCacklePlayer', 'skill_hyena_cackle_size'), luna = porNivel('WolfLunarBlessingPlayer', 'wolf_lunar_blessing_all_damage_%_to_gain_as_cold_damage');
  console.log('\nDRUIDA. Manada del Chamán. Hombres lobo con el daño de los lobos: su ficha no da el suyo');
  for (const [etapa, n, inc, vel, furia] of [['mapas', 20, 250, 35, 43], ['final', 27, 400, 60, 43]]) {
    const bl = .875 * (lobos(n) + hombres(n)), bh = .77 * hienas(n), v1 = vel + 2 * Math.floor(furia / 5), activa = Math.min(1, (5 + .2 * furia) / 22);
    const pasos = { 'Líder de la manada': 1.3, 'Furia para los aliados': 1.3, 'Furia dominante': (1 + (inc + furia) / 100) * (1 + v1 / 100) / ((1 + inc / 100) * (1 + vel / 100)), 'Forma de movilización': (120 + v1) / (100 + v1), 'Bendición lunar': 1 + luna(n) / 100 * activa * bl / (bl + bh) };
    console.log(`  ${etapa}: ${lobos(n)} lobos, ${hombres(n)} hombres lobo y ${hienas(n)} hienas. ` + Object.entries(pasos).map(([t, v]) => t + ' ×' + v.toFixed(2)).join(', ') + ' → ×' + Object.values(pasos).reduce((a, v) => a * v, 1).toFixed(2));
  }
}

/* 5. Hechicera: qué hace una Fractura de Navira a cada monstruo de un grupo, en veces su vida, y cuántas veces pasa del umbral para congelar al raro. Un golpe por Fractura, aunque pise varios charcos. Congela tres veces más de lo que pega */
const fractura = () => Object.entries({ campana: 45, ...NIVEL }).map(([etapa, n]) => {
  const b = builds['hechicera-plaga'], { S, p } = caso('hechicera-plaga', etapa), q = b.con(b.o.variantes.hielo).equipo[etapa], x = calcula(q, S, p), u = TROPAS.navira, a = asistencias(q.plan.find(g => g.t === 'navira').sop, u, { e: x.enemigo.andando, clases: x.clases });
  const golpe = u.dps(x.nivelEsbirro).ordenGolpe * (1 + x.filas.find(f => f.t === 'navira').inc / 100) * a.mas * a.masOrden * (1 + a.gana.fri) * recibe('andando', x.enemigo.andando, a.propio).fri, veces = k => golpe / (VIDA[n - 1] * MAS * RAREZA[k][0]);
  return { etapa, normal: veces('n'), magico: veces('m'), raro: veces('r'), congela: golpe * 3 * HIELO.escala / (UMBRAL[n - 1] * RAREZA.r[1]), vuelve: 5 / (1 + (tot(q.recarga) + (S.Cd || 0) + (S.Cg || 0) + a.cd) / 100) };
});
/* 6. Mercenario: qué quita cada salva de Fuego de apoyo a los monstruos de un grupo, en veces su vida, cada cuánto vuelve la orden y cuánto dura el grupo con ella y sin ella.
   Son seis salvas, una cada 0,75 segundos, y cada una da una vez a todo lo que pille en 14 metros de ancho, según las notas de la 0.4.0. La primera cae a las ocho décimas: tres de la marca, un cuarto de segundo de la explosión y lo que tarda la flecha */
const andanada = () => Object.entries({ campana: 45, ...NIVEL }).map(([etapa, n]) => {
  const { S, q, p } = caso('mercenario-compania', etapa), x = calcula(q, S, p), u = TROPAS.artilleria, a = asistencias(q.plan.find(g => g.t === 'artilleria').sop, u, { e: x.enemigo.andando, clases: x.clases }), gana = (q.extra || []).reduce((t, y) => t + (y.base && y.base !== 'fis' ? 0 : y.n / 100), 0) + tot(Object.values(a.gana).map(n => ({ n })));
  const golpe = u.dps(x.nivelEsbirro).ordenDps * 10 / 6 * (1 + x.filas.find(f => f.t === 'artilleria').inc / 100) * a.mas * a.masOrden * (1 + gana) * recibe('andando', x.enemigo.andando, a.propio).fis, veces = k => golpe / (VIDA[n - 1] * MAS * RAREZA[k][0]), libres = op => contra(atacantes(x, q, S), n, op).libres;
  return { etapa, normal: veces('n'), magico: veces('m'), raro: veces('r'), vuelve: 10 / (1 + (tot(q.recarga) + tot(q.cd) + (S.Cd || 0) + (S.Cg || 0) + a.cd) / 100), libres: libres(), conOrden: libres({ orden: { golpe, salvas: 6, cada: .75, empieza: .8 } }) };
});
/* El Guerrero. Un tótem del Adalid llama a uno de cuatro espíritus, y dos suben el daño de los aliados. Con los dos siempre en pie y sin ninguno, frente al mismo ejército con el Titán: cambio en %. tiempo: lo que le queda a un grupo para pegarte */
const cuerno = () => {
  const mira = b => { const v = ['mapas', 'final'].map(e => { const { S, q, p } = caso('', e, b), r = calcula(q, S, p); return { andando: r.andando, jefe: r.jefe, tiempo: contra(atacantes(r, q, S), NIVEL[e]).libres }; }); return { andando: v[1].andando, jefe: v[1].jefe, tiempo: Math.sqrt(v[0].tiempo * v[1].tiempo) }; };
  const ref = mira(builds['guerrero-terracota']), frente = b => { const x = mira(b); return Object.fromEntries(Object.keys(x).map(k => [k, (x[k] / ref[k] - 1) * 100])); };
  return { sin: frente(otras['guardia-adalid']), con: frente(otras['guardia-adalid-espiritus']) };
};
module.exports = { fractura, andanada, cuerno };
if (require.main === module) { bruja(); magus(); manada(); console.log('\nHECHICERA. Una Fractura de Navira: veces la vida de un monstruo normal, de uno mágico y de uno raro'); for (const f of fractura()) console.log(`  ${f.etapa}: ${[f.normal, f.magico, f.raro].map(v => v.toFixed(2)).join(' · ')}. Al raro, el hielo le da ${f.congela.toFixed(1)} veces lo que hace falta para congelarlo. Vuelve cada ${f.vuelve.toFixed(1)} s`);
  console.log('\nMERCENARIO. Cada salva de la artillería: veces la vida de un monstruo normal, de uno mágico y de uno raro'); for (const f of andanada()) console.log(`  ${f.etapa}: ${[f.normal, f.magico, f.raro].map(v => v.toFixed(2)).join(' · ')}. Vuelve cada ${f.vuelve.toFixed(1)} s. Con una orden, al grupo le queda un ${Math.round((1 - f.conOrden / f.libres) * 100)} % menos de tiempo`);
  console.log('\nGUERRERO. El Adalid frente al Titán, sin tótems y con los dos espíritus que ayudan siempre en pie'); for (const [n, x] of Object.entries(cuerno())) console.log(`  ${n}: ${Object.entries(x).map(([k, v]) => `${k} ${v.toFixed(0)} %`).join(' · ')}`); }
