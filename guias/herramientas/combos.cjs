// Cuentas de guias/COMBOS.md: qué gana un ejército cuando unas invocaciones alimentan a otras. Uso: node combos.cjs
// Usa el modelo de ejercito.cjs y las rutas ya resueltas, sin cambiarlos. Compara siempre con el mismo árbol y el mismo equipo.
const fs = require('fs'), path = require('path'), L = require('./lua.cjs'), D = require('./dps.cjs'), M = require('./motor.cjs'), A = require('./arbol.cjs');
const { TROPAS, calcula } = require('./ejercito.cjs'), { builds } = require('./plan-calculo.cjs');
const pob = f => L.all(fs.readFileSync(path.join(__dirname, 'datos/pob', f), 'utf8'), 'skills'), H = { ...pob('act_int.lua'), ...pob('act_dex.lua'), ...pob('act_str.lua'), ...pob('other.lua') };
// Valor de una estadística de la gema según su nivel. parte: la ficha de la gema que se lee, si tiene varias
const porNivel = (gema, st, parte = 0) => { const x = Object.values(H[gema].statSets)[parte], i = Object.keys(x.stats).find(i => x.stats[i] === st); return n => x.levels[Math.max(1, Math.min(40, Math.round(n)))][i]; };
const T = al => D.at(D.AD, al), k = n => Math.round(n / 1000) + 'k', pct = (a, b) => (a >= b ? '+' : '') + ((a / b - 1) * 100).toFixed(0) + ' %';
const escala = (dps, f) => al => { const p = dps(al), o = { ...p }; for (const c of ['auto', 'autoCd', 'golpes', 'golpesCd', 'ordenGolpe', 'ordenDps']) o[c] *= f(al); return o; };
const nada = { auto: 0, autoCd: 0, golpes: 0, golpesCd: 0, ordenGolpe: 0, ordenDps: 0, vida: 0 };

/* Tropas que el modelo no tenía */
const potencia = porNivel('RaiseZombiePlayer', 'power_charged_zombie_hit_damage_+%_final'), bestia = porNivel('SummonBeastPlayer', 'active_skill_minion_damage_+%_final'), cristal = porNivel('SoulCrystalPlayer', 'active_skill_minion_damage_+%_final');
Object.assign(TROPAS, {
  zombiNegro: { ...TROPAS.zombi, es: 'Zombi siempre potenciado', manos: undefined, uso: 1, dps: escala(TROPAS.zombi.dps, al => 1 + potencia(al / 2) / 100) },
  // Fichas de poe2db a nivel de esbirro 68: Ojo inmundo, 703 por segundo; Acechador oscuro, 2175 cada 2 s. Daño de tabla a ese nivel, 969
  ojo: { es: 'Ojo inmundo', coste: 0, unidades: 12, unico: 1, temporal: 1, hechizo: 1, dps: al => ({ ...nada, auto: .725 * T(al) }) },
  acechador: { es: 'Acechador oscuro', coste: 0, unidades: 1, unico: 1, hechizo: 1, dps: al => ({ ...nada, auto: 1.12 * T(al) }) },
  // Druida del círculo roto, el no muerto con más daño base (3,08 T), con 45 no muertos más en pantalla a un 5 % cada uno
  campeon: { es: 'Campeón del cristal', coste: 0, unidades: 1, unico: 1, muerto: 1, hechizo: 1, dps: al => ({ ...nada, auto: 3.08 * T(al) * (1 + cristal(al / 2) / 100) * (1 + .05 * 45) }) }
});
function caso(id, etapa) {
  const b = builds[id], r = JSON.parse(fs.readFileSync(path.join(__dirname, 'datos/res', id + '.json'), 'utf8')), G = M.grafo(b.clase, b.op || {}), S = {};
  r.seq.slice(0, { campana: 60, mapas: 85, final: r.seq.length }[etapa]).forEach(i => A.suma(S, G.st[G.ix[String(i)]])); if (etapa !== 'campana') A.suma(S, A.lee(G.N[r.uncion]));
  return { S, q: b.equipo[etapa], p: b.perfil };
}
const sin = (q, piezas) => Object.fromEntries(Object.entries(q).map(([c, v]) => [c, Array.isArray(v) && c !== 'plan' ? v.filter(x => !piezas.includes(x.de)) : v]));
const con = (q, mas) => { const o = { ...q }; for (const c in mas) o[c] = [...(q[c] || []), { de: 'pieza', n: mas[c] }]; return o; };

/* 1 y 2. Bruja: calaveras del Magus y zombis de la Mano de lágrimas negras */
function bruja() {
  console.log('BRUJA. Legión de tormenta como referencia. "Solo" es lo que pega sin que lances nada');
  for (const [etapa, aux] of [['campana', 1.35 * 1.3], ['mapas', 1.35 * 1.3 * 1.215 * 1.3 * 1.15], ['final', 1.35 * 1.3 * 1.215 * 1.3 * 1.15]]) {
    const { S, q, p } = caso('bruja-tormenta', etapa), ref = calcula(q, S, p), fila = (t, c) => console.log('  ' + t.padEnd(58), 'solo', k(c.solo).padStart(6), pct(c.solo, ref.solo).padStart(6), '| con Exhumar', k(c.total).padStart(6), pct(c.total, ref.total).padStart(6), '| nivel', c.nivel, 'Espíritu', c.espiritu, '|', c.filas.filter(f => /zombi|espiritus|ojo|campeon/.test(f.t)).map(f => f.uds + ' ' + f.es).join(', '));
    const mano = con(sin(q, ['cetro']), { arma: 11 }), plan = [{ t: 'zombiNegro', aux }, ...q.plan], sinCalaveras = q.plan.filter(x => x.t !== 'espiritus');
    console.log(' ' + etapa); fila('Referencia', ref); fila('Sin calaveras', calcula({ ...q, plan: sinCalaveras }, S, p));
    fila('Mano de lágrimas negras en vez del cetro', calcula({ ...mano, plan }, S, p));
    fila('  y Umbilicus Immortalis en vez del cinturón', calcula({ ...sin(mano, ['cinturón']), plan }, S, p));
    if (etapa === 'campana') { const igual = l => l.map(x => ({ ...x, aux: 1.755 })), r2 = calcula({ ...q, plan: igual(q.plan) }, S, p), z2 = calcula({ ...mano, plan: igual(plan) }, S, p), s2 = calcula({ ...q, plan: igual(sinCalaveras) }, S, p); console.log('  Con las mismas gemas en todos: las calaveras son el', Math.round((1 - s2.solo / r2.solo) * 100) + ' % de lo que va solo; con la Mano,', pct(z2.solo, r2.solo)); }
    else { // bastones de dos manos: se pierden el cetro y el mazo
      const b = sin(q, ['cetro', 'Chober Chaber']), a = 1.35 * 1.3 * 1.15 * 1.1 * 1.08;
      fila('El vigilante de la oscuridad: Acechador y Ojos', calcula({ ...con(b, { nivel: 1, espiritu: 125, inc: 100 }), plan: [{ t: 'ojo', aux: a }, { t: 'acechador', aux: a }, ...q.plan] }, S, p));
      fila('El liche nonato: campeón con 45 no muertos', calcula({ ...con(b, { espiritu: 47 }), plan: [{ t: 'campeon', aux: 1.35 * 1.35 * 1.25 * 1.1 }, ...q.plan] }, S, p));
    }
  }
  console.log('  Aumento de los zombis potenciados por nivel de gema:', [5, 10, 14, 20, 27].map(n => n + ' → +' + potencia(n) + ' %').join(', '));
}

/* 3. Muro de fuego del Magus en las flechas del Tirador esqueleto, y lo que pegan los Espíritus de Solerai */
function magus() {
  const media = (gema, a, b, parte) => { const x = porNivel(gema, a, parte), y = porNivel(gema, b, parte); return n => (x(n) + y(n)) / 2; };
  const muro = media('FlameWallPlayer', 'flame_wall_minimum_added_fire_damage', 'flame_wall_maximum_added_fire_damage', 1), solerai = media('SpiritsOfSoleraiSpell', 'spell_minimum_base_fire_damage', 'spell_maximum_base_fire_damage'), cuantos = porNivel('SpiritsOfSoleraiPlayer', 'base_number_of_spirits_of_solerai_allowed');
  console.log('\nMAGUS\n Muro de fuego, daño que suma a cada flecha del Tirador esqueleto con las dos gemas al mismo nivel y sin asistencias:', [5, 10, 14, 20].map(n => n + ' → +' + (muro(n) / D.dano(D.M.RaisedSkeletonSniper, 2 * n).libre.hit * 100).toFixed(0) + ' %').join(', '));
  console.log(' Espíritus de Solerai a nivel 20 y sin aumentos de hechizo:', cuantos(20), 'espíritus,', Math.round(cuantos(20) * solerai(20)), 'de daño por segundo entre todos');
}

/* 4. Las cinco mejores asistencias. exC y exL: caos y rayo adicionales del equipo; furia: parte de los 30 de Furia que se mantiene de media */
function golpe(l, x) {
  const h = n => l.includes(n), fuegoBase = x.conv || 0, rayo = (x.exL || 0) * (h('Adaptación al fuego') ? .5 : 1); let caos = x.exC || 0, ele = fuegoBase + (h('Adaptación al fuego') ? .25 : 0) + rayo, fis = 1 - fuegoBase + (h('Brutalidad II') ? .3 : 0), v = 1 + (x.vel + (h('Ataques rápidos II') ? 20 : 0) + (h('Furia III') ? 10 * (1 - x.furia) : 0)) / 100, m = 1;
  if (h('Giro pesado')) { fis *= 1.35; v *= .9; } if (h('Peso')) fis *= ((1 - x.reparto) + (1 + x.reparto) * 1.3) / 2; if (h('Brutalidad II')) ele *= .5; if (h('Armamento elemental II')) ele *= 1.25;
  if (h('Furia III')) m *= 1 + .3 * x.furia; if (h('Frenesí voraz II')) m *= 1.35; if (h('Congregación')) m *= x.congregacion; if (h('Ejecutar II')) m /= .65 + .35 / 1.5; if (h('Maestría de esbirros')) m *= T(x.al + 2) / T(x.al);
  return (fis + caos + ele) * m * v;
}
const elige = (l, n) => n ? l.flatMap((x, i) => elige(l.slice(i + 1), n - 1).map(y => [x, ...y])) : [[]];
function gemas(nombre, lista, x, publicada) { const p = golpe(publicada, x), b = golpe([], x), r = elige(lista, 5).map(s => ({ s, v: golpe(s, x) })).sort((a, c) => c.v - a.v); console.log(' ' + nombre + ': ' + r[0].s.join(', ') + ' → ' + pct(r[0].v, p) + ' sobre la ficha publicada. Sueltas: ' + lista.map(s => [s, golpe([s], x) / b - 1]).sort((a, c) => c[1] - a[1]).map(([s, v]) => s + ' ' + (v * 100).toFixed(0) + ' %').join(', ')); }

/* 5. Druida: la Furia del Chamán repartida a tres manadas */
function manada() {
  const lobos = porNivel('WolfPackPlayer', 'skill_wolf_pack_size'), hombres = n => n >= 25 ? 5 : n >= 15 ? 4 : n >= 6 ? 3 : 2, hienas = porNivel('HyenaCacklePlayer', 'skill_hyena_cackle_size'), luna = porNivel('WolfLunarBlessingPlayer', 'wolf_lunar_blessing_all_damage_%_to_gain_as_cold_damage');
  console.log('\nDRUIDA. Manada del Chamán. Hombres lobo con el daño de los lobos: su ficha no da el suyo');
  for (const [etapa, n, inc, vel, furia] of [['mapas', 20, 250, 35, 43], ['final', 27, 400, 60, 43]]) {
    const bl = .875 * (lobos(n) + hombres(n)), bh = .77 * hienas(n), v1 = vel + 2 * Math.floor(furia / 5), activa = Math.min(1, (5 + .2 * furia) / 22);
    const pasos = { 'Líder de la manada': 1.3, 'Furia para los aliados': 1.3, 'Furia dominante': (1 + (inc + furia) / 100) * (1 + v1 / 100) / ((1 + inc / 100) * (1 + vel / 100)), 'Forma de movilización': (120 + v1) / (100 + v1), 'Bendición lunar': 1 + luna(n) / 100 * activa * bl / (bl + bh) };
    console.log(`  ${etapa}: ${lobos(n)} lobos, ${hombres(n)} hombres lobo y ${hienas(n)} hienas. ` + Object.entries(pasos).map(([t, v]) => t + ' ×' + v.toFixed(2)).join(', ') + ' → ×' + Object.values(pasos).reduce((a, v) => a * v, 1).toFixed(2));
  }
}

/* 6. Domar bestia da más daño por nivel de gema y el modelo no lo cuenta */
function cazadora() {
  const { S, q, p } = caso('cazadora-zoo', 'final'), antes = calcula(q, S, p); for (const t of ['zekoa', 'carronero', 'jabali', 'avispaB', 'emboscador']) TROPAS[t] = { ...TROPAS[t], dps: escala(TROPAS[t].dps, al => 1 + bestia(al / 2) / 100) };
  console.log('\nCAZADORA. Con el', '+' + bestia(antes.nivel) + ' % de Domar bestia a nivel', antes.nivel + ':', k(antes.total), '→', k(calcula(q, S, p).total), pct(calcula(q, S, p).total, antes.total));
}

if (require.main === module) {
  bruja(); magus(); console.log('\nGEMAS'); const fisicas = ['Brutalidad II', 'Giro pesado', 'Peso', 'Furia III', 'Ataques rápidos II', 'Adaptación al fuego', 'Maestría de esbirros', 'Ejecutar II'], viejas = ['Brutalidad II', 'Ataques rápidos II', 'Giro pesado', 'Maestría de esbirros'];
  gemas('Enjambre, campaña', fisicas, { vel: 48, al: 34, reparto: .3, furia: 1 }, viejas); gemas('Enjambre, final', fisicas, { vel: 97, al: 66, reparto: .3, furia: 1, exC: .2, exL: .05 }, viejas);
  const fuego = [...fisicas, 'Frenesí voraz II', 'Congregación', 'Armamento elemental II'], ficha = ['Frenesí voraz II', 'Adaptación al fuego', 'Congregación', 'Ataques rápidos II', 'Armamento elemental II'];
  gemas('Calaveras, campaña', fuego, { conv: .7, vel: 48, al: 34, reparto: .2, furia: .65, congregacion: 1.14 }, ficha); gemas('Calaveras, final', fuego, { conv: .7, vel: 97, al: 66, reparto: .2, furia: .8, exC: .2, exL: .05, congregacion: 1.35 }, ficha);
  manada(); cazadora();
}
