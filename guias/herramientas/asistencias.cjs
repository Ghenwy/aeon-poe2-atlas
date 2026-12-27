// Lo que suma cada gema de asistencia a una tropa y lo que le hace al enemigo. Cifras del 1.0.1. No están las que el juego reserva para tus propias habilidades, como Combate cercano, ni las que retiró la 1.0, como todas las de sangrado.
const { TIPOS } = require('./enemigo.cjs'), { MODS } = require('./bestias.cjs');
// Lo que quitan a la resistencia a nivel 20
const MALDICION = { debilidad: 59, desesperacion: 49 };
const cuerpo = u => u.ataque && u.cuerpo, hiere = u => !u.apoyo, herible = u => hiere(u) && !u.intocable;
/* mas: multiplica todo. por: multiplica un tipo de daño. gana: % del daño total como otro tipo. ganaDe: % de un tipo como caos. vel: aumento de velocidad; velMas la multiplica. extrae: empalamientos que cobra cada golpe.
   critMas: multiplica la probabilidad de crítico; critBase suma daño crítico y critPor lo multiplica. nunca: deja a la tropa sin críticos.
   pide: lo que tiene que pasarle ya al enemigo. pone: lo que le hace; sin: no vale si la misma tropa lleva otra asistencia. fam: solo cabe una de cada familia. linaje: solo puedes llevar una copia entre todas tus gemas */
const ASISTENCIAS = {
  'Feeding Frenzy II': { mas: 1.35, si: herible }, 'Feeding Frenzy I': { mas: 1.3, si: herible }, 'Muster': { congrega: .07, si: u => u.muerto && !u.apoyo },
  // Las tres llegan al tope de furia. Las versiones bajas tardan más: 3 o 5 puntos por golpe
  'Rage III': { furia: 1.3, si: cuerpo }, 'Rage II': { furia: 1.28, si: cuerpo }, 'Rage I': { furia: 1.25, si: cuerpo }, 'Heavy Swing': { por: { fis: 1.35 }, velMas: .9, si: cuerpo }, 'Heft': { tope: .3, si: hiere },
  'Immolate': { gana: { fue: 30 }, pide: 'arde', si: u => u.ataque }, 'Infernal Legion II': { pone: 'arde', si: u => u.revive && !u.apoyo }, 'Infernal Legion I': { pone: 'arde', si: u => u.revive && !u.apoyo },
  'Impale': { fam: 'Impale', empala: 1, si: u => u.ataque }, 'Excision': { fam: 'Impale', extrae: 2, si: u => u.ataque }, 'Brutality II': { gana: { fis: 30 }, por: { fue: .5, fri: .5, ray: .5 }, si: hiere }, 'Brutality I': { gana: { fis: 25 }, por: { fue: .5, fri: .5, ray: .5 }, si: hiere },
  'Fire Attunement': { gana: { fue: 25 }, por: { fri: .5, ray: .5 }, si: hiere }, 'Cold Attunement': { gana: { fri: 25 }, por: { fue: .5, ray: .5 }, si: hiere }, 'Lightning Attunement': { gana: { ray: 25 }, por: { fue: .5, fri: .5 }, si: hiere }, 'Chaos Attunement': { gana: { cao: 20 }, si: hiere },
  "Uul-Netol's Embrace": { fam: 'Breach', ganaDe: { fis: 40 }, linaje: 1, si: hiere }, "Xoph's Pyre": { fam: 'Breach', ganaDe: { fue: 40 }, linaje: 1, si: hiere }, "Tul's Stillness": { fam: 'Breach', ganaDe: { fri: 40 }, linaje: 1, si: hiere }, "Esh's Radiance": { fam: 'Breach', ganaDe: { ray: 40 }, linaje: 1, si: hiere },
  'Elemental Armament II': { fam: 'Armament', por: { fue: 1.25, fri: 1.25, ray: 1.25 }, si: u => u.ataque }, 'Elemental Armament I': { fam: 'Armament', por: { fue: 1.2, fri: 1.2, ray: 1.2 }, si: u => u.ataque }, 'Elemental Focus': { por: { fue: 1.25, fri: 1.25, ray: 1.25 }, si: u => hiere(u) && !u.electrocuta && !u.congela },
  'Elemental Penetration': { penetra: 30, si: hiere }, "Rakiata's Flow": { invierte: 1, linaje: 1, si: hiere }, 'Fire Exposure': { pone: 'expuesto', sin: 'Immolate', si: u => (u.tipos || {}).fue }, 'Lightning Exposure': { pone: 'expuesto', si: u => u.electrocuta }, 'Brittle Armour': { pone: 'quebradiza', si: u => u.rompe },
  'Concentrated Area': { mas: 1.3, si: u => u.area }, 'Controlled Destruction': { mas: 1.3, nunca: 1, si: u => u.hechizo && !u.apoyo }, 'Deliberation': { mas: 1.2, si: u => u.movil }, 'Heavy Projectiles II': { mas: 1.15, si: u => u.proyectil }, 'Heavy Projectiles I': { mas: 1.1, si: u => u.proyectil },
  // Contra uno solo no suman: alcanzan a más enemigos. Ver grupo.cjs
  'Chain III': { si: u => u.proyectil || u.electrocuta }, 'Wildshards II': { fam: 'Multi', si: u => u.hechizo && u.proyectil }, 'Pierce III': { si: u => u.proyectil }, 'Minion Splash II': { fam: 'Colateral', si: u => u.cuerpo && !u.area }, 'Minion Splash I': { fam: 'Colateral', si: u => u.cuerpo && !u.area },
  'Overabundance I': { limite: 1, si: u => u.cupo },
  // Tres proyectiles que explotan: contamos que dos de los tres dan en el mismo enemigo
  'Multishot II': { fam: 'Multi', mas: .75, disparos: 2, velMas: .8, si: u => u.explota }, 'Multishot I': { fam: 'Multi', mas: .65, disparos: 2, velMas: .8, si: u => u.explota }, "Hyrri's Draw": { fam: 'Multi', disparos: 2, velMas: .8, linaje: 1, si: u => u.explota && u.ataque },
  'Rapid Attacks II': { vel: 20, si: u => u.ataque && !u.soloCd }, 'Rapid Attacks I': { vel: 15, si: u => u.ataque && !u.soloCd }, 'Rapid Casting II': { vel: 20, si: u => u.hechizo || u.cura }, 'Rapid Casting I': { vel: 15, si: u => u.hechizo || u.cura }, 'Minion Mastery': { nivel: 1 }, 'Lightning Mastery': { fam: 'Mastery', nivel: 1, si: u => u.electrocuta }, 'Hulking Minions': { gigante: 1, reserva: 1.3, si: u => u.revive || u.comp }, "Tangmazu's Thurible": { gigante: 1, linaje: 1, si: u => u.comp },
  // Electrocución dobla la probabilidad de electrocutar: ver estado()
  'Overamplification': { pone: 'sobrecarga', si: u => u.electrocuta }, 'Shock': { pone: 'chispa', si: u => u.electrocuta }, 'Culling Strike II': { pone: 'remata', si: u => u.ataque }, 'Culling Strike I': { pone: 'remata', si: u => u.ataque }, "Uruk's Smelting": { pone: 'uruk', linaje: 1, si: u => u.rompe },
  // Solo rinden en quien ya acierta muchos críticos, como un gorila domado con Críticos adicionales
  'Supercritical': { critBase: .75, critMas: .8, si: u => u.critico }, 'Pinpoint Critical': { critMas: 1.6, critPor: .7, si: u => u.critico },
  // Poder profano para quien obedece: un 30 % de todo su daño como caos
  "Kurgal's Leash": { gana: { cao: 30 }, linaje: 1, si: u => u.manda && u.intocable },
  // Un 8 % más por cada veneno que tenga el enemigo, hasta un 40 %. Contamos cinco: los insectos del enjambre son siete u ocho. Si el juego les deja uno solo entre todos, no da casi nada
  "Arakaali's Lust": { mas: 1.4, pide: 'veneno', linaje: 1, si: u => hiere(u) && !u.envenena },
  'Bidding II': { masOrden: 1.3, cd: 30, si: u => u.manda }, 'Bidding I': { masOrden: 1.2, cd: 20, si: u => u.manda }, "Master's Will": { cd: 80, si: u => u.manda }, 'Swift Affliction II': { masDot: 1.3, si: u => u.dot }
};
/* Efecto de una lista de asistencias sobre la tropa u. e: estado del enemigo. clases: tipos de no muerto que resucitan, para Congregación.
   por: multiplicador de cada tipo de daño, incluido el que se gana con «gana X % como». gana: lo ganado, en partes del daño base */
function asistencias(lista = [], u, { e = {}, clases = 0, extraen = true, veneno = false } = {}) {
  const r = { mas: 1, por: Object.fromEntries(TIPOS.map(t => [t, 1])), gana: {}, vel: 0, velMas: 1, nivel: 0, cd: 0, limite: 0, masOrden: 1, masDot: 1, reserva: 1, empala: 0, extrae: 1, gigante: false, furia: false, critMas: 1, critBase: 1, critPor: 1, nunca: false, disparos: 0, propio: {} }, t = u.tipos || { fis: 1 };
  for (const n of lista) {
    const f = ASISTENCIAS[n]; if (!f || (f.pide && !e[f.pide]) || (f.empala && !extraen)) continue; if (f.si && !f.si(u)) throw Error(`${n} no sirve para ${u.es}`);
    r.mas *= (f.mas || 1) * (f.congrega ? 1 + f.congrega * clases : 1) * (f.disparos || 1);
    for (const x in f.por) r.por[x] *= f.por[x]; if (f.tope) r.por.fis *= 1 + f.tope / 2 * (1 + (u.disp ?? .3)); if (f.empala) r.empala = veneno ? .36 : .3;
    for (const x in f.gana) r.gana[x] = (r.gana[x] || 0) + f.gana[x] / 100; for (const x in f.ganaDe) r.gana.cao = (r.gana.cao || 0) + f.ganaDe[x] / 100 * (t[x] || 0);
    r.vel += f.vel || 0; r.velMas *= f.velMas || 1; r.nivel += f.nivel || 0; r.cd += f.cd || 0; r.limite += f.limite || 0; r.masOrden *= f.masOrden || 1; r.masDot *= f.masDot || 1; r.reserva *= f.reserva || 1; r.extrae *= f.extrae || 1; r.critMas *= f.critMas || 1; r.critBase += f.critBase || 0; r.critPor *= f.critPor || 1; r.disparos = f.disparos || r.disparos;
    if (f.penetra) r.propio.penetra = f.penetra; if (f.invierte) r.propio.invierte = 1; if (f.gigante) r.gigante = true; if (f.nunca) r.nunca = true;
    // La furia da un 1 % de daño de ataque por punto, hasta 30. Los Desgarradores tienen su propia cuenta en ejercito.cjs
    if (f.furia) { r.furia = true; if (!u.rabia) r.mas *= f.furia; }
  }
  return r;
}
// electrocutado: qué parte del tiempo lo mantiene así quien electrocuta. Lo que las tropas y sus asistencias le hacen al enemigo. Andando no cuentan las tropas que se lanzan a mano, las órdenes ni las maldiciones que echas tú
function estado(plan, tropas, fijo = {}, escena, electrocutado = 1) {
  const jefe = escena === 'jefe', e = { ...fijo.siempre, ...(jefe ? fijo.jefe : {}) }; let extraen = false;
  for (const g of plan) { const u = tropas[g.t], s = g.sop || []; if (g.n === 0 || (!jefe && (u.manos || g.manos))) continue;
    if (u.electrocuta) e.choque = Math.max(e.choque || 0, (s.includes('Overamplification') ? 30 : 20) * (s.includes('Shock') ? 1 - (1 - electrocutado) ** 2 : electrocutado)); if (u.rompe) e.roto = 1; if (u.envenena) e.veneno = 1; if (u.quema) e.arde = 1; if (jefe && u.intimida) e.intimida = 1; if (u.ruge) e.intimida = Math.max(e.intimida || 0, u.ruge); if (g.maldice) e[g.maldice] = Math.max(e[g.maldice] || 0, MALDICION[g.maldice]);
    for (const { choque, pone } of (g.mods || []).map(n => MODS[n])) { if (choque) e.choque = Math.max(e.choque || 0, choque); if (pone) e[pone] = 1; }
    for (const n of s) { const f = ASISTENCIAS[n]; if (f && f.pone && !s.includes(f.sin)) e[f.pone] = 1; } if (u.ataque && !s.includes('Impale')) extraen = true; }
  if (e.susurros && (e.debilidad || e.desesperacion)) e.reservada = e.susurros;
  return { e, extraen };
}
module.exports = { ASISTENCIAS, MALDICION, asistencias, estado };
