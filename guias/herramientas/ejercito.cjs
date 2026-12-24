// Cuántos esbirros caben y cuánto pegan, con el equipo y el árbol de cada build. Todo sale de los datos del 1.0.1.
const D = require('./dps.cjs'), { lectura } = require('./motor.cjs');
const espectro = id => D.Z[Object.keys(D.Z).find(k => k.endsWith('/' + id))];
// Tropas. dps(nivel) devuelve {auto, orden} por unidad; golpes = ataques por segundo × multiplicador, para el daño de arma añadido
const deEsbirro = (id, op = {}) => al => { const m = op.espectro ? espectro(id) : D.M[id], d = D.dano(m, al, { monstruo: !!op.espectro }); const T = D.at(D.AD, al), partes = [d.libre, ...d.cds].filter(Boolean); const auto = partes.filter(x => !x.orden && !x.cd).reduce((t, x) => t + x.hit * x.rate, 0), autoCd = partes.filter(x => !x.orden && x.cd).reduce((t, x) => t + x.hit * x.rate, 0); const ordenes = partes.filter(x => x.orden); const base = T * m.damage * (m.baseDamageIgnoresAttackSpeed ? 1 : m.attackTime) * (op.espectro ? D.fix(al) * D.MD[al] / D.AD[al] : 1); const golpes = partes.filter(x => !x.orden && !x.spell && !x.cd).reduce((t, x) => t + x.hit * x.rate / base, 0), golpesCd = partes.filter(x => !x.orden && !x.spell && x.cd).reduce((t, x) => t + x.hit * x.rate / base, 0); return { auto, autoCd, golpes, golpesCd, ordenGolpe: ordenes.length ? Math.max(...ordenes.map(x => x.hit)) : 0, ordenDps: ordenes.reduce((t, x) => t + x.hit * x.rate, 0), vida: D.at(D.AL, al) * m.life }; };
// Unidades que da la gema según su nivel (estadística del propio juego)
const porNivel = (k, st) => { const x = Object.values(D.S[k].statSets)[0], i = Object.keys(x.stats).find(i => x.stats[i] === st); return n => x.levels[Math.max(1, Math.min(40, n))][i]; };
const TROPAS = {
  bruto: { es: 'Bruto esqueleto', en: 'Skeletal Brute', coste: 48, muerto: 1, ataque: 1, dps: deEsbirro('RaisedSkeletonBrute') },
  tormenta: { es: 'Mago de tormentas esqueleto', en: 'Skeletal Storm Mage', coste: 39, muerto: 1, hechizo: 1, dps: deEsbirro('RaisedSkeletonStormMage') },
  piromano: { es: 'Pirómano esqueleto', en: 'Skeletal Arsonist', coste: 39, muerto: 1, ataque: 1, dps: deEsbirro('RaisedSkeletonArsonist') },
  tirador: { es: 'Tirador esqueleto', en: 'Skeletal Sniper', coste: 30, muerto: 1, ataque: 1, dps: deEsbirro('RaisedSkeletonSniper') },
  segador: { es: 'Desgarrador esqueleto', en: 'Skeletal Reaver', coste: 30, muerto: 1, ataque: 1, dps: deEsbirro('RaisedSkeletonReaver') },
  escarcha: { es: 'Mago de escarcha esqueleto', en: 'Skeletal Frost Mage', coste: 39, muerto: 1, hechizo: 1, dps: deEsbirro('RaisedSkeletonFrostMage') },
  clerigo: { es: 'Clérigo esqueleto', en: 'Skeletal Cleric', coste: 20, muerto: 1, apoyo: 1, dps: () => ({ auto: 0, autoCd: 0, golpes: 0, golpesCd: 0, ordenGolpe: 0, ordenDps: 0, vida: 0 }) },
  guerrero: { es: 'Guerrero esqueleto', en: 'Skeletal Warrior', coste: 20, gratis: 2, muerto: 1, ataque: 1, dps: deEsbirro('RaisedSkeletonWarriors') },
  guardia: { es: 'Espectro: Guardia vaal', en: 'Spectre: Vaal Guard', coste: 50, muerto: 1, ataque: 1, dps: deEsbirro('VaalGuardMortarLiving', { espectro: 1 }) },
  avispa: { es: 'Espectro: Avispa ninfa', en: 'Spectre: Nymph Wasp', coste: 59, muerto: 1, hechizo: 1, dps: deEsbirro('TwilightOrderPlagueNymph', { espectro: 1 }) },
  enjambre: { es: 'Enjambre voraz', en: 'Ravenous Swarm', coste: 30, unidades: porNivel('RavenousSwarmPlayer', 'ravenous_swarm_maximum_swarm_count'), unico: 1, ataque: 1, dps: deEsbirro('RavenousSwarm') },
  espiritus: { es: 'Espíritus encolerizados', en: 'Raging Spirits', coste: 30, unidades: 10, unico: 1, temporal: 1, muerto: 1, ataque: 1, dps: deEsbirro('SummonedRagingSpirit') },
  osamenta: { es: 'Exhumar', en: 'Unearth', coste: 0, unidades: porNivel('UnearthPlayer', 'base_number_of_skeletal_constructs_allowed'), unico: 1, temporal: 1, muerto: 1, ataque: 1, uso: .6, manos: 1, dps: deEsbirro('UnearthBoneConstruct') },
  zombi: { es: 'Levantar zombi', en: 'Raise Zombie', coste: 0, unidades: 10, unico: 1, temporal: 1, muerto: 1, ataque: 1, uso: .8, manos: 1, dps: deEsbirro('RaisedZombie') },
  lobos: { es: 'Manada de lobos', en: 'Wolf Pack', coste: 60, unidades: porNivel('WolfPackPlayer', 'skill_wolf_pack_size'), unico: 1, comp: 1, ataque: 1, dps: deEsbirro('WolfMinion') },
  lobazmeri: { es: 'Lobo azmeriano', en: 'Azmerian Wolf', coste: 0, unico: 1, comp: 1, ataque: 1, dps: deEsbirro('AzmerianWolf') },
  oso: { es: 'Protector salvaje', en: 'Wild Protector', coste: 0, unico: 1, comp: 1, ataque: 1, dps: deEsbirro('BearCompanion') },
  zekoa: { es: 'Zekoa, el Aplastacráneos', en: 'Zekoa, the Headcrusher', pct: 47.4, unico: 1, comp: 1, ataque: 1, dps: deEsbirro('QuadrillaBossMinion2', { espectro: 1 }) },
  carronero: { es: 'Saqueador del clan del sol', en: 'Sun Clan Scavenger', pct: 42.3, unico: 1, comp: 1, ataque: 1, dps: deEsbirro('HyenaCentaurSpear', { espectro: 1 }) },
  jabali: { es: 'Jabalí colmillo siniestro', en: 'Diretusk Boar', pct: 39, unico: 1, comp: 1, ataque: 1, dps: deEsbirro('GoreCharger', { espectro: 1 }) },
  avispaB: { es: 'Avispa ninfa', en: 'Nymph Wasp', pct: 33.3, unico: 1, comp: 1, hechizo: 1, dps: deEsbirro('TwilightOrderPlagueNymph', { espectro: 1 }) },
  emboscador: { es: 'Emboscador del risco', en: 'Crag Leaper', pct: 23.1, unico: 1, comp: 1, ataque: 1, dps: deEsbirro('DesertLeaper1_', { espectro: 1 }) },
  sabueso: { es: 'Sabueso infernal', en: 'Infernal Hound', coste: 0, unidades: 1, unico: 1, ataque: 1, dps: deEsbirro('SummonedHellhound') },
  arma: { es: 'Manifestar arma', en: 'Manifest Weapon', coste: 0, unico: 1, comp: 1, ataque: 1, dps: deEsbirro('ManifestWeapon') },
  ruzhan: { es: 'Ruzhan', en: 'Ruzhan, the Blazing Sword', coste: 0, unico: 1, hechizo: 1, dps: deEsbirro('FireDjinn', { ordenes: ['LivingBomb', 'Meteor'] }) },
  kelari: { es: 'Kelari', en: 'Kelari, the Tainted Sands', coste: 0, unico: 1, hechizo: 1, dps: deEsbirro('SandDjinn', { ordenes: ['KnifeThrow', 'ExplosiveTeleport'] }) },
  navira: { es: 'Navira', en: 'Navira, the Last Mirage', coste: 0, unico: 1, hechizo: 1, dps: deEsbirro('WaterDjinn', { ordenes: ['ChilledGroundBurst'] }) },
  barrera: { es: 'Esbirros de barrera', en: 'Wardbound Minions', coste: 0, unico: 1, temporal: 1, porBarrera: 1, hechizo: 1, manos: 1, uso: .67, dps: deEsbirro('Wardbound') }
};
const tot = (l, f = () => true) => (l || []).filter(f).reduce((t, x) => t + x.n, 0);
/* b: { nivel, espiritu, efi, inc, incOrden, vel, extra, mas, limite, cd, arma } son listas [{de, n, solo?}] con lo que da el equipo y la ascendencia.
   fino: reparte el Espíritu sin redondear a esbirros enteros. Sirve para comparar, porque un punto más o menos no hace saltar el resultado.
   plan: [{ t: tropa, n: número | 'resto', aux: multiplicador de las gemas de asistencia, uso }] en orden de prioridad. S: suma del árbol. */
function calcula(b, S = {}, perfil = {}) {
  const r0 = lectura(S, { ...perfil, g: 0, sg: 0, eg: 0, lg: 0, gc: 0, cdg: 0 }), nivel = Math.min(40, 20 + tot(b.nivel)), al = 2 * nivel;
  const total = Math.floor(tot(b.espiritu) * (1 + (tot(b.pctEspiritu) + (S.Sp || 0)) / 100) + (S.Spf || 0)); let libre = total; const filas = [];
  for (const g of b.plan) { const u = TROPAS[g.t]; const vale = x => !x.solo || (x.solo === 'muertos' && u.muerto) || (x.solo === 'comp' && u.comp) || (x.solo === 'temporal' && u.temporal) || (x.solo === 'ataque' && u.ataque) || (x.solo === 'hechizo' && u.hechizo);
    const efi = tot(b.efi, vale) + (S.E || 0) - (S.Em || 0) + (u.comp ? S.Ke || 0 : 0), masEfi = (b.masEfi || []).filter(vale).reduce((t, x) => t * x.n, 1);
    const mult = (g.reserva || 1) / ((1 + efi / 100) * masEfi); const entero = b.fino ? x => x : Math.floor, red = b.fino ? x => x : Math.round, coste = red((u.pct ? total * u.pct / 100 : u.coste) * mult);
    let grupos = u.unico ? 1 : g.n === 'resto' ? entero(libre / Math.max(1, coste)) : g.n; const pagan = Math.max(0, grupos - (u.gratis || 0)); let gasto = pagan * coste; if (gasto > libre + 1e-6) { grupos = Math.floor(libre / coste) + (u.gratis || 0) * (u.unico ? 0 : 1); gasto = Math.max(0, grupos - (u.gratis || 0)) * coste; } if (u.unico && gasto > libre + 1e-6) continue; libre -= gasto;
    let uds = u.unico ? (g.uds || (typeof u.unidades === 'function' ? u.unidades(nivel + (g.nivel || 0)) : u.unidades) || 1) : grupos; if (u.temporal && !u.porBarrera) uds = (uds + tot(b.limite) + (S.Tl || 0)) * (b.arconte ? 1 + b.arconte : 1);
    const p = u.dps(Math.min(80, al + 2 * (g.nivel || 0))), inc = tot(b.inc, vale) + r0.inc - (u.comp ? 0 : (S.Kd || 0) * (perfil.comp ? 1 : 0)), vel = tot(b.vel, vale) + (S.S || 0) + 3 * Math.min(8, S.J || 0) + (u.hechizo ? (S.Sc || 0) - (S.Scm || 0) : (S.Sa || 0) - (S.Sam || 0)) + (u.comp ? S.Ks || 0 : 0);
    const extra = tot(b.extra, vale) + (u.comp ? S.Kx || 0 : 0), mas = (b.mas || []).filter(vale).reduce((t, x) => t * x.n, 1) * (g.aux || 1) * (S.G ? 1.2 : 1);
    const arma = u.ataque ? tot(b.arma, vale) : 0, comun = (1 + extra / 100) * mas, uso = g.uso ?? u.uso ?? 1;
    const auto = ((p.auto + arma * p.golpes) * (1 + vel / 100) + p.autoCd + arma * p.golpesCd) * (1 + inc / 100) * comun * uds * uso, incO = inc + tot(b.incOrden) + (S.Dc || 0) + (perfil.tipos || 0) * (S.Dt || 0);
    const orden = (g.ordenes ? p.ordenGolpe * g.ordenes : g.usaOrdenes ? p.ordenDps * (1 + (tot(b.cd) + (S.Cd || 0)) / 100) * uds : 0) * (1 + incO / 100) * comun * (g.auxOrden || 1);
    filas.push({ t: g.t, manos: !!(u.manos || g.manos), es: u.es, en: u.en, uds: Math.round(uds), coste, gasto, auto: Math.round(auto), orden: Math.round(orden), vida: Math.round(p.vida * (1 + (tot(b.vida, vale) + (S.L || 0) + (u.comp ? S.Kl || 0 : 0)) / 100) * (S.G ? 1.2 : 1)), inc: Math.round(inc), vel: Math.round(vel), efi: Math.round(((1 + efi / 100) * masEfi - 1) * 100) }); }
  const suma = k => filas.reduce((t, f) => t + f[k], 0);
  return { nivel, nivelEsbirro: al, espiritu: total, libre, filas, solo: filas.filter(f => !f.manos).reduce((t, f) => t + f.auto, 0), auto: suma('auto'), orden: suma('orden'), total: suma('auto') + suma('orden') };
}
module.exports = { TROPAS, calcula, tot };
if (require.main === module) for (const al of [40, 54, 62]) { console.log('nivel', al, 'T', D.AD[al].toFixed(0)); for (const [k, u] of Object.entries(TROPAS)) { const p = u.dps(al); console.log(' ', k.padEnd(10), 'auto', ((p.auto + p.autoCd) / D.AD[al]).toFixed(2) + 'T', 'golpes', p.golpes.toFixed(2), 'orden', (p.ordenGolpe / D.AD[al]).toFixed(2) + 'T', 'vida', p.vida.toFixed(0)); } }
